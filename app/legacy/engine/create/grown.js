// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/create/grown.js
import { ABILITIES } from '../format/dict.js';
import { castOf, maxSpellLvl } from '../format/hero.js';
const pair = (a, b) => ({ from: Number(a) || 0, to: Number(b) || 0 });
export const moved = (p) => !!p && p.from !== p.to;
const plus = (a, b) => (b || []).filter((x) => !(a || []).includes(x));
const nums = (a, b, get = (v) => v) => [...new Set([...Object.keys(a || {}), ...Object.keys(b || {})])]
    .map((id) => ({ id, ...pair(get(a === null || a === void 0 ? void 0 : a[id]), get(b === null || b === void 0 ? void 0 : b[id])) })).filter(moved);
export function grown(a, b, o = {}) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1, _2, _3, _4, _5, _6, _7;
    const had = new Set((a.feats || []).map((f) => f.kind + '|' + f.id));
    const fresh = (b.feats || []).filter((f) => !had.has(f.kind + '|' + f.id));
    const feat = (f) => {
        var _a;
        return ({
            id: f.id, n: f.n, kind: f.kind, from: (f.kind === 'subclass' && ((_a = b.subs) === null || _a === void 0 ? void 0 : _a[f.cls])) || (f.kind === 'class' && f.cls) || f.from,
            ...(f.cls ? { cls: f.cls } : {}), ...(f.ch ? { ch: f.ch } : {}),
        });
    };
    const byHand = (f) => f.kind === 'option' || f.kind === 'feat';
    const res = [];
    for (const id of new Set([...Object.keys(a.res || {}), ...Object.keys(b.res || {})])) {
        const x = (_a = a.res) === null || _a === void 0 ? void 0 : _a[id], y = (_b = b.res) === null || _b === void 0 ? void 0 : _b[id];
        const p = pair(x === null || x === void 0 ? void 0 : x.max, y === null || y === void 0 ? void 0 : y.max);
        const die = (y === null || y === void 0 ? void 0 : y.die) || (x === null || x === void 0 ? void 0 : x.die) ? pair(x === null || x === void 0 ? void 0 : x.die, y === null || y === void 0 ? void 0 : y.die) : undefined;
        if (!moved(p) && !(die && x && y && moved(die)))
            continue;
        if (x && !y)
            continue;
        res.push({ id, n: (y === null || y === void 0 ? void 0 : y.n) || ((_c = y === null || y === void 0 ? void 0 : y.src) === null || _c === void 0 ? void 0 : _c.n) || (x === null || x === void 0 ? void 0 : x.n) || ((_d = x === null || x === void 0 ? void 0 : x.src) === null || _d === void 0 ? void 0 : _d.n) || '', ...p, ...(die ? { die } : {}), fresh: !x, src: (_e = (y || x)) === null || _e === void 0 ? void 0 : _e.src });
    }
    const slots = [];
    for (let i = 0; i < Math.max(((_f = a.slots) === null || _f === void 0 ? void 0 : _f.length) || 0, ((_g = b.slots) === null || _g === void 0 ? void 0 : _g.length) || 0); i++) {
        const p = pair((_j = (_h = a.slots) === null || _h === void 0 ? void 0 : _h[i]) === null || _j === void 0 ? void 0 : _j.max, (_l = (_k = b.slots) === null || _k === void 0 ? void 0 : _k[i]) === null || _l === void 0 ? void 0 : _l.max);
        if (moved(p))
            slots.push({ lvl: i + 1, ...p });
    }
    const topOf = (s, id) => { var _a, _b; return (o.rules ? maxSpellLvl(castOf(o.rules, id, (_a = s.subs) === null || _a === void 0 ? void 0 : _a[id]), o.rules.classes.get(id), ((_b = s.levels) === null || _b === void 0 ? void 0 : _b[id]) || 0) : 0); };
    const circle = { cls: o.cls ? pair(topOf(a, o.cls), topOf(b, o.cls)) : pair(0, 0), top: Math.max(0, ...Object.keys(b.levels || {}).map((id) => topOf(b, id))) };
    const cast = [];
    for (const y of b.spellcasting || []) {
        const x = (a.spellcasting || []).find((s) => s.cls === y.cls);
        const c = { cls: y.cls, fresh: !x, dc: pair(x === null || x === void 0 ? void 0 : x.dc, y.dc), atk: pair(x === null || x === void 0 ? void 0 : x.atk, y.atk) };
        for (const k of ['prep', 'known', 'cantrips'])
            if (y[k] || (x === null || x === void 0 ? void 0 : x[k]))
                c[k] = pair((_m = x === null || x === void 0 ? void 0 : x[k]) === null || _m === void 0 ? void 0 : _m.max, (_o = y[k]) === null || _o === void 0 ? void 0 : _o.max);
        if (!x || moved(c.dc) || moved(c.atk) || ['prep', 'known', 'cantrips'].some((k) => c[k] && moved(c[k])))
            cast.push(c);
    }
    const knew = new Set((a.spells || []).map((s) => s.id));
    const chosen = new Set(o.chosen || []);
    const given = (b.spells || []).filter((s) => !knew.has(s.id) && !chosen.has(s.id))
        .map((s) => ({ id: s.id, lvl: s.lvl, ...(s.cls ? { cls: s.cls } : {}), ...(s.by ? { by: s.by } : {}) }));
    const cantrips = [];
    for (const y of b.attacks || []) {
        if (y.kind !== 'spell' || y.lvl !== 0 || cantrips.some((c) => c.id === y.with))
            continue;
        const x = (a.attacks || []).find((s) => s.kind === 'spell' && s.with === y.with);
        if (x && diceOf(x.dmg) !== diceOf(y.dmg))
            cantrips.push({ id: y.with, from: x.dmg, to: y.dmg });
        else if (x && (x.rep || 1) !== (y.rep || 1))
            cantrips.push({ id: y.with, from: `${x.rep || 1}×${x.dmg}`, to: `${y.rep || 1}×${y.dmg}` });
    }
    const acts = [];
    let dc = null;
    for (const y of b.acts || []) {
        const x = (a.acts || []).find((s) => { var _a, _b; return s.id === y.id && ((_a = s.src) === null || _a === void 0 ? void 0 : _a.id) === ((_b = y.src) === null || _b === void 0 ? void 0 : _b.id) && s.item === y.item; });
        if (!x)
            continue;
        const row = (part, from, to) => {
            var _a;
            if (from !== undefined && to !== undefined && String(from) !== String(to))
                acts.push({ id: y.id, n: y.n || ((_a = y.src) === null || _a === void 0 ? void 0 : _a.n) || '', part, from: String(from), to: String(to) });
        };
        row('dmg', (_q = (_p = x.dmg) === null || _p === void 0 ? void 0 : _p[0]) === null || _q === void 0 ? void 0 : _q.d, (_s = (_r = y.dmg) === null || _r === void 0 ? void 0 : _r[0]) === null || _s === void 0 ? void 0 : _s.d);
        row('heal', x.heal, y.heal);
        row('thp', x.thp, y.thp);
        row('roll', x.roll, y.roll);
        if (((_t = x.save) === null || _t === void 0 ? void 0 : _t.dc) && ((_u = y.save) === null || _u === void 0 ? void 0 : _u.dc) && x.save.dc !== y.save.dc && (!dc || y.save.dc > dc.to))
            dc = pair(x.save.dc, y.save.dc);
    }
    const weapon = [];
    let hit = 0;
    for (const y of b.attacks || []) {
        if (y.kind !== 'weapon' && y.kind !== 'unarmed')
            continue;
        const key = (s) => (s.uid || s.with) + '|' + s.kind;
        const x = (a.attacks || []).find((s) => key(s) === key(y));
        if (!x)
            continue;
        const h = pair(x.hit, y.hit);
        if (h.to - h.from > hit)
            hit = h.to - h.from;
        if (y.kind === 'weapon' && (moved(h) || x.dmg !== y.dmg))
            weapon.push({ uid: y.uid || y.with, n: y.n || '', hit: h, dmg: { from: x.dmg, to: y.dmg } });
        else if (y.kind === 'unarmed' && diceOf(x.dmg) !== diceOf(y.dmg))
            weapon.push({ uid: 'unarmed', n: '', hit: h, dmg: { from: x.dmg, to: y.dmg } });
    }
    const x = nums(a.x, b.x);
    const cols = (_x = (_w = (_v = o.rules) === null || _v === void 0 ? void 0 : _v.classes) === null || _w === void 0 ? void 0 : _w.get(o.cls)) === null || _x === void 0 ? void 0 : _x.cols;
    if (cols && o.k && o.k > 1)
        for (const id of ['rage', 'infused']) {
            const p = pair((_y = cols[id]) === null || _y === void 0 ? void 0 : _y[o.k - 2], (_z = cols[id]) === null || _z === void 0 ? void 0 : _z[o.k - 1]);
            if (cols[id] && moved(p))
                x.push({ id: `col.${id}`, ...p });
        }
    const prof = [];
    for (const k of (['armor', 'weapons', 'tools', 'skills', 'saves']))
        for (const id of plus((_0 = a.prof) === null || _0 === void 0 ? void 0 : _0[k], (_1 = b.prof) === null || _1 === void 0 ? void 0 : _1[k]))
            prof.push({ k, id });
    const res2 = [];
    for (const k of (['res', 'imm', 'cimm', 'immune']))
        for (const id of plus((_2 = a.defense) === null || _2 === void 0 ? void 0 : _2[k], (_3 = b.defense) === null || _3 === void 0 ? void 0 : _3[k]))
            res2.push({ k, id });
    return {
        lvl: pair(a.lvl, b.lvl), hp: pair((_4 = a.hp) === null || _4 === void 0 ? void 0 : _4.max, (_5 = b.hp) === null || _5 === void 0 ? void 0 : _5.max), pb: pair(a.pb, b.pb), ac: pair(a.ac, b.ac), init: pair(a.init, b.init),
        per: pair(a.attacksPerAction, b.attacksPerAction), crit: pair(a.crit, b.crit),
        feats: fresh.filter((f) => !byHand(f)).map(feat), picked: fresh.filter(byHand).map(feat),
        res, hd: Object.keys({ ...a.hd, ...b.hd }).map((d) => { var _a, _b, _c, _d; return ({ d: Number(d), ...pair((_b = (_a = a.hd) === null || _a === void 0 ? void 0 : _a[d]) === null || _b === void 0 ? void 0 : _b.max, (_d = (_c = b.hd) === null || _c === void 0 ? void 0 : _c[d]) === null || _d === void 0 ? void 0 : _d.max) }); }).filter(moved),
        slots, pact: b.pact && (!a.pact || a.pact.n !== b.pact.n || a.pact.lvl !== b.pact.lvl) ? { n: pair((_6 = a.pact) === null || _6 === void 0 ? void 0 : _6.n, b.pact.n), lvl: pair((_7 = a.pact) === null || _7 === void 0 ? void 0 : _7.lvl, b.pact.lvl) } : null, circle,
        cast, given, cantrips, acts, dc, hit, weapon,
        saves: ABILITIES.map((id) => { var _a, _b, _c, _d; return ({ id, ...pair((_b = (_a = a.saves) === null || _a === void 0 ? void 0 : _a[id]) === null || _b === void 0 ? void 0 : _b.v, (_d = (_c = b.saves) === null || _c === void 0 ? void 0 : _c[id]) === null || _d === void 0 ? void 0 : _d.v) }); }).filter(moved),
        skills: nums(a.skills, b.skills, (v) => v === null || v === void 0 ? void 0 : v.v), scores: ABILITIES.map((id) => { var _a, _b; return ({ id, ...pair((_a = a.scores) === null || _a === void 0 ? void 0 : _a[id], (_b = b.scores) === null || _b === void 0 ? void 0 : _b[id]) }); }).filter(moved),
        speed: nums(a.speed, b.speed), senses: nums(a.senses, b.senses), prof, langs: plus(a.langs, b.langs), res2, x,
    };
}
const diceOf = (f) => (String(f !== null && f !== void 0 ? f : '').match(/\d*d\d+/g) || []).join('+');
