// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/items2-feats.js
import { press } from '../kit.js';
import { shades } from '../ways.js';
import { often, timed } from './circle1-draw.js';
import { rapier } from './bard-draw.js';
import { d20 } from './fighter-draw.js';
import { fan, lift, thump } from './fighter-kit.js';
import { cards, dust, go, hump, tone } from './spells3a-kit.js';
import { at, blaze, both, bulwark, burst, clamp, coin, horseshoe, ink, inn, METAL, mix, mug, out, part, poly, rnd, roundel, strap, sword, TAU } from './items2-draw.js';
import { around, beside, edgeX, puffs, rim, shade, shiver, shocks, stay } from './items2-kit.js';
import { inout, once, rise, stand, stood } from './artificer-kit.js';
const meet = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, ux = dx / d || (d === 1 ? 1 : 0), uy = dy / d, tx = ux ? (Math.abs(dx) - (a.w + b.w) / 2) / Math.abs(ux) : -1e9, ty = uy ? (Math.abs(dy) - (a.h + b.h) / 2) / Math.abs(uy) : -1e9; return { ux, uy, a: Math.atan2(uy, ux), gap: Math.max(0, tx, ty) }; };
const room = (w, p, ux, want) => { const v = w.view, free = ux > 0 ? v.l + v.w - (p.l + p.w) : p.l - v.l; return Math.abs(ux) < .3 ? want : Math.min(want, Math.max(16 * w.k, free + p.w * .24)); };
const scrape = (w, p, m, D, a) => { if (D < 1 || a <= 0)
    return; const g = w.lo; g.save(); g.globalAlpha = a; g.lineCap = 'round'; for (const s of [-.62, .62]) {
    const ox = p.x - m.ux * p.w * .46 * Math.abs(m.ux) - m.uy * p.w * .4 * s, oy = p.y - m.uy * p.h * .5 + m.ux * p.h * .5 * s;
    for (const [z, c, d] of ([[4.6, 'rgba(6, 4, 10, .6)', 0], [1.5, 'rgba(214, 200, 226, .55)', 2.2]])) {
        g.beginPath();
        for (let i = 0; i <= 6; i++)
            g.lineTo(ox + m.ux * D * i / 6, oy + m.uy * D * i / 6 + d * w.k + Math.sin(i * 3 + s) * .8);
        g.strokeStyle = c;
        g.lineWidth = z * w.k;
        g.stroke();
    }
} g.restore(); };
export const chargeShove = timed((w) => {
    const { S, F, me, k } = w, p = beside(w), m = meet(me, p), BACK = [40, 520], RUN = [680, 860], HIT = 860, LAND = 1180, HOME = [2220, 2700], END = 2860, do1 = once(), D = room(w, p, m.ux, 62 * k), pull = Math.min(34 * k, m.ux > 0 ? me.l - w.view.l + 22 * k : w.view.l + w.view.w - me.l - me.w + 22 * k), mx = Math.abs(m.ux) > .3 ? pull : 26 * k;
    const run = (t) => -mx * both(part(t, ...BACK)) + (mx + m.gap) * inn(part(t, ...RUN), 2) - m.gap * both(part(t, HIT + 140, HIT + 640)), fly = (t) => D * out(part(t, HIT, LAND), 2.2) * (1 - both(part(t, ...HOME)));
    return { ms: END, begin() { press(S, me.el, .3); go(w, me, 0, 1700, (t) => ({ x: m.ux * run(t), y: m.uy * run(t) + 3 * k * stay(t, 400, 620, RUN[0], RUN[0] + 60), r: -Math.sign(m.ux || 1) * (3 * stay(t, 300, 600, RUN[0], RUN[1]) - 4 * hump(t, RUN[0], HIT + 60)), sy: 1 - .07 * stay(t, 400, 620, RUN[0], RUN[0] + 80), sx: 1 - .1 * shocks(t, [HIT], 80, 30) }), 90); if (p.el !== me.el)
            go(w, p, HIT, END, (t) => { const q = fly(t) / D; return { x: m.ux * fly(t), y: m.uy * fly(t) - 16 * k * hump(t, HIT, LAND), r: Math.sign(m.ux || 1) * (9 * q + 5 * shocks(t, [LAND], 110, 34)), sx: 1 - .12 * shocks(t, [HIT], 70, 30) }; }, 100); }, step(t) {
            scrape(w, p, m, fly(Math.min(t, HOME[0])), part(t, HIT + 60, HIT + 200) * (1 - part(t, HOME[0], HOME[1])));
            if (t > BACK[0] && t < BACK[1] && often(.6))
                puffs(w, me.x + m.ux * me.w * .4, me.t + me.h, 0, 3.1, 1, 60, 11);
            if (t > RUN[0] && t < HIT && often(2))
                F.puff('dust', me.x + m.ux * run(t) - m.ux * me.w * .4, me.y + m.uy * run(t) + me.h * .4, -m.ux * rnd(60, 220), rnd(-60, 10), 5 * k, rnd(14, 26) * k, rnd(.35, .7), { a: .75 });
            do1('hit', t >= HIT, () => { const x = p.x - m.ux * p.w / 2, y = p.y - m.uy * p.h / 2; thump(w, p, 16, p, me); fan(w, x, y, m.a, 1.3, 28, 380); puffs(w, x, y, m.a + Math.PI, 1.6, 10, 200, 18); });
            do1('land', t >= LAND, () => { thump(w, p, 6, p); dust(w, p.x + m.ux * D, p.y + p.h * .5, p.w * .4, 8); });
        } };
});
export const duelParry = timed((w) => {
    const { S, hi: g, me, k } = w, { side, x: far } = edgeX(w), L = 104 * k, Lf = 118 * k, UP = [120, 440], COME = [200, 900], HIT = 900, TURN = [900, 1700], OUT = [1700, 2150], DOWN = [2280, 2560], END = 2820, do1 = once(), hx = me.x - side * 16 * k, hy = me.t + 6 * k, a0 = side > 0 ? -.95 : Math.PI + .95;
    const guard = (t) => a0 - side * (1.05 * both(part(t, TURN[0], TURN[1])) - .1 * shocks(t, [HIT], 110, 26)) + side * .5 * both(part(t, OUT[0] + 150, DOWN[0])) - side * .22 * both(part(t, 560, 860)) * (1 - part(t, HIT, HIT + 40)), on = (t, u) => ([hx + Math.cos(guard(t)) * L * u, hy + Math.sin(guard(t)) * L * u]);
    const c0 = on(HIT, .62), fa0 = Math.atan2(c0[1] - (me.t - 96 * k), c0[0] - far);
    const foe = (t) => { const z = inn(part(t, ...COME), 1.5), q = both(part(t, ...TURN)), o = inn(part(t, ...OUT), 1.6), c = on(Math.max(HIT, Math.min(t, TURN[1])), mix(.62, .3, q)), a = fa0 + side * (-.95 * q - .5 * o), u = mix(.86, .5, q); let x = c[0] - Math.cos(a) * Lf * u, y = c[1] - Math.sin(a) * Lf * u; if (t < HIT) {
        x = mix(far + side * Lf, x, z);
        y = mix(me.t - 96 * k - Lf * .4, y, z);
    } return { x: x - side * o * w.view.w * .9, y: y - o * 250 * k, a, c }; };
    return { ms: END, begin() { press(S, me.el, .3); go(w, me, 0, END, (t) => ({ x: -side * 6 * k * shocks(t, [HIT], 140, 60) - side * 3 * k * stay(t, HIT, HIT + 60, TURN[1] - 200, TURN[1]), r: -side * 1.4 * stay(t, HIT, HIT + 60, TURN[1] - 100, TURN[1] + 200) }), 60); }, step(t) {
            const f = foe(t), up = inout(t, UP[0], UP[1], DOWN[0], DOWN[1]), bend = stay(t, HIT, HIT + 60, TURN[1] - 160, TURN[1]);
            if (t > COME[0] && t < OUT[1])
                at(g, f.x, f.y, f.a, 1, 1, () => sword(g, Lf, 8 * k, METAL.iron, '#3a2420'));
            if (up > 0) {
                g.save();
                g.beginPath();
                g.rect(0, 0, S.w, me.t + 8 * k + (up < 1 ? 0 : 60 * k));
                g.clip();
                at(g, hx, hy + (1 - up) * L * 1.2, guard(t) + side * .05 * bend, 1, 1, () => rapier(g, L, 3.4 * k));
                g.restore();
            }
            if (t >= HIT && t < TURN[1] && often(1.7))
                fan(w, f.c[0], f.c[1], f.a + Math.PI, .9, 2, 300);
            do1('hit', t >= HIT, () => { thump(w, me, 9, me); fan(w, f.c[0], f.c[1], -Math.PI / 2, 2.6, 22, 360); });
            do1('off', t >= TURN[1], () => { fan(w, f.c[0], f.c[1], f.a, .7, 14, 340); press(S, me.el, .2); });
        } };
});
export const pinDown = timed((w) => {
    const { S, me, k } = w, p = beside(w), up = lift(w, me), RISE = [40, 420], FALL = [560, 720], PUSH = [1080, 1420, 1760], OFF = [2240, 2720], END = 2860, do1 = once(), self = p.el === me.el, tx = self ? 0 : p.x - me.x - Math.sign(p.x - me.x) * 10 * k, ty = self ? 0 : p.y - me.y - 4 * k, s = Math.sign(p.x - me.x) || 1;
    const pose = (t) => { const a = both(part(t, ...RISE)), f = inn(part(t, ...FALL), 2), o = both(part(t, ...OFF)), h = 44 * k * a * (1 - f) + 40 * k * Math.sin(o * Math.PI), on = both(part(t, 260, FALL[0] + 60)) * (1 - o), press1 = PUSH.reduce((q, T) => q + stay(t, T - 110, T, T + 90, T + 260), 0); return { x: tx * on, y: ty * on - h + (3 + 3 * press1) * k * f * (1 - o), r: s * (-5 * a * (1 - f) + 3.4 * f * (1 - o)) + shiver(t, 22) * .5 * press1, sx: 1 + .05 * h / (44 * k) + .025 * press1, sy: 1 + .05 * h / (44 * k) - .05 * press1, h }; };
    return { ms: END, begin() { if (!self)
            go(w, p, FALL[1] - 10, END, (t) => { const weak = 1 - part(t, FALL[1], PUSH[2] + 160), d = stay(t, FALL[1], FALL[1] + 50, OFF[0], OFF[0] + 300), q = PUSH.reduce((z, T) => z + stay(t, T - 110, T, T + 90, T + 260), 0); return { x: shiver(t, 34) * 5 * k * weak * d, y: 5 * k * d + 2.4 * k * q, r: shiver(t + 70, 26) * 3.4 * weak * d, sy: 1 - .06 * d - .06 * q, sx: 1 + .015 * d + .02 * q }; }, 120); }, step(t) {
            do1('up', true, () => up.up());
            const q = pose(t);
            if (!up.off) {
                shade(w.lo, me.x + q.x, me.y + q.y + q.h, me.w * .48, me.h * .46, q.h / (44 * k) * .8 + .12);
                up.draw(q);
            }
            do1('fall', t >= FALL[1], () => { thump(w, p, 14, p); dust(w, p.x, p.y + p.h * .5, p.w * .5, 14); });
            PUSH.forEach((T, i) => do1(i, t >= T, () => { thump(w, p, 5 + i * 2, p); dust(w, p.x, p.y + p.h * .5, p.w * .5, 5); }));
            do1('home', t >= OFF[1], () => up.down(.5));
        } };
});
export const pinHold = timed((w) => {
    const { S, hi: g, me, k } = w, p = beside(w), same = Math.abs(p.y - me.y) < me.h * .5 && p.el !== me.el, s = p.x >= me.x ? 1 : -1, A = same ? { l: Math.min(me.l, p.l), r: Math.max(me.l + me.w, p.l + p.w) } : { l: me.l, r: me.l + me.w }, pull = same ? Math.max(0, Math.abs(p.x - me.x) - (me.w + p.w) / 2) / 2 : 0, LAY = [60, 620], CINCH = [780, 960], JERK = [1260, 1620, 1960], LET = [2360, 2760], END = 2940, do1 = once(), b = 7 * k, y = me.y + me.h * .16;
    const tight = (t) => out(part(t, ...CINCH), 2.6) * (1 - both(part(t, LET[0], LET[0] + 240))), jerk = (t) => JERK.reduce((q, T, i) => q + [1, .6, .3][i] * hump(t, T, T + 210), 0);
    return { ms: END, begin() { go(w, me, CINCH[0], END, (t) => ({ x: s * pull * tight(t) + s * 2 * k * jerk(t), y: shocks(t, [CINCH[1]], 80) * 3 * k, r: s * .8 * jerk(t), sx: 1 - .02 * tight(t) }), 80); if (same)
            go(w, p, CINCH[0], END, (t) => ({ x: -s * pull * tight(t) + s * 9 * k * jerk(t), y: -4 * k * jerk(t) + shiver(t, 34) * 1.6 * k * jerk(t), r: s * 4.2 * jerk(t), sx: 1 - .03 * tight(t) }), 90); }, step(t) {
            const q = both(part(t, ...LAY)), o = inn(part(t, ...LET), 1.8), c = tight(t), j = jerk(t), l = A.l - 8 * k + pull * c, r = A.r + 8 * k - pull * c + (s > 0 ? 6 * k * j : 0), W = r - l, x0 = s > 0 ? l + (W + 60 * k) * o : r - W * q, x1 = s > 0 ? l + W * q : r - (W + 60 * k) * o, slack = (1 - c) * 9 * k * stay(t, 200, 500, 5000, 5100);
            if (q > 0 && o < 1) {
                g.save();
                g.beginPath();
                g.rect(l - 3 * k, 0, W + 6 * k, S.h);
                g.clip();
                shade(w.lo, (x0 + x1) / 2, y, Math.max(2, (x1 - x0) / 2), b, .3);
                strap(g, x0, x1, y, b, (me.x + p.x) / 2 * (same ? 1 : 0) + (same ? 0 : me.x), (x) => slack * Math.sin(clamp((x - l) / W) * Math.PI) - 3 * k * j * Math.sin(clamp((x - l) / W) * Math.PI));
                g.restore();
            }
            do1('cinch', t >= CINCH[1] - 60, () => { thump(w, me, 8, me, p); fan(w, (me.x + p.x) / 2, y, -Math.PI / 2, 2, 16, 260, 'gold'); });
            JERK.forEach((T, i) => do1(i, t >= T + 100, () => { thump(w, p, 5 - i * 1.5, me, p); puffs(w, p.x, p.t + p.h, 0, 3.1, 4 - i, 90, 12); }));
            do1('let', t >= LET[0], () => press(S, me.el, .2));
        } };
});
export const reviveNext = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = beside(w), UP = [40, 300], FLY = [300, 640], PUSH = [840, 1180, 1520], WAKE = 2160, OFF = [2240, 2560], END = 3160, do1 = once(), W = 25 * k, sum = (t) => PUSH.reduce((q, T) => q + stay(t, T - 90, T, T + 60, T + 220), 0);
    return { ms: END, begin() { press(S, me.el, .3); w.S.move(p.el, [{ filter: 'none' }, { filter: 'saturate(.05) brightness(.6)', offset: .07 }, { filter: 'saturate(.05) brightness(.55)', offset: .68 }, { filter: 'saturate(1.5) brightness(1.4)', offset: .76 }, { filter: 'none' }], { delay: 0, duration: END, easing: 'linear' }); if (p.el !== me.el)
            go(w, p, 0, END, (t) => { const d = stay(t, 0, 260, WAKE - 40, WAKE + 160), q = sum(t); return { y: 6 * k * d + 4 * k * q - 9 * k * hump(t, WAKE, WAKE + 420), r: 2.2 * d * (1 - .5 * q), sy: 1 - .04 * d - .1 * q + .09 * hump(t, WAKE, WAKE + 420), sx: 1 + .03 * q + .03 * hump(t, WAKE, WAKE + 420) }; }, 110); go(w, me, 760, 1800, (t) => ({ y: 2.6 * k * sum(t) }), 50); }, step(t) {
            const f = both(part(t, ...FLY)), o = inn(part(t, ...OFF), 1.6), q = sum(t), x = mix(me.x, p.x, f) + o * 80 * k * (p.x > w.view.x ? -1 : 1), y = mix(me.t + 2 * k, p.y, f) - 40 * k * Math.sin(f * Math.PI) - 12 * k * (1 - q) * f * (1 - o) + 6 * k * q + o * 120 * k, a = out(part(t, ...UP), 2) * (1 - part(o, .5, 1));
            if (a > 0) {
                shade(w.lo, x, p.y + 4 * k, W, 12 * k, .4 * f * (1 - o));
                g.save();
                g.globalAlpha = a;
                if (t < UP[1]) {
                    g.beginPath();
                    g.rect(0, 0, S.w, me.t + 4 * k);
                    g.clip();
                }
                at(g, x, y + (1 - out(part(t, ...UP), 2)) * 26 * k, o * 1.2 + .03, 1 + .06 * q, 1 - .22 * q, () => { for (let i = 2; i >= 0; i--) {
                    g.beginPath();
                    g.roundRect(-W + i * 1.5 * k, (-9 + i * 5.5) * k, W * 2 - i * 3 * k, 9 * k, 3.4 * k);
                    const l = g.createLinearGradient(0, (-9 + i * 5.5) * k, 0, i * 5.5 * k);
                    l.addColorStop(0, '#fffaf0');
                    l.addColorStop(1, '#c9bda6');
                    ink(g, l, 1.5, '#4a4034');
                } g.strokeStyle = 'rgba(140, 122, 96, .6)'; g.lineWidth = 1; for (const u of [-.5, 0, .5]) {
                    g.beginPath();
                    g.moveTo(W * u, -8 * k);
                    g.lineTo(W * u + 3 * k, 0);
                    g.stroke();
                } });
                g.restore();
            }
            PUSH.forEach((T, i) => do1(i, t >= T, () => { thump(w, p, 6 + i * 2, p); puffs(w, p.x, p.y + p.h * .5, 0, 3.1, 5, 110, 12); }));
            if (t > WAKE && t < WAKE + 420)
                F.light(w.lo, p.x, p.y, p.w * .75, .4 * hump(t, WAKE, WAKE + 700), '255, 200, 130');
            do1('wake', t >= WAKE, () => { thump(w, p, 8, p); for (let i = 16; i--;) {
                const [px, py] = rim(p, rnd(0, 1));
                F.spark(px, py, (px - p.x) * rnd(.2, .9), rnd(-90, -20), 'heal', { life: rnd(.4, .8), fall: -30 });
            } });
        } };
});
export const standard = timed((w) => {
    const { S, F, hi: g, me, k } = w, crew = around(w, 6), H = 118 * k, UP = [40, 460], ROLL = [460, 860], T = (i) => 1000 + i * 130, BEAT = [2060, 2380], DOWN = [2720, 3000], END = 3200, do1 = once(), y = stand(w, H), W = 27 * k, tilt = crew.map((_, i) => (i % 2 ? 1 : -1) * (2.6 + i % 3));
    return { ms: END, begin() { press(S, me.el, .4); go(w, me, 0, END, (t) => ({ y: 2.4 * k * stay(t, 0, 200, DOWN[0], DOWN[1]) + 5 * k * shocks(t, BEAT, 80) }), 80); crew.forEach((p, i) => go(w, p, 0, END, (t) => { const s = stay(t, 60, 420, T(i), T(i) + 160); return { y: 5 * k * s - 9 * k * hump(t, T(i), T(i) + 260) - BEAT.reduce((q, B) => q + 8 * k * hump(t, B - 190, B), 0) + 3 * k * shocks(t, BEAT, 60), r: tilt[i] * s, sy: 1 - .04 * s }; }, 110)); }, step(t) {
            const up = inout(t, UP[0], UP[1], DOWN[0], DOWN[1]), o = out(part(t, ...ROLL), 2), sway = Math.sin(t / 260) * 1.8 * k + 5 * k * shocks(t, BEAT, 160, 60);
            rise(g, w, me.x, y, H, up, () => {
                g.beginPath();
                g.roundRect(-2.6 * k, -H, 5.2 * k, H, 2 * k);
                ink(g, roundel(g, 3 * k, ['#d8ab78', '#a2703f', '#6d4524', '#2e1a0c']), 1.6, '#2a170c');
                poly(g, [[-4.4 * k, -H + 3 * k], [0, -H - 13 * k], [4.4 * k, -H + 3 * k]], true);
                ink(g, METAL.gold[1], 1.5, METAL.gold[3]);
                g.beginPath();
                g.roundRect(-W - 5 * k, -H + 9 * k, W * 2 + 10 * k, 4.6 * k, 2 * k);
                ink(g, METAL.gold[1], 1.4, METAL.gold[3]);
                const h0 = -H + 13 * k, h = 62 * k * mix(.16, 1, o), n = 16, e = (s, v) => s * W * (1 - .05 * v) + sway * v * v * 2 + Math.sin(v * 4 - t / 150) * 2.4 * k * v;
                const L = Array.from({ length: n + 1 }, (_, i) => ([e(-1, i / n), h0 + h * i / n])), R = Array.from({ length: n + 1 }, (_, i) => ([e(1, i / n), h0 + h * i / n])).reverse(), tip = ([e(0, 1), h0 + h - 13 * k * o]);
                poly(g, [...L, tip, ...R], true);
                const l = g.createLinearGradient(-W, 0, W, 0);
                l.addColorStop(0, '#8e1f2f');
                l.addColorStop(.22, '#d0394a');
                l.addColorStop(.45, '#a5283a');
                l.addColorStop(.7, '#d94a55');
                l.addColorStop(1, '#7c1a2a');
                ink(g, l, 1.7, '#2c0a12');
                g.save();
                g.clip();
                for (const [z, c] of ([[5 * k, '#e6b659'], [1.4 * k, '#fff0bd']])) {
                    poly(g, [...L, tip, ...R], true);
                    g.strokeStyle = c;
                    g.lineWidth = z;
                    g.stroke();
                }
                g.restore();
                if (o > .5)
                    at(g, e(0, .42), h0 + h * .42, .04 * Math.sin(t / 200), part(o, .5, 1), part(o, .5, 1), () => burst(g, 16 * k, '#ffd777'));
            });
            crew.forEach((p, i) => do1(i, t >= T(i) + 230, () => { thump(w, p, 3, p); for (let j = 5; j--;)
                F.spark(p.x + rnd(-.45, .45) * p.w, p.t, rnd(-30, 30), rnd(-90, -30), 'gold', { life: rnd(.3, .6) }); }));
            BEAT.forEach((B, i) => do1('b' + i, t >= B, () => { press(S, me.el, .4); for (const p of crew) {
                dust(w, p.x, p.t + p.h, p.w * .42, 3);
            } fan(w, me.x, y - H, -Math.PI / 2, 2.4, 10, 200, 'gold'); }));
        } };
});
export const luckyShoe = timed((w) => {
    const { S, F, hi: g, me, k } = w, { side, x: far } = edgeX(w), PEG = [40, 320], FLY = [260, 820], SPIN = [820, 1640], SINK = [2160, 2460], END = 2800, do1 = once(), H = 48 * k, y = stand(w, H), R = 22 * k, sq = .5;
    return { ms: END, begin() { press(S, me.el, .3); go(w, me, 0, END, (t) => ({ y: 2 * k * stay(t, 0, 200, SINK[0], SINK[1]) + 4 * k * shocks(t, [SPIN[0], SPIN[1]], 90) - 8 * k * hump(t, SINK[1], SINK[1] + 260), r: side * 1.4 * shocks(t, [SPIN[0]], 160, 50) }), 100); tone(w, me, SINK[1] - 60, END, 'brightness(1.45) sepia(.35) saturate(1.4)', .25, .5); }, step(t) {
            const up = inout(t, PEG[0], PEG[1], SINK[0], SINK[1]), f = part(t, ...FLY), s = part(t, ...SPIN), h = mix(H * .86, 6 * k, inn(s, .8)) * up, lean = side * .1 * shocks(t, [SPIN[0]], 200, 40), turn = 3.2 * (1 - (1 - s) ** 2.4) * TAU, wob = (1 - s) * .34;
            const peg = () => rise(g, w, me.x, y, H, up, () => at(g, 0, 0, lean, 1, 1, () => { poly(g, [[-3.6 * k, 0], [-3 * k, -H + 3 * k], [0, -H], [3 * k, -H + 3 * k], [3.6 * k, 0]], true); ink(g, roundel(g, 4 * k, ['#e2b885', '#a2703f', '#6d4524', '#2e1a0c']), 1.6, '#2a170c'); })), shoe = () => horseshoe(g, R, 0), cx = me.x + Math.cos(turn) * 5 * k * (1 - s) * (f >= 1 ? 1 : 0), cy = y - h;
            if (f <= 0) {
                peg();
                return;
            }
            if (f < 1) {
                peg();
                const x = mix(far, me.x, f), yy = mix(y + 20 * k, y - H * .86, f) - Math.sin(f * Math.PI) * 92 * k;
                at(g, x, yy, -side * (1 - f) * 11, 1, mix(1, sq, part(f, .7, 1)), shoe);
                return;
            }
            const ring = (back) => { if (up <= 0)
                return; g.save(); g.beginPath(); g.rect(0, back ? 0 : cy, S.w, back ? cy : S.h); g.clip(); g.beginPath(); g.rect(0, 0, S.w, y + 12 * k * up + 1); g.clip(); at(g, cx, cy + (1 - up) * 10 * k, wob * Math.sin(turn * 1.4), up, sq * up, () => at(g, 0, 0, turn, 1, 1, shoe)); g.restore(); };
            ring(true);
            peg();
            ring(false);
            if (s < 1 && often(.5))
                F.spark(cx, cy, Math.cos(turn) * 120, Math.sin(turn) * 50, 'steel', { life: .3 });
            do1('ring', t >= SPIN[0], () => { thump(w, me, 7); fan(w, me.x, y - H * .86, -Math.PI / 2, 2.4, 18, 300, 'gold'); });
            do1('lay', t >= SPIN[1], () => { thump(w, me, 5); puffs(w, me.x, y, 0, 3.1, 7, 110, 12); });
            do1('in', t >= SINK[1], () => { for (let i = 20; i--;)
                F.spark(me.x + rnd(-.4, .4) * me.w, me.t, rnd(-60, 60), rnd(-180, -50), 'gold', { life: rnd(.4, .8) }); });
        } };
});
export const shieldPush = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = beside(w), m = meet(me, p), H = Math.max(me.h, 50 * k) * 1.24, b = 10 * k, OUT = [40, 360], TOUCH = [360, 560], P1 = [700, 960], P2 = [1240, 1620], BACK = [2140, 2660], END = 2820, do1 = once(), D = room(w, p, m.ux, 56 * k), self = p.el === me.el;
    const push = (t) => D * (.2 * out(part(t, ...P1), 2) + .8 * both(part(t, ...P2))) * (1 - both(part(t, ...BACK))), foot = (t) => m.gap * both(part(t, ...TOUCH)) * (1 - both(part(t, ...BACK))), strain = (t) => stay(t, P1[0] - 60, P1[0], P1[1], P1[1] + 60) + stay(t, 1060, P2[0], P2[1] - 120, P2[1]);
    return { ms: END, begin() { press(S, me.el, .3); go(w, me, 0, END, (t) => { const q = Math.max(0, foot(t) - 12 * k) + push(t); return { x: m.ux * q + shiver(t, 34) * 1.1 * k * strain(t), y: m.uy * q, r: Math.sign(m.ux || 1) * 2.2 * strain(t) }; }, 110); if (!self)
            go(w, p, TOUCH[1], END, (t) => ({ x: m.ux * push(t) + shiver(t, 40) * 1.2 * k * strain(t), y: m.uy * push(t), r: Math.sign(m.ux || 1) * (3.4 * stay(t, P2[0], P2[1], BACK[0], BACK[1]) + 1.4 * strain(t)), sx: 1 - .03 * strain(t) }), 110); }, step(t) {
            const q = inout(t, OUT[0], OUT[1], BACK[0] + 120, BACK[1]), d = foot(t) + push(t), hx = me.x + m.ux * (d - 6 * k), hy = me.y + m.uy * (d - 6 * k), ex = Math.abs(m.ux) > Math.abs(m.uy) ? me.w / 2 : me.h / 2;
            scrape(w, p, m, push(Math.min(t, BACK[0])), part(t, P1[0], P1[1]) * (1 - part(t, ...BACK)));
            if (q > 0) {
                const X = hx + m.ux * (ex - 6 * k), Y = hy + m.uy * (ex - 6 * k);
                g.save();
                g.beginPath();
                g.rect(-60, -60, S.w + 120, S.h + 120);
                g.clip();
                at(g, X, Y, m.a, q, q, () => bulwark(g, Math.abs(m.ux) > Math.abs(m.uy) ? H : me.w * .7, b));
                g.restore();
            }
            if (strain(t) > .4 && often(1)) {
                F.puff('dust', p.x + m.ux * push(t) - m.ux * p.w * .5, p.t + p.h + m.uy * push(t), -m.ux * rnd(20, 120), rnd(-60, 0), 4 * k, rnd(10, 20) * k, rnd(.3, .6), { a: .7 });
                if (often(.5))
                    F.spark(p.x + m.ux * push(t) + rnd(-.4, .4) * p.w, p.t + p.h, -m.ux * rnd(40, 160), rnd(-60, 0), 'steel', { life: .3 });
            }
            do1('touch', t >= TOUCH[1], () => { thump(w, p, 7, me, p); fan(w, p.x - m.ux * p.w / 2, p.y - m.uy * p.h / 2, m.a + Math.PI, 1.3, 14, 260); });
            do1('end', t >= P2[1], () => thump(w, p, 8, me, p));
        } };
});
export const shieldEvade = timed((w) => {
    const { S, F, hi: g, lo, me, k } = w, { side, x: far } = edgeX(w), H = me.h * 1.5 + 14 * k, UP = [40, 340], FIRE = [260, 2040], HIT = 620, COOL = [2040, 2560], DOWN = [2560, 2800], END = 2960, do1 = once(), sx = me.x + side * (me.w / 2 + 8 * k), end = me.x - side * (me.w / 2 + 70 * k);
    const flow = (o, u) => { const x = mix(far, end, u), d = (x - sx) * side, near = Math.exp(-((Math.max(0, d) / (46 * k)) ** 2)), past = d < 0 ? 1 - .75 * part(-d, me.w * .7, me.w + 70 * k) : near, s = o < 0 ? -1 : 1; return [x, me.y + o * H * .34 * (1 - past) + s * past * (H * .5 + Math.abs(o) * 20 * k)]; };
    return { ms: END, begin() { press(S, me.el, .3); go(w, me, 0, END, (t) => { const q = stay(t, HIT - 60, HIT + 60, FIRE[1] - 200, FIRE[1] + 100); return { x: -side * (5 * q + 1.2 * shiver(t, 40) * q) * k, r: -side * .8 * q }; }, 90); for (const p of cards(w))
            if (Math.abs(p.y - me.y) < me.h * 1.7 && (p.x - me.x) * side > -me.w * 1.4)
                tone(w, p, FIRE[0] + 140, COOL[1], 'brightness(1.5) sepia(.6) saturate(1.6)', .3, .6); }, step(t) {
            const up = both(part(t, ...UP)) * (1 - both(part(t, ...DOWN))), head = part(t, FIRE[0], HIT + 260), tail = part(t, FIRE[1] - 420, FIRE[1]), hot = stay(t, HIT, HIT + 500, COOL[0], COOL[1]), live = head > 0 && tail < 1;
            if (live) {
                F.light(lo, mix(far, end, head * .6), me.y, 190 * k, .55 * stay(t, FIRE[0], HIT, FIRE[1] - 300, FIRE[1]), '255, 120, 40');
                for (let i = 0; i < 7; i++) {
                    const o = rnd(-1, 1), u = mix(tail, head, rnd(0, 1) ** .8), [x, y] = flow(o, u), [x2, y2] = flow(o, Math.min(1.05, u + .03)), v = 9;
                    F.puff('fire', x, y, (x2 - x) * v, (y2 - y) * v, rnd(7, 11) * k, rnd(16, 26) * k, rnd(.2, .36), { a: .85 });
                }
                if (t > HIT && often(1))
                    fan(w, sx + side * 8 * k, me.y + rnd(-.3, .3) * H, side > 0 ? 0 : Math.PI, 1.6, 2, 260, 'fire');
                if (often(.35)) {
                    const [x, y] = flow(rnd(-1, 1), head);
                    F.puff('dust', x, y - 10 * k, 0, -50, 6 * k, 20 * k, .6, { a: .35 });
                }
            }
            if (up > 0)
                at(g, sx - side * (1 - up) * 24 * k - side * 5 * k * stay(t, HIT - 40, HIT + 60, FIRE[1] - 200, FIRE[1]), me.y, side > 0 ? 0 : Math.PI, Math.max(.05, up), up, () => bulwark(g, H, 11 * k, hot));
            do1('hit', t >= HIT, () => { thump(w, me, 11, me); fan(w, sx, me.y, side > 0 ? 0 : Math.PI, 1.6, 26, 360, 'fire'); });
            if (t > COOL[0] && t < COOL[1] && often(.6))
                F.puff('fog', sx + side * 6 * k, me.y + rnd(-.45, .45) * H, rnd(-14, 14), rnd(-90, -40), 4 * k, rnd(12, 20) * k, rnd(.4, .7), { a: .4 });
        } };
});
export const tavernGrab = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = beside(w), m = meet(me, p), s = Math.sign(p.x - me.x) || 1, UP = [40, 320], FLY = [380, 720], HIT = 720, HOOK = [1160, 1380], T1 = [1440, 1600], T2 = [1800, 1980], LET = [2340, 2760], END = 2900, do1 = once(), Z = 34 * k, self = p.el === me.el, y0 = stand(w, Z * 1.6), tx = p.x - m.ux * p.w * .32, ty = p.y - p.h * .2;
    const reach = (t) => Math.max(0, m.gap - 2 * k) * both(part(t, ...HOOK)) * (1 - part(t, T1[0], T2[1])), haul = (t) => (m.gap * 1 + 8 * k) * (.45 * out(part(t, ...T1), 2.4) + .55 * out(part(t, ...T2), 2.4)) * (1 - both(part(t, ...LET)));
    return { ms: END, begin() { press(S, me.el, .3); go(w, me, 0, END, (t) => { const h = stay(t, ...(([HOOK[0], HOOK[1], LET[0], LET[1]]))); return { x: m.ux * reach(t) - s * 5 * k * (hump(t, T1[0] - 40, T1[1] + 80) + hump(t, T2[0] - 40, T2[1] + 80)), y: m.uy * reach(t), r: s * 3.6 * h - s * 3 * (hump(t, T1[0], T1[1] + 80) + hump(t, T2[0], T2[1] + 80)) }; }, 110); if (!self)
            go(w, p, HIT, END, (t) => ({ x: s * 9 * k * shocks(t, [HIT], 190, 74) - m.ux * haul(t), y: -m.uy * haul(t), r: s * 7 * shocks(t, [HIT], 210, 74) - s * 5 * (haul(t) / (m.gap + 8 * k)) - s * 3 * hump(t, T1[0], T1[1]) }), 120); }, step(t) {
            const up = out(part(t, ...UP), 2.2), f = part(t, ...FLY);
            if (f < 1) {
                const x = mix(me.x, tx, f), y = mix(y0, ty + Z * .4, inn(f, 1.2)) - Math.sin(f * Math.PI) * 62 * k;
                const body = () => mug(g, Z, 1 - .4 * f);
                if (f <= 0)
                    rise(g, w, me.x, y0, Z * 1.6, up, body);
                else {
                    at(g, x, y - Z * .5, s * f * 7.4, 1, 1, () => { g.translate(0, Z * .5); body(); });
                    if (often(1))
                        F.dot('s', x, y - Z * .5, rnd(-60, 60), rnd(-40, 60), { ramp: [[1, '#fff6df']], r: rnd(1.4, 3) * k, life: .4, fall: 500 });
                }
            }
            do1('hit', t >= HIT, () => { thump(w, p, 12, p); for (let i = 16; i--;)
                F.shard(tx, ty, rnd(-260, 260) + s * 60, rnd(-280, 30), rnd(3, 8) * k, ['#a86c3a', '#5c341a', '#d9a468']); for (let i = 5; i--;)
                F.shard(tx, ty, rnd(-220, 220), rnd(-260, -40), rnd(3, 6) * k, ['#aab6c6', '#5d6879', '']); for (let i = 40; i--;) {
                const a = rnd(0, TAU), v = rnd(60, 290);
                F.dot('s', tx, ty, Math.cos(a) * v, Math.sin(a) * v - 80, { ramp: [[.5, '#fff6df'], [1, i % 3 ? '#f1c565' : '#fffaf0']], r: rnd(1.4, 4) * k, life: rnd(.35, .8), fall: 640 });
            } for (let i = 7; i--;)
                F.puff('fog', tx, ty, rnd(-120, 120), rnd(-90, 20), 6 * k, rnd(14, 24) * k, rnd(.3, .6), { a: .6 }); });
            const wet = stay(t, HIT, HIT + 120, 1700, 2300);
            if (wet > 0 && !self) {
                g.save();
                g.translate(-m.ux * haul(t), -m.uy * haul(t));
                g.beginPath();
                g.roundRect(p.l, p.t, p.w, p.h + 14 * k, 8);
                g.clip();
                g.fillStyle = `rgba(255, 246, 223, ${.8 * wet})`;
                const X = tx, Y = ty, f1 = out(part(t, HIT, HIT + 900), 1.6);
                g.beginPath();
                for (let i = 0; i < 9; i++) {
                    const x = X + (i - 4) * 6.4 * k + Math.sin(i * 5) * 2 * k, y = Y - 3 * k + Math.sin(i * 2.3) * 4 * k + 5 * k * f1, r = (4.6 + 2.2 * Math.sin(i * 3.7)) * k;
                    g.moveTo(x + r, y);
                    g.arc(x, y, r, 0, TAU);
                }
                for (const [dx, l] of [[-13, 17], [9, 25]]) {
                    const x = X + dx * k, L = l * k * f1;
                    g.moveTo(x - 2.6 * k, Y);
                    g.lineTo(x - 1.6 * k, Y + L);
                    g.arc(x, Y + L, 2.8 * k, 0, TAU);
                    g.lineTo(x + 2.6 * k, Y);
                }
                g.fill();
                g.restore();
            }
            do1('hook', t >= HOOK[1], () => { const [x, y] = [p.x - m.ux * p.w / 2, p.y - m.uy * p.h / 2]; fan(w, x, y, -Math.PI / 2, 2, 9, 200); press(S, me.el, .3); });
            [T1, T2].forEach((T, i) => do1(i, t >= T[1] - 40, () => { thump(w, p, 6 + i * 4, p, me); puffs(w, p.x, p.t + p.h, m.a, .8, 6, 130, 14); }));
        } };
});
export const luckForFriend = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = beside(w), s = Math.sign(p.x - me.x) || 1, R = 21 * k, COME = [40, 620], FLICK = [980, 1380], HIT = 1380, AIR = [1380, 1940], ROLL = [1940, 2560], END = 2820, do1 = once(), far = w.view.l + (s > 0 ? w.view.w + 50 * k : -50 * k), IRON = ['#aab4c2', '#616b7a', '#363d48', '#ffb3a6'], GOOD = ['#fff1c4', '#dba94f', '#9a6a28', '#3a230c'], x0 = p.x, y0 = p.y, hot = (t) => both(part(t, HIT, HIT + 260)), col = (t) => (hot(t) < .5 ? IRON : GOOD);
    return { ms: END, begin() { press(S, me.el, .3); go(w, me, 900, 1800, (t) => ({ y: 4 * k * hump(t, 900, FLICK[0]) - 7 * k * hump(t, FLICK[0], FLICK[0] + 220) }), 40); if (p.el !== me.el)
            go(w, p, 560, END, (t) => ({ y: 4 * k * shocks(t, [COME[1], AIR[1]], 90) + 3 * k * stay(t, COME[1], COME[1] + 80, HIT, HIT + 60), r: s * 1.4 * stay(t, COME[1], COME[1] + 100, HIT, HIT + 80) }), 70); }, step(t) {
            let x = x0, y = y0, a = 0, n = '1';
            const c = part(t, ...COME), u = part(t, ...AIR), o = part(t, ...ROLL);
            if (t < COME[1]) {
                x = mix(far, x0, out(c, 1.7));
                y = mix(p.t - 30 * k, y0, c) - Math.abs(Math.sin(c * Math.PI * 2.5)) * 26 * k * (1 - c);
                a = (x - x0) / R;
                n = c > .8 ? '1' : String(1 + Math.floor(t / 60) * 7 % 20);
            }
            else if (t >= HIT) {
                y = y0 - Math.sin(u * Math.PI) * 74 * k;
                a = s * u * 11;
                n = String(1 + Math.floor((t - HIT) / 55) * 7 % 20);
                if (o > 0) {
                    x = x0 + s * inn(o, 1.5) * (Math.abs(far - x0) + 30 * k);
                    y = y0 - Math.abs(Math.sin(o * Math.PI * 2)) * 16 * k * (1 - o);
                    a = s * 11 + (x - x0) / R;
                }
            }
            if (t > COME[0] && o < 1) {
                shade(w.lo, x, y0 + R * .7, R * .8, R * .3, .5);
                if (u > 0 && o < .4)
                    F.light(w.lo, x, y, R * 3, .4 * Math.sin(Math.min(1, u) * Math.PI), '255, 214, 120');
                at(g, x, y, 0, 1, 1, () => d20(g, R, a, n, col(t)));
            }
            const q = part(t, ...FLICK), f2 = part(t, HIT, HIT + 620);
            if (q > 0 && f2 < 1) {
                const X = q < 1 ? mix(me.x, x0 - s * R, q) : x0 - s * R - s * 90 * k * f2, Y = q < 1 ? mix(me.t, y0, q) - Math.sin(q * Math.PI) * 70 * k : y0 - Math.sin(f2 * Math.PI) * 46 * k + 90 * k * f2;
                g.save();
                g.globalAlpha = 1 - part(f2, .7, 1);
                at(g, X, Y, .3 * s, 1, 1, () => coin(g, 11 * k, t / 34, METAL.gold));
                g.restore();
                if (often(.8))
                    F.spark(X, Y, rnd(-20, 20), rnd(-10, 30), 'gold', { life: .35 });
            }
            do1('flick', t >= FLICK[0], () => fan(w, me.x, me.t, -Math.PI / 2, .8, 9, 220, 'gold'));
            do1('come', t >= COME[1], () => thump(w, p, 5, p));
            do1('hit', t >= HIT, () => { thump(w, p, 10, p); fan(w, x0 - s * R, y0, s > 0 ? Math.PI : 0, 1.5, 24, 340, 'gold'); });
        } };
});
export const fearRoar = timed((w) => {
    const { F, hi: g, me, k } = w, IN1 = [60, 480], IN2 = [640, 1160], ROAR = [1400, 2260], END = 3300, do1 = once(), firm = stood(w), list = cards(w), breath = (t) => .5 * hump(t, IN1[0], IN1[1] + 160) + stay(t, IN2[0], IN2[1], ROAR[0], ROAR[0] + 90), roar = (t) => stay(t, ROAR[0], ROAR[0] + 80, ROAR[1] - 260, ROAR[1]), R0 = Math.hypot(w.view.w, w.view.h) * .8;
    return { ms: END, begin() { go(w, me, 0, END, (t) => { const b = breath(t), r = roar(t); return { x: shiver(t, 60) * 2.6 * k * r, y: -6 * k * b + 5 * k * r, sx: 1 + .035 * b + .05 * r, sy: 1 + .15 * b - .08 * r, r: shiver(t, 46) * .7 * r }; }, 150); for (const p of list) {
            const dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 1, T = ROAR[0] + d / (.9 * k), q = Math.max(.35, 1 - d / (420 * k)) * (firm ? .4 : 1);
            go(w, p, IN2[0], END, (t) => { const pull = stay(t, IN2[0] + 100, IN2[1], ROAR[0], ROAR[0] + 60), push = out(part(t, T, T + 180), 2) * (1 - both(part(t, firm ? T + 240 : 2560, firm ? T + 640 : END - 40))), z = push * (firm ? .3 : 1); return { x: dx / d * (17 * k * q * push - 3 * k * pull) + shiver(t + d, 44) * 2 * k * z, y: dy / d * (11 * k * q * push - 2 * k * pull) + shiver(t + d * 2, 38) * 1.3 * k * z, r: Math.sign(dx || 1) * 2.6 * q * push + shiver(t + d, 50) * .8 * z, sy: 1 - .04 * z }; }, 120);
            if (!firm)
                tone(w, p, T, END, 'brightness(.72) saturate(.5)', .1, .6);
        } }, step(t) {
            const pull = Math.max(.6 * hump(t, IN1[0], IN1[1]), stay(t, IN2[0], IN2[0] + 200, IN2[1] - 60, IN2[1]));
            if (pull > .1 && often(2.4 * pull)) {
                const a = rnd(0, TAU), d = rnd(80, 190) * k, x = me.x + Math.cos(a) * d * 1.3, y = me.y + Math.sin(a) * d, v = rnd(1.5, 2.2);
                F.puff('dust', x, y, (me.x - x) * v, (me.y - y) * v, rnd(10, 16) * k, 3 * k, .52, { a: .55 });
            }
            const r = roar(t);
            for (const T of [ROAR[0], ROAR[0] + 330]) {
                const u = part(t, T, T + 640);
                if (u <= 0 || u >= 1)
                    continue;
                const D = me.w * .5 + R0 * .8 * u ** .9, sp = 260 * (1 - u) + 60;
                for (let i = 0; i < 6; i++) {
                    const a = rnd(0, TAU), X = me.x + Math.cos(a) * D, Y = me.y + Math.sin(a) * D * .85;
                    if (X > w.view.l - 20 && X < w.view.l + w.view.w + 20)
                        F.puff('dust', X, Y, Math.cos(a) * sp, Math.sin(a) * sp * .85 - 20, 10 * k, rnd(24, 40) * k, rnd(.35, .6), { a: .6 * (1 - u * .6) });
                }
            }
            if (r > .2)
                for (let i = 0; i < 4; i++) {
                    const a = rnd(0, TAU), v = rnd(220, 520);
                    F.puff('dust', me.x + Math.cos(a) * me.w * .4, me.y + Math.sin(a) * me.h * .5, Math.cos(a) * v, Math.sin(a) * v * .75, 6 * k, rnd(20, 36) * k, rnd(.4, .8), { a: .7 });
                }
            do1('roar', t >= ROAR[0] + 30, () => { thump(w, me, 14, ...list); });
        } };
});
export const edgeOn = timed((w) => {
    const { S, F, hi: g, me, k } = w, up = lift(w, me), TURN = [120, 1000], GONE = [1240, 1420], SHOW = [2060, 2180], BACK = [2180, 2700], END = 2820, do1 = once(), side = me.x > w.view.x ? -1 : 1;
    const ang = (t) => (t < TURN[1] ? inn(part(t, ...TURN), 1.5) * Math.PI * 1.5 : t < BACK[0] ? Math.PI * 1.5 : Math.PI * (1.5 + .5 * out(part(t, ...BACK), 2.2)));
    return { ms: END, step(t) {
            do1('up', true, () => up.up());
            const a = ang(t), c = Math.cos(a), th = Math.abs(Math.sin(a)), seen = 1 - both(part(t, ...GONE)) * (1 - both(part(t, ...SHOW))), lift1 = 9 * k * stay(t, 40, 260, 2560, END - 30), y = -lift1;
            if (up.off)
                return;
            shade(w.lo, me.x, me.y, me.w / 2 * Math.max(.04, Math.abs(c)), me.h * .46, .45 * seen * lift1 / (9 * k));
            if (Math.abs(c) > .03) {
                up.draw({ y, sx: Math.max(.02, Math.abs(c)), sy: 1 + .03 * th }, seen);
                if (c < 0) {
                    g.fillStyle = `rgba(16, 12, 26, ${.55 * seen})`;
                    g.beginPath();
                    g.roundRect(me.x - me.w / 2 * Math.abs(c), me.t + y, me.w * Math.abs(c), me.h, 6);
                    g.fill();
                }
            }
            if (th > .15) {
                const W = 4.4 * k * th, x = me.x + side * me.w / 2 * c;
                g.save();
                g.globalAlpha = seen;
                g.beginPath();
                g.roundRect(x - W / 2, me.t + y - 1, Math.max(1.2, W * mix(1, .3, part(t, TURN[1], GONE[0])) * (t > BACK[0] ? 1 : 1)), me.h + 2, 1.5);
                const l = g.createLinearGradient(0, me.t, 0, me.t + me.h);
                l.addColorStop(0, '#fff4da');
                l.addColorStop(.5, '#c9a86a');
                l.addColorStop(1, '#6d5630');
                g.fillStyle = l;
                g.fill();
                g.restore();
            }
            if (t > TURN[0] + 200 && t < TURN[1] && often(.9))
                F.puff('dust', me.x + rnd(-.4, .4) * me.w, me.t + me.h, rnd(-90, 90), rnd(-30, 10), 4 * k, rnd(10, 18) * k, .45, { a: .5 });
            do1('gone', t >= GONE[0], () => { for (let i = 9; i--;)
                F.spark(me.x, me.t + rnd(0, 1) * me.h, rnd(-26, 26), rnd(-14, 14), 'fey', { life: rnd(.3, .6), fall: 0 }); });
            do1('show', t >= SHOW[0], () => fan(w, me.x, me.y, -Math.PI / 2, .5, 8, 130, 'fey'));
            do1('home', t >= END - 40, () => up.down(.5));
            void S;
        } };
});
export const fireRiver = timed((w) => {
    const { F, hi: g, lo, me, k } = w, RUN = [80, 1000], BURN = [900, 1160], COOL = [2280, 2860], END = 3080, do1 = once(), M = 8 * k, n = 90, list = cards(w).filter((p) => Math.hypot(p.x - me.x, p.y - me.y) < 210 * k), box = { l: me.l - M, t: me.t - M, w: me.w + M * 2, h: me.h + M * 2 };
    const path = (q) => { const u = q * .5, N = Math.max(2, Math.ceil(n * u)); return [1, -1].map((s) => Array.from({ length: N + 1 }, (_, i) => { const v = s * u * i / N, [x, y] = rim(box, v + .985); return ([x + Math.sin(v * 70) * 1.4 * k, y + Math.cos(v * 58) * 1.4 * k]); })); };
    return { ms: END, begin() { go(w, me, 0, END, (t) => ({ y: 1.4 * k * shiver(t, 40) * stay(t, RUN[0], RUN[0] + 200, COOL[0], COOL[1]) - 2 * k * stay(t, BURN[0], BURN[1], COOL[0], COOL[1]) }), 90); tone(w, me, RUN[0], END, 'brightness(1.3) sepia(.4) saturate(1.7)', .32, .7); for (const p of list) {
            const dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 1;
            go(w, p, BURN[0], END, (t) => { const q = stay(t, BURN[0], BURN[1] + 60, COOL[0], COOL[1]); return { x: dx / d * 9 * k * q, y: dy / d * 9 * k * q + shiver(t + d, 26) * .7 * k * q, r: Math.sign(dx || 1) * 1.2 * q }; }, 60);
        } }, step(t) {
            const q = both(part(t, ...RUN)), cool = both(part(t, ...COOL)), f = stay(t, BURN[0], BURN[1], COOL[0] - 100, COOL[0] + 340), a = 1 - part(t, COOL[1] - 200, END - 30);
            if (q <= 0)
                return;
            F.light(lo, me.x, me.y, me.w * .95, .55 * q * (1 - cool), '255, 110, 36');
            shades(w, me.x, me.y, 9 * k * f, .22 * f, 230 * k);
            const arms = path(q);
            g.save();
            g.lineCap = g.lineJoin = 'round';
            g.globalAlpha = a;
            for (const [W, c, b] of ([[15, '#17100f', 1], [11.5, '#5a1a10', 1], [8.6, '#e2491a', 1 - cool], [5, '#ff9a34', 1 - cool]]))
                for (const l of arms) {
                    g.globalAlpha = a * b;
                    poly(g, l);
                    g.strokeStyle = c;
                    g.lineWidth = W * k;
                    g.stroke();
                }
            g.globalAlpha = a * (1 - .6 * cool);
            for (const l of arms) {
                g.lineCap = 'butt';
                g.setLineDash([5 * k, 17 * k]);
                g.lineDashOffset = -t * .055 * k;
                poly(g, l);
                g.strokeStyle = '#6b1d10';
                g.lineWidth = 3.4 * k;
                g.stroke();
                g.setLineDash([8 * k, 13 * k]);
                g.lineDashOffset = -t * .09 * k;
                poly(g, l);
                g.strokeStyle = '#ffe9a0';
                g.lineWidth = 1.9 * k * (1 - cool);
                g.stroke();
                g.setLineDash([]);
            }
            g.restore();
            if (f > 0) {
                const h = 34 * k * f, X0 = box.l, X1 = box.l + box.w, B = box.t + box.h;
                blaze(g, [X0 - 4 * k, box.t + 2 * k], [X1 + 4 * k, box.t + 2 * k], h, t);
                g.save();
                g.globalAlpha = .92;
                blaze(g, [X0 - 4 * k, B + 3 * k], [X1 + 4 * k, B + 3 * k], h * .52, t + 500);
                g.restore();
                if (often(1.6)) {
                    const [x, y] = rim(box, rnd(0, 1));
                    F.puff('fire', x, y, rnd(-16, 16), rnd(-130, -60), 6 * k, rnd(12, 20) * k, rnd(.25, .5), { a: .75 });
                }
                if (often(.9)) {
                    const [x, y] = rim(box, rnd(0, 1));
                    F.spark(x, y, rnd(-30, 30), rnd(-200, -80), 'fire', { life: rnd(.5, .9), fall: -60 });
                }
            }
            if (q < 1)
                for (const l of arms) {
                    const [x, y] = l[l.length - 1];
                    fan(w, x, y, -Math.PI / 2, 1.4, 1, 190, 'fire');
                }
            do1('close', t >= RUN[1] - 20, () => { const [x, y] = arms[0][arms[0].length - 1]; thump(w, me, 11, me); fan(w, x, y, -Math.PI / 2, 1.8, 26, 360, 'fire'); });
            if (cool > .1 && t < END - 200 && often(.8)) {
                const [x, y] = rim(box, rnd(0, 1));
                F.puff('fog', x, y, rnd(-10, 10), rnd(-70, -30), 5 * k, rnd(14, 22) * k, rnd(.4, .8), { a: .35 });
            }
        } };
});
export const WAYS = {
    'charger-shove': [chargeShove, 2860], 'defensive-duelist-parry': [duelParry, 2820], 'grappler-pin': [pinDown, 2860], 'grappler-hold': [pinHold, 2940], 'healer-raise': [reviveNext, 3160], 'inspiring-leader-speech': [standard, 3200],
    'lucky-pre': [luckyShoe, 2800], 'shield-master-shove': [shieldPush, 2820], 'shield-master-evade': [shieldEvade, 2960], 'tavern-brawler-grab': [tavernGrab, 2900], 'bountiful-luck': [luckForFriend, 2820], 'dragon-fear-roar': [fearRoar, 3300], 'fade-away': [edgeOn, 2820], 'flames-of-phlegethos': [fireRiver, 3080],
};
