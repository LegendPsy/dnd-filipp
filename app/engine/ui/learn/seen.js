// Что игрок уже прошёл и чем уже пользовался: по этому «Обучение» напоминает о возможностях, которых он ещё не видел.
// Помнит устройство. Запоминается только вид дела («записал урон»), без чисел и без героя; на сервер ничего не уходит.
// Без уроков внутри: этот файл грузится вместе с листом, сами уроки — только когда их открыли.

const DONE = 'learn-done', USED = 'learn-used';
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
/** Игрок сделал дело в своей игре: команда ядра или 'shade' (открыл шторку). @param {{t: string}} cmd */
export const markUsed = (cmd) => add(USED, cmd.t);
/** Чем уже пользовались. */
export const usedSet = () => read(USED);
