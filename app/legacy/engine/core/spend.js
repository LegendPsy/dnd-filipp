// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/spend.js
import { actRec, d20Total } from './ctx.js';
import { endAct, breakConc, concAfterRoll } from './life.js';
import { retotal, rollMoved } from './after.js';
export function spendKeys(e, sh) {
    if (!e)
        return [];
    if (e.kind === 'attack')
        return ['atk.all'];
    if (e.kind === 'check' || e.kind === 'skill' || e.kind === 'init')
        return ['check.all'];
    if (e.kind === 'save')
        return ['save.all'];
    if (e.kind === 'death')
        return ['save.all', 'save.death'];
    if (e.kind === 'dmg') {
        const weapon = ((sh === null || sh === void 0 ? void 0 : sh.attacks) || []).some((x) => (x.with === e.of || x.uid === e.of) && (x.kind === 'weapon' || x.kind === 'unarmed'));
        return weapon ? ['dmg.dice.weapon', 'dmg.weapon'] : [];
    }
    return [];
}
export function spendMods(eff, e, sh) {
    const keys = new Set(spendKeys(e, sh));
    return ((eff === null || eff === void 0 ? void 0 : eff.mods) || []).filter((m) => keys.has(m.k) && m.v !== undefined && (typeof m.v === 'number' || /d/.test(String(m.v))));
}
export function spendable(rules, st) {
    return ((st === null || st === void 0 ? void 0 : st.act) || []).map((a) => ({ a, rec: actRec(rules, a) })).filter((x) => { var _a, _b; return ((_b = (_a = x.rec) === null || _a === void 0 ? void 0 : _a.eff) === null || _b === void 0 ? void 0 : _b.spend) && !x.a.go; });
}
export function thingName(rules, a) {
    var _a, _b, _c, _d, _e;
    const own = a.src === 'item' ? (_b = (_a = rules === null || rules === void 0 ? void 0 : rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, a.id) : undefined;
    const it = ((_c = own === null || own === void 0 ? void 0 : own.owner) === null || _c === void 0 ? void 0 : _c.kind) === 'item' ? (_e = (_d = rules.items) === null || _d === void 0 ? void 0 : _d.get) === null || _e === void 0 ? void 0 : _e.call(_d, own.owner.id) : undefined;
    if (!(it === null || it === void 0 ? void 0 : it.n))
        return '';
    const gone = (own.a.pay || []).some((p) => p.item !== undefined);
    return gone || (it.acts || []).filter((x) => x.eff && !x.spell).length < 2 ? it.n : '';
}
export function spendName(a, rec, rules) {
    return thingName(rules, a) || (rec === null || rec === void 0 ? void 0 : rec.n) || String(a.n || '').replace(/\s*\([^)]*\)$/, '') || a.id;
}
export function spendWord(mods) {
    return mods.map((m) => {
        const s = String(m.v).trim();
        const neg = s.startsWith('-');
        const body = s.replace(/^-/, '').replace(/^1d/, 'к').replace(/(\d+)d/, '$1к');
        return (neg ? '−' : '+') + body;
    }).join(', ');
}
export function effSpend(c, cmd) {
    var _a, _b;
    const st = c.st;
    const a = (st.act || []).find((x) => x.id === cmd.id);
    if (!a)
        c.no('none', 'Этого эффекта на герое уже нет. Отметьте его заново в «Де/бафф»', { go: 'onme' });
    const rec = actRec(c.rules, a);
    const name = spendName(a, rec, c.rules);
    if (!((_a = rec === null || rec === void 0 ? void 0 : rec.eff) === null || _a === void 0 ? void 0 : _a.spend))
        c.no('bad', `«${name}» действует само, тратить его не нужно`);
    if (a.go)
        c.no('done', `«${name}» уже в этом броске`);
    if (cmd.roll === undefined) {
        a.go = true;
        st.act = [...st.act];
        c.emit('act.go', { id: a.id });
        c.dirty();
        return;
    }
    const log = c.h.log || [];
    const e = log.find((x) => x.id === cmd.roll);
    if (!e || e.fail)
        c.no('none', 'Такого броска в журнале нет. Сделайте бросок, потом прибавьте');
    if (e.sum)
        c.no('not-this', `«${name}» дали вам: она прибавляется к вашему броску, а не к броску призванного`);
    const mods = spendMods(rec.eff, e, c.sheet());
    if (!mods.length)
        c.no('not-this', `«${name}» к такому броску не прибавляется`);
    const old = e.total;
    const src = { id: a.id, n: name };
    const plus = c.plusDice(mods.filter((m) => typeof m.v === 'string').map((m) => ({ f: String(m.v), src })));
    const num = mods.filter((m) => typeof m.v === 'number').reduce((s, m) => s + Number(m.v), 0);
    if (e.kind === 'dmg') {
        for (const x of plus)
            e.dice.push({ d: x.d, v: x.neg ? -x.v : x.v, of: a.id });
        e.mod = (e.mod || 0) + num;
        retotal(e);
        c.out.after = rollMoved(c, e, old);
    }
    else {
        e.plus = [...(e.plus || []), ...plus];
        e.mod += plus.reduce((s, x) => s + (x.neg ? -x.v : x.v), 0) + num;
        d20Total(e);
    }
    e.re = (e.re || 0) + 1;
    c.emitRoll(e, true);
    concAfterRoll(c, e);
    c.h.log = [...log];
    c.out.roll = e.id;
    c.out.spent = { id: a.id, n: name, add: e.total - old };
    if (!rec.eff.once)
        return;
    if (a.conc && ((_b = st.conc) === null || _b === void 0 ? void 0 : _b.id) === a.id)
        breakConc(c, 'used');
    else
        endAct(c, a);
}
export function altOpen(sh, raw, cls) {
    var _a;
    if (!(raw === null || raw === void 0 ? void 0 : raw.payAlt))
        return false;
    const lvl = cls ? (_a = sh.levels[cls]) !== null && _a !== void 0 ? _a : 0 : sh.lvl;
    return raw.payAlt.every((p) => {
        var _a;
        if (((_a = p.at) !== null && _a !== void 0 ? _a : 0) > lvl)
            return false;
        if (p.res) {
            const r = sh.res[p.res];
            return !!r && (r.free || r.left >= (typeof p.n === 'number' ? p.n : 1));
        }
        if (p.slot !== undefined)
            return (p.own ? sh.slots : sh.slotsPay).some((s) => s.left > 0 && (p.slot === 'any' || s.lvl >= p.slot));
        return true;
    });
}
