// @ts-check
// ЗНАК РИСУНКОМ СКИНА. Каждый знак приложения рисует код, но скин может нарисовать их все сам: тремя картинками,
// где у каждого знака своя клетка (sign-cells.js). Знак при рождении получает номер картинки (data-art) и место клетки
// (--sg-x, --sg-y), дальше всё делает cover.css: есть у скина картинка, видна она, нет её, виден рисунок кода.
// Поэтому знак меняется сразу везде, где стоит, а новое место ничего о скинах знать не должно.
import { CELLS } from './sign-cells.js';

/** Где лежит знак: имя → [картинка, место словами CSS]. @type {Map<string, [string, string]>} */
const AT = new Map();
/** Знак, который стоит на месте запаса: имя → клетка на --art-marks. Он может лежать и на другой картинке. @type {Map<string, string>} */
const MARK = new Map();
for (const [sheet, { cols, rows, ids }] of Object.entries(CELLS)) {
  const pc = (/** @type {number} */ k, /** @type {number} */ all) => `${+(k / (all - 1) * 100).toFixed(3)}%`;
  ids.forEach((id, i) => {
    const x = pc(i % cols, cols), y = pc(Math.floor(i / cols), rows);
    if (sheet === 'marks') MARK.set(id, `--mk-x:${x};--mk-y:${y}`);
    else AT.set(sheet === 'res' ? `res ${id}` : id, [sheet, `--sg-x:${x};--sg-y:${y}`]);
  });
}

/** Приписка к тегу знака: `<svg${artAttr('race-elf')} …>`. Знака на картинках нет — пусто.
 *  @param {string} id @param {string} [mark] имя среди знаков на месте запаса, если оно другое */
export function artAttr(id, mark = id) {
  const a = AT.get(id), m = MARK.get(mark);
  return (a ? ` data-art="${a[0]}"` : '') + (m ? ' data-mk' : '') + (a || m ? ` style="${[a?.[1], m].filter(Boolean).join(';')}"` : '');
}

/** То же готовому элементу. @template {Element} T @param {T} e @param {string} id @returns {T} */
export function withArt(e, id) {
  const a = AT.get(id), m = MARK.get(id);
  if (a) e.setAttribute('data-art', a[0]);
  if (m) e.setAttribute('data-mk', '');
  if (a || m) e.setAttribute('style', [a?.[1], m].filter(Boolean).join(';'));
  return e;
}

/** Клетка знака запаса словами CSS (рисунок и два цвета из res-icons.js). @param {[string, number, number]} look */
export const resArt = (look) => AT.get(`res ${look.join('_')}`)?.[1] ?? '';
