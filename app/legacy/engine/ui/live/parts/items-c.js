// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/items-c.js
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { shot } from '../shot.js';
import { foe } from '../holds/first.js';
import { tug } from '../holds/world.js';
import { at, bead, beats, blow, burst, cards, dust, dyed, fade, go, gust, hash, hump, jolt, lay, line, often, on, once, poly, run, side, slab, spring, TAU, thingOf, timed, times, twin, wash, wave, wordsOf } from './items-kit.js';
export const bellows = timed((w) => {
    const { S, F, hi: g, me: p, k } = w, T = thingOf(w).tone, tw = twin(w, p), q = foe(w, 120), PUMP = [250, 510, 770], N = 8, a = Math.atan2(q.y - p.y, q.x - p.x), x0 = p.x + Math.cos(a) * p.w * .44, y0 = p.y + Math.sin(a) * p.h * .5, POP = 1130, pop = once();
    const press1 = beats(PUMP.map((b) => b + 90), (i) => { for (let n = 12; n--;) {
        const d = Math.hypot(q.x - x0, q.y - y0), s = d * rnd(3, 5) + 60, b = a + rnd(-.22, .22);
        F.puff(n % 3 ? T.m : 'fog', x0, y0, Math.cos(b) * s, Math.sin(b) * s, 3 * k, rnd(12, 22) * k, rnd(.3, .5), { a: .6 });
    } burst(w, x0, y0, 7, T.spark, 260); tug(S, q.el, 0, 0, 1); shove(S, p, { push: 2 + i, far: 110 * w.f, ms: 160, skip: (e) => e === p.el || e === q.el }); });
    const shut = (t) => .12 * both(part(t, 60, 200)) * (1 - both(part(t, 960, 1080))) + PUMP.reduce((z, b) => z + .34 * out(part(t, b, b + 100), 2) * (1 - both(part(t, b + 100, b + 240))), 0);
    const swell = (t) => PUMP.reduce((z, b, i) => z + .055 * spring(part(t, b + 130, b + 330)) * (i === 2 ? 1.2 : 1), 0) * (1 - out(part(t, POP, POP + 90), 2)) - .07 * jolt(t, POP + 60, 90, 30);
    return { ms: 1400, begin() { tw.take(); go(w, q, PUMP[0], 1390, (t) => ({ sx: 1 + swell(t) * .8, sy: 1 + swell(t) * 1.9, r: Math.sin(t / 30) * 6 * Math.max(0, swell(t) - .1) }), 90); }, step(t) {
            press1(t);
            if (tw.away) {
                const z = shut(t), W = p.w * (1 - z) / N, tilt = Math.min(.62, z * 1.5), pic = (tw.pic), sw = pic.width / N, X0 = p.x - p.w * (1 - z) / 2;
                for (let i = 0; i < N; i++) {
                    const m = i % 2 ? -1 : 1, x = X0 + i * W;
                    g.save();
                    g.transform(1, m * tilt, 0, 1, x, p.y - m * tilt * W / 2);
                    g.drawImage(pic, i * sw, 0, sw, pic.height, 0, -p.h / 2 * (1 + z * .25), W + .6, p.h * (1 + z * .25));
                    if (z > .01) {
                        g.fillStyle = m < 0 ? `rgba(6, 4, 12, ${(z * 1.3).toFixed(3)})` : fade(T.lite, z * .42);
                        g.fillRect(0, -p.h / 2 * (1 + z * .25), W + .6, p.h * (1 + z * .25));
                    }
                    g.restore();
                }
                const mouth = PUMP.reduce((s, b) => s + hump(t, b, b + 190), 0);
                if (mouth > .02)
                    F.light(g, x0, y0, 34 * k * mouth, .8 * mouth, T.rgb);
                if (t > 1110)
                    tw.put(.3);
            }
            const full = clamp(swell(t) * 6);
            if (full > .02) {
                const s = swell(t);
                at(g, q.x, q.y, 0, 1 + s * .8, 1 + s * 1.9, () => { slab(g, q); g.fillStyle = fade(T.mid, .34 * full); g.fill(); g.strokeStyle = fade(T.lite, .9 * full); g.lineWidth = 1.6 + 2 * full; g.stroke(); });
            }
            pop(t >= POP, () => { burst(w, q.x, q.y, 46, T.spark, 460); blow(w, q.x, q.y, 9, T.m, 240, 34 * k); shove(S, q, { push: 13, far: 260 * w.f, ms: 360, skip: (e) => e === q.el }); });
        } };
}, [[0, .5], [900, .45], [1100, .28], [1130, 1], [1250, .8], [1400, .7]]);
export const summon = timed((w) => {
    const { S, F, hi: g, lo, me: p, view: v, k } = w, T = thingOf(w).tone, m = side(w), q = foe(w, 150), P0 = ([clamp(p.x - m * p.w * .1, v.l + 40, v.l + v.w - 40), clamp(p.t + p.h + 74 * k, v.t + 60, v.t + v.h - 30)]), TOSS = [60, 380], STEP = [640, 830, 1010], ON = 1180, UP = 1540, drop = once(), sit = once(), jump = once();
    const steps = STEP.map((T0, i) => { const u = (i + 1) / 4, x = mix(P0[0], q.x, u), y = mix(P0[1], q.t + q.h, u); return { T: T0, x: x + (i % 2 ? 9 : -9) * k, y: y + (i % 2 ? 6 : -4) * k }; });
    const tread = beats(STEP, (i) => { const s = steps[i]; dust(w, s.x, s.y, 13 * k, 9); shove(S, s, { push: 7 + i, far: 150 * w.f, ms: 230, skip: (e) => e === q.el }); });
    const load = (t) => ({ y: 9 * k * (out(part(t, ON, ON + 90), 2) * (1 - out(part(t, UP, UP + 60), 2))) + 1.4 * k * Math.sin((t - ON) / 62) * part(t, ON + 90, ON + 160) * (1 - part(t, UP - 60, UP)) - 9 * k * jolt(t, UP + 40, 80, 26), r: m * 2.4 * out(part(t, ON, ON + 90), 2) * (1 - out(part(t, UP, UP + 60), 2)), sx: 1 + .02 * hump(t, ON, ON + 200), sy: 1 - .09 * hump(t, ON, ON + 160) });
    const smoke = Array.from({ length: 10 }, (_, i) => ({ d: i * 15, x: rnd(-13, 13) }));
    return { ms: 1720, begin() { go(w, q, ON, 1710, load, 60); press(S, p.el, .4); }, step(t) {
            tread(t);
            const u = part(t, TOSS[0], TOSS[1]);
            if (u > 0 && u < 1) {
                const pos = (z) => ([mix(p.x, P0[0], z), mix(p.y, P0[1], z) - Math.sin(z * Math.PI) * 58 * k]), [x, y] = pos(u);
                line(g, run(6, (z) => pos(Math.max(0, u - .2 * (1 - z)))), [[6 * k, fade(T.mid, .3)], [2.4 * k, fade(T.lite, .55)]]);
                bead(g, x, y, 8.5 * k, T);
            }
            if (t > TOSS[1])
                for (const s of smoke)
                    if (t > TOSS[1] + s.d && t < TOSS[1] + s.d + 210 && often(.6))
                        F.puff(hash(s.x) > .4 ? T.m : 'fog', P0[0] + s.x * k, P0[1] - 4, rnd(-22, 22), rnd(-250, -120) * k, 6 * k, rnd(20, 36) * k, rnd(.5, .85), { a: .6 });
            for (const s of steps) {
                const z = part(t, s.T, s.T + 90), f = 1 - both(part(t, 1240, 1560));
                if (z <= 0 || f <= 0)
                    continue;
                lo.save();
                lo.globalAlpha = f;
                at(lo, s.x, s.y, 0, 1, .5, () => { const r = 19 * k * out(z), rim = (d) => { lo.beginPath(); for (let i = 0; i <= 24; i++) {
                    const b = i / 24 * TAU, q = r * (.9 + .16 * hash(i % 24 + s.T)) + d;
                    lo.lineTo(Math.cos(b) * q, Math.sin(b) * q);
                } lo.closePath(); }; rim(0); lo.fillStyle = wash(lo, 0, -r, 0, r, ['rgba(8, 6, 14, .62)', 'rgba(20, 16, 28, .3)', 'rgba(255, 246, 230, .2)']); lo.fill(); lo.save(); lo.beginPath(); lo.rect(-r * 2, r * .1, r * 4, r * 2); lo.clip(); rim(1); lo.strokeStyle = 'rgba(244, 234, 216, .75)'; lo.lineWidth = 2.6 * k; lo.stroke(); lo.restore(); });
                lo.restore();
            }
            drop(t >= TOSS[1], () => { burst(w, P0[0], P0[1], 18, T.spark, 260); blow(w, P0[0], P0[1], 6, T.m, 130, 28 * k); });
            sit(t >= ON, () => { dust(w, q.x, q.t + q.h, q.w * .5, 14); shove(S, q, { push: 11, far: 200 * w.f, ms: 300, skip: (e) => e === q.el }); });
            if ((t > 1270 && t < 1340 || t > 1420 && t < 1490))
                for (let i = times(1.1); i--;)
                    F.puff('fog', q.x + m * q.w * .3, q.t - 6 * k, m * rnd(60, 170), rnd(-22, 6), 3 * k, rnd(14, 24) * k, rnd(.35, .6), { a: .5 });
            jump(t >= UP, () => { dust(w, q.x, q.t + 4, q.w * .45, 14); burst(w, q.x, q.t, 14, T.spark, 260, { fall: -80 }); });
            gust(w, q.x - m * 30 * k, q.t - 6 * k, m > 0 ? -.75 : Math.PI + .75, 230 * k, 54 * k, part(t, UP, UP + 190), '236, 232, 246', 6);
        } };
}, [[0, .55], [380, .7], [640, .5], [1180, .5], [1250, .45], [1540, .4], [1560, 1], [1720, .7]]);
export const chord = timed((w) => {
    const { S, F, hi: g, lo, me: p, k } = w, T = thingOf(w).tone, tw = twin(w, p), s = wordsOf(w), low = /рог|барабан|раков|труб|гонг|лур/i.test(s), high = /колокол|ветв|бубен|свист|флейт|арф|лир|цитр/i.test(s), n = low ? 2 : high ? 4 : 3, om = low ? 21 : high ? 12 : 15, A = Math.min(p.h * .3, 15 * k), HIT = 120, SPEED = .42 * w.f, all = cards(w), hit = once(), bars = Array.from({ length: 4 }, (_, i) => (i + 1) / 5 - .5);
    const amp = (t) => (t < HIT ? 0 : out(part(t, HIT, HIT + 60)) * Math.exp(-(t - HIT) / 420) * (1 - part(t, 1050, 1300)));
    return { ms: 1400, begin() {
            tw.take();
            for (const c of all) {
                const d = Math.hypot(c.x - p.x, c.y - p.y), T0 = HIT + d / SPEED, h = 9 * k * Math.exp(-d / (260 * w.f * k));
                if (T0 < 1000 && h > .6)
                    go(w, c, T0, Math.min(1390, T0 + 460), (t) => ({ y: -h * Math.sin((t - T0) / (om * 3.2)) * Math.exp(-(t - T0) / 170), r: .9 * h / 9 * Math.sin((t - T0) / (om * 3.2) + 1) * Math.exp(-(t - T0) / 170) }), 40);
            }
        }, step(t) {
            const z = amp(t), y = (u) => Math.sin(u * n * Math.PI) * Math.sin((t - HIT) / om) * A * z, dip = 5 * k * hump(t, 0, HIT);
            if (tw.away) {
                g.save();
                g.translate(0, dip);
                wave(g, tw.pic, p, (u) => [y(u), y(u) / A * .34, 1]);
                if (z > .02)
                    for (const b of bars) {
                        const pts = run(28, (u) => ([p.l + p.w * u, p.y + b * p.h * .9 + y(u) + Math.sin(u * Math.PI * (n + 2)) * Math.sin(t / (om * .5) + b * 9) * 4 * k * z]));
                        line(g, pts, [[4 * k * z + 1, fade(T.mid, .4 * z)], [1.5, fade(T.lite, Math.min(1, z * 1.6))]]);
                    }
                g.restore();
                if (t > 1310)
                    tw.put(0);
            }
            w.gaps(lo, () => { for (let i = 0; i < 4; i++) {
                const r = (t - HIT - i * om * 7) * SPEED;
                if (r < 10)
                    continue;
                const f = Math.exp(-r / (230 * w.f * k)) * (1 - part(t, 1050, 1380));
                if (f < .03)
                    continue;
                for (const [W, c] of ([[13 * k, fade(T.mid, .3 * f)], [3 * k, fade(T.lite, .75 * f)]])) {
                    lo.beginPath();
                    lo.roundRect(p.l - r, p.t - r * .9, p.w + r * 2, p.h + r * 1.8, 9 + r * .9);
                    lo.strokeStyle = c;
                    lo.lineWidth = W;
                    lo.stroke();
                }
            } });
            if (t > HIT && t < 1050)
                for (const c of all) {
                    const d = Math.hypot(c.x - p.x, c.y - p.y), a = Math.abs(t - HIT - d / SPEED - 90);
                    if (a < 90 && often(.5))
                        F.dot('d', c.l + rnd(.05, .95) * c.w, c.t, rnd(-14, 14), rnd(-120, -50), { c: ['#efe8dc', '#b8ac9a'], r: rnd(1, 2.1) * k, life: rnd(.25, .4), fall: 520 });
                }
            hit(t >= HIT, () => { burst(w, p.x, p.y, 20, T.spark, 260); blow(w, p.x, p.y, 4, T.m, 120, 24 * k); });
        } };
}, [[0, .5], [120, .8], [300, .5], [1400, .5]]);
export const sight = timed((w) => {
    const { S, F, hi: g, lo, me: p, view: v, k } = w, T = thingOf(w).tone, tw = twin(w, p), m = side(w), OPEN = [60, 260], SWEEP = [320, 1160], SHUT = [1230, 1400], shut = once(), R = Math.min(330 * k * w.f, Math.hypot(v.w, v.h)), wide = .3, gapH = Math.min(11 * k, p.h * .22);
    const near = cards(w).filter((c) => Math.hypot(c.x - p.x, c.y - p.y) < R + 60).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 6), ox = p.x - m * p.w * .2, ang = near.map((c) => Math.atan2(c.y - p.y, (c.x - ox) * m)).filter((a) => Math.abs(a) < 1.5), a0 = Math.max(-1.35, Math.min(-.5, ...ang) - .15), a1 = Math.min(1.35, Math.max(.5, ...ang) + .15);
    let xray = [];
    return { ms: 1500, begin() { tw.take(); xray = near.map((c) => { var _a; return ({ c, pic: dyed((_a = shot(c.el)) === null || _a === void 0 ? void 0 : _a.canvas, T.deep, .82, true) }); }); }, step(t) {
            const open = spring(part(t, OPEN[0], OPEN[1])) * (1 - inn(part(t, SHUT[0], SHUT[1]), 1.8)), al = both(part(t, OPEN[0] + 60, 360)) * (1 - both(part(t, 1140, 1290))), a = mix(a0, a1, both(part(t, SWEEP[0], SWEEP[1]))), A = m > 0 ? a : Math.PI - a, dy = gapH * open;
            if (al > .01) {
                const ray = (c) => { c.beginPath(); c.moveTo(ox, p.y); c.arc(ox, p.y, R, A - wide / 2, A + wide / 2); c.closePath(); };
                w.gaps(lo, () => { const l = lo.createRadialGradient(ox, p.y, p.h * .4, ox, p.y, R); l.addColorStop(0, fade(T.lite, .75 * al)); l.addColorStop(.3, fade(T.mid, .36 * al)); l.addColorStop(1, fade(T.mid, .05 * al)); ray(lo); lo.fillStyle = l; lo.fill(); });
                g.save();
                ray(g);
                g.clip();
                for (const { c, pic } of xray) {
                    lay(g, pic, c, {}, .96 * al);
                    g.save();
                    g.beginPath();
                    g.roundRect(c.l, c.t, c.w, c.h, 9);
                    g.clip();
                    g.strokeStyle = fade(T.mid, .55 * al);
                    g.lineWidth = 1;
                    for (let i = -2; i < c.w / 13; i++) {
                        g.beginPath();
                        g.moveTo(c.l + i * 13, c.t + c.h);
                        g.lineTo(c.l + i * 13 + c.h, c.t);
                        g.stroke();
                    }
                    g.restore();
                    g.beginPath();
                    g.roundRect(c.l + 1.5, c.t + 1.5, c.w - 3, c.h - 3, 8);
                    g.strokeStyle = fade(T.lite, .95 * al);
                    g.lineWidth = 2;
                    g.stroke();
                }
                g.restore();
            }
            if (tw.away) {
                const pic = (tw.pic);
                g.fillStyle = wash(g, p.l, 0, p.l + p.w, 0, [T.deep, T.lite, '#ffffff', T.lite, T.deep]);
                if (dy > .2) {
                    g.beginPath();
                    g.roundRect(p.l + 3, p.y - dy - 1, p.w - 6, dy * 2 + 2, 3);
                    g.fill();
                    F.light(g, ox, p.y, p.w * .5, .5 * open, T.rgb);
                }
                for (const z of [-1, 1]) {
                    g.save();
                    g.translate(0, z * dy);
                    g.drawImage(pic, 0, z < 0 ? 0 : pic.height / 2, pic.width, pic.height / 2, p.l, z < 0 ? p.t : p.y, p.w, p.h / 2);
                    if (dy > .5) {
                        g.fillStyle = T.lite;
                        g.fillRect(p.l + 4, p.y - (z < 0 ? 1.6 : 0), p.w - 8, 1.6);
                    }
                    g.restore();
                }
                if (t >= SHUT[1] + 30)
                    tw.put(.3);
            }
            if (al > .5 && often(.8)) {
                const r = rnd(.15, .9) * R, b = A + rnd(-.5, .5) * wide;
                F.dot('d', ox + Math.cos(b) * r, p.y + Math.sin(b) * r, rnd(-8, 8), rnd(-14, 4), { c: [T.lite, T.mid], r: rnd(.8, 1.7) * k, life: rnd(.3, .6), fall: 0 });
            }
            shut(t >= SHUT[1], () => { burst(w, p.x, p.y, 12, T.spark, 190); shove(S, p, { push: 4, far: 130 * w.f, ms: 220, skip: (e) => e === p.el }); });
        } };
}, [[0, .5], [320, .42], [1160, .42], [1230, .6], [1500, .7]]);
export const staff = timed((w) => {
    const { S, F, hi: g, lo, me: p, view: v, k } = w, T = thingOf(w).tone, tw = twin(w, p), q = foe(w, 150), m = q.x >= p.x ? 1 : -1, L = Math.min(p.w, Math.max(70 * k, p.t + p.h - v.t - 14)), s = L / p.w, foot = p.t + p.h, STAND = [50, 310], KNOCK = 430, FIRE = 900, LIE = [1130, 1350], top = foot - L, knock = once(), fire = once(), rays = Array.from({ length: 9 }, (_, i) => ({ a: i / 9 * TAU + rnd(-.2, .2), L: rnd(80, 170) * k }));
    return { ms: 1500, begin() { tw.take(); }, step(t) {
            const up = both(part(t, STAND[0], STAND[1])) * (1 - inn(part(t, LIE[0], LIE[1]), 1.7)), lift = 15 * k * both(part(t, STAND[0], STAND[1])) * (1 - inn(part(t, 350, KNOCK), 2.2)), kick = 9 * jolt(t, FIRE, 110, 40), r = -90 * m * up - m * kick, x = 0, y = mix(0, foot - L / 2 - p.y, up) - lift, tip = ([p.x + Math.sin((90 * up + kick) * Math.PI / 180) * 0, top - lift]);
            if (t > KNOCK) {
                const f = 1 - both(part(t, KNOCK + 260, KNOCK + 640)), z = out(part(t, KNOCK, KNOCK + 170), 2);
                if (f > 0)
                    w.gaps(lo, () => { for (const b of rays)
                        line(lo, [[p.x + Math.cos(b.a) * 12 * k, foot + Math.sin(b.a) * 6 * k], [p.x + Math.cos(b.a) * b.L * z, foot + Math.sin(b.a) * b.L * .7 * z]], [[5 * k * f, fade(T.mid, .4 * f)], [1.6 * k * f, fade(T.lite, .9 * f)]]); });
            }
            if (tw.away) {
                tw.draw(g, { x, y, r, sx: mix(1, s, up), sy: mix(1, Math.min(1, .82), up) });
                if (t >= LIE[1] + 40)
                    tw.put(.6);
            }
            const ch = part(t, KNOCK + 40, FIRE - 40);
            if (ch > 0 && t < FIRE) {
                const R = 12 * k * out(ch) * (1 - .35 * part(t, FIRE - 90, FIRE));
                F.light(g, tip[0], tip[1], R * 5, .7 * ch, T.rgb);
                for (let i = times(2.4); i--;) {
                    const a = rnd(0, TAU), d = rnd(34, 76) * k;
                    F.spark(tip[0] + Math.cos(a) * d, tip[1] + Math.sin(a) * d, -Math.cos(a) * d * 4.4, -Math.sin(a) * d * 4.4, T.spark, { life: .22, fall: 0, drag: .4 });
                }
                bead(g, tip[0], tip[1], R, T);
            }
            if (t >= FIRE && t < FIRE + 260) {
                const z = out(part(t, FIRE, FIRE + 60), 2), f = 1 - part(t, FIRE + 90, FIRE + 260), X = mix(tip[0], q.x, z), Y = mix(tip[1], q.y, z);
                line(g, run(10, (u) => { const n = Math.sin(u * Math.PI) * 5 * k; return [mix(tip[0], X, u) + (hash(Math.floor(t / 30) + u * 9) - .5) * n, mix(tip[1], Y, u) + (hash(Math.floor(t / 30) + u * 7 + 5) - .5) * n]; }), [[24 * k * f, fade(T.mid, .3)], [11 * k * f, fade(T.mid, .85)], [4.4 * k * f, T.lite]]);
                F.light(g, X, Y, 60 * k, .7 * f, T.rgb);
            }
            knock(t >= KNOCK, () => { dust(w, p.x, foot, 30 * k, 16); shove(S, { x: p.x, y: foot }, { push: 13, far: 230 * w.f, ms: 320, skip: (e) => e === p.el }); });
            fire(t >= FIRE + 50, () => { const a = Math.atan2(q.y - tip[1], q.x - tip[0]); tug(S, q.el, Math.cos(a) * 14, Math.sin(a) * 9, 420, Math.cos(a) * 3); burst(w, q.x, q.y, 40, T.spark, 400); blow(w, q.x, q.y, 6, T.m, 170, 28 * k); });
        } };
}, [[0, .5], [310, .5], [350, .9], [430, 1], [520, .42], [860, .35], [900, 1], [1000, .9], [1100, .45], [1500, .6]]);
export const unseen = timed((w) => {
    const { S, F, hi: g, lo, me: p, k } = w, T = thingOf(w).tone, tw = twin(w, p), OUT = [60, 420], BACK = [1360, 1640], all = cards(w).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 3).sort((a, b) => Math.atan2(a.y - p.y, a.x - p.x) - Math.atan2(b.y - p.y, b.x - p.x)), road = ([[p.x, p.y], ...all.map((c) => ([c.x, c.y])), [p.x, p.y]]), GO = [440, 1340];
    const spot = (t) => { const u = both(part(t, GO[0], GO[1])) * (road.length - 1), i = Math.min(road.length - 2, Math.floor(u)), z = u - i, a = road[Math.max(0, i - 1)], b = road[i], c = road[i + 1], d = road[Math.min(road.length - 1, i + 2)], f = (n) => .5 * (2 * b[n] + (c[n] - a[n]) * z + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * z * z + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * z * z * z); return ([f(0), f(1)]); };
    const met = all.map((c, i) => ({ c, T: (() => { let best = 0, low = 1e9; for (let t = GO[0]; t < GO[1]; t += 10) {
            const [x, y] = spot(t), d = Math.hypot(x - c.x, y - c.y);
            if (d < low) {
                low = d;
                best = t;
            }
        } return best; })(), m: i % 2 ? 1 : -1 }));
    return { ms: 1740, begin() { tw.take(); for (const { c, T: T0, m } of met) {
            const [x0, y0] = spot(T0 - 40), [x1, y1] = spot(T0 + 40), L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L * m, ny = (x1 - x0) / L * m;
            go(w, c, T0 - 130, T0 + 330, (t) => { const u = both(part(t, T0 - 130, T0)) * (1 - both(part(t, T0 + 20, T0 + 230))) - .14 * hump(t, T0 + 200, T0 + 330); return { x: nx * 15 * k * u, y: ny * 12 * k * u, r: m * 3 * u }; }, 40);
        } }, step(t) {
            const q = both(part(t, OUT[0], OUT[1])), b = both(part(t, BACK[0], BACK[1])), front = t < 1000 ? q : 1 - b, X = p.l - 14 * k + (p.w + 28 * k) * front;
            if (tw.away) {
                g.save();
                g.beginPath();
                g.rect(X, p.t - 9, p.w + 60, p.h + 18);
                g.clip();
                tw.draw(g, {});
                g.restore();
                g.save();
                g.beginPath();
                g.rect(p.l - 20, p.t - 9, X - p.l + 20, p.h + 18);
                g.clip();
                g.beginPath();
                g.roundRect(p.l + 1, p.t + 1, p.w - 2, p.h - 2, 9);
                g.fillStyle = 'rgba(226, 238, 255, .05)';
                g.fill();
                g.strokeStyle = 'rgba(232, 242, 255, .5)';
                g.lineWidth = 1.2;
                g.stroke();
                g.clip();
                g.strokeStyle = 'rgba(255, 255, 255, .13)';
                g.lineWidth = 7 * k;
                for (const z of [.16, .27]) {
                    g.beginPath();
                    g.moveTo(p.l + p.w * z, p.t + p.h);
                    g.lineTo(p.l + p.w * z + p.h, p.t);
                    g.stroke();
                }
                g.restore();
                if (front > .01 && front < .99) {
                    line(g, run(9, (u) => [X + Math.sin(u * 7 + t / 40) * 3.4 * k, mix(p.t - 5, p.t + p.h + 5, u)]), [[9 * k, fade(T.mid, .3)], [2.4 * k, T.lite]]);
                    for (let i = times(1.8); i--;)
                        F.spark(X, p.t + rnd(0, 1) * p.h, rnd(-90, 10), rnd(-60, 30), T.spark, { life: rnd(.2, .5), fall: 40 });
                    if (often(.8))
                        F.puff(T.m, X - 6, p.t + rnd(0, 1) * p.h, rnd(-50, -10), rnd(-30, 0), 4 * k, rnd(10, 18) * k, .4, { a: .4 });
                }
                if (t >= BACK[1] + 20)
                    tw.put(.3);
            }
            if (t > GO[0] && t < GO[1]) {
                const [x, y] = spot(t), [x1, y1] = spot(t + 20);
                if (often(1.3))
                    F.puff('dust', x + rnd(-14, 14) * k, y + 14 * k, (x - x1) * 3 + rnd(-20, 20), rnd(-26, -4), 4 * k, rnd(10, 18) * k, rnd(.35, .6), { a: .5 });
                if (often(.7))
                    F.spark(x + rnd(-18, 18) * k, y + rnd(-14, 14) * k, (x1 - x) * 4, rnd(-20, 20), T.spark, { life: rnd(.2, .4), fall: 60 });
                w.gaps(lo, () => F.light(lo, x, y, 58 * k, .3, T.rgb));
            }
        } };
}, [[0, .5], [440, .6], [1340, .6], [1740, .55]]);
export function wound(g, L, b, open, t, T) {
    const lip = (m) => run(14, (u) => ([(u - .5) * L, m * b * open * Math.sin(u * Math.PI) ** .8 * (.8 + .3 * Math.sin(u * 17 + m + t / 90))])), pts = [...lip(-1), ...lip(1).reverse()];
    poly(g, pts, true);
    g.fillStyle = wash(g, 0, -b, 0, b, [T.deep, T.mid, T.deep]);
    g.fill();
    g.save();
    g.clip();
    for (let i = 0; i < 11; i++) {
        const u = hash(i + 2), z = (t / 420 + hash(i * 5)) % 1, r = (1.5 + 3 * hash(i * 9)) * Math.sin(z * Math.PI);
        g.beginPath();
        g.arc((u - .5) * L * .86, b * open * (.7 - z * 1.3), Math.max(.1, r), 0, TAU);
        g.fillStyle = T.lite;
        g.fill();
    }
    g.restore();
    poly(g, pts, true);
    g.strokeStyle = fade(T.lite, Math.min(1, open * 1.6));
    g.lineWidth = 1.6;
    g.stroke();
}
export const lunge = timed((w) => {
    const { S, F, hi: g, me: p, k } = w, T = thingOf(w).tone, tw = twin(w, p), q = foe(w, 140), a = Math.atan2(q.y - p.y, q.x - p.x), D = Math.hypot(q.x - p.x, q.y - p.y) - Math.min(q.w, q.h) * .55 - Math.abs(Math.cos(a)) * p.w * .28, HIT = 330, hit = once(), L = Math.min(q.w * .72, 118 * k), ca = a > -1.2 && a < 1.2 ? -.42 : .42, close = once();
    return { ms: 1360, begin() { tw.take(); }, step(t) {
            const back = -20 * k * both(part(t, 20, 200)) * (1 - inn(part(t, 210, HIT), 2.2)), go1 = D * inn(part(t, 210, HIT), 2) * (1 - both(part(t, HIT + 110, 690))), d = back + go1, sq = t > HIT ? .13 * Math.exp(-(t - HIT) / 70) : 0, x = Math.cos(a) * d, y = Math.sin(a) * d;
            if (t > 215 && t < HIT + 40)
                for (let i = 1; i < 4; i++)
                    tw.draw(g, { x: x - Math.cos(a) * i * 15 * k, y: y - Math.sin(a) * i * 15 * k, r: 0 }, .16 / i);
            const cut = out(part(t, HIT, HIT + 80), 2), heal = both(part(t, 960, 1290)), open = cut * (1 - heal);
            if (open > .01) {
                const s = 5 * k * jolt(t, HIT, 90, 26);
                at(g, q.x + s, q.y, ca, 1, 1, () => { wound(g, L * (.5 + .5 * cut) * (1 - heal * .3), Math.min(9 * k, q.h * .2), open, t, T); });
                F.light(g, q.x, q.y, L * .6, .34 * open, T.rgb);
                if (often(.7)) {
                    const u = rnd(-.4, .4) * L;
                    F.puff(T.m, q.x + Math.cos(ca) * u, q.y + Math.sin(ca) * u, rnd(-14, 14), rnd(-90, -40), 3 * k, rnd(9, 16) * k, rnd(.3, .6), { a: .5 });
                }
                if (often(.5)) {
                    const u = rnd(-.4, .4) * L;
                    F.spark(q.x + Math.cos(ca) * u, q.y + Math.sin(ca) * u, rnd(-60, 60), rnd(-170, -60), T.spark, { life: rnd(.25, .5) });
                }
            }
            if (tw.away) {
                tw.draw(g, { x, y, r: 6 * (back / 20 / k) * Math.sign(Math.cos(a) || 1) * -1 + 7 * hump(t, 240, HIT + 170) * Math.sign(Math.cos(a) || 1), sx: 1 - sq * Math.abs(Math.cos(a)), sy: 1 + sq * .5 });
                if (t >= 720)
                    tw.put(.5);
            }
            hit(t >= HIT, () => { tug(S, q.el, Math.cos(a) * 17, Math.sin(a) * 11, 420, Math.cos(a) * 4); burst(w, q.x - Math.cos(a) * q.w * .2, q.y, 34, 'steel', 420); burst(w, q.x, q.y, 20, T.spark, 300); shove(S, q, { push: 11, far: 220 * w.f, ms: 340, skip: (e) => e === q.el || e === p.el }); });
            close(t >= 1290, () => burst(w, q.x, q.y, 8, T.spark, 130));
        } };
}, [[0, .42], [200, .35], [225, .9], [420, .9], [520, .42], [1360, .45]]);
export const scroll = timed((w) => {
    const { S, F, hi: g, me: p, view: v, k } = w, T = thingOf(w).tone, room = v.t + v.h - p.t - p.h, H = clamp(room - 26 * k, 74 * k, 150 * k), W = p.w * .94, top = p.t + p.h * .5, ROLL = [40, 380], N = Math.max(4, Math.round(H / (19 * k))), READ = [400, 900], BURN = [880, 1430], thud = once(), n = 26, edge = Array.from({ length: n + 1 }, () => rnd(-1, 1));
    const rows = Array.from({ length: N }, (_, i) => Array.from({ length: 7 }, (_2, j) => ({ x: (j - 3) / 7 * W * .92 + rnd(-2, 2), w: rnd(.5, .95) * W * .1, d: hash(i * 7 + j) })));
    return { ms: 1620, begin() { press(S, p.el, .5); }, step(t) {
            const h = H * both(part(t, ROLL[0], ROLL[1])), sway = Math.sin(t / 150) * 2.6 * k * part(t, 200, 500), burn = part(t, BURN[0], BURN[1]), y = (u) => top + 6 * k + h * u, cut = mix(1.06, -.08, burn), rip = (x) => { const u = clamp(x / W + .5) * n, i = Math.floor(u); return mix(edge[i], edge[Math.min(n, i + 1)], u - i) * 7 * k + Math.sin(u * 1.7 + t / 90) * 3 * k; };
            if (burn < 1 && h > 2) {
                g.save();
                g.translate(p.x, 0);
                if (burn > 0) {
                    g.beginPath();
                    g.moveTo(-W, top - 40);
                    g.lineTo(W, top - 40);
                    for (let i = n; i >= 0; i--) {
                        const x = (i / n - .5) * (W + 20);
                        g.lineTo(x, y(cut) + rip(x));
                    }
                    g.lineTo(-W, top - 40);
                    g.clip();
                }
                const slant = (u) => sway * u, ed = (m) => run(10, (u) => ([m * W / 2 + slant(u) + Math.sin(u * 23 + m) * 1.6, y(u)]));
                poly(g, [...ed(-1), ...ed(1).reverse()], true);
                g.fillStyle = wash(g, -W / 2, 0, W / 2, 0, ['#cdb585', '#f2e3bd', '#f7ebcc', '#ecd9ad', '#c2a974']);
                g.fill();
                g.strokeStyle = '#6f5a34';
                g.lineWidth = 1.6;
                g.stroke();
                rows.forEach((r, i) => { const u = (i + .8) / (N + .6), lit = part(t, READ[0] + i * (READ[1] - READ[0]) / N, READ[0] + i * (READ[1] - READ[0]) / N + 130); if (y(u) > y(1) - 5 * k || h < H * u)
                    return; for (const c of r) {
                    const X = c.x + slant(u), Y = y(u);
                    g.strokeStyle = lit > 0 ? T.mid : '#5a4630';
                    g.lineWidth = lit > 0 ? 2.6 * k : 1.7 * k;
                    g.lineCap = 'round';
                    g.beginPath();
                    g.moveTo(X - c.w / 2, Y);
                    g.quadraticCurveTo(X, Y + (c.d - .5) * 9 * k, X + c.w / 2, Y + (c.d > .5 ? -2 : 2) * k);
                    g.stroke();
                    if (lit > 0) {
                        g.strokeStyle = fade(T.lite, .9 * lit);
                        g.lineWidth = 1.1 * k;
                        g.stroke();
                    }
                } if (lit > 0)
                    F.light(g, slant(u), y(u), W * .42, (.18 + .4 * Math.sin(lit * Math.PI)) * (1 - burn), T.rgb); });
                const R = mix(9, 4.5, h / H) * k;
                g.beginPath();
                g.roundRect(-W / 2 - 5 * k + sway, y(1) - R, W + 10 * k, R * 2, R);
                g.fillStyle = wash(g, 0, y(1) - R, 0, y(1) + R, ['#f7ebcc', '#d8c08c', '#8d7446']);
                g.fill();
                g.strokeStyle = '#5a4630';
                g.lineWidth = 1.5;
                g.stroke();
                g.restore();
                if (burn > 0) {
                    const pts = run(n, (u) => { const x = (u - .5) * W; return ([p.x + x + sway * cut, y(cut) + rip(x)]); });
                    line(g, pts, [[7 * k, 'rgba(120, 44, 12, .55)'], [4 * k, '#ff8a2c'], [1.7 * k, '#ffe9a8']]);
                    F.light(g, p.x, y(cut), W * .6, .42, '255, 160, 70');
                    for (let i = times(2.6); i--;) {
                        const [x, Y] = pts[Math.floor(rnd(0, n))];
                        if (i % 2)
                            F.spark(x, Y, rnd(-30, 30), rnd(-150, -50), 'fire', { life: rnd(.3, .6), fall: -40 });
                        else
                            F.dot('d', x, Y, rnd(-40, 40), rnd(-130, -50), { c: ['#8d857c', '#4d4742'], r: rnd(1, 2.4) * k, life: rnd(.6, 1), fall: -30 });
                    }
                    if (often(.6))
                        F.puff('fog', p.x + rnd(-.4, .4) * W, y(cut), rnd(-20, 20), rnd(-110, -60), 5 * k, rnd(16, 26) * k, rnd(.4, .7), { a: .3 });
                }
            }
            thud(t >= ROLL[1], () => { dust(w, p.x, y(1), W * .4, 7); });
        } };
}, [[0, .5], [900, .5], [1430, .55], [1620, .7]]);
