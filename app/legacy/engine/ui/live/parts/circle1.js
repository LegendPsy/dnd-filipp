// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/circle1.js
import { part, mix, inn, out, both, rnd, clamp, press, shove } from '../kit.js';
import { ghosts, tug, gather } from '../holds/world.js';
import { coat, foe, round, some } from '../holds/first.js';
import { card, carry, other } from '../ways.js';
import { jag, volt } from '../../roll-fx/draw.js';
import { berry, bird, broom, d20, fox, hopper, icicle, LEAP, leap, letter, medal, often, plume, sole, timed, times } from './circle1-draw.js';
const TAU = Math.PI * 2;
const rest = (w, ...skip) => w.list.filter((p) => p.el !== w.me.el && !skip.some((s) => s.el === p.el)).map((p) => p.el);
const ride = (w, el, T0, T1, f, n = 24) => w.S.move(el, [...Array.from({ length: n }, (_, i) => f(mix(T0, T1, i / n))), { transform: 'none', filter: 'none' }], { delay: T0, duration: T1 - T0, easing: 'linear' });
const roomy = (w, need, far) => { const l = w.list.filter((p) => p.el !== w.me.el && card(p) && p.t - w.view.t > need).sort((a, b) => Math.abs(Math.hypot(a.x - w.me.x, a.y - w.me.y) - far) - Math.abs(Math.hypot(b.x - w.me.x, b.y - w.me.y) - far)); return l[0] || foe(w, far); };
const clipTile = (g, p) => { g.beginPath(); g.roundRect(p.l, p.t, p.w, p.h, 9); g.clip(); };
const SILVER = ([[.3, '#ffffff'], [.7, '#cdd7e6'], [1, '#8b97ad']]), GRIT = ['#fff0c4', '#cfa764'], PALE = ([[.4, '#f2ffe6'], [1, '#9fc78c']]);
const WET = ['#d6f3ff', '#6fb4d4'], JUICE = ['#ff9aa4', '#c22f4c'], GOO = ['#e6fb86', '#86b52a'], FROST = ['#f2f9ff', '#a9cdf2', 'rgba(255,255,255,.75)'];
export const charmPerson = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 125), IN = 260, OFF = 1760, HOME = 2000, BEAT = 430, L = 66 * k, ax = p.x, ay = p.y - L * .82, r = 17 * k, swing = (t) => .72 * Math.cos((t - IN) / BEAT * Math.PI) * part(t, IN - 60, IN + 40);
    const dx = clamp((me.x - p.x) * .2, -26, 26), dy = clamp((me.y - p.y) * .2, -20, 20);
    return { ms: 2140, begin() {
            press(S, me.el, .5);
            if (p.el !== me.el)
                ride(w, p.el, IN, 2280, (t) => { const a = -swing(t - 130) * (1 - part(t, OFF - 120, OFF)), z = both(part(t, OFF - 160, OFF + 160)) * (1 - both(part(t, OFF + 270, 2280))), lag = part(t, IN, OFF); return { transform: `translate(${(a * 13 + dx * z).toFixed(1)}px, ${(dy * z + 2 * lag * z).toFixed(1)}px) rotate(${(a * 5 + z * Math.sign(dx || 1) * 5).toFixed(2)}deg)` }; }, 40);
        }, step(t) {
            if (t >= HOME)
                return;
            const q = out(part(t, 0, IN), 1.7) * (1 - inn(part(t, OFF, HOME), 1.6)), a = swing(t) * (1 - part(t, OFF, OFF + 150)), hop = Math.sin(q * Math.PI) * 30 * k, X = mix(me.x, ax, q), Y = mix(me.y, ay, q) - hop, z = Math.min(1, .25 + q), l = L * q, x = X + Math.sin(a) * l, y = Y + Math.cos(a) * l;
            const N = 9;
            for (let i = 0; i < N; i++) {
                const u = i / N, cx = mix(X, x, u), cy = mix(Y, y, u);
                g.strokeStyle = '#17141f';
                g.lineWidth = 3.4 * k * z;
                g.beginPath();
                g.ellipse(cx, cy, 2.2 * k * z, 4 * k * z, -a, 0, TAU);
                g.stroke();
                g.strokeStyle = i % 2 ? '#f6d391' : '#c98f3e';
                g.lineWidth = 1.7 * k * z;
                g.stroke();
            }
            medal(g, x, y + r * z * .7, r * z, t / 230);
            if (q > .98 && often(.35))
                F.dot('s', x + rnd(-r, r), y + r, rnd(-20, 20), rnd(10, 40), { ramp: [[.4, '#fff8e4'], [1, '#e7b25f']], r: rnd(.6, 1.2), life: rnd(.2, .4), fall: 40 });
        } };
});
export const animalFriendship = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = roomy(w, 52 * k, 130), R = 23 * k, UP = 330, TOSS = 360, BITE = 600, DOWN = 1120, END = 1290, top = p.t, x0 = p.x + (me.x < p.x ? -.1 : .1) * p.w;
    let bit = false;
    return { ms: END - 100, begin() { press(S, me.el, .4); if (p.el !== me.el)
            ride(w, p.el, 60, 330, (t) => ({ transform: `translateY(${(Math.sin(part(t, 60, 330) * Math.PI * 2) * -2.6).toFixed(1)}px) rotate(${(Math.sin(part(t, 60, 330) * Math.PI * 3) * 1.2).toFixed(2)}deg)` }), 12); }, step(t) {
            if (t >= END)
                return;
            const h = (.36 * out(part(t, 60, 170)) + .64 * out(part(t, 230, UP), 1.6)) * (1 - inn(part(t, DOWN, END), 1.8)), chew = t > BITE && t < 960 ? Math.sin((t - BITE) / 34) : 0, happy = t > BITE + 90;
            const X = x0 + Math.sin(part(t, TOSS, BITE) * Math.PI) * 3 * Math.sign(me.x - x0), Y = top + R * .9 - h * R * 1.52 + chew * 1.3, ear = 1 - .5 * Math.max(0, chew) - (happy ? .18 : 0);
            if (h > .02) {
                g.save();
                g.beginPath();
                g.rect(v.l, v.t, v.w, top - v.t + 1);
                g.clip();
                fox(g, X, Y, R, ear, happy ? 0 : 1, t > BITE - 130 && t < BITE + 20 ? 1 : Math.max(0, chew) * .4, Math.sin(part(t, 960, DOWN) * Math.PI * 2) * .13);
                g.restore();
            }
            const f = part(t, TOSS, BITE);
            if (f > 0 && f < 1) {
                const x = mix(me.x, X, f), y = mix(me.y, Y + R * .6, f) - Math.sin(f * Math.PI) * 52 * k;
                g.save();
                g.translate(x, y);
                g.rotate(t / 60);
                g.beginPath();
                g.roundRect(-6 * k, -4.4 * k, 12 * k, 8.8 * k, 3 * k);
                g.fillStyle = '#c4703a';
                g.fill();
                g.strokeStyle = '#17141f';
                g.lineWidth = 1.4;
                g.stroke();
                g.fillStyle = '#f0b277';
                g.fillRect(-4 * k, -2.8 * k, 7 * k, 2 * k);
                g.restore();
            }
            if (!bit && t >= BITE) {
                bit = true;
                for (let i = 0; i < 9; i++)
                    F.dot('d', X + rnd(-4, 4), Math.min(top - 2, Y + R * .7), rnd(-90, 90), rnd(-130, -20), { c: ['#f0b277', '#a2572b'], r: rnd(.8, 1.8) * k, fall: 520, life: rnd(.3, .5) });
                if (p.el !== me.el)
                    tug(S, p.el, 0, 2.4, 200);
            }
        } };
});
function chirp(g, x, y, a, q, k, col) {
    if (q <= 0 || q >= 1)
        return;
    g.lineCap = 'round';
    for (const d of [0, 7]) {
        const r = (8 + d + 26 * out(q, 1.4)) * k;
        for (const [lw, c] of ([[4.4, `rgba(23, 20, 31, ${.5 * (1 - q)})`], [2.2, `rgba(${col}, ${1 - q})`]])) {
            g.strokeStyle = c;
            g.lineWidth = lw * k * (d ? .75 : 1);
            g.beginPath();
            g.arc(x, y, r, a - .5, a + .5);
            g.stroke();
        }
    }
}
export const speakWithAnimals = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, LAND = 340, SONG = [410, 500, 590], REPLY = [720, 830], GO = 1010, END = 1290, dir = me.x > v.x ? 1 : -1, r = 14 * k, X = me.x - dir * me.w * .2, Y = me.t + 1, sx = v.l - 40 * k + (dir < 0 ? v.w + 80 * k : 0), sy = Math.max(v.t + 20, me.t - 150 * k), ex = dir > 0 ? v.l + v.w + 40 * k : v.l - 40 * k;
    let sat = false, off = false;
    return { ms: END - 60, begin() {
            S.move(me.el, [{ transform: 'none' }, { transform: `translateY(5px) rotate(${-dir * 1.6}deg)`, offset: .22 }, { transform: 'translateY(1px)', offset: .5 }, { transform: 'translateY(2px)' }], { delay: LAND, duration: 260, easing: 'ease-out' });
            for (const at of REPLY)
                S.move(me.el, [{ transform: 'none' }, { transform: 'scale(1.03, 1.12)', offset: .3 }, { transform: 'scale(.99, .96)', offset: .65 }, { transform: 'none' }], { delay: at, duration: 110, easing: 'ease-out' });
        }, step(t) {
            if (t < LAND) {
                const q = out(part(t, 0, LAND), 1.4);
                bird(g, mix(sx, X, q), mix(sy, Y, q) - Math.sin(q * Math.PI) * -26 * k, r, dir, Math.sin(t / 21) * 1.1, 0, 0);
                return;
            }
            if (t < GO) {
                if (!sat) {
                    sat = true;
                    for (let i = 0; i < 5; i++)
                        F.puff('dust', X, Y, rnd(-60, 60), rnd(-30, 0), 3 * k, 8 * k, .25, { a: .6 });
                }
                const say = SONG.reduce((m, at) => Math.max(m, Math.sin(part(t, at, at + 80) * Math.PI)), 0), hark = both(part(t, 690, 760)) * (1 - part(t, 960, GO)), dip = Math.sin(part(t, LAND, LAND + 150) * Math.PI) * 5;
                bird(g, X, Y + dip, r, dir, 0, say, -.3 * say + .55 * hark);
            }
            else {
                const q = inn(part(t, GO, END), 1.5);
                if (!off) {
                    off = true;
                    tug(S, me.el, 0, -2.5, 180);
                }
                if (q < 1)
                    bird(g, mix(X, ex, q), Y - q * 150 * k - Math.sin(q * 3) * 14 * k, r, dir, Math.sin(t / 19) * 1.15, 0, -.2);
            }
            for (const at of SONG)
                chirp(g, X + dir * r * 1.5, Y - r * 1.7, dir > 0 ? -.3 : Math.PI + .3, part(t, at, at + 260), k, '255, 214, 122');
            for (const at of REPLY)
                for (const s of [-1, 1])
                    chirp(g, me.x + s * me.w * .5, me.y, s > 0 ? 0 : Math.PI, part(t, at, at + 260), k, '178, 240, 190');
        } };
});
export const comprehendLanguages = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, WORD = 'ПОНЯТНО', n = WORD.length, s = Math.min(24 * k, me.w / 6.4), W = n * s * 1.05, x0 = clamp(me.x, v.l + W / 2 + 6, v.l + v.w - W / 2 - 6) - W / 2 + s * .52, up = me.t - v.t > s * 2.4 ? 1 : -1, y0 = up > 0 ? me.t - s * .95 : me.t + me.h + s * .95, SINK = 1080;
    const bits = [...WORD].map((ch, i) => ({ ch, x: x0 + i * s * 1.05, rune: (i * 3 + 2) % 7, on: 40 + i * 34, flip: 440 + i * 62, a: rnd(-.5, .5), lit: false }));
    return { ms: 1240, begin() { press(S, me.el, .5); }, step(t) {
            for (const [i, b] of bits.entries()) {
                const q = part(t, b.on, b.on + 210), z = inn(part(t, SINK + i * 14, SINK + 130 + i * 14), 2), f = both(part(t, b.flip, b.flip + 120));
                if (q <= 0 || z >= 1)
                    continue;
                const e = out(q, 1.8), x = mix(mix(me.x, b.x, e), me.x, z), y = mix(mix(me.y, y0, e) - up * Math.sin(q * Math.PI) * 26 * k, me.y, z) - up * Math.sin(f * Math.PI) * 5 * k;
                letter(g, x, y, s * mix(.4, 1, e) * (1 - .7 * z), b.rune, b.ch, f, (1 - e) * 3 + (1 - f) * b.a * .5);
                if (!b.lit && f >= .5) {
                    b.lit = true;
                    for (let j = 0; j < 5; j++)
                        F.spark(x, y, rnd(-90, 90), rnd(-110, 30), 'gold', { life: rnd(.18, .35), r: rnd(.5, 1) });
                }
            }
            if (t > SINK + 90 && t < SINK + 110)
                press(S, me.el, .35);
        } };
});
const ELEM = { fire: ['fire', '255, 150, 60', 'fire'], cold: ['cold', '170, 214, 255', 'cold'], elec: ['elec', '130, 190, 255', 'elec'], acid: ['acid', '196, 240, 80', 'acid'], snd: ['snd', '226, 236, 252', 'snd'] };
export const absorbElements = timed((w) => {
    var _a;
    const { S, F, hi: g, me, view: v, k } = w, [m, rgb, sp] = ELEM[(_a = w.opts) === null || _a === void 0 ? void 0 : _a.type] || ELEM.fire, HIT = 190, STOP = 520, SHUT = 640, GULP = 820, sx = me.x < v.x ? 1 : -1, X = me.x, Y = me.t, x0 = X + sx * (Y - v.t + 60) * .5, y0 = v.t - 50 * k, add = m !== 'cold';
    let hit = false, gulp = false;
    const at = (q) => [mix(x0, X, q), mix(y0, Y, q)];
    return { ms: 960, step(t) {
            const head = inn(part(t, 0, HIT), 1.3), tail = inn(part(t, STOP - 170, STOP), 1.3), D = Math.hypot(X - x0, Y - y0);
            if (tail < 1) {
                for (let i = times(clamp(D / 26, 7, 20) * (head - tail)); i--;) {
                    const [x, y] = at(rnd(tail, head));
                    F.puff(m, x + rnd(-6, 6) * k, y + rnd(-5, 5) * k, (X - x0) / D * 260, (Y - y0) / D * 260, 9 * k, rnd(14, 21) * k, rnd(.14, .24), { add });
                }
                const [a, b] = at(tail), [c, d] = at(head);
                coat(g, () => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); }, [[11 * k, `rgba(${rgb}, .4)`], [4.6 * k, 'rgba(255, 255, 255, .3)']]);
            }
            if (!hit && t >= HIT) {
                hit = true;
                S.move(me.el, [{ transform: 'none' }, { transform: 'translateY(6px) scale(1.01, .95)', offset: .2 }, { transform: 'translateY(4px)', offset: .8 }, { transform: 'none' }], { duration: STOP - HIT + 120, easing: 'ease-out' });
                for (let i = 0; i < 18; i++)
                    F.spark(X, Y, rnd(-260, 260), rnd(-240, -20), sp);
            }
            const run = out(part(t, HIT, STOP), 1.3) * .5, back = inn(part(t, STOP, SHUT + 60), 1.4) * .5, draw = part(t, SHUT, GULP), fade = 1 - draw;
            if (run > 0 && fade > 0)
                for (const s of [-1, 1]) {
                    const pt = (q) => { const [x, y] = round(me, s * q, 3 + Math.sin(q * 40 - t / 30) * 1.6); return [mix(x, me.x, inn(draw, 1.6)), mix(y, me.y, inn(draw, 1.6))]; }, path = () => { g.beginPath(); for (let i = 0; i <= 26; i++) {
                        const [x, y] = pt(mix(back * .55, run, i / 26));
                        g.lineTo(x, y);
                    } };
                    coat(g, path, [[13 * k * fade, `rgba(${rgb}, .3)`], [6.5 * k * fade + 1, `rgba(${rgb}, .9)`], [2.4 * k, 'rgba(255, 255, 255, .95)']]);
                    for (let i = times(2.4); i--;) {
                        const [x, y] = pt(rnd(back * .55, run));
                        F.puff(m, x, y, rnd(-20, 20), rnd(-26, 14), 5 * k, rnd(9, 14) * k * fade + 2, rnd(.14, .26), { add });
                    }
                    const [x, y] = pt(run);
                    F.light(g, x, y, 34 * k, .5 * fade, rgb);
                }
            const in1 = part(t, SHUT, GULP - 40) * (1 - part(t, GULP, 1080));
            if (in1 > 0) {
                g.save();
                clipTile(g, me);
                F.light(g, me.x, me.y, me.w * .62, .75 * in1, rgb);
                g.restore();
            }
            if (!gulp && t >= GULP - 60) {
                gulp = true;
                S.move(me.el, [{ transform: 'none' }, { transform: 'scale(1.06, 1.12)', offset: .28 }, { transform: 'scale(.98, .95)', offset: .6 }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
                shove(S, me, { push: 5, far: 90, list: rest(w) });
            }
        } };
});
export const jump = timed((w) => {
    const { S, F, me, view: v, k } = w, dir = me.x < v.x ? 1 : -1, FAR = Math.min(170 * k, Math.max(70, (dir > 0 ? v.l + v.w - me.l - me.w : me.l - v.l) - 8)) * dir, [UP, THERE, BACK, HOME] = LEAP, H = Math.min(120 * k, Math.max(48, me.t - v.t + 20)), L = Math.min(40 * k, me.h * .8);
    let n = 0;
    const dust = (x) => { for (let i = 0; i < 16; i++) {
        const s = i % 2 ? 1 : -1;
        F.puff('dust', x + s * me.w * rnd(.1, .4), me.t + me.h, s * rnd(40, 190), rnd(-46, 0), 5 * k, rnd(11, 19) * k, rnd(.25, .45), { a: .8 });
    } };
    return carry(w, HOME, {
        pose(t) { const p = leap(t), up = 10 * part(t, 0, 90) * (1 - p.z) * (1 - part(t, HOME - 70, HOME)); return { x: FAR * p.x, y: -H * p.y - up + p.z * 3, up: p.y * .75, r: p.way * dir * mix(-15, 15, p.q) * p.soft, sx: 1 + .1 * p.z - .05 * p.y, sy: 1 - .24 * p.z + .07 * p.y }; },
        under(g, t) {
            const p = leap(t), way = p.way * dir, grow = out(part(t, 0, 110));
            for (const s of [-1, 1]) {
                const hx = s * me.w * .34, hy = me.h * .2, fx = mix(s * 7, -way * L * mix(1.1, -.5, p.q), p.soft), fy = mix(me.h * .5 + 8, hy + L * mix(1.9, 1.1, p.q), p.soft);
                hopper(g, hx, hy, hx + fx, mix(hy, fy, grow), L * grow * (1 + .1 * p.y) + .1, s);
            }
        },
        step(t) { if (n === 0 && t >= UP) {
            n = 1;
            dust(me.x);
            shove(S, me, { push: 5, far: 90, list: rest(w) });
        } if (n === 1 && t >= THERE) {
            n = 2;
            dust(me.x + FAR);
            shove(S, { x: me.x + FAR, y: me.y + me.h * .4 }, { push: 9, far: 110, list: rest(w) });
        } if (n === 2 && t >= BACK) {
            n = 3;
            dust(me.x + FAR);
        } },
        land() { dust(me.x); shove(S, me, { push: 9, far: 110, list: rest(w) }); S.move(me.el, [{ transform: 'scale(1.05, .84)' }, { transform: 'scale(.99, 1.04)', offset: .55 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); },
    });
});
export const longstrider = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, tx = me.x < v.x ? v.l + v.w + 60 : v.l - 60, ty = me.y < v.y ? v.t + v.h * .92 : v.t + v.h * .1, L = Math.hypot(tx - me.x, ty - me.y), a0 = Math.atan2(ty - me.y, tx - me.x), N = 9, T0 = 90, GAP = 88;
    const steps = Array.from({ length: N }, (_, i) => { const q = ((i + 1) / N) ** 1.75, b = Math.sin(q * Math.PI) * L * .13, side = i % 2 ? 1 : -1, s = mix(20, 36, i / N) * k; return { at: T0 + i * GAP, x: mix(me.x, tx, q) - Math.sin(a0) * (b + side * s * .5), y: mix(me.y, ty, q) + Math.cos(a0) * (b + side * s * .5), a: a0 + Math.cos(q * Math.PI) * .4, s, on: false }; });
    return { ms: T0 + N * GAP + 320, begin() { ride(w, me.el, 0, T0 + N * GAP, (t) => ({ transform: `rotate(${(Math.sin(t / GAP * Math.PI) * 2.6 * (1 - t / (T0 + N * GAP))).toFixed(2)}deg) translateY(${(-Math.abs(Math.sin(t / GAP * Math.PI)) * 3).toFixed(1)}px)` }), 34); }, step(t) {
            for (const s of steps) {
                if (t < s.at)
                    continue;
                const z = part(t, s.at, s.at + 60), a = 1 - part(t, s.at + 230, s.at + 520);
                if (a <= 0)
                    continue;
                if (!s.on) {
                    s.on = true;
                    const p = w.list.find((q) => q.el !== me.el && s.x > q.l && s.x < q.l + q.w && s.y > q.t && s.y < q.t + q.h);
                    if (p)
                        tug(S, p.el, Math.cos(s.a) * 2, 5, 240, clamp((s.x - p.x) / p.w, -.5, .5) * 3);
                    for (let i = 0; i < 5; i++)
                        F.puff('dust', s.x, s.y, -Math.cos(s.a) * rnd(20, 90) + rnd(-20, 20), -Math.sin(s.a) * rnd(20, 90) + rnd(-20, 20), 3 * k, rnd(7, 12) * k, rnd(.2, .35), { a: .7 });
                }
                g.save();
                g.translate(s.x, s.y);
                g.rotate(s.a);
                g.scale(mix(1.25, 1, z) * Math.sqrt(a), mix(1.25, 1, z) * Math.sqrt(a));
                sole(g, s.s, .92);
                g.restore();
                if (t - s.at < 130)
                    F.light(lo, s.x, s.y, 34 * k, .3 * (1 - (t - s.at) / 130), '255, 222, 150');
            }
        } };
});
export const disguiseSelf = timed((w) => {
    const { S, F, me, k } = w, p = other(w, 150), ON = 380, LIFT = 560, SLAP = 800, OFF = 1010, END = 1250, sx = me.w / p.w, sy = me.h / p.h, dx = me.x - p.x, dy = me.y - p.y;
    let on = false, slap = false;
    let n;
    return { ms: END - 40, begin() {
            n = ghosts(w, p)[0];
            if (!n)
                return;
            n.style.transformOrigin = '50% 50%';
            n.style.filter = 'drop-shadow(0 2px 3px rgba(8, 6, 12, .45))';
            if (p.el !== me.el)
                S.move(p.el, [{ transform: 'none' }, { transform: 'scale(.97)', offset: .3 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
        }, step(t) {
            if (n && t < END) {
                const q = both(part(t, 60, ON)), up = Math.sin(q * Math.PI), X = dx * q, Y = dy * q - up * 24 * k;
                const gap = out(part(t, LIFT, LIFT + 110)) * (1 - inn(part(t, SLAP - 70, SLAP), 2)), wob = gap * Math.sin(t / 40) * 5, off = inn(part(t, OFF, END), 1.7), base = `translate(${X.toFixed(1)}px, ${Y.toFixed(1)}px) scale(${mix(1, sx, q).toFixed(3)}, ${mix(1, sy, q).toFixed(3)})`;
                n.style.transform = off > 0 ? `${base} perspective(300px) translateY(-50%) rotateX(${(off * 100).toFixed(1)}deg) translateY(50%)` : `${base} perspective(300px) translate(-50%, 0) rotateY(${(-gap * 56 + wob).toFixed(1)}deg) translate(50%, 0) rotate(${(up * 7).toFixed(1)}deg)`;
                n.style.visibility = off > .88 ? 'hidden' : '';
            }
            if (!on && t >= ON) {
                on = true;
                press(S, me.el, .4);
                shove(S, me, { push: 5, far: 80, list: rest(w, p) });
            }
            if (!slap && t >= SLAP) {
                slap = true;
                press(S, me.el, .5);
                for (let i = 0; i < 18; i++) {
                    const [x, y, nx, ny] = round(me, rnd(.05, .45), 1);
                    F.puff('dust', x, y, nx * rnd(30, 110), ny * rnd(30, 110), 4 * k, rnd(8, 14) * k, rnd(.2, .36), { a: .75 });
                }
            }
        } };
});
export const featherFall = timed((w) => {
    const { F, me, view: v, k } = w, H = Math.min(150 * k, Math.max(56, me.t - v.t - 6)), TOP = 210, SNAP = 360, HIT = 1230, A = Math.min(34 * k, me.w * .3);
    const drop = inn(part(SNAP, TOP, HIT * .62), 1.9), sway = (t) => { const q = part(t, SNAP, HIT); return Math.sin(q * Math.PI * 3.5) * (1 - q) ** .8; };
    let open = false;
    return carry(w, HIT, {
        shade: .8,
        pose(t) { const y = t < TOP ? out(part(t, 0, TOP), 2) : t < SNAP ? 1 - inn(part(t, TOP, HIT * .62), 1.9) : (1 - drop) * (1 - part(t, SNAP, HIT)) ** 1.15, s = sway(t), fall = t > TOP && t < SNAP ? part(t, TOP, SNAP) : 0; return { x: s * A, y: -H * y - Math.abs(s) * 7, up: y * .8, r: s * 13 + (t < SNAP ? 7 * Math.sin(part(t, 0, SNAP) * Math.PI * 2) : 0), sx: 1 - .07 * fall, sy: 1 + .1 * fall }; },
        under(g, t) { const q = out(part(t, SNAP - 40, SNAP + 130), 2.2) * (1 - part(t, HIT - 150, HIT)); if (q <= 0)
            return; g.save(); g.translate(0, me.h * .5 + 13 * k); plume(g, me.w * 1.42 * q, 25 * k * q, -16 * k * (1 + .35 * Math.abs(sway(t)))); g.restore(); },
        step(t, p) { if (!open && t >= SNAP) {
            open = true;
            for (let i = 0; i < 12; i++)
                F.puff('fog', me.x + p.x + rnd(-.5, .5) * me.w, me.t + me.h + p.y, rnd(-50, 50), rnd(20, 90), 4 * k, rnd(9, 16) * k, rnd(.25, .45), { a: .55 });
        } if (t > SNAP && often(.12))
            F.dot('s', me.x + p.x + rnd(-.6, .6) * me.w, me.t + me.h + p.y + 8, rnd(-26, 26), rnd(5, 30), { ramp: SILVER, r: rnd(1, 1.9), life: rnd(.4, .8), fall: 14, len: .05 }); },
    });
});
export const silveryBarbs = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 130), al = some(w, 6).filter((q) => q.el !== p.el).sort((a, b) => Math.hypot(b.x - p.x, b.y - p.y) - Math.hypot(a.x - p.x, a.y - p.y))[0] || me, R = 21 * k, side = p.x < v.x ? -1 : 1, X = p.x, Y = p.y - 2, ROLL = 320, BITE = 500, YANK = 640, TURN = 780, GIFT = 960, END = 1180, out0 = side > 0 ? v.l + v.w + R * 2 : v.l - R * 2;
    const barbs = [-.5, 0, .5].map((d, i) => ({ d, at: 340 + i * 36, a: Math.atan2(Y - me.y, X - me.x) + d }));
    let sat = false, yank = false, gift = false;
    return { ms: END - 60, step(t) {
            const q = out(part(t, 0, ROLL), 1.6), z = inn(part(t, TURN + 60, END), 1.5), turn = part(t, YANK, TURN), dx = Math.cos(barbs[1].a), dy = Math.sin(barbs[1].a), pull = Math.sin(part(t, BITE, YANK + 60) * Math.PI) * 10 * k;
            const x = mix(mix(out0, X, q), out0, z) - dx * pull, y = Y - Math.abs(Math.sin(q * 7)) * 13 * k * (1 - q) - dy * pull - Math.sin(turn * Math.PI) * 24 * k, luck = turn < .5 ? 1 : 0;
            if (!sat && t >= ROLL) {
                sat = true;
                tug(S, p.el, 0, 3.5, 220);
            }
            if (t < END) {
                for (const b of barbs) {
                    const f = inn(part(t, b.at, BITE - 20 + b.d * 20), 1.3), free = part(t, TURN - 40, TURN + 60);
                    if (f <= 0 || free >= 1)
                        continue;
                    const bx = x + Math.cos(b.a + Math.PI) * R * .8, by = y + Math.sin(b.a + Math.PI) * R * .8, hx = mix(mix(me.x, bx, f), me.x, free), hy = mix(mix(me.y, by, f) + Math.sin(f * Math.PI) * b.d * 60 * k, me.y, free), slack = Math.max(0, 1 - part(t, BITE, BITE + 60)) * b.d * 40 * k;
                    coat(g, () => { g.beginPath(); g.moveTo(me.x, me.y); g.quadraticCurveTo((me.x + hx) / 2, (me.y + hy) / 2 + slack, hx, hy); }, [[3 * k, 'rgba(18, 14, 24, .55)'], [1.3 * k, '#dfe7f3']]);
                    g.save();
                    g.translate(hx, hy);
                    g.rotate(f < 1 ? Math.atan2(by - me.y, bx - me.x) : b.a);
                    g.scale(1.6, 1.6);
                    g.beginPath();
                    g.moveTo(11 * k, 0);
                    g.lineTo(-3 * k, -4.4 * k);
                    g.lineTo(0, -1.2 * k);
                    g.lineTo(-9 * k, 0);
                    g.lineTo(0, 1.2 * k);
                    g.lineTo(-3 * k, 4.4 * k);
                    g.closePath();
                    g.fillStyle = '#f4f8ff';
                    g.fill();
                    g.strokeStyle = '#1d1a28';
                    g.lineWidth = 1.2;
                    g.stroke();
                    g.restore();
                }
                d20(g, x, y, R * (1 + .18 * Math.sin(turn * Math.PI)), (1 - q) * side * 9 + turn * -side * 3.14 * 2 + z * side * 7, luck ? '19' : '3', luck);
            }
            if (!yank && t >= YANK) {
                yank = true;
                tug(S, p.el, -dx * 7, -dy * 7, 280, -side * 2);
                tug(S, me.el, -dx * 4, -dy * 4, 220);
                for (let i = 0; i < 16; i++)
                    F.dot('s', x, y, -dx * rnd(20, 240) + rnd(-90, 90), -dy * rnd(20, 240) + rnd(-90, 90), { ramp: SILVER, r: rnd(.6, 1.4), life: rnd(.25, .5), fall: 160 });
            }
            const f = part(t, YANK + 40, GIFT);
            if (f > 0 && f < 1) {
                const e = both(f), gx = mix(X, al.x, e), gy = mix(Y, al.y, e) - Math.sin(e * Math.PI) * 44 * k;
                F.light(g, gx, gy, 32 * k, .8, '255, 214, 130');
                g.fillStyle = '#fff6d8';
                g.beginPath();
                g.arc(gx, gy, 4.6 * k, 0, TAU);
                g.fill();
                for (let i = times(1.6); i--;)
                    F.spark(gx, gy, rnd(-26, 26), rnd(-26, 26), 'gold', { life: rnd(.2, .42), fall: 30 });
            }
            if (!gift && t >= GIFT) {
                gift = true;
                S.move(al.el, [{ transform: 'none', filter: 'none' }, { transform: 'scale(1.06)', filter: 'brightness(1.6) sepia(.25)', offset: .25 }, { transform: 'none', filter: 'none' }], { duration: 340, easing: 'ease-out' });
                for (let i = 0; i < 14; i++) {
                    const [a, b, nx, ny] = round(al, Math.random(), 0);
                    F.spark(a, b, nx * rnd(20, 110), ny * rnd(20, 110), 'gold');
                }
            }
        } };
});
export const sleep = timed((w) => {
    const { S, F, me, k } = w, goal = some(w, 4).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)), ms = 1400;
    const all = goal.map((p, i) => ({ p, at: 60 + i * 90, fall: 330 + i * 105, side: i % 2 ? 1 : -1 }));
    return { ms, begin() {
            S.move(me.el, [{ transform: 'none' }, { transform: 'translateY(4px) scale(1.02, .9)', offset: .3 }, { transform: 'translateY(-6px) scale(.99, 1.06)', offset: .6 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
            for (const a of all)
                ride(w, a.p.el, a.fall, ms, (t) => {
                    const q = part(t, a.fall, ms), yawn = Math.sin(part(t, a.fall, a.fall + 170) * Math.PI), deep = both(part(t, a.fall + 120, a.fall + 380)) * (1 - inn(part(q, .88, 1), 2)), br = Math.sin((t - a.fall) / 120);
                    return { transform: `translateY(${(deep * 6).toFixed(1)}px) rotate(${(deep * a.side * 3.6).toFixed(2)}deg) scale(${(1 + .03 * yawn + deep * br * .008).toFixed(4)}, ${(1 + .11 * yawn - deep * .06 + deep * br * .035).toFixed(4)})`, filter: `brightness(${(1 - .42 * deep).toFixed(3)}) saturate(${(1 - .5 * deep).toFixed(3)})` };
                }, 46);
        }, step(t) {
            for (const a of all) {
                const { p } = a;
                if (t > a.at && t < a.fall + 60)
                    for (let i = times(3.2); i--;) {
                        const T = (a.fall - a.at) / 1000 * 1.15, G = 900, tx = p.x + rnd(-.42, .42) * p.w;
                        F.dot('d', me.x + rnd(-10, 10), me.t + 4, (tx - me.x) / T, (p.t - me.t) / T - G * T / 2, { c: GRIT, r: rnd(.8, 1.9), life: T, fall: G, drag: 0 });
                    }
                if (t > a.fall && t < ms - 260 && often(.5)) {
                    const x = p.x + rnd(-.46, .46) * p.w;
                    F.dot('d', x, p.t + rnd(0, 5) + 5, rnd(-5, 5), rnd(4, 16), { c: GRIT, r: rnd(.7, 1.5), life: rnd(.5, .95), fall: 36, drag: .6 });
                }
            }
        } };
});
const PAINT = [['#ff5a4e', '255, 84, 72'], ['#ffd23e', '255, 212, 70'], ['#4f9bff', '80, 156, 255'], ['#58d977', '92, 222, 124'], ['#d968ff', '216, 110, 255']];
export const colorSpray = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, near = w.list.filter((p) => p.el !== me.el && card(p)), cx = near.length ? near.reduce((s, p) => s + p.x, 0) / near.length : v.x, cy = near.length ? near.reduce((s, p) => s + p.y, 0) / near.length : v.y, A = Math.atan2(cy - me.y, cx - me.x + .01), HALF = .56, R = Math.min(Math.hypot(v.w, v.h) * .62, 460 * k), GO = 130, FLY = 330;
    const hit = near.map((p) => ({ p, d: Math.hypot(p.x - me.x, p.y - me.y), a: Math.atan2(Math.sin(Math.atan2(p.y - me.y, p.x - me.x) - A), Math.cos(Math.atan2(p.y - me.y, p.x - me.x) - A)) })).filter((x) => Math.abs(x.a) < HALF + .12 && x.d < R);
    const rag = Array.from({ length: 60 }, () => rnd(-1, 1));
    return { ms: 1120, begin() {
            S.move(me.el, [{ transform: 'none' }, { transform: `translate(${(-Math.cos(A) * 7).toFixed(1)}px, ${(-Math.sin(A) * 7).toFixed(1)}px) scale(.95)`, offset: .5 }, { transform: `translate(${(Math.cos(A) * 4).toFixed(1)}px, ${(Math.sin(A) * 4).toFixed(1)}px)`, offset: .62 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
            for (const { p, d } of hit) {
                const at = GO + d / R * FLY * .8;
                S.move(p.el, [{ filter: 'none' }, { filter: 'brightness(3.2) saturate(1.8)', offset: .06 }, { filter: 'brightness(.42) saturate(.2)', offset: .3 }, { filter: 'brightness(.42) saturate(.2)', offset: .5 }, { filter: 'brightness(.86) saturate(.6)', offset: .58 }, { filter: 'brightness(.42) saturate(.2)', offset: .66 }, { filter: 'brightness(.42) saturate(.2)', offset: .8 }, { filter: 'none' }], { delay: at, duration: 1160 - at, easing: 'ease-out' });
                tug(S, p.el, Math.cos(A) * 7, Math.sin(A) * 7, 300);
            }
        }, step(t) {
            const r1 = R * out(part(t, GO, GO + FLY), 1.7), r0 = R * inn(part(t, GO + 130, GO + FLY + 170), 1.5);
            if (t < GO || r0 >= R * .98)
                return;
            g.save();
            g.globalCompositeOperation = 'lighter';
            PAINT.forEach(([, rgb], i) => {
                const a0 = A - HALF + i * HALF * .4 + .012, a1 = a0 + HALF * .4 - .024, e = (j) => 1 - .13 * Math.abs(rag[(i * 11 + j) % 60]), M = 7, l = g.createRadialGradient(me.x, me.y, r0, me.x, me.y, Math.max(r0 + 1, r1));
                l.addColorStop(0, `rgba(${rgb}, 0)`);
                l.addColorStop(.45, `rgba(${rgb}, .5)`);
                l.addColorStop(1, `rgba(${rgb}, .92)`);
                g.beginPath();
                for (let j = 0; j <= M; j++) {
                    const a = mix(a0, a1, j / M);
                    g.lineTo(me.x + Math.cos(a) * r1 * e(j), me.y + Math.sin(a) * r1 * e(j));
                }
                for (let j = M; j >= 0; j--) {
                    const a = mix(a0, a1, j / M), r = Math.min(r1, r0 * (2 - e(j + 3)));
                    g.lineTo(me.x + Math.cos(a) * r, me.y + Math.sin(a) * r);
                }
                g.closePath();
                g.fillStyle = l;
                g.fill();
            });
            g.restore();
            if (t < GO + FLY)
                for (let i = times(7); i--;) {
                    const j = (Math.random() * 5) | 0, a = A - HALF + (j + Math.random()) * HALF * .4, s = R * rnd(1.6, 2.7);
                    F.dot('d', me.x + Math.cos(a) * r1 * .8, me.y + Math.sin(a) * r1 * .8, Math.cos(a) * s * .5, Math.sin(a) * s * .5, { c: ['#ffffff', PAINT[j][0]], r: rnd(1, 3) * k, life: rnd(.25, .55), drag: 3 });
                }
        } };
});
function vein(p, q) {
    const [x, y] = round(p, q, -1), a = Math.atan2(p.y - y, (p.x - x) * .5) + rnd(-.3, .3), L = Math.min(p.w * .34, p.h * 1.1), one = (X, Y, b, l, n) => { const s = [[X, Y]]; for (let i = 0; i < n; i++) {
        b += rnd(-.55, .55);
        X += Math.cos(b) * l / n;
        Y += Math.sin(b) * l / n;
        s.push([X, Y]);
    } return s; };
    const main = one(x, y, a, L, 6), [fx, fy] = main[3];
    return [main, one(fx, fy, a + .8, L * .4, 3), one(main[2][0], main[2][1], a - .8, L * .35, 3)];
}
export const falseLife = timed((w) => {
    const { S, F, hi: g, me, k } = w, IN = 330, KICK = [430, 700], veins = [.06, .19, .3, .44, .57, .69, .82, .94].map((q) => vein(me, q));
    let n = 0;
    return { ms: 1120, begin() {
            ride(w, me.el, 60, KICK[0], (t) => { const q = part(t, 60, IN); return { transform: `scale(${(1 + .07 * q).toFixed(3)}, ${(1 + .1 * q).toFixed(3)}) skewX(${(Math.sin(t / 34) * 1.7 * q).toFixed(2)}deg)` }; }, 18);
            KICK.forEach((at, i) => S.move(me.el, [{ transform: 'none' }, { transform: `translateY(${-9 - i * 5}px) rotate(${i ? 3.5 : -2.5}deg) scale(1.04, 1.1)`, offset: .2 }, { transform: 'translateY(3px) scale(1.02, .92)', offset: .5 }, { transform: 'none' }], { delay: at, duration: 230 + i * 40, easing: 'ease-out' }));
        }, step(t) {
            if (t < IN)
                for (let i = times(3); i--;) {
                    const [x, y, nx, ny] = round(me, Math.random(), rnd(34, 74) * k);
                    F.puff('necro', x, y, -nx * 50 + ny * 60, -ny * 50 - nx * 60, 7 * k, rnd(10, 17) * k, .42, { a: .95, drag: 2, to: { x: me.x + clamp(x - me.x, -me.w * .4, me.w * .4), y: me.y, k: 70 } });
                }
            const beat = KICK.reduce((s, at) => s + (t > at ? Math.exp(-(t - at) / 130) : 0), 0), on = out(part(t, 210, 560), 1.4), al = (1 - inn(part(t, 860, 1110), 1.3)) * Math.min(1, .62 + beat * .5);
            if (on > 0 && al > 0) {
                g.save();
                clipTile(g, me);
                g.lineCap = g.lineJoin = 'round';
                F.light(g, me.x, me.y, me.w * .55, .42 * beat, '178, 232, 150');
                for (const v of veins)
                    v.forEach((s, j) => { const len = (s.length - 1) * clamp((on - j * .3) / (1 - j * .3)); if (len <= 0)
                        return; const path = () => { g.beginPath(); g.moveTo(s[0][0], s[0][1]); for (let i = 1; i < s.length; i++) {
                        const f = clamp(len - i + 1);
                        if (f <= 0)
                            break;
                        g.lineTo(mix(s[i - 1][0], s[i][0], f), mix(s[i - 1][1], s[i][1], f));
                    } }; for (const [lw, c] of ([[j ? 3 : 4.8, `rgba(38, 26, 52, ${.75 * al})`], [j ? 1.3 : 2.2, `rgba(176, 226, 150, ${al})`]])) {
                        path();
                        g.strokeStyle = c;
                        g.lineWidth = lw * k;
                        g.stroke();
                    } });
                g.restore();
            }
            if (n < 2 && t >= KICK[n]) {
                n++;
                shove(S, me, { push: 4 + n * 3, far: 100, list: rest(w) });
                for (let i = 0; i < 9 * n; i++) {
                    const [x, y, nx, ny] = round(me, Math.random(), 0), s = rnd(40, 150);
                    F.puff('necro', x, y, nx * s, ny * s, 4 * k, rnd(9, 16) * k, rnd(.25, .5), { a: .8 });
                    F.dot('s', x, y, nx * s * 1.4, ny * s * 1.4, { ramp: PALE, r: rnd(.6, 1.3), life: rnd(.25, .5), fall: 80 });
                }
            }
        } };
});
const fangs = (w) => { const n = Math.round(clamp(w.me.w / 8.5, 18, 34)); return Array.from({ length: n }, (_, i) => { const q = (i + .5) / n, [x, y, nx, ny] = round(w.me, q + rnd(-.008, .008), -2); return { x, y, a: Math.atan2(ny, nx) + rnd(-.32, .32), L: rnd(11, 21) * (i % 2 ? 1 : .7) * w.k, b: rnd(3.6, 5.6) * w.k, q: Math.abs(((q + .5) % 1) - .5) * 2, on: false }; }); };
const fang = (g, f, z) => { if (z <= .02)
    return; g.save(); g.translate(f.x, f.y); g.rotate(f.a); icicle(g, f.L * z, f.b * Math.min(1, .5 + z * .5)); g.restore(); };
const rime = (w, p, a, d) => { const g = w.hi; if (a <= 0)
    return; g.save(); clipTile(g, p); for (const [lw, o] of [[d * 2.2, .06], [d * 1.7, .07], [d * 1.3, .08], [d * .9, .1], [d * .55, .14], [d * .22, .5]]) {
    g.strokeStyle = `rgba(214, 236, 255, ${o * a})`;
    g.lineWidth = lw;
    g.beginPath();
    g.roundRect(p.l, p.t, p.w, p.h, 9);
    g.stroke();
} g.restore(); };
export const armorOfAgathys = timed((w) => {
    const { S, F, hi: g, me, k } = w, all = fangs(w), GROW = 520, LOCK = 620, MELT = 900, END = 1180;
    let lock = false;
    return { ms: END - 60, begin() { ride(w, me.el, 40, LOCK, (t) => ({ transform: `translate(${(Math.sin(t / 13) * 1.1 * part(t, 40, GROW)).toFixed(2)}px, 0)` }), 40); }, step(t) {
            rime(w, me, part(t, 60, GROW) * (1 - part(t, MELT, END)), mix(4, 15, part(t, 60, LOCK)) * k);
            for (const f of all) {
                const at = 50 + (1 - f.q) * (GROW - 130), up = out(part(t, at, at + 120), 3), z = up * (1 + .14 * Math.sin(part(t, LOCK, LOCK + 130) * Math.PI)) * (1 - inn(part(t, MELT + f.q * 70, END), 1.6));
                fang(g, f, z);
                if (!f.on && t >= at) {
                    f.on = true;
                    for (let i = 0; i < 2; i++)
                        F.shard(f.x, f.y, Math.cos(f.a) * rnd(20, 120), Math.sin(f.a) * rnd(20, 120), rnd(1.2, 2.6) * k, FROST, { life: rnd(.25, .45), vz: rnd(80, 220) });
                    if (often(.6))
                        F.puff('cold', f.x, f.y, Math.cos(f.a) * 30, Math.sin(f.a) * 30, 5 * k, 13 * k, .4, { a: .7 });
                }
                if (t > MELT && t < END - 60 && often(.05))
                    F.dot('d', f.x + Math.cos(f.a) * f.L * z, f.y + Math.sin(f.a) * f.L * z, rnd(-8, 8), 10, { c: WET, r: rnd(.9, 1.7) * k, fall: 460, life: rnd(.25, .4) });
            }
            if (!lock && t >= LOCK) {
                lock = true;
                S.move(me.el, [{ transform: 'none' }, { transform: 'scale(.95, .92)', offset: .25 }, { transform: 'scale(1.015)', offset: .6 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
                shove(S, me, { push: 9, far: 110, list: rest(w) });
                for (let i = 0; i < 16; i++) {
                    const [x, y, nx, ny] = round(me, Math.random(), 8);
                    F.puff('cold', x, y, nx * rnd(20, 90), ny * rnd(20, 90), 6 * k, rnd(14, 24) * k, rnd(.35, .6), { a: .7 });
                }
            }
        } };
});
export const agathysBurn = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 110), all = fangs(w), HIT = 150, a0 = Math.atan2(p.y - me.y, p.x - me.x), D = Math.max(20, Math.hypot(p.x - me.x, p.y - me.y) - Math.min(p.w, p.h) * .5), COLD = 300;
    const shot = all.map((f) => ({ ...f, turn: Math.cos(Math.atan2(f.y - me.y, f.x - me.x) - a0), to: rnd(-.36, .36) })).sort((a, b) => b.turn - a.turn).slice(0, 9);
    let hit = false, cold = false;
    return { ms: 860, step(t) {
            const melt = inn(part(t, 480, 860), 1.5);
            rime(w, me, part(t, 0, 90) * (1 - melt), 12 * k);
            for (const f of all)
                if (t < HIT || !shot.some((s) => s.x === f.x && s.y === f.y))
                    fang(g, f, out(part(t, 0, 110), 2) * (1 - melt));
            if (!hit && t >= HIT) {
                hit = true;
                const x = -Math.cos(a0) * 8, y = -Math.sin(a0) * 8;
                tug(S, me.el, x, y, 300, 1.5);
                for (let i = 0; i < 26; i++) {
                    const a = a0 + rnd(-.9, .9), s = rnd(120, 460);
                    F.shard(me.x + Math.cos(a) * me.w * .4, me.y + Math.sin(a) * me.h * .45, Math.cos(a) * s, Math.sin(a) * s, rnd(2, 5) * k, FROST);
                }
            }
            if (t >= HIT && t < COLD + 30)
                for (const [i, f] of shot.entries()) {
                    const q = part(t, HIT, COLD + (i % 3) * 14);
                    if (q >= 1)
                        continue;
                    const X = p.x + f.to * p.w, Y = p.y + f.to * p.h * (i % 2 ? .9 : -.9);
                    g.save();
                    g.translate(mix(f.x, X, q), mix(f.y, Y, q));
                    g.rotate(Math.atan2(Y - f.y, X - f.x));
                    icicle(g, f.L * 1.35, f.b * 1.1);
                    g.restore();
                }
            if (!cold && t >= COLD) {
                cold = true;
                if (p.el !== me.el) {
                    tug(S, p.el, Math.cos(a0) * 9, Math.sin(a0) * 9, 340, 2);
                    S.move(p.el, [{ filter: 'none' }, { filter: 'brightness(1.35) saturate(.45) hue-rotate(12deg)', offset: .2 }, { filter: 'brightness(1.15) saturate(.6)', offset: .6 }, { filter: 'none' }], { duration: 560 });
                }
                for (let i = 0; i < 18; i++) {
                    const x = p.x + rnd(-.4, .4) * p.w, y = p.y + rnd(-.4, .4) * p.h;
                    F.shard(x, y, rnd(-190, 190), rnd(-150, 90), rnd(1.4, 3.8) * k, FROST);
                    if (i % 2)
                        F.puff('cold', x, y, rnd(-50, 50), rnd(-50, 20), 7 * k, rnd(16, 28) * k, rnd(.35, .6), { a: .75 });
                }
                if (D < 0)
                    return;
            }
            if (t > COLD)
                rime(w, p, 1 - part(t, 520, 860), 13 * k);
        } };
});
export const unseenServant = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 115), L = 78 * k, side = me.x < p.x ? 1 : -1, COME = 260, SWEEP = 850, TAP = 980, HOME = 1230, y0 = p.t + p.h, ax = p.x - side * p.w * .32, bx = p.x + side * p.w * .34, N = 3;
    const at = (t) => {
        if (t < COME) {
            const q = both(part(t, 0, COME));
            return [mix(me.x, ax, q), mix(me.y, y0, q) - Math.sin(q * Math.PI) * 34 * k, -side * .5 * q, 0];
        }
        if (t < SWEEP) {
            const z = (t - COME) / (SWEEP - COME) * N, f = z % 1, go = Math.sin(f * Math.PI * 2 - Math.PI / 2) * .5 + .5, X = mix(ax, bx, clamp((Math.floor(z) + go) / N));
            return [X, y0 - Math.max(0, Math.sin(f * Math.PI * 2 + Math.PI)) * 9 * k, side * mix(-.42, .3, go), -side * (go - .5) * 13 * k];
        }
        if (t < TAP + 60) {
            const q = both(part(t, SWEEP, TAP));
            return [mix(bx, p.l + (side > 0 ? p.w + 16 * k : -16 * k), q), mix(y0, y0 + 14 * k, q), side * mix(.3, -.5, q), 0];
        }
        const q = both(part(t, TAP + 60, HOME));
        return [mix(p.l + (side > 0 ? p.w + 16 * k : -16 * k), me.x, q), mix(y0 + 14 * k, me.y, q) - Math.sin(q * Math.PI) * 40 * k, side * -.5 * (1 - q), 0];
    };
    return { ms: HOME - 60, begin() {
            press(S, me.el, .4);
            if (p.el !== me.el)
                S.move(p.el, [{ transform: 'none' }, { transform: `rotate(${side * 5.5}deg)`, offset: .06 }, { transform: `rotate(${side * 3.6}deg)`, offset: .12 }, { transform: `rotate(${side * 4}deg)`, offset: (TAP - COME) / 1000 }, { transform: `rotate(${-side * 1.4}deg)`, offset: (TAP - COME) / 1000 + .08 }, { transform: 'none' }], { delay: COME, duration: 1000 });
        }, step(t) {
            if (t >= HOME)
                return;
            const [x, y, a, lean] = at(t), z = Math.min(1, .3 + part(t, 0, 120)) * (1 - .7 * part(t, HOME - 110, HOME)), h = L * .34;
            g.save();
            g.translate(x, y);
            g.rotate(a);
            g.scale(z, z);
            g.translate(0, -h * .15);
            broom(g, L, lean);
            g.restore();
            if (t > COME && t < SWEEP && often(.85))
                F.puff('dust', x + rnd(-10, 10) * k, y + h * .7, side * rnd(20, 130), rnd(-46, -4), 4 * k, rnd(9, 17) * k, rnd(.28, .5), { a: .85 });
        } };
});
export const goodberry = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, N = 10, up = me.t - v.t > 30 * k, y0 = up ? me.t - 3 * k : me.t + me.h + 9 * k, R = Math.min(8.4 * k, me.w / 21), SINK = 1060, END = 1210;
    const all = Array.from({ length: N }, (_, i) => { const u = i < 4 ? [i - 1.5, 1] : i < 7 ? [i - 5, 0] : i < 9 ? [i - 7.5, -1] : [0, -2]; return { x: me.l + me.w * (i + .7) / (N + .4), on: 30 + ((i * 7) % N) * 34, off: 640 + ((i * 3) % N) * 24, hx: me.x + u[0] * R * 1.95, hy: me.y + me.h * .3 + (u[1] - 1) * R * 1.65, r: R * rnd(.9, 1.1), s: rnd(0, 6), down: false }; });
    let sunk = false;
    return { ms: END - 60, begin() { ride(w, me.el, 60, 640, (t) => ({ transform: `translateY(${(Math.sin(t / 46) * .9).toFixed(2)}px) rotate(${(Math.sin(t / 71) * .5).toFixed(2)}deg)` }), 30); }, step(t) {
            if (t >= END)
                return;
            const sink = inn(part(t, SINK, END), 1.7);
            const st = out(part(t, 0, 340), 1.5) * (1 - inn(part(t, 700, 880), 1.4));
            if (st > .01)
                coat(g, () => { g.beginPath(); for (let i = 0; i <= 22; i++) {
                    const q = i / 22 * st;
                    g.lineTo(me.l + me.w * (.02 + .96 * q), y0 + Math.sin(q * 15) * 1.8 * k + (up ? 2 : -8) * k);
                } }, [[4 * k, '#22301a'], [2.2 * k, '#6f9a45']]);
            for (const b of all) {
                const grow = out(part(t, b.on, b.on + 190), 2), ripe = both(part(t, b.on + 130, b.on + 340)), f = part(t, b.off, b.off + 230), z = inn(f, 1.25);
                if (grow <= 0)
                    continue;
                const x = mix(b.x, b.hx, f), y = mix(y0, b.hy, z) - Math.sin(f * Math.PI) * 16 * k, r = b.r * grow * mix(.62, 1, ripe) * (1 - .9 * sink);
                berry(g, mix(x, me.x, sink), mix(y, me.y, sink), r, ripe);
                if (!b.down && f >= 1) {
                    b.down = true;
                    tug(S, me.el, 0, 1.5, 120);
                }
            }
            if (!sunk && t >= END - 60) {
                sunk = true;
                press(S, me.el, .5);
                for (let i = 0; i < 12; i++)
                    F.spark(me.x + rnd(-24, 24) * k, me.y, rnd(-110, 110), rnd(-130, -10), 'leaf');
            }
        } };
});
export const eatBerry = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, up = me.t - v.t > 46 * k ? 1 : -1, X = me.x, Y = (up > 0 ? me.t : me.t + me.h) - up * 22 * k, R = 15 * k, BITE = 330, GONE = 520;
    let n = 0;
    return { ms: 760, begin() { press(S, me.el, .4); }, step(t) {
            const q = out(part(t, 0, 200), 1.8), x = X, y = mix(me.y, Y, q) - up * Math.sin(q * Math.PI) * 12 * k, b = part(t, BITE - 20, BITE + 20);
            if (t < GONE)
                berry(g, x + (b ? Math.sin(t / 15) * (1 - part(t, BITE, BITE + 90)) * 2 : 0), y, R * mix(.4, 1, q) * (1 - inn(part(t, GONE - 40, GONE), 2)), 1, b);
            if (n < 2 && t >= [BITE, GONE][n]) {
                n++;
                for (let i = 0; i < 12; i++)
                    F.dot('d', x + R * .4, y, rnd(-170, 190), rnd(-230, 10), { c: JUICE, r: rnd(1, 2.8) * k, fall: 720, life: rnd(.3, .55) });
            }
            if (n === 2) {
                n = 3;
                S.move(me.el, [{ transform: 'none', filter: 'none' }, { transform: 'scale(1.04, 1.08)', filter: 'brightness(1.45) sepia(.25)', offset: .3 }, { transform: 'none', filter: 'none' }], { duration: 380, easing: 'ease-out' });
                for (let i = 0; i < 14; i++) {
                    const [a, c, nx, ny] = round(me, Math.random(), 0);
                    F.spark(a, c, nx * 30, ny * 30 - rnd(20, 90), 'heal', { fall: -30 });
                }
            }
        } };
});
export const water = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, RAIN = 520, BRIM = 600, SINK = 760, DRY = 1090, b = me.t + me.h;
    const spin = (t) => inn(part(t, SINK, DRY), 1.4);
    let over = false, last = false;
    return { ms: DRY + 100, begin() { ride(w, me.el, 120, BRIM + 100, (t) => ({ transform: `translateY(${(3.4 * part(t, 120, BRIM)).toFixed(1)}px) rotate(${(Math.sin(t / 85) * 1.1 * part(t, 160, 400)).toFixed(2)}deg)` }), 24); }, step(t) {
            if (t < RAIN)
                for (let i = times(3.4); i--;) {
                    const x = me.l + rnd(.05, .95) * me.w, y = Math.max(v.t - 10, me.t - 190 * k), T = .3, V = (me.t + 8 - y) / T;
                    F.dot('s', x, y, 0, V, { ramp: [[.7, '#d6f3ff'], [1, '#6fb4d4']], r: rnd(.8, 1.5), life: T, drag: 0, fall: 0, len: .024 });
                    if (t > 260)
                        F.dot('d', x, mix(b, me.t, part(t, 200, BRIM)) - 2, rnd(-50, 50), rnd(-90, -20), { c: WET, r: rnd(.8, 1.7) * k, fall: 620, life: .22 });
                }
            const s = spin(t), lvl = out(part(t, 230, BRIM), 1.2) * (1 - s);
            if (lvl <= .004) {
                if (!last && t >= DRY - 20) {
                    last = true;
                    press(S, me.el, .4);
                    for (let i = 0; i < 9; i++)
                        F.puff('fog', me.x + rnd(-5, 5), me.y, rnd(-22, 22), rnd(-110, -40), 4 * k, rnd(11, 19) * k, rnd(.35, .6), { a: .6 });
                }
                return;
            }
            const top = b - (me.h + 3) * Math.min(1, lvl * 1.05 + s * .2), amp = 4.2 * k * (1 - .4 * lvl), wave = (x) => Math.sin(x / 19 + t / 62) * amp + Math.sin(x / 9 - t / 47) * amp * .35, N = 26, dip = s * me.h * .9, sh = me.w * .5 * (1 - .82 * s);
            g.save();
            clipTile(g, me);
            const body = () => { g.beginPath(); g.moveTo(me.x - sh, b + 4); for (let i = 0; i <= N; i++) {
                const u = i / N * 2 - 1, x = me.x + u * sh;
                g.lineTo(x, top + wave(x) * (1 - s) + dip * Math.exp(-u * u * 9));
            } g.lineTo(me.x + sh, b + 4); g.closePath(); };
            const l = g.createLinearGradient(0, me.t, 0, b);
            l.addColorStop(0, 'rgba(126, 210, 240, .8)');
            l.addColorStop(1, 'rgba(24, 92, 150, .92)');
            body();
            g.fillStyle = l;
            g.fill();
            g.strokeStyle = 'rgba(232, 251, 255, .95)';
            g.lineWidth = 2 * k;
            g.beginPath();
            for (let i = 0; i <= N; i++) {
                const u = i / N * 2 - 1, x = me.x + u * sh;
                g.lineTo(x, top + wave(x) * (1 - s) + dip * Math.exp(-u * u * 9));
            }
            g.stroke();
            if (s > 0) {
                g.lineCap = 'round';
                for (let i = 0; i < 4; i++) {
                    const r = sh * (.9 - i * .2), a = t / 70 + i;
                    g.strokeStyle = `rgba(226, 250, 255, ${.7 - i * .1})`;
                    g.lineWidth = (2.4 - i * .4) * k;
                    g.beginPath();
                    g.ellipse(me.x, mix(me.y, b, .1 + i * .13), Math.max(1, r), Math.max(1, r * .24), 0, a, a + 3.6);
                    g.stroke();
                }
            }
            g.restore();
            if (!over && t >= BRIM - 40) {
                over = true;
                for (let i = 0; i < 34; i++) {
                    const d = i % 2 ? 1 : -1;
                    F.dot('d', me.x + d * me.w * rnd(.2, .5), me.t + 2, d * rnd(20, 170), rnd(-150, -10), { c: WET, r: rnd(1.1, 3.2) * k, fall: 680, life: rnd(.35, .6) });
                }
                shove(S, me, { push: 4, far: 80, list: rest(w) });
            }
        } };
});
export const witchBolt = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 150), HIT = 110, ms = 860, a = Math.atan2(p.y - me.y, p.x - me.x), edge = (q, s) => { const c = Math.cos(a) * s, d = Math.sin(a) * s, z = Math.min(q.w / 2 / Math.max(.01, Math.abs(c)), q.h / 2 / Math.max(.01, Math.abs(d))); return [q.x + c * z, q.y + d * z]; }, [x0, y0] = edge(me, 1), [x1, y1] = edge(p, -1);
    let set = [];
    let next = 0, hit = false;
    return { ms, begin() { tug(S, me.el, -Math.cos(a) * 6, -Math.sin(a) * 6, 240); if (p.el !== me.el)
            S.move(p.el, Array.from({ length: 33 }, (_, i) => ({ transform: i === 32 || i < 2 ? 'none' : `translate(${(rnd(-2.4, 2.4) - Math.cos(a) * 3).toFixed(1)}px, ${(rnd(-2, 2) - Math.sin(a) * 3).toFixed(1)}px) rotate(${rnd(-.8, .8).toFixed(2)}deg)`, filter: i === 32 || i < 2 ? 'none' : i % 4 === 0 ? 'brightness(1.7) hue-rotate(14deg)' : 'brightness(1.1)' })), { delay: HIT - 40, duration: ms - 40, easing: 'steps(33)' }); }, step(t, o) {
            const [bx, by, q1] = w.pull(x1, y1, o), [ax, ay, q0] = w.pull(x0, y0, o - 90);
            if (q0 >= 1 && q1 >= 1)
                return;
            const f = part(t, 0, HIT), X = mix(x0, bx, f), Y = mix(y0, by, f), L = Math.hypot(X - ax, Y - ay), z = 1 - .6 * q0;
            if (t >= next && L > 3) {
                next = t + rnd(34, 58);
                const main = (jag(0, 0, 1, 0, .13, L > 150 ? 6 : 5));
                set = [{ pts: main, lw: 2.1 }, { pts: (jag(0, 0, 1, 0, .2, 5)), lw: .9 }];
            }
            for (const s of set)
                volt(g, s.pts.map(([u, v]) => { const dx = X - ax, dy = Y - ay, amp = Math.min(1, 150 / Math.max(1, L)); return [ax + dx * u - dy * v * amp, ay + dy * u + dx * v * amp]; }), s.lw * k * z, 1);
            if (!hit && f >= 1) {
                hit = true;
                for (let i = 0; i < 22; i++)
                    F.spark(x1, y1, rnd(-320, 320), rnd(-320, 220), 'elec');
                shove(S, p, { push: 6, far: 90, list: rest(w, p) });
            }
            if (f >= 1 && o < 0) {
                for (let i = times(1.1); i--;) {
                    const [x, y] = round(p, Math.random(), 1);
                    F.spark(x, y, rnd(-150, 150), rnd(-190, 60), 'elec', { life: rnd(.12, .3) });
                }
                F.light(g, x1, y1, 54 * k, .5, '130, 180, 255');
                F.light(g, x0, y0, 34 * k, .4, '130, 180, 255');
            }
        } };
});
export const causticBrew = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 125), a = Math.atan2(p.y - me.y, p.x - me.x), c = Math.cos(a), s = Math.sin(a), LEN = Math.min(Math.hypot(v.w, v.h) * .55, 380 * k), GO = 120, FLY = 300, ms = 1000;
    const wet = w.list.filter((q) => q.el !== me.el && card(q)).map((q) => ({ p: q, d: (q.x - me.x) * c + (q.y - me.y) * s, off: Math.abs(-(q.x - me.x) * s + (q.y - me.y) * c) })).filter((x) => x.d > 0 && x.d < LEN && x.off < Math.abs(s) * x.p.w * .5 + Math.abs(c) * x.p.h * .5 + 6 * k).map((x) => ({ ...x, at: GO + x.d / LEN * FLY, hit: false, drip: Array(Math.max(4, Math.round(x.p.w / (22 * k)))).fill(0).map((_, i, l) => ({ x: x.p.l + x.p.w * (i + .5 + rnd(-.28, .28)) / l.length, L: rnd(.35, .95) * x.p.h, b: rnd(3, 5.6) * k, late: rnd(0, 160) })) }));
    const dots = [];
    let got = false;
    return { ms, begin() { S.move(me.el, [{ transform: 'none' }, { transform: `rotate(${-Math.sign(c || 1) * 5}deg) translate(${(-c * 6).toFixed(1)}px, ${(-s * 6).toFixed(1)}px)`, offset: .3 }, { transform: `rotate(${Math.sign(c || 1) * 6}deg) translate(${(c * 5).toFixed(1)}px, ${(s * 5).toFixed(1)}px)`, offset: .55 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); }, step(t, o) {
            const h = out(part(t, GO, GO + FLY), 1.25), q = inn(part(t, GO + 130, GO + FLY + 90), 1.3);
            if (h > 0 && q < 1) {
                const N = 16, side = [];
                for (let i = 0; i <= N; i++) {
                    const u = mix(q, h, i / N), d = u * LEN, b = (5 + 9 * (i / N) ** 1.5) * k * (1 + .28 * Math.sin(i * 1.9 + t / 50)) * (i === 0 || i === N ? .45 : 1), lift = Math.sin(u * Math.PI) * -14 * k;
                    side.push([me.x + c * d, me.y + s * d + lift, b]);
                }
                const blob = (z) => { g.beginPath(); side.forEach(([x, y, b]) => g.lineTo(x - s * b * z, y + c * b * z)); side.slice().reverse().forEach(([x, y, b]) => g.lineTo(x + s * b * z, y - c * b * z)); g.closePath(); };
                g.lineJoin = 'round';
                blob(1);
                g.strokeStyle = '#2c3d10';
                g.lineWidth = 3 * k;
                g.stroke();
                g.fillStyle = '#7fae24';
                g.fill();
                blob(.62);
                g.fillStyle = '#b9e23c';
                g.fill();
                blob(.22);
                g.fillStyle = '#f2ffb4';
                g.fill();
                for (let i = times(2.2); i--;) {
                    const u = rnd(q, h) * LEN;
                    F.dot('d', me.x + c * u, me.y + s * u, c * 120 + rnd(-90, 90), s * 120 + rnd(-110, 60), { c: GOO, r: rnd(1.2, 3.4) * k, fall: 560, life: rnd(.25, .5) });
                }
            }
            for (const x of wet) {
                if (t < x.at)
                    continue;
                if (!x.hit) {
                    x.hit = true;
                    tug(S, x.p.el, c * 8, s * 8 + 2, 320, 1.5);
                    for (let i = 0; i < 12; i++)
                        F.dot('d', x.p.x + rnd(-.4, .4) * x.p.w, x.p.t + rnd(0, 10), rnd(-150, 150), rnd(-190, -20), { c: GOO, r: rnd(1.4, 3.6) * k, fall: 620, life: rnd(.3, .55) });
                }
                const on = part(t, x.at, x.at + 110);
                for (const [lw, col, dy] of ([[3, '#2c3d10', 0], [0, '#94c42c', 0], [-3.4, '#ddf77e', -1]]))
                    for (const d of [{ x: x.p.x, L: 0, b: 0, late: 0 }, ...x.drip]) {
                        g.fillStyle = col;
                        g.strokeStyle = col;
                        g.lineCap = 'round';
                        if (!d.b) {
                            const [X, Y, u] = w.pull(d.x, x.p.t + 2, o);
                            if (u >= 1)
                                continue;
                            const W = x.p.w * .46 * on * (1 - u);
                            for (let i = 0; i <= 10; i++) {
                                const z = i / 5 - 1, h = Math.max(.4, ((3.4 + 2.6 * Math.abs(Math.sin(i * 2.3 + x.d))) * k + lw * .5) * (1 - .6 * u) * (1 - .45 * z * z));
                                g.beginPath();
                                g.ellipse(X + z * W, Y + dy + Math.sin(i * 1.7 + x.d) * 1.5 * k, Math.max(1, W * .15 + lw * .5), h, 0, 0, TAU);
                                g.fill();
                            }
                            continue;
                        }
                        const [X, Y, u] = w.pull(d.x, x.p.t + 2, o);
                        if (u >= 1)
                            continue;
                        const len = d.L * out(part(t, x.at + 60 + d.late, x.at + 560 + d.late), 1.5) * (1 - part(o, 0, 160)), b = Math.max(.4, (d.b + lw * .5) * on * (1 - .5 * u));
                        g.lineWidth = b * 1.2;
                        g.beginPath();
                        g.moveTo(X, Y);
                        g.lineTo(X, Y + len);
                        g.stroke();
                        g.beginPath();
                        g.ellipse(X, Y + len, b, b * 1.25, 0, 0, TAU);
                        g.fill();
                    }
                if (o < 0 && often(.34))
                    dots.push(F.puff('acid', x.p.l + rnd(.1, .9) * x.p.w, x.p.t + rnd(2, x.p.h * .6), rnd(-10, 10), rnd(-60, -26), 3 * k, rnd(7, 12) * k, rnd(.25, .5), { a: .6 }));
            }
            if (!got && o >= 0) {
                got = true;
                gather(w, dots);
            }
        } };
});
export const HOLDS = { 'witch-bolt': witchBolt, 'tashas-caustic-brew': causticBrew };
export const WAYS = {
    'charm-person': [charmPerson, 2340], 'animal-friendship': [animalFriendship, 1400], 'speak-with-animals': [speakWithAnimals, 1400], 'comprehend-languages': [comprehendLanguages, 1420],
    'absorb-elements': [absorbElements, 1160], jump: [jump, 1420], longstrider: [longstrider, 1400], 'disguise-self': [disguiseSelf, 1330], 'feather-fall': [featherFall, 1430],
    'silvery-barbs': [silveryBarbs, 1360], sleep: [sleep, 1480], 'color-spray': [colorSpray, 1260], 'false-life': [falseLife, 1260], 'armor-of-agathys': [armorOfAgathys, 1300], 'armor-of-agathys-burn': [agathysBurn, 1000],
    'unseen-servant': [unseenServant, 1340], goodberry: [goodberry, 1400], 'goodberry-eat': [eatBerry, 1020], 'create-or-destroy-water': [water, 1480],
};
