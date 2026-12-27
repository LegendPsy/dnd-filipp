// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/artificer-rolls.js
import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { carry, mid } from '../../roll-fx/forms.js';
import { crack, jag, peal, volt } from '../../roll-fx/draw.js';
import { at, bottle, BRASS, cable, cannon, clip, CURRENT, curve, emitter, gear, grindstone, ink, IRON, poly, ram, rivet, round, strut, TAU } from './artificer-draw.js';
import { bump, burst, lies, rig as rigAt } from './cleric-rolls.js';
const flank = (S, X) => (X > S.w * .46 ? -1 : 1);
const size = (r) => clamp(r * 1.05, 26, 42);
const herd = (c) => { const l = [...c.dice].sort((a, b) => a.x - b.x), p = mid(l), top = Math.min(...l.map((d) => d.y)) - p.r; return { ...p, l, top, R: Math.max(...l.map((d) => Math.hypot(d.x - p.x, d.y - p.y))) + p.r }; };
const SLOW = 1.5;
const rig = (c, END, draw) => rigAt(c, END * SLOW, (o) => draw({ ...o, s: o.s > 0 ? o.s / SLOW : o.s }));
const once = () => { const d = new Set(); return (id, now, f) => { if (now && !d.has(id)) {
    d.add(id);
    f();
} }; };
const hiss = (S, x, y, a, n, v) => { for (let i = n; i--;) {
    const b = a + rnd(-.3, .3), z = rnd(.4, 1) * v;
    S.puff('fog', x, y, Math.cos(b) * z, Math.sin(b) * z, 5, rnd(14, 28), rnd(.3, .6), { a: .6 });
} };
function gunAt(S, X, Y, R, r, s, OFF) {
    const m = flank(S, X), z = clamp(S.w * .13, 46, 66), side = m < 0 ? X - R : S.w - X - R, tight = side < z * 2, gx = tight ? (m < 0 ? z * .95 : S.w - z * .95) : X + m * (R + clamp(side - z * 1.7, 6, 70) + z * .82), gy = tight ? Math.max(z * .9, Y - r - z * .95) : Y - 4;
    const in1 = both(part(s, -600, -240)), off = inn(part(s, OFF, OFF + 420), 1.7), x = gx + m * ((1 - in1) + off) * (Math.abs((m < 0 ? 0 : S.w) - gx) + z * 1.4), A = Math.atan2(Y - gy, X - x), tilt = Math.atan2(Y - gy, Math.abs(X - x));
    return { m, z, x, y: gy, A, tilt, mx: x + Math.cos(A) * z * .8, my: gy + Math.sin(A) * z * .8, D: Math.hypot(X - gx, Y - gy), roll: -x / (z * .34) * m, go: off };
}
export const FORMS = {
    'artificer-pour'(c) {
        const { S } = c, col = '229, 121, 107', E = Array.from({ length: 11 }, () => rnd(.82, 1.16)), POUR = [40, 720], do1 = once();
        carry(c, { trail: .15, hit: .3 });
        rig(c, 1450, ({ t, dt, s, r }) => {
            const { x: X, y: Y, R } = herd(c), m = X > S.w * .62 ? -1 : 1, z = clamp(r * 2.1, 58, 84), k = z / 40, tip = both(part(s, -260, 40)), go = inn(part(s, 800, 1120), 1.8), a = m * -(2.15 * tip) * (1 - .5 * go), left = 1 - part(s, POUR[0], POUR[1]);
            const bx = X + m * (R * .55 + 44 * k * .5), by = Math.max(z * .62, Y - R - z * .62) - (1 - out(part(s, -600, -240), 2)) * 260 - go * (Y + 120), mx = bx + Math.sin(a) * 18 * k, my = by - Math.cos(a) * 18 * k;
            const wet = out(part(s, 90, 760), 1.7) * (1 - both(part(s, 860, 1350)));
            if (wet > .01) {
                const g = S.lo, W = (R + r * .5) * wet;
                g.save();
                g.translate(X, Y);
                g.scale(1, .86);
                g.beginPath();
                const n = E.length;
                for (let i = 0; i <= n; i++) {
                    const p = (j) => { const b = j / n * TAU, q = W * E[(j + n) % n] * (1 + .03 * Math.sin(t / 130 + j * 2)); return ([Math.cos(b) * q, Math.sin(b) * q]); }, A = p(i), B = p(i + 1), M = ([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]);
                    if (i)
                        g.quadraticCurveTo(A[0], A[1], M[0], M[1]);
                    else
                        g.moveTo(M[0], M[1]);
                }
                const l = g.createRadialGradient(-W * .25, -W * .3, 2, 0, 0, W * 1.1);
                l.addColorStop(0, `rgba(255, 190, 176, ${.62 * wet})`);
                l.addColorStop(.6, `rgba(${col}, ${.5 * wet})`);
                l.addColorStop(1, `rgba(196, 74, 70, ${.62 * wet})`);
                g.fillStyle = l;
                g.fill();
                g.strokeStyle = `rgba(255, 226, 216, ${.75 * wet})`;
                g.lineWidth = 2;
                g.stroke();
                g.restore();
            }
            const warm = part(s, 860, 1100) * (1 - part(s, 1100, 1440));
            if (warm > 0)
                S.light(S.lo, X, Y, R * 2.4, .7 * warm, '255, 150, 130');
            const h0 = part(s, POUR[0], POUR[0] + 90), h1 = part(s, POUR[1], POUR[1] + 90);
            if (h0 > 0 && h1 < 1) {
                const g = S.hi, tx = X + m * r * .2, ty = Y - r * .55;
                const pt = (q) => ([mix(mx, tx, 1 - (1 - q) ** 1.7), mix(my, ty, q ** 1.6)]);
                for (const [w, st] of ([[8.4, 'rgb(158, 48, 52)'], [6.4, `rgb(${col})`], [2, 'rgba(255, 232, 224, .9)']])) {
                    g.beginPath();
                    for (let i = 0; i <= 14; i++) {
                        const q = mix(h1, h0, i / 14), [x, y] = pt(q);
                        g.lineTo(x + Math.sin(q * 9 - t / 30) * 1.4 * q, y);
                    }
                    g.strokeStyle = st;
                    g.lineWidth = w * (r / 32);
                    g.lineCap = 'round';
                    g.stroke();
                }
                if (h0 >= 1 && h1 <= 0) {
                    if (Math.random() < 70 * dt) {
                        const b = -Math.PI / 2 + rnd(-1.3, 1.3), v = rnd(80, 240);
                        S.dot('d', tx, ty, Math.cos(b) * v, Math.sin(b) * v, { c: ['#ffc4b6', '#d9604f'], r: rnd(1.2, 3), life: rnd(.25, .5), fall: 700 });
                    }
                }
            }
            if (s > -600 && go < 1)
                at(S.hi, bx, by, a, 1, 1, () => bottle(S.hi, z, .72 * left, `rgb(${col})`, a, t));
            do1('hit', s >= POUR[0] + 80, () => { var _a, _b; bump(S, c.dice, 7, .08); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .3); });
            do1('heal', s >= 900, () => { bump(S, c.dice, 11, .08); for (let i = 30; i--;) {
                const b = rnd(0, TAU);
                S.spark(X + Math.cos(b) * R, Y + Math.sin(b) * R * .8, Math.cos(b) * rnd(20, 120), rnd(-150, -20), 'heal', { life: rnd(.4, .8), fall: -60 });
            } });
        });
    },
    'artificer-ram'(c) {
        const { S } = c, SECOND = 330, do1 = once();
        carry(c, { trail: .2, hit: .35 });
        rig(c, 980, ({ s, X, Y, R, r }) => {
            const m = flank(S, X), z = size(r) * 1.1, edge = m < 0 ? -z * 4 : S.w + z * 4, hitX = X + m * (R + 2), back = hitX + m * z * 1.9;
            const x = s < 0 ? mix(edge, hitX, inn(part(s, -190, 0), 1.6)) : s < 90 ? mix(hitX, hitX + m * z * .4, part(s, 0, 90)) : s < SECOND - 70 ? mix(hitX + m * z * .4, back, both(part(s, 90, SECOND - 90))) : s < SECOND ? mix(back, hitX - m * z * .1, inn(part(s, SECOND - 70, SECOND), 1.4)) : mix(hitX - m * z * .1, edge, inn(part(s, SECOND + 190, 900), 1.7)), lit = Math.max(part(s, 90, SECOND - 60) * (1 - part(s, SECOND + 40, SECOND + 220)), .15), sh = s > 140 && s < SECOND - 70 ? Math.sin(s * 1.7) * 2.2 : 0;
            if (s > SECOND) {
                const g = S.lo, q = part(s, SECOND, SECOND + 520);
                S.light(g, X, Y, R * 3.2, .5 * (1 - q), '200, 226, 255');
            }
            if (s > -200 && s < 900) {
                at(S.hi, x, Y + sh, 0, -m, 1, () => ram(S.hi, z, { lit, ext: 1.1 * (part(s, SECOND - 45, SECOND) - both(part(s, SECOND + 60, SECOND + 190))), rgb: '190, 226, 255' }));
                if (lit > .4)
                    S.light(S.hi, x, Y, z * 1.5, .5 * lit, '180, 220, 255');
            }
            do1(1, s >= 0, () => { var _a, _b; S.hop(X, Y, 1); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7); bump(S, c.dice, 14, .25); burst(S, hitX, Y, 26, m < 0 ? 0 : Math.PI, 1, 420, 'steel'); });
            do1(2, s >= SECOND, () => { var _a, _b; S.hop(X, Y, 2); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.2); bump(S, c.dice, 42, .5); peal(S, X, Y, { R: Math.max(150, R * 2.6), k: 1.3, n: 4 }); crack(S, X, Y, { n: 8, len: 74, ms: 760, w: 2 }); burst(S, X, Y, 44, 0, Math.PI, 560, 'snd'); hiss(S, x + m * z * 2.2, Y - z * .8, -Math.PI / 2, 8, 210); hiss(S, x + m * z * 2.2, Y + z * .8, Math.PI / 2, 8, 210); });
        });
    },
    'artificer-coil'(c) {
        const { S } = c, SHOTS = [0, 130, 250], do1 = once();
        let line = ([]), seed = -1;
        carry(c, { trail: .25, hit: .5 });
        rig(c, 1050, ({ t, dt, s, X, Y, R, r }) => {
            const m = flank(S, X), z = size(r) * .72, A = m < 0 ? .42 : Math.PI - .42, L = clamp(R + z * 3.6, 96, 170), kick = SHOTS.reduce((q, T) => q + (s > T ? Math.exp(-(s - T) / 70) : 0), 0), out1 = inn(part(s, 560, 940), 1.7), D = L + (1 - out(part(s, -600, -330), 2)) * 330 + kick * 13 + out1 * 380, ax = X - Math.cos(A) * D, ay = Y - Math.sin(A) * D, on = s < 0 ? part(s, -420, -40) : 1 - part(s, 320, 620), mx = ax + Math.cos(A) * z * 1.5, my = ay + Math.sin(A) * z * 1.5;
            if (s > -600 && s < 940) {
                at(S.hi, ax, ay, A, 1, 1, () => emitter(S.hi, z, on, part(s, -300, -120) * (1 - part(s, 420, 560))));
                if (on > .3)
                    S.light(S.hi, ax - Math.cos(A) * z, ay - Math.sin(A) * z, z * 2, .4 * on, CURRENT);
                if (s < 0 && on > .3 && Math.random() < 50 * dt)
                    S.spark(mx, my, rnd(-140, 140), rnd(-140, 140), 'elec', { life: .2, fall: 0 });
            }
            SHOTS.forEach((T, i) => do1(i, s >= T, () => { var _a, _b; S.hop(X, Y, 1.1); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .5); bump(S, c.dice, 10 + i * 8, .25); burst(S, X - Math.cos(A) * r * .7, Y - Math.sin(A) * r * .7, 26, A + Math.PI, 1.3, 440, 'elec'); if (!i)
                crack(S, X, Y, { n: 6, len: 60, ms: 760, rgb: '190, 226, 255', hot: '150, 210, 255' }); }));
            const T = SHOTS.filter((q) => s >= q).pop();
            if (T !== undefined && s - T < 120) {
                const q = (s - T) / 120, n = Math.floor(t / 34);
                if (n !== seed) {
                    seed = n;
                    line = [jag(mx, my, X - Math.cos(A) * r * .7, Y - Math.sin(A) * r * .7, 26, 8)];
                    line.push(...[0, 1, 2].map(() => { const b = rnd(0, TAU); return jag(X + Math.cos(b) * r, Y + Math.sin(b) * r, X + Math.cos(b) * (R + r * 1.3), Y + Math.sin(b) * (R + r * 1.3), 10); }));
                }
                line.forEach((l, i) => volt(i ? S.lo : S.hi, l, i ? 1.6 : 3.4, 1 - q * .6));
                S.light(S.lo, X, Y, R * 3, .6 * (1 - q), '150, 205, 255');
                S.light(S.hi, mx, my, z * 2.4, .7 * (1 - q), '200, 232, 255');
            }
        });
    },
    'artificer-flame'(c) {
        const { S } = c, FIRE = [-30, 720], do1 = once();
        let roar = 0;
        carry(c, { trail: .3, hit: .5 });
        rig(c, 1500, ({ dt, s, X, Y, R, r }) => {
            const G = gunAt(S, X, Y, R, r, s, 980), on = part(s, FIRE[0], FIRE[0] + 110) * (1 - part(s, FIRE[1], FIRE[1] + 120)), sweep = .34 * Math.sin(part(s, FIRE[0], FIRE[1]) * TAU) * on, A = G.A + sweep, sh = on * Math.sin(s * 1.3) * 1.6, mx = G.x + Math.cos(A) * G.z * .85, my = G.y + Math.sin(A) * G.z * .85;
            if (s > -600 && G.go < 1)
                at(S.hi, G.x + sh, G.y, 0, -G.m, 1, () => cannon(S.hi, G.z, 'fire', { roll: G.roll, back: on * .5, heat: Math.max(on, 1 - part(s, FIRE[1], 1300)) * part(s, FIRE[0], 300), tilt: G.tilt - G.m * sweep }));
            if (on > 0) {
                const reach = G.D + R;
                roar += dt * 150 * on;
                while (roar > 1) {
                    roar--;
                    const b = A + rnd(-.1, .1), v = reach * rnd(2.4, 4), q = Math.random();
                    S.puff('fire', mx, my, Math.cos(b) * v, Math.sin(b) * v, rnd(7, 12), rnd(24, 48), rnd(.26, .46), { lo: q < .72, a: .9, drag: 1.6 });
                }
                if (Math.random() < 90 * dt) {
                    const v = rnd(200, 700);
                    S.spark(mx, my, Math.cos(A) * v, Math.sin(A) * v + rnd(-120, 60), 'fire', { life: rnd(.3, .7) });
                }
                S.light(S.lo, X, Y, R * 3, .45 * on, '255, 140, 50');
                S.light(S.hi, mx, my, G.z * 1.5, .5 * on, '255, 190, 100');
            }
            const glow = part(s, 100, 500) * (1 - part(s, 780, 1480));
            if (glow > 0) {
                const g = S.lo;
                g.lineCap = 'round';
                for (const j of [-1, 0, 1]) {
                    g.beginPath();
                    for (let i = 0; i <= 14; i++)
                        g.lineTo(X + (i / 7 - 1) * (R + r), Y + j * r * .55 + Math.sin(i * 1.1 + j * 2) * r * .16);
                    g.strokeStyle = `rgba(255, 120, 40, ${.32 * glow})`;
                    g.lineWidth = r * .34;
                    g.stroke();
                    g.strokeStyle = `rgba(255, 214, 130, ${.6 * glow})`;
                    g.lineWidth = r * .07;
                    g.stroke();
                }
            }
            do1('valve', s > -230, () => hiss(S, G.x + G.m * G.z * .2, G.y - G.z * .4, -Math.PI / 2, 9, 150));
            do1('hit', s >= 60, () => { var _a, _b; S.hop(X, Y, 1); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7); bump(S, c.dice, 14, .3); burst(S, X, Y, 40, A, 1.2, 460, 'fire'); });
            do1('cool', s >= FIRE[1] + 160, () => { S.puff('dust', G.mx, G.my, 0, -50, 8, 30, .7, { a: .7 }); hiss(S, G.mx, G.my - 6, -Math.PI / 2, 8, 90); });
        });
    },
    'artificer-ballista'(c) {
        const { S } = c, LOOSE = -80, CLICK = [-480, -350, -220], do1 = once();
        let gun = [0, 0, 0];
        carry(c, { trail: .25, hit: .4 });
        rig(c, 1050, ({ s, X, Y, R, r }) => {
            const G = gunAt(S, X, Y, R, r, s, 560), pull = s < LOOSE ? CLICK.reduce((q, T) => q + out(part(s, T, T + 60), 3), 0) / 3 : 1 - part(s, LOOSE, LOOSE + 24), back = s < LOOSE ? 0 : Math.exp(-(s - LOOSE) / 170), str = (s > LOOSE && s < 200 ? Math.sin(s * .9) * Math.exp(-(s - LOOSE) / 60) * .12 : 0), dart = (x) => { S.hi.fillStyle = '#f3efff'; poly(S.hi, [[x - 50, -3.5], [x - 10, -5], [x - 14, -13], [x + 20, 0], [x - 14, 13], [x - 10, 5], [x - 50, 3.5]], true); S.hi.fill(); S.hi.strokeStyle = '#7a63f0'; S.hi.lineWidth = 2; S.hi.stroke(); };
            if (s > -600 && G.go < 1) {
                at(S.hi, G.x + G.m * back * G.z * .4, G.y, 0, -G.m, 1, () => cannon(S.hi, G.z, 'bolt', { roll: G.roll + back, back, tilt: G.tilt, pull: pull + str }));
                if (s < LOOSE)
                    at(S.hi, G.x, G.y, G.A, 1, 1, () => { dart(G.z * (.34 - pull * .74) + 50); S.light(S.hi, G.z, 0, G.z * .7, .5 * pull, '154, 134, 242'); });
            }
            CLICK.forEach((T, i) => do1('c' + i, s >= T, () => burst(S, G.x, G.y, 7, -Math.PI / 2, 1, 190, 'steel')));
            if (s >= LOOSE) {
                const far = S.w + 260, h = part(s, LOOSE, LOOSE + 210) * far, q = part(s, LOOSE + 60, 520), x0 = far * out(q, 1.4);
                at(S.lo, gun[0], gun[1], gun[2], 1, 1, () => { const g = S.lo; if (h <= x0)
                    return; const l = g.createLinearGradient(x0, 0, h, 0); l.addColorStop(0, 'rgba(122, 99, 240, 0)'); l.addColorStop(1, `rgba(196, 184, 255, ${.85 * (1 - q)})`); for (const [w, st] of ([[r * .9, l], [r * .24, `rgba(246, 243, 255, ${.9 * (1 - q)})`]])) {
                    g.beginPath();
                    g.moveTo(x0, 0);
                    g.lineTo(h, 0);
                    g.strokeStyle = st;
                    g.lineWidth = w * (1 - .7 * q);
                    g.lineCap = 'round';
                    g.stroke();
                } });
                if (h < far)
                    at(S.hi, gun[0], gun[1], gun[2], 1, 1, () => dart(h));
            }
            else
                gun = [G.mx, G.my, G.A];
            do1('hit', s >= 0, () => { var _a, _b, _c, _d; S.hop(X, Y, 1.7); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1); for (const e of c.dice)
                if (lies(e))
                    (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, e.die, { h: 34, turn: rnd(-.5, .5), dx: 0 }); peal(S, X, Y, { R: 120, k: 1, n: 2, rgb: '196, 184, 255' }); burst(S, X, Y, 50, gun[2], .5, 700, 'force'); for (let i = 12; i--;)
                S.shard(X, Y, Math.cos(gun[2]) * rnd(80, 380), rnd(-160, 260), rnd(2, 5), ['#efeaff', '#9a86f2', 'rgba(255,255,255,.7)'], { vz: rnd(60, 260) }); });
        });
    },
    'artificer-ward'(c) {
        const { S } = c, LATCH = [120, 250, 380], do1 = once();
        carry(c, { trail: .15, hit: .3 });
        rig(c, 1500, ({ s, X, Y, R, r }) => {
            const G = gunAt(S, X, Y, R, r, s, 640), open = out(part(s, -220, -40), 2) * (1 - part(s, 480, 620)), rr = R + r * .06, flat = both(part(s, 760, 1080)), kick = LATCH.reduce((q, T) => q + (s > T - 150 ? Math.exp(-(s - T + 150) / 60) : 0), 0);
            if (s > -600 && G.go < 1) {
                at(S.hi, G.x + G.m * kick * 6, G.y, 0, -G.m, 1, () => cannon(S.hi, G.z, 'ward', { roll: G.roll, tilt: G.tilt, open, back: kick * .3 }));
                if (open > .2)
                    S.light(S.hi, G.mx, G.my, G.z, .5 * open, CURRENT);
            }
            LATCH.forEach((T, i) => { const q = part(s, T - 150, T), a0 = (G.m < 0 ? 0 : Math.PI) + [Math.PI, Math.PI + 2.09, Math.PI - 2.09][i]; if (q <= 0 || flat >= 1)
                return; const e = both(q), g = S.lo, w = 7.5 * (1 - .7 * flat), k = mix(.3, 1, e) * (1 + .35 * flat) + .06 * (s > T ? Math.exp(-(s - T) / 50) : 0); g.save(); g.globalAlpha = 1 - flat ** 2; g.translate(mix(G.mx, X, e), mix(G.my, Y, e)); g.rotate((1 - e) * 2.4 * (i % 2 ? 1 : -1)); g.beginPath(); g.arc(0, 0, rr * k, a0 - .98, a0 + .98); g.arc(0, 0, rr * k + w, a0 + .98, a0 - .98, true); g.closePath(); const l = g.createRadialGradient(0, 0, rr * k, 0, 0, rr * k + w); l.addColorStop(0, IRON[2]); l.addColorStop(.35, IRON[0]); l.addColorStop(1, IRON[1]); ink(g, l, 1.6, IRON[3]); for (const u of [-.8, 0, .8])
                rivet(g, Math.cos(a0 + u) * (rr * k + w / 2), Math.sin(a0 + u) * (rr * k + w / 2), 2.2 * (1 - flat)); g.restore(); });
            const shut = part(s, LATCH[2], LATCH[2] + 160) * (1 - part(s, 760, 1450));
            if (shut > 0) {
                S.light(S.lo, X, Y, rr * 2, .5 * shut, CURRENT);
                S.lo.beginPath();
                S.lo.arc(X, Y, rr * (1 + .35 * flat) + 5, 0, TAU);
                S.lo.strokeStyle = `rgba(190, 238, 255, ${.8 * shut})`;
                S.lo.lineWidth = 2.4;
                S.lo.stroke();
            }
            LATCH.forEach((T, i) => do1(i, s >= T, () => { var _a, _b; const a = (G.m < 0 ? 0 : Math.PI) + [Math.PI, Math.PI + 2.09, Math.PI - 2.09][i]; S.hop(X, Y, .5 + i * .25); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .3 + i * .15); bump(S, c.dice, 5 + i * 4, .06); burst(S, X + Math.cos(a) * rr, Y + Math.sin(a) * rr, 14, a, 1.2, 260, 'steel'); }));
        });
    },
    'artificer-blast'(c) {
        const { S } = c, do1 = once(), BITS = ([{ o: 'barrel', vx: 460, vy: -620, w: 9 }, { o: 'trail', vx: -540, vy: -330, w: -12 }, { o: 'wheel', vx: -230, vy: -720, w: 16 }]);
        carry(c, { trail: .2, hit: .5 });
        rig(c, 1250, ({ dt, s, X, Y, R, r }) => {
            const z = clamp(S.w * .15, 50, 74), gx = X, gy = Math.max(z + 14, Math.min(Y - R * .6 - z * .6, Y - r - z * .7)), q = part(s, -480, 0), sh = q * q * 6;
            if (s < 0) {
                const up = out(part(s, -600, -480), 2);
                at(S.hi, gx + Math.sin(s * 1.9) * sh, gy + Math.cos(s * 2.3) * sh * .6 - (1 - up) * 240, 0, 1 + .1 * q, 1 + .1 * q, () => cannon(S.hi, z, 'fire', { heat: q }));
                S.light(S.hi, gx, gy, z * 1.6 * q, .7 * q, '196, 184, 255');
                if (Math.random() < 60 * q * dt) {
                    const a = rnd(0, TAU);
                    S.shard(gx + Math.cos(a) * z * .5, gy + Math.sin(a) * z * .2, Math.cos(a) * 240, -rnd(60, 260), 2.4, [BRASS[0], BRASS[2], '']);
                }
            }
            else
                for (const b of BITS) {
                    const v = s / 1000, x = gx + b.vx * v, y = gy + b.vy * v + 900 * v * v;
                    if (y > S.h + 160)
                        continue;
                    at(S.hi, x, y, b.w * v, 1, 1, () => cannon(S.hi, z, 'fire', { heat: Math.max(0, 1 - v * 2), only: b.o }));
                    if (b.o !== 'trail' && Math.random() < 40 * dt)
                        S.puff('fog', x, y, rnd(-20, 20), -20, 5, 18, .5, { a: .5 });
                }
            do1('boom', s >= 0, () => { var _a, _b; S.hop(X, Y, 2.4); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.4); bump(S, c.dice, 52, .7); peal(S, gx, gy, { R: 230, k: 1.5, n: 4, rgb: '196, 184, 255' }); crack(S, X, Y, { n: 9, len: 90, ms: 900, w: 2, rgb: '214, 204, 255' }); burst(S, gx, gy, 90, 0, Math.PI, 760, 'force'); burst(S, gx, gy, 40, 0, Math.PI, 640, 'steel'); for (let i = 12; i--;) {
                const a = rnd(0, TAU), v = rnd(80, 420);
                S.puff(i % 3 ? 'force' : 'fog', gx, gy, Math.cos(a) * v, Math.sin(a) * v * .7, 14, rnd(36, 70), rnd(.4, .8), { lo: i % 2 === 0, a: .8 });
            } for (let i = 16; i--;)
                S.shard(gx, gy, rnd(-520, 520), rnd(-460, 260), rnd(2.4, 6), [BRASS[0], BRASS[2], BRASS[0]], { vz: rnd(120, 420) }); });
            if (s >= 0 && s < 200)
                S.light(S.lo, gx, gy, 260, .7 * (1 - s / 200), '214, 204, 255');
        });
    },
    'artificer-clips'(c) {
        const { S } = c, SNAP = [20, 130], ON = 230, OFF = 660, do1 = once();
        let arcs = ([]), seed = -1;
        carry(c, { trail: .2, hit: .35 });
        rig(c, 1050, ({ t, s, r }) => {
            const H = herd(c), { x: X, y: Y, R } = H, z = size(r) * .62, live = part(s, ON, ON + 40) * (1 - part(s, OFF - 60, OFF)), ends = [-1, 1].map((m, i) => { const q = s < SNAP[i] ? 1 - inn(part(s, SNAP[i] - 260, SNAP[i]), 1.5) : inn(part(s, OFF, OFF + 300), 1.4), e = m < 0 ? H.l[0] : H.l[H.l.length - 1], far = (m < 0 ? e.x : S.w - e.x) + 90; return { m, x: e.x + m * (r * .86 + z * .9 + q * far) + live * rnd(-2, 2), y: e.y - q * 50 * (s > OFF ? 1.6 : 1) + live * rnd(-2, 2), q, bite: s < SNAP[i] - 40 ? 1 : s < OFF ? 1 - part(s, SNAP[i] - 40, SNAP[i]) : part(s, OFF, OFF + 40), a: (s > OFF ? m * q * 5 : 0) }; });
            if (s > -300 && s < OFF + 300)
                for (const e of ends) {
                    const bx = e.m < 0 ? -20 : S.w + 20;
                    cable(S.hi, curve([bx, Y - 90], [bx - e.m * 40, Y + 40], [e.x + e.m * 60, e.y + 34], [e.x + e.m * z * 1.2, e.y], 18), 6, ['#c4d2e0', '#46546a', '#232d3c', '#10151d']);
                    at(S.hi, e.x, e.y, e.a, -e.m, 1, () => clip(S.hi, z, e.bite, live));
                }
            if (live > 0) {
                const n = Math.floor(t / 38);
                if (n !== seed) {
                    seed = n;
                    const [a, b] = ends;
                    arcs = [-1, 1, -1, 1].map((up, i) => { const via = [[a.x + z, a.y], ...H.l.map((d) => ([d.x + rnd(-.3, .3) * r, d.y + up * r * (i < 2 ? .3 : rnd(1, 1.5))])), [b.x - z, b.y]]; return via.slice(1).flatMap((p, j) => jag(via[j][0], via[j][1], p[0], p[1], 9, 3)); });
                    if (n % 3 === 0) {
                        bump(S, c.dice, rnd(5, 14), .3);
                        burst(S, ends[n % 2].x, ends[n % 2].y, 10, -Math.PI / 2, 1.6, 380, 'elec');
                    }
                }
                arcs.forEach((p, i) => volt(i < 2 ? S.lo : S.hi, p, i < 2 ? 2.6 : 1.5, live));
                S.light(S.lo, X, Y, R * 3.2, .55 * live * (.8 + .2 * Math.sin(t / 19)), '140, 200, 255');
            }
            SNAP.forEach((T, i) => do1(i, s >= T, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .4); bump(S, c.dice, 6, .1); burst(S, ends[i].x - ends[i].m * z, ends[i].y, 14, -Math.PI / 2, 1.4, 260, 'steel'); }));
            do1('on', s >= ON, () => { var _a, _b; S.hop(X, Y, 1.5); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .9); crack(S, X, Y, { n: 7, len: 64, ms: 720, rgb: '190, 226, 255', hot: '150, 210, 255' }); });
            do1('off', s >= OFF, () => { S.hop(X, Y, 1.2); bump(S, c.dice, 26, .4); for (const e of ends)
                burst(S, e.x, e.y, 24, e.m < 0 ? Math.PI : 0, .9, 520, 'elec'); });
        });
    },
    'artificer-pulse'(c) {
        const { S } = c, PLUG = 60, BEAT = [330, 640, 950], do1 = once();
        carry(c, { trail: .12, hit: .25 });
        rig(c, 1650, ({ s, r }) => {
            const H = herd(c), { x: X, R } = H, m = flank(S, X), e0 = m < 0 ? H.l[0] : H.l[H.l.length - 1], Y = e0.y, z = size(r) * .62, q = s < PLUG ? 1 - out(part(s, -400, PLUG), 1.6) : both(part(s, 1240, 1620)), wall = m < 0 ? 0 : S.w, x = e0.x + m * (r * .86 + z * .9) + m * q * (Math.abs(wall - X) + 60), y = Y - q * 30, bx = wall + m * 24, by = Math.max(60, Y - 170), pts = curve([bx, by], [bx - m * 70, Y - 10], [x + m * 76, y + 48], [x + m * z * 1.2, y], 34);
            const beat = BEAT.reduce((v, T) => Math.max(v, s > T ? Math.exp(-(s - T) / 210) : 0), 0);
            if (beat > .01) {
                for (const d of H.l) {
                    S.light(S.lo, d.x, d.y, r * (2.4 + beat), .7 * beat, '255, 168, 120');
                    S.lo.beginPath();
                    S.lo.arc(d.x, d.y, r * (1.05 + .35 * (1 - beat)), 0, TAU);
                    S.lo.strokeStyle = `rgba(255, 206, 160, ${.8 * beat})`;
                    S.lo.lineWidth = 4 * beat;
                    S.lo.stroke();
                }
            }
            if (s > -420 && s < 1620) {
                cable(S.hi, pts, 7, ['#ffd9b8', '#b0603c', '#6a3220', '#2c140c']);
                for (const T of BEAT) {
                    const h = part(s, T - 270, T);
                    if (h <= 0 || h >= 1)
                        continue;
                    const i = h * (pts.length - 1), [px, py] = pts[Math.floor(i)];
                    S.light(S.hi, px, py, 34, .7, '255, 190, 130');
                    S.hi.beginPath();
                    S.hi.arc(px, py, 7.4, 0, TAU);
                    S.hi.fillStyle = '#ffcf9a';
                    S.hi.fill();
                    S.hi.beginPath();
                    S.hi.arc(px - 1.5, py - 2, 3.4, 0, TAU);
                    S.hi.fillStyle = '#fff4de';
                    S.hi.fill();
                }
                at(S.hi, x, y, 0, -m, 1, () => clip(S.hi, z, s < PLUG - 60 ? .9 : s < 1240 ? .9 * (1 - part(s, PLUG - 60, PLUG)) : .9 * part(s, 1240, 1300), beat));
            }
            do1('plug', s >= PLUG, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .25); bump(S, c.dice, 4, .05); });
            BEAT.forEach((T, i) => do1(i, s >= T, () => { var _a, _b; S.hop(X, Y, .5 + i * .3); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .3 + i * .15); bump(S, c.dice, 9 + i * 7, .06); for (let j = 16; j--;) {
                const a = rnd(0, TAU);
                S.spark(X + Math.cos(a) * R, Y + Math.sin(a) * R, Math.cos(a) * rnd(40, 190), Math.sin(a) * rnd(40, 190) - 30, j % 3 ? 'heal' : 'gold', { life: rnd(.35, .7), fall: -40 });
            } }));
        });
    },
    'artificer-rocket'(c) {
        const { S } = c, do1 = once();
        let px = 0, py = 0, ang = 0;
        carry(c, { trail: .2, hit: .4 });
        rig(c, 1150, ({ dt, s, X, Y, R, r }) => {
            const m = flank(S, X), z = size(r) * .95, edge = m < 0 ? -z * 3 : S.w + z * 3, hx = X + m * (R + 2), q = part(s, 60, 1050), x = s < 0 ? mix(edge, hx, inn(part(s, -420, 0), 1.5)) : (1 - q) ** 3 * hx + 3 * q * (1 - q) ** 2 * (hx + m * 26) + 3 * q * q * (1 - q) * (X - m * 60) + q ** 3 * edge, y = s < 0 ? Y - 60 * (1 - part(s, -420, 0)) ** 2 : (1 - q) ** 3 * Y + 3 * q * (1 - q) ** 2 * (Y - 90) + 3 * q * q * (1 - q) * Math.max(20, Y - 330) + q ** 3 * Math.max(40, Y - 190);
            const vx = x - px, vy = y - py, want = s < 60 ? (m < 0 ? 0 : Math.PI) : Math.atan2(vy, vx), turn = Math.atan2(Math.sin(want - ang), Math.cos(want - ang));
            if (!px || s < 60)
                ang = want;
            else
                ang += turn * Math.min(1, dt * 14);
            px = x;
            py = y;
            if (s < -420 || q >= 1)
                return;
            const burn = s < 0 || s > 240 ? 1 : .2, tx = x - Math.cos(ang) * z * 2.6, ty = y - Math.sin(ang) * z * 2.6;
            at(S.hi, x, y, ang, 1, Math.cos(ang) < 0 ? -1 : 1, () => { for (const [L, w, col] of ([[2.4, .56, 'rgba(255, 130, 50, .7)'], [1.6, .36, '#ffd98a'], [.9, .2, '#fffbe8']])) {
                const l = L * z * burn * rnd(.8, 1.1);
                poly(S.hi, [[-z * 2.2, -z * w], [-z * 2.2 - l, 0], [-z * 2.2, z * w]], true);
                S.hi.fillStyle = col;
                S.hi.fill();
            } ram(S.hi, z, { lit: burn, rgb: '255, 200, 120', fins: true }); });
            if (Math.random() < 60 * dt * burn)
                S.puff('fog', tx, ty, -Math.cos(ang) * 90, -Math.sin(ang) * 90, 7, rnd(18, 34), rnd(.4, .8), { a: .5 });
            if (Math.random() < 90 * dt * burn)
                S.spark(tx, ty, -Math.cos(ang) * rnd(80, 320) + rnd(-60, 60), -Math.sin(ang) * rnd(80, 320) + rnd(-60, 60), 'fire', { life: rnd(.2, .45) });
            do1('hit', s >= 0, () => { var _a, _b; S.hop(X, Y, 1.9); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.1); bump(S, c.dice, 34, .5); crack(S, X, Y, { n: 7, len: 66, ms: 700 }); peal(S, X, Y, { R: 110, k: 1, n: 2, rgb: '255, 226, 180' }); burst(S, hx, Y, 46, m < 0 ? 0 : Math.PI, 1.2, 560, 'force'); burst(S, hx, Y, 20, -Math.PI / 2, 1.4, 400, 'steel'); });
        });
    },
};
export const BOOK = {
    'elixir-healing': ['artificer-pour'], 'thunder-gauntlets': ['artificer-ram'], 'lightning-launcher': ['artificer-coil'],
    'cannon-flamethrower': ['artificer-flame'], 'cannon-force-ballista': ['artificer-ballista'], 'cannon-protector': ['artificer-ward', { m: 'force' }], 'cannon-detonate': ['artificer-blast'],
    'arcane-jolt-harm': ['artificer-clips'], 'arcane-jolt-heal': ['artificer-pulse'], 'propulsion-gauntlet': ['artificer-rocket'],
};
export const GIFTS = {
    'magical-strength-boost'(S, d) {
        const X = d.x, Y = d.y, T = 300, UP = 420, OFF = 900, z = clamp(d.r * .5, 13, 20), do1 = once();
        S.run((now) => {
            const t = now / SLOW;
            if (t > 1300)
                return false;
            const q = t < T ? 1 - out(part(t, 0, T), 2) : inn(part(t, OFF, 1280), 1.6), press = part(t, UP, UP + 120) * (1 - part(t, OFF - 140, OFF));
            for (const m of [-1, 1]) {
                const wall = (m < 0 ? 0 : S.w) + m * 40, fx = X + m * (d.r * (1.08 - .12 * press)) + m * q * (Math.abs(wall - X) + 60), a = ([wall, Y + 74]), b = ([fx + m * 7, Y + 7 - q * 10]);
                strut(S.hi, a, b, z, Math.min(Math.hypot(b[0] - a[0], b[1] - a[1]) * .62, 130));
                at(S.hi, fx, b[1] - 3, 0, m, 1, () => { S.hi.beginPath(); S.hi.roundRect(0, -d.r * .52, 9, d.r * 1.04, 3); ink(S.hi, round(S.hi, -d.r * .5, d.r * .5, BRASS), 1.4, BRASS[3]); rivet(S.hi, 4.5, -d.r * .34, 2.4); rivet(S.hi, 4.5, d.r * .34, 2.4); });
            }
            if (press > 0)
                S.light(S.lo, X, Y + 6, d.r * 2.6, .55 * press, '255, 206, 130');
            do1('touch', t >= T, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .4); burst(S, X - d.r, Y, 10, Math.PI, 1, 220, 'steel'); burst(S, X + d.r, Y, 10, 0, 1, 220, 'steel'); });
            do1('up', t >= UP, () => { var _a, _b; for (const m of [-1, 1])
                hiss(S, X + m * (d.r + 60), Y + 34, m < 0 ? Math.PI + .5 : -.5, 9, 190); if (lies(d))
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 46, turn: .1, dx: 0 }); S.hop(X, Y, 1.1); });
            do1('down', t >= OFF - 120, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6); burst(S, X, Y + d.r * .6, 20, 0, Math.PI, 260, 'gold'); });
            return undefined;
        });
    },
    'mind-sharpener'(S, d) {
        const T = 330, OFF = 820, m = flank(S, d.x), r = clamp(d.r * 1.15, 32, 48), do1 = once();
        S.run((now, dt) => {
            const t = now / SLOW;
            if (t > 1500)
                return false;
            const q = t < T ? 1 - out(part(t, 0, T), 1.7) : inn(part(t, OFF, OFF + 340), 1.6), x = d.x + m * (d.r * .92 + r) + m * q * (Math.abs((m < 0 ? 0 : S.w) - d.x) + 90), y = d.y - 8 - q * 26, on = t > T && t < OFF;
            if (q < 1) {
                cable(S.hi, [[x, y], [x + m * r * 2.4, y + r * .9]], 7, IRON);
                at(S.hi, x, y, 0, 1, 1, () => { S.hi.beginPath(); S.hi.arc(3, 4, r, 0, TAU); S.hi.fillStyle = 'rgba(12, 9, 18, .3)'; S.hi.fill(); grindstone(S.hi, r, -m * t / 46); });
                gear(S.hi, 0, 8, 0);
            }
            if (on) {
                const cx = d.x + m * d.r * .9, cy = d.y - 6;
                for (let i = Math.floor(210 * dt + Math.random()); i--;) {
                    const a = -Math.PI / 2 - m * rnd(-.1, .55), v = rnd(200, 620);
                    S.spark(cx, cy, Math.cos(a) * v, Math.sin(a) * v, i % 4 ? 'steel' : 'gold', { life: rnd(.2, .55) });
                }
                S.light(S.hi, cx, cy, 34, .6 + .2 * Math.sin(t), '255, 236, 190');
            }
            for (let i = 0; i < 4; i++)
                do1(i, t >= T + i * 130, () => { var _a, _b; if (lies(d))
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 3, turn: .05, dx: 0 }); });
            const e = part(t, OFF + 120, OFF + 560);
            if (e > 0 && e < 1) {
                const g = S.hi, a0 = -Math.PI * .75 + e * TAU;
                g.lineCap = 'round';
                for (let j = 0; j < 10; j++) {
                    const a = a0 - j * .075, w = 1 - j / 10;
                    g.beginPath();
                    g.arc(d.x, d.y, d.r * 1.03, a - .08, a);
                    g.strokeStyle = `rgba(255, 255, 255, ${w * Math.sin(e * Math.PI) ** .5})`;
                    g.lineWidth = 3.4 * w;
                    g.stroke();
                }
                const x1 = d.x + Math.cos(a0) * d.r * 1.03, y1 = d.y + Math.sin(a0) * d.r * 1.03;
                S.light(g, x1, y1, 26, .8, '220, 240, 255');
            }
            do1('done', t >= OFF + 100, () => { var _a, _b, _c, _d; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .3); if (lies(d))
                (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 12, turn: .06, dx: 0 }); });
            return undefined;
        });
    },
};
