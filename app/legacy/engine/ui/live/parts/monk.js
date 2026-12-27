// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/monk.js
import { part, mix, inn, out, both, rnd, clamp, press, RAMP } from '../kit.js';
import { foe } from '../holds/first.js';
import { often, timed, times } from './circle1-draw.js';
import { flame } from './druid-draw.js';
import { arrow, jolt, reach, spring } from './fighter-draw.js';
import { fan, lift, thump } from './fighter-kit.js';
import { fabric } from './rogue-draw.js';
import { cards, dust, go, hump, near } from './spells3a-kit.js';
import { at, calm, hand, ink, jab, outside, over, PALM, poly, rim, SANDS, skew, surf, TAU, TWO, wash } from './monk-draw.js';
import * as paths from './monk-paths.js';
const ACES = [1, 1, 1, 1];
const BEATS = [170, 370, 530, 660, 765, 855, 935, 1010, 1080];
export const flurry = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 135), a = Math.atan2(p.y - me.y, p.x - me.x), C = Math.cos(a), N = Math.sin(a), s = 12.5 * k, D = Math.hypot(p.x - me.x, p.y - me.y), stop = D - rim(p, a), LAST = BEATS.length - 1, OPEN = 1290, HOME = 1430, END = 1620, side = Math.min(p.w, me.w) * .24 * Math.abs(N) + 11 * k * Math.abs(C);
    const hit = BEATS.map(() => false);
    const far = (i) => stop - mix(16, 2.5, i / LAST) * k, wind = (t) => BEATS.reduce((z, T, i) => z + jolt(t, T, i === LAST ? 190 : 60, i === LAST ? 70 : 13) * mix(1, i === LAST ? 9 : 3.6, i / LAST), 0);
    return { ms: END - 60, begin() {
            go(w, me, 0, END, (t) => { const b = BEATS.reduce((z, T, i) => z + jolt(t, T - 30, 60, 26) * (i % 2 ? 1 : -1) * mix(1.6, 3, i / LAST), 0); return { x: -N * b - C * Math.abs(b) * .4, y: C * b * .6 - N * Math.abs(b) * .4, r: b * .5 }; }, 90);
            if (p.el !== me.el)
                go(w, p, 0, END, (t) => { const z = wind(t) * k; return { x: C * z, y: N * z, r: z * .35 * (C >= 0 ? 1 : -1) }; }, 90);
        }, step(t) {
            BEATS.forEach((T, i) => {
                const last = i === LAST, up = Math.min(70, (T - (BEATS[i - 1] || 60)) * .8), q = last ? jab(t, T - up, T, HOME, END - 60) : jab(t, T - up, T, T + 18, T + 118);
                if (q <= 0)
                    return;
                const m = last ? 0 : i % 2 ? 1 : -1, L = far(i) * q, x = me.x + C * L - N * side * m, y = me.y + N * L + C * side * m, open = last ? both(part(t, OPEN, OPEN + 90)) : 0;
                outside(g, me, () => at(g, x, y, a, 1, m < 0 ? -1 : 1, () => hand(g, s, { ext: ACES.map((v) => v * open), spread: open * .5, thumb: open, arm: Math.max(1.2, L / s) })), a);
                if (!hit[i] && t >= T) {
                    hit[i] = true;
                    const n = last ? 26 : 3 + i, X = me.x + C * far(i) - N * side * m, Y = me.y + N * far(i) + C * side * m;
                    for (let j = n; j--;) {
                        const b = a + rnd(-.5, .5), v = rnd(120, last ? 520 : 260);
                        F.puff('dust', X + C * 6, Y + N * 6, Math.cos(b) * v, Math.sin(b) * v, 3 * k, rnd(7, last ? 20 : 11) * k, rnd(.16, last ? .42 : .26), { a: last ? .6 : .42 });
                    }
                    if (last)
                        thump(w, p, 7, me);
                }
            });
            BEATS.forEach((T, i) => { const z = part(t, T, T + 120), m = i === LAST ? 0 : i % 2 ? 1 : -1; if (z <= 0 || z >= 1)
                return; const L = far(i) + 5 * k + 13 * k * out(z, 2), R = (9 + 10 * z) * k; g.beginPath(); g.arc(me.x + C * (L - R) - N * side * m, me.y + N * (L - R) + C * side * m, R, a - .9, a + .9); g.lineCap = 'round'; g.strokeStyle = `rgba(255, 246, 226, ${.7 * (1 - z)})`; g.lineWidth = (2.4 - z) * k; g.stroke(); });
        } };
});
export const windStep = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, b = lift(w, me), two = near(w, me, 2), END = 1360, GO = 90, room = (want) => clamp(want, Math.min(-4, v.l + me.w * .4 - me.x), Math.max(4, v.l + v.w - me.w * .4 - me.x)), m = me.x < v.x ? 1 : -1, tall = Math.min(92 * k, v.h * .2), up = me.y - v.t > tall + 20 ? -1 : 1;
    const K = ([[0, 0], [0, 0], [room(m * 74 * k), up * tall * .55], [room(m * 26 * k), up * tall], [room(-m * 88 * k), up * tall * .7], [room(-m * 44 * k), -up * 12 * k], [0, 0], [0, 0]]), way = (q) => { const z = clamp(q) * (K.length - 3), i = Math.min(K.length - 4, Math.floor(z)), u = z - i, [A, B, C, D] = K.slice(i, i + 4), f = (j) => .5 * (2 * B[j] + (C[j] - A[j]) * u + (2 * A[j] - 5 * B[j] + 4 * C[j] - D[j]) * u * u + (3 * B[j] - A[j] - 3 * C[j] + D[j]) * u * u * u); return ([f(0), f(1)]); };
    const time = (t) => { const q = part(t, GO, END - 110); return q < .5 ? mix(0, .5, inn(q * 2, 1.25)) : mix(.5, 1, out((q - .5) * 2, 1.25)); };
    const pose = (t) => { const q = time(t), [x, y] = way(q), [x1] = way(Math.max(0, q - .03)), sway = (x - x1) * .9; return { x, y, r: clamp(sway, -16, 16), sx: 1 - .04 * hump(t, GO, END), sy: 1 - .1 * Math.abs(Math.sin(q * 9)) * hump(t, GO, END) }; };
    const AT = [150, 560];
    return { ms: END - 60, begin() {
            b.up();
            two.forEach((p, i) => { const dx = me.x - p.x, dy = me.y - p.y, D = Math.hypot(dx, dy) || 1, T = AT[i]; go(w, p, 0, END, (t) => { const q = t < T ? -.18 * both(part(t, T - 110, T - 40)) * (1 - part(t, T - 40, T)) : 0, z = t < T ? 0 : t < T + 90 ? out(part(t, T, T + 90), 2) : 1 - both(part(t, T + 230, T + 520)), f = 26 * k * (z + q); return { x: dx / D * f, y: dy / D * f, r: (dx < 0 ? -1 : 1) * 5 * z }; }, 70); });
        }, step(t) {
            if (b.off)
                return;
            const q = pose(t);
            for (const o of [-.34, .3])
                for (let i = 0; i < 13; i++) {
                    const [a, z] = [pose(t - i * 17), pose(t - (i + 1) * 17)], L = Math.hypot(a.x - z.x, a.y - z.y);
                    if (L < .6)
                        continue;
                    g.beginPath();
                    g.moveTo(me.x + a.x + o * me.w * .8, me.y + a.y + o * me.h);
                    g.lineTo(me.x + z.x + o * me.w * .8, me.y + z.y + o * me.h);
                    g.lineCap = 'round';
                    g.strokeStyle = `rgba(226, 244, 246, ${.8 * (1 - i / 13)})`;
                    g.lineWidth = (4.4 - i * .28) * k;
                    g.stroke();
                }
            b.draw(q);
            AT.forEach((T, i) => { const p = two[i]; if (!p || t < T || t > T + 120)
                return; const a = Math.atan2(me.y - p.y, me.x - p.x), x = p.x + Math.cos(a) * rim(p, a), y = p.y + Math.sin(a) * rim(p, a); for (let j = times(2.4); j--;) {
                const c = a + rnd(-.8, .8), s = rnd(90, 320);
                F.puff('dust', x + rnd(-20, 20), y, Math.cos(c) * s, Math.sin(c) * s, 3 * k, rnd(8, 16) * k, rnd(.2, .4), { a: .6 });
            } });
            if (t >= END - 90) {
                b.down(.18);
                dust(w, me.x, me.t + me.h, me.w * .4, 5);
            }
        } };
});
export const stunning = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 125), a = Math.atan2(p.y - me.y, p.x - me.x), C = Math.cos(a), N = Math.sin(a), D = Math.hypot(p.x - me.x, p.y - me.y), stop = D - rim(p, a) + 2, HIT = 170, OUT = 330, CLEAR = 1240, END = 1440, b = lift(w, p), s = 13 * k;
    let hit = false;
    const turn = (t) => (t - HIT) / 215, wide = (t) => 15 * k * out(part(t, HIT + 40, HIT + 330), 2) * (1 - both(part(t, 860, CLEAR)));
    const body = (t) => { const z = jolt(t, HIT, 70, 22) * 9 * k, q = hump(t, HIT + 60, CLEAR); return { x: C * z + 3 * Math.sin(t / 170) * q, y: N * z + 5 * k * q, r: 5 * Math.sin(t / 210) * q }; };
    return { ms: END - 60, begin() { go(w, me, 0, 420, (t) => { const z = jab(t, 90, HIT, HIT + 30, 400); return { x: C * 6 * z, y: N * 6 * z }; }, 24); if (p.el === me.el)
            return; b.up(); }, step(t) {
            const o = body(t), R = wide(t), f = turn(t), z = part(t, CLEAR, CLEAR + 60);
            if (!b.off) {
                const n = R > .8 ? 2 : 0;
                b.draw(o, n ? .62 : 1);
                for (let i = 0; i < n; i++) {
                    const c = f + i * Math.PI;
                    b.draw({ x: o.x + Math.cos(c) * R, y: o.y + Math.sin(c) * R * .5, r: (o.r || 0) + Math.sin(c) * 3 }, .5);
                }
            }
            const q = jab(t, 95, HIT, HIT + 40, OUT);
            if (q > 0) {
                const L = stop * q;
                outside(g, me, () => at(g, me.x + C * L, me.y + N * L, a, 1, 1, () => hand(g, s, { ext: TWO, arm: Math.max(1.4, L / s) })), a);
            }
            if (!hit && t >= HIT) {
                hit = true;
                const x = me.x + C * stop, y = me.y + N * stop;
                fan(w, x, y, a + Math.PI, 1.2, 9, 190);
                for (let i = 7; i--;)
                    F.puff('dust', x, y, rnd(-70, 70), rnd(-70, 70), 3 * k, rnd(7, 12) * k, .26, { a: .5 });
            }
            if (z > 0 && !b.off) {
                b.down(.35);
                thump(w, p, 3, me);
            }
        } };
});
export const stillMind = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, b = lift(w, me), s = 17 * k, TOUCH = 560, LIFT = 1010, DROP = 1190, END = 1640, m = me.x < v.x ? 1 : -1, hx = me.x + m * 4 * k, a = m > 0 ? .3 : Math.PI - .3, far = ((m > 0 ? me.x - v.l : v.l + v.w - me.x) + 60 * k) / Math.cos(.3);
    const rough = (u, t) => { const x = me.l + u * me.w, d = Math.abs(x - hx) / me.w, q = both(part(t, 0, 200)) * (1 - both(part(t, TOUCH + d * 420, TOUCH + 170 + d * 520))); return q * (4.6 * Math.sin(x * .075 / k + t / 74) + 2.7 * Math.sin(x * .16 / k - t / 51) + 1.6 * Math.sin(x * .31 / k + t / 33)) * k; };
    const ring = (u, t) => { if (t < DROP)
        return 0; const d = Math.abs(me.l + u * me.w - hx), r = (t - DROP) * .26 * k; return 3.2 * k * Math.exp(-(t - DROP) / 170) * Math.sin((d - r) / 7) * Math.exp(-(((d - r) / 26) ** 2)); };
    let wet = false;
    const img = () => { var _a; return (_a = b.img) === null || _a === void 0 ? void 0 : _a.own; };
    return { ms: END - 80, begin() { b.up(); }, step(t) {
            const o = img();
            if (o && !b.off)
                surf(g, o, me, (u) => rough(u, t) + ring(u, t));
            if (t < TOUCH + 200 && often(.55)) {
                const u = rnd(.04, .96), y = rough(u, t);
                if (y < -2)
                    F.dot('s', me.l + u * me.w, me.t + y, rnd(-50, 50), rnd(-150, -50), { ramp: RAMP.mana, r: rnd(.7, 1.6), life: rnd(.25, .45), fall: 620 });
            }
            const q = t < TOUCH ? 1 - out(part(t, 250, TOUCH), 2.2) : inn(part(t, LIFT, LIFT + 330), 1.7);
            if (q < 1 && t > 250)
                at(g, hx + Math.cos(a) * (s * 1.15 - q * far), me.y + 5 * k + Math.sin(a) * (s * 1.15 - q * far), a, 1 + .16 * q, m, () => hand(g, s, { ext: PALM, spread: .75, thumb: .7, arm: far / s + 2 }));
            if (t > LIFT + 60 && t < DROP) {
                const z = inn(part(t, LIFT + 60, DROP), 2), y = mix(me.y - me.h * .9, me.t + 2, z);
                g.beginPath();
                g.ellipse(hx, y, 2 * k, 3.4 * k, 0, 0, TAU);
                g.fillStyle = '#c8f2ff';
                g.fill();
            }
            if (!wet && t >= DROP) {
                wet = true;
                for (let i = 8; i--;)
                    F.dot('s', hx, me.t + 2, rnd(-60, 60), rnd(-150, -60), { ramp: RAMP.mana, r: rnd(.5, 1.2), life: .32, fall: 700 });
            }
            if (t >= END - 90)
                b.down(0);
        } };
});
export const emptyBody = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, b = lift(w, me), POUR = [110, 560], SHOT = [640, 860], FILL = [960, 1330], END = 1480, a = .5, C = Math.cos(a), N = Math.sin(a), L = 78 * k, far = reach(me.x, me.y, a, L), past = Math.hypot(v.w, v.h) * .75;
    let shook = 0;
    const level = (t) => (t < 700 ? 1 - both(over(t, POUR)) : both(over(t, FILL)));
    const wall = (d) => { g.beginPath(); g.roundRect(me.l + d, me.t + d, me.w - d * 2, me.h - d * 2, 9); };
    return { ms: END - 60, begin() { b.up(); }, step(t) {
            if (b.off)
                return;
            const q = level(t), wave = (x) => me.t + me.h * (1 - q) + (q > .01 && q < .99 ? Math.sin(x * .09 / k + t / 60) * 2.6 + Math.sin(x * .05 / k - t / 90) * 2 : 0) * k, hum = jolt(t, SHOT[0] + 90, 120, 15) * 1.6;
            if (q < 1) {
                const al = Math.min(1, (1 - q) * 3);
                g.save();
                g.globalAlpha = al;
                wall(0);
                g.fillStyle = wash(g, me.l, me.t, me.l + me.w, me.t + me.h, ['rgba(214, 240, 248, .2)', 'rgba(150, 190, 214, .05)', 'rgba(196, 228, 240, .16)']);
                g.fill();
                for (const [d, lw, c] of ([[1 + hum, 3.2, 'rgba(30, 44, 58, .7)'], [1 + hum, 1.6, 'rgba(226, 246, 252, .95)'], [5 - hum, 1, 'rgba(206, 236, 246, .4)']])) {
                    wall(d);
                    g.strokeStyle = c;
                    g.lineWidth = lw * k;
                    g.stroke();
                }
                g.beginPath();
                g.moveTo(me.l + me.w * .06, me.t + me.h * .7);
                g.lineTo(me.l + me.w * .06 + me.h * .36, me.t + me.h * .2);
                g.strokeStyle = 'rgba(255, 255, 255, .55)';
                g.lineWidth = 3 * k;
                g.lineCap = 'round';
                g.stroke();
                g.restore();
            }
            const z = part(t, SHOT[0], SHOT[1]), d = mix(-far, past, z);
            if (z > 0 && z < 1) {
                const x = me.x + C * d, y = me.y + N * d;
                for (let i = 1; i < 9; i++) {
                    g.beginPath();
                    g.moveTo(x - C * (L + i * 13), y - N * (L + i * 13));
                    g.lineTo(x - C * (L + i * 13 + 12), y - N * (L + i * 13 + 12));
                    g.strokeStyle = `rgba(255, 246, 226, ${.34 * (1 - i / 9)})`;
                    g.lineWidth = 3 * k;
                    g.stroke();
                }
                at(g, x, y, a, 1, 1, () => arrow(g, L, 5.4 * k));
            }
            if (q > .004) {
                g.save();
                g.beginPath();
                g.moveTo(me.l - 4, me.t + me.h + 4);
                for (let i = 0; i <= 24; i++) {
                    const x = me.l - 4 + (me.w + 8) * i / 24;
                    g.lineTo(x, q >= 1 ? me.t - 4 : wave(x));
                }
                g.lineTo(me.l + me.w + 4, me.t + me.h + 4);
                g.closePath();
                g.clip();
                b.draw({});
                g.restore();
                if (q < .99) {
                    g.save();
                    wall(1);
                    g.clip();
                    g.beginPath();
                    for (let i = 0; i <= 24; i++) {
                        const x = me.l + me.w * i / 24;
                        g.lineTo(x, wave(x));
                    }
                    g.strokeStyle = 'rgba(236, 250, 255, .95)';
                    g.lineWidth = 2.4 * k;
                    g.stroke();
                    g.restore();
                }
            }
            if (t > POUR[0] && t < POUR[1] + 40)
                for (let i = times(3.4); i--;)
                    F.dot('s', rnd(me.l + 8, me.l + me.w - 8), me.t + me.h, rnd(-12, 12), rnd(30, 120), { ramp: RAMP.mana, r: rnd(1, 2.4), life: rnd(.25, .5), fall: 700, len: .03 });
            if (t > FILL[0] - 60 && t < FILL[1] - 80)
                for (let i = times(2.6); i--;) {
                    const y = rnd(26, 60) * k;
                    F.dot('s', rnd(me.l + 8, me.l + me.w - 8), me.t + me.h + y, 0, -y * 5, { ramp: RAMP.mana, r: rnd(.9, 2), life: .2, drag: 0, len: .03 });
                }
            if (!shook && t >= FILL[1]) {
                shook = 1;
                for (let i = 8; i--;)
                    F.dot('s', me.x + rnd(-.45, .45) * me.w, me.t, rnd(-40, 40), rnd(-120, -40), { ramp: RAMP.mana, r: rnd(.6, 1.3), life: .3, fall: 700 });
            }
            if (t >= END - 70)
                b.down(.25);
        } };
});
export function slowFall(S, { body: b, el }) {
    const k = Math.min(1.3, S.w / 402), MS = 760, H = b.t + b.h + 40, X = b.l + Math.min(b.w * .2, 44), s = 13 * k;
    let landed = false;
    const y = (t, at) => { const L = at - 40; if (t < 130)
        return -H * inn(part(t, 0, 130), 1.6); const q = part(t, 130, L); return -H * (1 - (q < .42 ? .62 * (q / .42) ** 1.7 : .62 + .38 * out(clamp((q - .42) / .58), 2.1))); };
    let on = false;
    const cuts = [];
    return { ms: MS, end: 420, step(g, t, at) {
            if (!on) {
                on = true;
                const n = 60, all = at + 60;
                S.move(el, Array.from({ length: n + 1 }, (_, i) => { const T = all * i / n, q = part(T, 130, at), sw = Math.sin(T / 60) * 5 * (1 - q); return { transform: `translate(0, ${y(T, at).toFixed(1)}px) rotate(${(T < 130 ? -7 * part(T, 0, 130) : -7 * (1 - both(q)) + sw * .3).toFixed(2)}deg)` }; }), { duration: all, easing: 'linear' });
            }
            const Y = y(t, at), fy = b.t + b.h * .5 + Y, hold = t > 260 && t < at - 20, v = Math.abs(y(t, at) - y(t - 16, at));
            if (hold)
                cuts.push({ x: X, y: fy, t });
            g.lineCap = 'round';
            for (let f = 0; f < 4; f++)
                for (let i = 1; i < cuts.length; i++) {
                    const [p, c] = [cuts[i - 1], cuts[i]], al = 1 - part(t, c.t + 220, c.t + 620);
                    if (al <= 0)
                        continue;
                    const x = X + (f - 1.5) * 5.6 * k;
                    for (const [w, col] of ([[3.6 * k, `rgba(40, 28, 24, ${.55 * al})`], [1.5 * k, `rgba(255, 236, 200, ${.8 * al})`]])) {
                        g.beginPath();
                        g.moveTo(x, p.y);
                        g.lineTo(x, c.y);
                        g.strokeStyle = col;
                        g.lineWidth = w;
                        g.stroke();
                    }
                }
            if (hold && Math.random() < .3 + v * .1)
                for (let i = 2; i--;)
                    S.crumb(X + rnd(-12, 12) * k, fy + 4, rnd(-90, 60), rnd(-190, -40), { ramp: SANDS, r: rnd(.7, 2), life: rnd(.3, .6), fall: 700 });
            if (t > 170 && t < at + 90) {
                const grab = part(t, 200, 290), off = part(t, at, at + 90);
                at_(g, X, fy - 10 * k + 24 * k * off, -Math.PI / 2 - .12, () => hand(g, s, { fade: true, ext: grab < 1 ? [1, 1, 1, 1] : [.62, .66, .64, .6], spread: .35, thumb: .5, arm: 3.4, al: 1 - off }));
            }
            if (!landed && t >= at) {
                landed = true;
                for (let i = 26; i--;) {
                    const m = i % 2 ? 1 : -1;
                    S.crumb(b.x + m * b.w * rnd(.1, .5), b.t + b.h, m * rnd(40, 240), rnd(-90, 10), { ramp: SANDS, r: rnd(.7, 1.9), life: rnd(.25, .55), fall: 300 });
                }
            }
        } };
}
const at_ = (g, x, y, a, f) => at(g, x, y, a, 1, 1, f);
export const wholeBody = timed((w) => {
    const { S, F, hi: g, me, k } = w, b = lift(w, me), z = Math.min(k, 1.2), OFF = ([[-9 * z, 8 * z], [8 * z, -8 * z], [-10 * z, 7 * z], [9 * z, -5 * z]]), CLICK = [330, 500, 660, 810], GO = 170, OUT = 960, END = 1330, corner = ([[me.l, me.t], [me.l + me.w, me.t], [me.l + me.w, me.t + me.h], [me.l, me.t + me.h]]);
    const did = CLICK.map(() => false);
    const d = (t) => OFF.map(([x, y], i) => { const q = both(part(t, 0, 130)) * (t < CLICK[i] ? 1 : 1 - spring(part(t, CLICK[i], CLICK[i] + 210))), ache = t < CLICK[i] ? Math.sin(t / 26 + i * 2) * .7 : 0; return ([x * q + ache, y * q + ache * .6]); });
    return { ms: END - 60, begin() { b.up(); }, step(t) {
            var _a;
            const img = (_a = b.img) === null || _a === void 0 ? void 0 : _a.own, grow = Math.sin(part(t, OUT, OUT + 250) * Math.PI), D = d(t);
            if (img && !b.off) {
                g.save();
                g.translate(me.x, me.y);
                g.scale(1 + .035 * grow, 1 + .07 * grow);
                g.translate(-me.x, -me.y);
                skew(g, img, me, D);
                g.restore();
            }
            const i = CLICK.findIndex((T) => t < T), n = i < 0 ? 4 : i, t0 = n ? CLICK[n - 1] : GO;
            if (t > GO && n < 4) {
                const a = corner[(n + 3) % 4], c = corner[n], A = D[(n + 3) % 4], B = D[n], q = both(part(t, t0 + (n ? 30 : 0), CLICK[n])), X = (u) => mix(a[0] + A[0], c[0] + B[0], u), Y = (u) => mix(a[1] + A[1], c[1] + B[1], u);
                for (let j = 0; j < 10; j++) {
                    const u = q - j * .035;
                    if (u <= 0)
                        break;
                    g.beginPath();
                    g.arc(X(u), Y(u), (5.4 - j * .42) * k, 0, TAU);
                    g.fillStyle = `rgba(255, ${214 - j * 8}, ${170 - j * 10}, ${.8 * (1 - j / 10)})`;
                    g.fill();
                }
            }
            CLICK.forEach((T, j) => { if (did[j] || t < T)
                return; did[j] = true; const [x, y] = corner[j]; thump(w, ({ ...me, x, y }), 4); for (let e = 11; e--;) {
                const c = Math.atan2(y - me.y, x - me.x) + rnd(-1, 1), v = rnd(50, 210);
                F.spark(x, y, Math.cos(c) * v, Math.sin(c) * v, 'heal', { life: rnd(.18, .4), fall: 200 });
            } });
            if (t > OUT + 40 && t < OUT + 190)
                for (let e = times(2.2); e--;) {
                    const m = Math.random() < .5 ? 1 : -1;
                    F.puff('fog', me.x + m * me.w * .5, me.y + rnd(-.3, .3) * me.h, m * rnd(60, 220), rnd(-40, 10), 4 * k, rnd(11, 22) * k, rnd(.3, .5), { a: .5 });
                }
            if (t >= END - 70)
                b.down(.12);
        } };
});
const HUM = ([[1, 4], [3, 6]]);
export const quivering = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 130), a = Math.atan2(p.y - me.y, p.x - me.x), C = Math.cos(a), N = Math.sin(a), s = 17 * k, LAY = [110, 430], OFF = [580, 800], FORM = [620, 860], TWIST = [960, 1160], SINK = [1240, 1420], STRING = [1180, 1330], END = 1660, D = Math.hypot(p.x - me.x, p.y - me.y), reach1 = D + 6 * k;
    const sand = Array.from({ length: 210 }, () => ({ s: ([Math.random(), Math.random()]), a: calm(...HUM[0]), b: calm(...HUM[1]), r: rnd(.7, 1.5), z: rnd(0, 1) })), X = (x) => p.l + 6 + x * (p.w - 12), Y = (y) => p.t + 5 + y * (p.h - 10);
    let twang = false;
    return { ms: END - 60, begin() { go(w, me, 0, END, (t) => { const q = both(over(t, LAY)) * (1 - both(over(t, OFF))), h = jolt(t, STRING[1], 110, 9) * 2.4; return { x: C * 5 * q - N * h, y: N * 5 * q + C * h }; }, 90); if (p.el !== me.el)
            go(w, p, FORM[0], END - 40, (t) => { const z = .9 * hump(t, FORM[0], SINK[1] + 80); return { x: Math.sin(t / 5.2) * z, y: Math.cos(t / 4.6) * z * .7 }; }, 120); }, step(t) {
            const show = part(t, LAY[1] - 60, LAY[1] + 40), sink = over(t, SINK);
            if (show > 0 && sink < 1) {
                g.save();
                g.beginPath();
                g.roundRect(p.l, p.t, p.w, p.h, 9);
                g.clip();
                for (const d of sand) {
                    const q = both(part(t, FORM[0] + d.z * 90, FORM[1] + d.z * 60)), z = both(part(t, TWIST[0] + d.z * 80, TWIST[1] + d.z * 60)), hop = Math.sin(q * Math.PI) * 9 + Math.sin(z * Math.PI) * 8, ax = mix(mix(d.s[0], d.a[0], q), d.b[0], z), ay = mix(mix(d.s[1], d.a[1], q), d.b[1], z), r = d.r * k * (1 - sink * .8);
                    g.fillStyle = `rgba(66, 40, 24, ${.5 * show * (1 - sink)})`;
                    g.beginPath();
                    g.arc(X(ax) + 1, Y(ay) + 1.6, r, 0, TAU);
                    g.fill();
                    g.fillStyle = `rgba(255, ${232 - d.z * 40}, ${190 - d.z * 60}, ${show * (1 - sink)})`;
                    g.beginPath();
                    g.arc(X(ax), Y(ay) - hop * k, r, 0, TAU);
                    g.fill();
                }
                g.restore();
            }
            const q = both(over(t, LAY)) * (1 - both(over(t, OFF)));
            if (q > .01) {
                const L = mix(me.w * .1, reach1, q);
                outside(g, me, () => at(g, me.x + C * L, me.y + N * L, a, 1, 1, () => hand(g, s, { ext: PALM, spread: .5, thumb: .8, arm: Math.max(1.6, L / s) })), a);
            }
            const e = both(over(t, STRING)), fade = 1 - part(t, END - 210, END - 70);
            if (e > 0 && fade > 0) {
                const x0 = p.x - C * rim(p, a), y0 = p.y - N * rim(p, a), x1 = mix(x0, me.x + C * rim(me, a), e), y1 = mix(y0, me.y + N * rim(me, a), e), hum = 4.4 * k * (t > STRING[1] ? Math.exp(-(t - STRING[1]) / 130) : .3) * Math.sin(t / 7);
                for (const [lw, c] of ([[3.4 * k, `rgba(30, 20, 26, ${.6 * fade})`], [1.4 * k, `rgba(255, 244, 220, ${fade})`]])) {
                    g.beginPath();
                    g.moveTo(x0, y0);
                    g.quadraticCurveTo((x0 + x1) / 2 - N * hum * 2, (y0 + y1) / 2 + C * hum * 2, x1, y1);
                    g.lineCap = 'round';
                    g.strokeStyle = c;
                    g.lineWidth = lw;
                    g.stroke();
                }
            }
            if (!twang && t >= STRING[1]) {
                twang = true;
                fan(w, me.x + C * rim(me, a), me.y + N * rim(me, a), a, 1.2, 8, 150);
            }
        } };
});
export const shadowCloak = timed((w) => {
    const { S, F, hi: g, me, k } = w, b = lift(w, me), RISE = [70, 430], EMPTY = [500, 700], FULL = [880, 1060], THROW = [1130, 1430], END = 1580, H = me.h + 8 * k;
    let gone = false, back = false;
    const C = ['#0b0a14', '#1d1a30', '#3b3560'];
    return { ms: END - 60, begin() { b.up(); go(w, me, 0, 10, () => ({}), 2); }, step(t) {
            const f = Math.PI * (t < 700 ? both(over(t, RISE)) : 1 - inn(over(t, THROW), 1.3)), lie = both(part(t, 0, 90)) * (1 - part(t, END - 160, END - 60)), empty = both(over(t, EMPTY)) * (1 - spring(over(t, FULL))), under = t > RISE[1] && t < THROW[0];
            if (!b.off && !under)
                b.draw({});
            if (lie <= 0)
                return;
            const foot = me.t + me.h - 1, tall = H * mix(1, .3, empty), up = -Math.cos(f), stand = Math.sin(f), blow = Math.sin(t / 70) * stand;
            const cloth = (u, v) => { const wide = 1 + .2 * stand * v + .05 * empty, x = me.x + (u - .5) * (me.w + 6 * k) * wide + Math.sin(v * 3 + t / 90) * 7 * k * stand * v, y = foot - tall * v * up - stand * 20 * k * v + Math.sin(u * 13 + t / 60) * (2.4 * stand + 3.4 * empty + .8) * k * v + blow * 3 * v; return [x, y]; };
            g.save();
            g.globalAlpha = lie * (f < .12 ? .72 : mix(.8, .97, Math.min(1, f)));
            fabric(g, cloth, 6, C, 5);
            g.restore();
            const n = 26, e = Array.from({ length: n + 1 }, (_, i) => (cloth(i / n, 1)));
            poly(g, e);
            g.strokeStyle = `rgba(150, 138, 220, ${.75 * lie * Math.min(1, stand + .3)})`;
            g.lineWidth = 1.7 * k;
            g.stroke();
            if (!gone && t >= EMPTY[0] + 60) {
                gone = true;
                for (let i = 14; i--;) {
                    const m = i % 2 ? 1 : -1;
                    F.puff('fog', me.x + m * me.w * rnd(.3, .52), foot - 4, m * rnd(40, 170), rnd(-20, 14), 4 * k, rnd(9, 17) * k, rnd(.28, .46), { a: .42 });
                }
            }
            if (!back && t >= THROW[0] + 40) {
                back = true;
                thump(w, me, 5);
            }
            if (t > THROW[1] - 60 && t < THROW[1] + 40 && often(.8))
                F.puff('dust', me.x + rnd(-.5, .5) * me.w, foot + H * .9, rnd(-50, 50), rnd(-10, 40), 3 * k, rnd(8, 14) * k, .3, { a: .45 });
            if (t >= END - 70)
                b.down(.1);
        } };
});
const STONE = ['#d6c8ae', '#8f816c', '#51473c'], DROP = ['#eafaff', '#6cc0ea', '#24628e'];
export const attunement = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, roomUp = me.t - v.t, above = roomUp > 74 * k, m = me.x < v.x ? 1 : -1, s = 15 * k, r = 13 * k, UP = [40, 260], WATER = 470, FIRE = 760, WIND = 1030, SHUT = 1330, END = 1580;
    const a = above ? -Math.PI / 2 + m * .5 : m > 0 ? -.18 : Math.PI + .18, D = above ? 40 * k : 34 * k, X0 = above ? me.x : me.x + m * me.w * .5, Y0 = above ? me.t : me.y, tip = (q) => ([X0 + Math.cos(a) * D * q, Y0 + Math.sin(a) * D * q]), H = 25 * k;
    let crack = false, light = false, shut = false;
    return { ms: END - 60, begin() { press(S, me.el, .3); }, step(t) {
            const q = spring(over(t, UP)) * (1 - inn(part(t, SHUT + 90, END - 70), 1.6)), [x, y] = tip(q), bob = Math.sin(t / 150) * 1.8 * k, cx = x + m * (above ? 2 : 6) * k, cy = y - H + bob, grip = both(part(t, SHUT, SHUT + 90));
            if (q <= 0)
                return;
            outside(g, me, () => at(g, x, y, a, 1, m, () => hand(g, s, { ext: ACES.map((_, i) => mix(1 - i * .03, .05, grip)), spread: mix(1.15, 0, grip), thumb: 1 - grip, arm: 5 })), a);
            const grow = both(part(t, 170, 330));
            if (t < WATER) {
                const sh = part(t, WATER - 110, WATER), R = r * grow, n = 9;
                at(g, cx + Math.sin(t / 8) * 1.3 * sh, mix(y - 4, cy, grow), t / 900, 1, 1, () => { const P0 = Array.from({ length: n }, (_, i) => { const z = i / n * TAU, c = R * (.84 + .24 * Math.abs(Math.sin(i * 2.3))); return ([Math.cos(z) * c, Math.sin(z) * c * .86]); }); poly(g, P0, true); ink(g, wash(g, -R, -R, R, R, STONE), 1.8, '#231d19'); poly(g, [P0[5], P0[6], P0[7], [R * .1, -R * .12]], true); g.fillStyle = 'rgba(255, 246, 224, .4)'; g.fill(); if (sh > 0) {
                    g.beginPath();
                    g.moveTo(-R * .7 * sh, -R * .3);
                    g.lineTo(-R * .1, R * .1);
                    g.lineTo(R * .16, -R * .3 * sh);
                    g.lineTo(R * .8 * sh, R * .24);
                    g.strokeStyle = DROP[0];
                    g.lineWidth = 2 * k;
                    g.stroke();
                } });
            }
            else if (t < FIRE) {
                const boil = part(t, FIRE - 190, FIRE), z = Math.exp(-(t - WATER) / 130) * Math.sin((t - WATER) / 26) * .3, R = r * mix(1.05, .55, inn(boil, 1.6));
                g.beginPath();
                for (let i = 0; i <= 28; i++) {
                    const b = i / 28 * TAU, c = R * (1 + .06 * Math.sin(b * 3 + t / 70) + boil * .1 * Math.sin(b * 7 + t / 22));
                    g.lineTo(cx + Math.cos(b) * c * (1 + z), cy + Math.sin(b) * c * (1 - z));
                }
                g.closePath();
                const l = g.createRadialGradient(cx - R * .3, cy - R * .4, 0, cx, cy, R * 1.1);
                DROP.forEach((c, i) => l.addColorStop(i / 2, c));
                ink(g, l, 1.6, '#123c58');
                g.beginPath();
                g.ellipse(cx - R * .36, cy - R * .42, R * .24, R * .14, -.6, 0, TAU);
                g.fillStyle = '#ffffff';
                g.fill();
                if (often(.12))
                    F.dot('s', cx, cy + R, rnd(-14, 14), 20, { ramp: RAMP.mana, r: 1.4 * k, life: .3, fall: 700 });
                for (let i = times(boil * 2.4); i--;)
                    F.puff('fog', cx + rnd(-.6, .6) * R, cy - R * .6, rnd(-26, 26), rnd(-110, -50), 3 * k, rnd(9, 17) * k, rnd(.3, .5), { a: .6 });
            }
            else if (t < WIND + 140) {
                const up = spring(part(t, FIRE, FIRE + 150)), tw = both(part(t, WIND - 60, WIND + 140));
                F.light(g, cx, cy, 44 * k * up * (1 - tw), .5, '255, 160, 70');
                g.save();
                g.globalAlpha = 1 - inn(tw, 2);
                at(g, cx, cy + r, tw * 1.1 * m, 1 - tw * .3, 1 + tw * .5, () => flame(g, r * 1.7 * up, r * 2.9 * up, t, ['#c2401a', '#f58a2c', '#ffd15c', '#fff6cf'], m * .2));
                g.restore();
                if (often(.3))
                    F.spark(cx, cy - r, rnd(-40, 40), rnd(-120, -50), 'fire', { life: .35, fall: -60 });
            }
            const air = both(part(t, WIND, WIND + 170)) * (1 - part(t, SHUT + 20, SHUT + 120));
            if (air > 0)
                for (let i = 0; i < 6; i++) {
                    const u = i / 5, W = r * mix(.35, 1.35, u) * mix(1, .3, grip), yy = cy + r * 1.1 - u * r * 2.5, f = t / 62 + i * 1.1;
                    g.beginPath();
                    g.ellipse(cx + Math.sin(t / 90 + u * 3) * 2.4 * k, yy, W, W * .34, 0, f, f + 4.1);
                    g.lineCap = 'round';
                    g.strokeStyle = `rgba(230, 246, 244, ${.9 * air})`;
                    g.lineWidth = (2.6 - u) * k;
                    g.stroke();
                }
            if (!crack && t >= WATER) {
                crack = true;
                for (let i = 13; i--;) {
                    const b = rnd(0, TAU), z = rnd(50, 210);
                    F.shard(cx, cy, Math.cos(b) * z, Math.sin(b) * z - 60, rnd(2, 4.4) * k, STONE, { life: rnd(.4, .7) });
                }
                for (let i = 9; i--;)
                    F.dot('s', cx, cy, rnd(-130, 130), rnd(-170, 0), { ramp: RAMP.mana, r: rnd(.8, 1.7), life: .35, fall: 700 });
            }
            if (!light && t >= FIRE) {
                light = true;
                for (let i = 12; i--;)
                    F.spark(cx, cy, rnd(-90, 90), rnd(-190, -40), 'fire', { life: rnd(.2, .45) });
            }
            if (!shut && t >= SHUT + 70) {
                shut = true;
                for (let i = 16; i--;) {
                    const b = rnd(0, TAU), z = rnd(90, 300);
                    F.puff('dust', cx, cy, Math.cos(b) * z, Math.sin(b) * z, 3 * k, rnd(8, 16) * k, rnd(.2, .4), { a: .55 });
                }
                for (const p of cards(w).filter((c) => Math.hypot(c.x - cx, c.y - cy) < 150 * k).slice(0, 4))
                    S.move(p.el, [{ transform: 'none' }, { transform: `translate(${((p.x - cx) * .03).toFixed(1)}px, ${((p.y - cy) * .05).toFixed(1)}px)`, offset: .3 }, { transform: 'none' }], { duration: 260 });
            }
        } };
});
export const WAYS = {
    'flurry-of-blows': [flurry, 1620], 'step-of-the-wind-disengage': [windStep, 1360], 'stunning-strike': [stunning, 1440], 'stillness-of-mind': [stillMind, 1640], 'empty-body': [emptyBody, 1480],
    'wholeness-of-body': [wholeBody, 1330], 'quivering-palm': [quivering, 1660], 'shadow-cloak': [shadowCloak, 1580], 'elemental-attunement': [attunement, 1580],
    ...paths.WAYS,
};
export const GUARDS = { 'slow-fall': slowFall };
