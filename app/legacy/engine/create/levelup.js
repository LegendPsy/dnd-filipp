// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/create/levelup.js
import * as D from '../format/dict.js';
import { makeRules } from '../format/check.js';
import { walkHero, checkHero, castOf, maxSpellLvl, sharedSwap, grpFits } from '../format/hero.js';
import { derive } from '../core/derive.js';
import { grownRoll } from '../core/things.js';
import { cryptoSource } from '../core/dice.js';
import { campaignOf, campAllows } from './campaign.js';
import { grown } from './grown.js';
class Sink {
    constructor() {
        this.errs = [];
    }
    add(p, m) {
        this.errs.push(`${p}: ${m}`);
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
    const allowed = (hero, rec, inherit) => {
        var _a, _b;
        if (!campAllows(campaignOf(R, hero.camp), rec, { inherit }))
            return false;
        const bk = (rec === null || rec === void 0 ? void 0 : rec.book) || inherit;
        if (Array.isArray(hero.books) && bk && !hero.books.includes(bk))
            return false;
        if ((rec === null || rec === void 0 ? void 0 : rec.opt) && ((_b = (_a = hero.house) === null || _a === void 0 ? void 0 : _a.opt) === null || _b === void 0 ? void 0 : _b[rec.opt]) !== true)
            return false;
        return true;
    };
    const opt = (hero, o) => { var _a, _b; return ((_b = (_a = hero.house) === null || _a === void 0 ? void 0 : _a.opt) === null || _b === void 0 ? void 0 : _b[o]) === true; };
    const entryOf = (dr) => {
        var _a;
        const e = { cls: dr.cls, hp: (_a = dr.hp) !== null && _a !== void 0 ? _a : 'avg' };
        if (dr.sub)
            e.sub = dr.sub;
        const picks = Object.fromEntries(Object.entries(dr.picks).filter(([, v]) => v !== undefined && v !== null));
        if (Object.keys(picks).length)
            e.picks = picks;
        const swap = Object.entries(dr.swap).filter(([, s]) => (s === null || s === void 0 ? void 0 : s.out) && (s === null || s === void 0 ? void 0 : s.in)).map(([c, s]) => ({ c, out: s.out, in: s.in }));
        if (swap.length)
            e.swap = swap;
        return e;
    };
    const withLevel = (hero, dr) => ({ ...hero, build: { ...hero.build, lv: [...hero.build.lv, entryOf(dr)] } });
    const walk = (hero, dr) => {
        const sink = new Sink();
        const w = walkHero(withLevel(hero, dr), R, sink);
        return { w, errs: sink.errs, path: `build.lv[${hero.build.lv.length}]` };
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
    const classes = (hero) => {
        const own = [...new Set(hero.build.lv.map((e) => e.cls))];
        const out = [];
        for (const id of own) {
            const c = R.classes.get(id);
            if (c)
                out.push({ id, n: c.n, ok: true, v: nextK(hero, id) });
        }
        for (const c of R.classes.values()) {
            if (own.includes(c.id) || !allowed(hero, c))
                continue;
            const o = { id: c.id, n: c.n, ok: true, v: 1 };
            if (!opt(hero, 'multi')) {
                o.ok = false;
                o.why = 'Второй класс берут, только если мастер разрешил мультикласс.';
            }
            else {
                const { errs, path } = walk(hero, { v: 1, cls: c.id, hp: 'avg', roll: null, sub: null, picks: {}, swap: {} });
                const bad = errs.find((e) => e.startsWith(path + ':') && e.includes('мультикласс'));
                if (bad) {
                    o.ok = false;
                    o.why = multiWhy(hero, c.id, own);
                }
            }
            out.push(o);
        }
        return out;
    };
    const multiWhy = (hero, id, own) => {
        var _a, _b;
        const { scores } = scoresNow(hero);
        const need = [];
        for (const cid of [...own, id]) {
            const req = (_b = (_a = R.classes.get(cid)) === null || _a === void 0 ? void 0 : _a.multi) === null || _b === void 0 ? void 0 : _b.need;
            for (const [ab, v] of Object.entries((req === null || req === void 0 ? void 0 : req.score) || {}))
                if (scores[ab] < (v))
                    need.push(`${D.ABILITY_NAMES[ab]} ${v}`);
            if ((req === null || req === void 0 ? void 0 : req.any) && !req.any.some((x) => Object.entries(x).every(([ab, v]) => scores[ab] >= (v)))) {
                need.push(req.any.map((x) => Object.entries(x).map(([ab, v]) => `${D.ABILITY_NAMES[ab]} ${v}`).join(' и ')).join(' или '));
            }
        }
        return need.length ? `Не хватает характеристик: нужно ${[...new Set(need)].join(', ')}.` : 'Не хватает характеристик для второго класса.';
    };
    const rolled = (hero, cls) => { var _a, _b, _c; return (((_b = (_a = hero.house) === null || _a === void 0 ? void 0 : _a.rules) === null || _b === void 0 ? void 0 : _b.hp_avg) ? null : grownRoll(hero, hero.build.lv.length + 1, cls, (_c = R.classes.get(cls)) === null || _c === void 0 ? void 0 : _c.hd)); };
    const start = (hero, cls, seed) => {
        var _a, _b, _c, _d, _e;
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
        const s = R.subclasses.get(seed.sub);
        if (s && s.cls === cls && nextK(hero, cls) === ((_e = R.classes.get(cls)) === null || _e === void 0 ? void 0 : _e.sub.at) && allowed(hero, s))
            dr.sub = s.id;
        if (seed.picks && typeof seed.picks === 'object')
            dr.picks = structuredClone(seed.picks);
        const swap = Array.isArray(seed.swap) ? Object.fromEntries(seed.swap.map((x) => [x.c, { out: x.out, in: x.in }])) : seed.swap;
        if (swap && typeof swap === 'object')
            dr.swap = structuredClone(swap);
        return prune(hero, dr);
    };
    const dues = (hero, dr) => {
        const { w } = walk(hero, dr);
        return w.plan[hero.build.lv.length + 1] || [];
    };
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
    const candidates = (hero, dr, d) => {
        const f = d.from;
        if (f.opts)
            return f.opts.filter((o) => allowed(hero, o)).map((o) => ({ id: o.id, n: o.n }));
        const lv = f.onlyNot ? walk(hero, dr).w.levels : {};
        if (f.grp)
            return [...R.options.values()].filter((o) => o.grp === f.grp && grpFits(f, o.id, lv) && allowed(hero, o)).map((o) => ({ id: o.id, n: o.n }));
        if (f.skills)
            return (f.skills === 'any' ? Object.keys(D.SKILLS) : f.skills).map((s) => { var _a; return ({ id: s, n: ((_a = D.SKILLS[s]) === null || _a === void 0 ? void 0 : _a.n) || s }); });
        if (f.langs)
            return (f.langs === 'any' ? Object.keys(D.LANGS) : f.langs).map((s) => ({ id: s, n: D.LANGS[s] || s }));
        if (f.tools) {
            return [...R.items.values()]
                .filter((it) => it.cat === 'tool' && (Array.isArray(f.tools) ? f.tools.includes(it.id) : f.tools === 'any' || it.kind === f.tools))
                .map((it) => ({ id: it.id, n: it.n }));
        }
        if (f.dmg)
            return f.dmg.map((t) => ({ id: t, n: (D.DAMAGE)[t] || t }));
        if (f.feats)
            return [...R.feats.values()].filter((x) => (f.feats === 'any' || f.feats.includes(x.id)) && allowed(hero, x)).map((x) => ({ id: x.id, n: x.n }));
        if (f.creatures)
            return [...R.creatures.values()].filter((c) => c.type === f.creatures.type).map((c) => ({ id: c.id, n: c.n }));
        if (f.spells) {
            const sp = f.spells;
            let lvls = Array.isArray(sp.lvl) ? sp.lvl : null;
            if (sp.lvl === 'slot' || sp.lvl === 'slot+0') {
                const cls = d.cls || dr.cls;
                const max = maxSpellLvl(castOf(R, cls, subOf(hero, dr, cls) || undefined), R.classes.get(cls), d.k);
                lvls = Array.from({ length: max }, (_, i) => i + 1);
                if (sp.lvl === 'slot+0')
                    lvls.unshift(0);
            }
            const tce = opt(hero, 'tce');
            const { owned } = walk(hero, dr).w;
            const lists = new Set(sp.lists || []);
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
                .filter((s) => (!lvls || lvls.includes(s.lvl)) && allowed(hero, s))
                .filter((s) => !sp.ids || sp.ids.includes(s.id))
                .filter((s) => { var _a, _b; return !sp.lists || more.has(s.id) || ((_a = s.lists) === null || _a === void 0 ? void 0 : _a.some((l) => lists.has(l))) || (tce && ((_b = s.listsOpt) === null || _b === void 0 ? void 0 : _b.some((l) => lists.has(l)))); })
                .filter((s) => !sp.school || sp.school.includes(s.school))
                .filter((s) => (!sp.ritual || s.ritual) && (!sp.atk || s.atk) && (!sp.time || s.time === sp.time))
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
    const useless = (hero, dr, d, cands) => {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x;
        const f = d.from;
        const no = new Map();
        const sh = after(hero, without(dr, d.id)) || before(hero);
        for (const c of cands) {
            if (f.skills && ((_c = (_b = (_a = sh.skills) === null || _a === void 0 ? void 0 : _a[c.id]) === null || _b === void 0 ? void 0 : _b.prof) !== null && _c !== void 0 ? _c : 0) >= 1)
                no.set(c.id, 'уже владеете');
            else if (f.langs && ((_d = sh.langs) === null || _d === void 0 ? void 0 : _d.includes(c.id)))
                no.set(c.id, 'уже знаете');
            else if (f.tools && ((_f = (_e = sh.prof) === null || _e === void 0 ? void 0 : _e.tools) === null || _f === void 0 ? void 0 : _f.includes(c.id)))
                no.set(c.id, 'уже владеете');
            else if (f.dmg && ((_h = (_g = sh.defense) === null || _g === void 0 ? void 0 : _g.res) === null || _h === void 0 ? void 0 : _h.includes(c.id)))
                no.set(c.id, 'уже есть');
            else if (f.opts) {
                const mods = ((_j = f.opts.find((o) => o.id === c.id)) === null || _j === void 0 ? void 0 : _j.mods) || [];
                for (const m of mods) {
                    const sk = (_k = /^skill\.exp\.([a-z]+)$/.exec(m.k)) === null || _k === void 0 ? void 0 : _k[1];
                    if (sk && ((_o = (_m = (_l = sh.skills) === null || _l === void 0 ? void 0 : _l[sk]) === null || _m === void 0 ? void 0 : _m.prof) !== null && _o !== void 0 ? _o : 0) < 1)
                        no.set(c.id, 'сначала нужно владение');
                    else if (sk && sh.skills[sk].prof >= 2)
                        no.set(c.id, 'уже удвоен');
                    const tl = (_p = /^tool\.exp\.([a-z-]+)$/.exec(m.k)) === null || _p === void 0 ? void 0 : _p[1];
                    if (tl && !((_r = (_q = sh.prof) === null || _q === void 0 ? void 0 : _q.tools) === null || _r === void 0 ? void 0 : _r.includes(tl)))
                        no.set(c.id, 'сначала нужно владение');
                    else if (tl && ((_t = (_s = sh.prof) === null || _s === void 0 ? void 0 : _s.toolsExp) === null || _t === void 0 ? void 0 : _t.includes(tl)))
                        no.set(c.id, 'уже удвоен');
                    const pr = (_u = /^skill\.prof\.([a-z]+)$/.exec(m.k)) === null || _u === void 0 ? void 0 : _u[1];
                    if (pr && mods.length === 1 && ((_x = (_w = (_v = sh.skills) === null || _v === void 0 ? void 0 : _v[pr]) === null || _w === void 0 ? void 0 : _w.prof) !== null && _x !== void 0 ? _x : 0) >= 1)
                        no.set(c.id, 'уже владеете');
                }
            }
        }
        return no;
    };
    const deadEnd = (hero, dr, d, id) => {
        const rec = d.from.opts ? d.from.opts.find((o) => o.id === id) : d.from.grp ? R.options.get(id) : d.from.feats ? R.feats.get(id) : null;
        return ((rec === null || rec === void 0 ? void 0 : rec.choose) || []).some((c) => {
            var _a, _b, _c;
            return ((_a = c.from) === null || _a === void 0 ? void 0 : _a.spells) && !c.opt && c.each === undefined && typeof ((_b = c.count) !== null && _b !== void 0 ? _b : 1) === 'number' && c.total === undefined &&
                candidates(hero, dr, { id: c.id, from: c.from, cls: d.cls, k: d.k }).length < ((_c = c.count) !== null && _c !== void 0 ? _c : 1);
        });
    };
    const inBook = (hero, dr, d) => { var _a, _b, _c; return new Set(((_a = R.choices.get(d.id)) === null || _a === void 0 ? void 0 : _a.c.how) === 'book' ? ((_c = (_b = hero.state) === null || _b === void 0 ? void 0 : _b.book) === null || _c === void 0 ? void 0 : _c[d.cls || dr.cls]) || [] : []); };
    const optionsOf = (hero, dr, d) => {
        var _a;
        const cands = candidates(hero, dr, d);
        const f = d.from;
        const bad = f.feats
            ? rejectedOne(hero, dr, `.${d.id}`, cands, (t, c) => {
                const rec = R.feats.get(c.id);
                t.picks[d.id] = (rec === null || rec === void 0 ? void 0 : rec.asi) ? { feat: c.id, ab: plusFirst(hero, rec) } : c.id;
            })
            : rejected(hero, dr, d, cands);
        const no = useless(hero, dr, d, cands);
        const had = (id) => { var _a; return !f.spells && !!((_a = bad.get(id)) === null || _a === void 0 ? void 0 : _a.includes('уже выбрано')); };
        let good = cands.filter((c) => !bad.has(c.id) || had(c.id));
        const book = inBook(hero, dr, d);
        const fresh = good.filter((c) => !book.has(c.id));
        if (fresh.length >= d.n)
            good = fresh;
        const lack = good.filter((c) => !no.has(c.id) && !had(c.id)).length < d.n;
        const know = f.spells ? new Set((_a = (after(hero, without(dr, d.id)) || before(hero)).spells) === null || _a === void 0 ? void 0 : _a.map((x) => x.id)) : null;
        return good.map((c) => {
            const o = { ...c, ok: true };
            const why = had(c.id) ? 'уже взято' : book.has(c.id) ? 'уже в книге' : no.get(c.id);
            if (why) {
                o.why = why;
                if (!(lack || book.has(c.id)) || had(c.id))
                    o.ok = false;
            }
            else if (know === null || know === void 0 ? void 0 : know.has(c.id))
                o.why = 'у вас уже есть';
            if (o.ok && deadEnd(hero, dr, d, c.id)) {
                o.ok = false;
                o.why = 'сейчас выбирать не из чего';
            }
            return o;
        });
    };
    const plusFirst = (hero, rec) => {
        const { scores, cap } = scoresNow(hero);
        const free = rec.asi.from.filter((a) => scores[a] < cap[a]);
        return Object.fromEntries((free.length >= rec.asi.n ? free : rec.asi.from).slice(0, rec.asi.n).map((a) => [a, 1]));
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
        const n = `«${nameOf(d.from.asi ? { feats: 'any' } : d.from, id)}»`;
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
    const dueQuestion = (hero, dr, d, wk) => {
        var _a;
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
            ...(!bad && onlyWay(hero, d) ? { auto: true } : {}),
            ...(((_a = f.spells) === null || _a === void 0 ? void 0 : _a.book) ? { ofBook: Array.isArray(f.spells.lvl) ? f.spells.lvl : [] } : {}),
        };
        return lazy(q, 'options', () => optionsOf(hero, dr, d));
    };
    const scoresNow = (hero) => ({ scores: (was(hero).scores), cap: Object.fromEntries(D.ABILITIES.map((a) => [a, 20])) });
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
        const { scores, cap } = scoresNow(hero);
        const v = raw && typeof raw === 'object' ? raw.ab : undefined;
        const done = !!v && Object.keys(v).length === f.asi.n;
        return {
            id: `plus:${d.id}`, kind: 'plus', title: f.n, n: f.asi.n, value: v, rec: null, need: true, data: d,
            options: f.asi.from.map((a) => ({ id: a, n: D.ABILITY_NAMES[a], ok: true, v: scores[a], ...(scores[a] >= cap[a] ? { why: `уже ${cap[a]}, не вырастет` } : {}) })),
            done, todo: done ? undefined : 'Выберите, что поднимает черта.',
        };
    };
    const swapQuestions = (hero, dr, q) => {
        var _a, _b, _c, _d;
        const w0 = was(hero);
        const k = nextK(hero, dr.cls);
        const out = [];
        const put = (cid, title, from, had, make) => {
            const sw = dr.swap[cid];
            const one = {
                id: `swap:${cid}`, kind: 'swap', title, n: 1, need: false, rec: null, src: srcOf(cid), data: { id: cid, from, cls: dr.cls, k },
                value: sw || null, done: !sw || (!!sw.out && !!sw.in),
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
            if (!own || !(ways.includes('level') || (ways.includes('learn') && q.some((d) => d.id === cid)) || (ways.includes('asi') && hasAsi) || (ways.includes('asi-tce') && hasAsi && opt(hero, 'tce'))))
                continue;
            const d = { id: cid, n: 1, from: ch.c.from, cls: ((_d = ch.owner) === null || _d === void 0 ? void 0 : _d.cls) || dr.cls, k };
            put(cid, ch.c.n || cid, ch.c.from, had, (outId) => {
                const taken = [...had, ...asList(dr.picks[cid])];
                const cands = candidates(hero, dr, d).filter((c) => !taken.includes(c.id));
                const no = ch.c.from.spells ? new Map() : rejectedOne(hero, dr, 'swap', cands, (t, c) => { t.swap[cid] = { out: outId, in: c.id }; });
                const dull = useless(hero, { ...dr, swap: { ...dr.swap, [cid]: { out: outId, in: '' } } }, d, cands);
                return cands.filter((c) => !no.has(c.id)).map((c) => ({ ...c, ok: !dull.has(c.id) && !deadEnd(hero, dr, d, c.id), ...(dull.has(c.id) ? { why: dull.get(c.id) } : {}) }));
            });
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
                const tce = opt(hero, 'tce');
                const know = new Set(before(hero).spells.map((s) => s.id));
                return [...R.spells.values()]
                    .filter((s) => s.lvl === lvl && allowed(hero, s) && !now.includes(s.id))
                    .filter((s) => !g.swap.schools || g.swap.schools.includes(s.school))
                    .filter((s) => !g.swap.lists || g.swap.lists.some((l) => { var _a, _b; return ((_a = s.lists) === null || _a === void 0 ? void 0 : _a.includes(l)) || (tce && ((_b = s.listsOpt) === null || _b === void 0 ? void 0 : _b.includes(l))); }))
                    .sort((a, b) => String(a.n).localeCompare(String(b.n), 'ru'))
                    .map((s) => ({ id: s.id, n: s.n, lvl: s.lvl, ok: !know.has(s.id), ...(know.has(s.id) ? { why: 'уже знаете' } : {}) }));
            });
        }
        return out;
    };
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
        var _a, _b, _c, _d, _e, _f;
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
            qs.push({
                id: 'sub', kind: 'sub', title: cls.sub.n, n: 1, value: dr.sub, rec: null, need: true, done: !!dr.sub,
                options: [...R.subclasses.values()].filter((s) => s.cls === cls.id && allowed(hero, s)).map((s) => ({ id: s.id, n: s.n, ok: true })),
                todo: dr.sub ? undefined : 'Выберите, куда растёт ваш класс.',
            });
            if (!dr.sub)
                return qs;
        }
        const wk = walk(hero, dr);
        const q = wk.w.plan[hero.build.lv.length + 1] || [];
        for (const d of q) {
            if ((_d = d.from) === null || _d === void 0 ? void 0 : _d.asi)
                qs.push(asiQuestion(hero, dr, d, wk));
            else {
                qs.push(dueQuestion(hero, dr, d, wk));
                if ((_e = d.from) === null || _e === void 0 ? void 0 : _e.feats) {
                    const p = plusQuestion(hero, dr, d);
                    if (p)
                        qs.push(p);
                }
            }
            const raw = dr.picks[d.id];
            if (((_f = d.from) === null || _f === void 0 ? void 0 : _f.asi) && (raw === null || raw === void 0 ? void 0 : raw.feat)) {
                const p = plusQuestion(hero, dr, d);
                if (p)
                    qs.push(p);
            }
        }
        qs.push(...swapQuestions(hero, dr, q));
        return qs;
    });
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
                const own = was(hero).owned;
                for (const other of Object.keys(t.swap))
                    if (sharedSwap(R, key, own) === other || sharedSwap(R, other, own) === key)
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
        const ids = d.from.opts.filter((o) => allowed(hero, o)).map((o) => o.id);
        return ids.length === d.n ? ids : null;
    };
    const prune = (hero, dr) => {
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
            }
            if (!gone.length && !put)
                break;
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
    return { rules: R, classes, start, questions, answer, rollHp, rolled, gains, diff, effect, before, after, finish, nameOf, nextK };
}
