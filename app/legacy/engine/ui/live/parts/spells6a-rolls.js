// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells6a-rolls.js
import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { put } from '../lens.js';
import { carry } from '../../roll-fx/forms.js';
import { crack, jag, volt } from '../../roll-fx/draw.js';
import { chips, dust, room, spray } from './maneuvers-rolls.js';
import { act, kick, often, wideOf } from './feats-rolls.js';
import { FERN, FLOW } from './feats-lens.js';
import { ready } from './redo2-rolls.js';
import { at, bake, hold, lay, once, ring, TAU } from './spells6a-kit.js';
import { BRIAR, CAGE, JET, PANE, STRATA, SUNRAY } from './spells6a-lens.js';
const ICE = ['#f1fbff', '#8fc2e4', '#ffffff'], ROCK = ['#d9d2c6', '#6d675f', ''], EARTH = ['#8a6a45', '#3d2a1a', ''], GLASS = ['#ffe6ff', '#a05cc4', '#ffffff'];
const wide = (S) => Math.min(1, Math.sqrt(230000 / Math.max(1, S.w * S.h)));
const hand = (S, x, y, m) => { const X = clamp(x - m * S.w * .42, -20, S.w + 20), Y = Math.min(S.h + 40, y + Math.max(180, S.h * .5)), A = Math.atan2(y - Y, x - X); return { X, Y, A, C: Math.cos(A), N: Math.sin(A), D: Math.hypot(x - X, y - Y) }; };
const casts = (S, T) => { T.fill(0); S.all.slice(0, 10).forEach((d, i) => { const r = d.r * .74; T.set([d.x - r, d.y - r, r * 2, r * 2], i * 4); }); return T; };
const jet = (c, o) => {
    const { S } = c, one = once(), k = wideOf(S), LEAD = 300;
    let h = null;
    let m = 0, x0 = 0, y0 = 0;
    ready(JET);
    carry(c, { trail: .2, hit: .3 });
    act(c, LEAD + o.ms, LEAD, ({ t, z, dt, fx, fy, R, r }) => {
        var _a;
        if (!h) {
            m = room(S, fx);
            h = hand(S, fx, fy, m);
            x0 = fx;
            y0 = fy;
        }
        const u = z - LEAD, L = Math.hypot(S.w, S.h) * 1.15, hd = Math.min(1.1, h.D / L * out(part(z, 0, LEAD), 1.2) + Math.max(0, u) / 330), tl = part(u, o.off, o.off + 420) * 1.25 - .15;
        if (tl < 1.09)
            put(S.lo, JET, 0, 0, S.w, S.h, wide(S), { A: [h.X, h.Y], E: [h.X + h.C * L, h.Y + h.N * L], HD: hd, TL: tl, W0: (o.W0 + R * .3) * k, CONE: o.CONE, K: o.K, t: t / 1000 });
        const q = { S, c, one, k, m, h, u, t, dt, x: x0, y: y0, R, r, L };
        one('hit', u >= 0, () => { var _a, _b; S.hop(x0, y0, 1.7); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.1, h.C * .6); kick(S, c.dice, { h: 9, dx: h.C * o.push, dy: h.N * o.push * .35, turn: h.C * .5, dur: .7 }); o.hit(q); });
        (_a = o.live) === null || _a === void 0 ? void 0 : _a.call(o, q);
        return undefined;
    });
};
export const FORMS = {
    'six-river': (c) => jet(c, { K: 0, W0: 34, CONE: 0, ms: 1750, off: 620, push: 56,
        hit: ({ S, x, y, h }) => { spray(S, x, y, h.A, .9, 46, 640, 'fire'); for (let i = 14; i--;) {
            const a = h.A + rnd(-1.2, 1.2), v = rnd(120, 420);
            S.puff('fire', x, y, Math.cos(a) * v, Math.sin(a) * v, 12, rnd(28, 50), rnd(.3, .6), { add: true, lo: true });
        } },
        live: ({ S, c, u, dt, h, x, y, R, k, L, one }) => {
            one('two', u >= 420, () => kick(S, c.dice, { h: 5, dx: h.C * 26, turn: h.C * .2, dur: .4 }));
            const lit = hold(u, -60, 120, 560, 980), ash = hold(u, 300, 760, 900, 1700);
            S.light(S.lo, x, y, R + 150 * k, .55 * lit, '255, 140, 50');
            if (u > 0 && u < 640)
                for (let i = often(60, dt); i--;) {
                    const q = rnd(0, L), s = rnd(-1, 1) * 40 * k;
                    S.spark(h.X + h.C * q - h.N * s, h.Y + h.N * q + h.C * s, h.C * rnd(200, 520), h.N * rnd(200, 520) - 60, 'fire', { life: rnd(.25, .6) });
                }
            if (ash > .02) {
                const g = S.lo;
                g.save();
                g.globalCompositeOperation = 'lighter';
                for (let i = 0; i < 34; i++) {
                    const q = (i + .5) / 34 * L, s = Math.sin(i * 5.7) * 34 * k, b = ash * (.55 + .45 * Math.sin(u / 130 + i * 2));
                    S.light(g, h.X + h.C * q - h.N * s, h.Y + h.N * q + h.C * s, (9 + 6 * Math.sin(i * 3.1)) * k, .75 * b, '255, 104, 28');
                }
                g.restore();
            }
            if (u > 620 && u < 1100)
                for (let i = often(26, dt); i--;) {
                    const q = rnd(0, L), s = rnd(-1, 1) * 36 * k;
                    S.puff('fog', h.X + h.C * q - h.N * s, h.Y + h.N * q + h.C * s, 0, -46, 6, rnd(18, 32), rnd(.5, .9), { a: .32, lo: true });
                }
        } }),
    'six-cold': (c) => jet(c, { K: 1, W0: 14, CONE: .27, ms: 2000, off: 760, push: 30,
        hit: ({ S, x, y, h }) => { chips(S, x, y, h.A, 1, 26, 560, ICE, 8); spray(S, x, y, h.A, 1.2, 34, 520, 'cold'); },
        live: ({ S, c, u, dt, h, x, y, R, k, L, one }) => {
            if (u > -200 && u < 760)
                for (let i = often(70, dt); i--;) {
                    const a = h.A + rnd(-.24, .24), v = rnd(620, 980), q = rnd(0, .3) * L;
                    S.shard(h.X + Math.cos(a) * q, h.Y + Math.sin(a) * q, Math.cos(a) * v, Math.sin(a) * v, rnd(2, 6.5) * k, ICE, { life: rnd(.35, .7), fall: 0, drag: .3 });
                }
            const g = out(part(u, 60, 760), 1.5), off = part(u, 1380, 2000), RR = Math.min(R * .75 + 78 * k, S.w * .48), Y = y - 44 * k;
            if (g > .02 && off < 1)
                put(S.lo, FERN, x - RR - 6, Y - RR - 6, RR * 2 + 12, RR * 2 + 12, 1, { C: [RR + 6, RR + 6], FR: RR * g, AL: .72 * (1 - off), S: 5 });
            one('crack', u >= 1380, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .3); kick(S, c.dice, { h: 5, turn: .06, dur: .2 }); for (let i = 30; i--;) {
                const a = rnd(0, TAU), d = rnd(.3, 1) * RR;
                S.shard(x + Math.cos(a) * d, Y + Math.sin(a) * d, Math.cos(a) * rnd(20, 150), Math.sin(a) * rnd(20, 150), rnd(1.4, 4.4) * k, ICE, { vz: rnd(90, 260), life: rnd(.5, .9) });
            } });
        } }),
    'six-gust': (c) => jet(c, { K: 2, W0: 78, CONE: .1, ms: 1900, off: 820, push: 118,
        hit: ({ S, x, y, h }) => { dust(S, x, y, h.A, .8, 26, 620, 40); chips(S, x, y, h.A, .8, 18, 560, ['#e8e2d2', '#8c8474', ''], 4); },
        live: ({ S, c, u, dt, h, k, L, one }) => {
            const go = u > -260 && u < 860;
            if (go)
                for (let i = often(80, dt); i--;) {
                    const q = rnd(-.05, .7) * L, s = rnd(-1, 1) * (80 + q * .12) * k, v = rnd(560, 1050), X = h.X + h.C * q - h.N * s, Y = h.Y + h.N * q + h.C * s;
                    if (q / L < (u + 300) / 700) {
                        if (Math.random() < .6)
                            S.puff('dust', X, Y, h.C * v, h.N * v, 7, rnd(22, 40), rnd(.3, .55), { a: .5, lo: Math.random() < .7, drag: .8 });
                        else
                            S.shard(X, Y, h.C * v, h.N * v, rnd(1.4, 3.6) * k, i % 2 ? ['#a9b872', '#4c5a2a', ''] : ['#cfc6b2', '#6d675f', ''], { life: rnd(.4, .8), fall: 0, drag: .4 });
                    }
                }
            [260, 520].forEach((T, i) => one('b' + i, u >= T, () => { var _a, _b; kick(S, c.dice, { h: 4, dx: h.C * (22 - 8 * i), turn: h.C * (.22 - .1 * i), dur: .3 }); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .25, h.C * .4); }));
        } }),
    'six-sun'(c) {
        const { S } = c, one = once(), k = wideOf(S), T = new Float32Array(40), LEAD = 360, SWEEP = 1300;
        let h = null;
        let m = 0;
        ready(SUNRAY);
        carry(c, { trail: .2, hit: .3 });
        act(c, LEAD + 1900, LEAD, ({ t, z, dt, fx, fy, R }) => {
            if (!h) {
                m = room(S, fx);
                h = hand(S, fx, fy, m);
            }
            const on = part(z, 40, LEAD), off = part(z, LEAD + SWEEP, LEAD + SWEEP + 480), spread = Math.min(.55, .2 + R / h.D * .7), A = h.A + m * mix(spread, -spread, both(part(z, 200, LEAD + SWEEP))), C = Math.cos(A), N = Math.sin(A), pw = both(on) * (1 - inn(off, 1.2)), L = Math.hypot(S.w, S.h) * 1.2;
            if (pw > .01)
                put(S.lo, SUNRAY, 0, 0, S.w, S.h, wide(S), { C: [h.X, h.Y], D: [C, N], WD: mix(6, 44 * k, out(on, 2)), LN: L * out(on, 1.5), PW: pw * .92, t: t / 1000, T: casts(S, T) });
            for (const d of S.all) {
                const x = d.x - h.X, y = d.y - h.Y, s = Math.abs(x * N - y * C), w = 44 * k * (1 + (x * C + y * N) * .0036), q = clamp(1.25 - s / w) * pw;
                if (q > .02)
                    S.light(S.hi, d.x - C * d.r * .9, d.y - N * d.r * .9, d.r * .62, .8 * q, '255, 240, 196');
                one(S.all.indexOf(d), z > LEAD && s < w * .6, () => { var _a, _b; kick(S, [d], { h: 8, dx: C * 10, turn: -m * .16, dur: .34 }); spray(S, d.x - C * d.r, d.y - N * d.r, A + Math.PI, 1, 12, 300, 'gold', { fall: 0 }); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .35); });
            }
            if (pw > .4)
                for (let i = often(30, dt); i--;) {
                    const q = rnd(.1, .8) * L, s = rnd(-1, 1) * 34 * k;
                    S.dot('s', h.X + C * q - N * s, h.Y + N * q + C * s, rnd(-14, 14), rnd(-30, -4), { ramp: [[.4, '#ffffff'], [1, '#ffd98a']], r: rnd(.8, 2) * k, life: rnd(.5, 1), fall: 0, lo: true });
                }
            return undefined;
        });
    },
    'six-mind'(c) {
        const { S } = c, one = once(), k = wideOf(S), T = [180, 340, 500, 680], LEAD = 40, BANG = [980, 1280, 1540], BURST = 1820;
        let pics = [];
        let B = null;
        carry(c, { trail: .2, hit: .3 });
        act(c, 2220, LEAD, ({ z }) => {
            if (!pics.length)
                pics = [2, 5, 7, 9].map((s, i) => bake('pane', PANE, i === 1 || i === 2 ? 60 : 180, 110, { S: s }));
            if (!B || z < 60) {
                let l = 1e9, t = 1e9, r = 0, b = 0;
                for (const d of c.dice) {
                    l = Math.min(l, d.x - d.r);
                    t = Math.min(t, d.y - d.r);
                    r = Math.max(r, d.x + d.r);
                    b = Math.max(b, d.y + d.r);
                }
                const M = 16 * k;
                B = [Math.max(6, l - M), Math.max(26, t - M), Math.min(S.w - 6, r + M), Math.min(S.h - 6, b + M)];
            }
            const [l, t, r, b] = B, W = r - l, H = b - t, dX = 13 * k, dY = 18 * k, X = (l + r) / 2, Y = (t + b) / 2, far = 220 * k, live = z < BURST;
            const walls = [{ a: [l + dX, t - dY], u: [W - 2 * dX, 0], d: [0, H], f: [0, -far] }, { a: [l, t], u: [dX, -dY], d: [0, H], f: [-far, 0] }, { a: [r, t], u: [-dX, -dY], d: [0, H], f: [far, 0] }, { a: [l, t], u: [W, 0], d: [0, H], f: [0, far] }];
            S.light(S.lo, X, Y, Math.max(W, H) * .8, .4 * hold(z, T[0], T[3], BURST, 2220), '190, 90, 230');
            if (live)
                walls.forEach((p, i) => {
                    const u = inn(part(z, T[i] - 240, T[i]), 1.7), pic = pics[i];
                    if (u <= 0 || !pic)
                        return;
                    const hit = BANG.reduce((s, x, j) => s + ([1, 2, 0][j] === i && z >= x ? Math.exp(-(z - x) / 170) : 0), 0), g = i === 3 ? S.hi : S.lo, strain = part(z, BANG[2], BURST);
                    g.save();
                    g.globalAlpha = Math.min(1, u * 2.4) * (i === 3 ? .2 + .3 * hit + .12 * strain : .78);
                    g.transform(p.u[0] / pic.width, p.u[1] / pic.width, p.d[0] / pic.height, p.d[1] / pic.height, p.a[0] + p.f[0] * (1 - u) + Math.sin(z / 9) * 1.6 * strain, p.a[1] + p.f[1] * (1 - u));
                    g.drawImage(pic, 0, 0);
                    if (hit > .04) {
                        g.globalCompositeOperation = 'lighter';
                        g.globalAlpha = .6 * hit;
                        g.drawImage(pic, 0, 0);
                    }
                    g.restore();
                });
            T.forEach((x, i) => one('w' + i, z >= x, () => { var _a, _b; const p = walls[i], px = p.a[0] + (p.u[0] + p.d[0]) / 2, py = p.a[1] + (p.u[1] + p.d[1]) / 2; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .5); spray(S, px, py, 0, Math.PI, 16, 300, 'psy', { fall: 0 }); if (i === 3) {
                S.hop(X, Y, 1.2);
                kick(S, c.dice, { h: 8, turn: .12, dur: .3 });
            } }));
            BANG.forEach((x, i) => { const s = i === 0 ? -1 : i === 1 ? 1 : 0, px = s < 0 ? l + 4 : s > 0 ? r - 4 : X, py = s ? Y : t; one('b' + i, z >= x - 130, () => kick(S, c.dice, { h: 7, dx: s * 12 * k, dy: s ? 0 : -8 * k, turn: s * .22, dur: .26 })); one('t' + i, z >= x, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .45, s * .5); spray(S, px, py, s < 0 ? 0 : s > 0 ? Math.PI : Math.PI / 2, 1, 14, 300, 'psy'); }); const u = z - x; if (u >= 0 && u < 150)
                for (let j = 3; j--;)
                    volt(S.hi, jag(px, py, px + rnd(-14, 14) + (s ? 0 : rnd(-60, 60) * k), py + (s ? rnd(-.45, .45) * H : rnd(-6, 6)), 8 * k, 5), 1.6, .9 - u / 200); });
            one('burst', z >= BURST, () => { var _a, _b; S.hop(X, Y, 1.6); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1); kick(S, c.dice, { h: 18, turn: -.2, dur: .42 }); for (const p of walls)
                for (let i = 14; i--;) {
                    const a = rnd(0, 1), q = rnd(0, 1), x = p.a[0] + p.u[0] * a + p.d[0] * q, y = p.a[1] + p.u[1] * a + p.d[1] * q, d = Math.atan2(y - Y, x - X), v = rnd(140, 460);
                    S.shard(x, y, Math.cos(d) * v, Math.sin(d) * v, rnd(3, 9) * k, GLASS, { vz: rnd(80, 320), life: rnd(.5, .9) });
                } spray(S, X, Y, 0, Math.PI, 40, 520, 'psy', { fall: 0 }); });
            return undefined;
        });
    },
    'six-thorns'(c) {
        const { S } = c, one = once(), k = wideOf(S), LEAD = 420, JAB = [LEAD + 380, LEAD + 720, LEAD + 1040];
        let x0 = -1, y0 = 0, H = 0, m = 1;
        ready(BRIAR);
        carry(c, { trail: .2, hit: .3 });
        act(c, LEAD + 1900, LEAD, ({ t, z, dt, fx, fy }) => {
            if (x0 < 0) {
                x0 = fx;
                y0 = fy;
                m = room(S, fx);
                H = Math.min(S.h * .5, 172 * k);
            }
            const gr = both(part(z, 0, LEAD + 420)), off = part(z, LEAD + 1420, LEAD + 1900), CX = m > 0 ? -30 : S.w + 30, FAR = S.w + 60;
            const Y = clamp(y0 - H * .84, -30, S.h - H);
            put(S.lo, BRIAR, 0, Y, S.w, H, wide(S), { GO: gr, t: t / 1000, S: 6, AL: 1 - off, CX });
            const hx = CX + m * FAR * gr;
            if (gr < 1)
                for (let i = often(60, dt); i--;) {
                    S.shard(hx, Y + rnd(.1, .9) * H, m * rnd(40, 220), rnd(-90, 40), rnd(1.6, 4) * k, i % 2 ? EARTH : ['#7f9a3e', '#39501c', ''], { vz: rnd(60, 220), life: rnd(.4, .8) });
                    S.puff('dust', hx, Y + rnd(.1, .9) * H, m * rnd(20, 120), rnd(-30, 10), 7, rnd(16, 30), rnd(.3, .5), { a: .6, lo: true });
                }
            for (const d of S.all) {
                const i = S.all.indexOf(d);
                one('d' + i, m > 0 ? hx > d.x : hx < d.x, () => { var _a, _b; kick(S, [d], { h: 20, dx: m * 12, turn: m * .3, dur: .42 }); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6, m * .4); chips(S, d.x, d.y, -Math.PI / 2, 1.3, 9, 300, ['#7f9a3e', '#39501c', ''], 4); });
            }
            JAB.forEach((x, j) => one('j' + j, z >= x, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .4); c.dice.forEach((d, i) => { const a = i * 2.4 + j * 1.9; kick(S, [d], { h: 6, dx: Math.cos(a) * 9, dy: Math.sin(a) * 5, turn: Math.cos(a) * .18, dur: .2 }); spray(S, d.x - Math.cos(a) * d.r, d.y - Math.sin(a) * d.r, a + Math.PI, .8, 8, 280, 'steel'); }); }));
            one('dry', off > 0, () => { for (let i = 40; i--;)
                S.shard(rnd(0, S.w), Y + rnd(.1, .9) * H, rnd(-50, 50), rnd(-40, 60), rnd(1.6, 4.4) * k, i % 2 ? ['#a9853e', '#3a2a17', ''] : ['#7f9a3e', '#39501c', ''], { vz: rnd(40, 200), life: rnd(.5, .9) }); });
            return undefined;
        });
    },
    'six-pillar'(c) {
        const { S } = c, one = once(), k = wideOf(S), LEAD = 300, DUR = 1300, TOP = DUR / 2;
        let H0 = 0;
        ready(STRATA);
        carry(c, { trail: .2, hit: .3 });
        let L = [];
        act(c, LEAD + 1800, LEAD, ({ z, fx, fy, dt }) => {
            const u = z - LEAD;
            if (u < 0 || !L.length) {
                L = c.dice.map((d, i) => ({ x: d.x, y: d.y, r: d.r, s: i * 2.3 + 2 })).sort((a, b) => a.y - b.y);
                H0 = clamp(fy - L[0].r * 1.3 - 4, 40, 150 * k);
            }
            if (u < 0) {
                for (const p of L)
                    if (Math.random() < 20 * dt) {
                        S.puff('dust', p.x + rnd(-1, 1) * p.r, p.y + p.r, rnd(-40, 40), rnd(-40, 0), 6, rnd(14, 24), rnd(.3, .5), { lo: true, a: .7 });
                        S.shard(p.x + rnd(-1, 1) * p.r, p.y + p.r * .8, rnd(-50, 50), rnd(-30, 10), rnd(1.4, 3.4) * k, ROCK, { vz: rnd(60, 180) });
                    }
            }
            one('up', u >= 0, () => { var _a, _b; S.hop(fx, fy, 2); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.4); for (const p of L) {
                crack(S, p.x, p.y + p.r * .8, { n: 6, len: 50 * k, ms: 1300, w: 1.8 });
                chips(S, p.x, p.y + p.r * .8, -Math.PI / 2, 1.3, 9, 380, ROCK, 6);
            } dust(S, fx, fy, 0, Math.PI, 20, 340, 34); });
            const q = clamp(u / DUR), h = u < 0 ? 0 : H0 * 4 * q * (1 - q);
            if (h > 3)
                for (const p of L) {
                    const W = p.r * 2.1, y = p.y + p.r * .9;
                    put(S.lo, STRATA, p.x - W / 2, y - h, W, h + 8, 1.3, { K: 1, S: p.s, H: h + 4 });
                }
            c.dice.forEach((d, i) => { one('lift' + i, u >= -20, () => kick(S, [d], { h: 7, dy: -H0, turn: (i % 2 ? .12 : -.12), dur: DUR / 1000 })); });
            one('top', u >= TOP - 30, () => { var _a, _b; S.hop(fx, 10, 1.6); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.2); });
            if (u > TOP && u < TOP + 420)
                for (let i = often(70, dt); i--;) {
                    const x = L[Math.floor(rnd(0, L.length))].x + rnd(-60, 60) * k;
                    S.shard(x, -6, rnd(-30, 30), rnd(260, 520), rnd(1.6, 5) * k, ROCK, { life: rnd(.5, .9), fall: 700 });
                    if (Math.random() < .4)
                        S.puff('dust', x, 4, rnd(-30, 30), rnd(60, 200), 8, rnd(20, 34), rnd(.4, .7), { a: .6 });
                }
            one('down', u >= DUR - 20, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .8); for (const p of L)
                dust(S, p.x, p.y + p.r * .8, 0, Math.PI, 6, 200, 26); });
            return undefined;
        });
    },
    'six-soul'(c) {
        const { S } = c, one = once(), k = wideOf(S), COME = 420, POUR = [620, 1500], DRUNK = 1540;
        let pics = [];
        let m = 0, X = 0, Y = 0, W = 0;
        ready(FLOW);
        carry(c, { trail: .2, hit: .2 });
        act(c, 2250, 260, ({ t, z, dt, fx, fy, R }) => {
            if (!m) {
                m = room(S, fx);
                W = 96 * k;
                pics = [0, 1].map((K) => bake('cage', CAGE, 110, 128, { K, TILT: .22 }));
                X = clamp(fx + m * (R + W * .75), W * .6, S.w - W * .6);
                Y = clamp(fy - R - W * .45, W * .7, S.h - W);
            }
            const H = W / .86, come = out(part(z, 0, COME), 2), go = inn(part(z, 1850, 2250), 1.6), pour = part(z, POUR[0], POUR[1]), sw = .1 * ring(z - COME, 300, 90) * (z > COME ? 1 : 0) + .05 * Math.sin(z / 210), cy = mix(-H, Y, come) - go * (Y + H), left = 1 - pour;
            const cage = (i) => { const g = S.hi; g.save(); g.translate(X, cy - H * .5); g.rotate(sw); g.translate(0, H * .5); lay(g, pics[i], W, H); g.restore(); };
            cage(0);
            const wx = X + Math.sin(z / 240) * 4 * k, wy = cy + 8 * k + Math.cos(z / 190) * 3 * k;
            if (left > .02) {
                S.light(S.hi, wx, wy, 40 * k * Math.sqrt(left), .75, '110, 240, 205');
                S.light(S.hi, wx, wy, 15 * k * Math.sqrt(left), 1, '240, 255, 250');
            }
            cage(1);
            const a = Math.atan2(fy - wy, fx - wx), D = Math.hypot(fx - wx, fy - wy), hd = both(part(z, POUR[0], POUR[0] + 420)) * 1.12, tl = inn(part(z, POUR[1] - 260, POUR[1] + 200), 1.4) * 1.2;
            if (hd > 0 && tl < 1.18)
                at(S.lo, fx, fy, a - Math.PI / 2 + Math.PI, 1, 1, () => put(S.lo, FLOW, -58 * k, 0, 116 * k, D, 1, { t: t / 1000, SX: [.26, .74, .5, 0], N: 3, HD: hd, TL: tl, BK: 1, CA: [.04, .3, .27], CB: [.6, 1, .86], GLO: [.2, .85, .66] }));
            if (z > POUR[0] + 200 && z < POUR[1])
                for (let i = often(40, dt); i--;) {
                    const q = rnd(0, .6), s = rnd(-22, 22) * k, p = S.dot('s', mix(wx, fx, q) - Math.sin(a) * s, mix(wy, fy, q) + Math.cos(a) * s, 0, 0, { ramp: [[.4, '#ffffff'], [1, '#7ff0cc']], r: rnd(1, 2.4) * k, life: rnd(.4, .7), fall: 0, drag: 2 });
                    p.to = { x: fx, y: fy, k: 46 };
                }
            one('in', z >= COME - 60, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .25); chips(S, X, Y - H * .4, 0, Math.PI, 8, 160, ['#e8eef6', '#8794a8', ''], 2.6); });
            [820, 1080, 1340].forEach((x, i) => one('g' + i, z >= x, () => kick(S, c.dice, { h: 5 + 2 * i, turn: i % 2 ? .05 : -.05, dur: .24 })));
            one('full', z >= DRUNK, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .4); kick(S, c.dice, { h: 22, turn: .12, dur: .42 }); spray(S, fx, fy, -Math.PI / 2, 1.7, 30, 300, 'heal', { fall: 50, life: .7 }); });
            S.light(S.lo, fx, fy, R + 90 * k, .55 * hold(z, 900, DRUNK, 1700, 2250), '110, 240, 200');
            return undefined;
        });
    },
};
export const BOOK = {
    'investiture-of-flame-line': ['six-river'], 'investiture-of-ice-cone': ['six-cold'], 'investiture-of-wind-gust': ['six-gust'], sunbeam: ['six-sun'], 'sunbeam-more': ['six-sun'],
    'mental-prison': ['six-mind'], 'wall-of-thorns': ['six-thorns'], 'bones-of-the-earth-pin': ['six-pillar'], 'soul-cage-life': ['six-soul', { m: 'heal' }],
};
