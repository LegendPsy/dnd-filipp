// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells67-weight.js
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { foe } from '../holds/first.js';
import { put } from '../lens.js';
import { often, timed, times } from './circle1-draw.js';
import { above, beats, cards, dust, go, hump, twin } from './spells5a-kit.js';
import { hash } from './druid-draw.js';
import { ready } from './redo3-lens.js';
import { RIFT, TWISTER } from './spells67-lens.js';
import { CAGE, STRATA } from './spells67-lens2.js';
import { TAU, burstRim, drop1, near, quake, ring, sheet } from './spells67-kit.js';
export const reverseGravity = timed((w) => {
    const { F, lo, hi: g0, me, view: v, k, f } = w, all = [me, ...near(w).slice(0, 15)].sort((a, b) => a.t - b.t), G = 1500 * k, LIFT = 300, BACK = 1950, ms = 2920;
    const heap = [];
    for (const p of all) {
        const under = heap.filter((q) => Math.abs(q.p.x - p.x) < (q.p.w + p.w) / 2 - 8);
        heap.push({ p, y: under.length ? Math.min(Math.max(...under.map((q) => q.y + q.p.h * .46)), p.t - 4) : Math.min(v.t + 8, p.t) });
    }
    const list = heap.map(({ p, y }, i) => { const D = Math.max(6, p.t - y), at = LIFT + Math.min(260, Math.hypot(p.x - me.x, p.y - me.y) * .5) + 60 * hash(i * 3), low = BACK + 120 * hash(i * 7); return { p, D, at, low, up: drop1(D, G), down: drop1(D, G * 1.5, .3), r: (hash(i * 5 + 1) - .5) * 30, dx: (hash(i * 9 + 2) - .5) * 22 * k }; });
    const grit = Array.from({ length: Math.round(70 * f) }, (_, i) => ({ x: v.l + hash(i * 2.3) * v.w, y: v.t + v.h * (.25 + .74 * hash(i * 4.1)), r: (.8 + 2.2 * hash(i * 1.7) ** 2) * k, at: LIFT - 160 + 380 * hash(i * 6.3), top: v.t + 3 + 12 * hash(i * 8.9), low: BACK + 160 * hash(i * 3.3), a: hash(i) * TAU }));
    const hits = list.map((o) => ({ o, tw: twin(w, o.p), ceil: false, floor: false }));
    const pose = ({ p, D, at, low, up, down, r, dx }, t) => {
        if (t < at)
            return { x: Math.sin(t / 13 + p.x) * 1.5 * part(t, 40, at), y: -1.5 * part(t, 120, at) };
        if (t < low) {
            const s = t - at, q = part(s, 0, up.ms), W = ring(s, up.ms, 120, 45);
            return { x: dx * both(q), y: -(D - up.at(s)), r: r * both(q) + r * .22 * W, sy: 1 - .07 * Math.max(0, W), sx: 1 + .03 * Math.max(0, W) };
        }
        const s = t - low, q = part(s, 0, down.ms), W = q >= 1 ? ring(s, down.ms, 90, 36) : 0;
        return { x: dx * (1 - both(q)), y: -down.at(s), r: r * (1 - both(q)) - r * .1 * W, sy: 1 - .1 * Math.max(0, W) };
    };
    return { ms, begin() { for (const h of hits)
            h.tw.take(); }, step(t) {
            for (const { p, D, at, low, up, down } of list) {
                const h = t < at ? 0 : t < low ? 1 - up.at(t - at) / D : down.at(t - low) / D;
                if (h > .02 && h < 1) {
                    lo.fillStyle = `rgba(6, 4, 12, ${.3 * (1 - h)})`;
                    lo.beginPath();
                    lo.roundRect(p.l + 7 * h, p.t + 9 * h, p.w, p.h, 12);
                    lo.fill();
                }
            }
            for (const c of grit) {
                const s = Math.max(0, t - c.at) / 1000, y1 = Math.max(c.top, c.y - G * s * s / 2), b = Math.max(0, t - c.low) / 1000, y = t < c.low ? y1 : Math.min(c.y, c.top + G * 1.5 * b * b / 2), a = t < c.at ? part(t, 0, c.at) : 1 - part(t, BACK + 620, BACK + 900);
                if (a <= 0)
                    continue;
                const g = F.hi;
                g.save();
                g.globalAlpha = a;
                g.translate(c.x, y);
                g.rotate(c.a + y * .03);
                g.fillStyle = '#5b5460';
                g.beginPath();
                g.moveTo(-c.r, .2 * c.r);
                g.lineTo(-.3 * c.r, -c.r);
                g.lineTo(c.r, -.3 * c.r);
                g.lineTo(.5 * c.r, c.r);
                g.closePath();
                g.fill();
                g.fillStyle = 'rgba(214, 206, 220, .75)';
                g.beginPath();
                g.moveTo(-c.r, .2 * c.r);
                g.lineTo(-.3 * c.r, -c.r);
                g.lineTo(c.r, -.3 * c.r);
                g.lineTo(-.1 * c.r, -.1 * c.r);
                g.closePath();
                g.fill();
                g.restore();
            }
            for (const h of hits)
                if (h.tw.away) {
                    if (t >= h.o.low + h.o.down.all + 40)
                        h.tw.put(0);
                    else
                        h.tw.draw(g0, pose(h.o, t));
                }
            if (t < LIFT + 260)
                for (let i = times(2.2 * f); i--;)
                    F.puff('dust', v.l + rnd(0, v.w), v.t + rnd(.2, 1) * v.h, rnd(-8, 8), rnd(-60, -10), 3 * k, rnd(8, 16) * k, rnd(.4, .8), { a: .42 });
            for (const h of hits) {
                const { p, at, low, up, down, D } = h.o;
                if (!h.ceil && t >= at + up.ms) {
                    h.ceil = true;
                    if (D > 40) {
                        const y = p.t - D;
                        for (let i = 5; i--;) {
                            const s = i % 2 ? 1 : -1;
                            F.puff('dust', p.x + s * p.w * rnd(.2, .5), y + 2, s * rnd(40, 170), rnd(0, 40), 5 * k, rnd(11, 22) * k, rnd(.3, .6), { a: .65 });
                        }
                    }
                }
                if (!h.floor && t >= low + down.ms) {
                    h.floor = true;
                    dust(w, p.x, p.t + p.h, p.w * .5, D > 60 ? 7 : 3);
                }
            }
        } };
});
export const whirlwind = timed((w) => {
    const { F, hi: g, me, view: v, k } = w, H = Math.min(v.h * .82, 520 * k), W = Math.min(104 * k, v.w * .24), ms = 2900, OFF = ms - 60, side = me.x > v.x ? -1 : 1;
    const foot = { x: me.x, y: Math.min(v.t + v.h - 14, Math.max(me.t + me.h + 6, v.t + H * .62)) }, x0 = side > 0 ? v.l + v.w + W : v.l - W, far = { x: side > 0 ? v.l + v.w * .3 : v.l + v.w * .7, y: mix(foot.y, v.t + v.h * .72, .6) };
    const road = (t) => { const q = both(part(t, 0, 2350)), a = 1 - q; return { x: a * a * x0 + 2 * a * q * far.x + q * q * foot.x, y: a * a * (v.t + v.h * .8) + 2 * a * q * far.y + q * q * foot.y }; };
    const got = near(w).map((p) => { let T = 0, d = 1e9; for (let t = 200; t < 1500; t += 50) {
        const c = road(t), e = Math.hypot(c.x - p.x, (c.y - 60 * k - p.y) * .7);
        if (e < d) {
            d = e;
            T = t;
        }
    } return { p, T, d }; }).sort((a, b) => a.d - b.d).slice(0, 5).map((o, i) => ({ ...o, tw: twin(w, o.p), R: (62 + 26 * hash(i * 3)) * k, up: H * (.2 + .13 * i), spin: 5.4 + 1.6 * hash(i * 5), OUT: 2050 + 90 * i, gone: false, home: false, a0: 0 }));
    const cy = (t, o) => { const c = road(t), a = o.a0 + o.spin * (t - o.T) / 1000, u = o.up * both(part(t, o.T, o.T + 520)), wide = .45 + .9 * u / H; return { x: c.x + Math.cos(a) * o.R * wide * 1.5, y: c.y - 20 * k - u + Math.sin(a) * 15 * k, z: Math.sin(a), r: 26 * Math.sin(a * 1.3 + 1) }; };
    return { ms, begin() { ready(TWISTER); for (const o of got) {
            const c = road(o.T);
            o.a0 = Math.atan2((o.p.y - c.y) * .4, o.p.x - c.x);
        } }, step(t, o1) {
            const c = road(t), on = out(part(t, 0, 260)), pull = o1 > 0 ? both(part(o1, 0, 420)) : 0, X = mix(c.x, w.c.x, pull), Y = mix(c.y, w.c.y + 30 * k, pull), s = 1 - .93 * pull, lean = clamp((road(t + 60).x - c.x) / 14, -1, 1) * .7 * (1 - part(t, 2000, 2350));
            const draw = (o) => { const q = both(part(t, o.T, o.T + 340)), b = both(part(t, o.OUT, o.OUT + 430)), e = cy(Math.min(t, o.OUT + 200), o), x = mix(mix(o.p.x, e.x, q), o.p.x, b) - o.p.x, y = mix(mix(o.p.y, e.y, q), o.p.y, b) - Math.sin(b * Math.PI) * 26 * k - o.p.y, z = mix(1, .74 + .2 * e.z, q * (1 - b)); o.tw.draw(g, { x, y, r: mix(0, e.r, q) * (1 - b), sx: z, sy: z }, e.z < 0 ? mix(1, .72, q * (1 - b)) : 1); };
            const fly = [];
            for (const o of got) {
                if (!o.gone && t >= o.T) {
                    o.gone = true;
                    o.tw.take();
                }
                if (o.gone && !o.home) {
                    if (t >= o.OUT + 430) {
                        o.home = true;
                        o.tw.put(.7);
                        dust(w, o.p.x, o.p.t + o.p.h, o.p.w * .5, 8);
                    }
                    else
                        fly.push(o);
                }
            }
            for (const o of fly)
                if (cy(t, o).z < 0)
                    draw(o);
            const RW = W * 3.4 * s, RH = (H + 60 * k) * s;
            if (s > .1 && !put(g, TWISTER, X - RW / 2, Y - H * s - 20 * k * s, RW, RH, Math.min(1.1, Math.sqrt(150000 / (RW * RH))), { C: [RW / 2, H * s + 20 * k * s], H: H * s, W: W * s, PW: on * (1 - part(pull, .75, 1)), t: t / 1000, LEAN: lean }))
                for (let i = times(8); i--;) {
                    const u = Math.random();
                    F.puff('dust', X + rnd(-1, 1) * W * (.2 + .8 * u), Y - H * u, rnd(-260, 260), -40, 9 * k, 26 * k, .35, { a: .7 });
                }
            for (const o of fly)
                if (cy(t, o).z >= 0)
                    draw(o);
            if (t < OFF)
                for (let i = times(2.4); i--;) {
                    const a = rnd(0, TAU), r = W * rnd(.4, 1.1);
                    F.dot('s', X + Math.cos(a) * r, Y + Math.sin(a) * r * .3, -Math.sin(a) * 300 * k, Math.cos(a) * 90 * k - rnd(20, 200), { ramp: [[.4, '#d8cbb2'], [1, '#6d6156']], r: rnd(.6, 1.8), life: rnd(.25, .6), fall: 0, drag: 1 });
                }
        } };
});
export const gravityFissure = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, R = me.x < v.x ? 1 : -1, D = me.y > v.y ? -1 : 1, A = { x: me.x - R * me.w * .3, y: me.y + D * me.h * .2 }, tall = v.h > v.w * 1.1;
    const B = tall ? { x: R > 0 ? v.l + v.w + 40 : v.l - 40, y: clamp(me.y + D * v.h * .46, v.t + 40, v.t + v.h - 40) } : { x: R > 0 ? v.l + v.w + 50 : v.l - 50, y: clamp(me.y + D * v.h * .4, v.t + 30, v.t + v.h - 30) };
    const L = Math.hypot(B.x - A.x, B.y - A.y), nx = (B.y - A.y) / L, ny = -(B.x - A.x) / L, OPEN = [180, 760], SHUT = [2050, 2240], END = 2850, paint = sheet(w, RIFT, 300000), W0 = 30 * k;
    const rows = cards(w).map((p) => { const s = (p.x - A.x) * nx + (p.y - A.y) * ny, d = Math.abs(s) - Math.abs(nx) * p.w * .3 - Math.abs(ny) * p.h * .3; return { p, s, u: clamp(((p.x - A.x) * (B.x - A.x) + (p.y - A.y) * (B.y - A.y)) / (L * L)), f: Math.exp(-Math.max(0, d) / (58 * k)) }; }).filter((o) => o.f > .06);
    const tick = beats([OPEN[0], SHUT[1] - 10], (i) => { if (!i)
        press(S, me.el, .7);
    else {
        shove(S, { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 }, { push: 7, far: 260, list: cards(w).map((p) => p.el) });
        for (let j = 46; j--;) {
            const q = Math.random(), x = mix(A.x, B.x, q), y = mix(A.y, B.y, q), s = Math.random() < .5 ? 1 : -1;
            F.puff('dust', x, y, nx * s * rnd(30, 190), ny * s * rnd(30, 190), 5 * k, rnd(12, 26) * k, rnd(.35, .7), { a: .62 });
            if (j % 2)
                F.shard(x, y, nx * s * rnd(60, 260), ny * s * rnd(60, 260), rnd(1.4, 4) * k, ['#8f86ad', '#cfc7ea', '#2c2540'], { vz: rnd(80, 300), life: rnd(.5, .9) });
        }
    } });
    return { ms: END - 60, begin() {
            ready(RIFT);
            for (const { p, s, u, f } of rows) {
                const T0 = OPEN[0] + u * 420, sg = Math.sign(s) || 1, X = -sg * nx * 26 * k * f, Y = -sg * ny * 26 * k * f, r = clamp(-sg * 15 * f * (Math.abs(nx) > .6 ? R : 1), -15, 15);
                go(w, p, T0, END - 80, (t) => { const q = both(part(t, T0, T0 + 480)), b = part(t, SHUT[0] + 60, SHUT[1]), W = ring(t, SHUT[1], 110, 38), a = q * (1 - b), sh = q * (1 - part(t, SHUT[0], SHUT[1])) * Math.sin(t / 17 + p.x) * 1.4 * f; return { x: X * a + sh - X * .35 * W * f, y: Y * a + 3 * a * f - 8 * f * Math.max(0, Math.sin(part(t, SHUT[1] - 10, SHUT[1] + 260) * Math.PI)), r: r * a - r * .3 * W, sx: 1 - .08 * a * f, sy: 1 - .08 * a * f }; }, 60);
            }
        }, step(t) {
            tick(t);
            const run = out(part(t, OPEN[0], OPEN[0] + 420), 1.6), open = out(part(t, OPEN[0], OPEN[1]), 2) * (1 - inn(part(t, SHUT[0], SHUT[1]), 2.4));
            if (open <= .01)
                return;
            const E = { x: mix(A.x, B.x, run), y: mix(A.y, B.y, run) };
            F.light(lo, (A.x + E.x) / 2, (A.y + E.y) / 2, 190 * k, .3 * open, '132, 96, 255');
            if (!paint(g, t, { A: [A.x - v.l, A.y - v.t], B: [E.x - v.l, E.y - v.t], W: W0, OPEN: open, AL: 1 }))
                F.light(g, E.x, E.y, 80 * k, .5 * open, '132, 96, 255');
            if (t > 420 && t < SHUT[0])
                for (let i = times(2.6 * w.f); i--;) {
                    const q = rnd(.06, .96) * run, s = Math.random() < .5 ? 1 : -1, d = rnd(40, 130) * k, x = mix(A.x, B.x, q) + nx * s * d, y = mix(A.y, B.y, q) + ny * s * d, l = rnd(.32, .6);
                    F.dot('s', x, y, -nx * s * d / l * .35, -ny * s * d / l * .35, { ramp: [[.4, '#cfc4f2'], [.8, '#8a74d8'], [1, '#2a1c55']], r: rnd(.6, 2) * k, life: l, fall: 0, drag: -2.6, len: .012 });
                }
        } };
});
export const forcecage = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, p = foe(w, 135), solo = p.el === me.el, LAND = 480, KNOCK = [980, 1330, 1680, 2030], END = 2900, bw = p.w / 2 + 11 * k, bh = p.h / 2 + 11 * k, R = 70 * k;
    const DIR = ([[1, .15, 1], [-1, -.1, 1], [.1, -1, 1], [1, .3, .55]]);
    const hits = KNOCK.map((T, i) => ({ T, x: p.x + DIR[i][0] * bw * (Math.abs(DIR[i][0]) > .5 ? 1 : .2), y: p.y + DIR[i][1] * bh * (Math.abs(DIR[i][1]) > .5 ? 1 : 1), f: DIR[i][2] })), live = new Float32Array(16);
    const tick = beats([LAND, ...KNOCK], (i) => {
        if (!i) {
            burstRim(w, { ...p, l: p.l - 11 * k, t: p.t - 11 * k, w: p.w + 22 * k, h: p.h + 22 * k }, 46, 260 * k);
            press(S, p.el, 1);
            return;
        }
        const h = hits[i - 1], dx = Math.sign(h.x - p.x) * (Math.abs(DIR[i - 1][0]) > .5 ? 1 : 0), dy = -(Math.abs(DIR[i - 1][1]) > .5 ? 1 : 0);
        for (let j = 12; j--;)
            F.spark(h.x, h.y, -dx * rnd(20, 170) + rnd(-60, 60), -dy * rnd(20, 170) + rnd(-60, 60), 'pink', { life: rnd(.2, .45), fall: 200, r: rnd(.5, 1.2) });
    });
    return { ms: END - 60, begin() {
            ready(CAGE);
            quake(w, LAND, p, 9 * k, [p, me]);
            if (!solo)
                go(w, me, 0, 420, (t) => ({ y: -8 * k * hump(t, 60, 300) + 6 * hump(t, 290, 420), sy: 1 - .08 * hump(t, 290, 420) }), 20);
            go(w, p, LAND - 90, END - 100, (t) => {
                let x = 0, y = 0, r = 0, sx = 1, sy = 1;
                const duck = hump(t, LAND - 90, LAND + 160);
                y += 4 * duck;
                sy -= .08 * duck;
                KNOCK.forEach((T, i) => { const [a, b, f] = DIR[i], run = inn(part(t, T - 190, T), 2) * (1 - out(part(t, T, T + 170), 2)), sq = Math.max(0, ring(t, T, 70, 40)) * f, draw = hump(t, T - 330, T - 130) * .35; x += a * 11 * k * f * (run - draw); y += b * 10 * k * f * (run - draw); r += a * 3.4 * f * run - a * 2.2 * sq; if (Math.abs(a) > .5)
                    sx -= .07 * sq;
                else
                    sy -= .13 * sq; });
                const sad = hump(t, 2260, 2560);
                return { x, y: y + 2.4 * sad, r, sx: sx + .02 * sad, sy: sy - .045 * sad };
            }, 110);
        }, step(t) {
            tick(t);
            const x0 = p.x - bw - R, y0 = p.y - bh - R, W = (bw + R) * 2, H = (bh + R) * 2, fall = part(t, 210, LAND);
            if (t < LAND + 40 && t > 160) {
                const h = (1 - inn(fall, 2)) * 210 * k;
                lo.fillStyle = `rgba(8, 3, 10, ${.42 * fall})`;
                lo.beginPath();
                lo.roundRect(p.x - bw - h * .12, p.y - bh - h * .12, (bw + h * .12) * 2, (bh + h * .12) * 2, 10 + h * .1);
                lo.fill();
                for (let i = times(9); i--;) {
                    const s = rnd(0, 1) < .5;
                    F.dot('s', p.x + (s ? (rnd(0, 1) < .5 ? -bw : bw) : rnd(-bw, bw)), Math.max(v.t, p.y - h + (s ? rnd(-bh, bh) : rnd(0, 1) < .5 ? -bh : bh)), 0, 380 * k, { ramp: [[.4, '#ffd0d6'], [1, '#d8304c']], r: rnd(.5, 1.3), life: .12, fall: 0, drag: 0 });
                }
            }
            live.fill(0);
            hits.forEach((h, i) => { const a = t < h.T ? 0 : 1 - part(t, h.T, h.T + 620); live.set([h.x - x0, h.y - y0, a * h.f, 0], i * 4); });
            const D = t < LAND ? 0 : 1 - part(t, LAND + 260, LAND + 900);
            if (t >= LAND && (D > 0 || hits.some((h) => t >= h.T && t < h.T + 620)))
                put(g, CAGE, x0, y0, W, H, 1.6, { B: [W / 2, H / 2, bw, bh], H1: live, DUST: D, t: t / 1000 });
            if (t > LAND + 200 && t < LAND + 820)
                for (let i = times(1.4); i--;) {
                    const s = rnd(0, 1) < .5 ? -1 : 1;
                    F.dot('s', p.x + s * bw, p.y + rnd(-bh, bh), s * rnd(4, 30), rnd(-10, 20), { ramp: [[.4, '#ff9aa8'], [1, '#a01c34']], r: rnd(.5, 1.1), life: rnd(.3, .6), fall: 320 });
                }
        } };
});
const KINDS = (['fire', 'cold', 'acid', 'elec', 'snd']);
export const primordialWard = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, AT = [240, 660, 1080, 1500, 1920], GO = 170, ms = 2700, RGB = ['255, 130, 50', '150, 215, 255', '180, 230, 70', '130, 165, 255', '205, 215, 235'];
    const lands = AT.map((t) => t + GO);
    const tick = beats(lands, (i) => { const y = me.t + me.h * (1 - (i + 1) / 5), m = KINDS[i]; shove(S, me, { push: 3 + i, far: 130, list: cards(w).map((p) => p.el) }); for (let j = 16; j--;) {
        const s = j % 2 ? 1 : -1;
        F.puff(m, me.x + s * me.w * rnd(.38, .52), y + rnd(0, me.h / 5), s * rnd(40, 190), rnd(-60, 20), 5 * k, rnd(12, 24) * k, rnd(.3, .6), { a: .75, add: i === 0 || i === 3 });
        F.spark(me.x + s * me.w * .5, y + rnd(0, me.h / 5), s * rnd(60, 260), rnd(-150, 10), ['fire', 'ice', 'acid', 'elec', 'snd'][i], { life: rnd(.25, .55) });
    } });
    return { ms, begin() {
            ready(STRATA);
            go(w, me, 0, ms + 240, (t) => {
                let x = 0, y = 0, sx = 1, sy = 1;
                lands.forEach((T, i) => {
                    const h = hump(t, T - 30, T + 190);
                    y += 4.5 * h * k;
                    sy -= .06 * h;
                    if (i === 0) {
                        const b = hump(t, T + 60, T + 380);
                        sx += .05 * b;
                        sy += .07 * b;
                    }
                    if (i === 1) {
                        const b = hump(t, T + 40, T + 300);
                        sx -= .045 * b;
                        sy -= .03 * b;
                    }
                    if (i === 2) {
                        const b = hump(t, T, T + 400);
                        sx += .03 * b * Math.sin(t / 60);
                        sy -= .03 * b * Math.sin(t / 60);
                    }
                    if (i === 3 && t > T && t < T + 260) {
                        x += (hash(Math.floor(t / 34)) - .5) * 9 * (1 - part(t, T, T + 260));
                        y += (hash(Math.floor(t / 34) + 40) - .5) * 5;
                    }
                    if (i === 4)
                        x += 2.4 * Math.sin(t / 7) * hump(t, T, T + 420);
                });
                return { x, y, sx, sy };
            }, 150);
        }, step(t, o) {
            tick(t);
            let n = 0;
            AT.forEach((T, i) => { const q = part(t, T, T + GO); if (q > 0)
                n = i + inn(q, 1.7); });
            const fade = 1 - part(o, -40, 300);
            if (n <= 0 || fade <= 0)
                return;
            const last = lands.findLastIndex((T) => t >= T), fl = last < 0 ? 0 : 1 - part(t, lands[last], lands[last] + 420), r = me.el.getBoundingClientRect(), b = S.app.getBoundingClientRect(), X = r.left - b.left, Y = r.top - b.top;
            if (last >= 0)
                F.light(lo, me.x, me.y, me.w * .8, .5 * fl, RGB[last]);
            const all = hump(t, 2260, 2660), hl = [0, 1, 2, 3].map((i) => (i === last ? .5 * fl : 0) + .32 * all);
            if (last === 4)
                hl[3] = .5 * fl;
            if (!put(g, STRATA, X, Y, r.width, r.height, 2, { N1: n, t: t / 1000, AL: .95 * fade, HL: hl, ONE: -1, SK: [0, 0, 0, 0] }) && last >= 0)
                F.light(g, me.x, me.y, me.w * .6, .5 * fl, RGB[last]);
        } };
});
const immune = (n) => timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, m = KINDS[n], RGB = ['255, 130, 50', '150, 215, 255', '180, 230, 70', '130, 165, 255', '205, 215, 235'][n], SP = ['fire', 'ice', 'acid', 'elec', 'snd'][n], FLOOD = [120, 620], JET = [760, 1650], END = 2500, hot = n === 0 || n === 3;
    const hit = { x: me.x - me.w * .16, y: me.t + me.h * .3 }, [sx, sy] = above(w, hit.x, hit.y, 40), D = Math.hypot(hit.x - sx, hit.y - sy), a0 = Math.atan2(hit.y - sy, hit.x - sx);
    const RAMPS = ([[[.4, '#ffd98a'], [1, '#c2401a']], [[.4, '#ffffff'], [1, '#7fb4e0']], [[.4, '#eaff9a'], [1, '#6f9a1c']], [[.4, '#ffffff'], [1, '#4d74ff']], [[.4, '#ffffff'], [1, '#8a97ac']]]);
    return { ms: END - 60, begin() { ready(STRATA); press(S, me.el, .5); }, step(t) {
            const flood = both(part(t, ...((FLOOD)))), off = both(part(t, END - 420, END - 60)), soak = part(t, JET[0] + 150, JET[1] + 260), wv = ((t - JET[0]) % 300) / 300;
            if (t > FLOOD[0] && t < FLOOD[1] + 120)
                for (let i = times(5); i--;) {
                    const j = (n + 1 + Math.floor(rnd(0, 4))) % 5, s = rnd(0, 1);
                    F.dot('s', me.l + s * me.w, me.t + me.h * (1 - (j + rnd(0, 1)) / 5), rnd(-50, 50), rnd(-70, 20), { ramp: RAMPS[j], r: rnd(.8, 2.4) * k, life: rnd(.35, .7), fall: 620 });
                }
            F.light(lo, me.x, me.y, me.w * .8, (.2 * flood + .3 * hump(t, JET[0], JET[1] + 300)) * (1 - off), RGB);
            put(g, STRATA, me.l, me.t, me.w, me.h, 2, { N1: 9, t: t / 1000, AL: .95 * flood * (1 - off), HL: [0, 0, 0, 0], ONE: n, SK: [hit.x - me.l, hit.y - me.t, wv * me.w * .9, soak > 0 && soak < 1 ? (1 - wv) * Math.min(1, soak * 5) * (1 - part(soak, .8, 1)) : 0] });
            if (t > JET[0] && t < JET[1]) {
                for (let i = times(7); i--;) {
                    const l = rnd(.15, .2), v = D / l, b = a0 + rnd(-.05, .05);
                    F.puff(m, sx, sy, Math.cos(b) * v, Math.sin(b) * v, 7 * k, rnd(12, 19) * k, l, { a: .9, add: hot, drag: 0 });
                    if (often(.5))
                        F.spark(sx, sy, Math.cos(b) * v, Math.sin(b) * v, SP, { life: l, fall: 0, drag: 0 });
                }
                if (t > JET[0] + 150) {
                    F.light(g, hit.x, hit.y, 40 * k, .6, RGB);
                    for (let i = times(1.6); i--;) {
                        const b = rnd(0, TAU), r = rnd(16, 34) * k;
                        F.puff(m, hit.x + Math.cos(b) * r, hit.y + Math.sin(b) * r * .7, -Math.cos(b) * r / .2, -Math.sin(b) * r * .7 / .2, 9 * k, 2, .2, { a: .7, add: hot, drag: 0 });
                    }
                }
            }
        } };
});
export const WARDS = (Object.fromEntries([['fire', 0], ['cold', 1], ['acid', 2], ['elec', 3], ['snd', 4]].map(([id, n]) => [`primordial-ward-${id}`, [immune((n)), 2520]])));
