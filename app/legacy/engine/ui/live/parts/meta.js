// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/meta.js
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { tug } from '../holds/world.js';
import { crack } from '../../roll-fx/draw.js';
import { often, timed } from './circle1-draw.js';
import { burst, dust, faraway, near, once, over, rest, rival, swell } from './sorcerer-craft.js';
import { GAZE, PACT } from './meta-pact.js';
import { RAGE } from './meta-rage.js';
import { bubble, cloth, face, lap, picture, shade, sands, sign, stand, thread, tinted, waist, TAU } from './meta-draw.js';
const apart = (l, n) => l.reduce((got, p) => (got.length < n && got.every((q) => Math.abs(q.x - p.x) > p.w * .8 && Math.abs(q.y - p.y) > p.h * .5 || Math.abs(q.y - p.y) > p.h * 1.7) ? [...got, p] : got), ([]));
const bow = (w, ms, k) => near(w, 260 * w.k).slice(0, 9).forEach(({ p, d }) => { const f = k * Math.exp(-d / 170), s = p.x < w.me.x ? -1 : 1, low = `translate(${(s * 3 * f).toFixed(1)}px, ${(7 * f).toFixed(1)}px) rotate(${(s * 1.6 * f).toFixed(2)}deg) scale(${(1 + .02 * f).toFixed(3)}, ${(1 - .13 * f).toFixed(3)})`, q = Math.min(.3, 90 / ms); w.S.move(p.el, [{ transform: 'none', filter: 'none' }, { transform: low, filter: `brightness(${1 - .16 * f})`, offset: q, easing: 'linear' }, { transform: low, filter: `brightness(${1 - .16 * f})`, offset: 1 - q }, { transform: 'none', filter: 'none' }], { duration: ms, delay: d * .25, easing: 'cubic-bezier(.3, 1.6, .6, 1)' }); });
const MM = {
    'mm-careful': [timed((w) => {
            const { S, F, hi: g, me, k } = w, N = apart(near(w, 360 * k).map((x) => x.p), 3), MS = 560, END = MS + (w.next || 300), did = once();
            const way = N.map((p) => { const x0 = clamp(p.x, me.l + 14, me.l + me.w - 14), y0 = p.y > me.y ? me.t + me.h : me.t, x2 = p.x, y2 = p.t - 5, side = (p.x < w.view.x ? -1 : 1) * 46 * k, x1 = mix(x0, x2, .5) + (Math.abs(x2 - x0) < 60 ? side : 0), y1 = Math.min(y0, y2) - 34 * k; return (q) => ([mix(mix(x0, x1, q), mix(x1, x2, q), q), mix(mix(y0, y1, q), mix(y1, y2, q), q)]); });
            return { ms: END, begin() { S.move(me.el, [{ transform: 'none' }, { transform: 'scale(.95, .88)', offset: .3 }, { transform: 'scale(1.04, 1.06)', offset: .6 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); }, step(t) {
                    N.forEach((p, i) => {
                        const T = 60 + i * 80, q = out(over(t, [T, T + 190]), 1.6), r = both(over(t, [T + 170, T + 360])), un = inn(over(t, [END - 300 + i * 30, END - 40 + i * 20]), 1.6);
                        if (t < T)
                            return;
                        if (r < 1) {
                            const cut = both(over(t, [T + 190, T + 340]));
                            thread(g, Array.from({ length: 19 }, (_, j) => way[i](mix(cut, q, j / 18))), k ** .4);
                        }
                        const hit = swell(t, MS, MS + 90, MS + 90, END - 200) * .75 + .25 * Math.abs(Math.sin(t / 70)) * over(t, [MS, MS + 60]) * (1 - over(t, [END - 420, END - 220]));
                        if (r > 0 && r < 1)
                            for (const s of [-1, 1])
                                thread(g, lap(p, 0, s * .5 * r, 5), k ** .4);
                        else if (r >= 1 && un < 1) {
                            if (un > 0)
                                for (const s of [-1, 1])
                                    thread(g, lap(p, s * .5 * un, s * .5, 5), k ** .4, 1 - un * .6);
                            else
                                bubble(g, p, 5 + 3 * out(over(t, [T + 360, T + 460])), 1, { x: me.x, y: me.y, k: -7 * hit });
                        }
                        if (r >= 1)
                            did('b' + i, () => { press(S, p.el, .35); burst(w, p.x, p.t - 5, 6, 'pink', 120, { fall: 120 }); });
                        if (un >= 1)
                            did('u' + i, () => burst(w, p.x, p.t + p.h + 4, 5, 'pink', 80, { fall: 260 }));
                    });
                    if (t > MS && t < END - 260 && often(.12)) {
                        const p = N[(Math.random() * N.length) | 0];
                        if (p)
                            F.spark(mix(p.x, me.x, .3), mix(p.y, me.y, .3), rnd(-60, 60), rnd(-60, 60), 'pink', { life: .25 });
                    }
                } };
        }), 560],
    'mm-distant': [timed((w) => {
            const { S, F, lo, hi: g, me, view: v, k } = w, far = faraway(w, 2000), it = stand(w), HIT = 370, HOME = 640, did = once(), a = Math.atan2(far.y - me.y, far.x - me.x), L = Math.hypot(far.x - me.x, far.y - me.y), c = Math.cos(a), s = Math.sin(a), pull = 24 * k, arm = Math.min(v.w * .42, 170 * k);
            const ends = [-1, 1].map((m) => ([clamp(me.x - s * m * arm, v.l + 6, v.l + v.w - 6), me.y + c * m * arm * .8]));
            return { ms: HOME + 200, begin: () => it.take(), step(t) {
                    const back = both(over(t, [0, 190])) * (1 - over(t, [190, 225])), go = out(over(t, [200, HIT]), 1.35) * (1 - inn(over(t, [HIT + 40, HOME]), 1.5)), d = -pull * back + (L - me.h * .55) * go, x = me.x + c * d, y = me.y + s * d - Math.sin(go * Math.PI) * 20 * k;
                    const twang = t > 215 ? Math.sin((t - 215) / 17) * 15 * k * Math.exp(-(t - 215) / 130) : 0, knot = (t < 215 ? [me.x - c * pull * back, me.y - s * pull * back] : [me.x + c * twang, me.y + s * twang]), on = 1 - over(t, [HOME - 40, HOME + 150]);
                    for (const [i, e] of ends.entries()) {
                        const q = out(over(t, [0, 110])) * on;
                        if (q > 0)
                            thread(lo, [e, [mix(e[0], knot[0], q), mix(e[1], knot[1], q)]], 1.1);
                        if (t < 60)
                            F.spark(e[0], e[1], rnd(-30, 30), rnd(-30, 30), 'pink', { life: .2 });
                        void i;
                    }
                    if (go > .02 && t < HOME) {
                        const sag = (1 - go) * 26 * (t > HIT ? 1 : .3);
                        thread(lo, Array.from({ length: 17 }, (_, i) => { const u = i / 16; return ([mix(me.x, x, u) - s * Math.sin(u * Math.PI) * sag, mix(me.y, y, u) + c * Math.sin(u * Math.PI) * sag]); }), mix(1.7, .7, go));
                    }
                    if (!it.home && t < HOME) {
                        const z = mix(1, .62, go), st = t > 200 && t < HOME ? .16 * Math.sin(Math.min(1, go * 1.3) * Math.PI) : 0;
                        shade(lo, me, x - me.x, y - me.y, go * .8, z);
                        face(g, it.img, me, { x: x - me.x, y: y - me.y, r: Math.sin(go * Math.PI) * 4 * Math.sign(c || 1), sx: z * (1 + st * Math.abs(c)) * (1 - .05 * back), sy: z * (1 + st * Math.abs(s)) });
                    }
                    if (t > 225 && t < HIT && often(1.6))
                        F.spark(x - c * 20, y - s * 20, -c * rnd(40, 200), -s * rnd(40, 200) + rnd(-40, 40), 'pink', { fall: 60 });
                    if (t >= 205)
                        did('go', () => shove(S, me, { push: 6, far: 100, list: rest(w) }));
                    if (t >= HIT)
                        did('hit', () => { if (far !== me)
                            tug(S, far.el, c * 9, s * 9, 320, 2); burst(w, far.x - c * far.w * .3, far.y - s * far.h * .4, 22, 'pink', 260); });
                    if (t >= HOME)
                        it.back(() => { press(S, me.el, .8); shove(S, me, { push: 7, far: 110, list: rest(w) }); dust(w, me.x, me.t + me.h, me.w, 8); });
                } };
        }), 720],
    'mm-extended': [timed((w) => {
            const { S, F, lo, hi: g, me } = w, it = stand(w), TURN = [240, 420], AGAIN = 680, LAST = [690, 850], did = once();
            return { ms: 900, begin: () => it.take(), step(t) {
                    if (it.home || t >= LAST[1]) {
                        it.back(() => { press(S, me.el, .5); burst(w, me.x, me.t + me.h, 8, 'gold', 90); });
                        return;
                    }
                    const a = both(over(t, TURN)), b = both(over(t, LAST)), up = Math.sin(a * Math.PI) + Math.sin(b * Math.PI), r = 180 * a + 180 * b, q1 = over(t, [50, TURN[0]]), q2 = over(t, [TURN[1], AGAIN]), show = both(over(t, [0, 70])) * (1 - both(over(t, [LAST[0], LAST[0] + 110])));
                    shade(lo, me, 0, 0, up * .6, 1, r);
                    const z = 1 + .16 * up, y = -10 * up;
                    face(g, it.img, me, { y, r, sx: z });
                    g.save();
                    g.globalAlpha = show;
                    g.translate(me.x, me.y + y);
                    g.rotate((r % 360) * Math.PI / 180 + (t >= TURN[1] ? Math.PI : 0));
                    g.scale(z, z);
                    sands(g, me.w, me.h, t < TURN[1] ? q1 : q2, t);
                    g.restore();
                    if (((q1 > 0 && q1 < 1) || (q2 > 0 && q2 < 1)) && often(.5))
                        F.spark(me.x + rnd(-8, 8), me.y + me.h * .3, rnd(-50, 50), rnd(-60, 0), 'gold', { fall: 500, life: .25 });
                    if (t >= TURN[1])
                        did('turn', () => { shove(S, me, { push: 4, far: 90, list: rest(w) }); burst(w, me.x, me.t + me.h, 8, 'gold', 120); });
                } };
        }), 850],
    'mm-heightened': [timed((w) => {
            const { S, F, lo, hi: g, me, k } = w, it = stand(w), HIT = 330, TWO = 500, END = 560 + (w.next || 300), did = once();
            return { ms: END, begin: () => it.take(), step(t) {
                    if (!it.home) {
                        const up = out(over(t, [0, 190])) * (1 - inn(over(t, [HIT - 90, HIT]), 2.2)), heavy = over(t, [120, HIT - 90]), jar = heavy * (1 - over(t, [HIT - 90, HIT])) * Math.sin(t / 7) * 1.3;
                        shade(lo, me, 0, 0, up);
                        F.light(lo, me.x, me.y, 120 * k * up, .34 * heavy * up, '255, 120, 190');
                        if (up > .15 && t < 230 && often(2.4)) {
                            const a = rnd(0, TAU), R = rnd(90, 170) * k;
                            F.spark(me.x + Math.cos(a) * R, me.y + Math.sin(a) * R * .8, -Math.cos(a) * 60, -Math.sin(a) * 60, 'pink', { fall: 0, to: { x: me.x, y: me.y - 12, k: 90 }, life: .4, r: rnd(.6, 1.7) });
                        }
                        if (t < HIT)
                            face(g, it.img, me, { x: jar, y: -15 * up, sx: (1 + .24 * up) * (1 - .08 * heavy * up), sy: (1 + .24 * up) * (1 - .08 * heavy * up) });
                        else
                            it.back(() => {
                                press(S, me.el, 1.4);
                                shove(S, me, { push: 11, far: 130, ms: 200, list: rest(w) });
                                dust(w, me.x, me.t + me.h, me.w, 18);
                                burst(w, me.x, me.y, 22, 'pink', 330);
                                crack(F, me.x, me.y, { n: 6, len: 54 * k, ms: 460, rgb: '255, 196, 226', w: 1.6 });
                            });
                    }
                    if (t >= HIT + 60)
                        did('bow', () => bow(w, END - HIT - 60, .75));
                    if (t >= TWO)
                        did('two', () => { S.move(me.el, [{ transform: 'none' }, { transform: 'scale(1.05, .8)', offset: .3 }, { transform: 'scale(.99, 1.03)', offset: .65 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); dust(w, me.x, me.t + me.h, me.w * 1.2, 14); });
                } };
        }), 600],
    'mm-quickened': [timed((w) => {
            const { S, F, lo, hi: g, me, view: v, k } = w, it = stand(w), did = once(), HOME = 470, side = me.t - v.t > 90 * k ? -1 : 1, X = me.x < v.x ? 1 : -1, rx = Math.min(v.w * .3, 120 * k), ry = 38 * k;
            let light = null;
            const at = (q) => { const a = q * TAU; return [X * (1 - Math.cos(a)) * rx * .5 + X * Math.sin(a) * rx * .18, side * Math.sin(a) * -ry * -1, X * Math.sin(a) * 7]; };
            const lead = (t) => both(over(t, [20, 330])), own = (t) => both(over(t, [130, HOME]));
            return { ms: 620, begin() { it.take(); light = tinted(it.img, '255, 214, 238', .72); }, step(t) {
                    if (it.home)
                        return;
                    const a = lead(t), b = own(t);
                    if (a > 0)
                        for (let i = 5; i >= 0; i--) {
                            const q = lead(t - i * 17), [x, y, r] = at(q);
                            if (i && q >= 1)
                                continue;
                            face(i ? lo : g, light, me, { x, y, r, a: i ? .34 - i * .05 : a >= 1 ? .5 : .85, sx: 1 + .1 * Math.sin(q * Math.PI) });
                        }
                    const [x, y, r] = at(b);
                    shade(lo, me, x, y, .5 * Math.sin(b * Math.PI));
                    face(g, it.img, me, { x: b > 0 ? x : -X * 6 * over(t, [0, 120]), y, r, sx: 1 + .12 * Math.sin(b * Math.PI), sy: 1 - .06 * Math.sin(b * Math.PI) });
                    if (b > .05 && b < .97) {
                        const [x1, y1] = at(own(t - 14));
                        for (let i = 0; i < 3; i++)
                            if (often(.9))
                                F.spark(me.x + x + rnd(-.5, .5) * me.w, me.y + y + rnd(-.5, .5) * me.h, (x1 - x) * 14, (y1 - y) * 14, 'pink', { fall: 0, len: .05, life: .16 });
                    }
                    if (a >= 1)
                        did('first', () => burst(w, me.x, me.y, 10, 'pink', 170));
                    if (t >= HOME)
                        it.back(() => { press(S, me.el, .7); shove(S, me, { push: 6, far: 100, list: rest(w) }); burst(w, me.x, me.y, 18, 'pink', 280); });
                } };
        }), 500],
    'mm-subtle': [timed((w) => {
            const { S, F, hi: g, me, view: v, k } = w, MS = 640, END = MS + (w.next || 300), from = me.x < v.x ? v.l + v.w : v.l, dir = me.x < v.x ? -1 : 1, W = Math.max(me.w * 1.25, 170 * k), H = me.h * 2.1, x0 = from - dir * (W * .6), x1 = (dir > 0 ? v.l + v.w : v.l) + dir * W * .7, own = [F.lo.canvas, F.hi.canvas];
            const signs = Array.from({ length: 6 }, (_, i) => ({ x: (i - 2.5) / 6 * me.w * 1.05, y: -me.h * (.62 + .22 * (i % 2)), at: 20 + i * 24 })), low = me.t - v.t < 60 ? -1 : 1;
            const thin = timedFade(MS, END);
            return { ms: END, begin() { S.move(me.el, [{ opacity: 1 }, { opacity: 1, offset: 300 / END }, { opacity: .62, offset: Math.min(.8, 460 / END) }, { opacity: .62, offset: Math.max(.82, 1 - 160 / END) }, { opacity: 1 }], { duration: END }); }, step(t) {
                    const q = both(over(t, [120, MS])), X = mix(x0, x1, q), Y = me.y - me.h * .2 * low + Math.sin(q * Math.PI) * -12;
                    for (const [i, s] of signs.entries()) {
                        const on = out(over(t, [s.at, s.at + 130]));
                        if (on <= 0)
                            continue;
                        const x = me.x + s.x, gone = clamp((X - x) * dir / 40 + .9);
                        if (gone >= 1)
                            continue;
                        g.save();
                        g.globalAlpha = on * (1 - gone);
                        g.translate(x, me.y + s.y * low * on + Math.sin(t / 120 + i) * 2);
                        g.rotate(Math.sin(t / 200 + i) * .15);
                        sign(g, i, 8.5 * k ** .5);
                        g.restore();
                    }
                    if (t < MS + 40) {
                        g.save();
                        g.translate(X, Y);
                        g.rotate(dir * mix(-.1, .1, q));
                        cloth(g, W, H, t);
                        g.restore();
                        if (q > .3 && q < .8 && often(.5))
                            F.spark(X - dir * W * .5, Y + rnd(-.4, .4) * H, dir * 60, rnd(-20, 40), 'pink', { life: .25, a: .7 });
                    }
                    const a = thin(t);
                    for (const c of (S.layer.querySelectorAll('canvas.r2-fx, .live-twin')))
                        if (t >= MS || !own.includes((c)))
                            c.style.opacity = String(a);
                } };
        }), 600],
    'mm-twinned': [timed((w) => {
            const { S, F, lo, hi: g, me, k } = w, p = rival(w, 150 * k), it = stand(w), did = once(), SPLIT = 330, HIT = 600, a = p === me ? 0 : Math.atan2(p.y - me.y, p.x - me.x), c = Math.cos(a), s = Math.sin(a), D = Math.abs(c) * me.w * 1.2 + Math.abs(s) * me.h * 1.5;
            let twin = null;
            return { ms: 760, begin() { it.take(); twin = tinted(it.img, '255, 155, 208', .34); }, step(t) {
                    const n = over(t, [70, SPLIT]), d = both(n) * D, go = both(over(t, [SPLIT, HIT])), back = out(over(t, [SPLIT, SPLIT + 170])), z = swell(t, 0, 90, SPLIT, SPLIT + 120), wob = Math.sin(t / 26) * .03 * z;
                    const x0 = -c * d * .14 * (1 - back), y0 = -s * d * .14 * (1 - back), x1 = mix(c * d * .86, p.x - me.x, go), y1 = mix(s * d * .86, p.y - me.y, go) - Math.sin(go * Math.PI) * 26 * k;
                    if (t < HIT)
                        shade(lo, me, x1, y1, .5 * z + Math.sin(go * Math.PI) * .7);
                    waist(g, me.x + x0, me.y + y0, me.x + x1, me.y + y1, Math.min(me.h, me.w) * .42, both(over(t, [90, SPLIT + 10])) * .999 + (t > SPLIT + 10 ? 1 : 0));
                    if (!it.home) {
                        if (t < SPLIT + 170)
                            face(g, it.img, me, { x: x0, y: y0, sx: 1 - .1 * z * Math.abs(c) + wob, sy: 1 - .1 * z * Math.abs(s) - wob });
                        else
                            it.back(() => press(S, me.el, .3));
                    }
                    if (t > 70 && t < HIT + 160) {
                        const melt = over(t, [HIT, HIT + 160]);
                        face(g, twin, me, { x: x1, y: y1, sx: mix(1 - .1 * z * Math.abs(c) - wob, p.w / me.w, go) * (1 + .1 * melt), sy: mix(1 - .1 * z * Math.abs(s) + wob, p.h / me.h, go) * (1 + .1 * melt), a: over(t, [70, 130]) * (1 - melt) });
                    }
                    if (t >= SPLIT)
                        did('snap', () => { for (const m of [-1, 1])
                            for (let i = 0; i < 9; i++)
                                F.spark(me.x + x1 * .5, me.y + y1 * .5, m * c * rnd(60, 240) + rnd(-60, 60), m * s * rnd(60, 240) + rnd(-60, 60), 'pink', { fall: 200 }); });
                    if (t >= HIT)
                        did('hit', () => { if (p !== me) {
                            press(S, p.el, .9);
                            shove(S, p, { push: 6, far: 90, list: rest(w, p) });
                        } burst(w, p.x, p.y, 20, 'pink', 240); });
                } };
        }), 700],
};
function timedFade(MS, END) { return (t) => mix(1, .42, part(t, MS - 40, MS + 20)) + .58 * part(t, END - 60, END); }
export const WAYS = { ...MM, ...PACT, ...RAGE };
export const HOLDS = GAZE;
