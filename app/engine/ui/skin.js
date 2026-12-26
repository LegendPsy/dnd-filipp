// Облик приложения: одна обложка на те же окна. Облик = только имена и значения (skins/<имя>/skin.css), надевает их
// engine/ui/cover.css по классу skin-on, поэтому смена облика не двигает и не ломает окна.
//   'cut'   — «Огранка», основной (Алексей 2026-12-26: «мне очень понравилось… берем за интерфейс по умолчанию,
//             старый заменяем на новый»), стоит на «Стекле» и меняет в нём часть имён;
//   'glass' — «Стекло», прежний вид (основной с 2026-12-12 по 2026-12-26), остаётся вторым выбором.
// Выбор в «Настройках», живёт на устройстве (ключ app-look; прежний app-skin не читаем: с ним у тех, кто уже нажимал
// выбор, остался бы старый вид); на стенде его можно задать адресом ?skin=glass.

/** @typedef {'glass'|'cut'} Skin */
/** Облики, которые умеет приложение. Первый — основной. */
export const SKINS = /** @type {const} */ (['cut', 'glass']);
const KEY = 'app-look';
/** @type {Skin | ''} */
let now = '';

/** @param {unknown} v @returns {Skin} */
const clean = (v) => (v === 'glass' ? 'glass' : 'cut');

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
