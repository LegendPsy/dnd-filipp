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
//    уходит в историю app_hero_history (why = conflict), ничего не теряется. Перед записью, если сервер мог уйти вперёд, героя
//    сперва читаем: его запись ложится рядом (app-fork), и то, что в ней перешло в партию или из неё, прибавляется к нашей
//    (settle, env.join): казна общая, и монета не должна пропасть вместе с проигравшей записью (ПТ-8). После этого листы всё ещё
//    разные → s.other() помнит второй, экран спрашивает, какой оставить (env.onFork, ui/two-heroes.js, СД-6), s.pick отвечает.
// 6а. Две закладки одного браузера пишут одну и ту же запись телефона (ЛМ-6). В записи стоит знак, кто её сделал: увидели чужой —
//    берём её (pull), лист показывает новое, когда спокоен. Шаг, сделанный до этого, — то же расхождение, что у двух устройств.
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

import { readLocal, writeLocal, isOwn, newerBox, markLocal, readForks, writeForks, KEY, MODE_KEY } from './local.js';
import { cloudId } from './cloud.js';
import { upgrade } from './migrate.js';
import { makeRetry } from './retry.js';
import { journal as startJournal, bare, same, numsOf, UNDO_MAX } from '../core/journal.js';

/** Через сколько после шага копия уходит на сервер. */
export const PUSH_MS = 2500;
/** Сколько помнится «Играю на сессии» после последнего шага игры. */
export const PLAY_MS = 3 * 60 * 60 * 1000;
/** Через сколько снова посмотреть, спокоен ли лист. */
export const CALM_MS = 400;
/** Канала нет: как часто спрашивать, не играли ли на другом устройстве. */
export const ASK_MS = 60_000;
/** Сколько отложенных записей героя держать. */
const FORKS_MAX = 3;
/** Сколько ждать ответа, какой лист оставить: дальше вопрос уже не о чем, второй лист остаётся в истории сервера. */
const FORK_OLD_MS = 7 * 24 * 60 * 60 * 1000;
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
 * @property {(s: Session, beside?: boolean) => void} [onChange]  герой на экране сменился сам: пришёл новее с сервера или (beside) из
 *   соседней закладки, его прошлые шаги целы
 * @property {(j: Journal, box: import('./post.js').Box | undefined, other: any) => {journal: Journal, box: import('./post.js').Box | undefined}} [join]
 *   перекладывания с партией, которые есть в другой записи героя, а здесь нет (post.js joinMoves)
 * @property {(s: Session) => void} [onFork]  есть второй вариант героя (s.other): спросить, какой оставить. Не задан — остаётся этот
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
 * @property {() => any} saved             герой, который записан: в просмотре на экране может быть другой
 * @property {(m: Mode, o?: {keep?: boolean}) => void} choose  выбрать режим; keep — оставить то, что меняли в просмотре
 * @property {(pic: string) => void} face        тот же портрет полегче (ui/open.js): заменить везде, где он стоит, не шаг игры
 * @property {() => Promise<void>} flush         отправить на сервер сейчас (сворачивание, появилась сеть)
 * @property {() => void} rest                   приложение свернули: сервер не дёргаем
 * @property {() => Promise<void>} wake          вернулись или появилась сеть: пробуем сразу
 * @property {() => {phone: boolean, server: 'same' | 'waiting' | 'refused' | 'none' | 'old', limit?: import('./cloud.js').Limit, own?: import('./cloud.js').Own}} status  где герой
 *   сохранён; phone: false — на устройстве кончилось место, последний шаг только в памяти; refused — сервер запись не принял;
 *   old — героя сохранила версия приложения новее этой, отсюда он не пишется;
 *   limit — почему сервер её не взял, если дело в его пределах; own — если дело в том, чей это герой
 * @property {boolean} gone                      героя удалили на другом устройстве, и его ещё не вернули
 * @property {() => Promise<boolean>} back       вернуть удалённого; false — сервер не ответил
 * @property {() => number} ver                  версия героя вместе с несохранёнными шагами: чем больше, тем новее
 * @property {() => Journal} now                 что на экране, сверив с записью телефона: её могла сменить соседняя закладка
 * @property {() => void} beside                  запись телефона сменила соседняя закладка: взять её
 * @property {() => import('./local.js').Fork | null} other  второй вариант героя, про который ещё не ответили
 * @property {(take: boolean) => void} pick      ответ: true — взять второй (это шаг, «↶» его отменит), false — оставить этот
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
  const mark = markLocal(env.kv, id), local = readLocal(env.kv, id);
  if (local) {
    const up = upgrade(local.hero);
    if (up.bad) return null;
    const num = local.num ? { num: local.num, nums: up.changed ? [] : local.nums || [] } : {};
    const s = makeSession(id, { hero: up.hero, past: up.changed ? [] : local.past, ...num }, {
      from: 'phone', mark, box: local.box, back: local.back, rev: local.rev, dirty: local.dirty || up.changed, steps: local.steps, readonly: !!up.newer, mode: readMode(env, id), own: isOwn(env.kv, id, local),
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
/** Чем один лист отличается от другого для игрока: журнал бросков, вид и портрет не в счёт, номера вещей тоже. @param {any} hero */
function gist(hero) {
  const { log, prefs, who, bag, ...rest } = hero;
  const { portrait, ...name } = who || {};
  const { items, money, ...pack } = bag || {};
  return { ...rest, who: name, bag: { ...pack, money: Object.fromEntries(Object.entries(money || {}).filter(([, v]) => v)),
    items: (items || []).map((/** @type {any} */ it) => JSON.stringify({ ...it, uid: undefined })).sort() } };
}
/** @param {Env} env */
const now = (env) => (env.now ? env.now() : Date.now());

/**
 * @param {string} id @param {Journal} j0
 * @param {{from: Session['from'], rev: number, dirty: boolean, readonly?: boolean, mode: Mode | null, fresh?: boolean,
 *   box?: import('./post.js').Box, steps?: number, ch?: string, own?: boolean, back?: boolean, mark?: string | null}} o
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
  /** Кто пишет отсюда и знак записи, которую мы видели последней. */
  const me = newHeroId().slice(0, 8);
  let mark = o.mark ?? null;
  /** Запись телефона ушла вперёд, а на экране ещё прежнее. */
  let behind = false;
  /** Прошлая отправка не удалась: сервер мог её и записать, и уйти вперёд. */
  let ask = false;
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

  /** Есть отложенная запись (app-fork), которую ещё не разобрали. */
  let forked = readForks(env.kv, id).length > 0;
  /** Лист игры, от которого начали менять в просмотре. @type {any} */
  let viewFrom = null;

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
    saved: () => saved.journal.hero,
    now() {
      if (pull() && quiet()) turn();
      return s.journal;
    },
    beside() {
      if (pull()) turnSoon();
    },
    face,
    flush,
    rest() {
      awake = false;
      retry.rest();
    },
    wake() {
      awake = true;
      s.beside();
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
    other,
    pick,
    close() {
      closed = true;
      if (timer != null) clrT(timer);
      timer = null;
      for (const t of [turning, settling]) if (t != null) clrT(t);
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
  if (forked) s.ready.then(settleSoon); // в прошлый раз не разобрали или не ответили

  /** @param {Journal} j @param {import('./post.js').Box} [box] */
  function commit(j, box) {
    pull();
    if (s.mode !== 'play' || s.readonly) {
      if (box) return false; // в просмотре с партией ничего не делают
      if (!s.viewChanged) viewFrom = saved.journal.hero;
      s.journal = j;
      s.viewChanged = true;
      return true;
    }
    const was = saved, had = onPhone;
    own = true;
    if (behind) aside(saved.journal.hero, { tab: true }); // соседняя закладка ушла вперёд, пока здесь шёл бросок
    behind = false;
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
    if (forked) settleSoon();
    return true;
  }

  /** @param {string} pic */
  function face(pic) {
    const old = saved.journal.hero.who?.portrait;
    if (s.readonly || !old || old === pic || pull()) return;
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
    if (wasView) behind = false; // лист игры сейчас возьмём свежий
    s.mode = 'play';
    rememberPlay();
    if (lost) found();
    if (wasView && s.viewChanged && opt.keep) {
      s.viewChanged = false;
      // пока смотрели, героем сыграли на другом устройстве: его лист не затираем, о нём спросят (правило 6)
      if (viewFrom !== saved.journal.hero) aside(saved.journal.hero);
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
    mark = `${me}.${seq}`;
    onPhone = writeLocal(env.kv, id, { w: mark, hero, past, rev: saved.rev, dirty: saved.dirty, at: now(env), ...(own ? { own } : {}), ...(back ? { back } : {}),
      ...(saved.steps ? { steps: saved.steps } : {}), ...(saved.box ? { box: saved.box } : {}), ...(num ? { num, nums: nums || [] } : {}) }).ok;
    return onPhone;
  }

  /** Можно ли сейчас сменить героя на экране. */
  const quiet = () => !env.calm || env.calm();

  /** Запись телефона сделала не эта закладка: берём её. @returns {boolean} взяли */
  function pull() {
    if (closed || s.readonly) return false;
    const now1 = markLocal(env.kv, id);
    if (now1 === null || now1 === mark) return false;
    mark = now1;
    const rec = readLocal(env.kv, id), up = rec && upgrade(rec.hero);
    if (!rec || !up || up.bad) return false;
    if (up.newer) { // рядом уже новая версия приложения: её запись отсюда не переписываем
      s.readonly = true;
      s.mode = 'view';
    }
    const num = rec.num ? { num: rec.num, nums: rec.nums || [] } : {};
    seq++;
    behind = true;
    own ||= !!rec.own;
    saved = { journal: { hero: up.hero, past: rec.past, ...num }, rev: rec.rev, dirty: rec.dirty, box: rec.box, steps: rec.steps ?? (rec.dirty ? 1 : 0) };
    return true;
  }

  /** Показать то, что взяли у соседней закладки. В просмотре своё на экране не трогаем. */
  function turn() {
    if (s.mode === 'play' || !s.viewChanged) behind = false;
    if (s.journal === saved.journal || (s.mode !== 'play' && s.viewChanged)) return;
    s.journal = saved.journal;
    env.onChange?.(s, true);
  }
  /** @type {any} */
  let turning = null;
  function turnSoon() {
    if (turning != null) clrT(turning);
    turning = null;
    if (closed) return;
    if (quiet()) turn();
    else turning = setT(turnSoon, CALM_MS);
  }

  /** Отложить другую запись этого же героя: сначала на телефон, разберём, когда лист спокоен.
   * @param {any} hero @param {{wrote?: number, tab?: boolean}} [o] wrote — когда её сделали; tab — в соседней вкладке */
  function aside(hero, o = {}) {
    const up = upgrade(hero);
    if (up.bad || up.newer) return;
    const { log, who, ...rest } = up.hero;
    const { portrait, ...name } = who || {}; // портрет тяжёлый и общий: остаётся нынешний
    const at = readLocal(env.kv, id)?.at, t = now(env), wrote = o.tab ? at : o.wrote, mine = o.tab ? t : at;
    const fork = { hero: { ...rest, who: name }, at: t, ...(wrote ? { wrote } : {}), ...(mine ? { mine } : {}), ...(o.tab ? { tab: true } : {}) };
    forked = writeForks(env.kv, id, [...readForks(env.kv, id), fork].slice(-FORKS_MAX)) || forked;
  }

  /** Разобрать отложенное: чужие перекладывания с партией прибавляются к нашим, о самом листе спрашиваем. */
  function settleForks() {
    forked = false;
    const list = readForks(env.kv, id);
    let journal = saved.journal, box = saved.box;
    for (const f of list) if (env.join) ({ journal, box } = env.join(journal, box, f.hero));
    if (journal !== saved.journal) {
      const shown = s.journal === saved.journal;
      saved = { ...saved, journal, box, dirty: true, steps: saved.steps + 1 };
      if (!writeSaved()) return; // места нет: отложенное лежит, разберём в следующий раз
      if (shown) s.journal = journal;
      if (shown) env.onChange?.(s, true);
      later();
    }
    const last = env.onFork && list.filter(apart).pop();
    writeForks(env.kv, id, last ? [last] : []);
    if (last) env.onFork?.(s);
  }

  /** Второй лист и правда другой: не наш прошлый шаг (ответ сервера на него потерялся) и не то же самое. @param {import('./local.js').Fork} f */
  function apart(f) {
    if (now(env) - f.at > FORK_OLD_MS) return false;
    const mine = gist(saved.journal.hero);
    return !same(gist(even(f).journal.hero), mine) && !saved.journal.past.some((h) => same(gist(h), gist(f.hero)));
  }

  /** Второй лист, в котором учтены и наши перекладывания с партией. @param {import('./local.js').Fork} f */
  function even(f) {
    const cur = saved.journal, { portrait } = cur.hero.who || {};
    const hero = { ...f.hero, id, who: { ...f.hero.who, ...(portrait ? { portrait } : {}) }, ...(cur.hero.log ? { log: cur.hero.log } : {}) };
    const j = { hero, past: [], ...(saved.box?.num ? { num: saved.box.num, nums: [] } : {}) };
    return env.join ? env.join(j, saved.box, cur.hero) : { journal: j, box: saved.box };
  }

  function other() {
    const f = s.readonly ? undefined : readForks(env.kv, id).filter(apart).pop();
    return f ? { ...f, hero: even(f).journal.hero } : null;
  }

  /** @param {boolean} take */
  function pick(take) {
    pull();
    const f = readForks(env.kv, id).filter(apart).pop();
    if (take && f && s.mode === 'play' && !s.readonly) {
      const cur = saved.journal, { journal: to, box } = even(f);
      const num = to.num ? { num: to.num, nums: [...numsOf(cur), cur.num || 0].slice(-UNDO_MAX) } : {};
      if (!commit({ hero: to.hero, past: [...cur.past, bare(cur.hero)].slice(-UNDO_MAX), ...num }, box)) return;
      env.onChange?.(s, true);
    }
    writeForks(env.kv, id, []);
  }

  /** @type {any} */
  let settling = null;
  function settleSoon() {
    if (settling != null) clrT(settling);
    settling = null;
    if (closed || !forked) return;
    if (quiet()) settleForks();
    else settling = setT(settleSoon, CALM_MS);
  }

  /** Сервер не взял запись: попробуем позже или скажем игроку. @param {import('./cloud.js').Fail} r */
  function missed(r) {
    refused = !!r.firm;
    limit = r.limit;
    whose = r.own;
    if (refused) retry.ok();
    else {
      ask = true;
      retry.fail();
    }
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
        pull();
        if (!saved.dirty) break; // соседняя закладка уже отправила
        if (back && cloud.back) {
          const b = await cloud.back(id);
          if (b.ok || b.firm) back = false;
          else {
            missed(b);
            break;
          }
        }
        if (!await ahead()) break;
        if (closed && !saved.dirty) break;
        const mine = seq, sent = saved.steps;
        const r = await cloud.save(id, saved.journal.hero, saved.rev);
        if (!r.ok) { // остаётся «ждёт сервера»: уйдёт само, со следующим шагом или когда сеть появится
          if (!closed) missed(r);
          break;
        }
        retry.ok();
        pull();
        lost = ask = false;
        refused = false;
        limit = whose = undefined;
        if (r.gone) fell();
        if (r.over) break; // стёрт насовсем, шаги не записаны: ждём, вернут ли его
        saved = { ...saved, rev: r.rev, dirty: seq !== mine, steps: saved.steps - sent };
        writeSaved();
        tuned(r.ch);
        if (r.was) aside(r.was);
        settleSoon();
        if (seq - 1 !== mine) again = true; // пока ждали ответ, был новый шаг
      } while (again && saved.dirty && !closed);
    })().finally(() => {
      pushing = null;
    });
    return pushing;
  }

  /**
   * Перед записью: сервер мог уйти вперёд (позвонил, канал молчал, прошлая отправка сорвалась)? Его запись откладываем, потом
   * пишем свою. @returns {Promise<boolean>} false — сервер не ответил, не пишем
   */
  async function ahead() {
    if (!cloud || !(ask || unsure || heard > saved.rev) || !saved.rev) return true;
    const r = await cloud.load(id, { rev: saved.rev, hero: saved.journal.hero });
    if (!r.ok) {
      if (!closed) missed(r);
      return false;
    }
    ask = unsure = false;
    heard = 0;
    if (r.found && !r.same && r.rev > saved.rev) {
      aside(r.hero, { wrote: r.at });
      if (quiet()) settleForks();
    }
    return true;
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
      aside(r.hero, { wrote: r.at });
      settleSoon();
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
          await flush(); // играют здесь: правило 6
          if (saved.dirty) { // не ушло: спросим перед следующей попыткой, а здесь не крутимся
            heard = 0;
            unsure = false;
          }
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
    const start = { ...startJournal(up.hero), ...num };
    const shown = s.journal === saved.journal;
    // запись с того устройства могла лечь поверх нашей, не видев наших перекладываний с партией: они догоняют её
    const got = env.join && !up.newer ? env.join(start, box, saved.journal.hero) : { journal: start, box };
    const fresh = got.journal, more = fresh !== start;
    saved = { journal: fresh, rev: r.rev, dirty: more, box: got.box, steps: more ? 1 : 0 };
    if (!up.newer) writeSaved();
    if (shown) s.journal = fresh;
    env.onChange?.(s);
    if (more) later();
  }

  function status() {
    return {
      phone: onPhone,
      server: /** @type {'same' | 'waiting' | 'refused' | 'none' | 'old'} */ (s.readonly ? 'old' : !cloud ? 'none' : !saved.dirty ? 'same' : refused ? 'refused' : 'waiting'),
      ...(cloud && saved.dirty && limit ? { limit } : {}),
      ...(cloud && whose ? { own: whose } : {}),
    };
  }

  return s;
}

/**
 * Подключить к странице сессию, почту партии (post.js) или живую связь (live.js): свернули или уходят — отправить и больше
 * не пробовать; вернулись или появилась сеть — попробовать сразу.
 * @param {{flush: () => Promise<any>, rest: () => void, wake: () => Promise<any>, id?: string, beside?: () => void}} s @param {Window} win @returns {() => void} отключить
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
  /** Запись этого героя сменила соседняя закладка. @param {StorageEvent} e */
  const beside = (e) => {
    if (s.id && e.key === KEY.hero(s.id)) s.beside?.();
  };
  doc.addEventListener('visibilitychange', seen);
  win.addEventListener('storage', beside);
  win.addEventListener('pagehide', go);
  win.addEventListener('pageshow', back);
  win.addEventListener('online', net);
  return () => {
    doc.removeEventListener('visibilitychange', seen);
    win.removeEventListener('storage', beside);
    win.removeEventListener('pagehide', go);
    win.removeEventListener('pageshow', back);
    win.removeEventListener('online', net);
  };
}
