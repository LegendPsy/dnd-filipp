// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/create/create.js
import * as D from '../format/dict.js';
import { makeRules, eachFeature } from '../format/check.js';
import { walkHero, heroPlan, checkHero, castOf, maxSpellLvl, raceLangs, grpFits } from '../format/hero.js';
import { derive } from '../core/derive.js';
import { cryptoSource } from '../core/dice.js';
import { STEPS } from './steps.js';
import { enough, EVEN, mayTake, offered, shown, tableOf, campaignOf } from '../format/allow.js';
import { beings } from '../format/kin.js';
import { GEN, rollSix, poolOf, spread, buySuggest, scoresProblem } from './scores.js';
import { gearQuestions, gearItems, parseMoney, rollGold as rollGoldDice, handsFor } from './equip.js';
import { prepPlan } from './prep.js';
import { uselessOf, wantsProf, NEED_PROF } from './useless.js';
const GEAR_PREF = ['longsword', 'warhammer', 'rapier', 'mace', 'spear', 'handaxe', 'shortsword', 'quarterstaff', 'light-crossbow'];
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
export const MAX_LVL = D.XP_LEVELS.length;
export function creator(from, opt = {}) {
    const set = (from === null || from === void 0 ? void 0 : from.classes) instanceof Map ? from : makeRules(from);
    if (!set.table)
        return creating(set, opt);
    const by = new WeakMap();
    const at = (dr) => {
        const r = tableOf(set, dr);
        let C = by.get(r);
        if (!C)
            by.set(r, (C = creating(r, opt)));
        return C;
    };
    const C = at({});
    const out = { ...C, start: (o) => at(o || {}).start(o), rulesOf: (dr) => at(dr).rules };
    for (const k of (['questions', 'outside', 'advise', 'roll', 'status', 'stops', 'finish', 'preview'])) {
        (out)[k] = (dr, ...a) => (at(dr))[k](dr, ...a);
    }
    const reseat = (d0, house, edition, desk, by = 0) => {
        const { edition: _e, ...rest } = structuredClone(d0);
        const dr = { ...rest, ...(edition ? { edition } : {}), house: house || {} };
        return at(dr).answer(dr, 'table', desk, by);
    };
    out.table = (d0, cmd) => { var _a; return reseat(d0, (_a = set.table) === null || _a === void 0 ? void 0 : _a.set(d0, cmd), d0.edition, 'own'); };
    out.answer = (d0, id, v, by) => {
        var _a;
        const desk = id === 'table' ? (_a = opt.desks) === null || _a === void 0 ? void 0 : _a.find((x) => x.id === v) : undefined;
        return desk ? reseat(d0, structuredClone(desk.house), desk.edition, v, by) : at(d0).answer(d0, id, v, by);
    };
    return out;
}
function creating(rules, opt) {
    var _a;
    const bundle = rules.bundle;
    const quick = opt.quick || {};
    const choices = new Map();
    const addChoices = (list, step) => {
        for (const c of list || [])
            if (!choices.has(c.id))
                choices.set(c.id, { c, step });
    };
    for (const r of bundle.races || []) {
        addChoices(r.choose, 'race');
        for (const s of r.subs || [])
            addChoices(s.choose, 'race');
    }
    for (const g of bundle.backgrounds || [])
        addChoices(g.choose, 'past');
    eachFeature(bundle, (f, owner) => {
        const by = { race: 'race', bg: 'past', class: 'class', subclass: 'source' };
        addChoices(f.choose, by[owner.kind] || 'class');
    });
    const stepOf = (d, all) => {
        var _a;
        const f = d.from || {};
        if (f.spells)
            return 'magic';
        if (f.skills || f.langs || f.tools || wantsProf(f))
            return 'skills';
        if (d.cls && d.id === `${d.cls}-skills`)
            return 'skills';
        const up = d.up && all.find((x) => x.id === d.up);
        if (up)
            return stepOf(up, all);
        return ((_a = choices.get(d.id)) === null || _a === void 0 ? void 0 : _a.step) || (d.cls ? 'class' : 'race');
    };
    const nested = (all) => {
        const out = [];
        const add = (d) => {
            out.push(d);
            for (const x of all)
                if (x.up === d.id && x.lv === d.lv)
                    add(x);
        };
        for (const d of all)
            if (!d.up)
                add(d);
        return out;
    };
    const titleOf = (d) => {
        var _a;
        if (d.cls && d.id === `${d.cls}-skills`)
            return 'Навыки класса';
        return ((_a = choices.get(d.id)) === null || _a === void 0 ? void 0 : _a.c.n) || d.id;
    };
    const inCamp = (dr, rec, inherit, race, even) => shown(dr, rules, rec, { inherit, race, even });
    const anywhere = (dr) => (dr.camp ? { ...dr, camp: null } : dr);
    const hasCamps = (((_a = rules.campaigns) === null || _a === void 0 ? void 0 : _a.size) || 0) > 1;
    const allowed = (dr, rec, inherit, even) => mayTake(dr, rules, rec, { inherit, even });
    const offer = (dr, recs, o = () => ({})) => enough((even) => recs.filter((r) => inCamp(dr, r, o(r).inherit, o(r).race, even))
        .map((r) => ({ id: r.id, n: r.n, ok: allowed(dr, r, o(r).inherit, even), ...(r.off ? { off: true } : {}) })));
    const subsOf = (dr, cls) => offer(dr, [...rules.subclasses.values()].filter((s) => s.cls === cls));
    const kinsOf = (dr, race) => offer(dr, (race === null || race === void 0 ? void 0 : race.subs) || [], () => ({ inherit: race.book, race: race.id }));
    const classesOf = (dr) => offer(dr, [...rules.classes.values()]);
    const racesOf = (dr) => offer(dr, [...rules.races.values()], (r) => ({ race: r.id }));
    const bgsOf = (dr) => offer(dr, [...rules.backgrounds.values()]);
    const heroOf = (dr, real) => {
        var _a;
        const ten = {};
        for (const a of D.ABILITIES)
            ten[a] = 10;
        const lv1 = dr.cls ? { cls: dr.cls, hp: 'max', picks: dr.picks1 } : null;
        if (lv1 && dr.sub)
            lv1.sub = dr.sub;
        const build = {
            gen: dr.gen && dr.base ? dr.gen : 'manual', base: dr.base || ten,
            race: dr.race || '', bg: dr.bg || '', picks: dr.picks0, lv: lv1 ? [lv1] : [],
        };
        if (dr.rsub)
            build.sub = dr.rsub;
        const who = { name: dr.name || (real ? '' : 'черновик') };
        if (dr.portrait)
            who.portrait = dr.portrait;
        const hero = {
            fmt: 1, id: 'new', edition: rules.edition, books: dr.books, who, build,
            state: { hp: { cur: 0, temp: 0 } }, bag: { items: [], money: {} },
        };
        if (dr.house && Object.keys(dr.house).length)
            hero.house = dr.house;
        if (dr.camp && ((_a = rules.campaigns) === null || _a === void 0 ? void 0 : _a.has(dr.camp)))
            hero.camp = dr.camp;
        return hero;
    };
    const duesOf = (plan) => [0, 1].flatMap((lv) => (plan[lv] || []).map((d) => ({ ...d, lv })));
    const dues = (dr) => {
        const all = duesOf(heroPlan(heroOf(dr), rules));
        return { d0: all.filter((d) => !d.lv), d1: all.filter((d) => d.lv) };
    };
    const KINDS = ({
        skill: { from: 'skills', mod: /^skill\.prof\.([a-z]+)$/, dup: 'dup-skill' },
        tool: { from: 'tools', mod: /^prof\.tool\.([a-z-]+)$/, dup: 'dup-tool' },
        lang: { from: 'langs', mod: /^lang\.([a-z-]+)$/, dup: '' },
    });
    const isKind = (d, kind) => { var _a; return !!((_a = d.from) === null || _a === void 0 ? void 0 : _a[KINDS[kind].from]) || (kind === 'skill' && d.cls && d.id === `${d.cls}-skills`); };
    const hadOf = (dr, kind, skip) => {
        var _a, _b;
        const K = KINDS[kind];
        const had = new Map();
        const race = dr.race ? rules.races.get(dr.race) : null;
        const rsub = (_a = race === null || race === void 0 ? void 0 : race.subs) === null || _a === void 0 ? void 0 : _a.find((s) => s.id === dr.rsub);
        const bg = dr.bg ? rules.backgrounds.get(dr.bg) : null;
        const cls = dr.cls ? rules.classes.get(dr.cls) : null;
        const w = walkHero(heroOf(dr), rules, new Sink());
        if (kind === 'lang')
            for (const l of raceLangs(race, rsub))
                had.set(l, `уже знаете: ${race.n}`);
        if (kind === 'tool')
            for (const x of ((_b = cls === null || cls === void 0 ? void 0 : cls.prof) === null || _b === void 0 ? void 0 : _b.tools) || [])
                had.set(x, `даёт класс «${cls.n}»`);
        for (const x of (bg === null || bg === void 0 ? void 0 : bg[K.from]) || [])
            had.set(x, kind === 'lang' ? `уже знаете: ${bg.n}` : `даёт предыстория «${bg.n}»`);
        for (const o of w.owned) {
            if (skip && o.ch === skip)
                continue;
            for (const m of o.f.mods || []) {
                const x = K.mod.exec(m.k);
                if (x && !m.if)
                    had.set(x[1], `даёт «${o.f.n}»`);
            }
        }
        for (const d of duesOf(w.plan)) {
            if (d.id === skip || !isKind(d, kind))
                continue;
            for (const x of asList((d.lv ? dr.picks1 : dr.picks0)[d.id]))
                had.set(x, `уже выбран: «${titleOf(d)}»`);
        }
        if (K.dup && skip !== K.dup)
            for (const x of asList(dr.picks0[K.dup]))
                had.set(x, 'уже выбран взамен повтора');
        return { had, dups: kind === 'lang' ? 0 : w.dups[kind] };
    };
    const kitOf = (dr) => {
        const bg = dr.bg ? rules.backgrounds.get(dr.bg) : null;
        return (bg === null || bg === void 0 ? void 0 : bg.kit) ? rules.backgrounds.get(dr.gear.pick['gear:kit']) || null : bg;
    };
    const kits = (dr) => enough((even) => [...rules.backgrounds.values()].filter((g) => !g.kit && allowed(dr, g, undefined, even)));
    const candidates = (dr, d, even) => {
        const f = d.from;
        if (f.opts)
            return f.opts.filter((o) => allowed(dr, o, undefined, even)).map((o) => ({ id: o.id, n: o.n }));
        if (f.grp)
            return [...rules.options.values()].filter((o) => o.grp === f.grp && grpFits(f, o.id, dr.cls ? { [dr.cls]: 1 } : {}, o) && allowed(dr, o, undefined, even)).map((o) => ({ id: o.id, n: o.n }));
        if (f.skills)
            return (f.skills === 'any' ? Object.keys(D.SKILLS) : f.skills).map((s) => { var _a; return ({ id: s, n: ((_a = D.SKILLS[s]) === null || _a === void 0 ? void 0 : _a.n) || s }); });
        if (f.langs)
            return (f.langs === 'any' ? Object.keys(D.LANGS) : f.langs).map((s) => ({ id: s, n: D.LANGS[s] || s }));
        if (f.tools) {
            return offered(rules.items, even)
                .filter((it) => it.cat === 'tool' && (Array.isArray(f.tools) ? f.tools.includes(it.id) : f.tools === 'any' || it.kind === f.tools))
                .map((it) => ({ id: it.id, n: it.n }));
        }
        if (f.dmg)
            return f.dmg.map((t) => ({ id: t, n: (D.DAMAGE)[t] || t }));
        if (f.feats) {
            return [...rules.feats.values()]
                .filter((x) => (f.feats === 'any' || f.feats.includes(x.id)) && allowed(dr, x, undefined, even))
                .map((x) => ({ id: x.id, n: x.n }));
        }
        if (f.creatures)
            return beings(rules, f.creatures).filter((c) => c.type === f.creatures.type).map((c) => ({ id: c.id, n: c.n }));
        if (f.spells) {
            let lvls = Array.isArray(f.spells.lvl) ? f.spells.lvl : [];
            if (f.spells.lvl === 'slot' || f.spells.lvl === 'slot+0') {
                const max = maxSpellLvl(castOf(rules, d.cls || '', dr.sub || undefined), d.cls ? rules.classes.get(d.cls) : null, d.k);
                lvls = Array.from({ length: max }, (_, i) => i + 1);
                if (f.spells.lvl === 'slot+0')
                    lvls.unshift(0);
            }
            return [...rules.spells.values()]
                .filter((s) => lvls.includes(s.lvl) && allowed(dr, s, undefined, even))
                .sort((a, b) => a.lvl - b.lvl || String(a.n).localeCompare(String(b.n), 'ru'))
                .map((s) => ({ id: s.id, n: s.n, lvl: s.lvl }));
        }
        return [];
    };
    const rejected = (dr, d, cands) => {
        const out = new Set();
        const f = d.from;
        if (f.skills || f.langs || f.dmg)
            return out;
        for (const c of cands) {
            const t = { ...dr, picks0: { ...dr.picks0 }, picks1: { ...dr.picks1 } };
            (d.lv ? t.picks1 : t.picks0)[d.id] = c.value !== undefined ? c.value : d.n === 1 ? c.id : [c.id];
            const sink = new Sink();
            walkHero(heroOf(t), rules, sink);
            const mark = `«${c.id}»`;
            if (sink.errs.some((e) => e.includes(`.${d.id}`) && e.includes(mark)))
                out.add(c.id);
        }
        return out;
    };
    const recOf = (f, id) => {
        var _a;
        return ((f === null || f === void 0 ? void 0 : f.opts) ? f.opts.find((o) => o.id === id)
            : (_a = ((f === null || f === void 0 ? void 0 : f.feats) ? rules.feats : (f === null || f === void 0 ? void 0 : f.spells) ? rules.spells : (f === null || f === void 0 ? void 0 : f.grp) ? rules.options : (f === null || f === void 0 ? void 0 : f.tools) ? rules.items : undefined)) === null || _a === void 0 ? void 0 : _a.get(id));
    };
    const asList = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);
    const featId = (v) => (typeof v === 'string' ? v : v && typeof v === 'object' && !Array.isArray(v) ? v.feat : undefined);
    const wantsFeat = (rec) => {
        const own = [...((rec === null || rec === void 0 ? void 0 : rec.choose) || []), ...((rec === null || rec === void 0 ? void 0 : rec.feats) || []).flatMap((f) => f.choose || [])];
        return own.some((c) => { var _a; return ((_a = c.from) === null || _a === void 0 ? void 0 : _a.feats) && candidatesOfFeats(c.from.feats) === 0; });
    };
    const candidatesOfFeats = (list) => [...rules.feats.values()].filter((x) => list === 'any' || list.includes(x.id)).length;
    const noFeat = (o, rec) => (o.ok && wantsFeat(rec) ? { ...o, ok: false, why: 'Черты ещё не внесены в приложение: выберите другой вариант, этот откроется вместе с ними.' } : o);
    const store = (d, list) => (d.n === 1 ? list[0] : list);
    const abOrder = (dr) => {
        var _a, _b, _c;
        const q = dr.cls ? quick[dr.cls] : null;
        if (q === null || q === void 0 ? void 0 : q.ab)
            return q.ab;
        const c = dr.cls ? rules.classes.get(dr.cls) : null;
        const first = [];
        if ((_a = c === null || c === void 0 ? void 0 : c.cast) === null || _a === void 0 ? void 0 : _a.ab)
            first.push(c.cast.ab);
        for (const a of Object.keys(((_c = (_b = c === null || c === void 0 ? void 0 : c.multi) === null || _b === void 0 ? void 0 : _b.need) === null || _c === void 0 ? void 0 : _c.score) || {}))
            if (!first.includes(a))
                first.push(a);
        for (const a of ['con', 'dex', 'wis', 'str', 'int', 'cha'])
            if (!first.includes(a))
                first.push(a);
        return first;
    };
    const adviceFor = (dr, d, opts) => {
        var _a, _b, _c;
        const f = d.from;
        const ok = opts.filter((o) => o.ok);
        if (f.spells) {
            const own = quick[d.cls || ''];
            const want = [...((own === null || own === void 0 ? void 0 : own.spells) || []), ...((own === null || own === void 0 ? void 0 : own.more) || [])];
            const pick = want.filter((id) => ok.some((o) => o.id === id && !o.why));
            return pick.length >= d.n ? store(d, pick.slice(0, d.n)) : null;
        }
        if (f.skills || (d.cls && d.id === `${d.cls}-skills`)) {
            const order = abOrder(dr);
            const want = ((_a = quick[d.cls || '']) === null || _a === void 0 ? void 0 : _a.skills) || [];
            const sorted = [...ok].sort((a, b) => {
                var _a, _b;
                const wa = want.includes(a.id) ? 0 : 1, wb = want.includes(b.id) ? 0 : 1;
                if (wa !== wb)
                    return wa - wb;
                return order.indexOf((_a = D.SKILLS[a.id]) === null || _a === void 0 ? void 0 : _a.ab) - order.indexOf((_b = D.SKILLS[b.id]) === null || _b === void 0 ? void 0 : _b.ab);
            });
            return sorted.length >= d.n ? store(d, sorted.slice(0, d.n).map((o) => o.id)) : null;
        }
        if (wantsProf(f)) {
            const order = abOrder(dr), want = ((_b = quick[dr.cls || '']) === null || _b === void 0 ? void 0 : _b.skills) || [];
            const skill = (o) => { var _a, _b, _c, _d; return ((_d = /^skill\.exp\.(.+)$/.exec((_c = (_b = (_a = f.opts.find((x) => x.id === o.id)) === null || _a === void 0 ? void 0 : _a.mods) === null || _b === void 0 ? void 0 : _b[0]) === null || _c === void 0 ? void 0 : _c.k)) === null || _d === void 0 ? void 0 : _d[1]) || ''; };
            const rank = (o) => { var _a; return (want.includes(skill(o)) ? want.indexOf(skill(o)) : 100 + (order.indexOf((_a = D.SKILLS[skill(o)]) === null || _a === void 0 ? void 0 : _a.ab) + 7) % 7); };
            return ok.length >= d.n ? store(d, [...ok].sort((a, b) => rank(a) - rank(b)).slice(0, d.n).map((o) => o.id)) : null;
        }
        if (f.langs || f.tools)
            return ok.length >= d.n ? store(d, ok.slice(0, d.n).map((o) => o.id)) : null;
        if ((f.feats || ((_c = f.opts) === null || _c === void 0 ? void 0 : _c.length) === 1) && ok.length === 1)
            return ok[0].id;
        return null;
    };
    const knownSpells = (dr, d) => {
        var _a;
        const out = new Map();
        for (const s of ((_a = sheetWithout(dr, d)) === null || _a === void 0 ? void 0 : _a.spells) || [])
            out.set(s.id, s.ab);
        return out;
    };
    const sheetWithout = (dr, d) => {
        const key = d.lv ? 'picks1' : 'picks0';
        const { [d.id]: _own, ...rest } = dr[key];
        try {
            return derive(heroOf({ ...dr, [key]: rest }), rules);
        }
        catch (_a) {
            return null;
        }
    };
    const fitting = (dr, d) => {
        const why = new Map();
        const cands = enough((even) => candidates(dr, d, even), d.n, (list) => {
            const bad = rejected(dr, d, list);
            const out = list.filter((c) => !bad.has(c.id) && !deadEnd(dr, d, c.id));
            for (const [id, x] of blocked(dr, d, out))
                why.set(id, x);
            return { free: out.filter((c) => !why.has(c.id)).length, out };
        });
        return { cands, why };
    };
    const deadEnd = (dr, d, id) => {
        var _a;
        return (((_a = recOf(d.from, id)) === null || _a === void 0 ? void 0 : _a.choose) || []).some((c) => { var _a; return ((_a = c.from) === null || _a === void 0 ? void 0 : _a.feats) && !candidates(dr, { ...d, from: c.from }, true).length; });
    };
    const blocked = (dr, d, cands) => {
        var _a, _b, _c;
        for (const kind of (Object.keys(KINDS)))
            if (isKind(d, kind))
                return hadOf(dr, kind, d.id).had;
        const f = d.from || {};
        if (f.spells) {
            const know = knownSpells(dr, d);
            const own = (_a = rules.choices.get(d.id)) === null || _a === void 0 ? void 0 : _a.c.ab;
            const ab = D.ABILITIES.includes(own) ? own : d.cls ? (_b = castOf(rules, d.cls, dr.sub || undefined)) === null || _b === void 0 ? void 0 : _b.ab : undefined;
            return new Map(cands.filter((c) => ab && know.get(c.id) === ab).map((c) => [c.id, 'у вас уже есть']));
        }
        if (!f.dmg && !((_c = f.opts) === null || _c === void 0 ? void 0 : _c.some((o) => { var _a; return (_a = o.mods) === null || _a === void 0 ? void 0 : _a.some((m) => /^(skill|tool)\./.test(m.k)); })))
            return new Map();
        const sh = sheetWithout(dr, d);
        return sh ? uselessOf(f, cands, sh) : new Map();
    };
    const gotQuestion = (d, all) => ({
        id: d.id, step: stepOf(d, all), kind: 'pick', from: d.from, title: titleOf(d), n: 0, rec: null, need: true, done: true, value: undefined,
        options: d.from.feats.map((id) => { var _a; return ({ id, n: ((_a = rules.feats.get(id)) === null || _a === void 0 ? void 0 : _a.n) || id, ok: false, why: 'у вас уже есть' }); }),
        about: 'Эта черта у вас уже есть, а взять её можно один раз. Хотите две разные: выберите другую черту у расы.',
    });
    const dueQuestion = (dr, d, all) => {
        var _a, _b;
        if (d.got)
            return gotQuestion(d, all);
        const { cands, why } = fitting(dr, d);
        const lack = cands.filter((c) => !why.has(c.id)).length < d.n && !wantsProf(d.from);
        const know = ((_a = d.from) === null || _a === void 0 ? void 0 : _a.spells) ? knownSpells(dr, d) : null;
        const opts = cands.map((c) => {
            const o = { ...c, ok: true };
            if (why.has(c.id)) {
                o.ok = lack;
                o.why = (why.get(c.id));
            }
            else if (know === null || know === void 0 ? void 0 : know.has(c.id))
                o.why = 'у вас уже есть';
            return o;
        });
        const raw = (d.lv ? dr.picks1 : dr.picks0)[d.id];
        const value = ((_b = d.from) === null || _b === void 0 ? void 0 : _b.feats) ? featId(raw) : raw;
        const have = asList(value).length;
        return {
            id: d.id, step: stepOf(d, all), kind: 'pick', from: d.from, title: titleOf(d), n: d.n, options: opts, value,
            rec: adviceFor(dr, d, opts), need: true, done: have === d.n,
            todo: have === d.n ? undefined : d.n - have === 1 ? 'Выберите ещё один вариант.' : `Выберите ещё ${d.n - have}.`,
            ...(cands.some((c) => { var _a; return (_a = recOf(d.from, c.id)) === null || _a === void 0 ? void 0 : _a.off; }) ? { about: EVEN } : {}),
        };
    };
    const halfFeatQuestion = (dr, d, step) => {
        const raw = (d.lv ? dr.picks1 : dr.picks0)[d.id];
        const f = rules.feats.get(featId(raw) || '');
        if (!(f === null || f === void 0 ? void 0 : f.asi))
            return null;
        const v = raw && typeof raw === 'object' ? raw.ab : undefined;
        const order = abOrder(dr);
        const recAb = [...f.asi.from].sort((a, b) => order.indexOf(a) - order.indexOf(b)).slice(0, f.asi.n);
        return {
            id: `plus:${d.id}`, step, kind: 'plus', title: f.n, n: f.asi.n, value: v,
            rec: Object.fromEntries(recAb.map((a) => [a, 1])), need: true, flex: false,
            options: f.asi.from.map((a) => ({ id: a, n: D.ABILITY_NAMES[a], ok: true })),
            done: !!v && Object.keys(v).length === f.asi.n,
        };
    };
    const dupQuestion = (dr, kind) => {
        const id = KINDS[kind].dup;
        const { had, dups } = hadOf(dr, kind, id);
        if (dups < 1)
            return null;
        const v = dr.picks0[id];
        const order = abOrder(dr);
        const all = kind === 'skill' ? Object.keys(D.SKILLS).map((s) => ({ id: s, n: D.SKILLS[s].n })) : enough((even) => candidates(dr, { from: { tools: 'any' } }, even), dups, (l) => ({ free: l.filter((o) => !had.has(o.id)).length, out: l }));
        const options = all.map((o) => ({ ...o, ok: !had.has(o.id), why: had.get(o.id) }));
        const ok = options.filter((o) => o.ok);
        if (kind === 'skill')
            ok.sort((a, b) => order.indexOf(D.SKILLS[a.id].ab) - order.indexOf(D.SKILLS[b.id].ab));
        return {
            id, step: 'skills', kind: 'pick', from: { [KINDS[kind].from]: 'any' }, title: D.DUP_CHOICES[id].n, n: dups, value: v,
            rec: ok.slice(0, dups).map((o) => o.id), need: true, options, done: asList(v).length === dups,
            about: `${kind === 'skill' ? 'Один и тот же навык пришёл' : 'Владение одним и тем же инструментом пришло'} дважды. По правилам вместо повтора берут любой другой.`,
        };
    };
    const questions = (dr) => {
        var _a, _b, _c, _d, _f, _g, _h, _j, _k, _l, _m;
        const qs = [];
        const push = (q) => qs.push({ done: q.value !== undefined && q.value !== null && q.value !== '', ...(q.options.some((o) => o.off) ? { about: EVEN } : {}), ...q });
        const cls = dr.cls ? rules.classes.get(dr.cls) : null;
        const race = dr.race ? rules.races.get(dr.race) : null;
        const bg = dr.bg ? rules.backgrounds.get(dr.bg) : null;
        const { d0, d1 } = dues(dr);
        const all = nested([...d0, ...d1]);
        const pickQs = all.flatMap((d) => {
            var _a;
            const q = dueQuestion(dr, d, all);
            const half = ((_a = d.from) === null || _a === void 0 ? void 0 : _a.feats) ? halfFeatQuestion(dr, d, q.step) : null;
            return half ? [q, half] : [q];
        });
        const picksOf = (step) => pickQs.filter((q) => q.step === step);
        if (opt.desks) {
            push({
                id: 'table', step: hasCamps ? 'world' : 'class', kind: 'table', title: 'Правила', ask: 'По каким правилам играет ваша компания?', n: 1, value: (_a = dr.desk) !== null && _a !== void 0 ? _a : null,
                rec: null, need: true, options: opt.desks.map((x) => ({ id: x.id, n: x.n, s: x.s, ok: true })),
            });
        }
        if (hasCamps) {
            push({
                id: 'camp', step: 'world', kind: 'camp', title: 'Мир или приключение', n: 1, value: (_b = dr.camp) !== null && _b !== void 0 ? _b : null, rec: 'any', need: true,
                options: [...rules.campaigns.values()].map((c) => ({ id: c.id, n: c.n, ok: true })),
            });
        }
        push({
            id: 'level', step: hasCamps ? 'world' : 'class', kind: 'level', title: 'Начальный уровень', ask: 'С какого уровня начинаете?', n: 1, value: (_c = dr.lvl) !== null && _c !== void 0 ? _c : 1, rec: null, need: true,
            options: Array.from({ length: MAX_LVL }, (_, i) => ({ id: String(i + 1), n: String(i + 1), ok: true })),
        });
        push({
            id: 'class', step: 'class', kind: 'class', title: 'Класс', n: 1, value: dr.cls, rec: null, need: true,
            options: classesOf(dr),
        });
        qs.push(...picksOf('class'));
        if (cls && cls.sub.at === 1) {
            push({
                id: 'sub', step: 'source', kind: 'sub', title: cls.sub.n, n: 1, value: dr.sub, rec: null, need: true,
                options: subsOf(dr, cls.id),
            });
            qs.push(...picksOf('source'));
        }
        push({
            id: 'race', step: 'race', kind: 'race', title: 'Раса', n: 1, value: dr.race, rec: null, need: true,
            options: racesOf(dr).map((o) => noFeat(o, rules.races.get(o.id))),
        });
        if ((_d = race === null || race === void 0 ? void 0 : race.subs) === null || _d === void 0 ? void 0 : _d.length) {
            push({
                id: 'race-sub', step: 'race', kind: 'race-sub', title: 'Разновидность', n: 1, value: dr.rsub, rec: null, need: true,
                options: kinsOf(dr, race),
            });
        }
        const rsub = (_f = race === null || race === void 0 ? void 0 : race.subs) === null || _f === void 0 ? void 0 : _f.find((s) => s.id === dr.rsub);
        for (const f of [...((race === null || race === void 0 ? void 0 : race.feats) || []), ...((rsub === null || rsub === void 0 ? void 0 : rsub.feats) || [])]) {
            if (!f.asi)
                continue;
            const v = dr.picks0[f.id];
            const order = abOrder(dr);
            const recAb = [...f.asi.from].sort((a, b) => order.indexOf(a) - order.indexOf(b)).slice(0, f.asi.n);
            push({
                id: `plus:${f.id}`, step: 'race', kind: 'plus', title: f.n, n: f.asi.n, value: v,
                rec: Object.fromEntries(recAb.map((a) => [a, 1])), need: true,
                options: f.asi.from.map((a) => ({ id: a, n: D.ABILITY_NAMES[a], ok: true })),
                flex: !!f.asi.flex,
                done: !!v && (Object.keys(v).length === f.asi.n || (!!f.asi.flex && Object.keys(v).length === 2)),
            });
        }
        qs.push(...picksOf('race'));
        push({
            id: 'gen', step: 'abilities', kind: 'gen', title: 'Как получить характеристики', n: 1, value: dr.gen, rec: 'array', need: true,
            options: Object.entries(GEN).map(([id, g]) => ({ id, n: g.n, ok: true, why: g.about })),
        });
        if (dr.gen) {
            const pool = poolOf(dr.gen, dr.rolls || undefined);
            const order = abOrder(dr);
            const rec = dr.gen === 'buy' ? buySuggest(order) : pool ? spread(pool, order) : null;
            const prob = scoresProblem(dr.gen, dr.base, dr.rolls || undefined);
            push({
                id: 'scores', step: 'abilities', kind: 'scores', title: 'Характеристики', n: 6, value: dr.base, rec, need: true,
                options: D.ABILITIES.map((a) => ({ id: a, n: D.ABILITY_NAMES[a], ok: true })),
                done: !prob, todo: prob || undefined, about: dr.gen === 'roll' && !dr.rolls ? 'Бросьте кубики.' : undefined,
            });
        }
        const qbg = (_g = quick[dr.cls || '']) === null || _g === void 0 ? void 0 : _g.bg;
        push({
            id: 'bg', step: 'past', kind: 'bg', title: 'Предыстория', n: 1, value: dr.bg,
            rec: qbg && rules.backgrounds.has(qbg) && allowed(dr, rules.backgrounds.get(qbg)) ? qbg : null, need: true,
            options: bgsOf(dr).map((o) => noFeat(o, rules.backgrounds.get(o.id))),
        });
        qs.push(...picksOf('past'));
        qs.push(...picksOf('skills').filter((q) => !wantsProf(q.from)));
        for (const kind of (['skill', 'tool'])) {
            const q = dupQuestion(dr, kind);
            if (q)
                push(q);
        }
        qs.push(...picksOf('skills').filter((q) => wantsProf(q.from)));
        qs.push(...picksOf('magic'));
        for (const p of prepPlans(dr)) {
            const n = Math.min(p.max, p.options.length);
            if (n < 1)
                continue;
            const v = asList((_h = dr.prep) === null || _h === void 0 ? void 0 : _h[p.cls]);
            push({
                id: `prep:${p.cls}`, step: 'magic', kind: 'pick', title: 'Заклинания на первый день', n, value: v.length ? v : undefined,
                rec: prepAdvice(p, n), need: true, done: v.length === n,
                options: p.options.map((o) => ({ id: o.id, n: o.n, lvl: o.lvl, ok: true })),
                todo: v.length === n ? undefined : n - v.length === 1 ? 'Выберите ещё одно заклинание.' : `Выберите ещё ${n - v.length}.`,
                about: [
                    `${p.n} каждое утро выбирает, какие заклинания готовы на день; утром после долгого отдыха выбор можно поменять.`,
                    p.always.length ? `Всегда готовы и в счёт не идут: ${p.always.map((s) => s.n).join(', ')}.` : '',
                ].filter(Boolean).join(' '),
            });
        }
        if (cls) {
            push({
                id: 'gear-mode', step: 'gear', kind: 'gear-mode', title: 'Снаряжение', n: 1, value: dr.gear.mode, rec: 'kit', need: true,
                options: [
                    { id: 'kit', n: 'Набор класса и предыстории', ok: true },
                    { id: 'gold', n: `Золото вместо набора (${cls.gold || '—'})`, ok: !!cls.gold },
                ],
            });
            if (dr.gear.mode === 'kit') {
                if (bg === null || bg === void 0 ? void 0 : bg.kit) {
                    const v = dr.gear.pick['gear:kit'];
                    const q0 = (_j = quick[dr.cls || '']) === null || _j === void 0 ? void 0 : _j.bg;
                    const from = kits(dr);
                    push({
                        id: 'gear:kit', step: 'gear', kind: 'bg', title: 'Снаряжение какой предыстории', n: 1, value: v,
                        rec: from.some((g) => g.id === q0) ? q0 : (_l = (_k = from[0]) === null || _k === void 0 ? void 0 : _k.id) !== null && _l !== void 0 ? _l : null, need: true, options: from.map((g) => ({ id: g.id, n: g.n, ok: true })),
                    });
                }
                const shut = shutGear(dr);
                for (const [src, list] of ([['cls', cls.equip || []], ['bg', ((_m = kitOf(dr)) === null || _m === void 0 ? void 0 : _m.equip) || []]])) {
                    for (const g of gearQuestions(src, list, dr.gear.pick, rules)) {
                        const v = dr.gear.pick[g.id];
                        push({
                            id: g.id, step: 'gear', kind: g.kind === 'or' ? 'gear-or' : 'gear-any', title: g.kind === 'or' ? 'Что из этого' : 'Какую вещь', n: 1,
                            value: v, rec: gearRec({ ...g, options: g.options.filter((o) => !shut.has(`${g.id}=${o.id}`)) }), need: true,
                            options: g.options.map((o) => ({ ...o, ok: !shut.has(`${g.id}=${o.id}`), why: shut.get(`${g.id}=${o.id}`) })),
                            todo: g.options.length ? undefined : 'Таких вещей пока нет в правилах приложения.',
                        });
                    }
                }
            }
            if (dr.gear.mode === 'gold') {
                push({
                    id: 'gold', step: 'gear', kind: 'gold', title: 'Начальное золото', n: 1, value: dr.gear.gold, rec: null, need: true, options: [],
                    todo: dr.gear.gold ? undefined : 'Бросьте кубики золота.',
                });
            }
        }
        push({ id: 'name', step: 'name', kind: 'text', title: 'Имя', n: 1, value: dr.name, rec: null, need: true, options: [], todo: dr.name ? undefined : 'Напишите имя.' });
        push({ id: 'portrait', step: 'name', kind: 'portrait', title: 'Портрет', n: 1, value: dr.portrait, rec: null, need: false, options: [] });
        for (const q of qs)
            if (!q.done && !q.todo && q.need)
                q.todo = q.n > 1 && q.kind !== 'scores' ? `Выберите ${q.n}.` : 'Выберите ответ.';
        return qs;
    };
    const outside = (dr, id) => {
        if (!dr.camp || !campaignOf(rules, dr.camp))
            return [];
        const opts = (x) => { var _a; return ((_a = questions(x).find((q) => q.id === id)) === null || _a === void 0 ? void 0 : _a.options) || []; };
        const own = new Set(opts(dr).map((o) => o.id));
        return opts(anywhere(dr)).filter((o) => !own.has(o.id));
    };
    const profsOf = (dr) => {
        var _a;
        try {
            return derive(heroOf(dr), rules).prof;
        }
        catch (_b) {
            return (dr.cls && ((_a = rules.classes.get(dr.cls)) === null || _a === void 0 ? void 0 : _a.prof)) || { armor: [], weapons: [] };
        }
    };
    const shutGear = (dr) => {
        var _a;
        const out = new Map();
        const p = profsOf(dr);
        ((dr.cls && ((_a = rules.classes.get(dr.cls)) === null || _a === void 0 ? void 0 : _a.equip)) || []).flat().forEach((e, i) => {
            (e.or || []).forEach((alt, j) => {
                var _a;
                for (const x of alt) {
                    const it = x.id ? rules.items.get(x.id) : null;
                    const no = (it === null || it === void 0 ? void 0 : it.cat) === 'armor' ? !p.armor.includes((_a = it.armor) === null || _a === void 0 ? void 0 : _a.cat) : (it === null || it === void 0 ? void 0 : it.cat) === 'shield' ? !p.armor.includes('shield')
                        : (it === null || it === void 0 ? void 0 : it.cat) === 'weapon' ? !p.weapons.includes(it.weapon.cat) && !p.weapons.includes(it.id) : false;
                    if (no)
                        out.set(`gear:cls:${i}=${j}`, 'вы этим не владеете');
                }
            });
        });
        return out;
    };
    const gearRec = (g) => {
        var _a;
        const ids = g.options.map((o) => o.id);
        if (g.kind !== 'or')
            for (const w of GEAR_PREF)
                if (ids.includes(w))
                    return w;
        return (_a = ids[0]) !== null && _a !== void 0 ? _a : null;
    };
    const prepPlans = (dr) => {
        if (!dr.cls)
            return [];
        try {
            return prepPlan(heroOf(dr), rules);
        }
        catch (_a) {
            return [];
        }
    };
    const prepAdvice = (p, n) => {
        var _a;
        const ids = p.options.map((o) => o.id);
        const want = (((_a = quick[p.cls]) === null || _a === void 0 ? void 0 : _a.prep) || []).filter((x) => ids.includes(x));
        const rest = ids.filter((x) => !want.includes(x));
        return [...want, ...rest].slice(0, n);
    };
    const start = (o = {}) => {
        var _a;
        return ({
            ...(o.edition ? { edition: o.edition } : {}),
            v: 1, books: o.books || 'all', house: o.house || {}, camp: o.camp && ((_a = rules.campaigns) === null || _a === void 0 ? void 0 : _a.has(o.camp)) ? o.camp : null,
            cls: null, sub: null, race: null, rsub: null, bg: null, gen: null, base: null, rolls: null,
            picks0: {}, picks1: {}, gear: { mode: null, pick: {}, gold: null }, name: '', portrait: null, prep: {}, adv: {},
        });
    };
    const hiddenPick = (dr, d, id) => {
        const rec = typeof id === 'string' ? recOf(d.from, id) : null;
        return !!rec && !allowed(dr, rec) && !fitting(dr, d).cands.some((c) => c.id === id);
    };
    const prune = (dr, just, moved) => {
        var _a, _b, _c, _d;
        const seen = () => (moved ? dr : anywhere(dr));
        for (let pass = 0; pass < 3; pass++) {
            const { d0, d1 } = dues(dr);
            let changed = false;
            for (const [picks, list, extra] of ([
                [dr.picks0, d0, raceAsiIds(dr).concat('dup-skill', 'dup-tool')],
                [dr.picks1, d1, []],
            ])) {
                for (const key of Object.keys(picks)) {
                    const d = list.find((x) => x.id === key);
                    if (!d) {
                        if (!extra.includes(key)) {
                            delete picks[key];
                            changed = true;
                        }
                        continue;
                    }
                    if ((_a = d.from) === null || _a === void 0 ? void 0 : _a.feats) {
                        const fid = featId(picks[key]) || '';
                        if (hiddenPick(seen(), d, fid)) {
                            delete picks[key];
                            changed = true;
                            continue;
                        }
                        if (rejected(dr, d, [{ id: fid, value: picks[key] }]).has(fid) && rejected(dr, d, [{ id: fid }]).has(fid)) {
                            delete picks[key];
                            changed = true;
                        }
                        continue;
                    }
                    const bad = rejected(dr, d, asList(picks[key]).map((id) => ({ id })));
                    for (const x of asList(picks[key]))
                        if (hiddenPick(seen(), d, x))
                            bad.add(x);
                    if (d.id !== just && (wantsProf(d.from) || ((_b = d.from) === null || _b === void 0 ? void 0 : _b.spells))) {
                        for (const [x, why] of blocked(dr, d, asList(picks[key]).map((id) => ({ id }))))
                            if (d.from.spells || why === NEED_PROF)
                                bad.add(x);
                    }
                    const keep = asList(picks[key]).filter((x) => !bad.has(x)).slice(0, d.n);
                    if (keep.length !== asList(picks[key]).length) {
                        changed = true;
                        if (keep.length)
                            picks[key] = store(d, keep);
                        else
                            delete picks[key];
                    }
                }
            }
            for (const kind of (['skill', 'tool'])) {
                const id = KINDS[kind].dup;
                if (dr.picks0[id] === undefined)
                    continue;
                const { had, dups } = hadOf(dr, kind, id);
                const keep = asList(dr.picks0[id]).filter((x) => !had.has(x)).slice(0, dups);
                if (keep.length === asList(dr.picks0[id]).length)
                    continue;
                changed = true;
                if (keep.length)
                    dr.picks0[id] = keep;
                else
                    delete dr.picks0[id];
            }
            if (!changed)
                break;
        }
        const cls = dr.cls ? rules.classes.get(dr.cls) : null;
        const live = new Set();
        for (const key of shutGear(dr).keys()) {
            const [id, j] = key.split('=');
            if (dr.gear.pick[id] === j)
                for (const k of Object.keys(dr.gear.pick))
                    if (k === id || k.startsWith(`${id}.`))
                        delete dr.gear.pick[k];
        }
        if (dr.bg && ((_c = rules.backgrounds.get(dr.bg)) === null || _c === void 0 ? void 0 : _c.kit) && kits(seen()).some((g) => g.id === dr.gear.pick['gear:kit']))
            live.add('gear:kit');
        else
            delete dr.gear.pick['gear:kit'];
        for (const [src, list] of ([['cls', (cls === null || cls === void 0 ? void 0 : cls.equip) || []], ['bg', ((_d = kitOf(dr)) === null || _d === void 0 ? void 0 : _d.equip) || []]])) {
            for (const g of gearQuestions(src, list, dr.gear.pick, rules)) {
                if (dr.gear.pick[g.id] !== undefined && !g.options.some((o) => o.id === String(dr.gear.pick[g.id])))
                    delete dr.gear.pick[g.id];
                live.add(g.id);
            }
        }
        for (const k of Object.keys(dr.gear.pick))
            if (!live.has(k))
                delete dr.gear.pick[k];
        if (dr.prep && Object.keys(dr.prep).length) {
            const plans = prepPlans(seen());
            const keep = {};
            for (const [k, list] of Object.entries(dr.prep)) {
                const p = plans.find((x) => x.cls === k);
                if (!p)
                    continue;
                const ok = new Set(p.options.map((o) => o.id));
                const v = asList(list).filter((x) => ok.has(x)).slice(0, p.max);
                if (v.length)
                    keep[k] = v;
            }
            dr.prep = keep;
        }
        return dr;
    };
    const featChoice = (dr, id) => {
        const { d0: q0, d1: q1 } = dues(dr);
        const d = [...q0, ...q1].find((x) => { var _a; return x.id === id && ((_a = x.from) === null || _a === void 0 ? void 0 : _a.feats); });
        return d ? { d, picks: d.lv ? dr.picks1 : dr.picks0 } : null;
    };
    const raceAsiIds = (dr) => {
        var _a;
        const race = dr.race ? rules.races.get(dr.race) : null;
        const rsub = (_a = race === null || race === void 0 ? void 0 : race.subs) === null || _a === void 0 ? void 0 : _a.find((s) => s.id === dr.rsub);
        return [...((race === null || race === void 0 ? void 0 : race.feats) || []), ...((rsub === null || rsub === void 0 ? void 0 : rsub.feats) || [])].filter((f) => f.asi).map((f) => f.id);
    };
    const given = (dr, id) => {
        var _a, _b, _c;
        const fid = id.startsWith('plus:') ? id.slice(5) : '';
        let v;
        if (fid) {
            v = (_a = dr.picks0[fid]) !== null && _a !== void 0 ? _a : dr.picks1[fid];
            if (rules.feats.has(featId(v) || ''))
                v = v === null || v === void 0 ? void 0 : v.ab;
        }
        else if (id === 'table')
            v = dr.desk;
        else if (id === 'scores')
            v = dr.base;
        else if (id === 'gear-mode')
            v = dr.gear.mode;
        else if (id.startsWith('gear:'))
            v = dr.gear.pick[id];
        else if (id.startsWith('prep:'))
            v = (_b = dr.prep) === null || _b === void 0 ? void 0 : _b[id.slice(5)];
        else if (id === 'bg' || id === 'gen' || id === 'camp')
            v = dr[id];
        else
            v = (_c = dr.picks0[id]) !== null && _c !== void 0 ? _c : dr.picks1[id];
        return v !== null && v !== void 0 ? v : undefined;
    };
    const WHO = new Set(['camp', 'table', 'class', 'sub', 'race', 'race-sub', 'bg']);
    const answer = (d0, id, value, by = 0) => {
        let dr = put(d0, id, value);
        const adv = (dr.adv = { ...(dr.adv || {}), [id]: by });
        for (const k of Object.keys(adv))
            if (k !== id && given(d0, k) !== undefined && given(dr, k) === undefined)
                delete adv[k];
        if (!WHO.has(id))
            return dr;
        for (const k of Object.keys(adv).filter((x) => adv[x] && x !== id)) {
            const q = questions(dr).find((x) => x.id === k);
            if (!q || same(q.rec, q.value) || (q.kind === 'scores' && !q.rec))
                continue;
            dr = put(dr, k, q.rec);
            if (dr.adv && given(dr, k) === undefined)
                delete dr.adv[k];
        }
        return dr;
    };
    const same = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
    const sorted = (v) => (Array.isArray(v) ? [...v].sort() : v && typeof v === 'object' ? Object.entries(v).sort() : v !== null && v !== void 0 ? v : null);
    const advise = (d0, id) => {
        var _a;
        if (((_a = d0.adv) === null || _a === void 0 ? void 0 : _a[id]) !== undefined || given(d0, id) !== undefined)
            return d0;
        const q = questions(d0).find((x) => x.id === id);
        return !q || q.kind === 'gold' || q.rec === null || q.rec === undefined ? d0 : answer(d0, id, q.rec, 1);
    };
    const fitWorld = (dr, same) => {
        var _a;
        const at = same ? anywhere(dr) : dr;
        const race = dr.race ? rules.races.get(dr.race) : null;
        const gone = (list, id) => !!id && !list.some((o) => o.id === id);
        if (gone(classesOf(at), dr.cls)) {
            dr.cls = null;
            dr.sub = null;
            dr.picks1 = {};
            dr.gear = { mode: dr.gear.mode, pick: {}, gold: null };
        }
        if (gone(subsOf(at, dr.cls), dr.sub) || ((_a = rules.classes.get(dr.cls || '')) === null || _a === void 0 ? void 0 : _a.sub.at) !== 1)
            dr.sub = null;
        if (race && gone(racesOf(at), race.id)) {
            dr.race = null;
            dr.rsub = null;
        }
        else if (gone(kinsOf(at, race), dr.rsub))
            dr.rsub = null;
        if (gone(bgsOf(at), dr.bg))
            dr.bg = null;
    };
    const put = (d0, id, value) => {
        var _a, _b;
        const dr = structuredClone(d0);
        const none = value === null || value === undefined || value === '';
        let moved = false;
        switch (id) {
            case 'level': {
                const n = Number(value);
                if (!Number.isInteger(n) || n < 1 || n > MAX_LVL)
                    throw new Error(`уровня «${value}» не бывает`);
                dr.lvl = n;
                break;
            }
            case 'camp': {
                if (!none && !((_a = rules.campaigns) === null || _a === void 0 ? void 0 : _a.has(value)))
                    throw new Error(`мира «${value}» нет в правилах`);
                moved = dr.camp !== (none ? null : value);
                dr.camp = none ? null : value;
                if (moved)
                    fitWorld(dr);
                break;
            }
            case 'table':
                if (opt.desks)
                    dr.desk = none ? null : value;
                fitWorld(dr, true);
                break;
            case 'class':
                if (dr.cls !== value) {
                    dr.cls = none ? null : value;
                    dr.sub = null;
                    dr.picks1 = {};
                    dr.gear = { mode: dr.gear.mode, pick: {}, gold: null };
                }
                break;
            case 'sub':
                dr.sub = none ? null : value;
                break;
            case 'race':
                if (dr.race !== value) {
                    dr.race = none ? null : value;
                    dr.rsub = null;
                }
                break;
            case 'race-sub':
                dr.rsub = none ? null : value;
                break;
            case 'gen':
                if (dr.gen !== value) {
                    dr.gen = none ? null : value;
                    if (dr.base && scoresProblem((dr.gen), dr.base, dr.rolls || undefined))
                        dr.base = null;
                }
                break;
            case 'scores':
                dr.base = none ? null : { ...value };
                break;
            case 'bg':
                dr.bg = none ? null : value;
                break;
            case 'gear-mode':
                dr.gear.mode = none ? null : value;
                break;
            case 'name':
                dr.name = String(value !== null && value !== void 0 ? value : '').trim().slice(0, 60);
                break;
            case 'portrait':
                dr.portrait = none ? null : String(value);
                break;
            case 'vibe': break;
            case 'gold': throw new Error('золото не выбирают, его бросают: roll(d, "gold")');
            default:
                if (id.startsWith('plus:') && featChoice(dr, id.slice(5))) {
                    const fid = id.slice(5);
                    const { picks } = (featChoice(dr, fid));
                    const f = rules.feats.get(featId(picks[fid]) || '');
                    if (!(f === null || f === void 0 ? void 0 : f.asi))
                        throw new Error(`вопроса «${id}» сейчас нет: черта ещё не выбрана или не даёт +1`);
                    const ab = none ? null : Object.fromEntries(asList(Array.isArray(value) ? value : typeof value === 'string' ? [value] : Object.keys(value)).map((a) => [a, 1]));
                    picks[fid] = ab ? { feat: f.id, ab } : f.id;
                }
                else if (id.startsWith('plus:')) {
                    const fid = id.slice(5);
                    if (!raceAsiIds(dr).includes(fid))
                        throw new Error(`вопроса «${id}» сейчас нет`);
                    if (none)
                        delete dr.picks0[fid];
                    else if (!Array.isArray(value) && value && typeof value === 'object')
                        dr.picks0[fid] = Object.fromEntries(Object.entries(value).map(([a, n]) => [a, n === 2 ? 2 : 1]));
                    else
                        dr.picks0[fid] = Object.fromEntries(asList(Array.isArray(value) ? value : Object.keys(value)).map((a) => [a, 1]));
                }
                else if (id.startsWith('gear:')) {
                    if (none)
                        delete dr.gear.pick[id];
                    else
                        dr.gear.pick[id] = String(value);
                    if (id === 'gear:kit')
                        for (const k of Object.keys(dr.gear.pick))
                            if (k.startsWith('gear:bg:'))
                                delete dr.gear.pick[k];
                    for (const k of Object.keys(dr.gear.pick))
                        if (k.startsWith(id + '.'))
                            delete dr.gear.pick[k];
                }
                else if (id.startsWith('prep:')) {
                    const cls = id.slice(5);
                    const p = prepPlans(anywhere(dr)).find((x) => x.cls === cls);
                    if (!p)
                        throw new Error(`вопроса «${id}» сейчас нет`);
                    const ok = new Set(p.options.map((o) => o.id));
                    const list = [...new Set(asList(value))].filter((x) => ok.has(x)).slice(0, p.max);
                    dr.prep = { ...(dr.prep || {}) };
                    if (none || !list.length)
                        delete dr.prep[cls];
                    else
                        dr.prep[cls] = list;
                }
                else if (id === 'dup-skill' || id === 'dup-tool') {
                    if (none)
                        delete dr.picks0[id];
                    else
                        dr.picks0[id] = asList(value);
                }
                else {
                    const { d0: q0, d1: q1 } = dues(dr);
                    const d = [...q0, ...q1].find((x) => x.id === id);
                    if (!d)
                        throw new Error(`вопроса «${id}» сейчас нет`);
                    const picks = d.lv ? dr.picks1 : dr.picks0;
                    if (none || !asList(value).length)
                        delete picks[id];
                    else if ((_b = d.from) === null || _b === void 0 ? void 0 : _b.feats) {
                        const fid = featId(value);
                        picks[id] = value && typeof value === 'object' ? value : featId(picks[id]) === fid ? picks[id] : fid;
                    }
                    else
                        picks[id] = store(d, asList(value));
                }
        }
        return prune(dr, id, moved);
    };
    const roll = (d0, what = 'scores', src = cryptoSource) => {
        const dr = structuredClone(d0);
        if (what === 'scores') {
            if (!dr.rolls) {
                dr.rolls = rollSix(src);
                if (dr.gen === 'roll') {
                    dr.base = null;
                    if (dr.adv)
                        delete dr.adv.scores;
                }
            }
            return dr;
        }
        const cls = dr.cls ? rules.classes.get(dr.cls) : null;
        if (!(cls === null || cls === void 0 ? void 0 : cls.gold))
            throw new Error('у класса нет начального золота');
        if (!dr.gear.gold)
            dr.gear.gold = rollGoldDice(cls.gold, src);
        return dr;
    };
    const status = (dr) => {
        const qs = questions(dr);
        const cls = dr.cls ? rules.classes.get(dr.cls) : null;
        const steps = STEPS.map((s) => {
            const mine = qs.filter((q) => q.step === s.id);
            const skip = (s.id === 'world' && !hasCamps) || (!!cls && !mine.length && (s.id === 'source' || s.id === 'magic'));
            const left = mine.filter((q) => q.need && !q.done);
            return { id: s.id, n: s.n, q: s.q, skip, done: skip || (mine.length > 0 && !left.length), left: left.map((q) => q.id) };
        });
        const next = qs.find((q) => q.need && !q.done) || null;
        return { steps, next, ready: !next };
    };
    const finish = (dr) => {
        var _a, _b;
        const st = status(dr);
        if (!st.ready) {
            const qs = questions(dr).filter((q) => q.need && !q.done);
            return { hero: null, problems: qs.map((q) => `${q.title}: ${q.todo || 'выберите ответ'}`) };
        }
        const hero = heroOf(dr, true);
        const cls = rules.classes.get((dr.cls));
        const bg = kitOf(dr);
        const profs = profsOf(dr);
        const items = [];
        const money = {};
        if (dr.gear.mode === 'gold')
            money.gp = (dr.gear.gold).gp;
        else {
            for (const [src, list] of ([['cls', cls.equip || []], ['bg', (bg === null || bg === void 0 ? void 0 : bg.equip) || []]])) {
                for (const it of gearItems(src, list, dr.gear.pick)) {
                    const b = { uid: `g${items.length + 1}`, ...it };
                    if (b.n === 1)
                        delete b.n;
                    const rec = b.id ? rules.items.get(b.id) : null;
                    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'armor' && profs.armor.includes((_a = rec.armor) === null || _a === void 0 ? void 0 : _a.cat) && !items.some((x) => x.eq === 'armor'))
                        b.eq = 'armor';
                    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'shield' && profs.armor.includes('shield') && !items.some((x) => x.eq === 'shield'))
                        b.eq = 'shield';
                    items.push(b);
                }
            }
            for (const [k, v] of Object.entries(parseMoney(bg === null || bg === void 0 ? void 0 : bg.gold)))
                money[k] = (money[k] || 0) + v;
        }
        handsFor(items, rules, cls, profs);
        hero.bag = { items, money };
        const sheet = derive(hero, rules);
        hero.state = { hp: { cur: sheet.hp.max, temp: 0 } };
        const prep = {};
        for (const p of prepPlans(anywhere(dr))) {
            const ok = new Set(p.options.map((o) => o.id));
            const v = asList((_b = dr.prep) === null || _b === void 0 ? void 0 : _b[p.cls]).filter((x) => ok.has(x)).slice(0, p.max);
            if (v.length)
                prep[p.cls] = v;
        }
        if (Object.keys(prep).length)
            hero.state.prep = prep;
        return { hero, problems: checkHero(hero, rules) };
    };
    const stops = (dr) => {
        const qs = questions(dr);
        const left = qs.filter((q) => q.need && !q.done);
        if (left.length)
            return left;
        const { problems } = finish(dr);
        const by = [[/^build\.lv\[0\]\.sub/, 'sub'], [/^build\.sub/, 'race-sub'], [/^build\.race/, 'race'], [/^build\.bg/, 'bg'], [/^build\.(base|gen)/, 'scores'],
            [/^hero\.who/, 'name'], [/^(bag|state)/, 'gear-mode']];
        const ids = new Set(problems.map((p) => {
            var _a, _b, _c;
            const pick = (_a = /\.picks\.([^:.[]+)/.exec(p)) === null || _a === void 0 ? void 0 : _a[1];
            return (pick && ((_b = qs.find((q) => q.id === pick || q.id === `plus:${pick}`)) === null || _b === void 0 ? void 0 : _b.id)) || ((_c = by.find(([re]) => re.test(p))) === null || _c === void 0 ? void 0 : _c[1]) || 'class';
        }));
        const bad = qs.filter((q) => ids.has(q.id));
        return bad.length || !problems.length ? bad : qs.filter((q) => q.id === 'class');
    };
    const preview = (dr, o = {}) => {
        try {
            if (o.full) {
                const f = finish(dr);
                if (f.hero)
                    return derive(f.hero, rules);
            }
            return derive(heroOf(dr), rules);
        }
        catch (_a) {
            return null;
        }
    };
    const rulesOf = () => rules;
    const table = (dr) => dr;
    const house = (dr) => dr;
    return { rules, rulesOf, table, house, start, questions, outside, answer, advise, roll, status, stops, finish, preview };
}
