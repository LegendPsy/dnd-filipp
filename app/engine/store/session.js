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
// 5. Героя на этом устройстве ещё нет (…/app/?h=<код героя>) → берём с сервера. Героя аккаунта сервер отдаёт только хозяину.
// 6. Два устройства писали одного героя: побеждает то, где играли (телефон главный), прежняя запись сервера
//    уходит в историю app_hero_history (why = conflict), ничего не теряется.
//
// 7. Сервер не ответил → пробуем сами: 5 с, 10, 20, 40, дальше раз в 5 минут (retry.js); свёрнутое приложение не пробует,
//    при возвращении пробует сразу. Сервер отказал насовсем (4xx) → не долбим, status говорит 'refused'.
// 8. Второе устройство того же героя (телефон и планшет): сохранили на одном — сервер звонит другому (live.js), и оно берёт
//    новое, если у него самого нет несохранённых шагов. Подменять героя под пальцем, во время броска или открытого вопроса
//    нельзя: ждём, пока лист спокоен (env.calm). Несохранённые шаги есть у обоих — правило 6.
// 9. Очередь действий с общим партии (box, post.js) пишется одной записью с героем и переживает всё, что переживает он.
// 10. Героя удалили на другом устройстве: сервер отвечает gone. Шаги отсюда он принимает, но герой остаётся удалённым, пока игрок
//    не скажет «Вернуть» (env.onGone, потом s.back). «Не знаю такого» — другое дело: сыграли — герой отдаётся целиком (lost).
//
// Экран (этап C) сам спрашивает режим, когда session.mode === null, и зовёт session.choose(…).

import { readLocal, writeLocal, isOwn, newerBox, MODE_KEY } from './local.js';
import { cloudId } from './cloud.js';
import { upgrade } from './migrate.js';
import { makeRetry } from './retry.js';
import { journal as startJournal } from '../core/journal.js';

/** Через сколько после шага копия уходит на сервер. */
export const PUSH_MS = 2500;
/** Сколько помнится «Играю на сессии» после последнего шага игры. */
export const PLAY_MS = 3 * 60 * 60 * 1000;
/** Через сколько снова посмотреть, спокоен ли лист. */
export const CALM_MS = 400;
/** Канала нет: как часто спрашивать, не играли ли на другом устройстве. */
export const ASK_MS = 60_000;
/** Версия карточки для партии: сохранение героя и шаги после него (party-sync.js). */
const STEPS = 1_000_000;

export { MODE_KEY };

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
 * @property {(s: Session) => void} [onGone]  героя удалили на другом устройстве: спросить, вернуть ли
 * @property {(own: import('./cloud.js').Own) => void} [onRefuse]  героя здесь нет, а сервер его не отдал: он чужой или вы не вошли
 * @property {import('./live.js').Live} [live]  звонки сервера; без них героя сверяем только при открытии
 * @property {() => boolean} [calm]     можно ли сейчас сменить героя на экране: нет броска, вопроса, пальца на листе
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
 * @property {(pic: string) => void} face        тот же портрет полегче (ui/open.js): заменить везде, где он стоит, не шаг игры
 * @property {() => Promise<void>} flush         отправить на сервер сейчас (сворачивание, появилась сеть)
 * @property {() => void} rest                   приложение свернули: сервер не дёргаем
 * @property {() => Promise<void>} wake          вернулись или появилась сеть: пробуем сразу
 * @property {() => {phone: boolean, server: 'same' | 'waiting' | 'refused' | 'none', limit?: import('./cloud.js').Limit, own?: import('./cloud.js').Own}} status  где герой
 *   сохранён; phone: false — на устройстве кончилось место, последний шаг только в памяти; refused — сервер запись не принял;
 *   limit — почему сервер её не взял, если дело в его пределах; own — если дело в том, чей это герой
 * @property {boolean} gone                      героя удалили на другом устройстве, и его ещё не вернули
 * @property {() => Promise<boolean>} back       вернуть удалённого; false — сервер не ответил
 * @property {() => number} ver                  версия героя вместе с несохранёнными шагами: чем больше, тем новее
 * @property {() => void} close
 */

/** Новый код героя: 32 знака 0–9 a–f из crypto. Он же ключ на сервере и в ссылке переноса. */
export function newHeroId() {
  const b = globalThis.crypto.getRandomValues(new Uint8Array(16));
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}

/**
 * Создать нового героя: сразу на телефон (и копией на сервер), режим «Играю».
 * На телефон не записался (кончилось место) → null: героя нет нигде, вызвавший говорит об этом и ничего своего не стирает.
 * @param {any} hero запись героя (hero.id заменится новым кодом) @param {Env} env
 * @returns {Session | null}
 */
export function createHero(hero, env) {
  const id = newHeroId();
  const h = { ...structuredClone(hero), id };
  const s = makeSession(id, startJournal(h), { from: 'new', rev: 0, dirty: true, mode: 'play', own: true }, env);
  if (s.status().phone) return s;
  s.close();
  put(env.kv, MODE_KEY.play(id), null);
  return null;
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
      from: 'phone', box: local.box, back: local.back, rev: local.rev, dirty: local.dirty || up.changed, steps: local.steps, readonly: !!up.newer, mode: readMode(env, id), own: isOwn(env.kv, id, local),
    }, env);
    return s;
  }
  if (!env.cloud || !cloudId(id)) return null;
  const r = await env.cloud.load(id);
  if (!r.ok && r.own) env.onRefuse?.(r.own);
  if (!r.ok || !r.found) return null;
  const up = upgrade(r.hero);
  if (up.bad) return null;
  return makeSession(id, startJournal(up.hero), {
    from: 'server', rev: r.rev, dirty: false, readonly: !!up.newer, mode: readMode(env, id), fresh: true, ch: r.ch,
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
 *   box?: import('./post.js').Box, steps?: number, ch?: string, own?: boolean, back?: boolean}} o
 * @param {Env} env
 * @returns {Session}
 */
function makeSession(id, j0, o, env) {
  const setT = env.setTimer ?? ((fn, ms) => setTimeout(fn, ms));
  const clrT = env.clearTimer ?? ((t) => clearTimeout(t));
  const cloud = env.cloud && cloudId(id) ? env.cloud : null;

  /** Что лежит на телефоне (игра). В просмотре экран может показывать другое. */
  let saved = { journal: j0, rev: o.rev, dirty: o.dirty, box: o.box, steps: o.steps ?? (o.dirty ? 1 : 0) };
  /** Свой герой: здесь его создали или им играли. */
  let own = !!o.own;
  /** Сервер такого героя не знает: его удалили на другом устройстве (или вернули сервер из копии). Просто открытый герой туда не
   * возвращается, сыграли им — возвращается (находка СД-11). */
  let lost = false;
  /** Вернули из «Удалённых» без связи: сказать серверу до первого сохранения. */
  let back = !!o.back;
  let onPhone = true; // последняя запись на телефон удалась
  let refused = false; // сервер отказал именно этой записи: ждём следующей
  /** Предел сервера, в который упёрлась последняя запись. @type {import('./cloud.js').Limit | undefined} */
  let limit;
  /** Чей герой, если дело в этом. @type {import('./cloud.js').Own | undefined} */
  let whose;
  let seq = 0; // номер записи на телефоне: ответ сервера на старую запись не снимает «ждёт сервера» с новой
  /** @type {any} */
  let timer = null;
  /** @type {Promise<void> | null} */
  let pushing = null;
  let again = false;
  let closed = false, awake = true;
  /** Версия из звонка (0 — не слышали) и «звонок мог пройти мимо, спросить». */
  let heard = 0, unsure = false;
  /** @type {Promise<void> | null} */
  let meeting = null;
  /** Сервер звонит об этом герое: имя канала. */
  let ch = o.ch || '';
  const retry = makeRetry({ run: () => { void flush(); void meet(); }, setTimer: setT, clearTimer: clrT });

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
    face,
    flush,
    rest() {
      awake = false;
      retry.rest();
    },
    wake() {
      awake = true;
      retry.wake();
      const sent = flush();
      void meet();
      return sent;
    },
    status,
    ver: () => saved.rev * STEPS + Math.min(saved.steps, STEPS - 1),
    gone: false,
    async back() {
      if (!cloud?.back) return false;
      const r = await cloud.back(id);
      if (!r.ok) return false;
      s.gone = false;
      if (!r.found) saved = { ...saved, rev: 0 }; // стёрт насовсем: сервер заведёт его заново
      saved = { ...saved, dirty: true };
      writeSaved();
      await flush();
      return true;
    },
    close() {
      closed = true;
      if (timer != null) clrT(timer);
      timer = null;
      retry.stop();
    },
  });

  if (o.from !== 'phone' && !o.readonly) writeSaved(); // новый или пришёл с сервера: сразу на телефон
  if (o.mode === 'play' && !o.readonly) rememberPlay();
  if (cloud && !o.readonly) {
    env.live?.on('hero', {
      news(v) {
        if (!ch) return; // сервер прежнего вида: звонков нет, а «нет ли нового» — это весь герой с портретом
        if (v === null) unsure = true;
        else heard = Math.max(heard, v);
        void meet();
      },
      poll: () => (ch ? ASK_MS : 0),
    });
    env.live?.tune('hero', ch);
  }
  // новый герой не лёг на телефон: на сервер его тоже не шлём, иначе там останется герой, кода которого никто не знает
  s.ready = o.from === 'new' && !onPhone ? Promise.resolve() : cloud && !o.readonly && !o.fresh ? meetServer() : saved.dirty && cloud && !o.readonly ? flush() : Promise.resolve();

  /** @param {Journal} j @param {import('./post.js').Box} [box] */
  function commit(j, box) {
    if (s.mode !== 'play' || s.readonly) {
      if (box) return false; // в просмотре с партией ничего не делают
      s.journal = j;
      s.viewChanged = true;
      return true;
    }
    const was = saved, had = onPhone;
    own = true;
    const moved = j.hero !== saved.journal.hero;
    const step = moved || !box;
    saved = { ...saved, journal: j, dirty: saved.dirty || step, steps: saved.steps + (step ? 1 : 0), ...(box ? { box } : {}) };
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

  /** @param {string} pic */
  function face(pic) {
    const old = saved.journal.hero.who?.portrait;
    if (s.readonly || !old || old === pic) return;
    const put1 = (/** @type {any} */ h) => (h.who?.portrait === old ? { ...h, who: { ...h.who, portrait: pic } } : h);
    const put = (/** @type {Journal} */ j) => ({ ...j, hero: put1(j.hero), past: j.past.map(put1) });
    const same = s.journal === saved.journal;
    saved = { ...saved, journal: put(saved.journal), dirty: true, steps: saved.steps + 1 };
    s.journal = same ? saved.journal : put(s.journal);
    writeSaved();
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
    if (lost) found();
    if (wasView && s.viewChanged && opt.keep) {
      s.viewChanged = false;
      commit(s.journal);
    } else if (wasView) {
      s.viewChanged = false;
      s.journal = saved.journal; // лист игры возвращается на место
    }
  }

  /** Героем играют здесь, а сервер его не знает: отдать целиком. */
  function found() {
    lost = false;
    saved = { ...saved, dirty: true };
    writeSaved();
    later();
  }

  function rememberPlay() {
    put(env.kv, MODE_KEY.play(id), JSON.stringify({ t: now(env) }));
  }

  function writeSaved() {
    seq++;
    const { hero, past, num, nums } = saved.journal;
    onPhone = writeLocal(env.kv, id, { hero, past, rev: saved.rev, dirty: saved.dirty, at: now(env), ...(own ? { own } : {}), ...(back ? { back } : {}),
      ...(saved.steps ? { steps: saved.steps } : {}), ...(saved.box ? { box: saved.box } : {}), ...(num ? { num, nums: nums || [] } : {}) }).ok;
    return onPhone;
  }

  /** Сервер не взял запись: попробуем позже или скажем игроку. @param {import('./cloud.js').Fail} r */
  function missed(r) {
    refused = !!r.firm;
    limit = r.limit;
    whose = r.own;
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
        const mine = seq, sent = saved.steps;
        if (back && cloud.back) {
          const b = await cloud.back(id);
          if (b.ok || b.firm) back = false;
          else {
            missed(b);
            break;
          }
        }
        const r = await cloud.save(id, saved.journal.hero, saved.rev);
        if (!r.ok) { // остаётся «ждёт сервера»: уйдёт само, со следующим шагом или когда сеть появится
          if (!closed) missed(r);
          break;
        }
        retry.ok();
        lost = false;
        refused = false;
        limit = whose = undefined;
        if (r.gone) fell();
        if (r.over) break; // стёрт насовсем, шаги не записаны: ждём, вернут ли его
        saved = { ...saved, rev: r.rev, dirty: seq !== mine, steps: saved.steps - sent };
        writeSaved();
        tuned(r.ch);
        if (seq - 1 !== mine) again = true; // пока ждали ответ, был новый шаг
      } while (again && saved.dirty && !closed);
    })().finally(() => {
      pushing = null;
    });
    return pushing;
  }

  /** Героя удалили на другом устройстве: спросить один раз. */
  function fell() {
    if (s.gone || closed) return;
    s.gone = true;
    env.onGone?.(s);
  }

  /** @param {string | undefined} to имя канала из ответа сервера */
  function tuned(to) {
    if (!to || closed) return;
    ch = to;
    env.live?.tune('hero', ch);
  }

  /** При открытии с телефона: сервер мог получить героя новее (играли на другом устройстве). */
  async function meetServer() {
    if (!cloud) return;
    const r = await cloud.load(id, { rev: saved.rev, hero: saved.journal.hero });
    if (!r.ok) { // нет сети — играем с телефона, спросим ещё раз
      unsure = !r.firm;
      if ((saved.dirty || unsure) && !closed) missed({ ...r, firm: !!r.own });
      return;
    }
    if (!r.found && r.gone && !back) {
      fell();
      return;
    }
    if (r.found) tuned(r.ch);
    if (!r.found || r.same || r.rev <= saved.rev) {
      lost = !r.found;
      if (lost && s.mode === 'play') found();
      if (saved.dirty) await flush();
      return;
    }
    // на сервере новее
    if (saved.dirty) {
      await flush(); // телефон главный: сервер сохранит своё в истории как conflict
      return;
    }
    if (env.calm && !env.calm()) { // пока сервер отвечал, начали бросок
      unsure = true;
      void meet();
    } else arrive(r);
  }

  /** Лист открыт, а на сервере, похоже, новее: взять, когда здесь спокойно. Один разговор за раз. */
  function meet() {
    meeting ??= (async () => {
      while (cloud && !closed && awake && !s.readonly) {
        if (pushing) await pushing; // звонок мог быть о своём же сохранении: ответ на него уже в пути
        if (!unsure && heard <= saved.rev) return;
        if (saved.dirty) {
          heard = 0;
          unsure = false;
          await flush(); // играют здесь: правило 6
          continue;
        }
        if (env.calm && !env.calm()) {
          await new Promise((ok) => setT(() => ok(0), CALM_MS));
          continue;
        }
        // звонок приходит после записи, поэтому ответ на вопрос, заданный сейчас, не старее всего, что уже слышали
        const mine = seq;
        heard = 0;
        unsure = false;
        const r = await cloud.load(id, { rev: saved.rev, hero: saved.journal.hero });
        if (closed) return;
        if (!r.ok) {
          unsure = !r.firm;
          if (unsure) retry.fail();
          return;
        }
        if (!saved.dirty) retry.ok();
        // героя на сервере больше нет (удалили на другом устройстве): отсюда он не воскресает, пока не сыграют
        if (!r.found && r.gone && !back) {
          fell();
          return;
        }
        if (!r.found) lost = true;
        if (!r.found || r.same || r.rev <= saved.rev) continue;
        tuned(r.ch);
        if (seq !== mine || (env.calm && !env.calm())) unsure = true; // пока ждали ответ, здесь начали играть
        else arrive(r);
      }
    })().finally(() => {
      meeting = null;
    });
    return meeting;
  }

  /** Герой с сервера новее, своих несохранённых шагов нет: он встаёт на место прежнего. @param {{hero: any, rev: number}} r */
  function arrive(r) {
    const up = upgrade(r.hero);
    if (up.bad) return;
    if (up.newer) {
      s.readonly = true;
      s.mode = 'view';
    }
    // прошлых шагов у пришедшего героя нет
    const { box, ...num } = newerBox(saved.box);
    const fresh = { ...startJournal(up.hero), ...num };
    const shown = s.journal === saved.journal;
    saved = { journal: fresh, rev: r.rev, dirty: false, box, steps: 0 };
    if (!up.newer) writeSaved();
    if (shown) s.journal = fresh;
    env.onChange?.(s);
  }

  function status() {
    return {
      phone: onPhone,
      server: /** @type {'same' | 'waiting' | 'refused' | 'none'} */ (!cloud ? 'none' : !saved.dirty ? 'same' : refused ? 'refused' : 'waiting'),
      ...(cloud && saved.dirty && limit ? { limit } : {}),
      ...(cloud && whose ? { own: whose } : {}),
    };
  }

  return s;
}

/**
 * Подключить к странице сессию, почту партии (post.js) или живую связь (live.js): свернули или уходят — отправить и больше
 * не пробовать; вернулись или появилась сеть — попробовать сразу.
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
  /** Страницу вернули из памяти браузера («назад» на айфоне). @param {PageTransitionEvent} e */
  const back = (e) => {
    if (e.persisted) net();
  };
  doc.addEventListener('visibilitychange', seen);
  win.addEventListener('pagehide', go);
  win.addEventListener('pageshow', back);
  win.addEventListener('online', net);
  return () => {
    doc.removeEventListener('visibilitychange', seen);
    win.removeEventListener('pagehide', go);
    win.removeEventListener('pageshow', back);
    win.removeEventListener('online', net);
  };
}
