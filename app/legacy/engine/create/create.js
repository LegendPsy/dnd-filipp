// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/create/create.js
import * as D from '../format/dict.js';
import { makeRules, eachFeature } from '../format/check.js';
import { walkHero, heroPlan, checkHero, castOf, maxSpellLvl, raceLangs, grpFits, offered } from '../format/hero.js';
import { derive } from '../core/derive.js';
import { cryptoSource } from '../core/dice.js';
import { STEPS } from './steps.js';
import { campaignOf, campAllows } from './campaign.js';
import { GEN, rollSix, poolOf, spread, buySuggest, scoresProblem } from './scores.js';
import { gearQuestions, gearItems, parseMoney, rollGold as rollGoldDice, handsFor } from './equip.js';
import { prepPlan } from './prep.js';
const GEAR_PREF = ['longsword', 'warhammer', 'rapier', 'mace', 'spear', 'handaxe', 'shortsword', 'quarterstaff', 'light-crossbow'];
class Sink {
    constructor() {
        this.errs = [];
    }
    add(p, m) {
        this.errs.push(`${p}: ${m}`);
    }
}
export function creator(bundle, opt = {}) {
    var _a;
    const rules = makeRules(bundle);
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
    const stepOf = (d) => {
        var _a;
        const f = d.from || {};
        if (f.spells)
            return 'magic';
        if (f.skills || f.langs || f.tools)
            return 'skills';
        if (d.cls && d.id === `${d.cls}-skills`)
            return 'skills';
        return ((_a = choices.get(d.id)) === null || _a === void 0 ? void 0 : _a.step) || (d.cls ? 'class' : 'race');
    };
    const titleOf = (d) => {
        var _a;
        if (d.cls && d.id === `${d.cls}-skills`)
            return 'Навыки класса';
        return ((_a = choices.get(d.id)) === null || _a === void 0 ? void 0 : _a.c.n) || d.id;
    };
    const inCamp = (dr, rec, inherit, race) => { var _a; return campAllows(campaignOf(rules, dr.camp), rec, { inherit, race, kin: race ? (_a = rules.races.get(race)) === null || _a === void 0 ? void 0 : _a.kin : undefined }); };
    const hasCamps = (((_a = rules.campaigns) === null || _a === void 0 ? void 0 : _a.size) || 0) > 1;
    const allowed = (dr, rec, inherit) => {
        var _a, _b;
        if (!inCamp(dr, rec, inherit))
            return false;
        const bk = (rec === null || rec === void 0 ? void 0 : rec.book) || inherit;
        if (Array.isArray(dr.books) && bk && !dr.books.includes(bk))
            return false;
        if ((rec === null || rec === void 0 ? void 0 : rec.opt) && ((_b = (_a = dr.house) === null || _a === void 0 ? void 0 : _a.opt) === null || _b === void 0 ? void 0 : _b[rec.opt]) !== true)
            return false;
        return true;
    };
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
            fmt: 1, id: 'new', edition: '2014', books: dr.books, who, build,
            state: { hp: { cur: 0, temp: 0 } }, bag: { items: [], money: {} },
        };
        if (dr.house && Object.keys(dr.house).length)
            hero.house = dr.house;
        if (dr.camp && ((_a = rules.campaigns) === null || _a === void 0 ? void 0 : _a.has(dr.camp)))
            hero.camp = dr.camp;
        return hero;
    };
    const dues = (dr) => {
        const plan = heroPlan(heroOf(dr), rules);
        return {
            d0: (plan[0] || []).map((d) => ({ ...d, lv: 0 })),
            d1: (plan[1] || []).map((d) => ({ ...d, lv: 1 })),
        };
    };
    const skillsHad = (dr, skip) => {
        var _a, _b;
        const had = new Map();
        const all = [];
        const race = dr.race ? rules.races.get(dr.race) : null;
        const rsub = (_a = race === null || race === void 0 ? void 0 : race.subs) === null || _a === void 0 ? void 0 : _a.find((s) => s.id === dr.rsub);
        const bg = dr.bg ? rules.backgrounds.get(dr.bg) : null;
        for (const s of (bg === null || bg === void 0 ? void 0 : bg.skills) || []) {
            all.push(s);
            had.set(s, `даёт предыстория «${bg.n}»`);
        }
        for (const f of [...((race === null || race === void 0 ? void 0 : race.feats) || []), ...((rsub === null || rsub === void 0 ? void 0 : rsub.feats) || [])]) {
            for (const m of f.mods || []) {
                const sk = /^skill\.prof\.([a-z]+)$/.exec(m.k);
                if (sk && !m.if) {
                    all.push(sk[1]);
                    had.set(sk[1], `даёт «${f.n}»`);
                }
            }
        }
        const { d0, d1 } = dues(dr);
        for (const d of [...d0, ...d1]) {
            const isSkill = ((_b = d.from) === null || _b === void 0 ? void 0 : _b.skills) || (d.cls && d.id === `${d.cls}-skills`);
            if (!isSkill)
                continue;
            const v = (d.lv ? dr.picks1 : dr.picks0)[d.id];
            for (const x of v === undefined ? [] : Array.isArray(v) ? v : [v]) {
                all.push(x);
                if (d.id !== skip)
                    had.set(x, `уже выбран: «${titleOf(d)}»`);
            }
        }
        for (const x of Array.isArray(dr.picks0['dup-skill']) ? dr.picks0['dup-skill'] : [])
            if (skip !== 'dup-skill')
                had.set(x, 'уже выбран взамен повтора');
        return { had, dups: all.length - new Set(all).size };
    };
    const langsHad = (dr, skip) => {
        var _a, _b;
        const had = new Map();
        const race = dr.race ? rules.races.get(dr.race) : null;
        const rsub = (_a = race === null || race === void 0 ? void 0 : race.subs) === null || _a === void 0 ? void 0 : _a.find((s) => s.id === dr.rsub);
        const bg = dr.bg ? rules.backgrounds.get(dr.bg) : null;
        for (const l of raceLangs(race, rsub))
            had.set(l, `уже знаете: ${race.n}`);
        for (const l of (bg === null || bg === void 0 ? void 0 : bg.langs) || [])
            had.set(l, `уже знаете: ${bg.n}`);
        const { d0, d1 } = dues(dr);
        for (const d of [...d0, ...d1]) {
            if (!((_b = d.from) === null || _b === void 0 ? void 0 : _b.langs) || d.id === skip)
                continue;
            for (const x of asList((d.lv ? dr.picks1 : dr.picks0)[d.id]))
                had.set(x, `уже выбран: «${titleOf(d)}»`);
        }
        return had;
    };
    const kitOf = (dr) => {
        const bg = dr.bg ? rules.backgrounds.get(dr.bg) : null;
        return (bg === null || bg === void 0 ? void 0 : bg.kit) ? rules.backgrounds.get(dr.gear.pick['gear:kit']) || null : bg;
    };
    const kits = (dr) => [...rules.backgrounds.values()].filter((g) => !g.kit && allowed(dr, g));
    const candidates = (dr, d) => {
        const f = d.from;
        if (f.opts)
            return f.opts.filter((o) => allowed(dr, o)).map((o) => ({ id: o.id, n: o.n }));
        if (f.grp)
            return [...rules.options.values()].filter((o) => o.grp === f.grp && grpFits(f, o.id, dr.cls ? { [dr.cls]: 1 } : {}) && inCamp(dr, o)).map((o) => ({ id: o.id, n: o.n }));
        if (f.skills)
            return (f.skills === 'any' ? Object.keys(D.SKILLS) : f.skills).map((s) => { var _a; return ({ id: s, n: ((_a = D.SKILLS[s]) === null || _a === void 0 ? void 0 : _a.n) || s }); });
        if (f.langs)
            return (f.langs === 'any' ? Object.keys(D.LANGS) : f.langs).map((s) => ({ id: s, n: D.LANGS[s] || s }));
        if (f.tools) {
            return offered(rules.items)
                .filter((it) => it.cat === 'tool' && (Array.isArray(f.tools) ? f.tools.includes(it.id) : f.tools === 'any' || it.kind === f.tools))
                .map((it) => ({ id: it.id, n: it.n }));
        }
        if (f.dmg)
            return f.dmg.map((t) => ({ id: t, n: (D.DAMAGE)[t] || t }));
        if (f.feats) {
            return [...rules.feats.values()]
                .filter((x) => (f.feats === 'any' || f.feats.includes(x.id)) && allowed(dr, x))
                .map((x) => ({ id: x.id, n: x.n }));
        }
        if (f.creatures)
            return offered(rules.creatures).filter((c) => c.type === f.creatures.type).map((c) => ({ id: c.id, n: c.n }));
        if (f.spells) {
            let lvls = Array.isArray(f.spells.lvl) ? f.spells.lvl : [];
            if (f.spells.lvl === 'slot' || f.spells.lvl === 'slot+0') {
                const max = maxSpellLvl(castOf(rules, d.cls || '', dr.sub || undefined), d.cls ? rules.classes.get(d.cls) : null, d.k);
                lvls = Array.from({ length: max }, (_, i) => i + 1);
                if (f.spells.lvl === 'slot+0')
                    lvls.unshift(0);
            }
            return [...rules.spells.values()]
                .filter((s) => lvls.includes(s.lvl) && allowed(dr, s))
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
    const advise = (dr, d, opts) => {
        var _a, _b, _c;
        const f = d.from;
        const ok = opts.filter((o) => o.ok);
        if (f.spells) {
            const want = ((_a = quick[d.cls || '']) === null || _a === void 0 ? void 0 : _a.spells) || [];
            const pick = ok.filter((o) => want.includes(o.id)).map((o) => o.id);
            return pick.length >= d.n ? store(d, pick.slice(0, d.n)) : null;
        }
        if (f.skills || (d.cls && d.id === `${d.cls}-skills`)) {
            const order = abOrder(dr);
            const want = ((_b = quick[d.cls || '']) === null || _b === void 0 ? void 0 : _b.skills) || [];
            const sorted = [...ok].sort((a, b) => {
                var _a, _b;
                const wa = want.includes(a.id) ? 0 : 1, wb = want.includes(b.id) ? 0 : 1;
                if (wa !== wb)
                    return wa - wb;
                return order.indexOf((_a = D.SKILLS[a.id]) === null || _a === void 0 ? void 0 : _a.ab) - order.indexOf((_b = D.SKILLS[b.id]) === null || _b === void 0 ? void 0 : _b.ab);
            });
            return sorted.length >= d.n ? store(d, sorted.slice(0, d.n).map((o) => o.id)) : null;
        }
        if (f.langs || f.tools)
            return ok.length >= d.n ? store(d, ok.slice(0, d.n).map((o) => o.id)) : null;
        if ((f.feats || ((_c = f.opts) === null || _c === void 0 ? void 0 : _c.length) === 1) && ok.length === 1)
            return ok[0].id;
        return null;
    };
    const dueQuestion = (dr, d) => {
        var _a, _b, _c;
        const cands = candidates(dr, d);
        const bad = rejected(dr, d, cands);
        const isSkill = ((_a = d.from) === null || _a === void 0 ? void 0 : _a.skills) || (d.cls && d.id === `${d.cls}-skills`);
        const had = isSkill ? skillsHad(dr, d.id).had : ((_b = d.from) === null || _b === void 0 ? void 0 : _b.langs) ? langsHad(dr, d.id) : new Map();
        const opts = cands.filter((c) => !bad.has(c.id)).map((c) => {
            const o = { ...c, ok: true };
            if (had.has(c.id)) {
                o.ok = false;
                o.why = (had.get(c.id));
            }
            return o;
        });
        const raw = (d.lv ? dr.picks1 : dr.picks0)[d.id];
        const value = ((_c = d.from) === null || _c === void 0 ? void 0 : _c.feats) ? featId(raw) : raw;
        const have = asList(value).length;
        return {
            id: d.id, step: stepOf(d), kind: 'pick', from: d.from, title: titleOf(d), n: d.n, options: opts, value,
            rec: advise(dr, d, opts), need: true, done: have === d.n,
            todo: have === d.n ? undefined : d.n - have === 1 ? 'Выберите ещё один вариант.' : `Выберите ещё ${d.n - have}.`,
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
    const questions = (dr) => {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j;
        const qs = [];
        const push = (q) => qs.push({ done: q.value !== undefined && q.value !== null && q.value !== '', ...q });
        const cls = dr.cls ? rules.classes.get(dr.cls) : null;
        const race = dr.race ? rules.races.get(dr.race) : null;
        const bg = dr.bg ? rules.backgrounds.get(dr.bg) : null;
        const { d0, d1 } = dues(dr);
        const pickQs = [...d0, ...d1].flatMap((d) => {
            var _a;
            const q = dueQuestion(dr, d);
            const half = ((_a = d.from) === null || _a === void 0 ? void 0 : _a.feats) ? halfFeatQuestion(dr, d, q.step) : null;
            return half ? [q, half] : [q];
        });
        const picksOf = (step) => pickQs.filter((q) => q.step === step);
        if (hasCamps) {
            push({
                id: 'camp', step: 'world', kind: 'camp', title: 'Мир или приключение', n: 1, value: (_a = dr.camp) !== null && _a !== void 0 ? _a : null, rec: 'any', need: true,
                options: [...rules.campaigns.values()].map((c) => ({ id: c.id, n: c.n, ok: true })),
            });
        }
        push({
            id: 'class', step: 'class', kind: 'class', title: 'Класс', n: 1, value: dr.cls, rec: null, need: true,
            options: [...rules.classes.values()].filter((c) => inCamp(dr, c)).map((c) => ({ id: c.id, n: c.n, ok: allowed(dr, c) })),
        });
        qs.push(...picksOf('class'));
        if (cls && cls.sub.at === 1) {
            push({
                id: 'sub', step: 'source', kind: 'sub', title: cls.sub.n, n: 1, value: dr.sub, rec: null, need: true,
                options: [...rules.subclasses.values()].filter((s) => s.cls === cls.id && inCamp(dr, s)).map((s) => ({ id: s.id, n: s.n, ok: allowed(dr, s) })),
            });
            qs.push(...picksOf('source'));
        }
        push({
            id: 'race', step: 'race', kind: 'race', title: 'Раса', n: 1, value: dr.race, rec: null, need: true,
            options: [...rules.races.values()].filter((r) => inCamp(dr, r, undefined, r.id)).map((r) => noFeat({ id: r.id, n: r.n, ok: allowed(dr, r) }, r)),
        });
        if ((_b = race === null || race === void 0 ? void 0 : race.subs) === null || _b === void 0 ? void 0 : _b.length) {
            push({
                id: 'race-sub', step: 'race', kind: 'race-sub', title: 'Разновидность', n: 1, value: dr.rsub, rec: null, need: true,
                options: race.subs.filter((s) => inCamp(dr, s, race.book, race.id)).map((s) => ({ id: s.id, n: s.n, ok: allowed(dr, s, race.book) })),
            });
        }
        const rsub = (_c = race === null || race === void 0 ? void 0 : race.subs) === null || _c === void 0 ? void 0 : _c.find((s) => s.id === dr.rsub);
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
        const qbg = (_d = quick[dr.cls || '']) === null || _d === void 0 ? void 0 : _d.bg;
        push({
            id: 'bg', step: 'past', kind: 'bg', title: 'Предыстория', n: 1, value: dr.bg,
            rec: qbg && rules.backgrounds.has(qbg) && allowed(dr, rules.backgrounds.get(qbg)) ? qbg : null, need: true,
            options: [...rules.backgrounds.values()].filter((g) => inCamp(dr, g)).map((g) => noFeat({ id: g.id, n: g.n, ok: allowed(dr, g) }, g)),
        });
        qs.push(...picksOf('past'));
        qs.push(...picksOf('skills'));
        const { had, dups } = skillsHad(dr, 'dup-skill');
        if (dups > 0) {
            const v = dr.picks0['dup-skill'];
            const order = abOrder(dr);
            const opts = Object.keys(D.SKILLS).map((s) => ({ id: s, n: D.SKILLS[s].n, ok: !had.has(s), why: had.get(s) }));
            const recList = opts.filter((o) => o.ok).sort((a, b) => order.indexOf(D.SKILLS[a.id].ab) - order.indexOf(D.SKILLS[b.id].ab)).slice(0, dups).map((o) => o.id);
            push({
                id: 'dup-skill', step: 'skills', kind: 'pick', from: { skills: 'any' }, title: 'Навык взамен повторного', n: dups, value: v, rec: recList, need: true,
                options: opts, done: asList(v).length === dups,
                about: 'Один и тот же навык пришёл дважды. По правилам вместо повтора берут любой другой.',
            });
        }
        qs.push(...picksOf('magic'));
        for (const p of prepPlans(dr)) {
            const n = Math.min(p.max, p.options.length);
            if (n < 1)
                continue;
            const v = asList((_e = dr.prep) === null || _e === void 0 ? void 0 : _e[p.cls]);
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
                    const q0 = (_f = quick[dr.cls || '']) === null || _f === void 0 ? void 0 : _f.bg;
                    const from = kits(dr);
                    push({
                        id: 'gear:kit', step: 'gear', kind: 'bg', title: 'Снаряжение какой предыстории', n: 1, value: v,
                        rec: from.some((g) => g.id === q0) ? q0 : (_h = (_g = from[0]) === null || _g === void 0 ? void 0 : _g.id) !== null && _h !== void 0 ? _h : null, need: true, options: from.map((g) => ({ id: g.id, n: g.n, ok: true })),
                    });
                }
                for (const [src, list] of ([['cls', cls.equip || []], ['bg', ((_j = kitOf(dr)) === null || _j === void 0 ? void 0 : _j.equip) || []]])) {
                    for (const g of gearQuestions(src, list, dr.gear.pick, rules)) {
                        const v = dr.gear.pick[g.id];
                        push({
                            id: g.id, step: 'gear', kind: g.kind === 'or' ? 'gear-or' : 'gear-any', title: g.kind === 'or' ? 'Что из этого' : 'Какую вещь', n: 1,
                            value: v, rec: gearRec(g), need: true, options: g.options.map((o) => ({ ...o, ok: true })),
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
        push({ id: 'name', step: 'name', kind: 'text', title: 'Имя', n: 1, value: dr.name, rec: null, need: true, options: [] });
        push({ id: 'portrait', step: 'name', kind: 'portrait', title: 'Портрет', n: 1, value: dr.portrait, rec: null, need: false, options: [] });
        for (const q of qs)
            if (!q.done && !q.todo && q.need)
                q.todo = q.n > 1 && q.kind !== 'scores' ? `Выберите ${q.n}.` : 'Выберите ответ.';
        return qs;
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
            v: 1, books: o.books || 'all', house: o.house || {}, camp: o.camp && ((_a = rules.campaigns) === null || _a === void 0 ? void 0 : _a.has(o.camp)) ? o.camp : null,
            cls: null, sub: null, race: null, rsub: null, bg: null, gen: null, base: null, rolls: null,
            picks0: {}, picks1: {}, gear: { mode: null, pick: {}, gold: null }, name: '', portrait: null, prep: {},
        });
    };
    const hiddenPick = (dr, d, id) => {
        if (typeof id !== 'string')
            return false;
        const f = d.from || {};
        const rec = f.feats ? rules.feats.get(id) : f.spells ? rules.spells.get(id) : f.grp ? rules.options.get(id) : null;
        return !!rec && !inCamp(dr, rec);
    };
    const prune = (dr) => {
        var _a, _b, _c;
        for (let pass = 0; pass < 3; pass++) {
            const { d0, d1 } = dues(dr);
            let changed = false;
            for (const [picks, list, extra] of ([
                [dr.picks0, d0, raceAsiIds(dr).concat(skillsHad(dr).dups > 0 ? ['dup-skill'] : [])],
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
                        if (hiddenPick(dr, d, fid)) {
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
                        if (hiddenPick(dr, d, x))
                            bad.add(x);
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
            if (!changed)
                break;
        }
        const cls = dr.cls ? rules.classes.get(dr.cls) : null;
        const live = new Set();
        if (dr.bg && ((_b = rules.backgrounds.get(dr.bg)) === null || _b === void 0 ? void 0 : _b.kit) && kits(dr).some((g) => g.id === dr.gear.pick['gear:kit']))
            live.add('gear:kit');
        else
            delete dr.gear.pick['gear:kit'];
        for (const [src, list] of ([['cls', (cls === null || cls === void 0 ? void 0 : cls.equip) || []], ['bg', ((_c = kitOf(dr)) === null || _c === void 0 ? void 0 : _c.equip) || []]])) {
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
            const plans = prepPlans(dr);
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
    const answer = (d0, id, value) => {
        var _a, _b, _c;
        const dr = structuredClone(d0);
        const none = value === null || value === undefined || value === '';
        switch (id) {
            case 'camp': {
                if (!none && !((_a = rules.campaigns) === null || _a === void 0 ? void 0 : _a.has(value)))
                    throw new Error(`мира «${value}» нет в правилах`);
                dr.camp = none ? null : value;
                const race = dr.race ? rules.races.get(dr.race) : null;
                if (dr.cls && !inCamp(dr, rules.classes.get(dr.cls))) {
                    dr.cls = null;
                    dr.sub = null;
                    dr.picks1 = {};
                    dr.gear = { mode: dr.gear.mode, pick: {}, gold: null };
                }
                if (dr.sub && !inCamp(dr, rules.subclasses.get(dr.sub)))
                    dr.sub = null;
                if (race && !inCamp(dr, race, undefined, race.id)) {
                    dr.race = null;
                    dr.rsub = null;
                }
                else if (race && dr.rsub) {
                    const s = (_b = race.subs) === null || _b === void 0 ? void 0 : _b.find((x) => x.id === dr.rsub);
                    if (s && !inCamp(dr, s, race.book, race.id))
                        dr.rsub = null;
                }
                if (dr.bg && !inCamp(dr, rules.backgrounds.get(dr.bg)))
                    dr.bg = null;
                break;
            }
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
                    const p = prepPlans(dr).find((x) => x.cls === cls);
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
                else if (id === 'dup-skill') {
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
                    else if ((_c = d.from) === null || _c === void 0 ? void 0 : _c.feats) {
                        const fid = featId(value);
                        picks[id] = value && typeof value === 'object' ? value : featId(picks[id]) === fid ? picks[id] : fid;
                    }
                    else
                        picks[id] = store(d, asList(value));
                }
        }
        return prune(dr);
    };
    const roll = (d0, what = 'scores', src = cryptoSource) => {
        const dr = structuredClone(d0);
        if (what === 'scores') {
            if (!dr.rolls) {
                dr.rolls = rollSix(src);
                if (dr.gen === 'roll')
                    dr.base = null;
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
        var _a, _b, _c;
        const st = status(dr);
        if (!st.ready) {
            const qs = questions(dr).filter((q) => q.need && !q.done);
            return { hero: null, problems: qs.map((q) => `${q.title}: ${q.todo || 'выберите ответ'}`) };
        }
        const hero = heroOf(dr, true);
        const cls = rules.classes.get((dr.cls));
        const bg = kitOf(dr);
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
                    const prof = ((_a = cls.prof) === null || _a === void 0 ? void 0 : _a.armor) || [];
                    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'armor' && prof.includes((_b = rec.armor) === null || _b === void 0 ? void 0 : _b.cat) && !items.some((x) => x.eq === 'armor'))
                        b.eq = 'armor';
                    if ((rec === null || rec === void 0 ? void 0 : rec.cat) === 'shield' && prof.includes('shield') && !items.some((x) => x.eq === 'shield'))
                        b.eq = 'shield';
                    items.push(b);
                }
            }
            for (const [k, v] of Object.entries(parseMoney(bg === null || bg === void 0 ? void 0 : bg.gold)))
                money[k] = (money[k] || 0) + v;
        }
        handsFor(items, rules, cls);
        hero.bag = { items, money };
        const sheet = derive(hero, rules);
        hero.state = { hp: { cur: sheet.hp.max, temp: 0 } };
        const prep = {};
        for (const p of prepPlans(dr)) {
            const ok = new Set(p.options.map((o) => o.id));
            const v = asList((_c = dr.prep) === null || _c === void 0 ? void 0 : _c[p.cls]).filter((x) => ok.has(x)).slice(0, p.max);
            if (v.length)
                prep[p.cls] = v;
        }
        if (Object.keys(prep).length)
            hero.state.prep = prep;
        return { hero, problems: checkHero(hero, rules) };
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
    return { rules, start, questions, answer, roll, status, finish, preview };
}
