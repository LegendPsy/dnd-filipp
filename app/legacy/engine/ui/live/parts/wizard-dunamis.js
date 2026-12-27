// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/wizard-dunamis.js
import { part, mix, inn, out, both, rnd, clamp, press, shove } from '../kit.js';
import { foe, round } from '../holds/first.js';
import { often, timed, times } from './circle1-draw.js';
import { d20 } from './fighter-draw.js';
import { dust, hump, near, on, rest, roomy } from './spells3a-kit.js';
import { go, slow, tone } from './wizard-pace.js';
import { lift, thump } from './fighter-kit.js';
import { away, once, ring } from './wizard-schools.js';
import { at, frame, hash, HOUR, ink, line, span, TAU } from './wizard-draw.js';
const BONE = ['#fffaf0', '#dccfb4', '#b7a583', '#2a1d14'], MOON = ['#ffffff', '#cdd8ee', '#95a3c4', '#1d2746'];
const pebble = (g, x, y, r, a, seed, c = '#b3aa9c') => at(g, x, y, a, 1, 1, () => { g.beginPath(); for (let i = 0; i < 7; i++) {
    const z = i / 7 * TAU, q = r * (.78 + .36 * hash(seed + i));
    g.lineTo(Math.cos(z) * q, Math.sin(z) * q);
} g.closePath(); ink(g, c, 1.6); });
export const otherRoll = timed(slow('otherRoll', (w) => {
    const { S, F, hi: g, me, k, view: v } = w, p = roomy(w, 24 * k, 125), r = 20 * k, ONE = span([60, 400]), SEE = 560, BACK = span([600, 900]), TWO = span([980, 1330]), END = 1640, wave = once(), stop = [once(), once()], dir = p.x < v.x ? 1 : -1, fit = (x, y) => ([clamp(x, v.l + r + 6, v.l + v.w - r - 6), clamp(y, v.t + r + 6, v.t + v.h - r - 6)]);
    const low = p.y < v.y ? 1 : -1, A = fit(p.x + dir * 118 * k, p.y + low * 62 * k), B = fit(p.x - dir * 18 * k, p.y + low * 112 * k);
    const roll = (E, q) => { const u = out(q, 1.6), h = Math.abs(Math.sin(u * Math.PI * 2.5)) * (1 - u) * 44 * k; return { x: mix(p.x, E[0], u), y: mix(p.y, E[1], u) - h, a: (1 - u) * -9 * dir }; };
    const tossed = (q) => ({ y: -11 * k * Math.sin(clamp(q * 3) * Math.PI), r: dir * 9 * Math.sin(clamp(q * 3) * Math.PI) });
    const qOf = (t) => (t < BACK[0] ? part(t, ...ONE) : t < TWO[0] ? 1 - both(part(t, ...BACK)) : part(t, ...TWO));
    return { ms: END, begin() { press(S, me.el, .2); if (p.el !== me.el)
            go(w, p, 0, END, (t) => tossed(qOf(t)), 90); go(w, me, SEE - 40, BACK[1] + 60, (t) => ({ r: -8 * both(part(t, SEE - 40, SEE + 40)) * (1 - both(part(t, BACK[1] - 60, BACK[1] + 60))) }), 24); }, step(t) {
            const rev = t > BACK[0] && t < BACK[1], E = t < TWO[0] ? A : B, q = qOf(t), d = roll(E, q), fade = 1 - part(t, END - 170, END - 20), grow = Math.min(1, (t < TWO[0] ? part(q, 0, .1) : part(q, 0, .1)));
            const n = 11, seen1 = t < BACK[0] ? part(t, ...ONE) : q;
            if (t < BACK[1])
                for (let i = 1; i < n; i++) {
                    const u = i / n;
                    if (u > seen1)
                        continue;
                    const o = roll(A, u), al = (t > SEE - 60 ? 1 : .55) * (.28 + .5 * u);
                    g.globalAlpha = al;
                    d20(g, r * .94, o.a, t > SEE ? '·' : '', MOON);
                    g.globalAlpha = 1;
                }
            for (let i = 1; i < n && t < BACK[1]; i++) {
                const u = i / n;
                if (u > seen1)
                    continue;
                const o = roll(A, u);
                at(g, o.x, o.y, 0, 1, 1, () => { g.globalAlpha = .75 * (.4 + .6 * u); g.beginPath(); for (let j = 0; j < 6; j++) {
                    const z = j / 6 * TAU - Math.PI / 2 + o.a;
                    g.lineTo(Math.cos(z) * r * .94, Math.sin(z) * r * .94);
                } g.closePath(); g.strokeStyle = rev || t > SEE ? HOUR[0] : HOUR[1]; g.lineWidth = 1.8; g.stroke(); g.globalAlpha = 1; });
            }
            if (grow > 0 && !(t > BACK[1] && t < TWO[0]) && t > ONE[0]) {
                g.globalAlpha = fade;
                at(g, d.x, d.y, 0, grow, grow, () => d20(g, r * (t > TWO[1] ? 1 + .16 * hump(t, TWO[1], TWO[1] + 160) : 1), d.a, q > .55 ? (t < TWO[0] ? '18' : '3') : '', rev ? MOON : BONE));
                g.globalAlpha = 1;
            }
            if (t > SEE - 30 && t < BACK[1]) {
                const q1 = out(part(t, SEE - 30, BACK[1] - 60), 1.6), R = q1 * Math.max(v.w, v.h), al = 1 - part(t, BACK[1] - 160, BACK[1]);
                w.gaps(g, () => { for (const [lw, c] of ([[7, `rgba(29, 39, 70, ${.5 * al})`], [2.6, `rgba(230, 238, 255, ${al})`]]))
                    for (const m of [0, 16, 32]) {
                        if (R - m * k < 4)
                            continue;
                        g.beginPath();
                        g.arc(me.x, me.y, R - m * k, 0, TAU);
                        g.strokeStyle = c;
                        g.lineWidth = lw * (1 - m / 48);
                        g.stroke();
                    } });
                frame(g, 0, 0, 0);
            }
            if (t > SEE - 40 && t < BACK[1] + 60)
                on(g, me, { r: -8 * both(part(t, SEE - 40, SEE + 40)) * (1 - both(part(t, BACK[1] - 60, BACK[1] + 60))) }, () => frame(g, me.w, me.h, 1 - part(t, BACK[1] - 40, BACK[1] + 60), 1 - part(t, BACK[0], BACK[1])));
            wave(t >= SEE, () => shove(S, me, { push: 5, far: 260, list: rest(w, p) }));
            [ONE[1], TWO[1]].forEach((T, i) => stop[i](t >= T, () => { const e = i ? B : A; shove(S, { x: e[0], y: e[1] }, { push: i ? 9 : 6, far: 110, list: rest(w, p, me) }); if (i)
                for (let j = 26; j--;) {
                    const z = rnd(0, TAU), s = rnd(60, 300);
                    F.spark(e[0], e[1], Math.cos(z) * s, Math.sin(z) * s, 'snd', { life: rnd(.2, .5), fall: 0 });
                } dust(w, e[0], e[1] + r * .7, r, 6); }));
        } };
}));
export const stasis = timed(slow('stasis', (w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 165), b = lift(w, p), m = lift(w, me), D = Math.hypot(me.x - p.x, me.y - p.y) || 1, X = (me.x - p.x) / D, Y = (me.y - p.y) / D, dir = Math.sign(X) || 1, JUMP = span([70, 400]), CUT = .62, STEP = span([560, 760]), KNOCK = 1140, LAND = 1290, HOME = span([1420, 1700]), n = 7, side = Math.abs(Y) > .5 ? ([(me.x < w.view.x ? 1 : -1) * me.w * .34, 0]) : ([0, (me.y < w.view.y ? 1 : -1) * (me.h * .9)]), lock = once(), crack = once(), land = once(), home = once(), bits = Array.from({ length: 11 }, (_, i) => ({ u: hash(i) * .55, e: (hash(i + 20) - .5) * 1.1, r: (2 + 3.4 * hash(i + 40)) * k, i }));
    const leap = (u) => ({ x: X * D * u, y: Y * D * u - Math.sin(u * Math.PI) * 34 * k, r: dir * (-6 + 26 * u) * Math.min(1, u * 5), sx: 1, sy: 1 });
    const uOf = (t) => (t < KNOCK ? CUT * inn(part(t, ...JUMP), 1.5) : t < LAND ? mix(CUT, 1, inn(part(t, KNOCK + 20, LAND), 1.6)) : 1 - both(part(t, ...HOME)));
    const aside = (t) => { const q = both(part(t, ...STEP)) * (1 - both(part(t, HOME[0] + 120, HOME[1] + 40))); return { x: side[0] * q, y: side[1] * q - 9 * k * hump(t, ...STEP) + 3 * hump(t, 860, 1000), r: 5 * hump(t, 820, 1040) * dir }; };
    return { ms: HOME[1] + 90, begin() { if (p.el === me.el)
            return; b.up(); m.up(); }, step(t) {
            if (b.off && t < HOME[0])
                return;
            const u = uOf(t), q = leap(u), held = t > JUMP[1] && t < KNOCK, al = t < KNOCK ? 1 : 1 - part(t, KNOCK, KNOCK + 120);
            if (!m.off)
                m.draw(aside(t));
            if (al > 0 && t < LAND && !b.off)
                for (let i = 0; i < n; i++) {
                    const z = CUT * i / n;
                    if (z > u)
                        break;
                    const o = leap(mix(z, 1, 0));
                    b.draw(o, (.14 + .34 * i / n) * al);
                    on(g, p, o, () => frame(g, p.w, p.h, (.3 + .5 * i / n) * al));
                }
            if (!b.off) {
                b.draw(q);
                if (held || (t >= KNOCK && t < KNOCK + 30)) {
                    const f = part(t, JUMP[1], JUMP[1] + 130);
                    on(g, p, q, () => { g.beginPath(); g.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 9); g.fillStyle = `rgba(201, 214, 238, ${.34 * f})`; g.fill(); frame(g, p.w + 6, p.h + 6, 1, f); });
                }
            }
            for (const o of bits) {
                const z = part(t, JUMP[0] + 60 + o.u * 200, JUMP[1]);
                if (z <= 0)
                    continue;
                const c = leap(o.u), fall = Math.max(0, (t - KNOCK) / 1000), h = z * (20 + 26 * hash(o.i + 9)) * k;
                if (fall > .5)
                    continue;
                g.globalAlpha = 1 - part(fall, .3, .5);
                pebble(g, p.x + c.x + o.e * p.w, p.y + c.y + p.h * .55 - h + 620 * fall * fall, o.r, o.i + z * 2 + fall * 9, o.i);
                g.globalAlpha = 1;
            }
            if (t > KNOCK - 260 && t < KNOCK + 380) {
                const a = .8, f = away(p.x + q.x, p.y + q.y, a, 20), z = part(t, KNOCK - 260, KNOCK), s = Math.max(0, (t - KNOCK) / 1000), c = leap(CUT), hx = p.x + c.x - Math.cos(a) * p.w * .2, hy = p.y + c.y - p.h * .5;
                pebble(g, hx - Math.cos(a) * f * (1 - z) - 150 * s, hy - Math.sin(a) * f * (1 - z) - 220 * s + 900 * s * s, 7 * k, t / 60, 3, '#c9a27a');
            }
            lock(t >= JUMP[1], () => { shove(S, { x: p.x + q.x, y: p.y + q.y }, { push: 4, far: 120, list: rest(w, p, me) }); });
            crack(t >= KNOCK, () => { const c = leap(CUT); for (let i = 40; i--;) {
                const [x, y, nx, ny] = round({ ...p, x: p.x + c.x, y: p.y + c.y }, rnd(0, 1), 3);
                F.shard(x, y, nx * rnd(60, 300), ny * rnd(60, 300), rnd(2, 6) * k, [HOUR[0], HOUR[1], HOUR[2]]);
            } });
            land(t >= LAND, () => { shove(S, me, { push: 13, far: 130, list: rest(w, p, me) }); dust(w, me.x, me.t + me.h, me.w * .5, 16); });
            home(t >= HOME[1], () => { b.down(.4); });
            if (t >= HOME[1] + 40)
                m.down(.3);
        } };
}));
export const abeyance = timed(slow('abeyance', (w) => {
    const { S, F, hi: g, me, k, view: v } = w, R = Math.min(84 * k, v.w * .4), GROW = 330, SQ = span([420, 860]), DROP = span([900, 1010]), ROLL = span([1010, 1420]), SINK = span([1470, 1620]), END = 1700, r = 8.5 * k, cy = clamp(me.y - 8 * k, v.t + R * .75, v.t + v.h - R * .75), pop = once(), tick = [once(), once(), once()], gulp = once(), HUE = ['255, 140, 50', '110, 200, 255', '200, 120, 255', '150, 240, 120', '255, 220, 110'];
    const roll = (t) => { const u = part(t, ...ROLL), x = me.w * .34 * Math.sin(u * Math.PI * 2) * (1 - u * .5), h = u < .5 ? Math.abs(Math.cos(u * Math.PI * 5)) * (1 - u * 2) * 26 * k : 0; return { x, y: -h, lean: x / me.w * 22 }; };
    return { ms: END + 60, begin() { press(S, me.el, .7); go(w, me, SQ[0], END, (t) => { if (t < DROP[1])
            return { y: 0, sx: 1 - .05 * part(t, ...SQ), sy: 1 - .12 * part(t, ...SQ) }; if (t < ROLL[1]) {
            const q = roll(t);
            return { y: 5 * ring(t, DROP[1], 70, 24), r: q.lean };
        } return { y: 4 * ring(t, SINK[1], 60, 22) }; }, 80); }, step(t) {
            const q = both(part(t, ...SQ)), big = out(part(t, 0, GROW), 1.8), now = R * big * mix(1, r / R * .9, q);
            if (t < DROP[0]) {
                g.save();
                g.lineCap = 'round';
                for (let i = 0; i < 30; i++) {
                    const z = hash(i) * TAU + t / 150 * (i % 2 ? 1 : -.7), L = now * (.62 + .5 * hash(i + 9) + .16 * Math.sin(t / 45 + i * 2)), gray = Math.round(150 + 60 * hash(i)), [a, c, d] = HUE[i % 5].split(',').map(Number), col = `${Math.round(mix(a, gray, q))}, ${Math.round(mix(c, gray, q))}, ${Math.round(mix(d, gray, q))}`, pts = (Array.from({ length: 6 }, (_, j) => { const u = j / 5, b = z + u * 1.5 + Math.sin(t / 60 + i + u * 4) * .22; return [me.x + Math.cos(b) * L * u, cy + Math.sin(b) * L * u * .78]; }));
                    line(g, pts, [[(9 - 5 * q) * k * (.6 + .6 * hash(i + 3)), `rgba(${col}, .55)`], [(3.2 - 1.4 * q) * k, i % 3 ? `rgba(${col}, 1)` : '#ffffff']]);
                }
                g.restore();
                if (q < .7)
                    for (let i = times(1.6); i--;) {
                        const z = rnd(0, TAU);
                        F.spark(me.x + Math.cos(z) * now * .7, cy + Math.sin(z) * now * .55, Math.cos(z) * rnd(40, 200), Math.sin(z) * rnd(40, 200), ['fire', 'mana', 'psy', 'leaf'][Math.floor(rnd(0, 4))], { life: rnd(.2, .4), fall: 0 });
                    }
            }
            if (t > GROW && t < DROP[0] + 60) {
                const c = out(part(t, GROW, SQ[0]), 2), jerk = (Math.floor(q * 4) + inn(q * 4 % 1, 3)) / 4, s = mix(R * 1.25 + (1 - c) * 90 * k, r * 1.25, jerk), al = c * (1 - part(t, DROP[0], DROP[0] + 60));
                at(g, me.x, cy, jerk * Math.PI / 2, 1, 1, () => { for (let i = 0; i < 4; i++) {
                    g.save();
                    g.rotate(i * Math.PI / 2);
                    g.beginPath();
                    g.moveTo(-s - 7 * k, -s);
                    g.lineTo(s - 1, -s);
                    g.lineTo(s - 1, -s - 7 * k);
                    g.lineTo(-s - 7 * k, -s - 7 * k);
                    g.closePath();
                    g.globalAlpha = al;
                    ink(g, i % 2 ? '#dfe7f6' : '#aebbd6', 2, HOUR[3]);
                    g.fillStyle = `rgba(201, 214, 238, .1)`;
                    g.fillRect(-s, -s, s, s);
                    g.restore();
                } g.globalAlpha = 1; });
            }
            pop(t >= DROP[0], () => { for (let i = 30; i--;) {
                const z = rnd(0, TAU), s = rnd(60, 280);
                F.spark(me.x, cy, Math.cos(z) * s, Math.sin(z) * s, 'snd', { life: rnd(.2, .4), fall: 0 });
            } shove(S, { x: me.x, y: cy }, { push: 8, far: 160, list: rest(w) }); });
            if (t >= DROP[0] - 60 && t < SINK[1]) {
                const e = roll(t), z = inn(part(t, ...DROP), 2), s = inn(part(t, ...SINK), 2), a = e.lean * Math.PI / 180, x = t < DROP[1] ? me.x : me.x + e.x, y = t < DROP[1] ? mix(cy, me.y - r * .4, z) : me.y - r * .4 + e.y + e.x * Math.sin(a);
                at(g, x, y, 0, 1 - s, 1 - s, () => { g.beginPath(); g.arc(0, 0, r, 0, TAU); const l = g.createRadialGradient(-r * .35, -r * .4, 0, 0, 0, r); l.addColorStop(0, '#ffffff'); l.addColorStop(.45, '#b9bfc9'); l.addColorStop(1, '#5b626f'); ink(g, l, 2); g.save(); g.clip(); at(g, 0, 0, e.x / r, 1, 1, () => { for (let i = 0; i < 3; i++) {
                    g.beginPath();
                    g.arc(0, 0, r * .55, i * 2.1, i * 2.1 + 1.1);
                    g.strokeStyle = `rgba(${HUE[i]}, .85)`;
                    g.lineWidth = r * .26;
                    g.stroke();
                } }); g.restore(); });
            }
            [0, .2, .4].forEach((u, i) => tick[i](t >= ROLL[0] + u * (ROLL[1] - ROLL[0]), () => { if (!i)
                thump(w, me, 9); for (let j = 9 - i * 3; j--;)
                F.spark(me.x + roll(t).x, me.y, rnd(-130, 130), rnd(-150, -20), 'steel', { life: .25 }); }));
            gulp(t >= SINK[1], () => { for (let i = 18; i--;) {
                const [x, y, nx, ny] = round(me, rnd(0, 1), 1);
                F.spark(x, y, nx * rnd(40, 170), ny * rnd(40, 170), 'snd', { fall: 0 });
            } });
        } };
}));
export const convergent = timed(slow('convergent', (w) => {
    const { S, F, hi: g, me, k, view: v } = w, r = 15 * k, high = me.t - v.t > r * 2.6, floor = high ? me.t : me.y + r * .6, dir = me.x < v.x ? 1 : -1, SPLIT = span([120, 620]), PICK = span([700, 960]), SWAY = 1420, SAG = span([1000, 1500]), END = 1960, lip = me.x + dir * (me.w / 2 - r * .12), start = me.x - dir * (me.w / 2 - r);
    const FATE = [.34, .56, .76, 1, 1.24, 1.5, 1.86], TRUE = 3, chosen = once(), sag = once(), n1 = ['4', '7', '9', '12', '15', '18', '20'];
    const run = (f, q) => { const u = out(q, 1.7), x = start + (lip - start) * f * u, over = Math.max(0, (x - lip) * dir - r * .4), y = floor - r + (over > 0 ? Math.min(210 * k, over * over * .035 / k + over * .35) : 0); return { x, y, a: (x - start) / r }; };
    return { ms: END, begin() { go(w, me, 0, END, (t) => { const s = both(part(t, ...SAG)) * (1 - both(part(t, END - 260, END))), h = hump(t, SAG[1] - 60, END - 200); return { x: Math.sin(t / 26) * .9 * s, y: 7 * k * s + 2 * h, r: dir * 2.2 * s, sx: 1 + .035 * s, sy: 1 - .13 * s - .04 * h }; }, 80); tone(w, me, SAG[0], END, 'grayscale(.75) brightness(.72)', .3, .74); }, step(t) {
            const q = part(t, ...SPLIT), pk = both(part(t, ...PICK)), one = run(1, q), tee = t < PICK[1] ? 0 : Math.sin((t - PICK[1]) / 62) * Math.exp(-(t - PICK[1]) / 230), gone = part(t, END - 260, END - 60);
            if (q > 0)
                FATE.forEach((f, i) => {
                    if (i === TRUE)
                        return;
                    const o = run(f, q), al = clamp(q * 4) * (1 - part(pk, .55, 1)) * .72;
                    if (al <= 0)
                        return;
                    const x = mix(o.x, one.x, pk), y = mix(o.y, one.y, pk);
                    const pts = (Array.from({ length: 14 }, (_, j) => { const e = run(f, q * j / 13); return [mix(e.x, run(1, q * j / 13).x, pk), mix(e.y, run(1, q * j / 13).y, pk)]; }));
                    g.globalAlpha = al * .8;
                    line(g, pts, [[3.6, 'rgba(29, 39, 70, .6)'], [1.5, '#dfe8fb']]);
                    g.globalAlpha = al;
                    at(g, x, y, 0, 1, 1, () => d20(g, r, mix(o.a, one.a, pk), n1[i], MOON));
                    g.globalAlpha = 1;
                });
            const sg = 7 * k * both(part(t, ...SAG)) * (1 - both(part(t, END - 260, END)));
            g.globalAlpha = Math.min(1, clamp(q * 6)) * (1 - gone);
            at(g, one.x + dir * tee * 5 * k, one.y + sg * .9 + Math.abs(tee) * 1.6, 0, 1 + .18 * hump(t, PICK[1] - 40, PICK[1] + 140), 1 + .18 * hump(t, PICK[1] - 40, PICK[1] + 140), () => d20(g, r, one.a + dir * tee * .5, '12', t > PICK[0] ? BONE : MOON));
            g.globalAlpha = 1;
            const mark = part(t, 60, 200) * (1 - part(t, SWAY + 200, SWAY + 360));
            if (mark > 0) {
                const h = r * 2.7 * mark;
                for (const [lw, c] of ([[5, HOUR[3]], [2.4, t > PICK[1] ? '#ffe9a8' : HOUR[0]]])) {
                    g.beginPath();
                    g.moveTo(lip + dir * r * .62, floor + 3);
                    g.lineTo(lip + dir * r * .62, floor - h);
                    g.strokeStyle = c;
                    g.lineWidth = lw;
                    g.lineCap = 'round';
                    g.stroke();
                }
            }
            chosen(t >= PICK[1], () => { shove(S, { x: one.x, y: one.y }, { push: 7, far: 130, list: rest(w) }); for (let i = 34; i--;) {
                const z = rnd(0, TAU), s = rnd(60, 320);
                F.spark(one.x, one.y, Math.cos(z) * s, Math.sin(z) * s, i % 3 ? 'snd' : 'gold', { life: rnd(.2, .5), fall: 0 });
            } });
            if (t > SAG[0] && t < SAG[1] && often(.8)) {
                const [x, y, nx, ny] = round(me, rnd(0, 1), 1);
                F.puff('fog', x, y, nx * 34, ny * 24 - 30, 4 * k, rnd(10, 18) * k, rnd(.45, .7), { a: .5 });
            }
            sag(t >= SAG[1], () => { dust(w, me.x, me.t + me.h, me.w * .5, 10); shove(S, me, { push: 4, far: 80, list: rest(w) }); });
        } };
}));
const light = (w) => { var _a, _b; return String(((_a = w.opts) === null || _a === void 0 ? void 0 : _a.way) || ((_b = w.opts) === null || _b === void 0 ? void 0 : _b.pick) || 'heavy') === 'light'; };
export const density = timed(slow((w) => (light(w) ? 'lighter' : 'heavier'), (w) => (light(w) ? lighter(w) : heavier(w))));
const lighter = (w) => {
    var _a;
    const { S, F, hi: g, me, k, view: v } = w, p = ((_a = w.opts) === null || _a === void 0 ? void 0 : _a.self) ? me : roomy(w, 66 * k, 120), b = lift(w, p), T0 = 120, TOP = 640, POKE = 860, MS = 1420, H = Math.min(58 * k, Math.max(26 * k, p.t - v.t - 6 * k)), dir = p.x < v.x ? 1 : -1, poke = once(), soft = once(), crumb = Array.from({ length: 24 }, (_, i) => ({ x: (hash(i) - .5) * 1.25, y: .55 + hash(i + 7) * .7, z: .5 + hash(i + 13), i })), DOWN = 470;
    const pose = (t, o) => { const up = both(part(t, T0, TOP)), dn = both(part(o, 0, DOWN)), drift = 34 * k * dir * out(part(t, POKE, MS), 1.6) * (1 - dn), h = H * up * (1 - dn), sw = Math.sin(o / 75) * 12 * k * Math.sin(dn * Math.PI); return { x: drift + sw + Math.sin(t / 210) * 5 * up * (1 - dn), y: -h + Math.sin(t / 170) * 3.4 * k * up * (1 - dn), r: Math.sin(t / 260) * 7 * up * (1 - dn) + dir * 10 * hump(t, POKE, POKE + 420) + sw * .7, sx: 1 + .035 * up * (1 - dn), sy: 1 + .035 * up * (1 - dn) }; };
    return { ms: MS, begin() { press(S, me.el, .4); b.up(); near(w, p, 4).forEach((q, i) => go(w, q, T0 + 60 * i, MS + 260, (t) => { const z = both(part(t, T0 + 60 * i, TOP)) * (1 - both(part(t, MS, MS + 260))); return { y: -7 * k * z + Math.sin(t / 190 + i) * 1.8 * z, r: Math.sin(t / 240 + i * 2) * 1.7 * z }; }, 50)); }, step(t, o) {
            const q = pose(t, o), z = both(part(t, T0, TOP));
            if (!b.off && z > 0) {
                g.beginPath();
                g.roundRect(p.l, p.t, p.w, p.h, 9);
                g.strokeStyle = `rgba(190, 232, 255, ${.55 * z * (1 - part(o, DOWN - 160, DOWN))})`;
                g.setLineDash([7, 6]);
                g.lineWidth = 1.6;
                g.stroke();
                g.setLineDash([]);
            }
            for (const c of crumb) {
                const u = part(t, T0 + c.i * 14, TOP + 260 + c.i * 10);
                if (u <= 0)
                    continue;
                const x = p.x + c.x * p.w * .62 + Math.sin(t / 160 + c.i) * 4, y = p.y + p.h * c.y - (46 + 40 * c.z) * k * both(u) + Math.sin(t / 130 + c.i * 2) * 2.4, [X, Y, d] = w.pull(x, y, o);
                if (d >= 1)
                    continue;
                pebble(g, X, Y, (1.6 + 2.8 * c.z) * k * (1 - d * .6), t / 300 * (c.i % 2 ? 1 : -1) + c.i, c.i, c.i % 3 ? '#cfe6f2' : '#8fa9bb');
            }
            if (!b.off)
                b.draw(q);
            if (t > T0 && t < TOP && often(.8))
                F.dot('s', p.x + rnd(-.5, .5) * p.w, p.t + p.h, rnd(-8, 8), rnd(-150, -70), { ramp: [[.5, '#ffffff'], [1, '#9fd4f0']], r: rnd(.8, 1.7), life: rnd(.3, .6), len: .05, fall: -60, drag: .4 });
            if (t > POKE - 250 && t < POKE + 460) {
                const f = part(t, POKE - 250, POKE), s = Math.max(0, (t - POKE) / 1000), e = pose(POKE, -1), hx = p.x + e.x - dir * p.w * .52, hy = p.y + e.y, far = dir > 0 ? hx - v.l + 30 : v.l + v.w - hx + 30;
                g.globalAlpha = 1 - part(s, .3, .46);
                pebble(g, hx - dir * far * (1 - f) - dir * 60 * s, hy - 30 * k * (1 - f) + 40 * s, 4.6 * k, t / 70, 5, '#c9a27a');
                g.globalAlpha = 1;
            }
            poke(t >= POKE, () => { for (let i = 8; i--;)
                F.spark(p.x + pose(t, o).x - dir * p.w * .5, p.y + pose(t, o).y, -dir * rnd(10, 90), rnd(-60, 60), 'snd', { fall: 0 }); });
            soft(o >= DOWN, () => { b.down(.12); for (let i = 8; i--;)
                F.puff('dust', p.x + (i % 2 ? 1 : -1) * p.w * .5, p.t + p.h, (i % 2 ? 1 : -1) * rnd(20, 70), rnd(-14, 0), 3 * k, rnd(8, 13) * k, .4, { a: .4 }); });
        } };
};
const heavier = (w) => {
    var _a;
    const { S, F, hi: g, me, k } = w, p = ((_a = w.opts) === null || _a === void 0 ? void 0 : _a.self) ? me : foe(w, 120), HITS = [300, 640, 980], MS = 1300, OFF = 330, dep = (t) => HITS.reduce((d, T, i) => d + [.4, .3, .3][i] * out(part(t, T, T + 90), 2), 0), end = MS + OFF, l = near(w, p, 9).map((q) => ({ q, X: p.x - q.x, Y: p.y - q.y, D: Math.hypot(p.x - q.x, p.y - q.y) || 1 })), bang = HITS.map(() => once());
    const back = (t) => (t < MS ? 1 : 1 - spring1(part(t, MS, end))), spring1 = (q) => (q >= 1 ? 1 : 1 - Math.exp(-5 * q) * Math.cos(q * 8)), rocks = Array.from({ length: 16 }, (_, i) => ({ a: i / 16 * TAU + hash(i) * .3, R: (60 + 70 * hash(i + 5)) * k, T: 330 + hash(i + 11) * 560, i }));
    return { ms: MS, begin() {
            press(S, me.el, .4);
            go(w, p, 0, end, (t) => { const d = dep(t) * back(t), j = HITS.reduce((s, T) => s + ring(t, T, 60, 18), 0), lift1 = HITS.reduce((s, T) => s + hump(t, T - 150, T), 0); return { y: 6 * k * d + 4 * j - 3.4 * k * lift1, sx: 1 - .1 * d + .02 * lift1, sy: 1 - .16 * d - .05 * Math.max(0, j) + .03 * lift1 }; }, 90);
            for (const { q, X, Y, D } of l) {
                const f = clamp(1.25 - D / (270 * k)), gap = Math.max(0, D - Math.abs(X / D) * (p.w + q.w) * .5 - Math.abs(Y / D) * (p.h + q.h) * .5), s = Math.min(gap + 5, 24 * k * f + 4);
                if (f > 0)
                    go(w, q, 0, end, (t) => { const d = dep(t) * back(t), j = HITS.reduce((a, T) => a + ring(t, T + D * .25, 60, 20), 0); return { x: X / D * s * d, y: Y / D * s * d - 5 * f * j, r: (X / D) * (Y >= 0 ? 1 : -1) * 7 * f * d, sx: 1 - .03 * d * f, sy: 1 - .03 * d * f }; }, 70);
            }
        }, step(t, o) {
            const d = dep(t) * back(t), al = o > 0 ? 1 - part(o, 0, 240) : 1;
            if (d > 0 && al > 0)
                w.gaps(g, () => { for (let i = 0; i < 4; i++) {
                    const e = d * 4 - i;
                    if (e <= 0)
                        continue;
                    const R = (9 + i * 15) * k;
                    g.beginPath();
                    for (let j = 0; j <= 60; j++) {
                        const [x, y] = round(p, j / 60, R);
                        g.lineTo(x, y);
                    }
                    g.closePath();
                    for (const [lw, c] of ([[6, `rgba(12, 9, 16, ${.55 * al * Math.min(1, e)})`], [2, `rgba(236, 224, 200, ${(.85 - i * .17) * al * Math.min(1, e)})`]])) {
                        g.strokeStyle = c;
                        g.lineWidth = lw;
                        g.stroke();
                    }
                } });
            for (const e of rocks) {
                const u = inn(part(t, e.T, e.T + 300), 1.8);
                if (t < e.T - 120 || o > 200)
                    continue;
                const [ex, ey] = round(p, ((e.a + Math.PI / 2) / TAU) % 1, 3), x = mix(p.x + Math.cos(e.a) * (p.w * .5 + e.R), ex, u), y = mix(p.y + Math.sin(e.a) * (p.h * .5 + e.R), ey, u) + 6 * k * d * u;
                g.globalAlpha = part(t, e.T - 120, e.T) * (1 - part(o, 0, 200));
                pebble(g, x, y, (2.6 + 2.6 * hash(e.i + 2)) * k, u * 9 + e.i, e.i);
                g.globalAlpha = 1;
            }
            HITS.forEach((T, i) => bang[i](t >= T, () => { shove(S, p, { push: 3 + i, far: 330, list: rest(w, ...l.map((x) => x.q), p) }); dust(w, p.x, p.t + p.h + 4 * k, p.w * .5, 9 + i * 5); for (let j = 8 + i * 4; j--;)
                F.shard(p.x + rnd(-.5, .5) * p.w, p.t + p.h, rnd(-150, 150), rnd(-150, -10), rnd(2, 4.6) * k, ['#a59a88', '#4d463d', '']); }));
            if (o > 0 && o < 380)
                for (let i = 0; i < 9; i++) {
                    const [x0, y0] = round(p, i / 9, 6), [x, y, u] = w.pull(x0, y0, o);
                    if (u < 1) {
                        g.beginPath();
                        g.arc(x, y, 3.4 * k * (1 - u * .6), 0, TAU);
                        ink(g, '#ece0c8', 1.4);
                    }
                }
        } };
};
export const horizon = timed(slow('horizon', (w) => {
    const { S, F, hi: g, me, k, view: v } = w, DARK1 = span([80, 380]), MS = 1720, OFF = 420, end = MS + OFF, l = near(w, me, 14).map((q, i) => ({ q, i, X: me.x - q.x, Y: me.y - q.y, D: Math.hypot(me.x - q.x, me.y - q.y) || 1 })), gulp = once(), out1 = once(), HOT = ['255, 246, 220', '255, 196, 110', '255, 128, 60', '196, 60, 50'];
    const grip = (t) => (t < MS ? both(part(t, 220, 900)) : Math.exp(-(t - MS) / 95) * Math.cos((t - MS) / 48)), strand = Array.from({ length: 13 }, (_, i) => ({ d: (3 + i * 2.5) * k, v: 1.5 / (1 + i * .22), a: hash(i) * 1, L: .34 + .3 * hash(i + 4), c: Math.min(3, Math.floor(i / 3.4)), w: (3.6 - i * .16) * k }));
    const comet = Array.from({ length: 7 }, (_, i) => ({ a: i / 7 * TAU + hash(i) * .7, T: 260 + i * 130 }));
    return { ms: MS, begin() {
            go(w, me, 0, end, (t) => ({ sx: 1 - .03 * hump(t, 0, 400) + .04 * ring(t, MS + 120, 80, 30), sy: 1 - .07 * hump(t, 0, 400) + .08 * ring(t, MS + 120, 80, 30) }), 40);
            for (const { q, i, X, Y, D } of l) {
                const C = X / D, N = Y / D, f = clamp(1.3 - D / (330 * k)), gap = Math.max(0, D - Math.abs(C) * (me.w + q.w) * .5 - Math.abs(N) * (me.h + q.h) * .5), s = Math.min(gap * .75 + 4, 40 * k * f + 5);
                if (f <= 0)
                    continue;
                go(w, q, 120, end, (t) => { const u = grip(t), fight = t < MS ? Math.max(0, Math.sin((t - 500) / 120 + i * 1.7)) * 7 * k * part(t, 480, 700) : 0, st = f * u; return { x: C * (s * u - fight) - N * 7 * k * st, y: N * (s * u - fight) + C * 5 * k * st, r: (C * N > 0 ? 1 : -1) * 6 * st + Math.sin(t / 24 + i) * .7 * st, sx: 1 + .14 * st * Math.abs(C) - .1 * st * Math.abs(N), sy: 1 + .26 * st * Math.abs(N) - .12 * st * Math.abs(C) }; }, 100);
                tone(w, q, 200, MS + 200, `sepia(${(.75 * f).toFixed(2)}) hue-rotate(-18deg) brightness(${(1 - .34 * f).toFixed(2)})`, .3, .86);
            }
        }, step(t, o) {
            const q = both(part(t, ...DARK1)), sh = o > 0 ? both(part(o, 60, 300)) : 0, al = q * (1 - part(o, 260, 340));
            if (q > 0 && sh < 1) {
                g.save();
                g.beginPath();
                g.roundRect(me.l - 1, me.t - 1, me.w + 2, me.h + 2, 10);
                g.clip();
                g.globalAlpha = 1 - sh;
                g.beginPath();
                g.ellipse(me.x, me.y, me.w * .74 * q, me.h * .9 * q, 0, 0, TAU);
                g.fillStyle = '#050308';
                g.fill();
                g.restore();
            }
            if (al > 0) {
                g.save();
                g.globalAlpha = al;
                g.lineCap = 'round';
                for (const e of strand) {
                    const z0 = e.a + t / 1000 * e.v, pull1 = 1 - .96 * sh, D = e.d * (1 + (1 - q) * 5);
                    for (const m of [0, .5]) {
                        const n = 16;
                        for (let j = 0; j < n; j++) {
                            const u0 = z0 + m + e.L * j / n, [x, y] = round(me, ((u0 % 1) + 1) % 1, D), [X, Y] = round(me, (((u0 + e.L / n) % 1) + 1) % 1, D);
                            g.beginPath();
                            g.moveTo(mix(w.c.x, x, pull1), mix(w.c.y, y, pull1));
                            g.lineTo(mix(w.c.x, X, pull1), mix(w.c.y, Y, pull1));
                            g.strokeStyle = `rgba(${HOT[e.c]}, ${(.15 + .85 * j / n) * (1 - e.c * .12)})`;
                            g.lineWidth = Math.max(.8, e.w * (.3 + .7 * j / n) * (1 - sh * .7));
                            g.stroke();
                        }
                    }
                }
                if (sh <= 0)
                    for (const [i, dy] of [-2.6, 0, 2.6].entries()) {
                        g.beginPath();
                        for (let j = 0; j <= 20; j++) {
                            const u = j / 20 * 2 - 1;
                            g.lineTo(me.x + u * me.w * .56 * q, me.y + me.h * .1 + dy * k + (1 - u * u) * me.h * .16);
                        }
                        g.strokeStyle = `rgba(${HOT[i === 1 ? 0 : 1]}, ${i === 1 ? .95 : .6})`;
                        g.lineWidth = (i === 1 ? 2.8 : 1.6) * k;
                        g.stroke();
                    }
                g.restore();
            }
            for (const c of comet) {
                const u = part(t, c.T, c.T + 620);
                if (u <= 0 || u >= 1 || o > 0)
                    continue;
                const R0 = Math.max(v.w, v.h) * .6, pt = (z) => { const e = out(z, 2.4), R = mix(R0, 7 * k, e), a = c.a + e * e * 3.3, [x, y] = round(me, ((a / TAU) % 1 + 1) % 1, R); return ([x, y]); }, pts = Array.from({ length: 9 }, (_, j) => pt(Math.max(0, u - .13 * (1 - j / 8)))), red = part(u, .4, .95);
                g.globalAlpha = 1 - part(u, .85, 1);
                w.gaps(g, () => line(g, pts, [[6 * k, `rgba(${red > .5 ? HOT[3] : HOT[1]}, .5)`], [2.4 * k, `rgb(${red > .7 ? HOT[2] : HOT[0]})`]]));
                g.globalAlpha = 1;
            }
            if (t > 300 && o < 0)
                for (let i = times(1.8 * w.f); i--;) {
                    const a = rnd(0, 1), [x, y, nx, ny] = round(me, a, rnd(50, 120) * k);
                    F.dot('s', x, y, -nx * 210 - ny * 170, -ny * 210 + nx * 170, { ramp: [[.4, '#fff3d6'], [1, '#ff9a4a']], r: rnd(.8, 2), life: rnd(.25, .45), len: .05, drag: .3 });
                }
            gulp(t >= DARK1[1], () => { shove(S, me, { push: -7, far: 200, list: rest(w, ...l.map((x) => x.q)) }); });
            out1(o >= 0, () => { for (let i = 18; i--;) {
                const [x, y] = round(me, i / 18, 14 * k);
                F.spark(x, y, (w.c.x - x) * 2, (w.c.y - y) * 2, 'gold', { fall: 0, life: .3 });
            } });
        } };
}));
