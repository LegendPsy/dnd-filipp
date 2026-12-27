// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/cleric.js
import { both, clamp, inn, mix, out, part, press, rnd, shove, warm } from '../kit.js';
import { above, beyond, burst, dust, glide, near, once, over, pose, rest, ride, rim, rival, swell } from './sorcerer-craft.js';
import { spring } from './sorcerer-draw.js';
import { sword } from './cantrips-draw.js';
import { often, timed, times } from './circle1-draw.js';
import { hand } from './rogue-draw.js';
import { rune } from './spells2c-draw.js';
import { rope } from './spells1b-draw.js';
import { face, stand, tinted } from './meta-draw.js';
import { card } from '../ways.js';
import { at, colt, cord, drawer, gem, glare, hash, leaf, lightHand, mirror, tassel, TAU } from './cleric-draw.js';
import { DOMAINS, DOMAIN_GUARDS, DOMAIN_HOLDS } from './cleric-domains.js';
const bridle = timed((w) => {
    const { S, F, lo, hi: g, me, k, view: v } = w, THROW = 440, CATCH = 720, JERK = [780, 960, 1130], IN = 1250, HIT = 1520, done = once(), side = me.x < v.x ? 1 : -1;
    const inside = (x, y) => ([clamp(x, v.l + 26 * k, v.l + v.w - 26 * k), clamp(y, v.t + 28 * k, v.t + v.h - 28 * k)]), rx = me.w * .5 + 52 * k, ry = me.h * .5 + 62 * k;
    const run = glide(([[me.x, me.y], ...[[.7, -.9], [1.05, .1], [.35, 1], [-.75, .85], [-1.1, -.2], [-.3, -1.1], [.95, -.75]].map(([x, y]) => inside(me.x + side * x * rx, me.y + y * ry))])), end = run(1);
    const pos = (t) => { if (t < CATCH)
        return run(both(part(t, 30, CATCH)) ** .9); const q = part(t, CATCH, IN), a = Math.sin(q * 3 * Math.PI) * (1 - q * .55), z = 1 - .5 * inn(part(t, IN, HIT - 40), 1.7) * 2; return [me.x + (end[0] - me.x) * (1 + .28 * Math.abs(a)) * z + a * 26 * k * z, me.y + (end[1] - me.y) * (1 + .24 * Math.abs(a)) * z + Math.abs(a) * 8 * k * z]; };
    return { ms: HIT + 200, begin() { press(S, me.el, .9); burst(w, me.x, me.t, 16, 'gold', 260); }, step(t) {
            const [x, y] = pos(t), body = 1 - inn(part(t, IN + 60, HIT - 60), 1.5);
            if (t > THROW && t < HIT) {
                const fly = out(part(t, THROW, CATCH), 1.5), ex = mix(me.x, x, fly), ey = mix(me.y, y, fly), sag = (1 - part(t, CATCH - 60, CATCH + 40)) * 26 * k + 7 * k * Math.abs(Math.sin(t / 60)) * (1 - part(t, CATCH, IN)), r = mix(20, 11, part(t, CATCH - 30, CATCH + 60)) * k * (.3 + .7 * body), n = Array.from({ length: 13 }, (_, i) => { const q = i / 12; return [mix(me.x, ex, q), mix(me.y, ey, q) + Math.sin(q * Math.PI) * sag + Math.sin(q * 11 - t / 45) * 5 * k * (1 - fly)]; });
                rope(lo, n, 4 * k);
                at(g, ex, ey, Math.atan2(ey - me.y, ex - me.x) + .5, 1, .5, () => rope(g, Array.from({ length: 15 }, (_, i) => [Math.cos(i / 14 * TAU) * r, Math.sin(i / 14 * TAU) * r]), 3.6 * k));
            }
            if (body > .04 && t < HIT) {
                const step = t < CATCH ? 13 : 9, pts = ([]);
                for (let i = 20; i >= 0; i--) {
                    const q = Math.max(0, t - i * step);
                    pts.push(pos(q));
                }
                F.light(lo, x, y, 74 * k, .34 * body, '255, 206, 110');
                g.save();
                g.globalAlpha = Math.min(1, t / 70);
                colt(g, pts, 15 * k * (.35 + .65 * body), t, t > CATCH ? Math.abs(Math.sin(part(t, CATCH, IN) * 3 * Math.PI)) : .2);
                g.restore();
                if (often(.7))
                    F.spark(x, y, rnd(-70, 70), rnd(-60, 60), 'gold', { fall: 60, life: rnd(.3, .6) });
            }
            if (t > THROW)
                done('throw', () => S.move(me.el, [{ transform: 'none' }, { transform: `rotate(${-side * 4}deg) scale(1.03)`, offset: .3 }, { transform: `rotate(${side * 3}deg)`, offset: .6 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }));
            JERK.forEach((T, i) => { if (t >= T)
                done(`j${i}`, () => { const L = Math.hypot(end[0] - me.x, end[1] - me.y) || 1, f = (11 - i * 3) * k; S.move(me.el, [{ transform: 'none' }, { transform: pose((end[0] - me.x) / L * f, (end[1] - me.y) / L * f, side * (3 - i)), offset: .3 }, { transform: 'none' }], { duration: 170, easing: 'ease-out' }); burst(w, x, y, 8, 'gold', 150); }); });
            const q = part(t, IN + 40, HIT), z = t < HIT ? out(q, 2) * 1.5 * (1 - .35 * part(t, HIT - 110, HIT)) : Math.max(0, 1 - part(t, HIT + 60, HIT + 190));
            if (q > 0 && z > .02)
                at(g, t < HIT ? x : me.x, t < HIT ? y : me.y, (1 - q) * 5, z, z, () => gem(g, 11 * k, t < HIT ? q : 1));
            if (t >= HIT)
                done('hit', () => { press(S, me.el, 1.2); warm(S, me.el); shove(S, me, { push: 8, far: 130, list: rest(w) }); burst(w, me.x, me.y, 26, 'gold', 300); });
        } };
});
const plea = (sure) => timed((w) => {
    const { S, F, lo, hi: g, me, k, view: v, opts: o } = w, known = sure || !!(o === null || o === void 0 ? void 0 : o.total), yes = sure || (known && o.total <= (o.lv || []).filter((c) => c === 'cleric').length), PULL = [330, 590, 850], ANS = 1120, TOUCH = 1420, OFF = 1660, done = once(), top = v.t - 40 * k, hold = me.t - 5 * k, card0 = stand(w), waves = near(w, 1600).map(({ p, d }) => ({ p, T: TOUCH + 30 + d * .62 / w.f }));
    const dy = (t) => { let y = -14 * k * out(part(t, 130, 240), 2); for (const T of PULL) {
        const s = t - T;
        if (s > -90)
            y += 19 * k * (s < 0 ? -.5 * both(1 + s / 90) : Math.exp(-s / 120) * Math.cos(s / 44) - .0) * (s < 0 ? 1 : 1);
    } const F0 = yes ? ANS - 60 : ANS - 40; return mix(y, 0, inn(part(t, F0, F0 + 110), 1.8)); };
    return { ms: yes ? OFF + 420 : ANS + (known ? 640 : 340), begin() { card0.take(); }, step(t) {
            const come = out(part(t, 0, 170), 2.4), y = dy(t), up = inn(part(t, ANS - 40, ANS + 170), 1.7), let1 = !yes && known, end = hold + y + 2 * k;
            if (!let1 || t < ANS) {
                const y1 = mix(top - 60, end, come) - up * (end - top + 80), sway = Math.sin(t / 90) * 3 * k * (1 - part(t, 120, 300));
                cord(lo, Array.from({ length: 14 }, (_, i) => { const q = i / 13; return ([me.x + Math.sin(q * 5 + t / 60) * sway * q, mix(top - 80, y1, q)]); }), 5 * k);
                at(g, me.x, y1 - 4 * k, 0, 1, 1, () => tassel(g, 20 * k, Math.sin(t / 80) * .2 * (1 + up)));
            }
            else {
                const q = part(t, ANS, ANS + 330), n = 26, pts = (Array.from({ length: n }, (_, i) => { const u = i / (n - 1), z = clamp(q * 1.6 - (1 - u) * .55), f = inn(z, 1.8), ex = me.x + Math.sin(u * 17) * me.w * .3 * (1 - u * .35), ey = me.t - 4 * k - (1 - u) * 13 * k + Math.cos(u * 17) * 5 * k; return [mix(me.x, ex, f), mix(mix(top - 160 * k, end, u), ey, f)]; })), gone = part(t, ANS + 380, ANS + 580);
                g.save();
                g.globalAlpha = 1 - gone;
                cord(g, pts, 5 * k);
                g.restore();
                if (q >= .9)
                    done('fall', () => { press(S, me.el, .7); for (const i of [2, 8, 14, 20, 25])
                        burst(w, pts[i][0], pts[i][1], 3, 'gold', 60); });
                if (gone > 0 && gone < 1)
                    for (let i = times(3); i--;) {
                        const p = pts[(Math.random() * n) | 0];
                        F.spark(p[0], p[1], rnd(-20, 20), rnd(-10, 30), 'gold', { fall: 90, life: rnd(.3, .6) });
                    }
            }
            if (t < ANS + 90 && !card0.home)
                face(g, card0.img, me, { y, r: Math.sin(t / 120) * 1.6 * (1 - part(t, ANS - 60, ANS)), sy: 1 + .04 * Math.sin(t / 44) });
            else
                card0.back(() => { press(S, me.el, .8); dust(w, me.x, me.t + me.h, me.w, 14); });
            PULL.forEach((T, i) => { if (t >= T)
                done(`p${i}`, () => { shove(S, { x: me.x, y: v.t }, { push: 5 + i * 2, far: 260 * w.f, list: rest(w) }); for (let j = 8; j--;)
                    F.spark(me.x + rnd(-40, 40) * k, v.t + 2, rnd(-60, 60), rnd(20, 90), 'gold', { fall: 220, life: rnd(.4, .8) }); }); });
            if (yes && t > ANS) {
                const down = out(part(t, ANS, TOUCH), 2.6), leave = inn(part(t, OFF, OFF + 380), 2), s = 12 * k, y1 = mix(v.t - 20 * k, me.t + 3 * k, down) - leave * (me.t - v.t + 420 * k) - Math.sin(part(t, TOUCH, OFF) * Math.PI) * 3 * k;
                F.light(lo, me.x, y1, 130 * k, .3 * down * (1 - leave), '255, 222, 150');
                at(g, me.x + (1 - down) * 40 * k, y1, .06 * Math.sin(t / 300), me.x < v.x ? 1 : -1, 1, () => lightHand(g, s, Math.min(1, down * 1.6), t));
                if (t >= TOUCH) {
                    done('touch', () => { press(S, me.el, 1.5); warm(S, me.el); burst(w, me.x, me.t, 34, 'gold', 320); });
                    const q = part(t, TOUCH, OFF + 260), R = out(q, 1.5) * Math.hypot(v.w, v.h);
                    if (q < 1)
                        for (const [lw, c] of ([[11, `rgba(255, 190, 90, ${.22 * (1 - q)})`], [2.6, `rgba(255, 246, 214, ${.95 * (1 - q)})`]])) {
                            lo.strokeStyle = c;
                            lo.lineWidth = lw * k;
                            lo.beginPath();
                            lo.ellipse(me.x, me.t, R, R * .82, 0, 0, TAU);
                            lo.stroke();
                        }
                    for (const x of waves)
                        if (t >= x.T)
                            done(`w${x.p.l | 0},${x.p.t | 0}`, () => { S.move(x.p.el, [{ transform: 'none', filter: 'none' }, { transform: 'translateY(-5px) scale(1.02)', filter: 'brightness(1.5) sepia(.3)', offset: .3 }, { transform: 'none', filter: 'none' }], { duration: 420, easing: 'ease-out' }); });
                }
            }
        } };
});
const ages = timed((w) => {
    const { S, F, lo, hi: g, me, k, view: v } = w, OPEN = 280, FIND = 900, TAKE = 1000, HIT = 1440, SHUT = 1640, done = once(), down = me.t + me.h + 104 * k < v.t + v.h ? 1 : -1, W = Math.min(me.w * .44, 86 * k), D = 78 * k, H = 40 * k, N = 9, PICK = 2, edge = down > 0 ? me.t + me.h : me.t, below = w.list.filter((p) => p.el !== me.el && card(p) && Math.abs(p.x - me.x) < me.w * .5 + W && (p.y - me.y) * down > 0 && Math.abs(p.y - me.y) < me.h + D + 20 * k);
    const slide = (t) => out(part(t, 0, OPEN), 2.4) * (1 - inn(part(t, HIT + 40, SHUT), 2)), eras = Array.from({ length: N }, (_, i) => 3 - Math.min(3, Math.floor((N - 1 - i) / 2.3))), spot = (i) => D * (i + .7) / N;
    return { ms: SHUT + 160, begin() { for (const p of below)
            ride(w, p.el, 0, SHUT, (t) => ({ transform: `translateY(${(down * 9 * k * slide(t)).toFixed(1)}px) scale(${1 - .03 * slide(t)})` })); press(S, me.el, .6); }, step(t) {
            const q = slide(t), far = D * q;
            if (q > .01) {
                lo.save();
                lo.beginPath();
                lo.rect(me.x - W - 40, down > 0 ? edge - 3 : edge - D - H * 2, W * 2 + 80, D + H * 2 + 60 * k);
                lo.clip();
                const box = down > 0 ? edge - 6 : edge - far;
                lo.beginPath();
                lo.roundRect(me.x - W, box, W * 2, far + 6, 4);
                lo.fillStyle = '#2b1a10';
                lo.fill();
                lo.strokeStyle = '#7a4d28';
                lo.lineWidth = 3 * k;
                lo.stroke();
                for (let i = 0; i < N; i++) {
                    const j = down > 0 ? i : N - 1 - i, y = edge + (down > 0 ? far - spot(N - 1 - j) * q : -far + spot(j) * q);
                    if (j === PICK && t > TAKE)
                        continue;
                    const T = OPEN + 40 + (N - 1 - j) * (FIND - OPEN - 80) / N, f = both(part(t, T, T + 130)), lean = mix(.9, -.55, f), rise = j === PICK ? spring(part(t, FIND, TAKE)) * 16 * k : 0;
                    at(lo, me.x + Math.sin(j * 5) * 2 * k, y + 13 * k - rise, 0, 1 - .02 * (N - j), Math.max(.12, Math.cos(lean)), () => leaf(lo, W * .84, H, eras[j], j, j === PICK ? part(t, FIND, TAKE) : 0));
                    if (f > .3 && f < .7 && often(.5))
                        F.puff('dust', me.x + rnd(-W, W) * .7, y - H * .4, rnd(-20, 20), rnd(-40, -5), 3, 8 * k, .35, { a: .5 });
                }
                at(lo, me.x, down > 0 ? edge + far - 4 * k : edge - far - 20 * k, 0, 1, 1, () => drawer(lo, W + 5 * k, 25 * k));
                lo.restore();
            }
            if (t > TAKE && t < HIT) {
                const u = part(t, TAKE, HIT), y0 = edge + down * (D * .72), [x, y] = glide(([[me.x, y0], [me.x + 30 * k, mix(y0, me.y, .35) - 14 * k], [me.x + 6 * k, me.t - Math.min(48 * k, above(w, 54 * k))], [me.x, me.y]]))(both(u)), spin = u * TAU * 1.5, z = mix(1, 1.16, Math.sin(u * Math.PI)) * (1 - .55 * inn(part(u, .8, 1), 2));
                F.light(lo, x, y, 60 * k, .4, '150, 220, 255');
                at(g, x, y + H * .5 * z, Math.sin(u * 5) * .16, z * Math.max(.08, Math.abs(Math.cos(spin))), z, () => leaf(g, W * .84, H * 1.1, u < .34 ? eras[PICK] : u < .55 ? 2 : 3, PICK, 1));
                if (often(.8))
                    F.spark(x + rnd(-20, 20), y, rnd(-30, 30), rnd(-10, 50), 'paper', { fall: 140, life: rnd(.3, .6) });
            }
            if (t >= HIT)
                done('hit', () => { press(S, me.el, 1.1); warm(S, me.el); burst(w, me.x, me.y, 22, 'ice', 240); });
            if (t >= SHUT)
                done('shut', () => { S.move(me.el, [{ transform: 'none' }, { transform: `translateY(${-down * 5}px)`, offset: .3 }, { transform: 'none' }], { duration: 170, easing: 'ease-out' }); dust(w, me.x, edge, W * 2, 12); });
        } };
});
const readThoughts = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, p = rival(w, 150 * k), GO = 330, END = 1360, HIT = 1500, done = once(), rows = clamp(Math.round(p.h / (17 * k)), 2, 4), alone = p.el === me.el;
    const dx = me.x - p.x, dy = me.y - p.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, way = glide(([[p.x, p.y], [p.x + dx * .22 + nx * 24 * k, p.y + dy * .22 + ny * 24 * k], [p.x + dx * .6 - nx * 22 * k, p.y + dy * .6 - ny * 22 * k], [me.x, me.y]])), D = Math.max(L * 1.12, 1), step = 15 * k;
    const pulled = (t) => { const a = both(part(t, GO, 700)) * .5, hold = -.05 * Math.sin(part(t, 700, 900) * Math.PI), b = inn(part(t, 860, END), 1.5) * .5; return a + hold + b; };
    return { ms: HIT + 200, begin() {
            ride(w, me.el, GO, END, (t) => ({ transform: pose(Math.sin(t / 60) * 1.5, 0, Math.sin(t / 75) * 2.6) }));
            if (!alone)
                ride(w, p.el, 120, END, (t) => { const f = part(t, 640, 760) * (1 - part(t, 860, 930)), s = part(t, 120, GO); return { transform: pose(dx / L * (5 * s + 9 * f * Math.sin(t / 22) * .3 + 7 * f) * k, dy / L * (5 * s + 7 * f) * k, Math.sin(t / 26) * (1 + 1.6 * f)) }; }, 40);
        }, step(t) {
            const q = pulled(t), show = out(part(t, 0, 200), 2), seen = show * (1 - part(t, HIT - 60, HIT)), total = rows * p.w * .8;
            if (seen <= 0 && t > HIT + 60)
                return;
            let left = total * (1 - q);
            g.save();
            g.beginPath();
            g.roundRect(p.l + 1, p.t + 1, p.w - 2, p.h - 2, 9);
            g.clip();
            g.fillStyle = `rgba(20, 16, 44, ${.5 * seen * (1 - q * .7)})`;
            g.fillRect(p.l, p.t, p.w, p.h);
            g.globalAlpha = seen;
            for (let r = 0; r < rows && left > 0; r++) {
                const len = Math.min(left, p.w * .8), y = p.t + p.h * (r + .5) / rows;
                left -= len;
                const n = Math.floor(len / (18 * k));
                for (let i = 0; i < n; i++)
                    at(g, p.l + p.w * .1 + (i + .5) * 18 * k * show, y + Math.sin(t / 120 + i) * .8, 0, 1, 1, () => rune(g, r * 5 + i, 4.6 * k, '#cfe8ff', '#1f2c5c'));
            }
            g.restore();
            if (t > GO && t < HIT && !alone) {
                const a = Math.min(1, (t - GO) / 260), head = out(a, 1.4), tail = part(t, END, HIT), run = q * D * 4.2;
                g.lineCap = 'round';
                const pts = ([]);
                for (let i = 0; i <= 26; i++)
                    pts.push(way(mix(tail, head, i / 26)));
                for (const [lw, c] of ([[4.4 * k, 'rgba(24, 30, 80, .7)'], [1.7 * k, '#b9dcff']])) {
                    g.strokeStyle = c;
                    g.lineWidth = lw;
                    g.beginPath();
                    for (const [x, y] of pts)
                        g.lineTo(x, y);
                    g.stroke();
                }
                const n = Math.floor(D / step);
                for (let i = 0; i < n; i++) {
                    const u = ((i * step + run) % D) / D;
                    if (u > head || u < tail)
                        continue;
                    const [x, y] = way(u), [x1, y1] = way(Math.min(1, u + .02)), [x0, y0] = way(Math.max(0, u - .02)), z = clamp(u * 7) * clamp((1 - u) * 6);
                    let b = Math.atan2(y1 - y0, x1 - x0);
                    if (Math.cos(b) < 0)
                        b += Math.PI;
                    if (z > .1)
                        at(g, x, y, b, z, z, () => rune(g, (i * 7 + 3) % 11, 5.6 * k, '#eaf6ff', '#1f2c5c'));
                }
                if (often(.4))
                    F.spark(me.x + rnd(-.4, .4) * me.w, me.y, rnd(-40, 40), rnd(-60, 10), 'ice', { fall: 40, life: rnd(.3, .5) });
            }
            F.light(lo, me.x, me.y, 90 * k, .3 * swell(t, GO, 700, END, HIT + 160), '150, 200, 255');
            if (t >= END)
                done('free', () => { if (!alone)
                    S.move(p.el, [{ transform: 'none' }, { transform: pose(-dx / L * 10 * k, -dy / L * 10 * k, 4), offset: .2 }, { transform: pose(dx / L * 3 * k, 0, -2), offset: .55 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' }); });
            if (t >= HIT)
                done('hit', () => { press(S, me.el, 1); warm(S, me.el); burst(w, me.x, me.y, 18, 'ice', 210); });
        } };
});
const OWNERS = [{ c: ['#3a2f1e', '#c9b78f', '#fff4d6', '#8f7a4c'], s: 25, a: -2.35 }, { c: ['#4a3216', '#dbb787', '#fff0d2', '#7a4a24'], s: 21, a: .62 }, { c: ['#5a3a1c', '#f0cfa0', '#fff8e6', '#b98a52'], s: 14, a: 2.45 }];
const visions = timed((w) => {
    const { S, F, lo, hi: g, me, k, view: v } = w, T = [40, 470, 890], STAY = 520, END = 1440, card0 = stand(w), done = once();
    let old = [];
    const pull = OWNERS.map((o) => { const s = me.y < v.y ? 1 : -1; return { x: Math.cos(o.a) * 20 * k, y: Math.sin(o.a) * s * 15 * k, a: o.a * s }; });
    const shift = (t) => { let [x, y, r] = [0, 0, 0]; pull.forEach((p, i) => { const q = both(part(t, T[i] + 170, T[i] + 360)); x = mix(x, p.x, q); y = mix(y, p.y, q); r = mix(r, (i % 2 ? 7 : -7) * (1 - i * .2), q); }); const h = both(part(t, END - 210, END)); return { x: mix(x, 0, h), y: mix(y, 0, h), r: mix(r, 0, h) }; };
    return { ms: END + 60, begin() { card0.take(); old = [.3, .55, .8].map((a) => tinted(card0.img, '206, 160, 92', a)); }, step(t, o) {
            if (t < END - 100)
                for (let i = times(1.4 * w.f); i--;) {
                    const a = rnd(0, TAU), R = rnd(90, 230) * k, s = F.spark(me.x + Math.cos(a) * R, me.y + Math.sin(a) * R, -Math.sin(a) * 60, Math.cos(a) * 60, 'gold', { life: rnd(.5, .9), fall: 0, len: .012, r: rnd(.7, 1.9) });
                    s.to = { x: me.x, y: me.y, k: 34 };
                }
            const s = shift(t);
            F.light(lo, me.x + s.x, me.y + s.y, 130 * k, .26 * swell(t, 0, 300, END - 200, END + 60), '232, 188, 116');
            if (t < END) {
                const i = t < T[1] + 170 ? 0 : t < T[2] + 170 ? 1 : 2, back = part(t, END - 260, END);
                lo.save();
                lo.restore();
                face(g, card0.img, me, s);
                if (old[i])
                    face(g, old[i], me, { ...s, a: (i ? 1 : part(t, T[0] + 150, T[0] + 330)) * (1 - back) });
            }
            else
                card0.back(() => { press(S, me.el, .9); warm(S, me.el); dust(w, me.x, me.t + me.h, me.w, 12); });
            OWNERS.forEach((h, i) => {
                const come = out(part(t, T[i], T[i] + 190), 2.2), go = inn(part(t, T[i] + STAY - (i > 1 ? 40 : 0), T[i] + STAY + 180), 1.8), al = come * (1 - go);
                if (al <= .02)
                    return;
                const a = pull[i].a, C = Math.cos(a), N = Math.sin(a), rx = me.w * .5, ry = me.h * .5, edge = Math.min(rx / Math.max(.01, Math.abs(C)), ry / Math.max(.01, Math.abs(N))), z = h.s * k, D = edge + z * .9 + ((1 - come) + go) * 130 * k, q = i > 1 ? { x: s.x, y: s.y } : { x: mix(s.x, pull[i].x, part(t, T[i] + 360, T[i] + 440)), y: mix(s.y, pull[i].y, part(t, T[i] + 360, T[i] + 440)) };
                at(g, me.x + q.x + C * D, me.y + q.y + N * D, a + Math.PI, 1, Math.cos(a) > 0 ? -1 : 1, () => hand(g, z, { c: h.c, curl: .5 * part(t, T[i] + 130, T[i] + 220) * (1 - go), arm: 2.6, al: .9 * al }));
                if (come >= 1)
                    done(`h${i}`, () => { burst(w, me.x + C * edge, me.y + N * edge, 9, 'gold', 120); });
            });
            if (o > 0)
                done('in', () => { for (let i = 30; i--;) {
                    const [x, y] = rim(me, i / 30, 4), s = F.spark(x, y, rnd(-40, 40), rnd(-40, 40), 'gold', { life: .7, fall: 0 });
                    s.to = { x: w.c.x, y: w.c.y, k: 60 };
                } });
        } };
});
const preserve = timed((w) => {
    const { S, F, lo, hi: g, me, k, view: v, list } = w, TIP = 260, DONE = 1060, SOAK = 1420, BACK = 1230, done = once(), card0 = stand(w), dir = me.x < v.x ? 1 : -1, up = Math.min(20 * k, above(w, 22 * k)), lip = { x: me.x + dir * me.w * .47, y: me.y + me.h * .2 }, pour = { x: lip.x + dir * 4 * k, y: Math.min(v.t + v.h - 8, me.t + me.h + 6 * k) }, far = Math.max(...[[v.l, v.t], [v.l + v.w, v.t], [v.l, v.t + v.h], [v.l + v.w, v.t + v.h]].map(([x, y]) => Math.hypot(x - pour.x, y - pour.y)));
    const all = list.filter((p) => p.el !== me.el).map((p) => ({ p, T: TIP + 120 + Math.hypot(p.x - pour.x, p.y - pour.y) / far * (DONE - TIP - 260), s: hash(p.l + p.t * 3) * 6 })), R = (t) => far * 1.05 * part(t, TIP + 40, DONE - 120) ** .9;
    return { ms: SOAK + 230, begin() { card0.take(); }, step(t) {
            const a = both(part(t, 40, TIP)) * (1 - both(part(t, BACK - 170, BACK))), r = R(t), dry = both(part(t, DONE + 40, SOAK));
            if (r > 4 && dry < 1)
                w.gaps(lo, () => {
                    const ring = (z0, s) => { for (let i = 0; i <= 64; i++) {
                        const b = i / 64 * TAU, z = z0 * (1 + .05 * Math.sin(b * 5 + t / 130 + s) + .03 * Math.sin(b * 11 - t / 90 + s * 2));
                        lo.lineTo(pour.x + Math.cos(b) * z, pour.y + Math.sin(b) * z);
                    } };
                    lo.beginPath();
                    ring(r, 0);
                    lo.closePath();
                    const l = lo.createRadialGradient(pour.x, pour.y, r * .2, pour.x, pour.y, r * 1.05);
                    l.addColorStop(0, `rgba(70, 170, 104, ${.3 * (1 - dry)})`);
                    l.addColorStop(.8, `rgba(84, 190, 116, ${.36 * (1 - dry)})`);
                    l.addColorStop(1, `rgba(190, 255, 180, ${.85 * (1 - dry)})`);
                    lo.fillStyle = l;
                    lo.fill();
                    lo.lineWidth = 1.5 * k;
                    for (let i = 0; i < 9; i++) {
                        const z = ((i * 58 * k + t * .16 * k) % (522 * k)) * w.f;
                        if (z > r - 10)
                            continue;
                        lo.beginPath();
                        ring(z, i);
                        lo.strokeStyle = `rgba(214, 255, 204, ${.42 * (1 - dry) * Math.min(1, z / 60) * (1 - part(t, BACK, SOAK))})`;
                        lo.stroke();
                    }
                });
            for (const { p, T, s } of all) {
                const q = part(t, T, T + 330);
                if (q <= 0 || dry >= 1)
                    continue;
                const f = .5 * spring(q), y = p.t + p.h * (1 - f), wv = (2.4 * (1 - part(t, T + 300, T + 700)) + .7) * k;
                g.save();
                g.beginPath();
                g.roundRect(p.l + 1, p.t + 1, p.w - 2, p.h - 2, 9);
                g.clip();
                g.globalAlpha = 1 - dry;
                const top = () => { g.beginPath(); for (let i = 0; i <= 10; i++)
                    g.lineTo(p.l + p.w * i / 10, y + Math.sin(i * 1.3 + t / 85 + s) * wv); };
                top();
                g.lineTo(p.l + p.w, p.t + p.h);
                g.lineTo(p.l, p.t + p.h);
                g.closePath();
                const l = g.createLinearGradient(0, y, 0, p.t + p.h);
                l.addColorStop(0, 'rgba(150, 240, 160, .42)');
                l.addColorStop(1, 'rgba(60, 160, 96, .5)');
                g.fillStyle = l;
                g.fill();
                top();
                g.strokeStyle = 'rgba(238, 255, 214, .95)';
                g.lineWidth = 1.7 * k;
                g.stroke();
                g.restore();
                if (q >= 1)
                    done(`f${p.l | 0},${p.t | 0}`, () => S.move(p.el, [{ transform: 'none' }, { transform: 'translateY(-3px)', offset: .35 }, { transform: 'none' }], { duration: 240, easing: 'ease-out' }));
                if (dry > 0 && often(.08))
                    F.spark(rnd(p.l, p.l + p.w), rnd(y, p.t + p.h), 0, rnd(-60, -20), 'heal', { fall: -30, life: rnd(.4, .8) });
            }
            if (t < BACK) {
                const x = lip.x, y = lip.y - up * a * .5, st = a * part(t, TIP - 60, TIP + 30) * (1 - part(t, BACK - 260, BACK - 150));
                if (st > .05) {
                    const y1 = pour.y, W = (6.4 + 1.4 * Math.sin(t / 46)) * k * st;
                    g.beginPath();
                    g.moveTo(x - W * .6, y);
                    g.quadraticCurveTo(x + dir * W, mix(y, y1, .5), x - W, y1);
                    g.lineTo(x + W * 1.6, y1);
                    g.quadraticCurveTo(x + dir * W * 2.4, mix(y, y1, .5), x + W * .8, y);
                    g.closePath();
                    const l = g.createLinearGradient(x - W, 0, x + W * 1.4, 0);
                    l.addColorStop(0, '#4fae72');
                    l.addColorStop(.4, '#efffd8');
                    l.addColorStop(1, '#7ddc8c');
                    g.fillStyle = l;
                    g.fill();
                    for (let i = times(1.4); i--;)
                        F.spark(x + rnd(-6, 8) * k, y1, rnd(-110, 110), rnd(-120, -20), 'heal', { life: rnd(.25, .5) });
                }
                face(g, card0.img, me, { x: -dir * 6 * k * a, y: -up * a, r: dir * 17 * a, sx: 1 + .02 * a });
            }
            else
                card0.back(() => { press(S, me.el, .8); });
            if (t >= DONE + 60)
                done('glow', () => { for (const { p } of all)
                    warm(S, p.el, 0); });
        } };
});
function blinded(w, goal, HIT, gap) {
    const { F, lo, hi: g, k, view: v } = w, [x0, y0] = beyond({ ...w, me: goal }, 90 * k), a0 = Math.atan2(goal.y - y0, goal.x - x0), L = 74 * k, s = goal.x < v.x ? 1 : -1, stop = [goal.x - Math.cos(a0) * gap, goal.y - Math.sin(a0) * gap];
    const miss = glide(([[stop[0], stop[1]], [stop[0] + s * 34 * k, stop[1] - 20 * k], [stop[0] + s * 96 * k, stop[1] + 16 * k], [s > 0 ? v.l + v.w + 130 * k : v.l - 130 * k, stop[1] + 150 * k]]));
    return { a0, stop, draw(t) {
            if (t > HIT + 520)
                return;
            let x, y, a;
            if (t < HIT) {
                const q = inn(part(t, 0, HIT), 1.7);
                x = mix(x0, stop[0], q);
                y = mix(y0, stop[1], q);
                a = a0;
            }
            else {
                const q = inn(part(t, HIT, HIT + 520), 1.5);
                [x, y] = miss(q);
                a = a0 + s * q * 5 + Math.sin((t - HIT) / 34) * .5 * (1 - q);
            }
            if (t < HIT) {
                lo.strokeStyle = 'rgba(214, 226, 246, .5)';
                lo.lineWidth = 3 * k;
                lo.beginPath();
                lo.moveTo(x - Math.cos(a) * L * 1.2, y - Math.sin(a) * L * 1.2);
                lo.lineTo(x - Math.cos(a) * L * 2.6, y - Math.sin(a) * L * 2.6);
                lo.stroke();
            }
            at(g, x, y, a, 1, 1, () => { g.translate(-L, 0); g.beginPath(); g.roundRect(-22 * k, -3.4 * k, 22 * k, 6.8 * k, 3); g.fillStyle = '#4a2f22'; g.fill(); g.strokeStyle = '#17141f'; g.lineWidth = 1.4; g.stroke(); sword(g, L, 6 * k); g.beginPath(); g.roundRect(-4 * k, -14 * k, 7 * k, 28 * k, 3); g.fillStyle = '#c9a052'; g.fill(); g.stroke(); });
            if (t > HIT && t < HIT + 240 && often(.7))
                F.spark(x, y, rnd(-90, 90), rnd(-90, 90), 'steel', { life: rnd(.2, .4) });
        } };
}
const wardingFlare = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, TURN = 170, HIT = 400, done = once(), card0 = stand(w), steel = blinded(w, me, HIT, me.h * .5 + 34 * k), [ex, ey] = [me.x - Math.cos(steel.a0) * me.h * .4, me.y - Math.sin(steel.a0) * me.h * .4];
    let lit = null;
    return { ms: 1120, begin() { card0.take(); lit = tinted(card0.img, '255, 244, 206', .75); }, step(t) {
            steel.draw(t);
            const flip = both(part(t, TURN, HIT - 20)), back = both(part(t, 640, 860)), c = Math.cos(flip * Math.PI) * (1 - back) + back, z = Math.max(.05, Math.abs(c)) * (back > 0 && back < 1 ? 1 : 1), kick = Math.exp(-Math.max(0, t - HIT) / 110) * (t > HIT ? 1 : 0), dx = Math.cos(steel.a0) * 9 * k * kick, dy = Math.sin(steel.a0) * 9 * k * kick;
            if (t < 880) {
                face(g, card0.img, me, { x: dx, y: dy, sy: z * (1 + .1 * kick), r: 4 * Math.sin(flip * Math.PI) });
                const m = both(part(t, TURN + 90, HIT)) * (1 - back);
                if (m > 0) {
                    face(g, lit, me, { x: dx, y: dy, sy: z, a: m * .55 });
                    const u = part(t, TURN + 110, HIT + 60);
                    g.save();
                    g.beginPath();
                    g.roundRect(me.l + dx, me.y - me.h * .5 * z + dy, me.w, me.h * z, 9);
                    g.clip();
                    const gx = mix(me.l - 40 * k, me.l + me.w + 40 * k, u);
                    g.fillStyle = 'rgba(255, 255, 255, .85)';
                    g.beginPath();
                    g.moveTo(gx, me.t - 4);
                    g.lineTo(gx + 20 * k, me.t - 4);
                    g.lineTo(gx - 6 * k, me.t + me.h + 4);
                    g.lineTo(gx - 26 * k, me.t + me.h + 4);
                    g.fill();
                    g.restore();
                }
            }
            else
                card0.back();
            if (t >= HIT) {
                done('hit', () => { for (let i = 30; i--;) {
                    const a = steel.a0 + Math.PI + rnd(-.8, .8), s = rnd(120, 520) * k;
                    F.spark(ex, ey, Math.cos(a) * s, Math.sin(a) * s, 'gold', { fall: 40, life: rnd(.2, .5) });
                } shove(S, me, { push: 7, far: 150, list: rest(w) }); });
                const q = part(t, HIT, HIT + 420);
                F.light(lo, ex, ey, 170 * k, .5 * (1 - q) ** 2, '255, 232, 170');
                at(g, ex, ey, .2, 1, 1, () => glare(g, 150 * k, q, 22));
                at(g, ex, ey, 0, 1, 1, () => glare(g, 86 * k, part(t, HIT + 60, HIT + 420), 14, .2));
                if (q < .7) {
                    const a = steel.a0 + Math.PI;
                    for (let i = -2; i <= 2; i++) {
                        const b = a + i * .13, L = 210 * k * out(q * 1.4, 2);
                        g.strokeStyle = `rgba(255, 246, 214, ${.7 * (1 - q / .7) * (1 - Math.abs(i) * .22)})`;
                        g.lineWidth = (3.4 - Math.abs(i)) * k;
                        g.lineCap = 'round';
                        g.beginPath();
                        g.moveTo(ex + Math.cos(b) * 26 * k, ey + Math.sin(b) * 26 * k);
                        g.lineTo(ex + Math.cos(b) * L, ey + Math.sin(b) * L);
                        g.stroke();
                    }
                }
            }
            if (t >= 860)
                done('home', () => press(S, me.el, .6));
        } };
});
const flareForAlly = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, p = rival(w, 150 * k), HIT = 520, BACK = ([820, 1160]), done = once(), steel = blinded(w, p, HIT, p.h * .5 + 66 * k), r = 17 * k, m = [p.x - Math.cos(steel.a0) * (p.h * .5 + 30 * k), p.y - Math.sin(steel.a0) * (p.h * .5 + 30 * k)], go = glide(([[me.x, me.y], [mix(me.x, m[0], .4), Math.min(me.y, m[1]) - 34 * k], [m[0], m[1]]]));
    return { ms: BACK[1] + 180, begin() { S.move(me.el, [{ transform: 'none' }, { transform: 'rotate(-5deg) scale(1.04)', offset: .35 }, { transform: 'rotate(4deg)', offset: .6 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); if (p.el !== me.el)
            S.move(p.el, [{ transform: 'none' }, { transform: 'scale(.93, .9) rotate(-1.5deg)', offset: .5 }, { transform: 'scale(.93, .9) rotate(1.5deg)', offset: .8 }, { transform: 'none' }], { duration: 560, delay: 120 }); }, step(t) {
            steel.draw(t);
            const q = t < BACK[0] ? both(part(t, 90, 420)) : 1 - both(part(t, ...BACK)), [x, y] = go(q), spin = t < BACK[0] ? (1 - part(t, 90, 420)) * 9 : -part(t, ...BACK) * 9, kick = t > HIT ? Math.exp(-(t - HIT) / 90) : 0, C = Math.cos(steel.a0), N = Math.sin(steel.a0);
            if (t >= HIT) {
                const u = part(t, HIT, HIT + 420);
                F.light(lo, x, y, 130 * k, .5 * (1 - u) ** 2, '255, 232, 170');
                at(g, x, y, .1, 1, 1, () => glare(g, 128 * k, u, 20));
                done('hit', () => { for (let i = 26; i--;) {
                    const a = steel.a0 + Math.PI + rnd(-.9, .9), s = rnd(120, 460) * k;
                    F.spark(x, y, Math.cos(a) * s, Math.sin(a) * s, 'gold', { fall: 40, life: rnd(.2, .5) });
                } if (p.el !== me.el)
                    warm(S, p.el, 90); });
            }
            if (t > 80 && t < BACK[1])
                at(g, x + C * 12 * k * kick, y + N * 12 * k * kick, spin + kick * .5, .5 + .5 * Math.min(1, q * 3), .5 + .5 * Math.min(1, q * 3), () => mirror(g, r, t < HIT ? part(t, 400, HIT) * .5 : .5 + .5 * part(t, HIT, HIT + 300)));
            if (t >= BACK[1])
                done('home', () => { press(S, me.el, .8); burst(w, me.x, me.y, 10, 'gold', 140); });
        } };
});
export const WAYS = {
    'harness-divine-power': [bridle, 1740], 'paladin-harness-divine-power': [bridle, 1740], 'divine-intervention': [plea(false), 2100], 'divine-intervention-sure': [plea(true), 2100],
    'knowledge-of-the-ages': [ages, 1820], 'read-thoughts': [readThoughts, 1720], 'preserve-life': [preserve, 1680], 'warding-flare': [wardingFlare, 1140], 'improved-flare': [flareForAlly, 1360],
    ...DOMAINS,
};
export const HOLDS = { 'visions-of-the-past': visions, ...DOMAIN_HOLDS };
export const GUARDS = DOMAIN_GUARDS;
