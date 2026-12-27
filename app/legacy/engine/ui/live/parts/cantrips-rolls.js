// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/cantrips-rolls.js
import { inn, mix, out, part, rnd } from '../kit.js';
import { carry, eta, mid } from '../../roll-fx/forms.js';
import { fan } from '../../roll-fx/matter.js';
import { spark } from '../sky.js';
import { sword, tongue } from './cantrips-draw.js';
const TAU = Math.PI * 2, GREEN = ([[.25, '#f4ffe4'], [.6, '#8df58a'], [1, '#2fa85c']]), LEAF = ['rgba(34, 158, 82, .9)', '#7be87f', '#f2ffd8'];
export const FORMS = {
    'cantrips-clang'(c) {
        const { S } = c;
        carry(c, { trail: .6, hit: .55 });
        const DROP = 140;
        let t0 = -1, X = 0, Y = 0, side = 1, n = 0;
        c.on.push((f) => { X = f.x; Y = f.y; side = X > S.w / 2 ? -1 : 1; t0 = S.now; });
        S.run((t) => {
            var _a, _b;
            if (t0 < 0)
                return t < 3000;
            const s = S.now - t0, L = 104, x = X + side * 34, y = Y + 16, q = inn(part(s, 0, DROP), 1.6), a = 1 - part(s, DROP + 480, DROP + 640), g = S.hi;
            if (a <= 0)
                return false;
            const ring = s > DROP ? Math.sin((s - DROP) / 9) * 7 * Math.exp(-(s - DROP) / 210) : 0;
            if (!n && s >= DROP) {
                n = 1;
                S.hop(x, y, 1.2);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6);
                for (let i = 16; i--;)
                    S.spark(x, y, rnd(-260, 260), rnd(-300, -20), 'steel');
            }
            g.save();
            g.globalAlpha = a;
            g.beginPath();
            g.rect(0, 0, S.w, y + 2);
            g.clip();
            g.translate(x, y + 12);
            g.rotate(-side * .14 + ring * .006);
            g.translate(0, -(1 - q) * (y + 30));
            for (const [d, o] of Math.abs(ring) > .8 ? [[-ring, .3], [ring, .3], [0, 1]] : [[0, 1]]) {
                g.save();
                g.globalAlpha = a * o;
                g.translate(d, 0);
                g.rotate(Math.PI / 2);
                g.translate(-L, 0);
                sword(g, L, 5.4);
                g.restore();
            }
            g.restore();
            g.lineCap = 'round';
            for (let i = 0; i < 4; i++) {
                const w = part(s, DROP + i * 62, DROP + 350 + i * 62);
                if (w <= 0 || w >= 1)
                    continue;
                const r = 20 + 170 * out(w, 1.7), o = (1 - w) ** 1.2 * (1 - i * .16);
                for (const z of [0, Math.PI])
                    for (const [lw, k] of [[6, .2], [2, .95]]) {
                        g.strokeStyle = `rgba(218, 232, 252, ${k * o})`;
                        g.lineWidth = lw;
                        g.beginPath();
                        for (let j = 0; j <= 22; j++) {
                            const b = z + (j / 22 - .5) * 1.5, R = r + Math.sin(j * 2.4 + s / 11 + i) * 5 * (1 - w);
                            g.lineTo(x + Math.cos(b) * R, y - L * .45 + Math.sin(b) * R * .9);
                        }
                        g.stroke();
                    }
            }
            return undefined;
        });
    },
    'cantrips-leap'(c) {
        const { S } = c;
        const burn = (x, y, vx, vy, r) => S.puff('fey', x, y, vx, vy, r * .55, r * rnd(1, 1.6), rnd(.2, .36), { add: true });
        S.run((t, dt) => {
            let fly = false;
            for (const d of c.dice)
                if (!d.hits && (d.die.state === 'fly' || d.die.state === 'wait')) {
                    fly = true;
                    if (d.at > 1) {
                        for (let i = Math.ceil(110 * dt); i--;)
                            burn(d.x + rnd(-.6, .6) * d.r, d.y + rnd(-.6, .6) * d.r, d.vx * .2, d.vy * .2 - 20, d.r);
                        if (Math.random() < 30 * dt)
                            S.dot('s', d.x, d.y, rnd(-80, 80), rnd(-80, 80), { ramp: GREEN, r: rnd(.6, 1.4), life: rnd(.2, .5), fall: 80 });
                    }
                }
            return fly;
        });
        c.on.push((f) => {
            const side = f.x > S.w / 2 ? -1 : 1, X = f.x + side * Math.min(120, S.w * .3), Y = f.y + 26, HOP = 230, END = 900;
            let hit = false;
            S.hop(f.x, f.y, .8);
            for (let i = 14; i--;) {
                const v = fan(f.dir, 2.4, 60, 260);
                burn(f.x, f.y, v.x, v.y, 15);
            }
            S.run((t, dt) => {
                if (t >= END)
                    return false;
                const q = part(t, 40, HOP), g = S.hi;
                if (q < 1) {
                    const x = mix(f.x, X, q), y = mix(f.y, Y, q) - Math.sin(q * Math.PI) * 70;
                    for (let i = Math.ceil(200 * dt); i--;)
                        burn(x + rnd(-5, 5), y + rnd(-5, 5), 0, 30, 15);
                    S.light(g, x, y, 70, .5, '130, 255, 150');
                    return undefined;
                }
                if (!hit) {
                    hit = true;
                    S.hop(X, Y, .7);
                    for (let i = 18; i--;)
                        S.dot('s', X, Y, side * rnd(-60, 240), rnd(-260, -30), { ramp: GREEN, r: rnd(.7, 1.6), life: rnd(.3, .6), fall: 420 });
                }
                const z = out(part(t, HOP, HOP + 120)) * (1 - inn(part(t, 620, END), 1.4));
                S.light(g, X, Y - 14, 95, .42 * z, '130, 255, 150');
                for (const [i, h] of [[-1, 40], [1, 46], [0, 68]]) {
                    const u = z * (1 + .14 * Math.sin(t / 43 + i * 2));
                    if (u > .03)
                        tongue(g, X + i * 17, Y + (i ? 2 : 6), 13 * u, h * u, Math.sin(t / 80 + i) * 8, LEAF);
                }
                if (Math.random() < 26 * dt * z)
                    S.dot('s', X + rnd(-24, 24), Y - 20, rnd(-20, 20), rnd(-150, -50), { ramp: GREEN, r: rnd(.5, 1.2), life: rnd(.3, .6), fall: -20 });
                return undefined;
            });
        });
    },
    'cantrips-pebble'(c) {
        const { S, from } = c, r = 13, p = Array.from({ length: 9 }, () => rnd(.86, 1.12)), z = Array.from({ length: 5 }, () => rnd(-.22, .22)), seam = z.map((m, j) => ([(j / 4 - .5) * 2.1 * r, m * r * 1.6]));
        const rim = p.map((m, j) => ([Math.cos(j / 9 * TAU) * r * m * 1.1, Math.sin(j / 9 * TAU) * r * m * .95]));
        const rock = (x, y, a, k, glow) => {
            const g = S.hi;
            g.save();
            g.translate(x, y);
            g.rotate(a);
            g.lineJoin = g.lineCap = 'round';
            if (k) {
                g.beginPath();
                g.moveTo(-r * 2, k * r * 2);
                for (const [X, Y] of [[-r * 2, 0], ...seam, [r * 2, 0]])
                    g.lineTo(X, Y);
                g.lineTo(r * 2, k * r * 2);
                g.closePath();
                g.clip();
            }
            g.beginPath();
            for (const [X, Y] of rim)
                g.lineTo(X, Y);
            g.closePath();
            g.fillStyle = '#8c8a90';
            g.fill();
            g.save();
            g.clip();
            g.fillStyle = '#c3c1c4';
            g.beginPath();
            g.ellipse(-r * .3, -r * .4, r * .95, r * .7, 0, 0, TAU);
            g.fill();
            g.restore();
            g.strokeStyle = '#24222b';
            g.lineWidth = 1.7;
            g.stroke();
            for (const [lw, col] of ([[5, `rgba(70, 220, 120, ${.75 * glow})`], [2, `rgba(240, 255, 232, ${glow})`]])) {
                g.strokeStyle = col;
                g.lineWidth = lw;
                g.beginPath();
                for (const [X, Y] of seam)
                    g.lineTo(X, Y);
                g.stroke();
            }
            g.restore();
        };
        carry(c, { hit: .8 });
        let x = from.x, y = from.y, a = 0;
        S.run((t, dt) => {
            if (c.first)
                return false;
            if (t > 3000)
                return false;
            const e = eta(c), q = e ? t / Math.max(1, t + e.ms) : 1, to = e || mid(c.dice);
            x = mix(from.x, to.x, q);
            y = mix(from.y, to.y, q) - Math.sin(Math.PI * Math.min(1, q)) * 38;
            a += dt * 13;
            S.light(S.hi, x, y, 40, .6, '132, 255, 160');
            rock(x, y, a, 0, 1);
            if (Math.random() < 60 * dt)
                S.dot('s', x, y, rnd(-30, 30), rnd(-30, 30), { ramp: GREEN, r: rnd(.6, 1.4), life: rnd(.2, .45), fall: 60 });
            return undefined;
        });
        c.on.push((f) => {
            S.hop(f.x, f.y, .8);
            for (let i = 22; i--;) {
                const v = fan(f.dir, 3, 60, 330);
                S.dot('s', f.x, f.y, v.x, v.y, { ramp: GREEN, r: rnd(.7, 1.7), life: rnd(.25, .6), fall: 300, drag: 2 });
            }
            const A = a % TAU;
            S.run((t) => {
                const q = part(t, 0, 620);
                if (q >= 1)
                    return false;
                const d = 54 * out(q, 2), h = Math.abs(Math.sin(Math.min(1, t / 420) * TAU)) * 24 * (1 - part(t, 0, 420)), al = 1 - part(t, 430, 620);
                S.light(S.hi, f.x, f.y, 62, .75 * (1 - part(t, 0, 260)), '132, 255, 160');
                S.hi.globalAlpha = al;
                for (const k of [-1, 1])
                    rock(f.x - Math.sin(A) * d * k, f.y + Math.cos(A) * d * k * .6 - h, A + k * out(q) * 2.1, k, 1 - part(t, 40, 380));
                S.hi.globalAlpha = 1;
                return undefined;
            });
        });
    },
    'cantrips-star'(c) {
        const { S, from } = c, N = 6, off = Array.from({ length: N }, (_, i) => (i && i < N - 1 ? (i % 2 ? 1 : -1) * rnd(9, 24) : 0)), col = '206, 222, 255';
        let end = -1, tx = 0, ty = 0;
        carry(c, { trail: .35, hit: .6 });
        c.on.push((f) => {
            end = S.now;
            tx = f.x;
            ty = f.y;
            S.hop(f.x, f.y, .9);
            for (let i = 26; i--;) {
                const b = rnd(0, TAU), v = rnd(60, 380);
                S.dot('s', f.x, f.y, Math.cos(b) * v, Math.sin(b) * v, { ramp: [[.4, '#ffffff'], [1, '#9db4ff']], r: rnd(.7, 1.6), life: rnd(.25, .6), fall: 0, len: .02 });
            }
        });
        S.run((t, dt) => {
            var _a;
            if (end < 0) {
                const e = eta(c) || mid(c.dice);
                if (t > 3000)
                    return false;
                tx = e.x;
                ty = e.y;
            }
            const g = S.hi, s = end < 0 ? 0 : S.now - end, e = end < 0 ? eta(c) : null, go = end < 0 ? Math.min(1, t / Math.max(1, t + ((_a = e === null || e === void 0 ? void 0 : e.ms) !== null && _a !== void 0 ? _a : 200))) : 1, back = inn(part(s, 180, 620), 1.3);
            if (back >= 1)
                return false;
            const D = Math.hypot(tx - from.x, ty - from.y) || 1, nx = -(ty - from.y) / D, ny = (tx - from.x) / D;
            const P = (q) => { const f = q * (N - 1), i = Math.min(N - 2, Math.floor(f)), o = mix(off[i], off[i + 1], f - i); return [mix(from.x, tx, q) + nx * o, mix(from.y, ty, q) + ny * o]; };
            g.lineCap = 'round';
            g.lineJoin = 'round';
            const line = () => { g.beginPath(); for (let i = 0; i <= 50; i++) {
                const q = mix(back, go, i / 50);
                g.lineTo(...P(q));
            } };
            for (const [w, cc] of ([[8, 'rgba(140, 176, 255, .24)'], [1.8, 'rgba(236, 243, 255, .95)']])) {
                g.strokeStyle = cc;
                g.lineWidth = w;
                line();
                g.stroke();
            }
            for (let i = 0; i < N; i++) {
                const q = i / (N - 1);
                if (q > go || q < back - .02)
                    continue;
                const [x, y] = P(q), r = (i === N - 1 && end > 0 ? 17 * (1 - part(s, 0, 420)) + 6 : 6.5) + 5 * (1 - part(t, q * 300, q * 300 + 240));
                S.light(g, x, y, r * 3, .6, col);
                g.fillStyle = '#f7f9ff';
                spark(g, x, y, r);
            }
            if (end < 0) {
                const [x, y] = P(go), [x1, y1] = P(Math.max(0, go - .05)), a = Math.atan2(y - y1, x - x1 || 1e-3);
                g.save();
                g.translate(x, y);
                g.rotate(a);
                const l = g.createLinearGradient(-90, 0, 0, 0);
                l.addColorStop(0, 'rgba(190, 212, 255, 0)');
                l.addColorStop(1, '#ffffff');
                g.strokeStyle = l;
                g.lineWidth = 4;
                g.beginPath();
                g.moveTo(-90, 0);
                g.lineTo(0, 0);
                g.stroke();
                g.fillStyle = '#ffffff';
                g.beginPath();
                g.moveTo(16, 0);
                g.lineTo(-9, -8);
                g.lineTo(-3, 0);
                g.lineTo(-9, 8);
                g.closePath();
                g.fill();
                g.restore();
                S.light(g, x, y, 46, .8, col);
                if (Math.random() < 70 * dt)
                    S.dot('s', x, y, rnd(-40, 40), rnd(-40, 40), { ramp: [[.4, '#ffffff'], [1, '#9db4ff']], r: rnd(.6, 1.4), life: rnd(.25, .5), fall: 20 });
            }
            return undefined;
        });
    },
};
export const BOOK = {
    'booming-blade-hit': ['cantrips-clang'], 'booming-blade-move': ['cantrips-clang'],
    'green-flame-blade-hit': ['cantrips-leap', { m: 'acid' }], 'green-flame-blade-leap': ['cantrips-leap', { m: 'acid' }],
    'magic-stone-throw': ['cantrips-pebble'],
    'starry-archer-shot': ['cantrips-star'],
    'produce-flame-throw': ['bolt', { pow: .8 }],
};
