// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells5b-rolls.js
import { hump } from './spells3b-kit.js';
import { inn, mix, out, both, part, rnd } from '../kit.js';
import { crack, peal } from '../../roll-fx/draw.js';
import { carry, eta, mid } from '../../roll-fx/forms.js';
import { at, hash, ink, poly, TAU } from './druid-draw.js';
import { bigHand, blister, relicBlade, slit, wash } from './spells5b-draw.js';
const first = (c, f) => { let was = false; c.on.push((h) => { if (was)
    return; was = true; f(h); }); };
const goal = (c) => { const e = eta(c), p = mid(c.dice); return { x: e ? e.x : p.x, y: e ? e.y : p.y, ms: e ? e.ms : 400 }; };
const CLAY = ['#c49a66', '#8a6238', '#543620', '#24160c'];
const blot = (g, r, i, sag, arm = 0) => { const n = 20, p = Array.from({ length: n }, (_, j) => { const a = j / n * TAU + .1 * hash(i + j), d = r * (.62 + .22 * hash(i * 17 + j) + (j % 2 ? arm * hash(i * 9 + j) : 0)); return ([Math.cos(a) * d, Math.sin(a) * d + (j % 2 ? Math.max(0, Math.sin(a)) * sag * hash(i * 5 + j) : 0)]); }); g.beginPath(); for (let j = 0; j < n; j++) {
    const [x, y] = p[j], [X, Y] = p[(j + 1) % n];
    if (!j)
        g.moveTo((x + p[n - 1][0]) / 2, (y + p[n - 1][1]) / 2);
    g.quadraticCurveTo(x, y, (x + X) / 2, (y + Y) / 2);
} g.closePath(); };
export const FORMS = {
    'spells5b-mud'(c) {
        const { S, dice } = c, END = 1500;
        carry(c, { trail: 0, hit: .4 });
        first(c, (f) => {
            const lump = Array.from({ length: 6 }, (_, i) => { const d = dice[i % dice.length], a = i * 2.4; return { i, T: 60 + i * 85, x: i ? d.x + Math.cos(a) * rnd(24, 74) : f.x, y: i ? d.y + Math.sin(a) * rnd(16, 50) : f.y, r: rnd(22, 38) * (i ? 1 : 1.3), done: false }; });
            S.run((t) => {
                var _a, _b;
                if (t >= END)
                    return false;
                const g = S.lo;
                for (const m of lump) {
                    if (t < m.T) {
                        const q = inn(part(t, m.T - 190, m.T), 1.5);
                        if (q <= 0)
                            continue;
                        const y = mix(-60, m.y, q);
                        g.save();
                        g.translate(m.x, y);
                        g.scale(.86, 1.28);
                        blot(g, m.r * .72, m.i, 0);
                        ink(g, wash(g, 0, -m.r, 0, m.r, CLAY.slice(0, 3)), 1.6, CLAY[3]);
                        g.restore();
                        continue;
                    }
                    if (!m.done) {
                        m.done = true;
                        S.hop(m.x, m.y, m.i ? .8 : 1.3);
                        (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, m.i ? .25 : .5);
                        for (let j = 11; j--;) {
                            const a = rnd(0, TAU), v = rnd(60, 330);
                            S.shard(m.x, m.y, Math.cos(a) * v, Math.sin(a) * v, rnd(2, 6), [CLAY[0], CLAY[2], ''], { vz: rnd(120, 420), life: rnd(.4, .8) });
                        }
                        for (let j = 3; j--;)
                            S.puff('dust', m.x, m.y, rnd(-120, 120), rnd(-60, 40), 9, rnd(22, 40), rnd(.4, .7), { lo: true, a: .5 });
                    }
                    const s = t - m.T, flat = out(part(s, 0, 110), 1.6), dry = 1 - inn(part(t, 960, END), 1.3);
                    g.save();
                    g.globalAlpha = dry;
                    g.translate(m.x, m.y);
                    const W = m.r * 1.35;
                    g.scale(.6 + .55 * flat, (.9 - .28 * flat) * (1 + .06 * Math.sin(s / 28) * (1 - part(s, 110, 420))));
                    const drip = 60 * part(s, 160, 1100);
                    g.fillStyle = CLAY[3];
                    g.save();
                    g.translate(0, 5);
                    blot(g, W, m.i, drip, 1);
                    g.fill();
                    g.restore();
                    blot(g, W, m.i, drip, .95);
                    g.fillStyle = wash(g, 0, -W, 0, W, [CLAY[1], CLAY[2]]);
                    g.fill();
                    g.save();
                    g.translate(-W * .05, -W * .08);
                    blot(g, W * .66, m.i + 5, 0, .3);
                    g.fillStyle = 'rgba(178, 130, 78, .5)';
                    g.fill();
                    g.restore();
                    g.lineCap = 'round';
                    g.beginPath();
                    g.moveTo(-W * .42, -W * .16);
                    g.quadraticCurveTo(-W * .26, -W * .46, W * .12, -W * .44);
                    g.strokeStyle = 'rgba(255, 238, 210, .7)';
                    g.lineWidth = 3;
                    g.stroke();
                    for (let j = 0; j < 7; j++) {
                        const a = j * .9 + hash(m.i + j) * .8, d = W * (1.15 + .7 * hash(m.i * 3 + j)) * flat;
                        g.beginPath();
                        g.ellipse(Math.cos(a) * d, Math.sin(a) * d, 2 + 4 * hash(j + m.i * 7), 1.6 + 3 * hash(j + m.i * 7), a, 0, TAU);
                        g.fillStyle = CLAY[2];
                        g.fill();
                    }
                    g.restore();
                }
                return undefined;
            });
        });
    },
    'spells5b-fist'(c) {
        const { S, from } = c, END = 720;
        let hit = -1, X = from.x, Y = from.y, A = 0;
        const x0 = from.x, y0 = from.y + 90;
        carry(c, { trail: .3, hit: .7 });
        first(c, (f) => {
            var _a, _b;
            hit = S.now;
            X = f.d.x;
            Y = f.d.y;
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1);
            S.hop(f.x, f.y, 1.9);
            crack(S, f.x, f.y, { n: 9, len: 104, ms: 820, rgb: '214, 202, 255', hot: '150, 120, 255', w: 2.2 });
            peal(S, f.x, f.y, { R: 170, k: 1.2, ms: 420, n: 2, rgb: '190, 174, 255' });
            for (let i = 34; i--;) {
                const a = rnd(0, TAU), v = rnd(140, 560);
                S.spark(f.x, f.y, Math.cos(a) * v, Math.sin(a) * v, 'force', { life: rnd(.25, .6) });
            }
        });
        S.run((t, dt) => {
            const s = hit < 0 ? 0 : S.now - hit;
            if (t > 3200 || s >= END)
                return false;
            const g = S.lo;
            let q = 1;
            if (hit < 0) {
                const e = goal(c);
                q = inn(t / Math.max(1, t + e.ms), 1.7);
                X = e.x;
                Y = e.y;
            }
            const back = both(part(s, 170, END)), squash = hump(s, 0, 150), x = mix(x0, X, q) - (X - x0) * .34 * back, y = mix(y0, Y, q) - (Y - y0) * .34 * back, a = Math.min(1, t / 130) * (1 - part(s, 330, END));
            A = Math.atan2(Y - y0, X - x0) + Math.PI / 2;
            const z = 62 * (1 + .1 * (1 - q)) * (1 + .1 * squash);
            S.light(g, x, y, 150, .5 * a, '138, 114, 238');
            g.save();
            g.globalAlpha = a;
            g.translate(x, y);
            g.rotate(A);
            g.scale(1 + .1 * squash, 1 - .12 * squash);
            g.translate(0, z * 1.02);
            bigHand(g, z, () => mix(.2, 1, both(q * 1.5 > 1 ? 1 : q * 1.5)) * (1 - .7 * back), 1);
            g.restore();
            if (hit < 0)
                for (let i = 2; i--;)
                    if (Math.random() < 34 * dt)
                        S.puff('force', x + rnd(-26, 26), y + 40, rnd(-20, 20), 60, 8, 22, .3, { lo: true, a: .5 });
            return undefined;
        });
    },
    'spells5b-crush'(c) {
        const { S, dice } = c, GRIP = [130, 330, 530], END = 900, done = [false, false, false];
        let hit = -1, X = 0, Y = 0;
        carry(c, { trail: .2, hit: .35 });
        first(c, (f) => { hit = S.now; X = f.x; Y = f.y; S.hop(f.x, f.y, 1); });
        S.run((t) => {
            const s = hit < 0 ? 0 : S.now - hit;
            if (t > 3200 || s >= END)
                return false;
            const g = S.lo;
            if (hit < 0) {
                const e = goal(c);
                X = e.x;
                Y = e.y;
            }
            else {
                const p = mid(dice);
                X = mix(X, p.x, .12);
                Y = mix(Y, p.y, .12);
            }
            const grow = both(part(t, 0, 260)), a = grow * (1 - inn(part(s, 620, END), 1.3)), sq = GRIP.reduce((m, T) => m + hump(s, T - 70, T + 150), 0), curl = mix(.06, .4, both(part(s, 30, 130))) + .09 * sq, z = 96 * (1 - .05 * sq);
            S.light(g, X, Y, 170, .45 * a, '138, 114, 238');
            g.save();
            g.globalAlpha = a;
            g.translate(X + Math.sin(s / 13) * 2.4 * sq, Y + z * .98);
            g.rotate(-.08);
            bigHand(g, z, (i) => curl * (i ? 1 : 1.6), grow);
            g.restore();
            GRIP.forEach((T, i) => { var _a, _b; if (done[i] || s < T)
                return; done[i] = true; for (const d of dice)
                S.hop(d.x, d.y, .8 + .25 * i); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .3 + .1 * i); for (let j = 16; j--;) {
                const b = j / 16 * TAU + rnd(-.1, .1), v = rnd(150, 380);
                S.spark(X + Math.cos(b) * 54, Y + Math.sin(b) * 44, Math.cos(b) * v, Math.sin(b) * v, 'force', { life: rnd(.2, .45) });
            } peal(S, X, Y, { R: 96 + 16 * i, k: .7, ms: 280, n: 1, rgb: '190, 174, 255' }); });
            return undefined;
        });
    },
    'spells5b-relic'(c) {
        const { S } = c, IN = 150, BOOM = 330, END = 1300;
        carry(c, { trail: .7, hit: .4 });
        first(c, (f) => {
            const X = f.d.x + (f.d.x > S.lo.canvas.clientWidth / 2 ? -1 : 1) * f.d.r * 1.9, Y = f.d.y + f.d.r * .7, L = 150;
            let stuck = false, boom = false;
            S.run((t, dt) => {
                var _a, _b;
                if (t >= END)
                    return false;
                const q = inn(part(t, 0, IN), 1.8), z = 1 - inn(part(t, 900, END), 1.2), open = out(part(t, BOOM - 60, BOOM + 160), 1.5), w = part(t, BOOM, BOOM + 620), hum = t > IN ? Math.sin((t - IN) / 14) * .05 * (1 - part(t, IN, IN + 260)) : 0;
                if (!stuck && t >= IN) {
                    stuck = true;
                    S.hop(X, Y, 1.2);
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6);
                    crack(S, X, Y, { n: 5, len: 50, ms: 700, rgb: '255, 240, 200', hot: '255, 196, 90' });
                    for (let i = 12; i--;)
                        S.spark(X, Y, rnd(-200, 200), rnd(-240, -40), 'gold', { life: rnd(.25, .5) });
                }
                if (!boom && t >= BOOM) {
                    boom = true;
                    S.hop(X, Y, 1.7);
                    for (let i = 44; i--;) {
                        const a = i / 44 * TAU, v = rnd(260, 620);
                        S.spark(X, Y - 30, Math.cos(a) * v, Math.sin(a) * v * .8, i % 3 ? 'rad' : 'gold', { life: rnd(.35, .8) });
                    }
                    for (let i = 14; i--;) {
                        const a = i / 14 * TAU;
                        S.puff('rad', X, Y - 20, Math.cos(a) * 330, Math.sin(a) * 260, 12, 40, .5, { add: true, lo: true, a: .6 });
                    }
                }
                if (w > 0 && w < 1) {
                    const R = 250 * out(w, 1.7), a = (1 - w) ** 1.2;
                    S.light(S.lo, X, Y - 20, 260, .6 * a, '255, 222, 140');
                    S.lo.save();
                    S.lo.translate(X, Y - 20);
                    S.lo.scale(1, .8);
                    for (let i = 0; i < 12; i++) {
                        const b = i / 12 * TAU + w * .3;
                        S.lo.beginPath();
                        S.lo.moveTo(Math.cos(b) * R * .35, Math.sin(b) * R * .35);
                        S.lo.lineTo(Math.cos(b - .07) * R, Math.sin(b - .07) * R);
                        S.lo.lineTo(Math.cos(b + .07) * R, Math.sin(b + .07) * R);
                        S.lo.closePath();
                        S.lo.fillStyle = `rgba(255, 236, 178, ${.34 * a})`;
                        S.lo.fill();
                    }
                    S.lo.beginPath();
                    S.lo.arc(0, 0, R, 0, TAU);
                    for (const [W, col] of ([[16, `rgba(255, 206, 110, ${.35 * a})`], [4, `rgba(255, 252, 232, ${.95 * a})`]])) {
                        S.lo.lineWidth = W;
                        S.lo.strokeStyle = col;
                        S.lo.stroke();
                    }
                    S.lo.restore();
                }
                if (q > 0)
                    at(S.lo, X, Y - L * .86 - 260 * (1 - q), Math.PI / 2 + .1 + hum, 1, 1, () => { S.lo.globalAlpha = z * Math.min(1, q * 3); relicBlade(S.lo, L, 9, 0, open, t); });
                if (t > 900 && Math.random() < 50 * dt)
                    S.spark(X + rnd(-8, 8), Y - rnd(0, L), rnd(-20, 20), rnd(-110, -40), 'gold', { life: rnd(.3, .6), fall: -40 });
                return undefined;
            });
        });
    },
    'spells5b-rift'(c) {
        const { S, dice } = c, OPEN = 170, SHUT = 760, END = 1150;
        carry(c, { trail: .6, hit: .7 });
        first(c, (f) => {
            var _a, _b;
            const X = f.x, Y = f.y, a0 = Math.atan2(f.dir.y, f.dir.x) + .5, L = 250;
            let snap = false;
            S.hop(X, Y, 1.7);
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .8);
            for (let i = 26; i--;) {
                const s = i % 2 ? 1 : -1, v = rnd(160, 620);
                S.spark(X, Y, Math.cos(a0) * v * s + rnd(-50, 50), Math.sin(a0) * v * s + rnd(-50, 50), 'force', { life: rnd(.25, .55) });
            }
            const dust = Array.from({ length: 26 }, (_, i) => ({ a: rnd(0, TAU), R: rnd(110, 210), T: 180 + i * 17 }));
            S.run((t) => {
                if (t >= END)
                    return false;
                const g = S.lo, q = out(part(t, 0, OPEN), 1.6), shut = inn(part(t, SHUT - 130, SHUT), 1.8), w = 34 * q * (1 - shut) * (1 + .06 * Math.sin(t / 34));
                S.light(g, X, Y, 190, .5 * q * (1 - part(t, SHUT, END)), '150, 120, 255');
                if (w > .3)
                    at(g, X, Y, a0, 1, 1, () => slit(g, L * q * (1 - .25 * shut), w, t));
                g.lineCap = 'round';
                for (const d of dust) {
                    const u = part(t, d.T, d.T + 260);
                    if (u <= 0 || u >= 1)
                        continue;
                    const p = inn(u, 1.9), r = mix(d.R, 6, p), r1 = Math.min(d.R, r + 34 * p + 4), b = d.a + p * .5;
                    g.beginPath();
                    g.moveTo(X + Math.cos(b) * r, Y + Math.sin(b) * r * .8);
                    g.lineTo(X + Math.cos(b - .05) * r1, Y + Math.sin(b - .05) * r1 * .8);
                    g.strokeStyle = `rgba(214, 202, 255, ${Math.min(1, u * 4) * .9})`;
                    g.lineWidth = 2;
                    g.stroke();
                }
                if (!snap && t >= SHUT) {
                    snap = true;
                    for (const d of dice)
                        S.hop(d.x, d.y, 1);
                    peal(S, X, Y, { R: 150, k: 1, ms: 340, n: 2, rgb: '196, 180, 255' });
                    for (let i = 22; i--;) {
                        const s = i % 2 ? 1 : -1, x = rnd(-.5, .5) * L;
                        S.spark(X + Math.cos(a0) * x, Y + Math.sin(a0) * x, -Math.sin(a0) * s * rnd(60, 300), Math.cos(a0) * s * rnd(60, 300), 'force', { life: rnd(.25, .5) });
                    }
                }
                const scar = 1 - inn(part(t, SHUT, END), 1.2);
                if (snap)
                    at(g, X, Y, a0, 1, 1, () => { g.beginPath(); g.moveTo(-L * .38, 0); g.lineTo(-L * .1, -3); g.lineTo(L * .08, 3); g.lineTo(L * .38, 0); g.strokeStyle = `rgba(150, 120, 255, ${.5 * scar})`; g.lineWidth = 7; g.stroke(); g.strokeStyle = `rgba(255, 255, 255, ${scar})`; g.lineWidth = 2; g.stroke(); });
                return undefined;
            });
        });
    },
    'spells5b-mirror'(c) {
        const { S, dice } = c, OUT = 260, HANG = 720, BACK = 960, END = 1320;
        carry(c, { trail: .7, hit: .5 });
        first(c, (f) => {
            const X = f.x, Y = f.y;
            let home = false;
            S.hop(X, Y, 1.5);
            peal(S, X, Y, { R: 130, k: 1, ms: 360, n: 2, rgb: '255, 150, 232' });
            const bit = Array.from({ length: 13 }, (_, i) => ({ i, a: i / 13 * TAU + rnd(-.12, .12), R: rnd(78, 170), r: rnd(15, 27), w: rnd(-1.4, 1.4), n: 3 + i % 3 }));
            S.run((t) => {
                if (t >= END)
                    return false;
                const g = S.lo, go = out(part(t, 0, OUT), 2), back = inn(part(t, HANG, BACK), 1.7), z = 1 - part(t, BACK + 120, END);
                S.light(g, X, Y, 200, .42 * go * z, '220, 90, 190');
                for (const b of bit) {
                    const R = b.R * go * (1 - .72 * back), a = b.a + .16 * Math.sin(t / 260 + b.i) + back * (b.i % 2 ? 1.1 : -1.1), x = X + Math.cos(a) * R, y = Y + Math.sin(a) * R * .78, look = part(t, OUT + b.i * 14, OUT + 130 + b.i * 14) * (1 - part(t, HANG - 60, HANG));
                    at(g, x, y, b.w * (1 + go) + (1 - back) * Math.sin(t / 300 + b.i) * .2 + back * 2.2, 1, 1, () => { g.globalAlpha = z * Math.min(1, go * 2); const p = Array.from({ length: b.n }, (_, j) => { const u = j / b.n * TAU + hash(b.i * 7 + j) * .7, d = b.r * (.8 + .45 * hash(b.i * 3 + j)); return ([Math.cos(u) * d, Math.sin(u) * d]); }); poly(g, p, true); ink(g, wash(g, -b.r, -b.r, b.r, b.r, ['#fff0fb', '#c876c4', '#4a1a5c', '#e6a4e0']), 1.5, '#2a0c36'); });
                    if (look > 0)
                        at(g, x, y, 0, 1, 1, () => { g.globalAlpha = z; const h = b.r * .34 * look, W = b.r * .62; g.beginPath(); g.moveTo(-W, 0); g.quadraticCurveTo(0, -h * 2, W, 0); g.quadraticCurveTo(0, h * 2, -W, 0); g.closePath(); ink(g, '#fffbe9', 1.3, '#2a0c36'); const d = Math.atan2(Y - y, X - x); g.beginPath(); g.arc(Math.cos(d) * W * .3, Math.sin(d) * h * .3, Math.min(h * .92, b.r * .24), 0, TAU); g.fillStyle = '#a2189a'; g.fill(); g.beginPath(); g.arc(Math.cos(d) * W * .3, Math.sin(d) * h * .3, Math.min(h * .5, b.r * .11), 0, TAU); g.fillStyle = '#16041e'; g.fill(); });
                }
                if (!home && t >= BACK) {
                    home = true;
                    for (const d of dice)
                        S.hop(d.x, d.y, 1.1);
                    for (let i = 26; i--;) {
                        const a = rnd(0, TAU), v = rnd(80, 380);
                        S.spark(X, Y, Math.cos(a) * v, Math.sin(a) * v, 'psy', { life: rnd(.25, .6) });
                    }
                }
                return undefined;
            });
        });
    },
};
export const deed = (S, { e, dice }) => {
    if (e.of !== 'contagion' || !dice.length || /dmg|heal/.test(e.kind || ''))
        return undefined;
    const d = dice[0], fly = Array.from({ length: 7 }, (_, i) => ({ i, a: i / 7 * TAU, r: 1.2 + .7 * hash(i + 3) })), sore = Array.from({ length: 12 }, (_, i) => ({ a: i * 2.4 + hash(i), R: 1.15 + 1.25 * hash(i + 9), r: 4 + 7 * hash(i + 20) ** 2, pop: false }));
    let hit = -1, X = 0, Y = 0;
    S.run((t) => {
        const s = hit < 0 ? 0 : S.now - hit;
        if (t > 4200 || s >= 920)
            return false;
        const g = S.hi, f = Math.min(1, t / 200) * (1 - part(s, 560, 860));
        for (const b of fly) {
            const a = b.a + t / 210 * (b.i % 2 ? 1 : -1), x = d.x + Math.cos(a) * d.r * b.r + Math.sin(t / 29 + b.i) * 5, y = d.y + Math.sin(a * 1.3 + b.i) * d.r * b.r * .8 + Math.cos(t / 23 + b.i) * 4;
            g.globalAlpha = f;
            for (const m of [-1, 1]) {
                g.beginPath();
                g.ellipse(x + m * 3, y - 2.4, 3.8, 1.8 * (.4 + .6 * Math.abs(Math.sin(t / 11 + b.i))), m * -.5, 0, TAU);
                g.fillStyle = 'rgba(226, 236, 255, .75)';
                g.fill();
            }
            g.beginPath();
            g.ellipse(x, y, 2.8, 2.1, 0, 0, TAU);
            ink(g, '#1d1a26', .8, '#7f8c4a');
            g.globalAlpha = 1;
        }
        if (hit < 0)
            return undefined;
        const l = S.lo, q = out(part(s, 0, 420), 1.6), z = 1 - inn(part(s, 520, 900), 1.1);
        if (q <= 0 || z <= 0)
            return undefined;
        l.save();
        l.globalAlpha = z;
        const spot = Array.from({ length: 9 }, (_, i) => { const u = i / 9 * TAU + hash(i), g1 = out(part(s, i * 34, i * 34 + 330), 1.7), D = i ? d.r * (1.1 + .8 * hash(i + 40)) : 0; return [X + Math.cos(u) * D * q, Y + Math.sin(u) * D * q * .84, d.r * (i ? .55 + .75 * hash(i + 60) : 1.5) * g1]; });
        for (const [grow, col] of ([[7, '#4a1436'], [2, '#7d8c2a'], [-7, '#98a83a']])) {
            l.fillStyle = col;
            for (const [i, [x, y, r]] of spot.entries())
                if (r + grow > 1) {
                    l.save();
                    l.translate(x, y);
                    l.scale(1, .86);
                    blot(l, (r + grow) * 1.3, i + 3, 0, .28);
                    l.fill();
                    l.restore();
                }
        }
        l.lineCap = 'round';
        l.strokeStyle = 'rgba(110, 24, 66, .55)';
        l.lineWidth = 1.6;
        for (const [i, [x, y, r]] of spot.entries())
            if (r > 6) {
                const u = hash(i + 80) * TAU;
                l.beginPath();
                l.moveTo(x - Math.cos(u) * r * .7, y - Math.sin(u) * r * .6);
                l.quadraticCurveTo(x + Math.sin(u) * r * .4, y, x + Math.cos(u + .5) * r * .75, y + Math.sin(u + .5) * r * .6);
                l.moveTo(x, y);
                l.lineTo(x + Math.cos(u + 1.9) * r * .6, y + Math.sin(u + 1.9) * r * .5);
                l.stroke();
            }
        sore.forEach((b, i) => { const x = X + Math.cos(b.a) * d.r * b.R, y = Y + Math.sin(b.a) * d.r * b.R * .84, T = 70 + b.R * 100, u = out(part(s, T, T + 260), 1.6), P = 330 + i * 22; if (i % 3 === 0 && s > P) {
            if (!b.pop) {
                b.pop = true;
                S.puff('acid', x, y, 0, -30, 5, 20, .45, { a: .7 });
                for (let j = 7; j--;)
                    S.spark(x, y, rnd(-140, 140), rnd(-180, -20), 'acid', { life: rnd(.2, .45) });
            }
            return;
        } blister(l, x, y, b.r * u, 1); });
        l.restore();
        return undefined;
    });
    return () => { hit = S.now; X = d.x; Y = d.y; S.hop(X, Y, 1); for (let i = 16; i--;) {
        const a = rnd(0, TAU);
        S.spark(X, Y, Math.cos(a) * rnd(60, 260), Math.sin(a) * rnd(60, 260), 'acid', { life: rnd(.25, .5) });
    } };
};
export const BOOK = {
    'transmute-rock-fall': ['spells5b-mud'], 'arcane-hand-fist': ['spells5b-fist'], 'arcane-hand-crush': ['spells5b-crush', { m: 'force' }], 'holy-weapon-burst': ['spells5b-relic'],
    'banishing-smite-hit': ['spells5b-rift'], 'contact-other-plane-mad': ['spells5b-mirror'],
};
