// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells89-self.js
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { put } from '../lens.js';
import { volt } from '../../roll-fx/draw.js';
import { often, timed, times } from './circle1-draw.js';
import { twin } from './spells5a-kit.js';
import { cards, dust, go, near, on, rest, tone } from './spells3a-kit.js';
import { CHUNK } from './feats-lens.js';
import { clear } from './redo2.js';
import { ready } from './redo2-rolls.js';
import { chips, hash, hold, once, ring, smoke, spray, TAU } from './spells6a-kit.js';
import { beyond, drain, field, reach, rects } from './spells78-kit.js';
import { cord, ease, strand } from './spells89-kit.js';
import { ASTRA, HALLOW } from './spells89-lens.js';
import { ADAMANT, SANDS } from './spells89-lens2.js';
export const skin = (g, p, q, src, args, pad = 3, res = 1.4) => { const W = p.w + pad * 2, H = p.h + pad * 2; on(g, p, q, () => { put(g, src, -W / 2, -H / 2, W, H, res, { B: [W / 2, H / 2, p.w / 2, p.h / 2], AL: 1, ...args }); }); };
export const telepathy = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, END = 3900, all = cards(w), D = (p) => Math.hypot(p.x - me.x, p.y - me.y), p = [...all].sort((a, b) => D(b) - D(a)).find((x) => Math.abs(x.w - me.w) < me.w * .4) || all[0] || me, solo = p.el === me.el, one = once(), POUR = [60, 520], SING = 520, HEAR = 1240, REPLY = 2060, BACK = 2680, OFF = [3420, 3840];
    const buzz = (t, T, z) => { const u = hold(t, T, T + 160, OFF[0] - 140, OFF[0] + 120); return { x: Math.sin(t / 7) * .9 * k * u * z, y: Math.cos(t / 6) * .7 * k * u * z - 3 * k * u }; };
    const A = [3, 5], B = [2, 7], CO = [.62, .86, 1];
    return { ms: END, begin() { ready(SANDS); go(w, me, SING, END, (t) => buzz(t, SING, 1), 260); if (!solo)
            go(w, p, HEAR, END, (t) => buzz(t, HEAR, 1), 220); }, step(t) {
            const dens = ease(t, POUR[0], POUR[1]), al = 1 - ease(t, OFF[0], OFF[1]);
            if (t > POUR[0])
                skin(g, me, t > SING ? buzz(t, SING, 1) : {}, SANDS, { N0: A, N1: B, MX: ease(t, BACK, BACK + 620), ORD: ease(t, SING, SING + 560), DENS: dens, SH: hold(t, SING, SING + 200, OFF[0], OFF[1]), CO, AL: al, t: t / 1000 });
            if (!solo && t > HEAR - 200)
                skin(g, p, t > HEAR ? buzz(t, HEAR, 1) : {}, SANDS, { N0: A, N1: B, MX: ease(t, REPLY, REPLY + 520), ORD: ease(t, HEAR, HEAR + 560), DENS: ease(t, HEAR - 200, HEAR + 260), SH: hold(t, HEAR, HEAR + 200, OFF[0], OFF[1]), CO, AL: al, t: t / 1000 });
            if (t < POUR[1])
                for (let i = times(4); i--;) {
                    const X = me.x + rnd(-.48, .48) * me.w;
                    F.dot('s', X, me.t - 34 * k, 0, 260 * k, { ramp: [[1, '#cfe6ff']], r: rnd(.7, 1.3) * k, life: .24, fall: 200, drag: 0, len: .01 });
                }
            F.light(lo, me.x, me.y, me.w * .72, .34 * hold(t, SING, SING + 400, OFF[0], OFF[1]), '130, 190, 255');
            if (!solo)
                F.light(lo, p.x, p.y, p.w * .72, .34 * hold(t, HEAR, HEAR + 400, OFF[0], OFF[1]), '130, 190, 255');
            for (const [T, c] of ([[SING, me], [HEAR, p], [REPLY, p], [BACK, me]]))
                one(T, t >= T, () => { press(S, c.el, .35); spray(F, c.x, c.t, -Math.PI / 2, 1.3, 12, 120 * k, 'ice', { fall: 200, life: .4 }); });
            if (t > OFF[0] && t < OFF[1])
                for (const c of solo ? [me] : [me, p])
                    if (often(1.6))
                        F.dot('s', c.x + rnd(-.5, .5) * c.w, c.t + c.h, rnd(-20, 20), rnd(20, 60), { ramp: [[1, '#bcd8f6']], r: rnd(.7, 1.3) * k, life: .5, fall: 420 });
        } };
});
export const holyAura = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k, f } = w, ms = 3650, q = clear(v.w, v.h, 300000), T = rects(w, [me]), side = near(w, me, 7), one = once(), LIT = 380, at = side.map((p) => LIT + 260 + Math.hypot(p.x - me.x, p.y - me.y) * 2.1 / f ** .4), last = Math.max(LIT, ...at), HIT = Math.max(2160, last + 420), a = me.x > v.x ? Math.PI * .86 : Math.PI * .14, L = new Float32Array(32), R0 = 120 * k;
    const F0 = (X, Y) => [me, ...side].reduce((s, p, i) => s + Math.exp(-((X - p.x) ** 2 + (Y - p.y) ** 2) / ((i ? 88 * k : R0) ** 2) * 1.15), 0);
    let r = 10;
    while (r < 900 && F0(me.x + Math.cos(a) * r, me.y + Math.sin(a) * r) > .26)
        r += 4;
    const E = [clamp(me.x + Math.cos(a) * r, v.l + 14, v.l + v.w - 14), clamp(me.y + Math.sin(a) * r, v.t + 20, v.t + v.h - 20)], from = beyond(w, { x: E[0], y: E[1] }, a, 50);
    return { ms, begin() { ready(HALLOW); go(w, me, 60, 900, (t) => ({ y: -7 * k * hold(t, 60, LIT, 560, 880) }), 40); tone(w, me, 100, ms, 'brightness(1.55) sepia(.35)', .12, .85); side.forEach((p, i) => { tone(w, p, at[i] - 60, ms, 'brightness(1.4) sepia(.3)', .1, .85); go(w, p, at[i] - 40, at[i] + 460, (t) => { const u = Math.sin(part(t, at[i] - 40, at[i] + 460) * Math.PI); return { y: -6 * k * u, sx: 1 + .02 * u, sy: 1 + .05 * u }; }, 26); }); }, step(t, o) {
            const off = 1 - ease(o, 0, 420), pw = out(part(t, 120, LIT + 240), 2);
            L.fill(0);
            L.set([me.x - v.l, me.y - v.t, R0 * mix(.4, 1, pw), pw * off], 0);
            side.forEach((p, i) => L.set([p.x - v.l, p.y - v.t, 88 * k * mix(.4, 1, out(part(t, at[i], at[i] + 340), 2)), out(part(t, at[i], at[i] + 340), 2) * off], (i + 1) * 4));
            const hz = t < HIT ? 0 : Math.exp(-(t - HIT) / 330);
            if (pw > .01 && off > .01)
                field(w, g, HALLOW, q(t), { T, L, HT: [E[0] - v.l, E[1] - v.t, hz], t: t / 1000, AL: 1 });
            F.light(lo, me.x, me.y, me.w * .8, .5 * pw * off, '255, 230, 170');
            side.forEach((p, i) => { const c = i < 2 ? me : side[i - 2], u = part(t, at[i] - 300, at[i]); if (u > 0 && u < 1) {
                const e = both(u), X = mix(c.x, p.x, e), Y = mix(c.y, p.y, e) - Math.sin(e * Math.PI) * 22 * k;
                F.light(g, X, Y, 16 * k, 1, '255, 236, 186');
                if (often(1.2))
                    F.spark(X, Y, rnd(-24, 24), rnd(-10, 40), 'gold', { life: .4, fall: 60 });
            } one(i, t >= at[i], () => spray(F, p.x, p.t, -Math.PI / 2, 1.2, 10, 130 * k, 'gold', { fall: 20 })); });
            const u = part(t, HIT - 520, HIT);
            if (u > 0 && u < 1) {
                const e = inn(u, 1.5), X = mix(from[0], E[0], e), Y = mix(from[1], E[1], e);
                for (let i = times(3); i--;)
                    F.puff('necro', X + rnd(-8, 8), Y + rnd(-8, 8), rnd(-20, 20), rnd(-20, 20), 9 * k, rnd(16, 28) * k, .34, { a: .95 });
            }
            one('hit', t >= HIT, () => { const out_ = Math.atan2(from[1] - E[1], from[0] - E[0]); spray(F, E[0], E[1], out_, 1.2, 46, 460 * k, 'gold', { fall: 0 }); smoke(F, 'fog', E[0], E[1], out_, 1.2, 12, 260 * k, 24 * k, { a: .5 }); shove(S, { x: E[0], y: E[1] }, { push: 5, far: 150 * k, list: rest(w) }); });
            if (often(.7 * pw * f)) {
                const p = [me, ...side][Math.floor(rnd(0, side.length + 1))];
                F.spark(p.x + rnd(-.6, .6) * p.w, p.y + rnd(-.5, .8) * p.h, rnd(-8, 8), rnd(-46, -14) * k, 'gold', { fall: -10, life: rnd(.6, 1.1), len: .002, r: rnd(.6, 1.4) });
            }
            drain(w, o, me.x, me.y, R0, R0 * .7, '#ffe3a0', 3);
        } };
});
export const foresight = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, END = 3700, tw = twin(w, me), one = once(), s = me.x > v.x ? 1 : -1, R = clamp(me.h * .52, 20, 30 * k), A = [s > 0 ? v.l - 40 : v.l + v.w + 40, Math.max(v.t - 20, me.y - 150 * k)], B = [me.x, me.y], O = [me.x + s * Math.max(v.w * .55, 180), me.y + 130 * k], GH = [420, 1000], REAL = [2160, 2900], DODGE = [2060, 2380], HOME = [3000, 3400], room = me.t + me.h + me.h * .95 < v.t + v.h ? 1 : -1;
    let pic;
    const road = (q) => (q < .5 ? [mix(A[0], B[0], q * 2), mix(A[1], B[1], (q * 2) ** 1.5)] : [mix(B[0], O[0], q * 2 - 1), mix(B[1], O[1], (q * 2 - 1) ** 1.2)]);
    const rock = (q, al, t) => { const [X, Y] = road(q); g.save(); g.globalAlpha = al; put(g, CHUNK, X - R, Y - R, R * 2, R * 2, 2, { S: 3, A: [q * 9 + 1, q * 6, .4], K: 0, t: 0 }); g.restore(); return [X, Y]; };
    const step = (t) => { const e = ease(t, DODGE[0], DODGE[1]) * (1 - ease(t, HOME[0], HOME[1])), m = Math.sin(part(t, DODGE[0], DODGE[1]) * Math.PI); return { y: room * me.h * .92 * e, x: -s * 12 * k * e, r: -s * room * 3 * m, sx: 1 - .03 * m }; };
    return { ms: END, begin() { ready(CHUNK); pic = tw.take(); tw.put(0); press(S, me.el, .4); for (const p of rest(w))
            S.move(p, [{ filter: 'none' }, { filter: 'saturate(.35) brightness(.72)', offset: .2 }, { filter: 'saturate(.35) brightness(.72)', offset: .5 }, { filter: 'none', offset: .62 }, { filter: 'none' }], { duration: 3000 }); }, step(t) {
            const see = hold(t, 160, 440, 1660, 1960), q = t < GH[1] ? part(t, GH[0], GH[1]) * .5 : .5 + part(t, GH[1], GH[1] + 620) * .16;
            F.light(lo, me.x, me.y, me.w * 1.1, .5 * see, '140, 200, 255');
            if (see > .01) {
                if (t > GH[0])
                    for (let i = 4; i--;)
                        rock(Math.max(0, q - i * .035), see * (i ? .07 : .36), t);
                const hit = part(t, GH[1], GH[1] + 200), z = out(hit, 2);
                if (pic && hit > 0)
                    for (let i = 3; i--;) {
                        const e = Math.max(0, z - i * .24);
                        on(g, me, { x: s * 26 * k * e, y: 14 * k * e, r: s * 15 * e }, () => { g.globalAlpha = see * (i ? .16 : .52); g.drawImage((pic), -me.w / 2, -me.h / 2, me.w, me.h); g.fillStyle = `rgba(150, 206, 255, .3)`; g.fillRect(-me.w / 2, -me.h / 2, me.w, me.h); });
                    }
            }
            one('see', t >= GH[1], () => { for (let i = 16; i--;)
                F.spark(me.x + rnd(-.4, .4) * me.w, me.y, rnd(-140, 140), rnd(-120, 40), 'ice', { life: .7, fall: 0, r: 1 }); });
            one('go', t >= DODGE[0] - 60, () => tw.take());
            if (tw.away) {
                const q = step(t), h = Math.abs(q.y || 0) / me.h;
                g.save();
                g.globalAlpha = .4 * h;
                g.fillStyle = '#05040a';
                g.beginPath();
                g.roundRect(me.l + (q.x || 0) + 5, me.t + (q.y || 0) + 8, me.w, me.h, 9);
                g.fill();
                g.restore();
                tw.draw(g, q);
            }
            if (t > REAL[0] && t < REAL[1]) {
                const u = part(t, REAL[0], REAL[1]), [X, Y] = rock(u, 1, t);
                if (often(.9))
                    F.puff('dust', X, Y, rnd(-20, 20), rnd(-20, 20), 6 * k, 14 * k, .35, { a: .5 });
            }
            one('pass', t >= mix(REAL[0], REAL[1], .5), () => { spray(F, me.x, me.y, s > 0 ? .5 : Math.PI - .5, .4, 18, 420 * k, 'dust', { ramp: [[1, '#d8cbb4']] }); shove(S, me, { push: 4, far: 120 * k, list: rest(w) }); });
            one('home', t >= HOME[1], () => { tw.put(0); press(S, me.el, .35); dust(w, me.x, me.t + me.h, me.w * .45, 7); });
        } };
});
export const astral = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, END = 4000, one = once(), q = clear(v.w, v.h, 240000), souls = [me, ...near(w, me, 9).filter((_, i) => i % 3 === 0).slice(0, 3)], tw = souls.map((p) => twin(w, p)), RISE = 620, BACK = [2900, 3520], ropes = souls.map(() => cord(16)), far = reach(w, me) + 160;
    let pics = [];
    const soul = (i, t) => { const p = souls[i], T = RISE + i * 150, u = out(part(t, T, T + 1500), 1.8), b = inn(part(t, BACK[0] + i * 50, BACK[1] + i * 40), 2), z = u * (1 - b), up = Math.min(118 * k, Math.max(44 * k, p.t - v.t - p.h * .2)); return [p.x + (Math.sin(t / 520 + i * 1.9) * 15 + (i % 2 ? -26 : 22)) * k * z, p.y - up * z + Math.sin(t / 400 + i) * 4 * k * z, (i % 2 ? -1 : 1) * 8 * z * Math.sin(t / 640 + i), z]; };
    return { ms: END, begin() { ready(ASTRA); pics = tw.map((x) => { const c = x.take(); x.put(0); return c; }); souls.forEach((p, i) => { const T = RISE + i * 150; tone(w, p, T - 60, BACK[1] + 260, 'grayscale(1) brightness(.5)', .16, .9); go(w, p, T - 160, END, (t) => { const z = ease(t, T, T + 500) * (1 - ease(t, BACK[1] + i * 40, BACK[1] + 200 + i * 40)), l = Math.sin(part(t, T - 160, T) * Math.PI), b = Math.max(0, ring(t - BACK[1] - i * 40, 130, 44)); return { y: 5 * k * z - 7 * k * l + 5 * k * b, r: (i % 2 ? 2.4 : -2.4) * z, sy: 1 - .09 * z + .1 * b }; }, 70); }); }, step(t) {
            const pw = hold(t, 60, 900, 3180, END - 60);
            if (pw > .01)
                field(w, w.lo, ASTRA, q(t), { C: [me.x - v.l, me.y - v.t], RAD: far * out(part(t, 40, 1100), 1.6), PW: pw * .84, t: t / 1000 });
            souls.forEach((p, i) => {
                const [X, Y, r, z] = soul(i, t);
                if (z < .015 && t < RISE + i * 150 + 30)
                    return;
                if (t > BACK[1] + i * 40) {
                    one('b' + i, true, () => { spray(F, p.x, p.y, -Math.PI / 2, 1.5, 14, 170 * k, 'ice', { fall: 30 }); press(S, p.el, .5); });
                    return;
                }
                const c = ropes[i].step(t, [p.x, p.y - p.h * .1], [X, Y + p.h * .1], t > BACK[0] ? 1.01 : 1.14, .03 * k);
                strand(g, c, [[7 * k, 'rgba(150, 180, 255, .16)'], [2.4 * k, 'rgba(196, 214, 250, .85)'], [1 * k, '#ffffff']]);
                const s = (t / 700 + i * .3) % 1, n = c[Math.floor(s * 15)];
                F.light(g, n.x, n.y, 9 * k, .9, '230, 240, 255');
                const im = pics[i];
                if (im) {
                    F.light(g, X, Y, p.w * .7, .4 * Math.min(1, z * 2), '186, 206, 255');
                    g.save();
                    g.translate(X, Y);
                    g.rotate(r * Math.PI / 180);
                    g.globalAlpha = .72 * Math.min(1, z * 3 + .2);
                    g.drawImage(im, -p.w / 2, -p.h / 2, p.w, p.h);
                    g.globalCompositeOperation = 'lighter';
                    g.fillStyle = 'rgba(120, 156, 255, .3)';
                    g.beginPath();
                    g.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 9);
                    g.fill();
                    g.restore();
                    if (often(.35))
                        F.dot('s', X + rnd(-.5, .5) * p.w, Y + p.h * .4, rnd(-8, 8), rnd(4, 20), { ramp: [[.5, '#ffffff'], [1, '#93acf0']], r: rnd(.7, 1.5) * k, life: rnd(.6, 1), fall: 8 });
                }
            });
        } };
});
export const invulnerability = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 3500, one = once(), COAT = [80, 640], ROCK = 1120, BOLT = 2060, R = clamp(me.h * 1.15, 40, 62 * k), x0 = me.x, top = me.t, W0 = me.w + 6, H0 = me.h + 6;
    let last = 0;
    const halves = [-1, 1].map((s) => ({ s, x: x0 + s * 3, y: top - R * .8, vx: s * 170 * k, vy: -190 * k, a: 0 }));
    return { ms, begin() { ready(CHUNK, ADAMANT); press(S, me.el, .6); cards(w).forEach((p, i) => { const d = Math.hypot(p.x - me.x, p.y - me.y) || 1, dx = (p.x - me.x) / d, dy = (p.y - me.y) / d, f = clamp(1.3 - d / (330 * k), .1, 1), s = i % 2 ? 1 : -1; go(w, p, ROCK, ms, (t) => { const a = t - ROCK - d * .3, b = t - BOLT - d * .2, z = (a < 0 ? 0 : Math.exp(-a / 210) * Math.sin(Math.min(1.57, a / 40) + Math.max(0, a - 63) / 90)) * 1.2 + (b < 0 ? 0 : Math.exp(-b / 150) * Math.sin(Math.min(1.57, b / 34) + Math.max(0, b - 53) / 60)) * .7; return { x: dx * 26 * k * z * f, y: dy * 20 * k * z * f - 7 * k * Math.abs(z) * f, r: s * 8 * z * f }; }, 120); }); }, step(t, o) {
            const dt = clamp((t - last) / 1000, 0, .05);
            last = t;
            const fr = mix(-1.7, 1.75, both(part(t, COAT[0], COAT[1]))), off = 1 - ease(o, 60, 420), u1 = t - ROCK, u2 = t - BOLT, z = u2 >= 0 ? Math.exp(-u2 / 260) : u1 >= 0 ? Math.exp(-u1 / 320) : 0, u = u2 >= 0 ? u2 : u1;
            if (off > .01)
                skin(g, me, {}, ADAMANT, { FR: fr, HT: [W0 / 2, H0 * .1, z, Math.max(0, u) * .5], t: t / 1000, AL: off }, 3, 2);
            const q = part(t, ROCK - 520, ROCK);
            if (q > 0 && q < 1) {
                const e = inn(q, 2.1), Y = mix(v.t - R * 2, top - R * .8, e);
                lo.save();
                lo.globalAlpha = .4 * e;
                lo.fillStyle = '#0b0812';
                lo.beginPath();
                lo.ellipse(x0, me.y, R * mix(1.7, 1, e), R * mix(.7, .4, e), 0, 0, TAU);
                lo.fill();
                lo.restore();
                put(g, CHUNK, x0 - R, Y - R, R * 2, R * 2, 1.6, { S: 7, A: [.3 + q * .8, .5 + q * .5, .2], K: 0, t: 0 });
            }
            one('rock', t >= ROCK, () => { spray(F, x0, top, -Math.PI / 2, 1.5, 34, 480 * k, 'gold'); dust(w, x0, top, me.w * .5, 20); chips(F, x0, top, 20, 380 * k, ['#a59b92', '#57504e', '#d8cfc4'], 6 * k); });
            if (u1 >= 0 && u1 < 1300)
                for (const h of halves) {
                    h.vy += 1250 * k * dt;
                    h.x += h.vx * dt;
                    h.y += h.vy * dt;
                    h.a += h.s * 2.6 * dt;
                    if (h.y > me.t + me.h + 34 * k && h.vy > 0) {
                        h.vy *= -.28;
                        h.vx *= .7;
                        h.y = me.t + me.h + 34 * k;
                        dust(w, h.x, h.y + R * .4, R * .8, 6);
                    }
                    g.save();
                    g.globalAlpha = 1 - part(u1, 950, 1280);
                    g.translate(h.x, h.y);
                    g.rotate(h.a);
                    g.beginPath();
                    const J = [-.95, -.5, -.2, .18, .45, .95];
                    g.moveTo(h.s * R * 1.1, -R);
                    J.forEach((y, i) => g.lineTo((i % 2 ? .13 : -.1) * R, y * R));
                    g.lineTo(h.s * R * 1.1, R);
                    g.closePath();
                    g.clip();
                    put(g, CHUNK, -R, -R, R * 2, R * 2, 1.6, { S: 7, A: [1.1, 1, .2], K: 0, t: 0 });
                    g.restore();
                }
            if (u2 >= 0 && u2 < 420) {
                const n = Math.floor(u2 / 55), al = 1 - u2 / 420, X0 = me.x + 40 * k;
                if (u2 < 240) {
                    const l = ([]);
                    for (let j = 0; j <= 9; j++)
                        l.push([mix(X0 + 70 * k, X0, j / 9) + (j && j < 9 ? (hash(j + n * 11) - .5) * 44 * k : 0), mix(v.t - 10, top, j / 9)]);
                    volt(g, l, 3.6 * k, 1 - u2 / 240, 'elec');
                }
                for (const s of [-1, 1]) {
                    const l = ([]);
                    for (let j = 0; j <= 8; j++) {
                        const e = j / 8;
                        l.push([mix(X0, me.x + s * me.w * .56, Math.min(1, e * 1.3)), top + (e > .77 ? (e - .77) * 4.3 * (me.h + 12) : 0) + (hash(j * 3 + n * 7 + s) - .5) * 13 * k]);
                    }
                    volt(g, l, 2 * k, al, 'elec');
                }
                F.light(lo, X0, top, 150 * k, .8 * al, '200, 220, 255');
            }
            one('bolt', t >= BOLT, () => { spray(F, me.x + 40 * k, top, -Math.PI / 2, 1.5, 26, 420 * k, 'elec'); for (const s of [-1, 1])
                spray(F, me.x + s * me.w * .55, me.t + me.h, Math.PI / 2, .8, 10, 220 * k, 'elec'); });
            drain(w, o, me.x, me.y, me.w * .5, me.h * .5, '#b9cdf0', 3);
        } };
});
