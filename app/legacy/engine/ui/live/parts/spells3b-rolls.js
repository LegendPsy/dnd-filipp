// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells3b-rolls.js
import { inn, mix, out, part, rnd } from '../kit.js';
import { arc, jag, volt } from '../../roll-fx/draw.js';
import { carry, mid } from '../../roll-fx/forms.js';
import { carve, ELEM, ember, pin, SIGNS, spook } from './spells3b-draw.js';
const TAU = Math.PI * 2;
const first = (c, f) => { let was = false; c.on.push((h) => { if (was)
    return; was = true; f(h); }); };
const SHROUD = { cold: ['#ffffff', '#b9e4ff', '#5b98cc', '#173a5e'], necro: ['#f6ecff', '#b79ae0', '#6a4a9c', '#22143c'], rad: ['#fffef4', '#ffe7a6', '#d9a043', '#6a4212'] };
export const FORMS = {
    'spells3b-pins'(c) {
        const { S } = c, IN = [70, 210, 340], END = 1100;
        carry(c, { trail: .5, hit: .4 });
        first(c, (f) => {
            const r = f.d.r, A = [-2.4, -.7, -1.55], done = [false, false, false], L = r * 1.7;
            S.run((t) => {
                if (t >= END)
                    return false;
                const { x, y } = f.d, g = S.hi, z = 1 - inn(part(t, 820, END), 1.5);
                for (const [i, T] of IN.entries()) {
                    const q = inn(part(t, T - 90, T), 2), X = x + Math.cos(A[i]) * r * .42, Y = y + Math.sin(A[i]) * r * .42;
                    if (t < T - 90)
                        continue;
                    if (!done[i] && t >= T) {
                        done[i] = true;
                        S.hop(X, Y, .9);
                        for (let j = 12; j--;) {
                            const b = A[i] + rnd(-1, 1);
                            S.spark(X, Y, Math.cos(b) * rnd(40, 220), Math.sin(b) * rnd(40, 220), 'necro', { life: rnd(.25, .5) });
                        }
                    }
                    const crawl = out(part(t, T, T + 260)) * z;
                    if (crawl > 0)
                        for (let j = 0; j < 4; j++) {
                            const b = A[i] + Math.PI + (j - 1.5) * .8, l = r * (1 + .4 * ((j * 7 + i * 3) % 3)) * crawl;
                            S.lo.strokeStyle = `rgba(178, 120, 240, ${.8 * z})`;
                            S.lo.lineWidth = 2;
                            S.lo.lineCap = 'round';
                            S.lo.beginPath();
                            S.lo.moveTo(X, Y);
                            S.lo.quadraticCurveTo(X + Math.cos(b + .4) * l * .6, Y + Math.sin(b + .4) * l * .6, x + Math.cos(b) * (r + l * .7), y + Math.sin(b) * (r + l * .7));
                            S.lo.stroke();
                        }
                    g.save();
                    g.globalAlpha = z;
                    g.translate(0, Math.sin(t / 16) * 1.5 * (1 - part(t, T, T + 160)) * (t > T ? 1 : 0));
                    pin(g, X, Y, A[i], L, 1 - q);
                    g.restore();
                    ember(g, X, Y, 3.4 * q, '196, 130, 255', .8 * z * q);
                }
                return undefined;
            });
        });
    },
    'spells3b-rune'(c) {
        const { S, dice, m } = c, el = ELEM[m] ? m : 'fire', E = ELEM[el], BOOM = 300, END = 940;
        carry(c, { trail: .7, hit: .3 });
        first(c, (f) => {
            const R = 74, sign = SIGNS[0], seg = sign.flatMap((l) => Array.from({ length: l.length / 2 }, (_, i) => ([l[i * 2], l[i * 2 + 1]]))), X = f.x, Y = f.y;
            let boom = false;
            S.run((t, dt) => {
                if (t >= END)
                    return false;
                const q = out(part(t, 0, 220), 1.4), hot = part(t, 180, BOOM), z = 1 - out(part(t, BOOM, END - 200), 1.6), g = S.lo;
                if (z > 0) {
                    S.light(g, X, Y, R * (1.6 + hot), (.35 + .4 * hot) * z, E.rgb);
                    g.save();
                    g.translate(X, Y);
                    const s = 1 + .35 * part(t, BOOM, BOOM + 160);
                    g.scale(s, s * .8);
                    g.globalAlpha = z;
                    g.beginPath();
                    g.arc(0, 0, R * 1.24, -Math.PI / 2, -Math.PI / 2 + TAU * q);
                    for (const [w, a] of [[8, .28], [2.6, .95]]) {
                        g.strokeStyle = w > 3 ? `rgba(${E.rgb}, ${a})` : E.c[0];
                        g.lineWidth = w;
                        g.stroke();
                    }
                    carve(g, sign, R, q, [[11, `rgba(${E.rgb}, ${.3 + .4 * hot})`], [4.2, E.c[1]], [1.8, E.c[0]]]);
                    g.restore();
                }
                if (!boom && t >= BOOM) {
                    boom = true;
                    for (const d of dice)
                        S.hop(d.x, d.y, 1.5);
                    for (const [x, y] of seg) {
                        const a = Math.atan2(y * .8, x), n = 7;
                        for (let i = n; i--;) {
                            const b = a + rnd(-.16, .16), v = rnd(140, 620);
                            S.puff(E.puff, X + x * R * .6, Y + y * R * .5, Math.cos(b) * v, Math.sin(b) * v, 8, rnd(20, 38), rnd(.3, .6), { add: el === 'fire' || el === 'elec', lo: i % 2 === 0, a: .85 });
                            S.spark(X + x * R * .5, Y + y * R * .4, Math.cos(b) * v * 1.1, Math.sin(b) * v * 1.1, E.spark, { life: rnd(.3, .7) });
                        }
                        if (el === 'elec')
                            arc(S, () => [X, Y, X + Math.cos(a) * 190, Y + Math.sin(a) * 190], { ms: 260, w: 1.8, amp: .3 });
                    }
                    for (let i = 16; i--;) {
                        const a = rnd(0, TAU), v = rnd(120, 420);
                        S.shard(X, Y, Math.cos(a) * v, Math.sin(a) * v, rnd(2, 5), [E.c[0], E.c[2]], { vz: rnd(160, 460) });
                    }
                }
                if (t > 160 && t < BOOM && Math.random() < 60 * dt)
                    S.spark(X + rnd(-R, R), Y + rnd(-R, R) * .8, rnd(-20, 20), rnd(-150, -40), E.spark, { life: rnd(.2, .4) });
                return undefined;
            });
        });
    },
    'spells3b-spook'(c) {
        const { S, from, m } = c, el = (m in SHROUD ? m : 'cold'), C = SHROUD[el];
        let hit = -1, X = 0, Y = 0;
        carry(c, { trail: .3, hit: .3 });
        const s0 = from.x > 200 ? -1 : 1;
        first(c, (f) => { hit = S.now; X = f.d.x; Y = f.d.y; S.hop(f.x, f.y, 1.2); });
        const tail = [];
        S.run((t, dt) => {
            var _a;
            if (hit < 0) {
                if (t > 3000)
                    return false;
                const p = mid(c.dice);
                X = p.x;
                Y = p.y;
            }
            const s = hit < 0 ? 0 : S.now - hit, a = Math.min(1, t / 160) * (1 - inn(part(s, 260, 620), 1.4));
            if (s > 980)
                return false;
            const w = t / 95, k = hit < 0 ? 1 : 1 - out(part(s, 0, 110)), go = out(part(s, 90, 620), 1.5), dx = X - from.x, dy = Y - from.y, l = Math.hypot(dx, dy) || 1, x = X + Math.cos(w) * 44 * k * s0 + dx / l * 190 * go, y = Y + Math.sin(w) * 30 * k + dy / l * 190 * go - 34 * go;
            tail.push([x, y]);
            if (tail.length > 17)
                tail.shift();
            if (a > 0) {
                S.light(S.lo, x, y, 84, .4 * a, ((_a = ELEM[el]) === null || _a === void 0 ? void 0 : _a.rgb) || (el === 'rad' ? '255, 220, 130' : '180, 130, 240'));
                S.hi.save();
                S.hi.globalAlpha = .92 * a;
                spook(S.hi, tail, 14, hit < 0 ? .3 : 1, C);
                S.hi.restore();
                if (Math.random() < 34 * dt)
                    S.puff(el, x, y, rnd(-20, 20), rnd(-20, 20), 5, 15, .35, { a: .5 });
            }
            const mark = part(s, 40, 220) * (1 - inn(part(s, 640, 980)));
            if (mark > 0) {
                const d = c.dice[0];
                for (let i = 0; i < 8; i++) {
                    const b = i / 8 * TAU + .3, r0 = d.r * .82, r1 = d.r * (1.15 + .5 * ((i * 5) % 3) / 2) * out(part(s, 40, 260));
                    S.lo.strokeStyle = C[i % 2];
                    S.lo.globalAlpha = .85 * mark;
                    S.lo.lineWidth = 2.2;
                    S.lo.lineCap = 'round';
                    S.lo.beginPath();
                    S.lo.moveTo(d.x + Math.cos(b) * r0, d.y + Math.sin(b) * r0);
                    S.lo.lineTo(d.x + Math.cos(b) * r1, d.y + Math.sin(b) * r1);
                    for (const e of [-1, 1]) {
                        S.lo.moveTo(d.x + Math.cos(b) * (r0 + r1) * .55, d.y + Math.sin(b) * (r0 + r1) * .55);
                        S.lo.lineTo(d.x + Math.cos(b + e * .16) * r1 * .98, d.y + Math.sin(b + e * .16) * r1 * .98);
                    }
                    S.lo.stroke();
                    S.lo.globalAlpha = 1;
                }
            }
            if (hit >= 0 && s < 30)
                for (let i = 7; i--;) {
                    const b = rnd(0, TAU);
                    S.spark(X, Y, Math.cos(b) * rnd(80, 300), Math.sin(b) * rnd(80, 300), el, { life: rnd(.25, .5) });
                }
            return undefined;
        });
    },
    'spells3b-bolt'(c) {
        const { S, from, dice } = c, END = 720;
        let hit = false;
        carry(c, { trail: .2, hit: .4 });
        S.run((t) => { if (hit || t > 2600)
            return false; const p = mid(dice), dx = p.x - from.x, dy = p.y - from.y, l = Math.hypot(dx, dy) || 1; if (l > 20)
            volt(S.lo, jag(p.x - dx / l * Math.min(l, 210), p.y - dy / l * Math.min(l, 210), p.x + dx / l * 26, p.y + dy / l * 26, 34, 5), 3.2, .95); return undefined; });
        first(c, (f) => {
            hit = true;
            const base = Math.atan2(f.dir.y, f.dir.x), root = Array.from({ length: 7 }, (_, i) => { const a = base + (i - 3) * .52, L = rnd(110, 200) * (1 - Math.abs(i - 3) * .06), x = f.x + Math.cos(a) * L, y = f.y + Math.sin(a) * L; return { x, y, a, L, kid: [-1, 1].map((e) => ({ u: rnd(.35, .7), a: a + e * rnd(.5, .9), L: L * rnd(.35, .55) })) }; });
            S.hop(f.x, f.y, 1.4);
            let n = -1;
            let lines = [];
            for (let i = 30; i--;) {
                const a = base + rnd(-1.7, 1.7), v = rnd(120, 560);
                S.spark(f.x, f.y, Math.cos(a) * v, Math.sin(a) * v, 'elec', { life: rnd(.25, .6) });
            }
            S.run((t) => {
                if (t >= END)
                    return false;
                const z = 1 - inn(part(t, 160, END), 1.3), grow = out(part(t, 0, 130), 1.5), k = Math.floor(t / 48);
                if (k !== n) {
                    n = k;
                    lines = root.flatMap((r) => { const X = mix(f.x, r.x, grow), Y = mix(f.y, r.y, grow), l = [jag(f.x, f.y, X, Y, 26, 5)]; if (grow > .7)
                        for (const q of r.kid) {
                            const x = mix(f.x, r.x, q.u), y = mix(f.y, r.y, q.u);
                            l.push(jag(x, y, x + Math.cos(q.a) * q.L, y + Math.sin(q.a) * q.L, 12, 4));
                        } return l; });
                }
                S.light(S.lo, f.x, f.y, 210, .5 * z, '120, 175, 255');
                for (const [i, l] of lines.entries())
                    volt(S.lo, l, i % 3 ? 1 : 2, z * (i % 3 ? .75 : 1));
                return undefined;
            });
        });
    },
    'spells3b-flies'(c) {
        const { S, dice } = c, END = 1150;
        carry(c, { trail: .3, hit: .2 });
        const fly = Array.from({ length: 30 }, (_, i) => ({ a: i / 30 * TAU + rnd(-.1, .1), R: rnd(120, 230), at: rnd(0, 260), s: rnd(.7, 1.3), d: i % dice.length }));
        first(c, () => {
            let warm = false;
            S.run((t) => {
                if (t >= END)
                    return false;
                const g = S.hi, glow = part(t, 380, 640) * (1 - inn(part(t, 820, END), 1.4));
                for (const d of dice)
                    S.light(S.lo, d.x, d.y, d.r * 3.4, .5 * glow, '206, 255, 140');
                if (!warm && t > 560) {
                    warm = true;
                    for (const d of dice) {
                        S.hop(d.x, d.y, .7);
                        for (let i = 12; i--;)
                            S.spark(d.x + rnd(-d.r, d.r), d.y + rnd(-d.r, d.r), rnd(-30, 30), rnd(-150, -40), 'leaf', { fall: -40, life: rnd(.4, .8) });
                    }
                }
                g.save();
                g.globalCompositeOperation = 'lighter';
                for (const [i, n] of fly.entries()) {
                    const u = part(t, n.at, n.at + 420), q = inn(u, 1.7), d = dice[n.d], a = n.a + q * 1.9 + Math.sin(t / 130 + i) * .12, R = mix(n.R, d.r * .86, q);
                    if (u <= 0)
                        continue;
                    ember(g, d.x + Math.cos(a) * R, d.y + Math.sin(a) * R * .85, 3 * n.s * (.75 + .25 * Math.sin(t / 70 + i * 2)) * (1 - part(t, 760, END - 60)), i % 3 ? '184, 255, 104' : '255, 226, 120', Math.min(1, u * 4) * .9);
                }
                g.restore();
                return undefined;
            });
        });
    },
    'spells3b-glare'(c) {
        const { S } = c, OPEN = 40, END = 1250, INK = ['120, 255, 220', '255, 120, 214', '255, 214, 110'];
        carry(c, { trail: .8, hit: .5 });
        first(c, (f) => {
            const X = f.x, Y = f.y, W = Math.max(260, S.lo.canvas.clientWidth * .62);
            S.hop(X, Y, 1.4);
            for (let i = 34; i--;) {
                const s = i % 2 ? 1 : -1;
                S.spark(X, Y, s * rnd(60, 620), rnd(-150, 150), 'rad', { life: rnd(.25, .6) });
            }
            S.run((t) => {
                if (t >= END)
                    return false;
                const g = S.hi, o = out(part(t, 0, OPEN + 60), 1.6) * (1 - inn(part(t, 140, 430), 1.2));
                if (o > 0) {
                    S.light(S.lo, X, Y, W * .9, .62 * o, '255, 238, 180');
                    for (const [z, col] of ([[2.6, `rgba(255, 224, 140, ${.24 * o})`], [1.5, `rgba(255, 244, 206, ${.6 * o})`], [.8, `rgba(255, 255, 255, ${o})`]])) {
                        const h = 34 * o * z;
                        S.lo.beginPath();
                        S.lo.moveTo(X - W * (.6 + .4 * o), Y);
                        S.lo.quadraticCurveTo(X, Y - h, X + W * (.6 + .4 * o), Y);
                        S.lo.quadraticCurveTo(X, Y + h, X - W * (.6 + .4 * o), Y);
                        S.lo.fillStyle = col;
                        S.lo.fill();
                    }
                }
                const a = part(t, 200, 330) * (1 - inn(part(t, 700, END), 1.3));
                if (a > 0)
                    for (const [i, col] of INK.entries()) {
                        const w = t / 380 + i * 2.1, d = f.d, R = d.r * (1.02 + .1 * i), x = d.x + Math.cos(w) * d.r * (.9 + .5 * i), y = d.y + Math.sin(w * 1.2) * d.r * .7 - i * 7;
                        g.beginPath();
                        for (let j = 0; j < 6; j++)
                            g.lineTo(x + Math.cos(j / 6 * TAU + .5) * R, y + Math.sin(j / 6 * TAU + .5) * R);
                        g.closePath();
                        g.fillStyle = `rgba(${col}, ${.13 * a})`;
                        g.fill();
                        g.strokeStyle = `rgba(${col}, ${.62 * a})`;
                        g.lineWidth = 2.4;
                        g.lineJoin = 'round';
                        g.stroke();
                    }
                return undefined;
            });
        });
    },
};
export const BOOK = {
    'bestow-curse-necro': ['spells3b-pins'], 'glyph-of-warding-blast': ['spells3b-rune'], 'spirit-shroud-hit': ['spells3b-spook'], 'lightning-arrow-hit': ['spells3b-bolt'], 'aura-of-vitality-heal': ['spells3b-flies'], 'blinding-smite-hit': ['spells3b-glare'],
    'vampiric-touch-more': ['touch', { drain: 1 }], 'call-lightning-more': ['strike'],
};
