// @ts-check
// Как лежат броски в левой шторке 2.0 («Настройки» → «Порядок бросков», Алексей 2026-12-23: «люди разделятся, кому
// удобнее искать… выбор, как расположить, должен быть в настройках»).
//   'kinds'  — «По видам»: разделы «Характеристики», «Спасброски», «Навыки»;
//   'blocks' — «Блоками», как было в прежней шторке: Сила, её спасбросок и её навыки одним блоком.
// Выбор помнит устройство (ключ app-side-way). На стенде и в проверках можно задать адресом: ?side=blocks.

/** @typedef {'kinds'|'blocks'} SideWay */

const KEY = 'app-side-way';
/** @type {SideWay | ''} */
let now = '';

/** @param {unknown} v @returns {SideWay} */
const clean = (v) => (v === 'blocks' ? 'blocks' : 'kinds');

/** Как разложены броски. @returns {SideWay} */
export function sideWay() {
  if (now) return now;
  try {
    now = clean(new URLSearchParams(globalThis.location?.search || '').get('side') || globalThis.localStorage?.getItem(KEY));
  } catch { now = 'kinds'; }
  return now;
}

/** Выбрать порядок: запомнить на устройстве. @param {SideWay} v */
export function setSideWay(v) {
  now = clean(v);
  try { globalThis.localStorage?.setItem(KEY, now); } catch { /* хранилище закрыто: выбор живёт до перезагрузки */ }
}
