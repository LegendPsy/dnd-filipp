// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells78-mind.js
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { put } from '../lens.js';
import { foe } from '../holds/first.js';
import { often, timed, times } from './circle1-draw.js';
import { next } from './spells5a-kit.js';
import { dust, go, hump, near, rest, tone } from './spells3a-kit.js';
import { RELIEF } from './races-lens.js';
import { clear } from './redo2.js';
import { ready } from './redo2-rolls.js';
import { chips, crowd, hash, hold, once, plot, ring, spray, TAU } from './spells6a-kit.js';
import { drain, field, shiver } from './spells78-kit.js';
import { FILINGS } from './spells78-lens.js';
export const tether = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, ms = 3400, a = foe(w, 130 * k), b0 = a.el === me.el ? me : next(w, a), b = b0.el === me.el && a.el === me.el ? ({ ...me, x: w.view.x }) : near(w, a, 6).sort((x, y) => Math.abs(Math.hypot(x.x - a.x, x.y - a.y) - 190 * k) - Math.abs(Math.hypot(y.x - a.x, y.y - a.y) - 190 * k))[0] || b0, SPIN = [120, 820], TIE = 980, HIT = 1560, RUN = 300, HEAL = 2420, one = once(), N = 20;
    const rope = Array.from({ length: N }, (_, i) => ({ x: mix(a.x, b.x, i / (N - 1)), y: mix(a.y, b.y, i / (N - 1)), px: 0, py: 0 }));
    rope.forEach((q) => { q.px = q.x; q.py = q.y; });
    const L = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    let last = 0;
    const jolt = (t, T, s) => { const u = t - T; if (u < 0)
        return { x: 0, y: 0, r: 0 }; const z = Math.exp(-u / 190); return { x: s * 17 * k * z * Math.cos(u / 60), y: 7 * k * z * Math.sin(u / 44), r: s * 9 * z * Math.cos(u / 70) }; };
    const pose = (t, n) => { const j = jolt(t, HIT + n * RUN, 1), tie = Math.max(0, ring(t - TIE, 120, 44)), h = Math.max(0, hump(t, HEAL + (1 - n) * RUN, HEAL + (1 - n) * RUN + 520)), dir = (n ? -1 : 1); return { x: j.x + dir * (b.x - a.x) / L * 9 * k * tie, y: j.y + dir * (b.y - a.y) / L * 9 * k * tie - 5 * k * h, r: j.r, sx: 1 + .05 * h, sy: 1 + .09 * h }; };
    return { ms, begin() { press(S, me.el, .5); go(w, a, TIE - 20, ms, (t) => pose(t, 0), 90); if (b.el !== a.el)
            go(w, b, TIE - 20, ms, (t) => pose(t, 1), 90); for (const [p, n] of ([[a, 0], [b, 1]])) {
            tone(w, p, HIT + n * RUN, HIT + n * RUN + 700, 'brightness(1.4) sepia(.9) saturate(3) hue-rotate(-40deg)', .08, .3);
            tone(w, p, HEAL + (1 - n) * RUN, HEAL + (1 - n) * RUN + 800, 'brightness(1.4) sepia(.4)', .3, .5);
        } }, step(t, o) {
            const steps = Math.max(1, Math.min(4, Math.round((t - last) / 8)));
            last = t;
            const A = pose(t, 0), B = pose(t, 1), tight = both(part(t, SPIN[1], TIE)), ln = L * mix(1.24, 1.02, tight) / (N - 1), ends = [[a.x + A.x, a.y + A.y], [b.x + B.x, b.y + B.y]];
            for (let s = 0; s < steps; s++) {
                for (const q of rope) {
                    const vx = (q.x - q.px) * .97, vy = (q.y - q.py) * .97;
                    q.px = q.x;
                    q.py = q.y;
                    q.x += vx;
                    q.y += vy + .1 * k;
                }
                for (let r = 0; r < 7; r++) {
                    [rope[0].x, rope[0].y] = ends[0];
                    [rope[N - 1].x, rope[N - 1].y] = ends[1];
                    for (let i = 0; i < N - 1; i++) {
                        const p = rope[i], q = rope[i + 1], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, f = (d - ln) / d * .5;
                        p.x += dx * f;
                        p.y += dy * f;
                        q.x -= dx * f;
                        q.y -= dy * f;
                    }
                }
            }
            const grown = both(part(t, SPIN[0], SPIN[1])), at = (u) => { const i = clamp(u) * (N - 1), j = Math.min(N - 2, Math.floor(i)), f = i - j, p = rope[j], q = rope[j + 1]; return [mix(p.x, q.x, f), mix(p.y, q.y, f), q.x - p.x, q.y - p.y]; }, pl = t < HEAL ? part(t, HIT, HIT + RUN) : 1 - part(t, HEAL, HEAL + RUN), run = (t > HIT && t < HIT + RUN) || (t > HEAL && t < HEAL + RUN), rgb = t < HEAL ? '255, 96, 84' : '255, 226, 150';
            if (grown > 0) {
                const M = 60, fade = 1 - part(o, 300, 520);
                g.save();
                g.lineCap = 'round';
                for (const s of [-1, 1]) {
                    for (let i = 0; i < M * grown; i++) {
                        const u = i / M, v0 = (i + 1.15) / M, [x0, y0, dx, dy] = at(u), [x1, y1] = at(v0), d = Math.hypot(dx, dy) || 1, f = u * 26 + (s > 0 ? Math.PI : 0) + t / 900, z0 = Math.sin(f), z1 = Math.sin(f + 26 / M), c = Math.cos(f), r = 2.7 * k, [ax, ay, aq] = o > 0 ? w.pull(x0, y0, o) : [x0, y0, 0], [bx, by] = o > 0 ? w.pull(x1, y1, o) : [x1, y1];
                        if (aq >= 1)
                            continue;
                        const hot = run ? Math.exp(-Math.abs(u - pl) * 9) : 0;
                        g.globalAlpha = fade;
                        g.strokeStyle = hot > .2 ? `rgba(${rgb}, 1)` : c > 0 ? '#f4f6ff' : '#8a90ac';
                        g.lineWidth = (2.5 + 2 * hot) * k;
                        g.beginPath();
                        g.moveTo(ax - dy / d * z0 * r, ay + dx / d * z0 * r);
                        g.lineTo(bx - dy / d * z1 * r, by + dx / d * z1 * r);
                        g.stroke();
                    }
                }
                g.restore();
                if (grown < 1) {
                    const [X, Y] = at(grown);
                    F.light(g, X, Y, 20 * k, .9, '226, 232, 255');
                    if (often(1.4))
                        F.spark(X, Y, rnd(-50, 50), rnd(-50, 50), 'ice', { fall: 60, life: .3 });
                }
            }
            if (run) {
                const [X, Y] = at(pl);
                F.light(g, X, Y, 34 * k, 1, rgb);
                for (let i = times(3); i--;)
                    F.spark(X, Y, rnd(-90, 90), rnd(-90, 90), t < HEAL ? 'blood' : 'gold', { life: rnd(.2, .4) });
            }
            F.light(lo, a.x, a.y, a.w * .7, .4 * hump(t, HIT, HIT + 600), rgb);
            F.light(lo, b.x, b.y, b.w * .7, .4 * hump(t, HIT + RUN, HIT + RUN + 600), rgb);
            one('tie', t >= TIE, () => { for (const p of [a, b])
                spray(F, p.x, p.y, 0, Math.PI, 12, 200 * k, 'ice'); });
            for (const [n, p] of [a, b].entries())
                one('hit' + n, t >= HIT + n * RUN, () => { chips(F, p.x, p.y, 13, 300 * k, ['#efeaff', '#8f86b8', ''], 3.4 * k); spray(F, p.x, p.y, 0, .9, 16, 320 * k, 'blood'); });
            for (const [n, p] of [b, a].entries())
                one('heal' + n, t >= HEAL + n * RUN, () => spray(F, p.x, p.y, -Math.PI / 2, 1.4, 14, 170 * k, 'gold', { fall: -30 }));
        } };
});
export const dominate = timed((w) => {
    const { S, F, lo, me, k } = w, ms = 3560, p = foe(w, 200 * k), solo = p.el === me.el, d = Math.hypot(p.x - me.x, p.y - me.y) || 1, dx = (p.x - me.x) / d, dy = (p.y - me.y) / d, RUSH = [160, 520], CATCH = 520, TRY = [900, 1240, 1560], BOW = [1840, 2260], WALK = [2380, 2860], [x, y, W, H] = plot(w, p, 90 * k, 80 * k, 90 * k, 80 * k), q = clear(W, H, 90000), one = once(), gap = Math.max(0, d - me.h - p.h * .4), near1 = Math.min(d * .46, 90 * k), BIG = 1.16;
    const pose = (t) => { const r1 = inn(part(t, RUSH[0], RUSH[1]), 1.8), big = both(part(t, 0, RUSH[0])) * (1 - both(part(t, ms - 420, ms))), hit = ring(t - CATCH, 130, 40), press1 = both(part(t, CATCH, CATCH + 240)) * (1 - both(part(t, BOW[1], WALK[0]))); let up = 0; TRY.forEach((T, i) => { up += Math.sin(part(t, T, T + 300) * Math.PI) * (1 - i * .3); }); const bow = both(part(t, BOW[0], BOW[1] - 120)) * (1 - both(part(t, BOW[1], WALK[0]))), wk = both(part(t, WALK[0], WALK[1])), home = both(part(t, ms - 520, ms)), far = (near1 * r1 * (1 - .28 * press1) + 0) * (1 - wk) + wk * Math.min(gap, near1 * 1.15), j = up > .1 ? 1 : 0, [sx, sy] = shiver(t, 2.2 * k * j); return { x: -dx * far * (1 - home) + sx, y: -dy * far * (1 - home) + sy + (12 * press1 * (1 - .75 * up) + 7 * bow - 9 * Math.abs(Math.sin(wk * Math.PI * 2)) * (wk < 1 ? 1 : 0)) * k, r: (dx > 0 ? 1 : -1) * (6 * hit + 4 * up * Math.sin(t / 26)) * (1 - bow), sx: mix(1, BIG, big) * (1 + .07 * press1 * (1 - up)), sy: mix(1, BIG, big) * (1 - (.32 * press1 * (1 - .8 * up)) - .1 * bow) }; };
    return { ms, begin() { ready(RELIEF); go(w, me, 60, ms, (t) => { const z = Math.max(0, ring(t - CATCH, 140, 44)), e = TRY.reduce((s, T) => s + Math.sin(part(t, T, T + 300) * Math.PI), 0); return { x: dx * (4 * z + 3 * e) * k, y: dy * (4 * z + 3 * e) * k, sx: 1 + .03 * e, sy: 1 + .03 * e }; }, 80); if (!solo) {
            go(w, p, 0, ms, pose, 130);
            tone(w, p, CATCH, ms, 'saturate(1.3) hue-rotate(28deg) brightness(1.08)', .3, .8);
        } }, step(t, o) {
            const P = pose(t), X = p.x + P.x, Y = p.y + P.y, held = hold(t, CATCH, CATCH + 200, BOW[1], WALK[0]);
            let up = 0;
            TRY.forEach((T, i) => { up += Math.sin(part(t, T, T + 300) * Math.PI) * (1 - i * .3); });
            if (held > .02) {
                put(lo, RELIEF, x - dx * near1, y - dy * near1, W, H, q(t), { MODE: 0, A: [W / 2, H / 2], C: [X - x + dx * near1, Y - y + dy * near1], RAD: Math.max(p.w * .5, 60), UP: -.3 * held * (1 - .5 * up), HD: 0, AL: 1, t: t / 1000 });
                for (let i = times(4.5 * held); i--;) {
                    const e = rnd(-.55, .55), l = rnd(.18, .28), h = rnd(70, 120) * k;
                    F.dot('s', X + e * p.w * 1.15, Y - p.h * .5 - h, 0, h / l, { ramp: [[.3, 'rgba(240, 210, 255, .2)'], [.7, '#f0c8ff'], [1, '#a850d8']], r: rnd(.8, 1.9) * k, life: l, fall: 0, drag: 0, len: .03 });
                }
            }
            const tie = hold(t, CATCH - 100, CATCH + 120, WALK[1], ms - 200) * (1 - part(o, 0, 300));
            F.light(lo, X, Y, p.w * .8, .5 * tie, '206, 120, 255');
            F.light(lo, me.x, me.y, me.w * .7, .34 * tie, '206, 120, 255');
            if (tie > .1)
                for (let i = times(2.2 * tie); i--;) {
                    const l = rnd(.3, .45), bow = rnd(-30, 30) * k;
                    F.dot('s', me.x, me.y, (X - me.x) / l - dy * bow * 6, (Y - me.y) / l + dx * bow * 6, { ramp: [[.4, '#ffe6ff'], [1, '#b050e0']], r: rnd(.8, 1.8) * k, life: l * .9, fall: 0, drag: .2, len: .014 });
                }
            one('catch', t >= CATCH, () => { dust(w, X, Y + p.h * .5, p.w * .6, 18); spray(F, X - dx * p.w * .3, Y - dy * p.h * .5, Math.atan2(dy, dx), 1.2, 24, 340 * k, 'psy', { fall: 0 }); shove(S, { x: X, y: Y }, { push: 11, far: 180 * k, list: rest(w, p) }); });
            TRY.forEach((T, i) => one('t' + i, t >= T + 300, () => { dust(w, X, Y + p.h * .5, p.w * .5, 10 - 2 * i); chips(F, X, Y + p.h * .5, 6 - i, 180 * k, ['#8f86b8', '#4a4468', ''], 2.6 * k); }));
            one('bow', t >= BOW[0] + 200, () => press(S, me.el, 0));
            drain(w, o, X, Y, p.w * .5, p.h * .5, '#d08aff', 3);
        } };
});
export const stunWord = timed((w) => {
    const { S, F, lo, me, view: v, k } = w, END = 3500, p = foe(w, 210 * k), solo = p.el === me.el, SAY = 200, GO = [260, 720], HIT = 720, STOP = 860, DROP = 2460, one = once(), q = clear(v.w, v.h, 260000), C0 = [me.x - v.l, me.y - v.t], C1 = [p.x - v.l, p.y - v.t], side = crowd(w, 8, 320).filter((x) => x.el !== p.el);
    const bits = Array.from({ length: 26 }, (_, i) => { const a = -Math.PI * (.08 + .84 * hash(i)), r = (.5 + .8 * hash(i + 40)); return { x: Math.cos(a) * p.w * .62 * r, y: p.h * .2 + Math.sin(a) * 66 * k * r, a: hash(i + 9) * TAU, s: (1.6 + 3.6 * hash(i + 70)) * k, v: hash(i + 5) }; }), UP = 26 * k, sd = p.x > v.x ? -1 : 1;
    const fall = (t) => inn(part(t, DROP, DROP + 210), 2), rise = (t) => out(part(t, HIT, STOP), 2.4);
    return { ms: END, begin() {
            ready(RELIEF);
            go(w, me, 0, 700, (t) => { const u = both(part(t, 0, SAY - 30)) * (1 - part(t, SAY - 30, SAY + 20)), b = Math.max(0, ring(t - SAY, 110, 40)); return { sx: 1 - .06 * u + .08 * b, sy: 1 - .12 * u + .14 * b }; }, 40);
            for (const c of side) {
                const dl = Math.hypot(C1[0] - C0[0], C1[1] - C0[1]) || 1, u = clamp(((c.x - me.x) * (p.x - me.x) + (c.y - me.y) * (p.y - me.y)) / dl / dl), D = Math.hypot(c.x - mix(me.x, p.x, u), c.y - mix(me.y, p.y, u));
                if (D > 80 * k || u < .08)
                    continue;
                const T = mix(GO[0], GO[1], u) - 60;
                go(w, c, T, T + 460, (t) => { const z = Math.max(0, Math.sin(part(t, T, T + 230) * Math.PI)); return { y: -14 * k * z * Math.exp(-D / (60 * k)), r: 4 * z }; }, 24);
            }
            if (!solo) {
                go(w, p, HIT, END - 80, (t) => { const b = Math.max(0, ring(t - DROP - 210, 150, 50)), wob = Math.sin((t - DROP - 210) / 90) * Math.exp(-(t - DROP - 210) / 300) * (t > DROP + 210 ? 1 : 0), z = rise(t) * (1 - fall(t)); return { y: -UP * z + 5 * k * b, x: sd * 7 * k * z, r: sd * -9 * z + 5 * wob, sy: 1 - .16 * b, sx: 1 + .05 * b }; }, 120);
                tone(w, p, HIT, DROP + 260, 'grayscale(.75) brightness(1.18) contrast(.92)', .1, .94);
            }
        }, step(t) {
            const u = part(t, GO[0], GO[1]), up = hold(t, GO[0] - 60, GO[0] + 60, HIT, HIT + 160);
            if (up > .01) {
                const e = mix(u, u * u * (3 - 2 * u), .5);
                field(w, lo, RELIEF, q(t), { MODE: 0, A: C0, C: [mix(C0[0], C1[0], e), mix(C0[1], C1[1], e)], RAD: 48 * k, UP: .62 * up, HD: 0, AL: 1, t: t / 1000 });
                w.hi.save();
                w.hi.globalAlpha = .6;
                field(w, w.hi, RELIEF, q(t), { MODE: 0, A: C0, C: [mix(C0[0], C1[0], e), mix(C0[1], C1[1], e)], RAD: 48 * k, UP: .62 * up, HD: 0, AL: 1, t: t / 1000 });
                w.hi.restore();
            }
            const z = rise(t), f = fall(t);
            if (t > HIT && t < DROP + 700) {
                const g = w.hi;
                for (const b of bits) {
                    const d = inn(part(t, DROP + b.v * 60, DROP + 230 + b.v * 90), 2), Y = mix(b.y, p.h * .56, d), al = 1 - part(t, DROP + 380, DROP + 680);
                    if (al <= 0)
                        continue;
                    g.save();
                    g.globalAlpha = al;
                    g.translate(p.x + b.x * z, p.y + p.h * .3 * (1 - z) + Y * z);
                    g.rotate(b.a + z * 2 + d * 2);
                    g.fillStyle = b.v > .5 ? '#cfc8e6' : '#9a92ba';
                    g.beginPath();
                    g.moveTo(-b.s, -b.s * .5);
                    g.lineTo(b.s * .7, -b.s * .8);
                    g.lineTo(b.s, b.s * .5);
                    g.lineTo(-b.s * .4, b.s * .8);
                    g.fill();
                    g.fillStyle = 'rgba(255, 255, 255, .5)';
                    g.beginPath();
                    g.moveTo(-b.s, -b.s * .5);
                    g.lineTo(b.s * .7, -b.s * .8);
                    g.lineTo(0, -b.s * .1);
                    g.fill();
                    g.restore();
                }
                const h = z * (1 - f);
                F.light(lo, p.x, p.y, p.w * .8, .34 * h, '226, 220, 255');
            }
            one('say', t >= SAY, () => { spray(F, me.x, me.y, 0, Math.PI, 16, 260 * k, 'mana', { fall: 0 }); });
            one('hit', t >= HIT, () => { shove(S, p, { push: 13, far: 200 * k, list: rest(w, p) }); });
            one('drop', t >= DROP + 210, () => { dust(w, p.x, p.t + p.h, p.w * .6, 18); chips(F, p.x, p.t + p.h, 10, 200 * k, ['#cfc8e6', '#7a7298', ''], 3 * k); shove(S, p, { push: 10, far: 180 * k, list: rest(w, p) }); });
        } };
});
export const magnet = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, END = 3900, R = clamp(170 * k, 120, Math.max(v.w, v.h) * .5), [x, y, W, H] = plot(w, me, R, R, R, R), q = clear(W, H, 260000), POUR = [100, 760], TURN = [760, 1240], FLIP = 2280, side = crowd(w, 8, 330), one = once(), B = [me.x - x, me.y - y, me.w / 2, me.h / 2];
    return { ms: END, begin() {
            ready(FILINGS);
            press(S, me.el, .4);
            go(w, me, FLIP - 160, FLIP + 700, (t) => { const a = Math.sin(t / 9) * 2 * hump(t, FLIP - 160, FLIP), b = Math.max(0, ring(t - FLIP, 130, 44)); return { x: a, sx: 1 + .06 * b, sy: 1 + .12 * b }; }, 40);
            side.forEach((p, i) => { const d = Math.hypot(p.x - me.x, p.y - me.y) || 1, dx = (p.x - me.x) / d, dy = (p.y - me.y) / d, f = clamp(1.25 - d / (330 * k), .25, 1), a0 = dx * 7; go(w, p, TURN[0] + i * 30, END, (t) => { const pull = both(part(t, TURN[0] + i * 30, 1900)) * (1 - part(t, FLIP - 20, FLIP + 60)), away = out(part(t, FLIP, FLIP + 340), 2.2) * (1 - both(part(t, END - 560, END))), tr = Math.sin(t / 11 + i) * (1.6 * pull * part(t, 1500, 1900) + 1.4 * away * Math.exp(-(t - FLIP) / 600)), m = f * k; return { x: -dx * Math.min(30, d * .16) * pull * m + dx * 44 * away * m + tr, y: -dy * Math.min(26, d * .16) * pull * m + dy * 38 * away * m + tr * .6, r: (dy < 0 ? -1 : 1) * a0 * pull * -.6 + a0 * 1.3 * away * (i % 2 ? 1 : -1) }; }, 110); tone(w, p, TURN[0], FLIP + 40, 'brightness(1.16) sepia(.3) hue-rotate(60deg)', .4, .92); tone(w, p, FLIP + 40, END, 'brightness(.94) sepia(.6) saturate(2) hue-rotate(-34deg)', .1, .6); });
        }, step(t) {
            const dens = both(part(t, POUR[0], POUR[1])) * 1.1, ord = t < FLIP - 120 ? both(part(t, TURN[0], TURN[1])) : t < FLIP + 260 ? 1 - .86 * hold(t, FLIP - 120, FLIP, FLIP + 20, FLIP + 260) : 1, al = 1 - both(part(t, END - 520, END - 60)), pull = t < FLIP;
            F.light(lo, me.x, me.y, me.w * .9, .4 * part(t, TURN[0], TURN[1]) * al, pull ? '120, 240, 176' : '255, 110, 84');
            if (t > POUR[0])
                put(g, FILINGS, x, y, W, H, Math.max(1, q(t)), { B, ORD: ord, DENS: dens, PH: t / 170 * (pull ? 1 : 1.7), PULL: pull ? 1 : 0, CO: pull ? [.45, 1, .7] : [1, .45, .34], AL: al, RAD: R * .98 });
            if (t < POUR[1])
                for (let i = times(5); i--;) {
                    const X = x + rnd(0, W), Y = y + rnd(0, H);
                    F.dot('s', X, Y - 60 * k, 0, 190 * k, { ramp: [[1, '#c9cad6']], r: rnd(.7, 1.3) * k, life: .3, fall: 160, drag: 0, len: .012 });
                }
            one('flip', t >= FLIP, () => { spray(F, me.x, me.y, 0, Math.PI, 40, 460 * k, 'steel', { fall: 40 }); shove(S, me, { push: 4, far: 200 * k, list: rest(w, ...side) }); });
        } };
});
