// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/sorcerer-far.js
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { ghosts } from '../holds/world.js';
import { foe } from '../holds/first.js';
import { card, carry } from '../ways.js';
import { often, timed, times } from './circle1-draw.js';
import { BRASS, DARK, feeler, FLESH, gear, hoop, ink, line, moon, poly, sickle, spring, stalk, toy } from './sorcerer-draw.js';
import { dent } from './trace.js';
import { above, at, behind, beyond, burst, faraway, hash, near, once, over, pose, rest, ride, rim, rival, swell, TAU } from './sorcerer-craft.js';
export const mindSpeech = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, p = foe(w, 130 * k), OUT = [90, 420], FLY = [380, 780], SINK = [780, 940], SYNC = [940, 1520], do1 = once(), lift = 62 * k;
    let n;
    const place = (t) => { const q = both(over(t, FLY)), o = out(over(t, OUT), 2); return { x: mix(me.x, p.x, q), y: mix(me.y - lift * o, p.y - lift * .5 * (1 - over(t, SINK)), q) - Math.sin(q * Math.PI) * 26 * k, s: mix(1, .6, o) * (1 - .75 * inn(over(t, SINK))) }; };
    return { ms: 1540, begin() {
            n = ghosts(w, me)[0];
            if (n)
                n.style.opacity = '0';
            S.move(me.el, [{ transform: 'none', filter: 'none' }, { transform: 'scale(.96)', filter: 'brightness(1.3) hue-rotate(-20deg)', offset: .4 }, { transform: 'none', filter: 'none' }], { duration: 480, easing: 'ease-in-out' });
            const same = (t) => { const q = part(t, SYNC[0], SYNC[1]), e = Math.sin(q * Math.PI); return { transform: pose(0, 5 * k * Math.abs(Math.sin(q * TAU)) * e, 6 * Math.sin(q * TAU * 1.5) * e, 1 + .02 * e), filter: `brightness(${(1 + .2 * e).toFixed(2)})` }; };
            for (const x of new Set([me.el, p.el]))
                ride(w, x, SYNC[0], SYNC[1], same, 40);
        }, step(t) {
            if (t < SINK[1]) {
                const q = place(t), a = over(t, OUT) * (1 - part(t, SINK[0] + 60, SINK[1])), W = me.w * q.s * .5 + 9 * k, H = me.h * q.s * .5 + 9 * k;
                if (n) {
                    n.style.opacity = (.78 * a).toFixed(2);
                    n.style.transform = pose(q.x - me.x, q.y - me.y, Math.sin(t / 120) * 3, q.s);
                    n.style.filter = 'sepia(1) hue-rotate(255deg) saturate(2.4) brightness(1.25)';
                }
                F.light(lo, q.x, q.y, W * 1.7, .5 * a, '255, 130, 210');
                for (const [lw, c] of ([[5, 'rgba(162, 72, 127, .55)'], [1.8, '#ffd3ea']])) {
                    g.globalAlpha = a;
                    g.strokeStyle = c;
                    g.lineWidth = lw;
                    g.beginPath();
                    for (let i = 0; i <= 40; i++) {
                        const b = i / 40 * TAU, z = 1 + .05 * Math.sin(b * 5 + t / 70) + .04 * Math.sin(b * 3 - t / 95);
                        g.lineTo(q.x + Math.cos(b) * W * z, q.y + Math.sin(b) * H * z);
                    }
                    g.closePath();
                    g.stroke();
                }
                g.globalAlpha = 1;
                if (t > FLY[0] && often(1.3))
                    F.spark(q.x + rnd(-W, W) * .8, q.y + rnd(-H, H) * .8, (me.x - p.x) * .3, (me.y - p.y) * .3, 'psy', { life: rnd(.25, .5), fall: 0 });
            }
            if (t >= SINK[0] + 60)
                do1('in', () => { for (let i = 20; i--;) {
                    const [x, y, nx, ny] = rim(p, i / 20, 16 * k), d = F.spark(x, y, nx * 30, ny * 30, 'psy', { life: .34, fall: 0, r: rnd(.8, 1.7) });
                    d.to = { x: p.x, y: p.y, k: 90 };
                } });
            if (t >= SINK[1])
                do1('sync', () => n === null || n === void 0 ? void 0 : n.remove());
            if (t > SYNC[0] && t < SYNC[1]) {
                const e = Math.sin(over(t, SYNC) * Math.PI);
                for (const x of [me, p])
                    F.light(lo, x.x, x.y, x.w * .75, .3 * e, '255, 130, 210');
            }
        } };
});
export const eyeStalks = timed((w) => {
    var _a;
    const { S, F, lo, hi: g, me, view: v, k } = w, GROW = [40, 700], SEEN = 1500, BACK = [2500, 2960], p = ((_a = near(w, 190 * k).filter((x) => x.d > 90 * k)[0]) === null || _a === void 0 ? void 0 : _a.p) || rival(w, 130), X = p.x, Y = p.y, do1 = once();
    const eyes = Array.from({ length: 6 }, (_, i) => { const q = [.9, .02, .14, .79, .25, .68][i], [x, y, nx, ny] = rim(me, q, 0), L = (34 + 20 * hash(i * 3)) * k, up = Math.max(ny, -.95) - .35; return { x, y, ex: x + nx * L * 1.05, ey: Math.max(v.t + 14 * k, y + up * L), r: (8.5 + 3 * hash(i + 4)) * k, T: i * 70, s: i * 1.9 }; });
    return { ms: 2980, begin() {
            ride(w, me.el, 0, 2900, (t) => { const q = swell(t, 0, 300, 2440, 2880); return { transform: pose(Math.sin(t / 210) * 1.4 * q, 0, Math.sin(t / 280) * 1.2 * q, 1 + .025 * q) }; }, 50);
            if (p.el !== me.el)
                S.move(p.el, [{ transform: 'none' }, { transform: 'translateY(5px) scale(.97)', offset: .15 }, { transform: 'translateY(4px) scale(.98)', offset: .8 }, { transform: 'none' }], { delay: SEEN, duration: BACK[1] - SEEN, easing: 'ease-out' });
        }, step(t) {
            const seen = both(part(t, SEEN, SEEN + 260)), a = 1 - both(part(t, BACK[0], BACK[1]));
            if (t > 620 && a > 0)
                for (let i = 0; i < 3; i++) {
                    const u = (t / 900 + i / 3) % 1, W = p.w * .3;
                    g.globalAlpha = a * (.1 + .16 * (1 - seen)) * Math.sin(u * Math.PI);
                    g.strokeStyle = '#dff6ff';
                    g.lineWidth = 1.5;
                    g.beginPath();
                    for (let j = 0; j <= 10; j++) {
                        const z = j / 10;
                        g.lineTo(X + (z - .5) * W * 2 + Math.sin(z * 9 + t / 70 + i) * 3 * k, p.t + 4 - u * 46 * k + Math.sin(z * 5 - t / 90) * 3 * k);
                    }
                    g.stroke();
                    g.globalAlpha = 1;
                }
            if (seen > 0 && a > 0) {
                F.light(lo, X, Y, p.w * .7, .42 * seen * a, '125, 224, 208');
                const y = p.el === me.el ? 0 : 4 * k * seen * a;
                for (const n of [-1, 1])
                    dent(g, 'boot', X + n * 17 * k, Y + n * 3 * k + y, 19 * k, n * .14, seen * a, '143, 230, 214');
            }
            const back = both(over(t, BACK));
            let hot = 0;
            for (const e of eyes) {
                const q = Math.min(1.08, spring(part(t, GROW[0] + e.T, GROW[1] + e.T))) * (1 - back);
                if (q <= .03)
                    continue;
                const sw = Math.sin(t / 250 + e.s) * 7 * k, tx = mix(e.x, e.ex + sw, q), ty = mix(e.y, e.ey + Math.cos(t / 280 + e.s) * 4 * k, q), look = both(part(t, SEEN - 420 + e.T * .8, SEEN - 180 + e.T * .8)), aim = Math.atan2(Y - ty, X - tx), wild = Math.floor(t / 420 + e.s) * 2.4 + e.s, lx = mix(Math.cos(wild), Math.cos(aim), look), ly = mix(Math.sin(wild), Math.sin(aim), look);
                hot = Math.max(hot, look);
                stalk(g, line(9, (u) => [mix(e.x, tx, u) + Math.sin(u * 3.1) * sw * .7, mix(e.y, ty, u ** 1.2)]), e.r * Math.min(1, q * 1.3), lx, ly, clamp(q * 1.6 - .6) * (1 - .3 * look));
            }
            if (hot > .9 && t < SEEN + 400)
                do1('spot', () => burst(w, X, Y, 14, 'mana', 150, { fall: 0 }));
        } };
});
export const jellyFly = timed((w) => {
    const { S, F, me, view: v, k } = w, HIT = 1500, m = me.x < v.x ? 1 : -1, high = me.t - v.t < 60 * k, H = high ? Math.min(150 * k, (v.t + v.h - me.t) * .4) : above(w, 74 * k), X = m * Math.min(70 * k, v.w * .2), PUFF = [230, 540, 850];
    const kick1 = (t) => PUFF.reduce((s, T) => s + (t > T ? (1 - Math.exp(-(t - T) / 75)) * .36 : 0), 0), up = (t) => { const n = kick1(t) - .05 * Math.max(0, t - PUFF[0]) / 1000; return n * (1 - both(part(t, 1130, HIT))); }, bell = (t) => PUFF.reduce((s, T) => s + Math.sin(part(t, T - 90, T + 40) * Math.PI) - .6 * Math.sin(part(t, T + 40, T + 230) * Math.PI), 0) * (t < 1150 ? 1 : 0);
    const legs = Array.from({ length: 9 }, (_, i) => ({ x: (i - 4) / 4.4, L: (34 + 30 * hash(i * 5)) * k, s: i * 1.3 }));
    return carry(w, HIT, { shade: .4,
        pose: (t) => { const u = up(t), b = bell(t); return { x: X * both(part(t, 200, 900)) * (1 - both(part(t, 1100, HIT))), y: high ? H * both(part(t, 30, 260)) * (1 - Math.min(1, kick1(t) * .95)) * (1 - both(part(t, 1130, HIT))) : -H * u, up: Math.min(1, u) * .5, r: m * 5 * Math.sin(t / 240) * u, sx: 1 - .1 * b, sy: 1 + .12 * b }; },
        under(g, t) {
            const q = both(part(t, 40, 260)) * (1 - inn(part(t, 1280, HIT))), b = bell(t);
            if (q <= 0)
                return;
            const l = g.createRadialGradient(0, 0, 0, 0, 0, me.w * .9);
            l.addColorStop(0, `rgba(255, 150, 215, ${.42 * q})`);
            l.addColorStop(1, 'rgba(255, 150, 215, 0)');
            g.fillStyle = l;
            g.fillRect(-me.w, -me.w, me.w * 2, me.w * 2);
            for (const e of legs)
                feeler(g, line(9, (u) => [e.x * me.w * .46 * (1 - .3 * u * (.5 + .5 * b)) + Math.sin(t / 120 + e.s - u * 3.4) * 7 * k * u, me.h * .44 + e.L * u * q * (1 + .4 * Math.max(0, b))]), 4.4 * k);
            g.beginPath();
            g.roundRect(-me.w / 2 - 4, -me.h / 2 - 4, me.w + 8, me.h + 8, 14);
            g.strokeStyle = `rgba(255, 178, 226, ${.85 * q})`;
            g.lineWidth = 3;
            g.stroke();
        },
        step(t, p) { for (const T of PUFF)
            if (t > T && t < T + 90)
                for (let i = times(3); i--;)
                    F.spark(me.x + p.x + rnd(-.4, .4) * me.w, me.y + p.y + me.h * .5, rnd(-50, 50), rnd(90, 210), 'psy', { life: rnd(.25, .5), fall: 0, r: rnd(.8, 1.8) }); },
        land: () => { press(S, me.el, .5); shove(S, me, { push: 5, far: 90, list: rest(w) }); },
    });
});
export const gillSwim = timed((w) => {
    const { S, F, me, view: v, k } = w, HIT = 1520, m = me.x < v.x ? 1 : -1, X = m * Math.min(v.w * .56, Math.abs((m > 0 ? v.l + v.w : v.l) - me.x) - me.w * .35), GO = [240, 1430];
    const deep = me.t - v.t < 50 * k ? 84 * k : 0;
    const go = (t) => both(over(t, GO)), where = (t) => { const q = go(t), a = q * TAU; return { x: X * (1 - Math.cos(a)) * .5, y: deep * Math.sin(q * Math.PI) + Math.sin(a) * -34 * k + Math.sin(a * 3) * 9 * k }; };
    return carry(w, HIT, { shade: 0,
        pose: (t) => { const p = where(t), n = where(t + 16), dx = n.x - p.x, sp = Math.min(1, Math.abs(dx) / 5), q = go(t); return { ...p, up: .22 * Math.sin(q * Math.PI) ** .5, r: Math.sin(t / 62) * 4.2 * sp + clamp((n.y - p.y) * 2.2 * Math.sign(dx || 1), -10, 10), sx: 1 + .07 * sp, sy: 1 - .07 * sp + .02 * Math.sin(t / 31) * sp }; },
        under(g, t) {
            const q = both(part(t, 20, 230)) * (1 - both(part(t, 1380, HIT))), W = me.w / 2, H = me.h / 2, back = go(t) > .5 ? -m : m;
            if (q <= 0)
                return;
            for (const y of [-1, 1])
                for (let i = 0; i < 15; i++) {
                    const u = (i + .5) / 15, x = mix(-W + 6, W - 6, u), a = Math.sin(t / 48 - u * 7 * back) * .75 - back * .35;
                    at(g, x, y * (H - 2), y > 0 ? a : Math.PI - a, 1, 1, () => { g.beginPath(); g.moveTo(-2.4 * k, 0); g.quadraticCurveTo(-1.5 * k, 9 * k * q, 0, (12 + 4 * hash(i + y)) * k * q); g.quadraticCurveTo(2 * k, 8 * k * q, 2.4 * k, 0); g.closePath(); ink(g, FLESH[1], 1, FLESH[3]); });
                }
            for (const s of [-1, 1])
                for (let i = 0; i < 3; i++) {
                    const o = q * (.55 + .45 * Math.sin(t / 95 - i * .8));
                    at(g, s * (W + 1), (i - 1) * H * .5, 0, s, 1, () => { g.beginPath(); g.moveTo(-3, -6 * k); g.quadraticCurveTo((9 + 8 * o) * k, -1 * k, -3, 8 * k); g.quadraticCurveTo((3 + 3 * o) * k, 1 * k, -3, -6 * k); g.closePath(); ink(g, i % 2 ? FLESH[1] : FLESH[0], 1.3, FLESH[3]); });
                }
            g.beginPath();
            g.roundRect(-W - 2.5, -H - 2.5, me.w + 5, me.h + 5, 12);
            g.strokeStyle = `rgba(150, 220, 240, ${.8 * q})`;
            g.lineWidth = 2.4;
            g.stroke();
        },
        step(t, p) { const q = go(t); if (q > .02 && q < .98)
            for (let i = times(1.5); i--;)
                F.dot('d', me.x + p.x + rnd(-.45, .45) * me.w, me.y + p.y + rnd(-.4, .5) * me.h, rnd(-20, 20), rnd(-70, -20), { r: rnd(1.6, 4) * k, c: ['#eafaff', '#7cc4e4'], life: rnd(.35, .7), fall: -60, drag: 1 }); },
        land: () => { press(S, me.el, .6); burst(w, me.x, me.t + me.h, 16, 'water', 190); shove(S, me, { push: 5, far: 90, list: rest(w) }); },
    });
});
export const slickBody = timed((w) => {
    var _a;
    const { S, F, me, view: v, k } = w, HIT = 1500, p = ((_a = near(w, 260 * k).filter((x) => Math.abs(x.p.x - me.x) > me.w * .5)[0]) === null || _a === void 0 ? void 0 : _a.p) || rival(w, 120), m = Math.sign(p.x - me.x) || 1, low = me.t + me.h + 5 * k, MELT = [40, 270], OUT = [270, 560], SWELL = [560, 760], AGAIN = [860, 1010], BACK = [1010, 1290], UP = [1290, HIT], X = clamp(p.x + m * (p.w * .5 + me.w * .32), v.l + me.w * .4, v.l + v.w - me.w * .4) - me.x;
    const flat = (t) => both(over(t, MELT)) * (1 - spring(over(t, SWELL)) * (t < AGAIN[0] ? 1 : 1 - both(over(t, AGAIN)))) * (1 - spring(over(t, UP))), where = (t) => X * both(over(t, OUT)) * (1 - both(over(t, BACK)));
    const beads = Array.from({ length: 12 }, (_, i) => ({ q: hash(i * 3), r: (3 + 5 * hash(i + 7)) * k, s: i * 2.1 }));
    return carry(w, HIT, { shade: 0,
        pose: (t) => { const f = flat(t), move = Math.sin(over(t, OUT) * Math.PI) + Math.sin(over(t, BACK) * Math.PI), wob = Math.sin(t / 34) * .05 * (part(t, SWELL[0], SWELL[0] + 60) * (1 - part(t, SWELL[1], AGAIN[0])) + part(t, UP[0], UP[0] + 40)); return { x: where(t), y: (low - me.y) * f, sx: 1 + .22 * f + .35 * move + wob, sy: mix(1, .13, f) - wob }; },
        under(g, t) {
            const q = both(over(t, MELT)) * (1 - both(part(t, 1420, HIT)));
            if (q <= 0)
                return;
            const W = me.w / 2 + 5 * k, f = flat(t), H = me.h / 2 + mix(5, 26, f) * k;
            g.beginPath();
            for (let i = 0; i <= 44; i++) {
                const a = i / 44 * TAU, c = Math.cos(a), s = Math.sin(a), z = 1 + .045 * Math.sin(a * 6 + t / 80) + .03 * Math.sin(a * 4 - t / 60), n = .5;
                g.lineTo(Math.sign(c) * Math.abs(c) ** n * W * z, Math.sign(s) * Math.abs(s) ** n * H * z);
            }
            g.closePath();
            g.globalAlpha = q;
            const l = g.createLinearGradient(0, -H, 0, H);
            l.addColorStop(0, '#f7c4e6');
            l.addColorStop(.5, '#c96fae');
            l.addColorStop(1, '#8a3d74');
            ink(g, l, 1.6, FLESH[3]);
            for (const b of beads) {
                g.beginPath();
                g.arc(mix(-W, W, b.q) * .92, (b.s % 2 > 1 ? 1 : -1) * H * .94, b.r * .5, 0, TAU);
                g.fillStyle = 'rgba(255, 240, 250, .8)';
                g.fill();
            }
            g.globalAlpha = 1;
        },
        step(t, q) {
            const g = w.hi, x = me.x + q.x, a = q.sx > 1.25 || (t > OUT[0] && t < BACK[1]) ? 1 : 0;
            if (!a)
                return;
            const from = t < OUT[1] + 140 ? me.x : t > BACK[0] ? me.x + X : null;
            if (from !== null) {
                const z = Math.abs(x - from), th = clamp(1 - z / (190 * k));
                for (let i = 0; i < 3; i++) {
                    const y = low + (i - 1) * 4 * k;
                    if (z > 14 && th > .05) {
                        g.strokeStyle = i % 2 ? '#f7c4e6' : '#c96fae';
                        g.lineWidth = 3.4 * th * k;
                        g.lineCap = 'round';
                        g.beginPath();
                        g.moveTo(from, y);
                        g.quadraticCurveTo((from + x) / 2, y + 12 * k, x, y);
                        g.stroke();
                    }
                }
            }
            if (often(.9))
                F.dot('d', x + rnd(-.6, .6) * me.w, low, rnd(-30, 30), rnd(-20, 30), { r: rnd(1.4, 3.4) * k, c: ['#f7c4e6', '#a2487f'], life: rnd(.25, .5), fall: 90 });
        },
        land: () => press(S, me.el, .5),
    });
});
export const evenScales = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = w.list.filter((q) => q.el !== me.el && card(q)).sort((a, b) => { const f = (q) => Math.abs(q.y - me.y) * 3 + Math.abs(Math.abs(q.x - me.x) - Math.max(110 * k, me.w * 1.1)); return f(a) - f(b); })[0] || me, m = p.x >= me.x ? 1 : -1;
    const CLICK = 780, OPEN = [30, 260], SHUT = [1130, 1420], px = (me.x + p.x) / 2, py = Math.max(v.t + 20 * k, Math.min(me.t, p.t) - 40 * k), L = Math.max(60 * k, Math.abs(p.x - me.x) / 2), do1 = once(), A = Math.min(15 * k, L * .3);
    const tilt = (t) => (t >= CLICK ? .1 * Math.exp(-(t - CLICK) / 40) * Math.cos((t - CLICK) / 14) : (1 + .22 * Math.sin(t / 70)) * Math.sin(part(t, 180, CLICK) * Math.PI * 1.5 + .001) * both(part(t, 160, 330)));
    return { ms: 1450, begin() {
            for (const [q, s] of (p.el === me.el ? [[me, 1]] : [[me, 1], [p, -1]]))
                ride(w, q.el, 100, SHUT[1], (t) => { const u = tilt(t) * s * (1 - over(t, SHUT)), hang = swell(t, 100, 300, SHUT[0], SHUT[1]); return { transform: pose(0, A * u - 3 * hang, 3 * u * m, 1 + .02 * hang), filter: `brightness(${(1 - .18 * u * (u > 0 ? 1 : -.6) + (t > CLICK ? .25 * Math.exp(-(t - CLICK) / 160) : 0)).toFixed(2)})` }; }, 80);
        }, step(t) {
            const o = spring(over(t, OPEN)) * (1 - inn(over(t, SHUT), 1.7)), u = tilt(t);
            if (o < .02)
                return;
            const a = Math.atan2(A * u, L) * m, len = L * o, turn = t < CLICK ? u * 1.1 : 0;
            for (const [q, s] of ([[me, 1], [p, -1]])) {
                const x = px + (q === me ? -m : m) * len * Math.cos(a), y = py + s * A * u, dy = A * u * s;
                for (const e of [-1, 1]) {
                    const cx = mix(q.x, q.x + e * q.w * .4, o), cy = q.t + dy + 3;
                    for (const [lw, c] of ([[3.4, BRASS[3]], [1.6, BRASS[1]]])) {
                        g.strokeStyle = c;
                        g.lineWidth = lw;
                        g.setLineDash([5 * k, 2.6 * k]);
                        g.beginPath();
                        g.moveTo(x, y);
                        g.lineTo(cx, mix(y, cy, o));
                        g.stroke();
                        g.setLineDash([]);
                    }
                }
                g.beginPath();
                g.arc(x, y, 4.6 * k * o, 0, TAU);
                ink(g, BRASS[0], 1.3, BRASS[3]);
            }
            at(g, px, py, a, 1, 1, () => { g.beginPath(); g.moveTo(-len, -3 * k); g.quadraticCurveTo(-len * .4, -4 * k, 0, -9 * k); g.quadraticCurveTo(len * .4, -4 * k, len, -3 * k); g.lineTo(len, 3 * k); g.quadraticCurveTo(0, 6 * k, -len, 3 * k); g.closePath(); const l = g.createLinearGradient(0, -8 * k, 0, 6 * k); l.addColorStop(0, BRASS[0]); l.addColorStop(.5, BRASS[1]); l.addColorStop(1, BRASS[2]); ink(g, l, 1.6, BRASS[3]); });
            at(g, px, py, 0, o, o, () => gear(g, 17 * k, 12, turn));
            const fall = inn(part(t, CLICK - 90, CLICK), 2.2);
            at(g, px + 6 * k, py - 32 * k * o, mix(-.75, .02, fall), o, o, () => { g.beginPath(); g.moveTo(-4 * k, 0); g.lineTo(4 * k, 0); g.lineTo(3 * k, 11 * k); g.lineTo(-1 * k, 18 * k); g.lineTo(-4 * k, 10 * k); g.closePath(); ink(g, '#dfe7f2', 1.4, BRASS[3]); g.beginPath(); g.arc(0, 0, 3.6 * k, 0, TAU); ink(g, BRASS[1], 1.2, BRASS[3]); });
            if (t >= CLICK)
                do1('click', () => { burst(w, px, py - 14 * k, 22, 'steel', 240); shove(S, { x: px, y: py }, { push: 4, far: 260, ms: 170, list: rest(w, p) }); });
            if (t > CLICK && t < CLICK + 300) {
                const q = part(t, CLICK, CLICK + 300);
                g.strokeStyle = `rgba(255, 240, 184, ${.7 * (1 - q)})`;
                g.lineWidth = 1.6;
                g.beginPath();
                g.moveTo(px - L * (1 + q), py);
                g.lineTo(px + L * (1 + q), py);
                g.stroke();
            }
        } };
});
export const bastion = timed((w) => {
    var _a;
    const { S, F, lo, hi: g, me, k } = w, n = clamp(Number((_a = w.opts) === null || _a === void 0 ? void 0 : _a.n) || 3, 1, 5), SPIN = 330, GAP = 150, LOCK = (i) => SPIN + i * GAP, ALL = LOCK(n - 1), HIT = ALL + 300, SHUT = [HIT + 240, HIT + 470], rx = me.w * .5 + 14 * k, do1 = once();
    const rings = Array.from({ length: n }, (_, i) => ({ a: n < 2 ? .16 : mix(-.62, .62, i / (n - 1)), R: rx + (6 + i * 5) * k, tilt: (.36 + .16 * (i % 2)) * Math.min(1, 90 * k / rx), s: rnd(.011, .016) * (i % 2 ? -1 : 1), p: i * 1.3 })), [sx, sy] = beyond(w, 70), hitA = Math.atan2(sy - me.y, sx - me.x), hx = me.x + Math.cos(hitA) * (rx + 8 * k), hy = me.y + Math.sin(hitA) * (me.h * .5 + 20 * k);
    return { ms: SHUT[1] + 30, begin() {
            ride(w, me.el, 0, SHUT[1] + 20, (t) => { let c = 0; for (let i = 0; i < n; i++)
                c += t > LOCK(i) ? Math.exp(-(t - LOCK(i)) / 45) : 0; const h = t > HIT ? Math.exp(-(t - HIT) / 60) : 0; return { transform: pose(-Math.cos(hitA) * 3 * h, -Math.sin(hitA) * 3 * h + 2 * c, 0, 1 - .025 * c), filter: `brightness(${(1 + .3 * c).toFixed(2)})` }; }, 70);
        }, step(t) {
            const born = spring(part(t, 0, 260)), shut = both(over(t, SHUT)), dip = t > HIT ? Math.exp(-(t - HIT) / 90) * Math.cos((t - HIT) / 24) : 0;
            const draw = (side) => rings.forEach((r, i) => { const T = LOCK(i), lock = both(part(t, T - 200, T)), free = Math.cos(r.p + t * r.s), ry = r.R * mix(free * .9, r.tilt, lock), a = mix(r.a + t * r.s * .16, r.a, lock) + dip * .07 * (i % 2 ? -1 : 1), z = born * (1 - .16 * shut); g.globalAlpha = Math.min(1, born * 1.5) * (1 - inn(shut, 2)); at(g, me.x, me.y, 0, z, z, () => hoop(g, r.R, mix(ry, me.h * .5, shut), a * (1 - shut), side, 6 * k, t > T ? Math.exp(-(t - T) / 160) : 0)); g.globalAlpha = 1; });
            F.light(lo, me.x, me.y, rx * 1.6, .2 * born * (1 - shut), '255, 214, 130');
            behind(w, g, [me], () => draw(-1));
            draw(1);
            rings.forEach((r, i) => { if (t >= LOCK(i))
                do1('l' + i, () => { for (const s of [-1, 1])
                    burst(w, me.x + s * Math.cos(r.a) * r.R, me.y + s * Math.sin(r.a) * r.R, 8, 'steel', 170); }); });
            const q = part(t, HIT - 210, HIT), f = part(t, HIT, HIT + 360);
            if (q > 0 && f < 1) {
                const x = q < 1 ? mix(sx, hx, inn(q, 1.3)) : hx + Math.cos(hitA + .8) * 150 * k * f, y = q < 1 ? mix(sy, hy, inn(q, 1.3)) : hy + Math.sin(hitA + .8) * 90 * k * f + 210 * k * f * f;
                g.globalAlpha = 1 - part(f, .6, 1);
                at(g, x, y, q < 1 ? hitA + Math.PI : hitA + Math.PI + f * 9, 1, 1, () => { poly(g, [[-26 * k, -2.4 * k], [0, -5 * k], [8 * k, 0], [0, 5 * k], [-26 * k, 2.4 * k]], true); ink(g, '#e4ebf5', 1.4, DARK); g.fillStyle = '#6a4426'; g.fillRect(-38 * k, -2.6 * k, 13 * k, 5.2 * k); });
                g.globalAlpha = 1;
            }
            if (t >= HIT)
                do1('hit', () => { for (let i = 26; i--;) {
                    const b = hitA + rnd(-1.2, 1.2), z = rnd(80, 380);
                    F.spark(hx, hy, Math.cos(b) * z, Math.sin(b) * z, 'steel', { life: rnd(.2, .5) });
                } shove(S, me, { push: 6, far: 100, list: rest(w) }); });
        } };
});
export const orderTrance = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, down = v.t + v.h - me.t - me.h > 70 * k, L = Math.min(124 * k, (down ? v.t + v.h - me.t - me.h : me.t - v.t) - 20 * k), y0 = down ? me.t + me.h - 2 : me.t + 2, sgn = down ? 1 : -1, OUT = [120, 560], T0 = 640, HALF = 640, TICK = [0, 1, 2].map((i) => T0 + HALF * (i + .5)), LAST = T0 + HALF * 3, STILL = LAST + HALF * .5 + 120, GONE = [STILL + 60, STILL + 380], END = GONE[1] + 60, do1 = once(), MAX = .66;
    const ang = (t) => { const u = Math.max(0, t - T0) / HALF; return t > LAST ? -MAX * .62 * (1 - out(part(t, LAST, STILL), 1.6)) * Math.cos(part(t, LAST, STILL) * Math.PI * .5) : MAX * (1 - .127 * u) * Math.cos(u * Math.PI); };
    const mess = (t) => both(part(t, 0, 420)) * (1 - TICK.reduce((n, T, i) => n + [.42, .34, .24][i] * out(part(t, T, T + 300), 2.4), 0));
    return { ms: END, begin() {
            w.list.forEach((p, i) => {
                if (p.el === me.el)
                    return;
                const s = hash(i) * 6, x0 = (hash(i + 9) - .5) * 15, y1 = (hash(i + 19) - .5) * 13, r0 = (hash(i + 29) - .5) * 13;
                ride(w, p.el, 0, STILL, (t) => { const m = mess(t), beat = TICK.reduce((n, T) => n + (t >= T ? Math.sin(part(t, T, T + 280) * Math.PI) : 0), 0); return { transform: pose((x0 + Math.sin(t / 330 + s) * 2) * m, (y1 + Math.cos(t / 290 + s) * 2) * m + 1.8 * beat, (r0 + Math.sin(t / 370 + s) * 1.2) * m), filter: `brightness(${(1 + (t > TICK[2] ? .26 : .1) * beat).toFixed(2)})` }; }, 84);
            });
            ride(w, me.el, 0, STILL, (t) => { const beat = TICK.reduce((n, T) => n + (t >= T ? Math.sin(part(t, T, T + 260) * Math.PI) : 0), 0); return { transform: pose(0, -1.5 * beat * sgn, 0, 1 + .02 * beat), filter: `brightness(${(1 + .22 * beat).toFixed(2)})` }; }, 60);
        }, step(t) {
            const o = both(over(t, OUT)) * (1 - both(over(t, GONE)));
            if (o < .02)
                return;
            const a = t < T0 ? MAX * both(part(t, OUT[0], T0 - 40)) : ang(t), len = L * o, x = me.x + Math.sin(a) * len, y = y0 + Math.cos(a) * len * sgn;
            if (t > TICK[2]) {
                const q = part(t, TICK[2], TICK[2] + 760), e = both(Math.min(1, q * 1.6));
                g.strokeStyle = `rgba(255, 232, 160, ${.7 * (1 - part(q, .55, 1))})`;
                g.lineWidth = 1.6;
                for (const yy of new Set(w.list.filter(card).map((p) => Math.round(p.t + p.h)))) {
                    g.beginPath();
                    g.moveTo(mix(me.x, v.l + 4, e), yy + 2);
                    g.lineTo(mix(me.x, v.l + v.w - 4, e), yy + 2);
                    g.stroke();
                }
            }
            behind(w, g, [me], () => { for (const [lw, c] of ([[6 * k, BRASS[3]], [3.2 * k, BRASS[1]], [1.1 * k, BRASS[0]]])) {
                g.strokeStyle = c;
                g.lineWidth = lw;
                g.lineCap = 'round';
                g.beginPath();
                g.moveTo(me.x, y0 - 8 * sgn);
                g.lineTo(x, y);
                g.stroke();
            } });
            F.light(lo, x, y, 50 * k, .4 * o, '255, 214, 130');
            at(g, x, y, -a * sgn, o, o, () => { g.beginPath(); g.arc(0, 0, 19 * k, 0, TAU); const l = g.createRadialGradient(-7 * k, -8 * k, 1, 0, 0, 20 * k); l.addColorStop(0, '#fffbe6'); l.addColorStop(.4, BRASS[1]); l.addColorStop(1, BRASS[2]); ink(g, l, 1.8, BRASS[3]); gear(g, 10.5 * k, 8, -a * 1.4, [BRASS[0], BRASS[0], BRASS[1], BRASS[3]]); });
            TICK.forEach((T, i) => { if (t >= T)
                do1('t' + i, () => burst(w, x, y, 6 + i * 5, 'steel', 90 + 40 * i)); });
        } };
});
export const cavalcade = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 1700, s = 40 * k, V = v.w * .5 / 760, KEY = [40, 330], do1 = once(), kin = w.list.filter((p) => p.el !== me.el && card(p));
    const rows = [...new Set(kin.concat(me).map((p) => Math.round(p.t)))].filter((y) => y - v.t > s * .7).sort((a, b) => Math.abs(a - me.t) - Math.abs(b - me.t)).slice(0, 5), run = rows.flatMap((y, i) => [-1, 1].map((d) => ({ y, d, T: 230 + i * 85 + (d > 0 ? 0 : 45), x0: me.x + d * 14 * k }))), HOP = 210;
    const at1 = (r, x) => r.T + HOP + Math.max(0, (x - r.x0) * r.d - 26 * k) / V;
    const jobs = kin.map((p, i) => { const r = run.filter((q) => Math.abs(q.y - p.t) < 12 && (p.x - me.x) * q.d >= -20)[0] || run.filter((q) => (p.x - me.x) * q.d >= -20).sort((a, b) => Math.abs(a.y - p.t) - Math.abs(b.y - p.t))[0]; return { p, r, T: r ? Math.min(ms - 330, at1(r, p.x)) : 700, a: (hash(i) > .5 ? 1 : -1) * mix(3, 7, hash(i + 5)), on: false }; });
    return { ms, begin() {
            for (const j of jobs)
                ride(w, j.p.el, 0, j.T + 260, (t) => { const q = both(part(t, 0, 200)), fix = t >= j.T ? spring(part(t, j.T, j.T + 230)) : 0, n = q * (1 - fix), hit = t >= j.T ? Math.exp(-(t - j.T) / 50) : 0; return { transform: pose(0, 5 * n + 4 * hit, j.a * n), filter: `brightness(${(1 - .34 * n + (t >= j.T ? .45 * Math.sin(part(t, j.T, j.T + 250) * Math.PI) : 0)).toFixed(2)}) saturate(${(1 - .4 * n).toFixed(2)})` }; }, 54);
            ride(w, me.el, 0, 520, (t) => { const q = both(over(t, KEY)); return { transform: `rotate(${(q * 360).toFixed(1)}deg) scale(${(1 + .08 * Math.sin(over(t, KEY) * Math.PI)).toFixed(3)})`, zIndex: 6 }; }, 40);
        }, step(t) {
            for (const r of run) {
                const u = t - r.T;
                if (u < 0)
                    continue;
                const q = part(u, 0, HOP), go = Math.max(0, u - HOP) * V, x = mix(me.x, r.x0, q) + r.d * go, y = mix(me.y, r.y, q) - Math.sin(q * Math.PI) * 40 * k;
                if ((x - v.l) < -s || x > v.l + v.w + s)
                    continue;
                const job = jobs.reduce((m, j) => (j.r === r && Math.abs(j.T - t) < Math.abs(m) ? j.T - t : m), 9e9), hit = Math.abs(job) < 130 ? (job > 0 ? 1 - job / 130 : 1 + job / 130) : 0;
                F.light(lo, x, y - s * .4, s * .8, .25, '255, 214, 130');
                at(g, x, y + 2, 0, r.d, 1, () => toy(g, s * mix(.4, 1, q), u / 46, u / 80, hit));
            }
            for (const j of jobs)
                if (t >= j.T && !j.on) {
                    j.on = true;
                    burst(w, j.p.x, j.p.t + 3, 9, 'heal', 170, { fall: 120 });
                    F.spark(j.p.x, j.p.t, rnd(-60, 60), -120, 'steel');
                }
            if (t >= KEY[1] - 110)
                do1('key', () => burst(w, me.x, me.y, 20, 'steel', 240));
        } };
});
export const moonlight = timed((w) => {
    const { F, lo, hi: g, me, view: v, k } = w, r = 27 * k, H = above(w, 104 * k), NIGHT = [0, 460], RISE = [260, 1500], SET = [2280, 2940], END = 3160, do1 = once(), far = Math.hypot(v.w, v.h), list = w.list;
    const high = (t) => both(over(t, RISE)) * (1 - both(over(t, SET)));
    return { ms: END, begin() {
            ride(w, me.el, 0, END - 20, (t) => { const q = both(part(t, 200, 700)) * (1 - both(part(t, SET[0], SET[1]))), h = Math.sin(part(t, SET[1] - 60, END - 20) * Math.PI); return { transform: pose(0, 3 * h, 0, 1 + .02 * q, 1 + .02 * q - .06 * h), filter: `brightness(${(1 + .12 * q + .5 * h).toFixed(2)})` }; }, 70);
        }, step(t) {
            const z = high(t), night = both(over(t, NIGHT)) * (1 - both(part(t, SET[0] + 200, END - 60))), x = me.x + mix(-.3, .12, both(part(t, RISE[0], SET[1]))) * me.w, y = me.t + r * 1.2 - (H + r * .1) * z, lit = both(part(t, RISE[0] + 160, RISE[1] + 160)) * (1 - both(part(t, SET[0] + 100, SET[1]))), R = far * .92 * lit;
            if (night > .01) {
                lo.fillStyle = `rgba(7, 9, 28, ${(.74 * night).toFixed(3)})`;
                lo.fillRect(v.l, v.t, v.w, v.h);
                if (R > 6) {
                    const m = lo.createRadialGradient(x, y, 0, x, y, R);
                    m.addColorStop(0, 'rgba(0, 0, 0, 1)');
                    m.addColorStop(.6, 'rgba(0, 0, 0, .8)');
                    m.addColorStop(1, 'rgba(0, 0, 0, 0)');
                    lo.globalCompositeOperation = 'destination-out';
                    lo.fillStyle = m;
                    lo.fillRect(v.l, v.t, v.w, v.h);
                    lo.globalCompositeOperation = 'source-over';
                    F.light(lo, x, y, R * .85, .22 * lit, '206, 220, 255');
                }
                for (const p of list) {
                    const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1, a = part(R * .8 - d, 0, 90) * night;
                    if (a <= .02 || p.el === me.el)
                        continue;
                    const l1 = mix(34, 13, z) * k * Math.min(1, .4 + d / 260), sx = dx / d * l1, sy = dy / d * l1;
                    lo.save();
                    lo.beginPath();
                    lo.rect(v.l, v.t, v.w, v.h);
                    for (const q of list)
                        lo.roundRect(q.l, q.t, q.w, q.h, 9);
                    lo.clip('evenodd');
                    lo.fillStyle = `rgba(3, 4, 16, ${(.15 * a).toFixed(3)})`;
                    for (let i = 1; i <= 5; i++) {
                        lo.beginPath();
                        lo.roundRect(p.l + sx * i / 5, p.t + sy * i / 5, p.w, p.h, 9);
                        lo.fill();
                    }
                    lo.restore();
                    lo.beginPath();
                    lo.roundRect(p.l + .8, p.t + .8, p.w - 1.6, p.h - 1.6, 8);
                    const l = lo.createLinearGradient(p.x - dx / d * p.h, p.y - dy / d * p.h, p.x + dx / d * p.h * .3, p.y + dy / d * p.h * .3);
                    l.addColorStop(0, `rgba(232, 240, 255, ${(.95 * a).toFixed(3)})`);
                    l.addColorStop(1, 'rgba(232, 240, 255, 0)');
                    lo.strokeStyle = l;
                    lo.lineWidth = 2;
                    lo.stroke();
                }
            }
            if (z > .005)
                behind(w, g, [me], () => { g.beginPath(); g.rect(v.l, v.t - 60, v.w, me.t + me.h * .5 - v.t + 60); g.clip(); F.light(g, x, y, r * 3.4, .55 * z, '206, 220, 255'); at(g, x, y, mix(-.2, .1, both(over(t, RISE))), 1, 1, () => moon(g, r, 0)); });
            if (lit > .5 && often(.22 * w.f))
                F.dot('s', rnd(v.l, v.l + v.w), rnd(v.t, v.t + v.h), rnd(-5, 5), rnd(5, 16), { ramp: [[.5, '#f4f8ff'], [1, '#a9bdea']], r: rnd(.5, 1.2), len: .002, fall: 0, life: rnd(.7, 1.2) });
            if (t >= SET[1] - 60)
                do1('in', () => burst(w, me.x, me.t + 4, 16, 'ice', 110, { fall: 40, len: .004 }));
        } };
});
const moonGift = (o) => timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, H = above(w, 78 * k), r = 25 * k, ARC = [0, 1280], TIDE = [260, 700], FALL = [820, 1040], ms = 1360, do1 = once(), up = (t) => both(part(t, 0, 420)) * (1 - both(part(t, 980, ARC[1])));
    return { ms, begin() { ride(w, me.el, 100, ms - 40, (t) => { const q = swell(t, 120, 560, 840, 1160), h = Math.sin(part(t, FALL[1], FALL[1] + 200) * Math.PI); return { transform: pose(0, -4 * k * q + 4 * h, 0, 1 + .01 * q, 1 + .05 * q - .06 * h), filter: `brightness(${(1 + .15 * q + .35 * h).toFixed(2)})` }; }, 44); }, step(t) {
            const q = over(t, ARC), x = me.x + mix(-.5, .5, both(q)) * me.w * 1.05, z = up(t), y = me.t + r * 1.2 - (H + r * .4) * z, tide = both(over(t, TIDE)) * (1 - both(part(t, 760, 940)));
            F.light(lo, x, y, 100 * k, .42 * z, o.glow);
            behind(w, g, [me], () => { g.beginPath(); g.rect(v.l, v.t - 60, v.w, me.t + me.h * .5 - v.t + 60); g.clip(); at(g, x, y, mix(-o.rock, o.rock, q), 1, 1, () => moon(g, r, o.phase)); });
            if (tide > .01) {
                const top = me.t - tide * Math.max(16 * k, (me.t - y - r) * .82), W = me.w * .5;
                g.beginPath();
                g.moveTo(me.l, me.t + 3);
                for (let i = 0; i <= 30; i++) {
                    const u = i / 30, X = mix(me.l, me.l + me.w, u), d = (X - x) / (W * .5);
                    g.lineTo(X, mix(me.t, top, o.crest(d)) + Math.sin(u * 14 + t / 70) * 1.6 * k * tide);
                }
                g.lineTo(me.l + me.w, me.t + 3);
                g.closePath();
                const l = g.createLinearGradient(0, top, 0, me.t);
                o.tide.forEach((c, i) => l.addColorStop(i / 2, c));
                ink(g, l, 1.5, 'rgba(76, 91, 140, .9)');
                if (often(.8))
                    F.spark(x + rnd(-8, 8), top, rnd(-20, 20), rnd(-60, -20), 'ice', { life: rnd(.2, .4), fall: 140 });
            }
            const f = over(t, FALL);
            if (t > 700 && f < 1) {
                const yy = mix(me.t - Math.max(24 * k, (H - r) * .55), me.t + 4, inn(f, 2)), b = spring(part(t, 700, 820)), dx = me.x + 6 * k;
                at(g, dx, yy, 0, b * (1 - .15 * f), b * (1 + .3 * f), () => { const R = 9.5 * k; g.beginPath(); g.moveTo(0, -R * 1.7); g.bezierCurveTo(R * .5, -R * .8, R, -R * .3, R, R * .15); g.arc(0, R * .15, R, 0, Math.PI); g.bezierCurveTo(-R, -R * .3, -R * .5, -R * .8, 0, -R * 1.7); g.closePath(); const l = g.createLinearGradient(-R, -R, R, R); o.drop.forEach((c, i) => l.addColorStop(i / 2, c)); ink(g, l, 1.6, o.edge); g.beginPath(); g.ellipse(-R * .35, -R * .1, R * .18, R * .34, .3, 0, TAU); g.fillStyle = '#ffffff'; g.fill(); });
            }
            if (f >= 1)
                do1('in', () => { burst(w, me.x + 6 * k, me.t + 4, 22, 'mana', 230); shove(S, me, { push: 5, far: 90, list: rest(w) }); });
        } };
});
export const giftFull = moonGift({ phase: 0, rock: .3, glow: '200, 216, 255', tide: ['#ffffff', '#c2d2f6', 'rgba(120, 142, 200, .7)'], drop: ['#ffffff', '#8fd4ff', '#3f7fd0'], edge: '#1f3c6e', crest: (d) => Math.exp(-d * d) });
export const giftNew = moonGift({ phase: 1, rock: .1, glow: '128, 112, 214', tide: ['#a99be8', '#4b3f8e', 'rgba(30, 25, 68, .8)'], drop: ['#d9d0ff', '#7a68d6', '#33286e'], edge: '#1a1440', crest: (d) => Math.exp(-d * d * .35) });
export const giftCrescent = moonGift({ phase: .68, rock: .85, glow: '178, 226, 238', tide: ['#f4ffff', '#a6dbe2', 'rgba(82, 136, 160, .7)'], drop: ['#ffffff', '#a5ecdf', '#3a94a0'], edge: '#17494f', crest: (d) => Math.max(Math.exp(-((d - .85) ** 2) * 5), Math.exp(-((d + .85) ** 2) * 5)) });
export const eclipse = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, R = Math.hypot(me.w, me.h) * .5 + 6 * k, m = me.x < v.x ? 1 : -1, COME = [30, 620], HOLD = [620, 980], GONE = [980, 1360], do1 = once(), rays = Array.from({ length: 46 }, (_, i) => ({ a: i / 46 * TAU + rnd(-.05, .05), L: rnd(.12, .42), s: rnd(0, 6) }));
    return { ms: 1400, begin() {
            ride(w, me.el, COME[0], GONE[1], (t) => { const q = both(part(t, 220, 600)) * (1 - both(part(t, 1060, GONE[1]))); return { transform: pose(0, 0, 0, 1 - .03 * q), filter: `brightness(${(1 - .85 * q).toFixed(2)}) saturate(${(1 - .8 * q).toFixed(2)})` }; }, 40);
            for (const { p, d } of near(w, 240 * k))
                S.move(p.el, [{ filter: 'none' }, { filter: 'brightness(.7) saturate(.7)', offset: .4 }, { filter: 'brightness(.7) saturate(.7)', offset: .65 }, { filter: 'none' }], { delay: COME[0] + d * .4, duration: GONE[1] - COME[0] - d * .4, easing: 'ease-in-out' });
        }, step(t) {
            const q = both(over(t, COME)), x = me.x + m * (1 - q) * (R * 2.5), y = me.y - (1 - q) * R * .55, full = part(q, .9, 1), gone = both(over(t, GONE)), born = part(t, COME[0], COME[0] + 160), r = R * mix(.92, 1, full) * (1 - .35 * gone), a = (1 - inn(gone, 1.5));
            if (full > 0) {
                F.light(lo, me.x, me.y, R * 2.3, .5 * full * a, '206, 218, 255');
                for (const e of rays) {
                    const z = full * a * (.75 + .25 * Math.sin(t / 130 + e.s)), L = R * e.L * z;
                    at(g, x, y, e.a, 1, 1, () => { g.beginPath(); g.moveTo(r * .98, -R * .035); g.quadraticCurveTo(r + L * .5, 0, r + L, 0); g.quadraticCurveTo(r + L * .5, 0, r * .98, R * .035); g.closePath(); g.fillStyle = 'rgba(226, 234, 255, .9)'; g.globalAlpha = z; g.fill(); g.globalAlpha = 1; });
                }
            }
            g.globalAlpha = born * a;
            g.beginPath();
            g.arc(x, y, r, 0, TAU);
            const l = g.createRadialGradient(x, y, r * .2, x, y, r);
            l.addColorStop(0, '#0d0e1c');
            l.addColorStop(.86, '#14162b');
            l.addColorStop(1, '#2a3054');
            g.fillStyle = l;
            g.fill();
            g.strokeStyle = `rgba(232, 240, 255, ${mix(.55, 1, full)})`;
            g.lineWidth = mix(1.4, 3, full) * k;
            g.stroke();
            g.globalAlpha = 1;
            if (full > .5 && gone < 1) {
                const z = 1 - .55 * both(part(t, HOLD[0], GONE[1]));
                g.save();
                g.globalAlpha = .8 * full * (1 - gone);
                g.beginPath();
                g.roundRect(me.x - me.w * z / 2, me.y - me.h * z / 2, me.w * z, me.h * z, 10 * z);
                g.strokeStyle = '#aebfee';
                g.lineWidth = 1.8;
                g.setLineDash([9, 5]);
                g.lineDashOffset = -t / 40;
                g.stroke();
                g.restore();
            }
            if (full >= 1)
                do1('shut', () => { for (let i = 30; i--;) {
                    const b = i / 30 * TAU;
                    F.spark(me.x + Math.cos(b) * R, me.y + Math.sin(b) * R, Math.cos(b) * rnd(30, 160), Math.sin(b) * rnd(30, 160), 'ice', { fall: 0, life: rnd(.3, .7) });
                } });
            if (gone > 0 && often(1.2)) {
                const b = rnd(0, TAU);
                F.puff('necro', me.x + Math.cos(b) * r * .9, me.y + Math.sin(b) * r * .8, Math.cos(b) * -40, Math.sin(b) * -40, 6 * k, 15 * k, .3, { a: .5 * (1 - gone) });
            }
        } };
});
export const crescentRide = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, p = faraway(w, 240 * k), [sx, sy] = beyond(w, 90), r = Math.max(me.w * .62, 46 * k), SCOOP = 330, GO = [330, 800], BACK = [860, 1290], HIT = 1330, X = p.x - me.x, Yd = p.y - me.y, H = 46 * k, m = Math.sign(X) || 1;
    const trip = (t) => { const a = both(over(t, GO)), b = both(over(t, BACK)), q = a - b, arc = Math.sin(a * Math.PI) + Math.sin(b * Math.PI); return { x: X * q, y: Yd * q - H * arc - 8 * k * part(t, SCOOP, SCOOP + 90) * (1 - part(t, BACK[1] - 60, HIT)), r: m * 17 * (Math.sin(a * TAU) - Math.sin(b * TAU)) + 6 * Math.sin(t / 95) * part(t, GO[1] - 40, GO[1]) * (1 - part(t, BACK[0], BACK[0] + 80)) }; };
    const play = carry(w, HIT, { shade: .5, pose: (t) => (t < SCOOP ? { x: 0, y: 5 * inn(part(t, SCOOP - 60, SCOOP)) } : { ...trip(t), up: .12 }), land: () => { shove(S, me, { push: 6, far: 100, list: rest(w) }); for (let i = 24; i--;) {
            const [x, y, nx, ny] = rim(me, i / 24, 2), z = rnd(40, 200);
            F.spark(x, y, nx * z, ny * z, 'ice', { fall: 40, life: rnd(.25, .55) });
        } } }), was = play.step;
    play.step = (t, o) => {
        const q = part(t, 0, SCOOP), i1 = inn(q, 1.2), bx = me.x + (t < SCOOP ? mix(sx - me.x, 0, i1) : trip(t).x), by = me.y + me.h * .5 + 9 * k + (t < SCOOP ? mix(sy - me.y, 0, i1) + Math.sin(q * Math.PI) * 60 * k : trip(t).y), rot = t < SCOOP ? m * mix(-150, 0, out(q, 1.6)) : trip(t).r, melt = part(t, BACK[1], HIT + 60), z = 1 - .2 * melt;
        if (melt < 1) {
            F.light(lo, bx, by - r * .5, r * 1.9, .34 * (1 - melt), '200, 216, 255');
            g.save();
            g.globalAlpha = 1 - melt;
            at(g, bx, by, rot * Math.PI / 180, z, z, () => sickle(g, r));
            g.restore();
            if (often(1.5) && t < BACK[1])
                F.spark(bx + rnd(-r, r), by - rnd(0, r * .7), rnd(-30, 30), rnd(-20, 50), 'ice', { life: rnd(.25, .6), fall: 60 });
        }
        was.call(play, t, o);
    };
    return play;
});
export const FAR = {
    'telepathic-speech': [mindSpeech, 1540], 'revelation-sight': [eyeStalks, 3060], 'revelation-fly': [jellyFly, 1660], 'revelation-swim': [gillSwim, 1680], 'revelation-slick': [slickBody, 1660],
    'restore-balance': [evenScales, 1450], 'bastion-of-law': [bastion, 1700], 'trance-of-order': [orderTrance, 3460], 'clockwork-cavalcade': [cavalcade, 1700],
    'lunar-empowerment-light': [moonlight, 3200], 'lunar-boons-full': [giftFull, 1360], 'lunar-boons-new': [giftNew, 1360], 'lunar-boons-crescent': [giftCrescent, 1360], 'lunar-phenomenon-new': [eclipse, 1400], 'lunar-phenomenon-crescent': [crescentRide, 1490],
};
