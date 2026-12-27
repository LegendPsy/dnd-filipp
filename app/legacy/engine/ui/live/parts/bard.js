// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/bard.js
import { part, mix, inn, out, both, rnd, clamp, press, shove } from '../kit.js';
import { ghosts, tug } from '../holds/world.js';
import { coat, foe, round, some } from '../holds/first.js';
import { card, other } from '../ways.js';
import { sword } from './cantrips-draw.js';
import { often, timed, times } from './circle1-draw.js';
import { glide } from './sorcerer-craft.js';
import { wiseBeast } from './beasts1.js';
import { at, candle, DARK, ghost, hood, ink, planchette, poly, post, rapier, shard, shroud, SOUL, stool, tail, TAU, tome, train } from './bard-draw.js';
const over = (t, [a, b]) => part(t, a, b);
const rest = (w, ...skip) => w.list.filter((p) => p.el !== w.me.el && !skip.some((s) => s.el === p.el)).map((p) => p.el);
const ride = (w, el, T0, T1, f, n = 24) => w.S.move(el, [...Array.from({ length: n }, (_, i) => f(mix(T0, T1, i / n))), { transform: 'none', filter: 'none' }], { delay: T0, duration: T1 - T0, easing: 'linear' });
const roomy = (w, need, far) => { const s = (p) => Math.abs(Math.hypot(p.x - w.me.x, p.y - w.me.y) - far); return w.list.filter((p) => p.el !== w.me.el && card(p) && p.t - w.view.t > need).sort((a, b) => s(a) - s(b))[0] || foe(w, far); };
const above = (w, need) => clamp(w.me.t - w.view.t - 4, need * .55, need);
const burst = (w, x, y, n, ramp, v) => { for (let i = n; i--;) {
    const a = rnd(0, TAU), s = rnd(.2, 1) * v;
    w.F.spark(x, y, Math.cos(a) * s, Math.sin(a) * s, ramp, { life: rnd(.2, .5) });
} };
const dust = (w, x, y, W, n) => { for (let i = n; i--;) {
    const s = i % 2 ? 1 : -1;
    w.F.puff('dust', x + s * W * rnd(.2, .5), y, s * rnd(30, 150), rnd(-40, 0), 4 * w.k, rnd(9, 17) * w.k, rnd(.25, .45), { a: .75 });
} };
function alive(w, hit, { pose, over: draw, step, land }) {
    const { me, hi } = w, at0 = (t) => ({ x: 0, y: 0, up: 0, r: 0, sx: 1, sy: 1, ...pose(t) });
    let down = false;
    return { ms: hit + 160, begin() { ride(w, me.el, 0, hit, (t) => { const p = at0(t), z = 1 + Math.min(.42, 46 / me.h) * p.up; return { transform: `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) rotate(${p.r.toFixed(2)}deg) scale(${(z * p.sx).toFixed(3)}, ${(z * p.sy).toFixed(3)})`, zIndex: 5 }; }, Math.ceil(hit / 22)); }, step(t) {
            if (t < hit) {
                const p = at0(t);
                if (draw) {
                    hi.save();
                    hi.translate(me.x + p.x, me.y + p.y);
                    hi.rotate(p.r * Math.PI / 180);
                    draw(hi, t);
                    hi.restore();
                }
                step === null || step === void 0 ? void 0 : step(t, p);
            }
            if (t >= hit && !down) {
                down = true;
                land === null || land === void 0 ? void 0 : land();
            }
        } };
}
const frame = (g, p, d = 0) => { g.beginPath(); g.roundRect(p.l - d, p.t - d, p.w + d * 2, p.h + d * 2, 9 + d); };
const MIST = ([[.35, '#ffffff'], [.7, '#b9efe8'], [1, '#5fa9b0']]);
export const inspirationMantle = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, R = Math.min(205 * k, Math.hypot(v.w, v.h) * .4), GO = 110, TURN = 720, END = 1180, SPAN = 2.5, dir = me.x < v.x ? 1 : -1, a0 = dir > 0 ? -2.4 : -.74;
    const head = (t) => both(part(t, GO, TURN)) * (TAU + .5), tail = (t) => Math.max(0, mix(head(t) - SPAN, TAU + .5, inn(part(t, 600, END - 120), 1.5)));
    const got = w.list.filter((p) => p.el !== me.el && card(p) && Math.hypot(p.x - me.x, (p.y - me.y) / .82) < R * 1.02).map((p) => { let d = (Math.atan2((p.y - me.y) / .82, p.x - me.x) - a0) * dir; d = ((d % TAU) + TAU) % TAU; let T = GO; while (T < TURN && head(T) < d)
        T += 8; return { p, at: T + 40, on: false }; });
    return { ms: END + 90, begin() {
            S.move(me.el, [{ transform: 'none' }, { transform: `rotate(${-dir * 5}deg) scale(.95, .92)`, offset: .16 }, { transform: `rotate(${dir * 5}deg) scale(1.06)`, offset: .4 }, { transform: 'none' }], { duration: 620, easing: 'ease-in-out' });
            for (const x of got) {
                const sx = Math.sign(v.x - x.p.x) * 3;
                S.move(x.p.el, [{ transform: 'none' }, { transform: 'scale(.95, .9)', offset: .16 }, { transform: `translate(${sx}px, -11px) scale(1.08)`, offset: .42 }, { transform: `translate(${sx}px, -10px) scale(1.07)`, offset: .66 }, { transform: 'none' }], { delay: x.at, duration: 520, easing: 'ease-in-out' });
            }
        }, step(t) {
            const h = head(t), l = tail(t), wrap = inn(part(t, 760, END), 1.6);
            if (t > GO && h - l > .03) {
                const N = 34, P = (q, z) => { const u = mix(l, h, q), a = a0 + dir * (u - .75 * z * z * (1 - wrap) * Math.min(1, h - l)), r = z * R * (1 - .86 * wrap) * (.8 + .2 * both(Math.min(1, (h - u) * 1.6 + .2))) * (1 + z * (.05 * Math.sin(u * 5.1 - t / 48) + .035 * Math.sin(u * 11.3 + t / 70))); return [me.x + Math.cos(a) * r, me.y + Math.sin(a) * r * .82]; };
                const spoke = (q) => Array.from({ length: 13 }, (_, i) => P(clamp(q), i / 12)), rim = Array.from({ length: N + 1 }, (_, i) => P(i / N, 1)), c = g.createRadialGradient(me.x, me.y, 0, me.x, me.y, R);
                c.addColorStop(0, '#4d0f2c');
                c.addColorStop(.55, '#97204a');
                c.addColorStop(1, '#c93d66');
                poly(g, [...spoke(0), ...rim, ...spoke(1).reverse()], true);
                ink(g, c, 2);
                for (const [q, b] of [[.06, .07], [.2, .05], [.31, .09], [.5, .06], [.63, .1], [.82, .06], [.93, .05]])
                    for (const [d, z, col] of ([[0, 1, 'rgba(56, 6, 34, .5)'], [b * .95, .55, 'rgba(255, 172, 182, .34)']])) {
                        poly(g, [...spoke(q + d), ...spoke(q + d + b * z).reverse()], true);
                        g.fillStyle = col;
                        g.fill();
                    }
                g.lineCap = g.lineJoin = 'round';
                for (const [lw, col] of ([[9, DARK], [6.4, '#e4ae4b'], [2, '#fff3c9']])) {
                    poly(g, rim);
                    g.strokeStyle = col;
                    g.lineWidth = lw * k * (1 - .5 * wrap);
                    g.stroke();
                }
                if (t < TURN)
                    for (let i = times(1.6); i--;) {
                        const [x, y] = P(rnd(.6, 1), 1);
                        F.spark(x, y, rnd(-60, 60), rnd(-60, 60), 'gold', { life: rnd(.2, .45) });
                    }
            }
            for (const x of got) {
                const a = part(t, x.at + 60, x.at + 150) * (1 - part(t, x.at + 340, x.at + 560));
                if (a <= 0)
                    continue;
                const lift = both(part(t, x.at + 80, x.at + 220)) * (1 - both(part(t, x.at + 340, x.at + 520))) * 10;
                g.save();
                g.globalAlpha = a;
                g.translate(Math.sign(v.x - x.p.x) * 3 * lift / 10, -lift);
                coat(g, () => frame(g, x.p, 1 + 2.4 * lift / 10), [[6, 'rgba(255, 206, 110, .35)'], [2.4, '#ffe2a0']]);
                g.restore();
            }
        } };
});
export const enthralling = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, GO = 260, UP = 1950, FALL = 2500, IN = 3040, END = 3280;
    const A = Math.min(v.w * .36, 190 * k), B = Math.min(v.h * .24, 74 * k), cx = clamp(me.x, v.l + A + 10, v.l + v.w - A - 10), cy = clamp(me.y, v.t + B + 26 * k, v.t + v.h - B - 26 * k), top = Math.max(v.t + 16 * k, me.t - 54 * k), dir = me.x < v.x ? 1 : -1;
    const way = glide([[me.x, me.y], ...Array.from({ length: 8 }, (_, i) => { const a = (i + .7) / 8 * TAU; return ([cx + dir * A * Math.sin(a), cy - B * Math.sin(a * 2)]); }), [me.x - dir * 34 * k, top + 8 * k], [me.x, top], [me.x, me.y]]), TOP = 10 / 11, LONG = .36;
    const head = (t) => (t < FALL ? TOP * (1 - Math.cos(part(t, GO, UP) * Math.PI)) / 2 : mix(TOP, 1, inn(part(t, FALL, IN), 1.6))), tail = (t) => mix(Math.max(0, head(Math.min(t, FALL)) - LONG), 1, both(part(t, FALL + 60, IN)));
    const silk = (u, h, t) => { const [x, y] = way(u), z = clamp((h - u) / LONG); return [x + Math.sin(u * 30 - t / 260) * 7 * k * z, y + Math.cos(u * 23 - t / 310) * 6 * k * z + 16 * k * z * z]; };
    return { ms: END, begin() {
            ride(w, me.el, 0, END, (t) => { const q = both(part(t, 60, 520)) * (1 - both(part(t, FALL + 160, END))), [x] = way(head(t)), a = clamp((x - me.x) / A, -1, 1), h = Math.sin(part(t, IN - 90, END - 20) * Math.PI); return { transform: `translate(${(4 * a * q).toFixed(1)}px, ${(-5 * q + 4 * h).toFixed(1)}px) rotate(${(3 * a * q).toFixed(2)}deg) scale(${(1 + .07 * q + .02 * h).toFixed(3)})`, filter: `brightness(${(1 + .2 * q + .15 * h).toFixed(2)})`, zIndex: 5 }; }, 90);
            for (const p of w.list) {
                if (p.el === me.el)
                    continue;
                const d = Math.hypot(me.x - p.x, me.y - p.y) || 1, T = 330 + Math.min(420, d * 1.1);
                ride(w, p.el, T, END, (t) => { const q = both(part(t, T, T + 420)) * (1 - both(part(t, FALL + 130, END - 30))), [x, y] = way(head(t)), a = clamp((x - p.x) / 170, -1, 1), b = clamp((y - p.y) / 170, -1, 1), near = 9 * both(part(t, 900, UP + 100)); return { transform: `translate(${(((me.x - p.x) / d * near + a * 4) * q).toFixed(1)}px, ${(((me.y - p.y) / d * near + b * 4) * q).toFixed(1)}px) perspective(380px) rotateY(${(a * 24 * q).toFixed(1)}deg) rotateX(${(-b * 20 * q).toFixed(1)}deg)`, filter: 'none' }; }, 84);
            }
        }, step(t) {
            const dim = both(part(t, 0, 480)) * (1 - both(part(t, FALL, END - 60))), h = head(t), e = tail(t);
            if (dim > .01) {
                const R = Math.hypot(v.w, v.h) * .75, l = lo.createRadialGradient(me.x, me.y, me.w * .3, me.x, me.y, R);
                l.addColorStop(0, 'rgba(18, 8, 26, 0)');
                l.addColorStop(.42, `rgba(18, 8, 26, ${.34 * dim})`);
                l.addColorStop(1, `rgba(18, 8, 26, ${.56 * dim})`);
                lo.fillStyle = l;
                lo.fillRect(v.l, v.t, v.w, v.h);
                F.light(lo, me.x, me.y, me.w * .95, .3 * dim, '255, 206, 150');
            }
            if (h - e < .004)
                return;
            const N = 64, W = 11 * k, P = Array.from({ length: N + 1 }, (_, i) => { const u = mix(e, h, i / N), [x, y] = silk(u, h, t); return { x, y, a: Math.cos(u * 34 - t / 420), b: Math.sin(i / N * Math.PI * .94 + .16) }; });
            const L = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)], X = b.x - a.x, Y = b.y - a.y, d = Math.hypot(X, Y) || 1, z = W * p.b * (Math.abs(p.a) < .2 ? .2 * Math.sign(p.a || 1) : p.a); return [p.x - Y / d * z, p.y + X / d * z, p.x + Y / d * z, p.y - X / d * z, p.a]; });
            g.lineJoin = 'round';
            for (let i = 0; i < N; i++) {
                const a = L[i], b = L[i + 1], face = (a[4] + b[4]) / 2;
                g.beginPath();
                g.moveTo(a[0], a[1]);
                g.lineTo(b[0], b[1]);
                g.lineTo(b[2], b[3]);
                g.lineTo(a[2], a[3]);
                g.closePath();
                g.fillStyle = g.strokeStyle = face > 0 ? `rgb(${Math.round(196 + 52 * face)}, ${Math.round(44 + 60 * face)}, ${Math.round(82 + 44 * face)})` : `rgb(${Math.round(150 + 30 * face)}, ${Math.round(34 + 12 * face)}, ${Math.round(66 + 14 * face)})`;
                g.lineWidth = .8;
                g.fill();
                g.stroke();
            }
            for (const j of [0, 2]) {
                g.beginPath();
                for (const a of L)
                    g.lineTo(a[j], a[j + 1]);
                g.strokeStyle = '#f3c668';
                g.lineWidth = 1.8 * k;
                g.stroke();
            }
            const [x, y] = silk(h, h, t);
            if (h < 1) {
                F.light(g, x, y, 24 * k, .5, '255, 214, 150');
                if (often(.35))
                    F.spark(x, y, rnd(-26, 26), rnd(-16, 30), 'gold', { life: rnd(.4, .8), fall: 40, len: .004 });
            }
        } };
});
export const majesty = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, RISE = [60, 620], FALL = [420, 980], LAY = [900, 1420], ms = 2350, UP = Math.min(Math.max(0, me.t - v.t - 16 * k), 34 * k), H = clamp(v.t + v.h - me.t - me.h + UP - 10, 74 * k, 190 * k), court = w.list.filter((p) => p.el !== me.el).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)), half = Math.min(v.w * .47, me.w * 1.18);
    let laid = false;
    const lift = (t, o) => both(over(t, RISE)) * (1 - both(part(o, 60, 420)));
    return { ms, begin() {
            ride(w, me.el, 0, ms + 440, (t) => { const q = lift(t, t - ms); return { transform: `translateY(${(-UP * q).toFixed(1)}px) scale(${(1 + .13 * q).toFixed(3)})`, filter: `brightness(${(1 + .2 * q).toFixed(2)})`, zIndex: 6 }; }, 70);
            court.forEach((p) => { const T = LAY[0] + 60 + Math.min(560, Math.hypot(p.x - me.x, p.y - me.y) * 1.5); ride(w, p.el, T, ms + 460, (t) => { const q = both(part(t, T, T + 380)) * (1 - both(part(t, ms + 120, ms + 460))); return { transform: `translateY(${(6 * q).toFixed(1)}px) perspective(320px) rotateX(${(-50 * q).toFixed(1)}deg) scale(${(1 - .05 * q).toFixed(3)})`, filter: `brightness(${(1 - .3 * q).toFixed(2)})` }; }, 50); });
        }, step(t, o) {
            const d = inn(over(t, FALL), 1.7), wide = both(over(t, LAY)), q = lift(t, o), s = 1 + .13 * q, X = me.x, W = me.w * s, T = me.y - UP * q - me.h * s / 2, B = T + me.h * s, P = (x, y) => { const [a, b] = w.pull(x, y, o); return [a, b]; }, z = 1 - w.pull(X, B + H * .6, o)[2];
            if (z <= .02 || d <= 0)
                return;
            const y1 = B + H * d * .86, W0 = W * .5, W1 = mix(W * .55, half, wide);
            g.save();
            g.globalAlpha = Math.min(1, z * 3);
            train(g, P, { x: X, y0: B - 4, y1, w0: W0, w1: W1, bow: H * .14 * wide * d, n: 8, t: 1.2 + Math.sin(t / 900) * .35, wave: mix(1.5, 3.4, wide) * k * z, k, z });
            const c = both(part(t, 180, 620));
            if (c > .02) {
                const n = 46, D = 3.5 * k, ring = Array.from({ length: n + 1 }, (_, i) => { const L = B - T + D, all = L * 2 + W + D * 2, d1 = i / n * all; const [x, y, nx, ny] = d1 < L ? [X - W / 2 - D, B + 3 * k - d1, -1, 0] : d1 < L + W + D * 2 ? [X - W / 2 - D + d1 - L, T - D, 0, -1] : [X + W / 2 + D, T - D + d1 - L - W - D * 2, 1, 0]; return { p: P(x, y), nx, ny }; }), r = 7.4 * k * z * c;
                for (const [grow, col] of ([[1.6, 'rgba(60, 34, 58, .85)'], [0, '#f7efe2'], [-2.6, '#ffffff']])) {
                    g.beginPath();
                    ring.forEach(({ p: [x, y], nx, ny }, i) => { const f = r * (.92 + .16 * ((i * 7 % 5) / 4)) + grow; if (f <= 0)
                        return; g.moveTo(x + nx + f, y + ny); g.arc(x + nx, y + ny, f, 0, TAU); });
                    g.fillStyle = col;
                    g.fill();
                }
                ring.forEach(({ p: [x, y] }, i) => { if (i % 5 === 3)
                    tail(g, x, y, 8.5 * k * z * c, (i % 2 ? .25 : -.2)); });
            }
            g.restore();
            if (!laid && t >= FALL[1]) {
                laid = true;
                dust(w, X, y1, W * 1.5, 22);
                S.move(me.el, [{ composite: 'add', transform: 'none' }, { composite: 'add', transform: 'translateY(4px)', offset: .3 }, { composite: 'add', transform: 'none' }], { duration: 320, easing: 'ease-out' });
                shove(S, { x: X, y: y1 }, { push: 13, far: 190, ms: 420, list: rest(w) });
            }
            if (wide > 0 && wide < 1 && often(.7))
                for (const e of [-1, 1])
                    F.puff('dust', X + e * W1, y1, e * rnd(20, 90), rnd(-24, 4), 4 * k, rnd(10, 18) * k, rnd(.3, .5), { a: .6 });
            if (o < 0 && t > LAY[1] && often(.16))
                F.spark(X + rnd(-W1, W1), y1, rnd(-10, 10), rnd(-46, -16), 'gold', { fall: -8, life: rnd(.5, .9), len: .004 });
        } };
});
export const unbreakable = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, X = me.l + me.w * .2, Y = me.t - 13 * k, a = 1.02, c = Math.cos(a), s = Math.sin(a), L = 86 * k, far = Math.max((Y - v.t) / s, X / c) + L * 1.6, STOP = 420, DROOP = 860, OUT = 960, END = 1330;
    let told = false;
    return { ms: END + 40, begin() { S.move(me.el, [{ transform: 'none', filter: 'none' }, { transform: 'translateY(-3px) scale(1.035)', filter: 'brightness(1.22)', offset: .3 }, { transform: 'translateY(-3px) scale(1.035)', filter: 'brightness(1.22)', offset: .78 }, { transform: 'none', filter: 'none' }], { delay: 140, duration: 1080, easing: 'ease-in-out' }); }, step(t) {
            const fly = part(t, 0, STOP), d = far * inn(1 - fly, 3.1), hold = part(t, STOP, STOP + 60) * (1 - part(t, DROOP - 60, DROOP)), droop = both(part(t, DROOP - 90, OUT)), back = inn(part(t, OUT, END), 1.7);
            const shake = hold * Math.sin(t / 11) * 1.9 * k, push = hold * Math.sin((t - STOP) / 68) * 2.6 * k, tx = X - c * (d + push + back * far) - s * shake, ty = Y - s * (d + push + back * far) + c * shake, turn = a + droop * 1.15 + back * 1.3;
            if (t < END) {
                if (fly < .62)
                    for (const n of [-6, 4, 10]) {
                        g.strokeStyle = `rgba(226, 236, 250, ${.4 * (1 - fly)})`;
                        g.lineWidth = 1.7;
                        g.beginPath();
                        g.moveTo(tx - c * L * 1.3 - s * n, ty - s * L * 1.3 + c * n);
                        g.lineTo(tx - c * L * 2.4 - s * n, ty - s * L * 2.4 + c * n);
                        g.stroke();
                    }
                const hx = tx - c * L, hy = ty - s * L;
                at(g, hx, hy, turn, 1, 1, () => sword(g, L, 5.4 * k));
            }
            const z = Math.max(hold, part(t, STOP - 130, STOP) * (t < STOP ? 1 : 0));
            if (z > 0)
                for (let i = 0; i < 3; i++) {
                    const r = (11 + i * 7) * k - push * .5;
                    g.globalAlpha = z * (1 - i * .27);
                    coat(g, () => { g.beginPath(); g.arc(X + c * 13 * k, Y + s * 13 * k, r, a + Math.PI - .8, a + Math.PI + .8); }, [[4.6 * k, 'rgba(255, 214, 130, .35)'], [1.9 * k, '#fff4d6']]);
                    g.globalAlpha = 1;
                }
            if (hold > .4 && often(.5))
                F.spark(X, Y, -c * rnd(20, 150) + rnd(-90, 90), -s * rnd(20, 150) + rnd(-60, 60), 'steel', { life: rnd(.15, .32) });
            if (!told && t >= DROOP) {
                told = true;
                shove(S, { x: X, y: Y }, { push: 4, far: 120, list: rest(w) });
            }
        } };
});
export const bladeFlourish = timed((w) => {
    const { S, F, me, view: v, k } = w, dir = me.x < v.x ? 1 : -1, A = me.w * .5 + 24 * k, B = me.h * .5 + 26 * k, EIGHT = [90, 640], LUNGE = 700, STEP = [760, 920], HOME = 1230, far = 30 * k;
    const tip = (u) => { const b = u * TAU + (dir > 0 ? -.5 : Math.PI + .5) * 1; return [Math.sin(b) * A * dir, Math.sin(b * 2) * B]; }, run = (t) => both(over(t, EIGHT)) * 1.25;
    let hit = 0;
    return alive(w, HOME, {
        pose(t) {
            const l = out(part(t, LUNGE - 40, LUNGE + 60), 2), s1 = both(part(t, STEP[0], STEP[0] + 110)), s2 = both(part(t, STEP[1], STEP[1] + 110)), b = both(part(t, 1070, HOME)), hop = Math.sin(part(t, STEP[0], STEP[0] + 110) * Math.PI) + Math.sin(part(t, STEP[1], STEP[1] + 110) * Math.PI), sway = t < LUNGE - 40 ? Math.sin(over(t, EIGHT) * TAU * 1.25) : 0;
            return { x: dir * (far * .5 * l + far * (s1 + s2)) * (1 - b), y: -7 * hop - 5 * Math.sin(b * Math.PI), up: .3 * part(t, 0, 120) * (1 - part(t, HOME - 90, HOME)), r: sway * 3 + dir * 5 * l * (1 - b) };
        },
        over(g, t) {
            const u = run(t), swing = t < LUNGE - 50, l = out(part(t, LUNGE - 50, LUNGE + 40), 2), a = part(t, 20, 90) * (1 - part(t, HOME - 120, HOME - 20));
            if (a <= 0)
                return;
            const fade = 1 - part(t, 640, 860);
            if (fade > 0)
                for (let i = 0; i < 30; i++) {
                    const q0 = u - (i + 1) * .021, q1 = u - i * .021;
                    if (q0 < 0)
                        break;
                    const [x0, y0] = tip(q0), [x1, y1] = tip(q1), z = (1 - i / 30) * fade;
                    g.lineCap = 'round';
                    for (const [lw, col] of ([[8 * k * z + .5, `rgba(150, 176, 220, ${.4 * z})`], [3.4 * k * z + .3, `rgba(255, 255, 255, ${z})`]])) {
                        g.strokeStyle = col;
                        g.lineWidth = lw;
                        g.beginPath();
                        g.moveTo(x0, y0);
                        g.lineTo(x1, y1);
                        g.stroke();
                    }
                }
            const [x, y] = swing ? tip(u) : [mix(tip(1.25)[0], dir * (me.w * .5 + 74 * k), l), mix(tip(1.25)[1], 0, l)], hx = swing ? x * .26 : mix(x * .26, dir * me.w * .5, l), hy = swing ? y * .2 : mix(y * .2, 0, l), L = Math.hypot(x - hx, y - hy);
            g.globalAlpha = a;
            at(g, hx, hy, Math.atan2(y - hy, x - hx), 1, 1, () => rapier(g, Math.max(50 * k, L), 3.7 * k));
            g.globalAlpha = 1;
        },
        step(t, p) {
            if (t < EIGHT[1] && t > EIGHT[0] && often(.6)) {
                const [x, y] = tip(run(t));
                F.spark(me.x + p.x + x, me.y + p.y + y, rnd(-70, 70), rnd(-70, 70), 'steel', { life: rnd(.12, .3) });
            }
            if (hit === 0 && t >= LUNGE) {
                hit = 1;
                const x = me.x + dir * (me.w * .5 + 74 * k);
                burst(w, x, me.y, 12, 'steel', 240);
                shove(S, { x, y: me.y }, { push: 9, far: 90, list: rest(w) });
            }
            for (const [i, T] of STEP.entries())
                if (hit === i + 1 && t >= T) {
                    hit++;
                    dust(w, me.x + p.x - dir * me.w * .3, me.t + me.h, me.w * .4, 8);
                }
        },
        land() { press(S, me.el, .4); dust(w, me.x, me.t + me.h, me.w * .6, 8); },
    });
});
export const cuttingWords = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 135), WORD = [...'МИМО!'], s = Math.min(33 * k, p.w / 4.8), side = me.x <= p.x ? -1 : 1, SWING = 860, DROP = 1080, GAP = 82, vert = Math.abs(p.y - me.y) > Math.abs(p.x - me.x) * .6;
    const hits = WORD.map((ch, i) => { const q = i / (WORD.length - 1) - .5, X = vert ? p.x + q * s * 4.6 : p.x + side * p.w * .5, Y = vert ? p.y - Math.sign(p.y - me.y) * p.h * .5 : p.y + q * Math.max(p.h, s * 4), T = 200 + i * GAP; return { ch, X, Y, T, a: rnd(-.32, .32), on: false, vx: rnd(-50, 50) }; });
    return { ms: 1390, begin() {
            press(S, me.el, .4);
            if (p.el === me.el)
                return;
            ride(w, p.el, 0, 1330, (t) => {
                const up = out(part(t, 0, 200), 1.8), sag = hits.reduce((n, h) => n + out(part(t, h.T, h.T + 50)), 0) / hits.length, jab = hits.reduce((n, h) => n + (t > h.T ? Math.exp(-(t - h.T) / 34) : 0), 0), sw = Math.sin(part(t, SWING, SWING + 330) * Math.PI), home = 1 - both(part(t, 1120, 1330));
                const dx = Math.sign(p.x - me.x || 1), r = (dx * 9 * up * (1 - .9 * sag) - dx * 12 * sw) * home, x = (dx * (9 * up * (1 - sag) + 5 * jab) - dx * 17 * sw) * home, y = (-9 * up * (1 - sag) + 6 * sag + sw * 11) * home;
                return { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg)`, filter: `brightness(${(1 - .2 * sag * home).toFixed(2)})` };
            }, 56);
        }, step(t) {
            for (const h of hits) {
                const f = inn(part(t, h.T - 150, h.T), 1.4), z = (t - DROP) / 1000;
                if (f <= 0 || z > .34)
                    continue;
                const D = Math.hypot(h.X - me.x, h.Y - me.y) || 1, nx = (h.X - me.x) / D, ny = (h.Y - me.y) / D, sag = (t > h.T ? part(t, h.T, 700) * 5 : 0), sx = f < 1 ? 1 + .5 * Math.sin(f * Math.PI) : 1, x = mix(me.x, h.X, f) + (z > 0 ? h.vx * z : 0), y = mix(me.y, h.Y, f) + sag + (z > 0 ? z * 90 + z * z * 900 : 0);
                if (f < 1)
                    coat(g, () => { g.beginPath(); g.moveTo(x - nx * 46 * k * f, y - ny * 46 * k * f); g.lineTo(x, y); }, [[s * .5, 'rgba(210, 222, 242, .22)'], [s * .16, 'rgba(255, 255, 255, .7)']]);
                g.globalAlpha = 1 - part(z, .16, .34);
                at(g, x, y, h.a + (z > 0 ? z * h.vx * .12 : 0), sx, 1 / sx, () => shard(g, h.ch, s * mix(.7, 1.12, f)));
                g.globalAlpha = 1;
                if (!h.on && f >= 1) {
                    h.on = true;
                    for (let i = 0; i < 9; i++)
                        F.spark(h.X, h.Y, -nx * rnd(40, 220) + rnd(-110, 110), -ny * rnd(40, 220) + rnd(-110, 110), 'steel', { life: rnd(.15, .35) });
                }
            }
            if (t > SWING + 60 && t < SWING + 190 && p.el !== me.el) {
                const a = part(t, SWING + 60, SWING + 190), m = Math.sign(p.x - me.x || 1);
                g.globalAlpha = 1 - a;
                coat(g, () => { g.beginPath(); g.ellipse(p.x, p.y + 6, p.w * .62, p.h * .95, 0, m > 0 ? Math.PI * .72 : Math.PI * .28, m > 0 ? Math.PI * 1.15 : -Math.PI * .15, m < 0); }, [[7 * k, 'rgba(230, 226, 240, .25)'], [2 * k, 'rgba(255, 255, 255, .8)']]);
                g.globalAlpha = 1;
            }
        } };
});
export const shadowLore = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, p = roomy(w, 60 * k, 135), H = Math.min(78 * k, Math.max(44, p.t - v.t - 2)), RISE = [60, 400], HUSH = 420, PULL = [640, 1000], FREE = 1130, END = 1400, D = Math.hypot(me.x - p.x, me.y - p.y) || 1, go = Math.min(34 * k, D * .3), dx = (me.x - p.x) / D * go, dy = (me.y - p.y) / D * go;
    const way = (t) => both(over(t, PULL)) * (1 - both(part(t, FREE, END - 40)));
    return { ms: END + 20, begin() {
            press(S, me.el, .5);
            if (p.el !== me.el)
                ride(w, p.el, HUSH - 80, END - 40, (t) => { const pale = both(part(t, HUSH - 80, HUSH + 120)) * (1 - both(part(t, FREE, END - 60))), q = way(t), step = Math.sin(over(t, PULL) * Math.PI * 3); return { transform: `translate(${(dx * q).toFixed(1)}px, ${(dy * q - Math.abs(step) * 3).toFixed(1)}px) rotate(${(step * 2).toFixed(2)}deg)`, filter: `brightness(${(1 - .2 * pale).toFixed(2)}) saturate(${(1 - .85 * pale).toFixed(2)}) contrast(${(1 - .2 * pale).toFixed(2)})` }; }, 40);
        }, step(t) {
            const q = out(over(t, RISE), 1.6) * (1 - inn(part(t, FREE - 20, END), 1.5)), m = way(t), X = p.x + dx * m, T = p.t + dy * m;
            if (q > .01) {
                g.save();
                g.beginPath();
                g.rect(v.l, v.t, v.w, T - v.t + 1);
                g.clip();
                F.light(g, X, T - H * .5 * q, H * .95, .34 * q, '160, 120, 235');
                at(g, X, T + H * (1 - q) + 2, Math.sin(t / 260) * .02, 1, 1, () => hood(g, H, both(part(t, HUSH, HUSH + 150))));
                g.restore();
                if (often(.5))
                    F.puff('necro', X + rnd(-.45, .45) * H, T - 2, rnd(-14, 14), rnd(-46, -12), 4 * k, rnd(9, 16) * k, rnd(.3, .55), { a: .45 });
            }
            const s = out(part(t, 500, PULL[0]), 1.4), cut = part(t, FREE - 40, FREE + 70);
            if (s > 0 && cut < 1 && p.el !== me.el)
                for (const e of [-.42, 0, .42]) {
                    const x1 = X + e * p.w, y1 = p.y + dy * m + Math.sign(me.y - p.y) * p.h * .46, ex = mix(me.x, x1, s), ey = mix(me.y, y1, s), slack = (1 - part(t, PULL[0] - 60, PULL[0] + 40)) * 26 * k + Math.sin(t / 34 + e * 5) * 1.4;
                    lo.globalAlpha = 1 - cut;
                    coat(lo, () => { lo.beginPath(); lo.moveTo(me.x + e * me.w * .7, me.y + Math.sign(p.y - me.y) * me.h * .5); lo.quadraticCurveTo((me.x + ex) / 2 + e * 40, (me.y + ey) / 2 + slack, ex, ey); }, [[5 * k, 'rgba(120, 84, 196, .5)'], [1.8 * k, '#dcc6ff']]);
                    lo.globalAlpha = 1;
                }
        } };
});
const CHEST = [[[-1, -.18], [-.98, -.6], [-.7, -.92], [0, -1], [.7, -.92], [.98, -.6], [1, -.18]], [[-1, -.18], [-.5, -.18], [0, -.18], [.5, -.18], [1, -.18]], [[-1, -.06], [-.4, -.06], [0, -.06], [.4, -.06], [1, -.06]], [[-1, -.06], [-.97, .5], [-.94, .9], [0, .9], [.94, .9], [.97, .5], [1, -.06]], [[-.15, -.12], [-.15, .2], [0, .32], [.15, .2], [.15, -.12]]];
const along = (l, q) => { const u = clamp(q) * (l.length - 1), i = Math.min(l.length - 2, Math.floor(u)), z = u - i; return [mix(l[i][0], l[i + 1][0], z), mix(l[i][1], l[i + 1][1], z)]; };
export const creation = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, up = above(w, 84 * k), s = up * .42, CY = me.t - up * .55, SPREAD = clamp(me.w * .62, s, 110 * k), PLUCK = [120, 190, 260, 330, 400], BEND = [470, 760], FILL = [740, 960], FALL = [980, 1130], END = 1400;
    let hit = false;
    const rang = PLUCK.map(() => false);
    const chest = (fill) => {
        g.save();
        g.beginPath();
        g.rect(-s * 1.2, mix(s * .95, -s * 1.1, fill), s * 2.4, s * 2.2);
        g.clip();
        g.beginPath();
        CHEST[0].forEach(([x, y]) => g.lineTo(x * s, y * s));
        CHEST[3].slice().reverse().forEach(([x, y]) => g.lineTo(x * s, y * s));
        g.closePath();
        ink(g, '#9a5f34', 2);
        g.beginPath();
        CHEST[0].forEach(([x, y]) => g.lineTo(x * s, y * s));
        g.closePath();
        ink(g, '#bd7c45', 2);
        g.strokeStyle = 'rgba(70, 36, 18, .55)';
        g.lineWidth = 1.4;
        for (const y of [.24, .56]) {
            g.beginPath();
            g.moveTo(-s * .96, y * s);
            g.lineTo(s * .96, y * s);
            g.stroke();
        }
        for (const x of [-.62, .62]) {
            g.beginPath();
            g.moveTo((x - .1) * s, -s * .95);
            g.lineTo((x + .1) * s, -s * .95);
            g.lineTo((x + .1) * s, s * .9);
            g.lineTo((x - .1) * s, s * .9);
            g.closePath();
            ink(g, '#d9a94e', 1.4);
        }
        g.beginPath();
        g.roundRect(-s * .17, -s * .16, s * .34, s * .42, s * .08);
        ink(g, '#f6d391', 1.5);
        g.beginPath();
        g.arc(0, s * .02, s * .06, 0, TAU);
        g.fillStyle = DARK;
        g.fill();
        g.restore();
    };
    return { ms: END, begin() { press(S, me.el, .4); }, step(t) {
            const b = both(over(t, BEND)), fill = over(t, FILL), f = inn(over(t, FALL), 2), sink = inn(part(t, 1230, END), 1.6), y = mix(CY, me.t - s * .86, f) + (t > FALL[1] ? -Math.sin(part(t, FALL[1], 1220) * Math.PI) * 6 : 0), sq = t > FALL[1] ? Math.exp(-(t - FALL[1]) / 70) * .16 : 0;
            if (sink < 1) {
                g.save();
                if (sink > 0) {
                    g.beginPath();
                    g.rect(v.l, v.t, v.w, me.t - v.t);
                    g.clip();
                }
                g.translate(me.x, y + sink * s * 2);
                g.scale(1 + sq, 1 - sq);
                if (fill > 0)
                    chest(fill);
                const la = 1 - part(t, FILL[1], FALL[0] + 60);
                if (la > 0)
                    CHEST.forEach((l, i) => {
                        const on = out(part(t, i * 26, 110 + i * 26), 2), ring = t > PLUCK[i] ? Math.exp(-(t - PLUCK[i]) / 260) : 0, buzz = Math.sin(t / 7 + i) * ring * 8 * k;
                        if (on <= 0)
                            return;
                        coat(g, () => { g.beginPath(); for (let j = 0; j <= 26; j++) {
                            const q = j / 26, [cx, cy] = along(l, q), sx = (q * 2 - 1) * SPREAD * on, sy = (i - 2) * s * .36;
                            g.lineTo(mix(sx, cx * s, b), mix(sy, cy * s, b) + Math.sin(q * Math.PI * (1 + (i % 2))) * buzz * (1 - .7 * b));
                        } }, [[6 * k, `rgba(255, 206, 110, ${.32 * la})`], [2 * k, `rgba(255, 246, 214, ${la})`]]);
                    });
                g.restore();
            }
            PLUCK.forEach((T, i) => { if (!rang[i] && t >= T) {
                rang[i] = true;
                for (let j = 0; j < 7; j++)
                    F.spark(me.x + rnd(-1, 1) * SPREAD, CY + (i - 2) * s * .36, rnd(-30, 30), rnd(-120, 120), 'gold', { life: rnd(.18, .38) });
            } });
            if (fill > 0 && fill < 1)
                for (let i = times(1.8); i--;)
                    F.spark(me.x + rnd(-s, s), CY + mix(s * .95, -s, fill), rnd(-20, 20), rnd(-70, 0), 'gold', { life: rnd(.2, .4) });
            if (!hit && t >= FALL[1]) {
                hit = true;
                S.move(me.el, [{ transform: 'translateY(7px) scale(1.02, .88)' }, { transform: 'translateY(-2px) scale(.99, 1.04)', offset: .5 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
                dust(w, me.x, me.t, s * 2.4, 18);
                shove(S, me, { push: 12, far: 130, list: rest(w) });
            }
        } };
});
export const animating = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, s = 30 * k, tab = S.app.querySelector('.tab[data-tab="summon"]'), goal = tab && tab.getClientRects().length ? S.at(tab) : null;
    const near = w.list.filter((p) => p.el !== me.el && card(p) && p.t - v.t > s * 2.2), a = near.sort((x, y) => Math.abs(Math.hypot(x.x - me.x, x.y - me.y) - 120) - Math.abs(Math.hypot(y.x - me.x, y.y - me.y) - 120))[0], b = near.filter((p) => p !== a).sort((x, y) => Math.abs(Math.hypot(x.x - ((a === null || a === void 0 ? void 0 : a.x) || me.x), x.y - ((a === null || a === void 0 ? void 0 : a.y) || me.y)) - 120) - Math.abs(Math.hypot(y.x - ((a === null || a === void 0 ? void 0 : a.x) || me.x), y.y - ((a === null || a === void 0 ? void 0 : a.y) || me.y)) - 120))[0];
    const stops = [me, a, b].filter(Boolean).map((p) => ({ p: (p), x: (p).x, y: (p).t + 1 })), RISE = [80, 560], WAKE = [860, 1240], HOP = 430, REST = 230, start = (i) => WAKE[1] + 60 + i * (HOP + REST), n = stops.length - 1, BOW = start(n), JUMP = BOW + 420, END = JUMP + 460, last = stops[n], done = new Set();
    const once = (id, f) => { if (!done.has(id)) {
        done.add(id);
        f();
    } };
    const land = (p, x) => { S.move(p.el, [{ transform: 'none' }, { transform: `translateY(6px) rotate(${((x - p.x) / p.w * 3).toFixed(2)}deg) scale(1.01, .94)`, offset: .28 }, { transform: 'translateY(-1.5px)', offset: .66 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); dust(w, x, p.t, s * 1.8, 8); };
    return { ms: END + 240, begin() { ride(w, me.el, 0, RISE[1] + 100, (t) => ({ transform: `translateY(${(5 * Math.sin(part(t, 0, RISE[1] + 100) * Math.PI)).toFixed(1)}px)`, filter: `brightness(${(1 + .35 * Math.sin(part(t, 0, RISE[1] + 100) * Math.PI)).toFixed(2)})` }), 24); }, step(t) {
            if (t < RISE[0] || t >= END) {
                if (t >= END)
                    once('in', () => { if (!tab || !goal)
                        return; press(S, tab, 1.2); burst(w, goal.x, goal.t + 14, 16, 'gold', 190); });
                return;
            }
            let x = me.x, y = me.t + 1, z = 1, sq = 0, lean = 0, turn = 0;
            let lift = [0, 0, 0];
            if (t < RISE[1])
                z = both(over(t, RISE));
            else if (t < WAKE[1]) {
                const q = part(t, WAKE[0], WAKE[1]);
                lift = [.55 * Math.sin(part(q, 0, .5) * Math.PI), 0, .55 * Math.sin(part(q, .42, .92) * Math.PI)];
                lean = .2 * Math.sin(q * TAU);
                sq = -.1 * Math.sin(q * Math.PI);
            }
            else if (t < BOW) {
                const i = Math.min(n, Math.floor((t - start(0)) / (HOP + REST) + 1e-6)), u = Math.max(0, t - start(Math.max(0, i))), c = stops[Math.max(0, i)], e = stops[Math.max(0, i) + 1];
                if (t < start(0) || !e) {
                    x = (e && t < start(0) ? stops[0] : c).x;
                    y = (e && t < start(0) ? stops[0] : c).y;
                    sq = .16 * both(part(t, WAKE[1], start(0)));
                }
                else {
                    const q = part(u, 0, HOP), f = both(q) * .5 + q * .5, dir = Math.sign(e.x - c.x) || 1;
                    x = mix(c.x, e.x, f);
                    y = mix(c.y, e.y, f) - Math.sin(q * Math.PI) * 40 * k;
                    const hang = Math.sin(q * Math.PI);
                    lift = dir > 0 ? [.2 * hang, .5 * hang, .8 * hang] : [.8 * hang, .5 * hang, .2 * hang];
                    lean = dir * .4 * hang;
                    if (u >= HOP) {
                        x = e.x;
                        y = e.y;
                        const r = part(u, HOP, HOP + REST);
                        sq = .2 * Math.sin(Math.min(1, r * 1.5) * Math.PI) * (1 - r * .5);
                        once('l' + i, () => land(e.p, e.x));
                    }
                }
            }
            else if (t < JUMP) {
                x = last.x;
                y = last.y;
                const q = part(t, BOW, JUMP);
                lean = 1.05 * Math.sin(Math.min(1, q * 1.25) * Math.PI) * (last.x < v.x ? 1 : -1);
                sq = .18 * part(q, .8, 1);
            }
            else {
                const q = part(t, JUMP, END);
                if (goal) {
                    x = mix(last.x, goal.x, q);
                    y = mix(last.y, goal.t + goal.h * .6, inn(q, 1.8)) - Math.sin(q * Math.PI) * 60 * k;
                    z = mix(1, .5, q);
                    turn = q * 1.6 * (Math.sign(goal.x - last.x) || 1);
                }
                else {
                    y = last.y + s * .3 * q;
                    z = 1 - both(q);
                }
                lift = [.4, .2, .4];
            }
            if (z > .04)
                at(g, x, y, 0, z * (1 + sq * .6), z * (1 - sq), () => { if (turn) {
                    g.translate(0, -s * .5);
                    g.rotate(turn);
                    g.translate(0, s * .5);
                } stool(g, s, lift, lean); });
            if (t > RISE[0] && t < WAKE[1] && often(.4)) {
                const a = rnd(0, TAU), r = s * rnd(1.2, 2.2);
                F.dot('s', x + Math.cos(a) * r, y - s * .6 + Math.sin(a) * r, -Math.cos(a) * r * 1.5, -Math.sin(a) * r * 1.5, { ramp: [[.4, '#fff6d8'], [1, '#e9b650']], r: rnd(.7, 1.5), life: rnd(.4, .6) });
            }
        } };
});
export const unsettling = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 130), y0 = p.y >= me.y ? me.t + me.h + 5 : me.t - 5, base = p.t + p.h + 3, off = p.x > me.x ? -1 : 1, side = p.x + off * (p.w * .5 + 6), CRAWL = [40, 560], ROCK = 560, PLUCK = 1130, END = 1330;
    const road = [[me.x, y0], [side, y0], [side, base], [p.x - off * p.w * .46, base]], len = road.slice(1).map((q, i) => Math.hypot(q[0] - road[i][0], q[1] - road[i][1])), all = len.reduce((a, b) => a + b, 0) || 1;
    const spot = (d) => { let i = 0; while (i < 2 && d > len[i]) {
        d -= len[i];
        i++;
    } const q = len[i] ? clamp(d / len[i]) : 0, [ax, ay] = road[i], [bx, by] = road[i + 1], L = len[i] || 1; return [mix(ax, bx, q), mix(ay, by, q), (bx - ax) / L, (by - ay) / L]; };
    const pen = (d) => { const [x, y, c, s] = spot(d), u = d / (2.9 * k), tall = (Math.sin(d / 23) > .55 ? 1.7 : 1) * 4.9 * k, a = Math.cos(u + .5) * 4.4 * k, b = Math.sin(u) * tall; return [x + c * a - s * b, y + s * a + c * b]; };
    return { ms: END + 40, begin() {
            press(S, me.el, .4);
            if (p.el !== me.el)
                ride(w, p.el, 380, END, (t) => { const q = part(t, 380, ROCK) * (1 - part(t, PLUCK, PLUCK + 60)), r = Math.sin((t - 380) / 96) * 7.5 * q, drop = t > PLUCK ? Math.sin(part(t, PLUCK, END) * Math.PI) * 5 : 0; return { transform: `translateY(${(-9 * q + drop).toFixed(1)}px) rotate(${(r + (t > PLUCK ? -off * 3 * (1 - part(t, PLUCK, END)) : 0)).toFixed(2)}deg)` }; }, 52);
        }, step(t) {
            const h = both(over(t, CRAWL)) * all, e = inn(part(t, 760, PLUCK + 40), 1.4) * all;
            if (h - e > 2) {
                const N = Math.max(4, Math.ceil((h - e) / k));
                coat(g, () => { g.beginPath(); for (let i = 0; i <= N; i++) {
                    const [x, y] = pen(mix(e, h, i / N));
                    g.lineTo(x, y + (t > ROCK ? Math.sin(t / 40 + i * .1) * 1.4 : 0));
                } }, [[4.8 * k, 'rgba(23, 20, 31, .8)'], [2.6 * k, '#b79cf2'], [1.1 * k, '#ffffff']]);
                const [x, y] = pen(h);
                F.light(g, x, y, 17 * k, .7 * (1 - part(t, ROCK, ROCK + 120)), '200, 176, 255');
                if (t < ROCK && often(.7))
                    F.dot('s', x, y, rnd(-40, 40), rnd(-40, 40), { ramp: [[.4, '#ffffff'], [1, '#a487e6']], r: rnd(.6, 1.3), life: rnd(.2, .4) });
            }
            if (t > ROCK && t < PLUCK && often(.35))
                F.dot('d', p.x + rnd(-.45, .45) * p.w, base, rnd(-40, 40), rnd(0, 60), { c: ['#c9bdda', '#75688c'], r: rnd(.8, 1.9) * k, fall: 420, life: rnd(.25, .45) });
            if (t > PLUCK + 60 && t < PLUCK + 78) {
                dust(w, p.x, base, p.w, 9);
                shove(S, p, { push: 5, far: 80, list: rest(w, p) });
            }
        } };
});
const TONGUES = [(x) => ((x * .9) % 1) * 2 - 1, (x) => (x % 1 < .5 ? 1 : -1), (x) => Math.sin(x * TAU) * Math.cos(x * TAU * .31) + .5 * Math.sin(x * TAU * 2.7)];
export const universal = timed((w) => {
    const { S, F, hi: g, me, k } = w, ears = some(w, 3), HUE = [['#ff9f7a', '255, 159, 122'], ['#8fb8ff', '143, 184, 255'], ['#b8e07a', '184, 224, 122']], END = 1330;
    const all = ears.map((p, i) => ({ p, i, at: 60 + i * 70, D: Math.hypot(p.x - me.x, p.y - me.y) || 1, bend: (i % 2 ? 1 : -1) * 34 * k, got: false })), hear = 470;
    return { ms: END, begin() {
            S.move(me.el, [{ transform: 'none' }, { transform: 'scale(1.04, 1.1)', offset: .2 }, { transform: 'scale(.99, .95)', offset: .4 }, { transform: 'scale(1.03, 1.07)', offset: .6 }, { transform: 'none' }], { duration: 620, easing: 'ease-in-out' });
            for (const a of all)
                if (a.p.el !== me.el)
                    S.move(a.p.el, [{ transform: 'none' }, { transform: 'rotate(-3deg)', offset: .18 }, { transform: 'rotate(-3deg)', offset: .34 }, { transform: 'translateY(7px)', offset: .5 }, { transform: 'translateY(-1px)', offset: .64 }, { transform: 'translateY(6px)', offset: .78 }, { transform: 'none' }], { delay: a.at + hear - 120, duration: 640, easing: 'ease-in-out' });
        }, step(t) {
            for (const a of all) {
                const { p, D } = a, h = both(part(t, a.at, a.at + hear)), e = inn(part(t, 860 + a.i * 50, END - 60), 1.5);
                if (h <= 0 || e >= 1)
                    continue;
                const nx = -(p.y - me.y) / D, ny = (p.x - me.x) / D, clear = both(part(t, 240 + a.i * 70, 700 + a.i * 70)), N = 56, f = TONGUES[a.i], P = (q) => {
                    const z = clamp((clear * 1.5 - q) * 3), u = q * D / (26 * k) - t / 210, y = mix(f(u + 50) * 16 * k, Math.sin(u * TAU * .55) * 6.5 * k, z) * Math.sin(clamp(q, .02, .98) * Math.PI) ** .5 + Math.sin(q * Math.PI) * a.bend;
                    return [mix(me.x, p.x, q) + nx * y, mix(me.y, p.y, q) + ny * y, z];
                };
                for (let pass = 0; pass < 3; pass++)
                    for (let i = 0; i < N; i++) {
                        const q0 = mix(e, h, i / N), q1 = mix(e, h, (i + 1) / N), [x0, y0] = P(q0), [x1, y1, z] = P(q1);
                        g.lineCap = 'round';
                        g.strokeStyle = pass === 0 ? 'rgba(23, 20, 31, .7)' : pass === 1 ? (z > .5 ? '#ffdf94' : HUE[a.i][0]) : 'rgba(255, 255, 255, .85)';
                        g.lineWidth = [8, 5, 1.7][pass] * k;
                        g.beginPath();
                        g.moveTo(x0, y0);
                        g.lineTo(x1, y1);
                        g.stroke();
                    }
                if (!a.got && h >= 1) {
                    a.got = true;
                    for (let i = 0; i < 9; i++) {
                        const [x, y, n1, n2] = round(p, Math.random(), 1);
                        F.spark(x, y, n1 * rnd(30, 120), n2 * rnd(30, 120), 'gold', { life: rnd(.2, .4) });
                    }
                }
            }
        } };
});
export const session = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, R = above(w, 86 * k), WORD = [...'АДОСУХ'], X = clamp(me.x, v.l + 84 * k, v.l + v.w - 84 * k), y0 = me.t - R * .76, spot = (i) => { const q = i / 5 * 2 - 1; return [X + q * 74 * k, y0 + q * q * 13 * k]; };
    const path = [1, 4, 5], SLIDE = 330, MOVE = (i) => 1040 + i * 560, HERE = MOVE(2) + SLIDE, GUST = HERE + 420, END = GUST + 760, h = 25 * k, wax = [[me.l + 9, me.t + 2, 120], [me.l + me.w - 9, me.t + 2, 320], [me.l + me.w - 9, me.t + me.h + h * .5, 520], [me.l + 9, me.t + me.h + h * .5, 720]].map(([x, y, T], i) => ({ x, y, T, i, lit: false, out: false }));
    let still = false;
    return { ms: END, begin() { press(S, me.el, .35); }, step(t) {
            const show = both(part(t, 640, 960)) * (1 - part(t, GUST + 160, GUST + 460)), wind = Math.sin(part(t, GUST - 80, GUST + 380) * Math.PI);
            if (show > 0) {
                const T = y0 - 15 * k, Q = 92 * k;
                g.globalAlpha = show;
                g.beginPath();
                g.moveTo(X - Q, T + 9 * k);
                g.quadraticCurveTo(X, T - 9 * k, X + Q, T + 9 * k);
                g.lineTo(X + Q * .95, T + 54 * k);
                g.quadraticCurveTo(X, T + 45 * k, X - Q * .95, T + 54 * k);
                g.closePath();
                ink(g, '#6d452b', 2);
                g.strokeStyle = 'rgba(232, 184, 120, .5)';
                g.lineWidth = 1.4;
                for (const z of [.2, .84]) {
                    g.beginPath();
                    g.moveTo(X - Q * .93, T + 9 * k + z * 44 * k);
                    g.quadraticCurveTo(X, T - 7 * k + z * 44 * k, X + Q * .93, T + 9 * k + z * 44 * k);
                    g.stroke();
                }
                let j = 0;
                while (j < 2 && t >= MOVE(j + 1))
                    j++;
                const f = both(part(t, MOVE(j), MOVE(j) + SLIDE)), A = spot(j ? path[j - 1] : 2), B = spot(path[j]), px = mix(A[0], B[0], f), py = mix(A[1], B[1], f) + 9 * k + (t > HERE + 60 ? Math.sin(t / 24) * .9 * part(t, HERE + 60, HERE + 200) : 0);
                g.globalAlpha = show;
                g.font = `700 ${(19 * k).toFixed(1)}px Georgia, serif`;
                g.textAlign = 'center';
                g.textBaseline = 'middle';
                g.lineJoin = 'round';
                WORD.forEach((ch, i) => { const [x, y] = spot(i), n = path.indexOf(i), on = n < 0 ? 0 : part(t, MOVE(n) + SLIDE - 40, MOVE(n) + SLIDE + 120); g.strokeStyle = DARK; g.lineWidth = 4; g.strokeText(ch, x, y); g.fillStyle = '#b99b63'; g.fillText(ch, x, y); if (on > 0) {
                    g.globalAlpha = show * on;
                    g.fillStyle = '#fff3c4';
                    g.fillText(ch, x, y);
                    g.globalAlpha = show;
                    F.light(g, x, y, 17 * k, .5 * show * on, '255, 226, 150');
                } });
                at(g, px, py + 9 * k, (B[0] - A[0]) / 420 * Math.sin(f * Math.PI), 1, 1, () => planchette(g, 17 * k));
                g.globalAlpha = 1;
                if (f > 0 && f < 1 && often(.35))
                    F.puff('dust', px, py + 18 * k, rnd(-20, 20), rnd(-10, 10), 3 * k, 7 * k, .35, { a: .45 });
            }
            if (!still && t >= HERE + 80) {
                still = true;
                tug(S, me.el, 0, 2.4, 380);
                for (const p of some(w, 4))
                    tug(S, p.el, rnd(-2, 2), 2, 460, rnd(-1.1, 1.1));
            }
            for (const c of wax) {
                const q = out(part(t, c.T - 60, c.T + 180), 1.8) * (1 - inn(part(t, GUST + 520, END - 20))), dead = GUST + 40 + c.i * 60;
                if (q <= 0)
                    continue;
                const fire = both(part(t, c.T + 130, c.T + 360)) * (1 - part(t, dead, dead + 130)) * (.94 + .06 * Math.sin(t / 110 + c.i));
                g.globalAlpha = Math.min(1, q * 2);
                at(g, c.x, c.y, 0, 1, q, () => candle(g, h, fire, wind * 1.5 + Math.sin(t / 210 + c.i) * .1));
                g.globalAlpha = 1;
                if (fire > 0)
                    F.light(g, c.x, c.y - h, 30 * k, .5 * fire, '255, 190, 104');
                if (!c.lit && t >= c.T + 150) {
                    c.lit = true;
                    for (let i = 0; i < 5; i++)
                        F.spark(c.x, c.y - h, rnd(-40, 40), rnd(-80, 0), 'fire', { life: rnd(.2, .4) });
                }
                if (t > dead + 80 && t < END - 260 && often(.4))
                    F.puff('dust', c.x + rnd(-1, 1), c.y - h * .75, wind * 50 + rnd(-6, 6), rnd(-46, -24), 2.4 * k, rnd(7, 12) * k, rnd(.5, .8), { a: .6 });
            }
            if (wind > 0)
                for (let i = 0; i < 4; i++) {
                    const q = part(t, GUST - 80 + i * 50, GUST + 300 + i * 50), y = me.t - R * .5 + i * (R + me.h) * .3;
                    if (q <= 0 || q >= 1)
                        continue;
                    g.strokeStyle = `rgba(214, 246, 242, ${.5 * Math.sin(q * Math.PI)})`;
                    g.lineWidth = 2 * k;
                    g.beginPath();
                    g.moveTo(me.l - 50 + q * me.w, y);
                    g.quadraticCurveTo(me.l + q * me.w * 1.1, y - 7, me.l + 40 + q * me.w * 1.3, y + 3);
                    g.stroke();
                }
        } };
});
export const beyond = timed((w) => {
    const { S, F, hi: g, me, k } = w, up = above(w, 128 * k), s = 40 * k, BY = me.t - s * .52, OPEN = [30, 200], STOP = 640, RISE = [640, 850], SINK = [1130, 1330], END = 1460, H = clamp(up - s * .5, 38, 92 * k);
    const leafs = Array.from({ length: 9 }, (_, i) => { const T = 170 + 330 * (i / 9) ** 1.7; return { T, L: 100 + i * 16 }; });
    let landed = false;
    return { ms: END, begin() { press(S, me.el, .4); }, step(t) {
            const open = out(over(t, OPEN), 1.6) * (1 - inn(part(t, 1290, END), 1.6)), glow = .85 * part(t, STOP - 100, STOP + 60) * (1 - part(t, SINK[1] - 60, SINK[1])), bob = Math.sin(t / 150) * 2;
            if (open > .02)
                at(g, me.x, BY + bob, 0, 1, Math.min(1, open * 1.6), () => tome(g, s, open, leafs.map((l) => part(t, l.T, l.T + l.L)), glow));
            if (t > 170 && t < STOP && often(.5))
                F.puff('dust', me.x + rnd(-s, s), BY - s * .5, rnd(-40, 40), rnd(-50, -10), 3 * k, rnd(6, 11) * k, rnd(.25, .4), { a: .5 });
            const r = out(over(t, RISE), 1.7), d = inn(over(t, SINK), 1.5);
            if (r > 0 && d < 1) {
                const y1 = mix(BY, me.y, d), z = mix(.25, 1, r) * (1 - .55 * d), talk = Math.abs(Math.sin(t / 52)) * part(t, RISE[1], RISE[1] + 60) * (1 - part(t, SINK[0] - 40, SINK[0]));
                g.save();
                g.globalAlpha = Math.min(1, r * 2) * (1 - part(d, .7, 1));
                F.light(g, me.x, y1 - H * .5 * z, H * .8, .3, '180, 240, 232');
                g.translate(me.x + Math.sin(t / 170) * 4 * (1 - d), y1 - H * z * (1 - .6 * d) + bob);
                g.scale(z * (1 - .3 * d), z);
                ghost(g, H, t, talk, .35 + .4 * Math.sin(part(t, RISE[1], SINK[0]) * Math.PI));
                g.restore();
                if (often(.5))
                    F.puff('fog', me.x + rnd(-16, 16) * k, y1 - 4, rnd(-20, 20), rnd(-30, -6), 4 * k, rnd(8, 14) * k, rnd(.3, .5), { a: .4 });
            }
            if (!landed && t >= SINK[1] - 40) {
                landed = true;
                S.move(me.el, [{ transform: 'scale(1.02, .9)', filter: 'none' }, { transform: 'scale(1.04, 1.07)', filter: 'brightness(1.5) hue-rotate(-20deg)', offset: .4 }, { transform: 'none', filter: 'none' }], { duration: 330, easing: 'ease-out' });
                for (let i = 0; i < 16; i++) {
                    const [x, y, a, b] = round(me, Math.random(), 1);
                    F.spark(x, y, a * rnd(30, 140), b * rnd(30, 140), 'snd', { life: rnd(.25, .5) });
                }
                shove(S, me, { push: 5, far: 100, list: rest(w) });
            }
        } };
});
export const taleFriends = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, p = other(w, 110), RUN = [60, 620], TIE = 700, OFF = [1180, 1430], d = 7 * k, mx = (me.x + p.x) / 2, my = (me.y + p.y) / 2, D = Math.hypot(p.x - me.x, p.y - me.y) || 1, gap = Math.max(0, Math.abs(p.x - me.x) - (me.w + p.w) / 2, Math.abs(p.y - me.y) - (me.h + p.h) / 2), hug = Math.min(17 * k, gap / 2 + 7), nx = (p.x - me.x) / D, ny = (p.y - me.y) / D;
    const close = (t) => out(part(t, TIE - 70, TIE + 60), 2) * (1 - both(part(t, OFF[0], OFF[1] - 40)));
    const loop = (q, c) => { const a = q * TAU - Math.PI * .5, x = Math.cos(a), y = Math.sin(a), e = .5, sup = (z, b) => Math.sign(z) * Math.abs(z) ** e * b; let bx = -1e9, X = 0, Y = 0; for (const [n, m] of ([[me, 1], [p, -1]])) {
        const cx = n.x + nx * hug * c * m, cy = n.y + ny * hug * c * m, px = cx + sup(x, n.w / 2 + d), py = cy + sup(y, n.h / 2 + d), s = (px - mx) * x + (py - my) * y;
        if (s > bx) {
            bx = s;
            X = px;
            Y = py;
        }
    } return [X, Y]; };
    let tied = false;
    return { ms: OFF[1] + 20, begin() { for (const [n, m] of ([[me, 1], [p, -1]]))
            if (n.el !== me.el || m > 0)
                ride(w, n.el, TIE - 80, OFF[1], (t) => { const c = close(t), br = Math.sin((t - TIE) / 105) * part(t, TIE, TIE + 80); return { transform: `translate(${(nx * hug * m * c).toFixed(1)}px, ${(ny * hug * m * c).toFixed(1)}px) rotate(${(m * 1.6 * br * c).toFixed(2)}deg) scale(${(1 + .02 * c).toFixed(3)})`, filter: `brightness(${(1 + .3 * c).toFixed(2)}) sepia(${(.25 * c).toFixed(2)})` }; }, 40); }, step(t) {
            const h = both(over(t, RUN)), e = inn(over(t, OFF), 1.4), c = close(t);
            if (h <= 0 || e >= 1)
                return;
            if (c > 0)
                for (const n of [me, p])
                    F.light(lo, n.x, n.y, n.w * .75, .3 * c, '255, 176, 96');
            const N = 60, slack = (q) => Math.sin(q * 38 - t / 60) * 2.6 * (1 - c), P = (q) => { const [x, y] = loop(q, c), s = 1 + slack(q) / 90; return [mx + (x - mx) * s, my + (y - my) * s]; };
            const pts = Array.from({ length: N + 1 }, (_, i) => P(mix(e, h, i / N) - .08)), W = 13 * k;
            g.lineCap = 'round';
            g.lineJoin = 'round';
            poly(g, pts);
            g.strokeStyle = SOUL.edge;
            g.lineWidth = W + 3;
            g.stroke();
            poly(g, pts);
            g.strokeStyle = '#e9fbf6';
            g.lineWidth = W;
            g.stroke();
            for (let i = 0; i < N; i++) {
                const u = Math.floor((mix(e, h, i / N)) * 44);
                if (u % 3)
                    continue;
                g.lineCap = 'butt';
                g.beginPath();
                g.moveTo(...((pts[i])));
                g.lineTo(...((pts[i + 1])));
                g.strokeStyle = u % 2 ? '#e2816b' : '#5fb3b0';
                g.lineWidth = W - .6;
                g.stroke();
            }
            if (h >= 1) {
                const [x, y] = P(.0 - .08 + 1), z = part(t, RUN[1], TIE) * (1 - e);
                for (const m of [-1, 1])
                    at(g, x, y, m * .34 + Math.sin(t / 90 + m) * .13, 1, z, () => { g.beginPath(); g.roundRect(-W * .45, 0, W * .9, 31 * k, 2); ink(g, '#e9fbf6', 1.6, SOUL.edge); g.fillStyle = '#e2816b'; g.fillRect(-W * .4, 9 * k, W * .8, 5 * k); g.fillStyle = '#5fb3b0'; g.fillRect(-W * .4, 19 * k, W * .8, 5 * k); g.strokeStyle = '#e9fbf6'; g.lineWidth = 1.6; for (let i = -2; i <= 2; i++) {
                        g.beginPath();
                        g.moveTo(i * W * .19, 31 * k);
                        g.lineTo(i * W * .22, 37 * k);
                        g.stroke();
                    } });
                g.beginPath();
                g.ellipse(x, y, W * .72 * z, W * .6 * z, 0, 0, TAU);
                ink(g, '#e2816b', 1.7, SOUL.edge);
            }
            if (!tied && t >= TIE) {
                tied = true;
                shove(S, { x: mx, y: my }, { push: 7, far: 100, list: rest(w, p) });
                for (let i = 0; i < 18; i++)
                    F.spark(mx + rnd(-20, 20), my + rnd(-20, 20), rnd(-160, 160), rnd(-160, 60), 'heal', { life: rnd(.25, .5) });
            }
            if (c > .5 && often(.4)) {
                const n = Math.random() < .5 ? me : p;
                F.dot('s', n.x + rnd(-.4, .4) * n.w, n.t, rnd(-10, 10), rnd(-60, -24), { ramp: [[.4, '#fff4d8'], [1, '#ffab6a']], r: rnd(.7, 1.5), life: rnd(.35, .6) });
            }
        } };
});
export const taleRunaway = timed((w) => {
    const { S, lo, hi: g, F, me, view: v, k } = w, ox = v.l + v.w * (me.x > v.x ? .1 : .9), oy = Math.min(0, v.t) - 300, A = Math.atan2(me.y - oy, me.x - ox), side = me.x > v.x ? 1 : -1, SEE = 700, OPEN = [780, 980], DIVE = [960, 1220], SHUT = [1220, 1360], HERE = 1500, GO = 2140, PEEK = [2420, 2640], OUT = [2940, 3160], END = 3560, R = Math.hypot(v.w, v.h) * 1.3 + 300, wide = .12;
    const from = side > 0 ? Math.atan2(v.t + v.h * .5 - oy, v.l + v.w + 60 - ox) - A - .16 : Math.atan2(v.t + v.h * .5 - oy, v.l - 60 - ox) - A + .16;
    const beam = (t) => A + from * (1 - both(part(t, -160, HERE)) * 1) + side * .05 * Math.sin(part(t, HERE, GO) * TAU) + side * 1.1 * inn(part(t, GO, GO + 800), 1.7), W = me.w * .98, H = me.h * .92;
    let n;
    let show = () => { }, home = false, lid1 = false;
    const deep = (t) => (t < PEEK[0] ? inn(over(t, DIVE), 1.7) : mix(mix(1, .56, both(over(t, PEEK))), 0, out(over(t, OUT), 2)));
    return { ms: END, begin() { [n] = ghosts(w, me); if (n)
            show = S.hide(me.el); }, step(t) {
            const near = both(part(t, SEE - 260, SEE)) * (1 - part(t, DIVE[0], DIVE[1])), d = deep(t), a = beam(t), al = both(part(t, 0, 200)) * (1 - part(t, GO + 520, GO + 800));
            const o = both(over(t, OPEN)) * (1 - both(over(t, SHUT))) + both(part(t, PEEK[0] - 160, PEEK[0] + 40)) * (1 - both(part(t, OUT[1] + 40, OUT[1] + 260)));
            if (t > OPEN[0] && t < OUT[1] + 260) {
                const born = part(t, OPEN[0], OPEN[0] + 80) * (1 - part(t, OUT[1] + 160, OUT[1] + 260));
                lo.save();
                lo.globalAlpha = born;
                lo.beginPath();
                lo.roundRect(me.x - W / 2, me.y - H / 2, W, H, 8);
                ink(lo, '#122a33', 2.4, '#5fa9b0');
                lo.clip();
                lo.lineCap = 'round';
                for (const [lw, c] of ([[6 * k, DARK], [3.4 * k, '#c08a55']])) {
                    lo.strokeStyle = c;
                    lo.lineWidth = lw;
                    lo.beginPath();
                    for (const m of [-1, 1]) {
                        lo.moveTo(me.x + m * 15 * k, me.y - H * .5);
                        lo.lineTo(me.x + m * 11 * k, me.y + H * .5);
                    }
                    for (let i = 0; i < 4; i++) {
                        const y = me.y + H * (-.32 + i * .21), x = (14.4 - i * .9) * k;
                        lo.moveTo(me.x - x, y);
                        lo.lineTo(me.x + x, y);
                    }
                    lo.stroke();
                }
                const y0 = me.y - H / 2 + H * o;
                if (o < 1) {
                    lo.beginPath();
                    lo.rect(me.x - W / 2, y0, W, H);
                    ink(lo, '#8a6242', 2.4, '#3a2418');
                    lo.strokeStyle = 'rgba(40, 24, 16, .65)';
                    lo.lineWidth = 1.6;
                    for (let i = 1; i < 6; i++) {
                        const x = me.x - W / 2 + W * i / 6;
                        lo.beginPath();
                        lo.moveTo(x, y0 + 2);
                        lo.lineTo(x, y0 + H);
                        lo.stroke();
                    }
                    lo.beginPath();
                    lo.arc(me.x, y0 + 9 * k, 4.4 * k, 0, TAU);
                    lo.strokeStyle = '#e4ae4b';
                    lo.lineWidth = 2.2;
                    lo.stroke();
                }
                lo.restore();
            }
            if (n && !home) {
                const look = Math.sin(part(t, PEEK[1], OUT[0] - 40) * TAU) * 6, up = 5 * Math.sin(part(t, DIVE[0] - 120, DIVE[0] + 60) * Math.PI) + 11 * Math.sin(over(t, OUT) * Math.PI);
                n.style.transform = `translate(${(Math.sin(t / 34) * 1.3 * near + look).toFixed(1)}px, ${(-up + d * me.h).toFixed(1)}px) scale(${mix(1, .95, d).toFixed(3)}) rotate(${(look * .35).toFixed(2)}deg)`;
                n.style.clipPath = d > .01 ? `inset(-20px -20px ${(clamp((d * me.h - up) / me.h) * 100).toFixed(1)}% -20px)` : 'none';
                n.style.visibility = d > .985 ? 'hidden' : '';
                if (t >= OUT[1] + 40) {
                    home = true;
                    n.remove();
                    show();
                    S.move(me.el, [{ transform: 'none' }, { transform: 'translateY(3px) scale(1.02, .93)', offset: .3 }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
                    dust(w, me.x, me.t + me.h, me.w, 10);
                }
            }
            if (!lid1 && t >= SHUT[1]) {
                lid1 = true;
                dust(w, me.x, me.y - H * .3, me.w, 8);
                shove(S, me, { push: 4, far: 80, list: rest(w) });
            }
            if (al > 0) {
                for (const [m, op] of Array.from({ length: 16 }, (_, i) => [1.7 - i * .1, .027])) {
                    const l = g.createRadialGradient(ox, oy, 0, ox, oy, R);
                    l.addColorStop(0, `rgba(255, 240, 190, ${op * al * 1.6})`);
                    l.addColorStop(.6, `rgba(255, 240, 190, ${op * al})`);
                    l.addColorStop(1, 'rgba(255, 240, 190, 0)');
                    g.fillStyle = l;
                    g.beginPath();
                    g.moveTo(ox, oy);
                    g.arc(ox, oy, R, a - wide * m, a + wide * m);
                    g.closePath();
                    g.fill();
                }
                if (often(.4)) {
                    const z = rnd(.35, .8) * R, b = a + rnd(-wide, wide);
                    F.dot('s', ox + Math.cos(b) * z, oy + Math.sin(b) * z, rnd(-10, 10), rnd(-14, 6), { ramp: [[.5, '#fffbe8'], [1, '#f1d999']], r: rnd(.5, 1.1), life: rnd(.4, .7) });
                }
            }
        } };
});
export const taleAvenger = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, a = .86, c = Math.cos(a), s = Math.sin(a), X = me.x - me.w * .16, Y = me.t + 4, L = Math.max((Y - v.t) / s, X / c) + 60 * k, HIT = 260, CUT = 470, END = 1240, r = 15 * k, rag = Array.from({ length: 10 }, () => rnd(.78, 1.15));
    let hit = false, cut = false;
    const rock = (half) => { g.beginPath(); rag.forEach((m, i) => { const b = i / 10 * TAU, y = Math.sin(b) * r * m; if (half && Math.sign(y || half) !== half)
        return; g.lineTo(Math.cos(b) * r * m, y); }); g.closePath(); ink(g, '#9c8f80', 2); g.beginPath(); g.ellipse(-r * .25, half * r * .4 - r * .2, r * .34, r * .2, -.4, 0, TAU); g.fillStyle = '#d3c7b6'; g.fill(); };
    const S0 = 92 * k;
    return { ms: END, step(t) {
            if (t < HIT) {
                const q = inn(part(t, 0, HIT), 1.2), x = X - c * L * (1 - q), y = Y - s * L * (1 - q);
                at(g, x, y, t / 60, 1, 1, () => rock(0));
                if (often(.8))
                    F.puff('dust', x - c * r, y - s * r, -c * 40, -s * 40, 3 * k, 9 * k, .25, { a: .5 });
            }
            else {
                if (!hit) {
                    hit = true;
                    S.move(me.el, [{ transform: 'none', filter: 'none' }, { transform: `translate(${(c * 11).toFixed(1)}px, ${(s * 11).toFixed(1)}px) rotate(3deg)`, filter: 'brightness(.75)', offset: .16 }, { transform: 'translate(2px, 2px)', offset: .5 }, { transform: 'none', filter: 'none' }], { duration: 300, easing: 'ease-out' });
                    for (let i = 0; i < 12; i++)
                        F.shard(X, Y, rnd(-190, 130), rnd(-220, 40), rnd(1.4, 3.4) * k, ['#d3c7b6', '#7d7061', ''], { vz: rnd(100, 300), life: rnd(.3, .55) });
                    shove(S, { x: X, y: Y }, { push: 7, far: 90, list: rest(w) });
                }
                const u = (t - HIT) / 1000, b = Math.min(1, (t - HIT) / (CUT - HIT)), x0 = X - c * 74 * k * out(b, 1.6), y0 = Y - s * 74 * k * out(b, 1.6) - Math.sin(b * Math.PI) * 6;
                if (t < CUT)
                    at(g, x0, y0, -u * 9, 1, 1, () => rock(0));
                else {
                    if (!cut) {
                        cut = true;
                        for (let i = 0; i < 26; i++) {
                            const m = i % 2 ? 1 : -1;
                            F.spark(x0, y0, -c * rnd(40, 330) - s * m * rnd(0, 190), -s * rnd(40, 330) + c * m * rnd(0, 190), 'snd', { life: rnd(.2, .5) });
                        }
                        S.move(me.el, [{ transform: 'none' }, { transform: `translate(${(-c * 9).toFixed(1)}px, ${(-s * 9).toFixed(1)}px) scale(1.05)`, offset: .3 }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
                        for (const p of some(w, 4))
                            tug(S, p.el, -c * 5, -s * 5, 260);
                    }
                    const z = (t - CUT) / 1000;
                    if (z < .62)
                        for (const m of [-1, 1]) {
                            g.globalAlpha = 1 - part(z, .42, .62);
                            at(g, x0 - c * z * 210 * k - s * m * z * 130 * k, y0 - s * z * 210 * k + c * m * z * 130 * k + z * z * 420 * k, a + m * z * 7, 1, 1, () => rock(m));
                            g.globalAlpha = 1;
                        }
                }
                const rise = out(part(t, HIT + 20, HIT + 130), 1.8), sw = inn(part(t, CUT - 70, CUT + 40), 1.4), gone = part(t, 830, 1120), ang = a + Math.PI + mix(1.75, -.62, sw);
                if (rise > 0 && gone < 1) {
                    g.save();
                    g.globalAlpha = (1 - gone) * Math.min(1, rise * 1.5);
                    if (sw > 0 && t < CUT + 210) {
                        const f = 1 - part(t, CUT, CUT + 210);
                        g.beginPath();
                        g.arc(X, Y, S0 * 1.32, a + Math.PI + 1.75, ang, true);
                        g.arc(X + c * 7, Y + s * 7, S0 * .7, ang, a + Math.PI + 1.75);
                        g.closePath();
                        g.fillStyle = `rgba(196, 246, 238, ${.55 * f})`;
                        g.fill();
                    }
                    at(g, X, Y, ang, rise, 1, () => { sword(g, S0 * 1.3, 7.4 * k); g.globalCompositeOperation = 'source-atop'; });
                    at(g, X, Y, ang, rise, 1, () => { g.beginPath(); g.moveTo(0, -9 * k); g.lineTo(S0 * 1.36, 0); g.lineTo(0, 9 * k); g.closePath(); g.fillStyle = 'rgba(150, 238, 226, .5)'; g.fill(); });
                    g.restore();
                    if (often(.7))
                        F.puff('fog', X + Math.cos(ang) * S0 * rnd(.3, 1.2), Y + Math.sin(ang) * S0 * rnd(.3, 1.2), rnd(-10, 10), rnd(-26, 0), 4 * k, rnd(8, 14) * k, rnd(.3, .5), { a: .4 });
                }
            }
        } };
});
export const taleTraveler = timed((w) => {
    const { S, lo, hi, me, view: v, k } = w, dir = me.x < v.x ? 1 : -1, FAR = clamp((dir > 0 ? v.l + v.w - me.l - me.w : me.l - v.l) + me.w * .12, 80, 210 * k), ROLL = [40, 420], OUT = [260, 740], BACK = [800, 1290], HIT = 1330, y0 = me.t + me.h - 2, H = 19 * k, x0 = me.x - dir * me.w * .3, LEN = FAR + me.w * .55;
    const mark = [1, 2, 3].map((n) => ({ n, q: n * .3 - .02, on: false })), path = (q) => [x0 + dir * LEN * q, y0 + Math.sin(q * 5) * 6 * k], walk = (t) => both(over(t, OUT)) * (1 - both(over(t, BACK))), stride = (t) => Math.sin((t < BACK[0] ? over(t, OUT) : over(t, BACK)) * Math.PI * 5);
    let steps = -1;
    return alive(w, HIT, {
        pose(t) { const st = stride(t); return { x: dir * FAR * .78 * walk(t), y: -4 - Math.abs(st) * 6, up: .14, r: st * 4.6 }; },
        over(g, t) {
            const q = out(part(t, 90, 230), 2) * (1 - inn(part(t, HIT - 110, HIT - 10)));
            if (q <= 0)
                return;
            const st = stride(t), X = -dir * me.w * .22, Y = -me.h * .5;
            g.save();
            g.globalAlpha = Math.min(1, q * 1.6);
            g.translate(X, Y + 3 - (1 - q) * 34);
            g.rotate(-dir * .12);
            g.beginPath();
            g.ellipse(0, 0, 27 * k, 6.4 * k, 0, 0, TAU);
            ink(g, '#7fc2bf', 1.8, SOUL.edge);
            g.beginPath();
            g.moveTo(-14 * k, -1);
            g.quadraticCurveTo(-13 * k, -21 * k, -2 * k, -19 * k);
            g.quadraticCurveTo(3 * k, -23 * k, 8 * k, -18 * k);
            g.quadraticCurveTo(14 * k, -16 * k, 14 * k, -1);
            g.closePath();
            ink(g, SOUL.mid, 1.8, SOUL.edge);
            g.fillStyle = '#e2816b';
            g.fillRect(-13.4 * k, -7 * k, 27 * k, 4.4 * k);
            g.beginPath();
            g.moveTo(9 * k, -5 * k);
            g.quadraticCurveTo(24 * k, -22 * k, 30 * k, -20 * k);
            g.quadraticCurveTo(24 * k, -8 * k, 9 * k, -4 * k);
            g.closePath();
            ink(g, '#ffffff', 1.3, SOUL.edge);
            g.restore();
            g.save();
            g.globalAlpha = q;
            g.translate(dir * me.w * .56, 0);
            g.rotate(-st * .3 * dir);
            g.lineCap = 'round';
            for (const [lw, c] of ([[6.4 * k, SOUL.edge], [3.6 * k, '#e9d3a4']])) {
                g.strokeStyle = c;
                g.lineWidth = lw;
                g.beginPath();
                g.moveTo(0, me.h * .56);
                g.lineTo(0, -me.h * .62);
                g.stroke();
            }
            g.beginPath();
            g.arc(0, -me.h * .66, 4.6 * k, 0, TAU);
            ink(g, SOUL.hi, 1.5, SOUL.edge);
            g.restore();
        },
        step(t, p) {
            const h = out(over(t, ROLL), 1.4) * (1 - inn(part(t, BACK[0] + 150, HIT - 20), 1.25));
            if (h > .01) {
                const N = 22, top = [], low = [];
                for (let i = 0; i <= N; i++) {
                    const [x, y] = path(h * i / N), W = H * mix(.62, 1, Math.sin(i / N * 2 + .5) * .5 + .5);
                    top.push([x, y]);
                    low.push([x, y + W]);
                }
                poly(lo, [...top, ...low.slice().reverse()], true);
                const l = lo.createLinearGradient(x0, 0, x0 + dir * LEN, 0);
                l.addColorStop(0, 'rgba(169, 230, 223, .95)');
                l.addColorStop(1, 'rgba(222, 248, 243, .95)');
                ink(lo, l, 1.8, SOUL.edge);
                lo.setLineDash([9 * k, 8 * k]);
                poly(lo, top.map(([x, y], i) => [x, (y + low[i][1]) / 2]));
                lo.strokeStyle = 'rgba(29, 70, 80, .55)';
                lo.lineWidth = 1.8;
                lo.stroke();
                lo.setLineDash([]);
                const [ex, ey] = path(h), R = 8.5 * k * (1.15 - h * .6) + 2;
                lo.beginPath();
                lo.ellipse(ex, ey + H * .45, R, H * .66, 0, 0, TAU);
                ink(lo, SOUL.mid, 1.8, SOUL.edge);
                lo.beginPath();
                for (let i = 0; i < 18; i++)
                    lo.lineTo(ex + Math.cos(i * .7 + h * 20) * R * .7 * i / 18, ey + H * .45 + Math.sin(i * .7 + h * 20) * H * .45 * i / 18);
                lo.strokeStyle = SOUL.edge;
                lo.lineWidth = 1.2;
                lo.stroke();
                for (const m of mark) {
                    const z = clamp((h - m.q) * 9);
                    if (z <= 0)
                        continue;
                    const [x, y] = path(m.q);
                    if (!m.on) {
                        m.on = true;
                        dust(w, x, y, 14 * k, 4);
                    }
                    at(hi, x, y + 1, 0, 1, out(z, 2) * (1 + .15 * Math.sin(z * Math.PI)), () => post(hi, 27 * k, ['I', 'II', 'III'][m.n - 1]));
                }
            }
            const n = Math.floor(over(t, OUT) * 5) + Math.floor(over(t, BACK) * 5);
            if (n !== steps) {
                steps = n;
                if (n) {
                    dust(w, me.x + p.x, y0, me.w * .5, 5);
                    shove(S, { x: me.x + p.x, y: y0 }, { push: 3, far: 60, list: rest(w) });
                }
            }
        },
        land() { press(S, me.el, .5); shove(S, me, { push: 5, far: 90, list: rest(w) }); }
    });
});
export const talePhantom = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, FALL = [0, 230], GUST = 420, GONE = 720, BACK = [1130, 1400], W = me.w * 1.14, H = me.h * 1.36, up = above(w, 130 * k), dir = me.x < v.x ? 1 : -1, walk = some(w, 5).sort((a, b) => Math.atan2(a.y - me.y, a.x - me.x) - Math.atan2(b.y - me.y, b.x - me.x));
    let show = () => { }, hid = false, seen = false;
    return { ms: BACK[1] + 20, begin() {
            S.move(me.el, [{ transform: 'none' }, { transform: 'scale(1.02, .92)', offset: .3 }, { transform: 'none' }], { delay: FALL[1], duration: 180, easing: 'ease-out' });
            walk.forEach((p, i) => S.move(p.el, [{ transform: 'none', filter: 'none' }, { transform: 'translate(-3px, 0) rotate(-1.6deg)', filter: 'brightness(1.35) saturate(.35)', offset: .15 }, { transform: 'translate(3px, 0) rotate(1.6deg)', offset: .3 }, { transform: 'translate(-2.4px, 0) rotate(-1deg)', offset: .46 }, { transform: 'translate(2px, 0)', offset: .62 }, { transform: 'none', filter: 'none' }], { delay: 620 + i * 110, duration: 330, easing: 'linear' }));
        }, step(t) {
            const f = inn(over(t, FALL), 1.6), b = inn(part(t, GUST, GONE), 1.5);
            if (b < 1) {
                const sq = t > FALL[1] ? Math.exp(-(t - FALL[1]) / 60) * .16 : 0;
                g.save();
                g.globalAlpha = 1 - part(b, .75, 1);
                at(g, me.x + dir * b * (v.w * .7), mix(me.t - up, me.y - H * .52, f) - b * 90 * k + Math.sin(b * 9) * 12 * k, dir * b * 1.1 + (1 - f) * Math.sin(t / 40) * .06, 1 + sq, 1 - sq, () => { shroud(g, W * (1 - .25 * b), H, t, b); const e = part(t, FALL[1], FALL[1] + 60); if (e > 0 && b < .9) {
                    g.fillStyle = SOUL.edge;
                    for (const m of [-1, 1]) {
                        g.beginPath();
                        g.ellipse(m * W * .13 + b * W * .1, H * .36, W * .045, H * .13 * e, 0, 0, TAU);
                        g.fill();
                    }
                } });
                g.restore();
            }
            if (!hid && t >= FALL[1]) {
                hid = true;
                show = S.hide(me.el);
                dust(w, me.x, me.t + me.h, W, 8);
            }
            const o = part(t, GUST + 60, GONE) * (seen ? 0 : 1);
            if (o > 0) {
                const z = over(t, BACK), pulse = .3 + .7 * z;
                lo.setLineDash([6, 7]);
                lo.lineDashOffset = -t / 28;
                lo.globalAlpha = o;
                coat(lo, () => frame(lo, me, -1), [[4.4, `rgba(185, 239, 232, ${.3 * pulse})`], [1.8, `rgba(226, 255, 250, ${pulse})`]]);
                lo.setLineDash([]);
                if (z > 0) {
                    frame(lo, me);
                    lo.fillStyle = `rgba(214, 246, 242, ${.45 * z})`;
                    lo.fill();
                }
                lo.globalAlpha = 1;
                if (often(.5)) {
                    const [x, y, a, c] = round(me, Math.random(), 1);
                    F.puff('fog', x, y, a * -14, c * -14, 4 * k, rnd(9, 15) * k, rnd(.3, .5), { a: .4 });
                }
            }
            if (!seen && t >= BACK[1] - 90) {
                seen = true;
                show();
                S.move(me.el, [{ opacity: .2, filter: 'brightness(1.9) saturate(.2)' }, { opacity: 1, filter: 'none' }], { duration: 260, easing: 'ease-out' });
            }
        } };
});
export const HOLDS = { 'mantle-of-majesty': majesty };
export const WAYS = {
    'mantle-of-inspiration': [inspirationMantle, 1330], 'enthralling-performance': [enthralling, 3340], 'unbreakable-majesty': [unbreakable, 1420],
    'blade-flourish': [bladeFlourish, 1440], 'cutting-words': [cuttingWords, 1440], 'shadow-lore': [shadowLore, 1470],
    'performance-of-creation': [creation, 1460], 'animating-performance': [animating, 3800], 'unsettling-words': [unsettling, 1430], 'universal-speech': [universal, 1400],
    'spirit-session': [session, 3730], 'tales-from-beyond': [beyond, 1520],
    'tale-1': [wiseBeast, 3580], 'tale-3': [taleFriends, 1500], 'tale-4': [taleRunaway, 3620], 'tale-5': [taleAvenger, 1300], 'tale-6': [taleTraveler, 1540], 'tale-8': [talePhantom, 1480],
};
