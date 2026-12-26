// Облик приложения: одна обложка на те же окна. Облик = только имена и значения (skins/<имя>/skin.css), надевает их
// engine/ui/cover.css по классу skin-on, поэтому смена облика не двигает и не ломает окна.
//   'glass' — «Стекло», основной (решение Алексея 2026-12-12);
//   'cut'   — «Огранка» (Алексей 2026-12-26: «тот же самый наш режим стекло, только в усовершенствованном варианте»),
//             стоит на «Стекле» и меняет в нём часть имён.
// Выбор в «Настройках», живёт на устройстве (ключ app-skin); на стенде его можно задать адресом ?skin=cut.

/** @typedef {'glass'|'cut'} Skin */
/** Облики, которые умеет приложение. Первый — основной. */
export const SKINS = /** @type {const} */ (['glass', 'cut']);
const KEY = 'app-skin';
/** @type {Skin | ''} */
let now = '';

/** @param {unknown} v @returns {Skin} */
const clean = (v) => (v === 'cut' ? 'cut' : 'glass');

/** @returns {Skin} */
export function currentSkin() {
  if (now) return now;
  let s = '';
  try { s = new URLSearchParams(globalThis.location?.search || '').get('skin') || ''; } catch { /* нет адреса */ }
  if (!s) { try { s = globalThis.localStorage?.getItem(KEY) || ''; } catch { /* хранилище закрыто */ } }
  now = clean(s);
  return now;
}

/** Выбрать облик: запомнить на устройстве и сразу переодеть всё, что открыто. @param {Skin} s */
export function setSkin(s) {
  now = clean(s);
  try { globalThis.localStorage?.setItem(KEY, now); } catch { /* хранилище закрыто: выбор живёт до перезагрузки */ }
  mark();
  for (const e of document.querySelectorAll('.skin-on')) e.classList.toggle('skin-cut', now === 'cut');
}

/** Имя облика на корне страницы: краски нужны и тому, что лежит вне листа (главная, окна поверх). */
function mark() { if (typeof document !== 'undefined') document.documentElement.dataset.skin = currentSkin(); }
mark();

/** Классы облика для корня окна: «Стекло» снизу, поверх него выбранный облик, и общий skin-on (по нему cover.css надевает обложку). */
export function skinClass() { return 'skin-glass skin-on' + (currentSkin() === 'cut' ? ' skin-cut' : ''); }
