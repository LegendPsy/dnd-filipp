// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/actions.js
import { ammoFire, ammoNock } from './ammo.js';
import { compFor, compSelf } from './comp.js';
import * as D from '../format/dict.js';
import { average } from '../format/formula.js';
import { alwaysPrepared, castOf, maxSpellLvl, walkHero } from '../format/hero.js';
import { offered, onList } from '../format/allow.js';
import { beings, versionOf } from '../format/kin.js';
import { Report } from '../format/check.js';
import { slotOwn, ritualsOf, quickRitual, longCast } from './ritual.js';
import { bySlot, byCastSlot, defaultWay, hdWays, slotsBack, BACK_WORDS } from './slots.js';
import { attackCls, bestCast, ownersOf, shotVia, spellRow } from './whose.js';
import { Refuse, actRec, condWhy, d20Total, durSecs, durText } from './ctx.js';
import { PACT_RES, attunedCount, inspReroll } from './derive.js';
import { kindsOf } from './mods.js';
import { actOf, bodyResOff, breakConc, concAfterRoll, copyOut, condAfter, condOff, condOn as condMe, cureList, illOff, damage, endAct, endOn, exhTo, formOff, healBy, formThp, hitBack, missEnd, lessAlone, rooted, askSwap, stayAwake, tempBy } from './life.js';
import { BODY_GO, bodyBasic, bodySpell, bodyWords } from './forms.js';
import { restedOk, restedMark } from './rested.js';
import { summonEnd, summonHeal, summonPlan, summonCast, reviveCheck, revived, takeAttack, touchBy, isSwarm } from './summons.js';
import { cannonFor, overSeat, pickSeat, wornArmor, STORED } from './artificer.js';
import { rollDie } from './dice.js';
import { altOpen } from './spend.js';
import { typeBy } from './item-off.js';
import { rowCtx, triggersOf, whenFits, fitIf, condsText, foeMods, throwRow, dryRow, quickOff, offOpen, kindFits, asHitOf, dieGiven, hitNat, faceWords, onBlow } from './when.js';
import { OTHER, foesOf, markOn, markedBy, pickFoe, pickOther, foeCtx, foeAdv, hurtFoe, foesPlan, foesApply, markTo, foeSaves, condOn, throughOf } from './foes.js';
import { allyTargets, allyGet, healAlly, tempAlly, cureAlly } from './allies.js';
import { recharge } from './time.js';
import { baseFits, basesOf, everFits, lastCharge, itemAdd, itemDrop, itemWear, itemAway, payGold, storeWhy } from './things.js';
import { fullFor, fullOpts, fullWord, rollsHeal, topOfRoll } from './heal-full.js';
import { retotal, healTo, mineOf, rollMoved, rollsOf, lowDice } from './after.js';
import { onSelf, otherRec, ownEff } from './onme.js';
import { rageSaw } from './rage.js';
import { actPick } from './repick.js';
import { wardCheck, wardOnCast, wardTakes } from './ward.js';
import { drakeStrike } from './drake.js';
import { inAttack } from './flow.js';
import { surgeAfter, tame, tameCheck } from './surge.js';
import { shadeTake } from './shades.js';
import { SOULS, soulCheck, soulDrop, soulTake } from './souls.js';
import { basicAct } from '../format/basic.js';
import { grabKind, grabSave } from './grab.js';
const CHAOS = ['acid', 'cold', 'fire', 'force', 'elec', 'poi', 'psy', 'snd'];
const backText = (on) => (on === undefined || [].concat(on).every((x) => x === 'never') ? '' : `. Вернётся: ${onText(on)}`);
const gainText = (c, id) => { var _b, _c, _e; return (_e = (_c = (_b = c.rules.acts.get(id)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.use) === null || _e === void 0 ? void 0 : _e.gain; };
function onText(on) {
    const all = Array.isArray(on) ? on : [on];
    const list = all.includes('short') ? all.filter((w) => w !== 'long') : all;
    return list.map((w) => D.RECHARGE_NAMES[w] || D.TRIGGERS[w] || w).join(' или ');
}
function onGo(on) {
    const list = Array.isArray(on) ? on : [on];
    if (list.includes('short'))
        return 'rest.short';
    if (list.includes('long') || list.includes('dawn') || list.includes('dusk'))
        return 'rest.long';
    if (list.includes('turn') || list.includes('round') || list.includes('each-turn'))
        return 'turn.end';
    if (list.includes('init'))
        return 'fight.end';
    return undefined;
}
const ifDead = (raw) => { var _b; return [].concat((_b = raw.when) !== null && _b !== void 0 ? _b : []).includes(('dead')); };
function alive(c) {
    var _b, _c, _e;
    const st = c.st;
    if ((_b = st.death) === null || _b === void 0 ? void 0 : _b.dead)
        c.no('dead', 'Герой мёртв: вернуть его может только мастер. Если это ошибка нажатия, отмените последний шаг');
    if (((_c = st.hp.cur) !== null && _c !== void 0 ? _c : 1) <= 0 && !((_e = st.form) === null || _e === void 0 ? void 0 : _e.hp) && !c.sheet().flags.zeroAwake)
        c.no('zero', 'Герой без сознания: сейчас только спасброски от смерти', { go: 'roll.death' });
}
const ownerN = (rules, id) => {
    var _b, _c, _e, _f, _g, _h;
    const x = rules.acts.get(id), o = x === null || x === void 0 ? void 0 : x.owner;
    return (_h = (_f = (_c = ((o === null || o === void 0 ? void 0 : o.kind) === 'item' ? (_b = rules.items.get(o.id)) === null || _b === void 0 ? void 0 : _b.n : o === null || o === void 0 ? void 0 : o.n)) !== null && _c !== void 0 ? _c : (_e = x === null || x === void 0 ? void 0 : x.a) === null || _e === void 0 ? void 0 : _e.n) !== null && _f !== void 0 ? _f : (_g = rules.spells.get(id)) === null || _g === void 0 ? void 0 : _g.n) !== null && _h !== void 0 ? _h : 'Другое умение';
};
function thingFrom(c, view) {
    var _b;
    if (!(view === null || view === void 0 ? void 0 : view.item))
        return undefined;
    const own = (_b = c.rules.acts.get(view.id)) === null || _b === void 0 ? void 0 : _b.owner;
    return (own === null || own === void 0 ? void 0 : own.kind) === 'item' ? own.id : 'item';
}
export function addAct(c, a) {
    var _b, _c, _e, _f, _g, _h, _j;
    const st = c.st;
    if (a.left === 'next-turn-end')
        a = { ...a, opts: { ...(a.opts || {}), r: (_c = (_b = st.turn) === null || _b === void 0 ? void 0 : _b.round) !== null && _c !== void 0 ? _c : 0 } };
    const kin = (c.rules.forms.one || []).find((g) => g.includes(a.id));
    if (kin)
        for (const x of (st.act || []).filter((x) => x.id !== a.id && kin.includes(x.id)))
            endAct(c, x);
    const eff = (_e = actRec(c.rules, a)) === null || _e === void 0 ? void 0 : _e.eff;
    if (eff === null || eff === void 0 ? void 0 : eff.over)
        for (const x of (st.act || []).filter((x) => eff.over.includes(x.id)))
            endAct(c, x);
    if (((_f = a.opts) === null || _f === void 0 ? void 0 : _f.self) === false && !a.opts.allies && !a.conc && (st.act || []).some((x) => { var _b; return x.id === a.id && x.src === a.src && ((_b = x.opts) === null || _b === void 0 ? void 0 : _b.self) === true; }))
        return;
    const conds = !!(((_g = eff === null || eff === void 0 ? void 0 : eff.cond) === null || _g === void 0 ? void 0 : _g.length) || ((_h = eff === null || eff === void 0 ? void 0 : eff.pick) === null || _h === void 0 ? void 0 : _h.some((w) => w.cond)));
    const before = conds ? new Set(c.sheet().cond) : null;
    const grew = (eff === null || eff === void 0 ? void 0 : eff.grow) && (a.src === 'other' || ((_j = a.opts) === null || _j === void 0 ? void 0 : _j.self) !== false) ? c.sheet().hp.max : null;
    st.act = (st.act || []).filter((x) => { var _b, _c, _e, _f; return !(x.id === a.id && x.src === a.src && !(typeof (eff === null || eff === void 0 ? void 0 : eff.many) === 'number' || ((eff === null || eff === void 0 ? void 0 : eff.many) && ((_b = x.opts) === null || _b === void 0 ? void 0 : _b.way) !== ((_c = a.opts) === null || _c === void 0 ? void 0 : _c.way)) || ((eff === null || eff === void 0 ? void 0 : eff.many) === 'foe' && ((_e = x.opts) === null || _e === void 0 ? void 0 : _e.foe) !== ((_f = a.opts) === null || _f === void 0 ? void 0 : _f.foe)))); });
    const x = {};
    for (const [k, v] of Object.entries(a))
        if (v !== undefined)
            x[k] = v;
    st.act.push(x);
    c.emit('act.on', { id: a.id });
    c.dirty();
    if (a.id === 'rage')
        recharge(c, ['rage']);
    if (before)
        condAfter(c, before);
    if (grew !== null)
        growHp(c, grew, eff.grow === 'mul');
    else if (st.hp && [...((eff === null || eff === void 0 ? void 0 : eff.mods) || []), ...((eff === null || eff === void 0 ? void 0 : eff.pick) || []).flatMap((w) => w.mods || [])].some((m) => m.k === 'hp.max'))
        st.hp.cur = Math.min(st.hp.cur, c.sheet().hp.max);
}
function growHp(c, was, mul) {
    var _b, _c;
    const max = c.sheet().hp.max, up = mul ? Math.floor(c.st.hp.cur * (max / was - 1)) : max - was;
    if (up > 0 && !((_b = c.st.form) === null || _b === void 0 ? void 0 : _b.hp) && !((_c = c.st.death) === null || _c === void 0 ? void 0 : _c.dead))
        healBy(c, up);
}
function whomOf(c, raw, view, d) {
    var _b, _c, _e, _f, _g;
    if (d.both !== undefined)
        return { who: ((_e = c.sheet().levels[(_c = (_b = view === null || view === void 0 ? void 0 : view.src) === null || _b === void 0 ? void 0 : _b.cls) !== null && _c !== void 0 ? _c : '']) !== null && _e !== void 0 ? _e : 0) >= d.both ? 'both' : 'other', ...(c.hit ? {} : { alone: true }) };
    if (raw.eff && ((_f = raw.area) === null || _f === void 0 ? void 0 : _f.size) && ((_g = view === null || view === void 0 ? void 0 : view.save) === null || _g === void 0 ? void 0 : _g.dc) && !c.hit)
        return { who: 'near', r: raw.area.size, ab: view.save.ab, dc: view.save.dc, ...(view.save.half ? { half: true } : {}) };
    return undefined;
}
function overCheck(c, raw) {
    const big = (c.st.act || []).map((a) => actRec(c.rules, a)).find((r) => { var _b, _c; return (_c = (_b = r === null || r === void 0 ? void 0 : r.eff) === null || _b === void 0 ? void 0 : _b.over) === null || _c === void 0 ? void 0 : _c.includes(raw.id); });
    if (big)
        c.no('already', `«${raw.n}» уже с вами: действует «${big.n}»`);
}
function capEff(c, r, owner, more, seat) {
    var _b;
    const { tag, n, part } = r.eff.cap;
    const max = Math.max(0, (_b = c.num(n, owner, more)) !== null && _b !== void 0 ? _b : 0);
    const same = () => (c.st.act || []).filter((a) => { var _b, _c; return a.id !== r.id && (((_c = (_b = actRec(c.rules, a)) === null || _b === void 0 ? void 0 : _b.eff) === null || _c === void 0 ? void 0 : _c.tags) || []).includes(tag); });
    const extra = part === undefined ? 0 : c.num(part, owner, more) || 0;
    for (let old = overSeat(c, r, same(), seat, max, extra); old; old = overSeat(c, r, same(), seat, max, extra))
        endAct(c, old);
}
const infusionsOn = (c) => (c.st.act || []).filter((a) => { var _b, _c; return (((_c = (_b = actRec(c.rules, a)) === null || _b === void 0 ? void 0 : _b.eff) === null || _c === void 0 ? void 0 : _c.tags) || []).includes('infusion'); });
function startConc(c, id, slot) {
    if (c.st.conc)
        breakConc(c, 'new');
    c.st.conc = slot ? { id, slot } : { id };
    c.emit('conc.start', { id });
}
function scaleDur(dur, mul) {
    const s = durSecs(dur);
    if (s === null || mul === 1)
        return dur;
    return durText(Math.min(86400, s * mul));
}
function poolOf(c, ids, n, opts) {
    var _b;
    const sh = c.sheet();
    const have = ids.filter((id) => sh.res[id]);
    if (!have.length)
        c.no('no-res', 'У героя нет такого запаса');
    if (opts.pool !== undefined) {
        if (!have.includes(opts.pool))
            c.no('bad', 'Такого запаса у героя нет');
        return opts.pool;
    }
    const ok = have.filter((id) => sh.res[id].free || sh.res[id].left >= n);
    if (ok.length > 1)
        c.no('need', 'Какой костью?', { need: { field: 'pool', n: 'Запас', from: ok } });
    return (_b = ok[0]) !== null && _b !== void 0 ? _b : have[0];
}
function pay(c, list, o) {
    var _b, _c, _e, _f, _g, _h, _j, _k, _l, _m, _p, _q, _r, _s, _t, _u, _v, _y, _z, _0, _1, _2, _3, _4, _5;
    const paid = {};
    const st = c.st;
    const sh = c.sheet();
    for (const p of list || []) {
        let n = 1;
        const amt = (_b = p.n) !== null && _b !== void 0 ? _b : ((_f = (_e = (_c = p.charges) !== null && _c !== void 0 ? _c : p.hp) !== null && _e !== void 0 ? _e : p.item) !== null && _f !== void 0 ? _f : (p.hd === 'n' ? 'n' : undefined));
        if (amt === 'n') {
            const max = p.max === undefined ? undefined : c.num(p.max, o.owner, { slot: (_g = o.slot) !== null && _g !== void 0 ? _g : 0 });
            n = (_j = (_h = (p.lvl ? o.opts.lvl : undefined)) !== null && _h !== void 0 ? _h : o.opts.n) !== null && _j !== void 0 ? _j : (typeof p.max === 'string' && max === ((_k = p.min) !== null && _k !== void 0 ? _k : 1) ? max : undefined);
            const cir = p.gain && p.max === 9;
            if (!Number.isInteger(n))
                c.no('need', cir ? 'Какого круга заклинание?' : p.gain ? 'Сколько положить?' : 'Сколько потратить?', { need: { field: 'n', n: cir ? 'Круг заклинания' : p.gain ? 'Сколько положить' : 'Сколько потратить', ...(p.gain ? {} : { pay: true }), from: range((_l = p.min) !== null && _l !== void 0 ? _l : 1, max !== null && max !== void 0 ? max : 20).filter((v) => !p.step || (v % p.step === 0 && v <= 12 * p.step)) } });
            if ((p.min !== undefined && n < p.min) || (max !== undefined && n > max))
                c.no('bad', `${cir ? 'Круг' : p.gain ? 'Можно положить' : 'Можно потратить'} от ${(_m = p.min) !== null && _m !== void 0 ? _m : 1} до ${max}`);
            if (p.step && n % p.step)
                c.no('bad', `Тратится по ${p.step}: ${p.step}, ${2 * p.step}, ${3 * p.step} и так далее`);
            paid.n = n;
        }
        else if (amt === 'all') {
            n = (_q = (_p = sh.res[p.res]) === null || _p === void 0 ? void 0 : _p.left) !== null && _q !== void 0 ? _q : 0;
            if (!n)
                continue;
        }
        else if (amt !== undefined)
            n = c.num(amt, o.owner, { slot: (_r = o.opts.slot) !== null && _r !== void 0 ? _r : 0 });
        if (p.res) {
            const id = Array.isArray(p.res) ? poolOf(c, p.res, n, o.opts) : p.res;
            const own = p.also ? sh.res[p.also] : undefined;
            const first = Math.min(n, (_s = own === null || own === void 0 ? void 0 : own.left) !== null && _s !== void 0 ? _s : 0);
            if (own && n > first && ((_u = (_t = sh.res[id]) === null || _t === void 0 ? void 0 : _t.left) !== null && _u !== void 0 ? _u : 0) < n - first) {
                const r0 = (_v = sh.res[id]) !== null && _v !== void 0 ? _v : own;
                c.no('no-res', `Не хватает: «${r0.n}» осталось ${own.left + ((_z = (_y = sh.res[id]) === null || _y === void 0 ? void 0 : _y.left) !== null && _z !== void 0 ? _z : 0)}, нужно ${n}${backText(r0.on)}`, { go: onGo(r0.on) });
            }
            if (own && first > 0) {
                st.res = { ...(st.res || {}), [p.also]: (((_0 = st.res) === null || _0 === void 0 ? void 0 : _0[p.also]) || 0) + first };
                c.emit('res.spend', { res: p.also, n: first });
                n -= first;
            }
            if (own && n <= 0)
                continue;
            const r = sh.res[id];
            if (p.keep && r && r.left >= n)
                continue;
            if ((r === null || r === void 0 ? void 0 : r.die) !== undefined)
                paid.die = r.die;
            if (r === null || r === void 0 ? void 0 : r.free)
                continue;
            if (p.soft && (!r || r.left < n))
                continue;
            if (r && !r.left && gainText(c, id))
                c.no('no-res', gainText(c, id));
            if (!r || r.left < n)
                c.no('no-res', `Не хватает: «${(_1 = r === null || r === void 0 ? void 0 : r.n) !== null && _1 !== void 0 ? _1 : id}» осталось ${(_2 = r === null || r === void 0 ? void 0 : r.left) !== null && _2 !== void 0 ? _2 : 0}, нужно ${n}${backText(r === null || r === void 0 ? void 0 : r.on)}`, { go: onGo(r === null || r === void 0 ? void 0 : r.on) });
            if (id === SOULS)
                soulCheck(c, o.opts);
            st.res = { ...(st.res || {}), [id]: (((_3 = st.res) === null || _3 === void 0 ? void 0 : _3[id]) || 0) + n };
            if (id === SOULS)
                soulDrop(st, n, o.opts.soul);
            if (Array.isArray(p.res))
                paid.res = id;
            c.emit('res.spend', { res: id, n });
        }
        else if (p.slot !== undefined) {
            const min = p.slot === 'any' ? 1 : p.slot;
            const free = (p.own ? sh.slots : sh.slotsPay).filter((s) => s.lvl >= min && s.left > 0).map((s) => s.lvl);
            const lvl = o.opts.slot;
            if (!Number.isInteger(lvl))
                c.no('need', 'Какой ячейкой?', { need: { field: 'slot', n: 'Круг ячейки', from: free } });
            if (lvl < min)
                c.no('bad', `Нужна ячейка не ниже ${min} круга`);
            if (!p.own && ((_4 = sh.pact) === null || _4 === void 0 ? void 0 : _4.left) > 0 && sh.pact.lvl === lvl)
                spendPact(c);
            else
                spendSlot(c, lvl);
            paid.slot = lvl;
        }
        else if (p.hd !== undefined) {
            Object.assign(paid, spendHd(c, p.hd === 'n' ? n : p.hd, o.opts.hd));
        }
        else if (p.charges !== undefined) {
            const ch = o.item ? sh.charges[o.item] : undefined;
            if (p.gain) {
                gainCharges(c, o.item, n, ch);
                continue;
            }
            if (!ch || ch.left < n)
                c.no('no-charges', `Зарядов осталось ${(_5 = ch === null || ch === void 0 ? void 0 : ch.left) !== null && _5 !== void 0 ? _5 : 0}, нужно ${n}.${(ch === null || ch === void 0 ? void 0 : ch.on) ? ' Вернутся на рассвете' : ''}`, { go: (ch === null || ch === void 0 ? void 0 : ch.on) ? 'rest.long' : undefined });
            const it = c.h.bag.items.find((x) => x.uid === o.item);
            it.ch = (it.ch || 0) + n;
            c.emit('charge.spend', { uid: o.item, n });
            if (ch.left - n <= 0)
                c.lastOf = o.item;
        }
        else if (p.item !== undefined) {
            spendItem(c, o.item, n, o.name);
        }
        else if (p.gp !== undefined) {
            payGold(c, p.gp);
        }
        else if (p.hp !== undefined) {
            if (st.hp.cur <= n)
                c.no('no-hp', `Нужно ${n} хитов, а их ${st.hp.cur}`);
            st.hp.cur -= n;
            c.emit('hp.hit', { n });
        }
    }
    c.dirty();
    return paid;
}
function gainCharges(c, uid, n, ch) {
    var _b, _c, _e;
    const it = c.h.bag.items.find((x) => x.uid === uid);
    if (it && (ch === null || ch === void 0 ? void 0 : ch.ever))
        everFits(c, ch, n);
    const got = Math.min(n, (it === null || it === void 0 ? void 0 : it.ch) || 0);
    if (!it || !got)
        c.no('full', `Вещь полна: ${(_b = ch === null || ch === void 0 ? void 0 : ch.max) !== null && _b !== void 0 ? _b : 0} из ${(_c = ch === null || ch === void 0 ? void 0 : ch.max) !== null && _c !== void 0 ? _c : 0}. ${(_e = ch === null || ch === void 0 ? void 0 : ch.full) !== null && _e !== void 0 ? _e : 'Больше она не вместит'}`);
    it.ch -= got;
    if (!it.ch)
        delete it.ch;
    if (ch.ever)
        it.sum = (it.sum || 0) + got;
    c.emit('charge.gain', { uid, n: got });
}
const ammoIn = (c, id) => { var _b; return (((_b = c.h.bag) === null || _b === void 0 ? void 0 : _b.items) || []).filter((x) => x.id === id && !x.away); };
function spendItem(c, uid, n, name) {
    var _b, _c;
    const items = ((_b = c.h.bag) === null || _b === void 0 ? void 0 : _b.items) || [];
    const it = items.find((x) => x.uid === uid);
    if (!it)
        c.no('no-item', `«${name}» нет в сумке. Положите вещь в сумку`, { go: 'bag' });
    const have = (_c = it.n) !== null && _c !== void 0 ? _c : 1;
    if (have < n)
        c.no('no-item', `Нужно штук: ${n}, а в сумке ${have}`, { go: 'bag' });
    if (have > n) {
        it.n = have - n;
        if (it.n === 1)
            delete it.n;
    }
    else {
        c.h.bag.items = items.filter((x) => x !== it);
        for (const x of c.h.bag.items)
            if (x.in === it.uid)
                delete x.in;
    }
    c.emit('item.spend', { uid, n });
    c.dirty();
}
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
function spendSlot(c, lvl) {
    var _b, _c;
    const s = c.sheet().slots[lvl - 1];
    if (!s || s.left <= 0) {
        const up = c.sheet().slots.filter((x) => x.lvl > lvl && x.left > 0).map((x) => x.lvl);
        const sh = c.sheet(), pact = ((_b = sh.pact) === null || _b === void 0 ? void 0 : _b.left) > 0 && sh.pact.lvl >= lvl;
        c.no('no-slot', `Ячейки ${lvl} круга кончились. ${up.length ? `Возьмите ячейку ${up[0]} круга` : pact ? 'Возьмите ячейку договора' : BACK_WORDS[slotsBack(sh, lvl)]}`, { go: up.length || pact ? 'slot' : 'rest.long' });
    }
    const st = c.st;
    st.slots = st.slots || {};
    st.slots.used = { ...(st.slots.used || {}), [lvl]: (((_c = st.slots.used) === null || _c === void 0 ? void 0 : _c[lvl]) || 0) + 1 };
    c.emit('slot.spend', { lvl, extra: s.used >= s.max ? true : undefined });
    c.dirty();
}
function pactSlot(c, rec) {
    const sh = c.sheet();
    const p = sh.pact;
    const other = sh.slots.some((s) => s.lvl >= rec.lvl && s.left > 0);
    if (!p || !p.n)
        c.no('no-pact', 'Ячеек договора у героя нет. Возьмите обычную ячейку', { go: 'slot' });
    if (rec.lvl > p.lvl)
        c.no('pact-low', `Ячейки договора ${p.lvl} круга, а «${rec.n}» нужна ячейка ${rec.lvl} круга${other ? '. Возьмите обычную ячейку' : ''}`, { go: other ? 'slot' : undefined });
    if (p.left <= 0) {
        c.no('no-slot', other ? 'Ячейки договора кончились. Возьмите обычную ячейку' : 'Ячейки договора кончились. Они вернутся после короткого отдыха', { go: other ? 'slot' : 'rest.short' });
    }
    return p.lvl;
}
function spendPact(c) {
    var _b;
    const st = c.st;
    st.res = { ...(st.res || {}), [PACT_RES]: (((_b = st.res) === null || _b === void 0 ? void 0 : _b[PACT_RES]) || 0) + 1 };
    c.emit('res.spend', { res: PACT_RES, n: 1 });
    c.dirty();
}
function spendHd(c, n, pick) {
    const hd = c.sheet().hd, ways = hdWays(hd, n);
    const left = (d) => hd[d].max - hd[d].used;
    if (!ways.size)
        c.no('no-hd', 'Кости хитов кончились. Они вернутся после продолжительного отдыха', { go: 'rest.long' });
    if (pick === undefined && ways.size > 1) {
        const words = Object.fromEntries([...ways].map(([k, w]) => [k, n > 1 ? w.map(([d, m]) => `${m}к${d}`).join(' и ') : `к${k}, осталось ${left(Number(k))}`]));
        c.no('need', n > 1 ? 'Какие кости хитов потратить?' : 'Какую кость хитов потратить?', { need: { field: 'hd', n: 'Кость хитов', from: [...ways.keys()], words } });
    }
    const way = ways.get(pick !== null && pick !== void 0 ? pick : [...ways.keys()][0]);
    if (!way)
        c.no('bad', `Таких костей хитов не хватит: ${Object.keys(hd).map(Number).filter((d) => left(d) > 0).sort((x, y) => y - x).map((d) => `к${d} осталось ${left(d)}`).join(', ')}`);
    c.st.hd = { ...(c.st.hd || {}) };
    for (const [d, k] of way)
        c.st.hd[d] = (c.st.hd[d] || 0) + k;
    return { die: way[0][0], ...(way.length > 1 ? { mix: way.map(([d, k]) => `${k}d${d}`).join(' + ') } : {}) };
}
const REGAIN_ONE = { 'power-surge-store': 'power-surge', 'psi-replenish': 'psionic-energy', 'psionic-recover': 'soulknife-energy', 'soul-trinket': 'soul-trinkets' };
export const DICE_V = /\dd\d/;
function bookNews(c, a) {
    var _b, _c, _e;
    const sh = c.sheet();
    const sc = sh.spellcasting.find((x) => x.cls === 'wizard');
    if (!sc || !((_b = sh.book) === null || _b === void 0 ? void 0 : _b.wizard))
        c.no('no-book', 'Книга заклинаний есть только у волшебника');
    const max = maxSpellLvl(castOf(c.rules, 'wizard', sh.subs.wizard), c.rules.classes.get('wizard'), sh.levels.wizard);
    const rec = c.rules.items.get((_e = (_c = c.rules.acts.get(a.id)) === null || _c === void 0 ? void 0 : _c.owner) === null || _e === void 0 ? void 0 : _e.id);
    return ((rec === null || rec === void 0 ? void 0 : rec.holds) || []).filter((id) => { var _b, _c; return !sh.book.wizard.includes(id) && ((_c = (_b = c.rules.spells.get(id)) === null || _b === void 0 ? void 0 : _b.lvl) !== null && _c !== void 0 ? _c : 9) <= max; });
}
function slotBack(c, a, opts, view) {
    var _b, _c;
    const by = (c.st.act || []).find((x) => x.id === (view === null || view === void 0 ? void 0 : view.from));
    const top = c.num(a.slotBack.top, {}, { slot: (_b = by === null || by === void 0 ? void 0 : by.slot) !== null && _b !== void 0 ? _b : 0 }), max = a.slotBack.n;
    const used = ((_c = c.st.slots) === null || _c === void 0 ? void 0 : _c.used) || {};
    const from = Object.keys(used).map(Number).filter((l) => l <= top && used[l] > 0).sort((x, y) => x - y);
    if (!from.length)
        c.no('none', `Потраченных ячеек до ${top} круга нет: возвращать нечего`);
    const list = opts.slots;
    if (!Array.isArray(list) || !list.length)
        c.no('need', `Какие ячейки вернуть? Не больше ${max}, до ${top} круга`, { need: { field: 'slots', n: `Ячейки до ${top} круга, не больше ${max}`, from, max } });
    if (list.length > max)
        c.no('bad', `Вернуть можно не больше ${max} ячеек. Уберите лишнюю`);
    for (const l of new Set(list)) {
        if (!from.includes(l))
            c.no('bad', `Вернуть можно потраченную ячейку до ${top} круга. Выберите другую`);
        if (list.filter((x) => x === l).length > used[l])
            c.no('bad', `Потраченных ячеек ${l} круга: ${used[l]}. Выберите другие`);
    }
}
export const HOOK_RUN = {
    'blazing-revival': {
        run(c) {
            const a = (c.st.act || []).find((x) => { var _b, _c; return x.id === 'wildfire-spirit' || ((_c = (_b = actRec(c.rules, x)) === null || _b === void 0 ? void 0 : _b.eff) === null || _c === void 0 ? void 0 : _c.id) === 'wildfire-spirit'; });
            if (a)
                endAct(c, a);
        },
    },
    portent: {
        check(c, a, opts) {
            var _b;
            const r = c.sheet().res.portent;
            if (!r)
                c.no('none', 'У героя нет знамений');
            if (a.id === 'portent-roll')
                return;
            if (opts.roll !== undefined)
                c.no('late', 'Знамение решают до броска, а этот кубик уже лёг');
            if (a.id === 'portent-self' && (c.st.act || []).some((x) => x.id === 'portent-self'))
                c.no('once', 'Знамение уже ждёт вашего броска. Сначала бросьте или отмените его');
            const have = ((_b = c.st.dice) === null || _b === void 0 ? void 0 : _b.portent) || [];
            if (!have.length)
                c.no('empty', 'Знамений нет: они появятся после продолжительного отдыха', { go: 'rest.long' });
            if (!have.includes(opts.v))
                c.no('need', 'Какое знамение взять?', { need: { field: 'v', n: 'Число знамения', from: [...new Set(have)] } });
        },
        run(c, a, opts) {
            const st = c.st;
            const r = c.sheet().res.portent;
            if (a.id === 'portent-roll') {
                const ids = [];
                const vals = [];
                for (let i = 0; i < r.max; i++) {
                    const e = c.dice('1d20', { kind: 'die', of: 'portent' });
                    ids.push(e.id);
                    vals.push(e.total);
                }
                st.dice = { ...(st.dice || {}), portent: vals };
                c.out.rolls = ids;
            }
            else {
                const have = [...st.dice.portent];
                have.splice(have.indexOf(opts.v), 1);
                st.dice = { ...st.dice, portent: have };
                c.out.v = opts.v;
                if (a.id === 'portent-self')
                    st.act = (st.act || []).map((x) => (x.id === 'portent-self' ? { ...x, opts: { ...(x.opts || {}), v: opts.v } } : x));
            }
            c.dirty();
        },
    },
    'arcane-ward': {
        check: (c, _a, opts) => wardCheck(c, opts),
        run: (c, _a, opts) => { wardTakes(c, opts.n); },
    },
    shade: { run: (c, _a, opts) => { shadeTake(c, opts); } },
    'drake-strike': {
        check: (c, _a, opts) => { opts.type = drakeStrike(c).type; },
        run: (c) => { const { s } = drakeStrike(c); if (c.fight)
            s.used = { ...(s.used || {}), reaction: 1 }; c.dirty(); },
    },
    'escape-grapple': {
        check(c, a, opts) {
            if (!c.sheet().cond.includes('grappled'))
                c.no('none', 'Герой не схвачен: вырываться не из чего');
            const skills = c.rules.play.grapple.skills;
            if (!skills.includes(opts.skill))
                c.no('need', 'Чем вырываться?', { need: { field: 'skill', n: 'Навык', from: [...skills] } });
            if (opts.vs !== undefined && !Number.isInteger(opts.vs))
                c.no('bad', c.rules.play.grapple.escape === 'dc' ? 'Сложность захвата — целое число' : 'Итог схватившего — целое число');
        },
        run(c, a, opts) {
            const sh = c.sheet();
            const f = c.st.form && sh.form && !sh.form.missing ? sh.form : null;
            const e = c.d20({ kind: 'skill', skill: opts.skill }, { of: opts.skill, tags: ['grapple'], kind: 'skill', mod: f ? f.skills[opts.skill].v : undefined });
            const out = { roll: e.id, total: e.total };
            const dc = c.rules.play.grapple.escape === 'dc';
            if (opts.vs !== undefined) {
                out.vs = opts.vs;
                out.won = !e.fail && (dc ? e.total >= opts.vs : e.total > opts.vs);
                if (out.won)
                    condOff(c, { t: 'cond.off', id: 'grappled' });
            }
            else
                out.n = dc ? 'Мастер назовёт сложность захвата: столько же или больше — вырвались, меньше — захват держится' : 'Сравните с Атлетикой схватившего: больше — вырвался, ничья или меньше — захват держится';
            c.out.escape = out;
        },
    },
    contest: {
        check(c, a, opts) {
            var _b;
            if (grabKind(a.id) === 'shove' && opts.how !== 'prone' && opts.how !== 'push')
                c.no('need', 'Что сделать толчком?', { need: { field: 'how', n: 'Толчок', from: ['prone', 'push'] } });
            if (opts.vs !== undefined && !Number.isInteger(opts.vs))
                c.no('bad', 'Итог цели — целое число');
            if (a.id === 'grapple' && !c.st.form && !c.sheet().flags.handFree) {
                const eq = (((_b = c.h.bag) === null || _b === void 0 ? void 0 : _b.items) || []).map((x) => x.eq);
                const light = c.sheet().flags.handLight && c.sheet().attacks.some((x) => x.kind === 'weapon' && ['main', 'off'].includes(x.eq) && (x.props || []).includes('light'));
                if (!light && eq.includes('main') && (eq.includes('off') || eq.includes('shield')))
                    c.no('hands', 'Для захвата нужна свободная рука. Уберите щит или одно оружие в «Экипировке»', { go: 'item.wear' });
            }
            if ((a.id === 'grapple' || a.id === 'shove') && c.fight) {
                const t = c.st.turn;
                if (!t.me && !(opts.opp && c.rules.play.grapple.opp))
                    c.no('not-my-turn', `${a.n} — вместо атаки в свой ход. Нажмите «Мой ход»`, { go: 'turn.start' });
            }
        },
        run(c, a, opts) {
            const sh = c.sheet();
            const st = c.st;
            if ((a.id === 'grapple' || a.id === 'shove') && c.fight && opts.opp && c.rules.play.grapple.opp)
                c.spend('reaction');
            else if ((a.id === 'grapple' || a.id === 'shove') && c.fight) {
                const t = st.turn;
                const u = (t.used = t.used || {});
                if ((u.atk || 0) > 0)
                    u.atk--;
                else {
                    c.spend('action');
                    const f0 = st.form && sh.form && !sh.form.missing ? sh.form : null;
                    u.atk = (f0 ? Math.max(multiCount(c, f0), sh.attacksPerAction) : sh.attacksPerAction) - 1;
                }
            }
            const kind = grabKind(a.id);
            if (c.rules.play.grapple.how === 'save') {
                c.out.contest = { kind, save: grabSave(sh, a.id, opts.how), ...(opts.how ? { how: opts.how } : {}) };
                return;
            }
            const f = st.form && sh.form && !sh.form.missing ? sh.form : null;
            const e = c.d20({ kind: 'skill', skill: 'athletics' }, { of: a.id, tags: [kind], kind: 'skill', mod: f ? f.skills.athletics.v : undefined });
            const out = { kind, roll: e.id, total: e.total, ...(opts.how ? { how: opts.how } : {}) };
            if (opts.vs !== undefined) {
                out.vs = opts.vs;
                out.won = !e.fail && e.total > opts.vs;
            }
            else
                out.n = 'Цель бросает Атлетику или Акробатику: у вас больше — вышло, ничья или меньше — нет';
            c.out.contest = out;
        },
    },
    'aberrant-surge': {
        run(c, _a, _opts, _paid, rolls) {
            const e = (c.h.log || []).find((x) => x.id === (rolls === null || rolls === void 0 ? void 0 : rolls.at(-1)));
            if (e && e.total % 2 === 0)
                tempBy(c, e.total);
        },
    },
    'roll-temp': {
        run(c, a, _opts, _paid, rolls) {
            const e = (c.h.log || []).find((x) => x.id === (rolls === null || rolls === void 0 ? void 0 : rolls.at(-1)));
            if (e)
                tempBy(c, Math.max(0, e.total + (a.thpPlus === undefined ? 0 : c.num(a.thpPlus))));
        },
    },
    'half-dmg': {
        check(c, a) {
            c.no('in-damage', `«${a.n}» отмечается в «Меня ранили»: впишите урон и включите его там`, { go: 'hp.damage' });
        },
    },
    'void-dmg': {
        check(c, a) {
            if (!c.inDmg)
                c.no('in-damage', `«${a.n}» отмечается в «Меня ранили»: впишите урон и включите его там`, { go: 'hp.damage' });
        },
    },
    'soak-dmg': {
        check(c, a) {
            if (!c.inDmg)
                c.no('in-damage', `«${a.n}» отмечается в «Меня ранили»: впишите урон и включите её там`, { go: 'hp.damage' });
        },
    },
    'res-dmg': {
        check(c, a) {
            var _b;
            if (!c.inDmg && !([]).concat((_b = a.when) !== null && _b !== void 0 ? _b : []).includes('ally-damage'))
                c.no('in-damage', `«${a.n}» отмечается в «Меня ранили»: впишите урон и включите его там`, { go: 'hp.damage' });
        },
    },
    insp: {
        check(c) {
            if (c.st.insp > 0)
                c.no('full', 'Вдохновение уже есть: второе держать нельзя');
        },
        run(c) {
            c.st.insp = 1;
            c.emit('insp', { n: 1 });
        },
    },
    'regain-one': {
        check(c, a) {
            const r = c.sheet().res[REGAIN_ONE[a.id]];
            if ((r === null || r === void 0 ? void 0 : r.gain) && r.left >= r.max)
                c.no('full', `Больше ${r.max} держать нельзя`);
            if (!r || r.left >= r.max)
                c.no('full', 'Все кости на месте: возвращать нечего');
        },
        run(c, a, opts) {
            var _b, _c;
            const res = REGAIN_ONE[a.id];
            c.st.res = { ...(c.st.res || {}), [res]: (c.sheet().res[res].gain ? Math.min(0, ((_b = c.st.res) === null || _b === void 0 ? void 0 : _b[res]) || 0) : ((_c = c.st.res) === null || _c === void 0 ? void 0 : _c[res]) || 0) - 1 };
            if (!c.st.res[res])
                delete c.st.res[res];
            if (res === SOULS)
                soulTake(c, opts === null || opts === void 0 ? void 0 : opts.name);
            c.emit('res.gain', { res, n: 1 });
            c.dirty();
        },
    },
    'action-surge': {
        check(c) {
            var _b;
            const t = c.st.turn;
            if (!(t === null || t === void 0 ? void 0 : t.me))
                c.no('not-my-turn', 'Всплеск действий — в бою, в ваш ход. Нажмите «Мой ход»', { go: 'turn.start' });
            if ((_b = t.used) === null || _b === void 0 ? void 0 : _b.surged)
                c.no('once', 'Всплеск действий уже был в этот ход');
        },
        run(c) {
            const u = (c.st.turn.used = c.st.turn.used || {});
            u.extra = (u.extra || 0) + 1;
            u.surged = true;
        },
    },
    'item-slot': {
        check(c, a, opts) {
            var _b;
            const used = ((_b = c.st.slots) === null || _b === void 0 ? void 0 : _b.used) || {};
            const from = Object.keys(used).map(Number).filter((l) => used[l] > 0).sort((x, y) => x - y);
            if (!from.length)
                c.no('none', 'Все ячейки целы. Умение вернёт ячейку, когда вы потратите её на заклинание', { go: 'cast' });
            if (!Number.isInteger(opts.slot))
                c.no('need', 'Какую потраченную ячейку вернуть? За 4 круг и выше придёт ячейка 3 круга', { need: { field: 'slot', n: 'Круг ячейки', from } });
            if (!((used[opts.slot] || 0) > 0))
                c.no('bad', `Ячейки ${opts.slot} круга целы. Выберите потраченную`);
        },
        run(c, a, opts) {
            var _b;
            const st = c.st;
            const used = st.slots.used;
            const l = opts.slot <= 3 ? opts.slot : 3;
            if (opts.slot <= 3 || (used[3] || 0) > 0) {
                used[l] -= 1;
                if (!used[l])
                    delete used[l];
                c.emit('slot.gain', { lvl: l });
            }
            else {
                st.slots.extra = { ...(st.slots.extra || {}), 3: (((_b = st.slots.extra) === null || _b === void 0 ? void 0 : _b[3]) || 0) + 1 };
                c.emit('slot.gain', { lvl: 3, extra: true });
            }
            c.out.slots = [l];
            c.dirty();
        },
    },
    'charge-slot': {
        check(c, a, opts) {
            const top = Math.max(0, ...c.sheet().slots.filter((s) => s.max > 0).map((s) => s.lvl));
            if (!top)
                c.no('none', 'Своих ячеек заклинаний у вас нет: круги из вещи превращает в ячейки только заклинатель');
            if (Number.isInteger(opts.n) && opts.n > top)
                c.no('bad', `Ваши ячейки не выше ${top} круга. Выберите круг ниже`);
        },
        run(c, a, opts) {
            var _b;
            const st = c.st;
            st.slots = st.slots || {};
            const used = (st.slots.used = st.slots.used || {});
            const l = opts.n;
            if ((used[l] || 0) > 0) {
                used[l] -= 1;
                if (!used[l])
                    delete used[l];
                c.emit('slot.gain', { lvl: l });
            }
            else {
                st.slots.extra = { ...(st.slots.extra || {}), [l]: (((_b = st.slots.extra) === null || _b === void 0 ? void 0 : _b[l]) || 0) + 1 };
                c.emit('slot.gain', { lvl: l, extra: true });
            }
            c.out.slots = [l];
            c.dirty();
        },
    },
    'harness-divine-power': {
        check(c, a, opts) {
            var _b;
            const cap = Math.ceil(c.sheet().pb / 2);
            const used = ((_b = c.st.slots) === null || _b === void 0 ? void 0 : _b.used) || {};
            const from = Object.keys(used).map(Number).filter((l) => l <= cap && used[l] > 0).sort((x, y) => x - y);
            if (!from.length)
                c.no('none', `Ячейки до ${cap} круга целы. Умение вернёт такую ячейку, когда вы потратите её на заклинание`, { go: 'cast' });
            if (!Number.isInteger(opts.slot))
                c.no('need', `Ячейку какого круга вернуть? До ${cap}`, { need: { field: 'slot', n: `Круг ячейки, до ${cap}`, from } });
            if (opts.slot > cap)
                c.no('bad', `Вернуть можно ячейку до ${cap} круга (половина бонуса мастерства). Выберите круг ниже`);
            if (!((used[opts.slot] || 0) > 0))
                c.no('bad', `Ячейки ${opts.slot} круга целы. Выберите потраченную`);
        },
        run(c, a, opts) {
            const used = c.st.slots.used;
            used[opts.slot] -= 1;
            if (!used[opts.slot])
                delete used[opts.slot];
            c.emit('slot.gain', { lvl: opts.slot });
            c.out.slots = [opts.slot];
        },
    },
    'pact-one': {
        check(c, a, opts) { var _b, _c; (_c = (_b = HOOK_RUN['pact-restore']).check) === null || _c === void 0 ? void 0 : _c.call(_b, c, a, opts); },
        run(c) {
            c.st.res = { ...c.st.res, [PACT_RES]: c.st.res[PACT_RES] - 1 };
            if (!c.st.res[PACT_RES])
                delete c.st.res[PACT_RES];
            c.emit('res.gain', { res: PACT_RES, n: 1 });
            c.out.pact = 1;
            c.dirty();
        },
    },
    regain: {
        check(c, a) {
            const r = c.sheet().res[a.regain.res];
            if (!r)
                c.no('none', `«${a.n}»: такого запаса у героя нет`);
            if (r.left >= r.max)
                c.no('full', r.gain ? `Больше ${r.max} держать нельзя. Сначала потратьте` : `«${r.n || r.src.n}»: запас полон, возвращать нечего`);
        },
        run(c, a, opts, paid, rolls) {
            var _b, _c, _e, _f, _g;
            const { res } = a.regain;
            const r = c.sheet().res[res];
            const got = a.regain.n === 'roll' ? (_c = (_b = (c.h.log || []).find((x) => x.id === (rolls === null || rolls === void 0 ? void 0 : rolls.at(-1)))) === null || _b === void 0 ? void 0 : _b.total) !== null && _c !== void 0 ? _c : 0 : c.num((_e = a.regain.n) !== null && _e !== void 0 ? _e : 1, {}, { n: (_f = paid === null || paid === void 0 ? void 0 : paid.n) !== null && _f !== void 0 ? _f : 0 });
            const n = Math.min(got, r.max - r.left);
            c.st.res = { ...c.st.res, [res]: (r.gain ? Math.min(0, ((_g = c.st.res) === null || _g === void 0 ? void 0 : _g[res]) || 0) : c.st.res[res]) - n };
            if (!c.st.res[res])
                delete c.st.res[res];
            c.emit('res.gain', { res, n });
            c.dirty();
        },
    },
    'swap-prep': {
        check(c, a, opts) {
            var _b, _c;
            const { cls, school } = a.swapPrep;
            const have = ((_b = c.st.prep) === null || _b === void 0 ? void 0 : _b[cls]) || [];
            if (!have.length)
                c.no('none', 'Подготовленных заклинаний нет: сначала подготовьте их', { go: 'prep.set' });
            const spell = (id) => c.rules.spells.get(id);
            const words = (list) => Object.fromEntries(list.map((id) => { var _b, _c; return [id, (_c = (_b = spell(id)) === null || _b === void 0 ? void 0 : _b.n) !== null && _c !== void 0 ? _c : id]; }));
            const own = ((_c = c.sheet().book) === null || _c === void 0 ? void 0 : _c[cls]) || [];
            const top = Math.max(0, ...c.sheet().slots.filter((s) => s.max > 0).map((s) => s.lvl));
            const known = new Set([...have, ...alwaysPrepared(walkHero(c.h, c.rules, new Report()), cls)]);
            const into = own.filter((id) => { var _b, _c, _e; return !known.has(id) && (!school || ((_b = spell(id)) === null || _b === void 0 ? void 0 : _b.school) === school) && ((_e = (_c = spell(id)) === null || _c === void 0 ? void 0 : _c.lvl) !== null && _e !== void 0 ? _e : 9) <= top; });
            if (!into.length)
                c.no('none', `В книге нет неподготовленного заклинания${school ? ` школы «${D.SCHOOLS[(school)]}»` : ''} по вашим ячейкам. Впишите его в книгу`);
            if (!have.includes(opts.out))
                c.no('need', 'Какое подготовленное заклинание убрать?', { need: { field: 'out', n: 'Убрать', from: have, words: words(have) } });
            if (!into.includes(opts.into))
                c.no('need', 'Какое подготовить вместо него?', { need: { field: 'into', n: 'Подготовить', from: into, words: words(into) } });
        },
        run(c, a, opts) {
            const { cls } = a.swapPrep;
            c.st.prep = { ...c.st.prep, [cls]: c.st.prep[cls].map((id) => (id === opts.out ? opts.into : id)) };
            c.dirty();
        },
    },
    'zero-awake': {
        run(c) { stayAwake(c); },
    },
    'end-infusion': {
        check(c, a, opts) {
            const list = infusionsOn(c);
            if (!list.length)
                c.no('none', 'Нет ни одного действующего вливания: заканчивать нечего');
            const ids = list.map((x) => x.id);
            if (list.length > 1 && !ids.includes(opts.end))
                c.no('need', 'Какое вливание закончить?', { need: { field: 'end', n: 'Вливание', from: ids, words: Object.fromEntries(ids.map((id) => { var _b, _c, _e; return [id, String((_e = (_c = (_b = c.rules.acts.get(id)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.n) !== null && _e !== void 0 ? _e : id).replace(/^Вливание: /, '')]; })) } });
        },
        run(c, a, opts) {
            stayAwake(c);
            const list = infusionsOn(c);
            endAct(c, list.find((x) => x.id === opts.end) || list[0]);
        },
    },
    'pick-spell': {
        check(c, a, opts) { actPick(c, a, opts); },
        run(c, a, opts) {
            c.st.pick = { ...(c.st.pick || {}), [a.pick]: opts.v };
            c.emit('pick', { c: a.pick, v: opts.v });
            c.dirty();
        },
    },
    'book-take': {
        check(c, a) {
            if (!bookNews(c, a).length)
                c.no('none', 'Всё, что вам по силам из этой книги, уже ваше. Новый круг ячеек откроет остальное');
        },
        run(c, a) {
            var _b;
            const news = bookNews(c, a);
            const cls = 'wizard';
            c.st.book = { ...(c.st.book || {}), [cls]: [...(((_b = c.st.book) === null || _b === void 0 ? void 0 : _b[cls]) || []), ...news] };
            for (const id of news)
                c.emit('book.copy', { spell: id, ok: true, gp: 0, h: 0 });
            c.dirty();
        },
    },
    give: {
        check(c, a, opts) {
            var _b, _c, _e, _f;
            const from = giveFrom(c, a);
            if (a.give.same)
                opts.give = (_e = (_c = (_b = giveHome(c, a)) === null || _b === void 0 ? void 0 : _b.opts) === null || _c === void 0 ? void 0 : _c.give) !== null && _e !== void 0 ? _e : opts.give;
            if (from.length > 1 && !from.includes(opts.give))
                c.no('need', (_f = a.give.ask) !== null && _f !== void 0 ? _f : 'Что сделать?', { need: { field: 'give', n: 'Что сделать', from, words: Object.fromEntries(from.map((id) => { var _b, _c; return [id, (_c = (_b = c.rules.items.get(id)) === null || _b === void 0 ? void 0 : _b.n) !== null && _c !== void 0 ? _c : id]; })) } });
            const on = giveOn(c, a, opts);
            if (!on)
                return;
            const rec = c.rules.items.get(on.id);
            if (!on.list.length)
                c.no('need-item', `«${rec.n}»: сила ложится на обычную вещь, а подходящей в сумке нет. Добавьте её в «Предметах»`, { go: 'item.add' });
            if (on.list.length > 1 && !on.list.some((x) => x.uid === opts.onto)) {
                c.no('need', 'На какую вещь?', { need: { field: 'onto', n: 'Вещь', from: on.list.map((x) => x.uid), words: Object.fromEntries(on.list.map((x) => { var _b, _c; return [x.uid, (_b = x.name) !== null && _b !== void 0 ? _b : (_c = c.rules.items.get(x.id)) === null || _c === void 0 ? void 0 : _c.n]; })) } });
            }
        },
        run(c, a, opts) {
            var _b, _c;
            const on = giveOn(c, a, opts);
            const from = giveFrom(c, a), id = from.length > 1 ? opts.give : from[0];
            const n = (_b = a.give.n) !== null && _b !== void 0 ? _b : 1;
            if (a.eff)
                copyOut(c, a.id);
            const home = a.give.same ? giveHome(c, a) : undefined;
            if (home)
                home.opts = { ...home.opts, give: id };
            const thing = (_c = on === null || on === void 0 ? void 0 : on.list.find((x) => x.uid === opts.onto)) !== null && _c !== void 0 ? _c : on === null || on === void 0 ? void 0 : on.list[0];
            if (thing)
                itemDrop(c, { uid: thing.uid, n: 1 });
            itemAdd(c, { id, n: typeof n === 'string' ? c.dice(n, { kind: 'die', of: a.id }).total : n, ...(thing ? { base: thing.id } : {}) });
            if (a.eff)
                c.h.bag.items.find((x) => x.uid === c.out.uid).via = a.id;
        },
    },
    'table-item': {
        run(c, a, opts, paid, rolls) {
            var _b, _c;
            const total = (_b = (c.h.log || []).find((x) => x.id === (rolls === null || rolls === void 0 ? void 0 : rolls[0]))) === null || _b === void 0 ? void 0 : _b.total;
            const what = (_c = a.table.find((t) => total >= t[0] && total <= t[1])) === null || _c === void 0 ? void 0 : _c[2];
            if (!what)
                return;
            const rec = [...c.rules.items.values()].find((x) => x.n === what);
            itemAdd(c, rec ? { id: rec.id } : { name: what });
        },
    },
    reload: {
        check(c, a, opts, view) {
            var _b, _c, _e;
            const ch = c.sheet().charges[view === null || view === void 0 ? void 0 : view.item];
            if (!ch || ch.left >= ch.max)
                c.no('full', `Магазин полон: ${(_b = ch === null || ch === void 0 ? void 0 : ch.max) !== null && _b !== void 0 ? _b : 0} из ${(_c = ch === null || ch === void 0 ? void 0 : ch.max) !== null && _c !== void 0 ? _c : 0}`);
            if (!ammoIn(c, a.reload.from).length)
                c.no('no-item', `В сумке нет боеприпасов. Положите туда «${(_e = c.rules.items.get(a.reload.from)) === null || _e === void 0 ? void 0 : _e.n}» и перезарядите`, { go: 'bag' });
        },
        run(c, a, opts, paid, rolls, view) {
            var _b, _c;
            const ch = c.sheet().charges[view === null || view === void 0 ? void 0 : view.item];
            const need = ch.max - ch.left;
            let got = 0;
            for (const x of ammoIn(c, a.reload.from)) {
                if (got >= need)
                    break;
                const k = a.reload.full ? 1 : Math.min(need - got, (_b = x.n) !== null && _b !== void 0 ? _b : 1);
                spendItem(c, x.uid, k, (_c = c.rules.items.get(x.id)) === null || _c === void 0 ? void 0 : _c.n);
                got += a.reload.full ? need : k;
            }
            gainCharges(c, view.item, got, ch);
        },
    },
    kin: {
        check(c, a, opts) {
            const { n, ask, from } = a.kins;
            if (!(opts.kin in from))
                c.no('need', ask, { need: { field: 'kin', n, from: Object.keys(from), words: from } });
        },
        run(c, a, opts) {
            const uid = c.sheet().acts.find((x) => x.id === a.id).item;
            const bag = c.h.bag;
            c.h.bag = { ...bag, items: bag.items.map((x) => (x.uid === uid ? { ...x, kin: opts.kin } : x)) };
            c.dirty();
        },
    },
    'pact-restore': {
        check(c) {
            const p = c.sheet().pact;
            if (!p || !p.n)
                c.no('none', 'Ячеек договора у героя нет');
            if (!p.used)
                c.no('none', 'Все ячейки договора целы. Умение вернёт их, когда вы потратите их на заклинания', { go: 'cast' });
        },
        run(c) {
            const n = c.sheet().pact.used;
            delete c.st.res[PACT_RES];
            c.emit('res.gain', { res: PACT_RES, n });
            c.out.pact = n;
            c.dirty();
        },
    },
    'recover-slots': {
        check(c, a, opts, view) {
            var _b, _c, _e, _f, _g, _h;
            if (a.slotBack) {
                slotBack(c, a, opts, view);
                return;
            }
            const sh = c.sheet();
            const cls = (_c = (_b = sh.acts.find((x) => x.id === a.id)) === null || _b === void 0 ? void 0 : _b.src) === null || _c === void 0 ? void 0 : _c.cls;
            const cap = Math.ceil(((_e = sh.levels[cls]) !== null && _e !== void 0 ? _e : 0) / 2) + (cls === 'wizard' ? (_g = (_f = sh.x) === null || _f === void 0 ? void 0 : _f.recover_add) !== null && _g !== void 0 ? _g : 0 : 0);
            const used = ((_h = c.st.slots) === null || _h === void 0 ? void 0 : _h.used) || {};
            const gone = Object.keys(used).map(Number).filter((l) => used[l] > 0), top = Math.min(5, cap);
            const from = gone.filter((l) => l <= top).sort((x, y) => x - y);
            if (!from.length && gone.length)
                c.no('none', `Умение возвращает ячейки до ${top} круга, а потрачены только старше. Их вернёт продолжительный отдых`, { go: 'rest.long' });
            if (!from.length)
                c.no('none', 'Все ячейки целы. Умение вернёт ячейку, когда вы потратите её на заклинание', { go: 'cast' });
            const list = opts.slots;
            if (!Array.isArray(list) || !list.length)
                c.no('need', `Какие ячейки вернуть? Сумма кругов до ${cap}`, { need: { field: 'slots', n: `Круги ячеек, сумма до ${cap}`, from, sum: cap } });
            const want = {};
            for (const l of list) {
                if (!Number.isInteger(l) || l < 1)
                    c.no('bad', 'Круг ячейки — целое число от 1');
                if (l > 5)
                    c.no('bad', 'Ячейки 6 круга и выше так не возвращаются. Возьмите ячейку 5 круга или ниже');
                want[l] = (want[l] || 0) + 1;
            }
            const sum = list.reduce((x, y) => x + y, 0);
            if (sum > cap)
                c.no('bad', `Сумма кругов ${sum}, а можно до ${cap}. Уберите одну ячейку`);
            for (const [l, n] of Object.entries(want))
                if ((used[Number(l)] || 0) < n)
                    c.no('bad', `Потраченных ячеек ${l} круга: ${used[Number(l)] || 0}. Выберите другие`);
        },
        run(c, a, opts) {
            const used = c.st.slots.used;
            for (const l of opts.slots) {
                used[l] -= 1;
                if (!used[l])
                    delete used[l];
                c.emit('slot.gain', { lvl: l });
            }
            c.out.slots = [...opts.slots];
        },
    },
    'divination-slot': {
        check(c, _a, opts) {
            var _b;
            const cap = Math.min(5, Number.isInteger(opts.lvl) ? opts.lvl - 1 : 5);
            const used = ((_b = c.st.slots) === null || _b === void 0 ? void 0 : _b.used) || {};
            const from = Object.keys(used).map(Number).filter((l) => l <= cap && used[l] > 0).sort((x, y) => x - y);
            if (!from.length)
                c.no('none', `Потраченных ячеек до ${cap} круга нет. Возвращать нечего`, { go: 'cast' });
            if (!Number.isInteger(opts.slot))
                c.no('need', 'Ячейку какого круга вернуть? Она ниже круга прорицания', { need: { field: 'slot', n: 'Круг ячейки', from } });
            if (!from.includes(opts.slot))
                c.no('bad', `Вернуть можно потраченную ячейку до ${cap} круга. Выберите другую`);
        },
        run(c, _a, opts) {
            const used = c.st.slots.used;
            used[opts.slot] -= 1;
            if (!used[opts.slot])
                delete used[opts.slot];
            c.emit('slot.gain', { lvl: opts.slot });
            c.out.slots = [opts.slot];
            c.dirty();
        },
    },
    'refuel-slot': {
        check(c, _a, opts) {
            var _b;
            const used = ((_b = c.st.slots) === null || _b === void 0 ? void 0 : _b.used) || {};
            const from = Object.keys(used).map(Number).filter((l) => l <= 3 && used[l] > 0).sort((x, y) => x - y);
            if (!from.length)
                c.no('none', 'Потраченных ячеек 1–3 круга нет. Кольцо вернёт ячейку, когда вы её потратите', { go: 'cast' });
            if (!Number.isInteger(opts.slot))
                c.no('need', 'Ячейку какого круга вернуть?', { need: { field: 'slot', n: 'Круг ячейки', from } });
            if (opts.slot > 3)
                c.no('bad', 'Кольцо возвращает ячейку 3 круга или ниже. Выберите ячейку пониже');
            if (!from.includes(opts.slot))
                c.no('bad', `Потраченных ячеек ${opts.slot} круга нет. Выберите другую`);
        },
        run(c, _a, opts) {
            const used = c.st.slots.used;
            used[opts.slot] -= 1;
            if (!used[opts.slot])
                delete used[opts.slot];
            c.emit('slot.gain', { lvl: opts.slot });
            c.out.slots = [opts.slot];
        },
    },
    'flexible-casting': {
        check(c, a, opts) {
            const sp = c.sheet().res['sorcery-points'];
            if (!sp)
                c.no('none', 'У героя нет единиц чародейства');
            if (!Number.isInteger(opts.slot)) {
                const from = a.id === 'points-to-slot' ? [1, 2, 3, 4, 5] : c.sheet().slotsPay.filter((s) => s.left > 0).map((s) => s.lvl);
                c.no('need', a.id === 'points-to-slot' ? 'Ячейку какого круга создать?' : 'Какую ячейку превратить в единицы?', { need: { field: 'slot', n: 'Круг ячейки', from } });
            }
            if (a.id === 'points-to-slot' && (opts.slot < 1 || opts.slot > 5))
                c.no('bad', 'Создать можно ячейку 1–5 круга');
            if (a.id === 'slot-to-points' && !sp.used)
                c.no('full', 'Запас единиц чародейства полон. Обменивать ячейки есть смысл, когда часть единиц потрачена');
        },
        run(c, a, opts, paid) {
            var _b;
            const st = c.st;
            if (a.id === 'slot-to-points') {
                const n = Math.min(paid.slot, st.res['sorcery-points']);
                st.res['sorcery-points'] -= n;
                if (!st.res['sorcery-points'])
                    delete st.res['sorcery-points'];
                c.emit('res.gain', { res: 'sorcery-points', n });
            }
            else {
                const l = opts.slot;
                st.slots = st.slots || {};
                st.slots.extra = { ...(st.slots.extra || {}), [l]: (((_b = st.slots.extra) === null || _b === void 0 ? void 0 : _b[l]) || 0) + 1 };
                c.emit('slot.gain', { lvl: l, extra: true });
            }
            c.dirty();
        },
    },
    'wild-shape': {},
    'starry-switch': {
        run(c, a) {
            const on = (c.st.act || []).find((x) => x.id.startsWith('starry-form-'));
            on.id = a.id.replace('twinkling-', 'starry-form-');
            c.dirty();
        },
    },
    'tides-of-chaos': {},
    'tamed-surge': { check: (c, _a, opts) => tameCheck(c, opts), run: (c, _a, opts) => tame(c, opts) },
    'add-to-roll': {
        check(c, a, opts) {
            var _b, _c;
            if (opts.sign === -1 && !([]).concat((_b = a.when) !== null && _b !== void 0 ? _b : []).includes('other-roll'))
                c.no('bad', 'Это умение только прибавляет');
            if (opts.roll === undefined)
                return;
            const e = (c.h.log || []).find((x) => x.id === opts.roll);
            if (!e || e.nat === undefined)
                c.no('none', 'Такого броска к20 в журнале нет');
            const when = ([]).concat((_c = a.when) !== null && _c !== void 0 ? _c : []);
            if (a.kinds && !kindFits(a.kinds, e))
                c.no('not-this', `«${a.n || a.id}» — только ${a.kinds.includes('attack') ? 'к броску атаки' : a.kinds.includes('skill') ? 'к проверке навыка' : a.kinds.includes('check') ? 'к проверке характеристики без навыка' : `к проверкам: ${a.kinds.map((k) => { var _b; return ((_b = (D.SKILLS)[k]) === null || _b === void 0 ? void 0 : _b.n) || 'Инициатива'; }).join(', ')}`}`);
            if (dieGiven(a, e, c.h.log || []))
                c.no('once', `Кость «${a.n || a.id}» к этому броску уже дана`);
            const isCheck = e.kind === 'check' || e.kind === 'skill' || e.kind === 'init';
            const isSave = e.kind === 'save' || e.kind === 'conc';
            const fits = (when.includes('fail-save') && isSave && e.ok !== true) || (when.includes('fail-check') && isCheck && e.ok !== true)
                || ((when.includes('check') || when.includes('check-or-save')) && isCheck) || ((when.includes('save') || when.includes('check-or-save')) && isSave)
                || ((when.includes('miss') || when.includes('attack')) && e.kind === 'attack') || when.includes('other-roll');
            const only = String(a.if || '').split(' & ').map((t) => t.trim()).filter((t) => t.startsWith('with:')).flatMap((t) => t.slice(5).split('|'));
            if (only.length && e.kind === 'attack' && !only.includes(e.of))
                c.no('not-this', `«${a.n || a.id}» — только к атаке «${only.map((id) => { var _b, _c, _e; return ((_b = c.sheet().acts.find((x) => x.id === id)) === null || _b === void 0 ? void 0 : _b.n) || ((_e = (_c = c.rules.acts.get(id)) === null || _c === void 0 ? void 0 : _c.a) === null || _e === void 0 ? void 0 : _e.n) || id; }).join('» или «')}»`);
            const same = a.hitOne && [...(e.one || []), ...(c.st.ride && c.st.ride.with === e.of ? [c.st.ride.by] : [])].map((id) => { var _b; return (_b = c.rules.acts.get(id)) === null || _b === void 0 ? void 0 : _b.a; }).find((x) => (x === null || x === void 0 ? void 0 : x.hitOne) === a.hitOne);
            if (same)
                c.no('combo', `На одну атаку берут что-то одно: «${same.n}» или «${a.n}»`);
            if (!fits)
                c.no('not-this', when.includes('fail-save') ? 'Это умение — к проваленному спасброску или промаху атакой' : 'Это умение к такому броску не подходит');
        },
        run(c, a, opts) {
            const log = c.h.log || [];
            const die = [...log].reverse().find((x) => x.of === a.id);
            if (opts.roll === undefined || !die)
                return;
            const e = log.find((x) => x.id === opts.roll);
            const add = (opts.sign === -1 ? -1 : 1) * die.total;
            e.mod += add;
            e.parts = [...(e.parts || []), { n: a.n || a.id, v: add }];
            e.re = (e.re || 0) + 1;
            if (a.hitOne || a.check)
                e.one = [...(e.one || []), a.id];
            d20Total(e);
            if (e.kind === 'init' && c.st.turn)
                c.st.turn = { ...c.st.turn, init: e.total };
            if (a.ifOk) {
                e.back = (a.pay || []).filter((p) => p.res).map((p) => { var _b; return ({ res: p.res, n: (_b = p.n) !== null && _b !== void 0 ? _b : 1, by: a.id }); });
                if (e.ok === false)
                    dieBack(c, e);
            }
            c.emitRoll(e, true);
            concAfterRoll(c, e);
            c.h.log = [...log];
            c.out.roll = e.id;
        },
    },
    'new-attack': {
        check(c) {
            var _b, _c;
            if (!c.fight)
                return;
            const last = (c.h.log || []).findLast((x) => x.kind === 'attack' || x.kind === 'dmg');
            if ((last === null || last === void 0 ? void 0 : last.kind) !== 'attack' || !((_c = (_b = c.st.turn.used) === null || _b === void 0 ? void 0 : _b.hitWith) === null || _c === void 0 ? void 0 : _c.length))
                c.no('after-miss', 'Сначала атакуйте. Если промахнётесь, это умение даст ещё одну атаку', { go: 'attack' });
        },
        run(c, a) {
            var _b;
            if (!c.fight)
                return;
            c.st.turn.used = { ...(c.st.turn.used || {}), grant: { n: 1, only: ((_b = String(a.if || '').match(/with:[^ &]+/)) === null || _b === void 0 ? void 0 : _b[0]) || 'weapon', by: a.id } };
            c.out.grant = { ...c.st.turn.used.grant };
        },
    },
    'reroll-fail': {
        check(c, a) {
            var _b, _c;
            if (!c.viaReroll)
                c.no('after-roll', `«${a.n || ((_c = (_b = c.sheet().acts.find((x) => x.id === a.id)) === null || _b === void 0 ? void 0 : _b.src) === null || _c === void 0 ? void 0 : _c.n) || a.id}» — переброс: сначала бросьте, кнопка появится под броском`);
        },
    },
    lucky: {
        check(c, _a, opts) {
            if (opts.roll === undefined)
                c.no('need', 'К какому броску?', { need: { field: 'roll', n: 'Бросок к20', from: (c.h.log || []).filter((x) => x.nat !== undefined).slice(-3).map((x) => x.id) } });
            const e = (c.h.log || []).find((x) => x.id === opts.roll);
            if (!e || e.nat === undefined || !e.dice.length)
                c.no('none', 'Такого броска к20 в журнале нет');
            if (e.luck)
                c.no('once', 'К этому броску очко удачи уже потрачено. Следующее можно потратить на другой бросок');
        },
        run(c, _a, opts) {
            const log = c.h.log || [];
            const e = log.find((x) => x.id === opts.roll);
            e.dice.push({ d: 20, v: rollDie(20, c.src) });
            delete e.take;
            e.adv = 1;
            e.luck = true;
            e.re = (e.re || 0) + 1;
            d20Total(e);
            c.emitRoll(e, true);
            concAfterRoll(c, e);
            c.h.log = [...log];
            c.out.roll = e.id;
        },
    },
    'roll-pass': {
        check(c, a, opts) {
            var _b;
            if (opts.roll === undefined)
                return;
            const e = (c.h.log || []).find((x) => x.id === opts.roll);
            if (!e || e.nat === undefined)
                c.no('none', 'Такого броска к20 в журнале нет');
            const onlyConc = ([]).concat((_b = a.when) !== null && _b !== void 0 ? _b : []).every((w) => w === 'fail-conc');
            if (onlyConc && e.kind !== 'conc')
                c.no('not-this', `«${a.n || a.id}» — только к спасброску концентрации`);
            if (e.kind !== 'save' && e.kind !== 'conc')
                c.no('not-this', `«${a.n || a.id}» — только к спасброску`);
            if (e.ok === true)
                c.no('not-this', 'Спасбросок и так успешен');
        },
        run(c, _a, opts) {
            if (opts.roll === undefined)
                return;
            const log = c.h.log || [];
            const e = log.find((x) => x.id === opts.roll);
            e.ok = true;
            e.pass = true;
            e.re = (e.re || 0) + 1;
            c.emitRoll(e, true);
            concAfterRoll(c, e);
            c.h.log = [...log];
            c.out.roll = e.id;
        },
    },
    'init-swap': {
        check(c, a, opts) {
            var _b;
            const t = c.st.turn;
            if (!t || t.init === undefined)
                c.no('no-init', 'Сначала начните бой и бросьте инициативу: меняются сразу после неё');
            if (t.round > 1)
                c.no('late', 'Меняются сразу после броска инициативы, а бой уже идёт. В следующем бою получится');
            if (c.sheet().cond.includes('incapacitated'))
                c.no('incapacitated', `Герой недееспособен: ${condWhy(c.sheet())}. Поменяться нельзя`);
            if (((_b = c.sheet().res[a.id]) === null || _b === void 0 ? void 0 : _b.left) === 0)
                c.no('used', 'В этом бою вы уже поменялись местами');
            if (!Number.isInteger(opts.n))
                c.no('need', 'Какая инициатива у союзника?', { need: { field: 'n', n: 'Инициатива союзника', from: range(1, 40) } });
        },
        run(c, a, opts) {
            const was = c.st.turn.init;
            c.st.turn = { ...c.st.turn, init: opts.n };
            const e = (c.h.log || []).findLast((x) => x.kind === 'init');
            if (e) {
                e.swap = opts.n;
                c.emitRoll(e, true);
                c.h.log = [...c.h.log];
                c.out.roll = e.id;
            }
            c.out.say = [...(c.out.say || []), { n: a.n || a.id, v: `ваша инициатива теперь ${opts.n}, у союзника ${was}. Скажите мастеру` }];
            c.dirty();
        },
    },
    'roll-twenty': {
        check(c, _a, opts) {
            if (opts.roll === undefined)
                return;
            const e = (c.h.log || []).find((x) => x.id === opts.roll);
            if (!e || e.nat === undefined || !e.dice.length)
                c.no('none', 'Такого броска к20 в журнале нет');
            if (_a.nat !== undefined && e.nat !== _a.nat)
                c.no('not-this', `«${_a.n || _a.id}» — только когда на к20 выпало ${_a.nat}`);
            if (_a.to !== undefined && e.nat >= _a.to)
                c.no('not-this', `«${_a.n || _a.id}» — когда на к20 выпало меньше ${_a.to}`);
            if (![...(_a.nat || _a.to ? ['save', 'conc'] : []), 'check', 'skill', 'init', 'attack'].includes(e.kind))
                c.no('not-this', `«${_a.n || _a.id}» — к проверке или промаху атакой, не к спасброску`);
        },
        run(c, _a, opts) {
            var _b;
            if (opts.roll === undefined)
                return;
            const log = c.h.log || [];
            const e = log.find((x) => x.id === opts.roll);
            if (e.kind === 'attack' && _a.nat === undefined && _a.to === undefined) {
                e.sure = true;
                delete e.fumble;
                e.re = (e.re || 0) + 1;
                c.out.hit = true;
                c.emitRoll(e, true);
                c.h.log = [...log];
                c.out.roll = e.id;
                return;
            }
            e.dice = [{ d: 20, v: (_b = _a.to) !== null && _b !== void 0 ? _b : 20, was: e.nat }];
            delete e.take;
            e.adv = 0;
            e.re = (e.re || 0) + 1;
            const crit = e.crit20;
            if (e.kind !== 'attack')
                delete e.crit20;
            d20Total(e);
            if (e.kind === 'attack') {
                if (!_a.nat)
                    e.crit = undefined;
                if (!_a.to)
                    c.out.hit = true;
            }
            if (crit !== undefined && !_a.to)
                e.crit20 = crit;
            c.emitRoll(e, true);
            concAfterRoll(c, e);
            c.h.log = [...log];
            c.out.roll = e.id;
        },
    },
    'spell-bombardment': {
        check(c, _a, opts) {
            const log = c.h.log || [];
            const hasMax = (x) => x.dice.some((d) => d.v === d.d && !d.add);
            if (opts.roll === undefined && opts.rolls) {
                const list = rollsOf(c, opts).filter((x) => x.kind === 'dmg' && c.rules.spells.has(x.of));
                if (!list.length)
                    c.no('not-this', 'Только к урону заклинания');
                const top = list.find(hasMax);
                if (!top)
                    c.no('no-max', 'На костях урона нет максимума: умение не срабатывает. Оно сработает, когда на кости выпадет наибольшее число');
                opts.roll = top.id;
            }
            const e = log.find((x) => x.id === opts.roll);
            if (!e)
                c.no('need', 'К какому броску урона?', { need: { field: 'roll', n: 'Бросок урона заклинания', ...rollList(c, log.filter((x) => x.kind === 'dmg' && c.rules.spells.has(x.of))) } });
            if (e.kind !== 'dmg' || !c.rules.spells.has(e.of))
                c.no('not-this', 'Только к урону заклинания');
            if (!hasMax(e))
                c.no('no-max', 'На костях урона нет максимума: умение не срабатывает. Оно сработает, когда на кости выпадет наибольшее число');
        },
        run(c, _a, opts) {
            const log = c.h.log || [];
            const e = log.find((x) => x.id === opts.roll);
            const top = e.dice.find((x) => x.v === x.d && !x.add);
            const v = rollDie(top.d, c.src);
            const was = e.total;
            e.dice.push({ d: top.d, v, add: true });
            e.total += v;
            e.re = (e.re || 0) + 1;
            c.emitRoll(e, true);
            c.h.log = [...log];
            c.out.roll = e.id;
            c.out.after = rollMoved(c, e, was);
        },
    },
    'reroll-die': {
        check(c, a, opts) {
            if (!opts.rolls && opts.roll === undefined)
                c.no('after-roll', `«${a.n || a.id}» — сразу после броска урона: нажмите его под итогом броска`);
            if (!lowOf(c, a, opts))
                c.no('nothing', 'Все кости этого урона выпали не ниже среднего: перебрасывать нечего');
        },
        run(c, a, opts) {
            const low = (lowOf(c, a, opts));
            const was = low.e.total;
            const old = low.e.dice[low.i];
            low.e.dice[low.i] = { ...old, v: rollDie(old.d, c.src), was: old.v };
            retotal(low.e);
            low.e.re = (low.e.re || 0) + 1;
            c.h.log = [...(c.h.log || [])];
            c.emitRoll(low.e, true);
            c.out.after = rollMoved(c, low.e, was);
        },
    },
    'reroll-dmg': {
        check(c, a, opts) {
            if (!opts.rolls && opts.roll === undefined)
                c.no('after-roll', `«${a.n || a.id}» — сразу после броска урона: нажмите его под итогом броска`);
            if (!ownDmg(c, opts).length)
                c.no('not-this', `«${a.n || a.id}» — только к костям урона самого оружия`);
        },
        run(c, a, opts) {
            const list = ownDmg(c, opts);
            const moved = [];
            for (const e of list) {
                const was = e.total;
                e.dice = e.dice.map((x) => ({ ...x, v: rollDie(x.d, c.src), was: x.v }));
                retotal(e);
                e.re = (e.re || 0) + 1;
                c.h.log = [...(c.h.log || [])];
                c.emitRoll(e, true);
                moved.push(rollMoved(c, e, was));
            }
            c.out.after = moved.length === 1 ? moved[0] : { ...moved[0], was: moved.reduce((s, m) => s + m.was, 0), total: moved.reduce((s, m) => s + m.total, 0), foes: moved.flatMap((m) => m.foes || []) };
        },
    },
    'low-roll': {
        check(c, a, opts) {
            if (!opts.rolls && opts.roll === undefined)
                c.no('after-roll', `«${a.n || a.id}» — сразу после броска урона: нажмите его под итогом броска`);
            if (!rollsOf(c, opts).some((x) => x.kind === 'dmg' && lows(x, a.to).length))
                c.no('nothing', `На костях урона нет чисел меньше ${a.to}: менять нечего`);
        },
        run(c, a, opts) {
            const moved = [];
            for (const e of rollsOf(c, opts).filter((x) => x.kind === 'dmg' && lows(x, a.to).length)) {
                const was = e.total;
                for (const i of lows(e, a.to))
                    e.dice[i] = { ...e.dice[i], v: a.to, was: e.dice[i].v };
                retotal(e);
                e.re = (e.re || 0) + 1;
                c.h.log = [...(c.h.log || [])];
                c.emitRoll(e, true);
                moved.push(rollMoved(c, e, was));
            }
            c.out.after = moved.length === 1 ? moved[0] : { ...moved[0], was: moved.reduce((s, m) => s + m.was, 0), total: moved.reduce((s, m) => s + m.total, 0), foes: moved.flatMap((m) => m.foes || []) };
        },
    },
    'max-roll': {
        check(c, a, opts) {
            if (!opts.rolls && opts.roll === undefined)
                c.no('after-roll', `«${a.n || a.id}» — сразу после броска урона: нажмите его под итогом броска`);
            const list = maxable(c, a, opts);
            if (!list.length) {
                const types = typesOfIf(a);
                const fit = rollsOf(c, opts).some((x) => { var _b; return x.kind === 'dmg' && types.includes((_b = x.tags) === null || _b === void 0 ? void 0 : _b[0]); });
                c.no(fit ? 'max' : 'not-this', fit ? 'Урон и так наибольший: менять нечего' : `«${a.n || a.id}» — только к урону: ${types.map((t) => String(D.DAMAGE[(t)] || t).toLowerCase()).join(' или ')}`);
            }
        },
        run(c, a, opts) {
            var _b;
            const log = c.h.log || [];
            const moved = [];
            for (const e of maxable(c, a, opts)) {
                const was = e.total;
                e.dice = e.dice.map((x) => (x.v >= x.d ? x : { ...x, v: x.d, was: x.v }));
                e.max = true;
                retotal(e);
                e.re = (e.re || 0) + 1;
                c.emitRoll(e, true);
                moved.push(rollMoved(c, e, was));
            }
            c.h.log = [...log];
            c.out.roll = (_b = moved[0]) === null || _b === void 0 ? void 0 : _b.roll;
            c.out.after = moved.length === 1 ? moved[0] : { ...moved[0], was: moved.reduce((s, m) => s + m.was, 0), total: moved.reduce((s, m) => s + m.total, 0), foes: moved.flatMap((m) => m.foes || []) };
        },
    },
    'add-die': {
        check(c, a, opts) {
            const kind = afterKind(a);
            if (!opts.rolls && opts.roll === undefined)
                c.no('after-roll', `«${a.n || a.id}» — сразу после броска ${kind === 'heal' ? 'лечения' : 'урона'}: нажмите его под итогом броска`);
            const e = rollsOf(c, opts).find((x) => (kind === 'any' ? x.kind === 'dmg' || x.kind === 'heal' : x.kind === kind));
            if (!e)
                c.no('not-this', `«${a.n || a.id}» — к броску ${kind === 'heal' ? 'лечения' : 'урона'} заклинания`);
            if ((e.adds || []).includes(a.id))
                c.no('once', `«${a.n || a.id}» уже прибавлено к этому броску`);
            opts.roll = e.id;
        },
        run(c, a, opts) {
            const log = c.h.log || [];
            const e = log.find((x) => x.id === opts.roll);
            const die = [...log].reverse().find((x) => x.of === a.id && x.kind === 'die');
            if (!e || !die)
                return;
            const was = e.total;
            e.dice = [...e.dice, ...die.dice.map((x) => ({ ...x, add: true }))];
            e.mod = (e.mod || 0) + (die.mod || 0);
            e.adds = [...(e.adds || []), a.id];
            retotal(e);
            e.re = (e.re || 0) + 1;
            c.emitRoll(e, true);
            c.h.log = [...log];
            c.out.roll = e.id;
            c.out.after = { ...rollMoved(c, e, was), add: die.total };
        },
    },
    'extra-dmg': {
        check(c, a, opts) {
            var _b;
            if (c.fight && (((_b = c.st.turn.used) === null || _b === void 0 ? void 0 : _b.once) || []).includes(a.id))
                c.no('once', `«${a.n || a.id}» — раз в ход. В этот ход уже было`);
            if (rollsOf(c, opts).some((x) => (x.adds || []).includes(a.id)))
                c.no('once', `«${a.n || a.id}» уже прибавлено к этому урону`);
            const foes = [...new Set(rollsOf(c, opts).flatMap((x) => { var _b; return (((_b = x.to) === null || _b === void 0 ? void 0 : _b.foes) || []).map((f) => f.id); }))].filter((id) => foesOf(c.st).some((f) => f.id === id && !f.down));
            if (opts.foe === undefined && foes.length > 1)
                c.no('need', 'По какой цели?', { need: { field: 'foe', n: 'Цель', from: foes } });
            if (opts.foe === undefined && foes.length === 1)
                opts.foe = foes[0];
            if (opts.foe !== undefined && !foesOf(c.st).some((f) => f.id === opts.foe))
                c.no('no-foe', 'Такой цели нет');
            (c).afterMark = (c.h.log || []).length;
        },
        run(c, a, opts) {
            var _b, _c, _e, _f, _g;
            if (c.fight) {
                const u = (c.st.turn.used = c.st.turn.used || {});
                u.once = [...(u.once || []), a.id];
            }
            for (const x of rollsOf(c, opts))
                x.adds = [...(x.adds || []), a.id];
            const log = c.h.log || [];
            const mine = log.slice((_b = (c).afterMark) !== null && _b !== void 0 ? _b : 0).filter((x) => x.of === a.id && x.kind === 'dmg');
            const by = {};
            for (const x of mine)
                by[(_e = (_c = x.tags) === null || _c === void 0 ? void 0 : _c[0]) !== null && _e !== void 0 ? _e : 'none'] = (by[(_g = (_f = x.tags) === null || _f === void 0 ? void 0 : _f[0]) !== null && _g !== void 0 ? _g : 'none'] || 0) + x.total;
            const out = { extra: mine.reduce((s, x) => s + x.total, 0), by };
            if (opts.foe !== undefined && out.extra) {
                delete c.out.hurt;
                out.foes = [hurtFoe(c, opts.foe, by)];
                markTo(c, mine.map((x) => x.id), [{ id: opts.foe }]);
            }
            c.out.after = out;
        },
    },
    'grim-harvest': {
        check(c, a, opts) {
            if (!Number.isInteger(opts.lvl) || opts.lvl < 1 || !opts.spell)
                c.no('after-roll', `«${a.n || a.id}» — после урона заклинанием 1 круга и выше: нажмите её под итогом броска`);
        },
        run(c, _a, opts) {
            var _b;
            const rec = c.rules.spells.get(opts.spell);
            const n = ((rec === null || rec === void 0 ? void 0 : rec.school) === 'necromancy' ? 3 : 2) * opts.lvl;
            healBy(c, n);
            c.out.after = { heal: n, healed: (_b = c.out.healed) !== null && _b !== void 0 ? _b : 0 };
        },
    },
};
const lows = (e, to) => (e.dice || []).flatMap((d, i) => (d.v < Math.min(to, d.d) ? [i] : []));
function typesOfIf(a) {
    const m = String(a.if || '').match(/(?:^|& *)type:([a-z|-]+)/);
    return m ? m[1].split('|') : [];
}
function ownDmg(c, opts) {
    return rollsOf(c, opts).filter((x) => { var _b; return x.kind === 'dmg' && ((_b = x.dice) === null || _b === void 0 ? void 0 : _b.length) && !c.rules.acts.get(x.of) && !c.rules.spells.get(x.of); }).slice(0, 1);
}
function maxable(c, a, opts) {
    const types = typesOfIf(a);
    return rollsOf(c, opts).filter((x) => { var _b; return x.kind === 'dmg' && (!types.length || types.includes((_b = x.tags) === null || _b === void 0 ? void 0 : _b[0])) && x.dice.some((d) => d.v < d.d); });
}
function lowOf(c, a, opts) {
    const types = typesOfIf(a);
    return rollsOf(c, opts).filter((x) => { var _b; return x.kind === 'dmg' && (!types.length || types.includes((_b = x.tags) === null || _b === void 0 ? void 0 : _b[0])); })
        .flatMap((e) => lowDice(e).map((i) => ({ e, i, bad: (e.dice[i].d + 1) / 2 - e.dice[i].v })))
        .sort((x, y) => y.bad - x.bad)[0];
}
function afterKind(a) {
    var _b;
    const w = ([]).concat((_b = a.when) !== null && _b !== void 0 ? _b : []);
    const heal = w.includes('heal-roll');
    const dmg = w.some((x) => x === 'dmg-roll' || x === 'cast-dmg' || x === 'my-dmg');
    return heal && dmg ? 'any' : heal ? 'heal' : 'dmg';
}
const expOk = (k) => (k === null || k === void 0 ? void 0 : k.prof) === 1;
export function wayOf(c, rec, way, field = 'way', mine = false) {
    const has = (w) => { var _b; return ((_b = w.mods) === null || _b === void 0 ? void 0 : _b.length) > 0 && w.mods.every((m) => { var _b, _c, _e; return (m.k.startsWith('skill.prof.') && ((_b = c.sheet().skills[m.k.slice(11)]) === null || _b === void 0 ? void 0 : _b.prof)) || (m.k.startsWith('skill.exp.') && mine && !expOk(c.sheet().skills[m.k.slice(10)])) || (m.k.startsWith('prof.tool.') && ((_e = (_c = c.sheet().prof) === null || _c === void 0 ? void 0 : _c.tools) === null || _e === void 0 ? void 0 : _e.includes(m.k.slice(10)))); }); };
    const list = rec.eff.pick.filter((w) => !has(w));
    if (!list.length)
        c.no('none', `«${rec.n}»: вам тут нечего усилить. Годится только навык, которым вы владеете и у которого мастерство ещё не удвоено`);
    if (!list.some((w) => w.id === way)) {
        c.no('need', `«${rec.n}»: ${rec.eff.ask || 'какой вариант?'}`, { need: { field, n: 'Вариант', from: list.map((w) => w.id), words: Object.fromEntries(list.map((w) => [w.id, w.n])) } });
    }
    return way;
}
export function wayByHp(rec, hp) {
    var _b, _c;
    const list = ((_b = rec === null || rec === void 0 ? void 0 : rec.eff) === null || _b === void 0 ? void 0 : _b.pick) || [];
    if (hp === undefined || !list.some((w) => w.upto !== undefined))
        return undefined;
    return (_c = (list.find((w) => hp <= w.upto) || list.find((w) => w.upto === undefined))) === null || _c === void 0 ? void 0 : _c.id;
}
function sideRec(rec, w) {
    const out = { ...rec };
    for (const k of w.off || [])
        delete out[k];
    if (w.to)
        out.cond = w.to.map((id) => ({ id }));
    if (w.dur === 'inst') {
        delete out.eff;
        out.dur = 'inst';
    }
    else if (!w.mods && !w.cond && !w.thp && !w.turn) {
        const { pick: _, ...eff } = rec.eff;
        out.eff = eff;
    }
    return out;
}
const themHeld = (dur) => { var _b; return dur === 'special' || dur === 'disp' || ((_b = durSecs(dur)) !== null && _b !== void 0 ? _b : 0) >= 60; };
function sidePick(rec) {
    var _b, _c;
    const list = (_b = rec.eff) === null || _b === void 0 ? void 0 : _b.pick;
    if (!list)
        return false;
    if (rec.eff.caster)
        return true;
    if (list.some((w) => w.off || w.to || w.dur === 'inst'))
        return true;
    if (rec.eff.them)
        return !!((_c = rec.eff.acts) === null || _c === void 0 ? void 0 : _c.some((a) => a.way));
    return rec.range !== 'self' && list.every((w) => !w.mods && !w.cond && !w.thp && !w.turn);
}
const SPELL_HOOKS = new Set(['chaos-bolt', 'absorb-elements', 'contingency', 'reroll-fail', 'roll-twenty']);
function lentEntry(c, rec, known) {
    var _b, _c;
    const sh = c.sheet(), v = c.viaAct;
    const byCls = (sc) => (sc ? { id: rec.id, cls: sc.cls, ab: sc.ab, dc: sc.dc, atk: sc.atk } : null);
    let entry = null;
    if (v.ab) {
        const ab = [v.ab].flat().sort((a, b) => sh.mod[b] - sh.mod[a])[0];
        const m = sh.mod[ab];
        entry = { id: rec.id, ab, dc: 8 + sh.pb + m, atk: sh.pb + m };
    }
    else if (v.cls) {
        entry = known.find((s) => s.cls === v.cls) || byCls(sh.spellcasting.find((x) => x.cls === v.cls));
    }
    const ofItem = v.item || v.ofItem;
    if (ofItem && (v.dc !== undefined || v.atk !== undefined)) {
        const best = entry || bestCast(sh.spellcasting);
        return { id: rec.id, dc: (_b = v.dc) !== null && _b !== void 0 ? _b : best === null || best === void 0 ? void 0 : best.dc, atk: (_c = v.atk) !== null && _c !== void 0 ? _c : best === null || best === void 0 ? void 0 : best.atk, fixed: true };
    }
    if (ofItem)
        return entry || bestCast([...known.filter(slotOwn), ...sh.spellcasting.map(byCls)]) || null;
    return entry || known[0] || null;
}
function durBySlot(eff, slot) {
    if (!(eff === null || eff === void 0 ? void 0 : eff.durUp))
        return undefined;
    let best;
    let at = 0;
    for (const [k, v] of Object.entries(eff.durUp))
        if (slot >= Number(k) && Number(k) > at)
            [best, at] = [v, Number(k)];
    return best;
}
export function cast(c, cmd) {
    var _b, _c, _e, _f, _g, _h, _j, _k, _l, _m, _p, _q, _r, _s, _t, _u, _v, _y, _z, _0, _1, _2, _3, _4, _5, _6, _7, _8, _9, _10, _11, _12, _13, _14, _15, _16, _17, _18, _19, _20, _21, _22, _23, _24, _25, _26, _27, _28, _29, _30, _31, _32, _33, _34, _35, _36, _37, _38, _39, _40, _41, _42, _43, _44, _45, _46, _47, _48, _49, _50, _51, _52, _53, _54, _55, _56, _57, _58, _59, _60, _61, _62, _63, _64, _65, _66, _67, _68, _69, _70, _71, _72, _73, _74, _75, _76, _77, _78, _79, _80, _81, _82, _83, _84, _85, _86, _87, _88, _89, _90, _91, _92, _93, _94, _95, _96, _97, _98, _99, _100, _101, _102, _103, _104, _105, _106, _107, _108, _109, _110, _111, _112, _113, _114, _115, _116, _117, _118, _119, _120, _121, _122, _123, _124, _125, _126, _127, _128, _129, _130, _131, _132;
    if (cmd.held)
        return castHeld(c, cmd);
    const rules = c.rules;
    const st = c.st;
    let rec = rules.spells.get(cmd.spell);
    if (!rec)
        c.no('unknown', 'Такого заклинания нет в правилах');
    if ((_b = c.viaAct) === null || _b === void 0 ? void 0 : _b.sure)
        rec = { ...rec, roll: undefined, eff: undefined };
    alive(c);
    const ready = cmd.ready !== undefined;
    const when = ready ? String(cmd.ready).trim() : '';
    if (ready) {
        if (c.viaAct)
            c.no('bad', 'Подготовить можно только своё заклинание');
        if (!c.fight)
            c.no('fight', 'Подготовка бывает только в бою. Начните бой кнопкой хода', { go: 'turn.start' });
        if (!when)
            c.no('when', 'Напишите, что должно случиться: например, «гоблин выйдет из-за угла»');
        if (rec.time !== 'action')
            c.no('ready-time', `Подготовить можно заклинание, которое накладывается одним действием. «${rec.n}» наложите в свой ход как обычно`);
        if ((cmd.meta || []).length || (((_c = cmd.opts) === null || _c === void 0 ? void 0 : _c.with) || []).length)
            c.no('ready-meta', 'Подготовьте заклинание без метамагии и добавок: их выберете, когда будете накладывать обычно');
    }
    if (rec.less !== undefined && !c.inDmg)
        c.no('in-damage', `«${rec.n}» отмечается в «Меня ранили»: впишите урон и включите его там`, { go: 'hp.damage' });
    if (onBlow(rec) && !c.moment) {
        const any = [].concat(rec.when).includes(('miss'));
        c.no('after-hit', `«${rec.n}» накладывают сразу после ${any ? 'своего выстрела, попали вы или нет' : 'попадания'}. Атакуйте: ${any ? 'когда станет ясно, попали ли вы' : 'когда попадёте'}, заклинание будет среди того, что можно добавить${any ? '' : ' к урону'}`, { go: 'attack' });
    }
    const sh = c.sheet();
    const plain = rec;
    c.early = c.fight && !c.viaAct && !c.hold && !ready && rec.lvl > 0 && cmd.via !== 'surge' && !((_e = cmd.meta) === null || _e === void 0 ? void 0 : _e.length) && !((_g = (_f = cmd.opts) === null || _f === void 0 ? void 0 : _f.with) === null || _g === void 0 ? void 0 : _g.length) && !cmd.quick
        ? () => { var _b, _c; return c.spend(cmd.via === 'ritual' ? '10 min' : (_c = (_b = sh.spells.find((s) => s.id === plain.id && s.time)) === null || _b === void 0 ? void 0 : _b.time) !== null && _c !== void 0 ? _c : plain.time, { spell: { id: plain.id, lvl: plain.lvl, time: plain.time, slot: cmd.via === 'slot' || cmd.via === 'pact' } }); } : null;
    const opts = { ...fullOpts(cmd.opts || {}) };
    const bead = c.hold ? 'contingency' : c.viaAct ? undefined : (opts.with || []).find((id) => { var _b, _c; return ((_c = (_b = rules.acts.get(id)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.hook) === 'bead'; });
    if (bead && !c.hold) {
        if (ready || (cmd.meta || []).length || opts.with.length > 1)
            c.no('bead-meta', 'В бусину убирают заклинание без метамагии и других добавок: снимите их');
        if (['ritual', 'res', 'alt'].includes(cmd.via))
            c.no('bead-slot', 'В бусину убирают только заклинание, наложенное ячейкой: выберите ячейку');
    }
    const wait = ready || !!bead;
    if (sh.body && !c.viaAct && !sh.spells.some((s) => s.id === rec.id)) {
        const why = ((_h = sh.off.find((x) => x.kind === 'spell' && x.id === rec.id)) === null || _h === void 0 ? void 0 : _h.why) || bodySpell(sh.body, rec);
        if (why)
            c.no('form', bodyWords(why, sh.body, rec.n), { go: BODY_GO });
    }
    if (sh.no.cast) {
        const from = sh.changes.get('no.cast', {}, sh.hpOk).map((e) => e.src).filter(Boolean);
        const eff = from.find((s) => s.kind !== 'armor');
        if (eff && !from.some((s) => s.kind === 'armor'))
            c.no('no-cast', `Пока действует «${eff.n || eff.id}», заклинания не накладываются. Закончите этот эффект или дождитесь его конца`, { go: 'act.end' });
        c.no('armor', 'В доспехе без владения заклинания не накладываются. Снимите доспех', { go: 'item.off' });
    }
    if (rec.lvl > 0 && cmd.via !== 'surge' && sh.changes.get('only.cantrip', {}, sh.hpOk).length) {
        const src = sh.changes.get('only.cantrip', {}, sh.hpOk)[0].src;
        c.no('only-cantrip', `После «${(src === null || src === void 0 ? void 0 : src.n) || (src === null || src === void 0 ? void 0 : src.id)}» до конца вашего следующего хода накладываются только заговоры`, { go: 'turn.end' });
    }
    if (sh.cond.includes('incapacitated'))
        c.no('incapacitated', 'Герой недееспособен: заклинания сейчас нельзя. Снимите состояние, когда оно закончится', { go: 'cond' });
    if (opts.vs && (rec.dmg || rec.save || rec.atk))
        charmedBy(c, opts.vs);
    if (cmd.foe !== undefined && rec.atk) {
        const f = foesOf(st).find((x) => x.id === cmd.foe);
        if (!f)
            c.no('no-foe', 'Такой цели нет. Добавьте её кнопкой «+ враг»', { go: 'foe.add' });
        if (!opts.vs)
            charmedBy(c, f === null || f === void 0 ? void 0 : f.n);
    }
    if (rec.hook && !SPELL_HOOKS.has(rec.hook))
        c.no('later', `«${rec.n}» лист пока не считает сам: сыграйте по описанию, а ячейку поправьте вручную`);
    const later = ((_j = rec.eff) === null || _j === void 0 ? void 0 : _j.pickAt) && opts.way === undefined ? rec : undefined;
    const side = sidePick(rec) && !wait
        ? rec.eff.pick.find((w) => { var _b, _c, _e, _f, _g; return w.id === (((_b = c.viaAct) === null || _b === void 0 ? void 0 : _b.surge) || later ? (_c = opts.way) !== null && _c !== void 0 ? _c : rec.eff.pick[0].id : wayOf(c, rec, (_e = opts.way) !== null && _e !== void 0 ? _e : wayByHp(rec, (_g = (_f = foesOf(st).find((x) => x.id === cmd.foe)) === null || _f === void 0 ? void 0 : _f.hp) === null || _g === void 0 ? void 0 : _g.cur))); }) : undefined;
    if (side && side.dur !== 'inst' && typeof rec.eff.many === 'number' && (st.act || []).filter((x) => x.id === rec.id && x.src === 'spell').length >= rec.eff.many) {
        c.no('many', `«${rec.n}»: уже держится ${rec.eff.many} длящихся эффекта, больше нельзя. Закончите один из них, в бою это действие`, { go: 'act.end' });
    }
    if (side)
        rec = sideRec(rec, side);
    const pickT = (((_k = rec.eff) === null || _k === void 0 ? void 0 : _k.mods) || []).find((m) => typeof m.k === 'string' && m.k.startsWith('dmg.dice.') && Array.isArray(m.t));
    if (pickT && !wait && !(typeof opts.type === 'string' && pickT.t.includes(opts.type)))
        c.no('need', 'Какой вид урона?', { need: { field: 'type', n: 'Вид урона', from: pickT.t } });
    const all = sh.spells.filter((s) => s.id === rec.id);
    const mine = cmd.cls === undefined || c.viaAct ? all : all.filter((s) => s.cls === cmd.cls);
    const classOwn = slotOwn;
    let entry = null;
    let slot = rec.lvl;
    let via = cmd.via;
    let quickRes = '';
    if (c.viaAct) {
        via = c.viaAct.surge ? 'surge' : 'act';
        entry = lentEntry(c, rec, all);
        slot = (_l = c.viaAct.slot) !== null && _l !== void 0 ? _l : rec.lvl;
    }
    else {
        const rites = ritualsOf(sh, rules, rec, cmd.cls);
        const rit = (cmd.quick && (rites.find((x) => { var _b; return ((_b = quickRitual(sh, x)) === null || _b === void 0 ? void 0 : _b.left) > 0; }) || rites.find((x) => quickRitual(sh, x)))) || rites[0];
        const bookCls = rec.lvl > 0 ? sh.spellcasting.find((x) => { var _b, _c; return (_c = (_b = sh.book) === null || _b === void 0 ? void 0 : _b[x.cls]) === null || _c === void 0 ? void 0 : _c.includes(rec.id); }) : null;
        if (!mine.length && !(via === 'ritual' && (rit === null || rit === void 0 ? void 0 : rit.book))) {
            const other = cmd.cls !== undefined && all.find((x) => x.cls);
            if (other)
                c.no('not-prepared', `Класс «${(_p = (_m = rules.classes.get(cmd.cls)) === null || _m === void 0 ? void 0 : _m.n) !== null && _p !== void 0 ? _p : cmd.cls}» сейчас не держит «${rec.n}» готовым. Наложите его как заклинание класса «${(_q = rules.classes.get(other.cls)) === null || _q === void 0 ? void 0 : _q.n}»`);
            const prepNow = c.st.prepOpen ? 'Его ещё можно подготовить: день не начался' : 'Подготовьте его после долгого отдыха';
            const prepGo = c.st.prepOpen ? 'prep.set' : 'rest.long';
            if (bookCls)
                c.no('not-prepared', `«${rec.n}» в книге, но не подготовлено. ${prepNow}${rec.ritual ? ' или наложите ритуалом' : ''}`, { go: prepGo });
            const prepCls = sh.spellcasting.find((x) => { var _b; return x.prep && onList(c.h, rec, (_b = castOf(rules, x.cls, sh.subs[x.cls])) === null || _b === void 0 ? void 0 : _b.list, x.adds); });
            if (prepCls && ((_r = sh.book) === null || _r === void 0 ? void 0 : _r[prepCls.cls]) && rec.lvl > 0)
                c.no('not-in-book', `«${rec.n}» нет в книге заклинаний. Перепишите его в книгу, потом подготовьте`, { go: 'book.copy' });
            if (prepCls && rec.lvl > 0)
                c.no('not-prepared', `«${rec.n}» не подготовлено. ${prepNow}`, { go: prepGo });
            c.no('not-known', `«${rec.n}» нет среди заклинаний героя`);
        }
        via = via || defaultWay(sh, rules, rec, mine, cmd.slot);
        switch (via) {
            case 'free':
                entry = mine.find((s) => rec.lvl === 0 || (s.how === 'innate' && !s.res && s.ritual !== 'only'));
                if (!entry)
                    c.no('need-slot', `«${rec.n}» накладывается ячейкой`, { go: 'slot' });
                slot = (_s = entry.slot) !== null && _s !== void 0 ? _s : rec.lvl;
                break;
            case 'slot':
                entry = mine.find(classOwn);
                if (!entry || rec.lvl === 0)
                    c.no('bad', `«${rec.n}» так не накладывается`);
                slot = (_t = cmd.slot) !== null && _t !== void 0 ? _t : rec.lvl;
                if (!(Number.isInteger(slot) && slot >= rec.lvl && slot <= 9))
                    c.no('bad', `Ячейка нужна не ниже ${rec.lvl} круга`);
                break;
            case 'res': {
                const withRes = mine.filter((s) => s.res);
                entry = cmd.res ? withRes.find((s) => s.res === cmd.res) : withRes.find((s) => { var _b; return ((_b = sh.res[s.res]) === null || _b === void 0 ? void 0 : _b.left) > 0; }) || withRes[0];
                if (!entry)
                    c.no('bad', `«${rec.n}» так не накладывается`);
                const r = sh.res[entry.res];
                if (!r || r.left <= 0)
                    c.no('used', `«${rec.n}» уже наложено${backText(r === null || r === void 0 ? void 0 : r.on)}`, { go: onGo(r === null || r === void 0 ? void 0 : r.on) });
                slot = (_u = entry.slot) !== null && _u !== void 0 ? _u : rec.lvl;
                if (entry.pact)
                    slot = pactSlot(c, rec);
                break;
            }
            case 'pact': {
                entry = mine.find(classOwn);
                if (!entry || rec.lvl === 0)
                    c.no('bad', `«${rec.n}» так не накладывается`);
                slot = pactSlot(c, rec);
                break;
            }
            case 'alt': {
                entry = mine.find((s) => s.payAlt);
                if (!entry)
                    c.no('no-alt', `«${rec.n}» другой ценой не накладывается`, { go: 'slot' });
                const at = Math.max(0, ...entry.payAlt.map((p) => { var _b; return (_b = p.at) !== null && _b !== void 0 ? _b : 0; }));
                if (((_v = sh.levels[entry.cls]) !== null && _v !== void 0 ? _v : 0) < at)
                    c.no('alt-later', `Так платить можно с ${at} уровня. Пока — ячейкой`, { go: 'slot' });
                slot = rec.lvl;
                const as = (_y = entry.payAlt.find((p) => p.as !== undefined)) === null || _y === void 0 ? void 0 : _y.as;
                if (as !== undefined) {
                    if (as < rec.lvl)
                        c.no('low', `Это ячейка ${as} круга, а «${rec.n}» — ${rec.lvl}-го`, { go: 'slot' });
                    slot = as;
                }
                break;
            }
            case 'ritual': {
                if (!rec.ritual)
                    c.no('no-ritual', `«${rec.n}» не ритуал: только ячейкой`);
                entry = rit === null || rit === void 0 ? void 0 : rit.entry;
                if (!entry)
                    c.no('no-ritual', 'Класс героя не накладывает заклинания ритуалом');
                if (cmd.quick) {
                    const q = quickRitual(sh, rit);
                    if (!q)
                        c.no('no-ritual', 'Быстрого ритуала у героя нет: ритуал займёт на 10 минут дольше');
                    quickRes = q.id;
                    if (q.left <= 0)
                        c.no('used', `«Быстрый ритуал» уже потрачен${backText(q.on)}`, { go: onGo(q.on) });
                }
                else if (c.fight)
                    c.no('fight', 'Ритуал идёт на 10 минут дольше: в бою не успеть. Закончите бой', { go: 'fight.end' });
                break;
            }
            default:
                c.no('bad', `Способ наложения «${via}» неизвестен`);
        }
    }
    if (!c.viaAct && (entry === null || entry === void 0 ? void 0 : entry.self)) {
        opts.self = true;
        delete opts.allies;
    }
    if (!c.viaAct && (entry === null || entry === void 0 ? void 0 : entry.way))
        opts.way = entry.way;
    const surge = via === 'surge';
    if (later && side && !surge && !c.viaAct && slot >= later.eff.pickAt)
        wayOf(c, later, opts.way);
    const owner = spellOwner(entry);
    const whose = (entry === null || entry === void 0 ? void 0 : entry.cls) && ownersOf(sh, rec.id).length > 1 ? entry.cls : undefined;
    let mineTime = c.viaAct ? undefined : (_z = all.find((s) => s.time)) === null || _z === void 0 ? void 0 : _z.time;
    if (mineTime && mineTime !== rec.time && c.fight && (cmd.time === rec.time || (cmd.time === undefined && mineTime === 'bonus' && (((_0 = st.turn.used) === null || _0 === void 0 ? void 0 : _0.bonus) || (rules.play.spellsPerTurn === 'bonus-cantrip' && (((_1 = st.turn.used) === null || _1 === void 0 ? void 0 : _1.spells) || []).some((p) => !(p.time === 'action' && p.lvl === 0)))))))
        mineTime = undefined;
    let time = mineTime !== null && mineTime !== void 0 ? mineTime : rec.time;
    let durMul = 1;
    let maxDmg = false;
    const alters = [];
    const meta = cmd.meta || [];
    if (surge && meta.length)
        c.no('meta-surge', 'Заклинание волны дикой магии метамагией не меняется');
    const has = spellHas(rec);
    if (twinOk(c, rec, slot, owner))
        has.add('one-target');
    const fits = (cond) => !cond || castFits(c, cond, rec, has, time, slot, entry, rec.lvl > 0 && bySlot(via, entry));
    const metaActs = [];
    for (const id of meta) {
        const view = sh.acts.find((a) => a.id === id || a.id === `mm-${id}`);
        const raw = view && ((_2 = rules.acts.get(view.id)) === null || _2 === void 0 ? void 0 : _2.a);
        if (!raw)
            c.no('none', 'Такого варианта метамагии у героя нет');
        if (raw.when && !([]).concat(raw.when).includes('cast'))
            c.no('meta-if', `«${(_4 = (_3 = view.src) === null || _3 === void 0 ? void 0 : _3.n) !== null && _4 !== void 0 ? _4 : id}» выбирают не при накладывании: кнопка появится под броском`);
        if (raw.if && !fits(raw.if))
            c.no('meta-if', `«${(_6 = (_5 = view.src) === null || _5 === void 0 ? void 0 : _5.n) !== null && _6 !== void 0 ? _6 : id}» к этому заклинанию не подходит`);
        if (rec.atk && (raw.alter || []).some((a) => a.k === 'dmg.reroll' || a.k === 'dmg.type')) {
            c.no('meta-atk', `«${(_8 = (_7 = view.src) === null || _7 === void 0 ? void 0 : _7.n) !== null && _8 !== void 0 ? _8 : id}» к заклинанию с броском атаки выбирают, когда бросаете урон: сначала атака, потом урон с этим вариантом`);
        }
        metaActs.push({ view, raw });
    }
    if (metaActs.filter((m) => !m.raw.combo).length > 1)
        c.no('meta-one', 'К одному заклинанию — один вариант метамагии (Усиленное можно вместе с другим)');
    const lone = metaActs.length ? (st.act || []).find((x) => { var _b; const e = (_b = actRec(rules, x)) === null || _b === void 0 ? void 0 : _b.eff; return (e === null || e === void 0 ? void 0 : e.alone) && (e.alter || []).some((al) => fits(al.if)); }) : undefined;
    if (lone)
        c.no('alone', `«${ownerN(rules, lone.id)}» уже меняет это заклинание, вместе с метамагией нельзя. Уберите метамагию`);
    for (const { raw } of metaActs) {
        for (const al of raw.alter || []) {
            if (al.k === 'time')
                time = al.v;
            else if (al.k === 'dur')
                durMul = Number(al.v) || 1;
            else
                alters.push({ k: al.k, v: typeof al.v === 'string' ? safeNum(c, al.v) : al.v });
        }
    }
    for (const al of (entry === null || entry === void 0 ? void 0 : entry.alter) || [])
        if (!al.if || (via === 'alt' && al.if === 'pay:alt') || ((via === 'res' || via === 'free') && al.if === 'pay:free'))
            alters.push({ k: al.k, v: al.v });
    const idle = new Set();
    for (const a of st.act || []) {
        const list = ((_10 = (_9 = actRec(rules, a)) === null || _9 === void 0 ? void 0 : _9.eff) === null || _10 === void 0 ? void 0 : _10.alter) || [];
        if (list.length && !list.some((al) => fits(al.if)))
            idle.add(a.id);
        for (const al of list) {
            if (!fits(al.if))
                continue;
            if (al.k === 'time')
                time = al.v;
            else if (al.k === 'dur')
                durMul = Number(al.v) || 1;
            else if (al.k === 'dmg.max')
                maxDmg = true;
            else
                alters.push({ k: al.k, v: al.v, from: a.id });
        }
    }
    const withActs = [];
    let costDown = 0;
    const paySlot = slot;
    for (const id of opts.with || []) {
        const view = sh.acts.find((a) => a.id === id);
        const raw = view && ((_11 = rules.acts.get(id)) === null || _11 === void 0 ? void 0 : _11.a);
        if (!raw || !([]).concat(raw.when).includes('cast'))
            c.no('none', 'Такого умения к заклинанию у героя нет');
        if (id === bead && slot > 4)
            c.no('bead-slot', 'В бусину ложится заклинание ячейкой не выше IV круга: выберите ячейку пониже');
        if (view.ok === false || !fits(raw.if))
            c.no('with-if', `«${(_14 = (_12 = raw.n) !== null && _12 !== void 0 ? _12 : (_13 = view.src) === null || _13 === void 0 ? void 0 : _13.n) !== null && _14 !== void 0 ? _14 : id}» к этому заклинанию не подходит`);
        for (const al of raw.alter || []) {
            if (al.k === 'cost.down')
                costDown += Number(al.v) || 0;
            else if (al.k === 'slot.as')
                slot = Math.max(slot, Number(al.v) || 0);
            else if (al.k === 'time')
                time = al.v;
            else if (al.k === 'dur')
                durMul = Number(al.v) || 1;
            else if (al.k === 'dmg.max')
                maxDmg = true;
            else
                alters.push({ k: al.k, v: typeof al.v === 'string' && al.k !== 'no-conc' && al.k !== 'dmg.type' ? safeNum(c, al.v) : al.v, from: raw.id });
        }
        if ((_15 = raw.eff) === null || _15 === void 0 ? void 0 : _15.pick)
            wayOf(c, { n: raw.n, eff: raw.eff }, opts.withWay, 'withWay');
        withActs.push({ view, raw });
    }
    if (costDown && !metaActs.length)
        c.no('with-meta', 'Скидка — на метамагию: сначала выберите вариант метамагии');
    const noComp = alters.filter((a) => a.k === 'comp').map((a) => String(a.v)).join('') + (((_16 = sh.hooks) === null || _16 === void 0 ? void 0 : _16.archdruid) && owner.cls === 'druid' ? 'VS' : '') + ((entry === null || entry === void 0 ? void 0 : entry.by) === STORED && via === 'res' ? 'VSME' : '')
        + (sh.changes.get('cast.nocomp', { spell: true, spellId: rec.id, school: rec.school, lvl: slot || rec.lvl, slotted: rec.lvl > 0 && bySlot(via, entry) }, sh.hpOk).length ? 'VSM0' : '');
    const noMat = noComp.includes('M') && !((((_17 = rec.mat) === null || _17 === void 0 ? void 0 : _17.gp) || 0) > Number((_19 = (_18 = noComp.match(/\d+/)) === null || _18 === void 0 ? void 0 : _18[0]) !== null && _19 !== void 0 ? _19 : Infinity));
    if (rec.comp.includes('V') && !noComp.includes('V') && sh.no.speech)
        c.no('speech', 'Заклинанию нужен голос, а герой сейчас не может говорить');
    const foe = !wait && ((_20 = rec.eff) === null || _20 === void 0 ? void 0 : _20.foe) ? pickFoe(c, opts.foe) : undefined;
    const twin = metaActs.reduce((n, { raw }) => n + (raw.alter || []).reduce((s, al) => s + (al.k === 'target' ? Number(al.v) || 0 : 0), 0), 0);
    const foe2 = foe && twin ? pickOther(c, foe, opts.foe2) : undefined;
    const cap1 = tgtCap(c, rec, owner, { slot });
    const two = twoBy(sh, rec, entry === null || entry === void 0 ? void 0 : entry.cls, slot, cap1);
    const cap0 = two ? 2 : cap1;
    const cap = twin ? (cap0 !== null && cap0 !== void 0 ? cap0 : 1) + twin : cap0;
    const allies = wait ? [] : allyTargets(c, opts, rec, cap);
    const group = wait ? null : foesPlan(c, rec, opts, cap !== null && cap !== void 0 ? cap : (rec.area ? 20 : 1), entry === null || entry === void 0 ? void 0 : entry.dc);
    const sumPlan = rec.summon && !wait ? summonPlan(c, rec.summon, opts, owner, { slot }, rec.id) : null;
    if (opts.by !== undefined && !wait)
        touchBy(c, rec, opts.by);
    if (rec.form && !surge && !c.viaAct && !wait && rec.range !== 'self' && opts.self === undefined)
        c.no('need', 'На кого накладываете?', { need: { field: 'self', n: 'На кого', from: [true, false] } });
    if (!rec.form && !surge && !c.viaAct && !wait && rec.range !== 'self' && opts.self === undefined && (((_21 = rec.eff) === null || _21 === void 0 ? void 0 : _21.pick) || (!rec.eff && ((_23 = (_22 = rec.on) === null || _22 === void 0 ? void 0 : _22.eff) === null || _23 === void 0 ? void 0 : _23.pick))) && ((_24 = rec.tgt) === null || _24 === void 0 ? void 0 : _24.self) !== false && !((_25 = rec.eff) === null || _25 === void 0 ? void 0 : _25.them) && !((_26 = rec.eff) === null || _26 === void 0 ? void 0 : _26.caster))
        c.no('need', 'На кого накладываете?', { need: { field: 'self', n: 'На кого', from: [true, false] } });
    const askIn = c.viaAct && !c.viaAct.held ? 'spell.' : '';
    if (!surge && !wait && opts.self === undefined && !(entry === null || entry === void 0 ? void 0 : entry.self) && !allies.length && (mayBeSelf(rec, true) || areaCure(c, rec))) {
        const need = selfNeed(c, rec, owner, slot, `${askIn}self`, twin);
        mayDo(c, () => cast(c, { ...cmd, opts: { ...opts, self: false, by: undefined } }));
        c.no('need', whomAsk(rec) || 'На кого накладываете?', need);
    }
    const mineHp = (rec.heal || rec.thp) && ((_27 = rec.tgt) === null || _27 === void 0 ? void 0 : _27.share) && !surge && !wait ? shareMine(c, rec, opts, c.num((_28 = rec.heal) !== null && _28 !== void 0 ? _28 : rec.thp, owner, { slot }), rec.heal ? selfRoom(c) : Infinity, `${askIn}mine`, (n) => cast(c, { ...cmd, opts: { ...opts, mine: n } })) : undefined;
    if (!surge && !wait && (opts.self === true || (entry === null || entry === void 0 ? void 0 : entry.self)) && [].concat((_30 = (_29 = rec.eff) === null || _29 === void 0 ? void 0 : _29.end) !== null && _30 !== void 0 ? _30 : []).includes(('don-armor')) && (((_31 = c.h.bag) === null || _31 === void 0 ? void 0 : _31.items) || []).some((x) => x.eq === 'armor'))
        c.no('armor', `«${rec.n}» ложится только на того, кто без доспеха. Снимите доспех или наложите на другого`, { go: 'item.off' });
    const formSelf = !!rec.form && !surge && !wait && (rec.range === 'self' || opts.self === true);
    if (formSelf)
        spellFormPick(c, rec, opts.creature, entry === null || entry === void 0 ? void 0 : entry.cr);
    if (rec.grant && !wait) {
        const inHand = new Set((((_32 = c.h.bag) === null || _32 === void 0 ? void 0 : _32.items) || []).filter((x) => ['main', 'off', 'both'].includes(x.eq)).map((x) => x.uid));
        if (!sh.attacks.some((a) => a.uid !== undefined && inHand.has(a.uid) && grantFits(rec.grant.only, a))) {
            c.no('need-weapon', `«${rec.n}» бьёт ${rec.grant.only === 'weapon-prof' ? 'оружием, которым вы владеете' : 'рукопашным оружием'}: возьмите его в руку в «Экипировке»`, { go: 'item.wear' });
        }
    }
    const weaponUid = ((_33 = rec.eff) === null || _33 === void 0 ? void 0 : _33.weapon) && !wait && opts.self !== false ? weaponPick(c, rec, opts, c.viaAct && !c.viaAct.held ? 'spell.uid' : 'uid') : undefined;
    if (((_34 = rec.eff) === null || _34 === void 0 ? void 0 : _34.types) && !wait && !rec.eff.types.includes(opts.type))
        c.no('need', 'Какой вид урона?', { need: { field: 'type', n: 'Вид урона', from: rec.eff.types } });
    const only = wait ? [] : (((_35 = rec.eff) === null || _35 === void 0 ? void 0 : _35.mods) || []).filter((m) => m.k === 'weapon.die' && String(m.if || '').startsWith('with:')).flatMap((m) => m.if.slice(5).split('|'));
    if (only.length && !(((_36 = c.h.bag) === null || _36 === void 0 ? void 0 : _36.items) || []).some((x) => {
        var _b, _c;
        if (!['main', 'off', 'both'].includes(x.eq))
            return false;
        const of = (_c = (_b = c.rules.items.get(x.id)) === null || _b === void 0 ? void 0 : _b.base) === null || _c === void 0 ? void 0 : _c.of;
        return only.includes(x.id) || only.includes(x.base) || (Array.isArray(of) && of.length === 1 && only.includes(of[0]));
    })) {
        const words = only.map((id) => { var _b; return `«${((_b = c.rules.items.get(id)) === null || _b === void 0 ? void 0 : _b.n) || id}»`; }).join(' или ');
        c.no('need-weapon', `«${rec.n}» ложится только на оружие в руке: ${words}. Возьмите его в руку в «Экипировке»`, { go: 'item.wear' });
    }
    if (!c.viaAct && !wait && rec.lvl === 0 && time === 'action' && c.fight && st.turn.me && !((_38 = (_37 = st.turn.used) === null || _37 === void 0 ? void 0 : _37.swap) === null || _38 === void 0 ? void 0 : _38['cantrip-attack'])
        && ((((_39 = st.turn.used) === null || _39 === void 0 ? void 0 : _39.atk) || 0) > 0 || (((_40 = st.turn.used) === null || _40 === void 0 ? void 0 : _40.action) || 0) < 1 + (((_41 = st.turn.used) === null || _41 === void 0 ? void 0 : _41.extra) || 0)) && sh.changes.get('cantrip.attack', {}, sh.hpOk).length) {
        takeAttack(c);
        swapped(st, 'cantrip-attack');
        st.turn.used.spells = [...(st.turn.used.spells || []), { id: rec.id, time, lvl: 0, ...((entry === null || entry === void 0 ? void 0 : entry.cls) ? { cls: entry.cls } : {}) }];
    }
    else if (!c.viaAct && !c.hold && (via !== 'ritual' || cmd.quick))
        c.spend(time, { spell: { id: rec.id, lvl: rec.lvl, time, cls: entry === null || entry === void 0 ? void 0 : entry.cls, slot: via === 'slot' || via === 'pact' || (via === 'res' && !!(entry === null || entry === void 0 ? void 0 : entry.pact)) } });
    if (((_42 = rec.mat) === null || _42 === void 0 ? void 0 : _42.gp) && rec.mat.gp < 1 && !c.viaAct && !rec.grant) {
        const any = rec.mat.by === 'weapon';
        if (!(((_43 = c.h.bag) === null || _43 === void 0 ? void 0 : _43.items) || []).some((x) => { var _b, _c; const w = (_c = c.rules.items.get((_b = x.id) !== null && _b !== void 0 ? _b : '')) === null || _c === void 0 ? void 0 : _c.weapon; return any ? !!w : (w === null || w === void 0 ? void 0 : w.range) === 'melee'; }))
            c.no('need-weapon', `«${rec.n}» требует взмаха ${any ? 'оружием' : 'рукопашным оружием'}: добавьте его в сумку`, { go: 'item.add' });
    }
    else if (((_44 = rec.mat) === null || _44 === void 0 ? void 0 : _44.gp) && !c.viaAct && !rec.grant && !(noMat && (!rec.mat.eat || noComp.includes('E')))) {
        const items = ((_45 = c.h.bag) === null || _45 === void 0 ? void 0 : _45.items) || [];
        const uid = (_46 = opts.comp) !== null && _46 !== void 0 ? _46 : compSelf(rec, items, c.rules);
        if (uid === undefined) {
            const { fit, rest } = compFor(rec, items, c.rules);
            c.no('need', `Нужен компонент: ${rec.mat.what || 'вещь'} не дешевле ${rec.mat.gp} зм`, { need: { field: c.hold ? 'innerComp' : 'comp', n: `Компонент не дешевле ${rec.mat.gp} зм`, spell: rec.id, from: [...fit, 'gm'], rest }, go: 'bag' });
        }
        const it = items.find((x) => x.uid === uid);
        if (!it && uid !== 'gm')
            c.no('no-comp', `Компонента стоимостью ${rec.mat.gp} зм в сумке нет. Добавьте его в сумку`, { go: 'item.add' });
        if (it && rec.mat.eat) {
            if (((_47 = it.n) !== null && _47 !== void 0 ? _47 : 1) > 1)
                it.n -= 1;
            else
                c.h.bag.items = items.filter((x) => x !== it);
            c.emit('item.spend', { uid, n: 1 });
        }
    }
    if (rec.royal !== undefined && !surge)
        payGold(c, c.num(rec.royal, owner, { slot: slot || rec.lvl }));
    for (const { raw, view } of withActs) {
        if (raw.use)
            useWith(c, sh, raw, view, slot);
        pay(c, raw.pay, { owner: { cls: (_48 = view.src) === null || _48 === void 0 ? void 0 : _48.cls }, item: view.item, opts: { slot }, name: (_49 = raw.n) !== null && _49 !== void 0 ? _49 : raw.id });
        c.emit('use', { act: raw.id });
        if (raw.eff && raw.id !== bead)
            addAct(c, { id: raw.id, src: 'act', left: raw.eff.dur, opts: { self: true, ...(raw.eff.pick && { way: opts.withWay }) } });
    }
    for (const { raw, view } of metaActs) {
        const list = costDown ? (raw.pay || []).map((p) => (p.res === 'sorcery-points' ? { ...p, n: `max(0, (${p.n}) - ${costDown})` } : p)) : raw.pay;
        pay(c, list, { owner: { cls: (_50 = view.src) === null || _50 === void 0 ? void 0 : _50.cls }, opts: { slot }, name: raw.id });
        costDown = 0;
        c.emit('use', { act: raw.id });
    }
    const paid = via === 'slot' ? paySlot : via === 'pact' || (via === 'res' && entry.pact) ? (_52 = (_51 = sh.pact) === null || _51 === void 0 ? void 0 : _51.lvl) !== null && _52 !== void 0 ? _52 : slot : 0;
    const keeper = paid >= 1 && paid <= 4 ? sh.acts.find((a) => { var _b, _c; return a.ok !== false && ((_c = (_b = rules.acts.get(a.id)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.hook) === 'slot-keep'; }) : undefined;
    const luck = keeper ? c.dice(String((_55 = (_54 = (_53 = rules.acts.get(keeper.id)) === null || _53 === void 0 ? void 0 : _53.a) === null || _54 === void 0 ? void 0 : _54.roll) !== null && _55 !== void 0 ? _55 : '1d4'), { kind: 'die', of: keeper.id }) : undefined;
    const kept = (luck === null || luck === void 0 ? void 0 : luck.total) === paid;
    if (luck)
        c.out.say = [...(c.out.say || []), { n: (_56 = keeper.n) !== null && _56 !== void 0 ? _56 : (_57 = keeper.src) === null || _57 === void 0 ? void 0 : _57.n, v: `выпало ${luck.total}, ячейка ${paid} круга ${kept ? 'не потрачена' : 'потрачена'}` }];
    if (via === 'slot' && !kept)
        spendSlot(c, paySlot);
    if ((via === 'pact' || (via === 'res' && entry.pact)) && !kept)
        spendPact(c);
    if (via === 'res') {
        st.res = { ...(st.res || {}), [entry.res]: (((_58 = st.res) === null || _58 === void 0 ? void 0 : _58[entry.res]) || 0) + 1 };
        c.emit('res.spend', { res: entry.res, n: 1 });
    }
    if (via === 'ritual' && cmd.quick) {
        st.res = { ...(st.res || {}), [quickRes]: (((_59 = st.res) === null || _59 === void 0 ? void 0 : _59[quickRes]) || 0) + 1 };
        c.emit('res.spend', { res: quickRes, n: 1 });
    }
    if (via === 'alt')
        pay(c, entry.payAlt, { owner, opts: { slot }, name: rec.id });
    const inner = rec.hook === 'contingency' ? innerSpell(c, opts) : null;
    if (rec.hook === 'roll-twenty' && opts.roll !== undefined) {
        (_61 = (_60 = HOOK_RUN['roll-twenty']).check) === null || _61 === void 0 ? void 0 : _61.call(_60, c, rec, opts);
        (_63 = (_62 = HOOK_RUN['roll-twenty']).run) === null || _63 === void 0 ? void 0 : _63.call(_62, c, rec, opts, {}, []);
    }
    if (ready) {
        startConc(c, 'ready', slot || undefined);
        addAct(c, { id: 'ready', src: 'basic', conc: true, slot: slot || undefined, opts: { k: 'spell', when, spell: rec.id, ...((entry === null || entry === void 0 ? void 0 : entry.cls) ? { cls: entry.cls } : {}) } });
        c.out.cast = { spell: rec.id, slot, via, rolls: [], ready: true };
        return;
    }
    if (c.hold) {
        c.hold.got = { spell: rec.id, slot, ...((entry === null || entry === void 0 ? void 0 : entry.cls) ? { cls: entry.cls } : {}) };
        return;
    }
    if (bead) {
        if (st.conc && longCast(rec, { ...cmd, via }))
            breakConc(c, 'new');
        addAct(c, { id: bead, src: 'act', left: (_64 = rules.acts.get(bead)) === null || _64 === void 0 ? void 0 : _64.a.eff.dur, slot, opts: { self: true, spell: rec.id, ...((entry === null || entry === void 0 ? void 0 : entry.cls) ? { cls: entry.cls } : {}) } });
        c.out.cast = { spell: rec.id, slot, via, rolls: [], bead: true, alter: [{ k: 'bead' }] };
        return;
    }
    const types = (rec.dmg || []).map((d) => d.t);
    const oneType = types.length === 1 && typeof types[0] === 'string' && D.DAMAGE[types[0]] ? types[0] : opts.type;
    c.emit('cast', { spell: rec.id, slot, school: rec.school, type: oneType });
    for (const v of sh.acts) {
        const u = (_66 = (_65 = c.rules.acts.get(v.id)) === null || _65 === void 0 ? void 0 : _65.a) === null || _66 === void 0 ? void 0 : _66.use;
        if (!(u === null || u === void 0 ? void 0 : u.cast) || !((_67 = st.res) === null || _67 === void 0 ? void 0 : _67[v.id]) || !castFits(c, u.cast, rec, new Set(), rec.time, slot, entry, rec.lvl > 0 && bySlot(via, entry)))
            continue;
        delete st.res[v.id];
        c.emit('res.gain', { res: v.id, n: 1 });
        c.dirty();
    }
    const wayDur = (_68 = side === null || side === void 0 ? void 0 : side.dur) !== null && _68 !== void 0 ? _68 : (_71 = (_70 = (_69 = rec.eff) === null || _69 === void 0 ? void 0 : _69.pick) === null || _70 === void 0 ? void 0 : _70.find((w) => w.id === opts.way)) === null || _71 === void 0 ? void 0 : _71.dur;
    const dur = (_75 = (_73 = (_72 = c.viaAct) === null || _72 === void 0 ? void 0 : _72.dur) !== null && _73 !== void 0 ? _73 : (_74 = alters.find((a) => a.k === 'no-conc')) === null || _74 === void 0 ? void 0 : _74.v) !== null && _75 !== void 0 ? _75 : scaleDur((_82 = (_79 = (_77 = (_76 = wayDur !== null && wayDur !== void 0 ? wayDur : durBySlot(rec.eff, slot)) !== null && _76 !== void 0 ? _76 : durBySlot(rec, slot)) !== null && _77 !== void 0 ? _77 : (_78 = rec.eff) === null || _78 === void 0 ? void 0 : _78.dur) !== null && _79 !== void 0 ? _79 : (opts.self === true ? (_81 = (_80 = rec.on) === null || _80 === void 0 ? void 0 : _80.eff) === null || _81 === void 0 ? void 0 : _81.dur : undefined)) !== null && _82 !== void 0 ? _82 : rec.dur, durMul);
    const calm = alters.find((a) => a.k === 'no-conc');
    const conc = rec.conc && !surge && !calm && !((_83 = c.viaAct) === null || _83 === void 0 ? void 0 : _83.noConc) && !(rec.freeAt && slot >= rec.freeAt);
    if (!conc && !c.viaAct && st.conc && longCast(rec, { ...cmd, via }))
        breakConc(c, 'new');
    if (conc)
        startConc(c, rec.id, slot || undefined);
    if (rec.hook === 'absorb-elements') {
        if (!opts.type || !D.DAMAGE[opts.type])
            c.no('need', 'Какой вид урона поглотить?', { need: { field: 'type', n: 'Вид урона', from: ['acid', 'cold', 'fire', 'elec', 'snd'] } });
        addAct(c, { id: rec.id, src: 'spell', slot, left: 'next-turn-end', opts: { res: [opts.type], type: opts.type } });
        c.out.later = `первое попадание рукопашной атакой в ваш следующий ход само добавит ${slot}к6: ${D.DAMAGE[opts.type].toLowerCase()}`;
    }
    else if ((rec.eff || (dur !== 'inst' && (durSecs(dur) !== null || dur === 'turn-end' || dur === 'next-turn-end')) || rec.conc) && !(((_84 = rec.eff) === null || _84 === void 0 ? void 0 : _84.them) && !opts.self && !conc && !rec.eff.acts && !rec.freeAt && !(themHeld(dur) && !group)) && !(((_85 = rec.eff) === null || _85 === void 0 ? void 0 : _85.hit) && !conc)) {
        if (rec.one && !((_86 = c.viaAct) === null || _86 === void 0 ? void 0 : _86.surge))
            c.st.act = (c.st.act || []).filter((y) => !(y.id === rec.id && y.src === 'spell'));
        const a = { id: rec.id, src: 'spell', slot: slot || undefined, left: dur === 'inst' ? undefined : dur, conc: conc || undefined };
        const o2 = {};
        const selfRec = !rec.eff && ((_87 = rec.on) === null || _87 === void 0 ? void 0 : _87.eff) && opts.self ? otherRec(rec) : rec;
        if (((_88 = selfRec.eff) === null || _88 === void 0 ? void 0 : _88.pick) && (opts.self || rec.range === 'self'))
            (o2).way = wayOf(c, selfRec, opts.way, 'way', true);
        else if (!side && !c.viaAct && !surge) {
            const theirs = ((_89 = rec.on) === null || _89 === void 0 ? void 0 : _89.mine) || (!rec.eff && conc) ? otherRec(rec) : rec;
            if ((_90 = theirs.eff) === null || _90 === void 0 ? void 0 : _90.pick)
                (o2).way = wayOf(c, theirs, opts.way);
        }
        if (((_91 = rec.eff) === null || _91 === void 0 ? void 0 : _91.them) && !opts.self)
            (o2).self = false;
        if (opts.self !== undefined)
            (o2).self = !!opts.self;
        if (entry === null || entry === void 0 ? void 0 : entry.self)
            (o2).self = true;
        if (entry === null || entry === void 0 ? void 0 : entry.cls)
            (o2).cls = entry.cls;
        if (weaponUid === 'other')
            (o2).self = false;
        else if (weaponUid)
            (o2).uid = weaponUid;
        if (side)
            (o2).way = side.id;
        if ((((_92 = rec.eff) === null || _92 === void 0 ? void 0 : _92.from) || ((_94 = (_93 = rec.eff) === null || _93 === void 0 ? void 0 : _93.acts) === null || _94 === void 0 ? void 0 : _94.some((x) => x.first === 'cast' || x.from === 'next-turn'))) && c.fight)
            (o2).r = st.turn.round;
        for (const x of ((_95 = rec.eff) === null || _95 === void 0 ? void 0 : _95.acts) || [])
            if (((_96 = x.use) === null || _96 === void 0 ? void 0 : _96.on) === 'never' && ((_97 = st.res) === null || _97 === void 0 ? void 0 : _97[x.id])) {
                st.res = { ...st.res };
                delete st.res[x.id];
            }
        if (inner)
            Object.assign(o2, inner);
        if ((_98 = rec.eff) === null || _98 === void 0 ? void 0 : _98.types)
            (o2).type = opts.type;
        if (pickT)
            (o2).type = opts.type;
        if (rec.zone && (rec.dmg || []).some((d) => Array.isArray(d.t))) {
            const from = rec.dmg.find((d) => Array.isArray(d.t)).t;
            if (!(typeof opts.type === 'string' && from.includes(opts.type)))
                c.no('need', 'Какой вид урона?', { need: { field: 'type', n: 'Вид урона', from } });
            (o2).type = opts.type;
        }
        if (foe)
            markOn(c, rec.id, foe, o2, foe2);
        if (allies.length) {
            (o2).allies = allies;
            if (opts.self === undefined)
                (o2).self = false;
        }
        if ((_99 = c.viaAct) === null || _99 === void 0 ? void 0 : _99.thing)
            (o2).item = c.viaAct.thing;
        if ((_100 = c.viaAct) === null || _100 === void 0 ? void 0 : _100.worn)
            (o2).worn = c.viaAct.worn;
        if (Object.keys(o2).length)
            a.opts = o2;
        addAct(c, a);
        if ((_101 = rec.eff) === null || _101 === void 0 ? void 0 : _101.endBy)
            held(c, rec.id);
    }
    if (formSelf)
        spellFormEnter(c, rec, opts.creature);
    if (sumPlan)
        summonCast(c, rec.summon, sumPlan, rec.id, owner, { slot }, { slot: slot || undefined, ...spellOwner(entry) });
    const rep = rec.rep !== undefined ? c.num(rec.rep, owner, { slot }) : 1;
    const rolls = [];
    delete st.rays;
    delete st.emp;
    delete st.slip;
    if (rec.atk) {
        delete st.shot;
        delete st.hue;
        const tm = alters.find((a) => a.k === 'dmg.type');
        if (tm)
            st.hue = { spell: rec.id, ...transmuteOf(c, rec, hues(c, rec, tm.v, slot), opts.to, opts, tm.v === 'book' ? 'Пробуждённая книга' : undefined) };
    }
    if (rec.atk) {
        const fixedRow = (entry === null || entry === void 0 ? void 0 : entry.fixed) && entry.atk !== undefined ? { kind: 'spell', with: rec.id, range: rec.atk.startsWith('melee') ? 'melee' : 'ranged', hit: entry.atk, crit: (_102 = sh.critSpell) !== null && _102 !== void 0 ? _102 : 20, lvl: rec.lvl, fixed: true } : null;
        const own = spellRow(sh, rec.id, entry === null || entry === void 0 ? void 0 : entry.cls);
        const row = fixedRow || (own && { ...own, ...((entry === null || entry === void 0 ? void 0 : entry.atk) !== undefined ? { hit: entry.atk, cls: entry.cls } : {}) }) ||
            { kind: 'spell', with: rec.id, range: rec.atk.startsWith('melee') ? 'melee' : 'ranged', hit: c.num('spell.atk', owner), crit: (_103 = sh.critSpell) !== null && _103 !== void 0 ? _103 : 20, cls: entry === null || entry === void 0 ? void 0 : entry.cls, lvl: rec.lvl };
        const pair = twin > 0 || !!(two && opts.two);
        const shots = rep + (twin || (pair ? 1 : 0));
        const unpaid = rec.lvl > 0 && !bySlot(via, entry) ? { via } : {};
        if (cmd.one && shots > 1) {
            st.rays = { spell: rec.id, left: shots, n: shots, ...(slot ? { slot } : {}), ...(pair ? { twin: true } : {}), ...(whose ? { cls: whose } : {}), ...unpaid };
        }
        else {
            const insp = cmd.insp ? inspAdv(c) : 0;
            for (let i = 0; i < shots; i++) {
                const f = cmd.foe !== undefined ? foeSides(c, row, pair && i ? OTHER : cmd.foe) : { adv: [], advBy: [], q: row, used: [] };
                const adv = [(_104 = cmd.adv) !== null && _104 !== void 0 ? _104 : 0, ...(i === 0 && insp ? [insp] : []), ...f.adv];
                const advBy = [...(cmd.adv ? [{ d: cmd.adv, n: 'слово мастера' }] : []), ...(i === 0 && insp ? [{ d: insp, n: 'вдохновение' }] : []), ...f.advBy];
                const e = c.d20({ kind: 'attack', attack: f.q }, { of: rec.id, adv, advBy, yes: cmd.yes });
                if (slot)
                    e.slot = slot;
                if (whose)
                    e.cls = whose;
                Object.assign(e, unpaid);
                rolls.push(e.id);
                for (const a of f.used)
                    if ((st.act || []).includes(a))
                        endAct(c, a);
                endOn(c, 'attack', rec.id);
            }
        }
        if (c.viaAct) {
            const { cls, ab, dc, atk, fixed } = entry || {};
            st.shot = { spell: rec.id, slot: slot !== null && slot !== void 0 ? slot : rec.lvl, own: JSON.parse(JSON.stringify({ cls, ab, dc, atk: (_105 = row.hit) !== null && _105 !== void 0 ? _105 : atk, fixed })) };
        }
        if (maxDmg)
            c.out.maxNext = true;
    }
    else if (rec.dmg && rec.hook !== 'absorb-elements' && rec.zone !== true) {
        const tm = alters.find((a) => a.k === 'dmg.type');
        const swap = tm ? transmuteOf(c, rec, hues(c, rec, tm.v, slot), opts.to, opts, tm.v === 'book' ? 'Пробуждённая книга' : undefined) : null;
        if (swap)
            c.out.swap = swap;
        const dopts = swap ? { ...opts, swap } : opts;
        for (let i = 0; i < rep; i++)
            for (let k = 0; k < rec.dmg.length; k++) {
                if (rec.dmg[k].up && slot <= rec.lvl)
                    continue;
                rolls.push(spellDamage(c, rec, entry, slot, dopts, i, k, false, maxDmg, rolls).id);
            }
        const emp = alters.find((a) => a.k === 'dmg.reroll');
        if (emp && !maxDmg)
            c.out.empowered = empower(c, rolls, Number(emp.v) || 1, rec.id, cmd.redice);
    }
    if (rec.roll && !rec.hook) {
        const e = c.dice(rec.roll, { kind: 'die', of: rec.id, owner, more: { slot } });
        rolls.push(e.id);
        const kept = ((_106 = rec.eff) === null || _106 === void 0 ? void 0 : _106.keep) ? (st.act || []).find((a) => a.id === rec.id && a.src === 'spell') : undefined;
        if (kept) {
            const was = c.sheet().hp.max;
            kept.opts = { ...kept.opts, n: e.total };
            c.dirty();
            if (rec.eff.grow && opts.self)
                growHp(c, was);
        }
    }
    const toll = rec.lvl > 0 && !surge && !((_107 = c.viaAct) === null || _107 === void 0 ? void 0 : _107.item) ? sh.changes.get('cast.hurts', {}, sh.hpOk) : [];
    for (const x of toll) {
        const e = c.dice(String(x.v).replace(/^1d/, `${slot}d`), { kind: 'dmg', of: (_109 = (_108 = x.src) === null || _108 === void 0 ? void 0 : _108.id) !== null && _109 !== void 0 ? _109 : rec.id, tags: ['necro'], me: true, owner, more: { slot } });
        rolls.push(e.id);
        damage(c, { n: e.total });
        c.out.selfHurt = { n: e.total, roll: e.id, by: (_111 = (_110 = x.src) === null || _110 === void 0 ? void 0 : _110.id) !== null && _111 !== void 0 ? _111 : rec.id, t: 'necro' };
    }
    if (rec.hurts) {
        const e = c.dice(rec.hurts.d, { kind: 'dmg', of: rec.id, tags: [rec.hurts.t], me: true, owner, more: { slot } });
        rolls.push(e.id);
        damage(c, { n: e.total });
        c.out.selfHurt = { n: e.total, roll: e.id, by: rec.id, t: rec.hurts.t };
        if (rec.hurts.give) {
            c.out.given = e.total * rec.hurts.give;
            if (allies.length)
                c.out.allyHeal = allies.map((id) => ({ ally: id, n: healAlly(c, id, c.out.given) }));
        }
    }
    if (rec.heal) {
        const hctx = { spell: true, spellId: rec.id, cls: entry === null || entry === void 0 ? void 0 : entry.cls, lvl: rec.lvl, school: rec.school, has: new Set(['heal']) };
        const die = (x) => { var _b; return DICE_V.test(String((_b = x.v) !== null && _b !== void 0 ? _b : '')); };
        const sum = (k) => sh.changes.get(k, hctx, sh.hpOk).reduce((s, x) => s + (die(x) ? 0 : x.v === undefined ? 1 : c.num(x.v, owner, { slot })), 0);
        const full = rollsHeal(rec.heal) ? fullFor(c, true) : null;
        const allMax = sh.changes.get('heal.max', hctx, sh.hpOk).length > 0 || (sh.healMax && opts.self && !allies.length) || (!!opts.full && !!(full === null || full === void 0 ? void 0 : full.who.length));
        const e = c.dice([rec.heal, ...sh.changes.get('heal.spell', hctx, sh.hpOk).filter(die).map((x) => x.v)].join(' + '), { kind: 'heal', of: rec.id, owner, more: { slot }, plus: sum('heal.spell') || undefined, max: allMax || undefined, reroll: rerollLow(sh, () => true, hctx), min: healLow(sh, hctx) });
        rolls.push(e.id);
        const toAlly = healWho(c, e, full, allMax || oneTold(c, rec, opts, allies, owner, slot, twin));
        if (opts.self)
            healBy(c, mineHp !== null && mineHp !== void 0 ? mineHp : mineOf(sh, e));
        if ((_112 = rec.tgt) === null || _112 === void 0 ? void 0 : _112.share)
            shareOut(c, rec, allies, e.total, mineHp);
        else if (allies.length)
            c.out.allyHeal = allies.map((id) => ({ ally: id, n: healAlly(c, id, rec.healAll ? Infinity : toAlly(id)) }));
        healTo(e, opts.self ? (_113 = c.out.healed) !== null && _113 !== void 0 ? _113 : 0 : undefined, c.out.allyHeal);
        const back = sum('heal.back');
        if (back && (!opts.self || allies.length)) {
            healBy(c, back);
            c.out.healBack = back;
        }
    }
    const thp = (_114 = rec.thp) !== null && _114 !== void 0 ? _114 : (opts.self || rec.range === 'self' || allies.length ? (_117 = (_116 = (_115 = rec.eff) === null || _115 === void 0 ? void 0 : _115.pick) === null || _116 === void 0 ? void 0 : _116.find((w) => w.id === opts.way)) === null || _117 === void 0 ? void 0 : _117.thp : undefined);
    if (thp) {
        const e = c.dice(String(thp), { kind: 'thp', of: rec.id, owner, more: { slot } });
        rolls.push(e.id);
        if (opts.self || rec.range === 'self') {
            const onTemp = [].concat((_119 = (_118 = rec.eff) === null || _118 === void 0 ? void 0 : _118.end) !== null && _119 !== void 0 ? _119 : []).includes(('temp-out'));
            const kept0 = c.out.kept;
            tempBy(c, mineHp !== null && mineHp !== void 0 ? mineHp : e.total, ((_120 = rec.eff) === null || _120 === void 0 ? void 0 : _120.temp) ? rec.id : undefined, rec.id, onTemp && !!(rec.eff.acts || rec.eff.mods));
            const mine0 = onTemp && c.out.kept !== undefined && c.out.kept !== kept0 ? (st.act || []).find((a) => a.id === rec.id && a.src === 'spell') : undefined;
            if (mine0)
                st.act = st.act.filter((a) => a !== mine0);
        }
        if ((_121 = rec.tgt) === null || _121 === void 0 ? void 0 : _121.share)
            shareOut(c, rec, allies, e.total, mineHp);
        else
            for (const id of allies)
                tempAlly(c, id, e.total);
    }
    if (rec.cure) {
        if (opts.self)
            c.out.cured = cureConds(c, rec.cure, rec.cureOne ? cureOne(c, rec, opts) : undefined);
        if (allies.length)
            c.out.allyCured = allies.map((id) => ({ ally: id, ids: cureAlly(c, id, (rec.cureOne && cureOne(c, rec, opts, id)) || rec.cure) }));
    }
    const auto = [];
    if (!surge) {
        for (const view of sh.acts) {
            const raw = (_122 = rules.acts.get(view.id)) === null || _122 === void 0 ? void 0 : _122.a;
            if (!raw || raw.cost !== 'auto' || raw.hook === 'slot-keep' || !([]).concat((_123 = raw.when) !== null && _123 !== void 0 ? _123 : []).includes('cast') || view.ok === false || !fits(raw.if))
                continue;
            c.emit('use', { act: raw.id });
            for (const d of raw.dmg || []) {
                const t = Array.isArray(d.t) ? (d.t.includes((_124 = opts.type) !== null && _124 !== void 0 ? _124 : oneType) ? ((_125 = opts.type) !== null && _125 !== void 0 ? _125 : oneType) : (_126 = d.t.find((x) => types.includes(x))) !== null && _126 !== void 0 ? _126 : d.t[0]) : c.subst()(d.t);
                rolls.push(c.dice(d.d, { kind: 'dmg', of: raw.id, tags: [t], owner: { cls: (_127 = view.src) === null || _127 === void 0 ? void 0 : _127.cls } }).id);
            }
            if (raw.eff)
                addAct(c, { id: raw.id, src: 'act', left: raw.eff.dur, slot: slot || undefined, opts: { self: true } });
            auto.push(raw.id);
        }
    }
    if (group)
        foesApply(c, rec, group, rolls, spellCtx(rec, entry, slot));
    if (!ready) {
        sayDmg(c, rolls, spellCtx(rec, entry, slot), { foe: !!group });
        if (rec.atk || rec.save || (rec.tgt && rec.range !== 'self')) {
            const own = sh.changes.get('say.spell', spellCtx(rec, entry, slot), sh.hpOk).map((m) => ({ n: m.src.n, v: m.v }));
            if (own.length)
                c.out.say = [...(c.out.say || []), ...own];
        }
    }
    if (rec.grant && c.fight && !wait) {
        const u = (st.turn.used = st.turn.used || {});
        u.grant = { n: rec.grant.n, only: rec.grant.only, by: rec.id };
    }
    const done = (via === 'res' || via === 'free') && (entry === null || entry === void 0 ? void 0 : entry.ends) ? (st.act || []).find((a) => a.id === entry.ends) : undefined;
    if (done)
        endAct(c, done);
    endOn(c, 'cast', rec.id, idle);
    if (rec.comp.includes('V') && !noComp.includes('V'))
        endOn(c, 'cast-voice', rec.id, idle);
    if (rec.save || rec.atk || rec.dmg || rec.later || ((_128 = rec.eff) === null || _128 === void 0 ? void 0 : _128.foe) || ((_129 = rec.eff) === null || _129 === void 0 ? void 0 : _129.them))
        endOn(c, 'cast-foe', rec.id, idle);
    if (rec.save) {
        endOn(c, 'cast-save', undefined, idle);
        c.harm = true;
    }
    if (rec.dmg && !rec.atk)
        endOn(c, 'cast-dmg', undefined, idle);
    const out = { spell: rec.id, slot, via, rolls, ...(inner ? { inner } : {}), alter: alters.length ? alters.map(({ from, ...a }) => (a.k === 'protect' && typeof a.v === 'string' ? { ...a, v: c.num(a.v, owner, { slot }) } : a)) : undefined, dc: entry === null || entry === void 0 ? void 0 : entry.dc, save: (_130 = rec.save) === null || _130 === void 0 ? void 0 : _130.ab };
    if (whose)
        out.cls = whose;
    if (auto.length)
        out.auto = auto;
    if (rec.grant && !wait)
        out.grant = { n: rec.grant.n, only: rec.grant.only };
    if (st.rays)
        out.rays = st.rays.n;
    if (twin || (rec.atk && two && opts.two))
        out.twin = true;
    if (two)
        out.two = ((_131 = two.src) === null || _131 === void 0 ? void 0 : _131.n) || '';
    if (durMul !== 1)
        out.dur = dur;
    if (time !== rec.time)
        out.time = time;
    if (maxDmg)
        out.max = true;
    if (!surge && (entry === null || entry === void 0 ? void 0 : entry.cls) === 'sorcerer' && surgeAfter(c, rec, via === 'slot' || via === 'pact' || !!entry.pact))
        out.surgeAsk = true;
    if (!((_132 = c.viaAct) === null || _132 === void 0 ? void 0 : _132.held))
        wardOnCast(c, rec, slot);
    c.out.cast = out;
}
export function zoneHit(c, cmd) {
    var _b, _c, _e, _f, _g, _h, _j, _k, _l;
    const st = c.st;
    const rec = c.rules.spells.get(cmd.id);
    const a = (st.act || []).find((x) => x.id === cmd.id && x.src === 'spell');
    if (!rec || !a)
        c.no('none', 'Этой области сейчас нет. Сначала наложите заклинание', { go: 'cast' });
    if (!rec.zone)
        c.no('no-zone', `У «${rec.n}» нет урона области каждый ход`);
    if (cmd.save !== undefined && cmd.save !== 'ok' && cmd.save !== 'fail')
        c.no('bad', 'Отметьте, спаслась цель или провалила спасбросок');
    if (rec.save && cmd.save === undefined)
        c.no('need', 'Цель спаслась?', { need: { field: 'save', n: `Спасбросок ${rec.save.ab}`, from: ['fail', 'ok'] } });
    const sh = c.sheet();
    const entry = sh.spells.find((s) => { var _b; return s.id === rec.id && (!((_b = a.opts) === null || _b === void 0 ? void 0 : _b.cls) || s.cls === a.opts.cls); }) || sh.spells.find((s) => s.id === rec.id) || { id: rec.id };
    const slot = (_b = a.slot) !== null && _b !== void 0 ? _b : rec.lvl;
    const rolls = [];
    for (let k = 0; k < rec.dmg.length; k++)
        rolls.push(spellDamage(c, rec, entry, slot, { type: (_c = cmd.type) !== null && _c !== void 0 ? _c : (_e = a.opts) === null || _e === void 0 ? void 0 : _e.type }, 1, k, false, false, rolls).id);
    const by = {};
    let total = 0;
    for (const id of rolls) {
        const e = (c.h.log || []).find((x) => x.id === id);
        if (!e)
            continue;
        const t = (_g = (_f = e.tags) === null || _f === void 0 ? void 0 : _f[0]) !== null && _g !== void 0 ? _g : 'none';
        by[t] = (by[t] || 0) + e.total;
        total += e.total;
    }
    const ok = cmd.save === 'ok';
    const none = ok && !((_h = rec.save) === null || _h === void 0 ? void 0 : _h.half) && !((_j = rec.save) === null || _j === void 0 ? void 0 : _j.full);
    const half = ok && !((_k = rec.save) === null || _k === void 0 ? void 0 : _k.full);
    c.emit('zone', { id: rec.id, ...(cmd.foe ? { foe: cmd.foe } : {}) });
    c.out.zone = { rolls, total: none ? 0 : half ? Math.floor(total / 2) : total, by, ...(rec.save ? { save: rec.save.ab, dc: entry.dc } : {}), ...(ok ? { saved: true } : {}) };
    if (cmd.foe !== undefined && !none)
        hurtFoe(c, cmd.foe, by, { half, through: throughOf(c.sheet(), (c.h.log || []).filter((x) => rolls.includes(x.id)), spellCtx(rec, entry, (_l = a.slot) !== null && _l !== void 0 ? _l : rec.lvl)) });
}
function empower(c, ids, n, spell, redice) {
    var _b, _c, _e;
    const log = c.h.log || [];
    const entries = ids.map((id) => log.find((x) => x.id === id)).filter((e) => e && e.of === spell);
    const all = [];
    for (const e of entries)
        e.dice.forEach((x, i) => all.push({ e, i, v: x.v, d: x.d, at: all.length }));
    let pool = all.filter((p) => p.v * 2 < p.d + 1).sort((a, b) => a.v / a.d - b.v / b.d).slice(0, n);
    if (redice !== undefined) {
        if (!Array.isArray(redice) || !redice.length || new Set(redice).size !== redice.length || redice.some((x) => !Number.isInteger(x) || !all[x]))
            c.no('bad', 'Выберите кубики, которые перебросить');
        if (redice.length > n)
            c.no('meta-many', `Перебросить можно не больше ${n}: столько даёт модификатор Харизмы`);
        pool = redice.map((x) => all[x]);
    }
    pool.sort((a, b) => a.at - b.at);
    const changed = new Set();
    for (const p of pool) {
        const old = p.e.dice[p.i];
        p.e.dice[p.i] = { d: old.d, v: rollDie(old.d, c.src), was: old.v };
        changed.add(p.e);
    }
    const add = {};
    for (const e of changed) {
        const was = e.total;
        e.re = (e.re || 0) + 1;
        e.total = Math.max(0, e.dice.reduce((s, x) => s + (e.min && x.v < e.min ? e.min : x.v), 0) + e.mod);
        add[e.id] = e.total - was;
        c.emitRoll(e, true);
    }
    c.h.log = [...log];
    const rec = c.rules.spells.get(spell);
    if ((_b = rec === null || rec === void 0 ? void 0 : rec.dmg) === null || _b === void 0 ? void 0 : _b.some((x) => x.more)) {
        const entry = c.sheet().spells.find((s) => s.id === spell);
        for (const [i, e] of entries.entries()) {
            if (e.extra)
                continue;
            const next = entries.findIndex((x, k) => k > i && !x.extra);
            const own = entries.slice(i, next < 0 ? undefined : next);
            for (const x of moreDice(c, rec, e, pool.filter((p) => own.includes(p.e)).map((p) => p.e.dice[p.i].v), own.slice(1), { entry })) {
                ids.push(x.id);
                (_c = (c.out.rays || []).find((r) => r.rolls.includes(e.id))) === null || _c === void 0 ? void 0 : _c.rolls.push(x.id);
                add[x.id] = x.total;
            }
        }
    }
    if (changed.size && entries.length === 1 && ((_e = rec === null || rec === void 0 ? void 0 : rec.dmg) === null || _e === void 0 ? void 0 : _e.some((x) => x.leap)))
        leapDice(c, rec, entries[0], c.sheet().spells.find((s) => s.id === spell), castSlot(c, rec));
    return { n: pool.length, max: n, ids: [...changed].map((e) => e.id), add };
}
function empowerAct(c, rolls, of, slot, redice) {
    var _b, _c;
    const view = c.sheet().acts.find((a) => a.id === 'mm-empowered');
    const raw = view && ((_b = c.rules.acts.get(view.id)) === null || _b === void 0 ? void 0 : _b.a);
    if (!raw)
        c.no('none', 'Такого варианта метамагии у героя нет');
    pay(c, raw.pay, { owner: { cls: (_c = view.src) === null || _c === void 0 ? void 0 : _c.cls }, opts: { slot }, name: raw.id });
    c.emit('use', { act: raw.id });
    const al = (raw.alter || []).find((a) => a.k === 'dmg.reroll');
    c.out.empowered = empower(c, rolls, Number(safeNum(c, al.v)) || 1, of, redice);
}
const castSlot = (c, rec) => { var _b, _c; return (_c = (_b = [...(c.h.log || [])].reverse().find((x) => x.kind === 'attack' && x.of === (rec === null || rec === void 0 ? void 0 : rec.id))) === null || _b === void 0 ? void 0 : _b.slot) !== null && _c !== void 0 ? _c : rec === null || rec === void 0 ? void 0 : rec.lvl; };
function maxDmgOn(c) {
    return (c.st.act || []).some((a) => { var _b, _c; return (((_c = (_b = actRec(c.rules, a)) === null || _b === void 0 ? void 0 : _b.eff) === null || _c === void 0 ? void 0 : _c.alter) || []).some((al) => al.k === 'dmg.max'); });
}
function empowerShot(c, cmd, row, max) {
    var _b, _c, _e, _f, _g, _h;
    const view = c.sheet().acts.find((a) => a.id === 'mm-empowered');
    const raw = view && ((_b = c.rules.acts.get(view.id)) === null || _b === void 0 ? void 0 : _b.a);
    if (!raw)
        c.no('none', 'Такого варианта метамагии у героя нет');
    if (max)
        c.no('meta-max', 'Урон и так по максимуму: перебрасывать нечего');
    const slot = (_c = cmd.slot) !== null && _c !== void 0 ? _c : castSlot(c, c.rules.spells.get(row.with));
    const al = (raw.alter || []).find((a) => a.k === 'dmg.reroll');
    const was = cmd.from > 0 && ((_e = c.st.emp) === null || _e === void 0 ? void 0 : _e.spell) === row.with ? c.st.emp.left : undefined;
    if (was === 0)
        c.no('meta-many', 'Все кости Усиленного заклинания уже переброшены у прошлых лучей: запас один на всё заклинание');
    if (was === undefined) {
        pay(c, raw.pay, { owner: { cls: (_f = view.src) === null || _f === void 0 ? void 0 : _f.cls }, opts: { slot }, name: raw.id });
        c.emit('use', { act: raw.id });
    }
    const n = was !== null && was !== void 0 ? was : (Number(safeNum(c, al.v)) || 1);
    const r = (c.out.empowered = empower(c, c.out.dmg || [], n, row.with, cmd.redice));
    c.st.emp = { spell: row.with, left: n - r.n };
    c.dirty();
    for (const [id, d] of Object.entries(r.add)) {
        const t = (_h = (_g = (c.h.log || []).find((e) => e.id === id)) === null || _g === void 0 ? void 0 : _g.tags) === null || _h === void 0 ? void 0 : _h[0];
        const ray = (c.out.rays || []).find((x) => x.rolls.includes(id));
        for (const sum of [c.out.sum, ray]) {
            if (!sum)
                continue;
            sum.total += d;
            if (t && sum.by)
                sum.by[t] = (sum.by[t] || 0) + d;
        }
    }
}
export function twinOk(c, rec, slot, owner) {
    var _b, _c, _e, _f;
    if (rec.twin !== undefined)
        return rec.twin && twinCount(c, (_b = rec.rep) !== null && _b !== void 0 ? _b : 1, slot, owner) === 1 && twinCount(c, (_e = (_c = rec.tgt) === null || _c === void 0 ? void 0 : _c.n) !== null && _e !== void 0 ? _e : 1, slot, owner) === 1;
    if (rec.range === 'self' || rec.area)
        return false;
    if (rec.rep !== undefined && twinCount(c, rec.rep, slot, owner) !== 1)
        return false;
    return ((_f = rec.tgt) === null || _f === void 0 ? void 0 : _f.n) === undefined || twinCount(c, rec.tgt.n, slot, owner) === 1;
}
export function mayBeSelf(rec, spell) {
    var _b, _c, _e, _f;
    if (helps(rec) && !rec.form && (spell ? rec.range !== 'self' && rec.tgt && !rec.save && !rec.atk && !((_b = rec.eff) === null || _b === void 0 ? void 0 : _b.pick) : true))
        return spell ? rec.tgt.self !== false && rec.tgt.self !== 'only' : ((_c = rec.tgt) === null || _c === void 0 ? void 0 : _c.self) === true;
    const e = (rec === null || rec === void 0 ? void 0 : rec.eff) || (spell ? ((_e = rec === null || rec === void 0 ? void 0 : rec.on) === null || _e === void 0 ? void 0 : _e.eff) || (((_f = rec === null || rec === void 0 ? void 0 : rec.on) === null || _f === void 0 ? void 0 : _f.keep) && rec.on) : undefined);
    if (!e || e.foe || e.them || e.hit || (spell && e.pick) || e.caster || rec.form)
        return false;
    if (rec.range === 'self' || !rec.tgt || rec.area || rec.save || rec.atk)
        return false;
    return spell ? rec.tgt.self !== false && rec.tgt.self !== 'only' : rec.tgt.self === true;
}
function selfNeed(c, rec, owner, slot, field, twin = 0, spell = true) {
    var _b, _c, _e;
    const n = twin ? 1 + twin : ((_b = rec.tgt) === null || _b === void 0 ? void 0 : _b.n) === undefined ? 1 : twinCount(c, rec.tgt.n, slot, owner);
    const need = { field, n: 'На кого', from: [true, false] };
    if (rec.endSpell)
        need.words = { true: 'С себя', false: 'С другого' };
    else if ((_c = rec.on) === null || _c === void 0 ? void 0 : _c.whom)
        need.words = { true: 'Мне', false: 'Другому' };
    else if (n !== 1 || ((_e = rec.tgt) === null || _e === void 0 ? void 0 : _e.many))
        need.words = { true: 'Вы среди целей', false: 'Только другие' };
    else if (rec.heal !== undefined) {
        need.words = { true: 'Себя', false: 'Другого' };
        const full = rollsHeal(rec.heal) && !c.sheet().changes.get('heal.max', { spell }, c.sheet().hpOk).length ? fullFor(c, spell) : null;
        if (full === null || full === void 0 ? void 0 : full.who.length) {
            need.from.push('full');
            need.words.full = fullWord(c, full);
        }
    }
    else if (helps(rec) && !rec.eff)
        need.words = { true: 'Мне', false: 'Другому' };
    return { need };
}
function sayDmg(c, ids, ctx, o = {}) {
    var _b, _c, _e;
    const sh = c.sheet();
    const say = c.out.say || [];
    const put = (x) => { if (!say.some((y) => y.n === x.n && y.v === x.v && y.res === x.res))
        say.push(x); };
    for (const id of ids) {
        const e = (c.h.log || []).find((x) => x.id === id);
        const t = (e === null || e === void 0 ? void 0 : e.kind) === 'dmg' && !e.me ? (_c = (_b = e.tags) === null || _b === void 0 ? void 0 : _b[0]) !== null && _c !== void 0 ? _c : o.own : undefined;
        if (!t)
            continue;
        const at = { ...ctx, type: [t], with: (_e = e.of) !== null && _e !== void 0 ? _e : ctx.with };
        for (const m of sh.changes.get('say.dmg', at, sh.hpOk))
            put({ n: m.src.n, v: m.v });
        if (!o.foe)
            for (const m of sh.changes.get(`ignore.res.${t}`, at, sh.hpOk))
                put({ n: m.src.n, res: t });
    }
    if (say.length)
        c.out.say = say;
}
function kinOf(c, rec) {
    const all = (c.sheet().sum);
    const named = all.map((s, i) => ({ ...s, n: all.filter((x) => x.n === s.n).length > 1 ? `${s.n} ${all.slice(0, i + 1).filter((x) => x.n === s.n).length}` : s.n }));
    return named.filter((s) => { var _b, _c, _e, _f; return ((_c = (_b = s.hp) === null || _b === void 0 ? void 0 : _b.cur) !== null && _c !== void 0 ? _c : 0) < ((_f = (_e = s.hp) === null || _e === void 0 ? void 0 : _e.max) !== null && _f !== void 0 ? _f : 0) && (rec.tgt.kin === 'all' || ['beast', 'fey'].includes(s.type)); });
}
function mayDo(c, go) {
    c.src = () => 0;
    try {
        go();
    }
    catch (err) {
        if (!(err instanceof Refuse) || err.code !== 'need')
            throw err;
    }
}
function oneTold(c, rec, opts, allies, owner, slot, twin = 0) {
    var _b, _c, _e;
    if (twin || rec.area || ((_b = rec.tgt) === null || _b === void 0 ? void 0 : _b.many) || ((_c = rec.tgt) === null || _c === void 0 ? void 0 : _c.share) || (((_e = rec.tgt) === null || _e === void 0 ? void 0 : _e.n) !== undefined && twinCount(c, rec.tgt.n, slot, owner) !== 1))
        return false;
    return opts.self !== undefined || allies.length > 0;
}
function healWho(c, e, full, all) {
    const top = topOfRoll(e);
    if ((full === null || full === void 0 ? void 0 : full.who.length) && !all && top > e.total)
        c.out.healFull = { n: top, who: full.who };
    return (id) => ((full === null || full === void 0 ? void 0 : full.allies.has(id)) ? top : e.total);
}
const healLow = (sh, ctx) => Math.max(0, ...sh.changes.get('heal.die.min', ctx, sh.hpOk).map((x) => sh.valueOf(x))) || undefined;
const rerollLow = (sh, mine, ctx) => Math.max(0, ...sh.changes.get('heal.reroll', ctx, sh.hpOk).filter(mine).map((x) => sh.valueOf(x))) || undefined;
export const helps = (rec) => (rec === null || rec === void 0 ? void 0 : rec.heal) !== undefined || (rec === null || rec === void 0 ? void 0 : rec.thp) !== undefined || (rec === null || rec === void 0 ? void 0 : rec.cure) !== undefined || !!(rec === null || rec === void 0 ? void 0 : rec.endSpell);
const whomAsk = (rec) => { var _b, _c; return ((_b = rec.on) === null || _b === void 0 ? void 0 : _b.whom) || ((_c = rec.tgt) === null || _c === void 0 ? void 0 : _c.ask) || (rec.heal !== undefined ? 'Кого лечите?' : rec.eff ? undefined : rec.thp !== undefined ? 'Кому временные хиты?' : rec.cure ? 'Кому помогаете?' : undefined); };
const areaCure = (c, rec) => !!(rec.cure && rec.save && rec.area) && cureList(c.st, rec.cure).length > 0;
function selfRoom(c, half) {
    var _b;
    const st = c.st, sh = c.sheet();
    const b = ((_b = st.form) === null || _b === void 0 ? void 0 : _b.hp) && sh.form && !sh.form.missing && !formThp(c) ? { cur: st.form.hp.cur, max: sh.form.hp.max } : { cur: st.hp.cur, max: sh.hp.max };
    return (half ? Math.floor(b.max / 2) : b.max) - b.cur;
}
function shareMine(c, rec, opts, total, room, field, again) {
    var _b;
    if (!opts.self)
        return undefined;
    const top = Math.max(0, Math.min(total, room));
    if (!top)
        return 0;
    if (!Number.isInteger(opts.mine)) {
        mayDo(c, () => again(top));
        const what = rec.heal !== undefined ? 'хитов' : 'временных хитов';
        c.no('need', DICE_V.test(String((_b = rec.heal) !== null && _b !== void 0 ? _b : rec.thp)) ? `Сколько ${what} взять себе? Не больше, чем выпадет` : `Сколько ${what} взять себе? Всего ${total}`, { need: { field, n: 'Сколько себе', take: true, from: range(1, top) } });
    }
    if (opts.mine < 1 || opts.mine > top)
        c.no('bad', `Себе можно взять от 1 до ${top}`);
    return opts.mine;
}
function shareOut(c, rec, allies, total, mine = 0) {
    let left = Math.max(0, total - mine);
    const got = [];
    for (const id of allies) {
        const hp = allyGet(c, id).hp;
        const want = !hp ? 0 : rec.thp !== undefined ? Math.max(0, Math.floor(total / (allies.length + (mine ? 1 : 0)))) : (rec.healHalf ? Math.floor(hp.max / 2) : hp.max) - hp.cur;
        const n = Math.max(0, Math.min(left, want));
        if (n && rec.thp !== undefined)
            tempAlly(c, id, n);
        if (rec.thp === undefined)
            got.push({ ally: id, n: n ? healAlly(c, id, n) : 0 });
        left -= n;
    }
    if (got.length)
        c.out.allyHeal = got;
    c.out.share = { total, mine, left, thp: rec.thp !== undefined || undefined };
}
function weaponPick(c, rec, opts, field) {
    var _b;
    const w = rec.eff.weapon;
    const list = (((_b = c.h.bag) === null || _b === void 0 ? void 0 : _b.items) || []).filter((x) => {
        var _b, _c;
        if (!['main', 'off', 'both'].includes(x.eq))
            return false;
        const it = c.rules.items.get((_b = x.id) !== null && _b !== void 0 ? _b : x.base);
        const of = (_c = it === null || it === void 0 ? void 0 : it.base) === null || _c === void 0 ? void 0 : _c.of;
        const base = [x.id, x.base, ...(Array.isArray(of) && of.length === 1 ? of : [])];
        if (!(it === null || it === void 0 ? void 0 : it.weapon) && !base.some((id) => { var _b; return (_b = c.rules.items.get(id)) === null || _b === void 0 ? void 0 : _b.weapon; }))
            return false;
        if (w.only && !base.some((id) => w.only.includes(id)))
            return false;
        if (w.prop && ![it, ...base.map((id) => c.rules.items.get(id))].some((y) => { var _b; return (((_b = y === null || y === void 0 ? void 0 : y.weapon) === null || _b === void 0 ? void 0 : _b.props) || []).includes(w.prop); }))
            return false;
        if (w.not === 'bonus' && ((it === null || it === void 0 ? void 0 : it.mods) || []).some((m) => m.k === 'atk.weapon' || m.k === 'dmg.weapon'))
            return false;
        if (w.not === 'two-handed' && [it, ...base.map((id) => c.rules.items.get(id))].some((y) => { var _b; return (((_b = y === null || y === void 0 ? void 0 : y.weapon) === null || _b === void 0 ? void 0 : _b.props) || []).includes('two-handed'); }))
            return false;
        if (w.mine && !base.some((id) => c.sheet().changes.byKey.has(`${w.mine}.${id}`)))
            return false;
        return !(w.not === 'magic' && (it === null || it === void 0 ? void 0 : it.magic));
    });
    const uids = list.map((x) => x.uid);
    if (w.make) {
        const kinds = madeKinds(c, w.make);
        if (kinds.includes(opts.uid))
            return opts.uid;
        const mine = list.filter((x) => { var _b; return (_b = c.rules.items.get(x.id)) === null || _b === void 0 ? void 0 : _b.magic; });
        if (opts.uid === undefined) {
            c.no('need', `«${rec.n}»: какое оружие?`, { need: { field, n: 'Оружие', from: [...mine.map((x) => x.uid), ...kinds],
                    words: { ...Object.fromEntries(Object.entries(weaponWords(c, mine)).map(([k, v]) => [k, `${v}: ваше, ритуалом за час`])), ...Object.fromEntries(kinds.map((id) => { var _b; return [id, (_b = c.rules.items.get(id)) === null || _b === void 0 ? void 0 : _b.n]; })) } } });
        }
    }
    if (opts.uid !== undefined) {
        if (uids.includes(opts.uid) || (w.other && opts.uid === 'other'))
            return opts.uid;
        c.no('need-weapon', `«${rec.n}» на это оружие не ложится${w.not === 'magic' ? ': нужно обычное, не волшебное' : w.not === 'bonus' ? ': у него уже есть своя прибавка' : ''}. Возьмите подходящее в руку в «Экипировке»`, { go: 'item.wear' });
    }
    if (!w.other)
        return uids.length > 1 ? c.no('need', `«${rec.n}»: на какое оружие?`, { need: { field, n: 'Оружие', from: uids, words: weaponWords(c, list) } }) : uids[0];
    const kind = w.not === 'magic' ? 'обычное (не волшебное) оружие' : 'оружие';
    c.no('need', uids.length ? `«${rec.n}» ложится на одно ${kind}. На какое?` : `«${rec.n}» ложится на ${kind}, а в руках у вас такого нет. Возьмите его в «Экипировке» или выберите оружие другого существа`, { need: { field, n: 'Оружие', from: [...uids, 'other'], words: { ...weaponWords(c, list), other: 'Оружие другого существа' } } });
}
function madeKinds(c, make) {
    const melee = [...c.rules.items.values()].filter((x) => { var _b; return x.cat === 'weapon' && !x.magic && x.book === 'phb' && ((_b = x.weapon) === null || _b === void 0 ? void 0 : _b.range) === make.range; });
    const more = make.also && c.sheet().feats.some((f) => f.id === make.also.own) ? make.also.ids : [];
    return [...melee.map((x) => x.id), ...more].sort((a, b) => { var _b, _c; return String((_b = c.rules.items.get(a)) === null || _b === void 0 ? void 0 : _b.n).localeCompare(String((_c = c.rules.items.get(b)) === null || _c === void 0 ? void 0 : _c.n), 'ru'); });
}
function makeIn(c, rec, id) {
    var _b, _c;
    copyOut(c, rec.id);
    const said = c.out.uid;
    itemAdd(c, { id }, true);
    const { uid } = c.out;
    c.out.uid = said;
    c.h.bag.items.find((x) => x.uid === uid).via = rec.id;
    itemWear(c, { uid, slot: (((_c = (_b = c.rules.items.get(id)) === null || _b === void 0 ? void 0 : _b.weapon) === null || _c === void 0 ? void 0 : _c.props) || []).includes('two-handed') ? 'both' : 'main' });
    return uid;
}
function copyIn(c, rec, base) {
    var _b, _c, _e, _f;
    const item = c.rules.items.get(rec.eff.gives);
    const from = basesOf(c.rules, item);
    if (base === undefined && from.length > 1 && ['weapon', 'armor', 'ammo'].includes(item.base.cat)) {
        c.no('need', `«${item.n}»: из чего она?`, { need: { field: 'base', n: ({ armor: 'Какой доспех', ammo: 'Какие боеприпасы' })[item.base.cat] || 'Какое оружие', from, words: Object.fromEntries(from.map((id) => [id, c.rules.items.get(id).n])) } });
    }
    copyOut(c, rec.id);
    itemAdd(c, { id: item.id, ...(base !== undefined ? { base } : {}) }, true);
    const it = c.h.bag.items.find((x) => x.uid === c.out.uid);
    it.via = rec.id;
    if (((_c = (_b = c.rules.items.get(it.id)) === null || _b === void 0 ? void 0 : _b.magic) === null || _c === void 0 ? void 0 : _c.attune) && attunedCount(c.h, c.rules) < Math.max(3, (_f = (_e = c.sheet().x) === null || _e === void 0 ? void 0 : _e.attune) !== null && _f !== void 0 ? _f : 0))
        it.att = true;
    c.dirty();
}
const giveHome = (c, a) => (c.st.act || []).find((x) => { var _b, _c, _e; return (_e = (_c = (_b = actRec(c.rules, x)) === null || _b === void 0 ? void 0 : _b.eff) === null || _c === void 0 ? void 0 : _c.acts) === null || _e === void 0 ? void 0 : _e.some((y) => y.id === a.id); });
function giveFrom(c, a) {
    if (!a.give.by)
        return a.give.from;
    const tools = Object.keys(a.give.by).filter((t) => { var _b, _c; return (_c = (_b = c.sheet().prof) === null || _b === void 0 ? void 0 : _b.tools) === null || _c === void 0 ? void 0 : _c.includes(t); });
    const mine = tools.filter((t) => { var _b; return (((_b = c.h.bag) === null || _b === void 0 ? void 0 : _b.items) || []).some((x) => x.id === t || x.base === t); });
    if (!mine.length)
        c.no('no-item', `Нужны инструменты, которыми вы владеете: ${tools.map((t) => { var _b; return (_b = c.rules.items.get(t)) === null || _b === void 0 ? void 0 : _b.n.toLowerCase(); }).join(', ') || 'инструменты ремесленника'}. Положите их в сумку в «Предметах»`, { go: 'bag' });
    return mine.flatMap((t) => a.give.by[t]);
}
function giveOn(c, a, opts) {
    var _b;
    if (!a.give.onto)
        return null;
    const id = a.give.from.length > 1 ? opts.give : a.give.from[0];
    const rec = c.rules.items.get(id);
    if (!(rec === null || rec === void 0 ? void 0 : rec.base))
        return null;
    const fits = (b) => { var _b, _c; return !(b === null || b === void 0 ? void 0 : b.magic) && ((b === null || b === void 0 ? void 0 : b.cat) !== 'weapon' || a.give.onto !== 'two-handed' || (((_b = b.weapon) === null || _b === void 0 ? void 0 : _b.range) === 'melee' && ((_c = b.weapon.props) === null || _c === void 0 ? void 0 : _c.includes('two-handed')))); };
    return { id, list: (((_b = c.h.bag) === null || _b === void 0 ? void 0 : _b.items) || []).filter((x) => x.id !== undefined && !x.hid && baseFits(c.rules, rec, x.id) && fits(c.rules.items.get(x.id))) };
}
function weaponWords(c, list) {
    return Object.fromEntries(list.map((x) => { var _b, _c; return [x.uid, `${x.name || ((_c = c.rules.items.get((_b = x.id) !== null && _b !== void 0 ? _b : x.base)) === null || _c === void 0 ? void 0 : _c.n) || 'Оружие'}${x.eq === 'off' ? ' (вторая рука)' : ''}`]; }));
}
const ownTgt = (rec) => { var _b, _c; return ((_b = rec.tgt) === null || _b === void 0 ? void 0 : _b.self) === 'only' || ((_c = rec.tgt) === null || _c === void 0 ? void 0 : _c.self) === 'also'; };
function topOf(c, f, owner) {
    return c.num(String(f).replace(/(\d+)d(\d+)/g, (_, n, d) => String(Number(n) * Number(d))), owner);
}
function twinCount(c, f, slot, owner) {
    if (typeof f === 'number')
        return f;
    try {
        const n = c.num(f, owner, { slot });
        return typeof n === 'number' ? n : NaN;
    }
    catch (_b) {
        return NaN;
    }
}
function tgtCap(c, rec, owner, more) {
    var _b;
    if (((_b = rec.tgt) === null || _b === void 0 ? void 0 : _b.n) === undefined)
        return undefined;
    try {
        const n = c.num(rec.tgt.n, owner, more);
        return typeof n === 'number' && n > 0 ? n : undefined;
    }
    catch (_c) {
        return undefined;
    }
}
export function twoBy(sh, rec, cls, slot, cap) {
    var _b;
    if (cap === void 0) { cap = typeof ((_b = rec.tgt) === null || _b === void 0 ? void 0 : _b.n) === 'number' ? rec.tgt.n : undefined; }
    if (rec.area || rec.range === 'self' || (cap !== undefined && cap !== 1) || rec.rep !== undefined || rec.twin === false)
        return undefined;
    const ctx = { spell: true, spellId: rec.id, cls, lvl: rec.lvl ? slot : 0, school: rec.school };
    return sh.changes.get('spell.two', ctx, sh.hpOk)[0];
}
export const spellOwner = (entry) => ({ cls: entry === null || entry === void 0 ? void 0 : entry.cls, ...((entry === null || entry === void 0 ? void 0 : entry.ab) && (entry.lent || !entry.cls) ? { ab: entry.ab } : {}) });
const spellCtx = (rec, entry, slot) => ({ spell: true, spellId: rec.id, cls: entry === null || entry === void 0 ? void 0 : entry.cls, lvl: rec.lvl ? slot : 0, school: rec.school });
function safeNum(c, f) {
    try {
        return c.num(f);
    }
    catch (_b) {
        return f;
    }
}
export function spellHas(rec) {
    var _b, _c;
    const has = new Set();
    if (rec.save || rec.saveLater || ((_b = rec.later) === null || _b === void 0 ? void 0 : _b.save))
        has.add('save');
    if (rec.atk)
        has.add('atk');
    if (rec.dmg)
        has.add('dmg');
    if (rec.heal)
        has.add('heal');
    if (rec.conc)
        has.add('conc');
    if (rec.range === 'touch')
        has.add('touch');
    if ((typeof rec.range === 'number' && rec.range >= 5) || /^\d+ mi$/.test(String(rec.range)))
        has.add('range');
    const secs = durSecs(rec.dur === 'special' && ((_c = rec.eff) === null || _c === void 0 ? void 0 : _c.many) ? rec.eff.dur : rec.dur);
    if (secs !== null && secs >= 60 && secs < 86400)
        has.add('dur');
    if (/[VS]/.test(rec.comp || ''))
        has.add('vs');
    if ((rec.comp || '').includes('V'))
        has.add('voice');
    return has;
}
function useWith(c, sh, raw, view, slot) {
    var _b, _c, _e, _f, _g, _h, _j;
    const st = c.st;
    const k = ((_b = st.res) === null || _b === void 0 ? void 0 : _b[raw.id]) || 0;
    const r = sh.res[raw.id];
    if (raw.hook === 'overchannel' && k >= 1) {
        const e = c.dice(`${(k + 1) * slot}d12`, { kind: 'dmg', of: raw.id, tags: ['necro'], owner: { cls: (_c = view.src) === null || _c === void 0 ? void 0 : _c.cls } });
        damage(c, { n: e.total });
        c.out.selfHurt = { n: e.total, roll: e.id, by: raw.id };
    }
    else if (!r || r.left <= 0) {
        c.no('used', `«${(_g = (_e = raw.n) !== null && _e !== void 0 ? _e : (_f = view.src) === null || _f === void 0 ? void 0 : _f.n) !== null && _g !== void 0 ? _g : raw.id}» уже использовано${backText((_h = r === null || r === void 0 ? void 0 : r.on) !== null && _h !== void 0 ? _h : raw.use.on)}`, { go: onGo((_j = r === null || r === void 0 ? void 0 : r.on) !== null && _j !== void 0 ? _j : raw.use.on) });
    }
    st.res = { ...(st.res || {}), [raw.id]: k + 1 };
    c.emit('res.spend', { res: raw.id, n: 1 });
}
function castFits(c, cond, rec, has, time, slot, entry, slotted) {
    return cond.split(' & ').every((raw) => {
        var _b;
        const t = raw.trim();
        const neg = t.startsWith('!');
        const [key, val = ''] = (neg ? t.slice(1) : t).split(':');
        const vals = c.subst()(val).split('|');
        let ok = true;
        if (key === 'has')
            ok = vals.some((v) => has.has(v));
        else if (key === 'time')
            ok = vals.includes(time);
        else if (key === 'type') {
            const ts = (rec.dmg || []).flatMap((d) => (Array.isArray(d.t) ? d.t : [d.t]));
            ok = ts.length > 0 && ts.some((x) => vals.includes(x));
        }
        else if (key === 'lvl')
            ok = (rec.lvl ? Math.max(rec.lvl, Number(slot) || 0) : 0) >= Number(vals[0]);
        else if (key === 'school')
            ok = vals.includes(rec.school);
        else if (key === 'cls')
            ok = (entry === null || entry === void 0 ? void 0 : entry.cls) ? vals.includes(entry.cls) : !entry && rec.lists.some((x) => vals.includes(x));
        else if (key === 'mode') {
            const [m, o] = val.split('=');
            ok = ((_b = c.st.modes) === null || _b === void 0 ? void 0 : _b[m]) === o;
        }
        else if (key === 'spell')
            ok = !vals[0] || vals.includes(rec.id);
        else if (key === 'pay')
            ok = vals.includes('slot') && !!slotted;
        else if (key === 'turn')
            ok = c.fight ? (c.st.turn.me ? 'own' : 'other') === vals[0] : true;
        return neg ? !ok : ok;
    });
}
function hues(c, rec, v, slot) {
    var _b;
    if (v !== 'book')
        return v;
    const all = (((_b = c.sheet().book) === null || _b === void 0 ? void 0 : _b.wizard) || []).filter((id) => id !== rec.id).map((id) => c.rules.spells.get(id));
    return [...new Set(all.filter((x) => (x === null || x === void 0 ? void 0 : x.lvl) === slot).flatMap((x) => (x.dmg || []).flatMap((d) => d.t)))].filter((t) => t in D.DAMAGE);
}
function transmuteOf(c, rec, list, to, opts, name = 'Преобразованное заклинание') {
    const kinds = (rec.dmg || []).map((d) => (Array.isArray(d.t) ? opts === null || opts === void 0 ? void 0 : opts.type : d.t === 'roll' ? undefined : c.subst()(d.t))).filter(Boolean);
    const from = kinds.find((t) => list.includes(t) || name !== 'Преобразованное заклинание');
    const pick = (rec.dmg || []).find((d) => Array.isArray(d.t) && d.t.some((t) => list.includes(t)));
    if (!from && pick && !(opts === null || opts === void 0 ? void 0 : opts.type))
        c.no('need', 'Какой вид урона?', { need: { field: 'type', n: 'Вид урона', from: pick.t } });
    if (!from)
        c.no('meta-if', `«${name}» к этому заклинанию не подходит: у него нет урона звуком, кислотой, огнём, холодом, электричеством или ядом`);
    const can = list.filter((t) => t !== from);
    if (!can.length)
        c.no('meta-if', `«${name}»: в вашей книге нет заклинания этого же круга с другим видом урона`);
    if (!to || !can.includes(to))
        c.no('need', `${name}: каким станет урон (${String(D.DAMAGE[from] || from).toLowerCase()})?`, { need: { field: 'to', n: 'Новый вид урона', from: can, words: Object.fromEntries(can.map((t) => [t, D.DAMAGE[(t)] || t])) } });
    return { from, to };
}
function spellDamage(c, rec, entry, slot, opts, i, k, crit, max = false, sink = []) {
    var _b, _c;
    const sh = c.sheet();
    const d = rec.dmg[k];
    let t = d.t;
    if (Array.isArray(t)) {
        if (!opts.type || !t.includes(opts.type))
            c.no('need', 'Какой вид урона?', { need: { field: 'type', n: 'Вид урона', from: t } });
        t = opts.type;
    }
    else if (t === 'roll')
        t = opts.type && D.DAMAGE[opts.type] ? opts.type : undefined;
    else
        t = c.subst()(t);
    if (opts.swap && t === opts.swap.from)
        t = opts.swap.to;
    let hurt = false;
    if (d.hurt) {
        const known = [].concat((_c = (_b = opts.foes) !== null && _b !== void 0 ? _b : opts.foe) !== null && _c !== void 0 ? _c : []).map((id) => { var _b; return (_b = foesOf(c.st).find((x) => x.id === id)) === null || _b === void 0 ? void 0 : _b.hp; });
        if (known.length === 1 && known[0])
            hurt = known[0].cur < known[0].max;
        else if (typeof opts.hurt === 'boolean')
            hurt = opts.hurt;
        else
            c.no('need', 'Цель уже ранена?', { need: { field: 'hurt', n: 'Цель уже ранена', from: [true, false], words: { true: 'Да, хиты не полные', false: 'Нет, цель невредима' } } });
    }
    const range = rec.atk ? (rec.atk.startsWith('melee') ? 'melee' : 'ranged') : undefined;
    const has = new Set([rec.save && 'save', rec.atk && 'atk', 'dmg', rec.conc && 'conc']);
    const ctx = { spell: true, spellId: rec.id, cls: entry === null || entry === void 0 ? void 0 : entry.cls, lvl: rec.lvl, school: rec.school, type: t ? [t] : [], has, atk: range ? new Set(['spell', range]) : undefined };
    const keys = ['all', 'spell', ...(range ? [range, `${range}-spell`] : [])];
    const plus = keys.flatMap((kk) => sh.changes.get(`dmg.${kk}`, ctx, sh.hpOk)).filter((e) => !(e.once === 'cast' && (i > 0 || k > 0))).reduce((s, e) => s + sh.valueOf(e), 0);
    const mins = sh.changes.get('dmg.die.min', ctx, sh.hpOk).map((e) => sh.valueOf(e));
    const again = sh.changes.get('dmg.reroll', ctx, sh.hpOk).map((e) => sh.valueOf(e));
    const reroll = again.length ? Math.max(...again) : undefined;
    const owner = spellOwner(entry);
    const e = c.dice(crit && d.crit ? d.crit : hurt ? d.hurt : d.d, { kind: 'dmg', of: rec.id, tags: t ? [t] : undefined, owner, more: { slot }, crit: crit && !d.crit && !d.apart, plus, min: mins.length ? Math.max(...mins) : undefined, reroll, max: max || undefined });
    if (i === 0 && k === 0) {
        for (const x of sh.extraDice(keys, ctx)) {
            const ex = c.dice(x.d, { kind: 'dmg', of: x.from, tags: x.t ? [x.t] : t ? [t] : undefined, crit, reroll: x.t && x.t !== t ? undefined : reroll, max: max || undefined });
            sink.push(ex.id);
        }
    }
    if (d.more && !max)
        sink.push(...moreDice(c, rec, e, e.dice.map((x) => x.v), [], { entry, slot }).map((x) => x.id));
    if (rec.hook === 'chaos-bolt') {
        const d8 = e.dice.filter((x) => x.d === 8).slice(0, 2).map((x) => x.v);
        const kinds = [...new Set(d8.map((v) => CHAOS[v - 1]))];
        e.tags = kinds;
        const ev = [...c.events].reverse().find((x) => x.t === 'roll' && x.id === e.id);
        if (ev)
            ev.tags = kinds;
        const leap = d8.length === 2 && d8[0] === d8[1];
        c.out.chaos = { types: kinds };
        if (leap)
            leapOn(c, rec, entry, slot);
    }
    if (d.leap)
        leapDice(c, rec, e, entry, slot);
    return e;
}
function leapOn(c, rec, entry, slot, nth = 1) {
    c.out.leap = true;
    const via = shotVia(c.h.log, rec.id);
    if (c.st)
        c.st.rays = { spell: rec.id, left: 1, n: nth + 1, ...(slot ? { slot } : {}), ...(ownersOf(c.sheet(), rec.id).length > 1 ? { cls: entry === null || entry === void 0 ? void 0 : entry.cls } : {}), ...(via ? { via } : {}) };
}
function leapDice(c, rec, e, entry, slot) {
    var _b, _c, _e;
    const d = rec.dmg.find((x) => x.leap), vals = e.dice.map((x) => x.v);
    const nth = ((_b = [...(c.h.log || [])].reverse().find((x) => x.kind === 'attack' && x.of === rec.id)) === null || _b === void 0 ? void 0 : _b.ray) || 1;
    delete c.out.leap;
    if (((_e = (_c = c.st) === null || _c === void 0 ? void 0 : _c.rays) === null || _e === void 0 ? void 0 : _e.spell) === rec.id)
        delete c.st.rays;
    const max = c.num(d.leap.max, entry ? spellOwner(entry) : undefined, { slot }) || 0;
    if (nth <= max && new Set(vals).size < vals.length)
        leapOn(c, rec, entry, slot, nth);
}
function moreDice(c, rec, e, vals, was, o = {}) {
    var _b, _c;
    const m = (_b = rec.dmg.find((x) => x.more)) === null || _b === void 0 ? void 0 : _b.more;
    const d = (_c = e.dice[0]) === null || _c === void 0 ? void 0 : _c.d;
    const owner = o.entry ? spellOwner(o.entry) : undefined;
    let left = Math.max(0, c.num(m.max, owner) || 0) - was.length;
    let due = vals.filter((v) => v === m.on).length;
    const out = [];
    while (due > 0 && left > 0) {
        const x = c.dice(`1d${d}`, { kind: 'dmg', of: rec.id, tags: e.tags, owner, more: { slot: o.slot }, min: e.min, extra: true });
        out.push(x);
        due += (x.dice[0].v === m.on ? 1 : 0) - 1;
        left--;
    }
    return out;
}
export function readyAct(c) {
    return (c.st.act || []).find((a) => a.id === 'ready' && a.src === 'basic') || null;
}
export function ready(c, cmd) {
    var _b;
    alive(c);
    if (!c.fight)
        c.no('fight', 'Подготовка бывает только в бою. Начните бой кнопкой хода', { go: 'turn.start' });
    const when = String((_b = cmd.when) !== null && _b !== void 0 ? _b : '').trim();
    if (!when)
        c.no('when', 'Напишите, что должно случиться: например, «гоблин выйдет из-за угла»');
    if (cmd.what === 'spell')
        c.no('bad', 'Заклинание готовят наложением: выберите его в «Подготовке» и ячейку');
    if (!['attack', 'move', 'other'].includes(cmd.what))
        c.no('need', 'Что сделаете, когда это случится?', { need: { field: 'what', n: 'Что сделать', from: ['attack', 'move', 'other'] } });
    c.spend('action');
    const old = readyAct(c);
    if (old === null || old === void 0 ? void 0 : old.conc)
        breakConc(c, 'new');
    else if (old)
        endAct(c, old);
    addAct(c, { id: 'ready', src: 'basic', opts: { k: cmd.what, when } });
    c.emit('use', { act: 'ready' });
    c.out.ready = { k: cmd.what, when };
}
export function readyGo(c) {
    var _b, _c, _e, _f;
    const a = readyAct(c);
    if (!a)
        c.no('none', 'Подготовленного действия нет. Подготовьте его в свой ход: «Общие действия» → «Подготовка»');
    if (((_b = a.opts) === null || _b === void 0 ? void 0 : _b.k) === 'spell')
        c.no('bad', 'Подготовлено заклинание: выпустите его кнопкой «Выпустить»');
    if (((_c = a.opts) === null || _c === void 0 ? void 0 : _c.k) === 'attack')
        c.no('bad', 'Подготовлена атака: выберите, чем бьёте, и бросьте');
    alive(c);
    if (c.fight)
        c.spend('reaction');
    endAct(c, a);
    c.out.ready = { k: (_e = a.opts) === null || _e === void 0 ? void 0 : _e.k, when: (_f = a.opts) === null || _f === void 0 ? void 0 : _f.when, done: true };
}
function innerSpell(c, opts) {
    var _b;
    const when = String((_b = opts.when) !== null && _b !== void 0 ? _b : '').trim();
    if (!when)
        c.no('when', 'Напишите, при каком условии сработает второе заклинание: например, «у меня 0 хитов»');
    c.dirty();
    const sh = c.sheet();
    const free = (r) => { var _b; return (_b = (sh.slots || []).find((x) => x.lvl >= r.lvl && x.left > 0)) === null || _b === void 0 ? void 0 : _b.lvl; };
    const from = [...new Set(sh.spells.filter((s) => s.how !== 'book' && s.prep !== false).map((s) => s.id))].filter((id) => {
        const r = c.rules.spells.get(id);
        return r && r.lvl >= 1 && r.lvl <= 5 && r.time === 'action' && (r.range === 'self' || (r.tgt && r.tgt.self !== false && !r.save && !r.atk)) && free(r);
    });
    if (!from.length)
        c.no('no-inner', 'Второго заклинания нет: нужно подготовленное на себя, до V круга, действием, и свободная ячейка для него');
    if (!from.includes(opts.inner))
        c.no('need', 'Какое заклинание сработает при условии?', { need: { field: 'inner', n: 'Второе заклинание', from, spells: true, words: Object.fromEntries(from.map((id) => [id, c.rules.spells.get(id).n])) } });
    const hold = ({});
    c.hold = hold;
    try {
        cast(c, { t: 'cast', spell: opts.inner, slot: free(c.rules.spells.get(opts.inner)), opts: { ...(opts.innerComp !== undefined ? { comp: opts.innerComp } : {}) } });
    }
    finally {
        c.hold = null;
    }
    c.dirty();
    return { ...hold.got, when };
}
export const beadAct = (rules, st, spell) => ((st === null || st === void 0 ? void 0 : st.act) || []).find((a) => {
    var _b, _c, _e, _f;
    return ((_b = a.opts) === null || _b === void 0 ? void 0 : _b.spell) && (spell === undefined || a.opts.spell === spell)
        && ((a.src === 'act' && ((_e = (_c = rules.acts.get(a.id)) === null || _c === void 0 ? void 0 : _c.a) === null || _e === void 0 ? void 0 : _e.hook) === 'bead') || (a.src === 'spell' && ((_f = rules.spells.get(a.id)) === null || _f === void 0 ? void 0 : _f.hook) === 'contingency'));
}) || null;
function castHeld(c, cmd) {
    var _b, _c, _e, _f;
    const st = c.st;
    const inBead = !!cmd.bead;
    const a = inBead ? beadAct(c.rules, st, cmd.spell) : readyAct(c);
    const rec = c.rules.spells.get(cmd.spell);
    if (!rec)
        c.no('unknown', 'Такого заклинания нет в правилах');
    if (inBead && !a)
        c.no('no-bead', `«${rec.n}» нигде не ждёт: его уже выпустили или время вышло. Наложите его обычно`);
    const own = inBead && a.src === 'spell';
    if (!inBead && (!a || ((_b = a.opts) === null || _b === void 0 ? void 0 : _b.k) !== 'spell' || a.opts.spell !== rec.id))
        c.no('no-ready', `«${rec.n}» не подготовлено. Подготовьте его в свой ход: «Общие действия» → «Подготовка»`);
    if (cmd.ready !== undefined || cmd.slot !== undefined || (cmd.meta || []).length)
        c.no('bad', `${inBead ? 'Заклинание из бусины' : 'Подготовленное заклинание'} выпускают как есть: ячейка уже потрачена`);
    alive(c);
    if (c.fight && !own)
        c.spend(inBead ? 'action' : 'reaction');
    st.act = (st.act || []).filter((x) => x !== a);
    if (!inBead && ((_c = st.conc) === null || _c === void 0 ? void 0 : _c.id) === 'ready')
        st.conc = null;
    c.emit('act.off', { id: a.id });
    c.viaAct = { slot: (_f = (_e = a.opts.slot) !== null && _e !== void 0 ? _e : a.slot) !== null && _f !== void 0 ? _f : rec.lvl, cls: a.opts.cls, held: true };
    try {
        cast(c, { ...cmd, held: undefined, bead: undefined, ...(own ? { opts: { self: true, ...(cmd.opts || {}) } } : {}) });
    }
    finally {
        c.viaAct = null;
    }
    if (c.out.cast)
        c.out.cast.held = true;
}
function handFor(c, row, cmd) {
    var _b, _c, _e, _f, _g, _h, _j;
    const items = ((_b = c.h.bag) === null || _b === void 0 ? void 0 : _b.items) || [];
    const it = items.find((x) => x.uid === row.uid);
    if (!it)
        return undefined;
    const props = row.props || [];
    const t = c.fight ? c.st.turn : null;
    const shield = items.some((x) => x.eq === 'shield');
    const quick = quickOff(t === null || t === void 0 ? void 0 : t.used, row);
    const twfOpen = !!(t === null || t === void 0 ? void 0 : t.me) && offOpen(t.used, row) && !(((_c = t.used) === null || _c === void 0 ? void 0 : _c.atk) > 0);
    if (cmd.off || (!row.eq && twfOpen && row.twfOff && !cmd.opp && !cmd.ready)) {
        if (row.hand === 'off' && row.eq)
            return undefined;
        if ((t === null || t === void 0 ? void 0 : t.me) && !((_e = t.used) === null || _e === void 0 ? void 0 : _e.twf)) {
            const m = c.sheet().attacks.find((a) => a.twfMain);
            c.no('twf-first', `Второй рукой бьют ${quick ? 'тем же действием «Атака»' : 'бонусным действием'} после атаки лёгким оружием основной рукой${quick ? '' : ' (действием «Атака»)'}. ${m ? `Сначала атакуйте «${m.n}»` : 'Сначала атакуйте лёгким оружием: кинжалом, коротким мечом, ручным топором'}`, { go: 'attack' });
        }
        if (!row.twfOff)
            c.no('twf-light', `Второй рукой бьют ${c.rules.play.offhand.melee ? 'лёгким рукопашным' : 'другим лёгким'} оружием: кинжал, короткий меч, ручной топор. «${row.n}» бьёт действием «Атака»`, { go: 'attack' });
        if (shield && c.rules.play.offhand.swap)
            return 'swap';
        if (shield)
            c.no('twf-shield', 'Во второй руке щит: второго оружия не взять. Уберите щит на «Экипировке» (в бою это действие)', { go: 'item.off' });
        return 'off';
    }
    if (row.eq) {
        const mainNow = items.some((x) => { var _b, _c; return x !== it && (x.eq === 'main' || x.eq === 'both') && ((_c = c.rules.items.get((_b = x.id) !== null && _b !== void 0 ? _b : x.base)) === null || _c === void 0 ? void 0 : _c.cat) === 'weapon'; });
        if (row.hand === 'off' && !mainNow && !((t === null || t === void 0 ? void 0 : t.me) && ((_f = t.used) === null || _f === void 0 ? void 0 : _f.twf)))
            return 'main';
        return undefined;
    }
    if (props.includes('two-handed')) {
        if (shield && ((_j = (_h = c.rules.items.get((_g = it.base) !== null && _g !== void 0 ? _g : it.id)) === null || _h === void 0 ? void 0 : _h.weapon) === null || _j === void 0 ? void 0 : _j.mount))
            return 'main';
        if (shield)
            c.no('two-shield', `«${row.n}» держат двумя руками, а во второй руке щит. Уберите щит на «Экипировке» (в бою это действие)`, { go: 'item.off' });
        return 'both';
    }
    if (props.includes('versatile') && !shield && !items.some((x) => x !== it && x.eq === 'off') && !cmd.throw)
        return 'both';
    return 'main';
}
function actAtkPay(c, row, cmd) {
    var _b;
    const st = c.st;
    if (cmd.opp || cmd.ready) {
        if (row.cost !== 'action')
            c.no('opp-act', `«${row.n}» бьёт ${row.cost === 'bonus' ? 'бонусным действием' : row.cost === 'reaction' ? 'своей реакцией' : 'по своему правилу'}, а не провоцированной или подготовленной атакой`);
        if (row.spell)
            c.no('opp-spell', 'Атакой заклинанием так не бьют: провоцированная атака — рукопашная атака оружием');
    }
    if (row.follows && c.fight && st.turn.me && !(((_b = st.turn.used) === null || _b === void 0 ? void 0 : _b.hitWith) || []).includes(row.follows)) {
        const first = c.sheet().attacks.find((a) => a.with === row.follows);
        c.no('follows', `«${row.n}» — после атаки «${(first === null || first === void 0 ? void 0 : first.n) || row.follows}» в этот же ход. Сначала атакуйте «${(first === null || first === void 0 ? void 0 : first.n) || row.follows}»`, { go: 'attack' });
    }
    (c).asAtk = true;
    try {
        use(c, { t: 'use', act: row.act, opts: cmd.opts });
    }
    finally {
        (c).asAtk = false;
    }
    delete c.out.use;
}
export function attack(c, cmd) {
    var _b, _c, _e, _f, _g, _h, _j, _k, _l, _m, _p, _q, _r, _s, _t, _u, _v, _y, _z, _0, _1, _2, _3, _4, _5, _6, _7, _8, _9, _10, _11, _12, _13, _14, _15, _16, _17;
    if (cmd.ray && cmd.count > 1) {
        const ids = [];
        const { twin } = c.st.rays || {};
        for (let i = 0; i < cmd.count; i++) {
            attack(c, { ...cmd, count: undefined, insp: i ? undefined : cmd.insp, ...(twin && i && cmd.foe !== undefined ? { foe: OTHER } : {}) });
            ids.push((_b = c.out.attack) === null || _b === void 0 ? void 0 : _b.roll);
        }
        c.out.rayRolls = ids;
        return;
    }
    const st = c.st;
    const mode = cmd.mode || 'hit';
    if (!['hit', 'dmg', 'crit', 'miss'].includes(mode))
        c.no('bad', 'Отметьте, чем кончилась атака: попал, крит или мимо');
    if ((mode === 'dmg' || mode === 'crit') && st.slip && ((_c = c.rules.spells.get(st.slip.act.id)) === null || _c === void 0 ? void 0 : _c.grant) && !c.rules.spells.has(cmd.with))
        hitBack(c, st.slip.act.id);
    let sh = c.sheet();
    if (mode !== 'hit')
        c.struck();
    const form = st.form && sh.form && !sh.form.missing ? sh.form : null;
    let row = form ? form.attacks.find((a) => a.with === cmd.with) : null;
    if (!row && ((_e = sh.shot) === null || _e === void 0 ? void 0 : _e.with) === cmd.with && (mode !== 'hit' || cmd.ray))
        row = sh.shot;
    const whose = attackCls(c.h, cmd);
    if (!row)
        row = sh.attacks.find((a) => a.uid === cmd.with) || spellRow(sh, cmd.with, whose) || sh.attacks.find((a) => a.with === cmd.with);
    if (!row && sh.body) {
        const x = (((_f = c.h.bag) === null || _f === void 0 ? void 0 : _f.items) || []).find((y) => y.uid === cmd.with || y.id === cmd.with);
        const why = (_g = sh.off.find((y) => y.id === cmd.with || (x && y.kind === 'attack' && y.id === x.uid))) === null || _g === void 0 ? void 0 : _g.why;
        const n = x ? x.name || ((_j = c.rules.items.get((_h = x.id) !== null && _h !== void 0 ? _h : x.base)) === null || _j === void 0 ? void 0 : _j.n) : ((_l = (_k = c.rules.acts.get(cmd.with)) === null || _k === void 0 ? void 0 : _k.a) === null || _l === void 0 ? void 0 : _l.n) || ((_m = c.rules.spells.get(cmd.with)) === null || _m === void 0 ? void 0 : _m.n);
        if (why)
            c.no('form', bodyWords(why, sh.body, n || 'эта атака'), { go: BODY_GO });
    }
    if (!row)
        c.no('none', 'Такой атаки у героя нет. Возьмите оружие в руки', { go: 'item.wear' });
    const foeRec = cmd.foe !== undefined ? foesOf(st).find((x) => x.id === cmd.foe) : undefined;
    const foeId = cmd.foe === OTHER ? OTHER : foeRec === null || foeRec === void 0 ? void 0 : foeRec.id;
    if (cmd.foe !== undefined && !foeId)
        c.no('no-foe', 'Такой цели нет. Добавьте её кнопкой «+ враг»', { go: 'foe.add' });
    if (cmd.throw && (row.kind === 'weapon' || row.kind === 'act') && !row.throw)
        c.no('no-throw', `«${row.n}» ${row.range === 'ranged' ? 'стреляет' : 'бьёт вблизи'}, а не метается: атакуйте им как обычно`);
    if (cmd.throw && row.kind !== 'weapon' && row.kind !== 'act')
        c.no('bad', 'Метают только оружие');
    if (mode === 'hit') {
        alive(c);
        if (sh.cond.includes('incapacitated'))
            c.no('incapacitated', `Сейчас нельзя атаковать: ${condWhy(sh)}. Снимите состояние, когда оно закончится`, { go: 'cond' });
        charmedBy(c, (_p = cmd.vs) !== null && _p !== void 0 ? _p : foeRec === null || foeRec === void 0 ? void 0 : foeRec.n);
        let swapOff = false;
        if (row.kind === 'weapon') {
            if (row.away)
                c.no('away', `«${row.n}» брошен и лежит. Поднимите его`, { go: 'item.pick' });
            const how = handFor(c, row, cmd), slot = how === 'swap' ? 'main' : how;
            swapOff = how === 'swap';
            if (slot) {
                itemWear(c, { uid: row.uid, slot });
                sh = c.sheet();
                row = sh.attacks.find((a) => a.uid === row.uid);
                c.out.took = { uid: row.uid, slot };
            }
        }
        if (cmd.throw)
            row = throwRow(row);
        if (row.mag) {
            const load = sh.acts.find((a) => { var _b, _c; return a.item === row.uid && ((_c = (_b = c.rules.acts.get(a.id)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.reload); });
            if (row.mag.left < 1)
                c.no('reload', `«${row.n}»: магазин пуст. Перезарядите оружие действием или бонусным действием`, { go: load ? `act:${load.id}` : 'item.wear' });
            pay(c, [{ charges: 1 }], { item: row.uid, opts: {}, name: row.n });
            c.lastOf = undefined;
        }
        if (row.ammo && !cmd.throw)
            ammoFire(c, row, (uid, n, name) => spendItem(c, uid, n, name));
        delete st.thrown;
        if ((_q = st.turn) === null || _q === void 0 ? void 0 : _q.used)
            delete st.turn.used.gdmg;
        if ((_r = st.turn) === null || _r === void 0 ? void 0 : _r.used)
            delete st.turn.used.dry;
        const again = row.kind === 'act' && c.fight ? (_s = st.turn.used) === null || _s === void 0 ? void 0 : _s.again : null;
        const fromAgain = !!again && again.with === row.with && again.n > 0;
        if (fromAgain) {
            again.n -= 1;
            if (!again.n)
                delete st.turn.used.again;
            c.out.again = true;
        }
        else if (row.kind === 'act') {
            actAtkPay(c, row, cmd);
            if (row.rep > 1 && c.fight) {
                const u = (st.turn.used = st.turn.used || {});
                u.again = { with: row.with, n: row.rep - 1 };
            }
        }
        const ray = !!cmd.ray;
        let raySlot;
        let rayCls;
        let rayVia;
        if (ray) {
            if (row.kind !== 'spell' || ((_t = st.rays) === null || _t === void 0 ? void 0 : _t.spell) !== row.with || !(st.rays.left > 0))
                c.no('no-ray', 'Лучей этого заклинания не осталось. Наложите его снова', { go: 'cast' });
            st.rays.left -= 1;
            c.out.ray = st.rays.n - st.rays.left;
            raySlot = st.rays.slot;
            rayCls = st.rays.cls;
            rayVia = st.rays.via;
            if (!st.rays.left)
                delete st.rays;
        }
        const g = c.fight && !ray && row.kind !== 'spell' ? (_u = st.turn.used) === null || _u === void 0 ? void 0 : _u.grant : null;
        let gUsed = null;
        let byAttack = false;
        if (cmd.opp || cmd.ready) {
            if (cmd.opp && cmd.ready)
                c.no('bad', 'Атака либо провоцированная, либо подготовленная');
            if (row.kind === 'spell')
                c.no('opp-spell', 'Заклинание так не бросают: подготовьте его в «Действиях» или наложите как обычно');
            if (cmd.opp && row.range !== 'melee')
                c.no('opp-melee', 'Провоцированная атака только рукопашная: выберите оружие ближнего боя или удар без оружия');
            if (cmd.opp && sh.no.opportunity)
                c.no('no-opp', `Провоцированную атаку сейчас совершить нельзя: ${[...new Set(sh.changes.get('no.opportunity', {}, sh.hpOk).map((e) => { var _b; return `«${(_b = e.src) === null || _b === void 0 ? void 0 : _b.n}»`; }))].join(', ')}. Это ненадолго`, { go: 'act.end' });
            const held = cmd.ready ? readyAct(c) : null;
            if (cmd.ready && ((_v = held === null || held === void 0 ? void 0 : held.opts) === null || _v === void 0 ? void 0 : _v.k) !== 'attack')
                c.no('no-ready', 'Подготовленной атаки нет. Подготовьте её действием в свой ход: «Общие действия» → «Подготовка»');
            if (c.fight)
                c.spend('reaction');
            if (held)
                endAct(c, held);
            if (cmd.opp) {
                c.out.opp = true;
                if (sh.feats.some((f) => f.id === 'sentinel'))
                    c.out.sentinel = true;
            }
            else
                c.out.readyHit = true;
        }
        else if (g && g.n > 0 && grantFits(g.only, row)) {
            g.n -= 1;
            if (!g.n)
                delete st.turn.used.grant;
            c.out.granted = g.by;
            gUsed = g;
        }
        else if (row.kind === 'act' && (row.cost !== 'action' || fromAgain)) {
        }
        else if (c.fight && !ray) {
            const t = st.turn;
            if (row.kind === 'spell')
                c.spend('action');
            else if (row.kind === 'creature' && row.cost === 'bonus')
                c.spend('bonus');
            else if (row.hand === 'off' || swapOff) {
                if (t.me && !((_y = t.used) === null || _y === void 0 ? void 0 : _y.twf)) {
                    const m = sh.attacks.find((a) => a.twfMain);
                    c.no('twf-first', `Второй рукой бьют бонусным действием после атаки основной рукой. Сначала атакуйте${m ? ` «${m.n}»` : ' оружием основной руки'}`, { go: 'attack' });
                }
                const quick = t.me && quickOff(t.used, row);
                if (((_z = t.used) === null || _z === void 0 ? void 0 : _z.off) && !row.twfMore)
                    c.no('once', 'Второй удар двумя оружиями — один за ход, и он уже был', { go: 'attack' });
                if (quick)
                    c.out.quick = true;
                else
                    c.spend('bonus');
                if (t.me && (quick || (!row.twfMore && sh.attacks.some((a) => a.mastery === 'nick'))))
                    st.turn.used = { ...(st.turn.used || {}), off: true };
                if (swapOff && row.dry !== undefined)
                    st.turn.used = { ...(st.turn.used || {}), dry: row.uid };
            }
            else if (!t.me)
                c.spend('reaction');
            else {
                if ((((_0 = t.used) === null || _0 === void 0 ? void 0 : _0.atk) || 0) > 0 && (!t.used.per || t.used.per === row.uid)) {
                    if (row.one && (t.used.one || []).includes(row.uid))
                        c.no('loading', `«${row.n}» ${row.one === 'net' ? 'бросают один раз за действие' : 'стреляет один раз за действие: его надо перезарядить'}. Оставшуюся атаку сделайте другим оружием`, { go: 'attack' });
                    t.used.atk--;
                }
                else {
                    c.spend('action');
                    const per = form ? Math.max(multiCount(c, form), sh.attacksPerAction) : (_1 = row.per) !== null && _1 !== void 0 ? _1 : sh.attacksPerAction;
                    st.turn.used.atk = per - 1;
                    if (!form && row.per)
                        st.turn.used.per = row.uid;
                    else
                        delete st.turn.used.per;
                    delete st.turn.used.one;
                }
                if (row.one)
                    st.turn.used.one = [...(st.turn.used.one || []), row.uid];
                if (row.moreAtk && !(st.turn.used.more || []).includes(row.with)) {
                    st.turn.used.atk = (st.turn.used.atk || 0) + row.moreAtk;
                    st.turn.used.more = [...(st.turn.used.more || []), row.with];
                    c.out.moreAtk = row.moreAtk;
                }
                if (row.twfMain) {
                    st.turn.used.twf = true;
                    if (row.mastery === 'nick')
                        st.turn.used.quick = true;
                }
                byAttack = true;
            }
        }
        if (c.fight && st.turn.me) {
            const u = (st.turn.used = st.turn.used || {});
            if (!(u.hitWith || []).includes(row.with))
                u.hitWith = [...(u.hitWith || []), row.with];
            if (gUsed)
                u.hitBy = gUsed.by;
            else
                delete u.hitBy;
            if (inAttack(u, gUsed, (_2 = c.rules.acts.get(gUsed === null || gUsed === void 0 ? void 0 : gUsed.by)) === null || _2 === void 0 ? void 0 : _2.a, byAttack)) {
                u.hitIn = 'attack';
                const k = `${row.uid || row.with}${cmd.throw ? '/throw' : ''}`;
                if (!(u.atkWith || []).includes(k))
                    u.atkWith = [...(u.atkWith || []), k];
            }
            else
                delete u.hitIn;
        }
        if (row.kind === 'creature' && row.recharge)
            bodyRecharge(c, row);
        const adv = [(_3 = cmd.adv) !== null && _3 !== void 0 ? _3 : 0];
        if (cmd.insp)
            adv.push(inspAdv(c));
        const advBy = [...(cmd.adv ? [{ d: cmd.adv, n: 'слово мастера' }] : []), ...(cmd.insp ? [{ d: adv[adv.length - 1], n: 'вдохновение' }] : [])];
        if (gUsed) {
            const gn = ((_5 = (_4 = c.rules.acts.get(gUsed.by)) === null || _4 === void 0 ? void 0 : _4.a) === null || _5 === void 0 ? void 0 : _5.n) || gUsed.by;
            if (gUsed.adv) {
                adv.push(1);
                advBy.push({ d: 1, n: gn });
            }
            if (gUsed.dmg)
                st.turn.used.gdmg = { with: row.uid || row.with, by: gUsed.by, ...gUsed.dmg };
            if (gUsed.noMod && row.dry !== undefined)
                st.turn.used.dry = row.uid;
        }
        let used = [];
        let q = row;
        if (foeRec) {
            const f = foeSides(c, row, foeRec.id);
            adv.push(...f.adv);
            advBy.push(...f.advBy);
            q = f.q;
            used = f.used;
        }
        if (cmd.power) {
            if (!row.power)
                c.no('no-power', powerWhy(c, row));
            q = { ...q, hit: q.hit - 5 };
        }
        const e = c.d20({ kind: 'attack', attack: q }, { adv, advBy, of: row.with, tags: cmd.tags, yes: cmd.yes, add: cmd.power ? [{ n: 'мощный удар: −5 к попаданию ради +10 к урону', v: -5 }] : undefined });
        if (raySlot)
            e.slot = raySlot;
        if (rayVia)
            e.via = rayVia;
        if (ray)
            e.ray = c.out.ray;
        if (gUsed && ((_7 = (_6 = c.rules.acts.get(gUsed.by)) === null || _6 === void 0 ? void 0 : _6.a) === null || _7 === void 0 ? void 0 : _7.hitOne))
            e.one = [gUsed.by];
        if (row.kind === 'spell' && (rayCls !== null && rayCls !== void 0 ? rayCls : cmd.cls))
            e.cls = rayCls !== null && rayCls !== void 0 ? rayCls : cmd.cls;
        for (const a of used)
            if ((st.act || []).includes(a))
                endAct(c, a);
        rageSaw(c, { atk: row.uid || row.with });
        const byAdv = e.adv > 0 ? (_8 = row.hows) === null || _8 === void 0 ? void 0 : _8.find((h) => h.adv) : null;
        const hits = (row.hows || []).filter((h) => !h.adv).map((h) => ({ id: h.id, n: h.n }));
        c.out.attack = { roll: e.id, total: e.total, crit: !!e.crit, fumble: !!e.fumble, ...(cmd.power ? { power: true } : {}), ...(row.charge ? { charge: row.charge.feet } : {}), ...(hits.length ? { hits } : {}), ...(byAdv ? { how: byAdv.id } : {}) };
        delete st.ride;
        const ride = (_9 = (st.act || []).find((x) => { var _b; return ((_b = x.opts) === null || _b === void 0 ? void 0 : _b.ride) && !x.opts.shot; })) === null || _9 === void 0 ? void 0 : _9.opts.ride;
        if (ride && fitIf(ride.if, rowCtx(row)).ok)
            st.ride = { with: row.uid || row.with, ...ride };
        endOn(c, 'attack');
        if (row.kind === 'weapon' && row.hand === 'both' && !cmd.throw)
            endOn(c, 'attack-two-hands');
        if (cmd.throw && row.kind === 'weapon' && !row.returns) {
            itemAway(c, row.uid);
            st.thrown = c.out.away;
        }
        return;
    }
    if ((cmd.throw || row.away) && row.throw)
        row = throwRow(row);
    if (row.kind === 'weapon' && (cmd.dry || (c.fight && ((_10 = st.turn.used) === null || _10 === void 0 ? void 0 : _10.dry) === row.uid)))
        row = dryRow(row);
    if (mode === 'miss') {
        const last = [...(c.h.log || [])].reverse().find((x) => x.kind === 'attack' && x.of === row.with);
        if (last === null || last === void 0 ? void 0 : last.back)
            dieBack(c, last);
        const own = row.kind === 'spell' ? missDmg(c, row, cmd) : null;
        afterHit(c, row, false, (own === null || own === void 0 ? void 0 : own.ids) || [], cmd.add, foeId, 'miss', own === null || own === void 0 ? void 0 : own.parts);
        missEnd(c, row.with);
        return;
    }
    if (cmd.rays !== undefined) {
        if (row.kind !== 'spell' || mode !== 'dmg')
            c.no('bad', 'Урон по лучам бросают только у заклинания с лучами: откройте заклинание и бросьте урон там');
        if (!Array.isArray(cmd.rays) || !cmd.rays.length || cmd.rays.some((x) => typeof x !== 'boolean'))
            c.no('bad', 'Отметьте, какие лучи попали и какие из них критические');
        if (cmd.foes !== undefined && (!Array.isArray(cmd.foes) || cmd.foes.length !== cmd.rays.length))
            c.no('bad', 'Скажите про каждый луч, в кого он летит');
        const from = (_11 = cmd.from) !== null && _11 !== void 0 ? _11 : 0;
        if (!Number.isInteger(from) || from < 0)
            c.no('bad', 'Выберите луч, с которого бросать урон');
        const wasMax = maxDmgOn(c);
        const all = { dmg: ([]), adds: ([]), by: ({}), total: 0 };
        const each = [];
        cmd.rays.forEach((cr, i) => {
            for (const k of ['dmg', 'adds', 'sum', 'plus', 'apart', 'chaos', 'leap', 'empowered'])
                delete c.out[k];
            const ri = from + i;
            (c).keepMax = i < cmd.rays.length - 1;
            (c).rayIdx = ri;
            try {
                const meta = (cmd.meta || []).filter((m) => (ri ? m === 'transmuted' : m !== 'empowered'));
                attack(c, { ...cmd, rays: undefined, foes: undefined, from: undefined, foe: cmd.foes ? cmd.foes[i] : cmd.foe, mode: cr ? 'crit' : 'dmg', add: ri ? undefined : cmd.add, meta: (meta === null || meta === void 0 ? void 0 : meta.length) ? meta : undefined });
            }
            finally {
                (c).keepMax = false;
                (c).rayIdx = 0;
            }
            const sum = c.out.sum || { total: 0, by: {} };
            each.push({ crit: cr, total: sum.total, by: sum.by, rolls: c.out.dmg || [] });
            all.dmg.push(...(c.out.dmg || []));
            all.adds.push(...(c.out.adds || []));
            all.total += sum.total;
            for (const [t, v] of Object.entries(sum.by))
                all.by[t] = (all.by[t] || 0) + Number(v);
        });
        c.out.dmg = all.dmg;
        if (all.adds.length)
            c.out.adds = all.adds;
        else
            delete c.out.adds;
        c.out.sum = { total: all.total, by: all.by };
        c.out.rays = each;
        if ((cmd.meta || []).includes('empowered'))
            empowerShot(c, cmd, row, wasMax);
        return;
    }
    let crit = mode === 'crit';
    if (!crit && mode === 'dmg' && foeRec) {
        const auto = autoCrit(c, row, foeRec.id);
        if (auto) {
            crit = true;
            c.out.autoCrit = auto;
        }
    }
    if (row.kind === 'spell') {
        hitBack(c, row.with);
        const rec = c.rules.spells.get(row.with);
        const shot = row === sh.shot;
        const entry = shot ? { id: row.with, ...row.own } : sh.spells.find((s) => s.id === row.with && s.cls === row.cls) || sh.spells.find((s) => s.id === row.with);
        const slot = (_12 = cmd.slot) !== null && _12 !== void 0 ? _12 : (shot ? row.slot : castSlot(c, rec));
        const max = maxDmgOn(c);
        const more = [];
        const ri = (c).rayIdx || 0;
        const meta = cmd.meta || [];
        if (meta.some((m) => m !== 'empowered' && m !== 'transmuted') || new Set(meta).size !== meta.length)
            c.no('meta-dmg', 'При броске урона можно добавить только Усиленное и Преобразованное заклинание');
        const metaRaw = (id) => {
            var _b;
            const view = sh.acts.find((a) => a.id === `mm-${id}`);
            const raw = view && ((_b = c.rules.acts.get(view.id)) === null || _b === void 0 ? void 0 : _b.a);
            if (!raw)
                c.no('none', 'Такого варианта метамагии у героя нет');
            return { view, raw };
        };
        let swap = ((_13 = st.hue) === null || _13 === void 0 ? void 0 : _13.spell) === rec.id ? { from: st.hue.from, to: st.hue.to } : null;
        if (meta.includes('transmuted')) {
            const { view, raw } = metaRaw('transmuted');
            if (raw.if && !castFits(c, raw.if, rec, spellHas(rec), rec.time, slot, entry))
                c.no('meta-if', `«${raw.n || ((_14 = view.src) === null || _14 === void 0 ? void 0 : _14.n)}» к этому заклинанию не подходит`);
            swap = transmuteOf(c, rec, (raw.alter || []).find((a) => a.k === 'dmg.type').v, cmd.to, { type: cmd.type });
            if (!ri) {
                pay(c, raw.pay, { owner: { cls: (_15 = view.src) === null || _15 === void 0 ? void 0 : _15.cls }, opts: { slot }, name: raw.id });
                c.emit('use', { act: raw.id });
            }
            else {
                const prev = [...(c.h.log || [])].reverse().find((x) => x.kind === 'dmg' && x.of === rec.id);
                if (((_16 = prev === null || prev === void 0 ? void 0 : prev.tags) === null || _16 === void 0 ? void 0 : _16[0]) !== swap.to)
                    c.no('meta-paid', 'Преобразованное заклинание платится с первым лучом: бросьте урон первого луча с ним');
            }
            c.out.swap = swap;
        }
        const ids = (rec.dmg || []).map((_d, k) => spellDamage(c, rec, entry, slot, { type: cmd.type, ...(swap ? { swap } : {}) }, ri, k, crit, max, more).id);
        ids.push(...more);
        if (rec.drain)
            drain(c, rec, ids);
        if (max && !((c).keepMax))
            endOn(c, 'cast-dmg');
        afterHit(c, row, crit, ids, cmd.add, foeId, 'my-hit', { apart: ids.filter((_, k) => { var _b, _c; return (_c = (_b = rec.dmg) === null || _b === void 0 ? void 0 : _b[k]) === null || _c === void 0 ? void 0 : _c.apart; }) });
        if (meta.includes('empowered'))
            empowerShot(c, cmd, row, max);
        return;
    }
    if (row.kind === 'creature') {
        strikeDmg(c, row, cmd, crit, foeId);
        return;
    }
    const t = Array.isArray(row.t) ? row.t[0] : row.t;
    const spellAct = row.kind === 'act' && !!row.spell;
    const ctx = spellAct ? rowCtx(row) : { atk: new Set([row.range, row.kind === 'creature' ? 'weapon' : 'weapon', ...(row.kind === 'unarmed' ? ['unarmed'] : [])]), weapon: new Set(row.props || []), type: [t], ab: row.ab, ...(row.kind === 'act' ? { with: row.with } : {}), ...(row.uid !== undefined ? { uid: row.uid } : {}) };
    const rer = sh.changes.get('dmg.reroll', ctx, sh.hpOk).map((e) => sh.valueOf(e));
    const low = (kind) => Math.max(0, ...sh.changes.get('dmg.die.min', { ...ctx, type: [kind] }, sh.hpOk).map((e) => sh.valueOf(e))) || undefined;
    if (cmd.power && !row.power)
        c.no('no-power', powerWhy(c, row));
    if (cmd.savage) {
        const opp = cmd.opp && row.oppTwice;
        if (!row.savage && !opp)
            c.no('no-savage', 'Перебросить урон можно только рукопашной атакой оружием, если есть черта «Дикий атакующий»');
        if (c.fight && !opp) {
            const u = (st.turn.used = st.turn.used || {});
            if (u.savage)
                c.no('once', '«Дикий атакующий» уже был в этот ход. Бросьте урон без переброса');
            u.savage = true;
        }
    }
    const dAb = (_17 = row.abBy) !== null && _17 !== void 0 ? _17 : row.ab;
    const abDmg = !spellAct && dAb && sh.mod[dAb] !== undefined ? (row.offNoMod ? Math.min(0, sh.mod[dAb]) : sh.mod[dAb]) : 0;
    const AB_OF = ({ str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' });
    const dNamed = row.kind === 'creature' ? [] : (spellAct ? ['all', row.range, `${row.range}-spell`] : ['all', 'weapon', row.range, `${row.range}-weapon`]).filter(Boolean)
        .flatMap((k) => sh.changes.get(`dmg.${k}`, ctx, sh.hpOk)).filter((x) => typeof x.v !== 'string' || !/d/.test(x.v))
        .map((x) => { var _b; return ({ n: ((_b = x.src) === null || _b === void 0 ? void 0 : _b.n) || 'прибавка к урону', v: sh.valueOf(x) }); }).filter((x) => x.v);
    const dParts = [
        ...(abDmg ? [{ n: `модификатор ${AB_OF[dAb] || dAb}`, v: abDmg }] : []),
        ...dNamed,
        ...(cmd.power ? [{ n: 'мощный удар', v: 10 }] : []),
    ];
    const wo = { kind: 'dmg', of: row.with, tags: t ? [t] : undefined, crit, critDice: crit ? row.critDice || 0 : 0, reroll: rer.length ? Math.max(...rer) : undefined, min: low(t), plus: cmd.power ? 10 : 0, parts: dParts, partsRest: row.kind === 'weapon' && row.n ? `бонус самого оружия «${row.n}»` : undefined };
    const less = (row.extra || []).filter((x) => String(x.d).startsWith('-')).map((x) => ` - ${String(x.d).slice(1)}`).join('');
    const main = less ? `max(1, ${row.dmg}${less})` : row.dmg;
    let e = c.dice(main, wo);
    if (cmd.savage) {
        const e2 = c.dice(main, wo);
        c.out.savage = { rolls: [e.id, e2.id], kept: e2.total > e.total ? e2.id : e.id };
        if (e2.total > e.total)
            e = e2;
    }
    if (cmd.power)
        c.out.power = 10;
    const ids = [e.id];
    for (const x of row.extra || [])
        if (!String(x.d).startsWith('-'))
            ids.push(c.dice(x.d, { kind: 'dmg', of: x.from, tags: x.t ? [x.t] : t ? [t] : undefined, crit, min: low(x.t || t) }).id);
    afterHit(c, row, crit, ids, cmd.add, foeId);
}
function strikeDmg(c, row, cmd, crit, foe) {
    var _b, _c;
    if (cmd.charge && !row.charge)
        c.no('bad', `У удара «${row.n}» нет натиска`);
    const how = cmd.how ? (_b = row.hows) === null || _b === void 0 ? void 0 : _b.find((h) => h.id === cmd.how) : null;
    if (cmd.how && !how)
        c.no('bad', 'Такого попадания у этого удара нет');
    const parts = [...(how ? how.parts : row.parts || []), ...(cmd.charge ? row.charge.dmg || [] : [])];
    const ids = [];
    const late = {};
    parts.forEach((p, i) => {
        const e = c.dice(p.d, { kind: 'dmg', of: row.with, tags: [p.t], crit: crit && !p.late, critDice: crit && !i ? row.critDice || 0 : 0 });
        ids.push(e.id);
        if (p.late)
            late[e.id] = p.late;
    });
    const t = (_c = parts[0]) === null || _c === void 0 ? void 0 : _c.t;
    for (const x of row.extra || [])
        if (!String(x.d).startsWith('-'))
            ids.push(c.dice(x.d, { kind: 'dmg', of: x.from, tags: x.t ? [x.t] : t ? [t] : undefined, crit }).id);
    if (row.say)
        c.out.strike = { n: row.n, ...row.say };
    if (cmd.charge) {
        const { dmg: _d, ...ch } = row.charge;
        c.out.charge = ch;
    }
    afterHit(c, row, crit, ids, cmd.add, foe, 'my-hit', { apart: Object.keys(late), late });
}
function missDmg(c, row, cmd) {
    var _b, _c, _e;
    const rec = c.rules.spells.get(row.with), sh = c.sheet();
    if (!((_b = rec === null || rec === void 0 ? void 0 : rec.dmg) === null || _b === void 0 ? void 0 : _b.some((d) => d.miss)))
        return null;
    const shot = row === sh.shot;
    const entry = shot ? { id: row.with, ...row.own } : sh.spells.find((s) => s.id === row.with && s.cls === row.cls) || sh.spells.find((s) => s.id === row.with);
    const slot = (_c = cmd.slot) !== null && _c !== void 0 ? _c : (shot ? row.slot : castSlot(c, rec));
    const hue = ((_e = c.st.hue) === null || _e === void 0 ? void 0 : _e.spell) === rec.id ? { swap: { from: c.st.hue.from, to: c.st.hue.to } } : {};
    const ids = [], apart = [];
    rec.dmg.forEach((d, k) => {
        if (!d.miss)
            return;
        const id = spellDamage(c, rec, entry, slot, { type: cmd.type, ...hue }, 1, k, false).id;
        ids.push(id);
        if (d.apart)
            apart.push(id);
    });
    return { ids, parts: { apart } };
}
const saysOnly = (raw) => raw.cost === 'auto' && !raw.dmg && !raw.next && !raw.crit;
function blowCast(c, x, row, crit, foe, ev) {
    var _b;
    const rec = c.rules.spells.get(x.spell);
    if (!rec || !onBlow(rec))
        c.no('bad', 'Выберите добавку к попаданию из списка');
    if (![].concat(rec.when).includes((ev)))
        c.no('not-this', `«${rec.n}» — не к промаху`);
    const fit = fitIf(rec.if, { ...rowCtx(row), ...(foe ? foeCtx(c.st, foe) : {}) });
    if (!fit.ok)
        c.no('not-this', `«${rec.n}» к этой атаке не подходит: нужна ${condsText(fit.roll.length ? fit.roll : fit.bad).join(', ')}`);
    const was = c.out.cast;
    c.moment = true;
    try {
        cast(c, { t: 'cast', spell: x.spell, ...(x.slot ? { slot: x.slot } : {}), ...(x.via ? { via: x.via } : {}), ...(x.cls ? { cls: x.cls } : {}), ...(x.opts ? { opts: x.opts } : {}) });
    }
    finally {
        c.moment = false;
    }
    c.out.blow = [...(c.out.blow || []), { spell: x.spell, ...(((_b = c.out.cast) === null || _b === void 0 ? void 0 : _b.slot) ? { slot: c.out.cast.slot } : {}) }];
    if (was)
        c.out.cast = was;
    else
        delete c.out.cast;
}
function afterHit(c, row, crit, ids, add = [], foe, ev = 'my-hit', parts = {}) {
    var _b, _c, _e, _f, _g, _h, _j, _k, _l, _m, _p, _q, _r, _s, _t, _u, _v, _y, _z, _0, _1, _2, _3, _4, _5, _6, _7, _8, _9;
    const blows = add.filter((x) => x === null || x === void 0 ? void 0 : x.spell);
    if (blows.length) {
        add = add.filter((x) => !(x === null || x === void 0 ? void 0 : x.spell));
        for (const x of blows)
            blowCast(c, x, row, crit, foe, ev);
    }
    const sh = c.sheet();
    const ctx = { ...rowCtx(row), ...(foe ? foeCtx(c.st, foe) : {}) };
    const trig = triggersOf({ t: ev, crit }, ctx.atk);
    const own = ids.slice();
    const wt = Array.isArray(row.t) ? row.t[0] : row.t;
    const picked = [];
    if (ev === 'my-hit' && row.mastery === 'cleave' && c.fight)
        c.st.turn.used = { ...(c.st.turn.used || {}), hit: row.uid };
    const maybe = [];
    for (const x of add) {
        const a = typeof x === 'string' ? { act: x } : x;
        if (!a || typeof a.act !== 'string' || (a.opts !== undefined && (typeof a.opts !== 'object' || a.opts === null)))
            c.no('bad', 'Выберите добавку к попаданию из списка');
        if (picked.some((p) => p.act === a.act))
            c.no('combo', 'Одну и ту же добавку дважды к одному попаданию не берут');
        picked.push({ act: a.act, opts: a.opts });
    }
    const at = [...(c.h.log || [])].reverse().find((x) => x.kind === 'attack');
    const before = [...((at === null || at === void 0 ? void 0 : at.one) || []), ...(c.st.ride && c.st.ride.with === (row.uid || row.with) ? [c.st.ride.by] : [])];
    const oneOf = [...before, ...picked.map((x) => x.act)].map((id) => { var _b; return (_b = c.rules.acts.get(id)) === null || _b === void 0 ? void 0 : _b.a; }).filter((x) => x === null || x === void 0 ? void 0 : x.hitOne);
    const pair = oneOf.find((x, i) => oneOf.findIndex((y) => y.hitOne === x.hitOne) < i);
    if (pair)
        c.no('combo', `На одну атаку берут что-то одно: «${(_b = oneOf.find((x) => x.hitOne === pair.hitOne)) === null || _b === void 0 ? void 0 : _b.n}» или «${pair.n}»`);
    for (const view of sh.acts) {
        const raw = (_c = c.rules.acts.get(view.id)) === null || _c === void 0 ? void 0 : _c.a;
        if (!raw || raw.cost !== 'auto' || raw.crit || view.ok === false || !whenFits(raw, trig))
            continue;
        if (picked.some((p) => p.act === view.id))
            continue;
        if (raw.use && ((_e = sh.res[view.id]) === null || _e === void 0 ? void 0 : _e.left) === 0)
            continue;
        const cond = raw.if ? c.subst().any(raw.if) : undefined;
        if (raw.if && typeof cond !== 'string')
            continue;
        const fit = fitIf(cond, ctx);
        if (!fit.ok)
            continue;
        if (((_f = raw.eff) === null || _f === void 0 ? void 0 : _f.foe) && !foe && foesOf(c.st).some((x) => !x.down))
            maybe.push({ act: view.id, rolls: [], said: true });
        else if (!fit.ask.length)
            picked.push({ act: view.id, auto: true });
        else if (saysOnly(raw) && !(fit.ask.includes('target:surprised') && ((_h = (_g = c.st.turn) === null || _g === void 0 ? void 0 : _g.round) !== null && _h !== void 0 ? _h : 1) > 1))
            maybe.push({ act: view.id, rolls: [], said: true, ask: fit.ask, ...(view.save ? { save: view.save } : {}) });
    }
    const adds = [];
    picked.sort((x, y) => { var _b, _c, _e, _f; return Number(!!((_c = (_b = c.rules.acts.get(x.act)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.needs)) - Number(!!((_f = (_e = c.rules.acts.get(y.act)) === null || _e === void 0 ? void 0 : _e.a) === null || _f === void 0 ? void 0 : _f.needs)); });
    const apart = [...(parts.apart || [])];
    if (apart.length)
        ids = ids.filter((id) => !apart.includes(id));
    const others = new Set();
    const halves = new Set();
    const fixed = new Set();
    const late = { ...(parts.late || {}) };
    let swap = false;
    let recolor;
    for (const p of picked) {
        const view = c.sheet().acts.find((a) => a.id === p.act);
        const raw = view && (((_j = c.rules.acts.get(view.id)) === null || _j === void 0 ? void 0 : _j.a) || view);
        if (!raw)
            c.no('none', 'Такого умения у героя нет');
        const name = raw.n || ((_k = view.src) === null || _k === void 0 ? void 0 : _k.n) || raw.id;
        if (!whenFits(raw, trig))
            c.no('not-this', ev === 'miss' ? `«${name}» — не к промаху` : `«${name}» — не к попаданию атакой`);
        const cond = raw.if ? c.subst().any(raw.if) : undefined;
        const fit = fitIf(typeof cond === 'string' ? cond : undefined, ctx);
        if (!fit.ok) {
            const nameOf = (id) => { var _b, _c, _e; return ((_b = c.rules.spells.get(id)) === null || _b === void 0 ? void 0 : _b.n) || ((_e = (_c = c.rules.acts.get(id)) === null || _c === void 0 ? void 0 : _c.a) === null || _e === void 0 ? void 0 : _e.n) || id; };
            const item = fit.bad.filter((x) => x.startsWith('item:'));
            const why = item.length ? `нужно бить ${condsText(item).join(', ')}` : fit.roll.length ? `нужна ${condsText(fit.roll).join(', ')}` : condsText(fit.bad, nameOf).join(', ');
            c.no('not-this', `«${name}» к этой атаке не подходит: ${why}`);
        }
        const nat = raw.face !== undefined && ev === 'my-hit' ? hitNat(c.h.log || [], row, crit) : undefined;
        if (nat !== undefined && nat < raw.face)
            c.no('not-this', `«${name}»: только когда на к20 атаки ${faceWords(raw.face)}, а выпало ${nat}`);
        if (raw.needs && !picked.some((x) => x.act === raw.needs)) {
            const what = ((_m = (_l = c.rules.acts.get(raw.needs)) === null || _l === void 0 ? void 0 : _l.a) === null || _m === void 0 ? void 0 : _m.n) || ((_p = c.sheet().acts.find((x) => x.id === raw.needs)) === null || _p === void 0 ? void 0 : _p.n) || raw.needs;
            c.no('need-with', `«${name}» срабатывает вместе с «${what}». Отметьте и её`, { go: 'again' });
        }
        c.hit = { crit, t: wt, die: dieOf(row), ...(row.mod !== undefined ? { mod: row.mod, ab: (_q = row.abBy) !== null && _q !== void 0 ? _q : row.ab } : {}), ...(row.uid ? { uid: row.uid } : {}), ...(foe ? { foe } : {}) };
        const opts = foe && ((_r = raw.eff) === null || _r === void 0 ? void 0 : _r.foe) && ((_s = p.opts) === null || _s === void 0 ? void 0 : _s.foe) === undefined ? { ...(p.opts || {}), foe } : p.opts;
        try {
            use(c, { t: 'use', act: p.act, opts });
        }
        finally {
            c.hit = null;
        }
        const u = c.out.use;
        delete c.out.use;
        const spent = c.out.spent;
        delete c.out.spent;
        const dmgRolls = u.rolls.filter((id) => { var _b; return ((_b = (c.h.log || []).find((e) => e.id === id)) === null || _b === void 0 ? void 0 : _b.kind) === 'dmg'; });
        const bySave = raw.save && !raw.save.full && !raw.area && !(raw.dmg || []).some((d) => d.apart === 'other');
        dmgRolls.forEach((id, i) => {
            var _b, _c, _e;
            const part = (raw.dmg || [])[i] || {};
            if (bySave)
                late[id] = raw.save.half ? 'half' : 'none';
            if (part.apart) {
                const both = part.both !== undefined && ((_e = sh.levels[(_c = (_b = view.src) === null || _b === void 0 ? void 0 : _b.cls) !== null && _c !== void 0 ? _c : '']) !== null && _e !== void 0 ? _e : 0) >= part.both;
                if (both) {
                    ids.push(id);
                    c.out.both = [...(c.out.both || []), id];
                }
                else
                    apart.push(id);
                if (part.apart === 'other')
                    others.add(id);
            }
            else if (late[id])
                apart.push(id);
            else {
                ids.push(id);
                if (part.half)
                    halves.add(id);
            }
        });
        if (raw.swap)
            swap = true;
        if (raw.recolor)
            recolor = raw.recolor;
        if (raw.fixed)
            for (const id of dmgRolls)
                fixed.add(id);
        adds.push({ act: p.act, rolls: u.rolls, ...(u.save ? { save: u.save } : {}), ...(p.auto ? { auto: true } : {}), ...(saysOnly(raw) ? { said: true } : {}), ...(spent ? { spent } : {}) });
    }
    adds.push(...maybe);
    for (const gd of [(_u = (_t = c.st.turn) === null || _t === void 0 ? void 0 : _t.used) === null || _u === void 0 ? void 0 : _u.gdmg, c.st.ride]) {
        if (!gd || gd.with !== (row.uid || row.with))
            continue;
        if (gd === c.st.ride)
            delete c.st.ride;
        else
            delete c.st.turn.used.gdmg;
        if (ev === 'my-hit') {
            const rolls = gd.d.map((d) => {
                const t = d.t === 'weapon' ? wt : d.t;
                return c.dice(d.d, { kind: 'dmg', of: gd.by, tags: t ? [t] : undefined, owner: gd.owner, more: d.t === 'weapon' && /\(die\)/.test(String(d.d)) ? { ...gd.more, die: dieOf(row) } : gd.more, crit: crit || undefined }).id;
            });
            ids.push(...rolls);
            adds.push({ act: gd.by, rolls, auto: true });
        }
    }
    if (swap)
        ids = ids.filter((id) => !own.includes(id));
    const by = {};
    let total = 0;
    for (const id of ids) {
        const e = (c.h.log || []).find((x) => x.id === id);
        if (!e)
            continue;
        const t = (_z = (_y = (_v = e.tags) === null || _v === void 0 ? void 0 : _v[0]) !== null && _y !== void 0 ? _y : wt) !== null && _z !== void 0 ? _z : 'none';
        const n = halves.has(id) ? Math.floor(e.total / 2) : e.total;
        if (!n && !(t in by) && !((_0 = e.dice) === null || _0 === void 0 ? void 0 : _0.length) && !e.mod)
            continue;
        by[t] = (by[t] || 0) + n;
        total += n;
    }
    if (foe && (ev === 'my-hit' || ids.some((id) => !fixed.has(id)))) {
        const keys = ['dmg.all', `dmg.${ctx.spell ? 'spell' : 'weapon'}`, ...(row.range ? [`dmg.${row.range}`, `dmg.${row.range}-${ctx.spell ? 'spell' : 'weapon'}`] : [])];
        const plus = [];
        for (const h of foeMods(sh, keys, ctx)) {
            const n = sh.valueOf(h);
            if (!n)
                continue;
            by[wt !== null && wt !== void 0 ? wt : 'none'] = (by[wt !== null && wt !== void 0 ? wt : 'none'] || 0) + n;
            total += n;
            plus.push({ from: h.src.id, n });
        }
        if (plus.length)
            c.out.plus = plus;
    }
    const hitRec = row.kind === 'spell' && ev === 'my-hit' ? c.rules.spells.get(row.with) : undefined;
    if (((_1 = hitRec === null || hitRec === void 0 ? void 0 : hitRec.eff) === null || _1 === void 0 ? void 0 : _1.hit) && foe && foe !== OTHER)
        addAct(c, { id: hitRec.id, src: 'spell', left: hitRec.eff.dur, opts: { foe } });
    const seen = [...ids, ...apart.filter((id) => late[id])];
    c.out.dmg = seen;
    sayDmg(c, seen, ctx, { own: wt, foe: foe && foe !== OTHER });
    if (adds.length)
        c.out.adds = adds;
    if (recolor) {
        for (const k of Object.keys(by))
            delete by[k];
        by[recolor] = total;
    }
    c.out.sum = { total, by };
    const twice = total > 0 && adds.find((x) => { var _b, _c; return (_c = (_b = c.rules.acts.get(x.act)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.double; });
    if (twice)
        c.out.double = { act: twice.act, by: { ...by }, ...(foe && foe !== OTHER ? { foe } : {}) };
    if (halves.size)
        c.out.half = [...halves];
    if (apart.length) {
        const aby = {};
        let atotal = 0;
        for (const id of apart) {
            const e = (c.h.log || []).find((x) => x.id === id);
            if (!e)
                continue;
            const t = (_3 = (_2 = e.tags) === null || _2 === void 0 ? void 0 : _2[0]) !== null && _3 !== void 0 ? _3 : 'none';
            aby[t] = (aby[t] || 0) + e.total;
            atotal += e.total;
        }
        c.out.apart = { rolls: apart, total: atotal, by: aby, ...(Object.keys(late).length ? { late } : {}) };
    }
    const near = apart.filter((id) => !others.has(id));
    if (foe && foe !== OTHER && (total > 0 || near.length)) {
        const all = { ...by };
        for (const id of near) {
            const e = (c.h.log || []).find((x) => x.id === id);
            if (e)
                all[(_5 = (_4 = e.tags) === null || _4 === void 0 ? void 0 : _4[0]) !== null && _5 !== void 0 ? _5 : 'none'] = (all[(_7 = (_6 = e.tags) === null || _6 === void 0 ? void 0 : _6[0]) !== null && _7 !== void 0 ? _7 : 'none'] || 0) + e.total;
        }
        const mine = new Set([...ids, ...near]);
        const through = throughOf(sh, (c.h.log || []).filter((x) => mine.has(x.id)), ctx, wt);
        const curse = (c.st.act || []).filter((a) => { var _b, _c, _e; return markedBy(a).includes(foe) && ((_e = (_c = (_b = actRec(c.rules, a)) === null || _b === void 0 ? void 0 : _b.eff) === null || _c === void 0 ? void 0 : _c.foe) === null || _e === void 0 ? void 0 : _e.vul); });
        const how = { through, ...(curse.length ? { vul: true } : {}) };
        hurtFoe(c, foe, all, how);
        for (const x of curse)
            c.out.say = [...(c.out.say || []), { n: ((_9 = (_8 = c.rules.acts.get(x.id)) === null || _8 === void 0 ? void 0 : _8.a) === null || _9 === void 0 ? void 0 : _9.n) || x.id, v: `цель уязвима к этому удару, урон вдвое. Назовите ${2 * Object.values(all).reduce((m, v) => m + Number(v), 0)}` }];
        const thru = Object.keys(through);
        markTo(c, [...ids, ...near], [{ id: foe, ...(thru.length ? { thru } : {}), ...(curse.length ? { vul: true } : {}) }]);
        for (const a of curse)
            endAct(c, a);
    }
}
function autoCrit(c, row, foe) {
    var _b;
    const sh = c.sheet();
    const ctx = { ...rowCtx(row), ...foeCtx(c.st, foe) };
    const trig = triggersOf({ t: 'my-hit' }, ctx.atk);
    for (const view of sh.acts) {
        const raw = (_b = c.rules.acts.get(view.id)) === null || _b === void 0 ? void 0 : _b.a;
        if (!(raw === null || raw === void 0 ? void 0 : raw.crit) || view.ok === false || !whenFits(raw, trig))
            continue;
        const cond = raw.if ? c.subst().any(raw.if) : undefined;
        const fit = fitIf(typeof cond === 'string' ? cond : undefined, ctx);
        if (fit.ok && !fit.ask.length)
            return raw.id;
    }
    return undefined;
}
export function dieBack(c, e) {
    var _b;
    for (const x of e.back || []) {
        const left = (((_b = c.st.res) === null || _b === void 0 ? void 0 : _b[x.res]) || 0) - x.n;
        c.st.res = { ...(c.st.res || {}), [x.res]: left };
        if (left <= 0)
            delete c.st.res[x.res];
        c.emit('res.gain', { res: x.res, n: x.n });
        c.out.back = { act: x.by, res: x.res, n: x.n };
    }
    delete e.back;
    c.dirty();
}
export function dieBackCmd(c, cmd) {
    const e = (c.h.log || []).find((x) => x.id === cmd.roll);
    if (!(e === null || e === void 0 ? void 0 : e.back))
        c.no('none', 'К этому броску нет кости, которую можно вернуть');
    dieBack(c, e);
    c.h.log = [...c.h.log];
    c.out.roll = e.id;
}
function dieOf(row) {
    var _b;
    const m = /d(\d+)/.exec(String((_b = row === null || row === void 0 ? void 0 : row.dmg) !== null && _b !== void 0 ? _b : ''));
    return m ? Number(m[1]) : undefined;
}
export function grantOk(only, a) {
    if (only === 'thrown')
        return a.kind === 'weapon' && ((a.range === 'ranged' && (a.props || []).includes('thrown')) || (!!a.throw && !a.throw.impro));
    return grantFits(only, a);
}
export function grantFits(only, row) {
    if (only === 'unarmed')
        return row.kind === 'unarmed';
    if (only.startsWith('uid:'))
        return row.uid === only.slice(4) && !row.thrown;
    if (only === 'same')
        return row.kind === 'weapon';
    if (only === 'monk')
        return row.kind === 'unarmed' || (row.kind === 'weapon' && !!row.monk);
    if (only.startsWith('with:'))
        return row.kind === 'weapon' && !row.thrown && only.slice(5).split('|').some((x) => x === row.with || x === row.base);
    const own = row.kind === 'act' && !row.spell && row.cost === 'action';
    if (only === 'weapon')
        return row.kind === 'weapon' || row.kind === 'unarmed' || own;
    if (only === 'weapon-prof')
        return row.kind === 'weapon' && !!row.prof;
    if (only === 'melee-held')
        return row.kind === 'weapon' && row.range === 'melee';
    if (only === 'melee' || only === 'melee-weapon')
        return row.range === 'melee' && (row.kind === 'weapon' || row.kind === 'unarmed' || own);
    if (only === 'ranged-weapon')
        return row.range === 'ranged' && row.kind === 'weapon';
    if (only === 'thrown')
        return row.kind === 'weapon' && row.range === 'ranged' && (!!row.thrown || (row.props || []).includes('thrown'));
    return false;
}
function swapped(st, id) {
    var _b;
    const u = st.turn.used;
    u.swap = { ...(u.swap || {}), [id]: (((_b = u.swap) === null || _b === void 0 ? void 0 : _b[id]) || 0) + 1 };
}
function powerWhy(c, row) {
    const srcs = (c.sheet().changes.byKey.get('power.attack') || []).map((e) => { var _b; return (_b = e.src) === null || _b === void 0 ? void 0 : _b.id; });
    if (srcs.includes('great-weapon-master') && row.range === 'melee')
        return '−5/+10 — только рукопашной атакой тяжёлым оружием, которым владеете. Возьмите в руки тяжёлое оружие';
    if (srcs.includes('sharpshooter') && row.range === 'ranged')
        return '−5/+10 — только дальнобойным оружием, которым владеете';
    return '−5/+10 дают черты «Мастер большого оружия» (тяжёлое рукопашное) и «Меткий стрелок» (дальнобойное оружие)';
}
function multiCount(c, form) {
    const sizes = (form.multis || []).map((list) => list.reduce((n, m) => {
        try {
            return n + (typeof m.n === 'number' ? m.n : c.num(m.n));
        }
        catch (_b) {
            return n + 1;
        }
    }, 0));
    return Math.max(1, ...sizes);
}
function bodyRecharge(c, row) {
    const st = c.st;
    const { at, ready, of } = row.recharge;
    const id = of !== null && of !== void 0 ? of : row.with;
    const u = c.fight && st.turn.me ? (st.turn.used = st.turn.used || {}) : null;
    if (of && (u === null || u === void 0 ? void 0 : u.rcMulti) === of)
        return;
    if (!ready)
        c.no('recharge', `«${row.n}» перезаряжается: к6 в начале вашего хода, на ${at}–6 снова готово`);
    st.form.rc = [...(st.form.rc || []), id];
    if (of && u)
        u.rcMulti = of;
}
export function foeSides(c, row, foe) {
    var _b, _c, _e;
    const { st } = c;
    const sh = c.sheet();
    const adv = [];
    const advBy = [];
    let q = row;
    const fctx = { ...rowCtx(row), ...foeCtx(st, foe) };
    const range = row.range;
    const advKeys = ['adv.d20', 'adv.attack', ...(range ? [`adv.attack-${range}`] : [])];
    const disKeys = advKeys.map((k) => k.replace('adv.', 'dis.'));
    const fAdv = foeMods(sh, advKeys, fctx);
    const fDis = foeMods(sh, disKeys, fctx);
    if (fAdv.length)
        adv.push(1);
    if (fDis.length)
        adv.push(-1);
    for (const x of fAdv)
        advBy.push({ d: 1, n: `${((_b = x.src) === null || _b === void 0 ? void 0 : _b.n) || 'отметка'} на цели` });
    for (const x of fDis)
        advBy.push({ d: -1, n: `${((_c = x.src) === null || _c === void 0 ? void 0 : _c.n) || 'отметка'} на цели` });
    const crit = foeMods(sh, ['crit.range'], fctx).map((x) => sh.valueOf(x));
    if (crit.length)
        q = { ...row, crit: Math.min((_e = row.crit) !== null && _e !== void 0 ? _e : 20, ...crit) };
    const fa = foeAdv(st, foe, row, c.rules, sh);
    adv.push(...fa.adv);
    if (fa.why.length)
        c.out.foeAdv = fa.why;
    fa.adv.forEach((d, i) => advBy.push({ d, n: (fa.why[i] || 'состояние цели').replace(/: (преимущество|помеха)$/, '') }));
    if (fa.critNear)
        c.out.critNear = true;
    return { adv, advBy, q, used: fa.used || [] };
}
export function advFrom(c, cmd) {
    var _b;
    const adv = [(_b = cmd === null || cmd === void 0 ? void 0 : cmd.adv) !== null && _b !== void 0 ? _b : 0];
    if (cmd === null || cmd === void 0 ? void 0 : cmd.insp)
        adv.push(inspAdv(c));
    const advBy = [...((cmd === null || cmd === void 0 ? void 0 : cmd.adv) ? [{ d: cmd.adv, n: 'слово мастера' }] : []), ...((cmd === null || cmd === void 0 ? void 0 : cmd.insp) && adv[1] ? [{ d: adv[1], n: 'вдохновение' }] : [])];
    return { adv, advBy };
}
export function inspAdv(c) {
    var _b, _c;
    const st = c.st;
    if (inspReroll(c.h, c.rules))
        c.no('insp-reroll', ((_c = (_b = c.h.house) === null || _b === void 0 ? void 0 : _b.rules) === null || _c === void 0 ? void 0 : _c.insp_any) ? 'У мастера вдохновение — переброс: бросьте, потом перебросьте любой кубик' : 'Вдохновение — переброс: бросьте, потом перебросьте любой кубик', { go: 'reroll' });
    if (!(st.insp > 0))
        c.no('no-insp', 'Вдохновения нет. Его даёт мастер');
    st.insp--;
    c.emit('insp', { n: st.insp });
    return 1;
}
const ROLL_FIX_HOOKS = new Set(['reroll-fail', 'lucky', 'add-to-roll', 'roll-pass', 'roll-twenty']);
export function anyRollOk(raw) {
    var _b;
    return !!(raw === null || raw === void 0 ? void 0 : raw.anyRoll) || ([]).concat((_b = raw === null || raw === void 0 ? void 0 : raw.when) !== null && _b !== void 0 ? _b : []).flatMap((w) => w.split(',')).includes('other-roll');
}
function ownRollOnly(raw, e, name) {
    if (!(e === null || e === void 0 ? void 0 : e.sum) || anyRollOk(raw))
        return null;
    return `«${name}» — только к своему броску. К броску призванного подходит то, что меняет бросок другого существа`;
}
function onDeathRoll(c, raw, opts) {
    if (!ROLL_FIX_HOOKS.has(raw.hook))
        return false;
    const log = c.h.log || [];
    const last = log[log.length - 1];
    if (!last || last.kind !== 'death')
        return false;
    return c.viaReroll ? true : opts.roll === last.id;
}
const REROLL_KINDS = ({
    'fail-save': ['save', 'conc', 'death'], save: ['save', 'conc', 'death'], 'fail-check': ['check', 'skill', 'init'], check: ['check', 'skill', 'init'],
    'check-or-save': ['check', 'skill', 'init', 'save', 'conc', 'death'], miss: ['attack'], attack: ['attack'], 'spell-miss': ['attack'],
});
export function rerollFits(c, id, e) {
    var _b, _c, _e, _f, _g;
    const raw = (_c = (_b = c.rules.acts.get(id)) === null || _b === void 0 ? void 0 : _b.a) !== null && _c !== void 0 ? _c : c.rules.spells.get(id);
    if (!raw)
        return null;
    const whens = ([]).concat((_e = raw.when) !== null && _e !== void 0 ? _e : []).flatMap((w) => w.split(','));
    const name = raw.n || ((_g = (_f = c.sheet().acts.find((x) => x.id === id)) === null || _f === void 0 ? void 0 : _f.src) === null || _g === void 0 ? void 0 : _g.n) || id;
    if (!whens.length)
        return null;
    const own = ownRollOnly(raw, e, name);
    if (own)
        return own;
    if (!whens.some((w) => (REROLL_KINDS[w] || [e.kind]).includes(e.kind)))
        return `«${name}» к такому броску не подходит`;
    if (raw.to !== undefined && !(e.nat < raw.to))
        return `«${name}» — когда на к20 выпало меньше ${raw.to}`;
    if (raw.kinds && !kindFits(raw.kinds, e))
        return `«${name}» — только к проверке: ${raw.kinds.map((k) => { var _b; return ((_b = (D.SKILLS)[k]) === null || _b === void 0 ? void 0 : _b.n) || k; }).join(', ')}`;
    if (whens.includes('spell-miss') && !whens.includes('miss') && !c.rules.spells.has(e.of))
        return `«${name}» — только к броску атаки заклинанием`;
    return null;
}
export function use(c, cmd, redo = false) {
    var _b, _c, _e, _f, _g, _h, _j, _k, _l, _m, _p, _q, _r, _s, _t, _u, _v, _y, _z, _0, _1, _2, _3, _4, _5, _6, _7, _8, _9, _10, _11, _12, _13, _14, _15, _16, _17, _18, _19, _20, _21, _22, _23, _24, _25, _26, _27, _28, _29, _30, _31, _32, _33, _34, _35, _36, _37, _38, _39, _40, _41, _42, _43, _44, _45, _46, _47, _48, _49, _50, _51, _52, _53, _54, _55, _56, _57, _58, _59, _60, _61, _62, _63, _64, _65, _66, _67, _68, _69, _70, _71, _72, _73, _74, _75, _76, _77, _78, _79, _80, _81, _82, _83, _84, _85, _86, _87, _88, _89, _90, _91, _92, _93, _94, _95, _96, _97, _98, _99, _100, _101, _102, _103, _104, _105, _106, _107, _108, _109, _110, _111, _112, _113, _114, _115, _116, _117, _118, _119, _120, _121, _122, _123, _124, _125, _126, _127, _128, _129, _130, _131, _132, _133;
    if (cmd.mode === 'dmg') {
        blowDmg(c, cmd);
        return;
    }
    const sh = c.sheet();
    const st = c.st;
    let opts = fullOpts(cmd.opts || {});
    const view = sh.acts.find((a) => a.id === cmd.act);
    const basic = view ? null : basicAct(c.rules, cmd.act);
    if (sh.body && !view) {
        const why = basic ? bodyBasic(sh.body, basic.id, c.rules) : (_b = sh.off.find((x) => x.kind === 'act' && x.id === cmd.act)) === null || _b === void 0 ? void 0 : _b.why;
        const g = c.rules.acts.get(cmd.act);
        if (why)
            c.no('form', bodyWords(why, sh.body, (basic === null || basic === void 0 ? void 0 : basic.n) || ((_c = g === null || g === void 0 ? void 0 : g.a) === null || _c === void 0 ? void 0 : _c.n) || ((_f = c.rules.spells.get((_e = g === null || g === void 0 ? void 0 : g.a) === null || _e === void 0 ? void 0 : _e.spell)) === null || _f === void 0 ? void 0 : _f.n) || ((_h = c.rules.items.get((_g = g === null || g === void 0 ? void 0 : g.owner) === null || _g === void 0 ? void 0 : _g.id)) === null || _h === void 0 ? void 0 : _h.n) || cmd.act), { go: BODY_GO });
    }
    if (!view && !basic)
        c.no('none', 'Такого умения у героя нет');
    if (view === null || view === void 0 ? void 0 : view.told)
        c.no('once', `«${view.n}» — один раз, и это уже было`);
    if ((basic === null || basic === void 0 ? void 0 : basic.id) === 'dodge' && rooted(sh) && !sh.cond.includes('incapacitated') && !sh.no.action)
        c.no('speed', 'Скорость 0: Уклонение сейчас ничего не даст. Сначала верните себе скорость', { go: 'cond' });
    if ((view === null || view === void 0 ? void 0 : view.recharge) && !view.recharge.ready)
        c.no('recharge', `«${view.n}» ещё не готово: в начале вашего хода бросается к6, на ${view.recharge.at}–6 оно вернётся. Короткий отдых возвращает его сразу`);
    if ((basic === null || basic === void 0 ? void 0 : basic.id) === 'ready')
        c.no('bad', 'Подготовка: назовите условие и что сделаете, в «Общих действиях» → «Подготовка»');
    if ((basic === null || basic === void 0 ? void 0 : basic.id) === 'opportunity')
        c.no('bad', 'Провоцированная атака — бросок атаки: выберите рукопашную атаку в «Общих действиях» → «Провоцированная атака»');
    let raw = basic || ((_j = c.rules.acts.get(view.id)) === null || _j === void 0 ? void 0 : _j.a) || view;
    if ((_k = raw.dmg) === null || _k === void 0 ? void 0 : _k.some((d) => typeof d.t === 'string' && d.t.startsWith('$')))
        raw = { ...raw, dmg: raw.dmg.map((d) => ({ ...d, t: Array.isArray(d.t) ? d.t : kindsOf(c.subst(), d.t) })) };
    const name = raw.n || ((_l = view === null || view === void 0 ? void 0 : view.src) === null || _l === void 0 ? void 0 : _l.n) || raw.id;
    const owner = { cls: (_m = view === null || view === void 0 ? void 0 : view.src) === null || _m === void 0 ? void 0 : _m.cls, ...((view === null || view === void 0 ? void 0 : view.item) ? { item: view.item } : {}) };
    c.early = c.fight && !st.turn.me && !c.hit && view && !view.from && !view.flow && (raw.cost === 'action' || raw.cost === 'bonus') ? () => c.spend(raw.cost) : null;
    if (raw.id === 'rage' && ((_p = st.turn) === null || _p === void 0 ? void 0 : _p.surp) && st.turn.me && sh.changes.get('surprise.rage').length) {
        delete st.turn.surp;
        delete st.turn.was;
    }
    if (raw.cost === 'auto' && !c.hit)
        c.no('auto', `«${name}» срабатывает само, нажимать не нужно`);
    if (ROLL_FIX_HOOKS.has(raw.hook) && opts.roll !== undefined) {
        const own = ownRollOnly(raw, (c.h.log || []).find((x) => x.id === opts.roll), name);
        if (own)
            c.no('not-this', own);
    }
    const asAtk = !!((c).asAtk);
    if ((view === null || view === void 0 ? void 0 : view.row) && !asAtk)
        c.no('as-attack', `«${name}» — это атака: бросьте к20 в её шторке атаки, урон — после «Попал»`, { go: 'attack' });
    if (view && view.ok === false) {
        const on = new Set((c.st.act || []).map((x) => x.id));
        const first = String(raw.if).split(' & ').map((t) => t.trim()).filter((t) => t.startsWith('act:')).flatMap((t) => t.slice(4).split('|')).find((id) => { var _b, _c, _e; return !on.has(id) && c.rules.acts.get(id) && !((_e = (_c = (_b = c.rules.acts.get(id)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.eff) === null || _e === void 0 ? void 0 : _e.onZero); });
        c.no('if', `«${name}» сейчас не подходит: ${ifText(c, raw.if)}`, { go: /(^|& *)mode:/.test(raw.if) ? 'mode.set' : first ? 'act:' + first : ifGo(c, raw.if) });
    }
    if (([]).concat((_q = raw.when) !== null && _q !== void 0 ? _q : []).flatMap((w) => w.split(',')).includes('zero') && !((_r = c.st.death) === null || _r === void 0 ? void 0 : _r.dead)) {
    }
    else if (ifDead(raw)) {
        if (!((_s = c.st.death) === null || _s === void 0 ? void 0 : _s.dead))
            c.no('not-this', `«${name}» срабатывает, только когда герой умер. Сейчас он жив`);
    }
    else if (onDeathRoll(c, raw, opts)) {
    }
    else if (raw.id === 'portent-self' && c.st.death && !c.st.death.dead) {
    }
    else
        alive(c);
    const scroll = raw.scroll !== undefined ? scrollPlan(c, raw, view, opts) : null;
    const stored = raw.store ? storePlan(c, raw, view, opts) : null;
    if (raw.turnOnce && c.fight && (((_t = c.st.turn.used) === null || _t === void 0 ? void 0 : _t.once) || []).includes(raw.turnOnce))
        c.no('once', `«${name}» — раз в ход. В этот ход уже было`);
    const pickT = (((_u = raw.eff) === null || _u === void 0 ? void 0 : _u.mods) || []).find((m) => typeof m.k === 'string' && m.k.startsWith('dmg.dice.') && Array.isArray(m.t));
    if (pickT && !(typeof opts.type === 'string' && pickT.t.includes(opts.type)))
        c.no('need', 'Какой вид урона?', { need: { field: 'type', n: 'Вид урона', from: pickT.t } });
    const hook = raw.hook ? HOOK_RUN[raw.hook] : null;
    if (raw.hook && !hook && ([]).concat(raw.when || []).includes('cast'))
        c.no('with-cast', `«${name}» включается на самом заклинании: откройте заклинание и отметьте «${name}» перед тем, как наложить`);
    if (raw.hook && !hook)
        c.no('later', `«${name}» лист пока не считает сам: сыграйте по описанию, а запас поправьте вручную`);
    const dry = raw.use ? !(((_y = (_v = sh.res[raw.id]) === null || _v === void 0 ? void 0 : _v.left) !== null && _y !== void 0 ? _y : 0) > 0)
        : (raw.pay || []).some((p) => typeof p.res === 'string' && !!sh.res[p.res] && !sh.res[p.res].free && sh.res[p.res].left < (typeof p.n === 'number' ? p.n : 1));
    if (raw.payAlt && !opts.alt && dry && altOpen(sh, raw, owner.cls)) {
        c.no('need', `${raw.use ? `Бесплатно «${name}» уже было` : `Запас для «${name}» кончился`}. Можно заплатить: ${payText(c, raw.payAlt)}`, { need: { field: 'alt', n: 'Чем заплатить', from: [true], words: { true: `Заплатить: ${payText(c, raw.payAlt)}` } } });
    }
    const alt = !!opts.alt;
    if (alt) {
        if (!raw.payAlt)
            c.no('no-alt', `У «${name}» нет другой оплаты`);
        const lvl = owner.cls ? (_z = sh.levels[owner.cls]) !== null && _z !== void 0 ? _z : 0 : sh.lvl;
        const at = Math.max(0, ...raw.payAlt.map((p) => { var _b; return (_b = p.at) !== null && _b !== void 0 ? _b : 0; }));
        if (lvl < at)
            c.no('alt-later', `Так платить можно с ${at} уровня`);
    }
    const also = [];
    for (const id of opts.also || []) {
        const v2 = sh.acts.find((a) => a.id === id);
        const r2 = v2 && ((_0 = c.rules.acts.get(id)) === null || _0 === void 0 ? void 0 : _0.a);
        const joint = !!r2 && joinsAt(raw, sh, view) && raw.joins.includes(id);
        if (!r2 || (!joint && (!raw.combo || !r2.combo || r2.cost !== raw.cost || ((_1 = v2.src) === null || _1 === void 0 ? void 0 : _1.id) !== ((_2 = view === null || view === void 0 ? void 0 : view.src) === null || _2 === void 0 ? void 0 : _2.id))))
            c.no('combo', `«${(_3 = r2 === null || r2 === void 0 ? void 0 : r2.n) !== null && _3 !== void 0 ? _3 : id}» вместе с «${name}» одним действием нельзя`);
        if (id === raw.id || also.some((x) => x.raw.id === id))
            c.no('combo', 'Одно и то же дважды не берут');
        also.push({ view: v2, raw: r2 });
    }
    if (raw.less !== undefined && !c.inDmg && !lessAlone(raw, view))
        c.no('in-damage', `«${name}» отмечается в «Меня ранили»: впишите урон и включите его там`, { go: 'hp.damage' });
    momentOk(c, raw, name, opts, sh);
    restedOk(c, raw, name, opts);
    (_4 = hook === null || hook === void 0 ? void 0 : hook.check) === null || _4 === void 0 ? void 0 : _4.call(hook, c, raw, opts, view);
    for (const x of [raw, ...also.map((y) => y.raw)])
        overCheck(c, x);
    if (raw.form && st.form)
        c.no('form', 'Герой уже в облике. Сначала снимите облик', { go: 'form.leave' });
    const body = raw.form ? (_5 = opts.creature) !== null && _5 !== void 0 ? _5 : (((_7 = (_6 = raw.form.from) === null || _6 === void 0 ? void 0 : _6.only) === null || _7 === void 0 ? void 0 : _7.length) === 1 ? raw.form.from.only[0] : undefined) : undefined;
    if (raw.form)
        formPick(c, raw, view, body);
    const sumPlan = raw.summon ? summonPlan(c, raw.summon, opts, owner, { slot: (_8 = opts.slot) !== null && _8 !== void 0 ? _8 : 0 }, raw.id) : null;
    if (byCastSlot(raw) && !Number.isInteger(opts.slot))
        c.no('need', `«${name}»: ячейкой какого круга вы наложили заклинание?`, { need: { field: 'slot', n: 'Круг ячейки', from: range(1, 9) } });
    if (raw.revive)
        reviveCheck(c, raw);
    const pool = (view === null || view === void 0 ? void 0 : view.from) ? (st.act || []).find((a) => a.id === view.from) : null;
    if (pool && !raw.pay && /\(n\)/.test(String((_9 = raw.roll) !== null && _9 !== void 0 ? _9 : ''))) {
        const left = (_11 = (_10 = pool.opts) === null || _10 === void 0 ? void 0 : _10.n) !== null && _11 !== void 0 ? _11 : 0;
        if (!Number.isInteger(opts.n))
            c.no('need', 'Сколько костей щита потратить?', { need: { field: 'n', n: 'Сколько костей', pay: true, from: range(1, left) } });
        if (opts.n < 1 || opts.n > left)
            c.no('bad', `В щите осталось костей: ${left}`);
    }
    const spellsOn = raw.endSpell ? spellsOnMe(c) : [];
    if (raw.endSpell && !spellsOn.length) {
        if (opts.self)
            c.no('none', 'На вас нет заклинания, которое можно снять. Выберите другого');
        opts = { ...opts, self: false };
    }
    const lifted = opts.self && raw.endSpell ? spellPick(c, spellsOn, opts) : undefined;
    const cureKeys = !raw.cure || !(opts.self || ((_12 = raw.tgt) === null || _12 === void 0 ? void 0 : _12.self) === 'only') ? undefined : raw.cureOne ? cureOne(c, raw, opts) : cureWhat(c, raw, opts);
    const foe = ((_13 = raw.eff) === null || _13 === void 0 ? void 0 : _13.foe) || raw.sameFoe ? pickFoe(c, opts.foe) : undefined;
    const stood = !!foe && !!raw.sameFoe && foeSaves(c, raw, foe, opts, (_14 = view === null || view === void 0 ? void 0 : view.save) === null || _14 === void 0 ? void 0 : _14.dc);
    const thpMine = !!raw.thp && (!raw.thpBy || !!(view === null || view === void 0 ? void 0 : view.thp)) && (ownTgt(raw) || !!opts.self || !!raw.thpOwn);
    const asHit = raw.asHit ? asHitOf(raw, sh.attacks) : undefined;
    if (raw.asHit && !asHit)
        c.no('need-weapon', `«${name}» пускают из лука. Возьмите лук в «Экипировке»`, { go: 'item.wear' });
    const dmgs = ([...((asHit === null || asHit === void 0 ? void 0 : asHit.dmg) || []), ...(raw.dmg || [])]);
    if (thpMine && raw.thpSwap && opts.fresh === undefined && st.hp.temp > c.num(raw.thp, owner)) {
        c.no('need', `«${name}» заменит временные хиты: сейчас ${st.hp.temp}, станет ${c.num(raw.thp, owner)}. Всё равно включить?`, { need: { field: 'fresh', n: 'Временные хиты', from: [true], words: { true: 'Заменить' } } });
    }
    if (thpMine)
        askSwap(c, opts.fresh);
    if (raw.afterAct && c.fight && st.turn.me && !didAct(st.turn.used, raw.afterAct === 'cantrip' && raw.afterAny !== undefined && c.num('clvl', owner) >= raw.afterAny ? 'any-spell' : raw.afterAct, (_15 = view === null || view === void 0 ? void 0 : view.src) === null || _15 === void 0 ? void 0 : _15.cls))
        c.no('act-first', `«${name}» — ${raw.afterAct === 'meta' ? 'сразу после заклинания с метамагией. Сначала наложите его' : raw.afterAct === 'attack' ? 'после действия «Атака» в этот же ход. Сначала атакуйте' : raw.afterAct === 'attack-magic' ? 'сразу после действия «Атака» или заклинания действием. Сначала атакуйте или колдуйте' : raw.afterAct === 'dash' ? 'после действия «Рывок» в этот же ход. Сначала сделайте Рывок' : raw.afterAct === 'help' ? 'после действия «Помощь» в этот же ход. Сначала помогите' : raw.afterAct === 'ki' ? 'если в этот ход вы потратили ци частью своего действия. Сначала потратьте' : raw.afterAct === 'attack-unarmed' ? 'когда все удары действия «Атака» сделаны руками. Сначала сделайте их' : raw.afterAct === 'cantrip' && !(raw.afterAny !== undefined && c.num('clvl', owner) >= raw.afterAny) ? 'после заговора, наложенного действием в этот же ход. Сначала наложите его' : 'после заклинания, наложенного действием в этот же ход. Сначала наложите его'}`, { go: raw.afterAct.startsWith('attack') || raw.afterAct === 'ki' ? 'attack' : raw.afterAct === 'dash' ? 'act:dash' : 'cast' });
    if (raw.afterBy && c.fight && st.turn.me && !byFits(raw, st.turn.used, sh))
        c.no('act-first', `«${name}» — ${raw.afterBy.n}`, { go: 'attack' });
    const who = ((_16 = raw.eff) === null || _16 === void 0 ? void 0 : _16.guests) ? guestsOf(c, raw, opts.who) : undefined;
    const uAllies = allyTargets(c, opts, raw, tgtCap(c, raw, owner, {}));
    const seat = ((_17 = raw.eff) === null || _17 === void 0 ? void 0 : _17.on) ? pickSeat(c, raw, opts) : undefined;
    const onUid = !((_18 = raw.eff) === null || _18 === void 0 ? void 0 : _18.weapon) || raw.eff.on ? undefined : raw.eff.weapon.other && opts.self === false ? 'other' : weaponPick(c, raw, opts, 'uid');
    if (((_19 = raw.eff) === null || _19 === void 0 ? void 0 : _19.weapon) && !raw.eff.on && !onUid)
        c.no('need-weapon', `«${name}» ложится на оружие в руке${raw.eff.weapon.not === 'bonus' ? ' без своей прибавки к атаке' : ''}. Возьмите его в «Экипировке»`, { go: 'item.wear' });
    if (opts.self === undefined && !((_20 = raw.eff) === null || _20 === void 0 ? void 0 : _20.on) && !uAllies.length && mayBeSelf(raw, false)) {
        const need = selfNeed(c, raw, owner, (_21 = opts.slot) !== null && _21 !== void 0 ? _21 : 0, 'self', 0, ((_22 = view === null || view === void 0 ? void 0 : view.src) === null || _22 === void 0 ? void 0 : _22.kind) === 'spell');
        mayDo(c, () => use(c, { ...cmd, opts: { ...opts, self: false } }, redo));
        c.no('need', whomAsk(raw) || 'На кого?', need);
    }
    const kins = ((_23 = raw.tgt) === null || _23 === void 0 ? void 0 : _23.kin) ? kinOf(c, raw) : [];
    if (opts.kin === undefined && ((_24 = raw.tgt) === null || _24 === void 0 ? void 0 : _24.kin) === 'one' && kins.length > 1) {
        c.no('need', 'Кто закончил ход в ауре духа?', { need: { field: 'kin', n: 'Кого лечит', from: kins.map((s) => s.uid), words: Object.fromEntries(kins.map((s) => [s.uid, `${s.n}: ${s.hp.cur} из ${s.hp.max}`])) } });
    }
    if (opts.kin === undefined && ((_25 = raw.tgt) === null || _25 === void 0 ? void 0 : _25.kin) === 'all' && kins.length) {
        c.no('need', 'Ваши призванные в ауре духа?', { need: { field: 'kin', n: 'Призванные', from: [true, false], words: { true: 'Лечить и их', false: 'Они не в ауре' } } });
    }
    const kinHeal = opts.kin === false ? [] : ((_26 = raw.tgt) === null || _26 === void 0 ? void 0 : _26.kin) === 'one' ? kins.filter((s) => kins.length === 1 || s.uid === opts.kin) : kins;
    const mine = ((_27 = raw.tgt) === null || _27 === void 0 ? void 0 : _27.share) ? shareMine(c, raw, opts, topOf(c, (_28 = raw.heal) !== null && _28 !== void 0 ? _28 : raw.thp, owner), raw.heal !== undefined ? selfRoom(c, raw.healHalf) : Infinity, 'mine', (n) => use(c, { ...cmd, opts: { ...opts, mine: n } }, redo)) : undefined;
    const way = ((_29 = raw.eff) === null || _29 === void 0 ? void 0 : _29.pick) && !(opts.self === false && mayBeSelf(raw, false)) ? wayOf(c, { n: name, eff: raw.eff }, opts.way) : undefined;
    const reway = raw.reway && pool ? wayOf(c, { n: name, eff: actRec(c.rules, pool).eff }, opts.way) : undefined;
    const reform = raw.reform && ((_30 = st.form) === null || _30 === void 0 ? void 0 : _30.via) === (pool === null || pool === void 0 ? void 0 : pool.id) ? c.rules.spells.get(pool.id) : undefined;
    if (reform)
        spellFormPick(c, reform, opts.creature, undefined, true);
    const again = raw.redo ? (_31 = c.rules.acts.get(raw.redo.act)) === null || _31 === void 0 ? void 0 : _31.a : null;
    if (again && raw.redo.pick)
        rowOf(c, again, opts.row);
    const held = (_32 = scroll === null || scroll === void 0 ? void 0 : scroll.rec) !== null && _32 !== void 0 ? _32 : (((_33 = raw.store) === null || _33 === void 0 ? void 0 : _33.time) ? stored === null || stored === void 0 ? void 0 : stored.rec : undefined);
    const flow = !!(view === null || view === void 0 ? void 0 : view.flow);
    const cost = (_34 = held === null || held === void 0 ? void 0 : held.time) !== null && _34 !== void 0 ? _34 : ((view === null || view === void 0 ? void 0 : view.from) || flow ? view.cost : raw.cost);
    const typeOf = (d, i) => {
        var _b, _c, _e;
        const vt = (view === null || view === void 0 ? void 0 : view.from) ? (_c = (_b = view.dmg) === null || _b === void 0 ? void 0 : _b[i]) === null || _c === void 0 ? void 0 : _c.t : undefined;
        const said = (_e = opts.type) !== null && _e !== void 0 ? _e : typeBy(raw, st);
        return typeof vt === 'string' ? vt : Array.isArray(d.t) ? (d.t.includes(said) ? said : undefined) : c.subst()(d.t);
    };
    if ((view === null || view === void 0 ? void 0 : view.from) && !c.hit && c.rules.spells.get(view.from)) {
        const i = (raw.dmg || []).findIndex((d, k) => Array.isArray(d.t) && !typeOf(d, k));
        if (i >= 0)
            c.no('need', 'Какой вид урона?', { need: { field: 'type', n: 'Вид урона', from: raw.dmg[i].t } });
    }
    const needDie = (raw.dmg || []).some((d) => d.t === 'weapon' && /\(die\)/.test(String(d.d))) && !raw.pay && !raw.ride;
    const inHand = needDie ? sh.attacks.find((a) => a.kind === 'weapon' && ['main', 'both', 'off'].includes(a.eq)) : undefined;
    if (needDie && !((_35 = c.hit) === null || _35 === void 0 ? void 0 : _35.die) && !inHand)
        c.no('need-weapon', `«${name}» — к попаданию оружием. Возьмите оружие в «Экипировке»`, { go: 'item.wear' });
    if (raw.grant && c.fight && !st.form && !sh.attacks.some((a) => a.kind !== 'spell' && grantOk(raw.grant.only, a))) {
        c.no('need-weapon', raw.grant.only === 'thrown' ? `«${name}» — бросок метательным оружием, а у вас его нет ни в руках, ни в сумке. Добавьте его в «Предметах»` : `«${name}» — удар оружием, а у вас его нет. Добавьте его в «Предметах»`, { go: 'item.add' });
    }
    if (((_36 = raw.grant) === null || _36 === void 0 ? void 0 : _36.n) === 'n' && !(Number.isInteger(opts.n) && opts.n >= 1))
        c.no('need', 'Сколько целей атакуете?', { need: { field: 'n', n: 'Сколько целей', from: range(1, 8) } });
    if (raw.takes) {
        if (!(Number.isInteger(opts.n) && opts.n >= 1))
            c.no('need', `«${name}»: сколько урона вы приняли?`, { need: { field: 'n', n: 'Сколько урона вы приняли', from: range(1, 200) } });
        const own = ['res', 'imm', 'vuln'].flatMap((k) => sh.defense[k] || []);
        if (raw.takes.ask && own.length && opts.type === undefined)
            c.no('need', `«${name}»: какой это урон?`, { need: { field: 'type', n: 'Вид урона', from: Object.keys(D.DAMAGE), words: D.DAMAGE, dmg: true } });
    }
    const upTo = raw.upTo ? c.num(raw.upTo.n, owner) : 0;
    const upFrom = (_38 = (_37 = raw.upTo) === null || _37 === void 0 ? void 0 : _37.of) !== null && _38 !== void 0 ? _38 : range(1, upTo);
    if (raw.upTo && !upFrom.includes(opts.n))
        c.no('need', raw.upTo.ask, { need: { field: 'n', n: raw.upTo.ask, from: upFrom } });
    const sameBonus = raw.cost === 'bonus' && c.fight && st.turn.me && ((_39 = st.turn.used) === null || _39 === void 0 ? void 0 : _39.mode) && raw.if === `mode:${st.turn.used.mode}`;
    const byKey = raw.cost === 'action' ? 'actionBy' : 'bonusBy';
    const gun = cannonFor(c, raw, opts);
    const alone = ((_40 = raw.eff) === null || _40 === void 0 ? void 0 : _40.alone) && (st.act || []).find((x) => { var _b, _c; return x.id !== raw.id && ((_c = (_b = actRec(c.rules, x)) === null || _b === void 0 ? void 0 : _b.eff) === null || _c === void 0 ? void 0 : _c.alone) === raw.eff.alone; });
    if (alone)
        c.no('alone', `Одно заклинание меняет только один кристалл, а «${ownerN(c.rules, alone.id)}» уже ждёт. Сначала наложите заклинание или закончите его в «Действует сейчас»`, { go: 'act.end' });
    if (((_41 = raw.eff) === null || _41 === void 0 ? void 0 : _41.suit) && !wornArmor(c.h))
        c.no('need-armor', `«${name}» делают из доспеха, который на вас. Наденьте его в «Экипировке»`, { go: 'item.wear' });
    const joined = c.fight && st.turn.me && joinsAt(raw, sh, view) && raw.joins.includes((_42 = st.turn.used) === null || _42 === void 0 ? void 0 : _42[byKey]);
    if (sameBonus)
        delete st.turn.used.mode;
    else if (joined)
        delete st.turn.used[byKey];
    else if (raw.instead && c.fight && st.turn.me) {
        if (raw.cost === 'bonus')
            c.spend('bonus');
        if ((((_43 = st.turn.used) === null || _43 === void 0 ? void 0 : _43.atk) || 0) > 0 && ((_44 = st.turn.used.swap) === null || _44 === void 0 ? void 0 : _44[raw.id]))
            c.no('once', `«${name}» — вместо одной атаки за действие «Атака». В этом действии уже было`);
        takeAttack(c);
        swapped(st, raw.id);
    }
    else if (!(asAtk && raw.cost === 'action'))
        c.spend(cost, { zero: ([]).concat((_45 = raw.when) !== null && _45 !== void 0 ? _45 : []).includes('zero') });
    const purse = raw.trial ? { ...(st.res || {}) } : undefined;
    if (raw.use && !alt && !redo) {
        const r = sh.res[raw.id];
        if (!r || r.left <= 0) {
            if (raw.use.gain)
                c.no('no-res', raw.use.gain);
            const or = raw.payAlt ? `. Или заплатите другим: ${payText(c, raw.payAlt)}` : '';
            const wait = (_46 = st.wait) === null || _46 === void 0 ? void 0 : _46[raw.id];
            c.no('used', `«${name}» уже использовано${wait > 1 ? `. Вернётся: через ${wait} продолжительных отдыха` : backText((_47 = r === null || r === void 0 ? void 0 : r.on) !== null && _47 !== void 0 ? _47 : raw.use.on)}${or}`, { go: onGo((_48 = r === null || r === void 0 ? void 0 : r.on) !== null && _48 !== void 0 ? _48 : raw.use.on) });
        }
        if (raw.use.hit === undefined) {
            st.res = { ...(st.res || {}), [raw.id]: (((_49 = st.res) === null || _49 === void 0 ? void 0 : _49[raw.id]) || 0) + 1 };
            c.emit('res.spend', { res: raw.id, n: 1 });
        }
        if (raw.use.rests) {
            const e = c.dice(raw.use.rests, { kind: 'die', of: raw.id });
            st.wait = { ...(st.wait || {}), [raw.id]: e.total };
            c.out.rests = e.total;
        }
    }
    if (view === null || view === void 0 ? void 0 : view.recharge)
        st.form.rc = [...(st.form.rc || []), raw.id];
    const hurtsD = raw.hurts && /\bcharges\b/.test(String(raw.hurts.d)) ? String(c.num(raw.hurts.d, owner)) : (_50 = raw.hurts) === null || _50 === void 0 ? void 0 : _50.d;
    const paid = pay(c, alt ? raw.payAlt : flow ? undefined : raw.pay, { owner, item: view === null || view === void 0 ? void 0 : view.item, opts, name, ...((pool === null || pool === void 0 ? void 0 : pool.slot) ? { slot: pool.slot } : {}) });
    for (const x of also)
        pay(c, x.raw.pay, { owner, opts, name: x.raw.id });
    restedMark(c, raw, opts);
    if (raw.nock && ((_51 = view === null || view === void 0 ? void 0 : view.src) === null || _51 === void 0 ? void 0 : _51.kind) === 'item')
        ammoNock(c, view.src.id);
    c.emit('use', { act: raw.id });
    didNote(c, raw, sh);
    joinSay(c, raw, sh);
    rideAlong(c, raw, sh);
    if ((cost === 'bonus' || (cost === 'action' && raw.joins)) && c.fight && !joined && !also.length)
        st.turn.used = { ...(st.turn.used || {}), [byKey]: raw.id };
    if (gun && raw.id !== 'cannon-detonate' && c.fight)
        st.turn.used = { ...(st.turn.used || {}), guns: [...(((_52 = st.turn.used) === null || _52 === void 0 ? void 0 : _52.guns) || []), gun.uid] };
    if (flow && raw.within.take !== undefined) {
        const g = st.turn.used.grant;
        g.n -= 1;
        if (!g.n)
            delete st.turn.used.grant;
        swapped(st, raw.id);
    }
    if (c.fight && st.turn.me) {
        const u = (st.turn.used = st.turn.used || {});
        const kiSpent = [...(raw.pay || []), ...(alt ? raw.payAlt || [] : [])].some((p) => p.res === 'ki') && (cost === 'action' || (cost === 'free' && !u.hitBy));
        const did = raw.id === 'dash' || raw.id === 'haste-dash' ? 'dash' : raw.id === 'help' || raw.help ? 'help' : kiSpent ? 'ki' : undefined;
        if (did && !(u.did || []).includes(did))
            u.did = [...(u.did || []), did];
    }
    if (raw.turnOnce && c.fight)
        st.turn.used = { ...(st.turn.used || {}), once: [...(((_53 = st.turn.used) === null || _53 === void 0 ? void 0 : _53.once) || []), raw.turnOnce] };
    if (ifDead(raw)) {
        st.death = { ok: 0, fail: 0 };
        st.hp.cur = 0;
        c.dirty();
    }
    if (raw.unexh && st.exh)
        exhTo(c, st.exh - raw.unexh);
    if (raw.exh && !((_54 = st.death) === null || _54 === void 0 ? void 0 : _54.dead))
        exhTo(c, (st.exh || 0) + raw.exh);
    for (const x of also)
        c.emit('use', { act: x.raw.id });
    if ((raw.pay || []).some((p) => { var _b; return [].concat((_b = p.res) !== null && _b !== void 0 ? _b : []).includes(('wild-shape')); }))
        endOn(c, 'wild-shape');
    if (raw.grant && c.fight) {
        const u = (st.turn.used = st.turn.used || {});
        if (raw.grant.plus) {
            u.grant = { n: (((_55 = u.grant) === null || _55 === void 0 ? void 0 : _55.n) || 0) + raw.grant.n, only: raw.grant.only, by: (_58 = (_57 = (_56 = u.grant) === null || _56 === void 0 ? void 0 : _56.by) !== null && _57 !== void 0 ? _57 : u.hitBy) !== null && _58 !== void 0 ? _58 : raw.id };
        }
        else {
            delete u.swap;
            const same = (_60 = (_59 = c.hit) === null || _59 === void 0 ? void 0 : _59.uid) !== null && _60 !== void 0 ? _60 : (c.fight ? (_61 = st.turn.used) === null || _61 === void 0 ? void 0 : _61.hit : undefined);
            const only = raw.grant.only === 'same' && same ? `uid:${same}` : raw.grant.only;
            u.grant = { n: raw.grant.n === 'n' ? opts.n : raw.grant.n, only, by: raw.id, ...(raw.grant.adv ? { adv: true } : {}), ...(raw.grant.noMod ? { noMod: true } : {}) };
        }
        c.out.grant = { ...u.grant };
    }
    const dieRes = [...(raw.pay || []), ...(raw.payAlt || [])].map((p) => { var _b; return [].concat((_b = p.res) !== null && _b !== void 0 ? _b : []); }).flat().find((id) => { var _b; return ((_b = sh.res[id]) === null || _b === void 0 ? void 0 : _b.die) !== undefined; });
    const wDie = needDie ? (_63 = (_62 = c.hit) === null || _62 === void 0 ? void 0 : _62.die) !== null && _63 !== void 0 ? _63 : dieOf(inHand) : undefined;
    const more = { ...(((_64 = c.hit) === null || _64 === void 0 ? void 0 : _64.mod) !== undefined ? { 'hit.mod': c.hit.mod } : {}), slot: (_67 = (_66 = (_65 = paid.slot) !== null && _65 !== void 0 ? _65 : opts.slot) !== null && _66 !== void 0 ? _66 : pool === null || pool === void 0 ? void 0 : pool.slot) !== null && _67 !== void 0 ? _67 : 0, n: (_74 = (_69 = (_68 = paid.n) !== null && _68 !== void 0 ? _68 : opts.n) !== null && _69 !== void 0 ? _69 : (pool && (((_70 = pool.opts) === null || _70 === void 0 ? void 0 : _70.spent) || ((_72 = (_71 = actRec(c.rules, pool)) === null || _71 === void 0 ? void 0 : _71.eff) === null || _72 === void 0 ? void 0 : _72.tally)) ? (_73 = pool.opts) === null || _73 === void 0 ? void 0 : _73.n : undefined)) !== null && _74 !== void 0 ? _74 : 0, die: (_75 = paid.die) !== null && _75 !== void 0 ? _75 : (dieRes ? sh.res[dieRes].die : wDie !== null && wDie !== void 0 ? wDie : 0), ...(paid.mix ? { mix: paid.mix } : {}), ...(raw.usedOf ? { used: ((_76 = st.res) === null || _76 === void 0 ? void 0 : _76[raw.usedOf]) || 0 } : {}) };
    if (raw.trial) {
        const e = c.d20({ kind: 'save', ab: raw.trial.ab }, { dc: c.num(raw.trial.dc, owner), of: raw.id, yes: cmd.yes, ...(cmd.adv ? { adv: cmd.adv } : {}) });
        c.out.trial = { ok: !!e.ok, roll: e.id };
        if (e.ok) {
            c.st.res = purse;
            if (raw.trial.end && pool)
                endAct(c, pool);
            c.out.use = { act: raw.id, rolls: [] };
            return;
        }
    }
    if (raw.ends) {
        const ids = [].concat(raw.ends);
        const on = (st.act || []).filter((a) => ids.includes((a.id)));
        for (const a of on)
            endAct(c, a);
        for (const a of (st.act || []).filter((x) => { var _b, _c; return x.gift && ((_c = (_b = (D.GIFTS)[x.gift]) === null || _b === void 0 ? void 0 : _b.acts) === null || _c === void 0 ? void 0 : _c.includes(raw.id)); }))
            endAct(c, a);
    }
    if (raw.renews && pool)
        addAct(c, { ...pool, left: (_79 = (_78 = (_77 = actRec(c.rules, pool)) === null || _77 === void 0 ? void 0 : _77.eff) === null || _78 === void 0 ? void 0 : _78.dur) !== null && _79 !== void 0 ? _79 : pool.left });
    if (raw.then && c.fight) {
        const u = (st.turn.used = st.turn.used || {});
        u.again = { with: raw.then, n: 1 };
        c.out.then = raw.then;
    }
    if (((_80 = raw.grant) === null || _80 === void 0 ? void 0 : _80.dmg) && c.fight && ((_82 = (_81 = st.turn.used) === null || _81 === void 0 ? void 0 : _81.grant) === null || _82 === void 0 ? void 0 : _82.by) === raw.id)
        st.turn.used.grant.dmg = { d: raw.grant.dmg, owner, more };
    const rolls = [];
    const blow = !!raw.atk && raw.hit !== undefined && !asAtk;
    const byStep = blow && cmd.mode === 'hit';
    const atkN = blow && raw.rep !== undefined ? Math.max(1, c.num(raw.rep, owner, more)) : 1;
    if (blow)
        delete st.blow;
    let rideOpts = null;
    const crits = [];
    if (blow) {
        const range = raw.atk.startsWith('melee') ? 'melee' : 'ranged';
        const abs = [...new Set([...String(raw.hit).matchAll(/\bmod\.(str|dex|con|int|wis|cha)\b/g)].map((m) => m[1]))];
        const row = { kind: 'item', with: raw.id, range, hit: c.num(raw.hit, owner, more), crit: Math.min((_83 = raw.critAt) !== null && _83 !== void 0 ? _83 : 20, raw.atk.endsWith('-spell') ? (_84 = sh.critSpell) !== null && _84 !== void 0 ? _84 : 20 : sh.crit), ...(abs.length === 1 ? { ab: abs[0] } : {}), ...(/\bpb\b/.test(String(raw.hit)) ? { prof: true } : {}) };
        for (let i = 0; i < atkN; i++) {
            const e = c.d20({ kind: 'attack', attack: row }, { of: raw.id, yes: cmd.yes, ...(byStep ? advFrom(c, i ? { adv: cmd.adv } : cmd) : { adv: opts.adv }) });
            rolls.push(e.id);
            crits.push(!!e.crit);
            const one = { roll: e.id, total: e.total, crit: !!e.crit, fumble: !!e.fumble };
            if (!i)
                c.out.attack = one;
            if (atkN > 1)
                (c.out.attacks = c.out.attacks || []).push(one);
        }
        if (byStep)
            st.blow = { act: raw.id, n: atkN, more, ...(typeof ((_85 = opts.type) !== null && _85 !== void 0 ? _85 : (_86 = pool === null || pool === void 0 ? void 0 : pool.opts) === null || _86 === void 0 ? void 0 : _86.type) === 'string' ? { type: (_87 = opts.type) !== null && _87 !== void 0 ? _87 : pool.opts.type } : {}) };
    }
    if (raw.heal) {
        if (((_88 = raw.tgt) === null || _88 === void 0 ? void 0 : _88.half) && opts.self && st.hp.cur > Math.floor(sh.hp.max / 2))
            c.no('not-you', `«${name}» помогает только тем, у кого не больше половины хитов: у вас ${st.hp.cur} из ${sh.hp.max}. Лечите других`);
        const room = raw.healHalf ? selfRoom(c, true) : Infinity;
        if (opts.self && room <= 0)
            c.no('not-you', `«${name}» поднимает хиты только до половины: у вас уже не меньше. Лечите других`);
        const onlyMe = (ownTgt(raw) || !!opts.self) && !uAllies.length;
        const bySpell = ((_89 = view === null || view === void 0 ? void 0 : view.src) === null || _89 === void 0 ? void 0 : _89.kind) === 'spell';
        const full = rollsHeal(raw.heal) && !ownTgt(raw) ? fullFor(c, bySpell) : null;
        const allMax = (sh.healMax && onlyMe) || !!(view === null || view === void 0 ? void 0 : view.healFull) || (!!opts.full && !!(full === null || full === void 0 ? void 0 : full.who.length));
        const low = rerollLow(sh, (x) => { var _b, _c; return ((_b = view === null || view === void 0 ? void 0 : view.src) === null || _b === void 0 ? void 0 : _b.kind) === 'spell' || (x.src.kind === ((_c = view === null || view === void 0 ? void 0 : view.src) === null || _c === void 0 ? void 0 : _c.kind) && x.src.id === view.src.id); });
        const e = c.dice(raw.heal, { kind: 'heal', of: raw.id, owner, more, ...((view === null || view === void 0 ? void 0 : view.healPlus) ? { plus: view.healPlus } : {}), ...(allMax ? { max: true } : {}), ...(low ? { reroll: low } : {}) });
        const toAlly = healWho(c, e, full, allMax || oneTold(c, raw, opts, uAllies, owner, (_90 = opts.slot) !== null && _90 !== void 0 ? _90 : 0));
        if (raw.healMin !== undefined && e.total < raw.healMin)
            e.total = raw.healMin;
        rolls.push(e.id);
        const selfHeal = ownTgt(raw) || !!opts.self;
        if (selfHeal)
            healBy(c, mine !== null && mine !== void 0 ? mine : Math.min(mineOf(sh, e), room));
        if ((_91 = raw.tgt) === null || _91 === void 0 ? void 0 : _91.share)
            shareOut(c, raw, uAllies, e.total, mine);
        else if (uAllies.length)
            c.out.allyHeal = uAllies.map((id) => ({ ally: id, n: healAlly(c, id, raw.healAll ? Infinity : toAlly(id)) }));
        healTo(e, selfHeal ? (_92 = c.out.healed) !== null && _92 !== void 0 ? _92 : 0 : undefined, c.out.allyHeal);
        if (kinHeal.length) {
            const own = c.out.healed;
            c.out.kin = kinHeal.map((s) => { summonHeal(c, { uid: s.uid, n: e.total }); return { uid: s.uid, name: s.n, n: c.out.healed }; });
            if (own === undefined)
                delete c.out.healed;
            else
                c.out.healed = own;
        }
    }
    if (raw.thp && (!raw.thpBy || (view === null || view === void 0 ? void 0 : view.thp))) {
        const e = c.dice(raw.thp, { kind: 'thp', of: raw.id, owner, more });
        rolls.push(e.id);
        const took = mine === undefined ? e.total : Math.min(mine, e.total);
        if (thpMine && opts.fresh !== false)
            tempBy(c, took, ((_93 = raw.eff) === null || _93 === void 0 ? void 0 : _93.temp) ? raw.id : undefined, undefined, raw.thpSwap);
        if ((_94 = raw.tgt) === null || _94 === void 0 ? void 0 : _94.share)
            shareOut(c, raw, uAllies, e.total, opts.fresh === false ? 0 : mine === undefined ? 0 : took);
        else if (!raw.thpOwn)
            for (const id of uAllies)
                tempAlly(c, id, e.total);
        if (gun)
            gun.hp.temp = Math.max(gun.hp.temp || 0, e.total);
    }
    if (raw.ride) {
        const last = opts.roll !== undefined ? (c.h.log || []).find((x) => x.id === opts.roll && x.kind === 'attack') : undefined;
        const x = { d: dmgs.map((d) => ({ d: d.d, t: d.t })), owner, more, by: raw.id, ...(raw.if ? { if: raw.if } : {}) };
        if (last) {
            const at = c.sheet().attacks.find((y) => y.uid === last.of || y.with === last.of);
            st.ride = { with: (at === null || at === void 0 ? void 0 : at.uid) || last.of, ...x };
        }
        else
            rideOpts = x;
    }
    else if (!asAtk && !byStep)
        for (let i = 0; i < atkN; i++)
            for (const [k, d] of dmgs.entries()) {
                let t = typeOf(d, k);
                if (t === 'weapon' && ((_95 = c.hit) === null || _95 === void 0 ? void 0 : _95.t))
                    t = c.hit.t;
                if (t === 'weapon' && ((!c.hit && opts.rolls) || raw.hook === 'extra-dmg'))
                    t = (_98 = (_97 = (_96 = rollsOf(c, opts).find((x) => x.kind === 'dmg')) === null || _96 === void 0 ? void 0 : _96.tags) === null || _97 === void 0 ? void 0 : _97[0]) !== null && _98 !== void 0 ? _98 : t;
                const cr = ((_99 = c.hit) === null || _99 === void 0 ? void 0 : _99.crit) || crits[i];
                rolls.push(c.dice(cr && d.crit ? d.crit : d.d, { kind: 'dmg', of: raw.id, tags: t ? [t] : undefined, owner, more, crit: (cr && !d.crit && !d.apart) || undefined, whom: whomOf(c, raw, view, d) }).id);
            }
    if ((cmd.meta || []).length) {
        const by = (view === null || view === void 0 ? void 0 : view.from) && (st.act || []).find((x) => x.id === view.from && x.src === 'spell');
        if (cmd.meta.length > 1 || cmd.meta[0] !== 'empowered' || !by || !raw.dmg)
            c.no('meta-if', 'Метамагией здесь меняют только урон своего заклинания, и только «Усиленным заклинанием»');
        empowerAct(c, rolls, raw.id, by.slot, cmd.redice);
    }
    if (!asAtk && !byStep)
        drain(c, raw, rolls, opts, view === null || view === void 0 ? void 0 : view.from);
    if (raw.takes) {
        if (raw.takes.half && c.num(raw.takes.half, owner) > 0)
            c.resHit = true;
        damage(c, { n: opts.n, ...(raw.takes.flat ? { flat: true } : {}), type: (_100 = raw.takes.t) !== null && _100 !== void 0 ? _100 : opts.type });
        c.out.took = { n: c.out.taken, of: opts.n };
    }
    if (raw.hurts) {
        const e = c.dice(hurtsD, { kind: 'dmg', of: raw.id, tags: [raw.hurts.t], me: true, owner, more });
        rolls.push(e.id);
        const n = raw.hurts.half ? Math.floor(e.total / 2) : e.total;
        damage(c, { n, type: raw.hurts.t, ...(raw.hurts.flat ? { flat: true } : {}) });
        c.out.selfHurt = { n, roll: e.id, by: raw.id };
    }
    if (((_101 = view === null || view === void 0 ? void 0 : view.src) === null || _101 === void 0 ? void 0 : _101.kind) === 'creature' && !raw.save)
        for (const x of raw.cond || [])
            condMe(c, { id: x.id, src: 'look', ...(x.dur ? { dur: x.dur } : {}) });
    if (raw.hurts || ((view === null || view === void 0 ? void 0 : view.from) && ((_102 = raw.tgt) === null || _102 === void 0 ? void 0 : _102.self) === 'only'))
        for (const x of raw.cond || [])
            condMe(c, { id: x.id, ...(x.dur ? { dur: x.dur } : {}) });
    const drawn = ((_103 = raw.eff) === null || _103 === void 0 ? void 0 : _103.rows) ? drawRows(c, raw, opts, owner, more, rolls) : null;
    if (raw.roll && !byStep && !drawn) {
        const e = c.dice(raw.roll, { kind: 'die', of: raw.id, adv: raw.rollAdv, owner, more });
        rolls.push(e.id);
        if (((_104 = raw.use) === null || _104 === void 0 ? void 0 : _104.hit) !== undefined) {
            const yes = e.dice.some((x) => x.v >= raw.use.hit);
            if (yes) {
                st.res = { ...(st.res || {}), [raw.id]: (((_105 = st.res) === null || _105 === void 0 ? void 0 : _105[raw.id]) || 0) + 1 };
                c.emit('res.spend', { res: raw.id, n: 1 });
                c.dirty();
            }
            c.out.say = [...(c.out.say || []), { n: name, v: raw.use.say[yes ? 0 : 1] }];
        }
    }
    if (lifted) {
        lifted.end();
        c.out.say = [...(c.out.say || []), { n: 'Закончилось', v: lifted.n }];
    }
    else if (raw.endSpell)
        c.out.say = [...(c.out.say || []), { n: 'Скажите мастеру', v: 'на цели заканчивается одно заклинание, какое — выбираете вы' }];
    if (raw.cure && uAllies.length)
        c.out.allyCured = uAllies.map((id) => ({ ally: id, ids: cureAlly(c, id, (raw.cureOne && cureOne(c, raw, opts, id)) || raw.cure) }));
    else if (raw.cure && !(((_106 = raw.tgt) === null || _106 === void 0 ? void 0 : _106.self) === true && !opts.self))
        c.out.cured = cureConds(c, raw.cure, cureKeys, raw.cureOne === 'all');
    if (pool && !raw.pay && /\(n\)/.test(String((_107 = raw.roll) !== null && _107 !== void 0 ? _107 : ''))) {
        pool.opts = { ...pool.opts, n: pool.opts.n - opts.n };
        c.out.left = pool.opts.n;
        if (pool.opts.n <= 0)
            endAct(c, pool);
        c.dirty();
    }
    for (const x of [{ raw }, ...also]) {
        const r = x.raw;
        if (!r.eff || (stood && r === raw) || (basic && ((_108 = r.rolls) === null || _108 === void 0 ? void 0 : _108.eff)))
            continue;
        if (r.revive && !c.fight) {
            revived(c, r.revive);
            continue;
        }
        if (r.ride && !rideOpts)
            continue;
        const was = (c.st.act || []).find((a) => a.id === r.id);
        if (r.eff.temp && c.out.kept !== undefined && !was)
            continue;
        if (r.eff.onZero)
            continue;
        if (r.eff.rows === 'one' && was)
            endAct(c, was);
        let left = r.eff.dur === 'inst' ? 'roll' : r.eff.dur;
        if (r.eff.rolled) {
            const [f, unit] = r.eff.rolled.split(' ');
            const e = c.dice(f, { kind: 'die', of: r.id, owner, more });
            rolls.push(e.id);
            left = `${e.total} ${unit}`;
            c.out.durRoll = { roll: e.id, total: e.total, unit };
        }
        if (r.eff.cap)
            capEff(c, r, owner, more, r === raw ? seat : undefined);
        for (const a of r.eff.acts || [])
            if (((_109 = a.use) === null || _109 === void 0 ? void 0 : _109.on) === 'never' && ((_110 = c.st.res) === null || _110 === void 0 ? void 0 : _110[a.id])) {
                c.st.res = { ...c.st.res };
                delete c.st.res[a.id];
            }
        if (r.eff.att && ((seat === null || seat === void 0 ? void 0 : seat.self) || (!r.eff.on && opts.self === true) || (onUid && onUid !== 'other')) && !(c.st.act || []).some((a) => { var _b; return a.id === r.id && ((_b = a.opts) === null || _b === void 0 ? void 0 : _b.self) === true; })) {
            const max = Math.max(3, (_112 = (_111 = c.sheet().x) === null || _111 === void 0 ? void 0 : _111.attune) !== null && _112 !== void 0 ? _112 : 0);
            if (attunedCount(c.h, c.rules) >= max)
                c.no('three', `Настроено уже ${max} вещей: этой вещи нужна настройка. Снимите настройку с одной вещи или отдайте эту вещь союзнику`, { go: 'bag' });
        }
        if (r.eff.conc)
            startConc(c, r.id);
        const o2 = {};
        if (opts.self !== undefined)
            o2.self = !!opts.self;
        if (seat && r === raw)
            Object.assign(o2, seat);
        if (r.eff.suit)
            o2.uid = wornArmor(c.h).uid;
        if (paid.n !== undefined && r === raw)
            o2.n = paid.n;
        if (onUid === 'other' && r === raw)
            o2.self = false;
        else if (onUid && r === raw)
            Object.assign(o2, { uid: ((_113 = r.eff.weapon) === null || _113 === void 0 ? void 0 : _113.make) && c.rules.items.has(onUid) ? makeIn(c, r, onUid) : onUid, ...(r.eff.att ? { self: true } : {}) });
        if (r.eff.keep && r === raw) {
            const e = (c.h.log || []).find((x) => x.id === rolls[0]);
            o2.n = (_116 = (raw.dmg ? (_115 = (_114 = e === null || e === void 0 ? void 0 : e.dice) === null || _114 === void 0 ? void 0 : _114[0]) === null || _115 === void 0 ? void 0 : _115.v : e === null || e === void 0 ? void 0 : e.total)) !== null && _116 !== void 0 ? _116 : 0;
        }
        if (raw.share && r === raw) {
            o2.n = (_118 = (_117 = (c.h.log || []).find((x) => x.id === rolls[0])) === null || _117 === void 0 ? void 0 : _117.total) !== null && _118 !== void 0 ? _118 : 0;
            for (const s of (c.st.sum || []).filter((x) => x.via === raw.share)) {
                s.plus = o2.n;
                s.hp.cur += o2.n;
            }
        }
        if (r.eff.gives)
            copyIn(c, r, opts.base);
        if (way !== undefined && r === raw)
            o2.way = way;
        if (drawn && r === raw) {
            const had = r.eff.rows === 'stock' ? ((_120 = (_119 = (c.st.act || []).find((a) => a.id === r.id)) === null || _119 === void 0 ? void 0 : _119.opts) === null || _120 === void 0 ? void 0 : _120.rows) || [] : [];
            o2.rows = [...had, ...drawn];
        }
        if (pickT && r === raw)
            o2.type = opts.type;
        if (rideOpts && r === raw)
            o2.ride = rideOpts;
        if (foe && r === raw && r.eff.foe) {
            markOn(c, r.id, foe, o2);
            if (raw.sameFoe || !raw.save)
                condOn(c, raw, foe, o2);
        }
        if (who && r === raw)
            o2.who = who;
        if (uAllies.length && r === raw) {
            o2.allies = uAllies;
            if (opts.self === undefined)
                o2.self = false;
        }
        if (basic && (r.id === 'cover-half' || r.id === 'cover-three'))
            c.st.act = (c.st.act || []).filter((x) => !(x.src === 'basic' && x.id !== r.id && (x.id === 'cover-half' || x.id === 'cover-three')));
        addAct(c, { id: r.id, src: basic ? 'basic' : (view === null || view === void 0 ? void 0 : view.item) ? 'item' : 'act', left, conc: r.eff.conc || undefined, opts: Object.keys(o2).length ? o2 : undefined });
    }
    const thrown = (_121 = (c.h.log || []).find((x) => x.id === rolls[rolls.length - 1])) === null || _121 === void 0 ? void 0 : _121.total;
    if (sumPlan === null || sumPlan === void 0 ? void 0 : sumPlan.die)
        sumPlan.creature = raw.summon.creature[thrown - 1];
    if (sumPlan && raw.summon.n === 'roll')
        sumPlan.n = Math.max(1, thrown !== null && thrown !== void 0 ? thrown : 1);
    if (sumPlan && raw.summon.n === 'n')
        sumPlan.n = Math.max(1, more.n);
    if (sumPlan)
        summonCast(c, raw.summon, sumPlan, raw.id, owner, more, { cls: (_122 = view === null || view === void 0 ? void 0 : view.src) === null || _122 === void 0 ? void 0 : _122.cls });
    if ((raw.alter || []).some((a) => a.k === 'heal.reroll'))
        rerollHeal(c, opts);
    if (raw.form)
        enterForm(c, raw, view, (body));
    const said = { ...(cmd.adv ? { adv: cmd.adv } : {}), ...(cmd.insp ? { insp: true } : {}), ...(cmd.yes ? { yes: cmd.yes } : {}) };
    if (again) {
        use(c, { t: 'use', act: raw.redo.act, opts: again.eff.rows ? (raw.redo.pick ? { row: opts.row } : {}) : opts }, true);
        c.out.use.by = raw.id;
        return;
    }
    if (raw.spell) {
        c.viaAct = { slot: raw.slot !== undefined ? c.num(raw.slot, owner, more) : undefined, ab: (_123 = view === null || view === void 0 ? void 0 : view.ab) !== null && _123 !== void 0 ? _123 : raw.ab, cls: owner.cls, item: view === null || view === void 0 ? void 0 : view.item, ofItem: ((_124 = view === null || view === void 0 ? void 0 : view.src) === null || _124 === void 0 ? void 0 : _124.kind) === 'item', thing: thingFrom(c, view), worn: raw.worn ? raw.id : undefined, sure: raw.sure, dc: raw.dc, atk: raw.hit, noConc: raw.noConc, dur: raw.spellDur, formKind: raw.formKind, creature: (_125 = raw.set) === null || _125 === void 0 ? void 0 : _125.creature };
        cast(c, { t: 'cast', spell: raw.spell, opts: ((_126 = raw.tgt) === null || _126 === void 0 ? void 0 : _126.self) === 'only' || raw.set ? { ...(((_127 = raw.tgt) === null || _127 === void 0 ? void 0 : _127.self) === 'only' ? { self: true } : {}), ...(ownSpell(opts) || {}), ...(raw.set || {}) } : ownSpell(opts), ...said });
        c.viaAct = null;
    }
    if (scroll)
        scrollRun(c, raw, scroll, view, opts, said);
    if (stored)
        storeRun(c, raw, stored, view, opts, said);
    (_128 = hook === null || hook === void 0 ? void 0 : hook.run) === null || _128 === void 0 ? void 0 : _128.call(hook, c, raw, opts, paid, rolls, view);
    if (reform)
        spellFormEnter(c, reform, opts.creature, true);
    if (reway !== undefined) {
        pool.opts = { ...pool.opts, way: reway };
        c.dirty();
    }
    if (raw.next && pool)
        spendCharge(c, pool);
    if (pool)
        rowUsed(c, raw, pool);
    if (pool && (c.st.act || []).includes(pool)) {
        const own = (((_130 = (_129 = actRec(c.rules, pool)) === null || _129 === void 0 ? void 0 : _129.eff) === null || _130 === void 0 ? void 0 : _130.acts) || []).filter((a) => { var _b; return ((_b = a.use) === null || _b === void 0 ? void 0 : _b.on) === 'never' && (a.id === raw.id || (raw.pay || []).some((p) => p.res === a.id)); });
        if (own.some((a) => { var _b; return ((_b = c.sheet().res[a.id]) === null || _b === void 0 ? void 0 : _b.left) === 0; }))
            usedUp(c, pool);
    }
    if (c.lastOf) {
        const uid = c.lastOf;
        c.lastOf = undefined;
        lastCharge(c, uid);
    }
    if (raw.save && ((_131 = raw.tgt) === null || _131 === void 0 ? void 0 : _131.self) !== 'only')
        c.harm = true;
    if (gun && raw.id === 'cannon-detonate')
        summonEnd(c, { uid: gun.uid });
    sayDmg(c, rolls, {});
    const save = (view === null || view === void 0 ? void 0 : view.save) && ((_132 = c.hit) === null || _132 === void 0 ? void 0 : _132.mod) !== undefined && /\bhit\.mod\b/.test(String((_133 = raw.save) === null || _133 === void 0 ? void 0 : _133.dc)) ? { ...view.save, dc: c.num(raw.save.dc, owner, { 'hit.mod': c.hit.mod }) } : view === null || view === void 0 ? void 0 : view.save;
    c.out.use = { act: raw.id, rolls, save, also: also.length ? also.map((x) => x.raw.id) : undefined, ...(drawn ? { rows: drawn } : {}) };
    if ((drawn === null || drawn === void 0 ? void 0 : drawn.length) === 1 && raw.eff.rows === 'one')
        rowLand(c, drawn[0]);
}
function rowLand(c, id) {
    var _b, _c;
    const a = (_b = c.rules.acts.get(id)) === null || _b === void 0 ? void 0 : _b.a;
    if (!(a === null || a === void 0 ? void 0 : a.eff) || a.first !== 'only' || a.cost !== 'free' || a.save || a.roll || a.dmg)
        return;
    if (a.eff.weapon) {
        const held = (((_c = c.h.bag) === null || _c === void 0 ? void 0 : _c.items) || []).filter((x) => { var _b, _c; return ['main', 'off', 'both'].includes(x.eq) && (((_b = c.rules.items.get(x.id)) === null || _b === void 0 ? void 0 : _b.weapon) || ((_c = c.rules.items.get(x.base)) === null || _c === void 0 ? void 0 : _c.weapon)); });
        if (held.length !== 1)
            return;
    }
    const said = c.out.use;
    use(c, { t: 'use', act: id });
    c.out.use = said;
}
export function rowPick(c, cmd) {
    var _b, _c, _e;
    const on = (c.st.act || []).find((x) => x.id === cmd.act), rows = (_b = on === null || on === void 0 ? void 0 : on.opts) === null || _b === void 0 ? void 0 : _b.rows;
    if (!rows || ((_e = (_c = actRec(c.rules, on)) === null || _c === void 0 ? void 0 : _c.eff) === null || _e === void 0 ? void 0 : _e.rows) !== 'one')
        c.no('none', 'Выбирать не из чего: сначала бросьте кубик');
    if (!rows.includes(cmd.row))
        c.no('bad', 'Этот исход не выпал');
    on.opts = { ...on.opts, rows: [cmd.row] };
    c.dirty();
    c.emit('row.pick', { act: cmd.act, row: cmd.row });
    rowLand(c, cmd.row);
}
const SPELL_ASKS = ['type', 'way', 'creature', 'creature2', 'creature3', 'pick', 'what', 'ab', 'skill', 'as', 'to', 'comp', 'move'];
function ownSpell(opts) {
    const out = {};
    for (const k of SPELL_ASKS)
        if (opts[k] !== undefined)
            out[k] = opts[k];
    if (opts.self === true)
        out.self = true;
    Object.assign(out, opts.spell || {});
    return Object.keys(out).length ? out : undefined;
}
function didAct(used, what, cls) {
    var _b;
    if (what === 'attack')
        return (used === null || used === void 0 ? void 0 : used.atk) !== undefined || !!(used === null || used === void 0 ? void 0 : used.atkWith);
    if (what === 'attack-magic')
        return didAct(used, 'attack', undefined) || didAct(used, 'any-spell', undefined);
    if (what === 'dash' || what === 'ki' || what === 'help')
        return !!((_b = used === null || used === void 0 ? void 0 : used.did) === null || _b === void 0 ? void 0 : _b.includes(what));
    if (what === 'attack-unarmed')
        return (used === null || used === void 0 ? void 0 : used.atk) === 0 && (used.hitWith || []).every((w) => w === 'unarmed');
    if (what === 'meta')
        return !!(used === null || used === void 0 ? void 0 : used.meta);
    if (what === 'cantrip' || what === 'any-spell')
        return ((used === null || used === void 0 ? void 0 : used.spells) || []).some((x) => x.time === 'action' && (what === 'any-spell' || x.lvl === 0));
    return ((used === null || used === void 0 ? void 0 : used.spells) || []).some((x) => x.time === 'action' && (!cls || !x.cls || x.cls === cls));
}
const BLOW = new Set(['attack', 'my-hit', 'crit', 'miss']);
const EACH_TURN = new Set(['turn', 'each-turn']);
function momentOk(c, raw, name, opts, sh) {
    var _b, _c, _e, _f;
    const when = ([]).concat((_b = raw.when) !== null && _b !== void 0 ? _b : []);
    if (!c.fight || c.hit || c.moment || !when.length || raw.cost === 'reaction' || !when.every((w) => BLOW.has(w)))
        return;
    const lasts = (on) => !([]).concat(on !== null && on !== void 0 ? on : []).some((x) => EACH_TURN.has(x));
    if (!(raw.use && lasts(raw.use.on)) && !(raw.pay || []).some((p) => { var _b; return !p.res || (!p.soft && lasts((_b = sh.res[p.res]) === null || _b === void 0 ? void 0 : _b.on)); }))
        return;
    const struck = !!((_c = c.st.turn.used) === null || _c === void 0 ? void 0 : _c.struck) || !!((_f = (_e = c.st.turn.used) === null || _e === void 0 ? void 0 : _e.hitWith) === null || _f === void 0 ? void 0 : _f.length);
    if (raw.hook === 'add-to-roll' && opts.roll === undefined)
        c.no('after-roll', `«${name}» прибавляется к броску атаки${struck ? ': нажмите его под итогом броска' : '. Сначала атакуйте'}`, { go: 'attack' });
    if (struck || when.includes('attack'))
        return;
    c.no('after-hit', `«${name}» — ${when.includes('my-hit') ? 'когда вы попали' : when.includes('crit') ? 'когда вы попали критически' : 'когда вы промахнулись'}. Сначала атакуйте`, { go: 'attack' });
}
function byFits(raw, used, sh) {
    const by = raw.afterBy;
    const fits = (k) => {
        const [id, thrown] = k.split('/');
        const row = sh.attacks.find((a) => a.uid === id) || sh.attacks.find((a) => a.with === id);
        if (!row)
            return true;
        const ctx = rowCtx(thrown && row.throw ? throwRow(row) : row);
        return ([]).concat(by.if).some((w) => fitIf(w, ctx).ok);
    };
    const hits = (used === null || used === void 0 ? void 0 : used.atkWith) || [];
    return by.all ? hits.every(fits) : hits.some(fits);
}
export const withOf = (raw) => String((raw === null || raw === void 0 ? void 0 : raw.if) || '').split(' & ').map((t) => t.trim()).filter((t) => t.startsWith('did:')).flatMap((t) => t.slice(4).split('|'));
export function didNote(c, raw, sh) {
    const st = c.st;
    const took = withOf(raw);
    const left = (st.did || []).filter((id) => !took.includes(id) && id !== raw.id);
    if (sh.acts.some((a) => { var _b; return withOf((_b = c.rules.acts.get(a.id)) === null || _b === void 0 ? void 0 : _b.a).includes(raw.id); }))
        left.push(raw.id);
    if (left.length)
        st.did = left;
    else
        delete st.did;
}
function joinSay(c, raw, sh) {
    var _b, _c;
    if (raw.joins || (c.fight && !c.st.turn.me))
        return;
    for (const view of sh.acts) {
        const a = (_b = c.rules.acts.get(view.id)) === null || _b === void 0 ? void 0 : _b.a;
        if (((_c = a === null || a === void 0 ? void 0 : a.joins) === null || _c === void 0 ? void 0 : _c.includes(raw.id)) && joinsAt(a, sh, view))
            c.out.say = [...(c.out.say || []), { n: a.n, v: 'срабатывает сразу, вместе с этим же бонусным действием: нажмите её плитку, второй раз оно не тратится' }];
    }
}
function rideAlong(c, raw, sh) {
    var _b;
    for (const view of sh.acts) {
        const a = (_b = c.rules.acts.get(view.id)) === null || _b === void 0 ? void 0 : _b.a;
        if ((a === null || a === void 0 ? void 0 : a.rides) !== raw.id || !a.eff)
            continue;
        addAct(c, { id: a.id, src: 'act', left: a.eff.dur });
        c.out.say = [...(c.out.say || []), { n: a.n, v: a.note }];
    }
}
function rowOf(c, raw, row) {
    const from = raw.table.map((t) => t[3]);
    if (!from.includes(row)) {
        const words = Object.fromEntries(raw.table.map((t) => { var _b, _c; return [t[3], ((_c = (_b = c.rules.acts.get(t[3])) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.n) || t[2]]; }));
        c.no('need', `«${raw.n}»: что выбираете?`, { need: { field: 'row', n: 'Что выбираете', from, words } });
    }
    return row;
}
function joinsAt(raw, sh, view) {
    var _b, _c, _e, _f;
    return !!raw.joins && ((_e = (_b = sh.levels) === null || _b === void 0 ? void 0 : _b[(_c = view === null || view === void 0 ? void 0 : view.src) === null || _c === void 0 ? void 0 : _c.cls]) !== null && _e !== void 0 ? _e : 0) >= ((_f = raw.joinsAt) !== null && _f !== void 0 ? _f : 0);
}
function drawRows(c, raw, opts, owner, more, rolls) {
    if (opts.row !== undefined)
        return [rowOf(c, raw, opts.row)];
    const at = () => {
        const e = c.dice(raw.roll, { kind: 'die', of: raw.id, adv: raw.rollAdv, owner, more });
        rolls.push(e.id);
        return raw.table.find((t) => e.total >= t[0] && e.total <= t[1])[3];
    };
    const one = at();
    if (!raw.twice || !c.sheet().feats.some((f) => f.id === raw.twice))
        return [one];
    const two = at();
    return one === two ? raw.table.map((t) => t[3]) : [one, two];
}
function held(c, id) {
    var _b;
    const t = c.st.turn;
    if (!(t === null || t === void 0 ? void 0 : t.me))
        return;
    t.used = { ...(t.used || {}), held: [...new Set([...(((_b = t.used) === null || _b === void 0 ? void 0 : _b.held) || []), id])] };
}
function rowUsed(c, raw, pool) {
    var _b, _c, _e;
    const rows = (_b = pool.opts) === null || _b === void 0 ? void 0 : _b.rows;
    const eff = (_c = actRec(c.rules, pool)) === null || _c === void 0 ? void 0 : _c.eff;
    if (eff === null || eff === void 0 ? void 0 : eff.endBy)
        held(c, pool.id);
    if (!raw.first && !rows)
        return;
    if (!(c.st.act || []).includes(pool))
        return;
    const o = { ...pool.opts };
    if (raw.first && !((_e = o.did) === null || _e === void 0 ? void 0 : _e.includes(raw.id)))
        o.did = [...(o.did || []), raw.id];
    if (rows === null || rows === void 0 ? void 0 : rows.includes(raw.id)) {
        if ((eff === null || eff === void 0 ? void 0 : eff.rows) === 'stock') {
            const i = rows.indexOf(raw.id);
            o.rows = [...rows.slice(0, i), ...rows.slice(i + 1)];
        }
        else
            o.rows = [raw.id];
    }
    pool.opts = o;
    if (o.rows && !o.rows.length)
        endAct(c, pool);
    c.dirty();
}
function usedUp(c, a) {
    var _b, _c, _e;
    if (![].concat((_e = (_c = (_b = actRec(c.rules, a)) === null || _b === void 0 ? void 0 : _b.eff) === null || _c === void 0 ? void 0 : _c.end) !== null && _e !== void 0 ? _e : []).includes(('used-up')))
        return;
    if (a.conc)
        breakConc(c, 'drop');
    else
        endAct(c, a);
}
function blowDmg(c, cmd) {
    var _b, _c;
    const b = c.st.blow;
    if (!b || b.act !== cmd.act)
        c.no('no-blow', 'Сначала бросьте атаку этой вещью', { go: 'act:' + cmd.act });
    const view = c.sheet().acts.find((a) => a.id === cmd.act);
    const raw = (_b = c.rules.acts.get(cmd.act)) === null || _b === void 0 ? void 0 : _b.a;
    const hits = Array.isArray(cmd.hits) && cmd.hits.length ? cmd.hits.slice(0, b.n) : [false];
    const owner = { cls: (_c = view === null || view === void 0 ? void 0 : view.src) === null || _c === void 0 ? void 0 : _c.cls, ...((view === null || view === void 0 ? void 0 : view.item) ? { item: view.item } : {}) };
    delete c.st.blow;
    const rolls = [];
    for (const crit of hits)
        for (const d of raw.dmg || []) {
            const t = Array.isArray(d.t) ? (d.t.includes(b.type) ? b.type : undefined) : c.subst()(d.t);
            rolls.push(c.dice(crit && d.crit ? d.crit : d.d, { kind: 'dmg', of: raw.id, tags: t ? [t] : undefined, owner, more: b.more, crit: (crit && !d.crit && !d.apart) || undefined }).id);
        }
    drain(c, raw, rolls);
    if (raw.roll)
        rolls.push(c.dice(raw.roll, { kind: 'die', of: raw.id, adv: raw.rollAdv, owner, more: b.more }).id);
    c.out.use = { act: raw.id, rolls, save: view === null || view === void 0 ? void 0 : view.save };
    c.dirty();
}
function drain(c, raw, ids, opts = {}, from = '') {
    var _b, _c;
    if (!raw.drain)
        return;
    const log = c.h.log || [];
    const last = raw.drain.startsWith('last');
    const own = last && ((_b = c.rules.spells.get(from)) === null || _b === void 0 ? void 0 : _b.dmg) ? log.findLastIndex((e) => e.kind === 'dmg' && e.of === from) : -1;
    const hit = !last ? log.filter((e) => ids.includes(e.id)) : ((_c = opts.rolls) === null || _c === void 0 ? void 0 : _c.length) ? rollsOf(c, opts) : own >= 0 ? [log[own]] : log.slice(log.findLastIndex((e) => e.kind !== 'dmg') + 1);
    const n = hit.filter((e) => { var _b; return e.kind === 'dmg' && (!raw.drainT || (((_b = e.tags) === null || _b === void 0 ? void 0 : _b.includes(raw.drainT)) && e.of === hit[0].of)); }).reduce((s, e) => s + e.total, 0);
    if (last && !n)
        c.no('need-roll', 'Сначала бросьте урон удара: столько хитов и вернётся');
    healBy(c, raw.drain.endsWith('quarter') ? Math.floor(Math.floor(n / 2) / 2) : raw.drain.endsWith('half') ? Math.floor(n / 2) : n);
}
const SCROLL_DC = [13, 13, 13, 15, 15, 17, 17, 18, 18, 19];
const SCROLL_ATK = [5, 5, 5, 7, 7, 9, 9, 10, 10, 11];
function scrollPlan(c, raw, view, opts) {
    var _b, _c, _e;
    const rules = c.rules;
    const sh = c.sheet();
    const it = (view === null || view === void 0 ? void 0 : view.item) ? (((_b = c.h.bag) === null || _b === void 0 ? void 0 : _b.items) || []).find((x) => x.uid === view.item) : null;
    const id = (_c = it === null || it === void 0 ? void 0 : it.sp) !== null && _c !== void 0 ? _c : opts.scroll;
    if (id === undefined) {
        const from = offered(rules.spells).filter((s) => s.lvl === raw.scroll).map((s) => s.id);
        c.no('need', 'Какое заклинание записано на свитке?', { need: { field: 'scroll', n: 'Заклинание на свитке', from, words: Object.fromEntries(from.map((x) => { var _b, _c; return [x, (_c = (_b = rules.spells.get(x)) === null || _b === void 0 ? void 0 : _b.n) !== null && _c !== void 0 ? _c : x]; })), spells: true } });
    }
    const rec = rules.spells.get(id);
    if (!rec || rec.lvl !== raw.scroll)
        c.no('bad', raw.scroll ? `На этом свитке заклинание ${raw.scroll} круга` : 'На этом свитке заговор');
    const mine = sh.spellcasting.filter((x) => { var _b; return onList(c.h, rec, (_b = castOf(rules, x.cls, sh.subs[x.cls])) === null || _b === void 0 ? void 0 : _b.list, x.adds); });
    if (!mine.length && ((_e = sh.x) === null || _e === void 0 ? void 0 : _e.anyitem))
        mine.push(...(sh.spellcasting.length ? sh.spellcasting : [{ mod: 0 }]));
    if (!mine.length)
        c.no('unreadable', `«${rec.n}» нет в списках заклинаний ваших классов: для вас это нечитаемая шифровка. Отдайте свиток тому, чей это список`);
    return { rec, mine };
}
function scrollRun(c, raw, plan, view, opts, said) {
    var _b;
    const sh = c.sheet();
    const { rec } = plan;
    const top = Math.max(0, ...sh.slots.filter((s) => s.max > 0).map((s) => s.lvl), ((_b = sh.pact) === null || _b === void 0 ? void 0 : _b.n) ? sh.pact.lvl : 0);
    const out = { spell: rec.id, lvl: rec.lvl, did: 'cast' };
    c.out.scroll = out;
    if (rec.lvl > top) {
        const best = [...plan.mine].sort((x, y) => y.mod - x.mod)[0];
        const dc = 10 + rec.lvl;
        const e = c.d20({ kind: 'check', ab: best.ab }, { of: raw.id, dc });
        out.roll = e.id;
        out.dc = dc;
        if (e.total < dc) {
            out.did = 'failed';
            return;
        }
    }
    c.viaAct = { slot: rec.lvl, item: view === null || view === void 0 ? void 0 : view.item, thing: thingFrom(c, view), dc: SCROLL_DC[rec.lvl], atk: SCROLL_ATK[rec.lvl], scroll: true };
    try {
        cast(c, { t: 'cast', spell: rec.id, opts: ownSpell(opts), ...said });
    }
    finally {
        c.viaAct = null;
    }
}
function storePlan(c, raw, view, opts) {
    var _b, _c, _e, _f;
    const rules = c.rules;
    const s = raw.store;
    const it = (view === null || view === void 0 ? void 0 : view.item) ? (((_b = c.h.bag) === null || _b === void 0 ? void 0 : _b.items) || []).find((x) => x.uid === view.item) : null;
    const sh = c.sheet();
    const said = s.again && c.fight ? (((_c = c.st.turn.used) === null || _c === void 0 ? void 0 : _c.spells) || []).filter((x) => x.lvl === 0 && x.id).map((x) => x.id) : null;
    if (said && !said.length)
        c.no('not-now', 'Сначала наложите в этот ход заговор: вещь повторит его');
    const mine = s.again ? new Set(said !== null && said !== void 0 ? said : sh.spells.map((x) => x.id)) : null;
    const slots = s.bySlot ? sh.slotsPay.filter((x) => x.left > 0).map((x) => x.lvl) : null;
    const fits = (x) => !storeWhy(c, s, x) && (!mine || mine.has(x.id)) && (!slots || slots.some((l) => l >= x.lvl));
    const id = (_f = (_e = it === null || it === void 0 ? void 0 : it.sp) !== null && _e !== void 0 ? _e : opts.scroll) !== null && _f !== void 0 ? _f : ((said === null || said === void 0 ? void 0 : said.length) === 1 ? said[0] : undefined);
    if (id === undefined) {
        const from = offered(rules.spells).filter(fits).map((x) => x.id);
        c.no('need', it ? 'Какое заклинание хранится в вещи?' : 'Какое заклинание накладываете?', { need: { field: 'scroll', n: it ? 'Заклинание в вещи' : 'Заклинание', from, words: Object.fromEntries(from.map((x) => { var _b, _c; return [x, (_c = (_b = rules.spells.get(x)) === null || _b === void 0 ? void 0 : _b.n) !== null && _c !== void 0 ? _c : x]; })), spells: true } });
    }
    const rec = rules.spells.get(id);
    if (!rec)
        c.no('unknown', 'Такого заклинания нет в правилах');
    const why = storeWhy(c, s, rec);
    if (why)
        c.no('bad', why);
    if (mine && !mine.has(rec.id))
        c.no('bad', said ? `«${rec.n}» вы в этот ход не накладывали: вещь повторяет только наложенный заговор` : 'Вещь повторяет только ваш заговор');
    if (slots) {
        const from = slots.filter((l) => l >= rec.lvl);
        if (opts.slot === undefined && from.length)
            c.no('need', 'Какой ячейкой?', { need: { field: 'slot', n: 'Круг ячейки', from } });
        if (opts.slot !== undefined && opts.slot < rec.lvl)
            c.no('bad', `«${rec.n}» — ${rec.lvl} круг: нужна ячейка не ниже`);
    }
    return { rec, it };
}
function storeRun(c, raw, plan, view, opts, said) {
    var _b, _c;
    const sh = c.sheet();
    const { rec, it } = plan;
    const out = { spell: rec.id, lvl: rec.lvl, did: 'cast' };
    c.out.stored = out;
    const gone = () => {
        if (it && it.sp !== undefined && !raw.store.keep) {
            delete it.sp;
            c.dirty();
        }
    };
    if (raw.store.check) {
        const top = Math.max(0, ...sh.slots.filter((s) => s.max > 0).map((s) => s.lvl), ((_b = sh.pact) === null || _b === void 0 ? void 0 : _b.n) ? sh.pact.lvl : 0);
        const best = [...sh.spellcasting].sort((x, y) => y.mod - x.mod)[0];
        if (rec.lvl > top && best) {
            const dc = 10 + rec.lvl;
            const e = c.d20({ kind: 'check', ab: best.ab }, { of: raw.id, dc });
            out.roll = e.id;
            out.dc = dc;
            if (e.total < dc) {
                out.did = 'failed';
                gone();
                return;
            }
        }
    }
    c.viaAct = { slot: raw.store.bySlot ? opts.slot : Math.max(rec.lvl, raw.slot === undefined ? 0 : c.num(raw.slot)), item: view === null || view === void 0 ? void 0 : view.item, thing: thingFrom(c, view), ab: (_c = view === null || view === void 0 ? void 0 : view.ab) !== null && _c !== void 0 ? _c : raw.ab, dc: raw.dc, atk: raw.hit, scroll: true };
    try {
        cast(c, { t: 'cast', spell: rec.id, opts: ownSpell(opts), ...said });
    }
    finally {
        c.viaAct = null;
    }
    gone();
}
function cureConds(c, list, keys, whole) {
    var _b;
    const done = [];
    for (const x of cureList(c.st, list)) {
        if (keys && !keys.includes(x.key))
            continue;
        if (x.id === 'disease')
            illOff(c, { n: x.by });
        else if (cureList(c.st, [x.id]).some((y) => y.key === x.key))
            condOff(c, { id: x.id, by: (_b = x.by) !== null && _b !== void 0 ? _b : null });
        done.push(x.id);
    }
    if (list.includes('exhaustion') && c.st.exh && (!keys || keys.includes('exhaustion'))) {
        condOff(c, { t: 'cond.off', id: 'exhaustion', n: keys && !whole ? 1 : c.st.exh });
        done.push('exhaustion');
    }
    return [...new Set(done)];
}
function cureWhat(c, raw, opts) {
    var _b;
    const step = (_b = (raw.pay || []).find((p) => p.step)) === null || _b === void 0 ? void 0 : _b.step;
    const all = cureList(c.st, raw.cure).map((x) => x.key);
    if (opts.what === undefined)
        return step && Number.isInteger(opts.n) ? all.slice(0, opts.n / step) : undefined;
    const want = [...new Set(([]).concat(opts.what))];
    if (!want.length || want.some((k) => !all.includes(k)))
        c.no('none', 'Этого на герое уже нет. Отметьте, что снять');
    if (step && opts.n !== want.length * step)
        c.no('bad', `Каждый яд и каждая болезнь стоят ${step} из запаса: нужно ${want.length * step}`);
    return want;
}
function spellsOnMe(c) {
    const st = c.st;
    const mine = (a) => { const r = c.rules.spells.get(a.id); return !!ownEff(r) && !ownEff(r).foe && !ownEff(r).caster && onSelf(r, a); };
    const acts = (st.act || []).filter((a) => (a.src === 'spell' ? mine(a) : a.src === 'other' && !a.gift));
    return [
        ...acts.map((a) => { var _b; return ({ key: a.id, n: ((_b = c.rules.spells.get(a.src === 'spell' ? a.id : a.spell)) === null || _b === void 0 ? void 0 : _b.n) || a.n || a.id, end: () => (a.conc ? breakConc(c, 'drop') : endAct(c, a)) }); }),
        ...cureList(st, Object.keys(D.CONDITIONS)).filter((x) => x.id !== 'exhaustion' && !['prone', 'grappled'].includes(x.id)).map((x) => ({ key: x.key, n: `Состояние от заклинания: ${x.n}`, end: () => cureConds(c, [x.id], [x.key]) })),
    ];
}
function spellPick(c, list, opts) {
    const one = list.length === 1 ? list[0] : list.find((x) => x.key === opts.what);
    return one || c.no('need', 'Какое заклинание закончить?', { need: { field: 'what', n: 'Что снять', from: list.map((x) => x.key), words: Object.fromEntries(list.map((x) => [x.key, x.n])) } });
}
function cureOne(c, rec, opts, ally) {
    const all = ally
        ? (allyGet(c, ally).cond || []).filter((x) => rec.cure.includes(x)).map((x) => { var _b; return ({ key: x, n: (_b = D.CONDITIONS[(x)]) !== null && _b !== void 0 ? _b : x }); })
        : [...cureList(c.st, rec.cure), ...(rec.cure.includes('exhaustion') && c.st.exh ? [{ key: 'exhaustion', n: rec.cureOne === 'all' ? 'Истощение: все ступени' : 'Истощение: одна ступень' }] : [])];
    if (all.length < 2)
        return all.length ? [all[0].key] : undefined;
    if (opts.what !== undefined && all.some((x) => x.key === opts.what))
        return [opts.what];
    return c.no('need', 'От чего избавить? Снимается что-то одно', { need: { field: 'what', n: 'Что снять', from: all.map((x) => x.key), words: Object.fromEntries(all.map((x) => [x.key, x.n])) } });
}
function spendCharge(c, a) {
    var _b, _c, _e;
    const rec = actRec(c.rules, a);
    if ((_b = rec === null || rec === void 0 ? void 0 : rec.eff) === null || _b === void 0 ? void 0 : _b.stay) {
        const o2 = { ...(a.opts || {}), spent: true };
        if (((_c = c.hit) === null || _c === void 0 ? void 0 : _c.foe) && c.hit.foe !== OTHER && !o2.foe)
            markOn(c, a.id, c.hit.foe, o2);
        a.opts = o2;
        c.out.spent = 'stay';
        c.dirty();
        return;
    }
    if (a.conc && ((_e = c.st.conc) === null || _e === void 0 ? void 0 : _e.id) === a.id)
        breakConc(c);
    else
        endAct(c, a);
    c.out.spent = 'end';
}
function guestsOf(c, raw, list) {
    if (list === undefined)
        return undefined;
    if (!Array.isArray(list) || list.some((x) => typeof x !== 'string' || !x.trim()))
        c.no('bad', 'Отметьте, кого берёте с собой');
    const g = raw.eff.guests;
    const max = c.sheet().feats.some((f) => f.id === g.feat) ? g.n : 0;
    const who = [...new Set(list.map((x) => x.trim().slice(0, 40)))];
    if (who.length > max)
        c.no('too-many', max ? `С собой можно взять не больше ${max}. Снимите лишние отметки` : 'Брать с собой других можно с 10 уровня колдуна. Войдите без них');
    return who.length ? who : undefined;
}
export function actLeave(c, cmd) {
    var _b, _c;
    const a = actOf(c.st, cmd);
    const eff = a && ((_b = actRec(c.rules, a)) === null || _b === void 0 ? void 0 : _b.eff);
    if ((eff === null || eff === void 0 ? void 0 : eff.quit) && cmd.who === undefined) {
        c.spend(eff.quit, { quit: true });
        endAct(c, a);
        return;
    }
    const g = eff === null || eff === void 0 ? void 0 : eff.guests;
    if (!g)
        c.no('none', 'Герой сейчас не внутри');
    const in_ = ((_c = a.opts) === null || _c === void 0 ? void 0 : _c.who) || [];
    if (cmd.who !== undefined && (!Array.isArray(cmd.who) || !cmd.who.length || cmd.who.some((x) => !in_.includes(x))))
        c.no('bad', 'Отметьте, кого выпустить');
    c.spend('bonus');
    if (cmd.who === undefined) {
        endAct(c, a);
        return;
    }
    const left = in_.filter((x) => !cmd.who.includes(x));
    const { who: _w, ...rest } = a.opts;
    const opts = { ...rest, ...(left.length ? { who: left } : {}) };
    c.st.act = c.st.act.map((x) => {
        if (x !== a)
            return x;
        const { opts: _o, ...y } = x;
        return Object.keys(opts).length ? { ...y, opts } : y;
    });
    c.dirty();
}
function payText(c, list) {
    const sh = c.sheet();
    return list.map((p) => { var _b, _c, _e, _f, _g; return (p.res === 'sorcery-points' ? `${p.n} ед. чародейства` : p.res ? `${(_b = p.n) !== null && _b !== void 0 ? _b : 1} — «${((_e = (_c = sh.res) === null || _c === void 0 ? void 0 : _c[p.res]) === null || _e === void 0 ? void 0 : _e.n) || ((_g = (_f = c.rules.acts.get(p.res)) === null || _f === void 0 ? void 0 : _f.a) === null || _g === void 0 ? void 0 : _g.n) || 'запас'}»` : p.slot !== undefined ? (typeof p.slot === 'number' && p.slot > 1 ? `ячейка ${p.slot} круга или выше` : 'ячейка') : 'цена'); }).join(', ');
}
const rollList = (c, list) => ({ from: list.map((x) => x.id), words: Object.fromEntries(list.map((x) => { var _b, _c; return [x.id, `${((_b = c.rules.spells.get(x.of)) === null || _b === void 0 ? void 0 : _b.n) || ((_c = c.rules.acts.get(x.of)) === null || _c === void 0 ? void 0 : _c.a.n) || 'Бросок'}: ${x.total}`]; })) });
function rerollHeal(c, opts) {
    var _b;
    const log = c.h.log || [];
    const e = opts.roll !== undefined ? log.find((x) => x.id === opts.roll) : rollsOf(c, opts).find((x) => x.kind === 'heal');
    if (!e || e.kind !== 'heal')
        c.no('need', 'Какой бросок лечения перебросить?', { need: { field: 'roll', n: 'Бросок лечения', ...rollList(c, log.filter((x) => x.kind === 'heal')) } });
    if (e.re && ((_b = e.rerolledBy) === null || _b === void 0 ? void 0 : _b.includes('heal')))
        c.no('once', 'Этот бросок лечения уже перебрасывали: второй раз нельзя');
    const idx = Array.isArray(opts.dice) ? opts.dice : e.dice.map((_x, i) => i);
    if (!idx.length)
        c.no('nothing', 'Все кости лечения выпали не ниже среднего: перебрасывать нечего');
    const was = e.total;
    for (const i of idx) {
        const old = e.dice[i];
        if (!old)
            c.no('bad', 'Такого кубика в броске нет');
        e.dice[i] = { d: old.d, v: rollDie(old.d, c.src), was: old.v };
    }
    e.re = (e.re || 0) + 1;
    e.rerolledBy = [...(e.rerolledBy || []), 'heal'];
    retotal(e);
    c.emitRoll(e, true);
    c.h.log = [...log];
    c.out.roll = e.id;
    c.out.after = rollMoved(c, e, was);
}
const ROLL_IF = new Set(['type', 'school', 'lvl', 'has', 'time', 'spell', 'cls', 'atk', 'weapon', 'ab', 'prof']);
function ifText(c, cond) {
    var _b, _c, _e;
    const ours = (k) => { var _b; return !ROLL_IF.has(k) && (k === 'foe' || ((_b = D.IF[k]) === null || _b === void 0 ? void 0 : _b.kind) !== 'ask'); };
    const worn = (eq) => { var _b, _c; const x = (((_b = c.h.bag) === null || _b === void 0 ? void 0 : _b.items) || []).find((y) => y.eq === eq); return x && c.rules.items.get((_c = x.id) !== null && _c !== void 0 ? _c : x.base); };
    const armor = (_e = (_c = (_b = worn('armor')) === null || _b === void 0 ? void 0 : _b.armor) === null || _c === void 0 ? void 0 : _c.cat) !== null && _e !== void 0 ? _e : 'none';
    const met = (raw) => {
        const t = raw.trim(), neg = t.startsWith('!'), [k, v] = (neg ? t.slice(1) : t).split(':');
        const ok = k === 'shield' ? !!worn('shield') : k === 'armor' ? v.split('|').some((x) => x === armor || (x === 'any' && armor !== 'none')) : k === 'turn' && c.st.turn && (v === 'own' || v === 'other') ? !!c.st.turn.me === (v === 'own') : undefined;
        return ok !== undefined && ok !== neg;
    };
    const list = cond.split(' & ').filter((raw) => ours(raw.trim().replace(/^!/, '').split(':')[0]));
    const left = list.filter((raw) => !met(raw));
    return (left.length ? left : list).map((raw) => {
        var _b, _c, _e, _f, _g;
        const t = raw.trim();
        const neg = t.startsWith('!');
        const [k, v] = (neg ? t.slice(1) : t).split(':');
        if (k === 'mode') {
            const [m, o] = v.split('=');
            const md = (_b = c.rules.modes.get(m)) === null || _b === void 0 ? void 0 : _b.m;
            const on = (_e = (_c = md === null || md === void 0 ? void 0 : md.opts.find((x) => x.id === o)) === null || _c === void 0 ? void 0 : _c.n) !== null && _e !== void 0 ? _e : o;
            return `выберите «${on}» (${((_f = md === null || md === void 0 ? void 0 : md.n) !== null && _f !== void 0 ? _f : 'режим').toLowerCase()}) в «Отдыхе»`;
        }
        if (k === 'hp' && v === 'temp')
            return neg ? 'нужно, чтобы временных хитов не было' : 'нужны временные хиты';
        if (k === 'hp' && v === 'under')
            return 'только когда хитов меньше половины';
        if (k === 'hp' && v === 'half')
            return 'только когда хитов не больше половины';
        if (k === 'armor' && v === 'none')
            return neg ? 'нужен доспех' : 'снимите доспех';
        if (k === 'armor') {
            const has = v.split('|');
            const bad = ['light', 'medium', 'heavy'].filter((x) => (has.includes(x) || has.includes('any')) === neg);
            const word = { light: 'лёгкий', medium: 'средний', heavy: 'тяжёлый' };
            const say = (l) => l.map((x) => (word)[x]).join(' или ');
            return has.includes('none') || neg ? `снимите ${bad.length === 3 ? '' : say(bad) + ' '}доспех` : `наденьте ${bad.length ? say(['light', 'medium', 'heavy'].filter((x) => !bad.includes(x))) + ' ' : ''}доспех`;
        }
        if (k === 'shield')
            return neg ? 'уберите щит' : 'возьмите щит';
        const nm = (id) => { var _b, _c, _e, _f, _g, _h, _j, _k, _l; return `«${((_b = c.rules.spells.get(id)) === null || _b === void 0 ? void 0 : _b.n) || ((_e = (_c = c.rules.acts.get(id)) === null || _c === void 0 ? void 0 : _c.a) === null || _e === void 0 ? void 0 : _e.n) || ((_h = (_g = (_f = c.rules.items) === null || _f === void 0 ? void 0 : _f.get) === null || _g === void 0 ? void 0 : _g.call(_f, id)) === null || _h === void 0 ? void 0 : _h.n) || ((_l = (_k = (_j = c.rules.creatures) === null || _j === void 0 ? void 0 : _j.get) === null || _k === void 0 ? void 0 : _k.call(_j, id)) === null || _l === void 0 ? void 0 : _l.n) || id}»`; };
        const vals = (v || '').split('|');
        if (k === 'gear')
            return `${neg ? 'снимите' : (v || '').split('|').some((id) => { var _b; return (_b = c.rules.items.get(id)) === null || _b === void 0 ? void 0 : _b.attune; }) ? 'наденьте и настройте' : 'наденьте'} ${(v || '').split('|').slice(0, 2).map((id) => { var _b; return `«${((_b = c.rules.items.get(id)) === null || _b === void 0 ? void 0 : _b.n) || id}»`; }).join(' или ')}${(v || '').split('|').length > 2 ? ' (подойдёт любая из таких вещей)' : ''}`;
        if (k === 'bag')
            return neg ? `уберите из сумки ${vals.map(nm).join(' и ')}` : `нужно с собой: ${vals.map(nm).join(' или ')}. Положите вещь в сумку`;
        if (k === 'form')
            return neg ? 'снимите облик' : 'только в облике зверя';
        if (k === 'conc')
            return neg ? 'нужна свободная концентрация' : 'только при концентрации';
        if (k === 'sum')
            return neg ? `пока рядом ${vals.map(nm).join(' или ')}, нельзя` : `сначала призовите: ${vals.map(nm).join(' или ')}`;
        const zero = k === 'act' && !neg ? vals.find((id) => { var _b, _c, _e; return (_e = (_c = (_b = c.rules.acts.get(id)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.eff) === null || _e === void 0 ? void 0 : _e.onZero; }) : undefined;
        if (zero)
            return `сначала уменьшите урон до 0 умением ${nm(zero)} в «Меня ранили»`;
        if (k === 'paid' && vals.includes('attack'))
            return neg ? 'только не ударом действия «Атака»' : 'только ударом действия «Атака», а не бонусным действием';
        if (k === 'did')
            return `сначала примените ${vals.map(nm).join(' или ')}: это вместе с ним, один раз`;
        if (k === 'turn' && v === 'fight')
            return 'только в бою';
        if (k === 'act')
            return neg ? `пока действует ${vals.map(nm).join(' или ')}, нельзя` : `сначала включите ${vals.map(nm).join(' или ')}`;
        if (k === 'paid')
            return neg ? `не ударами умения ${vals.map(nm).join(' или ')}` : `сначала примените ${vals.map(nm).join(' или ')}: это вместе с его ударами`;
        if (k === 'turn')
            return v === 'round1' ? (neg ? 'только после первого раунда боя' : 'только в первом раунде боя') : v === 'first' ? (neg ? 'только не в первый ход боя' : 'только в свой первый ход боя') : v === 'own' ? (neg ? 'только не в свой ход' : 'только в свой ход') : (neg ? 'только в свой ход' : 'только в чужой ход');
        if (k === 'foe')
            return `${neg ? 'цель — не та' : 'выберите цель'}, на ком ${vals.map(nm).join(' или ')}`;
        if (k === 'cond')
            return `${neg ? 'только без состояния' : 'только в состоянии'} ${vals.map((x) => `«${D.CONDITIONS[(x)] || x}»`).join(' или ')}`;
        if (k === 'see')
            return 'источник состояния должен быть в поле зрения';
        if (k === 'hp' && v === 'zero')
            return neg ? 'только пока хитов больше 0' : 'только при 0 хитов';
        if (k === 'with')
            return `только этой вещью: ${vals.map(nm).join(' или ')}`;
        if (k === 'wield') {
            const W = ({ melee: 'рукопашное оружие в руке', guard: 'щит или оружие в руке', kensei: 'рукопашное оружие кэнсэя в руке', ranged: 'дальнобойное оружие в руке', one: 'оружие в одной руке', two: 'оружие двумя руками', dual: 'по рукопашному оружию в каждой руке', none: 'пустые руки' });
            return `${neg ? 'нужно не' : 'нужно'}: ${vals.map((x) => W[x] || nm(x)).join(' или ')}`;
        }
        return ((_g = D.IF[k]) === null || _g === void 0 ? void 0 : _g.n) || t;
    }).join(', ');
}
function ifGo(c, cond) {
    var _b, _c, _e;
    const sh = c.sheet();
    const on = new Set((c.st.act || []).map((x) => x.id));
    for (const raw of String(cond).split(' & ')) {
        const t = raw.trim();
        const neg = t.startsWith('!');
        const [k, v] = (neg ? t.slice(1) : t).split(':');
        const vals = (v || '').split('|');
        if (k === 'did')
            return 'act:' + ((_b = vals.find((id) => sh.acts.some((a) => a.id === id))) !== null && _b !== void 0 ? _b : vals[0]);
        if (k === 'turn' && v === 'fight') {
            if (!c.st.turn)
                return 'fight.start';
            continue;
        }
        if (k === 'turn') {
            const mine = !!((_c = c.st.turn) === null || _c === void 0 ? void 0 : _c.me);
            const want = (v === 'own') !== neg;
            if (want && !mine)
                return c.st.turn ? 'turn.start' : 'fight.start';
            if (!want && mine)
                return 'turn.end';
        }
        if (k === 'cond' && vals.some((x) => sh.cond.includes(x)) === neg)
            return 'cond';
        if (k === 'act' && !neg && vals.some((id) => { var _b, _c, _e; return (_e = (_c = (_b = c.rules.acts.get(id)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.eff) === null || _e === void 0 ? void 0 : _e.onZero; }))
            return 'hp.damage';
        if (k === 'bag' && !neg && !(((_e = c.h.bag) === null || _e === void 0 ? void 0 : _e.items) || []).some((x) => vals.includes(x.id) || vals.includes(x.base)))
            return 'bag';
        if (k === 'form' && !!c.st.form === neg)
            return neg ? 'form.leave' : 'form.take';
        if (k === 'conc' && !!c.st.conc === neg)
            return neg ? 'conc' : 'cast';
        if (k === 'hp')
            return 'hp.damage';
        if (k === 'sum' && !neg && !(c.st.sum || []).some((x) => vals.includes(x.id) || vals.includes(x.via))) {
            const by = sh.acts.find((a) => { var _b, _c; return vals.includes(a.id) || [].concat((_c = (_b = a.summon) === null || _b === void 0 ? void 0 : _b.creature) !== null && _c !== void 0 ? _c : []).some((x) => vals.includes(x)); });
            return by ? 'act:' + by.id : 'cast';
        }
        if (k === 'act' && neg && vals.some((x) => on.has(x)))
            return 'act:' + vals.find((x) => on.has(x));
        if (k === 'act' && !neg && !vals.some((x) => on.has(x)) && vals.some((x) => c.rules.spells.has(x)))
            return 'cast';
        if (k === 'armor' || k === 'shield' || k === 'wield' || k === 'with')
            return 'item.wear';
        if (k === 'foe')
            return 'foe';
    }
    return 'again';
}
const formTypes = (raw) => { var _b, _c, _e; return (_c = (_b = raw.form.from) === null || _b === void 0 ? void 0 : _b.types) !== null && _c !== void 0 ? _c : (((_e = raw.form.from) === null || _e === void 0 ? void 0 : _e.type) ? [raw.form.from.type] : []); };
const formType = (raw, x) => !formTypes(raw).length || formTypes(raw).includes(x.type);
export function formBeasts(rules, raw, f = {}) {
    return beings(rules, raw.form.from).filter((x) => {
        var _b, _c, _e, _f, _g;
        return formType(raw, x) && !isSwarm(x) && x.cr !== null && ((_b = x.cr) !== null && _b !== void 0 ? _b : 0) <= ((_c = f.cr) !== null && _c !== void 0 ? _c : 0) &&
            (f.swim || !((_e = x.speed) === null || _e === void 0 ? void 0 : _e.swim)) && (f.fly || !((_f = x.speed) === null || _f === void 0 ? void 0 : _f.fly)) && (!((_g = raw.form.from) === null || _g === void 0 ? void 0 : _g.only) || raw.form.from.only.includes(x.id));
    });
}
function formPick(c, raw, view, id) {
    var _b, _c, _e, _f;
    const f = (view === null || view === void 0 ? void 0 : view.form) || {};
    id = versionOf(c.rules, id, raw.form.from);
    if (!id) {
        const from = formBeasts(c.rules, raw, f).map((x) => x.id);
        c.no('need', 'В кого превратиться?', { need: { field: 'creature', n: 'Зверь', from } });
    }
    const x = c.rules.creatures.get(id);
    if (!x)
        c.no('none', 'Такого существа нет в правилах');
    if (!formType(raw, x))
        c.no('form-type', `«${raw.n}» превращает только в такой вид: ${formTypes(raw).map((t) => (D.CREATURE_TYPES[t] || t).toLowerCase()).join(', ')}`);
    if (isSwarm(x))
        c.no('form-type', `«${x.n}» — это много существ, а облик бывает только одним`);
    if (x.cr === null)
        c.no('form-type', `«${x.n}» бывает только призванным, в него не превращаются. Выберите другого`);
    if (((_b = x.cr) !== null && _b !== void 0 ? _b : 0) > ((_c = f.cr) !== null && _c !== void 0 ? _c : 0))
        c.no('form-cr', `«${x.n}» слишком сильный: можно с показателем опасности до ${f.cr}`);
    if (((_e = x.speed) === null || _e === void 0 ? void 0 : _e.swim) && !f.swim)
        c.no('form-swim', 'Зверя с плаванием можно с 4 уровня');
    if (((_f = x.speed) === null || _f === void 0 ? void 0 : _f.fly) && !f.fly)
        c.no('form-fly', 'Зверя с полётом можно с 8 уровня');
}
function formFull(c) {
    c.dirty();
    const f = c.sheet().form;
    if (f && !f.missing && c.st.form.hp)
        c.st.form.hp.cur = Math.min(c.st.form.hp.cur, f.hp.max);
}
function enterForm(c, raw, view, id) {
    var _b, _c, _e;
    id = versionOf(c.rules, id, raw.form.from);
    const x = c.rules.creatures.get(id);
    const hp = (_b = x.hpAvg) !== null && _b !== void 0 ? _b : Math.floor(average(x.hp, () => 0));
    const hours = (_c = view === null || view === void 0 ? void 0 : view.form) === null || _c === void 0 ? void 0 : _c.hours;
    const own = typeof raw.form.thp === 'string';
    const f = { id, via: raw.id, ...(own ? {} : { hp: { cur: hp, temp: 0 } }) };
    if (hours)
        f.left = durText(Math.floor(hours * 3600));
    c.st.form = f;
    bodyResOff(c, id);
    c.emit('form.in', { creature: id });
    if (own)
        tempBy(c, hp + ((_e = raw.form.more) !== null && _e !== void 0 ? _e : 0));
    formFull(c);
}
export function spellFormPick(c, rec, id, cr, again = false) {
    var _b, _c, _e, _f, _g;
    if (c.st.form && !again)
        c.no('form', 'Герой уже в облике. Сначала снимите облик', { go: 'form.leave' });
    if (id && id === ((_b = c.viaAct) === null || _b === void 0 ? void 0 : _b.creature))
        return;
    const f = rec.form;
    id = versionOf(c.rules, id, f.from);
    const max = Math.min(cr !== null && cr !== void 0 ? cr : Infinity, Number(c.num(f.cr, { kind: 'spell', id: rec.id })) || 0);
    const fits = (x) => { var _b, _c, _e, _f; return (!((_b = f.from) === null || _b === void 0 ? void 0 : _b.type) || x.type === f.from.type) && !isSwarm(x) && !(((_c = f.from) === null || _c === void 0 ? void 0 : _c.not) || []).includes(x.type) && !(((_e = f.from) === null || _e === void 0 ? void 0 : _e.notSize) || []).includes(x.size) && (!((_f = f.from) === null || _f === void 0 ? void 0 : _f.only) || f.from.only.includes(x.id)); };
    const what = `${((_c = f.from) === null || _c === void 0 ? void 0 : _c.type) ? (D.CREATURE_TYPES[f.from.type] || 'существо').toLowerCase() : 'существо'}${((_e = f.from) === null || _e === void 0 ? void 0 : _e.notSize) ? ' Большого размера или меньше' : ''}`;
    if (!id) {
        const from = beings(c.rules, f.from).filter((x) => { var _b; return fits(x) && x.cr !== null && ((_b = x.cr) !== null && _b !== void 0 ? _b : 0) <= max; }).map((x) => x.id);
        c.no('need', 'В кого превратиться?', { need: { field: 'creature', n: `${what[0].toUpperCase()}${what.slice(1)} с показателем опасности до ${max}`, from } });
    }
    const x = c.rules.creatures.get(id);
    if (!x)
        c.no('none', 'Такого существа нет в правилах');
    if (isSwarm(x))
        c.no('form-type', `«${x.n}» — это много существ, а облик бывает только одним`);
    if (!fits(x))
        c.no('form-type', ((_f = f.from) === null || _f === void 0 ? void 0 : _f.type) ? `«${rec.n}» превращает только в такой вид: ${what}` : `«${rec.n}» не превращает в ${(D.CREATURE_TYPES[x.type] || x.type).toLowerCase()}`);
    if (x.cr === null)
        c.no('form-type', `«${x.n}» бывает только призванным, в него не превращаются. Выберите другого`);
    if (((_g = x.cr) !== null && _g !== void 0 ? _g : 0) > max)
        c.no('form-cr', `«${x.n}» слишком сильный: можно с показателем опасности до ${max}${f.cr === 'lvl' && cr === undefined ? ' (ваш уровень)' : ''}`);
}
export function spellFormEnter(c, rec, id, again = false) {
    var _b, _c, _e, _f, _g;
    if (id !== ((_b = c.viaAct) === null || _b === void 0 ? void 0 : _b.creature))
        id = versionOf(c.rules, id, rec.form.from);
    const x = c.rules.creatures.get(id);
    const full = (_c = x.hpAvg) !== null && _c !== void 0 ? _c : Math.floor(average(x.hp, () => 0));
    const own = typeof rec.form.thp === 'string';
    const hp = again && rec.form.kind === 'shape' ? Math.min(full, (_f = (_e = c.st.form.hp) === null || _e === void 0 ? void 0 : _e.cur) !== null && _f !== void 0 ? _f : full) : full;
    c.st.form = { id, via: rec.id, ...(own ? {} : { hp: { cur: hp, temp: 0 } }), ...(((_g = c.viaAct) === null || _g === void 0 ? void 0 : _g.formKind) ? { kind: c.viaAct.formKind } : {}) };
    bodyResOff(c, id);
    c.emit('form.in', { creature: id });
    if (own && !again)
        tempBy(c, full, rec.id, rec.id);
    formFull(c);
}
export function formEnter(c, cmd) {
    use(c, { t: 'use', act: cmd.via, opts: { creature: cmd.creature } });
}
export function formLeave(c) {
    var _b, _c, _e, _f, _g, _h;
    if (!c.st.form)
        c.no('none', 'Герой и так в своём облике');
    if (c.rules.spells.get(c.st.form.via)) {
        if (((_b = c.st.conc) === null || _b === void 0 ? void 0 : _b.id) === c.st.form.via) {
            breakConc(c, 'drop');
            return;
        }
        if ((_c = c.rules.spells.get(c.st.form.via).form) === null || _c === void 0 ? void 0 : _c.leave)
            c.spend(c.rules.spells.get(c.st.form.via).form.leave);
        formOff(c);
        return;
    }
    c.spend((_h = (_g = (_f = (_e = c.rules.acts.get(c.st.form.via)) === null || _e === void 0 ? void 0 : _e.a) === null || _f === void 0 ? void 0 : _f.form) === null || _g === void 0 ? void 0 : _g.leave) !== null && _h !== void 0 ? _h : 'bonus');
    formOff(c);
}
export function formGear(c, cmd) {
    const b = c.sheet().body;
    if (!c.st.form || !b)
        c.no('none', 'Герой в своём облике');
    if (!b.ask)
        c.no('melt', `В облике «${b.n}» вещи слились с телом: так действует заклинание`);
    c.st.form.gear = cmd.on ? 'on' : 'melt';
    c.dirty();
}
export function charmedBy(c, vs) {
    if (!vs)
        return;
    const ch = (c.st.cond || []).find((x) => x.id === 'charmed' && x.by === vs);
    if (ch)
        c.no('charmed', `Герой очарован «${vs}»: вредить ему нельзя. Выберите другую цель`);
}
