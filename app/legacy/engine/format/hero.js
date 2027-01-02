// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/format/hero.js
import * as D from './dict.js';
import { evaluate } from './formula.js';
import { Report, isObj, isInt, shape, checkModList, rowsOf } from './check.js';
import { gmBad, gmKey, gmTook } from './gm.js';
import { offered, stopsTaken, tableOf, wasOnList } from './allow.js';
export function classSlots(kind, k) {
    if (kind === 'full')
        return D.FULL_SLOTS[k - 1] || [];
    if (kind === 'half')
        return k >= 2 ? D.FULL_SLOTS[Math.ceil(k / 2) - 1] : [];
    if (kind === 'half-up')
        return k >= 1 ? D.FULL_SLOTS[Math.ceil(k / 2) - 1] : [];
    if (kind === 'third')
        return k >= 3 ? D.FULL_SLOTS[Math.ceil(k / 3) - 1] : [];
    return [];
}
export function castOf(rules, cls, sub) {
    var _a, _b;
    return ((_a = rules.classes.get(cls)) === null || _a === void 0 ? void 0 : _a.cast) || (sub ? (_b = rules.subclasses.get(sub)) === null || _b === void 0 ? void 0 : _b.cast : undefined);
}
export function maxSpellLvl(cast, cls, k) {
    var _a, _b, _c;
    if (!cast)
        return 0;
    if (cast.from && k < cast.from)
        return 0;
    if (cast.slots === 'pact')
        return (_c = (_b = (_a = cls === null || cls === void 0 ? void 0 : cls.cols) === null || _a === void 0 ? void 0 : _a.slot_lvl) === null || _b === void 0 ? void 0 : _b[k - 1]) !== null && _c !== void 0 ? _c : 0;
    return classSlots(cast.slots, k).length;
}
export function spellSlots(rules, levels, subs = {}) {
    const casters = Object.entries(levels)
        .map(([id, k]) => ({ cast: castOf(rules, id, subs[id]), k }))
        .filter((x) => x.cast && x.cast.slots !== 'pact' && x.cast.slots !== 'none' && classSlots(x.cast.slots, x.k).length);
    if (!casters.length)
        return [];
    if (casters.length === 1)
        return [...classSlots(casters[0].cast.slots, casters[0].k)];
    let cl = 0;
    for (const { cast, k } of casters) {
        cl += cast.slots === 'full' ? k : cast.slots === 'half' ? Math.floor(k / 2) : cast.slots === 'half-up' ? Math.ceil(k / 2) : Math.floor(k / 3);
    }
    return [...(D.FULL_SLOTS[Math.min(cl, 20) - 1] || [])];
}
export function slotTop(rules, d, levels, subs, k) {
    var _a, _b, _c;
    if (((_b = (_a = rules.choices.get(d.id)) === null || _a === void 0 ? void 0 : _a.owner) === null || _b === void 0 ? void 0 : _b.kind) === 'feat')
        return topSlot(rules, levels, subs);
    const cls = d.cls || '';
    return maxSpellLvl(castOf(rules, cls, subs[cls]), rules.classes.get(cls), (_c = k !== null && k !== void 0 ? k : levels[cls]) !== null && _c !== void 0 ? _c : 0);
}
function topSlot(rules, levels, subs) {
    const pact = Object.entries(levels).filter(([id]) => { var _a; return ((_a = castOf(rules, id, subs[id])) === null || _a === void 0 ? void 0 : _a.slots) === 'pact'; }).map(([id, n]) => maxSpellLvl(castOf(rules, id, subs[id]), rules.classes.get(id), n));
    return Math.max(spellSlots(rules, levels, subs).length, ...pact);
}
export function ownLists(rules, levels, subs, lists) {
    const own = Object.entries(levels).filter(([id, n]) => { var _a; return n >= (((_a = castOf(rules, id, subs[id])) === null || _a === void 0 ? void 0 : _a.from) || 1); }).map(([id]) => { var _a; return (_a = castOf(rules, id, subs[id])) === null || _a === void 0 ? void 0 : _a.list; });
    return lists.filter((l) => own.includes(l));
}
function mainCaster(rules, levels, subs) {
    var _a;
    return (_a = Object.entries(levels).filter(([id, k]) => { const c = castOf(rules, id, subs[id]); return c && k >= (c.from || 1); })
        .map(([id, k]) => ({ id, k, top: maxSpellLvl(castOf(rules, id, subs[id]), rules.classes.get(id), k) }))
        .sort((a, b) => b.top - a.top || b.k - a.k)[0]) === null || _a === void 0 ? void 0 : _a.id;
}
export function asiFrom(asi, rules, w) {
    var _a, _b, _c, _d, _e, _f, _g;
    const hit = (_a = Object.entries(asi.like || {}).find(([id]) => w.feats.includes(id))) === null || _a === void 0 ? void 0 : _a[1];
    if (!hit)
        return asi.from;
    const ch = (_b = /^\$([a-z0-9-]+)\.ab$/.exec(String(hit))) === null || _b === void 0 ? void 0 : _b[1];
    const ab = ch ? (_g = (_f = (_e = (_d = (_c = rules.choices.get(ch)) === null || _c === void 0 ? void 0 : _c.c.from) === null || _d === void 0 ? void 0 : _d.opts) === null || _e === void 0 ? void 0 : _e.find((o) => { var _a; return o.id === ((_a = w.picked.get(ch)) === null || _a === void 0 ? void 0 : _a[0]); })) === null || _f === void 0 ? void 0 : _f.data) === null || _g === void 0 ? void 0 : _g.ab : hit;
    return ab ? [ab] : asi.from;
}
export function bookOf(w, cls, state) {
    var _a, _b;
    const out = new Set();
    for (const o of w.owned) {
        if (o.cls !== cls)
            continue;
        for (const ch of o.f.choose || [])
            if (ch.how === 'book')
                for (const id of w.picked.get(ch.id) || [])
                    out.add(id);
        for (const g of o.f.spells || [])
            if (g.how === 'book' && !(g.at && ((_a = w.levels[cls]) !== null && _a !== void 0 ? _a : 0) < g.at))
                out.add(g.id);
    }
    for (const id of ((_b = state === null || state === void 0 ? void 0 : state.book) === null || _b === void 0 ? void 0 : _b[cls]) || [])
        out.add(id);
    return [...out];
}
export function tomesOf(w) {
    var _a;
    const out = {};
    const all = Object.values(w.levels).reduce((a, x) => a + x, 0);
    for (const o of w.owned) {
        const t = o.f.copies;
        if (!t)
            continue;
        const lvl = t.by === 'lvl' ? all : (_a = w.levels[t.key]) !== null && _a !== void 0 ? _a : 0;
        out[t.key] = {
            max: Math.min(9, Math.floor((lvl + 1) / 2)), lists: t.lists, f: o.f, ...(t.ab ? { ab: t.ab } : {}),
            base: (o.f.choose || []).flatMap((ch) => { var _a; return (((_a = ch.from) === null || _a === void 0 ? void 0 : _a.spells) ? w.picked.get(ch.id) || [] : []); }),
        };
    }
    return out;
}
export function classAdds(owned, list) {
    const out = new Set();
    for (const o of owned)
        for (const g of o.f.spells || [])
            if (g.how === 'list' && (!g.cls || g.cls === list))
                out.add(g.id);
    return out;
}
const TAKEN = new WeakMap();
function takenSpells(rules) {
    var _a;
    let out = TAKEN.get(rules);
    if (!out) {
        out = new Set();
        for (const i of rules.items.values())
            if (i.holds && ((_a = i.acts) === null || _a === void 0 ? void 0 : _a.some((a) => a.hook === 'book-take')))
                for (const id of i.holds)
                    out.add(id);
        TAKEN.set(rules, out);
    }
    return out;
}
export const raceLangs = (race, sub) => [...new Set([...((race === null || race === void 0 ? void 0 : race.langs) || []), ...((sub === null || sub === void 0 ? void 0 : sub.langs) || [])])].filter((l) => { var _a; return !((_a = sub === null || sub === void 0 ? void 0 : sub.langsNot) === null || _a === void 0 ? void 0 : _a.includes(l)); });
const PREP_TOP = { score: 30, more: 3 };
export function prepLimit(rules, w, cid) {
    var _a;
    try {
        return evaluate((_a = castOf(rules, cid, w.subs[cid])) === null || _a === void 0 ? void 0 : _a.prep, (name) => name === 'clvl' ? w.levels[cid] : name.startsWith('mod.') ? Math.floor((PREP_TOP.score - 10) / 2) : name === 'lvl' ? w.lvl : undefined) + PREP_TOP.more;
    }
    catch (_b) {
        return null;
    }
}
export function alwaysPrepared(w, cls) {
    const out = w.main === cls ? (w.gifts || []).map((g) => g.id) : [];
    for (const o of w.owned) {
        if (o.cls !== cls)
            continue;
        for (const g of o.f.spells || [])
            if (g.how === 'prepared')
                out.push(g.id);
        for (const ch of o.f.choose || [])
            if (ch.how === 'prepared')
                out.push(...(w.picked.get(ch.id) || []));
    }
    return out;
}
export function walkHero(hero, rulesIn, r) {
    var _a, _b;
    const rules = tableOf(rulesIn, hero);
    const key = walkKey(hero);
    if (key === null)
        return walkRaw(hero, rules, r);
    let keep = walks.get(rules);
    if (!keep)
        walks.set(rules, (keep = new Map()));
    let hit = keep.get(key);
    if (hit) {
        keep.delete(key);
        keep.set(key, hit);
    }
    else {
        const adds = [];
        const softs = [];
        const note = {
            add: (path, msg) => void adds.push([path, msg]),
            soft: (path, msg) => void softs.push([path, msg]),
        };
        let w;
        try {
            w = walkRaw(hero, rules, note);
        }
        catch (err) {
            for (const [path, msg] of adds)
                r.add(path, msg);
            throw err;
        }
        if (!plainWalk(w)) {
            for (const [path, msg] of adds)
                r.add(path, msg);
            for (const [path, msg] of softs)
                (_a = r.soft) === null || _a === void 0 ? void 0 : _a.call(r, path, msg);
            return w;
        }
        hit = { w, adds, softs };
        keep.set(key, hit);
        if (keep.size > WALKS_KEEP)
            keep.delete((keep.keys().next().value));
    }
    for (const [path, msg] of hit.adds)
        r.add(path, msg);
    for (const [path, msg] of hit.softs)
        (_b = r.soft) === null || _b === void 0 ? void 0 : _b.call(r, path, msg);
    return copyWalk(hit.w);
}
const WALKS_KEEP = 32;
const walks = new WeakMap();
function walkKey(hero) {
    var _a, _b;
    try {
        return keyPart(hero.build) + keyPart(hero.house) + keyPart(hero.books) + keyPart((_a = hero.state) === null || _a === void 0 ? void 0 : _a.book) + keyPart((_b = hero.state) === null || _b === void 0 ? void 0 : _b.pick);
    }
    catch (_c) {
        return null;
    }
}
function keyPart(v) {
    switch (typeof v) {
        case 'string': return 's' + v.length + ':' + v;
        case 'number': return Number.isFinite(v) && (v !== 0 || 1 / v > 0) ? 'n' + v + ';' : 'N' + (v === 0 ? '-0' : v) + ';';
        case 'boolean': return v ? 't' : 'f';
        case 'undefined': return 'u';
        case 'object': {
            if (v === null)
                return 'z';
            if (Array.isArray(v)) {
                let s = '[';
                for (let i = 0; i < v.length; i++)
                    s += i in v ? keyPart(v[i]) : 'h';
                return s + ']';
            }
            const proto = Object.getPrototypeOf(v);
            if (proto !== Object.prototype && proto !== null)
                throw NOT_PLAIN;
            let s = '{';
            for (const k of Object.keys(v))
                s += k.length + ':' + k + keyPart(v[k]);
            return s + '}';
        }
        default: throw NOT_PLAIN;
    }
}
const NOT_PLAIN = new Error('сборка героя не из простых записей');
function plainWalk(w) {
    const plain = (x) => x === null || (typeof x !== 'object' && typeof x !== 'function');
    for (const list of w.picked.values())
        if (!list.every(plain))
            return false;
    for (const m of w.gswap.values())
        for (const x of m.values())
            if (!plain(x))
                return false;
    return true;
}
function copyWalk(w) {
    return {
        scores: { ...w.scores },
        levels: { ...w.levels },
        subs: { ...w.subs },
        owned: w.owned.map((o) => ({ ...o })),
        picked: new Map([...w.picked].map(([k, v]) => [k, [...v]])),
        feats: [...w.feats],
        plan: w.plan.map((q) => q.map((d) => ({ ...d }))),
        gswap: new Map([...w.gswap].map(([k, v]) => [k, new Map(v)])),
        lvl: w.lvl,
        dups: { ...w.dups },
        lost: [...w.lost],
        unfit: [...w.unfit],
        main: w.main,
        gifts: [...w.gifts],
    };
}
const TEACHES = new WeakMap();
function teaches(f) {
    let out = TEACHES.get(f);
    if (!out) {
        out = [];
        for (const m of f.mods || []) {
            const x = m.if ? null : /^(?:skill\.prof\.([a-z]+)|prof\.tool\.([a-z-]+))$/.exec(m.k);
            if (!x)
                continue;
            const kind = x[1] ? 'skill' : 'tool', id = x[1] || x[2];
            out.push({ kind, id, other: (f.choose || []).some((c) => c.have === `${kind}.${id}`) });
        }
        TEACHES.set(f, out);
    }
    return out;
}
const onlyFirst = (f) => { var _a; return !!((_a = f.choose) === null || _a === void 0 ? void 0 : _a.length) && f.choose.every((c) => c.multi === 0) && !['mods', 'acts', 'spells', 'res', 'hook', 'modes', 'rest'].some((k) => f[k]); };
function walkRaw(hero, rules, r) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    const b = hero.build || {};
    const opt = (o) => D.optOn(hero.house, o);
    const useRec = (path, rec, inherit) => {
        const no = rec && stopsTaken(hero, rules, rec, inherit);
        if (!no)
            return;
        if ('book' in no)
            r.add(path, `«${rec.id}» из книги «${no.book}», а она выключена (hero.books)`);
        if (rec.opt && !opt(rec.opt))
            r.add(path, `«${rec.id}» — необязательное правило «${rec.opt}», а мастер его не включил (house.opt)`);
    };
    const rests = (id) => { var _a; return !!((_a = rules.table) === null || _a === void 0 ? void 0 : _a.asked(id)); };
    const spare = (at, picks, used, say) => {
        const left = Object.keys(picks).filter((k) => !used.has(k));
        if (left.some(rests))
            asleep = true;
        for (const k of left)
            if (!rests(k) && !(asleep && Object.hasOwn(D.DUP_CHOICES, k)))
                r.add(`${at}.${k}`, say);
    };
    let asleep = false;
    const scores = {};
    for (const a of D.ABILITIES)
        scores[a] = isInt((_a = b.base) === null || _a === void 0 ? void 0 : _a[a]) ? b.base[a] : 10;
    const levels = {};
    const subs = {};
    const owned = [];
    const picked = new Map();
    const feats = [];
    const plan = [];
    const skillSrc = [];
    const toolSrc = [];
    const instead = new Set();
    const said = new Map();
    const gave = (key) => { var _a, _b; return ((_b = (_a = said.get(key)) === null || _a === void 0 ? void 0 : _a.v) !== null && _b !== void 0 ? _b : 0) > 0; };
    const took = (key, src) => gmTook(said.get(key), src);
    const gswap = new Map();
    let charLvl = 0;
    const swapGrant = (p, sw, cls, k) => {
        const o = owned.find((x) => x.id === sw.c && (x.kind === 'class' || x.kind === 'subclass' || (x.kind === 'option' && (x.f.spells || []).some((g) => g.swap))));
        if (!o)
            return false;
        const gs = (o.f.spells || []).filter((g) => g.swap);
        if (!gs.length) {
            r.add(p, `заклинания умения «${sw.c}» не заменяют`);
            return true;
        }
        if (o.cls !== cls)
            r.add(p, `«${sw.c}» меняют только при новом уровне класса «${o.cls}»`);
        const map = gswap.get(sw.c) || new Map();
        const now = (id) => { var _a; return (_a = map.get(id)) !== null && _a !== void 0 ? _a : id; };
        const g = gs.find((x) => { var _a; return ((_a = x.at) !== null && _a !== void 0 ? _a : 1) <= k && now(x.id) === sw.out; });
        if (!g) {
            r.add(p, `«${sw.out}» умение «${sw.c}» сейчас не даёт — менять нечего`);
            return true;
        }
        const out = rules.spells.get(sw.out);
        const s = rules.spells.get(sw.in);
        if (!s)
            r.add(p, `заклинания «${sw.in}» нет`);
        else {
            useRec(p, s);
            if (g.swap.with)
                validPick(p, { id: sw.c, n: 1, from: { spells: { lists: g.swap.lists, lvl: 'slot' } }, cls, k }, sw.in);
            else if (out && s.lvl !== out.lvl)
                r.add(p, `«${sw.in}» ${s.lvl} круга, а менять можно только на ${out.lvl} круг`);
            if (g.swap.schools && !g.swap.schools.includes(s.school))
                r.add(p, `«${sw.in}» не той школы (можно: ${g.swap.schools.join(', ')})`);
            const lists = g.swap.lists;
            if (lists && !wasOnList(hero, rules, s, lists))
                r.add(p, `«${sw.in}» нет в списках ${lists.join(', ')}`);
            if (gs.some((x) => { var _a; return ((_a = x.at) !== null && _a !== void 0 ? _a : 1) <= k && now(x.id) === sw.in; }))
                r.add(p, `«${sw.in}» это умение уже даёт`);
        }
        map.set(g.id, sw.in);
        gswap.set(sw.c, map);
        return true;
    };
    const race = rules.races.get(b.race);
    const sub = (_b = race === null || race === void 0 ? void 0 : race.subs) === null || _b === void 0 ? void 0 : _b.find((s) => s.id === b.sub);
    const vars = (cls, k, lvl) => {
        const c = cls ? rules.classes.get(cls) : null;
        return (name) => {
            var _a, _b, _c;
            if (name === 'clvl')
                return k;
            if (name === 'lvl')
                return lvl;
            if (name === 'pb')
                return D.PROF_BONUS[Math.max(1, lvl) - 1];
            const m = /^(mod|score|col|lvl)\.(.+)$/.exec(name);
            if (!m)
                return undefined;
            if (m[1] === 'score')
                return scores[m[2]];
            if (m[1] === 'mod')
                return Math.floor((scores[m[2]] - 10) / 2);
            if (m[1] === 'lvl')
                return (_a = levels[m[2]]) !== null && _a !== void 0 ? _a : 0;
            return (_c = (_b = c === null || c === void 0 ? void 0 : c.cols) === null || _b === void 0 ? void 0 : _b[m[2]]) === null || _c === void 0 ? void 0 : _c[k - 1];
        };
    };
    const safeEval = (f, v) => {
        try {
            return evaluate(f, v);
        }
        catch (_a) {
            return null;
        }
    };
    const dayPick = (id) => {
        var _a, _b, _c, _d;
        const v = (_b = (_a = hero.state) === null || _a === void 0 ? void 0 : _a.pick) === null || _b === void 0 ? void 0 : _b[id];
        if (v === undefined)
            return undefined;
        const ways = [].concat((_d = (_c = rules.choices.get(id)) === null || _c === void 0 ? void 0 : _c.c.swap) !== null && _d !== void 0 ? _d : []);
        return ways.includes(('long')) || ways.includes(('act')) ? v : undefined;
    };
    const dayMax = (d) => {
        const lv = {};
        const own = {};
        for (const e of Array.isArray(b.lv) ? b.lv : [])
            if (e === null || e === void 0 ? void 0 : e.cls) {
                lv[e.cls] = (lv[e.cls] || 0) + 1;
                if (e.sub)
                    own[e.cls] = e.sub;
            }
        return slotTop(rules, d, lv, own);
    };
    const laterBook = () => (Array.isArray(b.lv) ? b.lv : []).flatMap((e) => Object.entries(isObj(e === null || e === void 0 ? void 0 : e.picks) ? e.picks : {}).flatMap(([id, v]) => { var _a; return (((_a = rules.choices.get(id)) === null || _a === void 0 ? void 0 : _a.c.how) === 'book' ? [].concat((v)) : []); }));
    const already = (have, f) => {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j;
        if (gave(have))
            return true;
        const [kind, what] = have.split('.');
        const others = owned.filter((o) => o.f !== f);
        const mod = (k) => others.some((o) => (o.f.mods || []).some((m) => m.k === k && !m.if) && !took(have, `${o.kind}:${o.f.id}`));
        const chose = (from) => [...picked].some(([id, l]) => { var _a, _b; return l.includes(what) && (((_b = (_a = rules.choices.get(id)) === null || _a === void 0 ? void 0 : _a.c.from) === null || _b === void 0 ? void 0 : _b[from]) || (from === 'skills' && id.endsWith('-skills'))) && !took(have, `pick:${id}`); });
        const bgSrc = `bg:${b.bg}`;
        if (kind === 'skill')
            return skillSrc.some(([x, src]) => x === what && !took(have, src)) || mod(`skill.prof.${what}`) || mod(`skill.up.${what}`);
        if (kind === 'tool')
            return mod(`prof.tool.${what}`) || chose('tools') || (!!((_b = (_a = rules.backgrounds.get(b.bg)) === null || _a === void 0 ? void 0 : _a.tools) === null || _b === void 0 ? void 0 : _b.includes(what)) && !took(have, bgSrc)) || classTools().some(([x, src]) => x === what && !took(have, src));
        if (kind === 'lang')
            return mod(`lang.${what}`) || chose('langs') || (raceLangs(race, sub).includes(what) && !took(have, `race:${b.race}`)) || (!!((_e = (_d = (_c = rules.backgrounds.get(b.bg)) === null || _c === void 0 ? void 0 : _c.langs) === null || _d === void 0 ? void 0 : _d.includes) === null || _e === void 0 ? void 0 : _e.call(_d, what)) && !took(have, bgSrc));
        if (kind === 'save') {
            const one = (_g = (_f = b.lv) === null || _f === void 0 ? void 0 : _f[0]) === null || _g === void 0 ? void 0 : _g.cls;
            return (!!((_j = (_h = rules.classes.get(one)) === null || _h === void 0 ? void 0 : _h.saves) === null || _j === void 0 ? void 0 : _j.includes(what)) && !took(have, `cls:${one}`)) || mod(`save.prof.${what}`)
                || others.some((o) => (o.f.mods || []).some((m) => { var _a, _b; const x = (_a = /^save\.prof\.\$(.+)$/.exec(m.k)) === null || _a === void 0 ? void 0 : _a[1]; return x && !!((_b = picked.get(x)) === null || _b === void 0 ? void 0 : _b.includes(what)); }) && !took(have, `${o.kind}:${o.f.id}`));
        }
        return [...picked.values()].some((l) => l.includes(what)) || others.some((o) => (o.f.spells || []).some((g) => g.id === what && g.how !== 'list' && g.how !== 'book'));
    };
    const classTools = () => Object.keys(levels).flatMap((id) => {
        var _a, _b, _c, _d, _e;
        const c = rules.classes.get(id);
        return ((id === ((_b = (_a = b.lv) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.cls) ? (_c = c === null || c === void 0 ? void 0 : c.prof) === null || _c === void 0 ? void 0 : _c.tools : (_e = (_d = c === null || c === void 0 ? void 0 : c.multi) === null || _d === void 0 ? void 0 : _d.prof) === null || _e === void 0 ? void 0 : _e.tools) || []).map((x) => ([x, `cls:${id}`]));
    });
    const dueCount = (c, k, k0, appears, cls, f = null) => {
        var _a, _b, _c, _d, _e, _f;
        if (c.opt && !opt(c.opt))
            return 0;
        if ((f === null || f === void 0 ? void 0 : f.off) === 'all' || ((f === null || f === void 0 ? void 0 : f.opt) && !opt(f.opt)))
            return 0;
        if (c.have && k === k0) {
            if (!already(c.have, f))
                return 0;
            instead.add(f);
        }
        if (k < k0)
            return 0;
        if (c.each)
            return appears ? 1 : 0;
        if (isObj(c.count))
            return (_a = c.count[k]) !== null && _a !== void 0 ? _a : 0;
        if (c.total !== undefined) {
            const now = (_b = safeEval(c.total, vars(cls, k, charLvl))) !== null && _b !== void 0 ? _b : 0;
            const before = k > k0 ? (_c = safeEval(c.total, vars(cls, k - 1, Math.max(1, charLvl - 1)))) !== null && _c !== void 0 ? _c : 0 : 0;
            return Math.max(0, now - before);
        }
        if (c.multi !== undefined && cls && ((_e = (_d = b.lv) === null || _d === void 0 ? void 0 : _d[0]) === null || _e === void 0 ? void 0 : _e.cls) !== cls)
            return k === k0 ? c.multi : 0;
        return k === k0 ? (_f = c.count) !== null && _f !== void 0 ? _f : 1 : 0;
    };
    const ofBg = (id) => { var _a; return b.bg === id || (((_a = rules.backgrounds.get(id)) === null || _a === void 0 ? void 0 : _a.feats) || []).some((f) => owned.some((o) => o.kind === 'option' && o.id === f.id)); };
    const gift = {};
    for (const g of Array.isArray(b.gain) ? b.gain : [])
        if ((g === null || g === void 0 ? void 0 : g.kind) === 'ab' && isInt(g.n))
            gift[g.id] = (gift[g.id] || 0) + g.n;
    const gifted = new Set((Array.isArray(b.gain) ? b.gain : []).filter((g) => (g === null || g === void 0 ? void 0 : g.kind) === 'feat').map((g) => g.id));
    const enough = (need) => Object.entries(need).every(([a, v]) => scores[a] + (gift[a] || 0) >= v);
    const meets = (p, self) => {
        var _a, _b;
        if (!p)
            return true;
        if (p.score && !enough(p.score))
            return false;
        if (p.any && !p.any.some(enough))
            return false;
        if (p.race && ![b.race, ...(((_a = rules.races.get(b.race)) === null || _a === void 0 ? void 0 : _a.kin) || [])].some((r) => p.race.includes(r)))
            return false;
        if (p.sub && !p.sub.includes(b.sub))
            return false;
        if (p.size && !p.size.includes((_b = rules.races.get(b.race)) === null || _b === void 0 ? void 0 : _b.size))
            return false;
        if (p.bg && !p.bg.some(ofBg))
            return false;
        if (p.cls && !p.cls.some((c) => levels[c] > 0))
            return false;
        if (p.lvl && Math.max(1, charLvl) < p.lvl)
            return false;
        if (p.has && !p.has.some((id) => feats.includes(id) || gifted.has(id) || owned.some((o) => o.id === id)))
            return false;
        if (p.cast && !(p.cast === 'class' ? classCasts() : canCast(self)))
            return false;
        if (p.prof && !hasProf(p.prof))
            return false;
        if (p.spell && !p.spell.some((id) => knowsSpell(id)))
            return false;
        if (p.or && !p.or.some((x) => meets(x, self)))
            return false;
        if (p.not && meets(p.not))
            return false;
        return true;
    };
    let preLater = null;
    const checkPre = (path, f) => {
        var _a, _b;
        if (f.solo && feats.some((id) => { var _a; return id !== f.id && ((_a = rules.feats.get(id)) === null || _a === void 0 ? void 0 : _a.solo) === f.solo; }))
            r.add(path, `черта «${f.id}»: похожая у героя уже есть, вторую взять нельзя`);
        if (preLater)
            preLater.push([path, f]);
        else if (!meets(f.pre, f.id)) {
            const words = `черта «${f.id}»: не выполнено требование`;
            if ((_a = rules.table) === null || _a === void 0 ? void 0 : _a.pres(f.id).some((p) => meets(p, f.id)))
                (_b = r.soft) === null || _b === void 0 ? void 0 : _b.call(r, path, words);
            else
                r.add(path, words);
        }
    };
    const flushPre = () => {
        const list = preLater || [];
        preLater = null;
        for (const [path, f, no] of list) {
            if (!no)
                checkPre(path, f);
            else if (!meets(f.pre))
                no();
        }
    };
    const knowsSpell = (id) => [...picked.values()].some((l) => l.includes(id)) ||
        owned.some((o) => (o.f.spells || []).some((g) => g.id === id && g.how !== 'list' && g.how !== 'book'));
    const classCasts = () => Object.entries(levels).some(([id, k]) => {
        const cast = castOf(rules, id, subs[id]);
        return cast && k >= (cast.from || 1);
    });
    const canCast = (self) => classCasts() || owned.some((o) => { var _a; return o.id !== self && ((_a = o.f.spells) === null || _a === void 0 ? void 0 : _a.length); });
    const hasProf = (p) => {
        var _a, _b, _c, _d, _e, _f;
        if (gave(p))
            return true;
        const [kind, what] = p.split('.');
        const first = (_c = (_b = (_a = hero.build) === null || _a === void 0 ? void 0 : _a.lv) === null || _b === void 0 ? void 0 : _b[0]) === null || _c === void 0 ? void 0 : _c.cls;
        for (const id of Object.keys(levels)) {
            const c = rules.classes.get(id);
            const list = id === first ? (_d = c === null || c === void 0 ? void 0 : c.prof) === null || _d === void 0 ? void 0 : _d[kind === 'armor' ? 'armor' : kind === 'weapon' ? 'weapons' : 'tools'] : (_f = (_e = c === null || c === void 0 ? void 0 : c.multi) === null || _e === void 0 ? void 0 : _e.prof) === null || _f === void 0 ? void 0 : _f[kind === 'armor' ? 'armor' : kind === 'weapon' ? 'weapons' : 'tools'];
            if ((list === null || list === void 0 ? void 0 : list.includes(what)) && !took(p, `cls:${id}`))
                return true;
        }
        return owned.some((o) => { var _a; return ((_a = o.f.mods) === null || _a === void 0 ? void 0 : _a.some((m) => m.k === `prof.${kind}.${what}`)) && !took(p, `${o.kind}:${o.f.id}`); });
    };
    const answer = (path, d, a) => {
        const f = d.from;
        if (a === undefined) {
            if (d.late)
                return [];
            r.add(path, `не выбрано «${d.id}»: нужно ${d.n}`);
            return [];
        }
        if (f.asi)
            return asiAnswer(path, d, a);
        if (f.feats)
            return featAnswer(path, d, a);
        const list = typeof a === 'string' ? [a] : Array.isArray(a) ? a : null;
        if (!list) {
            r.add(path, `«${d.id}»: ждал id или список id`);
            return [];
        }
        if (list.length !== d.n)
            r.add(path, `«${d.id}»: нужно выбрать ${d.n}, а выбрано ${list.length}`);
        const had = picked.get(d.id) || [];
        const recs = [];
        for (const x of list) {
            if (had.includes(x) || list.indexOf(x) !== list.lastIndexOf(x))
                r.add(path, `«${d.id}»: «${x}» уже выбрано`);
            const rec = validPick(path, d, x);
            if (rec && typeof rec === 'object')
                recs.push(rec);
        }
        picked.set(d.id, [...had, ...list]);
        for (const x of list) {
            if (f.skills)
                skillSrc.push([x, `pick:${d.id}`]);
            if (f.tools)
                toolSrc.push([x, `pick:${d.id}`]);
        }
        return recs;
    };
    const validPick = (path, d, x) => {
        var _a, _b;
        const f = d.from;
        const bad = (why) => {
            r.add(path, `«${d.id}»: «${x}» ${why}`);
            return null;
        };
        const notMet = (o) => {
            if (meets(o.pre))
                return false;
            const no = () => bad('— не выполнено требование');
            if (!preLater)
                return !no();
            preLater.push([path, o, no]);
            return false;
        };
        if (f.opts) {
            const o = f.opts.find((o) => o.id === x);
            if (!o)
                return bad('— нет такого варианта');
            if (notMet(o))
                return null;
            useRec(path, o, d.cls && ((_a = rules.classes.get(d.cls)) === null || _a === void 0 ? void 0 : _a.book));
            return o;
        }
        if (f.grp) {
            const o = rules.options.get(x);
            if (!o || o.grp !== f.grp)
                return bad(`— нет такого варианта в группе «${f.grp}»`);
            if (!grpFits(f, x, levels, o))
                return bad('— этому классу этот вариант не положен');
            if (o.lvl && (f.onlyNot ? levels[f.onlyNot] || 0 : d.k) < o.lvl)
                return bad(`— доступен с ${o.lvl} уровня`);
            if (notMet(o))
                return null;
            useRec(path, o);
            return o;
        }
        if (f.skills) {
            if (!(x in D.SKILLS))
                return bad('— нет такого навыка');
            if (f.skills !== 'any' && !f.skills.includes(x))
                return bad('— не из списка');
            return true;
        }
        if (f.langs) {
            if (!(x in D.LANGS))
                return bad('— нет такого языка');
            if (f.langs !== 'any' && !f.langs.includes(x))
                return bad('— не из списка');
            return true;
        }
        if (f.tools) {
            const it = rules.items.get(x);
            if (!it || it.cat !== 'tool')
                return bad('— нет такого инструмента');
            if (Array.isArray(f.tools) ? !f.tools.includes(x) : f.tools !== 'any' && it.kind !== f.tools)
                return bad('— не из списка');
            return true;
        }
        if (f.dmg)
            return f.dmg.includes(x) ? true : bad('— не из списка');
        if (f.creatures) {
            const c = rules.creatures.get(x);
            if (!c || c.type !== f.creatures.type)
                return bad('— нет такого существа нужного вида');
            const cr = f.creatures.cr === undefined ? Infinity : safeEval(f.creatures.cr, vars(d.cls, d.k, charLvl));
            if (cr !== null && c.cr > cr)
                return bad(`— показатель опасности ${c.cr} выше ${cr}`);
            return c;
        }
        if (f.spells) {
            const s = rules.spells.get(x);
            if (!s)
                return bad('— нет такого заклинания');
            useRec(path, s);
            if ((_b = f.spells.also) === null || _b === void 0 ? void 0 : _b.includes(x))
                return true;
            if (f.spells.ids && !f.spells.ids.includes(x))
                return bad('— не из названных заклинаний');
            if (f.spells.lists) {
                const lists = new Set(f.spells.own ? ownLists(rules, levels, subs, f.spells.lists) : f.spells.lists);
                for (const o of owned)
                    for (const m of o.f.mods || [])
                        if (m.k === `pool.${d.id}`)
                            lists.add(m.v);
                const added = owned.some((o) => (o.f.spells || []).some((g) => g.id === x && g.how === 'list' && (!g.cls || lists.has(g.cls))));
                if (!added && !wasOnList(hero, rules, s, lists))
                    return bad(`— нет в списке ${[...lists].join(', ') || 'класса героя'}`);
            }
            if (f.spells.ritual && !s.ritual)
                return bad('— не ритуал');
            if (f.spells.atk && !s.atk)
                return bad('— без броска атаки');
            if (f.spells.time && s.time !== f.spells.time)
                return bad('— накладывается не действием');
            const lv = f.spells.lvl;
            if (Array.isArray(lv) && !lv.includes(s.lvl))
                return bad(`— круг ${s.lvl}, а нужен ${lv.join(' или ')}`);
            if (lv === 'slot' || lv === 'slot+0') {
                const max = d.day ? dayMax(d) : slotTop(rules, d, levels, subs, d.k);
                const low = lv === 'slot+0' ? 0 : 1;
                if (s.lvl < low || s.lvl > max)
                    return bad(`— круг ${s.lvl}, а сейчас доступны ${low ? '' : 'заговоры и '}круги 1–${max}`);
            }
            if (f.spells.school && !f.spells.school.includes(s.school))
                return bad('— не той школы');
            if (f.spells.book && !bookOf({ owned, picked, levels }, d.cls || '', hero.state).includes(x) && !(d.day && laterBook().includes(x)))
                return bad('— нет в книге заклинаний');
            return s;
        }
        return bad('— не знаю, откуда этот выбор');
    };
    const asiAnswer = (path, d, a) => {
        if (!isObj(a)) {
            r.add(path, `«${d.id}»: ждал {ab:{…}} или {feat:'…'}`);
            return [];
        }
        if (a.feat === undefined) {
            if (!shape(r, path, a, ['ab'], []))
                return [];
            const sum = Object.values(a.ab || {}).reduce((s, v) => s + v, 0);
            if (sum !== 2 || !Object.values(a.ab).every((v) => v === 1 || v === 2))
                r.add(path, 'увеличение характеристик: +2 к одной или +1 к двум');
            addScores(path, a.ab);
            return [];
        }
        if (!shape(r, path, a, ['feat'], ['ab']))
            return [];
        if (!opt('feats'))
            r.add(path, 'черты вместо увеличения характеристик выключены (house.opt.feats)');
        const f = rules.feats.get(a.feat);
        if (!f) {
            r.add(path, `черты «${a.feat}» нет`);
            return [];
        }
        takeFeat(path, f, a.ab);
        return [f];
    };
    const featAnswer = (path, d, a) => {
        const id = typeof a === 'string' ? a : isObj(a) ? a.feat : undefined;
        if (typeof id !== 'string' || (isObj(a) && !shape(r, path, a, ['feat'], ['ab']))) {
            r.add(path, `«${d.id}»: ждал id черты или {feat:'…', ab:{…}}`);
            return [];
        }
        const f = rules.feats.get(id);
        if (!f) {
            r.add(path, `«${d.id}»: черты «${id}» нет`);
            return [];
        }
        if (Array.isArray(d.from.feats) && !d.from.feats.includes(id)) {
            r.add(path, `«${d.id}»: «${id}» — не из списка`);
            return [];
        }
        if (f.asi && !isObj(a)) {
            r.add(path, `черта ${id}: ещё нужно выбрать +1 к ${f.asi.n} из ${asiFrom(f.asi, rules, { feats, picked }).join(', ')} (ab)`);
            useRec(path, f);
            feats.push(f.id);
            checkPre(path, f);
            return [f];
        }
        takeFeat(path, f, isObj(a) ? a.ab : undefined);
        return [f];
    };
    const takeFeat = (path, f, ab) => {
        var _a;
        useRec(path, f);
        if (feats.includes(f.id) && !f.again)
            r.add(path, `черта «${f.id}» уже взята, второй раз её брать нельзя`);
        checkPre(path, f);
        feats.push(f.id);
        if (f.asi) {
            const keys = Object.keys(ab || {});
            const from = asiFrom(f.asi, rules, { feats, picked });
            if (keys.length !== f.asi.n || !keys.every((k) => from.includes(k) && ab[k] === 1))
                r.add(path, `черта «${f.id}»: +1 к ${f.asi.n} из ${from.join(', ')} (ab)`);
            else {
                addScores(path, ab, (_a = f.asi.max) !== null && _a !== void 0 ? _a : 20, true);
                picked.set(f.id, keys);
            }
        }
        else if (ab !== undefined && !rests(`plus:${f.id}`))
            r.add(path, `черта «${f.id}» не увеличивает характеристики`);
    };
    const addScores = (path, ab, cap = 20, soft = false) => {
        if (!isObj(ab))
            return r.add(path, 'ждал {характеристика: прибавка}');
        for (const [k, v] of Object.entries(ab)) {
            if (!(k in D.ABILITY_NAMES) || !isInt(v)) {
                r.add(path, `«${k}: ${v}» — не характеристика или не число`);
                continue;
            }
            if (scores[k] + v > cap && !soft)
                r.add(path, `${D.ABILITY_NAMES[k]} стала бы ${scores[k] + v}, а выше ${cap} нельзя`);
            scores[k] = Math.max(v > 0 ? scores[k] : -Infinity, Math.min(cap, scores[k] + v));
        }
    };
    const resolve = (path, queue, picks, at) => {
        var _a, _b;
        const used = new Set();
        for (let qi = 0; qi < queue.length; qi++) {
            const d = queue[qi];
            used.add(d.id);
            let a = picks === null || picks === void 0 ? void 0 : picks[d.id];
            const today = dayPick(d.id);
            if (today !== undefined && a !== undefined) {
                for (const o of d.from.opts || [])
                    if ([].concat(a).includes((o.id)))
                        for (const c of o.choose || [])
                            used.add(c.id);
            }
            if (today !== undefined)
                a = today;
            if (a === undefined && Array.isArray((_a = d.from) === null || _a === void 0 ? void 0 : _a.feats) && d.from.feats.every((id) => { var _a; return feats.includes(id) && !((_a = rules.feats.get(id)) === null || _a === void 0 ? void 0 : _a.again); })) {
                d.n = 0;
                d.got = true;
                continue;
            }
            const recs = answer(today !== undefined ? `state.pick.${d.id}` : `${path}.${d.id}`, today !== undefined ? { ...d, day: true } : d, a);
            for (const rec of recs) {
                if (!(rec === null || rec === void 0 ? void 0 : rec.id) || rec.school !== undefined || rec.cr !== undefined)
                    continue;
                const isFeat = rules.feats.get(rec.id) === rec;
                owned.push({ f: rec, kind: isFeat ? 'feat' : 'option', id: rec.id, cls: isFeat ? undefined : at.cls, k0: at.k, ch: d.id, ...(at.cls ? { by: at.cls } : {}) });
                for (const c of rec.choose || []) {
                    const n = dueCount(c, at.k, at.k, true, at.cls);
                    const set = (_b = d.from.set) === null || _b === void 0 ? void 0 : _b[c.id];
                    const from = set ? { ...c.from, opts: c.from.opts.filter((o) => o.id === set) } : c.from;
                    if (n > 0)
                        queue.push({ id: c.id, n, from, cls: at.cls, k: at.k, up: d.id, ...(c.late ? { late: true } : {}) });
                }
            }
        }
        return used;
    };
    if (!race)
        r.add('build.race', `расы «${b.race}» нет`);
    else {
        useRec('build.race', race);
        if (((_c = race.subs) === null || _c === void 0 ? void 0 : _c.length) && !sub)
            r.add('build.sub', `у расы «${race.id}» нужно выбрать разновидность: ${race.subs.map((s) => s.id).join(', ')}`);
        if (!((_d = race.subs) === null || _d === void 0 ? void 0 : _d.length) && b.sub !== undefined)
            r.add('build.sub', `у расы «${race.id}» разновидностей нет`);
        if (sub)
            useRec('build.sub', sub, race.book);
    }
    const bg = rules.backgrounds.get(b.bg);
    if (!bg)
        r.add('build.bg', `предыстории «${b.bg}» нет`);
    else {
        useRec('build.bg', bg);
        for (const x of bg.skills)
            skillSrc.push([x, `bg:${b.bg}`]);
        for (const x of bg.tools || [])
            toolSrc.push([x, `bg:${b.bg}`]);
    }
    const raceAsi = { ...((race === null || race === void 0 ? void 0 : race.asi) || {}), ...((sub === null || sub === void 0 ? void 0 : sub.asi) || {}) };
    for (const [k, v] of Object.entries((sub === null || sub === void 0 ? void 0 : sub.asi) || {}))
        if ((_e = race === null || race === void 0 ? void 0 : race.asi) === null || _e === void 0 ? void 0 : _e[k])
            raceAsi[k] = race.asi[k] + v;
    const picks0 = isObj(b.picks) ? b.picks : {};
    const used0 = new Set();
    if (picks0.origin !== undefined) {
        used0.add('origin');
        if (!opt('origin'))
            r.add('build.picks.origin', 'своё происхождение выключено (house.opt.origin)');
        const want = Object.values(raceAsi).filter((v) => v > 0).sort().join(',');
        const got = Object.values(picks0.origin || {}).sort().join(',');
        if (want !== got)
            r.add('build.picks.origin', `прибавки расы переносятся как есть: ${want}, а тут ${got}`);
        addScores('build.picks.origin', picks0.origin, 20, true);
        addScores('build.race', Object.fromEntries(Object.entries(raceAsi).filter(([, v]) => v < 0)));
    }
    else
        addScores('build.race', raceAsi, 20, true);
    const raceOwned = [];
    for (const f of (race === null || race === void 0 ? void 0 : race.feats) || [])
        raceOwned.push({ f, kind: 'race', id: race.id, k0: 1 });
    for (const f of (sub === null || sub === void 0 ? void 0 : sub.feats) || [])
        raceOwned.push({ f, kind: 'race', id: `${race.id}/${sub.id}`, k0: 1 });
    for (const f of (bg === null || bg === void 0 ? void 0 : bg.feats) || [])
        raceOwned.push({ f, kind: 'bg', id: bg.id, k0: 1 });
    owned.push(...raceOwned);
    const q0 = [];
    for (const c of [...((race === null || race === void 0 ? void 0 : race.choose) || []), ...((sub === null || sub === void 0 ? void 0 : sub.choose) || []), ...((bg === null || bg === void 0 ? void 0 : bg.choose) || []), ...raceOwned.flatMap((o) => o.f.choose || [])]) {
        const n = dueCount(c, 1, 1, true, undefined);
        if (n > 0)
            q0.push({ id: c.id, n, from: c.from, k: 1 });
    }
    for (const o of raceOwned) {
        if (!o.f.asi)
            continue;
        used0.add(o.f.id);
        const a = picks0[o.f.id];
        const keys = Object.keys(a || {});
        const fromOk = keys.every((k) => o.f.asi.from.includes(k));
        const plain = keys.length === o.f.asi.n && keys.every((k) => a[k] === 1);
        const flex = !!o.f.asi.flex && keys.length === 2 && keys.map((k) => a[k]).sort().join() === '1,2';
        if (!fromOk || !(plain || flex))
            r.add(`build.picks.${o.f.id}`, o.f.asi.flex ? `+1 к ${o.f.asi.n} из ${o.f.asi.from.join(', ')} или +2 к одной и +1 к другой` : `+1 к ${o.f.asi.n} из ${o.f.asi.from.join(', ')}`);
        else
            addScores(`build.picks.${o.f.id}`, a, (_f = o.f.asi.max) !== null && _f !== void 0 ? _f : 20, true);
    }
    preLater = [];
    for (const id of resolve('build.picks', q0, picks0, { k: 1, kind: 'build' }))
        used0.add(id);
    asleep = Object.keys(picks0).some((k) => !used0.has(k) && rests(k));
    plan.push(q0);
    const gmStep = (now) => {
        var _a, _b;
        for (const [j, g] of (Array.isArray(b.gm) ? b.gm : []).entries()) {
            if (!now(g === null || g === void 0 ? void 0 : g.at))
                continue;
            const bad = gmBad(g, rules);
            if (bad) {
                r.add(`build.gm[${j}]`, bad);
                continue;
            }
            if (preLater)
                preLater = preLater.filter(([, f]) => !meets(f.pre, f.id));
            const key = gmKey(g);
            if (g.k === 'ab')
                scores[g.id] = Math.max(1, Math.min(30, scores[g.id] + g.v - ((_b = (_a = said.get(key)) === null || _a === void 0 ? void 0 : _a.v) !== null && _b !== void 0 ? _b : 0)));
            said.set(key, g);
        }
    };
    if (b.gm !== undefined && !Array.isArray(b.gm))
        r.add('build.gm', 'ждал список решений мастера');
    const KINDS = ['skill', 'tool'];
    const profNow = (kind) => [
        ...(kind === 'skill' ? skillSrc : [...toolSrc, ...classTools()]),
        ...owned.flatMap((o) => teaches(o.f).filter((x) => x.kind === kind && !(x.other && instead.has(o.f))).map((x) => ([x.id, `${o.kind}:${o.f.id}`]))),
    ].filter(([x, src]) => !took(`${kind}.${x}`, src)).map(([x]) => x);
    const profAll = (kind) => [
        ...(Array.isArray(b.gain) ? b.gain : []).filter((g) => (g === null || g === void 0 ? void 0 : g.kind) === kind).map((g) => String(g.id)),
        ...[...said.values()].filter((g) => g.k === kind && g.v > 0).map((g) => g.id),
        ...profNow(kind),
    ];
    const again = (all) => { var _a; return (((_a = rules.play) === null || _a === void 0 ? void 0 : _a.profTwice) === 'none' ? [] : all.filter((x, i) => all.indexOf(x) < i)); };
    const seen = { skill: [], tool: [] };
    const look = () => { for (const kind of KINDS)
        seen[kind] = again(profAll(kind)); };
    let born = null;
    const swapsFit = (path, kind, list, have) => {
        var _a;
        for (const x of list) {
            if (kind === 'skill' ? !(x in D.SKILLS) : ((_a = rules.items.get(x)) === null || _a === void 0 ? void 0 : _a.cat) !== 'tool')
                r.add(path, `${kind === 'skill' ? 'навыка' : 'инструмента'} «${x}» нет`);
            else if (have.has(x))
                r.add(path, `«dup-${kind}»: «${x}» уже есть — замена должна быть новой`);
            have.add(x);
        }
    };
    const bornDups = () => {
        if (born)
            return;
        born = { skill: again(profNow('skill')).length, tool: again(profNow('tool')).length };
        for (const kind of KINDS) {
            const key = `dup-${kind}`;
            if (picks0[key] === undefined)
                continue;
            used0.add(key);
            const list = Array.isArray(picks0[key]) ? picks0[key] : [];
            swapsFit(`build.picks.${key}`, kind, list, new Set(profNow(kind)));
            for (const x of list)
                (kind === 'skill' ? skillSrc : toolSrc).push([x, `pick:${key}`]);
            picked.set(key, [...list]);
        }
    };
    const lv = Array.isArray(b.lv) ? b.lv : [];
    if (!lv.length)
        r.add('build.lv', 'нет ни одного уровня');
    if (lv.length > 20)
        r.add('build.lv', 'уровней больше 20');
    lv.forEach((e, i) => {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q;
        if (i === 1)
            flushPre();
        const path = `build.lv[${i}]`;
        charLvl = i + 1;
        if (!shape(r, path, e, ['cls', 'hp'], ['sub', 'picks', 'swap']))
            return plan.push([]);
        const cls = rules.classes.get(e.cls);
        if (!cls) {
            r.add(path, `класса «${e.cls}» нет`);
            return plan.push([]);
        }
        useRec(path, cls);
        const fresh = !levels[e.cls];
        if (fresh && i > 0) {
            if (!opt('multi'))
                r.add(path, 'мультикласс выключен (house.opt.multi)');
            if (!gave(`cls.${e.cls}`))
                for (const id of [...Object.keys(levels), e.cls]) {
                    if (!gave(`cls.${id}`) && !meets((_b = (_a = rules.classes.get(id)) === null || _a === void 0 ? void 0 : _a.multi) === null || _b === void 0 ? void 0 : _b.need))
                        r.add(path, `мультикласс: не хватает характеристик для «${id}»`);
                }
        }
        const k = (levels[e.cls] = (levels[e.cls] || 0) + 1);
        if (i === 0) {
            if (e.hp !== 'max')
                r.add(path + '.hp', "на 1 уровне хиты всегда максимум: 'max'");
        }
        else if (((_d = (_c = hero.house) === null || _c === void 0 ? void 0 : _c.rules) === null || _d === void 0 ? void 0 : _d.hp_avg) && e.hp !== 'avg')
            r.add(path + '.hp', "мастер велел брать средние хиты: 'avg'");
        else if (e.hp !== 'avg' && !(isInt(e.hp) && e.hp >= 1 && e.hp <= cls.hd))
            r.add(path + '.hp', `'avg' или выпавшее на к${cls.hd}: 1–${cls.hd}`);
        if (k === cls.sub.at) {
            const s = rules.subclasses.get(e.sub);
            if (!s || s.cls !== e.cls)
                r.add(path + '.sub', `на ${k} уровне класса «${e.cls}» выбирают ${cls.sub.n}`);
            else {
                useRec(path + '.sub', s);
                subs[e.cls] = s.id;
            }
        }
        else if (e.sub !== undefined)
            r.add(path + '.sub', `${cls.sub.n} выбирают на ${cls.sub.at} уровне класса, а это ${k}`);
        const q = [], acted = [];
        if (k === 1) {
            const n = i === 0 ? cls.skills.n : (_f = (_e = cls.multi) === null || _e === void 0 ? void 0 : _e.skills) !== null && _f !== void 0 ? _f : 0;
            if (n)
                q.push({ id: `${e.cls}-skills`, n, from: { skills: cls.skills.from }, cls: e.cls, k });
        }
        const s = subs[e.cls] ? rules.subclasses.get(subs[e.cls]) : null;
        for (const src of [cls, s]) {
            if (!src)
                continue;
            for (const [f, k0] of featuresAt(rules, src, k)) {
                if (f.sole && owned.some((o) => o.f.sole === f.sole && o.f !== f))
                    continue;
                if (e.cls !== ((_g = lv[0]) === null || _g === void 0 ? void 0 : _g.cls) && onlyFirst(f))
                    continue;
                const appears = (src.levels[k] || []).includes(f.id);
                if (k0 === k)
                    owned.push({ f, kind: src === cls ? (rules.common.get(f.id) === f ? 'common' : 'class') : 'subclass', id: f.id, cls: e.cls, k0 });
                for (const c of f.choose || []) {
                    const n = dueCount(c, k, k0, appears, e.cls, f);
                    if (c.swap === 'act') {
                        if (n > 0)
                            acted.push({ id: c.id, n, from: c.from, cls: e.cls, k });
                    }
                    else if (n > 0)
                        q.push({ id: c.id, n, from: c.from, cls: e.cls, k, asi: !!c.from.asi });
                }
            }
        }
        for (const o of owned) {
            if (o.cls !== e.cls || (o.kind !== 'option' && o.kind !== 'feat') || o.k0 >= k)
                continue;
            for (const c of o.f.choose || []) {
                const n = dueCount(c, k, o.k0, false, e.cls);
                if (n > 0)
                    q.push({ id: c.id, n, from: c.from, cls: e.cls, k });
            }
        }
        for (const o of owned) {
            if (o.kind !== 'feat' || i === 0)
                continue;
            for (const c of o.f.choose || []) {
                if (c.total === undefined)
                    continue;
                const n = ((_h = safeEval(c.total, vars(undefined, k, charLvl))) !== null && _h !== void 0 ? _h : 0) - ((_j = safeEval(c.total, vars(undefined, k, charLvl - 1))) !== null && _j !== void 0 ? _j : 0);
                if (n > 0)
                    q.push({ id: c.id, n, from: c.from, cls: e.cls, k });
            }
        }
        if (i > 0)
            for (const c of [...((race === null || race === void 0 ? void 0 : race.choose) || []), ...((sub === null || sub === void 0 ? void 0 : sub.choose) || []), ...raceOwned.flatMap((o) => o.f.choose || [])]) {
                const n = isObj(c.count) ? (_k = c.count[charLvl]) !== null && _k !== void 0 ? _k : 0 : 0;
                if (n > 0)
                    q.push({ id: c.id, n, from: c.from, cls: e.cls, k, ...(c.late ? { late: true } : {}) });
            }
        const picks = isObj(e.picks) ? e.picks : {};
        const used = resolve(path + '.picks', q, picks, { cls: e.cls, k, kind: 'level' });
        for (const d of acted) {
            used.add(d.id);
            if (dayPick(d.id) !== undefined)
                answer(`state.pick.${d.id}`, { ...d, day: true }, dayPick(d.id));
        }
        plan.push(q);
        const swapped = new Set();
        for (const [j, sw] of (Array.isArray(e.swap) ? e.swap : []).entries()) {
            const p = `${path}.swap[${j}]`;
            if (!shape(r, p, sw, ['c', 'out', 'in'], []))
                continue;
            const gone = (_l = rules.options.get(sw.out)) === null || _l === void 0 ? void 0 : _l.pre;
            if (swapped.has(sw.c) && !(gone && !meets(gone)))
                r.add(p, `«${sw.c}»: за уровень меняют только одно`);
            swapped.add(sw.c);
            const ch = rules.choices.get(sw.c);
            if (!ch && swapGrant(p, sw, e.cls, k))
                continue;
            const synth = sw.c === `${e.cls}-skills`;
            if (!ch || synth) {
                r.add(p, `выбор «${sw.c}» заменять нельзя`);
                continue;
            }
            const c = ch.c;
            const owner = ch.owner;
            const ways = Array.isArray(c.swap) ? c.swap : c.swap ? [c.swap] : [];
            const own = owner.kind === 'feat' || (owner.cls || ((_m = owned.find((x) => x.kind === 'option' && x.id === owner.id)) === null || _m === void 0 ? void 0 : _m.cls)) === e.cls;
            const hasAsi = own && q.some((d) => d.asi);
            const ok = (ways.includes('level') && own) ||
                (ways.includes('learn') && own && q.some((d) => d.id === sw.c)) ||
                (ways.includes('asi') && hasAsi) ||
                (ways.includes('asi-tce') && hasAsi && (opt('swaps') || !!rules.table));
            if (!ok) {
                const when = ways.filter((x) => x !== 'long' && x !== 'never');
                r.add(p, when.length ? `«${sw.c}» на этом уровне менять нельзя (можно: ${when.join(', ')})` : `«${sw.c}» при новом уровне не меняют`);
            }
            const had = picked.get(sw.c) || [];
            if (!had.includes(sw.out))
                r.add(p, `«${sw.out}» не выбрано раньше — менять нечего`);
            if (had.includes(sw.in))
                r.add(p, `«${sw.in}» уже выбрано`);
            if (c.swapFrom && ((_o = rules.spells.get(sw.out)) === null || _o === void 0 ? void 0 : _o.lvl) === 0)
                r.add(p, `«${sw.out}» — заговор, его так не меняют`);
            validPick(p, { id: sw.c, n: 1, from: c.swapFrom || c.from, cls: owner.cls, k }, sw.in);
            picked.set(sw.c, [...had.filter((x) => x !== sw.out), sw.in]);
            const oldOpt = owned.findIndex((o) => o.kind === 'option' && o.id === sw.out && o.ch === sw.c);
            if (oldOpt >= 0)
                for (const x of owned.splice(oldOpt, 1))
                    for (const c1 of x.f.choose || [])
                        picked.delete(c1.id);
            const rec = c.from.grp ? rules.options.get(sw.in) : (_p = c.from.opts) === null || _p === void 0 ? void 0 : _p.find((o) => o.id === sw.in);
            if (!rec)
                continue;
            owned.push({ f: rec, kind: 'option', id: rec.id, cls: e.cls, k0: k, ch: sw.c });
            const more = [];
            for (const c1 of rec.choose || []) {
                const n = ((_q = picked.get(c1.id)) === null || _q === void 0 ? void 0 : _q.length) ? 0 : dueCount(c1, k, k, true, e.cls);
                if (n > 0)
                    more.push({ id: c1.id, n, from: c1.from, cls: e.cls, k });
            }
            for (const id of resolve(path + '.picks', more, picks, { cls: e.cls, k, kind: 'level' }))
                used.add(id);
            q.push(...more);
        }
        if (i === 0)
            bornDups();
        else
            for (const kind of KINDS) {
                const old = [...seen[kind]], id = `dup-${kind}`;
                const what = again(profAll(kind)).filter((x) => { const j = old.indexOf(x); if (j >= 0)
                    old.splice(j, 1); return j < 0; });
                if (!what.length)
                    continue;
                const have = new Set(profAll(kind));
                const left = kind === 'skill' ? Object.keys(D.SKILLS).filter((x) => !have.has(x)) : offered(rules.items, true).filter((x) => x.cat === 'tool' && !have.has(x.id));
                const n = Math.min(what.length, left.length);
                if (!n)
                    continue;
                const d = { id, n, what, from: D.DUP_CHOICES[`dup-${kind}`].from, cls: e.cls, k, late: true };
                for (const key of resolve(path + '.picks', [d], picks, { cls: e.cls, k, kind: 'level' }))
                    used.add(key);
                if (picks[id] !== undefined)
                    swapsFit(`${path}.picks.${id}`, kind, [].concat(picks[id]), have);
                q.push(d);
            }
        spare(path + '.picks', picks, used, 'лишний ответ: такого выбора на этом уровне нет');
        gmStep((at) => at === charLvl);
        look();
    });
    flushPre();
    bornDups();
    gmStep((at) => !(at >= 1 && at <= lv.length));
    const dups = born || { skill: 0, tool: 0 };
    for (const a of Object.keys(gift))
        delete gift[a];
    for (const [j, g] of (Array.isArray(b.gain) ? b.gain : []).entries()) {
        const p = `build.gain[${j}]`;
        if (!shape(r, p, g, ['kind', 'id'], ['n', 'by', 'cls', 'picks', 'ab']))
            continue;
        if (g.kind === 'feat') {
            const f = rules.feats.get(g.id);
            if (!f)
                r.add(p, `черты «${g.id}» нет`);
            else {
                feats.push(f.id);
                owned.push({ f, kind: 'feat', id: f.id, k0: charLvl });
                if (f.asi && isObj(g.ab)) {
                    const keys = Object.keys(g.ab);
                    if (keys.length !== f.asi.n || !keys.every((k) => f.asi.from.includes(k) && g.ab[k] === 1))
                        r.add(p, `черта «${f.id}»: +1 к ${f.asi.n} из ${f.asi.from.join(', ')} (ab)`);
                    else {
                        addScores(p, g.ab, (_g = f.asi.max) !== null && _g !== void 0 ? _g : 20, true);
                        picked.set(f.id, keys);
                    }
                }
                else if (g.ab !== undefined && !rests(`plus:${f.id}`))
                    r.add(p, `черта «${f.id}» не увеличивает характеристики`);
                const q = [];
                for (const c of f.choose || [])
                    q.push({ id: c.id, n: dueCount(c, 1, 1, true, undefined), from: c.from, k: charLvl });
                const used = resolve(p + '.picks', q, g.picks, { k: charLvl, kind: 'gain' });
                for (const key of Object.keys(g.picks || {}))
                    if (!used.has(key) && !rests(key))
                        r.add(`${p}.picks.${key}`, 'лишний ответ');
            }
        }
        else if (g.kind === 'ab') {
            if (!(g.id in D.ABILITY_NAMES) || !isInt(g.n))
                r.add(p, 'характеристика и прибавка n');
            else
                addScores(p, { [g.id]: g.n }, 30);
        }
        else if (g.kind === 'spell') {
            if (!rules.spells.has(g.id))
                r.add(p, `заклинания «${g.id}» нет`);
        }
        else if (g.kind === 'lang') {
            if (!(g.id in D.LANGS))
                r.add(p, `языка «${g.id}» нет`);
        }
        else if (g.kind === 'skill') {
            if (!(g.id in D.SKILLS))
                r.add(p, `навыка «${g.id}» нет`);
            else
                skillSrc.push([g.id, 'gain']);
        }
        else if (g.kind === 'tool') {
            if (((_h = rules.items.get(g.id)) === null || _h === void 0 ? void 0 : _h.cat) !== 'tool')
                r.add(p, `инструмента «${g.id}» нет`);
            else
                toolSrc.push([g.id, 'gain']);
        }
        else
            r.add(p, `вид подарка «${g.kind}»: feat, ab, spell, lang, skill, tool`);
    }
    for (const kind of KINDS) {
        const list = [].concat((_j = picks0[`dup-${kind}`]) !== null && _j !== void 0 ? _j : []), max = Math.max(dups[kind], again(profAll(kind)).length);
        if (list.length > max)
            r.add(`build.picks.dup-${kind}`, `повторов владения ${kind === 'skill' ? 'навыками' : 'инструментами'} ${max}, а замен ${list.length}`);
    }
    spare('build.picks', picks0, used0, 'лишний ответ: такого выбора при создании нет');
    const lost = said.size ? owned.filter((o) => o.kind === 'feat' && o.f.pre && !meets(o.f.pre, o.id)).map((o) => o.f) : [];
    const unfit = owned.filter((o) => o.kind === 'option' && o.ch && o.f.pre && !meets(o.f.pre)).map((o) => ({ ch: String(o.ch), id: o.id }));
    for (const o of [...owned])
        for (const id of o.f.brings || []) {
            const f = rules.options.get(id);
            if (f && !owned.some((x) => x.f === f))
                owned.push({ f, kind: 'option', id, k0: o.k0, ...(o.cls ? { cls: o.cls } : {}), ...(o.by ? { by: o.by } : {}) });
        }
    const main = mainCaster(rules, levels, subs), top = topSlot(rules, levels, subs);
    const gifts = !main ? [] : owned.flatMap((o) => (o.f.spells || []).filter((g) => {
        var _a, _b, _c;
        return g.cls === 'own' && charLvl >= ((_a = g.at) !== null && _a !== void 0 ? _a : 1) &&
            (g.have !== 'slot' || ((_c = (_b = rules.spells.get(g.id)) === null || _b === void 0 ? void 0 : _b.lvl) !== null && _c !== void 0 ? _c : 9) <= top) && (!g.if || g.if.slice(4).split('|').some((id) => owned.some((x) => x.f.id === id)));
    }));
    return { scores, levels, subs, owned, picked, feats, plan, gswap, lvl: charLvl, dups, lost, unfit, main, gifts };
}
export function featuresAt(rules, src, k) {
    const first = new Map();
    for (const [lv, ids] of Object.entries(src.levels || {})) {
        if (Number(lv) > k)
            continue;
        for (const id of ids)
            if (!first.has(id) || (first.get(id)) > Number(lv))
                first.set(id, Number(lv));
    }
    const out = [];
    for (const [id, k0] of first) {
        const f = (src.feats || []).find((x) => x.id === id) || rules.common.get(id);
        if (f)
            out.push([f, k0]);
    }
    return out;
}
export function heroPlan(hero, rules) {
    return walkHero(hero, rules, new Report()).plan;
}
export function grpFits(f, id, levels, rec) {
    return !f.only || f.only.includes(id) || !!(rec === null || rec === void 0 ? void 0 : rec.wide) || !!(f.onlyNot && levels[f.onlyNot] > 0);
}
export function checkHero(hero, rulesIn) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q;
    const r = new Report();
    const rules = tableOf(rulesIn, hero);
    if (!shape(r, 'hero', hero, ['fmt', 'id', 'edition', 'books', 'who', 'build', 'state', 'bag'], ['prefs', 'house', 'over', 'log', 'camp']))
        return r.errs;
    if (hero.camp !== undefined && (typeof hero.camp !== 'string' || (((_a = rules.campaigns) === null || _a === void 0 ? void 0 : _a.size) && !rules.campaigns.has(hero.camp))))
        r.add('hero.camp', 'мир или приключение из rules.campaigns');
    if (hero.fmt !== 1)
        r.add('hero.fmt', 'формат записи 1');
    if (typeof hero.id !== 'string' || !hero.id)
        r.add('hero.id', 'нет id');
    if (hero.edition !== rules.edition)
        r.add('hero.edition', `основа «${hero.edition}», а набор правил собран для «${rules.edition}»`);
    if (hero.books !== 'all' && !(Array.isArray(hero.books) && hero.books.length && hero.books.every((x) => x in D.BOOKS)))
        r.add('hero.books', "'all' или список книг из dict.BOOKS");
    if (shape(r, 'hero.who', hero.who, ['name'], ['portrait', 'align', 'look', 'about', 'notes']) && (typeof hero.who.name !== 'string' || !hero.who.name.trim()))
        r.add('hero.who.name', 'нет имени');
    if (((_b = hero.who) === null || _b === void 0 ? void 0 : _b.align) !== undefined && !(hero.who.align in D.ALIGNMENTS))
        r.add('hero.who.align', 'мировоззрение из dict.ALIGNMENTS');
    if (((_c = hero.who) === null || _c === void 0 ? void 0 : _c.notes) !== undefined) {
        const ns = hero.who.notes;
        if (!Array.isArray(ns))
            r.add('hero.who.notes', 'свои записи — список');
        else {
            const ids = new Set();
            for (const x of ns) {
                if (!isObj(x) || ['id', 'cat', 'n', 't'].some((k) => typeof x[k] !== 'string') || !x.id || !x.cat.trim() || !x.n.trim())
                    r.add('hero.who.notes', 'запись: id, категория, название и текст строками');
                else if (ids.has(x.id))
                    r.add('hero.who.notes', `id записи «${x.id}» дважды`);
                else
                    ids.add(x.id);
            }
        }
    }
    if (hero.house !== undefined && shape(r, 'hero.house', hero.house, [], ['opt', 'rules', 'mix'])) {
        for (const [k, v] of Object.entries(hero.house.opt || {}))
            if (!(k in D.OPTIONAL) || typeof v !== 'boolean')
                r.add('hero.house.opt', `«${k}» — нет такого необязательного правила или не да/нет`);
        for (const k of Object.keys(hero.house.rules || {}))
            if (!(k in D.HOUSE_RULES))
                r.add('hero.house.rules', `домашнего правила «${k}» нет в dict.HOUSE_RULES`);
        const mix = hero.house.mix;
        if (mix !== undefined) {
            if (!isObj(mix) || !Object.keys(mix).length)
                r.add('hero.house.mix', 'решения стола: запись {что: «год», «yes» или «no»}, пустую не хранят');
            else
                for (const [k, v] of Object.entries(mix))
                    if (!D.TABLE_KEY.test(k) || typeof v !== 'string' || !D.TABLE_SAY.test(v))
                        r.add('hero.house.mix', `«${k}»: «${v}» — не решение стола`);
            if (!rules.table)
                r.add('hero.house.mix', 'у этого набора правил нет справочника столов (rules/table.js)');
        }
    }
    const b = hero.build;
    if (!shape(r, 'build', b, ['gen', 'base', 'race', 'bg', 'picks', 'lv'], ['sub', 'gain', 'gm']))
        return r.errs;
    abilities(r, b);
    const w = walkHero(hero, rules, r);
    state(r, hero, rules, w);
    bag(r, hero, rules, attuneMax(rules, w));
    if (hero.over !== undefined) {
        if (!Array.isArray(hero.over))
            r.add('hero.over', 'ждал список правок');
        else
            r.errs.push(...checkModList(rules, 'hero.over', hero.over.map((m) => {
                const { note, ...rest } = m || {};
                if (note !== undefined && typeof note !== 'string')
                    r.add('hero.over', 'note строкой');
                return rest;
            })));
    }
    if (hero.log !== undefined && !Array.isArray(hero.log))
        r.add('hero.log', 'журнал — список');
    if (((_d = hero.prefs) === null || _d === void 0 ? void 0 : _d.onMe) !== undefined) {
        const ids = hero.prefs.onMe;
        if (!Array.isArray(ids) || ids.length > 18 || ids.some((x) => typeof x !== 'string' || !x))
            r.add('hero.prefs.onMe', 'свои плитки «Де/бафф» — список до 18 id');
    }
    const fightSet = (at, f) => {
        if (!isObj(f))
            r.add(at, 'плитки «Боя» — запись по полям');
        else
            for (const [k, ids] of Object.entries(f)) {
                if (!['action', 'bonus', 'reaction', 'cls'].includes(k))
                    r.add(`${at}.${k}`, 'поле: action, bonus, reaction, cls');
                else if (!Array.isArray(ids) || ids.length > 24 || ids.some((x) => typeof x !== 'string' || !x))
                    r.add(`${at}.${k}`, 'список до 24 ключей плиток');
            }
    };
    if (((_e = hero.prefs) === null || _e === void 0 ? void 0 : _e.fight) !== undefined)
        fightSet('hero.prefs.fight', hero.prefs.fight);
    if (((_f = hero.prefs) === null || _f === void 0 ? void 0 : _f.drake) !== undefined && !(typeof hero.prefs.drake === 'string' && hero.prefs.drake === hero.prefs.drake.trim() && hero.prefs.drake && hero.prefs.drake.length <= D.DRAKE_N_MAX))
        r.add('hero.prefs.drake', `имя дрейка: до ${D.DRAKE_N_MAX} знаков`);
    if (((_g = hero.prefs) === null || _g === void 0 ? void 0 : _g.loved) !== undefined && !(Array.isArray(hero.prefs.loved) && hero.prefs.loved.length && new Set(hero.prefs.loved).size === hero.prefs.loved.length && hero.prefs.loved.every((x) => rules.creatures.has(x))))
        r.add('hero.prefs.loved', 'любимые облики: существа из правил, без повторов');
    if (((_h = hero.prefs) === null || _h === void 0 ? void 0 : _h.vessel) !== undefined && !(hero.prefs.vessel in D.VESSEL_LOOKS))
        r.add('hero.prefs.vessel', 'облика сосуда с таким именем нет');
    if (((_j = hero.prefs) === null || _j === void 0 ? void 0 : _j.forms) !== undefined) {
        const forms = hero.prefs.forms;
        if (!isObj(forms))
            r.add('hero.prefs.forms', 'наборы плиток по обликам — запись');
        else
            for (const [id, f] of Object.entries(forms)) {
                if (!rules.creatures.has(id) && !rules.forms.looks.includes(id))
                    r.add(`hero.prefs.forms.${id}`, 'облика с таким именем нет');
                else
                    fightSet(`hero.prefs.forms.${id}`, f);
            }
    }
    if (((_k = hero.prefs) === null || _k === void 0 ? void 0 : _k.grow) !== undefined) {
        const g = hero.prefs.grow;
        if (!isObj(g) || !isInt(g.lvl) || !isInt(g.d) || !isInt(g.v) || typeof g.cls !== 'string' || g.v < 1 || g.v > g.d)
            r.add('hero.prefs.grow', 'кость хитов нового уровня: {lvl, cls, d, v}');
    }
    if (((_l = hero.prefs) === null || _l === void 0 ? void 0 : _l.back) !== undefined) {
        const back = hero.prefs.back;
        if (!Array.isArray(back) || back.length > 20 || back.some((x) => !isObj(x) || !isInt(x.lvl) || x.lvl < 2 || x.lvl > 21))
            r.add('hero.prefs.back', 'отложенное до нового уровня: список {lvl, …}');
    }
    if (((_m = hero.prefs) === null || _m === void 0 ? void 0 : _m.moved) !== undefined) {
        const moved = hero.prefs.moved;
        if (!Array.isArray(moved) || moved.length > 30 || moved.some((x) => !isObj(x) || typeof x.op !== 'string' || !isObj(x.move) || !isInt(x.at)))
            r.add('hero.prefs.moved', 'перекладывания с партией: список до 30, {op, move, at}');
    }
    if (((_o = hero.prefs) === null || _o === void 0 ? void 0 : _o.see) !== undefined) {
        const see = hero.prefs.see;
        if (!isObj(see) || Object.entries(see).some(([k, v]) => !['fight', 'things', 'me'].includes(k) || typeof v !== 'boolean'))
            r.add('hero.prefs.see', 'что видит партия: {fight, things, me}, каждое да или нет');
    }
    if (((_p = hero.prefs) === null || _p === void 0 ? void 0 : _p.hide) !== undefined) {
        const hide = hero.prefs.hide;
        if (!Array.isArray(hide) || !hide.length || new Set(hide).size !== hide.length || hide.some((x) => typeof x !== 'string' || !/^(item|act):./.test(x)))
            r.add('hero.prefs.hide', 'что партии не показывать: список «item:…» и «act:…» без повторов');
    }
    if (hero.prefs !== undefined && !isObj(hero.prefs))
        r.add('hero.prefs', 'привычки — запись');
    else if (((_q = hero.prefs) === null || _q === void 0 ? void 0 : _q.pins) !== undefined) {
        const pins = hero.prefs.pins;
        if (!Array.isArray(pins) || pins.length > 6)
            r.add('hero.prefs.pins', 'любимые — список до 6');
        else
            pins.forEach((p, i) => {
                if (!isObj(p) || !['act', 'spell', 'atk', 'item', 'skill', 'save'].includes(p.k) || typeof p.id !== 'string' || !p.id)
                    r.add(`hero.prefs.pins[${i}]`, '{k, id}');
            });
    }
    return r.errs;
}
function abilities(r, b) {
    const base = b.base;
    if (!isObj(base) || !D.ABILITIES.every((a) => isInt(base[a])))
        return r.add('build.base', 'шесть целых значений str … cha');
    const vals = D.ABILITIES.map((a) => base[a]);
    if (Object.keys(base).length !== 6)
        r.add('build.base', 'только шесть характеристик');
    if (b.gen === 'buy') {
        if (!vals.every((v) => v >= 8 && v <= 15))
            r.add('build.base', 'покупка: значения 8–15');
        else {
            const cost = vals.reduce((s, v) => s + D.POINT_BUY[v], 0);
            if (cost > D.POINT_BUY_TOTAL)
                r.add('build.base', `покупка: потрачено ${cost} очков, а есть ${D.POINT_BUY_TOTAL}`);
        }
    }
    else if (b.gen === 'array') {
        if ([...vals].sort((x, y) => y - x).join() !== D.STANDARD_ARRAY.join())
            r.add('build.base', `стандартный набор: ${D.STANDARD_ARRAY.join(', ')}`);
    }
    else if (b.gen === 'roll') {
        if (!vals.every((v) => v >= 3 && v <= 18))
            r.add('build.base', 'бросок 4к6: значения 3–18');
    }
    else if (b.gen === 'manual') {
        if (!vals.every((v) => v >= 1 && v <= 30))
            r.add('build.base', 'значения 1–30');
    }
    else
        r.add('build.gen', "способ: 'buy', 'array', 'roll' или 'manual'");
}
const effActs = new WeakMap();
function effActSpells(rules) {
    let list = effActs.get(rules);
    if (!list) {
        list = [...rules.spells.values()].filter((sp) => { var _a, _b; return (_b = (_a = sp.eff) === null || _a === void 0 ? void 0 : _a.acts) === null || _b === void 0 ? void 0 : _b.some((x) => x.eff || x.use); });
        effActs.set(rules, list);
    }
    return list;
}
function state(r, hero, rules, w) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1, _2, _3, _4, _5;
    const s = hero.state;
    if (!shape(r, 'state', s, ['hp'], ['hd', 'slots', 'res', 'cond', 'exh', 'conc', 'concDue', 'fallen', 'act', 'death', 'insp', 'form', 'sum', 'sumRoll', 'turn', 'prep', 'prepOpen', 'pick', 'pickOpen', 'modes', 'modesOpen', 'surge', 'ride', 'emp', 'book', 'dice', 'foes', 'rays', 'slip', 'did', 'blow', 'shot', 'hue', 'wait', 'allies', 'ills', 'souls', 'runes', 'shades', 'met', 'wake', 'store', 'flasks', 'rest', 'shots', 'nock', 'thrown']))
        return;
    if (s.shots !== undefined && !(isObj(s.shots) && Object.entries(s.shots).every(([k, v]) => rules.items.has(k) && isInt(v) && Number(v) > 0)))
        r.add('state.shots', 'ждал {id боеприпаса: сколько выпущено}');
    if (s.thrown !== undefined && typeof s.thrown !== 'string')
        r.add('state.thrown', 'ждал uid метнувшегося оружия');
    if (s.nock !== undefined && !rules.items.has(s.nock))
        r.add('state.nock', 'такого боеприпаса нет');
    if (s.rest !== undefined && !(isObj(s.rest) && ['short', 'long', 'no'].includes(s.rest.k) && (s.rest.hd === undefined || isInt(s.rest.hd)) && (s.rest.done === undefined || Array.isArray(s.rest.done))))
        r.add('state.rest', 'ждал {k: short|long|no, hd?, done?}');
    if (s.wake !== undefined && !(isObj(s.wake) && isObj(s.wake.st) && isObj(s.wake.eq) && isInt(s.wake.dmg)))
        r.add('state.wake', 'ждал {st, eq, dmg}');
    if (s.concDue !== undefined && !(s.conc && Array.isArray(s.concDue) && s.concDue.length && s.concDue.every((x) => isInt(x) && x >= 1)))
        r.add('state.concDue', 'ждал список сложностей, пока держится концентрация');
    if (s.met !== undefined && (!isObj(s.met) || Object.values(s.met).some((v) => !Array.isArray(v) || !v.length || v.some((x) => typeof x !== 'string' || !x))))
        r.add('state.met', 'ждал {умение: [имена целей]}');
    for (const [k, v] of Object.entries(s.dice || {}))
        if (!Array.isArray(v) || !v.every((x) => isInt(x) && x >= 1 && x <= 20))
            r.add(`state.dice.${k}`, 'ждал список чисел 1–20');
    const hpOk = (p, hp) => {
        if (shape(r, p, hp, ['cur', 'temp'], ['from']) && !(isInt(hp.cur) && hp.cur >= 0 && isInt(hp.temp) && hp.temp >= 0))
            r.add(p, 'хиты: целые не меньше 0');
    };
    hpOk('state.hp', s.hp);
    const count = (p, v) => {
        if (!(isInt(v) && v >= 0))
            r.add(p, 'целое не меньше 0');
    };
    const hd = {};
    for (const [id, k] of Object.entries(w.levels)) {
        const die = String((_a = rules.classes.get(id)) === null || _a === void 0 ? void 0 : _a.hd);
        hd[die] = (hd[die] || 0) + k;
    }
    for (const [die, v] of Object.entries(s.hd || {})) {
        if (!(die in hd))
            r.add('state.hd', `костей к${die} у героя нет`);
        else if (!(isInt(v) && v >= 0 && v <= hd[die]))
            r.add(`state.hd.${die}`, `потрачено 0–${hd[die]}`);
    }
    const slots = spellSlots(rules, w.levels, w.subs);
    if (s.slots !== undefined && shape(r, 'state.slots', s.slots, [], ['used', 'extra'])) {
        for (const [lv, v] of Object.entries(s.slots.used || {})) {
            const have = (_b = slots[Number(lv) - 1]) !== null && _b !== void 0 ? _b : 0;
            if (!(isInt(v) && v >= 0))
                r.add(`state.slots.used.${lv}`, 'целое не меньше 0');
            else if (v > have + ((_d = (_c = s.slots.extra) === null || _c === void 0 ? void 0 : _c[lv]) !== null && _d !== void 0 ? _d : 0))
                r.add(`state.slots.used.${lv}`, `потрачено ${v}, а ячеек ${lv} круга ${have}`);
        }
        for (const [lv, v] of Object.entries(s.slots.extra || {})) {
            if (!(isInt(Number(lv)) && Number(lv) >= 1 && Number(lv) <= 9))
                r.add('state.slots.extra', 'круг 1–9');
            count(`state.slots.extra.${lv}`, v);
        }
    }
    const res = new Set();
    const gains = new Set();
    const modes = new Map();
    const acts = new Set();
    const scan = (list) => {
        var _a, _b;
        for (const a of list || []) {
            acts.add(a.id);
            if (a.use)
                res.add(a.id);
            if ((_a = a.use) === null || _a === void 0 ? void 0 : _a.gain)
                gains.add(a.id);
            scan((_b = a.eff) === null || _b === void 0 ? void 0 : _b.acts);
        }
    };
    for (const o of w.owned) {
        for (const x of o.f.res || []) {
            res.add(x.id);
            if (x.gain)
                gains.add(x.id);
        }
        for (const g of o.f.spells || [])
            if (g.use)
                res.add(g.id).add(`${g.id}@${o.f.id}`);
        for (const ch of o.f.choose || [])
            if (ch.use && ((_e = ch.from) === null || _e === void 0 ? void 0 : _e.spells))
                for (const id of w.picked.get(ch.id) || [])
                    res.add(id).add(`${id}@${o.f.id}`);
        for (const m of o.f.modes || [])
            modes.set(m.id, m);
        scan(o.f.acts);
        scan(rowsOf(o.f.table));
    }
    for (const it of ((_f = hero.bag) === null || _f === void 0 ? void 0 : _f.items) || [])
        scan((_g = rules.items.get(it.id)) === null || _g === void 0 ? void 0 : _g.acts);
    for (const sp of effActSpells(rules))
        scan(sp.eff.acts);
    for (const a of s.act || [])
        if (a.src === 'item')
            scan((_l = (_k = (_j = (_h = rules.acts) === null || _h === void 0 ? void 0 : _h.get(a.id)) === null || _j === void 0 ? void 0 : _j.a) === null || _k === void 0 ? void 0 : _k.eff) === null || _l === void 0 ? void 0 : _l.acts);
    const body = s.form ? rules.creatures.get(s.form.id) : undefined;
    for (const k of ['actions', 'bonus', 'reactions'])
        scan(body === null || body === void 0 ? void 0 : body[k]);
    for (const [id, v] of Object.entries(s.res || {})) {
        if (!res.has(id))
            r.add('state.res', `ресурса «${id}» у героя нет`);
        count(`state.res.${id}`, gains.has(id) && typeof v === 'number' ? Math.abs(v) : v);
    }
    if (s.prepOpen !== undefined && s.prepOpen !== true)
        r.add('state.prepOpen', 'ждал true: подготовку ещё можно сменить');
    if (s.pick !== undefined) {
        if (!isObj(s.pick))
            r.add('state.pick', 'ждал {выбор: ответ}');
        else
            for (const id of Object.keys(s.pick))
                if (![].concat((_o = (_m = rules.choices.get(id)) === null || _m === void 0 ? void 0 : _m.c.swap) !== null && _o !== void 0 ? _o : []).some((x) => x === 'long' || x === 'act') || !w.picked.has(id))
                    r.add(`state.pick.${id}`, 'такого выбора после отдыха у героя нет');
    }
    if (s.pickOpen !== undefined && !(Array.isArray(s.pickOpen) && s.pickOpen.every((id) => rules.choices.has(id))))
        r.add('state.pickOpen', 'ждал список выборов');
    if (s.modesOpen !== undefined && !(Array.isArray(s.modesOpen) && s.modesOpen.every((id) => modes.has(id))))
        r.add('state.modesOpen', 'ждал список режимов героя');
    for (const [id, v] of Object.entries(s.modes || {})) {
        const m = modes.get(id);
        if (!m)
            r.add('state.modes', `режима «${id}» у героя нет`);
        else if (!m.opts.some((o) => o.id === v))
            r.add(`state.modes.${id}`, `варианта «${v}» нет`);
    }
    const seen = new Set();
    for (const [j, c] of (s.cond || []).entries()) {
        const p = `state.cond[${j}]`;
        if (!shape(r, p, c, ['id'], ['src', 'left', 'by', 'far', 'sp']))
            continue;
        if (!(c.id in D.CONDITIONS) || c.id === 'exhaustion')
            r.add(p, `состояния «${c.id}» нет (истощение — state.exh)`);
        const key = `${c.id}|${c.src === 'zero' ? 'zero' : ''}|${c.by || ''}`;
        if (seen.has(key))
            r.add(p, `«${c.id}» уже есть`);
        seen.add(key);
    }
    if (s.ills !== undefined && !(Array.isArray(s.ills) && s.ills.length && new Set(s.ills).size === s.ills.length && s.ills.every((x) => typeof x === 'string' && x.trim() && x.length <= 40)))
        r.add('state.ills', 'болезни: названия до 40 знаков, без повторов');
    if (s.souls !== undefined && !(Array.isArray(s.souls) && s.souls.some(Boolean) && s.souls.every((x) => typeof x === 'string' && x === x.trim() && x.length <= 40)))
        r.add('state.souls', 'души: имена до 40 знаков, хоть одно не пустое');
    if (s.store !== undefined && shape(r, 'state.store', s.store, [], ['uid', 'off'])) {
        if (s.store.uid !== undefined && !(typeof s.store.uid === 'string' && s.store.uid))
            r.add('state.store.uid', 'uid вещи или other');
        if (s.store.off !== undefined && s.store.off !== true)
            r.add('state.store.off', 'только true');
    }
    if (s.flasks !== undefined && !(Array.isArray(s.flasks) && s.flasks.length && s.flasks.every((x) => acts.has(x))))
        r.add('state.flasks', 'ждал список отданных эликсиров');
    if (s.runes !== undefined) {
        const on = isObj(s.runes) ? Object.values(s.runes).filter((x) => x !== '') : [];
        if (!isObj(s.runes) || Object.entries(s.runes).some(([id, x]) => { var _a; return ((_a = rules.options.get(id)) === null || _a === void 0 ? void 0 : _a.grp) !== 'rune' || typeof x !== 'string'; }) || new Set(on).size !== on.length)
            r.add('state.runes', 'руны на вещах: {руна: uid вещи}, на одной вещи одна');
    }
    if (s.shades !== undefined && !(Array.isArray(s.shades) && s.shades.length && s.shades.length <= 30 && s.shades.every((x) => isObj(x) && typeof x.n === 'string' && x.n.length <= 40 && typeof x.know === 'string' && x.know.length <= 600)))
        r.add('state.shades', 'записи о тенях: до 30, {n до 40 знаков, know до 600}');
    if (s.exh !== undefined && !(isInt(s.exh) && s.exh >= 0 && s.exh <= 6))
        r.add('state.exh', 'истощение 0–6');
    const known = (id) => rules.spells.has(id) || acts.has(id) || rules.acts.has(id) || D.BASIC_ACTS.some((x) => x.id === id);
    if (s.conc != null && shape(r, 'state.conc', s.conc, ['id'], ['slot'])) {
        if (!known(s.conc.id))
            r.add('state.conc', `«${s.conc.id}» — нет такого заклинания или умения`);
        if (s.conc.slot !== undefined && !(isInt(s.conc.slot) && s.conc.slot >= 1 && s.conc.slot <= 9))
            r.add('state.conc.slot', 'круг 1–9');
    }
    const foeIds = new Set();
    if (s.emp !== undefined && !(s.emp && typeof s.emp.spell === 'string' && Number.isInteger(s.emp.left) && s.emp.left >= 0))
        r.add('state.emp', 'ждал {spell, left}: сколько костей Усиленного заклинания осталось лучам');
    if (s.ride !== undefined && !(s.ride && typeof s.ride.with === 'string' && typeof s.ride.by === 'string' && Array.isArray(s.ride.d)))
        r.add('state.ride', 'ждал {with, by, d}: кость к урону брошенной атаки');
    if (s.blow !== undefined) {
        const y = s.blow;
        if (!y || typeof y !== 'object' || typeof y.act !== 'string' || !Number.isInteger(y.n) || y.n < 1 || !y.more || typeof y.more !== 'object')
            r.add('state.blow', 'ждал {act, n, more}: удар вещью, чей урон ещё не бросили');
    }
    if (s.shot !== undefined) {
        const y = s.shot;
        if (!y || typeof y !== 'object' || typeof y.spell !== 'string' || !Number.isInteger(y.slot) || !y.own || typeof y.own !== 'object')
            r.add('state.shot', 'ждал {spell, slot, own}: атака заклинания, наложенного вещью');
    }
    if (s.did !== undefined && !(Array.isArray(s.did) && s.did.length && s.did.every((x) => typeof x === 'string')))
        r.add('state.did', 'ждал список id умений');
    if (s.wait !== undefined && (!isObj(s.wait) || Object.values(s.wait).some((x) => !isInt(x) || x < 1)))
        r.add('state.wait', 'ждал {умение: отдыхов}');
    if (s.hue !== undefined && (!isObj(s.hue) || [s.hue.spell, s.hue.from, s.hue.to].some((x) => typeof x !== 'string' || !x)))
        r.add('state.hue', 'ждал {spell, from, to}');
    if (s.slip !== undefined && !(isObj(s.slip) && isObj(s.slip.act) && typeof s.slip.act.id === 'string' && (s.slip.conc === undefined || isObj(s.slip.conc))))
        r.add('state.slip', 'ждал {act, conc}');
    if (s.rays !== undefined) {
        const y = s.rays;
        if (!y || typeof y !== 'object' || typeof y.spell !== 'string' || !Number.isInteger(y.left) || !Number.isInteger(y.n) || y.left < 1 || y.left > y.n)
            r.add('state.rays', 'ждал {spell, left, n}: лучи заклинания, которые ещё не бросили');
        else if (rules && !((_q = (_p = rules.spells) === null || _p === void 0 ? void 0 : _p.get) === null || _q === void 0 ? void 0 : _q.call(_p, y.spell)))
            r.add('state.rays.spell', `заклинания «${y.spell}» нет в правилах`);
    }
    if (s.foes !== undefined) {
        if (!Array.isArray(s.foes))
            r.add('state.foes', 'ждал список целей');
        else {
            for (const [j, f] of s.foes.entries()) {
                const p = `state.foes[${j}]`;
                if (!shape(r, p, f, ['id', 'n'], ['down', 'hp', 'ac', 'cond', 'kind', 'res', 'vul', 'imm', 'surp', 'acted']))
                    continue;
                if (f.hp !== undefined && !(f.hp && isInt(f.hp.cur) && isInt(f.hp.max) && f.hp.max >= 1 && f.hp.cur >= 0 && f.hp.cur <= f.hp.max))
                    r.add(p + '.hp', 'хиты цели: {cur, max}, 0 ≤ cur ≤ max');
                if (f.ac !== undefined && !(isInt(f.ac) && f.ac >= 1))
                    r.add(p + '.ac', 'класс доспеха: целое от 1');
                if (f.cond !== undefined && !(Array.isArray(f.cond) && f.cond.every((x) => x in D.CONDITIONS && x !== 'exhaustion')))
                    r.add(p + '.cond', 'состояния: список из 14');
                if (f.kind !== undefined && !(f.kind in D.CREATURE_TYPES))
                    r.add(p + '.kind', 'вид существа из словаря');
                for (const k of ['res', 'vul', 'imm'])
                    if (f[k] !== undefined && !(Array.isArray(f[k]) && f[k].every((x) => x in D.DAMAGE)))
                        r.add(`${p}.${k}`, 'виды урона списком');
                for (const k of ['surp', 'acted'])
                    if (f[k] !== undefined && f[k] !== true)
                        r.add(`${p}.${k}`, 'только true');
                if (typeof f.id !== 'string' || !/^f[1-9][0-9]*$/.test(f.id))
                    r.add(p + '.id', 'id цели: f1, f2 …');
                else if (foeIds.has(f.id))
                    r.add(p + '.id', `цель «${f.id}» дважды`);
                foeIds.add(f.id);
                if (typeof f.n !== 'string' || !f.n.trim() || f.n.length > 40)
                    r.add(p + '.n', 'имя цели: 1–40 знаков');
                if (f.down !== undefined && f.down !== true)
                    r.add(p + '.down', 'только true');
            }
        }
    }
    const allyIds = new Set();
    if (s.allies !== undefined) {
        if (!Array.isArray(s.allies))
            r.add('state.allies', 'ждал список союзников');
        else {
            for (const [j, a] of s.allies.entries()) {
                const p = `state.allies[${j}]`;
                if (!shape(r, p, a, ['id', 'n'], ['hp', 'ac', 'cond', 'eff', 'live']))
                    continue;
                if (typeof a.id !== 'string' || !/^a[1-9][0-9]*$/.test(a.id))
                    r.add(p + '.id', 'id союзника: a1, a2 …');
                else if (allyIds.has(a.id))
                    r.add(p + '.id', `союзник «${a.id}» дважды`);
                allyIds.add(a.id);
                if (typeof a.n !== 'string' || !a.n.trim() || a.n.length > 40)
                    r.add(p + '.n', 'имя союзника: 1–40 знаков');
                if (a.hp !== undefined && !(a.hp && isInt(a.hp.cur) && isInt(a.hp.max) && a.hp.max >= 1 && a.hp.cur >= 0 && a.hp.cur <= a.hp.max && (a.hp.temp === undefined || (isInt(a.hp.temp) && a.hp.temp >= 0))))
                    r.add(p + '.hp', 'хиты союзника: {cur, max, temp?}');
                if (a.ac !== undefined && !(isInt(a.ac) && a.ac >= 1))
                    r.add(p + '.ac', 'класс доспеха: целое от 1');
                if (a.cond !== undefined && !(Array.isArray(a.cond) && a.cond.every((x) => x in D.CONDITIONS && x !== 'exhaustion')))
                    r.add(p + '.cond', 'состояния: список из 14');
                if (a.eff !== undefined && !(Array.isArray(a.eff) && a.eff.every((x) => x && typeof x.n === 'string' && x.n.trim())))
                    r.add(p + '.eff', 'эффекты: [{n, by?}]');
                if (a.live !== undefined && !(a.live && typeof a.live.hero === 'string' && typeof a.live.at === 'string'))
                    r.add(p + '.live', 'живая связь: {hero, at}');
            }
        }
    }
    for (const [j, a] of (s.act || []).entries()) {
        if (((_r = a === null || a === void 0 ? void 0 : a.opts) === null || _r === void 0 ? void 0 : _r.part) !== undefined && !(a.opts.part in D.ARMOR_PARTS && typeof a.opts.uid === 'string'))
            r.add(`state.act[${j}].opts.part`, 'часть доспеха, вместе с uid');
        if (((_s = a === null || a === void 0 ? void 0 : a.opts) === null || _s === void 0 ? void 0 : _s.foe) !== undefined && !foeIds.has(a.opts.foe))
            r.add(`state.act[${j}].opts.foe`, `цели «${a.opts.foe}» нет в state.foes`);
        if (((_t = a === null || a === void 0 ? void 0 : a.opts) === null || _t === void 0 ? void 0 : _t.foe2) !== undefined && !(foeIds.has(a.opts.foe2) && a.opts.foe && a.opts.foe2 !== a.opts.foe))
            r.add(`state.act[${j}].opts.foe2`, 'вторая цель метки: другая цель из state.foes, вместе с foe');
        if (((_u = a === null || a === void 0 ? void 0 : a.opts) === null || _u === void 0 ? void 0 : _u.foes) !== undefined && !(Array.isArray(a.opts.foes) && a.opts.foes.every((x) => typeof x === 'string' && /^f[1-9][0-9]*$/.test(x))))
            r.add(`state.act[${j}].opts.foes`, 'цели эффекта: f1, f2 …');
        if (((_v = a === null || a === void 0 ? void 0 : a.opts) === null || _v === void 0 ? void 0 : _v.fcond) !== undefined && !(Array.isArray(a.opts.fcond) && a.opts.fcond.every((x) => x in D.CONDITIONS)))
            r.add(`state.act[${j}].opts.fcond`, 'состояния эффекта на целях');
        if (((_w = a === null || a === void 0 ? void 0 : a.opts) === null || _w === void 0 ? void 0 : _w.allies) !== undefined && !(Array.isArray(a.opts.allies) && a.opts.allies.every((x) => allyIds.has(x))))
            r.add(`state.act[${j}].opts.allies`, 'союзники эффекта — из state.allies');
    }
    let concActs = 0;
    for (const [j, a] of (s.act || []).entries()) {
        const p = `state.act[${j}]`;
        if (!shape(r, p, a, ['id', 'src'], ['slot', 'left', 'conc', 'opts', 'spell', 'n', 'by', 'held', 'gift', 'die', 'num', 'go']))
            continue;
        if (a.go !== undefined && a.go !== true)
            r.add(`${p}.go`, 'только true');
        if (a.src === 'other') {
            if (a.spell !== undefined && !rules.spells.has(a.spell))
                r.add(p, `заклинания «${a.spell}» нет`);
            if (a.spell === undefined && !(typeof a.n === 'string' && a.n.trim()))
                r.add(p, 'эффект от другого: spell или n');
            if (a.conc)
                r.add(p, 'концентрацию эффекта от другого держит не герой: conc не ставится');
            if (a.gift !== undefined && !(a.gift in D.GIFTS))
                r.add(`${p}.gift`, `дара «${a.gift}» нет (dict.GIFTS)`);
            const g = a.gift !== undefined ? (D.GIFTS)[a.gift] : undefined;
            if (g && (g.dice ? !g.dice.includes(a.die) : a.die !== undefined))
                r.add(`${p}.die`, 'кость дара: из dict.GIFTS');
            if (g && (g.nums ? !g.nums.includes(a.num) : a.num !== undefined))
                r.add(`${p}.num`, 'число дара: из dict.GIFTS');
            if (a.gift === undefined && (a.die !== undefined || a.num !== undefined))
                r.add(`${p}.die`, 'кость и число только у дара (gift)');
            continue;
        }
        for (const k of ['spell', 'n', 'by', 'held', 'gift', 'die', 'num'])
            if (a[k] !== undefined)
                r.add(`${p}.${k}`, "только у эффекта от другого (src 'other')");
        if (a.src === 'spell' && !rules.spells.has(a.id))
            r.add(p, `заклинания «${a.id}» нет`);
        else if (a.src === 'act' && !acts.has(a.id))
            r.add(p, `умения «${a.id}» у героя нет`);
        else if (a.src === 'item' && !rules.acts.has(a.id))
            r.add(p, `действия вещи «${a.id}» нет`);
        else if (a.src === 'basic' && !D.BASIC_ACTS.some((x) => x.id === a.id))
            r.add(p, `общего действия «${a.id}» нет (dict.BASIC_ACTS)`);
        else if (!['spell', 'act', 'item', 'basic'].includes(a.src))
            r.add(p, "src: 'spell', 'act', 'item', 'basic' или 'other'");
        if (a.conc) {
            concActs++;
            if (((_x = s.conc) === null || _x === void 0 ? void 0 : _x.id) !== a.id)
                r.add(p, 'эффект с концентрацией, а state.conc о другом');
        }
    }
    if (concActs > 1)
        r.add('state.act', 'концентрация только на одном');
    if (s.conc != null && !concActs)
        r.add('state.conc', 'концентрация есть, а действующего эффекта с conc нет в state.act');
    if (s.death !== undefined && shape(r, 'state.death', s.death, ['ok', 'fail'], ['stable', 'dead'])) {
        if (!(isInt(s.death.ok) && s.death.ok >= 0 && s.death.ok <= 3 && isInt(s.death.fail) && s.death.fail >= 0 && s.death.fail <= 3))
            r.add('state.death', 'успехи и провалы 0–3');
    }
    if (s.insp !== undefined)
        count('state.insp', s.insp);
    if (s.surge != null && shape(r, 'state.surge', s.surge, ['table', 'rolls'], ['again', 'due', 'auto'])) {
        const t = (_y = rules.tables.get(s.surge.table)) === null || _y === void 0 ? void 0 : _y.t;
        if (!t)
            r.add('state.surge.table', `таблицы «${s.surge.table}» нет`);
        if (!Array.isArray(s.surge.rolls) || (!s.surge.rolls.length && s.surge.due !== true) || s.surge.rolls.length > 2 || !s.surge.rolls.every((v) => { var _a; return isInt(v) && v >= 1 && v <= ((_a = t === null || t === void 0 ? void 0 : t.die) !== null && _a !== void 0 ? _a : 100); })) {
            r.add('state.surge.rolls', 'одно или два выпавших на кости таблицы');
        }
    }
    if (s.form != null && shape(r, 'state.form', s.form, ['id', 'via'], ['hp', 'left', 'by', 'gear', 'rc', 'kind', 'hardy'])) {
        if (s.form.hardy !== undefined && s.form.hardy !== true)
            r.add('state.form.hardy', 'только true');
        if (s.form.kind !== undefined && !rules.forms.kinds[s.form.kind])
            r.add('state.form.kind', `вида облика «${s.form.kind}» нет`);
        if (!rules.creatures.has(s.form.id))
            r.add('state.form', `существа «${s.form.id}» нет`);
        if (s.form.gear !== undefined && s.form.gear !== 'on' && s.form.gear !== 'melt')
            r.add('state.form.gear', 'on (надето) или melt (слилось)');
        if (s.form.rc !== undefined && !(Array.isArray(s.form.rc) && s.form.rc.every((x) => rules.acts.has(x))))
            r.add('state.form.rc', 'список действий существа, что перезаряжаются');
        if (!acts.has(s.form.via) && !rules.spells.has(s.form.via) && ((_1 = (_0 = (_z = rules.acts) === null || _z === void 0 ? void 0 : _z.get(s.form.via)) === null || _0 === void 0 ? void 0 : _0.owner) === null || _1 === void 0 ? void 0 : _1.kind) !== 'item')
            r.add('state.form.via', `«${s.form.via}» — у героя нет такого умения или заклинания`);
        if (s.form.hp !== undefined)
            hpOk('state.form.hp', s.form.hp);
    }
    const uids = new Set();
    for (const [j, x] of (s.sum || []).entries()) {
        const p = `state.sum[${j}]`;
        if (!shape(r, p, x, ['uid', 'id', 'via', 'hp'], ['opts', 'slot', 'cls', 'pick', 'turn', 'order', 'on', 'used', 'ord', 'go', 'cond', 'uses', 'rc', 'hpMax',
            'kind', 'group', 'as', 'pb', 'hpMin', 'atks', 'chain', 'invest', 'move', 'ride', 'away', 'lim', 'atkOk', 'loose', 'free', 'named', 'met', 'left', 'add', 'hitAdd', 'dmgAdd', 'dmgT', 'ctrl', 'wild', 'plus', 'pool', 'ab']))
            continue;
        if (x.ab !== undefined && !D.ABILITIES.includes(x.ab))
            r.add(p + '.ab', 'характеристика заклинания, которым призван');
        if (x.kind !== undefined && !(x.kind in D.SUMMON_KINDS))
            r.add(p + '.kind', `«${x.kind}» — нет такого вида призванного`);
        if (x.as !== undefined && !(x.as in D.CREATURE_TYPES))
            r.add(p + '.as', `«${x.as}» — нет такого вида существа`);
        if (x.lim !== undefined && !['move', 'attack'].includes(x.lim))
            r.add(p + '.lim', 'приказ: move или attack');
        if (x.atkOk !== undefined && !['react', 'turn'].includes(x.atkOk))
            r.add(p + '.atkOk', 'атака фамильяра: react или turn');
        for (const k of ['pb', 'chain', 'invest', 'ride', 'away', 'loose', 'free', 'wild', 'named', 'met'])
            if (x[k] !== undefined && x[k] !== true)
                r.add(`${p}.${k}`, 'только true');
        if (x.move !== undefined && !['fly', 'swim'].includes(x.move))
            r.add(p + '.move', 'скорость фамильяра: fly или swim');
        if (x.ctrl !== undefined && !/^\d+ (round|min|h|d)$/.test(String(x.ctrl)))
            r.add(p + '.ctrl', 'срок власти: «24 h»');
        if (x.add !== undefined && typeof x.add !== 'string' && !isInt(x.add))
            r.add(p + '.add', 'прибавка к атакам и урону: формула');
        if (x.hitAdd !== undefined && typeof x.hitAdd !== 'string' && !isInt(x.hitAdd))
            r.add(p + '.hitAdd', 'прибавка только к атакам: формула');
        if (x.plus !== undefined && !(isInt(x.plus) && x.plus >= 0))
            r.add(p + '.plus', 'хиты, которыми поделился герой: целое число');
        if (x.pool !== undefined && !(isInt(x.pool) && x.pool >= 0))
            r.add(p + '.pool', 'потрачено из запаса существа: целое число');
        if (x.slot !== undefined && !(isInt(x.slot) && x.slot >= 0 && x.slot <= 9))
            r.add(p + '.slot', 'круг 0–9');
        if (x.turn !== undefined && !(x.turn in D.SUMMON_TURNS))
            r.add(p + '.turn', `«${x.turn}» — нет такого правила хода`);
        if (x.order !== undefined && !(x.order in D.SUMMON_ORDERS))
            r.add(p + '.order', `«${x.order}» — нет такого приказа`);
        for (const k of x.cond || [])
            if (!(k in D.CONDITIONS))
                r.add(p + '.cond', `состояния «${k}» нет`);
        if (uids.has(x.uid))
            r.add(p, `uid «${x.uid}» повторяется`);
        uids.add(x.uid);
        if (!rules.creatures.has(x.id))
            r.add(p, `существа «${x.id}» нет`);
        if (!acts.has(x.via) && !rules.spells.has(x.via) && !['item', 'spell'].includes((_4 = (_3 = (_2 = rules.acts) === null || _2 === void 0 ? void 0 : _2.get(x.via)) === null || _3 === void 0 ? void 0 : _3.owner) === null || _4 === void 0 ? void 0 : _4.kind))
            r.add(p + '.via', `«${x.via}» — у героя нет такого умения или заклинания`);
        if (x.left !== undefined && !/^\d+ (round|min|h)$/.test(String(x.left)))
            r.add(p + '.left', 'срок: «3 round», «10 min», «1 h»');
        hpOk(p + '.hp', x.hp);
    }
    for (const [via, f] of Object.entries(s.fallen || {})) {
        const p = `state.fallen.${via}`;
        if (!isObj(f) || !rules.creatures.has(f.id) || f.via !== via)
            r.add(p, 'ждал погибшего призванного: {id, via, left}');
        else if (!/^\d+ (round|min|h)$/.test(String(f.left)))
            r.add(p + '.left', 'срок: «1 h»');
    }
    for (const [via, g] of Object.entries(s.sumRoll || {})) {
        const p = `state.sumRoll.${via}`;
        if (!shape(r, p, g, ['d', 'cr', 'n'], ['slot', 'cls']))
            continue;
        if (!rules.spells.has(via) && !acts.has(via))
            r.add(p, `«${via}» — у героя нет такого заклинания`);
        if (!(isInt(g.n) && g.n > 0))
            r.add(p + '.n', 'сколько — целое больше 0');
    }
    if (s.turn != null && shape(r, 'state.turn', s.turn, ['round'], ['init', 'used', 'me', 'surp', 'second', 'was', 'fury']) && !(isInt(s.turn.round) && s.turn.round >= 0))
        r.add('state.turn.round', 'раунд с 0');
    const fury = (_5 = s.turn) === null || _5 === void 0 ? void 0 : _5.fury;
    if (fury !== undefined && !(isObj(fury) && Object.keys(fury).length && Object.keys(fury).every((k) => k === 'atk' || k === 'hurt') && (fury.atk === undefined || typeof fury.atk === 'string') && (fury.hurt === undefined || fury.hurt === true)))
        r.add('state.turn.fury', 'ждал {atk?, hurt?}');
    const tomes = s.book ? tomesOf(w) : {};
    for (const [cid, list] of Object.entries(s.book || {})) {
        const p = `state.book.${cid}`;
        const k = w.levels[cid];
        const cast = castOf(rules, cid, w.subs[cid]);
        const tome = tomes[cid];
        if (!tome && (!k || (cast === null || cast === void 0 ? void 0 : cast.kind) !== 'book')) {
            r.add(p, `«${cid}» — у героя нет книги заклинаний`);
            continue;
        }
        if (!Array.isArray(list)) {
            r.add(p, 'ждал список заклинаний');
            continue;
        }
        const max = tome ? tome.max : maxSpellLvl(cast, rules.classes.get(cid), k);
        const fromLevels = new Set(tome ? tome.base : bookOf(w, cid));
        const adds = tome ? new Set() : classAdds(w.owned, cast.list);
        const fits = tome ? (sp) => !!sp.ritual && (tome.lists === 'any' || wasOnList(hero, rules, sp, tome.lists, adds)) : (sp) => wasOnList(hero, rules, sp, cast.list, adds) || (cid === 'wizard' && takenSpells(rules).has(sp.id));
        const once = new Set();
        const twice = new Set();
        for (const id of list)
            if (id === id)
                (once.has(id) ? twice : once).add(id);
        for (const id of list) {
            const sp = rules.spells.get(id);
            if (!sp)
                r.add(p, `заклинания «${id}» нет`);
            else if (!fits(sp))
                r.add(p, tome ? `«${id}» — не ритуал из списков этой книги` : `«${id}» нет в списке «${cast.list}»`);
            else if (sp.lvl < 1 || sp.lvl > max)
                r.add(p, `«${id}» ${sp.lvl} круга, а переписать можно 1–${max}`);
            if (twice.has(id) || fromLevels.has(id))
                r.add(p, `«${id}» уже есть в книге`);
        }
    }
    for (const [cid, list] of Object.entries(s.prep || {})) {
        const p = `state.prep.${cid}`;
        const k = w.levels[cid];
        const cls = rules.classes.get(cid);
        const cast = castOf(rules, cid, w.subs[cid]);
        if (!k || !cast || (cast.kind !== 'prepared' && cast.kind !== 'book')) {
            r.add(p, `«${cid}» — у героя нет такого готовящего класса`);
            continue;
        }
        if (!Array.isArray(list)) {
            r.add(p, 'ждал список заклинаний');
            continue;
        }
        const max = maxSpellLvl(cast, cls, k);
        const book = cast.kind === 'book' ? new Set(bookOf(w, cid, s)) : null;
        const adds = classAdds(w.owned, cast.list);
        for (const id of list) {
            const sp = rules.spells.get(id);
            if (book) {
                if (!sp)
                    r.add(p, `заклинания «${id}» нет`);
                else if (!book.has(id))
                    r.add(p, `«${id}» нет в книге заклинаний: сначала перепишите его (book.copy)`);
                else if (sp.lvl < 1 || sp.lvl > max)
                    r.add(p, `«${id}» ${sp.lvl} круга, а готовить можно 1–${max}`);
            }
            else if (!sp)
                r.add(p, `заклинания «${id}» нет`);
            else if (!wasOnList(hero, rules, sp, cast.list, adds))
                r.add(p, `«${id}» нет в списке «${cast.list}»`);
            else if (sp.lvl < 1 || sp.lvl > max)
                r.add(p, `«${id}» ${sp.lvl} круга, а готовить можно 1–${max}`);
            if (list.indexOf(id) !== list.lastIndexOf(id))
                r.add(p, `«${id}» дважды`);
        }
        const always = new Set(alwaysPrepared(w, cid));
        const own = list.filter((id) => !always.has(id));
        const lim = prepLimit(rules, w, cid);
        if (lim !== null && own.length > lim)
            r.add(p, `подготовлено ${own.length}, а больше ${lim} не бывает ни с какой вещью`);
    }
}
function attuneMax(rules, w) {
    let max = 3;
    for (const [cid, k] of Object.entries(w.levels || {})) {
        const cls = rules.classes.get(cid);
        if (!cls)
            continue;
        for (const [f] of featuresAt(rules, cls, (k))) {
            for (const m of f.mods || [])
                if (m.k === 'x.attune' && typeof m.v === 'number')
                    max = Math.max(max, m.v);
        }
    }
    return max;
}
function bag(r, hero, rules, attMax = 3) {
    const g = hero.bag;
    if (!shape(r, 'bag', g, ['items', 'money'], []))
        return;
    if (!Array.isArray(g.items))
        return r.add('bag.items', 'ждал список');
    const byUid = new Map();
    for (const it of g.items)
        if (it && typeof it.uid === 'string')
            byUid.set(it.uid, it);
    const slots = new Map();
    let att = 0;
    g.items.forEach((it, j) => {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u;
        const p = `bag.items[${j}]`;
        if (!shape(r, p, it, ['uid'], ['id', 'name', 'n', 'eq', 'att', 'ch', 'base', 'in', 'note', 'comp', 'hid', 'mg', 'price', 'found', 'sp', 'cu', 'rdy', 'away', 'via', 'kin', 'sum']))
            return;
        if (it.sum !== undefined && !(isInt(it.sum) && it.sum >= 0))
            r.add(p + '.sum', 'сколько зарядов вещь приняла за всё время: целое');
        if (it.hid !== undefined && it.hid !== true)
            r.add(p + '.hid', 'true: находка не изучена');
        if (it.kin !== undefined && !(((_a = rules.items.get(it.id)) === null || _a === void 0 ? void 0 : _a.acts) || []).some((a) => a.kins && it.kin in a.kins.from))
            r.add(p + '.kin', 'такого вида у этой вещи нет');
        if (it.via !== undefined && !((_d = (_c = (_b = rules.acts.get(it.via)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.eff) === null || _d === void 0 ? void 0 : _d.gives) && !((_h = (_g = (_f = (_e = rules.acts.get(it.via)) === null || _e === void 0 ? void 0 : _e.a) === null || _f === void 0 ? void 0 : _f.eff) === null || _g === void 0 ? void 0 : _g.weapon) === null || _h === void 0 ? void 0 : _h.make) && !(((_k = (_j = rules.acts.get(it.via)) === null || _j === void 0 ? void 0 : _j.a) === null || _k === void 0 ? void 0 : _k.give) && ((_m = (_l = rules.acts.get(it.via)) === null || _l === void 0 ? void 0 : _l.a) === null || _m === void 0 ? void 0 : _m.eff)))
            r.add(p + '.via', 'какое вливание создало эту копию вещи');
        if (it.cu !== undefined && it.cu !== true)
            r.add(p + '.cu', 'true: проклятие вещи сработало');
        if (it.mg !== undefined && typeof it.mg !== 'boolean')
            r.add(p + '.mg', 'волшебная: да/нет');
        if (it.price !== undefined && !(typeof it.price === 'number' && it.price >= 0))
            r.add(p + '.price', 'цена в зм за штуку, 0 и больше');
        if (it.found !== undefined && (typeof it.found !== 'string' || !it.found))
            r.add(p + '.found', 'как называлась находка, строкой');
        if (it.sp !== undefined && !rules.spells.has(it.sp))
            r.add(p + '.sp', `заклинания «${it.sp}» нет в правилах`);
        if (it.comp !== undefined && !((_p = (_o = rules.spells.get(it.comp)) === null || _o === void 0 ? void 0 : _o.mat) === null || _p === void 0 ? void 0 : _p.gp))
            r.add(p + '.comp', `у заклинания «${it.comp}» нет компонента с ценой`);
        if (g.items.filter((x) => (x === null || x === void 0 ? void 0 : x.uid) === it.uid).length > 1)
            r.add(p, `uid «${it.uid}» повторяется`);
        const rec = it.id !== undefined ? rules.items.get(it.id) : null;
        if (it.id !== undefined && !rec)
            r.add(p, `вещи «${it.id}» нет в правилах`);
        if (it.id === undefined && (typeof it.name !== 'string' || !it.name))
            r.add(p, 'своей вещи нужно имя name');
        if (it.n !== undefined && !(isInt(it.n) && it.n >= 1))
            r.add(p + '.n', 'сколько штук: 1 и больше');
        if (it.ch !== undefined && !(isInt(it.ch) && it.ch >= 0))
            r.add(p + '.ch', 'потрачено зарядов: целое');
        if (it.base !== undefined && !rules.items.has(it.base))
            r.add(p + '.base', `основы «${it.base}» нет`);
        const cat = (_s = (_q = rec === null || rec === void 0 ? void 0 : rec.cat) !== null && _q !== void 0 ? _q : (it.base ? (_r = rules.items.get(it.base)) === null || _r === void 0 ? void 0 : _r.cat : undefined)) !== null && _s !== void 0 ? _s : (_t = rec === null || rec === void 0 ? void 0 : rec.base) === null || _t === void 0 ? void 0 : _t.cat;
        if (it.eq !== undefined) {
            if (!D.EQ_SLOTS.includes(it.eq))
                r.add(p + '.eq', `места «${it.eq}» нет (dict.EQ_SLOTS)`);
            if (cat === 'armor' && it.eq !== 'armor')
                r.add(p + '.eq', 'доспех надевают в armor');
            if (cat === 'shield' && it.eq !== 'shield')
                r.add(p + '.eq', 'щит держат в shield');
            if (cat === 'weapon' && !['main', 'off', 'both'].includes(it.eq))
                r.add(p + '.eq', 'оружие держат в main, off или both');
            if (it.eq === 'armor' && cat !== undefined && cat !== 'armor')
                r.add(p + '.eq', 'в armor только доспех');
            if (it.eq !== 'worn') {
                for (const want of it.eq === 'both' ? ['main', 'off', 'both'] : it.eq === 'main' || it.eq === 'off' ? [it.eq, 'both'] : [it.eq]) {
                    if (slots.has(want))
                        r.add(p + '.eq', `место «${it.eq}» уже занято вещью «${slots.get(want)}»`);
                }
                slots.set(it.eq, it.uid);
            }
            if (it.in !== undefined)
                r.add(p, 'надетая вещь не лежит в сумке');
        }
        if (it.att !== undefined) {
            if (typeof it.att !== 'boolean')
                r.add(p + '.att', 'да/нет');
            if (it.att) {
                att++;
                if (rec && !((_u = rec.magic) === null || _u === void 0 ? void 0 : _u.attune))
                    r.add(p + '.att', 'на эту вещь настраиваться не нужно');
            }
        }
        if (it.in !== undefined) {
            if (!byUid.has(it.in) || it.in === it.uid)
                r.add(p + '.in', `сумки «${it.in}» нет`);
            let cur = it, hops = 0;
            while ((cur === null || cur === void 0 ? void 0 : cur.in) !== undefined && hops++ <= g.items.length)
                cur = byUid.get(cur.in);
            if (hops > g.items.length)
                r.add(p + '.in', 'вещи лежат друг в друге по кругу');
        }
    });
    if (att > attMax)
        r.add('bag.items', `настроено ${att} вещей, а можно ${attMax}`);
    if (!isObj(g.money))
        return r.add('bag.money', 'ждал {gp: 10, …}');
    for (const [k, v] of Object.entries(g.money)) {
        if (!(k in D.COINS))
            r.add('bag.money', `монеты «${k}» нет: cp, sp, ep, gp, pp`);
        else if (!(isInt(v) && v >= 0))
            r.add(`bag.money.${k}`, 'целое не меньше 0');
    }
}
export function sharedSwap(rules, c, owned) {
    var _a, _b;
    if (rules.choices.has(c))
        return undefined;
    return (_b = (((_a = owned.find((x) => x.id === c)) === null || _a === void 0 ? void 0 : _a.f.spells) || []).find((g) => { var _a; return (_a = g.swap) === null || _a === void 0 ? void 0 : _a.with; })) === null || _b === void 0 ? void 0 : _b.swap.with;
}
