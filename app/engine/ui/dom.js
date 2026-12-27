// Создать элемент, создать кнопку. Отдельно от tabs/parts.js: тот тянет за собой весь лист, а главной (home.js) нужны только строки и
// заголовки. Она открывается первой и должна быть лёгкой (держит tests/ui/home-parts.test.js).

/** @param {string} tag @param {string} [cls] @param {string} [text] */
export function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

/** @param {string} cls @param {(e: MouseEvent) => void} onTap */
export function btn(cls, onTap) {
  const b = /** @type {HTMLButtonElement} */ (el('button', cls));
  b.type = 'button';
  b.addEventListener('click', onTap);
  return b;
}
