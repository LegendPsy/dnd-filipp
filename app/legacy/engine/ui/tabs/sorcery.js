// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/sorcery.js
import { plural } from '../words.js';
import { costSign } from '../tile.js';
import { fixPart, resFixes } from '../fix.js';
import { el, note, foot, head, win, row, rows, pip, optSheet, optText } from './own-kit.js';
import { swapBoard } from './swap-board.js';
const SP = 'sorcery-points';
const units = (n) => `${n} ${plural(n, 'единицу', 'единицы', 'единиц')}`;
function stars(r, n) {
    const g = el('span', 'ow-stars');
    for (let i = 0; i < n; i++)
        g.append(pip(SP, r));
    return g;
}
export function sorcerySheet(ctx, o = {}) {
    const r = ctx.sheet.res[SP];
    win(ctx, 'Чародейство', '', (box, _top, out) => {
        box.append(swapBoard(ctx, out), foot('Созданная ячейка пропадёт после долгого отдыха.'));
        const mm = (ctx.sheet.acts || []).filter((a) => a.id.startsWith('mm-'));
        if (mm.length) {
            box.append(head('Ваша метамагия', { count: mm.length }), note('Включают её в окне самого заклинания. Здесь можно спокойно прочесть, что она делает и сколько стоит.'), rows(mm.map((a) => {
                var _a, _b;
                const id = a.id.slice(3), opt = ctx.rules.options.get(id) || { id, n: a.n }, c = (_b = (_a = a.pay) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.n, side = el('small', 'ow-price');
                side.append(...(typeof c === 'number' ? [stars(r, c)] : ['по кругу', pip(SP, r)]));
                return row(opt.n, side, optText(ctx, id).s || '', () => optSheet(ctx, opt, typeof c === 'number' ? `стоит ${units(c)}` : 'стоит столько единиц, какой круг у заклинания, заговор одну'));
            })));
        }
        if (o.fix)
            fixPart(ctx, box, resFixes(ctx, SP), () => sorcerySheet(ctx, { fix: true }));
    }, { sign: costSign('bonus') });
}
