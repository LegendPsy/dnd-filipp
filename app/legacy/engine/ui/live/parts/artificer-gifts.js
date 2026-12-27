// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/artificer-gifts.js
import { press } from '../kit.js';
import { shades } from '../ways.js';
import { often, sole, timed } from './circle1-draw.js';
import { foe } from '../holds/first.js';
import { dust, go, hump, on, roomy } from './spells3a-kit.js';
import { jolt } from './fighter-draw.js';
import { fan, lift, over, thump } from './fighter-kit.js';
import { at, both, BRASS, clamp, gear, ink, inn, IRON, mix, out, part, poly, rivet, rnd, round, sheen, strut, TAU, tube } from './artificer-draw.js';
import { click, inout, once, rise, slow, stand, steam, stood } from './artificer-kit.js';
export const braced = timed((w) => {
    const { S, F, hi: g, lo, me, view: v, k } = w, dir = me.x > v.x + 4 ? -1 : 1, side = w.list.filter((q) => q.el !== me.el && (q.x - me.x) * dir < 24 && Math.hypot(q.x - me.x, q.y - me.y) < 230).sort((a, c) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(c.x - me.x, c.y - me.y)), p = side[0] || roomy(w, 0, 130), HIT = 190, GRAB = 330, HOLD = 560, LIFT = [700, 1040], END = 1300, do1 = once(), room = dir > 0 ? v.l + v.w - me.l - me.w : me.l - v.l, D = clamp(room - 4, 10, 34) * k, b = lift(w, me), A = 24, floor = me.t + me.h;
    const X = me.x - p.x, Y = me.y - p.y, L = Math.hypot(X, Y) || 1;
    const fall = (t) => { const q = t < GRAB ? inn(part(t, HIT, GRAB), 1.3) * .8 : t < LIFT[0] ? mix(.8, 1, out(part(t, GRAB, HOLD), 3)) + .03 * Math.sin(t / 13) * (1 - part(t, HOLD, LIFT[0])) : 1 - both(over(t, LIFT)); const o = jolt(t, LIFT[1], 90, 34); return { x: -dir * D * .35 * hump(t, HIT, LIFT[1]) * 0 + dir * D * q, y: -me.h * .16 * q, r: dir * (A * q - 4 * o), sy: 1 - .06 * Math.abs(o) }; };
    return { ms: END - 40, begin() { b.up(); if (p.el !== me.el)
            go(w, p, 0, 640, (t) => { const q = t < HIT ? inn(part(t, 40, HIT), 1.9) - .16 * hump(t, 0, 90) : 1 - both(part(t, HIT + 30, 640)); const m = Math.max(8, L * .32); return { x: X / L * m * q, y: Y / L * m * q, r: 5 * q * dir }; }, 48); }, step(t) {
            if (b.off)
                return;
            const q = fall(t), a = q.r * Math.PI / 180, on1 = out(part(t, GRAB - 60, GRAB), 3) * (1 - inn(part(t, LIFT[1] + 40, LIFT[1] + 170), 1.6));
            const pt = (x, y) => ([me.x + q.x + Math.cos(a) * x - Math.sin(a) * y, me.y + q.y + Math.sin(a) * x + Math.cos(a) * y]);
            const slip = 15 * k * out(part(t, GRAB, HOLD), 2.4);
            if (on1 > 0)
                for (const [i, u, reach] of ([[0, .4, 34], [1, .06, 12]])) {
                    const root = pt(dir * me.w * u, me.h * .2), foot = ([root[0] + dir * (reach * k + slip), floor + 13 * k]), end = ([mix(root[0], foot[0], on1), mix(root[1], foot[1], on1)]);
                    if (slip > 0) {
                        const f = 1 - part(t, LIFT[1], END - 60);
                        for (const z of [-4, 0, 4]) {
                            lo.beginPath();
                            lo.moveTo(foot[0] - dir * slip * 1.1, foot[1] + 4 * k + z * k);
                            lo.lineTo(foot[0], foot[1] + 4 * k + z * k);
                            lo.strokeStyle = `rgba(236, 222, 196, ${.6 * f})`;
                            lo.lineWidth = 1.8 * k;
                            lo.lineCap = 'round';
                            lo.stroke();
                        }
                    }
                    strut(g, root, end, (i ? 10 : 12) * k, 26 * k);
                    at(g, end[0], end[1], 0, 1, 1, () => { poly(g, [[-11 * k, 5 * k], [-7 * k, -4 * k], [7 * k, -4 * k], [11 * k, 5 * k], [6 * k, 8 * k], [2 * k, 5 * k], [-2 * k, 8 * k], [-6 * k, 5 * k]], true); ink(g, sheen(g, 10 * k, BRASS), 1.2, BRASS[3]); });
                }
            b.draw(q);
            do1('hit', t >= HIT, () => { const x = me.x - X / L * me.w * .48, y = me.y - Y / L * me.h * .48; fan(w, x, y, Math.atan2(Y, X), 1.2, 22, 360); thump(w, p, 11, me); });
            do1('grab', t >= GRAB, () => { for (const u of [.4, .06]) {
                const [x] = pt(dir * me.w * u, 0);
                fan(w, x + dir * 24 * k, floor + 13 * k, dir > 0 ? -.4 : Math.PI + .4, .8, 18, 380);
            } dust(w, me.x + dir * me.w * .5, floor + 12 * k, 26 * k, 10); thump(w, me, 6); });
            if (t > GRAB && t < HOLD && often(.8))
                F.spark(me.x + dir * (me.w * .4 + 40 * k + slip), floor + 16 * k, -dir * rnd(60, 260), rnd(-120, -10), 'steel', { life: rnd(.15, .35) });
            if (t > LIFT[0] && t < LIFT[1] && often(.5)) {
                const [x, y] = pt(dir * me.w * .36, me.h * .3);
                steam(w, x, y, dir > 0 ? -.3 : Math.PI + .3, 2, 170, 17);
            }
            do1('up', t >= LIFT[1], () => { thump(w, me, 8); dust(w, me.x, floor, me.w * .5, 10); });
            if (t >= END - 70) {
                b.down(.3);
                for (const u of [-1, 1])
                    click(w, me.x + u * me.w * .4, me.t + me.h, 5, 0);
            }
        } };
});
export const windingPath = timed((w) => {
    const { S, F, hi: g, lo, me, view: v, k } = w, b = lift(w, me), sx = me.x < v.x ? 1 : -1, sy = me.y > v.t + v.h * .5 ? -1 : 1, in1 = (x, y) => ([clamp(x, v.l + me.w * .4, v.l + v.w - me.w * .4), clamp(y, v.t + me.h * .7, v.t + v.h - me.h * .9)]);
    const PTS = ([[me.x, me.y], in1(me.x + sx * 74 * k, me.y + sy * 34 * k), in1(me.x + sx * 118 * k, me.y + sy * 92 * k), in1(me.x + sx * 44 * k, me.y + sy * 136 * k), in1(me.x + sx * 90 * k, me.y + sy * 188 * k)]), N = PTS.length - 1, WALK = 175, GO0 = 60, STAY = GO0 + WALK * N, WIND = [STAY + 60, STAY + 400], BACK = 62, HOME = WIND[1] + BACK * N + 30, END = HOME + 420, do1 = once();
    const prints = [];
    for (let i = 0; i < N; i++) {
        const [x0, y0] = PTS[i], [x1, y1] = PTS[i + 1], a = Math.atan2(y1 - y0, x1 - x0);
        for (let j = 0; j < 4; j++) {
            const q = (j + .5) / 4, s = j % 2 ? 1 : -1;
            prints.push({ x: mix(x0, x1, q) - Math.sin(a) * s * 10 * k, y: mix(y0, y1, q) + Math.cos(a) * s * 10 * k, a, T: GO0 + WALK * (i + q), i });
        }
    }
    const pos = (t) => { const z = clamp((t - GO0) / WALK, 0, N), i = Math.min(N - 1, Math.floor(z)), q = both(z - i), [x0, y0] = PTS[i], [x1, y1] = PTS[i + 1]; return { x: mix(x0, x1, q) - me.x, y: mix(y0, y1, q) - me.y - Math.abs(Math.sin((z - i) * TAU)) * 9 * k * (z < N ? 1 : 0), r: Math.sin((z - i) * TAU) * 6 * (z < N ? 1 : 0) }; };
    return { ms: END - 40, begin() { b.up(); }, step(t) {
            if (b.off)
                return;
            const back = t < WIND[1] ? -1 : (t - WIND[1]) / BACK;
            for (const f of prints) {
                if (t < f.T)
                    continue;
                const old = N - 1 - f.i, lit = back < 0 ? 0 : clamp(1 - Math.abs(back - old - .3) * 1.1), off = back < 0 ? 0 : part(back, old + .6, old + 3.4), a = part(t, f.T, f.T + 70) * (1 - off);
                if (a <= 0)
                    continue;
                at(lo, f.x, f.y, f.a + Math.PI / 2, 1, 1, () => { sole(lo, 9 * k * (1 + .25 * lit), a * .85); });
                if (lit > 0)
                    F.light(lo, f.x, f.y, 30 * k, .8 * lit, '255, 214, 130');
                else
                    F.light(lo, f.x, f.y, 15 * k, .34 * a, '255, 206, 120');
            }
            if (t < WIND[1]) {
                const q = pos(t), hum = t > WIND[0] ? Math.sin(t / 8) * 1.8 * over(t, WIND) : 0;
                b.draw({ ...q, x: q.x + hum, sx: 1 - .05 * over(t, WIND), sy: 1 + .03 * over(t, WIND) });
                if (t > STAY) {
                    const o = out(part(t, STAY, STAY + 90), 2), x = PTS[N][0] + sx * me.w * .36, y = PTS[N][1] + me.h * .44;
                    at(g, x, y, 0, 1, 1, () => { gear(g, 15 * k * o, 10, -Math.floor(part(t, WIND[0], WIND[1]) * 5) * .5 - out((part(t, WIND[0], WIND[1]) * 5) % 1, 4) * .5); });
                }
            }
            else if (t < HOME) {
                for (let i = 0; i < N; i++) {
                    const old = N - i, z = back - i;
                    const show = z < 0 || z > 1.7 ? 0 : 1 - part(z, .5, 1.7);
                    if (show <= 0)
                        continue;
                    const [x0, y0] = PTS[old], [x1, y1] = PTS[old - 1], q = clamp(z);
                    b.draw({ x: mix(x0, x1, q) - me.x, y: mix(y0, y1, q) - me.y, sx: 1 - .3 * Math.sin(q * Math.PI), sy: 1 - .16 * Math.sin(q * Math.PI) }, .75 * show);
                    const l = g.createLinearGradient(x0, y0, mix(x0, x1, q) + .1, mix(y0, y1, q));
                    l.addColorStop(0, 'rgba(255, 214, 130, 0)');
                    l.addColorStop(1, `rgba(255, 232, 176, ${.75 * show})`);
                    g.strokeStyle = l;
                    g.lineCap = 'round';
                    for (const n of [-13, -4, 5, 14]) {
                        const a = Math.atan2(y1 - y0, x1 - x0);
                        g.beginPath();
                        g.moveTo(x0 - Math.sin(a) * n * k, y0 + Math.cos(a) * n * k);
                        g.lineTo(mix(x0, x1, q) - Math.sin(a) * n * k, mix(y0, y1, q) + Math.cos(a) * n * k);
                        g.lineWidth = 2.2 * k * show;
                        g.stroke();
                    }
                }
            }
            else {
                const q = jolt(t, HOME, 110, 34);
                b.draw({ y: 6 * q, sx: 1 + .07 * q, sy: 1 - .15 * q });
            }
            for (let i = 0; i < 5; i++)
                do1('w' + i, t >= WIND[0] + i * (WIND[1] - WIND[0]) / 5, () => click(w, PTS[N][0] + sx * me.w * .36, PTS[N][1] + me.h * .44, 5, 0));
            for (let i = 0; i < N * 2; i++)
                do1('p' + i, t >= GO0 + WALK * (i + .5) / 2, () => { const f = prints[i * 2]; if (f)
                    F.puff('dust', f.x, f.y, rnd(-20, 20), -20, 3 * k, 11 * k, .3, { a: .6 }); });
            do1('home', t >= HOME, () => { thump(w, me, 13); dust(w, me.x, me.t + me.h, me.w * .5, 16); for (let i = 20; i--;) {
                const a = rnd(0, TAU);
                F.spark(me.x + Math.cos(a) * me.w * .5, me.y + Math.sin(a) * me.h * .5, Math.cos(a) * rnd(60, 260), Math.sin(a) * rnd(60, 200), 'gold', { life: rnd(.25, .5) });
            } });
            if (t >= END - 60)
                b.down(0);
        } };
});
function lampBlade(g, L, b, open) {
    const N = 7, body = () => poly(g, [[0, -b], [L * .84, -b * .86], [L, 0], [L * .84, b * .86], [0, b]], true);
    body();
    const l = g.createLinearGradient(0, -b, 0, b);
    if (open > 0) {
        l.addColorStop(0, '#e08a2c');
        l.addColorStop(.3, '#ffd27a');
        l.addColorStop(.5, '#fffbe8');
        l.addColorStop(.7, '#ffd27a');
        l.addColorStop(1, '#d97e24');
    }
    else {
        l.addColorStop(0, '#5a5648');
        l.addColorStop(1, '#3a372f');
    }
    ink(g, l, 1.5, IRON[3]);
    g.save();
    body();
    g.clip();
    for (let i = 0; i < N; i++) {
        const q = out(clamp(open * N - i), 2.4), x = i * L / N, W = L / N + .6;
        if (q >= 1)
            continue;
        for (const s of [-1, 1]) {
            g.beginPath();
            g.rect(x, s > 0 ? b * q : -b, W, b * (1 - q));
            g.fillStyle = round(g, -b, b, IRON);
            g.fill();
            g.strokeStyle = IRON[3];
            g.lineWidth = 1;
            g.stroke();
        }
    }
    g.restore();
    g.save();
    body();
    g.clip();
    for (let i = 1; i < N; i++) {
        g.beginPath();
        g.rect(i * L / N - b * .16, -b, b * .32, b * 2);
        g.fillStyle = round(g, -b, b, BRASS);
        g.fill();
    }
    g.restore();
    for (let i = 0; i < N; i++) {
        const q = out(clamp(open * N - i), 2.4);
        if (q <= 0)
            continue;
        const x = (i + .15) * L / N, W = L / N * .7, e = i === N - 1 ? .55 : 1;
        for (const s of [-1, 1]) {
            poly(g, [[x, s * b * .92 * e], [x + W, s * b * .86 * e], [x + W * 1.25, s * b * (.9 + .9 * q) * e], [x + W * .3, s * b * (.96 + .9 * q) * e]], true);
            ink(g, s > 0 ? IRON[2] : IRON[0], .9, IRON[3]);
        }
    }
    tube(g, -L * .24, L * .22, b * 1.15, ['#d8ab78', '#8a5836', '#4d2f1c', '#22140b'], 3);
    rivet(g, -L * .26, 0, b * .75);
    g.beginPath();
    g.roundRect(-b * .55, -b * 2.6, b * 1.1, b * 5.2, b * .4);
    ink(g, round(g, -b * 2.6, b * 2.6, BRASS), 1.4, BRASS[3]);
    gear(g, b * 1.05, 9, open * 6);
}
export const lanternBlade = timed((w) => {
    const { S, F, hi: g, me, k } = w, L = 92 * k, H = L * 1.34, y = stand(w, H), OPEN = [280, 900], DOWN = [1150, 1360], END = 1620, do1 = once(), N = 7;
    return { ms: END, begin() { press(S, me.el, .5); go(w, me, 0, END, (t) => ({ y: 5 * hump(t, DOWN[1] - 30, DOWN[1] + 140), sy: 1 - .06 * hump(t, DOWN[1] - 30, DOWN[1] + 140) }), 40); }, step(t) {
            const up = out(part(t, 0, 220), 2.4) * (1 - inn(over(t, DOWN), 1.9)), q = part(t, OPEN[0], OPEN[1]), i = Math.floor(q * N), open = (i + out(clamp((q * N - i) * 1.8), 2)) / N, lit = open * (1 - part(t, DOWN[1], END)), ly = mix(y - L * .72, me.y, inn(over(t, DOWN), 1.9));
            if (lit > 0) {
                shades(w, me.x, ly, 16 * k * lit, .26 * lit, 320 * k);
                F.light(g, me.x, ly, 250 * k * (.5 + .5 * lit), .46 * lit, '255, 226, 160');
                F.light(g, me.x, ly, 90 * k, .5 * lit, '255, 246, 220');
            }
            rise(g, w, me.x, y, H, up, () => at(g, 0, -L * .27, -Math.PI / 2, 1, 1, () => { if (open > 0) {
                g.save();
                g.shadowColor = 'rgba(255, 226, 150, .9)';
                g.shadowBlur = 18 * k * open;
                poly(g, [[0, -4 * k], [L * open, -4 * k], [L * open, 4 * k], [0, 4 * k]], true);
                g.fillStyle = '#fff';
                g.fill();
                g.restore();
            } lampBlade(g, L, 7.6 * k, open); }));
            for (let j = 0; j < N; j++)
                do1(j, t >= OPEN[0] + (j + .3) * (OPEN[1] - OPEN[0]) / N, () => { const yy = y - L * (.27 + (j + .5) / N); for (const s of [-1, 1])
                    fan(w, me.x + s * 8 * k, yy, s > 0 ? 0 : Math.PI, .5, 5, 240, 'gold'); thump(w, me, 1.4 + j * .4); });
            do1('in', t >= DOWN[1], () => { thump(w, me, 8); fan(w, me.x, me.y, -Math.PI / 2, 1.5, 18, 300, 'gold'); });
            if (lit > .4 && often(.3))
                F.dot('s', me.x + rnd(-60, 60) * k, ly + rnd(-60, 60) * k, rnd(-8, 8), rnd(-26, -8), { ramp: [[.5, '#fff7dc'], [1, '#ffd98a']], r: rnd(.5, 1.1), life: rnd(.5, .9), len: .01, drag: 0 });
        } };
});
export const flashPan = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = roomy(w, 0, 130), ok = stood(w), H = 78 * k, y = stand(w, H), dir = p.x >= me.x ? 1 : -1, COCK = 300, FLASH = 430, DOWN = 760, END = 1700, do1 = once(), fx = me.x, fy = y - 64 * k, X = me.x - p.x, Y = me.y - p.y, D = Math.hypot(X, Y) || 1;
    return { ms: END, begin() {
            press(S, me.el, .4);
            if (p.el !== me.el) {
                go(w, p, 40, END, (t) => { const q = both(part(t, 60, FLASH - 60)), z = 1 - out(part(t, FLASH, FLASH + 130), 2), m = Math.min(46 * k, D * .3) * q * z; if (ok) {
                    const a = part(t, FLASH - 60, FLASH) * (1 - both(part(t, 1100, 1400)));
                    return { x: X / D * m, y: Y / D * m, r: -dir * 3 * a, sx: 1 - .55 * a };
                } const s = part(t, FLASH, FLASH + 200) * (1 - part(t, 1400, END)); return { x: X / D * m + Math.sin((t - FLASH) / 118) * 15 * k * s + dir * 9 * k * s, y: Y / D * m + Math.sin((t - FLASH) / 83) * 5 * k * s, r: Math.sin((t - FLASH) / 118 + .6) * 6 * s }; }, 80);
                if (!ok)
                    S.move(p.el, [{ filter: 'none' }, { filter: 'brightness(2.9) contrast(.8) sepia(.5)', offset: .01 }, { filter: 'brightness(2.3) contrast(.8) sepia(.5)', offset: .14 }, { filter: 'brightness(.42) grayscale(1) blur(1.6px)', offset: .3 }, { filter: 'brightness(.5) grayscale(1) blur(1.2px)', offset: .74 }, { filter: 'none' }], { delay: FLASH, duration: END - FLASH, easing: 'linear' });
            }
        }, step(t) {
            const up = inout(t, 0, 190, DOWN, DOWN + 190), hot = t < FLASH ? 0 : Math.exp(-(t - FLASH) / 120), cock = t < COCK ? -.9 * part(t, 180, COCK - 20) : -.9 + 1.65 * inn(part(t, COCK + 60, FLASH), 2.4);
            rise(g, w, me.x, y, H, up, () => {
                at(g, 0, 0, -Math.PI / 2, 1, 1, () => { tube(g, 0, 50 * k, 7 * k, ['#d8ab78', '#8a5836', '#4d2f1c', '#22140b']); tube(g, 8 * k, 14 * k, 11 * k); tube(g, 46 * k, 6 * k, 14 * k); });
                g.beginPath();
                g.moveTo(-34 * k, -56 * k);
                g.quadraticCurveTo(0, -88 * k, 34 * k, -56 * k);
                g.closePath();
                ink(g, sheen(g, 32 * k, hot > .2 ? ['#ffffff', '#fff6d8', '#ffe2a0'] : ['#f4f8fc', '#a9b6c4', '#5c6877']), 1.4, IRON[3]);
                g.beginPath();
                g.roundRect(-37 * k, -57 * k, 74 * k, 8 * k, 3 * k);
                ink(g, round(g, -57 * k, -49 * k, BRASS), 1.4, BRASS[3]);
                if (t < FLASH) {
                    g.beginPath();
                    g.moveTo(-28 * k, -57 * k);
                    g.quadraticCurveTo(0, -67 * k, 28 * k, -57 * k);
                    g.closePath();
                    ink(g, '#cfd4dc', 1, '#5c6370');
                }
                at(g, -dir * 40 * k, -50 * k, 0, dir, 1, () => { at(g, 0, 0, cock, 1, 1, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-3 * k, -16 * k, 9 * k, -21 * k); g.strokeStyle = IRON[3]; g.lineWidth = 6.4 * k; g.lineCap = 'round'; g.stroke(); g.strokeStyle = IRON[1]; g.lineWidth = 3.8 * k; g.stroke(); poly(g, [[6 * k, -25 * k], [17 * k, -23 * k], [13 * k, -15 * k], [6 * k, -17 * k]], true); ink(g, '#8f867a', 1, '#26211c'); }); gear(g, 7 * k, 8, cock); });
            });
            if (hot > .02) {
                shades(w, fx, fy, 30 * k, .5 * hot, 900);
                F.light(g, fx, fy, 330 * k, .85 * hot, '255, 250, 232');
                F.light(g, fx, fy, 120 * k, hot, '255, 255, 255');
                g.save();
                g.globalCompositeOperation = 'lighter';
                for (let i = 0; i < 9; i++) {
                    const a = -Math.PI / 2 + (i - 4) * .5 + .1 * Math.sin(i * 7), L = (200 + 90 * Math.sin(i * 3.1)) * k, l = g.createRadialGradient(fx, fy, 6, fx, fy, L);
                    l.addColorStop(0, `rgba(255, 252, 236, ${.55 * hot})`);
                    l.addColorStop(1, 'rgba(255, 240, 200, 0)');
                    g.fillStyle = l;
                    g.beginPath();
                    g.moveTo(fx, fy);
                    g.lineTo(fx + Math.cos(a - .06) * L, fy + Math.sin(a - .06) * L);
                    g.lineTo(fx + Math.cos(a + .06) * L, fy + Math.sin(a + .06) * L);
                    g.fill();
                }
                g.restore();
            }
            do1('cock', t >= COCK - 20, () => click(w, fx - dir * 40 * k, fy + 8 * k, 5, 1.5));
            do1('flash', t >= FLASH, () => { thump(w, me, 12, p); for (let i = 34; i--;) {
                const a = -Math.PI / 2 + rnd(-1.7, 1.7), z = rnd(120, 560);
                F.spark(fx + rnd(-20, 20) * k, fy + 8 * k, Math.cos(a) * z, Math.sin(a) * z, 'rad', { life: rnd(.2, .55) });
            } for (let i = 13; i--;)
                F.puff('fog', fx + rnd(-24, 24) * k, fy, rnd(-60, 60), rnd(-170, -60), 9 * k, rnd(24, 44) * k, rnd(.7, 1.2), { a: .7 }); });
            if (ok && t > FLASH && t < FLASH + 60 && often(1))
                F.spark(p.x + (me.x > p.x ? 1 : -1) * p.w * .3, p.y, rnd(-90, 90), rnd(-120, 40), 'steel');
        } };
});
function lazyTongs(g, L, n, h, k) {
    const step = L / n, b = Math.sqrt(Math.max(9 * k * k, h * h - step * step)) / 2;
    g.lineCap = 'round';
    for (const s of [-1, 1])
        for (const [lw, c] of ([[6.6, IRON[3]], [4.2, s > 0 ? IRON[1] : IRON[2]], [1.2, IRON[0]]])) {
            g.strokeStyle = c;
            g.lineWidth = lw * k;
            for (let i = 0; i < n; i++) {
                g.beginPath();
                g.moveTo(i * step, s * b);
                g.lineTo((i + 1) * step, -s * b);
                g.stroke();
            }
        }
    for (let i = 0; i < n; i++) {
        rivet(g, (i + .5) * step, 0, 3.4 * k);
        for (const s of [-1, 1])
            rivet(g, i * step, s * b, 2.6 * k);
    }
}
export const springShield = timed((w) => {
    const { S, F, hi: g, lo, me, k } = w, p = foe(w, 125), X = p.x - me.x, Y = p.y - me.y, D = Math.hypot(X, Y) || 1, ux = X / D, uy = Y / D, a = Math.atan2(uy, ux), FIRE = 300, HIT = 380, FAR = 700, HOLD = 900, END = 1500, do1 = once(), edge0 = Math.min(me.w * .5 / Math.max(.05, Math.abs(ux)), me.h * .5 / Math.max(.05, Math.abs(uy))), pe = Math.min(p.w * .5 / Math.max(.05, Math.abs(ux)), p.h * .5 / Math.max(.05, Math.abs(uy)));
    const lunge = Math.min(D * .34, 58 * k), meet = Math.max(8, D - lunge - pe), away = 74 * k;
    const run = (t) => (t < HIT ? 9 * k * hump(t, 0, 130) - lunge * inn(part(t, 120, HIT), 1.7) : t < HOLD ? mix(-lunge, away, out(part(t, HIT, FAR), 2.6)) : away * (1 - both(part(t, HOLD, END - 40))));
    const reach = (t) => (t < FIRE ? 0 : t < HIT ? mix(edge0 * .4, meet, inn(part(t, FIRE, HIT), 1.5)) : t < 560 ? mix(meet, meet + 40 * k, out(part(t, HIT, 560), 2)) : mix(meet + 40 * k, 0, both(part(t, 620, 1000))));
    return { ms: END, begin() { if (p.el !== me.el)
            go(w, p, 0, END, (t) => { const m = run(t), z = jolt(t, HIT, 120, 40); return { x: ux * m, y: uy * m, r: (ux >= 0 ? 1 : -1) * (t < HIT ? -4 * part(t, 120, HIT) : 9 * z), sx: 1 - .1 * Math.abs(ux) * Math.max(0, z), sy: 1 - .16 * Math.abs(uy) * Math.max(0, z) }; }, 80); go(w, me, FIRE, 1200, (t) => { const q = jolt(t, FIRE, 90, 28) + .5 * jolt(t, 1000, 70, 26); return { x: -ux * 8 * q * k, y: -uy * 8 * q * k, sy: 1 - .05 * q }; }, 50); }, step(t) {
            const L = reach(t), q = run(t);
            if (t > HIT) {
                const f = 1 - part(t, 1000, END - 60), d0 = D - lunge + 8, d1 = D + Math.min(away, Math.max(q, t < HOLD ? q : away));
                lo.lineCap = 'round';
                for (const z of [-.34, -.2, .2, .34]) {
                    const n = z * Math.min(p.w, p.h * 2.4), x0 = me.x + ux * d0 - uy * n, y0 = me.y + uy * d0 + ux * n;
                    lo.beginPath();
                    lo.moveTo(x0, y0);
                    lo.lineTo(me.x + ux * d1 - uy * n, me.y + uy * d1 + ux * n);
                    lo.strokeStyle = `rgba(236, 222, 196, ${.62 * f})`;
                    lo.lineWidth = 2.6 * k;
                    lo.stroke();
                }
            }
            if (L > 1 && t < 1010)
                on(g, me, { r: a * 180 / Math.PI }, () => {
                    g.save();
                    const s0 = Math.min(edge0 * .4, L);
                    g.translate(s0, 0);
                    lazyTongs(g, Math.max(2, L - s0 - 8 * k), Math.max(3, Math.round((meet - s0) / (24 * k))), 34 * k, k);
                    g.restore();
                    at(g, L - 4 * k, 0, 0, 1, 1, () => { const R = 31 * k; g.beginPath(); g.ellipse(0, 0, 12 * k, R, 0, 0, TAU); ink(g, sheen(g, R, IRON), 1.8, IRON[3]); g.beginPath(); g.ellipse(3 * k, 0, 9 * k, R * .8, 0, 0, TAU); ink(g, sheen(g, R, BRASS), 1.4, BRASS[3]); g.beginPath(); g.ellipse(6 * k, 0, 6 * k, R * .34, 0, 0, TAU); ink(g, sheen(g, R * .4, IRON), 1.3, IRON[3]); for (const s of [-.6, .6])
                        rivet(g, 5 * k, s * R, 2.6 * k); });
                });
            do1('fire', t >= FIRE, () => { steam(w, me.x + ux * edge0, me.y + uy * edge0, a + 1.4, 6, 140, 16); steam(w, me.x + ux * edge0, me.y + uy * edge0, a - 1.4, 6, 140, 16); });
            do1('hit', t >= HIT, () => { const x = me.x + ux * meet, y = me.y + uy * meet; fan(w, x, y, a, 1.5, 44, 560); thump(w, { ...me, x, y }, 15, me, p); F.light(g, x, y, 90 * k, .6, '255, 236, 190'); });
            if (t > HIT && t < FAR && often(1.4)) {
                const d = D + q + pe * .6;
                F.puff('dust', me.x + ux * d - uy * rnd(-.4, .4) * p.w, me.y + uy * d + ux * rnd(-.4, .4) * p.h, -ux * rnd(20, 90), -uy * rnd(20, 90) - 20, 5 * k, rnd(12, 22) * k, rnd(.3, .5), { a: .75 });
            }
            do1('shut', t >= 1000, () => click(w, me.x + ux * edge0 * .6, me.y + uy * edge0 * .6, 12, 5));
        } };
});
export const WAYS = {
    'magical-strength-stand': slow(braced, 1300, 1.7, 600, 400), 'winding-path-step': slow(windingPath, 1700, 1.5, 780, 200), 'radiant-weapon-light': slow(lanternBlade, 1620, 1.6, 960, 400), 'radiant-weapon-flash': slow(flashPan, 1700, 1.55, 375, 200), 'repulsion-shield-push': slow(springShield, 1500, 1.7, 730, 250),
};
