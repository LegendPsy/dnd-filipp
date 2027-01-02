// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/item-off.js
import { actRec } from './ctx.js';
import { onSelf } from './onme.js';
const HANDS = ['main', 'off', 'both', 'shield'];
export function thingOn(rec, it) {
    var _a;
    if (!rec || (((_a = rec.magic) === null || _a === void 0 ? void 0 : _a.attune) && !it.att))
        return false;
    if (rec.when === 'carried')
        return true;
    if (rec.when === 'attuned')
        return !!it.att;
    return rec.when === 'held' ? HANDS.includes(it.eq) : it.eq !== undefined;
}
function bond(rules, a) {
    var _a;
    if (a.src !== 'item')
        return null;
    const own = rules.acts.get(a.id);
    const rec = ((_a = own === null || own === void 0 ? void 0 : own.owner) === null || _a === void 0 ? void 0 : _a.kind) === 'item' ? rules.items.get(own.owner.id) : undefined;
    const act = own === null || own === void 0 ? void 0 : own.a;
    if (!rec || !(act === null || act === void 0 ? void 0 : act.eff) || act.summon || act.eff.foe || act.eff.off === 'stay' || rec.when === 'carried')
        return null;
    if ([].concat(act.pay || []).some((p) => p.item !== undefined))
        return null;
    return onSelf(act, a) ? { rec, off: act.eff.off || 'end' } : null;
}
export const typeBy = (a, st) => { var _a, _b; return (a.typeBy ? (_b = (_a = (st.act || []).find((x) => x.id === a.typeBy)) === null || _a === void 0 ? void 0 : _a.opts) === null || _b === void 0 ? void 0 : _b.type : undefined); };
const bagOf = (hero) => { var _a; return ((_a = hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []; };
const works = (hero, rec) => bagOf(hero).some((it) => it.id === rec.id && thingOn(rec, it));
export function offIdle(hero, rules, a) {
    const b = bond(rules, a);
    return (b === null || b === void 0 ? void 0 : b.off) === 'idle' && !works(hero, b.rec);
}
export function itemOffTidy(c, was, endAct) {
    var _a;
    const st = c.h.state;
    if ((_a = st === null || st === void 0 ? void 0 : st.act) === null || _a === void 0 ? void 0 : _a.length)
        offs(c, was, endAct);
    spent(c, was);
}
function offs(c, was, endAct) {
    var _a, _b, _c, _d, _e, _f;
    const st = c.h.state;
    const old = new Set((((_a = was.state) === null || _a === void 0 ? void 0 : _a.act) || []).map((a) => a.id));
    for (const a of [...st.act]) {
        if (!st.act.includes(a))
            continue;
        if (a.src === 'spell' && ((_c = (_b = actRec(c.rules, a)) === null || _b === void 0 ? void 0 : _b.eff) === null || _c === void 0 ? void 0 : _c.grip)) {
            const held = (h) => bagOf(h).some((it) => { var _a; return HANDS.includes(it.eq) && (((_a = a.opts) === null || _a === void 0 ? void 0 : _a.uid) === undefined || it.uid === a.opts.uid); });
            if (old.has(a.id) && ((_d = a.opts) === null || _d === void 0 ? void 0 : _d.uid) !== undefined && held(was) && !held(c.h))
                endAct(c, a);
            continue;
        }
        if (a.src === 'spell' && ((_e = a.opts) === null || _e === void 0 ? void 0 : _e.worn)) {
            const own = (_f = c.rules.acts.get(a.opts.worn)) === null || _f === void 0 ? void 0 : _f.owner;
            const rec = (own === null || own === void 0 ? void 0 : own.kind) === 'item' ? c.rules.items.get(own.id) : undefined;
            if (rec && old.has(a.id) && works(was, rec) && !works(c.h, rec))
                endAct(c, a);
            continue;
        }
        const b = old.has(a.id) ? bond(c.rules, a) : null;
        if (!b || !works(was, b.rec) || works(c.h, b.rec))
            continue;
        if (b.off === 'idle' ? !bagOf(c.h).some((it) => it.id === b.rec.id) : !c.out.last)
            endAct(c, a);
    }
}
function spent(c, was) {
    var _a, _b, _c, _d;
    for (const a of ((_a = was.state) === null || _a === void 0 ? void 0 : _a.act) || []) {
        const act = a.src === 'spell' && ((_b = a.opts) === null || _b === void 0 ? void 0 : _b.worn) ? c.rules.acts.get(a.opts.worn) : undefined;
        if ((act === null || act === void 0 ? void 0 : act.a.worn) !== 'spent' || (((_c = c.h.state) === null || _c === void 0 ? void 0 : _c.act) || []).some((x) => { var _a; return x.id === a.id && ((_a = x.opts) === null || _a === void 0 ? void 0 : _a.worn) === a.opts.worn; }))
            continue;
        const i = bagOf(c.h).findIndex((it) => { var _a; return it.id === ((_a = act.owner) === null || _a === void 0 ? void 0 : _a.id); });
        if (i < 0)
            continue;
        const { uid } = c.h.bag.items[i], rec = c.rules.items.get((_d = act.owner) === null || _d === void 0 ? void 0 : _d.id);
        c.h.bag.items = c.h.bag.items.map((it, k) => (k === i ? { uid, name: `${rec === null || rec === void 0 ? void 0 : rec.n}, магия ушла` } : it));
        c.out.say = [...(c.out.say || []), { n: rec === null || rec === void 0 ? void 0 : rec.n, v: 'заклинание кончилось, и магия вещи ушла навсегда: теперь это простая вещь' }];
        c.dirty();
    }
}
