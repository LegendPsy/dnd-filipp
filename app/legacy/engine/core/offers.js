// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/offers.js
import * as D from '../format/dict.js';
import { Ctx, Refuse } from './ctx.js';
import { DICE_V, foeSides, cast, use, anyRollOk, spellHas, spellOwner } from './actions.js';
import { lessAlone } from './life.js';
import { rulesOf } from './apply.js';
import { whenFits, guessed, triggersOf, rowCtx, fitIf, condsText, foeMods, throwRow, kindFits, dieGiven, hitNat, faceWords, onBlow } from './when.js';
import { OTHER, foesOf, foeCtx, foeAdv } from './foes.js';
import { allyOffers } from './allies.js';
import { lowDice } from './after.js';
import { diceText } from './derive.js';
import { toDice } from '../format/formula.js';
import { spendable, spendMods, spendName, effSpend } from './spend.js';
import { ownersOf, shotCls, spellRow } from './whose.js';
import { bySlot, byCastSlot, hdWays, payWith, slotsBack, BACK_WORDS } from './slots.js';
export function attackRow(sh, st, id, cls) {
    var _a;
    if (!id)
        return null;
    if (((_a = sh.shot) === null || _a === void 0 ? void 0 : _a.with) === id)
        return sh.shot;
    const form = st.form && sh.form && !sh.form.missing ? sh.form : null;
    return (form && form.attacks.find((a) => a.with === id))
        || sh.attacks.find((a) => a.uid === id) || spellRow(sh, id, cls) || sh.attacks.find((a) => a.with === id) || null;
}
export const AFTER_ROLL = new Set(['add-to-roll', 'lucky', 'roll-pass', 'roll-twenty']);
export function fixOf(rules, o) {
    var _a, _b, _c, _d, _e;
    if (o.kind !== 'spell')
        return (_c = (_b = (_a = rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, o.id)) === null || _c === void 0 ? void 0 : _c.a;
    const rec = (_e = (_d = rules.spells) === null || _d === void 0 ? void 0 : _d.get) === null || _e === void 0 ? void 0 : _e.call(_d, o.id);
    return rec && (rec.hook === 'reroll-fail' || AFTER_ROLL.has(rec.hook)) ? rec : undefined;
}
const OWN_ATTACK = (t) => t === 'my-hit' || t === 'attack' || t === 'miss' || t === 'nat1';
export const slotTo = (cmd, slot) => (cmd.spell ? { ...cmd, slot } : { ...cmd, opts: { ...cmd.opts, slot } });
export const AFTER_ROLLED = (t) => t === 'my-dmg' || t === 'my-heal';
export function offers(hero, ev, rulesIn) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _u, _v, _w, _x;
    const rules = rulesOf(rulesIn, hero);
    const base = new Ctx(hero, rules, { src: () => 0 });
    const sh = base.sheet();
    const sub = base.subst();
    const after = AFTER_ROLLED(ev.t);
    const row0 = OWN_ATTACK(ev.t) || (after && !ev.spell) ? attackRow(sh, base.st, ev.with, (_a = ev.cls) !== null && _a !== void 0 ? _a : shotCls(hero.log, ev.with)) : null;
    const row = row0 && (ev.throw || row0.away) && row0.throw ? throwRow(row0) : row0;
    const castRec = (ev.t === 'cast' || after) && ev.spell ? rules.spells.get(ev.spell) : null;
    const ctx = row ? rowCtx(row) : castRec ? castCtx(castRec, sh, ev) : { atk: ev.atk ? new Set(ev.atk) : undefined, type: ev.type ? [ev.type] : undefined };
    const rolled = after ? (ev.rolls || []).map((id) => (hero.log || []).find((x) => x.id === id)).filter(Boolean) : [];
    if (after) {
        const types = [...new Set(rolled.filter((x) => x.kind === 'dmg').map((x) => { var _a; return (_a = x.tags) === null || _a === void 0 ? void 0 : _a[0]; }).filter(Boolean))];
        if (ev.t === 'my-dmg')
            ctx.type = types.length ? types : ctx.type;
        else {
            ctx.type = [];
            ctx.has = new Set(['heal']);
        }
    }
    const foe = ev.foe !== undefined && (ev.foe === OTHER || foesOf(base.st).some((x) => x.id === ev.foe)) ? ev.foe : undefined;
    if (foe)
        Object.assign(ctx, foeCtx(base.st, foe));
    const nameOf = (id) => { var _a, _b, _c; return ((_a = rules.spells.get(id)) === null || _a === void 0 ? void 0 : _a.n) || ((_c = (_b = rules.acts.get(id)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.n) || id; };
    const trig = triggersOf(ev, ctx.atk);
    if (ev.t === 'fail-save' && ev.roll !== undefined && ((_b = (hero.log || []).find((x) => x.id === ev.roll)) === null || _b === void 0 ? void 0 : _b.kind) === 'conc')
        trig.add('fail-conc');
    const evRoll = ev.roll !== undefined ? (hero.log || []).find((x) => x.id === ev.roll) : undefined;
    if ((evRoll === null || evRoll === void 0 ? void 0 : evRoll.kind) === 'save' && !row && !castRec && D.ABILITIES.includes(evRoll.of))
        ctx.ab = evRoll.of;
    if (['check', 'skill', 'init'].includes(evRoll === null || evRoll === void 0 ? void 0 : evRoll.kind) && !row && !castRec) {
        ctx.ab = evRoll.kind === 'init' ? 'dex' : (_e = (_c = evRoll.ab) !== null && _c !== void 0 ? _c : (_d = (D.SKILLS)[evRoll.of]) === null || _d === void 0 ? void 0 : _d.ab) !== null && _e !== void 0 ? _e : (D.ABILITIES.includes(evRoll.of) ? evRoll.of : ctx.ab);
        if (evRoll.kind === 'skill')
            ctx.skill = evRoll.of;
    }
    const sumRoll = !!(evRoll === null || evRoll === void 0 ? void 0 : evRoll.sum);
    const nat0 = ev.t === 'my-hit' && row ? hitNat(hero.log || [], row, ev.crit) : undefined;
    if (sumRoll)
        trig.add('other-roll');
    if (castRec && ev.t === 'cast') {
        if (castRec.dmg)
            trig.add('cast-dmg');
        if (castRec.save)
            trig.add('cast-save');
    }
    const free = (min, from = sh.slots) => from.filter((s) => s.lvl >= min && s.left > 0).map((s) => s.lvl);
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
        const raw = ((_f = rules.acts.get(view.id)) === null || _f === void 0 ? void 0 : _f.a) || view;
        if (!whenFits(raw, trig))
            continue;
        if (sumRoll && !anyRollOk(raw))
            continue;
        if (raw.kinds && evRoll && !kindFits(raw.kinds, evRoll))
            continue;
        if (raw.hook === 'reroll-fail' && raw.to !== undefined && evRoll && !(evRoll.nat < raw.to))
            continue;
        if (evRoll && dieGiven(raw, evRoll, hero.log || []))
            continue;
        if ((castRec || after) && raw.cost === 'auto')
            continue;
        if (ev.t === 'cast' && raw.alter)
            continue;
        if (view.ok === false)
            continue;
        const cond = raw.if ? sub.any(raw.if) : undefined;
        if (raw.if && typeof cond !== 'string')
            continue;
        const fit = fitIf(cond, ctx);
        if (!fit.ok)
            continue;
        seen.add(view.id);
        const o = { id: view.id, kind: 'act', n: raw.n || ((_g = view.src) === null || _g === void 0 ? void 0 : _g.n) || view.id, cost: raw.cost, can: true };
        const guess = guessed(raw, ev, ctx.atk);
        const face = raw.face !== undefined && ev.t === 'my-hit' ? (nat0 === undefined ? [`на к20 ${faceWords(raw.face)}`] : nat0 >= raw.face ? [] : null) : [];
        if (!face)
            continue;
        const asks = guess && !fit.ask.some((x) => x.startsWith(guess.split(':')[0] + ':')) ? [...fit.ask, guess] : fit.ask;
        if (asks.length || face.length)
            o.ask = [...condsText(asks, nameOf), ...face];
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
        if (((_h = raw.eff) === null || _h === void 0 ? void 0 : _h.foe) && foe)
            opts.foe = foe;
        if ((AFTER_ROLL.has(raw.hook) || raw.ride) && ev.roll)
            opts.roll = ev.roll;
        if (raw.hook === 'divination-slot' && castRec)
            opts.lvl = Math.max(castRec.lvl, (_j = ev.slot) !== null && _j !== void 0 ? _j : 0);
        if (ev.t === 'cast' && castRec && byCastSlot(raw))
            opts.slot = Math.max(castRec.lvl, (_k = ev.slot) !== null && _k !== void 0 ? _k : 0);
        if (castRec && ev.t === 'cast' && (raw.pay || []).some((p) => p.lvl)) {
            if (!ev.slot || !castRec.lvl)
                continue;
            opts.lvl = ev.slot;
        }
        if (after)
            Object.assign(opts, afterOpts(raw, ev, rolled, castRec === null || castRec === void 0 ? void 0 : castRec.lvl));
        if (ev.t === 'damage' && ev.type && (view.dmg || []).some((d) => Array.isArray(d.t) && d.t.includes(ev.type)))
            opts.type = ev.type;
        sayDice(o, raw, opts, sh);
        const paySlot = (raw.pay || []).find((p) => p.slot !== undefined);
        if (paySlot) {
            const sl = free(paySlot.slot === 'any' ? 1 : paySlot.slot, paySlot.own ? sh.slots : sh.slotsPay);
            o.slots = sl;
            if (sl.length)
                opts.slot = sl[0];
        }
        if (raw.cost === 'auto') {
            o.auto = true;
        }
        else if (after && opts.dice && !opts.dice.length) {
            o.can = false;
            o.no = { code: 'nothing', n: 'Все кости лечения выпали не ниже среднего: перебрасывать нечего' };
        }
        else if (paySlot && !((_l = o.slots) === null || _l === void 0 ? void 0 : _l.length)) {
            o.can = false;
            const back = slotsBack(sh, paySlot.slot === 'any' ? 1 : paySlot.slot, paySlot.own);
            o.no = { code: 'no-slot', n: `Ячейки кончились. ${BACK_WORDS[back]}`, go: back === 'short' ? 'rest.short' : 'rest.long' };
        }
        else {
            judge(o, dry((c) => { c.viaReroll = raw.hook === 'reroll-fail'; c.inDmg = raw.less !== undefined || raw.hook === 'soak-dmg'; c.moment = true; return use(c, { t: 'use', act: view.id, opts }); }));
        }
        if (raw.hook === 'drake-strike' && opts.type && o.dmg)
            o.dmg = o.dmg.map((d) => ({ ...d, t: opts.type }));
        if (((_m = o.need) === null || _m === void 0 ? void 0 : _m.field) === 'alt' && ev.t === 'my-hit') {
            opts.alt = true;
            o.pay = (_o = o.need.words) === null || _o === void 0 ? void 0 : _o.true;
            delete o.need;
            judge(o, dry((c) => { c.moment = true; return use(c, { t: 'use', act: view.id, opts }); }));
        }
        const optsOut = Object.keys(opts).length ? { opts } : {};
        o.cmd = ev.t === 'my-hit' || ev.t === 'miss' ? { act: view.id, ...optsOut } : { t: 'use', act: view.id, ...optsOut };
        if (raw.less !== undefined && !lessAlone(raw, view))
            o.cmd = { t: 'hp.damage', ...(ev.n !== undefined ? { n: ev.n } : {}), ...(ev.type ? { type: ev.type } : {}), dodge: true, by: view.id, ...optsOut };
        list.push(o);
    }
    const spendRolls = sumRoll ? [] : ev.roll !== undefined ? [(hero.log || []).find((x) => x.id === ev.roll)].filter(Boolean) : ev.t === 'my-dmg' ? rolled : [];
    for (const { a, rec } of spendRolls.length ? spendable(rules, base.st) : []) {
        const e = spendRolls.find((x) => spendMods(rec.eff, x, sh).length);
        if (!e)
            continue;
        const mods = spendMods(rec.eff, e, sh);
        const n = spendName(a, rec, rules);
        const o = { id: a.id, kind: 'spend', n, cost: 'free', can: true, roll: mods.map((m) => String(m.v)).join(' + '), note: rec.eff.once ? 'прибавится к этому броску, эффект уйдёт' : 'прибавится к этому броску' };
        o.cmd = { t: 'eff.spend', id: a.id, roll: e.id };
        judge(o, dry((c) => effSpend(c, o.cmd)));
        list.push(o);
    }
    if ((evRoll === null || evRoll === void 0 ? void 0 : evRoll.back) && (ev.t === 'miss' || ev.t === 'fail-check')) {
        const n = nameOf(evRoll.back[0].by);
        const what = evRoll.back[0].res === evRoll.back[0].by ? 'использование' : 'кость';
        list.push({ id: 'die-back', kind: 'back', n: `Не помогло: вернуть ${what}`, cost: 'free', can: true, ...(ev.t === 'miss' ? { auto: true } : {}), note: `«${n}»: ${what} тратится, только если бросок удался`, cmd: { t: 'die.back', roll: evRoll.id } });
    }
    const blowOffers = (rec, s) => {
        var _a;
        return (((_a = rec.eff) === null || _a === void 0 ? void 0 : _a.pick) || [null]).map((w) => {
            var _a;
            const pay = payWith(sh, rules, rec);
            const { t: _t, spell: _s, ...how } = (pay.cmd || {});
            const o = { id: w ? `${s.id}:${w.id}` : s.id, kind: 'spell', n: w && w !== rec.eff.pick[0] ? `${rec.n}: ${w.n.toLowerCase()}` : rec.n, cost: (_a = s.time) !== null && _a !== void 0 ? _a : rec.time, can: true, ...(rec.note ? { note: rec.note } : {}) };
            const cmd = { spell: s.id, ...how, ...(w ? { opts: { way: w.id } } : {}) };
            if (pay.slots)
                o.slots = pay.slots;
            judge(o, dry((c) => {
                c.moment = true;
                cast(c, { t: 'cast', ...cmd });
                const act = c.sheet().acts.find((a) => { var _a; const raw = (_a = rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a; return a.from === s.id && (raw === null || raw === void 0 ? void 0 : raw.next) && whenFits(raw, trig); });
                if (act === null || act === void 0 ? void 0 : act.dmg)
                    o.dmg = act.dmg;
                if (act === null || act === void 0 ? void 0 : act.save)
                    o.save = act.save;
            }));
            o.cmd = cmd;
            return o;
        });
    };
    const spellSeen = new Set();
    for (const s of castRec || after || sumRoll ? [] : sh.spells) {
        if (spellSeen.has(s.id))
            continue;
        const rec = rules.spells.get(s.id);
        if (!rec || !whenFits(rec, trig))
            continue;
        spellSeen.add(s.id);
        if (ev.t === 'my-hit' || (ev.t === 'miss' && onBlow(rec))) {
            if (!fitIf(rec.if, ctx).ok)
                continue;
            list.push(...blowOffers(rec, s));
            continue;
        }
        const o = { id: s.id, kind: 'spell', n: rec.n, cost: (_p = s.time) !== null && _p !== void 0 ? _p : rec.time, can: true };
        const srow = spellRow(sh, s.id, s.cls);
        if (srow === null || srow === void 0 ? void 0 : srow.dmg)
            o.dmg = [{ d: srow.dmg, t: srow.t }];
        if (rec.save)
            o.save = { ab: rec.save.ab, dc: s.dc };
        if (rec.note)
            o.note = rec.note;
        const guess = guessed(rec, ev, ctx.atk);
        if (guess)
            o.ask = condsText([guess], nameOf);
        const cmd = { t: 'cast', spell: s.id };
        const pay = payWith(sh, rules, rec);
        if (pay.slots)
            o.slots = pay.slots;
        Object.assign(cmd, pay.cmd);
        const fix = ev.roll !== undefined && fixOf(rules, o);
        if (fix && (evRoll === null || evRoll === void 0 ? void 0 : evRoll.sum))
            continue;
        if (fix)
            cmd.opts = { ...cmd.opts, roll: ev.roll };
        judge(o, dry((c) => { c.inDmg = rec.less !== undefined; c.viaReroll = (fix === null || fix === void 0 ? void 0 : fix.hook) === 'reroll-fail'; return cast(c, cmd); }));
        o.cmd = (fix === null || fix === void 0 ? void 0 : fix.hook) === 'reroll-fail' ? { t: 'reroll', roll: ev.roll, via: s.id, ...(Object.keys(pay.cmd || {}).length ? { cast: pay.cmd } : {}) } : cmd;
        if (rec.less !== undefined) {
            if (rec.roll)
                o.roll = diceText(toDice(sub(rec.roll), base.vars({ cls: s.cls }, { slot: pay.lvl })));
            o.cmd = { t: 'hp.damage', ...(ev.n !== undefined ? { n: ev.n } : {}), ...(ev.type ? { type: ev.type } : {}), dodge: true, by: s.id };
        }
        list.push(o);
    }
    const oneUsed = ev.t === 'my-hit' ? [...((evRoll === null || evRoll === void 0 ? void 0 : evRoll.one) || []), ...(hero.state.ride && row && hero.state.ride.with === (row.uid || row.with) ? [hero.state.ride.by] : [])].map((id) => { var _a, _b; return (_b = (_a = rules.acts.get(id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.hitOne; }) : [];
    for (let i = list.length - 1; i >= 0 && oneUsed.length; i--) {
        const one = (_r = (_q = rules.acts.get(list[i].id)) === null || _q === void 0 ? void 0 : _q.a) === null || _r === void 0 ? void 0 : _r.hitOne;
        if (one && oneUsed.includes(one))
            list.splice(i, 1);
    }
    for (let i = list.length - 1; i >= 0; i--) {
        const by = (_v = (_u = rules.acts.get(list[i].id)) === null || _u === void 0 ? void 0 : _u.a) === null || _v === void 0 ? void 0 : _v.needs;
        if (by && !list.some((x) => x.id === by && x.can))
            list.splice(i, 1);
    }
    if (ev.t === 'attack' && (evRoll === null || evRoll === void 0 ? void 0 : evRoll.kind) === 'attack') {
        for (let i = list.length - 1; i >= 0; i--) {
            const raw = list[i].kind === 'act' ? (_w = rules.acts.get(list[i].id)) === null || _w === void 0 ? void 0 : _w.a : undefined;
            if ((raw === null || raw === void 0 ? void 0 : raw.save) && !raw.ride && !raw.hook && [].concat(raw.when).join() === 'attack')
                list.splice(i, 1);
        }
    }
    if ((evRoll === null || evRoll === void 0 ? void 0 : evRoll.kind) === 'attack' && evRoll.fumble && (ev.t === 'attack' || ev.t === 'miss')) {
        for (let i = list.length - 1; i >= 0; i--) {
            const o = list[i];
            const raw = o.kind === 'act' ? (_x = rules.acts.get(o.id)) === null || _x === void 0 ? void 0 : _x.a : undefined;
            const adds = o.kind === 'spend' || (raw === null || raw === void 0 ? void 0 : raw.hook) === 'add-to-roll' || (ev.t === 'attack' && (raw === null || raw === void 0 ? void 0 : raw.hook) !== 'lucky');
            if (adds && !o.auto)
                list.splice(i, 1);
        }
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
    'enemy-leaves', 'enter-reach', 'near-enter', 'start-turn-near', 'end-turn-near', 'near-death', 'kill', 'fall', 'pushed', 'ally-pushed',
    'save', 'charm-try', 'magic-missile', 'ally-save', 'ally-fail', 'check-or-save', 'foe-attacks', 'echo-gone', 'enter-flame', 'i-spoke', 'move'];
export function moments(hero, rulesIn) {
    var _a, _b, _c, _d, _e;
    const rules = rulesOf(rulesIn, hero);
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
    const list = AROUND.filter((t) => by.has(t)).map((t) => ({ t, n: triggerText(t).replace(/\s*\(.*\)$/, ''), names: [...(by.get(t) || [])] }));
    const zones = (((_e = hero.state) === null || _e === void 0 ? void 0 : _e.act) || []).filter((a) => { var _a; return a.src === 'spell' && ((_a = rules.spells.get(a.id)) === null || _a === void 0 ? void 0 : _a.zone); }).map((a) => rules.spells.get(a.id));
    if (zones.length)
        list.push({ t: 'zone', n: [...new Set(zones.map((s) => zoneWhen(s).it))].join('; '), names: zones.map((s) => s.n), zone: zones.map((s) => s.id) });
    return list;
}
export const zoneWhen = (rec) => (rec.zoneAt === 'end'
    ? { it: 'существо оказалось в вашей области или закончило в ней ход', who: 'оказался в области или закончил в ней ход' }
    : { it: 'существо вошло в вашу область или начало в ней ход', who: 'вошёл в область или начал в ней ход' });
function afterOpts(raw, ev, rolled, own) {
    const o = { rolls: rolled.map((x) => x.id) };
    if (ev.spell)
        o.spell = ev.spell;
    if (ev.slot || own)
        o.lvl = ev.slot || own;
    if ((raw.alter || []).some((a) => a.k === 'heal.reroll')) {
        const e = rolled.find((x) => x.kind === 'heal');
        if (e) {
            o.roll = e.id;
            o.dice = lowDice(e);
        }
    }
    return o;
}
function sayDice(o, raw, opts, sh) {
    var _a;
    const p = (raw.pay || []).find((x) => x.hd === 'n' || x.n === 'n' || x.charges === 'n');
    if (!p)
        return;
    const n = p.lvl ? opts.lvl : opts.n;
    const way = (_a = opts.hd) !== null && _a !== void 0 ? _a : [...hdWays(sh.hd, n || 1).keys()][0];
    const die = typeof way === 'number' ? way : Math.max(0, ...Object.keys(sh.hd || {}).map(Number));
    const say = (d) => {
        const t = String(d);
        if (!/\(n\)d/.test(t))
            return d;
        if (n && typeof way === 'string')
            return t.replace('(n)d(die)', way.replaceAll('+', ' + '));
        const s = t.replace('(die)', String(die)).replace('(n)d', `${n || 1}d`);
        return n ? s : s.replace(/^1d(\d+)/, '1d$1 за каждую');
    };
    if (o.dmg)
        o.dmg = o.dmg.map((d) => ({ ...d, d: say(d.d) }));
    if (o.heal)
        o.heal = say(o.heal);
}
export function triggerText(t) {
    return D.TRIGGERS[t] || t;
}
function castCtx(rec, sh, ev) {
    var _a;
    const entry = ownersOf(sh, rec.id).find((x) => x.cls === ev.cls) || sh.spells.find((x) => x.id === rec.id);
    const types = (rec.dmg || []).flatMap((d) => [].concat(d.t)).filter((t) => typeof t === 'string' && D.DAMAGE[(t)]);
    return {
        full: true, spell: true, spellId: rec.id, cls: entry === null || entry === void 0 ? void 0 : entry.cls, lvl: (_a = ev.slot) !== null && _a !== void 0 ? _a : rec.lvl, school: rec.school, has: spellHas(rec), time: rec.time, ...(ev.via === 'res' || (ev.via === 'free' && rec.lvl > 0) ? { gratis: true } : {}), ...(rec.lvl > 0 && bySlot(ev.via, entry) ? { slotted: true } : {}),
        type: ev.type ? [ev.type] : types, atk: new Set(rec.atk ? ['spell', rec.atk.startsWith('melee') ? 'melee' : 'ranged'] : []), weapon: new Set(),
    };
}
export function allyOffersOf(hero, ally, rulesIn) {
    return allyOffers(hero, ally, rulesOf(rulesIn, hero), cast, use);
}
export function hitPlan(hero, q, rulesIn) {
    var _a, _b, _c, _d;
    const rules = rulesOf(rulesIn, hero);
    const base = new Ctx(hero, rules, { src: () => 0 });
    const sh = base.sheet();
    const row = attackRow(sh, base.st, q.with, q.cls);
    if (!row)
        return null;
    const dmg = [];
    if (row.dmg)
        dmg.push({ d: String(row.dmg), t: Array.isArray(row.t) ? row.t[0] : row.t });
    for (const x of row.extra || [])
        dmg.push({ d: x.d, t: x.t || (Array.isArray(row.t) ? row.t[0] : row.t), n: x.n || ((_a = rules.spells.get(x.from)) === null || _a === void 0 ? void 0 : _a.n) || ((_c = (_b = rules.acts.get(x.from)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.n) });
    const foe = q.foe !== undefined && (q.foe === OTHER || foesOf(base.st).some((x) => x.id === q.foe)) ? q.foe : undefined;
    const o = offers(hero, { t: 'my-hit', with: q.with, cls: row.cls, ...(foe ? { foe } : {}) }, rules);
    for (const x of o.list)
        if (x.auto && x.can && !x.ask && x.dmg)
            for (const d of x.dmg)
                dmg.push({ d: d.d, t: d.t, n: x.n });
    const why = [];
    const out = { hit: row.hit, dmg, plus: (o.plus || []).map((p) => ({ n: p.n, v: p.v })), adv: 0, why };
    if (foe) {
        const ctx = { ...rowCtx(row), ...foeCtx(base.st, foe) };
        const range = row.range;
        const advKeys = ['adv.d20', 'adv.attack', ...(range ? [`adv.attack-${range}`] : [])];
        const fa = foeAdv(base.st, foe, row, rules, sh);
        const a = [...fa.adv];
        why.push(...fa.why);
        for (const h of foeMods(sh, advKeys, ctx)) {
            a.push(1);
            why.push(`${h.src.n || nameOfSrc(rules, h.src.id)}: преимущество`);
        }
        for (const h of foeMods(sh, advKeys.map((k) => k.replace('adv.', 'dis.')), ctx)) {
            a.push(-1);
            why.push(`${h.src.n || nameOfSrc(rules, h.src.id)}: помеха`);
        }
        out.adv = a.some((x) => x > 0) && !a.some((x) => x < 0) ? 1 : a.some((x) => x < 0) && !a.some((x) => x > 0) ? -1 : 0;
        if (fa.critNear)
            out.critNear = true;
        for (const view of sh.acts) {
            const raw = (_d = rules.acts.get(view.id)) === null || _d === void 0 ? void 0 : _d.a;
            if (!(raw === null || raw === void 0 ? void 0 : raw.crit) || view.ok === false || !whenFits(raw, new Set(['my-hit'])))
                continue;
            const cond = raw.if ? base.subst().any(raw.if) : undefined;
            const fit = fitIf(typeof cond === 'string' ? cond : undefined, ctx);
            if (fit.ok && !fit.ask.length)
                out.autoCrit = raw.n || view.id;
        }
    }
    return out;
}
export function markGain(hero, q, rulesIn) {
    const rules = rulesOf(rulesIn, hero), rec = rules.spells.get(q.with);
    const own = attackRow(new Ctx(hero, rules, { src: () => 0 }).sheet(), hero.state || {}, q.with);
    const event = rec && (own === null || own === void 0 ? void 0 : own.kind) === 'spell' && !rec.atk ? { t: 'my-dmg', spell: q.with, rolls: [] } : null;
    const none = { dmg: [], plus: [], adv: 0, autoCrit: '', critNear: false };
    const on = event ? none : hitPlan(hero, q, rulesIn), off = event ? none : hitPlan(hero, { ...q, foe: OTHER }, rulesIn);
    if (!on || !off)
        return null;
    const byHand = (foe) => offers(hero, (event ? { ...event, foe } : { t: 'my-hit', with: q.with, foe }), rulesIn).list
        .filter((x) => x.can && !x.auto && x.dmg).flatMap((x) => (x.dmg || []).map((d) => ({ d: d.d, n: x.n })));
    const mine = [...on.dmg, ...byHand(q.foe)], rest = [...off.dmg, ...byHand(OTHER)].map((x) => `${x.n}|${x.d}`);
    const dice = mine.filter((x) => !rest.includes(`${x.n}|${x.d}`)).map((x) => String(x.d));
    const sum = (l) => l.reduce((n, x) => n + x.v, 0);
    const out = { dice, plus: sum(on.plus) - sum(off.plus), adv: on.adv > off.adv, crit: (!!on.autoCrit && !off.autoCrit) || (!!on.critNear && !off.critNear) };
    return dice.length || out.plus || out.adv || out.crit ? out : null;
}
export function nameOfSrc(rules, id) {
    var _a, _b, _c, _d, _e, _f;
    return ((_a = rules.spells.get(id)) === null || _a === void 0 ? void 0 : _a.n) || ((_c = (_b = rules.acts.get(id)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.n) || ((_f = (_e = (_d = rules.items) === null || _d === void 0 ? void 0 : _d.get) === null || _e === void 0 ? void 0 : _e.call(_d, id)) === null || _f === void 0 ? void 0 : _f.n) || id;
}
export function selfCare(hero, kind, rulesIn) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o;
    const rules = rulesOf(rulesIn, hero);
    const base = new Ctx(hero, rules, { src: () => 0 });
    const sh = base.sheet();
    const field = kind === 'heal' ? 'heal' : 'thp';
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
    const ok = (r) => !r || (r.code === 'need' && !!r.need && (r.need.from === undefined || r.need.from.length > 0));
    const fits = (rec) => { var _a; return !!rec && !!rec[field] && !rec.summon && !rec.form && !rec.zone && !rec.when && ((_a = rec.tgt) === null || _a === void 0 ? void 0 : _a.self) !== false; };
    const sub = base.subst();
    const diceAt = (f, owner, more) => {
        try {
            return diceText(toDice(sub(f), base.vars(owner, more)));
        }
        catch (_a) {
            return f;
        }
    };
    const list = [];
    const seen = new Set();
    for (const s of sh.spells) {
        if (seen.has(s.id))
            continue;
        const rec = rules.spells.get(s.id);
        if (!fits(rec))
            continue;
        seen.add(s.id);
        const cmd = { t: 'cast', spell: rec.id, opts: { self: true } };
        const o = { id: rec.id, kind: 'spell', n: rec.n, cost: (_a = s.time) !== null && _a !== void 0 ? _a : rec.time, can: true };
        const owner = spellOwner(s);
        const pay = payWith(sh, rules, rec);
        const sl = (pay.slots || []).filter((lvl) => ok(dry((c) => cast(c, { ...cmd, slot: lvl }))));
        if (sl.length) {
            o.slots = sl;
            cmd.slot = sl[0];
        }
        else if (pay.slots || !ok(dry((c) => cast(c, Object.assign(cmd, pay.cmd)))))
            continue;
        const hctx = { spell: true, spellId: rec.id, cls: s.cls, lvl: rec.lvl, school: rec.school, has: new Set(['heal']) };
        const more = kind !== 'heal' ? [] : sh.changes.get('heal.spell', hctx, sh.hpOk);
        const dice = more.filter((x) => { var _a; return DICE_V.test(String((_a = x.v) !== null && _a !== void 0 ? _a : '')); }).map((x) => ` + ${x.v}`).join('');
        const plus = (slot) => (more.filter((x) => { var _a; return !DICE_V.test(String((_a = x.v) !== null && _a !== void 0 ? _a : '')); })
            .reduce((a, x) => a + (x.v === undefined ? 1 : Number(base.num(x.v, owner, { slot })) || 0), 0));
        const at = (slot) => {
            const t = diceAt(dice ? rec[field] + dice : rec[field], owner, { slot });
            const p = plus(slot);
            if (!p)
                return t;
            const m = /^(.*\S)\s*\+\s*(\d+)$/.exec(t);
            return m ? `${m[1]} + ${Number(m[2]) + p}` : `${t} + ${p}`;
        };
        (o)[field] = at((_b = cmd.slot) !== null && _b !== void 0 ? _b : pay.lvl);
        if (o.slots && o.slots.length > 1)
            (o).byLvl = Object.fromEntries(o.slots.map((l) => [l, at(l)]));
        o.cmd = cmd;
        list.push(o);
    }
    const bag = ((_c = hero.bag) === null || _c === void 0 ? void 0 : _c.items) || [];
    for (const view of sh.acts) {
        if (seen.has(view.id) || view.ok === false)
            continue;
        const raw = ((_d = rules.acts.get(view.id)) === null || _d === void 0 ? void 0 : _d.a) || view;
        if (raw.cost === 'auto' || raw.when)
            continue;
        const it = view.item ? bag.find((x) => x.uid === view.item) : null;
        const spellId = (_e = raw.spell) !== null && _e !== void 0 ? _e : (raw.scroll !== undefined || raw.store ? it === null || it === void 0 ? void 0 : it.sp : undefined);
        const rec = spellId ? rules.spells.get(spellId) : null;
        const fromSpell = !view[field] && !raw[field] && fits(rec);
        const how = (_g = (_f = view[field]) !== null && _f !== void 0 ? _f : raw[field]) !== null && _g !== void 0 ? _g : (fromSpell ? diceAt(rec[field], {}, { slot: (_h = view.slot) !== null && _h !== void 0 ? _h : rec.lvl }) : undefined);
        if (!how)
            continue;
        if (!raw[field] && ((_j = raw.tgt) === null || _j === void 0 ? void 0 : _j.self) === false)
            continue;
        seen.add(view.id);
        const cmd = { t: 'use', act: view.id, opts: { self: true } };
        if (!ok(dry((c) => use(c, cmd))))
            continue;
        const itemN = view.item ? (_k = view.src) === null || _k === void 0 ? void 0 : _k.n : undefined;
        const n = rec && (raw.scroll !== undefined || raw.store) ? `${raw.scroll !== undefined ? 'Свиток' : itemN}: ${rec.n}`
            : rec && itemN ? `${rec.n} (${itemN})` : itemN || raw.n || view.n || ((_l = view.src) === null || _l === void 0 ? void 0 : _l.n) || view.id;
        const o = { id: view.id, kind: 'act', n, cost: raw.cost, can: true, cmd, [field]: String(how) };
        if (view.item) {
            o.item = view.item;
            if (raw.n && (!rec || raw.scroll !== undefined))
                o.word = raw.n;
            const n = Number((_m = it === null || it === void 0 ? void 0 : it.n) !== null && _m !== void 0 ? _m : 1);
            if (n > 1)
                o.qty = n;
        }
        if (view.res && ((_o = sh.res) === null || _o === void 0 ? void 0 : _o[view.res]))
            o.left = { n: sh.res[view.res].left, max: sh.res[view.res].max };
        list.push(o);
    }
    return list;
}
export function foeSaid(hero, rules, row, foe) {
    if (!foe || !row || !foesOf(hero.state).some((x) => x.id === foe))
        return [];
    return foeSides(new Ctx(structuredClone(hero), rules, { src: () => 0 }), row, foe).advBy;
}
