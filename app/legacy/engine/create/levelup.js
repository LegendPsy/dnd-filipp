// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/create/levelup.js
import * as D from '../format/dict.js';
import { makeRules } from '../format/check.js';
import { gmNow } from '../format/gm.js';
import { withPicks } from '../core/table.js';
import { walkHero, checkHero, slotTop, sharedSwap, grpFits, ownLists, asiFrom } from '../format/hero.js';
import { derive, hdAvg } from '../core/derive.js';
import { grownRoll } from '../core/things.js';
import { cryptoSource } from '../core/dice.js';
import { enough, EVEN, mayTake, offered, onList, tableOf, campaignOf } from '../format/allow.js';
import { beings } from '../format/kin.js';
import { grown } from './grown.js';
import { uselessOf, wantsProf } from './useless.js';
class Sink {
    constructor() {
        this.errs = [];
    }
    add(p, m) {
        this.errs.push(`${p}: ${m}`);
    }
    soft(p, m) {
        this.add(p, m);
    }
}
const asList = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);
const featOf = (v) => (typeof v === 'string' ? v : v && typeof v === 'object' && !Array.isArray(v) ? v.feat : undefined);
const KEEP = 80;
export function leveler(rules) {
    const R = (rules === null || rules === void 0 ? void 0 : rules.classes) instanceof Map ? rules : makeRules(rules);
    const memo = new WeakMap();
    const keep = (hero, key, make) => {
        let m = memo.get(hero);
        if (!m)
            memo.set(hero, (m = new Map()));
        if (m.has(key))
            return m.get(key);
        if (m.size > KEEP)
            m.clear();
        const v = make();
        m.set(key, v);
        return v;
    };
    const allowed = (hero, rec, even) => mayTake(hero, R, rec, { even });
    const anywhere = (hero) => (hero.camp ? keep(hero, 'anywhere', () => ({ ...hero, camp: undefined })) : hero);
    const subsOf = (hero, cls) => enough((even) => [...R.subclasses.values()].filter((s) => s.cls === cls && allowed(hero, s, even)));
    const recOf = (f, id) => {
        var _a;
        return ((f === null || f === void 0 ? void 0 : f.opts) ? f.opts.find((o) => o.id === id)
            : (_a = ((f === null || f === void 0 ? void 0 : f.feats) ? R.feats : (f === null || f === void 0 ? void 0 : f.spells) ? R.spells : (f === null || f === void 0 ? void 0 : f.grp) ? R.options : (f === null || f === void 0 ? void 0 : f.tools) ? R.items : undefined)) === null || _a === void 0 ? void 0 : _a.get(id));
    };
    const opt = (hero, o) => D.optOn(hero.house, o);
    const entryOf = (dr) => {
        var _a;
        const e = { cls: dr.cls, hp: (_a = dr.hp) !== null && _a !== void 0 ? _a : 'avg' };
        if (dr.sub)
            e.sub = dr.sub;
        const picks = Object.fromEntries(Object.entries(dr.picks).filter(([, v]) => v !== undefined && v !== null));
        if (Object.keys(picks).length)
            e.picks = picks;
        const swap = Object.entries(dr.swap).filter(([, s]) => (s === null || s === void 0 ? void 0 : s.out) && (s === null || s === void 0 ? void 0 : s.in)).sort(([a], [b]) => swapRank(a) - swapRank(b)).map(([c, s]) => ({ c: c.split('@')[0], out: s.out, in: s.in }));
        if (swap.length)
            e.swap = swap;
        return e;
    };
    const swapRank = (c) => { var _a, _b; return (c.includes('@') ? 2 : ((_b = (_a = R.choices.get(c)) === null || _a === void 0 ? void 0 : _a.c.from) === null || _b === void 0 ? void 0 : _b.grp) === 'invocation' ? 1 : 0); };
    const withLevel = (hero, dr) => ({ ...hero, build: dr.born ? { ...hero.build, picks: entryOf(dr).picks || {} } : { ...hero.build, lv: [...hero.build.lv, entryOf(dr)] } });
    const walk = (hero, dr) => {
        const sink = new Sink();
        const w = walkHero(withLevel(hero, dr), R, sink);
        return { w, errs: sink.errs, path: dr.born ? 'build' : `build.lv[${hero.build.lv.length}]` };
    };
    const was = (hero) => keep(hero, 'was', () => walkHero(hero, R, new Sink()));
    const nextK = (hero, cls) => hero.build.lv.filter((e) => e.cls === cls).length + 1;
    const subOf = (hero, dr, cls = dr.cls) => { var _a; return (cls === dr.cls && dr.sub) || ((_a = hero.build.lv.find((e) => e.cls === cls && e.sub)) === null || _a === void 0 ? void 0 : _a.sub) || null; };
    const before = (hero) => keep(hero, 'sheet', () => derive(hero, R));
    const after = (hero, dr) => keep(hero, 'after' + JSON.stringify(entryOf(dr)), () => {
        try {
            return derive(withLevel(hero, dr), R);
        }
        catch (_a) {
            return null;
        }
    });
    const without = (dr, id) => {
        const t = { ...dr, picks: { ...dr.picks }, swap: { ...dr.swap } };
        if (id === 'hp')
            t.hp = 'avg';
        else if (id === 'sub')
            t.sub = null;
        else if (id.startsWith('swap:'))
            delete t.swap[id.slice(5)];
        else
            delete t.picks[id.replace(/^plus:/, '')];
        return t;
    };
    const lackOf = (scores, need) => {
        const out = [];
        const name = (a) => D.ABILITY_NAMES[(a)];
        for (const [ab, v] of Object.entries((need === null || need === void 0 ? void 0 : need.score) || {}))
            if (scores[ab] < v)
                out.push({ n: name(ab), v, has: [scores[ab]] });
        const any = ((need === null || need === void 0 ? void 0 : need.any) || []);
        if (any.length && !any.some((x) => Object.entries(x).every(([ab, v]) => scores[ab] >= v))) {
            const abs = [...new Set(any.flatMap((x) => Object.keys(x)))];
            out.push({ n: abs.map(name).join(' или '), v: Math.min(...any.flatMap((x) => Object.values(x))), has: abs.map((a) => scores[a]) });
        }
        return out;
    };
    const lackWords = (list) => list.map((x) => `${x.n} ${x.v} (у вас ${x.has.join(' и ')})`).join(', ');
    const lackShort = (list) => (list.length === 1 && list[0].has.length === 1 ? `${list[0].n} ${list[0].v}, у\u00a0вас\u00a0${list[0].has[0]}` : list.map((x) => `${x.n}\u00a0${x.v}`).join(' и '));
    const classes = (hero) => {
        var _a;
        const own = [...new Set(hero.build.lv.map((e) => e.cls))];
        const out = [];
        for (const id of own) {
            const c = R.classes.get(id);
            if (c)
                out.push({ id, n: c.n, ok: true, v: nextK(hero, id) });
        }
        const { scores } = scoresNow(hero);
        const said = gmNow(hero.build.gm);
        const free = (id) => { var _a, _b; return ((_b = (_a = said.get(`cls.${id}`)) === null || _a === void 0 ? void 0 : _a.v) !== null && _b !== void 0 ? _b : 0) > 0; };
        const short = own.filter((id) => !free(id)).map((id) => { var _a, _b; return ({ c: R.classes.get(id), lack: lackOf(scores, (_b = (_a = R.classes.get(id)) === null || _a === void 0 ? void 0 : _a.multi) === null || _b === void 0 ? void 0 : _b.need) }); }).filter((x) => x.lack.length);
        const ownNeed = short.map((x) => `«${x.c.n}»: ${lackWords(x.lack)}`).join('; ');
        if (ownNeed)
            out.ownWhy = `Требование есть и у своего класса. ${ownNeed}.`;
        if (hero.build.lv.length >= 20)
            out.off = 'max';
        else if (!opt(hero, 'multi'))
            out.off = 'rule';
        else if (short.length)
            out.off = 'own';
        for (const c of R.classes.values()) {
            if (own.includes(c.id) || !allowed(hero, c))
                continue;
            const lack = lackOf(scores, (_a = c.multi) === null || _a === void 0 ? void 0 : _a.need);
            const closed = out.off === 'max' || out.off === 'rule', few = lack.length > 0 || short.length > 0;
            const o = { id: c.id, n: c.n, ok: !closed && (!few || free(c.id)), v: 1, ...(few && !closed ? { gm: free(c.id) ? 'gave' : 'may' } : {}) };
            if (o.ok) {
                out.push(o);
                continue;
            }
            if (out.off === 'max')
                o.why = 'Уже 20 уровень: выше герой не растёт.';
            else if (out.off === 'rule')
                o.why = 'Второй класс берут, только если мастер разрешил.';
            else if (lack.length) {
                o.why = `Нужно: ${lackWords(lack)}${ownNeed ? `, а ещё требование своего класса. ${ownNeed}` : ''}.`;
                o.lack = lackShort(lack);
            }
            else
                o.why = out.ownWhy;
            out.push(o);
        }
        return out;
    };
    const rolled = (hero, cls) => { var _a, _b, _c; return (((_b = (_a = hero.house) === null || _a === void 0 ? void 0 : _a.rules) === null || _b === void 0 ? void 0 : _b.hp_avg) ? null : grownRoll(hero, hero.build.lv.length + 1, cls, (_c = R.classes.get(cls)) === null || _c === void 0 ? void 0 : _c.hd)); };
    const start = (hero, cls, seed, taken) => {
        var _a, _b, _c, _d, _e, _f;
        const only = !!((_b = (_a = hero.house) === null || _a === void 0 ? void 0 : _a.rules) === null || _b === void 0 ? void 0 : _b.hp_avg);
        const roll = rolled(hero, cls);
        const dr = { v: 1, cls, hp: only ? 'avg' : roll, roll, sub: null, picks: {}, swap: {} };
        if (!seed || seed.cls !== cls)
            return prune(hero, dr);
        const hd = ((_c = R.classes.get(cls)) === null || _c === void 0 ? void 0 : _c.hd) || 0;
        const num = Number.isInteger(seed.hp) && seed.hp >= 1 && seed.hp <= hd;
        const turned = seed.v === 1 && ((_d = seed.roll) !== null && _d !== void 0 ? _d : null) !== roll;
        if (!only && (seed.hp === 'avg' || num) && (!turned || (!roll && seed.hp !== seed.roll)))
            dr.hp = seed.hp;
        if (typeof dr.hp === 'number' && dr.hp !== roll)
            dr.own = true;
        if (seed.sub && nextK(hero, cls) === ((_e = R.classes.get(cls)) === null || _e === void 0 ? void 0 : _e.sub.at) && (taken ? ((_f = R.subclasses.get(seed.sub)) === null || _f === void 0 ? void 0 : _f.cls) === cls : subsOf(anywhere(hero), cls).some((s) => s.id === seed.sub)))
            dr.sub = seed.sub;
        if (seed.picks && typeof seed.picks === 'object')
            dr.picks = structuredClone(seed.picks);
        const swap = Array.isArray(seed.swap) ? {} : seed.swap;
        if (Array.isArray(seed.swap)) {
            const lost = new Set(stale(hero, { ...dr, swap: Object.fromEntries(seed.swap.filter((x) => swapRank(x.c) === 0).map((x) => [x.c, x])) }).map((x) => `${x.ch}@${x.id}`));
            for (const x of seed.swap)
                swap[lost.has(`${x.c}@${x.out}`) ? `${x.c}@${x.out}` : x.c] = { out: x.out, in: x.in };
        }
        if (swap && typeof swap === 'object')
            dr.swap = structuredClone(swap);
        return prune(hero, dr);
    };
    const dues = (hero, dr) => {
        const { w } = walk(hero, dr);
        return planOf(hero, dr, w);
    };
    const planOf = (hero, dr, w) => w.plan[dr.born ? 0 : hero.build.lv.length + 1] || [];
    const titleOf = (d) => { var _a; return (d.cls && d.id === `${d.cls}-skills` ? 'Навыки класса' : ((_a = R.choices.get(d.id)) === null || _a === void 0 ? void 0 : _a.c.n) || d.id); };
    let srcs = null;
    const srcOf = (id) => {
        var _a, _b;
        if (!srcs) {
            srcs = new Map();
            for (const { f, owner } of R.features.values())
                for (const c of f.choose || [])
                    if (!srcs.has(c.id) && f.n)
                        srcs.set(c.id, { id: f.id, n: f.n, owner });
        }
        const x = srcs.get(id);
        return ((_a = x === null || x === void 0 ? void 0 : x.owner) === null || _a === void 0 ? void 0 : _a.kind) === 'feat' && x.id !== x.owner.id ? { id: x.owner.id, n: ((_b = R.feats.get(x.owner.id)) === null || _b === void 0 ? void 0 : _b.n) || x.n, owner: x.owner } : x;
    };
    const candidates = (hero, dr, d, even) => {
        const f = d.from;
        if (f.opts)
            return f.opts.filter((o) => allowed(hero, o, even)).map((o) => ({ id: o.id, n: o.n }));
        const lv = f.onlyNot ? walk(hero, dr).w.levels : {};
        if (f.grp)
            return [...R.options.values()].filter((o) => o.grp === f.grp && grpFits(f, o.id, lv, o) && allowed(hero, o, even)).map((o) => ({ id: o.id, n: o.n }));
        if (f.skills)
            return (f.skills === 'any' ? Object.keys(D.SKILLS) : f.skills).map((s) => { var _a; return ({ id: s, n: ((_a = D.SKILLS[s]) === null || _a === void 0 ? void 0 : _a.n) || s }); });
        if (f.langs)
            return (f.langs === 'any' ? Object.keys(D.LANGS) : f.langs).map((s) => ({ id: s, n: D.LANGS[s] || s }));
        if (f.tools) {
            return offered(R.items, even)
                .filter((it) => it.cat === 'tool' && (Array.isArray(f.tools) ? f.tools.includes(it.id) : f.tools === 'any' || it.kind === f.tools))
                .map((it) => ({ id: it.id, n: it.n }));
        }
        if (f.dmg)
            return f.dmg.map((t) => ({ id: t, n: (D.DAMAGE)[t] || t }));
        if (f.feats)
            return [...R.feats.values()].filter((x) => (f.feats === 'any' || f.feats.includes(x.id)) && allowed(hero, x, even)).map((x) => ({ id: x.id, n: x.n }));
        if (f.creatures)
            return beings(R, f.creatures).filter((c) => c.type === f.creatures.type).map((c) => ({ id: c.id, n: c.n }));
        if (f.spells) {
            const sp = f.spells;
            let lvls = Array.isArray(sp.lvl) ? sp.lvl : null;
            if (sp.lvl === 'slot' || sp.lvl === 'slot+0') {
                const { w } = walk(hero, dr);
                const max = slotTop(R, { id: d.id, cls: d.cls || dr.cls }, w.levels, w.subs, d.k);
                lvls = Array.from({ length: max }, (_, i) => i + 1);
                if (sp.lvl === 'slot+0')
                    lvls.unshift(0);
            }
            const { owned, levels, subs } = walk(hero, dr).w;
            const lists = new Set(sp.own ? ownLists(R, levels, subs, sp.lists) : sp.lists || []);
            const more = new Set();
            if (sp.lists)
                for (const o of owned) {
                    for (const m of o.f.mods || [])
                        if (m.k === `pool.${d.id}`)
                            lists.add(m.v);
                    for (const g of o.f.spells || [])
                        if (g.how === 'list' && (!g.cls || lists.has(g.cls)))
                            more.add(g.id);
                }
            return [...R.spells.values()]
                .filter((s) => {
                var _a;
                return allowed(hero, s, even) && (((_a = sp.also) === null || _a === void 0 ? void 0 : _a.includes(s.id)) || ((!lvls || lvls.includes(s.lvl))
                    && (!sp.ids || sp.ids.includes(s.id))
                    && (!sp.lists || onList(hero, s, lists, more))
                    && (!sp.school || sp.school.includes(s.school))
                    && (!sp.ritual || s.ritual) && (!sp.atk || s.atk) && (!sp.time || s.time === sp.time)));
            })
                .sort((a, b) => a.lvl - b.lvl || String(a.n).localeCompare(String(b.n), 'ru'))
                .map((s) => ({ id: s.id, n: s.n, lvl: s.lvl }));
        }
        return [];
    };
    const rejected = (hero, dr, d, cands) => {
        const { errs, path } = walk(hero, { ...dr, picks: { ...dr.picks, [d.id]: cands.map((c) => c.id) } });
        const mine = errs.filter((e) => e.startsWith(`${path}.picks.${d.id}:`));
        const out = new Map();
        for (const c of cands) {
            const e = mine.find((x) => x.includes(`: «${c.id}» `));
            if (e)
                out.set(c.id, e);
        }
        return out;
    };
    const rejectedOne = (hero, dr, key, cands, put) => {
        const out = new Map();
        for (const c of cands) {
            const t = { ...dr, picks: { ...dr.picks }, swap: { ...dr.swap } };
            put(t, c);
            const { errs, path } = walk(hero, t);
            const mark = `«${c.id}»`;
            const e = errs.find((x) => x.startsWith(path) && x.includes(key) && x.includes(mark));
            if (e)
                out.set(c.id, e);
        }
        return out;
    };
    const useless = (hero, dr, d, cands) => uselessOf(d.from, cands, after(hero, without(dr, d.id)) || before(hero));
    const deadEnd = (hero, dr, d, id) => {
        var _a;
        return (((_a = recOf(d.from, id)) === null || _a === void 0 ? void 0 : _a.choose) || []).some((c) => {
            var _a, _b, _c;
            return ((_a = c.from) === null || _a === void 0 ? void 0 : _a.spells) && !c.opt && c.each === undefined && typeof ((_b = c.count) !== null && _b !== void 0 ? _b : 1) === 'number' && c.total === undefined &&
                candidates(hero, dr, { id: c.id, from: c.from, cls: d.cls, k: d.k }, true).length < ((_c = c.count) !== null && _c !== void 0 ? _c : 1);
        });
    };
    const inBook = (hero, dr, d) => { var _a, _b, _c; return new Set(((_a = R.choices.get(d.id)) === null || _a === void 0 ? void 0 : _a.c.how) === 'book' ? ((_c = (_b = hero.state) === null || _b === void 0 ? void 0 : _b.book) === null || _c === void 0 ? void 0 : _c[d.cls || dr.cls]) || [] : []); };
    const twiceIn = (spells, d) => {
        var _a, _b;
        const ch = R.choices.get(d.id), cls = (_a = ch === null || ch === void 0 ? void 0 : ch.owner) === null || _a === void 0 ? void 0 : _a.cls;
        if (!cls || !((_b = d.from) === null || _b === void 0 ? void 0 : _b.spells) || (ch === null || ch === void 0 ? void 0 : ch.c.use) || ['innate', 'book'].includes(String(ch === null || ch === void 0 ? void 0 : ch.c.how)))
            return new Set();
        return new Set(spells.filter((x) => x.cls === cls && x.by && x.how !== 'innate' && !x.res && x.ritual !== 'only').map((x) => x.id));
    };
    const optionsOf = (hero, dr, d) => enough((even) => candidates(hero, dr, d, even), d.n, (cands) => {
        const f = d.from;
        const bad = f.feats
            ? rejectedOne(hero, dr, `.${d.id}`, cands, (t, c) => {
                const rec = R.feats.get(c.id);
                t.picks[d.id] = (rec === null || rec === void 0 ? void 0 : rec.asi) ? { feat: c.id, ab: plusFirst(hero, rec) } : c.id;
            })
            : rejected(hero, dr, d, cands);
        const no = useless(hero, dr, d, cands);
        const had = (id) => { var _a; return !f.spells && !!((_a = bad.get(id)) === null || _a === void 0 ? void 0 : _a.includes('уже выбрано')); };
        const own = (id) => { var _a; return !!d.what && !!((_a = bad.get(id)) === null || _a === void 0 ? void 0 : _a.includes('уже есть')); };
        let good = cands.filter((c) => !bad.has(c.id) || had(c.id) || own(c.id));
        const book = inBook(hero, dr, d);
        const fresh = good.filter((c) => !book.has(c.id));
        if (fresh.length >= d.n)
            good = fresh;
        const spells = f.spells ? (after(hero, without(dr, d.id)) || before(hero)).spells || [] : [];
        const know = new Set(spells.map((x) => x.id));
        for (const id of twiceIn(spells, d))
            no.set(id, 'у вас уже есть');
        const free = (c) => !no.has(c.id) && !had(c.id);
        const lack = good.filter(free).length < d.n;
        const out = good.map((c) => {
            const o = { ...c, ok: true };
            const why = had(c.id) ? 'уже взято' : book.has(c.id) ? 'уже в книге' : no.get(c.id);
            if (why) {
                o.why = why;
                if (!(lack || book.has(c.id)) || had(c.id))
                    o.ok = false;
            }
            else if (know.has(c.id))
                o.why = 'у вас уже есть';
            if (o.ok && deadEnd(hero, dr, d, c.id)) {
                o.ok = false;
                o.why = 'сейчас выбирать не из чего';
            }
            return o;
        });
        return { free: out.filter((o) => o.ok && free(o) && !book.has(o.id)).length, out };
    });
    const plusFirst = (hero, rec) => {
        const { scores, cap } = scoresNow(hero, rec.asi.max);
        const from = asiFrom(rec.asi, R, was(hero));
        const free = from.filter((a) => scores[a] < cap[a]);
        return Object.fromEntries((free.length >= rec.asi.n ? free : from).slice(0, rec.asi.n).map((a) => [a, 1]));
    };
    const badOf = (hero, dr, d, wk) => {
        const have = asList(d.from.feats || d.from.asi ? featOf(dr.picks[d.id]) : dr.picks[d.id]);
        if (!have.length)
            return undefined;
        const mine = wk.errs.filter((e) => e.startsWith(`${wk.path}.picks.${d.id}:`));
        for (const id of have) {
            const e = mine.find((x) => x.includes(`«${id}»`) && !x.includes(': +1 к'));
            if (e)
                return human(d, id, e);
        }
        const book = inBook(hero, dr, d);
        const twice = book.size ? have.find((id) => book.has(id)) : undefined;
        if (twice && optionsOf(hero, { ...dr, picks: { ...dr.picks, [d.id]: undefined } }, d).every((o) => !book.has(o.id)))
            return `«${nameOf(d.from, twice)}» уже в вашей книге: выберите другое.`;
        return undefined;
    };
    const human = (d, id, e) => {
        const name = nameOf(d.from.asi ? { feats: 'any' } : d.from, id);
        if (name === id)
            return 'Прежний ответ сюда больше не подходит: выберите другой.';
        const n = `«${name}»`;
        if (e.includes('уже'))
            return `${n} у вас уже есть: выберите другое.`;
        if (e.includes('требовани'))
            return `${n} больше не подходит: не хватает требования. Выберите другое.`;
        if (e.includes('в книге'))
            return `${n}: сначала впишите в книгу заклинаний.`;
        return `${n} сюда больше не подходит: выберите другое.`;
    };
    const lazy = (q, k, make) => {
        let done = false;
        let v;
        Object.defineProperty(q, k, { enumerable: true, configurable: true, get: () => { if (!done) {
                v = make();
                done = true;
            } return v; } });
        return q;
    };
    const inOrder = (q) => {
        const dup = q.filter((d) => d.what);
        if (!dup.length)
            return q;
        const rest = q.filter((d) => !d.what), at = rest.findIndex((d) => wantsProf(d.from));
        return [...rest.slice(0, at < 0 ? rest.length : at), ...dup, ...(at < 0 ? [] : rest.slice(at))];
    };
    const twiceWords = (d) => {
        const names = [...new Set(d.what)].map((id) => `«${nameOf(d.from, (id))}»`).join(', ');
        const [one, many, other] = d.from.skills ? ['Навык', 'Эти навыки', 'навык'] : ['Владение', 'Эти владения', 'инструмент'];
        return d.what.length > 1 ? `${many} у вас уже есть: ${names}. По правилам вместо каждого повтора берут любой другой ${other}.`
            : `${one} ${names} у вас уже есть. По правилам вместо повтора берут любой другой ${other}.`;
    };
    const dueQuestion = (hero, dr, d, wk) => {
        var _a, _b;
        const f = d.from;
        const raw = dr.picks[d.id];
        const value = f.feats ? featOf(raw) : raw;
        const have = asList(value).length;
        const bad = badOf(hero, dr, d, wk);
        const q = {
            id: d.id, kind: 'pick', title: titleOf(d), n: d.n, value, rec: null, need: true, done: have === d.n && !bad,
            todo: bad || (have === d.n ? undefined : d.n - have === 1 ? (d.n === 1 ? 'Выберите вариант.' : 'Выберите ещё один вариант.') : `Выберите ещё ${d.n - have}.`),
            src: srcOf(d.id), data: d,
            ...(bad ? { bad } : {}),
            ...(d.what ? { about: twiceWords(d) } : {}),
            ...(!bad && onlyWay(hero, d) ? { auto: true } : {}),
            ...(((_a = f.spells) === null || _a === void 0 ? void 0 : _a.book) ? { ofBook: Array.isArray(f.spells.lvl) ? f.spells.lvl : [] } : {}),
        };
        lazy(q, 'options', () => optionsOf(hero, dr, d));
        return ((_b = hero.house) === null || _b === void 0 ? void 0 : _b.mix) && !d.what ? lazy(q, 'about', () => (q.options.some((o) => { var _a; return (_a = recOf(f, o.id)) === null || _a === void 0 ? void 0 : _a.off; }) ? EVEN : undefined)) : q;
    };
    const scoresNow = (hero, max = 20) => ({ scores: (was(hero).scores), cap: Object.fromEntries(D.ABILITIES.map((a) => [a, max])) });
    const asiQuestion = (hero, dr, d, wk) => {
        const { scores, cap } = scoresNow(hero);
        const v = dr.picks[d.id];
        let done = false;
        const bad = (v === null || v === void 0 ? void 0 : v.feat) ? badOf(hero, dr, d, wk) : undefined;
        if (v === null || v === void 0 ? void 0 : v.feat)
            done = !bad;
        else if (v === null || v === void 0 ? void 0 : v.ab) {
            const sum = Object.values(v.ab).reduce((s, x) => s + x, 0);
            done = sum === 2 && Object.entries(v.ab).every(([a, x]) => scores[a] + (x) <= cap[a]);
        }
        const left = 2 - Object.values((v === null || v === void 0 ? void 0 : v.ab) || {}).reduce((s, x) => s + x, 0);
        const q = {
            id: d.id, kind: 'asi', title: 'Увеличение характеристик', n: 2, value: v, rec: null, need: true, done,
            options: D.ABILITIES.map((a) => ({ id: a, n: D.ABILITY_NAMES[a], ok: scores[a] < cap[a], v: scores[a], why: scores[a] >= cap[a] ? `уже ${cap[a]}, выше нельзя` : undefined })),
            cap, data: d, src: srcOf(d.id), ...(bad ? { bad } : {}),
            todo: done ? undefined : bad || (left === 1 ? 'Осталось ещё +1.' : `Раздайте +2: одной характеристике +2 или двум по +1${opt(hero, 'feats') ? '. Или возьмите черту.' : '.'}`),
        };
        return lazy(q, 'feats', () => {
            if (!opt(hero, 'feats'))
                return [];
            const cands = [...R.feats.values()].filter((x) => allowed(hero, x)).map((x) => ({ id: x.id, n: x.n }));
            const no = rejectedOne(hero, dr, `.${d.id}`, cands, (t, c) => {
                const rec = R.feats.get(c.id);
                t.picks[d.id] = (rec === null || rec === void 0 ? void 0 : rec.asi) ? { feat: c.id, ab: plusFirst(hero, rec) } : { feat: c.id };
            });
            return cands.filter((c) => !no.has(c.id)).map((c) => ({ ...c, ok: true }));
        });
    };
    const plusQuestion = (hero, dr, d) => {
        const raw = dr.picks[d.id];
        const f = R.feats.get(featOf(raw) || '');
        if (!(f === null || f === void 0 ? void 0 : f.asi))
            return null;
        const { scores, cap } = scoresNow(hero, f.asi.max);
        const from = asiFrom(f.asi, R, was(hero));
        const v = raw && typeof raw === 'object' ? raw.ab : undefined;
        const done = !!v && Object.keys(v).length === f.asi.n && Object.keys(v).every((a) => from.includes(a));
        return {
            id: `plus:${d.id}`, kind: 'plus', title: f.n, feat: f.id, n: f.asi.n, value: v, rec: null, need: true, data: d,
            options: from.map((a) => ({ id: a, n: D.ABILITY_NAMES[a], ok: true, v: scores[a], ...(scores[a] >= cap[a] ? { why: `уже ${cap[a]}, не вырастет` } : {}) })),
            done, todo: done ? undefined : 'Выберите, что поднимает черта.',
        };
    };
    const stale = (hero, dr) => {
        if (!Object.values(dr.swap).some((s) => s === null || s === void 0 ? void 0 : s.in))
            return [];
        const old = new Set(was(hero).unfit.map((x) => x.id));
        const free = Object.fromEntries(Object.entries(dr.swap).filter(([c]) => !c.includes('@')));
        return walk(hero, { ...dr, swap: free }).w.unfit.filter((x) => { var _a; return !old.has(x.id) && ((_a = R.choices.get(x.ch)) === null || _a === void 0 ? void 0 : _a.c.swap); });
    };
    const swapGroup = (hero, dr, c) => {
        const ch = R.choices.get(c);
        if (!ch)
            return sharedSwap(R, c, was(hero).owned) || c;
        if (ch.c.swapWith)
            return ch.c.swapWith;
        const ways = asList(ch.c.swap);
        if (!ways.includes('asi-tce') || ways.includes('level') || (ways.includes('learn') && dues(hero, dr).some((d) => d.id === c)))
            return c;
        return 'versatility';
    };
    const swapQuestions = (hero, dr, q) => {
        var _a, _b, _c, _d, _e, _f, _g;
        const w0 = was(hero);
        const k = nextK(hero, dr.cls);
        const out = [];
        const put = (cid, title, from, had, make) => {
            const sw = dr.swap[cid];
            const one = {
                id: `swap:${cid}`, kind: 'swap', title, n: 1, need: false, rec: null, src: srcOf(cid), data: { id: cid, from, cls: dr.cls, k },
                value: sw || null, done: !sw || (!!sw.out && !!sw.in), ...insteadOf(hero, dr, cid),
                from: had.map((x) => { var _a; return ({ id: x, n: nameOf(from, x), ok: true, ...(from.spells ? { lvl: (_a = R.spells.get(x)) === null || _a === void 0 ? void 0 : _a.lvl } : {}) }); }),
                todo: sw && !sw.in ? 'Выберите, на что заменить.' : undefined,
            };
            out.push(lazy(one, 'options', () => make((sw === null || sw === void 0 ? void 0 : sw.out) || had[0])));
        };
        for (const [cid, had] of w0.picked) {
            const ch = R.choices.get(cid);
            if (!ch || cid === `${dr.cls}-skills` || !had.length)
                continue;
            const ways = Array.isArray(ch.c.swap) ? ch.c.swap : ch.c.swap ? [ch.c.swap] : [];
            const own = ((_a = ch.owner) === null || _a === void 0 ? void 0 : _a.kind) === 'feat' || (((_b = ch.owner) === null || _b === void 0 ? void 0 : _b.cls) || ((_c = w0.owned.find((x) => { var _a; return x.kind === 'option' && x.id === ((_a = ch.owner) === null || _a === void 0 ? void 0 : _a.id); })) === null || _c === void 0 ? void 0 : _c.cls)) === dr.cls;
            const hasAsi = q.some((d) => { var _a; return (_a = d.from) === null || _a === void 0 ? void 0 : _a.asi; });
            if (!own || !(ways.includes('level') || (ways.includes('learn') && q.some((d) => d.id === cid)) || (ways.includes('asi') && hasAsi) || (ways.includes('asi-tce') && hasAsi && opt(hero, 'swaps'))))
                continue;
            const to = ch.c.swapFrom || ch.c.from;
            const d = { id: cid, n: 1, from: to, cls: ((_d = ch.owner) === null || _d === void 0 ? void 0 : _d.cls) || dr.cls, k };
            const may = ch.c.swapFrom ? had.filter((x) => { var _a; return (_a = R.spells.get(x)) === null || _a === void 0 ? void 0 : _a.lvl; }) : had;
            if (may.length)
                put(cid, ch.c.n || cid, ch.c.from, may, swapTo(cid, d, had));
        }
        for (const x of stale(hero, dr)) {
            const ch = R.choices.get(x.ch);
            if (((_e = dr.swap[x.ch]) === null || _e === void 0 ? void 0 : _e.out) === x.id)
                continue;
            const key = `${x.ch}@${x.id}`;
            const d = { id: x.ch, n: 1, from: ch === null || ch === void 0 ? void 0 : ch.c.from, cls: ((_f = ch === null || ch === void 0 ? void 0 : ch.owner) === null || _f === void 0 ? void 0 : _f.cls) || dr.cls, k };
            put(key, (ch === null || ch === void 0 ? void 0 : ch.c.n) || x.ch, ch === null || ch === void 0 ? void 0 : ch.c.from, [x.id], swapTo(key, d, w0.picked.get(x.ch) || [], true));
            const one = out[out.length - 1];
            one.need = true;
            one.done = !!((_g = dr.swap[key]) === null || _g === void 0 ? void 0 : _g.in);
            if (!one.done) {
                one.value = { out: x.id };
                one.todo = `«${nameOf(ch === null || ch === void 0 ? void 0 : ch.c.from, x.id)}» больше не подходит: выберите замену`;
            }
        }
        function swapTo(key, d, had, must) {
            const cid = d.id;
            return (outId) => {
                const taken = [...had, ...asList(dr.picks[cid]), ...Object.entries(dr.swap).filter(([c]) => c !== key && c.split('@')[0] === cid).map(([, s]) => s.in)];
                return enough((even) => candidates(hero, dr, d, even && must).filter((c) => !taken.includes(c.id)), 1, (cands) => {
                    const no = d.from.spells ? new Map() : rejectedOne(hero, dr, 'swap', cands, (t, c) => { t.swap[key] = { out: outId, in: c.id }; });
                    const know = d.from.spells ? new Set(before(hero).spells.map((s) => s.id)) : null;
                    const dull = useless(hero, { ...dr, swap: { ...dr.swap, [key]: { out: outId, in: '' } } }, d, cands);
                    for (const id of twiceIn(before(hero).spells, d))
                        dull.set(id, 'у вас уже есть');
                    const out = cands.filter((c) => !no.has(c.id)).map((c) => ({ ...c, ok: !dull.has(c.id) && !deadEnd(hero, dr, d, c.id), ...(dull.has(c.id) ? { why: dull.get(c.id) } : (know === null || know === void 0 ? void 0 : know.has(c.id)) ? { why: 'у вас уже есть' } : {}) }));
                    return { free: out.filter((o) => o.ok).length, out };
                });
            };
        }
        for (const o of w0.owned) {
            if (o.cls !== dr.cls || !['class', 'subclass', 'option'].includes(o.kind))
                continue;
            const gs = (o.f.spells || []).filter((g) => { var _a; return g.swap && ((_a = g.at) !== null && _a !== void 0 ? _a : 1) <= k; });
            if (!gs.length)
                continue;
            const map = w0.gswap.get(o.id) || new Map();
            const now = gs.map((g) => { var _a; return (_a = map.get(g.id)) !== null && _a !== void 0 ? _a : g.id; });
            put(o.id, gs.some((g) => g.swap.with) ? `${o.f.n} (вместо обычной замены)` : o.f.n, { spells: {} }, now, (outId) => {
                var _a;
                const g = gs[now.indexOf(outId)] || gs[0];
                if (g.swap.with) {
                    const know = new Set(before(hero).spells.map((s) => s.id));
                    return candidates(hero, dr, { id: o.id, n: 1, from: { spells: { lists: g.swap.lists, lvl: 'slot' } }, cls: dr.cls, k })
                        .filter((c) => !now.includes(c.id)).map((c) => ({ ...c, ok: !know.has(c.id), ...(know.has(c.id) ? { why: 'уже знаете' } : {}) }));
                }
                const lvl = (_a = R.spells.get(outId)) === null || _a === void 0 ? void 0 : _a.lvl;
                const know = new Set(before(hero).spells.map((s) => s.id));
                return [...R.spells.values()]
                    .filter((s) => s.lvl === lvl && allowed(hero, s) && !now.includes(s.id))
                    .filter((s) => !g.swap.schools || g.swap.schools.includes(s.school))
                    .filter((s) => !g.swap.lists || onList(hero, s, g.swap.lists))
                    .sort((a, b) => String(a.n).localeCompare(String(b.n), 'ru'))
                    .map((s) => ({ id: s.id, n: s.n, lvl: s.lvl, ok: !know.has(s.id), ...(know.has(s.id) ? { why: 'уже знаете' } : {}) }));
            });
        }
        return out;
    };
    const insteadOf = (hero, dr, c) => {
        var _a, _b;
        if (dr.swap[c] || c.includes('@'))
            return {};
        const o = Object.keys(dr.swap).find((x) => { var _a; return !x.includes('@') && ((_a = dr.swap[x]) === null || _a === void 0 ? void 0 : _a.in) && swapGroup(hero, dr, x) === swapGroup(hero, dr, c); });
        return o ? { instead: ((_a = R.choices.get(o)) === null || _a === void 0 ? void 0 : _a.c.n) || ((_b = was(hero).owned.find((x) => x.id === o)) === null || _b === void 0 ? void 0 : _b.f.n) || '' } : {};
    };
    const offer = (hero, dr) => {
        if (opt(hero, 'swaps'))
            return [];
        return keep(hero, 'offer' + JSON.stringify(entryOf(dr)), () => {
            var _a;
            const may = { ...hero, house: { ...hero.house, opt: { ...(_a = hero.house) === null || _a === void 0 ? void 0 : _a.opt, swaps: true } } };
            const now = new Set(questions(hero, dr).map((q) => q.id));
            return questions(may, dr).filter((q) => q.kind === 'swap' && !now.has(q.id));
        });
    };
    const past = (hero, n) => keep(hero, 'past' + n, () => {
        const e = hero.build.lv[n - 1];
        const then = { ...hero, build: { ...hero.build, lv: hero.build.lv.slice(0, n - 1) } };
        const end = was(hero);
        const later = (c, sw) => (end.picked.get(c) || []).filter((x) => x !== (sw === null || sw === void 0 ? void 0 : sw.in));
        const list = (dr) => questions(then, dr).filter((q) => { var _a; return (q.kind === 'swap' ? true : q.id !== 'hp' && q.kind !== 'sub' && q.kind !== 'asi' && q.kind !== 'plus' && !q.auto && (((_a = e.picks) === null || _a === void 0 ? void 0 : _a[q.id]) === undefined || ((q).about && !q.done))); }).map((q) => {
            var _a;
            if (q.kind !== 'swap' && (q).about) {
                const now = before(hero), own = asList((_a = e.picks) === null || _a === void 0 ? void 0 : _a[q.id]), skills = !!((q).data.from.skills);
                const has = (id) => { var _a, _b, _c, _d, _e; return !own.includes(id) && (skills ? ((_c = (_b = (_a = now.skills) === null || _a === void 0 ? void 0 : _a[id]) === null || _b === void 0 ? void 0 : _b.prof) !== null && _c !== void 0 ? _c : 0) >= 1 : !!((_e = (_d = now.prof) === null || _d === void 0 ? void 0 : _d.tools) === null || _e === void 0 ? void 0 : _e.includes(id))); };
                return lazy({ ...q }, 'options', () => q.options.map((o) => (o.ok && has(o.id) ? { ...o, ok: false, why: 'уже владеете' } : o)));
            }
            if (q.kind !== 'swap' || !q.from)
                return q;
            const c = q.id.slice(5).split('@')[0];
            const old = (e.swap || []).find((x) => x.c === c);
            const have = new Set([...later(c, old), ...(old ? [old.out] : [])]);
            const one = { ...q, from: R.choices.has(c) ? q.from.filter((x) => have.has(x.id)) : q.from };
            const src = q;
            return lazy(one, 'options', () => src.options.filter((o) => !R.choices.has(c) || !later(c, old).includes(o.id)));
        }).filter((q) => { var _a; return q.kind !== 'swap' || ((_a = q.from) === null || _a === void 0 ? void 0 : _a.length); });
        return {
            hero: then, entry: e,
            start: () => start(then, e.cls, e, true),
            questions: list,
            finish: (dr) => {
                const left = list(dr).find((q) => q.need && !q.done);
                const now = entryOf(dr);
                const entry = { ...e, picks: now.picks || {} };
                if (now.swap)
                    entry.swap = now.swap;
                else
                    delete entry.swap;
                if (!Object.keys(entry.picks).length)
                    delete entry.picks;
                if (left)
                    return { entry, problems: [`${left.title}: ${left.todo || 'выберите ответ'}`] };
                const old = new Set(checkHero(hero, R));
                const bad = checkHero({ ...hero, build: { ...hero.build, lv: hero.build.lv.map((x, i) => (i === n - 1 ? entry : x)) } }, R).filter((x) => x.startsWith('build') && !old.has(x));
                return { entry, problems: bad.length ? ['Эта замена не сходится с тем, что вы выбрали на следующих уровнях: выберите другую'] : [], raw: bad };
            },
        };
    });
    const nameOf = (from, id) => {
        var _a, _b, _c, _d, _e, _f, _g;
        if (from === null || from === void 0 ? void 0 : from.spells)
            return ((_a = R.spells.get(id)) === null || _a === void 0 ? void 0 : _a.n) || id;
        if (from === null || from === void 0 ? void 0 : from.grp)
            return ((_b = R.options.get(id)) === null || _b === void 0 ? void 0 : _b.n) || id;
        if (from === null || from === void 0 ? void 0 : from.opts)
            return ((_c = from.opts.find((o) => o.id === id)) === null || _c === void 0 ? void 0 : _c.n) || id;
        if (from === null || from === void 0 ? void 0 : from.skills)
            return ((_d = D.SKILLS[id]) === null || _d === void 0 ? void 0 : _d.n) || id;
        if (from === null || from === void 0 ? void 0 : from.langs)
            return D.LANGS[id] || id;
        if (from === null || from === void 0 ? void 0 : from.tools)
            return ((_e = R.items.get(id)) === null || _e === void 0 ? void 0 : _e.n) || id;
        if ((from === null || from === void 0 ? void 0 : from.feats) || (from === null || from === void 0 ? void 0 : from.asi))
            return ((_f = R.feats.get(id)) === null || _f === void 0 ? void 0 : _f.n) || id;
        if (from === null || from === void 0 ? void 0 : from.creatures)
            return ((_g = R.creatures.get(id)) === null || _g === void 0 ? void 0 : _g.n) || id;
        if (from === null || from === void 0 ? void 0 : from.dmg)
            return (D.DAMAGE)[id] || id;
        return id;
    };
    const questions = (hero, dr) => keep(hero, 'q' + JSON.stringify(dr), () => {
        var _a, _b, _c;
        const cls = R.classes.get(dr.cls);
        const k = nextK(hero, dr.cls);
        const qs = [];
        const avg = Math.floor(cls.hd / 2) + 1;
        const onlyAvg = !!((_b = (_a = hero.house) === null || _a === void 0 ? void 0 : _a.rules) === null || _b === void 0 ? void 0 : _b.hp_avg);
        qs.push({
            id: 'hp', kind: 'hp', title: 'Хиты нового уровня', n: 1, value: dr.hp, rec: 'avg', need: true, die: cls.hd, roll: dr.roll,
            done: dr.hp !== null,
            options: [
                { id: 'avg', n: `Среднее: ${avg}`, ok: true, v: avg },
                { id: 'roll', n: dr.roll ? `Выпало: ${dr.roll}` : `Бросить к${cls.hd}`, ok: !onlyAvg, why: onlyAvg ? 'Мастер велел брать среднее.' : undefined, v: (_c = dr.roll) !== null && _c !== void 0 ? _c : undefined },
            ],
            todo: dr.hp === null ? 'Возьмите среднее или бросьте кость.' : undefined,
        });
        if (k === cls.sub.at) {
            const subs = subsOf(hero, cls.id);
            qs.push({
                id: 'sub', kind: 'sub', title: cls.sub.n, n: 1, value: dr.sub, rec: null, need: true, done: !!dr.sub,
                options: subs.map((s) => ({ id: s.id, n: s.n, ok: true })), ...(subs.some((s) => s.off) ? { about: EVEN } : {}),
                todo: dr.sub ? undefined : 'Выберите, куда растёт ваш класс.',
            });
            if (!dr.sub)
                return qs;
        }
        qs.push(...pickQuestions(hero, dr));
        return qs;
    });
    const pickQuestions = (hero, dr) => {
        var _a, _b, _c;
        const qs = [];
        const wk = walk(hero, dr);
        const q = inOrder(planOf(hero, dr, wk.w));
        for (const d of q) {
            if ((_a = d.from) === null || _a === void 0 ? void 0 : _a.asi)
                qs.push(asiQuestion(hero, dr, d, wk));
            else {
                qs.push(dueQuestion(hero, dr, d, wk));
                if ((_b = d.from) === null || _b === void 0 ? void 0 : _b.feats) {
                    const p = plusQuestion(hero, dr, d);
                    if (p)
                        qs.push(p);
                }
            }
            const raw = dr.picks[d.id];
            if (((_c = d.from) === null || _c === void 0 ? void 0 : _c.asi) && (raw === null || raw === void 0 ? void 0 : raw.feat)) {
                const p = plusQuestion(hero, dr, d);
                if (p)
                    qs.push(p);
            }
        }
        if (!dr.born)
            qs.push(...swapQuestions(hero, dr, q));
        return qs;
    };
    const outside = (hero, dr, id, what = 'options') => {
        if (!campaignOf(R, hero.camp))
            return [];
        const opts = (h) => { var _a; return ((_a = (questions(h, dr).find((q) => q.id === id))) === null || _a === void 0 ? void 0 : _a[what]) || []; };
        const own = new Set(opts(hero).map((o) => o.id));
        return opts(anywhere(hero)).filter((o) => !own.has(o.id));
    };
    const answer = (hero, dr, id, v) => {
        var _a, _b, _c, _d, _e, _f, _g;
        const t = { ...dr, picks: { ...dr.picks }, swap: { ...dr.swap } };
        if (id === 'hp') {
            const hd = ((_a = R.classes.get(t.cls)) === null || _a === void 0 ? void 0 : _a.hd) || 0;
            const only = !!((_c = (_b = hero.house) === null || _b === void 0 ? void 0 : _b.rules) === null || _c === void 0 ? void 0 : _c.hp_avg);
            if (v === 'avg') {
                t.hp = 'avg';
                delete t.own;
            }
            else if (v === 'roll' && t.roll) {
                t.hp = t.roll;
                delete t.own;
            }
            else if (Number.isInteger(v) && v >= 1 && v <= hd && !only) {
                t.hp = v;
                if (v === t.roll)
                    delete t.own;
                else
                    t.own = true;
            }
            return t;
        }
        if (id === 'sub') {
            if (t.sub !== v)
                t.picks = {};
            t.sub = v || null;
            return prune(hero, t);
        }
        if (id.startsWith('plus:')) {
            const key = id.slice(5);
            const fid = featOf(t.picks[key]);
            if (!fid)
                return t;
            const isAsi = !!((_e = (_d = dues(hero, t).find((d) => d.id === key)) === null || _d === void 0 ? void 0 : _d.from) === null || _e === void 0 ? void 0 : _e.asi);
            t.picks[key] = v && Object.keys(v).length ? { feat: fid, ab: v } : isAsi ? { feat: fid } : fid;
            return t;
        }
        if (id.startsWith('swap:')) {
            const key = id.slice(5);
            if (v && (v.out || v.in)) {
                t.swap[key] = { out: v.out, in: v.in };
                if (!key.includes('@'))
                    for (const other of Object.keys(t.swap))
                        if (other !== key && (v.in || !t.swap[other].in) && !other.includes('@') && swapGroup(hero, t, other) === swapGroup(hero, t, key))
                            delete t.swap[other];
            }
            else
                delete t.swap[key];
            return prune(hero, t);
        }
        const d = dues(hero, t).find((x) => x.id === id);
        if (!d)
            return t;
        if (v === undefined || v === null || (Array.isArray(v) && !v.length))
            delete t.picks[id];
        else if ((_f = d.from) === null || _f === void 0 ? void 0 : _f.asi)
            t.picks[id] = v.feat ? withOnly(v.feat) : { ab: v.ab || {} };
        else if ((_g = d.from) === null || _g === void 0 ? void 0 : _g.feats)
            t.picks[id] = typeof v === 'string' && onlyAb(v) ? withOnly(v) : v;
        else
            t.picks[id] = d.n === 1 && Array.isArray(v) ? v[0] : v;
        return prune(hero, t);
    };
    const onlyAb = (fid) => {
        var _a;
        const a = (_a = R.feats.get(fid)) === null || _a === void 0 ? void 0 : _a.asi;
        return a && a.from.length === a.n ? Object.fromEntries(a.from.map((x) => [x, 1])) : null;
    };
    const withOnly = (fid) => ({ feat: fid, ...(onlyAb(fid) ? { ab: onlyAb(fid) } : {}) });
    const onlyWay = (hero, d) => {
        var _a;
        if (!((_a = d.from) === null || _a === void 0 ? void 0 : _a.opts))
            return null;
        const ids = enough((even) => d.from.opts.filter((o) => allowed(hero, o, even)), d.n).map((o) => o.id);
        return ids.length === d.n ? ids : null;
    };
    const prune = (hero, dr) => {
        var _a, _b, _c;
        for (let i = 0; i < 6; i++) {
            const now = dues(hero, dr);
            const ids = new Set(now.map((d) => d.id));
            const gone = Object.keys(dr.picks).filter((key) => !ids.has(key));
            for (const key of gone)
                delete dr.picks[key];
            let put = false;
            for (const d of now) {
                const way = dr.picks[d.id] === undefined ? onlyWay(hero, d) : null;
                if (way) {
                    dr.picks[d.id] = d.n === 1 ? way[0] : way;
                    put = true;
                }
                const fid = ((_a = d.from) === null || _a === void 0 ? void 0 : _a.asi) || ((_b = d.from) === null || _b === void 0 ? void 0 : _b.feats) ? featOf(dr.picks[d.id]) : undefined, ab = fid && onlyAb(fid);
                if (ab && JSON.stringify((_c = dr.picks[d.id]) === null || _c === void 0 ? void 0 : _c.ab) !== JSON.stringify(ab)) {
                    dr.picks[d.id] = { feat: fid, ab };
                    put = true;
                }
            }
            if (!gone.length && !put)
                break;
        }
        const forced = Object.keys(dr.swap).filter((c) => c.includes('@'));
        if (forced.length) {
            const need = new Set(stale(hero, dr).filter((x) => { var _a; return ((_a = dr.swap[x.ch]) === null || _a === void 0 ? void 0 : _a.out) !== x.id; }).map((x) => `${x.ch}@${x.id}`));
            for (const c of forced)
                if (!need.has(c))
                    delete dr.swap[c];
        }
        return dr;
    };
    const rollHp = (hero, dr, src = cryptoSource) => {
        var _a, _b;
        if (dr.roll || ((_b = (_a = hero.house) === null || _a === void 0 ? void 0 : _a.rules) === null || _b === void 0 ? void 0 : _b.hp_avg))
            return dr;
        const hd = R.classes.get(dr.cls).hd;
        const roll = src(hd) + 1;
        return { ...dr, roll, hp: roll };
    };
    const diff = (hero, dr) => keep(hero, 'diff' + JSON.stringify(entryOf(dr)), () => {
        const b = after(hero, dr);
        return b ? grown(before(hero), b, { rules: R, cls: dr.cls, k: nextK(hero, dr.cls), chosen: chosenSpells(hero, dr) }) : null;
    });
    const conOf = (hero, sheet) => { var _a, _b, _c; return (_c = (_b = (((_a = hero.state) === null || _a === void 0 ? void 0 : _a.form) ? derive({ ...hero, state: { ...hero.state, form: undefined } }, R) : sheet).mod) === null || _b === void 0 ? void 0 : _b.con) !== null && _c !== void 0 ? _c : 0; };
    const hpParts = (hero, dr) => {
        const a = before(hero), b = after(hero, dr);
        if (!b)
            return null;
        const c0 = conOf(hero, a), c1 = conOf(withLevel(hero, dr), b);
        const one = (e, i, con) => Math.max(1, bare(e, i) + con);
        const bare = (e, i) => { var _a, _b; const hd = (_b = (_a = R.classes.get(e.cls)) === null || _a === void 0 ? void 0 : _a.hd) !== null && _b !== void 0 ? _b : 0; return i === 0 ? hd : e.hp === 'avg' ? hdAvg(hd) : Number(e.hp) || 0; };
        const lv = hero.build.lv, got = bare(entryOf(dr), lv.length);
        const con = one(entryOf(dr), lv.length, c1) - got;
        const past = lv.reduce((s, e, i) => s + one(e, i, c1) - one(e, i, c0), 0);
        return { got, con, past, more: b.hp.max - a.hp.max - got - con - past };
    };
    const chosenSpells = (hero, dr) => [...Object.values(dr.picks).flatMap((v) => asList(v).filter((x) => typeof x === 'string')), ...Object.values(dr.swap).map((s) => s === null || s === void 0 ? void 0 : s.in)].filter((id) => R.spells.has(id));
    const effect = (hero, dr, id, v) => keep(hero, `eff${id}=${JSON.stringify(v)}` + JSON.stringify(entryOf(dr)), () => {
        const a = after(hero, without(dr, id));
        const b = after(hero, answer(hero, dr, id, v));
        return a && b ? grown(a, b, { rules: R }) : null;
    });
    const gains = (hero, dr) => {
        const k = nextK(hero, dr.cls);
        const g = diff(hero, dr);
        const slots = (s) => ((s === null || s === void 0 ? void 0 : s.slots) || []).map((x) => x.max);
        const a = before(hero), b = after(hero, dr) || a;
        return {
            cls: dr.cls, k, lvl: hero.build.lv.length + 1,
            feats: ((g === null || g === void 0 ? void 0 : g.feats) || []).map((f) => ({ id: f.id, n: f.n, from: f.kind === 'race' ? 'race' : f.kind === 'subclass' ? (subOf(hero, dr, f.cls)) : f.cls || f.from })),
            hp: { from: a.hp.max, to: b.hp.max, sure: dr.hp !== null },
            pb: { from: a.pb, to: b.pb },
            slots: { from: slots(a), to: slots(b) },
            pact: (g === null || g === void 0 ? void 0 : g.pact) ? { n: g.pact.n.to, lvl: g.pact.lvl.to } : null,
        };
    };
    const finish = (hero, dr) => keep(hero, 'fin' + JSON.stringify(dr), () => {
        const qs = questions(hero, dr);
        const left = qs.filter((x) => x.need && !x.done);
        const entry = entryOf(dr);
        if (left.length)
            return { entry, problems: left.map((x) => `${x.title}: ${x.todo || 'выберите ответ'}`) };
        const old = new Set(checkHero(hero, R));
        const here = `build.lv[${hero.build.lv.length}]`;
        const errs = checkHero(withLevel(hero, dr), R).filter((e) => e.startsWith(here) || (e.startsWith('build') && !old.has(e)));
        return { entry, problems: errs.map((e) => {
                var _a;
                const at = (_a = /\.picks\.([\w-]+)/.exec(e)) === null || _a === void 0 ? void 0 : _a[1];
                const q = qs.find((x) => x.id === at) || (/\.swap\[/.test(e) ? qs.find((x) => x.kind === 'swap' && x.value) : undefined);
                return `${(q === null || q === void 0 ? void 0 : q.title) || 'Новый уровень'}: ответ не сходится с правилами, выберите другой`;
            }), raw: errs };
    });
    const late = (hero) => [null, ...hero.build.lv].flatMap((e, lvl) => {
        const then = lvl ? { ...hero, build: { ...hero.build, lv: hero.build.lv.slice(0, lvl - 1) } } : hero, was0 = (lvl ? e : hero.build).picks || {};
        const dr = lvl ? start(then, e.cls, e, true) : prune(hero, { v: 1, born: true, cls: '', hp: 'avg', roll: null, sub: null, picks: structuredClone(was0), swap: {} });
        const qs = (lvl ? questions(then, dr) : pickQuestions(hero, dr)).filter((q) => { var _a, _b; return q.need && !q.done && (q.kind === 'plus' || (q.kind === 'pick' && !(((_b = (_a = q.data) === null || _a === void 0 ? void 0 : _a.from) === null || _b === void 0 ? void 0 : _b.feats) && q.value))); });
        const set = Object.fromEntries(Object.entries(dr.picks).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(was0[k])));
        return qs.length || Object.keys(set).length ? [{ lvl, qs, set }] : [];
    });
    const L = { rules: R, classes, start, questions, outside, answer, rollHp, rolled, gains, diff, hpParts, effect, before, after, finish, offer, past, late, nameOf, nextK };
    if (R.table)
        for (const [k, f] of Object.entries(L)) {
            if (typeof f !== 'function' || k === 'nameOf')
                continue;
            (L)[k] = (hero, ...a) => {
                const own = tableOf(R, hero);
                return own === R ? (f)(hero, ...a) : (tableLeveler(own))[k](hero, ...a);
            };
        }
    return L;
}
const byTable = new WeakMap();
export function tableAsks(rules, hero, house, picks = {}) {
    const L = tableLeveler(rules), had = new Set(L.late(hero).flatMap((x) => x.qs.map((q) => `${x.lvl} ${q.id} ${q.n}`)));
    for (let i = 0;; i++) {
        const then = withPicks({ ...hero, house }, picks), all = L.late(then);
        const own = all.filter((x) => Object.keys(x.set).length);
        if (!own.length || i > 5)
            return { picks, then, late: all.map((x) => ({ lvl: x.lvl, qs: x.qs.filter((q) => !had.has(`${x.lvl} ${q.id} ${q.n}`)) })).filter((x) => x.qs.length) };
        picks = { ...picks };
        for (const { lvl, set } of own)
            picks[lvl] = { ...picks[lvl], ...set };
    }
}
export const lateAnswer = (q, v) => (q.kind === 'plus' ? [q.id.slice(5), { feat: q.feat, ab: Object.fromEntries(v.map((a) => [a, 1])) }] : [q.id, q.n === 1 ? v[0] : v]);
export function tableLeveler(rules) {
    let L = byTable.get(rules);
    if (!L)
        byTable.set(rules, (L = leveler(rules)));
    return L;
}
