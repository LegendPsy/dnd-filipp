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
//   app-grow:<id>       начатый и не законченный новый уровень (окно engine/ui/level.js): выборы не теряются
//   app-use:<id>        начатое и не законченное применение (unfinished.js): лист спросит о нём при открытии
//
// Хранилище передаётся снаружи (window.localStorage или подделка в проверках).

/** @typedef {{getItem(k: string): string | null, setItem(k: string, v: string): void, removeItem(k: string): void}} KV */

/**
 * @typedef {Object} Saved
 * @property {any} hero      герой
 * @property {any[]} past    прошлые герои для отмены (journal.past)
 * @property {number} rev    ревизия сервера, от которой эта запись (0 — сервер героя ещё не видел)
 * @property {boolean} dirty есть изменения, которых сервер ещё не получил
 * @property {number} at     когда записано (мс)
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
    past: Array.isArray(rec.past) ? rec.past : [],
    rev: Number.isInteger(rec.rev) ? rec.rev : 0,
    dirty: main ? !!rec.dirty : true, // взяли запасную: сервер мог не видеть её, отправим ещё раз
    at: Number(rec.at) || 0,
    ...(Number.isInteger(rec.steps) ? { steps: rec.steps } : {}),
    ...(rec.box && Array.isArray(rec.box.wait) && Array.isArray(rec.box.led) ? { box: rec.box } : {}),
    ...(Number.isInteger(rec.num) ? { num: rec.num } : {}),
    ...(Array.isArray(rec.nums) ? { nums: rec.nums } : {}),
  };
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
 * Записать героя на телефон. Прежняя запись сначала становится запасной.
 * Места не хватило → пишем без прошлых шагов отмены (сам герой и очередь партии важнее отмены).
 * @param {KV} kv @param {string} id @param {Saved} rec
 * @returns {{ok: boolean, trimmed?: boolean}} ok=false — не записалось совсем (герой остаётся в памяти)
 */
export function writeLocal(kv, id, rec) {
  const old = safeGet(kv, KEY.hero(id));
  if (old && parse(old)) {
    try {
      kv.setItem(KEY.prev(id), old);
    } catch {
      try {
        kv.removeItem(KEY.prev(id));
      } catch {}
    }
  }
  try {
    kv.setItem(KEY.hero(id), JSON.stringify(rec));
    listTouch(kv, id, rec.hero, rec.at);
    return { ok: true };
  } catch {
    try {
      kv.removeItem(KEY.prev(id));
      kv.setItem(KEY.hero(id), JSON.stringify({ ...rec, past: [], ...(rec.nums ? { nums: [] } : {}) }));
      listTouch(kv, id, rec.hero, rec.at);
      return { ok: true, trimmed: true };
    } catch {
      return { ok: false };
    }
  }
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
  for (const k of [KEY.hero(id), KEY.prev(id), KEY.grow(id), KEY.use(id)]) {
    try {
      kv.removeItem(k);
    } catch {}
  }
  try {
    kv.setItem(KEY.list, JSON.stringify(listLocal(kv).filter((x) => x.id !== id)));
  } catch {}
}

/** @param {KV} kv @param {string} id @param {any} hero @param {number} at */
function listTouch(kv, id, hero, at) {
  const name = String(hero?.who?.name || '');
  const list = listLocal(kv).filter((x) => x.id !== id);
  list.unshift({ id, name, at });
  try {
    kv.setItem(KEY.list, JSON.stringify(list));
  } catch {}
}
