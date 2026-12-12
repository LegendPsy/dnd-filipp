// Облик приложения (решение Алексея 2026-12-12): основной облик «Стекло» рисуется кодом
// (skins/base + раскладка engine/ui/sheet.css), без картинок. Облик «Дневник странника»
// (skins/diary, текстуры Scenario) — сменный: включается позже как бонус, раскладка окон та же.
// Выбор живёт на телефоне (ключ app-skin); на стенде его можно задать адресом ?skin=diary.

/** Облики, которые умеет приложение. Первый — основной. */
export const SKINS = /** @type {const} */ (['glass', 'diary']);
const KEY = 'app-skin';

/** @returns {'glass'|'diary'} */
export function currentSkin() {
  let s = '';
  try { s = new URLSearchParams(globalThis.location?.search || '').get('skin') || ''; } catch { /* нет адреса */ }
  if (!s) { try { s = globalThis.localStorage?.getItem(KEY) || ''; } catch { /* хранилище закрыто */ } }
  return s === 'diary' ? 'diary' : 'glass';
}

/** @param {'glass'|'diary'} s */
export function setSkin(s) {
  try { globalThis.localStorage?.setItem(KEY, s); } catch { /* хранилище закрыто */ }
}

/**
 * Классы облика для корня окна. Дневнику нужны его классы (skin-diary и свой для окна),
 * основному — skin-glass.
 * @param {string} [extra] свой класс окна в дневнике (make-diary, home-diary)
 */
export function skinClass(extra = '') {
  return currentSkin() === 'diary' ? ('skin-diary' + (extra ? ' ' + extra : '')) : 'skin-glass';
}
