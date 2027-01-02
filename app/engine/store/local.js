// @ts-check
// Герой на телефоне. Телефон главный: игра идёт без сети, сервер получает копию.
//
// Ключи (только с приставкой app-, чтобы не задеть старые листы на том же адресе):
//   app-hero:<id>       запись {hero, past, rev, dirty, at}: герой, прошлые шаги для отмены, ревизия сервера,
//                       «есть то, чего сервер ещё не видел», время записи; рядом, если они есть,
//                       steps (сколько шагов сервер ещё не видел),
//                       box (очередь действий с общим партии, post.js) и её номера num, nums: всё ОДНОЙ записью с героем
//   app-hero-prev:<id>  прошлая удачная запись: если основная испортилась, герой берётся отсюда
//   app-heroes          список героев на этом телефоне [{id, name, at}]
//   app-gone, app-gone-hero:<id>  удалённые герои, которых ещё можно вернуть (gone.js)
//   app-grow:<id>       начатые и не законченные уровни, у каждого свой черновик (окно engine/ui/level.js); выборы отменённых
//                       уровней лежат не здесь, а в самом герое (prefs.back)
//   app-fork:<id>       героем играли на двух устройствах сразу: второй вариант, пока его не разобрали (session.js)
//   app-use:<id>        начатое и не законченное применение (unfinished.js): лист спросит о нём при открытии
//   app-mine, app-account, app-login, app-door  герои аккаунта и вход (mine.js, account.js)
//
// МЕСТО НА ТЕЛЕФОНЕ КОНЧАЕТСЯ (около 5 млн знаков на весь сайт, у айфона вдвое меньше). Поэтому:
//   портрет в записи один: в прошлых шагах вместо картинки стоит {same: N}, 0 — та же, что у героя, 1, 2… — из pics;
//   запасная запись хранит героя без прошлых шагов;
//   не влезло — место отдают другие герои: сначала их шаги отмены, потом их запасные записи (putRoom), последними копии
//   удалённых. Сами герои никогда.
//
// Хранилище передаётся снаружи (window.localStorage или подделка в проверках).

/** @typedef {{getItem(k: string): string | null, setItem(k: string, v: string): void, removeItem(k: string): void}} KV */

/**
 * @typedef {Object} Saved
 * @property {string} [w]    кто и какой по счёту записью это сделал: соседняя закладка узнаёт чужую запись (markLocal)
 * @property {any} hero      герой
 * @property {any[]} past    прошлые герои для отмены (journal.past)
 * @property {number} rev    ревизия сервера, от которой эта запись (0 — сервер героя ещё не видел)
 * @property {boolean} dirty есть изменения, которых сервер ещё не получил
 * @property {number} at     когда записано (мс)
 * @property {boolean} [own]  герой свой: его здесь создали или им здесь играли (крестик удалит его и с сервера)
 * @property {boolean} [back] удалённого вернули здесь, а сервер об этом ещё не знает
 * @property {number} [steps] сколько шагов после rev сервер ещё не видел
 * @property {import('./post.js').Box} [box]  очередь действий с общим партии
 * @property {number} [num]    сколько перекладываний с партией уже учтено в hero (journal.num)
 * @property {number[]} [nums] то же для каждого из past (journal.nums)
 */

export const KEY = {
  hero: (/** @type {string} */ id) => 'app-hero:' + id,
  prev: (/** @type {string} */ id) => 'app-hero-prev:' + id,
  list: 'app-heroes',
  grow: (/** @type {string} */ id) => 'app-grow:' + id,
  use: (/** @type {string} */ id) => 'app-use:' + id,
  fork: (/** @type {string} */ id) => 'app-fork:' + id,
  gone: 'app-gone',
  mine: 'app-mine',
  goneHero: (/** @type {string} */ id) => 'app-gone-hero:' + id,
};

/** «Играю / Смотрю» (session.js): когда последний раз играли и что выбрано в этой вкладке. */
export const MODE_KEY = {
  play: (/** @type {string} */ id) => 'app-play:' + id,
  tab: (/** @type {string} */ id) => 'app-mode:' + id,
};

/** @param {string | null} s */
function parse(s) {
  if (s == null) return null;
  try {
    const v = JSON.parse(s);
    return v && typeof v === 'object' && v.hero && typeof v.hero === 'object' ? v : null;
  } catch {
    return null;
  }
}

/** Запись для телефона: одинаковые портреты прошлых шагов лежат один раз. @param {Saved} rec */
function pack(rec) {
  const own = rec.hero?.who?.portrait;
  /** @type {string[]} */
  const pics = [];
  const past = rec.past.map((h) => {
    const p = h?.who?.portrait;
    if (typeof p !== 'string' || !p) return h;
    let same = p === own ? 0 : pics.indexOf(p) + 1;
    if (!same && p !== own) same = pics.push(p);
    return { ...h, who: { ...h.who, portrait: { same } } };
  });
  return { ...rec, past, ...(pics.length ? { pics } : {}) };
}

/** Прошлые шаги с портретами на месте. @param {any} rec @returns {any[]} */
function unpack(rec) {
  if (!Array.isArray(rec.past)) return [];
  const pics = [rec.hero.who?.portrait, ...(Array.isArray(rec.pics) ? rec.pics : [])];
  return rec.past.map((/** @type {any} */ h) => {
    const same = h?.who?.portrait?.same;
    if (same === undefined) return h;
    const { portrait, ...who } = h.who;
    return { ...h, who: typeof pics[same] === 'string' ? { ...who, portrait: pics[same] } : who };
  });
}

/** Та же запись без шагов отмены. @param {any} rec */
const slim = (rec) => {
  const { pics, ...r } = rec;
  return JSON.stringify({ ...r, past: [], ...(rec.nums ? { nums: [] } : {}) });
};

/** @param {KV} kv @param {string} k @param {string} v */
function trySet(kv, k, v) {
  try {
    kv.setItem(k, v);
    return true;
  } catch {
    return false;
  }
}

/**
 * Записать, а если места нет — освободить его понемногу за счёт других героев (давно не открытые первыми) и повторить.
 * Сами герои целы: уходят только их шаги отмены, потом запасные записи (и то, если основная читается).
 * @param {KV} kv @param {string} k @param {string} v @param {string} [id] чей это ключ: его записи не трогаем
 * @returns {boolean}
 */
export function putRoom(kv, k, v, id = '') {
  if (trySet(kv, k, v)) return true;
  const others = listLocal(kv).map((x) => x.id).filter((x) => x !== id).reverse();
  for (const x of others) {
    const rec = parse(safeGet(kv, KEY.hero(x)));
    if (rec?.past?.length && trySet(kv, KEY.hero(x), slim(rec)) && trySet(kv, k, v)) return true;
  }
  for (const x of others) {
    if (safeGet(kv, KEY.prev(x)) == null || !parse(safeGet(kv, KEY.hero(x)))) continue;
    kv.removeItem(KEY.prev(x));
    if (trySet(kv, k, v)) return true;
  }
  for (const x of goneIds(kv)) {
    if (k === KEY.goneHero(x) || safeGet(kv, KEY.goneHero(x)) == null) continue;
    kv.removeItem(KEY.goneHero(x));
    if (trySet(kv, k, v)) return true;
  }
  return false;
}

/** Коды удалённых, давние первыми. @param {KV} kv @returns {string[]} */
function goneIds(kv) {
  try {
    const v = JSON.parse(safeGet(kv, KEY.gone) || '[]');
    return Array.isArray(v) ? v.map((x) => x?.id).filter(Boolean).reverse() : [];
  } catch {
    return [];
  }
}

/** Герой в списке аккаунта: имя, классы по уровням, когда сохранён. @typedef {{id: string, n: string, cls: string[], at: number}} Row */

/** Список аккаунта при последней сверке (mine.js): свои герои и те с этого устройства, кто в другом аккаунте. @param {KV} kv @returns {{heroes: Row[], other: string[]}} */
export function mineList(kv) {
  try {
    const v = JSON.parse(safeGet(kv, KEY.mine) || 'null');
    if (Array.isArray(v?.heroes)) return { heroes: v.heroes, other: Array.isArray(v.other) ? v.other : [] };
  } catch {}
  return { heroes: [], other: [] };
}

/**
 * Свой ли герой: его здесь создали или им здесь играли. Записи прежних версий об этом молчат, смотрим по следам игры. Не поняли —
 * не свой: крестик уберёт его только с этого устройства. Герой другого аккаунта не свой, даже если им здесь играли. @param {KV} kv @param {string} id @param {Saved | null} rec
 */
export const isOwn = (kv, id, rec) => !!rec && !mineList(kv).other.includes(id) && (rec.own || rec.past.length > 0 || !rec.rev || safeGet(kv, MODE_KEY.play(id)) != null);

/**
 * Очередь партии, когда на место героя встаёт более новый с сервера: догонять партию ему не надо, всё перекладывание в нём уже есть.
 * @param {import('./post.js').Box | undefined} box
 */
export const newerBox = (box) => (box ? { box: { ...box, led: [] }, ...(box.num ? { num: box.num, nums: /** @type {number[]} */ ([]) } : {}) } : {});

/**
 * Прочитать героя с телефона. Основная запись испорчена → прошлая удачная.
 * @param {KV} kv @param {string} id
 * @returns {Saved | null}
 */
export function readLocal(kv, id) {
  const main = parse(safeGet(kv, KEY.hero(id)));
  const rec = main || parse(safeGet(kv, KEY.prev(id)));
  if (!rec) return null;
  return {
    hero: rec.hero,
    past: unpack(rec),
    rev: Number.isInteger(rec.rev) ? rec.rev : 0,
    dirty: main ? !!rec.dirty : true, // взяли запасную: сервер мог не видеть её, отправим ещё раз
    at: Number(rec.at) || 0,
    ...(rec.own ? { own: true } : {}),
    ...(rec.back ? { back: true } : {}),
    ...(Number.isInteger(rec.steps) ? { steps: rec.steps } : {}),
    ...(rec.box && Array.isArray(rec.box.wait) && Array.isArray(rec.box.led) ? { box: rec.box } : {}),
    ...(Number.isInteger(rec.num) ? { num: rec.num } : {}),
    ...(Array.isArray(rec.nums) ? { nums: rec.nums } : {}),
  };
}

/**
 * Чья запись лежит на телефоне, не читая её целиком: знак w стоит в ней первым. '' — запись без знака (прежняя версия, главная);
 * null — записи нет.
 * @param {KV} kv @param {string} id
 */
export function markLocal(kv, id) {
  const text = safeGet(kv, KEY.hero(id));
  return text == null ? null : /^\{"w":"([^"]*)"/.exec(text)?.[1] ?? '';
}

/** Второй вариант героя, который ещё не разобрали: at — когда нашли, wrote и mine — когда сделаны он и здешний, tab — он из соседней вкладки.
 * @typedef {{hero: any, at: number, wrote?: number, mine?: number, tab?: boolean}} Fork */

/** @param {KV} kv @param {string} id @returns {Fork[]} */
export function readForks(kv, id) {
  try {
    const v = JSON.parse(safeGet(kv, KEY.fork(id)) || '[]');
    return Array.isArray(v) ? v.filter((x) => x?.hero) : [];
  } catch {
    return [];
  }
}
/** @param {KV} kv @param {string} id @param {Fork[]} list */
export function writeForks(kv, id, list) {
  if (list.length) return putRoom(kv, KEY.fork(id), JSON.stringify(list), id);
  try {
    kv.removeItem(KEY.fork(id));
  } catch {}
  return true;
}

/** @param {KV} kv @param {string} k */
function safeGet(kv, k) {
  try {
    return kv.getItem(k);
  } catch {
    return null;
  }
}

/**
 * Записать героя на телефон. Прежняя запись сначала становится запасной (без шагов отмены).
 * Места не хватило → его отдают другие герои (putRoom), потом свои запасная и прошлые шаги (герой и очередь партии важнее).
 * Герой, которого нет в списке, для игрока потерян: не вписался в список — значит, не записался.
 * @param {KV} kv @param {string} id @param {Saved} rec
 * @returns {{ok: boolean, trimmed?: boolean}} ok=false — не записалось совсем (герой остаётся в памяти)
 */
export function writeLocal(kv, id, rec) {
  const was = parse(safeGet(kv, KEY.hero(id)));
  if (was && !trySet(kv, KEY.prev(id), slim(was))) kv.removeItem(KEY.prev(id));
  const put = (/** @type {string} */ text) => putRoom(kv, KEY.hero(id), text, id) && listTouch(kv, id, rec.hero, rec.at);
  if (put(JSON.stringify(pack(rec)))) return { ok: true };
  if (was) kv.removeItem(KEY.prev(id)); // основная не читается — запасная последняя, её не трогаем
  if (put(slim(rec))) return { ok: true, trimmed: true };
  if (!listLocal(kv).some((x) => x.id === id)) kv.removeItem(KEY.hero(id));
  return { ok: false };
}

/**
 * Список героев на этом телефоне, последний открытый первым.
 * @param {KV} kv @returns {{id: string, name: string, at: number}[]}
 */
export function listLocal(kv) {
  try {
    const v = JSON.parse(safeGet(kv, KEY.list) || '[]');
    return Array.isArray(v) ? v.filter((x) => x && typeof x.id === 'string') : [];
  } catch {
    return [];
  }
}

/**
 * Убрать героя с телефона: запись, запасную и строку в списке.
 * @param {KV} kv @param {string} id
 */
export function removeLocal(kv, id) {
  for (const k of [KEY.hero(id), KEY.prev(id), KEY.grow(id), KEY.use(id), KEY.fork(id)]) {
    try {
      kv.removeItem(k);
    } catch {}
  }
  try {
    kv.setItem(KEY.list, JSON.stringify(listLocal(kv).filter((x) => x.id !== id)));
  } catch {}
}

/** @param {KV} kv @param {string} id @param {any} hero @param {number} at @returns {boolean} герой в списке */
function listTouch(kv, id, hero, at) {
  const name = String(hero?.who?.name || '');
  const all = listLocal(kv), list = all.filter((x) => x.id !== id);
  list.unshift({ id, name, at });
  return putRoom(kv, KEY.list, JSON.stringify(list), id) || list.length === all.length; // был в списке и остался
}
