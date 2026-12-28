// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells6a-mind.js
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { put } from '../lens.js';
import { foe } from '../holds/first.js';
import { jag, volt } from '../../roll-fx/draw.js';
import { often, timed, times } from './circle1-draw.js';
import { twin } from './spells5a-kit.js';
import { cards, dust, go, hump, on, rest, tone } from './spells3a-kit.js';
import { cloud, seg } from './feats-kit.js';
import { clear } from './redo2.js';
import { ready } from './redo2-rolls.js';
import { at, bake, chips, crowd, hold, inside, lay, once, ring, smoke, spray, TAU } from './spells6a-kit.js';
import { CAGE, INK, PANE, PETRI } from './spells6a-lens.js';
const SOUL = '130, 240, 214', PSI = '206, 110, 240';
export const eyebite = timed((w) => {
    var _a;
    const { S, F, hi: g, me, view: v, k } = w, ms = 3100, p = foe(w, 170 * k), solo = p.el === me.el, REACH = [640, 1360], NOD = [1500, 1980], WAKE = 2080, DROP = [2240, 2560], one = once(), E = solo ? ([me.x, me.y - 90 * k]) : ([p.x, p.y]), x = Math.max(v.l, Math.min(me.l, E[0]) - 50 * k), y = Math.max(v.t, Math.min(me.t, E[1]) - 50 * k), W = Math.min(v.l + v.w, Math.max(me.l + me.w, E[0]) + 50 * k) - x, H = Math.min(v.t + v.h, Math.max(me.t + me.h, E[1]) + 50 * k) - y, q = clear(W, H, 190000), way = (_a = w.opts) === null || _a === void 0 ? void 0 : _a.way;
    return { ms, begin() {
            ready(INK);
            press(S, me.el, .5);
            if (solo)
                return;
            go(w, p, REACH[1] - 60, ms, (t) => { const t0 = ring(t - REACH[1], 110, 40), a = both(seg(t, NOD)) * (1 - out(part(t, WAKE, WAKE + 90), 2)), b = both(seg(t, DROP)), z = ring(t - DROP[1], 130, 46), up = 1 - both(part(t, ms - 200, ms)); return { x: 5 * k * t0, y: (7 * a + 13 * b * up + 4 * z * b) * k, r: (9 * a + 7 * b + 2 * z * b) * up + (t > WAKE && t < DROP[0] ? Math.sin(t / 14) * 1.2 : 0), sy: 1 - .05 * a - (.16 * b + .05 * z * b) * up }; }, 90);
            tone(w, p, REACH[1] - 80, ms, 'saturate(.12) brightness(.6)', .3, .88);
        }, step(t, o) {
            const off = both(part(o, 0, 420)), fl = both(part(t, 80, 640)) * (1 - off), reach = both(seg(t, REACH)) * 1.06 * (1 - both(part(t, 2500, ms + 60)));
            if (fl > .01)
                put(g, INK, x, y, W, H, q(t), { B: [me.x - x, me.y - y, me.w / 2, me.h / 2], E: [E[0] - x, E[1] - y], GO: reach, FL: fl, t: t / 1000, AL: Math.min(1, fl * 1.4) });
            if (t < 760)
                for (let i = times(1.4); i--;) {
                    const a = rnd(0, TAU), d = rnd(60, 150) * k;
                    F.puff('necro', me.x + Math.cos(a) * d, me.y + Math.sin(a) * d * .7, -Math.cos(a) * d * 1.8, -Math.sin(a) * d * 1.3, 11 * k, 5, .5, { a: .5 });
                }
            one('hit', t >= REACH[1], () => { smoke(F, 'necro', E[0], E[1], 0, Math.PI, 12, 150 * k, 24 * k, { a: .7 }); if (!solo)
                press(S, p.el, 0); });
            one('sleep', t >= DROP[1] && !solo, () => { dust(w, p.x, p.t + p.h + 8 * k, p.w * .5, 14); shove(S, p, { push: 5, far: 110 * k, list: rest(w, p) }); });
            void way;
            if (o > 0 && o < 260)
                for (let i = times(2); i--;)
                    F.dot('s', me.x + rnd(-.4, .4) * me.w, me.y + rnd(-.4, .4) * me.h, 0, 0, { ramp: [[.4, '#e2b8ff'], [1, '#4a1a70']], r: rnd(1, 2.4) * k, life: .5, fall: 0, drag: 4, to: { x: w.c.x, y: w.c.y, k: 70 } });
        } };
});
export const massSuggestion = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, END = 3400, team = crowd(w, 12), SEND = 520, one = once(), all = team.map((p, i) => { const d = Math.hypot(p.x - me.x, p.y - me.y); return { p, i, T: SEND + i * 38, A: SEND + i * 38 + 330 + d * .9, bend: (i % 2 ? 1 : -1) * Math.min(60 * k, d * .3) }; }), DANCE = Math.max(1500, ...all.map((a) => a.A)) + 60, KNEEL = DANCE + 860;
    const act = (t) => { const a = Math.sin(part(t, DANCE, DANCE + 760) * TAU), b = hold(t, KNEEL, KNEEL + 200, KNEEL + 470, KNEEL + 760); return { x: 9 * k * a, r: 7 * a, y: 9 * k * b - 2 * k * Math.abs(a), sy: 1 - .13 * b }; };
    return { ms: Math.max(END, KNEEL + 800), begin() {
            go(w, me, 60, KNEEL + 780, (t) => { const c = hump(t, 60, 460), q = act(t); return { ...q, sx: 1 + .03 * c, sy: q.sy + .06 * c }; }, 80);
            for (const a of all)
                go(w, a.p, a.A - 40, KNEEL + 780, (t) => { const b = ring(t - a.A, 100, 40); const q = act(t); return { ...q, y: q.y + 3 * k * b, sy: q.sy - .04 * Math.max(0, b) }; }, 80);
        }, step(t) {
            F.light(lo, me.x, me.y, me.w * .8, .4 * hump(t, 60, 1000), PSI);
            for (const a of all) {
                const u = part(t, a.T, a.A), nx = -(a.p.y - me.y), ny = a.p.x - me.x, L = Math.hypot(nx, ny) || 1, P0 = (q) => ([mix(me.x, a.p.x, q) + nx / L * a.bend * Math.sin(q * Math.PI), mix(me.y, a.p.y, q) + ny / L * a.bend * Math.sin(q * Math.PI)]), fade = 1 - part(t, a.A + 100, a.A + 500);
                if (u > 0 && fade > 0) {
                    const e = both(u), n = 16;
                    g.lineCap = 'round';
                    for (let j = 0; j < n; j++) {
                        const q0 = e * j / n, q1 = e * (j + 1) / n, [x0, y0] = P0(q0), [x1, y1] = P0(q1), z = (j + 1) / n;
                        g.strokeStyle = `rgba(${PSI}, ${(.65 * z * z * fade).toFixed(3)})`;
                        g.lineWidth = (1 + 2.2 * z) * k;
                        g.beginPath();
                        g.moveTo(x0, y0);
                        g.lineTo(x1, y1);
                        g.stroke();
                    }
                    const [x, y] = P0(e);
                    if (u < 1) {
                        F.light(g, x, y, 19 * k, .95, '244, 190, 255');
                        if (often(.3))
                            F.spark(x, y, rnd(-30, 30), rnd(-30, 30), 'psy', { fall: 0, life: rnd(.2, .4) });
                    }
                }
                const s = part(t, a.A, a.A + 200) * (1 - part(t, KNEEL + 300, KNEEL + 700));
                if (s > 0)
                    F.light(g, a.p.x + act(t).x, a.p.y + act(t).y, a.p.w * .42, .26 * s, PSI);
                one(a.i, t >= a.A, () => spray(F, a.p.x, a.p.y, 0, Math.PI, 7, 130 * k, 'psy', { fall: 0 }));
            }
            one('send', t >= SEND - 40, () => { press(S, me.el, 0); spray(F, me.x, me.y, 0, Math.PI, 26, 260 * k, 'psy', { fall: 0 }); });
        } };
});
export const prison = timed((w) => {
    const { S, F, lo, hi: g, view: v, k } = w, ms = 3040, p = foe(w, 170 * k), W = p.w + 26 * k, H = p.h + 26 * k, dX = 12 * k, dY = 17 * k, T = [240, 430, 620, 830], BANG = [1300, 1700, 2120], one = once(), CX = clamp(p.x, v.l + W / 2 + dX, v.l + v.w - W / 2 - dX);
    const L = p.x - W / 2, R = L + W, Y = p.y - H / 2 + 4 * k;
    let pics = [];
    const walls = [{ a: [L + dX, Y - dY], u: [W - 2 * dX, 0], d: [0, H - dY * .3], from: [0, -170] }, { a: [L, Y], u: [dX, -dY], d: [0, H], from: [-190, 0] }, { a: [R, Y], u: [-dX, -dY], d: [0, H], from: [190, 0] }, { a: [L, Y], u: [W, 0], d: [0, H], from: [0, 180] }];
    const jolt = (t) => { let x = 0, y = 0, r = 0; BANG.forEach((b, i) => { const u = hump(t, b - 90, b + 130) * (1 - .22 * i), s = i === 1 ? 1 : -1; if (i < 2) {
        x += s * 15 * k * u;
        r += s * 4 * u;
    }
    else {
        y -= 11 * k * u;
        r += 2 * u;
    } }); return { x, y, r }; };
    return { ms, begin() { pics = [2, 5, 7, 9].map((s, i) => bake('pane', PANE, i === 1 || i === 2 ? 60 : 180, 110, { S: s })); go(w, p, 200, ms, (t) => { const q = jolt(t), z = T.reduce((s, b) => s + ring(t - b, 60, 22), 0), c = part(t, T[3], ms); return { x: q.x + Math.sin(t / 15) * .9 * part(t, 800, 1200), y: q.y + 2 * z, r: q.r, sx: 1 - .02 * c, sy: 1 - .03 * c }; }, 100); tone(w, p, T[3], ms, 'saturate(.55) brightness(.82) hue-rotate(20deg)', .15, .85); }, step(t, o) {
            const [px, py, pq] = o > 0 ? w.pull(CX, p.y, o) : [CX, p.y, 0], z = 1 - pq;
            if (z <= .02)
                return;
            F.light(lo, px, py, W * .75, .36 * part(t, T[0], T[3]) * z, PSI);
            const paint = (i) => {
                const c = walls[i], u = inn(part(t, T[i] - 230, T[i]), 1.7), pic = pics[i];
                if (u <= 0 || !pic)
                    return;
                const hit = BANG.reduce((s, b, j) => s + ([1, 2, 0][j] === i ? Math.exp(-Math.max(0, t - b) / 190) * (t >= b ? 1 : 0) : 0), 0), fx = c.from[0] * k * (1 - u), fy = c.from[1] * k * (1 - u), sh = 2.5 * hit * Math.sin(t / 11);
                g.save();
                g.translate(px, py);
                g.scale(z, z);
                g.translate(-p.x, -p.y);
                g.globalAlpha = Math.min(1, u * 2.4) * (i === 3 ? .5 + .4 * hit : .74 + .26 * hit);
                g.transform(c.u[0] / pic.width, c.u[1] / pic.width, c.d[0] / pic.height, c.d[1] / pic.height, c.a[0] + fx + (i === 1 || i === 2 ? sh : 0), c.a[1] + fy + (i === 0 ? sh : 0));
                g.drawImage(pic, 0, 0);
                if (hit > .04) {
                    g.globalCompositeOperation = 'lighter';
                    g.globalAlpha = .7 * hit;
                    g.drawImage(pic, 0, 0);
                }
                g.restore();
            };
            for (const i of [0, 1, 2, 3])
                paint(i);
            T.forEach((b, i) => one(i, t >= b, () => { const c = walls[i], x = c.a[0] + (c.u[0] + c.d[0]) / 2, y = c.a[1] + (c.u[1] + c.d[1]) / 2; spray(F, x, y, 0, Math.PI, 14, 240 * k, 'psy', { fall: 0 }); shove(S, p, { push: 5, far: 120 * k, ms: 240, list: rest(w, p) }); }));
            BANG.forEach((b, i) => { const u = t - b, sx = i === 0 ? L : i === 1 ? R : p.x, sy = i === 2 ? Y - dY * .3 : p.y; if (u >= 0 && u < 170 && o < 0)
                for (let j = 3; j--;) {
                    const a = rnd(0, TAU), d = rnd(24, 54) * k;
                    volt(g, jag(sx, sy, sx + Math.cos(a) * d * (i < 2 ? .4 : 1.6), sy + Math.sin(a) * d * (i < 2 ? 1 : .3), 7 * k, 5), 1.5 * k, .9 - u / 220);
                } one('b' + i, u >= 0, () => spray(F, sx, sy, i === 0 ? 0 : i === 1 ? Math.PI : Math.PI / 2, 1.1, 14, 220 * k, 'psy')); });
        } };
});
export const toStone = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, ms = 3300, p = foe(w, 170 * k), STEP = [420, 1080, 1760], FULL = 2140, THUD = 2560, one = once(), fr = (t) => .36 * both(part(t, STEP[0], STEP[0] + 420)) + .34 * both(part(t, STEP[1], STEP[1] + 420)) + .32 * both(part(t, STEP[2], FULL));
    const pose = (t) => { const f = fr(t), live = Math.max(0, 1 - f * 1.05), sh = (Math.sin(t / 27) + Math.sin(t / 17) * .5) * live * part(t, 300, 500), tilt = hold(t, STEP[2] - 260, FULL - 60, THUD - 190, THUD), b = ring(t - THUD, 140, 46); return { x: sh * 5 * k, y: (-9 * tilt + 9 * b * (t > THUD ? 1 : 0)) * k, r: sh * 4 - 7 * tilt + 1.2 * b * (t > THUD ? 1 : 0), sy: 1 - .03 * Math.max(0, b) }; };
    return { ms, begin() { ready(PETRI); press(S, me.el, .5); go(w, p, 260, ms, pose, 110); }, step(t, o) {
            const f = fr(t), q = o > 0 ? { x: 0, y: 0, r: 0 } : pose(t), off = part(o, 0, 380);
            F.light(lo, p.x, p.y, p.w * .7, .2 * hump(t, 200, 1500), '190, 214, 190');
            if (f > 0 && off < 1)
                on(g, p, q, () => put(g, PETRI, -p.w / 2, -p.h / 2, p.w, p.h, 1.4, { S: 1.7, FR: f, OFF: off }));
            for (const s of STEP)
                if (t > s && t < s + 420)
                    for (let i = times(1.3); i--;) {
                        const y = p.t + p.h * (1 - f) + rnd(-4, 4);
                        F.shard(p.x + rnd(-.5, .5) * p.w, y, rnd(-60, 60), rnd(-60, 0), rnd(1, 2.6) * k, ['#cfd2d0', '#7d8280', ''], { vz: rnd(40, 130), life: rnd(.4, .7) });
                        if (often(.4))
                            F.puff('dust', p.x + rnd(-.5, .5) * p.w, y, rnd(-30, 30), rnd(-20, 4), 4 * k, rnd(9, 16) * k, rnd(.4, .7), { a: .5 });
                    }
            one('thud', t >= THUD, () => { shove(S, p, { push: 14, far: 220 * k, ms: 440, list: rest(w, p) }); dust(w, p.x, p.t + p.h, p.w * .6, 22); chips(F, p.x, p.t + p.h, 12, 260 * k, ['#cfd2d0', '#7d8280', ''], 3.4 * k); });
            one('free', o > 0, () => { chips(F, p.x, p.y, 22, 210 * k, ['#cfd2d0', '#7d8280', ''], 3.4 * k); for (let i = 20; i--;)
                F.dot('s', p.x + rnd(-.5, .5) * p.w, p.y + rnd(-.5, .5) * p.h, 0, 0, { ramp: [[.4, '#ffffff'], [1, '#aeb8b0']], r: rnd(1, 2.4), life: .52, fall: 0, drag: 4, to: { x: w.c.x, y: w.c.y, k: 70 } }); });
        } };
});
export const dance = timed((w) => {
    const { F, lo, me, k } = w, ms = 3420, p = foe(w, 160 * k), B = 235, T0 = 420, STOP = T0 + B * 6, GOON = STOP + 420, one = once(), others = cards(w).filter((q) => q.el !== p.el);
    const pose = (t) => {
        const u = t < STOP ? (t - T0) / B : t < GOON ? -1 : 6 + (t - GOON) / B;
        if (u < 0) {
            const s = part(t, STOP, GOON);
            return s > 0 ? { x: Math.sin(t / 12) * 2.4 * k * s, r: Math.sin(t / 15) * 1.6 * s, y: 2 * k, sy: .96 } : {};
        }
        const n = Math.floor(u), q = u - n, s = n % 2 ? 1 : -1, big = n % 4 === 3 || n > 8, hop = Math.sin(q * Math.PI), land = Math.exp(-q * 6), spin = n > 7 && n < 10 ? (u - 8) * 180 : 0;
        if (n > 10)
            return {};
        return { x: s * 15 * k * Math.sin(both(Math.min(1, q * 1.2)) * Math.PI / 2) * (n > 7 ? .4 : 1) * (1 - part(q, .7, 1) * .5), y: -(big ? 21 : 10) * k * hop, r: spin || s * 11 * hop, sx: 1 + .09 * land - .04 * hop, sy: 1 - .16 * land + .07 * hop };
    };
    const hits = [0, 1, 2, 3, 4, 5].map((i) => T0 + i * B).concat([0, 1, 2, 3, 4].map((i) => GOON + i * B)), warm = ['255, 150, 90', '255, 206, 110', '240, 110, 170', '120, 210, 200'];
    return { ms, begin() {
            go(w, me, 60, 480, (t) => { const u = hump(t, 60, 260), b = ring(t - 270, 90, 34); return { sy: 1 - .1 * u + .06 * b, sx: 1 + .02 * u }; }, 24);
            go(w, p, 300, ms, pose, 150);
            others.forEach((q, i) => { const d = Math.hypot(q.x - p.x, q.y - p.y), a = 4.4 * k * Math.exp(-d / (260 * k)); if (a > .7)
                go(w, q, T0, ms - 100, (t) => { const n = (t < STOP ? (t - T0) : t < GOON ? 0 : t - GOON) / B, h1 = Math.abs(Math.sin(n * Math.PI)); return { y: -a * h1, r: (i % 2 ? 1 : -1) * a * .3 * Math.sin(n * Math.PI) }; }, 110); });
        }, step(t, o) {
            const q = (pose(t)), lit = part(t, 200, 500) * (1 - part(o, 0, 260)), n = hits.filter((h) => t >= h).length, still = t > STOP && t < GOON ? .35 : 1;
            w.gaps(lo, () => { for (let i = 0; i < 3; i++) {
                const j = n - i, h = hits[j - 1];
                if (j <= 0)
                    continue;
                const e = Math.exp(-(t - h) / 330), s = j % 2 ? -1 : 1;
                F.light(lo, p.x + s * 40 * k, p.y + (j % 3 - 1) * 26 * k, 150 * k, .75 * e * lit * still, warm[j % 4]);
            } });
            F.light(lo, p.x + (q.x || 0), p.y, p.w * .8, .3 * lit * still, '255, 190, 120');
            hits.forEach((h, i) => one(i, t >= h && i > 0, () => { const s = i % 2 ? 1 : -1; for (let j = 8; j--;)
                F.puff('dust', p.x + s * 12 * k + rnd(-.3, .3) * p.w, p.t + p.h + 2, s * rnd(-30, 130), rnd(-40, 0), 4 * k, rnd(10, 17) * k, rnd(.25, .45), { a: .7 }); spray(F, p.x, p.t + p.h, -Math.PI / 2, 1.2, 5, 170 * k, 'gold'); }));
            if (o > 0 && o < 260)
                for (let i = times(2); i--;)
                    F.dot('s', p.x + rnd(-.5, .5) * p.w, p.y + rnd(-.5, .5) * p.h, 0, 0, { ramp: [[.4, '#ffffff'], [1, `rgb(${warm[i % 4]})`]], r: rnd(1, 2.2) * k, life: .5, fall: 0, drag: 4, to: { x: w.c.x, y: w.c.y, k: 70 } });
        } };
});
export const programmed = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, p = foe(w, 150 * k), solo = p.el === me.el, tw = twin(w, me), END = 3840, SHOW = 1080, ONE = 160, WAIT = ONE + SHOW, STEP = [1720, 2060], TWO = 2120, OUT2 = TWO + SHOW, one = once(), G0 = { x: clamp(me.x, v.l + 60, v.l + v.w - 60), y: me.t - 16 * k }, side = me.x < v.x ? 1 : -1, R = Math.min(110 * k, v.w * .24);
    const act = (q) => { const born = out(part(q, 0, .16), 2), fold = inn(part(q, .86, 1), 1.8), turn = part(q, .14, .46), j = part(q, .46, .66), bow = hold(q, .68, .74, .8, .86), z = born * (1 - fold); return { x: side * R * both(j) * (1 - fold), y: -34 * k * born * (1 - fold) - 40 * k * Math.sin(j * Math.PI) + 7 * k * bow, sx: Math.cos(turn * TAU) * z, sy: z * (1 - .2 * bow), r: side * 7 * Math.sin(j * Math.PI), z }; };
    return { ms: END, begin() { tw.take(); tw.put(0); press(S, me.el, .5); if (!solo)
            go(w, (p), STEP[0], END - 200, (t) => { const u = both(seg(t, STEP)), h = 1 - both(part(t, OUT2 - 160, END - 260)), j = ring(t - TWO, 120, 44), dx = G0.x - p.x, dy = G0.y - p.y, d = Math.hypot(dx, dy) || 1, near1 = Math.min(26 * k, d * .3); return { x: dx / d * near1 * u * h - dx / d * 9 * k * j * (t > TWO ? 1 : 0), y: dy / d * near1 * u * h - dy / d * 9 * k * j * (t > TWO ? 1 : 0), r: 2 * Math.sin(u * Math.PI * 3) * (1 - u) }; }, 80); }, step(t) {
            const q = t >= TWO ? (t - TWO) / SHOW : (t - ONE) / SHOW, on1 = q >= 0 && q < 1 && (t < WAIT || t >= TWO), wait = t >= WAIT && t < TWO || t >= OUT2;
            if (on1) {
                const a = act(q), [sx, sy] = [a.sx, a.sy];
                F.light(lo, G0.x + a.x, G0.y + a.y, me.w * .8 * a.z, .55 * a.z, '150, 214, 255');
                if (tw.pic && a.z > .02) {
                    const pic = (tw.pic), H = pic.height, n = 14;
                    at(g, G0.x + a.x, G0.y + a.y, a.r * Math.PI / 180, sx, sy, () => {
                        const body = g.createLinearGradient(0, -me.h / 2, 0, me.h / 2);
                        body.addColorStop(0, 'rgba(150, 214, 255, .5)');
                        body.addColorStop(.5, 'rgba(58, 112, 190, .5)');
                        body.addColorStop(1, 'rgba(120, 190, 250, .55)');
                        g.globalAlpha = Math.min(1, a.z * 1.4);
                        g.fillStyle = body;
                        g.beginPath();
                        g.roundRect(-me.w / 2, -me.h / 2, me.w, me.h, 9);
                        g.fill();
                        g.strokeStyle = 'rgba(214, 242, 255, .9)';
                        g.lineWidth = 1.3;
                        g.stroke();
                        for (const [d, f, al] of ([[-3.4, 'hue-rotate(150deg) saturate(3) brightness(1.7)', .42], [3.4, 'hue-rotate(-40deg) saturate(3) brightness(1.7)', .42], [0, 'saturate(.7) brightness(2)', .85]])) {
                            g.globalAlpha = al * Math.min(1, a.z * 1.6);
                            if ('filter' in g)
                                g.filter = f;
                            for (let i = 0; i < n; i++) {
                                const o1 = Math.sin(i * 1.3 + t / 90) * 1.7 + d * k * (.5 + .5 * Math.sin(i * .8 + t / 140));
                                g.drawImage(pic, 0, i * H / n, pic.width, H / n - 1.2, -me.w / 2 + o1, -me.h / 2 + i * me.h / n, me.w, me.h / n - .4);
                            }
                            if ('filter' in g)
                                g.filter = 'none';
                        }
                    });
                }
                if (often(.6))
                    F.spark(G0.x + a.x + rnd(-.4, .4) * me.w * Math.abs(sx), G0.y + a.y + rnd(-.4, .4) * me.h, rnd(-20, 20), rnd(-40, 0), 'mana', { fall: 0, life: rnd(.3, .6), len: .004 });
            }
            if (wait) {
                const f = t >= OUT2 ? 1 - part(t, OUT2 + 120, OUT2 + 420) : 1, y = G0.y + (t >= OUT2 ? (me.y - G0.y) * inn(part(t, OUT2 + 60, OUT2 + 420), 1.6) : 1.6 * Math.sin(t / 160));
                F.light(g, G0.x, y, 15 * k, .95 * f, '180, 226, 255');
                F.light(g, G0.x, y, 5 * k, f, '255, 255, 255');
            }
            one('shut', t >= WAIT, () => spray(F, G0.x, G0.y, 0, Math.PI, 14, 140 * k, 'mana', { fall: 0 }));
            one('touch', t >= TWO, () => { spray(F, G0.x, G0.y, 0, Math.PI, 30, 300 * k, 'mana', { fall: 0 }); });
            one('end', t >= OUT2 + 420, () => { press(S, me.el, .5); });
        } };
});
const wisp = ({ F }, g, x, y, r, t, a = 1) => { F.light(g, x, y, r * 2.3, .6 * a, SOUL); cloud(g, x, y, r * 2.7, r * 2.7, t * 2.4, { sky: [[.05, .42, .4], [.86, 1, .95]], RAD: .74, S: 4, AL: .95 * a, SPIN: 1.4, q: .9 }); F.light(g, x, y, r * .62, .95 * a, '244, 255, 250'); };
function cage(w) {
    const { hi: g, me, k } = w, H = clamp(me.h * 1.75, 92, 128) * k, W = H * .86, [x, y0] = inside(w, me.x, me.t - H * .34, W, H * 1.2);
    let pics = [];
    return { x, y: y0, W, H, bake() { pics = [0, 1].map((K) => bake('cage', CAGE, 110, 128, { K, TILT: .22 })); },
        draw(dx, dy, sw, z, door, soul, a = 1) { if (z < .03)
            return; g.save(); g.globalAlpha = a; g.translate(x + dx, y0 + dy - H * .52 * z); g.rotate(sw); g.scale(z, z); g.translate(0, H * .52); lay(g, pics[0], W, H); g.globalAlpha = 1; soul(); g.globalAlpha = a; if (door < 1) {
            g.translate(-W * .38, 0);
            g.scale(mix(.16, 1, door), 1);
            g.translate(W * .38, 0);
        } lay(g, pics[1], W, H); g.restore(); } };
}
export const soulCage = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, p = foe(w, 180 * k), solo = p.el === me.el, c = cage(w), END = 3500, SET = [60, 420], OFF = 520, IN = 1340, SHUT = 1460, BANG = [1760, 2090, 2400], SINK = [2800, 3260], one = once(), x0 = solo ? me.x + 120 * k : p.x, y0 = solo ? me.y + 90 * k : p.y;
    return { ms: END, begin() { c.bake(); press(S, me.el, .5); if (!solo) {
            go(w, p, OFF - 240, END - 100, (t) => { const u = hold(t, OFF, OFF + 260, 2500, END - 100); return { y: 8 * k * u, r: 5 * u + Math.sin(t / 15) * hold(t, OFF - 240, OFF - 60, OFF + 200, OFF + 400), sy: 1 - .09 * u }; }, 60);
            tone(w, p, OFF - 60, END - 100, 'saturate(0) brightness(.62)', .16, .8);
        } }, step(t) {
            const up = out(seg(t, SET), 2), sink = inn(seg(t, SINK), 1.6), z = up * (1 - .86 * sink), door = inn(part(t, SHUT - 130, SHUT), 1.6), swing = .2 * ring(t - SHUT, 260, 78) * (t > SHUT ? 1 : 0) + BANG.reduce((s, b, i) => s + (t > b ? (i % 2 ? 1 : -1) * (.13 - .03 * i) * Math.exp(-(t - b) / 230) * Math.sin((t - b) / 62) : 0), 0), dy = sink * (me.y - c.y), r = 15 * k;
            F.light(lo, c.x, c.y + dy, c.W * 1.1, .34 * up * (1 - sink), SOUL);
            const u = part(t, OFF, IN), e = mix(both(u), inn(u, 1.7), .5), sx = mix(x0, c.x, e) + Math.sin(e * Math.PI) * 60 * k * (x0 < c.x ? 1 : -1) * .5 + Math.sin(t / 70) * 7 * k * (1 - e), sy = mix(y0, c.y + 6 * k, e) - Math.sin(e * Math.PI) * 46 * k, inside1 = t >= IN;
            let bx = 0, by = 0;
            if (inside1) {
                BANG.forEach((b, i) => { const h = hump(t, b - 130, b + 130); bx += (i % 2 ? 1 : -1) * 17 * k * h; by -= (i === 1 ? 16 : 5) * k * h; });
                bx += 3 * Math.sin(t / 130) * k;
                by += 6 * k + 4 * k * Math.sin(t / 170);
            }
            c.draw(0, dy, swing, z, door, () => { if (inside1)
                wisp(w, g, bx, by, r * (1 - .3 * part(t, BANG[2], SINK[0])), t); });
            if (!inside1 && u > 0) {
                wisp(w, g, sx, sy, r * out(part(u, 0, .2)), t);
                for (let i = times(1.4); i--;)
                    F.puff('cold', sx + rnd(-6, 6), sy + rnd(-6, 6), rnd(-14, 14), rnd(4, 30), 8 * k, rnd(14, 22) * k, rnd(.4, .7), { a: .4, lo: true });
                if (often(.7))
                    F.spark(sx, sy, rnd(-50, 50), rnd(-30, 50), 'mana', { ramp: [[.4, '#ffffff'], [1, `rgb(${SOUL})`]], fall: 30, life: rnd(.4, .8) });
            }
            one('shut', t >= SHUT, () => { spray(F, c.x, c.y, 0, Math.PI, 26, 280 * k, 'steel'); press(S, me.el, .6); });
            BANG.forEach((b, i) => one(i, t >= b, () => spray(F, c.x + (i % 2 ? 1 : -1) * c.W * .33, c.y, i % 2 ? 0 : Math.PI, .9, 9 - 2 * i, 170 * k, 'steel')));
            one('in', t >= SINK[1] - 40, () => { press(S, me.el, .8); spray(F, me.x, me.y, 0, Math.PI, 22, 200 * k, 'mana', { ramp: [[.4, '#ffffff'], [1, `rgb(${SOUL})`]], fall: 0 }); });
            void inn;
        } };
});
const rise = (w, END) => { const c = cage(w); return { c, z: (t) => out(part(t, 40, 420), 2) * (1 - .86 * inn(part(t, END - 460, END - 60), 1.6)), dy: (t) => (w.me.y - c.y) * (1 - out(part(t, 40, 420), 2) + inn(part(t, END - 460, END - 60), 1.6)) }; };
export const soulAsk = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, END = 3000, { c, z, dy } = rise(w, END), KNOCK = 620, SAY = [1080, 1420, 1840], one = once();
    return { ms: END, begin() { c.bake(); press(S, me.el, .5); go(w, me, SAY[0] + 200, END - 300, (t) => { const u = SAY.reduce((s, b, i) => s + hump(t, b + 260, b + 640) * (i === 2 ? 1.5 : 1), 0); return { sx: 1 + .02 * u, sy: 1 + .05 * u }; }, 50); }, step(t) {
            const sw = .17 * (t > KNOCK ? Math.exp(-(t - KNOCK) / 380) * Math.sin((t - KNOCK) / 74) : 0), near1 = hold(t, 820, 1040, 2220, 2440), say = SAY.reduce((s, b) => s + hump(t, b - 60, b + 280), 0);
            F.light(lo, c.x, c.y + dy(t), c.W * 1.1, .3 * z(t) + .18 * say, SOUL);
            c.draw(0, dy(t), sw, z(t), 1, () => wisp(w, g, 5 * k * Math.sin(t / 240) * (1 - near1), (6 + 15 * near1 + 3 * Math.sin(t / 180)) * k, (12 + 5 * say) * k, t));
            SAY.forEach((b, i) => { const u = part(t, b, b + 420); if (u > 0 && u < 1)
                for (let j = times(1.8 + i * .5); j--;) {
                    const a = rnd(-1, 1), q = u + rnd(-.1, .1);
                    F.puff('cold', c.x + a * 12 * k + a * q * me.w * .32, mix(c.y + 26 * k, me.y, clamp(q)), a * 30, rnd(20, 60), 5 * k, rnd(11, 18) * k, rnd(.3, .5), { a: .6 });
                } one(i, u >= 1, () => spray(F, me.x, me.y, 0, Math.PI, 10 + 6 * i, (120 + 60 * i) * k, 'mana', { ramp: [[.4, '#ffffff'], [1, `rgb(${SOUL})`]], fall: 0 })); });
            one('knock', t >= KNOCK, () => spray(F, c.x - c.W * .33, c.y, Math.PI, .8, 12, 200 * k, 'steel'));
        } };
});
export const soulSkill = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, END = 2900, { c, z, dy } = rise(w, 1960), POUR = [560, 1460], one = once(), TRY = [1620, 2060];
    return { ms: END, begin() { c.bake(); press(S, me.el, .5); go(w, me, TRY[0], END - 80, (t) => { const a = part(t, TRY[0], TRY[1]), b = part(t, TRY[1], END - 200), u = ring(t - END + 200, 60, 30) * (t > END - 200 ? 1 : 0); return a < 1 ? { x: 14 * k * Math.sin(a * TAU), y: -8 * k * Math.abs(Math.sin(a * TAU)), r: 6 * Math.sin(a * TAU) } : { y: -22 * k * Math.sin(b * Math.PI) + 4 * k * u, sx: Math.cos(both(b) * TAU) || .01, sy: 1 - .05 * u }; }, 90); }, step(t) {
            const p = both(seg(t, POUR)), Y0 = c.y + dy(t) + 24 * k;
            F.light(lo, me.x, me.y, me.w * .8, .5 * p * (1 - part(t, END - 700, END - 100)), SOUL);
            c.draw(0, dy(t), .03 * Math.sin(t / 210), z(t), 1, () => wisp(w, g, 3 * k * Math.sin(t / 200), 8 * k, (16 - 10 * p) * k, t));
            if (t > POUR[0] && t < POUR[1]) {
                g.lineCap = 'round';
                const n = 3;
                for (let j = 0; j < n; j++) {
                    const x1 = me.x + (j - 1) * me.w * .3, l = g.createLinearGradient(0, Y0, 0, me.y);
                    l.addColorStop(0, `rgba(${SOUL}, .95)`);
                    l.addColorStop(1, `rgba(${SOUL}, .1)`);
                    g.strokeStyle = l;
                    for (const [W, a] of [[7, .25], [2.4, .9]]) {
                        g.globalAlpha = a * hold(t, POUR[0], POUR[0] + 160, POUR[1] - 200, POUR[1]);
                        g.lineWidth = W * k;
                        g.beginPath();
                        g.moveTo(c.x + (j - 1) * 5 * k, Y0);
                        g.bezierCurveTo(c.x + (j - 1) * 14 * k + 9 * Math.sin(t / 90 + j), mix(Y0, me.y, .4), x1 + 9 * Math.cos(t / 80 + j), mix(Y0, me.y, .6), x1, me.y);
                        g.stroke();
                    }
                }
                g.globalAlpha = 1;
                for (let i = times(1.6); i--;)
                    F.dot('s', c.x + rnd(-8, 8), Y0, rnd(-60, 60), rnd(80, 240), { ramp: [[.4, '#ffffff'], [1, `rgb(${SOUL})`]], r: rnd(.8, 2) * k, life: rnd(.25, .45), fall: 0 });
            }
            one('full', t >= POUR[1], () => { press(S, me.el, 0); spray(F, me.x, me.y, 0, Math.PI, 26, 240 * k, 'mana', { ramp: [[.4, '#ffffff'], [1, `rgb(${SOUL})`]], fall: 0 }); });
        } };
});
export const soulEyes = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, END = 3300, { c, z, dy } = rise(w, END), p = foe(w, 240 * k), solo = p.el === me.el, X = solo ? v.x : p.x, Y = solo ? v.t + v.h * .3 : p.y, GO = [480, 1060], SEE = [1140, 2300], HOME = [2320, 2760], tw = twin(w, p), one = once();
    return { ms: END, begin() { c.bake(); tw.take(); tw.put(0); press(S, me.el, .5); if (!solo)
            go(w, p, SEE[0], SEE[1], (t) => ({ y: -3 * k * hold(t, SEE[0], SEE[0] + 200, SEE[1] - 200, SEE[1]), sx: 1 + .02 * hold(t, SEE[0], SEE[0] + 200, SEE[1] - 200, SEE[1]), sy: 1 + .03 * hold(t, SEE[0], SEE[0] + 200, SEE[1] - 200, SEE[1]) }), 30); }, step(t) {
            const a = both(seg(t, GO)), b = both(seg(t, HOME)), out1 = t > GO[0] && t < HOME[1], u = a * (1 - b), see = hold(t, SEE[0], SEE[0] + 260, SEE[1] - 260, SEE[1]), orb = t > SEE[0] - 80 && t < SEE[1] + 20 ? 1 : 0, an = (t - SEE[0]) / 1160 * TAU, x = mix(c.x, X, u) + orb * see * Math.cos(an) * me.w * .34 + Math.sin(u * Math.PI) * 30 * k, y = mix(c.y, Y, u) + orb * see * Math.sin(an) * me.h * .52 - Math.sin(u * Math.PI) * 30 * k;
            F.light(lo, c.x, c.y + dy(t), c.W, .2 * z(t), SOUL);
            if (see > 0) {
                F.light(lo, X, Y, me.w * .8, .45 * see, SOUL);
                g.save();
                g.beginPath();
                g.roundRect(me.l + 2, me.t + 2, me.w - 4, me.h - 4, 8);
                g.clip();
                g.globalAlpha = see;
                g.fillStyle = 'rgba(6, 40, 40, .92)';
                g.fillRect(me.l, me.t, me.w, me.h);
                const pic = tw.pic;
                if (pic) {
                    const n = 18, Z = 1.16, H = pic.height;
                    g.globalAlpha = .92 * see;
                    if ('filter' in g)
                        g.filter = 'saturate(.45) hue-rotate(60deg) brightness(1.25)';
                    for (let i = 0; i < n; i++)
                        g.drawImage(pic, 0, i * H / n, pic.width, H / n, me.x - me.w / 2 * Z + Math.sin(i * .7 + t / 150) * 2.4 * k - Math.cos(an) * 9 * k, me.y - me.h / 2 * Z + i * me.h * Z / n, me.w * Z, me.h * Z / n + .6);
                    if ('filter' in g)
                        g.filter = 'none';
                }
                const l = g.createRadialGradient(me.x, me.y, me.h * .3, me.x, me.y, me.w * .56);
                l.addColorStop(0, `rgba(${SOUL}, .1)`);
                l.addColorStop(1, `rgba(${SOUL}, .55)`);
                g.globalAlpha = see;
                g.fillStyle = l;
                g.fillRect(me.l, me.t, me.w, me.h);
                g.restore();
            }
            c.draw(0, dy(t), .04 * Math.sin(t / 200) + .1 * Math.exp(-Math.abs(t - GO[0] - 60) / 160), z(t) * (1 - .9 * hold(t, 1000, 1180, 2240, 2420)), 1, () => { if (!out1)
                wisp(w, g, 0, 6 * k, 13 * k, t); });
            if (out1) {
                wisp(w, g, x, y, 12 * k, t);
                if (often(1))
                    F.puff('cold', x, y, rnd(-14, 14), rnd(-10, 20), 5 * k, rnd(9, 15) * k, rnd(.3, .6), { a: .45 });
            }
            one('there', t >= GO[1], () => spray(F, X, Y, 0, Math.PI, 16, 200 * k, 'mana', { ramp: [[.4, '#ffffff'], [1, `rgb(${SOUL})`]], fall: 0 }));
            one('back', t >= HOME[1], () => spray(F, c.x, c.y, 0, Math.PI, 12, 160 * k, 'steel'));
        } };
});
