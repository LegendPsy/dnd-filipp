// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/offers.js
import * as D from '../format/dict.js';
import { Ctx, Refuse } from './ctx.js';
import { cast, use } from './actions.js';
import { rulesOf } from './apply.js';
import { whenFits, triggersOf, rowCtx, fitIf, condsText, foeMods } from './when.js';
import { foesOf, marksOf } from './foes.js';
export function attackRow(sh, st, id) {
    if (!id)
        return null;
    const form = st.form && sh.form && !sh.form.missing ? sh.form : null;
    return (form && form.attacks.find((a) => a.with === id))
        || sh.attacks.find((a) => a.uid === id) || sh.attacks.find((a) => a.with === id) || null;
}
const OWN_ATTACK = (t) => t === 'my-hit' || t === 'attack' || t === 'miss';
export function offers(hero, ev, rulesIn) {
    var _a, _b, _c, _d;
    const rules = rulesOf(rulesIn);
    const base = new Ctx(hero, rules, { src: () => 0 });
    const sh = base.sheet();
    const sub = base.subst();
    const row = OWN_ATTACK(ev.t) ? attackRow(sh, base.st, ev.with) : null;
    const ctx = row ? rowCtx(row) : { atk: ev.atk ? new Set(ev.atk) : undefined, type: ev.type ? [ev.type] : undefined };
    const foe = ev.foe !== undefined && foesOf(base.st).some((x) => x.id === ev.foe) ? ev.foe : undefined;
    if (foe)
        Object.assign(ctx, { foe, marks: marksOf(base.st) });
    const nameOf = (id) => { var _a, _b, _c; return ((_a = rules.spells.get(id)) === null || _a === void 0 ? void 0 : _a.n) || ((_c = (_b = rules.acts.get(id)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.n) || id; };
    const trig = triggersOf(ev, ctx.atk);
    const free = (min) => sh.slots.filter((s) => s.lvl >= min && s.left > 0).map((s) => s.lvl);
    const list = [];
    const dry = (fn) => {
        const c = new Ctx(hero, rules, { src: () => 0 });
        c._sheet = sh;
        try {
            fn(c);
            return null;
        }
        catch (err) {
            if (err instanceof Refuse)
                return err;
            throw err;
        }
    };
    const judge = (o, r) => {
        if (!r)
            return;
        if (r.code === 'need' && r.need && (r.need.from === undefined || r.need.from.length)) {
            o.need = r.need;
            return;
        }
        o.can = false;
        o.no = { code: r.code, n: r.n, ...(r.go ? { go: r.go } : {}) };
    };
    const seen = new Set();
    for (const view of sh.acts) {
        if (seen.has(view.id))
            continue;
        const raw = ((_a = rules.acts.get(view.id)) === null || _a === void 0 ? void 0 : _a.a) || view;
        if (!whenFits(raw, trig))
            continue;
        if (view.ok === false)
            continue;
        const cond = raw.if ? sub(raw.if) : undefined;
        if (raw.if && typeof cond !== 'string')
            continue;
        const fit = fitIf(cond, ctx);
        if (!fit.ok)
            continue;
        seen.add(view.id);
        const o = { id: view.id, kind: 'act', n: raw.n || ((_b = view.src) === null || _b === void 0 ? void 0 : _b.n) || view.id, cost: raw.cost, can: true };
        if (fit.ask.length)
            o.ask = condsText(fit.ask, nameOf);
        if (view.dmg)
            o.dmg = view.dmg.map((d) => ({ ...d, t: d.t === 'weapon' && row ? row.t : d.t }));
        if (view.save)
            o.save = view.save;
        if (view.roll)
            o.roll = view.roll;
        if (view.heal)
            o.heal = view.heal;
        if (raw.note)
            o.note = raw.note;
        const opts = {};
        if (((_c = raw.eff) === null || _c === void 0 ? void 0 : _c.foe) && foe)
            opts.foe = foe;
        if (raw.hook === 'add-to-roll' && ev.roll)
            opts.roll = ev.roll;
        const paySlot = (raw.pay || []).find((p) => p.slot !== undefined);
        if (paySlot) {
            const sl = free(paySlot.slot === 'any' ? 1 : paySlot.slot);
            o.slots = sl;
            if (sl.length)
                opts.slot = sl[0];
        }
        if (raw.cost === 'auto') {
            o.auto = true;
        }
        else if (paySlot && !((_d = o.slots) === null || _d === void 0 ? void 0 : _d.length)) {
            o.can = false;
            o.no = { code: 'no-slot', n: 'Ячейки кончились. Они вернутся после продолжительного отдыха', go: 'rest.long' };
        }
        else {
            judge(o, dry((c) => use(c, { t: 'use', act: view.id, opts })));
        }
        const optsOut = Object.keys(opts).length ? { opts } : {};
        o.cmd = ev.t === 'my-hit' || ev.t === 'miss' ? { act: view.id, ...optsOut } : { t: 'use', act: view.id, ...optsOut };
        list.push(o);
    }
    const spellSeen = new Set();
    for (const s of sh.spells) {
        if (spellSeen.has(s.id))
            continue;
        const rec = rules.spells.get(s.id);
        if (!rec || !whenFits(rec, trig))
            continue;
        spellSeen.add(s.id);
        const o = { id: s.id, kind: 'spell', n: rec.n, cost: rec.time, can: true };
        const srow = sh.attacks.find((a) => a.kind === 'spell' && a.with === s.id);
        if (srow === null || srow === void 0 ? void 0 : srow.dmg)
            o.dmg = [{ d: srow.dmg, t: srow.t }];
        if (rec.save)
            o.save = { ab: rec.save.ab, dc: s.dc };
        if (rec.note)
            o.note = rec.note;
        const cmd = { t: 'cast', spell: s.id };
        if (rec.lvl > 0) {
            const sl = free(rec.lvl);
            o.slots = sl;
            if (sl.length)
                cmd.slot = sl[0];
        }
        judge(o, dry((c) => cast(c, cmd)));
        o.cmd = cmd;
        list.push(o);
    }
    const rank = (o) => (!o.can ? 2 : o.auto ? 1 : 0);
    list.sort((a, b) => rank(a) - rank(b));
    const plus = [];
    if (foe && row && ev.t === 'my-hit') {
        const kind = row.kind === 'spell' ? 'spell' : 'weapon';
        const keys = ['dmg.all', `dmg.${kind}`, ...(row.range ? [`dmg.${row.range}`, `dmg.${row.range}-${kind}`] : [])];
        for (const h of foeMods(sh, keys, ctx)) {
            const v = sh.valueOf(h);
            if (v)
                plus.push({ id: h.src.id, n: h.src.n || nameOf(h.src.id), v });
        }
    }
    return { list, trig: [...trig], ...(row ? { row } : {}), ...(plus.length ? { plus } : {}) };
}
export const AROUND = ['attacked', 'missed-me', 'ally-attacked', 'ally-hit', 'ally-damage', 'see-cast', 'other-roll', 'adv-roll',
    'enemy-leaves', 'enter-reach', 'near-enter', 'start-turn-near', 'end-turn-near', 'near-death', 'kill', 'fall', 'pushed',
    'save', 'charm-try', 'magic-missile', 'ally-save', 'check-or-save', 'foe-attacks', 'echo-gone', 'enter-flame', 'i-spoke', 'move'];
export function moments(hero, rulesIn) {
    var _a, _b, _c, _d;
    const rules = rulesOf(rulesIn);
    const sh = new Ctx(hero, rules, { src: () => 0 }).sheet();
    const by = new Map();
    const put = (t, n) => {
        var _a;
        if (!AROUND.includes(t))
            return;
        if (!by.has(t))
            by.set(t, new Set());
        (_a = by.get(t)) === null || _a === void 0 ? void 0 : _a.add(n);
    };
    for (const view of sh.acts) {
        if (view.ok === false)
            continue;
        const raw = ((_a = rules.acts.get(view.id)) === null || _a === void 0 ? void 0 : _a.a) || view;
        for (const t of [].concat((_b = raw.when) !== null && _b !== void 0 ? _b : []))
            put(t, raw.n || ((_c = view.src) === null || _c === void 0 ? void 0 : _c.n) || view.id);
    }
    for (const s of sh.spells) {
        const rec = rules.spells.get(s.id);
        for (const t of [].concat((_d = rec === null || rec === void 0 ? void 0 : rec.when) !== null && _d !== void 0 ? _d : []))
            put(t, rec.n);
    }
    return AROUND.filter((t) => by.has(t)).map((t) => ({ t, n: triggerText(t).replace(/\s*\(.*\)$/, ''), names: [...(by.get(t) || [])] }));
}
export function triggerText(t) {
    return D.TRIGGERS[t] || t;
}
