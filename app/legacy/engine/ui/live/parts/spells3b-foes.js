// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells3b-foes.js
import { part, mix, inn, out, both, rnd, press, shove } from '../kit.js';
import { gather } from '../holds/world.js';
import { foe, round } from '../holds/first.js';
import { jag, volt } from '../../roll-fx/draw.js';
import { often, timed, times } from './circle1-draw.js';
import { sword } from './cantrips-draw.js';
import { at, hash, ink, poly, TAU } from './druid-draw.js';
import { line, road } from './spells2a-draw.js';
import { arrow, coated, doll, ELEM, ember, warden } from './spells3b-draw.js';
import { cards, dust, dye, go, hump, near, on, once, pic, rest, slab } from './spells3b-kit.js';
import { warder } from './guests2.js';
export const slow = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, UP = 190, CATCH = 370, ms = 1420, H = Math.min(34 * k, me.h * .62), p = foe(w, 125);
    const six = [p, ...near(w, p).filter((q) => q.el !== p.el)].filter((q) => q.el !== me.el).slice(0, 6);
    for (let i = 0; i < 2; i++) {
        const l = Math.min(...six.map((q) => q.l)), r = Math.max(...six.map((q) => q.l + q.w)), u = Math.min(...six.map((q) => q.t)) - H - 10, d = Math.max(...six.map((q) => q.t + q.h));
        six.push(...cards(w).filter((q) => !six.includes(q) && q.x > l && q.x < r && q.y > u && q.y < d));
    }
    const L = Math.max(v.l + 2, Math.min(...six.map((q) => q.l)) - 9), T = Math.max(v.t + 2, Math.min(...six.map((q) => q.t)) - H - 10), R = Math.min(v.l + v.w - 2, Math.max(...six.map((q) => q.l + q.w)) + 9), B = Math.min(v.t + v.h - 2, Math.max(...six.map((q) => q.t + q.h)) + 9);
    const cx = (L + R) / 2, cy = (T + B) / 2, held = cards(w).filter((q) => q.x > L && q.x < R && q.y > T && q.y < B), free = cards(w).filter((q) => !held.includes(q));
    const sink = (t) => { const a = out(part(t, UP, CATCH), 2), b = part(t, CATCH, ms + 60) * .5, c = inn(part(t, ms + 60, ms + 190), 2); return { y: -H * a * (1 - b) * (1 - c) + 5 * hump(t, ms + 190, ms + 330), r: Math.sin(t / 900 + 1) * 1.6 * a * (1 - c), sy: 1 - .1 * hump(t, ms + 190, ms + 330) }; };
    const peb = Array.from({ length: 5 }, (_, i) => { const y = mix(T + 16, B - 16, (i + .5) / 5), from = ([me.x, me.y]), to = ([mix(L, R, .5 + (hash(i + 2) - .5) * .7), y]), D = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1, d = D * .5; return { from, to, D, d, at: 430 + i * 70, r: (2.6 + 2 * hash(i)) * k }; }), land = once(), seen = peb.map(() => once());
    return { ms, begin() {
            go(w, me, 0, 330, (t) => ({ y: 5 * hump(t, 60, 330), sy: 1 - .13 * hump(t, 60, 330), sx: 1 + .03 * hump(t, 60, 330) }), 18);
            for (const q of free)
                go(w, q, UP, UP + 430, (t) => { const z = part(t, UP, UP + 330); return { y: -H * 4 * z * (1 - z) + 4 * hump(t, UP + 330, UP + 430) }; }, 26);
            for (const q of held) {
                go(w, q, UP, ms + 340, sink, 70);
                dye(w, q, 'saturate(.55) sepia(.35) hue-rotate(215deg) brightness(.95)', CATCH - 60, ms + 180, .08, .92);
            }
        }, step(t, o) {
            land(t > UP + 330, () => { for (const q of free)
                dust(w, q.x, q.t + q.h, q.w * .4, 4); });
            const a = both(part(t, CATCH - 90, CATCH + 60)), [X, Y, q] = w.pull(cx, cy, o), z = 1 - q;
            if (a <= 0 || q >= 1)
                return;
            g.save();
            g.translate(X, Y);
            g.scale(z, z);
            g.translate(-cx, -cy);
            const l = lo.createLinearGradient(L, T, R, B);
            l.addColorStop(0, `rgba(226, 176, 110, ${.26 * a * z})`);
            l.addColorStop(.5, `rgba(150, 110, 210, ${.3 * a * z})`);
            l.addColorStop(1, `rgba(90, 80, 190, ${.34 * a * z})`);
            if (z > .98) {
                lo.fillStyle = l;
                lo.beginPath();
                lo.roundRect(L, T, R - L, B - T, 8);
                lo.fill();
            }
            g.beginPath();
            g.roundRect(L, T, R - L, B - T, 8);
            g.save();
            g.clip();
            g.lineCap = 'round';
            for (let i = 0; i < 7; i++) {
                const x0 = mix(L - 30, R + 10, (i + .5) / 7);
                g.beginPath();
                for (let j = 0; j <= 10; j++) {
                    const y = mix(T, B, j / 10);
                    g.lineTo(x0 + Math.sin(j * .55 + i * 2 + t / 900) * 15 * k, y);
                }
                g.strokeStyle = `rgba(255, 232, 196, ${(.1 + .09 * hash(i)) * a})`;
                g.lineWidth = (7 + 9 * hash(i + 4)) * k;
                g.stroke();
            }
            const s = sink(t);
            for (const n of held)
                for (let i = 1; i < 4; i++) {
                    const back = sink(Math.max(UP, t - i * 210));
                    if ((back.y || 0) - (s.y || 0) > -1 || t > ms)
                        continue;
                    on(g, n, back, () => { slab(g, n, 0); g.strokeStyle = `rgba(${i % 2 ? '255, 214, 160' : '196, 172, 255'}, ${.62 - i * .15})`; g.lineWidth = 1.5; g.stroke(); });
                }
            g.restore();
            for (const [lw, c] of ([[6, `rgba(180, 140, 255, ${.2 * a})`], [1.5, `rgba(255, 226, 190, ${.5 * a})`]])) {
                g.strokeStyle = c;
                g.lineWidth = lw;
                g.beginPath();
                g.roundRect(L, T, R - L, B - T, 8);
                g.stroke();
            }
            for (const [i, n] of peb.entries()) {
                if (t < n.at)
                    continue;
                const s1 = (t - n.at) * 1.15, inside = Math.max(0, s1 - n.d), d = Math.min(n.D, s1 < n.d ? s1 : n.d + inside * .055), u = d / n.D, x = mix(n.from[0], n.to[0], u), y = mix(n.from[1], n.to[1], u) - Math.sin(u * Math.PI) * 26 * k, slowly = s1 > n.d;
                seen[i](slowly, () => { for (let j = 0; j < 5; j++)
                    F.spark(x, y, rnd(-60, 60), rnd(-60, 60), 'gold', { life: .3, fall: 0 }); });
                if (slowly)
                    for (let j = 3; j > 0; j--) {
                        g.strokeStyle = `rgba(255, 236, 206, ${.4 / j})`;
                        g.lineWidth = 1.2;
                        g.beginPath();
                        g.arc(x, y, n.r + j * 3.4 + Math.sin(t / 260) * .8, 0, TAU);
                        g.stroke();
                    }
                at(g, x, y, t / (slowly ? 1400 : 60) + i, 1, 1, () => { poly(g, [[-n.r, -n.r * .4], [-n.r * .2, -n.r], [n.r, -n.r * .5], [n.r * .8, n.r * .7], [-n.r * .5, n.r]], true); ink(g, '#b8a890', 1.4); });
            }
            g.restore();
        } };
});
export const vampiricTouch = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 115), GULP = [400, 640, 880], ms = 1180, D = Math.hypot(p.x - me.x, p.y - me.y) || 1, nx = -(p.y - me.y) / D, ny = (p.x - me.x) / D, bend = Math.min(46 * k, D * .34);
    const vein = [-.8, .15, 1].map((s, i) => road([[me.x, me.y], [mix(me.x, p.x, .3) + nx * bend * s * .8, mix(me.y, p.y, .3) + ny * bend * s * .8], [mix(me.x, p.x, .7) + nx * bend * s, mix(me.y, p.y, .7) + ny * bend * s], [p.x + nx * p.h * .2 * s, p.y + ny * p.h * .2 * s]].map((q) => (q)))), root = Array.from({ length: 11 }, (_, i) => { const a = (i + .7 * hash(i)) / 11 * TAU, L = (.24 + .26 * hash(i + 3)) * p.w, q = p.h / p.w * .94; return [0, -.5, .45].map((b, j) => ({ s: j ? .5 : 0, f: Array.from({ length: 9 }, (_, n) => { const u = j ? .5 + n / 16 * (.8 - .2 * j) : n / 8, B = a + (j ? b * (u - .5) * 2 : 0) + .34 * Math.sin(u * 6 + i * 2) * u; return ([p.x + Math.cos(B) * u * L, p.y + Math.sin(B) * u * L * q]); }) })); }).flat();
    const drunk = (t) => GULP.reduce((s, G) => s + both(part(t, G, G + 90)), 0) / 3, eaten = GULP.map(() => once());
    return { ms, begin() {
            go(w, p, 240, ms + 260, (t) => { const d = drunk(t), z = 1 - both(part(t, ms, ms + 240)); let j = 0; for (const G of GULP)
                j += hump(t, G - 40, G + 110); return { x: (me.x - p.x) / D * 5 * j * z, y: (me.y - p.y) / D * 5 * j * z, r: Math.sin(t / 60) * 1.1 * j * z, sx: 1 - .1 * d * z, sy: 1 - .12 * d * z }; }, 60);
            dye(w, p, 'grayscale(.85) brightness(.72)', 380, ms + 260, .55, .78);
            go(w, me, 240, ms + 160, (t) => { let j = 0; for (const G of GULP)
                j += hump(t, G + 170, G + 330); return { sx: 1 + .05 * j + .02 * drunk(t), sy: 1 + .1 * j + .03 * drunk(t) }; }, 56);
            dye(w, me, 'brightness(1.25) sepia(.35) hue-rotate(-30deg) saturate(1.7)', 560, ms + 420, .4, .6);
        }, step(t, o) {
            const grow = out(part(t, 40, 280), 1.7), back = inn(part(t, ms - 60, ms + 130), 1.6), r = me.w * .5;
            if (back < 1) {
                for (const [i, f] of vein.entries()) {
                    const pts = Array.from({ length: 27 }, (_, j) => { const u = mix(0, grow * (1 - back), j / 26), [x, y] = f(u); return { u, x: x + nx * Math.sin(u * 14 + t / 110 + i * 2) * 2.6 * k, y: y + ny * Math.sin(u * 14 + t / 110 + i * 2) * 2.6 * k }; }), wide = (u) => { let b = 3.1 - u * .6; for (const G of GULP) {
                        const c = 1 - part(t, G + i * 22, G + 230 + i * 22);
                        if (c > 0 && c < 1)
                            b += 6.4 * Math.exp(-(((u - c) / .085) ** 2));
                    } return b * k; };
                    for (const [add, c] of ([[3.4, 'rgba(38, 4, 12, .95)'], [0, '#c21f34'], [-1.9, '#ff7a70']])) {
                        g.fillStyle = c;
                        g.beginPath();
                        for (const s of [1, -1])
                            for (const q of s > 0 ? pts : pts.slice().reverse()) {
                                const h = Math.max(.5, wide(q.u) + add) / 2 * s;
                                g.lineTo(q.x + nx * h, q.y + ny * h);
                            }
                        g.closePath();
                        g.fill();
                    }
                }
                const q = part(t, 230, 420) * (1 - back);
                if (q > 0)
                    for (const z of root) {
                        const m = Math.floor(Math.max(0, (q - z.s) / (1 - z.s)) * 8);
                        for (let n = 0; n < m; n++) {
                            const h = (z.s ? 1.5 : 2.5) * (1 - n / 9) * k;
                            line(g, [z.f[n], z.f[n + 1]], [[h + 1.8, 'rgba(38, 4, 12, .75)']]);
                        }
                        for (let n = 0; n < m; n++)
                            line(g, [z.f[n], z.f[n + 1]], [[(z.s ? 1.5 : 2.5) * (1 - n / 9) * k, n < 3 ? '#e8485a' : '#b8263c']]);
                    }
            }
            for (const [i, G] of GULP.entries())
                eaten[i](t > G + 215, () => { for (let j = 0; j < 9; j++)
                    F.dot('d', me.x + rnd(-8, 8), me.y + rnd(-6, 6), rnd(-130, 130), rnd(-120, 40), { c: ['#ff7a70', '#a5152a'], r: rnd(1.2, 2.8) * k, fall: 420, life: rnd(.25, .45) }); });
            const glow = drunk(t - 180), [X, Y, q] = w.pull(me.x, me.y, o);
            if (glow <= 0 || q >= 1)
                return;
            at(g, X, Y, 0, 1 - .9 * q, 1 - .9 * q, () => { slab(g, me, 2); g.strokeStyle = `rgba(255, 90, 96, ${.4 * glow})`; g.lineWidth = 8; g.stroke(); g.strokeStyle = `rgba(255, 214, 200, ${.95 * glow})`; g.lineWidth = 2.2; g.stroke(); });
            if (q <= 0)
                F.light(w.lo, me.x, me.y, r * 1.6, .3 * glow, '255, 70, 80');
        } };
});
const STABS = { str: [[-.26, -.08, 2.6], [.26, -.08, .5], [-.1, 0, 2.9]], dex: [[-.13, .34, 2.7], [.13, .34, .4], [0, .14, 1.2]], con: [[0, .1, .35], [-.05, .16, 2.7], [.06, .02, -.5]], int: [[0, -.46, -1.5], [-.1, -.42, -2.3], [.1, -.42, -.8]], wis: [[-.085, -.37, -2.5], [.085, -.37, -.6], [0, -.3, 1.1]], cha: [[0, -.25, .5], [-.08, -.25, 2.7], [.02, -.3, -.7]], attacks: [[.36, -.04, .3], [-.36, -.04, 2.8], [.24, -.08, -.8]], lose: [[-.16, .46, 2.4], [.16, .46, .7], [0, .18, .2]], nec: [[-.05, -.03, -2.6], [-.05, -.03, -.5], [-.05, -.03, 1.3]] };
export const bestowCurse = timed((w) => {
    var _a;
    const { S, F, lo, hi: g, me, k } = w, p = foe(w, 130), IN = [440, 700, 930], ms = 1230, s = 92 * k, list = STABS[(_a = w.opts) === null || _a === void 0 ? void 0 : _a.way] || STABS.nec, sting = IN.map(() => once()), seat = me.y - 2 * k;
    const jab = (t) => IN.reduce((a, T) => a + (t >= T ? Math.exp(-(t - T) / 90) : 0), 0), spot = list.map(([x, y]) => ([p.x + x * p.w * .85, p.y + y * p.h * .8]));
    return { ms, begin() {
            press(S, me.el, .6);
            go(w, p, IN[0], ms + 200, (t) => { let x = 0, y = 0, r = 0; for (const [i, T] of IN.entries())
                if (t >= T) {
                    const z = Math.exp(-(t - T) / 85) * Math.cos((t - T) / 30), a = list[i][2];
                    x -= Math.cos(a) * 15 * z;
                    y -= Math.sin(a) * 11 * z;
                    r -= Math.cos(a) * 5 * z;
                } return { x, y, r }; }, 70);
            dye(w, p, 'saturate(.6) sepia(.4) hue-rotate(225deg) brightness(.82)', IN[0], ms + 420, .3, .72);
        }, step(t, o) {
            const [X, Y, q] = w.pull(me.x, seat, o), z = part(t, 30, 260), size = z >= 1 ? 1 : 1 - (1 - z) ** 3 * Math.cos(z * 5), hurt = Math.min(1, jab(t));
            if (q >= 1)
                return;
            const shake = hurt * Math.sin(t / 17) * .1;
            F.light(lo, X, Y, s * .95 * (1 - q), .5 * size * (1 - q), '160, 90, 230');
            at(g, X, Y + s * .04, shake + q * 5, size * (1 - .86 * q), size * (1 - .86 * q) * (1 - .06 * hurt), () => doll(g, s, list.map(([x, y, a], i) => [x, y, a, t < IN[i] - 150 ? -9 : inn(part(t, IN[i] - 150, IN[i]), 2)]).filter((n) => n[3] > -1), hurt));
            for (const [i, T] of IN.entries())
                sting[i](t >= T, () => { const [dx, dy, a] = list[i], [x, y] = spot[i]; for (let j = 0; j < 10; j++) {
                    F.spark(me.x + dx * s, seat + dy * s, Math.cos(a) * rnd(-40, 150) + rnd(-60, 60), Math.sin(a) * rnd(-40, 150) + rnd(-60, 60), 'necro', { life: rnd(.2, .4) });
                    F.spark(x, y, rnd(-140, 140), rnd(-140, 60), 'necro');
                } shove(S, p, { push: 4, far: 70, list: rest(w, p) }); });
            for (const [i, T] of IN.entries()) {
                const a = out(part(t, T, T + 150), 1.6) * (1 - inn(part(o, 0, 260), 1.4));
                if (a <= 0)
                    continue;
                const [x, y] = spot[i];
                g.save();
                g.beginPath();
                g.roundRect(p.l, p.t, p.w, p.h, 10);
                g.clip();
                for (let j = 0; j < 6; j++) {
                    const b = j / 6 * TAU + hash(i * 7 + j) * .8, L = (13 + 22 * hash(j + i * 5)) * k * a;
                    line(g, ([[x, y], [x + Math.cos(b + .3) * L * .5, y + Math.sin(b + .3) * L * .5], [x + Math.cos(b) * L, y + Math.sin(b) * L]]), [[3.4, 'rgba(40, 12, 60, .7)'], [1.6, `rgba(200, 130, 255, ${.95 * a})`]]);
                }
                g.restore();
                ember(g, x, y, 3 * k * a, '200, 130, 255', a);
            }
        } };
});
export const callLightning = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, GATHER = 460, BOLT = [620, 700], ms = 1200, p = foe(w, 170), CH = Math.min(118 * k, v.h * .24), Q = .36, M = 100 * k;
    const n = Math.min(64, Math.round(26 * w.f + 8)), puffs = Array.from({ length: n }, (_, i) => ({ x: v.l + v.w * ((i + .5 * hash(i)) / n * 1.06 - .03), y: v.t + CH * (.02 + .6 * hash(i + 3) ** 1.3), r: CH * (.34 + .24 * hash(i + 5)), s: hash(i + 9), side: i < n / 2 ? -1 : 1 }));
    const wool = [0, 1, 2].map((j) => pic(96, 96, (c) => { for (let i = 0; i < 12; i++) {
        const a = hash(i + j * 20) * TAU, d = 25 * hash(i * 3 + j * 20) ** .6, r = 15 + 12 * hash(i * 7 + j), X = 48 + Math.cos(a) * d, Y = 49 + Math.sin(a) * d * .8, up = 1 - (Y - 20) / 60, l = c.createRadialGradient(X - 3, Y - 6, 0, X, Y, r);
        l.addColorStop(0, `rgba(${Math.round(mix(44, 150, up))}, ${Math.round(mix(50, 160, up))}, ${Math.round(mix(78, 190, up))}, .8)`);
        l.addColorStop(.6, `rgba(${Math.round(mix(30, 104, up))}, ${Math.round(mix(34, 112, up))}, ${Math.round(mix(58, 146, up))}, .45)`);
        l.addColorStop(1, 'rgba(50, 56, 86, 0)');
        c.fillStyle = l;
        c.fillRect(0, 0, 96, 96);
    } }));
    const sky = pic((v.w + M * 2) * Q, (CH * 1.6 + M * 2) * Q, () => { }), s2 = (sky.getContext('2d')), hit = once(), hit2 = once();
    let bolt = [];
    let forks = [];
    return { ms, begin() {
            go(w, me, 0, 380, (t) => ({ y: -7 * hump(t, 60, 340), sy: 1 + .06 * hump(t, 60, 340) }), 20);
            for (const q of cards(w))
                dye(w, q, 'brightness(.72) saturate(.8)', 160 + 180 * Math.abs(q.x - v.x) / v.w, ms + 380, .25, .75);
            go(w, p, BOLT[0], BOLT[0] + 520, (t) => { const z = Math.exp(-(t - BOLT[0]) / 120); return { y: 13 * z * Math.abs(Math.cos((t - BOLT[0]) / 60)), x: Math.sin(t / 13) * 3.4 * z, sy: 1 - .2 * z }; }, 36);
        }, step(t, o) {
            if (t > 40 && t < 330 && often(.7))
                F.spark(me.x + rnd(-1, 1) * me.w * .4, me.t, rnd(-20, 20), rnd(-420, -200), 'elec', { fall: -200, life: rnd(.2, .4) });
            const [, , q] = w.pull(v.x, v.t + CH * .4, o);
            const flash = Math.max(1 - part(t, BOLT[0], BOLT[0] + 170), t >= BOLT[1] ? 1 - part(t, BOLT[1], BOLT[1] + 260) : 0) * (t >= BOLT[0] ? 1 : 0);
            if (q < 1) {
                s2.setTransform(1, 0, 0, 1, 0, 0);
                s2.clearRect(0, 0, sky.width, sky.height);
                for (const [i, c] of puffs.entries()) {
                    const come = both(part(t, c.s * 130, GATHER - 40 + c.s * 90)), x0 = c.side < 0 ? v.l - c.r * 1.6 : v.l + v.w + c.r * 1.6, x = mix(mix(x0, c.x, come) + Math.sin(t / 420 + c.s * 7) * 5 * k, w.c.x, q), y = mix(c.y + Math.sin(t / 360 + c.s * 5) * 3 * k, w.c.y, q), r = c.r * (1 - .86 * q);
                    s2.globalAlpha = Math.min(1, come * 1.6);
                    s2.setTransform(Q, 0, 0, Q, (x - v.l + M) * Q, (y - v.t + M) * Q);
                    s2.drawImage(wool[i % 3], -r * 1.3, -r * 1.3, r * 2.6, r * 2.6);
                }
                s2.setTransform(1, 0, 0, 1, 0, 0);
                s2.globalAlpha = 1;
                s2.globalCompositeOperation = 'destination-out';
                for (const [x0, x1] of [[M * .95, M * .35], [M * 1.05 + v.w, M * 1.65 + v.w]]) {
                    const l = s2.createLinearGradient(x0 * Q, 0, x1 * Q, 0);
                    l.addColorStop(0, 'rgba(0, 0, 0, 0)');
                    l.addColorStop(1, '#000');
                    s2.fillStyle = l;
                    s2.fillRect(x0 < x1 ? x0 * Q : 0, 0, M * 1.1 * Q, sky.height);
                }
                s2.globalCompositeOperation = 'source-over';
                if (q <= 0 || w.c.y < v.t + CH * 1.6)
                    lo.drawImage(sky, v.l - M, v.t - M, v.w + M * 2, CH * 1.6 + M * 2);
                else {
                    g.save();
                    g.globalAlpha = 1 - q;
                    g.translate(mix(0, w.c.x - v.x, q), mix(0, w.c.y - v.t - CH * .4, q));
                    g.drawImage(sky, v.l - M, v.t - M, v.w + M * 2, CH * 1.6 + M * 2);
                    g.restore();
                }
                if (t > GATHER && q <= 0) {
                    const u = (t - GATHER) / 1000, X = v.x + Math.sin(u * 5) * v.w * .3;
                    F.light(lo, X, v.t + CH * .4, CH * 1.3, .2 + .55 * flash, '170, 200, 255');
                }
            }
            hit(t >= BOLT[0], () => { bolt = jag(mix(p.x, v.x, .3) + 60 * k, v.t - 30, p.x, p.y, 78 * k, 6); forks = [.35, .6, .78].map((u, i) => { const [x, y] = bolt[Math.floor(bolt.length * u)], s = i % 2 ? 1 : -1; return jag(x, y, x + s * rnd(34, 70) * k, y + rnd(24, 60) * k, 26 * k, 4); }); press(S, me.el, .3); shove(S, p, { push: 15, far: 150, list: rest(w, p) }); for (let i = 0; i < 34; i++) {
                const a = rnd(0, TAU), z = rnd(80, 420);
                F.spark(p.x, p.y, Math.cos(a) * z, Math.sin(a) * z * .7 - 60, 'elec', { life: rnd(.25, .6) });
            } });
            hit2(t >= BOLT[1], () => { bolt = jag(mix(p.x, v.x, .3) + 20 * k, v.t - 30, p.x, p.y, 64 * k, 6); });
            if (flash > .02 && bolt.length) {
                lo.fillStyle = `rgba(190, 214, 255, ${.17 * flash})`;
                lo.fillRect(v.l, v.t, v.w, v.h);
                volt(g, bolt, 3.1 * k, Math.min(1, flash * 1.5));
                for (const f of forks)
                    volt(g, f, 1.3 * k, flash);
            }
            const live = part(t, BOLT[0], BOLT[0] + 40) * (1 - part(t, ms - 120, ms + 60));
            if (live > 0)
                for (let i = 0; i < 2; i++) {
                    const a = (Math.floor(t / 55) * .37 + i * .5) % 1, [x, y] = round(p, a, 2), [X, Y] = round(p, a + .13, 3);
                    volt(g, jag(x, y, X, Y, 9 * k, 4), 1 * k, .8 * live);
                }
        } };
});
export const lightningArrow = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, LAY = 240, PEEL = 860, ms = 1220, L = Math.min(Math.max(me.w * 1.02, 150 * k), v.w - 30), near4 = near(w, me).slice(0, 5), x0 = Math.max(v.l + L / 2 + 8, Math.min(v.l + v.w - L / 2 - 8, me.x)), dir = 1, y0 = me.y;
    const arcs = near4.map((p, i) => ({ p, at: 270 + i * 105, cx: p.x < me.x ? p.l + p.w - 6 : p.l + 6, cy: p.y < me.y ? p.t + p.h - 6 : p.t + 6, u: (i / 4 - .5) * .8 })), zap = arcs.map(() => once()), whole = once();
    return { ms, begin() {
            go(w, me, LAY - 20, ms + 60, (t) => { const c = part(t, LAY, PEEL); return { y: 4 * hump(t, LAY - 20, LAY + 140), x: -7 * inn(part(t, PEEL, ms), 1.6) + Math.sin(t / 14) * (.5 + 1.2 * c) * part(t, LAY + 80, LAY + 200) }; }, 70);
            for (const a of arcs) {
                tug0(w, a.p, a.at, a.cx, a.cy);
                dye(w, a.p, 'brightness(.7) saturate(.6)', a.at, ms + 240, .12, .7);
            }
        }, step(t, o) {
            const lay = out(part(t, 0, LAY), 1.7), c = part(t, LAY + 60, PEEL), strain = inn(part(t, PEEL, ms), 1.6), hum = Math.sin(t / 11) * 1.1 * c, [X, Y, q] = w.pull(x0 + dir * L * .5, y0, o);
            if (q >= 1)
                return;
            const cx = q > 0 ? mix(x0, w.c.x, q) : x0 - 9 * k * strain, cy = q > 0 ? mix(y0, w.c.y, q) : y0 + (1 - lay) * -70 * k + hum, a = q > 0 ? Math.atan2(w.c.y - y0, w.c.x - x0) * Math.min(1, part(o, 0, 90)) : (1 - lay) * -.7, z = (1 + (1 - lay) * .5) * (1 - .55 * q), bark = 1 - inn(part(t, LAY + 330, PEEL), 1.3);
            F.light(lo, cx, cy, L * .62, .55 * c * (1 - q), '110, 170, 255');
            at(g, cx, cy, a, z, z, () => { if (c > 0) {
                const n = Math.floor(t / 42), wob = Array.from({ length: 15 }, (_, i) => ([mix(-L / 2, L / 2, i / 14), i && i < 14 ? (hash(i * 9 + n) - .5) * 11 * k * c : 0]));
                volt(g, wob, (1 + 2.3 * c) * k, .35 + .65 * c);
                if (c > .6)
                    for (const s of [-1, 1])
                        volt(g, [[L * .5, 0], [L * .5 - 17 * k, s * 9 * k]], 2.4 * k * part(c, .6, 1), 1);
            } arrow(g, L, bark); });
            for (const [i, n] of arcs.entries()) {
                const u = part(t, n.at, n.at + 170);
                if (u <= 0 || u >= 1)
                    continue;
                const f = Math.floor(t / 36), tx = x0 + n.u * L, ty = y0;
                void f;
                volt(g, jag(n.cx, n.cy, tx, ty, Math.min(44 * k, Math.hypot(tx - n.cx, ty - n.cy) * .3), 5), 1.5 * k, 1 - u * .6);
                zap[i](true, () => { for (let j = 0; j < 7; j++)
                    F.spark(n.cx, n.cy, rnd(-120, 120), rnd(-120, 60), 'elec', { life: rnd(.2, .4) }); });
            }
            if (bark < 1 && bark > 0 && often(.75))
                F.shard(x0 + rnd(-.5, .45) * L, y0, rnd(-90, 90), rnd(-90, 20), rnd(1.6, 3.6) * k, ['#e2b577', '#7a4a24'], { vz: rnd(120, 300), life: rnd(.4, .7) });
            whole(bark <= 0, () => { for (let i = 0; i < 20; i++)
                F.spark(x0 + rnd(-.5, .5) * L, y0, rnd(-100, 200), rnd(-140, 140), 'elec', { life: rnd(.2, .45) }); shove(S, me, { push: 6, far: 120, list: rest(w) }); });
        } };
});
const tug0 = (w, p, T, cx, cy) => go(w, p, T, T + 260, (t) => { const z = hump(t, T, T + 260); return { x: Math.sign(cx - p.x) * 5 * z, y: Math.sign(cy - p.y) * 4 * z, r: Math.sign(cx - p.x) * Math.sign(cy - p.y) * 1.4 * z }; }, 16);
export const blindingSmite = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, DRAIN = 640, OPEN = 700, ms = 1220, all = cards(w), R = Math.hypot(v.w, v.h), flash = once(), L = me.w + 34 * k;
    const rays = Array.from({ length: Math.min(70, Math.round(34 * w.f)) }, (_, i) => { const p = all.length ? all[i % all.length] : me; return { x: p.l + p.w * hash(i * 3 + 1), y: p.t + p.h * hash(i * 5 + 2), at: 60 + 330 * hash(i + 7), s: hash(i + 11) > .5 ? 1 : -1 }; });
    return { ms, begin() {
            for (const p of all) {
                const d = Math.hypot(p.x - me.x, p.y - me.y) / R, sx = Math.sign(p.x - me.x) || 1;
                dye(w, p, 'brightness(.42) saturate(.45)', 60 + 260 * d, OPEN + 60, .7, .92);
                go(w, p, OPEN, ms + 240, (t) => { const z = out(part(t, OPEN, OPEN + 100)) * (1 - both(part(t, ms - 60, ms + 220))), j = (1 - part(t, OPEN, OPEN + 260)); return { x: (sx * 9 + Math.sin(t / 22) * 2 * j) * z * (1 - d * .6), r: sx * 5 * z * (1 - d * .6), sx: 1 - .16 * z * (1 - d * .5) }; }, 40);
                dye(w, p, 'brightness(1.5) contrast(.8)', OPEN, OPEN + 420, .12, .2);
            }
            go(w, me, 60, ms, (t) => { const c = part(t, 80, DRAIN); return { x: Math.sin(t / 15) * 1.4 * c * (1 - part(t, OPEN, OPEN + 60)), y: 5 * c - 9 * hump(t, OPEN, OPEN + 200) - 5 * part(t, OPEN - 30, OPEN + 40), sy: 1 - .06 * c + .1 * hump(t, OPEN, OPEN + 200) }; }, 60);
        }, step(t, o) {
            const dusk = both(part(t, 60, DRAIN)) * (1 - part(t, OPEN, OPEN + 90)), y = me.t + 1;
            if (dusk > 0) {
                lo.fillStyle = `rgba(6, 6, 18, ${.6 * dusk})`;
                lo.beginPath();
                lo.rect(v.l, v.t, v.w, v.h);
                lo.fill();
            }
            if (t < DRAIN + 60)
                for (const r of rays) {
                    const u = part(t, r.at, r.at + 290);
                    if (u <= 0 || u >= 1)
                        continue;
                    const e = inn(u, 2.2), f = Math.min(1, e + .16 * (1 - e) + .02), tx = me.x + (r.x - me.x) * .3 * Math.min(1, me.w / Math.abs(r.x - me.x || 1)), bend = (q) => Math.sin(q * Math.PI) * 22 * k * r.s, P1 = [mix(r.x, tx, e) + bend(e) * .4, mix(r.y, y, e) + bend(e)], P2 = [mix(r.x, tx, f) + bend(f) * .4, mix(r.y, y, f) + bend(f)];
                    line(g, ([P1, P2]), [[5 * k, `rgba(255, 226, 150, ${.25 * Math.min(1, u * 5)})`], [1.8 * k, '#fffbea']]);
                }
            const grow = part(t, 180, DRAIN), burst = part(t, OPEN - 30, OPEN + 40), [X, Y, q] = w.pull(me.x, y, o);
            if (grow <= 0 || q >= 1)
                return;
            flash(t >= OPEN, () => { shove(S, me, { push: 11, far: 200, list: rest(w) }); for (let i = 0; i < 30; i++) {
                const s = i % 2 ? 1 : -1;
                F.spark(me.x + rnd(-.5, .5) * me.w, y, s * rnd(40, 420), rnd(-220, 60), 'rad', { life: rnd(.25, .6) });
            } });
            const open = 1 - part(t, OPEN, OPEN + 340);
            const h = mix(1.6, 5.2, grow) * k + 26 * k * burst * open ** 2, W = L * mix(.3, 1, grow) * (1 - .85 * q) * (1 + .7 * burst * open ** 2);
            F.light(lo, X, Y, W * (.75 + .5 * burst * open), (.45 + .3 * burst * open) * grow * (1 - q), '255, 236, 170');
            for (const [z, c] of ([[3, 'rgba(255, 214, 120, .22)'], [1.7, 'rgba(255, 240, 190, .6)'], [1, '#ffffff']])) {
                g.beginPath();
                g.moveTo(X - W / 2 * (1 + z * .02), Y);
                g.quadraticCurveTo(X, Y - h * z, X + W / 2 * (1 + z * .02), Y);
                g.quadraticCurveTo(X, Y + h * z * .7, X - W / 2 * (1 + z * .02), Y);
                g.fillStyle = c;
                g.fill();
            }
            if (burst > 0 && open > 0) {
                const a = open ** 1.4 * burst;
                for (let i = 0; i < 26; i++) {
                    const b = Math.PI * (1.01 + .98 * (i + hash(i + 2)) / 26) + .05 * Math.sin(t / 90 + i), D = R * (.3 + .45 * hash(i + 21)), z = .008 + .03 * hash(i + 40) ** 2;
                    const l = g.createRadialGradient(X, Y, 0, X, Y, D);
                    l.addColorStop(0, `rgba(255, 250, 226, ${.34 * a})`);
                    l.addColorStop(.35, `rgba(255, 238, 180, ${.16 * a})`);
                    l.addColorStop(1, 'rgba(255, 230, 160, 0)');
                    g.fillStyle = l;
                    for (const wide of [1, 2.2, 3.6]) {
                        g.globalAlpha = 1 / wide;
                        g.beginPath();
                        g.moveTo(X + (hash(i + 60) - .5) * W * .6, Y);
                        g.lineTo(X + Math.cos(b - z * wide) * D, Y + Math.sin(b - z * wide) * D);
                        g.lineTo(X + Math.cos(b + z * wide) * D, Y + Math.sin(b + z * wide) * D);
                        g.closePath();
                        g.fill();
                    }
                    g.globalAlpha = 1;
                }
            }
            const spots = part(t, OPEN + 60, OPEN + 160) * (1 - part(t, ms - 40, ms + 200));
            if (spots > 0)
                for (const [i, p] of near(w, me).slice(0, 6).entries())
                    for (let j = 0; j < 2; j++) {
                        const x = p.x + (hash(i * 3 + j) - .5) * p.w * .6 + Math.sin(t / 260 + i) * 5, Y1 = p.y + (hash(i * 5 + j) - .5) * p.h * .4;
                        line(g, [[x - 13 * k, Y1], [x + 13 * k, Y1]], [[7 * k, `rgba(${j ? '120, 255, 214' : '255, 130, 220'}, ${.34 * spots})`]]);
                    }
        } };
});
export const wallOfSand = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, UP = 480, ms = 1420, TH = Math.min(150 * k, v.h * .34), p = foe(w, 140), Y1 = Math.min(v.t + v.h - 8, Math.max(v.t + TH + 16, p.y + TH / 2)), all = cards(w), inside = all.filter((q) => q.y < Y1 + 6 && q.y > Y1 - TH), Q = .5, TW = 256, TH2 = 256;
    const grain = pic(TW, TH2, (c) => { c.fillStyle = '#c79a5c'; c.fillRect(0, 0, TW, TH2); for (let i = 0; i < 150; i++) {
        const x = hash(i) * TW, y = hash(i + 50) * TH2, L = 40 + 90 * hash(i + 9), b = 3 + 9 * hash(i + 4);
        c.fillStyle = hash(i + 7) > .5 ? 'rgba(246, 214, 150, .24)' : 'rgba(110, 72, 36, .22)';
        for (const dx of [0, -TW])
            for (const dy of [0, -TH2]) {
                c.beginPath();
                c.ellipse(x + dx, y + dy, L, b, -.16, 0, TAU);
                c.fill();
            }
    } for (let i = 0; i < 2600; i++) {
        c.fillStyle = ['rgba(255, 238, 196, .8)', 'rgba(92, 58, 30, .7)', 'rgba(232, 188, 116, .9)'][i % 3];
        c.fillRect(hash(i * 1.3) * TW, hash(i * 2.7) * TH2, 1 + hash(i) * 2.4, 1 + hash(i + 3));
    } });
    const sheet = pic((v.w + 20) * Q, (TH + 40) * Q, () => { }), s2 = (sheet.getContext('2d')), up = once();
    return { ms, begin() {
            press(S, me.el, .8);
            shove(S, me, { push: 5, far: 150, list: rest(w) });
            for (const q of inside) {
                const s = hash(q.x + q.y), T = 220 + 240 * Math.abs(q.x - me.x) / v.w;
                dye(w, q, 'sepia(.9) saturate(1.3) brightness(.7)', T, ms + 260, .12, .85);
                go(w, q, T, ms + 200, (t) => { const z = Math.min(part(t, T, T + 160), 1 - part(t, ms, ms + 190)); return { x: (Math.sin(t / 150 + s * 9) * 9 + Math.sin(t / 47 + s * 4) * 2) * z, y: Math.sin(t / 190 + s * 5) * 4 * z, r: Math.sin(t / 130 + s * 7) * 3.4 * z }; }, 60);
            }
        }, step(t, o) {
            const [, , q0] = w.pull(v.x, Y1, o), fall = inn(part(o, 0, 330), 1.8), cut = (x) => { const run = Math.abs(x - me.x) / v.w; return both(part(t, 90 + run * 230, UP - 60 + run * 200)) * (1 - fall); };
            up(t > 100, () => { for (let i = 0; i < 26 * w.f; i++)
                F.puff('dust', v.l + rnd(0, v.w), Y1, rnd(-60, 60), rnd(-90, -10), 6 * k, rnd(18, 32) * k, rnd(.35, .6), { a: .7 }); });
            if (fall < 1 && t > 90) {
                const edge = (x) => TH * cut(x) * (.93 + .05 * Math.sin(x / 37 + t / 170) + .035 * Math.sin(x / 13 - t / 90)), n = Math.ceil(v.w / 12);
                s2.setTransform(Q, 0, 0, Q, 0, 0);
                s2.globalCompositeOperation = 'copy';
                s2.fillStyle = 'rgba(0, 0, 0, 0)';
                s2.fillRect(0, 0, 1, 1);
                s2.globalCompositeOperation = 'source-over';
                s2.save();
                s2.beginPath();
                s2.moveTo(0, TH + 30);
                for (let i = 0; i <= n; i++) {
                    const x = (v.w + 20) * i / n;
                    s2.lineTo(x, TH + 30 - edge(v.l + x - 10));
                }
                for (let i = n * 2; i >= 0; i--) {
                    const x = (v.w + 20) * i / n / 2;
                    s2.lineTo(x, TH + 18 + 8 * Math.sin(x / 31) * Math.sin(x / 13 + 2) + 5 * Math.sin(x / 7));
                }
                s2.closePath();
                s2.clip();
                const dx = (t * .32) % TW, dy = (t * .16) % TH2;
                for (let x = -dx; x < v.w + 20; x += TW)
                    for (let y = -dy; y < TH + 40; y += TH2)
                        s2.drawImage(grain, x, y);
                const l = s2.createLinearGradient(0, 30, 0, TH + 30);
                l.addColorStop(0, 'rgba(255, 232, 178, .38)');
                l.addColorStop(.35, 'rgba(255, 220, 160, 0)');
                l.addColorStop(1, 'rgba(70, 40, 20, .5)');
                s2.fillStyle = l;
                s2.fillRect(0, 0, v.w + 20, TH + 40);
                s2.restore();
                s2.globalCompositeOperation = 'destination-out';
                const l2 = s2.createLinearGradient(0, TH + 4, 0, TH + 34);
                l2.addColorStop(0, 'rgba(0, 0, 0, 0)');
                l2.addColorStop(1, 'rgba(0, 0, 0, .9)');
                s2.fillStyle = l2;
                s2.fillRect(0, TH + 4, v.w + 20, 40);
                s2.globalCompositeOperation = 'source-over';
                lo.save();
                lo.globalAlpha = .84;
                lo.drawImage(sheet, v.l - 10, Y1 - TH - 30, v.w + 20, TH + 40);
                lo.restore();
                for (let i = times(2.6 * w.f); i--;) {
                    const x = v.l + rnd(0, v.w), z = edge(x);
                    if (z > 12)
                        F.puff('dust', x, Y1 - z + 5, rnd(40, 130), rnd(-46, -6), 4 * k, rnd(11, 20) * k, rnd(.25, .45), { a: .5 });
                }
                for (let i = times(2.2 * w.f); i--;) {
                    const x = v.l + rnd(0, v.w), z = edge(x);
                    if (z > 12)
                        F.dot('d', x, Y1 - rnd(.2, 1) * z, rnd(120, 260), rnd(-30, 40), { c: ['#ffe9ba', '#a87840'], r: rnd(.8, 1.9) * k, life: rnd(.2, .4) });
                }
            }
            if (o > 0 && o < 330) {
                for (let i = times(5 * w.f); i--;) {
                    const x = v.l + rnd(0, v.w);
                    F.dot('d', x, Y1 - rnd(0, .8) * TH * (1 - fall), rnd(-20, 20), rnd(60, 200), { c: ['#ffe9ba', '#a87840'], r: rnd(1, 2.2) * k, fall: 500, life: rnd(.25, .45) });
                }
                if (q0 < 1)
                    for (let i = times(3); i--;) {
                        const d = F.dot('d', mix(v.l + rnd(0, v.w), w.c.x, .4), Y1 - 6, 0, -60, { c: ['#ffe9ba', '#a87840'], r: rnd(1, 2) * k, life: .6 });
                        gather(w, [d], 40);
                    }
            }
            if (t < 90)
                line(lo, [[me.x, me.y], [me.x + Math.sign(p.x - me.x || 1) * part(t, 0, 90) * 40, mix(me.y, Y1, part(t, 0, 90))]], [[7 * k, 'rgba(232, 188, 116, .6)']]);
        } };
});
export const elementalWeapon = timed((w) => {
    var _a;
    const { S, F, lo, hi: g, me, view: v, k } = w, m = ELEM[(_a = w.opts) === null || _a === void 0 ? void 0 : _a.type] ? w.opts.type : 'fire', E = ELEM[m], DIP = 360, OUT = 760, SWING = 1000, ms = 1300, L = Math.min(150 * k, v.h * .3), b = 8 * k, top = v.t - L * 1.2, X0 = me.x, wet = once(), up = once(), cut = once();
    const swingY = Math.max(v.t + L * .55, me.t - L * .32);
    return { ms, begin() {
            go(w, me, 0, SWING, (t) => ({ y: 9 * hump(t, DIP - 40, DIP + 130) - 3 * hump(t, OUT - 60, OUT + 120), sy: 1 - .12 * hump(t, DIP - 40, DIP + 130), x: Math.sin(t / 18) * 1.3 * part(t, DIP, DIP + 60) * (1 - part(t, OUT - 80, OUT)) }), 50);
        }, step(t, o) {
            const fill = both(part(t, 20, 250)) * (1 - both(part(t, OUT + 40, OUT + 260))), stir = part(t, DIP, DIP + 60) * (1 - part(t, OUT, OUT + 160));
            if (fill > 0) {
                const Y = mix(me.t + me.h, me.t + 7, fill);
                g.save();
                g.beginPath();
                g.roundRect(me.l + 2, me.t + 2, me.w - 4, me.h - 4, 9);
                g.clip();
                const l = g.createLinearGradient(0, Y, 0, me.t + me.h);
                l.addColorStop(0, E.c[0]);
                l.addColorStop(.25, E.c[1]);
                l.addColorStop(1, E.c[2]);
                g.globalAlpha = .9;
                g.fillStyle = l;
                g.beginPath();
                g.moveTo(me.l, me.t + me.h);
                for (let i = 0; i <= 26; i++) {
                    const x = mix(me.l, me.l + me.w, i / 26);
                    g.lineTo(x, Y + Math.sin(i * .9 + t / 80) * (1.6 + 4 * stir) * Math.exp(-Math.abs(x - X0) / me.w * 3 * stir) - (m === 'fire' ? 3 * Math.abs(Math.sin(i * 1.7 + t / 60)) : 0));
                }
                g.lineTo(me.l + me.w, me.t + me.h);
                g.closePath();
                g.fill();
                g.globalAlpha = .55;
                for (let i = 0; i < 9; i++) {
                    const u = (t / (520 + 300 * hash(i)) + hash(i)) % 1;
                    g.beginPath();
                    g.arc(me.l + me.w * hash(i + 5), mix(me.t + me.h, Y, u), (1.4 + 2.6 * hash(i + 2)) * k, 0, TAU);
                    g.strokeStyle = E.c[0];
                    g.lineWidth = 1.4;
                    g.stroke();
                }
                if (m === 'elec') {
                    g.globalAlpha = 1;
                    for (let i = 0; i < 3; i++) {
                        const c = Math.floor(t / 60) + i * 7, x = me.l + me.w * hash(c), X = x + (hash(c + 3) - .5) * me.w * .7;
                        volt(g, jag(x, Y + 3, X, Y + 4 + (me.t + me.h - Y) * hash(c + 5), 12 * k, 4), 1 * k, .9 * fill);
                    }
                }
                g.restore();
                F.light(lo, me.x, me.y, me.w * .75, .4 * fill, E.rgb);
                if (often(.5 * fill))
                    F.puff(E.puff, me.l + rnd(.1, .9) * me.w, me.t + 5, rnd(-10, 10), rnd(-70, -20), 4 * k, rnd(9, 16) * k, rnd(.25, .45), { a: .55, add: m === 'fire' });
            }
            const drop = inn(part(t, 130, DIP), 2.1), rise = both(part(t, OUT, OUT + 190)), k1 = Math.min(1, part(t, DIP, DIP + 260) * 1.05), deep = L * .62;
            wet(t >= DIP, () => { for (let i = 0; i < 26; i++) {
                const s = i % 2 ? 1 : -1;
                F.spark(X0, me.t + 4, s * rnd(30, 240), rnd(-300, -60), E.spark, { life: rnd(.3, .6), fall: 700 });
                if (i < 9)
                    F.puff(E.puff, X0 + s * rnd(2, 14), me.t + 4, s * rnd(20, 90), rnd(-130, -40), 5 * k, rnd(14, 24) * k, rnd(.3, .5), { a: .7 });
            } shove(S, me, { push: 8, far: 120, list: rest(w) }); });
            up(t >= OUT + 60, () => { for (let i = 0; i < 12; i++)
                F.spark(X0, me.t, rnd(-90, 90), rnd(-200, -40), E.spark, { fall: 600 }); });
            const tipIn = me.t + deep * .55, hy = t < OUT ? mix(top, tipIn - L, drop) + Math.sin(t / 26) * 1.6 * stir : mix(tipIn - L, swingY, rise), turn = both(part(t, OUT + 60, SWING - 90)), sw = inn(part(t, SWING - 90, SWING + 40), 1.7), a = Math.PI / 2 - 2.75 * turn + 2.35 * sw;
            const cx = X0 + -Math.cos(a) * L * .5 * rise, cy = hy + (t >= OUT ? -Math.sin(a) * L * .5 * rise + L * .5 * rise * (1 - rise) : 0), [X, Y, q] = w.pull(cx, cy, o);
            if (q >= 1)
                return;
            cut(t > SWING - 60, () => { for (let i = 0; i < 22; i++) {
                const u = a + rnd(-.8, .3);
                F.spark(cx + Math.cos(u) * L * .8, cy + Math.sin(u) * L * .8, Math.cos(u + 1.4) * rnd(80, 300), Math.sin(u + 1.4) * rnd(80, 300), E.spark);
            } });
            if (sw > 0 && sw < 1 || (t > SWING - 60 && t < SWING + 150)) {
                const f = 1 - part(t, SWING, SWING + 150);
                g.save();
                g.globalCompositeOperation = 'lighter';
                for (const [z, al] of [[.99, .55], [.9, .3], [.8, .16]]) {
                    g.beginPath();
                    g.arc(cx, cy, L * z, a - 1.5 * f, a);
                    g.strokeStyle = `rgba(${E.rgb}, ${al * f})`;
                    g.lineWidth = 9 * k * f;
                    g.stroke();
                }
                g.restore();
            }
            g.save();
            if (t < OUT + 40) {
                g.beginPath();
                g.rect(v.l - 40, v.t - L * 2, v.w + 80, me.t + 7 - v.t + L * 2);
                g.clip();
            }
            at(g, X, Y, a + q * 5, 1 - .8 * q, 1 - .8 * q, () => { sword(g, L, b); coated(g, L, b, m, t < OUT ? k1 * .8 : 1, t); });
            g.restore();
            if (t > OUT && q <= 0 && often(.7)) {
                const u = rnd(.2, 1);
                F.puff(E.puff, X + Math.cos(a) * L * u, Y + Math.sin(a) * L * u, rnd(-14, 14), rnd(-50, -5), 3 * k, rnd(8, 13) * k, rnd(.2, .4), { a: .6, add: m === 'fire' });
            }
        } };
});
const HOST = { rad: ['#fffdf0', '#ffe39a', '#e0a13c', '#7a4a16'], necro: ['#efe2ff', '#a487d2', '#5a3f8c', '#1f1236'] };
export const spiritGuardians = timed((w) => {
    var _a;
    const { S, F, lo, hi: g, me, view: v, k } = w, m = ((_a = w.opts) === null || _a === void 0 ? void 0 : _a.type) === 'necro' ? 'necro' : 'rad', c = HOST[m], RGB = m === 'rad' ? '255, 214, 110' : '170, 120, 250', N = 6, s = 52 * k, ms = 1340, foes = near(w, me).slice(0, 2), RX = Math.min(me.w * .5 + 52 * k, v.w * .46), RY = me.h * .5 + 58 * k, CUT = [660, 980], cx = Math.max(v.l + RX * .82, Math.min(v.l + v.w - RX * .82, me.x)), cy = Math.max(v.t + RY + s * .3, Math.min(v.t + v.h - RY - s * .3, me.y)), hit = CUT.map(() => once());
    const who = [1, 4], pos = (i, t) => { const a = i / N * TAU - Math.PI / 2 + t / 620, open = out(part(t, 80 + i * 60, 420 + i * 60), 1.8); let x = mix(me.x, cx + Math.cos(a) * RX, open), y = mix(me.y, cy + Math.sin(a) * RY, open), dir = -Math.sin(a) >= 0 ? 1 : -1, cut = 0; const j = who.indexOf(i), p = foes[j]; if (p) {
        const T = CUT[j], z = inn(part(t, T - 170, T), 1.7) * (1 - both(part(t, T + 60, T + 300)));
        x = mix(x, p.x - dir * s * .3, z);
        y = mix(y, p.y - s * .2, z);
        if (part(t, T - 170, T + 60) > 0 && t < T + 200)
            dir = p.x >= me.x ? 1 : -1;
        cut = part(t, T - 50, T + 20) * (1 - part(t, T + 90, T + 280));
    } return { x, y, dir, cut, open }; };
    return { ms, begin() {
            go(w, me, 0, 420, (t) => ({ y: -6 * hump(t, 40, 380), sy: 1 + .07 * hump(t, 40, 380) }), 20);
            dye(w, me, m === 'rad' ? 'brightness(1.35) sepia(.4)' : 'brightness(1.1) saturate(.7) hue-rotate(40deg)', 60, ms + 300, .2, .7);
            for (const [j, p] of foes.entries()) {
                const sx = Math.sign(p.x - me.x) || 1;
                go(w, p, CUT[j], CUT[j] + 420, (t) => { const z = Math.exp(-(t - CUT[j]) / 120); return { x: sx * 16 * z * Math.cos((t - CUT[j]) / 60), y: 6 * z, r: sx * 5 * z }; }, 26);
                dye(w, p, m === 'rad' ? 'brightness(1.7) sepia(.5)' : 'grayscale(.8) brightness(.7)', CUT[j], CUT[j] + 460, .1, .3);
            }
            for (const p of rest(w, ...foes))
                void p;
        }, step(t, o) {
            const l = part(t, 60, 400) * (1 - part(o, 0, 200));
            if (l > 0) {
                lo.strokeStyle = `rgba(${m === 'rad' ? '255, 226, 150' : '180, 140, 240'}, ${.32 * l})`;
                lo.lineWidth = 1.6;
                lo.setLineDash([3, 9]);
                lo.lineDashOffset = -t / 26;
                lo.beginPath();
                lo.ellipse(cx, cy, RX, RY, 0, 0, TAU);
                lo.stroke();
                lo.setLineDash([]);
            }
            for (let i = 0; i < N; i++) {
                const p = pos(i, t);
                if (p.open <= 0)
                    continue;
                const [X, Y, q] = w.pull(p.x, p.y, o);
                if (q >= 1)
                    continue;
                const z = (.35 + .65 * p.open) * (1 - .8 * q);
                F.light(lo, X, Y, s * .8 * z, .4, m === 'rad' ? '255, 220, 130' : '150, 100, 230');
                g.save();
                g.globalAlpha = (m === 'rad' ? .96 : .9) * Math.min(1, p.open * 3);
                warder(g, Array.from({ length: 13 }, (_, j) => { const b = pos(i, Math.max(60 + i * 60, t - j * 24)), l = w.pull(b.x, b.y, o - j * 6); return ([l[0], l[1]]); }), s * z * (1 + .35 * p.cut), RGB, Math.min(1, p.open * 3));
                g.restore();
                if (often(.12))
                    F.spark(X, Y + s * .2, rnd(-20, 20), rnd(10, 60), m, { life: rnd(.3, .5), fall: 40 });
            }
            for (const [j, p] of foes.entries())
                hit[j](t >= CUT[j], () => { for (let i = 0; i < 20; i++) {
                    const a = rnd(0, TAU);
                    F.spark(p.x, p.y, Math.cos(a) * rnd(60, 280), Math.sin(a) * rnd(50, 200), m, { life: rnd(.25, .5) });
                } shove(S, p, { push: 4, far: 80, list: rest(w, p) }); });
            for (const [j, p] of foes.entries()) {
                const u = part(t, CUT[j], CUT[j] + 260), sx = Math.sign(p.x - me.x) || 1;
                if (u > 0 && u < 1) {
                    const h = p.h * .62;
                    g.beginPath();
                    g.moveTo(p.x - sx * h, p.y - h);
                    g.quadraticCurveTo(p.x + sx * h * .4, p.y - h * .2, p.x + sx * h * .7, p.y + h);
                    g.quadraticCurveTo(p.x + sx * h * .1, p.y, p.x - sx * h, p.y - h);
                    g.fillStyle = `rgba(255, 255, 246, ${1 - u})`;
                    g.fill();
                    g.strokeStyle = c[2];
                    g.lineWidth = 1.6 * (1 - u);
                    g.stroke();
                }
            }
        } };
});
