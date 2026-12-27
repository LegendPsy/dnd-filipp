// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/monk-paths.js
import { part, mix, inn, out, both, rnd, clamp, press } from '../kit.js';
import { foe } from '../holds/first.js';
import { often, timed, times } from './circle1-draw.js';
import { d20, jolt, katana, mace, reach, spring } from './fighter-draw.js';
import { fan, lift, thump } from './fighter-kit.js';
import { cards, dust, go, hump, near } from './spells3a-kit.js';
import { at, brush, gourd, hand, ink, jab, knife, outside, over, PALM, RED, rim, sickle, stroke, TAU, WINE } from './monk-draw.js';
function pose(K, t) {
    let i = 0;
    while (i < K.length - 2 && t > K[i + 1][0])
        i++;
    const A = K[Math.max(0, i - 1)], B = K[i], C = K[i + 1], D = K[Math.min(K.length - 1, i + 2)], u = part(t, B[0], C[0]);
    const f = (j) => { const h = C[0] - B[0], m0 = i ? (C[j] - A[j]) / (C[0] - A[0]) * h : 0, m1 = D !== C ? (D[j] - B[j]) / (D[0] - B[0]) * h : 0, q = u * u, z = q * u; return (2 * z - 3 * q + 1) * B[j] + (z - 2 * q + u) * m0 + (3 * q - 2 * z) * C[j] + (z - q) * m1; };
    return { x: f(1), y: f(2), r: f(3) };
}
function wheat() {
    const c = document.createElement('canvas'), g = (c.getContext('2d'));
    c.width = 200;
    c.height = 84;
    g.translate(4, 42);
    g.lineCap = 'round';
    for (let i = 0; i < 6; i++)
        for (const m of [-1, 1]) {
            const x = 8 + i * 17, y = m * (11 - i * 1.1), a = m * (.42 - i * .035);
            g.beginPath();
            g.moveTo(x + 14, y + m * 5);
            g.quadraticCurveTo(x + 50, y + m * 14, x + 74 + i * 3, y + m * (20 - i * 2));
            g.strokeStyle = 'rgba(226, 206, 150, .8)';
            g.lineWidth = 2;
            g.stroke();
            g.save();
            g.translate(x + 9, y);
            g.rotate(a);
            g.beginPath();
            g.moveTo(-13, 0);
            g.quadraticCurveTo(-2, -10, 15, 0);
            g.quadraticCurveTo(-2, 10, -13, 0);
            g.fillStyle = m > 0 ? '#cdb277' : '#efdfae';
            g.fill();
            g.strokeStyle = '#6d5730';
            g.lineWidth = 2;
            g.stroke();
            g.restore();
        }
    g.save();
    g.translate(114, 0);
    g.beginPath();
    g.moveTo(-13, 0);
    g.quadraticCurveTo(0, -9, 17, 0);
    g.quadraticCurveTo(0, 9, -13, 0);
    g.fillStyle = '#efdfae';
    g.fill();
    g.strokeStyle = '#6d5730';
    g.lineWidth = 2;
    g.stroke();
    g.restore();
    return c;
}
export const reaping = timed((w) => {
    const { S, F, hi: g, lo, me, view: v, k } = w, GROW = [40, 420], PASS = [[470, 790], [900, 1220]], END = 1660, H = v.h * .66, ear = wheat(), half = v.t + v.h * .5;
    const n = Math.round(clamp(v.w * v.h / 1900, 130, 380)), ears = Array.from({ length: n }, (_, i) => { const x = v.l + ((i * .61803) % 1) * v.w, y = v.t + 26 + (i + rnd(0, 1)) / n * (v.h - 20), top = y < half ? 0 : 1; return { x, y, h: rnd(27, 46) * k, z: rnd(-.2, .2), top, cut: 0, s: rnd(0, 6) }; });
    const blade = (i, t) => { const q = part(t, PASS[i][0], PASS[i][1]), e = mix(q, both(q), .5), m = i ? -1 : 1, W = H * .5; return { m, q, x: m > 0 ? mix(v.l - W, v.l + v.w + W, e) : mix(v.l + v.w + W, v.l - W, e), y: (i ? v.t + v.h - H * .46 : v.t + H * .46) + Math.sin(q * Math.PI) * 26 * k * (i ? -1 : 1) }; };
    const meet = (i, x) => { for (let t = PASS[i][0]; t < PASS[i][1]; t += 8) {
        const b = blade(i, t);
        if ((b.x - x) * b.m >= 0)
            return t;
    } return PASS[i][1]; };
    return { ms: END - 60, begin() {
            press(S, me.el, .4);
            const all = cards(w);
            for (const p of [...all, me]) {
                const T = [0, 1].filter((i) => (i ? p.y > half - H * .2 : p.y < half + H * .2)).map((i) => meet(i, p.x)), own = p.el === me.el, last = Math.max(...T, 600), sh = rnd(0, 6);
                go(w, p, 60, END - 20, (t) => { const d = T.reduce((z, x) => Math.max(z, both(part(t, x - 130, x - 20)) * (1 - both(part(t, x + 120, x + 330)))), 0), f = own ? 0 : part(t, last, last + 60) * (1 - part(t, last + 260, END - 40)); return own ? { y: -2 * d } : { x: Math.sin(t / 11 + sh) * 1.5 * f, y: p.h * .09 * d + Math.cos(t / 13 + sh) * .7 * f, sx: 1 - .02 * d, sy: 1 - .17 * d }; }, 64);
            }
        }, step(t) {
            const fade = 1 - part(t, END - 260, END - 80);
            lo.lineCap = 'round';
            if (fade > 0)
                w.gaps(lo, () => {
                    for (const e of ears) {
                        const q = spring(part(t, GROW[0] + (e.x - v.l) / v.w * 90, GROW[1] + (e.x - v.l) / v.w * 60));
                        if (q <= 0)
                            continue;
                        const b = blade(e.top, t);
                        if (!e.cut && b.q > 0 && (b.x - e.x) * b.m >= 0) {
                            e.cut = t;
                            if (Math.random() < .4)
                                F.dot('s', e.x, e.y - e.h, b.m * rnd(80, 260), rnd(-120, -20), { ramp: [[.5, '#f4f0dc'], [1, '#a9b89a']], r: rnd(.7, 1.6), life: rnd(.3, .6), fall: 380 });
                        }
                        const f = e.cut ? out(part(t, e.cut, e.cut + 190), 2) : 0, wind = Math.sin(t / 190 + e.x * .03 + e.s) * .1, m = e.top ? -1 : 1, a = -Math.PI / 2 + e.z + wind + f * m * 1.5, h = e.h * q, stub = e.h * .24 * q;
                        const bx = e.x, by = e.y, ox = f ? bx + Math.cos(-Math.PI / 2 + e.z) * stub + m * 13 * k * f : bx, oy = f ? by - stub + stub * .8 * f : by, x1 = ox + Math.cos(a) * h * .6, y1 = oy + Math.sin(a) * h * .6, al = fade * (1 - .45 * f);
                        if (f) {
                            lo.beginPath();
                            lo.moveTo(bx, by);
                            lo.lineTo(bx + Math.cos(-Math.PI / 2 + e.z) * stub, by - stub);
                            lo.strokeStyle = `rgba(190, 168, 112, ${al})`;
                            lo.lineWidth = 1.5 * k;
                            lo.stroke();
                        }
                        lo.beginPath();
                        lo.moveTo(ox, oy);
                        lo.quadraticCurveTo(ox + Math.cos(a - .12) * h * .45, oy + Math.sin(a - .12) * h * .45, x1, y1);
                        lo.strokeStyle = `rgba(190, 168, 112, ${.9 * al})`;
                        lo.lineWidth = 1.5 * k;
                        lo.stroke();
                        if (e.z > 0) {
                            const u = .3, lx = mix(ox, x1, u), ly = mix(oy, y1, u);
                            lo.beginPath();
                            lo.moveTo(lx, ly);
                            lo.quadraticCurveTo(lx + Math.cos(a + .9) * h * .2, ly + Math.sin(a + .9) * h * .2, lx + Math.cos(a + 1.5) * h * .34, ly + Math.sin(a + 1.5) * h * .34);
                            lo.stroke();
                        }
                        const z = h * .62 / 200, c = Math.cos(a) * z, d = Math.sin(a) * z;
                        lo.save();
                        lo.globalAlpha = al;
                        lo.transform(c, d, -d, c, x1, y1);
                        lo.drawImage(ear, -4, -42);
                        lo.restore();
                    }
                });
            PASS.forEach((T, i) => {
                if (t < T[0] || t > T[1])
                    return;
                const b = blade(i, t);
                for (let j = 1; j < 7; j++) {
                    const o = blade(i, t - j * 9);
                    if (Math.abs(b.x - o.x) < 3)
                        continue;
                    g.save();
                    g.translate(o.x, o.y);
                    sickle(g, H, b.m, .15 - j * .02);
                    g.restore();
                    if (j === 1)
                        break;
                }
                g.save();
                const l = g.createLinearGradient(b.x - b.m * H * .62, 0, b.x, 0);
                l.addColorStop(0, 'rgba(214, 226, 240, 0)');
                l.addColorStop(1, 'rgba(214, 226, 240, .22)');
                g.fillStyle = l;
                g.beginPath();
                g.moveTo(b.x - b.m * H * .15, b.y - H * .48);
                g.quadraticCurveTo(b.x + b.m * H * .26, b.y - H * .18, b.x - b.m * H * .24, b.y + H * .48);
                g.lineTo(b.x - b.m * H * .7, b.y + H * .4);
                g.lineTo(b.x - b.m * H * .62, b.y - H * .44);
                g.closePath();
                g.fill();
                g.restore();
                at(g, b.x, b.y, b.m * mix(-.14, .14, b.q), 1, 1, () => sickle(g, H, b.m));
            });
        } };
});
export const drunken = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, b = lift(w, me), m = me.x < v.x ? 1 : -1, p = near(w, me, 1)[0] || me, END = 1640, MISS = 640, U = 24 * k, up = me.y - v.t > 90 * k ? 1 : -.4;
    const K = ([[0, 0, 0, 0], [190, -m * U * .7, 3 * k, -m * 15], [420, m * U * 1.5, 4 * k, m * 17], [600, m * U * .5, -up * U * 1.1, m * 60], [860, -m * U * .8, -up * U * 1.3, m * 330], [1040, -m * U * 1.2, -up * U * .3, m * 392], [1290, -m * U * .5, -up * U * .35, m * 386], [1440, 0, 0, m * 354], [1530, 0, 0, m * 360]]);
    const where = (t) => { const q = pose(K, t); return t > 1530 ? { x: 0, y: 0, r: 0 } : q; };
    let swing = 0, sv = 0, last = 0, rest = false;
    return { ms: END - 60, begin() { b.up(); if (p.el === me.el)
            return; const dx = me.x - p.x, dy = me.y - p.y, D = Math.hypot(dx, dy) || 1; go(w, p, 0, END, (t) => { const q = -.22 * hump(t, MISS - 220, MISS - 20), z = t < MISS - 20 ? 0 : t < MISS + 80 ? out(part(t, MISS - 20, MISS + 80), 2) : 1 - both(part(t, MISS + 260, MISS + 600)), f = 25 * k * (z + q); return { x: dx / D * f, y: dy / D * f, r: (dx < 0 ? -1 : 1) * 6 * z }; }, 70); }, step(t) {
            if (b.off)
                return;
            const q = where(t), o = where(t - 16), a = q.r * Math.PI / 180, dt = Math.min(34, t - last) / 1000;
            last = t;
            sv += (-(swing) * 90 - sv * 3.2 - (q.x - o.x) * 34 * m) * dt;
            swing += sv * dt;
            const hx = me.x + q.x + Math.cos(a) * m * me.w * .4 - Math.sin(a) * me.h * .42, hy = me.y + q.y + Math.sin(a) * m * me.w * .4 + Math.cos(a) * me.h * .42, drop = part(t, 60, 190) * (1 - part(t, END - 170, END - 80)), L = 15 * k * drop, z = clamp(swing * .5, -1.1, 1.1);
            if (drop > 0) {
                const gx = hx + Math.sin(z) * L, gy = hy + Math.cos(z) * L;
                g.beginPath();
                g.moveTo(hx, hy);
                g.lineTo(gx, gy);
                g.strokeStyle = '#b3303f';
                g.lineWidth = 2 * k;
                g.stroke();
                at(g, gx, gy, -z * 1.3, drop, drop, () => gourd(g, 11 * k));
                if (t > 180 && t < 1330 && often(.35))
                    F.dot('s', gx, gy, rnd(-60, 60) + (q.x - o.x) * 14, rnd(-120, -30), { ramp: WINE, r: rnd(1, 2.2), life: rnd(.3, .5), fall: 720 });
            }
            b.draw({ x: q.x, y: q.y, r: q.r });
            if (t > 300 && t < 420 && often(.5))
                F.puff('dust', me.x + q.x - m * me.w * .4, me.t + me.h + q.y, -m * rnd(30, 130), rnd(-30, 0), 3 * k, rnd(8, 15) * k, .3, { a: .6 });
            if (p.el !== me.el && t > MISS && t < MISS + 90) {
                const c = Math.atan2(me.y - p.y, me.x - p.x);
                for (let i = times(1.8); i--;)
                    F.puff('dust', p.x + Math.cos(c) * p.w * .45, p.y + Math.sin(c) * p.h * .6, Math.cos(c) * rnd(90, 260) + rnd(-60, 60), Math.sin(c) * rnd(90, 260), 3 * k, rnd(8, 15) * k, .3, { a: .55 });
            }
            if (!rest && t >= 1530) {
                rest = true;
                b.down(.3);
                dust(w, me.x, me.t + me.h, me.w * .4, 6);
            }
        } };
});
export const redirect = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 120), m = p.x === me.x ? (me.x < v.x ? 1 : -1) : Math.sign(p.x - me.x), PAT = 330, HIT = 500, OFF = [660, 860], END = 1060, r = 15 * k, L = 118 * k, s = 14 * k;
    let pat = false, hit = false;
    const top = ([me.x - m * v.w * .42, v.t - r * 5]), by = ([me.x + m * me.w * .1, me.t - r * 1.3]), end = ([p.x, p.y - p.h * .1]), arc = (a, c, b, q) => { const u = 1 - q; return ([u * u * a[0] + 2 * u * q * c[0] + q * q * b[0], u * u * a[1] + 2 * u * q * c[1] + q * q * b[1]]); };
    const head = (t) => { if (t < PAT)
        return arc(top, [mix(top[0], by[0], .35), by[1] - 60 * k], by, inn(part(t, 90, PAT), 1.7)); if (t < HIT)
        return arc(by, [mix(by[0], end[0], .5) + m * 26 * k, Math.min(by[1], end[1]) - 34 * k], end, inn(part(t, PAT, HIT), 1.25)); const q = inn(over(t, OFF), 1.6); return ([end[0] - m * q * v.w * .35, end[1] - q * (end[1] - v.t + L + 40 * k)]); };
    const lean = (t) => both(part(t, 170, PAT)) * (1 - both(part(t, HIT + 120, END - 80)));
    return { ms: END - 60, begin() {
            go(w, me, 0, END, (t) => { const q = lean(t); return { x: -m * 11 * k * q, y: 5 * k * q, r: -m * 8 * q }; }, 50);
            if (p.el !== me.el)
                go(w, p, HIT, END, (t) => { const q = 1 - spring(part(t, HIT + 150, END - 20)), z = out(part(t, HIT, HIT + 40), 2) * q; return { x: jolt(t, HIT, 90, 24) * 3 * m, y: p.h * .2 * z, sx: 1 + .07 * z, sy: 1 - .42 * z }; }, 44);
        }, step(t) {
            const [x, y] = head(t), [x0, y0] = head(t - 14), sp = Math.hypot(x - x0, y - y0);
            if (t > 90 && t < OFF[1]) {
                const hx = mix(top[0], me.x - m * v.w * .2, part(t, 90, HIT)), hy = v.t - L * .9, a = Math.atan2(y - hy, x - hx);
                for (let i = 1; i < 6 && sp > 5; i++) {
                    const [X, Y] = head(t - i * 11);
                    g.beginPath();
                    g.arc(X, Y, r * (1 - i * .09), 0, TAU);
                    g.fillStyle = `rgba(226, 234, 246, ${.16 - i * .025})`;
                    g.fill();
                }
                at(g, x - Math.cos(a) * L, y - Math.sin(a) * L, a, 1, 1, () => mace(g, L, r));
                const q = jab(t, 190, PAT, PAT + 90, HIT + 60);
                if (q > 0) {
                    const X = x - Math.cos(a) * L * .42, Y = y - Math.sin(a) * L * .42, tx = t < PAT + 60 ? X : by[0] + m * 14 * k, ty = t < PAT + 60 ? Y : by[1] - 22 * k, b = Math.atan2(ty - me.y, tx - me.x), D = Math.hypot(tx - me.x, ty - me.y) * q;
                    outside(g, me, () => at(g, me.x + Math.cos(b) * D, me.y + Math.sin(b) * D, b, 1, m, () => hand(g, s, { ext: PALM, spread: .4, thumb: .7, arm: Math.max(1.6, D / s) })), b);
                }
            }
            if (!pat && t >= PAT) {
                pat = true;
                const [X, Y] = head(PAT);
                for (let i = 6; i--;)
                    F.puff('dust', X, Y + 6, rnd(-80, 80), rnd(-80, 40), 3 * k, rnd(6, 11) * k, .24, { a: .5 });
            }
            if (!hit && t >= HIT) {
                hit = true;
                thump(w, p, 15, me);
                fan(w, end[0], end[1], -Math.PI / 2, 1.7, 34, 520);
                for (let i = 7; i--;)
                    F.shard(end[0], end[1], rnd(-240, 240), rnd(-220, -20), rnd(2, 4.6) * k, ['#e8d8bc', '#8b7355', '']);
                dust(w, p.x, p.t + p.h, p.w * .5, 14);
            }
        } };
});
const BAD = ['#ff9a86', '#c83a34', '#7a1b20', '#ffe9dc'], GOOD = ['#ffffff', '#efe6d0', '#b3a58a', '#4a3524'];
export const luckyDrunk = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, b = lift(w, me), m = me.x < v.x ? 1 : -1, r = 15 * k, FALL = 90, KICK = 470, LAND = 800, SEAT = 760, SINK = [1130, 1330], END = 1460, drop = me.t - v.t + r * 3, low = me.t - v.t < r * 2.6;
    let kicked = false, sat = false;
    const K = ([[0, 0, 0, 0], [240, -m * 5 * k, 0, -m * 4], [330, m * 12 * k, 0, m * 6], [KICK, m * 20 * k, -11 * k, -m * 30], [620, m * 15 * k, -9 * k, -m * 19], [SEAT, m * 3 * k, 3 * k, m * 3], [850, 0, 0, 0], [880, 0, 0, 0]]), body = (t) => (t > 860 ? { x: 0, y: 0, r: 0 } : pose(K, t));
    const hitAt = ([me.x + m * me.w * .46, me.t - 14 * k]), seat = ([me.x - m * me.w * .16, me.t - r * (low ? -.3 : .74)]);
    return { ms: END - 60, begin() { b.up(); }, step(t) {
            const wet = part(t, 60, 220) * (1 - part(t, END - 360, END - 160));
            if (wet > 0) {
                g.beginPath();
                g.ellipse(me.x + m * me.w * .12, me.t + me.h + 2 * k, me.w * .3 * wet, 4.4 * k * wet, 0, 0, TAU);
                ink(g, 'rgba(226, 146, 46, .82)', 1.2, 'rgba(92, 44, 12, .8)');
                g.beginPath();
                g.ellipse(me.x + m * me.w * .06, me.t + me.h + .8 * k, me.w * .11 * wet, 1.2 * k, 0, 0, TAU);
                g.fillStyle = 'rgba(255, 244, 206, .8)';
                g.fill();
            }
            const q = body(t);
            if (!b.off)
                b.draw(q);
            if (t < KICK) {
                const z = inn(part(t, FALL, KICK), 1.8);
                if (t > FALL)
                    at(g, mix(hitAt[0] - m * 34 * k, hitAt[0], z), mix(hitAt[1] - drop - 60 * k, hitAt[1] - r * .6, z), 0, 1, 1, () => d20(g, r, t / 120, '1', BAD));
            }
            else {
                const z = (t - KICK) / 1000, X = hitAt[0] + m * 900 * k * z * w.f, Y = hitAt[1] - r * .6 - 340 * k * z + 520 * k * z * z;
                if (X > v.l - 40 && X < v.l + v.w + 40 && z < 1.2) {
                    for (let i = 1; i < 6; i++) {
                        const u = z - i * .012;
                        if (u < 0)
                            break;
                        g.beginPath();
                        g.arc(hitAt[0] + m * 900 * k * u * w.f, hitAt[1] - r * .6 - 340 * k * u + 520 * k * u * u, r * (.9 - i * .1), 0, TAU);
                        g.fillStyle = `rgba(214, 70, 58, ${.2 - i * .034})`;
                        g.fill();
                    }
                    at(g, X, Y, 0, 1, 1, () => d20(g, r, KICK / 120 + m * z * 22, '1', BAD));
                }
            }
            const sink = over(t, SINK);
            if (t > 330 && sink < 1) {
                const z = part(t, 330, LAND), h = t < LAND ? (1 - inn(z, 1.8)) * (drop + 40 * k) : 7 * k * Math.abs(Math.sin((t - LAND) / 62)) * Math.exp(-(t - LAND) / 90), a = t < LAND ? (LAND - t) / 130 * m : Math.sin((t - LAND) / 60) * .18 * Math.exp(-(t - LAND) / 140);
                g.save();
                if (sink > 0) {
                    g.beginPath();
                    g.rect(0, 0, S.w, low ? S.h : me.t + 1);
                    g.clip();
                }
                if (low)
                    g.globalAlpha = 1 - inn(sink, 2);
                at(g, seat[0], seat[1] - h + (low ? 0 : inn(sink, 1.6) * r * 2), 0, 1, 1, () => d20(g, r * (low ? 1 - .5 * sink : 1), a, '20', GOOD));
                g.restore();
            }
            if (!kicked && t >= KICK) {
                kicked = true;
                fan(w, hitAt[0], hitAt[1], m > 0 ? -.5 : Math.PI + .5, .8, 22, 430);
                for (let i = 10; i--;)
                    F.dot('s', me.x, me.t + me.h, -m * rnd(20, 170), rnd(-150, -30), { ramp: WINE, r: rnd(1, 2.4), life: rnd(.3, .5), fall: 720 });
            }
            if (!sat && t >= SEAT) {
                sat = true;
                dust(w, me.x, me.t + me.h, me.w * .45, 10);
                thump(w, me, 6);
            }
            if (t > 870 && !b.off) {
                b.down(0);
                go(w, me, 0, END - t, (z) => { const T = z + t, j = Math.sin(part(T, SINK[1] - 120, SINK[1] + 90) * Math.PI); return { sx: 1 + .012 * j, sy: 1 - .06 * j, y: 2 * j }; }, 30);
            }
        } };
});
export const agileParry = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, m = me.x < v.x ? 1 : -1, L = Math.min(me.w * .74, 132 * k), DRAW = [50, 230], AT = [430, 620, 800], AWAY = [1010, 1210], END = 1360, N = 44 * k, hw = me.w / 2, hh = me.h / 2;
    const blow = [{ a: 1.0, x: -hw * .5, y: -hh }, { a: m > 0 ? Math.PI - .5 : .5, x: m * hw, y: -hh * .5 }, { a: 1.9, x: hw * .3, y: -hh }].map((b) => ({ ...b, X: me.x + b.x, Y: me.y + b.y }));
    const stand = ([[DRAW[1], -hw * .7, -hh - 7 * k, -.04], [AT[0] - 90, -hw * .72, -hh - 8 * k, -.1], [AT[0], -hw * .78, -hh - 9 * k, .16], [AT[1] - 80, -hw * .4, -hh - 10 * k, .02], [AT[1], m > 0 ? hw * .1 : -hw * .82, -hh - 12 * k, m > 0 ? .3 : -.02], [AT[2] - 70, -hw * .5, -hh - 9 * k, 0], [AT[2], -hw * .52, -hh - 9 * k, -.18], [AWAY[0], -hw * .7, -hh - 7 * k, -.02]]);
    const did = [false, false, false];
    const guard = (t) => pose(stand, clamp(t, DRAW[1], AWAY[0]));
    return { ms: END - 60, begin() { go(w, me, 0, END, (t) => { const j = AT.reduce((z, T) => z + jolt(t, T, 45, 12), 0) * 1.1, e = Math.sin(part(t, AWAY[1] - 30, END - 20) * Math.PI); return { y: j + 3 * e, sy: 1 - .05 * e }; }, 70); }, step(t) {
            const q = guard(t), show = out(over(t, DRAW), 2) * (1 - both(over(t, AWAY))), x = me.x + q.x, y = me.y + q.y;
            AT.forEach((T, i) => {
                const b = blow[i], C = Math.cos(b.a), Z = Math.sin(b.a), far = reach(b.X, b.Y, b.a, N) < 1e8 ? reach(b.X, b.Y, b.a, N) : (v.w + N * 2), z = part(t, T - 170, T), ex = b.X - C * 9 * k, ey = b.Y - Z * 9 * k;
                if (z <= 0)
                    return;
                if (z < 1) {
                    const d = far * (1 - inn(z, 1.15));
                    g.beginPath();
                    g.moveTo(ex - C * (d + N), ey - Z * (d + N));
                    g.lineTo(ex - C * (d + N * 3), ey - Z * (d + N * 3));
                    g.strokeStyle = 'rgba(240, 246, 255, .3)';
                    g.lineWidth = 3 * k;
                    g.stroke();
                    at(g, ex - C * d, ey - Z * d, b.a, 1, 1, () => knife(g, N));
                    return;
                }
                const u = (t - T) / 1000, d = i === 1 ? m : i ? 1 : -1;
                if (u > .75)
                    return;
                const X = ex + d * 300 * k * u * w.f, Y = ey - 330 * k * u + 900 * k * u * u;
                at(g, X, Y, b.a + d * u * 21, 1, 1, () => { g.translate(N * .5, 0); g.globalAlpha = 1 - part(u, .5, .75); knife(g, N); });
            });
            if (show > 0)
                outside(g, me, () => at(g, x, y + (1 - show) * 16 * k, q.r, 1, 1, () => { g.save(); if (show < 1) {
                    g.beginPath();
                    g.rect(-L * .4, -50 * k, L * (.4 + 1.06 * show), 100 * k);
                    g.clip();
                } katana(g, L, 4.6 * k); g.restore(); }));
            AT.forEach((T, i) => { if (did[i] || t < T)
                return; did[i] = true; const b = blow[i], X = b.X - Math.cos(b.a) * 8 * k, Y = b.Y - Math.sin(b.a) * 8 * k; fan(w, X, Y, b.a + Math.PI + (i === 1 ? m : i ? 1 : -1) * .5, .9, 20, 420); });
        } };
});
export const kenseiShot = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 165), a = Math.atan2(p.y - me.y, p.x - me.x), C = Math.cos(a), N = Math.sin(a), R = 46 * k, BOW = [90, 330], CORD = [380, 520], ARROW = [560, 700], LOOSE = 860, HIT = 960, END = 1520, bx = clamp(me.x + C * rim(me, a) * .4, v.l + R * .9, v.l + v.w - R * .9), by = clamp(me.y + N * rim(me, a) * .4, v.t + R * .9, v.t + v.h - R * .9), D = Math.hypot(p.x - bx, p.y - by) - rim(p, a) * .5, s = 15 * k;
    let hit = false;
    const bend = (t) => (t < ARROW[0] ? 0 : t < LOOSE ? both(part(t, ARROW[1] - 80, LOOSE - 40)) : -jolt(t, LOOSE, 70, 16) * .4), limb = (u, z) => { const f = (u - .5) * 2.1; return ([Math.cos(f) * R * (.62 - .2 * z) - R * .34 - z * R * .1 * Math.abs(f), Math.sin(f) * R * (1.02 - .1 * z)]); };
    const run = (n, f, q = 1) => Array.from({ length: n + 1 }, (_, i) => f(i / n * q)), fat = (u) => (1.6 + 4.6 * Math.sin(Math.min(1, u * 1.15 + .06) * Math.PI) ** .7) * k;
    const drops = Array.from({ length: 15 }, () => ({ x: rnd(-.42, .42) * p.w, y: rnd(-.36, .2) * p.h, r: rnd(1.6, 5) * k, at: rnd(0, 90), run: rnd(.2, 1) }));
    return { ms: END - 60, begin() { go(w, me, 0, 1080, (t) => { const b = bend(t); return { x: -C * 6 * k * b, y: -N * 6 * k * b }; }, 60); if (p.el !== me.el)
            go(w, p, HIT, END, (t) => { const z = jolt(t, HIT, 110, 30) * 13 * k; return { x: C * z, y: N * z, r: (C >= 0 ? 1 : -1) * z * .3 }; }, 40); }, step(t) {
            const z = bend(t), off = part(t, LOOSE + 130, LOOSE + 400), pull = -R * .06 - Math.max(0, z) * R * .72, al = 1 - off;
            at(g, bx, by, a, 1, 1, () => {
                const q = both(over(t, BOW));
                if (q > 0 && al > 0)
                    stroke(g, run(26, (u) => limb(u, z), q), fat, RED, al);
                const c = both(over(t, CORD)), e0 = limb(0, z), e1 = limb(1, z);
                if (c > 0 && al > 0) {
                    const mid = ([t < LOOSE ? Math.min(pull, e0[0]) : e0[0] + jolt(t, LOOSE, 90, 9) * 7 * k, 0]), f = (u) => (u < .5 ? [mix(e0[0], mid[0], u * 2), mix(e0[1], mid[1], u * 2)] : [mix(mid[0], e1[0], u * 2 - 1), mix(mid[1], e1[1], u * 2 - 1)]);
                    stroke(g, run(18, f, c), () => 1.15 * k, RED, al);
                }
                const n = both(over(t, ARROW)), LA = 74 * k;
                if (n > 0 && t < HIT) {
                    const x0 = t < LOOSE ? Math.min(pull, limb(0, z)[0]) : mix(pull, D - LA, inn(part(t, LOOSE, HIT), 1.2)), A = (u) => ([x0 + LA * u, 0]);
                    if (t > LOOSE) {
                        const l = g.createLinearGradient(x0 - LA * 1.4, 0, x0, 0);
                        l.addColorStop(0, 'rgba(212, 58, 38, 0)');
                        l.addColorStop(1, 'rgba(212, 58, 38, .6)');
                        g.fillStyle = l;
                        g.beginPath();
                        g.moveTo(x0, -2.6 * k);
                        g.lineTo(x0, 2.6 * k);
                        g.lineTo(x0 - LA * 1.4, 0);
                        g.closePath();
                        g.fill();
                    }
                    stroke(g, run(16, A, n), (u) => mix(3.4, 1.2, Math.min(1, u * 1.6)) * k, RED);
                    if (n > .92) {
                        stroke(g, [[x0 + LA - 13 * k, -7 * k], [x0 + LA - 5 * k, -2.4 * k], [x0 + LA + 4 * k, 0]], () => 2 * k, RED);
                        stroke(g, [[x0 + LA - 13 * k, 7 * k], [x0 + LA - 5 * k, 2.4 * k], [x0 + LA + 4 * k, 0]], () => 2 * k, RED);
                    }
                }
                const act = t < BOW[1] ? limb(q, z) : t < CORD[0] ? null : t < CORD[1] ? [e0[0], mix(e0[1], e1[1], c)] : t < ARROW[0] ? null : t < ARROW[1] ? [pull + LA * n, 0] : null;
                const jump = (A, B, u) => ([mix(A[0], B[0], both(u)) + Math.sin(u * Math.PI) * 12 * k, mix(A[1], B[1], both(u))]), at0 = act || (t < CORD[0] ? jump(limb(1, 0), limb(0, 0), part(t, BOW[1], CORD[0])) : t < ARROW[0] ? jump(limb(1, 0), [pull, 0], part(t, CORD[1], ARROW[0])) : null);
                const inn1 = part(t, 10, BOW[0]), gone = part(t, ARROW[1], ARROW[1] + 130);
                if (gone < 1) {
                    const [x, y] = (at0 || [pull + LA, 0]), h = (1 - inn1) * 40 * k + gone * 60 * k;
                    g.save();
                    g.globalAlpha = Math.min(inn1 * 1.4, 1) * (1 - gone);
                    at(g, x - h * .5, y - h, -a + (C >= 0 ? 2.35 : .8), 1, 1, () => { brush(g, s); g.translate(-s * 3.1, 0); hand(g, s * .82, { ext: [.35, .3, .1, .1], thumb: .3, arm: 6, fade: true }); });
                    g.restore();
                }
            });
            if (off > 0 && off < 1 && t < LOOSE + 330)
                for (let i = times(2.4); i--;) {
                    const [x, y] = limb(rnd(0, 1), 0);
                    F.dot('s', bx + C * x - N * y, by + N * x + C * y, rnd(-30, 30), rnd(0, 60), { ramp: [[.6, RED[0]], [1, RED[1]]], r: rnd(.8, 1.8), life: rnd(.3, .5), fall: 360 });
                }
            const s1 = t - HIT;
            if (s1 > 0) {
                const dry = part(t, END - 260, END - 80);
                g.save();
                g.beginPath();
                g.roundRect(p.l, p.t, p.w, p.h, 9);
                g.clip();
                g.translate(p.x, p.y);
                for (const d of drops) {
                    const o = out(part(s1, d.at, d.at + 70), 2), r = d.r * o * (1 - dry), low = inn(part(s1, 120, 430), 1.5) * d.run * 24 * k;
                    if (r <= .2)
                        continue;
                    g.beginPath();
                    g.arc(d.x, d.y, r, 0, TAU);
                    g.fillStyle = RED[0];
                    g.fill();
                    if (low > 1) {
                        g.beginPath();
                        g.moveTo(d.x - r * .5, d.y);
                        g.lineTo(d.x, d.y + low + r);
                        g.lineTo(d.x + r * .5, d.y);
                        g.closePath();
                        g.fill();
                        g.beginPath();
                        g.arc(d.x, d.y + low + r * .4, r * .6, 0, TAU);
                        g.fill();
                    }
                    g.beginPath();
                    g.arc(d.x - r * .3, d.y - r * .3, r * .24, 0, TAU);
                    g.fillStyle = RED[2];
                    g.fill();
                }
                g.restore();
            }
            if (!hit && t >= HIT) {
                hit = true;
                const x = bx + C * D, y = by + N * D;
                thump(w, p, 8, me);
                for (let i = 34; i--;) {
                    const b = a + rnd(-1, 1) + (i % 4 ? 0 : Math.PI), q = rnd(70, 430);
                    F.dot('s', x, y, Math.cos(b) * q, Math.sin(b) * q, { ramp: [[.5, RED[2]], [.8, RED[0]], [1, RED[1]]], r: rnd(.8, 2.6), life: rnd(.25, .5), fall: 420 });
                }
            }
        } };
});
export const WAYS = {
    'hour-of-reaping': [reaping, 1660], 'drunken-technique': [drunken, 1640], 'redirect-attack': [redirect, 1060], 'drunkards-luck': [luckyDrunk, 1460], 'agile-parry': [agileParry, 1360], 'kenseis-shot': [kenseiShot, 1520],
};
