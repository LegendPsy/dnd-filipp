// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/cleric2.js
import { both, inn, mix, out, part, press, rnd, warm } from '../kit.js';
import { foe, round, some } from '../holds/first.js';
import { calm } from './calm.js';
import { often, timed, times } from './circle1-draw.js';
import { spear } from './ranger-draw.js';
import { cards, dust, go, hump, near, on, roomy, tone } from './spells3a-kit.js';
import { crumble, jolt, spring } from './fighter-draw.js';
import { fan, hop01, lift, over, thump } from './fighter-kit.js';
import * as mage from './cleric2-mage.js';
import { arcAt, ash, at, bell, blade, braid, clamp, cord, cracks, DARK, DIPPER, gavel, grille, ink, LAW, links, nightView, plume, poly, rod, same, spindle, star, stocks, stone, stood, TAU, tread } from './cleric2-draw.js';
const GRIT = ['#a9aea6', '#565c58', ''];
const above = (w, y, f) => { const g = w.hi; g.save(); g.beginPath(); g.rect(-50, -400, w.S.w + 100, y + 400); g.clip(); f(); g.restore(); };
export const eyesOfTheGrave = timed((w) => {
    const { S, F, hi: g, me, view: v, k, f } = w, END = 2300, V = .52 * f, s = 13 * k, RX = 96 * k, RY = 66 * k, BACK = [1780, 2160];
    const walk = [[-56, -1], [-27, 1], [2, -1], [31, 1], [39, -1]].map(([x, m], i) => ({ x: x * k, y: m * 12 * k, m: -m, T: 250 + i * 155 + (i > 3 ? 40 : 0) }));
    const all = some(w, 24), one = all[0], two = all.find((p) => Math.hypot(p.x - one.x, p.y - one.y) > RY * 2.1 && Math.abs(p.x - one.x) > RY * 1.4);
    const men = (two ? [one, two] : [one]).map((p, i) => { const D = Math.hypot(p.x - me.x, p.y - me.y) || 1, a = Math.atan2(me.y - p.y, me.x - p.x), c = Math.abs(Math.cos(a)) * RX + Math.abs(Math.sin(a)) * RY; return { p, a, x: clamp(p.x, v.l + c, v.l + v.w - c), y: p.y, T: 60 + D / V + i * 60, bed: ash(RX, RY), deep: new Set() }; });
    const dip = (m, t) => walk.reduce((q, n) => q + 3 * hump(t, m.T + n.T, m.T + n.T + 130), 0);
    return { ms: END - 150, begin() { press(S, me.el, .7); for (const m of men)
            go(w, m.p, m.T, m.T + 1300, (t) => ({ y: dip(m, t) }), 60); }, step(t) {
            const R = t * V;
            if (t < 900)
                for (let i = times(5 * f); i--;) {
                    const a = rnd(0, TAU), r = R + rnd(-26, 8);
                    F.puff('dust', me.x + Math.cos(a) * r, me.y + Math.sin(a) * r, Math.cos(a) * V * 700, Math.sin(a) * V * 700, 9 * k, rnd(20, 40) * k, rnd(.35, .7), { a: .55, lo: true });
                }
            for (const m of men) {
                const got = t - m.T, q = part(got, 0, 260), X = Math.cos(m.a), Y = Math.sin(m.a);
                if (got <= 0)
                    continue;
                const spot = (x, y) => ([m.x + x * X - y * Y, m.y + x * Y + y * X]);
                if (q < 1)
                    for (let i = times(2); i--;) {
                        const [x, y] = spot(rnd(-1, 1) * RX, rnd(-1, 1) * RY);
                        F.puff('dust', x, y, -X * rnd(20, 90), -Y * rnd(20, 90), 8 * k, rnd(16, 30) * k, rnd(.3, .5), { a: .5 });
                    }
                for (const n of walk) {
                    const z = part(got, n.T, n.T + 60);
                    if (z <= 0 || got > n.T + 130)
                        continue;
                    if (!m.deep.has(n)) {
                        tread(m.bed, n.x, n.y, s, n.m, z);
                        if (z >= 1)
                            m.deep.add(n);
                    }
                    if (often(.5)) {
                        const [x, y] = spot(n.x + rnd(-.8, .8) * s, n.y);
                        F.puff('dust', x, y, rnd(-50, 50), rnd(-50, 50), 3 * k, rnd(8, 14) * k, rnd(.2, .4), { a: .6 });
                    }
                }
                const e = part(t, BACK[0], BACK[1]), front = mix(-1.3, 1.1, both(e)) * RX;
                if (e >= 1)
                    continue;
                if (e > 0) {
                    const b = m.bed.g, l = b.createLinearGradient(front - RX * .1, 0, front + RX * .3, 0);
                    l.addColorStop(0, 'rgba(0, 0, 0, 1)');
                    l.addColorStop(1, 'rgba(0, 0, 0, 0)');
                    b.save();
                    b.globalCompositeOperation = 'destination-out';
                    b.fillStyle = l;
                    b.fillRect(-RX - 2, -RY - 2, front + RX * .3 + RX + 2, RY * 2 + 4);
                    b.restore();
                    const D = Math.hypot(me.x - m.x, me.y - m.y);
                    for (let i = times(2.4); i--;) {
                        const [x, y] = spot(front + rnd(0, .3) * RX, rnd(-.8, .8) * RY);
                        F.puff('dust', x, y, X * D * 1.9, Y * D * 1.9, 5 * k, rnd(10, 22) * k, rnd(.3, .5), { a: .55 });
                    }
                }
                g.save();
                g.globalAlpha = both(q);
                g.translate(m.x, m.y + dip(m, t));
                g.rotate(m.a);
                g.drawImage(m.bed.c, -RX, -RY, RX * 2, RY * 2);
                g.restore();
            }
        } };
});
export const pathToTheGrave = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = roomy(w, 52 * k, 150), D = Math.hypot(p.x - me.x, p.y - me.y) || 1, X = (p.x - me.x) / D, Y = (p.y - me.y) / D, n = Math.max(3, Math.round(D / (44 * k))), STEP = 96, UP = 80 + n * STEP, CRACK = UP + 330, DOWN = CRACK + 620, END = DOWN + 420;
    const list = Array.from({ length: n }, (_, i) => { const u = (i + .7) / (n + .5), m = i % 2 ? 1 : -1; return { x: me.x + X * D * u - Y * m * 12 * k, y: me.y + Y * D * u + X * m * 12 * k + 12 * k, T: 60 + i * STEP, r: (same(i + 3) - .5) * .3, set: false }; });
    let up = false, hit = false;
    const H = 60 * k, W = 46 * k, side = X > 0 ? 1 : -1;
    return { ms: END - 60, begin() { press(S, me.el, .5); if (p.el !== me.el)
            go(w, p, UP, END, (t) => { const q = spring(part(t, UP + 60, CRACK - 60)) * (1 - both(part(t, DOWN, END - 60))), h = jolt(t, CRACK, 90, 22); return { x: side * 2.5 * h, y: 8 * q, r: side * (2.6 * q + 1.2 * h), sy: 1 - .05 * q }; }, 60); }, step(t) {
            for (const [i, s] of list.entries()) {
                const q = out(part(t, s.T, s.T + 130), 2), back = inn(part(t, DOWN + i * 34, DOWN + 190 + i * 34));
                if (q <= 0 || back >= 1)
                    continue;
                const over1 = 1 + .18 * jolt(t, s.T + 130, 60, 22);
                at(g, s.x, s.y, s.r, 1, q * (1 - back) * over1, () => stone(g, 29 * k, 34 * k, i + 2));
                if (!s.set && t > s.T + 60) {
                    s.set = true;
                    for (let j = 7; j--;)
                        F.shard(s.x + rnd(-10, 10) * k, s.y, rnd(-110, 110), rnd(-60, 60), rnd(1.4, 3.2) * k, GRIT, { vz: rnd(100, 260), life: rnd(.3, .55) });
                    F.puff('dust', s.x, s.y, 0, -14, 6 * k, 20 * k, .4, { a: .6 });
                }
            }
            const rise = out(part(t, UP, UP + 240), 2.4) * (1 - inn(part(t, DOWN + 60, END - 90))), lit = part(t, CRACK - 60, CRACK + 60) * (1 - part(t, DOWN - 100, DOWN + 80));
            if (rise > 0)
                above(w, p.t + 3, () => at(g, p.x + side * p.w * .16, p.t + 5 + H * (1 - rise), side * .05, 1, 1, () => stone(g, W, H, 1, lit)));
            if (!up && t > UP + 40) {
                up = true;
                dust(w, p.x + side * p.w * .16, p.t + 2, W * .6, 10);
                for (let i = 12; i--;)
                    F.shard(p.x + side * p.w * .16 + rnd(-20, 20) * k, p.t, rnd(-160, 160), rnd(-120, 0), rnd(1.6, 3.8) * k, GRIT, { vz: rnd(120, 300) });
            }
            if (!hit && t >= CRACK) {
                hit = true;
                thump(w, p, 6, me);
                fan(w, p.x + side * p.w * .1, p.t + 6, Math.PI / 2, 1.2, 12, 220);
            }
            if (t > CRACK) {
                const q = out(part(t, CRACK, CRACK + 170), 2), off = part(t, DOWN, DOWN + 260), h = spring(part(t, UP + 60, CRACK - 60)) * (1 - both(part(t, DOWN, END - 60)));
                if (off < 1)
                    on(g, p, { y: 8 * h, r: side * 2.6 * h }, () => { g.beginPath(); g.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 9); g.clip(); g.globalAlpha = 1 - off; const pts = [[side * .16, -.5], [side * .1, -.26], [side * .22, -.08], [side * .02, .1], [side * .1, .3], [side * -.02, .5]].map(([x, y]) => [x * p.w, y * p.h]), m = Math.max(2, Math.ceil(q * pts.length)); for (const [lw, c, dx] of ([[6.4 * k, 'rgba(8, 12, 10, .85)', 0], [2.2 * k, '#c9ffd6', 0], [1.2, 'rgba(255, 255, 255, .5)', 3.4 * k]])) {
                        g.save();
                        g.translate(dx, 0);
                        poly(g, pts.slice(0, m));
                        g.strokeStyle = c;
                        g.lineWidth = lw;
                        g.lineJoin = 'miter';
                        g.stroke();
                        g.restore();
                    } });
            }
        } };
});
export const sentinel = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = roomy(w, 30 * k, 140), a = .62, W = p.w * 1.08, H = p.h + 26 * k, low = p.t + p.h + 5 * k, DROP = [110, 330], HIT = 440, PULL = 1150, END = 1620, L = Math.min(p.w * .95, 128 * k), C = Math.cos(a), N = Math.sin(a), gap = 15 * k, tip = ([p.x - p.w * .1, p.y + 2]), far = Math.max((tip[1] + 60) / N, (tip[0] + 60) / C) + L * .3, n = Math.max(4, Math.round(W / (26 * k)));
    let shut = false, hit = false;
    const Yg = (t) => mix(v.t - 30 * k, low, inn(over(t, DROP), 1.9)) - 5 * k * Math.abs(jolt(t, DROP[1], 70, 30)) - inn(part(t, PULL, END - 60), 1.7) * (low - v.t + 60 * k);
    return { ms: END - 100, begin() { go(w, me, 0, 480, (t) => ({ y: 9 * hump(t, 0, 430), sy: 1 - .05 * hump(t, 0, 430) })); if (p.el !== me.el)
            go(w, p, HIT, HIT + 560, (t) => { const h = jolt(t, HIT, 90, 26); return { x: C * 6 * h, y: N * 6 * h, r: 1.4 * h }; }); }, step(t) {
            const y = Yg(t), rat = 2.4 * jolt(t, HIT, 160, 13);
            const fly = inn(part(t, 0, HIT), 1.25), d = (1 - fly) * far, lance = (x, yy, r, from, to) => at(g, x, yy, r, 1, 1, () => { g.beginPath(); g.rect(-L * to, -40, L * (to - from) + 40, 80); g.clip(); spear(g, L, 7 * k); });
            const A = ([tip[0] - C * d + N * gap, tip[1] - N * d - C * gap]), B = ([tip[0] - C * d - N * gap * .3, tip[1] - N * d + C * gap * .3]);
            if (t < HIT)
                for (const q of [A, B]) {
                    F.lo.lineCap = 'round';
                    for (const [lw, c, z] of ([[9 * k, 'rgba(255, 96, 70, .3)', 1.5], [3.4 * k, 'rgba(255, 214, 190, .6)', 1.2]])) {
                        g.beginPath();
                        g.moveTo(q[0] - C * L, q[1] - N * L);
                        g.lineTo(q[0] - C * L * (1 + z * fly), q[1] - N * L * (1 + z * fly));
                        g.strokeStyle = c;
                        g.lineWidth = lw;
                        g.lineCap = 'round';
                        g.stroke();
                    }
                    lance(q[0], q[1], a, 0, 1);
                }
            const drop = Math.max(0, t - PULL + 60) / 1000, wob = .05 * jolt(t, HIT, 150, 20);
            if (t >= HIT && drop < .6)
                lance(B[0] + 5 * k, B[1] + 4 * k + drop * drop * 2600, a + wob + drop * 1.4, 0, 1);
            if (y > v.t - 20 * k) {
                for (const m of [-1, 1]) {
                    const c = [[p.x + m * W * .34 + rat, -20], [p.x + m * W * .34 + rat, y - H + 4]];
                    if (c[1][1] > 0)
                        links(g, c[0][0], c[0][1], c[1][1], 4.4 * k);
                }
                at(g, p.x + rat, y, 0, 1, 1, () => grille(g, W, H, n));
            }
            if (t >= HIT && drop < .6) {
                g.save();
                g.beginPath();
                g.moveTo(B[0] - C * 24 * k + 200, B[1] - N * 24 * k - 320);
                g.lineTo(B[0] - C * 24 * k - 200, B[1] - N * 24 * k + 320);
                g.lineTo(-300, 900);
                g.lineTo(-300, -400);
                g.closePath();
                g.clip();
                lance(B[0] + 5 * k, B[1] + 4 * k + drop * drop * 2600, a + wob + drop * 1.4, 0, 1);
                g.restore();
            }
            if (t >= HIT) {
                const s = (t - HIT) / 1000;
                if (s < .75) {
                    at(g, A[0] - 8 * k + 210 * k * s, A[1] - 150 * k * s + 1300 * s * s, a + s * 13, 1, 1, () => { g.beginPath(); g.rect(-L * .4, -40, L, 80); g.clip(); spear(g, L, 7 * k); });
                    at(g, A[0] - C * L * .4 - 260 * k * s, A[1] - N * L * .4 - 190 * k * s + 1300 * s * s, a - s * 8, 1, 1, () => { g.translate(L * .4, 0); g.beginPath(); g.rect(-L * 1.2, -40, L * .8, 80); g.clip(); spear(g, L, 7 * k); });
                }
            }
            if (!shut && t >= DROP[1]) {
                shut = true;
                thump(w, p, 11, me);
                dust(w, p.x, low, W * .5, 14);
            }
            if (!hit && t >= HIT) {
                hit = true;
                const x = A[0], yy = A[1];
                fan(w, x, yy, a + Math.PI, 1.2, 40, 520);
                for (let i = 12; i--;)
                    F.shard(x, yy, rnd(-260, 120), rnd(-220, 60), rnd(1.6, 4) * k, ['#d9a86a', '#6e4a2c', ''], { vz: rnd(60, 260) });
            }
        } };
});
const LIFE = ['#fff3e2', '#ffb7a0', '#b45a55'];
export const keeperOfSouls = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 150), s = Math.min(112 * k, me.y + me.h * .3 - v.t - 8), y0 = me.y + me.h * .34, WIND = [260, 1180], FREE = 1010, GIVE = [1290, 1760], END = 1960, side = p.x < me.x ? -1 : 1;
    let gave = false;
    const X = (t) => me.x + 1.6 * k * Math.sin(t / 47) * over(t, WIND);
    return { ms: END - 120, begin() { if (p.el !== me.el) {
            go(w, p, 0, GIVE[1], (t) => { const q = spring(part(t, 30, 330)) * (1 - both(part(t, GIVE[0], GIVE[1]))); return { y: 7 * q, r: side * 5 * q + .5 * Math.sin(t / 40) * hump(t, 300, 1000) }; }, 60);
            tone(w, p, 0, GIVE[1], 'grayscale(.9) brightness(.72)', .16, .76);
        } go(w, me, GIVE[0], END, (t) => { const h = jolt(t, GIVE[1] - 120, 110, 34), q = hump(t, GIVE[0], GIVE[1]); return { y: 4 * q, sx: 1 + .05 * h, sy: 1 + .07 * h }; }); }, step(t) {
            const up = out(part(t, 0, 230), 2.4), give = over(t, GIVE), full = clamp(over(t, WIND)) * (1 - inn(give, 1.2)), turn = t < GIVE[0] ? inn(part(t, 160, 520), 2) * 6 + Math.max(0, t - 520) / 46 : (GIVE[0] - 520) / 46 + 6 - (t - GIVE[0]) / 30, x = X(t), sink = s * (1 - up) + inn(part(give, .55, 1), 1.6) * s * 1.05;
            if (t > GIVE[1]) {
                if (!gave) {
                    gave = true;
                    warm(S, me.el);
                    for (let i = 34; i--;) {
                        const [a, b, nx, ny] = round(me, rnd(0, 1), 1);
                        F.spark(a, b, nx * rnd(50, 240), ny * rnd(50, 240), 'heal', { life: rnd(.3, .65), fall: -50 });
                    }
                }
                return;
            }
            if (t > 200 && t < WIND[1]) {
                const head = out(part(t, 200, 330)), tail = inn(part(t, FREE, WIND[1]), 1.4), bx = x + side * s * .1, by = y0 + sink * .2 - s * .36, dx = bx - p.x, dy = by - p.y, D = Math.hypot(dx, dy) || 1, pts = ([]);
                for (let i = 0; i <= 40; i++) {
                    const u = mix(tail, head, i / 40), sag = Math.sin(u * Math.PI) * (16 * k + 90 * k * hump(tail, 0, 1.4)), wob = Math.sin(u * 15 - t / 45) * 4 * k * Math.sin(u * Math.PI);
                    pts.push([p.x + dx * u - dy / D * wob, p.y + dy * u + dx / D * wob + sag]);
                }
                const l = g.createLinearGradient(p.x, p.y, bx, by);
                l.addColorStop(0, '#bfeee6');
                l.addColorStop(.55, '#fff3e2');
                l.addColorStop(1, LIFE[1]);
                g.lineCap = g.lineJoin = 'round';
                for (const [lw, c, al] of ([[10 * k, l, .22], [4.2 * k, DARK, .6], [3 * k, l, 1], [1, '#ffffff', .9]])) {
                    poly(g, pts);
                    g.globalAlpha = al;
                    g.strokeStyle = c;
                    g.lineWidth = lw;
                    g.stroke();
                }
                g.globalAlpha = 1;
                if (often(.6)) {
                    const q = pts[(Math.random() * 40) | 0];
                    F.spark(q[0], q[1], rnd(-30, 30), rnd(-50, 10), 'heal', { life: .35, fall: -20 });
                }
            }
            above(w, y0, () => { if (full > .3)
                F.light(g, x, y0 + sink - s * .42, s * .5, .4 * full, '255, 190, 160'); at(g, x, y0 + sink, .05 * Math.sin(t / 90), 1, 1, () => spindle(g, s, full, turn, LIFE)); });
            if (give > .05 && give < .95)
                for (let i = times(1.5); i--;) {
                    const a = rnd(0, TAU);
                    F.spark(me.x + Math.cos(a) * 18 * k, y0 - s * .2 * rnd(0, 1), Math.cos(a) * rnd(40, 170), rnd(-20, 90), 'heal', { life: rnd(.2, .45), fall: 60 });
                }
        } };
});
const straight = (g, a, b, q, w, al) => { if (q <= 0 || al <= 0)
    return; const L1 = Math.abs(b[0] - a[0]), L2 = Math.abs(b[1] - a[1]), d = (L1 + L2) * q, pts = ([a, [a[0] + Math.sign(b[0] - a[0]) * Math.min(L1, d), a[1]]]); if (d > L1)
    pts.push([b[0], a[1] + Math.sign(b[1] - a[1]) * (d - L1)]); g.save(); g.lineCap = 'butt'; g.lineJoin = 'miter'; for (const [lw, c, k] of ([[w * 3, LAW[1], .3], [w, LAW[0], 1]])) {
    g.globalAlpha = al * k;
    poly(g, pts);
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.stroke();
} g.restore(); };
export const ordersDemand = timed((w) => {
    const { S, F, hi: g, lo, me, view: v, k } = w, y0 = me.y + me.h * .3, L = clamp(me.y - v.t + me.h * .2, 70 * k, 122 * k), B1 = 390, B2 = 800, FREE = 1420, END = 1800, men = near(w, me, 6).map((p) => ({ p, d: (Math.abs(p.x - me.x) + Math.abs(p.y - me.y)) * .42 / w.f })), one = men[0], free = stood(w);
    const did = [false, false];
    let clank = false;
    const dir = one && one.p.x < me.x ? -1 : 1, fall = B2 + ((one === null || one === void 0 ? void 0 : one.d) || 0) + 60;
    const lift1 = (t) => (t < B1 ? 30 * k * Math.sin(part(t, 200, B1) ** 1.6 * Math.PI) : 46 * k * Math.sin(part(t, B1 + 130, B2) ** 1.7 * Math.PI));
    return { ms: END - 80, begin() { go(w, me, 0, END, (t) => { const h = 5 * jolt(t, B1, 70, 26) + 8 * jolt(t, B2, 90, 28); return { y: Math.abs(h), sy: 1 - .008 * Math.abs(h) }; }, 60); for (const { p, d } of men)
            go(w, p, B1 + d * .4, END, (t) => { const up = out(part(t, B1 + d * .4, B1 + d * .4 + 90), 3) * (1 - part(t, B2 + d * .4, B2 + d * .4 + 120)), bow = free ? 0 : out(part(t, B2 + d * .4 + 40, B2 + d * .4 + 190), 2.4) * (1 - both(part(t, FREE, END - 60))), z = jolt(t, B2 + d * .4 + 190, 90, 30) * (bow > 0 ? .02 : 0); return { y: -7 * up + 9 * bow, sy: 1 + .06 * up - .2 * bow + z, sx: 1 - .025 * up + .035 * bow }; }, 70); }, step(t) {
            for (const [i, T] of [B1, B2].entries()) {
                const al = 1 - part(t, T + 220, T + 460);
                if (t > T && al > 0)
                    for (const { p, d } of men)
                        straight(g, [me.x, me.y], [p.x, p.y], out(part(t, T, T + d * .4 + 40), 1.3), (i ? 2 : 1.4) * k, al * .8);
                if (!did[i] && t >= T) {
                    did[i] = true;
                    thump(w, me, i ? 9 : 4);
                    dust(w, me.x, y0, 26 * k, i ? 12 : 6);
                    fan(w, me.x, y0, -Math.PI / 2, 1.4, i ? 26 : 12, i ? 380 : 240);
                }
            }
            const rise = out(part(t, 0, 200), 2.2) * (1 - inn(part(t, FREE + 60, END - 60), 1.6));
            above(w, y0, () => at(g, me.x, y0 - lift1(t) + L * 1.12 * (1 - rise), 0, 1, 1, () => rod(g, L, 8 * k)));
            if (one && !free && t > fall) {
                const s = (t - fall) / 1000, p = one.p, H = 30 * k, T1 = Math.sqrt(2 * H / 1500), x = p.x + dir * p.w * .22, y1 = p.t + p.h * .62 + H;
                let y = y1, r = Math.PI / 2 - 1.45 * dir;
                if (s < T1) {
                    y = y1 - H + 750 * s * s;
                    r = Math.PI / 2 - 1.45 * dir * (s / T1);
                }
                else {
                    const b = part(s, T1, T1 + .2);
                    y = y1 - 9 * k * Math.sin(b * Math.PI);
                    r += .16 * Math.sin(b * Math.PI) * dir;
                    if (!clank) {
                        clank = true;
                        fan(w, x, y1, -Math.PI / 2, 1.5, 12, 200);
                    }
                }
                const back = both(part(t, FREE + 60, END - 90));
                if (back < 1)
                    at(g, x, y - back * H * 1.1, r + back * 1.45 * dir, 1 - back * .7, 1 - back * .7, () => blade(g, 46 * k, 6.4 * k));
            }
            if (lo && t > B2 && t < FREE && often(.25))
                F.spark(me.x + rnd(-6, 6) * k, y0 - L * .9, rnd(-30, 30), rnd(-50, -10), 'psy', { life: .4, fall: 0 });
        } };
});
export const embodiment = timed((w) => {
    const { S, F, hi: g, me, k } = w, dir = me.x > S.w * .5 ? -1 : 1, L = 104 * k, r = 17 * k, IN = 190, HIT = 330, TAP = 510, GO = [640, 900], y = me.y - r * 1.42 + 2;
    const did = [false, false];
    return { ms: 900, begin() { go(w, me, HIT, HIT + 420, (t) => { const h = jolt(t, HIT, 70, 24) + .35 * jolt(t, TAP, 60, 24); return { y: 7 * Math.abs(h), sx: 1 + .03 * Math.abs(h), sy: 1 - .08 * Math.abs(h) }; }); }, step(t) {
            const come = 1 - out(part(t, 0, IN), 2) + inn(over(t, GO), 1.7), raise = t < IN ? 1.05 : t < HIT ? 1.05 * (1 - inn(part(t, IN, HIT), 2.1)) + .2 * hump(t, IN - 20, IN + 90) : t < TAP ? .3 * Math.sin(part(t, HIT, TAP) * Math.PI) : .9 * both(over(t, GO));
            if (come < 1)
                at(g, me.x + dir * (L + come * 320 * k), y - come * 240 * k, dir > 0 ? Math.PI : 0, 1, dir > 0 ? -1 : 1, () => { g.rotate(-raise); gavel(g, L, r); });
            [HIT, TAP].forEach((T, i) => { if (did[i] || t < T)
                return; did[i] = true; thump(w, me, i ? 3 : 10); fan(w, me.x, me.y, -Math.PI / 2, 1.5, i ? 10 : 30, i ? 180 : 420, 'psy'); });
            for (const T of [HIT, HIT + 80]) {
                const q = part(t, T, T + 330);
                if (q <= 0 || q >= 1)
                    continue;
                const d = out(q, 2) * 46 * k;
                g.beginPath();
                g.rect(me.l - d, me.t - d, me.w + d * 2, me.h + d * 2);
                g.strokeStyle = LAW[T === HIT ? 0 : 1];
                g.globalAlpha = (1 - q) * .9;
                g.lineWidth = (T === HIT ? 3 : 2) * k;
                g.lineJoin = 'miter';
                g.stroke();
                g.globalAlpha = 1;
            }
            if (t > HIT && t < HIT + 200 && often(1))
                F.spark(me.x + rnd(-.5, .5) * me.w, me.t, 0, -rnd(80, 200), 'psy', { life: .3, fall: 0 });
        } };
});
export const ordersWrath = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 140), W = p.w * 1.1, H = clamp(p.h * .62, 26 * k, 44 * k), SHUT = 350, HASP = [420, 520], SINK = [1130, 1420], END = 1540;
    let shut = false, lock = false, gone = false;
    const pull = (t) => (t > HASP[1] && t < SINK[0] ? Math.sin((t - HASP[1]) / 31) * Math.sin(part(t, HASP[1], SINK[0]) * Math.PI) : 0), all = (t) => ({ x: pull(t) * 5, r: pull(t) * 1.5 });
    return { ms: END - 60, begin() { press(S, me.el, .6); if (p.el !== me.el)
            go(w, p, SHUT, END, (t) => { const h = jolt(t, SHUT, 60, 22), a = all(t); return { ...a, y: 1.5 * h, sy: 1 - .06 * Math.abs(h) }; }, 60); }, step(t) {
            const q = inn(part(t, 0, SHUT), 1.8), b = 5 * k * Math.abs(jolt(t, SHUT, 50, 24)), sink = inn(over(t, SINK), 1.4), a = all(t), lit = part(t, HASP[1], HASP[1] + 120) * (1 - .4 * sink), top = mix(-H, p.y, q), bot = mix(S.h + H, p.y, q);
            if (t < SINK[1])
                on(g, { x: p.x, y: p.y }, { ...a }, () => {
                    g.save();
                    g.translate(0, bot - p.y + b);
                    g.scale(1, -(1 - sink * .96));
                    stocks(g, W, H, lit);
                    g.restore();
                    g.save();
                    g.translate(0, top - p.y - b);
                    g.scale(1, 1 - sink * .96);
                    stocks(g, W, H, lit);
                    g.restore();
                    const h = over(t, HASP);
                    if (h > 0 && sink < .5)
                        at(g, W * .5 - 3, -H * .3, mix(-2.4, 0, inn(h, 1.7)), 1, 1 - sink, () => { g.beginPath(); g.roundRect(-4 * k, -4 * k, 9 * k, H * .72, 3); ink(g, '#a9b4c4', 1.7, DARK); g.beginPath(); g.arc(0, 0, 2.6 * k, 0, TAU); ink(g, '#525b6b', 1.2, DARK); });
                    if (lit > 0)
                        for (const x of [-.24, .24])
                            F.light(g, W * x, 0, H * .8, .5 * lit, '236, 130, 220');
                });
            if (!shut && t >= SHUT) {
                shut = true;
                thump(w, p, 12, me);
                for (let i = 26; i--;) {
                    const m = i % 2 ? 1 : -1;
                    F.puff('dust', p.x + rnd(-.5, .5) * W, p.y, rnd(-40, 40), m * rnd(50, 170), 4 * k, rnd(9, 18) * k, rnd(.2, .4), { a: .6 });
                }
            }
            if (!lock && t >= HASP[1]) {
                lock = true;
                fan(w, p.x + W * .5, p.y, 0, 1.4, 18, 260);
            }
            if (!gone && t >= SINK[1]) {
                gone = true;
                for (let i = 24; i--;)
                    F.spark(p.x + rnd(-.5, .5) * W, p.y, rnd(-40, 40), rnd(-170, 170), 'psy', { life: rnd(.2, .45), fall: 0 });
            }
        } };
});
const STRAND = [['#ffe0ea', '#ee8fae', '#a3486a'], ['#e2f6ff', '#7fc0e8', '#3a7296'], ['#fff4cf', '#f0c068', '#a5722c']];
export const emboldeningBond = timed((w) => {
    const { S, F, hi: g, me, k } = w, all = near(w, me, 5), one = all[0] || me, two = all.slice(1).sort((p, q) => { const d = (z) => Math.cos(Math.atan2(z.y - me.y, z.x - me.x) - Math.atan2(one.y - me.y, one.x - me.x)); return d(p) - d(q); })[0] || one, C = ([2 * me.x - (one.x + two.x) / 2, 2 * me.y - (one.y + two.y) / 2]), GROW = [60, 640], PULL = 760, PART = [1240, 1600], END = 1720;
    let tight = false, home = false;
    const way = (u) => ([(1 - u) ** 2 * one.x + 2 * u * (1 - u) * C[0] + u * u * two.x, (1 - u) ** 2 * one.y + 2 * u * (1 - u) * C[1] + u * u * two.y]), men = [one, two];
    return { ms: END - 60, begin() { press(S, me.el, .5); for (const p of men) {
            const D = Math.hypot(me.x - p.x, me.y - p.y) || 1, X = (me.x - p.x) / D, Y = (me.y - p.y) / D;
            go(w, p, PULL - 60, END, (t) => { const q = spring(part(t, PULL - 40, PULL + 300)) * (1 - both(part(t, PART[0], PART[1]))); return { x: X * 12 * k * q, y: Y * 12 * k * q, r: X * -2 * q }; }, 60);
        } go(w, me, PULL - 60, PULL + 420, (t) => { const h = jolt(t, PULL, 110, 34); return { sx: 1 + .04 * h, sy: 1 + .05 * h }; }); }, step(t) {
            const loose = (1 - spring(part(t, 520, PULL + 120))) * .85, wind = t / 420, L = Math.hypot(one.x - me.x, one.y - me.y), n = Math.max(1.4, L / (62 * k));
            men.forEach((_, i) => {
                const away = i ? (u) => way(.5 + u / 2) : (u) => way(.5 - u / 2), turn = (f) => (u) => { const [x, y] = f(u), z = Math.sin(u * 7 - wind * 3) * 7 * k * loose * Math.sin(u * Math.PI); return ([x + z, y + z]); };
                if (t < PART[0])
                    braid(g, turn(away), out(over(t, GROW), 1.4), 7.4 * k, loose * .7, n, STRAND);
                else {
                    const q = 1 - inn(over(t, PART), 1.3);
                    braid(g, (u) => away(1 - u), q, 7.4 * k * mix(.6, 1, q), 0, n, STRAND);
                }
            });
            if (t < GROW[1])
                for (const m of [0, 1]) {
                    const u = out(over(t, GROW), 1.4) / 2, [x, y] = way(m ? .5 + u : .5 - u);
                    if (often(1))
                        F.spark(x, y, rnd(-70, 70), rnd(-80, 30), ['pink', 'mana', 'gold'][(Math.random() * 3) | 0], { life: .35 });
                }
            if (!tight && t >= PULL) {
                tight = true;
                for (const u of [.12, .3, .5, .7, .88]) {
                    const [x, y] = way(u);
                    for (let i = 7; i--;)
                        F.spark(x, y, rnd(-150, 150), rnd(-150, 90), ['pink', 'mana', 'gold'][i % 3], { life: rnd(.2, .5) });
                }
            }
            if (!home && t >= PART[1]) {
                home = true;
                men.forEach((p) => { press(S, p.el, .35); for (let i = 14; i--;) {
                    const [x, y, nx, ny] = round(p, rnd(0, 1), 1);
                    F.spark(x, y, nx * rnd(40, 160), ny * rnd(40, 160), ['pink', 'mana', 'gold'][i % 3], { life: rnd(.25, .5), fall: 40 });
                } });
            }
        } };
});
export const protectiveBond = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 170), b = lift(w, me), a = Math.atan2(p.y + 60, p.x + 60), C = Math.cos(a), N = Math.sin(a), stand = { x: p.x - me.x - 13 * k, y: p.y - me.y - 9 * k }, GO = [70, 330], MEET = [520, 720], HIT = 800, HOME = [1200, 1720], END = 1880, D = Math.hypot(p.x + 60, p.y + 60), R = 17 * k;
    let hit = false;
    const birds = Array.from({ length: 30 }, (_, i) => { const u = same(i), v = same(i + 40), T = mix(GO[0], GO[1], u) - 10; return { a: ([me.l + me.w * u, me.t + me.h * v]), b: ([p.x - 13 * k + (same(i + 80) - .5) * me.w, p.y - 9 * k + (same(i + 90) - .5) * me.h]), T, E: mix(MEET[0] - 20, MEET[1], same(i + 60)), h: (40 + 90 * same(i + 11)) * k * (i % 3 ? 1 : -.5), s: (18 + 13 * same(i + 5)) * k, z: same(i + 7) * 6 }; });
    const rock = Array.from({ length: 9 }, (_, i) => { const z = i / 9 * TAU, r = R * (.84 + .3 * same(i + 2)); return ([Math.cos(z) * r, Math.sin(z) * r]); });
    return { ms: END - 60, begin() { b.up(); if (p.el !== me.el)
            go(w, p, HIT, HIT + 620, (t) => { const h = jolt(t, HIT, 100, 30); return { x: C * 9 * h, y: N * 9 * h, r: 1.8 * h }; }); }, step(t) {
            if (t < GO[1] && b.img)
                crumble(g, b.img.own, me, {}, (u, _v, s) => ({ q: part(t, mix(GO[0], GO[1] - 60, u) + s * 20, mix(GO[0], GO[1] - 60, u) + s * 20 + 60), x: 0, y: -8 }));
            if (t > MEET[0] && t < MEET[1] + 60 && b.img)
                crumble(g, b.img.own, me, stand, (u, _v, s) => ({ q: 1 - part(t, mix(MEET[0], MEET[1], u) - 30 + s * 20, mix(MEET[0], MEET[1], u) + 30 + s * 20), x: 0, y: 0 }));
            for (const f of birds) {
                const q = part(t, f.T, f.E);
                if (q <= 0 || q >= 1)
                    continue;
                const e = both(q), [x, y] = arcAt(f.a, f.b, f.h, e), [x1, y1] = arcAt(f.a, f.b, f.h, Math.min(1, e + .02)), z = Math.min(1, q * 7, (1 - q) * 7);
                at(g, x, y, Math.atan2(y1 - y, x1 - x) + Math.PI + .5 * Math.sin(t / 70 + f.z), z, z, () => { g.translate(-f.s / 2, 0); plume(g, f.s, Math.sin(t / 60 + f.z)); });
            }
            if (t > HIT - 330 && t < HIT) {
                const q = inn(part(t, HIT - 330, HIT), 1.2), d = (1 - q) * D + R + me.h * .1, x = p.x - 13 * k - C * d, y = p.y - 9 * k - N * d;
                for (let i = 0; i < 6; i++) {
                    g.beginPath();
                    g.moveTo(x - C * R - N * (i - 2.5) * 6 * k, y - N * R + C * (i - 2.5) * 6 * k);
                    g.lineTo(x - C * (R + (30 + 14 * (i % 3)) * k * q) - N * (i - 2.5) * 6 * k, y - N * (R + (30 + 14 * (i % 3)) * k * q) + C * (i - 2.5) * 6 * k);
                    g.strokeStyle = 'rgba(220, 210, 196, .5)';
                    g.lineWidth = 1.8;
                    g.stroke();
                }
                at(g, x, y, t / 90, 1, 1, () => { poly(g, rock, true); const l = g.createLinearGradient(-R, -R, R, R); l.addColorStop(0, '#c0b5a4'); l.addColorStop(1, '#554a40'); ink(g, l, 2, DARK); });
            }
            if (t >= MEET[1] + 60 && t < HOME[1]) {
                const h = t < HIT ? 0 : out(part(t, HIT, HIT + 80)) * (1 - both(part(t, HIT + 260, HOME[0]))), q = over(t, HOME), e = both(q), hop = Math.abs(Math.sin(q * Math.PI * 4)) * 8 * k * (q < 1 ? 1 : 0), sh = 4 * jolt(t, HIT, 140, 16);
                b.draw({ x: mix(stand.x, 0, e) + C * 15 * k * h + sh, y: mix(stand.y, 0, e) + N * 15 * k * h - hop, r: 4 * h + Math.sin(q * Math.PI * 8) * 2.4, sx: 1 - .05 * h, sy: 1 - .05 * h });
            }
            if (t < HOME[1] && t > MEET[1] && b.off)
                return;
            if (!hit && t >= HIT) {
                hit = true;
                const x = p.x - 13 * k - C * me.h * .3, y = p.y - 9 * k - N * me.h * .3;
                thump(w, p, 13, me);
                fan(w, x, y, a + Math.PI, 1.1, 22, 380);
                for (let i = 24; i--;) {
                    const z = a + Math.PI + rnd(-1.3, 1.3), v = rnd(70, 360);
                    F.shard(x, y, Math.cos(z) * v, Math.sin(z) * v, rnd(2, 6.4) * k, ['#c0b5a4', '#6d6053', ''], { vz: rnd(80, 320) });
                }
                for (let i = 5; i--;)
                    F.puff('dust', x, y, rnd(-130, 60), rnd(-130, 30), 6 * k, 26 * k, .5, { a: .7 });
            }
            if (t >= HOME[1] && !b.off)
                b.down(.5);
        } };
});
export const eyesOfNight = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, u = 21 * k, men = near(w, me, 3), room = me.t - v.t > 78 * k, cx = clamp(me.x + 8 * k, 66 * k, S.w - 48 * k), cy = room ? me.t - 48 * k : me.t + me.h + 34 * k, LINK = 420, DIP = [560, 800], RISE = [800, 980], POUR = [1040, 1300], SHOW = 1300, SHUT = 2000, END = 2240, stars = DIPPER;
    const did = men.map(() => false);
    let wet = false;
    const pose = (t) => { const d = both(over(t, DIP)) * (1 - both(over(t, RISE))), pour = both(over(t, POUR)) * (1 - both(part(t, SHOW + 180, SHOW + 420))); return { x: cx + (me.x - cx - u * .9) * d, y: mix(cy, me.y - u * .55, d), r: -.12 + .5 * d * (1 - both(over(t, RISE))) + 1.15 * pour, full: part(t, DIP[1] - 60, DIP[1] + 40) * (1 - over(t, POUR)) }; };
    return { ms: END - 80, begin() { go(w, me, 0, RISE[1], (t) => ({ y: 5 * hump(t, 0, 160) + 5 * hop01(t, DIP), sy: 1 - .05 * hop01(t, DIP) })); }, step(t) {
            const p = pose(t), C = Math.cos(p.r), N = Math.sin(p.r), back = part(t, SHOW + 420, END - 120), at2 = ([x, y]) => ([p.x + (x * C - y * N) * u, p.y + (x * N + y * C) * u]), spots = stars.map((s, i) => { const q = out(part(t, i * 32, 230 + i * 32), 2.4), z = inn(part(back, i * .06, .62 + i * .06), 1.5), [x, y] = at2(s); return ([mix(mix(me.x, x, q), me.x, z), mix(mix(me.y, y, q) - Math.sin(q * Math.PI) * 18 * k, me.y, z)]); });
            const link = part(t, LINK - 60, LINK + 100) * (1 - part(back, 0, .16));
            if (link > 0) {
                if (p.full > 0) {
                    g.save();
                    poly(g, [spots[3], spots[4], spots[5], spots[6]], true);
                    g.clip();
                    const [x, y] = at2([.9, mix(1.1, .08, p.full)]), l = g.createLinearGradient(x, y, x, y + u);
                    l.addColorStop(0, 'rgba(150, 178, 255, .95)');
                    l.addColorStop(1, 'rgba(38, 48, 128, .95)');
                    g.fillStyle = l;
                    g.fillRect(x - u * 3, y, u * 6, u * 4);
                    g.restore();
                }
                g.lineCap = g.lineJoin = 'round';
                for (const [lw, c] of ([[5 * k, 'rgba(20, 26, 74, .75)'], [2 * k, '#b9c8ff']])) {
                    poly(g, [...spots, spots[3]]);
                    g.globalAlpha = link;
                    g.strokeStyle = c;
                    g.lineWidth = lw;
                    g.stroke();
                }
                g.globalAlpha = 1;
            }
            if (back < 1)
                spots.forEach(([x, y], i) => { const z = part(t, i * 32, 60 + i * 32) * (1 - part(back, .6 + i * .05, .68 + i * .05)); F.light(g, x, y, 15 * k, .6 * z, '170, 195, 255'); star(g, x, y, (i === 2 ? 5.4 : 7.2) * k * z); });
            if (!wet && t >= DIP[1] - 40) {
                wet = true;
                for (let i = 24; i--;)
                    F.spark(me.x + rnd(-30, 30) * k, me.y, rnd(-130, 130), rnd(-260, -40), 'mana', { life: rnd(.25, .5) });
            }
            men.forEach((m, i) => {
                const T0 = POUR[0] + 60 + i * 30, q = part(t, T0, T0 + 240), out1 = part(t, POUR[1] + 60, POUR[1] + 260), from = at2([1.72, -.08]), to = ([m.l + m.w - 21 * k, m.t + 19 * k]), h = 26 * k + Math.max(0, from[1] - to[1]) * .12;
                if (q > 0 && out1 < 1) {
                    const pts = ([]);
                    for (let j = 0; j <= 24; j++) {
                        const z = mix(out1, q, j / 24);
                        pts.push(arcAt(from, to, h, z));
                    }
                    g.lineCap = 'round';
                    for (const [lw, c] of ([[6.4 * k, 'rgba(34, 44, 120, .85)'], [3.4 * k, '#7d95ec'], [1.3 * k, '#eef2ff']])) {
                        poly(g, pts);
                        g.strokeStyle = c;
                        g.lineWidth = lw * (1 - out1 * .4);
                        g.stroke();
                    }
                    if (often(.6)) {
                        const z = pts[(Math.random() * 24) | 0];
                        F.spark(z[0], z[1], rnd(-30, 30), rnd(-20, 50), 'mana', { life: .3 });
                    }
                }
                const T = T0 + 240;
                if (t >= T) {
                    if (!did[i]) {
                        did[i] = true;
                        press(S, m.el, .4);
                        for (let j = 10; j--;)
                            F.spark(to[0], to[1], rnd(-120, 120), rnd(-150, 20), 'mana', { life: rnd(.2, .4) });
                    }
                    const o = spring(part(t, T, T + 300)), lid = 1 - inn(part(t, SHUT + i * 40, SHUT + 130 + i * 40), 1.6);
                    if (lid > .02)
                        at(g, to[0], to[1], 0, 1, lid, () => nightView(g, 17 * k * o, i * 2.1 + 1));
                }
            });
        } };
});
export const vigilantBlessing = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = roomy(w, 40 * k, 160), D = Math.hypot(p.x - me.x, p.y - me.y) || 1, X = (p.x - me.x) / D, Y = (p.y - me.y) / D, dir = X < 0 ? -1 : 1, OUT = [80, 420], SLIDE = [440, 760], NOD = [700, 1080], TRIP = 1180, WAKE = 1270, IN = [1820, 2090], END = 2140, r = 14 * k, N = 18;
    const edge = (q, m) => { const u = Math.min(q.w * .5 / (Math.abs(X) || 1e-6), q.h * .5 / (Math.abs(Y) || 1e-6)) - 9; return ([q.x + X * u * m, q.y + Y * u * m]); };
    const pose = (t) => { const doze = both(over(t, NOD)) * (1 - part(t, WAKE, WAKE + 40)), j = hump(t, WAKE, WAKE + 330), land = jolt(t, WAKE + 330, 80, 26); return { x: dir * 5 * j, y: 5 * doze + (doze > 0 ? Math.sin(t / 150) * doze : 0) - 22 * k * j + 3 * Math.abs(land) + 2 * hump(t, OUT[1], OUT[1] + 120), r: dir * (2.4 * doze + 3 * j - 2 * land), sy: 1 - .035 * doze + .05 * j - .05 * Math.abs(land) }; };
    const a = edge(me, 1), b = edge(p, -1);
    let up = false, tied = false, slid = false;
    return { ms: END - 40, begin() { press(S, me.el, .5); if (p.el !== me.el)
            go(w, p, OUT[1], IN[1], pose, 72); }, step(t) {
            if (t > IN[1]) {
                if (!slid) {
                    slid = true;
                    press(S, me.el, .35);
                }
                return;
            }
            if (t < OUT[0])
                return;
            const q = out(over(t, OUT), 1.6) * (1 - inn(over(t, IN), 1.4)), z = pose(t), B = ([mix(a[0], b[0] + (z.x || 0), q), mix(a[1], b[1] + (z.y || 0), q)]), loose = (1 - part(t, OUT[1] - 40, OUT[1] + 60)) + part(t, IN[0], IN[0] + 80), L = Math.hypot(B[0] - a[0], B[1] - a[1]);
            const snag = 20 * k * inn(part(t, TRIP - 70, TRIP), 1.4) * (t < TRIP ? 1 : 0) + (t >= TRIP ? 20 * k * Math.exp(-(t - TRIP) / 150) * Math.cos((t - TRIP) / 17) : 0) + 4 * k * jolt(t, OUT[1], 90, 14);
            const at1 = (u) => { const bend = Math.sin(u * Math.PI), wave = Math.sin(u * 9 - t / 36) * L * .07 * loose * bend, n = (u < .5 ? u * 2 : 2 - u * 2) * snag + wave; return ([mix(a[0], B[0], u) - Y * n, mix(a[1], B[1], u) + X * n + bend * 5 * k * (1 - loose)]); };
            cord(g, Array.from({ length: N + 1 }, (_, i) => at1(i / N)), 4 * k);
            const u = .5 * both(over(t, SLIDE)), swing = .5 * jolt(t, SLIDE[1] - 60, 190, 9) + 1.05 * jolt(t, TRIP, 330, 11), size = out(part(t, OUT[1] - 60, SLIDE[0] + 100)) * (1 - inn(over(t, IN), 2)), [x, y] = at1(u);
            if (size > .04)
                at(g, x, y, 0, size, size, () => bell(g, r, swing, -1.5 * swing));
            if (!tied && t >= OUT[1]) {
                tied = true;
                press(S, p.el, .25);
                for (let i = 8; i--;)
                    F.spark(b[0], b[1], rnd(-120, 120), rnd(-120, 120), 'mana', { life: rnd(.2, .4), fall: 40 });
            }
            if (t > TRIP - 80 && t < TRIP + 90 && often(1)) {
                const [mx, my] = at1(.5);
                F.puff('dust', mx + X * rnd(-20, 20) * k, my + Y * rnd(-20, 20) * k, -Y * rnd(40, 160), X * rnd(40, 160), 4 * k, rnd(10, 20) * k, rnd(.25, .45), { a: .6 });
            }
            for (const T of [TRIP + 20, TRIP + 170, TRIP + 330]) {
                const e = part(t, T, T + 380);
                if (e <= 0 || e >= 1)
                    continue;
                for (const m of [-1, 1]) {
                    g.beginPath();
                    g.arc(x, y + r * 1.5, r * 1.5 + out(e) * 46 * k, m > 0 ? -.75 : Math.PI - .75, m > 0 ? .75 : Math.PI + .75);
                    g.strokeStyle = '#ffe7a6';
                    g.globalAlpha = (1 - e) * .9;
                    g.lineWidth = 3 * k * (1 - e) + 1;
                    g.stroke();
                    g.globalAlpha = 1;
                }
            }
            if (!up && t >= WAKE) {
                up = true;
                dust(w, p.x, p.t + p.h, p.w * .45, 12);
            }
        } };
});
export const twilightSanctuary = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, R = Math.min(v.w * .5 - 6, 205 * k), cx = clamp(me.x, v.l + R + 4, v.l + v.w - R - 4), y0 = Math.min(me.y + me.h * .5 + 24 * k, v.t + v.h - 20 * k), H = Math.min(R * .92, y0 - v.t - 6), UP = [60, 760], SOFT = [1560, 2120], END = 2280, men = cards(w).filter((p) => Math.abs(p.x - cx) < R * .85 && p.y < y0 + 10 && p.y > y0 - H * .9), dots = Array.from({ length: 13 }, (_, i) => ({ u: same(i) * 1.6 - .8, v: .5 + .42 * same(i + 20), r: 2 + 3 * same(i + 33) }));
    let down = false, home = false;
    return { ms: END - 60, begin() { press(S, me.el, .8); for (const p of men)
            go(w, p, UP[1] - 160, SOFT[1], (t) => { const q = both(part(t, UP[1] - 160, UP[1] + 160)) * (1 - both(part(t, SOFT[0], SOFT[1]))); return { y: 3 * q + 1.2 * Math.sin((t - p.x) / 260) * q, sx: 1 - .012 * q, sy: 1 - .02 * q }; }, 50); }, step(t) {
            const up = spring(part(t, UP[0], UP[1] + 260)), fall = both(over(t, SOFT)), h = H * (up * (1 - fall) + .02), rx = mix(mix(me.w * .5, R, out(over(t, UP), 1.8)), me.w * .5, inn(fall, 1.6)), x = mix(mix(me.x, cx, out(over(t, UP))), me.x, fall), y = mix(mix(me.y, y0, out(over(t, UP))), me.y, inn(fall, 1.4)), ry = rx * .17, sway = Math.sin(t / 330) * 3 * k * (1 - fall), al = 1 - part(t, SOFT[1] - 70, SOFT[1]);
            if (al <= 0) {
                if (!home) {
                    home = true;
                    press(S, me.el, .4);
                    for (let i = 20; i--;) {
                        const [a, b, nx, ny] = round(me, rnd(0, 1), 1);
                        F.spark(a, b, nx * rnd(40, 170), ny * rnd(40, 170), i % 2 ? 'gold' : 'mana', { life: rnd(.3, .6), fall: 0 });
                    }
                }
                return;
            }
            const dome = () => { g.beginPath(); g.moveTo(x - rx, y); g.bezierCurveTo(x - rx, y - h * .86, x - rx * .56 + sway, y - h, x + sway, y - h); g.bezierCurveTo(x + rx * .56 + sway, y - h, x + rx, y - h * .86, x + rx, y); g.ellipse(x, y, rx, ry, 0, 0, Math.PI); g.closePath(); };
            g.save();
            g.globalAlpha = al;
            dome();
            const l = g.createLinearGradient(0, y - h, 0, y + ry);
            l.addColorStop(0, 'rgba(26, 30, 88, .66)');
            l.addColorStop(.42, 'rgba(82, 58, 142, .52)');
            l.addColorStop(.72, 'rgba(206, 98, 134, .42)');
            l.addColorStop(.88, 'rgba(255, 172, 104, .46)');
            l.addColorStop(1, 'rgba(255, 220, 160, .3)');
            g.fillStyle = l;
            g.fill();
            g.save();
            g.clip();
            for (let i = 1; i < 8; i++) {
                const u = i / 4 - 1, bx = x + rx * Math.sin(u * 1.35), by = y + ry * Math.cos(u * 1.35);
                g.beginPath();
                g.moveTo(x + sway, y - h);
                g.bezierCurveTo(x + sway + (bx - x) * .66, y - h * .98, bx, y - h * .55, bx, by);
                g.strokeStyle = 'rgba(18, 16, 60, .34)';
                g.lineWidth = 5 * k;
                g.stroke();
                g.strokeStyle = 'rgba(214, 206, 255, .5)';
                g.lineWidth = 1.2;
                g.stroke();
            }
            dots.forEach((d, i) => { const on1 = part(t, UP[1] - 100 + i * 50, UP[1] + 60 + i * 50); if (on1 > 0)
                star(g, x + d.u * rx * Math.sqrt(Math.max(0, 1 - d.v * d.v)) + sway * d.v, y - h * d.v, d.r * k * on1 * (1.25 - .25 * on1), '#f6f3ff'); });
            g.restore();
            dome();
            g.strokeStyle = 'rgba(24, 20, 66, .7)';
            g.lineWidth = 3.4;
            g.stroke();
            g.strokeStyle = 'rgba(196, 190, 255, .9)';
            g.lineWidth = 1.4;
            g.stroke();
            g.beginPath();
            g.ellipse(x, y, rx, ry, 0, 0, Math.PI);
            g.strokeStyle = 'rgba(255, 214, 150, .95)';
            g.lineWidth = 2.6 * k;
            g.stroke();
            g.restore();
            if (t > UP[0] && t < UP[1] - 100 && often(1.4)) {
                const m = Math.random() < .5 ? -1 : 1;
                F.puff('fog', x + m * rx, y + rnd(-4, 6), m * rnd(20, 90), rnd(-30, 0), 6 * k, rnd(16, 28) * k, rnd(.3, .55), { a: .35 });
            }
            if (!down && t > UP[1]) {
                down = true;
            }
        } };
});
export const WAYS = {
    'eyes-of-the-grave': calm(eyesOfTheGrave, 2300, 1.3, [[1500, 1780, 2]]),
    'path-to-the-grave': calm(pathToTheGrave, 2100, 1.4),
    'sentinel-at-deaths-door': calm(sentinel, 1620, 1.6, [[400, 520, 1], [700, 1150, 2.2]]),
    'keeper-of-souls': calm(keeperOfSouls, 1960, 1.4, [[1180, 1290, 2]]),
    'orders-demand': calm(ordersDemand, 1800, 1.5, [[1250, 1420, 2.2]]),
    'orders-wrath': calm(ordersWrath, 1540, 1.7, [[300, 540, 1.1], [600, 1130, 2]]),
    'emboldening-bond': calm(emboldeningBond, 1720, 1.5, [[800, 1240, 2]]),
    'protective-bond': calm(protectiveBond, 1880, 1.5, [[720, 860, 1]]),
    'eyes-of-night': calm(eyesOfNight, 2240, 1.3, [[1400, 2000, 1.5]]),
    'vigilant-blessing': calm(vigilantBlessing, 2140, 1.35, [[1080, 1270, 1.1], [1290, 1820, 1.6]]),
    'twilight-sanctuary': calm(twilightSanctuary, 2280, 1.3, [[1000, 1560, 1.6]]),
    ...mage.WAYS,
    'mm-embodiment-of-the-law': calm(embodiment, 560, 1.35),
};
