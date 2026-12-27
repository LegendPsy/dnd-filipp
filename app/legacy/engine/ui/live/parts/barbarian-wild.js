// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/barbarian-wild.js
import { part, mix, inn, out, both, rnd, clamp, shove } from '../kit.js';
import { tug } from '../holds/world.js';
import { foe, some } from '../holds/first.js';
import { often, timed, times } from './circle1-draw.js';
import { beats, cards, dust, go, hump, next, on, twin } from './spells5a-kit.js';
import { at, breaker, fern, hash, ink, line, poly, pop, run, TAU, tumbleweed } from './barbarian-draw.js';
const SAND = [[.25, '#fff0c4'], [.6, '#e8b465'], [1, '#a86a34']];
const RIME = [[.4, '#ffffff'], [1, '#9fd4ee']];
const FOAM = [[.4, '#ffffff'], [1, '#6fc3e2']];
const rest = (w, ...skip) => cards(w).filter((n) => !skip.some((s) => s.el === n.el)).map((n) => n.el);
const clouds = [];
function sandCloud(i) {
    if (clouds[i])
        return clouds[i];
    const N = 96, c = document.createElement('canvas'), g = (c.getContext('2d'));
    c.width = c.height = N;
    const d = g.createImageData(N, N);
    const cell = (x, y) => hash(x * 7.13 + y * 31.7 + i * 101), noise = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = both(x - X), v = both(y - Y); return mix(mix(cell(X, Y), cell(X + 1, Y), u), mix(cell(X, Y + 1), cell(X + 1, Y + 1), u), v); };
    for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
            const n = noise(x / 22, y / 22) * .5 + noise(x / 11 + 9, y / 11) * .3 + noise(x / 5, y / 5 + 5) * .2, r = Math.hypot(x - N / 2, y - N / 2) / (N / 2), a = clamp((n * 1.5 + .28 - r * 1.15) * 2.1) * (1 - part(r, .8, 1)), l = clamp((n - .3) * 2.2), j = (y * N + x) * 4;
            d.data[j] = mix(176, 246, l);
            d.data[j + 1] = mix(106, 196, l);
            d.data[j + 2] = mix(50, 122, l);
            d.data[j + 3] = a * 215;
        }
    g.putImageData(d, 0, 0);
    return (clouds[i] = c);
}
export const desertAura = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, T = twin(w, me), BLOW = 230, DIE = 900, END = 1430, L = me.x - v.l + 80, R = v.l + v.w - me.x + 80, far = (s) => (s < 0 ? L : R);
    const front = (t, s) => me.x + s * far(s) * out(part(t, BLOW, 720), 1.3);
    const near = cards(w).map((p) => { const d = p.x - me.x, s = Math.abs(d) < me.w * .3 ? (p.y > me.y ? 1 : -1) : Math.sign(d); let T0 = 720; for (let t = BLOW; t < 720; t += 10)
        if (Math.abs(front(t, s) - me.x) > Math.abs(d) - p.w * .4) {
            T0 = t;
            break;
        } return { p, s, T0 }; });
    const pose = (t) => { const i = both(part(t, 0, BLOW - 40)), z = i * (1 - out(part(t, BLOW - 40, BLOW + 20))), b = hump(t, BLOW - 30, BLOW + 190); return ({ sx: 1 - .07 * z + .1 * b, sy: 1 + .09 * z - .1 * b, y: -7 * k * z + 3 * k * b }); };
    const lobes = Array.from({ length: 46 }, (_, i) => ({ q: hash(i), d: hash(i + 40) * 74 * k, r: mix(15, 36, hash(i + 80)) * k, f: hash(i + 9) * TAU }));
    const tick = beats([BLOW, BLOW + 30], (i) => { if (i)
        return; shove(S, me, { push: 5, far: 150, list: rest(w) }); for (let j = 40; j--;) {
        const s = j % 2 ? 1 : -1;
        F.dot('s', me.x + s * me.w * .5, me.y + rnd(-.5, .5) * me.h, s * rnd(200, 620), rnd(-120, 120), { ramp: SAND, r: rnd(.8, 2.4) * k, life: rnd(.3, .7), fall: 60, len: .04 });
    } });
    return { ms: END - 40, begin() { T.take(); for (const { p, s, T0 } of near)
            go(w, p, T0 - 20, DIE + 260, (t) => { const q = part(t, T0 - 20, T0 + 60) * (1 - both(part(t, DIE - 80, DIE + 260))), j = Math.sin(t / 27 + p.x) * q; return { x: s * (6 * q + 1.2 * j) * k, r: s * (3.4 * q + .5 * j) }; }, 50); }, step(t) {
            tick(t);
            if (t >= BLOW + 220)
                T.put(0);
            if (T.away)
                T.draw(g, pose(t));
            const a = part(t, BLOW, BLOW + 60) * (1 - part(t, 700, DIE + 60)), h = Math.min(v.h * .5, 230 * k);
            if (a > 0)
                for (const s of [-1, 1]) {
                    const X = front(t, s), gx = X - s * 96 * k, l = lo.createRadialGradient(0, 0, 0, 0, 0, 1);
                    l.addColorStop(0, `rgba(226, 150, 78, ${.5 * a})`);
                    l.addColorStop(.5, `rgba(200, 122, 58, ${.26 * a})`);
                    l.addColorStop(1, 'rgba(180, 104, 48, 0)');
                    lo.save();
                    lo.translate(gx, me.y);
                    lo.scale(150 * k, h * mix(.4, 1.1, part(t, BLOW, 560)));
                    lo.fillStyle = l;
                    lo.fillRect(-1, -1, 2, 2);
                    lo.restore();
                    for (const [i, o] of lobes.entries()) {
                        const y = me.y + (o.q - .5) * 2 * h * mix(.3, 1, part(t, BLOW, 560)), d = (1 - (Math.abs(y - me.y) / h) ** 2), x = X - s * (o.d + (1 - d) * 46 * k), r = o.r * mix(.6, 1.1, part(t, BLOW, 500)) * (1 + .1 * Math.sin(t / 60 + o.f));
                        if (d <= 0)
                            continue;
                        const u = o.d / (74 * k), z = r * 2.1;
                        lo.save();
                        lo.globalAlpha = a * d ** .3 * mix(.95, .4, u);
                        lo.translate(x, y);
                        lo.rotate(o.f + s * t / 700);
                        lo.drawImage(sandCloud(i % 3), -z, -z, z * 2, z * 2);
                        lo.restore();
                    }
                    for (let j = times(5 * a); j--;)
                        F.dot('s', X - s * rnd(-10, 120) * k, me.y + rnd(-1, 1) * h * .9, s * rnd(260, 620), rnd(-60, 60), { ramp: SAND, r: rnd(.7, 2) * k, life: rnd(.15, .4), fall: 40, len: .05 });
                }
            for (const [i, { p, s, T0 }] of near.entries()) {
                const up = out(part(t, T0 + 20, T0 + 330)), fall = inn(part(t, DIE + (i % 4) * 40, END - 130 + (i % 4) * 25), 1.4), H = p.h * mix(.4, .56, hash(i)) * up * (1 - fall), W = p.w * mix(.42, .54, hash(i + 3)) * (.5 + .5 * up) * (1 + .35 * fall);
                if (H < 1.5)
                    continue;
                const x = p.x - s * p.w * .5 + s * 3 + s * 6 * k * (1 - part(t, DIE - 80, DIE + 260)), y = p.t + p.h + 2;
                g.save();
                g.globalAlpha = 1 - inn(fall, 3);
                g.translate(x, y);
                g.scale(s, 1);
                g.beginPath();
                g.moveTo(-W * .42, 0);
                g.bezierCurveTo(-W * .2, -H * .04, -W * .14, -H * .94, W * .03, -H);
                g.bezierCurveTo(W * .2, -H * 1.02, W * .34, -H * .2, W, 0);
                g.closePath();
                const l = g.createLinearGradient(0, -H, 0, 0);
                l.addColorStop(0, '#ffd890');
                l.addColorStop(.4, '#dd9c50');
                l.addColorStop(1, '#a5672f');
                ink(g, l, 1.6, '#4b2812');
                g.strokeStyle = 'rgba(90, 48, 18, .5)';
                g.lineWidth = 1.1;
                for (let j = 1; j < 4; j++) {
                    g.beginPath();
                    g.moveTo(-W * .04, -H * (.86 - j * .2));
                    g.quadraticCurveTo(W * .14, -H * (.8 - j * .2), W * (.3 + j * .12), -H * (.3 - j * .07));
                    g.stroke();
                }
                const hot = (1 - part(t, DIE - 200, DIE + 60)) * up;
                if (hot > .02) {
                    g.globalAlpha *= hot;
                    g.strokeStyle = '#ff7a2c';
                    g.lineWidth = 2.4 * k;
                    g.beginPath();
                    g.moveTo(-W * .13, -H * .62);
                    g.quadraticCurveTo(-W * .07, -H * .98, W * .03, -H);
                    g.quadraticCurveTo(W * .16, -H * .98, W * .3, -H * .56);
                    g.stroke();
                }
                g.restore();
                if (up < 1 && often(.5))
                    F.dot('s', x - s * rnd(20, 60) * k, y - rnd(0, 1) * p.h, s * rnd(90, 260), rnd(0, 80), { ramp: SAND, r: rnd(.8, 1.8) * k, life: .22, fall: 200 });
                if (fall > 0 && fall < .8 && often(.4))
                    F.dot('s', x + s * rnd(0, .6) * W, y - H * .4, s * rnd(-20, 30), rnd(0, 40), { ramp: SAND, r: rnd(.7, 1.6) * k, life: .3, fall: 500 });
            }
        } };
});
const spike = (g, L, b) => { if (L < 1.5)
    return; poly(g, [[0, -b], [L * .72, -b * .7], [L, 0], [L * .72, b * .55], [0, b]], true); ink(g, '#a8dcf2', 1.4, '#1d4a6b'); poly(g, [[0, -b * .8], [L * .7, -b * .5], [L * .94, 0], [0, -b * .1]], true); g.fillStyle = '#f2fcff'; g.fill(); };
export const tundraAura = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, T = twin(w, me), UP = 250, STOMP = 380, SINK = 1130, END = 1480, own = some(w, 4).map((p) => ({ p, d: Math.hypot(p.x - me.x, p.y - me.y) })).sort((a, b) => a.d - b.d).map((o, i) => ({ ...o, T0: STOMP + 90 + o.d / (.9 * k) + i * 20 }));
    const pose = (t) => { const z = both(part(t, 20, UP)) * (1 - inn(part(t, UP + 30, STOMP), 2)), b = hump(t, STOMP - 6, STOMP + 170); return ({ y: -26 * k * z + 3 * k * b, r: -3 * z, sx: 1 + .07 * b, sy: 1 - .12 * b }); };
    const veins = [...own.map((o) => ({ a: Math.atan2(o.p.y - me.y, o.p.x - me.x), L: o.d * 1.05, s: o.d })), ...Array.from({ length: 8 }, (_, i) => ({ a: i / 8 * TAU + hash(i) * .5, L: mix(50, 130, hash(i + 5)) * k, s: i + 3 }))];
    const plates = own.map(({ p }, j) => { const n = 7; return [...Array.from({ length: n }, (_, i) => { const q = (i + .5) / n; return { x: (q - .5) * p.w * .9, y: -p.h * .5 + 3, a: -Math.PI / 2 + (q - .5) * .9, L: mix(9, 19, 1 - Math.abs(q - .5) * 1.7) * mix(.8, 1.15, hash(i + j * 9)) * k, b: 4.4 * k, d: Math.abs(q - .5) * 160 }; }), ...[-1, 1].flatMap((s) => [0, 1, 2].map((i) => ({ x: s * (p.w * .5 - 3), y: -p.h * (.4 - i * .22), a: s > 0 ? -.7 + i * .5 : Math.PI + .7 - i * .5, L: (20 - i * 4.5) * k, b: (6.4 - i) * k, d: 60 + i * 50 })))]; });
    const tick = beats([STOMP, ...own.map((o) => o.T0)], (i) => {
        if (!i) {
            shove(S, me, { push: 9, far: 220, list: rest(w) });
            dust(w, me.x, me.t + me.h, me.w * .5, 6);
            for (let j = 24; j--;) {
                const s = j % 2 ? 1 : -1;
                F.dot('s', me.x + s * rnd(.1, .55) * me.w, me.t + me.h, s * rnd(60, 340), rnd(-260, -20), { ramp: RIME, r: rnd(.8, 2.2) * k, life: rnd(.3, .6), fall: 700 });
            }
            return;
        }
        const { p } = own[i - 1];
        tug(S, p.el, 0, 4, 300);
        for (let j = 14; j--;)
            F.dot('s', p.x + rnd(-.5, .5) * p.w, p.t + rnd(0, .3) * p.h, rnd(-120, 120), rnd(-200, -30), { ramp: RIME, r: rnd(.7, 1.9) * k, life: rnd(.25, .55), fall: 600 });
    });
    return { ms: END - 40, begin() { T.take(); }, step(t) {
            tick(t);
            if (t >= STOMP + 200)
                T.put(0);
            const melt = both(part(t, SINK - 120, END - 100));
            if (t > STOMP && melt < 1)
                w.gaps(lo, () => { lo.save(); lo.globalAlpha = .66 * (1 - melt); const q = part(t, STOMP, STOMP + 520); lo.fillStyle = `rgba(190, 232, 250, ${.16 * q})`; for (const o of veins)
                    at(lo, me.x + Math.cos(o.a) * me.w * .3, me.y + Math.sin(o.a) * me.h * .3, o.a, 1, 1, () => fern(lo, o.L, out(q, 1.3), o.s)); lo.restore(); });
            if (T.away)
                T.draw(g, pose(t));
            own.forEach(({ p, T0 }, i) => {
                const sit = pop(part(t, SINK - 200, SINK - 60)), gone = inn(part(t, SINK, END - 90), 1.3);
                if (t < T0 || gone >= 1)
                    return;
                g.save();
                g.translate(p.x, p.y);
                g.globalAlpha = 1 - inn(gone, 3);
                for (const c of plates[i]) {
                    const z = pop(part(t, T0 + c.d, T0 + c.d + 200)) * (1 - .2 * sit) * (1 - gone);
                    at(g, c.x, c.y + 2 * k * sit, c.a, 1, 1, () => spike(g, c.L * z, c.b * Math.min(1, z * 1.5)));
                }
                const e = part(t, T0, T0 + 220) * (1 - gone);
                if (e > .02)
                    for (const [lw, c] of ([[6 * k, 'rgba(29, 74, 107, .7)'], [4 * k, '#bfe8f8'], [1.2 * k, '#ffffff']])) {
                        g.beginPath();
                        g.moveTo(-p.w * .5 + 1, p.h * mix(-.3, .1, e));
                        g.lineTo(-p.w * .5 + 1, -p.h * .5 + 9);
                        g.quadraticCurveTo(-p.w * .5 + 1, -p.h * .5 + 1, -p.w * .5 + 10, -p.h * .5 + 1);
                        g.lineTo(p.w * .5 - 10, -p.h * .5 + 1);
                        g.quadraticCurveTo(p.w * .5 - 1, -p.h * .5 + 1, p.w * .5 - 1, -p.h * .5 + 9);
                        g.lineTo(p.w * .5 - 1, p.h * mix(-.3, .1, e));
                        g.globalAlpha = e * (1 - inn(gone, 3));
                        g.lineWidth = lw;
                        g.strokeStyle = c;
                        g.lineCap = g.lineJoin = 'round';
                        g.stroke();
                    }
                g.restore();
                if (gone > 0 && gone < .8 && often(.5))
                    F.dot('s', p.x + rnd(-.45, .45) * p.w, p.t + 4, rnd(-14, 14), rnd(20, 90), { ramp: RIME, r: rnd(.7, 1.6) * k, life: .4, fall: 120 });
            });
        } };
});
export const igniteTouch = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, s = me.x > v.x ? 1 : -1, r = clamp(me.h * .56, 30 * k, 44 * k), T0 = 60, TOUCH = 640, OFF = 1240, END = 1500, x0 = s > 0 ? v.l + v.w + r * 2 : v.l - r * 2, x2 = s > 0 ? v.l - r * 2 : v.l + v.w + r * 2, below = v.t + v.h - me.t - me.h > r * 2.3, y1 = below ? me.t + me.h + r * .8 : me.t - r * .8, x1 = me.x + s * me.w * .3, T = twin(w, me);
    const X = (t) => (t < TOUCH ? mix(x0, x1, part(t, T0, TOUCH) ** .92) : mix(x1, x2, inn(part(t, TOUCH + 60, OFF), 1.25))), hopH = (t) => (t < TOUCH ? Math.abs(Math.sin(part(t, T0, TOUCH) * Math.PI * 2.5)) * 26 * k * (1 - part(t, T0, TOUCH) * .7) : Math.abs(Math.sin(part(t, TOUCH + 60, OFF) * Math.PI * 2)) * 20 * k), burn = (t) => part(t, TOUCH + 20, TOUCH + 330), gone = (t) => part(t, OFF - 330, OFF);
    const pose = (t) => { const z = both(part(t, TOUCH - 220, TOUCH)) * (1 - both(part(t, TOUCH + 90, TOUCH + 330))); return ({ x: s * 7 * k * z, y: (below ? 1 : -1) * 4 * k * z, r: s * (below ? 9 : -9) * z }); };
    const ax = s * me.w * .5 - s * 5, ay = (below ? 1 : -1) * me.h * .5, tick = beats([TOUCH], () => { for (let j = 22; j--;)
        F.spark(x1 + s * r * .2, y1, rnd(-190, 190), rnd(-260, 40), 'fire', { life: rnd(.2, .5) }); });
    return { ms: END - 40, begin() { T.take(); for (const p of cards(w))
            if (Math.abs(p.y - y1) < p.h * .5 + r) {
                let b = 0;
                for (let t = TOUCH + 60; t < OFF; t += 10)
                    if ((X(t) - p.x) * s < 0) {
                        b = t;
                        break;
                    }
                if (b)
                    go(w, p, b - 80, b + 260, (t) => ({ y: (p.y < y1 ? -1 : 1) * 6 * k * hump(t, b - 80, b + 260), r: -s * 3 * hump(t, b - 80, b + 200) }));
            } }, step(t) {
            tick(t);
            if (t >= TOUCH + 340)
                T.put(0);
            const q = pose(t), hot = part(t, TOUCH - 330, TOUCH - 60) * (1 - part(t, TOUCH + 60, TOUCH + 300));
            if (T.away) {
                T.draw(g, q);
                if (hot > .02)
                    on(g, me, q, () => { g.save(); g.beginPath(); g.roundRect(-me.w / 2, -me.h / 2, me.w, me.h, 10); g.clip(); const l = g.createRadialGradient(ax, ay, 0, ax, ay, 46 * k); l.addColorStop(0, `rgba(255, 226, 150, ${.95 * hot})`); l.addColorStop(.35, `rgba(255, 128, 42, ${.75 * hot})`); l.addColorStop(1, 'rgba(200, 50, 10, 0)'); g.fillStyle = l; g.fillRect(-me.w / 2, -me.h / 2, me.w, me.h); g.restore(); });
            }
            const x = X(t), y = y1 - hopH(t), vx = (X(t + 8) - X(t - 8)) / .016, b = burn(t), z = gone(t);
            if (t < T0 || z >= 1)
                return;
            w.gaps(lo, () => { lo.fillStyle = `rgba(8, 5, 12, ${.26 * (1 - z)})`; lo.beginPath(); lo.ellipse(x, y1 + r * .95, r * mix(.9, .6, hopH(t) / (26 * k)), r * .2, 0, 0, TAU); lo.fill(); });
            F.light(lo, x, y, r * 3.4 * b, .5 * b * (1 - z), '255, 150, 60');
            at(g, x, y, 0, 1, 1, () => tumbleweed(g, r, (x - x0) / r, b, z));
            for (let i = times(3.2 * b * (1 - z)); i--;) {
                const a = rnd(0, TAU), d = rnd(.2, .95) * r;
                F.puff('fire', x + Math.cos(a) * d, y + Math.sin(a) * d * .8, vx * .72 + rnd(-30, 30), rnd(-150, -50), 6 * k, rnd(10, 17) * k, rnd(.2, .42), { a: .85, drag: .6 });
            }
            for (let i = times(1.4 * z + .2 * b); i--;)
                F.dot('s', x + rnd(-.8, .8) * r, y + rnd(-.8, .8) * r, s * rnd(-20, 60), rnd(-60, 20), { ramp: [[.2, '#ffb45c'], [.5, '#6d6357'], [1, '#3a332e']], r: rnd(1, 2.6) * k, life: rnd(.4, .9), fall: 160 });
            if (t < TOUCH && often(.3))
                F.dot('s', x + s * r * .4, y1 + r * .8, s * rnd(10, 60), rnd(-60, -10), { ramp: SAND, r: rnd(.8, 1.7) * k, life: .35, fall: 260 });
        } };
});
export const ragingDesert = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, p = foe(w, 150), T = twin(w, me), HIT = 270, HEAT = [330, 640], SAG = [560, 900], AWAY = 940, END = 1520, D = Math.hypot(p.x - me.x, p.y - me.y) || 1, a = Math.atan2(me.y - p.y, me.x - p.x), ca = Math.cos(a), sa = Math.sin(a);
    const edge = (q) => Math.min(q.w * .5 / Math.max(.01, Math.abs(ca)), q.h * .5 / Math.max(.01, Math.abs(sa))), hilt = Math.max(0, edge(p) - 6 * k), tip = D - edge(me) + 11 * k, L = Math.max(60 * k, tip - hilt), W = 7.2 * k;
    const step = (t) => -16 * k * both(part(t, 0, 170)) + 16 * k * inn(part(t, 170, HIT), 1.6) - 15 * k * out(part(t, AWAY, AWAY + 110)) * (1 - both(part(t, AWAY + 280, END - 60)));
    const melt = (t) => inn(part(t, ...((SAG))), 1.5), dripped = (t) => part(t, SAG[0] + 180, AWAY + 210);
    const spot = (q, t) => { const m = melt(t), u = hilt + L * q * (1 - .22 * m), fall = 58 * k * m * q ** 2.1, b = step(t); return [p.x + ca * (u + b), p.y + sa * (u + b) + fall]; };
    const tick = beats([HIT, HEAT[0], AWAY], (i) => {
        if (!i) {
            shove(S, me, { push: 5, far: 120, list: rest(w, p) });
            for (let j = 16; j--;)
                F.spark(me.x - ca * edge(me), me.y - sa * edge(me), -ca * rnd(20, 220) + rnd(-130, 130), -sa * rnd(20, 220) + rnd(-160, 60), 'steel', { life: rnd(.2, .4) });
        }
        if (i === 1)
            for (let j = 18; j--;)
                F.dot('s', me.x - ca * edge(me), me.y - sa * edge(me), -ca * rnd(90, 320) + rnd(-70, 70), -sa * rnd(90, 320) + rnd(-90, 60), { ramp: SAND, r: rnd(.8, 2) * k, life: rnd(.3, .6), fall: 200 });
        if (i === 2)
            for (let j = 6; j--;)
                F.puff('fog', p.x + ca * hilt, p.y + sa * hilt, rnd(-30, 30), rnd(-90, -40), 5 * k, rnd(12, 20) * k, rnd(.4, .7), { a: .5 });
    });
    return { ms: END - 40, begin() { T.take(); if (p.el !== me.el)
            go(w, p, 0, END - 40, (t) => { const b = step(t), sh = t > AWAY ? Math.sin((t - AWAY) / 24) * Math.exp(-(t - AWAY) / 190) : 0; return { x: ca * b + 4 * k * sh, y: sa * b - 9 * k * hump(t, AWAY, AWAY + 260), r: 5 * sh }; }, 80); }, step(t) {
            tick(t);
            const b = hump(t, HIT - 6, HIT + 190), hot = part(t, HIT, HEAT[0] + 120) * (1 - both(part(t, AWAY, END - 200))), q = ({ x: ca * 7 * k * b, y: sa * 7 * k * b, r: (ca >= 0 ? 1 : -1) * 2.4 * b, sx: 1 + .03 * hot });
            if (t >= END - 60)
                T.put(0);
            if (T.away)
                T.draw(g, q);
            const X = me.x - ca * edge(me) + (q.x || 0), Y = me.y - sa * edge(me) + (q.y || 0);
            if (hot > .02) {
                F.light(lo, X, Y, 70 * k, .55 * hot, '255, 140, 50');
                F.light(g, X + ca * 8, Y + sa * 8, 24 * k * (1 + .06 * Math.sin(t / 40)), .8 * hot, '255, 170, 80');
            }
            const m = melt(t), gone = dripped(t), heat = part(t, ...((HEAT))), keep = 1 - gone * .94;
            if (t < END - 90 && keep > .05) {
                const N = 18, pts = run(N, (u) => spot(u * keep, t)), show = 1 - part(t, END - 260, END - 100), n = (i) => { const [x, y] = pts[Math.max(0, i - 1)], [z, o] = pts[Math.min(N, i + 1)], d = Math.hypot(z - x, o - y) || 1; return [-(o - y) / d, (z - x) / d]; };
                const wide = (i) => { const u = i / N; return W * mix(1, .72, u) * (u > .86 && m < .1 ? (1 - u) / .14 : 1) * (1 + .5 * m * u * Math.sin(i * 2.1 + t / 90) * .5 + .5 * m * u ** 3); };
                g.save();
                g.globalAlpha = show;
                poly(g, [...pts.map(([x, y], i) => ([x + n(i)[0] * wide(i), y + n(i)[1] * wide(i)])), ...pts.map(([x, y], i) => ([x - n(i)[0] * wide(i), y - n(i)[1] * wide(i)])).reverse()], true);
                const [x0, y0] = pts[0], [x1, y1] = pts[N], l = g.createLinearGradient(x0, y0, x1, y1), f = 1 - heat;
                l.addColorStop(0, heat > .92 ? '#c8401c' : '#8d97a8');
                l.addColorStop(clamp(f - .12), heat > .92 ? '#d84a1c' : '#aeb9c9');
                l.addColorStop(clamp(f), heat > 0 ? '#e0521c' : '#d5dde8');
                l.addColorStop(clamp(f + .2), heat > 0 ? '#ff8a2c' : '#dfe6ef');
                l.addColorStop(1, heat > 0 ? '#ffe9a8' : '#f4f8fc');
                ink(g, l, 1.8, heat > .5 ? '#6b1606' : '#2a313d');
                g.beginPath();
                pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
                g.lineWidth = W * .3;
                g.strokeStyle = heat > .6 ? 'rgba(255, 244, 200, .75)' : 'rgba(90, 100, 118, .7)';
                g.stroke();
                const dx = p.x + ca * (hilt + step(t)), dy = p.y + sa * (hilt + step(t));
                at(g, dx, dy, a, 1, 1, () => { g.beginPath(); g.roundRect(-3 * k, -15 * k, 7 * k, 30 * k, 3); ink(g, heat > .9 ? '#b86a34' : '#c99a4a', 1.6, '#3b2410'); });
                g.restore();
                if (m > .35 && often(.5)) {
                    const [x, y] = pts[N];
                    F.dot('s', x + rnd(-3, 3), y + W, rnd(-14, 14), rnd(20, 90), { ramp: [[.3, '#fff0b0'], [.65, '#ff7a24'], [1, '#6b2a14']], r: rnd(2, 4) * k, life: rnd(.35, .6), fall: 900, len: .02 });
                }
                if (heat > .2 && often(.3)) {
                    const [x, y] = pts[Math.floor(rnd(4, N))];
                    F.spark(x, y, rnd(-40, 40), rnd(-110, -30), 'fire', { life: rnd(.2, .45) });
                }
            }
        } };
});
export const ragingSea = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, p = foe(w, 135), T = twin(w, p), Me = twin(w, me), m = p.x >= me.x ? 1 : -1, H = clamp(p.h * 1.5, 84 * k, 124 * k), UP = [90, 330], HIT = 520, DROP = 900, RISE = [1240, 1470], END = 1560, W = H * 1.7, side = m > 0 ? v.l + v.w : v.l;
    const X = (t) => { const x0 = clamp(me.x, v.l + 10, v.l + v.w - 10) - m * me.w * .2, x1 = p.x - m * p.w * .35; return t < HIT ? mix(x0, x1, inn(part(t, UP[1] - 60, HIT), 1.3)) : mix(x1, side + m * W * 1.2, part(t, HIT, DROP + 260)); }, base = clamp(p.t + p.h + 4 * k, v.t + H * 1.2, v.t + v.h), Y = (t) => mix(clamp(me.t + me.h, v.t + H * 1.1, v.t + v.h), base, both(part(t, UP[1] - 60, HIT))), size = (t) => out(part(t, UP[0], UP[1])) * (1 - .75 * part(t, HIT + 160, DROP + 260));
    const pose = (t) => { const f = part(t, HIT - 20, DROP), lie = part(t, DROP - 40, DROP) * (1 - both(part(t, RISE[0], RISE[1]))), b = hump(t, DROP, DROP + 160); return { x: m * 13 * k * Math.sin(f * Math.PI), y: -H * .62 * Math.sin(Math.min(1, f * 1.08) * Math.PI) ** .9 * (f < 1 ? 1 : 0) + p.h * .2 * lie, r: m * 360 * both(f) * (f < 1 ? 1 : 0) + m * 3 * lie, sy: (1 - .4 * lie) * (1 - .1 * b), sx: 1 + .05 * lie + .05 * b }; };
    const tick = beats([UP[0], HIT, DROP], (i) => {
        if (i < 2) {
            const x = i ? p.x : me.x, y = i ? p.y : me.t + me.h;
            for (let j = i ? 40 : 18; j--;)
                F.dot('s', x + rnd(-.5, .5) * p.w, y + rnd(-.3, .3) * p.h, rnd(-150, 150) + m * 130 * i, rnd(-420, -60), { ramp: FOAM, r: rnd(1, 3.2) * k, life: rnd(.35, .8), fall: 900 });
            if (i)
                shove(S, p, { push: 8, far: 200, list: rest(w, p) });
            return;
        }
        shove(S, { x: p.x, y: p.t + p.h }, { push: 9, far: 190, list: rest(w, p) });
        for (let j = 26; j--;) {
            const s = j % 2 ? 1 : -1;
            F.dot('s', p.x + s * rnd(0, .55) * p.w, p.t + p.h, s * rnd(40, 300), rnd(-200, -20), { ramp: FOAM, r: rnd(1, 2.6) * k, life: rnd(.3, .6), fall: 800 });
        }
    });
    return { ms: END - 40, begin() { if (p.el !== me.el)
            T.take(); Me.take(); }, step(t) {
            tick(t);
            if (t >= END - 30)
                T.put(.2);
            if (t >= UP[1] + 200)
                Me.put(0);
            const z = size(t);
            const pool = out(part(t, HIT, DROP), 1.4) * (1 - both(part(t, DROP + 60, RISE[1])));
            if (pool > .01)
                w.gaps(lo, () => { lo.save(); lo.globalAlpha = Math.min(1, pool * 1.3); const cy = base - p.h * .5, l = lo.createRadialGradient(0, 0, .1, 0, 0, 1); l.addColorStop(0, 'rgba(70, 164, 208, .85)'); l.addColorStop(.6, 'rgba(48, 128, 178, .6)'); l.addColorStop(1, 'rgba(40, 110, 160, 0)'); lo.save(); lo.translate(p.x + m * 30 * k, cy); lo.scale(175 * k, p.h * 1.5); lo.fillStyle = l; lo.fillRect(-1, -1, 2, 2); lo.restore(); lo.strokeStyle = 'rgba(240, 252, 255, .8)'; lo.lineWidth = 2 * k; for (let i = 0; i < 7; i++) {
                    const y = base - p.h * 1.4 + i * p.h * .3;
                    lo.beginPath();
                    const wide = Math.sqrt(Math.max(0, 1 - ((y - cy) / (p.h * 1.3)) ** 2)) * 140 * k;
                    if (wide < 20)
                        continue;
                    for (let j = 0; j <= 12; j++) {
                        const x = p.x + m * 30 * k + (j / 6 - 1) * wide + m * 60 * k * (1 - pool);
                        lo.lineTo(x, y + Math.sin(j * 1.4 + t / 90 + i) * 3 * k);
                    }
                    lo.stroke();
                } lo.restore(); });
            if (Me.away) {
                const b = hump(t, UP[0] - 60, UP[1] + 160);
                Me.draw(g, { y: 7 * k * b, r: -m * 4 * b });
            }
            const q = pose(t), fly = t > HIT && t < DROP;
            if (!fly && T.away)
                T.draw(g, q);
            if (z > .03 && t < DROP + 260) {
                g.save();
                g.globalAlpha = 1 - inn(part(t, DROP - 40, DROP + 240));
                at(g, X(t), Y(t), 0, m * mix(1, 1.15, part(t, HIT, DROP)), z, () => breaker(g, W, H, clamp(part(t, UP[1] - 80, HIT + 60)), t));
                g.restore();
            }
            if (fly && T.away) {
                T.draw(g, q);
                for (let i = times(1.6); i--;)
                    F.dot('s', p.x + (q.x || 0) + rnd(-.5, .5) * p.w, p.y + (q.y || 0) + rnd(-.4, .4) * p.h, m * rnd(0, 120), rnd(-80, 60), { ramp: FOAM, r: rnd(1, 2.4) * k, life: rnd(.25, .5), fall: 800 });
            }
            if (t > DROP && t < RISE[1] && often(.35))
                F.dot('s', p.x + rnd(-.45, .45) * p.w, p.t + p.h * .8, 0, rnd(20, 60), { ramp: FOAM, r: rnd(1, 1.9) * k, life: .35, fall: 500 });
        } };
});
export const freezeWater = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, p = foe(w, 115), T = twin(w, me), m = p.x >= me.x ? 1 : -1, FILL = 380, TOUCH = 520, SLIP = 900, CRACK = 1290, END = 1620, R = Math.min(200 * k, Math.max(v.w, v.h) * .5), cx = me.x + m * me.w * .5, cy = me.t + me.h;
    const n = 26, rim = Array.from({ length: n }, (_, i) => mix(.78, 1.14, hash(i * 1.7)) * (1 + .1 * Math.sin(i * 1.3)));
    const shape = (q) => { lo.beginPath(); for (let i = 0; i <= n; i++) {
        const a = i / n * TAU, b = (i + .5) / n * TAU, r = R * q * rim[i % n], u = R * q * rim[(i + 1) % n], x = me.x + Math.cos(a) * r * 1.1, y = me.y + Math.sin(a) * r, X = me.x + Math.cos(b) * (r + u) / 2 * 1.1, Y = me.y + Math.sin(b) * (r + u) / 2;
        if (!i)
            lo.moveTo(x, y);
        else
            lo.quadraticCurveTo(x, y, X, Y);
    } lo.closePath(); };
    const ice = (t) => out(part(t, TOUCH, TOUCH + 420), 1.3), pose = (t) => { const z = both(part(t, TOUCH - 200, TOUCH)) * (1 - both(part(t, TOUCH + 120, TOUCH + 360))); return ({ x: m * 4 * k * z, y: 6 * k * z, r: m * 8 * z }); };
    const slip = next(w, me), Q = twin(w, slip), dir = slip.x >= me.x ? 1 : -1, ferns = Array.from({ length: 17 }, (_, i) => ({ a: i / 17 * TAU + hash(i) * .3, L: R * mix(.7, 1.5, hash(i + 4)) }));
    const cracks = Array.from({ length: 7 }, (_, i) => { let a = i / 7 * TAU + .3, x = me.x, y = me.y; return Array.from({ length: 9 }, (_, j) => { if (j) {
        a += (hash(i * 9 + j) - .5) * 1.3;
        x += Math.cos(a) * R * .15;
        y += Math.sin(a) * R * .15;
    } return ([x, y]); }); });
    const tick = beats([TOUCH, CRACK], (i) => { if (!i)
        for (let j = 16; j--;)
            F.dot('s', cx, cy, rnd(-160, 160), rnd(-200, -20), { ramp: RIME, r: rnd(.7, 2) * k, life: rnd(.25, .5), fall: 600 });
    else {
        shove(S, me, { push: 3, far: 160, list: rest(w) });
        for (let j = 30; j--;) {
            const a = rnd(0, TAU), d = rnd(.4, 1) * R;
            F.shard(me.x + Math.cos(a) * d, me.y + Math.sin(a) * d, rnd(-60, 60), rnd(-190, -50), rnd(2, 5) * k, ['#eefaff', '#7fc4e6', '#ffffff'], { life: rnd(.3, .6) });
        }
    } });
    return { ms: END - 40, begin() { T.take(); if (slip.el !== me.el)
            Q.take(); }, step(t) {
            const skid = () => { const a = both(part(t, SLIP - 180, SLIP + 60)), b = both(part(t, SLIP + 140, CRACK + 60)), z = a * (1 - b), wob = Math.sin((t - SLIP) / 55) * z; return { x: dir * 15 * k * z + 3 * wob, r: dir * (-13 * hump(t, SLIP - 180, SLIP + 90) + 9 * hump(t, SLIP + 40, SLIP + 260)) + wob * 2 }; };
            tick(t);
            const q = pose(t), f = ice(t), end = both(part(t, CRACK, END - 60)), full = out(part(t, 30, FILL), 1.5) * (1 - .55 * end);
            if (t >= END - 60) {
                T.put(0);
                Q.put(0);
            }
            const water = () => {
                lo.save();
                lo.globalAlpha = 1 - inn(end, 1.6);
                shape(full);
                lo.save();
                lo.clip();
                const l = lo.createRadialGradient(me.x, me.y, 0, me.x, me.y, R * 1.2);
                l.addColorStop(0, '#3f97c4');
                l.addColorStop(1, '#1d5f8c');
                lo.fillStyle = l;
                lo.fillRect(me.x - R * 1.4, me.y - R * 1.3, R * 2.8, R * 2.6);
                lo.lineWidth = 2 * k;
                const hold = Math.min(t, TOUCH + 200);
                for (let i = 0; i < 15; i++) {
                    const y = me.y - R * 1.15 + i * R * .165;
                    lo.beginPath();
                    for (let j = 0; j <= 16; j++)
                        lo.lineTo(me.x - R * 1.3 + j * R * .165, y + Math.sin(j * .9 + i * 2 + hold / 120) * 4 * k);
                    lo.strokeStyle = `rgba(190, 232, 250, ${.55 * (1 - f * .7)})`;
                    lo.stroke();
                }
                if (f > 0) {
                    const r = R * 2.6 * f, i = lo.createRadialGradient(cx, cy, 0, cx, cy, r + 1);
                    i.addColorStop(0, 'rgba(222, 246, 255, .8)');
                    i.addColorStop(.86, 'rgba(196, 234, 250, .7)');
                    i.addColorStop(1, 'rgba(196, 234, 250, 0)');
                    lo.fillStyle = i;
                    lo.fillRect(cx - r, cy - r, r * 2, r * 2);
                    for (const [j, o] of ferns.entries())
                        at(lo, cx, cy, o.a, 1, 1, () => fern(lo, o.L, f, j));
                }
                const c = part(t, CRACK - 40, CRACK + 90);
                if (c > 0)
                    for (const path of cracks)
                        line(lo, path.slice(0, 2 + Math.floor(c * 7)), [[3.2 * k, 'rgba(24, 74, 108, .8)'], [1.1 * k, '#ffffff']]);
                lo.restore();
                shape(full);
                lo.lineWidth = 2.4 * k;
                lo.strokeStyle = f > .7 ? 'rgba(244, 252, 255, .95)' : 'rgba(150, 214, 240, .9)';
                lo.stroke();
                lo.restore();
            };
            if (end < 1) {
                w.gaps(lo, water);
                for (const [a, b] of ([[T, me], [Q, slip]]))
                    if (a.away) {
                        lo.save();
                        lo.beginPath();
                        lo.roundRect(b.l - 1, b.t - 1, b.w + 2, b.h + 2, 11);
                        lo.clip();
                        water();
                        lo.restore();
                    }
            }
            if (Q.away)
                Q.draw(g, skid());
            if (T.away) {
                T.draw(g, q);
                const c = part(t, TOUCH - 60, TOUCH + 60) * (1 - part(t, TOUCH + 200, TOUCH + 370));
                if (c > .02)
                    on(g, me, q, () => F.light(g, m * me.w * .5, me.h * .5, 26 * k, .9 * c, '210, 244, 255'));
            }
            if (t < FILL && often(1)) {
                const a = rnd(0, TAU), r = R * full;
                F.dot('s', me.x + Math.cos(a) * r, me.y + Math.sin(a) * r, Math.cos(a) * 70, rnd(-90, -20), { ramp: FOAM, r: rnd(.8, 2) * k, life: .3, fall: 500 });
            }
            if (t > SLIP - 120 && t < SLIP + 120 && often(.8))
                F.dot('s', slip.x - dir * slip.w * .4, slip.t + slip.h, -dir * rnd(30, 160), rnd(-110, -10), { ramp: RIME, r: rnd(.8, 2) * k, life: .35, fall: 500 });
        } };
});
export const zealousPresence = timed((w) => {
    const { S, F, hi: g, me, k } = w, T = twin(w, me), BEAT = [170, 350], ROAR = 540, END = 1700, own = some(w, 5).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)).map((p, i) => ({ p, T0: ROAR + 130 + i * 115, s: i % 2 ? -1 : 1 })), LAST = own.length ? own[own.length - 1].T0 : ROAR, SOAK = Math.max(1330, LAST + 330);
    const pose = (t) => { let y = 0, r = 0, s = 0; BEAT.forEach((b, i) => { const m = i ? 1 : -1; y += -8 * k * hump(t, b - 130, b) + 3 * k * hump(t, b, b + 90); r += m * 6 * hump(t, b - 90, b + 90); s += hump(t, b - 8, b + 90); }); const z = part(t, ROAR - 110, ROAR) * (1 - both(part(t, ROAR + 330, ROAR + 560))), h = z * Math.sin(t / 17); return { x: h * 2.4 * k, y: y - 11 * k * z, r: r + h * 1.3, sx: 1 + .05 * s + .08 * z, sy: 1 - .06 * s + .05 * z }; };
    const paint = (p, q, t, T0, seed) => {
        for (let i = 0; i < 3; i++) {
            const L = p.w * mix(.6, .84, hash(seed + i)), x0 = -p.w * .5 + p.w * mix(.05, .13, hash(seed + i + 4)), y0 = p.h * (-.27 + i * .25), u = clamp(q * 1.18 - i * .09), W = p.h * .078, len = L * u;
            if (u <= 0)
                continue;
            const mid = (x) => y0 - Math.sin(x / L * 2.6) * p.h * .06 + x * .05, N = 16, up = run(N, (z) => [x0 + len * z, mid(len * z) - W * (.86 + .2 * hash(Math.round(z * N) + seed + i)) * (z > .8 ? 1 - (z - .8) * 3.4 : z < .1 ? .55 : 1)]), dn = run(N, (z) => [x0 + len * z, mid(len * z) + W * (.86 + .2 * hash(Math.round(z * N) + seed + i + 31)) * (z > .8 ? 1 - (z - .8) * 4 : z < .1 ? .5 : 1)]).reverse();
            g.beginPath();
            up.forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y)));
            dn.forEach(([x, y]) => g.lineTo(x, y));
            g.closePath();
            const l = g.createLinearGradient(x0, 0, x0 + L, 0);
            l.addColorStop(0, '#ffe9a0');
            l.addColorStop(.55, '#f2b632');
            l.addColorStop(1, '#d98d18');
            ink(g, l, 1.3, '#6b3c06');
            g.strokeStyle = 'rgba(255, 252, 224, .8)';
            g.lineWidth = 1.2 * k;
            g.beginPath();
            g.moveTo(x0 + 5, mid(5) - W * .35);
            g.lineTo(x0 + Math.max(6, len * .55), mid(len * .55) - W * .35);
            g.stroke();
            const d = part(t, T0 + 170, T0 + 520) * p.h * mix(.07, .2, hash(seed + i + 12)), X = x0 + L * mix(.1, .5, hash(seed + i + 8));
            if (u >= 1 && d > 1)
                line(g, [[X, mid(X - x0) + W * .5], [X, mid(X - x0) + W * .5 + d]], [[4.4 * k, '#6b3c06'], [3 * k, '#f2b632']]);
        }
    };
    const tick = beats([...BEAT, ROAR, ...own.map((o) => o.T0 + 130)], (i) => {
        if (i < 2) {
            shove(S, me, { push: 4 + i * 2, far: 130, list: rest(w) });
            dust(w, me.x, me.t + me.h, me.w * .5, 6);
            return;
        }
        if (i === 2) {
            shove(S, me, { push: 9, far: 260, list: rest(w) });
            for (let j = 22; j--;) {
                const a = rnd(0, TAU), u = rnd(160, 420);
                F.dot('s', me.x + Math.cos(a) * me.w * .4, me.y + Math.sin(a) * me.h * .4, Math.cos(a) * u, Math.sin(a) * u, { ramp: [[.4, '#fff4c4'], [1, '#d98d18']], r: rnd(.8, 2.2) * k, life: rnd(.25, .5), fall: 200, len: .04 });
            }
            return;
        }
        const { p, s } = own[i - 3];
        for (let j = 12; j--;)
            F.dot('s', p.x + s * p.w * .36, p.y + rnd(-.3, .3) * p.h, s * rnd(60, 280), rnd(-150, 50), { ramp: [[.5, '#ffe28a'], [1, '#b8720f']], r: rnd(1, 2.6) * k, life: rnd(.25, .5), fall: 700 });
    });
    return { ms: END - 40, begin() { T.take(); for (const { p, T0 } of own)
            go(w, p, T0 + 130, T0 + 390, (t) => { const z = hump(t, T0 + 130, T0 + 390); return { y: -10 * k * z, sx: 1 + .02 * z, sy: 1 + .08 * z }; }); }, step(t) {
            tick(t);
            if (t >= ROAR + 570)
                T.put(0);
            if (T.away)
                T.draw(g, pose(t));
            own.forEach(({ p, T0, s }, i) => {
                const q = part(t, T0, T0 + 140), a = 1 - both(part(t, SOAK + i * 25, END - 130 + i * 18));
                if (q <= 0 || a <= 0)
                    return;
                const z = hump(t, T0 + 130, T0 + 390), y = -10 * k * z;
                g.save();
                g.globalAlpha = a;
                on(g, p, { y, sx: 1 + .02 * z, sy: 1 + .08 * z }, () => { g.beginPath(); g.roundRect(-p.w / 2 + 1, -p.h / 2 + 1, p.w - 2, p.h - 2, 10); g.clip(); g.scale(s, 1); paint(p, q, t, T0, i * 17); });
                g.restore();
            });
        } };
});
export const WAYS = {
    'storm-aura-desert': [desertAura, 1450],
    'storm-aura-tundra': [tundraAura, 1500],
    'storm-desert-ignite': [igniteTouch, 1520],
    'raging-storm-desert': [ragingDesert, 1540],
    'raging-storm-sea': [ragingSea, 1580],
    'storm-tundra-freeze': [freezeWater, 1640],
    'zealous-presence': [zealousPresence, 1720],
};
