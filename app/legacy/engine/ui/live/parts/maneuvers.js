// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/maneuvers.js
import { both, clamp, inn, mix, out, part, press, rnd } from '../kit.js';
import { tug } from '../holds/world.js';
import { foe, round } from '../holds/first.js';
import { other } from '../ways.js';
import { timed, times } from './circle1-draw.js';
import { axe, spear } from './ranger-draw.js';
import { hand } from './rogue-draw.js';
import { cards, dust, go, near, roomy } from './spells3a-kit.js';
import { arrow, jolt, lay, reach } from './fighter-draw.js';
import { fan, hop01, lift, thump } from './fighter-kit.js';
import { at, banner, bramble, DARK, ink, TAU } from './maneuvers-draw.js';
const from = (w, t, p, T0, T1, f, n = 30) => go(w, p, Math.max(0, T0 - t), Math.max(0, T0 - t) + T1 - T0, (z) => f(z + T0 - Math.max(0, T0 - t)), n);
function spike(w, t, T, OUT, x, y, a, L) {
    if (t < T - 170 || t > OUT + 200)
        return;
    const far = reach(x - w.view.l, y - w.view.t, a, L), D = t < T ? (1 - part(t, T - 170, T)) * far : inn(part(t, OUT, OUT + 200), 1.6) * far, sh = t < T ? 0 : .12 * jolt(t, T, 110, 13);
    at(w.hi, x - Math.cos(a) * D, y - Math.sin(a) * D, a + sh, 1, 1, () => spear(w.hi, L, 5.6 * w.k));
}
export const commandersStrike = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 125), q = cards(w).filter((x) => x.el !== p.el).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] || p, b = lift(w, p), m = Math.sign(p.x - me.x) || 1;
    const H = clamp(me.t - w.view.t + me.h * .4, 62 * k, 112 * k), UP = 230, POINT = 470, HIT = 760, HOME = 1080, DOWN = 1060, END = 1290, D = Math.hypot(q.x - p.x, q.y - p.y) || 1, X = (q.x - p.x) / D, Y = (q.y - p.y) / D, run = q.el === p.el ? 0 : D * .55;
    let up = false, hit = false, home = false, order = false;
    return { ms: END, begin() { press(S, me.el, .5); }, step(t) {
            const rise = out(part(t, 40, UP), 1.8), aim = out(part(t, POINT - 90, POINT + 40), 2.2) * (1 - both(part(t, HIT + 120, DOWN))), back = -.34 * hop01(t, [UP + 40, POINT - 40]), fall = inn(part(t, DOWN, END - 40), 1.5), a = m * (back + 1.02 * aim) + .04 * Math.sin(t / 90), y = me.t + 4 + (1 - rise + fall) * H * 1.3;
            if (rise > 0 && fall < 1) {
                g.save();
                if (rise < 1 || fall > 0) {
                    g.beginPath();
                    g.rect(w.view.l - 50, w.view.t - 50, w.view.w + 100, me.t + 5 - w.view.t + 50);
                    g.clip();
                }
                at(g, me.x - m * me.w * .12, y, a, m, 1, () => banner(g, H, t, 1 - rise * (1 - .5 * fall)));
                g.restore();
            }
            if (!order && t >= POINT) {
                order = true;
                press(S, me.el, .7);
                for (let i = 16; i--;)
                    F.puff('dust', me.x + m * H * .8, me.t - H * .3, m * rnd(60, 280), rnd(-40, 60), 5 * k, rnd(12, 22) * k, rnd(.25, .45), { a: .7 });
            }
            if (!run) {
                if (order && !hit) {
                    hit = true;
                    tug(S, p.el, 0, -12 * k, 420, 2);
                }
                return;
            }
            if (!up && t >= POINT + 30) {
                up = true;
                b.up();
            }
            if (up && !home) {
                const c = part(t, POINT + 30, POINT + 120), f = inn(part(t, POINT + 120, HIT), 1.7), r = both(part(t, HIT + 60, HOME)), d = (-10 * k * Math.sin(c * Math.PI * .5) * (1 - f) + run * f) * (1 - r), arc = Math.sin(Math.max(f * (1 - r), 0) * Math.PI * .5) * 16 * k * (t < HIT ? 1 - f * .7 : 1 - r);
                for (let i = 1; i < 4; i++)
                    if (f > 0 && f < 1)
                        b.draw({ x: X * d * (1 - i * .16), y: Y * d * (1 - i * .16) - arc, r: X * 7 * f }, .2 - i * .05);
                b.draw({ x: X * d, y: Y * d - arc, r: Math.sign(X || 1) * 8 * f * (1 - r), sx: 1.03, sy: 1.03 });
            }
            if (!hit && t >= HIT) {
                hit = true;
                const x = p.x + X * (run + p.w * .4 * Math.abs(X)), v = p.y + Y * (run + p.h * .5 * Math.abs(Y));
                thump(w, q, 12, p, me);
                from(w, t, q, HIT, HIT + 420, (z) => { const j = jolt(z, HIT, 120, 30); return { x: X * 20 * k * j, y: Y * 20 * k * j, r: Math.sign(X || 1) * 5 * j }; }, 40);
                fan(w, x, v, Math.atan2(Y, X), 1.2, 40, 560);
            }
            if (up && !home && t >= HOME) {
                home = true;
                b.down(.6);
                dust(w, p.x, p.t + p.h, p.w * .4, 8);
            }
        } };
});
export const evasiveFootwork = timed((w) => {
    const { S, F, me, k } = w, b = lift(w, me), L = 128 * k, a = 1.05, T = [330, 590, 850], HOME = 1130, END = 1330, room = Math.min(me.w * .62, 96 * k), edge = (x) => clamp(x, w.view.l + me.w * .5 - me.x, w.view.l + w.view.w - me.w * .5 - me.x), l = edge(-room), r = edge(room), far = Math.abs(l) > Math.abs(r) ? l : r, near0 = far === l ? r : l, did = [false, false, false];
    let home = false;
    const stand = ([[0, 0], [far, -4 * k], [Math.abs(near0) > 20 ? near0 : -far * .4, 3 * k], [0, -me.h * .9]]), pose = (t) => { let x = 0, y = 0, tilt = 0; for (let i = 0; i < 4; i++) {
        const at0 = i < 3 ? T[i] - 130 : HOME - 190, q = part(t, at0, at0 + (i < 3 ? 150 : 190));
        if (q <= 0)
            break;
        const to = i < 3 ? stand[i + 1] : [0, 0], e = i < 3 ? out(q, 2.2) : inn(q, 1.6), x0 = stand[Math.min(i, 3)][0], y0 = stand[Math.min(i, 3)][1];
        x = mix(x0, to[0], e);
        y = mix(y0, to[1], e) - Math.sin(q * Math.PI) * 10 * k;
        tilt = Math.sin(q * Math.PI) * Math.sign(to[0] - x0 || 1) * 9;
    } return { x, y, r: tilt }; };
    return { ms: END, begin() { b.up(); }, step(t) {
            T.forEach((z, i) => { const x = me.x + stand[i][0] + (i ? 0 : -6 * k), y = me.y + stand[i][1] + me.h * .1; spike(w, t, z, z + 330, x, y, a - i * .12, L); if (!did[i] && t >= z) {
                did[i] = true;
                thump(w, { ...me, x, y }, 5, me);
                fan(w, x, y, -Math.PI / 2, 1.3, 16, 300);
                for (let j = 5; j--;)
                    F.shard(x, y, rnd(-160, 160), rnd(-180, 0), rnd(2, 4) * k, ['#e8d8bc', '#8b7355', '']);
            } });
            if (b.off)
                return;
            const q = pose(t);
            if (Math.abs(q.r) > 2.5)
                for (let i = 1; i < 4; i++) {
                    const o = pose(t - i * 18);
                    b.draw(o, .2 - i * .05);
                }
            b.draw({ ...q, sx: 1.03, sy: 1.03 });
            if (Math.abs(q.r) > 4)
                for (let i = times(.7); i--;)
                    F.puff('dust', me.x + q.x - Math.sign(q.r) * me.w * .3, me.y + me.h * .5 + q.y, -q.r * rnd(6, 16), rnd(-40, 0), 5 * k, rnd(11, 19) * k, rnd(.25, .45), { a: .8 });
            if (!home && t >= HOME) {
                home = true;
                b.down(.6);
                dust(w, me.x, me.t + me.h, me.w * .4, 10);
            }
        } };
});
export const feint = timed((w) => {
    const { S, hi: g, me, k } = w, p = foe(w, 130), b = lift(w, me), m = Math.sign(p.x - me.x) || (p.x > w.view.l + w.view.w / 2 ? -1 : 1), REAL = 640, HOME = 960, END = 1100, solid = p.x - m * (p.w * .5 + me.w * .32), near0 = clamp(solid, w.view.l + me.w * .5, w.view.l + w.view.w - me.w * .5), shy = Math.abs(near0 - solid) > 20 ? Math.sign(p.y - me.y) * (p.h * .5 + me.h * .25) : 0, beyond = clamp(p.x + m * (p.w * .5 + me.w * .3), w.view.l + me.w * .5, w.view.l + w.view.w - me.w * .5);
    let hit = false, home = false, guard = false;
    return { ms: END, begin() { b.up(); }, step(t) {
            if (b.off)
                return;
            const f = inn(part(t, 90, 330), 1.5), fade = part(t, 330, 560), dx = near0 - me.x, dy = p.y - me.y, fy = dy - shy;
            if (f > 0 && fade < 1)
                for (let i = 0; i < 3; i++)
                    b.draw({ x: dx * Math.max(0, f - i * .1) * .92 + m * fade * 14, y: fy * Math.max(0, f - i * .1) * .92, r: m * 8 * f, sx: 1 + fade * .1, sy: 1 + fade * .1 }, (.62 - i * .2) * (1 - fade));
            if (!guard && t >= 270 && p.el !== me.el) {
                guard = true;
                from(w, t, p, t, 900, (z) => { const u = out(part(z, 270, 400), 2) * (1 - both(part(z, REAL + 160, 900))), j = jolt(z, REAL, 120, 28); return { x: m * ((shy ? 0 : 8) * u - 16 * j) * k, y: -Math.sign(shy) * 7 * k * u, r: -m * 7 * u - m * 5 * j }; }, 50);
            }
            const c = part(t, 60, 260), e = part(t, 260, REAL), u = e * e * (3 - 2 * e), back = both(part(t, REAL + 60, HOME)), way = (v) => { const s = p.y >= me.y ? -1 : 1, x0 = me.x, y0 = me.y, my = (me.y + p.y) / 2 + s * (Math.abs(dy) * .5 + p.h * 1.25), mx = p.x + m * p.w * .2, q = 1 - v; return ([x0 * q * q + 2 * mx * q * v + beyond * v * v, y0 * q * q + 2 * my * q * v + (p.y + (p.y === me.y ? 0 : 0)) * v * v]); }, [x, y] = way(u * (1 - back));
            for (let i = 1; i < 4; i++)
                if (e > .1 && e < 1) {
                    const [ox, oy] = way(Math.max(0, u - i * .05));
                    b.draw({ x: ox - me.x, y: oy - me.y, r: 0 }, .2 - i * .05, g);
                }
            b.draw({ x: x - me.x, y: y - me.y, r: -m * 8 * u * (1 - back), sx: 1 + .04 * c, sy: 1 - .16 * hop01(t, [60, 300]) });
            if (!hit && t >= REAL) {
                hit = true;
                thump(w, p, 6, me);
                fan(w, p.x + m * p.w * .5, p.y, m > 0 ? Math.PI : 0, 1, 26, 420);
            }
            if (!home && t >= HOME) {
                home = true;
                b.down(.4);
            }
        } };
});
const aslant = (w, far) => cards(w).filter((p) => Math.abs(p.x - w.me.x) > w.me.w * .45 && Math.abs(p.y - w.me.y) > w.me.h * 1.2).sort((a, b) => Math.abs(Math.hypot(a.x - w.me.x, a.y - w.me.y) - far) - Math.abs(Math.hypot(b.x - w.me.x, b.y - w.me.y) - far))[0] || foe(w, far);
export const lungingAttack = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = aslant(w, 175 * k), b = lift(w, me), D = Math.hypot(p.x - me.x, p.y - me.y) || 1, X = (p.x - me.x) / D, Y = (p.y - me.y) / D, a = Math.atan2(Y, X), cx = me.x - Math.sign(X || 1) * me.w / 2, cy = me.y - Math.sign(Y || 1) * me.h / 2, own = Math.abs(X) * me.w + Math.abs(Y) * me.h, side = Math.min(p.w * .5 / Math.max(.01, Math.abs(X)), p.h * .5 / Math.max(.01, Math.abs(Y))), FULL = clamp(((p.x - cx) * X + (p.y - cy) * Y - side) / own, 1.2, 2.6), HIT = 420, HOLD = 560, HOME = 760, END = 960;
    let hit = false, home = false, foot = false;
    return { ms: END, begin() { b.up(); }, step(t) {
            if (b.off || !b.img)
                return;
            const c = hop01(t, [0, 210]), q = inn(part(t, 170, HIT), 1.6), back = part(t, HOLD, HOME), s = t < HOLD ? mix(1 - .12 * c, FULL, q) : 1 + (FULL - 1) * (1 - inn(back, 1.7)), thin = s > 1 ? 1 / Math.sqrt(s) : 1;
            g.save();
            g.translate(cx, cy);
            g.rotate(a);
            g.scale(s, mix(1, thin, .75));
            g.rotate(-a);
            g.translate(-cx, -cy);
            lay(g, b.img.own, me, {});
            g.restore();
            if (!foot && t >= 190) {
                foot = true;
                press(S, me.el, .4);
                dust(w, cx + X * 10 * k, me.t + me.h, me.w * .22, 14);
            }
            if (!hit && t >= HIT) {
                hit = true;
                const x = p.x - X * side, y = p.y - Y * side;
                if (p.el !== me.el)
                    tug(S, p.el, X * 13 * k, Y * 13 * k, 420, 4 * Math.sign(X || 1));
                thump(w, { ...p, x, y }, 5, me, p);
                fan(w, x, y, a, .8, 30, 520);
            }
            if (!home && t >= HOME) {
                home = true;
                b.down(0);
                from(w, t, me, HOME, END, (z) => { const j = .13 * jolt(z, HOME, 60, 22); return { sx: 1 - j * Math.abs(X), sy: 1 - j * Math.abs(Y) }; }, 24);
            }
        } };
});
export const rally = timed((w) => {
    const { S, F, hi: g, me, k } = w, all = near(w, me, 8), BEAT = [230, 520, 760, 860, 1010], POW = [.55, .75, .7, .8, 1.3], END = 1430, L = 86 * k, sx = [me.x - me.w * .24, me.x + me.w * .24];
    let n = 0;
    return { ms: END, begin() { }, step(t) {
            while (n < BEAT.length && t >= BEAT[n]) {
                const i = n++, z = POW[i], x = i === 4 ? me.x : sx[i % 2];
                press(S, me.el, z);
                F.light(w.lo, x, me.y, 90 * k, .3 * z, '255, 206, 130');
                for (let j = Math.round(9 * z); j--;)
                    F.puff('dust', x + rnd(-14, 14) * k, me.t + 3, rnd(-120, 120), rnd(-120, -20), 4 * k, rnd(9, 16) * k, rnd(.25, .45), { a: .7 });
                for (const p of all) {
                    const d = Math.hypot(p.x - me.x, p.y - me.y), H = 15 * k * z * Math.max(.45, 1 - d / 700), T0 = t + d * .42;
                    from(w, t, p, T0, T0 + 250 + 60 * z, (v) => { const q = part(v, T0, T0 + 250 + 60 * z); return { y: -Math.sin(Math.min(1, q * 1.25) * Math.PI) * H, r: (p.x > me.x ? 1 : -1) * Math.sin(q * Math.PI) * 1.8 * z, sy: 1 - .05 * hop01(q, [.8, 1]) }; }, 20);
                }
                if (i === 4)
                    for (const p of all)
                        for (let j = 5; j--;)
                            F.spark(p.x + rnd(-.45, .45) * p.w, p.t + rnd(0, 6), rnd(-60, 60), rnd(-300, -80), 'gold', { life: rnd(.4, .8), fall: 260 });
            }
            const come = out(part(t, 0, 170), 2), off = inn(part(t, 1090, 1390), 1.5);
            if (off >= 1)
                return;
            for (const d of [0, 1]) {
                let lifted = 1;
                BEAT.forEach((T, i) => { if (i !== 4 && i % 2 !== d)
                    return; lifted = Math.min(lifted, t < T ? inn(clamp((T - t) / 110), .8) : out(clamp((t - T) / 120), 1.6)); });
                const m = d ? 1 : -1, x = mix(sx[d], me.x + m * 16 * k, part(t, 890, 1000)), y = me.t + 7 * k - lifted * 40 * k - (1 - come) * (me.t - w.view.t + 60) * .8 - off * 200 * k, a = -Math.PI / 2 + m * (.62 + .34 * lifted);
                at(g, x, y, a, 1, 1, () => { g.beginPath(); g.roundRect(0, -3 * k, L, 6 * k, 3 * k); ink(g, '#c89a5e', 1.6, DARK); g.beginPath(); g.ellipse(0, 0, 12 * k, 11 * k, 0, 0, TAU); ink(g, '#f0e2c6', 1.8, DARK); g.beginPath(); g.arc(0, 0, 10 * k, 1.9, 3.6); g.strokeStyle = '#b79a6c'; g.lineWidth = 3 * k; g.stroke(); g.fillStyle = '#a8323a'; for (const z of [.17, .24])
                    g.fillRect(L * z, -3 * k, L * .035, 6 * k); });
            }
        } };
});
export const baitAndSwitch = timed((w) => {
    const { S, F, me, k } = w, p = other(w, 130), A = lift(w, me), B = lift(w, p), cx = (me.x + p.x) / 2, cy = (me.y + p.y) / 2, HALF = 470, HIT = 640, GO = 800, HOME = 1210, END = 1370, solo = p.el === me.el, dir = me.x < p.x ? 1 : -1;
    let hit = false, home = false;
    const spin = (t) => dir * Math.PI * (both(part(t, 90, HALF)) + both(part(t, GO, HOME))), pos = (q, t) => { const s = spin(t), C = Math.cos(s), N = Math.sin(s), x = q.x - cx, y = q.y - cy, flat = 1 + .18 * Math.abs(N); return { x: cx + x * C - y * N * 1 - q.x, y: cy + (x * N * Math.min(1, 46 * k / Math.max(1, Math.abs(q.x - cx))) * 1 + y * C) * (Math.abs(x) > Math.abs(y) ? 1 : 1) - q.y, sx: flat, sy: flat }; };
    return { ms: END, begin() { A.up(); if (!solo)
            B.up(); }, step(t) {
            spike(w, t, HIT, 1010, cx, cy, 1.05, 130 * k);
            if (!hit && t >= HIT) {
                hit = true;
                thump(w, { ...me, x: cx, y: cy }, 8, me, p);
                fan(w, cx, cy, -Math.PI / 2, 1.3, 30, 420);
                for (let i = 8; i--;)
                    F.shard(cx, cy, rnd(-200, 200), rnd(-220, 0), rnd(2, 5) * k, ['#e8d8bc', '#8b7355', '']);
            }
            if (home)
                return;
            const fast = t > 90 && t < HALF || t > GO && t < HOME;
            const two = ([[A, me], [B, p]]);
            if (Math.sin(spin(t)) * dir < 0)
                two.reverse();
            for (const [b, q] of two) {
                if (b.off)
                    continue;
                if (fast)
                    for (let i = 1; i < 4; i++)
                        b.draw(pos(q, t - i * 17), .2 - i * .05);
                const o = pos(q, t), j = jolt(t, HIT, 110, 24);
                b.draw({ ...o, r: (q === me ? 1 : -1) * 6 * j, x: o.x + (q.x + o.x > cx ? 7 : -7) * j * k });
                if (fast && Math.random() < .5)
                    F.puff('dust', q.x + o.x, q.y + o.y + q.h * .5, rnd(-60, 60), rnd(-30, 0), 5 * k, rnd(11, 18) * k, rnd(.25, .4), { a: .7 });
            }
            if (t >= HOME) {
                home = true;
                A.down(.5);
                if (!solo)
                    B.down(.5);
                dust(w, me.x, me.t + me.h, me.w * .4, 8);
            }
        } };
});
export const quickToss = timed((w) => {
    const { S, F, hi: g, me, k } = w, m = me.x > w.view.l + w.view.w / 2 ? -1 : 1, s = 27 * k, H = clamp(me.t - w.view.t - 38 * k, 30 * k, 120 * k), CATCH = 560, WIND = 830, END = 1100, x0 = me.x + m * me.w * .16, y1 = me.t - 26 * k;
    let done = 0;
    return { ms: END, begin() { press(S, me.el, .5); }, step(t) {
            const q = part(t, 40, CATCH), wind = both(part(t, CATCH + 60, WIND)), off = inn(part(t, WIND + 60, END - 30), 1.5), grab = out(part(t, CATCH - 190, CATCH), 1.7), dip = t > CATCH ? 9 * k * jolt(t, CATCH, 90, 40) : 0;
            g.save();
            g.beginPath();
            g.rect(w.view.l - 60, w.view.t - 60, w.view.w + 120, me.t + 3 - w.view.t + 60);
            g.clip();
            const hx = x0 - m * wind * 14 * k, hy = y1 + dip + (1 - grab) * 70 * k + off * 110 * k, ax = mix(me.x - m * me.w * .2, hx, q), ay = q < 1 ? mix(me.t + 44 * k, y1, q) - Math.sin(q * Math.PI) * H : hy, turn = q < 1 ? -Math.PI / 2 + m * (q - 1) * TAU * 2 : -Math.PI / 2 - m * wind * .75;
            if (q > .05 && q < 1)
                for (const d of [.05, .025]) {
                    const u = Math.max(0, q - d);
                    g.globalAlpha = .2;
                    at(g, mix(me.x - m * me.w * .2, hx, u), mix(me.t + 44 * k, y1, u) - Math.sin(u * Math.PI) * H, -Math.PI / 2 + m * (u - 1) * TAU * 2, 1, m, () => { g.translate(s * .9, 0); axe(g, s); });
                    g.globalAlpha = 1;
                }
            at(g, ax, ay, turn, 1, m, () => { g.translate(s * .9, 0); axe(g, s); });
            if (grab > 0)
                at(g, hx, hy + 4 * k, -Math.PI / 2 - m * wind * .5, 1, m, () => hand(g, 15 * k, { curl: q < 1 ? .1 : .85, arm: 7 }));
            g.restore();
            if (!done && t >= CATCH) {
                done = 1;
                press(S, me.el, .7);
                fan(w, hx, hy, -Math.PI / 2, 1.4, 12, 220);
            }
            if (done === 1 && t >= END - 60) {
                done = 2;
                press(S, me.el, .35);
            }
            if (q < .1)
                for (let i = times(.6); i--;)
                    F.puff('dust', ax, me.t, rnd(-80, 80), rnd(-80, -10), 4 * k, rnd(9, 16) * k, rnd(.25, .4), { a: .7 });
        } };
});
export const banishingArrow = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = roomy(w, 40 * k, 130), b = lift(w, p), HIT = 230, GONE = 640, BACK = 1010, HOME = 1230, END = 1390, a = .98, L = 84 * k, C = Math.cos(a), N = Math.sin(a), far = reach(p.x - w.view.l, p.y - w.view.t, a, L);
    let hit = 0;
    return { ms: END, begin() { press(S, me.el, .5); }, step(t) {
            const d = (1 - part(t, HIT - 190, HIT)) * far, q = inn(part(t, HIT + 60, GONE), 1.4), r = out(part(t, BACK, HOME), 1.6), z = t < BACK ? 1 - q : r, spin = t < BACK ? q * 300 : (1 - r) * -160, glow = t < GONE ? q : t < BACK ? 1 - .5 * part(t, GONE, GONE + 200) : 1 - r;
            if (!hit && t >= HIT) {
                hit = 1;
                b.up();
                thump(w, p, 9, me);
                fan(w, p.x, p.y, a, 1.1, 24, 420, 'force');
            }
            if (t > HIT + 60 && t < HOME) {
                F.light(w.lo, p.x, p.y, 110 * k * (.4 + .6 * glow), .5 * glow, '150, 130, 255');
                g.save();
                g.translate(p.x, p.y);
                g.lineCap = 'round';
                for (let i = 0; i < 3; i++) {
                    g.rotate(TAU / 3);
                    g.beginPath();
                    for (let j = 0; j <= 16; j++) {
                        const u = j / 16, R = (6 + 62 * u * Math.max(.12, z)) * k, c = u * 2.6 - t / 90;
                        g.lineTo(Math.cos(c) * R, Math.sin(c) * R * .8);
                    }
                    g.strokeStyle = `rgba(222, 214, 255, ${.75 * glow})`;
                    g.lineWidth = 2.4 * k;
                    g.stroke();
                }
                g.restore();
                if (t < GONE)
                    for (let i = times(1.4); i--;) {
                        const c = rnd(0, TAU), v = rnd(.5, .9) * p.w;
                        F.spark(p.x + Math.cos(c) * v, p.y + Math.sin(c) * v * .7, -Math.cos(c) * 90, -Math.sin(c) * 90, 'force', { to: { x: p.x, y: p.y, k: 30 }, fall: 0, life: .4 });
                    }
            }
            if (!b.off && z > .02)
                b.draw({ sx: z, sy: z, r: spin });
            if (t > HIT - 190 && t < GONE) {
                const s = t < HIT ? 1 : 1 - q;
                if (s > .03)
                    at(g, p.x - C * d, p.y - N * d, a + (t < HIT ? 0 : spin * Math.PI / 180), s, s, () => arrow(g, L, 5.6 * k, ['#cfc4ff', '#ffffff', '#9a86f2', '#6a54d8']));
            }
            if (hit === 1 && t >= GONE) {
                hit = 2;
                fan(w, p.x, p.y, 0, Math.PI, 26, 260, 'force');
            }
            if (hit === 2 && t >= BACK) {
                hit = 3;
                for (let i = 22; i--;) {
                    const c = rnd(0, TAU);
                    F.spark(p.x, p.y, Math.cos(c) * rnd(80, 420), Math.sin(c) * rnd(80, 320), i % 3 ? 'force' : 'leaf', { life: rnd(.3, .6) });
                }
            }
            if (hit === 3 && t >= HOME) {
                hit = 4;
                b.down(.8);
                thump(w, p, 6, me);
            }
        } };
});
export const graspingArrow = timed((w) => {
    const { S, F, hi: g, me, k } = w, HIT = 220, TIGHT = 760, SINK = 940, END = 1190, a = .98, L = 84 * k, tx = me.l + me.w * .26, ty = me.t + 4, C = Math.cos(a), N = Math.sin(a), far = reach(tx - w.view.l, ty - w.view.t, a, L), q0 = .86;
    let hit = false, tight = false;
    const way = (j, u, pad) => { const m = j % 2 ? 1 : -1, e = round(me, q0 + m * u * (.72 + j * .05), pad + 2 * Math.sin(u * 14 + j * 2) * k), over = j > 1 ? Math.sin(Math.min(1, u * 1.15) * Math.PI) : 0, x = mix(tx, me.l + me.w * (m > 0 ? .96 : .5 + .4 * (j - 2.4)), u), y = mix(ty, me.t + me.h + 4, u); return [mix(e[0], x, over * .92), mix(e[1], y + Math.sin(u * 7 + j) * 5 * k, over * .92)]; };
    return { ms: END, begin() { }, step(t) {
            const d = (1 - part(t, HIT - 180, HIT)) * far, split = part(t, HIT, HIT + 170);
            if (t > HIT - 180 && split < 1) {
                g.globalAlpha = 1 - split;
                at(g, tx - C * d, ty - N * d, a + .1 * jolt(t, HIT, 100, 13), 1, 1 + split * 1.6, () => arrow(g, L * (1 - .4 * split), 5.6 * k));
                g.globalAlpha = 1;
            }
            if (!hit && t >= HIT) {
                hit = true;
                press(S, me.el, .8);
                thump(w, me, 6);
                for (let i = 10; i--;)
                    F.shard(tx, ty, rnd(-200, 120), rnd(-260, -40), rnd(2, 4.6) * k, ['#e6cfa0', '#a5753f', '']);
                fan(w, tx, ty, -Math.PI / 2, 1.2, 14, 280, 'leaf');
            }
            const sink = part(t, SINK, END - 20), hold = 5 * k * (1 - out(part(t, TIGHT, TIGHT + 80), 2)) + 1 + 2.4 * k * jolt(t, TIGHT, 80, 18);
            if (t > HIT + 40 && sink < 1)
                for (let j = 0; j < 4; j++) {
                    const grow = out(part(t, HIT + 40 + j * 40, TIGHT - 60 + j * 12), 1.35), n = Math.max(3, Math.round(30 * grow));
                    bramble(g, Array.from({ length: n + 1 }, (_, i) => way(j, i / n * grow, hold - sink * 6 * k)), 8.4 * k * (1 - .5 * sink), 1 - inn(sink, 1.4));
                }
            if (!tight && t >= TIGHT) {
                tight = true;
                from(w, t, me, TIGHT, TIGHT + 300, (z) => { const j = .08 * jolt(z, TIGHT, 90, 24); return { sx: 1 - j, sy: 1 - j * 1.5 }; }, 30);
                for (let i = 26; i--;) {
                    const [x, y, nx, ny] = round(me, rnd(0, 1), 2);
                    F.spark(x, y, nx * rnd(60, 260), ny * rnd(60, 260), i % 3 ? 'poi' : 'leaf', { life: rnd(.25, .5) });
                }
            }
        } };
});
export const WAYS = {
    'man-commanders-strike': [commandersStrike, 1300], 'man-evasive-footwork': [evasiveFootwork, 1340], 'man-feinting-attack': [feint, 1110], 'man-lunging-attack': [lungingAttack, 970],
    'man-rally': [rally, 1440], 'man-bait-and-switch': [baitAndSwitch, 1380], 'man-quick-toss': [quickToss, 1110], 'shot-banishing-arrow': [banishingArrow, 1400], 'shot-grasping-arrow': [graspingArrow, 1200],
};
