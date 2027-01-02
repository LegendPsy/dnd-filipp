// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/derive.js
import { ammoRow } from './ammo.js';
import * as D from '../format/dict.js';
import { evaluate, toDice, average, FormulaError } from '../format/formula.js';
import { makeRules, Report, rowsOf } from '../format/check.js';
import { walkHero, spellSlots, castOf, bookOf, tomesOf, alwaysPrepared, classAdds, raceLangs } from '../format/hero.js';
import { isDiceF } from './rolls.js';
import { itemName } from './item-name.js';
import { stopsTaken, tableOf, works } from '../format/allow.js';
import { onSelf, otherRec, ownEff } from './onme.js';
import { lateOf, chargeOf, chargeSay, strikeSay, strikeParts, nowAct } from './strike.js';
import { bodyOf, castBody, bodySpell, bodyAct, bodyFeat, bodyMods, bodyShows, hpIn, lookOf } from './forms.js';
import { NO_MOVE, poolLeft, poolOf } from './being.js';
import { STORED, idleAct } from './artificer.js';
import { actRec } from './ctx.js';
import { offIdle, typeBy } from './item-off.js';
import { usesOf } from './ready.js';
import { giftRec } from './gifts.js';
import { HOLD, freeOfMagic, slows } from './freed.js';
import { inFlow, paidBy } from './flow.js';
import { asHitOf } from './when.js';
import { bestCast, bestFirst } from './whose.js';
import { slotOwn } from './ritual.js';
import { gmLens, bookScores, GM_SRC } from './gm.js';
import { gmTook } from '../format/gm.js';
import { ModBag, chargesOf, toEntries, toEntry, splitIf, makeSubst, valueOf, parseToken, fitsRoll, kindsOf, sumRes } from './mods.js';
import { basicAct } from '../format/basic.js';
import { grabSave } from './grab.js';
const IN_NUMS = /^(prof|exp|ab\.|lang\.|skill\.(prof|exp)|tool\.(prof|exp)|save\.prof|monk\.weapon|atk\.magic|say\.)/;
function pressed(f) {
    const acts = f.acts || [], btn = acts.find((a) => a.cost !== 'auto');
    if (!acts.length)
        return {};
    const named = acts.some((a) => !a.n || String(a.n).startsWith(f.n));
    return { ...(btn ? { press: btn.id } : {}), ...(!named && (f.mods || []).some((m) => !IN_NUMS.test(m.k)) ? { half: true } : {}) };
}
export const abMod = (score) => Math.floor((score - 10) / 2);
export const PACT_RES = 'pact-slots';
export const tierOf = (lvl) => D.CANTRIP_TIERS.filter((t) => lvl >= t).length;
export function inspReroll(h, rules) {
    var _a, _b;
    return !!((_b = (_a = h.house) === null || _a === void 0 ? void 0 : _a.rules) === null || _b === void 0 ? void 0 : _b.insp_any) || rules.play.insp === 'reroll';
}
const SIZES = Object.keys(D.SIZES);
const BODY_SRC = new Set(['item', 'spell', 'act', 'cond', 'over']);
const bodyOwn = (kind, k) => /^sense\./.test(k) || (kind === 'race' && /^(speed|ac|unarmed|carry|breathe|hover)\b/.test(k));
function avgOf(f, vars) {
    try {
        return average(f, vars);
    }
    catch (_a) {
        return 0;
    }
}
export const hdAvg = (hd) => hd / 2 + 1;
const STORM = { blunt: 'snd', pierce: 'elec', slash: 'elec' };
const WEAPON_LOCAL = /^(atk|dmg|crit)\./;
const PLUS_DICE_K = /^(atk|save|check|skill|init)(\.|$)/;
export function diceText(r) {
    const parts = [];
    for (const q of r.dice) {
        if (!q.n)
            continue;
        const s = `${Math.abs(q.n)}d${q.d}`;
        parts.push(parts.length ? (q.n < 0 ? `- ${s}` : `+ ${s}`) : q.n < 0 ? `-${s}` : s);
    }
    if (r.k || !parts.length)
        parts.push(parts.length ? (r.k < 0 ? `- ${-r.k}` : `+ ${r.k}`) : String(r.k));
    return parts.join(' ');
}
export function attunedCount(hero, rules) {
    var _a, _b;
    const items = (((_a = hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((x) => x.att).length;
    const infused = (((_b = hero.state) === null || _b === void 0 ? void 0 : _b.act) || []).filter((a) => { var _a, _b, _c, _d, _e, _f; return a.src === 'act' && ((_a = a.opts) === null || _a === void 0 ? void 0 : _a.self) === true && ((_f = (_e = (_d = (_c = (_b = rules.acts) === null || _b === void 0 ? void 0 : _b.get) === null || _c === void 0 ? void 0 : _c.call(_b, a.id)) === null || _d === void 0 ? void 0 : _d.a) === null || _e === void 0 ? void 0 : _e.eff) === null || _f === void 0 ? void 0 : _f.att); }).length;
    return items + infused;
}
const MODEL_WEAPON = 'arcane-armor/weapon';
const kinFits = (a, it) => (a.hook === 'kin' ? !it.kin : !a.kin || a.kin === it.kin);
export function derive(hero, rulesIn, opt = {}) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1, _2, _3, _4, _5, _6, _7, _8, _9, _10, _11, _12, _13, _14, _15, _16, _17, _18, _19, _20, _21, _22, _23, _24, _25, _26, _27, _28, _29, _30, _31, _32, _33, _34, _35, _36, _37, _38, _39, _40, _41, _42, _43, _44, _45, _46, _47, _48, _49, _50, _51, _52, _53, _54, _55, _56, _57, _58, _59, _60, _61, _62, _63, _64, _65, _66, _67, _68, _69, _70, _71, _72, _73, _74, _75, _76, _77, _78, _79, _80, _81, _82, _83, _84, _85, _86, _87, _88, _89, _90, _91, _92, _93, _94, _95, _96, _97, _98, _99, _100, _101, _102, _103, _104, _105, _106, _107, _108, _109, _110, _111, _112, _113, _114, _115, _116, _117, _118, _119, _120, _121, _122, _123, _124, _125, _126, _127, _128, _129, _130, _131, _132, _133, _134, _135, _136, _137, _138, _139, _140, _141, _142, _143, _144, _145, _146, _147, _148, _149, _150, _151, _152, _153, _154, _155, _156, _157, _158, _159, _160, _161, _162, _163, _164, _165, _166, _167, _168, _169, _170, _171, _172, _173, _174, _175, _176;
    const rules = tableOf((rulesIn === null || rulesIn === void 0 ? void 0 : rulesIn.classes) instanceof Map ? rulesIn : makeRules(rulesIn), hero);
    const report = new Report();
    const w = walkHero(hero, rules, report);
    const problems = [...report.errs];
    const st = hero.state || {};
    const b = hero.build || {};
    const lvl = Math.max(1, w.lvl);
    let pb = D.PROF_BONUS[Math.min(20, lvl) - 1];
    const firstCls = (_b = (_a = b.lv) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.cls;
    const race = rules.races.get(b.race);
    const sub = (_c = race === null || race === void 0 ? void 0 : race.subs) === null || _c === void 0 ? void 0 : _c.find((s) => s.id === b.sub);
    const bg = rules.backgrounds.get(b.bg);
    const { ref, sub: subst } = makeSubst(rules, w.picked);
    const allowed = (rec) => works(hero, rec);
    const itemRec = (it) => {
        var _a, _b, _c;
        const own = it.id !== undefined ? rules.items.get(it.id) : undefined;
        const base = it.base !== undefined ? rules.items.get(it.base) : undefined;
        const rec = own && (base === null || base === void 0 ? void 0 : base.charges) ? { ...own, ...(chargesOf(own) ? {} : { charges: base.charges }), acts: [...(own.acts || []), ...(base.acts || [])] } : own;
        return { rec, base, armor: (_a = rec === null || rec === void 0 ? void 0 : rec.armor) !== null && _a !== void 0 ? _a : base === null || base === void 0 ? void 0 : base.armor, weapon: (_b = rec === null || rec === void 0 ? void 0 : rec.weapon) !== null && _b !== void 0 ? _b : base === null || base === void 0 ? void 0 : base.weapon, cat: (_c = rec === null || rec === void 0 ? void 0 : rec.cat) !== null && _c !== void 0 ? _c : base === null || base === void 0 ? void 0 : base.cat };
    };
    const items = (((_d = hero.bag) === null || _d === void 0 ? void 0 : _d.items) || []).map((it) => ({ it, ...itemRec(it) }));
    const body0 = bodyOf(st, rules);
    const armorIt = body0 ? undefined : items.find((x) => x.it.eq === 'armor' && x.armor && x.armor.cat !== 'shield');
    const shieldIt = body0 ? undefined : items.find((x) => { var _a; return x.it.eq === 'shield' && ((_a = x.armor) === null || _a === void 0 ? void 0 : _a.cat) === 'shield'; });
    const inHand = (it) => { var _a; return (_a = it.eq) !== null && _a !== void 0 ? _a : (st.thrown === it.uid && it.away !== 'bag' ? it.away : undefined); };
    const heldWeapons = body0 && !body0.hold ? [] : items.filter((x) => x.weapon && ['main', 'off', 'both'].includes(inHand(x.it)));
    const wield = new Set(heldWeapons.flatMap((x) => [x.it.id, x.it.base].filter(Boolean)));
    if (!heldWeapons.length)
        wield.add('none');
    for (const x of heldWeapons)
        wield.add(x.weapon.range);
    if (heldWeapons.length || shieldIt)
        wield.add('guard');
    if (heldWeapons.some((x) => inHand(x.it) === 'both'))
        wield.add('two');
    else if (heldWeapons.length === 1)
        wield.add('one');
    if (heldWeapons.some((x) => inHand(x.it) === 'main' && x.weapon.range === 'melee') && heldWeapons.some((x) => inHand(x.it) === 'off' && x.weapon.range === 'melee'))
        wield.add('dual');
    const itemOn = (x) => {
        var _a;
        const r = x.rec;
        if (!r || !allowed(r))
            return false;
        if (body0 && !body0.gear && !r.inForm)
            return false;
        const eq = x.it.eq !== undefined;
        const held = ['main', 'off', 'both', 'shield'].includes(x.it.eq);
        if (((_a = r.magic) === null || _a === void 0 ? void 0 : _a.attune) && !x.it.att)
            return false;
        switch (r.when) {
            case 'carried': return true;
            case 'held': return held;
            case 'attuned': return !!x.it.att;
            default: return eq;
        }
    };
    const nearOf = (x) => { var _a; return (((_a = x.rec) === null || _a === void 0 ? void 0 : _a.near) && !itemOn(x) && itemOn({ ...x, it: { ...x.it, eq: 'main' } }) ? x.rec.near : undefined); };
    const freeOf = (x) => { var _a, _b; return (!itemOn(x) && ((_b = (_a = x.rec) === null || _a === void 0 ? void 0 : _a.magic) === null || _b === void 0 ? void 0 : _b.free) && itemOn({ ...x, it: { ...x.it, att: true } }) ? x.rec.magic.free : nearOf(x)); };
    const itemActs = (x) => {
        if (itemOn(x))
            return x.rec.acts || [];
        const some = freeOf(x);
        return some ? (x.rec.acts || []).filter((a) => some.includes(a.id)) : [];
    };
    const myActs = new Map();
    const scanActs = (list, owner) => {
        var _a;
        for (const a of list || []) {
            if (!(a === null || a === void 0 ? void 0 : a.id))
                continue;
            if (!myActs.has(a.id))
                myActs.set(a.id, { a, owner });
            scanActs((_a = a.eff) === null || _a === void 0 ? void 0 : _a.acts, owner);
        }
    };
    const owned = w.owned.filter((o) => (o.kind === 'option' ? !stopsTaken(hero, rules, o.f) : allowed(o.f)));
    const live = body0 && !body0.self ? [] : owned;
    const ownerOf = (o) => ({ kind: o.kind, id: o.f.id, cls: o.cls, n: o.f.n });
    const ownerLvl = (ow) => { var _a; return (ow.cls ? (_a = w.levels[ow.cls]) !== null && _a !== void 0 ? _a : 0 : lvl); };
    for (const o of owned) {
        scanActs(o.f.acts, ownerOf(o));
        scanActs(rowsOf(o.f.table), ownerOf(o));
    }
    for (const x of items)
        scanActs(itemActs(x), { kind: 'item', id: (_e = x.rec) === null || _e === void 0 ? void 0 : _e.id, uid: x.it.uid, n: itemName(rules, x.it) });
    for (const a of st.act || []) {
        if (a.src !== 'spell')
            continue;
        const sp = rules.spells.get(a.id);
        if ((_f = sp === null || sp === void 0 ? void 0 : sp.eff) === null || _f === void 0 ? void 0 : _f.acts)
            scanActs(sp.eff.acts, { kind: 'spell', id: sp.id, n: sp.n });
    }
    const selfEff = [];
    const castEff = [];
    const heldUid = (_h = (((_g = hero.bag) === null || _g === void 0 ? void 0 : _g.items) || []).find((x) => { var _a, _b; return (x.eq === 'main' || x.eq === 'both') && ((_b = rules.items.get((_a = x.id) !== null && _a !== void 0 ? _a : x.base)) === null || _b === void 0 ? void 0 : _b.weapon); })) === null || _h === void 0 ? void 0 : _h.uid;
    const extraOwn = (eff, a) => {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
        const type = (_b = (_a = a.opts) === null || _a === void 0 ? void 0 : _a.type) !== null && _b !== void 0 ? _b : ((eff === null || eff === void 0 ? void 0 : eff.pick) && ((_c = a.opts) === null || _c === void 0 ? void 0 : _c.way) in D.DAMAGE ? a.opts.way : undefined);
        return { ...(type ? { type } : {}), ...(((_d = a.opts) === null || _d === void 0 ? void 0 : _d.n) !== undefined || (eff === null || eff === void 0 ? void 0 : eff.tally) || a.gift ? { paid: (_f = (_e = a.opts) === null || _e === void 0 ? void 0 : _e.n) !== null && _f !== void 0 ? _f : 0 } : {}), ...((eff === null || eff === void 0 ? void 0 : eff.weapon) ? { onUid: ((_g = a.opts) === null || _g === void 0 ? void 0 : _g.part) ? MODEL_WEAPON : (_k = (_j = (_h = a.opts) === null || _h === void 0 ? void 0 : _h.uid) !== null && _j !== void 0 ? _j : heldUid) !== null && _k !== void 0 ? _k : '' } : {}) };
    };
    const actIds = new Set();
    const idle = [];
    for (const a of st.act || []) {
        if (idleAct(hero, rules, a) || offIdle(hero, rules, a)) {
            idle.push(a.id);
            continue;
        }
        actIds.add(a.id);
        if (a.src === 'other') {
            const sp = a.spell ? otherRec(rules.spells.get(a.spell)) : a.gift ? giftRec(a, rules) : undefined;
            if (sp === null || sp === void 0 ? void 0 : sp.eff)
                selfEff.push({ a, rec: sp, eff: sp.eff, owner: { kind: 'spell', id: sp.id, n: `${sp.n}${a.by ? ` (${a.by})` : ''}`, slot: (_j = a.slot) !== null && _j !== void 0 ? _j : sp.lvl, ...(((_k = a.opts) === null || _k === void 0 ? void 0 : _k.cls) ? { cls: a.opts.cls } : {}), ...extraOwn(sp.eff, a) } });
            continue;
        }
        if (a.src === 'spell') {
            const sp = rules.spells.get(a.id);
            if ((_l = sp === null || sp === void 0 ? void 0 : sp.eff) === null || _l === void 0 ? void 0 : _l.id)
                actIds.add(sp.eff.id);
            const eff = ownEff(sp);
            const owner = ({ kind: 'spell', id: sp === null || sp === void 0 ? void 0 : sp.id, n: sp === null || sp === void 0 ? void 0 : sp.n, slot: (_m = a.slot) !== null && _m !== void 0 ? _m : sp === null || sp === void 0 ? void 0 : sp.lvl, cls: (_o = a.opts) === null || _o === void 0 ? void 0 : _o.cls, ...extraOwn(eff, a) });
            const early = (eff === null || eff === void 0 ? void 0 : eff.from) === 'next-turn' && ((_p = st.turn) === null || _p === void 0 ? void 0 : _p.me) && ((_q = a.opts) === null || _q === void 0 ? void 0 : _q.r) === st.turn.round;
            if (eff && onSelf(sp, a)) {
                if (!early)
                    selfEff.push({ a, rec: sp, eff, owner });
            }
            else if (((_r = sp === null || sp === void 0 ? void 0 : sp.eff) === null || _r === void 0 ? void 0 : _r.acts) && !early)
                castEff.push({ a, eff: sp.eff, owner });
        }
        else {
            const basic = a.src === 'basic' ? basicAct(rules, a.id) : undefined;
            const found = basic ? { a: basic, owner: ({ kind: 'act', id: basic.id, n: basic.n }) } : myActs.get(a.id) || (() => {
                var _a, _b;
                const g = rules.acts.get(a.id);
                return g && (a.src === 'item' || g.owner.kind === 'spell') ? { a: g.a, owner: ({ kind: a.src === 'item' ? 'item' : 'spell', id: g.owner.id, n: (_b = (_a = (g.owner.kind === 'item' ? rules.items : rules.spells)) === null || _a === void 0 ? void 0 : _a.get(g.owner.id)) === null || _b === void 0 ? void 0 : _b.n }) } : undefined;
            })();
            if (!found)
                continue;
            if ((_s = found.a.eff) === null || _s === void 0 ? void 0 : _s.id)
                actIds.add(found.a.eff.id);
            if (body0 && !body0.self && !basic && found.owner.kind !== 'item')
                continue;
            if (found.a.eff && onSelf(found.a, a))
                selfEff.push({ a, rec: found.a, eff: found.a.eff, owner: { ...found.owner, kind: found.owner.kind === 'item' ? 'item' : 'act', slot: a.slot, ...extraOwn(found.a.eff, a) } });
            else if ((_t = found.a.eff) === null || _t === void 0 ? void 0 : _t.acts)
                castEff.push({ a, eff: found.a.eff, owner: { ...found.owner, kind: 'act', slot: a.slot } });
        }
    }
    for (let i = selfEff.length - 1; i >= 0; i--)
        if (selfEff[i].eff.spend && !selfEff[i].a.go) {
            const [e] = selfEff.splice(i, 1);
            if (e.eff.acts)
                castEff.push({ a: e.a, eff: e.eff, owner: e.owner });
        }
    const freed = freeOfMagic(selfEff, items.filter(itemOn));
    if (freed) {
        for (const e of selfEff) {
            if (e.a.src !== 'other' || !e.a.spell)
                continue;
            const cut = (x) => ({ ...x, ...(x.cond ? { cond: x.cond.filter((c) => !HOLD.has(c)) } : {}), ...(x.mods ? { mods: x.mods.filter((m) => !slows(m)) } : {}) });
            e.eff = { ...cut(e.eff), ...(e.eff.pick ? { pick: e.eff.pick.map(cut) } : {}) };
        }
    }
    const conds = new Set();
    const addCond = (id) => {
        var _a;
        if (conds.has(id))
            return;
        conds.add(id);
        for (const x of ((_a = rules.conditions.get(id)) === null || _a === void 0 ? void 0 : _a.implies) || [])
            addCond(x);
    };
    for (const c of st.cond || [])
        addCond(c.id);
    for (const e of selfEff) {
        for (const c of ((_u = e.a.opts) === null || _u === void 0 ? void 0 : _u.bare) ? [] : e.eff.cond || [])
            addCond(c);
        const way = e.eff.pick && ((_v = e.a.opts) === null || _v === void 0 ? void 0 : _v.way) ? e.eff.pick.find((w) => w.id === e.a.opts.way) : undefined;
        for (const c of (way === null || way === void 0 ? void 0 : way.cond) || [])
            addCond(c);
    }
    const paused = [];
    for (const id of [...conds]) {
        const by = [...conds].some((o) => { var _a; return o !== id && (((_a = rules.conditions.get(o)) === null || _a === void 0 ? void 0 : _a.mods) || []).some((m) => m.k === `cimm.${id}` && !m.if); });
        if (by) {
            conds.delete(id);
            paused.push(id);
        }
    }
    const see = new Set((st.cond || []).filter((c) => !c.far).map((c) => c.id));
    const exh = Math.max(0, Math.min(6, st.exh || 0));
    const sctx = {
        armor: armorIt ? armorIt.armor.cat : 'none',
        shield: !!shieldIt,
        wield,
        form: body0 === null || body0 === void 0 ? void 0 : body0.kind,
        conc: !!st.conc,
        cond: conds,
        act: actIds,
        did: new Set(st.did || []),
        sum: new Set((st.sum || []).flatMap((s) => [s.id, s.via])),
        have: new Set(Object.entries(st.res || {}).filter(([, v]) => Number(v) < 0).map(([k]) => k)),
        spent: new Set(Object.entries(st.res || {}).filter(([, v]) => Number(v) > 0).map(([k]) => k)),
        bag: new Set((((_w = hero.bag) === null || _w === void 0 ? void 0 : _w.items) || []).flatMap((x) => [x.id, x.base].filter(Boolean))),
        paid: st.turn ? paidBy(st.turn.used) : undefined,
        modes: st.modes || {},
        turn: (_x = opt.turn) !== null && _x !== void 0 ? _x : (st.turn ? (st.turn.me ? 'own' : 'other') : undefined),
        round: (_y = st.turn) === null || _y === void 0 ? void 0 : _y.round,
        see,
        own: new Set(owned.map((o) => o.f.id)),
        gear: new Set(items.filter(itemOn).flatMap((x) => [x.rec.id, x.it.base].filter(Boolean))),
        align: ((_z = hero.who) === null || _z === void 0 ? void 0 : _z.align) && hero.who.align !== 'any' ? hero.who.align : undefined,
        race: new Set([b.race, b.sub ? `${b.race}-${b.sub}` : '', ...((race === null || race === void 0 ? void 0 : race.kin) || [])].filter(Boolean)),
    };
    const bag = new ModBag();
    const local = new Map();
    const addMods = (list, src, lv, self) => {
        for (const m of list || []) {
            if (m.at && (lv !== null && lv !== void 0 ? lv : lvl) < m.at)
                continue;
            for (const e of toEntries(m, src, sctx, subst))
                if (!(gm && self && m.if === undefined && gm.tookMod(e.k, `${src.kind}:${src.id}`)))
                    bag.push(e);
        }
    };
    const gm = (_0 = opt.gm) !== null && _0 !== void 0 ? _0 : gmLens(b.gm);
    for (const o of live) {
        const ow = ownerOf(o);
        addMods(body0 ? (o.f.mods || []).filter((m) => !bodyOwn(o.kind, m.k)) : o.f.mods, ow, ownerLvl(ow), true);
    }
    if (gm)
        addMods(gm.nums, GM_SRC);
    const exhMods = [];
    for (const m of (((_1 = rules.conditions.get('exhaustion')) === null || _1 === void 0 ? void 0 : _1.steps) || []).slice(0, exh).flat()) {
        const at = typeof m.v === 'number' && !m.k.endsWith('.mul') ? exhMods.findIndex((x) => x.k === m.k && typeof x.v === 'number') : -1;
        if (at < 0)
            exhMods.push(m);
        else
            exhMods[at] = { ...exhMods[at], v: exhMods[at].v + m.v };
    }
    addMods(exhMods, { kind: 'cond', id: 'exhaustion', n: `${D.CONDITIONS.exhaustion} ${exh}` });
    for (const x of items) {
        const free = freeOf(x);
        if (!free && !itemOn(x))
            continue;
        const src = { kind: 'item', id: x.rec.id, uid: x.it.uid, n: itemName(rules, x.it) };
        for (const m of x.rec.mods || []) {
            if (free && !free.includes(m.k))
                continue;
            const e = toEntry(m, src, sctx, subst);
            if (!e)
                continue;
            if (x.weapon && !e.ask.length && e.k.startsWith('weapon.')) {
                bag.push({ ...e, uid: x.it.uid });
            }
            else if (x.weapon && WEAPON_LOCAL.test(e.k) && !e.ask.length) {
                const l = local.get(x.it.uid) || [];
                l.push(e);
                local.set(x.it.uid, l);
            }
            else
                bag.push(e);
        }
    }
    for (const x of items) {
        const cu = x.it.cu && ((_2 = x.rec) === null || _2 === void 0 ? void 0 : _2.curse) && x.rec.curse !== true ? x.rec.curse : undefined;
        if (!(cu === null || cu === void 0 ? void 0 : cu.mods) || (cu.worn && x.it.eq === undefined))
            continue;
        const src = { kind: 'item', id: x.rec.id, uid: x.it.uid, n: `${itemName(rules, x.it)}: проклятие` };
        for (const m of cu.mods) {
            const e = toEntry(m, src, sctx, subst);
            if (e)
                bag.push(e);
        }
    }
    for (const e of selfEff) {
        addMods(((_3 = e.a.opts) === null || _3 === void 0 ? void 0 : _3.shot) ? (e.eff.mods || []).filter((m) => m.once !== 'attack') : e.eff.mods, e.eff.once ? { ...e.owner, once: true } : e.owner);
        const way = e.eff.pick && ((_4 = e.a.opts) === null || _4 === void 0 ? void 0 : _4.way) ? e.eff.pick.find((w) => w.id === e.a.opts.way) : undefined;
        if (way)
            addMods(way.mods, { ...e.owner, n: `${e.owner.n || ''}: ${way.n}` });
    }
    for (const a of st.act || []) {
        if (!Array.isArray((_5 = a.opts) === null || _5 === void 0 ? void 0 : _5.res))
            continue;
        if (a.left === 'next-turn-end' && ((_6 = st.turn) === null || _6 === void 0 ? void 0 : _6.me) && st.turn.round > ((_7 = a.opts.r) !== null && _7 !== void 0 ? _7 : 0))
            continue;
        addMods(a.opts.res.map((t) => ({ k: `res.${t}` })), { kind: a.src === 'spell' ? 'spell' : 'act', id: a.id, n: (_8 = rules.spells.get(a.id)) === null || _8 === void 0 ? void 0 : _8.n, slot: a.slot });
    }
    for (const s of st.sum || []) {
        const x = rules.creatures.get(s.id);
        if (!((_9 = x === null || x === void 0 ? void 0 : x.share) === null || _9 === void 0 ? void 0 : _9.res))
            continue;
        const sub = makeSubst(rules, new Map(Object.entries(s.pick || {}).map(([k, v]) => [k, [String(v)]]))).sub;
        const got = sub(x.share.res);
        const types = (Array.isArray(got) ? got : [got]).filter((t) => typeof t === 'string' && !t.startsWith('$'));
        addMods(types.map((t) => ({ k: `res.${t}` })), { kind: 'act', id: s.via, n: x.n });
    }
    if (body0)
        for (const t of bodyMods(body0.c))
            addMods(t.mods, { kind: 'creature', id: body0.c.id, n: t.n ? `${body0.n}: ${t.n}` : body0.n });
    if (Array.isArray(hero.over))
        addMods(hero.over.map(({ note, ...m }) => m), { kind: 'over', id: 'over', n: 'Правка листа' });
    const blocked = [...conds].filter((id) => bag.get(`cimm.${id}`).length > 0);
    if (blocked.length) {
        const was = [...conds];
        conds.clear();
        const again = (id) => {
            var _a;
            if (conds.has(id) || blocked.includes(id))
                return;
            conds.add(id);
            for (const x of ((_a = rules.conditions.get(id)) === null || _a === void 0 ? void 0 : _a.implies) || [])
                again(x);
        };
        for (const c of st.cond || [])
            again(c.id);
        for (const e of selfEff) {
            for (const c of ((_10 = e.a.opts) === null || _10 === void 0 ? void 0 : _10.bare) ? [] : e.eff.cond || [])
                again(c);
            const way = e.eff.pick && ((_11 = e.a.opts) === null || _11 === void 0 ? void 0 : _11.way) ? e.eff.pick.find((w) => w.id === e.a.opts.way) : undefined;
            for (const c of (way === null || way === void 0 ? void 0 : way.cond) || [])
                again(c);
        }
        for (const id of was)
            if (!conds.has(id) && !paused.includes(id) && blocked.includes(id))
                paused.push(id);
        for (const id of [...conds])
            if (!was.includes(id))
                conds.delete(id);
    }
    for (const id of conds)
        addMods((_12 = rules.conditions.get(id)) === null || _12 === void 0 ? void 0 : _12.mods, { kind: 'cond', id, n: D.CONDITIONS[id] });
    for (const id of new Set((st.cond || []).filter((c) => c.sp && conds.has(c.id)).map((c) => c.sp))) {
        const sp = rules.spells.get(id);
        addMods((_13 = sp === null || sp === void 0 ? void 0 : sp.on) === null || _13 === void 0 ? void 0 : _13.mods, { kind: 'spell', id, n: sp === null || sp === void 0 ? void 0 : sp.n });
    }
    const scores = {};
    const mod = {};
    const xv = {};
    const speedNow = {};
    let hpMaxNow = 0;
    const casting = {};
    let pactLvl = 0;
    for (const [cid, k] of Object.entries(w.levels)) {
        if (((_14 = castOf(rules, cid, w.subs[cid])) === null || _14 === void 0 ? void 0 : _14.slots) === 'pact')
            pactLvl = (_18 = (_17 = (_16 = (_15 = rules.classes.get(cid)) === null || _15 === void 0 ? void 0 : _15.cols) === null || _16 === void 0 ? void 0 : _16.slot_lvl) === null || _17 === void 0 ? void 0 : _17[k - 1]) !== null && _18 !== void 0 ? _18 : 0;
    }
    let hitMod = 0;
    const varsFor = (ow, more = {}) => (name) => {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
        if (name in more)
            return more[name];
        if (name === 'lvl')
            return lvl;
        if (name === 'clvl')
            return ownerLvl(ow);
        if (name === 'pb')
            return pb;
        if (name === 'tier')
            return tierOf(lvl);
        if (name === 'pact')
            return pactLvl;
        if (name === 'slot')
            return ow.slot;
        if (name === 'die')
            return ow.die;
        if (name === 'hit.mod')
            return hitMod;
        if (name === 'n' && ow.paid !== undefined)
            return ow.paid;
        if (name === 'charges' && ow.uid) {
            const it = (_b = (_a = hero.bag) === null || _a === void 0 ? void 0 : _a.items) === null || _b === void 0 ? void 0 : _b.find((x) => x.uid === ow.uid);
            const max = it && ((_c = chargesOf(rules.items.get(it.id))) === null || _c === void 0 ? void 0 : _c.max);
            return typeof max === 'number' ? Math.max(0, max - (it.ch || 0)) : undefined;
        }
        if (name === 'hp.max')
            return hpMaxNow;
        if (name === 'attuned')
            return attunedCount(hero, rules);
        if (name === 'shield')
            return shieldIt ? shieldIt.armor.ac + bag.get('ac').filter((e) => e.src.uid === shieldIt.it.uid).reduce((s, e) => s + (typeof e.v === 'number' ? e.v : 0), 0) : 0;
        const m = /^(mod|score|save|col|lvl|speed|x|spell)\.(.+)$/.exec(name);
        if (!m)
            return undefined;
        switch (m[1]) {
            case 'mod': return mod[m[2]];
            case 'score': return scores[m[2]];
            case 'save': return (_d = saves[m[2]]) === null || _d === void 0 ? void 0 : _d.v;
            case 'lvl': return (_e = w.levels[m[2]]) !== null && _e !== void 0 ? _e : 0;
            case 'col': return ow.cls ? (_h = (_g = (_f = rules.classes.get(ow.cls)) === null || _f === void 0 ? void 0 : _f.cols) === null || _g === void 0 ? void 0 : _g[m[2]]) === null || _h === void 0 ? void 0 : _h[ownerLvl(ow) - 1] : undefined;
            case 'speed': return (_j = speedNow[m[2]]) !== null && _j !== void 0 ? _j : 0;
            case 'x': return (_k = xv[m[2]]) !== null && _k !== void 0 ? _k : 0;
            case 'spell': {
                if (ow.ab) {
                    const m2 = mod[ow.ab];
                    return m[2] === 'dc' ? 8 + pb + m2 + sum('spell.dc') : m[2] === 'atk' ? pb + m2 + sum('spell.atk') : m[2] === 'mod' ? m2 : undefined;
                }
                const c = (ow.cls && casting[ow.cls]) || bestCast(Object.values(casting));
                if (!c)
                    return undefined;
                return m[2] === 'dc' ? c.dc : m[2] === 'atk' ? c.atk : m[2] === 'mod' ? c.mod : undefined;
            }
        }
        return undefined;
    };
    const val = (e) => {
        if (PLUS_DICE_K.test(e.k) && isDiceF(e.v))
            return 0;
        try {
            return valueOf(e, varsFor(e.src));
        }
        catch (err) {
            problems.push(`${e.src.kind} ${e.src.id}: «${e.k}» = «${e.v}»: ${err instanceof FormulaError ? err.message : String(err)}`);
            return 0;
        }
    };
    const calc = (f, ow, more) => {
        if (f === undefined || f === null)
            return null;
        if (typeof f === 'number')
            return f;
        try {
            return evaluate(subst(f), varsFor(ow, more));
        }
        catch (err) {
            problems.push(`${ow.kind} ${ow.id}: «${f}»: ${err instanceof Error ? err.message : String(err)}`);
            return null;
        }
    };
    const dice = (f, ow, more, plus = 0) => {
        try {
            const r = toDice(subst(f), varsFor(ow, more));
            r.k += plus;
            return diceText(r);
        }
        catch (err) {
            problems.push(`${ow.kind} ${ow.id}: «${f}»: ${err instanceof Error ? err.message : String(err)}`);
            return null;
        }
    };
    const hpNow = hpIn(st);
    const hpOk = (e) => e.hp.every((raw) => {
        const t = parseToken(raw);
        if (!hpNow)
            return t.neg;
        const ok = t.vals.some((v) => (v === 'zero' ? hpNow.cur === 0 : v === 'half' ? hpNow.cur <= Math.floor(hpMaxNow / 2) : v === 'under' ? hpNow.cur * 2 < hpMaxNow : v === 'temp' ? (hpNow.temp || 0) > 0 : false));
        return t.neg ? !ok : ok;
    });
    const sum = (k, c) => bag.get(k, c, hpOk).reduce((s, e) => s + val(e), 0);
    const extraDice = (keys, c) => {
        var _a, _b;
        const out = [];
        for (const k of keys) {
            for (const e of bag.get(`dmg.dice.${k}`, c, hpOk)) {
                const neg = String(e.v).startsWith('-');
                const d0 = dice(neg ? String(e.v).slice(1) : e.v, e.src, e.src.slot !== undefined ? { slot: e.src.slot } : undefined);
                if (!d0 || d0 === '0')
                    continue;
                const d = neg ? `-${d0}` : d0;
                const t = Array.isArray(e.t) ? (e.src.type && e.t.includes(e.src.type) ? e.src.type : undefined) : (_a = e.t) !== null && _a !== void 0 ? _a : (_b = c.type) === null || _b === void 0 ? void 0 : _b[0];
                out.push({ d, ...(t ? { t } : {}), from: e.src.id, ...(e.src.n ? { n: e.src.n } : {}), ...(e.once ? { once: e.once } : {}) });
            }
        }
        return out;
    };
    const flag = (k, c) => bag.get(k, c, hpOk).length > 0;
    const sunSafe = flag('immune.sunlight');
    const most = (k, c) => {
        const l = bag.get(k, c, hpOk);
        return l.length ? Math.max(...l.map(val)) : undefined;
    };
    const least = (k, c) => {
        const l = bag.get(k, c, hpOk);
        return l.length ? Math.min(...l.map(val)) : undefined;
    };
    const mul = (k) => bag.get(k, undefined, hpOk).reduce((s, e) => s * val(e), 1);
    const why = (k, c) => bag.get(k, c, hpOk).map((e) => ({ src: e.src, v: val(e) }));
    pb += sum('pb.add');
    const taken = new Set(body0 ? (body0.mind ? ['str', 'dex', 'con'] : D.ABILITIES) : []);
    for (const a of D.ABILITIES) {
        const base = taken.has(a) ? (_20 = (_19 = body0 === null || body0 === void 0 ? void 0 : body0.c.ab) === null || _19 === void 0 ? void 0 : _19[a]) !== null && _20 !== void 0 ? _20 : w.scores[a] : w.scores[a];
        const from = (k) => bag.get(k, undefined, hpOk).filter((e) => !taken.has(a) || BODY_SRC.has(e.src.kind)).map(val);
        const add = from(`ab.${a}`).reduce((s, v) => s + v, 0);
        const caps = from(`ab.${a}.cap`);
        let s = base + add;
        if (add > 0)
            s = Math.min(s, Math.max(base, caps.length ? Math.max(...caps) : 20));
        s = Math.max(s, ...from(`ab.${a}.min`)) + from(`ab.${a}.top`).reduce((n, v) => n + v, 0);
        s = Math.min(s, ...from(`ab.${a}.max`));
        scores[a] = Math.max(1, Math.min(30, s));
        mod[a] = abMod(scores[a]);
    }
    for (const name of rules.xvars) {
        const base = most(`x.${name}`);
        const add = sum(`x.${name}.add`);
        if (base !== undefined || add)
            xv[name] = (base !== null && base !== void 0 ? base : 0) + add;
    }
    const first = rules.classes.get(firstCls);
    const own = (k, list, src) => (gm ? (list || []).filter((x) => !gm.took(`${k}.${x}`, src)) : list || []);
    const profArmor = new Set(own('armor', (_21 = first === null || first === void 0 ? void 0 : first.prof) === null || _21 === void 0 ? void 0 : _21.armor, `cls:${firstCls}`));
    const profWeapon = new Set(own('weapon', (_22 = first === null || first === void 0 ? void 0 : first.prof) === null || _22 === void 0 ? void 0 : _22.weapons, `cls:${firstCls}`));
    const tools = new Set([...own('tool', (_23 = first === null || first === void 0 ? void 0 : first.prof) === null || _23 === void 0 ? void 0 : _23.tools, `cls:${firstCls}`), ...own('tool', bg === null || bg === void 0 ? void 0 : bg.tools, `bg:${b.bg}`)]);
    for (const id of Object.keys(w.levels)) {
        if (id === firstCls)
            continue;
        const m = (_25 = (_24 = rules.classes.get(id)) === null || _24 === void 0 ? void 0 : _24.multi) === null || _25 === void 0 ? void 0 : _25.prof;
        for (const x of own('armor', m === null || m === void 0 ? void 0 : m.armor, `cls:${id}`))
            profArmor.add(x);
        for (const x of own('weapon', m === null || m === void 0 ? void 0 : m.weapons, `cls:${id}`))
            profWeapon.add(x);
        for (const x of own('tool', m === null || m === void 0 ? void 0 : m.tools, `cls:${id}`))
            tools.add(x);
    }
    for (const k of bag.keys('prof.')) {
        if (!flag(k))
            continue;
        const [, kind, what] = k.split('.');
        (kind === 'armor' ? profArmor : kind === 'weapon' ? profWeapon : tools).add(what);
    }
    const langs = new Set(own('lang', raceLangs(race, sub), `race:${b.race}`));
    const skillProf = new Set(own('skill', bg === null || bg === void 0 ? void 0 : bg.skills, `bg:${b.bg}`));
    for (const [cid, list] of w.picked) {
        const from = (_27 = (_26 = rules.choices.get(cid)) === null || _26 === void 0 ? void 0 : _26.c) === null || _27 === void 0 ? void 0 : _27.from;
        const isClassSkills = !from && /-skills$/.test(cid) && rules.classes.has(cid.replace(/-skills$/, ''));
        if ((from === null || from === void 0 ? void 0 : from.skills) || isClassSkills)
            for (const x of own('skill', list, `pick:${cid}`))
                skillProf.add(x);
        if (from === null || from === void 0 ? void 0 : from.langs)
            for (const x of own('lang', list, `pick:${cid}`))
                langs.add(x);
        if (from === null || from === void 0 ? void 0 : from.tools)
            for (const x of own('tool', list, `pick:${cid}`))
                tools.add(x);
    }
    for (const g of b.gain || []) {
        if (g.kind === 'skill')
            for (const x of own('skill', [g.id], 'gain'))
                skillProf.add(x);
        if (g.kind === 'lang')
            for (const x of own('lang', [g.id], 'gain'))
                langs.add(x);
        if (g.kind === 'tool')
            for (const x of own('tool', [g.id], 'gain'))
                tools.add(x);
    }
    if (gm)
        for (const [k, set] of ([['armor', profArmor], ['weapon', profWeapon], ['tool', tools], ['lang', langs], ['skill', skillProf]]))
            for (const x of gm.given(k))
                set.add(x);
    for (const k of bag.keys('skill.prof.'))
        if (flag(k))
            skillProf.add(k.slice('skill.prof.'.length));
    const skillOr = new Set();
    for (const k of bag.keys('skill.or.')) {
        if (!flag(k))
            continue;
        const s = k.slice('skill.or.'.length);
        if (skillProf.has(s))
            skillOr.add(s);
        else
            skillProf.add(s);
    }
    const skillUp = new Set();
    for (const k of bag.keys('skill.up.')) {
        if (!flag(k))
            continue;
        const s = k.slice('skill.up.'.length);
        const up = bag.get(k, undefined, hpOk).filter((e) => !gm || !gmTook(gm.now.get(`skill.${s}`), `${e.src.kind}:${e.src.id}`, true));
        if (up.length && (skillProf.has(s) || up.length > 1))
            skillUp.add(s);
        skillProf.add(s);
    }
    for (const k of bag.keys('lang.'))
        if (flag(k))
            langs.add(k.slice('lang.'.length));
    const saveProf = new Set(own('save', first === null || first === void 0 ? void 0 : first.saves, `cls:${firstCls}`));
    for (const k of bag.keys('save.prof.'))
        if (flag(k))
            saveProf.add(k.slice('save.prof.'.length));
    if (gm)
        for (const x of gm.given('save'))
            saveProf.add(x);
    const weaponProf = (x) => {
        var _a, _b, _c, _d, _e, _f;
        const id = (_a = x.it.base) !== null && _a !== void 0 ? _a : x.it.id;
        return !!flag('weapon.prof', { uid: x.it.uid }) || profWeapon.has((x.weapon.props || []).includes('firearm') ? 'firearm' : x.weapon.cat) || profWeapon.has(id) || profWeapon.has(x.it.id) || (((_b = x.rec) === null || _b === void 0 ? void 0 : _b.cat) === 'staff' && profWeapon.has('quarterstaff'))
            || ((x.weapon.props || []).includes('firearm') && ((_d = (_c = hero.house) === null || _c === void 0 ? void 0 : _c.opt) === null || _d === void 0 ? void 0 : _d.firearms) === true && profWeapon.has('martial'))
            || (((_f = (_e = x.rec) === null || _e === void 0 ? void 0 : _e.base) === null || _f === void 0 ? void 0 : _f.prof) || []).some((w) => profWeapon.has(w));
    };
    if (heldWeapons.some((x) => (x.weapon.props || []).includes('finesse') && weaponProf(x)))
        wield.add('finesse');
    if (heldWeapons.some((x) => (x.weapon.props || []).includes('finesse')))
        wield.add('finesse-held');
    const warn = [];
    let walkPenalty = 0;
    let idleShield = false;
    const synth = (k, src, cond) => {
        const e = toEntry({ k, if: cond }, src, sctx, subst);
        if (e)
            bag.push(e);
    };
    if (((_28 = st.turn) === null || _28 === void 0 ? void 0 : _28.surp) && rules.play.surprise === 'init-dis')
        synth('dis.init', { kind: 'over', id: 'surprised', n: 'застали врасплох' });
    for (const x of [armorIt, shieldIt]) {
        if (!x)
            continue;
        const src = { kind: 'armor', id: (_30 = (_29 = x.it.id) !== null && _29 !== void 0 ? _29 : x.it.base) !== null && _30 !== void 0 ? _30 : x.it.uid, uid: x.it.uid, n: itemName(rules, x.it) };
        if (!profArmor.has(x.armor.cat) && !(itemOn(x) && ((_32 = (_31 = x.rec) === null || _31 === void 0 ? void 0 : _31.mods) === null || _32 === void 0 ? void 0 : _32.some((m) => m.k === 'prof.worn')))) {
            warn.push(`no-prof-armor:${x.it.uid}`);
            if (x === shieldIt && rules.play.shieldNoProf === 'no-ac') {
                idleShield = true;
                continue;
            }
            for (const k of ['dis.check-str', 'dis.check-dex', 'dis.save-str', 'dis.save-dex'])
                synth(k, src);
            synth('dis.attack', src, 'ab:str|dex');
            synth('no.cast', src);
        }
        if (x.armor.str && scores.str < x.armor.str && !flag('armor.str.none')) {
            walkPenalty = 10;
            warn.push(`heavy-armor-str:${x.it.uid}`);
        }
        if (x.armor.stealth === 'dis' && !flag('stealth.armor') && !(x.armor.cat === 'medium' && flag('stealth.armor.medium')))
            synth('dis.skill-stealth', src);
    }
    const sizeAt = Math.max((_33 = most('size.min')) !== null && _33 !== void 0 ? _33 : 0, SIZES.indexOf((_36 = (_35 = (_34 = body0 === null || body0 === void 0 ? void 0 : body0.c.size) !== null && _34 !== void 0 ? _34 : sub === null || sub === void 0 ? void 0 : sub.size) !== null && _35 !== void 0 ? _35 : race === null || race === void 0 ? void 0 : race.size) !== null && _36 !== void 0 ? _36 : 'medium') + bag.get('size', undefined, hpOk).reduce((s, e) => s + val(e), 0));
    if (rules.play.heavy === 'small-dis' && sizeAt < SIZES.indexOf('medium'))
        synth('dis.attack', { kind: 'over', id: 'heavy-small', n: 'тяжёлое оружие для Маленького' }, 'weapon:heavy');
    if (rules.play.heavy === 'score-13') {
        if (scores.str < 13)
            synth('dis.attack', { kind: 'over', id: 'heavy-str', n: 'тяжёлое оружие: Сила меньше 13' }, 'weapon:heavy & atk:melee');
        if (scores.dex < 13)
            synth('dis.attack', { kind: 'over', id: 'heavy-dex', n: 'тяжёлое оружие: Ловкость меньше 13' }, 'weapon:heavy & atk:ranged');
    }
    if (rules.play.toolSkill === 'adv' && tools.size)
        synth('adv.check', { kind: 'over', id: 'tool-skill', n: 'и инструмент, и навык' }, 'tool & skilled');
    if (heldWeapons.some((x) => { var _a; return ((_a = x.it.base) !== null && _a !== void 0 ? _a : x.it.id) === 'lance' && (x.weapon.props || []).includes('special'); }))
        synth('dis.attack', { kind: 'over', id: 'lance-near', n: 'длинное копьё вплотную' }, 'with:lance & near:5');
    const half = flag('check.half');
    const bc = body0 === null || body0 === void 0 ? void 0 : body0.c;
    if (body0 && !body0.mind) {
        skillProf.clear();
        saveProf.clear();
    }
    const checkBase = (a) => {
        let extra = 0;
        if (flag(`check.half.up.${a}`))
            extra = Math.ceil(pb / 2);
        else if (half)
            extra = Math.floor(pb / 2);
        return mod[a] + extra + sum(`check.${a}`) + sum('check.all');
    };
    const skills = {};
    for (const [s, { ab }] of Object.entries(D.SKILLS)) {
        const has = skillProf.has(s);
        const exp = has && ((gm === null || gm === void 0 ? void 0 : gm.expert(s)) || flag(`skill.exp.${s}`) || skillUp.has(s) || flag(`check.exp.${ab}`));
        const profLvl = exp ? 2 : has ? 1 : 0;
        const v = has ? mod[ab] + pb * profLvl + sum(`check.${ab}`) + sum('check.all') : checkBase(ab);
        skills[s] = { v: v + sum(`skill.${s}`) + (skillOr.has(s) ? 1 : 0), prof: profLvl || (half || flag(`check.half.up.${ab}`) ? 0.5 : 0), ab };
        if (typeof ((_37 = bc === null || bc === void 0 ? void 0 : bc.skills) === null || _37 === void 0 ? void 0 : _37[s]) === 'number')
            Object.assign(skills[s], { v: Math.max(skills[s].v, bc.skills[s]), prof: Math.max(skills[s].prof, 1) });
    }
    const checks = {};
    for (const a of D.ABILITIES)
        checks[a] = checkBase(a);
    const saves = {};
    for (const a of D.ABILITIES) {
        const prof = saveProf.has(a);
        const own = mod[a] + (prof ? pb : 0);
        const its = typeof ((_38 = bc === null || bc === void 0 ? void 0 : bc.saves) === null || _38 === void 0 ? void 0 : _38[a]) === 'number' ? bc.saves[a] : undefined;
        saves[a] = { v: Math.max(own, its !== null && its !== void 0 ? its : own) + sum(`save.${a}`) + sum('save.all'), prof: prof || its !== undefined, fail: flag(`save.fail.${a}`) };
    }
    const init = checks.dex + sum('init');
    const hd = {};
    let hpBase = 0;
    (b.lv || []).forEach((e, i) => {
        var _a, _b;
        const die = (_b = (_a = rules.classes.get(e.cls)) === null || _a === void 0 ? void 0 : _a.hd) !== null && _b !== void 0 ? _b : 0;
        const gain = i === 0 ? die : e.hp === 'avg' ? hdAvg(die) : Number(e.hp) || 0;
        hpBase += Math.max(1, gain + mod.con);
        const key = String(die);
        hd[key] = hd[key] || { max: 0, used: 0 };
        hd[key].max++;
    });
    for (const [k, v] of Object.entries(st.hd || {}))
        if (hd[k])
            hd[k].used = v;
    hpMaxNow = hpBase;
    const hpKeep = bag.get('hp.max.keep').length > 0;
    const hpAdd = bag.get('hp.max').filter((e) => !e.hp.length).reduce((s, e) => s + (hpKeep ? Math.max(0, val(e)) : val(e)), 0);
    const hpMul = bag.get('hp.max.mul').filter((e) => !e.hp.length && !(hpKeep && val(e) < 1));
    hpMaxNow = Math.max(1, Math.floor((hpBase + hpAdd) * hpMul.reduce((s, e) => s * val(e), 1)));
    const home = body0 ? derive({ ...hero, state: { ...st, form: undefined } }, rules, opt) : null;
    const hp = home ? home.hp : { max: hpMaxNow, cur: (_40 = (_39 = st.hp) === null || _39 === void 0 ? void 0 : _39.cur) !== null && _40 !== void 0 ? _40 : hpMaxNow, temp: (_42 = (_41 = st.hp) === null || _41 === void 0 ? void 0 : _41.temp) !== null && _42 !== void 0 ? _42 : 0 };
    const less = hpMul.filter((e) => { var _a; return ((_a = e.src) === null || _a === void 0 ? void 0 : _a.kind) === 'cond'; }).reduce((s, e) => s * val(e), 1);
    const formHp = !body0 ? 0 : home && !st.form.hp ? home.hp.max : Math.max(1, Math.floor(((_43 = body0.c.hpAvg) !== null && _43 !== void 0 ? _43 : avgOf(body0.c.hp, varsFor({ kind: 'creature', id: body0.c.id }))) * less));
    if (body0)
        hpMaxNow = formHp;
    const speedBase = bc ? bc.speed || {} : { ...((race === null || race === void 0 ? void 0 : race.speed) || {}), ...((sub === null || sub === void 0 ? void 0 : sub.speed) || {}) };
    for (const [m, v] of Object.entries(speedBase))
        if (typeof v === 'number')
            speedNow[m] = v;
    const walkMax = most('speed.walk');
    if (walkMax !== undefined)
        speedNow.walk = Math.max((_44 = speedNow.walk) !== null && _44 !== void 0 ? _44 : 0, walkMax);
    if (bag.keys('speed.').includes('speed.walk.add'))
        speedNow.walk = ((_45 = speedNow.walk) !== null && _45 !== void 0 ? _45 : 0) + sum('speed.walk.add');
    if (walkPenalty)
        speedNow.walk = Math.max(0, ((_46 = speedNow.walk) !== null && _46 !== void 0 ? _46 : 0) - walkPenalty);
    for (const k of bag.keys('speed.')) {
        const m = /^speed\.([a-z]+)$/.exec(k);
        if (!m || m[1] === 'walk' || m[1] === 'mul')
            continue;
        const v = most(k);
        if (v !== undefined)
            speedNow[m[1]] = Math.max((_47 = speedNow[m[1]]) !== null && _47 !== void 0 ? _47 : 0, v);
    }
    const only = bag.keys('speed.only.').filter((k) => flag(k));
    if (only.length) {
        for (const m of Object.keys(speedNow))
            delete speedNow[m];
        for (const k of only)
            speedNow[k.slice('speed.only.'.length)] = (_48 = most(k)) !== null && _48 !== void 0 ? _48 : 0;
    }
    for (const k of bag.keys('speed.')) {
        const m = /^speed\.([a-z]+)\.add$/.exec(k);
        if (m && m[1] !== 'walk' && ((_49 = speedNow[m[1]]) !== null && _49 !== void 0 ? _49 : 0) > 0)
            speedNow[m[1]] = speedNow[m[1]] + sum(k);
    }
    const speedMul = mul('speed.mul');
    const dash = sum('speed.dash');
    const speed = {};
    const stuck = flag('no.move');
    for (const [m, v] of Object.entries(speedNow))
        speed[m] = stuck ? 0 : Math.floor(v * speedMul * mul(`speed.mul.${m}`)) * (1 + dash);
    const slow = least('speed.max');
    if (slow !== undefined)
        for (const m of Object.keys(speed))
            speed[m] = Math.min(speed[m], slow * (1 + dash));
    const senses = {};
    for (const [s, v] of Object.entries((bc === null || bc === void 0 ? void 0 : bc.senses) || {}))
        if (s !== 'pp' && typeof v === 'number')
            senses[s] = v;
    for (const k of bag.keys('sense.')) {
        const m = /^sense\.([a-z]+)$/.exec(k);
        if (m) {
            const v = most(k);
            if (v !== undefined)
                senses[m[1]] = Math.max((_50 = senses[m[1]]) !== null && _50 !== void 0 ? _50 : 0, v);
        }
    }
    const hadSense = new Set(Object.keys(senses));
    for (const k of bag.keys('sense.')) {
        const m = /^sense\.([a-z]+)\.or$/.exec(k);
        if (m)
            senses[m[1]] = ((_51 = senses[m[1]]) !== null && _51 !== void 0 ? _51 : 0) + sum(k);
    }
    for (const k of bag.keys('sense.')) {
        const m = /^sense\.([a-z]+)\.else$/.exec(k);
        if (m && !hadSense.has(m[1]))
            senses[m[1]] = ((_52 = senses[m[1]]) !== null && _52 !== void 0 ? _52 : 0) + sum(k);
    }
    for (const k of bag.keys('sense.')) {
        const m = /^sense\.([a-z]+)\.add$/.exec(k);
        if (m && senses[m[1]] !== undefined)
            senses[m[1]] += sum(k);
    }
    const ac = (() => {
        var _a, _b;
        const parts = [];
        let base;
        let natural = null;
        for (const e of bc ? [] : bag.get('ac.natural', undefined, hpOk)) {
            const v = val(e);
            if (!natural || v > natural.v)
                natural = { v, src: e.src };
        }
        const own = armorIt ? why('ac').filter((x) => { var _a; return ((_a = x.src) === null || _a === void 0 ? void 0 : _a.uid) === armorIt.it.uid; }) : [];
        const worn = () => {
            var _a;
            const a = armorIt.armor;
            const cap = typeof a.dex === 'number' && a.cat === 'medium' ? Math.max(a.dex, (_a = most('ac.dex.medium')) !== null && _a !== void 0 ? _a : 0) : a.dex;
            return a.ac + (cap === true ? mod.dex : typeof cap === 'number' ? Math.min(mod.dex, cap) : 0) + own.reduce((s, x) => s + x.v, 0);
        };
        const skin = !!armorIt && !!natural && (flag('ac.armor.none') || natural.v > worn());
        if (armorIt && !skin) {
            const a = armorIt.armor;
            const cap = typeof a.dex === 'number' && a.cat === 'medium' ? Math.max(a.dex, (_a = most('ac.dex.medium')) !== null && _a !== void 0 ? _a : 0) : a.dex;
            const dex = cap === true ? mod.dex : typeof cap === 'number' ? Math.min(mod.dex, cap) : 0;
            base = a.ac + dex;
            parts.push({ what: 'armor', v: a.ac, src: { uid: armorIt.it.uid, id: armorIt.it.id } });
            if (dex)
                parts.push({ what: 'dex', v: dex });
        }
        else {
            const hide = bc ? (typeof bc.ac === 'number' ? bc.ac : (_b = calc(bc.ac, { kind: 'creature', id: bc.id })) !== null && _b !== void 0 ? _b : 10) : undefined;
            base = hide !== null && hide !== void 0 ? hide : 10 + mod.dex;
            let best = null;
            for (const e of skin ? [] : bag.get('ac.calc', undefined, hpOk)) {
                const v = val(e);
                if (v > base) {
                    base = v;
                    best = e;
                }
            }
            if (natural && natural.v > base) {
                base = natural.v;
                best = natural;
            }
            parts.push(best ? { what: 'calc', v: base, src: best.src } : { what: hide === undefined ? 'unarmored' : 'hide', v: base });
        }
        let v = base;
        if (shieldIt && !idleShield) {
            v += shieldIt.armor.ac;
            parts.push({ what: 'shield', v: shieldIt.armor.ac, src: { uid: shieldIt.it.uid, id: shieldIt.it.id } });
        }
        for (const x of why('ac')) {
            if (skin && own.some((y) => y.src === x.src))
                continue;
            v += x.v;
            parts.push({ what: 'mod', v: x.v, src: x.src });
        }
        const min = most('ac.min');
        if (min !== undefined && min > v) {
            v = min;
            parts.push({ what: 'min', v: min });
        }
        return { v, parts };
    })();
    const spellcasting = [];
    for (const [cid, k] of Object.entries(w.levels)) {
        const cast = castOf(rules, cid, w.subs[cid]);
        if (!cast || k < (cast.from || 1))
            continue;
        const c = { spell: true, cls: cid };
        const m = mod[cast.ab];
        const one = { cls: cid, ab: cast.ab, kind: cast.kind, mod: m, dc: 8 + pb + m + sum('spell.dc', c), atk: pb + m + sum('spell.atk', c) };
        casting[cid] = one;
        spellcasting.push(one);
    }
    for (const sc of spellcasting) {
        const ow = ({ kind: 'class', id: sc.cls, cls: sc.cls });
        for (const o of owned) {
            if (o.cls !== sc.cls || (o.kind !== 'class' && o.kind !== 'subclass'))
                continue;
            for (const ch of o.f.choose || []) {
                if (!((_53 = ch.from) === null || _53 === void 0 ? void 0 : _53.spells) || ch.total === undefined)
                    continue;
                const max = calc(ch.total, ow);
                const have = (_55 = (_54 = w.picked.get(ch.id)) === null || _54 === void 0 ? void 0 : _54.length) !== null && _55 !== void 0 ? _55 : 0;
                if (((_56 = ch.from.spells.lvl) === null || _56 === void 0 ? void 0 : _56[0]) === 0 && ch.from.spells.lvl.length === 1)
                    sc.cantrips = { max, have, choice: ch.id };
                else
                    sc.known = { max, have, choice: ch.id };
            }
        }
        const cast = castOf(rules, sc.cls, w.subs[sc.cls]);
        sc.adds = cast ? classAdds(owned, cast.list) : new Set();
        if (cast === null || cast === void 0 ? void 0 : cast.prep) {
            const always = new Set(alwaysPrepared(w, sc.cls));
            const list = ((_57 = st.prep) === null || _57 === void 0 ? void 0 : _57[sc.cls]) || [];
            sc.prep = { max: Math.max(1, (_58 = calc(cast.prep, ow)) !== null && _58 !== void 0 ? _58 : 1) + sum(`prep.${sc.cls}`), have: list.filter((id) => !always.has(id)).length };
        }
    }
    const slotMax = spellSlots(rules, w.levels, w.subs);
    const slots = slotMax.map((max, i) => {
        var _a, _b, _c, _d, _e, _f;
        const l = String(i + 1);
        const extra = (_c = (_b = (_a = st.slots) === null || _a === void 0 ? void 0 : _a.extra) === null || _b === void 0 ? void 0 : _b[l]) !== null && _c !== void 0 ? _c : 0;
        const used = (_f = (_e = (_d = st.slots) === null || _d === void 0 ? void 0 : _d.used) === null || _e === void 0 ? void 0 : _e[l]) !== null && _f !== void 0 ? _f : 0;
        return { lvl: i + 1, max, extra, used, left: Math.max(0, max + extra - used) };
    });
    for (const [l, extra] of Object.entries(((_59 = st.slots) === null || _59 === void 0 ? void 0 : _59.extra) || {})) {
        const i = Number(l) - 1;
        if (!slots[i] && extra)
            slots[i] = { lvl: i + 1, max: 0, extra, used: (_62 = (_61 = (_60 = st.slots) === null || _60 === void 0 ? void 0 : _60.used) === null || _61 === void 0 ? void 0 : _61[l]) !== null && _62 !== void 0 ? _62 : 0, left: Math.max(0, extra - ((_65 = (_64 = (_63 = st.slots) === null || _63 === void 0 ? void 0 : _63.used) === null || _64 === void 0 ? void 0 : _64[l]) !== null && _65 !== void 0 ? _65 : 0)) };
    }
    let pact = null;
    for (const [cid, k] of Object.entries(w.levels)) {
        const cast = castOf(rules, cid, w.subs[cid]);
        if ((cast === null || cast === void 0 ? void 0 : cast.slots) !== 'pact')
            continue;
        const c = rules.classes.get(cid);
        const n = (_68 = (_67 = (_66 = c === null || c === void 0 ? void 0 : c.cols) === null || _66 === void 0 ? void 0 : _66.slots) === null || _67 === void 0 ? void 0 : _67[k - 1]) !== null && _68 !== void 0 ? _68 : 0;
        const used = Math.min(n, (_70 = (_69 = st.res) === null || _69 === void 0 ? void 0 : _69[PACT_RES]) !== null && _70 !== void 0 ? _70 : 0);
        pact = { cls: cid, n, lvl: (_73 = (_72 = (_71 = c === null || c === void 0 ? void 0 : c.cols) === null || _71 === void 0 ? void 0 : _71.slot_lvl) === null || _72 === void 0 ? void 0 : _72[k - 1]) !== null && _73 !== void 0 ? _73 : 0, used, left: n - used };
    }
    const slotsPay = slots.filter(Boolean).map((s) => ({ lvl: s.lvl, max: s.max, left: s.left }));
    if (pact === null || pact === void 0 ? void 0 : pact.n) {
        const same = slotsPay.find((s) => s.lvl === pact.lvl), its = { max: pact.n, left: pact.left };
        if (same)
            Object.assign(same, { max: same.max + pact.n, left: same.left + pact.left, pact: its });
        else
            slotsPay.push({ lvl: pact.lvl, ...its, pact: its });
        slotsPay.sort((a, b) => a.lvl - b.lvl);
    }
    const book = {};
    for (const sc of spellcasting)
        if (sc.kind === 'book')
            book[sc.cls] = bookOf(w, sc.cls, st);
    for (const sc of spellcasting) {
        if (sc.kind === 'book')
            continue;
        const list = bookOf(w, sc.cls, st);
        if (list.length)
            book[sc.cls] = list;
    }
    const tomes = tomesOf(w);
    for (const [k, t] of Object.entries(tomes))
        if (!w.levels[k])
            book[k] = [...new Set([...t.base, ...(((_74 = st.book) === null || _74 === void 0 ? void 0 : _74[k]) || [])])];
    const spells = new Map();
    const useOwner = new Map();
    const useKey = (id, fid) => {
        if (!useOwner.has(id))
            useOwner.set(id, fid);
        return useOwner.get(id) === fid ? id : `${id}@${fid}`;
    };
    const addSpell = (id, info) => {
        var _a, _b, _c, _d, _e;
        const rec = rules.spells.get(id);
        if (!rec || !allowed(rec))
            return;
        if (gm && info.by !== GM_SRC.id && info.how !== 'list' && gm.took(`spell.${id}`, `${(_b = (_a = info.cls) !== null && _a !== void 0 ? _a : info.from) !== null && _b !== void 0 ? _b : 'own'}:${info.how}`))
            return;
        const key = `${id}|${(_c = info.cls) !== null && _c !== void 0 ? _c : ''}|${info.how}|${(_d = info.res) !== null && _d !== void 0 ? _d : ''}`;
        if (spells.has(key))
            return;
        if (rec.rangeUp)
            info = { ...info, range: Math.max((_e = info.range) !== null && _e !== void 0 ? _e : 0, [rec.range, ...rec.rangeUp][tierOf(lvl) - 1]) };
        spells.set(key, { id, lvl: rec.lvl, school: rec.school, ...info });
    };
    const optAb = (o, g) => {
        var _a, _b;
        const c = o.kind === 'option' && g.cls && !w.levels[g.cls] ? (_a = rules.choices.get(o.ch)) === null || _a === void 0 ? void 0 : _a.c : undefined;
        return (c === null || c === void 0 ? void 0 : c.ab) !== undefined ? (_b = subst(c.ab)) !== null && _b !== void 0 ? _b : undefined : undefined;
    };
    const altOf = (list, ow) => {
        if (!list || list.some((p) => p.as !== undefined && !owned.some((o) => (o.f.res || []).some((r) => r.id === p.res))))
            return undefined;
        return list.map((p) => { var _a; return (p.as === undefined ? p : { ...p, as: (_a = calc(p.as, ow)) !== null && _a !== void 0 ? _a : 0 }); });
    };
    for (const o of owned) {
        for (const ch of o.f.choose || []) {
            if (!((_75 = ch.from) === null || _75 === void 0 ? void 0 : _75.spells))
                continue;
            const ab = ch.ab !== undefined ? (_76 = subst(ch.ab)) !== null && _76 !== void 0 ? _76 : ch.abOr : undefined;
            const payAlt = altOf(ch.payAlt, ownerOf(o));
            if (ch.how === 'book')
                continue;
            for (const id of w.picked.get(ch.id) || []) {
                const lvl0 = ((_77 = rules.spells.get(id)) === null || _77 === void 0 ? void 0 : _77.lvl) === 0;
                if (ch.how === 'prepared')
                    addSpell(id, { cls: o.cls, how: 'prepared', by: ch.id, ab, ...(ch.ritual ? { ritual: ch.ritual, from: o.kind } : {}) });
                if (ch.how === 'prepared' && !ch.use)
                    continue;
                const innate = !lvl0 && (ch.use || ch.how === 'innate');
                if (innate && !ch.use && o.cls && !((((_78 = st.prep) === null || _78 === void 0 ? void 0 : _78[o.cls]) || []).includes(id) || alwaysPrepared(w, o.cls).includes(id)))
                    continue;
                addSpell(id, { cls: o.cls, how: lvl0 ? 'cantrip' : innate ? 'innate' : 'known', by: ch.id, ab, res: !lvl0 && ch.use ? useKey(id, o.f.id) : undefined, from: o.kind, ...(payAlt && !lvl0 ? { payAlt } : {}), ...(ch.alter && !lvl0 ? { alter: ch.alter, src: { kind: o.kind, id: o.f.id, n: o.f.n } } : {}), ...(ch.up && !lvl0 ? { slot: ((_80 = (_79 = rules.spells.get(id)) === null || _79 === void 0 ? void 0 : _79.lvl) !== null && _80 !== void 0 ? _80 : 0) + ch.up } : {}), ...(ch.slots && !lvl0 && (ch.slots !== 'cls' || (ch.from.spells.lists || []).some((l) => w.levels[l])) ? { slots: true } : {}), ...(ch.ritual ? { ritual: ch.ritual } : {}), ...(ch.time ? { time: ch.time } : {}) });
            }
        }
        const ow = ownerOf(o);
        for (const g of o.f.spells || []) {
            if (g.at && ownerLvl(ow) < g.at)
                continue;
            if (g.how === 'book')
                continue;
            if (g.cls === 'own' ? !w.gifts.includes(g) : g.if && !splitIf(g.if, sctx, subst))
                continue;
            const id = (_82 = (_81 = w.gswap.get(o.f.id)) === null || _81 === void 0 ? void 0 : _81.get(g.id)) !== null && _82 !== void 0 ? _82 : g.id;
            const info = { cls: (_83 = (g.cls === 'own' ? w.main : g.cls)) !== null && _83 !== void 0 ? _83 : (o.kind === 'class' || o.kind === 'subclass' ? o.cls : undefined), how: g.how, by: o.f.id, ab: g.ab !== undefined ? (_84 = subst(g.ab)) !== null && _84 !== void 0 ? _84 : undefined : optAb(o, g), slot: g.slot, res: g.use ? useKey(g.id, o.f.id) : undefined, from: o.kind };
            if (g.pact)
                info.pact = true;
            if (g.slots)
                info.slots = true;
            if (g.ritual)
                info.ritual = g.ritual;
            if (g.self)
                info.self = true;
            if (g.way)
                info.way = g.way;
            if (g.cr !== undefined)
                info.cr = g.cr;
            if (g.ends)
                info.ends = g.ends;
            if (g.time)
                info.time = g.time;
            if (g.range)
                info.range = g.range;
            const alt = altOf(g.payAlt, ow);
            if (alt)
                info.payAlt = alt;
            if (g.alter)
                info.alter = g.alter;
            if (g.say)
                info.say = g.say;
            if (g.say || g.alter)
                info.src = { kind: ow.kind, id: ow.id, n: ow.n };
            addSpell(id, info);
        }
    }
    for (const [k, t] of Object.entries(tomes))
        if (t.ab)
            for (const id of ((_85 = st.book) === null || _85 === void 0 ? void 0 : _85[k]) || [])
                addSpell(id, { how: 'known', by: t.f.id, ab: t.ab, from: 'feat', ritual: 'only' });
    for (const [cid, list] of Object.entries(st.prep || {}))
        for (const id of (list))
            addSpell(id, { cls: cid, how: 'prepared' });
    for (const g of b.gain || [])
        if (g.kind === 'spell')
            addSpell(g.id, { cls: g.cls, how: 'known', by: 'gain' });
    if (gm)
        for (const id of gm.given('spell')) {
            const rec = rules.spells.get(id);
            if (!rec || [...spells.values()].some((s) => s.id === id && s.how !== 'list' && (s.lvl === 0 || slotOwn(s))))
                continue;
            const its = spellcasting.filter((sc) => { var _a; return (rec.lists || []).includes((_a = castOf(rules, sc.cls, w.subs[sc.cls])) === null || _a === void 0 ? void 0 : _a.list) || sc.adds.has(id); });
            const cls = (_86 = bestCast(its.length ? its : spellcasting)) === null || _86 === void 0 ? void 0 : _86.cls;
            const ab = cls ? undefined : ['int', 'wis', 'cha'].reduce((a, x) => (mod[x] > mod[a] ? x : a));
            addSpell(id, { cls, how: rec.lvl ? 'known' : 'cantrip', by: GM_SRC.id, ab });
        }
    const look = lookOf(hero, rules, selfEff);
    const body = castBody(body0, rules, (k) => bag.get(k, undefined, hpOk).some((e) => e.src.kind !== 'cond' && e.src.kind !== 'armor'), { free: owned.some((o) => o.f.hook === 'archdruid'), look });
    const denied = [];
    const ownAb = (s) => { var _a; return s.ab !== undefined && s.ab !== ((_a = casting[s.cls]) === null || _a === void 0 ? void 0 : _a.ab); };
    for (const { owner } of [...selfEff, ...castEff]) {
        if (owner.kind !== 'spell')
            continue;
        const own = [...spells.values()].filter((s) => s.id === owner.id && (!owner.cls || s.cls === owner.cls));
        if (own.length && own.every(ownAb))
            owner.ab = own[0].ab;
    }
    const spellList = bestFirst([...spells.values()].filter((s) => {
        if (s.how === 'list')
            return false;
        const why = bodySpell(body, rules.spells.get(s.id), s);
        if (why)
            denied.push({ kind: 'spell', id: s.id, why, ...(s.cls ? { cls: s.cls } : {}) });
        return !why;
    }).map((s) => {
        var _a;
        const c = s.cls && casting[s.cls];
        const ab = (_a = s.ab) !== null && _a !== void 0 ? _a : c === null || c === void 0 ? void 0 : c.ab;
        if (!ab)
            return s;
        const ctx = { spell: true, spellId: s.id, cls: s.cls, lvl: s.lvl, school: s.school };
        const m = mod[ab];
        return { ...s, ab, ...(ownAb(s) ? { lent: true } : {}), dc: 8 + pb + m + sum('spell.dc', ctx), atk: pb + m + sum('spell.atk', ctx) };
    }));
    const res = {};
    const addRes = (id, max, on, ow, die, n, roll, gain) => {
        var _a, _b, _c, _d, _e;
        const m = (_a = calc(max, ow)) !== null && _a !== void 0 ? _a : 0;
        if (res[id]) {
            if (m > res[id].max)
                Object.assign(res[id], { max: m, left: Math.max(0, m - res[id].used), src: ow });
            return;
        }
        const used = gain ? Math.max(0, m + ((_c = (_b = st.res) === null || _b === void 0 ? void 0 : _b[id]) !== null && _c !== void 0 ? _c : 0)) : (_e = (_d = st.res) === null || _d === void 0 ? void 0 : _d[id]) !== null && _e !== void 0 ? _e : 0;
        res[id] = { id, n, max: m, used, left: Math.max(0, m - used), on, src: ow };
        if (die !== undefined) {
            res[id].die = calc(die, ow);
            res[id].src = { ...ow, die: res[id].die };
        }
        if (roll !== undefined)
            res[id].roll = roll;
        if (gain)
            res[id].gain = true;
    };
    for (const o of owned) {
        const ow = ownerOf(o);
        for (const r of o.f.res || [])
            addRes(r.id, r.max, r.on, ow, r.die, r.n, r.roll, r.gain);
        for (const g of o.f.spells || [])
            if (g.use && !(g.at && ownerLvl(ow) < g.at))
                addRes(useKey(g.id, o.f.id), g.use.n, g.use.on, ow, undefined, (_87 = rules.spells.get(g.id)) === null || _87 === void 0 ? void 0 : _87.n);
        for (const ch of o.f.choose || []) {
            if (!ch.use || !((_88 = ch.from) === null || _88 === void 0 ? void 0 : _88.spells))
                continue;
            for (const id of w.picked.get(ch.id) || [])
                if ((_89 = rules.spells.get(id)) === null || _89 === void 0 ? void 0 : _89.lvl)
                    addRes(useKey(id, o.f.id), ch.use.n, ch.use.on, ow, undefined, (_90 = rules.spells.get(id)) === null || _90 === void 0 ? void 0 : _90.n);
        }
        const actsRes = (list) => {
            var _a;
            for (const a of list || []) {
                if (a.use && !(a.at && ownerLvl(ow) < a.at) && !(a.till && ownerLvl(ow) > a.till))
                    addRes(a.id, a.use.n, a.use.on, ow, undefined, a.n);
                actsRes((_a = a.eff) === null || _a === void 0 ? void 0 : _a.acts);
            }
        };
        actsRes(o.f.acts);
    }
    for (const x of items) {
        for (const a of ((_91 = x.rec) === null || _91 === void 0 ? void 0 : _91.acts) || []) {
            if (!kinFits(a, x.it))
                continue;
            if (a.use)
                addRes(a.id, a.use.n, a.use.on, { kind: 'item', id: x.rec.id, uid: x.it.uid, n: itemName(rules, x.it) }, undefined, (_92 = a.n) !== null && _92 !== void 0 ? _92 : (_93 = rules.spells.get(a.spell)) === null || _93 === void 0 ? void 0 : _93.n);
        }
    }
    const bodyActs = bc ? [...(bc.actions || []), ...(bc.bonus || []), ...(bc.reactions || [])].filter((a) => !a.multi && !a.atk) : [];
    for (const a of bodyActs)
        if (a.use)
            addRes(a.id, a.use.n, a.use.on, { kind: 'creature', id: bc.id, n: bc.n }, undefined, a.n);
    for (const k of bag.keys('back.')) {
        const m = /^back\.(.+)\.([a-z-]+)$/.exec(k);
        const r = m && res[m[1]];
        if (!m || !r)
            continue;
        r.back = { ...(r.back || {}), [m[2]]: sum(k) };
        if (m[2] === 'short' && sum(k) >= r.max && !r.gain)
            r.on = [...new Set(['short', ...([]).concat(r.on)])];
    }
    for (const k of bag.keys('uses.')) {
        const r = res[k.slice(5)];
        if (r)
            Object.assign(r, { max: r.max + sum(k), left: Math.max(0, r.max + sum(k) - r.used) });
    }
    for (const k of bag.keys('free.')) {
        const id = k.slice(5);
        if (res[id] && flag(k))
            Object.assign(res[id], { free: true, left: Math.max(res[id].left, res[id].max) });
    }
    const charges = {};
    for (const x of items) {
        const ch = chargesOf(x.rec);
        if (!ch)
            continue;
        const max = (_94 = calc(ch.max, { kind: 'item', id: x.rec.id })) !== null && _94 !== void 0 ? _94 : 0;
        charges[x.it.uid] = { uid: x.it.uid, id: x.rec.id, max, used: (_95 = x.it.ch) !== null && _95 !== void 0 ? _95 : 0, left: Math.max(0, max - ((_96 = x.it.ch) !== null && _96 !== void 0 ? _96 : 0)), back: ch.back, on: ch.on, ...(ch.ever ? { ever: ch.ever, sum: (_97 = x.it.sum) !== null && _97 !== void 0 ? _97 : 0 } : {}), ...(ch.full ? { full: ch.full } : {}) };
    }
    const critRange = (_98 = least('crit.range')) !== null && _98 !== void 0 ? _98 : 20;
    const critOf = (c, at = 20) => { var _a; return Math.min(at, (_a = least('crit.range', c)) !== null && _a !== void 0 ? _a : 20); };
    const oppTwice = (_99 = bag.get('dmg.twice.opp')[0]) === null || _99 === void 0 ? void 0 : _99.src.n;
    const monkWeapon = (x) => {
        var _a, _b, _c;
        const wp = x.weapon;
        const id = (_b = (_a = x.rec) === null || _a === void 0 ? void 0 : _a.id) !== null && _b !== void 0 ? _b : (_c = x.base) === null || _c === void 0 ? void 0 : _c.id;
        const props = new Set(wp.props || []);
        return id === 'shortsword' || (wp.cat === 'simple' && wp.range === 'melee' && !props.has('two-handed') && !props.has('heavy')) || (!!id && flag(`monk.weapon.${id}`));
    };
    const isKensei = (x) => { var _a, _b; return [(_a = x.rec) === null || _a === void 0 ? void 0 : _a.id, (_b = x.base) === null || _b === void 0 ? void 0 : _b.id].some((id) => !!id && flag(`monk.weapon.${id}`)); };
    const monkish = bag.byKey.has('x.martial');
    if (heldWeapons.some((x) => x.weapon.range === 'melee' && isKensei(x)))
        wield.add('kensei');
    const asWords = new Set([...live.flatMap((o) => (o.f.acts || []).map((a) => { var _a, _b; return (_b = (_a = a.eff) === null || _a === void 0 ? void 0 : _a.weapon) === null || _b === void 0 ? void 0 : _b.as; })), ...selfEff.map((e) => { var _a; return (_a = e.eff.weapon) === null || _a === void 0 ? void 0 : _a.as; })].filter(Boolean));
    const itemWords = (marked, x) => {
        const item = Object.fromEntries([...asWords].map((w) => [w, !!x && marked.get(w) === x.it.uid]));
        if (monkish)
            Object.assign(item, { kensei: !!x && isKensei(x), monk: !!x && monkWeapon(x) });
        return Object.keys(item).length ? { item } : {};
    };
    const ofItem = (k, x) => {
        const { item } = (itemWords(marked, x));
        return bag.hints.filter((e) => e.k === k && e.ask.every((a) => a.startsWith('item:') && (item === null || item === void 0 ? void 0 : item[a.slice(5)])));
    };
    const perOf = (x) => Math.max(0, ...ofItem('attacks', x).map(val));
    const martialDie = heldWeapons.every(monkWeapon) ? most('martial.die') : undefined;
    const attacks = [];
    const withExtra = (list) => (list.length ? { extra: list } : {});
    const off = rules.play.offhand;
    const twfHeavy = flag('twf.heavy'), twfOff = flag('twf.off');
    const twfFits = (x, main = false) => {
        const pr = x.weapon.props || [];
        const needLight = main ? off.mainLight : off.light;
        return (!off.melee || x.weapon.range === 'melee') && !pr.includes('two-handed') && (!needLight || pr.includes('light') || twfHeavy || (twfOff && !main && x.weapon.range === 'melee') || flag('weapon.light', { uid: x.it.uid }));
    };
    const eqOf = (x) => { var _a; return (_a = x.it.eq) !== null && _a !== void 0 ? _a : (x.it.away && x.it.away !== 'bag' ? x.it.away : undefined); };
    const mainHeld = items.filter((x) => x.weapon && (eqOf(x) === 'main' || eqOf(x) === 'both'));
    const twfWhy = (x) => {
        const nm = (y) => { var _a, _b, _c, _d, _e; return (_e = (_d = (_b = (_a = y.rec) === null || _a === void 0 ? void 0 : _a.n) !== null && _b !== void 0 ? _b : (_c = y.base) === null || _c === void 0 ? void 0 : _c.n) !== null && _d !== void 0 ? _d : y.it.name) !== null && _e !== void 0 ? _e : 'оружие'; };
        if (off.melee && x.weapon.range !== 'melee')
            return 'Второй удар бонусным действием бывает только оружием ближнего боя. Сейчас этим оружием бьют действием «Атака».';
        if (!twfFits(x))
            return `Для второго удара бонусным действием во второй руке нужно лёгкое оружие: кинжал, короткий меч, ручной топор. «${nm(x)}» бьёт действием «Атака». Не лёгкое можно с чертой «Использование двух оружий».`;
        if (!mainHeld.some((m) => twfFits(m, true))) {
            const m = mainHeld[0];
            if (m.it.eq === 'both')
                return `«${nm(m)}» держат двумя руками: второго удара нет. Возьмите его одной рукой на «Экипировке».`;
            return off.melee && m.weapon.range !== 'melee' ? `Второй удар бонусным действием бывает после атаки рукопашным оружием, а «${nm(m)}» дальнобойное. Сейчас оружием второй руки бьют действием «Атака».`
                : twfOff ? `Не лёгким может быть только оружие второй руки. Возьмите лёгкое оружие в основную руку, а «${nm(m)}» во вторую.`
                    : `Для второго удара бонусным действием и в основной руке нужно лёгкое оружие: кинжал, короткий меч, ручной топор. Не лёгкое можно с чертой «Использование двух оружий». Сейчас оружием второй руки бьют действием «Атака».`;
        }
        return '';
    };
    const masteryOf = (x) => {
        var _a, _b, _c;
        const kinds = [x.it.id, x.it.base, baseOf(x), x.weapon.like, ...(x.cat === 'staff' ? ['quarterstaff'] : [])];
        const id = kinds.find((k) => k !== undefined && flag(`mastery.${k}`));
        return id === undefined ? undefined : (_a = x.weapon.mastery) !== null && _a !== void 0 ? _a : (_c = (_b = rules.items.get(id)) === null || _b === void 0 ? void 0 : _b.weapon) === null || _c === void 0 ? void 0 : _c.mastery;
    };
    const marked = new Map(selfEff.filter((e) => { var _a; return (_a = e.eff.weapon) === null || _a === void 0 ? void 0 : _a.as; }).map((e) => { var _a, _b, _c; return [e.eff.weapon.as, (_c = (_b = (_a = e.a.opts) === null || _a === void 0 ? void 0 : _a.uid) !== null && _b !== void 0 ? _b : heldUid) !== null && _c !== void 0 ? _c : '']; }));
    const oldReady = !items.some((x) => x.weapon && x.it.rdy !== undefined);
    const byAb = (e) => { var _a, _b, _c, _d, _e, _f; return (_e = (_b = (_a = /^mod\.(\w{3})$/.exec(String(e.v))) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : (_d = casting[(_c = e.src) === null || _c === void 0 ? void 0 : _c.cls]) === null || _d === void 0 ? void 0 : _d.ab) !== null && _e !== void 0 ? _e : (_f = Object.values(casting).find((x1) => mod[x1.ab] === val(e))) === null || _f === void 0 ? void 0 : _f.ab; };
    for (const x of items) {
        if (!x.weapon || !allowed((_100 = x.rec) !== null && _100 !== void 0 ? _100 : x.base))
            continue;
        if (body && (!body.hold || !body.atk)) {
            denied.push({ kind: 'attack', id: x.it.uid, why: body.atk ? 'gear' : 'atk' });
            continue;
        }
        const wp = x.weapon;
        const props = new Set(wp.props || []);
        if (flag(`weapon.finesse.${(_101 = x.it.base) !== null && _101 !== void 0 ? _101 : x.it.id}`))
            props.add('finesse');
        const range = wp.range;
        if (flag('weapon.light', { uid: x.it.uid }))
            props.add('light');
        const far = range === 'melee' ? (_102 = most('weapon.thrown', { uid: x.it.uid })) !== null && _102 !== void 0 ? _102 : 0 : 0;
        if (far)
            props.add('thrown');
        const rng = far > ((_104 = (_103 = wp.rng) === null || _103 === void 0 ? void 0 : _103[0]) !== null && _104 !== void 0 ? _104 : 0) ? [far, far * 3] : wp.rng;
        const xeq = eqOf(x);
        const offWhy = xeq === 'off' && mainHeld.length ? twfWhy(x) : undefined;
        const hand = xeq === 'off' ? (offWhy === '' ? 'off' : 'main') : xeq === 'both' ? 'both' : xeq === 'main' ? 'main' : undefined;
        const opts = [range === 'ranged' ? 'dex' : 'str'];
        if (props.has('finesse'))
            opts.push(range === 'ranged' ? 'str' : 'dex');
        const monkArts = !!martialDie && monkWeapon(x);
        if (monkArts && !opts.includes('dex'))
            opts.push('dex');
        let ab = opts.reduce((best, a) => (mod[a] > mod[best] ? a : best), opts[0]);
        let abv = mod[ab];
        let abBy;
        const magic = !!((_105 = x.rec) === null || _105 === void 0 ? void 0 : _105.magic) || (local.get(x.it.uid) || []).some((e) => e.k === 'atk.magic') || !!flag('atk.magic', { uid: x.it.uid, with: (_106 = x.it.id) !== null && _106 !== void 0 ? _106 : x.it.base });
        const own = (local.get(x.it.uid) || []).some((e) => /^(atk|dmg)(\.(all|weapon|melee|ranged|melee-weapon|ranged-weapon))?$/.test(e.k) && val(e) > 0);
        const mine = { uid: x.it.uid, magic, bonus: own, weapon: props, with: (_107 = x.it.id) !== null && _107 !== void 0 ? _107 : x.it.base, ...(baseOf(x) !== undefined ? { base: baseOf(x) } : {}) };
        const wt = (_108 = Object.keys(D.DAMAGE).find((t) => flag(`weapon.type.${t}`, mine))) !== null && _108 !== void 0 ? _108 : (flag('weapon.storm', mine) ? (_109 = STORM[wp.t]) !== null && _109 !== void 0 ? _109 : wp.t : wp.t);
        if (range === 'melee') {
            for (const e of [...bag.get('weapon.ab', mine, hpOk), ...ofItem('weapon.ab', x)]) {
                const v = val(e);
                if (v > abv) {
                    abv = v;
                    ab = 'spell';
                    abBy = byAb(e);
                }
            }
        }
        const farE = [...bag.get('weapon.ab.ranged', mine, hpOk), ...ofItem('weapon.ab.ranged', x)].reduce((a, e) => (a && val(a) >= val(e) ? a : e), undefined);
        const farAb = farE ? val(farE) : -99;
        if (range === 'ranged' && farAb > abv) {
            abv = farAb;
            ab = 'spell';
            abBy = byAb(farE);
        }
        const prof = weaponProf(x);
        const atkSet = new Set(['weapon', range]);
        const ctx = { uid: x.it.uid, atk: atkSet, weapon: props, ab: ab === 'spell' ? undefined : ab, prof, magic, bonus: own, type: [wt], with: (_110 = x.it.id) !== null && _110 !== void 0 ? _110 : x.it.base, ...(baseOf(x) !== undefined ? { base: baseOf(x) } : {}) };
        const loc = (local.get(x.it.uid) || []).filter(hpOk);
        const plus = (k) => [k, ...['all', 'weapon', range, `${range}-weapon`].map((t) => `${k}.${t}`)];
        const locSum = (k) => loc.filter((e) => plus(k).includes(e.k)).reduce((s, e) => s + val(e), 0);
        const locExtra = loc.filter((e) => /^dmg\.dice\./.test(e.k) && plus('dmg.dice').includes(e.k) && fitsRoll(e, ctx)).map((e) => {
            var _a;
            const d = dice(e.v, e.src);
            const t = Array.isArray(e.t) ? undefined : (_a = e.t) !== null && _a !== void 0 ? _a : wt;
            return d && d !== '0' ? { d, ...(t ? { t } : {}), from: e.src.id, ...(e.src.n ? { n: e.src.n } : {}) } : null;
        }).filter(Boolean);
        const atkBonus = ['all', 'weapon', range, `${range}-weapon`].reduce((s, t) => s + sum(`atk.${t}`, ctx), 0) + locSum('atk');
        const dmgBonus = ['all', 'weapon', range, `${range}-weapon`].reduce((s, t) => s + sum(`dmg.${t}`, ctx), 0) + locSum('dmg');
        let die = toDice(hand === 'both' && wp.vers ? wp.vers : wp.d, {});
        const dieFor = bag.get('weapon.die', mine, hpOk);
        const minDie = range === 'melee' && dieFor.length ? Math.max(...dieFor.map(val)) : undefined;
        if (minDie && die.dice.length === 1 && die.dice[0].d < minDie)
            die = { dice: [{ n: die.dice[0].n, d: minDie }], k: die.k };
        const dieAs = range === 'melee' ? bag.get('weapon.dice', mine, hpOk).map((e) => dice(e.v, e.src)).find(Boolean) : undefined;
        if (dieAs)
            die = { dice: toDice(dieAs, {}).dice, k: die.k };
        if (monkArts && martialDie && die.dice.length === 1 && die.dice[0].n === 1 && die.dice[0].d < martialDie)
            die = { dice: [{ n: 1, d: martialDie }], k: die.k };
        const diceMul = bag.get('weapon.dice.mul', mine, hpOk).reduce((s, e) => s * val(e), 1);
        if (diceMul > 1)
            die = { dice: die.dice.map((x1) => ({ ...x1, n: x1.n * diceMul })), k: die.k };
        const offDry = !off.dmgMod && !flag('dmg.offhand.mod');
        const offNoMod = hand === 'off' && offDry;
        const abDmg = offNoMod ? Math.min(0, abv) : abv;
        const mast = masteryOf(x);
        const needDry = !offNoMod && (mast === 'cleave' || (off.swap && !!shieldIt && offDry && twfFits(x)));
        let thr;
        if (range === 'melee') {
            const impro = !props.has('thrown');
            const tAb0 = impro ? 'dex' : ab === 'spell' ? opts.reduce((best, a) => (mod[a] > mod[best] ? a : best), opts[0]) : ab;
            const tAb = farAb > mod[tAb0] ? 'spell' : tAb0;
            const tProf = impro ? flag('improvised.prof') : prof;
            const tKeys = ['all', 'weapon', 'ranged', 'ranged-weapon'];
            const tctx = { uid: x.it.uid, atk: new Set(['weapon', 'ranged', 'throw']), weapon: impro ? new Set() : props, ab: tAb === 'spell' ? undefined : tAb, prof: tProf, bonus: own, type: [wt], with: (_111 = x.it.id) !== null && _111 !== void 0 ? _111 : x.it.base, ...(baseOf(x) !== undefined ? { base: baseOf(x) } : {}) };
            const tPlus = (k) => [k, ...tKeys.map((t) => `${k}.${t}`)];
            const tLoc = (k) => (impro ? 0 : loc.filter((e) => tPlus(k).includes(e.k)).reduce((s, e) => s + val(e), 0));
            let tDie = toDice(impro ? '1d4' : wp.d, {});
            if (diceMul > 1)
                tDie = { dice: tDie.dice.map((x1) => ({ ...x1, n: x1.n * diceMul })), k: tDie.k };
            if (!impro && monkArts && martialDie && tDie.dice.length === 1 && tDie.dice[0].n === 1 && tDie.dice[0].d < martialDie)
                tDie = { dice: [{ n: 1, d: martialDie }], k: tDie.k };
            const tAbv = tAb === 'spell' ? farAb : mod[tAb];
            const tAbDmg = offNoMod ? Math.min(0, tAbv) : tAbv;
            const tLocExtra = impro ? [] : loc.filter((e) => /^dmg\.dice\./.test(e.k) && tPlus('dmg.dice').includes(e.k) && fitsRoll(e, tctx)).map((e) => {
                var _a;
                const d = dice(e.v, e.src);
                const t = Array.isArray(e.t) ? undefined : (_a = e.t) !== null && _a !== void 0 ? _a : wt;
                return d && d !== '0' ? { d, ...(t ? { t } : {}), from: e.src.id, ...(e.src.n ? { n: e.src.n } : {}) } : null;
            }).filter(Boolean);
            thr = {
                impro, ab: tAb, ...(tAb === 'spell' ? { abBy: byAb(farE) } : {}), prof: tProf, rng: impro ? [20, 60] : rng,
                hit: tAbv + (tProf ? pb : 0) + tKeys.reduce((s, t) => s + sum(`atk.${t}`, tctx), 0) + tLoc('atk'),
                dmg: diceText({ dice: tDie.dice, k: tDie.k + tAbDmg + tKeys.reduce((s, t) => s + sum(`dmg.${t}`, tctx), 0) + tLoc('dmg') }),
                crit: Math.min(critOf(tctx), ...(impro ? [] : loc.filter((e) => e.k === 'crit.range').map(val))), critDice: sum('crit.dice', tctx) + (impro ? 0 : locSum('crit.dice')),
                ...withExtra([...extraDice(tKeys, tctx), ...tLocExtra]),
                ...(flag('power.attack', tctx) ? { power: true } : {}),
                ...(mast ? { mod: tAbv } : {}),
                ...(needDry ? { dry: diceText({ dice: tDie.dice, k: tDie.k + Math.min(0, tAbv) + tKeys.reduce((s, t) => s + sum(`dmg.${t}`, tctx), 0) + tLoc('dmg') }) } : {}),
            };
        }
        attacks.push({
            with: (_113 = (_112 = x.it.id) !== null && _112 !== void 0 ? _112 : x.it.base) !== null && _113 !== void 0 ? _113 : x.it.uid, ...(baseOf(x) !== undefined ? { base: baseOf(x) } : {}), uid: x.it.uid, n: itemName(rules, x.it), kind: 'weapon', range,
            hit: abv + (prof ? pb : 0) + atkBonus,
            dmg: wp.d === '0' ? '0' : diceText({ dice: die.dice, k: die.k + abDmg + dmgBonus }),
            t: wt, ab, ...(ab === 'spell' && abBy ? { abBy } : {}), prof, eq: x.it.eq, hand, props: [...props],
            ...(mast ? { mastery: mast, mod: abv } : {}),
            ...(needDry ? { dry: diceText({ dice: die.dice, k: die.k + Math.min(0, abv) + dmgBonus }) } : {}),
            ...(x.it.eq || x.it.rdy || (oldReady && x.it.rdy === undefined) ? { ready: true } : {}),
            ...(x.it.away ? { away: x.it.away } : {}),
            ...(xeq !== 'main' && xeq !== 'both' && twfFits(x) ? { twfOff: true, ...(twfOff ? { twfMore: true } : {}) } : {}),
            ...(thr ? { throw: thr } : {}),
            ...(xeq === 'main' && twfFits(x, true) ? { twfMain: true } : {}),
            ...(offWhy ? { twfNo: offWhy } : {}),
            ...(offNoMod ? { offNoMod: true } : {}),
            ...(props.has('reload') && charges[x.it.uid] ? { mag: { left: charges[x.it.uid].left, max: charges[x.it.uid].max } } : {}),
            ...(wp.ammo && !props.has('reload') ? ammoRow(hero, rules, wp.ammo, !!flag('ammo.none', ctx)) : {}),
            ...(props.has('loading') && !flag('loading.none', ctx) ? { one: 'loading' } : ctx.with === 'net' || ctx.base === 'net' ? { one: 'net' } : {}),
            reach: range === 'melee' ? (props.has('reach') ? 10 : 5) + sum('reach') : undefined, rng,
            crit: Math.min(critOf(ctx), ...loc.filter((e) => e.k === 'crit.range').map(val)), critDice: sum('crit.dice', ctx) + locSum('crit.dice'),
            magic: !!((_114 = x.rec) === null || _114 === void 0 ? void 0 : _114.magic) || flag('atk.magic', ctx) || loc.some((e) => e.k === 'atk.magic'),
            ...withExtra([...extraDice(['all', 'weapon', range, `${range}-weapon`], ctx), ...locExtra]),
            ...(flag('power.attack', ctx) ? { power: true } : {}),
            ...(flag('dmg.savage', ctx) ? { savage: true } : {}),
            ...(range === 'melee' && oppTwice ? { oppTwice } : {}),
            ...(flag('weapon.returns', ctx) ? { returns: true } : {}),
            ...(own ? { bonus: true } : {}),
            ...(perOf(x) > Math.max(1, (_115 = most('attacks')) !== null && _115 !== void 0 ? _115 : 1) ? { per: perOf(x) } : {}),
            ...(monkArts ? { monk: true } : {}),
            ...itemWords(marked, x),
        });
    }
    const inUse = attacks.filter((a) => a.mastery && a.ready && !a.away).sort((p, q) => Number(!p.eq) - Number(!q.eq));
    hitMod = (_118 = (_117 = ((_116 = inUse.find((a) => a.mastery === 'topple' || a.mastery === 'graze')) !== null && _116 !== void 0 ? _116 : inUse[0])) === null || _117 === void 0 ? void 0 : _117.mod) !== null && _118 !== void 0 ? _118 : Math.max(mod.str, mod.dex);
    if (!body || (body.atk && (!bc || (body.self && martialDie) || !(bc.actions || []).some((a) => a.atk)))) {
        const grown = bag.get('unarmed.ab', undefined, hpOk).reduce((a, e) => (a && val(a) >= val(e) ? a : e), undefined);
        const abOpts = [...(grown ? [] : ['str']), ...(martialDie ? ['dex'] : []), ...D.ABILITIES.filter((a) => flag(`unarmed.ab.${a}`))];
        const own = abOpts.reduce((best, a) => (mod[a] > mod[best] ? a : best), abOpts[0]);
        const spelled = !!grown && !(own && mod[own] > val(grown));
        const uab = spelled ? 'spell' : own;
        const uv = spelled ? val(grown) : mod[own];
        const ut = Object.keys(D.DAMAGE).reverse().find((t) => flag(`unarmed.type.${t}`)) || (flag('weapon.storm') ? 'snd' : 'blunt');
        const ctx = { atk: new Set(['melee', 'weapon', 'unarmed']), ab: spelled ? undefined : uab, prof: true, type: [ut] };
        const keys = ['all', 'weapon', 'melee', 'melee-weapon', 'unarmed'];
        const ud = Math.max((_119 = most('unarmed.die', ctx)) !== null && _119 !== void 0 ? _119 : 0, martialDie !== null && martialDie !== void 0 ? martialDie : 0) || undefined;
        const natural = selfEff.map((e) => { var _a; return (_a = (e.eff.pick || []).find((w) => { var _a; return w.id === ((_a = e.a.opts) === null || _a === void 0 ? void 0 : _a.way) && (w.mods || []).some((m) => m.k === 'unarmed.die'); })) === null || _a === void 0 ? void 0 : _a.n; }).find(Boolean);
        attacks.push({
            with: 'unarmed', kind: 'unarmed', range: 'melee', reach: 5 + sum('reach') + sum('unarmed.reach'), ab: uab, ...(spelled ? { abBy: byAb(grown) } : {}), prof: true,
            hit: uv + pb + keys.reduce((s, t) => s + sum(`atk.${t}`, ctx), 0),
            dmg: ud ? diceText({ dice: [{ n: 1, d: ud }], k: uv + keys.reduce((s, t) => s + sum(`dmg.${t}`, ctx), 0) })
                : diceText({ dice: [], k: Math.max(0, 1 + uv + keys.reduce((s, t) => s + sum(`dmg.${t}`, ctx), 0)) }),
            t: ut, crit: critOf(ctx), critDice: 0, magic: flag('atk.magic', ctx),
            ...(natural ? { nat: natural } : {}),
            ...withExtra(extraDice(keys, ctx)),
            ...(flag('dmg.savage', ctx) ? { savage: true } : {}),
            ...itemWords(marked),
        });
    }
    const farOf = (id, ctx) => {
        var _a;
        const base = (_a = rules.spells.get(id)) === null || _a === void 0 ? void 0 : _a.range;
        const m = bag.get('spell.range', ctx, hpOk).reduce((a, e) => Math.max(a, val(e)), 0);
        const had = typeof base === 'number' ? base : 0;
        const add = had >= 10 ? bag.get('spell.range.add', ctx, hpOk).reduce((a, e) => a + val(e), 0) : 0;
        const far = (Math.max(had, m) + add) * bag.get('spell.range.mul', ctx, hpOk).reduce((a, e) => a * val(e), 1);
        return far > had ? far : undefined;
    };
    const ctxOf = (s, rec) => ({ spell: true, spellId: s.id, cls: s.cls, lvl: rec.lvl, school: rec.school, has: new Set(rec.atk ? ['atk'] : []) });
    const atkSeen = new Set();
    const shotNow = (_120 = hero.state) === null || _120 === void 0 ? void 0 : _120.shot;
    let shot;
    for (const s of ([...spellList, ...(shotNow ? [{ ...shotNow.own, id: shotNow.spell, shot: true }] : [])])) {
        const rec = rules.spells.get(s.id);
        if (!rec || !(rec.atk || rec.dmg))
            continue;
        if (!s.shot && atkSeen.has(`${s.id}|${s.cls}`))
            continue;
        atkSeen.add(`${s.id}|${s.cls}`);
        const at = s.shot ? shotNow.slot : rec.lvl && ((_121 = s.slot) !== null && _121 !== void 0 ? _121 : (pact && pact.lvl > rec.lvl && pact.cls === s.cls && !slots.some((x) => x.lvl >= rec.lvl && x.max > 0) ? pact.lvl : rec.lvl));
        const ow = ({ kind: 'spell', id: s.id, cls: s.cls, ...(s.lent ? { ab: s.ab } : {}), slot: at || undefined });
        const more = { slot: at, tier: tierOf(lvl) };
        const range = rec.atk ? (rec.atk.startsWith('melee') ? 'melee' : 'ranged') : undefined;
        const has = new Set([rec.save && 'save', rec.atk && 'atk', rec.dmg && 'dmg', rec.heal && 'heal', rec.conc && 'conc', rec.range === 'touch' && 'touch'].filter(Boolean));
        const rep = rec.rep !== undefined ? calc(rec.rep, ow, more) : null;
        const dmg = (rec.dmg || []).filter((d) => !(d.up && at <= rec.lvl)).map((d) => {
            const t = Array.isArray(d.t) ? d.t : subst(d.t);
            const ctx = { spell: true, spellId: s.id, cls: s.cls, lvl: rec.lvl, school: rec.school, type: Array.isArray(t) ? t : [t], has, atk: range ? new Set(['spell', range]) : undefined };
            const keys = ['all', 'spell', ...(range ? [range, `${range}-spell`] : [])];
            const plus = keys.flatMap((k) => bag.get(`dmg.${k}`, ctx, hpOk)).filter((e) => !(e.once === 'cast' && rep && rep > 1)).reduce((acc, e) => acc + val(e), 0);
            return { d: dice(d.d, ow, more, plus), t };
        });
        const own = (_122 = spellList.find((x) => x.id === s.id && x.time)) === null || _122 === void 0 ? void 0 : _122.time;
        const row = {
            with: s.id, kind: 'spell', cls: s.cls, lvl: rec.lvl, range,
            ...(!s.shot && own ? { cost: own } : {}),
            hit: rec.atk ? s.atk : undefined,
            dc: rec.save ? s.dc : undefined, save: (_123 = rec.save) === null || _123 === void 0 ? void 0 : _123.ab, full: ((_124 = rec.save) === null || _124 === void 0 ? void 0 : _124.full) || undefined, half: ((_125 = rec.save) === null || _125 === void 0 ? void 0 : _125.half) || (rec.lvl === 0 && rec.save && rec.dmg && flag('save.half.cantrip')) || undefined,
            far: farOf(s.id, ctxOf(s, rec)),
            dmg: dmg.map((d) => d.d).join(' + ') || undefined,
            t: dmg.length === 1 ? dmg[0].t : dmg.map((d) => d.t),
            rep: rep !== null && rep !== void 0 ? rep : undefined,
            crit: rec.atk ? critOf({ spell: true, spellId: s.id, cls: s.cls, lvl: rec.lvl, school: rec.school, atk: new Set(range ? ['spell', range] : ['spell']), weapon: new Set() }, rec.critAt) : undefined,
        };
        if (s.shot)
            shot = { ...row, slot: at, own: shotNow.own };
        else
            attacks.push(row);
    }
    const attacksPerAction = Math.max(1, (_126 = most('attacks')) !== null && _126 !== void 0 ? _126 : 1);
    const acts = [];
    const laterHeal = (ow) => {
        const rec = ow.kind === 'spell' ? rules.spells.get(ow.id) : null;
        if (!rec)
            return { plus: 0, full: false };
        const c = { spell: true, spellId: rec.id, cls: ow.cls, lvl: rec.lvl, school: rec.school, has: new Set(['heal']) };
        return { plus: bag.get('heal.spell', c, hpOk).filter((e) => { var _a; return !e.once && !/\dd\d/.test(String((_a = e.v) !== null && _a !== void 0 ? _a : '')); }).reduce((s, e) => { var _a, _b, _c; return s + ((_c = calc((_a = e.v) !== null && _a !== void 0 ? _a : 1, { ...e.src, slot: (_b = ow.slot) !== null && _b !== void 0 ? _b : rec.lvl })) !== null && _c !== void 0 ? _c : 0); }, 0), full: flag('heal.max', c) };
    };
    const actView = (a, ow) => {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w;
        const out = ({ id: a.id, n: (_a = a.n) !== null && _a !== void 0 ? _a : (_c = (_b = rules.acts.get(a.id)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.n, cost: a.cost, when: a.when, src: ow, hook: a.hook });
        const paySlot = (a.pay || []).find((p) => p.slot !== undefined);
        if (paySlot) {
            ow = { ...ow, slot: typeof paySlot.slot === 'number' ? paySlot.slot : 1 };
            out.bySlot = true;
        }
        const payRes = (a.pay || []).find((p) => p.res !== undefined);
        if (payRes) {
            const have = [payRes.res].flat().filter((id) => res[id]);
            if (have.length && res[have[0]].die !== undefined)
                ow = { ...ow, die: res[have[0]].die };
            if (have.length > 1)
                out.byPool = have;
        }
        if ((a.pay || []).some((p) => p.hd !== undefined))
            ow = { ...ow, die: Math.max(0, ...Object.entries(hd).filter(([, v]) => v.max > v.used).map(([d]) => Number(d))) || Math.max(...Object.keys(hd).map(Number)) };
        if (ow.die === undefined && (a.dmg || []).some((d) => d.t === 'weapon' && /\(die\)/.test(String(d.d))))
            ow = { ...ow, die: Number((_f = (_e = /d(\d+)/.exec(((_d = heldWeapons[0]) === null || _d === void 0 ? void 0 : _d.weapon.d) || '')) === null || _e === void 0 ? void 0 : _e[1]) !== null && _f !== void 0 ? _f : 6) };
        const flow = inFlow(a, (_g = st.turn) === null || _g === void 0 ? void 0 : _g.used, ownerLvl(ow), (f) => { var _a; return (_a = calc(f, ow)) !== null && _a !== void 0 ? _a : 0; });
        if (flow)
            Object.assign(out, { cost: 'free', flow: a.within.by });
        if (a.use)
            out.res = a.id;
        if (((_h = a.check) === null || _h === void 0 ? void 0 : _h.skill) === 'cast')
            out.check = { ...a.check, skill: (ow.cls && ((_j = casting[ow.cls]) === null || _j === void 0 ? void 0 : _j.ab)) || ((_k = Object.values(casting).sort((x, y) => y.dc - x.dc)[0]) === null || _k === void 0 ? void 0 : _k.ab) || 'int' };
        if ((_l = a.check) === null || _l === void 0 ? void 0 : _l.act) {
            const b = basicAct(rules, a.check.act);
            out.check = (b === null || b === void 0 ? void 0 : b.rolls) ? { ...a.check, skill: b.rolls.skills } : { skill: a.check.skill };
        }
        if (a.pay && !flow)
            out.pay = a.pay.map((p) => ({ ...p, ...(p.also && !res[p.res] && res[p.also] ? { res: p.also } : {}), n: p.n === undefined ? 1 : p.n, ...(typeof p.max === 'string' ? { max: calc(p.max, ow) } : {}) }));
        if (a.if) {
            const ok = splitIf(a.if, sctx, subst);
            out.ok = ok !== null && hpOk((ok));
        }
        if (a.trial)
            out.trial = { ab: a.trial.ab, dc: calc(a.trial.dc, ow) };
        if (a.save) {
            const c = ow.cls ? casting[ow.cls] : undefined;
            const later = typeof a.save.dc === 'string' && /\b(dmg|n|used)\b/.test(a.save.dc);
            out.save = {
                ab: subst(a.save.ab),
                dc: later ? null : a.save.dc === undefined || a.save.dc === 'spell' ? (_m = c === null || c === void 0 ? void 0 : c.dc) !== null && _m !== void 0 ? _m : (_o = bestCast(Object.values(casting))) === null || _o === void 0 ? void 0 : _o.dc : calc(a.save.dc, ow),
                half: a.save.half, ...(a.save.full ? { full: true } : {}), ...(a.save.fail ? { fail: a.save.fail } : {}), ...(later ? { dcF: a.save.dc } : {}),
            };
        }
        if (a.hook === 'contest' && rules.play.grapple.how === 'save')
            out.save = grabSave({ mod, pb }, a.id);
        const ownDc = ow.kind === 'item' && typeof a.dc === 'number' ? a.dc : undefined;
        if (typeof a.ab === 'string' && a.ab.startsWith('$'))
            out.ab = subst(a.ab);
        const spellSave = a.spell && (a.ab || ownDc !== undefined) && ((_p = a.tgt) === null || _p === void 0 ? void 0 : _p.self) !== 'only' ? (_q = rules.spells.get(a.spell)) === null || _q === void 0 ? void 0 : _q.save : undefined;
        if (spellSave && !a.save)
            out.save = { ab: spellSave.ab, dc: ownDc !== null && ownDc !== void 0 ? ownDc : 8 + pb + mod[(_r = out.ab) !== null && _r !== void 0 ? _r : a.ab], half: spellSave.half, ...(spellSave.full ? { full: true } : {}) };
        const byN = (f) => typeof f === 'string' && /\bn\b/.test(f) && (a.pay || []).some((p) => p.n === 'n' || p.charges === 'n' || p.hd === 'n');
        const dType = (_s = typeBy(a, st)) !== null && _s !== void 0 ? _s : ow.type;
        const told = (f) => (!!a.upTo && /\bn\b/.test(String(f))) || (a.when === 'cast' && ow.slot === undefined && /\bslot\b/.test(String(f)));
        if (a.dmg)
            out.dmg = a.dmg.map((d) => ({ d: byN(d.d) ? d.d : told(d.d) ? null : dice(d.d, ow), t: Array.isArray(d.t) ? (dType && d.t.includes(dType) ? dType : d.t) : kindsOf(subst, d.t) }));
        if (a.asHit)
            out.dmg = [...(((_t = asHitOf(a, attacks)) === null || _t === void 0 ? void 0 : _t.dmg) || []), ...(out.dmg || [])];
        if (a.heal) {
            const more = laterHeal(ow);
            out.heal = told(a.heal) ? null : byN(a.heal) ? a.heal + (more.plus ? ` + ${more.plus}` : '') : dice(a.heal, ow, undefined, more.plus);
            if (more.plus)
                out.healPlus = more.plus;
            if (more.full)
                out.healFull = true;
        }
        if (a.thp && (!a.thpBy || ((_u = sctx.own) === null || _u === void 0 ? void 0 : _u.has(a.thpBy))))
            out.thp = told(a.thp) ? null : byN(a.thp) ? a.thp : dice(a.thp, ow);
        if (a.roll) {
            try {
                out.roll = diceText(toDice(subst(a.roll), a.usedOf ? (k) => { var _a; return (k === 'used' ? ((_a = st.res) === null || _a === void 0 ? void 0 : _a[a.usedOf]) || 0 : varsFor(ow)(k)); } : varsFor(ow)));
                if (a.rollAdv)
                    out.rollAdv = true;
            }
            catch (_x) {
                out.roll = null;
            }
        }
        if (a.area)
            out.area = subst(a.area);
        if (a.range !== undefined)
            out.range = a.range;
        if (a.form) {
            const f = a.form;
            out.form = { kind: f.kind, type: (_v = f.from) === null || _v === void 0 ? void 0 : _v.type, ...(((_w = f.from) === null || _w === void 0 ? void 0 : _w.types) ? { types: f.from.types } : {}), cr: calc(f.cr, ow), swim: f.swim !== undefined ? !!calc(f.swim, ow) : undefined, fly: f.fly !== undefined ? !!calc(f.fly, ow) : undefined, hours: f.hours !== undefined ? calc(f.hours, ow) : undefined };
        }
        if (a.spell)
            out.spell = a.spell;
        if (a.summon)
            out.summon = { ...a.summon, ...(a.summon.thp !== undefined ? { thp: dice(a.summon.thp, ow) } : {}) };
        if (a.cond)
            out.cond = a.cond;
        return out;
    };
    const barred = (a, ow, from) => {
        const why = body ? bodyAct(body, a, ow, rules, sctx, { from, spells: spellList.length > 0 }) : '';
        if (why)
            denied.push({ kind: 'act', id: a.id, why });
        return !!why;
    };
    for (const o of owned) {
        const ow = ownerOf(o);
        for (const a of o.f.acts || []) {
            if ((a.at && ownerLvl(ow) < a.at) || (a.till && ownerLvl(ow) > a.till))
                continue;
            if (!barred(a, ow))
                acts.push(actView(a, ow));
        }
    }
    for (const a of bodyActs) {
        const v = actView(a, { kind: 'creature', id: bc.id, n: bc.n });
        if (a.recharge)
            v.recharge = { at: a.recharge, ready: !(st.form.rc || []).includes(a.id) };
        if (a.note)
            v.note = a.note;
        acts.push(v);
    }
    const stowed = new Set(usesOf(hero, rules).filter((x) => !x.on).map((x) => x.it.uid));
    for (const a of attacks)
        if (a.mag && !a.ready)
            stowed.add(a.uid);
    const lent = (a) => { var _a, _b; return ({ n: (_a = a.n) !== null && _a !== void 0 ? _a : (_b = rules.spells.get(a.spell)) === null || _b === void 0 ? void 0 : _b.n, ...(a.dc !== undefined ? { dc: a.dc } : {}), ...(a.hit !== undefined ? { hit: a.hit } : {}), ...(a.slot !== undefined ? { slot: a.slot } : {}) }); };
    for (const x of items) {
        const list = itemActs(x);
        if (!itemOn(x) && !list.length) {
            if (body0 && !body0.gear)
                for (const a of ((_127 = x.rec) === null || _127 === void 0 ? void 0 : _127.acts) || [])
                    denied.push({ kind: 'act', id: a.id, why: 'gear' });
            continue;
        }
        for (const a of list) {
            if (!kinFits(a, x.it) || barred(a, { kind: 'item', id: x.rec.id }))
                continue;
            const v = { ...actView(a, { kind: 'item', id: x.rec.id, uid: x.it.uid, n: itemName(rules, x.it) }), item: x.it.uid, ...(stowed.has(x.it.uid) ? { stow: true } : {}) };
            if (a.spell)
                Object.assign(v, lent(a));
            acts.push(v);
        }
    }
    const firstCost = (a, on) => {
        var _a, _b, _c, _d;
        const did = !!((_b = (_a = on.opts) === null || _a === void 0 ? void 0 : _a.did) === null || _b === void 0 ? void 0 : _b.includes(a.id));
        return { ...((a.first === 'free' || (a.first === 'cast' && ((_c = st.turn) === null || _c === void 0 ? void 0 : _c.me) && ((_d = on.opts) === null || _d === void 0 ? void 0 : _d.r) === st.turn.round)) && !did ? { cost: 'free' } : {}), ...(a.first === 'only' && did ? { told: true } : {}) };
    };
    for (const e of selfEff) {
        const spent = !!((_128 = e.a.opts) === null || _128 === void 0 ? void 0 : _128.spent);
        for (const a of e.eff.acts || []) {
            if (a.way && a.way !== ((_129 = e.a.opts) === null || _129 === void 0 ? void 0 : _129.way))
                continue;
            if (e.eff.rows && !((_131 = (_130 = e.a.opts) === null || _130 === void 0 ? void 0 : _130.rows) === null || _131 === void 0 ? void 0 : _131.includes(a.id)))
                continue;
            const did = !!((_133 = (_132 = e.a.opts) === null || _132 === void 0 ? void 0 : _132.did) === null || _133 === void 0 ? void 0 : _133.includes(a.id));
            if (a.first === 'only' && did && !a.atk)
                continue;
            if ((a.next && spent) || (a.after && !spent))
                continue;
            if (barred(a, e.owner, true))
                continue;
            if (a.use && !res[a.id])
                addRes(a.id, a.use.n, a.use.on, e.owner, undefined, (_134 = a.use.name) !== null && _134 !== void 0 ? _134 : a.n, undefined, a.use.gain ? true : undefined);
            const sp = !!a.spell && e.owner.kind === 'item';
            const box = (sp || ((_135 = a.pay) === null || _135 === void 0 ? void 0 : _135.some((p) => p.charges !== undefined || p.item !== undefined))) && items.some((x) => x.it.uid === e.owner.uid) ? { item: e.owner.uid } : {};
            if (!acts.some((x) => x.id === a.id))
                acts.push({ ...actView(a, e.owner), from: e.a.id, ...(sp ? lent(a) : {}), ...box, ...firstCost(a, e.a) });
        }
    }
    for (const e of castEff) {
        for (const a of e.eff.acts || []) {
            if (a.from === 'next-turn' && ((_136 = st.turn) === null || _136 === void 0 ? void 0 : _136.me) && ((_137 = e.a.opts) === null || _137 === void 0 ? void 0 : _137.r) === st.turn.round)
                continue;
            if (a.way && a.way !== ((_138 = e.a.opts) === null || _138 === void 0 ? void 0 : _138.way))
                continue;
            if (acts.some((x) => x.id === a.id) || barred(a, e.owner, true))
                continue;
            if (a.first === 'only' && ((_140 = (_139 = e.a.opts) === null || _139 === void 0 ? void 0 : _139.did) === null || _140 === void 0 ? void 0 : _140.includes(a.id)) && !a.atk)
                continue;
            if (a.bearer === true)
                continue;
            if (a.use && !res[a.id])
                addRes(a.id, a.use.n, a.use.on, e.owner, undefined, (_141 = a.use.name) !== null && _141 !== void 0 ? _141 : a.n, undefined, a.use.gain ? true : undefined);
            acts.push({ ...actView(a, e.owner), from: e.a.id, ...firstCost(a, e.a), ...(((_142 = e.a.opts) === null || _142 === void 0 ? void 0 : _142.self) === false && a.cost !== 'auto' ? { cost: 'free' } : {}) });
        }
    }
    const hooks = {};
    for (const o of owned)
        if (o.f.hook && !(o.f.hook in hooks))
            hooks[o.f.hook] = o.f.id;
    for (const v of acts) {
        const a = (_143 = rules.acts.get(v.id)) === null || _143 === void 0 ? void 0 : _143.a;
        if (!(a === null || a === void 0 ? void 0 : a.atk) || !((_144 = a.dmg) === null || _144 === void 0 ? void 0 : _144.length) || a.cost === 'auto')
            continue;
        if (a.hit !== undefined && (!v.src || ['item', 'spell', 'creature'].includes(v.src.kind)))
            continue;
        const ow = (v.src);
        const own = a.hit !== undefined;
        const ownAb = own ? (_145 = /mod\.(str|dex|con|int|wis|cha)\b/.exec(String(a.hit))) === null || _145 === void 0 ? void 0 : _145[1] : undefined;
        const range = a.atk.startsWith('melee') ? 'melee' : 'ranged';
        const spellAtk = a.atk.endsWith('-spell');
        const props = new Set((a.props || []));
        const tOf = (d) => (Array.isArray(d.t) ? d.t[0] : subst(d.t));
        const t = tOf(a.dmg[0]);
        const keys = spellAtk ? ['all', range, `${range}-spell`] : ['all', 'weapon', range, `${range}-weapon`];
        const row = { with: v.id, act: v.id, kind: 'act', n: v.n, src: v.src, cost: a.cost, range, t, props: [...props], magic: !!a.magic };
        if (spellAtk)
            row.spell = true;
        if (v.ok === false)
            row.ok = false;
        if (a.follows)
            row.follows = a.follows;
        if (a.moreAtk)
            row.moreAtk = a.moreAtk;
        if (a.rep !== undefined)
            row.rep = (_146 = calc(a.rep, ow)) !== null && _146 !== void 0 ? _146 : 1;
        if (range === 'melee')
            row.reach = ((_147 = a.reach) !== null && _147 !== void 0 ? _147 : 5) + (spellAtk ? 0 : sum('reach'));
        const rng = (_148 = a.rng) !== null && _148 !== void 0 ? _148 : (range === 'ranged' && typeof a.range === 'number' ? [a.range, a.range] : undefined);
        if (rng && range === 'ranged')
            row.rng = rng;
        const rest = (c) => a.dmg.slice(1).map((d) => ({ d: dice(d.d, ow), t: tOf(d), from: v.id, n: v.n })).filter((x) => x.d).concat(extraDice(keys, c));
        const w = a.held && v.ok !== false ? attacks.find((x) => x.kind === 'weapon' && ['main', 'both', 'off'].includes(x.eq) && a.held.some((id) => id === x.with || id === x.base)) : undefined;
        if (w) {
            const k = toDice(w.dmg, {}).k + (w.offNoMod ? Math.max(0, (_149 = mod[w.ab]) !== null && _149 !== void 0 ? _149 : 0) : 0);
            Object.assign(row, { base: (_150 = w.base) !== null && _150 !== void 0 ? _150 : w.with, props: w.props, reach: w.reach, ab: w.ab, prof: w.prof, hit: w.hit, dmg: diceText({ dice: toDice(a.dmg[0].d, {}).dice, k }), crit: w.crit, critDice: w.critDice, magic: w.magic });
            for (const x of ['extra', 'power', 'savage'])
                if (w[x])
                    row[x] = w[x];
            if (v.dmg)
                v.dmg = [{ d: row.dmg, t }];
        }
        else if (spellAtk) {
            const cst = (ow.cls && casting[ow.cls]) || bestCast(Object.values(casting));
            const ctx = { atk: new Set(['spell', range]), weapon: new Set(), type: [t], with: v.id };
            row.hit = own ? ((_151 = calc(a.hit, ow)) !== null && _151 !== void 0 ? _151 : 0) + sum('spell.atk', { spell: true, cls: ow.cls }) : cst ? cst.atk : pb;
            if (own ? ownAb : cst)
                row.ab = own ? ownAb : cst.ab;
            row.dmg = dice(a.dmg[0].d, ow, undefined, keys.reduce((s2, k) => s2 + sum(`dmg.${k}`, ctx), 0));
            row.prof = true;
            row.crit = critOf(ctx);
            row.critDice = 0;
            Object.assign(row, withExtra(rest(ctx)));
        }
        else {
            const opts = [range === 'ranged' ? 'dex' : 'str'];
            if (props.has('finesse'))
                opts.push(range === 'ranged' ? 'str' : 'dex');
            const ab = ownAb !== null && ownAb !== void 0 ? ownAb : opts.reduce((best, x) => (mod[x] > mod[best] ? x : best), opts[0]);
            const prof = true;
            const ctxOf = (rg, ks) => ({ atk: new Set(['weapon', rg, ...(ks.includes('throw') ? ['throw'] : [])]), weapon: props, ab, prof, type: [t], with: v.id, ...(a.part ? { uid: MODEL_WEAPON } : {}) });
            const ctx = ctxOf(range, []);
            const plus = (k, ks, c) => ks.reduce((s2, x) => s2 + sum(`${k}.${x}`, c), 0);
            row.ab = ab;
            row.prof = prof;
            const abHit = own ? (_152 = calc(a.hit, ow)) !== null && _152 !== void 0 ? _152 : 0 : mod[ab] + pb;
            const abDmg = own ? 0 : mod[ab];
            row.hit = abHit + plus('atk', keys, ctx);
            row.dmg = dice(a.dmg[0].d, ow, undefined, abDmg + plus('dmg', keys, ctx));
            row.crit = critOf(ctx);
            row.critDice = sum('crit.dice', ctx);
            row.magic = row.magic || flag('atk.magic', ctx);
            Object.assign(row, withExtra(rest(ctx)));
            if (flag('power.attack', ctx))
                row.power = true;
            if (range === 'melee' && flag('dmg.savage', ctx))
                row.savage = true;
            if (range === 'melee' && oppTwice)
                row.oppTwice = oppTwice;
            if (range === 'melee' && props.has('thrown') && a.rng) {
                const tk = ['all', 'weapon', 'ranged', 'ranged-weapon'];
                const tctx = ctxOf('ranged', ['throw']);
                row.throw = {
                    ab, prof, rng: a.rng, hit: abHit + plus('atk', tk, tctx),
                    dmg: dice(a.dmg[0].d, ow, undefined, abDmg + plus('dmg', tk, tctx)),
                    crit: critOf(tctx), critDice: sum('crit.dice', tctx), ...withExtra(rest(tctx)),
                    ...(flag('power.attack', tctx) ? { power: true } : {}),
                };
            }
        }
        v.row = true;
        attacks.push(row);
    }
    const DMG = Object.keys(D.DAMAGE);
    const dmgFlags = (pre) => (flag(`${pre}.all`) ? [...DMG] : DMG.filter((t) => flag(`${pre}.${t}`)));
    const orRes = DMG.filter((t) => flag(`res.${t}.or`));
    const plainRes = dmgFlags('res');
    const defense = {
        res: DMG.filter((t) => plainRes.includes(t) || orRes.includes(t)),
        imm: DMG.filter((t) => flag(`imm.${t}`) || (orRes.includes(t) && plainRes.includes(t))),
        absorb: DMG.filter((t) => orRes.includes(t) && flag(`imm.${t}`)),
        vuln: dmgFlags('vuln'),
        cimm: Object.keys(D.CONDITIONS).filter((c) => flag(`cimm.${c}`)),
        immune: Object.keys(D.TAGS).filter((t) => flag(`immune.${t}`)),
        ignoreRes: DMG.filter((t) => flag(`ignore.res.${t}`)),
        from: {},
        src: {},
    };
    for (const pre of ['res', 'imm', 'vuln', 'cimm', 'immune']) {
        for (const t of ((defense)[pre])) {
            const es = [...bag.get(`${pre}.${t}`, undefined, hpOk), ...(pre === 'imm' || pre === 'cimm' || pre === 'immune' ? [] : bag.get(`${pre}.all`, undefined, hpOk)),
                ...(pre === 'res' || pre === 'imm' ? bag.get(`res.${t}.or`, undefined, hpOk) : [])];
            const names = es.map((e) => { var _a, _b; return ((_a = e.src) === null || _a === void 0 ? void 0 : _a.n) || ((_b = e.src) === null || _b === void 0 ? void 0 : _b.id); }).filter(Boolean);
            defense.from[`${pre}.${t}`] = [...new Set(names)];
            const srcs = new Map();
            for (const e of es)
                if (e.src && (e.src.n || e.src.id))
                    srcs.set(e.src.n || e.src.id, e.src);
            defense.src[`${pre}.${t}`] = [...srcs.values()];
        }
    }
    const no = {};
    for (const a of D.MOD_SLOTS.act || [])
        if (flag(`no.${a}`))
            no[a] = true;
    const gone = new Map(denied.filter((x) => x.kind === 'act').map((x) => [x.id, x.why]));
    const shown = new Set(acts.map((a) => a.id));
    const noFeat = (o) => {
        if (!body)
            return {};
        const own = (o.f.acts || []).map((a) => a.id);
        const why = bodyFeat(body, o.f, o.kind, rules, spellList.length > 0)
            || (own.length && !(o.f.mods || []).some((m) => !/^x\./.test(m.k)) && own.some((id) => gone.has(id)) && !own.some((id) => shown.has(id)) ? gone.get(own[0]) || 'self' : '');
        return why ? { no: why } : {};
    };
    for (const a of acts)
        for (const p of a.pay || []) {
            const r = typeof p.res === 'string' ? res[p.res] : undefined;
            if (((_153 = r === null || r === void 0 ? void 0 : r.src) === null || _153 === void 0 ? void 0 : _153.kind) === 'item' && ((_154 = a.src) === null || _154 === void 0 ? void 0 : _154.kind) !== 'item' && r.src.n)
                r.n = r.src.n;
        }
    const sheet = {
        id: hero.id,
        name: (_155 = hero.who) === null || _155 === void 0 ? void 0 : _155.name,
        lvl,
        pb,
        levels: { ...w.levels },
        subs: { ...w.subs },
        scores,
        mod,
        saves,
        checks,
        skills,
        passive: ({}),
        init,
        ac: ac.v,
        acParts: ac.parts,
        hp,
        hd,
        speed,
        hover: flag('hover'),
        senses,
        langs: [...langs],
        ...(gm ? { gm: gm.told(w.scores, () => bookScores(hero, rules)) } : {}),
        prof: { armor: [...profArmor], weapons: [...profWeapon], tools: [...tools], toolsExp: [...tools].filter((t) => flag(`tool.exp.${t}`)), skills: [...skillProf], saves: [...saveProf] },
        defense,
        cond: [...conds],
        paused,
        exh,
        no,
        conc: (_156 = st.conc) !== null && _156 !== void 0 ? _156 : null,
        ...(st.conc && rules.spells.has(st.conc.id) ? { concOf: { spellId: st.conc.id, school: rules.spells.get(st.conc.id).school } } : {}),
        insp: (_157 = st.insp) !== null && _157 !== void 0 ? _157 : 0,
        inspReroll: inspReroll(hero, rules),
        death: (_158 = st.death) !== null && _158 !== void 0 ? _158 : { ok: 0, fail: 0 },
        spellcasting,
        book,
        tomes: Object.fromEntries(Object.entries(tomes).map(([k, t]) => [k, { max: t.max, lists: t.lists }])),
        slots,
        slotsPay,
        pact,
        spells: spellList,
        res,
        charges,
        x: { ...xv },
        attacks,
        attacksPerAction,
        size: SIZES[Math.min(SIZES.length - 1, Math.max(0, sizeAt))],
        crit: critOf({ atk: new Set(['weapon', 'melee']), weapon: new Set() }),
        critSpell: critOf({ spell: true, atk: new Set(['spell']), weapon: new Set() }),
        acts,
        feats: owned.filter((o) => { var _a, _b; return ((_a = o.f) === null || _a === void 0 ? void 0 : _a.id) && ((_b = o.f) === null || _b === void 0 ? void 0 : _b.n); }).map((o) => ({ id: o.f.id, n: o.f.n, kind: o.kind, from: o.id, ...(o.cls ? { cls: o.cls } : {}), ...(o.ch ? { ch: o.ch } : {}), ...(o.by ? { by: o.by } : {}), ...(o.k0 ? { k: o.k0 } : {}), ...(o.f.where ? { where: [...o.f.where] } : {}), ...pressed(o.f), ...noFeat(o) })),
        hooks,
        flags: {
            castSomaticFull: flag('cast.somatic.full'),
            castOpportunity: flag('cast.opportunity'),
            castForm: body0 ? (body === null || body === void 0 ? void 0 : body.cast) !== 'no' : flag('cast.form'),
            ritualBook: flag('ritual.book'),
            breatheWater: flag('breathe.water'),
            critTakenNear: flag('crit.taken.near'),
            handFree: flag('hand.free'),
            handLight: flag('hand.light'),
            autoStable: flag('death.stable.auto'),
            zeroAwake: flag('zero.awake'),
            zeroHold: flag('zero.hold'),
            atkMagic: flag('atk.magic'),
            reroll1: flag('d20.reroll1') && !flag('d20.reroll1.off'),
            copyHalf: Object.keys(D.SCHOOLS).filter((k) => flag(`copy.half.${k}`)),
        },
        carry: Math.floor(scores.str * 15 * mul('carry.mul')),
        hdHealMul: mul('hd.heal.mul'),
        restSave: most('rest.short.dc') ? { dc: most('rest.short.dc'), n: (_160 = (_159 = bag.get('rest.short.dc', {}, hpOk)[0]) === null || _159 === void 0 ? void 0 : _159.src) === null || _160 === void 0 ? void 0 : _160.n } : undefined,
        hdHealMin: most('hd.heal.min'),
        hdReroll: most('hd.reroll'),
        healMax: !!flag('heal.mine.max'),
        hdMax: !!flag('hd.max') || !!flag('heal.mine.max'),
        hdHealAdd: sum('hd.heal.add'),
        exhShort: sum('exh.short'),
        warn,
        hints: bag.hints.filter((e) => !(sunSafe && e.k.startsWith('dis.') && e.ask.includes('light:sun'))).map((e) => ({ k: e.k, v: e.v, if: e.if, ask: e.ask, roll: e.roll, src: e.src })),
        house: (_162 = (_161 = hero.house) === null || _161 === void 0 ? void 0 : _161.rules) !== null && _162 !== void 0 ? _162 : {},
        form: (null),
        body,
        look,
        off: denied,
        shows: bodyShows(body, { spells: spellList.length > 0, conc: !!st.conc, slots: acts.some((a) => { var _a; return (_a = a.pay) === null || _a === void 0 ? void 0 : _a.some((p) => p.slot !== undefined); }) }),
        own: home ? { hp: home.hp, ac: home.ac, scores: home.scores, mod: home.mod, speed: home.speed, senses: home.senses } : null,
        problems,
        idle,
        freed,
        changes: bag,
        valueOf: val,
        extraDice,
        hpOk,
    };
    let bare = home;
    Object.defineProperty(sheet, 'home', { get: () => {
            if (!bare && body)
                bare = derive({ ...hero, state: { ...st, act: (st.act || []).filter((a) => a.id !== (look === null || look === void 0 ? void 0 : look.id)) } }, rules, opt);
            return bare;
        } });
    for (const s of ['perception', 'investigation', 'insight'])
        sheet.passive[s] = passiveOf(sheet, s, sum(`passive.${s}`));
    if (st.form) {
        sheet.form = body0 ? {
            id: body0.c.id, n: body0.c.n, via: st.form.via, size: body0.c.size, kind: body0.kind,
            ac: sheet.ac, hp: { max: formHp, cur: (_164 = (_163 = hpIn(st)) === null || _163 === void 0 ? void 0 : _163.cur) !== null && _164 !== void 0 ? _164 : formHp, temp: (_166 = (_165 = hpIn(st)) === null || _165 === void 0 ? void 0 : _165.temp) !== null && _166 !== void 0 ? _166 : 0, ...(st.form.hp ? {} : { own: true }) },
            speed, scores, mod, saves, skills, checks, senses, passive: { ...sheet.passive },
            ...bodyAttacks(body0, { sheet, calc, dice, sum, flag, extraDice, withExtra, critOf, rc: st.form.rc || [], hp: { cur: (_167 = st.form.hp) === null || _167 === void 0 ? void 0 : _167.cur, max: formHp } }),
            res: (_168 = body0.c.res) !== null && _168 !== void 0 ? _168 : [], imm: (_169 = body0.c.imm) !== null && _169 !== void 0 ? _169 : [], vuln: (_170 = body0.c.vuln) !== null && _170 !== void 0 ? _170 : [], cimm: (_171 = body0.c.cimm) !== null && _171 !== void 0 ? _171 : [],
        } : { id: st.form.id, missing: true };
    }
    if (shot)
        sheet.shot = shot;
    sheet.sum = (st.sum || []).map((s) => {
        const one = summonSheet(s, rules, varsFor, problems);
        const more = one.missing ? [] : sumRes(bag, rules, s.via, hpOk).filter((t) => !one.res.includes(t));
        return more.length ? { ...one, res: [...one.res, ...more] } : one;
    });
    if ((_172 = st.store) === null || _172 === void 0 ? void 0 : _172.off) {
        const from = (x) => x.by === STORED;
        const off = new Set(sheet.spells.filter(from).map((x) => x.id));
        sheet.spells = sheet.spells.filter((x) => !from(x));
        sheet.attacks = sheet.attacks.filter((a) => a.kind !== 'spell' || !off.has(a.with) || sheet.spells.some((x) => x.id === a.with));
        for (const [k, r] of Object.entries(sheet.res))
            if (((_173 = (r).src) === null || _173 === void 0 ? void 0 : _173.id) === 'spell-storing-item')
                delete sheet.res[k];
    }
    for (const a of st.act || [])
        for (const al of ((_175 = (_174 = actRec(rules, a)) === null || _174 === void 0 ? void 0 : _174.eff) === null || _175 === void 0 ? void 0 : _175.alter) || []) {
            const from = al.k === 'time' && ((_176 = /^time:(\w+)$/.exec(al.if || '')) === null || _176 === void 0 ? void 0 : _176[1]);
            if (from)
                sheet.retime = { ...(sheet.retime || {}), [from]: al.v };
        }
    if (Object.keys(sheet.levels).length > 1)
        nameTwins(sheet, rules);
    return sheet;
}
function nameTwins(sheet, rules) {
    const split = (list, nameOf, mark) => {
        var _a, _b;
        const by = new Map();
        for (const x of list)
            if (((_a = x.src) === null || _a === void 0 ? void 0 : _a.cls) && !x.item)
                by.set(nameOf(x), [...(by.get(nameOf(x)) || []), x]);
        for (const xs of by.values())
            if (new Set(xs.map((x) => x.src.cls)).size > 1)
                for (const x of xs)
                    mark(x, String(((_b = rules.classes.get(x.src.cls)) === null || _b === void 0 ? void 0 : _b.n) || '').toLowerCase());
    };
    split(sheet.acts, (a) => a.n || a.src.n, (a, cls) => { a.of = cls; });
    split(Object.values(sheet.res), (r) => r.n || r.src.n, (r, cls) => { r.n = `${r.n || r.src.n} (${cls})`; });
}
function summonSheet(s, rules, varsFor, problems) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0;
    const x = rules.creatures.get(s.id);
    if (!x)
        return { uid: s.uid, id: s.id, missing: true, hp: s.hp };
    const ow = { kind: 'creature', id: x.id, cls: s.cls, ...(s.ab ? { ab: s.ab } : {}), slot: (_a = s.slot) !== null && _a !== void 0 ? _a : 0 };
    const sub = makeSubst(rules, new Map(Object.entries(s.pick || {}).map(([k, v]) => [k, [String(v)]]))).sub;
    const vars = varsFor(ow, { slot: (_b = s.slot) !== null && _b !== void 0 ? _b : 0 });
    const num = (f) => {
        if (f === undefined || f === null)
            return null;
        if (typeof f === 'number')
            return f;
        try {
            return evaluate(sub(f), vars);
        }
        catch (err) {
            problems.push(`призванный ${x.id}: «${f}»: ${err instanceof Error ? err.message : String(err)}`);
            return null;
        }
    };
    const dice = (f) => {
        try {
            return diceText(toDice(sub(String(f)), vars));
        }
        catch (err) {
            problems.push(`призванный ${x.id}: «${f}»: ${err instanceof Error ? err.message : String(err)}`);
            return null;
        }
    };
    const list = (v) => {
        if (v === undefined)
            return [];
        const out = sub(v);
        return Array.isArray(out) ? out : out ? [out] : [];
    };
    const chainDc = s.invest ? evaluate('spell.dc', varsFor({ ...ow, cls: 'warlock' }, { slot: (_c = s.slot) !== null && _c !== void 0 ? _c : 0 })) : undefined;
    let hpMax = (_d = s.hpMax) !== null && _d !== void 0 ? _d : x.hpAvg;
    if (hpMax === undefined) {
        try {
            hpMax = Math.floor(average(sub(x.hp), vars));
        }
        catch (_1) {
            hpMax = s.hp.cur;
        }
    }
    if (s.hpMin !== undefined)
        hpMax = Math.max(hpMax, (_e = num(s.hpMin)) !== null && _e !== void 0 ? _e : 0);
    hpMax += s.plus || 0;
    const plus = s.pb ? ((_f = num('pb')) !== null && _f !== void 0 ? _f : 0) : 0;
    const every = (_h = num((_g = (x.traits || []).find((t) => { var _a; return ((_a = t.prop) === null || _a === void 0 ? void 0 : _a.every) !== undefined; })) === null || _g === void 0 ? void 0 : _g.prop.every)) !== null && _h !== void 0 ? _h : 0;
    const speed = Object.fromEntries(Object.entries(x.speed || {}).map(([k, v]) => (typeof v === 'string' ? [k, num(v) || undefined] : [k, v])).filter(([, v]) => v !== undefined));
    const scores = s.kind === 'steed' && x.ab.int < 6 ? { ...x.ab, int: 6 } : x.ab;
    const mod = {};
    for (const a of D.ABILITIES)
        mod[a] = abMod(scores[a]);
    const saves = {};
    for (const a of D.ABILITIES)
        saves[a] = ((_j = x.saves) === null || _j === void 0 ? void 0 : _j[a]) !== undefined ? ((_k = num(x.saves[a])) !== null && _k !== void 0 ? _k : mod[a]) + plus + every : mod[a] + every;
    const skills = {};
    for (const [k, v] of Object.entries(x.skills || {}))
        skills[k] = ((_l = num(v)) !== null && _l !== void 0 ? _l : 0) + plus + every;
    const senses = {};
    for (const [k, v] of Object.entries(x.senses || {}))
        senses[k] = (_m = num(v)) !== null && _m !== void 0 ? _m : 0;
    if (plus && ((_o = x.skills) === null || _o === void 0 ? void 0 : _o.perception) !== undefined && senses.pp !== undefined)
        senses.pp += plus;
    const used = s.used || {};
    const multis = (x.actions || []).filter((a) => a.multi)
        .map((a) => ({ id: a.id, n: a.n, list: a.multi.map((m) => { var _a; return ({ a: m.a, n: Math.floor((_a = num(m.n)) !== null && _a !== void 0 ? _a : 1) }); }), ...(a.note ? { note: a.note } : {}), ...(a.recharge ? { recharge: a.recharge } : {}) }));
    const recharge = (a) => {
        var _a;
        const mine = multis.filter((m) => m.list.some((y) => y.a === a.id));
        const m = a.recharge || !mine.length || mine.some((y) => !y.recharge) ? null : mine[0];
        if (!a.recharge && !m)
            return undefined;
        return { at: (_a = a.recharge) !== null && _a !== void 0 ? _a : m.recharge, ready: !(s.rc || []).includes(m ? m.id : a.id), ...(m ? { of: m.id } : {}) };
    };
    const usesLeft = (a) => { var _a, _b; return (a.use ? Math.max(0, ((_a = num(a.use.n)) !== null && _a !== void 0 ? _a : 0) - (((_b = s.uses) === null || _b === void 0 ? void 0 : _b[a.id]) || 0)) : undefined); };
    const attacks = [];
    const acts = [];
    for (const k of ['actions', 'bonus', 'reactions', 'legendary']) {
        for (const a0 of (k === 'legendary' ? (_p = x.legendary) === null || _p === void 0 ? void 0 : _p.acts : x[k]) || []) {
            const a = nowAct(a0, { cur: s.hp.cur, max: hpMax });
            if (a.multi)
                continue;
            const cost = k === 'bonus' ? 'bonus' : k === 'reactions' ? 'reaction' : k === 'legendary' || a.cost === 'free' ? 'auto' : a.cost;
            const pool = poolOf(x, a.id);
            const extra = a.bare ? '' : (plus ? ' + pb' : '') + (s.add !== undefined ? ` + (${s.add})` : '') + (s.dmgAdd !== undefined && ((_q = a.atk) === null || _q === void 0 ? void 0 : _q.endsWith('-weapon')) ? ` + ${s.dmgAdd}` : '');
            const dmg = (a.dmg || []).map((d, i) => ({ d: dice(extra && i === 0 ? `${d.d}${extra}` : d.d), t: s.dmgT && a.atk ? s.dmgT : sub(d.t) }));
            const save = a.save && { ab: a.save.ab, dc: s.invest ? chainDc : a.save.dc === undefined || a.save.dc === 'spell' ? num('spell.dc') : num(a.save.dc), half: a.save.half || undefined };
            const rc = recharge(a);
            const more = {
                ...(save ? { save } : {}), ...(a.use ? { left: usesLeft(a) } : {}), ...(pool ? { left: poolLeft(s, pool) } : {}), ...(rc ? { recharge: rc } : {}),
                ...(a.cost === 'free' ? { stays: true } : {}), ...(k === 'legendary' ? { legend: true } : {}),
            };
            if (a.atk) {
                attacks.push({
                    with: a.id, n: a.n, cost,
                    range: a.atk.startsWith('melee') ? 'melee' : 'ranged', feet: (_r = a.reach) !== null && _r !== void 0 ? _r : a.range,
                    hit: ((_s = num(a.hit)) !== null && _s !== void 0 ? _s : 0) + plus + (s.add !== undefined ? ((_t = num(s.add)) !== null && _t !== void 0 ? _t : 0) : 0) + (s.hitAdd !== undefined ? ((_u = num(s.hitAdd)) !== null && _u !== void 0 ? _u : 0) : 0), dmg, inMulti: multis.some((m) => m.list.some((y) => y.a === a.id)), note: a.note, ...more,
                });
            }
            else {
                const row = { id: a.id, n: a.n, cost, note: a.note, ...more };
                if (dmg.length)
                    row.dmg = dmg;
                if (a.heal)
                    row.heal = dice(a.heal);
                if (a.thp)
                    row.thp = dice(a.thp);
                if (a.area)
                    row.area = a.area;
                if (a.when)
                    row.when = a.when;
                acts.push(row);
            }
        }
    }
    const fury = s.atks !== undefined ? Math.floor((_v = num(s.atks)) !== null && _v !== void 0 ? _v : 1) : 1;
    return {
        uid: s.uid, id: x.id, n: x.n, via: s.via, slot: s.slot, size: x.size, type: (_w = s.as) !== null && _w !== void 0 ? _w : x.type,
        kind: s.kind, ride: !!s.ride, away: !!s.away, chain: !!s.chain, invest: !!s.invest, atkOk: s.atkOk, lim: s.lim, fury: fury > 1 ? fury : undefined,
        ac: ((_x = num(x.ac)) !== null && _x !== void 0 ? _x : 10) + plus, acNote: x.acNote,
        hp: { max: hpMax, cur: s.hp.cur, temp: s.hp.temp || 0 },
        speed: (s.cond || []).some((k) => NO_MOVE.includes(k)) ? { walk: 0 } : s.move ? { ...speed, [s.move]: Math.max(40, speed[s.move] || 0) } : speed, scores, mod, ...(every ? { every } : {}), saves, skills, senses, langs: x.langs || [],
        keen: [...new Set((x.traits || []).flatMap((t) => (t.mods || []).filter((m) => m.k === 'adv.skill-perception')
                .flatMap((m) => { var _a, _b; return ((_b = (_a = /^sense:(.+)$/.exec(m.if || '')) === null || _a === void 0 ? void 0 : _a[1]) === null || _b === void 0 ? void 0 : _b.split('|')) || []; })))],
        mount: !!x.mount || s.kind === 'mount', noCheck: !!x.noCheck,
        res: list(x.res), imm: list(x.imm), vuln: list(x.vuln), cimm: x.cimm || [],
        cond: s.cond || [],
        traits: [
            ...(x.traits || []).map((t) => ({ id: t.id, n: t.n, note: t.note, ...(t.prop ? { prop: Object.keys(t.prop)[0] } : {}) })),
            ...(s.invest ? [{ id: 'chain-master-gift', n: 'Наделение повелителя цепи', note: 'его атаки оружием считаются магическими, а спасброски от него идут по вашей Сл заклинаний', prop: 'magicAtk' }] : []),
        ],
        props: Object.assign({}, ...(x.traits || []).filter((t) => t.prop).map((t) => t.prop), s.invest ? { magicAtk: true } : {}),
        noHarm: !!x.noHarm, made: !!x.made, ctrl: s.ctrl, wild: !!s.wild,
        attacks, acts,
        multi: (_y = multis[0]) !== null && _y !== void 0 ? _y : null, multis,
        turn: s.ride ? 'my-turn' : (_z = s.turn) !== null && _z !== void 0 ? _z : 'after-me', order: s.ride ? 'none' : (_0 = s.order) !== null && _0 !== void 0 ? _0 : 'none',
        on: !!s.on, ordered: !!(s.ord || s.go), go: !!s.go, loose: !!s.loose, named: !!s.named, free: !!s.free, left: s.left,
        used: { action: !!used.action, bonus: !!used.bonus, reaction: !!used.reaction, atk: used.atk || {} },
        pick: s.pick || {},
    };
}
function passiveOf(sheet, skill, plus) {
    const mode = modeOf(sheet, ['d20', 'check', `check-${D.SKILLS[skill].ab}`, 'skill', `skill-${skill}`]);
    return 10 + sheet.skills[skill].v + plus + 5 * mode;
}
function modeOf(sheet, keys) {
    const bag = sheet.changes;
    const has = (k) => bag.get(k, undefined, sheet.hpOk).some((e) => { var _a; return !((_a = e.src) === null || _a === void 0 ? void 0 : _a.once); });
    const adv = keys.some((k) => has(`adv.${k}`));
    const dis = keys.some((k) => has(`dis.${k}`));
    const noadv = keys.some((k) => bag.get(`noadv.${k}`, undefined, sheet.hpOk).length);
    return (adv && !noadv ? 1 : 0) - (dis ? 1 : 0);
}
function bodyAttacks(body, k) {
    var _a, _b, _c, _d, _e;
    const c = body.c;
    const ow = { kind: 'creature', id: c.id, n: c.n };
    const attacks = [];
    const recharge = (a) => {
        var _a;
        const mine = (c.actions || []).filter((y) => { var _a; return (_a = y.multi) === null || _a === void 0 ? void 0 : _a.some((m) => m.a === a.id); });
        const m = a.recharge || mine.some((y) => !y.recharge) ? null : mine[0];
        return a.recharge || m ? { recharge: { at: (_a = a.recharge) !== null && _a !== void 0 ? _a : m.recharge, ready: !k.rc.includes(m ? m.id : a.id), ...(m ? { of: m.id } : {}) } } : {};
    };
    const all = [...(c.actions || []), ...(c.bonus || []).map((a) => ({ ...a, cost: 'bonus' }))];
    for (const a0 of all) {
        const a = nowAct(a0, k.hp);
        if (a.multi || !a.atk)
            continue;
        const range = a.atk.startsWith('melee') ? 'melee' : 'ranged';
        const spell = a.atk.endsWith('-spell');
        const t = (_b = (_a = a.dmg) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.t;
        const ab = range === 'melee' && k.sheet.mod.str >= k.sheet.mod.dex ? 'str' : 'dex';
        const ctx = { atk: new Set([spell ? 'spell' : 'weapon', range]), weapon: new Set(), ...(spell ? {} : { ab }), prof: true, type: [Array.isArray(t) ? t[0] : t], with: a.id };
        const keys = spell ? ['all', range, `${range}-spell`] : ['all', 'weapon', range, `${range}-weapon`];
        const plus = (x) => keys.reduce((s, y) => s + k.sum(`${x}.${y}`, ctx), 0);
        const dcOf = (x) => { var _a; return (typeof x === 'number' ? x : (_a = k.calc(x, ow)) !== null && _a !== void 0 ? _a : 0); };
        const one = (l) => l.map((d, i) => ({ d: k.dice(d.d, ow, undefined, i ? 0 : plus('dmg')), t: Array.isArray(d.t) ? d.t[0] : d.t, ...(d.apart ? { late: lateOf(a) } : {}) }));
        const ch = chargeOf(c, a.id);
        const say = strikeSay(a, dcOf);
        attacks.push({
            parts: one(a.dmg || []),
            ...(say ? { say } : {}),
            ...(ch ? { charge: { ...chargeSay(ch, dcOf), ...(ch.dmg ? { dmg: ch.dmg } : {}) } } : {}),
            ...(a.onHit ? { hows: a.onHit.map((h) => ({ id: h.id, n: h.n, ...(h.adv ? { adv: true } : {}), parts: one(strikeParts(a, h.id)) })) } : {}),
            with: a.id, n: a.n, kind: 'creature', range, reach: a.reach, ...(a.range !== undefined ? { rng: a.range } : {}), ...(spell ? {} : { ab }), prof: true,
            hit: (typeof a.hit === 'number' ? a.hit : (_c = k.calc(a.hit, ow)) !== null && _c !== void 0 ? _c : 0) + plus('atk'),
            dmg: (a.dmg || []).map((d, i) => k.dice(d.d, ow, undefined, i ? 0 : plus('dmg'))).join(' + '),
            t: ((_d = a.dmg) === null || _d === void 0 ? void 0 : _d.length) === 1 ? a.dmg[0].t : (a.dmg || []).map((d) => d.t),
            crit: k.critOf(ctx), critDice: k.sum('crit.dice', ctx),
            magic: !!a.magic || k.flag('atk.magic', ctx),
            ...(a.cost === 'bonus' ? { cost: 'bonus' } : {}),
            ...recharge(a),
            ...(a.note ? { note: a.note } : {}),
            ...k.withExtra(k.extraDice(keys, ctx)),
        });
    }
    const many = (c.actions || []).filter((a) => a.multi);
    const multis = many.map((a) => a.multi);
    return { attacks, multi: (_e = multis[0]) !== null && _e !== void 0 ? _e : null, multis, multiNotes: many.map((a) => a.note || '') };
}
function baseOf(x) {
    var _a, _b;
    if (x.it.base !== undefined)
        return x.it.base;
    const of = (_b = (_a = x.rec) === null || _a === void 0 ? void 0 : _a.base) === null || _b === void 0 ? void 0 : _b.of;
    return Array.isArray(of) && of.length === 1 && of[0] !== x.it.id ? of[0] : undefined;
}
