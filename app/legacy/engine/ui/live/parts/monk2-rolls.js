// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/monk2-rolls.js
import { carry } from '../../roll-fx/forms.js';
import { crack } from '../../roll-fx/draw.js';
import { both, clamp, inn, mix, out, rnd } from '../kit.js';
import { at, curve, hash, lens, line, needle, poly, run, seal, stream, TAU, thread, TINT, torrent } from './monk2-draw.js';
import { put } from '../lens.js';
import { ready } from './redo3-lens.js';
import { STORM } from './redo4-lens.js';
import { over } from './paladin-draw.js';
import { chips, dust, heap, kick, lies, rig, spray } from './maneuvers-rolls.js';
const part = (s, a, b) => clamp((s - a) / (b - a));
const jolt = (s, T, d, w) => (s < T ? 0 : Math.exp(-(s - T) / d) * Math.cos((s - T) / w));
const big = (S) => clamp(S.w / 390, .85, 1.35);
const bite = (p, a, b) => { const n = p.length - 1, i = Math.floor(clamp(a) * n), j = Math.ceil(clamp(b) * n); return p.slice(i, j + 1); };
const GOLD = '255, 214, 120';
const RGB = { fire: '255, 140, 50', cold: '170, 220, 250', elec: '130, 160, 255', acid: '180, 220, 60', poi: '120, 190, 110' };
const gust = (S, el, x, y, a, v, r0, r1, life, drag = 1.1) => {
    const C = Math.cos(a), N = Math.sin(a), h = Math.random();
    if (el === 'elec') {
        if (h < .5)
            S.spark(x, y, C * v, N * v, 'elec', { life, fall: 0, drag: 1 });
        return;
    }
    if (h < .62)
        S.puff(PUFF[el], x, y, C * v, N * v, r0, r1, life, { lo: true, a: el === 'fire' ? .95 : .8, drag });
    else if (el === 'cold' && h < .78)
        S.shard(x, y, C * v, N * v, rnd(2, 6), ['#ffffff', '#9fd4ee', '#e8f8ff'], { life, fall: 0 });
    else if (el === 'acid' && h < .8)
        S.dot('d', x, y, C * v, N * v, { c: ['#f7ffc0', '#a8d432'], r: rnd(1.6, 4), life, fall: 240, drag: 1 });
    else
        S.spark(x, y, C * v, N * v, el, { life: life * .8, fall: el === 'fire' ? -60 : 0, drag: 1 });
};
const PUFF = { fire: 'fire', cold: 'cold', poi: 'poi', acid: 'acid' };
export const FORMS = {
    'monk2-bolt'(c) {
        const { S } = c, k = big(S), two = !!c.p.two, arms = two ? [-1, 1] : [1];
        carry(c, { trail: .5, hit: .45 });
        let hit = 0, sx = 0;
        rig(c, 330, ({ t, s, X, Y, hx, hy, r }) => {
            var _a, _b;
            if (!sx)
                sx = clamp(c.from.x, two ? 90 * k : 40, S.w - (two ? 90 * k : 40));
            const base = S.h + 30;
            const x1 = s < 0 ? X : hx, y1 = s < 0 ? Y : hy, q = s < 0 ? 0 : inn(part(s, 0, 210), 1.3);
            for (const m of arms) {
                const px = sx + (two ? m * 74 * k : 0);
                if (q >= 1)
                    continue;
                const L = Math.hypot(x1 - px, y1 - base) || 1, nx = -(y1 - base) / L, ny = (x1 - px) / L, p = run(26, (u) => { const v = mix(q, 1, u), w = (two ? m * 17 * k * Math.sin(v * Math.PI * 2.5 - t / 90) * Math.sin(v * Math.PI) : 0) + (s < 0 ? 0 : Math.sin(v * 16 - s / 14) * 4 * k * Math.sin(u * Math.PI) * (1 - q)); return ([mix(px, x1, v) + nx * w, mix(base, y1, v) + ny * w]); });
                line(S.lo, p, [[9 * k, `rgba(${GOLD}, .22)`], [4.4 * k, `rgba(${GOLD}, .7)`], [1.8 * k, '#fffbe6']]);
            }
            if (two && s < 210)
                for (const m of arms) {
                    const a = t / 70 + (m > 0 ? Math.PI : 0), z = r * mix(1.5, .4, q);
                    S.light(S.lo, X + Math.cos(a) * z, Y + Math.sin(a) * z * .8, 16 * k, .9, GOLD);
                }
            if (!hit && s >= 0) {
                hit = 1;
                S.hop(hx, hy, 1.1);
            }
            if (hit === 1 && s >= 210) {
                hit = 2;
                const a = Math.atan2(Y - base, X - sx);
                for (const m of arms)
                    spray(S, X, Y, two ? (m > 0 ? 0 : Math.PI) : a, two ? .7 : 1.2, two ? 24 : 34, 460, 'rad');
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, two ? .7 : .5);
                if (two)
                    kick(S, c.dice, { h: 7, turn: .16 });
            }
            if (s > 200) {
                const z = part(s, 200, 480);
                S.light(S.lo, X, Y, r * mix(1.6, 3.2, out(z)), .5 * (1 - z), GOLD);
            }
            return undefined;
        });
    },
    'monk2-sunburst'(c) {
        const { S } = c, k = big(S), IN = 180, seed = rnd(0, 90);
        let sx = 0, sy = 0, gone = false, R0 = 0;
        carry(c, { trail: .6, hit: .25 });
        const shade = ([]);
        rig(c, 620, ({ t, dt, s, X, Y, fx, fy, r, R }) => {
            var _a, _b, _c, _d;
            const g = S.lo;
            if (s < 0) {
                corona(g, X, Y, r * 1.5, t, .8, seed);
                return undefined;
            }
            if (s < IN) {
                const q = part(s, 0, IN), x = mix(X, fx, q), y = mix(Y, fy, q);
                corona(g, x, y, mix(Math.max(R, r * 1.7), 7, inn(q, 1.5)), t, 1, seed);
                if (Math.random() < 90 * dt)
                    for (let i = 3; i--;) {
                        const a = rnd(0, TAU), d = rnd(70, 150) * k;
                        S.spark(x + Math.cos(a) * d, y + Math.sin(a) * d, -Math.cos(a) * d * 5, -Math.sin(a) * d * 5, 'rad', { life: .19, fall: 0, drag: .2 });
                    }
                return undefined;
            }
            if (!gone) {
                gone = true;
                sx = fx;
                sy = fy;
                R0 = Math.min(178 * k, S.w * .47);
                S.hop(sx, sy, 1.9);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.1);
                for (const d of c.dice) {
                    const D = Math.hypot(d.x - sx, d.y - sy), a = D > 4 ? Math.atan2(d.y - sy, d.x - sx) : rnd(0, TAU);
                    shade.push({ a, w: D > 4 ? Math.asin(clamp(d.r / Math.max(D, d.r * 1.05))) : 0, d: Math.max(D, 1) });
                    (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 13, early: 260, dx: Math.cos(a) * 7, dy: Math.sin(a) * 5, turn: rnd(-.15, .15) });
                }
                for (let i = 70; i--;) {
                    const a = rnd(0, TAU), v = rnd(180, 760);
                    S.spark(sx, sy, Math.cos(a) * v, Math.sin(a) * v, i % 3 ? 'rad' : 'fire', { life: rnd(.25, .7), fall: 60 });
                }
            }
            const z = s - IN, q = out(part(z, 0, 300), 1.8), off = part(z, 150, 470), W = 62;
            if (off >= 1)
                return false;
            for (let i = 0; i < W; i++) {
                const a = i / W * TAU + seed, h0 = hash(i + seed), h1 = hash(i * 3 + seed);
                if (h0 < .16)
                    continue;
                let stop = R0 * mix(.62, 1.12, h1);
                for (const d of shade) {
                    const u = Math.abs(((a - d.a + Math.PI * 5) % TAU) - Math.PI);
                    if (d.w && u < d.w * .5)
                        stop = Math.min(stop, d.d * .8);
                }
                const e = stop * q, b = Math.min(e, stop * inn(part(z, 70, 460), 1.1));
                if (e - b < 2)
                    continue;
                const w = .055 * mix(.5, 1.3, h0);
                poly(g, [[sx + Math.cos(a - w * .4) * b, sy + Math.sin(a - w * .4) * b], [sx + Math.cos(a - w) * e, sy + Math.sin(a - w) * e], [sx + Math.cos(a + w) * e, sy + Math.sin(a + w) * e], [sx + Math.cos(a + w * .4) * b, sy + Math.sin(a + w * .4) * b]], true);
                g.fillStyle = `rgba(${i % 3 ? '255, 190, 70' : '255, 240, 190'}, ${mix(.34, .68, h1) * (1 - off)})`;
                g.fill();
            }
            corona(g, sx, sy, R0 * q, t, 1 - both(part(z, 130, 440)), seed);
            S.light(g, sx, sy, R0 * 1.2, .34 * (1 - off), GOLD);
            return undefined;
        });
    },
    'monk2-harm'(c) {
        const { S } = c, k = big(S), T = 240;
        let hit = false, y0 = 0, wob = rnd(0, 9);
        carry(c, { trail: .5, hit: .35 });
        rig(c, 900, ({ dt, s, fx, fy, t }) => {
            var _a, _b;
            if (s < 0)
                return undefined;
            if (!y0)
                y0 = 1;
            const g = S.lo, on = part(s, 0, 200), px = fx, N = 46, end = 1 - part(s, 980, 1240);
            const vein = (u) => ([mix(-20, S.w + 20, u), fy + Math.sin(u * 7 + wob) * 13 * k + Math.sin(u * 17 + wob) * 5 * k - (u - .5) * 40 * k]), u0 = (px + 20) / (S.w + 40), dry = part(s, T, T + 420), swell = both(part(s, T - 60, T + 170)), pts = run(N, vein), beat = .5 + .5 * Math.sin(t / 95);
            g.save();
            g.globalAlpha *= end;
            const cut = Math.round(u0 * N), A = pts.slice(Math.max(0, Math.round(cut - on * cut)), cut + 1), B = pts.slice(cut, Math.round(mix(cut, N, on)) + 1);
            if (A.length > 1) {
                const w = (i) => (7 + 2 * beat) * k * (1 + swell * 1.25 * Math.max(0, 1 - Math.abs(i - (A.length - 3)) / 6));
                for (const [e, col] of ([[4, '#3a0a1c'], [0, '#a01f3e'], [-4, '#ec6a72']])) {
                    for (let i = 1; i < A.length; i++)
                        line(g, [A[i - 1], A[i]], [[Math.max(1, w(i) + e * k * .8), col]]);
                }
            }
            if (B.length > 1) {
                const D = Math.max(1, Math.round(dry * B.length));
                if (D < B.length)
                    line(g, B.slice(D - 1), [[11 * k, '#3a0a1c'], [7.4 * k, '#a01f3e'], [3 * k, '#ec6a72']]);
                if (dry > 0) {
                    line(g, B.slice(0, D), [[7 * k, '#2a2630'], [4.2 * k, '#8d8496'], [1.4 * k, '#cfc6d6']]);
                    for (let i = 2; i < D; i += 2) {
                        const [x, y] = B[i], a = (hash(i + wob) - .5) * 1.6 + (i % 4 ? Math.PI / 2 : -Math.PI / 2), L = mix(8, 24, hash(i * 7)) * k;
                        line(g, [[x, y], [x + Math.cos(a) * L * .5 + 3, y + Math.sin(a) * L * .5], [x + Math.cos(a) * L, y + Math.sin(a) * L]], [[1.6, '#8d8496']]);
                    }
                }
            }
            g.restore();
            const [vx, vy] = vein(u0);
            if (!hit && s >= T) {
                hit = true;
                S.hop(vx, vy, 1.4);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7);
                kick(S, c.dice, { h: 3, turn: .3, spin: .4 });
                spray(S, vx, vy, Math.PI, .8, 24, 320, 'blood');
            }
            if (dry > 0 && dry < 1 && Math.random() < 80 * dt) {
                const [x, y] = B[Math.min(B.length - 1, Math.round(dry * B.length))] || [vx, vy];
                S.spark(x, y, rnd(-70, 70), rnd(-160, -20), 'necro', { fall: 260 });
            }
            return undefined;
        });
    },
    'monk2-needles'(c) {
        const { S } = c, k = big(S), AT = [150, 270, 390], TURN = 490, PULL = 740;
        let n = 0, hit = false, pulled = false, s0 = -1;
        carry(c, { trail: .5, hit: .3 });
        rig(c, 1080, ({ s: now, z, fx, fy, r, R }) => {
            var _a, _b;
            if (now < 0)
                return undefined;
            if (s0 < 0 && z >= -150)
                s0 = now;
            if (s0 < 0)
                return undefined;
            const s = now - s0;
            const D = Math.max(R, r) + 25 * k, g = S.lo, spot = ([-2.75, -1.57, -.39].map((a) => [fx + Math.cos(a) * D * 1.08, fy + Math.sin(a) * D * .92 + 4])), L = 66 * k, hurt = 1 - both(part(s, TURN, TURN + 260)), warm = both(part(s, TURN - 60, TURN + 200)) * (1 - part(s, PULL + 60, PULL + 330));
            if (hurt > 0) {
                const z = out(part(s, 0, 160));
                for (let i = 0; i < 3; i++) {
                    const p = run(28, (u) => { const a = u * TAU, w = D * (.98 - i * .21) * z * (1 + .1 * Math.sin(a * 3 + i * 2) + .05 * Math.sin(a * 7 + i)); return ([fx + Math.cos(a) * w, fy + Math.sin(a) * w * .86]); });
                    poly(g, p, true);
                    g.fillStyle = `rgba(${['122, 74, 150', '150, 70, 128', '176, 92, 120'][i]}, ${.2 * hurt})`;
                    g.fill();
                }
            }
            if (warm > 0) {
                const p = [...spot, spot[0]];
                for (let i = 0; i < 3; i++) {
                    const [a, b] = [p[i], p[i + 1]], q = curve([a, [(a[0] + b[0]) / 2 + (fx - (a[0] + b[0]) / 2) * .3, (a[1] + b[1]) / 2 + (fy - (a[1] + b[1]) / 2) * .3], b], 9), z = part(s, TURN + i * 60, TURN + 160 + i * 60);
                    if (z > .06)
                        line(g, bite(q, 0, z), [[8 * k, `rgba(140, 226, 150, ${.26 * warm})`], [2.6 * k, `rgba(210, 255, 196, ${.9 * warm})`]]);
                }
                S.light(g, fx, fy, D * 1.7, .34 * warm, '160, 235, 150');
            }
            const pull = inn(part(s, PULL, PULL + 260), 1.6), rise = pull * (fy + 200 * k), tw = jolt(s, TURN, 150, 22) * .16;
            while (n < 3 && s >= AT[n]) {
                const [x, y] = spot[n];
                S.hop(x, y, .5);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .18);
                spray(S, x, y, -Math.PI / 2, 1.2, 9, 190, 'heal');
                n++;
            }
            if (!hit && s >= TURN) {
                hit = true;
                kick(S, c.dice, { h: 5, turn: .1 });
                for (const [x, y] of spot)
                    spray(S, x, y, -Math.PI / 2, 1.6, 12, 210, 'heal', { fall: 0 });
            }
            if (!pulled && s >= PULL) {
                pulled = true;
                for (const [x, y] of spot)
                    spray(S, x, y, -Math.PI / 2, .7, 10, 330, 'heal');
            }
            const lean = (i) => (i - 1) * .26 + tw;
            for (let i = 0; i < 3; i++) {
                const q = part(s, AT[i] - 150, AT[i]);
                if (q <= 0)
                    continue;
                const a = lean(i) + jolt(s, AT[i], 70, 9) * .09, f = (1 - inn(q, 1.3)) * (fy + 160 * k) + rise, x = spot[i][0] + Math.sin(a) * f, y = spot[i][1] - Math.cos(a) * f;
                at(S.hi, x, y, a, 1, 1, () => { needle(S.hi, L); if (q < 1) {
                    const l = S.hi.createLinearGradient(0, -L, 0, -L - 90 * k);
                    l.addColorStop(0, 'rgba(230, 240, 250, .5)');
                    l.addColorStop(1, 'rgba(230, 240, 250, 0)');
                    S.hi.fillStyle = l;
                    S.hi.fillRect(-1.2, -L - 90 * k, 2.4, 90 * k);
                } });
            }
            return undefined;
        });
    },
    'monk2-shroud'(c) {
        const { S } = c, k = big(S), P1 = 190, P2 = 370, B = 450, OFF = 570;
        let n = 0, off = false, lit = false;
        carry(c, { trail: .5, hit: .3 });
        rig(c, 980, ({ t, s, left, fx: fx0, fy }) => {
            var _a, _b, _c, _d;
            const g = S.lo, W = Math.min(S.w * .45, 186 * k), H = 78 * k, fx = clamp(fx0, W + 8, S.w - W - 8), come = s < 0 ? out(clamp(1 - (left - 30) / 330), 1.7) : 1, pull = inn(part(s, OFF, OFF + 250), 1.7), y = fy - (1 - come) * (fy + H + 40) - pull * (fy + H * 2 + 60), press = Math.max(jolt(s, P1, 90, 60), jolt(s, P2, 90, 60)), breath = both(part(s, B - 60, B + 90)) * (1 - pull);
            if (come > 0 && pull < 1) {
                const N = 26, top = run(N, (u) => ([fx - W + u * 2 * W, y - H + Math.sin(u * 19 + 1) * 3 * k - pull * 40 * Math.sin(u * Math.PI)])), bot = run(N, (u) => ([fx - W * (1 - pull * .5) + u * 2 * W * (1 - pull * .5), y + H * .8 + Math.sin(u * 23 + t / 60 * pull) * (3 + 14 * pull) * k + pull * 70 * k]));
                const wave = (m) => run(8, (u) => ([fx + m * (W * (1 - pull * .5 * u) + Math.sin(u * 9 + m) * 5 * k + Math.sin(u * Math.PI) * 5 * k), mix(top[0][1], bot[0][1], u)]));
                poly(g, [...top, ...wave(1), ...[...bot].reverse(), ...wave(-1).reverse()], true);
                const l = g.createLinearGradient(0, y - H, 0, y + H);
                l.addColorStop(0, '#8b8173');
                l.addColorStop(.45, '#b9ae9c');
                l.addColorStop(1, '#7c7264');
                g.fillStyle = l;
                g.fill();
                g.strokeStyle = '#3c352c';
                g.lineWidth = 1.6;
                g.stroke();
                g.lineCap = 'round';
                for (let i = 0; i < 11; i++) {
                    const u = (i + .5) / 11, x = fx - W + u * 2 * W, b = Math.sin(u * Math.PI) * (breath * 15 - Math.max(0, press) * 9) * k;
                    g.beginPath();
                    g.moveTo(x, y - H + 5);
                    g.quadraticCurveTo(x + (x - fx) * .12, y - b, x + (hash(i) - .5) * 16, y + H * .72);
                    g.strokeStyle = `rgba(62, 54, 46, ${.3 + .3 * hash(i + 3)})`;
                    g.lineWidth = mix(1.2, 3.4, hash(i + 5)) * k;
                    g.stroke();
                }
                const cx = fx, cy = y - H * .12;
                const m = g.createRadialGradient(cx, cy - 10 * breath, 4, cx, cy, W * .72);
                m.addColorStop(0, `rgba(255, 246, 222, ${.2 + .5 * breath})`);
                m.addColorStop(.7, 'rgba(255, 246, 226, .06)');
                m.addColorStop(1, 'rgba(120, 108, 100, .0)');
                g.fillStyle = m;
                g.beginPath();
                g.ellipse(cx, cy, W * .74, H * .72 * (1 + .1 * breath), 0, 0, TAU);
                g.fill();
            }
            if (s < 0)
                return undefined;
            if (n < 1 && s >= P1) {
                n = 1;
                S.hop(fx, fy, .9);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .55);
                kick(S, c.dice, { h: 11 });
            }
            if (n < 2 && s >= P2) {
                n = 2;
                S.hop(fx, fy, 1.1);
                (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.thud) === null || _d === void 0 ? void 0 : _d.call(_c, .65);
                kick(S, c.dice, { h: 7 });
            }
            if (!lit && s >= B) {
                lit = true;
                c.dice.forEach((d) => { var _a, _b; return (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 20, early: 260, turn: rnd(-.12, .12) }); });
                for (let i = 26; i--;)
                    S.spark(fx + rnd(-W, W) * .7, fy + rnd(-.6, .4) * H, rnd(-40, 40), rnd(-190, -50), 'heal', { fall: -40, life: rnd(.4, .9) });
            }
            if (!off && s >= OFF + 60) {
                off = true;
                kick(S, c.dice, { h: 5, dy: -4, turn: -.06 });
                dust(S, fx, fy - H * .4, -Math.PI / 2, .9, 9, 260, 26);
            }
            const w = part(s, OFF, OFF + 160) * (1 - part(s, OFF + 200, OFF + 520));
            S.light(g, fx, fy, W * 1.25, .46 * w, '255, 226, 160');
            return undefined;
        });
    },
    'monk2-arms'(c) {
        const { S } = c, k = big(S);
        let hit = false, ax = 0, ay = 0, AR = 0, T = 1e9;
        carry(c, { trail: .6, hit: .5 });
        rig(c, 960, ({ t, s, z, hx, hy, fx, fy, r, R }) => {
            var _a, _b;
            if (s < 0)
                return undefined;
            if (T > 1e8 && z >= -170)
                T = s + 90;
            if (T > 1e8)
                return undefined;
            if (!hit) {
                ax = fx || hx;
                ay = fy || hy;
                AR = Math.max(R, r * 1.6);
            }
            const sz = Math.min(58 * k, S.w * .15), D = Math.min(AR + sz * 1.05, S.w / 2 - sz * .78), cx = clamp(ax, D + sz * .7, S.w - D - sz * .7), go = out(part(s, T - 200, T), 1.3), off = part(s, T + 520, T + 920), deep = over(part(s, T, T + 90)), y = ay - 6 * k;
            for (const m of [-1, 1]) {
                const x = cx + m * D, x0 = m < 0 ? -30 : S.w + 30;
                for (let i = 0; i < 5; i++) {
                    const u = (i - 2) / 2, p = curve([[x0, y - 150 * k + u * 70 * k], [mix(x0, x, .5), y - 120 * k + u * 40 * k + Math.sin(t / 80 + i) * 4], [x + m * sz * .5, y + u * sz * .5 - sz * .5], [x, y + u * sz * .34]], 8);
                    thread(S.lo, p, part(s, T, T + 190), go, (2.6 - Math.abs(u)) * k, t);
                }
                seal(S.lo, x, y, sz * 1.1, m * .2, deep, Math.min(1, part(s, T, T + 30)) * (1 - inn(off, 1.4)));
            }
            if (!hit && s >= T) {
                hit = true;
                ax = cx;
                S.hop(ax, ay, 2);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.2);
                kick(S, c.dice, { h: 22, turn: rnd(-.2, .2) });
                for (const m of [-1, 1]) {
                    const x = ax + m * D;
                    crack(S, x, y, { n: 6, len: 58 * k, ms: 620, rgb: '190, 244, 232', w: 1.8 });
                    spray(S, x, y, -Math.PI / 2, 1.6, 30, 440, 'force');
                    for (const a of [0, Math.PI])
                        dust(S, x + Math.cos(a) * sz * .6, y + sz * .3, a, .7, 6, 240, 24);
                }
            }
            if (s > T) {
                const q0 = part(s, T, T + 420);
                for (let i = 0; i < 3; i++) {
                    const q = clamp(q0 * 1.5 - i * .2);
                    if (q <= 0 || q >= 1)
                        continue;
                    S.lo.beginPath();
                    S.lo.ellipse(ax, y, D * mix(.95, .25, q), D * .5 * mix(.95, .25, q), 0, 0, TAU);
                    S.lo.strokeStyle = `rgba(180, 240, 232, ${.6 * (1 - q)})`;
                    S.lo.lineWidth = 2.6 * (1 - q) + .6;
                    S.lo.stroke();
                }
            }
            return undefined;
        });
    },
    'monk2-fists'(c) {
        const { S } = c, k = big(S), T1 = 180, T2 = 440;
        let n = 0;
        const marks = ([]);
        carry(c, { trail: .5, hit: .35 });
        rig(c, 940, ({ t, s, fx, fy, r }) => {
            var _a, _b;
            if (s < 0)
                return undefined;
            const sz = 54 * k;
            for (const [i, m, T, a] of ([[0, -1, T1, .5], [1, 1, T2, Math.PI - .62]])) {
                const C = Math.cos(a), N = Math.sin(a), q = inn(part(s, T - 170, T), 1.6), far = 420 * k;
                if (s > T - 170 && s < T + 130)
                    for (let j = 0; j < 4; j++) {
                        const o = (j - 1.5) * sz * .3, p = run(24, (u) => { const d = r * .7 + far * (1 - u), w = Math.sin(u * 5 + j + t / 70) * 5 * k * (1 - u); return ([fx - C * d - N * (o * mix(1.7, 1, u) + w), fy - N * d + C * (o * mix(1.7, 1, u) + w)]); });
                        thread(S.lo, p, Math.max(q - .5, part(s, T, T + 130)), q, (i ? 3.4 : 2.7) * k, t);
                    }
                if (n === i && s >= T) {
                    n++;
                    marks.push({ x: fx - C * r * .2, y: fy - N * r * .2, a, t: s });
                    S.hop(fx, fy, i ? 1.9 : 1.2);
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, i ? 1.1 : .7);
                    kick(S, c.dice, { h: i ? 17 : 8, dx: C * 7, dy: N * 4, turn: m * .14 });
                    spray(S, fx + C * r, fy + N * r, a, .9, i ? 40 : 22, i ? 520 : 360, 'force');
                    crack(S, fx, fy, { n: i ? 8 : 5, len: (i ? 78 : 50) * k, ms: 560, rgb: '190, 244, 232', w: 1.8 });
                }
            }
            marks.forEach((q, i) => { const z = part(s, q.t + 220, q.t + 760), d = over(part(s, q.t, q.t + 90)), g = S.lo, R = (r * (i ? 1.75 : 1.3) + z * 8 * k) * mix(1.3, 1, d); if (z >= 1)
                return; g.save(); g.globalAlpha *= 1 - z; const l = g.createRadialGradient(q.x, q.y, R * .5, q.x, q.y, R * 1.35); l.addColorStop(0, 'rgba(90, 214, 200, .05)'); l.addColorStop(.7, 'rgba(90, 214, 200, .34)'); l.addColorStop(1, 'rgba(90, 214, 200, 0)'); g.fillStyle = l; g.beginPath(); g.arc(q.x, q.y, R * 1.35, 0, TAU); g.fill(); g.lineWidth = (i ? 4.4 : 3) * k; g.strokeStyle = 'rgba(6, 18, 34, .9)'; g.beginPath(); g.arc(q.x, q.y, R, Math.PI, TAU); g.stroke(); g.strokeStyle = 'rgba(200, 252, 240, .92)'; g.beginPath(); g.arc(q.x, q.y, R, .05, Math.PI - .05); g.stroke(); g.restore(); });
            return undefined;
        });
    },
    'monk2-breath'(c) {
        const { S } = c, k = big(S);
        if (!TINT[c.m])
            c.m = 'fire';
        const el = c.m, T = el === 'elec' ? 980 : 620;
        let ax = 0, ay = 0, hit = false, more = 0, a0 = -Math.PI / 2, R0 = 0;
        carry(c, { trail: .5, hit: .55 });
        if (el === 'elec')
            ready(STORM);
        rig(c, el === 'elec' ? 1460 : 1100, ({ t, dt, s, X, Y, fx, fy, r, R }) => {
            var _a, _b;
            if (!ax)
                ax = clamp(c.from.x, S.w * .3, S.w * .7);
            if (!hit) {
                ay = S.h + 60 * k;
                R0 = Math.max(R, r) + 16 * k;
            }
            const tx = s < 0 ? X : fx, ty = s < 0 ? Y : fy, L = Math.hypot(tx - ax, ty - ay), a = Math.atan2(ty - ay, tx - ax);
            if (s < 80)
                a0 = a;
            const far = L + 230 * k + fy * .4, head = s < 0 ? L - r * .4 : mix(L, far, out(part(s, 0, 210), 1.3)), tail = inn(part(s, T - 130, T + 170), 1.3) * far;
            if (s > T + 520)
                return false;
            if (el === 'elec' && tail < head - 20) {
                const g = S.lo;
                g.save();
                g.globalCompositeOperation = 'lighter';
                put(g, STORM, 0, 0, S.w, S.h, Math.min(1, Math.sqrt(260000 / (S.w * S.h))), { A: [ax, ay], AX: [Math.cos(a0), Math.sin(a0)], TG: [tx, ty], RD: s < 0 ? r * 1.4 : mix(r * 1.4, Math.min(R0 * .86, 74 * k), part(s, 0, 200)), HEAD: head, TAIL: tail, PW: part(t, 0, 90) * (1 - .6 * part(s, T - 160, T + 160)), t: t / 1000, K: k });
                g.restore();
            }
            if (tail < head) {
                const g = S.lo, D = Math.min(head, S.h * .8), z = .6 * (1 - part(s, T - 200, T + 120)) * (el === 'elec' ? .5 : 1), l = g.createRadialGradient(ax, ay, 20 * k, ax, ay, D);
                l.addColorStop(0, `rgba(${RGB[el]}, ${.5 * z})`);
                l.addColorStop(.5, `rgba(${RGB[el]}, ${.16 * z})`);
                l.addColorStop(1, `rgba(${RGB[el]}, 0)`);
                g.save();
                g.translate(ax, ay);
                g.rotate(a0);
                g.scale(1, .4);
                g.translate(-ax, -ay);
                g.fillStyle = l;
                g.beginPath();
                g.arc(ax, ay, D, 0, TAU);
                g.fill();
                g.restore();
            }
            if (s < T) {
                more += (s < 0 ? 330 : 280) * dt;
                const gap = s < 0 ? 0 : Math.atan(R0 / Math.max(L, 1)) * .8;
                while (more > 1) {
                    more--;
                    let v = (rnd(-1, 1) + rnd(-1, 1)) * .23;
                    if (Math.abs(v) < gap)
                        v = Math.sign(v || 1) * (gap + rnd(0, .12));
                    gust(S, el, ax + Math.cos(a0 + v) * 20 * k + rnd(-16, 16) * k, ay + Math.sin(a0 + v) * 20 * k, a0 + v, rnd(480, 1300) * k * Math.max(1, S.h / 860), rnd(7, 14) * k, rnd(40, 78) * k, rnd(.5, .95), .35);
                }
            }
            if (!hit && s >= 0) {
                hit = true;
                S.hop(fx, fy, 1.7);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1);
                kick(S, c.dice, { h: 15, dy: -7 * k, turn: rnd(-.2, .2) });
                spray(S, fx, fy, a0, 1.1, 56, 620, el);
            }
            return undefined;
        });
    },
    'monk2-great'(c) {
        const { S } = c, k = big(S);
        if (!TINT[c.m])
            c.m = 'fire';
        const el = c.m, col = TINT[el], IN = 380, OUT = 860, seed = rnd(0, 40), A0 = .84;
        let hit = false, far = 0, acc = 0, pulled = false;
        const X0 = -60 * k, Y0 = -60 * k;
        carry(c, { trail: .5, hit: .4 });
        rig(c, 1300, ({ t, dt, s, fx, fy, r }) => {
            var _a, _b;
            if (s < 0)
                return undefined;
            if (!far)
                far = Math.hypot(S.w, S.h * .8) + 160 * k;
            const g = S.lo, D0 = Math.hypot(fx - X0, fy - Y0);
            if (s < IN) {
                const q = part(s, 0, IN);
                if (!pulled) {
                    pulled = true;
                    kick(S, c.dice, { h: 3, dx: -13 * k, dy: -9 * k, turn: -.1, dur: .3 });
                }
                acc += 210 * q * dt;
                while (acc > 1) {
                    acc--;
                    const a = A0 + rnd(-.6, .6), D = rnd(.35, 1) * far * .75, x = X0 + Math.cos(a) * D, y = Y0 + Math.sin(a) * D, w = rnd(500, 1100);
                    if (Math.random() < .35)
                        S.puff('dust', x, y, -Math.cos(a) * w * .7, -Math.sin(a) * w * .7, 6 * k, 16 * k, rnd(.22, .4), { lo: true, a: .7, drag: 0 });
                    else
                        S.spark(x, y, -Math.cos(a) * w, -Math.sin(a) * w, el, { life: rnd(.2, .4), fall: 0, drag: .1 });
                }
                for (let i = 0; i < 9; i++) {
                    const a = A0 + (i - 4) * .14 + Math.sin(i * 7 + seed) * .04, u = (q * 1.7 + hash(i + seed)) % 1, D = mix(far * .72, 90 * k, inn(u, 1.3)), Lw = 90 * k * (1 + u), p = run(10, (z) => { const d = D + Lw * z, b = a + Math.sin(d / 90 + i) * .03; return ([X0 + Math.cos(b) * d, Y0 + Math.sin(b) * d]); });
                    line(g, p, [[2.4 * k, `rgba(210, 226, 240, ${.5 * q * Math.sin(u * Math.PI)})`]]);
                }
                return undefined;
            }
            const q = both(part(s, IN, OUT)) * .75 + part(s, IN, OUT) * .25, R1 = far * q, W = mix(90, 270, q) * k, gone = part(s, OUT - 120, OUT + 60);
            if (gone < 1) {
                const l = g.createRadialGradient(X0, Y0, Math.max(1, R1 - W * 1.25), X0, Y0, R1 + W * .6), z = 1 - gone;
                l.addColorStop(0, `rgba(${RGB[el]}, 0)`);
                l.addColorStop(.4, `rgba(${RGB[el]}, ${.16 * z})`);
                l.addColorStop(.66, `rgba(${RGB[el]}, ${.3 * z})`);
                l.addColorStop(.82, `rgba(${RGB[el]}, ${.14 * z})`);
                l.addColorStop(1, `rgba(${RGB[el]}, 0)`);
                g.fillStyle = l;
                g.fillRect(0, 0, S.w, S.h);
                if (el === 'elec')
                    for (let i = 0; i < 9; i++) {
                        const a = A0 + (i - 4) * .19 + Math.sin(i * 5 + seed) * .05, L = (110 + 90 * hash(i + seed)) * k, p = run(10, (u) => { const d = R1 - L * .8 + L * 1.1 * u; return ([X0 + Math.cos(a) * d, Y0 + Math.sin(a) * d]); });
                        torrent(g, p, () => 34 * k * z, el, t, i);
                    }
                if (s < OUT - 40) {
                    acc += (el === 'elec' ? 190 : 430) * Math.min(2, S.w / 700 + .5) * dt;
                    while (acc > 1) {
                        acc--;
                        const a = A0 + rnd(-.85, .85), D = R1 - W * rnd(0, .55) ** 1.4, x = X0 + Math.cos(a) * D, y = Y0 + Math.sin(a) * D;
                        if (x > -60 && y > -60 && x < S.w + 60 && y < S.h + 60)
                            gust(S, el, x, y, a, rnd(260, 760) * k, rnd(30, 48) * k, rnd(60, 104) * k, rnd(.3, .62));
                    }
                }
            }
            if (!hit && R1 >= D0 - r) {
                hit = true;
                S.hop(fx, fy, 1.9);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.2);
                kick(S, c.dice, { h: 18, dx: 15 * k, dy: 9 * k, turn: .26 });
                spray(S, fx, fy, A0, .9, 54, 640, el);
            }
            return undefined;
        });
    },
    'monk2-gust'(c) {
        const { S } = c, k = big(S), A = .52, C = Math.cos(A), N = Math.sin(A), T = 260;
        let hit = false, ax = 0, ay = 0, acc = 0;
        carry(c, { trail: .4, hit: 0 });
        c.on.push((f) => { S.hop(f.x, f.y, .8); dust(S, f.x, f.y, -Math.PI / 2, 1.8, 9, 260, 24); });
        const lanes = Array.from({ length: 11 }, (_, i) => ({ v: (i - 5) / 5, o: rnd(-30, 30), w: rnd(1, 2.4) }));
        rig(c, 700, ({ dt, s, fx, fy, r }) => {
            var _a, _b;
            if (s < 0)
                return undefined;
            if (!hit) {
                ax = fx;
                ay = fy;
            }
            const g = S.lo, sz = Math.max(60 * k, r * 1.9), go = s < T ? 1 - inn(part(s, T - 230, T), 1.6) : 0, z = part(s, T, T + 330), al = Math.min(1, part(s, T - 230, T - 90)) * (1 - z), d = r + sz * .95 + go * 420 * k - z * 12, x = ax - C * d, y = ay - N * d;
            if (al > 0)
                at(g, x, y, A, 1, 1, () => {
                    g.lineCap = 'round';
                    for (const l of lanes) {
                        const h = l.v * sz * 1.05, tip = sz * 1.08, p = run(18, (u) => { const X = mix(tip + 16 * k + z * 40 * Math.abs(l.v), -sz * 2.6 + l.o, u), b = Math.exp(-(((X - sz * .35) / (sz * .78)) ** 2)), Y = Math.sign(l.v || .01) * Math.max(Math.abs(h) * .62, b * sz * (.56 + Math.abs(l.v) * .34)) * (1 + z * .8); return ([X, Y]); });
                        line(g, p, [[l.w * 2.4 * k, `rgba(150, 178, 200, ${.2 * al})`], [l.w * k, `rgba(240, 250, 255, ${.72 * al})`]]);
                    }
                    for (let i = 0; i < 4; i++) {
                        const Y = (i - 1.5) * sz * .3;
                        g.beginPath();
                        g.arc(sz * .98, Y, sz * .17, -1.25, 1.25);
                        g.strokeStyle = `rgba(255, 255, 255, ${.9 * al})`;
                        g.lineWidth = 2.4 * k;
                        g.stroke();
                    }
                    g.beginPath();
                    g.arc(sz * .5, 0, sz * .86, -.95, .95);
                    const l = g.createRadialGradient(sz * .5, 0, sz * .5, sz * .5, 0, sz * .9);
                    l.addColorStop(0, 'rgba(255, 255, 255, 0)');
                    l.addColorStop(1, `rgba(226, 242, 252, ${.42 * al})`);
                    g.fillStyle = l;
                    g.fill();
                });
            if (s > T - 200 && s < T) {
                acc += 80 * dt;
                while (acc > 1) {
                    acc--;
                    const v = rnd(-1, 1) * sz;
                    S.puff('fog', x - C * sz * 1.4 - N * v, y - N * sz * 1.4 + C * v, C * 260, N * 260, 8, 26 * k, rnd(.2, .4), { lo: true, a: .4 });
                }
            }
            if (!hit && s >= T) {
                hit = true;
                S.hop(ax, ay, 2);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.1);
                kick(S, c.dice, { h: 12, dx: C * 24 * k, dy: N * 10 * k, turn: .4 });
                dust(S, ax - C * r, ay - N * r, A, 1.1, 20, 620, 34 * k);
                for (const m of [-1, 1])
                    dust(S, ax, ay, A + m * 1.4, .5, 7, 420, 26 * k);
                spray(S, ax, ay, A, 1, 30, 640, 'paper');
                chips(S, ax, ay, A, .9, 8, 420, ['#e8e2d2', '#a79f8e', ''], 4);
            }
            if (s > T) {
                const q = part(s, T + 60, T + 640);
                if (q < 1)
                    at(S.lo, ax, ay, A, 1, 1, () => { for (let i = 0; i < 5; i++) {
                        const Y = (i - 2) * sz * .3, L = (110 + 40 * hash(i)) * k * out(part(s, T, T + 160));
                        line(S.lo, [[L * q, Y * 1.1], [L, Y * 1.5]], [[2.2 * (1 - q) + .4, `rgba(236, 246, 252, ${.55 * (1 - q)})`]]);
                    } });
            }
            return undefined;
        });
    },
    'monk2-whip'(c) {
        const { S } = c, k = big(S), WRAP = 250, YANK = 330, FALL = 450;
        let hit = false, fell = false, x0 = 0, drip = 0;
        carry(c, { trail: .6, hit: .5 });
        rig(c, 640, ({ t, dt, s, X, Y, fx, fy, r }) => {
            var _a, _b, _c, _d, _e, _f;
            const w0 = 20 * k;
            if (!x0)
                x0 = clamp(c.from.x, S.w * .25, S.w * .75);
            const g = S.lo, base = ([x0, S.h + 30]);
            if (s < 0) {
                const dx = X - x0;
                stream(g, curve([base, [x0 + dx * .1 + 24 * k * Math.sin(t / 70), mix(base[1], Y, .35)], [x0 + dx * .55 - 20 * k * Math.sin(t / 70 + 1), mix(base[1], Y, .7)], [X, Y]], 8), (q) => w0 * mix(1.35, .5, q), t);
                return undefined;
            }
            if (s > FALL + 420)
                return false;
            let ex = r, ey = r;
            for (const d of c.dice) {
                const b = ((_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.lie) === null || _b === void 0 ? void 0 : _b.call(_a, d.die)) || d;
                ex = Math.max(ex, Math.abs(b.x - fx) + d.r);
                ey = Math.max(ey, Math.abs(b.y - fy) + d.r);
            }
            const DX = Math.min(ex + 14 * k, S.w * .46), D = clamp(ey + 14 * k, DX * .5, S.w * .3), q = out(part(s, 0, WRAP), 1.3), tight = both(part(s, WRAP - 60, YANK)), pull = jolt(s, YANK, 110, 70), fall = part(s, FALL, FALL + 160), cy = fy + Math.max(0, pull) * 15 * k, ring = run(74, (u) => { const a = Math.PI / 2 + u * TAU * 1.55 * q, z = mix(1.25, 1.02, tight) * (1 - u * .1); return ([fx + Math.cos(a) * z * DX, cy + Math.sin(a) * z * D]); }), slack = (1 - tight) * 34 * k, tailp = curve([base, [mix(x0, fx, .3) + slack, mix(base[1], cy + D, .35)], [mix(x0, fx, .7) - slack, mix(base[1], cy + D, .72)], ring[0]], 7);
            if (fall < 1) {
                const gone = both(fall);
                g.save();
                g.globalAlpha *= 1 - gone * .3;
                stream(g, bite(tailp, gone, 1), (u) => w0 * mix(1.25, .9, u) * (1 - tight * .22), t);
                stream(g, ring, (u) => w0 * mix(.95, .5, u) * (1 - gone * .9), t);
                g.restore();
            }
            if (!hit && s >= YANK) {
                hit = true;
                S.hop(fx, fy + D, 1.6);
                (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.thud) === null || _d === void 0 ? void 0 : _d.call(_c, .8);
                for (const d of c.dice)
                    (_f = (_e = S.tray) === null || _e === void 0 ? void 0 : _e.bump) === null || _f === void 0 ? void 0 : _f.call(_e, d.die, { h: 11, early: 260, dy: 14 * k, dx: (fx - d.x) * .3, turn: -.24 });
                for (let i = 26; i--;) {
                    const a = rnd(0, TAU);
                    S.dot('d', fx + Math.cos(a) * DX, fy + Math.sin(a) * D, Math.cos(a) * rnd(40, 260), Math.sin(a) * rnd(40, 200) + 60, { c: ['#d6f3ff', '#58bde6'], r: rnd(1.6, 4), vz: rnd(60, 260), life: rnd(.4, .8) });
                }
            }
            if (!fell && s >= FALL) {
                fell = true;
                for (const [x, y] of ring)
                    for (let i = 2; i--;)
                        S.dot('d', x, y, rnd(-70, 70), rnd(-40, 60), { c: ['#d6f3ff', '#3f9fd0'], r: rnd(2, 5.4), vz: rnd(20, 130), life: rnd(.35, .75), lo: true });
            }
            if (s < YANK) {
                drip += 60 * dt;
                while (drip > 1) {
                    drip--;
                    const p = ring[Math.floor(rnd(0, 73))];
                    S.dot('d', p[0], p[1], rnd(-60, 60), rnd(-60, 60), { c: ['#d6f3ff', '#58bde6'], r: rnd(1, 2.6), vz: rnd(40, 160), life: rnd(.3, .6) });
                }
            }
            return undefined;
        });
    },
    'monk2-fangs'(c) {
        const { S } = c, k = big(S), BITE = [270, 520], hot = (s) => part(s, BITE[0], BITE[0] + 60) * (1 - part(s, 640, 960));
        let n = 0, s0 = -1;
        carry(c, { trail: .8, hit: .45 });
        rig(c, 1000, ({ t, s: now, z, fx, fy, r }) => {
            if (now < 0)
                return undefined;
            if (s0 < 0 && z >= -200)
                s0 = now;
            if (s0 < 0)
                return undefined;
            const s = now - s0, g = S.hi;
            BITE.forEach((T, i) => {
                const A = i ? -1.95 : -2.72, C = Math.cos(A), N = Math.sin(A), far = Math.min(520 * k, 90 * k + Math.min(fx / Math.max(.05, -C), fy / Math.max(.05, -N))), head = inn(part(s, T - 240, T), 1.5), tail = inn(part(s, T + 40, T + 330), 1.3), bow = (i ? -1 : 1) * 58 * k;
                if (s < T - 240 || tail >= 1)
                    return;
                const p = run(30, (u) => { const q = mix(tail, head, u), d = (1 - q) * far + r * .25, w = bow * Math.sin(q * Math.PI) + Math.sin(q * 11 - t / 60) * 7 * k * (1 - q); return ([fx + C * d - N * w, fy + N * d + C * w]); });
                torrent(g, p, (u) => 27 * k * Math.min(1, u * 3 + .12) * mix(1, .16, u ** 1.4), 'fire', t, i + 3);
                if (Math.random() < .8) {
                    const [x, y] = p[Math.floor(rnd(0, 29))];
                    S.spark(x, y, rnd(-70, 70), rnd(-150, -20), 'fire', { fall: -40 });
                }
            });
            BITE.forEach((T, i) => { var _a, _b; if (n !== i || s < T)
                return; n++; const A = i ? -1.95 : -2.72; S.hop(fx, fy, i ? 1.6 : 1.1); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, i ? .9 : .6); kick(S, c.dice, { h: i ? 13 : 8, dx: -Math.cos(A) * 7, dy: -Math.sin(A) * 4, turn: i ? .2 : -.14 }); spray(S, fx, fy, A + Math.PI, 1.1, i ? 42 : 26, 460, 'fire'); crack(S, fx, fy, { n: i ? 7 : 5, len: (i ? 70 : 48) * k, ms: 700, rgb: '255, 150, 60', w: 1.8 }); });
            if (n)
                S.light(S.lo, fx, fy, 78 * k, .7 * hot(s), '255, 130, 50');
            return undefined;
        });
    },
};
function corona(g, x, y, R, t, a, seed) {
    if (a <= .01 || R < 2)
        return;
    g.save();
    g.globalAlpha *= a;
    const l = g.createRadialGradient(x, y, R * .62, x, y, R * 1.22);
    l.addColorStop(0, 'rgba(255, 190, 70, 0)');
    l.addColorStop(.52, 'rgba(255, 214, 120, .38)');
    l.addColorStop(.62, 'rgba(255, 246, 206, .95)');
    l.addColorStop(.7, 'rgba(255, 164, 50, .6)');
    l.addColorStop(1, 'rgba(255, 110, 24, 0)');
    g.fillStyle = l;
    g.beginPath();
    g.arc(x, y, R * 1.22, 0, TAU);
    g.fill();
    const n = Math.round(clamp(R * .55, 16, 54));
    for (let i = 0; i < n; i++) {
        const h = hash(i + seed), b = (i + h * .8) / n * TAU, f = clamp(R * .42, 5, 44) * (.25 + .75 * Math.abs(Math.sin(t / 210 + i * 2.1 + seed))) * (h < .3 ? 1.35 : .7), w = mix(.03, .075, hash(i * 3 + seed)) * clamp(46 / R + .6, .8, 2.4), e = b + (hash(i * 7) - .5) * .5, p = (v, z) => ([x + Math.cos(v) * z, y + Math.sin(v) * z]);
        g.beginPath();
        g.moveTo(...p(b - w, R * .98));
        g.quadraticCurveTo(...p(b - w * .3, R + f * .6), ...p(e, R + f));
        g.quadraticCurveTo(...p(b + w * .8, R + f * .45), ...p(b + w, R * .98));
        g.closePath();
        g.fillStyle = i % 3 ? 'rgba(255, 150, 44, .62)' : 'rgba(255, 224, 140, .75)';
        g.fill();
    }
    g.restore();
}
const DEEDS = {
    'deflect-energy'(S, { dice, hurt }) {
        const k = big(S), T = 260, HOLD = 600, dt0 = ['acid', 'cold', 'fire', 'force', 'elec', 'snd'].find((x) => x === hurt) || 'force';
        let on = 0, hit = false, done = false, m = { X: 0, Y: 0, R: 0, r: 0 };
        const RGB = { acid: '190, 230, 80', cold: '170, 225, 255', fire: '255, 160, 60', force: '190, 170, 255', elec: '170, 200, 255', snd: '220, 214, 240' }[(dt0)];
        S.run((t, dt) => {
            var _a, _b, _c, _d, _e, _f;
            if (!on) {
                if (dice.every(lies)) {
                    on = t || 1;
                    m = heap(dice);
                }
                else
                    return t > 4000 ? false : undefined;
            }
            const s = t - on;
            if (s > 1050)
                return false;
            const sz = 46 * k, cx = m.X, cy = Math.max(sz * 1.1, m.Y - m.R - sz * .62), sq = both(part(s, T, HOLD)), rad = mix(26, 5, sq) * k * (1 + .13 * Math.sin(s / 17) * (1 - sq)), up = inn(part(s, HOLD + 40, 1010), 1.5), come = out(part(s, 0, T - 40), 1.5), sh = jolt(s, T, 90, 18) * 5, a = 1.02, C = Math.cos(a), N = Math.sin(a), g = S.hi;
            const f = s < T ? inn(1 - part(s, 60, T), .8) * (Math.hypot(cx, cy) + 160) : 0, x = cx - C * f, y = cy - N * f + sh;
            if (s > 60 && s < HOLD + 40) {
                if (s < T + 60) {
                    const L = mix(210, 40, part(s, T, T + 60)) * k;
                    at(S.lo, x, y, a, 1, 1, () => { const l = S.lo.createLinearGradient(0, 0, -L, 0); l.addColorStop(0, `rgba(${RGB}, .8)`); l.addColorStop(1, `rgba(${RGB}, 0)`); S.lo.fillStyle = l; S.lo.beginPath(); S.lo.moveTo(0, -rad); S.lo.quadraticCurveTo(-L * .4, -rad * .5, -L, 0); S.lo.quadraticCurveTo(-L * .4, rad * .5, 0, rad); S.lo.closePath(); S.lo.fill(); });
                }
                S.light(S.lo, x, y, rad * 3.4, .6, RGB);
                poly(g, run(26, (u) => { const b = u * TAU, z = rad * (1 + .16 * Math.sin(b * 5 + s / 30) + .1 * Math.sin(b * 8 - s / 22)); return ([x + Math.cos(b) * z, y + Math.sin(b) * z]); }), true);
                const l = g.createRadialGradient(x, y, 1, x, y, rad * 1.2);
                l.addColorStop(0, '#fffdf4');
                l.addColorStop(.5, `rgb(${RGB})`);
                l.addColorStop(1, `rgba(${RGB}, .55)`);
                g.fillStyle = l;
                g.fill();
                if (s > T && Math.random() < 120 * dt) {
                    const b = -Math.PI / 2 + rnd(-.5, .5) + (Math.random() < .5 ? 0 : Math.PI), v = rnd(120, 420) * (1 - sq * .6);
                    S.spark(x, y, Math.cos(b) * v, Math.sin(b) * v, dt0, {});
                }
            }
            if (up < 1) {
                const D = rad * .55 + mix(26, 5, sq) * k + (1 - come) * 190 * k + up * 60 * k;
                for (const u of [-1, 1])
                    lens(S.hi, cx + u * (D - 34 * k), cy + sh, 46 * k, u, come * (1 - up), t);
            }
            if (!hit && s >= T) {
                hit = true;
                S.hop(cx, cy, 1.5);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .8);
                spray(S, cx, cy, -Math.PI / 2, 1.4, 34, 460, dt0);
                for (const d of dice)
                    (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 6, dy: 3, turn: .06 });
            }
            if (!done && s >= HOLD) {
                done = true;
                (_f = (_e = S.tray) === null || _e === void 0 ? void 0 : _e.thud) === null || _f === void 0 ? void 0 : _f.call(_e, .4);
                spray(S, cx, cy, Math.PI / 2, .9, 9, 130, dt0, { life: .6 });
            }
            return undefined;
        });
    },
};
export const deed = (S, o) => { var _a; return (o.dice.length ? (_a = DEEDS[o.e.of]) === null || _a === void 0 ? void 0 : _a.call(DEEDS, S, o) : undefined); };
export const LESS = Object.keys(DEEDS);
export const BOOK = {
    'radiant-sun-bolt': ['monk2-bolt'], 'radiant-sun-bolt-bonus': ['monk2-bolt', { two: 1 }], 'searing-sunburst': ['monk2-sunburst'],
    'hand-of-harm': ['monk2-harm'], 'hand-of-healing': ['monk2-needles'], 'hand-of-ultimate-mercy': ['monk2-shroud'],
    'arms-of-the-astral-self': ['monk2-arms'], 'empowered-arms': ['monk2-fists'], 'breath-of-the-dragon': ['monk2-breath'], 'augment-breath': ['monk2-great'],
    'fist-of-unbroken-air': ['monk2-gust'], 'water-whip': ['monk2-whip', { m: 'water' }], 'fangs-of-the-fire-snake-burn': ['monk2-fangs'],
};
