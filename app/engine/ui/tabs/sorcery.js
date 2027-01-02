// ЧАРОДЕЙСТВО (Источник магии): слева единицы, справа ячейки, одно перетаскивают в другое (swap-board.js); ниже взятая метамагия.
import { plural } from '../words.js';
import { costSign } from '../tile.js';
import { fixPart, resFixes } from '../fix.js';
import { el, note, foot, head, win, row, rows, pip, optSheet, optText } from './own-kit.js';
import { swapBoard } from './swap-board.js';

const SP = 'sorcery-points';
const units = (/** @type {number} */ n) => `${n} ${plural(n, 'единицу', 'единицы', 'единиц')}`;

/** Цена знаками. @param {any} r @param {number} n */
function stars(r, n) {
  const g = el('span', 'ow-stars');
  for (let i = 0; i < n; i++) g.append(pip(SP, r));
  return g;
}

/**
 * Окно «Чародейство».
 * @param {any} ctx @param {{fix?: boolean}} [o] fix — открыто из «Запасов»: внизу «Поправить вручную»
 */
export function sorcerySheet(ctx, o = {}) {
  const r = ctx.sheet.res[SP];
  win(ctx, 'Чародейство', '', (box, _top, out) => {
    box.append(swapBoard(ctx, out), foot('Созданная ячейка пропадёт после долгого отдыха.'));
    const mm = (ctx.sheet.acts || []).filter((/** @type {any} */ a) => a.id.startsWith('mm-'));
    if (mm.length) {
      box.append(head('Ваша метамагия', { count: mm.length }), note('Включают её в окне самого заклинания. Здесь можно спокойно прочесть, что она делает и сколько стоит.'),
        rows(mm.map((/** @type {any} */ a) => {
          const id = a.id.slice(3), opt = ctx.rules.options.get(id) || { id, n: a.n }, c = a.pay?.[0]?.n, side = el('small', 'ow-price');
          side.append(...(typeof c === 'number' ? [stars(r, c)] : ['по кругу', pip(SP, r)]));
          return row(opt.n, side, optText(ctx, id).s || '', () => optSheet(ctx, opt, typeof c === 'number' ? `стоит ${units(c)}` : 'стоит столько единиц, какой круг у заклинания, заговор одну'));
        })));
    }
    if (o.fix) fixPart(ctx, box, resFixes(ctx, SP), () => sorcerySheet(ctx, { fix: true }));
  }, { sign: costSign('bonus') });
}
