// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells89-land.js
import { clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { put } from '../lens.js';
import { foe } from '../holds/first.js';
import { volt } from '../../roll-fx/draw.js';
import { often, timed, times } from './circle1-draw.js';
import { twin } from './spells5a-kit.js';
import { cards, dust, go, near, rest, tone } from './spells3a-kit.js';
import { CHUNK } from './feats-lens.js';
import { RELIEF } from './races-lens.js';
import { clear } from './redo2.js';
import { ready } from './redo2-rolls.js';
import { chips, hash, hold, inside, once, plot, ring, smoke, spray, TAU } from './spells6a-kit.js';
import { beyond, crumbs, drain, field, reach, rects } from './spells78-kit.js';
import { ease } from './spells89-kit.js';
import { CASTLE, CURTAIN, DARKSUN, MAW, NIGHT, PORTAL, VORTEX } from './spells89-lens.js';
const from = (c, p) => { const d = Math.hypot(p.x - c.x, p.y - c.y) || 1; return { d, dx: (p.x - c.x) / d, dy: (p.y - c.y) / d }; };
export const fortress = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, END = 4200, s = clamp(v.w * .3, 84, 150 * k), W = s * 3.6, H = s * 3.2, cx = inside(w, me.x, me.y, s * 2.7, 10)[0], cy = clamp(me.y + s * .34, v.t + s * 1.75, Math.max(v.t + s * 1.75, v.t + v.h - s * .72)), x = cx - W / 2, y = cy - H * .66, q = clear(W, H, 190000), one = once();
    const PUSH = [220, 760, 1300], DOWN = [3260, 3960], up = (t) => { let u = 0; PUSH.forEach((T, i) => { u += [.3, .3, .4][i] * out(part(t, T, T + 470), 2.4); }); return u * (1 - inn(part(t, DOWN[0], DOWN[1]), 1.7)); };
    return { ms: END, begin() {
            ready(CASTLE);
            tone(w, me, 0, END, 'brightness(.8) sepia(.3)', .1, .9);
            for (const p of cards(w)) {
                const o = from({ x: cx, y: cy }, p), f = clamp(1.3 - o.d / (330 * k), .12, 1);
                go(w, p, 200, END, (t) => { let j = 0; for (const T of [...PUSH, DOWN[1]])
                    j += Math.max(0, Math.sin(part(t, T + o.d * .5, T + o.d * .5 + 300) * Math.PI)); const a = f * ease(t, 220, 1300) * (1 - ease(t, DOWN[0], DOWN[1])); return { x: o.dx * 20 * k * a, y: o.dy * 14 * k * a - 11 * k * f * j, r: (p.x < cx ? -1 : 1) * (3.4 * a + 2.4 * j * f) }; }, 110);
            }
            go(w, me, 60, END, (t) => ({ x: Math.sin(t / 11) * 1.6 * hold(t, 60, 240, 1500, 1800), y: 5 * k * up(t) }), 90);
        }, step(t) {
            const u = up(t), lit = hold(t, 1900, 2400, DOWN[0] - 200, DOWN[0] + 260);
            if (u > .004)
                put(g, CASTLE, x, y, W, H, q(t), { C: [cx - x, cy - y], S: s, UP: u, LIT: lit, AL: 1 - part(t, DOWN[1] - 60, DOWN[1] + 60), t: t / 1000 });
            F.light(lo, cx, cy - s * .5, s * 1.5, .32 * lit, '255, 196, 120');
            PUSH.forEach((T, i) => one(i, t >= T, () => { for (const m of [-1, 1])
                dust(w, cx + m * s * .7, cy + s * .55, s * .7, 12); dust(w, cx, cy - s * .3, s, 10); chips(F, cx, cy + s * .5, 9 + i * 3, 330 * k, ['#8a7762', '#4c3d31', '#c7b59a'], 5 * k); shove(S, { x: cx, y: cy }, { push: 5 + i * 3, far: 240 * k, ms: 360, list: [] }); }));
            if (u > .1 && t < 1800)
                for (let i = times(2.4); i--;)
                    F.shard(cx + rnd(-1.1, 1.1) * s, cy + rnd(-.1, .62) * s - u * s * .3, rnd(-40, 40), rnd(-90, 10) * k, rnd(1.4, 4) * k, ['#8a7762', '#4c3d31', '#b7a488'], { vz: rnd(40, 160), life: rnd(.4, .7) });
            if (t > DOWN[0] && t < DOWN[1] && often(1.6))
                F.puff('dust', cx + rnd(-1, 1) * s, cy + s * .55, rnd(-70, 70), rnd(-40, 0), 7 * k, rnd(16, 28) * k, .5, { a: .7 });
            one('in', t >= DOWN[1], () => { dust(w, cx, cy + s * .2, s, 22); press(S, me.el, .7); });
        } };
});
export const darkStar = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, ms = 3500, p0 = foe(w, 170 * k), R = clamp(56 * k, 46, 84), [cx, cy] = inside(w, mix(me.x, p0.x, .6), mix(me.y, p0.y, .6), R * 3, R * 3), C = { x: cx, y: cy }, q = clear(v.w, v.h, 260000), RISE = 900, PRESS = 1240, one = once(), far = reach(w, C);
    const bits = Array.from({ length: Math.round(34 * w.f) }, (_, i) => ({ x: v.l + v.w * hash(i + 3), y: v.t + v.h * hash(i + 61), s: rnd(.8, 1.9) * k, v: 26 + 60 * hash(i + 7) }));
    return { ms, begin() {
            ready(DARKSUN);
            press(S, me.el, .5);
            for (const p of [me, ...cards(w)]) {
                const o = from(C, p), f = clamp(1.35 - o.d / (330 * k), .15, 1), T = PRESS + o.d * .3;
                tone(w, p, 80, ms, `brightness(${mix(.72, .36, f).toFixed(2)}) saturate(.6) hue-rotate(18deg)`, .2, .84);
                go(w, p, 80, ms, (t) => { const in_ = hold(t, 120, RISE, T - 60, T + 40), z = out(part(t, T, T + 150), 2) * (1 - ease(t, ms - 420, ms)), b = Math.sin(t / 340) * .03 * z, wob = ring(t - T, 150, 40); return { x: -o.dx * 9 * k * in_ * f + o.dx * 13 * k * z * f, y: -o.dy * 9 * k * in_ * f + o.dy * 9 * k * z * f + 6 * k * z * f, sx: 1 + .05 * z * f, sy: 1 - (.42 + b) * z * f - .1 * wob * f, r: (p.x < cx ? 1 : -1) * 2.6 * z * f }; }, 100);
            }
        }, step(t, o) {
            const z = inn(part(o, 0, 420), 1.8), [X, Y] = o > 0 ? w.pull(cx, cy, o) : [cx, cy], r = R * out(part(t, 620, RISE + 120), 2) * (1 - z), beat = 1 + .05 * Math.sin(t / 340), ring_ = hold(t, 640, 800, RISE + 80, RISE + 420), pw = ease(t, 560, RISE + 260);
            if (t < RISE)
                for (let i = times(3.2 * w.f); i--;) {
                    const p = w.list[Math.floor(rnd(0, w.list.length))] || me, a = p.x + rnd(-.5, .5) * p.w, b = p.y + rnd(-.5, .5) * p.h, l = rnd(.35, .6);
                    F.dot('s', a, b, (cx - a) / l, (cy - b) / l, { ramp: [[.5, '#fff6e6'], [1, '#8d6bff']], r: rnd(.8, 1.8) * k, life: l, fall: 0, drag: 0, len: .014 });
                }
            F.light(g, cx, cy, 34 * k, .9 * hold(t, 160, 520, 640, 760), '236, 224, 255');
            if (r > 2)
                field(w, g, DARKSUN, q(t), { C: [X - v.l, Y - v.t], RAD: r * beat, PW: pw * (1 - z), t: t / 1000, AL: 1 - .4 * z, RING: ring_ });
            const still = part(t, PRESS - 40, PRESS + 80) * (1 - part(t, ms - 200, ms + 200));
            if (still > .01) {
                g.save();
                g.fillStyle = '#c8b6ff';
                for (const b of bits) {
                    const d = Math.hypot(b.x - cx, b.y - cy);
                    if (d < R * 1.2)
                        continue;
                    g.globalAlpha = still * clamp(d / 160, .2, .7);
                    g.beginPath();
                    g.arc(b.x, b.y - b.v * .5 * out(part(t, PRESS - 40, PRESS + 260), 2), b.s, 0, TAU);
                    g.fill();
                }
                g.restore();
            }
            one('press', t >= PRESS, () => { for (const p of near(w, { x: cx, y: cy }, 7))
                dust(w, p.x, p.t + p.h, p.w * .55, 7); smoke(F, 'psy', cx, cy, 0, Math.PI, 14, 330 * k, 26 * k, { a: .4 }); });
            drain(w, o, cx, cy, Math.min(R * 1.6, far), R * 1.6, '#8d6bff', 3);
        } };
});
export const gate = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, ms = 3900, R = clamp(Math.min(v.w * .24, v.h * .2), 62, 112 * k), p0 = foe(w, 150 * k), [cx, cy] = inside(w, mix(me.x, p0.x, .5), me.y - R * .7, R * 2.5, R * 2.5), C = { x: cx, y: cy }, q = clear(v.w, v.h, 300000), KNOCK = [140, 480, 820], OPEN = [840, 1500], STEP = [2200, 2620], one = once(), T = rects(w), side = near(w, { x: cx, y: cy + R * 1.5 }, 8).filter((p) => p.y > cy - R * .4);
    const [bx, by, bw, bh] = plot(w, { l: cx - R, t: cy - R, w: R * 2, h: R * 2 }, 30, 30, 30, 30), feet = [side[0] || me, side.find((p) => side[0] && Math.hypot(p.x - side[0].x, p.y - side[0].y) > 60) || me];
    return { ms, begin() {
            ready(PORTAL, RELIEF);
            press(S, me.el, .5);
            for (const p of [me, ...cards(w)]) {
                const o = from(C, p), f = clamp(1.4 - o.d / (360 * k), .15, 1), foot = feet.findIndex((x) => x.el === p.el);
                go(w, p, 100, ms, (t) => { let j = 0; KNOCK.forEach((K, i) => { j += (.5 + .3 * i) * Math.max(0, Math.sin(part(t, K + o.d * .3, K + o.d * .3 + 240) * Math.PI)); }); const wind = hold(t, OPEN[0], OPEN[1], ms - 500, ms), fl = (.75 + .25 * Math.sin(t / 90 + o.d * .03)) * wind * f, u = foot < 0 ? -1 : t - STEP[foot], wt = u < 0 ? 0 : (out(part(u, 0, 110), 2) * (1 - ease(u, 330, 620))); return { x: o.dx * 15 * k * fl, y: o.dy * 11 * k * fl - 8 * k * j * f + 13 * k * wt, r: o.dx * 4.5 * fl + (foot ? 4 : -4) * wt, sy: 1 - .24 * wt, sx: 1 + .04 * wt }; }, 120);
            }
        }, step(t, o) {
            const z = part(o, 0, 420), op = out(part(t, OPEN[0], OPEN[1]), 2.4) * (1 - inn(z, 1.6)), [X, Y] = o > 0 ? w.pull(cx, cy, o) : [cx, cy];
            KNOCK.forEach((K, i) => { const u = Math.sin(part(t, K - 60, K + 260) * Math.PI); if (u > .01 && op < .3)
                put(g, RELIEF, bx, by, bw, bh, 1, { MODE: 0, A: [cx - bx, cy - by], C: [cx - bx, cy - by], RAD: R * .62, UP: (.45 + .22 * i) * u, HD: 0, AL: 1, t: t / 1000 }); one('k' + i, t >= K, () => { dust(w, cx, cy + R * .4, R * .7, 8 + i * 4); }); });
            if (op > .005)
                field(w, g, PORTAL, q(t), { T, C: [X - v.l, Y - v.t], RAD: R, OPEN: op, PW: ease(t, OPEN[0], OPEN[1]) * (1 - z), t: t / 1000, AL: 1 });
            one('open', t >= OPEN[0], () => { spray(F, cx, cy, 0, Math.PI, 54, 520 * k * w.f ** .5, 'fire', { fall: 60, life: .6 }); chips(F, cx, cy, 14, 380 * k, ['#5d5470', '#8d83a8', ''], 5 * k); shove(S, C, { push: 4, far: 260 * k, list: [] }); });
            const wind = hold(t, OPEN[0] + 100, OPEN[1], ms - 300, ms);
            for (let i = times(2.2 * wind * w.f); i--;) {
                const a = rnd(0, TAU), s = rnd(160, 420) * k;
                F.spark(cx + Math.cos(a) * R * rnd(.3, .95), cy + Math.sin(a) * R * rnd(.3, .95), Math.cos(a) * s, Math.sin(a) * s, 'gold', { life: rnd(.5, 1), fall: 10, r: rnd(.6, 1.5), len: .012 });
            }
            STEP.forEach((T0, i) => one('s' + i, t >= T0, () => { const p = feet[i]; dust(w, p.x, p.t + p.h, p.w * .6, 18); chips(F, p.x, p.t + p.h, 7, 200 * k, ['#8a7f9c', '#4a4460', ''], 3 * k); shove(S, p, { push: 10, far: 170 * k, list: rest(w, p) }); }));
            drain(w, o, cx, cy, R, R, '#ffc27a', 3);
        } };
});
export const timeStop = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, END = 4200, STOP = 560, RUN = 3180, one = once(), n = Math.round(clamp(v.w * v.h / 3300, 60, 230)), mark = near(w, me, 9).filter((_, i) => i % 2 === 0).slice(0, 3), all = cards(w);
    const T = [900, 1560, 2220], HOME = [2620, 3040], spots = mark.map((p) => { const o = from(me, p), gap = Math.min(o.d - 10, (p.w + me.w) * .5 * Math.abs(o.dx) + (p.h + me.h) * .44 * Math.abs(o.dy)); return { p, x: p.x - me.x - o.dx * gap * .82, y: p.y - me.y - o.dy * gap * .82, o }; });
    const at = (t) => { let x = 0, y = 0; spots.forEach((s, i) => { const q = ease(t, T[i] - 400, T[i]); x = mix(x, s.x, q); y = mix(y, s.y, q); }); const h = ease(t, HOME[0], HOME[1]); return [mix(x, 0, h), mix(y, 0, h)]; };
    const rain = Array.from({ length: n }, (_, i) => ({ x: v.l + v.w * hash(i + 1), y: hash(i + 301), s: .7 + .6 * hash(i + 77), px: 0, py: 0 })), FALL = v.h * 1.05, yOf = (t) => (t < STOP ? t : STOP + 60 * (1 - Math.exp(-(t - STOP) / 60)) + Math.max(0, t - RUN)) / 1000;
    return { ms: END, begin() {
            all.forEach((p, i) => { const o = from(me, p), D = STOP + o.d * .12, m = spots.findIndex((s) => s.p.el === p.el), a0 = Math.sin(STOP / 150 + i) * 2.2; tone(w, p, STOP, RUN + 220, 'grayscale(1) brightness(.72) contrast(1.05)', .06, .93); go(w, p, 0, END, (t) => { const sway = t < D ? Math.sin(t / 150 + i) * 2.2 : t < RUN ? a0 : a0 * Math.exp(-(t - RUN) / 260) * Math.cos((t - RUN) / 120), u = t - RUN; if (m < 0 || u < 0)
                return { r: sway, y: Math.abs(sway) * .5 }; const e = Math.exp(-u / 190), s = spots[m].o; return { x: s.dx * 46 * k * e * Math.sin(Math.min(1.57, u / 34)), y: s.dy * 34 * k * e * Math.sin(Math.min(1.57, u / 34)), r: sway + (m % 2 ? 15 : -15) * e * Math.sin(u / 60) }; }, 130); });
            go(w, me, 0, END, (t) => { const [x, y] = at(t), [x1, y1] = at(t + 16), sp = Math.hypot(x1 - x, y1 - y); let j = 0; for (const a of T)
                j += Math.sin(part(t, a - 10, a + 190) * Math.PI); const i = T.findIndex((a) => t < a + 200), s = spots[Math.max(0, i)]; return { x: x + (s ? s.o.dx * 9 * j * k : 0), y: y + (s ? s.o.dy * 8 * j * k : 0) - Math.min(7, sp) * .6, r: clamp((x1 - x) * .5, -5, 5), sx: 1 + .03 * j, sy: 1 + .03 * j }; }, 150);
        }, step(t) {
            const [ax, ay] = at(t), X = me.x + ax, Y = me.y + ay, frozen = part(t, STOP, STOP + 90) * (1 - part(t, RUN, RUN + 60)), al = part(t, 0, 160) * (1 - part(t, RUN + 520, END - 60)), z = yOf(t);
            g.save();
            g.lineCap = 'round';
            for (const d of rain) {
                const y = v.t - 20 + ((d.y + z * 1.5 * d.s) % 1) * FALL;
                if (frozen > .5) {
                    const dx = (d.x + d.px - X) / (me.w * .62), dy = (y + d.py - Y) / (me.h * .95), r = Math.hypot(dx, dy);
                    if (r < 1) {
                        const f = (1 - r) * 12;
                        d.px += dx / (r || 1) * f * 1.5;
                        d.py += dy / (r || 1) * f;
                    }
                }
                else if (t > RUN) {
                    d.px *= .97;
                    d.py *= .97;
                }
                const x1 = d.x + d.px, y1 = y + d.py, L = mix(17, 0, frozen) * d.s * k, r = (1.05 + .75 * frozen) * d.s * k;
                g.globalAlpha = al * mix(.5, .95, frozen);
                g.strokeStyle = '#a9c6ea';
                g.lineWidth = r * 1.7;
                g.beginPath();
                g.moveTo(x1, y1 - L);
                g.lineTo(x1, y1 + .1);
                g.stroke();
                if (frozen > .3) {
                    g.fillStyle = '#ffffff';
                    g.beginPath();
                    g.arc(x1 - r * .35, y1 - r * .4, r * .42, 0, TAU);
                    g.fill();
                }
            }
            g.restore();
            F.light(w.lo, X, Y, me.w * .75, .45 * frozen, '255, 226, 170');
            one('stop', t >= STOP, () => press(S, me.el, .5));
            T.forEach((a, i) => one('t' + i, t >= a && !!spots[i], () => spray(F, spots[i].p.x - spots[i].o.dx * 30, spots[i].p.y - spots[i].o.dy * 18, Math.atan2(-spots[i].o.dy, -spots[i].o.dx), 1, 7, 90 * k, 'gold', { fall: 0 })));
            one('run', t >= RUN, () => { for (const { p, o } of spots) {
                dust(w, p.x, p.t + p.h, p.w * .5, 12);
                spray(F, p.x - o.dx * p.w * .3, p.y - o.dy * p.h * .4, Math.atan2(o.dy, o.dx), .9, 22, 430 * k, 'steel');
                chips(F, p.x, p.y, 7, 270 * k, ['#cfc8e6', '#7a7298', ''], 3.4 * k);
                shove(S, p, { push: 7, far: 130 * k, list: rest(w, ...mark) });
            } });
            if (t > RUN && t < RUN + 620 && often(1.4 * w.f)) {
                const p = all[Math.floor(rnd(0, all.length))];
                if (p)
                    spray(F, p.x + rnd(-.5, .5) * p.w, p.t, -Math.PI / 2, 1, 2, 90 * k, 'ice', { life: .22, fall: 300 });
            }
        } };
});
export const wish = timed((w) => {
    var _a;
    const { S, F, hi: g, me, view: v, k } = w, END = 4300, copy = ((_a = w.opts) === null || _a === void 0 ? void 0 : _a.way) !== 'other', q = clear(v.w, v.h, 300000), T = rects(w, [me]), one = once(), a0 = me.x > v.x ? -2.5 : -.64, A = beyond(w, me, a0, 60), HANG = 1500, IN = 2080, far = reach(w, me) + 40, all = cards(w), hx = me.x + Math.cos(a0) * 46 * k, hy = me.y - me.h * .5 - 46 * k, CO = [1, .86, .58], AWAY = beyond(w, me, a0 < -1.6 ? -.7 : -2.44, 80);
    const star = (t) => { const e = out(part(t, 180, HANG), 2.1), f = inn(part(t, IN - 420, IN), 2.2); return [mix(mix(A[0], hx, e), me.x, f), mix(mix(A[1], hy, e) + Math.sin(t / 260) * 3 * k * e, me.y, f)]; };
    return { ms: END, begin() {
            ready(NIGHT);
            all.forEach((p, i) => { const o = from(me, p), D = IN + o.d / far * 900, a = (hash(i + 5) - .5) * 11, b = 4 + 7 * hash(i + 9); go(w, p, 0, END, (t) => { const z = ease(t, 60, 700) * (1 - out(part(t, D, D + 300), 2.4)), up = Math.sin(part(t, D, D + 460) * Math.PI); return { r: a * z, y: b * z * k - 9 * k * up, sx: 1 + .035 * up, sy: 1 + .06 * up }; }, 100); w.S.move(p.el, [{ filter: 'none' }, { filter: 'saturate(.5) brightness(.8)', offset: .16 }, { filter: 'saturate(.5) brightness(.8)', offset: D / END }, { filter: 'brightness(1.6) sepia(.35)', offset: Math.min(.97, (D + 200) / END) }, { filter: 'none' }], { duration: END, easing: 'linear' }); });
            go(w, me, IN - 300, END, (t) => { const b = ring(t - IN, 160, 50), c = copy ? 0 : hold(t, IN + 700, IN + 1100, END - 420, END - 20); return { y: 8 * k * Math.max(0, b) + 8 * k * c - 6 * k * hold(t, IN - 280, IN - 40, IN - 30, IN), sy: 1 - .1 * Math.max(0, b) - .07 * c, r: 2 * c }; }, 90);
            if (!copy)
                tone(w, me, IN + 500, END, 'grayscale(1) brightness(.5)', .35, .72);
            else
                tone(w, me, IN, END, 'brightness(1.5) sepia(.4)', .12, .4);
        }, step(t) {
            const dk = ease(t, 0, 520) * (1 - ease(t, IN + 60, IN + 1000)), [X, Y] = star(t), [X1, Y1] = star(Math.max(0, t - 190)), pw = part(t, 180, 320) * (1 - part(t, IN, IN + 90)), hot = (6 + 3 * part(t, HANG - 300, HANG)) * k;
            let M = [X, Y], E = [X1, Y1], pp = pw;
            if (copy && t > IN + 620) {
                const e = inn(part(t, IN + 620, IN + 1560), 1.5), e0 = inn(part(t, IN + 440, IN + 1380), 1.5);
                M = [mix(me.x, AWAY[0], e), mix(me.y, AWAY[1], e) - Math.sin(e * Math.PI) * 30 * k];
                E = [mix(me.x, AWAY[0], e0), mix(me.y, AWAY[1], e0)];
                pp = part(t, IN + 620, IN + 760) * (1 - part(t, IN + 1460, IN + 1600));
            }
            if (dk > .01 || pp > .01)
                field(w, g, NIGHT, q(t), { T, M: [M[0] - v.l, M[1] - v.t], E: [E[0] - v.l, E[1] - v.t], PW: pp, DK: dk, t: t / 1000, HOT: hot, CO });
            if (pp > .2)
                for (let i = times(1.6); i--;)
                    F.spark(M[0], M[1], rnd(-50, 50) + (E[0] - M[0]) * .5, rnd(-30, 60), 'gold', { life: rnd(.4, .9), fall: 90, r: rnd(.6, 1.6) });
            const r = part(t, IN, IN + 900) * far, fr = hold(t, IN, IN + 60, IN + 620, IN + 1000);
            if (fr > .01) {
                g.save();
                g.globalCompositeOperation = 'lighter';
                const l = g.createRadialGradient(me.x, me.y, Math.max(0, r - 150 * k), me.x, me.y, r + 24 * k);
                l.addColorStop(0, 'rgba(255, 190, 90, 0)');
                l.addColorStop(.72, `rgba(255, 208, 130, ${(.34 * fr).toFixed(3)})`);
                l.addColorStop(.88, `rgba(255, 240, 206, ${(.5 * fr).toFixed(3)})`);
                l.addColorStop(1, 'rgba(255, 170, 90, 0)');
                g.fillStyle = l;
                g.fillRect(v.l, v.t, v.w, v.h);
                g.restore();
            }
            one('in', t >= IN, () => { spray(F, me.x, me.y, 0, Math.PI, 50, 480 * k * w.f ** .5, 'gold', { fall: 40, life: .7 }); press(S, me.el, .6); });
            one('two', copy && t >= IN + 620, () => { spray(F, me.x, me.y, -Math.PI / 2, 1.2, 22, 260 * k, 'gold', { fall: 60 }); press(S, me.el, .5); });
            one('cold', !copy && t >= IN + 1080, () => dust(w, me.x, me.t + me.h, me.w * .55, 14));
        } };
});
export const stormOfVengeance = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k, f } = w, ms = 4250, C = { x: v.x, y: v.t + v.h * .4 }, FAR = reach(w, C), q = clear(v.w, v.h, 300000), one = once(), all = cards(w), BOOM = 620, ACID = [980, 1700], BOLT = [1780, 1980, 2230, 2380, 2590, 2720], HAIL = [2860, 3560], ICE = 3560, aims = near(w, me, 14).filter((_, i) => i % 2 === 0).slice(0, 6), low = v.t + v.h;
    const hail = [];
    let last = 0, flash = { x: C.x, y: C.y, T: -1e4 };
    const beats = new Map(all.map((p, i) => [p.el, Array.from({ length: 3 }, (_, j) => HAIL[0] + 110 + (HAIL[1] - HAIL[0] - 80) * (j + hash(i * 3 + j)) / 3)]));
    return { ms, begin() {
            ready(VORTEX);
            press(S, me.el, .5);
            all.forEach((p, i) => {
                const o = from(C, p), D = BOOM + o.d * .16, b = aims.findIndex((a) => a.el === p.el), hs = beats.get(p.el) || [], s = i % 2 ? 1 : -1;
                tone(w, p, ACID[0], ACID[1] + 200, 'sepia(.5) saturate(2) hue-rotate(48deg) brightness(.92)', .3, .75);
                if (b >= 0)
                    tone(w, p, BOLT[b], BOLT[b] + 460, 'brightness(2.2) saturate(.4)', .06, .16);
                tone(w, p, HAIL[1] - 60, ms, 'brightness(1.1) saturate(.4) hue-rotate(-12deg)', .3, .7);
                go(w, p, 200, ms, (t) => { const u = t - D, z = u < 0 ? 0 : Math.exp(-u / 170), z2 = b < 0 || t < BOLT[b] ? 0 : Math.exp(-(t - BOLT[b]) / 130); let y = 0, r = 0; for (const [j, T] of hs.entries()) {
                    const e = t < T ? 0 : Math.exp(-(t - T) / 80);
                    y += 6 * k * e;
                    r += (j % 2 ? 3 : -3) * s * e;
                } const ic = hold(t, ICE - 60, ICE + 160, ms - 360, ms); return { x: o.dx * 15 * k * z * Math.cos(u / 40) + Math.sin(t / 7) * 4 * z2 + 20 * k * ic * (.7 + .3 * Math.sin(t / 60 + i)), y: o.dy * 11 * k * z + y + Math.cos(t / 6) * 3 * z2 + 9 * k * z2, r: s * 4 * z * Math.cos(u / 50) + r + 4 * ic, sy: 1 - .1 * z2 }; }, 170);
            });
        }, step(t, o) {
            const dt = clamp((t - last) / 1000, 0, .05);
            last = t;
            const off = 1 - part(o, 0, 300), cl = ease(t, 0, 640) * (1 - ease(t, ms - 420, ms + 60)), fl = Math.exp(-Math.max(0, t - flash.T) / 110) * (t >= flash.T ? 1 : 0);
            if (cl > .01)
                field(w, g, VORTEX, q(t), { C: [C.x - v.l, C.y - v.t], CL: cl * .82, EYE: .34, FL: [flash.x - v.l, flash.y - v.t, fl], ACID: hold(t, ACID[0] - 200, ACID[0], ACID[1], ACID[1] + 300) * .8, ICE: hold(t, HAIL[0] - 100, HAIL[0] + 200, ms, ms + 200), t: t / 1000, FAR });
            one('boom', t >= BOOM, () => { flash = { x: v.x - v.w * .22, y: v.t + v.h * .2, T: t }; for (const p of all)
                if (Math.random() < .6)
                    dust(w, p.x, p.t + p.h, p.w * .5, 4); });
            if (t > ACID[0] && t < ACID[1]) {
                for (let i = times(4.4 * f); i--;)
                    F.dot('d', v.l + rnd(0, v.w), v.t + rnd(-20, v.h * .7), rnd(-20, 0), 620 * k, { c: ['#dcf56a', '#7fae20'], r: rnd(.9, 1.9) * k, life: rnd(.2, .5), fall: 300, len: .02 });
                for (let i = times(1.5 * f); i--;) {
                    const p = all[Math.floor(rnd(0, all.length))];
                    if (p)
                        F.puff('acid', p.x + rnd(-.5, .5) * p.w, p.t + rnd(0, .3) * p.h, rnd(-8, 8), rnd(-50, -20) * k, 3 * k, rnd(8, 14) * k, .45, { a: .5 });
                }
            }
            BOLT.forEach((T, i) => { const p = aims[i]; if (!p)
                return; const u = t - T; one('b' + i, u >= 0, () => { flash = { x: p.x, y: v.t + 30, T: t }; spray(F, p.x, p.y, -Math.PI / 2, 1.5, 22, 380 * k, 'elec'); chips(F, p.x, p.y, 6, 260 * k, ['#fff6c8', '#8f86b8', ''], 3 * k); }); if (u >= 0 && u < 210) {
                const n = Math.floor(u / 50), al = 1 - u / 210, z = ([]), X0 = p.x + (hash(i) - .5) * 120 * k, Y0 = v.t - 10;
                for (let j = 0; j <= 9; j++) {
                    const e = j / 9;
                    z.push([mix(X0, p.x, e) + (j && j < 9 ? (hash(i * 40 + j + n * 13) - .5) * 40 * k : 0), mix(Y0, p.y, e)]);
                }
                volt(g, z, 3.4 * k, al, 'elec');
                F.light(lo, p.x, p.y, 130 * k, .8 * al, '210, 226, 255');
            } });
            if (t > HAIL[0] && t < HAIL[1] - 40) {
                for (let i = times(.75 * f); i--;) {
                    const p = all[Math.floor(rnd(0, all.length))];
                    if (p) {
                        const x = p.x + rnd(-.45, .45) * p.w;
                        hail.push({ x: x - 60 * k, y: v.t - 16, vx: 0, vy: 0, r: rnd(2.6, 5) * k, hit: 0, to: p.t + rnd(.1, .5) * p.h, p });
                        hail[hail.length - 1].vx = 60 * k / Math.max(.1, (p.t - v.t) / (900 * k));
                        hail[hail.length - 1].vy = 900 * k;
                    }
                }
            }
            for (const b of hail) {
                if (b.hit > 2 || b.y > low + 30)
                    continue;
                b.x += b.vx * dt;
                b.y += b.vy * dt;
                if (b.hit)
                    b.vy += 1500 * k * dt;
                if (b.vy > 0 && b.y > b.to && b.hit < 3) {
                    b.hit++;
                    if (b.hit === 1)
                        spray(F, b.x, b.to, -Math.PI / 2, 1.2, 4, 160 * k, 'ice', { life: .25 });
                    b.y = b.to;
                    b.vy = -Math.abs(b.vy) * .36;
                    b.vx = (b.p && b.x > b.p.x ? 1 : -1) * rnd(40, 130) * k;
                    if (b.hit === 2)
                        b.to = low + 60;
                }
                g.save();
                g.globalAlpha = off;
                g.beginPath();
                g.arc(b.x, b.y, b.r, 0, TAU);
                g.fillStyle = '#b9d6ea';
                g.fill();
                g.beginPath();
                g.arc(b.x - b.r * .3, b.y - b.r * .32, b.r * .5, 0, TAU);
                g.fillStyle = '#ffffff';
                g.fill();
                g.restore();
            }
            if (t > ICE - 60 && t < ms)
                for (let i = times(4 * f); i--;) {
                    F.puff('fog', v.l - 20 + rnd(0, v.w * .7), v.t + rnd(0, v.h), rnd(500, 900) * k * f ** .5, rnd(-20, 40), 8 * k, rnd(20, 40) * k, rnd(.35, .6), { a: .22 });
                    F.spark(v.l - 10 + rnd(0, v.w * .6), v.t + rnd(0, v.h), rnd(560, 980) * k * f ** .5, rnd(0, 90), 'ice', { life: rnd(.3, .6), fall: 20, len: .012 });
                }
            drain(w, o, C.x, C.y, v.w * .3, v.h * .2, '#a9bfe0', 3);
        } };
});
export const prismaticWall = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, END = 4000, above = me.t - v.t > v.t + v.h - me.t - me.h, H = clamp(v.h * .34, 120, 230 * k), Y = clamp(above ? me.t - 16 * k : me.t + me.h + H * .8, v.t + H + 10, v.t + v.h - 34 * k), q = clear(v.w, H + 110 * k, 240000), y0 = Y - H - 20 * k, UPS = (i) => 160 + i * 190, one = once(), dy = above ? 1 : -1, all = cards(w), GAP = 7 * k;
    const SHOTS = [{ T: 1860, x: .24, n: 1, m: 'dust', c: ['#a99a88', '#5e5348', ''] }, { T: 2280, x: .7, n: 4, m: 'fire', c: ['#ffd27a', '#e0552a', ''] }, { T: 2700, x: .45, n: 6, m: 'elec', c: ['#ffffff', '#bcd0ff', ''] }].map((s) => ({ ...s, X: v.l + v.w * s.x, y1: Y - (s.n - 2) * GAP - H * .12 }));
    return { ms: END, begin() {
            ready(CURTAIN);
            press(S, me.el, .5);
            all.forEach((p, i) => { const d = Math.abs(p.y - Y + H * .3), f = clamp(1.25 - d / (H * 1.1), 0, 1); if (f < .05)
                return; const s = p.y < Y - H * .3 ? -1 : 1; tone(w, p, UPS(0) + 60, END, `brightness(1.35) saturate(1.5) hue-rotate(${Math.round(-40 + 80 * hash(i))}deg)`, .35, .8); go(w, p, UPS(0), END, (t) => { const z = ease(t, UPS(0), UPS(6) + 200) * (1 - ease(t, END - 480, END)), j = SHOTS.reduce((a, b) => a + Math.max(0, ring(t - b.T, 110, 40)), 0); return { y: s * (17 * z + 5 * j) * k * f, r: (i % 2 ? 3 : -3) * z * f + Math.sin(t / 13) * j * f }; }, 90); });
        }, step(t) {
            const n0 = t < END - 760 ? 7 * part(t, UPS(0), UPS(7)) : 7 * (1 - part(t, END - 760, END - 80)), al = 1 - part(t, END - 200, END - 20);
            let hit = [0, -9, 0];
            for (const s of SHOTS) {
                const z = t < s.T ? 0 : Math.exp(-(t - s.T) / 220);
                if (z > hit[2])
                    hit = [s.X - v.l, s.n, z];
            }
            if (n0 > 0)
                put(g, CURTAIN, v.l, y0, v.w, H + 110 * k, q(t), { Y: Y - y0, H0: H, N0: n0, HIT: hit, t: t / 1000, AL: al, GAP });
            for (let i = 0; i < 7; i++)
                one(i, t >= UPS(i), () => { const c = ['fire', 'fire', 'gold', 'leaf', 'ice', 'mana', 'psy'][i]; for (let j = Math.round(12 * w.f); j--;)
                    F.spark(v.l + rnd(0, v.w), Y - (i - 2) * GAP, rnd(-20, 20), rnd(-240, -60) * k, c, { life: rnd(.3, .7), fall: -20 }); });
            for (const [i, s] of SHOTS.entries()) {
                const u = part(t, s.T - 330, s.T);
                if (u > 0 && u < 1) {
                    const e = inn(u, 1.3), X = mix(s.X + 90 * k * (i % 2 ? 1 : -1), s.X, e), Yy = mix(dy > 0 ? v.t - 40 : v.t + v.h + 40, s.y1, e);
                    if (i === 0)
                        put(g, CHUNK, X - 17 * k, Yy - 17 * k, 34 * k, 34 * k, 2, { S: 4, A: [t / 170, t / 230, 0], K: 0, t: 0 });
                    else {
                        F.light(g, X, Yy, (i === 1 ? 26 : 18) * k, 1, i === 1 ? '255, 150, 60' : '200, 220, 255');
                        if (often(2))
                            F.puff(s.m, X, Yy, rnd(-20, 20), rnd(-20, 20), 6 * k, 14 * k, .3, { add: true, a: .8 });
                    }
                }
                one('h' + i, t >= s.T, () => { spray(F, s.X, s.y1, dy > 0 ? -Math.PI / 2 : Math.PI / 2, 1.3, 26, 340 * k, i === 0 ? 'fire' : i === 1 ? 'ice' : 'psy'); if (i === 0)
                    chips(F, s.X, s.y1, 12, 260 * k, s.c, 4 * k);
                else
                    smoke(F, 'fog', s.X, s.y1, 0, Math.PI, 7, 110 * k, 18 * k, { a: .5 }); });
            }
            F.light(lo, me.x, me.y, me.w * .8, .3 * hold(t, 200, 900, END - 700, END - 100), '255, 240, 255');
        } };
});
export const ravenousVoid = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k, f } = w, ms = 3650, p0 = foe(w, 190 * k), R = clamp(27 * k, 24, 42), [cx, cy] = inside(w, mix(me.x, p0.x, .72), mix(me.y, p0.y, .72), R * 5, R * 5), C = { x: cx, y: cy }, q = clear(v.w, v.h, 280000), OPEN = [120, 900], SNAP = ms - 330, one = once(), eat = near(w, C, 3), tw = eat.map((p) => twin(w, p)), all = [me, ...cards(w)];
    let bits = [];
    const pose = (o, i, t) => { const n = clamp(1.4 - o.d / (430 * k), .12, 1), z = inn(part(t, 380, SNAP), 1.35) * (1 - part(t, SNAP, SNAP + 60)), j = Math.sin(t / 15 + i) * 1.3 * z, b = t < SNAP ? 0 : Math.exp(-(t - SNAP) / 120) * Math.sin(Math.min(1.57, (t - SNAP) / 36)), L = Math.min(56 * k, o.d * .3); return { x: -o.dx * L * z * n + j + o.dx * 24 * k * b * n - o.dy * 12 * k * z * n, y: -o.dy * L * z * n + j * .6 + o.dy * 18 * k * b * n + o.dx * 9 * k * z * n, r: (o.dx * o.dy > 0 ? -1 : 1) * 15 * z * n, sx: 1 - .06 * z * n + .04 * b, sy: 1 - .07 * z * n + .05 * b }; };
    return { ms, begin() {
            ready(MAW);
            press(S, me.el, .5);
            tw.forEach((x) => x.take());
            bits = eat.map((p, i) => crumbs(tw[i].pic, p, 150));
            all.forEach((p, i) => { if (!eat.some((e) => e.el === p.el))
                go(w, p, 100, ms, (t) => pose(from(C, p), i, t), 100); tone(w, p, 300, ms, 'brightness(.62) sepia(.5) saturate(1.4)', .5, .88); });
        }, step(t, o) {
            const op = out(part(t, OPEN[0], OPEN[1]), 2) * (1 - inn(part(t, SNAP - 40, SNAP + 120), 2)), z = inn(part(t, 380, SNAP), 1.35), pulse = 1 + .05 * Math.sin(t / 90) * z;
            F.light(lo, cx, cy, R * 6, .5 * op, '255, 160, 70');
            eat.forEach((p, i) => { if (!tw[i].away)
                return; const O = from(C, p), P = pose(O, i, t), c = { x: p.x + P.x, y: p.y + P.y }; bits[i].draw(g, c, (b) => { const near1 = clamp(.5 - (b.x * O.dx + b.y * O.dy) / (p.w * .9)), T0 = 1100 + (1 - near1) * 2100 + b.a * 560, back = ease(t, SNAP + 20, SNAP + 250), u = part(t, T0, T0 + 760) * (1 - back); if (u <= 0)
                return [b.x, b.y, 0, 1, 1]; const e = inn(u, 1.7), X = c.x + b.x - cx, Y = c.y + b.y - cy, a = Math.atan2(Y, X) + e * (3.4 + b.b), r = Math.hypot(X, Y) * (1 - e * .97); return [cx + Math.cos(a) * r - c.x, cy + Math.sin(a) * r * mix(1, .62, e) - c.y, e * 7 * (b.c - .5), 1 - .8 * e, 1 - inn(e, 5)]; }); });
            if (op > .005)
                field(w, g, MAW, q(t), { C: [cx - v.l, cy - v.t], RAD: R * op * pulse, PW: Math.min(1, op * 1.4), SUCK: ease(t, 400, 1400) * op, t: t / 1000 + 2, AL: 1 });
            if (t < SNAP)
                for (let i = times(3.4 * z * f + 1); i--;) {
                    const a = rnd(0, TAU), r = rnd(110, 300) * k * f ** .5, s = r / rnd(.5, .8), X = cx + Math.cos(a) * r, Y = cy + Math.sin(a) * r * .8;
                    F.spark(X, Y, -Math.cos(a) * s - Math.sin(a) * s * .55, -Math.sin(a) * s * .8 + Math.cos(a) * s * .55, 'fire', { life: .5, fall: 0, drag: 0, r: rnd(.6, 1.5), len: .016, ramp: [[.5, '#ffe2b0'], [1, '#d8662a']] });
                }
            one('snap', t >= SNAP + 60, () => { spray(F, cx, cy, 0, Math.PI, 60, 620 * k * f ** .5, 'fire', { fall: 0, life: .5 }); smoke(F, 'dust', cx, cy, 0, Math.PI, 14, 380 * k, 26 * k, { a: .5 }); });
            one('home', t >= ms - 50, () => { tw.forEach((x) => x.put(.7)); eat.forEach((p) => dust(w, p.x, p.t + p.h, p.w * .5, 7)); });
            drain(w, o, cx, cy, R * 2, R * 2, '#ffb060', 3);
        } };
});
