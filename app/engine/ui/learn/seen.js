// Какие уроки игрок уже прошёл. Помнит устройство; на сервер ничего не уходит.
// Без уроков внутри: этот файл грузится вместе с листом, сами уроки — только когда их открыли.

const DONE = 'learn-done';
/** @param {string} key @returns {Set<string>} */
function read(key) {
  try { return new Set(JSON.parse(localStorage.getItem(key) || '[]')); } catch { return new Set(); }
}
/** @type {Record<string, Set<string>>} уже записанное: чтобы не трогать хранилище на каждом шаге */
const kept = {};
/** @param {string} key @param {string} id */
function add(key, id) {
  const s = (kept[key] ||= read(key));
  if (s.has(id)) return;
  s.add(id);
  try { localStorage.setItem(key, JSON.stringify([...s])); } catch { /* хранилище закрыто: просто не запомнили */ }
}

export const doneSet = () => read(DONE);
/** Урок пройден. @param {string} id */
export const markDone = (id) => add(DONE, id);
