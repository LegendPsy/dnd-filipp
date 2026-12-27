// @ts-check
// Рисунки облика для снимков (snap.js, ui/live/shot.js). Облик кладёт на детали картинки из файлов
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
    // не пришла (нет интернета): забыть, чтобы в следующий раз попросить снова
    i.addEventListener('error', () => pics.delete(url), { once: true });
    i.src = url;
    pics.set(url, i);
  }
  return i.complete && i.naturalWidth ? i : null;
}

/**
 * Загрузить заранее картинки и буквы облика. Что пришло, остаётся на телефоне (shell/sw-src.js), поэтому надетый вид
 * стоит целиком и без интернета. Берутся только из надетых частей: в «Оформлении» подключены все скины разом, и
 * грузить картинки каждого незачем. Вызывать, когда открыт лист и когда меняют вид. Ждать не обязательно.
 * @param {string} [cls] классы вида; не сказано — тот, что надет на странице
 * @returns {Promise<boolean>} всё ли пришло
 */
export async function warmPics(cls = `skin-cut ${document.documentElement.className}`) {
  const probe = document.createElement('i');
  probe.className = cls;
  // адрес в имени считается от файла, где имя надето: все они лежат рядом с cover.css
  const base = /** @type {HTMLLinkElement | null} */ (document.querySelector('link[href*="engine/ui/cover.css"]'))?.href;
  if (!base) return true;
  /** @type {Set<string>} */ const all = new Set();
  /** @type {Set<string>} */ const fonts = new Set();
  for (const s of document.styleSheets) {
    if (!/\/skins\/[^/]+\/skin\.css/.test(s.href || '')) continue;
    for (const r of s.cssRules) {
      if (!(r instanceof CSSStyleRule) || !probe.matches(r.selectorText)) continue;
      for (const m of r.cssText.matchAll(/url\((["']?)(\.\.\/\.\.\/skins\/[^"')]+)\1\)/g)) all.add(new URL(m[2], base).href);
      for (const m of r.cssText.matchAll(/--f-[a-z-]+:\s*(["'])(.+?)\1/g)) fonts.add(m[2]);
    }
  }
  const come = [...all].map((u) => { picOf(u); return pics.get(u)?.decode().then(() => true, () => false) ?? true; });
  const faces = [...document.fonts].filter((f) => fonts.has(f.family.replace(/^["']|["']$/g, ''))).map((f) => f.load().then(() => true, () => false));
  return (await Promise.all([...come, ...faces])).every(Boolean);
}
