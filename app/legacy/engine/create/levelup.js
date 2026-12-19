// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/create/levelup.js
import * as D from '../format/dict.js';
import { makeRules } from '../format/check.js';
import { walkHero, checkHero, castOf, maxSpellLvl } from '../format/hero.js';
import { derive } from '../core/derive.js';
import { cryptoSource } from '../core/dice.js';
import { campaignOf, campAllows } from './campaign.js';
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
export function leveler(rules) {
    const R = (rules === null || rules === void 0 ? void 0 : rules.classes) instanceof Map ? rules : makeRules(rules);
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
    const nextK = (hero, cls) => hero.build.lv.filter((e) => e.cls === cls).length + 1;
    const subOf = (hero, dr) => { var _a; return dr.sub || ((_a = hero.build.lv.find((e) => e.cls === dr.cls && e.sub)) === null || _a === void 0 ? void 0 : _a.sub) || null; };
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
    const start = (hero, cls) => { var _a, _b; return ({ v: 1, cls, hp: ((_b = (_a = hero.house) === null || _a === void 0 ? void 0 : _a.rules) === null || _b === void 0 ? void 0 : _b.hp_avg) ? 'avg' : null, roll: null, sub: null, picks: {}, swap: {} }); };
    const dues = (hero, dr) => {
        const { w } = walk(hero, dr);
        return w.plan[hero.build.lv.length + 1] || [];
    };
    const titleOf = (d) => { var _a; return (d.cls && d.id === `${d.cls}-skills` ? 'Навыки класса' : ((_a = R.choices.get(d.id)) === null || _a === void 0 ? void 0 : _a.c.n) || d.id); };
    const candidates = (hero, dr, d) => {
        const f = d.from;
        if (f.opts)
            return f.opts.map((o) => ({ id: o.id, n: o.n }));
        if (f.grp)
            return [...R.options.values()].filter((o) => o.grp === f.grp && (!f.only || f.only.includes(o.id)) && allowed(hero, o)).map((o) => ({ id: o.id, n: o.n }));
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
                const max = maxSpellLvl(castOf(R, cls, subOf(hero, dr) || undefined), R.classes.get(cls), d.k);
                lvls = Array.from({ length: max }, (_, i) => i + 1);
                if (sp.lvl === 'slot+0')
                    lvls.unshift(0);
            }
            const tce = opt(hero, 'tce');
            return [...R.spells.values()]
                .filter((s) => (!lvls || lvls.includes(s.lvl)) && allowed(hero, s))
                .filter((s) => !sp.ids || sp.ids.includes(s.id))
                .filter((s) => !sp.lists || sp.lists.some((l) => { var _a, _b; return ((_a = s.lists) === null || _a === void 0 ? void 0 : _a.includes(l)) || (tce && ((_b = s.listsOpt) === null || _b === void 0 ? void 0 : _b.includes(l))); }))
                .filter((s) => !sp.school || sp.school.includes(s.school))
                .filter((s) => !sp.ritual || s.ritual)
                .sort((a, b) => a.lvl - b.lvl || String(a.n).localeCompare(String(b.n), 'ru'))
                .map((s) => ({ id: s.id, n: s.n, lvl: s.lvl }));
        }
        return [];
    };
    const rejectedBy = (hero, dr, key, cands, put) => {
        const out = new Set();
        for (const c of cands) {
            const t = { ...dr, picks: { ...dr.picks }, swap: { ...dr.swap } };
            put(t, c);
            const { errs, path } = walk(hero, t);
            const mark = `«${c.id}»`;
            if (errs.some((e) => e.startsWith(path) && e.includes(key) && e.includes(mark)))
                out.add(c.id);
        }
        return out;
    };
    const hadBefore = (hero, id) => {
        const w = walkHero(hero, R, new Sink());
        return (w.picked.get(id) || []);
    };
    const skillsHad = (hero) => {
        const sh = derive(hero, R);
        const had = new Map();
        for (const [k, v] of Object.entries(sh.skills || {}))
            if ((v).prof >= 1)
                had.set(k, 'уже владеете');
        return had;
    };
    const dueQuestion = (hero, dr, d) => {
        var _a;
        const cands = candidates(hero, dr, d);
        const f = d.from;
        const exact = f.skills || f.langs || f.dmg;
        const bad = exact ? new Set() : rejectedBy(hero, dr, `.${d.id}`, cands, (t, c) => { t.picks[d.id] = d.n === 1 ? c.id : [c.id]; });
        const had = f.skills ? skillsHad(hero) : new Map();
        const opts = cands.filter((c) => !bad.has(c.id)).map((c) => {
            const o = { ...c, ok: true };
            if (had.has(c.id)) {
                o.ok = false;
                o.why = had.get(c.id);
            }
            return o;
        });
        const raw = dr.picks[d.id];
        const value = f.feats ? featOf(raw) : raw;
        const have = asList(value).length;
        return {
            id: d.id, kind: 'pick', title: titleOf(d), n: d.n, options: opts, value, rec: null, need: true, done: have === d.n,
            todo: have === d.n ? undefined : d.n - have === 1 ? 'Выберите ещё один вариант.' : `Выберите ещё ${d.n - have}.`,
            ...(((_a = f.spells) === null || _a === void 0 ? void 0 : _a.book) ? { ofBook: Array.isArray(f.spells.lvl) ? f.spells.lvl : [] } : {}),
        };
    };
    const scoresNow = (hero) => {
        const w = walkHero(hero, R, new Sink());
        return { scores: (w.scores), cap: Object.fromEntries(D.ABILITIES.map((a) => [a, 20])) };
    };
    const asiQuestion = (hero, dr, d) => {
        const { scores, cap } = scoresNow(hero);
        const v = dr.picks[d.id];
        let feats = [];
        if (opt(hero, 'feats')) {
            const cands = [...R.feats.values()].filter((x) => allowed(hero, x)).map((x) => ({ id: x.id, n: x.n }));
            const bad = rejectedBy(hero, dr, `.${d.id}`, cands, (t, c) => {
                const rec = R.feats.get(c.id);
                t.picks[d.id] = (rec === null || rec === void 0 ? void 0 : rec.asi) ? { feat: c.id, ab: Object.fromEntries(rec.asi.from.slice(0, rec.asi.n).map((a) => [a, 1])) } : { feat: c.id };
            });
            feats = cands.filter((c) => !bad.has(c.id)).map((c) => ({ ...c, ok: true }));
        }
        let done = false;
        if (v === null || v === void 0 ? void 0 : v.feat) {
            const rec = R.feats.get(v.feat);
            done = !(rec === null || rec === void 0 ? void 0 : rec.asi) || (v.ab && Object.keys(v.ab).length === rec.asi.n);
        }
        else if (v === null || v === void 0 ? void 0 : v.ab) {
            const sum = Object.values(v.ab).reduce((s, x) => s + x, 0);
            done = sum === 2 && Object.entries(v.ab).every(([a, x]) => scores[a] + (x) <= cap[a]);
        }
        return {
            id: d.id, kind: 'asi', title: 'Увеличение характеристик', n: 2, value: v, rec: null, need: true, done,
            options: D.ABILITIES.map((a) => ({ id: a, n: D.ABILITY_NAMES[a], ok: scores[a] < cap[a], v: scores[a], why: scores[a] >= cap[a] ? `Уже ${cap[a]}: выше нельзя.` : undefined })),
            cap, feats,
            todo: done ? undefined : (v === null || v === void 0 ? void 0 : v.feat) ? 'Выберите, какую характеристику поднимает черта.' : opt(hero, 'feats') ? 'Раздай +2 (одной +2 или двум по +1) или выберите черту.' : 'Раздай +2: одной характеристике +2 или двум по +1.',
        };
    };
    const plusQuestion = (hero, dr, d) => {
        const raw = dr.picks[d.id];
        const f = R.feats.get(featOf(raw) || '');
        if (!(f === null || f === void 0 ? void 0 : f.asi))
            return null;
        const { scores, cap } = scoresNow(hero);
        const v = raw && typeof raw === 'object' ? raw.ab : undefined;
        return {
            id: `plus:${d.id}`, kind: 'plus', title: f.n, n: f.asi.n, value: v, rec: null, need: true,
            options: f.asi.from.map((a) => ({ id: a, n: D.ABILITY_NAMES[a], ok: scores[a] < cap[a], v: scores[a] })),
            done: !!v && Object.keys(v).length === f.asi.n,
            todo: v && Object.keys(v).length === f.asi.n ? undefined : 'Выберите, что поднимает черта.',
        };
    };
    const swapQuestions = (hero, dr, q) => {
        var _a, _b;
        const w0 = walkHero(hero, R, new Sink());
        const k = nextK(hero, dr.cls);
        const hasAsi = q.some((d) => { var _a; return (_a = d.from) === null || _a === void 0 ? void 0 : _a.asi; });
        const out = [];
        for (const [cid, had] of w0.picked) {
            const ch = R.choices.get(cid);
            if (!ch || cid === `${dr.cls}-skills` || ((_a = ch.owner) === null || _a === void 0 ? void 0 : _a.cls) !== dr.cls || !had.length)
                continue;
            const ways = Array.isArray(ch.c.swap) ? ch.c.swap : ch.c.swap ? [ch.c.swap] : [];
            const ok = ways.includes('level') || (ways.includes('learn') && q.some((d) => d.id === cid)) || (ways.includes('asi') && hasAsi) || (ways.includes('asi-tce') && hasAsi && opt(hero, 'tce'));
            if (!ok)
                continue;
            const d = { id: cid, n: 1, from: ch.c.from, cls: dr.cls, k };
            const sw = dr.swap[cid];
            const newPick = asList(dr.picks[cid]);
            const cands = candidates(hero, dr, d).filter((c) => !had.includes(c.id) && !newPick.includes(c.id));
            const outId = (sw === null || sw === void 0 ? void 0 : sw.out) || had[0];
            const bad = rejectedBy(hero, dr, 'swap', cands, (t, c) => { t.swap[cid] = { out: outId, in: c.id }; });
            out.push({
                id: `swap:${cid}`, kind: 'swap', title: ((_b = R.choices.get(cid)) === null || _b === void 0 ? void 0 : _b.c.n) || cid, n: 1, need: false, rec: null,
                value: sw || null, done: !sw || (!!sw.out && !!sw.in),
                from: had.map((x) => ({ id: x, n: nameOf(ch.c.from, x), ok: true })),
                options: cands.filter((c) => !bad.has(c.id)).map((c) => ({ ...c, ok: true })),
                todo: sw && !sw.in ? 'Выберите, на что заменить.' : undefined,
            });
        }
        return out;
    };
    const nameOf = (from, id) => {
        var _a, _b, _c, _d;
        if (from === null || from === void 0 ? void 0 : from.spells)
            return ((_a = R.spells.get(id)) === null || _a === void 0 ? void 0 : _a.n) || id;
        if (from === null || from === void 0 ? void 0 : from.grp)
            return ((_b = R.options.get(id)) === null || _b === void 0 ? void 0 : _b.n) || id;
        if (from === null || from === void 0 ? void 0 : from.opts)
            return ((_c = from.opts.find((o) => o.id === id)) === null || _c === void 0 ? void 0 : _c.n) || id;
        if (from === null || from === void 0 ? void 0 : from.skills)
            return ((_d = D.SKILLS[id]) === null || _d === void 0 ? void 0 : _d.n) || id;
        return id;
    };
    const questions = (hero, dr) => {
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
        const q = dues(hero, dr);
        for (const d of q) {
            if ((_d = d.from) === null || _d === void 0 ? void 0 : _d.asi)
                qs.push(asiQuestion(hero, dr, d));
            else {
                qs.push(dueQuestion(hero, dr, d));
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
    };
    const answer = (hero, dr, id, v) => {
        var _a, _b, _c;
        const t = { ...dr, picks: { ...dr.picks }, swap: { ...dr.swap } };
        if (id === 'hp') {
            if (v === 'avg')
                t.hp = 'avg';
            else if (v === 'roll' && t.roll)
                t.hp = t.roll;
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
            const isAsi = !!((_b = (_a = dues(hero, t).find((d) => d.id === key)) === null || _a === void 0 ? void 0 : _a.from) === null || _b === void 0 ? void 0 : _b.asi);
            t.picks[key] = v && Object.keys(v).length ? { feat: fid, ab: v } : isAsi ? { feat: fid } : fid;
            return t;
        }
        if (id.startsWith('swap:')) {
            const key = id.slice(5);
            if (v && (v.out || v.in))
                t.swap[key] = { out: v.out, in: v.in };
            else
                delete t.swap[key];
            return t;
        }
        const d = dues(hero, t).find((x) => x.id === id);
        if (!d)
            return t;
        if (v === undefined || v === null || (Array.isArray(v) && !v.length))
            delete t.picks[id];
        else if ((_c = d.from) === null || _c === void 0 ? void 0 : _c.asi)
            t.picks[id] = v.feat ? { feat: v.feat } : { ab: v.ab || {} };
        else
            t.picks[id] = d.n === 1 && Array.isArray(v) ? v[0] : v;
        return prune(hero, t);
    };
    const prune = (hero, dr) => {
        const ids = new Set(dues(hero, dr).map((d) => d.id));
        for (const key of Object.keys(dr.picks))
            if (!ids.has(key))
                delete dr.picks[key];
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
    const gains = (hero, dr) => {
        var _a, _b, _c, _d;
        const before = derive(hero, R);
        const k = nextK(hero, dr.cls);
        const sub = subOf(hero, dr);
        const feats = [];
        for (const src of [R.classes.get(dr.cls), sub ? R.subclasses.get(sub) : null]) {
            for (const id of ((_a = src === null || src === void 0 ? void 0 : src.levels) === null || _a === void 0 ? void 0 : _a[k]) || []) {
                const f = (src.feats || []).find((x) => x.id === id) || R.common.get(id);
                if (f && allowed(hero, f, src.book) && !feats.some((x) => x.id === id))
                    feats.push({ id, n: f.n, from: src.id });
            }
        }
        let after = null;
        try {
            after = derive(withLevel(hero, { ...dr, hp: (_b = dr.hp) !== null && _b !== void 0 ? _b : 'avg' }), R);
        }
        catch (_e) {
            after = null;
        }
        const slots = (s) => ((s === null || s === void 0 ? void 0 : s.slots) || []).map((x) => x.max);
        return {
            cls: dr.cls, k, lvl: hero.build.lv.length + 1, feats,
            hp: { from: before.hp.max, to: (_c = after === null || after === void 0 ? void 0 : after.hp.max) !== null && _c !== void 0 ? _c : before.hp.max, sure: dr.hp !== null },
            pb: { from: before.pb, to: (_d = after === null || after === void 0 ? void 0 : after.pb) !== null && _d !== void 0 ? _d : before.pb },
            slots: { from: slots(before), to: after ? slots(after) : slots(before) },
            pact: (after === null || after === void 0 ? void 0 : after.pact) ? { n: after.pact.max, lvl: after.pact.lvl } : null,
        };
    };
    const finish = (hero, dr) => {
        const qs = questions(hero, dr);
        const left = qs.filter((x) => x.need && !x.done);
        const entry = entryOf(dr);
        const problems = left.length ? left.map((x) => `${x.title}: ${x.todo || 'выберите ответ'}`) : checkHero(withLevel(hero, dr), R).filter((e) => e.startsWith(`build.lv[${hero.build.lv.length}]`) || !checkHero(hero, R).includes(e));
        return { entry, problems };
    };
    return { rules: R, classes, start, questions, answer, rollHp, gains, finish };
}
