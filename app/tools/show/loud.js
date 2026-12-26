// ВИТРИНА: «зелёная проверка». Все краски облика перекрашены в зелёный той же светлоты, стили экранов не тронуты: что на
// витрине осталось не зелёным, то скину не подчиняется, его цвет вписан прямо в экран.

/** @param {number} r @param {number} g @param {number} b @param {number | string} a */
function green(r, g, b, a) {
  const l = Math.round((0.3 * r + 0.59 * g + 0.11 * b) / 255 * 100);
  return `hsl(130 75% ${l}% / ${a})`;
}

/** Стиль облика → тот же стиль зелёными красками. Картинки (url) не трогает. @param {string} css */
export function loud(css) {
  return css.split(/(url\((?:"[^"]*"|'[^']*'|[^)]*)\))/).map((part, i) => (i % 2 ? part : part
    .replace(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b(?![^{}]*\{)/g, (_, h) => {
      const f = h.length < 6 ? [...h].map((c) => c + c).join('') : h, n = (/** @type {number} */ k) => parseInt(f.slice(k, k + 2), 16);
      return green(n(0), n(2), n(4), f.length === 8 ? Math.round(n(6) / 2.55) / 100 : 1);
    })
    .replace(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)\s*(?:[,/]\s*([\d.]+))?\s*\)/g, (_, r, g, b, a) => green(+r, +g, +b, a ?? 1)))).join('');
}
