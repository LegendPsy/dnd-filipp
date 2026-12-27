// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/rogue-rolls.js
import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { carry, eta, mid } from '../../roll-fx/forms.js';
import { crack, limb } from '../../roll-fx/draw.js';
import { at, ink, poly, TAU } from './bard-draw.js';
import { locket, mindblade, wailer, wisp } from './rogue-draw.js';
const COLD = { ramp: ([[.3, '#f4fffb'], [.65, '#a4e0dc'], [1, '#5b98a4']]) };
const bump = (c, h) => { var _a, _b; for (const d of c.dice)
    if (d.die.state === 'rest')
        (_b = (_a = c.S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h, turn: rnd(-.14, .14), dx: 0 }); };
function rig(c, END, draw) {
    let end = -1;
    c.on.push(() => { end = c.S.now; });
    c.S.run((t, dt) => {
        if (end < 0 && t > 3000)
            return false;
        const s = end < 0 ? -1 : c.S.now - end;
        if (s > END)
            return false;
        const p = mid(c.dice);
        let R = 0;
        for (const d of c.dice)
            R = Math.max(R, Math.hypot(d.x - p.x, d.y - p.y) + d.r);
        draw({ t, dt, s, X: p.x, Y: p.y, R, r: p.r });
        return undefined;
    });
}
export const FORMS = {
    'rogue-weakness'(c) {
        const { S, from } = c, HIT = (i) => 330 + Math.min(i, 5) * 105, rays = c.dice.map((_, i) => [0, 1, 2].map((j) => i * .9 + j * TAU / 3 + .35)), done = c.dice.map(() => false);
        carry(c, { trail: .3, hit: .4 });
        rig(c, 1150, ({ s }) => {
            if (s < 0)
                return;
            const g = S.hi;
            c.dice.forEach((d, i) => {
                var _a, _b, _c, _d;
                const T = HIT(i), q = out(part(s, i * 60, T - 60), 2.4), off = part(s, T + 40, T + 220), x = d.x, y = d.y, spin = (1 - q) * .8;
                if (q <= 0)
                    return;
                if (off < 1) {
                    g.lineCap = 'round';
                    for (const a0 of rays[i]) {
                        const a = a0 + spin, far = 330 * (1 - .55 * q), C = Math.cos(a), N = Math.sin(a), miss = 26 * (1 - q), ax = x - N * miss, ay = y + C * miss, in0 = d.r * (.1 + 1.1 * off);
                        for (const [w, col] of ([[3.6, 'rgba(40, 24, 12, .55)'], [1.5, '#ffe39a']])) {
                            g.globalAlpha = q * (1 - off);
                            g.strokeStyle = col;
                            g.lineWidth = w;
                            g.beginPath();
                            g.moveTo(ax + C * far, ay + N * far);
                            g.lineTo(ax + C * in0, ay + N * in0);
                            g.stroke();
                        }
                        for (let m = 1; m < 5; m++) {
                            const z = mix(in0, far, m / 5);
                            g.beginPath();
                            g.moveTo(ax + C * z - N * 5, ay + N * z + C * 5);
                            g.lineTo(ax + C * z + N * 5, ay + N * z - C * 5);
                            g.lineWidth = 1.3;
                            g.stroke();
                        }
                    }
                    g.globalAlpha = 1;
                }
                const a = Math.atan2(y - from.y, x - from.x) + (i - 1) * .3, f = inn(part(s, T - 90, T), 1.6), back = inn(part(s, T + 130, T + 300), 1.5), L = 96;
                if (f > 0 && back < 1) {
                    const D = (1 - f) * 260 + back * 210, tx = x - Math.cos(a) * D, ty = y - Math.sin(a) * D;
                    g.globalAlpha = 1 - back;
                    at(g, tx, ty, a, 1, 1, () => { poly(g, [[0, 0], [-L * .72, -3.4], [-L * .72, 3.4]], true); ink(g, '#eef3fa', 1.5); g.beginPath(); g.roundRect(-L, -5.4, L * .28, 10.8, 3); ink(g, '#5b2434', 1.5); g.beginPath(); g.roundRect(-L * .76, -10, 6, 20, 2.4); ink(g, '#dcae55', 1.4); });
                    g.globalAlpha = 1;
                }
                if (!done[i] && s >= T) {
                    done[i] = true;
                    S.hop(x, y, .9);
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7);
                    if (d.die.state === 'rest')
                        (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 13, turn: .24, dx: Math.cos(a) * 6 });
                    crack(S, x, y, { n: 7, len: 78, ms: 560, dir: a, spread: 2.6, rgb: '255, 240, 206', w: 2.2 });
                    for (let j = 20; j--;) {
                        const b = a + rnd(-.7, .7), v = rnd(110, 520);
                        S.spark(x, y, Math.cos(b) * v, Math.sin(b) * v, j % 3 ? 'steel' : 'gold', { life: rnd(.2, .5) });
                    }
                }
            });
        });
    },
    'rogue-wails'(c) {
        const { S } = c, N = 5, all = Array.from({ length: N }, (_, i) => { const u = i / (N - 1) * 2 - 1; return { at: 30 + Math.abs(u) * 130 + (i % 2) * 40, a: -Math.PI / 2 + u * .72, u, s: 24 - 5 * Math.abs(u), p: rnd(0, 6), v: rnd(.92, 1.1) }; });
        let cry = 0;
        carry(c, { trail: .6, hit: .5 });
        c.on.push((f) => { S.hop(f.x, f.y, 1.1); });
        rig(c, 1180, ({ t, dt, s, X, Y, R }) => {
            if (s < 0)
                return;
            const g = S.lo, w = clamp(R * .9, 46, 150);
            const slit = Math.sin(part(s, 0, 760) * Math.PI) ** .5;
            if (slit > .02) {
                S.light(g, X, Y, w * 1.7 * slit, .34, '150, 214, 212');
                const edge = (m) => Array.from({ length: 11 }, (_, i) => { const u = i / 10 * 2 - 1; return ([X + u * w * slit, Y + 6 + m * (1 - u * u) * 8.5 * slit * (i % 2 ? .62 : 1.1) + Math.sin(u * 5) * 3]); });
                poly(g, [...edge(-1), ...edge(1).reverse()], true);
                const l = g.createLinearGradient(X - w, 0, X + w, 0);
                l.addColorStop(0, 'rgba(91, 152, 164, .2)');
                l.addColorStop(.5, 'rgba(196, 244, 236, .9)');
                l.addColorStop(1, 'rgba(91, 152, 164, .2)');
                g.fillStyle = l;
                g.fill();
                g.strokeStyle = 'rgba(91, 152, 164, .8)';
                g.lineWidth = 1.6;
                g.stroke();
            }
            for (const o of all) {
                const q = part(s, o.at, o.at + 860);
                if (q <= 0 || q >= 1)
                    continue;
                const e = out(q, 1.25), d = e * 300 * o.v, sway = Math.sin(q * 7 + o.p) * 16, x = X + o.u * w * .5 + Math.cos(o.a) * d + sway, y = Y + Math.sin(o.a) * d, al = Math.min(1, q * 6) * (1 - inn(part(q, .6, 1), 1.4)), m = Math.min(1, q * 3.4), z = mix(.45, 1.25, out(Math.min(1, q * 1.7)));
                at(S.hi, x, y, o.a + Math.PI / 2 + Math.cos(q * 7 + o.p) * .16, z, z, () => wailer(S.hi, o.s, m, t + o.p * 90, al * .95));
                if (Math.random() < 26 * dt * al)
                    S.puff('fog', x + rnd(-8, 8), y + 30, rnd(-20, 20), rnd(20, 70), 7, rnd(14, 24), rnd(.3, .5), { a: .35 });
            }
            while (cry < 3 && s > 90 + cry * 120) {
                bump(c, 15 - cry * 3);
                S.hop(X, Y, .6 - cry * .12);
                for (let i = 14; i--;) {
                    const a = -Math.PI / 2 + rnd(-1.1, 1.1), v = rnd(120, 460);
                    S.spark(X + rnd(-1, 1) * w * .6, Y, Math.cos(a) * v, Math.sin(a) * v, 'cold', { ...COLD, life: rnd(.25, .6), fall: -60 });
                }
                cry++;
            }
        });
    },
    'rogue-locket'(c) {
        const { S, from } = c, r = 24;
        let X0 = from.x, Y0 = from.y, broke = false, yell = false;
        carry(c, { trail: .35, hit: .4 });
        rig(c, 2450, ({ t, dt, s, X, Y, R }) => {
            var _a, _b, _c, _d;
            const g = S.hi;
            if (s < 0) {
                const e = eta(c), q = e ? clamp(t / Math.max(1, t + e.ms)) : 1, p = e || { x: X, y: Y };
                X0 = mix(from.x, p.x, q);
                Y0 = mix(from.y, p.y, q) - Math.sin(q * Math.PI) * 60;
                at(g, X0, Y0, t / 90, 1, 1, () => locket(g, r, 0, .5 + .4 * Math.sin(t / 40)));
                return;
            }
            if (!broke) {
                broke = true;
                S.hop(X0, Y0, 1.1);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7);
                for (let i = 24; i--;) {
                    const a = rnd(0, TAU), v = rnd(90, 420);
                    S.shard(X0, Y0, Math.cos(a) * v, Math.sin(a) * v, rnd(2.4, 7), ['#d7deea', '#6d7689', '#ffffff'], { vz: rnd(180, 460), life: rnd(.5, .9) });
                }
                S.light(S.lo, X0, Y0, 120, .5, '190, 240, 234');
            }
            const LOOP = 1150, CRY = 1250, HUSH = 1950, gone = inn(part(s, HUSH, HUSH + 480), 1.6), cry = part(s, CRY, CRY + 140) * (1 - part(s, HUSH - 200, HUSH)), RR = clamp(R + 34, 66, 150) * (1 - .16 * part(s, LOOP - 200, CRY) + .5 * out(part(s, CRY, CRY + 260), 2)), way = (z) => { const a = -Math.PI / 2 + z * TAU * 1.35 + 2.2, k = out(Math.min(1, z * 2.6), 2), j = cry * 7 * Math.sin(z * 34 - s / 16); return ([mix(X0, X + Math.cos(a) * (RR + j), k), mix(Y0, Y + Math.sin(a) * (RR + j) * .66 - gone * 90 * z, k)]); };
            const head = both(part(s, 0, LOOP)), tail = .34 * (1 - part(s, LOOP - 300, LOOP)) * Math.min(1, head * 3) + .72 * both(part(s, LOOP - 300, LOOP));
            if (gone < 1) {
                S.light(S.lo, X, Y, 220, .16 + .26 * cry, '180, 236, 230');
                g.save();
                g.globalAlpha = 1 - gone;
                const rib = Array.from({ length: 34 }, (_, i) => way(Math.max(0, head - tail * (1 - i / 33)))).reverse(), a = Math.min(1, s / 120) * (1 - gone);
                g.globalAlpha = a * .4;
                limb(g, rib, 46 + 16 * cry, ['rgba(90, 160, 168, .5)', 'rgba(150, 222, 216, .5)', 'rgba(0, 0, 0, 0)']);
                g.globalAlpha = a;
                limb(g, rib, 22 + 10 * cry, ['#5b98a4', '#dffbf6', '#17443f']);
                S.light(g, rib[0][0], rib[0][1], 26, .6 * a, '226, 255, 250');
                g.restore();
                if (Math.random() < 50 * dt) {
                    const [x, y] = way(Math.max(0, head - Math.random() * tail));
                    S.spark(x, y, rnd(-50, 50), rnd(-60, 40), 'cold', { ...COLD, life: rnd(.3, .6), fall: 0 });
                }
            }
            if (cry > .05)
                for (let j = 0; j < 4; j++) {
                    const u = ((s - CRY) / 620 + j / 4) % 1;
                    if ((s - CRY) / 620 + j / 4 < 1 && j)
                        continue;
                    g.beginPath();
                    for (let i = 0; i <= 60; i++) {
                        const b = i / 60 * TAU, r = RR + 20 + 200 * u + Math.sin(b * 9 + s / 40) * 5 * (1 - u);
                        g.lineTo(X + Math.cos(b) * r, Y + Math.sin(b) * r * .7);
                    }
                    g.closePath();
                    g.strokeStyle = `rgba(222, 255, 249, ${.7 * (1 - u) * cry})`;
                    g.lineWidth = 4.4 * (1 - u) + 1;
                    g.stroke();
                }
            if (!yell && s >= CRY) {
                yell = true;
                bump(c, 26);
                S.hop(X, Y, 1.5);
                (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.thud) === null || _d === void 0 ? void 0 : _d.call(_c, 1);
                for (let i = 44; i--;) {
                    const a = rnd(0, TAU), v = rnd(140, 560);
                    S.spark(X + Math.cos(a) * RR, Y + Math.sin(a) * RR * .66, Math.cos(a) * v, Math.sin(a) * v * .8, 'cold', { ...COLD, life: rnd(.3, .75), fall: 0, r: rnd(.7, 2) });
                }
            }
            if (gone > 0 && Math.random() < 90 * dt) {
                const [x, y] = way(Math.random());
                S.puff('fog', x, y, rnd(-40, 40), rnd(-70, 0), 8, rnd(18, 30), rnd(.3, .55), { a: .4 });
            }
        });
    },
};
export const GROW = {
    'homing-strikes'(S, dice, go) {
        const d = dice.find((x) => { var _a; return ((_a = x.die.shape) === null || _a === void 0 ? void 0 : _a.sides) === 20; }) || dice[0], T = 470, X = d.x, Y = d.y, m = X > S.w / 2 ? -1 : 1, L = 74;
        const way = (q) => { const a = q * TAU * .82 - .5, R = Math.min(118, S.w * .28), k = inn(part(q, .62, 1), 1.6), sx = X + m * (-R * 1.3 + (q < .35 ? q / .35 * R * 1.3 : R * 1.3)), px = X + m * (R * Math.sin(a) * 1.1), py = Y - R * (1 - Math.cos(a)) * .82 + 20; const w0 = part(q, 0, .3), x = mix(sx, px, w0), y = mix(Y + 26, py, w0); return ([mix(x, X, k), mix(y, Y, k)]); };
        S.run((t, dt) => {
            if (t > T)
                return false;
            const q = inn(t / T, 1.15), [x, y] = way(q), [x1, y1] = way(Math.max(0, q - .02)), a = Math.atan2(y - y1, x - x1);
            S.hi.lineCap = 'round';
            for (const [w, col] of ([[13, 'rgba(162, 79, 224, .3)'], [5, 'rgba(255, 143, 224, .6)'], [1.8, '#fff0fb']])) {
                S.hi.strokeStyle = col;
                S.hi.lineWidth = w;
                poly(S.hi, Array.from({ length: 16 }, (_, i) => way(Math.max(0, q - .3 * (1 - i / 15)))));
                S.hi.stroke();
            }
            at(S.hi, x - Math.cos(a) * L, y - Math.sin(a) * L, a, 1, 1, () => mindblade(S.hi, L, 11));
            for (let i = Math.floor(70 * dt + Math.random()); i--;)
                S.puff('psy', x, y, rnd(-30, 30), rnd(-30, 30), 6, rnd(12, 20), rnd(.2, .4), { add: true, a: .6 });
            return undefined;
        });
        S.when(T, () => { var _a, _b, _c, _d; S.hop(X, Y, 1.4); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1); (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 34, turn: m * .7 }); for (let i = 40; i--;) {
            const a = rnd(0, TAU), v = rnd(140, 600);
            S.spark(X + Math.cos(a) * d.r * .7, Y + Math.sin(a) * d.r * .7, Math.cos(a) * v, Math.sin(a) * v, 'psy', { life: rnd(.22, .6), fall: 0 });
        } for (let i = 9; i--;) {
            const a = rnd(0, TAU);
            S.shard(X, Y, Math.cos(a) * rnd(120, 340), Math.sin(a) * rnd(120, 340), rnd(2.4, 5.4), ['#ffd9f7', '#a24fe0', '#ffffff']);
        } go(d); });
        return (got) => { let q = 1; S.run((t, dt) => { var _a, _b; const fly = got.some((n) => n.die.state === 'fly' || n.die.state === 'wait'); if (!fly && t > 120)
            q -= dt / .6; for (const n of got) {
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.skin) === null || _b === void 0 ? void 0 : _b.call(_a, n.die, q > .02 ? { a: [.42, .1, .62], b: [1, .56, .9], p: 5, k: .85 * q, g: .8 * q } : null);
            if (fly && Math.random() < 60 * dt)
                S.spark(n.x, n.y, rnd(-50, 50), rnd(-50, 50), 'psy', { fall: 0 });
        } return q > 0 ? undefined : false; }); };
    },
};
export const BOOK = { 'eye-for-weakness': ['rogue-weakness'], 'wails-from-the-grave': ['rogue-wails'], 'soul-trinket-wail': ['rogue-locket'] };
