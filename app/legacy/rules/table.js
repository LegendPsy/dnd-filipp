// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/table.js
import { makeRules, collectChoices } from '../engine/format/check.js';
import { rules2014 } from './2014/index.js';
import { R24, TIED } from './2024/index.js';
const BASE = '2014', NEXT = '2024';
const YEARS = [BASE, NEXT];
const READY = [BASE];
const INSP = 'rule:insp';
const rerolls = (hero) => { var _a, _b; return ((_b = (_a = hero.house) === null || _a === void 0 ? void 0 : _a.rules) === null || _b === void 0 ? void 0 : _b.insp_any) === true; };
export const KINDS = ({ cls: 'classes', sub: 'subclasses', feat: 'feats', spell: 'spells', race: 'races', bg: 'backgrounds', opt: 'options', item: 'items' });
const PARTS = [...Object.keys(KINDS), 'cf'];
const mixOf = (hero) => { var _a; return ((_a = hero.house) === null || _a === void 0 ? void 0 : _a.mix) || {}; };
export const tableKey = (hero) => `${hero.edition || BASE}|${Object.entries(mixOf(hero)).map(([k, v]) => `${k}=${v}`).sort().join('|')}`;
function takes(mix, kind, id, book) {
    var _a, _b;
    const v = (_a = mix[`${kind}:${id}`]) !== null && _a !== void 0 ? _a : (book && ((_b = mix[`book:${book}/${kind}`]) !== null && _b !== void 0 ? _b : mix[`book:${book}`]));
    return v ? v !== 'no' : undefined;
}
let born;
function bornIn(b, id) {
    if (!born) {
        const hosts = new Map();
        const look = (f, book) => {
            var _a, _b, _c;
            for (const c of f.choose || []) {
                if ((_a = c.from) === null || _a === void 0 ? void 0 : _a.grp)
                    (_b = (hosts.get(c.from.grp) || hosts.set(c.from.grp, new Set()).get(c.from.grp))) === null || _b === void 0 ? void 0 : _b.add(book);
                for (const o of ((_c = c.from) === null || _c === void 0 ? void 0 : _c.opts) || [])
                    look(o, book);
            }
        };
        for (const list of ['classes', 'subclasses', 'feats'])
            for (const r of b[list])
                for (const f of [r, ...(Array.isArray(r.feats) ? r.feats : [])])
                    look(f, r.book);
        born = new Set(b.options.filter((o) => { var _a; return !o.opt && ((_a = hosts.get(o.grp)) === null || _a === void 0 ? void 0 : _a.has(o.book)); }).map((o) => o.id));
    }
    return born.has(id);
}
const bookFor = (b, kind, r, own) => ((kind === 'opt' && bornIn(b, r.id)) || (own && own.book === r.book) ? undefined : r.book);
function yearOf(hero, kind, id) {
    if (!versions(kind, id))
        return BASE;
    const own = mixOf(hero)[`${kind}:${id}`];
    return YEARS.includes(own) ? own : hero.edition || BASE;
}
const versions = (kind, id) => Object.hasOwn((R24)[kind] || {}, id);
function each(list, f) {
    if (!list)
        return list;
    let hit = false;
    const out = list.map((x) => { const y = f(x); if (y !== x)
        hit = true; return y; });
    return hit ? out : list;
}
function ruled(r, take, off) {
    if (take === undefined || r.opt === 'swaps')
        return r;
    if (take && !r.opt)
        return r;
    const { opt: _opt, ...rest } = r;
    return take ? rest : { ...rest, off };
}
const added = (f, own) => f.opt === 'tce' || (!!f.book && !!own.book && f.book !== own.book);
function inside(mix, rec) {
    const one = (f, off) => deep(ruled(f, takes(mix, 'cf', `${rec.id}:${f.id}`, added(f, rec) ? f.book : undefined), off));
    const deep = (f) => {
        const choose = each(f.choose, (c) => {
            var _a, _b;
            const opts = each((_a = c.from) === null || _a === void 0 ? void 0 : _a.opts, (o) => one(o, 'new'));
            return opts === ((_b = c.from) === null || _b === void 0 ? void 0 : _b.opts) ? c : { ...c, from: { ...c.from, opts } };
        });
        return choose === f.choose ? f : { ...f, choose };
    };
    const feats = Array.isArray(rec.feats) ? each(rec.feats, (f) => (typeof f === 'string' ? f : one(f, 'all'))) : rec.feats;
    const r = deep(rec);
    return feats === rec.feats ? r : { ...r, feats };
}
function race(mix, r) {
    const subs = each(r.subs, (s) => inside(mix, ruled(s, takes(mix, 'race', `${r.id}/${s.id}`, bookFor(null, 'race', s, r)), 'new')));
    return subs === r.subs ? r : { ...r, subs };
}
function lists(mix, s, classes) {
    if (!s.listsOpt)
        return s;
    const say = s.listsOpt.map((l) => {
        var _a;
        const f = (_a = classes.get(l)) === null || _a === void 0 ? void 0 : _a.feats.find((x) => x.id === `${l}-extra-spells`);
        return [l, takes(mix, 'cf', `${l}:${f === null || f === void 0 ? void 0 : f.id}`, (f === null || f === void 0 ? void 0 : f.book) || 'tce')];
    });
    if (say.every(([, t]) => t === undefined))
        return s;
    const { listsOpt: _l, ...rest } = s;
    const by = (t) => say.filter((x) => x[1] === t).map((x) => x[0]);
    const yes = by(true), no = by(false), wait = by(undefined);
    return { ...rest, ...(yes.length ? { lists: [...(s.lists || []), ...yes] } : {}), ...(no.length ? { listsWas: no } : {}), ...(wait.length ? { listsOpt: wait } : {}) };
}
function atClass(s, cls) {
    const first = Object.keys(s.levels).map(Number).sort((a, b) => a - b)[0];
    if (!cls || first === cls.sub.at)
        return s;
    const { [first]: start, ...rest } = s.levels;
    return { ...s, levels: { [cls.sub.at]: start, ...rest } };
}
export function tableRules(hero = {}) {
    const b = rules2014();
    const mix = mixOf(hero), base = hero.edition || BASE;
    if (base === BASE && !Object.keys(mix).length)
        return b;
    for (const [kind, list] of Object.entries(KINDS)) {
        b[list] = each(b[list], (r) => {
            const take = takes(mix, kind, r.id, bookFor(b, kind, r));
            const own = yearOf(hero, kind, r.id) === NEXT ? { ...(R24)[kind][r.id](r, base), year: NEXT } : r;
            const x = inside(mix, ruled(own, take, 'new'));
            return kind === 'race' ? race(mix, x) : x;
        });
    }
    const classes = new Map(b.classes.map((c) => [c.id, c]));
    b.subclasses = each(b.subclasses, (s) => { var _a; return (s.year || ((_a = classes.get(s.cls)) === null || _a === void 0 ? void 0 : _a.year) ? atClass(s, classes.get(s.cls)) : s); });
    b.spells = each(b.spells, (s) => lists(mix, s, classes));
    for (const [id, x] of Object.entries(R24.rule)) {
        if (yearOf(hero, 'rule', id) !== NEXT)
            continue;
        b.conditions = each(b.conditions, (c) => { var _a; return (((_a = x.cond) === null || _a === void 0 ? void 0 : _a[c.id]) ? { ...x.cond[c.id](c), year: NEXT } : c); });
        if (x.play)
            b.play = { ...b.play, ...x.play };
        if (x.text)
            b.words = { ...b.words, ...x.text };
    }
    return b;
}
const KEEP = 4;
export function makeTables() {
    const sets = new Map();
    let all = null;
    const index = () => {
        if (all)
            return all;
        const b = rules2014();
        const kinds = new Map(PARTS.map((k) => [k, new Map()]));
        const choices = new Set();
        const homes = new Map();
        const add = (kind, id, r, book) => { var _a; (_a = kinds.get(kind)) === null || _a === void 0 ? void 0 : _a.set(id, r); homes.set(`${kind}:${id}`, book); };
        const owners = new Map();
        for (const [kind, list] of Object.entries(KINDS))
            for (const r of b[list]) {
                add(kind, r.id, r, bookFor(b, kind, r));
                if (kind === 'race')
                    for (const s of r.subs || [])
                        add(kind, `${r.id}/${s.id}`, s, bookFor(b, kind, s, r));
                const deep = (f) => { var _a; for (const c of f.choose || [])
                    for (const o of ((_a = c.from) === null || _a === void 0 ? void 0 : _a.opts) || []) {
                        put(o, c);
                        deep(o);
                    } };
                const put = (f, c = {}) => { if (!added(f, r))
                    return; add('cf', `${r.id}:${f.id}`, f, f.book); owners.set(`${r.id}:${f.id}`, { by: r.n, of: kind, from: c.n || '', ch: c.id || '' }); };
                for (const own of [r, ...(r.subs || [])]) {
                    deep(own);
                    for (const f of Array.isArray(own.feats) ? own.feats : []) {
                        put(f);
                        deep(f);
                    }
                }
            }
        for (const set of [b, tableRules({ edition: NEXT })])
            for (const id of collectChoices(set).map.keys())
                choices.add(id);
        return (all = { kinds, choices, homes, owners });
    };
    const of = (hero) => {
        const key = tableKey(hero);
        let r = sets.get(key);
        if (r) {
            if (sets.size > 1) {
                sets.delete(key);
                sets.set(key, r);
            }
            return r;
        }
        r = makeRules(tableRules(hero));
        r.table = tables;
        sets.set(key, r);
        if (sets.size > KEEP)
            sets.delete((sets.keys().next().value));
        return r;
    };
    const can = (k, v) => {
        var _a;
        const [kind, ...more] = k.split(':'), id = more.join(':');
        if (kind === 'rule')
            return versions('rule', id) && YEARS.includes(v);
        if (kind === 'book') {
            const [book, part] = id.split('/');
            return ['yes', 'no'].includes(v) && [...index().kinds].some(([p, m]) => (!part || p === part) && [...m.keys()].some((x) => bookOf(`${p}:${x}`) === book));
        }
        const r = (_a = index().kinds.get(kind)) === null || _a === void 0 ? void 0 : _a.get(id);
        return !!r && r.opt !== 'swaps' && (YEARS.includes(v) ? versions(kind, id) : ['yes', 'no'].includes(v));
    };
    const itemOf = (kind, id, r) => {
        var _a, _b;
        return ({
            k: `${kind}:${id}`, kind, id, n: r.n, ...(bookOf(`${kind}:${id}`) ? { book: bookOf(`${kind}:${id}`) } : {}), ...(typeof r.cls === 'string' ? { cls: r.cls } : {}),
            ...(kind === 'spell' ? { lvl: r.lvl } : {}), ...(r.grp ? { grp: r.grp } : {}), ...(kind === 'cf' ? index().owners.get(id) : {}),
            ...(kind === 'race' && id.includes('/') ? { by: (_b = (_a = index().kinds.get('race')) === null || _a === void 0 ? void 0 : _a.get(id.split('/')[0])) === null || _b === void 0 ? void 0 : _b.n } : {}),
        });
    };
    const recOf = (k) => { var _a; const i = k.indexOf(':'); return (_a = index().kinds.get(k.slice(0, i))) === null || _a === void 0 ? void 0 : _a.get(k.slice(i + 1)); };
    const bookOf = (k) => index().homes.get(k);
    const asks = (book, part) => [...index().kinds].some(([p, m]) => (!part || p === part) && [...m].some(([x, r]) => bookOf(`${p}:${x}`) === book && r.opt === 'tce'));
    const put = (s, k, v) => {
        var _a, _b, _c;
        var _d;
        const { mix, opt } = s;
        const kind = k.slice(0, k.indexOf(':'));
        if (kind === 'book') {
            const [book, part] = k.slice(5).split('/');
            if (book === 'tce') {
                if (opt.tce) {
                    for (const p of ['cf', 'opt'])
                        (_a = mix[_d = `book:tce/${p}`]) !== null && _a !== void 0 ? _a : (mix[_d] = 'yes');
                    opt.swaps = true;
                }
                delete opt.tce;
            }
            for (const x of Object.keys(mix)) {
                if (part ? x.startsWith(`${part}:`) && bookOf(x) === book : x.startsWith(`${k}/`) || bookOf(x) === book)
                    if (!YEARS.includes(mix[x]))
                        delete mix[x];
            }
            if (book === 'tce' && (!part || part === 'cf')) {
                if ((v !== null && v !== void 0 ? v : (part && mix['book:tce'])) === 'yes')
                    opt.swaps = true;
                else
                    delete opt.swaps;
            }
        }
        delete mix[k];
        if (v === undefined)
            return;
        const [book, part] = kind === 'book' ? k.slice(5).split('/') : [bookOf(k)];
        const over = kind === 'book' ? (part ? mix[`book:${book}`] : undefined) : book && ((_b = mix[`book:${book}/${kind}`]) !== null && _b !== void 0 ? _b : mix[`book:${book}`]);
        if (YEARS.includes(v) ? v === (s.edition || BASE) && over !== 'no' : v === over)
            return;
        if (v === 'yes' && !over && (kind === 'book' ? !asks(book || '', part) : ((_c = recOf(k)) === null || _c === void 0 ? void 0 : _c.opt) !== 'tce'))
            return;
        mix[k] = v;
    };
    const tables = {
        of,
        can,
        set: (hero, cmd) => {
            var _a;
            const { mix: m0, opt: o0, rules: r0, ...rest } = hero.house || {};
            const rules = { ...(r0 || {}) };
            const s = { edition: hero.edition, mix: { ...(m0 || {}) }, opt: { ...(o0 || {}) } };
            for (const x of cmd.list || [cmd]) {
                if (x.k === '*' || x.k === INSP)
                    delete rules.insp_any;
                if (x.k === '*') {
                    if (s.opt.tce || s.mix['book:tce'] === 'yes' || s.mix['book:tce/cf'] === 'yes')
                        delete s.opt.swaps;
                    delete s.opt.tce;
                    s.mix = {};
                    continue;
                }
                put(s, x.k, x.v);
                if (YEARS.includes((_a = x.v) !== null && _a !== void 0 ? _a : ''))
                    for (const pair of TIED)
                        if (pair.includes(x.k))
                            for (const k of pair)
                                if (k !== x.k && mixOf(hero)[k] !== 'no')
                                    put(s, k, x.v);
            }
            const house = { ...rest, ...(Object.keys(rules).length ? { rules } : {}), ...(Object.keys(s.opt).length ? { opt: s.opt } : {}), ...(Object.keys(s.mix).length ? { mix: s.mix } : {}) };
            return Object.keys(house).length ? house : undefined;
        },
        now: (hero, k) => {
            var _a, _b, _c;
            const mix = mixOf(hero), kind = k.slice(0, k.indexOf(':')), id = k.slice(kind.length + 1);
            if (kind === 'rule')
                return k === INSP && rerolls(hero) ? NEXT : yearOf(hero, 'rule', id);
            if (kind !== 'book') {
                const r = (_a = index().kinds.get(kind)) === null || _a === void 0 ? void 0 : _a.get(id), t = takes(mix, kind, id, bookOf(k));
                return t === false || (t === undefined && !!(r === null || r === void 0 ? void 0 : r.opt) && ((_c = (_b = hero.house) === null || _b === void 0 ? void 0 : _b.opt) === null || _c === void 0 ? void 0 : _c[r.opt]) !== true) ? 'no' : versions(kind, id) ? yearOf(hero, kind, id) : 'yes';
            }
            const [book, part] = id.split('/');
            const say = new Set([...index().kinds].filter(([p]) => !part || p === part).flatMap(([p, m]) => [...m].filter(([x, r]) => bookOf(`${p}:${x}`) === book && r.opt !== 'swaps').map(([x]) => (tables.now(hero, `${p}:${x}`) === 'no' ? 'no' : 'yes'))));
            return say.size > 1 ? 'part' : say.has('no') ? 'no' : 'yes';
        },
        list: () => {
            const books = {};
            for (const [p, m] of index().kinds)
                for (const [x, r] of m) {
                    const book = bookOf(`${p}:${x}`);
                    if (book && r.opt !== 'swaps' && !r.archive)
                        (books[book] || (books[book] = {}))[p] = (books[book][p] || 0) + 1;
                }
            return { years: Object.entries(R24).flatMap(([kind, m]) => Object.keys(m).map((id) => `${kind}:${id}`)), books };
        },
        items: (o = {}) => [...index().kinds].filter(([p]) => !o.kind || p === o.kind)
            .flatMap(([p, m]) => [...m].filter(([id, r]) => (!o.book || bookOf(`${p}:${id}`) === o.book) && r.opt !== 'swaps' && !r.archive).map(([id, r]) => itemOf(p, id, r))),
        item: (k) => { const i = k.indexOf(':'), r = recOf(k); return r && itemOf(k.slice(0, i), k.slice(i + 1), r); },
        refs: (k) => {
            if (!k.startsWith('rule:'))
                return [k];
            const x = R24.rule[k.slice(5)];
            return x ? [...Object.keys(x.cond || {}).map((c) => `cond:${c}`), ...Object.keys(x.text || {}).map((t) => `rule:${t}`)] : [];
        },
        base: (hero) => hero.edition || BASE,
        ready: READY,
        years: (k) => { const i = k.indexOf(':'); return versions(k.slice(0, i), k.slice(i + 1)) ? YEARS : []; },
        said: (hero) => {
            var _a, _b;
            return ({
                ...(((_b = (_a = hero.house) === null || _a === void 0 ? void 0 : _a.opt) === null || _b === void 0 ? void 0 : _b.tce) ? { 'book:tce/cf': 'yes', 'book:tce/opt': 'yes' } : {}),
                ...(rerolls(hero) ? { [INSP]: NEXT } : {}),
                ...mixOf(hero),
            });
        },
        asked: (id) => index().choices.has(id),
    };
    return tables;
}
