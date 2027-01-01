// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/races3-body.js
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { put } from '../lens.js';
import { foe } from '../holds/first.js';
import { other } from '../ways.js';
import { times, timed } from './circle1-draw.js';
import { cards, dust, go, hump, near, on, rest, tone } from './spells3a-kit.js';
import { around, twin } from './spells5a-kit.js';
import { chunk, drops, hold, once, ring, seg, spray } from './feats-kit.js';
import { ready } from './redo3-lens.js';
import { GEL } from './races-lens.js';
import { gel, line, shade } from './races2-kit.js';
import { ASTRAL, BLOOM, CHROMO, DAPPLE, DEEP, DRIFT, LEAF, RINGS, ROCK, STAR, TABLET } from './races3-lens.js';
import { blossom, coat, lay, leaves, once1, pool, roomFor, SLIME } from './races3-kit.js';
const spark = (g, x, y, r, PW, t) => { if (PW > .02)
    put(g, STAR, x - r, y - r, r * 2, r * 2, 1.2, { PW, RG: 0, t: t / 1000 }); };
const astral = timed((w) => {
    ready(ASTRAL, STAR);
    const { S, F, lo, hi: g, me, k } = w, tw = twin(w, me), END = 3360, FR = clamp(me.h * .9, 40, 70), one = once(), pad = FR + 24, N = 5, L = near(w, me, 6);
    const D = Array.from({ length: N }, (_, i) => { const a = i * 2.4 + .7; return { x: Math.cos(a) * (me.w * .5 + FR * .55), y: Math.sin(a) * (me.h * .5 + FR * .5) + 8, a: 760 + i * 300, d: 620 }; });
    const wide = (t) => out(part(t, 60, 760), 2) * (1 - inn(part(t, END - 560, END - 60), 1.6));
    return { ms: END, begin() { tw.take(); for (const [i, p] of L.entries())
            go(w, p, 120, END - 60, (t) => { const q = hold(t, 120, 900, END - 760, END - 80) * Math.exp(-Math.hypot(p.x - me.x, p.y - me.y) / (240 * k)); return { x: 5 * q * Math.sin(t / 620 + i), y: -7 * q + 4 * q * Math.sin(t / 480 + i * 2), r: 2.4 * q * Math.sin(t / 700 + i * 1.7) }; }, 60); }, step(t) {
            if (!tw.away)
                return;
            const q = wide(t), up = hold(t, 200, 1000, END - 760, END - 40), got = D.reduce((n, d) => n + hump(t, d.a + d.d - 40, d.a + d.d + 260), 0), z = ring(t - END + 60, 90, 34) * (t > END - 60 ? 1 : 0);
            put(lo, ASTRAL, me.l - pad, me.t - pad, me.w + pad * 2, me.h + pad * 2, .85, { BX: [pad, pad, me.w, me.h], FR: FR * q, t: t / 1000, AL: 1, DR: [Math.sin(t / 900) * 20, -t * .02] });
            const o = { x: 5 * k * up * Math.sin(t / 760), y: (-15 - 4 * Math.sin(t / 420)) * k * up, r: 3.2 * up * Math.sin(t / 640), sx: 1 + .035 * up + .02 * got, sy: 1 + .035 * up + .03 * got - .04 * z };
            lo.save();
            lo.globalAlpha = .5 * up;
            shade(w, me.x + (o.x || 0), me.y + 4, 16 * up);
            lo.restore();
            tw.draw(g, o);
            for (const d of D) {
                const u = part(t, d.a, d.a + d.d);
                if (u <= 0 || u >= 1)
                    continue;
                const e = both(u), a = Math.atan2(d.y, d.x) + e * 1.5, r = Math.hypot(d.x, d.y) * (1 - e);
                spark(g, me.x + Math.cos(a) * r + (o.x || 0) * e, me.y + Math.sin(a) * r + (o.y || 0) * e, (16 + 26 * e) * k, Math.min(1, u * 5), t);
                if (Math.random() < .6)
                    F.dot('s', me.x + Math.cos(a) * r, me.y + Math.sin(a) * r, rnd(-8, 8), rnd(-8, 8), { ramp: [[.4, '#ffffff'], [1, '#97a0e8']], r: rnd(.5, 1.2), life: rnd(.4, .8), len: .002 });
            }
            if (got > .02) {
                on(g, me, o, () => { g.globalCompositeOperation = 'lighter'; g.beginPath(); g.roundRect(-me.w / 2, -me.h / 2, me.w, me.h, 9); g.fillStyle = `rgba(170, 182, 255, ${.26 * got})`; g.fill(); });
                F.light(lo, me.x, me.y, me.w * .5, .3 * got, '190, 200, 255');
            }
            one('home', t >= END - 60, () => { tw.put(.15); void S; });
        } };
});
const jelly = timed((w) => {
    ready(GEL);
    const { S, F, hi: g, me, view: v, k } = w, tw = twin(w, me), one = once(), IN = 520, SLUMP = 980, LEGS = [1180, 1720], DROP = [2300, 2480], END = 3140, rise = Math.min(38 * k, me.t - v.t + 12), W = me.w, H = me.h, R = H * .78, C = { ...SLIME };
    return { ms: END, begin() { tw.take(); }, step(t) {
            if (!tw.away)
                return;
            const wet = both(part(t, 0, IN)) * (1 - both(part(t, END - 420, END - 40))), flat = hold(t, IN - 80, SLUMP - 60, LEGS[0] - 60, LEGS[1] - 60) + hump(t, DROP[1] - 20, DROP[1] + 330) * 1.1, leg = both(seg(t, LEGS)) * (1 - inn(seg(t, DROP), 2)), jig = ring(t - DROP[1], 260, 62) * (t > DROP[1] ? 1 : 0) + .5 * ring(t - LEGS[1], 200, 70) * (t > LEGS[1] && t < DROP[0] ? 1 : 0), sway = Math.sin(t / 190) * leg, y = -rise * leg + H * .16 * flat - 4 * jig, sx = 1 + .13 * flat - .06 * leg + .05 * jig, sy = 1 - .2 * flat + .05 * leg - .10 * jig;
            const X = me.x + 4 * k * sway, Y = me.y + y;
            tw.bend(g, { x: 4 * k * sway, y, sy }, (u) => [Math.sin(u * 5 + t / 130) * 3.4 * wet + sway * (1 - u) * 5, sx * (1 + .03 * wet * Math.sin(u * 7 - t / 170) + .05 * flat * u)]);
            if (wet > .02) {
                const pts = ([]), n = 5;
                for (let i = 0; i < n; i++) {
                    const u = i / (n - 1) - .5;
                    pts.push([X + u * W * .9 * sx, Y + Math.sin(i * 2 + t / 150) * 3 * wet + H * .1 * flat, R * (.78 + .10 * Math.sin(i * 1.7 + t / 210)) * (.4 + .6 * wet)]);
                }
                if (leg > .02)
                    for (const s of [-1, 1])
                        for (let j = 0; j < 6; j++) {
                            const q = j / 5, foot = me.y + H * .5;
                            pts.push([X + s * W * (.30 + .07 * Math.sin(q * 3)) + s * 5 * q - 4 * k * sway * q, mix(Y + H * .34, foot + 5, q), (j === 5 ? 17 : 12.5 - 1.5 * Math.sin(q * Math.PI)) * k * Math.min(1, leg * 1.5)]);
                        }
                gel(g, pts, t, C, .62 * Math.min(1, wet * 1.4));
            }
            one('stand', t >= LEGS[1], () => { for (const s of [-1, 1])
                drops(F, me.x + s * W * .34, me.y + H * .55, 6, 130 * k, ['#d5fff4', '#1f8f92']); });
            one('plop', t >= DROP[1], () => { drops(F, me.x, me.y + H * .4, 26, 330 * k, ['#d5fff4', '#1f8f92']); shove(S, me, { push: 10, far: 150 * k, list: rest(w) }); dust(w, me.x, me.y + H * .5, W * .55, 8); });
            if (wet > .5 && Math.random() < .12)
                F.dot('d', X + rnd(-.5, .5) * W, Y + H * .5, 0, 12, { c: ['#d5fff4', '#1f8f92'], r: rnd(1.4, 3) * k, life: rnd(.4, .7), fall: 380 });
            one('home', t >= END - 40, () => tw.put(.15));
        } };
});
const pseudopod = timed((w) => {
    ready(GEL);
    const { S, F, lo, hi: g, me, k } = w, p = foe(w, 125 * k), alone = p.el === me.el, tp = twin(w, p), l = alone ? null : line(me, p), REACH = [160, 760], GRIP = 860, OPEN = [1020, 1500], SHUT = [2080, 2300], PULL = [2420, 2920], END = 3060, one = once(), s = alone ? 1 : p.x >= me.x - 8 ? 1 : -1;
    const hinge = (-s), edge = ([p.x + s * p.w * .5, p.y]);
    const open = (t) => both(seg(t, OPEN)) * (1 - inn(seg(t, SHUT), 2)) - .05 * ring(t - SHUT[1], 90, 30) * (t > SHUT[1] ? 1 : 0);
    return { ms: END, begin() { tp.take(); go(w, me, 0, END, (t) => { const q = hold(t, REACH[0], REACH[1], PULL[0], PULL[1]), z = ring(t - PULL[1], 90, 34) * (t > PULL[1] ? 1 : 0); return { x: (l ? l.ux : 0) * 5 * k * q, y: (l ? l.uy : 0) * 5 * k * q, r: s * 2 * q, sx: 1 + .02 * q + .03 * z, sy: 1 - .07 * q + .05 * z }; }, 70); }, step(t) {
            const a = open(t) * 1.18, c = Math.cos(a), sn = Math.sin(a), hx = p.x + hinge * p.w * .5;
            if (tp.away) {
                if (a > .01) {
                    lo.save();
                    lo.beginPath();
                    lo.roundRect(p.l, p.t, p.w, p.h, 9);
                    lo.clip();
                    const G = lo.createLinearGradient(p.l, p.t, p.l, p.t + p.h);
                    G.addColorStop(0, '#2b1c12');
                    G.addColorStop(1, '#6d4a22');
                    lo.fillStyle = G;
                    lo.fillRect(p.l, p.t, p.w, p.h);
                    F.light(lo, p.x, p.y + p.h * .3, p.w * .62, .95 * Math.min(1, a), '255, 214, 130');
                    lo.restore();
                    F.light(lo, p.x, p.y, p.w * .75, .4 * Math.min(1, a), '255, 206, 120');
                }
                const pic = tp.pic;
                if (pic) {
                    const M = 26;
                    for (let i = 0; i < M; i++) {
                        const u = i / M, u1 = (i + 1) / M, x0 = hx - hinge * p.w * u * c, x1 = hx - hinge * p.w * u1 * c, z = 1 + .34 * sn * (u + .5 / M), sX = hinge < 0 ? u : 1 - u1, h = p.h * z;
                        g.drawImage(pic, sX * pic.width, 0, pic.width / M, pic.height, Math.min(x0, x1) - .3, p.y - h / 2 - 9 * k * sn * u, Math.abs(x1 - x0) + .7, h);
                    }
                    if (a > .02) {
                        g.save();
                        g.globalAlpha = .4 * sn;
                        g.fillStyle = '#0a0710';
                        g.beginPath();
                        const h1 = p.h * (1 + .34 * sn), xe = hx - hinge * p.w * c;
                        g.moveTo(hx, p.y - p.h / 2);
                        g.lineTo(xe, p.y - h1 / 2 - 9 * k * sn);
                        g.lineTo(xe, p.y + h1 / 2 - 9 * k * sn);
                        g.lineTo(hx, p.y + p.h / 2);
                        g.fill();
                        g.restore();
                    }
                }
            }
            const reach = both(seg(t, REACH)) * (1 - both(seg(t, PULL))), tipX = hx - hinge * p.w * c, tipY = p.y - 9 * k * sn * (tp.away ? 1 : 0), [ex, ey] = tp.away || t < GRIP ? [tipX, tipY] : edge, sx = me.x + (l ? l.ux : 0) * me.w * .3, sy = me.y + (l ? l.uy : 0) * me.h * .3;
            if (reach > .02) {
                const pts = ([]), dx = ex - sx, dy = ey - sy, D = Math.hypot(dx, dy) || 1, n = 15, bow = (Math.abs(dy) > Math.abs(dx) ? s * 34 : -30) * k;
                for (let i = 0; i < n; i++) {
                    const u = i / (n - 1) * reach, side = Math.sin(u * Math.PI) * bow + Math.sin(u * 8 - t / 110) * 5 * k * (1 - part(t, GRIP, OPEN[0])) * u;
                    pts.push([sx + dx * u - dy / D * side * (Math.abs(dy) > Math.abs(dx) ? -1 : 1), sy + dy * u + dx / D * side, (i === n - 1 ? 17 + 4 * hold(t, GRIP - 60, GRIP + 40, SHUT[1], PULL[0]) : mix(21, 11, i / n)) * k * Math.min(1, reach * 3)]);
                }
                gel(g, pts, t, SLIME, .95);
            }
            one('grip', t >= GRIP, () => { press(S, p.el, .2); drops(F, edge[0], edge[1], 7, 120 * k, ['#d5fff4', '#1f8f92']); });
            one('open', t >= OPEN[1], () => { spray(F, p.x, p.y, -Math.PI / 2, 1.4, 12, 170 * k, 'gold', { fall: -40, life: .8 }); });
            one('shut', t >= SHUT[1], () => { dust(w, p.x, p.y + p.h * .4, p.w * .5, 14); shove(S, p, { push: 7, far: 120 * k, list: rest(w, p) }); });
            one('home', t >= SHUT[1] + 240, () => tp.put(0));
        } };
});
function floorOf(n) { for (let e = n.parentElement; e; e = e.parentElement) {
    const m = getComputedStyle(e).backgroundColor.match(/[\d.]+/g);
    if (m && (m.length < 4 || Number(m[3]) > .6)) {
        const c = m.slice(0, 3).map((x) => Number(x) / 255);
        if (c[0] + c[1] + c[2] < 1.2)
            return c;
    }
} return [.09, .075, .12]; }
const chameleon = timed((w) => {
    ready(CHROMO);
    const { S, F, hi: g, me, view: v, k } = w, tw = twin(w, me), SH = floorOf(me.el), one = once(), END = 3440, RUN = [1660, 1960], HOME = [2700, 3000], sX = me.x > v.x ? -1 : 1, room = roomFor(w, me, sX, 0, 80 * k), side = room > 34 ? [sX * room, 0] : [0, (me.y > v.y ? -1 : 1) * me.h * 1.1];
    return { ms: END, begin() { tw.take(); }, step(t) {
            if (!tw.away)
                return;
            const q = both(seg(t, RUN)) * (1 - both(seg(t, HOME))), move = hump(t, RUN[0], RUN[1]) + hump(t, HOME[0], HOME[1]);
            const w1 = 1.62 * both(part(t, 80, 1300)), late = 1 - .98 * hold(t, RUN[0], RUN[0] + 200, RUN[1], RUN[1] + 560) - .98 * hold(t, HOME[0], HOME[0] + 160, HOME[0] + 260, HOME[0] + 700) * .55, on1 = w1 * clamp(late), out1 = part(t, END - 420, END - 30), fl = hold(t, 200, 500, 1200, 1500) + hold(t, RUN[0], RUN[0] + 80, RUN[1], RUN[1] + 500) + .7 * hump(t, HOME[0], END - 300);
            const o = { x: side[0] * q, y: side[1] * q, r: 3 * move * Math.sign(side[0] || 1), sx: 1 + .05 * move, sy: 1 - .07 * move }, hid = clamp((on1 - 1.1) / .4);
            tw.draw(g, o, 1 - .86 * hid * (1 - out1));
            coat(g, me, o, CHROMO, 0, { ON: on1, SH, FL: fl, t: t / 1000, AL: (1 - out1) * mix(1, .8, hid) }, 1.4);
            if (move > .2)
                for (let i = times(1); i--;)
                    F.puff('dust', me.x + (o.x || 0) + rnd(-.5, .5) * me.w, me.y + (o.y || 0) + me.h * .45, rnd(-40, 40), rnd(-20, 0), 4, rnd(8, 16) * k, .35, { a: .6 });
            one('still', t >= RUN[1], () => { shove(S, { ...me, x: me.x + side[0], y: me.y + side[1] }, { push: 3, far: 90 * k, list: rest(w) }); });
            one('home', t >= END - 20, () => tw.put(0));
        } };
});
const boulder = timed((w) => {
    ready(ROCK);
    const { S, F, lo, hi: g, me, view: v, k } = w, tw = twin(w, me), one = once(), END = 3560, L = cards(w), SCAN = [1000, 2760], l0 = L.filter((p) => p.y < me.y + 60).sort((a, b) => a.y - b.y || a.x - b.x), A = l0[0] || me, y0 = v.t + 10;
    const beam = (t) => { const u = seg(t, SCAN), a = both(part(u, 0, .42)), b = both(part(u, .42, .5)), c = inn(part(u, .74, 1), 1.6), sx = A.el === me.el ? v.l - 60 : A.x; return ([mix(sx, me.x, a) + Math.sin(u * 17) * 16 * (1 - b) + Math.sin(t / 130) * me.w * .16 * b * (1 - c) + (me.x > v.x ? -1 : 1) * c * (v.w * .9), mix(A.el === me.el ? me.y : Math.max(y0, A.y), me.y, a) + c * 40 * k]); };
    return { ms: END, begin() {
            tw.take();
            for (const p of L) {
                let T = 0, best = 1e9;
                for (let t = SCAN[0]; t < SCAN[1]; t += 30) {
                    const [x, y] = beam(t), d = Math.hypot(x - p.x, y - p.y);
                    if (d < best) {
                        best = d;
                        T = t;
                    }
                }
                if (best < 90 * k) {
                    tone(w, p, Math.max(SCAN[0], T - 260), T + 420, 'brightness(1.6) saturate(1.1)', .4, .55);
                    go(w, p, T - 200, T + 420, (t) => ({ y: -3 * hump(t, T - 200, T + 420), r: 1.2 * hump(t, T - 200, T + 420) }), 24);
                }
            }
        }, step(t) {
            if (!tw.away)
                return;
            const on1 = both(part(t, 80, 780)), shed = part(t, 2900, END - 40), [bx, by] = beam(t), lit = hold(t, SCAN[0], SCAN[0] + 220, SCAN[1] - 260, SCAN[1]), low = hold(t, 500, 860, 2880, 3240), fear = hold(t, 1780, 1860, 2300, 2380), o = { y: 3 * low, sx: 1 - .03 * low, sy: 1 - .03 * low };
            if (lit > .02) {
                F.light(lo, bx, by, 120 * k, .5 * lit, '255, 226, 160');
                F.light(lo, bx, by, 44 * k, .3 * lit, '255, 250, 226');
            }
            tw.draw(g, o, 1 - .9 * part(on1, .8, 1) * (1 - shed));
            coat(g, me, o, ROCK, 7, { ON: on1 * (1 - shed), LP: [bx - me.l + 7, by - me.t + 7, 1.15 * lit], AL: 1 }, 1.3);
            one('sit', t >= 820, () => { dust(w, me.x, me.y + me.h * .5, me.w * .55, 14); shove(S, me, { push: 4, far: 110 * k, list: rest(w) }); });
            if (t > 120 && t < 780 || shed > 0 && shed < .8)
                for (let i = times(shed > 0 ? 2 : .8); i--;)
                    F.shard(me.x + rnd(-.55, .55) * me.w, me.y + rnd(-.5, .6) * me.h, rnd(-70, 70), rnd(-40, 90), rnd(1.4, 4.6) * k, ['#8d8380', '#3a3436', '']);
            if (fear > .9)
                one('crumb', true, () => F.shard(me.x + me.w * .2, me.t, 16, -10, 3.2 * k, ['#a79c98', '#4a4244', ''], { life: 1.1 }));
            one('home', t >= END - 20, () => tw.put(0));
        } };
});
const autumn = timed((w) => {
    ready(LEAF);
    const { S, F, hi: g, me, view: v, k } = w, tw = twin(w, me), one = once(), END = 3400, GUST = 2080, N = Math.round(clamp(me.w * me.h / 330, 26, 58)), kind = leaves(8, k), dir = 1;
    const l = Array.from({ length: N }, (_, i) => { const u = (i * .618 + .13) % 1, y = (i * .37 + .2) % 1; return { c: kind[i % 8], a: 60 + i * (1080 / N) + rnd(-60, 60), d: rnd(560, 800), x: (u - .5) * me.w * 1.06, y: (y - .5) * me.h * 1.12, r: rnd(-2, 2), up: rnd(30, 120) * k, f: rnd(4, 9), g: GUST + (u * .5 + rnd(0, .3)) * 620, v: rnd(.8, 1.25), s: rnd(.85, 1.15) }; });
    return { ms: END, begin() { tw.take(); for (const p of near(w, me, 7))
            go(w, p, 40, END - 200, (t) => { const D = Math.hypot(p.x - me.x, p.y - me.y), q = (hold(t, 60, 300, 700, 1200) * .6 + hold(t, GUST, GUST + 160, GUST + 400, GUST + 900)) * Math.exp(-D / (260 * k)); return { x: dir * 8 * k * q, r: 2.6 * q * Math.sin(t / 90 + D) + 1.8 * q }; }, 70); }, step(t) {
            if (!tw.away)
                return;
            const load = l.filter((q) => t > q.a + q.d && t < q.g).length / N, wind = hold(t, 0, 200, 620, 1100) * .5 + hold(t, GUST - 60, GUST + 120, GUST + 460, GUST + 900);
            tw.draw(g, { x: 6 * k * wind * dir + Math.sin(t / 40) * wind * 1.2, y: 6 * k * load, r: 1.8 * wind, sx: 1 - .02 * load, sy: 1 - .05 * load });
            for (const q of l) {
                const u = part(t, q.a, q.a + q.d), gone = part(t, q.g, q.g + 560 / q.v);
                if (u <= 0 || gone >= 1)
                    continue;
                const X = me.x + q.x, Y = me.y + q.y + 6 * k * load * (u >= 1 ? 1 : 0);
                if (u < 1) {
                    const e = out(u, 1.6), x = mix(v.l - 50 * k, X, e), y = Y - q.up * (1 - e) - Math.sin(u * Math.PI * 2.4) * 22 * k * (1 - e);
                    lay(g, q.c, x, y, q.r + (1 - e) * 6, (1 - e) * q.f, q.s);
                    continue;
                }
                const z = ring(t - q.a - q.d, 90, 40), b = inn(gone, 1.7);
                lay(g, q.c, X + b * (v.l + v.w - X + 70) * dir + 6 * wind * (1 - gone), Y - Math.sin(gone * 2.4) * 74 * k * q.v + gone * 20, q.r + gone * 9 + .12 * wind * Math.sin(t / 50 + q.f), .25 * z + gone * q.f * 1.6, q.s);
            }
            if (wind > .3)
                for (let i = times(1.6 * wind); i--;)
                    F.dot('s', me.x + rnd(-1, .6) * v.w * .5, me.y + rnd(-1.6, 1.6) * me.h, rnd(380, 800), rnd(-30, 30), { ramp: [[.5, '#f2dcb8'], [1, '#a07a4c']], r: rnd(.4, 1.1), life: rnd(.25, .5), drag: .4, len: .03, a: .55 });
            one('blow', t >= GUST, () => shove(S, { ...me, x: me.x - 200 }, { push: 5, far: 260 * k, list: [] }));
            one('home', t >= END - 40, () => tw.put(0));
        } };
});
const SNOW = { CA: [.34, .45, .68], CB: [1, 1, 1], EM: 0 };
const winter = timed((w) => {
    ready(DRIFT);
    const { S, F, hi: g, me, view: v, k } = w, tw = twin(w, me), one = once(), FULL = 1720, SHAKE = 2080, SLIDE = 2300, HIT = 2760, END = 3420, pad = me.h * .72 + 8, drop0 = Math.min(me.h * 1.5 + 30, v.t + v.h - me.y + 40), L = near(w, me, 5);
    return { ms: END, begin() { tw.take(); for (const p of L)
            tone(w, p, 200, END - 60, 'brightness(.86) saturate(.6) hue-rotate(-14deg)', .3, .7); }, step(t) {
            if (!tw.away)
                return;
            const am = both(part(t, 220, FULL)), slide = inn(part(t, SLIDE, HIT), 1.9), load = am * (1 - part(t, SLIDE, SLIDE + 160)), shake = hold(t, SHAKE, SHAKE + 40, SLIDE - 30, SLIDE + 60), up = ring(t - SLIDE - 60, 190, 60) * (t > SLIDE + 60 ? 1 : 0), chill = am * (1 - part(t, HIT, END - 80));
            const o = { x: Math.sin(t / 15) * 3 * k * shake, y: 10 * k * load - 7 * k * up, r: .8 * shake * Math.sin(t / 22), sx: 1 - .025 * load, sy: 1 - .07 * load + .05 * up };
            tw.draw(g, o);
            on(g, me, o, () => { g.beginPath(); g.roundRect(-me.w / 2, -me.h / 2, me.w, me.h, 9); g.fillStyle = `rgba(150, 190, 240, ${.26 * chill})`; g.fill(); });
            if (am > .02 && slide < 1)
                coat(g, me, { x: (o.x || 0) + 16 * k * slide, y: (o.y || 0) + drop0 * slide, r: 9 * slide, sx: 1, sy: 1 - .18 * slide }, DRIFT, pad, { AM: am, CV: .74 * am, CUT: 0, t: t / 1000, AL: 1, S: 2, ...SNOW }, 1.2);
            const fall = hold(t, 0, 300, 2300, 3000);
            for (let i = times(1.5 * fall * Math.sqrt(w.f)); i--;)
                F.dot('s', me.x + rnd(-.9, .9) * me.w, me.t - rnd(70, 150) * k, rnd(-26, 26), rnd(110, 210), { ramp: [[.7, '#ffffff'], [1, '#c3d6f2']], r: rnd(.9, 2.5), life: rnd(.5, .9), drag: .2, len: .001 });
            if (t > SLIDE && t < HIT)
                for (let i = times(2.4); i--;)
                    F.puff('cold', me.x + rnd(-.5, .5) * me.w, me.y + drop0 * slide + rnd(-.4, .4) * me.h, rnd(-50, 50), rnd(-40, 30), 6, rnd(16, 32) * k, rnd(.35, .6), { a: .7 });
            one('land', t >= HIT, () => { const y = me.y + drop0; for (let i = 26; i--;) {
                const s = i % 2 ? 1 : -1;
                F.puff(i % 3 ? 'cold' : 'fog', me.x + rnd(-.5, .5) * me.w, y, s * rnd(40, 300) * k, rnd(-120, 0), 9, rnd(26, 56) * k, rnd(.45, .9), { a: .8 });
                F.dot('s', me.x + rnd(-.5, .5) * me.w, y, s * rnd(40, 320), rnd(-260, -60), { ramp: [[.6, '#ffffff'], [1, '#c3d6f2']], r: rnd(1, 3), life: rnd(.4, .8), fall: 620, len: .002 });
            } shove(S, { ...me, y }, { push: 9, far: 150 * k, list: rest(w) }); });
            one('home', t >= END - 40, () => tw.put(0));
        } };
});
const spring = timed((w) => {
    ready(DRIFT, BLOOM);
    const { S, F, hi: g, me, view: v, k } = w, tw = twin(w, me), one = once(), END = 3440, PUSH = [900, 1240, 1600], pad = me.h * .4 + 6, N = Math.round(clamp((me.w + me.h) / 17, 11, 20)), pics = [0, 1, 2].map((i) => blossom(i, (i === 0 ? 34 : 27) * k));
    const B = Array.from({ length: N }, (_, i) => { const [x, y] = around(me, (i + .5) / N + rnd(-.012, .012), rnd(-3, 3)); return { x: x - me.x, y: y - me.y, f: pics[(i * 2) % 3], a: 1280 + ((i * 7) % N) * (720 / N), s: rnd(.8, 1.2), r: rnd(-.6, .6), g: 2700 + ((i * 5) % N) * 18, w: rnd(-1, 1) }; });
    return { ms: END, begin() { tw.take(); PUSH.forEach((T, i) => S.when(T, () => { shove(S, me, { push: 4 + 2 * i, far: 120 * k, list: rest(w) }); for (let j = 9; j--;)
            F.shard(me.x + rnd(-.5, .5) * me.w, me.t + me.h, rnd(-90, 90), rnd(-30, 60), rnd(1.2, 3.2) * k, ['#7a6248', '#3a2d22', '']); })); }, step(t) {
            if (!tw.away)
                return;
            const ice = part(t, 0, 160) * (1 - part(t, 260, 960)), up = PUSH.reduce((n, T, i) => n + (both(part(t, T, T + 130)) + .5 * ring(t - T - 130, 90, 40) * (t > T + 130 ? 1 : 0)) * (4 + 2.4 * i), 0) * (1 - both(part(t, END - 560, END - 60))), tilt = PUSH.reduce((n, T, i) => n + (i % 2 ? 1 : -1) * hump(t, T, T + 360) * (2.4 + i * .5), 0), o = { y: -up * k, r: tilt, sx: 1, sy: 1 + .04 * hump(t, PUSH[2], PUSH[2] + 400) };
            shade(w, me.x, me.y, up * 1.1);
            tw.draw(g, o);
            if (ice > .02)
                coat(g, me, o, DRIFT, pad, { AM: .34 * ice, CV: .5 * ice, CUT: 0, t: t / 1000, AL: Math.min(1, ice * 2), S: 5, ...SNOW });
            if (t > 240 && t < 1050)
                for (let i = times(.8); i--;)
                    F.dot('d', me.x + rnd(-.5, .5) * me.w, me.t + me.h + 2, 0, rnd(10, 40), { c: ['#ffffff', '#7fb2dc'], r: rnd(1.4, 3) * k, life: rnd(.4, .7), fall: 620 });
            for (const b of B) {
                const u = part(t, b.a, b.a + 460);
                if (u <= 0)
                    continue;
                const off = inn(part(t, b.g, b.g + 520), 1.5), i = Math.min(6, Math.floor(out(u, 1.6) * 6.99)), sway = Math.sin(t / 260 + b.w * 5) * .1;
                on(g, me, o, () => lay(g, b.f[i], b.x + off * (60 + 90 * b.s) * k, b.y - off * 70 * k * b.s + Math.sin(off * 7 + b.w) * 14 * off, b.r + sway + off * 4 * b.w, off * 5 * b.w, b.s * (.35 + .65 * out(u, 2)) * (1 - .35 * off), 1 - part(off, .72, 1)));
            }
            if (t > 1500 && t < END - 300)
                for (let i = times(.8); i--;)
                    F.dot('s', me.x + rnd(-.6, .6) * me.w, me.y + rnd(-.8, .6) * me.h, rnd(-14, 30), rnd(-44, -12), { ramp: [[.5, '#fff6c8'], [1, '#f1c04e']], r: rnd(.6, 1.5), life: rnd(.6, 1.2), drag: .3, len: .002 });
            one('home', t >= END - 40, () => tw.put(0));
        } };
});
const summer = timed((w) => {
    ready(DAPPLE);
    const { S, F, lo, hi: g, me, view: v, k } = w, tw = twin(w, me), one = once(), NOON = [1320, 1860], END = 3460, RAD = clamp(v.w * .55, 170, 300) * Math.min(1.1, k), L = near(w, me, 9);
    return { ms: END, begin() { tw.take(); for (const p of L) {
            const n = Math.exp(-Math.hypot(p.x - me.x, p.y - me.y) / (220 * k));
            go(w, p, NOON[0], END - 100, (t) => { const q = hold(t, NOON[0], NOON[1], 2500, END - 160) * n; return { y: -4 * q + 1.6 * q * Math.sin(t / 90 + p.y), sx: 1 + .02 * q, sy: 1 + .05 * q * Math.sin(t / 110 + p.x) }; }, 90);
        } S.when(NOON[1] - 120, () => shove(S, me, { push: 5, far: 170 * k, list: [] })); }, step(t) {
            if (!tw.away)
                return;
            const a = part(t, 0, 520) * (1 - part(t, END - 700, END - 60)), noon = both(seg(t, NOON)) * (1 - .6 * part(t, 2500, END - 200)), hot = noon * a, rise = hold(t, NOON[0], NOON[1], 2600, END - 120);
            pool(lo, DAPPLE, me.x, me.y, RAD, RAD, { RAD, PW: .85 * a * (1 - .25 * noon), NO: noon * .75, t: t / 1000 }, .8);
            tw.bend(g, { y: -5 * k * rise, sx: 1 + .03 * rise, sy: 1 + .03 * rise }, (u) => [Math.sin(u * 13 - t / 62) * 3 * hot * k + Math.sin(u * 29 - t / 37) * 1 * hot, 1 + .012 * hot * Math.sin(u * 17 - t / 80)], 30);
            on(g, me, { y: -5 * k * rise, sx: 1 + .03 * rise, sy: 1 + .03 * rise }, () => { g.beginPath(); g.roundRect(-me.w / 2, -me.h / 2, me.w, me.h, 9); g.clip(); g.globalCompositeOperation = 'lighter'; put(g, DAPPLE, -me.w / 2, -me.h / 2, me.w, me.h, 1, { C: [me.w / 2, me.h / 2], RAD: me.w * .8, PW: .62 * a, NO: noon * .55, t: t / 1000 + 3 }); });
            for (let i = times(.9 * a + 1.2 * hot); i--;)
                F.dot('s', me.x + rnd(-.8, .8) * me.w, me.y + rnd(-1, 1.2) * me.h, rnd(-16, 16), rnd(-60, -14) * (1 + hot), { ramp: [[.4, '#fffbe2'], [1, '#ffbe4a']], r: rnd(.6, 1.7), life: rnd(.6, 1.3), drag: .3, len: .003 });
            if (hot > .5)
                for (let i = times(.5); i--;)
                    F.puff('snd', me.x + rnd(-.5, .5) * me.w, me.t - 4, rnd(-8, 8), rnd(-90, -50), 6, rnd(18, 34) * k, rnd(.5, .8), { a: .22 });
            one('home', t >= END - 40, () => tw.put(0));
        } };
});
const YEAR = { autumn, winter, spring, summer };
const season = (w) => { var _a; return (YEAR[(_a = w.opts) === null || _a === void 0 ? void 0 : _a.way] || autumn)(w); };
const bit = (d, draw) => { const c = document.createElement('canvas'); c.width = c.height = Math.ceil(d * 4); const g = (c.getContext('2d')); g.scale(2, 2); g.translate(d, d); draw(g, d); return c; };
const flake = (d, i) => bit(d, (g) => {
    if (i === 3) {
        chunk(g, 0, 0, d * .5, 2, [i, i * 2, i * 3], i + 2);
        return;
    }
    for (let n = 9; n--;) {
        const a = n * 2.4 + i, r = d * (.32 - .02 * n), x = Math.cos(a) * d * .055 * n, y = Math.sin(a) * d * .05 * n, G = g.createRadialGradient(x - r * .4, y - r * .5, 0, x, y, r);
        G.addColorStop(0, '#ffffff');
        G.addColorStop(.6, '#d5e4f6');
        G.addColorStop(1, 'rgba(142, 170, 210, 0)');
        g.fillStyle = G;
        g.beginPath();
        g.arc(x, y, r, 0, 7);
        g.fill();
    }
});
const sunny = (d) => bit(d / 2, (g, r) => { const G = g.createRadialGradient(0, 0, 0, 0, 0, r); G.addColorStop(0, 'rgba(255, 226, 150, .17)'); G.addColorStop(.52, 'rgba(255, 200, 96, .15)'); G.addColorStop(.7, 'rgba(255, 160, 50, .09)'); G.addColorStop(1, 'rgba(255, 130, 30, 0)'); g.fillStyle = G; g.fillRect(-r, -r, r * 2, r * 2); });
const WHIRL = {
    autumn: { bits: (k) => leaves(8, k * .9), ramp: [[.5, '#ffd28a'], [1, '#c0602a']], rgb: '255, 170, 80', rain: 'dust' },
    winter: { bits: (k) => [0, 1, 2, 3].map((i) => flake((8 + i * 3) * k, i)), ramp: [[.6, '#ffffff'], [1, '#a9c8f0']], rgb: '190, 220, 255', rain: 'cold' },
    spring: { bits: (k) => [0, 1, 2].flatMap((i) => blossom(i, 27 * k, 4).slice(1)), ramp: [[.5, '#ffeef2'], [1, '#f59ab4']], rgb: '255, 200, 214', rain: 'fog' },
    summer: { bits: (k) => [0, 1, 2].map((i) => sunny((26 + 12 * i) * k)), ramp: [[.4, '#fffbe2'], [1, '#ffb63c']], rgb: '255, 208, 110', rain: '' },
};
export const seasonStep = timed((w) => {
    var _a;
    const id = ((_a = w.opts) === null || _a === void 0 ? void 0 : _a.kin) || 'autumn', Y = WHIRL[id] || WHIRL.autumn, { S, F, lo, hi: g, me, k } = w, tw = twin(w, me), p = other(w, 190 * k), dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, one = once(), kind = Y.bits(k), N = id === 'summer' ? 30 : 34, warm = id === 'summer';
    const J = [{ t: 40, a: 0, b: 1 }, { t: 1960, a: 1, b: 0 }], SPIN = 620, FLY = 560, DOWN = 520, END = J[1].t + SPIN + FLY + DOWN + 40, l = Array.from({ length: N }, (_, i) => ({ c: kind[i % kind.length], a: i * 2.4, r: .35 + .75 * ((i * .618) % 1), s: rnd(.8, 1.2), d: ((i * .37) % 1), f: rnd(4, 9), h: rnd(-1, 1) }));
    return { ms: END, begin() { tw.take(); if (p.el !== me.el)
            go(w, p, 700, END - 300, (t) => { const s = dx >= 0 ? 1 : -1, q = hold(t, 760, 1200, 2300, 2760); return { x: s * Math.min(24 * k, roomFor(w, p, s, 0, 60)) * q, r: s * 5 * q, sx: 1 - .06 * q, sy: 1 - .06 * q }; }, 60); }, step(t) {
            if (!tw.away)
                return;
            const j = t < J[1].t ? J[0] : J[1], u = t - j.t, gone = both(part(u, SPIN * .5, SPIN)), back = both(part(u, SPIN + FLY, SPIN + FLY + DOWN * .55)), here = u < SPIN ? j.a : j.b, q = u < SPIN ? 1 - gone : back, tz = u < SPIN ? part(u, 0, SPIN) : 1 - back;
            if (q > .01)
                tw.draw(g, { x: dx * here, y: dy * here - 10 * k * tz, r: 10 * tz * tz * (j.a ? -1 : 1), sx: mix(.55, 1, q), sy: mix(.5, 1, q) }, Math.min(1, q * 1.6));
            const live = part(u, 0, 160) * (1 - part(u, SPIN + FLY + DOWN - 160, SPIN + FLY + DOWN));
            if (live > .01)
                for (const b of l) {
                    const f = both(clamp((u - SPIN * .72 - b.d * 190) / FLY)), c = mix(j.a, j.b, f), arc = Math.sin(f * Math.PI), turn = b.a + u / 170 * (1.2 - .4 * b.r) + f * 3, open = u < SPIN ? 1.7 - .95 * both(part(u, 0, SPIN)) : 1 + 1.2 * inn(part(u, SPIN + FLY, SPIN + FLY + DOWN), 1.4), R = b.r * open * (1 - .55 * arc), x = me.x + dx * c - dy / D * b.h * 46 * k * arc + Math.cos(turn) * me.w * .5 * R, y = me.y + dy * c + dx / D * b.h * 46 * k * arc + Math.sin(turn) * me.h * .72 * R - 26 * k * arc;
                    if (warm)
                        g.globalCompositeOperation = 'lighter';
                    lay(g, b.c, x, y, turn * .7 + b.a, warm ? 0 : u / 90 + b.f, b.s * (.4 + .6 * live), live);
                    g.globalCompositeOperation = 'source-over';
                    if (Math.random() < .06)
                        F.dot('s', x, y, rnd(-30, 30), rnd(-30, 30), { ramp: Y.ramp, r: rnd(.6, 1.6), life: rnd(.4, .9), fall: 40, len: .004 });
                }
            F.light(lo, me.x + dx * here, me.y + dy * here, me.w * .6, .34 * hold(u, 200, SPIN, SPIN + FLY, SPIN + FLY + DOWN), Y.rgb);
            for (const o of J) {
                one('go' + o.t, t >= o.t + SPIN * .85, () => { if (Y.rain)
                    for (let i = 9; i--;)
                        F.puff((Y.rain), me.x + dx * o.a + rnd(-.5, .5) * me.w, me.y + dy * o.a + rnd(-.4, .4) * me.h, rnd(-60, 60), rnd(-60, 20), 6, rnd(16, 34) * k, rnd(.4, .7), { a: .5 }); });
                one('in' + o.t, t >= o.t + SPIN + FLY + DOWN * .5, () => { dust(w, me.x + dx * o.b, me.y + dy * o.b + me.h * .45, me.w * .45, 8); shove(S, { ...me, x: me.x + dx * o.b, y: me.y + dy * o.b }, { push: 6, far: 120 * k, list: rest(w, p) }); });
            }
            one('home', t >= END - 20, () => tw.put(.2));
        } };
});
const wood = timed((w) => {
    ready(RINGS);
    const { S, F, lo, hi: g, me, k } = w, tw = twin(w, me), one = once(), GROW = [160, 1500], FIND = [1640, 2300], END = 3500, HIT = [.62, .3, .82, .46], T0 = FIND[0], N = 9;
    const look = (t) => { const u = seg(t, FIND) * 3, i = Math.min(2, Math.floor(u)); return mix(HIT[i], HIT[i + 1], both(clamp((u - i) * 1.25))); };
    return { ms: END, begin() { tw.take(); }, step(t) {
            if (!tw.away)
                return;
            const q = seg(t, GROW), gr = .04 + .96 * (Math.floor(q * N) + both(q * N % 1)) / N, tick = q > 0 && q < 1 ? hump(q * N % 1, 0, 1) : 0, found = both(part(t, FIND[1], FIND[1] + 260)), hp = Math.max(.55 * hold(t, T0 - 60, T0 + 80, FIND[1], FIND[1] + 10), found) * (1 - part(t, END - 520, END - 100)), off = part(t, END - 420, END - 20), z = ring(t - FIND[1] - 80, 170, 52) * (t > FIND[1] + 80 ? 1 : 0), o = { y: -3 * k * found * (1 - off), sx: 1 + .012 * tick + .03 * z, sy: 1 + .035 * tick + .05 * z };
            tw.draw(g, o);
            coat(g, me, o, RINGS, 0, { GR: gr, HL: look(t), HP: hp, AL: 1 - off }, 1.5);
            F.light(lo, me.x, me.y, me.w * .72, .5 * found * (1 - off), '255, 190, 90');
            const n = Math.floor(q * N);
            if (q > 0 && q < 1)
                one('r' + n, n > 0, () => { shove(S, me, { push: 2 + n * .35, far: 100 * k, list: near(w, me, 5).map((p) => p.el) }); for (let i = 4; i--;)
                    F.puff('dust', me.x + rnd(-.5, .5) * me.w, me.y + (i % 2 ? 1 : -1) * me.h * .5, rnd(-20, 20), rnd(-20, 20), 3, rnd(7, 13) * k, .4, { a: .5 }); });
            one('found', t >= FIND[1] + 80, () => spray(F, me.x, me.y, -Math.PI / 2, Math.PI, 24, 200 * k, 'gold', { fall: -30, life: .9 }));
            if (found > .5 && off < .5)
                for (let i = times(.5); i--;)
                    F.dot('s', me.x + rnd(-.45, .45) * me.w, me.y + rnd(-.4, .4) * me.h, rnd(-10, 10), rnd(-50, -16), { ramp: [[.5, '#ffe9b4'], [1, '#d88a2c']], r: rnd(.6, 1.5), life: rnd(.6, 1.1), len: .003 });
            one('home', t >= END - 20, () => tw.put(0));
        } };
});
const seabed = timed((w) => {
    ready(DEEP, STAR);
    const { S, F, lo, hi: g, me, view: v, k } = w, tw = twin(w, me), one = once(), OPEN = [40, 640], SINK = [420, 1300], REST = 1300, GIFT = [1560, 2080], RISE = [2260, 2900], END = 3480, RAD = Math.min(me.w * .74 + 16, v.w * .62), SQ = clamp((me.h * .5 + 44 * k) / RAD, .42, .8), H = RAD * SQ, L = near(w, me, 6), sx0 = me.w * .2, sy0 = me.h * .52;
    const wide = (t) => out(seg(t, OPEN), 2) * (1 - inn(part(t, END - 520, END - 80), 1.5));
    return { ms: END, begin() { tw.take(); for (const p of L) {
            const dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 1, n = Math.exp(-d / (210 * k));
            go(w, p, 40, END, (t) => { const q = wide(t) * n, r = ring(t - RISE[1], 300, 90) * (t > RISE[1] ? 1 : 0) * n; return { x: dx / d * 9 * k * q, y: dy / d * 9 * k * q + 2.4 * q * Math.sin(t / 260 + dx * .02) + 7 * r, r: 1.8 * q * Math.sin(t / 310 + dy * .02) }; }, 80);
        } }, step(t) {
            if (!tw.away)
                return;
            const q = wide(t), dp = both(seg(t, SINK)) * (1 - both(seg(t, RISE))), wob = Math.sin(t / 300), bed = ring(t - REST, 160, 60) * (t > REST ? 1 : 0), pop = hump(t, RISE[1] - 80, RISE[1] + 300);
            pool(lo, DEEP, me.x, me.y, RAD + 4, H + 4, { RAD: RAD * q, SQ, DP: .35 + .5 * dp, t: t / 1000, AL: 1, OV: 0 });
            const o = { x: 9 * k * wob * dp * (1 - part(t, REST - 200, REST)), y: 9 * k * dp + 2 * bed - 13 * k * pop, r: 4 * Math.sin(t / 240) * hump(t, SINK[0], SINK[1]) + 2 * dp * Math.sin(t / 420), sx: 1 - .20 * dp + .03 * pop, sy: 1 - .20 * dp + .05 * pop };
            lo.save();
            lo.globalAlpha = .55 * q;
            shade(w, me.x + (o.x || 0), me.y + 12 * k * (1 - dp), 14 * (1 - dp) + 2, 1 - .2 * dp);
            lo.restore();
            tw.draw(g, o);
            if (dp > .02)
                pool(g, DEEP, me.x, me.y, RAD + 4, H + 4, { RAD: RAD * q, SQ, DP: dp, t: t / 1000, AL: Math.min(1, dp * 1.1), OV: 1 }, .8);
            const f = seg(t, GIFT);
            if (f > 0 && f < 1)
                spark(g, me.x + mix(sx0, 0, both(f)), me.y + mix(sy0, 0, both(f)) - Math.sin(f * Math.PI) * 20 * k, 34 * k, Math.min(1, f * 6), t);
            if (t > GIFT[1])
                F.light(g, me.x, me.y, me.w * .45, .42 * (1 - part(t, GIFT[1], GIFT[1] + 520)), '190, 255, 236');
            if (t > SINK[0] && t < RISE[1])
                for (let i = times(.45 + .8 * hump(t, SINK[0], SINK[1]) + .9 * hump(t, RISE[0], RISE[1])); i--;)
                    F.dot('d', me.x + rnd(-.4, .4) * me.w, me.y + rnd(-.3, .4) * me.h, rnd(-8, 8), rnd(-70, -36), { c: ['rgba(214, 255, 250, .55)', 'rgba(120, 220, 224, .5)'], r: rnd(1.2, 3.4) * k, life: rnd(.5, 1), fall: -60 });
            one('bed', t >= REST, () => { for (let i = 10; i--;)
                F.puff('dust', me.x + rnd(-.45, .45) * me.w, me.y + me.h * .45, rnd(-40, 40), rnd(-26, 0), 5, rnd(12, 24) * k, rnd(.6, 1), { a: .5 }); });
            one('up', t >= RISE[1], () => { drops(F, me.x, me.y, 30, 300 * k, ['#e6fffb', '#3aa7b0']); shove(S, me, { push: 5, far: 150 * k, list: [] }); });
            one('home', t >= END - 40, () => tw.put(0));
        } };
});
const ASH = { CA: [.10, .10, .125], CB: [.60, .59, .62] };
const ashes = timed((w) => {
    ready(DRIFT);
    const { S, F, lo, hi: g, me, view: v, k } = w, tw = twin(w, me), one = once(), FULL = 1560, WIND = [2060, 2760], END = 3500, pad = me.h * .5 + 8, L = near(w, me, 6);
    return { ms: END, begin() { tw.take(); for (const p of L) {
            tone(w, p, 100, END - 80, 'brightness(.55) saturate(.25)', .35, .66);
            go(w, p, WIND[0], END - 80, (t) => { const q = hold(t, WIND[0], WIND[0] + 200, WIND[1] - 100, WIND[1] + 300); return { x: 4 * q, r: 1.2 * q * Math.sin(t / 70 + p.y) }; }, 40);
        } }, step(t) {
            if (!tw.away)
                return;
            const am = both(part(t, 160, FULL)), cut = seg(t, WIND), quiet = hold(t, FULL - 200, FULL, WIND[0] - 40, WIND[0] + 60), warm = part(t, WIND[0] + 150, WIND[1]) * (1 - part(t, END - 420, END - 60)), o = { y: 7 * k * am * (1 - cut), sx: 1, sy: 1 - .04 * am * (1 - cut) };
            tw.draw(g, o);
            on(g, me, o, () => { g.beginPath(); g.roundRect(-me.w / 2, -me.h / 2, me.w, me.h, 9); g.fillStyle = `rgba(24, 22, 28, ${.5 * am * (1 - cut)})`; g.fill(); if (warm > .01) {
                g.clip();
                g.globalCompositeOperation = 'lighter';
                const x = (cut - .5) * me.w * 1.2, G = g.createRadialGradient(x, me.h * .4, 2, x, me.h * .4, me.w * .7);
                G.addColorStop(0, `rgba(255, 120, 40, ${.5 * warm})`);
                G.addColorStop(1, 'rgba(120, 20, 10, 0)');
                g.fillStyle = G;
                g.fillRect(-me.w / 2, -me.h / 2, me.w, me.h);
            } });
            if (am > .02 && cut < 1)
                coat(g, me, o, DRIFT, pad, { AM: .72 * am, CV: 1.02 * am, CUT: cut, EM: .2 * quiet + .95 * Math.min(1, cut * 3), t: t / 1000, AL: 1, S: 7, ...ASH }, 1.2);
            F.light(lo, me.x + (cut - .5) * me.w, me.y, me.w * .5, .3 * warm, '255, 110, 50');
            const fall = hold(t, 0, 260, FULL - 100, FULL + 500);
            for (let i = times(1.3 * fall * Math.sqrt(w.f)); i--;)
                F.dot('s', me.x + rnd(-.9, .9) * me.w, me.t - rnd(60, 150) * k, rnd(-22, 22), rnd(70, 150), { ramp: [[.7, '#b9b6bd'], [1, '#6d6a72']], r: rnd(.9, 2.3), life: rnd(.6, 1.1), drag: .2, len: .001 });
            if (cut > 0 && cut < 1) {
                const x = me.l + cut * me.w * 1.2;
                for (let i = times(3.4); i--;) {
                    F.puff('dust', x + rnd(-14, 14), me.y + rnd(-.8, .5) * me.h, rnd(160, 440), rnd(-90, 10), 6, rnd(16, 38) * k, rnd(.45, .9), { a: .75 });
                    F.dot('s', x, me.y + rnd(-.6, .5) * me.h, rnd(140, 480), rnd(-120, 20), i % 3 ? { ramp: [[.6, '#a9a6ad'], [1, '#55525a']], r: rnd(.6, 1.7), life: rnd(.4, .9), drag: .5, len: .012 } : { ramp: [[.4, '#ffe0a0'], [1, '#e0481c']], r: rnd(.6, 1.5), life: rnd(.5, 1), fall: -50, len: .01 });
                }
            }
            if (warm > .3)
                for (let i = times(.4); i--;)
                    F.spark(me.x + rnd(-.5, .5) * me.w, me.y + rnd(-.3, .4) * me.h, rnd(-14, 14), rnd(-60, -24), 'fire', { life: rnd(.5, 1), fall: -20 });
            one('home', t >= END - 40, () => { tw.put(0); void S; });
        } };
});
export const shatter = (W, H, seeds) => seeds.map((a, i) => {
    let l = [[0, 0], [W, 0], [W, H], [0, H]];
    seeds.forEach((b, j) => { if (i === j)
        return; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = b[0] - a[0], ny = b[1] - a[1], f = (p) => (p[0] - mx) * nx + (p[1] - my) * ny, r = ([]); l.forEach((p, n) => { const q = l[(n + 1) % l.length], u = f(p), z = f(q); if (u <= 0)
        r.push(p); if (u * z < 0) {
        const c = u / (u - z);
        r.push([mix(p[0], q[0], c), mix(p[1], q[1], c)]);
    } }); l = r; });
    return l;
});
const tablets = timed((w) => {
    ready(TABLET);
    const { S, F, lo, hi: g, me, view: v, k } = w, tw = twin(w, me), one = once(), W = me.w + 8, H = me.h + 8, N = Math.round(clamp(W / 26, 7, 13)), POUR = [1720, 2240], END = 3480, slab = once1(TABLET, W, H, { S: 3, LT: .12 }), lit = once1(TABLET, W, H, { S: 3, LT: 1.1 });
    const seeds = Array.from({ length: N }, (_, i) => ([W * (i + .5 + .3 * Math.sin(i * 5)) / N, H * (.5 + .34 * (i % 2 ? 1 : -1) + .12 * Math.sin(i * 3))])), bits = shatter(W, H, seeds).map((l, i) => { const a = i * 2.4 + .6, far = Math.max(v.w, 300) * .62; return { l, c: seeds[i], a: 60 + ((i * 5) % N) * (980 / N), d: 640, x: Math.cos(a) * far, y: Math.sin(a) * far * .8, r: (i % 2 ? 1 : -1) * (1.6 + (i % 3) * .7) }; });
    const last = Math.max(...bits.map((b) => b.a + b.d));
    return { ms: END, begin() { tw.take(); }, step(t) {
            if (!tw.away)
                return;
            const knock = bits.reduce((n, b) => n + ring(t - b.a - b.d, 60, 24) * (t > b.a + b.d ? 1 : 0), 0), pour = seg(t, POUR), off = part(t, END - 460, END - 20), glow = hold(t, POUR[1] - 100, POUR[1] + 160, END - 700, END - 200), sit = bits.filter((b) => t >= b.a + b.d).length / N, lift = hump(t, last, POUR[0] + 200), o = { x: 0, y: 2.4 * knock + 2 * sit - 3 * k * lift, r: .3 * knock, sx: 1, sy: 1 - .015 * knock };
            tw.draw(g, o, 1 - .5 * part(sit, .8, 1) * (1 - off));
            F.light(lo, me.x, me.y, me.w * .7, .42 * glow, '196, 214, 255');
            for (const b of bits) {
                const u = part(t, b.a, b.a + b.d);
                if (u <= 0)
                    continue;
                const e = inn(1 - u, 1.7), z = 1 + .9 * e, z1 = u >= 1 ? ring(t - b.a - b.d, 70, 26) : 0, x = b.x * e, y = b.y * e - Math.sin(u * Math.PI) * 24 * k;
                if (u < 1 && u > .2)
                    F.light(lo, me.x + x + b.c[0] - W / 2, me.y + y + b.c[1] - H / 2, 26 * k, .16 * u, '190, 206, 255');
                g.save();
                g.globalAlpha *= Math.min(1, u * 4) * (1 - off);
                g.translate(me.x + x + (o.x || 0) + b.c[0] - W / 2, me.y + y + (o.y || 0) + b.c[1] - H / 2);
                g.rotate(b.r * e + (o.r || 0) * Math.PI / 180);
                g.scale(z, z * (1 - .55 * Math.sin(Math.min(1, e * 1.4) * Math.PI) * .8));
                g.translate(-b.c[0], -b.c[1] + 1.5 * z1);
                g.beginPath();
                b.l.forEach(([X, Y], i) => (i ? g.lineTo(X, Y) : g.moveTo(X, Y)));
                g.closePath();
                g.save();
                g.clip();
                g.drawImage(slab, 0, 0, W, H);
                if (glow > .02) {
                    g.globalAlpha *= glow;
                    g.drawImage(lit, 0, 0, W, H);
                }
                g.restore();
                g.lineJoin = 'round';
                g.lineWidth = 1.1;
                g.strokeStyle = 'rgba(12, 12, 20, .9)';
                g.stroke();
                g.restore();
                one('b' + bits.indexOf(b), u >= 1, () => { F.puff('dust', me.x + b.c[0] - W / 2, me.y + b.c[1] - H / 2, rnd(-30, 30), rnd(-30, 0), 5, 18 * k, .4, { a: .7 }); for (let i = 5; i--;)
                    F.shard(me.x + b.c[0] - W / 2, me.y + b.c[1] - H / 2, rnd(-130, 130), rnd(-130, 60), rnd(1, 2.6) * k, ['#b6bac8', '#4a4d5a', '']); });
            }
            if (pour > 0 && off < 1) {
                g.save();
                g.globalAlpha *= 1 - off;
                g.beginPath();
                g.rect(me.l - 10, me.t - 20, (W + 14) * pour + 2, H + 40);
                g.clip();
                g.translate(me.x - W / 2, me.y + (o.y || 0) - H / 2);
                g.lineJoin = g.lineCap = 'round';
                for (const [lw, c] of ([[6, 'rgba(150, 176, 255, .28)'], [2.6, '#8d97b4'], [1.3, '#ffffff']])) {
                    g.lineWidth = lw;
                    g.strokeStyle = c;
                    for (const b of bits) {
                        g.beginPath();
                        b.l.forEach(([X, Y], i) => (i ? g.lineTo(X, Y) : g.moveTo(X, Y)));
                        g.closePath();
                        g.stroke();
                    }
                }
                g.restore();
                if (pour < 1) {
                    const x = me.l + W * pour;
                    F.light(g, x, me.y, 40 * k, .8, '220, 230, 255');
                    for (let i = times(1.6); i--;)
                        F.spark(x, me.y + rnd(-.5, .5) * H, rnd(-90, 40), rnd(-150, 20), 'mana', { life: rnd(.25, .5) });
                }
            }
            one('whole', t >= last, () => { dust(w, me.x, me.y + me.h * .5, me.w * .5, 12); shove(S, me, { push: 6, far: 130 * k, list: rest(w) }); });
            one('home', t >= END - 20, () => tw.put(0));
        } };
});
export const BODY = {
    'astral-trance-skill': [astral, 3360], 'astral-trance-tool': [astral, 3360], 'shape-self': [jelly, 3140], 'shape-self-pseudopod': [pseudopod, 3060], 'chameleon-carapace': [chameleon, 3440], 'svirfneblin-camouflage': [boulder, 3560],
    'eladrin-season-2022': [season, 3460], 'eladrin-22-trance': [wood, 3500], 'sea-elf-22-trance': [seabed, 3480], 'shadar-kai-22-trance': [ashes, 3500], 'astral-knowledge-skill': [tablets, 3480], 'astral-knowledge-tool': [tablets, 3480],
};
