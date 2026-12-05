// @ts-check
// Открытый герой: что на экране, куда сохраняется и в каком режиме.
//
// Порядок, который здесь держится:
// 1. Телефон главный. Каждый шаг игры сразу пишется на телефон, сеть не нужна.
// 2. Сервер получает копию через 2,5 с после шага, при сворачивании приложения и когда появилась сеть.
// 3. Режим «Играю / Смотрю» (урок старых листов: друзья тыкали чужой лист между играми и тратили ячейки).
//    Пока игрок не сказал «Играю», всё, что он нажимает, живёт только в памяти: телефон и сервер не меняются.
//    «Играю» помнится 3 часа после последнего шага игры; в той же вкладке выбор помнится до закрытия.
// 4. Отмена: прошлые шаги (journal.past) хранятся на телефоне вместе с героем и переживают перезагрузку.
//    На сервер уходит только сам герой: отмена принадлежит устройству, на котором играли.
// 5. Перенос на другое устройство: ссылка …/app/?h=<код героя>. На новом телефоне героя ещё нет → берём с сервера.
// 6. Два устройства писали одного героя: побеждает то, где играли (телефон главный), прежняя запись сервера
//    уходит в историю app_hero_history (why = conflict), ничего не теряется.
//
// Экран (этап C) сам спрашивает режим, когда session.mode === null, и зовёт session.choose(…).

import { readLocal, writeLocal, removeLocal } from './local.js';
import { cloudId } from './cloud.js';
import { upgrade } from './migrate.js';
import { journal as startJournal } from '../core/journal.js';

/** Через сколько после шага копия уходит на сервер. */
export const PUSH_MS = 2500;
/** Сколько помнится «Играю на сессии» после последнего шага игры. */
export const PLAY_MS = 3 * 60 * 60 * 1000;

export const MODE_KEY = {
  play: (/** @type {string} */ id) => 'app-play:' + id,
  tab: (/** @type {string} */ id) => 'app-mode:' + id,
};

/**
 * @typedef {import('./local.js').KV} KV
 * @typedef {import('./cloud.js').Cloud} Cloud
 * @typedef {import('../core/journal.js').Journal} Journal
 * @typedef {'play' | 'view'} Mode
 *
 * @typedef {Object} Env
 * @property {KV} kv                    постоянное хранилище (localStorage)
 * @property {KV} [tab]                 хранилище вкладки (sessionStorage)
 * @property {Cloud | null} [cloud]     сервер; null — только телефон
 * @property {() => number} [now]
 * @property {(fn: () => void, ms: number) => any} [setTimer]
 * @property {(t: any) => void} [clearTimer]
 * @property {(s: Session) => void} [onChange]  герой на экране сменился сам (пришёл новее с сервера)
 *
 * @typedef {Object} Session
 * @property {string} id
 * @property {Journal} journal          что сейчас на экране
 * @property {Mode | null} mode         null — игрок ещё не выбрал (экран спрашивает); пока не выбрал, это просмотр
 * @property {'phone' | 'server' | 'new'} from   откуда взят герой при открытии
 * @property {boolean} readonly         формат героя новее приложения: смотреть можно, сохранять нельзя
 * @property {boolean} viewChanged      в просмотре что-то меняли (экран предложит «Играю и оставляю это»)
 * @property {Promise<void>} ready      сверка с сервером при открытии закончилась
 * @property {(j: Journal) => void} commit       новый шаг (после play() ядра)
 * @property {(m: Mode, o?: {keep?: boolean}) => void} choose  выбрать режим; keep — оставить то, что меняли в просмотре
 * @property {() => Promise<void>} flush         отправить на сервер сейчас (сворачивание, появилась сеть)
 * @property {() => {phone: boolean, server: 'same' | 'waiting' | 'none'}} status  где герой сохранён
 * @property {(base: string) => string} link     ссылка для переноса на другое устройство
 * @property {() => void} close
 */

/** Новый код героя: 32 знака 0–9 a–f из crypto. Он же ключ на сервере и в ссылке переноса. */
export function newHeroId() {
  const b = globalThis.crypto.getRandomValues(new Uint8Array(16));
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}

/**
 * Создать нового героя: сразу на телефон (и копией на сервер), режим «Играю».
 * @param {any} hero запись героя (hero.id заменится новым кодом) @param {Env} env
 * @returns {Session}
 */
export function createHero(hero, env) {
  const id = newHeroId();
  const h = { ...structuredClone(hero), id };
  return makeSession(id, startJournal(h), { from: 'new', rev: 0, dirty: true, mode: 'play' }, env);
}

/**
 * Удалить героя: с телефона сразу, с сервера, если есть сеть (сервер прячет запись, копия остаётся в его истории).
 * Открытую сессию сначала закрыть (s.close()), иначе отложенная копия вернёт героя на сервер.
 * @param {string} id @param {Env} env
 * @returns {Promise<{server: 'deleted' | 'not-found' | 'failed' | 'none'}>}
 */
export async function deleteHero(id, env) {
  removeLocal(env.kv, id);
  put(env.kv, MODE_KEY.play(id), null);
  if (env.tab) put(env.tab, MODE_KEY.tab(id), null);
  if (!env.cloud?.remove || !cloudId(id)) return { server: 'none' };
  const r = await env.cloud.remove(id);
  if (!r.ok) return { server: 'failed' };
  return { server: r.found ? 'deleted' : 'not-found' };
}

/**
 * Открыть героя по коду: с телефона, а если его там нет — с сервера (перенос ссылкой).
 * Без сети и без героя на телефоне → null (экран говорит, что сделать: открыть ссылку, когда будет сеть).
 * @param {string} id @param {Env} env
 * @returns {Promise<Session | null>}
 */
export async function openHero(id, env) {
  const local = readLocal(env.kv, id);
  if (local) {
    const up = upgrade(local.hero);
    if (up.bad) return null;
    const s = makeSession(id, { hero: up.hero, past: up.changed ? [] : local.past }, {
      from: 'phone', rev: local.rev, dirty: local.dirty || up.changed, readonly: !!up.newer, mode: readMode(env, id),
    }, env);
    return s;
  }
  if (!env.cloud || !cloudId(id)) return null;
  const r = await env.cloud.load(id);
  if (!r.ok || !r.found) return null;
  const up = upgrade(r.hero);
  if (up.bad) return null;
  return makeSession(id, startJournal(up.hero), {
    from: 'server', rev: r.rev, dirty: false, readonly: !!up.newer, mode: readMode(env, id), fresh: true,
  }, env);
}

/** @param {Env} env @param {string} id @returns {Mode | null} */
function readMode(env, id) {
  const t = get(env.tab, MODE_KEY.tab(id));
  if (t === 'play' || t === 'view') return t;
  try {
    const p = JSON.parse(get(env.kv, MODE_KEY.play(id)) || 'null');
    if (p && Number(p.t) > 0 && now(env) - Number(p.t) < PLAY_MS) return 'play';
  } catch {}
  return null;
}

/** @param {KV | undefined} kv @param {string} k */
function get(kv, k) {
  try {
    return kv ? kv.getItem(k) : null;
  } catch {
    return null;
  }
}
/** @param {KV | undefined} kv @param {string} k @param {string | null} v */
function put(kv, k, v) {
  try {
    if (!kv) return;
    if (v == null) kv.removeItem(k);
    else kv.setItem(k, v);
  } catch {}
}
/** @param {Env} env */
const now = (env) => (env.now ? env.now() : Date.now());

/**
 * @param {string} id @param {Journal} j0
 * @param {{from: Session['from'], rev: number, dirty: boolean, readonly?: boolean, mode: Mode | null, fresh?: boolean}} o
 * @param {Env} env
 * @returns {Session}
 */
function makeSession(id, j0, o, env) {
  const setT = env.setTimer ?? ((fn, ms) => setTimeout(fn, ms));
  const clrT = env.clearTimer ?? ((t) => clearTimeout(t));
  const cloud = env.cloud && cloudId(id) ? env.cloud : null;

  /** Что лежит на телефоне (игра). В просмотре экран может показывать другое. */
  let saved = { journal: j0, rev: o.rev, dirty: o.dirty };
  let seq = 0; // номер записи на телефоне: ответ сервера на старую запись не снимает «ждёт сервера» с новой
  /** @type {any} */
  let timer = null;
  /** @type {Promise<void> | null} */
  let pushing = null;
  let again = false;
  let closed = false;

  const s = /** @type {Session} */ ({
    id,
    journal: j0,
    mode: o.readonly ? 'view' : o.mode,
    from: o.from,
    readonly: !!o.readonly,
    viewChanged: false,
    ready: Promise.resolve(),
    commit,
    choose,
    flush,
    status,
    link: (base) => `${base}?h=${id}`,
    close() {
      closed = true;
      if (timer != null) clrT(timer);
      timer = null;
    },
  });

  if (o.from !== 'phone' && !o.readonly) writeSaved(); // новый или пришёл с сервера: сразу на телефон
  if (o.mode === 'play' && !o.readonly) rememberPlay();
  s.ready = cloud && !o.readonly && !o.fresh ? meetServer() : saved.dirty && cloud && !o.readonly ? flush() : Promise.resolve();

  /** @param {Journal} j */
  function commit(j) {
    s.journal = j;
    if (s.mode !== 'play' || s.readonly) {
      s.viewChanged = true;
      return;
    }
    saved = { journal: j, rev: saved.rev, dirty: true };
    writeSaved();
    rememberPlay();
    later();
  }

  /** @param {Mode} m @param {{keep?: boolean}} [opt] */
  function choose(m, opt = {}) {
    if (s.readonly) m = 'view';
    put(env.tab, MODE_KEY.tab(id), m);
    if (m === 'view') {
      put(env.kv, MODE_KEY.play(id), null);
      s.mode = 'view';
      return;
    }
    const wasView = s.mode !== 'play';
    s.mode = 'play';
    rememberPlay();
    if (wasView && s.viewChanged && opt.keep) {
      s.viewChanged = false;
      commit(s.journal);
    } else if (wasView) {
      s.viewChanged = false;
      s.journal = saved.journal; // лист игры возвращается на место
    }
  }

  function rememberPlay() {
    put(env.kv, MODE_KEY.play(id), JSON.stringify({ t: now(env) }));
  }

  function writeSaved() {
    seq++;
    writeLocal(env.kv, id, { hero: saved.journal.hero, past: saved.journal.past, rev: saved.rev, dirty: saved.dirty, at: now(env) });
  }

  function later() {
    if (!cloud || closed) return;
    if (timer != null) clrT(timer);
    timer = setT(() => {
      timer = null;
      flush();
    }, PUSH_MS);
  }

  /** Отправить на сервер то, что на телефоне. Один запрос за раз; шаг во время запроса — ещё один после. */
  function flush() {
    if (!cloud || s.readonly) return Promise.resolve();
    if (timer != null) {
      clrT(timer);
      timer = null;
    }
    if (pushing) {
      again = true;
      return pushing;
    }
    if (!saved.dirty) return Promise.resolve();
    pushing = (async () => {
      do {
        again = false;
        const mine = seq;
        const r = await cloud.save(id, saved.journal.hero, saved.rev);
        if (!r.ok) break; // нет сети: остаётся «ждёт сервера», уйдёт со следующим шагом или когда сеть появится
        saved = { ...saved, rev: r.rev, dirty: seq !== mine };
        writeSaved();
        if (seq - 1 !== mine) again = true; // пока ждали ответ, был новый шаг
      } while (again && saved.dirty && !closed);
    })().finally(() => {
      pushing = null;
    });
    return pushing;
  }

  /** При открытии с телефона: сервер мог получить героя новее (играли на другом устройстве). */
  async function meetServer() {
    if (!cloud) return;
    const r = await cloud.load(id);
    if (!r.ok) return; // нет сети — играем с телефона
    if (!r.found || r.rev <= saved.rev) {
      if (!r.found) saved = { ...saved, rev: 0, dirty: true };
      if (saved.dirty) await flush();
      return;
    }
    // на сервере новее
    if (saved.dirty) {
      await flush(); // телефон главный: сервер сохранит своё в истории как conflict
      return;
    }
    const up = upgrade(r.hero);
    if (up.bad) return;
    if (up.newer) {
      s.readonly = true;
      s.mode = 'view';
    }
    const fresh = startJournal(up.hero);
    const shown = s.journal === saved.journal;
    saved = { journal: fresh, rev: r.rev, dirty: false };
    if (!up.newer) writeSaved();
    if (shown) s.journal = fresh;
    env.onChange?.(s);
  }

  function status() {
    return {
      phone: true,
      server: /** @type {'same' | 'waiting' | 'none'} */ (!cloud ? 'none' : saved.dirty ? 'waiting' : 'same'),
    };
  }

  return s;
}

/**
 * Подключить сессию к странице: копия на сервер при сворачивании и уходе со страницы, и когда появилась сеть.
 * @param {Session} s @param {Window} win @returns {() => void} отключить
 */
export function bindPage(s, win) {
  const doc = win.document;
  const hidden = () => {
    if (doc.visibilityState === 'hidden') s.flush();
  };
  const go = () => {
    s.flush();
  };
  doc.addEventListener('visibilitychange', hidden);
  win.addEventListener('pagehide', go);
  win.addEventListener('online', go);
  return () => {
    doc.removeEventListener('visibilitychange', hidden);
    win.removeEventListener('pagehide', go);
    win.removeEventListener('online', go);
  };
}
