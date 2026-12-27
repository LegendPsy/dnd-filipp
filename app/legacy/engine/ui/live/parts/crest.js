// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/crest.js
import { both, clamp, out, part, rnd } from '../kit.js';
import { guest, sizeOf } from '../guests.js';
import { kinOf } from '../star-kin.js';
import { ray, sign } from '../star-sign.js';
import { called } from './beast-calls.js';
import { often, times, timed } from './circle1-draw.js';
import { footOf, hump, visit, weigh } from './trace.js';
const LIGHT = { celestial: ['255, 214, 122', 'gold'], fey: ['150, 236, 160', 'leaf'], fiend: ['255, 118, 84', 'fire'] };
const pillar = (C) => {
    const c = document.createElement('canvas'), g = (c.getContext('2d'));
    c.width = 128;
    c.height = 128;
    const x = g.createLinearGradient(0, 0, 128, 0), y = g.createLinearGradient(0, 0, 0, 128);
    for (const [q, a] of [[0, 0], [.22, .16], [.5, 1], [.78, .16], [1, 0]])
        x.addColorStop(q, `rgba(${C}, ${a})`);
    g.fillStyle = x;
    g.fillRect(0, 0, 128, 128);
    for (const [q, a] of [[0, 0], [.45, .5], [.8, 1], [1, 0]])
        y.addColorStop(q, `rgba(0, 0, 0, ${a})`);
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = y;
    g.fillRect(0, 0, 128, 128);
    return c;
};
export const crestSteed = timed((w) => {
    var _a, _b;
    const V = visit(w), id = called(w, 'pegasus')[0], { F, lo, me, view: v, k } = w, K = (kinOf(id)), [C, ramp] = LIGHT[String((_a = w.opts) === null || _a === void 0 ? void 0 : _a.as)] || LIGHT.celestial, kind = footOf(id), size = sizeOf(w, K.big), to = ((_b = V.goal) === null || _b === void 0 ? void 0 : _b.p) || { x: v.x, y: v.t + v.h + 40 };
    const COME = 60, STEP = 210, way = V.road(3), STAND = V.walk(kind, [...way, me], COME, STEP, { rgb: C, stay: 1500, r: 1.15 }), POUR = STAND + 140, FULL = POUR + 700, CALL = FULL + 200;
    const place = (W, H) => ({ x: clamp(me.x, v.l + W / 2 + 14, v.l + v.w - W / 2 - 14), y: clamp(me.t - H / 2 + H * .1, v.t + H / 2 + 16, v.t + v.h - H / 2 - 12) }), G = guest(w, id, { at: place, to, size, call: 0, go: 1 }).G, BOW = CALL + G.call + 40, go = BOW + 620, Q = guest(w, id, { at: place, to, size, call: CALL, go }), Z = sign(K.sign, size, { f: Q.f, rgb: C, k: w.k }), END = Q.end;
    const pose = (t) => { var _a; const o = Q.pose(t), b = hump(t, BOW, BOW + 560), z = weigh(t - BOW - 330) * (t > BOW + 330 ? 1 : 0); return { ...o, y: o.y + 13 * b * k + 5 * z * k, turn: (o.turn || 0) + .13 * b, sy: ((_a = o.sy) !== null && _a !== void 0 ? _a : 1) * (1 - .05 * b), nod: (o.nod || 0) + .3 * b, solid: 1, fill: 0, sky: 0, link: 0, eyes: Math.max(o.eyes || 0, hump(t, FULL - 60, FULL + 480)) }; };
    V.show(0, END, (_, t) => { lo.globalAlpha = .34 * both(part(t, POUR - 200, POUR + 260)) * (1 - both(part(t, END - 420, END))); lo.fillStyle = '#0c0a14'; lo.fillRect(v.l, v.t, v.w, v.h); });
    const beam = pillar(C);
    V.show(POUR - 160, BOW, (_, t) => { const a = both(part(t, POUR - 160, POUR + 200)) * (1 - both(part(t, FULL, FULL + 420))), W = Z.W * 1.7; lo.globalAlpha = .5 * a; lo.drawImage(beam, Q.x - W / 2, Q.y - Z.H * .95, W, Z.H * 1.6); lo.globalAlpha = 1; });
    V.show(POUR, END, (_, t) => {
        var _a, _b, _c;
        const g = w.hi, q = part(t, POUR, FULL), o = pose(t), z = (_a = o.z) !== null && _a !== void 0 ? _a : 1;
        F.light(lo, o.x, o.y, Math.max(Z.W, Z.H) * .85 * z, .34 * q * ((_b = o.a) !== null && _b !== void 0 ? _b : 1), C);
        if (q < 1) {
            const top = Q.y + Z.H * .56 - Z.H * 1.12 * out(q, 1.4), wob = (x) => top + Math.sin(x / (15 * k) + t / 70) * 3.4 * k + Math.sin(x / (31 * k) - t / 110) * 3 * k, L = Q.x - Z.W * .6, R = Q.x + Z.W * .6;
            Z.draw(g, { ...o, a: .3 * both(part(t, POUR, POUR + 240)), solid: 0, link: 0 });
            g.save();
            g.beginPath();
            g.moveTo(L, Q.y + Z.H);
            for (let x = L; x <= R; x += 7)
                g.lineTo(x, wob(x));
            g.lineTo(R, Q.y + Z.H);
            g.closePath();
            g.clip();
            Z.draw(g, { ...o, eyes: 0 });
            g.restore();
            for (const [x, y] of Z.crumbs(46, o))
                if (Math.abs(y - wob(x)) < 11 * k) {
                    ray(g, x, y, rnd(6, 15) * k, .9);
                    if (often(.35))
                        F.spark(x, y, rnd(-70, 70), rnd(-150, -20), ramp, { life: rnd(.3, .6), fall: 380 });
                }
            return;
        }
        if (t > go + 20)
            for (const b of [150, 100, 50])
                if (t - b > go) {
                    const p = pose(t - b);
                    Z.draw(g, { ...p, a: ((_c = p.a) !== null && _c !== void 0 ? _c : 1) * (.3 - b / 700), solid: .5, link: 0, eyes: 0 });
                }
        Z.draw(g, o);
        if (t > go)
            for (let i = times(2.2); i--;)
                F.spark(o.x + rnd(-.35, .35) * Z.W * z, o.y + rnd(-.1, .45) * Z.H * z, rnd(-40, 40), rnd(-10, 70), ramp, { life: rnd(.4, .9), fall: 60 });
    });
    V.at(FULL, () => { V.burst(Q.x, Q.y - Z.H * .4, 26, ramp, 260); });
    V.wave(FULL, Q, 9);
    V.spread(FULL + 40, C);
    Q.feel(V);
    V.push(me, BOW + 60, 900, (_, u) => { const h = Math.sin(part(u, 0, 430) * Math.PI), z = weigh(u - 430) * (u > 430 ? 1 : 0); return { y: -24 * h * k + 8 * z * k, r: V.side * 3 * h, sx: .04 * h, sy: .04 * h - .1 * Math.max(0, z), b: .6 * Math.sin(part(u, 60, 900) * Math.PI) }; });
    V.at(BOW + 490, () => V.dust(me.x, me.t + me.h, me.w, 10));
    const pts = Array.from({ length: 19 }, (_, i) => ({ q: i / 18, p: Q.road(i / 18) }));
    for (const p of V.all) {
        let best = 1e9, q = 0;
        for (const u of pts) {
            const d = Math.hypot(p.x - u.p.x, p.y - u.p.y);
            if (d < best) {
                best = d;
                q = u.q;
            }
        }
        const f = clamp(K.big, .8, 1.4) * Math.exp(-best / (75 * k));
        if (f > .12)
            V.push(p, go + q * (END - go), 460, (_, u) => ({ y: 9 * f * weigh(u) * k, r: 3 * f * weigh(u) }));
    }
    V.enter(END - 20, ramp);
    return V.play(END + 240);
});
