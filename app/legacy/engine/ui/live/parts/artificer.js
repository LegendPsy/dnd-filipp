// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/artificer.js
import { press } from '../kit.js';
import { round as edge } from '../holds/first.js';
import { often, timed, times } from './circle1-draw.js';
import { dust, go, hump, roomy, tone } from './spells3a-kit.js';
import { jolt } from './fighter-draw.js';
import { fan, hop01, over, thump } from './fighter-kit.js';
import { at, both, bottle, BRASS, cable, clamp, COPPER, CURRENT, curve, driver, FILINGS, gear, ink, inn, IRON, maul, mix, out, part, piece, plug, poly, rivet, rnd, round, RUSTY, sheen, TAU, tongs, trumpet, tube, wrench } from './artificer-draw.js';
import { buzz, click, inout, once, ratchet, rise, slow, stand, steam } from './artificer-kit.js';
import * as gifts from './artificer-gifts.js';
export const recording = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = roomy(w, 0, 140), dir = p.x >= me.x ? 1 : -1, H = 104 * k, y = stand(w, H), s = 34 * k, SAY = [700, 930, 1130], FOLD = 1380, END = 1720, do1 = once();
    const mx = me.x + dir * 18 * k, my = y - 66 * k, A = -.32, dist = Math.hypot(p.x - mx, p.y - my) || 1, X = (p.x - mx) / dist, Y = (p.y - my) / dist;
    return { ms: END, begin() { press(S, me.el, .5); if (p.el !== me.el)
            go(w, p, SAY[0], END, (t) => { let q = 0; for (const T of SAY)
                q += jolt(t, T + 90, 90, 30); return { x: X * 13 * q * k, y: Y * 9 * q * k, r: dir * q * 3.4 }; }, 60); go(w, me, SAY[0], FOLD, (t) => { let q = 0; for (const T of SAY)
            q += jolt(t, T, 60, 22); return { x: -dir * 3 * q, r: -dir * 1.2 * q }; }, 40); }, step(t) {
            const up = inout(t, 0, 190, FOLD + 140, END - 40), open = ratchet(t, 230, 560, 3) * (1 - ratchet(t, FOLD - 60, FOLD + 160, 2)), spin = t / 90;
            let blow = 0;
            for (const T of SAY)
                blow += t > T - 30 ? Math.exp(-Math.max(0, t - T) / 70) * part(t, T - 30, T) : 0;
            rise(g, w, me.x, y, H, up, () => {
                g.beginPath();
                g.roundRect(-34 * k, -20 * k, 68 * k, 22 * k, 4 * k);
                ink(g, round(g, -20 * k, 2 * k, ['#c08a5e', '#7d4a2d', '#4a2818']), 1.4, '#26140b');
                for (const x of [-28, 28])
                    rivet(g, x * k, -9 * k, 2.6 * k);
                at(g, 0, -29 * k, 0, 1, 1, () => { tube(g, -25 * k, 50 * k, 19 * k, ['#f2dcc0', '#b88a63', '#6e4a33', '#2c1a10'], 3); g.beginPath(); for (let i = 0; i < 9; i++) {
                    const z = -21 * k + ((i * 5.2 * k + t * .045 * k) % (43 * k)), h = (3 + 5 * Math.abs(Math.sin(i * 2.7 + t / 130))) * k;
                    g.moveTo(z, -h);
                    g.lineTo(z, h);
                } g.strokeStyle = 'rgba(84, 46, 24, .75)'; g.lineWidth = 1.3 * k; g.stroke(); for (const x of [-27, 23])
                    tube(g, x * k, 5 * k, 24 * k); });
                at(g, -dir * 37 * k, -14 * k, 0, 1, 1, () => { gear(g, 11 * k, 9, spin * dir); at(g, 0, 0, spin * dir, 1, 1, () => { tube(g, 0, 17 * k, 4 * k, IRON); rivet(g, 17 * k, 0, 3.6 * k, COPPER); }); });
                cable(g, [[0, -30 * k], [-dir * 4 * k, -48 * k], [dir * 2 * k, -58 * k]], 6 * k, BRASS);
                at(g, dir * 26 * k, -66 * k, dir * A, dir, 1, () => trumpet(g, s, open, blow));
            });
            for (const T of SAY) {
                const q = part(t, T, T + 300);
                if (q <= 0 || q >= 1)
                    continue;
                for (let j = 0; j < 3; j++) {
                    const z = out(clamp(q * 1.25 - j * .1), 1.5), r = 26 * k + z * Math.max(130 * k, dist * 1.15), wide = .62 - .2 * z, a = Math.atan2(Y, X), n = 54;
                    if (z <= 0)
                        continue;
                    g.beginPath();
                    for (let i = 0; i <= n; i++) {
                        const u = i / n * 2 - 1, b = a + u * wide, rr = r + Math.sin(i * .62 + t / 24) * 3.8 * k * (1 - u * u);
                        g.lineTo(mx + dir * 10 * k + Math.cos(b) * rr, my + Math.sin(b) * rr);
                    }
                    g.lineCap = 'round';
                    g.strokeStyle = `rgba(255, 236, 190, ${(.75 - j * .2) * (1 - q)})`;
                    g.lineWidth = (4.4 - j) * k * (1 - .5 * q);
                    g.stroke();
                }
            }
            for (let i = 0; i < 3; i++) {
                do1('o' + i, t >= 230 + i * 110, () => click(w, me.x + dir * 30 * k, my, 6, 2));
                do1('s' + i, t >= SAY[i], () => { for (let j = 7; j--;)
                    F.puff('dust', mx + dir * 20 * k, my + rnd(-14, 14) * k, X * rnd(90, 260), Y * rnd(90, 260) + rnd(-30, 30), 4 * k, rnd(9, 18) * k, rnd(.25, .5), { a: .6 }); thump(w, me, 4, p); });
            }
            do1('in', t >= END - 60, () => { press(S, me.el, .7); thump(w, me, 5); });
        } };
});
export const perfume = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = roomy(w, 0, 140), dir = p.x >= me.x ? 1 : -1, H = 84 * k, y = stand(w, H), AT = [270, 480, 690], BREATH = 900, HOLD = 1170, SNEEZE = 1300, DOWN = 1000, END = 1780, do1 = once(), nx = me.x + dir * 27 * k, ny = y - 63 * k;
    const sq = (t) => Math.max(...AT.map((T) => hump(t, T - 60, T + 110)));
    return { ms: END, begin() { press(S, me.el, .4); if (p.el !== me.el)
            go(w, p, BREATH - 20, END, (t) => { const b = both(over(t, [BREATH, HOLD])), h = t > HOLD && t < SNEEZE ? Math.sin(t / 11) * 1.5 : 0, j = jolt(t, SNEEZE, 120, 42), f = 1 - part(t, SNEEZE - 12, SNEEZE + 20); return { x: dir * 19 * j * k + h, y: -6 * b * f + 4 * j, r: dir * (-3 * b * f + 8 * j), sx: 1 + .07 * b * f - .08 * j, sy: 1 + .13 * b * f - .1 * j }; }, 60); }, step(t) {
            const up = inout(t, 0, 180, DOWN, DOWN + 200), q = sq(t);
            rise(g, w, me.x, y, H, up, () => at(g, 0, 0, 0, dir, 1, () => {
                cable(g, curve([2 * k, -52 * k], [-16 * k, -66 * k], [-36 * k, -62 * k], [-40 * k, -34 * k], 12), 5 * k, ['#e9c3b6', '#a5574a', '#6b2d28', '#32110f']);
                at(g, -40 * k, -20 * k, 0, 1 - .3 * q, 1 + .1 * q, () => { g.beginPath(); g.ellipse(0, 0, 13 * k, 17 * k, 0, 0, TAU); ink(g, sheen(g, 14 * k, ['#ffc6b4', '#bd5a4a', '#6e2a26']), 1.4, '#32110f'); });
                at(g, -58 * k, 1 * k, -Math.PI / 2 + .3 - .36 * (1 - q), 1, 1, () => { tube(g, 0, 32 * k, 6 * k, BRASS, 3); at(g, 27 * k, 5 * k, 0, 1, 1, () => { g.beginPath(); g.roundRect(-8 * k, -3 * k, 17 * k, 6 * k, 3 * k); ink(g, IRON[1], 1.1, IRON[3]); }); });
                at(g, -58 * k, -3 * k, 0, 1, 1, () => gear(g, 9 * k, 8, -q * 1.2));
                poly(g, [[-15 * k, 0], [-20 * k, -16 * k], [-14 * k, -34 * k], [-6 * k, -40 * k], [10 * k, -40 * k], [18 * k, -34 * k], [24 * k, -16 * k], [19 * k, 0]], true);
                ink(g, 'rgba(255, 224, 226, .3)', 0);
                g.save();
                g.clip();
                g.fillStyle = '#d9688a';
                g.beginPath();
                g.moveTo(-30 * k, 2 * k);
                for (let i = 0; i <= 10; i++)
                    g.lineTo((-30 + i * 6) * k, (-22 + Math.sin(i + t / 70) * (.8 + 2.4 * q)) * k);
                g.lineTo(30 * k, 2 * k);
                g.fill();
                g.fillStyle = 'rgba(255, 255, 255, .32)';
                poly(g, [[-6 * k, -40 * k], [-3 * k, 0], [-14 * k, 0], [-19 * k, -16 * k]], true);
                g.fill();
                g.restore();
                poly(g, [[-15 * k, 0], [-20 * k, -16 * k], [-14 * k, -34 * k], [-6 * k, -40 * k], [10 * k, -40 * k], [18 * k, -34 * k], [24 * k, -16 * k], [19 * k, 0]], true);
                g.strokeStyle = '#2b1a26';
                g.lineWidth = 3 * k;
                g.stroke();
                g.strokeStyle = '#ffe9ee';
                g.lineWidth = 1.5 * k;
                g.stroke();
                at(g, 2 * k, -45 * k, -Math.PI / 2, 1, 1, () => { tube(g, -6 * k, 9 * k, 19 * k); tube(g, 2 * k, 14 * k, 10 * k); });
                at(g, 4 * k, -62 * k, 0, 1, 1, () => { tube(g, -6 * k, 26 * k, 8 * k); tube(g, 18 * k, 6 * k, 12 * k); });
            }));
            AT.forEach((T, i) => do1(i, t >= T, () => { click(w, me.x - dir * 50 * k, y - 20 * k, 4, 1.5); const X = p.x - nx, Y = p.y - ny; for (let j = 16; j--;)
                F.puff(j % 3 ? 'heal' : 'psy', nx, ny + rnd(-3, 3), X * rnd(.5, 1.5) + rnd(-30, 30), Y * rnd(.5, 1.5) + rnd(-50, 30), 5 * k, rnd(15, 32) * k, rnd(.6, 1.15), { a: .42, drag: 1.4 }); for (let j = 8; j--;)
                F.dot('s', nx, ny, X * rnd(1, 2.4), Y * rnd(1, 2.4) + rnd(-90, 90), { ramp: [[.5, '#ffe6ee'], [1, '#e98aa8']], r: rnd(.6, 1.2), life: rnd(.2, .4), len: .02 }); }));
            if (t > 640 && t < HOLD && often(.55)) {
                const a = rnd(0, TAU), d = F.puff(rnd(0, 1) < .7 ? 'heal' : 'psy', p.x + Math.cos(a) * p.w * .6, p.y + Math.sin(a) * p.h * .9, 0, -8, 7 * k, rnd(14, 24) * k, rnd(.4, .7), { a: .34 });
                if (t > BREATH)
                    d.to = { x: p.x, y: p.y, k: 26 };
            }
            do1('hap', t >= SNEEZE, () => { for (let j = 26; j--;) {
                const a = (dir > 0 ? Math.PI : 0) + rnd(-.75, .75), v = rnd(90, 420);
                F.puff(j % 4 ? 'fog' : 'heal', p.x - dir * p.w * .45, p.y + rnd(-8, 8), Math.cos(a) * v, Math.sin(a) * v * .8, 5 * k, rnd(12, 28) * k, rnd(.3, .65), { a: .6 });
            } thump(w, p, 11, me); });
        } };
});
export function etching(g, W, H, c, lw) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.lineCap = g.lineJoin = 'round';
    g.beginPath();
    const hill = (x) => .3 - .42 * Math.exp(-((x - .3) ** 2) * 9) + .1 * Math.sin(x * 4);
    for (let i = 0; i <= 40; i++) {
        const x = -1 + i / 20;
        g[i ? 'lineTo' : 'moveTo'](x * W, hill(x) * H);
    }
    for (let i = 0; i < 26; i++) {
        const x = -.94 + i * .072, y = hill(x), l = .16 + .34 * Math.abs(Math.sin(i * 1.7));
        g.moveTo(x * W, (y + .1) * H);
        g.lineTo((x - .05) * W, Math.min(.86, y + .1 + l) * H);
    }
    for (const [x0, y0, x1, y1] of [[.22, -.12, .22, -.66], [.38, -.12, .38, -.66], [.19, -.66, .41, -.66], [.19, -.66, .3, -.95], [.41, -.66, .3, -.95], [.3, -.95, .3, -.82], [.27, -.3, .27, -.46], [.33, -.46, .27, -.46], [.33, -.3, .33, -.46], [.35, -.62, .35, -.16], [.365, -.6, .365, -.16]]) {
        g.moveTo(x0 * W, y0 * H);
        g.lineTo(x1 * W, y1 * H);
    }
    const r = H * .22, sx = -.52 * W, sy = -.42 * H;
    g.moveTo(sx + r, sy);
    g.arc(sx, sy, r, 0, TAU);
    for (let i = 0; i < 12; i++) {
        const a = i / 12 * TAU, q = i % 2 ? 1.5 : 1.8;
        g.moveTo(sx + Math.cos(a) * r * 1.25, sy + Math.sin(a) * r * 1.25);
        g.lineTo(sx + Math.cos(a) * r * q, sy + Math.sin(a) * r * q);
    }
    g.stroke();
}
export const imprint = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, W = me.w * .5 + 3, H = me.h * .5 + 3, DROP = [30, 300], LOCK = 390, TURN = [470, 960], FREE = 1040, GO = [1070, 1360], END = 1840, side = me.x > v.x ? 1 : -1, do1 = once();
    const squash = (t) => ratchet(t, TURN[0], TURN[1], 3) * (1 - out(part(t, FREE, FREE + 120), 2));
    return { ms: END - 60, begin() { go(w, me, DROP[1], GO[1] + 160, (t) => { const h = jolt(t, DROP[1], 60, 24), q = squash(t), f = jolt(t, FREE + 60, 110, 34); return { sx: 1 + .02 * q - .03 * h + .04 * f, sy: 1 - .11 * q - .07 * h + .07 * f }; }, 60); }, step(t) {
            if (t > FREE) {
                const dry = part(t, 1330, END - 60), wet = 1 - part(t, 1240, 1620);
                g.save();
                g.beginPath();
                g.roundRect(me.l + 2, me.t + 2, me.w - 4, me.h - 4, 8);
                g.clip();
                g.globalAlpha = 1 - dry;
                g.fillStyle = 'rgba(236, 222, 190, .94)';
                g.fillRect(me.l, me.t, me.w, me.h);
                at(g, me.x, me.y, 0, 1, 1, () => { g.translate(1.2, 1.4); etching(g, W * .92, H * .86, 'rgba(60, 40, 30, .28)', 2.4 * k); g.translate(-1.2, -1.4); etching(g, W * .92, H * .86, '#2a1d1c', 1.5 * k); });
                if (wet > 0) {
                    const x = mix(me.l - 40, me.l + me.w + 40, part(t, GO[0] + 120, 1620)), l = g.createLinearGradient(x - 44, 0, x + 44, 0);
                    l.addColorStop(0, 'rgba(255, 255, 255, 0)');
                    l.addColorStop(.5, `rgba(255, 255, 255, ${.5 * wet})`);
                    l.addColorStop(1, 'rgba(255, 255, 255, 0)');
                    g.fillStyle = l;
                    g.fillRect(me.l, me.t, me.w, me.h);
                }
                g.restore();
            }
            const down = inn(over(t, DROP), 2.2), fly = inn(over(t, GO), 1.9), q = squash(t);
            if (fly < 1 && t > DROP[0]) {
                const far = side > 0 ? v.l + v.w - me.x + W * 2 : me.x - v.l + W * 2, x = me.x + side * far * fly, y = mix(me.y - 70 * k, me.y, down) - 60 * k * hump(t, GO[0], GO[1]), z = mix(1.75, 1, down) * (1 + .22 * out(part(t, GO[0], GO[0] + 130), 2)) * (1 - .025 * q);
                at(g, x, y, side * (.5 * fly - .16 * (1 - down)), z, z * (1 - .04 * q), () => {
                    g.save();
                    g.translate(3, 5);
                    g.fillStyle = `rgba(12, 9, 18, ${.34 * Math.min(1, down * 2)})`;
                    g.beginPath();
                    g.roundRect(-W, -H, W * 2, H * 2, 8);
                    g.fill();
                    g.restore();
                    g.beginPath();
                    g.roundRect(-W, -H, W * 2, H * 2, 8);
                    ink(g, sheen(g, W, IRON), 1.6, IRON[3]);
                    g.beginPath();
                    g.roundRect(-W + 5 * k, -H + 5 * k, W * 2 - 10 * k, H * 2 - 10 * k, 5);
                    g.strokeStyle = BRASS[3];
                    g.lineWidth = 4.4 * k;
                    g.stroke();
                    g.strokeStyle = BRASS[1];
                    g.lineWidth = 2.6 * k;
                    g.stroke();
                    for (const a of [-1, 1])
                        for (const b of [-1, 1])
                            rivet(g, a * (W - 11 * k), b * (H - 11 * k), 3 * k);
                    const a = ratchet(t, TURN[0], TURN[1], 3) * Math.PI * 1.5;
                    gear(g, Math.min(H * .74, 22 * k), 12, a);
                    at(g, 0, 0, a, 1, 1, () => { const L = Math.min(W * .7, 48 * k); tube(g, -L, L * 2, 6.4 * k, IRON, 3); for (const s of [-1, 1]) {
                        g.beginPath();
                        g.arc(s * L, 0, 6 * k, 0, TAU);
                        ink(g, sheen(g, 6 * k, ['#ffb7a0', '#c9483a', '#7a211d']), 1.2, '#30100e');
                    } rivet(g, 0, 0, 5 * k); });
                    const shut = out(part(t, LOCK - 50, LOCK), 3) * (1 - out(part(t, FREE - 40, FREE), 3));
                    for (const s of [-1, 1])
                        at(g, s * (W + 1 * k), 0, 0, s, 1, () => { at(g, 0, -H * .5, mix(-1.5, 0, shut), 1, 1, () => { g.beginPath(); g.roundRect(-4 * k, 0, 9 * k, H, 3 * k); ink(g, round(g, 0, H, BRASS), 1.2, BRASS[3]); g.beginPath(); g.arc(1 * k, H * .72, 3 * k, 0, TAU); g.fillStyle = BRASS[3]; g.fill(); }); rivet(g, 0, -H * .5, 3 * k, IRON); });
                });
            }
            do1('hit', t >= DROP[1], () => { thump(w, me, 11); for (let i = 18; i--;) {
                const [x, y, nx, ny] = edge(me, rnd(0, 1), 1);
                F.puff('dust', x, y, nx * rnd(60, 190), ny * rnd(60, 190), 4 * k, rnd(9, 17) * k, rnd(.24, .44), { a: .7 });
            } });
            do1('lock', t >= LOCK, () => { for (const s of [-1, 1])
                click(w, me.x + s * W, me.y, 8, 0); });
            for (let i = 0; i < 3; i++)
                do1(i, t >= TURN[0] + i * (TURN[1] - TURN[0]) / 3 + 50, () => { click(w, me.x, me.y, 7, 3 + i * 2); if (i === 2)
                    for (let j = 12; j--;) {
                        const [x, y, nx, ny] = edge(me, rnd(0, 1), 0);
                        F.dot('d', x, y, nx * rnd(20, 90), ny * rnd(20, 90), { c: ['#4a3430', '#1d1213'], r: rnd(1, 2.4), life: rnd(.4, .8), fall: 160 });
                    } });
            do1('free', t >= FREE, () => { for (const s of [-1, 1])
                click(w, me.x + s * W, me.y, 7, 0); steam(w, me.x, me.y, -Math.PI / 2, 8, 100, 20); });
        } };
});
const TOOLS = ([[driver, 44, 6.4], [tongs, 46, 5.6], [maul, 46, 7.2], [wrench, 50, 8]]);
export const rightTool = timed((w) => {
    const { S, F, hi: g, me, k } = w, H = 74 * k, y = stand(w, H + 44 * k), OPEN = [220, 560], TRY1 = [640, 960], TRY2 = [980, 1280], SHUT = [1300, 1520], SINK = [1540, 1760], END = 1880, B = Math.min(34 * k, me.w * .24), do1 = once(), up = (t) => inout(t, 20, 200, SHUT[1], SHUT[1] + 180);
    const X = me.x, topY = y - 92 * k;
    return { ms: END, begin() { go(w, me, 0, END, (t) => ({ x: Math.sin(part(t, 760, 940) * Math.PI * 4) * 6 * k * (1 - part(t, 760, 940)), y: 5 * hump(t, 1130, 1260) + 6 * hump(t, SINK[1] - 30, END) - 2 * hop01(t, [0, 160]), r: Math.sin(part(t, 760, 940) * Math.PI * 4) * -2 })); }, step(t) {
            const o = ratchet(t, OPEN[0], OPEN[1], 4) * (1 - ratchet(t, SHUT[0], SHUT[1], 4));
            const fly = (i) => (i === 2 ? both(part(t, TRY1[0], TRY1[0] + 110)) * (1 - both(part(t, TRY1[1] - 70, TRY1[1]))) : i === 3 ? both(part(t, TRY2[0], TRY2[0] + 110)) : 0);
            rise(g, w, X, y, H, up(t), () => {
                const tray = (s, j) => [s * (B * .5 + o * (j + .75) * B * .92), (-17 - 9 * j) * k - o * (j + 1) * 12 * k];
                for (const j of [1, 0])
                    for (const s of [-1, 1]) {
                        const [x, yy] = tray(s, j), i = (s > 0 ? 2 : 0) + j, pop = out(part(t, OPEN[0] + 80 + i * 70, OPEN[0] + 210 + i * 70), 2.6) * (1 - part(t, SHUT[0], SHUT[0] + 120)), T = TOOLS[i];
                        for (const q of [-.3, .3]) {
                            g.beginPath();
                            g.moveTo(s * B * (.5 + q), -10 * k);
                            g.lineTo(x + q * B * .8, yy);
                            g.strokeStyle = IRON[3];
                            g.lineWidth = 4.4 * k;
                            g.lineCap = 'round';
                            g.stroke();
                            g.strokeStyle = IRON[1];
                            g.lineWidth = 2.4 * k;
                            g.stroke();
                        }
                        if (fly(i) <= 0 && !(i === 3 && t > TRY2[0])) {
                            g.save();
                            g.beginPath();
                            g.rect(-400, -400, 800, 400 + yy + 4 * k);
                            g.clip();
                            at(g, x, yy + (1 - pop) * 40 * k + 5 * k, -Math.PI / 2 + s * .12 + buzz(t, OPEN[0] + 200 + i * 70, 70) * .1, 1, 1, () => T[0](g, T[1] * k * .8, T[2] * k, .1));
                            g.restore();
                        }
                        g.beginPath();
                        g.roundRect(x - B * .56, yy - 2 * k, B * 1.12, 12 * k, 2 * k);
                        ink(g, round(g, yy - 2 * k, yy + 10 * k, ['#ff9c84', '#b83c33', '#6b1c1c']), 1.4, '#2c0d0d');
                        g.beginPath();
                        g.roundRect(x - B * .56, yy - 3 * k, B * 1.12, 3 * k, 1);
                        ink(g, BRASS[1], .8, BRASS[3]);
                    }
                g.beginPath();
                g.roundRect(-B * 1.12, -20 * k, B * 2.24, 22 * k, 3 * k);
                ink(g, round(g, -20 * k, 2 * k, ['#ff9c84', '#b83c33', '#6b1c1c']), 1.6, '#2c0d0d');
                for (const x of [-.7, .7]) {
                    g.beginPath();
                    g.roundRect(B * x - 5 * k, -16 * k, 10 * k, 13 * k, 2 * k);
                    ink(g, sheen(g, 8 * k, BRASS), 1.1, BRASS[3]);
                    rivet(g, B * x, -9 * k, 2 * k, IRON);
                }
                tube(g, -B * 1.1, B * .3, 4 * k, IRON);
                tube(g, B * .8, B * .3, 4 * k, IRON);
                if (o < .3)
                    at(g, 0, -34 * k, 0, 1, 1 - o * 3, () => { g.beginPath(); g.moveTo(-B * .6, 9 * k); g.quadraticCurveTo(-B * .5, -4 * k, 0, -5 * k); g.quadraticCurveTo(B * .5, -4 * k, B * .6, 9 * k); g.strokeStyle = IRON[3]; g.lineWidth = 6 * k; g.stroke(); g.strokeStyle = IRON[1]; g.lineWidth = 3.4 * k; g.stroke(); });
            });
            const from = (i) => { const j = i - 2; return ([X + (B * .5 + (j + .75) * B * .92), y - (17 + 9 * j) * k - (j + 1) * 12 * k]); };
            if (fly(2) > 0) {
                const [x, yy] = from(2), q = fly(2);
                at(g, mix(x, X, q), mix(yy, topY, q) + 10 * k, -Math.PI / 2 + .12 * (1 - q) + Math.sin(t / 45) * .12 * q * part(t, 760, 800), 1, 1, () => maul(g, 46 * k, 7.2 * k));
            }
            if (t > TRY2[0] && t < SINK[1] + 20) {
                const [x, yy] = from(3), q = fly(3), s = over(t, SINK), a = -Math.PI / 2 + TAU * both(part(t, TRY2[0] + 90, 1240)) + Math.PI * both(part(t, 1330, 1480)), Y = mix(mix(yy, topY + 24 * k, q), me.y + 22 * k, inn(s, 2));
                g.save();
                if (s > 0) {
                    g.beginPath();
                    g.rect(0, 0, S.w, me.y + me.h * .1);
                    g.clip();
                }
                at(g, mix(x, X, q), Y - 18 * k * Math.cos(a + Math.PI / 2) * 0, a, 1, 1, () => { g.translate(-26 * k, 0); wrench(g, 52 * k, 8.4 * k); });
                g.restore();
                if (q >= 1 && s <= 0)
                    F.light(g, X, Y, 46 * k, .3, '255, 226, 160');
            }
            for (let i = 0; i < 4; i++) {
                do1('o' + i, t >= OPEN[0] + i * 85 + 30, () => click(w, X + (i % 2 ? 1 : -1) * B * (1 + i * .3), y - 26 * k, 5, 2));
                do1('c' + i, t >= SHUT[0] + i * 55 + 30, () => click(w, X + (i % 2 ? 1 : -1) * B, y - 24 * k, 4, 1.5));
            }
            do1('in', t >= SINK[1], () => { thump(w, me, 9); fan(w, X, me.y, -Math.PI / 2, 1.5, 20, 320); });
        } };
});
export const borrowedGear = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = roomy(w, 0, 150), R = Math.min(30 * k, me.h * .56), STOP = 240, TEAR = 470, FLY = [540, 840], CLICKS = [880, 960, 1040], BEAT = [1160, 1430], CLOSE = [1640, 1860], END = 1960, do1 = once(), slot = ([me.x + R * .38, me.y + R * .1]);
    const alive = (t) => part(t, CLICKS[2], CLICKS[2] + 100), turn = (t) => (t < STOP ? t / 210 * (1 - .5 * part(t, 0, STOP)) : STOP / 420) + CLICKS.reduce((s, T) => s + out(part(t, T - 40, T), 3), 0) * .4 + Math.max(0, t - CLICKS[2]) / 230;
    return { ms: END - 40, begin() {
            tone(w, me, 0, CLICKS[2] + 160, 'grayscale(1) brightness(.62)', .18, .86);
            go(w, me, 0, END, (t) => { const sag = out(part(t, 60, STOP), 2) * (1 - both(part(t, CLICKS[2], BEAT[0] + 60))), b = BEAT.reduce((s, T) => s + jolt(t, T, 90, 40) + .6 * jolt(t, T + 110, 80, 40), 0), h = jolt(t, FLY[1], 60, 24); return { y: 6 * sag + 3 * h, r: -2.4 * sag, sx: 1 + .06 * b, sy: 1 - .09 * sag + .09 * b - .05 * h }; }, 90);
            if (p.el !== me.el)
                go(w, p, 330, TEAR + 320, (t) => { const q = part(t, 330, TEAR), j = jolt(t, TEAR, 110, 32); return { x: Math.sin(t / 8) * 2.4 * q * (t < TEAR ? 1 : 0), y: 7 * j, r: 3 * j + Math.sin(t / 9) * q * (t < TEAR ? 1.4 : 0), sy: 1 - .06 * j }; }, 40);
        }, step(t) {
            const o = both(part(t, 40, STOP)) * (1 - inn(over(t, CLOSE), 1.6)), a = turn(t), live = alive(t);
            if (o > .02) {
                const r = R * o;
                g.save();
                g.beginPath();
                g.arc(me.x, me.y, r, 0, TAU);
                g.fillStyle = '#120e18';
                g.fill();
                g.clip();
                F.light(g, me.x, me.y, R * 1.3, .5 * live, '255, 190, 100');
                at(g, me.x - R * .42, me.y - R * .22, 0, 1, 1, () => gear(g, R * .54, 12, a));
                at(g, me.x - R * .16, me.y + R * .62, 0, 1, 1, () => gear(g, R * .4, 10, -a * 1.3, COPPER, 4));
                at(g, me.x + R * .3, me.y - R * .68, 0, 1, 1, () => gear(g, R * .34, 9, -a * 1.5, IRON, 4));
                rivet(g, slot[0], slot[1], R * .1, IRON);
                if (t >= FLY[1])
                    at(g, slot[0], slot[1], 0, 1, 1, () => { gear(g, R * .46, 10, -a + .3, ['#e8fbff', '#74c6e8', '#28648c', '#0d2438']); g.beginPath(); for (let i = 0; i < 6; i++)
                        g.lineTo(Math.cos(i * TAU / 6 - a) * R * .15, Math.sin(i * TAU / 6 - a) * R * .15); g.closePath(); ink(g, '#eafcff', 1, '#0d2438'); });
                g.restore();
                g.beginPath();
                g.arc(me.x, me.y, r, 0, TAU);
                g.strokeStyle = BRASS[3];
                g.lineWidth = 6 * k * o;
                g.stroke();
                g.strokeStyle = BRASS[1];
                g.lineWidth = 3.6 * k * o;
                g.stroke();
                for (let i = 0; i < 8; i++)
                    rivet(g, me.x + Math.cos(i * TAU / 8) * r, me.y + Math.sin(i * TAU / 8) * r, 2.1 * k * o);
            }
            if (t > 330 && t < FLY[1]) {
                const q = over(t, FLY), e = q < 1 ? both(q) : 1, wait = part(t, 330, TEAR), x = mix(p.x, slot[0], e), yy = mix(p.y - 12 * k * out(part(t, TEAR, FLY[0]), 2), slot[1], e) - Math.sin(q * Math.PI) * 54 * k, z = R * mix(.72, .46, e) * Math.min(1, wait * 1.6);
                F.light(g, x, yy, R * 1.6, .55 * wait, CURRENT);
                at(g, x + (t < TEAR ? Math.sin(t / 7) * 2 : 0), yy, 0, 1, 1, () => { gear(g, z, 10, t / 60, ['#e8fbff', '#74c6e8', '#28648c', '#0d2438']); g.beginPath(); for (let i = 0; i < 6; i++)
                    g.lineTo(Math.cos(i * TAU / 6 + t / 60) * z * .34, Math.sin(i * TAU / 6 + t / 60) * z * .34); g.closePath(); ink(g, '#eafcff', 1, '#0d2438'); });
                if (often(.9))
                    F.spark(x, yy, rnd(-90, 90), rnd(-70, 90), 'elec', { life: rnd(.2, .4) });
            }
            do1('tear', t >= TEAR, () => { thump(w, p, 9, me); fan(w, p.x, p.y - 6, -Math.PI / 2, 1.4, 26, 380); for (let i = 12; i--;)
                F.spark(p.x, p.y, rnd(-240, 240), rnd(-260, 0), 'elec'); });
            do1('sit', t >= FLY[1], () => { thump(w, me, 7); fan(w, slot[0], slot[1], -Math.PI / 2, 2.6, 14, 260); });
            CLICKS.forEach((T, i) => do1(i, t >= T, () => click(w, slot[0], slot[1], 8, 2 + i)));
            BEAT.forEach((T, i) => do1('b' + i, t >= T, () => { thump(w, me, 10 + i * 5); for (let j = 14; j--;) {
                const [x, y, nx, ny] = edge(me, rnd(0, 1), 2);
                F.spark(x, y, nx * rnd(60, 230), ny * rnd(60, 230), 'gold', { life: rnd(.3, .55), fall: 60 });
            } }));
            do1('shut', t >= CLOSE[1], () => { fan(w, me.x, me.y, 0, Math.PI, 14, 210, 'gold'); press(S, me.el, .3); });
        } };
});
const DYE = { 'elixir-healing': [229, 121, 107], 'elixir-swiftness': [232, 198, 92], 'elixir-resilience': [169, 180, 196], 'elixir-boldness': [232, 155, 82], 'elixir-flight': [143, 199, 238], 'elixir-transformation': [185, 155, 232] };
export const alembic = timed((w) => {
    var _a;
    const { S, F, hi: g, me, k } = w, H = 112 * k, y = stand(w, H), hues = Object.values(DYE), last = DYE[(((_a = w.opts) === null || _a === void 0 ? void 0 : _a.rows) || []).at(-1)] || hues[0], FIRE = 230, BOIL = [420, 1180], DRIP = [760, 1400], CORK = 1500, LEAP = [1560, 1820], END = 1960, do1 = once(), fx = me.x - 26 * k, vx = me.x + 40 * k, down = 1620;
    const mixed = (t) => { const q = part(t, BOIL[0], BOIL[1]) * 4, i = Math.floor(q), a = i >= 3 ? last : hues[(i * 2 + 1) % 6], b = i >= 2 ? last : hues[(i * 2 + 3) % 6]; return a.map((v, j) => Math.round(mix(v, b[j], both(q - i)))); };
    const coil = ([[-10, -92], [4, -101], [16, -96], ...Array.from({ length: 34 }, (_, i) => ([28 + Math.sin(i / 34 * TAU * 3) * 9 + i * .22, -88 + i * 1.1])), [39, -47], [40, -40]]).map(([x, yy]) => ([(x + 0) * k, yy * k]));
    return { ms: END, begin() { press(S, me.el, .5); go(w, me, FIRE, END, (t) => ({ x: Math.sin(t / 16) * 1.1 * hump(t, BOIL[0], BOIL[1] + 100), y: 7 * hump(t, LEAP[1] - 20, END), sy: 1 - .08 * hump(t, LEAP[1] - 20, END) }), 60); }, step(t) {
            const up = inout(t, 0, 200, down, down + 220), c = mixed(t), col = `rgb(${c.join(', ')})`, boil = hump(t, BOIL[0], BOIL[1] + 260), fire = part(t, FIRE, FIRE + 90) * (1 - part(t, 1440, 1560)), fill = .72 - .5 * part(t, DRIP[0], DRIP[1]), got = part(t, DRIP[0] + 90, DRIP[1] + 60);
            rise(g, w, me.x, y, H, up, () => {
                for (const s of [-1, 1]) {
                    g.beginPath();
                    g.moveTo(-26 * k + s * 23 * k, 0);
                    g.lineTo(-26 * k + s * 15 * k, -33 * k);
                    g.strokeStyle = IRON[3];
                    g.lineWidth = 5 * k;
                    g.lineCap = 'round';
                    g.stroke();
                    g.strokeStyle = IRON[1];
                    g.lineWidth = 2.8 * k;
                    g.stroke();
                }
                at(g, -26 * k, 0, -Math.PI / 2, 1, 1, () => { tube(g, 0, 6 * k, 22 * k); tube(g, 5 * k, 8 * k, 9 * k); });
                if (fire > 0)
                    for (const [z, h, f] of ([[1, 22, 'rgba(70, 130, 255, .75)'], [.62, 15, '#ffd98a'], [.3, 9, '#fff8e2']])) {
                        const s = Math.sin(t / 37) * 2 * k;
                        g.beginPath();
                        g.moveTo(-26 * k - 6.5 * k * z, -13 * k);
                        g.quadraticCurveTo(-26 * k - 7 * k * z + s, -13 * k - h * .5 * k * fire, -26 * k + s, -13 * k - h * fire * k);
                        g.quadraticCurveTo(-26 * k + 7 * k * z + s, -13 * k - h * .5 * k * fire, -26 * k + 6.5 * k * z, -13 * k);
                        g.closePath();
                        g.fillStyle = f;
                        g.fill();
                    }
                const flask = () => { g.beginPath(); g.moveTo(-31 * k, -84 * k); g.lineTo(-30 * k, -73 * k); g.arc(-26 * k, -54 * k, 20 * k, -1.8, -1.34, true); g.lineTo(-20 * k, -84 * k); g.closePath(); };
                flask();
                g.fillStyle = 'rgba(222, 238, 246, .16)';
                g.fill();
                g.save();
                flask();
                g.clip();
                const ty = (-35 - 38 * fill) * k;
                g.beginPath();
                g.moveTo(-60 * k, -20 * k);
                for (let i = 0; i <= 12; i++)
                    g.lineTo((-60 + i * 6) * k, ty + Math.sin(i * 1.5 + t / 34) * k * (.6 + 2.6 * boil));
                g.lineTo(20 * k, -20 * k);
                g.closePath();
                g.fillStyle = col;
                g.fill();
                g.fillStyle = 'rgba(255, 255, 255, .75)';
                for (let i = 0; i < 12; i++) {
                    const q = (t / 360 + i * .29) % 1;
                    g.beginPath();
                    g.arc((-26 + Math.sin(i * 7.1) * 14) * k, mix(-36 * k, ty, q), mix(.8, 3, q) * k * boil, 0, TAU);
                    g.fill();
                }
                g.restore();
                flask();
                g.strokeStyle = 'rgba(18, 16, 28, .75)';
                g.lineWidth = 3.4 * k;
                g.lineJoin = 'round';
                g.stroke();
                g.strokeStyle = '#e4eef4';
                g.lineWidth = 1.7 * k;
                g.stroke();
                g.beginPath();
                g.arc(-26 * k, -54 * k, 15 * k, 2.6, 3.7);
                g.strokeStyle = 'rgba(255, 255, 255, .8)';
                g.lineWidth = 2 * k;
                g.stroke();
                cable(g, [[-25.500 * k, -84 * k], [-23 * k, -90 * k], ...coil], 6 * k, COPPER);
                at(g, -25.500 * k, -84 * k, -Math.PI / 2, 1, 1, () => tube(g, -4 * k, 7 * k, 15 * k));
                if (t > DRIP[0] - 240 && t < DRIP[1])
                    for (let i = 0; i < 6; i++) {
                        const q = (t / 620 + i / 6) % 1, [x, yy] = coil[Math.floor(q * (coil.length - 1))];
                        g.beginPath();
                        g.arc(x, yy, 2.6 * k, 0, TAU);
                        g.fillStyle = col;
                        g.fill();
                        g.beginPath();
                        g.arc(x - .6 * k, yy - .8 * k, 1 * k, 0, TAU);
                        g.fillStyle = '#fff';
                        g.fill();
                    }
                if (t > DRIP[0] && t < DRIP[1]) {
                    const q = (t % 130) / 130;
                    g.beginPath();
                    g.ellipse(40 * k, mix(-39, -14, inn(q, 1.8)) * k, 1.9 * k, 3.1 * k, 0, 0, TAU);
                    g.fillStyle = col;
                    g.fill();
                }
            });
            const j = over(t, LEAP), vy = y - 17 * k;
            if (j < 1) {
                const land = both(j), yy = mix(vy, me.y, land) - Math.sin(j * Math.PI) * 46 * k, z = 38 * k * (1 - .35 * land), a = TAU * both(j), show = out(part(t, 60, 220), 2);
                g.save();
                if (j > .6) {
                    g.beginPath();
                    g.rect(0, 0, S.w, me.y + 4);
                    g.clip();
                }
                else if (show < 1) {
                    g.beginPath();
                    g.rect(0, 0, S.w, y + 1);
                    g.clip();
                }
                at(g, mix(vx, me.x, land), yy + (1 - show) * H, a, 1, 1, () => bottle(g, z, .66 * got, `rgb(${last.join(', ')})`, a, t, t >= CORK));
                if (t > CORK - 90 && t < CORK)
                    plug(g, z / 40, vx, vy - 19.5 * z / 40 - 60 * k * (1 - inn(part(t, CORK - 90, CORK), 2)));
                g.restore();
            }
            do1('fire', t >= FIRE, () => { fan(w, fx, y - 14 * k, -Math.PI / 2, .9, 16, 260); });
            if (fire > .5)
                F.light(g, fx, y - 16 * k, 60 * k, .28 + .05 * Math.sin(t / 40), '255, 200, 120');
            if (boil > .4 && often(.22))
                F.puff('fog', fx + rnd(-4, 4) * k, y - 94 * k, rnd(-14, 14), rnd(-70, -30), 4 * k, rnd(9, 17) * k, rnd(.4, .7), { a: .4 });
            do1('cork', t >= CORK, () => { click(w, vx, vy - 20 * k, 6, 4); });
            do1('in', t >= LEAP[1], () => { thump(w, me, 9); for (let i = 22; i--;) {
                const a = -Math.PI / 2 + rnd(-1.2, 1.2), v = rnd(60, 280);
                F.dot('d', me.x, me.y - 6, Math.cos(a) * v, Math.sin(a) * v, { c: [`rgb(${last.map((x) => Math.min(255, x + 40)).join(', ')})`, `rgb(${last.join(', ')})`], r: rnd(1.2, 3), life: rnd(.4, .7), fall: 620 });
            } });
        } };
});
export const gyroField = timed((w) => {
    const { S, F, hi: g, lo, me, view: v, k } = w, R = me.w * .5 + 24 * k, HIT = 930, STOP = [1140, 1420], END = 1600, do1 = once(), side = me.x > v.x ? -1 : 1, U = -.62, hx = me.x + side * R * .72, hy = me.y - R * .56, L = Math.min(620, Math.max(hy, 80) / .62 + 160);
    const ang = (t) => { const a = part(t, 0, 700), b = over(t, STOP); return 1.1 * a * a * 5.2 + Math.max(0, Math.min(t, STOP[0]) - 700) / 700 * 11.4 + (STOP[1] - STOP[0]) / 700 * 5.7 * (1 - (1 - b) ** 2); };
    const RING = [[0, 1, 1], [1.05, 1.09, .86], [2.1, .92, .74]];
    return { ms: END - 40, begin() { press(S, me.el, .4); go(w, me, HIT, STOP[0], (t) => ({ x: -side * 5 * jolt(t, HIT, 90, 26), y: 4 * jolt(t, HIT, 90, 26), r: -side * 1.6 * jolt(t, HIT, 90, 26) }), 24); }, step(t) {
            const born = out(part(t, 0, 260), 2.2), a = ang(t), home = RING.map((_, i) => inn(part(t, STOP[0] + 90 * i, STOP[0] + 100 + 90 * i), 2)), full = part(t, 480, 760) * (1 - part(t, STOP[0], STOP[1])), ry = R * .74;
            if (full > 0) {
                g.save();
                g.translate(me.x, me.y);
                g.scale(1, ry / R);
                const l = g.createRadialGradient(-R * .2, -R * .3, R * .2, 0, 0, R * 1.06);
                l.addColorStop(0, `rgba(${CURRENT}, ${.05 * full})`);
                l.addColorStop(.72, `rgba(${CURRENT}, ${.14 * full})`);
                l.addColorStop(.96, `rgba(200, 244, 255, ${.55 * full})`);
                l.addColorStop(1, `rgba(200, 244, 255, 0)`);
                g.fillStyle = l;
                g.beginPath();
                g.arc(0, 0, R * 1.06, 0, TAU);
                g.fill();
                const h = part(t, HIT, HIT + 300);
                if (h > 0 && h < 1) {
                    const x = side * R * .72, yy = -R * .56 * R / ry;
                    for (let i = 0; i < 3; i++) {
                        const r = (14 + i * 15 + 60 * out(h, 2)) * k;
                        g.save();
                        g.beginPath();
                        g.arc(0, 0, R * 1.04, 0, TAU);
                        g.clip();
                        g.beginPath();
                        g.arc(x, yy, r, 0, TAU);
                        g.strokeStyle = `rgba(236, 252, 255, ${.8 * (1 - h)})`;
                        g.lineWidth = (3.4 - i) * k;
                        g.stroke();
                        g.restore();
                    }
                }
                g.restore();
            }
            RING.forEach(([tilt, z, sp], i) => {
                if (home[i] >= 1)
                    return;
                const n = 46, q = home[i], fl = Math.cos(a * sp + tilt * 2), rx = mix(R * z, me.w * .5, q) * born, r2 = rx * fl * .9, turn = (tilt + a * .22) * (1 - q), blur = clamp(part(t, 420, 760) - part(t, STOP[0], STOP[1]));
                const pts = Array.from({ length: n + 1 }, (_, j) => { const b = j / n * TAU, x = Math.cos(b) * rx, y0 = Math.sin(b) * mix(r2, me.h * .5, q), X = x * Math.cos(turn) - y0 * Math.sin(turn) * .9, Y = x * Math.sin(turn) * .74 + y0 * Math.cos(turn); return ([[me.x + X, me.y + Y], Math.sin(b) * fl]); });
                const half = (c, front) => { for (const [lw, col] of ([[7.4, BRASS[3]], [5, i === 1 ? IRON[1] : BRASS[1]], [1.5, i === 1 ? IRON[0] : BRASS[0]]])) {
                    c.beginPath();
                    let on = false;
                    for (const [p, d] of pts) {
                        if ((Math.sin(a * sp) >= 0 ? d >= 0 : d < 0) !== front && q < .5) {
                            on = false;
                            continue;
                        }
                        if (on)
                            c.lineTo(p[0], p[1]);
                        else {
                            c.moveTo(p[0], p[1]);
                            on = true;
                        }
                    }
                    c.strokeStyle = col;
                    c.globalAlpha = (1 - .45 * blur) * (front ? 1 : .8);
                    c.lineWidth = lw * k * (1 - .3 * q);
                    c.lineCap = 'round';
                    c.stroke();
                } c.globalAlpha = 1; };
                w.gaps(lo, () => half(lo, false));
                half(g, true);
                if (q <= 0)
                    for (const j of [0, n / 2]) {
                        const [[x, yy]] = pts[j];
                        rivet(g, x, yy, 5 * k * born, IRON);
                    }
            });
            const f = part(t, HIT - 250, HIT), b = part(t, HIT, HIT + 420);
            if (f > 0 && b < 1) {
                const d = L * (1 - f), x = f < 1 ? hx + side * d * .78 : hx + side * b * 330 * k, yy = f < 1 ? hy + U * d : hy - Math.sin(b * 2) * 60 * k + b * b * 420 * k, s = 11 * k;
                at(g, x, yy, t / (f < 1 ? 60 : 38), 1, 1, () => { poly(g, [[-s, -s * .3], [-s * .4, -s], [s * .6, -s * .8], [s, s * .1], [s * .4, s * .9], [-s * .7, s * .7]], true); ink(g, sheen(g, s, ['#d8ccba', '#8d8172', '#4f463d']), 1.5, '#231d19'); });
            }
            do1('hit', t >= HIT, () => { thump(w, { ...me, x: hx, y: hy }, 9, me); fan(w, hx, hy, Math.atan2(U, side * .78), 1.2, 34, 460); for (let i = 7; i--;)
                F.shard(hx, hy, side * rnd(20, 220), rnd(-220, 0), rnd(1.6, 3.4) * k, ['#cdbfa9', '#7d7061', '']); });
            RING.forEach((_, i) => do1(i, t >= STOP[0] + 100 + 90 * i, () => { for (let j = 12; j--;) {
                const [x, y, nx, ny] = edge(me, rnd(0, 1), 0);
                F.spark(x, y, nx * rnd(40, 200), ny * rnd(40, 200), 'gold', { life: rnd(.2, .4) });
            } press(S, me.el, .3 + i * .15); thump(w, me, 3 + i * 2); }));
            if (t > STOP[0] + 100) {
                const q = part(t, STOP[0] + 100, END - 40);
                g.beginPath();
                g.roundRect(me.l, me.t, me.w, me.h, 9);
                g.strokeStyle = `rgba(190, 240, 255, ${1 - q})`;
                g.lineWidth = 2.8 * k;
                g.stroke();
            }
        } };
});
const CORE = [['gear', 0, 0, 0, .62], ['piston', -.62, .3, -.5, .6], ['cog', .56, -.36, 0, .62], ['pipe', .5, .5, .8, .52], ['spring', -.42, -.52, .6, .5], ['plate', 0, -.52, 0, .8], ['plate', 0, .52, Math.PI, .8]];
function core(g, s, q, lit, a) { CORE.forEach(([n, x, y, r, z]) => at(g, x * s * mix(1.25, .9, q), y * s * mix(1.25, .9, q), r, 1, 1, () => piece(g, n, z * s, null, n === 'gear' ? a : a * 1.4))); if (lit > 0) {
    g.beginPath();
    g.arc(0, 0, s * .17, 0, TAU);
    g.fillStyle = `rgba(214, 246, 255, ${lit})`;
    g.fill();
} }
function tread(g, s, a) {
    const f = () => { g.beginPath(); g.roundRect(-s * .66, -s * .92, s * 1.32, s * .4, s * .14); g.roundRect(-s * .6, -s * .4, s * 1.2, s * .34, s * .1); g.roundRect(-s * .6, s * .06, s * 1.2, s * .34, s * .1); g.roundRect(-s * .5, s * .52, s, s * .4, s * .16); };
    g.save();
    g.translate(1, 1.4);
    f();
    g.fillStyle = `rgba(255, 246, 226, ${.5 * a})`;
    g.fill();
    g.restore();
    f();
    g.fillStyle = `rgba(16, 13, 24, ${.5 * a})`;
    g.fill();
    g.strokeStyle = `rgba(214, 238, 250, ${.85 * a})`;
    g.lineWidth = Math.max(1, s * .09);
    g.stroke();
}
function walkOff(w, p, T0, N, STEP) {
    const { me, view: v, k } = w, dir = p.x > v.x + 4 ? -1 : 1, x0 = p.x + dir * p.w * .2, far = (dir > 0 ? v.l + v.w - x0 : x0 - v.l) + 40 * k, down = p.y > v.t + v.h * .55 ? -1 : 1, drift = Math.min(74 * k, v.h * .16);
    const at1 = (q) => ([x0 + dir * far * q, p.y + down * drift * Math.sin(q * 2.2) + Math.sin(q * 9) * 6 * k]), do1 = once();
    const steps = Array.from({ length: N }, (_, i) => { const q = (i + .6) / N, [x, y] = at1(q), [x1, y1] = at1(q + .02), a = Math.atan2(y1 - y, x1 - x), s = i % 2 ? 1 : -1; return { x: x - Math.sin(a) * s * 13 * k, y: y + Math.cos(a) * s * 13 * k, a, T: T0 + i * STEP }; });
    return {
        begin() { for (const c of w.list) {
            if (c.el === me.el || c.el === p.el)
                continue;
            const hits = steps.filter((f) => Math.abs(f.x - c.x) < c.w * .5 + 8 && Math.abs(f.y - c.y) < c.h * .5 + 8);
            if (hits.length)
                go(w, c, hits[0].T, hits[hits.length - 1].T + 320, (t) => { let y = 0, r = 0; for (const f of hits) {
                    const j = jolt(t, f.T, 110, 34);
                    y += 6 * j;
                    r += clamp((f.x - c.x) / c.w * 2, -1, 1) * 2.6 * j;
                } return { y: y * k, r, sy: 1 - .008 * y }; }, 24);
        } },
        step(t, OFF, END) { steps.forEach((f, i) => { if (t < f.T)
            return; const al = 1 - part(t, OFF + i * 26, END); if (al > 0)
            at(w.lo, f.x, f.y, f.a + Math.PI / 2, 1, 1, () => tread(w.lo, 11.500 * k, al)); do1(i, true, () => { dust(w, f.x, f.y, 13 * k, 6); fan(w, f.x, f.y, f.a + Math.PI, .8, 6, 210); if (i % 2 === 0)
            steam(w, f.x, f.y, -Math.PI / 2, 2, 90, 12); }); }); },
    };
}
export const defender = timed((w) => {
    const { S, F, hi: g, me, k } = w, s = 30 * k, y0 = Math.max(me.t - s * 1.15, w.view.t + s * 1.7), STEP = 80, FLY = 280, last = 50 + STEP * 6 + FLY, TIGHT = [last + 20, last + 200], DROP = [TIGHT[1] + 60, TIGHT[1] + 170], HEAVE = DROP[1] + 130, RUN = HEAVE + 340, N = 9, OFF = RUN + 9 * 66, END = OFF + 330, do1 = once(), run = walkOff(w, me, RUN, N, 66);
    const from = CORE.map((_, i) => ({ x: ((i * 37 % 100) / 100 - .5) * me.w * .8, a: (i % 2 ? 1 : -1) * (2.4 + i * .5) }));
    return { ms: END, begin() { run.begin(); go(w, me, 0, END, (t) => { let h = 0; for (let i = 0; i < 7; i++)
            h += jolt(t, 50 + i * STEP, 60, 22) * .7; const d = jolt(t, DROP[1], 130, 40), sh = t > HEAVE && t < HEAVE + 260 ? Math.sin(t / 13) * hump(t, HEAVE, HEAVE + 260) : 0, out1 = jolt(t, RUN, 90, 30); return { x: sh * 4.5 * k, y: (3 * h + 13 * d + 7 * out1) * k, r: sh * 3, sy: 1 - .12 * d - .05 * out1, sx: 1 + .05 * d }; }, 90); }, step(t) {
            const q = ratchet(t, TIGHT[0], TIGHT[1], 3), lit = part(t, TIGHT[1] - 20, TIGHT[1] + 50), f = inn(over(t, DROP), 2), a = t / 260 + q * 1.6;
            if (t < last)
                CORE.forEach(([n, x, y, r, z], i) => { const T = 50 + i * STEP, e = part(t, T, T + FLY); if (e <= 0)
                    return; const o = from[i], h = both(e); at(g, mix(me.x + o.x, me.x + x * s * 1.25, h), mix(me.y - 4, y0 + y * s * 1.25, out(e, 1.5)) - Math.sin(e * Math.PI) * 34 * k, r + o.a * (1 - out(e, 1.7)), 1, 1, () => piece(g, n, z * s, null, a)); });
            else if (f < 1) {
                g.save();
                if (f > 0) {
                    g.beginPath();
                    g.rect(0, 0, S.w, me.y);
                    g.clip();
                }
                const Y = mix(y0 - 9 * k * hump(t, TIGHT[1], DROP[0] + 20), me.y + s * 1.2, f);
                if (lit > 0)
                    F.light(g, me.x, Y, s * 2.4, .55 * lit, CURRENT);
                at(g, me.x, Y, 0, 1 + .06 * f, 1, () => core(g, s, q, lit, a));
                g.restore();
            }
            CORE.forEach((_, i) => { do1('o' + i, t >= 50 + i * STEP, () => steam(w, me.x + from[i].x, me.t, -Math.PI / 2, 2, 100, 12)); do1('i' + i, t >= 50 + i * STEP + FLY, () => fan(w, me.x + CORE[i][1] * s, y0 + CORE[i][2] * s, -Math.PI / 2, 2.6, 8, 240)); });
            for (let i = 0; i < 3; i++)
                do1('t' + i, t >= TIGHT[0] + i * 60 + 24, () => { fan(w, me.x, y0, 0, Math.PI, 10, 260); thump(w, me, 2.5); });
            do1('lit', t >= TIGHT[1], () => { for (let i = 20; i--;)
                F.spark(me.x, y0, rnd(-240, 240), rnd(-240, 160), 'elec'); });
            do1('drop', t >= DROP[1], () => { thump(w, me, 17); dust(w, me.x, me.t + me.h, me.w * .5, 16); fan(w, me.x, me.t, -Math.PI / 2, 1.3, 22, 340); press(S, me.el, .8); });
            if (t > HEAVE && t < HEAVE + 240 && often(1)) {
                const d = Math.random() < .5 ? -1 : 1;
                steam(w, me.x + d * me.w * .5, me.y + me.h * .3, d < 0 ? Math.PI + .2 : -.2, 2, 190, 17);
                F.dot('s', me.x + d * me.w * .5, me.y, d * rnd(60, 240), rnd(-160, 20), { ramp: FILINGS, r: rnd(.6, 1.4), life: rnd(.25, .5), fall: 500 });
            }
            do1('go', t >= RUN, () => { thump(w, me, 10); });
            if (t >= RUN)
                run.step(t, OFF, END);
        } };
});
export const reviveCore = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = roomy(w, 70 * k, 120), s = 30 * k, FALL = [150, 430], CUR = [430, 700], SNAP = [700, 1040], DROP = [1120, 1230], PUFF = [1330, 1500], RUN = 1690, N = 9, OFF = RUN + 9 * 62, END = OFF + 330, do1 = once(), run = walkOff(w, p, RUN, N, 62), X = p.x, Y = p.y - 2 * k, up = Math.max(p.t - s * 1.05, w.view.t + s * 1.7);
    const LIE = CORE.map((c, i) => ({ x: i ? ((i % 2 ? -1 : 1) * (.16 + .058 * i)) * p.w : 0, y: i ? ((i * 53 % 100) / 100 - .5) * p.h * .5 : 0, a: i * 1.9 }));
    return { ms: END, begin() { press(S, me.el, .7); run.begin(); go(w, p, FALL[1], END, (t) => { const h = jolt(t, FALL[1], 90, 26), d = jolt(t, DROP[1], 130, 40), b = PUFF.reduce((z, T) => z + jolt(t, T, 90, 30), 0), o = jolt(t, RUN, 90, 30); return { y: (6 * h + 13 * d - 5 * b + 7 * o) * k, sy: 1 - .04 * h - .12 * d + .1 * b - .05 * o, sx: 1 + .04 * d + .03 * b }; }, 60); }, step(t) {
            const show = part(t, 0, 160), c = over(t, CUR), a = Math.max(0, t - CUR[1]) / 230, f = inn(over(t, DROP), 2);
            if (t < DROP[0])
                CORE.forEach(([n, x, y, r, z], i) => { const T = SNAP[0] + i * 34, q = part(t, T, T + 130), h = both(q), l = LIE[i], clean = c > (Math.hypot(l.x, l.y) / (p.w * .55)) * .8, sh = c > 0 && q <= 0 ? Math.sin(t / 6 + i) * 1.4 * c : 0; at(g, mix(X + l.x + sh, X + x * s * 1.1, h), mix(Y + l.y, up + y * s * 1.1, h) - Math.sin(q * Math.PI) * 16 * k, mix(l.a, r, h), show, show, () => piece(g, n, z * s, clean ? null : RUSTY, a)); });
            else if (f < 1) {
                g.save();
                if (f > 0) {
                    g.beginPath();
                    g.rect(0, 0, S.w, p.y);
                    g.clip();
                }
                const yy = mix(up, p.y + s * 1.2, f);
                F.light(g, X, yy, s * 2.4, .55, CURRENT);
                at(g, X, yy, 0, 1, 1, () => core(g, s, part(t, DROP[0], DROP[0] + 30), 1, a));
                g.restore();
            }
            const j = over(t, FALL);
            if (j > 0 && j < 1) {
                const yy = mix(Math.min(-30, w.view.t - 30), Y, inn(j, 1.7));
                F.light(g, X, yy, 40 * k, .6, CURRENT);
                at(g, X, yy, t / 90, 1, 1, () => { poly(g, [[0, -13 * k], [9 * k, -4 * k], [6 * k, 12 * k], [-6 * k, 12 * k], [-9 * k, -4 * k]], true); ink(g, sheen(g, 12 * k, ['#f2feff', '#7fd8f2', '#2b7ea8']), 1.4, '#0f2c3e'); poly(g, [[0, -13 * k], [2 * k, -2 * k], [-6 * k, 12 * k], [-9 * k, -4 * k]], true); g.fillStyle = 'rgba(255, 255, 255, .45)'; g.fill(); });
                if (often(1.1))
                    F.spark(X, yy - 10 * k, rnd(-40, 40), rnd(-120, -30), 'mana', { life: .3, fall: 0 });
            }
            if (c > 0 && c < 1) {
                F.light(g, X, Y, (30 + 80 * c) * k, .7 * (1 - c), CURRENT);
                g.lineCap = 'round';
                for (const l of LIE.slice(1)) {
                    const d = c * 1.4;
                    g.beginPath();
                    g.moveTo(X, Y);
                    for (let i = 1; i <= 4; i++) {
                        const u = Math.min(1, d) * i / 4;
                        g.lineTo(X + l.x * u + rnd(-5, 5) * k, Y + l.y * u + rnd(-5, 5) * k);
                    }
                    g.strokeStyle = `rgba(214, 246, 255, ${.9 * (1 - c * .6)})`;
                    g.lineWidth = 1.7 * k;
                    g.stroke();
                }
                for (let i = times(2); i--;) {
                    const l = LIE[1 + Math.floor(Math.random() * 6)];
                    F.shard(X + l.x, Y + l.y, rnd(-150, 150), rnd(-150, 0), rnd(1.6, 4) * k, ['#b98a63', '#63402c', '']);
                }
            }
            do1('hit', t >= FALL[1], () => { thump(w, p, 11, me); fan(w, X, Y, -Math.PI / 2, 1.8, 30, 420, 'mana'); });
            CORE.forEach((_, i) => do1('s' + i, t >= SNAP[0] + i * 34 + 130, () => { fan(w, X + CORE[i][1] * s, up + CORE[i][2] * s, -Math.PI / 2, 2.6, 8, 240); if (i % 2)
                thump(w, p, 2); }));
            do1('drop', t >= DROP[1], () => { thump(w, p, 16); dust(w, X, p.t + p.h, p.w * .5, 16); });
            PUFF.forEach((T, i) => do1('b' + i, t >= T, () => { for (const d of [-1, 1])
                steam(w, X + d * p.w * .5, p.y, d < 0 ? Math.PI : 0, 9, 270, 18); thump(w, p, 8); }));
            do1('go', t >= RUN, () => { thump(w, p, 10); });
            if (t >= RUN)
                run.step(t, OFF, END);
        } };
});
export const WAYS = {
    'tinker-message': slow(recording, 1720, 1.45, 1300, 250), 'tinker-scent': slow(perfume, 1780, 1.4, 1180, 350), 'tinker-picture': slow(imprint, 1840, 1.35, 1400, 500), 'the-right-tool-for-the-job': slow(rightTool, 1880, 1.4, 1285, 300), 'soul-of-artifice': slow(borrowedGear, 1960, 1.4, 1100, 300),
    'experimental-elixir': slow(alembic, 1960, 1.35, 1490, 300), 'defensive-field': slow(gyroField, 1600, 1.65), 'steel-defender': slow(defender, 2620, 1.2, 1015, 200), 'steel-defender-revive': slow(reviveCore, 2580, 1.2, 1050, 200),
    ...gifts.WAYS,
};
