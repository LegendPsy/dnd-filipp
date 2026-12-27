// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells5b-ward.js
import { part, mix, inn, out, both, rnd, press, shove } from '../kit.js';
import { round } from '../holds/first.js';
import { card } from '../ways.js';
import { often, timed, times } from './circle1-draw.js';
import { at, hash, ink, poly, TAU } from './druid-draw.js';
import { line, road } from './spells2a-draw.js';
import { NATURE, NATURE_INK } from './spells1b-draw.js';
import { ember } from './spells3b-draw.js';
import { moth } from './warlock-draw.js';
import { shaft } from './ranger-draw.js';
import { boot, helm, tunnel, wash } from './spells5b-draw.js';
import { cards, dust, dye, go, hump, near, on, once, pic, rest } from './spells3b-kit.js';
import { flood, gloom, reach, seat, suck, span } from './spells5b-kit.js';
import { ceilingFalls } from './redo2.js';
const oval = (rx, ry, a) => rx * ry / Math.hypot(ry * Math.cos(a), rx * Math.sin(a));
export const antilifeShell = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 1640, GROW = 460, KICK = [720, 1010], BUMP = 860, FLY = 1130, RX = Math.min(me.w * .5 + 92 * k, v.w * .47), RY = Math.min(me.h * .5 + 74 * k, v.h * .4), N = 72;
    const out1 = cards(w).map((p) => { const dx = p.x - me.x, dy = p.y - me.y, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy) || 1, half = Math.min(p.w * .5 / Math.max(.01, Math.abs(Math.cos(a))), p.h * .5 / Math.max(.01, Math.abs(Math.sin(a)))), need = oval(RX, RY, a) + half * .55 - d; return { p, a, d, need: Math.max(Math.min(need, 44 * k), 30 * k * (1 - Math.max(0, -need) / (70 * k))), at: 80 + d * .8 }; }).filter((x) => x.need > 3).sort((x, y) => x.d - y.d).slice(0, 14);
    const bump = once(), pass = once(), pop = once(), dent = (t, a) => { let s = 0; for (const T of KICK)
        for (const n of out1) {
            const b = Math.abs(Math.atan2(Math.sin(a - n.a), Math.cos(a - n.a)));
            s += 11 * k * hump(t, T - 60, T + 200) * Math.exp(-((b / .34) ** 2));
        } const b = Math.abs(Math.atan2(Math.sin(a - 1.9 - Math.PI), Math.cos(a - 1.9 - Math.PI))); return Math.min(16 * k, s) + 7 * k * hump(t, BUMP, BUMP + 130) * Math.exp(-((b / .2) ** 2)); };
    const wings = road([[v.l - 26, me.y - RY * 1.5], [me.x - RX * 1.2, me.y - RY * 1.25], [me.x + Math.cos(-1.24) * RX * .98 - RX * .62, me.y - RY * 1.02]]), away = road([[me.x + Math.cos(-1.24) * RX * .98 - RX * .62, me.y - RY * 1.02], [me.x - RX * .1, me.y - RY * 1.5], [me.x + RX * .3, me.y - RY * 1.08], [me.x + RX, me.y - RY * 1.6], [v.l + v.w + 40, me.y - RY * 1.9]]);
    return { ms, begin() {
            go(w, me, 0, 420, (t) => ({ sx: 1 + .05 * hump(t, 60, 400), sy: 1 + .05 * hump(t, 60, 400) }), 20);
            for (const { p, a, need, at: T } of out1)
                go(w, p, T, ms + 360, (t) => { const q = out(part(t, T, T + 240), 2) * (1 - both(part(t, ms + 60, ms + 340))), push = KICK.reduce((s, K) => s + hump(t, K - 60, K + 200), 0), z = need * q - 10 * k * push; return { x: Math.cos(a) * z, y: Math.sin(a) * z, r: 1.6 * Math.sin(t / 18) * push, sx: 1 - .07 * push * Math.abs(Math.cos(a)), sy: 1 - .1 * push * Math.abs(Math.sin(a)) }; }, 64);
        }, step(t, o) {
            const q = out(part(t, 60, GROW), 1.8) * (1 + .03 * Math.sin(t / 60) * (1 - part(t, GROW, GROW + 300)));
            if (q > .02)
                suck(w, lo, me.x, me.y, o, () => {
                    const path = (d) => { lo.beginPath(); for (let i = 0; i <= N; i++) {
                        const a = i / N * TAU, r = oval(RX * q, RY * q, a) - dent(t, a) - d;
                        lo.lineTo(Math.cos(a) * r, Math.sin(a) * r);
                    } lo.closePath(); };
                    path(0);
                    const l = lo.createRadialGradient(0, 0, RY * .3 * q, 0, 0, RX * q);
                    l.addColorStop(0, 'rgba(120, 168, 120, 0)');
                    l.addColorStop(.62, 'rgba(120, 168, 120, .1)');
                    l.addColorStop(1, 'rgba(150, 196, 140, .34)');
                    lo.fillStyle = l;
                    lo.fill();
                    for (const [d, W, c] of ([[0, 6.5, 'rgba(24, 40, 26, .62)'], [0, 3.6, '#9fc08a'], [2.4, 1.2, '#eefbe2']])) {
                        path(d);
                        lo.lineWidth = W;
                        lo.strokeStyle = c;
                        lo.stroke();
                    }
                    lo.strokeStyle = 'rgba(206, 236, 190, .5)';
                    lo.lineWidth = 1.2;
                    lo.lineCap = 'round';
                    for (let i = 0; i < 26; i++) {
                        const a = (i + hash(i) * .6) / 26 * TAU, r = oval(RX * q, RY * q, a) - dent(t, a), L = (12 + 22 * hash(i + 9)) * k * q;
                        lo.beginPath();
                        lo.moveTo(Math.cos(a) * r, Math.sin(a) * r);
                        lo.quadraticCurveTo(Math.cos(a + .05) * (r - L * .5), Math.sin(a + .05) * (r - L * .5), Math.cos(a + (hash(i) - .5) * .3) * (r - L), Math.sin(a + (hash(i) - .5) * .3) * (r - L));
                        lo.stroke();
                    }
                });
            if (t > 300 && t < ms + 200) {
                const u = part(t, 300, BUMP), z = part(t, BUMP, ms + 180), [x, y] = z > 0 ? away(both(z)) : wings(out(u, 1.3));
                moth(g, x, y + Math.sin(t / 70) * 5 * k, 13 * k, .3 * Math.sin(t / 110) + (z > 0 && z < .12 ? 1.2 : 0), Math.sin(t / 28), '#f3dca2', '#b9803c');
            }
            bump(t > BUMP, () => { const [x, y] = wings(1); for (let i = 12; i--;)
                F.spark(x, y, rnd(-120, 20), rnd(-130, 20), 'gold', { life: rnd(.2, .4) }); });
            const f = part(t, FLY, FLY + 280), a0 = Math.atan2(RY * 1.1, RX * 1.3), D = Math.hypot(v.w, v.h) * .5 + 120;
            if (f > 0 && f < 1) {
                const s = mix(-D, D, f), x = me.x + Math.cos(a0) * s, y = me.y + me.h * .1 + Math.sin(a0) * s;
                at(g, x, y, a0, 1, 1, () => shaft(g, 62 * k, 3 * k));
            }
            pass(f > .3, () => { for (const s of [-1, 1]) {
                const x = me.x + Math.cos(a0) * s * oval(RX, RY, a0), y = me.y + Math.sin(a0) * s * oval(RX, RY, a0);
                for (let i = 7; i--;) {
                    const b = rnd(0, TAU);
                    F.spark(x, y, Math.cos(b) * 90, Math.sin(b) * 90, 'leaf', { life: .35, fall: 0 });
                }
            } });
            pop(t > 120, () => { for (let i = 26; i--;) {
                const [x, y, nx, ny] = round(me, Math.random(), 2);
                F.puff('acid', x, y, nx * me.w * rnd(1, 3), ny * me.h * rnd(1, 3), 4 * k, rnd(10, 18) * k, rnd(.3, .5), { a: .35, lo: true });
            } });
        } };
});
const VILE = [['fire', '#ff9a3c', '#ffe9b0', '#a5260f', '255, 130, 50', 'fire'], ['necro', '#8a5cd0', '#ead6ff', '#2c1650', '160, 100, 240', 'necro'], ['acid', '#7fc23a', '#eaffb8', '#2c4a10', '150, 230, 80', 'acid']];
export const circleOfPower = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 1860, DRAW = 480, HIT = [800, 1090, 1380], RX = Math.min(me.w * .5 + 104 * k, v.w * .47), RY = Math.min(me.h * .5 + 66 * k, v.h * .34), cx = Math.max(v.l + RX + 4, Math.min(v.l + v.w - RX - 4, me.x)), cy = Math.max(v.t + RY + 8, Math.min(v.t + v.h - RY - 8, me.y));
    const pals = cards(w).filter((p) => Math.hypot((p.x - cx) / RX, (p.y - cy) / RY) < 1).slice(0, 8), hits = HIT.map((_, i) => { const a = [-2.35, -.72, -1.75][i], r = oval(RX, RY, a), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, D = Math.hypot(v.w, v.h) * .75; return { x, y, a, fx: x + Math.cos(a) * D, fy: y + Math.sin(a) * D, hit: once() }; });
    const lift = (t) => both(part(t, DRAW - 60, DRAW + 260)) * (1 - both(part(t, ms - 40, ms + 260)));
    return { ms, begin() {
            for (const p of [me, ...pals]) {
                go(w, p, DRAW - 60, ms + 270, (t) => ({ y: -6 * lift(t) + HIT.reduce((s, T) => s + 2.4 * hump(t, T, T + 160), 0), sx: 1 + .03 * lift(t), sy: 1 + .03 * lift(t) }), 48);
                dye(w, p, 'brightness(1.22) sepia(.18)', DRAW, ms + 260, .2, .8);
            }
        }, step(t, o) {
            const q = both(part(t, 40, DRAW)), flash = HIT.reduce((s, T) => s + hump(t, T, T + 260), 0);
            if (q <= 0)
                return;
            gloom(w, .16 * part(t, 100, 500) * (1 - part(o, 0, 300)), '18, 12, 34');
            suck(w, lo, cx, cy, o, () => {
                const arc = (s) => { lo.beginPath(); lo.ellipse(0, 0, RX * s, RY * s, 0, -Math.PI / 2, -Math.PI / 2 + TAU * q); };
                if (q >= 1) {
                    const l = lo.createRadialGradient(0, 0, 0, 0, 0, RX), a = part(t, DRAW, DRAW + 260);
                    l.addColorStop(0, `rgba(255, 226, 150, ${.05 * a})`);
                    l.addColorStop(.8, `rgba(255, 220, 140, ${(.14 + .1 * flash) * a})`);
                    l.addColorStop(1, `rgba(255, 236, 180, ${(.3 + .2 * flash) * a})`);
                    lo.fillStyle = l;
                    lo.beginPath();
                    lo.ellipse(0, 0, RX, RY, 0, 0, TAU);
                    lo.fill();
                }
                for (const [s, W, c] of ([[1, 13, `rgba(255, 196, 90, ${.28 + .2 * flash})`], [1, 5.4, '#6a4212'], [1, 3.4, '#ffdf8c'], [1, 1.3, '#fffdf0'], [.9, 1.6, 'rgba(255, 226, 150, .75)']])) {
                    arc(s);
                    lo.lineWidth = W;
                    lo.strokeStyle = c;
                    lo.lineCap = 'round';
                    lo.stroke();
                }
                for (let i = 0; i < 24; i++) {
                    const u = i / 24, a = -Math.PI / 2 + u * TAU, z = part(q, u, u + .06);
                    if (z <= 0)
                        continue;
                    const x = Math.cos(a) * RX, y = Math.sin(a) * RY, L = (i % 3 ? 8 : 15) * k * z * (1 + .5 * flash);
                    poly(lo, [[x - 3.4 * k * Math.abs(Math.sin(a)) - 1.2, y - 2 * Math.abs(Math.cos(a))], [x + Math.cos(a) * L * .3, y - L], [x + 3.4 * k * Math.abs(Math.sin(a)) + 1.2, y + 2 * Math.abs(Math.cos(a))]], true);
                    ink(lo, wash(lo, 0, y - L, 0, y, ['#fffbe6', '#ffcf6a']), 1, '#7a4f16');
                }
            });
            if (q < 1) {
                const a = -Math.PI / 2 + TAU * q, x = cx + Math.cos(a) * RX, y = cy + Math.sin(a) * RY;
                F.light(g, x, y, 44 * k, .8, '255, 230, 150');
                for (let i = times(1.6); i--;)
                    F.spark(x, y, rnd(-70, 70), rnd(-90, 30), 'gold', { life: rnd(.2, .5) });
            }
            for (const [i, h] of hits.entries()) {
                const [m, c, l, d, rgb, sp] = VILE[i], T = HIT[i], u = inn(part(t, T - 260, T), 1.4), x = mix(h.fx, h.x, u), y = mix(h.fy, h.y, u);
                if (u > 0 && u < 1) {
                    F.light(lo, x, y, 70 * k, .5, rgb);
                    at(g, x, y, h.a + Math.PI, 1, 1, () => { g.beginPath(); g.moveTo(15 * k, 0); g.quadraticCurveTo(6 * k, -13 * k, -20 * k, -8 * k); for (let j = 1; j < 6; j++)
                        g.lineTo(-(20 + j * 13 + (j % 2 ? 0 : 22)) * k, (-8 + j * 3.2) * k); g.quadraticCurveTo(6 * k, 13 * k, 15 * k, 0); g.closePath(); ink(g, wash(g, 15 * k, 0, -70 * k, 0, [l, c, d]), 1.6, d); g.beginPath(); g.ellipse(3 * k, 0, 7 * k, 5 * k, 0, 0, TAU); g.fillStyle = l; g.fill(); });
                    for (let j = times(1.4); j--;)
                        F.puff(m, x + rnd(-6, 6), y + rnd(-6, 6), Math.cos(h.a) * 90, Math.sin(h.a) * 90, 5 * k, rnd(10, 18) * k, rnd(.2, .4), { a: .7, add: m === 'fire' });
                }
                h.hit(t >= T, () => { shove(S, h, { push: 7, far: 90, list: rest(w) }); for (let j = 34; j--;) {
                    const b = h.a + rnd(-1.25, 1.25), V = rnd(50, 360);
                    F.spark(h.x, h.y, Math.cos(b) * V, Math.sin(b) * V, j % 2 ? sp : 'gold', { life: rnd(.25, .6) });
                } for (let j = 14; j--;) {
                    const b = h.a + rnd(-1.1, 1.1), V = rnd(40, 160);
                    F.dot('d', h.x, h.y, Math.cos(b) * V, Math.sin(b) * V, { c: ['#8f8794', '#4a4452'], r: rnd(1.4, 3) * k, life: rnd(.5, .9), fall: 260 });
                } for (let j = 5; j--;)
                    F.puff('dust', h.x, h.y, Math.cos(h.a) * rnd(20, 90), Math.sin(h.a) * rnd(20, 90), 7 * k, rnd(16, 26) * k, rnd(.4, .7), { a: .6 }); });
            }
        } };
});
export const hallow = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, POUR = [140, 980], LIT = 1120, RUN = 1240, END = 2620, R = reach(w, me) + 30, lit = once(), base = cards(w), all = [me, ...base], hide = [...base].sort((a, b) => Math.hypot(b.x - me.x, b.y - me.y) - Math.hypot(a.x - me.x, a.y - me.y)).slice(0, 5);
    const dark = hide.map((p, i) => ({ p, i, s: p.x < v.x ? -1 : 1, h: Math.min(64 * k, p.h * 1.1), at: RUN + i * 70 }));
    return { ms: END - 60, begin() {
            go(w, me, 0, END - 60, (t) => ({ y: -5 * hump(t, 40, LIT + 200), r: 0 }), 40);
            for (const n of dark)
                go(w, n.p, n.at - 60, n.at + 340, (t) => ({ x: -n.s * 5 * hump(t, n.at, n.at + 300), r: n.s * 2.6 * hump(t, n.at - 40, n.at + 300) }), 22);
            for (const p of base)
                dye(w, p, 'brightness(1.24) sepia(.24)', LIT + Math.hypot(p.x - me.x, p.y - me.y) * .5, END - 100, .25, .5);
        }, step(t) {
            if (t >= END)
                return;
            const q = both(span(t, POUR)), gone = 1 - both(part(t, END - 560, END - 80)), hot = both(part(t, LIT, LIT + 380));
            const day = part(t, 100, LIT), sky = 1 - Math.abs(Math.cos(day * TAU)), night = day > .5 ? Math.sin((day - .5) * TAU) : 0;
            gloom(w, .34 * Math.max(0, night) + .1 * part(t, 0, 200) * (1 - hot));
            if (day > 0 && day < 1)
                for (const [i, a0] of [0, .5].entries()) {
                    const u = (day - a0) * 2;
                    if (u < 0 || u > 1)
                        continue;
                    const x = mix(v.l - 30, v.l + v.w + 30, u), y = v.t + v.h * .4 - Math.sin(u * Math.PI) * v.h * .3;
                    F.light(lo, x, y, 120 * k, .5 + .2 * sky, i ? '170, 196, 255' : '255, 206, 110');
                    g.beginPath();
                    g.arc(x, y, 17 * k, 0, TAU);
                    ink(g, i ? '#eef3ff' : '#ffe79a', 1.4, i ? '#5a6a9c' : '#b9772a');
                    if (!i)
                        for (let j = 0; j < 10; j++) {
                            const b = j / 10 * TAU + t / 500;
                            line(g, [[x + Math.cos(b) * 21 * k, y + Math.sin(b) * 21 * k], [x + Math.cos(b) * (27 + j % 2 * 6) * k, y + Math.sin(b) * (27 + j % 2 * 6) * k]], [[2.4, '#ffd77a']]);
                        }
                    else {
                        g.fillStyle = '#c8d3ee';
                        for (const [a, b, r] of [[-5, -4, 3.6], [5, 3, 4.6], [-3, 7, 2.6]]) {
                            g.beginPath();
                            g.arc(x + a * k, y + b * k, r * k, 0, TAU);
                            g.fill();
                        }
                    }
                }
            if (q > 0 && gone > 0)
                w.gaps(lo, () => {
                    const r = R * q;
                    lo.save();
                    lo.beginPath();
                    for (let i = 0; i <= 60; i++) {
                        const a = i / 60 * TAU, d = r * (1 + .07 * Math.sin(a * 5 + 1) + .05 * Math.sin(a * 11 + t / 300));
                        lo.lineTo(me.x + Math.cos(a) * d, me.y + Math.sin(a) * d);
                    }
                    lo.closePath();
                    lo.clip();
                    lo.beginPath();
                    for (const p of all)
                        lo.roundRect(p.l - 3 * k, p.t - 3 * k, p.w + 6 * k, p.h + 6 * k, 12);
                    lo.lineJoin = 'round';
                    for (const [W, c] of ([[34 * k, `rgba(255, 176, 60, ${.1 + .1 * hot})`], [13 * k, '#6d4210'], [10 * k, '#c98a2c'], [6.4 * k, '#f3c55c'], [2.2 * k, '#fff3c4']])) {
                        lo.globalAlpha = gone;
                        lo.lineWidth = W;
                        lo.strokeStyle = c;
                        lo.stroke();
                    }
                    lo.globalAlpha = 1;
                    lo.restore();
                });
            if (q > 0 && q < 1)
                for (let i = times(2 * w.f); i--;) {
                    const p = all[Math.floor(Math.random() * all.length)], a = Math.atan2(p.y - me.y, p.x - me.x), d = Math.hypot(p.x - me.x, p.y - me.y);
                    if (Math.abs(d - R * q) < 60 * k)
                        F.spark(p.x - Math.cos(a) * p.w * .5, p.y - Math.sin(a) * p.h * .5, Math.cos(a) * 60, Math.sin(a) * 60 - 30, 'gold', { life: .4 });
                }
            if (hot > 0)
                for (const p of near(w, me).slice(0, 14)) {
                    const a = hump(t, LIT + Math.hypot(p.x - me.x, p.y - me.y) * .5, END - 260) * .8;
                    if (a <= 0)
                        continue;
                    lo.beginPath();
                    lo.roundRect(p.l - 1, p.t - 1, p.w + 2, p.h + 2, 11);
                    lo.lineWidth = 7;
                    lo.strokeStyle = `rgba(255, 206, 96, ${.3 * a})`;
                    lo.stroke();
                    lo.lineWidth = 2;
                    lo.strokeStyle = `rgba(255, 246, 206, ${.9 * a})`;
                    lo.stroke();
                }
            lit(t > LIT, () => { shove(S, me, { push: 6, far: 220, list: rest(w) }); for (let i = 46; i--;)
                F.spark(rnd(v.l, v.l + v.w), rnd(v.t, v.t + v.h), rnd(-14, 14), rnd(-130, -40), 'gold', { fall: -40, life: rnd(.4, .9) }); });
            for (const n of dark) {
                const u = part(t, n.at, n.at + 620);
                if (t < RUN - 160 || u >= 1)
                    continue;
                const peek = both(part(t, RUN - 160, RUN)), e = inn(u, 1.7), x = n.p.x + n.s * (n.p.w * .32 + e * v.w * .9), y = n.p.y + n.p.h * .4 - Math.abs(Math.sin(u * 14)) * 9 * k - peek * 2;
                at(g, x, y, n.s * .2 * Math.min(1, u * 6), n.s, 1, () => { g.globalAlpha = .9 * peek; g.fillStyle = g.strokeStyle = '#1d1530'; NATURE[[1, 4, 3, 1, 4][n.i]](g, n.h, t); g.globalAlpha = 1; });
                ember(g, x + n.s * 3, y - n.h * .78, 2 * k, '255, 110, 90', peek);
                if (often(.5))
                    F.puff('necro', x, y - n.h * .4, -n.s * 40, rnd(-20, 10), 6 * k, rnd(10, 18) * k, rnd(.25, .4), { a: .5 });
            }
        } };
});
export const dawn = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, NIGHT = 300, UP = [320, 980], COL = 940, ms = 1980, p = near(w, v)[0] || me, cx = Math.max(v.l + 60 * k, Math.min(v.l + v.w - 60 * k, p.x)), R = Math.min(62 * k, v.w * .2), base = Math.min(v.t + v.h - 8, p.t + p.h + 16 * k), all = cards(w), burn = all.map((q) => ({ q, a: Math.atan2(q.y - base + 30, q.x - cx || 1), d: Math.hypot(q.x - cx, q.y - base) })), boom = once(), HORIZON = ['#ffd98a', '#ff9a5c', '#c8506a', '#4a2a6a', '#14143a'];
    const band = pic(4, 240, (c) => { const l = c.createLinearGradient(0, 240, 0, 0); HORIZON.forEach((x, i) => l.addColorStop([0, .16, .36, .66, 1][i], x)); c.fillStyle = l; c.fillRect(0, 0, 4, 240); c.globalCompositeOperation = 'destination-in'; const m = c.createLinearGradient(0, 0, 0, 240); m.addColorStop(0, 'rgba(0,0,0,.5)'); m.addColorStop(1, 'rgba(0,0,0,.85)'); c.fillStyle = m; c.fillRect(0, 0, 4, 240); });
    return { ms, begin() {
            for (const { q, d } of burn) {
                const T = COL + Math.min(420, d * .8);
                S.move(q.el, [{ filter: 'none' }, { filter: 'brightness(.5) saturate(.6)', offset: .16 }, { filter: 'brightness(.6) saturate(.8) sepia(.2)', offset: Math.min(.55, T / (ms + 300)) }, { filter: 'brightness(1.3) sepia(.3)', offset: Math.min(.72, (T + 160) / (ms + 300)) }, { filter: 'none' }], { duration: ms + 300 });
            }
            go(w, p, COL, ms + 200, (t) => ({ y: 7 * hump(t, COL, COL + 170) - 5 * hump(t, COL + 200, ms + 180) }), 40);
        }, step(t, o) {
            const n = both(part(t, 20, NIGHT)), up = out(span(t, UP), 1.4), day = both(part(t, COL, COL + 420)), fade = 1 - part(o, 0, 380);
            gloom(w, .5 * n * (1 - .72 * day) * fade);
            if (up > 0)
                w.gaps(lo, () => { const H = v.h * mix(.2, 1.15, up); lo.globalAlpha = .9 * fade * (1 - .45 * day); lo.drawImage(band, v.l, v.t + v.h - H, v.w, H); lo.globalAlpha = 1; });
            if (day > 0)
                for (const { q, a, d } of burn) {
                    if (d < R)
                        continue;
                    const L = (60 + 30 * hash(d)) * k * (1 - both(part(t, COL + 180 + d * .5, COL + 640 + d * .5))) * fade * Math.min(1, day * 3);
                    if (L < 3)
                        continue;
                    const c = Math.cos(a), s = Math.sin(a), W = Math.min(q.w * Math.abs(s) + q.h * Math.abs(c), q.w) * .42, x = q.x + c * q.w * .3, y = q.y + s * q.h * .3;
                    const l = lo.createLinearGradient(x, y, x + c * (L + q.w * .3), y + s * (L + q.h * .3));
                    l.addColorStop(0, 'rgba(8, 5, 22, .6)');
                    l.addColorStop(1, 'rgba(8, 5, 22, 0)');
                    lo.fillStyle = l;
                    poly(lo, [[x - s * W, y + c * W], [x + c * (L + q.w * .3) - s * W * 1.2, y + s * (L + q.h * .3) + c * W * 1.2], [x + c * (L + q.w * .3) + s * W * 1.2, y + s * (L + q.h * .3) - c * W * 1.2], [x + s * W, y - c * W]], true);
                    lo.fill();
                    if (often(.05))
                        F.spark(x + c * L, y + s * L, c * 40, s * 40 - 40, 'gold', { life: .4, fall: -60 });
                }
            const h = out(part(t, COL - 40, COL + 180), 2);
            if (h > 0)
                suck(w, g, cx, base, o, () => { const top = -(base - v.t + 20), y0 = top, y1 = mix(top, 0, h), W = R * (1 + .04 * Math.sin(t / 130)); g.beginPath(); g.moveTo(-W, y0); g.lineTo(-W, y1); g.ellipse(0, y1, W, W * .3, 0, Math.PI, 0, true); g.lineTo(W, y0); g.closePath(); const l = g.createLinearGradient(-W, 0, W, 0); for (const [z, c] of ([[0, 'rgba(255, 246, 206, .8)'], [.13, 'rgba(255, 214, 120, .4)'], [.5, 'rgba(255, 232, 160, .24)'], [.87, 'rgba(255, 214, 120, .4)'], [1, 'rgba(255, 246, 206, .8)']]))
                    l.addColorStop(z, c); g.fillStyle = l; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff9e2'; g.beginPath(); g.moveTo(-W, y0); g.lineTo(-W, y1); g.moveTo(W, y0); g.lineTo(W, y1); g.stroke(); if (h >= 1) {
                    g.beginPath();
                    g.ellipse(0, 0, W, W * .3, 0, 0, TAU);
                    g.lineWidth = 7;
                    g.strokeStyle = 'rgba(255, 196, 90, .5)';
                    g.stroke();
                    g.lineWidth = 2.6;
                    g.strokeStyle = '#fff6d8';
                    g.stroke();
                } });
            if (h >= 1 && o < 0) {
                F.light(lo, cx, base, R * 4 * w.f, .5, '255, 206, 110');
                for (let i = times(.9); i--;)
                    F.spark(cx + rnd(-.9, .9) * R, base + rnd(-10, 8), 0, rnd(-300, -120), 'gold', { fall: -40, life: rnd(.4, .9) });
            }
            boom(t > COL + 140, () => { shove(S, { x: cx, y: base }, { push: 12, far: 200, list: rest(w, p) }); for (let i = 40; i--;) {
                const a = rnd(0, TAU), V = rnd(80, 340);
                F.spark(cx + Math.cos(a) * R, base + Math.sin(a) * R * .3, Math.cos(a) * V, Math.sin(a) * V * .4 - rnd(0, 120), 'gold', { life: rnd(.3, .7) });
            } dust(w, cx, base, R * 1.3, 14, 'rad'); });
        } };
});
export const maelstrom = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, RISE = 420, ms = 2060, cx = v.x, cy = v.y, R = reach(w, v), end = ms + 420;
    const amp = (t) => both(part(t, 180, 800)) * (1 - both(part(t, ms - 60, end - 30))), turn = (d) => .34 * Math.exp(-d / (260 * k)) + .06;
    const pose = (p, t) => { if (!card(p))
        return {}; const dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy), a = amp(t), z = turn(d) * a * (1 + .25 * Math.sin(t / 260 + d / 60)), q = 1 - .2 * a * Math.exp(-d / (300 * k)), c = Math.cos(z), s = Math.sin(z); return { x: (dx * c - dy * s) * q - dx, y: (dx * s + dy * c) * q - dy + Math.sin(t / 150 + d / 40) * 3.4 * a, r: z * 16 + Math.sin(t / 170 + d / 30) * 2.4 * a }; };
    const crash = once();
    return { ms, begin() { for (const p of w.list)
            if (card(p))
                go(w, p, 120, end, (t) => pose(p, t), 90); }, step(t, o) {
            const fill = out(part(t, 0, RISE), 1.5), drain = both(part(o, 40, 470)), a = Math.min(1, fill * 2) * (1 - part(o, 330, 520));
            if (a <= 0)
                return;
            flood(w, (p) => pose(p, t), (c) => {
                c.globalAlpha = a;
                const r = mix(R * 1.1 * fill, 24 * k, drain), l = c.createRadialGradient(cx, cy, 0, cx, cy, R);
                l.addColorStop(0, '#03101f');
                l.addColorStop(.16, '#0b2f52');
                l.addColorStop(.6, '#17608a');
                l.addColorStop(1, '#2a86a8');
                c.beginPath();
                for (let i = 0; i <= 48; i++) {
                    const b = i / 48 * TAU, d = r * (1 + .05 * Math.sin(b * 6 + t / 90));
                    c.lineTo(cx + Math.cos(b) * d, cy + Math.sin(b) * d * .98);
                }
                c.closePath();
                c.fillStyle = l;
                c.fill();
                c.clip();
                c.lineCap = 'round';
                for (let i = 0; i < 11; i++) {
                    const l1 = new Path2D(), a0 = i / 11 * TAU + t / 520;
                    for (let j = 0; j <= 72; j++) {
                        const q = j / 72, d = 16 * k + (R - 16 * k) * q ** 1.3, b = a0 - Math.log(d / (16 * k)) * 1.25 + (R - d) / R * t / 520;
                        l1.lineTo(cx + Math.cos(b) * d, cy + Math.sin(b) * d * .94);
                    }
                    c.setLineDash([70 * k + i * 9, 26 * k + i * 5]);
                    c.lineDashOffset = t * .34;
                    c.lineWidth = 7 * k;
                    c.strokeStyle = 'rgba(6, 34, 60, .4)';
                    c.stroke(l1);
                    c.lineWidth = 2.6 * k;
                    c.strokeStyle = i % 3 ? 'rgba(150, 220, 236, .55)' : 'rgba(236, 252, 255, .8)';
                    c.stroke(l1);
                }
                c.setLineDash([]);
                const e = c.createRadialGradient(cx, cy, 0, cx, cy, 46 * k);
                e.addColorStop(0, 'rgba(1, 6, 14, .95)');
                e.addColorStop(1, 'rgba(1, 6, 14, 0)');
                c.fillStyle = e;
                c.fillRect(cx - 50 * k, cy - 50 * k, 100 * k, 100 * k);
            });
            if (o < 200)
                for (let i = times(2.2 * w.f); i--;) {
                    const p = w.list[Math.floor(Math.random() * w.list.length)];
                    if (!p)
                        break;
                    const q = pose(p, t), s = Math.random() < .5 ? -1 : 1, x = p.x + (q.x || 0) + s * p.w * .5, y = p.y + (q.y || 0) + rnd(-.5, .5) * p.h;
                    F.puff('water', x, y, -(y - cy) * .8, (x - cx) * .8, 3 * k, rnd(8, 15) * k, rnd(.2, .45), { a: .75 });
                }
            crash(t > 60, () => { for (let i = 40; i--;) {
                const b = rnd(0, TAU), x = cx + Math.cos(b) * 30 * k, y = cy + Math.sin(b) * 30 * k;
                F.spark(x, y, Math.cos(b) * rnd(120, 480), Math.sin(b) * rnd(120, 480), 'water', { life: rnd(.3, .7) });
            } });
            if (o > 0) {
                const [x, y, q] = w.pull(cx, cy, o);
                if (q < 1)
                    F.light(g, x, y, 60 * k * (1 - q), .5, '120, 210, 240');
            }
        } };
});
const MUD = ['#a27a4c', '#74512f', '#46301c', '#22160c'];
const splat = (g, x, y, r, i) => { g.beginPath(); for (let j = 0; j <= 14; j++) {
    const a = j / 14 * TAU, d = r * (.72 + .5 * hash(i * 13 + j % 14)), a1 = a - .22;
    g.quadraticCurveTo(x + Math.cos(a1) * d * 1.16, y + Math.sin(a1) * d * .86, x + Math.cos(a) * d, y + Math.sin(a) * d * .72);
} g.closePath(); };
const ground = (W, H, c, wet) => pic(W / 2, H / 2, (q) => {
    q.scale(.5, .5);
    q.fillStyle = c[1];
    q.fillRect(0, 0, W, H);
    const n = Math.round(W * H / 2600);
    q.lineCap = 'round';
    for (let i = 0; i < n; i++) {
        const x = W * hash(i), y = H * hash(i + 500), r = 22 + 60 * hash(i + 90), l = q.createRadialGradient(x, y, 0, x, y, r);
        l.addColorStop(0, `${i % 2 ? c[2] : c[0]}66`);
        l.addColorStop(1, `${i % 2 ? c[2] : c[0]}00`);
        q.fillStyle = l;
        q.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < n * .8; i++) {
        const x = W * hash(i + 7), y = H * hash(i + 700), L = 12 + 46 * hash(i + 17) ** 2, b = (hash(i + 3) - .5) * 18, z = wet ? 1 + 2.2 * hash(i + 5) : 1;
        for (const [d, col] of ([[z + 1, `${c[3]}99`], [0, `${c[0]}${wet ? '99' : '77'}`]])) {
            q.beginPath();
            q.moveTo(x - L, y + d);
            if (wet)
                q.bezierCurveTo(x - L * .4, y + d - 9 + b, x + L * .4, y + d + 7 + b, x + L, y + d);
            else {
                q.lineTo(x - L * .2, y + d + b * .7);
                q.lineTo(x + L * .5, y + d - b * .5);
            }
            q.lineWidth = z;
            q.strokeStyle = col;
            q.stroke();
        }
    }
    for (let i = 0; i < n / 5; i++) {
        const x = W * hash(i + 29), y = H * hash(i + 800), r = wet ? 7 + 14 * hash(i + 2) : 2 + 4 * hash(i + 2);
        q.beginPath();
        q.ellipse(x, y, r * 1.7, r * .5, (hash(i) - .5) * .6, 0, TAU);
        q.fillStyle = wet ? 'rgba(255, 232, 196, .16)' : `${c[3]}88`;
        q.fill();
    }
});
const soil = (w) => { const { w: W, h: H } = w.view; return { mud: ground(W + 40, H + 40, MUD, true), rock: ground(W + 40, H + 40, ['#c4c1cb', '#827f8c', '#5b5866', '#2b2933'], false) }; };
function mire(c, w, land, t, front, set, a) {
    const { me, view: v } = w, R = reach(w, me) + 40, blob = (r) => { c.beginPath(); for (let i = 0; i <= 56; i++) {
        const b = i / 56 * TAU, d = r * (1 + .08 * Math.sin(b * 5 + 2) + .05 * Math.sin(b * 9));
        c.lineTo(me.x + Math.cos(b) * d, me.y + Math.sin(b) * d);
    } c.closePath(); };
    c.globalAlpha = a;
    c.save();
    blob(R * front);
    c.clip();
    const s = (set >= 1 ? 0 : 1) * 6;
    c.drawImage(land.mud, v.l - 20 + Math.sin(t / 420) * s, v.t - 20 + Math.cos(t / 530) * s, v.w + 40, v.h + 40);
    if (set > 0) {
        blob(R * set * 1.12);
        c.save();
        c.clip();
        c.drawImage(land.rock, v.l - 20, v.t - 20, v.w + 40, v.h + 40);
        c.restore();
        if (set < 1.05)
            for (const [W, col] of ([[12, '40, 34, 34'], [4, '244, 240, 232']])) {
                c.lineWidth = W;
                c.strokeStyle = `rgba(${col}, ${.7 * (1 - part(set, .85, 1))})`;
                c.stroke();
            }
    }
    c.restore();
    if (front < 1) {
        blob(R * front);
        c.lineWidth = 3;
        c.strokeStyle = MUD[3];
        c.stroke();
    }
    c.globalAlpha = 1;
}
const toMud = timed((w) => {
    const { F, hi: g, me, k } = w, land = soil(w), END = 2300, R = reach(w, me) + 40, SPREAD = [60, 700], OUT = 1700, list = w.list.filter(card), wet = (p) => SPREAD[0] + (SPREAD[1] - SPREAD[0]) * Math.min(1, Math.hypot(p.x - me.x, p.y - me.y) / R) ** .7, blob = Array.from({ length: Math.round(16 * w.f) }, (_, i) => ({ x: w.view.l + w.view.w * hash(i + 11), y: w.view.t + w.view.h * hash(i + 61), at: 520 + 1100 * hash(i + 5), r: (6 + 8 * hash(i + 2)) * k, done: once() }));
    const pose = (p, t) => { if (!card(p))
        return {}; const T = wet(p), s = p.x + p.y * 3, dir = hash(s) < .5 ? -1 : 1, q = both(part(t, T, T + 620)) * (1 - both(part(t, OUT + 60, END - 60))), up = hump(t, OUT + 40, OUT + 260); return { y: 9 * q - 4 * up, x: dir * 4 * q, r: dir * (2.6 + 2.6 * hash(s + 1)) * q + 1.2 * Math.sin(t / 200 + s) * q, sx: 1 - .03 * q, sy: 1 - .03 * q }; };
    const plop = once();
    return { ms: END - 60, end: END + 60, begin() { for (const p of list)
            go(w, p, wet(p), END - 50, (t) => pose(p, t), 70); }, step(t) {
            if (t >= END)
                return;
            const front = out(span(t, SPREAD), 1.4), back = both(part(t, OUT, END - 90)), a = 1 - part(t, END - 220, END - 70);
            if (front <= 0 || a <= 0)
                return;
            flood(w, (p) => pose(p, t), (c) => mire(c, w, land, t, front * (1 - .82 * back), 0, a));
            plop(t > 80, () => { for (let i = 22; i--;) {
                const [x, y, nx, ny] = round(me, Math.random(), 0);
                F.dot('d', x, y, nx * me.w * rnd(2, 5), ny * me.h * rnd(2, 5) - 120, { c: [MUD[0], MUD[2]], r: rnd(2, 4.6) * k, life: rnd(.4, .7), fall: 700 });
            } });
            for (const p of list) {
                const T = wet(p), q = both(part(t, T + 60, T + 640)) * (1 - both(part(t, OUT, OUT + 420)));
                if (q <= .03)
                    continue;
                const z = pose(p, t);
                on(g, p, z, () => { const W = p.w / 2 + 3, H = p.h / 2, L = Math.min(17 * k, p.h * .3) * q; g.beginPath(); g.moveTo(-W, H + 7); g.lineTo(-W, H - L * .7); for (let i = 1; i <= 6; i++) {
                    const x = mix(-W, W, i / 6);
                    g.quadraticCurveTo(x - W / 6, H - L * (1.3 + .5 * Math.sin(t / 210 + i * 2 + p.x)), x, H - L * (.7 + .3 * hash(i + p.x)));
                } g.lineTo(W, H + 7); g.closePath(); ink(g, wash(g, 0, H - L, 0, H + 6, [MUD[0], MUD[1], MUD[2]]), 1.4, MUD[3]); });
            }
            for (const b of blob) {
                const q = part(t, b.at, b.at + 340);
                if (q <= 0 || t > OUT + 100 || w.list.some((p) => Math.abs(p.x - b.x) < p.w / 2 + b.r && Math.abs(p.y - b.y) < p.h / 2 + b.r))
                    continue;
                if (q < 1) {
                    const r = b.r * out(q, 1.5);
                    g.beginPath();
                    g.ellipse(b.x, b.y, r, r * .8, 0, 0, TAU);
                    ink(g, wash(g, b.x, b.y - r, b.x, b.y + r, ['#c79c68', MUD[1]]), 1.3, MUD[3]);
                    g.beginPath();
                    g.arc(b.x - r * .3, b.y - r * .3, r * .22, 0, TAU);
                    g.fillStyle = '#f4dcb4';
                    g.fill();
                }
                b.done(q >= 1, () => { for (let i = 7; i--;)
                    F.dot('d', b.x, b.y, rnd(-90, 90), rnd(-170, -40), { c: [MUD[0], MUD[2]], r: rnd(1.2, 2.6) * k, life: rnd(.3, .5), fall: 700 }); });
            }
        } };
});
const toRock = timed((w) => {
    const { S, F, lo, me, k } = w, land = soil(w), END = 2240, R = reach(w, me) + 40, HARD = [560, 1080], CRACK = 1520, list = w.list.filter(card), froze = (p) => HARD[0] + (HARD[1] - HARD[0]) * Math.hypot(p.x - me.x, p.y - me.y) / R / 1.1, crack = once();
    const pose = (p, t) => { if (!card(p))
        return {}; const T = froze(p), q = both(part(t, 40, 380)) * (1 - out(part(t, CRACK, CRACK + 260), 2)), s = p.x + p.y * 3, z = Math.min(t, T); const try1 = t > T + 90 && t < CRACK ? Math.sin(t / 15) * hump(t, T + 100, T + 420) : 0; return { x: Math.sin(z / 150 + s) * 5 * q + try1 * 1.8, y: 6 * q + Math.cos(z / 190 + s) * 3 * q, r: Math.sin(z / 210 + s) * 4.6 * q + try1 * .8 }; };
    return { ms: END - 60, end: END + 60, begin() { for (const p of list) {
            go(w, p, 40, CRACK + 300, (t) => pose(p, t), 110);
            const T = froze(p);
            S.move(p.el, [{ filter: 'none' }, { filter: 'grayscale(.75) brightness(.86)', offset: .2 }, { filter: 'grayscale(.75) brightness(.86)', offset: .85 }, { filter: 'none' }], { delay: T, duration: CRACK + 120 - T });
        } }, step(t) {
            if (t >= END)
                return;
            const front = out(part(t, 0, 340), 1.3), set = span(t, HARD) * 1.06, fall = part(t, CRACK, CRACK + 340);
            if (fall < 1)
                flood(w, (p) => pose(p, t), (c) => mire(c, w, land, Math.min(t, HARD[1]), front, set, 1 - inn(fall, 1.4)));
            if (set > 0 && set < 1)
                for (let i = times(2 * w.f); i--;) {
                    const a = rnd(0, TAU), r = R * set * 1.1, x = me.x + Math.cos(a) * r, y = me.y + Math.sin(a) * r;
                    F.puff('dust', x, y, Math.cos(a) * 30, Math.sin(a) * 30, 3 * k, rnd(8, 14) * k, rnd(.2, .4), { a: .6, lo: true });
                }
            const c = part(t, CRACK - 260, CRACK);
            if (c > 0 && fall < .6)
                w.gaps(lo, () => { lo.lineCap = lo.lineJoin = 'round'; for (let i = 0; i < 12; i++) {
                    const a = i / 12 * TAU + hash(i), pts = ([[me.x, me.y]]);
                    for (let j = 1; j < 17; j++) {
                        const d = R * j / 16 * c, b = a + (hash(i * 9 + j) - .5) * (.5 / Math.sqrt(j)) + .22 * Math.sin(j * .6 + i);
                        pts.push([me.x + Math.cos(b) * d, me.y + Math.sin(b) * d]);
                    }
                    line(lo, pts, [[4, `rgba(20, 18, 26, ${1 - fall})`], [1.4, `rgba(230, 228, 236, ${.6 * (1 - fall)})`]]);
                } });
            crack(t >= CRACK, () => { shove(S, me, { push: 5, far: 260, list: rest(w) }); for (let i = Math.round(54 * Math.min(1.8, w.f)); i--;) {
                const a = rnd(0, TAU), d = R * Math.sqrt(Math.random()) * .9, x = me.x + Math.cos(a) * d, y = me.y + Math.sin(a) * d;
                if (w.list.some((p) => Math.abs(p.x - x) < p.w * .42 && Math.abs(p.y - y) < p.h * .4))
                    continue;
                F.shard(x, y, Math.cos(a) * rnd(30, 160), rnd(-120, 60), rnd(3, 8) * k, ['#c3c0cc', '#5c5966', '#2a2830'], { vz: rnd(120, 420), life: rnd(.4, .8) });
            } for (const p of list.slice(0, 12))
                dust(w, p.x, p.t + p.h, p.w * .5, 4); });
        } };
});
export const transmuteRock = (w) => { var _a, _b; return (((_a = w.opts) === null || _a === void 0 ? void 0 : _a.way) === 'ceiling' ? ceilingFalls : ((_b = w.opts) === null || _b === void 0 ? void 0 : _b.way) === 'rock' ? toRock : toMud)(w); };
function runner(g, h, step, c) {
    const a = Math.sin(step), W = [[h * .13 + 2.6, '#17141f'], [h * .13, c]];
    const put = (p) => line(g, p, (W));
    put([[0, -h * .42], [a * h * .16 + h * .05, -h * .22], [a * h * .26, 0]]);
    put([[0, -h * .42], [-a * h * .16 + h * .05, -h * .22], [-a * h * .26 - h * .03, -h * .02]]);
    put([[h * .04, -h * .74], [-a * h * .16, -h * .56], [-a * h * .06 + h * .1, -h * .48]]);
    g.beginPath();
    g.moveTo(h * .1, -h * .78);
    g.quadraticCurveTo(-h * .4, -h * .7 + a * 3, -h * .42, -h * .3);
    g.lineTo(h * .06, -h * .4);
    g.closePath();
    ink(g, '#b3423a', 1.3);
    g.beginPath();
    g.arc(h * .09, -h * .88, h * .13, 0, TAU);
    ink(g, '#f2cfa4', 1.3);
}
export const passwall = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, OPEN = [100, 620], RUN = [560, 1080], SHUT = [1200, 1500], SPIT = 1640, END = 2360, big = cards(w).filter((q) => q.el !== me.el && q.y > v.t + 60), p = big.sort((a, b) => Math.abs(Math.hypot(a.x - me.x, a.y - me.y) - 150) + a.h * -.4 - (Math.abs(Math.hypot(b.x - me.x, b.y - me.y) - 150) + b.h * -.4))[0] || me;
    const H = Math.max(p.h * 1.1, 104 * k), W = H * .84, by = Math.max(v.t + H + 6, p.t + p.h - 1), h = H * .42, side = me.x <= p.x ? 1 : -1, fx = p.x - side * Math.min(p.w * .5 + 60 * k, side > 0 ? p.x - v.l - 12 : v.l + v.w - p.x - 12), land = { x: Math.max(v.l + 26, Math.min(v.l + v.w - 26, p.x - side * (W * .5 + 34 * k))), y: Math.min(v.t + v.h - 6, p.t + p.h + 26 * k) }, spit = once(), slam = once();
    return { ms: END - 60, begin() { go(w, p, 80, SPIT + 260, (t) => { const grind = part(t, 90, 160) * (1 - part(t, OPEN[1] - 40, OPEN[1])) + part(t, SHUT[0], SHUT[0] + 40) * (1 - part(t, SHUT[1] - 40, SHUT[1])), chew = part(t, SHUT[1], SHUT[1] + 40) * (1 - part(t, SPIT - 60, SPIT)); return { x: Math.sin(t / 11) * 1.4 * grind + side * 5 * hump(t, SPIT, SPIT + 200), sx: 1 + .035 * chew * Math.sin(t / 22) - .05 * hump(t, SPIT - 70, SPIT + 90), sy: 1 - .035 * chew * Math.sin(t / 22) + .05 * hump(t, SPIT - 70, SPIT + 90) }; }, 90); if (p !== me)
            go(w, me, 0, 240, (t) => ({ sx: 1 - .05 * hump(t, 0, 230), sy: 1 - .05 * hump(t, 0, 230) }), 14); }, step(t) {
            if (t >= END)
                return;
            const d = both(span(t, OPEN)) * (1 - both(span(t, SHUT))), run = span(t, RUN), jump = part(run, .56, 1);
            if (d > .01) {
                F.light(lo, p.x, by - H * .4, W * 1.5, .4 * d, '255, 214, 140');
                at(g, p.x, by, 0, 1, 1, () => tunnel(g, W, H, d, both(part(t, OPEN[0] + 260, OPEN[1])) * (1 - part(t, SHUT[0], SHUT[0] + 160))));
            }
            if (d > .02 && d < .98)
                for (let i = times(1.6); i--;) {
                    const s = Math.random() < .5 ? -1 : 1;
                    F.puff('dust', p.x + s * W * .5, by - rnd(0, H * .9), s * rnd(10, 50), rnd(10, 70), 3 * k, rnd(8, 14) * k, rnd(.25, .5), { a: .7 });
                    if (Math.random() < .4)
                        F.shard(p.x + s * W * .5, by - rnd(H * .3, H), s * rnd(20, 80), rnd(-40, 20), rnd(2, 4) * k, ['#cfc0a0', '#6e6350'], { vz: rnd(60, 200), life: .5 });
                }
            if (run > 0 && run < 1) {
                const x = jump > 0 ? mix(p.x - side * W * .1, p.x, jump) : mix(fx, p.x - side * W * .1, run / .56), y = jump > 0 ? mix(by - 2, by - H * .13, out(jump, 1.4)) : mix(by + 8 * k, by - 2, run / .56), s = jump > 0 ? mix(1, .24, out(jump, 1.3)) : 1;
                at(g, x, y - Math.abs(Math.sin(t / 48)) * 3 * k * s, 0, side * s, s, () => runner(g, h, t / 48, '#3f6a8c'));
                if (jump <= 0 && often(.35))
                    F.puff('dust', x - side * 6, y, -side * 40, -14, 3 * k, 9 * k, .3, { a: .6 });
            }
            slam(t > SHUT[1], () => { dust(w, p.x, by, W * .6, 10); });
            const u = part(t, SPIT, SPIT + 340), hop = part(t, SPIT + 340, SPIT + 500), off = inn(part(t, END - 230, END - 40), 1.6);
            if (u > 0 && off < 1) {
                const x = mix(p.x, land.x, out(u, 1.2)) - side * 9 * k * hop, y = mix(by - H * .4, land.y, inn(u, 1.5)) - Math.sin(u * Math.PI) * 44 * k - Math.sin(hop * Math.PI) * 12 * k + off * 70 * k;
                at(g, x, y - 9 * k, side * (-7 * (1 - u) + (u >= 1 ? .5 * Math.sin(hop * Math.PI) : 0)), side * (1 - off * .6), 1 - off * .6, () => { g.globalAlpha = 1 - off; g.translate(-3 * k, 10 * k); boot(g, 30 * k); });
            }
            spit(t >= SPIT, () => { for (let i = 16; i--;) {
                const b = (side > 0 ? Math.PI : 0) + rnd(-.8, .8);
                F.puff('dust', p.x, by - H * .4, Math.cos(b) * rnd(60, 220), Math.sin(b) * rnd(60, 160), 4 * k, rnd(10, 18) * k, rnd(.25, .5), { a: .8 });
            } });
        } };
});
export const spelljammingHelm = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, SNAP = 460, GROW = [540, 1060], SAIL = 1040, END = 2660, { h, x, y } = seat(w, 128 * k, .95), s = h * .74, snap = once(), list = w.list, stars = Array.from({ length: Math.round(80 * w.f) }, (_, i) => ({ a: hash(i) * TAU, d: hash(i + 200), z: .4 + hash(i + 90), c: ['#ffffff', '#bfe0ff', '#ffe7b0', '#e0c4ff'][i % 4] }));
    const roll = (t) => 2.5 * Math.sin((t - SAIL) / 235) * both(part(t, SAIL, SAIL + 240)) * (1 - both(part(t, END - 480, END - 90)));
    const pose = (p, t) => { const a = roll(t) * Math.PI / 180, q = 1 / Math.max(1, w.f * .8), dx = p.x - v.x, dy = p.y - v.y; return { x: (dx * Math.cos(a * q) - dy * Math.sin(a * q)) - dx, y: (dx * Math.sin(a * q) + dy * Math.cos(a * q)) - dy, r: roll(t) * q }; };
    return { ms: END - 60, begin() { for (const p of list)
            go(w, p, SAIL, END - 70, (t) => pose(p, t), 90); }, step(t) {
            if (t >= END)
                return;
            const u = out(part(t, 60, 300), 1.8), q = both(span(t, GROW)), sky = both(part(t, SAIL - 120, SAIL + 260)) * (1 - both(part(t, END - 460, END - 90))), gone = both(part(t, END - 340, END - 80)), me1 = pose(me, t);
            if (sky > 0)
                flood(w, (p) => pose(p, t), (c) => { c.globalAlpha = sky; c.fillStyle = wash(c, 0, v.t, 0, v.t + v.h, ['#0a0a26', '#1c1450', '#0a1c3c']); c.fillRect(v.l, v.t, v.w, v.h); c.lineCap = 'round'; const R = Math.hypot(v.w, v.h) * .6; for (const z of stars) {
                    const d = ((z.d + (t - SAIL) / 1500 * z.z) % 1) ** 1.6, a = z.a + roll(t) * .017, L = 4 + 38 * d * z.z;
                    c.beginPath();
                    c.moveTo(v.x + Math.cos(a) * R * d, v.y + Math.sin(a) * R * d);
                    c.lineTo(v.x + Math.cos(a) * (R * d + L), v.y + Math.sin(a) * (R * d + L));
                    c.strokeStyle = z.c;
                    c.lineWidth = (.8 + 1.6 * d) * z.z;
                    c.stroke();
                } });
            if (u > 0 && gone < 1) {
                F.light(lo, x, y - s * .5, s * 1.3, .5 * q * (1 - gone), '160, 140, 255');
                g.save();
                g.globalAlpha = 1 - gone;
                g.translate(x + (me1.x || 0), y + (me1.y || 0) - 20 * (1 - u));
                g.rotate((me1.r || 0) * Math.PI / 180);
                const z = mix(.7, 1, u) * (1 - .3 * gone);
                g.scale(z, z);
                helm(g, s, q, t / 420);
                g.restore();
            }
            const rod = out(part(t, 160, 380), 1.5), broke = part(t, SNAP, SNAP + 340);
            if (rod > 0 && broke < 1)
                for (const m of [-1, 1])
                    at(g, x + m * (10 * k * broke), y - s * 1.18 - 30 * k * (1 - rod) + 26 * k * inn(broke, 1.6), m * (.12 * part(t, 380, SNAP) + 1.3 * broke), 1, 1, () => { g.globalAlpha = Math.min(1, rod * 2) * (1 - inn(broke, 2)); const L = 34 * k, b = 5 * k; poly(g, [[0, -b], [m * L * .8, -b], [m * L, 0], [m * L * .8, b], [0, b], [m * 4 * k * (broke > 0 ? 1 : 0), 0]], true); ink(g, wash(g, 0, -b, 0, b, ['#ffffff', '#bfe6ff', '#7a8fe6']), 1.5, '#2b3f7a'); line(g, [[m * 3, -b * .35], [m * L * .78, -b * .35]], [[1.3, '#ffffff']]); });
            snap(t >= SNAP, () => { const Y = y - s * 1.18; press(S, me.el, .5); for (let i = 22; i--;)
                F.shard(x, Y, rnd(-160, 160), rnd(-120, 60), rnd(2, 6) * k, ['#ffffff', '#8fb6ff', '#5a6ad0'], { vz: rnd(120, 340), life: rnd(.4, .8) }); });
            if (t > SNAP && t < GROW[1])
                for (let i = times(1.4); i--;) {
                    const a = rnd(0, TAU);
                    F.dot('s', x + rnd(-30, 30) * k, y - s * rnd(.9, 1.3), rnd(-20, 20), rnd(20, 90), { ramp: [[.5, '#ffffff'], [1, '#a9b8ff']], r: rnd(.8, 1.8), life: rnd(.4, .7), fall: 0, to: { x: x + Math.cos(a) * s * .3, y: y - s * .4 + Math.sin(a) * s * .3, k: 24 } });
                }
        } };
});
export const dispelEvilAndGood = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 1960, RING = 380, BLOW = 1520, RX = Math.min(me.w * .5 + 40 * k, v.w * .4), RY = me.h * .5 + 30 * k, cx = Math.max(v.l + RX + 26 * k, Math.min(v.l + v.w - RX - 26 * k, me.x)), cy = Math.max(v.t + RY + 40 * k, Math.min(v.t + v.h - RY - 26 * k, me.y)), H = 54 * k, blow = once();
    const team = NATURE.slice(0, 5).map((_, i) => { const a = -Math.PI / 2 + (i - 2) * 1.2 + .3, D = Math.hypot(v.w, v.h) * .5, r = oval(RX, RY, a), X = cx + Math.cos(a) * r, Y = cy + Math.sin(a) * r, T = 520 + i * 150, m = i % 2 ? 1 : -1, b = a + m * .85, r2 = oval(RX, RY, b) + 44 * k; return { i, a, T, m, path: road([[cx + Math.cos(a) * D, cy + Math.sin(a) * D], [mix(cx + Math.cos(a) * D, X, .72), mix(cy + Math.sin(a) * D, Y, .72)], [X + Math.cos(a) * 9 * k, Y + Math.sin(a) * 9 * k], [Math.max(v.l + 20 * k, Math.min(v.l + v.w - 20 * k, cx + Math.cos(b) * r2)), Math.max(v.t + 30 * k, Math.min(v.t + v.h - 10, cy + Math.sin(b) * r2))]]), hit: once() }; });
    return { ms, begin() { go(w, me, 60, ms + 240, (t) => ({ y: -4 * both(part(t, 100, 420)) * (1 - both(part(t, ms, ms + 220))), sx: 1 + .05 * hump(t, BLOW - 40, BLOW + 260), sy: 1 + .05 * hump(t, BLOW - 40, BLOW + 260) }), 44); }, step(t, o) {
            const q = both(part(t, 40, RING)), hit = team.reduce((s, n) => s + hump(t, n.T + 240, n.T + 460), 0), burst = out(part(t, BLOW, BLOW + 420), 1.7);
            gloom(w, .2 * part(t, 60, 300) * (1 - part(o, 0, 260)));
            suck(w, lo, cx, cy, o, () => { for (const [s, W, c] of ([[1, 12, `rgba(190, 214, 255, ${.26 + .22 * hit})`], [1, 5.6, '#3a4260'], [1, 3.6, '#c9d3ea'], [1, 1.3, '#ffffff'], [.88, 1.4, 'rgba(214, 228, 255, .8)']])) {
                lo.beginPath();
                lo.ellipse(0, 0, RX * s, RY * s, 0, -2.2, -2.2 + TAU * q);
                lo.lineWidth = W;
                lo.strokeStyle = c;
                lo.lineCap = 'round';
                lo.stroke();
            } for (let i = 0; i < 20; i++) {
                const a = -2.2 + i / 20 * TAU;
                if (i / 20 > q)
                    break;
                const x = Math.cos(a) * RX * .94, y = Math.sin(a) * RY * .94;
                at(lo, x, y, a, 1, 1, () => { lo.strokeStyle = '#eaf1ff'; lo.lineWidth = 1.7; lo.beginPath(); if (i % 2)
                    lo.arc(0, 0, 2.6 * k, 0, TAU);
                else {
                    lo.moveTo(-3 * k, -3 * k);
                    lo.lineTo(3 * k, 0);
                    lo.lineTo(-3 * k, 3 * k);
                } lo.stroke(); });
            } });
            if (q < 1 && q > 0) {
                const a = -2.2 + TAU * q;
                for (let i = times(2); i--;)
                    F.dot('d', cx + Math.cos(a) * RX, cy + Math.sin(a) * RY, rnd(-30, 30), rnd(-40, 40), { c: ['#ffffff', '#aebbd8'], r: rnd(1, 2.2) * k, life: rnd(.25, .5) });
            }
            if (burst > 0 && burst < 1 && o < 200) {
                const r = 1 + burst * 2.2;
                lo.beginPath();
                lo.ellipse(cx, cy, RX * r, RY * r, 0, 0, TAU);
                lo.lineWidth = 22 * k * (1 - burst);
                lo.strokeStyle = `rgba(214, 228, 255, ${.45 * (1 - burst)})`;
                lo.stroke();
                lo.lineWidth = 3;
                lo.strokeStyle = `rgba(255, 255, 255, ${1 - burst})`;
                lo.stroke();
            }
            for (const n of team) {
                const u = part(t, n.T - 160, n.T + 250), z = part(t, n.T + 250, n.T + 700), d = part(t, BLOW + 60, BLOW + 380);
                if (u <= 0 || d >= 1)
                    continue;
                const [x, y] = n.path(z > 0 ? mix(.667, 1, out(z, 1.6)) : inn(u, 1.5) * .667), sway = z > 0 ? 1 : 0, col = NATURE_INK[n.i], dx = Math.cos(n.a) * 40 * d * k;
                g.save();
                g.globalAlpha = .92 * (1 - d) * Math.min(1, u * 4);
                at(g, x + dx, y + H * .4 + Math.sin(t / 130 + n.i) * 3, (z > 0 ? n.m * .55 * Math.sin(z * Math.PI) : -Math.cos(n.a) * .22) + d * n.m * .5, x > cx ? -1 : 1, 1, () => { g.fillStyle = '#14101f'; g.strokeStyle = '#14101f'; g.save(); g.scale(1.07, 1.05); NATURE[n.i](g, H, t); g.restore(); g.fillStyle = g.strokeStyle = col; NATURE[n.i](g, H, t); });
                g.restore();
                if (sway && z < 1 && often(.3))
                    F.spark(x, y, rnd(-40, 40), rnd(-40, 40), 'snd', { life: .3, fall: 0 });
                n.hit(z > 0, () => { const [X, Y] = n.path(.667); for (let i = 12; i--;) {
                    const b = n.a + rnd(-1.3, 1.3);
                    F.spark(X, Y, Math.cos(b) * rnd(60, 240), Math.sin(b) * rnd(60, 240), 'steel', { life: rnd(.2, .45) });
                } });
                if (d > 0)
                    for (let i = times(3); i--;)
                        F.dot('d', x + dx + rnd(-.3, .3) * H, y + rnd(-.6, .4) * H, Math.cos(n.a) * rnd(80, 260), Math.sin(n.a) * rnd(80, 260), { c: [col, '#5a5870'], r: rnd(1, 2.6) * k, life: rnd(.3, .6), fall: 60 });
            }
            blow(t >= BLOW, () => shove(S, { x: cx, y: cy }, { push: 12, far: 190, list: rest(w) }));
        } };
});
