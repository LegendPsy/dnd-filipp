// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/slots.js
import { castOf } from '../format/hero.js';
import { slotOwn } from './ritual.js';
const cells = (sh, min) => (sh.slots || []).filter((x) => x && x.lvl >= min && (x.max > 0 || x.left > 0));
export const freeCells = (sh, min) => cells(sh, min).filter((x) => x.left > 0).map((x) => x.lvl);
const pactFits = (sh, min) => { var _a; return ((_a = sh.pact) === null || _a === void 0 ? void 0 : _a.n) > 0 && sh.pact.left > 0 && sh.pact.lvl >= min; };
export function slotKind(sh, rules, rec, entry) {
    var _a, _b, _c;
    if (!(((_a = sh.pact) === null || _a === void 0 ? void 0 : _a.n) > 0))
        return 'slot';
    if (!cells(sh, 1).length)
        return 'pact';
    const pact = pactFits(sh, rec.lvl), cell = freeCells(sh, rec.lvl).length > 0;
    const own = !!(entry === null || entry === void 0 ? void 0 : entry.cls) && ((_c = castOf(rules, entry.cls, (_b = sh.subs) === null || _b === void 0 ? void 0 : _b[entry.cls])) === null || _c === void 0 ? void 0 : _c.slots) === 'pact';
    return (own ? pact || !cell : pact && !cell) ? 'pact' : 'slot';
}
export const cellKind = (sh, rules, rec, cls) => slotKind(sh, rules, rec, (sh.spells || []).find((s) => s.id === rec.id && slotOwn(s) && (!cls || s.cls === cls)));
export function defaultWay(sh, rules, rec, mine, slot) {
    if (!rec.lvl)
        return 'free';
    if (slot === undefined && mine.every((s) => s.ritual === 'only'))
        return 'ritual';
    const lead = mine.find(slotOwn);
    const bySlot = slot !== undefined && cells(sh, 1).length ? 'slot' : slotKind(sh, rules, rec, lead);
    if (mine.some((s) => s.how !== 'innate'))
        return bySlot;
    if (mine.some((s) => { var _a, _b; return s.res && ((_b = (_a = sh.res) === null || _a === void 0 ? void 0 : _a[s.res]) === null || _b === void 0 ? void 0 : _b.left) > 0; }))
        return 'res';
    return lead ? bySlot : mine.some((s) => s.res) ? 'res' : 'free';
}
export function payWith(sh, rules, rec) {
    var _a;
    if (!rec.lvl)
        return { lvl: 0, cmd: {} };
    const way = defaultWay(sh, rules, rec, (sh.spells || []).filter((s) => s.id === rec.id));
    if (way !== 'slot')
        return { lvl: way === 'pact' ? sh.pact.lvl : rec.lvl, cmd: { via: way } };
    const slots = freeCells(sh, rec.lvl);
    return { slots, lvl: (_a = slots[0]) !== null && _a !== void 0 ? _a : rec.lvl, cmd: slots.length ? { slot: slots[0] } : {} };
}
export function slotsBack(sh, min, own) {
    var _a;
    const pact = !own && ((_a = sh.pact) === null || _a === void 0 ? void 0 : _a.n) > 0 && sh.pact.lvl >= min;
    return !pact ? 'long' : cells(sh, min).length ? 'both' : 'short';
}
export const BACK_WORDS = {
    short: 'Они вернутся после короткого отдыха',
    long: 'Они вернутся после продолжительного отдыха',
    both: 'Ячейки договора вернёт и короткий отдых, остальные только продолжительный',
};
export function hdWays(hd, n) {
    const left = Object.entries(hd || {}).map(([d, v]) => ({ d: Number(d), left: v.max - v.used })).filter((x) => x.left > 0).sort((x, y) => y.d - x.d);
    const ways = new Map();
    if (left.reduce((s, x) => s + x.left, 0) < n)
        return ways;
    const mix = (list) => {
        let k = n;
        return list.map((x) => { const m = Math.min(k, x.left); k -= m; return ([x.d, m]); }).filter((x) => x[1]).sort((x, y) => y[0] - x[0]);
    };
    const all = [...left.filter((x) => x.left >= n).map((x) => ([[x.d, n]])), mix(left), mix([...left].reverse())];
    for (const w of all)
        ways.set(w.length > 1 ? w.map(([d, k]) => `${k}d${d}`).join('+') : w[0][0], w);
    return ways;
}
export const bySlot = (via, entry) => { var _a; return via === undefined || via === 'slot' || via === 'pact' || (via === 'alt' && !!((_a = entry === null || entry === void 0 ? void 0 : entry.payAlt) === null || _a === void 0 ? void 0 : _a.some((p) => p.as !== undefined))); };
export const byCastSlot = (raw) => {
    var _a, _b;
    return ([]).concat((_a = raw.when) !== null && _a !== void 0 ? _a : []).includes('cast') && !(raw.pay || []).some((p) => p.slot !== undefined)
        && [raw.thp, raw.heal, raw.roll, ...(((_b = raw.eff) === null || _b === void 0 ? void 0 : _b.mods) || []).map((m) => m.v)].some((f) => typeof f === 'string' && /\bslot\b/.test(f));
};
