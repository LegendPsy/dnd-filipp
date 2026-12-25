// @ts-check
// Кто начинает к20 на волну дикой магии (Алексей 2026-12-25: «чтобы можно было выбрать где-то»). Выбирают на карточке волны.
//   'self' — игрок сам нажимает плитку, когда попросит мастер;
//   'ask'  — после каждого подходящего заклинания приложение спрашивает;
//   'auto' — после каждого подходящего заклинания к20 летит сам.
// Подходит ли заклинание (чародейское, 1 круга и выше, раз в ход), решает ядро: out.cast.surgeAsk.
// Выбор помнит устройство, как порядок бросков (side-way.js).

/** @typedef {'self'|'ask'|'auto'} SurgeWay */
const KEY = 'app-surge-way';
/** @type {SurgeWay | ''} */
let now = '';
/** @param {unknown} v @returns {SurgeWay} */
const clean = (v) => (v === 'ask' || v === 'auto' ? v : 'self');

/** @returns {SurgeWay} */
export function surgeWay() {
  if (now) return now;
  try { now = clean(globalThis.localStorage?.getItem(KEY)); } catch { now = 'self'; }
  return now;
}
/** @param {SurgeWay} v */
export function setSurgeWay(v) {
  now = clean(v);
  try { globalThis.localStorage?.setItem(KEY, now); } catch { /* хранилище закрыто: выбор живёт до перезагрузки */ }
}
