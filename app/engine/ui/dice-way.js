// @ts-check
// Как кубики уходят, когда окно броска закрылось («Настройки» → «Кубики после броска», Алексей 2026-12-25: «эти два
// варианта потрясающе классные, лучше их оставить оба на выбор в настройках»):
//   'fade' — «Растворяются»: окно вместе с кубиками и числом быстро тает, на листе не остаётся ничего;
//   'run'  — «Разбегаются»: карточка уходит вниз, кубики раскатываются кто куда, как паучки.
// Выбор помнит устройство (ключ app-dice-way). На стенде и в проверках можно задать адресом: ?dice=run.

/** @typedef {'fade'|'run'} DiceWay */

const KEY = 'app-dice-way';
/** @type {DiceWay | ''} */
let now = '';

/** @param {unknown} v @returns {DiceWay} */
const clean = (v) => (v === 'run' ? 'run' : 'fade');

/** @returns {DiceWay} */
export function diceWay() {
  if (now) return now;
  try {
    now = clean(new URLSearchParams(globalThis.location?.search || '').get('dice') || globalThis.localStorage?.getItem(KEY));
  } catch { now = 'fade'; }
  return now;
}

/** Выбрать, как уходят кубики: запомнить на устройстве. @param {DiceWay} v */
export function setDiceWay(v) {
  now = clean(v);
  try { globalThis.localStorage?.setItem(KEY, now); } catch { /* хранилище закрыто: выбор живёт до перезагрузки */ }
}
