// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/races3-rolls.js
import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { put } from '../lens.js';
import { carry } from '../../roll-fx/forms.js';
import { crack } from '../../roll-fx/draw.js';
import { bed, chips, dust, heap, room, spray } from './maneuvers-rolls.js';
import { act, kick, laid, often, wideOf } from './feats-rolls.js';
import { at, chunk, fine, hold, once, ring, seg, TAU } from './feats-kit.js';
import { ready } from './redo3-lens.js';
import { GEAR } from './races-lens.js';
import { SCAR } from './races2-lens.js';
import { scar } from './races2-kit.js';
import { HONEY, NOVA, RIPPLE, SKIN, STAR, WELD } from './races3-lens.js';
export const FORMS = {
    'races3-weld'(c) {
        ready(WELD);
        const { S } = c, one = once(), k = wideOf(S), IN = [0, 260], RUN = [420, 1500], END = 2500;
        carry(c, { trail: .15, hit: .3 });
        act(c, END, 240, ({ z, dt, fx, fy, R }) => {
            const W = Math.min(S.w - 12, Math.max(300 * k, R * 2 + 120 * k)), H = Math.max(104 * k, R * 2 + 16), x0 = clamp(fx - W / 2, 6, S.w - W - 6), y0 = fy + R + 12 * k - H, q = seg(z, RUN), come = out(seg(z, IN), 2.2), off = part(z, END - 340, END), sw = q <= 0 ? -.1 : 1.02 * q, cool = part(z, RUN[1], END - 300), yy = (X) => H * .5 + H * .10 * Math.sin(X * .031 + .6) + H * .05 * Math.sin(X * .083), shut = ring(z - RUN[1] - 60, 90, 30) * (z > RUN[1] + 60 ? 1 : 0);
            S.lo.save();
            S.lo.globalAlpha = Math.min(1, come * 1.4);
            put(S.lo, WELD, x0, y0 + (1 - come) * 16 + 2 * shut, W, H, 1.4, { SW: sw, GAP: 1 - .3 * q, CO: cool, AL: 1 - off, t: z / 1000 });
            S.lo.restore();
            if (q > 0 && q < 1) {
                const X = x0 + W * q, Y = y0 + yy(W * q), fl = rnd(.75, 1.1);
                S.light(S.lo, X, Y, 150 * k, .55 * fl, '190, 214, 255');
                S.light(S.hi, X, Y, 34 * k, 1 * fl, '255, 255, 255');
                for (let i = often(150, dt); i--;) {
                    const a = rnd(-Math.PI, .2), v = rnd(120, 560);
                    S.spark(X, Y, Math.cos(a) * v, Math.sin(a) * v, 'gold', { life: rnd(.25, .7), fall: 760, r: rnd(.6, 1.7), len: .02 });
                }
                if (Math.random() < .3)
                    S.puff('fog', X, Y - 6, rnd(-14, 14), rnd(-90, -50), 5, rnd(14, 26), rnd(.4, .7), { a: .25 });
            }
            one('in', z >= IN[1], () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .5); kick(S, c.dice, { h: 4, turn: .04 }); });
            one('go', z >= RUN[0], () => { var _a, _b; return (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .3); });
            one('done', z >= RUN[1] + 60, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .9); kick(S, c.dice, { h: 24, turn: .12, dur: .46 }); for (let i = 26; i--;) {
                const X = x0 + W * Math.random();
                S.spark(X, y0 + yy(X - x0), rnd(-60, 60), rnd(-220, -60), 'gold', { life: rnd(.4, .8), fall: 500 });
            } });
            S.light(S.lo, fx, fy, R + 80 * k, .3 * hold(z, RUN[1], RUN[1] + 160, END - 500, END), '255, 206, 130');
            return undefined;
        });
    },
    'races3-honey'(c) {
        ready(HONEY);
        const { S } = c, one = once(), k = wideOf(S), POUR = [120, 1500], END = 2700, SQ = .6, TURNS = TAU * 2.4;
        carry(c, { trail: .15, hit: .2 });
        act(c, END, 280, ({ z, t, fx, fy: fy0, R }) => {
            const fy = fy0 - 5 * k, R0 = R + 15 * k, ST = 12 * k, W = 8.5 * k, th = TURNS * seg(z, POUR), spr = both(part(z, POUR[1] - 200, POUR[1] + 620)), off = part(z, END - 380, END), rad = R0 + ST * 3 + W * 3, tipR = R0 + ST * th / TAU, tx = fx - Math.cos(th) * tipR, ty = fy - Math.sin(th) * tipR * SQ, flow = part(z, 0, POUR[0]) * (1 - part(z, POUR[1], POUR[1] + 160));
            S.light(S.lo, fx, fy, rad * 1.25, .42 * hold(z, 500, POUR[1], END - 500, END), '255, 180, 60');
            if (th > .1)
                put(S.lo, HONEY, fx - rad, fy - rad * SQ, rad * 2, rad * 2 * SQ, 1.25, { C: [rad, rad * SQ], R0, ST, TH: th, W, SPR: spr * (1 - .1 * off), SQ, t: z / 1000, AL: 1 - off });
            if (flow > .01) {
                const g = S.hi, top = -20, y1 = ty, y0 = z > POUR[1] ? mix(top, y1, inn(part(z, POUR[1], POUR[1] + 160), 1.6)) : top, y2 = z < POUR[0] ? mix(top, y1, inn(part(z, 0, POUR[0]), 1.4)) : y1, G = g.createLinearGradient(tx - 7 * k, 0, tx + 7 * k, 0);
                G.addColorStop(0, '#a8560c');
                G.addColorStop(.3, '#ffd873');
                G.addColorStop(.55, '#e28a17');
                G.addColorStop(1, '#7c3a05');
                g.fillStyle = G;
                g.beginPath();
                const n = 18, X = (u) => tx + Math.sin(u * 9 - t / 70) * 2.4 * k * u, H = (u) => mix(6.4, 3.4, u) * k;
                for (let i = 0; i <= n; i++) {
                    const u = i / n;
                    g.lineTo(X(u) - H(u), mix(y0, y2, u));
                }
                for (let i = n; i >= 0; i--) {
                    const u = i / n;
                    g.lineTo(X(u) + H(u), mix(y0, y2, u));
                }
                g.fill();
            }
            one('touch', z >= POUR[0], () => { var _a, _b; return (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .2); });
            one('set', z >= POUR[1] + 200, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .35); kick(S, c.dice, { h: 14, turn: .08, dur: .44 }); });
            if (spr > .3 && off < .5 && Math.random() < .3) {
                const a = rnd(0, TAU);
                S.spark(fx + Math.cos(a) * rad * .8, fy + Math.sin(a) * rad * .8 * SQ, rnd(-10, 10), rnd(-50, -20), 'gold', { life: rnd(.6, 1), fall: -20, len: .003 });
            }
            return undefined;
        });
    },
};
const calm = (d) => d.die.state === 'rest' || d.die.state === undefined;
function beside(S, d, END, draw) { let on = -1, x = 0, y = 0; S.run((t, dt) => { if (on < 0) {
    if (!calm(d) && t < 1600)
        return undefined;
    on = t;
    x = d.x;
    y = d.y;
} const z = t - on; if (z > END)
    return false; draw({ t: z, dt, x, y, r: d.r }); return undefined; }); }
const VIOLET = { a: [.24, .14, .62], b: [.86, .80, 1], p: 5 };
function starPowder(S, d) {
    ready(NOVA, STAR, SCAR);
    const k = wideOf(S), m = room(S, d.x), one = once(), BURN = 760, HANG = 1080, SHUT = 1300, END = 2260, L = Math.min(210 * k, Math.max(60, m > 0 ? S.w - d.x - 14 : d.x - 14));
    const trail = (u) => [d.x + m * (d.r * .8 + (L - d.r * .8) * (1 - u)), d.y + (34 * Math.sin((1 - u) * 5.2) * (1 - u) + 18 * (1 - u)) * k], dots = Array.from({ length: 90 }, (_, i) => { const u = i / 90, [x, y] = trail(u); return [x + rnd(-4, 4) * k, y + rnd(-3, 3) * k, rnd(.8, 2.2), u]; });
    beside(S, d, END, ({ t, dt, x, y, r }) => {
        var _a, _b;
        const q = inn(part(t, 160, BURN), .85), g = S.lo, u = t - BURN;
        for (const [X, Y, R, v] of dots) {
            const born = part(t, v * 120, v * 120 + 60);
            if (v < q || born <= 0)
                continue;
            g.fillStyle = R > 1.7 ? '#e8e2ff' : '#8f86c8';
            g.globalAlpha = born;
            g.fillRect(X - R / 2, Y - R / 2, R, R);
        }
        g.globalAlpha = 1;
        if (t > 120 && u < 0) {
            const [X, Y] = trail(q), R = 34 * k;
            put(S.hi, STAR, X - R, Y - R, R * 2, R * 2, 1.3, { PW: 1, RG: 0, t: t / 1000 });
            S.light(S.lo, X, Y, 70 * k, .5, '190, 170, 255');
            for (let i = often(120, dt); i--;)
                S.spark(X, Y, m * rnd(20, 240), rnd(-190, 120), 'force', { life: rnd(.2, .5), fall: 260 });
            if (Math.random() < .4)
                S.puff('fog', X, Y, m * rnd(10, 40), rnd(-40, -14), 4, rnd(10, 20), .5, { a: .3 });
        }
        const RAD = (r + 78 * k) * (u < 0 ? 0 : t < HANG ? out(part(t, BURN, BURN + 190), 2.4) * (1 + .03 * Math.sin(t / 22)) : 1 - .93 * inn(part(t, HANG, SHUT), 2.2)), bright = t < SHUT ? 1 : 1 - part(t, SHUT, SHUT + 240);
        if (u >= 0 && bright > 0)
            put(S.hi, NOVA, x - RAD * 1.4, y - RAD * 1.4, RAD * 2.8, RAD * 2.8, 1, { C: [RAD * 1.4, RAD * 1.4], FR: RAD, PW: bright * (t < HANG ? .82 : 1), IN: part(t, HANG, SHUT), t: t / 1000 });
        if (t > SHUT)
            scar(S.lo, [{ k: 'dent', a: [x, y + r * .12], r: r * 1.45, d: 12 * out(part(t, SHUT, SHUT + 60), 2) * (1 - part(t, END - 460, END)) }]);
        S.light(S.lo, x, y, r + 100 * k, .4 * hold(t, BURN, BURN + 60, SHUT, END), '160, 140, 255');
        if (t > HANG && t < SHUT)
            for (let i = often(130, dt); i--;) {
                const a = rnd(0, TAU), R = rnd(70, 150) * k, s = S.spark(x + Math.cos(a) * R, y + Math.sin(a) * R, 0, 0, 'force', { life: .22, fall: 0, len: .05, drag: 1 });
                s.to = { x, y, k: 190 };
            }
        one('boom', u >= 0, () => { var _a, _b, _c, _d; S.hop(x, y, 1.6); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.1); (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 44, turn: m * .5, dur: .52 }); chips(S, x, y, -Math.PI / 2, 2.6, 20, 420, ['#efe9ff', '#7a62d8', ''], 4); });
        one('shut', t >= SHUT, () => { var _a, _b, _c, _d; S.hop(x, y, 2.2); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.7); (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 6, turn: 0 }); spray(S, x, y, 0, Math.PI, 40, 640, 'force'); dust(S, x, y + r * .7, 0, Math.PI, 14, 320, 30); });
        const skin = hold(t, BURN, BURN + 80, END - 500, END);
        (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.skin) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, skin > .02 && t < END - 40 ? { ...VIOLET, k: .7 * skin, g: .6 * skin } : null);
        one('end', t >= END - 40, () => { var _a, _b; return (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.skin) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, null); });
    });
}
function manyHands(S, d, opts) {
    ready(RIPPLE, SCAR);
    const N = clamp(Math.round(+(opts === null || opts === void 0 ? void 0 : opts.n) || 2), 1, 3), k = wideOf(S), one = once(), GO = [120, 620, 1060], END = 2360, RUN = 460;
    beside(S, d, END, ({ t, x, y, r }) => {
        const from = ([[Math.max(26, x - 132 * k), y + 34 * k], [Math.min(S.w - 26, x + 132 * k), y + 26 * k], [x + (x > S.w / 2 ? -40 : 40) * k, Math.max(30, y - 128 * k)]].slice(0, N)), off = 1 - part(t, END - 420, END);
        scar(S.lo, from.map((a, i) => ({ k: 'dent', a, r: 24 * k, d: (6 * part(t, GO[0] + i * 90, GO[0] + i * 90 + 40) + 4 * part(t, GO[1] + i * 60, GO[1] + i * 60 + 40) + 4 * part(t, GO[2], GO[2] + 40)) * off })));
        GO.forEach((T, b) => from.forEach(([X, Y], i) => { const T1 = T + (b === 0 ? i * 90 : b === 1 ? i * 60 : 0), u = t - T1, D = Math.hypot(x - X, y - Y); one(`${b}.${i}`, u >= 0, () => { var _a, _b, _c, _d; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .35 + .25 * b, X < x ? -1 : 1); dust(S, X, Y, 0, Math.PI, 5 + b * 3, 150 + 60 * b, 22); spray(S, X, Y, -Math.PI / 2, 1.2, 6 + 6 * b, 200 + 90 * b, 'gold'); if (b < 2)
            (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 3 + 4 * b, turn: .03, dur: .2 }); }); }));
        const far = Math.max(...from.map(([X, Y]) => Math.hypot(x - X, y - Y))), W = 21 * k, wave = new Float32Array(12), B = far * 1.7 + W * 3;
        let any = false;
        from.forEach(([X, Y], i) => { const b = t >= GO[2] ? 2 : t >= GO[1] + i * 60 ? 1 : 0, u = t - GO[b] - (b === 0 ? i * 90 : b === 1 ? i * 60 : 0); if (u <= 0)
            return; const D = Math.hypot(x - X, y - Y), h = (5 + 3.5 * b) * k * (1 - part(u, RUN, RUN * 1.6)); any || (any = h > .05); wave.set([X - x + B, Y - y + B, D * u / RUN, h], i * 4); });
        if (any)
            put(S.lo, RIPPLE, x - B, y - B, B * 2, B * 2, .8, { S: wave, W });
        const MEET = GO[2] + RUN;
        S.light(S.lo, x, y, r + 90 * k, .5 * hold(t, MEET - 60, MEET + 60, END - 600, END), '255, 206, 120');
        one('meet', t >= MEET, () => { var _a, _b, _c, _d; S.hop(x, y, 1 + .5 * N); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.2); (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 34 + 20 * N, turn: .3 * N, dur: .7 }); spray(S, x, y, 0, Math.PI, 16 + 12 * N, 460, 'gold'); });
        one('land', t >= MEET + 720, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6); dust(S, x, y + r * .8, 0, Math.PI, 8, 200, 24); });
    });
}
export const GIFTS = { 'astral-spark': starPowder, 'fortune-from-the-many': manyHands };
function coil(g, x, y, L, r, a) {
    if (a <= .02)
        return;
    const n = 6, P = L / n, w = r * .3;
    g.save();
    g.globalAlpha *= a;
    g.translate(x, y);
    g.lineCap = 'round';
    for (const front of [0, 1]) {
        const G = g.createLinearGradient(-r, 0, r, 0);
        for (const [q, c] of (front ? [[0, '#5c6272'], [.28, '#f4f7ff'], [.5, '#aab2c6'], [.8, '#6a7082'], [1, '#383c48']] : [[0, '#3a3e4a'], [.6, '#585e6e'], [1, '#30333e']]))
            G.addColorStop(q, c);
        for (let i = 0; i < n; i++)
            for (const [lw, c] of ([[w + 1.6, '#101117'], [w, G]])) {
                g.strokeStyle = c;
                g.lineWidth = lw;
                g.beginPath();
                for (let j = 0; j <= 14; j++) {
                    const u = (front ? 0 : Math.PI) + Math.PI * j / 14, X = Math.cos(u) * r, Y = -P * (i + u / TAU) + Math.sin(u) * r * .26;
                    if (j)
                        g.lineTo(X, Y);
                    else
                        g.moveTo(X, Y);
                }
                g.stroke();
            }
    }
    g.restore();
}
export const GROW = {
    'built-for-success'(S, dice, go) {
        ready(GEAR);
        const d = dice.find((x) => { var _a; return ((_a = x.die.shape) === null || _a === void 0 ? void 0 : _a.sides) === 20; }) || dice[0], X = d.x, Y = d.y, m = room(S, X), k = wideOf(S), T = 1120, one = once(), R1 = d.r + 26 * k, R2 = 30 * k, sx = X + m * (R1 + R2) * .81, sy = Y + R1 * .55;
        S.run((t, dt) => {
            var _a, _b;
            const come = out(part(t, 0, 300), 2.2), gone = inn(part(t, T + 420, T + 760), 1.6), a = come * (1 - gone);
            if (t > T + 780) {
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.skin) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, null);
                return false;
            }
            const turn = 1.5 * both(part(t, 300, T - 60)) + .16 * ring(t - T, 120, 40) * (t > T ? 1 : 0), press1 = part(t, 420, T - 70) * (t < T ? 1 : 0), L = t < T ? mix(58, 20, both(press1)) * k * come : (58 + 26 * ring(t - T, 150, 42)) * k, gx = X + m * (R1 + R2) * .885 * .92, gy = Y - (R1 + R2) * .885 * .39;
            const wheel = (x, y, r, n, A, CU) => { const z = r * (.6 + .4 * a); S.lo.save(); S.lo.globalAlpha = a; put(S.lo, GEAR, x - z, y - z, z * 2, z * 2, fine(), { N: n, TURN: A, CU }); S.lo.restore(); };
            wheel(X, Y, R1, 22, turn * m, 0);
            wheel(gx, gy, R2, 10, -turn * m * R1 / R2 + .2, 1);
            coil(S.lo, sx, sy + 24 * k, L, 13 * k, a);
            S.light(S.lo, X, Y, R1 + 40 * k, .3 * a, '255, 206, 130');
            if (t > 300 && t < T - 60) {
                one('t' + Math.floor(t / 130), true, () => { var _a, _b, _c, _d; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 6 + t / 90, turn: m * .13, dur: .13 }); (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.thud) === null || _d === void 0 ? void 0 : _d.call(_c, .16); });
                for (let i = often(26, dt); i--;)
                    S.spark(X + m * R1 * .86, Y - R1 * .4, m * rnd(-40, 160), rnd(-150, 20), 'steel', { life: rnd(.15, .35) });
            }
            one('in', t >= 260, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .5); dust(S, X, Y + R1 * .7, 0, Math.PI, 7, 180, 24); });
            one('fire', t >= T, () => { var _a, _b, _c, _d; S.hop(sx, sy, 1.4); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1); (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 30, turn: m * .3, dur: .4 }); spray(S, sx, sy - 40 * k, -Math.PI / 2 + m * .2, .8, 30, 520, 'steel'); go({ ...d, x: sx, y: sy - 40 * k }); });
            return undefined;
        });
        return (got) => { S.run((t) => { let fly = false; for (const n of got)
            if (n.die.state === 'fly') {
                fly = true;
                if (Math.random() < .5)
                    S.spark(n.x, n.y, rnd(-40, 40), rnd(-40, 40), 'steel', { life: .3 });
            } return fly || t < 200 ? undefined : false; }); };
    },
};
const BLOW = { fire: ['255, 120, 50', 'fire', 1], cold: ['160, 214, 255', 'cold', 2], elec: ['130, 190, 255', 'elec', 0], acid: ['190, 230, 70', 'acid', 3], poi: ['140, 200, 70', 'poi', 3], necro: ['160, 130, 200', 'necro', 0], rad: ['255, 226, 140', 'rad', 1], psy: ['240, 130, 210', 'psy', 0], force: ['170, 150, 255', 'force', 0] };
export const DEEDS = {
    'hadozee-dodge'(S, { dice, hurt }) {
        ready(SKIN, SCAR);
        let on = -1, m = 1, X = 0, Y = 0, R = 0;
        const one = once(), k = wideOf(S), HIT = 620, END = 2060, [rgb, ramp, K] = BLOW[hurt || ''] || ['232, 226, 214', 'steel', 0];
        S.run((t, dt) => {
            if (on < 0) {
                const b = bed(S, dice);
                if (b.ms > 60)
                    return t > 4000 ? false : undefined;
                on = S.now + laid(S) - 260;
            }
            if (S.now < on)
                return undefined;
            const s = S.now - on;
            if (s > END)
                return false;
            if (s < 120 || !R) {
                const h = heap(dice);
                X = h.X;
                Y = h.Y;
                R = h.R;
                m = room(S, X);
            }
            const SL = Math.min(104 * k, m > 0 ? S.w - X - R - 40 * k : X - R - 40 * k), OFF = HIT - 440, DUR = 1560, v = part(s, OFF, OFF + DUR), arc = 4 * v * (1 - v), LIFT = 26 * k, sp = out(part(s, OFF - 60, OFF + 220), 2) * (1 - inn(part(s, OFF + DUR - 160, OFF + DUR + 160), 1.5)), u = s - HIT;
            one('off', s >= OFF, () => { var _a, _b; for (const d of dice)
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: LIFT, dx: m * SL, turn: m * .4, dur: DUR / 1000 }); dust(S, X, Y + R * .7, m > 0 ? Math.PI : 0, .8, 8, 220, 24); });
            const cx = X + m * SL * arc, W = 62 * k * sp, H = R * 1.7 + 26 * k, tilt = m * .2 * Math.cos(v * Math.PI) * (v > 0 && v < 1 ? 1 : 0);
            if (sp > .02)
                for (const e of [-1, 1])
                    at(S.lo, cx, Y - LIFT * .3 * arc, tilt, 1, 1, () => put(S.lo, SKIN, e > 0 ? R * .3 : -R * .3 - W, -H * .5, W, H, fine(), { BI: .55 + .4 * arc, SD: e, t: s / 1000 + e, AL: 1 }));
            const f = inn(part(s, HIT - 300, HIT), 1.5), hx = mix(X - m * 170 * k, X, f), hy = mix(-60, Y, f);
            if (f > 0 && u < 0) {
                S.light(S.hi, hx, hy, 60 * k, .7, rgb);
                chunk(S.hi, hx, hy, 23 * k, K, [s / 210, s / 170, 0], 4, s);
                for (let i = often(60, dt); i--;)
                    S.spark(hx, hy, rnd(-70, 70), rnd(-140, 0), ramp, { life: .35, fall: 0 });
            }
            const back = 1 - part(s, END - 520, END - 60);
            if (u > 0)
                scar(S.lo, [{ k: 'dent', a: [X, Y], r: 40 * k, d: 13 * back }]);
            if (u > 0 && u < 240)
                S.light(S.hi, X, Y, 90 * k, .6 * (1 - u / 240), rgb);
            one('hit', u >= 0, () => { var _a, _b; S.hop(X, Y, 2.2); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.5, m); crack(S, X, Y, { n: 8, len: 84 * k, ms: 1100, w: 2 }); spray(S, X, Y, -Math.PI / 2, 1.5, 34, 520, ramp); chips(S, X, Y, -Math.PI / 2, 1.3, 20, 440, ['#cfc6d8', '#5a5066', ''], 6); dust(S, X, Y, 0, Math.PI, 14, 300, 32); });
            return undefined;
        });
    },
};
export function deed(S, o) { return o.dice.length && Object.hasOwn(DEEDS, o.e.of) ? DEEDS[o.e.of](S, o) : undefined; }
export const LESS = Object.keys(DEEDS);
export const BOOK = { 'healing-machine': ['races3-weld'], 'fey-gift-hospitality': ['races3-honey'] };
