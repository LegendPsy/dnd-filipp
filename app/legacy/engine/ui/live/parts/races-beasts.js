// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/races-beasts.js
import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { coat } from '../holds/first.js';
import { born, dusk, ray, shed, sign } from '../star-sign.js';
import { carry } from '../../roll-fx/forms.js';
import { chips, dust, room } from './maneuvers-rolls.js';
import { timed } from './circle1-draw.js';
import { once } from './feats-kit.js';
import { act, kick, often, wideOf } from './feats-rolls.js';
import { hold, hump, visit, weigh } from './trace.js';
const TAU = Math.PI * 2, CAT = '255, 208, 138', HAWK = '176, 220, 255';
export const felineSign = timed((w) => {
    const V = visit(w), { lo, me, view: v, k } = w, Z = sign('feline', clamp(Math.min(v.w * .4, v.h * .24), 118, 210), { rgb: CAT, k: .85 * k }), N = 4;
    const LOW = [1140, 1400], R1 = [1400, 2520], WAIT = 2960, R2 = [2960, 3520], HOME = 3900, END = 4200;
    const hops = [];
    for (let i = 0; i < N; i++) {
        const a = -Math.PI / 2 + (i + .5) * TAU / N * (me.x < v.x ? 1 : -1), rate = (p) => Math.cos(Math.atan2(p.y - me.y, p.x - me.x) - a) * 90 - V.dist(p) * .3, l = V.all.filter((p) => p.el !== me.el && !hops.includes(p)).sort((p, q) => rate(q) - rate(p));
        if (l[0])
            hops.push(l[0]);
    }
    const stand = (p) => ([clamp(p.x, v.l + Z.W / 2 + 4, v.l + v.w - Z.W / 2 - 4), clamp(p.t + 6 * k - Z.H / 2, v.t + Z.H / 2 + 6, v.t + v.h - Z.H / 2 - 6)]), pts = [stand(me), ...hops.map(stand), stand(me)], n = pts.length - 1;
    const lap = (t, [a, b]) => { const u = part(t, a, b) * n, i = Math.min(n - 1, Math.floor(u)), f = mix(u - i, both(u - i), .7), [x, y] = pts[i], [X, Y] = pts[i + 1], up = Math.sin(f * Math.PI), sky = Math.max(10 * k, (y + Y) / 2 - v.t - Z.H * .56); return { x: mix(x, X, f), y: mix(y, Y, f) - up * Math.min(sky, .28 * Z.H + Math.abs(X - x) * .07), up, dx: X - x, dy: Y - y, f, i }; };
    const pose = (t) => {
        const fast = t >= R2[0], ab = fast ? R2 : R1, on = t > ab[0] && t < ab[1], o = lap(t, ab), low = hold(t, LOW[0], LOW[0] + 180, LOW[1] - 20, LOW[1] + 60) + 1.25 * hold(t, R1[1] + 40, R1[1] + 240, WAIT - 20, WAIT + 40), wig = low * Math.sin(t / 26) * .012, home = inn(part(t, R2[1] + 60, HOME), 1.5);
        const face = (i) => { var _a, _b; return (((_b = (_a = pts[Math.min(n, i + 1)]) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : 0) >= pts[i][0] ? 1 : -1); }, side = on ? mix(face(Math.max(0, o.i - 1)), face(o.i), both(clamp(o.f * 5))) : t < WAIT && t >= R1[1] ? mix(face(n - 1), face(0), both(part(t, R1[1], R1[1] + 160))) : t < R1[0] ? face(0) : face(n - 1), sx = Math.abs(side) < .12 ? .12 * (Math.sign(side) || 1) : side;
        const [bx, by] = pts[0], x = on ? o.x : bx, y = on ? o.y : by, tilt = on ? clamp(Math.atan2(o.dy - Math.cos(o.f * Math.PI) * Z.H * .8, Math.abs(o.dx) + 60), -.42, .42) * o.up ** .3 : 0;
        return { x: mix(x + wig * Z.W, me.x, home), y: mix(y + .07 * Z.H * low, me.y, home), sx: sx * (1 + .08 * low + (on ? .12 * o.up : 0)) * mix(1, me.w / Z.W, home), sy: (1 - .15 * low - (on ? .08 * o.up : 0)) * mix(1, me.h / Z.H, home), turn: tilt * Math.sign(sx), run: on ? .75 : .15, ph: on ? o.f * TAU : 0, nod: -.12 * low, eyes: Math.max(hump(t, 1000, 1400) * .6, hold(t, R1[1] + 200, R1[1] + 340, WAIT, R2[1]) * .7), a: 1 - part(home, .75, 1), fill: t > R2[1] ? 1 + home : undefined };
    };
    dusk(w, V, 0, HOME, .42);
    born(w, V, Z, { T: 40, dt: 860, end: HOME, pose: (t) => { const o = pose(t); if (o.fill === undefined)
            o.fill = both(part(t, 960, 1280)); return o; }, trail: [R2[0], R2[1]] });
    V.show(R2[0], R2[1] + 160, (_, t) => { for (let i = 9; i--;) {
        const T = t - i * 26;
        if (T < R2[0] || T > R2[1])
            continue;
        const { x, y } = lap(T, R2);
        w.F.light(lo, x, y, Z.W * .42, .16 * (1 - i / 9), CAT);
    } });
    hops.forEach((p, i) => { var _a; for (const [ab, pow] of ([[R1, 1], [R2, 1.25]])) {
        const T = mix(ab[0], ab[1], (i + 1) / n), q = pts[Math.min(n, i + 2)], d = Math.sign(((_a = q === null || q === void 0 ? void 0 : q[0]) !== null && _a !== void 0 ? _a : p.x) - p.x) || 1;
        V.push(p, T - 20, 460, (_, u) => { const z = weigh(u); return { y: 9 * z * k * pow, x: -d * 5 * z * k * pow, r: -d * 4 * z * pow, sy: -.08 * Math.max(0, z) }; });
        V.at(T, () => V.burst(p.x, p.t + 3, 7, 'gold', 120));
    } });
    V.push(me, R1[0] - 10, 420, (_, u) => ({ y: 8 * weigh(u) * k, sy: -.08 * Math.max(0, weigh(u)) }));
    V.push(me, R2[0] - 10, 380, (_, u) => ({ y: 10 * weigh(u) * k, sy: -.1 * Math.max(0, weigh(u)) }));
    V.push(me, HOME - 60, 420, (_, u) => ({ sx: .04 * weigh(u), sy: .07 * weigh(u), b: .4 * Math.exp(-u / 170) }));
    V.show(HOME - 160, END, (_, t) => V.on(me, t, () => { lo.globalAlpha = hold(t, HOME - 160, HOME - 20, END - 200, END); coat(lo, () => { lo.beginPath(); lo.roundRect(-me.w / 2 - 2, -me.h / 2 - 2, me.w + 4, me.h + 4, 11); }, [[9, `rgba(${CAT}, .2)`], [5, `rgba(${CAT}, .5)`], [1.8, '#fffaf0']]); }, false, lo));
    return V.play(END, CAT);
});
function pen(S, Z, o, q, k) {
    var _a;
    const line = q < .5 ? 2 * q * q : 1 - 2 * (1 - q) ** 2;
    S.light(S.lo, o.x, o.y, Math.max(Z.W, Z.H) * .8, .26 * q * ((_a = o.a) !== null && _a !== void 0 ? _a : 1), Z.rgb);
    Z.draw(S.hi, { line, sky: line, link: both(part(q, .8, 1)), fill: out(part(q, .75, 1)), ...o });
    if (q >= 1)
        return;
    const [x, y] = Z.tip(line, o);
    ray(S.hi, x, y, 13 * k, 1);
    S.light(S.hi, x, y, 18 * k, .8, Z.rgb);
    if (Math.random() < .8)
        S.spark(x, y, rnd(-60, 60), rnd(-60, 30), 'gold', { life: rnd(.2, .45), fall: 60 });
}
function furrow(g, a, m, b, q, W, rgb, al) {
    if (q <= 0 || al <= 0)
        return;
    const at = (u) => ([mix(mix(a[0], m[0], u), mix(m[0], b[0], u), u), mix(mix(a[1], m[1], u), mix(m[1], b[1], u), u)]), n = 16, L = ([]), R = ([]);
    for (let i = 0; i <= n; i++) {
        const u = q * i / n, [x, y] = at(u), [X, Y] = at(Math.min(1, u + .02)), [x0, y0] = at(Math.max(0, u - .02)), d = Math.hypot(X - x0, Y - y0) || 1, h = W * Math.sin(Math.PI * clamp(i / n * .94 + .03)) ** .8;
        L.push([x - (Y - y0) / d * h, y + (X - x0) / d * h]);
        R.push([x + (Y - y0) / d * h * .8, y - (X - x0) / d * h * .8]);
    }
    g.save();
    g.globalAlpha *= al;
    g.lineJoin = 'round';
    const path = () => { g.beginPath(); [...L, ...R.slice().reverse()].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
    coat(g, path, [[9, `rgba(${rgb}, .12)`], [4.6, `rgba(${rgb}, .3)`]]);
    path();
    g.fillStyle = 'rgba(9, 7, 13, .94)';
    g.fill();
    g.lineWidth = 1.3;
    g.strokeStyle = `rgba(${rgb}, .95)`;
    g.stroke();
    g.beginPath();
    L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.lineWidth = 2;
    g.strokeStyle = 'rgba(255, 252, 244, .9)';
    g.stroke();
    g.restore();
}
export const CLAWS = {
    'races-cat'(c) {
        const { S } = c, k = wideOf(S), one = once(), DRAW = 760, HIT = 1560, SMUG = 1960, OFF = 2320, END = 2660;
        carry(c, { trail: .15, hit: .3 });
        let Z = null;
        let m = 1;
        act(c, END, 620, ({ z, t, fx, fy, R }) => {
            if (!Z) {
                m = room(S, fx);
                Z = sign('cat', clamp(Math.min(158 * k, fy - R - 12), 84, 210), { rgb: CAT, k: .8 * k, f: -m });
            }
            const x = clamp(fx + m * (R * .4 + Z.W * .2), Z.W / 2 + 6, S.w - Z.W / 2 - 6), y0 = Math.max(Z.H / 2 + 6, fy - R - Z.H / 2 + 6 * k), look = hold(z, DRAW + 60, DRAW + 280, HIT + 60, SMUG), back = hump(z, HIT - 230, HIT + 20), jab = hump(z, HIT - 50, HIT + 260), smug = both(part(z, SMUG - 120, SMUG + 80)), a = 1 - part(z, OFF, OFF + 60);
            const tap = hump(z, DRAW + 330, DRAW + 470);
            const o = { x: x + m * 5 * back * k - m * 13 * jab * k, y: y0 + 1.6 * Math.sin(t / 240) + 5 * jab * k, nod: .26 * look - .16 * smug, turn: .05 * look + .04 * tap - .1 * back + .16 * jab, sy: 1 - .05 * back, eyes: Math.max(hold(z, DRAW, DRAW + 160, HIT + 200, SMUG), hump(z, SMUG, OFF) * .5) * .8, a };
            const cut = part(z, HIT, HIT + 130), gone = 1 - both(part(z, OFF, END)), L = 86 * k + R, low = Math.min(fy + R * .8, fy + 40 * k);
            for (let i = 0; i < 4; i++) {
                const n = i - 1.5, X0 = fx + m * (R * .3 - 12 * k), Y0 = fy - R * .55 + n * 13 * k, X1 = fx - m * L * (1.42 - .1 * Math.abs(n)), Y1 = Math.min(low, fy - R * .1 + n * 23 * k);
                furrow(S.lo, [X0, Y0], [mix(X0, X1, .55), mix(Y0, Y1, .5) - 24 * k], [X1, Y1], out(clamp(cut * 1.45 - i * .12), 1.6), 5.6 * k, CAT, gone);
            }
            if (a > 0)
                pen(S, Z, o, part(z, 0, DRAW), .8 * k);
            one('gone', z >= OFF, () => Z && shed(({ F: S, k }), Z, o, { n: 90, blow: 90 }));
            one('swat', z >= HIT + 30, () => { var _a, _b; S.hop(fx, fy, 1.7); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.1, -m); kick(S, c.dice, { h: 34, dx: -m * 34, turn: -m * .5, spin: -m, dur: .62 }); chips(S, fx, fy - R * .4, m > 0 ? Math.PI + .3 : -.3, 1, 26, 460, ['#4b4360', '#8d83a8', ''], 6); for (let i = 26; i--;)
                S.spark(fx - m * rnd(0, 1.3) * L, fy + rnd(-.8, .3) * R, -m * rnd(80, 420), rnd(-160, 160), 'gold', { life: rnd(.2, .5) }); });
            if (cut > 0 && cut < 1)
                for (let i = 3; i--;)
                    dust(S, fx - m * L * 1.4 * cut, fy - R * .4, -Math.PI / 2, 1.4, 1, 120, 18);
            return undefined;
        });
    },
    'races-talons'(c) {
        const { S } = c, k = wideOf(S), one = once(), DRAW = 760, RISE = 1020, HIT = 1200, B = [1420, 1720], OFF = 1980, END = 2560;
        carry(c, { trail: .15, hit: .3 });
        let Z = null;
        let m = 1;
        act(c, END, 620, ({ z, t, dt, fx, fy, R }) => {
            if (!Z) {
                m = room(S, fx);
                const tall = clamp(Math.min(226 * k, S.w * .6), 150, 310), bird = (h) => sign('eagle-emblem', h, { rgb: HAWK, k: .9 * k }), full = bird(tall), sky = (fy - R * .5) / (full.H * 1.02);
                Z = sky < 1 ? bird(Math.max(120, tall * sky)) : full;
            }
            const X = clamp(fx, Z.W / 2 + 4, S.w - Z.W / 2 - 4), grip = fy - R * .5 - Z.H * .44, hang = Math.max(grip - 26 * k, Z.H * .34), up = both(part(z, DRAW + 40, RISE)), fall = inn(part(z, RISE, HIT), 2), away = inn(part(z, OFF, END), 1.7), pull = B.reduce((a, T) => a + hump(z, T, T + 260), 0), u = z - HIT;
            const flap = z < DRAW ? 0 : z < HIT ? -.95 * up + .5 * fall : clamp(B.concat(OFF + 40, OFF + 280).reduce((a, T) => a + .8 * hump(z, T - 40, T + 170) - .8 * hump(z, T - 190, T - 20), -.3), -1, 1);
            const o = { x: X + m * S.w * .2 * away, y: mix(mix(hang + 1.8 * Math.sin(t / 230), hang - 34 * k, up), Math.max(grip, Z.H * .3), fall) - 12 * k * pull - (fy + Z.H) * away, flap, z: 1 + .07 * fall * (1 - away), turn: m * .22 * away, eyes: hold(z, DRAW - 60, DRAW + 120, HIT, HIT + 300) * .8, a: 1 - part(away, .8, 1) };
            const cut = part(z, HIT - 10, HIT + 110), gone = 1 - both(part(z, OFF + 60, END - 60));
            if (cut > 0)
                for (const s of [-1, 1])
                    for (let i = 0; i < 3; i++) {
                        const L = (70 - 8 * Math.abs(i - 1)) * k, x0 = fx + s * (R * .75 + L), y0 = Math.min(fy + R * .9, fy - 34 * k + i * 27 * k), x1 = fx + s * R * .7, y1 = fy + (i - 1) * 9 * k;
                        furrow(S.lo, [x0, y0], [mix(x0, x1, .5), mix(y0, y1, .5) - 15 * k], [x1, y1], out(cut, 1.5), 5.4 * k, HAWK, gone);
                    }
            pen(S, Z, o, part(z, 0, DRAW), .9 * k);
            for (const b of [90, 45])
                if (z > RISE && z < HIT)
                    Z.draw(S.hi, { ...o, y: o.y - b * k * fall, a: .16, fill: 0, link: 0, sky: 0 });
            one('grip', u >= 0, () => { var _a, _b; S.hop(fx, fy, 1.9); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.3); kick(S, c.dice, { h: 8, turn: m * .12, dur: .2 }); chips(S, fx, fy, -Math.PI / 2, 1.5, 26, 420, ['#4b4360', '#8d83a8', ''], 6); dust(S, fx, fy + R * .6, 0, Math.PI, 16, 300, 32); for (let i = 22; i--;) {
                const b = rnd(0, TAU), v = rnd(120, 420);
                S.spark(fx, fy, Math.cos(b) * v, Math.sin(b) * v, 'steel', { life: rnd(.2, .45) });
            } });
            B.forEach((T, i) => one('b' + i, z >= T, () => { kick(S, c.dice, { h: 30 + 22 * i, turn: (i ? -1 : 1) * m * .16, dur: i ? .5 : .28 }); for (const s of [-1, 1])
                for (let j = 9; j--;)
                    S.puff('snd', X + s * rnd(.15, .5) * ((Z === null || Z === void 0 ? void 0 : Z.W) || 0), o.y + rnd(0, .3) * ((Z === null || Z === void 0 ? void 0 : Z.H) || 0), s * rnd(60, 260), rnd(120, 380), 6 * k, rnd(20, 40) * k, rnd(.3, .55), { a: .36 }); }));
            one('drop', z >= OFF + 300, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7); dust(S, fx, fy + R * .7, 0, Math.PI, 9, 200, 24); });
            if (away > 0)
                for (let i = often(60 * (1 - away), dt); i--;)
                    S.spark(o.x + rnd(-.4, .4) * Z.W, o.y + Z.H * .3, rnd(-20, 20), rnd(20, 120), 'ice', { life: rnd(.3, .6), fall: 40 });
            return undefined;
        });
    },
};
