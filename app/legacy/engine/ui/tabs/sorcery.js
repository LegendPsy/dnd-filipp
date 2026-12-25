// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/sorcery.js
import { modeSwitch } from '../modes.js';
import { roman, plural } from '../words.js';
import { POINTS_FOR_SLOT } from '../tile.js';
import { fixPart, resFixes } from '../fix.js';
import { el, useBtn, svg, note, foot, head, win, go, pickGrid, row, rows, pip, slotMark, optSheet, optText, relabel } from './own-kit.js';
const SP = 'sorcery-points';
const units = (n) => `${n} ${plural(n, 'единицу', 'единицы', 'единиц')}`;
function stars(r, n, st = () => '', cls = '') {
    const g = el('span', 'ow-stars' + (cls ? ' ' + cls : ''));
    for (let i = 0; i < n; i++)
        g.append(pip(SP, r, st(i)));
    return g;
}
function scales(give, get) {
    const box = el('div', 'ow-sc' + (give ? ' is-set' : ''));
    const pan = (side, thing, w) => {
        const d = el('div', `ow-sc-p is-${side}`), load = el('span', 'ow-sc-l');
        if (thing)
            load.append(thing);
        d.append(svg('ow-sc-d', '0 0 104 92', '<path class="ch" d="M52 0 12 68M52 0l40 68"/><path class="ds" d="M4 68h96c-4 14-22 20-48 20S8 82 4 68z"/>'), load, el('small', '', w));
        return d;
    };
    box.append(svg('ow-sc-s', '0 0 300 116', '<path class="st" d="M150 14v94M120 110h60"/>'), svg('ow-sc-b', '0 0 300 28', '<path class="br" d="M52 14h196"/><circle class="kn" cx="150" cy="14" r="6"/>'), pan('l', give, 'отдаёте'), pan('r', get, 'получаете'));
    return box;
}
export function sorcerySheet(ctx, o = {}) {
    const r = ctx.sheet.res[SP], slots = (ctx.sheet.slots || []), pays = (ctx.sheet.slotsPay || []);
    if (o.way)
        ctx.ui.sorcery = o.way;
    const again = () => sorcerySheet(ctx, { fix: o.fix });
    win(ctx, 'Чародейство', '', (box, top, out) => {
        let way = ctx.ui.sorcery || 'pt', lvl = 0;
        const stock = el('div', 'ow-bank'), hold = el('div', 'ow-sorc'), pan = el('div'), grid = el('div'), warn = el('div');
        const b = useBtn(() => {
            if (!lvl) {
                out.textContent = 'Сначала выберите круг.';
                return;
            }
            go(ctx, out, { t: 'use', act: way === 'pt' ? 'slot-to-points' : 'points-to-slot', opts: { slot: lvl } }, { again });
        });
        const draw = () => {
            const pt = way === 'pt', n = !lvl ? 0 : pt ? lvl : POINTS_FOR_SLOT[lvl], room = r.max - r.left, fit = pt ? Math.min(n, room) : n;
            const st = (i) => (pt ? (i < r.left ? '' : i < r.left + fit ? 'is-new' : 'is-spent') : i < r.left - n ? '' : i < r.left ? 'is-go' : 'is-spent');
            const all = stars(r, r.max, st, r.max > 10 ? 'is-two' : ''), h = el('div', 'ow-bank-h');
            all.setAttribute('role', 'img');
            all.setAttribute('aria-label', `Единицы чародейства: ${r.left} из ${r.max}`);
            h.append(el('span', '', 'Единицы чародейства'));
            if (fit)
                h.append(el('b', '', `${r.left} → ${pt ? r.left + fit : r.left - n}`));
            stock.replaceChildren(h, all);
            const cell = lvl ? slotMark(lvl, 1, () => '', 'is-load') : null, coin = n ? stars(r, n, (i) => (pt && i >= fit ? 'is-spent' : ''), 'is-load') : null;
            pan.replaceChildren(scales(pt ? cell : coin, pt ? coin : cell));
            const list = (pt ? pays.filter((x) => x.max || x.left) : Object.keys(POINTS_FOR_SLOT).map((l) => slots.find((x) => x.lvl === Number(l)) || { lvl: Number(l), max: 0, left: 0 })).map((x) => {
                const on = x.lvl === lvl, price = pt ? x.lvl : POINTS_FOR_SLOT[x.lvl], count = Math.max(x.max, x.left) + (!pt && on && x.left >= x.max ? 1 : 0);
                const mark = slotMark(x.lvl, count, (i) => (i < x.left ? (pt && on && i === x.left - 1 ? 'is-go' : '') : !pt && on && i === x.left ? 'is-new' : 'is-spent'));
                const pr = el('span', 'ow-pr', String(price));
                pr.append(pip(SP, r));
                mark.append(pr);
                return { v: x.lvl, pic: mark, n: '', off: pt ? !x.left : r.left < price, say: `${roman(x.lvl)} круг, ячеек ${x.left} из ${x.max}, ${pt ? 'даст' : 'стоит'} ${units(price)}` };
            });
            grid.replaceChildren(pickGrid(list, lvl, (v) => { lvl = v; draw(); }, { cls: 'is-slots', cols: 5, label: 'Какой круг' }));
            warn.replaceChildren(...(pt && lvl && n > fit ? [note(room ? `Запас полон: ${n - fit} ${plural(n - fit, 'единица пропадёт', 'единицы пропадут', 'единиц пропадёт')}.` : 'Запас уже полон: единицы пропадут.')] : []));
            relabel(b, !lvl ? (pt ? 'Выберите ячейку' : 'Выберите круг') : pt ? `Обменять ячейку ${roman(lvl)} круга` : `Создать ячейку ${roman(lvl)} круга`);
            b.disabled = pt && !!lvl && !fit;
        };
        const sw = modeSwitch([
            { v: 'pt', n: 'Получить единицы', ic: pip(SP, r, 'ow-sw-i') },
            { v: 'slot', n: 'Получить ячейку', ic: el('i', 'pip pip-gem rs rs-slot ow-sw-i') },
        ], way, (v) => { way = ctx.ui.sorcery = v; lvl = 0; draw(); }, { label: 'Что обменять', hide: true, key: 'sorcery' });
        hold.append(stock, sw, pan, grid, warn);
        box.append(hold);
        const mm = (ctx.sheet.acts || []).filter((a) => a.id.startsWith('mm-'));
        if (mm.length) {
            box.append(head('Ваша метамагия', { count: mm.length }), note('Включают её в окне самого заклинания. Здесь можно спокойно прочесть, что она делает и сколько стоит.'), rows(mm.map((a) => {
                var _a, _b;
                const id = a.id.slice(3), opt = ctx.rules.options.get(id) || { id, n: a.n }, c = (_b = (_a = a.pay) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.n, side = el('small', 'ow-price');
                side.append(...(typeof c === 'number' ? [stars(r, c)] : ['по кругу', pip(SP, r)]));
                return row(opt.n, side, optText(id).s || '', () => optSheet(ctx, opt, typeof c === 'number' ? `стоит ${units(c)}` : 'стоит столько единиц, какой круг у заклинания, заговор одну'));
            })));
        }
        if (o.fix)
            fixPart(ctx, box, resFixes(ctx, SP), again);
        top.append(b, foot('Бонусное действие. Созданная ячейка пропадёт после долгого отдыха.'));
        draw();
    });
}
