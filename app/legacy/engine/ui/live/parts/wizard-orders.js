// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/wizard-orders.js
import { part, mix, inn, out, both, rnd, clamp, press, shove } from '../kit.js';
import { foe, round } from '../holds/first.js';
import { often, timed, times } from './circle1-draw.js';
import { candle, rapier } from './bard-draw.js';
import { cards, dust, hump, near, on, rest } from './spells3a-kit.js';
import { go, slow } from './wizard-pace.js';
import { lift, thump } from './fighter-kit.js';
import { away, once, ring } from './wizard-schools.js';
import { at, flow, forceQuill, hash, ink, letter, line, mindBook, note, PAGE, poly, span, stave, TAU, wash } from './wizard-draw.js';
const FORCE = ['#ffffff', '#b8c6ff', '#5f74e8', '#1b2260'];
export const deflection = timed(slow('deflection', (w) => {
    const { S, F, hi: g, me, k, view: v } = w, b = lift(w, me), HIT = 330, HOLD = 520, HOME = 760, DIM = 1180, mid = v.l + v.w / 2, dir = me.x <= mid ? 1 : -1, a = .72, C = Math.cos(a), N = Math.sin(a), far = away(me.x, me.y, a, 60 * k), out1 = -Math.PI / 2 + dir * .95, tilt = 24 * dir, hit = once(), home = once(), sparkle = once(), L = 58 * k;
    const way = (t) => (t < HIT ? ([me.x - C * far * (1 - inn(part(t, 40, HIT), 1.25)) - C * me.h * .4, me.y - N * far * (1 - inn(part(t, 40, HIT), 1.25)) - N * me.h * .5]) : ([me.x + Math.cos(out1) * (t - HIT) * 2.3 * k * w.f, me.y - me.h * .4 + Math.sin(out1) * (t - HIT) * 2.3 * k * w.f]));
    const pose = (t) => { const q = both(part(t, 150, 270)) * (1 - both(part(t, HOLD, HOME))), j = ring(t, HIT, 70, 17); return { x: C * 9 * k * Math.max(0, j), y: N * 8 * k * j, r: tilt * q - dir * 4 * j, sx: 1 - .02 * q, sy: 1 - .34 * q + .05 * Math.abs(j) }; };
    return { ms: DIM + 60, begin() { b.up(); }, step(t) {
            const q = pose(t), up = both(part(t, 150, 270)) * (1 - both(part(t, HOLD + 60, HOME))), lit = t < HIT ? 0 : Math.exp(-(t - HIT) / 170);
            if (!b.off) {
                on(g, me, { ...q, x: q.x + 3 * up, y: q.y + 7 * up }, () => { g.beginPath(); g.roundRect(-me.w / 2, -me.h / 2, me.w, me.h, 9); g.fillStyle = `rgba(27, 34, 96, ${.85 * up})`; g.fill(); });
                b.draw(q);
                if (up > 0)
                    on(g, me, q, () => { g.beginPath(); g.roundRect(-me.w / 2, -me.h / 2, me.w, me.h, 9); g.fillStyle = `rgba(120, 144, 255, ${.26 * up + .5 * lit})`; g.fill(); for (const [lw, c] of ([[5, FORCE[3]], [2.4, FORCE[lit > .3 ? 0 : 1]]])) {
                        g.strokeStyle = c;
                        g.lineWidth = lw;
                        g.globalAlpha = up;
                        g.stroke();
                    } g.lineCap = 'round'; for (let i = 0; i < 6; i++) {
                        const x = me.w * (-.4 + i * .16), h = me.h * .3;
                        g.beginPath();
                        g.moveTo(x - h * .4, -h);
                        g.lineTo(x + h * .4, 0);
                        g.lineTo(x - h * .4, h);
                        g.strokeStyle = `rgba(255, 255, 255, ${up * (.35 + .65 * clamp(1 - Math.abs((t - HIT) / 40 - i) / 3))})`;
                        g.lineWidth = 2.6 * k;
                        g.stroke();
                    } g.globalAlpha = 1; });
            }
            if (t > 40 && t < 1000) {
                const [x, y] = way(t), A = t < HIT ? a : out1;
                for (const [lw, c] of ([[15, 'rgba(210, 40, 46, .4)'], [7, '#ff8d6b'], [2.6, '#ffffff']])) {
                    g.beginPath();
                    if (t < HIT) {
                        g.moveTo(x, y);
                        g.lineTo(x - C * L * 1.8, y - N * L * 1.8);
                    }
                    else {
                        const [x0, y0] = way(HIT);
                        g.moveTo(x, y);
                        const u = (t - HIT) * 2.3 * k * w.f;
                        if (u < L * 1.8) {
                            g.lineTo(x0, y0);
                            g.lineTo(x0 - C * (L * 1.8 - u), y0 - N * (L * 1.8 - u));
                        }
                        else
                            g.lineTo(x - Math.cos(A) * L * 1.8, y - Math.sin(A) * L * 1.8);
                    }
                    g.strokeStyle = c;
                    g.lineWidth = lw * k;
                    g.lineCap = 'round';
                    g.lineJoin = 'round';
                    g.stroke();
                }
                at(g, x, y, A, 1, 1, () => { poly(g, [[13 * k, 0], [-5 * k, -7.5 * k], [-1 * k, 0], [-5 * k, 7.5 * k]], true); ink(g, '#ffe6d8', 1.8, '#6d1018'); });
                if (often(1.1))
                    F.spark(x, y, rnd(-80, 80), rnd(-80, 80), 'blood', { fall: 0 });
            }
            hit(t >= HIT, () => { const x = me.x - C * me.h * .3, y = me.t; thump(w, me, 9); for (let i = 54; i--;) {
                const z = out1 + rnd(-.75, .75), s = rnd(80, 620);
                F.spark(x, y, Math.cos(z) * s, Math.sin(z) * s, i % 3 ? 'force' : 'steel', { life: rnd(.2, .55), fall: 200 });
            } });
            home(t >= HOME, () => { b.down(.4); });
            if (t > HOME) {
                const q1 = both(part(t, HOME, DIM - 80)), al = 1 - part(t, DIM - 120, DIM);
                g.save();
                const n = 64;
                g.lineCap = 'round';
                for (const m of [-1, 1]) {
                    g.beginPath();
                    for (let i = Math.round(n / 2 * q1); i <= n / 2; i++) {
                        const [x, y] = round(me, .5 + m * (.5 - i / n), 1);
                        g.lineTo(x, y);
                    }
                    g.strokeStyle = `rgba(184, 198, 255, ${.9 * al})`;
                    g.lineWidth = 3;
                    g.stroke();
                }
                const [x, y] = [me.x, me.t + me.h + 1];
                g.beginPath();
                g.arc(x, y, (3 + 5 * q1) * k * al, 0, TAU);
                ink(g, '#ffffff', 2, FORCE[2]);
                g.restore();
                if (often(.4))
                    F.spark(x, y, rnd(-50, 50), rnd(-70, 0), 'force', { fall: 60 });
            }
            sparkle(t >= DIM - 60, () => { for (let i = 10; i--;)
                F.spark(me.x, me.t + me.h, rnd(-110, 110), rnd(-120, -10), 'force', {}); });
        } };
}));
export const bladesong = timed(slow('bladesong', (w) => {
    const { S, F, hi: g, me, k } = w, b = lift(w, me), BEAT = [260, 560, 860, 1160], WRAP = span([1240, 1560]), END = 1720, L = 92 * k, gap = 4.6 * k, R = [me.w * .62 + 14 * k, me.h * .8 + 26 * k], steps = BEAT.map(() => once()), home = once(), shut = once();
    const turn = (t) => mix(-2.3, -2.3 + TAU * 1.9, both(part(t, 120, WRAP[0])));
    const wob = (z) => 1 + .16 * Math.sin(z * 2.6);
    const path = (z) => { const r = wob(z); return [me.x + Math.cos(z) * R[0] * r, me.y + Math.sin(z) * R[1] * r, Math.cos(z), Math.sin(z)]; };
    const pose = (t) => { const i = clamp(Math.floor((t - BEAT[0]) / 300), -1, 3), u = part(t, BEAT[0] + i * 300, BEAT[0] + i * 300 + 300), spot = [[0, 0], [17, 5], [-4, -10], [-17, 5], [0, 0]], [x0, y0] = spot[Math.max(0, i + 0)] || [0, 0], [x1, y1] = i < 0 ? [0, 0] : spot[Math.min(4, i + 1)], q = i < 0 ? 0 : both(u), on1 = t > BEAT[0] && t < BEAT[3] + 260; return { x: mix(x0, x1, q) * k, y: (mix(y0, y1, q) - (on1 ? Math.sin(u * Math.PI) * 9 : 0)) * k, r: on1 ? (i % 2 ? -1 : 1) * 7 * Math.sin(u * Math.PI) : 0, sx: on1 ? Math.cos(Math.sin(u * Math.PI) * .75) : 1, sy: 1 }; };
    const notes = Array.from({ length: 7 }, (_, i) => ({ z: -1.9 + i * 1.62, kind: i % 3, e: (i * 2) % 5 - 2 }));
    return { ms: END, begin() { b.up(); }, step(t) {
            const z = turn(t), z0 = Math.max(-2.3, z - 4.9), q = pose(t), wr = both(part(t, ...WRAP)), draw1 = (front) => {
                const n = 64, all = Array.from({ length: n + 1 }, (_, i) => { const u = mix(z0, z, i / n), [x, y, nx, ny] = path(u); if (wr <= 0)
                    return { u, p: [x, y, nx, ny] }; const [X, Y] = round(me, (((u + Math.PI / 2) / TAU) % 1 + 1) % 1, 2); return { u, p: [mix(x, X, wr), mix(y, Y, wr), nx, ny] }; });
                let run = [];
                const flush = () => { if (run.length > 2)
                    stave(g, run, gap * (1 - wr * .85), 1 - part(t, WRAP[1] - 40, WRAP[1] + 60), 1); run = []; };
                for (const e of all) {
                    if ((Math.sin(e.u) >= -.05) === front)
                        run.push(e.p);
                    else
                        flush();
                }
                flush();
                for (const o of notes) {
                    if (o.z > z || o.z < z0 || (Math.sin(o.z) >= -.05) !== front)
                        continue;
                    const [x, y, nx, ny] = path(o.z), a = out(part(z - o.z, 0, .35), 2) * (1 - part(wr, .2, .7));
                    if (a > 0)
                        at(g, x + nx * o.e * gap, y + ny * o.e * gap, Math.sin(t / 120 + o.z) * .14, a, a, () => note(g, 15 * k, o.kind));
                }
            };
            draw1(false);
            if (!b.off)
                b.draw(q);
            draw1(true);
            const come = out(part(t, 0, 190), 1.6), leave = part(t, WRAP[0] + 30, WRAP[0] + 340);
            if (leave < 1) {
                const [x, y] = path(z), A = z + Math.PI + .95, d = (1 - come + inn(leave, 1.6)) * (Math.max(S.w, 420) * .9 + L);
                at(g, x - Math.cos(A) * (L + d), y - Math.sin(A) * (L + d), A, 1, 1, () => rapier(g, L, 3.4 * k));
                if (often(1.2) && t < WRAP[0])
                    F.spark(x, y, rnd(-90, 90), rnd(-90, 60), 'mana', { fall: 0 });
            }
            BEAT.forEach((T, i) => steps[i](t >= T, () => { shove(S, me, { push: i % 3 ? 4 : 8, far: 130, list: rest(w) }); dust(w, me.x, me.t + me.h, me.w * .4, i % 3 ? 4 : 9); }));
            home(t >= WRAP[0], () => b.down(.3));
            shut(t >= WRAP[1], () => { press(S, me.el, .5); for (let i = 40; i--;) {
                const [X, Y, nx, ny] = round(me, rnd(0, 1), 1);
                F.spark(X, Y, nx * rnd(50, 260), ny * rnd(50, 260), 'mana', { fall: 0, life: rnd(.25, .5) });
            } });
        } };
}));
function strings(g, b, t, T, k, END) {
    const up = part(t, 0, 380), off = part(t, T + END - 190, T + END - 20), x0 = b.l - 5, x1 = b.l + b.w + 5, hx = b.x - b.w * .06, s = t - T, dip = s < 0 ? 0 : Math.exp(-s / 330) * Math.cos(s / 46), push = s < 0 ? 0 : out(part(s, 0, 45), 2);
    for (let i = 0; i < 5; i++) {
        const y = b.t + b.h * (.02 + i * .24), q = out(clamp(up * 1.5 - i * .12), 2), d = push * dip * (20 - i * 3.4) * k, hum = s > 0 ? Math.sin(s / 6 + i) * 2.6 * Math.exp(-s / 460) * k : 0, al = q * (1 - off);
        if (al <= 0)
            continue;
        for (const [lw, c] of ([[5.6, `rgba(16, 48, 70, ${al})`], [2.7, `rgba(${s > 0 && s < 160 ? '255, 255, 255' : '200, 244, 255'}, ${al})`]])) {
            g.beginPath();
            g.moveTo(x0, y);
            g.quadraticCurveTo(hx - 30 * k, y + hum, hx, y + d + hum);
            g.quadraticCurveTo(hx + 30 * k, y + hum, mix(x0, x1, q), y);
            g.strokeStyle = c;
            g.lineWidth = lw;
            g.lineCap = 'round';
            g.stroke();
        }
        if (q >= 1)
            for (const X of [x0, x1]) {
                g.beginPath();
                g.arc(X, y, 3 * k, 0, TAU);
                g.globalAlpha = al;
                ink(g, '#ffe3a6', 1.3);
                g.globalAlpha = 1;
            }
    }
    if (s > -190 && s < 330) {
        const f = s < 0 ? (1 - inn(part(s, -190, 0), 1.3)) : 0, back = out(part(s, 110, 330), 1.6), a = .95, D = f * (Math.min(b.x, b.y * 1.4) + 120) + back * 230 * k, x = hx - Math.cos(a) * D, y = b.t - 5 * k - Math.sin(a) * D + push * Math.max(0, dip) * 18 * k, r = 13 * k;
        g.globalAlpha = 1 - part(s, 240, 330);
        at(g, x, y, a, 1, 1, () => { g.beginPath(); g.moveTo(r * .9, 0); g.bezierCurveTo(r * .7, -r * 1.25, -r * .9, -r * .95, -r * 3.6, 0); g.bezierCurveTo(-r * .9, r * .95, r * .7, r * 1.25, r * .9, 0); g.closePath(); ink(g, wash(g, r, 0, -r * 3.6, 0, ['#ffd9c8', '#e0483c', 'rgba(120, 16, 26, .1)']), 1.8, 'rgba(70, 8, 16, .7)'); });
        g.globalAlpha = 1;
    }
}
export const songGuard = (S, { body: b }) => {
    const k = Math.min(1.3, S.w / 402), hit = once(), END = 1250;
    const rung = Array.from({ length: 5 }, (_, i) => ({ x: rnd(-.4, .4), v: rnd(60, 150), kind: i % 3, a: rnd(-.3, .3) }));
    return { ms: 640, end: END, step(g, t, T) { strings(g, b, t, T, k, END); const s = (t - T) / 1000; if (s > 0)
            for (const [i, n] of rung.entries()) {
                const q = part(s, i * .05, 1.05);
                if (q > 0 && q < 1) {
                    g.globalAlpha = 1 - inn(q, 2);
                    at(g, b.x + n.x * b.w + Math.sin(s * 9 + i) * 6, b.t - n.v * s * k * 1.2, n.a, out(clamp(q * 5), 2), out(clamp(q * 5), 2), () => note(g, 14 * k, n.kind));
                    g.globalAlpha = 1;
                }
            } hit(t >= T, () => { for (let i = 26; i--;)
            S.crumb(b.x + rnd(-.1, .1) * b.w, b.t, rnd(-260, 260), rnd(-260, -20), { r: rnd(.7, 1.6) }); }); } };
};
const flourish = (x, y, W, H) => Array.from({ length: 121 }, (_, i) => { const u = i / 120; return ([x + W * (-.5 + u + .1 * Math.sin(u * TAU * 3 + 1.2)), y + H * (.36 * Math.sin(u * TAU * 3) * (1 - .55 * u) + .16 * Math.sin(u * TAU + .6))]); });
export const wizardlyQuill = timed(slow('wizardlyQuill', (w) => {
    const { S, F, hi: g, me, k, view: v } = w, L = 78 * k, POP = span([0, 230]), WRITE = span([260, 880]), FLIP = 1000, WIPE = span([1040, 1400]), BACK = span([1430, 1660]), W = Math.min(v.w * .74, 330 * k), H = 86 * k, x = clamp(me.x, v.l + W / 2 + 12, v.l + v.w - W / 2 - 12), y = clamp(me.y + (me.y < v.y ? 1 : -1) * 74 * k, v.t + H * .6 + 12, v.t + v.h - H * .6 - 8), raw = flourish(0, y, W, H), lft = Math.min(...raw.map((e) => e[0])), rgt = Math.max(...raw.map((e) => e[0])), fit = Math.min(1, (v.w - 28) / (rgt - lft)), ax = clamp(x, v.l + 14 - lft * fit, v.l + v.w - 14 - rgt * fit), pts = (raw.map((e) => [ax + e[0] * fit, e[1]])), home = once();
    const tip = (t) => { if (t < WRITE[0]) {
        const q = out(part(t, 60, WRITE[0]), 2);
        return { p: [mix(me.x, pts[0][0], q), mix(me.t, pts[0][1], q) - Math.sin(q * Math.PI) * 30 * k], a: (1 - q) * -5 };
    } if (t < WRITE[1]) {
        const i = both(part(t, ...WRITE)) * 120, j = Math.floor(i), n = Math.min(120, j + 1), u = i - j;
        return { p: [mix(pts[j][0], pts[n][0], u), mix(pts[j][1], pts[n][1], u)], a: Math.sin(i * .16) * .16 };
    } const e = pts[120], f = both(part(t, WRITE[1] + 20, FLIP)), wp = part(t, ...WIPE), X = x + W * (.56 - 1.12 * both(wp)), Y = y + Math.sin(wp * TAU * 2.5) * H * .3; if (t < WIPE[1])
        return { p: [mix(e[0], X, f), mix(e[1], Y, f) - Math.sin(f * Math.PI) * 26 * k], a: f * Math.PI }; const q = both(part(t, ...BACK)); return { p: [mix(x - W * .56, me.x, q), mix(y, me.y, q) - Math.sin(q * Math.PI) * 36 * k], a: Math.PI * (1 + q) }; };
    return { ms: BACK[1] + 120, begin() { press(S, me.el, .5); }, step(t) {
            const n = Math.round(both(part(t, ...WRITE)) * 120), q = tip(t), gone = part(t, ...WIPE), cut = x + W * (.62 - 1.24 * both(gone));
            if (n > 1 && gone < 1) {
                g.save();
                if (gone > 0) {
                    g.beginPath();
                    g.rect(0, 0, Math.max(0, cut), S.h);
                    g.clip();
                }
                line(g, pts.slice(0, n), [[11 * k, 'rgba(255, 176, 60, .28)'], [6.4 * k, '#4a2c10'], [3.6 * k, '#ffca6a'], [1.4 * k, '#fff8e2']]);
                g.restore();
            }
            if (t > WRITE[0] && t < WRITE[1] && often(1.4))
                F.spark(q.p[0], q.p[1], rnd(-60, 60), rnd(-60, 60), 'gold', { fall: 120 });
            if (gone > 0 && gone < 1)
                for (let i = times(4); i--;) {
                    const e = pts[Math.floor(rnd(0, 120))];
                    if (Math.abs(e[0] - cut) < 26 * k)
                        F.spark(e[0], e[1], rnd(-30, 160), rnd(-130, 30), 'gold', { life: rnd(.25, .5), fall: 160 });
                }
            const s = out(part(t, ...POP), 2) * (1 - inn(part(t, BACK[1] - 90, BACK[1] + 40), 2));
            if (s > 0)
                at(g, q.p[0], q.p[1], q.a, s, s, () => { if (q.a > 1.6 && t < WIPE[1])
                    g.translate(-L * .5 * part(t, WRITE[1], FLIP), 0); forceQuill(g, L); });
            home(t >= BACK[1], () => { press(S, me.el, .4); thump(w, me, 4); for (let i = 14; i--;)
                F.spark(me.x, me.y, rnd(-150, 150), rnd(-150, 60), 'gold', {}); });
        } };
}));
export const awakenedRitual = timed(slow('awakenedRitual', (w) => {
    const { S, F, hi: g, me, k } = w, n = 8, H = 30 * k, PUT = 40, LIT = 330, BURN = span([470, 930]), GULP = span([960, 1190]), END = 1420, done = once(), lit = once(), spot = Array.from({ length: n }, (_, i) => { const [x, y] = round(me, i / n, 9 * k); return { x, y: y + 6 * k, i, low: y > me.y }; }).sort((a, b) => a.y - b.y);
    return { ms: END + 80, begin() { go(w, me, 0, END, (t) => ({ y: -7 * k * hump(t, BURN[0], GULP[1]) + 7 * ring(t, GULP[1], 90, 26), sx: 1 + .03 * hump(t, ...GULP), sy: 1 + .06 * hump(t, ...GULP) }), 50); }, step(t) {
            const burn = inn(part(t, ...BURN), .8), gulp = part(t, ...GULP);
            const ringQ = part(t, 200, LIT + 60), al = 1 - part(t, GULP[0], GULP[1]);
            if (ringQ > 0 && al > 0) {
                g.beginPath();
                for (let i = 0; i <= 80 * ringQ; i++) {
                    const [x, y] = round(me, i / 80, 9 * k);
                    g.lineTo(x, y);
                }
                for (const [lw, c] of ([[5, `rgba(90, 40, 12, ${.7 * al})`], [2.2, `rgba(255, 214, 130, ${al})`]])) {
                    g.strokeStyle = c;
                    g.lineWidth = lw;
                    g.stroke();
                }
            }
            for (const c of spot) {
                const T = PUT + c.i * 26, drop = part(t, T, T + 120), y = c.y - (1 - inn(drop, 2)) * 34 * k, h = H * mix(1, .3, burn), fire = part(t, LIT + c.i * 12, LIT + c.i * 12 + 70) * (1 - part(t, GULP[0] + 20, GULP[0] + 60)), rush = 1 + .9 * hump(t, ...BURN);
                if (drop <= 0)
                    continue;
                const fade = 1 - part(t, END - 190, END - 20);
                g.globalAlpha = Math.min(1, drop * 3) * fade;
                if (burn > 0) {
                    g.beginPath();
                    g.ellipse(c.x, y, (4 + 7 * burn) * k, (1.6 + 2.2 * burn) * k, 0, 0, TAU);
                    ink(g, '#f3e6cb', 1.3);
                }
                at(g, c.x, y, 0, 1.25, 1, () => { candle(g, h, 0, 0); if (fire > 0)
                    for (const [z, col] of ([[1, '#ff9d3c'], [.62, '#ffe08a'], [.3, '#ffffff']])) {
                        const FH = 17 * k * fire * rush * z, B = 4.2 * k * fire * z, sw = Math.sin(t / 34 + c.i * 2) * 2.4 * k;
                        g.beginPath();
                        g.moveTo(0, -h * .68);
                        g.bezierCurveTo(-B * 1.6, -h * .7 - FH * .2, -B + sw * .4, -h * .68 - FH * .6, sw, -h * .68 - FH);
                        g.bezierCurveTo(B + sw * .4, -h * .68 - FH * .6, B * 1.6, -h * .7 - FH * .2, 0, -h * .68);
                        g.closePath();
                        g.fillStyle = col;
                        g.fill();
                    } });
                g.globalAlpha = 1;
                if (burn > 0 && burn < 1) {
                    if (often(.5))
                        F.spark(c.x, y - h, rnd(-30, 30), rnd(-140, -50), 'fire', { life: .3 });
                    if (often(.16))
                        F.puff('dust', c.x, y - h - 12, rnd(-14, 14), rnd(-90, -40), 3 * k, rnd(9, 15) * k, .5, { a: .4 });
                }
                const q = part(gulp, c.i * .05, .62 + c.i * .05);
                if (q > 0 && q < 1) {
                    const e = inn(q, 1.6), x = mix(c.x, me.x, e), yy = mix(y - h, me.y, e) - Math.sin(q * Math.PI) * 26 * k;
                    for (let j = 5; j >= 0; j--) {
                        const e2 = inn(Math.max(0, q - j * .05), 1.6), X = mix(c.x, me.x, e2), Y = mix(y - h, me.y, e2) - Math.sin(Math.max(0, q - j * .05) * Math.PI) * 26 * k;
                        g.beginPath();
                        g.arc(X, Y, (5.4 - j * .8) * k, 0, TAU);
                        g.fillStyle = j ? `rgba(255, 157, 60, ${.7 - j * .12})` : '#fff3c4';
                        g.fill();
                    }
                }
            }
            lit(t >= LIT + 60, () => { shove(S, me, { push: 4, far: 90, list: rest(w) }); });
            done(t >= GULP[1], () => { press(S, me.el, .6); thump(w, me, 9); for (let i = 46; i--;) {
                const [x, y, nx, ny] = round(me, rnd(0, 1), 1);
                F.spark(x, y, nx * rnd(60, 300), ny * rnd(60, 280) - 40, i % 3 ? 'gold' : 'fire', { life: rnd(.25, .6), fall: -30 });
            } });
        } };
}));
const beat1 = (t) => Math.sin(t / 58) * .85 + .1;
export const manifestMind = timed(slow('manifestMind', (w) => {
    const { S, F, hi: g, lo, me, k, view: v } = w, b = lift(w, me), p = foe(w, 150), s = 27 * k, OPEN = span([60, 300]), RISE = [260, 640], FORM = 640, FLY = span([820, 1160]), LOOK = 1430, BACK = span([1430, 1760]), END = 1860, y0 = Math.max(v.t + 34 * k, me.t - 34 * k), dir = Math.sign(p.x - me.x) || 1, born = once(), land = once(), home = once(), shut = once(), glyph = Array.from({ length: 17 }, (_, i) => ({ i, x: (hash(i) - .5) * .8, T: RISE[0] + hash(i + 9) * 170, a: hash(i + 4) * TAU }));
    const top = [p.x, p.t - s * .1];
    const where = (t) => { if (t < FLY[0])
        return [me.x, y0 + Math.sin(t / 100) * 3 * k]; if (t < BACK[0]) {
        const q = both(part(t, ...FLY));
        return [mix(me.x, top[0], q), mix(y0, top[1], q) - Math.sin(q * Math.PI) * 30 * k + (q >= 1 ? Math.sin(t / 110) * 2 : 0)];
    } const q = both(part(t, ...BACK)); return [mix(top[0], me.x, q), mix(top[1], me.y, inn(q, 1.2)) - Math.sin(q * Math.PI) * 34 * k]; };
    return { ms: END, begin() { b.up(); if (p.el !== me.el)
            go(w, p, FLY[1] - 40, BACK[0] + 160, (t) => ({ y: 4 * ring(t, FLY[1], 90, 26) - 3 * ring(t, BACK[0], 80, 24) }), 30); }, step(t) {
            const o = both(part(t, ...OPEN)) * (1 - inn(part(t, BACK[1] - 70, BACK[1] + 60), 2)), [x, y] = where(t);
            const glow = part(t, FORM - 40, FORM + 140) * (1 - part(t, BACK[1] - 80, BACK[1]));
            if (glow > 0) {
                for (const n of w.list) {
                    const d = Math.hypot(n.x - x, n.y - y), a = glow * .7 * (1 - part(d, 40 * k, 170 * k));
                    if (a > .02) {
                        g.beginPath();
                        g.roundRect(n.l, n.t, n.w, n.h, 9);
                        g.strokeStyle = `rgba(196, 255, 242, ${a})`;
                        g.lineWidth = 2;
                        g.stroke();
                    }
                }
            }
            if (!b.off && b.img) {
                if (o > 0) {
                    g.save();
                    g.beginPath();
                    g.roundRect(me.l + 1, me.t + 1, me.w - 2, me.h - 2, 8);
                    ink(g, wash(g, me.l, me.t, me.l + me.w, me.t, [PAGE[2], PAGE[0], PAGE[1]]), 2, PAGE[3]);
                    g.strokeStyle = 'rgba(20, 60, 70, .45)';
                    g.lineWidth = 1.4;
                    for (let i = 0; i < 5; i++) {
                        const yy = me.t + me.h * (.2 + i * .15), q = 1 - .8 * part(t, RISE[0], RISE[1]) * (t < BACK[1] ? 1 : 0);
                        g.globalAlpha = q;
                        g.beginPath();
                        g.moveTo(me.l + me.w * .1, yy);
                        g.lineTo(me.l + me.w * (.55 + .34 * hash(i)), yy);
                        g.stroke();
                    }
                    g.restore();
                }
                const c = Math.cos(o * 2.5), W = me.w * c, sk = Math.sin(o * 2.5) * .16, i = b.img.own;
                g.save();
                g.translate(me.l, me.y);
                if (c >= 0) {
                    g.transform(c, -sk, 0, 1, 0, 0);
                    g.drawImage(i, 0, -me.h / 2, me.w, me.h);
                    g.fillStyle = `rgba(10, 20, 30, ${.4 * o})`;
                    g.fillRect(0, -me.h / 2, me.w, me.h);
                }
                else {
                    g.transform(-c, sk, 0, 1, 0, 0);
                    g.beginPath();
                    g.roundRect(-me.w, -me.h / 2, me.w, me.h, 8);
                    ink(g, wash(g, -me.w, 0, 0, 0, ['#2f6f78', '#1d4854']), 2, PAGE[3]);
                    g.strokeStyle = '#ffd98a';
                    g.lineWidth = 1.6;
                    g.strokeRect(-me.w + 6, -me.h / 2 + 6, me.w - 12, me.h - 12);
                }
                g.restore();
            }
            for (const e of glyph) {
                const q = part(t, e.T, FORM + 40);
                if (q <= 0 || q >= 1)
                    continue;
                const z = both(q), a = e.a + z * 6, R = 34 * k * Math.sin(Math.min(1, z * 1.25) * Math.PI) * (1 - z * .4);
                at(g, mix(me.x + e.x * me.w, me.x, z) + Math.cos(a) * R, mix(me.y, y0, z) + Math.sin(a) * R * .6, Math.sin(a) * .5, 1, 1, () => letter(g, e.i, 7.5 * k, '#ffd98a', PAGE[3]));
            }
            if (t > FORM && t < BACK[1] + 20) {
                const q = out(part(t, FORM, FORM + 150), 2), sit = t > FLY[1] && t < BACK[0], sm = 1 - .55 * part(t, BACK[1] - 130, BACK[1]), look = sit ? Math.sin(part(t, FLY[1], BACK[0]) * TAU) * 1.4 : t < FLY[0] ? 0 : t < BACK[0] ? dir : -dir;
                at(g, x, y, sit ? 0 : .16 * (t < BACK[0] ? dir : -dir) * hump(t, ...(t < BACK[0] ? FLY : BACK)), q * sm, q * sm, () => mindBook(g, s, sit ? .22 + .08 * Math.sin(t / 90) : beat1(t), look));
                if (!sit && often(.5))
                    F.puff('fey', x + rnd(-1, 1) * s, y + s * .5, rnd(-20, 20), rnd(10, 50), 2, rnd(5, 9) * k, .5, { a: .5 });
            }
            born(t >= FORM, () => { for (let i = 30; i--;) {
                const a = rnd(0, TAU), z = rnd(50, 230);
                F.spark(me.x, y0, Math.cos(a) * z, Math.sin(a) * z, i % 2 ? 'mana' : 'gold', { fall: 0 });
            } });
            land(t >= FLY[1], () => { for (let i = 10; i--;)
                F.puff('fey', p.x + rnd(-.3, .3) * p.w, p.t, rnd(-70, 70), rnd(-40, 0), 3 * k, rnd(8, 14) * k, .4, { a: .5 }); });
            home(t >= BACK[1] + 60, () => { b.down(.7); thump(w, me, 7); });
            shut(t >= BACK[1], () => { for (let i = 24; i--;)
                F.spark(me.x + rnd(-.4, .4) * me.w, me.y, rnd(-180, 180), rnd(-190, 40), 'mana', {}); });
        } };
}));
export const mindCast = timed(slow('mindCast', (w) => {
    const { S, F, hi: g, me, k, view: v } = w, l = cards(w).sort((a, b) => Math.hypot(b.x - me.x, b.y - me.y) - Math.hypot(a.x - me.x, a.y - me.y)), A = l.find((p) => p.t - v.t > 16 * k && Math.hypot(p.x - me.x, p.y - me.y) < 330 * k) || l[0] || me, s = 27 * k, bx = A.x, by = A.t - s * .1, tgt = near(w, { x: A.x, y: A.y, el: A.el }, 5).sort((a, b) => Math.abs(Math.hypot(a.x - A.x, a.y - A.y) - 130) - Math.abs(Math.hypot(b.x - A.x, b.y - A.y) - 130))[0] || me, SAY = [120, 560], AIM = 640, HIT = 820, GO = 1130, a = Math.atan2(tgt.y - by, tgt.x - bx), C = Math.cos(a), N = Math.sin(a), D = Math.hypot(tgt.x - bx, tgt.y - by) - Math.abs(C) * tgt.w * .3, dir = Math.sign(C) || 1, got = once(), hit = once(), n = 9;
    const road = (q) => ([mix(me.x, bx, q) + Math.sin(q * Math.PI) * 26 * k * (me.x < v.x ? 1 : -1), mix(me.y, by, q) - Math.sin(q * Math.PI) * 18 * k]);
    return { ms: GO + 160, begin() { press(S, me.el, .5); if (tgt.el !== me.el)
            go(w, tgt, HIT, GO + 100, (t) => { const j = ring(t, HIT, 110, 30); return { x: C * 17 * k * j, y: N * 17 * k * j, r: dir * 5 * j }; }, 40); }, step(t) {
            const up = out(part(t, 0, 180), 2) * (1 - inn(part(t, GO - 30, GO + 130), 2)), kick = ring(t, AIM, 70, 24);
            for (let i = 0; i < n; i++) {
                const q = part(t, SAY[0] + i * 22, SAY[0] + 260 + i * 22);
                if (q <= 0 || q >= 1)
                    continue;
                const [x, y] = road(both(q));
                at(g, x, y + Math.sin(t / 50 + i) * 3, 0, 1, 1, () => letter(g, i + 3, 7.5 * k, '#ffd98a', '#4a2c10'));
                if (often(.2))
                    F.spark(x, y, rnd(-30, 30), rnd(-30, 30), 'gold', { fall: 0 });
            }
            if (up > 0)
                at(g, bx - C * 9 * k * Math.max(0, kick), by - N * 9 * k * Math.max(0, kick), dir * .1 * kick, up, up, () => mindBook(g, s * (1 + .14 * hump(t, SAY[1], AIM)), t > SAY[1] ? .55 + .2 * kick : .22 + .1 * Math.sin(t / 80), t > SAY[1] - 100 ? dir * 1.3 : (me.x < bx ? -1 : 1) * 1.3));
            if (t > AIM && t < HIT + 160) {
                const q = inn(part(t, AIM, HIT), 1.2), z = part(t, HIT, HIT + 160), d1 = D * q, d0 = D * Math.max(z, q - .55), pts = Array.from({ length: 15 }, (_, i) => { const d = mix(d0, d1, i / 14), e = Math.sin(d * .06 - t / 26) * 6 * k * Math.sin(i / 14 * Math.PI); return ([bx + C * d - N * e, by + N * d + C * e]); });
                g.globalAlpha = 1 - z;
                line(g, pts, [[13 * k, 'rgba(255, 176, 70, .4)'], [7 * k, '#ffcf72'], [3 * k, '#fffdf0']]);
                g.globalAlpha = 1;
                for (let i = times(1.4); i--;) {
                    const e = pts[Math.floor(rnd(0, 15))];
                    F.spark(e[0], e[1], rnd(-80, 80), rnd(-80, 80), 'gold', { fall: 0 });
                }
            }
            got(t >= SAY[1] - 40, () => { for (let i = 14; i--;)
                F.spark(bx, by, rnd(-130, 130), rnd(-130, 60), 'mana', { fall: 0 }); });
            hit(t >= HIT, () => { const x = bx + C * D, y = by + N * D; thump(w, tgt, 11); for (let i = 40; i--;) {
                const z = a + Math.PI + rnd(-1.2, 1.2), q = rnd(60, 430);
                F.spark(x, y, Math.cos(z) * q, Math.sin(z) * q, i % 3 ? 'gold' : 'mana', { life: rnd(.2, .55) });
            } });
        } };
}));
export const masterScrivener = timed(slow('masterScrivener', (w) => {
    const { S, F, hi: g, me, k, view: v } = w, W = Math.min(v.w * .72, 280 * k), H = 104 * k, x = clamp(me.x, v.l + W / 2 + 14, v.l + v.w - W / 2 - 14), y = clamp(me.y, v.t + H * .62 + 8, v.t + v.h - H * .62 - 8), OPENS = span([60, 330]), DROP = span([330, 460]), RUN = [560, 1060], ROLL = span([1230, 1520]), TIE = 1540, BACK = span([1600, 1800]), rows = 6, blot = once(), snap = once(), home = once();
    const ink1 = Array.from({ length: 78 }, (_, i) => { const r = Math.floor(i / 13), c = i % 13, a = hash(i + 3) * TAU, z = Math.sqrt(hash(i + 50)) * 21 * k; return { r, c, i, x: Math.cos(a) * z * 1.25, y: Math.sin(a) * z * .85, X: -W * .39 + W * .78 * (c + .2 + .4 * hash(i)) / 13, Y: -H * .33 + r * H * .132, T: r * 38 + c * 13, on: r < 5 || c < 7 }; });
    return { ms: BACK[1] + 120, begin() { press(S, me.el, .5); }, step(t) {
            const o = out(part(t, ...OPENS), 2), cl = both(part(t, ...ROLL)), q = o * (1 - cl), bk = both(part(t, ...BACK)), cx = mix(x, me.x, bk), cy = mix(y, me.y, bk) - Math.sin(bk * Math.PI) * 30 * k, s = (1 - .75 * bk) * Math.min(1, part(t, 20, 110)), hw = W / 2 * q;
            if (t >= BACK[1]) {
                home(true, () => { press(S, me.el, .5); thump(w, me, 6); for (let i = 16; i--;)
                    F.spark(me.x, me.y, rnd(-170, 170), rnd(-170, 60), 'gold', {}); });
                return;
            }
            at(g, cx, cy, bk * 5 + .02 * ring(t, DROP[1], 60, 18), s, s, () => {
                if (hw > 2) {
                    g.beginPath();
                    g.rect(-hw, -H / 2, hw * 2, H);
                    ink(g, wash(g, 0, -H / 2, 0, H / 2, ['#fbf1d6', '#ead7ab', '#d6bd89']), 2, '#4a3620');
                    g.save();
                    g.clip();
                    g.strokeStyle = 'rgba(120, 88, 46, .22)';
                    g.lineWidth = 1;
                    for (let i = 0; i < 7; i++) {
                        g.beginPath();
                        g.moveTo(-W / 2, -H / 2 + H * (i + hash(i)) / 7);
                        g.lineTo(W / 2, -H / 2 + H * (i + hash(i + 7)) / 7);
                        g.stroke();
                    }
                    if (t >= DROP[1]) {
                        const sp = out(part(t, DROP[1], DROP[1] + 90), 2), run = t - RUN[0];
                        for (const e of ink1) {
                            const m = both(clamp((run - e.T) / 230));
                            if (!e.on) {
                                if (m >= 1)
                                    continue;
                            }
                            const X = mix(e.x * sp, e.X, m), Y = mix(e.y * sp, e.Y, m) - Math.sin(m * Math.PI) * 9 * k * (e.i % 2 ? 1 : -1);
                            if (m >= 1)
                                letter(gAt(g, X, Y), e.i, 6.2 * k, '#1d1a3a');
                            else {
                                g.beginPath();
                                g.ellipse(X, Y, mix(6.4, 2.6, m) * k, mix(5.4, 2, m) * k, 0, 0, TAU);
                                g.fillStyle = '#1d1a3a';
                                g.fill();
                            }
                            if (m >= 1)
                                g.restore();
                        }
                        if (sp < 1)
                            for (let i = 0; i < 9; i++) {
                                const a = i / 9 * TAU;
                                g.beginPath();
                                g.arc(Math.cos(a) * 34 * k * sp, Math.sin(a) * 22 * k * sp, 3 * k * (1 - sp) + 1, 0, TAU);
                                g.fillStyle = '#1d1a3a';
                                g.fill();
                            }
                    }
                    g.restore();
                }
                for (const m of [-1, 1]) {
                    const R = 7 * k * (1 + .55 * (1 - q));
                    at(g, m * hw, 0, 0, 1, 1, () => { g.beginPath(); g.roundRect(-R, -H * .54, R * 2, H * 1.08, R * .8); ink(g, wash(g, -R, 0, R, 0, ['#fff6dc', '#e3cd9c', '#a98a57']), 1.9, '#4a3620'); for (const e of [-1, 1]) {
                        g.beginPath();
                        g.roundRect(-R * .5, e > 0 ? H * .53 : -H * .6, R, H * .07, 2);
                        ink(g, '#8d5a34', 1.6, '#2b1810');
                    } });
                }
                if (t > TIE - 60) {
                    const z = out(part(t, TIE - 60, TIE + 40), 2);
                    for (const [lw, c] of ([[8 * k, '#43101a'], [5 * k, '#c23a46']])) {
                        g.beginPath();
                        g.moveTo(-15 * k * z, 0);
                        g.lineTo(15 * k * z, 0);
                        g.strokeStyle = c;
                        g.lineWidth = lw;
                        g.stroke();
                        g.beginPath();
                        flow(g, [[0, 0], [9 * k * z, 9 * k], [4 * k, 21 * k * z]]);
                        g.stroke();
                    }
                }
            });
            if (t > DROP[0] && t < DROP[1]) {
                const z = inn(part(t, ...DROP), 2), Y = mix(Math.max(-10, y - H * 1.1), y, z), r = 9 * k;
                g.beginPath();
                g.moveTo(x, Y - r * 2.6);
                g.quadraticCurveTo(x + r * 1.5, Y + r * .4, x, Y + r);
                g.quadraticCurveTo(x - r * 1.5, Y + r * .4, x, Y - r * 2.6);
                ink(g, '#241f4d', 1.6, '#0b0920');
            }
            blot(t >= DROP[1], () => { shove(S, { x, y }, { push: 5, far: 150, list: rest(w) }); for (let i = 20; i--;)
                F.shard(x, y, rnd(-260, 260), rnd(-240, 20), rnd(2, 4) * k, ['#241f4d', '#3b3478', '']); });
            snap(t >= ROLL[1], () => { shove(S, { x, y }, { push: 7, far: 150, list: rest(w) }); dust(w, x, y + H * .4, 30 * k, 8); });
        } };
}));
const gAt = (g, x, y) => { g.save(); g.translate(x, y); return g; };
