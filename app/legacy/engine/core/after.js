// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/after.js
import { foesOf, hurtSum, foeShift } from './foes.js';
import { healBy } from './life.js';
import { shiftAlly } from './allies.js';
import { hpIn } from './forms.js';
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
    const hp = sh.form && !sh.form.missing ? hpIn(st) : st.hp;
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
export function resultMoved(prev, r) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    if (!(prev === null || prev === void 0 ? void 0 : prev.out) || !((_a = r === null || r === void 0 ? void 0 : r.out) === null || _a === void 0 ? void 0 : _a.after))
        return null;
    const now = new Map((r.events || []).filter((e) => e.t === 'roll' && e.re).map((e) => [String(e.id), e]));
    const out = structuredClone(prev.out);
    const seen = new Set();
    for (const e of prev.events || []) {
        const x = e.t === 'roll' ? now.get(String(e.id)) : undefined;
        if (!x || seen.has(x.id) || x.total === e.total)
            continue;
        seen.add(x.id);
        const t = (_c = (_b = x.tags) === null || _b === void 0 ? void 0 : _b[0]) !== null && _c !== void 0 ? _c : 'none';
        const put = (sum, half) => {
            if (!sum)
                return;
            const d = half ? Math.floor(x.total / 2) - Math.floor(e.total / 2) : x.total - e.total;
            sum.total += d;
            const k = t in (sum.by || {}) ? t : Object.keys(sum.by || {})[0];
            if (k)
                sum.by[k] += d;
        };
        if ((_d = out.apart) === null || _d === void 0 ? void 0 : _d.rolls.includes(e.id))
            put(out.apart);
        if (((_e = out.dmg) === null || _e === void 0 ? void 0 : _e.includes(e.id)) && !((_g = (_f = out.apart) === null || _f === void 0 ? void 0 : _f.late) === null || _g === void 0 ? void 0 : _g[e.id]))
            put(out.sum, (out.half || []).includes(e.id));
        for (const ray of out.rays || [])
            if ((_h = ray.rolls) === null || _h === void 0 ? void 0 : _h.includes(e.id))
                put(ray);
    }
    out.after = r.out.after;
    return { ...r, out, events: (prev.events || []).map((e) => (e.t === 'roll' && now.get(String(e.id))) || e) };
}
