// @ts-check
// ШИРОКИЙ ЭКРАН: какой у листа вид сейчас (Алексей 2026-12-25: «не просто увеличенные, растянутые иконки», а «отдельно
// разработанная логика» для планшета и компьютера; показ одобрен в тот же день). Здесь только ответ на вопрос «какой вид»
// и мелочи, которые нужны деталям листа; сама раскладка — wide.js и wide.css.
//   ''     телефон: один лист и шторки;
//   'port' планшет стоя: книга из двух страниц, вкладки внизу;
//   'land' планшет лёжа: книга из двух страниц, вкладки сбоку;
//   'desk' компьютер: левая шторка | середина (вкладки, описания, вопросы, кубики) | правая шторка.

/** @typedef {'' | 'port' | 'land' | 'desk'} Wide */

/** @type {Wide} */
let mode = '';

/** Телефон, повёрнутый набок, шире 700 точек, но ниже 480: он остаётся телефоном. @param {number} w @param {number} h @returns {Wide} */
export const wideOf = (w, h) => (w < 700 || h < 480 ? '' : w >= 1240 ? 'desk' : w >= 960 && w > h ? 'land' : 'port');

/** Вид листа сейчас. */
export const wide = () => mode;

/** @param {Wide} m */
export function setWide(m) { mode = m; }

/** За экраном сидят с мышью, а не с пальцем: поле можно выбрать самим, экранная клавиатура не выедет. */
export const byMouse = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Слова об экране: на телефоне одни, на планшете и компьютере другие. На планшете шторок нет, на компьютере они всегда
 *  открыты по бокам, поэтому слова про шторку у него свои. @param {string} phone @param {string} big @param {string} [desk] */
export const byScreen = (phone, big, desk = big) => (mode === 'desk' ? desk : mode ? big : phone);

/** Наименьшая ширина плитки: на планшете стоя страница шириной с телефон, и плитка телефонная. */
const TILE = { port: 136, land: 156, desk: 148 };

/**
 * Сколько плиток в ряд. Плитка одного размера во всех полях окна: шире экран — больше плиток, а не больше плитка.
 * @param {HTMLElement} grid сетка, в которой лежат плитки
 */
export function wideCols(grid) {
  if (!mode) return 2;
  const cs = getComputedStyle(grid);
  const gap = parseFloat(cs.columnGap) || 8;
  const w = grid.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
  return Math.max(2, Math.floor((w + gap + 0.5) / (TILE[mode] + gap)));
}

/** Нажатая плитка обведена, пока её описание лежит на соседней странице. @param {Element | null} n */
export function litTile(n) {
  for (const x of document.querySelectorAll('.w-lit')) if (x !== n) x.classList.remove('w-lit');
  if (mode && n?.isConnected && n.matches('.ft-card, .side-r, .num-t, .foot-b')) n.classList.add('w-lit');
}
