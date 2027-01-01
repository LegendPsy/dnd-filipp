// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells78-self.js
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { put } from '../lens.js';
import { foe } from '../holds/first.js';
import { volt } from '../../roll-fx/draw.js';
import { often, timed, times } from './circle1-draw.js';
import { twin } from './spells5a-kit.js';
import { cards, dust, go, hump, near, on, rest, tone } from './spells3a-kit.js';
import { CHUNK } from './feats-lens.js';
import { COMET } from './redo4-lens.js';
import { clear } from './redo2.js';
import { ready } from './redo2-rolls.js';
import { bake, boxIn, chips, crowd, hash, hold, inside, lay, once, plot, ring, smoke, spray, TAU } from './spells6a-kit.js';
import { arcTo, beyond, crumbs, drain, field, rects, shiver, stay } from './spells78-kit.js';
import { CELLS, LAMP, MERC, SNOW, STREAM, VARNISH } from './spells78-lens.js';
const glow = (c) => [[.4, '#ffffff'], [1, c]];
export const resurrection = timed((w) => {
    var _a;
    const { S, F, lo, hi: g, me, k } = w, old = [(_a = w.opts) === null || _a === void 0 ? void 0 : _a.way].flat()[0] === 'old', END = old ? 4000 : 3700, FALL = 120, REST = 860, GEM = 1000, BACK = [1360, 2420], BEAT = 2640, tw = twin(w, me), one = once();
    let C = crumbs(undefined, me);
    const floor = me.h * .5, hp = (b) => { const X = (b.a - .5) * me.w * .74, top = Math.exp(-((X / (me.w * .3)) ** 2)); return [X, floor - 2 - b.b * me.h * .55 * top]; };
    return { ms: END, begin() { C = crumbs(tw.take(), me); if (old)
            tone(w, me, BACK[1], END, 'brightness(.55) saturate(.4)', .3, .75); }, step(t) {
            const rise = part(t, BACK[0], BACK[1]), lit = hold(t, GEM, BACK[0] + 200, BACK[1], BACK[1] + 500), gx = me.x, gy = me.t - 46 * k;
            F.light(lo, me.x, me.y + me.h * .3, me.w * .9, .55 * lit, '255, 226, 160');
            if (t > REST - 260 && t < GEM + 60) {
                const u = part(t, REST - 260, REST), q = part(t, GEM - 60, GEM + 60);
                F.light(g, gx, gy, 34 * k, .8 * u * (1 - q), '220, 236, 255');
                gem(g, gx, gy, 9 * k * u * (1 - q));
            }
            one('gem', t >= GEM, () => { chips(F, gx, gy, 12, 150 * k, ['#ffffff', '#b8d2ff', ''], 3 * k, { life: .5 }); });
            if (t > GEM && t < BACK[1] - 200)
                for (let i = times(3.4); i--;) {
                    const a = rnd(-1, 1);
                    F.dot('s', gx + a * 8 * k, gy, a * me.w * .7, rnd(20, 90) * k, { ramp: glow('#ffd98a'), r: rnd(.9, 2) * k, life: rnd(.5, .75), fall: 190 * k, drag: .6, len: .012 });
                }
            if (tw.away) {
                if (rise < 1)
                    C.draw(g, me, (b) => {
                        const T0 = FALL + (.5 - b.y / me.h) * 90 + b.a * 260 + Math.abs(b.x / me.w) * 200, f = inn(part(t, T0, T0 + 340), 1.8), [hx, hy] = hp(b), T1 = BACK[0] + (.5 + b.y / me.h) * -120 + (1 - b.a) * 420 + b.c * 160 + 120, r = both(part(t, T1, T1 + 420)), q = f * (1 - r), sw = Math.sin(r * Math.PI);
                        return [mix(b.x, hx, q) + sw * Math.sin(b.b * TAU) * 24 * k, mix(b.y, hy, q) - sw * (16 + 26 * b.c) * k, (b.c - .5) * 5 * q + sw * 2 * (b.a - .5), mix(1, .72, q), 1];
                    });
                if (t > FALL && t < REST && often(1.4))
                    F.puff('dust', me.x + rnd(-.4, .4) * me.w, me.t + me.h * rnd(.5, 1), rnd(-40, 40), rnd(-20, 6), 4 * k, rnd(10, 18) * k, .6, { a: .5 });
                if (rise > 0 && rise < 1)
                    for (let i = times(2.6); i--;) {
                        const a = rnd(0, TAU), r = rnd(.6, 1.1), l = rnd(.25, .4), X = Math.cos(a) * me.w * r, Y = Math.sin(a) * me.h * r * 1.3;
                        F.spark(me.x + X, me.y + Y, -X * .7 / l, -Y * .7 / l, 'gold', { life: l, fall: 0, drag: 0 });
                    }
            }
            one('up', t >= BACK[1], () => { tw.put(0); spray(F, me.x, me.y, 0, Math.PI, 26, 280 * k, 'gold', { fall: 60 }); go(w, me, BACK[1], END, (t) => { const u = t - BACK[1], air = hump(t, BACK[1], BACK[1] + 380), b1 = Math.max(0, ring(t - BEAT, 90, 40)), b2 = Math.max(0, ring(t - BEAT - 200, 90, 40)), weak = Math.exp(-u / (old ? 900 : 420)); return { sx: 1 + .05 * air + .04 * (b1 + b2), sy: 1 + .16 * air + .1 * (b1 + b2), r: Math.sin(u / 118) * 5.5 * weak * part(u, 200, 420), y: Math.abs(Math.sin(u / 118)) * 5 * k * weak * part(u, 200, 420) + (old ? 5 * k * hump(t, BACK[1] + 300, END) : 0) }; }, 70); });
            for (const d of [0, 200])
                one('b' + d, t >= BEAT + d, () => { F.light(lo, me.x, me.y, me.w, .5, '255, 190, 150'); smoke(F, 'heal', me.x, me.y, 0, Math.PI, 8, 130 * k, 26 * k, { a: .4, lo: true }); if (d)
                    shove(S, me, { push: 5, far: 150 * k, list: rest(w) }); });
        } };
});
const gem = (g, x, y, r) => { if (r < .5)
    return; const P = [[-1, -.35], [-.55, -.8], [.55, -.8], [1, -.35], [0, 1.1]], tri = (l, c) => { g.fillStyle = c; g.beginPath(); l.forEach(([X, Y], i) => (i ? g.lineTo(x + X * r, y + Y * r) : g.moveTo(x + X * r, y + Y * r))); g.fill(); }; tri([P[0], P[1], [-.3, -.35]], '#dcecff'); tri([P[1], P[2], [.3, -.35], [-.3, -.35]], '#ffffff'); tri([P[2], P[3], [.3, -.35]], '#a9c6f2'); tri([P[0], [-.3, -.35], P[4]], '#eef6ff'); tri([[-.3, -.35], [.3, -.35], P[4]], '#c3daff'); tri([[.3, -.35], P[3], P[4]], '#86a8de'); };
const MAGEN = { demos: { rgb: '200, 214, 236', m: 'fog', c: 'ice' }, galvan: { rgb: '130, 200, 255', m: 'elec', c: 'elec' }, hypnos: { rgb: '226, 140, 255', m: 'psy', c: 'psy' } };
export const magenVat = timed((w) => {
    var _a;
    const { S, F, lo, hi: g, me, k } = w, END = 3700, kin = MAGEN[[(_a = w.opts) === null || _a === void 0 ? void 0 : _a.way].flat()[0]] || MAGEN.demos, FILL = [140, 900], GROW = [900, 1900], BEAT = [1560, 1900, 2180], BURST = 2380, [x, y, W, H] = plot(w, me, 130 * k, 34 * k, 130 * k, 120 * k), q = clear(W, H, 150000), G4 = new Float32Array(32), one = once(), sd = me.x < w.view.x ? 1 : -1, VT = [me.x - x, me.y - y, me.w / 2, me.h / 2];
    return { ms: END, begin() { ready(MERC); go(w, me, 60, END, (t) => { let b = 0; for (const T of BEAT)
            b += Math.max(0, ring(t - T, 80, 34)); const br = ring(t - BURST, 130, 42), sl = Math.sin(t / 90) * .8 * hold(t, FILL[0], FILL[1], BURST - 100, BURST); return { r: sl + 3 * br, sx: 1 + .03 * b + .05 * Math.max(0, br), sy: 1 + .05 * b + .12 * Math.max(0, br), y: 3 * k * b }; }, 90); }, step(t) {
            const lv = .82 * both(part(t, FILL[0], FILL[1])) * (1 - out(part(t, BURST, BURST + 480), 1.6)), gr = both(part(t, GROW[0], GROW[1])), out1 = part(t, BURST, BURST + 520), roll = inn(part(t, BURST + 620, END - 120), 1.5);
            let b = 0;
            for (const T of BEAT)
                b += Math.max(0, ring(t - T, 110, 50));
            G4.fill(0);
            const cx = me.x - x, cy = me.y - y, pour = hold(t, 60, 160, FILL[1] - 200, FILL[1] - 60);
            if (pour > .02)
                for (let i = 0; i < 4; i++) {
                    const u = (t / 300 + i / 4) % 1;
                    G4.set([cx + Math.sin(t / 70 + i) * 2, mix(2, cy, inn(u, 1.5)), 5 * k * pour, 12 * k * pour], i * 4);
                }
            if (t > GROW[0] && t < BURST) {
                const r = me.h * .4 * gr * (1 + .16 * b), wb = Math.sin(t / 140);
                G4.set([cx, cy, r * 1.25, r, cx - r * 1.1 + wb * 2, cy - r * .3, r * .55, r * .5, cx + r * 1.15, cy - r * .2 - wb * 2, r * .5, r * .5, cx + r * .2, cy - r * .85, r * .5, r * .42], 0);
            }
            if (t >= BURST) {
                const Y0 = cy + me.h * .5 + 16 * k, sp = Math.sin(out1 * Math.PI);
                for (let i = 0; i < 6; i++) {
                    const s = i - 2.5, X = cx + s * me.w * .15 * mix(1, .16, both(out1)) + sd * roll * (W * .75), Y = mix(cy, Y0, out(out1, 1.4)) + Math.abs(s) * 3 * sp * k, r = (9 + 3 * hash(i)) * k * mix(1, .92, roll);
                    G4.set([X + Math.cos(roll * 14 + i) * 2 * roll, Y, r * (1 + .5 * sp), r * (1 - .25 * sp)], i * 4);
                }
            }
            const al = 1 - part(t, END - 260, END - 60);
            F.light(lo, me.x, me.y, me.w * .8, (.35 * gr + .3 * b) * (1 - out1), kin.rgb);
            put(g, MERC, x, y, W, H, q(t), { G: G4, K: 9 * k, VT, LV: lv, t: t / 1000, AL: .94 * al, WARM: clamp(.75 * gr * (1 - part(t, BURST, BURST + 300)) + .2 * b) });
            if (t > GROW[0] - 100 && t < BURST - 100)
                for (let i = times(1.5); i--;) {
                    const a = rnd(0, TAU), X = me.x + Math.cos(a) * me.w * rnd(.5, .8), Y = me.y + Math.sin(a) * me.h * rnd(.9, 1.7), l = rnd(.4, .6);
                    F.dot('s', X, Y, (me.x - X) / l, (me.y - Y) / l, { ramp: [[.3, '#fff0d8'], [.7, '#ff8a6a'], [1, '#c2403a']], r: rnd(.6, 1.2) * k, life: l * .8, fall: 0, drag: 0, len: .014 });
                }
            if (gr > .4 && t < BURST && kin.m === 'elec' && often(.3))
                spray(F, me.x + rnd(-.3, .3) * me.w, me.y, rnd(0, TAU), .3, 3, 220 * k, 'elec', { fall: 0, life: .15 });
            if (t < BURST && t > FILL[0] && often(.5))
                F.dot('d', me.x + rnd(-.45, .45) * me.w, me.y + me.h * .4, 0, -rnd(16, 44), { c: ['rgba(236, 242, 255, .8)', 'rgba(236, 242, 255, .8)'], r: rnd(.7, 1.7) * k, life: rnd(.4, .8), fall: 0 });
            one('burst', t >= BURST, () => { chips(F, me.x, me.y, 26, 430 * k, ['#ffffff', '#a9bddc', ''], 4.6 * k); spray(F, me.x, me.y, 0, Math.PI, 22, 360 * k, kin.c); smoke(F, kin.m, me.x, me.y, 0, Math.PI, 10, 200 * k, 24 * k, { a: .6 }); shove(S, me, { push: 14, far: 230 * k, list: rest(w) }); });
        } };
});
export const sequester = timed((w) => {
    const { F, lo, hi: g, me, view: v, k } = w, END = 3700, tw = twin(w, me), GONE = [860, 1340], SEEK = [1200, 2900], HOME = [3080, 3520], T = rects(w, [me]), q = clear(v.w, v.h, 420000), one = once(), DUSTS = ['#ffffff', '#5fe0a0', '#ff6a78', '#6f9bff'];
    const bits = Array.from({ length: 56 }, (_, i) => { const a = hash(i) * TAU, r = .52 + .22 * hash(i + 60); return { a, x: Math.cos(a) * me.w * r, y: Math.sin(a) * me.h * r * 1.25, c: DUSTS[i % 4], r: (1 + 1.5 * hash(i + 90)) * k, T: 60 + 340 * hash(i + 30) }; }), y0 = v.t + v.h * .12;
    const eye = (t) => { const u = part(t, SEEK[0], SEEK[1]), s = me.x < v.x ? 1 : -1; return { x: mix(s > 0 ? v.l + v.w * 1.35 : v.l - v.w * .35, me.x, both(part(u, 0, .42)) * 1) + (u > .58 ? (s > 0 ? -1 : 1) * inn(part(u, .58, 1), 1.6) * v.w * 1.1 : 0), y: mix(y0, me.y - 6, Math.sin(clamp(u, 0, 1) * Math.PI) ** .8) + Math.sin(t / 210) * 16 * k * (1 - hold(u, .36, .44, .56, .64)) }; };
    return { ms: END, begin() { ready(LAMP); tw.take(); }, step(t) {
            const gone = both(part(t, GONE[0], GONE[1])) * (1 - both(part(t, HOME[0], HOME[1]))), pw = hold(t, SEEK[0], SEEK[0] + 260, SEEK[1] - 260, SEEK[1]), E = eye(t), stop = both(part(t, 420, 900));
            if (pw > .01)
                field(w, g, LAMP, q(t), { T, C: [E.x - v.l, E.y - v.t], RAD: 96 * k, PW: pw, t: t / 1000 });
            if (tw.away)
                tw.draw(g, { sx: 1 - .02 * gone, sy: 1 - .02 * gone }, 1 - .965 * gone);
            for (const b of bits) {
                const u = out(part(t, b.T, b.T + 620), 1.8), home = both(part(t, HOME[0], HOME[1])), sp = (1 - stop) * 2.2 + .0, a = b.a - (1 - u) * 3 - sp * (1 - u), X = Math.cos(a) * me.w * mix(1.5, 0, u) + b.x * u + home * b.x * .6, Y = Math.sin(a) * me.h * mix(2.6, 0, u) + b.y * u - home * 16 * k, al = u * (1 - home) * mix(1, .5, gone);
                if (al <= .02)
                    continue;
                g.globalAlpha = al;
                g.fillStyle = b.c;
                const x = me.x + X, y = me.y + Y, r = b.r;
                g.beginPath();
                g.moveTo(x, y - r * 1.5);
                g.lineTo(x + r, y);
                g.lineTo(x, y + r * 1.5);
                g.lineTo(x - r, y);
                g.fill();
            }
            g.globalAlpha = 1;
            F.light(lo, me.x, me.y, me.w * .7, .3 * hump(t, 300, GONE[1]), '200, 230, 255');
            one('home', t >= HOME[1], () => { tw.put(.4); chips(F, me.x, me.y, 8, 120 * k, ['#ffffff', '#7fb0ff', ''], 2.4 * k); });
        } };
});
export const simulacrum = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, END = 4100, p0 = foe(w, 150 * k), solo = p0.el === me.el, c0 = solo ? { x: v.x, y: me.y + me.h + 40 * k } : p0, [cx, cy] = inside(w, c0.x, c0.y, me.w + 20, me.h + 30), P = ({ ...me, x: cx, y: cy, l: cx - me.w / 2, t: cy - me.h / 2 }), tw = twin(w, me), [x, y, W, H] = plot(w, P, 46 * k, 70 * k, 46 * k, 30 * k), q = clear(W, H, 130000), one = once(), FALL = [80, 1080], MOLD = [1120, 1680], RUBY = [1760, 2260], SAME = [2300, 3060], MELT = [3160, 3900], sd = cx > v.x ? 1 : -1, from = sd > 0 ? v.l + v.w + 30 : v.l - 30;
    const same = (t) => { const u = part(t, SAME[0], SAME[1]), z = Math.sin(u * Math.PI); return { x: 12 * k * Math.sin(u * TAU) * z, y: -13 * k * Math.abs(Math.sin(u * TAU)) * z, r: 9 * Math.sin(u * TAU * 1) * z }; };
    return { ms: END, begin() { ready(SNOW); tw.take(); tw.put(0); press(S, me.el, .4); go(w, me, SAME[0], SAME[1], same); if (!solo)
            tone(w, p0, 0, END, 'brightness(.8)', .2, .85); }, step(t) {
            const up = both(part(t, FALL[0] + 120, FALL[1])), form = both(part(t, MOLD[0], MOLD[1])), red = both(part(t, RUBY[0], RUBY[1])), melt = part(t, MELT[0], MELT[1]), s = same(t), B = [cx - x + s.x, cy - y + s.y, me.w / 2, me.h / 2];
            const gust = hold(t, 0, 160, FALL[1] - 260, FALL[1]);
            for (let i = times(8 * gust); i--;) {
                const l = rnd(.4, .62), X = cx + rnd(-.5, .5) * me.w * .9, Y = cy + rnd(-.1, .5) * me.h, X0 = from, Y0 = cy - rnd(20, 200) * k;
                F.dot('s', X0, Y0, (X - X0) / l, (Y - Y0) / l, { ramp: [[.5, '#ffffff'], [1, '#c4d8f4']], r: rnd(.8, 2.2) * k, life: l, fall: 0, drag: 0, len: .012 });
            }
            if (gust > .2 && often(.6))
                F.puff('fog', cx + rnd(-.5, .5) * me.w, cy + me.h * .3, rnd(-40, 40) - sd * 60, rnd(-24, 4), 7 * k, rnd(16, 28) * k, .7, { a: .4 });
            F.light(lo, cx, cy, me.w * .7, .26 * up * (1 - melt), '190, 220, 255');
            if (up > .01 && melt < 1) {
                g.save();
                if (s.r) {
                    g.translate(cx + s.x, cy + s.y);
                    g.rotate(s.r * Math.PI / 180);
                    g.translate(-cx - s.x, -cy - s.y);
                }
                put(g, SNOW, x, y, W, H, q(t) * 1.15, { B, FORM: form, UP: up, MELT: melt * 1.3, AL: 1 - inn(melt, 4), TINT: [1, mix(1, .84, red), mix(1, .88, red)] });
                g.restore();
                if (red > 0) {
                    const a = red * (1 - part(melt, 0, .42)) * .86;
                    g.save();
                    g.beginPath();
                    g.rect(x, y, W * 2, H * 2);
                    if (red < 1) {
                        g.beginPath();
                        g.rect(cx - me.w, cy - me.h * .5 - 20, me.w * 2, me.h * 1.4 * red + 20);
                    }
                    g.clip();
                    tw.draw(g, { x: cx - me.x + s.x, y: cy - me.y + s.y, r: s.r }, a);
                    g.restore();
                }
            }
            if (t > RUBY[0] - 120 && t < RUBY[1])
                for (let i = times(3); i--;)
                    F.dot('s', cx + rnd(-.5, .5) * me.w, cy - me.h * .5 - 40 * k, rnd(-10, 10), 130 * k, { ramp: [[.4, '#ffd0d8'], [1, '#e0304c']], r: rnd(.8, 1.8) * k, life: .4, fall: 200, drag: 0, len: .012 });
            one('mold', t >= MOLD[0] + 60, () => { for (let i = 20; i--;)
                F.puff('fog', cx + rnd(-.6, .6) * me.w, cy + rnd(-.6, .6) * me.h, rnd(-90, 90), rnd(-70, 30), 4 * k, rnd(9, 18) * k, .5, { a: .6 }); });
            if (melt > .1 && melt < .95)
                for (let i = times(1.6); i--;)
                    F.dot('d', cx + rnd(-.48, .48) * me.w, cy + me.h * rnd(.2, .55), rnd(-14, 14), 10, { c: ['#ffffff', '#8fc0e8'], r: rnd(1.2, 2.8) * k, life: rnd(.35, .6), fall: 420 });
        } };
});
export const glibness = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, END = 3400, [, , W, H] = plot(w, me, 6, 6, 6, 6), q = clear(W, H, 90000), one = once(), HIT = [1080, 1480, 1860], BOW = [2380, 2920], OFF = [2900, 3320], [X0, X1] = [v.l - 30, v.l + v.w + 30];
    const lumps = HIT.map((T, i) => { const s = i % 2 ? 1 : -1, hx = me.x + [-.24, .26, .02][i] * me.w, hy = me.y - me.h * .16; return { T, s, hx, hy, a: ([s < 0 ? X0 : X1, clamp(me.y - (90 + 60 * i) * k, v.t + 10, v.t + v.h)]), r: (8 + 2.5 * hash(i)) * k, pic: (null) }; });
    const pose = (t) => { let r = 0, yy = 0; for (const l of lumps) {
        const b = ring(t - l.T, 90, 34);
        r += l.s * -1.4 * b;
        yy += 2.4 * Math.max(0, b) * k;
    } const u = part(t, BOW[0], BOW[1]); return { r: r + 5 * Math.sin(u * TAU) * (1 - u), y: yy - 7 * k * Math.sin(u * Math.PI) }; };
    return { ms: END, begin() { ready(VARNISH); lumps.forEach((l, i) => { l.pic = bake('mud', CHUNK, 40, 40, { S: i * 4 + 2, A: [i, i * .7, 1], K: 3, t: 0 }); }); press(S, me.el, .4); go(w, me, HIT[0] - 60, OFF[1], pose, 80); }, step(t) {
            const p = pose(t), lv = both(part(t, 100, 980)), al = 1 - both(part(t, OFF[0], OFF[1])), W0 = lumps.map((l) => { const u = (t - l.T) / 1000; return u > 0 && u < 1.1 ? [W / 2 + l.hx - me.x, H / 2 + l.hy - me.y, 2.6, u] : [0, 0, 0, 0]; });
            F.light(lo, me.x, me.y, me.w * .8, .3 * lv * al, '255, 222, 150');
            on(g, me, p, () => put(g, VARNISH, -W / 2, -H / 2, W, H, q(t) * 1.2, { B: [W / 2, H / 2, me.w / 2, me.h / 2], LV: lv, t: t / 1000, W1: W0[0], W2: W0[1], W3: W0[2], AL: al }));
            for (const l of lumps) {
                const u = part(t, l.T - 380, l.T);
                if (u <= 0)
                    continue;
                const d = t - l.T;
                if (d < 0) {
                    const [X, Y] = arcTo(l.a, [l.hx, l.hy], u, 46 * k);
                    g.save();
                    g.translate(X, Y);
                    g.rotate(u * 5 * -l.s);
                    lay(g, l.pic, l.r * 2.5, l.r * 2.5);
                    g.restore();
                    continue;
                }
                const sl = part(d, 60, 460), fall = inn(part(d, 420, 820), 2), sq = Math.exp(-d / 110), X = l.hx + p.r * .4 + sl * -l.s * 5 * k, Y = mix(l.hy, me.t + me.h - 1, inn(sl, 1.6)) + fall * 90 * k, a = 1 - part(d, 640, 820);
                if (a <= 0)
                    continue;
                g.save();
                g.globalAlpha = a;
                g.translate(X, Y);
                g.scale(1 + .5 * sq, 1 - .4 * sq);
                lay(g, l.pic, l.r * 2.4, l.r * 2.4);
                g.restore();
                if (sl > 0 && sl < 1 && often(.4))
                    F.shard(X, Y, rnd(-20, 20), rnd(20, 60), rnd(.8, 1.8) * k, ['#6f5638', '#3a2a1c', ''], { vz: 30, life: .4 });
                one('h' + l.T, true, () => { chips(F, l.hx, l.hy, 7, 170 * k, ['#6f5638', '#3a2a1c', ''], 2.6 * k); spray(F, l.hx, l.hy, -Math.PI / 2, 1.4, 8, 200 * k, 'gold'); });
            }
            if (lv > 0 && lv < 1 && often(1))
                F.dot('d', me.x + rnd(-.5, .5) * me.w, me.t + me.h * lv, 0, 20, { c: ['#ffffff', '#f2c66a'], r: rnd(.8, 1.8) * k, life: .3, fall: 240 });
        } };
});
export const mindBlank = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, END = 3800, HH = Math.min(v.h, me.h + 330 * k), y0 = clamp(me.y - HH / 2, v.t, v.t + v.h - HH), q = clear(v.w, HH, 330000), CALM = [960, 1500], FL = [80, 760], OFF = [2980, 3640], one = once(), side = near(w, me, 8).filter((p) => p.y > y0 && p.y < y0 + HH);
    return { ms: END, begin() {
            ready(STREAM);
            press(S, me.el, .4);
            go(w, me, 200, CALM[1] + 200, (t) => { const z = both(part(t, 260, 620)) * (1 - both(part(t, CALM[0], CALM[1]))), [x, y] = shiver(t, 2.6 * k * z); return { x: x + 6 * k * z, y, r: Math.sin(t / 33) * 1.8 * z }; }, 70);
            side.forEach((p, i) => { const T = mix(FL[0], FL[1], (p.x - v.l) / v.w) + 120; go(w, p, T, OFF[1], (t) => { const z = both(part(t, T, T + 300)) * (1 - both(part(t, OFF[0] - 200, OFF[1]))), [x, y] = shiver(t, 1.5 * k * z, i); return { x: x + (6 + 3 * Math.sin(t / 240 + i)) * k * z, y, r: Math.sin(t / 47 + i) * 1.6 * z }; }, 90); });
        }, step(t) {
            const calm = both(part(t, CALM[0], CALM[1])), pw = 1 - both(part(t, OFF[0], OFF[1])), fl = 1.45 * part(t, FL[0], FL[1] + 260);
            F.light(lo, me.x, me.y, me.w * .8, .55 * calm * pw, '236, 240, 255');
            put(g, STREAM, v.l, y0, v.w, HH, q(t), { B: [me.x - v.l, me.y - y0, me.w / 2, me.h / 2], t: t / 1000, PW: pw, FL: fl, CALM: calm });
            for (let i = times(2.2 * pw * part(t, 400, 800) * w.f); i--;) {
                const Y = y0 + rnd(0, HH), d = (Y - me.y) / me.h;
                F.dot('s', v.l - 6, Y, rnd(560, 900) * w.f, calm * (d > 0 ? 1 : -1) * 60 * Math.exp(-Math.abs(d)), { ramp: [[.4, '#ffe8fb'], [1, '#c060d8']], r: rnd(.7, 1.7) * k, life: rnd(.4, .7), fall: 0, drag: 0, len: .02 });
            }
            one('calm', t >= CALM[1], () => press(S, me.el, .25));
        } };
});
export const antimagic = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, ms = 3240, R = Math.max(me.w * .62, 104 * k), inside1 = [me, ...crowd(w, 6, 230)], ZONE = [120, 700], one = once();
    const a0 = Math.atan2(v.y - me.y, v.x - me.x || 1), shots = [[a0 - .85, 960, 'fire', [1, .5, .16]], [a0 + .8, 1560, 'elec', [.5, .75, 1]], [a0 - .08, 2160, 'acid', [.7, 1, .2]]].map(([a, T, m, C], i) => { const A = beyond(w, me, Number(a), 50), dx = A[0] - me.x, dy = A[1] - me.y, d = Math.hypot(dx, dy) || 1, r = Math.min(d * .7, R * (1 + .0 * i) * (Math.abs(dy) / d * .55 + .62 + .5 * Math.abs(dx) / d)); return { A, T: Number(T), m: String(m), C, E: ([me.x + dx / d * r, me.y + dy / d * r]), V: [-dx / d, -dy / d] }; }), FLY = 520;
    return { ms, begin() { ready(COMET); press(S, me.el, .6); for (const p of inside1) {
            const d = Math.hypot(p.x - me.x, p.y - me.y), T = ZONE[0] + d * 1.3;
            tone(w, p, T, ms + 320, 'grayscale(1) contrast(.86) brightness(.92)', .12, .86);
        } go(w, me, 60, ms, (t) => { let y = 0; for (const s of shots)
            y += 2 * Math.max(0, ring(t - s.T - 260, 80, 34)); return { y: y * k, sy: 1 - .03 * stay(t, ZONE[0], ZONE[1], ms - 300, ms) }; }, 60); }, step(t, o) {
            if (t < ZONE[1]) {
                const r = both(part(t, ZONE[0], ZONE[1])) * R;
                for (let i = times(4); i--;) {
                    const a = rnd(0, TAU);
                    F.dot('s', me.x + Math.cos(a) * r * 1.2, me.y + Math.sin(a) * r * .8, Math.cos(a) * 60, Math.sin(a) * 40, { ramp: [[.3, '#d8d4de'], [1, '#6e6a76']], r: rnd(.7, 1.6) * k, life: .4, fall: 40 });
                }
            }
            for (const s of shots) {
                const u = part(t, s.T - FLY, s.T), d = t - s.T;
                if (u <= 0)
                    continue;
                if (s.m === 'elec') {
                    if (d < 240) {
                        const q = Math.min(1, u * 1.6), n = 9, pts = Array.from({ length: n }, (_, i) => { const e = i / (n - 1) * q, j = i && i < n - 1 ? (hash(i * 7 + Math.floor(t / 34)) - .5) * 26 * k : 0; return ([mix(s.A[0], s.E[0], e) - s.V[1] * j, mix(s.A[1], s.E[1], e) + s.V[0] * j]); });
                        if (u > .3)
                            volt(g, pts, 2.6 * k, (1 - part(d, 60, 240)) * part(u, .3, .4), 'elec');
                    }
                }
                else if (d < 200) {
                    const q = u, X = mix(s.A[0], s.E[0], q), Y = mix(s.A[1], s.E[1], q), pw = 1 - part(d, -30, 160), L = 74 * k, r = 11 * k, a = L * 2 + r * 7;
                    g.save();
                    g.globalCompositeOperation = 'lighter';
                    put(g, COMET, X - a / 2, Y - a / 2, a, a, 1, { C: [a / 2, a / 2], V: s.V, COL: (s.C), r: r * (.4 + .6 * pw), LEN: L * (.2 + .8 * pw), PW: pw, t: t / 1000, S: s.T });
                    g.restore();
                    if (d < 0 && often(.8))
                        F.spark(X, Y, -s.V[0] * 90 + rnd(-40, 40), -s.V[1] * 90 + rnd(-40, 40), s.m, { fall: 60, life: .35 });
                }
                one('die' + s.T, d >= 0, () => { for (let i = 26; i--;) {
                    const vv = rnd(.2, 1);
                    F.shard(s.E[0] + rnd(-9, 9), s.E[1] + rnd(-9, 9), s.V[0] * 190 * vv * k + rnd(-50, 50), s.V[1] * 190 * vv * k + rnd(-50, 50), rnd(.8, 2.6) * k, ['#8d8994', '#4e4b56', ''], { vz: rnd(20, 120), life: rnd(.7, 1.2), drag: 2.4 });
                } for (let i = 9; i--;)
                    F.puff('dust', s.E[0], s.E[1], s.V[0] * rnd(10, 90) + rnd(-30, 30), s.V[1] * rnd(10, 90) + rnd(-30, 20), 5 * k, rnd(12, 24) * k, rnd(.6, 1.1), { a: .55 }); });
            }
            drain(w, o, me.x, me.y, R, R * .6, '#c9c4d2', 3);
        } };
});
export const clone = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, END = 4300, tw = twin(w, me), p0 = foe(w, 150 * k), solo = p0.el === me.el, c0 = solo ? { x: v.x, y: me.y + me.h + 40 * k } : p0, [cx, cy] = inside(w, c0.x, c0.y, me.w + 8, me.h + 8), P = ({ ...me, x: cx, y: cy, l: cx - me.w / 2, t: cy - me.h / 2 }), [x, y, W, H] = plot(w, P, 10, 10, 10, 10), q = clear(W, H, 90000), one = once(), CHIP = 260, LAND = 640, GROW = [700, 1900], SKIN = [1820, 2260], DIE = [2520, 2980], SOUL = [2860, 3240], HOME = [3520, 4000], cw = me.w * .13, ch = me.h * .34, A0 = ([me.l + me.w - cw / 2 - 3, me.t + ch / 2 + 3]), A1 = ([cx + me.w * .5 - cw / 2 - 3, cy - me.h * .5 + ch / 2 + 3]);
    let C = crumbs(undefined, me);
    return { ms: END, begin() { ready(CELLS); C = crumbs(tw.take(), me); if (!solo)
            tone(w, p0, 0, END - 200, 'brightness(.7)', .2, .85); }, step(t) {
            const pic = tw.pic, fly = part(t, CHIP, LAND), gr = part(t, GROW[0], GROW[1]), skin = both(part(t, SKIN[0], SKIN[1])), die = part(t, DIE[0], DIE[1]), wake = part(t, SOUL[1], SOUL[1] + 200), home = both(part(t, HOME[0], HOME[1]));
            if (!pic || !tw.away)
                return;
            const jolt = ring(t - CHIP, 110, 40);
            if (die <= 0) {
                g.save();
                g.beginPath();
                g.rect(me.l - 40, me.t - 40, me.w + 80, me.h + 80);
                if (t > CHIP) {
                    g.moveTo(A0[0] - cw / 2, me.t - 1);
                    g.lineTo(A0[0] - cw * .3, A0[1] + ch * .1);
                    g.lineTo(A0[0] + cw * .1, A0[1] + ch * .5);
                    g.lineTo(me.l + me.w + 1, A0[1] + ch * .35);
                    g.lineTo(me.l + me.w + 1, me.t - 1);
                }
                g.clip('evenodd');
                tw.draw(g, { r: 2 * jolt, x: -3 * jolt * k });
                g.restore();
            }
            else if (die < 1)
                C.draw(g, me, (b) => { const u = inn(part(die, b.a * .4 + (.5 - b.y / me.h) * .2, b.a * .4 + .55), 1.6); return [b.x + (b.c - .5) * 24 * k * u, b.y + u * (26 + 30 * b.b) * k, (b.b - .5) * 3 * u, 1 - .7 * u, 1 - u]; });
            if (fly > 0 && gr < .12) {
                const [X, Y] = arcTo(A0, A1, both(fly), 60 * k);
                g.save();
                g.translate(X, Y);
                g.rotate(fly * 6.283 * 1);
                g.beginPath();
                g.moveTo(-cw * .5, -ch * .5);
                g.lineTo(-cw * .3, ch * .1);
                g.lineTo(cw * .1, ch * .5);
                g.lineTo(cw * .5, ch * .35);
                g.lineTo(cw * .5, -ch * .5);
                g.clip();
                const s = pic.width / me.w;
                g.drawImage(pic, pic.width - (cw + 3) * s, 3 * s, cw * s, ch * s, -cw / 2, -ch / 2, cw, ch);
                g.restore();
            }
            if (gr > 0) {
                const far = Math.hypot(me.w, me.h * 1.25) * 1.05, hx = (me.x - cx) * home, hy = (me.y - cy) * home - Math.sin(home * Math.PI) * 26 * k, br = wake > 0 ? Math.max(0, ring(t - SOUL[1], 200, 60)) : .4 * Math.sin(t / 220) * skin, sc = 1 + .03 * br, dv = Math.floor(gr * 4), sz = mix(34, 10, clamp((dv + both(part(gr * 4 - dv, .5, 1))) / 4)) * k;
                if (skin > 0)
                    tw.draw(g, { x: cx - me.x + hx, y: cy - me.y + hy, sx: sc, sy: 1 + .07 * br }, skin * mix(.62, 1, wake));
                if (skin < 1)
                    put(g, CELLS, x, y, W, H, q(t) * 1.2, { B: boxIn(P, x, y), O: [A1[0] - x, A1[1] - y], GROW: mix(cw * .5, far, both(gr)), SZ: sz, FORM: skin, t: t / 1000, AL: 1 });
                const lid = both(part(t, SKIN[0] - 200, SKIN[1])) * (t < SOUL[1] ? 1 : 0);
                if (lid > 0) {
                    g.save();
                    g.globalAlpha = lid;
                    g.beginPath();
                    g.roundRect(P.l - 6, P.t - 6, me.w + 12, me.h + 12, 13);
                    g.strokeStyle = 'rgba(214, 234, 255, .7)';
                    g.lineWidth = 2 * k;
                    g.stroke();
                    g.clip();
                    const l = g.createLinearGradient(P.l, P.t, P.l + me.w * .7, P.t + me.h * 1.3);
                    l.addColorStop(0, 'rgba(236, 246, 255, .34)');
                    l.addColorStop(.3, 'rgba(200, 224, 255, .06)');
                    l.addColorStop(.44, 'rgba(236, 246, 255, .26)');
                    l.addColorStop(.56, 'rgba(200, 224, 255, .04)');
                    l.addColorStop(1, 'rgba(160, 196, 255, .16)');
                    g.fillStyle = l;
                    g.fillRect(P.l - 6, P.t - 6, me.w + 12, me.h + 12);
                    g.restore();
                }
            }
            if (t > SOUL[0] && t < SOUL[1]) {
                const u = both(part(t, SOUL[0], SOUL[1])), [X, Y] = arcTo([me.x, me.y], [cx, cy], u, 54 * k);
                F.light(g, X, Y, 40 * k, .95, '255, 240, 196');
                F.light(g, X, Y, 12 * k, 1, '255, 255, 255');
                for (let i = times(2.4); i--;)
                    F.spark(X, Y, rnd(-50, 50), rnd(-50, 50), 'gold', { fall: 30, life: rnd(.3, .6) });
            }
            F.light(lo, cx, cy, me.w * .7, .32 * gr * (1 - home), '255, 210, 200');
            one('chip', t >= CHIP, () => { chips(F, A0[0], A0[1], 8, 190 * k, ['#efeaff', '#8f86b8', ''], 2.6 * k); });
            one('wake', t >= SOUL[1], () => { chips(F, cx, cy, 22, 340 * k, ['#ffffff', '#a9c6ea', ''], 3.8 * k); spray(F, cx, cy, 0, Math.PI, 20, 260 * k, 'gold'); shove(S, P, { push: 9, far: 180 * k, list: rest(w) }); });
            one('home', t >= HOME[1], () => { tw.put(.6); dust(w, me.x, me.t + me.h, me.w * .5, 12); });
        } };
});
const away = (w) => { const { me, view: v } = w, l = cards(w).sort((a, b) => Math.hypot(b.x - me.x, b.y - me.y) - Math.hypot(a.x - me.x, a.y - me.y)), p = l[Math.min(1, l.length - 1)] || { x: v.l + v.w - (me.x - v.l), y: v.t + v.h - (me.y - v.t) }, [x, y] = inside(w, p.x, p.y, me.w + 10, me.h + 10); return ({ ...me, x, y, l: x - me.w / 2, t: y - me.h / 2 }); };
const mirage = (t, a) => (u) => [Math.sin(u * 17 - t / 60) * a + Math.sin(u * 41 + t / 37) * a * .4, 1];
export const projectImage = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 3400, P = away(w), tw = twin(w, me), SEND = [160, 720], COME = [620, 1200], SAME = [1280, 2140], HIT = 2560, one = once(), s = P.x > v.x ? -1 : 1, A = ([s < 0 ? v.l + v.w + 30 : v.l - 30, clamp(P.y - 110 * k, v.t + 10, v.t + v.h)]), B = ([P.x, P.y]), Z = ([clamp(P.x + s * me.w * .74, v.l + 14, v.l + v.w - 14), Math.min(v.t + v.h - 14, P.y + me.h * .9)]);
    let rock = (null);
    const act = (t) => { const u = part(t, SAME[0], SAME[1]), z = Math.sin(u * Math.PI); return { x: 11 * k * Math.sin(u * TAU) * z, y: -12 * k * Math.abs(Math.sin(u * TAU)) * z, r: 8 * Math.sin(u * TAU) * z }; };
    return { ms, begin() { tw.take(); tw.put(.4); rock = bake('stone', CHUNK, 48, 48, { S: 9, A: [1, 2, .5], K: 0, t: 0 }); go(w, me, SAME[0], SAME[1], act); go(w, me, SEND[0] - 60, SEND[1], (t) => ({ sx: 1 - .05 * hump(t, SEND[0] - 60, SEND[1]), sy: 1 - .1 * hump(t, SEND[0] - 60, SEND[1]) }), 20); }, step(t, o) {
            const go1 = both(part(t, SEND[0], SEND[1] + 160));
            if (go1 > 0 && go1 < 1)
                for (let i = times(9); i--;) {
                    const e = clamp(go1 - rnd(0, .16)), X = mix(me.x, P.x, e) + rnd(-.4, .4) * me.w, Y = mix(me.y, P.y, e) - Math.sin(e * Math.PI) * 46 * k + rnd(-.4, .4) * me.h;
                    F.dot('s', X, Y, (P.x - me.x) * .5, (P.y - me.y) * .5, { ramp: [[.4, '#f2fbff'], [1, '#6fb8e8']], r: rnd(.8, 2) * k, life: rnd(.2, .36), fall: 0, drag: 3, len: .02 });
                }
            const a = both(part(t, COME[0], COME[1])), q = act(t), d = t - HIT, rip = d > 0 ? 16 * Math.exp(-d / 210) : 0, [px, py, pq] = o > 0 ? w.pull(P.x + q.x, P.y + q.y, o) : [P.x + q.x, P.y + q.y, 0], z = 1 - .92 * pq;
            F.light(lo, px, py, me.w * .8, .4 * a * (1 - pq), '130, 206, 255');
            if (a > 0 && pq < 1) {
                g.save();
                g.globalAlpha = a * .86 * (1 - inn(pq, 3));
                tw.bend(g, { x: px - me.x, y: py - me.y, r: q.r, sx: z, sy: z }, mirage(t, (12 * (1 - a) + .7 + rip) * k), 30);
                g.globalCompositeOperation = 'lighter';
                g.globalAlpha *= .22;
                tw.bend(g, { x: px - me.x + 2 * k, y: py - me.y, r: q.r, sx: z, sy: z }, mirage(t + 90, (14 * (1 - a) + 1.6 + rip) * k), 30);
                g.restore();
            }
            if (rock && t > HIT - 460 && o <= 0) {
                const u = part(t, HIT - 460, HIT), e = part(t, HIT, HIT + 260), r = 20 * k, [X, Y] = e > 0 ? [mix(B[0], Z[0], e), mix(B[1], Z[1], inn(e, 1.4)) + 4 * k * Math.max(0, ring(t - HIT - 260, 90, 30)) * (e >= 1 ? 1 : 0)] : arcTo(A, B, u, 34 * k), al = e > 0 && e < .55 ? .5 : 1;
                g.save();
                g.globalAlpha = al * (1 - part(t, ms - 160, ms));
                g.translate(X, Y);
                g.rotate((u + e) * 4 * s);
                lay(g, rock, r, r);
                g.restore();
            }
            one('thru', d >= 0, () => { spray(F, P.x, P.y, s > 0 ? 0 : Math.PI, 1.2, 20, 260 * k, 'mana', { fall: 0 }); });
            one('thud', d >= 260, () => { dust(w, Z[0], Z[1] + 9 * k, 16 * k, 10); chips(F, Z[0], Z[1], 5, 130 * k, ['#cdbfa9', '#7d7061', ''], 2.4 * k); shove(S, { x: Z[0], y: Z[1] }, { push: 5, far: 90 * k, list: rest(w) }); });
            drain(w, o, P.x, P.y, me.w * .5, me.h * .5, '#8fd2ff', 3);
        } };
});
export const imageSenses = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, END = 3500, P = away(w), tw = twin(w, me), GO = [260, 1100], HOME = [2560, 3300], all = cards(w), one = once(), focus = (t) => both(part(t, GO[0], GO[1])) * (1 - both(part(t, HOME[0], HOME[1])));
    return { ms: END, begin() {
            tw.take();
            tw.put(.4);
            for (const p of [me, ...all]) {
                const dm = Math.hypot(p.x - me.x, p.y - me.y), dp = Math.hypot(p.x - P.x, p.y - P.y), far = clamp((dp - 40 * k) / (150 * k));
                const T = GO[0] + dm * .9;
                if (far > .12)
                    S.move(p.el, [{ filter: 'none' }, { filter: `blur(${(2.6 * far).toFixed(1)}px) brightness(${(1 - .45 * far).toFixed(2)})`, offset: .28 }, { filter: `blur(${(2.6 * far).toFixed(1)}px) brightness(${(1 - .45 * far).toFixed(2)})`, offset: .72 }, { filter: 'none' }], { delay: T, duration: HOME[1] - T, easing: 'ease-in-out' });
                else
                    tone(w, p, T, HOME[1], 'brightness(1.25) contrast(1.08)', .3, .72);
            }
            go(w, me, GO[0], HOME[1], (t) => ({ y: 4 * k * focus(t), r: Math.sin(t / 300) * .8 * focus(t) }), 40);
        }, step(t) {
            const f = focus(t), u = part(t, 60, GO[1] - 200), back = part(t, HOME[0], HOME[1] - 200);
            for (const [q, A, B] of ([[u, me, P], [back, P, me]]))
                if (q > 0 && q < 1) {
                    const e = both(q), [X, Y] = arcTo([A.x, A.y], [B.x, B.y], e, 60 * k);
                    F.light(g, X, Y, 34 * k, .8, '206, 236, 255');
                    for (let i = times(3); i--;)
                        F.spark(X + rnd(-6, 6), Y + rnd(-6, 6), rnd(-40, 40), rnd(-40, 40), 'mana', { fall: 0, life: rnd(.3, .5) });
                }
            F.light(lo, P.x, P.y, 150 * k, .45 * f, '190, 230, 255');
            if (f > 0) {
                const look = Math.sin(t / 420) * 12 * f;
                g.save();
                g.globalAlpha = .9 * f;
                tw.bend(g, { x: P.x - me.x + look * k, y: P.y - me.y, r: look * .35 }, mirage(t, (10 * (1 - f) + .6) * k), 28);
                g.restore();
            }
            if (f > .8 && often(.5)) {
                const a = rnd(0, TAU), r = rnd(80, 130) * k, l = .4;
                F.spark(P.x + Math.cos(a) * r, P.y + Math.sin(a) * r * .7, -Math.cos(a) * r / l * .8, -Math.sin(a) * r / l * .56, 'mana', { life: l, fall: 0, drag: 0, len: .012 });
            }
            one('in', u >= 1, () => spray(F, P.x, P.y, 0, Math.PI, 14, 160 * k, 'mana', { fall: 0 }));
            one('home', back >= 1, () => press(S, me.el, .5));
        } };
});
