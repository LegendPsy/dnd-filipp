// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells6a-self.js
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { put } from '../lens.js';
import { often, timed, times } from './circle1-draw.js';
import { above, twin } from './spells5a-kit.js';
import { cards, css, dust, go, hump, near, on, rest } from './spells3a-kit.js';
import { seg } from './feats-kit.js';
import { CHUNK, FERN } from './feats-lens.js';
import { SPIKES } from './redo2-lens.js';
import { clear } from './redo2.js';
import { album, ready } from './redo2-rolls.js';
import { at, bake, boxIn, chips, crowd, hash, hold, inside, lay, once, plot, ring, smoke, spray, TAU } from './spells6a-kit.js';
import { CUMULUS, GLOBE, GYRE, JET, MEND, ROBE, SCALE, STRATA, VEIL, WINGS } from './spells6a-lens.js';
const drain = (w, o, c, n = 2) => { if (o <= 0 || o > 280)
    return; const { F, me, k } = w; for (let i = times(n); i--;) {
    const x = rnd(-.5, .5) * me.w, y = rnd(-.5, .5) * me.h;
    F.dot('s', me.x + x, me.y + y, x * rnd(.2, 1), y * rnd(.6, 2), { ramp: [[.4, '#ffffff'], [1, c]], r: rnd(1, 2.2) * k, life: .5, fall: 0, drag: 4, to: { x: w.c.x, y: w.c.y, k: 70 } });
} };
export const flame = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, UP = [120, 1080], FLARE = 1560, ms = 2560, one = once(), [x, y, W, H] = plot(w, me, 44 * k, 118 * k, 44 * k, 34 * k), q = clear(W, H, 150000), near4 = crowd(w, 5, 240);
    return { ms, begin() { press(S, me.el, .5); ready(ROBE); for (const p of near4)
            go(w, p, FLARE, FLARE + 620, (t) => { const d = Math.hypot(p.x - me.x, p.y - me.y) || 1, z = Math.sin(part(t, FLARE, FLARE + 620) * Math.PI) * Math.exp(-d / (260 * k)); return { x: (p.x - me.x) / d * 13 * k * z + Math.sin(t / 13) * z, y: (p.y - me.y) / d * 13 * k * z }; }); }, step(t, o) {
            const up = both(seg(t, UP)), pw = (1 + .42 * hump(t, FLARE - 60, FLARE + 520)) * (1 - inn(part(o, 0, 420), 1.3));
            F.light(lo, me.x, me.y, me.w * 1.05, .5 * up * pw, '255, 120, 40');
            if (pw > .02)
                put(g, ROBE, x, y, W, H, q(t), { B: boxIn(me, x, y), t: t / 1000 + 1, UP: up, PW: pw });
            if (often(.7 * up * pw))
                F.spark(me.x + rnd(-.5, .5) * me.w, me.t + rnd(-8, 4), rnd(-40, 40), rnd(-200, -80) * k, 'fire', { life: rnd(.4, .9), fall: -40 });
            one('on', t >= UP[1], () => { press(S, me.el, .7); spray(F, me.x, me.t, -Math.PI / 2, 1.2, 26, 260 * k, 'fire', { fall: -30 }); });
            one('flare', t >= FLARE, () => { for (let i = 26; i--;) {
                const a = rnd(0, TAU);
                F.puff('fire', me.x + Math.cos(a) * me.w * .5, me.y + Math.sin(a) * me.h * .5, Math.cos(a) * rnd(90, 300) * k, Math.sin(a) * rnd(60, 220) * k, 7 * k, rnd(16, 30) * k, rnd(.3, .55), { a: .9, add: true });
            } spray(F, me.x, me.y, 0, Math.PI, 40, 420 * k, 'fire'); });
            drain(w, o, '#ff9a3c');
        } };
});
export const ice = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, ms = 2620, GROW = 420, one = once(), N = 11, pics = { up: (null) }, [x, y, W, H] = plot(w, me, 150 * k, 130 * k, 150 * k, 130 * k), q = clear(W, H, 170000), slip = crowd(w, 6, 230);
    const all = Array.from({ length: N }, (_, i) => { const top = i < 5, j = top ? i : i - 5, n = top ? 5 : 6, u = (j + .5) / n + (hash(i) - .5) * .08, far = Math.abs(u - .5) * 2; return { i, top, x: (u - .5) * me.w * .96, h: (top ? mix(46, 26, far) : 20 + 24 * hash(i + 4)) * k, a: (u - .5) * (top ? .9 : .16), T: GROW + (top ? 0 : 420) + far * 330 + 70 * hash(i + 2) }; });
    return { ms, begin() {
            press(S, me.el, .5);
            ready(FERN);
            const a = album(SPIKES, N, N * 2, 24, 60, 2);
            all.forEach((c) => a.set(c.i, [c.i * 3 + 2, 0, 0, 0]));
            a.paint();
            pics.up = a;
            go(w, me, GROW, ms, (t) => { const z = both(part(t, GROW, 1300)); return { y: 4 * k * z, r: Math.sin(t / 17) * .5 * (1 - part(t, GROW, 1100)), sx: 1, sy: 1 - .02 * z }; });
            slip.forEach((p, i) => { const d = Math.hypot(p.x - me.x, p.y - me.y) || 1, T = 1150 + d * .9, s = i % 2 ? 1 : -1; go(w, p, T, T + 1150, (t) => { const u = part(t, T, T + 1150), z = Math.sin(u * Math.PI * 1.5) * (1 - u); return { x: s * 26 * k * z, r: s * 5 * Math.sin(u * Math.PI * 2) * (1 - u), y: 3 * z }; }, 50); });
        }, step(t, o) {
            const off = inn(part(o, 0, 380), 1.4), fr = out(part(t, 60, 1500), 1.6) * 148 * k, z = 1 - off;
            F.light(lo, me.x, me.y, me.w * .9, .3 * part(t, 100, 900) * z, '140, 206, 255');
            put(g, FERN, x, y, W, H, q(t), { C: [me.x - x, me.y - y], FR: fr, AL: .92 * z, S: 2 });
            for (const c of all) {
                const u = out(part(t, c.T, c.T + 260), 2.4) * z;
                if (u <= .02 || !pics.up)
                    continue;
                const w1 = c.h * .5;
                g.save();
                g.translate(me.x + c.x, (c.top ? me.t + 3 : me.t + me.h + 1) + 4 * k);
                g.rotate(c.a);
                if (!c.top)
                    g.scale(1, -1);
                pics.up.draw(g, c.i, -w1 / 2, -c.h * u, w1, c.h, u);
                g.restore();
                one(c.i, t >= c.T, () => { spray(F, me.x + c.x, c.top ? me.t : me.t + me.h, c.top ? -Math.PI / 2 : Math.PI / 2, .9, 5, 150 * k, 'ice'); if (c.i % 5 === 2)
                    press(S, me.el, .35); });
            }
            if (t < 1500 && often(.8))
                F.puff('fog', me.x + rnd(-.6, .6) * me.w, me.t + me.h * rnd(.2, 1.1), rnd(-50, 50), rnd(4, 26), 6 * k, rnd(16, 30) * k, rnd(.7, 1.2), { a: .4 });
            one('out', o > 0, () => { chips(F, me.x, me.t, 10, 220 * k, ['#eefaff', '#7db8de'], 4 * k); chips(F, me.x, me.t + me.h, 8, 200 * k, ['#eefaff', '#7db8de'], 4 * k); });
            drain(w, o, '#9ad4ff');
        } };
});
export const stone = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, ms = 2780, T = (i) => 300 + i * 135, HOP = 1640, SLAM = 1960, one = once(), s = clamp(me.h * .72, 34, 60) * k;
    const slots = [[-.5, .32], [.5, .32], [-.5, -.42], [.5, -.42], [-.2, .56], [.24, .56], [-.24, -.56], [.2, -.56]].map(([X, Y], i) => ({ i, X: X * me.w, Y: Y * me.h, x0: v.l + v.w * (X < 0 ? -.12 : 1.12), y0: v.t + v.h * (.55 + .5 * hash(i)), z: s * (.8 + .45 * hash(i + 3)), a: hash(i + 5) * 6 }));
    let pics = [];
    const pose = (t) => { let y = 0, r = 0; for (const c of slots) {
        const u = ring(t - T(c.i) - 260, 110, 40);
        y += c.Y > 0 ? -3 * u : 3 * u;
        r += (c.X > 0 ? 1.2 : -1.2) * u;
    } const up = hump(t, HOP, SLAM) ** .8, b = ring(t - SLAM, 170, 52); return { y: (y - 20 * up + 9 * b + 3 * part(t, SLAM, SLAM + 60)) * k, r: r + .8 * Math.sin(t / 24) * up, sy: 1 - .08 * Math.max(0, b), sx: 1 + .02 * Math.max(0, b) }; };
    return { ms, begin() { ready(STRATA); pics = slots.map((c) => bake('chunk', CHUNK, 64, 64, { S: c.i * 5 + 3, A: [c.a, c.a * .7, c.i], K: 0, t: 0 })); go(w, me, 200, ms, pose, 90); }, step(t, o) {
            const q = pose(t), off = inn(part(o, 0, 420), 1.3), arm = both(part(t, 700, 1500)) * (1 - off);
            if (arm > .01)
                on(g, me, q, () => { g.globalAlpha = .62 * arm; g.beginPath(); g.roundRect(-me.w / 2, -me.h / 2, me.w, me.h, 9); g.clip(); put(g, STRATA, -me.w / 2 - 6, -me.h / 2 - 16, me.w + 12, me.h + 28, 1.2, { K: 1, S: 2, H: me.h + 60 }); });
            for (const c of slots) {
                const u = part(t, T(c.i) - 60, T(c.i) + 260);
                if (u <= 0)
                    continue;
                const e = inn(u, 1.7), X = mix(c.x0, me.x + c.X + (q.x || 0), e), Y = mix(c.y0, me.y + c.Y + q.y, e) - Math.sin(e * Math.PI) * 60 * k, [px, py, pq] = o > 0 ? w.pull(X, Y, o) : [X, Y, 0], z = c.z * (1 - pq);
                if (z > 1)
                    at(g, px, py, (1 - e) * (c.X < 0 ? -7 : 7) + pq * 3, 1, 1, () => lay(g, pics[c.i], z * 1.1, z * 1.1));
                one(c.i, u >= 1, () => { chips(F, X, Y, 7, 190 * k, ['#cdbfa9', '#7d7061', ''], 3.4 * k); smoke(F, 'dust', X, Y, Math.atan2(c.Y, c.X), 1, 4, 120 * k, 18 * k); });
            }
            one('slam', t >= SLAM, () => { shove(S, me, { push: 15, far: 240 * k, ms: 460, list: rest(w) }); dust(w, me.x, me.t + me.h + 4, me.w * .7, 22); chips(F, me.x, me.t + me.h, 14, 330 * k, ['#cdbfa9', '#7d7061', ''], 4 * k); });
        } };
});
export const wind = timed((w) => {
    const { F, lo, hi: g, me, k } = w, ms = 2700, UP = [160, 820], DOWN = [2180, ms - 40], tw = twin(w, me), H = Math.min(26 * k, Math.max(8, me.t - w.view.t - 6)), side = crowd(w, 7, 300), one = once();
    const pose = (t) => { const u = both(seg(t, UP)) * (1 - both(seg(t, DOWN))); return { y: -H * u + 3 * Math.sin(t / 210) * u, x: 5 * Math.sin(t / 330) * u, r: 2.2 * Math.sin(t / 270) * u, u }; };
    const M = 40 * k, W = me.w * 1.7 + M, HH = me.h * 3.2 + M;
    return { ms, begin() {
            tw.take();
            ready(GYRE);
            if (!tw.away)
                go(w, me, 0, ms, pose);
            for (const p of side) {
                const dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 1, f = Math.exp(-d / (210 * k)), T = 260 + d * .8;
                go(w, p, T, ms, (t) => { const z = hold(t, T, T + 420, DOWN[0], ms), j = Math.sin(t / 60 + d) * .5 + Math.sin(t / 23 + d); return { x: (-dy / d * 24 * f + j * 1.6 * f) * z * k, y: dx / d * 15 * f * z * k, r: (dx > 0 ? 1 : -1) * 6 * f * z + j * f * z }; }, 70);
            }
        }, step(t, o) {
            const q = pose(t), off = part(o, 0, 420), a = part(t, 60, 420) * (1 - off), z = 1 - .7 * inn(off, 1.5), cx = me.x + q.x, cy = me.y + q.y, gy = (half) => { if (a > .01)
                at(g, cx, cy, 0, z, z, () => put(g, GYRE, -W / 2, -HH / 2, W, HH, 1, { B: [W / 2, HH / 2, me.w / 2, me.h * .62], t: t / 1000, HALF: half, AL: a, RAD: 1.08 })); };
            gy(0);
            if (tw.away)
                tw.draw(g, q);
            gy(1);
            if (t > 200 && o < 0)
                for (let i = times(1.5); i--;) {
                    const b = rnd(0, TAU), c = Math.cos(b), s = Math.sin(b);
                    F.puff('dust', cx + c * me.w * .62, cy + s * me.h * .9 + 12 * k, -s * 230 * k, c * 90 * k - 20, 5 * k, rnd(11, 20) * k, rnd(.35, .6), { a: .5, lo: true });
                    if (often(.5))
                        F.spark(cx + c * me.w * .7, cy + s * me.h, -s * 340 * k, c * 120 * k, 'paper', { fall: 0, life: rnd(.2, .4) });
                }
            F.light(lo, me.x, me.t + me.h + 10 * k, me.w * .6, .16 * q.u, '210, 236, 255');
            one('home', t >= DOWN[1], () => { tw.put(.5); dust(w, me.x, me.t + me.h, me.w * .5, 14); });
        } };
});
export const trueSeeing = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, WIPE = [900, 2150], END = 2820, q = clear(v.w, v.h, 210000), one = once(), all = cards(w), FAR = Math.hypot(Math.max(me.x - v.l, v.l + v.w - me.x), Math.max(me.y - v.t, v.t + v.h - me.y)) + 20, fr = (t) => FAR * inn(seg(t, WIPE), 1.25);
    const lies = all.map((p, i) => ({ p, d: Math.hypot(p.x - me.x, p.y - me.y), x: (hash(i) - .5) * 26 * k, y: (hash(i + 7) - .5) * 14 * k, r: (hash(i + 3) - .5) * 9, s: .9 + .2 * hash(i + 11), i }));
    return { ms: END, begin() {
            ready(VEIL);
            press(S, me.el, .5);
            for (const l of lies) {
                const T = mix(WIPE[0], WIPE[1], (l.d / FAR) ** (1 / 1.25));
                go(w, l.p, 120, T + 420, (t) => { const z = both(part(t, 120 + l.i % 4 * 40, 620)), sw = Math.sin(t / 340 + l.i * 2), c = t < T ? 1 : ring(t - T, 70, 34); return { x: (l.x + 5 * sw) * z * c, y: l.y * z * c, r: (l.r + 1.5 * sw) * z * c, sx: 1 + (l.s - 1) * z * c, sy: 1 + (l.s - 1) * z * c }; }, 60);
                S.move(l.p.el, [{ filter: 'none' }, { filter: 'saturate(.25) blur(1.4px)', offset: 600 / T }, { filter: 'saturate(.25) blur(1.4px)', offset: .97 }, { filter: 'brightness(1.7) saturate(1.3)' }], { duration: T, easing: 'linear' });
                S.move(l.p.el, [{ filter: 'brightness(1.7) saturate(1.3)' }, { filter: 'none' }], { delay: T, duration: 460, easing: 'ease-out' });
            }
            go(w, me, WIPE[0] - 260, WIPE[0] + 300, (t) => { const u = hump(t, WIPE[0] - 260, WIPE[0]), b = ring(t - WIPE[0], 100, 40); return { sx: 1 - .05 * u + .06 * b, sy: 1 - .12 * u + .08 * b }; });
        }, step(t) {
            const r = fr(t), a = both(part(t, 80, 620)) * (1 - part(t, WIPE[1] - 120, WIPE[1] + 120));
            F.light(lo, me.x, me.y, me.w * .9, .5 * hump(t, WIPE[0] - 300, WIPE[0] + 700), '255, 244, 214');
            if (a > .01)
                put(g, VEIL, v.l, v.t, v.w, v.h, q(t), { C: [me.x - v.l, me.y - v.t], FR: t < WIPE[0] ? -40 : r + 6, t: t / 1000, AL: .96 * a });
            if (t > WIPE[0] && t < WIPE[1])
                for (let i = times(1.6 * w.f); i--;) {
                    const b = rnd(0, TAU), X = me.x + Math.cos(b) * r, Y = me.y + Math.sin(b) * r;
                    if (X > v.l && X < v.l + v.w && Y > v.t && Y < v.t + v.h)
                        F.spark(X, Y, Math.cos(b) * 60, Math.sin(b) * 60, 'gold', { ramp: [[.4, '#ffffff'], [1, ['#ffd0c4', '#cfe4ff', '#fff0b8'][Math.floor(rnd(0, 3))]]], fall: 0, life: rnd(.2, .45) });
                }
            one('go', t >= WIPE[0], () => spray(F, me.x, me.y, 0, Math.PI, 26, 300 * k, 'gold', { fall: 0 }));
        } };
});
export const guise = timed((w) => {
    var _a;
    const { F, lo, hi: g, me, view: v, k } = w, low = ((_a = w.opts) === null || _a === void 0 ? void 0 : _a.way) === 'lower', ms = 2760, OPEN = [380, 900], BEAT = [980, 1560], one = once(), SZ = Math.min(clamp(me.w * .8, 110, 170) * k, v.w * .36, Math.max(96, v.h * .3)), rgb = low ? '255, 96, 40' : '255, 224, 150', ramp = low ? 'fire' : 'gold', side = crowd(w, 6, 260);
    const [cx, cy] = [clamp(me.x, v.l + SZ * .8, v.l + v.w - SZ * .8), Math.max(me.y, v.t + SZ * .95)], beat = (t) => BEAT.reduce((s, b) => s + (t > b - 170 && t < b ? both(part(t, b - 170, b)) : t >= b ? 1.0 * Math.exp(-(t - b) / 120) * Math.cos((t - b) / 95) : 0), 0);
    const pose = (t) => { const c = hump(t, 60, OPEN[0]), up = BEAT.reduce((s, b, i) => s + (i + 1) * .5 * both(part(t, b - 40, b + 200)), 0) * (1 - both(part(t, 2140, ms - 60))); return { y: (5 * c - 17 * Math.min(1.2, up)) * k + 2 * Math.sin(t / 190) * up, sy: 1 - .1 * c + .03 * up, sx: 1 + .02 * c + .03 * up }; };
    return { ms, begin() { ready(WINGS); go(w, me, 0, ms, pose, 80); for (const p of side) {
            const dx = p.x - me.x, d = Math.hypot(dx, p.y - me.y) || 1, f = Math.exp(-d / (220 * k));
            go(w, p, BEAT[0] - 60, ms - 200, (t) => { const z = BEAT.reduce((s, b) => s + (t < b ? 0 : Math.sin(part(t, b, b + 480) * Math.PI * 1.5) * (1 - part(t, b, b + 480))), 0); return { x: Math.sign(dx || 1) * 15 * f * z * k, y: 13 * f * z * k, r: Math.sign(dx || 1) * 5 * f * z }; }, 60);
        } }, step(t, o) {
            const p = pose(t), op = out(seg(t, OPEN), 2) * (1 + .1 * ring(t - OPEN[1], 90, 40) * (t > OPEN[1] ? 1 : 0)) * (1 - .8 * inn(part(o, 0, 360), 1.3)), a = part(t, OPEN[0] - 60, OPEN[0] + 90) * (1 - part(o, 120, 400));
            F.light(lo, me.x, me.y + p.y, me.w * 1.15, .5 * a, rgb);
            if (a > 0) {
                const W = Math.min(v.w, SZ * 2.7 + 80), H = SZ * 1.95, X = cx - W / 2, Y = cy + p.y - SZ * 1.2;
                g.save();
                g.beginPath();
                g.rect(v.l, v.t, v.w, v.h);
                g.roundRect(me.x - me.w / 2 * p.sx, me.y + p.y - me.h / 2 * p.sy, me.w * p.sx, me.h * p.sy, 9);
                g.clip('evenodd');
                put(g, WINGS, X, Y, W, H, 1.2, { C: [W / 2, cy + p.y - Y], SHD: Math.min(me.w * .3, SZ * .4), SZ, OP: op, FL: 1.9 * beat(t), K: low ? 1 : 0, t: t / 1000, AL: a });
                g.restore();
            }
            for (const b of BEAT)
                one(b, t >= b, () => { for (const s of [-1, 1])
                    for (let j = 11; j--;) {
                        const X = me.x + s * rnd(.2, 1) * SZ;
                        F.puff(low ? 'fire' : 'dust', X, me.y + rnd(-.4, .4) * SZ, s * rnd(60, 200), rnd(90, 260) * k, 6 * k, rnd(14, 26) * k, rnd(.3, .5), { a: low ? .7 : .55, add: low });
                    } spray(F, me.x, me.y, Math.PI / 2, 1.4, 18, 300 * k, ramp); });
            if (op > .6 && o < 0 && often(.6)) {
                const s = Math.random() < .5 ? -1 : 1;
                F.spark(me.x + s * rnd(.4, 1.1) * SZ, cy - rnd(-.2, .8) * SZ, rnd(-20, 20), low ? rnd(-110, -30) : rnd(10, 50), ramp, { fall: low ? -30 : 20, life: rnd(.5, .9), len: .006 });
            }
            drain(w, o, low ? '#ff8a3c' : '#ffe2a0', 2.4);
        } };
});
export const platinum = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 2860, sw = clamp(me.h * .52, 26, 44), sh = sw * 1.32, C = Math.max(4, Math.round(me.w / (sw * .86))), RW = Math.max(2, Math.round((me.h + sh * .3) / (sh * .5))), LAY = 180, STEP = 860 / (C * RW), DONE = LAY + 860 + 240, HIT = 1860, one = once(), [fx, fy] = above(w, me.x, me.y, 90 * k), A = Math.atan2(me.y - fy, me.x - fx);
    const all = Array.from({ length: C * RW }, (_, i) => { const r = Math.floor(i / C), c = i % C; return { i, x: (c + (r % 2 ? 1 : .5) - C / 2 - .25) * (me.w / C), y: me.h * .5 - sh * .3 - r * (me.h - sh * .35) / Math.max(1, RW - 1), T: LAY + (r * C + (r % 2 ? C - 1 - c : c)) * STEP, a: hash(i) * 5 - 2.5, s: 1 + i % 3 * 4 }; });
    let pics = [];
    const pose = (t) => { const u = ring(t - HIT, 150, 50); return { x: Math.cos(A) * 7 * k * u, y: Math.sin(A) * 9 * k * u, r: 1.4 * u, sy: 1 - .04 * Math.max(0, u) }; };
    return { ms, begin() { pics = [1, 5, 9].map((s) => bake('scale', SCALE, 48, 63, { S: s })); ready(JET); press(S, me.el, .4); go(w, me, HIT, HIT + 700, pose); }, step(t, o) {
            const p = pose(t), wave = (t - HIT) / 260;
            F.light(lo, me.x, me.y, me.w * .8, .32 * part(t, LAY, DONE) * (1 - part(o, 0, 300)), '206, 224, 255');
            for (const c of all) {
                const u = part(t, c.T, c.T + 240);
                if (u <= 0)
                    continue;
                const e = out(u, 2.2), lift = 1 - e, d = Math.hypot(c.x + me.w * .2, c.y + me.h * .4) / me.w, j = t > HIT ? Math.sin(clamp((wave - d) * 3, 0, 1) * Math.PI) : 0, X = me.x + p.x + c.x * (1 + lift * .7), Y = me.y + p.y + c.y - lift * 46 * k, [px, py, q] = o > 0 ? w.pull(X, Y, o + c.i * 2 - all.length) : [X, Y, 0], z = (1 + .7 * lift) * (1 - q);
                if (z < .05)
                    continue;
                at(g, px, py, c.a * lift + q * 3, z * (1 + .1 * j), z * (1 - .32 * j), () => lay(g, pics[c.i % 3], sw * 1.14, sh * 1.14, Math.min(1, u * 4)));
                if (c.i % 3 === 0)
                    one(c.i, u >= 1, () => spray(F, me.x + c.x, me.y + c.y, 0, Math.PI, 3, 90 * k, 'steel'));
            }
            one('done', t >= DONE, () => { press(S, me.el, .5); spray(F, me.x, me.y, 0, Math.PI, 20, 240 * k, 'steel', { ramp: [[.4, '#ffffff'], [1, '#a9c4f0']] }); });
            const h = part(t, HIT - 280, HIT), tail = part(t, HIT + 260, HIT + 520);
            if (h > 0 && tail < 1) {
                const X = Math.max(v.l, Math.min(fx, me.x) - 90 * k), Y = Math.max(v.t, Math.min(fy, me.y) - 60 * k), W = Math.max(fx, me.x) + 90 * k - X, H = me.y + 40 * k - Y;
                if (W > 8 && H > 8)
                    put(g, JET, X, Y, W, H, .9, { A: [fx - X, fy - Y], E: [me.x - Math.cos(A) * me.h * .3 - X, me.y - Math.sin(A) * me.h * .3 - Y], HD: h * 1.1, TL: tail * 1.2 - .1, W0: 30 * k, CONE: 0, K: 0, t: t / 1000 });
            }
            if (t > HIT && t < HIT + 480)
                for (let i = times(6 * w.f); i--;) {
                    const s = Math.random() < .5 ? -1 : 1;
                    F.puff('fire', me.x + s * rnd(0, .3) * me.w, me.y - me.h * .3 + rnd(-6, 6), s * rnd(170, 380) * k, rnd(-110, 90) * k, 9 * k, rnd(22, 40) * k, rnd(.3, .6), { a: .9, add: true });
                }
            one('hit', t >= HIT, () => { shove(S, me, { push: 8, far: 170 * k, list: rest(w) }); spray(F, me.x - Math.cos(A) * 20, me.t, -Math.PI / 2, 1.5, 34, 380 * k, 'fire'); });
        } };
});
export const globe = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 2960, R = Math.min(152 * k, v.w * .48, v.h * .46), [cx, cy] = inside(w, me.x, me.y, R * 2.04, R * 2.04), one = once(), H = new Float32Array(16), inn1 = cards(w).filter((p) => Math.hypot(p.x - cx, p.y - cy) < R), outs = cards(w).filter((p) => !inn1.includes(p)).map((p) => p.el), q = clear(R * 2.08, R * 2.08, 210000);
    const hits = [[-2.35, 900, 0, 1], [-.62, 1380, 1, 1], [2.5, 1860, 2, 1.7]].map(([a, T, m, p], i) => ({ i, a, T, m: ['fire', 'cold', 'acid'][m], K: m, p, x: cx + Math.cos(a) * R * .9, y: cy + Math.sin(a) * R * .9, L: Math.max(v.w, v.h) * .8, c: ['255, 140, 60', '150, 210, 255', '190, 240, 90'][m], r: ['fire', 'ice', 'acid'][m] }));
    return { ms, begin() { ready(GLOBE); press(S, me.el, .7); shove(S, { x: cx, y: cy }, { push: 9, far: R * 1.5, list: outs }); }, step(t, o) {
            const [X, Y, pq] = o > 0 ? w.pull(cx, cy, o) : [cx, cy, 0], up = out(part(t, 60, 520), 2.4) * (1 - pq), shake = hits.reduce((s, h) => s + ring(t - h.T, 120, 40) * h.p, 0), r = R * up * (1 - .012 * shake), D = r * 2.08;
            hits.forEach((h, i) => H.set([(h.x - cx) + R * 1.04, (h.y - cy) + R * 1.04, part(t, h.T, h.T + 620), h.K], i * 4));
            if (r > 3) {
                const f = R * 1.04 * 2;
                at(g, X, Y, 0, D / f, D / f, () => put(g, GLOBE, -f / 2, -f / 2, f, f, q(t), { RAD: R, t: t / 1000, AL: part(t, 60, 300), HIT: H }));
                F.light(lo, X, Y, r * 1.1, .1, '170, 200, 255');
            }
            for (const h of hits) {
                const u = part(t, h.T - 420, h.T);
                if (u > 0 && u < 1) {
                    const d = R * .1 + (1 - inn(u, .9)) * h.L, x = h.x + Math.cos(h.a) * d, y = h.y + Math.sin(h.a) * d;
                    F.light(g, x, y, 34 * h.p * k, .8, h.c);
                    for (let i = times(4 * h.p); i--;)
                        F.puff(h.m, x + rnd(-5, 5), y + rnd(-5, 5), Math.cos(h.a) * rnd(40, 180), Math.sin(h.a) * rnd(40, 180), 8 * h.p * k, 14 * h.p * k, rnd(.14, .3), { a: .95, add: h.K === 0 });
                }
                one(h.i, t >= h.T, () => { const T1 = h.a + Math.PI / 2; for (const s of [-1, 1])
                    smoke(F, h.m, h.x, h.y, T1 + (s < 0 ? Math.PI : 0), .55, 9 * h.p, 330 * k, 24 * h.p * k, { add: h.K === 0 }); spray(F, h.x, h.y, h.a, 1.3, 26 * h.p, 380 * k, h.r); shove(S, { x: h.x, y: h.y }, { push: 9 * h.p, far: 150 * k, list: outs }); });
            }
        } };
});
export const heal = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, FILL = [680, 1720], B1 = 1780, B2 = 2260, END = 3080, one = once(), M = 34 * k, W = me.w + M * 2, H = me.h + M * 2;
    const pose = (t) => { const sag = hold(t, 40, 420, FILL[0], FILL[1]), b = hump(t, B1, B1 + 240) + 1.25 * hump(t, B2, B2 + 300); return { y: 9 * k * sag + Math.sin(t / 260) * .8 * sag, r: -4.5 * sag, sx: 1 - .03 * sag + .06 * b, sy: 1 - .1 * sag + .1 * b }; };
    return { ms: END, begin() {
            ready(MEND);
            go(w, me, 40, B2 + 340, pose, 90);
            S.move(me.el, [{ filter: 'none' }, { filter: 'saturate(.15) brightness(.62)', offset: .22 }, { filter: 'saturate(.15) brightness(.62)', offset: .4 }, { filter: 'saturate(1.25) brightness(1.25)', offset: .8 }, { filter: 'none' }], { duration: FILL[1] + 500, easing: 'linear' });
            for (const [T, f] of [[B1, 7], [B2, 11]])
                for (const p of near(w, me, 8)) {
                    const dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 1, T0 = T + d * .5;
                    S.move(p.el, [{ transform: 'none' }, { transform: css({ x: dx / d * f * Math.exp(-d / (230 * k)), y: dy / d * f * Math.exp(-d / (230 * k)) }), offset: .35 }, { transform: 'none' }], { delay: T0, duration: 330, easing: 'ease-out' });
                }
        }, step(t) {
            const p = pose(t), fr = both(seg(t, FILL)), gl = 1 - both(part(t, B2 + 120, END - 60)), b = hump(t, B1, B1 + 420) + hump(t, B2, B2 + 520);
            if (t < END - 60)
                on(g, me, p, () => put(g, MEND, -W / 2, -H / 2, W, H, 1.3, { B: [W / 2, H / 2, me.w / 2, me.h / 2], FR: t < FILL[0] ? -.2 : fr, t: t / 1000, CR: part(t, 60, 320), GL: gl }));
            F.light(lo, me.x, me.y, me.w * (.7 + .5 * fr), .5 * fr * gl + .25 * b * gl, '255, 214, 130');
            if (t > FILL[0] && t < B2 + 400)
                for (let i = times(1.2); i--;)
                    F.dot('s', me.x + rnd(-.5, .5) * me.w, me.t + me.h * (1 - fr) + rnd(0, 10), rnd(-14, 14), rnd(-90, -30) * k, { ramp: [[.4, '#ffffff'], [1, '#ffd98a']], r: rnd(.7, 1.9) * k, fall: -30, drag: .6, len: .004, life: rnd(.6, 1.1) });
            for (const T of [B1, B2])
                one(T, t >= T + 60, () => { spray(F, me.x, me.y, 0, Math.PI, T === B2 ? 36 : 18, 290 * k, 'gold', { fall: -20 }); });
        } };
});
const vapor = (g, tw, p, q, d, t, S, z = 1) => {
    if (d < 1)
        tw.bend(g, { ...q, sx: 1 + .14 * d, sy: 1 - .25 * d }, (u) => [Math.sin(u * 9 + t / 110) * 13 * d, 1 + .1 * d * Math.sin(u * 5 + t / 160)]);
    if (d < .02)
        return;
    const W = p.w * mix(.8, 1.3, d) * z, H = W * .6, b = Math.sin(t / 260 + S * 2) * .03;
    at(g, p.x + q.x, p.y + q.y - H * .06, Math.sin(t / 420 + S) * .03, 1 + b, 1 - b, () => lay(g, bake('cumulus', CUMULUS, 360, 216, { S: S * 3 + 1 }), W, H, Math.min(1, d * 1.5)));
};
export const windWalk = timed((w) => {
    const { F, me, view: v, k } = w, g = w.hi, END = 3340, MELT = [220, 860], GO = [780, 2560], BACK = [2480, 3140], team = [me, ...crowd(w, 3, 320)].map((p, i) => ({ p, i, tw: twin(w, p), T: i * 90 })), one = once(), RX = Math.min(v.w * .29, 190 * k), RY = Math.min(v.h * .2, 120 * k), C = [clamp(me.x, v.l + RX + 50, v.l + v.w - RX - 50), clamp(me.y, v.t + RY + 60, v.t + v.h - RY - 60)];
    return { ms: END, begin() { for (const m of team)
            m.tw.take(); }, step(t) {
            const wind1 = hold(t, GO[0] - 200, GO[0] + 300, GO[1] - 400, GO[1]);
            for (const m of team.slice().reverse()) {
                const d = both(part(t, MELT[0] + m.T, MELT[1] + m.T)) * (1 - both(part(t, BACK[0] + m.T, BACK[1] + m.T * .6))), u = both(part(t, GO[0] + m.T, GO[1] + m.T)), near = hold(t, GO[0] + m.T, GO[0] + 620 + m.T, GO[1] - 420, GO[1] + m.T * .6), a = u * TAU * 1.25 + m.i * TAU / team.length - .9, X = near * (C[0] + RX * Math.cos(a) - m.p.x), Y = near * (C[1] + RY * Math.sin(a) - m.p.y);
                if (m.tw.away)
                    vapor(g, m.tw, m.p, { x: clamp(X, v.l + 40 - m.p.x, v.l + v.w - 40 - m.p.x), y: clamp(Y, v.t + 30 - m.p.y, v.t + v.h - 30 - m.p.y), r: 0 }, d, t, m.i + 1, .82 + .1 * (m.i % 3));
                one('p' + m.i, d <= 0 && t > BACK[1], () => { m.tw.put(.5); smoke(F, 'fog', m.p.x, m.p.y, 0, Math.PI, 7, 120 * k, 24 * k, { a: .4 }); });
            }
            if (wind1 > .1)
                for (let i = times(.9 * w.f * wind1); i--;)
                    F.puff('fog', v.l + rnd(0, v.w), v.t + rnd(.15, .85) * v.h, rnd(160, 340) * k, rnd(-20, 20), 5 * k, rnd(14, 26) * k, rnd(.4, .7), { a: .26 });
        } };
});
export const cloudForm = timed((w) => {
    const { F, hi: g, me, view: v, k } = w, END = 2700, tw = twin(w, me), one = once(), OUT = v.l + v.w - me.x + me.w, IN = me.x - v.l + me.w;
    return { ms: END, begin() { tw.take(); }, step(t) {
            const d = both(part(t, 80, 640)) * (1 - both(part(t, 1980, 2560))), a = inn(part(t, 560, 1180), 1.8), b = out(part(t, 1240, 2060), 2.2), x = t < 1210 ? OUT * a : -IN * (1 - b), y = -16 * k * Math.sin(part(t, 560, 1180) * Math.PI) - 14 * k * (t >= 1210 ? Math.sin(b * Math.PI) : 0);
            if (tw.away) {
                g.save();
                g.beginPath();
                g.rect(v.l, v.t, v.w, v.h);
                g.clip();
                vapor(g, tw, me, { x, y }, d, t, 2, .95);
                g.restore();
            }
            if ((t > 560 && t < 1200) || (t > 1240 && t < 1700))
                for (let i = times(1.4); i--;)
                    F.puff('fog', clamp(me.x + x, v.l, v.l + v.w) - rnd(0, 60) * k, me.y + y + rnd(-.6, .6) * me.h, rnd(20, 160), rnd(-16, 16), 6 * k, rnd(14, 26) * k, rnd(.4, .7), { a: .34 });
            one('home', d <= 0 && t > 2000, () => { tw.put(.5); smoke(F, 'fog', me.x, me.y, 0, Math.PI, 8, 130 * k, 24 * k, { a: .4 }); });
        } };
});
