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
// 7. Сервер не ответил → пробуем сами: 5 с, 10, 20, 40, дальше раз в 5 минут (retry.js); свёрнутое приложение не пробует,
//    при возвращении пробует сразу. Сервер отказал насовсем (4xx) → не долбим, status говорит 'refused'.
// 8. Очередь действий с общим партии (box, post.js) пишется одной записью с героем и переживает всё, что переживает он.
//
// Экран (этап C) сам спрашивает режим, когда session.mode === null, и зовёт session.choose(…).

import { readLocal, writeLocal, removeLocal } from './local.js';
import { cloudId } from './cloud.js';
import { upgrade } from './migrate.js';
import { makeRetry } from './retry.js';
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
 * @property {(j: Journal, box?: import('./post.js').Box) => boolean} commit  новый шаг (после play() ядра); box — новая очередь
 *   партии той же записью: false — не записалось, не изменилось ничего
 * @property {() => import('./post.js').Box | undefined} box  очередь действий с общим партии
 * @property {(m: Mode, o?: {keep?: boolean}) => void} choose  выбрать режим; keep — оставить то, что меняли в просмотре
 * @property {() => Promise<void>} flush         отправить на сервер сейчас (сворачивание, появилась сеть)
 * @property {() => void} rest                   приложение свернули: сервер не дёргаем
 * @property {() => Promise<void>} wake          вернулись или появилась сеть: пробуем сразу
 * @property {() => {phone: boolean, server: 'same' | 'waiting' | 'refused' | 'none'}} status  где герой сохранён;
 *   phone: false — на устройстве кончилось место, последний шаг только в памяти; refused — сервер запись не принял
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
    const num = local.num ? { num: local.num, nums: up.changed ? [] : local.nums || [] } : {};
    const s = makeSession(id, { hero: up.hero, past: up.changed ? [] : local.past, ...num }, {
      from: 'phone', box: local.box, rev: local.rev, dirty: local.dirty || up.changed, readonly: !!up.newer, mode: readMode(env, id),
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
 * @param {{from: Session['from'], rev: number, dirty: boolean, readonly?: boolean, mode: Mode | null, fresh?: boolean,
 *   box?: import('./post.js').Box}} o
 * @param {Env} env
 * @returns {Session}
 */
function makeSession(id, j0, o, env) {
  const setT = env.setTimer ?? ((fn, ms) => setTimeout(fn, ms));
  const clrT = env.clearTimer ?? ((t) => clearTimeout(t));
  const cloud = env.cloud && cloudId(id) ? env.cloud : null;

  /** Что лежит на телефоне (игра). В просмотре экран может показывать другое. */
  let saved = { journal: j0, rev: o.rev, dirty: o.dirty, box: o.box };
  let onPhone = true; // последняя запись на телефон удалась
  let refused = false; // сервер отказал именно этой записи: ждём следующей
  let seq = 0; // номер записи на телефоне: ответ сервера на старую запись не снимает «ждёт сервера» с новой
  /** @type {any} */
  let timer = null;
  /** @type {Promise<void> | null} */
  let pushing = null;
  let again = false;
  let closed = false;
  const retry = makeRetry({ run: () => void flush(), setTimer: setT, clearTimer: clrT });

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
    box: () => saved.box,
    flush,
    rest: () => retry.rest(),
    wake() {
      retry.wake();
      return flush();
    },
    status,
    link: (base) => `${base}?h=${id}`,
    close() {
      closed = true;
      if (timer != null) clrT(timer);
      timer = null;
      retry.stop();
    },
  });

  if (o.from !== 'phone' && !o.readonly) writeSaved(); // новый или пришёл с сервера: сразу на телефон
  if (o.mode === 'play' && !o.readonly) rememberPlay();
  s.ready = cloud && !o.readonly && !o.fresh ? meetServer() : saved.dirty && cloud && !o.readonly ? flush() : Promise.resolve();

  /** @param {Journal} j @param {import('./post.js').Box} [box] */
  function commit(j, box) {
    if (s.mode !== 'play' || s.readonly) {
      if (box) return false; // в просмотре с партией ничего не делают
      s.journal = j;
      s.viewChanged = true;
      return true;
    }
    const was = saved, had = onPhone;
    const moved = j.hero !== saved.journal.hero;
    saved = { ...saved, journal: j, dirty: saved.dirty || moved || !box, ...(box ? { box } : {}) };
    if (!writeSaved() && box) {
      onPhone = had;
      saved = was; // очередь без записи на телефоне потерялась бы вместе с вещью: не меняем ничего
      return false;
    }
    s.journal = j;
    rememberPlay();
    if (saved.dirty) later();
    return true;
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
    const { hero, past, num, nums } = saved.journal;
    onPhone = writeLocal(env.kv, id, { hero, past, rev: saved.rev, dirty: saved.dirty, at: now(env),
      ...(saved.box ? { box: saved.box } : {}), ...(num ? { num, nums: nums || [] } : {}) }).ok;
    return onPhone;
  }

  /** Сервер не взял запись: попробуем позже или скажем игроку. @param {import('./cloud.js').Fail} r */
  function missed(r) {
    refused = !!r.firm;
    if (refused) retry.ok();
    else retry.fail();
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
        if (!r.ok) { // остаётся «ждёт сервера»: уйдёт само, со следующим шагом или когда сеть появится
          if (!closed) missed(r);
          break;
        }
        retry.ok();
        refused = false;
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
    if (!r.ok) { // нет сети — играем с телефона
      if (saved.dirty && !closed) missed({ ...r, firm: false });
      return;
    }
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
    // прошлых шагов у пришедшего героя нет, догонять партию ему не надо: всё перекладывание в нём уже есть
    const box = saved.box ? { ...saved.box, led: [] } : undefined;
    const fresh = { ...startJournal(up.hero), ...(box?.num ? { num: box.num, nums: [] } : {}) };
    const shown = s.journal === saved.journal;
    saved = { journal: fresh, rev: r.rev, dirty: false, box };
    if (!up.newer) writeSaved();
    if (shown) s.journal = fresh;
    env.onChange?.(s);
  }

  function status() {
    return {
      phone: onPhone,
      server: /** @type {'same' | 'waiting' | 'refused' | 'none'} */ (!cloud ? 'none' : !saved.dirty ? 'same' : refused ? 'refused' : 'waiting'),
    };
  }

  return s;
}

/**
 * Подключить к странице сессию или почту партии (post.js): свернули или уходят — отправить и больше не пробовать;
 * вернулись или появилась сеть — попробовать сразу.
 * @param {{flush: () => Promise<any>, rest: () => void, wake: () => Promise<any>}} s @param {Window} win @returns {() => void} отключить
 */
export function bindPage(s, win) {
  const doc = win.document;
  const seen = () => {
    if (doc.visibilityState !== 'hidden') {
      s.wake();
      return;
    }
    s.flush();
    s.rest();
  };
  const go = () => {
    s.flush();
  };
  const net = () => {
    if (doc.visibilityState !== 'hidden') s.wake();
  };
  doc.addEventListener('visibilitychange', seen);
  win.addEventListener('pagehide', go);
  win.addEventListener('online', net);
  return () => {
    doc.removeEventListener('visibilitychange', seen);
    win.removeEventListener('pagehide', go);
    win.removeEventListener('online', net);
  };
}
