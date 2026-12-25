// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/surge-result.js
import { surgeTexts, surgeResults, surgeSkip } from '../../texts/ru/features/index.js';
import { el, sayMarked } from './tabs/parts.js';
import { partHead } from './heads.js';
import { lineIcon } from './icons.js';
import { roman } from './words.js';
export function surgeRow(ctx, v) {
    var _a, _b;
    const t = (_b = ctx.rules.features.get((_a = ctx.sheet.hooks) === null || _a === void 0 ? void 0 : _a['wild-surge'])) === null || _b === void 0 ? void 0 : _b.f.table;
    return t === null || t === void 0 ? void 0 : t.rows.find((r) => (typeof v === 'number' ? v >= r.lo && v <= r.hi : r.id === v));
}
const numName = (d) => ({ hp: 'Хиты', ac: 'Класс доспеха', points: 'Единицы чародейства', slot: `Ячейки ${roman(d.lvl)} круга`, tides: 'Поток хаоса' })[(d.k)];
function numLine(d) {
    const p = el('p', 'sgn-n');
    const v = el('b', '');
    v.append(el('i', '', String(d.was)), el('small', '', '→'), String(d.now));
    p.append(el('span', '', numName(d)), v);
    return p;
}
function part(k, title, lines) {
    const d = el('section', 'sgn-p');
    d.dataset.by = k;
    d.append(partHead(title, { sign: lineIcon('by-' + k, 'sgn-i is-' + k), s: true }), ...lines);
    return d;
}
export const signPart = (k, title, words) => part(k, title, words.map((w) => el('p', 'sgn-l', w)));
export function surgeResult(ctx, box, s) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o;
    const log = ctx.hero.log || [];
    const total = (id) => { var _a, _b; return (_b = (_a = log.find((x) => x.id === id)) === null || _a === void 0 ? void 0 : _a.total) !== null && _b !== void 0 ? _b : 0; };
    const diff = s.diff || [];
    const dmg = (s.dmg || ((_a = s.spell) === null || _a === void 0 ? void 0 : _a.rolls) || []).map(total);
    const cls = (_d = (_c = ctx.rules.tables.get((_b = ctx.sheet.hooks) === null || _b === void 0 ? void 0 : _b['wild-surge'])) === null || _c === void 0 ? void 0 : _c.owner) === null || _d === void 0 ? void 0 : _d.cls;
    const x = {
        die: (_e = s.die) !== null && _e !== void 0 ? _e : 0, dmg, sum: dmg.reduce((p, q) => p + q, 0), saved: s.saved, slot: s.slot, points: s.points, lost: s.lost, action: s.action,
        dc: (_g = (_f = s.spell) === null || _f === void 0 ? void 0 : _f.dc) !== null && _g !== void 0 ? _g : (_h = (ctx.sheet.spellcasting.find((c) => c.cls === cls) || ctx.sheet.spellcasting[0])) === null || _h === void 0 ? void 0 : _h.dc,
        copy: 10 + ((_k = (_j = ctx.sheet.mod) === null || _j === void 0 ? void 0 : _j.dex) !== null && _k !== void 0 ? _k : 0),
        full: s.heal > 0 && !diff.some((d) => d.k === 'hp'),
    };
    const w = s.skip ? surgeSkip : surgeResults[s.row](x);
    const v = el('div', 'sgn');
    v.dataset.row = s.row;
    v.append(el('h2', 'sgn-t', ((_l = surgeRow(ctx, s.row)) === null || _l === void 0 ? void 0 : _l.n) || ''));
    if (w.t)
        v.append(el('p', 'sgn-d', `Длится: ${w.t}`));
    v.append(el('p', 'sgn-w', w.what));
    const line = (l) => el('p', 'sgn-l', l);
    const done = [...diff.filter((d) => d.k !== 'tides').map(numLine), ...(w.done || []).map(line), ...diff.filter((d) => d.k === 'tides').map(numLine)];
    if (done.length)
        v.append(part('done', 'Уже учтено', done));
    if ((_m = w.self) === null || _m === void 0 ? void 0 : _m.length)
        v.append(part('self', 'Сделайте сами', w.self.map(line)));
    if ((_o = w.dm) === null || _o === void 0 ? void 0 : _o.length)
        v.append(part('dm', 'Решает мастер', w.dm.map(line)));
    box.append(v);
}
export function surgePeek(ctx, roll) {
    var _a;
    const row = surgeRow(ctx, roll);
    const v = el('div', 'sgn is-peek');
    v.append(el('h2', 'sgn-t', (row === null || row === void 0 ? void 0 : row.n) || ''));
    sayMarked(v, ((_a = surgeTexts[row === null || row === void 0 ? void 0 : row.id]) === null || _a === void 0 ? void 0 : _a.f) || '');
    return v;
}
