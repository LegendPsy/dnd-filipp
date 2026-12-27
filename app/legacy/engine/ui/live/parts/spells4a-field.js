// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells4a-field.js
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { tug } from '../holds/world.js';
import { round } from '../holds/first.js';
import { card } from '../ways.js';
import { pourNow } from '../glass.js';
import { jag, volt } from '../../roll-fx/draw.js';
import { often, timed, times } from './circle1-draw.js';
import { flame, pop } from './druid-draw.js';
import { on, prey } from './spells4a-kit.js';
import { lift, pose, rest, ride, sink } from './spells2b-self.js';
import { at, bow, gale, gateKey, hash, ink, line, oasis, paw, portal, run, TAU, xray } from './spells4a-draw.js';
const close = (w, n, ok = () => true) => w.list.filter((p) => p.el !== w.me.el && card(p) && ok(p)).sort((a, b) => Math.hypot(a.x - w.me.x, a.y - w.me.y) - Math.hypot(b.x - w.me.x, b.y - w.me.y)).slice(0, n);
const FIRE = ['#8f2412', '#e2551c', '#ffab3d', '#ffe9a0'];
const boxed = (w) => w.view.l > 4 || w.view.l + w.view.w < w.F.w - 4;
export const wallOfFire = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, low = me.t + me.h + 4 < v.t + v.h - 6 ? me.t + me.h + 4 : me.t - 4, Y = low - me.t > 0 && low - v.t < 90 * k && v.h > 260 ? Math.min(v.t + v.h - 10, low + me.h + 8) : low, BURN = 380, RISE = 190, ms = 1160, far = Math.max(me.x - v.l, v.l + v.w - me.x), GAP = 17 * k, tall = Math.min(86 * k, Y - v.t - 8), box = boxed(w);
    const list = Array.from({ length: Math.ceil(v.w / GAP) + 2 }, (_, i) => { const x0 = v.l + (i - .5) * GAP + (hash(i) - .5) * GAP * .7, x = box ? clamp(x0, v.l + GAP * .5, v.l + v.w - GAP * .5) : x0, end = box ? mix(.45, 1, part(Math.min(x - v.l, v.l + v.w - x), 0, 46 * k)) : 1, d = Math.abs(x - me.x); return { i, x, y: Y + (hash(i + 30) - .5) * 5 * k, at: 40 + d / far * BURN, h: end * tall * mix(.62, 1.05, hash(i + 11)), w: GAP * mix(.75, 1.1, hash(i + 21)) }; }).sort((a, b) => a.y - b.y);
    return { ms, begin() {
            press(S, me.el, .6);
            for (const p of w.list) {
                if (p.el === me.el)
                    continue;
                const d = Y - p.y;
                if (d < -p.h || d > 190 * k)
                    continue;
                const T = 60 + Math.abs(p.x - me.x) / far * BURN + RISE * .5, z = 1 - clamp(d / (200 * k));
                ride(w, p.el, T, ms + 330, (t) => { const q = out(part(t, T, T + 130), 2) * (1 - both(part(t, ms, ms + 320))); return { transform: `translate(${(Math.sin(t / 26 + p.x) * 1.6 * q * z).toFixed(1)}px, ${(-15 * k * q * z).toFixed(1)}px) skewX(${(Math.sin(t / 60 + p.x) * 2.2 * q * z).toFixed(2)}deg)`, filter: `sepia(${(.55 * q * z).toFixed(2)}) saturate(${(1 + 1.3 * q * z).toFixed(2)}) hue-rotate(${(-14 * q * z).toFixed(1)}deg)` }; }, 40);
            }
        }, step(t, o) {
            const run0 = part(t, 40, 40 + BURN), xl = Math.max(v.l, me.x - far * run0), xr = Math.min(v.l + v.w, me.x + far * run0), fade = 1 - inn(part(o, 0, 330));
            if (t > 40 && fade > 0) {
                const sway = (x) => Y + Math.sin(x / 23) * 1.6 * k;
                line(g, run(Math.ceil((xr - xl) / 14) + 2, (q) => { const x = mix(xl, xr, q); return [x, sway(x)]; }), [[9 * k * fade, 'rgba(255, 96, 24, .45)'], [4.4 * k * fade, '#ff8a2c'], [1.8 * k * fade, '#fff1b8']]);
            }
            if (run0 < 1 && t > 40)
                for (const [x, m] of [[xl, -1], [xr, 1]])
                    for (let i = times(2.4); i--;)
                        F.spark(x, Y, -m * rnd(0, 180), rnd(-240, 20), 'fire', { life: rnd(.2, .45) });
            for (const f of list) {
                const q = part(t, f.at, f.at + RISE);
                if (q <= 0)
                    continue;
                const [x, y, e] = w.pull(f.x, f.y, o);
                if (e > .96)
                    continue;
                const H = f.h * (out(q, 2) * 1.18 - .18 * part(q, .5, 1)) * (1 + .16 * Math.sin(t / 74 + f.i * 1.9)) * (1 - .8 * e), W = f.w * mix(.5, 1, q) * (1 - .7 * e);
                at(g, x, y, 0, 1, 1, () => flame(g, W, H, t + f.i * 137, FIRE, Math.sin(t / 130 + f.x / 60) * .12));
            }
            if (o < 0 && t > 200)
                for (let i = times(1.3 * w.f); i--;) {
                    const x = rnd(xl, xr);
                    F.spark(x, Y - rnd(20, 80) * k, rnd(-24, 24), rnd(-190, -70), 'fire', { life: rnd(.35, .75), fall: -60 });
                }
            if (o < 0 && t > 300)
                for (let i = times(.22 * w.f); i--;)
                    F.puff('fire', rnd(xl, xr), Y - tall * .8, rnd(-12, 12), rnd(-120, -60), 5 * k, rnd(12, 20) * k, .4, { a: .6 });
        } };
});
export const radiance = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, C = ([me.x, me.y]), OPEN = [30, 560], ms = 1180, box = boxed(w), R1 = Math.min(Math.max(...[[v.l, v.t], [v.l + v.w, v.t], [v.l, v.t + v.h], [v.l + v.w, v.t + v.h]].map(([x, y]) => Math.hypot(x - C[0], y - C[1]))) + 20, box ? 1e4 : 560 * k), all = w.list.filter((p) => card(p)).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)).slice(0, 26);
    const bones = all.map((p) => ({ p, im: null, d: Math.hypot(p.x - C[0], p.y - C[1]) }));
    const size = (t, o) => R1 * (out(part(t, OPEN[0], OPEN[1]), 1.5)) * (1 + .012 * Math.sin(t / 70)) * (1 - inn(part(o, 0, 440), 1.3));
    return { ms, begin() {
            press(S, me.el, .5);
            for (const b of bones) {
                if (b.p.el === me.el)
                    continue;
                const T = OPEN[0] + part(b.d, 0, R1) * 380, s = hash(b.p.x + b.p.y) > .5 ? 1 : -1;
                ride(w, b.p.el, T, ms + 340, (t) => { const q = both(part(t, T + 60, T + 330)) * (1 - both(part(t, ms + 30, ms + 330))), z = Math.sin(t / 105 + b.p.x); return { transform: `translate(${(z * 2.4 * q).toFixed(1)}px, ${(7 * k * q).toFixed(1)}px) rotate(${(s * 4.5 * q + z * 1.3 * q).toFixed(2)}deg) scale(${(1 + .02 * q).toFixed(3)}, ${(1 - .06 * q).toFixed(3)})` }; }, 30);
            }
        }, step(t, o) {
            const R = size(t, o);
            if (R < 2)
                return;
            const q = o < 0 ? 0 : inn(part(o, 0, 440), 1.6), X = mix(C[0], w.c.x, q), Y = mix(C[1], w.c.y, q), r2 = Math.max(6, R);
            if (box)
                for (const c of [lo, g]) {
                    c.save();
                    c.beginPath();
                    c.rect(v.l, v.t, v.w, v.h);
                    c.clip();
                }
            const l = lo.createRadialGradient(X, Y, 0, X, Y, r2);
            l.addColorStop(0, 'rgba(246, 255, 190, .85)');
            l.addColorStop(.16, 'rgba(206, 238, 92, .62)');
            l.addColorStop(.7, 'rgba(142, 196, 60, .4)');
            l.addColorStop(1, 'rgba(126, 190, 60, .3)');
            lo.fillStyle = l;
            lo.beginPath();
            lo.arc(X, Y, r2, 0, TAU);
            lo.fill();
            g.save();
            g.beginPath();
            g.arc(X, Y, r2, 0, TAU);
            g.clip();
            for (const b of bones) {
                if (Math.hypot(b.p.x - X, b.p.y - Y) > R + b.p.w * .6)
                    continue;
                b.im || (b.im = xray(b.p.w, b.p.h, b.p.x * 3 + b.p.y));
                const s = hash(b.p.x + b.p.y) > .5 ? 1 : -1, T = OPEN[0] + part(b.d, 0, R1) * 380, z0 = b.p.el === me.el ? 0 : both(part(t, T + 60, T + 330)) * (1 - both(part(t, ms + 30, ms + 330))), z = Math.sin(t / 105 + b.p.x);
                at(g, b.p.x + z * 2.4 * z0, b.p.y + 7 * k * z0, (s * 4.5 * z0 + z * 1.3 * z0) * Math.PI / 180, 1 + .02 * z0, 1 - .06 * z0, () => g.drawImage((b.im), -b.p.w / 2, -b.p.h / 2, b.p.w, b.p.h));
            }
            g.restore();
            const edge = (z) => { g.beginPath(); for (let i = 0; i <= 72; i++) {
                const a = i / 72 * TAU, e = R * z + Math.sin(a * 9 + t / 60) * 3 * k + Math.sin(a * 17 - t / 43) * 2 * k;
                g.lineTo(X + Math.cos(a) * e, Y + Math.sin(a) * e);
            } g.closePath(); };
            for (const [z, lw, c] of ([[1, 11, 'rgba(196, 240, 80, .28)'], [1, 3.4, 'rgba(222, 255, 130, .9)'], [.985, 1.2, '#fbffe0']])) {
                edge(z);
                g.strokeStyle = c;
                g.lineWidth = lw * k;
                g.stroke();
            }
            if (box)
                for (const c of [lo, g])
                    c.restore();
            if (o < 0)
                for (let i = times(.9 * w.f); i--;) {
                    const a = rnd(0, TAU), r = R * Math.sqrt(Math.random()), x = X + Math.cos(a) * r, y = Y + Math.sin(a) * r;
                    if (x < v.l + 9 || x > v.l + v.w - 9 || y > v.t + v.h)
                        continue;
                    F.puff('sick', x, y, rnd(-14, 14), rnd(-46, -12), 2.4 * k, rnd(5, 9) * k, rnd(.4, .7), { a: .6 });
                }
            if (q > 0 && often(1.2))
                F.spark(X, Y, rnd(-60, 60), rnd(-60, 60), 'acid', { life: .3, fall: 0 });
        } };
});
export const stormSphere = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ps = close(w, v.w > 700 ? 5 : 4), R = Math.min(96 * k, v.w * .32), X0 = clamp(mix(me.x, v.x, .5), v.l + R + 6, v.l + v.w - R - 6), Y0 = clamp(me.y, v.t + R * .9, v.t + v.h - R * .9), GROW = [20, 380], GRAB = 180, IN = [230, 520], ms = 1290, HOME = ms + 420, BOLT = [690, 1010], far = w.list.filter((p) => p.el !== me.el && card(p) && !ps.some((q) => q.el === p.el)).sort((a, b) => Math.abs(Math.hypot(a.x - X0, a.y - Y0) - R * 2) - Math.abs(Math.hypot(b.x - X0, b.y - Y0) - R * 2)).slice(0, 2), marks = far.length ? far : [me];
    let ups = [];
    let done = false, n = 0, z0 = 0;
    let bolt = [];
    const swirl = (t) => t / 118;
    return { ms, begin() { press(S, me.el, .5); }, step(t, o) {
            if (!ups.length && t >= GRAB)
                ups = ps.map((p) => lift(w, p));
            const grow = out(part(t, GROW[0], GROW[1]), 1.8), [cx, cy, zz, e] = sink(w, o, X0, Y0, 380), r = R * grow * zz * (1 + .025 * Math.sin(t / 36));
            ps.forEach((p, i) => {
                var _a, _b;
                const into = both(part(t, IN[0] + i * 26, IN[1] + i * 26)), back = o < 0 ? 0 : both(part(o, 30 + i * 22, HOME - ms - 10)), q = into * (1 - back), a = swirl(t) * (1.1 - i * .04) + i * TAU / ps.length, rr = R * (.62 + .1 * Math.sin(t / 90 + i)), x = X0 + Math.cos(a) * rr, y = Y0 + Math.sin(a) * rr * .5 + Math.sin(a * .5 + i * 2) * R * .3, depth = Math.sin(a), s = mix(1, mix(.52, .66, (depth + 1) / 2), q);
                (_a = ups[i]) === null || _a === void 0 ? void 0 : _a.put(pose((x - p.x) * q, (y - p.y) * q - Math.sin(part(t, GRAB, IN[1]) * Math.PI) * 24 * k, (Math.sin(a) * 26 + Math.sin(t / 50 + i) * 9) * q, s, s * mix(1, .82, q)));
                if ((_b = ups[i]) === null || _b === void 0 ? void 0 : _b.l[0])
                    ups[i].l[0].style.zIndex = '';
            });
            if (t >= HOME && !done) {
                done = true;
                for (const u of ups)
                    u.home();
                for (const p of ps)
                    tug(S, p.el, 0, 2, 160);
            }
            if (r > 3 && e < 1) {
                gale(lo, cx, cy, r, swirl(t), true, k * zz);
                gale(g, cx, cy, r, swirl(t), false, k * zz);
                if (o < 0)
                    for (let i = times(1.4); i--;) {
                        const a = rnd(0, TAU), d = F.dot('s', cx + Math.cos(a) * r * 1.5, cy + Math.sin(a) * r * 1.2, -Math.sin(a) * 260, Math.cos(a) * 200, { c: ['rgba(236, 244, 255, .9)', 'rgba(140, 166, 210, .8)'], r: rnd(.8, 1.7) * k, life: .35, drag: 1, fall: 0 });
                        if (d)
                            d.to = { x: cx, y: cy, k: 30 };
                    }
            }
            for (const [i, T] of BOLT.entries()) {
                const p = marks[i % marks.length], s = part(t, T, T + 210);
                if (t < T || s >= 1)
                    continue;
                if (n <= i) {
                    n = i + 1;
                    const a = Math.atan2(p.y - Y0, p.x - X0);
                    bolt = [jag(X0 + Math.cos(a) * R * .5, Y0 + Math.sin(a) * R * .5, p.x, p.t + p.h * .3, 46 * k), jag(p.x, p.t + p.h * .3, p.x + rnd(-40, 40), p.t + p.h + 12, 20 * k)];
                    tug(S, p.el, Math.cos(a) * 12, Math.sin(a) * 9, 320, Math.sign(Math.cos(a)) * 5);
                    for (let j = 0; j < 20; j++)
                        F.spark(p.x, p.t + p.h * .3, rnd(-240, 240), rnd(-240, 80), 'elec', { life: rnd(.2, .45) });
                }
                if (t - z0 > 45) {
                    z0 = t;
                    bolt = bolt.map((b) => b.map(([x, y], j) => (j && j < b.length - 1 ? [x + rnd(-3, 3), y + rnd(-3, 3)] : [x, y])));
                }
                for (const b of bolt)
                    volt(g, b, 2.6 * k * (1 - s * .6), (1 - s) ** .7);
            }
        } };
});
export const waterySphere = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, p = prey(w, 120, 24 * k, 24 * k), R = Math.max(50 * k, p.w * .4), q = w.near(p.x + (p.x > v.x ? -1 : 1) * p.w * 1.15, p.y + 10, [p, me]) || me, GROW = [20, 260], EAT = [250, 480], ROLL = [560, 790], BACK = [830, 1090], ms = 1160, DROP = ms + 170, LAND = ms + 330;
    const d = Math.hypot(q.x - p.x, q.y - p.y) || 1, ux = (q.x - p.x) / d, uy = (q.y - p.y) / d, stop = Math.max(16 * k, d - p.w * .3 - R);
    let up = null, bump = false, done = false, burst = false, roll = 0, lx = me.x;
    return { ms, begin() { press(S, me.el, .5); }, step(t, o) {
            const go = both(part(t, GROW[0] + 90, EAT[1])), a = both(part(t, ROLL[0], ROLL[1])) - both(part(t, BACK[0], BACK[1])), x0 = mix(me.x, p.x, go) + ux * stop * a, y0 = mix(me.y, p.y, go) + uy * stop * a, [x, y, z, e] = sink(w, o, x0, y0, 330), wob = Math.sin(part(t, EAT[0], EAT[1] + 120) * Math.PI) * .1 + Math.sin(part(t, ROLL[1] - 20, ROLL[1] + 160) * TAU) * .09, r = R * out(part(t, GROW[0], GROW[1]), 1.8) * z;
            roll += (x - lx) / R;
            lx = x;
            if (!up && t >= EAT[0] + 60) {
                up = lift(w, p);
                for (let i = 0; i < 16; i++)
                    F.dot('d', p.x + rnd(-.5, .5) * p.w, p.y, rnd(-170, 170), rnd(-190, -30), { c: ['#f2fdff', '#4fa9d8'], r: rnd(1.4, 3.6) * k, fall: 620, life: .5 });
            }
            if (up && !done) {
                const s = both(part(t, EAT[0] + 60, EAT[1])), rel = both(part(o, 40, LAND - ms)), m = s * (1 - rel), sc = Math.min(.66, R * 1.5 / p.w);
                up.put(pose((x0 - p.x) * m + Math.sin(t / 170) * 6 * k * m, (y0 - p.y) * m + Math.sin(t / 130) * 6 * k * m - Math.sin(rel * Math.PI) * 10, (Math.sin(t / 240) * 24 + a * 60) * m, mix(1, sc, m)));
                if (t >= LAND) {
                    done = true;
                    up.home();
                    S.move(p.el, [{ transform: 'none' }, { transform: 'translateY(4px) scale(1.05, .88)', offset: .3 }, { transform: 'none' }], { duration: 190 });
                    for (let i = 0; i < 22; i++)
                        F.dot('d', p.x + rnd(-.5, .5) * p.w, p.t + p.h, rnd(-220, 220), rnd(-160, 0), { c: ['#f2fdff', '#4fa9d8'], r: rnd(1.4, 3.6) * k, fall: 700, life: .5 });
                }
            }
            if (!bump && t >= ROLL[1] - 30) {
                bump = true;
                if (q.el !== me.el)
                    tug(S, q.el, ux * 17, uy * 13, 420, Math.sign(ux || 1) * 5);
                for (let i = 0; i < 16; i++)
                    F.dot('d', x + ux * R, y + uy * R, rnd(-140, 140), rnd(-200, 0), { c: ['#f2fdff', '#4fa9d8'], r: rnd(1.4, 3.2) * k, fall: 620, life: .5 });
            }
            if (!burst && t >= DROP) {
                burst = true;
                for (let i = 0; i < 20; i++)
                    F.dot('d', p.x + rnd(-30, 30), p.y - 20, rnd(-190, 190), rnd(-160, 40), { c: ['#ffffff', '#5fb8e0'], r: rnd(1.4, 3.4) * k, fall: 640, life: .45 });
            }
            if (r < 2 || e >= 1)
                return;
            const sx = 1 + wob, sy = 1 - wob, tilt = Math.atan2(uy, ux);
            on(lo, { ...p, x: 0, y: 0 }, { x, y, sx, sy }, () => { const l = lo.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r); l.addColorStop(0, 'rgba(176, 232, 248, .8)'); l.addColorStop(.6, 'rgba(66, 154, 206, .82)'); l.addColorStop(1, 'rgba(22, 82, 142, .92)'); lo.beginPath(); lo.arc(0, 0, r, 0, TAU); lo.fillStyle = l; lo.fill(); });
            on(g, { ...p, x: 0, y: 0 }, { x, y, sx, sy }, () => {
                g.save();
                g.beginPath();
                g.arc(0, 0, r, 0, TAU);
                g.clip();
                const l = g.createRadialGradient(r * .1, r * .2, r * .3, 0, 0, r);
                l.addColorStop(0, 'rgba(130, 214, 240, .1)');
                l.addColorStop(.72, 'rgba(70, 168, 218, .24)');
                l.addColorStop(1, 'rgba(18, 78, 140, .78)');
                g.fillStyle = l;
                g.fillRect(-r, -r, r * 2, r * 2);
                for (let j = 0; j < 5; j++) {
                    const A = roll + j * 1.26, w0 = Math.cos(A) * r;
                    g.beginPath();
                    g.ellipse(0, 0, Math.max(1, Math.abs(w0)), r * .93, tilt + .2, w0 > 0 ? -1.2 : Math.PI - 1.2, w0 > 0 ? .9 : Math.PI + .9);
                    g.strokeStyle = 'rgba(226, 250, 255, .5)';
                    g.lineWidth = 2.4 * k;
                    g.stroke();
                }
                for (let j = 0; j < 7; j++) {
                    const u = (t / 620 + hash(j)) % 1, X = (hash(j + 5) - .5) * r * 1.2 + Math.sin(t / 60 + j) * 3;
                    g.beginPath();
                    g.arc(X, r * (.8 - 1.5 * u), mix(1.4, 4, hash(j + 9)) * k, 0, TAU);
                    g.strokeStyle = 'rgba(240, 254, 255, .9)';
                    g.lineWidth = 1.2;
                    g.stroke();
                }
                g.restore();
                g.beginPath();
                g.arc(0, 0, r, 0, TAU);
                g.strokeStyle = '#174f7e';
                g.lineWidth = 2.2;
                g.stroke();
                g.beginPath();
                g.arc(0, 0, r - 2.6, 0, TAU);
                g.strokeStyle = 'rgba(206, 244, 255, .75)';
                g.lineWidth = 1.6;
                g.stroke();
                g.beginPath();
                g.ellipse(-r * .42, -r * .52, r * .26, r * .13, -.7, 0, TAU);
                g.fillStyle = 'rgba(255, 255, 255, .92)';
                g.fill();
                g.beginPath();
                g.arc(-r * .68, -r * .2, r * .06, 0, TAU);
                g.fill();
            });
            if (o < 0 && Math.abs(a) > .02 && Math.abs(a) < .98 && often(1))
                F.dot('d', x + rnd(-.5, .5) * r, y + r * .9, rnd(-60, 60), rnd(-50, 0), { c: ['#e6faff', '#4fa9d8'], r: rnd(1, 2.6) * k, fall: 200, life: .5 });
        } };
});
const ACID = ['#fbffd0', '#c6ee3e', '#6f9c14', '#26380a'];
function acidBall(g, x, y, r, a, t) {
    at(g, x, y, a, 1, 1, () => { g.beginPath(); for (let i = 0; i <= 26; i++) {
        const b = i / 26 * TAU, tail = Math.max(0, -Math.cos(b)) ** 6 * r * 1.7, q = r + Math.sin(b * 4 + t / 34) * r * .07 + tail;
        g.lineTo(Math.cos(b) * q, Math.sin(b) * Math.min(q, r * 1.02));
    } g.closePath(); const l = g.createRadialGradient(r * .2, -r * .3, 1, 0, 0, r * 1.2); l.addColorStop(0, ACID[0]); l.addColorStop(.45, ACID[1]); l.addColorStop(1, ACID[2]); ink(g, l, 2, ACID[3]); for (const [u, m, z] of [[-.3, .35, .2], [.25, .45, .13], [-.55, -.2, .15]]) {
        g.beginPath();
        g.arc(u * r, m * r, z * r, 0, TAU);
        g.strokeStyle = 'rgba(251, 255, 208, .9)';
        g.lineWidth = 1.3;
        g.stroke();
    } });
}
export const vitriolic = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = prey(w, 135, 10), FLY = [50, 390], EAT = [420, 1040], GROW = [1160, 1660], N = 46, A = ([me.x, me.t]), B = ([p.x, p.y]), M = ([mix(A[0], B[0], .5), Math.min(A[1], B[1]) - 84 * k]), near = close(w, 9, (q) => q.el !== p.el && Math.hypot(q.x - p.x, q.y - p.y) < 210 * k).slice(0, 5);
    const drops = Array.from({ length: 14 }, (_, i) => { const q = near[i % Math.max(1, near.length)] || p; return { x: q.x + rnd(-.42, .42) * q.w, y: q.y + rnd(-.36, .36) * q.h, at: 400 + rnd(150, 300), r: rnd(3.4, 7.4) * k, hit: false }; });
    let up = null, hit = false, done = false;
    const edge = (i, q) => { const j = i % N; return clamp(1 - q * mix(.62, 1.06, hash(j * 1.7 + 3)) - .05 * Math.min(1, q * 5) * Math.sin(j * 2.3 + q * 24)); };
    return { ms: GROW[1] + 40, begin() { press(S, me.el, .5); }, step(t) {
            const fly = part(t, FLY[0], FLY[1]);
            if (fly > 0 && fly < 1) {
                const u = mix(fly, inn(fly, 1.5), .5), [x, y] = bow(A, M, B, u), [x2, y2] = bow(A, M, B, Math.max(0, u - .04));
                acidBall(g, x, y, mix(7, 17, out(part(fly, 0, .3))) * k, Math.atan2(y - y2, x - x2), t);
                if (often(1))
                    F.dot('d', x, y, rnd(-40, 40), rnd(-20, 40), { c: [ACID[0], ACID[2]], r: rnd(1.2, 3) * k, fall: 420, life: .4 });
            }
            if (!hit && fly >= 1) {
                hit = true;
                up = lift(w, p);
                shove(S, p, { push: 9, far: 130, list: rest(w, p) });
                for (let i = 0; i < 40; i++) {
                    const a = rnd(0, TAU), z = rnd(60, 330);
                    F.dot('d', p.x, p.y, Math.cos(a) * z, Math.sin(a) * z * .7 - 90, { c: [i % 3 ? ACID[1] : ACID[0], ACID[2]], r: rnd(1.4, 4.4) * k, fall: 620, life: rnd(.35, .7) });
                }
                for (let i = 0; i < 9; i++)
                    F.puff('acid', p.x + rnd(-30, 30), p.y + rnd(-14, 14), rnd(-90, 90), rnd(-90, 20), 7 * k, rnd(20, 32) * k, .35, { a: .9 });
            }
            if (!hit || done)
                return;
            const q = both(part(t, EAT[0], EAT[1])) * .74 * (1 - both(part(t, GROW[0], GROW[1]))), box = up === null || up === void 0 ? void 0 : up.l[0], melt = t < GROW[0], pts = (Array.from({ length: N }, (_, i) => { const [x, y, nx, ny] = round(p, i / N, 0), z = edge(i, q); return [p.x + (x - p.x) * z, p.y + (y - p.y) * mix(z, 1, .15 * z), nx, ny]; }));
            if (t >= GROW[1]) {
                done = true;
                up === null || up === void 0 ? void 0 : up.home();
                tug(S, p.el, 0, 2, 170);
                return;
            }
            const jit = melt ? Math.sin(t / 8) * 1.2 : 0;
            up === null || up === void 0 ? void 0 : up.put(pose(jit, q * 5 * k, Math.sin(t / 40) * 1.4 * Math.min(1, q * 3), 1));
            if (box)
                box.style.clipPath = q > .004 ? `polygon(${pts.map(([x, y]) => `${(x - p.l).toFixed(1)}px ${(y - p.t).toFixed(1)}px`).join(', ')})` : 'none';
            const foam = part(t, EAT[0] - 20, EAT[0] + 90) * (1 - part(t, GROW[1] - 200, GROW[1] - 20));
            if (foam > 0)
                pts.forEach(([x, y, nx, ny], i) => { for (let j = 0; j < 3; j++) {
                    const u = (t / mix(170, 330, hash(i + j * 50)) + hash(i * 3 + j)) % 1, r = mix(1.4, 6.4, hash(i + j * 17)) * k * Math.sin(u * Math.PI) * foam * (melt ? 1 : .7);
                    if (r < .6)
                        continue;
                    const X = x + nx * (u * 7 - 2) * k + jit + (hash(i + j) - .5) * 9, Y = y + ny * (u * 5 - 2) * k + q * 5 * k - u * 5 * k;
                    g.beginPath();
                    g.arc(X, Y, r, 0, TAU);
                    g.fillStyle = j ? 'rgba(198, 238, 62, .82)' : 'rgba(251, 255, 208, .9)';
                    g.fill();
                    g.strokeStyle = ACID[2];
                    g.lineWidth = 1;
                    g.stroke();
                } });
            if (melt) {
                for (let i = times(1.1); i--;) {
                    const [x, y] = pts[Math.floor(rnd(0, N))];
                    F.puff('acid', x, y, rnd(-14, 14), rnd(-90, -40), 3 * k, rnd(9, 15) * k, rnd(.35, .6), { a: .65 });
                }
                if (often(.6)) {
                    const [x, y] = pts[Math.floor(rnd(N * .3, N * .7))];
                    F.dot('d', x, y, rnd(-14, 14), rnd(20, 90), { c: [ACID[1], ACID[2]], r: rnd(1.4, 3) * k, fall: 520, life: .4 });
                }
            }
            for (const d of drops) {
                if (t < d.at)
                    continue;
                const a = part(t, d.at, d.at + 620);
                if (!d.hit) {
                    d.hit = true;
                    for (let i = 0; i < 3; i++)
                        F.puff('acid', d.x, d.y, rnd(-20, 20), rnd(-70, -30), 3 * k, 9 * k, .45, { a: .7 });
                }
                if (a >= 1)
                    continue;
                const r = d.r * out(part(t, d.at, d.at + 60)) * (1 - inn(a, 2));
                g.beginPath();
                g.ellipse(d.x, d.y, r * 1.25, r, 0, 0, TAU);
                ink(g, ACID[1], 1.3, ACID[2]);
                g.beginPath();
                g.arc(d.x - r * .3, d.y - r * .3, r * .3, 0, TAU);
                g.fillStyle = ACID[0];
                g.fill();
                if (often(.12))
                    F.puff('acid', d.x, d.y, rnd(-8, 8), -50, 2 * k, 7 * k, .4, { a: .55 });
            }
        } };
});
export const mirage = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, p = prey(w, 150, 20), IN = [40, 520], RUN = [560, 960], DIP = [960, 1240], TEAR = [1230, 1620], HOME = [1500, 1860];
    let im = null;
    let up = null, mine = (null), spit = false, done = false;
    const M = 62 * k, W = v.w + M * 2, n = Math.max(1, Math.round(W / (430 * k))), lakes = Array.from({ length: n }, (_, j) => ([v.l - M + W * (j + .5) / n + (j % 2 ? 20 : -10) * k, v.t + v.h * (.66 + .05 * (j % 2))])).sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.y) - Math.hypot(b[0] - p.x, b[1] - p.y)), lake = lakes[0], HOPS = 4;
    return { ms: HOME[1] + 40, begin() { im = oasis(v.w + M * 2, v.h, k); pourNow(me.el); mine = lift(w, me); up = lift(w, p); }, step(t) {
            const q = part(t, IN[0], IN[1]), gone = part(t, TEAR[0], TEAR[1]), a = out(q, 1.4) * (1 - inn(gone, 1.3));
            if (a > .01 && im) {
                const h = 5 * k, N = Math.ceil(v.h / h), wild = (1 - both(q)) * 46 * k + inn(gone, 1.4) * 150 * k + 2.2 * k, z = im.height / v.h;
                lo.save();
                lo.beginPath();
                lo.rect(v.l, v.t, v.w, v.h);
                lo.clip();
                for (let i = 0; i < N; i++) {
                    const y = i * h, late = clamp(a * 1.9 - .9 * hash(i * 3.1)), dx = Math.sin(y / (19 * k) + t / 92) * wild * (.55 + .45 * hash(i)) + (hash(i + 5) - .5) * inn(gone, 1.6) * v.w * .7;
                    if (late <= .02)
                        continue;
                    lo.globalAlpha = late * .95;
                    lo.drawImage(im, 0, y * z, im.width, Math.min(h * z, im.height - y * z), v.l - M + dx, v.t + y - inn(gone) * 30 * hash(i + 9), W, h + .6);
                }
                lo.restore();
            }
            if (t < IN[1] && often(.8))
                F.puff('dust', rnd(v.l, v.l + v.w), rnd(v.t + v.h * .5, v.t + v.h), rnd(20, 90), rnd(-14, 0), 4 * k, 13 * k, .5, { a: .35 });
            mine === null || mine === void 0 ? void 0 : mine.put(pose(0, -5 * k * a, Math.sin(t / 150) * 1.4 * a, 1 + .03 * a));
            const go = part(t, RUN[0], RUN[1]), back = both(part(t, HOME[0], HOME[1])), see = Math.sin(part(t, IN[1] - 120, RUN[0]) * Math.PI), hop = go > 0 && go < 1 ? Math.abs(Math.sin(go * HOPS * Math.PI)) : 0, m = both(go) * (1 - back), sink0 = Math.sin(part(t, DIP[0] - 30, DIP[1]) * Math.PI), shake = part(t, DIP[1], DIP[1] + 40) * (1 - part(t, HOME[0], HOME[0] + 80)), X = (lake[0] - p.x) * m, Y = (lake[1] - p.h * .5 - p.y) * m - hop * 20 * k - Math.sin(back * Math.PI) * 26 * k + sink0 * 12 * k - see * 10 * k, r = Math.sign(lake[0] - p.x || 1) * (go > 0 && go < 1 ? Math.sin(go * HOPS * Math.PI) * 5 : 0) + sink0 * 9 + Math.sin(t / 13) * 6 * shake;
            if (!done)
                up === null || up === void 0 ? void 0 : up.put(pose(X, Y, r, 1 + see * .04));
            if (go > 0 && go < 1 && often(.7))
                F.puff('dust', p.x + X, p.y + Y + p.h * .5, rnd(-40, 40), rnd(-30, 0), 4 * k, 12 * k, .35, { a: .7 });
            if (sink0 > .2 && t < TEAR[0] && often(1.4))
                F.dot('d', p.x + X + rnd(-.5, .5) * p.w, p.y + Y + p.h * .5, rnd(-90, 90), rnd(-150, -40), { c: ['#f2fdff', '#4fa9d8'], r: rnd(1.4, 3) * k, fall: 520, life: .4 });
            if (!spit && t >= DIP[1]) {
                spit = true;
                for (let i = 0; i < 46; i++)
                    F.dot('d', p.x + X + rnd(-.4, .4) * p.w, p.y + Y + p.h * .2, rnd(-240, 240), rnd(-290, -30), { c: ['#ffe2a4', '#c98a44'], r: rnd(1.2, 3) * k, fall: 620, life: rnd(.4, .8) });
            }
            if (shake > .2 || (back > 0 && back < 1))
                for (let i = times(1.3); i--;)
                    F.dot('d', p.x + X + rnd(-.5, .5) * p.w, p.y + Y + rnd(-.3, .5) * p.h, rnd(-130, 130) * (shake + .3), rnd(-60, 40), { c: ['#ffe2a4', '#c98a44'], r: rnd(1, 2.4) * k, fall: 520, life: .45 });
            if (t >= HOME[1] && !done) {
                done = true;
                up === null || up === void 0 ? void 0 : up.home();
                mine === null || mine === void 0 ? void 0 : mine.home();
                tug(S, p.el, 0, 3, 180);
            }
        } };
});
const DEMON = { hi: '#ff9a7c', mid: '#b52f3c', low: '#5e1230', edge: '#26060f' };
export const gateSeal = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, ry = 62 * k, rx = 36 * k, up = me.y - v.t > v.h * .45 ? -1 : 1, X = clamp(me.x + (me.x < v.x ? 1 : -1) * me.w * .62, v.l + rx + 24 * k, v.l + v.w - rx - 24 * k), Y = clamp(me.y + up * 96 * k, v.t + ry + 8, v.t + v.h - ry - 8), OPEN = [20, 260], CLAW = [180, 520], FLY = [330, 560], TURN = [570, 720], SNAP = 740, BAND = [800, 860, 920], KNOCK = [1060, 1240, 1400], HEAL = [1460, 1690];
    let snap = false, band = 0, knock = 0;
    const s = 34 * k, dir = X > me.x ? 1 : -1;
    return { ms: 1720, begin() { press(S, me.el, .4); for (const el of rest(w)) {
            const q = S.at(el), dx = q.x - X, dy = q.y - Y, d = Math.hypot(dx, dy) || 1, z = Math.exp(-d / (120 * k));
            if (z > .15)
                ride(w, el, OPEN[0], SNAP + 120, (t) => { const u = out(part(t, OPEN[0], OPEN[1]), 2) * (1 - both(part(t, SNAP, SNAP + 110))); return { transform: `translate(${(dx / d * 13 * z * u + Math.sin(t / 15) * z * u).toFixed(1)}px, ${(dy / d * 10 * z * u).toFixed(1)}px) rotate(${(Math.sign(dx) * 4 * z * u).toFixed(2)}deg)` }; }, 24);
        } }, step(t) {
            const bang = KNOCK.reduce((m, T, i) => m + Math.sin(part(t, T, T + 110) * Math.PI) * [1, .62, .3][i], 0), open = out(part(t, OPEN[0], OPEN[1]), 2) * mix(1, .3, both(part(t, SNAP, BAND[2]))) * (1 - both(part(t, HEAL[0], HEAL[1]))) + bang * .12, H = ry * mix(.5, 1, part(t, OPEN[0], OPEN[1])) * (1 - .35 * part(t, HEAL[0], HEAL[1]));
            at(g, X, Y, Math.sin(t / 60) * .02, 1, 1, () => {
                portal(g, rx, H, open, t);
                if (open > .1 && t < SNAP && often(1.1)) {
                    const a = rnd(0, TAU);
                    F.spark(X + Math.cos(a) * rx, Y + Math.sin(a) * ry, -Math.sin(a) * 110, Math.cos(a) * 110, 'fire', { life: .35, fall: 0 });
                }
                const c = both(part(t, CLAW[0], CLAW[1])) * (1 - inn(part(t, TURN[0], SNAP), 1.4)), cut = 1 - part(t, HEAL[0], HEAL[1]);
                if (c > .1)
                    for (let i = times(2.4 * c * (.5 + .5 * Math.sin(t / 60))); i--;)
                        F.puff(i % 3 ? 'necro' : 'fire', X + rnd(-.4, .4) * rx, Y + rnd(-.6, .6) * ry, -dir * rnd(80, 330), rnd(-70, 70), 5 * k, rnd(14, 28) * k, rnd(.3, .55), { a: .7 });
                for (let j = 0; j < 3; j++) {
                    const q = both(part(t, CLAW[0] + 60 + j * 34, CLAW[0] + 210 + j * 34)) * cut;
                    if (q <= 0)
                        continue;
                    const y = (j - 1) * 21 * k, x0 = -dir * rx * .72, x1 = x0 - dir * 42 * k * q, w1 = 4.4 * k;
                    g.beginPath();
                    g.moveTo(x0, y - w1);
                    g.quadraticCurveTo((x0 + x1) / 2, y - w1 + 8 * k * q, x1, y + 12 * k * q);
                    g.quadraticCurveTo((x0 + x1) / 2, y + w1 + 5 * k * q, x0, y + w1);
                    g.closePath();
                    g.shadowColor = '#ff7a2c';
                    g.shadowBlur = 10;
                    ink(g, '#1a0708', 1.5, '#ff9a4c');
                    g.shadowBlur = 0;
                }
            });
            const f = both(part(t, FLY[0], FLY[1])), turn = both(part(t, TURN[0], TURN[1]));
            if (t > FLY[0] && t < SNAP) {
                const [x, y] = bow([me.x, me.y], [mix(me.x, X, .4), Math.min(me.y, Y) - 60 * k], [X - dir * s * .5, Y], f);
                at(g, x, y, dir > 0 ? (1 - f) * -6 : Math.PI + (1 - f) * 6, mix(.4, 1, f), mix(.4, 1, f) * Math.cos(turn * Math.PI), () => gateKey(g, s));
            }
            if (!snap && t >= SNAP) {
                snap = true;
                shove(S, { x: X, y: Y }, { push: 8, far: 140, list: rest(w) });
                for (let i = 0; i < 22; i++)
                    F.spark(X - dir * s * .4, Y, rnd(-220, 220), rnd(-220, 60), 'gold', { life: rnd(.25, .55) });
            }
            if (t >= SNAP && t < SNAP + 460) {
                const T = (t - SNAP) / 1000;
                at(g, X - dir * s * .5 - dir * 130 * k * T, Y - 150 * k * T + 900 * k * T * T, dir * -12 * T + (dir > 0 ? 0 : Math.PI), 1, 1, () => { g.globalAlpha = 1 - part(t, SNAP + 330, SNAP + 460); gateKey(g, s, true, false); });
            }
            const fade = 1 - part(t, HEAL[0] + 60, HEAL[1]);
            if (fade > 0)
                BAND.forEach((T, i) => { const q = part(t, T - 70, T); if (q <= 0)
                    return; const z = mix(1.9, 1, inn(q, 1.7)), y = Y + (i - 1) * ry * .56; at(g, X + bang * rnd(-2.6, 2.6), y, (i - 1) * -.12, z, z, () => { g.globalAlpha = Math.min(1, q * 2) * fade; const L = 31 * k; g.beginPath(); g.roundRect(-L, -5 * k, L * 2, 10 * k, 3 * k); const l = g.createLinearGradient(0, -5 * k, 0, 5 * k); l.addColorStop(0, '#fff0b8'); l.addColorStop(.5, '#d9a441'); l.addColorStop(1, '#7c4d17'); ink(g, l, 1.8, '#38210c'); for (const m of [-1, 1]) {
                    g.beginPath();
                    g.arc(m * L * .74, 0, 2.7 * k, 0, TAU);
                    ink(g, '#fff6d8', 1.2, '#38210c');
                } }); if (band <= i && q >= 1) {
                    band = i + 1;
                    for (let j = 0; j < 9; j++)
                        F.spark(X + (j % 2 ? 1 : -1) * 28 * k, y, rnd(-160, 160), rnd(-120, 40), 'steel', { life: .3 });
                    shove(S, { x: X, y }, { push: 4, far: 100, list: rest(w) });
                } });
            if (knock < 3 && t >= KNOCK[knock]) {
                const z = [6, 3.6, 1.6][knock];
                knock++;
                shove(S, { x: X, y: Y }, { push: z, far: 130, list: rest(w) });
                for (let i = 0; i < z * 2; i++)
                    F.puff('dust', X + rnd(-16, 16), Y + rnd(-40, 40) * k, rnd(-70, 70), rnd(-30, 10), 3 * k, 9 * k, .3, { a: .6 });
            }
            if (t > HEAL[0] && t < HEAL[1] && often(1.4))
                F.spark(X + rnd(-4, 4), Y + rnd(-1, 1) * ry * .8, rnd(-50, 50), rnd(-20, 20), 'gold', { life: .35, fall: 0 });
        } };
});
