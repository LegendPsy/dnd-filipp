// @ts-check
// Как игрок бросает кубик («Настройки» → «Бросок кубика», Алексей 2026-12-23: «в двух вариантах, чтобы
// в настройках был выбор для игроков: с возможностью бросить кубик самому и без возможности»).
// До кнопки «Бросить» кубика на экране нет в обоих видах (Алексей 2026-12-24, roll2.js). После неё:
//   'auto' — «Сразу результат»: кубик сам вылетает из-под пальца и падает, итог сразу;
//   'self' — «Бросаю сам»: кубик ложится в руку, игрок смахивает его пальцем или нажимает.
// Выбор помнит устройство (ключ app-roll-way). На стенде и в проверках можно задать адресом: ?roll=self.

/** @typedef {'auto'|'self'} RollWay */

const KEY = 'app-roll-way';
/** @type {RollWay | ''} */
let now = '';

/** @param {unknown} v @returns {RollWay} */
const clean = (v) => (v === 'self' ? 'self' : 'auto');

/** Что задано адресом (?roll=self), если задано. @returns {RollWay | ''} */
function fromUrl() {
  try {
    const v = new URLSearchParams(globalThis.location?.search || '').get('roll');
    return v ? clean(v) : '';
  } catch { return ''; }
}

/** Как бросается кубик. @returns {RollWay} */
export function rollWay() {
  if (now) return now;
  let v = fromUrl();
  if (!v) { try { v = clean(globalThis.localStorage?.getItem(KEY)); } catch { v = 'auto'; } }
  now = v || 'auto';
  return now;
}

/** Выбрать, как бросается кубик: запомнить на устройстве. @param {RollWay} v */
export function setRollWay(v) {
  now = clean(v);
  try { globalThis.localStorage?.setItem(KEY, now); } catch { /* хранилище закрыто: выбор живёт до перезагрузки */ }
}
