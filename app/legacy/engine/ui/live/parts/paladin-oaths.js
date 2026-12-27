// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/paladin-oaths.js
import { mix, inn, out, both, part, rnd, clamp, press, shove } from '../kit.js';
import { tug } from '../holds/world.js';
import { coat, foe, round, some } from '../holds/first.js';
import { card, carry, other } from '../ways.js';
import { sword } from './cantrips-draw.js';
import { often, timed, times } from './circle1-draw.js';
import { at, drape, ink, poly, TAU } from './bard-draw.js';
import { flame } from './druid-draw.js';
import { axe, shaft, spear } from './ranger-draw.js';
import { hand } from './rogue-draw.js';
import { ribbon } from './sorcerer-draw.js';
import { behind, bournstone, bow, burst, cramp, cresset, css, CUT, dust, escutcheon, free, gash, gauntletFist, hill, hump, laurel, line, merlon, mirror, over, rent, rest, ride, room, sheath, stake, wash, WATCH } from './paladin-draw.js';
const cards = (w) => w.list.filter((p) => p.el !== w.me.el && card(p)).sort((a, b) => Math.hypot(a.x - w.me.x, a.y - w.me.y) - Math.hypot(b.x - w.me.x, b.y - w.me.y));
export const tourney = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 130), HIT = 170, UP = [190, 620], RUN = 700, BUMP = 890, HOME = 1130, OFF = [1240, 1480], h = 38 * k, pad = 15 * k;
    const l = clamp(Math.min(me.l, p.l) - pad, v.l + 4, v.l + v.w), r = clamp(Math.max(me.l + me.w, p.l + p.w) + pad, 0, v.l + v.w - 4), t0 = Math.max(Math.min(me.t, p.t) - pad * .6, v.t + h * .9), b = Math.min(Math.max(me.t + me.h, p.t + p.h) + pad, v.t + v.h - 3), nx = Math.max(3, Math.round((r - l) / (78 * k))), ny = Math.max(2, Math.round((b - t0) / (64 * k)));
    const posts = [];
    const add = (x, y) => posts.push({ x, y, T: 0, c: '#3d66c8', on: false });
    for (let i = 0; i < nx; i++)
        add(mix(l, r, i / nx), t0);
    for (let i = 0; i < ny; i++)
        add(r, mix(t0, b, i / ny));
    for (let i = 0; i < nx; i++)
        add(mix(r, l, i / nx), b);
    for (let i = 0; i < ny; i++)
        add(l, mix(b, t0, i / ny));
    posts.forEach((q, i) => { q.T = UP[0] + 330 * i / posts.length; q.c = i % 2 ? '#3d66c8' : '#c4392f'; });
    const D = [[-1, 0, p.l - l], [1, 0, r - p.l - p.w], [0, 1, b - p.t - p.h]].sort((a, c) => a[2] - c[2])[0], reach = D[2] + 11 * k, hitAt = [p.x + D[0] * (p.w / 2 + D[2]), p.y + D[1] * (p.h / 2 + D[2])];
    let slam = false, bump = false;
    const run = (t) => (t < BUMP ? -14 * k * hump(t, RUN - 140, RUN + 40) * (t < RUN ? 1 : .4) + reach * inn(part(t, RUN - 20, BUMP), 1.8) : mix(reach, 0, over(part(t, BUMP, HOME)))), give = (t) => (t < BUMP - 40 ? 0 : t < BUMP ? out(part(t, BUMP - 40, BUMP)) : Math.cos((t - BUMP) / 26) * Math.exp(-(t - BUMP) / 90)) * 17 * k;
    const rope = (a, c, z, up, t) => line(8, (u) => { const x = mix(a.x, c.x, u), y = mix(a.y, c.y, u) - h * up, d = Math.exp(-((x - hitAt[0]) ** 2 + (y + h * .5 - hitAt[1]) ** 2) / (46 * k) ** 2) * give(t); return ([x + D[0] * d, y + Math.sin(u * Math.PI) * 5 * k + D[1] * d]); }, 0, z);
    return { ms: 1500, begin() { ride(w, me.el, 0, 420, (t) => ({ transform: css(0, -9 * k * hump(t, 0, HIT) + 6 * k * hump(t, HIT, HIT + 130), 0, 1 + .03 * hump(t, HIT, HIT + 200), 1 - .1 * hump(t, HIT, HIT + 160)) }), 24); if (p.el !== me.el)
            ride(w, p.el, RUN - 160, HOME, (t) => ({ transform: css(D[0] * run(t), D[1] * run(t), D[0] * (4 * hump(t, RUN - 60, BUMP) - 5 * hump(t, BUMP, HOME)), 1 - .08 * hump(t, BUMP - 30, BUMP + 90), 1) }), 60); }, step(t) {
            if (!slam && t >= HIT) {
                slam = true;
                shove(S, me, { push: 8, far: 180, list: rest(w) });
                dust(w, me.x, me.t + me.h, me.w, 12);
            }
            const z = posts.map((q, i) => over(part(t, q.T, q.T + 150)) * (1 - inn(part(t, OFF[0] + (i % 5) * 18, OFF[1]), 1.7))), ord = posts.map((_, i) => i).sort((a, c) => posts[a].y - posts[c].y);
            for (const front of [0, 1]) {
                posts.forEach((a, i) => { const j = (i + 1) % posts.length, c = posts[j], q = Math.min(part(t, c.T, c.T + 120), z[i], z[j]); if (q <= .05 || (a.y + c.y > t0 + b ? 1 : 0) !== front)
                    return; for (const [up, col] of ([[.46, '#d9b56a'], [.8, '#f3e3bd']]))
                    coat(g, () => poly(g, rope(a, c, q, up * Math.min(z[i], z[j]), t)), [[3.8 * k, 'rgba(48, 28, 12, .9)'], [2.2 * k, col]]); });
                for (const i of ord)
                    if ((posts[i].y > (t0 + b) / 2 ? 1 : 0) === front && z[i] > .02) {
                        const q = posts[i], d = Math.exp(-((q.x - hitAt[0]) ** 2 + (q.y - hitAt[1]) ** 2) / (46 * k) ** 2) * give(t);
                        at(g, q.x + D[0] * d * .4, q.y, D[0] * d * .02, 1, z[i], () => stake(g, h, q.c, t + i * 60));
                        if (!q.on) {
                            q.on = true;
                            for (let n = 3; n--;)
                                F.puff('dust', q.x, q.y, rnd(-50, 50), rnd(-30, 0), 3 * k, rnd(7, 11) * k, .3, { a: .6 });
                        }
                    }
            }
            if (!bump && t >= BUMP) {
                bump = true;
                tug(S, me.el, 0, -4, 220);
                burst(w, hitAt[0], hitAt[1], 16, 'paper', 190);
            }
        } };
});
export const takeSpear = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 130), side = p.x < v.x ? 1 : -1, HIT = 470, HOME = 1130, L = 118 * k, b = 5.6 * k, a = side > 0 ? Math.PI - .34 : .34, u = [Math.cos(a), Math.sin(a)], X = p.x + u[0] * 14 * k, Y = p.y - u[1] * 12 * k, start = Math.max(v.w, v.h) + L, s = Math.max(74 * k, me.h * 1.25), out0 = me.w * .5 + s * .1;
    let hit = false;
    const bits = [];
    const play = carry(w, HOME, {
        pose: (t) => { const go = out(part(t, 170, HIT - 60), 2.2), back = both(part(t, 760, HOME)), q = go * (1 - back), kick = t > HIT ? Math.exp(-(t - HIT) / 150) * Math.sin(Math.min(1, (t - HIT) / 60) * Math.PI / 2) * (t < 760 ? 1 : 0) : 0; return { x: (X - me.x) * q + u[0] * 20 * k * kick, y: (Y - me.y) * q + u[1] * 16 * k * kick - 34 * k * Math.sin(go * Math.PI) * (1 - back) - 20 * k * Math.sin(back * Math.PI), up: q * .5, r: -side * 7 * kick - 5 * side * Math.sin(go * Math.PI) * (1 - back), sy: 1 - .09 * hump(t, 0, 170) - .06 * kick }; }, shade: 0,
        step(t, q) {
            const on = part(t, 230, 340) * (1 - part(t, 800, 940));
            if (t < HIT) {
                const z = inn(part(t, HIT - 330, HIT), 1.1), tx = X - Math.sign(u[0]) * (out0 + s * .22), ty = Y;
                if (t > HIT - 330) {
                    at(g, mix(tx - u[0] * start, tx, z), mix(ty - u[1] * start, ty, z), a, 1, 1, () => spear(g, L, b));
                    for (const m of [-1, 1])
                        F.dot('s', mix(tx - u[0] * start, tx, z) - u[0] * L, mix(ty - u[1] * start, ty, z) - u[1] * L + m * 4, -u[0] * 60, -u[1] * 60, { ramp: [[1, '#d5dbe6']], r: .9, life: .16, len: .08 });
                }
            }
            if (on > 0) {
                const j = t > HIT ? Math.exp(-(t - HIT) / 90) * Math.sin((t - HIT) / 14) * 4 : 0;
                at(g, me.x + q.x - Math.sign(u[0]) * out0 + j, me.y + q.y, (q.r + j) * Math.PI / 180, mix(.3, 1, on), mix(.6, 1, on), () => { g.globalAlpha = on; escutcheon(g, s); g.globalAlpha = 1; });
            }
            if (!hit && t >= HIT) {
                hit = true;
                const x = X - Math.sign(u[0]) * (out0 + s * .22), y = Y;
                shove(S, { x, y }, { push: 13, far: 200, list: rest(w) });
                burst(w, x, y, 34, 'steel', 380);
                burst(w, x, y, 14, 'gold', 240);
                for (let i = 5; i--;)
                    bits.push({ x: x - u[0] * L * i / 5, y: y - u[1] * L * i / 5, vx: -u[0] * rnd(120, 330) + rnd(-90, 90), vy: rnd(-330, -120), a: a + rnd(-.3, .3), w: rnd(-9, 9), L: L / 5, tip: !i });
            }
            for (const c of bits) {
                const z = (t - HIT) / 1000, al = 1 - part(t, HIT + 330, HIT + 560);
                if (al <= 0)
                    continue;
                g.globalAlpha = al;
                at(g, c.x + c.vx * z, c.y + c.vy * z + 620 * z * z, c.a + c.w * z, 1, 1, () => { if (c.tip)
                    spear(g, c.L * 1.5, b);
                else {
                    g.beginPath();
                    g.moveTo(-c.L / 2, -b * .42);
                    g.lineTo(c.L / 2, -b * .5);
                    g.lineTo(c.L * .38, 0);
                    g.lineTo(c.L / 2 + 3, b * .42);
                    g.lineTo(-c.L / 2, b * .42);
                    g.lineTo(-c.L * .38, 0);
                    g.closePath();
                    ink(g, '#b98a54', 1.3);
                } });
                g.globalAlpha = 1;
            }
        },
        land() { press(S, me.el, .8); shove(S, me, { push: 7, far: 120, list: rest(w) }); dust(w, me.x, me.t + me.h, me.w, 10); },
    });
    const begin = play.begin;
    play.begin = () => { begin === null || begin === void 0 ? void 0 : begin(); if (p.el !== me.el)
        ride(w, p.el, 60, 760, (t) => { const q = hill(t, 60, 260, 520, 760); return { transform: css(Math.sin(t / 13) * 1.3 * q, 3 * q, 0, 1 - .06 * q), filter: `brightness(${(1 - .15 * q).toFixed(2)})` }; }, 34); };
    return play;
});
const ROYAL = { body: '#27489a', dark: 'rgba(14, 24, 66, .6)', light: 'rgba(112, 150, 236, .7)', hem: '#e5b551' };
export const royalDais = timed((w) => {
    const { S, F, hi: g, lo, me: p, view: v, k } = w, UP = [40, 380], ROLL = [330, 640], BOW = 720, OFF = [1240, 1500], lift = 17 * k, W = clamp(Math.min(p.w * .3, 46 * k), 26 * k, 50 * k), need = 96 * k, top = Math.max(v.t + 8, p.t - 26 * k), H = Math.min(need, Math.max(p.h + 26 * k, 74 * k));
    let stood = false, drop = false;
    const side = [-1, 1].map((m) => { const x = p.x + m * (p.w / 2 + W * .62); return { m, x: clamp(x, v.l + W * .55, v.l + v.w - W * .55) }; });
    return { ms: 1520, begin() {
            ride(w, p.el, 0, 1500, (t) => { const q = both(part(t, UP[0], UP[1])) * (1 - both(part(t, OFF[0], OFF[1]))); return { transform: css(Math.sin(t / 16) * .9 * hill(t, UP[0], UP[0] + 40, UP[1] - 60, UP[1]), -lift * q, 0, 1 + .05 * q) }; }, 44);
            for (const q of cards(w).slice(0, 14)) {
                const d = Math.hypot(q.x - p.x, q.y - p.y), T = BOW + d * .3, dir = q.x < p.x ? 1 : -1;
                if (T > 1000)
                    continue;
                ride(w, q.el, T, 1470, (t) => { const z = hill(t, T, T + 160, 1180, 1470); return { transform: `perspective(520px) translateY(${(4 * z).toFixed(1)}px) rotateX(${(-27 * z).toFixed(1)}deg) rotate(${(dir * 1.2 * z).toFixed(2)}deg)`, filter: `brightness(${(1 - .16 * z).toFixed(2)})` }; }, 26);
            }
        }, step(t) {
            const q = both(part(t, UP[0], UP[1])) * (1 - both(part(t, OFF[0], OFF[1]))), y = p.t + p.h;
            if (q > .02) {
                for (const [ex, h0, h1] of [[18, 0, .55], [7, .5, 1]]) {
                    const l = p.l - ex * k, W0 = p.w + ex * 2 * k, y0 = y - lift * q * h1, y1 = y - lift * q * h0 + 5 * k * q;
                    g.save();
                    g.beginPath();
                    g.rect(l - 4, y - lift * q - 2, W0 + 8, lift * q + 9 * k);
                    g.clip();
                    g.beginPath();
                    g.roundRect(l, y0, W0, y1 - y0, 3);
                    ink(g, wash(g, l, 0, l + W0, 0, ['#b9b3a8', '#f7f3ea', '#e2dbcf', '#fbf8f1', '#a9a296']), 1.6);
                    g.fillStyle = '#e5b551';
                    g.fillRect(l + 1, y0, W0 - 2, 2.6 * k);
                    g.strokeStyle = 'rgba(120, 110, 98, .5)';
                    g.lineWidth = 1;
                    for (let i = 1; i < 6; i++) {
                        const x = l + W0 * i / 6;
                        g.beginPath();
                        g.moveTo(x, y0 + 3 * k);
                        g.lineTo(x + (i % 2 ? 5 : -4) * k, y1);
                        g.stroke();
                    }
                    g.restore();
                }
                F.light(lo, p.x, p.y, p.w * .9, .34 * q, '255, 220, 140');
                if (t < UP[1] && often(1))
                    F.puff('dust', p.x + rnd(-.6, .6) * p.w, y + 4, rnd(-60, 60), rnd(-20, 6), 3 * k, rnd(8, 14) * k, .35, { a: .6 });
            }
            const bar = over(part(t, UP[1] - 120, ROLL[0] + 40)) * (1 - inn(part(t, OFF[0] + 80, OFF[1]), 1.7)), len = Math.max(0, over(part(t, ROLL[0], ROLL[1])) * (1 - both(part(t, OFF[0] - 60, OFF[0] + 150))));
            if (bar > .02)
                for (const { m, x } of side) {
                    g.save();
                    const yb = top + (1 - bar) * -30 * k;
                    g.globalAlpha = Math.min(1, bar * 1.4);
                    const h = H * len, sway = Math.sin(t / 210 + m) * 3 * k * len;
                    if (h > 6) {
                        drape(g, [x - W * .46, yb], [x + W * .46, yb], [x + W * .46 + sway, yb + h], [x - W * .46 + sway, yb + h], 2, { t: t / 260 + m, wave: 2.6 * k, hemW: 3.6 * k, ...ROYAL });
                        if (h > W * .8) {
                            const cy = yb + Math.min(h * .5, H * .46), z = W * .3;
                            g.beginPath();
                            g.moveTo(x - z, cy + z * .6);
                            g.lineTo(x - z * 1.1, cy - z * .5);
                            g.lineTo(x - z * .45, cy);
                            g.lineTo(x, cy - z * .85);
                            g.lineTo(x + z * .45, cy);
                            g.lineTo(x + z * 1.1, cy - z * .5);
                            g.lineTo(x + z, cy + z * .6);
                            g.closePath();
                            ink(g, '#ffd98a', 1.2, '#7a4d18');
                        }
                    }
                    if (len < .98) {
                        g.beginPath();
                        g.ellipse(x + sway, yb + h + 4 * k, W * .5, 6 * k * (1.15 - len * .5), 0, 0, TAU);
                        ink(g, '#3d66c8', 1.5);
                    }
                    g.beginPath();
                    g.roundRect(x - W * .6, yb - 3 * k, W * 1.2, 5.4 * k, 3);
                    ink(g, '#e5b551', 1.4);
                    for (const e of [-1, 1]) {
                        g.beginPath();
                        g.arc(x + e * W * .62, yb - .5 * k, 4 * k, 0, TAU);
                        ink(g, '#ffe6a6', 1.3);
                    }
                    g.restore();
                }
            if (!stood && t >= UP[1]) {
                stood = true;
                shove(S, p, { push: 8, far: 150, list: rest(w) });
                dust(w, p.x, y, p.w * 1.2, 12);
            }
            if (!drop && t >= ROLL[0] + 130) {
                drop = true;
                for (const { x } of side)
                    burst(w, x, top + H, 9, 'gold', 130);
            }
        } };
});
export const kneel = timed((w) => {
    const { S, F, hi: g, me: p, k } = w, { m, h } = room(w, p, 112 * k), s = h * .74, root = m < 0 ? p.t : p.t + p.h, UP = [30, 320], CLENCH = [370, 560], SLAM = 730, OFF = [1150, 1400];
    let slam = false;
    return { ms: 1720, begin() {
            ride(w, p.el, 0, 1400, (t) => { const q = hump(t, 0, 260), z = hump(t, SLAM, SLAM + 190), j = hill(t, CLENCH[0], CLENCH[1], SLAM - 30, SLAM); return { transform: css(Math.sin(t / 11) * 1.1 * j, 7 * k * z, 0, 1 + .03 * z, 1 - .05 * q - .11 * z) }; }, 44);
            for (const q of w.list)
                if (q.el !== p.el) {
                    const d = Math.hypot(q.x - p.x, q.y - p.y), T = SLAM + d * .28, end = 1690 - 60 * Math.random();
                    if (T > 1100)
                        continue;
                    ride(w, q.el, T, end, (t) => {
                        const z = out(part(t, T, T + 80), 2) * (1 - both(part(t, 1360, end))), b = hump(t, T + 80, T + 220);
                        return { transform: `perspective(460px) translateY(${((9 - 3 * b) * k * z).toFixed(1)}px) rotateX(${(-40 * z + 5 * b).toFixed(1)}deg) scaleY(${(1 - .08 * z).toFixed(3)})`, filter: `brightness(${(1 - .36 * z).toFixed(2)}) saturate(${(1 - .5 * z).toFixed(2)})` };
                    }, 40);
                }
        }, step(t) {
            const up = out(part(t, UP[0], UP[1]), 1.9) * (1 - inn(part(t, OFF[0], OFF[1]), 1.6));
            if (up <= .01)
                return;
            const c = both(part(t, CLENCH[0], CLENCH[1])), wind = both(part(t, CLENCH[1], SLAM - 60)), fall = inn(part(t, SLAM - 60, SLAM), 2), jar = t > SLAM ? Math.sin((t - SLAM) / 13) * 4 * Math.exp(-(t - SLAM) / 90) : Math.sin(t / 10) * 1.3 * hill(t, CLENCH[0], CLENCH[1], SLAM - 80, SLAM - 60), y0 = (wind * -12 + fall * 30) * k;
            g.save();
            g.beginPath();
            if (m < 0)
                g.rect(-9999, -9999, 19998, 9999 + root + 1);
            else
                g.rect(-9999, root - 1, 19998, 9999);
            g.clip();
            const y = m < 0 ? root - s * .4 + (1 - up) * s * 1.7 + y0 : root + s * mix(-.5, 1.12, up) + y0;
            F.light(g, p.x, y - s * .3, s * 1.4, .34 * c * up, '216, 52, 46');
            at(g, p.x + jar, y, 0, 1, 1, () => gauntletFist(g, s, c));
            g.restore();
            if (c > .2 && c < .98 && often(.8))
                F.spark(p.x + rnd(-.3, .3) * s, y - s * .4, rnd(-140, 140), rnd(-120, 40), 'steel');
            if (!slam && t >= SLAM) {
                slam = true;
                for (const m0 of [-1, 1])
                    for (let i = 12; i--;)
                        F.puff('dust', p.x + m0 * p.w * rnd(.2, .5), p.t + p.h, m0 * rnd(60, 300) * Math.min(1.5, w.f), rnd(-50, 10), 5 * k, rnd(12, 24) * k, rnd(.3, .6), { a: .65 });
                burst(w, p.x, root, 26, 'steel', 330);
            }
        } };
});
export const blackKeep = timed((w) => {
    const { S, F, hi: g, me: p, view: v, k } = w, bw = 20 * k, h = 17 * k, BEAT = [70, 190, 310, 430], HITS = [700, 850, 1000], OFF = [1230, 1480];
    const teeth = [];
    const nx = Math.max(3, Math.round(p.w / (bw * 1.42))), ny = Math.max(1, Math.round(p.h / (bw * 1.6)));
    for (let i = 0; i < nx; i++) {
        const x = p.l + p.w * (i + .5) / nx;
        teeth.push({ x, y: p.t + 1, a: 0, T: BEAT[i % 2], on: false }, { x, y: p.t + p.h - 1, a: Math.PI, T: BEAT[2 + i % 2], on: false });
    }
    for (let i = 0; i < ny; i++)
        for (const m of [-1, 1])
            teeth.push({ x: p.x + m * (p.w / 2 - 1), y: p.t + p.h * (i + .5) / ny, a: m * Math.PI / 2, T: BEAT[1 + (i + (m > 0 ? 1 : 0)) % 3], on: false });
    const far = Math.max(v.w, v.h) + 80 * k, up = p.y > v.t + v.h * .3 ? -1 : 1, IN = [{ a: up < 0 ? .5 : -.5, x: p.l - h * 1.1, y: p.y }, { a: Math.PI - (up < 0 ? .7 : -.7), x: p.l + p.w + h * 1.1, y: p.y }, { a: up < 0 ? Math.PI / 2 + .12 : -Math.PI / 2 - .12, x: p.x + p.w * .1, y: up < 0 ? p.t - h * 1.2 : p.t + p.h + h * 1.2 }], n = { i: 0 };
    let beat = 0;
    const thing = [(_t) => shaft(g, 54 * k, 4.4 * k), (t) => { g.rotate(t / 45); axe(g, 24 * k); }, (t) => { g.rotate(t / 90); g.beginPath(); for (let i = 0; i < 8; i++) {
            const a = i / 8 * TAU, r = 14 * k * (i % 2 ? 1.1 : .86);
            g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        } g.closePath(); ink(g, wash(g, -14 * k, -14 * k, 14 * k, 14 * k, ['#b7b0a3', '#7d766a', '#4c463e']), 1.7); }];
    return { ms: 1500, begin() { ride(w, p.el, 0, 620, (t) => { const z = BEAT.reduce((s, T) => s + hump(t, T, T + 110), 0); return { transform: css(0, 0, 0, 1 - .025 * z) }; }, 40); }, step(t) {
            const heat = hill(t, 460, 640, OFF[0] - 60, OFF[0] + 120), rage = HITS.reduce((z, T) => z + hump(t, T, T + 180), 0);
            F.light(g, p.x, p.y, p.w * .8, .22 * heat + .18 * rage, '255, 70, 40');
            while (beat < 4 && t >= BEAT[beat]) {
                beat++;
                shove(S, p, { push: 4, far: 120, list: rest(w) });
            }
            for (const z of teeth) {
                const q = over(part(t, z.T, z.T + 140)) * (1 - inn(part(t, OFF[0] + z.T * .25, OFF[1]), 1.7));
                if (q <= .02)
                    continue;
                at(g, z.x, z.y, z.a, 1, q, () => merlon(g, bw, h, clamp(heat * (.65 + .2 * Math.sin(t / 140 + z.x)) + rage * .4)));
                if (!z.on) {
                    z.on = true;
                    const c = Math.sin(z.a), d = -Math.cos(z.a);
                    for (let i = 3; i--;)
                        F.spark(z.x, z.y, c * rnd(40, 150) + rnd(-60, 60), d * rnd(40, 150) + rnd(-60, 60), 'steel');
                }
            }
            IN.forEach((o, i) => {
                const T = HITS[i], q = part(t, T - 230, T);
                if (q > 0 && t < T)
                    at(g, mix(o.x - Math.cos(o.a) * far, o.x, q), mix(o.y - Math.sin(o.a) * far, o.y, q), i ? 0 : o.a, 1, 1, () => thing[i](t));
                if (n.i === i && t >= T) {
                    n.i++;
                    const c = -Math.cos(o.a), s = -Math.sin(o.a);
                    burst(w, o.x, o.y, 18, 'steel', 300);
                    for (let j = 13; j--;)
                        F.shard(o.x, o.y, c * rnd(60, 300) + rnd(-140, 140), s * rnd(60, 300) + rnd(-170, 60), rnd(3, 7) * k, [['#efe2c0', '#ffd98a', '#5a4020'], ['#9aa6b8', '#7a5330', '#2a2e38'], ['#b7b0a3', '#7d766a', '#3b362f']][i], { life: rnd(.4, .75) });
                    shove(S, { x: o.x, y: o.y }, { push: 6, far: 90, list: rest(w) });
                }
            });
        } };
});
export const swordRests = timed((w) => {
    const { S, F, hi: g, me: p, k } = w, L = Math.min(p.w * .78, 128 * k), b = 6.4 * k, dir = -free(w), X = p.x - dir * L * .5, Y = p.y, IN = [40, 200], SLIDE = [330, 700], WRAP = [700, 960], TIE = [930, 1120], OFF = [1300, 1500], near = some(w, 6).filter((q) => q.el !== p.el);
    let click = false, calm = false;
    return { ms: 1520, begin() {
            ride(w, p.el, 0, 1500, (t) => { const c = hump(t, SLIDE[1] - 20, SLIDE[1] + 200), z = hump(t, 1120, 1500); return { transform: css(0, 3 * c, 0, 1 + .025 * z - .03 * c), filter: `brightness(${(1 - .28 * hill(t, 40, 200, OFF[0], OFF[1])).toFixed(2)})` }; }, 40);
            for (const q of near) {
                const s = rnd(0, 6);
                ride(w, q.el, 0, 1330, (t) => { const bristle = hill(t, 20, 160, SLIDE[0] + 60, SLIDE[1]), sigh = hump(t, 740, 1320); return { transform: css(Math.sin(t / 11 + s) * 1.7 * bristle, -3 * bristle + 4 * sigh, Math.sin(t / 23 + s) * .9 * bristle, 1 + .035 * bristle + .012 * sigh, 1 + .05 * bristle - .05 * sigh), filter: `brightness(${(1 - .06 * bristle + .1 * sigh).toFixed(2)}) saturate(${(1 + .5 * bristle).toFixed(2)}) sepia(${(.35 * bristle).toFixed(2)}) hue-rotate(${(-28 * bristle).toFixed(0)}deg)` }; }, 50);
            }
        }, step(t) {
            const a = out(part(t, IN[0], IN[1])) * (1 - part(t, OFF[0], OFF[1])), q = both(part(t, SLIDE[0], SLIDE[1])), gone = part(t, OFF[0], OFF[1]);
            if (a <= 0)
                return;
            const up = (1 - out(part(t, IN[0], IN[1]))) * 16 * k - gone * 10 * k, c = hump(t, SLIDE[1], SLIDE[1] + 120) * 4 * k;
            F.light(g, p.x, Y, L * .8, .4 * a, '176, 214, 246');
            g.globalAlpha = a;
            const hx = X - dir * mix(L * .62, 0, q) + dir * c;
            at(g, hx, Y - up, 0, dir, 1, () => { sword(g, L * .9, b); });
            at(g, X + dir * c, Y - up, 0, dir, 1, () => sheath(g, L * .98, b));
            const wr = part(t, WRAP[0], WRAP[1]), T0 = X + dir * c;
            if (wr > 0) {
                for (let i = 0; i < 4; i++) {
                    const u = clamp(wr * 4 - i);
                    if (u <= 0)
                        continue;
                    const x = T0 - dir * (2 + i * 4.6) * k;
                    g.beginPath();
                    g.moveTo(x + 3 * k, Y - up - b * 2.1);
                    g.lineTo(mix(x + 3 * k, x - 3 * k, u), Y - up + mix(-b * 2.1, b * 2.1, u));
                    g.lineCap = 'round';
                    g.strokeStyle = '#4b6580';
                    g.lineWidth = 6.4 * k;
                    g.stroke();
                    g.strokeStyle = '#f7fbff';
                    g.lineWidth = 4.4 * k;
                    g.stroke();
                }
                if (wr < 1 || t < TIE[1]) {
                    const e = 1 - part(t, TIE[0], TIE[1]), pts = line(18, (u) => ([T0 - dir * 10 * k - dir * u * 86 * k * e, Y - up - b * 2 - Math.sin(u * 2.4) * 34 * k * e + Math.sin(u * 8 - t / 60) * 9 * k * u * e]));
                    if (e > .03) {
                        ribbon(g, pts, (u) => 4.4 * k * (1 - u * .5));
                        ink(g, '#f7fbff', 1.4, '#4b6580');
                    }
                }
            }
            const tie = over(part(t, TIE[0], TIE[1]));
            if (tie > .02)
                at(g, T0 - dir * 9 * k, Y - up, 0, 1, 1, () => bow(g, 15 * k, tie, t));
            g.globalAlpha = 1;
            if (q > 0 && q < 1 && often(.7))
                F.spark(X, Y - up, -dir * rnd(10, 70), rnd(-50, 50), 'ice');
            if (!click && t >= SLIDE[1]) {
                click = true;
                burst(w, X, Y - up, 12, 'steel', 150);
                shove(S, p, { push: 3, far: 130, list: rest(w) });
            }
            if (!calm && t >= 820) {
                calm = true;
                for (const z of near)
                    for (let i = 5; i--;)
                        F.puff('moon', z.x + rnd(-.4, .4) * z.w, z.t, rnd(-14, 14), rnd(-44, -14), 4 * k, rnd(10, 17) * k, rnd(.4, .7), { a: .38 });
            }
        } };
});
export const returnCut = timed((w) => {
    const { S, F, hi: g, me, k } = w, l = some(w, 8).filter((q) => q.el !== me.el && card(q)), foe1 = l[0] || foe(w, 150), hurt = l.filter((q) => q.el !== foe1.el).sort((a, b) => Math.hypot(a.x - foe1.x, a.y - foe1.y) - Math.hypot(b.x - foe1.x, b.y - foe1.y))[0] || me, CUT1 = 250, RISE = [330, 560], CATCH = 720, BACK = 940, OFF = [1240, 1420], r = 25 * k;
    const { m } = room(w, me, 74 * k), my = m < 0 ? me.t - r * 1.35 : me.t + me.h * .5, mx = me.x, a1 = Math.atan2(hurt.y - foe1.y, hurt.x - foe1.x);
    let n = 0;
    const slash = (x, y, a, z, c) => at(g, x, y, a, z, z, () => { g.beginPath(); g.moveTo(-10 * k, -24 * k); g.quadraticCurveTo(17 * k, 0, -10 * k, 24 * k); g.quadraticCurveTo(6 * k, 0, -10 * k, -24 * k); g.closePath(); ink(g, c[1], 1.5, c[0]); g.beginPath(); g.moveTo(-7 * k, -16 * k); g.quadraticCurveTo(12 * k, 0, -7 * k, 16 * k); g.quadraticCurveTo(7 * k, 0, -7 * k, -16 * k); g.fillStyle = c[2]; g.fill(); }), RED = ['#5a0f14', '#e0463c', '#ffd0c0'], SUN = ['#8a5a14', '#ffcf5c', '#ffffff'];
    return { ms: 1440, begin() {
            ride(w, foe1.el, 0, 1400, (t) => { const s = hump(t, 60, 300), b = t > BACK ? Math.exp(-(t - BACK) / 160) * Math.sin(Math.min(1, (t - BACK) / 50) * Math.PI / 2) : 0; return { transform: css(Math.cos(a1) * 14 * k * s - Math.cos(a1) * 15 * k * b, Math.sin(a1) * 12 * k * s - Math.sin(a1) * 12 * k * b, 4 * s - 7 * b, 1 - .06 * b), filter: `brightness(${(1 + .45 * b).toFixed(2)})` }; }, 60);
            if (hurt.el !== me.el)
                ride(w, hurt.el, CUT1, 900, (t) => { const b = Math.exp(-(t - CUT1) / 150) * Math.sin(Math.min(1, (t - CUT1) / 50) * Math.PI / 2); return { transform: css(Math.cos(a1) * 13 * k * b, Math.sin(a1) * 11 * k * b, -5 * b), filter: `brightness(${(1 - .25 * hill(t, CUT1, CUT1 + 80, 640, 880)).toFixed(2)})` }; }, 34);
            ride(w, me.el, 300, 1100, (t) => { const u = hump(t, 300, 480), c = hump(t, CATCH - 10, CATCH + 170); return { transform: css(0, -m * 4 * u - m * 6 * c, 0, 1, 1 - .05 * u - .05 * c) }; }, 34);
        }, step(t) {
            if (t > 130 && t < CUT1) {
                const q = inn(part(t, 130, CUT1), 1.2);
                slash(mix(foe1.x, hurt.x, q), mix(foe1.y, hurt.y, q), a1, mix(.5, 1, q), RED);
            }
            const wound = part(t, CUT1, CUT1 + 60) * (1 - part(t, 560, CATCH));
            if (wound > 0)
                gash(g, hurt, wound * .8, ['#5a0f14', '#c3352f', '#ff8a78'], CUT);
            if (t > CUT1 + 150 && t < CATCH) {
                const q = both(part(t, CUT1 + 210, CATCH)), a = Math.atan2(my - hurt.y, mx - hurt.x);
                if (q > 0)
                    slash(mix(hurt.x, mx, q), mix(hurt.y, my, q) - Math.sin(q * Math.PI) * 18 * k, a, .95, RED);
            }
            if (t >= CATCH && t < BACK) {
                const q = inn(part(t, CATCH + 50, BACK), 1.3), a = Math.atan2(foe1.y - my, foe1.x - mx);
                if (q > 0) {
                    const x = mix(mx, foe1.x, q), y = mix(my, foe1.y, q);
                    slash(x, y, a, 1.35, SUN);
                    F.light(g, x, y, 54 * k, .6, '255, 220, 130');
                    for (let i = times(2); i--;)
                        F.spark(x, y, rnd(-60, 60), rnd(-60, 60), 'rad');
                }
            }
            const up = over(part(t, RISE[0], RISE[1])) * (1 - inn(part(t, OFF[0], OFF[1]), 1.6)), face = both(part(t, RISE[0] + 60, RISE[1] + 60)), kick = hump(t, CATCH, CATCH + 140);
            if (up > .02) {
                const lit = hill(t, CATCH - 20, CATCH + 30, BACK, BACK + 260);
                F.light(g, mx, my, r * 2.4, .35 * up + .3 * lit, '190, 224, 250');
                g.save();
                if (m < 0) {
                    g.beginPath();
                    g.rect(-9999, -9999, 19998, 9999 + me.t + 1);
                    g.clip();
                }
                at(g, mx, my + (1 - up) * r * 3.2 * (m < 0 ? 1 : .3) + 5 * k * kick, .06 * Math.sin(t / 130) + .1 * kick, m < 0 ? 1 : up, m < 0 ? 1 : up, () => mirror(g, r, face, lit));
                g.restore();
            }
            const ev = [[CUT1, hurt.x, hurt.y, 'blood', 230, hurt], [CATCH, mx, my, 'ice', 220, me], [BACK, foe1.x, foe1.y, 'rad', 330, foe1]];
            while (n < 3 && t >= (ev[n][0])) {
                const [, x, y, c, s, q] = (ev[n]);
                burst(w, x, y, 14 + n * 6, c, s);
                shove(S, { x, y }, { push: 5 + n * 2, far: 110, list: rest(w, foe1, hurt, q) });
                n++;
            }
            const mark = part(t, BACK, BACK + 60) * (1 - part(t, BACK + 160, BACK + 400));
            if (mark > 0)
                gash(g, foe1, mark * .9, ['#8a5a14', '#ffcf5c', '#ffffff'], CUT);
        } };
});
const CRACK = ([[[-.4, -.36], [-.24, -.08], [-.1, -.2], [.05, .08], [.2, -.04], [.38, .36]], [[-.1, -.2], [-.02, -.42]], [[.05, .08], [-.06, .4]]]);
export const takeWound = timed((w) => {
    const { S, F, hi: g, lo, me, k } = w, p = foe(w, 140), OPEN = [60, 220], CRAWL = [420, 900], IN = 900, HEAL = [1060, 1330], a = Math.atan2(me.y - p.y, me.x - p.x);
    let took = false, shut = false;
    const draw = (q, al, shutQ, c) => { for (const [j, br] of CRACK.entries()) {
        const pts = br.map(([x, y]) => { const lead = clamp(q * 1.7 - (.5 - x * Math.sign(Math.cos(a) || 1)) * .7), z = both(lead); return ([mix(p.x + x * p.w, me.x + x * me.w, z) + Math.sin(z * Math.PI) * Math.sin(x * 19 + q * 12) * 9 * k, mix(p.y + y * p.h, me.y + y * me.h, z) + Math.sin(z * Math.PI) * Math.cos(x * 23 + q * 10) * 9 * k]); });
        const th = (j ? 2.6 : 4.6) * k * al * (1 - shutQ);
        if (th < .2)
            continue;
        ribbon(g, pts.length > 2 ? pts : [pts[0], [(pts[0][0] + pts[1][0]) / 2 + 2 * k, (pts[0][1] + pts[1][1]) / 2], pts[1]], (u) => th * (.35 + .65 * Math.sin((u * .8 + .15) * Math.PI)));
        g.shadowBlur = 0;
        ink(g, c[1], 1.6, c[0]);
    } };
    return { ms: 1360, begin() {
            if (p.el !== me.el)
                ride(w, p.el, 0, 940, (t) => { const h = hump(t, 0, 260), ache = hill(t, 60, 200, CRAWL[0], CRAWL[0] + 200), free1 = hump(t, 620, 930); return { transform: css(Math.sin(t / 14) * 1.6 * ache, 5 * h - 6 * free1, 2 * h, 1 + .04 * free1, 1 - .06 * ache + .06 * free1), filter: `brightness(${(1 - .28 * ache + .3 * free1).toFixed(2)})` }; }, 44);
            ride(w, me.el, 300, 1350, (t) => { const lean = hill(t, 300, 480, IN - 60, IN), hit = t > IN ? Math.exp(-(t - IN) / 130) * Math.sin(Math.min(1, (t - IN) / 50) * Math.PI / 2) : 0, grit = hill(t, IN + 60, IN + 140, HEAL[0] + 60, HEAL[1]), z = hump(t, HEAL[1] - 160, 1350); return { transform: css(-Math.cos(a) * 8 * k * lean + Math.cos(a) * 11 * k * hit + Math.sin(t / 12) * 1.7 * grit, -Math.sin(a) * 7 * k * lean + Math.sin(a) * 9 * k * hit, 4 * hit, 1 - .05 * grit + .04 * z, 1 - .08 * grit + .05 * z), filter: `brightness(${(1 - .25 * grit + .25 * z).toFixed(2)})` }; }, 60);
        }, step(t) {
            const al = over(part(t, OPEN[0], OPEN[1])), q = part(t, CRAWL[0], CRAWL[1]), heal = both(part(t, HEAL[0], HEAL[1])), gold = part(t, IN, HEAL[0] + 60);
            if (t < 60)
                return;
            w.gaps(lo, () => { const x = hill(t, 240, 440, 860, 1060); if (x > 0) {
                ribbon(lo, line(14, (u) => ([mix(p.x, me.x, u), mix(p.y, me.y, u) + Math.sin(u * 5 + t / 200) * 6 * k])), (u) => (20 + 10 * Math.sin(u * Math.PI)) * k * x);
                lo.fillStyle = `rgba(255, 214, 140, ${.3 * x})`;
                lo.fill();
            } });
            if (heal < 1)
                draw(q, al, heal, gold > .5 ? ['#8a5a14', '#ffd98a'] : ['#4a0d12', '#f0574a']);
            if (q > .08 && q < 1) {
                const z = both(clamp(q * 1.35)), x = mix(p.x, me.x, z), y = mix(p.y, me.y, z);
                F.light(g, x, y, 40 * k, .35, '255, 110, 80');
                if (often(1))
                    F.shard(x + rnd(-14, 14), y + rnd(-14, 14), rnd(-60, 60), rnd(-80, 10), rnd(2, 4) * k, ['#f0574a', '#8b8f9c', '#2a2430'], { life: rnd(.25, .5) });
            }
            if (!took && t >= IN) {
                took = true;
                burst(w, me.x, me.y, 20, 'blood', 240);
                shove(S, me, { push: 7, far: 120, list: rest(w) });
            }
            if (!shut && t >= HEAL[1] - 50) {
                shut = true;
                burst(w, me.x, me.y, 18, 'rad', 200);
            }
        } };
});
export const goldSplash = timed((w) => {
    const { S, F, hi: g, me, k } = w, HIT = 210, near = some(w, 4).filter((q) => q.el !== me.el).slice(0, 4), RUNS = 400, OFF = [1180, 1460], goals = [me, ...near].map((p, i) => { const dx = p.x - me.x; return { p, i, T: HIT + 330 + i * 45, x: p.x + (i ? 0 : me.w * .2), y: p.t + 3, arc: (i ? 60 + Math.abs(dx) * .22 : 84) * k, on: false, off: false }; });
    let slam = false;
    const drop = (x, y, a, s) => at(g, x, y, a, 1, 1, () => { g.beginPath(); g.moveTo(s * 1.1, 0); g.bezierCurveTo(s * .9, s * .95, -s * .5, s * .7, -s * 2.4, 0); g.bezierCurveTo(-s * .5, -s * .7, s * .9, -s * .95, s * 1.1, 0); g.closePath(); ink(g, wash(g, -s * 2, 0, s, 0, ['#e08a2c', '#ffcf5c', '#fff6d0']), 1.5, '#7a4d18'); });
    return { ms: 1500, begin() { ride(w, me.el, 0, 420, (t) => ({ transform: css(0, -20 * k * Math.sin(part(t, 0, HIT) ** .7 * Math.PI) * (t < HIT ? 1 : 0) + 7 * k * hump(t, HIT, HIT + 150), 0, 1 + .03 * hump(t, HIT, HIT + 170), 1 - .12 * hump(t, HIT, HIT + 170)) }), 30); }, step(t) {
            if (!slam && t >= HIT) {
                slam = true;
                shove(S, me, { push: 10, far: 180, list: rest(w) });
                for (let i = 34; i--;) {
                    const a = rnd(-Math.PI, 0);
                    F.dot('d', me.x + rnd(-.4, .4) * me.w, me.t + me.h * .8, Math.cos(a) * rnd(60, 330), Math.sin(a) * rnd(90, 400), { r: rnd(1.4, 3.4) * k, c: ['#fff0b8', '#e8a63a'], life: rnd(.4, .8), fall: 620 });
                }
            }
            const splash = hump(t, HIT, HIT + 260);
            if (splash > .02)
                for (const m of [-1, 1]) {
                    const N = 7;
                    behind(g, me, 0, () => { g.beginPath(); g.moveTo(me.x, me.t + me.h); for (let i = 0; i <= N; i++) {
                        const u = i / N, x = me.x + m * me.w * (.5 + .1 * u) * (.4 + .6 * u), y = me.t + me.h - (i % 2 ? 26 : 8) * k * splash * (.4 + u);
                        g.lineTo(x, y);
                    } g.lineTo(me.x + m * me.w * .56, me.t + me.h + 4); g.closePath(); ink(g, wash(g, 0, me.t + me.h - 30 * k, 0, me.t + me.h, ['#fff0b8', '#ffc65c', '#c97a22']), 1.5, '#7a4d18'); });
                }
            for (const z of goals) {
                const q = part(t, HIT + 10, z.T), p = z.p;
                if (q > 0 && q < 1) {
                    const f = (u) => [mix(me.x, z.x, u), mix(me.t + me.h * .5, z.y, u) - Math.sin(u * Math.PI) * z.arc], [x, y] = f(q), [x2, y2] = f(Math.min(1, q + .03));
                    drop(x, y, Math.atan2(y2 - y, x2 - x), 7.5 * k);
                    F.light(g, x, y, 26 * k, .4, '255, 200, 90');
                }
                if (!z.on && t >= z.T) {
                    z.on = true;
                    burst(w, z.x, z.y, 14, 'gold', 170);
                    if (z.i)
                        tug(S, p.el, 0, 6, 260);
                }
                const run = both(part(t, z.T, z.T + RUNS)), peel = part(t, OFF[0] + z.i * 30, OFF[1]);
                if (run <= 0 || peel >= 1)
                    continue;
                const s = (z.x - p.l) / (2 * (p.w + p.h));
                g.save();
                g.globalAlpha = 1 - peel;
                for (const m of [-1, 1])
                    coat(g, () => poly(g, line(26, (u) => { const [x, y] = round(p, (s + m * u * .5 + 2) % 1, 1); return [x, y]; }, 0, run)), [[5.6 * k, '#7a4d18'], [4 * k, '#f1b944'], [1.3 * k, '#fff4c8']]);
                g.restore();
                for (let i = 0; i < 4; i++) {
                    const u = (i + .6) / 5, L = 9 * k * hill(t, z.T + 90 + i * 40, z.T + 260 + i * 40, OFF[0], OFF[1]);
                    if (L > .5) {
                        const x = p.l + p.w * u;
                        g.beginPath();
                        g.moveTo(x - 3.4 * k, p.t + 1);
                        g.quadraticCurveTo(x - 2 * k, p.t + L, x, p.t + L + 3 * k);
                        g.quadraticCurveTo(x + 2 * k, p.t + L, x + 3.4 * k, p.t + 1);
                        g.closePath();
                        ink(g, '#f1b944', 1.1, '#7a4d18');
                    }
                }
                if (peel > 0 && often(.8)) {
                    const [x, y] = round(p, Math.random(), 1);
                    F.shard(x, y, rnd(-30, 30), rnd(-20, 50), rnd(2.4, 4.6) * k, ['#ffd98a', '#f1b944', '#b97f2c'], { vz: 40, life: rnd(.35, .6), fall: 160 });
                }
                if (!z.off && t >= z.T + RUNS) {
                    z.off = true;
                    press(S, p.el, -.35);
                }
            }
        } };
});
export const liftOther = timed((w) => {
    const { S, F, me, view: v, k } = w, p = other(w, 90 * k), alone = p.el === me.el, HOP = [330, 520], LIFT = [560, 740], SPIN = [760, 1180], DOWN = [1220, 1390], HOME = [1400, 1560], up = p.t - v.t > me.h + 60 * k ? 1 : .55, H = (me.h * .5 + p.h * .5 + 14 * k) * up;
    let clap = false, tug1 = false, set = false;
    const X = p.x - me.x, Y = p.y - me.y, dy = 16 * k;
    const meAt = (t) => { const q = both(part(t, HOP[0], HOP[1])) * (1 - both(part(t, HOME[0], HOME[1]))), hop = Math.sin(part(t, HOP[0], HOP[1]) * Math.PI) + Math.sin(part(t, HOME[0], HOME[1]) * Math.PI); return [X * q, (Y + dy) * q - 22 * k * hop]; };
    return { ms: 1580, begin() {
            if (alone) {
                press(S, me.el, 1);
                return;
            }
            me.el.closest('.ft-card') && S.move(me.el, [{ zIndex: 3 }, { zIndex: 3 }], { duration: 1570 });
            S.move(p.el, [{ zIndex: 4 }, { zIndex: 4 }], { duration: 1570 });
            ride(w, me.el, 0, 1570, (t) => { const [x, y] = meAt(t), c = hump(t, 60, 260), dip = hump(t, HOP[1], LIFT[0] + 60), push = both(part(t, LIFT[0], LIFT[1])) * (1 - both(part(t, DOWN[0], DOWN[1]))), eff = Math.sin(t / 12) * 1.1 * push; return { transform: css(x + eff, y + 5 * k * dip, 0, 1 + .05 * dip - .04 * push - .06 * c, 1 - .12 * dip + .07 * push - .04 * c) }; }, 80);
            ride(w, p.el, 300, 1570, (t) => { const q = over(part(t, LIFT[0], LIFT[1])) * (1 - both(part(t, DOWN[0], DOWN[1]))), s = both(part(t, SPIN[0], SPIN[1])), n = hump(t, HOP[1] - 30, LIFT[0] + 30), z = hump(t, DOWN[1], DOWN[1] + 150); return { transform: `perspective(700px) ${css(0, dy * .2 * n - H * q, Math.sin(t / 40) * 1.4 * q, 1 + .05 * q, 1 - .06 * z + .05 * q)} rotateY(${(360 * s).toFixed(1)}deg)` }; }, 90);
        }, step(t) {
            if (!clap && t >= 150) {
                clap = true;
                for (let i = 26; i--;) {
                    const m = i % 2 ? 1 : -1;
                    F.puff('dust', me.x + m * me.w * .3 * Math.random(), me.y + rnd(-6, 6), m * rnd(30, 190), rnd(-120, 30), 4 * k, rnd(12, 22) * k, rnd(.35, .7), { a: .7 });
                }
                burst(w, me.x, me.y, 16, 'paper', 210);
            }
            if (alone)
                return;
            const [x, y] = meAt(t);
            if (!tug1 && t >= LIFT[0]) {
                tug1 = true;
                dust(w, me.x + x, me.t + me.h + y, me.w, 12);
                shove(S, { x: p.x, y: p.y }, { push: 7, far: 150, list: rest(w, p) });
            }
            if (t > SPIN[0] && t < SPIN[1])
                for (let i = times(1.6); i--;) {
                    const m = Math.random() < .5 ? -1 : 1;
                    F.puff('dust', p.x + m * p.w * .46, p.y - H + rnd(-.4, .4) * p.h, m * rnd(40, 120), rnd(-20, 30), 2.4 * k, rnd(6, 11) * k, rnd(.2, .4), { a: .5 });
                }
            if (!set && t >= DOWN[1]) {
                set = true;
                dust(w, p.x, p.t + p.h, p.w, 10);
                shove(S, p, { push: 5, far: 100, list: rest(w, p) });
            }
        } };
});
export const laurels = timed((w) => {
    const { S, F, hi: g, me: p, view: v, k } = w, GROW = [40, 620], OFF = [1300, 1580], WAVE = 660, dir = free(w), off = 7 * k;
    let shut = false;
    const mid = (() => { let best = 0, d = 1e9; for (let i = 0; i < 200; i++) {
        const [x, y] = round(p, i / 200, 0), e = Math.hypot(x - p.x, y - (p.t + p.h));
        if (e < d) {
            d = e;
            best = i / 200;
        }
    } return best; })(), road = (m) => (q) => { const [x, y] = round(p, (mid + m * q * .485 + 1) % 1, 0), a = Math.atan2(y - p.y, x - p.x); return ([x + Math.cos(a) * off, y + Math.sin(a) * off]); };
    return { ms: 1600, begin() {
            ride(w, p.el, 0, 1580, (t) => { const q = hill(t, 80, GROW[1], OFF[0], OFF[1]), z = hump(t, GROW[1] - 20, GROW[1] + 220); return { transform: css(0, 0, 0, 1 + .04 * q + .05 * z), filter: `brightness(${(1 + .12 * q + .2 * z).toFixed(2)})` }; }, 40);
            for (const q of w.list)
                if (q.el !== p.el) {
                    const u = dir > 0 ? (q.x - v.l) / v.w : 1 - (q.x - v.l) / v.w, T = WAVE + u * 360;
                    ride(w, q.el, T, T + 260, (t) => { const z = hump(t, T, T + 260); return { transform: css(0, -14 * k * z, 0, 1, 1 + .06 * z), filter: `brightness(${(1 + .18 * z).toFixed(2)})` }; }, 16);
                }
        }, step(t) {
            const grow = both(part(t, GROW[0], GROW[1])) * (1 - inn(part(t, OFF[0], OFF[1]), 1.5));
            F.light(g, p.x, p.y, p.w * .75, .3 * hill(t, 300, 640, OFF[0], OFF[1]), '255, 214, 120');
            const n = Math.round(clamp((p.w + p.h) / (19 * k), 8, 20));
            for (const m of [-1, 1])
                laurel(g, road(m), grow, 13.5 * k, n, t);
            if (!shut && t >= GROW[1]) {
                shut = true;
                const [x, y] = road(1)(1);
                burst(w, x, y, 24, 'gold', 260);
                shove(S, p, { push: 6, far: 110, list: rest(w) });
            }
            if (t > WAVE && t < OFF[0])
                for (let i = times(.7 * Math.min(2.4, w.f)); i--;)
                    F.shard(rnd(v.l, v.l + v.w), v.t - 6, rnd(-50, 50), rnd(110, 230), rnd(3, 5.4) * k, ['#ffd98a', '#e2a842', ''], { vz: rnd(20, 90), life: rnd(.8, 1.3), fall: 20, spin: rnd(-7, 7) });
        } };
});
export const beacons = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, near = cards(w), chain = [me];
    while (chain.length < 5 && near.length) {
        const a = chain[chain.length - 1];
        near.sort((x, y) => Math.abs(Math.hypot(x.x - a.x, x.y - a.y) - 96 * k) - Math.abs(Math.hypot(y.x - a.x, y.y - a.y) - 96 * k));
        chain.push((near.shift()));
    }
    const s = 30 * k, fires = chain.map((p, i) => { const up = p.t - v.t > s * 2; return { p, T: 150 + i * 165, x: p.x + (p.w * .5 - s * .5) * (i % 2 ? -1 : 1) * .75, y: up ? p.t + 3 * k : p.t + p.h * .86, on: false }; }), BURN = [900, 1160], OFF = [1300, 1520], last = fires[fires.length - 1], dir = last.x < v.x ? -1 : 1, edge = v.l + (dir > 0 ? v.w + 30 : -30);
    let burnt = false;
    return { ms: 1540, begin() { press(S, me.el, .6); }, step(t) {
            fires.forEach((f, i) => {
                const q = over(part(t, f.T - 90, f.T + 60)) * (1 - inn(part(t, OFF[0] + i * 25, OFF[1]), 1.6)), fire = over(part(t, f.T, f.T + 170)) * (1 - inn(part(t, OFF[0] - 60 + i * 25, OFF[1] - 40), 1.3));
                if (q <= .02)
                    return;
                F.light(g, f.x, f.y - s, s * 3.2 * fire, .5 * fire, '95, 160, 255');
                at(g, f.x, f.y, 0, q, q, () => { flameUp(g, s, fire, t + i * 90); cresset(g, s); });
                if (!f.on && t >= f.T) {
                    f.on = true;
                    tug(S, f.p.el, 0, 4, 240);
                    burst(w, f.x, f.y - s, 16, 'ice', 200);
                }
                if (fire > .5 && often(.35))
                    F.spark(f.x + rnd(-6, 6), f.y - s, rnd(-16, 16), rnd(-110, -50), 'ice', { fall: -30, life: rnd(.3, .6) });
                const z = fires[i + 1], j = z ? part(t, f.T + 40, z.T) : 0;
                if (z && j > 0 && j < 1) {
                    const x = mix(f.x, z.x, j), y = mix(f.y, z.y, j) - s - Math.sin(j * Math.PI) * 26 * k;
                    g.beginPath();
                    g.arc(x, y, 3.6 * k, 0, TAU);
                    ink(g, '#ffffff', 1.4, '#2a4fb8');
                    F.light(g, x, y, 22 * k, .6, '150, 200, 255');
                    F.dot('s', x, y, 0, 0, { ramp: [[.4, '#cfe6ff'], [1, '#5fa0ff']], r: 1.8 * k, life: .22 });
                }
            });
            const go = both(part(t, 430, BURN[0])), burn = both(part(t, BURN[0], BURN[1]));
            if (go > 0 && burn < 1) {
                const ex = last.x + dir * 34 * k, ey = last.y - s * .7, f = (u) => ([mix(edge, ex, u), ey + Math.sin(u * 8 + t / 130) * 15 * k * (1 - u * .75) + (1 - u) * 26 * k]), head = go * (1 - burn), pts = line(26, f, 0, head);
                ribbon(g, pts, (u) => (9 - 6.6 * u) * k);
                ink(g, wash(g, edge, 0, ex, 0, ['#3a2160', '#8a55c8', '#c79cff']), 1.5, '#1f1238');
                const [x, y] = f(head);
                if (burn <= 0) {
                    for (const m of [-1, 0, 1]) {
                        const a = Math.PI * (dir > 0 ? 1 : 0) + m * .55;
                        coat(g, () => poly(g, line(5, (u) => ([x + Math.cos(a + Math.sin(t / 90 + m) * .3 * u) * 15 * k * u, y + Math.sin(a + Math.sin(t / 90 + m) * .3 * u) * 15 * k * u]))), [[3.6 * k, '#1f1238'], [1.8 * k, '#c79cff']]);
                    }
                }
                else {
                    F.light(g, x, y, 34 * k, .7, '150, 200, 255');
                    at(g, x, y + 7 * k, 0, 1, 1, () => flame(g, 7 * k, 22 * k, t, WATCH));
                    for (let i = times(1.6); i--;)
                        F.spark(x, y, rnd(-70, 70), rnd(-110, 10), i % 2 ? 'psy' : 'ice');
                }
            }
            if (!burnt && t >= BURN[0]) {
                burnt = true;
                tug(S, last.p.el, -dir * 5, 0, 240);
            }
        } };
});
function flameUp(g, s, q, t) { if (q > .03) {
    g.save();
    g.translate(0, -s * .58);
    flame(g, s * .34 * Math.min(1, q), s * 1.15 * q, t, WATCH);
    g.restore();
} }
export const boundary = timed((w) => {
    const { S, F, hi: g, lo, me: p, view: v, k } = w, UP = [40, 300], GO = [420, 900], KNOCK = [1000, 1130], OFF = [1330, 1560], h = 34 * k, far = Math.min(74 * k, v.w * .16), C = [[-1, -1], [1, -1], [1, 1], [-1, 1]], hs = 30 * k, sd = free(w);
    let up = false, n = 0;
    const box = (q) => { const e = 9 * k + far * q; return { l: Math.max(v.l + 12 * k, p.l - e), r: Math.min(v.l + v.w - 12 * k, p.l + p.w + e), t: Math.max(v.t + h + 2, p.t - e), b: Math.min(v.t + v.h - 4, p.t + p.h + e) }; }, end = box(1);
    return { ms: 1580, begin() {
            ride(w, p.el, 0, 420, (t) => ({ transform: css(0, 4 * hump(t, 0, 200), 0, 1, 1 - .06 * hump(t, 0, 220)) }), 16);
            for (const q of w.list)
                if (q.el !== p.el) {
                    const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, f = Math.exp(-Math.max(0, d - p.h) / (120 * k));
                    if (f < .12)
                        continue;
                    const T = GO[0] + 60 + d * .5;
                    ride(w, q.el, T, OFF[1], (t) => { const z = both(part(t, T, GO[1] + 40)) * (1 - both(part(t, OFF[0], OFF[1]))), j = KNOCK.reduce((s, K) => s + hump(t, K, K + 90), 0); return { transform: css(dx / d * 26 * k * f * z, dy / d * 20 * k * f * z, dx / d * 2 * f * z, 1 - .05 * f * z), filter: `brightness(${(1 - .16 * f * z + .06 * j).toFixed(2)})` }; }, 34);
                }
        }, step(t) {
            const z = part(t, UP[0], UP[1]), gone = part(t, OFF[0], OFF[1]), b = box(both(part(t, GO[0], GO[1]))), lit = over(part(t, UP[1], GO[0])) * (1 - part(t, OFF[0], OFF[0] + 80)), hitX = sd > 0 ? end.r : end.l, hitY = mix(end.t, end.b, .5), beat = KNOCK.reduce((s, K) => s + hump(t, K, K + 170), 0);
            if (lit > .02) {
                const a = clamp(lit) * (1 - gone), S0 = [[b.l, b.t, b.r, b.t], [b.r, b.t, b.r, b.b], [b.r, b.b, b.l, b.b], [b.l, b.b, b.l, b.t]];
                w.gaps(lo, () => { lo.fillStyle = `rgba(60, 110, 210, ${.2 * a})`; lo.fillRect(b.l, b.t, b.r - b.l, b.b - b.t); });
                for (const [x0, y0, x1, y1] of S0) {
                    const side = x0 === x1 && Math.abs(x0 - hitX) < 3 && beat > .01, pts = line(20, (u) => { const y = mix(y0, y1, u), d = side ? Math.exp(-((y - hitY) ** 2) / (22 * k) ** 2) * beat * 9 * k : 0; return ([mix(x0, x1, u) - sd * d, y - 5 * k]); });
                    coat(g, () => poly(g, pts), [[11 * k, `rgba(42, 79, 184, ${.42 * a})`], [5.4 * k, `rgba(95, 160, 255, ${.75 * a})`], [1.8 * k, `rgba(240, 248, 255, ${a})`]]);
                }
            }
            const y = [...C].sort((c, d) => c[1] - d[1]);
            for (const [cx, cy] of y) {
                const q = over(clamp(z * 1.5 - (cx * cy > 0 ? 0 : .3))) * (1 - inn(gone, 1.7));
                if (q > .02) {
                    const x = cx < 0 ? b.l : b.r, yy = (cy < 0 ? b.t : b.b) + 4 * k, wob = t > GO[0] && t < GO[1] ? Math.sin(t / 22 + cx) * .035 : 0;
                    F.light(g, x, yy - h * .58, h * 1.1, .45 * clamp(lit) * (1 - gone), '95, 160, 255');
                    g.save();
                    g.beginPath();
                    g.rect(x - h, yy - h * 1.3, h * 2, h * 1.3 + 1);
                    g.clip();
                    at(g, x, yy + (1 - q) * h, wob, 1, 1, () => bournstone(g, h, clamp(lit)));
                    g.restore();
                    if (t > GO[0] && t < GO[1] && often(.35))
                        F.puff('dust', x, yy, rnd(-30, 30), rnd(-20, 0), 3 * k, rnd(7, 11) * k, .3, { a: .6 });
                }
            }
            const come = both(part(t, GO[1] - 40, KNOCK[0])), away = inn(part(t, KNOCK[1] + 60, OFF[0] + 60), 1.6), hx = hitX + sd * (mix(150 * k, 13 * k, come) + 17 * k * (1 - Math.min(1, beat * 1.4)) * come * (t > KNOCK[0] ? 1 : .4) + 190 * k * away);
            if (come > 0 && away < 1)
                at(g, hx + sd * hs * .6, hitY, sd > 0 ? Math.PI : 0, 1, sd, () => hand(g, hs, { c: ['#241436', '#7a4bb0', '#c79cff', '#3a2160'], curl: .55 + .3 * beat, arm: 2.4 }));
            if (!up && t >= UP[1] - 60) {
                up = true;
                shove(S, p, { push: 5, far: 100, list: rest(w) });
            }
            while (n < 2 && t >= KNOCK[n]) {
                n++;
                burst(w, hitX, hitY, 14, n > 1 ? 'psy' : 'ice', 220);
            }
        } };
});
const PLANES = [['#3d0d10', '#ff8a3c', '#ffd98a'], ['#0d2a52', '#5cc4ff', '#dff6ff'], ['#2a0f52', '#c06aff', '#f3dcff'], ['#0f3a24', '#7be08a', '#eaffd8']];
export const nailShut = timed((w) => {
    const { S, F, hi: g, lo, me, view: v, k } = w, all = cards(w), L = 46 * k;
    const spots = [];
    for (const p of [me, ...all])
        for (const [x, y, a] of [[p.x, p.t + p.h + 5 * k, 0], [p.l + p.w + 5 * k, p.y, Math.PI / 2]])
            if (x > v.l + L && x < v.l + v.w - L && y > v.t + 22 * k && y < v.t + v.h - 22 * k && Math.hypot(x - me.x, y - me.y) > me.h * .9 && Math.hypot(x - me.x, y - me.y) < 330 * k && spots.every((q) => Math.hypot(q.x - x, q.y - y) > 84 * k))
                spots.push({ x, y, a });
    while (spots.length < 3) {
        const i = spots.length;
        spots.push({ x: clamp(me.x + [-90, 90, 0][i] * k, v.l + L, v.l + v.w - L), y: clamp(me.y + [70, 74, -80][i] * k, v.t + 24 * k, v.t + v.h - 24 * k), a: [.1, -.12, .05][i] });
    }
    const rips = spots.sort((p, q) => Math.hypot(p.x - me.x, p.y - me.y) - Math.hypot(q.x - me.x, q.y - me.y)).slice(0, Math.round(clamp(3 + w.f, 4, 6))).map((q, i) => ({ ...q, a: q.a + rnd(-.1, .1), c: PLANES[i % 4], T: 30 + i * 60, H: 560 + i * 130, n: 0 })), end = 560 + (rips.length - 1) * 130 + 130, OFF = [end + 170, end + 440], h = 12 * k;
    return { ms: OFF[1] + 20, begin() { ride(w, me.el, 420, end + 100, (t) => { const z = rips.reduce((s, r) => s + hump(t, r.H - 190, r.H - 90), 0); return { transform: css(0, 0, 0, 1 + .05 * z, 1 - .04 * z), filter: `brightness(${(1 + .25 * z).toFixed(2)})` }; }, 60); }, step(t) {
            var _a;
            for (const r of rips) {
                const close = both(part(t, r.H, r.H + 110)), open = over(part(t, r.T, r.T + 260)) * mix(1, .3, close) * (1 - both(part(t, OFF[0], OFF[1] - 60)));
                F.light(lo, r.x, r.y, L * 1.5 * open, .5 * open, ((_a = r.c[1].match(/\w\w/g)) === null || _a === void 0 ? void 0 : _a.map((x) => parseInt(x, 16)).join(', ')) || '200, 200, 255');
                at(g, r.x, r.y, r.a, 1, 1, () => rent(g, L, 15 * k, open * (1 + .06 * Math.sin(t / 90 + r.T)), r.c, t));
                if (open > .5 && close <= 0 && often(.35))
                    F.spark(r.x + rnd(-.7, .7) * L * Math.cos(r.a), r.y + rnd(-.7, .7) * L * Math.sin(r.a), rnd(-70, 70), rnd(-90, 20), 'force', { ramp: [[.4, r.c[2]], [1, r.c[1]]] });
                for (let i = 0; i < 3; i++) {
                    const T = r.H + i * 42, q = part(t, T - 190, T), u = [-.52, .02, .54][i] * L, x1 = r.x + Math.cos(r.a) * u, y1 = r.y + Math.sin(r.a) * u;
                    if (q <= 0)
                        continue;
                    if (q < 1) {
                        const e = inn(q, 1.4), x = mix(me.x, x1, e), y = mix(me.y, y1, e) - Math.sin(e * Math.PI) * 20 * k;
                        at(g, x, y, r.a + (1 - e) * 7, 1, 1, () => cramp(g, h, 1));
                        F.dot('s', x, y, 0, 0, { ramp: [[.4, '#ffffff'], [1, '#8fb4ff']], r: 1.4 * k, life: .16 });
                        continue;
                    }
                    const set = hump(t, T, T + 90), a = 1 - part(t, OFF[0] + 40 + i * 30, OFF[1]);
                    if (a > 0) {
                        g.globalAlpha = a;
                        at(g, x1, y1, r.a, 1 + .3 * set, 1 + .3 * set, () => cramp(g, h, set > .1 || t > OFF[0] ? 1 : 0));
                        g.globalAlpha = 1;
                    }
                    if (r.n <= i) {
                        r.n = i + 1;
                        burst(w, x1, y1, 9, 'ice', 190);
                        if (!i)
                            shove(S, r, { push: 5, far: 90, list: rest(w) });
                    }
                }
            }
        } };
});
export const OATHS = {
    'champion-challenge': [tourney, 1520], 'divine-allegiance': [takeSpear, 1300], 'exalted-champion': [royalDais, 1540],
    'conquering-presence': [kneel, 1740], 'invincible-conqueror': [blackKeep, 1520],
    'emissary-of-peace': [swordRests, 1540], 'rebuke-the-violent': [returnCut, 1460], 'aura-of-the-guardian': [takeWound, 1380],
    'inspiring-smite': [goldSplash, 1520], 'peerless-athlete': [liftOther, 1600], 'living-legend': [laurels, 1620],
    'watchers-will': [beacons, 1560], 'abjure-the-extraplanar': [boundary, 1600], 'mortal-bulwark': [nailShut, 1760],
};
