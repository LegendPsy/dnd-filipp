// @ts-check
// ЗНАК РИСУНКОМ СКИНА. Запасы и знаки на их месте (--art-res, --art-marks) у всех скинов одни, об остальном ниже. Каждый знак приложения рисует код, но скин может нарисовать их все сам: картинками,
// где у каждого знака своя клетка (sign-cells.js). Знак при рождении получает номер картинки (data-art) и место клетки
// (--sg-x, --sg-y), дальше всё делает cover.css: есть у скина картинка, видна она, нет её, виден рисунок кода.
// Поэтому знак меняется сразу везде, где стоит, а новое место ничего о скинах знать не должно.
import { CELLS } from './sign-cells.js';

/** Где лежит знак: имя → [картинка, место словами CSS]. @type {Map<string, [string, string]>} */
const AT = new Map();
/** Знак, который стоит на месте запаса: имя → клетка на --art-marks. @type {Map<string, string>} */
const MARK = new Map();
for (const [sheet, { cols, rows, ids }] of Object.entries(CELLS)) {
  const pc = (/** @type {number} */ k, /** @type {number} */ all) => `${+(k / (all - 1) * 100).toFixed(3)}%`;
  ids.forEach((id, i) => {
    const x = pc(i % cols, cols), y = pc(Math.floor(i / cols), rows);
    if (sheet === 'marks') MARK.set(id, `--mk-x:${x};--mk-y:${y}`);
    else AT.set(sheet === 'res' ? `res ${id}` : id, [sheet, `--sg-x:${x};--sg-y:${y}`]);
  });
}

/** Приписка к тегу знака: `<svg${artAttr('el-fire')} …>`. Знака на картинках нет — пусто. @param {string} id */
export function artAttr(id) {
  const a = AT.get(id);
  return a ? ` data-art="${a[0]}" style="${a[1]}"` : '';
}

/** То же готовому элементу. @template {Element} T @param {T} e @param {string} id @returns {T} */
export function withArt(e, id) {
  const a = AT.get(id);
  if (a) { e.setAttribute('data-art', a[0]); e.setAttribute('style', a[1]); }
  return e;
}

/** Место знака запаса словами CSS. @param {string} cell имя клетки из res-icons.js */
export const resArt = (cell) => AT.get(`res ${cell}`)?.[1] ?? '';

/** Знак на месте запаса: раса, «Книга», «Облики», враги и земли. Картинка одна на все скины. @param {string} id @param {string} [cls] */
export const markSvg = (id, cls) => `<svg data-mk${cls ? ` class="${cls}"` : ''} style="${MARK.get(id) ?? ''}" viewBox="0 0 24 24" aria-hidden="true"></svg>`;
/** То же элементом. @param {string} id @param {string} [cls] @returns {SVGSVGElement} */
export function markEl(id, cls) {
  const s = document.createElement('span');
  s.innerHTML = markSvg(id, cls);
  return /** @type {SVGSVGElement} */ (s.firstElementChild);
}
