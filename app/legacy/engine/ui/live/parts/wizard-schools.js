// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/wizard-schools.js
import { part, mix, inn, out, both, rnd, clamp, press, shove } from '../kit.js';
import { foe, round } from '../holds/first.js';
import { often, timed, times } from './circle1-draw.js';
import { sword } from './cantrips-draw.js';
import { mace } from './fighter-draw.js';
import { cards, dust, hump, on, rest, roomy } from './spells3a-kit.js';
import { go, slow, tone } from './wizard-pace.js';
import { fan, lift, thump } from './fighter-kit.js';
import { aged, at, carved, DARK, dreamCask, dropper, ear, flat, hash, husk, ink, line, mold, realCask, RUBY, shaft, poly, sickle, span, stone, TAU, tether, TINT } from './wizard-draw.js';
export const once = () => { let did = false; return (ok, f) => { if (ok && !did) {
    did = true;
    f();
} }; };
export const ring = (t, T, tau, w) => (t < T ? 0 : Math.exp(-(t - T) / tau) * Math.sin((t - T) / w));
export const away = (x, y, a, L) => Math.min(Math.sin(a) > .05 ? y / Math.sin(a) : 1e9, Math.cos(a) > .05 ? x / Math.cos(a) : 1e9) + L + 20;
export const illusorySelf = timed(slow('illusorySelf', (w) => {
    const { F, hi: g, me, k } = w, p = foe(w, 118), b = lift(w, me), HIT = 270, OUT1 = 420, PEEK = span([600, 740]), LOOK = 930, HOME = 1190, W = me.w, H = me.h, dir = Math.sign(p.x - me.x) || 1, L = Math.min(140 * k, 190), cut = once(), fell = once(), home = once();
    const UP = ([[-.5, -.5], [.5, -.5], [.5, .3], [.12, .06], [-.16, -.1], [-.5, -.24]]), LOW = ([[-.5, .5], [.5, .5], [.5, .3], [.12, .06], [-.16, -.1], [-.5, -.24]]);
    const A = .42, far = away(me.x, me.y, .8, L * 1.6);
    const blade = (t) => { const q = part(t, 0, 170), s = part(t, 170, OUT1), e = inn(part(t, OUT1 - 40, 620), 1.6); return { x: me.x - W * .3 - L * .5 - far * .7 * (1 - out(q, 1.5)) + e * 60 * k, y: me.y - L * .75 - far * .7 * (1 - out(q, 1.5)) + e * (w.view.t + w.view.h - me.y + L * 2), r: mix(-.75, 1.75, inn(s, 1.4)) }; };
    const real = (t) => { const up = both(part(t, ...PEEK)), q = both(part(t, LOOK, HOME)), hx = p.x - me.x, hy = p.y - me.y - up * (p.h * .5 + 7 * k); return { x: hx * (1 - q) + (t < LOOK ? Math.sin(part(t, PEEK[1], LOOK) * Math.PI * 2) * 7 : 0), y: hy * (1 - q) - Math.sin(q * Math.PI) * 46 * k, r: (t < LOOK ? Math.sin(part(t, PEEK[1], LOOK) * Math.PI * 2) * 4 : -dir * 7 * Math.sin(q * Math.PI)), sx: 1, sy: 1 + .05 * Math.sin(q * Math.PI) }; };
    return { ms: HOME + 160, begin() { b.up(); if (p.el !== me.el)
            go(w, p, PEEK[0], HOME, (t) => ({ y: 4 * ring(t, LOOK, 90, 26), r: 1.6 * ring(t, PEEK[0], 120, 30) }), 40); }, step(t) {
            var _a;
            const img = (_a = b.img) === null || _a === void 0 ? void 0 : _a.own;
            if (!img)
                return;
            if (!b.off && t > PEEK[0]) {
                const free = t > LOOK + 40;
                g.save();
                if (!free) {
                    g.beginPath();
                    g.rect(0, 0, w.S.w, w.S.h);
                    g.roundRect(p.l, p.t, p.w, p.h, 9);
                    g.clip('evenodd');
                }
                b.draw(real(t));
                g.globalAlpha = 1 - part(t, HOME - 40, HOME + 150);
                b.draw(real(t));
                g.restore();
            }
            if (t < HIT)
                on(g, me, { r: Math.sin(t / 60) * .5 }, () => g.drawImage(img, -W / 2, -H / 2, W, H));
            else if (t < 860) {
                const u = part(t, HIT, 780), f = inn(u, 1.5), g1 = 1 - part(t, 740, 860), turn = Math.cos(u * Math.PI * 1.45), lie = Math.cos(part(t, HIT + 60, 700) * Math.PI * .5);
                g.save();
                g.globalAlpha = g1;
                on(g, me, { x: 26 * k * out(u, 2) + 30 * u, y: -20 * k * Math.sin(u * Math.PI) + f * 74 * k, r: 34 * u, sx: 1, sy: turn }, () => flat(g, img, W, H, UP, turn < 0));
                on(g, me, { x: -5 * u, y: H * .5 * (1 - lie) + 3, r: -2.5 * u, sy: Math.max(.05, lie) }, () => flat(g, img, W, H, LOW, false));
                g.restore();
            }
            if (t < 640) {
                const q = blade(t), s = part(t, 170, OUT1);
                if (s > .12 && s < 1 || (t >= OUT1 && t < OUT1 + 130)) {
                    const al = .75 * (1 - part(t, OUT1 - 30, OUT1 + 130)), a1 = q.r, a0 = Math.max(-.75, a1 - 1.1);
                    g.beginPath();
                    for (let i = 0; i <= 22; i++) {
                        const z = mix(a0, a1, i / 22);
                        g.lineTo(q.x + Math.cos(z) * L, q.y + Math.sin(z) * L);
                    }
                    for (let i = 22; i >= 0; i--) {
                        const z = mix(a0, a1, i / 22), r = L * (1 - .2 * (i / 22) ** 1.6);
                        g.lineTo(q.x + Math.cos(z) * r, q.y + Math.sin(z) * r);
                    }
                    g.closePath();
                    g.fillStyle = `rgba(236, 244, 255, ${al})`;
                    g.fill();
                }
                at(g, q.x, q.y, q.r, 1, 1, () => sword(g, L, 7.4 * k));
            }
            cut(t >= HIT, () => { for (let i = 34; i--;) {
                const u = rnd(-.5, .5);
                F.shard(me.x + u * W, me.y + u * H * .54, rnd(-70, 190), rnd(-210, 30), rnd(2, 5) * k, ['#e3c190', '#9b6b3d', '']);
            } for (let i = 12; i--;)
                F.puff('dust', me.x + rnd(-.5, .5) * W, me.y, rnd(-60, 90), rnd(-70, 0), 4 * k, rnd(9, 17) * k, rnd(.3, .5), { a: .6 }); });
            fell(t >= 700, () => dust(w, me.x, me.t + H, W * .6, 16));
            home(t >= HOME, () => { b.down(.8); thump(w, me, 7); });
        } };
}));
export const illusoryReality = timed(slow('illusoryReality', (w) => {
    const { S, F, hi: g, me, k, view: v } = w, high = me.t - v.t > 66 * k, s = Math.min(88 * k, high ? me.t - v.t : 96 * k), base = high ? me.t + 5 : me.t + me.h - 2, DRAW = 220, P1 = span([250, 520]), FILL = span([560, 900]), DROP = 990, P2 = span([1080, 1240]), SINK = span([1430, 1660]), hit = once(), knock = once(), rip = once(), a = .62, C = Math.cos(a), N = Math.sin(a), cy = base - s * .55, far = away(me.x, cy, a, 20);
    const lift1 = (t) => 13 * k * (1 - inn(part(t, FILL[1], DROP), 2)) + 2 * Math.sin(t / 130) * (t < FILL[0] ? 1 : 0);
    const rock = (x, y, r) => at(g, x, y, r, 1, 1, () => { g.beginPath(); for (let i = 0; i < 7; i++) {
        const z = i / 7 * TAU;
        g.lineTo(Math.cos(z) * 7.5 * k * (.8 + .35 * hash(i)), Math.sin(z) * 7.5 * k * (.8 + .35 * hash(i + 9)));
    } g.closePath(); ink(g, '#a7a096', 1.8); g.beginPath(); g.arc(-2 * k, -2.5 * k, 2.6 * k, 0, TAU); g.fillStyle = '#d8d2c6'; g.fill(); });
    return { ms: SINK[1] + 200, begin() { press(S, me.el, .3); go(w, me, DROP, SINK[1] + 200, (t) => ({ y: 8 * ring(t, DROP, 90, 30) + 3 * ring(t, P2[1], 60, 18) - 5 * ring(t, SINK[1], 80, 26), r: 1.2 * ring(t, P2[1], 80, 20), sy: 1 - .1 * Math.max(0, ring(t, DROP, 70, 30)) }), 60); }, step(t) {
            const q = part(t, ...FILL), y = base - lift1(t), x = me.x + 4 * ring(t, P2[1], 70, 15), sh = Math.sin(t / 26) * .06 * hump(t, 390, 560), sunk = inn(part(t, ...SINK), 1.6);
            g.save();
            if (sunk > 0) {
                g.beginPath();
                g.rect(0, 0, S.w, base);
                g.clip();
            }
            if (q < 1)
                at(g, x, y, sh, mix(.4, 1, out(part(t, 0, DRAW), 2)), out(part(t, 0, DRAW), 2) * (1 + sh), () => { g.save(); g.beginPath(); g.rect(-s, -s * 1.3, s * 2, s * 1.3 - s * 1.12 * q + 4); if (q > 0)
                    g.clip(); dreamCask(g, s, t, .95); g.restore(); });
            if (q > 0)
                at(g, x, y + sunk * s * 1.1, .05 * ring(t, P2[1], 90, 24), 1, 1, () => { g.save(); if (q < 1) {
                    g.beginPath();
                    g.rect(-s, -s * 1.12 * q, s * 2, s * 1.12 * q + s * .2);
                    g.clip();
                } realCask(g, s); g.restore(); if (q < 1) {
                    const yy = -s * 1.12 * q, r = s * (.36 + .13 * Math.sin(q * Math.PI));
                    for (const [lw, c] of ([[7, 'rgba(150, 120, 255, .5)'], [2.4, '#ffffff']])) {
                        g.beginPath();
                        g.ellipse(0, yy, r, r * .2, 0, 0, TAU);
                        g.strokeStyle = c;
                        g.lineWidth = lw;
                        g.stroke();
                    }
                    if (often(.9))
                        F.spark(x + rnd(-r, r), y + yy, rnd(-60, 60), rnd(-90, -10), 'force', { fall: 200 });
                } });
            g.restore();
            if (t > P1[0] && t < P1[1]) {
                const z = part(t, ...P1);
                rock(me.x + C * mix(-far, 260 * k, z), cy + N * mix(-far, 260 * k, z), t / 70);
            }
            rip(t > mix(...P1, far / (far + 260 * k)), () => { for (let i = 16; i--;)
                F.spark(me.x + rnd(-10, 10), cy + rnd(-12, 12), rnd(-40, 130), rnd(-60, 100), 'force', { life: .3, fall: 0 }); });
            if (t > P2[0] && t < P2[1] + 420) {
                const z = part(t, ...P2), r = Math.max(0, (t - P2[1]) / 1000), D = far * (1 - inn(z, 1.1)), R = s * .5;
                rock(me.x - C * (D + R) - r * 210 * k, cy - N * (D + R) - r * 190 * k + 900 * r * r * k, z < 1 ? t / 70 : -t / 60);
            }
            hit(t >= DROP, () => { thump(w, me, 13); dust(w, me.x, base, s * .5, 18); });
            knock(t >= P2[1], () => { shove(S, { x: me.x, y: cy }, { push: 5, far: 90, list: rest(w) }); for (let i = 14; i--;)
                F.shard(me.x - s * .4, cy - 6, rnd(-240, -20), rnd(-190, 40), rnd(2, 4.4) * k, ['#e0a963', '#8d5528', '']); });
            if (sunk > 0 && sunk < 1 && often(.8))
                F.puff('dust', me.x + rnd(-.4, .4) * s, base, rnd(-70, 70), rnd(-30, 0), 4 * k, rnd(9, 15) * k, .35, { a: .6 });
        } };
}));
export const grimHarvest = timed(slow('grimHarvest', (w) => {
    const { S, F, hi: g, me, k } = w, p = roomy(w, 34 * k, 135), GROW = 260, OUT = span([120, 430]), CUT = span([430, 590]), BACK = span([590, 860]), END = 1180, dir = Math.sign(p.x - me.x) || 1, r = 30 * k, H = 44 * k, n = 9, y0 = p.t + 5, cut = once(), home = once();
    const ears = Array.from({ length: n }, (_, i) => { const u = (i + .5) / n, x = p.l + p.w * (.07 + .86 * u); return { x, z: H * (.78 + .3 * hash(i + 2)), lean: (hash(i + 30) - .5) * .7, T: mix(...CUT, dir > 0 ? u : 1 - u) }; });
    const way = (t) => { const ax = dir > 0 ? p.l - 12 : p.l + p.w + 12, bx = dir > 0 ? p.l + p.w + 12 : p.l - 12, yy = y0 - H * .3; if (t < OUT[1]) {
        const q = both(part(t, ...OUT));
        return [mix(me.x, ax, q), mix(me.y, yy, q) - Math.sin(q * Math.PI) * 26 * k];
    } if (t < CUT[1])
        return [mix(ax, bx, part(t, ...CUT)), yy]; const q = both(part(t, ...BACK)); return [mix(bx, me.x, q), mix(yy, me.y, q) - Math.sin(q * Math.PI) * 58 * k]; };
    return { ms: END + 60, begin() { press(S, me.el, .4); if (p.el !== me.el) {
            tone(w, p, 80, END, 'grayscale(1) brightness(.62)', .32, .72);
            go(w, p, 0, END, (t) => ({ y: 7 * both(part(t, CUT[0], CUT[1])) * (1 - both(part(t, 960, END))) + 1.5 * hump(t, 0, GROW), r: dir * 3.4 * both(part(t, CUT[0], CUT[1] + 60)) * (1 - both(part(t, 960, END))), sy: 1 - .06 * both(part(t, ...CUT)) * (1 - part(t, 960, END)) }), 50);
        } go(w, me, BACK[1], END, (t) => ({ y: 5 * ring(t, BACK[1], 90, 28), sx: 1 + .05 * hump(t, BACK[1], END), sy: 1 + .1 * hump(t, BACK[1], END) }), 40); }, step(t) {
            const [x, y] = way(t), sp = t / 46 * dir;
            for (const [i, e] of ears.entries()) {
                const q = out(part(t, i * 14, GROW + i * 14), 1.8), sway = Math.sin(t / 130 + i) * .16;
                if (t < e.T) {
                    at(g, e.x, y0, sway * .4, 1, 1, () => ear(g, e.z * q, e.lean + sway));
                    if (often(.12))
                        F.spark(e.x, y0 - e.z * q, rnd(-20, 20), rnd(-50, -10), 'leaf', { fall: -30 });
                    continue;
                }
                g.beginPath();
                g.moveTo(e.x, y0);
                g.lineTo(e.x + e.lean, y0 - 6 * k * (1 - part(t, 900, 1080)));
                g.strokeStyle = '#4c5b45';
                g.lineWidth = 2.4;
                g.lineCap = 'round';
                if (t < 1080)
                    g.stroke();
                const z = t - e.T, a = both(clamp(z / 190)), gone = part(t, BACK[1] - 40 + i * 12, BACK[1] + 70 + i * 12), tx = x - dir * (4 + i * 1.6) * k, ty = y + (i % 3 - 1) * 5 * k;
                if (gone < 1)
                    at(g, mix(e.x, tx, a), mix(y0 - Math.sin(a * Math.PI) * 16 * k, ty, a), mix(0, dir * (1.2 + (i - 4) * .1), a), 1 - gone, 1 - gone, () => ear(g, e.z, e.lean));
            }
            if (t > OUT[0] - 60 && t < BACK[1] + 30) {
                const al = part(t, OUT[0] - 60, OUT[0]) * (1 - part(t, BACK[1] - 30, BACK[1] + 30));
                g.globalAlpha = .22 * al;
                for (let i = 1; i < 4; i++) {
                    const [X, Y] = way(t - i * 14);
                    at(g, X, Y, sp - i * .34, dir, 1, () => sickle(g, r));
                }
                g.globalAlpha = al;
                at(g, x, y, sp, dir, 1, () => sickle(g, r));
                g.globalAlpha = 1;
            }
            if (t > CUT[0] && t < CUT[1])
                for (let i = times(2.4); i--;)
                    F.spark(x, y, dir * rnd(-60, 200), rnd(-170, 20), 'leaf', { life: rnd(.25, .5) });
            cut(t >= CUT[1], () => { shove(S, { x: p.x, y: p.y }, { push: 5, far: 90, list: rest(w, p, me) }); });
            home(t >= BACK[1], () => { press(S, me.el, .6); thump(w, me, 7, p); for (let i = 46; i--;) {
                const [X, Y, nx, ny] = round(me, rnd(0, 1), 26 * k);
                F.dot('s', X + nx * rnd(0, 26), Y + ny * rnd(0, 26), -nx * 190, -ny * 150, { ramp: [[.4, '#f1ffc9'], [1, '#a6dc5e']], r: rnd(1.1, 2.4), life: rnd(.2, .34), len: .03, drag: .4 });
            } });
            const lit = t < BACK[1] ? 0 : 1 - part(t, BACK[1] + 60, END);
            if (lit > 0) {
                g.beginPath();
                g.roundRect(me.l, me.t, me.w, me.h, 9);
                g.strokeStyle = `rgba(214, 255, 150, ${lit})`;
                g.lineWidth = 3.4 * k;
                g.stroke();
            }
        } };
}));
export const commandUndead = timed(slow('commandUndead', (w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 150), b = lift(w, p), D = Math.hypot(me.x - p.x, me.y - p.y) || 1, X = (me.x - p.x) / D, Y = (me.y - p.y) / D, room = Math.max(12, Math.min(58 * k, D - Math.abs(X) * me.w * .8 - Math.abs(Y) * me.h - 6)), dir = Math.sign(X) || 1, STEP = [210, 400, 590], GRIP = 720, TURN = span([800, 960]), BOW = span([1010, 1300]), HOME = span([1330, 1640]), got = once(), end = once(), steps = STEP.map(() => once());
    const walk = (t) => { let d = 0, h = 0, r = 0; STEP.forEach((T, i) => { d += out(part(t, T - 130, T), 2) / 3; h += hump(t, T - 130, T); r += (i % 2 ? -1 : 1) * 7 * hump(t, T - 150, T + 110); }); return { d, h, r }; };
    const pose = (t) => { const { d, h, r } = walk(t), stiff = both(part(t, GRIP, GRIP + 70)), bow = hump(t, ...BOW), q = part(t, ...HOME), z = d * room * (1 - both(q)), hop = q > 0 && q < 1 ? Math.abs(Math.sin(q * Math.PI * 3)) * 5 : 0; return { x: X * z + (t > GRIP ? 0 : Math.sin(t / 23) * .8), y: Y * z - h * 7 * k - hop + bow * 9 * k, r: (r + 6 * dir * (1 - part(t, 0, 90) * 0) * part(t, 60, 200)) * (1 - stiff) + 9 * ring(t, GRIP, 60, 15) * dir + dir * 13 * bow, sx: 1 - .02 * stiff * (1 - q), sy: 1 + .05 * stiff * (1 - part(t, BOW[0], BOW[0] + 60)) - .12 * bow }; };
    const hold = (t) => part(t, 640, GRIP) * (1 - part(t, BOW[1] - 60, BOW[1] + 80));
    return { ms: HOME[1] + 80, begin() { if (p.el === me.el)
            return; b.up(); go(w, me, 620, BOW[1] + 120, (t) => ({ x: X * -5 * hump(t, 620, 820), y: Y * -5 * hump(t, 620, 820) - 3 * hump(t, BOW[0], BOW[1]), sy: 1 + .07 * both(part(t, GRIP, GRIP + 90)) * (1 - part(t, BOW[1], BOW[1] + 110)) }), 40); }, step(t) {
            const q = pose(t), dead = both(part(t, 0, 160)) * (1 - both(part(t, HOME[1] - 200, HOME[1]))), er = Math.min(p.h * .11, 5.5 * k), knots = part(t, 90, 200) * (1 - part(t, HOME[1] - 190, HOME[1] - 40)), mine = both(part(t, ...TURN)), rgb = [mix(255, 150, mine), mix(66, 255, mine), mix(34, 120, mine)].map(Math.round).join(', '), a = q.r * Math.PI / 180;
            if (!b.off && b.img) {
                b.draw(q);
                if (dead > 0) {
                    g.save();
                    g.globalAlpha = dead;
                    g.filter = 'grayscale(.9) sepia(.55) hue-rotate(38deg) brightness(.72)';
                    b.draw(q);
                    g.filter = 'none';
                    g.restore();
                }
            }
            const knot = (m) => { const ex = m * p.w * .42, ey = -p.h * .5; return ([p.x + q.x + Math.cos(a) * ex - Math.sin(a) * ey, p.y + q.y + (Math.sin(a) * ex + Math.cos(a) * ey) * q.sy]); };
            if (knots > 0)
                for (const m of [-1, 1]) {
                    const [x, y] = knot(m);
                    at(g, x, y, 0, 1, 1, () => tether(g, er, rgb, knots, -dir * (.5 + .5 * Math.sin(t / 60 + m)), 1 - part(t, GRIP - 40, TURN[1])));
                }
            const h = hold(t);
            if (h > 0)
                for (const m of [-1, 1]) {
                    const [x, y] = knot(m), x0 = me.x - X * me.w * .4, y0 = me.y - Y * me.h * .5, N = 22, len = part(t, 640, GRIP), pts = ([]);
                    for (let i = 0; i <= N * len; i++) {
                        const u = i / N, z = Math.sin(u * Math.PI);
                        pts.push([mix(x0, x, u) - Y * z * (m * 15 + Math.sin(u * 7 - t / 70 + m) * 5) * k, mix(y0, y, u) + X * z * (m * 15 + Math.sin(u * 7 - t / 70 + m) * 5) * k]);
                    }
                    g.globalAlpha = Math.min(1, h * 1.6);
                    line(g, pts, [[9 * k, 'rgba(18, 48, 26, .75)'], [5 * k, '#5fc46a'], [1.8 * k, '#e9ffd2']]);
                    g.globalAlpha = 1;
                    if (often(.5)) {
                        const e = pts[Math.floor(rnd(0, pts.length))];
                        F.puff('necro', e[0], e[1], rnd(-20, 20), rnd(-40, -10), 3 * k, rnd(7, 12) * k, .4, { a: .5 });
                    }
                }
            STEP.forEach((T, i) => steps[i](t >= T, () => { const z = pose(T); shove(S, { x: p.x + z.x, y: p.y }, { push: 5 + i, far: 90, list: rest(w, p, me) }); dust(w, p.x + z.x, p.t + p.h + z.y, p.w * .5, 9); for (let j = 6; j--;)
                F.shard(p.x + z.x + rnd(-.5, .5) * p.w, p.t + p.h + z.y, rnd(-90, 90), rnd(-130, -20), rnd(2, 4) * k, ['#6b5a44', '#3a3028', '']); }));
            got(t >= GRIP, () => { for (const m of [-1, 1]) {
                const [x, y] = knot(m);
                for (let i = 12; i--;)
                    F.spark(x, y, rnd(-170, 170), rnd(-170, 80), 'leaf', { life: rnd(.2, .45) });
            } });
            end(t >= HOME[1], () => { b.down(.3); });
        } };
}));
export const minorAlchemy = timed(slow('minorAlchemy', (w) => {
    const { S, F, hi: g, me, k } = w, b = lift(w, me), KIND = (['wood', 'stone', 'silver']), DRIP = [330, 760, 1190], FALL = 90, END = 1640, L = 64 * k, B = 7.5 * k, tip = me.t - 13 * k, TOP = -20, COL = ['#d99a55', '#b9b4aa', '#eef4ff'], hits = DRIP.map(() => once()), home = once();
    const made = {};
    const tex = (id) => (b.img ? (made[id] || (made[id] = carved(b.img.own, me.w, me.h, id))) : null);
    const X = (t) => me.x + me.w * mix(-.26, .26, clamp((t - DRIP[0]) / (DRIP[2] - DRIP[0])) ** 1) * 1;
    const pose = (t) => { if (t < DRIP[1] + FALL) {
        const z = part(t, DRIP[0] + FALL + 40, DRIP[0] + 330), h = Math.abs(Math.sin(z * Math.PI * 2)) * (1 - z) * 15 * k;
        return { y: -h, r: 5 * Math.sin(z * Math.PI * 4) * (1 - z) };
    } if (t < DRIP[2] + FALL) {
        const T = DRIP[1] + FALL, u = part(t, T, T + 110), d = part(t, T + 110, T + 170), z = ring(t, T + 170, 60, 22);
        return { y: -10 * k * out(u, 2) * (1 - inn(d, 2)) + 6 * z, sy: 1 - .08 * Math.max(0, z) };
    } const z = Math.exp(-(t - DRIP[2] - FALL) / 190) * (t < END + 60 ? 1 : 0); return { x: Math.sin(t / 7) * 2.6 * z, r: Math.sin(t / 9) * 1.1 * z }; };
    return { ms: END, begin() { b.up(); }, step(t, o) {
            const n = DRIP.findLastIndex((T) => t >= T + FALL), q = pose(t), out1 = o > 0 ? both(part(o, 0, 240)) : 0;
            if (!b.off) {
                b.draw(q);
                const lay1 = (i, z) => { const c = tex(KIND[i]); if (!c || z <= 0)
                    return; on(g, me, q, () => { const x = X(DRIP[i] + FALL) - me.x; g.save(); if (z < 1) {
                    g.beginPath();
                    for (let j = 0; j < 26; j++) {
                        const a = j / 26 * TAU, R = me.w * 1.05 * z * (1 + .13 * Math.sin(j * 2.4 + i) * (1 - z));
                        g.lineTo(x + Math.cos(a) * R, Math.sin(a) * R * .8);
                    }
                    g.closePath();
                    g.clip();
                } g.drawImage(c, -me.w / 2, -me.h / 2, me.w, me.h); g.restore(); if (z < 1) {
                    g.save();
                    g.beginPath();
                    g.roundRect(-me.w / 2, -me.h / 2, me.w, me.h, 9);
                    g.clip();
                    g.beginPath();
                    g.ellipse(x, 0, me.w * 1.05 * z, me.w * .84 * z, 0, 0, TAU);
                    g.strokeStyle = COL[i];
                    g.lineWidth = 6 * k * (1 - z) + 1.5;
                    g.stroke();
                    g.restore();
                } }); };
                if (o <= 0) {
                    if (n > 0)
                        lay1(n - 1, 1);
                    if (n >= 0)
                        lay1(n, out(part(t, DRIP[n] + FALL, DRIP[n] + FALL + 190), 1.5));
                }
                else {
                    const z = 1 - out1, c = tex('silver');
                    if (c && z > 0)
                        on(g, me, {}, () => { g.save(); g.beginPath(); g.ellipse(0, 0, me.w * .62 * z, me.h * .85 * z + 1, 0, 0, TAU); g.clip(); g.drawImage(c, -me.w / 2, -me.h / 2, me.w, me.h); g.restore(); });
                }
                home(o > 230, () => b.down(.4));
            }
            if (o > 60) {
                const [x, y, u] = w.pull(me.x, me.y, o - 60), r = 9 * k * out1 * (1 - .55 * u);
                if (u < 1) {
                    g.beginPath();
                    g.arc(x, y, r, 0, TAU);
                    const l = g.createRadialGradient(x - r * .35, y - r * .4, 0, x, y, r);
                    l.addColorStop(0, '#ffffff');
                    l.addColorStop(.6, '#b9c6da');
                    l.addColorStop(1, '#6d7c98');
                    ink(g, l, 1.7);
                    if (often(.6))
                        F.spark(x, y, rnd(-40, 40), rnd(-40, 40), 'snd', { fall: 0 });
                }
            }
            const come = out(part(t, 0, 210), 2) * (1 - inn(part(t, DRIP[2] + 150, DRIP[2] + 340), 2));
            if (come > 0) {
                const x = X(t), y = mix(TOP, Math.max(tip, 8), come), i = DRIP.findIndex((T) => t < T + 40), j = i < 0 ? 2 : i, sq = DRIP.reduce((s, T) => s + hump(t, T - 120, T + 60), 0);
                at(g, x, y, .1 * Math.sin(t / 170), 1, 1, () => dropper(g, L, B, sq, COL[j], 1 - j * .28));
                const T = DRIP[j];
                if (t > T - 110 && t < T) {
                    const z = part(t, T - 110, T);
                    g.beginPath();
                    g.arc(x, y + 3.4 * k * z, 3.8 * k * z, 0, TAU);
                    ink(g, COL[j], 1.4);
                }
            }
            DRIP.forEach((T, i) => {
                if (t >= T && t < T + FALL) {
                    const y = mix(Math.max(tip, 8), me.y, inn(part(t, T, T + FALL), 1.6)), r = 4 * k;
                    g.beginPath();
                    g.moveTo(X(T), y - r * 2.4);
                    g.quadraticCurveTo(X(T) + r * 1.5, y + r * .5, X(T), y + r);
                    g.quadraticCurveTo(X(T) - r * 1.5, y + r * .5, X(T), y - r * 2.4);
                    ink(g, COL[i], 1.5);
                }
                hits[i](t >= T + FALL + (i === 1 ? 170 : 0), () => { const x = X(T); if (i === 0)
                    for (let j = 16; j--;)
                        F.shard(x, me.y, rnd(-190, 190), rnd(-230, 0), rnd(2, 4.6) * k, ['#d99a55', '#7a4520', '']); if (i === 1) {
                    thump(w, me, 16);
                    dust(w, me.x, me.t + me.h, me.w * .55, 20);
                } if (i === 2) {
                    for (let j = 30; j--;) {
                        const [a, c, nx, ny] = round(me, rnd(0, 1), 1);
                        F.spark(a, c, nx * rnd(60, 260), ny * rnd(60, 260), 'snd', { life: rnd(.2, .5), fall: 0 });
                    }
                    shove(S, me, { push: 5, far: 170, list: rest(w) });
                } });
            });
        } };
}));
export const transmutersStone = timed(slow('transmutersStone', (w) => {
    var _a, _b;
    const { S, F, hi: g, lo, me, k, view: v } = w, kind = String(((_a = w.opts) === null || _a === void 0 ? void 0 : _a.withWay) || ((_b = w.opts) === null || _b === void 0 ? void 0 : _b.way) || 'dark'), c = TINT[kind] || TINT.dark, r = 19 * k, ROLL = span([40, 300]), CRACK = 430, DO = 620, END = 1260, SINK = span([END, END + 220]), open = once(), hit = once(), done = once(), RGB = { dark: '150, 226, 255', acid: '183, 226, 60', cold: '166, 216, 255', fire: '255, 154, 50', elec: '143, 184, 255', snd: '214, 224, 236' }[kind] || '255, 230, 190', a = .8, C = Math.cos(a), N = Math.sin(a), far = away(me.x, me.y, a, 60 * k), el = !['dark', 'speed', 'con'].includes(kind), HIT = DO + 190;
    const place = (t) => { if (t < ROLL[1]) {
        const q = out(part(t, ...ROLL), 1.7);
        return { x: me.l + me.w * mix(-.02, .5, q), y: me.y, a: (1 - q) * -7 };
    } if (kind === 'speed' && t > DO - 60 && t < END - 40) {
        const q = part(t, DO - 60, END - 40), z = both(q) * 3, [x, y] = round(me, z % 1, 4 * k), m = Math.min(1, Math.sin(q * Math.PI) * 4);
        return { x: mix(me.x, x, m), y: mix(me.y, y, m), a: q * 60 };
    } return { x: me.x + (el ? C * 5 * ring(t, HIT, 80, 18) : 0), y: me.y + (el ? N * 4 * ring(t, HIT, 80, 18) : 0), a: 0 }; };
    return { ms: SINK[1] + 60, begin() { press(S, me.el, .3); if (kind === 'dark')
            for (const p of cards(w))
                tone(w, p, DO - 80, END, 'brightness(.34) saturate(.5)', .2, .8); go(w, me, DO - 80, SINK[1] + 60, (t) => { if (kind === 'speed') {
            const q = part(t, DO - 60, END - 40);
            return { x: Math.cos(both(q) * 3 * TAU) * 3 * Math.sin(q * Math.PI), y: Math.sin(both(q) * 3 * TAU) * 3 * Math.sin(q * Math.PI) };
        } return { x: C * 7 * ring(t, HIT, 90, 26), y: N * (kind === 'con' ? 9 : 5) * ring(t, HIT, 90, 26) + 4 * ring(t, SINK[1], 60, 20) }; }, 60); }, step(t) {
            const q = place(t), sink = inn(part(t, ...SINK), 1.5), R = r * (1 - sink) * (1 + .12 * ring(t, CRACK, 100, 26)), lit = Math.max(1 - part(t, CRACK, CRACK + 220), el ? 1 - part(t, HIT, HIT + 300) : 0) * (t > CRACK ? 1 : 0), col = t < CRACK ? RUBY : c;
            if (kind === 'dark') {
                const z = part(t, DO - 60, DO + 80) * (1 - part(t, END - 180, END));
                if (z > 0) {
                    const reach1 = part(t, DO, DO + 420) * Math.hypot(v.w, v.h);
                    for (const p of w.list) {
                        const d = Math.hypot(p.x - me.x, p.y - me.y), s = part(reach1, d - 60, d + 40) * z;
                        if (s > 0) {
                            g.beginPath();
                            g.roundRect(p.l, p.t, p.w, p.h, 9);
                            g.strokeStyle = `rgba(${RGB}, ${.95 * s})`;
                            g.lineWidth = 2.2;
                            g.stroke();
                        }
                    }
                }
            }
            if (kind === 'speed' && t > DO - 60 && t < END - 40) {
                const tail = Array.from({ length: 34 }, (_, i) => place(Math.max(DO - 60, t - i * 4))), side = (m, wide) => tail.map((o, i) => { const n = tail[Math.min(33, i + 1)], b = tail[Math.max(0, i - 1)], X = b.x - n.x, Y = b.y - n.y, l = Math.hypot(X, Y) || 1, h = r * wide * (1 - i / 33) * m; return ([o.x - Y / l * h, o.y + X / l * h]); });
                for (const [wide, col] of ([[.92, 'rgba(94, 206, 240, .5)'], [.4, 'rgba(232, 252, 255, .85)']])) {
                    poly(g, [...side(1, wide), ...side(-1, wide).reverse()], true);
                    g.fillStyle = col;
                    g.fill();
                }
            }
            at(g, q.x, q.y, 0, 1, 1, () => { g.save(); if (t < ROLL[1]) {
                g.beginPath();
                g.rect(me.l - q.x, -99, me.w * 2, 198);
                g.clip();
            } stone(g, R, q.a, col, lit); if (kind === 'dark' && t > CRACK + 60) {
                const z = part(t, CRACK + 60, DO) * (1 - sink);
                g.beginPath();
                g.ellipse(Math.sin(t / 190) * R * .2, 0, R * mix(.05, .3, z), R * .72 * z, 0, 0, TAU);
                ink(g, '#0a0716', 1.5, '#cfeaff');
            } g.restore(); });
            if (t > CRACK - 110 && t < CRACK)
                at(g, q.x, q.y, 0, 1, 1, () => line(g, [[-r * .1, -r], [r * .14, -r * .5], [-r * .14, -r * .1], [r * .12, r * .35], [0, r * .9 * part(t, CRACK - 110, CRACK)]], [[3.4, DARK], [1.4, '#ffe9c9']]));
            if (t >= CRACK && t < CRACK + 420) {
                const z = part(t, CRACK, CRACK + 420);
                g.globalAlpha = 1 - inn(z, 3);
                for (const m of [-1, 1])
                    at(g, me.x + m * z * 58 * k, me.y - 80 * k * z + 170 * z * z * k, m * z * 3.4, 1, 1, () => husk(g, r * 1.06, m, RUBY));
                g.globalAlpha = 1;
            }
            if (kind === 'con') {
                const z = part(t, DO - 60, HIT), o = part(t, HIT, HIT + 260), A = mix(-2.5, -.72, inn(z, 1.8)) - 1.5 * out(o, 2), ln = 62 * k, bx = me.x - Math.cos(-.72) * ln - 0, by = me.y - r * 1.1 - Math.sin(-.72) * ln - r * .5;
                const D = (far + ln) * ((1 - out(z, 1.4)) + o * o);
                if (z > 0 && o < 1)
                    at(g, bx - C * D, by - N * D, A + 1.44 - o * 3, 1, 1, () => mace(g, ln * 1.15, 16 * k));
            }
            if (el && t > HIT - 240) {
                const z = part(t, HIT - 240, HIT), d = far * (1 - inn(z, 1.2)) + R, eat = part(t, HIT, HIT + 420);
                if (z < 1) {
                    for (let i = 8; i--;) {
                        const D = d + i * 9 * k;
                        g.beginPath();
                        g.arc(me.x - C * D, me.y - N * D, (11 - i) * k, 0, TAU);
                        g.fillStyle = i < 2 ? '#ffffff' : `rgba(${RGB}, ${.9 - i * .1})`;
                        g.fill();
                    }
                    for (let i = times(1.6); i--;)
                        F.dot('s', me.x - C * d, me.y - N * d, rnd(-60, 60) - C * 80, rnd(-60, 60) - N * 80, { ramp: [[.4, '#ffffff'], [1, `rgb(${RGB})`]], r: rnd(1, 2.4), life: .3, len: .03 });
                }
                else if (eat < 1)
                    for (let i = 0; i < 5; i++) {
                        const s = clamp(eat * 1.4 - i * .08), rr = mix(me.h * .95, R * .7, both(s)), aa = i * TAU / 5 + eat * 5;
                        if (s >= 1)
                            continue;
                        line(g, Array.from({ length: 9 }, (_, j) => ([me.x + Math.cos(aa + j * .16) * rr * (1.3 - j * .03), me.y + Math.sin(aa + j * .16) * rr * .8])), [[7 * k * (1 - s * .6), `rgba(${RGB}, .8)`], [2.6 * k, '#ffffff']]);
                    }
            }
            open(t >= CRACK, () => { for (let i = 26; i--;) {
                const b = rnd(0, TAU), z = rnd(60, 300);
                F.dot('s', me.x, me.y, Math.cos(b) * z, Math.sin(b) * z, { ramp: [[.3, '#ffffff'], [1, c[1]]], r: rnd(1, 2.4), life: rnd(.25, .5), len: .03 });
            } shove(S, me, { push: 6, far: 110, list: rest(w) }); });
            hit((el || kind === 'con') && t >= HIT, () => { thump(w, me, kind === 'con' ? 12 : 8); if (kind === 'con')
                fan(w, me.x, me.y - r, -Math.PI / 2, 1.3, 26, 420); });
            done(t >= SINK[1], () => { for (let i = 16; i--;) {
                const [X, Y, nx, ny] = round(me, rnd(0, 1), 1);
                F.dot('s', X, Y, nx * rnd(40, 190), ny * rnd(40, 190), { ramp: [[.4, '#ffffff'], [1, c[1]]], r: rnd(.9, 2), life: rnd(.2, .4), len: .03 });
            } });
        } };
}));
const burst = ({ F, k }, x, y, n) => { for (let i = n; i--;) {
    const b = rnd(0, TAU), z = rnd(40, 260);
    F.shard(x, y, Math.cos(b) * z, Math.sin(b) * z - 60, rnd(2, 5) * k, [RUBY[1], RUBY[2], RUBY[0]]);
    F.dot('s', x, y, Math.cos(b) * z * .8, Math.sin(b) * z * .8, { ramp: [[.3, '#ffffff'], [1, RUBY[1]]], r: rnd(1, 2.4), life: rnd(.25, .5), len: .03 });
} };
export const greatChange = timed(slow('greatChange', (w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 125), b = lift(w, p), r = 14 * k, FLY = span([40, 330]), SHUT = 520, OPEN = 1150, COOL = span([1420, 1740]), END = 1800, top = p.t - 16 * k, broke = once(), shut = once(), open = once(), home = once();
    let gold = null;
    const reach1 = Math.max(p.w * .5 + 40, 120 * k);
    return { ms: END, begin() { press(S, me.el, .6); if (p.el !== me.el)
            go(w, me, 0, FLY[1], (t) => ({ y: 4 * ring(t, 20, 70, 22) }), 16); b.up(); }, step(t) {
            const sh = t > SHUT && t < OPEN ? Math.sin(t / 11) * 2.2 * k * hump(t, SHUT, OPEN) : 0, q = { x: sh, y: 5 * ring(t, SHUT, 80, 24) + 5 * ring(t, OPEN + 60, 90, 26), r: sh * .3 }, cool = both(part(t, ...COOL));
            if (!b.off && b.img) {
                if (t < SHUT + 40)
                    b.draw(q);
                else {
                    gold || (gold = carved(b.img.own, p.w, p.h, 'gold'));
                    b.draw(q);
                    if (cool < 1)
                        on(g, p, q, () => { g.save(); g.beginPath(); g.rect(-p.w / 2 + p.w * 1.1 * cool, -p.h, p.w, p.h * 2); g.clip(); for (let i = 3; i--;)
                            g.drawImage((gold), -p.w / 2, -p.h / 2, p.w, p.h); g.restore(); });
                    if (cool > 0 && cool < 1 && often(1.1))
                        F.spark(p.l + p.w * 1.1 * cool, p.y + rnd(-.5, .5) * p.h, rnd(20, 120), rnd(-60, 40), 'gold', { fall: 200 });
                }
            }
            if (t > FLY[0] && t < FLY[1] + 20) {
                const z = both(part(t, ...FLY));
                stoneAt(g, mix(me.x, p.x, z), mix(me.y, top, z) - Math.sin(z * Math.PI) * 40 * k, r * out(part(t, FLY[0], FLY[0] + 90), 2), z * 7);
            }
            broke(t >= FLY[1], () => burst(w, p.x, top, 26));
            if (t > FLY[1] && t < SHUT + 90)
                for (let i = times(3); i--;)
                    F.dot('s', p.x + rnd(-6, 6) * k, top + rnd(0, 6), rnd(-60, 60), rnd(80, 260), { ramp: [[.4, RUBY[0]], [1, RUBY[1]]], r: rnd(1, 2.4), life: .28, len: .02 });
            if (t > FLY[1] - 40 && t < OPEN + 330) {
                const c = inn(part(t, FLY[1] - 40, SHUT), 2), o = out(part(t, OPEN, OPEN + 250), 2), off = reach1 * (1 - c) + o * reach1 * .55, heat = part(t, SHUT + 80, OPEN - 120) * (1 - o), al = Math.min(1, part(t, FLY[1] - 40, FLY[1] + 60) * 2) * (1 - inn(part(t, OPEN + 120, OPEN + 330), 1.6));
                g.globalAlpha = al;
                for (const m of [-1, 1])
                    at(g, p.x + sh + m * off, p.y + q.y + o * 14 * k, m * o * .5, 1, 1, () => mold(g, p.w, p.h, m, heat));
                g.globalAlpha = 1;
            }
            if (t > SHUT + 100 && t < OPEN) {
                for (let i = times(1.3); i--;)
                    F.puff('fog', p.x + rnd(-3, 3), p.t - 12, rnd(-46, 46), rnd(-210, -90), 4 * k, rnd(14, 26) * k, rnd(.35, .6), { a: .6 });
                if (often(1.2))
                    F.spark(p.x, p.y + rnd(-.6, .6) * p.h, rnd(-160, 160), rnd(-120, 60), 'fire', { life: rnd(.2, .45) });
            }
            shut(t >= SHUT, () => { thump(w, p, 14, me); dust(w, p.x, p.t + p.h + 12, p.w * .5, 16); });
            open(t >= OPEN, () => { thump(w, p, 9, me); for (let i = 34; i--;) {
                const m = i % 2 ? 1 : -1;
                F.shard(p.x + m * rnd(20, 60) * k, p.y + rnd(-.6, .6) * p.h, m * rnd(40, 260), rnd(-190, 40), rnd(3, 7) * k, ['#c58e6c', '#7a4634', '']);
            } for (let i = 24; i--;) {
                const [X, Y, nx, ny] = round(p, rnd(0, 1), 1);
                F.spark(X, Y, nx * rnd(60, 280), ny * rnd(60, 280), 'gold', {});
            } });
            home(t >= COOL[1] + 20, () => b.down(.4));
        } };
}));
const stoneAt = (g, x, y, r, a, lit = 0) => at(g, x, y, 0, 1, 1, () => stone(g, r, a, RUBY, lit));
export const panacea = timed(slow('panacea', (w) => {
    var _a;
    const { S, F, hi: g, me, k } = w, p = ((_a = w.opts) === null || _a === void 0 ? void 0 : _a.self) === false ? foe(w, 120) : me, r = 14 * k, PLOP = 300, FILL = span([360, 960]), GOLD = 1040, SOAK = span([1160, 1480]), END = 1560, sideA = p.el === me.el ? 0 : 1, plop = once(), full = once(), X0 = p.l, Y0 = p.t, W = p.w, H = p.h, y0 = Math.max(12, p.t - 60 * k), thorn = Array.from({ length: 9 }, (_, i) => ({ q: (i + hash(i)) / 9, T: mix(420, 900, hash(i + 5)) }));
    const lvl = (t) => both(part(t, ...FILL)), wave = (x, t) => Math.sin(x * .07 + t / 70) * 3 * k * (1 - part(t, FILL[1] - 100, FILL[1])) + Math.sin(x * .13 - t / 50) * 1.4 * k;
    return { ms: END, begin() { press(S, me.el, .3); go(w, p, 0, END, (t) => ({ x: Math.sin(t / 34) * 1.6 * hump(t, FILL[0], FILL[1]), y: 7 * ring(t, PLOP, 80, 26) - 7 * hump(t, FILL[1], GOLD + 150), sx: 1 + .03 * hump(t, FILL[1], GOLD + 160), sy: 1 - .08 * Math.max(0, ring(t, PLOP, 70, 26)) + .1 * hump(t, FILL[1], GOLD + 160) }), 70); }, step(t) {
            if (t < PLOP) {
                const q = part(t, 0, PLOP), up = out(clamp(q / .55), 2), dn = inn(clamp((q - .55) / .45), 2);
                stoneAt(g, mix(me.x, p.x, sideA * both(q)), mix(mix(me.y, y0, up), p.y, dn), r * out(clamp(q * 4), 2), q * 4);
            }
            if (t >= PLOP && t < SOAK[1]) {
                const q = lvl(t), soak = both(part(t, ...SOAK)), lit = both(part(t, FILL[1], GOLD)), y = Y0 + H * (1 - q), N = 24;
                g.save();
                g.beginPath();
                g.roundRect(X0, Y0, W, H, 9);
                g.clip();
                g.globalAlpha = .82 * (1 - soak);
                const body = () => { g.beginPath(); g.moveTo(X0, Y0 + H); for (let i = 0; i <= N; i++) {
                    const x = X0 + W * i / N;
                    g.lineTo(x, y + wave(x, t));
                } g.lineTo(X0 + W, Y0 + H); g.closePath(); };
                body();
                const l = g.createLinearGradient(0, Y0, 0, Y0 + H);
                l.addColorStop(0, lit > .5 ? '#ffe9b0' : '#ff7d7d');
                l.addColorStop(1, lit > .5 ? '#f3b04a' : '#a3143c');
                g.fillStyle = l;
                g.fill();
                const sc = 1 - part(t, FILL[1] - 60, FILL[1] + 40);
                if (sc > 0 && q > 0) {
                    g.globalAlpha = sc;
                    for (let i = 0; i <= 13; i++) {
                        const x = X0 + W * i / 13, rr = (4 + 4.5 * hash(i)) * k * Math.min(1, q * 5);
                        g.beginPath();
                        g.arc(x + Math.sin(t / 90 + i) * 2, y + wave(x, t) - rr * .3, rr, 0, TAU);
                        ink(g, i % 3 ? '#3d5a22' : '#22331a', 1.3, '#0f170a');
                        g.beginPath();
                        g.arc(x - rr * .3 + Math.sin(t / 90 + i) * 2, y + wave(x, t) - rr * .7, rr * .28, 0, TAU);
                        g.fillStyle = '#a5c65a';
                        g.fill();
                    }
                }
                g.globalAlpha = .9 * (1 - soak) * (1 - lit);
                for (let i = 0; i < 12; i++) {
                    const z = (hash(i) + t / 520) % 1, yy = Y0 + H * (1 - q * z);
                    g.beginPath();
                    g.arc(X0 + W * (.06 + .88 * hash(i + 20)) + Math.sin(z * 9 + i) * 3, yy, (1.4 + 2 * hash(i + 7)) * k, 0, TAU);
                    g.strokeStyle = '#ffdcd4';
                    g.lineWidth = 1.3;
                    g.stroke();
                }
                g.restore();
            }
            if (t > FILL[0] + 120 && t < FILL[1] + 160) {
                const edge = part(t, FILL[1] - 150, FILL[1]);
                if (edge > 0 && often(1.4)) {
                    const m = Math.random() < .5 ? -1 : 1;
                    F.shard(p.x + m * W * .5, Y0 + rnd(0, 8), m * rnd(50, 210), rnd(-120, 20), rnd(3, 6.5) * k, ['#3d5a22', '#22331a', '#a5c65a']);
                }
                if (often(.7))
                    F.puff('necro', p.x + rnd(-.5, .5) * W, Y0 - 2, rnd(-30, 30), rnd(-80, -30), 4 * k, rnd(10, 18) * k, .5, { a: .55 });
            }
            for (const h of thorn) {
                const z = part(t, h.T, h.T + 420);
                if (z <= 0 || z >= 1)
                    continue;
                const [x, y, nx, ny] = round(p, h.q, 2 + 46 * k * out(z, 1.7));
                g.globalAlpha = 1 - inn(z, 3);
                at(g, x, y + 50 * z * z * k, Math.atan2(ny, nx) + z * 3 * (h.q > .5 ? 1 : -1), 1, 1, () => { g.beginPath(); g.moveTo(9 * k, 0); g.lineTo(-7 * k, -3.6 * k); g.quadraticCurveTo(-4 * k, 0, -7 * k, 3.6 * k); g.closePath(); ink(g, '#3a2a44', 1.5); });
                g.globalAlpha = 1;
            }
            plop(t >= PLOP, () => { thump(w, p, 8, me); for (let i = 26; i--;) {
                const m = i % 2 ? 1 : -1;
                F.shard(p.x + m * rnd(2, 12) * k, p.y, m * rnd(20, 150), rnd(-330, -90), rnd(2, 5) * k, [RUBY[1], RUBY[2], RUBY[0]]);
            } });
            full(t >= GOLD, () => { thump(w, p, 7, me); for (let i = 50; i--;) {
                const [x, y, nx, ny] = round(p, rnd(0, 1), 1);
                F.spark(x, y, nx * rnd(60, 300), ny * rnd(60, 260) - 40, i % 3 ? 'gold' : 'heal', { life: rnd(.3, .65), fall: -50 });
            } });
        } };
}));
export const lifeBack = timed(slow('lifeBack', (w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 130), b = lift(w, p), r = 15 * k, UP = 150, LINE = span([260, 470]), PULL = [[540, 760], [830, 1040], [1110, 1290]], LAND = 1430, END = 1760, dir = Math.sign(p.x - me.x) || 1, hx = p.x, hy = Math.max(18, p.t - 34 * k), deep = [1, .72, .42, 0], tugs = PULL.map(() => once()), land = once();
    const dep = (t) => PULL.reduce((d, [a, z], i) => (t < a ? d : mix(deep[i], deep[i + 1], out(part(t, a, z), 2.2))), 1) * 1;
    const fall = (t) => Math.min(1, inn(part(t, 0, 200), 2)) * dep(t);
    return { ms: END, begin() { b.up(); go(w, me, UP, END, (t) => { const s = PULL.reduce((x, [a, z]) => x + hump(t, a - 40, z), 0); return { x: dir * -9 * k * s, y: -2 * s, r: -dir * 4 * s }; }, 70); }, step(t) {
            const d = fall(t), z = mix(1, .34, d), pop = hump(t, PULL[2][1], LAND), sw = Math.sin(t / 95) * 3.4 * d;
            if (t < LAND)
                shaft(g, p, Math.min(1, inn(part(t, 0, 160), 2)));
            if (!b.off && b.img) {
                const q = { x: sw, y: -26 * k * pop, r: sw * 1.6 + 3 * pop, sx: z + .1 * pop, sy: z + .1 * pop }, gray = clamp(d * 1.5 + (t < PULL[2][1] ? .15 : 0));
                g.save();
                if (pop <= 0) {
                    g.beginPath();
                    g.roundRect(p.l, p.t, p.w, p.h, 9);
                    g.clip();
                }
                if (d > .02)
                    g.filter = `grayscale(${gray.toFixed(2)}) brightness(${mix(1, .55, d).toFixed(2)})`;
                b.draw(q);
                if (t > PULL[2][0]) {
                    g.globalAlpha = both(part(t, PULL[2][0], PULL[2][1])) * (1 - part(t, END - 180, END));
                    b.draw(q);
                    g.globalAlpha = 1;
                }
                g.filter = 'none';
                g.restore();
                const L = part(t, ...LINE), off = part(t, PULL[2][1], LAND - 40), R = r * out(part(t, UP - 90, UP + 40), 2) * mix(1, .25, part(t, LINE[0], PULL[2][1])) * (1 - off), sx = me.x + dir * me.w * .22, sy = me.y;
                if (off < 1 && R > 0) {
                    const tight = PULL.some(([a, e]) => t > a - 30 && t < e), pts = ([[sx, sy], [mix(sx, hx, .5), mix(sy, hy, .5) + (tight ? 0 : 13 * k)], [hx, hy]]), end = [p.x + q.x, p.y + q.y - p.h * .32 * z], coat = ([[6.4 * k, '#4c0a1c'], [3.4 * k, RUBY[1]], [1.3 * k, '#ffe1d8']]);
                    g.globalAlpha = 1 - off;
                    const l1 = clamp(L * 2), l2 = clamp(L * 2 - 1);
                    line(g, l1 < 1 ? [pts[0], [mix(sx, hx, l1), mix(sy, hy, l1)]] : pts, coat);
                    if (l2 > 0)
                        line(g, [[hx, hy], [hx + (tight ? 0 : Math.sin(t / 60) * 3), mix(hy, end[1], .5 * l2)], [mix(hx, end[0], l2), mix(hy, end[1], l2)]], coat);
                    if (L >= 1)
                        for (const m of [-1, 1])
                            line(g, [[end[0], end[1]], [end[0] + m * p.w * .2 * z, end[1] + p.h * .2 * z], [end[0] + m * p.w * .46 * z, end[1] + p.h * .3 * z]], coat);
                    g.beginPath();
                    g.arc(hx, hy, 4.4 * k, 0, TAU);
                    if (l1 >= 1)
                        ink(g, '#ffe1d8', 1.6, '#4c0a1c');
                    stoneAt(g, sx, sy, R, -t / 60, .5);
                    g.globalAlpha = 1;
                }
            }
            PULL.forEach(([a], i) => tugs[i](t >= a, () => { shove(S, me, { push: 6 + i * 2, far: 100, list: rest(w, p) }); dust(w, me.x - dir * me.w * .3, me.t + me.h, me.w * .3, 8); for (let j = 8; j--;)
                F.shard(p.x + rnd(-.5, .5) * p.w, p.t, rnd(-40, 40), rnd(-30, 80), rnd(2, 4) * k, ['#8c7a72', '#51464a', '']); }));
            land(t >= LAND, () => { b.down(.9); thump(w, p, 13, me); dust(w, p.x, p.t + p.h, p.w * .55, 18); for (let i = 12; i--;)
                F.puff('fog', p.x + rnd(-10, 10), p.y, rnd(-70, 70), rnd(-160, -50), 5 * k, rnd(16, 28) * k, rnd(.45, .7), { a: .6 }); for (let i = 26; i--;) {
                const [x, y, nx, ny] = round(p, rnd(0, 1), 1);
                F.spark(x, y, nx * rnd(40, 220), ny * rnd(40, 220), 'heal', {});
            } });
        } };
}));
export const youthBack = timed(slow('youthBack', (w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 122), b = lift(w, p), r = 17 * k, IN = 260, PASS = [[300, 560], [620, 860], [920, 1130]], PLAY = 1160, GROW = span([1660, 1900]), bump = PASS.map(() => once()), home = once(), hop = [once(), once(), once()];
    let old = null;
    const lane = [-.3, .3, 0], young = (t) => out(part(t, PASS[2][1] - 40, PLAY + 40), 2) * (1 - both(part(t, ...GROW)));
    const pose = (t) => { const y1 = young(t), s = 1 - .26 * y1, q = part(t, PLAY, GROW[0]) * 3, i = Math.min(2, Math.floor(q)), u = q - i, on1 = t > PLAY && t < GROW[0], from = [0, 26, -22, 0], x = on1 ? mix(from[i], from[i + 1], both(u)) * k : 0, h = on1 ? Math.sin(u * Math.PI) * (26 - i * 4) * k : 0, tremble = t < PASS[2][0] ? Math.sin(t / 21) * .9 * (1 - part(t, PASS[0][0], PASS[2][0])) : 0; return { x: x + tremble, y: -h + 5 * k * (1 - part(t, PASS[0][0], PASS[1][1])), r: on1 ? (i % 2 ? -1 : 1) * 15 * Math.sin(u * Math.PI) : -3 * (1 - part(t, PASS[0][0], PASS[1][1])) * part(t, 0, 160), sx: s * (on1 ? 1 - .07 * Math.sin(u * Math.PI) : 1), sy: s * (on1 ? 1 + .1 * Math.sin(u * Math.PI) - .16 * Math.max(0, Math.cos(u * TAU) - .7) : 1) }; };
    return { ms: GROW[1] + 120, begin() { b.up(); press(S, me.el, .3); }, step(t) {
            const q = pose(t), turn = both(part(t, 0, 160));
            if (!b.off && b.img) {
                b.draw(q);
                if (t > 70)
                    old || (old = aged(b.img.own, p.w, p.h));
                if (old && t < PASS[2][1])
                    on(g, p, q, () => { g.save(); g.beginPath(); PASS.forEach(([a, z], i) => { const u = part(t, a, z), h = p.h / 3 + 1, y = i === 0 ? -p.h / 2 : i === 1 ? p.h / 2 - h : -h / 2, x = i % 2 ? -p.w / 2 : -p.w / 2 + p.w * u; g.rect(x - (i % 2 ? 6 : 0), y - 1, p.w * (1 - u) + 6, h + 1); }); g.clip(); g.globalAlpha = turn; g.drawImage((old), -p.w / 2, -p.h / 2, p.w, p.h); g.restore(); });
            }
            if (t < PASS[2][1]) {
                const i = PASS.findLastIndex(([a]) => t >= a), R = r * mix(1, .3, part(t, PASS[0][0], PASS[2][1]));
                let x = me.x, y = me.y;
                const spot = (n, u) => ([p.x + (n % 2 ? 1 - 2 * u : 2 * u - 1) * p.w * .5, p.y + lane[n] * p.h]);
                if (i < 0) {
                    const u = both(part(t, 30, IN)), [X, Y] = spot(0, 0);
                    x = mix(me.x, X, u);
                    y = mix(me.y, Y, u) - Math.sin(u * Math.PI) * 34 * k;
                }
                else {
                    const [a, z] = PASS[i], u = part(t, a, z);
                    if (u < 1 || i === 2)
                        [x, y] = spot(i, both(u));
                    else {
                        const v = both(part(t, z, PASS[i + 1][0])), [X, Y] = spot(i, 1), [X1, Y1] = spot(i + 1, 0);
                        x = mix(X, X1, v) + Math.sin(v * Math.PI) * 9 * (i % 2 ? -1 : 1);
                        y = mix(Y, Y1, v);
                    }
                    if (u < 1) {
                        for (let j = times(1.6); j--;)
                            F.puff('dust', x, y + rnd(-.2, .2) * p.h, (i % 2 ? 1 : -1) * rnd(20, 90), rnd(-60, 10), 3 * k, rnd(8, 14) * k, rnd(.3, .5), { a: .6 });
                        if (often(1.3))
                            F.shard(x, y, (i % 2 ? -1 : 1) * rnd(20, 160), rnd(-150, 0), rnd(2, 5) * k, ['#cbb489', '#7a6340', '']);
                        if (often(.7))
                            F.spark(x, y, rnd(-60, 60), rnd(-90, 0), 'heal', { fall: -20 });
                    }
                }
                stoneAt(g, x, y, R * out(part(t, 20, 120), 2), t / 60 * (i % 2 ? -1 : 1), .3);
            }
            PASS.forEach(([, z], i) => bump[i](t >= z, () => shove(S, p, { push: 4, far: 80, list: rest(w, p, me) })));
            [1, 2, 3].forEach((n, i) => hop[i](t >= mix(PLAY, GROW[0], n / 3), () => { const x = p.x + [26, -22, 0][i] * k; shove(S, { x, y: p.y }, { push: 5, far: 80, list: rest(w, p, me) }); for (let j = 9; j--;)
                F.spark(x + rnd(-.3, .3) * p.w, p.y + p.h * .36, rnd(-110, 110), rnd(-130, -20), 'gold', {}); }));
            home(t >= GROW[1], () => b.down(.6));
        } };
}));
