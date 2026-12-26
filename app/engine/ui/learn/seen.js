// Какие уроки игрок уже прошёл. Помнит устройство; на сервер ничего не уходит.
// Без уроков внутри: этот файл грузится вместе с листом, сами уроки — только когда их открыли.

const DONE = 'learn-done', AT = 'learn-at';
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
/** За какой дверью урок пройден впервые: у другого класса он засчитан, и там видно откуда. @returns {Record<string, string>} */
export function doneAt() {
  try { return JSON.parse(localStorage.getItem(AT) || '{}') || {}; } catch { return {}; }
}
/** Урок пройден. @param {string} id @param {string} [door] за какой дверью */
export function markDone(id, door) {
  if (door && !doneSet().has(id)) try { localStorage.setItem(AT, JSON.stringify({ ...doneAt(), [id]: door })); } catch { /* хранилище закрыто */ }
  add(DONE, id);
}
