// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/items2-field.js
import { press } from '../kit.js';
import { often, timed } from './circle1-draw.js';
import { arrow } from './fighter-draw.js';
import { fan, lift, thump } from './fighter-kit.js';
import { dust, go, hump } from './spells3a-kit.js';
import { at, both, clamp, corners, EDGES, edge, FACES, film, inn, leaf, mix, out, part, poly, rnd, rock, rug, RUGS, stem, TAU, weave } from './items2-draw.js';
import { beside, blow, edgeX, puffs, rim, shade, shiver, shocks, stay } from './items2-kit.js';
import { once } from './artificer-kit.js';
const box = ({ me, k }, z = 1) => ({ x: me.x - 7 * k, y: me.y + 7 * k, W: (me.w / 2 + 10 * k) * z, H: (me.h / 2 + 13 * k) * z, D: 26 * k * z });
const RGB = { gas: '196, 236, 170', thing: '176, 214, 255', life: '150, 240, 196', magic: '206, 176, 255', all: '255, 224, 160' };
function cube(w, b, rgb, a, fat = 1) {
    if (a <= 0)
        return;
    const c = corners(b), { lo, hi, k } = w;
    FACES.forEach((f, i) => film(i < 3 ? lo : hi, f.map((j) => c[j]), rgb, (i === 5 ? .1 : i === 4 ? .22 : .16) * a));
    EDGES.forEach(([p, q], i) => edge(i > 7 ? lo : hi, c[p], c[q], rgb, (i > 7 ? .9 : 1.5) * k * fat, a * (i > 7 ? .55 : 1)));
}
export const cubeGas = timed((w) => {
    const { S, F, me, k } = w, B = box(w), { side, x: far } = edgeX(w), RISE = [60, 720], GONE = [2550, 3000], END = 3050, L = B.x - B.W, R = B.x + B.W + B.D * .62, T = B.y - B.H - B.D * .7, D = B.y + B.H;
    const gas = ([]);
    return { ms: END, begin() { press(S, me.el, .5); }, step(t) {
            const q = part(t, ...RISE), z = q <= 0 ? 0 : 1 + Math.exp(-q * 6.5) * Math.cos(q * 9) * -1, a = Math.min(1, q * 2.4) * (1 - both(part(t, ...GONE))), sway = Math.sin(t / 150) * .012 * stay(t, 900, 1200, 2100, 2500);
            if (q > 0)
                cube(w, { ...box(w, Math.max(.2, z)), W: B.W * Math.max(.2, z) * (1 + sway), H: B.H * Math.max(.2, z) * (1 - sway) }, RGB.gas, a);
            if (t > 500 && t < 2150 && often(1.5 * Math.min(1.6, w.f))) {
                const y = B.y + rnd(-1, 1) * (B.H + 30 * k), d = F.puff(rnd(0, 1) < .75 ? 'poi' : 'dust', far, y, -side * rnd(330, 520) * w.f, rnd(-12, 12), 13 * k, rnd(26, 44) * k, rnd(1.3, 2) * Math.max(1, w.f * .8), { a: .5, drag: .35 });
                gas.push(d);
            }
            for (const d of gas) {
                if (d.t >= d.life)
                    continue;
                const m = 12 * k;
                if (d.x > L - m && d.x < R + m && d.y > T - m && d.y < D + m) {
                    const up = d.y < (T + D) / 2 + (d.seed - 1) * 9 * k;
                    const near = side > 0 ? d.x > R - 26 * k : d.x < L + 26 * k;
                    if (near) {
                        d.vx *= .8;
                        d.vy += (up ? -1 : 1) * 40 * k;
                        d.x = side > 0 ? Math.max(d.x, R + m * .5) : Math.min(d.x, L - m * .5);
                    }
                    else {
                        d.y = up ? T - m : D + m;
                        d.vy = 0;
                    }
                }
                else if (d.x > L - 60 * k && d.x < R + 60 * k) {
                    const out1 = d.y < T ? 1 : d.y > D ? -1 : 0;
                    d.vy += out1 * 2.4 * k;
                }
            }
            if (t > 1050 && t < 2200 && often(.35)) {
                const s = side > 0 ? R : L;
                F.spark(s, rnd(T, D), side * rnd(10, 60), rnd(-80, 80), 'poi', { life: rnd(.2, .5), fall: 0 });
            }
            if (t > GONE[0] && often(.5)) {
                const [x, y] = rim({ l: L, t: B.y - B.H, w: B.W * 2, h: B.H * 2 }, rnd(0, 1));
                F.spark(x, y, 0, rnd(-60, -10), 'heal', { life: rnd(.3, .6), fall: -40 });
            }
        } };
});
export const cubeThings = timed((w) => {
    const { S, F, hi: g, me, k } = w, B = box(w), { side, x: far } = edgeX(w), SHUT = [260, 420, 580, 740], HIT1 = 1240, HIT2 = 1760, FALL = 2120, GONE = [2560, 2960], END = 3000, do1 = once(), wall = side > 0 ? B.x + B.W + B.D * .62 : B.x - B.W, y1 = B.y - B.H * .5, y2 = B.y + B.H * .2;
    return { ms: END, begin() { press(S, me.el, .4); go(w, me, HIT1, END, (t) => ({ x: -side * 2.4 * shocks(t, [HIT1, HIT2], 70), y: 0 }), 40); }, step(t) {
            const c = corners(B), a = 1 - both(part(t, ...GONE)), bend = shocks(t, [HIT1], 130, 40) * 5 * k + part(t, HIT2, HIT2 + 60) * (1 - part(t, FALL, FALL + 120)) * 8 * k;
            const from = ([[0, 0], [-90, 0], [0, 90], [90, 0], [0, -90], [0, 0]]), when = [100, SHUT[0], SHUT[1], SHUT[2], SHUT[3], SHUT[3]];
            FACES.forEach((f, i) => { const q = out(part(t, when[i] - 170, when[i]), 2.2); if (q <= 0)
                return; const [ox, oy] = from[i], push = (i === 3 && side > 0) || (i === 1 && side < 0) ? bend : 0, p = f.map((j) => ([c[j][0] + ox * k * (1 - q) - side * push, c[j][1] + oy * k * (1 - q)])), G = i < 3 ? w.lo : g; film(G, p, RGB.thing, (i === 5 ? .1 : .2) * q * a); for (let j = 0; j < 4; j++)
                edge(G, p[j], p[(j + 1) % 4], RGB.thing, (i < 1 ? .9 : 1.4) * k, q * a * (i === 5 ? .9 : .8)); });
            SHUT.forEach((T, i) => do1('s' + i, t >= T, () => { const e = c[[0, 3, 1, 5][i]]; fan(w, e[0], e[1], 0, 3.1, 7, 180); thump(w, me, 2 + i); }));
            const X1 = wall + side * 13 * k, q1 = part(t, HIT1 - 420, HIT1), aft = (t - HIT1) / 1000;
            if (q1 > 0 && t < 2700) {
                const x = t < HIT1 ? mix(far, X1, q1) : X1 + side * 95 * k * aft, y = t < HIT1 ? y1 - 60 * k * Math.sin(q1 * Math.PI) - 26 * k * (1 - q1) : y1 - 130 * k * aft + 420 * k * aft * aft;
                g.globalAlpha = 1 - part(t, 2300, 2600);
                at(g, x, y, 0, 1, 1, () => rock(g, 14 * k, t / 170 * -side, 3));
                g.globalAlpha = 1;
            }
            const q2 = part(t, HIT2 - 300, HIT2), f2 = (t - FALL) / 1000;
            if (q2 > 0 && t < 2760) {
                const x = (t < HIT2 ? mix(far, wall, inn(q2, 1.2)) : wall - side * bend) + (t > FALL ? side * 26 * k * f2 : 0), y = y2 + (t > FALL ? 380 * k * f2 * f2 : 0), a0 = side > 0 ? Math.PI : 0;
                g.globalAlpha = 1 - part(t, 2460, 2740);
                at(g, x, y, a0 + side * (t > FALL ? -1.7 * f2 : .02 * Math.sin(t / 9) * Math.exp(-Math.max(0, t - HIT2) / 90)), 1, 1, () => arrow(g, 62 * k, 5 * k));
                g.globalAlpha = 1;
            }
            do1(1, t >= HIT1, () => { blow(w, wall, y1, 8, 16, 'steel', me); puffs(w, wall, y1, side > 0 ? 0 : Math.PI, 1.2, 7, 120); for (let i = 6; i--;)
                F.shard(wall, y1, side * rnd(40, 200), rnd(-160, 60), rnd(1.5, 4) * k, ['#cbbfae', '#6d6257', '']); });
            do1(2, t >= HIT2, () => blow(w, wall, y2, 5, 14, 'steel', me));
            do1(3, t >= GONE[0] + 60, () => press(S, me.el, .25));
        } };
});
export const cubeLife = timed((w) => {
    const { S, F, hi: g, me, k } = w, B = box(w), { side, x: far } = edgeX(w), GROW = [520, 1180], HOLD = 2050, BACK = [2100, 2760], GONE = [2620, 3080], END = 3120, do1 = once(), wall = side > 0 ? B.x + B.W + B.D * .62 : B.x - B.W, y0 = B.y + B.H * .9, seed = Array.from({ length: 9 }, () => rnd(-1, 1));
    const main = (q) => { const n = Math.max(1, Math.round(26 * q)); return Array.from({ length: n + 1 }, (_, i) => { const u = i / 26; return ([mix(far, wall + side * 5 * k, u), y0 + Math.sin(u * 8) * 13 * k * (1 - u * .5) - 16 * k * u]); }); };
    const twig = (j, q, t) => { const n = Math.max(1, Math.round(12 * q)), to = [-1.55, -.75, .28][j]; return Array.from({ length: n + 1 }, (_, i) => { const u = i / 12; return ([wall + side * (4 + Math.sin(u * 7 + j * 2 + t / 260) * 2.4) * k, y0 - 16 * k + to * B.H * u * 1.05]); }); };
    return { ms: END, begin() { press(S, me.el, .4); }, step(t) {
            const c = corners(B), a = 1 - both(part(t, ...GONE));
            EDGES.forEach(([p, q], i) => { const lowest = c[p][1] > c[q][1] ? [p, q] : [q, p], up = [1, 3].includes(i) || [9, 11].includes(i), T = up ? 230 : i === 2 || i === 6 || i === 7 || i === 10 ? 40 : 460; edge(i > 7 ? w.lo : g, c[lowest[0]], c[lowest[1]], RGB.life, (i > 7 ? .9 : 1.5) * k, a * (i > 7 ? .6 : 1), both(part(t, T, T + 240))); });
            const f = part(t, 560, 820) * a;
            FACES.forEach((x, i) => film(i < 3 ? w.lo : g, x.map((j) => c[j]), RGB.life, (i === 5 ? .1 : .19) * f));
            const q = both(part(t, ...GROW)) * (1 - inn(part(t, BACK[0] + 160, BACK[1]), 1.5)), b = both(part(t, GROW[1] - 60, 1560)) * (1 - both(part(t, BACK[0] - 40, BACK[0] + 260)));
            if (q > .01) {
                const p = main(q);
                stem(g, p, 9 * k, 5.4 * k);
                for (let i = 3; i < p.length - 1; i += 4)
                    at(g, p[i][0], p[i][1], (i % 8 < 4 ? -1 : 1) * 1.1 + (side > 0 ? Math.PI : 0) + seed[i % 9] * .3 + Math.sin(t / 300 + i) * .08, 1, 1, () => leaf(g, 19 * k * Math.min(1, (p.length - i) / 6)));
            }
            if (b > .01)
                for (let j = 0; j < 3; j++) {
                    const p = twig(j, b, t);
                    stem(g, p, 5 * k, 2.6 * k);
                    for (let i = 2; i < p.length; i += 3)
                        at(g, p[i][0], p[i][1], (j < 2 ? -1 : 1) * Math.PI / 2 + seed[(i + j) % 9] * .5, side * .75, 1, () => leaf(g, 23 * k));
                }
            do1('hit', t >= GROW[1], () => { thump(w, me, 5, me); for (let i = 9; i--;)
                F.spark(wall, y0 - rnd(0, B.H), side * rnd(20, 130), rnd(-90, 60), 'leaf'); });
            if (t > 1300 && t < HOLD && often(.2))
                F.spark(wall, rnd(B.y - B.H, B.y + B.H * .6), side * rnd(10, 50), rnd(-20, 40), 'leaf', { life: rnd(.4, .8), fall: 90 });
            do1('go', t >= BACK[0] + 160, () => { for (let i = 7; i--;) {
                const p = main(1)[rnd(2, 24) | 0];
                F.spark(p[0], p[1], rnd(-40, 40), rnd(-60, 0), 'leaf', { life: rnd(.5, .9), fall: 120 });
            } });
        } };
});
export const cubeMagic = timed((w) => {
    const { S, F, hi: g, me, k } = w, B = box(w), { side, x: far } = edgeX(w), DRAW = [60, 980], HIT = 1420, RUN = [HIT, 2360], GONE = [2620, 3060], END = 3100, do1 = once(), c = corners(B);
    const way = [0, 1, 2, 3, 0, 4, 5, 1, 5, 6, 2, 6, 7, 3, 7, 4], len = way.slice(1).map((j, i) => Math.hypot(c[j][0] - c[way[i]][0], c[j][1] - c[way[i]][1])), all = len.reduce((s, x) => s + x, 0);
    const pt = (q) => { let s = clamp(q) * all, i = 0; while (i < len.length - 1 && s > len[i])
        s -= len[i++]; const a = c[way[i]], b = c[way[i + 1]], u = Math.min(1, s / len[i]); return ([mix(a[0], b[0], u), mix(a[1], b[1], u)]); };
    const wall = side > 0 ? B.x + B.W + B.D * .62 : B.x - B.W, y = B.y - B.D * .4;
    return { ms: END, begin() { press(S, me.el, .4); }, step(t) {
            const q = both(part(t, ...DRAW)), a = 1 - both(part(t, ...GONE));
            let s = q * all;
            for (let i = 0; i < len.length && s > 0; i++) {
                edge([5, 8, 9, 11, 12].includes(i) ? w.lo : g, c[way[i]], c[way[i + 1]], RGB.magic, 1.4 * k, a, Math.min(1, s / len[i]));
                s -= len[i];
            }
            if (q > 0 && q < 1) {
                const [x, yy] = pt(q);
                F.light(g, x, yy, 22 * k, .8, '226, 206, 255');
                if (often(.7))
                    F.spark(x, yy, rnd(-50, 50), rnd(-50, 50), 'force', { life: rnd(.2, .45), fall: 0 });
            }
            const f = part(t, DRAW[1] - 60, DRAW[1] + 180) * a;
            FACES.forEach((x, i) => film(i < 3 ? w.lo : g, x.map((j) => c[j]), RGB.magic, (i === 5 ? .1 : .19) * f * (1 + .8 * Math.max(0, shocks(t, [HIT], 260, 400)))));
            const p = part(t, HIT - 520, HIT);
            if (p > 0 && p < 1) {
                const x = mix(far, wall, inn(p, 1.25)), yy = y + Math.sin(p * 9) * 7 * k;
                F.light(g, x, yy, 46 * k, .75, '226, 120, 255');
                g.beginPath();
                for (let i = 0; i < 14; i++) {
                    const b = i / 14 * TAU, r = (i % 2 ? 7.5 : 12) * k * (1 + .12 * Math.sin(t / 25 + i));
                    g.lineTo(x + Math.cos(b + t / 160) * r, yy + Math.sin(b + t / 160) * r);
                }
                g.closePath();
                g.fillStyle = '#f7dcff';
                g.fill();
                g.strokeStyle = '#a13fd0';
                g.lineWidth = 2 * k;
                g.stroke();
                if (often(1))
                    F.puff('psy', x, yy, side * rnd(30, 110), rnd(-26, 26), 6 * k, 17 * k, rnd(.3, .5), { a: .6 });
            }
            if (t > RUN[0] && t < RUN[1] + 200)
                for (const d of [0, .5]) {
                    const h = both(part(t, RUN[0], RUN[1])) * 1.02 * (1 - d * .5) + d * .5, tail = .11 * (1 - part(t, RUN[1] - 60, RUN[1] + 200));
                    g.lineCap = g.lineJoin = 'round';
                    for (const [W, col] of ([[7, 'rgba(214, 90, 255, .35)'], [3.6, 'rgba(238, 170, 255, .9)'], [1.4, '#ffffff']])) {
                        g.beginPath();
                        for (let i = 0; i <= 14; i++) {
                            const [x, yy] = pt(h - tail * (1 - i / 14));
                            g.lineTo(x, yy);
                        }
                        g.strokeStyle = col;
                        g.lineWidth = W * k;
                        g.stroke();
                    }
                    const [x, yy] = pt(h);
                    F.light(g, x, yy, 30 * k, .6, '240, 180, 255');
                }
            do1('hit', t >= HIT, () => { thump(w, me, 7, me); for (let i = 22; i--;)
                F.spark(wall, y, side * rnd(20, 260), rnd(-190, 190), 'psy', { life: rnd(.25, .6), fall: 60 }); });
            if (t > RUN[1] - 120 && t < RUN[1] + 260 && often(1.6)) {
                const e = c[4];
                F.spark(e[0], e[1], rnd(-90, 60), rnd(-190, -50), rnd(0, 1) < .5 ? 'psy' : 'force', { life: rnd(.4, .8), fall: 260 });
            }
        } };
});
export const cubeAll = timed((w) => {
    const { S, F, hi: g, me, k, view: v } = w, B = box(w), PLATE = [200, 330, 460, 590, 720, 880], STORM = [1050, 2250], GONE = [2640, 3100], END = 3140, do1 = once(), c = corners(B), R = B.x + B.W + B.D * .62, L = B.x - B.W, T = B.y - B.H - B.D * .7;
    const stones = Array.from({ length: 7 }, (_, i) => ({ T: 1120 + i * 165, x: mix(L + 14 * k, R - 14 * k, [.2, .75, .45, .9, .1, .6, .34][i]), r: [15, 10, 18, 9, 13, 16, 8][i] * k, s: i % 2 ? 1 : -1 }));
    return { ms: END, begin() { for (const p of w.list)
            if (p.el !== me.el)
                go(w, p, STORM[0], STORM[1] + 160, (t) => { const q = stay(t, STORM[0], STORM[0] + 200, STORM[1] - 200, STORM[1] + 150); return { x: shiver(t + p.x, 22) * 2.6 * q, y: shiver(t + p.y, 26) * 2 * q, r: shiver(t + p.x * 2, 18) * .7 * q }; }, 90); }, step(t) {
            const a = 1 - both(part(t, ...GONE)), jar = shocks(t, stones.map((s) => s.T), 60, 20);
            const from = [[0, -1], [-1, 0], [0, 1], [1, 0], [0, -1.4], [0, 1.5]];
            FACES.forEach((f, i) => { const q = inn(part(t, PLATE[i] - 180, PLATE[i]), 2); if (q <= 0)
                return; const p = f.map((j) => ([c[j][0] + from[i][0] * (1 - q) * 130 * k, c[j][1] + from[i][1] * (1 - q) * 110 * k + jar * 1.5])), G = i < 3 ? w.lo : g; film(G, p, RGB.all, (i === 5 ? .16 : .36) * Math.min(1, q * 1.6) * a); for (let j = 0; j < 4; j++)
                edge(G, p[j], p[(j + 1) % 4], RGB.all, (i < 1 ? 1.2 : 2.3) * k, Math.min(1, q * 1.6) * a); });
            PLATE.forEach((P0, i) => do1('p' + i, t >= P0, () => { thump(w, me, 4 + i * 1.6, me); const f = FACES[i], m = f.reduce((s, j) => [s[0] + c[j][0] / 4, s[1] + c[j][1] / 4], [0, 0]); puffs(w, m[0], m[1], 0, Math.PI, 5, 130, 13); fan(w, c[f[0]][0], c[f[0]][1], 0, 3.1, 6, 190, 'gold'); }));
            if (t > STORM[0] && t < STORM[1]) {
                const s = Math.min(1.6, w.f);
                if (often(.9 * s)) {
                    const y = B.y + rnd(-1.2, 1.2) * B.H;
                    F.puff('fire', L - rnd(4, 70) * k, y, rnd(120, 260), rnd(-60, 60), 9 * k, rnd(20, 36) * k, rnd(.25, .5), { a: .9 });
                }
                if (often(.6 * s))
                    F.puff('fire', rnd(L, R), T - rnd(2, 16) * k, rnd(60, 200), rnd(-70, -10), 7 * k, rnd(16, 26) * k, rnd(.25, .45), { a: .8 });
                if (often(.8 * s))
                    F.puff('fog', R + rnd(6, 90) * k, B.y + rnd(-1.3, 1.3) * B.H, rnd(-260, -90), rnd(-60, 60), 8 * k, rnd(18, 34) * k, rnd(.3, .5), { a: .5 });
                if (often(.7))
                    F.spark(L - rnd(0, 20), B.y + rnd(-1, 1) * B.H, rnd(-160, 60), rnd(-220, 60), 'fire');
            }
            for (const s of stones) {
                const q = part(t, s.T - 330, s.T), h = (t - s.T) / 1000, top = T - s.r * .6;
                if (q <= 0 || h > .7)
                    continue;
                const x = h < 0 ? s.x + s.s * 40 * k * (1 - q) : s.x + s.s * 170 * k * h, y = h < 0 ? mix(v.t - 60 * k, top, inn(q, 1.7)) : top - 150 * k * h + 620 * k * h * h;
                g.globalAlpha = 1 - part(h, .5, .7);
                at(g, x, y, 0, 1, 1, () => rock(g, s.r, t / 200 * s.s, s.r));
                g.globalAlpha = 1;
                do1(s.T, t >= s.T, () => { thump(w, me, s.r / k * .7, me); fan(w, s.x, T, -Math.PI / 2, 1.5, 8, 260, 'gold'); puffs(w, s.x, T, -Math.PI / 2, 1.2, 4, 110, 12); });
            }
            do1('calm', t >= STORM[1] + 120, () => press(S, me.el, .2));
        } };
});
export const cubeOff = timed((w) => {
    const { S, F, hi: g, me, k } = w, B = { ...box(w), x: me.x, y: me.y }, OPEN = [560, 760, 960, 1160], LID = [620, 1500], END = 2900, do1 = once(), W = B.W, H = B.H, D = 34 * k;
    return { ms: END, begin() { press(S, me.el, .3); go(w, me, 1160, 1700, (t) => ({ y: -5 * k * hump(t, 1160, 1660), sy: 1 + .04 * hump(t, 1160, 1660) })); }, step(t) {
            const born = both(part(t, 0, 260)), rgb = '190, 214, 255', E = 1.5 * k;
            const sides = ([[[-W, -H], [W, -H], [0, -1]], [[W, -H], [W, H], [1, 0]], [[W, H], [-W, H], [0, 1]], [[-W, H], [-W, -H], [-1, 0]]]);
            sides.forEach(([a, b, n], i) => { const q = part(t, OPEN[i], OPEN[i] + 460), f = q < 1 ? inn(q, 2.2) : 1 - Math.abs(Math.sin((t - OPEN[i] - 460) / 70)) * .07 * Math.exp(-(t - OPEN[i] - 460) / 120), al = born * (1 - both(part(t, 1780 + i * 130, 2400 + i * 130))); if (al <= 0)
                return; const d = mix(-D * .28, D, f), z = 1 + (f > 0 ? 0 : 0), p = ([[B.x + a[0], B.y + a[1]], [B.x + b[0], B.y + b[1]], [B.x + b[0] * z + n[0] * d, B.y + b[1] * z + n[1] * d], [B.x + a[0] * z + n[0] * d, B.y + a[1] * z + n[1] * d]]); film(g, p, rgb, .3 * al); for (let j = 0; j < 4; j++)
                edge(g, p[j], p[(j + 1) % 4], rgb, E, al); do1(i, t >= OPEN[i], () => fan(w, B.x + (a[0] + b[0]) / 2, B.y + (a[1] + b[1]) / 2, Math.atan2(n[1], n[0]), .9, 8, 210)); do1('f' + i, t >= OPEN[i] + 460, () => { thump(w, me, 4, me); puffs(w, B.x + (a[0] + b[0]) / 2 + n[0] * D, B.y + (a[1] + b[1]) / 2 + n[1] * D, Math.atan2(n[1], n[0]), 1.1, 8, 120); }); });
            const up = part(t, ...LID), la = born * (1 - both(part(t, 900, LID[1])));
            if (la > 0) {
                const z = 1 + .16 * both(up), y = B.y - 40 * k * both(up), p = ([[B.x - W * z, y - H * z], [B.x + W * z, y - H * z], [B.x + W * z, y + H * z], [B.x - W * z, y + H * z]]);
                film(g, p, rgb, .22 * la);
                for (let j = 0; j < 4; j++)
                    edge(g, p[j], p[(j + 1) % 4], rgb, E, la);
                if (up > .3 && often(.8)) {
                    const e = rim({ l: B.x - W * z, t: y - H * z, w: W * 2 * z, h: H * 2 * z }, rnd(0, 1));
                    F.spark(e[0], e[1], rnd(-20, 20), rnd(-70, -10), 'force', { life: rnd(.3, .7), fall: -30 });
                }
            }
        } };
});
export const cubeWorn = timed((w) => {
    var _a;
    const { S, F, hi: g, me, k } = w, B = box(w), n = clamp(((_a = w.opts) === null || _a === void 0 ? void 0 : _a.total) || 2, 1, 4), { side, x: far } = edgeX(w), HIT = 780, CHIP = Array.from({ length: n }, (_, i) => HIT + 260 + i * 340), LAST = CHIP[n - 1], OFF = LAST + 780, END = OFF + 460, do1 = once(), c = corners(B), cut = [1, 3, 4, 6], wall = side > 0 ? B.x + B.W + B.D * .62 : B.x - B.W, y = B.y - B.H * .2;
    return { ms: END, begin() { press(S, me.el, .3); go(w, me, HIT, END, (t) => ({ x: -side * 3 * shocks(t, [HIT], 90), y: 2.4 * shocks(t, CHIP, 70) }), 60); }, step(t) {
            const gone = CHIP.filter((T) => t >= T).length, a = both(part(t, 40, 400)) * (1 - .2 * gone) * (1 - both(part(t, OFF, END - 40))), sag = shocks(t, CHIP, 80), b = { ...B, y: B.y + sag * 2 * k }, e = corners(b);
            FACES.forEach((f, i) => film(i < 3 ? w.lo : g, f.map((j) => e[j]), RGB.thing, (i === 5 ? .11 : .2) * a));
            EDGES.forEach(([p, q], i) => { let A = e[p], Z = e[q]; for (let j = 0; j < gone; j++) {
                if (cut[j] === p)
                    A = [mix(A[0], Z[0], .26), mix(A[1], Z[1], .26)];
                if (cut[j] === q)
                    Z = [mix(Z[0], A[0], .26), mix(Z[1], A[1], .26)];
            } edge(i > 7 ? w.lo : g, A, Z, RGB.thing, (i > 7 ? .9 : 1.5) * k, a); });
            CHIP.forEach((T, i) => { const q = part(t, i ? CHIP[i - 1] : HIT, T); if (q <= 0)
                return; const to = e[cut[i]], p = Array.from({ length: 8 }, (_, j) => { const u = j / 7 * q, z = Math.sin(j * 5.1 + i * 2) * 7 * k * (j && j < 7 ? 1 : 0); return ([mix(wall, to[0], u) + z * .4, mix(y, to[1], u) + z]); }); g.lineCap = g.lineJoin = 'round'; for (const [W, col] of ([[3.4, `rgba(20, 24, 44, ${.4 * a})`], [1.6, `rgba(255, 255, 255, ${.95 * a})`]])) {
                poly(g, p);
                g.strokeStyle = col;
                g.lineWidth = W * k;
                g.stroke();
            } });
            const h = part(t, HIT - 240, HIT), z = inn(part(t, HIT + 60, LAST), 1.4);
            if (h > 0 && z < 1) {
                const x0 = mix(far, wall, z), x1 = mix(far, wall, h);
                g.lineCap = 'round';
                for (const [W, col] of ([[17, 'rgba(255, 96, 60, .22)'], [9, 'rgba(255, 146, 70, .75)'], [3.6, '#fff4d8']])) {
                    g.beginPath();
                    for (let i = 0; i <= 12; i++) {
                        const u = i / 12;
                        g.lineTo(mix(x0, x1, u), mix(y - 40 * k, y, mix(z, h, u)) + Math.sin(u * 14 + t / 24) * 2 * k);
                    }
                    g.strokeStyle = col;
                    g.lineWidth = W * k * (.86 + .14 * Math.sin(t / 19));
                    g.stroke();
                }
                if (h >= 1) {
                    F.light(g, wall, y, 40 * k, .6, '255, 180, 100');
                    if (often(1))
                        F.spark(wall, y, side * rnd(20, 230), rnd(-190, 150), 'fire');
                }
            }
            do1('hit', t >= HIT, () => blow(w, wall, y, 8, 16, 'fire', me));
            CHIP.forEach((T, i) => do1(i, t >= T, () => { const p = c[cut[i]]; thump(w, me, 5, me); for (let j = 9; j--;)
                F.shard(p[0], p[1], rnd(-150, 150), rnd(-170, 20), rnd(3, 8) * k, ['#eaf4ff', '#8fb6e6', 'rgba(255, 255, 255, .8)'], { life: rnd(.7, 1.2) }); fan(w, p[0], p[1], 0, 3.1, 8, 180, 'ice'); }));
        } };
});
const carpet = (n, ms, make) => timed((w) => {
    const { S, F, hi: g, lo, me, k } = w, M = make(w, { me, k }), W = me.w * M.zx, H = me.h * M.zy, tex = weave(W, H, n), up = lift(w, me), ROLL = [60, 620], LAND = ms - 420, do1 = once();
    return { ms, begin() { var _a; (_a = M.begin) === null || _a === void 0 ? void 0 : _a.call(M); }, step(t) {
            var _a;
            do1('up', true, () => up.up());
            const q = both(part(t, ...ROLL)), p = M.pose(t), gone = both(part(t, LAND + 60, ms - 60)), f = (u) => M.wave(u, t) * stay(t, ROLL[1] - 100, ROLL[1] + 200, LAND - 200, LAND);
            shade(lo, me.x + p.x, me.y + p.y, W / 2, H / 2, p.h);
            const z = 1 + .13 * p.h, y = p.y - 26 * k * p.h;
            g.save();
            g.globalAlpha = 1 - gone;
            if (t >= LAND) {
                g.beginPath();
                g.rect(0, 0, S.w, S.h);
                g.roundRect(me.l, me.t, me.w, me.h, 9);
                g.clip('evenodd');
            }
            at(g, me.x + p.x, me.y + y, p.r * Math.PI / 180, z, z, () => {
                if (q < 1) {
                    const x = mix(-W / 2, W / 2, q), r = H * .17 * (1 - q * .72) + 2;
                    g.save();
                    g.beginPath();
                    g.rect(-W, -H * 2, x + W, H * 4);
                    g.clip();
                    rug(g, tex, W, H, () => 0, t, RUGS[n].c[2]);
                    g.restore();
                    g.save();
                    g.translate(x, 0);
                    g.beginPath();
                    g.roundRect(-r, -H / 2 - 1, r * 2, H + 2, r * .6);
                    const l = g.createLinearGradient(-r, 0, r, 0);
                    l.addColorStop(0, RUGS[n].c[0]);
                    l.addColorStop(.35, RUGS[n].c[3]);
                    l.addColorStop(.55, RUGS[n].c[2]);
                    l.addColorStop(1, '#1a1020');
                    g.fillStyle = l;
                    g.fill();
                    g.strokeStyle = '#17141f';
                    g.lineWidth = 1.6;
                    g.stroke();
                    g.restore();
                }
                else
                    rug(g, tex, W, H, f, t, RUGS[n].c[2]);
            });
            g.restore();
            const mid = f(.5), tilt = (f(.75) - f(.25)) / (W * .5) * 57;
            if (t < LAND + 20)
                up.draw({ x: p.x, y: y + mid * z - (q > .5 ? 3 * k : 0) * p.h, r: p.r + tilt, sx: z * .97 });
            do1('land', t >= LAND, () => { up.down(.5); thump(w, me, 6); dust(w, me.x, me.y + me.h * .5, me.w * .5, 12); });
            (_a = M.extra) === null || _a === void 0 ? void 0 : _a.call(M, t, { x: me.x + p.x, y: me.y + y + mid, W, H, z });
            if (p.h > .3 && often(.25))
                F.spark(me.x + p.x + rnd(-.5, .5) * W, me.y + y + H * .5, rnd(-20, 20), rnd(10, 60), 'gold', { life: rnd(.4, .8), fall: 40 });
        } };
});
const high = (t, ms) => stay(t, 620, 1050, ms - 860, ms - 420);
export const rugSmall = carpet(0, 3000, (w, { me, k }) => {
    const d = me.x > w.view.x ? -1 : 1, X = Math.min(92 * k, me.w * .5), way = (t) => both(part(t, 950, 2350)) * TAU;
    return { zx: 1.04, zy: 1.3, pose: (t) => { const a = way(t), q = a / TAU; return { x: d * X * (1 - Math.cos(a)) * .5, y: -Math.sin(a) * 40 * k, r: d * Math.sin(a) * 13 - d * 4 * hump(q, 0, 1), h: high(t, 3000) }; }, wave: (u, t) => Math.sin(u * 5 - t / 95) * 3.4 * k * (1.3 - u), extra: (t, q) => { if (t > 1000 && t < 2300 && often(.9))
            w.F.puff('fog', q.x - d * q.W * .5 * Math.cos(way(t)), q.y + 6 * k, rnd(-20, 20), rnd(-10, 20), 5 * k, 15 * k, rnd(.3, .55), { a: .4 }); } };
});
export const rugWave = carpet(1, 3200, (w, { me, k }) => {
    const d = me.x > w.view.x ? -1 : 1;
    return { zx: 1.12, zy: 1.42, pose: (t) => ({ x: d * 34 * k * Math.sin(part(t, 900, 2700) * Math.PI), y: 3 * k * Math.sin(t / 260), r: d * 3 * Math.sin(part(t, 900, 2700) * TAU), h: high(t, 3200) * .85 }), wave: (u, t) => Math.sin(u * 6.3 * d - t / 190) * 11 * k };
});
export const rugWind = carpet(2, 3200, (w, { me, k }) => {
    const lean = (w.view.x - me.x) * .16;
    const l = w.list.filter((p) => p.el !== me.el && Math.abs(p.x - me.x) < me.w * 1.7 && Math.abs(p.y - me.y) < 190 * k && p.h > 24);
    return { zx: 1.2, zy: 1.55, begin() { for (const p of l) {
            const X = Math.sign(p.x - me.x) || 0, Y = Math.sign(p.y - me.y) || 0;
            go(w, p, 760, 2700, (t) => { const q = stay(t, 760, 1200, 2150, 2660), s = 1 + .16 * Math.sin(t / 70 + p.x); return { x: X * 5 * k * q * s, y: Y * 6 * k * q * s, r: (X || .4) * 2.6 * q * s, sy: 1 - .1 * q * s }; }, 60);
        } }, pose: (t) => ({ x: lean * high(t, 3200), y: 2.6 * k * Math.sin(t / 230), r: 1.1 * Math.sin(t / 310), h: high(t, 3200) * 1.5 }), wave: (u, t) => (Math.abs(u - .5) ** 2 * 30 + Math.sin(u * 9 - t / 120) * 1.8) * k, extra: (t, q) => { if (t > 820 && t < 2400 && often(1.2)) {
            const s = rnd(0, 1) < .5 ? -1 : 1;
            w.F.puff('dust', q.x + s * q.W * .4, me.y + me.h * .55, s * rnd(110, 260), rnd(-20, 40), 6 * k, rnd(16, 28) * k, rnd(.4, .7), { a: .5, lo: true });
        } } };
});
export const rugCargo = carpet(3, 3400, (w, { me, k }) => {
    const p = beside(w), X = p.x - me.x, Y = p.y - me.y, load = lift(w, p), HOP = [1180, 1480], DROP = [2320, 2620], do1 = once();
    const h = (t) => high(t, 3400) * (1 - .24 * part(t, HOP[1] - 30, HOP[1] + 90) * (1 - part(t, DROP[0], DROP[0] + 100)));
    const pose = (t) => { const q = both(part(t, 760, HOP[0])) * (1 - both(part(t, 1700, 2320))), b = Math.sin(part(t, 1700, 2320) * Math.PI); return { x: X * .5 * q + (w.view.x - me.x) * .12 * high(t, 3400), y: Y * .5 * q + 7 * k * shocks(t, [HOP[1]], 130, 40) - 10 * k * b, r: Math.sign(X || 1) * (2.6 * part(t, HOP[1], HOP[1] + 200) * (1 - part(t, DROP[0], DROP[1])) + 2 * shocks(t, [HOP[1]], 160, 50)), h: h(t) }; };
    return { zx: 1.36, zy: 1.75, pose, wave: (u, t) => Math.sin(u * 5 - t / 210) * 3.2 * k + 9 * k * part(t, HOP[1], HOP[1] + 160) * (1 - part(t, DROP[0], DROP[0] + 200)) * Math.sin(u * Math.PI), extra: (t, q) => {
            if (p.el === me.el)
                return;
            do1('up', t >= HOP[0], () => load.up());
            if (t < HOP[0] || load.off)
                return;
            const a = both(part(t, ...HOP)), b = both(part(t, ...DROP)), on = a * (1 - b), tx = q.x + Math.sign(X || 0) * q.W * .1 - p.x, ty = q.y - me.h * .5 - p.y;
            const jump = -34 * k * (hump(t, HOP[0], HOP[1]) + hump(t, DROP[0], DROP[1]));
            load.draw({ x: tx * on, y: ty * on + jump, r: Math.sign(X || 1) * (6 * hump(t, HOP[0], HOP[1]) - 5 * hump(t, DROP[0], DROP[1]) + 3 * on), sx: 1 - .1 * on });
            do1('sit', t >= HOP[1], () => { thump(w, me, 5, p); puffs(w, q.x, q.y + 10 * k, Math.PI / 2, 1.2, 8); });
            do1('off', t >= DROP[1], () => { load.down(.7); thump(w, p, 7, me); dust(w, p.x, p.y + p.h * .5, p.w * .4, 10); });
        } };
});
export const WAYS = {
    'cube-of-force-k1': [cubeGas, 3050], 'cube-of-force-k2': [cubeThings, 3000], 'cube-of-force-k3': [cubeLife, 3120], 'cube-of-force-k4': [cubeMagic, 3100], 'cube-of-force-k5': [cubeAll, 3140], 'cube-of-force-k6': [cubeOff, 2900], 'cube-of-force-k7': [cubeWorn, 3300],
    'carpet-of-flying-3-ft-5-ft-l1': [rugSmall, 3000], 'carpet-of-flying-4-ft-6-ft-l1': [rugWave, 3200], 'carpet-of-flying-5-ft-7-ft-l1': [rugWind, 3200], 'carpet-of-flying-6-ft-9-ft-l1': [rugCargo, 3400],
};
