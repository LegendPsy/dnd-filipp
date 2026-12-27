// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/redo3.js
import { both, clamp, inn, mix, out, part, rnd, shove } from '../kit.js';
import { put } from '../lens.js';
import { timed } from './circle1-draw.js';
import { DROP, ready } from './redo3-lens.js';
const ride = (w, el, T0, T1, f, n = 24) => w.S.move(el, [...Array.from({ length: n }, (_, i) => f(mix(T0, T1, i / n))), { transform: 'none', filter: 'none' }], { delay: T0, duration: T1 - T0, easing: 'linear' });
export const limitedWish = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, NECK = 940, HANG = 1240, LIT = 1340, FALL = 2040, HIT = 2250, END = 3240, r = 27 * k, wide = Math.min(me.w * .44, 82 * k), py = me.y + me.h * .12;
    const top = Math.max(v.t + r * 1.25, me.y - 138 * k), hang = py - top, bw = Math.min(v.w, 330 * k), bh = py + 40 * k - Math.min(v.t, top - r * 2), bx = clamp(me.x - bw / 2, v.l, v.l + v.w - bw), by = py + 40 * k - bh;
    const crown = Array.from({ length: 7 }, (_, i) => ({ a: (i - 3) / 3, vx: (i - 3) * rnd(24, 34) * k, vy: -rnd(190, 300) * k * (1 - Math.abs(i - 3) * .1), r: rnd(4, 7.5) * k })), B = new Float32Array(40);
    let snap = 0, hit = false;
    ready(DROP);
    return { ms: END - 40, begin() {
            ride(w, me.el, 0, HIT, (t) => { const q = both(part(t, 0, 320)), s = t < NECK ? 0 : Math.exp(-(t - NECK) / 170) * Math.cos((t - NECK) / 52); return { transform: `translateY(${(3 * q * (1 - part(t, NECK, HANG)) - 4 * s).toFixed(1)}px) scale(${(1 - .02 * q).toFixed(3)}, ${(1 - .05 * q + .03 * s).toFixed(3)})`, filter: `brightness(${(1 - .12 * q).toFixed(2)})` }; }, 60);
            for (const p of w.list) {
                if (p.el === me.el)
                    continue;
                const dx = me.x - p.x, dy = me.y - p.y, d = Math.hypot(dx, dy) || 1, f = 13 * Math.exp(-d / (190 * k));
                if (f < .7)
                    continue;
                ride(w, p.el, 0, HANG + 200, (t) => { const q = both(part(t, 60, NECK - 80)) - (t < NECK ? 0 : 1 - Math.exp(-(t - NECK) / 110) * Math.cos((t - NECK) / 48)); return { transform: `translate(${(dx / d * f * q).toFixed(1)}px, ${(dy / d * f * q).toFixed(1)}px)` }; }, 40);
            }
        }, step(t) {
            if (t >= END)
                return;
            B.fill(0);
            let n = 0;
            const add = (x, y, a, b) => { if (n < 10 && a > .8 && b > .8)
                B.set([x - bx, y - by, a, b], n++ * 4); };
            const T = t / 1000, sway = Math.sin(t / 330) * 3 * k;
            let glow = both(part(t, LIT, LIT + 460)), al = 1;
            if (t < HIT) {
                const swell = both(part(t, 40, 420)), pull = inn(part(t, 260, NECK), 1.5), rec = t < NECK ? 0 : Math.exp(-(t - NECK) / 230) * Math.cos((t - NECK) / 62), fall = inn(part(t, FALL, HIT), 2);
                const up = t < NECK ? hang * (.1 + .5 * pull) * swell : hang * mix(mix(.6, 1, out(part(t, NECK, HANG), 2.4)), .05, fall), Y = py - up + (t > HANG ? Math.sin(t / 260) * 3 * k * (1 - fall) : 0), X = me.x + sway * part(t, NECK, HANG) * (1 - fall);
                const R = r * (t < NECK ? mix(.5, 1, both(part(t, 160, NECK - 60))) * swell : 1), st = t < NECK ? 1 + .16 * Math.sin(pull * Math.PI) : 1 + .2 * rec + .3 * fall, left = t < NECK ? swell * (1 - .34 * pull) : .66 * (1 - part(t, NECK + 120, NECK + 620));
                add(me.x, py, wide * left, 9 * k * Math.sqrt(Math.max(0, left)));
                if (t < NECK) {
                    add(me.x, Y, R / Math.sqrt(st), R * st);
                    const q = 1 - pull;
                    add(me.x, mix(py, Y, .45), mix(2.2 * k, R * .8, q ** 1.2), up * .5);
                }
                else {
                    add(X, Y, R / Math.sqrt(st), R * st);
                    const b = part(t, NECK, NECK + 210);
                    if (b < 1) {
                        add(me.x, mix(py - up * .4, py, inn(b)), 3.4 * k * (1 - b * .4), 5 * k);
                        add(me.x, py - 8 * k * (1 - b), 5 * k * (1 - b), 15 * k * (1 - b));
                    }
                    if (!snap) {
                        snap = 1;
                        shove(S, me, { push: 5, far: 120 * k, list: w.list.filter((p) => p.el !== me.el).map((p) => p.el) });
                    }
                }
                if (glow > 0) {
                    F.light(g, X, Y, 105 * k * glow, .34 * glow, '255, 214, 130');
                }
            }
            else {
                const s = (t - HIT) / 1000, flat = out(part(t, HIT, HIT + 260), 2), soak = both(part(t, HIT + 380, END - 120));
                glow = 1 - .3 * part(t, HIT + 200, END - 200);
                al = 1 - soak;
                add(me.x, py, mix(r, wide * 1.06, flat) * (1 - .25 * soak), mix(r * .8, 8 * k, flat) * (1 - .5 * soak));
                const j = Math.sin(part(t, HIT + 90, HIT + 520) * Math.PI);
                add(me.x, py - 22 * k * j, 9 * k * j, 24 * k * j);
                for (const c of crown) {
                    const y = c.vy * s + 460 * k * s * s;
                    if (y < 6 * k)
                        add(me.x + c.a * wide * .5 + c.vx * s, py + y, c.r * (1 - s * .5), c.r * (1.15 - s * .5));
                }
            }
            if (!hit && t >= HIT) {
                hit = true;
                ride(w, me.el, t, END, (z) => { const q = z - t, s = Math.exp(-q / 260) * Math.cos(q / 84); return { transform: `translateY(${(11 * s).toFixed(1)}px) scale(${(1 + .025 * s).toFixed(3)}, ${(1 - .13 * s).toFixed(3)})`, filter: `brightness(${(1 + .45 * Math.exp(-q / 300)).toFixed(2)})` }; }, 40);
                for (const p of w.list) {
                    if (p.el === me.el)
                        continue;
                    const dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 1, at = t + Math.min(430, d * .85 / k), A = (13 * Math.exp(-d / (330 * k)) + 3.5) * Math.min(1, k);
                    ride(w, p.el, at, Math.max(END - 30, at + 300), (z) => { const q = z - at, e = Math.exp(-q / 270), s = Math.sin(q / 78) * e; return { transform: `translate(${(dx / d * A * .4 * s).toFixed(1)}px, ${(-A * s).toFixed(1)}px) rotate(${(Math.sign(dx || 1) * A * .2 * Math.cos(q / 78) * e * part(q, 0, 60)).toFixed(2)}deg)`, filter: `brightness(${(1 + .5 * e * part(q, 0, 70)).toFixed(2)}) sepia(${(.34 * e * part(q, 0, 70)).toFixed(2)})` }; }, 30);
                }
                for (let i = 0; i < 26; i++) {
                    const a = rnd(Math.PI * 1.08, Math.PI * 1.92), z = rnd(120, 380) * k;
                    F.spark(me.x + rnd(-.3, .3) * wide, py - 4, Math.cos(a) * z, Math.sin(a) * z, 'gold', { life: rnd(.35, .8), fall: 620, r: rnd(.6, 1.5) });
                }
            }
            if (t >= HIT) {
                const q = part(t, HIT, HIT + 520);
                F.light(g, me.x, py, mix(60, 210, out(q)) * k, .55 * (1 - q), '255, 216, 136');
            }
            if (!put(g, DROP, bx, by, bw, bh, Math.min(S.k, 1.5), { B, K: 13 * k, GLOW: glow, t: T, AL: al })) {
                for (let i = 0; i < n; i++)
                    F.light(g, B[i * 4] + bx, B[i * 4 + 1] + by, Math.max(B[i * 4 + 2], B[i * 4 + 3]) * 1.5, .8 * al, glow > .5 ? '255, 220, 140' : '120, 220, 226');
            }
        } };
});
