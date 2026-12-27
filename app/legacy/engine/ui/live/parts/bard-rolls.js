// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/bard-rolls.js
import { clamp, inn, mix, out, part, rnd } from '../kit.js';
import { carry, eta, mid } from '../../roll-fx/forms.js';
import { dragonBreath } from '../star-dragon.js';
import { sword } from './cantrips-draw.js';
import { arm, at, ink, paw, petal, poly, rapier, rose, SOUL, TAU, wing } from './bard-draw.js';
function sweep(g, x, y, R, a, span, w, sy, op = 1, rgb = '176, 200, 236') {
    const N = 26, L = [], M = [], I = [];
    for (let i = 0; i <= N; i++) {
        const q = i / N, b = a - span * q, z = Math.sin(Math.min(1, (1 - q) * 1.08) * Math.PI * .5) * (q < .04 ? q / .04 : 1);
        L.push([x + Math.cos(b) * (R + w * .5 * z), y + Math.sin(b) * (R + w * .5 * z) * sy]);
        I.push([x + Math.cos(b) * (R - w * z), y + Math.sin(b) * (R - w * z) * sy]);
        M.push([x + Math.cos(b) * (R + w * .28 * z), y + Math.sin(b) * (R + w * .28 * z) * sy]);
    }
    g.globalAlpha = op;
    poly(g, [...L, ...I.reverse()], true);
    g.fillStyle = `rgba(${rgb}, .6)`;
    g.fill();
    poly(g, [...L, ...M.reverse()], true);
    g.fillStyle = '#ffffff';
    g.fill();
    g.globalAlpha = 1;
}
const aim = (c) => (t) => { const e = c.first ? null : eta(c), p = c.first || e || mid(c.dice); return [c.first ? 1 : e ? clamp(t / Math.max(1, t + e.ms)) : 0, p.x, p.y]; };
const bump = (c, h) => { var _a, _b; for (const d of c.dice)
    if (d.die.state === 'rest')
        (_b = (_a = c.S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h, turn: rnd(-.12, .12), dx: 0 }); };
export const FORMS = {
    'bard-guard'(c) {
        const { S } = c;
        carry(c, { trail: .6 });
        c.on.push((f) => {
            var _a, _b;
            const b = ((_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.inner) === null || _b === void 0 ? void 0 : _b.call(_a)) || { x0: 8, y0: 8, x1: S.w - 8, y1: S.h - 8 }, A = Math.min((b.x1 - b.x0) / 2 - 10, 430), B = (b.y1 - b.y0) / 2 - 10, X = clamp(f.x, b.x0 + A + 10, b.x1 - A - 10), Y = (b.y0 + b.y1) / 2, DRAW = [160, 1180], HIT = 1420, GONE = [1900, 2300], a0 = Math.atan2((f.y - Y) / B, (f.x - X) / A), IN = -2.3, L = 104;
            const at1 = (a, dent) => { const C = Math.cos(a), N = Math.sin(a), z = 1 - dent * Math.exp(-((Math.atan2(Math.sin(a - IN), Math.cos(a - IN)) / .5) ** 2)); return [X + Math.sign(C) * Math.abs(C) ** .55 * A * z, Y + Math.sign(N) * Math.abs(N) ** .55 * B * z]; };
            let shut = false, hit = false;
            S.hop(f.x, f.y, .8);
            S.run((t, dt) => {
                var _a, _b;
                if (t >= GONE[1])
                    return false;
                const g = S.hi, q = part(t, DRAW[0], DRAW[1]), Q = q * .35 + (q * q * (3 - 2 * q)) * .65, e = a0 + Q * TAU, fade = 1 - part(t, GONE[0], GONE[1]), u = t - HIT, dent = u > 0 ? (u < 170 ? .1 * Math.sin(u / 170 * Math.PI / 2) : .1 * Math.exp(-(u - 170) / 120) * Math.cos((u - 170) / 46)) : 0;
                if (q > 0) {
                    const N = 96;
                    g.lineCap = g.lineJoin = 'round';
                    for (const [w, col] of ([[8, 'rgba(23, 20, 31, .42)'], [4.6, '#9fb2d2'], [1.9, '#ffffff']])) {
                        g.globalAlpha = fade;
                        g.strokeStyle = col;
                        g.lineWidth = w;
                        g.beginPath();
                        for (let i = 0; i <= N * Q; i++) {
                            const [x, y] = at1(a0 + i / N * TAU, dent);
                            g.lineTo(x, y);
                        }
                        if (q < 1) {
                            const [x, y] = at1(e, dent);
                            g.lineTo(x, y);
                        }
                        else
                            g.closePath();
                        g.stroke();
                    }
                    g.globalAlpha = 1;
                }
                if (q < 1) {
                    const [x, y] = at1(e, 0), [x0, y0] = at1(e - .06, 0), r = Math.atan2(y - y0, x - x0), l = 92;
                    g.globalAlpha = Math.min(1, t / 160);
                    at(g, x - Math.cos(r) * l, y - Math.sin(r) * l, r, 1, 1, () => rapier(g, l, 5));
                    g.globalAlpha = 1;
                    if (t > DRAW[0] && Math.random() < 50 * dt)
                        S.spark(x, y, -Math.cos(r) * rnd(20, 160) + rnd(-40, 40), -Math.sin(r) * rnd(20, 160) + rnd(-40, 40), 'steel', { life: rnd(.25, .5) });
                }
                if (!shut && q >= 1) {
                    shut = true;
                    const [x, y] = at1(a0, 0);
                    S.light(g, x, y, 60, .6, '226, 236, 255');
                    for (let i = 20; i--;) {
                        const v = rnd(0, TAU);
                        S.spark(x, y, Math.cos(v) * rnd(30, 210), Math.sin(v) * rnd(30, 210), 'steel', { life: rnd(.25, .55) });
                    }
                }
                const [hx, hy] = at1(IN, Math.max(0, dent));
                if (t > HIT - 320 && t < HIT + 760) {
                    const v = part(t, HIT - 320, HIT), z = part(t, HIT + 170, HIT + 760), dx = -.66, dy = -.75, far = Math.max(hx / .66, hy / .75) + L + 40, d = z > 0 ? out(z, 1.5) * (L + 130) : far * (1 - v ** 1.4);
                    at(g, hx + dx * d, hy + dy * d, Math.atan2(-dy, -dx) - out(z) * .9, 1, 1, () => { g.translate(-L, 0); sword(g, L, 6.4); });
                }
                if (!hit && t >= HIT) {
                    hit = true;
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .5, .4, .4);
                    for (let i = 34; i--;) {
                        const v = -2.42 + rnd(-1.3, 1.3), z = rnd(80, 420);
                        S.spark(hx, hy, Math.cos(v) * z, Math.sin(v) * z, i % 3 ? 'steel' : 'force', { life: rnd(.25, .6), r: rnd(.7, 1.9) });
                    }
                }
                return undefined;
            });
        });
    },
    'bard-sweep'(c) {
        const { S, from } = c;
        carry(c, { trail: .5 });
        c.on.push((f) => {
            var _a, _b;
            const D = Math.max(150, Math.hypot(f.x - from.x, f.y - from.y)), a0 = Math.atan2(f.y - from.y, f.x - from.x), END = 620, W = 1.35, near = Math.min(D, 330);
            const ox = f.x - Math.cos(a0) * near, oy = f.y - Math.sin(a0) * near;
            let hit = 0;
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .8);
            S.run((t, dt) => {
                if (t >= END)
                    return false;
                const g = S.hi, q = out(part(t, 0, 300), 1.5), b = a0 + mix(-W, W, q), fade = 1 - part(t, 280, END);
                sweep(g, ox, oy, near, b, 1.55 * Math.min(1, q * 2.2), 58, 1, fade);
                if (t < 300)
                    at(g, ox + Math.cos(b) * near * .5, oy + Math.sin(b) * near * .5, b, 1, 1, () => rapier(g, near * .54, 5));
                for (let i = Math.ceil(170 * dt * (t < 300 ? 1 : 0)); i--;)
                    S.spark(ox + Math.cos(b) * near * rnd(.8, 1.05), oy + Math.sin(b) * near * rnd(.8, 1.05), -Math.sin(b) * rnd(120, 520), Math.cos(b) * rnd(120, 520), 'steel', { life: rnd(.15, .4) });
                while (hit < 5 && q >= (hit + .5) / 5) {
                    const u = a0 + mix(-W, W, (hit + .5) / 5), x = ox + Math.cos(u) * near, y = oy + Math.sin(u) * near;
                    hit++;
                    S.hop(x, y, .9);
                    for (let i = 6; i--;)
                        S.puff('dust', x, y, -Math.sin(u) * rnd(40, 200), Math.cos(u) * rnd(40, 200), 6, rnd(14, 26), rnd(.25, .5), { lo: true, a: .8 });
                    if (hit === 3)
                        bump(c, 26);
                }
                return undefined;
            });
        });
    },
    'bard-shove'(c) {
        const { S, from } = c;
        carry(c, { trail: .5, hit: .8 });
        const goal = aim(c);
        S.run((t) => {
            const [q, x, y] = goal(t), s = c.first ? 1 : q;
            if (c.first || t > 2600)
                return false;
            const a = Math.atan2(y - from.y, x - from.x), L = Math.min(210, Math.hypot(x - from.x, y - from.y) * .6), e = inn(s, 1.5);
            at(S.hi, mix(from.x, x, e) - Math.cos(a) * L * 1.05, mix(from.y, y, e) - Math.sin(a) * L * 1.05, a, 1, 1, () => rapier(S.hi, L, 5.4));
            return undefined;
        });
        c.on.push((f) => {
            var _a, _b, _c, _d;
            const a = Math.atan2(f.y - from.y, f.x - from.x), C = Math.cos(a), N = Math.sin(a), GO = 104, END = 1050, L = 190, boots = [0, 1, 2].map((i) => ({ T: 330 + i * 95, d: 12 + i * 40, s: i % 2 ? 1 : -1, on: false }));
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .9);
            S.hop(f.x, f.y, 1.1);
            for (const d of c.dice)
                if (d.die.state === 'rest')
                    (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 16, turn: .2, dx: C * 26 });
            for (let i = 22; i--;) {
                const b = a + rnd(-.5, .5), v = rnd(120, 480);
                S.spark(f.x, f.y, Math.cos(b) * v, Math.sin(b) * v, 'steel');
            }
            S.run((t, dt) => {
                if (t >= END)
                    return false;
                const g = S.lo, q = out(part(t, 0, 330), 2.2), fade = 1 - part(t, 720, END);
                g.lineCap = 'round';
                if (t < 170) {
                    const b = 1 - part(t, 0, 170);
                    at(S.hi, f.x - C * (L * 1.05 + 120 * (1 - b)), f.y - N * (L * 1.05 + 120 * (1 - b)), a, 1, 1, () => { S.hi.globalAlpha = b; rapier(S.hi, L, 5.4); S.hi.globalAlpha = 1; });
                }
                for (const m of [-1, 1])
                    for (const [w, col] of ([[10, `rgba(226, 214, 190, ${.35 * fade})`], [3.4, `rgba(255, 249, 232, ${.85 * fade})`]])) {
                        g.strokeStyle = col;
                        g.lineWidth = w * (1 - .4 * q);
                        g.beginPath();
                        for (let i = 0; i <= 8; i++) {
                            const d = GO * q * i / 8, j = Math.sin(i * 2.4 + m) * .8;
                            g.lineTo(f.x + C * d - N * (m * 25 + j), f.y + N * d + C * (m * 25 + j));
                        }
                        g.stroke();
                    }
                if (t < 330)
                    for (const m of [-1, 1])
                        if (Math.random() < 90 * dt)
                            S.puff('dust', f.x + C * GO * q - N * m * 25, f.y + N * GO * q + C * m * 25, C * 60 + rnd(-40, 40), N * 60 + rnd(-40, 40), 6, rnd(12, 22), rnd(.25, .5), { a: .8 });
                for (const b of boots) {
                    if (t < b.T)
                        continue;
                    const x = f.x + C * b.d - N * b.s * 9, y = f.y + N * b.d + C * b.s * 9, z = out(part(t, b.T, b.T + 70));
                    if (!b.on) {
                        b.on = true;
                        S.hop(x, y, .4);
                        for (let i = 5; i--;)
                            S.puff('dust', x, y, -C * rnd(20, 90) + rnd(-30, 30), -N * rnd(20, 90) + rnd(-30, 30), 5, rnd(10, 18), .32, { a: .8 });
                    }
                    g.save();
                    g.globalAlpha = fade * z;
                    g.translate(x, y);
                    g.rotate(a);
                    g.fillStyle = '#fff4d8';
                    g.beginPath();
                    g.ellipse(8, 0, 13, 7, 0, 0, TAU);
                    g.fill();
                    g.beginPath();
                    g.ellipse(-13, 0, 6, 5.4, 0, 0, TAU);
                    g.fill();
                    g.restore();
                }
                return undefined;
            });
        });
    },
    'bard-feint'(c) {
        const { S, from } = c;
        carry(c, { trail: .35, hit: .8 });
        const goal = aim(c);
        let end = -1, X = 0, Y = 0, a = 0;
        c.on.push((f) => { var _a, _b; end = S.now; X = f.x; Y = f.y; S.hop(X, Y, 1); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6); for (let i = 26; i--;) {
            const b = a + rnd(-.32, .32) + (i % 3 ? 0 : Math.PI), v = rnd(140, 620);
            S.spark(X, Y, Math.cos(b) * v, Math.sin(b) * v, 'force', { life: rnd(.2, .5) });
        } });
        S.run((t, dt) => {
            const g = S.hi;
            let q = 1;
            if (end < 0) {
                [q, X, Y] = goal(t);
                if (t > 3000)
                    return false;
                a = Math.atan2(Y - from.y, X - from.x);
            }
            const s = end < 0 ? 0 : S.now - end;
            if (s > 620)
                return false;
            const D = Math.hypot(X - from.x, Y - from.y) || 1, L = Math.min(230, D * .62), C = Math.cos(a), N = Math.sin(a);
            const i = q < .34 ? 0 : q < .66 ? 1 : 2, u = i < 2 ? (q - i * .33) / .33 : (q - .66) / .34, go = i < 2 ? Math.sin(clamp(u) * Math.PI) ** .7 * .72 : inn(clamp(u), 1.7), off = i === 0 ? -.42 : i === 1 ? .4 : 0, A = a + off * (1 - (i === 2 ? u : 0)), back = out(part(s, 190, 560), 1.6), reach = mix(L * .5, D + (i === 2 ? 46 : 0), end < 0 ? go : 1) - back * 200, fade = 1 - part(s, 260, 600);
            const tx = from.x + Math.cos(A) * reach, ty = from.y + Math.sin(A) * reach;
            g.globalAlpha = .95 * fade;
            at(g, tx - Math.cos(A) * L, ty - Math.sin(A) * L, A, 1, 1, () => { rapier(g, L, 5.6); g.beginPath(); g.moveTo(-20, -8); g.lineTo(L, 0); g.lineTo(-20, 8); g.closePath(); g.fillStyle = 'rgba(150, 238, 226, .45)'; g.fill(); });
            at(g, tx - C * (L + 36), ty - N * (L + 36), A, 1, 1, () => { g.beginPath(); g.moveTo(16, -13); g.quadraticCurveTo(-24, -24, -58, -12); g.lineTo(-58, 14); g.quadraticCurveTo(-24, 24, 16, 13); g.closePath(); const l = g.createLinearGradient(-58, 0, 16, 0); l.addColorStop(0, 'rgba(79, 154, 163, 0)'); l.addColorStop(.6, SOUL.mid); l.addColorStop(1, SOUL.hi); ink(g, l, 0); g.beginPath(); g.ellipse(4, 0, 9, 15, 0, 0, TAU); ink(g, SOUL.hi, 1.6, SOUL.edge); });
            g.globalAlpha = 1;
            if (Math.random() < 40 * dt * fade)
                S.puff('fog', tx - Math.cos(A) * L * rnd(0, 1.2), ty - Math.sin(A) * L * rnd(0, 1.2), rnd(-20, 20), rnd(-30, 0), 6, rnd(12, 22), rnd(.25, .5), { a: .4 });
            if (end > 0 && s < 240) {
                const l = 1 - s / 240;
                g.globalAlpha = l;
                g.strokeStyle = '#ffffff';
                g.lineCap = 'round';
                for (let j = 0; j < 4; j++) {
                    const b = a + Math.PI / 4 + j * Math.PI / 2, r0 = 18 + 40 * (1 - l);
                    g.lineWidth = 3.4 * l;
                    g.beginPath();
                    g.moveTo(X + Math.cos(b) * r0, Y + Math.sin(b) * r0);
                    g.lineTo(X + Math.cos(b) * (r0 + 30), Y + Math.sin(b) * (r0 + 30));
                    g.stroke();
                }
                g.globalAlpha = 1;
            }
            return undefined;
        });
    },
    'bard-rose'(c) {
        const { S, from } = c;
        carry(c, { trail: .3, hit: .4 });
        const goal = aim(c), N = 14, leaf = Array.from({ length: N }, (_, i) => ({ a: i / N * TAU, w: rnd(.86, 1.16), p: rnd(0, 6), c: ['#c9536f', '#e07a90', '#f7a9b4'][i % 3] }));
        let end = -1, X = 0, Y = 0, R0 = 30, shut = false;
        let die = null;
        c.on.push((f) => { end = S.now; X = f.x; Y = f.y; R0 = f.d.r; die = f.d; S.hop(X, Y, .6); });
        S.run((t, dt) => {
            const g = S.hi;
            let q = 1;
            if (end < 0) {
                if (t > 3000)
                    return false;
                [q, X, Y] = goal(t);
            }
            else if (die) {
                X = die.x;
                Y = die.y;
            }
            const s = end < 0 ? 0 : S.now - end;
            if (s > 1500)
                return false;
            if (end < 0) {
                const e = inn(q, 1.2), x = mix(from.x, X, e), y = mix(from.y, Y, e) - Math.sin(e * Math.PI) * 40;
                at(g, x, y, t / 170, 1, 1, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-30, 26, -34, 66); g.strokeStyle = '#2d5a3c'; g.lineWidth = 5; g.lineCap = 'round'; g.stroke(); g.beginPath(); g.ellipse(-34, 36, 13, 6, -.7, 0, TAU); ink(g, '#5f9a5c', 1.4); rose(g, 27, .25 + .3 * q, 0); });
                if (Math.random() < 14 * dt)
                    S.dot('d', x, y, rnd(-40, 40), rnd(-20, 60), { c: ['#f7a9b4', '#c9536f'], r: rnd(1.6, 3), life: .5, fall: 120 });
                return undefined;
            }
            const bloom = out(part(s, 0, 230), 1.7), spin = part(s, 170, 1060), close = inn(part(s, 760, 1060), 1.6), a1 = 1 - part(s, 1180, 1490);
            if (s < 260)
                at(g, X, Y, s / 200, 1, 1, () => { g.globalAlpha = 1 - part(s, 150, 260); rose(g, mix(27, R0 * 2, bloom), .5 + .5 * bloom, s / 300); g.globalAlpha = 1; });
            if (s > 130)
                for (const l of leaf) {
                    const b = l.a + spin * 9 + l.p * .05, R = R0 * mix(mix(1.1, 2.15, part(s, 130, 320)), .82, close) * l.w, x = X + Math.cos(b) * R, y = Y + Math.sin(b) * R * mix(.62, .9, close) + Math.sin(s / 120 + l.p) * 5 * (1 - close), z = mix(.7, 1.2, (Math.sin(b) + 1) / 2) * mix(1, 1.75, close);
                    g.globalAlpha = a1;
                    at(g, x, y, b + mix(Math.PI / 2, Math.PI, close), 1, mix(.45 + .55 * Math.abs(Math.sin(s / 150 + l.p)), 1, close), () => petal(g, 0, R0 * .36 * z, l.c));
                    g.globalAlpha = 1;
                }
            if (!shut && s >= 1050) {
                shut = true;
                S.hop(X, Y, .7);
                for (let i = 24; i--;) {
                    const b = rnd(0, TAU), v = rnd(50, 260);
                    S.dot('d', X + Math.cos(b) * R0, Y + Math.sin(b) * R0, Math.cos(b) * v, Math.sin(b) * v, { c: ['#f7a9b4', '#c9536f'], r: rnd(1.4, 3.4), life: rnd(.3, .6), fall: 130 });
                }
            }
            if (spin > 0 && spin < 1)
                S.light(S.lo, X, Y, R0 * 3, .35 * Math.sin(spin * Math.PI), '255, 160, 190');
            return undefined;
        });
    },
    'bard-paw'(c) {
        const { S, from } = c;
        carry(c, { trail: .4, hit: .6 });
        const goal = aim(c);
        let end = -1, X = 0, Y = 0;
        const s0 = 92, turn = from.x > 200 ? -.16 : .16;
        c.on.push((f) => { var _a, _b; end = S.now; X = f.x; Y = f.y; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.5); S.hop(X, Y, 1.7); bump(c, 34); for (let i = 34; i--;) {
            const b = rnd(0, TAU), v = rnd(120, 420);
            S.puff('dust', X + Math.cos(b) * 60, Y + Math.sin(b) * 50, Math.cos(b) * v, Math.sin(b) * v * .85, 9, rnd(20, 38), rnd(.3, .6), { a: .8, lo: i % 2 === 0 });
        } for (let i = 22; i--;) {
            const b = rnd(0, TAU), v = rnd(120, 420);
            S.shard(X + Math.cos(b) * 50, Y + Math.sin(b) * 40, Math.cos(b) * v, Math.sin(b) * v, rnd(2, 6), ['#cdbfa9', '#7d7061', ''], { vz: rnd(180, 460), life: rnd(.4, .8) });
        } });
        S.run((t) => {
            const g = S.hi;
            let q = 1;
            if (end < 0) {
                if (t > 3000)
                    return false;
                [q, X, Y] = goal(t);
            }
            const s = end < 0 ? 0 : S.now - end;
            if (s > 900)
                return false;
            const f = inn(part(q, .35, 1), 2.4), lift = out(part(s, 330, 620), 1.6), z = mix(1.75, 1, f) * (1 + .5 * lift), al = Math.min(1, part(q, .3, .5)) * (1 - lift);
            if (al > 0) {
                const press = end > 0 ? Math.exp(-s / 70) * .13 : 0;
                S.light(S.lo, X, Y, s0 * 1.9, .35 * f * al, '170, 236, 226');
                g.globalAlpha = al * .92;
                at(g, X + (1 - f) * 70, Y + 14 - (1 - f) * 260 - lift * 80, turn, z * (1 + press), z * (1 - press), () => paw(g, s0, part(s, 120, 330) * .8 + (end < 0 ? .25 * (1 - f) : 0)));
                g.globalAlpha = 1;
            }
            if (s > 40)
                for (let i = 0; i < 4; i++) {
                    const w = part(s, 40 + i * 85, 520 + i * 85);
                    if (w <= 0 || w >= 1)
                        continue;
                    const L = S.lo, R = 70 + 190 * out(w, 1.4);
                    L.beginPath();
                    for (let j = 0; j <= 60; j++) {
                        const b = j / 60 * TAU, k = 1 + .045 * Math.sin(b * 17 + i * 2);
                        L.lineTo(X + Math.cos(b) * R * k, Y + Math.sin(b) * R * k * .86);
                    }
                    L.closePath();
                    L.strokeStyle = `rgba(206, 250, 242, ${.85 * (1 - w)})`;
                    L.lineWidth = mix(8, 1.5, w);
                    L.stroke();
                }
            if (s > 120)
                for (const x of [-.72, -.24, .24, .72]) {
                    const l = part(s, 120, 330), a = 1 - part(s, 560, 900), L = S.lo;
                    L.lineCap = 'round';
                    for (const [w, col] of ([[9, `rgba(170, 236, 226, ${.4 * a})`], [3.6, `rgba(250, 255, 253, ${a})`]])) {
                        L.strokeStyle = col;
                        L.lineWidth = w;
                        L.beginPath();
                        L.moveTo(X + x * s0 * 1.05, Y - s0 * 1.05);
                        L.quadraticCurveTo(X + x * s0 * .95, Y - s0 * .6, X + x * s0 * .8, Y - s0 * mix(1.05, -.25, l));
                        L.stroke();
                    }
                }
            return undefined;
        });
    },
    'bard-dragon'(c) { carry(c, { trail: .8, hit: 1 }); dragonBreath(c, { m: 'fire', mid, rnd }); },
    'bard-angel'(c) {
        const { S } = c;
        carry(c, { trail: .6, hit: .6 });
        c.on.push((f) => {
            const END = 1500;
            let out1 = false, burnt = false;
            S.hop(f.x, f.y, .5);
            S.run((ms, dt) => {
                const t = ms * 1.2;
                if (t >= END)
                    return false;
                const { x, y, r } = f.d, g = S.hi, L = r * 3.5, open = out(part(t, 0, 260), 1.7), shut = open * (inn(part(t, 260, 470), 1.6) * (1 - out(part(t, 760, 940), 1.8))), a = open * (1 - part(t, 1180, END)), sy = y - r * 1.15 - 10 * Math.sin(part(t, 0, 260) * Math.PI);
                S.light(S.lo, x, y, r * 4.4, .65 * a, '255, 230, 160');
                if (shut > .6)
                    S.light(g, x, y, r * 2.2, .8 * (shut - .6) * 2.2, '255, 246, 214');
                g.globalAlpha = a;
                for (const m of [-1, 1])
                    at(g, x + m * mix(r * .5, r * 1.5, shut), sy, 0, m, 1, () => { g.rotate(mix(-.75, .55, shut)); wing(g, L * mix(.4, 1, open), shut); });
                g.globalAlpha = 1;
                const q = part(t, 780, 1080);
                if (q > 0 && q < 1) {
                    if (!out1) {
                        out1 = true;
                        for (let i = 16; i--;)
                            S.spark(x, y, rnd(-120, 120), rnd(-220, 0), 'rad');
                    }
                    const Y = y - r * mix(.6, 2.9, out(q, 1.6)), R = r * .44 * (1 - inn(q, 2.6));
                    g.beginPath();
                    for (let i = 0; i < 18; i++) {
                        const b = i / 18 * TAU + t / 200, k = i % 2 ? 1.45 : .8;
                        g.lineTo(x + Math.cos(b) * R * k, Y + Math.sin(b) * R * k);
                    }
                    g.closePath();
                    ink(g, '#6f8a3c', 1.8, '#26331a');
                    if (Math.random() < 60 * dt)
                        S.puff('rad', x + rnd(-R, R), Y + rnd(-R, R), rnd(-20, 20), rnd(-60, -10), 6, 14, .3, { add: true });
                }
                if (!burnt && t >= 1060) {
                    burnt = true;
                    for (let i = 26; i--;) {
                        const b = rnd(0, TAU), v = rnd(40, 240);
                        S.spark(x, y - r * 2.9, Math.cos(b) * v, Math.sin(b) * v, 'rad', { life: rnd(.25, .6) });
                    }
                    S.light(g, x, y - r * 2.9, r * 2, .8, '255, 236, 180');
                }
                if (Math.random() < 30 * dt * a)
                    S.spark(x + rnd(-L, L), sy + rnd(-30, 70), rnd(-12, 12), rnd(20, 70), 'gold', { fall: 20, life: rnd(.4, .8) });
                return undefined;
            });
        });
    },
    'bard-mind'(c) {
        const { S, from } = c;
        carry(c, { trail: .4, hit: .8 });
        const goal = aim(c);
        let end = -1, X = 0, Y = 0, R = 30;
        let die = null;
        const arms = [-1.5, -.55, .55, 1.5].map((s, i) => ({ s, p: i * 1.7 }));
        c.on.push((f) => { end = S.now; die = f.d; R = f.d.r; S.hop(f.x, f.y, .8); });
        S.run((t, dt) => {
            var _a, _b;
            const g = S.hi;
            let q = 1;
            if (end < 0) {
                if (t > 3000)
                    return false;
                [q, X, Y] = goal(t);
            }
            else if (die) {
                X = die.x;
                Y = die.y;
            }
            const s = end < 0 ? 0 : S.now - end;
            if (s > 1140)
                return false;
            const D = Math.hypot(X - from.x, Y - from.y) || 1, a = Math.atan2(Y - from.y, X - from.x), C = Math.cos(a), N = Math.sin(a), grip = out(part(s, 0, 240), 1.6), back = inn(part(s, 780, 1130), 1.6), reach = Math.min(1, inn(q, 1.15)) * (1 - back), gulp = part(s, 220, 800);
            for (const m of arms) {
                const n = 22, pts = [];
                for (let i = 0; i <= n; i++) {
                    const u = i / n * reach, wav = Math.sin(u * 9 + m.p * 1.6 - t / 130) * 30 * (1 - grip * .2) * Math.sin(u * Math.PI), side = m.s * 62 * Math.sin(u * Math.PI * .8) + wav, d = u * (D - R * 1.1 * grip);
                    pts.push([from.x + C * d - N * side, from.y + N * d + C * side]);
                }
                if (grip > 0 && back < .25) {
                    const [lx, ly] = pts[n], b0 = Math.atan2(ly - Y, lx - X);
                    for (let i = 1; i <= 9; i++)
                        pts.push([X + Math.cos(b0 + Math.sign(m.s) * i * .25 * grip * (1 - back * 4)) * R * 1.16, Y + Math.sin(b0 + Math.sign(m.s) * i * .25 * grip * (1 - back * 4)) * R * 1.16]);
                }
                g.globalAlpha = Math.min(1, reach * 5);
                arm(g, pts, 17, 3.6);
                g.globalAlpha = 1;
                if (gulp > 0)
                    for (let k = 0; k < 3; k++) {
                        const u = (gulp * 2.3 - k * .33 - m.p * .05);
                        if (u <= 0 || u >= 1)
                            continue;
                        const p = pts[Math.round((1 - u) * n)], z = 9.5 * Math.sin(Math.min(1, u * 1.2) * Math.PI) ** .4;
                        S.light(g, p[0], p[1], 34, .7, '255, 160, 226');
                        g.beginPath();
                        g.ellipse(p[0], p[1], z * 1.25, z, a, 0, TAU);
                        ink(g, '#ffd0f0', 1.4, '#7a2f7a');
                    }
            }
            if (gulp > 0 && gulp < 1) {
                S.light(S.lo, X, Y, R * 3, .5 * Math.sin(gulp * Math.PI), '232, 130, 220');
                if (Math.random() < 50 * dt) {
                    const b = rnd(0, TAU);
                    S.spark(X + Math.cos(b) * R, Y + Math.sin(b) * R, -C * rnd(60, 220) + rnd(-50, 50), -N * rnd(60, 220) + rnd(-50, 50), 'psy', { life: rnd(.2, .5) });
                }
                if (die && die.die.state === 'rest' && Math.random() < 5 * dt)
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, die.die, { h: 7, turn: rnd(-.08, .08), dx: 0 });
            }
            return undefined;
        });
    },
};
export const BOOK = {
    'defensive-flourish': ['bard-guard'], 'slashing-flourish': ['bard-sweep'], 'mobile-flourish': ['bard-shove'],
    'masters-defensive-flourish': ['bard-guard'], 'masters-slashing-flourish': ['bard-sweep'], 'masters-mobile-flourish': ['bard-shove'],
    'tale-2': ['bard-feint'], 'tale-7': ['bard-rose'], 'tale-9': ['bard-paw'], 'tale-10': ['bard-dragon'], 'tale-11': ['bard-angel'], 'tale-12': ['bard-mind'],
};
