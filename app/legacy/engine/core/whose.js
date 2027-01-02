// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/whose.js
import { slotOwn } from './ritual.js';
import { parseToken } from './mods.js';
const better = (a, b) => { var _a, _b, _c, _d, _e, _f; return ((_a = a.dc) !== null && _a !== void 0 ? _a : 0) - ((_b = b.dc) !== null && _b !== void 0 ? _b : 0) || ((_c = a.atk) !== null && _c !== void 0 ? _c : 0) - ((_d = b.atk) !== null && _d !== void 0 ? _d : 0) || ((_e = a.mod) !== null && _e !== void 0 ? _e : 0) - ((_f = b.mod) !== null && _f !== void 0 ? _f : 0); };
export const bestCast = (list) => list.reduce((a, x) => (!a || better(x, a) > 0 ? x : a), undefined);
const castable = (s) => s.lvl === 0 || slotOwn(s);
export function bestFirst(list) {
    const at = new Map();
    list.forEach((s, i) => { if (castable(s))
        at.set(s.id, [...(at.get(s.id) || []), i]); });
    const out = [...list];
    for (const ix of at.values()) {
        if (ix.length < 2)
            continue;
        const own = ix.map((i) => list[i]).sort((a, b) => better(b, a));
        ix.forEach((i, j) => { out[i] = own[j]; });
    }
    return out;
}
export function ownersOf(sh, id) {
    const out = new Map();
    for (const s of (sh === null || sh === void 0 ? void 0 : sh.spells) || [])
        if (s.id === id && s.cls && castable(s) && !out.has(s.cls))
            out.set(s.cls, s);
    return [...out.values()];
}
export function entryOf(sh, id, cls) {
    const list = ((sh === null || sh === void 0 ? void 0 : sh.spells) || []).filter((s) => s.id === id);
    return (cls && list.find((s) => s.cls === cls)) || list[0] || null;
}
export function spellRow(sh, id, cls) {
    const rows = ((sh === null || sh === void 0 ? void 0 : sh.attacks) || []).filter((a) => a.kind === 'spell' && a.with === id);
    return (cls && rows.find((a) => a.cls === cls)) || rows[0] || null;
}
export const shotCls = (log, id) => { var _a; return (_a = [...(log || [])].reverse().find((x) => x.kind === 'attack' && x.of === id)) === null || _a === void 0 ? void 0 : _a.cls; };
export const shotVia = (log, id) => { var _a; return (_a = [...(log || [])].reverse().find((x) => x.kind === 'attack' && x.of === id)) === null || _a === void 0 ? void 0 : _a.via; };
export const attackCls = (hero, cmd) => { var _a, _b, _c; return (_a = cmd.cls) !== null && _a !== void 0 ? _a : (cmd.ray ? (_c = (_b = hero === null || hero === void 0 ? void 0 : hero.state) === null || _b === void 0 ? void 0 : _b.rays) === null || _c === void 0 ? void 0 : _c.cls : (cmd.mode || 'hit') !== 'hit' ? shotCls(hero === null || hero === void 0 ? void 0 : hero.log, cmd.with) : undefined); };
function mayFit(raw, rec) {
    var _a;
    const t = parseToken(raw);
    const is = (ok) => ok !== t.neg;
    switch (t.key) {
        case 'cantrip': return is(rec.lvl === 0);
        case 'school': return is(t.vals.includes(rec.school));
        case 'spell': return t.val === undefined ? !t.neg : is(t.vals.includes(rec.id));
        case 'lvl': return t.neg ? rec.lvl < Number(t.val) : rec.lvl > 0 || Number(t.val) <= 0;
        case 'has': return t.vals.includes('dmg') ? is(!!((_a = rec.dmg) === null || _a === void 0 ? void 0 : _a.length)) : true;
        case 'type': return !t.neg && (rec.dmg || []).some((d) => [].concat(d.t).some((x) => t.vals.includes(x)));
        case 'time': return is(t.vals.includes(String(rec.time)));
        default: return true;
    }
}
const NEEDS = ([
    [/^(dmg|ignore)\.|^cast-dmg$|^dmg-roll$/, (rec) => { var _a, _b, _c; return !!(((_a = rec.dmg) === null || _a === void 0 ? void 0 : _a.length) || ((_c = (_b = rec.later) === null || _b === void 0 ? void 0 : _b.dmg) === null || _c === void 0 ? void 0 : _c.length)); }],
    [/^heal\.|^heal-roll$/, (rec) => rec.heal !== undefined],
]);
export function clsPerks(sh, rules, rec) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    const out = {};
    const put = (cls, n) => { var _a; if (n && !((_a = out[cls]) === null || _a === void 0 ? void 0 : _a.includes(n)))
        (out[cls] || (out[cls] = [])).push(n); };
    const look = (cond, what, n) => {
        const own = cond.map(parseToken).find((t) => t.key === 'cls' && !t.neg);
        if (!own || !cond.every((raw) => mayFit(raw, rec)))
            return;
        if (what.every((w) => NEEDS.some(([re, has]) => re.test(w) && !has(rec))))
            return;
        for (const cls of own.vals)
            put(cls, n);
    };
    for (const e of [...(((_a = sh.changes) === null || _a === void 0 ? void 0 : _a.all) || []), ...(((_b = sh.changes) === null || _b === void 0 ? void 0 : _b.hints) || [])])
        if (!/^spell\./.test(e.k))
            look([...e.roll, ...e.ask], [e.k], (_c = e.src) === null || _c === void 0 ? void 0 : _c.n);
    for (const a of sh.acts || []) {
        if (a.ok === false)
            continue;
        const raw = (_d = rules.acts.get(a.id)) === null || _d === void 0 ? void 0 : _d.a;
        if (raw === null || raw === void 0 ? void 0 : raw.if)
            look(String(raw.if).split(' & '), [].concat((_e = raw.when) !== null && _e !== void 0 ? _e : []), a.n || ((_f = a.src) === null || _f === void 0 ? void 0 : _f.n));
        if ((raw === null || raw === void 0 ? void 0 : raw.afterAct) === 'spell' && rec.time === 'action' && ((_g = a.src) === null || _g === void 0 ? void 0 : _g.cls))
            put(a.src.cls, a.n || a.src.n);
    }
    if (rec.lvl > 0 && ((_h = sh.hooks) === null || _h === void 0 ? void 0 : _h['wild-surge']))
        put('sorcerer', 'surge');
    return out;
}
