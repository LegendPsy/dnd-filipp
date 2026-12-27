// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells1b-rolls.js
import { both, inn, mix, out, part, rnd } from '../kit.js';
import { carry, mid } from '../../roll-fx/forms.js';
import { crack, peal } from '../../roll-fx/draw.js';
import { hash } from './druid-draw.js';
import { fury, gale } from './spells1b-draw.js';
const TAU = Math.PI * 2;
export const FORMS = {
    'spells1b-thorns'(c) {
        const { S } = c;
        let done = false;
        carry(c, { trail: .5, hit: .5 });
        c.on.push((f) => {
            if (done)
                return;
            done = true;
            const { x, y } = f, r = f.d.r, END = 1050, N = 24;
            S.hop(x, y, 1.2);
            const all = Array.from({ length: N }, (_, i) => ({ a: i / N * TAU + rnd(-.1, .1), d: r * rnd(1.5, 3.3), L: r * rnd(.5, .82), T: rnd(0, 50), s: rnd(0, 6) }));
            for (let i = 14; i--;) {
                const a = rnd(0, TAU), v = rnd(80, 280);
                S.shard(x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(1.6, 3.4), ['#8fb84e', '#4d6f26', ''], { vz: 160, life: rnd(.3, .6) });
            }
            S.run((t) => {
                if (t >= END)
                    return false;
                const g = S.hi;
                g.lineJoin = 'round';
                for (const q of all) {
                    const u = out(part(t, q.T, q.T + 130), 2.2), dry = part(t, 560 + q.T * 3, END), hit = t - q.T - 130;
                    if (u <= 0)
                        continue;
                    const w = hit > 0 ? Math.sin(hit / 11 + q.s) * Math.exp(-hit / 150) * .16 : 0, X = x + Math.cos(q.a) * mix(r * .5, q.d, u), Y = y + Math.sin(q.a) * mix(r * .5, q.d, u) * .86;
                    g.save();
                    g.globalAlpha = 1 - inn(dry, 2);
                    g.translate(X, Y);
                    g.rotate(q.a + w);
                    const B = q.L * .17 * (1 - .5 * dry);
                    if (u < 1) {
                        g.beginPath();
                        g.moveTo(-q.L * 1.7, 0);
                        g.lineTo(-q.L * .4, 0);
                        g.strokeStyle = 'rgba(226, 246, 190, .7)';
                        g.lineWidth = 2;
                        g.stroke();
                    }
                    g.beginPath();
                    g.moveTo(q.L * .5, 0);
                    g.quadraticCurveTo(-q.L * .2, -B * .4, -q.L * .5, -B);
                    g.quadraticCurveTo(-q.L * .62, 0, -q.L * .5, B);
                    g.quadraticCurveTo(-q.L * .2, B * .6, q.L * .5, 0);
                    g.closePath();
                    const l = g.createLinearGradient(-q.L * .5, 0, q.L * .5, 0);
                    l.addColorStop(0, dry > .3 ? '#8a7350' : '#5f8d34');
                    l.addColorStop(1, dry > .3 ? '#d8c69c' : '#e2f2a8');
                    g.fillStyle = l;
                    g.strokeStyle = '#18240f';
                    g.lineWidth = 2.4;
                    g.stroke();
                    g.fill();
                    if (hit > 0) {
                        g.strokeStyle = 'rgba(20, 26, 12, .8)';
                        g.lineWidth = 1.6;
                        g.beginPath();
                        g.moveTo(q.L * .5, 0);
                        g.lineTo(q.L * .8, -3);
                        g.moveTo(q.L * .5, 0);
                        g.lineTo(q.L * .74, 4);
                        g.stroke();
                    }
                    g.restore();
                }
                return undefined;
            });
        });
    },
    'spells1b-zephyr'(c) {
        const { S } = c;
        let done = false;
        carry(c, { trail: .4, hit: .3 });
        c.on.push((f) => {
            var _a, _b;
            if (done)
                return;
            done = true;
            const d = f.d, r = d.r, dir = Math.atan2(((_a = f.dir) === null || _a === void 0 ? void 0 : _a.y) || -1, ((_b = f.dir) === null || _b === void 0 ? void 0 : _b.x) || 1), T = [0, 130, 260], A = [dir + .5, dir + 2.7, dir - 1.1], hit = [false, false, false], R = Math.max(r * 4.4, 150);
            S.run((t) => {
                if (t >= 700)
                    return false;
                const g = S.hi, { x, y } = d;
                T.forEach((z, i) => {
                    var _a, _b;
                    const u = part(t, z, z + 300);
                    if (u <= 0 || u >= 1)
                        return;
                    const e = mix(-1, 1, u), a = A[i], X = x + Math.cos(a) * R * e, Y = y + Math.sin(a) * R * e;
                    g.save();
                    g.translate(X, Y);
                    g.rotate(a);
                    gale(g, r * 1.7, Math.sin(u * Math.PI) ** .6);
                    g.lineCap = 'round';
                    for (const s of [-1, 0, 1]) {
                        g.beginPath();
                        g.moveTo(-r * 3.2 * Math.sin(u * Math.PI), s * r * .7);
                        g.lineTo(-r * .4, s * r * .8);
                        g.strokeStyle = 'rgba(220, 255, 246, .5)';
                        g.lineWidth = 2;
                        g.stroke();
                    }
                    g.restore();
                    if (!hit[i] && u >= .5) {
                        hit[i] = true;
                        S.hop(x, y, .7 + i * .25);
                        (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 6 + i * 4, dur: .22, turn: (i % 2 ? -1 : 1) * .5, dx: Math.cos(a) * 5 });
                        for (let j = 12; j--;) {
                            const b = a + rnd(-.7, .7), v = rnd(120, 380);
                            S.spark(x, y, Math.cos(b) * v, Math.sin(b) * v, 'force', { ramp: [[.5, '#ffffff'], [.8, '#c6f2e6'], [1, '#6fbdb2']], life: rnd(.2, .45) });
                        }
                    }
                });
                return undefined;
            });
        });
    },
    'spells1b-sear'(c) {
        const { S } = c;
        let done = false;
        carry(c, { trail: .8, hit: .5 });
        c.on.push((f) => {
            if (done)
                return;
            done = true;
            const { x, y } = f, r = f.d.r, L = r * 5.4, a = -.42, END = 1300, CUT = 120;
            S.hop(x, y, 1.1);
            const X = (q) => x + Math.cos(a) * (q - .5) * L, Y = (q) => y + r * .35 + Math.sin(a) * (q - .5) * L + Math.sin(q * Math.PI) * r * .3, fl = Array.from({ length: 13 }, (_, i) => ({ q: (i + .5) / 13, h: r * (.9 + 1.1 * Math.sin((i + .5) / 13 * Math.PI)) * rnd(.75, 1.15), s: rnd(0, 6), off: rnd(500, 940) }));
            S.run((t, dt) => {
                if (t >= END)
                    return false;
                const g = S.hi, q = both(part(t, 0, CUT)), dead = part(t, 760, END);
                g.lineCap = g.lineJoin = 'round';
                S.light(S.lo, x, y, r * 3.6, .55 * (1 - dead) * q, '255, 130, 50');
                for (const [w, col, al] of ([[11, '#2a0d06', 1], [7, '#ff6a1c', 1 - dead * .7], [3, '#fff0c0', 1 - dead]])) {
                    g.globalAlpha = al * (1 - inn(dead, 4));
                    g.beginPath();
                    for (let i = 0; i <= 24 * q; i++)
                        g.lineTo(X(i / 24), Y(i / 24));
                    g.strokeStyle = col;
                    g.lineWidth = w * Math.min(1.3, r / 24);
                    g.stroke();
                }
                g.globalAlpha = 1;
                for (const z of fl) {
                    const T = CUT * z.q + 20, h = z.h * out(part(t, T, T + 150)) * (1 - inn(part(t, z.off, z.off + 330), 1.4)) * (.82 + .22 * Math.sin(t / 47 + z.s));
                    if (h < 1)
                        continue;
                    const b = h * .24, sw = Math.sin(t / 83 + z.s) * h * .18, bx = X(z.q), by = Y(z.q);
                    for (const [m, col] of ([[1, '#e8491a'], [.72, '#ff9a2e'], [.42, '#fff0b2']])) {
                        g.beginPath();
                        g.moveTo(bx - b * m, by);
                        g.bezierCurveTo(bx - b * m * 1.3, by - h * m * .45, bx + sw * .3, by - h * m * .6, bx + sw * m, by - h * m);
                        g.bezierCurveTo(bx + b * m * .8 + sw * .3, by - h * m * .6, bx + b * m * 1.4, by - h * m * .3, bx + b * m, by);
                        g.closePath();
                        g.fillStyle = col;
                        g.fill();
                    }
                    if (Math.random() < 2.2 * dt)
                        S.spark(bx, by - h, rnd(-30, 30), rnd(-150, -60), 'fire', { life: rnd(.3, .6), fall: -40 });
                }
                if (q < 1)
                    for (let i = 0; i < 4; i++)
                        S.spark(X(q), Y(q), rnd(-160, 160), rnd(-240, -20), 'fire', { life: rnd(.2, .45), fall: 420 });
                return undefined;
            });
        });
    },
    'spells1b-wrath'(c) {
        const { S, from } = c;
        let hit = -1, X = from.x, Y = from.y;
        carry(c, { trail: .5, hit: .3 });
        c.on.push((f) => { if (hit >= 0)
            return; hit = S.now; X = f.x; Y = f.y; S.hop(X, Y, 1.35); peal(S, X, Y, { R: 150, k: 1.2, rgb: '255, 120, 130', n: 3 }); for (let i = 22; i--;) {
            const a = rnd(0, TAU), v = rnd(100, 360);
            S.spark(X, Y, Math.cos(a) * v, Math.sin(a) * v, 'psy', { ramp: [[.3, '#ffe3da'], [.65, '#ff5a5a'], [1, '#8e1027']], life: rnd(.25, .55) });
        } });
        S.run((t) => {
            const s = hit < 0 ? 0 : S.now - hit, g = S.hi, m = mid(c.dice), R = m.r * 1.5;
            if (s > 460 || (hit < 0 && t > 3200))
                return false;
            const q = part(s, 0, 420), z = hit < 0 ? out(part(t, 0, 260)) * .72 : mix(.8, 2.5, out(q, 1.5)), al = hit < 0 ? .85 * part(t, 40, 200) : 1 - inn(q, 1.5), L = Math.hypot(m.x - from.x, m.y - from.y) || 1, lag = hit < 0 ? R * 1.5 : 0, x = hit < 0 ? m.x - (m.x - from.x) / L * lag : X, y = hit < 0 ? m.y - (m.y - from.y) / L * lag : Y;
            if (al <= 0)
                return undefined;
            g.save();
            g.globalAlpha = al;
            g.translate(x, y + R * 1.05 * z);
            g.scale(z, z);
            fury(g, R, hit < 0 ? .25 + .1 * Math.sin(t / 40) : .4 + .6 * out(part(s, 0, 90)), 1);
            g.restore();
            return undefined;
        });
    },
    'spells1b-thunder'(c) {
        const { S } = c;
        let done = false;
        carry(c, { trail: .5, hit: .2 });
        c.on.push((f) => {
            if (done)
                return;
            done = true;
            const d = f.d, r = d.r, x = f.x, y = f.y, SLAM = 210, END = 900, H = r * 2.4;
            let boom = false;
            S.run((t) => {
                var _a, _b, _c, _d;
                if (t >= END)
                    return false;
                const g = S.hi, hush = part(t, 0, 120);
                if (hush < 1)
                    for (let i = 0; i < 3; i++) {
                        g.globalAlpha = Math.min(1, hush * 4);
                        g.beginPath();
                        g.arc(x, y, r * (1 + i) * 1.3 * (1 - inn(hush, 1.6)) + r, i * 2.1, i * 2.1 + 1.7);
                        g.strokeStyle = '#26315a';
                        g.lineWidth = 6;
                        g.stroke();
                        g.strokeStyle = '#cfe0ff';
                        g.lineWidth = 2.6;
                        g.stroke();
                        g.globalAlpha = 1;
                    }
                const q = inn(part(t, 90, SLAM), 2.4), al = part(t, 90, 130) * (1 - part(t, SLAM + 60, SLAM + 260));
                if (al > 0) {
                    const X = x, Y = mix(-H, y - r * .15, q), W = H * .95, sq = t > SLAM ? 1 - .22 * Math.sin(part(t, SLAM, SLAM + 160) * Math.PI) : 1;
                    g.save();
                    g.globalAlpha = al;
                    g.translate(X, Y);
                    g.scale(2 - sq, sq);
                    g.lineJoin = 'round';
                    g.beginPath();
                    g.moveTo(-W * .5, 0);
                    g.lineTo(-W * .62, -H * .16);
                    g.lineTo(-W * .62, -H * .52);
                    g.lineTo(-W * .5, -H * .68);
                    g.lineTo(W * .5, -H * .68);
                    g.lineTo(W * .62, -H * .52);
                    g.lineTo(W * .62, -H * .16);
                    g.lineTo(W * .5, 0);
                    g.closePath();
                    const l = g.createLinearGradient(0, -H * .7, 0, 0);
                    l.addColorStop(0, 'rgba(214, 230, 255, .3)');
                    l.addColorStop(1, 'rgba(150, 188, 255, .82)');
                    g.fillStyle = l;
                    g.fill();
                    g.strokeStyle = '#1c2752';
                    g.lineWidth = 4.4;
                    g.stroke();
                    g.strokeStyle = '#f2f7ff';
                    g.lineWidth = 2;
                    g.stroke();
                    g.beginPath();
                    g.moveTo(-W * .62, -H * .16);
                    g.lineTo(W * .62, -H * .16);
                    g.moveTo(-W * .62, -H * .52);
                    g.lineTo(W * .62, -H * .52);
                    g.moveTo(-W * .12, -H * .68);
                    g.lineTo(-W * .12, -H * 1.7);
                    g.moveTo(W * .12, -H * .68);
                    g.lineTo(W * .12, -H * 1.7);
                    g.strokeStyle = 'rgba(242, 247, 255, .8)';
                    g.lineWidth = 1.8;
                    g.stroke();
                    if (q < 1)
                        for (let i = 0; i < 7; i++) {
                            const X1 = (hash(i) - .5) * W * 1.3;
                            g.beginPath();
                            g.moveTo(X1, -H * .8);
                            g.lineTo(X1, -H * (1.2 + hash(i + 5)));
                            g.strokeStyle = 'rgba(220, 234, 255, .55)';
                            g.lineWidth = 2;
                            g.stroke();
                        }
                    g.restore();
                }
                if (!boom && t >= SLAM) {
                    boom = true;
                    S.hop(x, y, 1.9);
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.5);
                    (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 30, dur: .62, turn: .9, dx: rnd(-6, 6) });
                    peal(S, x, y, { R: 260, k: 1.6, n: 4, ms: 520, rgb: '190, 214, 255' });
                    crack(S, x, y, { n: 9, len: r * 3.4, ms: 760, rgb: '222, 232, 255', w: 2 });
                    for (let i = 34; i--;) {
                        const a = i / 34 * TAU, v = rnd(190, 330);
                        S.puff('dust', x + Math.cos(a) * r, y + Math.sin(a) * r, Math.cos(a) * v, Math.sin(a) * v * .8, 7, rnd(18, 30), rnd(.35, .6), { a: .75, drag: 3 });
                    }
                    for (let i = 16; i--;) {
                        const a = rnd(0, TAU), v = rnd(120, 380);
                        S.shard(x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(2, 5), ['#cdbfa9', '#7d7061', ''], { vz: rnd(160, 340), life: rnd(.4, .7) });
                    }
                }
                return undefined;
            });
        });
    },
};
export const BOOK = { 'hail-of-thorns': ['spells1b-thorns'], 'zephyr-strike': ['spells1b-zephyr'], 'hail-of-thorns-hit': ['spells1b-thorns'], 'zephyr-strike-hit': ['spells1b-zephyr'], 'searing-smite-hit': ['spells1b-sear'], 'wrathful-smite-hit': ['spells1b-wrath'], 'thunderous-smite-hit': ['spells1b-thunder'] };
