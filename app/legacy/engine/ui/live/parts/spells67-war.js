// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells67-war.js
import { both, clamp, inn, mix, out, part, press, rnd } from '../kit.js';
import { foe } from '../holds/first.js';
import { STAR, dragonRise } from '../star-dragon.js';
import { often, timed, times } from './circle1-draw.js';
import { hash } from './druid-draw.js';
import { ready } from './redo3-lens.js';
import { SCALES } from './redo5-lens.js';
import { beats, hump } from './spells5a-kit.js';
import { BLADES, EMBER, FORGED, FROST, ICEWALL, ORB, STARS } from './spells67-lens.js';
import { DRUM } from './spells67-lens2.js';
import { TAU, burstRim, cards, drop1, dust, go, hold, knock, near, put, quake, reach, ring, sheet, skin, twin, whole } from './spells67-kit.js';
import { visit } from './trace.js';
export const tensers = timed((w) => {
    const { F, lo, hi: g, me, k } = w, BLOW = [560, 830, 1100], COOL = 1340, T1 = 1840, T2 = 2130, HOME = 2470, ms = 2540, tw = twin(w, me);
    const l = near(w).filter((p) => whole(w, p) && Math.hypot(p.x - me.x, p.y - me.y) < 340 * k), far = l.filter((p) => Math.hypot(...reach(me, p)) > 24), A = far[0] || l[0], side = (p) => Math.atan2(p.y - me.y, p.x - me.x);
    const B = A && [...far].sort((a, b) => Math.cos(side(a) - side(A)) - Math.cos(side(b) - side(A)))[0] || A, a = A ? reach(me, A) : ([40 * k, 0]), b = B ? reach(me, B) : ([-40 * k, 0]);
    const spots = [[.3, .42], [.68, .6], [.48, .36]], marks = new Float32Array(16);
    const road = (t) => { if (t < T1 - 150)
        return [0, 0]; if (t < T1 + 24) {
        const q = inn(part(t, T1 - 150, T1), 2.4), back = -.12 * hump(t, T1 - 150, T1 - 50);
        return [a[0] * (q + back), a[1] * (q + back)];
    } if (t < T2 + 24) {
        const q = both(part(t, T1 + 24, T2)), u = 1 - q;
        return [a[0] * u * u + b[0] * q * q, a[1] * u * u + b[1] * q * q];
    } const q = both(part(t, T2 + 24, HOME)); return [b[0] * (1 - q), b[1] * (1 - q) - 12 * k * Math.sin(q * Math.PI)]; };
    const pose = (t) => { let [x, y] = road(t), r = 0, sx = 1, sy = 1; BLOW.forEach((T, i) => { const h = hump(t, T - 16, T + 170), z = Math.max(0, ring(t, T + 90, 60, 26)); y += 9 * h * k; sy -= .17 * h; sx += .05 * h; r += (i % 2 ? 1 : -1) * 2.4 * h + (i % 2 ? -1 : 1) * z; }); const [x1] = road(t + 16), [x0] = road(t - 16); r += clamp((x1 - x0) * .22, -9, 9); if (t > COOL && t < COOL + 260)
        x += Math.sin(t / 9) * 1.2; return { x, y, r, sx, sy }; };
    const tick = beats([...BLOW, COOL, T1, T2, HOME], (i) => {
        if (i < 3) {
            const x = me.l + spots[i][0] * me.w, y = me.t + spots[i][1] * me.h;
            marks.set([spots[i][0] * me.w, spots[i][1] * me.h, 1, 1], i * 4);
            burstRim(w, me, 14, 200 * k);
            for (let j = 46; j--;) {
                const s = rnd(-1, 1), v = rnd(140, 560) * k;
                F.spark(x, y + 4, s * v, -Math.sqrt(1 - s * s) * v * .62, 'steel', { life: rnd(.25, .7), fall: 900, r: rnd(.6, 1.9), len: .03 });
            }
            return;
        }
        if (i === 3) {
            for (let j = 30; j--;) {
                const s = j % 2 ? 1 : -1;
                F.puff('fog', me.x + s * me.w * rnd(.1, .52), me.y + rnd(-.4, .5) * me.h, s * rnd(40, 230) * k, rnd(-190, -30) * k, 6 * k, rnd(22, 46) * k, rnd(.5, 1), { a: .62, drag: 2.4 });
            }
            return;
        }
        if (i === 6) {
            tw.put(.7);
            dust(w, me.x, me.t + me.h, me.w * .5, 10);
            return;
        }
        const p = i === 4 ? A : B, d = i === 4 ? a : b;
        if (!p)
            return;
        const ux = (p.x - me.x) / (Math.hypot(p.x - me.x, p.y - me.y) || 1), uy = (p.y - me.y) / (Math.hypot(p.x - me.x, p.y - me.y) || 1), x = me.x + d[0] + ux * me.w * .4, y = me.y + d[1] + uy * me.h * .5;
        for (let j = 34; j--;) {
            const v = rnd(120, 520), c = rnd(-1.1, 1.1);
            F.spark(x, y, (ux * Math.cos(c) - uy * Math.sin(c)) * v, (uy * Math.cos(c) + ux * Math.sin(c)) * v, 'steel', { life: rnd(.2, .5), r: rnd(.6, 1.6) });
        }
    });
    return { ms, begin() {
            ready(FORGED);
            tw.take();
            for (const T of BLOW)
                quake(w, T, me, 9 * k, [me, ...(A ? [A] : []), ...(B ? [B] : [])]);
            for (const [p, T] of ([[A, T1], [B, T2]]))
                if (p) {
                    const d = Math.hypot(p.x - me.x, p.y - me.y) || 1;
                    knock(w, p, T, (p.x - me.x) / d, (p.y - me.y) / d, 20 * k);
                }
        }, step(t) {
            tick(t);
            if (!tw.away)
                return;
            const heat = both(part(t, 20, 520)) * (1 - inn(part(t, COOL, COOL + 260), .7)), on = both(part(t, 0, 240)) * (1 - part(t, HOME - 260, HOME - 20));
            BLOW.forEach((T, i) => { if (t >= T)
                marks[i * 4 + 2] = Math.exp(-(t - T) / 210); });
            F.light(lo, me.x, me.y, me.w * 1.1, .7 * heat, '255, 122, 44');
            const [x0, y0] = road(t - 20), [x1, y1] = road(t), fast = Math.hypot(x1 - x0, y1 - y0) > 5 * k;
            if (fast)
                for (const [d, al] of [[52, .1], [36, .18], [18, .3]])
                    tw.draw(g, pose(t - d), al);
            const p = pose(t);
            tw.draw(g, p);
            skin(g, me, p, FORGED, { HEAT: heat, HIT: marks, AL: on, t: t / 1000 });
            if (heat > .5 && t < COOL)
                for (let i = times(1.2); i--;)
                    F.spark(me.l + rnd(0, me.w), me.t + rnd(0, me.h), rnd(-20, 20), rnd(-110, -30), 'fire', { life: rnd(.3, .7), fall: -60 });
            if (t > COOL && t < COOL + 420)
                for (let i = times(2.4); i--;)
                    F.puff('fog', me.l + rnd(0, me.w), me.t + rnd(-.1, 1) * me.h, rnd(-30, 30), rnd(-120, -40) * k, 5 * k, rnd(16, 30) * k, rnd(.4, .8), { a: .45 });
        } };
});
function bits(w, n, at, col) {
    const l = Array.from({ length: n }, (_, i) => { const [x, y, r] = at(i); return { x, y, r, a: hash(i * 3.1) * TAU, vx: (hash(i * 5.3) - .5) * 60, vy: -30 - 50 * hash(i * 7.7) }; }), { hi: g } = w;
    return (s, o, al) => { for (const b of l) {
        const u = s / 1000, [x, y, q] = w.pull(b.x + b.vx * u, b.y + b.vy * u + 420 * u * u, o), r = b.r * (1 - .8 * q);
        if (q >= 1 || al <= 0)
            continue;
        g.save();
        g.globalAlpha = al * (1 - inn(q, 4));
        g.translate(x, y);
        g.rotate(b.a + u * 5 + q * 4);
        g.beginPath();
        g.moveTo(-r, r * .3);
        g.lineTo(-r * .1, -r);
        g.lineTo(r, -r * .1);
        g.lineTo(r * .3, r * .8);
        g.closePath();
        g.fillStyle = col[1];
        g.fill();
        g.beginPath();
        g.moveTo(-r, r * .3);
        g.lineTo(-r * .1, -r);
        g.lineTo(r * .1, 0);
        g.closePath();
        g.fillStyle = col[0];
        g.fill();
        g.beginPath();
        g.moveTo(r * .1, 0);
        g.lineTo(r, -r * .1);
        g.lineTo(r * .3, r * .8);
        g.closePath();
        g.fillStyle = col[2];
        g.fill();
        g.restore();
    } };
}
export const wallOfIce = timed((w) => {
    const { F, lo, hi: g, me, view: v, k, f } = w, H = clamp(v.h * .23, 120 * k, 190 * k), up = me.t - v.t > H * .8, Y = up ? me.t - H * .13 : Math.min(v.t + v.h - 10, me.t + me.h + H + 8 * k), X = me.x, PUSH = [230, 560, 880], ms = 2200, TOP = H * 1.32, BOT = H * .16 + 6;
    const last = bits(w, Math.round(46 * Math.min(2, f)), (i) => [v.l + hash(i * 2.9) * v.w, Y - H * .85 * hash(i * 6.1), (3 + 8 * hash(i * 1.3)) * k], ['#f2fbff', '#9fd4ee', '#4c8fb4']);
    let broke = 0;
    const tick = beats([...PUSH, 1720], (i) => { if (i === 3) {
        broke = 1;
        for (let j = Math.round(40 * f); j--;)
            F.shard(v.l + rnd(0, v.w), Y - rnd(0, H * .8), rnd(-130, 130), rnd(-160, 40), rnd(1, 4) * k, ['#dff4ff', '#ffffff', '#5a9cc0'], { vz: rnd(20, 200), life: rnd(.4, .8) });
        return;
    } const R = v.w * (.2 + .25 * i); for (let j = Math.round(26 * f); j--;) {
        const x = clamp(X + rnd(-R, R), v.l, v.l + v.w);
        F.shard(x, Y - 4, rnd(-90, 90), rnd(-120, -20), rnd(1, 4) * k, ['#dff4ff', '#ffffff', '#5a9cc0'], { vz: rnd(60, 280), life: rnd(.4, .8) });
        F.puff('cold', x, Y, rnd(-60, 60), rnd(-10, 70), 6 * k, rnd(16, 32) * k, rnd(.4, .8), { a: .6 });
    } });
    return { ms, begin() { ready(ICEWALL); PUSH.forEach((T, i) => quake(w, T, { x: X, y: Y }, (13 - i) * k, [], 170 + 70 * i)); }, step(t, o) {
            tick(t);
            const G = .36 * out(part(t, PUSH[0], PUSH[0] + 260), 2.6) + .34 * out(part(t, PUSH[1], PUSH[1] + 260), 2.6) + .36 * out(part(t, PUSH[2], PUSH[2] + 280), 2.6), CK = .95 * out(part(t, 1560, 2020)), al = o > 0 ? 1 - part(o, 0, 200) : 1;
            if (G <= 0)
                return;
            F.light(lo, X, Y - H * .3, v.w * .5, .3 * G * al, '120, 200, 255');
            lo.save();
            lo.globalAlpha = .4 * Math.min(1, G) * al;
            const l = lo.createLinearGradient(0, Y - 4, 0, Y + 30 * k);
            l.addColorStop(0, 'rgba(3, 8, 18, 1)');
            l.addColorStop(1, 'rgba(3, 8, 18, 0)');
            lo.fillStyle = l;
            const W = v.w * Math.min(1, G * 1.1);
            lo.fillRect(clamp(X - W * .7, v.l, v.l + v.w), Y - 4, W * 1.4, 34 * k);
            lo.restore();
            if (al > 0)
                put(g, ICEWALL, v.l, Y - TOP, v.w, TOP + BOT, Math.min(1.7, Math.sqrt(230000 / (v.w * (TOP + BOT)))), { Y: TOP, H, G, X0: X - v.l, CK, AL: al, t: t / 1000 });
            if (t > 500 && o <= 0)
                for (let i = times(1.3 * f); i--;)
                    F.puff('cold', v.l + rnd(.02, .98) * v.w, Y + rnd(-4, 6), rnd(-22, 22), rnd(14, 60) * k, 8 * k, rnd(22, 40) * k, rnd(.7, 1.2), { a: .34 });
            if (broke && o > 0)
                last(o, o, 1);
        } };
});
export const bladeBarrier = timed((w) => {
    const { F, lo, hi: g, me, view: v, k, f } = w, below = me.y < v.t + v.h * .72, Y = below ? me.t + me.h + 5 : me.t - 5, N = Math.min(7, Math.max(4, Math.round(v.w / (112 * k)))), STEP = (v.w + 150 * k) / N, V = 300 * k * Math.min(2, f), ms = 2350, buf = new Float32Array(56);
    const discs = Array.from({ length: N * 2 }, (_, i) => { const row = i < N ? 1 : -1, j = i % N; return { row, x0: j * STEP + (row < 0 ? STEP * .5 : 0), r: (37 + 13 * hash(i * 3.7)) * k * Math.min(1.35, Math.sqrt(f)), dy: row * (9 + 6 * hash(i * 2.1)) * k, s: row * (2.4 + 1.2 * hash(i * 9.1)), c: hash(i) * TAU, T: 60 + (row > 0 ? 0 : 300) }; });
    const W = v.w + 150 * k, at = (d, t) => { const s = (t - d.T) / 1000 * V - d.x0; if (s < 0)
        return null; const u = s % W; return { x: d.row > 0 ? v.l - 75 * k + u : v.l + v.w + 75 * k - u, y: Y + d.dy + Math.sin(u / (50 * k) + d.c) * 5 * k }; };
    const nearBand = cards(w).filter((p) => p.t < Y + 34 * k && p.t + p.h > Y - 34 * k);
    if (me.t < Y + 34 * k)
        nearBand.push(me);
    return { ms, begin() {
            ready(BLADES);
            for (const p of nearBand) {
                const s = p.y < Y ? -1 : 1, T = 60 + (p.l - v.l) / V * 1000 * .8, ph = p.x * .3;
                go(w, p, T, ms + 420, (t) => { const q = both(part(t, T, T + 260)) * (1 - both(part(t, ms - 40, ms + 380))); return { x: Math.sin(t / 12 + ph) * 1.3 * q, y: s * 9 * k * q + Math.sin(t / 15 + ph) * q, r: Math.sin(t / 21 + ph) * .7 * q }; }, 120);
            }
        }, step(t, o) {
            let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
            buf.fill(0);
            const l = [];
            discs.forEach((d, i) => { const c = at(d, Math.min(t, ms)); if (!c)
                return; let { x, y } = c, r = d.r * Math.min(1, (t - d.T) / 1000 * V / 60 / k), q = 0; if (o > 0) {
                [x, y, q] = w.pull(x, y, o - i * 6);
                r *= 1 - .9 * q;
                if (q >= 1)
                    return;
            } if (x < v.l - r || x > v.l + v.w + r || r < 2)
                return; l.push([x, y, r, d.s]); x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); });
            if (!l.length)
                return;
            x0 = Math.max(v.l, x0 - 3);
            x1 = Math.min(v.l + v.w, x1 + 3);
            y0 -= 3;
            y1 += 3;
            l.forEach(([x, y, r, s], i) => buf.set([x - x0, y - y0, r, s], i * 4));
            for (const [x, y, r] of l) {
                lo.save();
                lo.translate(x + 7 * k, y + 11 * k);
                lo.scale(1, .7);
                F.light(lo, 0, 0, r * 1.1, .5, '4, 4, 10');
                lo.restore();
            }
            put(g, BLADES, x0, y0, x1 - x0, y1 - y0, Math.min(1.7, Math.sqrt(150000 / Math.max(1, (x1 - x0) * (y1 - y0)))), { L: buf, t: t / 1000, PW: 1 });
            if (o <= 0)
                for (const [x, y, r, s] of l)
                    for (const p of nearBand) {
                        const e = p.y < Y ? p.t + p.h - 6 * k : p.t + 6 * k;
                        if (x < p.l + 6 || x > p.l + p.w - 6 || Math.abs(y - e) > r)
                            continue;
                        for (let i = times(.75); i--;) {
                            const h = Math.sqrt(Math.max(0, r * r - (y - e) ** 2)), side = rnd(0, 1) < .5 ? -1 : 1, c = Math.sign(s) * (p.y < Y ? 1 : -1);
                            if (often(.6))
                                F.spark(x + side * h, e, -c * rnd(90, 420) * k, (p.y < Y ? 1 : -1) * rnd(-160, 40), 'steel', { life: rnd(.12, .4), r: rnd(.5, 1.3), len: .035 });
                            else
                                F.shard(x + side * h, e, -c * rnd(40, 220), rnd(-120, 60), rnd(1, 2.6) * k, ['#6d6480', '#a79fc0', '#2b2438'], { vz: rnd(30, 170), life: rnd(.4, .8) });
                        }
                    }
        } };
});
export const forbiddance = timed((w) => {
    const { F, lo, hi: g, me, view: v, k } = w, END = 2900, paint = sheet(w, DRUM, 260000), l = near(w), far = Math.hypot(v.w, v.h), A = foe(w, 150), B = l.find((p) => p.el !== A.el && Math.hypot(p.x - A.x, p.y - A.y) > 130 * k && Math.hypot(p.x - me.x, p.y - me.y) > 90 * k) || A;
    const TRY = [{ p: A, T: 640, h: 30, r: 62 }, { p: B, T: 1150, h: 36, r: 68 }, { p: me, T: 1720, h: 50, r: 92 }].map((o) => ({ ...o, r: o.r * k, UP: 300, BACK: 90 })), buf = new Float32Array(16);
    const high = (o, t) => { const u = both(part(t, o.T, o.T + o.UP)) * (1 - inn(part(t, o.T + o.UP + 60, o.T + o.UP + 60 + o.BACK), 2)); return u * (1 + .07 * Math.sin(t / 14)) + (t > o.T + o.UP + 60 + o.BACK ? -.16 * Math.max(0, ring(t, o.T + o.UP + 60 + o.BACK, 70, 40)) : 0); };
    const tick = beats(TRY.map((o) => o.T + o.UP + 60 + o.BACK), (i) => { const o = TRY[i]; for (let j = 40; j--;) {
        const a = rnd(0, TAU), z = rnd(80, 340) * k, r = o.r * rnd(.3, .9);
        F.spark(o.p.x + Math.cos(a) * r, o.p.y + Math.sin(a) * r * .7, Math.cos(a) * z, Math.sin(a) * z * .7, 'gold', { life: rnd(.25, .6) });
    } burstRim(w, o.p, 14, 170 * k); });
    return { ms: END - 60, begin() {
            ready(DRUM);
            for (const p of [me, ...cards(w)]) {
                const fs = TRY.map((o) => { const d = Math.hypot(p.x - o.p.x, p.y - o.p.y); return { o, f: Math.exp(-((d / (o.r * 1.25)) ** 2)), s: clamp((p.x - o.p.x) / o.r, -1, 1), c: clamp((p.y - o.p.y) / o.r, -1, 1) }; }).filter((x) => x.f > .05);
                if (fs.length || p.el === me.el)
                    go(w, p, 0, END - 80, (t) => { let y = 0, x = 0, r = 0, s = 1; for (const { o, f, s: a, c } of fs) {
                        const h = high(o, t) * o.h / 34;
                        y -= 13 * h * f * k - 4 * c * h * f;
                        x += a * 7 * h * f * k;
                        r += a * 6.5 * h * f;
                        s += .05 * h * f;
                    } if (p.el === me.el)
                        y += 5 * hump(t, 0, 260); return { x, y, r, sx: s, sy: s }; }, 110);
            }
        }, step(t) {
            tick(t);
            buf.fill(0);
            TRY.forEach((o, i) => { const h = high(o, t); buf.set([o.p.x - v.l, o.p.y - v.t, o.r, Math.max(-8, o.h * h)], i * 4); if (h > .05)
                F.light(lo, o.p.x, o.p.y, o.r * 1.5, .5 * h, '255, 206, 110'); });
            const ord = hold(t, 60, 420, END - 380, END - 80);
            if (!paint(g, t, { B: buf, ORD: ord, WV: out(part(t, 60, 900), 1.6) * far * 1.1, C: [me.x - v.l, me.y - v.t] }))
                F.light(g, me.x, me.y, me.w, .3 * ord, '255, 206, 110');
        } };
});
export const crownOfStars = timed((w) => {
    const { F, lo, hi: g, me, view: v, k } = w, N = 7, BORN = 150, GAP = 165, IN = 2130, IG = 85, END = 2960, RX = Math.min(me.w * .5 + 24 * k, v.w * .46), RY = me.h * .5 + 22 * k, buf = new Float32Array(36), cx = clamp(me.x, v.l + RX + 6, v.l + v.w - RX - 6);
    const spin = (t) => -1.57 + t / 1000 * 1.5 + 2.6 * inn(part(t, IN - 300, END), 2), births = Array.from({ length: N }, (_, i) => BORN + i * GAP), home = births.map((_, i) => IN + i * IG);
    const star = (i, t) => { const a = spin(t) + i / N * TAU, z = Math.sin(a), q = inn(part(t, home[i], home[i] + 190), 1.8), b = part(t, births[i], births[i] + 200); return { x: mix(cx + Math.cos(a) * RX, me.x, q), y: mix(me.y - 4 * k + z * RY, me.y, q), r: (7.2 + 1.6 * z) * k * (1 + 1.3 * hump(t, births[i], births[i] + 260)) * (1 - .5 * q), a: b * (1 - part(q, .85, 1)) }; };
    const tick = beats([...births, ...home.map((t) => t + 180)], (n) => { const i = n % N, s = star(i, n < N ? births[i] + 60 : home[i] + 150); for (let j = n < N ? 16 : 10; j--;) {
        const a = rnd(0, TAU), z = rnd(40, n < N ? 230 : 150);
        F.spark(s.x, s.y, Math.cos(a) * z, Math.sin(a) * z, 'rad', { life: rnd(.2, .55), fall: 60 });
    } });
    return { ms: END - 60, begin() {
            ready(STARS);
            go(w, me, 0, END - 60, (t) => { let x = 0, y = -5 * k * hold(t, 100, 600, IN + 300, END - 200), s = 1, r = 0; births.forEach((T, i) => { const a = spin(T) + i / N * TAU, h = hump(t, T, T + 220); x -= Math.cos(a) * 3.4 * h * k; y -= Math.sin(a) * 2.6 * h * k; r -= Math.cos(a) * 1.4 * h; }); home.forEach((T) => { s += .022 * hump(t, T + 150, T + 330); }); return { x, y, r, sx: s, sy: s }; }, 110);
            for (const p of cards(w)) {
                const d = Math.hypot((p.x - cx) / RX, (p.y - me.y) / RY);
                if (d < 3.4)
                    go(w, p, 700, END - 200, (t) => { let y = 0; for (let i = 0; i < N; i++) {
                        const q = star(i, t), e = Math.hypot(p.x - q.x, p.y - q.y) / (74 * k);
                        y += Math.sign(p.y - me.y || 1) * 2.4 * k * Math.exp(-e * e) * q.a;
                    } return { y }; }, 50);
            }
        }, step(t) {
            tick(t);
            buf.fill(0);
            const M = 74 * k, X0 = Math.max(v.l, cx - RX - M), Y0 = Math.max(v.t, me.y - RY - M), X1 = Math.min(v.l + v.w, cx + RX + M), Y1 = Math.min(v.t + v.h, me.y + RY + M);
            for (let i = 0; i < N; i++) {
                const s = star(i, t);
                if (s.a <= 0)
                    continue;
                buf.set([s.x - X0, s.y - Y0, s.r, s.a], i * 4);
                F.light(lo, s.x, s.y, 74 * k, .42 * s.a, '255, 224, 160');
                if (often(.3 * s.a))
                    F.spark(s.x, s.y, rnd(-14, 14), rnd(-14, 14), 'rad', { life: rnd(.25, .5), fall: 30, r: rnd(.4, 1) });
            }
            put(g, STARS, X0, Y0, X1 - X0, Y1 - Y0, Math.min(1.6, Math.sqrt(120000 / ((X1 - X0) * (Y1 - Y0)))), { B: buf, t: t / 1000 });
        } };
});
export const draconic = timed((w) => {
    const { F, hi: g, me, k } = w, V = visit(w), rgb = STAR.gem, end = dragonRise(w, V, { m: 'force', rgb, T: 620, home: true }), M = 7 * k;
    V.push(me, 0, 620, (q, u) => ({ x: Math.sin(u / 14) * 1.6 * Math.sin(q * Math.PI), sx: .035 * Math.sin(q * Math.PI), sy: .07 * Math.sin(q * Math.PI) }));
    const p = V.play(end, rgb), begin = p.begin, step = p.step;
    p.begin = () => { ready(SCALES); begin === null || begin === void 0 ? void 0 : begin(); };
    p.step = (t, o) => {
        const on = both(part(t, 30, 760)), off = both(part(t, end - 700, end - 60)), q = V.pose(me, t);
        if (off < 1)
            skin(g, me, { x: q.x, y: q.y, r: q.r, sx: 1 + q.sx, sy: 1 + q.sy }, SCALES, { C: [me.w / 2 + M, me.h / 2 + M], RAD: [me.w * .62, me.h * .74], Z: 15 * k, ON: on, OFF: off, H: [me.w / 2 + M, me.h / 2 + M], HEAT: .55 * hold(t, 560, 1000, 1700, 2300), PRESS: 0, t: t / 1000, CD: [.17, .1, .3], CM: [.5, .32, .86], CL: [.9, .82, 1] }, M);
        if (t < 760)
            for (let i = times(1.4); i--;)
                F.spark(me.x + rnd(-.5, .5) * me.w * on, me.y + rnd(-.5, .5) * me.h, rnd(-50, 50), rnd(-70, 10), 'force', { life: rnd(.25, .5) });
        return step(t, o);
    };
    return p;
});
export const delayedBlast = timed((w) => {
    const { F, lo, hi: g, me, view: v, k } = w, T = foe(w, 125), P = { x: clamp((me.x + T.x) / 2, v.l + 70 * k, v.l + v.w - 70 * k), y: clamp(T.el === me.el ? me.t - 60 * k : (me.y + T.y) / 2, v.t + 70 * k, v.t + v.h - 70 * k) }, HEATS = [720, 1230, 1740], ms = 2420, FLY = 460;
    if (Math.abs(P.y - me.y) < 24 * k)
        P.y = clamp(me.t + me.h + 5, v.t + 60 * k, v.t + v.h - 60 * k);
    const heat = (t) => .16 + HEATS.reduce((a, h) => a + .27 * (out(part(t, h, h + 170), 2) + .32 * hump(t, h, h + 260)), 0), tick = beats([FLY, ...HEATS], (i) => { const n = i ? 14 + 10 * i : 8; for (let j = n; j--;) {
        const a = rnd(0, TAU), z = rnd(50, 150 + 70 * i) * k;
        F.spark(P.x, P.y, Math.cos(a) * z, Math.sin(a) * z, 'fire', { life: rnd(.25, .6), fall: 80 });
    } });
    const all = [me, ...cards(w)].map((p) => { const dx = p.x - P.x, dy = p.y - P.y, d = Math.hypot(Math.max(0, Math.abs(dx) - p.w * .4), Math.max(0, Math.abs(dy) - p.h * .4)), L = Math.hypot(dx, dy) || 1; return { p, f: Math.exp(-d / (78 * k)), ux: dx / L, uy: dy / L }; }).filter((x) => x.f > .07);
    return { ms, begin() {
            ready(EMBER);
            press(w.S, me.el, .8);
            for (const { p, f, ux, uy } of all)
                go(w, p, 300, ms + 480, (t) => { const h = clamp((heat(t) - .16) / .81, 0, 1.3) * (1 - both(part(t, ms - 20, ms + 420))), j = Math.sin(t / 11 + p.x) * h * f * 1.1 * part(t, HEATS[1], ms); return { x: ux * 15 * h * f * k + j, y: uy * 13 * h * f * k, r: ux * uy * 9 * h * f + ux * 2.4 * h * f, sx: 1 - .05 * h * f, sy: 1 - .05 * h * f }; }, 110);
        }, step(t, o) {
            tick(t);
            const q = both(part(t, 60, FLY)), h = Math.min(1, heat(t)), [bx, by] = [mix(me.x, P.x, q), mix(me.y, P.y, q) - Math.sin(q * Math.PI) * 46 * k + 2.4 * k * Math.sin(t / 240) * part(t, FLY, FLY + 200)], [x, y, s] = o > 0 ? w.pull(bx, by, o) : [bx, by, 0];
            if (s >= 1)
                return;
            const r = (4.4 + 16 * Math.max(0, heat(t) - .16) / .81) * k * (1 - .75 * s), Z = r * 5.4 + 8;
            F.light(lo, x, y, (70 + 210 * h) * k * (1 - s), .34 + .5 * h, '255, 132, 48');
            if (!put(g, EMBER, x - Z, y - Z, Z * 2, Z * 2, 1.7, { C: [Z, Z], r, HEAT: h, t: t / 1000, PW: 1 }))
                F.light(g, x, y, r * 3, 1, '255, 180, 90');
            if (t < FLY || s > 0)
                for (let i = times(2.2); i--;)
                    F.spark(x, y, rnd(-20, 20), rnd(-20, 20), 'fire', { life: rnd(.2, .45), fall: 60 });
            if (t > HEATS[0])
                for (let i = times(1.6 * h); i--;) {
                    const a = rnd(0, TAU);
                    F.puff('fire', x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3, Math.cos(a) * 26 * k, -rnd(30, 80) * k, 4 * k, rnd(9, 16) * k, rnd(.3, .55), { a: .4 * h, add: true });
                }
        } };
});
export const iceBall = timed((w) => {
    const { F, hi: g, me, view: v, k } = w, R = Math.min(me.h * .56, 33 * k), GROW = [60, 620], END = 2960, X0 = -me.w * .28, H0 = Math.min(me.t - v.t + me.h * .5 - 4, 118 * k), fall = drop1(H0 - R * .2, 2100 * k, .16), LAND = GROW[1] + 40 + fall.ms, REST = 2350;
    const roll = (t) => { const s = Math.max(0, t - LAND - 90); return X0 * Math.exp(-s / 620) * Math.cos(s / 215); }, foot = me.h * .5 - R * 1.02;
    const tick = beats([LAND], () => { burstRim(w, me, 26, 230 * k); for (let j = 34; j--;) {
        const a = rnd(0, TAU), z = rnd(60, 300) * k;
        F.shard(me.x + X0 + Math.cos(a) * R * .5, me.y + foot * .5, Math.cos(a) * z, Math.sin(a) * z * .6, rnd(1, 3.4) * k, ['#dff4ff', '#ffffff', '#6fb0d4'], { vz: rnd(60, 260), life: rnd(.4, .8) });
    } });
    const lean = (t) => { const q = part(t, LAND, LAND + 70) * (1 - both(part(t, REST, REST + 300))), h = hump(t, LAND, LAND + 300); return { x: 0, y: (3 * q + 9 * h) * k, r: roll(t) / me.w * 17 * q, sy: 1 - .1 * h }; };
    return { ms: END - 60, begin() { ready(ORB, FROST); quake(w, LAND, me, 10 * k, [me]); go(w, me, LAND - 10, END - 120, lean, 90); }, step(t) {
            tick(t);
            const gr = out(part(t, ...((GROW))), 1.8), off = both(part(t, REST + 60, END - 160)), fr = part(t, LAND, LAND + 1100), q = lean(t);
            if (t > LAND)
                skin(g, me, q, FROST, { C: [me.w / 2 + X0 * .8, me.h * .6], RAD: out(fr, 1.6) * me.w * 1.05, AL: .9 * (1 - both(part(t, END - 420, END - 80))), t: t / 1000, SC: 1 });
            const x = roll(t), up = t < LAND ? (t < GROW[1] + 40 ? H0 - R * .2 : fall.at(t - GROW[1] - 40)) : fall.at(t - GROW[1] - 40), r = R * (.18 + .82 * gr) * (1 - .86 * off), a = q.r * Math.PI / 180, X = me.x + (x * Math.cos(a) - (foot + 0) * Math.sin(a) * .4) * (1 - off), Y = me.y + q.y + x * Math.sin(a) + mix(foot * .4, 0, off) - up;
            if (t < END - 170) {
                const sh = clamp(1 - up / (150 * k)) * (1 - off);
                g.save();
                g.translate(X + 5 * k, me.y + q.y + foot * .4 + R * .92 + x * Math.sin(a));
                g.scale(1, .3);
                F.light(g, 0, 0, r * 1.25, .55 * sh, '3, 8, 18');
                g.restore();
                put(g, ORB, X - r * 1.16, Y - r * 1.16, r * 2.32, r * 2.32, 2, { A: [x / R * 1.6 + .4, .3 + t / 2600], GROW: Math.min(1, .35 + gr), CK: 0, t: t / 1000 });
            }
            if (t < GROW[1])
                for (let i = times(2.6); i--;) {
                    const b = rnd(0, TAU), d = rnd(40, 80) * k, l = rnd(.18, .32);
                    F.spark(X + Math.cos(b) * d, Y + Math.sin(b) * d, -Math.cos(b) * d / l * .8, -Math.sin(b) * d / l * .8, 'ice', { life: l, fall: 0, drag: 0 });
                }
            if (t > LAND && t < REST && often(.6))
                F.puff('cold', X + rnd(-1, 1) * r, Y + r * .8, rnd(-26, 26), rnd(-6, 24), 5 * k, rnd(12, 24) * k, rnd(.5, .9), { a: .34 });
        } };
});
