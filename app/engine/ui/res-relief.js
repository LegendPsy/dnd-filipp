// @ts-check
// Где на общей картинке объёма (облик, --m-res-relief) лежит скос каждого знака запаса. Саму картинку делает tools/relief.js.
import { GLYPH } from './res-icons.js';

/**
 * Два знака без таблицы: сердце костей хитов и огонёк вдохновения, рисунки те же, что у масок в res.css.
 * Они всегда в первых двух клетках, поэтому в res.css место записано числом.
 * @type {Record<string, string>}
 */
const OWN = {
  'rs-hd': '<g transform="scale(2.4)"><path d="M5 9.3 1.1 5.4A2.3 2.3 0 0 1 5 2.3a2.3 2.3 0 0 1 3.9 3.1Z"/></g>',
  'rs-insp': '<g transform="scale(2.4)"><path d="M5 .3C6.6 2.8 8.6 4 8.6 6.4a3.6 3.6 0 0 1-7.2 0c0-1.5 1-2.5 1.7-3.5.4 1.2 1 1.7 1.5 1.7C4.2 3.2 4.4 1.7 5 .3Z"/></g>',
};

const names = [...Object.keys(OWN), ...Object.keys(GLYPH)], cols = 22;
/** Знаки по порядку клеток. Сетка с запасом: новый рисунок встаёт в конец, размер картинки не меняется. */
export const RELIEF = { names, cols, rows: 24 };
/** @type {Map<string, number>} */
const AT = new Map(names.map((n, i) => [n, i]));

/** Рисунок знака картинкой. Поле по первому знаку: «@» — 512 (game-icons), «#» — 256 (Phosphor), иначе 24. @param {string} g */
export function glyphSvg(g) {
  const body = OWN[g] || GLYPH[g] || '', v = body[0] === '@' ? 512 : body[0] === '#' ? 256 : 24;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${v} ${v}">${v === 24 ? body : body.slice(1)}</svg>`;
}

/** Место клетки словами CSS: «x y / ширина высота». @param {string} g */
export function reliefAt(g) {
  const i = AT.get(g) || 0, pc = (/** @type {number} */ k, /** @type {number} */ all) => +(k / (all - 1) * 100).toFixed(4);
  return `${pc(i % cols, cols)}% ${pc(Math.floor(i / cols), RELIEF.rows)}% / ${cols * 100}% ${RELIEF.rows * 100}%`;
}
