// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells5a-rolls.js
import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { carry, eta, mid } from '../../roll-fx/forms.js';
import { rune } from './spells2c-draw.js';
import { put } from '../lens.js';
import { BEAM, GLOOM, ROCK } from './spells5a-lens.js';
import { TAU, line, run, seal } from './spells5a-draw.js';
const hump = (t, a, b) => Math.sin(part(t, a, b) * Math.PI);
export const FORMS = {
    'spells5a-sip'(c) {
        const { S, from } = c, SIP = [190, 370, 550, 730], RUN = 300, END = 1260;
        let on = false;
        carry(c, { trail: .4, hit: .6 });
        c.on.push((f) => {
            if (on)
                return;
            on = true;
            const d = f.d;
            for (let i = 16; i--;) {
                const a = rnd(0, TAU), v = rnd(60, 220);
                S.spark(f.x, f.y, Math.cos(a) * v, Math.sin(a) * v, 'necro', { life: rnd(.2, .5) });
            }
            S.run((t) => {
                if (t >= END)
                    return false;
                const g = S.hi, L = Math.hypot(d.x - from.x, d.y - from.y) || 1, nx = -(d.y - from.y) / L, ny = (d.x - from.x) / L, bow = Math.min(70, L * .22), grow = out(part(t, 0, 170), 1.6), fall = part(t, END - 260, END), W = 9 * (1 - .75 * fall);
                const pts = run(30, (q) => { const v = Math.sin(q * Math.PI) * bow + Math.sin(q * 9 - t / 130) * 6 * Math.sin(q * Math.PI); return [mix(d.x, from.x, q) + nx * v, mix(d.y, from.y, q) + ny * v + 40 * fall * fall * Math.sin(q * Math.PI)]; }), m = Math.max(2, Math.ceil(31 * grow));
                const part1 = pts.slice(31 - m);
                g.save();
                g.globalAlpha = 1 - fall;
                g.lineCap = 'round';
                for (const [k, col, a] of ([[3, '#0a0710', 1], [0, '#3c2350', 1], [-W * .55, '#8f6bb0', .3]]))
                    for (let i = 1; i < part1.length; i++) {
                        const u = (i + 31 - m) / 30;
                        let fat = 0;
                        for (const b of SIP) {
                            const s = part(t, b, b + RUN);
                            if (s > 0 && s < 1)
                                fat += Math.exp(-(((u - s) / .08) ** 2));
                        }
                        g.beginPath();
                        g.moveTo(...part1[i - 1]);
                        g.lineTo(...part1[i]);
                        g.globalAlpha = (1 - fall) * a;
                        g.lineWidth = Math.max(.8, W * (1 + fat * 1.3) + k);
                        g.strokeStyle = fat > .25 && k <= 0 ? (k ? '#ffc0a8' : '#e0303c') : col;
                        g.stroke();
                    }
                g.restore();
                if (t > 150 && t < END - 260)
                    S.light(S.lo, d.x, d.y, d.r * 2.6, .5, '200, 40, 60');
                return undefined;
            });
        });
    },
    'spells5a-ray'(c) {
        const { S } = c;
        let hit = -1, X = 0, Y = 0, T = 520;
        const END = 1250, flat = new Float32Array(32), lit = new Set();
        carry(c, { trail: .35, hit: .7 });
        c.on.push((f) => { if (hit >= 0)
            return; hit = S.now; const d = c.dice.find((x) => { var _a; return ((_a = x.die.shape) === null || _a === void 0 ? void 0 : _a.sides) === 20; }) || f; X = d.x; Y = d.y; S.hop(X, Y, 1.4); for (let i = 40; i--;) {
            const a = rnd(0, TAU), v = rnd(70, 380);
            S.spark(X, Y, Math.cos(a) * v, Math.sin(a) * v, 'rad', { life: rnd(.3, .8) });
        } });
        S.run((t) => {
            if (hit < 0 && t > 3000)
                return false;
            const s = hit < 0 ? 0 : S.now - hit;
            if (s > END)
                return false;
            const e = eta(c), all = c.dice;
            if (hit < 0) {
                const p = e || (t > 160 ? mid(c.dice) : null);
                const d = all.find((x) => { var _a; return ((_a = x.die.shape) === null || _a === void 0 ? void 0 : _a.sides) === 20; }) || p;
                if (p && d) {
                    X = d.x;
                    Y = d.y;
                }
                else
                    return undefined;
                if (e)
                    T = t + e.ms;
            }
            const me = all.find((d) => { var _a; return ((_a = d.die.shape) === null || _a === void 0 ? void 0 : _a.sides) === 20; }) || (all.length ? all.reduce((a, b) => (Math.hypot(b.x - X, b.y - Y) < Math.hypot(a.x - X, a.y - Y) ? b : a)) : null), on = both(part(t, 100, 380)), F = hit < 0 ? inn(part(t, Math.min(260, T - 260), T), 2) : 1, off = part(s, 560, 1000), beat = 1 + .12 * Math.sin(t / 23) + .1 * Math.sin(t / 9);
            if (hit >= 0 && me && s < 560) {
                X = mix(X, me.x, .5);
                Y = mix(Y, me.y, .5);
            }
            flat.fill(0);
            if (hit >= 0)
                all.filter((d) => d !== me).slice(0, 8).forEach((d, i) => { const go = out(part(s, 40 + i * 45, 230 + i * 45), 1.6), a = go * (1 - part(s, 520, 900)); flat.set([d.x, d.y, go, a], i * 4); if (go >= 1 && !lit.has(d.die)) {
                    lit.add(d.die);
                    S.hop(d.x, d.y, .7);
                    for (let j = 12; j--;) {
                        const q = rnd(0, TAU), v = rnd(40, 200);
                        S.spark(d.x, d.y, Math.cos(q) * v, Math.sin(q) * v, 'rad', { life: rnd(.25, .55) });
                    }
                } });
            put(S.hi, BEAM, 0, 0, S.w, S.h, .45, { P: [X, Y], X0: mix(S.w * .5, X, .4) + S.w * .12, W0: Math.min(S.w * .5, 420) * (1 - .3 * off), F, PW: on * beat * (1 - off) * (hit < 0 ? 1 : 1 + .5 * (1 - part(s, 0, 200))), t: t / 1000, B: flat, HIT: [hit < 0 ? 0 : (1 - part(s, 0, 1000)) * beat, 0] });
            return undefined;
        });
    },
    'spells5a-gloom'(c) {
        const { S } = c, CLOSE = 420, THUMP = [410, 660], WAKE = 880, END = 1360;
        let on = false;
        carry(c, { trail: .5, hit: .5 });
        c.on.push(() => {
            if (on)
                return;
            on = true;
            let n = 0, woke = false, x = 0, y = 0;
            S.run((t) => {
                if (t >= END)
                    return false;
                const m = mid(c.dice), D = Math.max(...c.dice.map((d) => Math.hypot(d.x - m.x, d.y - m.y))) + m.r;
                if (!x) {
                    x = m.x;
                    y = m.y;
                }
                x = mix(x, m.x, .15);
                y = mix(y, m.y, .15);
                const pulse = THUMP.reduce((a, b) => Math.max(a, t > b ? Math.exp(-(t - b) / 95) : part(t, b - 60, b)), 0) * (1 - part(t, WAKE, WAKE + 80)), far = Math.hypot(S.w, S.h) * .62, tear = part(t, WAKE, END - 60), hole = mix(far * .9, D * .62, both(part(t, 0, CLOSE))) - 16 * pulse + out(tear, 1.8) * far * .9;
                while (n < 2 && t >= THUMP[n]) {
                    n++;
                    for (const d of c.dice)
                        S.hop(d.x, d.y, .55);
                }
                if (!woke && t >= WAKE) {
                    woke = true;
                    for (const d of c.dice)
                        S.hop(d.x, d.y, 1.5);
                    for (let i = 70; i--;) {
                        const a = rnd(0, TAU), v = rnd(180, 720);
                        const o = D * Math.sqrt(Math.random());
                        S.spark(x + Math.cos(a) * o, y + Math.sin(a) * o, Math.cos(a) * v, Math.sin(a) * v, 'psy', { life: rnd(.3, .7), fall: 0 });
                    }
                }
                put(S.hi, GLOOM, 0, 0, S.w, S.h, Math.min(.5, Math.sqrt(62000 / (S.w * S.h))), { C: [x, y], t: t / 1000 + 3, HOLE: Math.max(8, hole), TEAR: tear, PULSE: pulse });
                return undefined;
            });
        });
    },
    'spells5a-seal'(c) {
        const { S } = c, LASH = [300, 660], END = 1280;
        let on = false;
        carry(c, { trail: .3, hit: .4 });
        c.on.push(() => {
            if (on)
                return;
            on = true;
            let n = 0;
            S.run((t) => {
                if (t >= END)
                    return false;
                const m = mid(c.dice), R = clamp(Math.max(...c.dice.map((d) => Math.hypot(d.x - m.x, d.y - m.y))) + m.r, 62, 104), a = 1 - inn(part(t, END - 300, END), 1.5), hot = Math.min(1, part(t, 60, 260)) * (.75 + .25 * Math.max(hump(t, LASH[0], LASH[0] + 240), hump(t, LASH[1], LASH[1] + 240)));
                for (const g of [S.lo]) {
                    g.save();
                    g.globalAlpha = a;
                    g.translate(m.x, m.y);
                    g.scale(1, .92);
                    seal(g, R * out(part(t, 0, 200), 1.6), 0, part(t, 40, 200), hot);
                    g.restore();
                }
                while (n < 2 && t >= LASH[n] + 90) {
                    for (const d of c.dice)
                        S.hop(d.x, d.y, 1.15);
                    const s = n ? -1 : 1;
                    for (let i = 26; i--;)
                        S.spark(m.x + rnd(-R, R) * .7, m.y + rnd(-14, 14), s * rnd(40, 330), rnd(-220, 80), i % 3 ? 'fire' : 'psy', { life: rnd(.25, .6) });
                    n++;
                }
                LASH.forEach((b, i) => { const q = part(t, b - 130, b + 90), off = part(t, b + 90, b + 330); if (q <= 0 || off >= 1)
                    return; const s = i ? -1 : 1, g = S.hi, D = Math.max(210, S.w * .62), x0 = m.x - s * D, y0 = m.y - 170 - 30 * i, far = R * .9, tip = out(q, 2.2); const pts = run(26, (u) => { const v = u * tip, curl = (1 - q) * Math.sin(v * 7 + 1) * 60 * v, X = mix(x0, m.x + s * far, v), Y = mix(y0, m.y, inn(v, .8)) - Math.sin(v * Math.PI) * 44 + curl + Math.sin(u * 12 - t / 28) * 9 * off; return ([X, Y]); }); g.save(); g.globalAlpha = 1 - off; line(g, pts, [[21, '#3a060e'], [16, '#c22a2c'], [11, '#ff7a3a']]); for (let j = 2; j < 25; j += 5) {
                    const [x, y] = pts[j], [x2, y2] = pts[j + 1];
                    g.save();
                    g.translate(x, y);
                    g.rotate(Math.atan2(y2 - y, x2 - x) + (s < 0 ? Math.PI : 0));
                    rune(g, j, 5.4, '#fff6d0', '#a01a1e');
                    g.restore();
                } g.restore(); });
                return undefined;
            });
        });
    },
    'spells5a-rock'(c) {
        const { S } = c;
        let hit = -1, X = 0, Y = 0, T = 520;
        const END = 1650, R = clamp(S.w * .14, 50, 68), side = Math.random() < .5 ? -1 : 1;
        let bits = [];
        const rock = (x, y, r, seed, A) => put(S.hi, ROCK, x - r, y - r, r * 2, r * 2, Math.min(2, devicePixelRatio || 1), { S: seed, A, M: 1 });
        const shade = (x, y, r, h, a) => { const g = S.lo, z = r * (1 + h / 260); g.save(); g.translate(x + h * .5, y + r * .55 + h * .2); g.scale(1, .5); S.light(g, 0, 0, z * 1.3, a * .6 / (1 + h / 130), '4, 2, 8'); g.restore(); };
        carry(c, { trail: 0, hit: 0 });
        c.on.push((f) => {
            if (hit >= 0)
                return;
            hit = S.now;
            X = f.x;
            Y = f.y;
            S.hop(X, Y, 1.9);
            bits = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU + rnd(-.3, .3), v = rnd(110, 300); return { x: X + Math.cos(a) * R * .4, y: Y + Math.sin(a) * R * .3, vx: Math.cos(a) * v - side * 90, vy: Math.sin(a) * v * .7 - 40, up: rnd(170, 420), r: R * rnd(.2, .46), s: 3 + i * 5.3, a: rnd(0, 6), w: rnd(-9, 9) }; });
            for (let i = 46; i--;) {
                const a = rnd(0, TAU), v = rnd(80, 460);
                S.shard(X + Math.cos(a) * 14, Y + Math.sin(a) * 10, Math.cos(a) * v, Math.sin(a) * v * .8, rnd(1.5, 6), i % 4 ? ['#8d867c', '#c4bcae', '#38332f'] : ['#4c6b2c', '#86a850', '#26361a'], { vz: rnd(120, 460), life: rnd(.6, 1.3) });
            }
            for (let i = 12; i--;) {
                const a = i / 12 * TAU;
                S.puff('dust', X + Math.cos(a) * 24, Y + Math.sin(a) * 16, Math.cos(a) * rnd(60, 190), Math.sin(a) * rnd(40, 120), 16, rnd(40, 64), rnd(.6, 1.1), { a: .5 });
            }
        });
        S.run((t) => {
            if (hit < 0 && t > 3000)
                return false;
            const e = eta(c), s = hit < 0 ? 0 : (S.now - hit) / 1000;
            if (s * 1000 > END)
                return false;
            if (hit < 0) {
                const p = e || (t > 160 ? mid(c.dice) : null);
                if (!p)
                    return undefined;
                if (e)
                    T = t + e.ms;
                const u = clamp(t / Math.max(80, T)), x0 = side > 0 ? S.w + R * 1.4 : -R * 1.4, x = mix(x0, p.x, u), y = mix(p.y - 170, p.y - R * .3, u) - Math.sin(u * Math.PI) * 60, h = (1 - u) * 190;
                shade(x, mix(p.y + 40, p.y, u), R, h, 1);
                rock(x, y, R * (1 + .35 * (1 - u)), 3, [t / 190, -side * t / 130, .4]);
                if (Math.random() < .3)
                    S.shard(x + rnd(-.7, .7) * R, y + rnd(-.7, .7) * R, side * rnd(-160, 60), rnd(-60, 60), rnd(1, 3), ['#8d867c', '#c4bcae', '#38332f'], { vz: rnd(0, 90), life: .5 });
                return undefined;
            }
            for (const b of bits.slice().sort((p, q) => p.y - q.y)) {
                const G = 1500, T1 = 2 * b.up / G, T2 = T1 + 2 * b.up * .36 / G, h = s < T1 ? b.up * s - G * s * s / 2 : s < T2 ? b.up * .36 * (s - T1) - G * (s - T1) ** 2 / 2 : 0, run = s < T2 ? s : T2 + .16 * (1 - Math.exp(-(s - T2) * 6)), x = b.x + b.vx * run, y = b.y + b.vy * run, z = 1 - inn(part(s, 1.2 + b.r / 200, END / 1000), 1.6);
                if (z <= .03)
                    continue;
                const r = b.r * z;
                shade(x, y, r, Math.max(0, h), 1);
                rock(x, y - Math.max(0, h), r, b.s, [b.a + b.w * run, b.a * 2 + b.w * .7 * run, b.w * .4 * run]);
                if (z < 1 && Math.random() < .25)
                    S.puff('dust', x, y, rnd(-20, 20), -8, 4, 12, .4, { a: .35 });
            }
            return undefined;
        });
    },
};
export const BOOK = { 'enervation-more': ['spells5a-sip'], 'wall-of-light-ray': ['spells5a-ray'], 'dream-nightmare': ['spells5a-gloom'], 'geas-pain': ['spells5a-seal'], 'wrath-of-nature-rock': ['spells5a-rock'] };
