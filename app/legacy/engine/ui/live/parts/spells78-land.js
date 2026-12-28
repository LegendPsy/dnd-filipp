// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells78-land.js
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { put } from '../lens.js';
import { foe } from '../holds/first.js';
import { often, timed, times } from './circle1-draw.js';
import { twin } from './spells5a-kit.js';
import { cards, dust, go, hump, near, on, rest, tone } from './spells3a-kit.js';
import { clear } from './redo2.js';
import { ready } from './redo2-rolls.js';
import { bake, chips, crowd, hash, hold, inside, once, plot, ring, smoke, spray, TAU } from './spells6a-kit.js';
import { beyond, crowdAt, doors, drain, field, halfOf, reach, rects, shiver, stay, turnTo } from './spells78-kit.js';
import { CARVE, FISSURE, FORCE, INTERIOR, MAD, MARBLE, PRISMA, SKY, SMOLDER, SPECTRUM, TIDE, WORD } from './spells78-lens.js';
const ROCKY = ['#cdbfa9', '#7d7061', ''];
const SEVEN = [{ m: 'fire', c: 'fire', f: 'brightness(1.3) sepia(.7) saturate(2.4) hue-rotate(-28deg)' }, { m: 'acid', c: 'acid', f: 'brightness(1.1) sepia(.5) saturate(1.8)' }, { m: 'elec', c: 'elec', f: 'brightness(1.5)' }, { m: 'poi', c: 'poi', f: 'sepia(.6) saturate(1.7) hue-rotate(50deg)' }, { m: 'cold', c: 'ice', f: 'brightness(1.25) saturate(.5) hue-rotate(10deg)' }, { m: 'dust', c: 'steel', f: 'grayscale(1) brightness(.85)' }, { m: 'psy', c: 'psy', f: 'brightness(1.2) hue-rotate(30deg)' }];
export const prismaticSpray = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, END = 3420, HIT = 460, [A0, OP] = crowdAt(w), far = reach(w, me) + 60, q = clear(v.w, v.h, 420000), [, , W, H] = plot(w, me, 8, 8, 8, 8), one = once(), T = rects(w, [me]), C = [me.x - v.l, me.y - v.t];
    const exit = (a) => Math.min(me.w / 2 / Math.max(.01, Math.abs(Math.cos(a))), me.h / 2 / Math.max(.01, Math.abs(Math.sin(a)))), from = beyond(w, me, A0 + Math.PI, 40), ang = (t) => A0 + .1 * Math.sin(part(t, HIT, 2700) * Math.PI * 2 - .9), FR = (t) => out(part(t, HIT, HIT + 760), 1.7) * far;
    const all = cards(w).map((p, i) => { const u = turnTo(A0, Math.atan2(p.y - me.y, p.x - me.x)) / OP, d = Math.hypot(p.x - me.x, p.y - me.y); let D = HIT; while (D < 1500 && FR(D) < d - p.w * .3)
        D += 20; return { p, i, n: clamp(Math.floor((u * .5 + .5) * 7), 0, 6), T: D + 60, dx: (p.x - me.x) / (d || 1), dy: (p.y - me.y) / (d || 1) }; });
    const ACT = {
        0: (u, a) => ({ x: Math.sin(u / 21) * 3.4 * Math.exp(-u / 700), y: -5 * Math.sin(u / 60) * Math.exp(-u / 420), r: Math.sin(u / 25) * 2 * Math.exp(-u / 700) + a.dx * 0 }), 1: (u) => ({ y: 7 * stay(u, 0, 700, 1100, 1500), sx: 1 - .05 * stay(u, 0, 700, 1100, 1500), sy: 1 - .16 * stay(u, 0, 700, 1100, 1500) }),
        2: (u) => { const z = u < 900 ? Math.max(0, Math.sin(u / 95)) : 0; return { x: Math.sin(u / 7) * 5 * z, y: Math.cos(u / 6) * 3 * z, r: Math.sin(u / 9) * 3 * z }; }, 3: (u) => ({ r: 6 * Math.sin(u / 190) * (1 - part(u, 700, 1500)), y: 4 * Math.sin(part(u, 0, 1500) * Math.PI) }),
        4: (u) => { const z = 1 - part(u, 0, 260); return { x: Math.sin(u / 9) * 3 * z, sx: 1 - .03 * stay(u, 60, 200, 1300, 1500), sy: 1 - .03 * stay(u, 60, 200, 1300, 1500) }; }, 5: (u) => ({ r: -5 * stay(u, 0, 260, 1250, 1500), y: 5 * stay(u, 200, 320, 1250, 1500) }),
        6: (u) => { const z = 1 - stay(u, 120, 420, 1150, 1450); return { sx: Math.max(.02, z), sy: Math.max(.02, z ** .6), r: 24 * (1 - z) }; }
    };
    return { ms: END, begin() {
            ready(SPECTRUM, PRISMA);
            go(w, me, 0, END, (t) => { const b = ring(t - HIT, 150, 44), z = hold(t, 120, 420, 2650, 3000); return { x: Math.cos(A0) * -7 * k * Math.max(0, b), y: Math.sin(A0) * -7 * k * Math.max(0, b) - 5 * k * z, r: (ang(t) - A0) * 14 * z }; }, 70);
            for (const a of all) {
                go(w, a.p, a.T, a.T + 1500, (t) => { const u = t - a.T, f = ACT[a.n](u, a), j = 9 * k * Math.exp(-u / 120) * Math.min(1, u / 30); return { ...f, x: (f.x || 0) + a.dx * j, y: (f.y || 0) + a.dy * j }; }, 60);
                tone(w, a.p, a.T, a.T + 1500, SEVEN[a.n].f, .12, .7);
            }
        }, step(t) {
            const pw = hold(t, HIT, HIT + 140, 2350, 2850), a = ang(t), in_ = part(t, 160, HIT), off = part(t, 2300, 2620), z = hold(t, 120, 420, 2650, 3000);
            if (in_ > 0 && off < 1) {
                const X0 = mix(from[0], me.x, off), Y0 = mix(from[1], me.y, off), X1 = mix(from[0], me.x, inn(in_, 1.4)), Y1 = mix(from[1], me.y, inn(in_, 1.4));
                g.save();
                g.globalCompositeOperation = 'lighter';
                g.lineCap = 'round';
                for (const [b, al] of [[26, .1], [13, .26], [5.5, .95]]) {
                    g.strokeStyle = `rgba(255, 252, 244, ${al})`;
                    g.lineWidth = b * k;
                    g.beginPath();
                    g.moveTo(X0, Y0);
                    g.lineTo(X1, Y1);
                    g.stroke();
                }
                g.restore();
            }
            if (pw > .01)
                field(w, g, SPECTRUM, q(t), { T, C, AX: [Math.cos(a), Math.sin(a)], OP: OP * mix(.12, 1, out(part(t, HIT, HIT + 520), 2)), FR: FR(t), R0: exit(a) * .92, PW: pw, t: t / 1000 });
            if (z > .01)
                on(g, me, { x: 0, y: -5 * k * z, r: (a - A0) * 14 * z }, () => put(g, PRISMA, -W / 2, -H / 2, W, H, 1.2, { B: [W / 2, H / 2, me.w / 2, me.h / 2], ROLL: .5 + .9 * part(t, 100, 3000), HOT: hold(t, HIT - 20, HIT + 40, 2300, 2600), X: W / 2 - Math.cos(A0) * me.w * .5, AL: z }));
            F.light(lo, me.x, me.y, me.w * .9, .5 * pw, '255, 250, 240');
            one('in', t >= HIT, () => { press(S, me.el, .4); spray(F, me.x - Math.cos(A0) * me.w * .4, me.y - Math.sin(A0) * me.h * .4, A0 + Math.PI, 1, 22, 300 * k, 'steel', { ramp: [[1, '#ffffff']] }); });
            for (const { p, n, T: T0 } of all) {
                const u = t - T0, s = SEVEN[n];
                if (u < 0 || u > 1300)
                    continue;
                const X = p.x + rnd(-.5, .5) * p.w;
                one('h' + p.l + ',' + p.t, true, () => { spray(F, p.x, p.y, 0, Math.PI, 9, 220 * k, s.c); if (n === 5)
                    dust(w, p.x, p.t + p.h, p.w * .5, 8); });
                if (n === 0 && often(.6))
                    F.puff('fire', X, p.t + rnd(0, 8), rnd(-14, 14), rnd(-90, -40) * k, 6 * k, rnd(12, 20) * k, rnd(.3, .5), { a: .85, add: true });
                else if (n === 1 && often(.45)) {
                    F.puff('acid', X, p.t + rnd(0, p.h), rnd(-8, 8), rnd(-34, -10), 3 * k, rnd(8, 14) * k, .5, { a: .6 });
                    F.dot('d', X, p.t + p.h, 0, 20, { c: ['#dcf56a', '#86b020'], r: rnd(1.2, 2.4) * k, life: .5, fall: 420 });
                }
                else if (n === 2 && often(.5))
                    spray(F, X, p.t + rnd(0, p.h), rnd(0, TAU), .4, 3, 260 * k, 'elec', { fall: 0, life: .16 });
                else if (n === 3 && often(.4))
                    F.puff('poi', X, p.y, rnd(-20, 20), rnd(-40, -10), 6 * k, rnd(16, 26) * k, .8, { a: .5 });
                else if (n === 4 && often(.4))
                    F.puff('fog', X, p.t + p.h * rnd(0, 1.1), rnd(-16, 16), rnd(4, 22), 5 * k, rnd(12, 22) * k, .8, { a: .35 });
                else if (n === 6 && u > 60 && u < 520)
                    for (let i = times(1.4); i--;) {
                        const b = rnd(0, TAU), r = p.w * .55;
                        F.spark(p.x + Math.cos(b) * r, p.y + Math.sin(b) * r * .6, -Math.cos(b) * r * 3.4, -Math.sin(b) * r * 2, 'psy', { life: .28, fall: 0, drag: 0 });
                    }
            }
        } };
});
const hatch = (w, W, H) => { const { me } = w, [cx, cy] = inside(w, me.x, me.y - (H - me.h) * .3, W * 1.3, H + 14); return (q) => ({ x: mix(me.x, cx, q), y: mix(me.y, cy, q), W: mix(me.w, W, q), H: mix(me.h, H, q) }); };
export const mansion = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, END = 3500, tw = twin(w, me), box = hatch(w, clamp(me.w * 1.15, 150, v.w * .74), clamp(130 * k, me.h, v.h * .5)), SEAM = 120, OPEN = [420, 1180], SHUT = [2620, 3060], one = once(), q = clear(box(1).W, box(1).H, 90000), side = crowd(w, 7, 300);
    return { ms: END, begin() { ready(INTERIOR); tw.take(); for (const p of side) {
            const d = Math.hypot(p.x - me.x, p.y - me.y);
            tone(w, p, OPEN[0] + d * .8, SHUT[1], 'brightness(1.28) sepia(.35) saturate(1.3)', .25, .72);
        } }, step(t) {
            const o = both(part(t, OPEN[0], OPEN[1])) * (1 - inn(part(t, SHUT[0], SHUT[1]), 1.6)), b = box(both(part(t, OPEN[0] - 100, OPEN[1])) * (1 - both(part(t, SHUT[0] - 60, SHUT[1])))), seam = part(t, SEAM, OPEN[0]), jolt = ring(t - SHUT[1], 120, 40), sh = Math.sin(t / 12) * 1.2 * hold(t, 60, 200, OPEN[0], OPEN[0] + 60);
            F.light(lo, b.x, b.y, b.W * 1.15, .62 * o + .2 * seam * (1 - o), '255, 190, 110');
            if (tw.away) {
                g.save();
                g.beginPath();
                g.roundRect(b.x - b.W / 2, b.y - b.H / 2, b.W, b.H, 7);
                g.clip();
                if (o > .01)
                    put(g, INTERIOR, b.x - b.W / 2, b.y - b.H / 2, b.W, b.H, q(t), { K: 0, ZOOM: 1.35 * both(part(t, OPEN[0], SHUT[0])), t: t / 1000, AL: 1, EYE: [.12 * Math.sin(t / 900), .06] });
                g.restore();
                if (o > .02) {
                    const r = g.createLinearGradient(b.x, b.y - b.H / 2, b.x, b.y + b.H * .9);
                    g.save();
                    g.globalCompositeOperation = 'lighter';
                    r.addColorStop(0, `rgba(255, 196, 110, ${(.16 * o).toFixed(3)})`);
                    r.addColorStop(1, 'rgba(255, 170, 80, 0)');
                    g.fillStyle = r;
                    g.beginPath();
                    g.moveTo(b.x - b.W * .4, b.y + b.H / 2);
                    g.lineTo(b.x + b.W * .4, b.y + b.H / 2);
                    g.lineTo(b.x + b.W * .95, b.y + b.H * 1.1);
                    g.lineTo(b.x - b.W * .95, b.y + b.H * 1.1);
                    g.fill();
                    g.restore();
                }
                doors(g, tw.pic, b.x + sh, b.y + 4 * jolt, b.W, b.H, o * 1.42);
                if (o < .06 && seam > 0 && t < SHUT[1]) {
                    g.save();
                    g.globalCompositeOperation = 'lighter';
                    F.light(g, b.x, b.y, b.H * .8, .7 * seam, '255, 214, 140');
                    g.fillStyle = `rgba(255, 240, 200, ${.95 * seam})`;
                    g.fillRect(b.x - 1.2 * k, b.y - b.H * .5 * seam, 2.4 * k, b.H * seam);
                    g.restore();
                }
            }
            if (o > .4 && often(.5))
                F.spark(b.x + rnd(-.4, .4) * b.W, b.y + b.H * rnd(-.1, .5), rnd(-40, 40), rnd(20, 90) * k, 'gold', { fall: -20, life: rnd(.6, 1.1), len: .004, r: rnd(.7, 1.6) });
            one('open', t >= OPEN[0] + 60, () => { dust(w, b.x, b.y + b.H / 2, b.W * .4, 10); shove(S, me, { push: 7, far: 150 * k, list: rest(w) }); });
            one('shut', t >= SHUT[1], () => { tw.put(.9); dust(w, me.x, me.t + me.h, me.w * .55, 16); shove(S, me, { push: 9, far: 170 * k, list: rest(w) }); });
        } };
});
export const forceSword = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 3020, p = foe(w, 170 * k), tw = twin(w, p), L = clamp(v.w * .46, 130, 230 * k), B = L * .24, MADE = 820, UP = 1240, CUT = 1470, JOIN = [2160, 2520], one = once(), s = p.x >= me.x ? 1 : -1;
    const [hx, hy] = inside(w, mix(me.x, p.x, .3), Math.min(me.t, p.t) - L * .34, L * .9, L * .7), a0 = s > 0 ? -.5 : Math.PI + .5, CA = s * .42;
    const at = (t) => { const up = both(part(t, MADE + 80, UP)), hit = inn(part(t, UP + 60, CUT), 2.2), back = both(part(t, CUT + 260, CUT + 900)), bob = Math.sin(t / 260) * 4 * k; const hang = [hx, hy + bob, a0], lift = [mix(hx, p.x - s * L * .5, .7), Math.max(v.t + 20, p.t - L * .62), -Math.PI / 2 - s * .75], cut = [p.x - s * L * .42, p.y - L * .1 + 8 * k, s > 0 ? .34 : Math.PI - .34]; const A = hang.map((c, i) => mix(c, lift[i], up)), C = A.map((c, i) => mix(c, cut[i], hit)); return (C.map((c, i) => mix(c, i === 2 ? a0 : hang[i], back))); };
    return { ms, begin() { ready(FORCE); press(S, me.el, .5); }, step(t, o) {
            const pw = both(part(t, 240, MADE)), [X, Y, a] = at(t), [px, py, z] = o > 0 ? w.pull(X, Y, o) : [X, Y, 0], cx = px + Math.cos(a) * L * .35, cy = py + Math.sin(a) * L * .35, hit = Math.exp(-Math.abs(t - CUT) / 130);
            if (t < MADE)
                for (let i = times(3.4); i--;) {
                    const u = rnd(-.1, 1), b = rnd(0, TAU), r = rnd(50, 130) * k, l = rnd(.2, .34), tx = X + Math.cos(a) * L * u, ty = Y + Math.sin(a) * L * u;
                    F.spark(tx + Math.cos(b) * r, ty + Math.sin(b) * r, -Math.cos(b) * r / l, -Math.sin(b) * r / l, 'mana', { life: l, fall: 0, drag: 0, ramp: [[.4, '#8f7cf0'], [1, '#f4f0ff']] });
                }
            F.light(lo, cx, cy, L * .8, .42 * pw * (1 - z), '160, 146, 255');
            if (tw.away) {
                const u = t - CUT, sp = (part(u, 0, 160) - .0) * (1 - both(part(t, JOIN[0], JOIN[1]))), d = 11 * k * out(sp, 2);
                halfOf(g, tw.pic, p, { x: Math.sin(CA) * d * .4, y: -d, r: -3.4 * sp * s }, CA, -1);
                halfOf(g, tw.pic, p, { x: -Math.sin(CA) * d * .4, y: d, r: 3 * sp * s }, CA, 1);
                if (sp > .02) {
                    g.save();
                    g.globalCompositeOperation = 'lighter';
                    g.translate(p.x, p.y);
                    g.rotate(CA);
                    const l = g.createLinearGradient(-p.w * .6, 0, p.w * .6, 0);
                    l.addColorStop(0, 'rgba(150, 130, 255, 0)');
                    l.addColorStop(.5, `rgba(214, 204, 255, ${(.9 * sp).toFixed(3)})`);
                    l.addColorStop(1, 'rgba(150, 130, 255, 0)');
                    g.fillStyle = l;
                    g.fillRect(-p.w * .6, -1.6 * k - d * .3, p.w * 1.2, 3.2 * k + d * .6);
                    g.restore();
                }
            }
            if (t > UP + 60 && t < CUT + 40)
                for (let i = 7; i--;) {
                    const [X1, Y1, a1] = at(t - i * 11);
                    at1(g, X1, Y1, a1, L, B, pw * .13 * (1 - i / 7));
                }
            if (pw > .02 && z < 1) {
                g.save();
                g.translate(px, py);
                g.rotate(a);
                g.scale(s < 0 ? 1 - z : 1 - z, (s < 0 ? -1 : 1) * (1 - z));
                put(g, FORCE, -L * .12, -B / 2, L, B, 1.3, { t: t / 1000, PW: pw, HIT: hit });
                g.restore();
            }
            one('cut', t >= CUT, () => { tw.take(); shove(S, p, { push: 12, far: 200 * k, list: rest(w, p) }); for (const d of [CA, CA + Math.PI])
                spray(F, p.x, p.y, d, .35, 26, 460 * k, 'mana', { fall: 120, ramp: [[.35, '#ffffff'], [1, '#9b87ff']] }); chips(F, p.x, p.y, 10, 260 * k, ['#efeaff', '#8f7fd8', ''], 3.4 * k); });
            one('join', t >= JOIN[1], () => { tw.put(.6); spray(F, p.x, p.y, 0, Math.PI, 10, 140 * k, 'mana', { fall: 0 }); });
        } };
});
const at1 = (g, x, y, a, L, B, al) => { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(a); const l = g.createLinearGradient(0, 0, L * .86, 0); l.addColorStop(0, 'rgba(150, 130, 255, 0)'); l.addColorStop(1, `rgba(206, 196, 255, ${al * 3})`); g.fillStyle = l; g.beginPath(); g.moveTo(L * .1, -B * .2); g.lineTo(L * .84, 0); g.lineTo(L * .1, B * .2); g.fill(); g.restore(); };
export const RUNES = {
    death: { z: [[-.75, -.85, .75, -.85], [-.75, -.85, .75, .85], [.75, -.85, -.75, .85], [-.75, .85, .75, .85], [0, .3, 0, .62]], c: [.62, .42, .95], rgb: '150, 110, 240', m: 'necro' },
    discord: { z: [[-.7, -.9, .1, -.1], [.7, -.9, -.1, -.1], [-.1, .1, -.7, .9], [.1, .1, .7, .9], [-.75, 0, -.25, 0], [.25, 0, .75, 0]], c: [1, .5, .2], rgb: '255, 140, 60', m: 'fire' },
    fear: { z: [[-.55, -1, -.55, 1], [-.55, -.6, .5, -.1], [.5, -.1, -.1, .25], [-.1, .25, .6, .9]], c: [1, .84, .3], rgb: '255, 214, 90', m: 'rad' },
    hopelessness: { z: [[-.7, -.8, .7, -.8], [0, -.8, 0, .4], [0, .4, -.45, .9], [0, .4, .45, .9], [-.4, -.2, .4, -.2]], c: [.45, .62, .82], rgb: '120, 160, 210', m: 'fog' },
    insanity: { z: [[-.7, -.7, .6, -.85], [.6, -.85, .5, .6], [.5, .6, -.5, .5], [-.5, .5, -.35, -.3], [-.35, -.3, .15, -.25], [.15, -.25, .05, .2]], c: [1, .36, .82], rgb: '255, 100, 210', m: 'psy' },
    pain: { z: [[-.75, -.9, -.42, .75], [0, -1, .14, -.15], [.14, -.15, -.16, .15], [-.16, .15, .04, 1], [.75, -.9, .42, .75]], c: [1, .24, .2], rgb: '255, 80, 70', m: 'blood' },
    sleep: { z: [[-.75, -.35, -.4, .2], [-.4, .2, .4, .2], [.4, .2, .75, -.35], [0, .2, 0, .95], [-.3, .62, .3, .62], [0, -.95, 0, -.55]], c: [.45, .45, 1], rgb: '120, 130, 255', m: 'moon' },
    stunning: { z: [[0, -1, 0, 1], [-.85, -.5, .85, .5], [.85, -.5, -.85, .5]], c: [.7, .95, 1], rgb: '190, 240, 255', m: 'elec' },
};
export const rune = (g, R, x, y, s, o) => { const A = s * 3.1, Z = new Float32Array(40).fill(-999); R.z.forEach((r, i) => Z.set([A / 2 + r[0] * s * .78, A / 2 + r[1] * s, A / 2 + r[2] * s * .78, A / 2 + r[3] * s], i * 4)); return put(g, CARVE, x - A / 2, y - A / 2, A, A, Math.min(1.4, 260 / A + .4), { Z, DEEP: 1, WD: Math.max(3.4, s * .11), CO: R.c, ...o }); };
const CURSE = {
    death: (u, i) => ({ y: 16 * stay(u, 0, 420, 760, 1080), sy: 1 - .5 * stay(u, 40, 420, 760, 1080), r: (i % 2 ? 7 : -7) * stay(u, 0, 420, 760, 1080) }), discord: (u, i) => { const z = Math.max(0, Math.sin(u / 74 + (i >> 1))) * (1 - part(u, 800, 1050)), s = i % 2 ? 1 : -1; return { x: s * 19 * z, r: s * 5 * z }; },
    fear: (u, i, dx, dy) => { const z = out(part(u, 60, 380), 2) * (1 - both(part(u, 760, 1080))); return { x: dx * 40 * z + Math.sin(u / 11 + i) * 2.4 * z, y: dy * 40 * z + Math.cos(u / 9) * 1.6 * z, sx: 1 - .1 * z, sy: 1 - .1 * z }; }, hopelessness: (u, i) => { const z = stay(u, 0, 600, 780, 1080); return { y: 13 * z, r: (i % 2 ? 4 : -4) * z, sx: 1 - .05 * z, sy: 1 - .09 * z }; },
    insanity: (u, i) => { const z = 1 - part(u, 760, 1050), n = Math.floor(u / 115) + i * 7; return { x: (hash(n) - .5) * 34 * z, y: (hash(n + 3) - .5) * 24 * z, r: (hash(n + 5) - .5) * 42 * z }; }, pain: (u, i) => { const z = Math.exp(-((u % 330) / 110)) * (1 - part(u, 860, 1050)); return { x: Math.sin(u / 8 + i) * 5 * z, sx: 1 - .16 * z, sy: 1 + .07 * z, r: Math.sin(u / 12) * 6 * z }; },
    sleep: (u, i) => { const z = both(part(u, 80 * (i % 3), 520 + 80 * (i % 3))) * (1 - both(part(u, 820, 1080))); return { y: 9 * z + Math.sin(u / 170) * 1.6 * z, r: (i % 2 ? 11 : -11) * z }; }, stunning: (u, i) => { const b = part(u, 0, 60) * (1 - both(part(u, 800, 1050))); return { y: -9 * b, r: (i % 2 ? 6 : -6) * b, x: (i % 2 ? 4 : -4) * b }; },
};
const HUE = { death: 'grayscale(1) brightness(.55)', hopelessness: 'grayscale(.8) brightness(.62)', fear: 'brightness(1.2) saturate(.6)', pain: 'sepia(.8) saturate(3) hue-rotate(-40deg)', sleep: 'brightness(.6) hue-rotate(20deg)', stunning: 'brightness(1.4) saturate(.3)', insanity: 'hue-rotate(90deg) saturate(1.6)', discord: 'sepia(.5) saturate(2) hue-rotate(-15deg)' };
export const symbol = timed((w) => {
    var _a;
    const { S, F, lo, hi: g, me, k } = w, END = 3700, id = [(_a = w.opts) === null || _a === void 0 ? void 0 : _a.way].flat()[0] || 'death', R = RUNES[id] || RUNES.death, N = R.z.length, CUT = (i) => 120 + i * (820 / N), POUR = [980, 1420], HIDE = [1500, 1900], COME = [1880, 2300], FLASH = 2360, s = clamp(me.h * .82, 34, 56 * k), one = once(), side = crowd(w, 6, 290), [cx, cy] = inside(w, me.x, me.y, s * 2, s * 2.2);
    return { ms: END, begin() {
            ready(CARVE);
            go(w, me, 0, END, (t) => { let j = 0; for (let i = 0; i < N; i++)
                j += Math.max(0, ring(t - CUT(i), 60, 22)); return { x: (hash(Math.floor(t / 40)) - .5) * 2.4 * j, y: 2.5 * j * k + 6 * Math.max(0, ring(t - FLASH, 120, 40)) * k }; }, 90);
            side.forEach((q, i) => { const d = Math.hypot(q.x - me.x, q.y - me.y) || 1, dx = (q.x - me.x) / d, dy = (q.y - me.y) / d, T = FLASH + d * .35; tone(w, q, T, T + 1080, HUE[id] || HUE.death, .2, .72); go(w, q, i ? T : COME[0], T + 1090, (t) => { const c = CURSE[id] ? CURSE[id](t - T, i, dx, dy) : {}, st = i ? 0 : both(part(t, COME[0], COME[1])) * (1 - both(part(t, FLASH + 500, FLASH + 1000))), u = t < T ? {} : c; return { ...u, x: (u.x || 0) - dx * Math.min(26 * k, d * .2) * st, y: (u.y || 0) - dy * Math.min(20 * k, d * .2) * st - 6 * k * Math.abs(Math.sin(part(t, COME[0], COME[1]) * Math.PI * 2)) * (t < FLASH ? 1 : 0) }; }, 80); });
        }, step(t) {
            const N0 = clamp((t - CUT(0)) / (820 / N), 0, N), fill = both(part(t, POUR[0], POUR[1])), gl = Math.exp(-Math.max(0, t - FLASH) / 480) * part(t, FLASH - 60, FLASH) + .5 * hump(t, POUR[1] - 60, HIDE[1]), al = mix(1, .16, both(part(t, HIDE[0], HIDE[1]))), show = t < FLASH - 60 ? al : 1 - both(part(t, FLASH + 640, END - 120));
            F.light(lo, cx, cy, s * 4, .55 * gl, R.rgb);
            rune(g, R, cx, cy, s, { N0, FILL: fill, GLO: gl * 1.1, AL: show, t: t / 1000 });
            if (N0 < N && t > CUT(0)) {
                const i = Math.min(N - 1, Math.floor(N0)), z = R.z[i], u = N0 - i, X = cx + mix(z[0], z[2], u) * s * .78, Y = cy + mix(z[1], z[3], u) * s;
                F.light(g, X, Y, 16 * k, .7, '255, 240, 210');
                for (let j = times(1.4); j--;)
                    F.shard(X, Y, rnd(-110, 110) * k, rnd(-110, 40) * k, rnd(1, 3) * k, ['#d8d2ea', '#6c6488', ''], { vz: rnd(60, 200), life: rnd(.35, .6) });
            }
            if (t > POUR[0] - 160 && t < POUR[1] - 60)
                for (let j = times(3); j--;) {
                    const z = R.z[Math.floor(rnd(0, N))], u = Math.random(), X = cx + mix(z[0], z[2], u) * s * .78, Y = cy + mix(z[1], z[3], u) * s;
                    F.dot('s', X + rnd(-6, 6), Y - 60 * k, 0, 210 * k, { ramp: [[.5, '#ffffff'], [1, '#bcd2ff']], r: rnd(.8, 1.8) * k, life: .27, fall: 160, drag: 0, len: .012 });
                }
            one('flash', t >= FLASH, () => { spray(F, cx, cy, 0, Math.PI, 34, 420 * k, 'mana', { ramp: [[.35, '#ffffff'], [1, `rgb(${R.rgb})`]] }); smoke(F, R.m, cx, cy, 0, Math.PI, 16, 300 * k, 28 * k, { a: .7 }); shove(S, me, { push: 8, far: 220 * k, list: rest(w, ...side) }); });
            if (t > FLASH && t < FLASH + 700 && often(.6)) {
                const q = side[Math.floor(rnd(0, side.length))];
                if (q)
                    F.puff(R.m, q.x + rnd(-.5, .5) * q.w, q.y + rnd(-.4, .4) * q.h, rnd(-30, 30), rnd(-50, -10), 6 * k, rnd(14, 24) * k, .6, { a: .5 });
            }
        } };
});
export const divineWord = timed((w) => {
    const { F, lo, hi: g, me, view: v, k } = w, END = 3300, SAY = 1040, far = reach(w, me) + 90 * k, q = clear(v.w, v.h, 420000), one = once(), T1 = SAY + 1150, RAD = (t) => mix(me.h * .3, far, out(part(t, SAY, T1), 1.25)), all = cards(w).map((p, i) => { const d = Math.hypot(p.x - me.x, p.y - me.y) || 1; let T = SAY; while (T < T1 && RAD(T) < d - p.h * .4)
        T += 16; return { p, i, d, T, dx: (p.x - me.x) / d, dy: (p.y - me.y) / d, n: i % 4 }; });
    return { ms: END, begin() {
            ready(WORD);
            tone(w, me, 0, SAY + 700, 'brightness(1.5) sepia(.4)', .85, .9);
            go(w, me, 0, SAY + 700, (t) => { const u = both(part(t, 120, SAY - 40)) * (1 - part(t, SAY - 40, SAY + 20)), b = ring(t - SAY, 150, 44); return { sx: 1 - .1 * u + .12 * Math.max(0, b), sy: 1 - .16 * u + .16 * Math.max(0, b) }; }, 50);
            for (const a of all) {
                const FALL = END - 60;
                if (a.n)
                    tone(w, a.p, a.T, FALL, ['', 'brightness(.42)', 'brightness(1.5) saturate(.2)', 'brightness(2) sepia(.4)'][a.n], .1, .72);
                go(w, a.p, 100, FALL, (t) => { const in_ = both(part(t, 100, SAY - 120)) * (1 - part(t, a.T - 30, a.T + 10)), u = t - a.T, hit = u < 0 ? 0 : out(part(u, 0, 170), 2), home = both(part(t, FALL - 620, FALL)), z = hit * (1 - home), pw = (18 + 24 * Math.exp(-a.d / (260 * k))) * k; const s = a.i % 2 ? 1 : -1; const base = { x: -a.dx * 7 * k * in_ + a.dx * pw * z, y: -a.dy * 7 * k * in_ + a.dy * pw * z }; if (a.n === 0)
                    return { ...base, r: s * 7 * z + Math.sin(u / 26) * 3 * z * Math.exp(-Math.max(0, u) / 500) }; if (a.n === 1)
                    return { ...base, x: base.x + Math.sin(u / 160) * 9 * z, r: s * 4 * Math.sin(u / 210) * z }; if (a.n === 2)
                    return { ...base, r: s * 15 * z, y: base.y + 6 * z * k }; const gone = both(part(u, 160, 520)) * (1 - home); return { ...base, x: base.x + a.dx * 60 * k * gone, y: base.y + a.dy * 60 * k * gone, sx: 1 - .97 * gone, sy: 1 - .97 * gone, r: s * 40 * gone }; }, 90);
            }
        }, step(t) {
            const hush = both(part(t, 60, SAY - 200)), pw = hold(t, SAY - 10, SAY + 60, T1 - 60, T1 + 460);
            if (t < SAY) {
                const X = me.x, Y = me.y;
                F.light(g, X, Y, (40 + 60 * hush) * k, .75 * hush, '255, 232, 170');
                for (let i = times(1.6 * hush); i--;) {
                    const a = rnd(0, TAU), r = rnd(80, 210) * k, l = rnd(.4, .7);
                    F.spark(X + Math.cos(a) * r, Y + Math.sin(a) * r, -Math.cos(a) * r / l, -Math.sin(a) * r / l, 'gold', { life: l, fall: 0, drag: 0, r: rnd(.6, 1.3), len: .008 });
                }
            }
            F.light(lo, me.x, me.y, far * .7, .5 * pw * (1 - part(t, SAY + 500, T1 + 400)), '255, 214, 130');
            if (pw > .01)
                field(w, g, WORD, q(t), { C: [me.x - v.l, me.y - v.t], RAD: RAD(t), PW: pw, t: t / 1000, WD: 74 * k });
            one('say', t >= SAY, () => { spray(F, me.x, me.y, 0, Math.PI, 46, 620 * k, 'gold', { fall: 0, life: .5 }); });
            for (const a of all)
                one(a.i, t >= a.T, () => { dust(w, a.p.x, a.p.t + a.p.h, a.p.w * .5, 6); if (a.n === 3)
                    spray(F, a.p.x, a.p.y, 0, Math.PI, 16, 200 * k, 'gold', { fall: 0 }); });
        } };
});
export const temple = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, END = 4100, one = once(), room = me.t - v.t - 8, H0 = clamp(room, 96, 190 * k), sink = Math.max(0, H0 - room), n = v.w > 700 ? 5 : 4, W0 = Math.min(Math.max(me.w * 1.12, 180), v.w - 14), [cx] = inside(w, me.x, me.y, W0, 20), roof = H0 * .3, cap = H0 * .075, dr = (H0 - roof - cap) / 3, dw = Math.min(dr * 1.15, W0 / n * .56), FALL = (r, c) => 260 + r * 400 + c * 78, ROOF = 1980, LIT = 2260, GO = [3420, 3980], RISE = 230;
    const X = (c) => cx - W0 / 2 + W0 * (.1 + .8 * c / (n - 1)), base = (t) => me.t + 3 + sunk(t), hits = [...Array.from({ length: 3 * n }, (_, i) => [FALL(Math.floor(i / n), i % n), 1]), [FALL(2, n - 1) + 160, .8], [ROOF, 4]];
    const sunk = (t) => { let y = sink * both(part(t, 60, 300)) * (1 - both(part(t, GO[0], END - 40))); const load = 7 * k * (part(t, 300, ROOF)) * (1 - both(part(t, GO[0], GO[1]))); for (const [T, z] of hits)
        y += 2.4 * k * z * Math.max(0, ring(t - T, 90, 36)); return y + load; };
    let drums = [], caps = null, top = null;
    return { ms: END, begin() { ready(MARBLE); drums = Array.from({ length: 3 }, (_, i) => bake('drum', MARBLE, dw, dr * 1.12, { KIND: 0, S: i * 3 + 2 })); caps = bake('cap', MARBLE, dw * 1.45, cap * 1.5, { KIND: 1, S: 4 }); top = bake('roof', MARBLE, W0, roof, { KIND: 2, S: 5 }); go(w, me, 60, END - 40, (t) => ({ y: sunk(t) }), 110); for (const p of crowd(w, 8, 340))
            tone(w, p, LIT + 120, GO[1], 'brightness(1.22) sepia(.25)', .25, .75); }, step(t) {
            const y0 = base(t), al = 1 - both(part(t, GO[0], GO[1])), lit = hold(t, LIT, LIT + 320, GO[0], GO[1]), up = 26 * k * inn(part(t, GO[0], GO[1]), 1.5);
            if (al <= 0)
                return;
            if (lit > .01) {
                F.light(lo, cx, y0 - H0 * .4, W0 * 1.1, .6 * lit, '255, 222, 150');
                g.save();
                g.globalCompositeOperation = 'lighter';
                const l = g.createLinearGradient(0, y0 - H0 + roof, 0, y0);
                l.addColorStop(0, `rgba(255, 240, 200, ${(.62 * lit).toFixed(3)})`);
                l.addColorStop(1, `rgba(255, 196, 104, ${(.34 * lit).toFixed(3)})`);
                g.fillStyle = l;
                g.fillRect(cx - W0 * .42, y0 - H0 + roof + cap, W0 * .84, H0 - roof - cap);
                g.restore();
            }
            g.save();
            g.globalAlpha = al;
            g.translate(0, -up);
            for (let r = 0; r < 3; r++)
                for (let c = 0; c < n; c++) {
                    const T = FALL(r, c), u = part(t, T - RISE, T);
                    if (u <= 0)
                        continue;
                    const y1 = y0 - dr * r - dr / 2, y = mix(Math.min(y1 - 200 * k, v.t - dr), y1, inn(u, 2));
                    g.drawImage((drums[r]) || g.canvas, X(c) - dw / 2, y - dr * .6, dw, dr * 1.12);
                }
            for (let c = 0; c < n; c++) {
                const T = FALL(2, c) + 160, u = part(t, T - 170, T);
                if (u > 0 && caps)
                    lay3(g, caps, X(c), mix(v.t - 20, y0 - dr * 3 - cap * .55, inn(u, 2)), dw * 1.45, cap * 1.5);
            }
            {
                const u = part(t, ROOF - 260, ROOF);
                if (u > 0 && top)
                    lay3(g, top, cx, mix(v.t - roof, y0 - H0 + roof / 2 + 1, inn(u, 2.2)), W0, roof);
            }
            g.restore();
            for (let r = 0; r < 3; r++)
                for (let c = 0; c < n; c++)
                    one(r + ',' + c, t >= FALL(r, c), () => { const y = y0 - dr * r; for (const s of [-1, 1])
                        F.puff('dust', X(c) + s * dw * .4, y, s * rnd(40, 110), rnd(-20, 0), 4 * k, rnd(9, 15) * k, .4, { a: .8 }); chips(F, X(c), y, 3, 130 * k, ['#f4f0e6', '#a8a298', ''], 2.4 * k); });
            one('roof', t >= ROOF, () => { dust(w, cx, y0 - H0 + roof, W0 * .5, 16); dust(w, me.x, me.t + me.h + 4, me.w * .6, 16); chips(F, cx, y0 - H0 + roof, 12, 260 * k, ['#f4f0e6', '#a8a298', ''], 3.6 * k); shove(S, me, { push: 14, far: 260 * k, ms: 440, list: rest(w) }); });
            if (lit > .3 && often(.7))
                F.spark(cx + rnd(-.45, .45) * W0, y0 - rnd(0, H0 * .6), rnd(-14, 14), rnd(-50, -14) * k, 'gold', { fall: -20, life: rnd(.6, 1.1), len: .003, r: rnd(.7, 1.6) });
            if (t > GO[0] && often(2.4))
                F.spark(cx + rnd(-.5, .5) * W0, y0 - rnd(0, H0), rnd(-20, 20), rnd(-120, -40) * k, 'gold', { fall: -60, life: rnd(.4, .8), r: rnd(.8, 1.8) });
        } };
});
const lay3 = (g, c, x, y, W, H) => g.drawImage(c, x - W / 2, y - H / 2, W, H);
export const earthquake = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, ms = 3280, q = clear(v.w, v.h, 460000), one = once(), all = [me, ...cards(w)], BLOW = 640, wide = v.w > v.h * 1.15;
    const len = wide ? v.w : v.h, c0 = (wide ? me.x - v.l + me.w * .5 : me.y - v.t + me.h * .5) + 6, AT = [clamp(c0, 40, len - 40), c0 > len * .5 ? c0 - len * .4 : c0 + len * .38, c0 > len * .5 ? c0 - len * .72 : c0 + len * .68].map((x) => (x < 20 || x > len - 20 ? -999 : x)), OPEN = (t, o) => (30 * k * (both(part(t, BLOW, 1050)) * .55 + both(part(t, 1250, 1600)) * .45) + 2 * k * Math.sin(t / 16) * hold(t, BLOW, 800, 2400, 2800)) * (1 - inn(part(o, 0, 400), 1.4));
    const amp = (t) => 1.2 * part(t, 0, 380) + 4.4 * hold(t, BLOW - 160, BLOW + 60, 2300, ms) + 3 * Math.exp(-Math.abs(t - 1300) / 160), low = all.map((p) => ({ p, d: Math.abs((wide ? p.x - v.l : p.y - v.t) - AT[0]) })).sort((a, b) => a.d - b.d).slice(0, 3).map((x) => x.p.el);
    return { ms, begin() { ready(FISSURE); press(S, me.el, .7); all.forEach((p, i) => go(w, p, 0, ms + 380, (t) => { const a = amp(t) * (1 - part(t, ms - 300, ms + 360)), o = Math.max(0, t - ms), W = OPEN(t, o), at = wide ? p.x - v.l : p.y - v.t; let sh = 0; for (const c of AT)
            if (c > 0) {
                const d = at - c;
                sh += Math.sign(d) * W * .42 * Math.exp(-Math.abs(d) / (170 * k));
            } const [x, y] = shiver(t, a, i), n = low.indexOf(p.el), tilt = n < 0 ? 0 : both(part(t, 1240 + n * 150, 1620 + n * 150)) * (1 - both(part(t, 2500, ms + 240))), s = i % 2 ? 1 : -1; return { x: x + (wide ? sh : 0), y: y + (wide ? 0 : sh) + 13 * k * tilt, r: Math.sin(t / 19 + i) * a * .35 + s * 9 * tilt, sx: 1 - .1 * tilt, sy: 1 - .16 * tilt }; }, 170)); }, step(t, o) {
            const W = OPEN(t, o);
            if (W > .6)
                field(w, g, FISSURE, q(t), { OPEN: W, AT, HD: 1.25 * out(part(t, BLOW - 60, 1100), 1.6), VERT: wide ? 1 : 0, t: t / 1000, HEAT: 0 });
            const busy = hold(t, 300, BLOW, 2400, ms);
            for (let i = times(1.5 * busy * w.f); i--;) {
                const p = all[Math.floor(rnd(0, all.length))];
                if (Math.random() < .5)
                    F.puff('dust', p.x + rnd(-.5, .5) * p.w, p.t + p.h, rnd(-50, 50), rnd(-40, 0), 4 * k, rnd(10, 20) * k, rnd(.4, .7), { a: .6 });
                else
                    F.shard(p.x + rnd(-.5, .5) * p.w, p.t + p.h, rnd(-40, 40), rnd(10, 90), rnd(1, 3) * k, ROCKY, { vz: rnd(60, 160), life: rnd(.4, .7) });
            }
            for (const [n, T] of [['a', BLOW], ['b', 1250]])
                one(String(n), t >= Number(T), () => { for (const c of AT)
                    if (c > 0)
                        for (let i = Math.round(16 * w.f); i--;) {
                            const s = rnd(0, 1), X = wide ? v.l + c + rnd(-24, 24) : v.l + v.w * s, Y = wide ? v.t + v.h * s : v.t + c + rnd(-24, 24);
                            F.puff('dust', X, Y, rnd(-70, 70), rnd(-130, -20) * k, 6 * k, rnd(18, 34) * k, rnd(.5, .9), { a: .8 });
                            F.shard(X, Y, rnd(-120, 120), rnd(-140, 40), rnd(1.4, 4.4) * k, ROCKY, { vz: rnd(120, 320), life: rnd(.5, .9) });
                        } });
            drain(w, o, me.x, me.y, v.w * .4, 60 * k, '#d9b98c', 3);
        } };
});
export const demiplane = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, END = 3700, box = hatch(w, clamp(me.w * 1.02, 140, v.w * .7), clamp(132 * k, me.h, v.h * .5)), tw = twin(w, me), p0 = foe(w, 150 * k), solo = p0.el === me.el, pw = twin(w, p0), OPEN = [260, 900], IN = [1120, 1760], SHUT = [2060, 2460], BACK = 3000, one = once(), q = clear(box(1).W, box(1).H, 80000);
    return { ms: END, begin() { ready(INTERIOR); tw.take(); go(w, me, 0, 10, () => ({})); }, step(t) {
            const e = both(part(t, OPEN[0], OPEN[1])), b = box(e * (1 - both(part(t, SHUT[1], SHUT[1] + 260)))), shut = inn(part(t, SHUT[0], SHUT[1]), 1.8), sink = inn(part(t, 60, OPEN[0] + 160), 1.8), up = both(part(t, SHUT[1] + 60, SHUT[1] + 520));
            if (t < SHUT[1] + 40 && t > 60) {
                const L = b.x - b.W / 2, T = b.y - b.H / 2;
                g.save();
                g.beginPath();
                g.roundRect(L, T, b.W, b.H, 6);
                g.clip();
                put(g, INTERIOR, L, T, b.W, b.H, q(t), { K: 1, ZOOM: .15 + .35 * part(t, OPEN[0], SHUT[1]), t: t / 1000, AL: 1, EYE: [0, 0] });
                if (sink < 1)
                    tw.draw(g, { x: b.x - me.x, y: b.y - me.y, sx: mix(1, .42, sink), sy: mix(1, .42, sink) }, 1 - part(sink, .5, 1));
                if (pw.away) {
                    const u = part(t, IN[0], IN[1]), s = both(u), z = mix(.86, .4, out(part(t, IN[0] + 280, IN[1] + 160), 1.6));
                    if (u > .45)
                        pw.draw(g, { x: b.x - p0.x, y: b.y - p0.y + b.H * mix(.1, .16, s) + 3 * ring(t - IN[1], 90, 34) * k, sx: z, sy: z, r: 0 });
                }
                if (shut > 0) {
                    const h = b.H * shut, l = g.createLinearGradient(0, T + h - b.H, 0, T + h);
                    l.addColorStop(0, '#55536a');
                    l.addColorStop(.93, '#8b88a4');
                    l.addColorStop(1, '#33314a');
                    g.fillStyle = l;
                    g.fillRect(L, T, b.W, h);
                    g.fillStyle = 'rgba(20, 16, 36, .35)';
                    for (let i = 1; i < 4; i++)
                        g.fillRect(L, T + h - b.H * i / 4, b.W, 1.6);
                }
                g.restore();
                g.save();
                g.lineWidth = 2.4 * k;
                g.strokeStyle = 'rgba(226, 220, 255, .5)';
                g.beginPath();
                g.roundRect(L, T, b.W, b.H, 6);
                g.stroke();
                g.restore();
            }
            if (pw.away) {
                const u = part(t, IN[0], IN[1]);
                if (u <= .45) {
                    const s = both(u / .45), z = mix(1, .86, s);
                    pw.draw(g, { x: (b.x - p0.x) * s, y: (b.y - p0.y) * s - Math.sin(s * Math.PI) * 26 * k, sx: z, sy: z, r: 5 * Math.sin(s * Math.PI) });
                }
            }
            if (tw.away && t >= SHUT[1]) {
                const z = mix(.96, 1, up);
                g.save();
                tw.draw(g, { x: (b.x - me.x) * (1 - up), y: (b.y - me.y) * (1 - up), sx: mix(b.W / me.w, 1, up) * z, sy: mix(b.H / me.h, 1, up) * z }, part(t, SHUT[1], SHUT[1] + 120));
                g.restore();
            }
            one('open', t >= OPEN[0], () => { chips(F, me.x, me.y, 12, 220 * k, ['#8b88a4', '#4c4a62', ''], 3.6 * k); dust(w, me.x, me.t + me.h, me.w * .5, 12); shove(S, me, { push: 8, far: 160 * k, list: rest(w) }); });
            one('take', t >= IN[0] - 20 && !solo, () => pw.take());
            one('set', t >= IN[1], () => { if (!solo)
                for (let i = 8; i--;)
                    F.puff('dust', b.x + rnd(-.2, .2) * b.W, b.y + b.H * .3, rnd(-60, 60), rnd(-14, 0), 2 * k, rnd(6, 11) * k, .4, { a: .7 }); });
            one('shut', t >= SHUT[1], () => { dust(w, b.x, b.y + b.H / 2, b.W * .5, 18); chips(F, b.x, b.y + b.H / 2, 8, 200 * k, ['#8b88a4', '#4c4a62', ''], 3 * k); shove(S, me, { push: 13, far: 220 * k, list: rest(w) }); });
            one('home', t >= SHUT[1] + 520, () => tw.put(.35));
            if (pw.away && t >= BACK) {
                const u = out(part(t, BACK, BACK + 460), 2);
                pw.draw(g, { sx: u, sy: u }, u);
                one('back', t >= BACK + 460, () => pw.put(.5));
            }
        } };
});
export const incendiary = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 3320, q = clear(v.w, v.h, 330000), T = rects(w), s = me.x < v.x ? 1 : -1, RR = [clamp(v.w * .56, 210 * k, 430 * k), clamp(v.h * .3, 170 * k, 330 * k)], X0 = s > 0 ? v.l - RR[0] * 1.2 : v.l + v.w + RR[0] * 1.2, X1 = me.x + s * v.w * .16, cy = clamp(me.y, v.t + RR[1] * .6, v.t + v.h - RR[1] * .6), all = [me, ...near(w, me, 9)], cx = (t) => mix(X0, X1, out(part(t, 0, 2300), 1.5));
    return { ms, begin() { ready(SMOLDER); press(S, me.el, .5); all.forEach((p, i) => { let D = 0; while (D < 2300 && Math.abs(cx(D) - p.x) > RR[0] * .75)
            D += 40; if (Math.abs(p.y - cy) > RR[1] * 1.05)
            return; tone(w, p, D, ms + 300, 'brightness(1.12) sepia(.55) saturate(1.8) hue-rotate(-18deg)', .3, .8); go(w, p, D, ms + 300, (t) => { const z = hold(t, D, D + 400, ms - 300, ms + 280); return { x: Math.sin(t / 34 + i * 2) * 1.8 * z, y: -Math.abs(Math.sin(t / 210 + i)) * 5 * k * z, r: Math.sin(t / 190 + i) * 1.4 * z }; }, 90); }); }, step(t, o) {
            const off = part(o, 0, 460), e = inn(off, 1.4), X = mix(cx(t), w.c.x, e), Y = mix(cy, w.c.y, e), z = 1 - .94 * e, heat = .72 + .34 * Math.sin(t / 330) * Math.sin(t / 210);
            F.light(lo, X, Y, RR[0] * 1.1 * z, .5 * heat * part(t, 200, 900), '255, 110, 40');
            field(w, g, SMOLDER, q(t), { T, C: [X - v.l, Y - v.t], RR: [RR[0] * z, RR[1] * z], t: t / 1000, AL: 1 - inn(off, 4), HOT: heat, DR: [s * t * .0002, 0] });
            for (let i = times(1.6 * w.f * (1 - off)); i--;) {
                const a = rnd(0, TAU), r = Math.sqrt(Math.random()), x = X + Math.cos(a) * r * RR[0] * .8;
                if (x > v.l && x < v.l + v.w)
                    F.spark(x, Y + Math.sin(a) * r * RR[1] * .8, rnd(-30, 60) * s, rnd(-120, -30) * k, 'fire', { fall: -30, life: rnd(.5, 1), r: rnd(.7, 2) });
            }
        } };
});
export const weather = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, ms = 4000, q = clear(v.w, v.h, 460000), all = [me, ...cards(w)], one = once(), RAIN = [620, 2150], SUNNY = 2350, SL = -.34;
    const wind = (t) => hold(t, 500, 900, 2000, 2500) * (.65 + .35 * Math.sin(t / 240));
    return { ms, begin() { ready(SKY); press(S, me.el, .5); all.forEach((p, i) => { go(w, p, 460, 2700, (t) => { const z = wind(t - i * 14); return { x: -7 * k * z + Math.sin(t / 23 + i) * 1.3 * z, r: -2.4 * z + Math.sin(t / 31 + i) * .8 * z, y: Math.sin(t / 27 + i) * 1.1 * z }; }, 80); tone(w, p, SUNNY + (p.x - v.l) * .5 + (p.y - v.t) * .3, ms + 200, 'brightness(1.3) sepia(.2) saturate(1.2)', .3, .75); }); }, step(t, o) {
            const off = 1 - both(part(o, 0, 420)), ov = both(part(t, 0, 620)) * (1 - both(part(t, 2050, 2700))), rn = hold(t, RAIN[0], RAIN[0] + 380, RAIN[1] - 160, RAIN[1] + 260), sn = both(part(t, SUNNY - 200, SUNNY + 480)) * off;
            field(w, g, SKY, q(t), { t: t / 1000 + 1, OV: ov, RN: rn, SN: sn, SL, KK: k });
            for (let i = times(5 * rn * w.f); i--;) {
                const p = all[Math.floor(rnd(0, all.length))], X = p.x + rnd(-.5, .5) * p.w, Y = p.t + 1;
                for (let j = 2; j--;)
                    F.dot('s', X, Y, rnd(-70, 30), rnd(-130, -50), { ramp: [[.5, '#f0f8ff'], [1, '#8fb4d8']], r: rnd(.6, 1.3) * k, life: rnd(.14, .26), fall: 640, drag: 0, len: .012 });
            }
            if (t > RAIN[0] + 400 && t < ms - 300 && often(1.2 * w.f)) {
                const p = all[Math.floor(rnd(0, all.length))];
                F.dot('d', p.x + rnd(-.48, .48) * p.w, p.t + p.h, 0, 6, { c: ['#eaf6ff', '#84b0d8'], r: rnd(1.2, 2.2) * k, life: rnd(.4, .6), fall: 420 });
            }
            one('gust', t >= RAIN[0], () => { for (let i = Math.round(16 * w.f); i--;)
                F.puff('fog', v.l + v.w + rnd(0, 60), v.t + rnd(0, v.h), rnd(-620, -300) * w.f, rnd(-10, 40), 8 * k, rnd(24, 44) * k, rnd(.6, 1), { a: .3, drag: 1 }); });
            drain(w, o, me.x, me.y, v.w * .4, v.h * .2, '#ffe08a', 3);
        } };
});
export const madDark = timed((w) => {
    const { S, hi: g, F, me, view: v, k } = w, ms = 3560, q = clear(v.w, v.h, 380000), all = [me, ...cards(w)], D = me.y - v.t > v.h * .5 ? 1 : -1, L = v.w * .35 + v.h * .94, AX = [.35, .94 * D], FL = [160, 1250], LIT = [1420, 2040, 2660], BK = [2920, ms];
    const odd = (i, n) => (n < 0 ? { x: 0, y: 0, r: 0, z: 1 } : { x: (hash(i * 7 + n * 31) - .5) * 58 * k, y: (hash(i * 11 + n * 17) - .5) * 44 * k, r: (hash(i * 5 + n * 23) - .5) * 60, z: .8 + .5 * hash(i * 3 + n * 13) });
    return { ms, begin() { ready(MAD); press(S, me.el, .5); all.forEach((p, i) => { const s = ((p.x - v.x) * AX[0] + (p.y - v.y) * AX[1]) / L + .5, T = mix(FL[0], FL[1], clamp(s / 1.35)) + 160; go(w, p, T, ms + 60, (t) => { const n = t < LIT[0] - 200 ? -1 : t < LIT[1] - 220 ? 0 : t < LIT[2] - 220 ? 1 : t < LIT[2] + 260 ? 2 : -1, a = odd(i, n), z = t < LIT[2] + 260 ? 1 : 0, u = LIT.reduce((m, x) => Math.max(m, Math.exp(-Math.abs(t - x - 60) / 120)), 0), [jx, jy] = shiver(t, 2.6 * u + .8, i); return { x: a.x * z + jx * z, y: a.y * z + jy * z, r: a.r * z, sx: a.z, sy: a.z }; }, 150); }); }, step(t, o) {
            const fr = mix(-.12, 1.42, both(part(t, FL[0] - 100, FL[1]))), lit = LIT.reduce((m, x) => Math.max(m, hump(t, x - 40, x + 380)), 0) * .92, bk = both(part(t, BK[0], BK[1])), e = part(o, 0, 420);
            if (bk < 1)
                field(w, g, MAD, q(t), { FR: fr, AX, t: t / 1000, LIT: lit, AL: .97 * (1 - e), BK: bk });
            if (lit > .3 && often(1.2 * w.f)) {
                const p = all[Math.floor(rnd(0, all.length))];
                F.spark(p.x + rnd(-.5, .5) * p.w, p.y, rnd(-90, 90), rnd(-90, 90), 'psy', { fall: 0, life: rnd(.2, .4) });
            }
            if (t > BK[0])
                for (let i = times(2.4 * w.f * (1 - e)); i--;) {
                    const X = v.l + rnd(0, v.w), Y = v.t + rnd(0, v.h);
                    F.dot('s', X, Y, rnd(-20, 20), rnd(-20, 20), { ramp: [[.4, '#c9a6ff'], [1, '#4a2a7a']], r: rnd(1, 2.4) * k, life: .6, fall: 0, drag: 3, to: { x: w.c.x, y: w.c.y, k: 40 } });
                }
        } };
});
export const tsunami = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, ms = 3520, wide = v.w > v.h * 1.25, AX = wide ? [1, 0] : [0, -1], q = clear(v.w, v.h, 520000), HT = clamp((wide ? v.w : v.h) * .15, 90 * k, 150 * k), len = wide ? v.w : v.h, z0 = wide ? 0 : -v.h, FR = (t) => mix(z0 - HT * 1.2, z0 + len + HT * 1.6, part(t, 260, 1900) ** 1.12), TL = (t) => mix(z0 - len * .9, z0 + len + 90 * k, both(part(t, 1350, 3300))), one = once(), all = [me, ...cards(w)].map((p, i) => { const s = wide ? p.x - v.l : -(p.y - v.t); let A = 260, B = 1350; while (A < 1900 && FR(A) < s + HT * .4)
        A += 20; while (B < 3300 && TL(B) < s)
        B += 20; return { p, i, A, B }; });
    return { ms, begin() { ready(TIDE); all.forEach(({ p, i, A, B }) => go(w, p, 0, ms + 100, (t) => { const early = 1.3 * part(t, 0, A) * (t < A ? 1 : 0), u = both(part(t, A, A + 420)), z = u * (1 - both(part(t, B - 100, B + 260))), s = i % 2 ? 1 : -1, d = 44 * k * z, fl = Math.sin(t / 210 + i * 1.7), hit = Math.max(0, ring(t - A, 130, 50)); return { x: AX[0] * d + Math.sin(t / 12 + i) * early + fl * 7 * k * z * (wide ? .3 : 1), y: AX[1] * d + Math.cos(t / 11 + i) * early * .6 + Math.cos(t / 260 + i) * 5 * k * z, r: s * (5 * z + 6 * hit) + fl * 5 * z }; }, 120)); }, step(t, o) {
            const fr = FR(t);
            field(w, g, TIDE, q(t), { AX, FR: fr, TAIL: TL(t), HT, t: t / 1000 + 2, AL: 1, KK: k });
            if (t > 260 && t < 2000)
                for (let i = times(7 * w.f); i--;) {
                    const r = Math.random(), X = wide ? v.l + fr - HT : v.l + v.w * r, Y = wide ? v.t + v.h * r : v.t - fr + HT;
                    F.dot('d', X + rnd(-12, 12), Y + rnd(-12, 12), AX[0] * rnd(120, 420) + rnd(-60, 60), AX[1] * rnd(120, 420) + rnd(-60, 60), { c: ['#ffffff', '#a8dcea'], r: rnd(1, 3.2) * k, life: rnd(.3, .6), fall: 300 });
                    if (often(.3))
                        F.puff('fog', X, Y, AX[0] * 200 + rnd(-40, 40), AX[1] * 200, 10 * k, rnd(26, 44) * k, .6, { a: .5 });
                }
            for (const { p, i, A, B } of all) {
                one('h' + i, t >= A, () => { for (let j = 9; j--;)
                    F.dot('d', p.x + rnd(-.5, .5) * p.w, p.y - AX[1] * p.h * .5 * 1, rnd(-160, 160), rnd(-240, 60), { c: ['#ffffff', '#8fd0e4'], r: rnd(1.4, 3) * k, life: rnd(.35, .6), fall: 500 }); });
                if (t > B && t < B + 700 && often(.3))
                    F.dot('d', p.x + rnd(-.48, .48) * p.w, p.t + p.h, 0, 10, { c: ['#e4f8ff', '#6fb4cc'], r: rnd(1.3, 2.4) * k, life: .5, fall: 480 });
            }
            one('hit', t >= all[0].A, () => press(S, me.el, 0));
            drain(w, o, me.x, me.y, v.w * .4, 80 * k, '#9fe4f4', 4);
        } };
});
function digging(nx, ny) {
    const up = Array.from({ length: ny }, (_, y) => Array.from({ length: nx }, (_, x) => (y === 0 ? 1 : x === nx - 1 ? 0 : hash(x * 13 + y * 57 + 5) < .5 ? 0 : 1))), rt = Array.from({ length: ny }, (_, y) => Array.from({ length: nx }, (_, x) => (x === nx - 1 ? 1 : y === 0 ? 0 : up[y][x] ? 0 : 1)));
    const free = (x, y, X, Y) => X >= 0 && Y >= 0 && X < nx && Y < ny && (X === x + 1 ? !rt[y][x] : X === x - 1 ? !rt[y][X] : Y === y - 1 ? !up[y][x] : !up[Y][x]);
    const road = (A, B) => { const from = new Map([[A.join(), (null)]]), q = [A]; while (q.length) {
        const c = (q.shift());
        if (c.join() === B.join()) {
            const r = [c];
            let p = from.get(c.join());
            while (p) {
                r.unshift(p);
                p = from.get(p.join());
            }
            return r;
        }
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const n = [c[0] + dx, c[1] + dy];
            if (!from.has(n.join()) && free(c[0], c[1], n[0], n[1])) {
                from.set(n.join(), c);
                q.push(n);
            }
        }
    } return [A]; };
    return { up, rt, road };
}
export const maze = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, ms = 3900, p0 = foe(w, 150 * k), tw = twin(w, p0), nx = 5, ny = 5, A = Math.min(v.w * .9, v.h * .6, 400 * k), c = A / nx, [cx, cy] = inside(w, mix(p0.x, v.x, .7), p0.y, A + 8, A + 8), { up, rt, road } = digging(nx, ny), RISE = [260, 900], WALK = [1000, 3080], END = ms - 60, one = once(), wall = 5.5 * k, HGT = 26 * k;
    const start = [2, 2], cells = Array.from({ length: nx * ny }, (_, i) => road(start, [i % nx, Math.floor(i / nx)])), exit = cells.filter((r) => r.length >= 6 && r.length <= 9).sort((a, b) => b.length - a.length)[0] || cells[0], wrong = cells.filter((r) => r.length === 3 && !exit.some((e) => e.join() === r[2].join()))[0] || [start], way = [...wrong, ...wrong.slice(0, -1).reverse(), ...exit.slice(1)], P = (q) => { const u = clamp(q) * (way.length - 1), i = Math.min(way.length - 2, Math.floor(u)), f = u - i, a = way[Math.max(0, i)], b = way[Math.min(way.length - 1, i + 1)] || a; return [(mix(a[0], b[0], f) + .5) * c - A / 2, (mix(a[1], b[1], f) + .5) * c - A / 2]; };
    const dpr = Math.min(2, devicePixelRatio || 1);
    const plan = (l) => { const o = document.createElement('canvas'); o.width = o.height = Math.ceil((A + wall * 2) * dpr); const x = (o.getContext('2d')); x.scale(dpr, dpr); x.translate(wall, wall); x.beginPath(); const B = (a, b, W, H) => x.rect(a - wall / 2, b - wall / 2, W + wall, H + wall); for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
            if (up[j][i])
                B(i * c, j * c, c, 0);
            if (rt[j][i])
                B((i + 1) * c, j * c, 0, c);
        } B(0, c, 0, A - c); B(0, A, A, 0); const top = l === 1; x.fillStyle = top ? '#a49fae' : `rgb(${Math.round(32 + 58 * l)}, ${Math.round(29 + 53 * l)}, ${Math.round(44 + 58 * l)})`; x.fill(); if (top) {
        x.save();
        x.clip();
        for (let i = 0; i < 2600; i++) {
            x.fillStyle = hash(i) < .5 ? 'rgba(60, 54, 80, .34)' : 'rgba(255, 252, 255, .24)';
            x.fillRect(hash(i + 7) * A, hash(i + 13) * A, 1 + hash(i + 3) * 3, 1 + hash(i + 5) * 2.4);
        }
        x.restore();
    } return o; };
    const flags = () => { const o = document.createElement('canvas'); o.width = o.height = Math.ceil(A * dpr); const x = (o.getContext('2d')); x.scale(dpr, dpr); x.fillStyle = '#0f0c18'; x.fillRect(0, 0, A, A); const m = c / 2.5, n = Math.ceil(A / m) + 1; for (let j = 0; j < n; j++)
        for (let i = -1; i < n; i++) {
            const e = i * 31 + j * 57, a = hash(e), X = (i + (j % 2) * .5) * m + 1, Y = j * m + 1, W = m - 2, H = m - 2, l = 30 + 20 * a;
            x.fillStyle = `rgb(${l + 6}, ${l}, ${l + 16 + 8 * hash(e + 3)})`;
            x.fillRect(X, Y, W, H);
            x.fillStyle = 'rgba(210, 200, 235, .13)';
            x.fillRect(X, Y, W, 1.2);
            x.fillRect(X, Y, 1.2, H);
            x.fillStyle = 'rgba(0, 0, 0, .3)';
            x.fillRect(X, Y + H - 1.4, W, 1.4);
            for (let q = 7; q--;) {
                x.fillStyle = q % 2 ? 'rgba(0, 0, 0, .22)' : 'rgba(220, 210, 240, .08)';
                x.fillRect(X + hash(e + q) * (W - 4), Y + hash(e + q + 9) * (H - 3), 1 + hash(e + q + 20) * 4, 1 + hash(e + q + 30) * 2);
            }
        } const g2 = x.createRadialGradient(A / 2, A / 2, A * .15, A / 2, A / 2, A * .75); g2.addColorStop(0, 'rgba(10, 6, 24, 0)'); g2.addColorStop(1, 'rgba(10, 6, 24, .6)'); x.fillStyle = g2; x.fillRect(0, 0, A, A); return o; };
    let ground = null;
    let floors = [];
    const N = 9;
    return { ms, begin() { tw.take(); press(S, me.el, .5); ground = flags(); floors = Array.from({ length: N }, (_, i) => plan(i / (N - 1))); for (const p of cards(w))
            if (p.el !== p0.el && Math.abs(p.x - cx) < A / 2 + p.w / 2 && Math.abs(p.y - cy) < A / 2 + p.h / 2)
                tone(w, p, RISE[0], ms, 'brightness(.5)', .2, .85); }, step(t, o) {
            const h = out(part(t, RISE[0], RISE[1]), 2) * (1 - inn(part(o, 0, 360), 1.5)) * HGT, fl = both(part(t, 120, RISE[0] + 260)) * (1 - both(part(o, 60, 420))), wq = part(t, WALK[0], WALK[1]), [X, Y] = P(wq), in_ = both(part(t, 120, 760)), out_ = both(part(t, WALK[1] + 60, END - 120)), z0 = c * .5 / p0.h * 1, zw = Math.min(z0, c * .74 / p0.w);
            if (fl > .01) {
                g.save();
                g.translate(cx, cy);
                g.globalAlpha = fl;
                if (ground)
                    g.drawImage(ground, -A / 2, -A / 2, A, A);
                if (h > 1 && floors[0]) {
                    g.globalAlpha = fl * .4;
                    g.drawImage(floors[0], -A / 2 - wall + h * .55, -A / 2 - wall + h * .7, A + wall * 2, A + wall * 2);
                    g.globalAlpha = fl;
                }
                g.restore();
            }
            const show = (a) => { const q = in_ * (1 - out_), z = mix(1, zw, q), hop = wq > 0 && wq < 1 ? Math.abs(Math.sin(wq * (way.length - 1) * Math.PI)) * 2.4 * k : 0, tx = cx + X, ty = cy + Y - hop; tw.draw(g, { x: (tx - p0.x) * q, y: (ty - p0.y) * q - Math.sin(in_ * Math.PI) * 24 * k - Math.sin(out_ * Math.PI) * 46 * k, sx: z, sy: z, r: 10 * Math.sin(in_ * Math.PI) }, a); return [tx, ty]; };
            if (tw.away && in_ > .85 && out_ < .1)
                F.light(g, cx + X, cy + Y, c * 1.5, .55 * fl, '255, 224, 160');
            if (tw.away && in_ >= 1 && out_ < .06)
                show(1);
            if (h > .5)
                for (let i = 0; i < N; i++) {
                    const u = i / (N - 1), s = 1 + (h * u) / 340, W = (A + wall * 2) * s;
                    g.globalAlpha = fl;
                    if (floors[i])
                        g.drawImage(floors[i], cx - W / 2, cy - W / 2 - h * u * .32, W, W);
                    g.globalAlpha = 1;
                }
            if (tw.away && (in_ < 1 || out_ >= .06))
                show(1);
            if (h > 2 && t < RISE[1] + 100 && often(3)) {
                const i = Math.floor(rnd(0, nx)), j = Math.floor(rnd(0, ny));
                F.puff('dust', cx - A / 2 + i * c, cy - A / 2 + j * c, rnd(-30, 30), rnd(-40, 0), 3 * k, rnd(8, 15) * k, .5, { a: .6 });
            }
            one('up', t >= RISE[1], () => { shove(S, { x: cx, y: cy }, { push: 9, far: A, list: rest(w, p0) }); });
            one('home', t >= END - 120, () => { tw.put(.8); dust(w, p0.x, p0.t + p0.h, p0.w * .5, 12); });
            drain(w, o, cx, cy, A * .45, A * .45, '#cfc6ee', 3);
        } };
});
