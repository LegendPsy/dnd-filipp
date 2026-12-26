// @ts-check
// Рисунки облика для снимков (snap.js, ui/live/shot.js). Сменный облик кладёт на детали картинки из файлов
// (skins/<имя>/img): снимок рисуется сразу, ждать файл ему некогда, поэтому картинки загружены заранее.

/** @type {Map<string, HTMLImageElement>} */
const pics = new Map();

/** Адрес из url("…"). @param {string} css */
export const urlOf = (css) => css.match(/^url\((["']?)(.*)\1\)$/s)?.[2] || '';

/** Готовая картинка; ещё не загружена — начать загрузку и вернуть null. @param {string} url */
export function picOf(url) {
  let i = pics.get(url);
  if (!i) {
    i = new Image();
    i.src = url;
    pics.set(url, i);
  }
  return i.complete && i.naturalWidth ? i : null;
}

/** Загрузить заранее все картинки надетого облика. Вызывать, когда открыт лист и когда облик сменили. */
export function warmPics() {
  const skin = document.documentElement.dataset.skin;
  // адрес в имени считается от файла, где имя надето: все они лежат рядом с cover.css
  const base = /** @type {HTMLLinkElement | null} */ (document.querySelector('link[href*="engine/ui/cover.css"]'))?.href;
  if (!skin || !base) return;
  for (const s of document.styleSheets) {
    if (!s.href?.includes(`/skins/${skin}/skin.css`)) continue;
    for (const r of s.cssRules) for (const m of r.cssText.matchAll(/url\((["']?)(\.\.\/[^"')]+)\1\)/g)) picOf(new URL(m[2], base).href);
  }
}
