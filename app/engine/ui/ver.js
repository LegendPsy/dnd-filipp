// Версия вида приложения (Алексей 2026-12-23: «влей в приложение как версию 2.0, которую можно выбрать в настройках,
// не удаляя нынешнюю»). Нынешний вид и «Версия 2.0» живут рядом; выбирает игрок в «Настройках» (шестерёнка на
// портрете), выбор помнит устройство (ключ app-ui-ver). Пока игрок сам не выбрал 2.0, у него нынешний вид.
//
// Как пользоваться из кода:
//   import { isV2, onUiVer } from './ver.js';
//   if (isV2()) { …новое… } else { …как было… }     — спрашивать В МОМЕНТ ДЕЛА, а не один раз при запуске:
//                                                      игрок переключает версию, не закрывая приложение;
//   const off = onUiVer((v) => { … });                — если части надо перестроиться сразу при переключении;
//   в CSS: html[data-ui='2'] …                        — признак стоит на корне страницы.
// На стенде и в проверках версию можно задать адресом: ?ui=2 (сильнее сохранённого выбора, сам выбор не трогает).
// Правило: нынешний вид (версия 1) от новой части не меняется ни на точку, его проверки остаются как были.

/** Версии вида. Первая — нынешняя. */
export const UI_VERS = /** @type {const} */ (['1', '2']);
/** @typedef {'1'|'2'} UiVer */

const KEY = 'app-ui-ver';
/** @type {Set<(v: UiVer) => void>} */
const subs = new Set();
/** @type {UiVer | ''} */
let now = '';

/** @param {unknown} v @returns {UiVer} */
const clean = (v) => (v === '2' ? '2' : '1');

/** Что задано адресом (?ui=2), если задано. @returns {UiVer | ''} */
function fromUrl() {
  try {
    const v = new URLSearchParams(globalThis.location?.search || '').get('ui');
    return v ? clean(v) : '';
  } catch { return ''; }
}

/** Какая версия вида включена. @returns {UiVer} */
export function uiVer() {
  if (now) return now;
  let v = fromUrl();
  if (!v) { try { v = clean(globalThis.localStorage?.getItem(KEY)); } catch { v = '1'; } }
  now = v || '1';
  return now;
}

/** Включена ли версия 2.0. */
export const isV2 = () => uiVer() === '2';

/**
 * Признак версии на корне страницы (для CSS): <html data-ui="2">.
 * @param {Document} [doc]
 */
export function paintUiVer(doc = globalThis.document) {
  if (doc?.documentElement) doc.documentElement.dataset.ui = uiVer();
}

/**
 * Выбрать версию вида: запомнить на устройстве, поставить признак, рассказать подписчикам.
 * @param {UiVer} v
 */
export function setUiVer(v) {
  const next = clean(v);
  try { globalThis.localStorage?.setItem(KEY, next); } catch { /* хранилище закрыто: выбор живёт до перезагрузки */ }
  if (next === now) return;
  now = next;
  paintUiVer();
  for (const fn of [...subs]) fn(next);
}

/**
 * Узнавать о переключении версии. Возвращает «отписаться».
 * @param {(v: UiVer) => void} fn
 */
export function onUiVer(fn) {
  subs.add(fn);
  return () => { subs.delete(fn); };
}

paintUiVer();
