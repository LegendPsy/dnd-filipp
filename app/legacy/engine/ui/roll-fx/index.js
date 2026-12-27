// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/roll-fx/index.js
import { rnd } from '../live/kit.js';
import { BOOK, lineOf } from './book.js';
import { CHANGE } from './change.js';
import { FATE } from './fate.js';
import { FORMS } from './forms.js';
import { PART_FORMS, PART_GIFTS, PART_GROW, PART_META, PART_REDO, partDeed } from '../live/parts/rolls.js';
import { leadD20, leadDmg, leadGift, leadMeta } from './lead.js';
import { MATTER } from './matter.js';
import { fxStage } from './stage.js';
import { warmTex } from './tex.js';
const baseOf = (spec, rules) => { var _a, _b, _c; const c = spec === null || spec === void 0 ? void 0 : spec.cmd, s = (_a = rules === null || rules === void 0 ? void 0 : rules.spells) === null || _a === void 0 ? void 0 : _a.get((c === null || c === void 0 ? void 0 : c.spell) || (c === null || c === void 0 ? void 0 : c.with)), t = (_c = (_b = s === null || s === void 0 ? void 0 : s.dmg) === null || _b === void 0 ? void 0 : _b[0]) === null || _c === void 0 ? void 0 : _c.t; return typeof t === 'string' ? t : ''; };
export function mountRollFx(o) {
    const S = fxStage(o.layer, o.cube, o.tray);
    S.hop = o.hop;
    let casts = [];
    let roll = null;
    let d20s = [];
    let fresh = new Set();
    let born = null;
    const lead = (e, spec) => { var _a; return leadD20(e, spec, ((_a = o.active) === null || _a === void 0 ? void 0 : _a.call(o)) || []); };
    const off = () => o.calm() || (globalThis).APP_ROLL_FX === false;
    const safe = (f, bad) => { try {
        return f();
    }
    catch (err) {
        console.error(err);
        S.clear();
        casts = [];
        return bad;
    } };
    function cast(dice, ln, from, e, n, of) {
        const c = { S, dice: dice.map((d) => S.die(d)), m: MATTER[ln.m] ? ln.m : 'blunt', from, pow: (ln.p.pow || 1) * (e.crit ? 1.32 : 1), p: ln.p, n, of, first: null, on: [], each: [] };
        casts.push(c);
        (PART_FORMS[ln.form] || FORMS[ln.form] || FORMS.bolt)(c);
        const M = MATTER[c.m], sk = M.skin;
        if (sk && !ln.p.bare)
            for (const d of c.dice)
                dress(d, sk, M.cool || 600);
        return c;
    }
    function dress(d, sk, cool) {
        var _a, _b;
        const k = (_a = sk.k) !== null && _a !== void 0 ? _a : .92, g = (_b = sk.g) !== null && _b !== void 0 ? _b : 1, t = S.tray;
        let q = 1;
        S.run((ms, dt) => {
            var _a, _b;
            if (d.hits)
                q -= (dt * 1000) / cool;
            else if (d.die.state === 'rest' && ms > 200)
                q -= (dt * 1000) / cool;
            if (q <= 0 || d.die.state === 'out' || d.die.state === 'move') {
                (_a = t === null || t === void 0 ? void 0 : t.skin) === null || _a === void 0 ? void 0 : _a.call(t, d.die, null);
                return false;
            }
            (_b = t === null || t === void 0 ? void 0 : t.skin) === null || _b === void 0 ? void 0 : _b.call(t, d.die, { a: sk.a, b: sk.b, p: sk.p, k: k * Math.min(1, q * 1.5) * Math.min(1, ms / 60), g: g * q * (.9 + .1 * Math.sin(ms * .05)) });
            return undefined;
        });
    }
    return {
        S,
        beat: (now) => S.beat(now),
        clear() { var _a; const t = o.tray(); for (const c of casts)
            for (const d of c.dice)
                (_a = t === null || t === void 0 ? void 0 : t.skin) === null || _a === void 0 ? void 0 : _a.call(t, d.die, null); casts = []; d20s = []; fresh = new Set(); roll = null; born = null; S.clear(); },
        warm() { if (!off())
            warmTex(['fire']); },
        fly(rolls, groups, from, spec, events) {
            if (off())
                return;
            safe(() => {
                var _a, _b, _c, _d, _e;
                casts = [];
                d20s = [];
                const at = { x: from.sx, y: Math.min(from.sy, S.cube().clientHeight - 6) };
                const mm = leadMeta(spec, (id) => !!PART_META[id]), own0 = (_a = rolls.find((e) => e.kind === 'dmg')) === null || _a === void 0 ? void 0 : _a.of;
                const plays = mm ? (e) => e.kind !== 'dmg' || e.of === own0 : leadDmg(rolls, spec, (of) => { var _a, _b, _c, _d; return !!((_d = (_c = (_b = (_a = o.rules.acts) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, of)) === null || _c === void 0 ? void 0 : _c.a) === null || _d === void 0 ? void 0 : _d.next); });
                const flat = ((_b = events === null || events === void 0 ? void 0 : events.find((x) => { var _a; return x.t === 'roll' && x.kind === 'dmg' && !((_a = x.dice) === null || _a === void 0 ? void 0 : _a.length) && PART_GIFTS[x.of]; })) === null || _b === void 0 ? void 0 : _b.of) || '';
                roll = { leads: new Map(), gift: mm ? '' : leadGift(spec, (id) => !!PART_GIFTS[id]) || flat };
                const seen = {}, all = {};
                for (const e of rolls)
                    all[e.of] = (all[e.of] || 0) + 1;
                rolls.forEach((e, i) => {
                    var _a, _b, _c, _d;
                    const g = groups[i] || [];
                    for (const d of g) {
                        S.die(d);
                        fresh.add(d);
                    }
                    const of = (seen[e.of] = ((_a = seen[e.of]) !== null && _a !== void 0 ? _a : -1) + 1);
                    if (!plays(e))
                        return;
                    if (e.kind === 'dmg' || e.kind === 'heal' || e.kind === 'hd' || (BOOK[e.of] && (e.kind === 'die' || (e.kind === 'thp' && all[e.of] === 1)))) {
                        cast(g, lineOf(e, o.rules, ((_b = o.name) === null || _b === void 0 ? void 0 : _b.call(o, e)) || '', ((_c = o.active) === null || _c === void 0 ? void 0 : _c.call(o)) || []), at, e, all[e.of], of);
                        return;
                    }
                    const own = g.map((d) => S.die(d)), l = mm ? {} : lead(e, spec), w = CHANGE.thrown(S, { e, dice: own, way: l.way });
                    roll.leads.set(e, l.of);
                    const deed = partDeed(S, { e, dice: own, hurt: (_d = events === null || events === void 0 ? void 0 : events.find((x) => x.t === 'hp.hit')) === null || _d === void 0 ? void 0 : _d.type });
                    if ((w === null || w === void 0 ? void 0 : w.hit) || deed || mm)
                        d20s.push({ dice: own, hit: (...a) => { var _a; (_a = w === null || w === void 0 ? void 0 : w.hit) === null || _a === void 0 ? void 0 : _a.call(w, ...a); deed === null || deed === void 0 ? void 0 : deed(); } });
                });
                if (mm)
                    PART_META[mm]({ S, dice: rolls.flatMap((e, i) => (plays(e) ? (groups[i] || []).map((d) => S.die(d)) : [])), from: at, m: ((_c = casts[0]) === null || _c === void 0 ? void 0 : _c.m) || '', was: baseOf(spec, o.rules), to: ((_e = (_d = spec === null || spec === void 0 ? void 0 : spec.cmd) === null || _d === void 0 ? void 0 : _d.opts) === null || _e === void 0 ? void 0 : _e.to) || '' });
            }, undefined);
        },
        fan(rolls, counts, spec) {
            var _a;
            if (!off() && rolls.length === 1 && ((_a = rolls[0].dice) === null || _a === void 0 ? void 0 : _a.length) === 2 && rolls[0].dice[0].d === 20 && lead(rolls[0], spec).way === 'chaos')
                return { fan: [-.17, .17, ...Array(Math.max(0, counts[0] - 2)).fill(.5)], spots: [[0, 0], [.02, 0], ...Array.from({ length: Math.max(0, counts[0] - 2) }, (_, i) => [2.4, i * 2])] };
            if (off() || rolls.length < 2 || !rolls.every((e) => e.kind === 'dmg' && e.of === rolls[0].of))
                return {};
            const n = rolls.length, step = Math.min(.26, .8 / n), mid = (n - 1) / 2;
            return {
                fan: rolls.flatMap((_, i) => Array(counts[i]).fill((i - mid) * step)),
                spots: rolls.flatMap((_, i) => Array.from({ length: counts[i] }, (_x, j) => [(i - mid) * 2.9 + (counts[i] > 1 ? (j % 2 ? 1.02 : -1.02) : 0), (j >> 1) * 2.1 + Math.abs(i - mid) * .5])),
            };
        },
        hit(x, y, k, die) {
            if (!die || off())
                return;
            safe(() => {
                const c = casts.find((v) => v.dice.some((d) => d.die === die));
                if (!c) {
                    const z = d20s.find((v) => v.dice.some((d) => d.die === die)), d = z === null || z === void 0 ? void 0 : z.dice.find((v) => v.die === die);
                    if (z && d)
                        z.hit(x, y, Math.max(.7, k * 1.4 + .3), d, !d.hits++);
                    return;
                }
                const d = (c.dice.find((v) => v.die === die)), v = Math.hypot(d.vx, d.vy) || 1, dir = { x: d.vx / v, y: d.vy / v };
                const first = !d.hits++;
                if (!first && d.hits > 3)
                    return;
                const pow = first ? Math.max(.8, Math.min(1.15, k * 1.5 + .45)) : Math.min(.6, k * .8 + .15);
                const share = c.dice.length > 3 ? (3 / c.dice.length) ** .55 : 1;
                if (!c.first) {
                    c.first = { x, y, k: pow, dir, d };
                    for (const f of c.on)
                        f(c.first);
                }
                const mark = first && (c.dice.length < 4 || !/^(slash|pierce|blunt)$/.test(c.m) || c.dice.indexOf(d) % Math.ceil(c.dice.length / 3) === 0);
                for (const f of c.each)
                    f(x, y, pow * share, dir, d, first, mark);
            }, undefined);
        },
        land(rolls, groups, why = '') {
            var _a, _b;
            if (off())
                return;
            const now = fresh;
            fresh = new Set();
            safe(() => FATE.land(S, { rolls, dice: groups.map((g) => g.map((d) => S.die(d))), leads: roll === null || roll === void 0 ? void 0 : roll.leads, fresh: now, why, gifts: PART_GIFTS }), undefined);
            const own = roll === null || roll === void 0 ? void 0 : roll.gift, d = (_a = groups[0]) === null || _a === void 0 ? void 0 : _a[Math.max(0, (((_b = rolls[0]) === null || _b === void 0 ? void 0 : _b.dice) || []).findIndex((x) => !x.off))];
            roll = null;
            if (own && d)
                S.when(260, () => PART_GIFTS[own](S, S.die(d)));
        },
        gift(why, group, opts) { const f = PART_GIFTS[why], d = group.find((x) => { var _a; return ((_a = x.shape) === null || _a === void 0 ? void 0 : _a.id) === 'd20'; }) || group[0]; if (f && d && !off())
            safe(() => f(S, S.die(d), opts), undefined); },
        more(got) { for (const d of got) {
            fresh.add(d);
            if (!off())
                S.die(d);
        } const f = born; born = null; if (f && !off())
            safe(() => f(got.map((d) => S.die(d))), undefined); },
        grows: (act) => !off() && !!PART_GROW[act],
        redoes: (act) => !off() && !!PART_REDO[act],
        grow(why, lying, go) {
            const f = PART_GROW[why];
            if (!f || off())
                return false;
            return safe(() => {
                let done = false;
                const once = (d) => { if (!done) {
                    done = true;
                    go(d);
                } };
                born = f(S, lying.map((d) => S.die(d)), once) || null;
                setTimeout(() => once(undefined), 1500);
                return true;
            }, false);
        },
        redo(r, go) {
            if (off() || !r.old.length)
                return false;
            return safe(() => {
                let done = false;
                const once = (w) => { if (!done) {
                    done = true;
                    go(w);
                } };
                const c = o.cube().getBoundingClientRect(), s = r.star;
                CHANGE.redo(S, { why: r.why, m: r.m, dice: r.old.map((d) => S.die(d)), at: { x: r.from.sx, y: Math.min(r.from.sy, c.height - 6) }, star: s ? { x: s.left + s.width / 2 - c.left, y: s.top + s.height / 2 - c.top } : null }, once);
                setTimeout(() => once(undefined), 1500);
                return true;
            }, false);
        },
    };
}
