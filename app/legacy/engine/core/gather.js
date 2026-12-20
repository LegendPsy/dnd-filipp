// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/gather.js
import { castOf } from '../format/hero.js';
import { rollKeys } from './rolls.js';
import { PACT_RES } from './derive.js';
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
export function castWays(sh, rules, id) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s;
    const rec = rules.spells.get(id);
    if (!rec)
        return [];
    const out = [];
    const mine = (sh.spells || []).filter((s) => s.id === id);
    const classOwn = (s) => s.how !== 'innate' || !!s.slots;
    const pactOwn = (s) => { var _a, _b; return classOwn(s) && ((_b = castOf(rules, s.cls, (_a = sh.subs) === null || _a === void 0 ? void 0 : _a[s.cls])) === null || _b === void 0 ? void 0 : _b.slots) === 'pact'; };
    if (rec.lvl === 0) {
        if (mine.length)
            out.push({ via: 'free', n: 'заговор, без ячейки', cmd: { t: 'cast', spell: id, via: 'free' }, ok: true });
    }
    else {
        const have = (sh.slots || []).filter((y) => y.lvl >= rec.lvl && y.max > 0);
        if (mine.some((s) => classOwn(s) && !pactOwn(s)) || (mine.some(pactOwn) && have.length)) {
            const lvls = have.filter((y) => y.left > 0).map((y) => y.lvl);
            out.push({
                via: 'slot', n: 'ячейкой', lvl: rec.lvl, lvls, left: have.reduce((n, y) => n + y.left, 0), max: have.reduce((n, y) => n + y.max, 0),
                cmd: { t: 'cast', spell: id, via: 'slot', slot: (_a = lvls[0]) !== null && _a !== void 0 ? _a : rec.lvl }, ok: lvls.length > 0,
            });
        }
        if (mine.some(pactOwn) && sh.pact) {
            out.push({ via: 'pact', n: 'ячейкой договора', lvl: sh.pact.lvl, left: sh.pact.left, max: (_b = sh.pact.max) !== null && _b !== void 0 ? _b : sh.pact.n, res: PACT_RES,
                cmd: { t: 'cast', spell: id, via: 'pact' }, ok: sh.pact.left > 0 && sh.pact.lvl >= rec.lvl });
        }
        const free = mine.find((s) => s.how === 'innate' && !s.res);
        if (free)
            out.push({ via: 'free', n: 'без ячейки', from: fromName(sh, free), lvl: (_c = free.slot) !== null && _c !== void 0 ? _c : rec.lvl, cmd: { t: 'cast', spell: id, via: 'free' }, ok: true });
        for (const s of mine.filter((x) => x.res)) {
            const r = (_d = sh.res) === null || _d === void 0 ? void 0 : _d[s.res];
            if (!r || out.some((w) => w.via === 'res' && w.res === s.res))
                continue;
            out.push({ via: 'res', n: 'бесплатный раз', from: fromName(sh, s), res: s.res, left: r.left, max: r.max, lvl: (_e = s.slot) !== null && _e !== void 0 ? _e : rec.lvl,
                cmd: { t: 'cast', spell: id, via: 'res', res: s.res }, ok: r.left > 0 });
        }
        const alt = mine.find((s) => s.payAlt);
        if (alt) {
            const at = Math.max(0, ...alt.payAlt.map((p) => { var _a; return (_a = p.at) !== null && _a !== void 0 ? _a : 0; }));
            const p = alt.payAlt[0] || {};
            const r = p.res ? (_f = sh.res) === null || _f === void 0 ? void 0 : _f[p.res] : null;
            const price = typeof p.n === 'number' ? p.n : p.n === 'slot' ? rec.lvl : undefined;
            out.push({ via: 'alt', n: (r === null || r === void 0 ? void 0 : r.n) ? `за ${String(r.n).toLowerCase()}` : 'другой ценой', from: fromName(sh, alt), res: p.res, price, at: at || undefined,
                left: r === null || r === void 0 ? void 0 : r.left, max: r === null || r === void 0 ? void 0 : r.max, cmd: { t: 'cast', spell: id, via: 'alt' }, ok: ((_h = (_g = sh.levels) === null || _g === void 0 ? void 0 : _g[alt.cls]) !== null && _h !== void 0 ? _h : 0) >= at && (!r || r.left >= (price !== null && price !== void 0 ? price : 1)) });
        }
    }
    if (rec.ritual) {
        const byCls = mine.some((s) => { var _a, _b, _c; return classOwn(s) && (((_b = castOf(rules, s.cls, (_a = sh.subs) === null || _a === void 0 ? void 0 : _a[s.cls])) === null || _b === void 0 ? void 0 : _b.ritual) || s.ritual || (((_c = sh.flags) === null || _c === void 0 ? void 0 : _c.ritualBook) && s.cls)); });
        const bookCls = !mine.length && rec.lvl > 0 ? (sh.spellcasting || []).find((x) => { var _a, _b; return (_b = (_a = sh.book) === null || _a === void 0 ? void 0 : _a[x.cls]) === null || _b === void 0 ? void 0 : _b.includes(id); }) : null;
        const byBook = !!bookCls && (((_k = castOf(rules, bookCls.cls, (_j = sh.subs) === null || _j === void 0 ? void 0 : _j[bookCls.cls])) === null || _k === void 0 ? void 0 : _k.ritual) === 'book' || !!((_l = sh.flags) === null || _l === void 0 ? void 0 : _l.ritualBook));
        if (byCls || byBook)
            out.push({ via: 'ritual', n: byBook ? 'ритуалом из книги' : 'ритуалом', cmd: { t: 'cast', spell: id, via: 'ritual' }, ok: true });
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
const ROLL_MOD = /^(adv|dis|noadv)\.|^roll\.min\.|^(save|check|skill)\.|^init$/;
const NOT_ROLL = /^(save|check|skill)\.(prof|exp|or|half|fail)/;
export function keyFits(k, q, keys) {
    var _a;
    if (typeof k !== 'string' || !ROLL_MOD.test(k) || NOT_ROLL.test(k))
        return false;
    let m = /^(?:adv|dis|noadv)\.(.+)$/.exec(k);
    if (m)
        return keys.includes(m[1]);
    m = /^roll\.min\.(.+)$/.exec(k);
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
const AFTER_HOOKS = new Set(['reroll-fail', 'add-to-roll', 'lucky', 'roll-pass', 'roll-twenty', 'portent']);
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
        const now = effFits(def.eff, q, keys);
        const after = AFTER_HOOKS.has(def.hook) && (whens.length === 0 || whens.some((w) => (WHEN_KINDS[w] || []).includes(q.kind)));
        if (a.id === 'portent-roll')
            continue;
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
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    const def = (_c = (_b = (_a = rules === null || rules === void 0 ? void 0 : rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id)) === null || _c === void 0 ? void 0 : _c.a;
    const list = a.pay || (def === null || def === void 0 ? void 0 : def.pay) || [];
    const res = (sh === null || sh === void 0 ? void 0 : sh.res) || {};
    const out = [];
    const num = (v, d) => (v === undefined ? d : typeof v === 'number' ? v : null);
    if (a.res && res[a.res] && !list.some((p) => { var _a; return ([]).concat((_a = p === null || p === void 0 ? void 0 : p.res) !== null && _a !== void 0 ? _a : []).includes(a.res); }))
        out.push({ k: 'use', id: a.res, r: res[a.res] });
    for (const p of list) {
        if (!p)
            continue;
        if (p.res) {
            const id = (_d = ([].concat(p.res)).find((x) => res[x])) !== null && _d !== void 0 ? _d : [].concat(p.res)[0];
            out.push({ k: 'res', id, r: (_e = res[id]) !== null && _e !== void 0 ? _e : null, n: num(p.n, 1) });
        }
        else if (p.slot !== undefined) {
            const min = p.slot === 'any' ? 1 : Number(p.slot) || 1;
            out.push({ k: 'slot', min, ok: ((sh === null || sh === void 0 ? void 0 : sh.slots) || []).some((s) => s.lvl >= min && s.left > 0) });
        }
        else if (p.hd !== undefined)
            out.push({ k: 'hd', n: Number(p.hd) || 1 });
        else if (p.charges !== undefined)
            out.push({ k: 'charges', n: num(p.charges, 1), left: a.item ? (_h = (_g = (_f = sh === null || sh === void 0 ? void 0 : sh.charges) === null || _f === void 0 ? void 0 : _f[a.item]) === null || _g === void 0 ? void 0 : _g.left) !== null && _h !== void 0 ? _h : null : null });
        else if (p.hp !== undefined)
            out.push({ k: 'hp' });
        else if (p.item !== undefined)
            out.push({ k: 'item', n: (_j = num(p.item, 1)) !== null && _j !== void 0 ? _j : 1 });
    }
    return out;
}
