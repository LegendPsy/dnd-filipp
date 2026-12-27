// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/races-rolls.js
import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { put } from '../lens.js';
import { carry } from '../../roll-fx/forms.js';
import { crack, jag, volt } from '../../roll-fx/draw.js';
import { bed, chips, dust, heap, room, spray } from './maneuvers-rolls.js';
import { FERN } from './feats-lens.js';
import { CLAWS } from './races-beasts.js';
import { act, aside, kick, laid, often, wideOf } from './feats-rolls.js';
import { at, chunk, fine, hold, once, ring, seg, TAU } from './feats-kit.js';
import { FANGS, GEL, LACE, RELIEF, SCUTUM, SEAM, SLAB } from './races-lens.js';
const SOUR = { DK: [.16, .26, .02], MD: [.6, .78, .12], LT: [.95, 1, .7] }, DROP = ['#f4ffb0', '#8fb81e'];
function gel(g, pts, t, c, a = 1, q = 1) {
    const l = pts.slice(0, 18), P = new Float32Array(72);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    if (!l.length)
        return;
    for (const [x, y, r] of l) {
        x0 = Math.min(x0, x - r);
        y0 = Math.min(y0, y - r);
        x1 = Math.max(x1, x + r);
        y1 = Math.max(y1, y + r);
    }
    x0 -= 14;
    y0 -= 14;
    x1 += 14;
    y1 += 14;
    l.forEach(([x, y, r], i) => { P[i * 4] = x - x0; P[i * 4 + 1] = y - y0; P[i * 4 + 2] = r; });
    put(g, GEL, x0, y0, x1 - x0, y1 - y0, q, { t: t / 1000, P, CNT: l.length, SM: 1, ...c, AL: a });
}
const eaten = (S, x, y, R, eat, a, t) => { if (eat > .02 && a > .01)
    put(S.lo, LACE, x - R, y - R * .5 - 16, R * 2, R, 1, { EAT: eat, t: t / 1000, AL: a, S: 3, LT: SOUR.LT, MD: SOUR.MD }); };
const BREATH = {
    fire: { glo: [1, .46, .12], rgb: '255, 140, 50',
        jet: ({ S, k, mx, my, dx, dy, D, q, dt, cone }) => { const w = cone ? .3 : .055; for (let i = often(210 * q, dt); i--;) {
            const a = Math.atan2(dy, dx) + rnd(-w, w), v = rnd(.8, 1.3) * D * 3.7;
            S.puff('fire', mx + rnd(-10, 10) * k, my, Math.cos(a) * v, Math.sin(a) * v, 10 * k, rnd(cone ? 44 : 26, cone ? 78 : 42) * k, rnd(.28, .5), { a: .9, drag: 1.5, add: true });
        } for (let i = often(70 * q, dt); i--;) {
            const a = Math.atan2(dy, dx) + rnd(-w, w) * 1.3, v = rnd(.8, 1.6) * D * 2.6;
            S.spark(mx, my, Math.cos(a) * v, Math.sin(a) * v, 'fire', { life: rnd(.3, .7), fall: -120, r: rnd(.8, 2) });
        } },
        rest: ({ S, X, Y, k, dt, q }) => { if (q > .05)
            for (let i = often(26 * q, dt); i--;) {
                const a = rnd(0, TAU), r = rnd(20, 84) * k;
                S.puff('fire', X + Math.cos(a) * r, Y + Math.sin(a) * r * .7, 0, rnd(-60, -20), 5, rnd(12, 24) * k, rnd(.3, .6), { a: .7, lo: true, add: true });
                S.spark(X + Math.cos(a) * r, Y + Math.sin(a) * r * .7, rnd(-20, 20), rnd(-90, -30), 'fire', { fall: -40, life: rnd(.5, 1) });
            } } },
    cold: { glo: [.55, .82, 1], rgb: '180, 226, 255',
        jet: ({ S, k, mx, my, dx, dy, D, q, dt, cone }) => { const w = cone ? .3 : .06; for (let i = often(120 * q, dt); i--;) {
            const a = Math.atan2(dy, dx) + rnd(-w, w), v = rnd(.7, 1.2) * D * 2.6;
            S.puff(i % 2 ? 'cold' : 'fog', mx + rnd(-10, 10) * k, my, Math.cos(a) * v, Math.sin(a) * v, 9 * k, rnd(44, 80) * k, rnd(.35, .6), { a: .62, drag: 1.6 });
        } for (let i = often(90 * q, dt); i--;) {
            const a = Math.atan2(dy, dx) + rnd(-w, w), v = rnd(1.4, 2.3) * D * 2;
            S.shard(mx, my, Math.cos(a) * v, Math.sin(a) * v, rnd(2, 6) * k, ['#ffffff', '#9fd4f5', '#eaf8ff'], { vz: rnd(20, 120), life: rnd(.3, .55) });
        } },
        rest: ({ S, X, Y, R, k, q, s }) => { const r = (R + 78 * k) * out(part(s, 200, 1000), 2); if (q > .02 && r > 4) {
            S.lo.save();
            S.lo.beginPath();
            S.lo.arc(X, Y, r + 6, Math.PI, 0);
            S.lo.ellipse(X, Y, r + 6, R * .85, 0, 0, Math.PI);
            S.lo.clip();
            put(S.lo, FERN, X - r - 6, Y - r - 6, r * 2 + 12, r * 2 + 12, 1.2, { C: [r + 6, r + 6], FR: r, AL: q * .9, S: 4 });
            S.lo.restore();
        } } },
    poi: { glo: [.5, .8, .2], rgb: '150, 200, 70',
        jet: ({ S, k, mx, my, dx, dy, D, q, dt, cone }) => { const w = cone ? .32 : .07; for (let i = often(130 * q, dt); i--;) {
            const a = Math.atan2(dy, dx) + rnd(-w, w), v = rnd(.6, 1.15) * D * 2.5;
            S.puff('poi', mx + rnd(-10, 10) * k, my, Math.cos(a) * v, Math.sin(a) * v, 9 * k, rnd(46, 86) * k, rnd(.5, .9), { a: .68, drag: 1.9 });
        } },
        rest: ({ S, X, Y, k, dt, q }) => { for (let i = often(34 * q, dt); i--;) {
            const a = rnd(0, TAU), r = rnd(16, 96) * k;
            S.puff('poi', X + Math.cos(a) * r, Y + Math.sin(a) * r * .6, Math.cos(a) * rnd(6, 30), rnd(4, 26), 14 * k, rnd(30, 56) * k, rnd(.6, 1), { a: .5, lo: true });
        } } },
    acid: { glo: [.62, .82, .14], rgb: '196, 230, 70',
        jet: ({ S, k, mx, my, dx, dy, q, s, t, dt, X, Y }) => { const go = inn(part(s, 0, 210), 1.3), cut = inn(part(s, 760, 980), 1.4), nx = -dy, ny = dx, D = Math.hypot(dx, dy) || 1; gel(S.hi, Array.from({ length: 16 }, (_, i) => { const u = mix(cut, go, i / 15), w = Math.sin(u * 9 - t / 46) * 7 * k * u + Math.sin(u * 17 - t / 29) * 3 * k * u; return [mx + dx * u + nx / D * w, my + dy * u + ny / D * w, Math.max((7.5 + 4.5 * Math.sin(u * 13 - t / 40) + 5 * u) * k, D * (go - cut) * .046) * (q > .01 ? 1 : .01)]; }), t, SOUR, Math.min(1, q * 3)); if (go >= 1)
            for (let i = often(110 * q, dt); i--;) {
                const a = rnd(-Math.PI, 0), v = rnd(80, 330);
                S.dot('d', X, Y, Math.cos(a) * v, Math.sin(a) * v, { c: DROP, r: rnd(1.4, 3.6) * k, life: rnd(.35, .7), fall: 700 });
            } },
        rest: ({ S, X, Y, R, k, q, s, t, dt }) => { eaten(S, X, Y, R + 84 * k, .95 * out(part(s, 220, 1100), 2), q, t); if (s > 300)
            for (let i = often(12 * q, dt); i--;)
                S.puff('fog', X + rnd(-60, 60) * k, Y + rnd(-30, 30) * k, rnd(-10, 10), rnd(-60, -24), 6, rnd(18, 34), rnd(.5, .9), { a: .3 }); } },
    elec: { glo: [.5, .72, 1], rgb: '150, 200, 255',
        jet: ({ S, k, mx, my, X, Y, dt, q }) => { for (let i = 0; i < 3; i++)
            volt(S.hi, jag(mx + (i - 1) * 9 * k, my, X + rnd(-9, 9), Y + rnd(-9, 9), (i === 1 ? 38 : 70) * k, 7), (i === 1 ? 3 : 1.4) * k, q * (i === 1 ? 1 : .75)); for (let i = often(100 * q, dt); i--;) {
            const u = Math.random();
            S.spark(mix(mx, X, u), mix(my, Y, u), rnd(-150, 150), rnd(-150, 150), 'elec', { life: rnd(.15, .4), fall: 0 });
        } },
        rest: ({ S, X, Y, R, k, dt, q }) => { for (let i = often(13 * q, dt); i--;) {
            const a = aside(Math.random()), L = R + rnd(40, 110) * k, pts = jag(X + Math.cos(a) * R * .8, Y + Math.sin(a) * R * .8, X + Math.cos(a) * L, Y + Math.sin(a) * L, 26 * k);
            S.run((u) => { if (u > 130)
                return false; volt(S.lo, pts, 1.5, 1 - u / 130); return undefined; });
        } } },
};
export const FORMS = {
    ...CLAWS,
    'races-breath'(c) {
        const { S } = c, B = BREATH[c.m] || BREATH.fire, cone = c.p.area ? c.p.area === 'cone' : !/^(acid|elec)$/.test(c.m), one = once(), k = wideOf(S), GO = 700, END = GO + 1860;
        let mx = 0, my = 0;
        carry(c, { trail: .1, hit: .15 });
        act(c, END, 640, ({ z, t, dt, fx, fy, R }) => {
            const W = Math.min(S.w, 430 * k), H = 132 * k, up = both(part(z, 40, 460)) * (1 - inn(part(z, GO + 1000, GO + 1380), 1.4));
            if (!mx) {
                mx = clamp(fx, W * .5, S.w - W * .5);
                my = S.h - 34 * k;
            }
            const s = z - GO, q = hold(s, 0, 120, 800, 980), rest = hold(s, 180, 520, 1240, 1840), hot = hold(z, 300, GO, GO + 860, GO + 1200), dx = fx - mx, dy = fy - my, D = Math.hypot(dx, dy) || 1, o = { S, c, k, mx, my, X: fx, Y: fy, R, t, dt, q, s, cone, dx, dy, D };
            if (z < GO)
                for (let i = often(70 * part(z, 0, 260), dt); i--;) {
                    const a = -Math.PI / 2 + rnd(-1, 1), r = rnd(110, 250) * k;
                    S.dot('s', mx + Math.cos(a) * r, my + Math.sin(a) * r, -Math.cos(a) * r * 2.6, -Math.sin(a) * r * 2.6, { ramp: [[.4, '#ffffff'], [1, `rgb(${B.rgb})`]], r: rnd(.6, 1.7), life: .36, fall: 0, drag: 0, len: .045 });
                }
            if (rest > 0)
                B.rest({ ...o, q: rest });
            S.light(S.lo, fx, fy, R + 130 * k, .5 * Math.max(q, rest * .6), B.rgb);
            if (q > .01) {
                B.jet(o);
                S.light(S.hi, mx, my, 90 * k, .55 * q, B.rgb);
            }
            one('out', s >= 0, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .5); });
            one('hit', s >= 190, () => { var _a, _b; S.hop(fx, fy, 1.5); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.1); kick(S, c.dice, { h: 26, dx: dx / D * 26, turn: .24, dur: .5 }); });
            for (let i = 0; i < 4; i++)
                one('p' + i, s >= 330 + i * 130, () => kick(S, c.dice, { h: 4, turn: i % 2 ? .07 : -.07, dur: .12 }));
            if (up > .01)
                put(S.hi, FANGS, mx - W / 2, S.h - H, W, H, 1.2, { UP: up, HOT: hot, GLO: B.glo, t: t / 1000 });
            return undefined;
        });
    },
    'races-kintsugi'(c) {
        const { S } = c, one = once(), k = wideOf(S), H = 118 * k, OPEN = [0, 420], FLOW = [520, 1420], KNIT = [1540, 2180], END = 2360, S0 = rnd(1, 40);
        carry(c, { trail: .2, hit: .3 });
        act(c, END, 260, ({ z, t, dt, fy, X }) => {
            const far = Math.max(X, S.w - X), op = both(seg(z, OPEN)), fr = far * out(seg(z, FLOW), 1.5), heal = both(seg(z, KNIT)), xs = c.dice.slice(0, 4).map((d) => d.x), glow = hold(z, FLOW[0], 1100, KNIT[1] - 100, END);
            while (xs.length < 4)
                xs.push(xs[0]);
            S.light(S.lo, X, fy, Math.min(S.w * .6, 260 * k), .34 * glow, '255, 196, 96');
            if (heal < 1)
                put(S.lo, SEAM, 0, fy - H / 2, S.w, H, 1.4, { MODE: 1, C: [0, 0], FR: fr, OP: op * (1 - .5 * heal), HEAL: heal, XS: xs, t: t / 1000, S: S0 });
            one('open', z >= 60, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .4); kick(S, c.dice, { h: 3, turn: .05 }); });
            one('pour', z >= FLOW[0], () => { kick(S, c.dice, { h: 14, turn: .08, dur: .36 }); for (const d of c.dice)
                for (let i = 6; i--;)
                    S.dot('d', d.x, d.y, rnd(-140, 140), rnd(-200, -60), { c: ['#fff3c0', '#d8921e'], r: rnd(1.4, 3), life: rnd(.3, .6), fall: 640 }); });
            if (z > FLOW[0] && z < KNIT[0])
                for (let i = often(46, dt); i--;) {
                    const s = Math.random() < .5 ? -1 : 1, x = X + s * fr * rnd(.7, 1);
                    if (x > 0 && x < S.w)
                        S.spark(x, fy + rnd(-12, 12) * k, s * rnd(10, 60), rnd(-70, -10), 'gold', { fall: -20, life: rnd(.4, .8) });
                }
            one('shut', z >= KNIT[1], () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .35); kick(S, c.dice, { h: 18, turn: .1, dur: .42 }); for (let i = 34; i--;)
                S.spark(rnd(0, S.w), fy + rnd(-8, 8), rnd(-20, 20), rnd(-150, -30), 'gold', { fall: -10, life: rnd(.5, 1) }); });
            return undefined;
        });
    },
    'races-ambush'(c) {
        const { S } = c, one = once(), k = wideOf(S), RUN = 760, WAIT = 1240, END = 2150;
        let m = 0, x0 = 0, y0 = 0;
        carry(c, { trail: .2, hit: .5 });
        act(c, END, 700, ({ z, t, dt, fx, fy, R, r }) => {
            if (!m)
                m = room(S, fx);
            if (z < WAIT) {
                x0 = fx;
                y0 = fy;
            }
            const rad = clamp(38 * k, r * .9, 62), sx = m > 0 ? -rad : S.w + rad, sy = Math.min(S.h - 20, fy + 120 * k), stop = 1 - (R + rad * 1.05) / Math.max(120, Math.hypot(x0 - sx, y0 - sy)), q = both(part(z, 0, RUN)) * stop + (1 - stop) * inn(part(z, WAIT, WAIT + 130), 1.6), u = z - WAIT - 110, x = mix(sx, x0, q), y = mix(sy, y0, q) + Math.sin(q * 7) * 9 * k * (1 - q);
            const up = (z < RUN ? 1 + .1 * Math.sin(t / 60) : z < WAIT ? 1 - .32 * both(part(z, RUN, RUN + 200)) + .03 * Math.sin(t / 110) : 1.25) * (1 - out(part(u, 0, 420), 2)), pad = rad * 2.4, bx = Math.min(sx, x) - pad, by = Math.min(sy, y) - pad, W = Math.abs(x - sx) + pad * 2, H = Math.abs(y - sy) + pad * 2;
            if (up > .02)
                put(S.lo, RELIEF, bx, by, W, H, .8, { MODE: 0, A: [sx - bx, sy - by], C: [x - bx, y - by], RAD: rad, UP: up, HD: 0, AL: 1, t: t / 1000 });
            if (z < RUN) {
                for (let i = often(26, dt); i--;)
                    chips(S, x + rnd(-1, 1) * rad * .6, y - rad * .3, -Math.PI / 2, .9, 1, 120, ['#d9ccb2', '#7a6549', ''], 2.6);
                if (Math.random() < .3)
                    dust(S, x - m * rad, y + rad * .4, m > 0 ? Math.PI : 0, .7, 1, 90, 22);
            }
            one('still', z >= RUN, () => dust(S, x, y + rad * .5, 0, Math.PI, 5, 90, 22));
            one('leap', u >= 0, () => { var _a, _b; S.hop(x0, y0, 2.4); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.6); kick(S, c.dice, { h: 92, dx: m * 40, turn: m * .7, spin: m, dur: .78 }); crack(S, x0, y0, { n: 9, len: 96 * k, ms: 900, w: 2.2 }); chips(S, x0, y0, -Math.PI / 2, 1.2, 34, 620, ['#d9ccb2', '#7a6549', ''], 7); dust(S, x0, y0, -Math.PI / 2, 1.6, 22, 420, 44); spray(S, x0, y0, -Math.PI / 2, 1, 26, 620, 'steel'); });
            one('land', u >= 760, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7); dust(S, fx, fy + r * .7, 0, Math.PI, 12, 240, 28); });
            return undefined;
        });
    },
    'races-spit'(c) {
        const { S } = c, one = once(), k = wideOf(S), HIT = 430, END = 2150;
        let sx = 0, sy = 0, bow = 0;
        carry(c, { trail: .1, hit: .2 });
        act(c, END, 430, ({ z, t, dt, fx, fy, R }) => {
            if (!sx) {
                bow = room(S, fx);
                sx = clamp(fx + bow * 90 * k, 30, S.w - 30);
                sy = S.h + 40 * k;
            }
            const f = part(z, 0, HIT), u = z - HIT, X = fx, Y = fy, way = (q) => ([mix(sx, X, q) + Math.sin(q * Math.PI) * bow * 34 * k, mix(sy, Y, q) - Math.sin(q * Math.PI) * 54 * k]);
            const a = 1 - part(z, END - 420, END);
            eaten(S, X, Y, R + 84 * k, .98 * out(part(u, 30, 900), 1.8), a, t);
            S.light(S.lo, X, Y, R + 100 * k, .3 * hold(u, 0, 160, 1200, 1700), '196, 230, 70');
            if (u < 0) {
                const h = inn(f, 1.25), l = inn(clamp(f - .16) / .84, 1.5);
                gel(S.hi, Array.from({ length: 12 }, (_, i) => { const q = i / 11, [x, y] = way(mix(l * .8, h, q ** .6)); return [x, y, (i > 8 ? 21 : 5 + 9 * q) * k * (1 + .12 * Math.sin(t / 40 + i))]; }), t, SOUR);
                for (let i = often(60, dt); i--;) {
                    const [x, y] = way(h);
                    S.dot('d', x, y, rnd(-60, 60), rnd(-30, 90), { c: DROP, r: rnd(1.2, 2.8) * k, life: .5, fall: 640 });
                }
            }
            else if (u < 760) {
                const w = out(part(u, 0, 240), 2), mel = part(u, 260, 760);
                gel(S.lo, Array.from({ length: 14 }, (_, i) => { const b = i * 2.4, r = (R * .5 + (i % 3) * 21 * k) * w; return [X + Math.cos(b) * r * 1.25, Y + Math.sin(b) * r * .9 + mel * 8, (19 - (i % 4) * 3) * k * (1 - .7 * mel)]; }), t, SOUR, 1 - mel);
            }
            one('hit', u >= 0, () => { var _a, _b; S.hop(X, Y, 1.1); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .8); kick(S, c.dice, { h: 9, dx: -bow * 5, turn: -bow * .12 }); for (let i = 30; i--;) {
                const b = rnd(-Math.PI, 0), v = rnd(90, 380);
                S.dot('d', X, Y, Math.cos(b) * v, Math.sin(b) * v, { c: DROP, r: rnd(1.6, 4.2) * k, life: rnd(.4, .8), fall: 700 });
            } });
            if (u > 160 && u < 1300) {
                for (let i = often(16, dt); i--;)
                    S.puff('fog', X + rnd(-70, 70) * k, Y + rnd(-36, 36) * k, rnd(-12, 12), rnd(-80, -30), 6, rnd(20, 38), rnd(.5, .9), { a: .36 });
            }
            one('sink', u >= 620, () => kick(S, c.dice, { h: 5, dx: 3, turn: .16, dur: .34 }));
            return undefined;
        });
    },
};
function half(g, r, side, l, t) { g.save(); g.beginPath(); l.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineTo(side * r * 1.4, -r * 1.3); g.lineTo(side * r * 1.4, r * 1.3); g.closePath(); g.clip(); chunk(g, 0, 0, r, 0, [.4, .3, 0], 9, t); g.restore(); }
function goliathFalls(S, d) {
    const k = wideOf(S), m = room(S, d.x), r = Math.min(74 * k, S.w * .23), X = clamp(d.x + m * (d.r + r * .82), r + 4, S.w - r - 4), Y = clamp(d.y + d.r - r * .62, r + 8, S.h - r * .7), LAND = 320, TICK = 900, RUN = [1080, 1560], END = 2350, one = once(), foot = Y + r * .72, l = (Array.from({ length: 11 }, (_, i) => [(i % 2 ? 1 : -1) * r * rnd(.02, .13) - m * r * .1, r * (1 - i / 5)]));
    S.run((t, dt) => {
        if (t > END)
            return false;
        const g = S.hi, f = inn(part(t, 0, LAND), 1.7), y = mix(-r * 1.4, Y, f), sq = 1 - .07 * ring(t - LAND, 90, 40) * (t > LAND ? 1 : 0), c = seg(t, RUN), u = t - RUN[1], fall = inn(part(u, 60, 560), 1.7), q = hold(t, RUN[0], RUN[0] + 80, RUN[1], RUN[1] + 40), off = part(u, 420, 720);
        S.lo.fillStyle = `rgba(6, 4, 10, ${.34 * f * (1 - off)})`;
        S.lo.beginPath();
        S.lo.ellipse(X, foot + 6, r * (.8 + .5 * fall), r * .26, 0, 0, TAU);
        S.lo.fill();
        if (off < 1)
            for (const s of [-1, 1])
                at(g, X + Math.sin(t / 15) * 1.6 * q + s * r * (.05 * part(u, 0, 60) + .5 * fall), y + (1 - sq) * r + fall * r * .5, s * fall * 1.15, 1, sq, () => { g.globalAlpha *= 1 - off; half(g, r, s, l, t); });
        if (c > 0 && u < 40) {
            const n = Math.max(2, Math.ceil(c * 10) + 1), p = l.slice(0, n);
            g.save();
            g.translate(X, y);
            g.lineJoin = 'round';
            for (const [w, col] of ([[5, 'rgba(8, 5, 8, .9)'], [1.4, 'rgba(255, 236, 200, .85)']])) {
                g.beginPath();
                p.forEach(([x, z], i) => (i ? g.lineTo(x, z) : g.moveTo(x, z)));
                g.strokeStyle = col;
                g.lineWidth = w;
                g.stroke();
            }
            g.restore();
            const e = p[n - 1];
            for (let i = often(50, dt); i--;)
                chips(S, X + e[0], y + e[1], -Math.PI / 2, 1.4, 1, 170, ['#d9d2c6', '#6d675f', ''], 3);
        }
        one('land', t >= LAND, () => { var _a, _b, _c, _d; S.hop(X, foot, 1.8); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.3, m); (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 16, dx: -m * 8, turn: -m * .14 }); dust(S, X, foot, 0, Math.PI, 20, 340, 36); });
        const v = part(t, TICK - 230, TICK);
        if (v > 0 && v < 1) {
            const px = mix(X - m * 74 * k, X - m * r * .1, v), py = mix(S.h + 12, foot, v) - Math.sin(v * Math.PI) * 22;
            chunk(g, px, py, 7 * k, 0, [t / 60, t / 45, 0], 5, t);
        }
        one('tick', t >= TICK, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .15); spray(S, X - m * r * .1, foot, -Math.PI / 2 - m * .5, .8, 9, 260, 'steel'); });
        if (t > TICK && t < TICK + 520) {
            const z = part(t, TICK, TICK + 520);
            chunk(g, X - m * (r * .1 + 46 * k * z), foot - Math.abs(Math.sin(z * Math.PI * 2)) * 16 * (1 - z), 7 * k, 0, [z * 6, z * 5, 0], 5, t);
        }
        one('burst', u >= 60, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7); chips(S, X, Y, -Math.PI / 2, 1.6, 22, 380, ['#d9d2c6', '#6d675f', ''], 6); });
        one('down', u >= 440, () => { var _a, _b, _c, _d; S.hop(X, foot, 2.3); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.6); (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 34, dx: -m * 14, turn: -m * .3, dur: .55 }); chips(S, X, foot, -Math.PI / 2, 1.5, 34, 520, ['#d9d2c6', '#6d675f', ''], 8); dust(S, X, foot, 0, Math.PI, 28, 440, 46); });
        return undefined;
    });
}
function shieldWall(S, d, opts) {
    const N = clamp(Math.round(+(opts === null || opts === void 0 ? void 0 : opts.n) || 3), 1, 5), k = wideOf(S), H = Math.max(84 * k, d.r * 3.1), W = H * .68, X = clamp(d.x, W * .42 * (N - 1) + W * .5, S.w - W * .42 * (N - 1) - W * .5), Y = d.y - d.r * .1, STEP = 170, SHUT = 330 + (N - 1) * STEP, UP = SHUT + 260, OFF = UP + 700, END = OFF + 460, one = once(), order = Array.from({ length: N }, (_, i) => i).sort((a, b) => Math.abs(b - (N - 1) / 2) - Math.abs(a - (N - 1) / 2));
    S.run((t) => {
        if (t > END)
            return false;
        const g = S.lo, lift = hold(t, UP - 160, UP + 80, OFF - 160, OFF + 60), brace = ring(t - UP, 120, 46) * (t > UP ? 1 : 0), off = inn(part(t, OFF, END), 1.6);
        order.forEach((i, n) => {
            const s = i - (N - 1) / 2, side = s < 0 || (!s && n % 2) ? -1 : 1, T = 40 + n * STEP, q = out(part(t, T, T + 290), 2.4), x = mix(side < 0 ? -W : S.w + W, X + s * W * .84, q) + side * off * S.w, y = Y - 9 * k * lift + 3 * k * brace + Math.abs(Math.sin(q * 9)) * 3 * (1 - q);
            g.fillStyle = 'rgba(6, 4, 10, .28)';
            g.beginPath();
            g.ellipse(x, Y + H * .5, W * .5, H * .08, 0, 0, TAU);
            g.fill();
            at(g, x, y, side * .12 * (1 - q) - side * .1 * off, 1, 1, () => put(g, SCUTUM, -W / 2, -H / 2, W, H, fine(), { S: 1 + i }));
            one('s' + i, t >= T + 250, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .4, -side); spray(S, X + s * W * .84 - side * W * .42, Y, side > 0 ? Math.PI : 0, 1, 11, 260, 'steel'); dust(S, X + s * W * .84, Y + H * .46, 0, Math.PI, 5, 150, 20); });
        });
        one('up', t >= UP, () => { var _a, _b, _c, _d; S.hop(X, Y, 1.2); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .9); (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 46, turn: .22, dur: .6 }); spray(S, X, Y - H * .3, -Math.PI / 2, 1.2, 26, 380, 'gold'); });
        S.light(g, X, Y, H, .34 * lift, '255, 206, 120');
        return undefined;
    });
}
export const GIFTS = { 'fury-of-the-small': goliathFalls, 'fury-of-the-small-2022': goliathFalls, 'fury-of-the-small-spell': goliathFalls, 'fury-of-the-small-2022-spell': goliathFalls, 'saving-face': shieldWall };
const BLOW = { fire: ['255, 120, 50', 'fire'], cold: ['160, 214, 255', 'cold'], elec: ['130, 190, 255', 'elec'], acid: ['190, 230, 70', 'acid'], poi: ['140, 200, 70', 'poi'], necro: ['160, 130, 200', 'necro'], rad: ['255, 226, 140', 'rad'], psy: ['240, 130, 210', 'psy'], force: ['170, 150, 255', 'force'] };
const HARD = {
    'stones-endurance'(S, { dice, hurt }) {
        let on = -1, m = 1;
        const one = once(), k = wideOf(S), RISE = 460, HIT = 980, DROP = 1500, END = 2300, N = 6;
        let p = null;
        const [rgb, ramp] = BLOW[hurt || ''] || ['232, 226, 214', 'steel'];
        S.run((t, dt) => {
            if (on < 0) {
                const b = bed(S, dice);
                if (b.ms > 60)
                    return t > 4000 ? false : undefined;
                on = S.now + laid(S) - 260;
                m = room(S, b.X);
            }
            if (S.now < on)
                return undefined;
            const s = S.now - on;
            if (s < HIT)
                p = heap(dice);
            if (s > END || !p)
                return false;
            const { X, Y, R } = p, z0 = (R + 30 * k) * .95, u = s - HIT, z = ring(u, 110, 40) * (u > 0 ? 1 : 0);
            for (let i = 0; i < N; i++) {
                const a = -Math.PI - .28 + (i / (N - 1)) * (Math.PI + .56), T = 40 + Math.abs(i - (N - 1) / 2) * 46, q = out(part(s, T, T + RISE * .8), 2.2) * (1 + .1 * ring(s - T - RISE * .8, 90, 36) * (s > T + RISE * .8 ? 1 : 0)), fall = inn(part(s, DROP + i * 34, DROP + 420 + i * 34), 1.7), sz = (38 + 10 * Math.sin(i * 2.3 + 1)) * k, near = Math.max(0, 1 - Math.hypot(Math.cos(a) - m * .5, Math.sin(a) + .86) * .9), x = X + Math.cos(a) * z0 * (1.02 + .5 * fall) - m * 7 * z * near, y = Y + Math.sin(a) * z0 * (.92 + .1 * fall) + (1 - q) * 40 * k + 46 * k * fall * fall + 5 * z * near, g = Math.sin(a) < -.2 ? S.lo : S.hi;
                if (q <= .02 || fall >= 1)
                    continue;
                at(g, x, y, a + Math.PI / 2 + (i % 2 ? 1 : -1) * fall * 1.3, 1, clamp(q, 0, 1.1), () => { g.globalAlpha *= 1 - part(fall, .55, 1); put(g, SLAB, -sz, -sz, sz * 2, sz * 2, fine(), { S: 2 + i, CR: u > 0 ? .55 + .5 * near : 0, DIM: .1 + .12 * (i % 2) }); });
                one('r' + i, s >= T + 60, () => { dust(S, x, Y + Math.sin(a) * z0 + 16 * k, 0, Math.PI, 5, 170, 24); chips(S, x, y, -Math.PI / 2, 1, 4, 220, ['#cfc6b6', '#6d675f', ''], 3.4); });
            }
            one('shut', s >= RISE, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7); kick(S, dice, { h: 4, turn: .05 }); });
            const tx = X + m * z0 * .55, ty = Y - z0 * .85, f = part(s, HIT - 230, HIT), hx = mix(tx + m * 190 * k, tx, inn(f, 1.5)), hy = mix(-60, ty, inn(f, 1.5));
            if (f > 0 && u < 0) {
                const h = S.hi, a = Math.atan2(ty + 60, -m * 190 * k);
                S.light(h, hx, hy, 58 * k, .8, rgb);
                at(h, hx, hy, a, 1, 1, () => { const l = h.createLinearGradient(-120 * k, 0, 12, 0); l.addColorStop(0, `rgba(${rgb}, 0)`); l.addColorStop(1, `rgba(${rgb}, .95)`); h.fillStyle = l; h.beginPath(); h.moveTo(14, 0); h.quadraticCurveTo(0, -13 * k, -120 * k, 0); h.quadraticCurveTo(0, 13 * k, 14, 0); h.fill(); });
                for (let i = often(70, dt); i--;)
                    S.spark(hx, hy, rnd(-70, 70), rnd(-120, 20), ramp, { life: .35, fall: 0 });
            }
            one('hit', u >= 0, () => { var _a, _b; S.hop(tx, ty, 2); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.5, -m); kick(S, dice, { h: 5, dx: -m * 4, turn: -m * .08 }); spray(S, tx, ty, -Math.PI / 2 + m * .5, 1.3, 40, 560, ramp); chips(S, tx, ty, -Math.PI / 2 + m * .4, 1.2, 20, 460, ['#cfc6b6', '#6d675f', ''], 6); });
            if (u > 0 && u < 260)
                S.light(S.hi, tx, ty, 90 * k, .7 * (1 - u / 260), rgb);
            one('down', s >= DROP + 380, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1); dust(S, X, Y + z0 * .6, 0, Math.PI, 20, 300, 34); chips(S, X, Y + z0 * .4, -Math.PI / 2, 1.5, 16, 240, ['#cfc6b6', '#6d675f', ''], 5); kick(S, dice, { h: 16, turn: .1, dur: .4 }); });
            return undefined;
        });
    },
};
export const DEEDS = { ...HARD, 'stones-endurance-2022': HARD['stones-endurance'] };
export function deed(S, o) { return o.dice.length && Object.hasOwn(DEEDS, o.e.of) ? DEEDS[(o.e.of)](S, o) : undefined; }
export const LESS = Object.keys(DEEDS);
export const BOOK = {
    'breath-weapon': ['races-breath'], 'healing-hands-2022': ['races-kintsugi'], 'surprise-attack': ['races-ambush'], 'acid-spit': ['races-spit', { m: 'acid' }],
    'cats-claws': ['races-cat'], talons: ['races-talons'],
};
