// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/power.js
import { evaluate } from '../format/formula.js';
import { PSI_POOLS, isElement } from '../core/places.js';
import { psiTexts, elementTexts } from '../../texts/ru/features/powers.js';
import { gistDice } from './tile.js';
import { artAttr } from './sign-art.js';
const GLYPH = ({
    fire: '<path d="M12.300 2c.6 3.800 5.900 6 5.900 12a6.200 6.200 0 0 1-12.400 0c0-2.600 1.300-4.300 2.600-5.700.3 1.500.9 2.300 1.700 2.700C9.700 7.600 10.600 4.400 12.300 2z"/>',
    water: '<path d="M12 2.500c3.200 4.200 6 7.500 6 11.200a6 6 0 0 1-12 0C6 10 8.800 6.700 12 2.500z"/>',
    air: '<path fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2.300 2.300 0 1 1-2.300 2.300"/>',
    earth: '<path d="M2.500 19.500 9 7l3.500 6L15 9.500l6.500 10z"/>',
});
GLYPH.all = `<g transform="scale(.5)">${GLYPH.fire}</g><g transform="translate(12) scale(.5)">${GLYPH.water}</g><g transform="translate(0 12) scale(.5)">${GLYPH.air}</g><g transform="translate(12 12) scale(.5)">${GLYPH.earth}</g>`;
const elementGlyph = (e) => `<svg${artAttr(`el-${e}`)} class="el-${e}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${GLYPH[e]}</svg>`;
export const psiPools = (ctx) => PSI_POOLS.filter((id) => { var _a, _b; return ((_b = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[id]) === null || _b === void 0 ? void 0 : _b.max) > 0; });
export function psiOf(ctx, a) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    const t = psiTexts[a === null || a === void 0 ? void 0 : a.id];
    if (!t || a.item)
        return null;
    const raw = (_c = (_b = (_a = ctx.rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a;
    const pay = [...((raw === null || raw === void 0 ? void 0 : raw.pay) || []), ...((raw === null || raw === void 0 ? void 0 : raw.payAlt) || [])].find((p) => PSI_POOLS.includes(p.res));
    const pool = (pay === null || pay === void 0 ? void 0 : pay.res) || PSI_POOLS.find((id) => { var _a, _b, _c, _d; return ((_c = (_b = (_a = ctx.sheet.res) === null || _a === void 0 ? void 0 : _a[id]) === null || _b === void 0 ? void 0 : _b.src) === null || _c === void 0 ? void 0 : _c.cls) === ((_d = a.src) === null || _d === void 0 ? void 0 : _d.cls) && ctx.sheet.res[id]; }) || psiPools(ctx)[0];
    const r = (_d = ctx.sheet.res) === null || _d === void 0 ? void 0 : _d[pool];
    if (!r)
        return null;
    const int = (_f = (_e = ctx.sheet.mod) === null || _e === void 0 ? void 0 : _e.int) !== null && _f !== void 0 ? _f : 0, die = r.die || 6, price = pay ? (_g = pay.n) !== null && _g !== void 0 ? _g : 1 : 0;
    const free = !!t.free && (((_j = (_h = ctx.sheet.res) === null || _h === void 0 ? void 0 : _h[a.res || a.id]) === null || _j === void 0 ? void 0 : _j.left) || 0) > 0;
    return {
        id: a.id, t, pool, r, price, free, open: free || r.left >= price,
        v: { die: `к${die}`, roll: `1к${die}${int ? ` ${int > 0 ? '+' : '−'} ${Math.abs(int)}` : ''}`, ten: die * 10, pb: ctx.sheet.pb, some: Math.max(1, int) },
    };
}
export const psiActs = (ctx, pool) => (ctx.sheet.acts || []).filter((a) => { var _a; return ((_a = psiOf(ctx, a)) === null || _a === void 0 ? void 0 : _a.pool) === pool; });
export function elementOf(ctx, a) {
    var _a, _b, _c;
    const t = a && !a.item && isElement(ctx.rules, a) ? elementTexts[a.id] : undefined;
    if (!t)
        return null;
    const raw = ((_a = ctx.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) || {}, pay = (a.pay || [])[0], rawPay = (raw.pay || [])[0];
    const min = typeof (pay === null || pay === void 0 ? void 0 : pay.n) === 'number' ? pay.n : (_b = pay === null || pay === void 0 ? void 0 : pay.min) !== null && _b !== void 0 ? _b : 0;
    const max = t.up && typeof (pay === null || pay === void 0 ? void 0 : pay.max) === 'number' ? Math.max(min, pay.max) : min;
    const rec = a.spell ? ctx.rules.spells.get(a.spell) : null;
    const dice = (n) => {
        const slot = rec ? (raw.slot ? evaluate(String(raw.slot), { n }) : rec.lvl) : 0;
        const list = ([]).concat((rec || raw).dmg || []);
        return list.map((x) => gistDice(String(x.d).replace(/\bn\b/g, String(n)), slot, ctx.sheet.lvl)).filter(Boolean).join(' + ');
    };
    const next = () => {
        var _a;
        if (!t.up || typeof (rawPay === null || rawPay === void 0 ? void 0 : rawPay.max) !== 'string')
            return null;
        for (let lvl = (((_a = ctx.sheet.levels) === null || _a === void 0 ? void 0 : _a.monk) || 0) + 1; lvl <= 20; lvl++) {
            const n = evaluate(rawPay.max, { 'lvl.monk': lvl });
            if (n > max)
                return { lvl, n };
        }
        return null;
    };
    return { id: a.id, t, ki: (_c = ctx.sheet.res) === null || _c === void 0 ? void 0 : _c.ki, min, max, dice, next: next() };
}
export function powerTile(ctx, a) {
    var _a, _b;
    const e = elementOf(ctx, a);
    if (e)
        return { ...(e.t.tn ? { n: e.t.tn } : {}), glyph: elementGlyph(e.t.e), more: [], pay: [], ...elementNow(e, e.min), spent: !!e.min && ((_b = (_a = e.ki) === null || _a === void 0 ? void 0 : _a.left) !== null && _b !== void 0 ? _b : 0) < e.min };
    const p = psiOf(ctx, a);
    if (!p)
        return null;
    return { gist: p.free ? 'первый раз даром' : p.t.g(p.v), res: p.free || !p.price ? null : { id: p.pool, r: p.r, price: p.price }, more: [], pay: [], spent: !p.open };
}
export const elementNow = (e, n) => ({ gist: e.t.g(e.dice(n), n), res: n && e.ki ? { id: 'ki', r: e.ki, price: n } : null });
