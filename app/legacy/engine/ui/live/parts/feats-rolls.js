// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/feats-rolls.js
import { clamp, inn, mix, out, both, part, rnd } from '../kit.js';
import { put } from '../lens.js';
import { carry } from '../../roll-fx/forms.js';
import { crack, jag, trace, volt } from '../../roll-fx/draw.js';
import { bed, chips, dust, heap, kick as bump, others, rig, room, spray } from './maneuvers-rolls.js';
import { CLOTH, FERN, FLOW, GEM, LOAF, rgb3 } from './feats-lens.js';
import { at, blade, chunk, cloud, fine, hold, once, ring, SKY, TAU } from './feats-kit.js';
export const wideOf = (S) => clamp(S.w / 390, .9, 1.35);
export const act = (c, END, lead, draw) => { const ms = laid(c.S) - lead; rig(c, END + ms + 40, (o) => { const z = o.z - ms; return z < 0 ? undefined : z > END ? false : draw({ ...o, z, fx: o.X, fy: o.Y }); }); };
export const aside = (u) => .42 - u * (Math.PI + .84);
const FLUX = { blood: { CA: [.5, .02, .08], CB: [1, .3, .26], GLO: [.9, .12, .1] }, soul: { CA: [.04, .2, .16], CB: [.56, .98, .72], GLO: [.2, .8, .5] }, gold: { CA: [.5, .2, .02], CB: [1, .76, .3], GLO: [1, .62, .16] } };
export const laid = (S) => 780 + Math.min(420, S.all.length * 45);
export const kick = (S, l, o) => { for (const d of l)
    if (d.die.state !== 'move')
        bump(S, [d], o);
    else
        S.run((t) => { if (d.die.state === 'move')
            return t < 500; bump(S, [d], o); return false; }); };
export const often = (n, dt) => { const v = n * Math.min(dt, .05); return Math.floor(v) + (Math.random() < v % 1 ? 1 : 0); };
export const cutOf = (l, a, b) => {
    const n = l.length - 1, i0 = clamp(a) * n, i1 = clamp(b) * n;
    if (i1 <= i0)
        return [];
    const p = (u) => { const i = Math.min(n - 1, Math.floor(u)), q = u - i; return ([mix(l[i][0], l[i + 1][0], q), mix(l[i][1], l[i + 1][1], q)]); };
    const r = [p(i0)];
    for (let i = Math.floor(i0) + 1; i < i1; i++)
        r.push(l[i]);
    r.push(p(i1));
    return r;
};
export const vein = (g, l, w0, w1, c) => { if (l.length < 2)
    return; g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; const n = l.length - 1; for (let i = 0; i < n; i++) {
    g.lineWidth = mix(w0, w1, i / n);
    g.beginPath();
    g.moveTo(l[i][0], l[i][1]);
    g.lineTo(l[i + 1][0], l[i + 1][1]);
    g.stroke();
} };
export const root = (a, L, wig) => {
    const walk = (x, y, b, len) => { const r = [([x, y])], n = 9; let c = b; for (let i = 0; i < n; i++) {
        c += rnd(-wig, wig);
        c = mix(c, b, .25);
        x += Math.cos(c) * len / n;
        y += Math.sin(c) * len / n * .9;
        r.push([x, y]);
    } return r; };
    const main = walk(0, 0, a, L), k = [{ l: main, at: 0 }];
    for (const i of [3, 5, 6])
        k.push({ l: walk(main[i][0], main[i][1], a + (i % 2 ? 1 : -1) * rnd(.6, 1), L * rnd(.28, .42)), at: i / 9 * .7 });
    return k;
};
const gem = (g, L, c, roll) => { const H = L * .46; put(g, GEM, -L / 2, -H / 2, L, H, fine(), { ROLL: roll, DK: rgb3(c[2]), LT: rgb3(c[0]) }); };
function petal(g, r, open) {
    const w = r * (.25 + .62 * open), l = g.createLinearGradient(0, -r, 0, r);
    l.addColorStop(0, '#ffc9d2');
    l.addColorStop(.45, '#e35d78');
    l.addColorStop(1, '#8c1f3c');
    g.beginPath();
    g.moveTo(0, r);
    g.bezierCurveTo(-w * 1.5, r * .3, -w * 1.2, -r * .9, -w * .2, -r * .82);
    g.quadraticCurveTo(0, -r * .62, w * .2, -r * .82);
    g.bezierCurveTo(w * 1.2, -r * .9, w * 1.5, r * .3, 0, r);
    g.fillStyle = l;
    g.fill();
    g.strokeStyle = 'rgba(255, 226, 230, .55)';
    g.lineWidth = .8;
    g.beginPath();
    g.moveTo(0, r * .7);
    g.quadraticCurveTo(w * .2, 0, 0, -r * .55);
    g.stroke();
}
const GIANT = {
    cloud: { ms: 1500,
        head: (g, x, y, r, turn, t) => { cloud(g, x, y, r * 3, r * 2.7, t, { S: 5, q: .8 }); },
        trail: (S, x, y, k) => S.puff('fog', x + rnd(-24, 24) * k, y + rnd(-24, 24) * k, 0, 0, 16 * k, 34 * k, .5, { a: .7 }),
        hit: ({ S, c, x, y, m }) => { for (let i = 26; i--;) {
            const a = rnd(0, TAU), v = rnd(160, 460);
            S.puff('fog', x, y, Math.cos(a) * v, Math.sin(a) * v * .8, 14, rnd(30, 56), rnd(.5, .9), { a: .8 });
        } kick(S, c.dice, { h: 10, dx: -m * 14, turn: -m * .3 }); },
        after: ({ S, x, y, R, u, t, k, m }) => { const a = hold(u, 0, 160, 700, 1400), q = part(u, 760, 1500); cloud(S.hi, x + m * q * 60 * k, y - q * 26, (R * 2 + 140 * k) * (.7 + .3 * out(part(u, 0, 260), 2) + .3 * q), (R * 2 + 84 * k) * (.7 + .3 * out(part(u, 0, 260), 2) + .2 * q), t, { S: 5, AL: a * .96, HOLE: q * .9, q: .7 }); } },
    fire: { ms: 1500,
        head: (g, x, y, r, turn, t) => { chunk(g, x, y, r, 1, [turn * .6, turn * .3, turn * .8], 7, t); },
        trail: (S, x, y, k) => S.puff('fire', x + rnd(-20, 20) * k, y + rnd(-20, 20) * k, rnd(-20, 20), rnd(-60, 0), 12 * k, 30 * k, rnd(.25, .45), { add: true }),
        hit: ({ S, c, x, y, r, m, mem }) => { mem.cr = Array.from({ length: 6 }, (_, i) => root((m > 0 ? Math.PI : 0) + (i - 2.5) * .42 + rnd(-.12, .12), rnd(100, 165), .5)).flat().map(({ l }) => l.map(([x1, y1]) => [x1, y1 * .7])); for (let i = 24; i--;) {
            const a = rnd(0, TAU), v = rnd(120, 420);
            S.puff('fire', x, y + r * .5, Math.cos(a) * v, Math.sin(a) * v * .6, 14, rnd(30, 52), rnd(.3, .6), { add: true });
        } chips(S, x, y, -Math.PI / 2, 1.4, 14, 420, ['#ffcf70', '#7a2a12', ''], 7); kick(S, c.dice, { h: 16, dx: -m * 26, turn: -m * .4 }); },
        after: ({ S, x, y, r, u, mem, dt }) => { const g = S.lo, q = out(part(u, 0, 220), 2), off = part(u, 500, 1500); g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y + r * .5); for (const l of mem.cr) {
            const v = cutOf(l, 0, q);
            vein(g, v, 7, 1, `rgba(255, 84, 20, ${.5 * (1 - off)})`);
            vein(g, v, 2.6, .5, `rgba(255, 220, 130, ${.9 * (1 - off) ** 2})`);
        } g.restore(); if (off < .7)
            for (let i = often(26, dt); i--;) {
                const l = mem.cr[Math.floor(rnd(0, mem.cr.length))], p = l[Math.floor(rnd(0, l.length))];
                S.puff('fire', x + p[0] * q, y + r * .5 + p[1] * q, rnd(-10, 10), rnd(-70, -20), 5, rnd(12, 22), rnd(.3, .6), { add: true, a: .8 });
            } } },
    frost: { ms: 1550,
        head: (g, x, y, r, turn, t) => { chunk(g, x, y, r, 2, [turn * .4, turn * .5, turn * .5], 3, t); },
        trail: (S, x, y, k) => S.puff('cold', x + rnd(-22, 22) * k, y + rnd(-22, 22) * k, rnd(-10, 10), rnd(-10, 20), 10 * k, 28 * k, rnd(.35, .6), { a: .8 }),
        hit: ({ S, c, x, y, m }) => { chips(S, x, y, m > 0 ? Math.PI * 1.15 : -.15 * Math.PI, 1.3, 26, 560, ['#e9f8ff', '#7fb4d8', '#ffffff'], 9); spray(S, x, y, -Math.PI / 2, 2, 40, 520, 'cold'); kick(S, c.dice, { h: 5, dx: -m * 8, turn: -m * .1 }); },
        after: ({ S, x, y, R, u, k, one }) => { frost(S, x, y, R + 96 * k, out(part(u, 0, 420), 1.6), 1 - part(u, 1080, 1550), 2); one('crack', u > 1080, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .25); spray(S, x, y, 0, Math.PI, 34, 300, 'cold'); }); } },
    hill: { ms: 1150,
        head: (g, x, y, r, turn, t) => { chunk(g, x, y, r, 3, [turn * .5, turn * .2, turn * .9], 9, t); },
        trail: (S, x, y, k) => { S.puff('dust', x + rnd(-26, 26) * k, y + rnd(-10, 30) * k, rnd(-30, 30), rnd(0, 60), 9 * k, 24 * k, rnd(.3, .5), { a: .7 }); if (Math.random() < .5)
            S.shard(x, y, rnd(-60, 60), rnd(0, 120), rnd(1.5, 4) * k, ['#8a6a45', '#3d2a1a', ''], {}); },
        hit: ({ S, c, x, y, r, m }) => { kick(S, c.dice, { h: 74, dx: -m * 34, turn: -m * .5, spin: -m, dur: .62 }); dust(S, x, y + r, 0, Math.PI, 26, 420, 44); chips(S, x, y + r * .6, -Math.PI / 2, 1.2, 26, 460, ['#8a6a45', '#3d2a1a', ''], 8); chips(S, x, y + r * .6, -Math.PI / 2, 1, 8, 420, ['#7f9a3e', '#39501c', ''], 5); },
        after: ({ S, x, y, r, u, m, one }) => one('fall', u > 620, () => { var _a, _b; S.hop(x - m * 34, y, 1.2); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7); dust(S, x - m * 34, y + r * .8, 0, Math.PI, 14, 260, 28); }) },
    stone: { ms: 1150,
        head: (g, x, y, r, turn, t) => { chunk(g, x, y, r, 0, [turn * .3, turn * .5, turn * .7], 4, t); },
        trail: (S, x, y, k) => S.puff('dust', x + rnd(-22, 22) * k, y + rnd(-22, 22) * k, rnd(-20, 20), rnd(-20, 40), 8 * k, 22 * k, rnd(.25, .5), { a: .7 }),
        hit: ({ S, c, x, y, r, m }) => { kick(S, c.dice, { h: 3, dx: -m * Math.min(130, S.w * .3), turn: -m * .4, dur: .9 }); crack(S, x, y + r * .6, { n: 8, len: 90, ms: 1000, w: 2.2 }); chips(S, x, y, m > 0 ? Math.PI : 0, .9, 18, 520, ['#d9d2c6', '#6d675f', ''], 8); dust(S, x, y + r * .6, m > 0 ? Math.PI : 0, .8, 20, 420, 34); },
        after: ({ S, x, y, r, u, m }) => { const g = S.lo, D = Math.min(130, S.w * .3) * Math.sin(clamp(u / 900) * Math.PI), top = u < 450 ? Math.min(130, S.w * .3) * Math.sin(clamp(u / 900) * Math.PI) : Math.min(130, S.w * .3), off = part(u, 700, 1150); g.lineCap = 'round'; for (let i = -1; i < 2; i++) {
            g.beginPath();
            g.moveTo(x, y + r * .7 + i * 8);
            g.lineTo(x - m * top, y + r * .7 + i * 7);
            g.strokeStyle = `rgba(243, 232, 210, ${.42 * (1 - off)})`;
            g.lineWidth = 3 - Math.abs(i);
            g.stroke();
        } if (u < 430 && Math.random() < .7)
            dust(S, x - m * D, y + r * .7, m > 0 ? 0 : Math.PI, .5, 1, 160, 20); } },
    storm: { ms: 1650,
        head: (g, x, y, r, turn, t) => { cloud(g, x, y, r * 2.9, r * 2.5, t, { sky: SKY.storm, S: 8, SPIN: .5, q: .8 }); },
        trail: (S, x, y, k) => { S.puff('dust', x + rnd(-24, 24) * k, y + rnd(-24, 24) * k, 0, 0, 12 * k, 28 * k, .4, { a: .4 }); if (Math.random() < .3)
            S.spark(x, y, rnd(-200, 200), rnd(-200, 200), 'elec', {}); },
        hit: ({ S, c, x, y, m }) => { spray(S, x, y, -Math.PI / 2, 2.4, 40, 560, 'elec'); kick(S, c.dice, { h: 14, dx: -m * 12, turn: -m * .25 }); },
        after: ({ S, c, x, y, r, u, t, k, one, mem }) => {
            const a = hold(u, 0, 200, 1250, 1650), Y = Math.max(52, y - r - 74 * k), g = S.hi;
            cloud(g, x, Y, 190 * k, 104 * k, t, { sky: SKY.storm, S: 8, SPIN: .4, AL: a, q: .7 });
            [420, 920].forEach((T, i) => { one('b' + i, u >= T, () => { var _a, _b; mem.b = { at: T, l: jag(x + rnd(-26, 26), Y + 26 * k, x, y, 34 * k, 5), l2: jag(x + rnd(-40, 40), Y + 24 * k, x + rnd(-60, 60), y + r + 10, 40 * k, 5) }; kick(S, c.dice, { h: 7, turn: i ? .14 : -.14, dur: .2 }); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .35); spray(S, x, y, -Math.PI / 2, 1.8, 16, 380, 'elec'); }); });
            if (mem.b && u - mem.b.at < 260) {
                const q = 1 - part(u - mem.b.at, 60, 260);
                volt(g, mem.b.l, 2.8, q);
                volt(g, mem.b.l2, 1.3, q * .7);
                S.light(S.lo, x, y, 130, .5 * q, '150, 195, 255');
            }
        } },
};
const frost = (S, x, y, R, q, al, seed) => { if (q > .02 && al > .01)
    put(S.lo, FERN, x - R - 6, y - R - 6, R * 2 + 12, R * 2 + 12, Math.min(1.5, fine()), { C: [R + 6, R + 6], FR: R * q, AL: al, S: seed }); };
export const FORMS = {
    'feats-meal'(c) {
        const { S } = c, one = once(), k = wideOf(S), W = 138 * k, H = 87 * k, FALL = 260, CUT = 620;
        let m = 0;
        carry(c, { trail: .15, hit: .2 });
        act(c, 1500, 260, ({ dt, z, fx, fy, R, r }) => {
            if (!m)
                m = room(S, fx);
            const X = clamp(fx + m * (R + W * .5 + 4), W * .5 + 8, S.w - W * .5 - 8), Y = fy + r - H * .34, over = Math.abs(X - fx) < W * .5 + R ? Math.min(S.h - H * .5 - 6, fy + r + H * .5 + 4) : Y;
            const f = part(z, 0, FALL), y = mix(-H, over, inn(f, 1.8)) - 9 * Math.abs(Math.sin(part(z, FALL, FALL + 200) * Math.PI)), sq = 1 + .16 * ring(z - FALL, 80, 34), op = out(part(z, CUT, CUT + 260), 2), off = part(z, 1240, 1500), tear = z > FALL + 160 && z < CUT ? Math.sin(z / 14) * 1.6 : 0;
            one('fall', z >= FALL, () => { var _a, _b; S.hop(X, over, 1); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6); dust(S, X, over + H * .4, 0, Math.PI, 16, 240, 26); kick(S, c.dice, { h: 5, dx: -m * 4, turn: -m * .08 }); });
            one('cut', z >= CUT, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .3); chips(S, X, over, -Math.PI / 2, 1.5, 22, 260, ['#ffe3a8', '#b06a2c', ''], 3.6); });
            for (const d of [-1, 1])
                at(S.hi, X + tear + d * op * 24 * k, y, d * op * .2, 1 / Math.sqrt(sq), sq, () => { S.hi.globalAlpha *= 1 - off; put(S.hi, LOAF, -W / 2, -H / 2, W, H, fine(), { SIDE: d, OPEN: op }); });
            if (z > CUT && z < 1180)
                for (let i = often(30, dt); i--;) {
                    const a = Math.atan2(fy - over, fx - X) + rnd(-.5, .5);
                    S.puff('fog', X + rnd(-14, 14), over + rnd(-20, 10), Math.cos(a) * 190, Math.sin(a) * 120 - 60, 8, rnd(22, 40), rnd(.6, 1), { a: .5 });
                }
            const w = hold(z, 780, 1050, 1200, 1500);
            S.light(S.lo, fx, fy, R + 90, .45 * w, '255, 196, 110');
            one('warm', z >= 1000, () => { kick(S, c.dice, { h: 24, turn: .14, dur: .42 }); spray(S, fx, fy, -Math.PI / 2, 1.2, 26, 260, 'gold', { fall: 60, life: .7 }); });
            return undefined;
        });
    },
    'feats-gems'(c) {
        const { S } = c, one = once(), k = wideOf(S), N = 9, UP = 520, AIM = 800, GO = 980, C = [['#dcc8ff', '#9a6bea', '#35147a'], ['#b8ffee', '#4fc9b4', '#0b4a52'], ['#ffc4ea', '#e069b8', '#5e1450']];
        let m = 0;
        carry(c, { trail: .3, hit: .5 });
        const L = Array.from({ length: N }, (_, i) => ({ a: mix(-Math.PI * 1.13, Math.PI * .13, i / (N - 1)) + rnd(-.08, .08), d: rnd(0, 170), L: rnd(52, 70) * k, c: C[i % 3], s: rnd(0, 6), f: rnd(.92, 1.16) }));
        act(c, 1500, 520, ({ z, fx, fy, R, r }) => {
            if (!m)
                m = room(S, fx);
            const D = Math.min(130, S.w * .28);
            for (const p of L) {
                const q = out(part(z, p.d, p.d + 330), 2), t1 = both(part(z, UP, AIM)), go = inn(part(z, AIM + 60 + p.d * .1, GO), 1.8), rx = (R + 52 * k) * p.f, bx = fx + Math.cos(p.a) * rx, by = fy + Math.sin(p.a) * rx * .82 - 30 * q + 3 * Math.sin(z / 150 + p.s), back = t1 * -m * 26 * k;
                if (q <= 0 || go >= 1)
                    continue;
                const a = mix(-Math.PI / 2, m > 0 ? 0 : -Math.PI, t1) + (1 - t1) * .12 * Math.sin(z / 170 + p.s), x = mix(bx + back, fx - m * r * .4, go), y = mix(by, fy, go);
                S.light(S.lo, bx, by + 40, 34 * k, .3 * q * (1 - t1), '178, 140, 255');
                at(S.hi, x, y, a, q, q, () => gem(S.hi, p.L, p.c, p.s + z / 520));
            }
            one('up', z > 60, () => { for (const p of L)
                chips(S, fx + Math.cos(p.a) * (R + 44 * k), fy + Math.sin(p.a) * (R + 44 * k) * .82, -Math.PI / 2, .8, 2, 180, ['#efe9ff', '#9a86d8', ''], 3); });
            one('hit', z >= GO, () => { var _a, _b; S.hop(fx, fy, 1.6); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.1, m * .6); kick(S, c.dice, { h: 9, dx: m * D, turn: m * .7, dur: .62 }); for (const p of L)
                chips(S, fx - m * r * .5, fy + rnd(-r, r), m > 0 ? 0 : Math.PI, 1.1, 5, 560, p.c, 6); for (let i = 16; i--;) {
                const v = rnd(200, 620);
                S.puff('force', fx, fy + rnd(-r, r), m * v, rnd(-140, 140), 10, rnd(24, 44), rnd(.3, .6), { add: true });
            } });
            return undefined;
        });
    },
    'feats-surge'(c) {
        const { S } = c, one = once(), k = wideOf(S), N = 9, GROW = 620;
        let even = true;
        carry(c, { trail: .3, hit: .35 });
        const L = Array.from({ length: N }, (_, i) => root(aside((i + rnd(.2, .8)) / N), rnd(110, 175) * k, .55));
        act(c, 1650, 0, ({ z, dt, fx, fy, R, r }) => {
            one('v', true, () => { var _a; even = (((_a = c.dice[0]) === null || _a === void 0 ? void 0 : _a.die.value) || 0) % 2 === 0; });
            const g = S.lo, q = both(part(z, 0, GROW)), pull = both(part(z, 900, 1500)), whip = part(z, 840, 1060), a = even ? 1 - part(z, 1300, 1600) : 1 - part(z, 1000, 1500), beat = 1 + .16 * Math.sin(z / 90);
            g.save();
            g.translate(fx, fy);
            if (!even && whip > 0)
                g.scale(1 + .4 * out(whip, 2), 1 + .4 * out(whip, 2));
            for (const [j, w] of L.entries())
                for (const { l, at: d } of w) {
                    const e = even ? 1 - pull : 1, q1 = clamp((q - d) / (1 - d)) * e, q0 = even ? 0 : inn(whip, 1.6) * .9, v = cutOf(l, q0, q1);
                    if (v.length < 2)
                        continue;
                    const b = d ? .55 : 1;
                    vein(g, v, 9 * b * beat, 1.5, `rgba(122, 46, 168, ${.55 * a})`);
                    vein(g, v, 4 * b, .7, `rgba(206, 118, 255, ${.9 * a})`);
                    if (!d && z > GROW * .7)
                        for (let i = 0; i < 3; i++) {
                            const u = (z / 620 + i / 3 + j * .17) % 1, p = cutOf(l, 0, Math.min(q1, even ? 1 - u : u)).at(-1);
                            if (p)
                                S.light(g, p[0], p[1], 15 * k, .85 * a, even ? '255, 206, 150' : '196, 160, 255');
                        }
                }
            g.restore();
            const warm = even ? hold(z, 900, 1280, 1420, 1650) : 0;
            S.light(S.lo, fx, fy, R + 90 * k, .55 * warm, '255, 190, 130');
            one('grow', z > 40, () => { S.hop(fx, fy, .8); chips(S, fx, fy, 0, Math.PI, 12, 240, ['#e9d8ff', '#7a4aa8', ''], 4); });
            if (even)
                one('in', z > 1260, () => { kick(S, c.dice, { h: 22, turn: .1, dur: .4 }); spray(S, fx, fy, -Math.PI / 2, 1.6, 26, 280, 'heal', { fall: 80 }); });
            else
                one('out', z > 860, () => { var _a, _b; S.hop(fx, fy, 1.6); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .8); kick(S, c.dice, { h: 14, turn: -.3 }); for (const w of L) {
                    const p = w[0].l[9], b = Math.atan2(p[1], p[0]);
                    spray(S, fx + p[0] * .8, fy + p[1] * .8, b, .4, 7, 520, 'psy');
                    S.puff('force', fx + p[0] * .8, fy + p[1] * .8, Math.cos(b) * 260, Math.sin(b) * 260, 9, 34, .45, { add: true });
                } });
            void dt;
            void r;
            return undefined;
        });
    },
    'feats-giant'(c) {
        const { S } = c, G0 = GIANT[c.p.k], one = once(), k = wideOf(S), rad = 60 * k, COME = 430, STOP = 90, mem = {};
        let m = 0, x0 = 0, y0 = 0;
        carry(c, { trail: .1, hit: .2 });
        act(c, G0.ms + COME, 430, ({ t, z, dt, fx, fy, r, R }) => {
            var _a;
            const u = z - COME;
            if (!m)
                m = room(S, fx) > 0 ? 1 : -1;
            if (u < 20) {
                x0 = fx;
                y0 = fy;
            }
            const q = u < 0 ? inn(part(z, 0, COME), 1.9) * .5 : u < STOP ? .5 + .012 * u / STOP : .512 + .488 * out(part(u, STOP, STOP + 420), 1.15), A = mix(-1.95, 1.95, q), far = Math.max(S.w * .5 + 110, 300 * k), cx = x0 + m * Math.sin(-A) * far, cy = y0 - r * .5 - rad * .6 + (1 - Math.cos(A)) * -(y0 + 90) * .62, turn = -m * (A + 2) * 1.2;
            if (q < 1) {
                G0.head(S.hi, cx, cy, rad, turn, t);
                if (u < STOP || q < .8)
                    for (let i = often(70, dt); i--;)
                        G0.trail(S, cx, cy, k);
            }
            const o = { S, c, k, m, x: x0, y: y0, r, R, u, dt, t, one, mem };
            one('hit', u >= 0, () => { var _a, _b; S.hop(x0, y0, 2.2); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.7, -m * .7); for (const d of others(c))
                kick(S, [d], { h: 16, turn: -m * .2 }); G0.hit(o); });
            if (u > 0)
                (_a = G0.after) === null || _a === void 0 ? void 0 : _a.call(G0, o);
            return u > G0.ms ? false : undefined;
        });
    },
    'feats-ignite'(c) {
        const { S } = c, one = once(), k = wideOf(S), GO = 160, RUN = 760;
        carry(c, { trail: .5, hit: .6 });
        const coals = Array.from({ length: 34 }, () => ({ a: rnd(0, TAU), d: rnd(.25, 1), r: rnd(2.4, 5), s: rnd(0, 6) }));
        act(c, 1750, 160, ({ z, dt, fx, fy, R }) => {
            const FAR = Math.max(S.w * .62, 250 * k), q = out(part(z, GO, GO + RUN), 1.5), D = mix(R * .7, FAR, q), live = 1 - part(z, GO + RUN * .72, GO + RUN);
            const draw = inn(part(z, 0, GO), 2) * (1 - part(z, GO, GO + 200));
            S.light(S.lo, fx, fy, 120 * k, .7 * draw, '255, 150, 50');
            one('go', z >= GO, () => { var _a, _b; S.hop(fx, fy, 1.8); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.2); kick(S, c.dice, { h: 30, turn: .4, dur: .46 }); for (const d of others(c))
                kick(S, [d], { h: 12, turn: .2, wait: .1 }); });
            if (z >= GO && live > 0)
                for (let i = often(330 * live * (.5 + q), dt); i--;) {
                    const a = rnd(0, TAU), v = 210 * (1 - q);
                    S.puff('fire', fx + Math.cos(a) * D, fy + Math.sin(a) * D * .8, Math.cos(a) * v, Math.sin(a) * v - rnd(30, 120), 13 * k, rnd(28, 48) * k, rnd(.28, .5), { add: true, a: .9 });
                    if (Math.random() < .16)
                        S.spark(fx + Math.cos(a) * D, fy + Math.sin(a) * D * .8, rnd(-60, 60), rnd(-220, -60), 'fire', { life: .6, fall: -40 });
                }
            const g = S.lo, off = part(z, 1150, 1750);
            for (const p of coals) {
                const x = fx + Math.cos(p.a) * p.d * FAR * .8, y = fy + Math.sin(p.a) * p.d * FAR * .64, b = q > p.d * .82 ? 1 - off : 0;
                if (b <= 0)
                    continue;
                S.light(g, x, y, p.r * 4 * k, b * (.5 + .25 * Math.sin(z / 130 + p.s)), '255, 104, 30');
                g.fillStyle = `rgba(255, 206, 130, ${b * .9})`;
                g.beginPath();
                g.ellipse(x, y, p.r * .7, p.r * .45, p.s, 0, TAU);
                g.fill();
            }
            return undefined;
        });
    },
    'feats-rime'(c) {
        const { S } = c, one = once(), k = wideOf(S);
        carry(c, { trail: .5, hit: .5 });
        act(c, 1650, 0, ({ z, dt, fx, fy, R }) => {
            const FAR = R + 150 * k, q = out(part(z, 0, 760), 1.5), al = 1 - part(z, 1200, 1500);
            frost(S, fx, fy, FAR, q, al, 6);
            if (z < 760)
                for (let i = often(46, dt); i--;) {
                    const a = rnd(0, TAU);
                    S.puff('cold', fx + Math.cos(a) * FAR * q * .9, fy + Math.sin(a) * FAR * q * .9, Math.cos(a) * 30, Math.sin(a) * 30, 6, rnd(14, 26), rnd(.3, .6), { a: .7 });
                }
            one('grip', z > 700, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .3); kick(S, c.dice, { h: 1.6, turn: .05, dur: .1 }); });
            one('snap', z > 1200, () => { var _a, _b; S.hop(fx, fy, 1.2); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7); kick(S, c.dice, { h: 12, turn: -.2 }); for (let i = 30; i--;) {
                const a = rnd(0, TAU), d = rnd(.2, .95) * FAR, x = fx + Math.cos(a) * d, y = fy + Math.sin(a) * d;
                S.shard(x, y, Math.cos(a) * 120, Math.sin(a) * 120, rnd(2, 6), ['#eefaff', '#8dbfe0', '#ffffff'], { vz: rnd(120, 340) });
                if (i % 2)
                    S.puff('cold', x, y, Math.cos(a) * 60, Math.sin(a) * 60, 10, rnd(24, 44), rnd(.4, .8), { a: .7 });
            } });
            return undefined;
        });
    },
    'feats-boulder'(c) {
        const { S } = c, one = once(), k = wideOf(S), r0 = 52 * k, COME = 620;
        let m = 0, x0 = 0, y0 = 0;
        carry(c, { trail: .2, hit: .4 });
        act(c, 1450, 620, ({ z, t, fx, fy, r, R }) => {
            if (!m)
                m = room(S, fx);
            if (z < COME) {
                x0 = fx;
                y0 = fy;
            }
            const hx = x0 - m * (R + r0 * .8), from = m > 0 ? -r0 - 20 : S.w + r0 + 20, to = m > 0 ? S.w + r0 + 30 : -r0 - 30, u = z - COME, x = u < 0 ? mix(from, hx, inn(part(z, 0, COME), 1.12)) : mix(hx, to, inn(part(u, 40, 700), 1.15)), y = y0 + r * .8 - r0 * .72 + (u > 0 ? 26 * part(u, 0, 500) : 0) - Math.abs(Math.sin(x / 47)) * 5, turn = (x - from) / r0;
            if (Math.abs(x - to) > 2) {
                S.lo.fillStyle = 'rgba(255, 248, 232, .10)';
                chunk(S.hi, x, y, r0, 0, [0, 0, -turn], 12, t);
                if (Math.random() < .6)
                    dust(S, x - m * r0 * .5, y + r0 * .8, m > 0 ? Math.PI : 0, .6, 1, 170, 24);
                if (Math.random() < .3)
                    chips(S, x, y + r0 * .8, m > 0 ? Math.PI * 1.15 : -.15 * Math.PI, .4, 1, 200, ['#d9d2c6', '#6d675f', ''], 3.4);
            }
            const g = S.lo, off = part(z, 1000, 1450), a = Math.min(from, x), b = Math.max(from, x);
            if (off < 1 && b > a)
                for (let i = 0; i < 3; i++) {
                    g.beginPath();
                    g.moveTo(a, y0 + r * .8 + (i - 1) * 9 + 6);
                    g.lineTo(b, y0 + r * .8 + (i - 1) * 9 + 6);
                    g.strokeStyle = `rgba(243, 232, 210, ${.26 * (1 - off)})`;
                    g.lineWidth = i === 1 ? 5 : 2;
                    g.stroke();
                }
            one('hit', u >= 0, () => { var _a, _b; S.hop(x0, y0, 2); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.5, m * .8); kick(S, c.dice, { h: 60, dx: m * Math.min(120, S.w * .26), turn: m * .5, spin: m, dur: .7 }); chips(S, x0 - m * R, y0, m > 0 ? 0 : Math.PI, 1, 18, 500, ['#d9d2c6', '#6d675f', ''], 6); dust(S, x0 - m * R, y0 + r * .6, 0, Math.PI, 18, 360, 34); });
            return undefined;
        });
    },
    'feats-lifeblood'(c) {
        const { S } = c, one = once(), k = wideOf(S), END = 1900;
        carry(c, { trail: .3, hit: .5 });
        let O = [], tx = 0, ty = 0, x0 = 0, y0 = 0;
        act(c, END, 0, ({ z, dt, fx, fy, R, r }) => {
            one('go', true, () => { O = others(c).filter((d) => d.die.state === 'rest' || d.die.state === 'move'); const h = O.length ? heap(O) : null; tx = h ? h.X : S.w * .5; ty = h ? h.Y : -40; x0 = fx; y0 = fy; });
            const D = Math.hypot(tx - x0, ty - y0) || 1, A = Math.atan2(ty - y0, tx - x0) + Math.PI / 2, W = Math.max(170 * k, R * 2 + 40 * k), l = c.dice.slice(0, 4).map((d) => clamp(.5 + ((d.x - x0) * Math.cos(A) + (d.y - y0) * Math.sin(A)) / W, .1, .9)), hd = both(part(z, 180, 900)) * 1.12, tl = both(part(z, 1050, 1750)) * 1.2, g = S.lo;
            if (z > 150 && tl < 1.2)
                at(g, x0, y0, A, 1, 1, () => { var _a, _b, _c; return put(g, FLOW, -W / 2, -D, W, D, 1.25, { t: z / 1000, SX: [l[0], (_a = l[1]) !== null && _a !== void 0 ? _a : 0, (_b = l[2]) !== null && _b !== void 0 ? _b : 0, (_c = l[3]) !== null && _c !== void 0 ? _c : 0], N: l.length, HD: hd, TL: tl, BK: 0, ...FLUX.blood }); });
            S.light(g, tx, Math.max(0, ty), 120 * k, .4 * hold(z, 760, 960, 1300, 1700), '255, 70, 60');
            for (const d of c.dice) {
                S.light(g, d.x, d.y, 70 * k, .5 * hold(z, 0, 220, 900, 1400), '230, 40, 50');
                if (z > 150 && z < 1000)
                    for (let i = often(9, dt); i--;)
                        S.dot('d', d.x + rnd(-r, r) * .6, d.y - r * .6, rnd(-60, 60), rnd(-150, -40), { c: ['#ff9a8c', '#a01024'], r: rnd(1.4, 3), life: .5, fall: 420 });
            }
            one('hop', z > 60, () => kick(S, c.dice, { h: 9, turn: .12 }));
            one('give', z > 900, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .5); for (const d of O) {
                kick(S, [d], { h: 16, turn: .2 });
                for (let i = 6; i--;)
                    S.puff('necro', d.x, d.y, rnd(-160, 160), rnd(-160, 60), 9, rnd(24, 40), rnd(.4, .7), {});
            } });
            return undefined;
        });
    },
    'feats-thrust'(c) {
        const { S } = c, one = once(), k = wideOf(S), Ln = 210 * k, NEAR = 460, STAB = 860;
        let m = 0;
        carry(c, { trail: .1, hit: .3 });
        act(c, 1500, 600, ({ z, t, fx, fy, r }) => {
            if (!m)
                m = room(S, fx);
            const lean = Math.acos(clamp(((m > 0 ? fx : S.w - fx) - 16) / (Ln + r + 40 * k), .2, .98)), A = m > 0 ? -lean : Math.PI + lean, come = out(part(z, 0, NEAR), 2.2), stab = inn(part(z, STAB, STAB + 55), 1.5), back = inn(part(z, 1080, 1480), 1.6), D = mix(S.h, 40 * k, come) * (1 - stab) + back * S.h, breath = 1.6 * Math.sin(z / 60) * (1 - stab), tx = fx - Math.cos(A) * (r * .72 + D + breath), ty = fy - Math.sin(A) * (r * .72 + D + breath);
            const aim = hold(z, NEAR, NEAR + 200, STAB - 40, STAB + 60), g = S.lo;
            if (aim > 0) {
                const l = g.createLinearGradient(tx, ty, fx, fy);
                l.addColorStop(0, `rgba(255, 238, 196, ${.9 * aim})`);
                l.addColorStop(1, `rgba(255, 238, 196, ${.25 * aim})`);
                g.strokeStyle = l;
                g.lineWidth = 1.6;
                g.beginPath();
                g.moveTo(tx, ty);
                g.lineTo(fx, fy);
                g.stroke();
                S.light(S.hi, tx, ty, 22 * k * aim, .8 * aim, '255, 240, 205');
            }
            at(S.hi, tx, ty, A, 1, m, () => { S.hi.translate(-Ln, 0); blade(S.hi, Ln, 'steel', 0, t); });
            one('stab', z >= STAB + 50, () => { var _a, _b; S.hop(fx, fy, 1.3); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1, m * .8); kick(S, c.dice, { h: 5, dx: Math.cos(A) * 34, dy: Math.sin(A) * 34, turn: 0, dur: .3 }); const x = fx - Math.cos(A) * r * .7, y = fy - Math.sin(A) * r * .7; spray(S, x, y, A + Math.PI, .35, 26, 520, 'steel'); spray(S, x, y, A, .12, 14, 700, 'gold'); });
            return undefined;
        });
    },
    'feats-order'(c) {
        const { S } = c, one = once(), k = wideOf(S), Ln = 178 * k, TAP = 420, HIT = 960;
        let m = 0;
        carry(c, { trail: .1, hit: .3 });
        act(c, 1450, 420, ({ z, t, fx, fy, r }) => {
            if (!m)
                m = room(S, fx);
            const A = Math.PI * .5 - m * .75, B = m > 0 ? Math.PI + .14 : -.14, far = Math.hypot(S.w, S.h) * .6 + Ln, D1 = mix(far, 0, out(part(z, 0, TAP), 2)) + 12 * k * Math.sin(part(z, TAP + 60, TAP + 260) * Math.PI) + inn(part(z, 1080, 1400), 1.6) * far, D2 = mix(far, 0, inn(part(z, HIT - 240, HIT), 1.5)) + inn(part(z, HIT + 150, HIT + 440), 1.5) * far;
            const put1 = (a, d, e) => at(S.hi, fx - Math.cos(a) * (r * .8 + d), fy - Math.sin(a) * (r * .8 + d), a, 1, e, () => { S.hi.translate(-Ln, 0); blade(S.hi, Ln, 'steel', 0, t); });
            put1(A, D1, -m);
            if (z > HIT - 240 && D2 < far)
                put1(B, D2, m);
            one('tap', z >= TAP, () => { var _a, _b; S.hop(fx, fy, .7); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .35); kick(S, c.dice, { h: 5, turn: .06, dur: .2 }); spray(S, fx - Math.cos(A) * r * .8, fy - Math.sin(A) * r * .8, A + Math.PI, .8, 14, 260, 'gold'); });
            const call = part(z, TAP, HIT - 160);
            if (call > 0 && call < 1) {
                const g = S.lo, q = out(call, 1.4), x1 = fx - Math.cos(B) * mix(r, S.w * .55, q), y1 = fy - Math.sin(B) * mix(r, S.w * .55, q), l = g.createLinearGradient(fx, fy, x1, y1);
                l.addColorStop(0, 'rgba(255, 220, 140, 0)');
                l.addColorStop(1, `rgba(255, 226, 150, ${.9 * (1 - call * .5)})`);
                g.strokeStyle = l;
                g.lineWidth = 3;
                g.lineCap = 'round';
                g.beginPath();
                g.moveTo(fx, fy);
                g.lineTo(x1, y1);
                g.stroke();
                S.light(g, x1, y1, 30 * k, .6 * (1 - call), '255, 220, 140');
            }
            one('hit', z >= HIT, () => { var _a, _b; S.hop(fx, fy, 1.6); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.1, Math.cos(B) * .7); kick(S, c.dice, { h: 13, dx: Math.cos(B) * 54, turn: -m * .4, dur: .46 }); spray(S, fx - Math.cos(B) * r * .8, fy, B + Math.PI, 1, 34, 560, 'steel'); });
            return undefined;
        });
    },
    'feats-rose'(c) {
        const { S } = c, one = once(), k = wideOf(S);
        carry(c, { trail: .1, hit: .1 });
        const N = 26, L = Array.from({ length: N }, (_, i) => ({ a: i * 2.4 + rnd(-.2, .2), D: rnd(150, 250) * k, d: i * 26, r: rnd(8, 13) * k, s: rnd(0, 6), v: rnd(2.6, 4), got: false }));
        act(c, 1750, 620, ({ z, fx, fy, R }) => {
            let n = 0;
            for (const p of L) {
                const q = part(z, p.d, p.d + 820);
                if (q <= 0)
                    continue;
                if (q >= 1) {
                    n++;
                    if (!p.got) {
                        p.got = true;
                        if (n % 3 === 0)
                            kick(S, c.dice, { h: 2.5, turn: n % 2 ? .04 : -.04, dur: .12 });
                        S.puff('heal', fx + rnd(-8, 8), fy + rnd(-8, 8), 0, -20, 8, 22, .4, { add: true, a: .16 });
                    }
                    continue;
                }
                const w = both(q), a = p.a + w * p.v, d = mix(p.D, 4, inn(w, 1.7)), x = fx + Math.cos(a) * d, y = fy + Math.sin(a) * d * .74 - 46 * k * Math.sin(w * Math.PI);
                at(S.hi, x, y, a + 1.2 + Math.sin(z / 160 + p.s) * .7, 1 - .55 * part(q, .8, 1), 1 - .55 * part(q, .8, 1), () => { S.hi.globalAlpha *= part(q, 0, .16); petal(S.hi, p.r, Math.abs(Math.sin(z / 230 + p.s))); });
            }
            const w = n / N * (1 - part(z, 1500, 1750));
            S.light(S.lo, fx, fy, R + 84 * k, .5 * w, '255, 150, 150');
            one('hop', z > 1490, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .3); kick(S, c.dice, { h: 24, turn: .12, dur: .42 }); spray(S, fx, fy, -Math.PI / 2, 1.5, 26, 280, 'heal', { fall: 80, life: .7 }); });
            return undefined;
        });
    },
    'feats-stasis'(c) {
        const { S } = c, one = once(), k = wideOf(S), STOP = 210, FREE = 1180;
        carry(c, { trail: .3, hit: 0 });
        const L = Array.from({ length: 74 }, (_, i) => { const a = rnd(0, TAU), v = rnd(.25, 1); return { a, v, big: i % 5 === 0, r: i % 5 === 0 ? rnd(6, 12) : rnd(1.2, 2.6), rot: rnd(0, 6), spin: rnd(-9, 9), h: rnd(20, 74), pts: Array.from({ length: 5 }, (_, j) => ([Math.cos(j / 5 * TAU + rnd(-.3, .3)), Math.sin(j / 5 * TAU + rnd(-.3, .3)) * .72])) }; });
        act(c, 1650, 0, ({ z, fx, fy, R, r }) => {
            const T = z < STOP ? z : z < FREE ? STOP + (z - STOP) * .012 : STOP + 12 + (z - FREE), still = hold(z, STOP - 40, STOP + 80, FREE - 40, FREE + 60), g = S.hi, FAR = 176 * k, off = part(z, FREE + 220, 1650);
            one('hit', true, () => { var _a, _b; S.hop(fx, fy, 1.8); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.2); crack(S, fx, fy + r * .5, { n: 9, len: 96, ms: 1500, w: 2, hot: '150, 190, 255' }); });
            S.light(S.lo, fx, fy, R + 130 * k, .34 * still, '176, 206, 255');
            for (const p of L) {
                const u = Math.min(T, STOP + 12) / STOP, d = R * .5 + FAR * p.v * out(clamp(u / 1.1), 1.8), fall = part(z, FREE, FREE + 330), up = p.h * k * out(clamp(u), 1.6) * (1 - inn(fall, 2)), x = fx + Math.cos(p.a) * d, y = fy + Math.sin(p.a) * d * .8 - up, al = (1 - off) * (p.big ? 1 : 1 - .5 * fall);
                if (p.big)
                    at(g, x, y, p.rot + p.spin * T / 1000, p.r * k * .9, p.r * k * .9, () => { g.globalAlpha *= al; trace(g, p.pts); g.closePath(); g.fillStyle = '#b9b3c4'; g.fill(); g.beginPath(); g.moveTo(...p.pts[0]); g.lineTo(...p.pts[1]); g.lineTo(...p.pts[2]); g.lineTo(0, 0); g.closePath(); g.fillStyle = '#f2efe8'; g.fill(); });
                else {
                    const l = 7 + 24 * p.v * (1 - fall), ca = Math.cos(p.a), sa = Math.sin(p.a) * .8;
                    g.strokeStyle = `rgba(${still > .3 ? '206, 226, 255' : '255, 226, 170'}, ${al})`;
                    g.lineWidth = p.r;
                    g.lineCap = 'round';
                    g.beginPath();
                    g.moveTo(x - ca * l, y - sa * l);
                    g.lineTo(x, y);
                    g.stroke();
                }
                if (still > .2) {
                    S.lo.fillStyle = `rgba(214, 230, 255, ${.28 * still})`;
                    S.lo.beginPath();
                    S.lo.ellipse(x, y + up + 3, p.r * (p.big ? .9 : 1.6), p.r * (p.big ? .4 : .7), 0, 0, TAU);
                    S.lo.fill();
                }
            }
            one('fall', z >= FREE + 300, () => { var _a, _b; S.hop(fx, fy, 1); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7); kick(S, c.dice, { h: 7, turn: .1 }); for (const p of L)
                if (p.big) {
                    const d = R * .5 + FAR * p.v;
                    dust(S, fx + Math.cos(p.a) * d, fy + Math.sin(p.a) * d * .8, 0, Math.PI, 2, 90, 14);
                } });
            return undefined;
        });
    },
    'feats-avarice'(c) {
        const { S } = c, one = once(), k = wideOf(S), GULP = 1000;
        carry(c, { trail: .4, hit: .4 });
        const L = [-2.95, -2.05, -1.1, -.2].map((a, i) => ({ a: a + rnd(-.12, .12), d: i * 70, D: rnd(190, 240) * k, s: rnd(.2, .4) }));
        act(c, 2300, 420, ({ z, dt, fx, fy, R, r }) => {
            const g = S.lo;
            for (const p of L) {
                const hd = both(part(z, p.d, p.d + 560)) * 1.12, tl = inn(part(z, p.d + 420, GULP), 1.5) * 1.15;
                if (hd > 0 && tl < 1.15)
                    at(g, fx, fy, p.a - Math.PI / 2, 1, 1, () => put(g, FLOW, -65 * k, 0, 130 * k, p.D, .8, { t: z / 1000 + p.d, SX: [p.s, 1 - p.s, 0, 0], N: 2, HD: hd, TL: tl, BK: 0, ...FLUX.soul }));
            }
            S.light(g, fx, fy, R + 70 * k, .55 * hold(z, 300, 900, GULP, 1500), '110, 220, 150');
            one('gulp', z > GULP, () => { var _a, _b; S.hop(fx, fy, 1.2); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6); kick(S, c.dice, { h: 15, turn: -.2 }); });
            const hd = both(part(z, GULP + 40, GULP + 640)) * 1.12, tl = both(part(z, GULP + 640, 2250)) * 1.2, y0 = fy + r * .7, W = 270 * k, D = Math.max(200, S.h - y0);
            if (hd > 0 && tl < 1.2)
                put(g, FLOW, fx - W / 2, y0, W, D, .7, { t: z / 1000, SX: [.14, .86, 0, 0], N: 2, HD: hd, TL: tl, BK: 1, ...FLUX.gold });
            if (z > GULP && z < GULP + 420)
                for (let i = often(26, dt); i--;)
                    S.dot('d', fx + rnd(-r, r) * .5, y0, rnd(-90, 90), rnd(-60, 40), { c: ['#fff0b8', '#d9921c'], r: rnd(1.4, 3), life: .5, fall: 620 });
            S.light(g, fx, S.h, 180 * k, .45 * hold(z, GULP + 420, GULP + 700, 1950, 2250), '255, 200, 90');
            return undefined;
        });
    },
};
export const DEEDS = {
    'protective-ward'(S, { dice }) {
        let on = -1, m = 0;
        const one = once(), HIT = 560, k = wideOf(S);
        let p = null;
        S.run((t, dt) => {
            if (on < 0) {
                const b = bed(S, dice);
                if (b.ms > 60)
                    return t > 4000 ? false : undefined;
                on = S.now + laid(S) - 500;
                m = room(S, b.X);
            }
            if (S.now < on)
                return undefined;
            if (S.now - on < 560)
                p = heap(dice);
            const s = S.now - on;
            if (s > 1700 || !p)
                return false;
            const { X, Y, r, R } = p, HH = 150 * k, top = Math.max(4, Y - R - 118 * k), cy = HH * .36, sag = 46 * k * (s < HIT ? 0 : out(part(s, HIT, HIT + 170), 2) * (1 - both(part(s, HIT + 230, HIT + 420))) - .28 * ring(s - HIT - 420, 120, 60) * (s > HIT + 420 ? 1 : 0)), open = out(part(s, 0, 420), 2), a = 1 - part(s, 1350, 1700), hx = X + 6;
            put(S.hi, CLOTH, 0, top, S.w, HH, 1.25, { t: s / 1000, C: [hx, cy], SAG: Math.max(-14, sag), T0: open * 1.1, AL: a * .97 });
            const y1 = top + cy - 16 * k + Math.max(0, sag), fly = inn(part(s, HIT - 250, HIT), 1.6), back = part(s, HIT + 320, HIT + 760), x = s < HIT + 320 ? mix(hx + m * 170 * k, hx, fly) : hx - m * back * S.w * .8, y = s < HIT ? mix(-50, y1, fly) : s < HIT + 320 ? y1 : y1 - Math.sin(clamp(back * 1.1) * Math.PI * .5) * (y1 + 60);
            if (s > HIT - 250 && back < 1) {
                S.light(S.hi, x, y, 46 * k, .4, '255, 110, 40');
                chunk(S.hi, x, y, 25 * k, 1, [s / 260, s / 190, 0], 5, s);
                for (let i = often(50, dt); i--;)
                    S.spark(x, y, rnd(-90, 90), rnd(-90, 90), 'fire', { life: .3, fall: 0 });
            }
            one('hit', s >= HIT, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .8); kick(S, dice, { h: 3, turn: .06 }); });
            one('off', s >= HIT + 320, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .4); spray(S, hx, y1, -Math.PI / 2, 1.3, 30, 460, 'gold'); kick(S, dice, { h: 12, turn: m * .1 }); });
            S.light(S.lo, X, Y, R + 90, .3 * a * open, '236, 240, 255');
            void r;
            return undefined;
        });
    },
    'soothe-pain'(S, { dice }) {
        let on = -1;
        const one = once(), k = wideOf(S), N = 8;
        let p = null;
        const L = Array.from({ length: N }, (_, i) => ({ w: root(aside((i + rnd(.15, .85)) / N), rnd(86, 138) * k, .5), T: 640 + i * 95 })).sort(() => rnd(-1, 1));
        L.forEach((l, i) => { l.T = 640 + i * 95; });
        S.run((t, dt) => {
            if (on < 0) {
                const b = bed(S, dice);
                if (b.ms > 60)
                    return t > 4000 ? false : undefined;
                on = S.now + laid(S);
            }
            if (S.now < on)
                return undefined;
            p || (p = heap(dice));
            const s = S.now - on;
            if (s > 1950 || !p)
                return false;
            const { X, Y, R } = p, g = S.lo, q = out(part(s, 0, 360), 2);
            L.forEach((c, i) => {
                const end = c.w[0].l[9], x = end[0] * .62, y = end[1] * .62, u = s - c.T, cool = part(u, 0, 380), pulse = 1 + .2 * Math.sin(s / 70 + i);
                g.save();
                g.translate(X, Y);
                for (const { l, at: d } of c.w) {
                    const v = cutOf(l, 0, clamp((q - d) / (1 - d))), b = d ? .6 : 1;
                    vein(g, v, 8 * b * pulse, 1, `rgba(${mix(214, 255, cool)}, ${mix(28, 214, cool)}, ${mix(24, 150, cool)}, ${.5 * (1 - part(u, 160, 620))})`);
                    vein(g, v, 3 * b, .6, `rgba(255, ${mix(150, 244, cool)}, ${mix(110, 214, cool)}, ${.95 * (1 - part(u, 220, 700))})`);
                }
                g.restore();
                const f = inn(part(u, -340, 0), 1.7);
                if (u > -340 && u < 0) {
                    const px = X + x, py = mix(-20, Y + y, f), h = S.hi, rr = 8 * k, l = h.createRadialGradient(px - rr * .3, py - rr * .2, 1, px, py, rr);
                    l.addColorStop(0, '#fffbe6');
                    l.addColorStop(.5, '#ffd36a');
                    l.addColorStop(1, '#d98a22');
                    h.fillStyle = l;
                    h.beginPath();
                    h.moveTo(px, py - rr * 2.4);
                    h.bezierCurveTo(px + rr * .5, py - rr, px + rr, py - rr * .5, px + rr, py);
                    h.arc(px, py, rr, 0, Math.PI);
                    h.bezierCurveTo(px - rr, py - rr * .5, px - rr * .5, py - rr, px, py - rr * 2.4);
                    h.fill();
                    S.light(h, px, py, 26 * k, .5, '255, 206, 110');
                }
                one('d' + i, u >= 0, () => { for (let j = 9; j--;)
                    S.dot('d', X + x, Y + y, rnd(-150, 150), rnd(-220, -40), { c: ['#fff3c4', '#eda836'], r: rnd(1.4, 3), life: rnd(.3, .6), fall: 620 }); for (let j = 4; j--;)
                    S.puff('fog', X + x, Y + y, rnd(-40, 40), rnd(-90, -30), 7, rnd(20, 34), rnd(.5, .8), { a: .45 }); kick(S, dice, { h: 2, turn: i % 2 ? .04 : -.04, dur: .12 }); });
            });
            one('calm', s > 1480, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .3); kick(S, dice, { h: 20, turn: .1, dur: .42 }); spray(S, X, Y, -Math.PI / 2, 1.5, 24, 260, 'gold', { fall: 60, life: .7 }); });
            S.light(g, X, Y, R + 100 * k, .5 * hold(s, 900, 1480, 1560, 1950), '255, 214, 130');
            void dt;
            return undefined;
        });
    },
};
export function deed(S, o) { return o.dice.length && Object.hasOwn(DEEDS, o.e.of) ? DEEDS[o.e.of](S, o) : undefined; }
export const LESS = Object.keys(DEEDS);
export const DEED = ['aberrant-surge', 'commanding-rally'];
export const BOOK = {
    'chef-meal': ['feats-meal'], 'telekinetic-reprisal': ['feats-gems'], 'aberrant-surge': ['feats-surge', { m: 'psy' }], 'searing-ignition': ['feats-ignite'], 'frigid-retaliation': ['feats-rime'], 'stone-throw': ['feats-boulder'],
    ...Object.fromEntries(Object.keys(GIANT).map((k) => [`giant-strike-${k}-use`, (['feats-giant', { k }])])),
    'life-channel': ['feats-lifeblood', { m: 'necro' }], 'precise-strike-hit': ['feats-thrust', { m: 'pierce' }], 'commanding-rally': ['feats-order', { m: 'slash' }], 'bolstering-rally': ['feats-rose', { m: 'heal', bare: 1 }], 'stasis-strike': ['feats-stasis'], 'grasp-of-avarice': ['feats-avarice'],
};
