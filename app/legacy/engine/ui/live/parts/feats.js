// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/feats.js
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { put } from '../lens.js';
import { jag, volt } from '../../roll-fx/draw.js';
import { foe } from '../holds/first.js';
import { times, timed } from './circle1-draw.js';
import { cards, dust, go, hump, near, rest, tone } from './spells3a-kit.js';
import { above, twin } from './spells5a-kit.js';
import { TONES } from './items-tone.js';
import { dent } from './trace.js';
import { BAKED, BEYOND, BREW } from './feats-lens.js';
import { at, blade, cloud, dart, drops, fine, fit, hold, once, ring, rolling, seg, SKY, smoke, spray, TAU } from './feats-kit.js';
import { GUARDS } from './feats-hurt.js';
export { GUARDS };
const secondChance = timed((w) => {
    const { S, F, hi: g, me, k } = w, tw = twin(w, me), HIT = 420, FREEZE = 900, BACK = 1300, SLOW = 1.55, END = BACK + FREEZE * SLOW + 160, L = 118 * k, x = me.x + me.w * .12, y = me.t + me.h * .42, [x0, y0] = above(w, x, y, 120 * k), A = Math.atan2(y - y0, x - x0), D = Math.hypot(x - x0, y - y0);
    const bits = Array.from({ length: 34 }, () => ({ a: A + Math.PI + rnd(-1.5, 1.5), v: rnd(50, 330) * k, r: rnd(.8, 2.2), c: rnd(0, 1) }));
    let end = false;
    return { ms: END, begin() { tw.take(); }, step(t) {
            const u = t < FREEZE ? t : t < BACK ? FREEZE : FREEZE - (t - BACK) / SLOW, s = u - HIT, q = ring(s, 150, 44), pose = { x: Math.cos(A) * 11 * k * q, y: Math.sin(A) * 8 * k * q, r: 3.4 * q };
            if (u <= 0) {
                if (!end) {
                    end = true;
                    tw.put(.4);
                }
                return;
            }
            if (tw.away)
                tw.draw(g, pose);
            const far = (1 - inn(part(u, 40, HIT), 1.2)) * D, wob = s > 0 ? Math.sin(s / 15) * .07 * Math.exp(-s / 170) : 0;
            if (far < D)
                at(g, x + pose.x - Math.cos(A) * (far - 9 * k), y + pose.y - Math.sin(A) * (far - 9 * k), A + wob, 1, 1, () => dart(g, L, 4.2 * k, far <= 0 ? 15 * k : 0));
            if (s > 0) {
                const e = 1 - Math.exp(-s / 190);
                g.lineCap = 'round';
                for (const b of bits) {
                    const d = b.v * e, X = x + Math.cos(b.a) * d, Y = y + Math.sin(b.a) * d + 120 * k * e * e * b.c, z = b.v * Math.exp(-s / 190) * .06;
                    g.strokeStyle = b.c > .5 ? '#ffe7b0' : '#ffb75e';
                    g.lineWidth = b.r * k;
                    g.globalAlpha = 1 - .3 * e;
                    g.beginPath();
                    g.moveTo(X - Math.cos(b.a) * z, Y - Math.sin(b.a) * z);
                    g.lineTo(X, Y);
                    g.stroke();
                }
                g.globalAlpha = 1;
            }
            if (t > BACK && s > 0)
                for (let i = times(1); i--;) {
                    const a = rnd(0, TAU), d = rnd(40, 90) * k;
                    F.dot('s', x + Math.cos(a) * d, y + Math.sin(a) * d, -Math.cos(a) * d * 2.6, -Math.sin(a) * d * 2.6, { ramp: [[1, '#d8c9ff']], r: rnd(.6, 1.3), fall: 0, life: .36 });
                }
        } };
});
const chefTreats = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, N = clamp(Math.floor(me.w / (me.h * .82)), 2, 5), r = Math.min(me.h * .47, me.w / N * .5), T = (i) => 260 + i * 170, HOT = T(N) + 160, DONE = HOT + 1150, SINK = DONE + 480, END = SINK + 420, one = once(), X = (i) => me.l + me.w * (i + .5) / N;
    return { ms: END, begin() { press(S, me.el, .4); }, step(t) {
            const heat = hold(t, HOT - 200, HOT + 300, DONE - 100, SINK), bake = both(part(t, HOT, DONE)), sink = inn(part(t, SINK, END), 1.6);
            F.light(lo, me.x, me.t + me.h, me.w * .7, .55 * heat, '255, 140, 60');
            for (let i = 0; i < N; i++) {
                const u = t - T(i);
                if (u < -170)
                    continue;
                const f = inn(part(u, -170, 0), 1.7), sq = ring(u, 120, 48), R = r * mix(.82, 1, bake) * (1 - sink * .5), y = me.y - (1 - f) * 120 * k + sink * 6 * k;
                g.globalAlpha = Math.min(1, f * 4) * (1 - sink);
                at(g, X(i), y, Math.sin(i * 2.4) * .3, 1 + (u > 0 ? .16 * sq : -.08), 1 - (u > 0 ? .2 * sq : -.12), () => put(g, BAKED, -R, -R, R * 2, R * 2, fine(), { BAKE: bake, BITE: 0, S: i * 1.7 + 1, PUFF: mix(.75, 1.05, bake) }));
                g.globalAlpha = 1;
                one(i, u >= 0, () => { press(S, me.el, .35); F.puff('fog', X(i) - r, me.y + r * .4, -50, -6, 4, 13 * k, .45, { a: .5 }); F.puff('fog', X(i) + r, me.y + r * .4, 50, -6, 4, 13 * k, .45, { a: .5 }); });
                if (bake > .25 && sink === 0)
                    for (let j = times(.1); j--;)
                        F.puff('fog', X(i) + rnd(-r, r) * .6, me.y - r * .4, rnd(-10, 10), rnd(-70, -34) * k, 5, rnd(13, 24) * k, rnd(.7, 1.2), { a: .42, drag: .8 });
            }
            one('end', t >= END - 60, () => { press(S, me.el, .5); spray(F, me.x, me.y, 0, Math.PI, 16, 150 * k, 'gold'); });
        } };
});
const chefTreat = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, R = clamp(me.h * .85, 34, 46) * k, BITES = [760, 1300, 1840], GO = 2260, END = 2560, one = once(), [x, y] = fit(w, me.x, me.y - 4 * k, R * 2.2, R * 2.2);
    return { ms: END + 160, begin() { press(S, me.el, .5); }, step(t) {
            var _a;
            const up = out(part(t, 60, 420), 2.2), n = BITES.filter((b) => t >= b).length, last = (_a = BITES[n - 1]) !== null && _a !== void 0 ? _a : 0, j = n ? ring(t - last, 110, 40) : 0, z = up * (1 - inn(part(t, GO, END), 1.5)), Y = y - 8 * k * Math.sin(up * Math.PI);
            if (z > .02) {
                F.light(lo, x, Y, R * 2, .35 * z, '255, 190, 110');
                at(g, x - 5 * k * j, Y + mix(0, me.y - y, 1 - z), -.12 + .1 * j + .04 * Math.sin(t / 260), z, z, () => put(g, BAKED, -R, -R, R * 2, R * 2, fine(), { BAKE: 1, BITE: n, S: 2, PUFF: .8 }));
            }
            BITES.forEach((b, i) => one(i, t >= b, () => { const a = -.5 + i * .95, X = x + Math.cos(a) * R * (.6 - .2 * i), V = Y + Math.sin(a) * R * (.6 - .2 * i); for (let m = 16; m--;)
                F.shard(X + rnd(-8, 8) * k, V + rnd(-8, 8) * k, rnd(-70, 130) * k, rnd(-60, 60) * k, rnd(1.1, 3.2) * k, ['#e9b868', '#8a4f1e', ''], { vz: rnd(40, 190), life: rnd(.5, .9) }); }));
            one('in', t >= END, () => { press(S, me.el, .9); spray(F, me.x, me.y, -Math.PI / 2, 1.3, 26, 200 * k, 'heal', { fall: -40 }); F.puff('heal', me.x, me.y, 0, 0, me.h * .5, me.w * .55, .5, { a: .55, add: true }); });
        } };
});
const poisonerBrew = timed((w) => {
    const { S, F, hi: g, me, k } = w, FALL = [520, 1000, 1480], BOIL = 1700, FULL = 2560, END = 3260, one = once(), H = Math.min(me.t - w.view.t + 20, 170 * k) + 30, X = [.3, .62, .45], C = [['#fff1c4', '#c99a3c'], ['#d9c1ff', '#6a3f9e'], ['#d8f29a', '#4c7a1c']];
    return { ms: END, begin() { press(S, me.el, .4); }, step(t) {
            const n = FALL.filter((f) => t >= f).length, lv = FALL.reduce((a, f, i) => a + [.34, .24, .26][i] * out(part(t, f, f + 340), 2), 0) + .08 * part(t, BOIL, FULL), mx = both(part(t, FALL[1], BOIL + 520)), boil = .12 + .88 * hold(t, BOIL - 150, BOIL + 250, FULL + 100, END), tilt = n ? .5 * ring(t - FALL[n - 1], 260, 70) * (n % 2 ? 1 : -1) : 0, off = both(part(t, FULL + 260, END));
            if (n)
                put(g, BREW, me.l, me.t, me.w, me.h, fine(), { t: t / 1000, LV: lv, MIX: mx, BOIL: boil, TILT: tilt, AL: 1 - off });
            FALL.forEach((f, i) => {
                const q = part(t, f - 330, f), x = me.l + me.w * X[i];
                if (q > 0 && q < 1) {
                    const y = me.t - H * (1 - q * q), r = 6.5 * k;
                    g.beginPath();
                    g.moveTo(x, y - r * (1.9 + q));
                    g.quadraticCurveTo(x + r * 1.25, y, x, y + r);
                    g.quadraticCurveTo(x - r * 1.25, y, x, y - r * (1.9 + q));
                    const l = g.createRadialGradient(x - r * .35, y - r * .3, .5, x, y, r * 1.6);
                    l.addColorStop(0, '#ffffff');
                    l.addColorStop(.25, C[i][0]);
                    l.addColorStop(1, C[i][1]);
                    g.fillStyle = l;
                    g.fill();
                }
                one(i, t >= f, () => { press(S, me.el, .45); drops(F, x, me.t + me.h * (1 - lv) + 4, 12, 210 * k, C[i]); });
            });
            if (t > BOIL && t < FULL + 260)
                for (let i = times(.7); i--;) {
                    const s = Math.random() < .5 ? -1 : 1, x = me.x + s * me.w * rnd(.1, .5);
                    F.puff('poi', x, me.t + 4, s * rnd(10, 46) * k, rnd(-26, -8) * k, 6, rnd(16, 28) * k, rnd(.7, 1.2), { a: .62, fall: 95 * k, drag: 1.4 });
                }
        } };
});
const bed = (w, max) => { const L = Math.min(w.view.w * .84, max * w.k), [x, y] = fit(w, w.me.x, w.me.y, L, L * .3); return { L, x, y }; };
const poisonerCoat = timed((w) => {
    const { S, F, hi: g, me, k } = w, { L, x, y } = bed(w, 320), LAY = 420, FLOW = [820, 1980], OFF = 2560, END = 2960, A = .13, one = once(), C = ['#d9f0a0', '#4f7d26'], X = (q) => x + (q - .5) * L * Math.cos(A), Y = (q) => y + (q - .5) * L * Math.sin(A);
    return { ms: END, step(t) {
            const q = inn(part(t, 60, LAY), 1.6), off = inn(part(t, OFF, END), 1.5), b = ring(t - LAY, 90, 34), f = both(seg(t, FLOW)), z = (1.35 - .35 * q) * (1 - .6 * off);
            at(g, X(0) - (1 - z) * -L * .5 * 0, Y(0) - (1 - q) * 90 * k + 3 * k * b, A + (1 - q) * -.3 + .02 * b, 1, 1, () => { g.translate(L * .5, 0); g.scale(z, z); g.translate(-L * .5, 0); blade(g, L, 'poi', f, t, Math.min(1, q * 3) * (1 - off), .21); });
            one('lay', t >= LAY, () => { press(S, me.el, .8); spray(F, x, y + 6 * k, 0, Math.PI, 14, 170 * k, 'steel'); });
            if (t > FLOW[0] - 180 && t < FLOW[0] + 620)
                for (let i = times(.8); i--;) {
                    const X0 = X(.24) + rnd(-3, 3);
                    F.dot('d', X0, Y(.24) - 74 * k, 0, 190 * k, { c: C, r: rnd(2, 3.8) * k, life: .3, fall: 260, drag: 0 });
                }
            if (f > .1 && t < OFF)
                for (let i = times(f > .97 ? .22 : .1); i--;) {
                    const u = f > .97 && Math.random() < .7 ? .985 : rnd(.24, .2 + .78 * f);
                    F.dot('d', X(u), Y(u) + L * .03, rnd(-6, 6), 14, { c: C, r: rnd(1.8, 3.4) * k, life: rnd(.5, .75), fall: 420, drag: .4 });
                    F.puff('poi', X(u), Y(u) + 40 * k, rnd(-14, 14), rnd(-34, -12), 3, rnd(9, 17) * k, rnd(.5, .8), { a: .55 });
                }
            one('in', t >= END - 40, () => { press(S, me.el, .6); smoke(F, 'poi', me.x, me.y, 0, Math.PI, 8, 90 * k, 20 * k); });
        } };
});
const SHED = {
    acid: (F, x, y, a, k) => { drops(F, x, y, 1, 90 * k, [TONES.acid.lite, TONES.acid.mid]); if (Math.random() < .4)
        F.puff('acid', x, y, rnd(-20, 20), rnd(-40, -10), 3, rnd(8, 15) * k, rnd(.3, .6), { a: .6 }); },
    cold: (F, x, y, a, k) => { F.puff('cold', x, y, rnd(-16, 16), rnd(-6, 26), 4, rnd(12, 22) * k, rnd(.5, .9), { a: .55 }); if (Math.random() < .5)
        F.spark(x, y, rnd(-40, 40), rnd(-20, 50), 'cold', { len: .004, fall: 120, life: rnd(.4, .8) }); },
    fire: (F, x, y, a, k) => { F.puff('fire', x, y, rnd(-16, 16), rnd(-90, -40) * k, 5, rnd(11, 20) * k, rnd(.25, .45), { a: .95 }); if (Math.random() < .4)
        F.spark(x, y, rnd(-50, 50), rnd(-130, -30), 'fire', { fall: -40 }); },
    elec: (F, x, y, a, k) => { if (Math.random() < .6)
        F.spark(x, y, rnd(-170, 170) * k, rnd(-170, 170) * k, 'elec', { fall: 0, life: rnd(.08, .22) }); },
    poi: (F, x, y, a, k) => { F.puff('poi', x, y, rnd(-20, 20), rnd(4, 40), 5, rnd(14, 24) * k, rnd(.6, 1), { a: .55, fall: 30 }); },
};
const CATCH = { acid: [900, 1950], cold: [760, 2050], fire: [900, 1560], elec: [1000, 1300], poi: [820, 2000] };
const chromatic = timed((w) => {
    var _a;
    const { S, F, lo, hi: g, me, view: v, k } = w, kind = SHED[(_a = w.opts) === null || _a === void 0 ? void 0 : _a.type] ? w.opts.type : 'fire', L = Math.min(v.w * .62, 236 * k), TURN = [260, 1180], OFF = 2560, END = 2980, one = once(), T0 = TONES[kind], [x, y] = fit(w, me.x, me.y, L * 1.24, L * 1.24);
    return { ms: END, begin() { press(S, me.el, .6); }, step(t) {
            const up = out(part(t, 0, 300), 2), q = both(seg(t, TURN)), off = inn(part(t, OFF, END), 1.6), a = -Math.PI * .8 + TAU * q + .02 * Math.sin(t / 240), c = both(seg(t, CATCH[kind])), z = up * (1 - .7 * off), cx = mix(x, me.x, off), cy = mix(y, me.y, off), R0 = -L * .42 * z, tip = (u) => ([cx + Math.cos(a) * (R0 + L * u * z), cy + Math.sin(a) * (R0 + L * u * z)]);
            const [mx, my] = tip(.6);
            F.light(lo, mx, my, L * .55, .4 * c * (1 - off), T0.rgb);
            at(g, cx, cy, a, z, z, () => { g.translate(-L * .42, 0); blade(g, L, kind, c, t, Math.min(1, up * 2) * (1 - off * .9), .21); });
            if (c > .04 && t < OFF) {
                const fr = c < 1 ? .2 + .8 * c : 1;
                for (let i = times(c < 1 ? 1.6 : .6); i--;) {
                    const u = c < 1 && Math.random() < .55 ? fr : rnd(.22, fr), [X, Y] = tip(u);
                    SHED[kind](F, X, Y, a, k);
                }
                if (kind === 'elec' && Math.random() < .1) {
                    const [X, Y] = tip(rnd(.3, .9)), b = rnd(0, TAU);
                    volt(g, jag(X, Y, X + Math.cos(b) * 34 * k, Y + Math.sin(b) * 34 * k, 10 * k, 5), 1.4 * k, .9);
                }
            }
            one('full', c >= 1, () => { const [X, Y] = tip(1); shove(S, { x: X, y: Y }, { push: 7, far: 130 * k, list: rest(w) }); for (let i = 14; i--;) {
                SHED[kind](F, X + rnd(-9, 9), Y + rnd(-9, 9), a, k * 1.3);
            } });
            one('in', t >= END - 30, () => { press(S, me.el, .9); spray(F, me.x, me.y, 0, Math.PI, 22, 230 * k, T0.spark, { fall: 0 }); });
        } };
});
const telekinetic = timed((w) => {
    const { S, F, me, k, view: v } = w, p = foe(w, 140 * k), dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, LIFT = [260, 900], PUSH = [980, 1840], DROP = 2160, HOME = [2440, 2980], far = 58 * k, ux = dx / D, uy = dy / D, one = once(), X = clamp(p.x + ux * far, v.l + p.w * .5 + 3, v.l + v.w - p.w * .5 - 3) - p.x, Y = clamp(p.y + uy * far, v.t + p.h, v.t + v.h - p.h) - p.y;
    const way = (t) => both(seg(t, PUSH)) * (1 - both(seg(t, HOME))), up = (t) => both(seg(t, LIFT)) * (1 - inn(part(t, DROP - 90, DROP), 1.6));
    return { ms: HOME[1] + 60, begin() {
            go(w, p, LIFT[0], HOME[1], (t) => { const u = up(t), q = way(t), s = ring(t - DROP, 100, 38); return { x: X * q + Math.sin(t / 27) * 1.1 * u, y: Y * q - 9 * k * u + (t > DROP ? 3 * k * s : 0), r: 1.6 * u * Math.sin(t / 210), sx: 1 + .055 * u, sy: 1 + .055 * u - (t > DROP ? .07 * s : 0) }; }, 70);
            go(w, me, 60, DROP + 160, (t) => { const u = hold(t, 60, LIFT[1], DROP - 60, DROP + 100), z = hold(t, PUSH[0], PUSH[0] + 200, PUSH[1], DROP); return { x: ux * (5 * u + 5 * z) * k + Math.sin(t / 16) * .7 * z, y: uy * (5 * u + 5 * z) * k, sx: 1 - .02 * u, sy: 1 - .02 * u }; }, 50);
        }, step(t) {
            const u = up(t), q = way(t), cx = p.x + X * q, cy = p.y + Y * q;
            if (t > 120 && t < DROP - 120)
                for (let i = times(1.5); i--;) {
                    const a = rnd(0, TAU), c = Math.cos(a), s = Math.sin(a);
                    F.dot('s', cx + c * p.w * .56, cy + s * p.h * .7 + 8 * k, X * .5 * (t > PUSH[0] ? 1 : 0) + rnd(-8, 8), rnd(-52, -16) * k, { ramp: [[.4, '#ffffff'], [1, '#a996ff']], r: rnd(.7, 1.9) * k, fall: -14, drag: .6, len: .004, life: rnd(.6, 1.2) });
                }
            if (t > PUSH[0] && t < PUSH[1])
                for (let i = times(.8); i--;) {
                    const s = rnd(-1, 1);
                    F.puff('dust', cx - ux * p.w * .45 + uy * s * p.h, cy + p.h * .5 - uy * p.h * .4, -ux * 26, -uy * 26 + 6, 4, rnd(10, 18) * k, rnd(.4, .7), { a: .7, lo: true });
                }
            one('drop', t >= DROP, () => { dust(w, p.x + X, p.y + Y + p.h * .5, p.w * .5, 16); shove(S, { x: p.x + X, y: p.y + Y }, { push: 5, far: 110, list: rest(w, p) }); });
            void u;
        } };
});
function starWing(g, s, side, c, a, fl) {
    if (a <= .01)
        return;
    const arm = mix(-.95, -.62, c) + fl * .05, W = ([Math.cos(arm) * s * mix(.72, .5, c), Math.sin(arm) * s * mix(.72, .42, c)]), N = 5;
    const tips = Array.from({ length: N }, (_, i) => { const u = i / (N - 1), b = mix(mix(-.35, 1.5, u), mix(1.15, 2.5, u), c) + fl * .06 * (1 - u), l = s * mix(mix(1.12, .8, u), mix(1.16, .92, u), c); return ([W[0] + Math.cos(b) * l, W[1] + Math.sin(b) * l]); });
    g.save();
    g.scale(side, 1);
    g.globalAlpha *= a;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(...W);
    g.lineTo(...tips[0]);
    for (let i = 1; i < N; i++) {
        const [x0, y0] = tips[i - 1], [x1, y1] = tips[i];
        g.quadraticCurveTo(mix((x0 + x1) / 2, W[0], .26), mix((y0 + y1) / 2, W[1], .26), x1, y1);
    }
    g.quadraticCurveTo(s * .2, s * .3, 0, 0);
    g.closePath();
    const l = g.createLinearGradient(W[0], W[1], tips[2][0], tips[2][1]);
    l.addColorStop(0, 'rgba(255, 226, 160, .5)');
    l.addColorStop(1, 'rgba(236, 190, 108, .16)');
    g.fillStyle = l;
    g.fill();
    g.shadowColor = 'rgb(255, 206, 120)';
    g.shadowBlur = 9;
    g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = 'rgba(255, 232, 178, .95)';
    g.lineWidth = s * .014 + .5;
    g.stroke();
    g.lineWidth = s * .024 + .8;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(...W);
    for (const p of tips) {
        g.moveTo(...W);
        g.lineTo(...p);
    }
    g.stroke();
    g.fillStyle = '#fffdf4';
    for (const [i, p] of [[0, 0], W, ...tips].entries()) {
        g.beginPath();
        g.arc(p[0], p[1], (i === 1 ? .034 : .024) * s + .8, 0, TAU);
        g.fill();
    }
    g.restore();
}
const protectiveWings = timed((w) => {
    const { S, F, lo, hi: g, me, k, view: v } = w, s = clamp(me.w * .78, 88, 150) * Math.min(1.15, k), OPEN = [120, 720], SHUT = [980, 1340], REST = 2150, AWAY = 2720, one = once(), [x, y] = [clamp(me.x, v.l + s * .7, v.l + v.w - s * .7), clamp(me.t + 4 * k, v.t + s * .8, v.t + v.h - s * .7)];
    return { ms: AWAY + 60, begin() { press(S, me.el, .6); }, step(t) {
            const up = out(seg(t, OPEN), 2), c = .8 * inn(seg(t, SHUT), 1.7) * (1 - both(part(t, REST, REST + 380))), a = up * (1 - part(t, REST + 180, AWAY)), hit = ring(t - SHUT[1], 160, 40), fl = Math.sin(t / 170) + 2 * hit;
            F.light(lo, x, y, s * 1.5, .3 * a, '255, 210, 130');
            for (const d of [-1, 1])
                at(g, x + d * 7 * k, y + 5 * k * hit, 0, up, up, () => starWing(g, s, d, clamp(c + .05 * hit * (t > SHUT[1] ? 1 : 0)), a, fl));
            if (t < OPEN[1])
                for (let i = times(.8); i--;)
                    F.spark(x + rnd(-1, 1) * s * up, y - rnd(0, .8) * s * up, rnd(-30, 30), rnd(-50, 10), 'gold', { fall: 40, len: .004 });
            one('shut', t >= SHUT[1], () => { press(S, me.el, .7); shove(S, { x: me.x, y: me.y }, { push: 13, far: 190 * k, ms: 420, list: rest(w) }); for (const d of [-1, 1])
                smoke(F, 'dust', me.x + d * me.w * .5, me.y + 8 * k, d > 0 ? 0 : Math.PI, .7, 12, 340 * k, 30 * k, { drag: 2.4 }); spray(F, me.x, me.y - 6 * k, -Math.PI / 2, 1.6, 26, 280 * k, 'gold'); });
        } };
});
const mascotSwap = timed((w) => {
    const { S, F, lo, me, k } = w, p = foe(w, 135 * k), cx = (me.x + p.x) / 2, cy = (me.y + p.y) / 2, dx = me.x - cx, dy = me.y - cy, D = Math.hypot(dx, dy) || 1, R = D * .42, GO = [200, 1180], STAY = 1720, HOME = 2700, one = once(), alone = p.el === me.el;
    const turn = (t) => (both(seg(t, GO)) + both(part(t, STAY, HOME))) * Math.PI;
    const spot = (b) => [cx + dx * Math.cos(b) - dy / D * R * Math.sin(b), cy + dy * Math.cos(b) + dx / D * R * Math.sin(b)];
    const marks = [];
    let was = 0;
    const run = (t) => (t < GO[1] ? seg(t, GO) : part(t, STAY, HOME)), leap = (t) => (t > GO[0] && t < GO[1]) || (t > STAY && t < HOME) ? Math.abs(Math.sin(run(t) * Math.PI * 4)) : 0;
    return { ms: HOME + 160, begin() { if (alone) {
            press(S, me.el, .8);
            return;
        } for (const q of [me, p])
            go(w, q, GO[0], HOME, (t) => { const b = turn(t) + (q === p ? Math.PI : 0), [X, Y] = spot(b), h = q === p ? leap(t) : hump(run(t), 0, 1), l = ring(t - GO[1], 110, 40); return { x: X - q.x, y: Y - q.y - (q === p ? 9 : 5) * k * h + (t > GO[1] && t < STAY ? 3 * l : 0), r: (q === p ? 4 : 1.5) * Math.sin(run(t) * Math.PI * 4), sx: 1 + .05 * h, sy: 1 + .05 * h }; }, 80); }, step(t) {
            if (alone)
                return;
            const b = turn(t), moving = run(t) > .02 && run(t) < .98;
            if (moving && b - was > .3) {
                was = b;
                const [X, Y] = spot(b + Math.PI), [X2, Y2] = spot(b + Math.PI + .05), a = Math.atan2(Y2 - Y, X2 - X), m = marks.length % 2 ? 1 : -1;
                marks.push({ x: X - Math.sin(a) * m * 7 * k, y: Y + p.h * .3 + Math.cos(a) * m * 7 * k, a: a + Math.PI / 2, T: t });
            }
            for (const m of marks)
                dent(lo, 'cat', m.x, m.y, 8.5 * k, m.a, 1 - part(t, m.T + 500, m.T + 1300), '255, 206, 130');
            if (moving)
                for (let i = times(.5); i--;) {
                    const [X, Y] = spot(b);
                    F.spark(X + rnd(-.4, .4) * me.w, Y + me.h * .4, rnd(-30, 30), rnd(-10, 30), 'gold', { fall: 60, len: .004 });
                }
            [GO[1], HOME].forEach((T, i) => one(i, t >= T, () => { for (const q of [me, p])
                dust(w, q.x, q.t + q.h, q.w * .5, 8); }));
        } };
});
const maelstrom = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, R = Math.min(v.w * .62, 250 * k, v.h * .4), H = R * .82, GROW = [100, 900], IN = 2500, END = 3080, BOLTS = [1000, 1380, 1760, 2140], near4 = near(w, me, 7), one = once();
    const bolts = [];
    return { ms: END + 60, begin() {
            press(S, me.el, .7);
            for (const p of near4) {
                const a = Math.atan2(p.y - me.y, p.x - me.x), f = 13 * k * Math.exp(-Math.hypot(p.x - me.x, p.y - me.y) / (190 * k)) + 2;
                go(w, p, 300, END, (t) => { const h = hold(t, 300, 1100, IN, END), s = Math.sin(t / 120 + a * 2); return { x: -Math.sin(a) * f * h + s * 1.2 * h, y: Math.cos(a) * f * h, r: h * (f * .22 + .5 * s) }; }, 60);
            }
        }, step(t) {
            const u = out(seg(t, GROW), 1.8), c = inn(part(t, IN, END), 1.6), z = mix(u, .12, c), al = Math.min(1, u * 1.6) * (1 - part(c, .7, 1)), X = me.x, Y = me.y;
            F.light(lo, X, Y, R * 1.1, .28 * al, '110, 150, 255');
            cloud(lo, X, Y, R * 2 * z, H * 2 * z, t * 1.2, { sky: SKY.storm, RAD: 1, HOLE: .34 * (1 - c), SPIN: 1.2 + t / 520, S: 5, AL: .93 * al, q: .5 });
            BOLTS.forEach((T, i) => one(i, t >= T, () => { const a = i * 2.3 + .5, b = a + rnd(.9, 1.5), x0 = X + Math.cos(a) * R * .72, y0 = Y + Math.sin(a) * H * .72, x1 = X + Math.cos(b) * R * .5, y1 = Y + Math.sin(b) * H * .62; bolts.push({ pts: (jag(x0, y0, x1, y1, 26 * k, 6)), T }); spray(F, x1, y1, 0, Math.PI, 14, 260 * k, 'elec', { fall: 0, life: rnd(.12, .3) }); const n = w.near(x1, y1, [me]); if (n)
                press(S, n.el, .5); }));
            for (const b of bolts) {
                const q = part(t, b.T, b.T + 300);
                if (q < 1) {
                    volt(g, b.pts, 2.2 * k * (1 - q * .5), 1 - q * q);
                    F.light(lo, b.pts[0][0], b.pts[0][1], 70 * k, .55 * (1 - q), '160, 195, 255');
                }
            }
            if (t > 300 && t < IN)
                for (let i = times(1.6 * Math.min(2, w.f)); i--;) {
                    const a = rnd(0, TAU), d = rnd(.5, .95), vv = rnd(190, 330) * k;
                    F.spark(X + Math.cos(a) * R * d, Y + Math.sin(a) * H * d, -Math.sin(a) * vv, Math.cos(a) * vv, 'water', { fall: 60, life: rnd(.25, .5), len: .03, r: rnd(.5, 1.1) });
                }
            one('in', t >= END - 40, () => { press(S, me.el, 1); shove(S, me, { push: 8, far: 160, list: rest(w) }); spray(F, X, Y, 0, Math.PI, 30, 300 * k, 'elec', { fall: 0 }); });
        } };
});
const bulwark = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k, f } = w, FROM = 240, TILL = 1760, HOME = [2300, 2860], x0 = v.l - 40 * k, x1 = v.l + v.w + 60 * k, X = (t) => mix(x0, x1, part(t, FROM, TILL)), T = (x) => mix(FROM, TILL, part(x, x0, x1)), HIT = T(me.l), one = once(), band = Math.min(v.h * .5, 230 * k), top = Math.max(v.t, me.y - band), low = Math.min(v.t + v.h, me.y + band);
    const N = Math.round(9 * Math.min(1.5, (low - top) / (300 * k))), clods = Array.from({ length: N }, (_, i) => { const y = mix(top - me.y, low - me.y, (i + .5) / N) + rnd(-6, 6) * k, mine = Math.abs(y) < me.h * .55; return { y, mine, r: rnd(17, 27) * k * (mine ? 1.15 : 1), lag: rnd(-34, 6) * k - (mine ? 20 * k : 0), s: rnd(0, 6), k: i % 3 ? 3 : 0 }; });
    return { ms: HOME[1], begin() {
            for (const p of cards(w)) {
                const s = T(p.l), d = Math.min(30 * k, v.l + v.w - p.l - p.w + 14 * k) * (Math.abs(p.y - me.y) < band ? 1 : .35), r = rnd(-2.6, 2.6);
                go(w, p, s, HOME[1], (t) => { const q = out(part(t, s, s + 420), 2.4) * (1 - both(seg(t, HOME))); return { x: d * q, y: 2 * Math.sin((t - s) / 30) * Math.exp(-(t - s) / 260), r: r * q }; }, 56);
            }
            go(w, me, 60, HIT + 1000, (t) => { const h = hold(t, 60, 320, HIT + 560, HIT + 1000), s = ring(t - HIT, 170, 34); return { x: 3 * k * s, y: 3.5 * k * h, sx: 1 - .035 * h - .03 * s, sy: 1 - .035 * h + .03 * s }; }, 50);
        }, step(t) {
            const x = X(t);
            for (const c of clods) {
                const cx = x + c.lag, u = t - T(me.l - c.lag);
                if (t < FROM - 60 || cx > x1 + 60 * k || (c.mine && u >= 0))
                    continue;
                const away = c.mine ? 0 : both(part(cx, me.l - 60 * k, me.l + 40 * k)) * (1 - both(part(cx, me.l + me.w, me.l + me.w + 190 * k))) * Math.max(0, me.h * .5 + c.r + 8 * k - Math.abs(c.y)) * Math.sign(c.y || 1);
                rolling(g, c, cx, me.y + c.y + away - Math.abs(Math.sin(cx / c.r / 1.7 + c.s)) * 7 * k, c.r, c.k, [c.s, c.s * .7, -cx / c.r], c.s, t);
            }
            if (t > FROM && t < TILL)
                for (let i = times(5 * Math.min(1.8, f)); i--;) {
                    const y = rnd(top, low), e = 1 - Math.abs(y - me.y) / band;
                    if (x > me.l - 4 && Math.abs(y - me.y) < me.h * .62 + (x - me.l) * .1 && x < me.l + me.w + 190 * k)
                        continue;
                    const V = rnd(20, 90) * k;
                    if (i % 3)
                        F.puff('dust', x + rnd(-50, -10) * k, y + 10 * k, V, rnd(-34, 4), 9 * k, rnd(22, 38) * k * (.5 + .6 * e), rnd(.4, .7), { a: .7 });
                    else
                        F.shard(x, y, V * 2, rnd(-60, 40), rnd(2, 5) * k, ['#8a6a48', '#4a3422', ''], { vz: rnd(60, 260), life: rnd(.5, .9) });
                }
            one('foot', t >= 200, () => dust(w, me.x, me.t + me.h, me.w * .5, 10));
            one('hit', t >= HIT, () => { for (const s of [-1, 1]) {
                smoke(F, 'dust', me.l, me.y + s * me.h * .4, s * 1.05, .3, 16, 460 * k, 40 * k, { drag: 2.2, a: .95 });
                for (let i = 14; i--;)
                    F.shard(me.l, me.y + s * rnd(0, .5) * me.h, rnd(-150, 120) * k, s * rnd(90, 320) * k, rnd(2.5, 7) * k, ['#a08058', '#54391f', ''], { vz: rnd(100, 360) });
            } spray(F, me.l, me.y, Math.PI, 1.2, 24, 320 * k, 'gold'); });
            F.light(lo, me.l, me.y, 60 * k, .5 * hump(t, HIT - 20, HIT + 380), '255, 214, 150');
        } };
});
const preciseAim = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, p = foe(w, 175 * k), dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, A = p.el === me.el ? 0 : Math.atan2(dy, dx), edge = Math.min(p.w * .5 / Math.max(.02, Math.abs(Math.cos(A))), p.h * .5 / Math.max(.02, Math.abs(Math.sin(A)))), L = clamp(D - edge + 26 * k, 176 * k, 290 * k), gx = p.x - Math.cos(A) * (edge + 7 * k), gy = p.y - Math.sin(A) * (edge + 7 * k), STILL = 1720, BACK = 2480, END = 2880, one = once();
    return { ms: END + 40, begin() { press(S, me.el, .5); }, step(t) {
            const inq = out(part(t, 60, 460), 2.2), calm = 1 - part(t, 460, STILL), wob = calm * calm * calm ** .2, off = inn(part(t, BACK, END), 1.5), a = A + wob * (.13 * Math.sin(t / 118) + .07 * Math.sin(t / 47)) * Math.min(1, (t - 200) / 400), pull = 30 * k * (1 - inq) + 14 * k * wob * Math.sin(t / 160) + off * L * .6, x = gx - Math.cos(A) * (L + pull), y = gy - Math.sin(A) * (L + pull);
            at(g, x, y, a, 1, 1, () => blade(g, L, 'steel', 0, t, inq * (1 - off), .19));
            const q = hold(t, STILL, STILL + 240, BACK - 60, END - 120), tx = x + Math.cos(a) * L, ty = y + Math.sin(a) * L;
            F.light(g, tx, ty, 26 * k * q, .95 * q, '255, 238, 200');
            F.light(lo, tx, ty, 90 * k * q, .3 * q, '255, 220, 150');
            if (q > 0) {
                g.fillStyle = '#ffffff';
                g.beginPath();
                g.arc(tx, ty, 2.6 * k * q, 0, TAU);
                g.fill();
            }
            one('still', t >= STILL, () => { if (p.el !== me.el)
                go(w, p, STILL, END, (u) => ({ x: Math.cos(A) * 2.6 * k * hold(u, STILL, STILL + 200, BACK, END), sx: 1 - .02 * hold(u, STILL, STILL + 200, BACK, END) })); spray(F, tx, ty, 0, Math.PI, 8, 60 * k, 'gold', { fall: 0 }); });
            one('in', t >= END - 60, () => { press(S, me.el, .7); spray(F, me.x, me.y, 0, Math.PI, 14, 150 * k, 'steel'); });
        } };
});
const demoralize = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 130 * k), tw = twin(w, me), alone = p.el === me.el, dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, ux = alone ? 1 : dx / D, uy = alone ? 0 : dy / D, reach = Math.max(12 * k, D - Math.min((me.w + p.w) * .5 / Math.max(.02, Math.abs(ux)), (me.h + p.h) * .5 / Math.max(.02, Math.abs(uy))) + 5 * k), HIT = 470, RISE = [820, 1220], DOWN = [2280, 2620], END = 3000, one = once();
    const back = Math.min(26 * k, Math.max(4, Math.min(ux > 0 ? v.l + v.w - p.l - p.w : ux < 0 ? p.l - v.l : 99, 99) + 14 * k));
    return { ms: END, begin() {
            tw.take();
            if (alone)
                return;
            go(w, p, HIT, END, (t) => { const s = ring(t - HIT, 130, 40), h = hold(t, RISE[0], RISE[1] + 160, DOWN[0] + 60, END), c = hold(t, RISE[0] + 160, RISE[0] + 460, DOWN[0], DOWN[1]); return { x: ux * (12 * k * s + back * h) + Math.sin(t / 21) * 1.9 * c, y: uy * (9 * k * s + back * .7 * h), r: 3 * s + Math.sin(t / 29) * .7 * c, sx: 1 - .13 * h, sy: 1 - .13 * h }; }, 90);
            tone(w, p, HIT, END, 'grayscale(.85) brightness(1.18) contrast(.86)', .32, .72);
        }, step(t) {
            if (!tw.away)
                return;
            const go1 = inn(part(t, 240, HIT), 1.8) * (1 - both(part(t, HIT + 40, RISE[0]))), wind = hump(t, 60, 260), h = both(seg(t, RISE)) * (1 - inn(seg(t, DOWN), 1.6)), z = 1 + .3 * h, lean = 20 * k * h, x = ux * (reach * go1 - 9 * k * wind + lean), y = uy * (reach * go1 - 9 * k * wind + lean) - 12 * k * h;
            if (h > .01) {
                g.save();
                g.shadowColor = `rgba(4, 3, 9, ${.6 * h})`;
                g.shadowBlur = 26 * k;
                g.shadowOffsetX = ux * 20 * k * h * 2;
                g.shadowOffsetY = (uy * 20 + 10) * k * h * 2;
                tw.draw(g, { x, y, sx: z, sy: z });
                g.restore();
            }
            else
                tw.draw(g, { x, y, sx: 1 + .03 * go1, sy: 1 - .03 * go1 });
            one('hit', t >= HIT, () => { spray(F, me.x + ux * (reach + me.w * .5 * Math.abs(ux)), me.y + uy * (reach + me.h * .5), Math.atan2(uy, ux) + Math.PI, 1.3, 30, 380 * k, 'steel'); });
            one('down', t >= DOWN[1], () => { tw.put(.9); dust(w, me.x, me.t + me.h, me.w * .5, 14); shove(S, me, { push: 6, far: 130, list: rest(w, p) }); });
        } };
});
const portalSense = timed((w) => {
    const { S, F, lo, me, view: v } = w, far = Math.max(...[[v.l, v.t], [v.l + v.w, v.t], [v.l, v.t + v.h], [v.l + v.w, v.t + v.h]].map(([x, y]) => Math.hypot(x - me.x, y - me.y))), W = clamp(far * .34, 120, 300), GO = 260, END = 3160, V = (far + W) / (END - GO), T = (d) => GO + d / V, one = once(), q = v.w > 700 ? .4 : .6;
    return { ms: END, begin() {
            press(S, me.el, 1);
            S.move(me.el, [{ filter: 'none' }, { filter: 'brightness(1.4)', offset: .3 }, { filter: 'none' }], { duration: 900 });
            for (const p of cards(w)) {
                const d = Math.hypot(p.x - me.x, p.y - me.y), s = T(d - W * .1), e = s + W / V;
                go(w, p, s, e, (t) => { const h = hump(t, s, e); return { y: -7 * h, sx: 1 + .045 * h, sy: 1 + .045 * h }; }, 24);
            }
        }, step(t) {
            const FR = (t - GO) * V;
            if (FR < 4)
                return;
            const A = { t: t / 1000, MODE: 0, C: [me.x - v.l, me.y - v.t], FR, WD: W, AL: 1 - .5 * part(t, END - 500, END) };
            lo.save();
            lo.globalAlpha = .3;
            put(lo, BEYOND, v.l, v.t, v.w, v.h, q * .7, A);
            lo.restore();
            w.gaps(lo, () => { put(lo, BEYOND, v.l, v.t, v.w, v.h, q, A); });
            for (let i = times(2 * Math.min(2, w.f)); i--;) {
                const a = rnd(0, TAU), d = FR - rnd(0, W * .8), x = me.x + Math.cos(a) * d, y = me.y + Math.sin(a) * d;
                if (x > v.l && x < v.l + v.w && y > v.t && y < v.t + v.h)
                    F.dot('s', x, y, rnd(-10, 10), rnd(-26, -6), { ramp: [[.5, '#ffffff'], [1, '#9fb2ff']], r: rnd(.6, 1.5), fall: 0, len: .002, life: rnd(.4, .9) });
            }
            one('wave', FR > 30, () => spray(F, me.x, me.y, 0, Math.PI, 18, 160, 'elec', { fall: 0 }));
        } };
});
const portalCracker = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, tw = twin(w, me), PUSH = [340, 860, 1400], WIDE = [.16, .42, 1], OPEN = 30 * k, SLAM = 2640, H = clamp(me.h * 2.1, 100 * k, 190 * k), one = once(), [, cy] = fit(w, me.x, me.y, 80, H);
    const gap = (t) => { let q = 0; PUSH.forEach((T, i) => { const to = WIDE[i], u = t - T; if (u > 0)
        q = to * (1 + .28 * ring(u, 120, 42)) - (to - (WIDE[i - 1] || 0)) * (1 - out(part(u, 0, 190), 2.4)); }); return Math.max(0, q + (t > PUSH[2] + 300 ? .06 * Math.sin(t / 24) : 0)) * (1 - inn(part(t, SLAM - 150, SLAM), 2)); };
    return { ms: SLAM + 420, begin() { tw.take(); }, step(t) {
            const q = gap(t), o = q * OPEN;
            if (tw.away) {
                if (o > .6) {
                    F.light(lo, me.x, cy, H * .7, .5 * Math.min(1, q), '150, 170, 255');
                    put(g, BEYOND, me.x - o * 1.7 - 14, cy - H / 2, o * 3.4 + 28, H, fine(), { t: t / 1000, MODE: 1, C: [0, 0], FR: 0, WD: o * 1.05, AL: 1 });
                }
                const pic = tw.pic, strain = PUSH.reduce((a, T) => a + hump(t, T - 190, T), 0), sh = t > PUSH[2] && t < SLAM ? Math.sin(t / 17) * 1.1 : 0;
                if (pic)
                    for (const d of [-1, 1])
                        at(g, me.x + d * (o + 3 * k * strain * -1), me.y + sh * d, d * .02 * q, 1, 1, () => g.drawImage(pic, d < 0 ? 0 : pic.width / 2, 0, pic.width / 2, pic.height, d < 0 ? -me.w / 2 : 0, -me.h / 2, me.w / 2, me.h));
            }
            PUSH.forEach((T, i) => one(i, t >= T, () => { spray(F, me.x, cy, -Math.PI / 2, .5, 8 + i * 7, 260 * k, 'elec', { fall: 60 }); spray(F, me.x, cy, Math.PI / 2, .5, 8 + i * 7, 260 * k, 'elec', { fall: 60 }); shove(S, me, { push: 4 + i * 3, far: 120, list: rest(w) }); }));
            if (t > PUSH[2] && t < SLAM - 200)
                for (let i = times(1.3); i--;) {
                    const d = Math.random() < .5 ? -1 : 1, x = me.x + d * rnd(50, 130) * k, y = cy + rnd(-.6, .6) * H;
                    F.puff('dust', x, y, 0, 0, 6 * k, 3, .8, { a: .8, to: { x: me.x, y: cy + (y - cy) * .4, k: 9 }, drag: 1 });
                }
            one('slam', t >= SLAM, () => { tw.put(1); spray(F, me.x, cy, -Math.PI / 2, .3, 22, 420 * k, 'elec', { fall: 0 }); spray(F, me.x, cy, Math.PI / 2, .3, 22, 420 * k, 'elec', { fall: 0 }); shove(S, me, { push: 11, far: 150, list: rest(w) }); dust(w, me.x, me.t + me.h, me.w * .5, 12); });
        } };
});
const FOUR = [['blood', 'fire', '255, 110, 80'], ['force', 'force', '170, 150, 255'], ['rad', 'rad', '255, 226, 150'], ['snd', 'snd', '200, 222, 250']];
const chaoticFlare = timed((w) => {
    var _a, _b, _c, _d;
    const { S, F, lo, me, view: v, k } = w, row = clamp(Number(((_c = /(\d)$/.exec(((_b = (_a = w.opts) === null || _a === void 0 ? void 0 : _a.rows) === null || _b === void 0 ? void 0 : _b[0]) || '')) === null || _c === void 0 ? void 0 : _c[1]) || ((_d = w.opts) === null || _d === void 0 ? void 0 : _d.total) || 1) - 1, 0, 3), order = [0, 1, 2, 3].filter((i) => i !== row), OUT = [1100, 1500, 1900], IN = [2160, 2520], one = once(), rx = Math.min(me.w * .5 + 34 * k, v.w * .44), ry = me.h * .5 + 34 * k, [cx, cy] = fit(w, me.x, me.y, rx * 2 + 30, ry * 2 + 30);
    const last = [0, 0, 0, 0].map(() => ([me.x, me.y]));
    return { ms: IN[1] + 420, begin() { press(S, me.el, .8); go(w, me, 100, IN[0], (t) => ({ r: 1.6 * Math.sin(t / 90) * part(t, 100, 700), x: 2 * Math.sin(t / 61) })); }, step(t) {
            const spin = t / 1000 * 3.1 + (t / 1000) ** 2 * .75;
            for (let i = 0; i < 4; i++) {
                const j = order.indexOf(i), Tout = j < 0 ? 9e9 : OUT[j], e = t - Tout, a = spin + i * TAU / 4, up = out(part(t, 60, 520), 2), q = j < 0 ? inn(seg(t, IN), 1.6) : 0, z = up * (1 - q);
                let x = cx + Math.cos(a) * rx * z, y = cy + Math.sin(a) * ry * z;
                if (e > 0) {
                    const a0 = Tout / 1000 * 3.1 + (Tout / 1000) ** 2 * .75 + i * TAU / 4, d = e * .62 * k;
                    x = cx + Math.cos(a0) * rx - Math.sin(a0) * d;
                    y = cy + Math.sin(a0) * ry + Math.cos(a0) * d;
                    if (e > 700)
                        continue;
                }
                if (q >= 1)
                    continue;
                if (e <= 0) {
                    x = mix(x, me.x, q);
                    y = mix(y, me.y, q);
                }
                const [m, , rgb] = FOUR[i], [px, py] = last[i], fade = e > 0 ? 1 - part(e, 200, 700) : 1;
                last[i] = [x, y];
                F.light(lo, x, y, 40 * k, .5 * fade * up, rgb);
                for (let n = times(2.4 * fade); n--;) {
                    const u = Math.random();
                    F.puff(m, mix(px, x, u) + rnd(-3, 3), mix(py, y, u) + rnd(-3, 3), (x - px) * 4, (y - py) * 4, 9 * k, rnd(13, 21) * k, rnd(.24, .42), { a: .95 });
                }
                one(`o${i}`, e > 0, () => { spray(F, x, y, 0, Math.PI, 14, 210 * k, FOUR[i][1], { fall: 0 }); shove(S, { x, y }, { push: 5, far: 90, list: rest(w) }); });
            }
            one('in', t >= IN[1], () => { press(S, me.el, 1.1); shove(S, me, { push: 12, far: 170 * k, list: rest(w) }); const [m, c] = FOUR[row]; smoke(F, m, me.x, me.y, 0, Math.PI, 14, 260 * k, 34 * k); spray(F, me.x, me.y, 0, Math.PI, 40, 380 * k, c, { fall: 0 }); });
        } };
});
const howlingWinds = timed((w) => {
    const { S, F, me, view: v, k, f } = w, GUST = [420, 1480], LONG = 760, END = 2900, one = once(), R = Math.min(330 * k, Math.hypot(v.w, v.h) * .5);
    return { ms: END, begin() {
            go(w, me, 60, GUST[1] + LONG, (t) => { const g = GUST.reduce((a, T) => a + hump(t, T - 240, T), 0), b = GUST.reduce((a, T) => a + hump(t, T, T + LONG), 0); return { sx: 1 - .05 * g + .03 * b, sy: 1 - .09 * g + .04 * b, x: 1.4 * Math.sin(t / 19) * b, r: .7 * Math.sin(t / 27) * b }; }, 90);
            for (const p of cards(w)) {
                const dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, A = 15 * k * Math.exp(-D / (210 * k)) + 3, lag = D / k * .55, ph = rnd(0, 6);
                go(w, p, 300, END, (t) => { let h = 0; for (const T of GUST)
                    h += hold(t, T + lag, T + lag + 130, T + lag + LONG * .6, T + lag + LONG + 200); h = Math.min(1.15, h); return { x: dx / D * A * h + Math.sin(t / 23 + ph) * 1.1 * h, y: dy / D * A * h * .8, r: h * (dx > 0 ? 1 : -1) * (1.6 + Math.sin(t / 31 + ph)) }; }, 90);
            }
        }, step(t) {
            GUST.forEach((T, i) => {
                one(i, t >= T, () => spray(F, me.x, me.y, 0, Math.PI, 26, 520 * k, 'snd', { fall: 0, len: .01 }));
                const u = t - T, q = out(part(u, 0, 1300), 1.5);
                if (u < 0 || u > 1300)
                    return;
                const D = R * 1.9 * q + me.w * .5;
                cloud(w.lo, me.x, me.y, D * 2, D * 1.7, t, { sky: [[.38, .34, .3], [.92, .88, .8]], RAD: .98, HOLE: .2 + .5 * q, SPIN: (i % 2 ? -1 : 1) * (1.6 + u / 420), S: i * 3 + 2, AL: .62 * Math.min(1, u / 140) * (1 - inn(q, 2.4)), q: .3 });
                for (let n = times(3 * (1 - q) * Math.min(1.7, f)); n--;) {
                    const a = rnd(0, TAU), c = Math.cos(a), d = Math.sin(a), V = rnd(.8, 1.3) * R * 2.2, tw = (i % 2 ? -1 : 1) * V * .5;
                    F.spark(me.x + c * D * .5, me.y + d * D * .45, c * V - d * tw, d * V + c * tw, 'snd', { fall: 0, life: rnd(.25, .5), len: .03, r: rnd(.5, 1.1) });
                }
            });
        } };
});
export const WAYS = {
    'second-chance': [secondChance, 2900], 'chef-treats': [chefTreats, 3700], 'chef-treat': [chefTreat, 2760], 'poisoner-brew': [poisonerBrew, 3300], 'poisoner-coat': [poisonerCoat, 3000],
    'telekinetic-shove': [telekinetic, 3080], 'chromatic-infusion': [chromatic, 3020], 'protective-wings': [protectiveWings, 2800], 'mascot-swap': [mascotSwap, 2900], 'maelstrom-aura': [maelstrom, 3180],
    bulwark: [bulwark, 2900], 'precise-strike-aim': [preciseAim, 2960], 'demoralizing-strike': [demoralize, 3040], 'portal-sense': [portalSense, 3200], 'portal-cracker': [portalCracker, 3100],
    'chaotic-flare': [chaoticFlare, 2980], 'chaotic-flare-4': [howlingWinds, 2940],
};
