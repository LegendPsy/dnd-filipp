// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/circle1-rolls.js
import { inn, mix, out, part, rnd } from '../kit.js';
import { carry, mid } from '../../roll-fx/forms.js';
import { patch } from '../../roll-fx/matter.js';
const TAU = Math.PI * 2;
const HUE = ({ fire: '255, 150, 60', cold: '170, 214, 255', elec: '140, 190, 255', acid: '190, 236, 80', snd: '222, 234, 252' });
const GOO = ['#e6fb86', '#86b52a', ''];
export const FORMS = {
    'circle1-guide'(c) {
        const { S } = c;
        carry(c);
        c.on.push((f) => {
            const N = 11, ray = Array.from({ length: N }, (_, i) => ({ a: i / N * TAU + rnd(-.12, .12), l: rnd(.7, 1.3), p: rnd(0, 6) })), END = 1250;
            S.run((t, dt) => {
                if (t >= END)
                    return false;
                const { x, y, r } = f.d, g = S.hi, z = out(part(t, 60, 260), 2) * (1 - inn(part(t, 900, END), 1.5));
                if (z <= 0)
                    return undefined;
                S.light(S.lo, x, y, r * 3.4, .6 * z, '255, 226, 150');
                g.lineCap = 'round';
                for (const q of ray) {
                    const a = q.a + t / 1500, R = r * 1.16, L = r * .62 * q.l * z * (.78 + .22 * Math.sin(t / 95 + q.p));
                    for (const [w, col] of ([[5, 'rgba(255, 206, 110, .32)'], [1.9, 'rgba(255, 249, 226, .95)']])) {
                        g.strokeStyle = col;
                        g.lineWidth = w * z;
                        g.beginPath();
                        g.moveTo(x + Math.cos(a) * R, y + Math.sin(a) * R);
                        g.lineTo(x + Math.cos(a) * (R + L), y + Math.sin(a) * (R + L));
                        g.stroke();
                    }
                }
                if (Math.random() < 26 * dt * z) {
                    const a = rnd(0, TAU);
                    S.spark(x + Math.cos(a) * r, y + Math.sin(a) * r, Math.cos(a) * 24, Math.sin(a) * 24 - 34, 'rad', { life: rnd(.35, .7), fall: -20 });
                }
                return undefined;
            });
        });
    },
    'circle1-soak'(c) {
        const { S, from, m } = c, rgb = HUE[m] || HUE.fire;
        let end = -1, X = 0, Y = 0;
        carry(c, { trail: .5 });
        c.on.push((f) => { end = S.now; X = f.x; Y = f.y; S.hop(X, Y, .9); });
        S.run((t, dt) => {
            if (end < 0) {
                if (t > 3000)
                    return false;
                const p = mid(c.dice);
                X = p.x;
                Y = p.y;
            }
            const s = end < 0 ? 0 : S.now - end, q0 = inn(part(s, 0, 240), 1.3), open = out(part(s, 0, 520), 1.6), a1 = 1 - part(s, 300, 560);
            if (a1 <= 0)
                return false;
            const g = S.hi, D = Math.hypot(X - from.x, Y - from.y) || 1, nx = -(Y - from.y) / D, ny = (X - from.x) / D;
            g.lineCap = g.lineJoin = 'round';
            for (let j = 0; j < 3; j++) {
                const P = (u) => { const w = Math.sin(u * 9 + j * TAU / 3 - t / 55) * 17 * Math.sin(Math.min(1, u * 1.15) * Math.PI) ** .6; return [mix(from.x, X, u) + nx * w, mix(from.y, Y, u) + ny * w]; };
                for (const [w, col] of ([[9, `rgba(${rgb}, .28)`], [3.6, `rgba(${rgb}, .95)`], [1.3, 'rgba(255, 255, 255, .95)']])) {
                    g.strokeStyle = col;
                    g.lineWidth = w;
                    if (q0 < 1) {
                        g.beginPath();
                        for (let i = 0; i <= 26; i++)
                            g.lineTo(...P(mix(q0, 1, i / 26)));
                        g.stroke();
                    }
                    if (s > 0) {
                        g.globalAlpha = a1;
                        g.beginPath();
                        for (let i = 0; i <= 16; i++) {
                            const u = i / 16, b = j * TAU / 3 + u * 2.6 + s / 260, R = 14 + 78 * open * u;
                            g.lineTo(X + Math.cos(b) * R, Y + Math.sin(b) * R * .9);
                        }
                        g.stroke();
                        g.globalAlpha = 1;
                    }
                }
                if (q0 < 1 && Math.random() < 50 * dt) {
                    const [x, y] = P(rnd(q0, 1));
                    S.puff(m, x, y, rnd(-20, 20), rnd(-20, 20), 6, 13, .25, { add: m !== 'cold' });
                }
            }
            return undefined;
        });
    },
    'circle1-brew'(c) {
        const { S, from } = c;
        let end = -1, X = 0, Y = 0;
        carry(c, { trail: .5, hit: .8 });
        c.on.push((f) => {
            end = S.now;
            X = f.x;
            Y = f.y;
            S.hop(X, Y, 1);
            patch(S, 'acid', X, Y, 58, 1);
            for (let i = 34; i--;) {
                const a = rnd(0, TAU), v = rnd(70, 300);
                S.shard(X + Math.cos(a) * 20, Y + Math.sin(a) * 16, Math.cos(a) * v, Math.sin(a) * v * .8, rnd(1.4, 4.4), GOO, { vz: rnd(120, 380), life: rnd(.35, .7) });
            }
        });
        const lump = Array.from({ length: 22 }, () => rnd(.7, 1.3)), rim = Array.from({ length: 26 }, () => rnd(.82, 1.2));
        S.run((t, dt) => {
            if (end < 0) {
                if (t > 3000)
                    return false;
                const p = mid(c.dice);
                X = p.x;
                Y = p.y;
            }
            const s = end < 0 ? 0 : S.now - end, g = S.hi, q0 = inn(part(s, 0, 260), 1.2), D = Math.hypot(X - from.x, Y - from.y) || 1, nx = -(Y - from.y) / D, ny = (X - from.x) / D;
            if (s > 1150)
                return false;
            g.lineJoin = 'round';
            if (q0 < 1) {
                const N = 18, P = Array.from({ length: N + 1 }, (_, i) => { const u = mix(q0, 1, i / N), b = (4 + 8 * u) * lump[(i + ((t / 40) | 0)) % 22], w = Math.sin(u * 6 - t / 90) * 7; return [mix(from.x, X, u) + nx * w, mix(from.y, Y, u) + ny * w - Math.sin(u * Math.PI) * 24, b]; });
                const body = (z) => { g.beginPath(); for (const [x, y, b] of P)
                    g.lineTo(x + nx * b * z, y + ny * b * z); for (const [x, y, b] of P.slice().reverse())
                    g.lineTo(x - nx * b * z, y - ny * b * z); g.closePath(); };
                body(1);
                g.strokeStyle = '#2c3d10';
                g.lineWidth = 3;
                g.stroke();
                g.fillStyle = '#7fae24';
                g.fill();
                body(.6);
                g.fillStyle = '#b9e23c';
                g.fill();
                body(.2);
                g.fillStyle = '#f2ffb4';
                g.fill();
            }
            if (s > 0) {
                const L = S.lo, z = out(part(s, 0, 260), 2), a = 1 - inn(part(s, 620, 1150), 1.4), R = 62 * z;
                L.save();
                L.globalAlpha = a;
                L.beginPath();
                rim.forEach((m, i) => { const b = i / 26 * TAU; L.lineTo(X + Math.cos(b) * R * m, Y + Math.sin(b) * R * m * .8); });
                L.closePath();
                L.fillStyle = 'rgba(150, 200, 48, .5)';
                L.fill();
                L.strokeStyle = '#dcf57c';
                L.lineWidth = 2.6;
                L.stroke();
                L.restore();
                if (Math.random() < 40 * dt * a) {
                    const b = rnd(0, TAU), k = rnd(.3, 1);
                    S.puff('acid', X + Math.cos(b) * R * k, Y + Math.sin(b) * R * k * .8, rnd(-8, 8), rnd(-70, -30), 4, rnd(9, 16), rnd(.3, .6), { a: .7 });
                }
            }
            return undefined;
        });
    },
};
export const BOOK = {
    'guiding-bolt': ['circle1-guide', { pow: 1.35 }],
    'absorb-elements': ['circle1-soak'], 'absorb-elements-hit': ['circle1-soak'],
    'witch-bolt-more': ['tether'],
    'tashas-caustic-brew': ['circle1-brew'], 'tashas-caustic-brew-burn': ['circle1-brew'],
};
