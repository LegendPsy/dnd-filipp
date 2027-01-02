// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/repick.js
import * as D from '../format/dict.js';
import { walkHero } from '../format/hero.js';
import { mayTake, tableOf } from '../format/allow.js';
import { beings } from '../format/kin.js';
class Errs {
    constructor() {
        this.list = [];
    }
    add(p, m) {
        this.list.push([p, m]);
    }
}
const walk = (hero, rules) => {
    const r = new Errs();
    return { w: walkHero(hero, rules, (r)), errs: r.list };
};
const asList = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);
const swaps = (c, way) => asList(c === null || c === void 0 ? void 0 : c.swap).includes(way);
export function pickName(rules, from, id) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p;
    if (from === null || from === void 0 ? void 0 : from.opts)
        return (_b = (_a = from.opts.find((o) => o.id === id)) === null || _a === void 0 ? void 0 : _a.n) !== null && _b !== void 0 ? _b : id;
    if (from === null || from === void 0 ? void 0 : from.spells)
        return (_d = (_c = rules.spells.get(id)) === null || _c === void 0 ? void 0 : _c.n) !== null && _d !== void 0 ? _d : id;
    if (from === null || from === void 0 ? void 0 : from.grp)
        return (_f = (_e = rules.options.get(id)) === null || _e === void 0 ? void 0 : _e.n) !== null && _f !== void 0 ? _f : id;
    if (from === null || from === void 0 ? void 0 : from.dmg)
        return (_g = (D.DAMAGE)[id]) !== null && _g !== void 0 ? _g : id;
    if (from === null || from === void 0 ? void 0 : from.skills)
        return (_j = (_h = (D.SKILLS)[id]) === null || _h === void 0 ? void 0 : _h.n) !== null && _j !== void 0 ? _j : id;
    if (from === null || from === void 0 ? void 0 : from.langs)
        return (_k = (D.LANGS)[id]) !== null && _k !== void 0 ? _k : id;
    if (from === null || from === void 0 ? void 0 : from.tools)
        return (_m = (_l = rules.items.get(id)) === null || _l === void 0 ? void 0 : _l.n) !== null && _m !== void 0 ? _m : id;
    if (from === null || from === void 0 ? void 0 : from.creatures)
        return (_p = (_o = rules.creatures.get(id)) === null || _o === void 0 ? void 0 : _o.n) !== null && _p !== void 0 ? _p : id;
    return id;
}
const choiceName = (rules, id) => { var _a; return ((_a = rules.choices.get(id)) === null || _a === void 0 ? void 0 : _a.c.n) || (id.endsWith('-skills') ? 'Навыки класса' : id); };
const picksAt = (build, at) => (at ? build.lv[at - 1].picks : build.picks) || {};
export function restPicks(hero, rulesIn) {
    var _a, _b, _c, _d;
    const rules = tableOf(rulesIn, hero);
    const { w } = walk(hero, rules);
    const open = ((_a = hero.state) === null || _a === void 0 ? void 0 : _a.pickOpen) || [];
    const out = [];
    const put = (c, from, x) => {
        const now = w.picked.get(c) || [];
        out.push({ c, n: choiceName(rules, c), kind: 'long', now: [...now], names: now.map((id) => pickName(rules, from, id)), need: 0, open: open.includes(c), from, ...x });
    };
    w.plan.forEach((q, at) => {
        var _a, _b;
        const have = picksAt(hero.build, at);
        for (const d of q) {
            if (d.asi || d.from.asi || d.from.feats || d.late || ((_b = (_a = hero.state) === null || _a === void 0 ? void 0 : _a.pick) === null || _b === void 0 ? void 0 : _b[d.id]) !== undefined)
                continue;
            const need = d.n - asList(have[d.id]).length;
            if (need > 0)
                put(d.id, d.from, { kind: 'none', need, open: true, at });
        }
    });
    const missing = new Set(out.map((x) => x.c));
    for (const [c] of w.picked) {
        const ch = (_b = rules.choices.get(c)) === null || _b === void 0 ? void 0 : _b.c;
        if (!ch || !swaps(ch, 'long') || missing.has(c))
            continue;
        if (ch.from.opts && ch.from.opts.filter((o) => clsFits(w, ch.from, o.id)).length < 2)
            continue;
        put(c, ch.from, {});
    }
    for (const o of w.owned) {
        const c = (_c = o.f.rest) === null || _c === void 0 ? void 0 : _c.swap;
        if (c && ((_d = w.picked.get(c)) === null || _d === void 0 ? void 0 : _d.length))
            put(c, rules.choices.get(c).c.from, { kind: 'one', n: o.f.n, ...(o.f.rest.all ? { all: true } : {}) });
    }
    return out;
}
function pool(hero, rules, f) {
    const ok = (x) => mayTake(hero, rules, x);
    if (f.opts)
        return f.opts.filter(ok).map((x) => x.id);
    if (f.grp)
        return [...rules.options.values()].filter((x) => x.grp === f.grp && ok(x)).map((x) => x.id);
    if (f.spells)
        return [...rules.spells.values()].filter((x) => ok(x) && !(Array.isArray(f.spells.lvl) && !f.spells.lvl.includes(x.lvl))).sort((a, b) => a.lvl - b.lvl || String(a.n).localeCompare(String(b.n), 'ru')).map((x) => x.id);
    if (f.skills)
        return f.skills === 'any' ? Object.keys(D.SKILLS) : f.skills;
    if (f.langs)
        return f.langs === 'any' ? Object.keys(D.LANGS) : f.langs;
    if (f.tools)
        return [...rules.items.values()].filter((x) => x.cat === 'tool').map((x) => x.id);
    if (f.dmg)
        return f.dmg;
    if (f.creatures)
        return beings(rules, f.creatures).filter((x) => x.type === f.creatures.type).map((x) => x.id);
    return [];
}
function clsFits(w, f, id) {
    var _a, _b;
    const ok = (p) => !p || ((!p.cls || p.cls.some((x) => w.levels[x] > 0))
        && (!p.has || p.has.some((x) => w.owned.some((o) => o.id === x)))
        && (!p.or || p.or.some(ok)));
    return ok((_b = (_a = f.opts) === null || _a === void 0 ? void 0 : _a.find((o) => o.id === id)) === null || _b === void 0 ? void 0 : _b.pre);
}
function fits(hero, rules, put, f, taken) {
    const all = pool(hero, rules, f).filter((id) => !taken.includes(id));
    if (!all.length)
        return [];
    const { w, errs } = walk(put(all), rules);
    const bad = new Set();
    for (const [p, m] of errs)
        if (/^(state|build)\./.test(p))
            for (const x of m.match(/«[^»]+»/g) || [])
                bad.add(x.slice(1, -1));
    return all.filter((id) => !bad.has(id) && clsFits(w, f, id));
}
function fresh(sh, f, ids) {
    const has = (id) => { var _a, _b, _c, _d, _e, _f, _g; return (f.spells ? (_a = sh.spells) === null || _a === void 0 ? void 0 : _a.some((x) => x.id === id && x.how !== 'list') : f.skills ? ((_d = (_c = (_b = sh.skills) === null || _b === void 0 ? void 0 : _b[id]) === null || _c === void 0 ? void 0 : _c.prof) !== null && _d !== void 0 ? _d : 0) >= 1 : f.langs ? (_e = sh.langs) === null || _e === void 0 ? void 0 : _e.includes(id) : f.tools ? (_g = (_f = sh.prof) === null || _f === void 0 ? void 0 : _f.tools) === null || _g === void 0 ? void 0 : _g.includes(id) : false); };
    const left = ids.filter((id) => !has(id));
    return left.length ? left : ids;
}
const withDay = (hero, add) => { var _a; return ({ ...hero, state: { ...hero.state, pick: { ...(((_a = hero.state) === null || _a === void 0 ? void 0 : _a.pick) || {}), ...add } } }); };
function withBuild(hero, at, add) {
    const b = hero.build, picks = { ...picksAt(b, at), ...add };
    return { ...hero, build: at ? { ...b, lv: b.lv.map((e, i) => (i === at - 1 ? { ...e, picks } : e)) } : { ...b, picks } };
}
function swapIn(hero, c, out, into) {
    var _a;
    const h = structuredClone(hero);
    for (let i = h.build.lv.length - 1; i >= 0; i--) {
        const e = h.build.lv[i];
        const s = (e.swap || []).find((x) => x.c === c && x.in === out);
        if (s) {
            if (s.out === into)
                e.swap = e.swap.filter((x) => x !== s);
            else
                s.in = into;
            if (!e.swap.length)
                delete e.swap;
            return h;
        }
        const a = (_a = e.picks) === null || _a === void 0 ? void 0 : _a[c];
        if (asList(a).includes(out)) {
            e.picks[c] = Array.isArray(a) ? a.map((x) => (x === out ? into : x)) : into;
            return h;
        }
    }
    return h;
}
export function pickSet(c, cmd) {
    var _a;
    const e = restPicks(c.h, c.rules).find((x) => x.c === cmd.c);
    if (!e)
        return c.no('none', 'Такого выбора у героя сейчас нет');
    if (!e.open)
        c.no('rest', 'Сменить можно после долгого отдыха, пока не начался день', { go: 'rest.long' });
    const opts = cmd.opts || {};
    const words = (f, ids) => Object.fromEntries(ids.map((id) => [id, pickName(c.rules, f, id)]));
    let k = 0;
    const ask = (n, f, from) => {
        const field = k ? `v${k + 1}` : 'v';
        k++;
        if (!from.length)
            c.no('none', `«${e.n}»: сейчас выбирать не из чего`);
        const v = opts[field];
        if (v === undefined || !from.includes(v))
            c.no('need', n, { need: { field, n, from, pick: e.c, words: words(f, from), ...(f.spells ? { spells: true } : f.dmg ? { dmg: true } : {}) } });
        return (v);
    };
    if (e.kind === 'one') {
        if (!e.now.includes(opts.out))
            c.no('need', `${e.n}: что убрать?`, { need: { field: 'out', n: 'Убрать', from: e.now, pick: e.c, words: words(e.from, e.now), ...(e.from.spells ? { spells: true } : {}) } });
        const at = c.h.build.lv.findIndex((x) => { var _a; return (_a = x.picks) === null || _a === void 0 ? void 0 : _a[e.c]; }) + 1;
        const v = ask(`${e.n}: что взять вместо «${pickName(c.rules, e.from, opts.out)}»?`, e.from, fresh(c.sheet(), e.from, fits(c.h, c.rules, (ids) => withBuild(c.h, at, { [e.c]: ids }), e.from, e.now)));
        c.h.build = swapIn(c.h, e.c, opts.out, v).build;
        if (!e.all)
            c.st.pickOpen = c.st.pickOpen.filter((x) => x !== e.c);
        if (!c.st.pickOpen.length)
            delete c.st.pickOpen;
        c.emit('pick', { c: e.c, v });
        c.dirty();
        return;
    }
    const add = {};
    const day = e.kind === 'long';
    const put = (x) => (day ? withDay(c.h, { ...add, ...x }) : withBuild(c.h, (e.at), { ...add, ...x }));
    const choices = (id, from, got) => {
        const ids = fits(c.h, c.rules, (x) => put({ [id]: x }), from, day ? [...got, ...e.now] : got);
        return day && from.spells ? ids : fresh(c.sheet(), from, ids);
    };
    const answer = (id, from, n, had, title) => {
        var _a;
        const got = [...had];
        for (let i = 0; i < n; i++)
            got.push(ask(n > 1 ? `${title}: ещё ${n - i}` : title, from, choices(id, from, got)));
        add[id] = got.length > 1 ? got : got[0];
        for (const x of got.slice(had.length)) {
            const rec = ((_a = from.opts) === null || _a === void 0 ? void 0 : _a.find((o) => o.id === x)) || (from.grp ? c.rules.options.get(x) : null);
            for (const ch of (rec === null || rec === void 0 ? void 0 : rec.choose) || [])
                answer(ch.id, ch.from, typeof ch.count === 'number' ? ch.count : 1, [], ch.n || title);
        }
    };
    const at = picksAt(c.h.build, (_a = e.at) !== null && _a !== void 0 ? _a : 0);
    answer(e.c, e.from, day ? 1 : e.need, day ? [] : asList(at[e.c]), e.n);
    if (day)
        c.st.pick = { ...(c.st.pick || {}), ...add };
    else
        c.h.build = put({}).build;
    c.emit('pick', { c: e.c, v: asList(add[e.c]).at(-1) });
    c.dirty();
}
export function openPicks(c) {
    var _a;
    for (const id of Object.keys(c.st.pick || {}))
        if (swaps((_a = c.rules.choices.get(id)) === null || _a === void 0 ? void 0 : _a.c, 'act'))
            delete c.st.pick[id];
    if (c.st.pick && !Object.keys(c.st.pick).length)
        delete c.st.pick;
    const ids = restPicks(c.h, c.rules).filter((x) => x.kind !== 'none').map((x) => x.c);
    if (ids.length)
        c.st.pickOpen = ids;
    else
        delete c.st.pickOpen;
}
export function fitPicks(c) {
    if (!c.st.pick && !c.st.pickOpen)
        return;
    for (let go = true; go && c.st.pick;) {
        const { w, errs } = walk(c.h, c.rules);
        const bad = Object.keys(c.st.pick).filter((id) => !w.picked.has(id) || errs.some(([p]) => p === `state.pick.${id}`));
        go = bad.length > 0;
        const pick = Object.fromEntries(Object.entries(c.st.pick).filter(([id]) => !bad.includes(id)));
        if (Object.keys(pick).length)
            c.st.pick = pick;
        else
            delete c.st.pick;
    }
    const have = new Set(restPicks(c.h, c.rules).map((x) => x.c));
    const open = (c.st.pickOpen || []).filter((id) => have.has(id));
    if (open.length)
        c.st.pickOpen = open;
    else
        delete c.st.pickOpen;
}
export function actPick(c, a, opts) {
    var _a;
    const ch = c.rules.choices.get(a.pick).c;
    const max = a.pickMax === undefined ? 9 : (_a = c.num(a.pickMax)) !== null && _a !== void 0 ? _a : 9;
    const from = fits(c.h, c.rules, (ids) => withDay(c.h, { [a.pick]: ids }), ch.from, []).filter((id) => !ch.from.spells || c.rules.spells.get(id).lvl <= max);
    if (!from.length)
        c.no('none', `«${a.n || ch.n}»: сейчас выбирать не из чего`);
    if (!from.includes(opts.v))
        c.no('need', `${ch.n}: какое?`, { need: { field: 'v', n: ch.n, from, words: Object.fromEntries(from.map((id) => [id, pickName(c.rules, ch.from, id)])), ...(ch.from.spells ? { spells: true } : {}) } });
}
