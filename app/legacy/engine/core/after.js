// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/after.js
import { foesOf, hurtSum, foeShift } from './foes.js';
import { healBy } from './life.js';
import { shiftAlly } from './allies.js';
export function retotal(e) {
    e.total = Math.max(0, e.dice.reduce((s, x) => s + (e.min && x.v < e.min ? e.min : x.v), 0) + (e.mod || 0));
    return e.total;
}
export const mineOf = (sh, e) => e.total + (sh.healMax ? e.dice.reduce((s, x) => s + (x.d - x.v), 0) : 0);
export function healTo(e, self, allies) {
    if (self !== undefined)
        e.to = { ...(e.to || {}), self };
    if (allies === null || allies === void 0 ? void 0 : allies.length)
        e.to = { ...(e.to || {}), allies: allies.map((x) => ({ id: x.ally, n: x.n })) };
}
function healGain(gain, old, now) {
    return gain < old ? Math.min(gain, now) : now;
}
function selfDown(c, n) {
    const st = c.st;
    const sh = c.sheet();
    const hp = st.form && sh.form && !sh.form.missing ? st.form.hp : st.hp;
    const before = hp.cur;
    hp.cur = Math.max(1, before - n);
    c.emit('hp.heal', { n: hp.cur - before });
    c.dirty();
}
export function rollMoved(c, e, old) {
    var _a;
    const out = { roll: e.id, was: old, total: e.total };
    if (e.total === old || !e.to)
        return out;
    if (e.kind === 'heal') {
        if (e.to.self !== undefined) {
            const g = e.to.self;
            const ng = healGain(g, old, e.total);
            if (ng > g) {
                healBy(c, ng - g);
                e.to.self = g + ((_a = c.out.healed) !== null && _a !== void 0 ? _a : 0);
            }
            else if (ng < g) {
                selfDown(c, g - ng);
                e.to.self = ng;
            }
            out.self = e.to.self - g;
        }
        if (e.to.allies) {
            out.allies = [];
            e.to.allies = e.to.allies.map((a) => {
                const ng = healGain(a.n, old, e.total);
                const d = ng === a.n ? 0 : shiftAlly(c, a.id, ng - a.n);
                out.allies.push({ ally: a.id, n: d });
                return { ...a, n: a.n + d };
            });
        }
        return out;
    }
    if (e.kind === 'dmg' && e.to.foes) {
        const log = c.h.log || [];
        const by = (was) => {
            var _a, _b;
            const m = {};
            for (const id of e.to.ev || [e.id]) {
                const x = log.find((y) => y.id === id);
                if (!x)
                    continue;
                const t = (_b = (_a = x.tags) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : 'none';
                m[t] = (m[t] || 0) + (x === e && was ? old : x.total);
            }
            return m;
        };
        const before = by(true);
        const now = by(false);
        out.foes = [];
        for (const f of e.to.foes) {
            const foe = foesOf(c.st).find((x) => x.id === f.id);
            if (!foe)
                continue;
            const d = hurtSum(foe, now, f).n - hurtSum(foe, before, f).n;
            const r = foeShift(c, f.id, d);
            if (r)
                out.foes.push(r);
        }
    }
    return out;
}
export function rollsOf(c, opts) {
    var _a;
    const log = c.h.log || [];
    const ids = (_a = opts.rolls) !== null && _a !== void 0 ? _a : (opts.roll !== undefined ? [opts.roll] : []);
    return ids.map((id) => log.find((x) => x.id === id)).filter(Boolean);
}
export function lowDice(e) {
    const out = [];
    e.dice.forEach((x, i) => { if (x.v * 2 < x.d + 1 && !x.add)
        out.push(i); });
    return out;
}
