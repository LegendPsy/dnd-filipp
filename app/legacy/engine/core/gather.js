// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/gather.js
import { slotOwn, ritualsOf, quickRitual } from './ritual.js';
import { ownersOf } from './whose.js';
import { rollKeys } from './rolls.js';
import { PACT_RES } from './derive.js';
import { AFTER_ROLL } from './offers.js';
import { ownEff } from './onme.js';
function fromName(sh, entry) {
    var _a, _b, _c;
    const by = String(entry.by || '');
    const f = (sh.feats || []).find((x) => x.id === by || x.from === by || (by && by.startsWith(x.id + '-')));
    if (f)
        return f.n;
    if (entry.res && ((_c = (_b = (_a = sh.res) === null || _a === void 0 ? void 0 : _a[entry.res]) === null || _b === void 0 ? void 0 : _b.src) === null || _c === void 0 ? void 0 : _c.n))
        return sh.res[entry.res].src.n;
    return '';
}
export function castWays(sh, rules, id, cls) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s;
    const rec = rules.spells.get(id);
    if (!rec)
        return [];
    const out = [];
    const mine = (sh.spells || []).filter((s) => s.id === id && (cls === undefined || s.cls === cls));
    const who = cls === undefined ? {} : { cls };
    const rest = cls === undefined ? [] : ownersOf(sh, id).map((s) => s.cls);
    const all = [...mine, ...(cls === undefined ? [] : (sh.spells || []).filter((s) => s.id === id && s.how === 'innate' && !rest.includes(s.cls)))];
    const whoOf = (s) => (mine.includes(s) ? who : {});
    const classOwn = slotOwn;
    if (rec.lvl === 0) {
        if (mine.length)
            out.push({ via: 'free', n: 'заговор, без ячейки', cmd: { t: 'cast', spell: id, via: 'free', ...who }, ok: true });
    }
    else {
        const have = (sh.slots || []).filter((y) => y.lvl >= rec.lvl && y.max > 0);
        const pact = ((_a = sh.pact) === null || _a === void 0 ? void 0 : _a.n) > 0 && mine.some(classOwn);
        if (mine.some(classOwn) && (have.length || !pact)) {
            const lvls = have.filter((y) => y.left > 0).map((y) => y.lvl);
            out.push({
                via: 'slot', n: 'ячейкой', lvl: rec.lvl, lvls, left: have.reduce((n, y) => n + y.left, 0), max: have.reduce((n, y) => n + y.max, 0),
                cmd: { t: 'cast', spell: id, via: 'slot', slot: (_b = lvls[0]) !== null && _b !== void 0 ? _b : rec.lvl, ...who }, ok: lvls.length > 0,
            });
        }
        if (pact) {
            out.push({ via: 'pact', n: 'ячейкой договора', lvl: sh.pact.lvl, left: sh.pact.left, max: (_c = sh.pact.max) !== null && _c !== void 0 ? _c : sh.pact.n, res: PACT_RES,
                cmd: { t: 'cast', spell: id, via: 'pact', ...who }, ok: sh.pact.left > 0 && sh.pact.lvl >= rec.lvl });
        }
        const free = all.find((s) => s.how === 'innate' && !s.res && s.ritual !== 'only');
        if (free)
            out.push({ via: 'free', n: 'без ячейки', from: fromName(sh, free), lvl: (_d = free.slot) !== null && _d !== void 0 ? _d : rec.lvl, cmd: { t: 'cast', spell: id, via: 'free', ...whoOf(free) }, ok: true });
        for (const s of all.filter((x) => x.res)) {
            const r = (_e = sh.res) === null || _e === void 0 ? void 0 : _e[s.res];
            if (!r || out.some((w) => w.via === 'res' && w.res === s.res))
                continue;
            out.push({ via: 'res', n: 'бесплатный раз', from: fromName(sh, s), res: s.res, left: r.left, max: r.max, lvl: (_f = s.slot) !== null && _f !== void 0 ? _f : rec.lvl,
                cmd: { t: 'cast', spell: id, via: 'res', res: s.res, ...whoOf(s) }, ok: r.left > 0 });
        }
        const alt = all.find((s) => s.payAlt);
        if (alt) {
            const at = Math.max(0, ...alt.payAlt.map((p) => { var _a; return (_a = p.at) !== null && _a !== void 0 ? _a : 0; }));
            const p = alt.payAlt[0] || {};
            const r = p.res ? (_g = sh.res) === null || _g === void 0 ? void 0 : _g[p.res] : null;
            const price = typeof p.n === 'number' ? p.n : p.n === 'slot' ? rec.lvl : undefined;
            const as = p.as;
            if (as === undefined || as >= rec.lvl)
                out.push({ via: 'alt', n: as !== undefined ? 'отдельной ячейкой' : (r === null || r === void 0 ? void 0 : r.n) ? `за ${String(r.n).toLowerCase()}` : 'другой ценой', from: fromName(sh, alt), res: p.res, price: as === undefined ? price : undefined, ...(as === undefined ? {} : { lvl: as }), at: at || undefined,
                    left: r === null || r === void 0 ? void 0 : r.left, max: r === null || r === void 0 ? void 0 : r.max, cmd: { t: 'cast', spell: id, via: 'alt', ...whoOf(alt) }, ok: ((_j = (_h = sh.levels) === null || _h === void 0 ? void 0 : _h[alt.cls]) !== null && _j !== void 0 ? _j : 0) >= at && (!r || r.left >= (price !== null && price !== void 0 ? price : 1)) });
        }
    }
    const rites = ritualsOf(sh, rules, rec, cls);
    if (rites.length) {
        out.push({ via: 'ritual', n: rites[0].book ? 'ритуалом из книги' : 'ритуалом', cmd: { t: 'cast', spell: id, via: 'ritual', ...who }, ok: true });
        const qs = rites.map((x) => quickRitual(sh, x)).filter(Boolean), q = (_k = qs.find((x) => x.left > 0)) !== null && _k !== void 0 ? _k : qs[0];
        if (q)
            out.push({ via: 'ritual', quick: true, n: 'быстрым ритуалом', from: (_l = q.src) === null || _l === void 0 ? void 0 : _l.n, res: q.id, left: q.left, max: q.max, cmd: { t: 'cast', spell: id, via: 'ritual', quick: true, ...who }, ok: q.left > 0 });
    }
    for (const a of sh.acts || []) {
        if (a.spell !== id || a.ok === false)
            continue;
        const ch = a.item ? (_m = sh.charges) === null || _m === void 0 ? void 0 : _m[a.item] : undefined;
        const pay = (a.pay || []).find((p) => p.charges !== undefined);
        const price = pay ? (typeof pay.charges === 'number' ? pay.charges : 1) : undefined;
        const r = a.res ? (_o = sh.res) === null || _o === void 0 ? void 0 : _o[a.res] : (_p = sh.res) === null || _p === void 0 ? void 0 : _p[a.id];
        const left = ch ? ch.left : r === null || r === void 0 ? void 0 : r.left;
        out.push({
            via: 'act', n: ((_q = a.src) === null || _q === void 0 ? void 0 : _q.n) || a.n, from: (_r = a.src) === null || _r === void 0 ? void 0 : _r.n, lvl: (_s = a.slot) !== null && _s !== void 0 ? _s : rec.lvl, price, left, max: ch ? ch.max : r === null || r === void 0 ? void 0 : r.max,
            cmd: { t: 'use', act: a.id }, ok: left === undefined || left >= (price !== null && price !== void 0 ? price : 1),
        });
    }
    return out;
}
const ROLL_MOD = /^(adv|dis|noadv)\.|^(roll|total)\.min\.|^(save|check|skill)\.|^init$/;
const NOT_ROLL = /^(save|check|skill)\.(prof|exp|or|half|fail)/;
export function keyFits(k, q, keys) {
    var _a;
    if (typeof k !== 'string' || !ROLL_MOD.test(k) || NOT_ROLL.test(k))
        return false;
    let m = /^(?:adv|dis|noadv)\.(.+)$/.exec(k);
    if (m)
        return keys.includes(m[1]);
    m = /^(?:roll|total)\.min\.(.+)$/.exec(k);
    if (m)
        return keys.includes(m[1]);
    if (k === 'init')
        return q.kind === 'init';
    m = /^(save|check|skill)\.(.+)$/.exec(k);
    if (!m)
        return false;
    const ab = q.kind === 'conc' ? 'con' : q.kind === 'init' ? 'dex' : q.kind === 'skill' ? (_a = keys.find((x) => x.startsWith('check-'))) === null || _a === void 0 ? void 0 : _a.slice(6) : q.ab;
    if (m[1] === 'save')
        return (q.kind === 'save' || q.kind === 'conc' || q.kind === 'death') && (m[2] === 'all' || m[2] === ab || (m[2] === 'death' && q.kind === 'death'));
    if (m[1] === 'check')
        return (q.kind === 'check' || q.kind === 'skill' || q.kind === 'init') && (m[2] === 'all' || m[2] === ab);
    return q.kind === 'skill' && m[2] === q.skill;
}
function effFits(eff, q, keys) {
    if (!eff)
        return false;
    const mods = [...(eff.mods || []), ...(eff.pick || []).flatMap((p) => p.mods || [])];
    return mods.some((m) => keyFits(m.k, q, keys));
}
const AFTER_HOOKS = new Set(['reroll-fail', 'add-to-roll', 'lucky', 'roll-pass', 'roll-twenty']);
const WHEN_KINDS = ({
    'fail-check': ['check', 'skill', 'init'], 'fail-save': ['save', 'conc', 'death'], 'fail-conc': ['conc'], 'check-or-save': ['check', 'skill', 'init', 'save', 'conc', 'death'],
    check: ['check', 'skill', 'init'], save: ['save', 'conc', 'death'], 'other-roll': ['check', 'skill', 'init', 'save', 'conc', 'death', 'attack'],
    'adv-roll': ['check', 'skill', 'init', 'save', 'conc', 'death', 'attack'],
});
export function rollSources(sh, rules, q) {
    var _a, _b, _c, _d, _e, _f, _g;
    const keys = rollKeys(q);
    const always = (((_a = sh.changes) === null || _a === void 0 ? void 0 : _a.all) || []).filter((e) => keyFits(e.k, q, keys) && !(e.ask || []).length)
        .map((e) => ({ k: e.k, v: e.v, src: e.src }));
    const ifs = (sh.hints || []).filter((h) => keyFits(h.k, q, keys)).map((h) => ({ k: h.k, v: h.v, if: h.if, src: h.src }));
    const acts = [];
    for (const a of sh.acts || []) {
        const def = (_d = (_c = (_b = rules.acts) === null || _b === void 0 ? void 0 : _b.get) === null || _c === void 0 ? void 0 : _c.call(_b, a.id)) === null || _d === void 0 ? void 0 : _d.a;
        if (!def || def.cost === 'auto' || a.ok === false)
            continue;
        const whens = ([]).concat((_e = def.when) !== null && _e !== void 0 ? _e : []);
        const now = effFits(def.eff, q, keys) || a.id === 'portent-self';
        const after = AFTER_HOOKS.has(def.hook) && (whens.length === 0 || whens.some((w) => (WHEN_KINDS[w] || []).includes(q.kind)));
        if (!now && !after)
            continue;
        const r = (_f = sh.res) === null || _f === void 0 ? void 0 : _f[a.res || a.id];
        acts.push({ id: a.id, n: ((_g = a.src) === null || _g === void 0 ? void 0 : _g.kind) === 'item' ? a.src.n : def.n || a.n, when: now && !after ? 'now' : 'after', hook: def.hook, left: r === null || r === void 0 ? void 0 : r.left, max: r === null || r === void 0 ? void 0 : r.max, src: a.src });
    }
    const spells = [];
    const seen = new Set();
    for (const s of sh.spells || []) {
        if (seen.has(s.id))
            continue;
        seen.add(s.id);
        const rec = rules.spells.get(s.id);
        if (rec && effFits(rec.eff, q, keys))
            spells.push({ id: s.id, n: rec.n, conc: !!rec.conc, ways: castWays(sh, rules, s.id) });
    }
    return { keys, always, ifs, acts, spells };
}
export function spendsOf(sh, rules, a) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
    const def = (_c = (_b = (_a = rules === null || rules === void 0 ? void 0 : rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a;
    const list = a.flow ? [] : a.pay || (def === null || def === void 0 ? void 0 : def.pay) || [];
    const res = (sh === null || sh === void 0 ? void 0 : sh.res) || {};
    const out = [];
    const num = (v, d) => (v === undefined ? d : typeof v === 'number' ? v : null);
    if (a.res && res[a.res] && !list.some((p) => { var _a; return ([]).concat((_a = p === null || p === void 0 ? void 0 : p.res) !== null && _a !== void 0 ? _a : []).includes(a.res); }))
        out.push({ k: 'use', id: a.res, r: res[a.res] });
    for (const p of list) {
        if (!p)
            continue;
        if (p.res) {
            const id = (_e = ([].concat(p.res, (_d = p.also) !== null && _d !== void 0 ? _d : [])).find((x) => res[x])) !== null && _e !== void 0 ? _e : [].concat(p.res)[0];
            out.push({ k: 'res', id, r: (_f = res[id]) !== null && _f !== void 0 ? _f : null, n: num(p.n, 1) });
        }
        else if (p.slot !== undefined) {
            const min = p.slot === 'any' ? 1 : Number(p.slot) || 1;
            out.push({ k: 'slot', min, ok: ((p.own ? sh === null || sh === void 0 ? void 0 : sh.slots : (_g = sh === null || sh === void 0 ? void 0 : sh.slotsPay) !== null && _g !== void 0 ? _g : sh === null || sh === void 0 ? void 0 : sh.slots) || []).some((s) => s.lvl >= min && s.left > 0) });
        }
        else if (p.hd !== undefined)
            out.push({ k: 'hd', n: Number(p.hd) || 1 });
        else if (p.charges !== undefined && p.gain) { }
        else if (p.charges !== undefined)
            out.push({ k: 'charges', n: num(p.charges, 1), left: a.item ? (_k = (_j = (_h = sh === null || sh === void 0 ? void 0 : sh.charges) === null || _h === void 0 ? void 0 : _h[a.item]) === null || _j === void 0 ? void 0 : _j.left) !== null && _k !== void 0 ? _k : null : null });
        else if (p.hp !== undefined)
            out.push({ k: 'hp' });
        else if (p.item !== undefined)
            out.push({ k: 'item', n: (_l = num(p.item, 1)) !== null && _l !== void 0 ? _l : 1 });
        else if (p.gp !== undefined)
            out.push({ k: 'gold', n: p.gp });
    }
    return out;
}
export const ROLL_WHEN = ['fail-check', 'fail-save', 'check-or-save', 'check', 'save'];
const WHEN_TEXT = ({
    'fail-check': 'после проваленной проверки', 'fail-save': 'после проваленного спасброска', 'check-or-save': 'к проверке или спасброску',
    check: 'к проверке', save: 'к спасброску',
});
export const NOW_MOD = /^(adv\.(d20|check|save|skill|init|death)|roll\.min\.|luck\.|fate\.|(save|check|skill)\.(all|str|dex|con|int|wis|cha|[a-z-]+)$|(save|check|skill)\.(prof|exp|or)\.[a-z-]+$|ab\.(str|dex|con|int|wis|cha)(\.min)?$|init$)/;
export const NOT_NOW = /^(save|check|skill)\.(half|fail)/;
export const effMods = (eff) => ([...((eff === null || eff === void 0 ? void 0 : eff.mods) || []), ...((eff === null || eff === void 0 ? void 0 : eff.pick) || []).flatMap((p) => p.mods || [])]);
export function helpsOwnRoll(eff) {
    if (!eff || eff.them || eff.hit || eff.foe)
        return false;
    return effMods(eff).some((m) => { var _a; return typeof m.k === 'string' && NOW_MOD.test(m.k) && !NOT_NOW.test(m.k) && !String((_a = m.v) !== null && _a !== void 0 ? _a : '').trim().startsWith('-'); });
}
const selfWay = (ways) => {
    const rank = ({ free: 0, res: 1, slot: 2, pact: 3, alt: 4 });
    return ways.filter((w) => w.ok && w.via in rank).sort((a, b) => rank[a.via] - rank[b.via])[0];
};
export function rollActs(rules, sheet, hero) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1;
    const out = [];
    const st = (hero === null || hero === void 0 ? void 0 : hero.state) || {};
    const on = new Set((st.act || []).map((a) => a.id));
    for (const a of sheet.acts || []) {
        const def = (_c = (_b = (_a = rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a;
        if (!def || def.cost === 'auto' || def.cost === 'special')
            continue;
        const resId = a.res || ((_d = (def.pay || a.pay || []).find((p) => p === null || p === void 0 ? void 0 : p.res)) === null || _d === void 0 ? void 0 : _d.res) || a.id;
        const res = (_e = sheet.res) === null || _e === void 0 ? void 0 : _e[resId];
        const item = ((_f = a.src) === null || _f === void 0 ? void 0 : _f.kind) === 'item';
        const n = (item ? a.src.n : def.n) || def.n || ((_g = a.src) === null || _g === void 0 ? void 0 : _g.n) || a.id;
        const base = { id: a.id, n, left: res === null || res === void 0 ? void 0 : res.left, max: res === null || res === void 0 ? void 0 : res.max, item, res: res ? resId : undefined, cost: def.cost, ...(a.no ? { no: a.no } : {}) };
        if (def.hook === 'portent' && a.id === 'portent-self') {
            out.push({ ...base, kind: 'portent', when: 'к броску', now: true, nums: [...(((_h = st.dice) === null || _h === void 0 ? void 0 : _h.portent) || [])] });
            continue;
        }
        const nowMod = helpsOwnRoll(def.eff) || (!!def.spell && helpsOwnRoll(ownEff((_k = (_j = rules.spells) === null || _j === void 0 ? void 0 : _j.get) === null || _k === void 0 ? void 0 : _k.call(_j, def.spell))));
        const when = ([]).concat((_l = def.when) !== null && _l !== void 0 ? _l : []).find((w) => ROLL_WHEN.includes(w));
        const after = !!when && (def.hook === 'reroll-fail' || AFTER_ROLL.has(def.hook));
        if (!(nowMod && !when) && !after)
            continue;
        out.push({ ...base, kind: 'act', when: when ? WHEN_TEXT[when] : 'к броску', now: nowMod && !when, cmd: { t: 'use', act: a.id } });
    }
    const seen = new Set();
    for (const sp of sheet.spells || []) {
        if (seen.has(sp.id))
            continue;
        const rec = (_o = (_m = rules.spells) === null || _m === void 0 ? void 0 : _m.get) === null || _o === void 0 ? void 0 : _o.call(_m, sp.id);
        if (!rec || !helpsOwnRoll(ownEff(rec)))
            continue;
        if (((_p = rec.tgt) === null || _p === void 0 ? void 0 : _p.self) === false)
            continue;
        if (rec.time === 'reaction' && rec.when && !([]).concat(rec.when).some((w) => ROLL_WHEN.includes(w)))
            continue;
        seen.add(sp.id);
        const way = selfWay(castWays(sheet, rules, rec.id));
        const cmd = way ? { ...way.cmd, opts: { self: true } } : { t: 'cast', spell: rec.id, opts: { self: true } };
        const free = (way === null || way === void 0 ? void 0 : way.via) === 'res' ? way : undefined;
        const lack = rec.lvl && !way ? 'нет ячеек' : undefined;
        out.push({ id: 'spell:' + rec.id, n: rec.n, kind: 'spell', spell: rec.id, lvl: rec.lvl, when: 'к броску', now: true, item: false, cmd, conc: !!(((_q = rec.eff) === null || _q === void 0 ? void 0 : _q.conc) || rec.conc), on: on.has(rec.id), lack, cost: rec.time, free: free === null || free === void 0 ? void 0 : free.res, ...(sp.no && sheet.spells.every((x) => x.id !== sp.id || x.no) ? { no: sp.no } : {}) });
    }
    for (const a of st.act || []) {
        if (a.left === 'roll' || out.some((x) => x.id === a.id || x.spell === a.id))
            continue;
        const spell = a.src === 'spell' || (a.src === 'other' && a.spell) ? (_s = (_r = rules.spells) === null || _r === void 0 ? void 0 : _r.get) === null || _s === void 0 ? void 0 : _s.call(_r, a.spell || a.id) : undefined;
        const r = spell ? undefined : (_u = (_t = rules.acts) === null || _t === void 0 ? void 0 : _t.get) === null || _u === void 0 ? void 0 : _u.call(_t, a.id);
        const eff = spell ? ownEff(spell) : (_v = r === null || r === void 0 ? void 0 : r.a) === null || _v === void 0 ? void 0 : _v.eff;
        if (!helpsOwnRoll(eff))
            continue;
        const n = (spell === null || spell === void 0 ? void 0 : spell.n) || (((_w = r === null || r === void 0 ? void 0 : r.owner) === null || _w === void 0 ? void 0 : _w.kind) === 'item' ? (_z = (_y = (_x = rules.items) === null || _x === void 0 ? void 0 : _x.get) === null || _y === void 0 ? void 0 : _y.call(_x, r.owner.id)) === null || _z === void 0 ? void 0 : _z.n : (_0 = r === null || r === void 0 ? void 0 : r.a) === null || _0 === void 0 ? void 0 : _0.n) || a.id;
        out.push({ id: a.id, n, kind: spell ? 'spell' : 'act', spell: spell === null || spell === void 0 ? void 0 : spell.id, when: 'к броску', now: true, item: ((_1 = r === null || r === void 0 ? void 0 : r.owner) === null || _1 === void 0 ? void 0 : _1.kind) === 'item', on: true });
    }
    return out;
}
export const REST_WHEN = /^rest-(long|short)$/;
export function tryActs(sh, rules) {
    var _a, _b, _c, _d;
    const out = [];
    for (const a of sh.acts || []) {
        const def = (_c = (_b = (_a = rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a;
        if (!def || def.cost === 'auto' || def.cost === 'special')
            continue;
        if (([]).concat((_d = def.when) !== null && _d !== void 0 ? _d : []).some((w) => REST_WHEN.test(w)))
            continue;
        if (!def.eff && !def.spell)
            continue;
        if (def.hook === 'reroll-fail' || AFTER_ROLL.has(def.hook))
            continue;
        out.push({ a, def });
    }
    return out;
}
export function rollOffers(sh, rules, hero) {
    return { acts: tryActs(sh, rules), spells: rollActs(rules, sh, hero).filter((a) => a.kind === 'spell') };
}
