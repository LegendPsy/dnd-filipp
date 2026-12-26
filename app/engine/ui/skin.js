// Облик приложения (решение Алексея 2026-12-12): основной облик «Стекло» рисуется кодом
// (skins/base + раскладка engine/ui/sheet.css), без картинок. Облик «Дневник странника»
// (skins/diary, текстуры Scenario) — сменный: включается позже как бонус, раскладка окон та же.
// С 2026-12-26 облик = только имена и значения (skins/<имя>/skin.css), надевает их engine/ui/cover.css по классу skin-on.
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
  mark();
}

/** Имя облика на корне страницы: краски нужны и тому, что лежит вне листа (главная, окна поверх). */
function mark() { if (typeof document !== 'undefined') document.documentElement.dataset.skin = currentSkin(); }
mark();

/**
 * Классы облика для корня окна: имя облика и общий skin-on (по нему cover.css надевает обложку).
 */
export function skinClass() { return `skin-${currentSkin()} skin-on`; }
