// Что игрок уже прошёл и чем уже пользовался: по этому «Обучение» напоминает о возможностях, которых он ещё не видел.
// Помнит устройство. Считается только сама команда («записал урон»), без чисел и без героя; на сервер ничего не уходит.
import { LESSONS, EASY_TO_MISS, lessonOf } from './plan.js';

const DONE = 'learn-done', USED = 'learn-used';
/** @param {string} key @returns {Set<string>} */
function read(key) {
  try { return new Set(JSON.parse(localStorage.getItem(key) || '[]')); } catch { return new Set(); }
}
/** @param {string} key @param {string} id */
function add(key, id) {
  const s = read(key);
  if (s.has(id)) return;
  s.add(id);
  try { localStorage.setItem(key, JSON.stringify([...s])); } catch { /* хранилище закрыто: просто не запомнили */ }
}

export const doneSet = () => read(DONE);
/** Урок пройден. @param {string} id */
export const markDone = (id) => add(DONE, id);
/** Игрок сделал дело в своей игре. @param {{t: string}} cmd */
export function markUsed(cmd) {
  for (const l of LESSONS) if (l.use?.includes(cmd.t)) add(USED, l.id);
}
/** Знак, по которому видно пользование без команды ядра (шторки). @param {string} id */
export const markSeen = (id) => add(USED, id);

/** До n возможностей, которых игрок ещё не касался: по порядку того, что пропускают чаще. @param {number} n */
export function untried(n) {
  const done = read(DONE), used = read(USED);
  return EASY_TO_MISS.filter((id) => !done.has(id) && !used.has(id)).slice(0, n).map((id) => /** @type {NonNullable<ReturnType<typeof lessonOf>>} */ (lessonOf(id)));
}
