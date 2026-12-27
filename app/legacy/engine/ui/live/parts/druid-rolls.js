// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/druid-rolls.js
import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { carry, eta, mid } from '../../roll-fx/forms.js';
import { at, flame, hash, honey, ink, meadow, poly, shroom, TAU, wildfire } from './druid-draw.js';
const now = (c) => mid(c.dice);
const goal = (c) => c.first || eta(c) || mid(c.dice);
const LUNA = ['#eef4ff', '#a9bde8', '#6f86c4'], GHOST = ['#2f9c8f', '#7be0c4', '#dcfff0', '#ffffff'], SPORE = ([[.3, '#fdffe0'], [.68, '#d3e68a'], [1, '#8ca658']]);
export const FORMS = {
    'druid-fur'(c) {
        const { S } = c;
        carry(c, { trail: .15, hit: .3 });
        S.run((t) => { if (c.first || t > 3000)
            return false; const g = S.hi; for (const d of c.dice) {
            if (d.at < 2)
                continue;
            const r = d.r * 1.35, a = t / 190;
            at(g, d.x, d.y, a, 1, 1, () => { g.beginPath(); g.arc(0, 0, r, -1.9, 1.9); g.bezierCurveTo(r * .46, r * .58, r * .46, -r * .58, Math.cos(-1.9) * r, Math.sin(-1.9) * r); g.closePath(); const l = g.createLinearGradient(0, -r, 0, r); l.addColorStop(0, '#8ea6dc'); l.addColorStop(.45, '#eef4ff'); l.addColorStop(1, '#a9bde8'); ink(g, l, 1.2, 'rgba(70, 86, 140, .8)'); });
            S.light(S.lo, d.x, d.y, d.r * 2.2, .35, '190, 210, 255');
        } return undefined; });
        c.on.push((f) => {
            const p = mid(c.dice), L = Math.max(78, f.d.r * 3.1 + (c.dice.length - 1) * 16), a0 = -.5, END = 640, cl = [-1, 0, 1].map((i) => ({ i, off: i * 25, len: L * (i ? .86 : 1) }));
            const Q = (m, q) => ([mix(-m.len, m.len, q), m.off + Math.sin(q * Math.PI) * -9]);
            S.hop(f.x, f.y, .7);
            const hair = cl.flatMap((m) => Array.from({ length: 74 }, () => { const q = rnd(.01, .99), s = rnd(-1, 1); return { m, q, s, l: rnd(13, 30) * (.55 + .45 * Math.sin(q * Math.PI)), b: rnd(-.32, .32), w: rnd(1.6, 3), c: rnd(0, 1), T: 70 + Math.abs(q - .5) * 110 + rnd(0, 90) }; })).sort((x, y) => x.c - y.c);
            S.run((t) => {
                if (t >= END)
                    return false;
                const g = S.lo, x = c.dice.length > 1 ? p.x : f.x, y = c.dice.length > 1 ? p.y : f.y, open = Math.min(1, t / 45), shut = both(part(t, 150, 330)), fade = 1 - part(t, 440, END);
                S.light(g, x, y, L * 1.25, .3 * fade * open, '190, 210, 255');
                at(g, x, y, a0, 1, 1, () => {
                    if (shut < 1)
                        for (const m of cl) {
                            const w = 7.5 * open * (1 - shut);
                            g.beginPath();
                            for (let i = 0; i <= 14; i++) {
                                const q = i / 14, [X, Y] = Q(m, q);
                                g.lineTo(X, Y - w * Math.sin(q * Math.PI));
                            }
                            for (let i = 14; i >= 0; i--) {
                                const q = i / 14, [X, Y] = Q(m, q);
                                g.lineTo(X, Y + w * Math.sin(q * Math.PI));
                            }
                            g.closePath();
                            ink(g, '#ff9c8c', 1.4, 'rgba(255, 236, 224, .9)');
                        }
                    g.globalAlpha = fade;
                    for (const h of hair) {
                        const z = out(part(t, h.T, h.T + 170), 2);
                        if (z <= 0)
                            continue;
                        const [X, Y] = Q(h.m, h.q), lay = both(part(t, 210, 420)), a = mix(h.s > 0 ? -.95 : .95, .16, lay) + h.b, y0 = Y + h.s * 11, l = h.l * z, u = Math.cos(a), v = Math.sin(a), bx = X + u * l * .55 - v * 2, by = y0 + v * l * .55 + u * 2, ex = X + Math.cos(a + .28) * l, ey = y0 + Math.sin(a + .28) * l, w = h.w;
                        g.beginPath();
                        g.moveTo(X + v * w, y0 - u * w);
                        g.quadraticCurveTo(bx + v * w, by - u * w, ex, ey);
                        g.quadraticCurveTo(bx - v * w, by + u * w, X - v * w, y0 + u * w);
                        g.closePath();
                        ink(g, h.c < .4 ? LUNA[2] : h.c < .78 ? LUNA[1] : LUNA[0], .9, 'rgba(50, 64, 116, .75)');
                    }
                    g.globalAlpha = 1;
                });
                return undefined;
            });
        });
    },
    'druid-balm'(c) {
        const { S, from } = c;
        carry(c, { trail: .1, hit: .35 });
        let end = -1;
        const bed = [];
        const last = new Map();
        const pools = [];
        c.each.push((_x, _y, _k, _dir, d, _first, mark) => { if (mark && !pools.some((p) => p.d === d))
            pools.push({ x: d.x, y: d.y, r: d.r, T: S.now, d }); });
        c.on.push(() => { end = S.now; });
        S.run((t, dt) => {
            const g = S.lo;
            if (end < 0 && t > 3000)
                return false;
            const s = end < 0 ? -1 : S.now - end;
            if (s > 900)
                return false;
            for (const d of c.dice) {
                if (d.die.state !== 'fly' && d.die.state !== 'wait')
                    continue;
                const l = last.get(d);
                if (!l) {
                    if (d.at > 1)
                        last.set(d, { x: d.x, y: d.y });
                    continue;
                }
                if (Math.hypot(d.x - l.x, d.y - l.y) < 30)
                    continue;
                last.set(d, { x: d.x, y: d.y });
                if (bed.length < 90 && Math.hypot(d.x - from.x, d.y - from.y) > 20)
                    bed.push({ x: d.x + rnd(-17, 17), y: d.y + rnd(-12, 12), t: S.now, k: (bed.length * 5 + (Math.random() * 2 | 0)) % 4, r: rnd(7, 16), a: rnd(0, TAU), dx: rnd(-.12, .12) });
                if (Math.random() < 30 * dt)
                    S.dot('s', d.x, d.y + d.r * .6, 0, 20, { ramp: ([[.5, '#ffd877'], [1, '#d98a1e']]), r: rnd(1.6, 2.6), fall: 300, life: .3 });
            }
            for (const b of bed) {
                const q = S.now - b.t, o = part(q, 0, 190), w = both(part(q, 620, 980));
                if (w >= 1)
                    continue;
                g.strokeStyle = `rgba(110, 176, 78, ${1 - w})`;
                g.lineWidth = 2;
                g.lineCap = 'round';
                for (const m of [-1, 1]) {
                    g.beginPath();
                    g.moveTo(b.x, b.y);
                    g.quadraticCurveTo(b.x + m * 6 * o, b.y + 4, b.x + m * 13 * o, b.y + 2 + 5 * o);
                    g.stroke();
                }
                g.globalAlpha = 1 - w;
                at(g, b.x, b.y - 2, b.k === 3 ? b.dx * 3 : b.a + b.dx * q / 200, 1, 1 - .5 * w, () => meadow(g, b.r * (1 - .25 * w), b.k, o));
                g.globalAlpha = 1;
            }
            for (const p of pools) {
                const q = S.now - p.T, w = out(part(q, 0, 230), 2), dry = both(part(q, 300, 620)), R = p.r * 2.3 * w * (1 - .55 * dry);
                if (dry >= 1)
                    continue;
                const { x, y } = p.d;
                g.globalAlpha = 1 - inn(dry, 2);
                g.beginPath();
                for (let i = 0; i <= 40; i++) {
                    const a = i / 40 * TAU, z = R * (1 + .11 * Math.sin(a * 5 + p.x) + .05 * Math.sin(a * 9 + t / 260));
                    g.lineTo(x + Math.cos(a) * z, y + Math.sin(a) * z * .82);
                }
                g.closePath();
                const l = g.createRadialGradient(x, y, R * .2, x, y, R);
                l.addColorStop(0, '#e79a2c');
                l.addColorStop(.72, '#f6b843');
                l.addColorStop(1, '#ffdf8c');
                ink(g, l, 1.5, 'rgba(150, 88, 20, .7)');
                g.strokeStyle = 'rgba(255, 250, 226, .85)';
                g.lineWidth = 3;
                g.beginPath();
                g.ellipse(x, y, R * .76, R * .6, 0, 3.6, 4.6);
                g.stroke();
                for (let i = 0; i < 3; i++) {
                    const a = i * 2.1 + p.x;
                    at(g, x + Math.cos(a) * R * 1.35, y + Math.sin(a) * R * 1.05, a + Math.PI / 2, w * (1 - dry), w * (1 - dry), () => honey(g, 4.4));
                }
                g.globalAlpha = 1;
            }
            return undefined;
        });
    },
    'druid-spores'(c) {
        const { S } = c, k = c.p.strong ? 1.35 : 1;
        carry(c, { trail: .15, hit: .25 });
        S.run((t, dt) => {
            if (c.first || t > 3000)
                return false;
            for (const d of c.dice) {
                if (d.at < 1)
                    continue;
                const v = Math.hypot(d.vx, d.vy) || 1;
                S.light(S.lo, d.x - d.vx / v * d.r * .5, d.y - d.vy / v * d.r * .5, d.r * 2.6 * k, .3, '206, 226, 140');
                for (let i = Math.floor(95 * k * dt + Math.random()); i--;) {
                    const a = rnd(0, TAU), z = d.r * Math.sqrt(Math.random()) * 1.15 * k;
                    S.dot('s', d.x + Math.cos(a) * z, d.y + Math.sin(a) * z, d.vx * rnd(.1, .5) + rnd(-26, 26), d.vy * rnd(.1, .5) + rnd(-26, 26), { ramp: SPORE, r: rnd(.9, 2.3) * k, len: .002, fall: 26, drag: 2.6, lo: i % 3 > 0, life: rnd(.45, 1.1) });
                }
                if (Math.random() < 30 * dt)
                    S.puff('sick', d.x + rnd(-10, 10), d.y + rnd(-10, 10), d.vx * .16, d.vy * .16, 8, rnd(20, 34) * k, rnd(.45, .75), { a: .26, lo: true });
            }
            return undefined;
        });
        c.on.push((f) => {
            var _a, _b;
            S.hop(f.x, f.y, .9 * k);
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .35);
            const n = c.p.strong ? 17 : 9, END = 1000, caps = Array.from({ length: n }, (_, i) => { const a = i / n * TAU * (c.p.strong ? 2 : 1) + rnd(-.3, .3), ring = c.p.strong && i % 2 ? 1.72 : 1; return { x: Math.cos(a) * f.d.r * rnd(1.7, 2.6) * ring, y: Math.sin(a) * f.d.r * rnd(1.7, 2.1) * ring, h: rnd(25, 40) * k, T: 50 + (ring - 1) * 110 + rnd(0, 70), l: Math.cos(a) * .3, D: 350 + rnd(0, 130) + (ring - 1) * 60, on: false }; }).sort((a, b) => a.y - b.y);
            for (let i = Math.round(34 * k); i--;) {
                const a = rnd(0, TAU), v = rnd(60, 330) * k;
                S.dot('s', f.x, f.y, Math.cos(a) * v, Math.sin(a) * v, { ramp: SPORE, fall: 10, drag: 3.4, len: .002, r: rnd(1, 2.4), life: rnd(.5, 1.2) });
            }
            for (let i = Math.round(9 * k); i--;) {
                const a = rnd(0, TAU), v = rnd(30, 170) * k;
                S.puff('sick', f.x, f.y, Math.cos(a) * v, Math.sin(a) * v, 14, rnd(34, 60) * k, rnd(.35, .6), { a: .42, lo: true });
            }
            S.run((t) => {
                if (t >= END)
                    return false;
                for (const m of caps) {
                    const q = part(t, m.T, m.T + 190), d = part(t, m.D, m.D + 130);
                    if (q <= 0)
                        continue;
                    if (d >= 1) {
                        if (!m.on) {
                            m.on = true;
                            for (let i = 5; i--;)
                                S.dot('s', f.d.x + m.x + rnd(-5, 5), f.d.y + m.y - rnd(4, m.h), rnd(-26, 26), rnd(-30, 20), { ramp: ([[.6, '#d9cfe6'], [1, '#8f7fa6']]), r: rnd(.8, 1.7), len: .002, fall: 130, life: rnd(.25, .45) });
                        }
                        continue;
                    }
                    S.lo.globalAlpha = 1 - inn(d);
                    at(S.lo, f.d.x + m.x, f.d.y + m.y + 6, 0, 1, 1 - .5 * d, () => shroom(S.lo, m.h, q, m.l, ['#7a5a9c', '#d8f0a8', '#e6e0cf'], d));
                    S.lo.globalAlpha = 1;
                }
                return undefined;
            });
        });
    },
    'druid-wildfire'(c) {
        const { S } = c;
        carry(c, { trail: .8, hit: .55 });
        S.run((t) => { if (c.first || t > 3000)
            return false; const p = now(c); at(S.hi, p.x, p.y - p.r * 1.5, .3 + t / 260, 1, 1, () => { const r = p.r * .5, g = S.hi; g.beginPath(); g.moveTo(0, -r * 1.3); g.bezierCurveTo(r * 1.1, -r * .5, r, r, 0, r * 1.1); g.bezierCurveTo(-r, r, -r * 1.1, -r * .5, 0, -r * 1.3); g.closePath(); ink(g, '#7a3f1e', 1.4); g.strokeStyle = '#ffce6a'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(r * .4, 0, 0, r * .9); g.stroke(); }); return undefined; });
        c.on.push((f) => {
            var _a, _b;
            const X = f.x, Y = f.y, R = clamp(Math.min(S.w, S.h) * .27, 100, 190), N = 34, END = 640, LEAP = 330;
            S.hop(X, Y, 1.3);
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7);
            for (let i = 30; i--;) {
                const a = rnd(0, TAU), v = rnd(100, 460);
                S.spark(X, Y, Math.cos(a) * v, Math.sin(a) * v * .7, 'fire');
            }
            S.run((t, dt) => {
                if (t >= END)
                    return false;
                const r = R * out(part(t, 0, 340), 2), fade = 1 - part(t, 260, 520), up = both(part(t, 60, 250)), s = 104, j = part(t, LEAP, 600), sx = X + (S.w * .5 - X) * j, sy = mix(Y - f.d.r * .5, S.h + s, inn(j, 1.9)) - Math.sin(j * Math.PI) * 60, lit = Math.max(fade, up) * (1 - j);
                S.light(S.lo, X, Y, R * 1.25, .4 * lit, '255, 150, 60');
                const ring = (side) => { for (let i = 0; i < N; i++) {
                    const a = (i + hash(i + 9) * .9) / N * TAU, y = Math.sin(a) * .62, r1 = r * (.93 + .14 * hash(i + 50));
                    if ((y < 0 ? -1 : 1) !== side || fade <= .02)
                        continue;
                    const h = 40 * fade * (.35 + .8 * hash(i));
                    at(S.lo, X + Math.cos(a) * r1, Y + y * r1 + 6, 0, 1, 1, () => flame(S.lo, (6 + 6 * hash(i + 30)) * fade, h, t + i * 70, ['#c2401a', '#f58a2c', '#ffd15c'], Math.cos(a) * .18));
                } };
                ring(-1);
                if (up > .02)
                    at(S.lo, sx, sy, 0, (.6 + .4 * up) * (1 + .14 * Math.sin(part(t, LEAP - 70, LEAP + 20) * Math.PI)), up * (1 - .2 * Math.sin(part(t, LEAP - 70, LEAP + 20) * Math.PI)), () => wildfire(S.lo, s, t, j ? .3 * Math.sin(j * Math.PI) : 0, part(t, 150, 300)));
                ring(1);
                if (Math.random() < 70 * dt * lit)
                    S.spark(sx + rnd(-26, 26), sy - rnd(20, 90), rnd(-40, 40), rnd(-170, -40), 'fire', { fall: -80, life: rnd(.3, .6) });
                return undefined;
            });
        });
    },
    'druid-cauter'(c) {
        const { S } = c;
        carry(c, { trail: .1, hit: .3 });
        S.run((t) => { if (c.first || t > 3000)
            return false; for (const d of c.dice)
            if (d.at > 1) {
                at(S.hi, d.x, d.y - d.r * .5, 0, 1, 1, () => flame(S.hi, d.r * .5, d.r * 1.35, t, GHOST, clamp(-d.vx / 1400, -.5, .5)));
                S.light(S.lo, d.x, d.y, d.r * 2, .4, '130, 240, 210');
            } return undefined; });
        c.on.push((f) => {
            const p = mid(c.dice), a = -.32, L = Math.max(96, f.d.r * 3.6), END = 820, pts = Array.from({ length: 25 }, (_, i) => { const q = i / 24; return ([mix(-L, L, q), Math.sin(q * 5.2) * 11 + Math.sin(q * 11) * 3]); }), buds = [.12, .33, .54, .75, .92].map((q, i) => ({ q, i, x: pts[Math.round(q * 24)][0], y: pts[Math.round(q * 24)][1] }));
            let x = p.x, y = p.y;
            S.hop(f.x, f.y, .7);
            S.run((t, dt) => {
                if (t >= END)
                    return false;
                if (t < 120) {
                    const m = mid(c.dice);
                    x = m.x;
                    y = m.y + f.d.r * 1.25;
                }
                const g = S.lo, q = both(part(t, 50, 370)), fade = 1 - part(t, 500, END), n = Math.floor(q * 24), open = Math.min(1, t / 40);
                at(g, x, y, a, 1, 1, () => {
                    const w = (u) => 8 * Math.sin(u * Math.PI) ** .7 * open;
                    if (n < 24) {
                        const s = pts.slice(n);
                        poly(g, [...s.map(([X, Y], i) => [X, Y - w((i + n) / 24)]), ...s.map(([X, Y], i) => [X, Y + w((i + n) / 24)]).reverse()], true);
                        ink(g, '#ff8f7e', 1.5, 'rgba(255, 238, 226, .95)');
                    }
                    if (n > 0) {
                        const s = pts.slice(0, n + 1);
                        g.lineCap = g.lineJoin = 'round';
                        g.globalAlpha = fade;
                        for (const [lw, col] of ([[9, 'rgba(110, 232, 200, .45)'], [4.6, '#9ff0d6'], [1.9, '#ffffff']])) {
                            poly(g, s);
                            g.strokeStyle = col;
                            g.lineWidth = lw;
                            g.stroke();
                        }
                        g.globalAlpha = 1;
                    }
                    for (const b of buds) {
                        const z = part(q, b.q, b.q + .16) * 1;
                        if (z <= 0)
                            continue;
                        g.globalAlpha = fade;
                        at(g, b.x, b.y - 3, b.i * 1.3, 1, 1, () => meadow(g, 11 + (b.i % 2) * 4, b.i % 2, Math.min(1, z + part(t, 370, 460))));
                        g.globalAlpha = 1;
                    }
                    if (q > 0 && q < 1) {
                        const [X, Y] = pts[n];
                        g.save();
                        g.translate(X, Y);
                        g.rotate(-a);
                        flame(g, 11, 40, t, GHOST, -.3);
                        S.light(g, 0, -6, 40, .8, '150, 255, 224');
                        g.restore();
                    }
                });
                if (q > 0 && q < 1 && Math.random() < 110 * dt) {
                    const [X, Y] = pts[n];
                    S.spark(x + Math.cos(a) * X - Math.sin(a) * Y, y + Math.sin(a) * X + Math.cos(a) * Y, rnd(-90, 40), rnd(-130, -10), 'heal', { life: rnd(.2, .45) });
                }
                return undefined;
            });
        });
    },
    'druid-burn'(c) {
        const { S } = c;
        carry(c, { trail: .1, hit: .5 });
        let X = 0, Y = 0, end = -1;
        c.on.push((f) => { var _a, _b; end = S.now; X = f.x; Y = f.y; S.hop(X, Y, 1.2); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .5); for (let i = 34; i--;) {
            const a = rnd(0, TAU), v = rnd(90, 420);
            S.spark(X, Y, Math.cos(a) * v, Math.sin(a) * v * .7 - 60, i % 3 ? 'fire' : 'heal', { life: rnd(.25, .6) });
        } });
        S.run((t, dt) => {
            if (end < 0) {
                if (t > 3000)
                    return false;
                const p = goal(c);
                if (!X) {
                    X = p.x;
                    Y = p.y;
                }
                X = mix(X, p.x, Math.min(1, dt * 9));
                Y = mix(Y, p.y, Math.min(1, dt * 9));
                const q = both(part(t, 0, 160)), d = mid(c.dice), lean = clamp((X - d.x) / 900, -.35, .35) * part(t, 160, 420);
                S.light(S.lo, X, Y, 60 * q, .4, '130, 240, 210');
                at(S.lo, X, Y + 8, 0, 1, 1, () => flame(S.lo, 15 * q, 54 * q, t, GHOST, lean));
                return undefined;
            }
            const s = S.now - end, H = clamp(S.h * .34, 150, 290);
            if (s > 640)
                return false;
            const g = S.hi, q = out(part(s, 0, 190), 2), fade = 1 - inn(part(s, 300, 620), 1.5), R = 58 * (1 - .4 * part(s, 200, 620));
            S.light(S.lo, X, Y, 130, .55 * fade, '255, 170, 80');
            for (const side of [-1, 1])
                for (let j = 0; j < 3; j++) {
                    const G = side < 0 ? S.lo : g;
                    const l = [];
                    for (let i = 0; i <= 26; i++) {
                        const u = i / 26, a = u * 7.4 + j / 3 * TAU - s / 74, r = R * (1 - .72 * u) * q, z = Math.sin(a);
                        if (z * side < -.05) {
                            band(G, l, fade);
                            l.length = 0;
                            continue;
                        }
                        l.push([X + Math.cos(a) * r, Y + 12 - H * u * q + z * r * .3, 17 * Math.sin(Math.min(1, (1 - u) * 1.25) * Math.PI * .5) * fade]);
                    }
                    band(G, l, fade);
                }
            at(S.lo, X, Y + 12, 0, 1, 1, () => { S.lo.globalAlpha = fade * .8; flame(S.lo, 34 * q * fade, H * .55 * q, s, ['#d9531e', '#ff9a3a', '#ffe08a', '#ffffff']); S.lo.globalAlpha = 1; });
            if (Math.random() < 120 * dt * fade) {
                const a = rnd(0, TAU);
                S.spark(X + Math.cos(a) * R, Y - rnd(0, H) * q, -Math.sin(a) * 160, rnd(-260, -60), 'fire', { life: rnd(.25, .5), fall: -60 });
            }
            return undefined;
        });
    },
};
function band(g, l, a) {
    if (l.length < 3)
        return;
    for (const [z, col] of ([[1, '#d9531e'], [.66, '#ff9f3c'], [.3, '#fff0b4']])) {
        poly(g, [...l.map(([x, y, w]) => [x, y - w * z]), ...l.map(([x, y, w]) => [x, y + w * z * .55]).reverse()], true);
        g.globalAlpha = a;
        g.fillStyle = col;
        g.fill();
    }
    g.globalAlpha = 1;
}
export const BOOK = {
    'moon-heal': ['druid-fur'], 'balm-of-the-summer-court': ['druid-balm'],
    'halo-of-spores': ['druid-spores'], 'halo-of-spores-symbiotic': ['druid-spores', { strong: 1 }],
    'summon-wildfire-spirit': ['druid-wildfire'], 'cauterizing-flames-heal': ['druid-cauter'], 'cauterizing-flames-burn': ['druid-burn'],
};
