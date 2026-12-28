// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells6a-land.js
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { put } from '../lens.js';
import { foe } from '../holds/first.js';
import { often, timed, times } from './circle1-draw.js';
import { twin } from './spells5a-kit.js';
import { cards, dust, go, hump, near, rest } from './spells3a-kit.js';
import { seg } from './feats-kit.js';
import { clear } from './redo2.js';
import { ready } from './redo2-rolls.js';
import { bake, chips, crowd, hash, hold, once, ring, smoke, spray, TAU } from './spells6a-kit.js';
import { BRIAR, GATE, LEAF, MIST, STRATA, SUNRAY } from './spells6a-lens.js';
const EARTH = ['#8a6238', '#4a3220', '#c9a878'], ROCKY = ['#cdbfa9', '#7d7061', ''];
const FLAT = .36;
const gate = (g, x, y, W, open, t, CO, SP, side, PT = 0) => { if (open <= .02)
    return; const D = W / .8; g.save(); if (side) {
    g.beginPath();
    g.rect(x - D, side < 0 ? y - D : y, D * 2, D);
    g.clip();
} g.translate(x, y); g.scale(1, FLAT); put(g, GATE, -D / 2, -D / 2, D, D, Math.min(1.4, 300 / D), { OPEN: open, t: t / 1000, CO, SP, PT }); g.restore(); };
export const arcaneGate = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, p0 = foe(w, 190 * k), solo = p0.el === me.el, p = solo ? { ...me, x: v.x, y: me.y, t: me.t } : p0, tw = twin(w, me), W = Math.min(me.w * 1.12, v.w * .5), z0 = Math.min(1, W * .86 / me.w), ms = 3260, OPEN = [80, 520], DIVE = [620, 1040], OUTT = [1060, 1420], JUMP = [2000, 2320], RISE = [2340, 2780], one = once();
    const A = { x: clamp(me.x, v.l + W * .6, v.l + v.w - W * .6), y: Math.min(me.t + me.h + 2 * k, v.t + v.h - W * .2) }, B = { x: clamp(p.x, v.l + W * .6, v.l + v.w - W * .6), y: Math.max(v.t + W * .24, p.t - me.h - 26 * k) }, CA = [.36, .6, 1], CB = [1, .6, .28], LAND = p.t - me.h * z0 * .42;
    const half = (c, up) => { g.beginPath(); if (up) {
        g.rect(v.l, v.t - 200, v.w, c.y - v.t + 200);
        g.ellipse(c.x, c.y, W * .5, W * .5 * FLAT, 0, 0, Math.PI);
    }
    else {
        g.rect(v.l, c.y, v.w, 2000);
        g.ellipse(c.x, c.y, W * .5, W * .5 * FLAT, 0, Math.PI, TAU);
    } g.clip(); };
    return { ms, begin() { ready(GATE); tw.take(); if (!solo)
            go(w, (p), OUTT[1], ms, (t) => { const a = ring(t - OUTT[1], 120, 42), b = hump(t, JUMP[0] - 120, JUMP[0] + 120), on1 = 1 - part(t, JUMP[0], JUMP[0] + 60); return { y: (7 * a + 4 * on1 + 6 * b) * k * (t < JUMP[0] + 400 ? 1 : 0), sy: 1 - .08 * Math.max(0, a) - .05 * b }; }, 60); }, step(t, o) {
            const shut = 1 - inn(part(o, 0, 330), 1.5), oa = out(seg(t, OPEN), 2) * shut, ob = out(part(t, OPEN[0] + 140, OPEN[1] + 140), 2) * shut, H = me.h * z0;
            const [ax, ay] = o > 0 ? w.pull(A.x, A.y, o) : [A.x, A.y], [bx, by] = o > 0 ? w.pull(B.x, B.y, o) : [B.x, B.y], pa = hump(t, DIVE[1] - 120, DIVE[1] + 200) + hump(t, RISE[0] - 60, RISE[0] + 260), pb = hump(t, OUTT[0] - 60, OUTT[0] + 220) + hump(t, JUMP[1] - 120, JUMP[1] + 160);
            F.light(lo, ax, ay, W * .75, .4 * oa, '100, 160, 255');
            F.light(lo, bx, by, W * .75, .4 * ob, '255, 170, 90');
            gate(g, ax, ay, W, oa * (1 + .06 * pa), t, CA, 1, -1, pa * .5);
            gate(g, bx, by, W, ob * (1 + .06 * pb), t, CB, -1, -1, pb * .5);
            if (tw.away) {
                if (t < DIVE[1]) {
                    const c = hump(t, 420, DIVE[0]), u = inn(seg(t, DIVE), 1.8), z = mix(1, z0, both(part(t, 300, DIVE[0])));
                    g.save();
                    if (t > 300)
                        half(A, true);
                    tw.draw(g, { x: (A.x - me.x) * part(t, 300, DIVE[0]), y: -22 * k * c + u * (me.h * 1.7), sx: z, sy: z * (1 + .1 * u) });
                    g.restore();
                }
                else if (t >= OUTT[0] && t < JUMP[1]) {
                    const u = inn(seg(t, OUTT), 1.7), b = ring(t - OUTT[1], 120, 42), j = seg(t, JUMP), c = hump(t, JUMP[0] - 160, JUMP[0]), y0 = B.y - H * .8, y = t < JUMP[0] ? mix(y0, LAND, u) + 5 * k * b + 6 * k * c : mix(LAND, y0, out(j, 1.6));
                    g.save();
                    half(B, false);
                    tw.draw(g, { x: B.x - me.x, y: y - me.y, sx: z0 * (1 + .03 * Math.max(0, b)), sy: z0 * (1 - .1 * Math.max(0, b) - .1 * c) });
                    g.restore();
                }
                else if (t >= RISE[0]) {
                    const u = out(part(t, RISE[0], RISE[0] + 240), 1.8), d = inn(part(t, RISE[0] + 240, RISE[1]), 1.6), z = mix(z0, 1, both(part(t, RISE[0] + 100, RISE[1]))), y = t < RISE[0] + 240 ? mix(me.h * 1.6, -26 * k, u) : mix(-26 * k, 0, d);
                    g.save();
                    if (t < RISE[0] + 200)
                        half(A, true);
                    tw.draw(g, { x: (A.x - me.x) * (1 - part(t, RISE[0], RISE[1])), y, sx: z, sy: z });
                    g.restore();
                }
            }
            gate(g, ax, ay, W, oa * (1 + .06 * pa), t, CA, 1, 1, pa * .5);
            gate(g, bx, by, W, ob * (1 + .06 * pb), t, CB, -1, 1, pb * .5);
            const spill = (c, r, d) => { for (let i = 14; i--;) {
                const a = rnd(0, TAU);
                F.puff('fog', c.x + Math.cos(a) * W * .42, c.y + Math.sin(a) * W * .15, Math.cos(a) * rnd(40, 170) * k, Math.sin(a) * 60 + d * rnd(10, 90) * k, 6 * k, rnd(14, 26) * k, rnd(.4, .7), { a: .5 });
            } spray(F, c.x, c.y, d < 0 ? -Math.PI / 2 : Math.PI / 2, 1.3, 18, 260 * k, 'mana', { ramp: [[.4, '#ffffff'], [1, r]] }); };
            one('in', t >= DIVE[1] - 60, () => spill(A, '#6fa4ff', -1));
            one('out', t >= OUTT[0] + 40, () => spill(B, '#ffb066', 1));
            one('land', t >= OUTT[1], () => { if (!solo) {
                dust(w, p.x, p.t, p.w * .5, 12);
                shove(S, p, { push: 8, far: 150 * k, list: rest(w, (p)) });
            } });
            one('back', t >= JUMP[1] - 40, () => spill(B, '#ffb066', 1));
            one('up', t >= RISE[0] + 40, () => spill(A, '#6fa4ff', -1));
            one('home', t >= RISE[1], () => { tw.put(.9); dust(w, me.x, me.t + me.h, me.w * .5, 12); shove(S, me, { push: 6, far: 130 * k, list: rest(w) }); });
        } };
});
const slab = (g, p, h, K, S, wide = 0, x = 0) => { if (h < 2)
    return; const W = p.w + wide * 2, H = h + 8; put(g, STRATA, p.x + x - W / 2, p.t + p.h - h - 3, W, H + 3, 1.15, { K, S, H }); };
export const moveEarth = timed((w) => {
    const { F, lo, me, view: v, k } = w, ms = 3300, p = foe(w, 230 * k), dx = p.el === me.el ? 0 : p.x - me.x, dy = p.el === me.el ? 0 : p.y - me.y, A = 46 * k, Z = 120 * k, all = [me, ...near(w, me, 9)].sort((a, b) => a.y - b.y), one = once();
    const up = (q, t) => { const u = both(part(t, 1250, 2500)), cx = me.x + dx * u, cy = me.y + dy * u, d = Math.hypot((q.x - cx) * .62, q.y - cy), g0 = Math.exp(-(d * d) / (2 * Z * Z * .36)), z = both(part(t, 120, 1100)) * (1 - both(part(t, 2560, ms - 60))); return Math.min(A * g0 * z, Math.max(6, q.t - v.t)); };
    return { ms, begin() { ready(STRATA); all.forEach((q, i) => go(w, q, 60, ms, (t) => { const h = up(q, t), sl = up(q, t + 30) - h; return { y: -h, r: Math.sin(t / 26 + i) * Math.min(.7, Math.abs(sl) * .5) + (q.x > me.x + dx * both(part(t, 1250, 2500)) ? .04 : -.04) * h, x: Math.sin(t / 19 + i) * Math.min(.9, Math.abs(sl) * .6) }; }, 90)); }, step(t, o) {
            all.forEach((q, i) => { const h = up(q, t), sl = up(q, t + 30) - h; slab(lo, q, h, 0, i * 1.7 + 1); if (Math.abs(sl) > .35) {
                for (let j = times(.9); j--;) {
                    const s = Math.random() < .5 ? -1 : 1;
                    F.shard(q.x + s * q.w * rnd(.2, .5), q.t + q.h - h * rnd(0, .8), s * rnd(10, 70), rnd(-20, 40), rnd(1, 3.4) * k, EARTH, { vz: rnd(20, 90), life: rnd(.4, .7) });
                }
                if (often(.35))
                    F.puff('dust', q.x + rnd(-.5, .5) * q.w, q.t + q.h, rnd(-60, 60), rnd(-20, 6), 5 * k, rnd(12, 22) * k, rnd(.5, .8), { a: .6 });
            } });
            one('go', o > 0, () => { for (let i = 16; i--;)
                F.dot('s', me.x + dx + rnd(-60, 60), me.y + dy + rnd(-10, 30), 0, 0, { ramp: [[.4, '#fff2d8'], [1, '#c9a064']], r: rnd(1, 2.2), life: .5, fall: 0, drag: 4, to: { x: w.c.x, y: w.c.y, k: 70 } }); });
        } };
});
export const scatter = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, END = 3140, five = crowd(w, 5), list = five.length ? five : [me], GRAB = 260, FIST = 880, THROW = [1060, 1420], STAY = 2120, HOME = 2560, one = once(), G0 = { x: clamp(me.x, v.l + 60, v.l + v.w - 60), y: Math.max(v.t + 50 * k, me.t - 34 * k) };
    const all = list.map((p, i) => { const q = list[(i + Math.ceil(list.length / 2)) % list.length]; return { p, i, tw: twin(w, p), to: q === p ? { x: p.x > v.x ? v.l + v.w * .25 : v.l + v.w * .75, y: clamp(p.y - 120 * k, v.t + 40, v.t + v.h - 40), w: p.w, h: p.h } : q, z: q === p ? 1 : Math.min(1, q.w / p.w, q.h / p.h), a: (hash(i) - .5) * 40, sp: (i % 2 ? 1 : -1) * 360, D: i * 60 }; });
    return { ms: END, begin() { for (const a of all)
            a.tw.take(); press(S, me.el, .5); go(w, me, FIST, THROW[0] + 260, (t) => { const s = hold(t, FIST, FIST + 80, THROW[0] - 40, THROW[0]); return { x: Math.sin(t / 14) * 3 * s, y: Math.cos(t / 11) * 2 * s + 9 * k * hump(t, THROW[0], THROW[0] + 200) }; }); }, step(t) {
            const sh = hold(t, FIST - 60, FIST + 60, THROW[0] - 40, THROW[0]);
            F.light(lo, G0.x, G0.y, 90 * k, .5 * hold(t, GRAB, FIST, THROW[0], THROW[1]), '170, 140, 255');
            for (const a of all) {
                const { p, to, D } = a;
                if (!a.tw.away)
                    continue;
                const s0 = both(part(t, GRAB + D, FIST - 60)), th = part(t, THROW[0] + D * .5, THROW[1] + D), bk = part(t, STAY + D, HOME + D), x0 = G0.x - p.x + (a.i - 2) * 5 + Math.sin(t / 15 + a.i) * 5 * sh, y0 = G0.y - p.y + (a.i - 2) * 3 + Math.cos(t / 12 + a.i) * 4 * sh;
                let q = { x: x0 * s0, y: y0 * s0 - Math.sin(s0 * Math.PI) * 30 * k, r: a.a * s0, sx: mix(1, .4, s0), sy: mix(1, .4, s0) };
                if (th > 0) {
                    const e = out(th, 1.5), b = ring(t - THROW[1] - D, 120, 42), z = mix(.4, a.z, e);
                    q = { x: mix(x0, to.x - p.x, e), y: mix(y0, to.y - p.y, e) - Math.sin(th * Math.PI) * 60 * k + 6 * k * b, r: mix(a.a, a.sp, e) + 3 * b, sx: z * (1 + .04 * Math.max(0, b)), sy: z * (1 - .1 * Math.max(0, b)) };
                }
                if (bk > 0) {
                    const e = both(bk), z = mix(a.z, 1, e);
                    q = { x: (to.x - p.x) * (1 - e), y: (to.y - p.y) * (1 - e) - Math.sin(e * Math.PI) * 26 * k, r: 0, sx: z * (1 - .15 * Math.sin(e * Math.PI)), sy: z * (1 - .15 * Math.sin(e * Math.PI)) };
                }
                a.tw.draw(g, q);
                if ((th > 0 && th < 1) || (bk > 0 && bk < 1))
                    for (let i = times(.8); i--;)
                        F.puff('force', p.x + q.x + rnd(-.3, .3) * p.w, p.y + q.y + rnd(-.3, .3) * p.h, 0, 0, 7 * k, rnd(12, 20) * k, rnd(.25, .45), { a: .6, lo: true });
                one('l' + a.i, t >= THROW[1] + D, () => { dust(w, to.x, to.y + to.h * .5, to.w * .4, 10); spray(F, to.x, to.y, 0, Math.PI, 10, 220 * k, 'mana', { ramp: [[.4, '#ffffff'], [1, '#a996ff']] }); });
                one('h' + a.i, bk >= 1, () => { a.tw.put(.7); dust(w, p.x, p.t + p.h, p.w * .4, 8); });
            }
            one('go', t >= THROW[0], () => { spray(F, G0.x, G0.y, 0, Math.PI, 34, 460 * k, 'mana', { ramp: [[.4, '#ffffff'], [1, '#a996ff']] }); });
        } };
});
export const sunbeam = timed((w) => {
    const { F, lo, hi: g, me, view: v, k } = w, ms = 2900, q = clear(v.w, v.h, 230000), T = new Float32Array(40), A0 = Math.atan2(v.y - me.y, v.x - me.x), wide = .95, side = me.x < v.x ? 1 : -1, LN = Math.hypot(v.w, v.h) * 1.1, one = once();
    const ang = (t) => A0 + side * mix(-wide, wide, both(part(t, 620, 2320))), all = cards(w), C = { x: me.x, y: me.y }, hit = all.map((p) => { let when = 0; const a = Math.atan2(p.y - C.y, p.x - C.x); for (let t = 620; t < 2320; t += 20)
        if (Math.abs(Math.atan2(Math.sin(ang(t) - a), Math.cos(ang(t) - a))) < .1) {
            when = t;
            break;
        } return { p, when, a }; });
    [...all].sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)).slice(0, 10).forEach((p, i) => T.set([p.l - v.l, p.t - v.t, p.w, p.h], i * 4));
    return { ms, begin() { ready(SUNRAY); go(w, me, 60, 700, (t) => { const u = hump(t, 60, 480), b = ring(t - 480, 90, 40); return { sx: 1 - .03 * u + .03 * b, sy: 1 - .08 * u + .05 * b }; }); for (const h of hit)
            if (h.when)
                go(w, h.p, h.when - 60, h.when + 700, (t) => { const z = hold(t, h.when - 60, h.when + 60, h.when + 300, h.when + 700); return { x: Math.cos(h.a) * 11 * k * z + Math.sin(t / 13) * z, y: Math.sin(h.a) * 11 * k * z, sx: 1 - .04 * z, sy: 1 - .06 * z }; }); }, step(t, o) {
            const on1 = part(t, 420, 640), pw = both(on1) * (1 - inn(part(o, 0, 320), 1.3)), a = ang(t), glow = part(t, 60, 480) * (1 - part(o, 60, 420));
            F.light(lo, C.x, C.y, me.w * .8, .6 * glow, '255, 230, 160');
            F.light(g, C.x, C.y, 40 * k * (1 + .2 * Math.sin(t / 60)), .55 * glow * (1 - pw * .5), '255, 250, 226');
            if (pw > .01)
                put(g, SUNRAY, v.l, v.t, v.w, v.h, q(t), { C: [C.x - v.l, C.y - v.t], D: [Math.cos(a), Math.sin(a)], WD: mix(6, 40 * k, out(on1, 2)), LN: LN * out(part(t, 420, 700), 1.6), PW: pw * .92, t: t / 1000, T });
            if (t < 460)
                for (let i = times(1.4); i--;) {
                    const b = rnd(0, TAU), d = rnd(60, 130) * k;
                    F.dot('s', C.x + Math.cos(b) * d, C.y + Math.sin(b) * d, -Math.cos(b) * d * 2.4, -Math.sin(b) * d * 2.4, { ramp: [[.5, '#ffffff'], [1, '#ffd98a']], r: rnd(.8, 1.8), fall: 0, life: .38 });
                }
            one('on', t >= 480, () => spray(F, C.x, C.y, a, .5, 26, 520 * k, 'gold', { fall: 0 }));
            if (o > 0 && o < 260)
                for (let i = times(2); i--;)
                    F.dot('s', C.x + rnd(-40, 40), C.y + rnd(-14, 14), 0, 0, { ramp: [[.4, '#ffffff'], [1, '#ffd98a']], r: rnd(1, 2.2) * k, life: .5, fall: 0, drag: 4, to: { x: w.c.x, y: w.c.y, k: 70 } });
        } };
});
function ways(w, ends) {
    const { me, view: v, list } = w, c = 9 * w.k, W = Math.max(4, Math.floor(v.w / c)), H = Math.max(4, Math.floor(v.h / c)), n = W * H, cost = new Float32Array(n).fill(1), D = new Float32Array(n).fill(1e9), from = new Int32Array(n).fill(-1), cell = (x, y) => clamp(Math.floor((y - v.t) / c), 0, H - 1) * W + clamp(Math.floor((x - v.l) / c), 0, W - 1);
    for (let i = 0; i < n; i++) {
        const x = v.l + (i % W + .5) * c, y = v.t + (Math.floor(i / W) + .5) * c;
        if (list.some((p) => x > p.l - 1 && x < p.l + p.w + 1 && y > p.t - 1 && y < p.t + p.h + 1))
            cost[i] = 7;
        else if (x < v.l + c || x > v.l + v.w - c * 1.5)
            cost[i] = 2.4;
    }
    const Q = [[]], s = cell(me.x, me.y);
    D[s] = 0;
    Q[0].push(s);
    for (let d = 0; d < Q.length; d++)
        for (const i of Q[d] || []) {
            if (Math.round(D[i]) !== d)
                continue;
            const x = i % W, y = Math.floor(i / W);
            for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                if (x + a < 0 || x + a >= W || y + b < 0 || y + b >= H)
                    continue;
                const j = i + a + b * W, e = Math.round(D[i] + cost[j]);
                if (e < D[j]) {
                    D[j] = e;
                    from[j] = i;
                    (Q[e] || (Q[e] = [])).push(j);
                }
            }
        }
    return ends.map(([x, y]) => { const l = []; for (let i = cell(x, y); i >= 0 && l.length < 900; i = from[i])
        l.push([v.l + (i % W + .5) * c, v.t + (Math.floor(i / W) + .5) * c]); l.reverse(); for (let r = 0; r < 2; r++)
        for (let i = 1; i < l.length - 1; i++)
            l[i] = ([(l[i - 1][0] + l[i][0] * 2 + l[i + 1][0]) / 4, (l[i - 1][1] + l[i][1] * 2 + l[i + 1][1]) / 4]); return (l); });
}
export const findPath = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 3220, far = (x, y) => ([v.l + v.w * x, v.t + v.h * y]), L = me.x < v.x, up = me.y > v.y, goal = far(L ? .92 : .08, up ? .07 : .93), one = once();
    const roads = ways(w, [goal, far(L ? .06 : .94, up ? .1 : .9), far(L ? .94 : .06, up ? .9 : .1), far(L ? .1 : .9, up ? .95 : .05)]), RUN = [260, 1500], TRUE = 1560, off = (i) => (i ? .5 + .13 * i : 1);
    const pass = cards(w).map((p) => { let at0 = -1; roads[0].some(([x, y], i) => { const ok = Math.abs(x - p.x) < p.w / 2 + 14 && Math.abs(y - p.y) < p.h / 2 + 14; if (ok)
        at0 = i / roads[0].length; return ok; }); return { p, at0 }; }).filter((x) => x.at0 >= 0);
    const line = (c, l, a, b, coats) => { const i0 = Math.floor(l.length * a), i1 = Math.ceil(l.length * b); if (i1 - i0 < 2)
        return; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = i0; i < i1; i++)
        c.lineTo(l[i][0], l[i][1]); for (const [W, s] of coats) {
        c.strokeStyle = s;
        c.lineWidth = W * k;
        c.stroke();
    } };
    const head = (l, q) => l[clamp(Math.floor(l.length * q), 0, l.length - 1)] || [me.x, me.y];
    return { ms, begin() { press(S, me.el, .6); for (const { p, at0 } of pass) {
            const T = TRUE + at0 * 700;
            go(w, p, T - 80, T + 460, (t) => { const u = hump(t, T - 80, T + 460); return { y: -6 * k * u, sx: 1 + .025 * u, sy: 1 + .04 * u }; }, 24);
        } }, step(t, o) {
            const run = both(seg(t, RUN)), gone = o > 0 ? both(part(o, 0, 440)) : 0, gold = both(part(t, TRUE, TRUE + 700)), lit = 1 - gone;
            w.gaps(lo, () => {
                roads.forEach((l, i) => { const b = Math.min(run * (i ? 1.25 : 1), off(i)), dead = i ? part(t, RUN[0] + (RUN[1] - RUN[0]) * (off(i) / 1.25) ** .7 + 160, TRUE + 220) : 0; if (dead >= 1 || (gone && i))
                    return; lo.globalAlpha = (1 - dead) * (i ? .8 : 1); line(lo, l, i ? dead * .8 * b : gone, b, [[11, 'rgba(150, 196, 255, .14)'], [5, 'rgba(170, 214, 255, .34)'], [1.8, 'rgba(240, 250, 255, .95)']]); lo.globalAlpha = 1; });
                if (gold > 0 && lit > 0) {
                    line(lo, roads[0], gone, gold, [[22, 'rgba(255, 196, 90, .13)'], [12, 'rgba(255, 206, 110, .28)'], [6, 'rgba(255, 226, 150, .75)'], [2.4, '#fffdf2']]);
                }
            });
            if (t < RUN[1] + 100)
                roads.forEach((l, i) => { const b = Math.min(run * (i ? 1.25 : 1), off(i)); if (b >= off(i)) {
                    one('d' + i, i > 0, () => { const [x, y] = head(l, b); smoke(F, 'fog', x, y, 0, Math.PI, 5, 70 * k, 16 * k, { a: .4 }); });
                    return;
                } const [x, y] = head(l, b); F.light(g, x, y, 20 * k, .8, '190, 226, 255'); if (often(.8))
                    F.spark(x, y, rnd(-50, 50), rnd(-50, 50), 'mana', { fall: 0, life: rnd(.2, .4) }); });
            if (gold > 0 && gold < 1) {
                const [x, y] = head(roads[0], gold);
                F.light(g, x, y, 40 * k, .95, '255, 226, 150');
                for (let i = times(1.4); i--;)
                    F.spark(x, y, rnd(-110, 110), rnd(-110, 110), 'gold', { fall: 0, life: rnd(.25, .5) });
            }
            const end = part(t, TRUE + 700, TRUE + 900) * lit;
            if (end > 0) {
                const [x, y] = head(roads[0], 1);
                F.light(g, x, y, (46 + 8 * Math.sin(t / 130)) * k, .9 * end, '255, 220, 140');
            }
            one('goal', t >= TRUE + 700, () => { const [x, y] = head(roads[0], 1); spray(F, x, y, 0, Math.PI, 36, 320 * k, 'gold', { fall: 40 }); shove(S, { x, y }, { push: 7, far: 130 * k, list: rest(w) }); });
        } };
});
export const guards = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, END = 3300, q = clear(v.w, v.h, 230000), one = once(), all = [me, ...cards(w)].map((p) => ({ p, d: Math.hypot(p.x - me.x, p.y - me.y) })).sort((a, b) => a.d - b.d), FAR = Math.max(1, all[all.length - 1].d), when = (d) => 700 + 1150 * d / FAR;
    return { ms: END, begin() {
            ready(MIST);
            press(S, me.el, .7);
            for (const { p, d } of all)
                go(w, p, when(d), when(d) + 420, (t) => { const u = t - when(d), a = hump(u, 0, 110), b = ring(u - 110, 70, 26); return { sx: 1 - .035 * a - .02 * b, sy: 1 - .09 * a - .04 * b, y: 2 * b }; }, 26);
        }, step(t) {
            const a = both(part(t, 60, 500)) * (1 - both(part(t, 2560, END - 80))), R = 40 + (Math.hypot(v.w, v.h) + 60) * out(part(t, 60, 1500), 1.4);
            if (a > .01)
                w.gaps(lo, () => put(lo, MIST, v.l, v.t, v.w, v.h, q(t), { t: t / 1000, C: [me.x - v.l, me.y - v.t], FR: R, AL: .92 * a }));
            for (const { p, d } of all) {
                const T = when(d), u = inn(part(t, T - 180, T + 110), 1.6), f = 1 - part(t, 2500 + d * .3, 2800 + d * .3);
                if (u <= 0 || f <= 0)
                    continue;
                const fl = 1 + 2.2 * Math.exp(-Math.max(0, t - T - 110) / 140) * (t > T + 110 ? 1 : 0), y = p.t + p.h - 2, L = p.w * .5 * u;
                for (const s of [-1, 1]) {
                    const x0 = s < 0 ? p.l + 6 : p.l + p.w - 6, x1 = x0 - s * Math.max(0, L - 6), l = g.createLinearGradient(x0, 0, x1, 0);
                    l.addColorStop(0, 'rgba(150, 190, 255, 0)');
                    l.addColorStop(1, 'rgba(232, 242, 255, .95)');
                    g.globalAlpha = f;
                    g.strokeStyle = l;
                    g.lineCap = 'round';
                    for (const [W, A] of [[7, .22], [2.4, 1]]) {
                        g.globalAlpha = f * A;
                        g.lineWidth = W * k;
                        g.beginPath();
                        g.moveTo(x0, y);
                        g.lineTo(x1, y);
                        g.stroke();
                    }
                }
                g.globalAlpha = 1;
                if (u >= 1)
                    F.light(g, p.x, y, (9 + 5 * fl) * k, .5 * f * Math.min(1, fl * .6), '190, 214, 255');
                one(p.l + '.' + p.t, u >= 1, () => spray(F, p.x, y, 0, Math.PI, 8, 170 * k, 'mana', { ramp: [[.4, '#ffffff'], [1, '#8fb4ff']] }));
            }
        } };
});
export const thorns = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, ms = 3000, H = Math.min(168 * k, v.h * .5), cy = clamp(me.t - 6 * k, v.t + H * .42, v.t + v.h - H * .42), GROW = [160, 1350], one = once(), q = clear(v.w, H, 200000), FAR = Math.max(me.x - v.l, v.l + v.w - me.x), hit = [me, ...cards(w)].filter((p) => Math.abs(p.y - cy) < H * .5 + p.h * .3).map((p, i) => ({ p, i, T: GROW[0] + 130 + (GROW[1] - GROW[0]) * clamp(Math.abs(p.x - me.x) / FAR) }));
    return { ms, begin() {
            ready(BRIAR);
            press(S, me.el, .6);
            for (const { p, i, T } of hit) {
                const s = i % 2 ? 1 : -1;
                go(w, p, T, ms, (t) => { const u = hold(t, T, T + 240, ms - 420, ms), j = [500, 860].reduce((a, d) => a + ring(t - T - d, 110, 24), 0); return { y: (-6 * u + 2 * j) * k, x: s * (3 * u + 6 * j * u) * k, r: s * (2.6 * u + 2 * j * u) }; }, 80);
            }
        }, step(t, o) {
            const gone = inn(part(o, 0, 440), 1.4), gr = both(seg(t, GROW)) * (1 - gone);
            if (gr <= 0)
                return;
            put(g, BRIAR, v.l, cy - H / 2, v.w, H, q(t), { GO: gr, t: t / 1000, S: 3, AL: 1 - part(o, 240, 460), CX: me.x - v.l });
            if (t > GROW[0] && t < GROW[1])
                for (const s of [-1, 1]) {
                    const x = me.x + s * FAR * gr;
                    if (x > v.l && x < v.l + v.w)
                        for (let i = times(1.1); i--;) {
                            F.puff('dust', x, cy + rnd(-.3, .3) * H, s * rnd(10, 90), rnd(-40, 10), 5 * k, rnd(10, 18) * k, rnd(.3, .5), { a: .6 });
                            F.shard(x, cy + rnd(-.3, .3) * H, s * rnd(20, 120), rnd(-60, 20), rnd(1.2, 2.8) * k, ['#6f8a34', '#3a2a17', ''], { vz: rnd(40, 140), life: rnd(.4, .7) });
                        }
                }
            for (const { p, i, T } of hit)
                for (const d of [0, 500, 860])
                    one(i + '.' + d, t >= T + d, () => spray(F, p.x + rnd(-.3, .3) * p.w, p.t + rnd(.1, .5) * p.h, -Math.PI / 2, 1.2, d ? 6 : 10, 190 * k, d ? 'blood' : 'steel'));
        } };
});
function bush(n, W, H, k, seed) {
    const all = Array.from({ length: n }, (_, i) => { const a = i * 2.39996 + seed, r = Math.sqrt((i + .5) / n), x = Math.cos(a) * r * W * .5, y = Math.sin(a) * r * H * .5; return { i, x, y, r, a: Math.atan2(y * 1.6, x) + (hash(i + seed) - .5) * 1.5, L: (28 + 16 * hash(i + seed + 5)) * k, k: Math.min(3, Math.floor((1 - r) * 2.6 + hash(i + seed + 13) * 1.9)), d: (1 - r) * .55 + .2 * hash(i + seed + 9) }; }).sort((p, q) => q.r - p.r);
    let pics = [];
    return { bake() { pics = [0, 1, 2, 3].map((i) => bake('leaf', LEAF, 56, 44, { S: i * 2.3, K: i })); },
        draw(g, x, y, grown, open, t) { if (grown <= 0)
            return; for (const l of all) {
            const q = out(part(grown, l.d * .7, l.d * .7 + .45), 2);
            if (q <= .03)
                continue;
            const o = both(part(open, l.r * .3, .7 + l.r * .3)), far = 1 + o * (1.05 - l.r) * 1.5 + o * .25;
            g.save();
            g.translate(x + l.x * far * mix(.5, 1, q), y + l.y * far * mix(.5, 1, q) + 3 * o * k);
            g.rotate(l.a + .07 * Math.sin(t / 260 + l.i));
            g.scale(q, q * (1 - .35 * o));
            const p = pics[l.k];
            if (p)
                g.drawImage(p, -l.L * .2, -l.L * .38, l.L, l.L * .76);
            g.restore();
        } } };
}
export const viaPlants = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p0 = foe(w, 220 * k), solo = p0.el === me.el, p = solo ? { ...me, y: me.t > v.y ? me.y - 150 * k : me.y + 150 * k } : p0, tw = twin(w, me), END = 3860, SHUT = [120, 700], GO = [760, 1240], OPEN = [1260, 1620], CLOSE = [2080, 2380], BACK = [2400, 2840], FREE = [2860, 3240], one = once();
    const N = 96, W = me.w * 1.16, H = me.h * 1.75, a = bush(N, W, H, k, 1), b = bush(N, W, H, k, 7), dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, near1 = cards(w).filter((q) => q.el !== p.el).map((q) => { const u = clamp(((q.x - me.x) * dx + (q.y - me.y) * dy) / (D * D)), d = Math.hypot(q.x - me.x - dx * u, q.y - me.y - dy * u); return { q, u, d }; }).filter((x) => x.d < 70 * k && x.u > .05 && x.u < .98), px = clamp(p.x, v.l + W * .5, v.l + v.w - W * .5), py = clamp(p.y, v.t + H * .5, v.t + v.h - H * .5);
    const root = (t) => (t > GO[0] && t < GO[1] ? both(seg(t, GO)) : t > BACK[0] && t < BACK[1] ? 1 - both(seg(t, BACK)) : -1);
    return { ms: END, begin() { a.bake(); b.bake(); press(S, me.el, .5); for (const { q, u } of near1)
            for (const T of [mix(GO[0], GO[1], u), mix(BACK[1], BACK[0], u)])
                go(w, q, T - 130, T + 260, (t) => { const z = hump(t, T - 130, T + 260); return { y: -11 * k * z, r: (q.x > me.x ? 2.4 : -2.4) * Math.sin(part(t, T - 130, T + 260) * TAU) }; }, 22); }, step(t) {
            const r = root(t);
            const ga = hold(t, SHUT[0], SHUT[1], FREE[0] + 260, END - 60), oa = part(t, FREE[0], FREE[1]), gb = hold(t, OPEN[0] - 340, OPEN[0], CLOSE[1] + 40, CLOSE[1] + 420), ob = seg(t, OPEN) * (1 - seg(t, CLOSE));
            one('take', t >= SHUT[1] - 20, () => tw.take());
            if (tw.away && t > OPEN[0] - 40 && t < CLOSE[1])
                tw.draw(g, { x: px - me.x, y: py - me.y - 5 * k * ob, sx: .94 + .06 * ob, sy: .94 + .06 * ob });
            one('put', t >= FREE[0] - 20, () => tw.put(0));
            b.draw(g, px, py, gb, ob, t);
            a.draw(g, me.x, me.y, ga, oa, t);
            if (r >= 0) {
                const x = me.x + dx * r, y = me.y + dy * r;
                for (let i = times(2.4); i--;) {
                    F.shard(x + rnd(-14, 14) * k, y + rnd(-8, 8) * k, rnd(-90, 90), rnd(-90, 10), rnd(1.2, 3.4) * k, EARTH, { vz: rnd(60, 170), life: rnd(.35, .6) });
                    F.puff('dust', x + rnd(-12, 12), y, rnd(-50, 50), rnd(-30, 0), 5 * k, rnd(11, 20) * k, rnd(.35, .6), { a: .65 });
                }
            }
            const fall = (x, y, n) => { for (let i = n; i--;)
                F.shard(x + rnd(-.5, .5) * W, y + rnd(-.4, .4) * H, rnd(-130, 130) * k, rnd(-90, 30) * k, rnd(2.4, 4.6) * k, [['#8fce54', '#4b8a32', ''], ['#c4d86a', '#6f8a34', '']][i % 2], { vz: rnd(60, 190), life: rnd(.6, 1.1) }); };
            one('f1', t >= SHUT[1], () => { fall(me.x, me.y, 9); press(S, me.el, 0); });
            one('f2', t >= OPEN[0], () => fall(px, py, 14));
            one('f3', t >= FREE[0], () => { fall(me.x, me.y, 18); press(S, me.el, .7); });
        } };
});
export const bones = timed((w) => {
    const { S, F, lo, me, view: v, k } = w, END = 3340, l = crowd(w, 6), list = (l.length ? l : [me]).map((p, i) => ({ p, i, T: 520 + i * 190, DOWN: 2360 + i * 70, H: Math.min(74 * k, Math.max(16, p.t - v.t - 4)), low: p.t - v.t < 60 * k })), one = once();
    const up = (c, t) => { const u = t - c.T; if (u < 0)
        return 0; const e = out(part(u, 0, 130), 1.6), b = 1 + .16 * ring(u - 130, 110, 36) * (u > 130 ? 1 : 0); return c.H * e * b * (1 - inn(part(t, c.DOWN, c.DOWN + 520), 1.6)); };
    return { ms: END, begin() {
            ready(STRATA);
            go(w, me, 60, 700, (t) => { const u = hump(t, 60, 380), b = ring(t - 420, 130, 44); return t < 420 ? { y: -14 * k * u } : { y: 8 * k * b, sy: 1 - .08 * Math.max(0, b) }; }, 40);
            for (const c of list)
                go(w, c.p, c.T - 200, END - 40, (t) => { const h = up(c, t), u = t - c.T, j = u < 0 ? Math.sin(t / 11) * 1.4 * part(u, -200, 0) : 0, hit = Math.exp(-Math.max(0, u - 60) / 120) * (u > 60 ? 1 : 0), dn = part(t, c.DOWN, c.DOWN + 520); return { y: -h, x: j + (dn > 0 && dn < 1 ? Math.sin(t / 12) * 1.2 : 0), r: (c.i % 2 ? 1 : -1) * 6 * hit * Math.cos(u / 60), sy: 1 - (c.low ? .3 : .1) * hit, sx: 1 + .03 * hit }; }, 110);
        }, step(t) {
            for (const c of [...list].sort((a, b) => a.p.y - b.p.y)) {
                const h = up(c, t), { p } = c, dn = part(t, c.DOWN, c.DOWN + 520);
                if (h > 3) {
                    const W = Math.min(p.w * .74, 128 * k);
                    slab(lo, { ...p, w: W, l: p.x - W / 2 }, h, 1, c.i * 2.3 + 2, 0, dn > 0 ? Math.sin(t / 12) * 1.2 : 0);
                }
                if (dn > 0 && dn < 1)
                    for (let i = times(.7); i--;)
                        F.puff('dust', p.x + rnd(-.4, .4) * p.w, p.t + p.h + 4, rnd(-90, 90), rnd(-30, 0), 5 * k, rnd(12, 22) * k, rnd(.4, .7), { a: .6 });
                one('c' + c.i, t >= c.T, () => { shove(S, { x: p.x, y: p.t + p.h }, { push: 10, far: 110 * k, ms: 340, list: rest(w, ...list.map((x) => x.p)) }); chips(F, p.x, p.t + p.h, 16, 300 * k, ROCKY, 4.4 * k); smoke(F, 'dust', p.x, p.t + p.h, -Math.PI / 2, 1.5, 12, 260 * k, 26 * k); });
                if (c.low)
                    one('top' + c.i, t >= c.T + 120, () => chips(F, p.x, p.t - c.H, 10, 200 * k, ROCKY, 3 * k));
            }
            one('stomp', t >= 420, () => { shove(S, me, { push: 6, far: 200 * k, list: rest(w) }); dust(w, me.x, me.t + me.h, me.w * .6, 18); });
        } };
});
