// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells2a-rolls.js
import { inn, mix, out, part, rnd } from '../kit.js';
import { carry, mid } from '../../roll-fx/forms.js';
import { devil } from './spells2a-draw.js';
const TAU = Math.PI * 2;
export const FORMS = {
    'spells2a-fangs'(c) {
        const { S } = c, SHUT = 190, END = 980;
        let bit = false;
        carry(c, { trail: .5, hit: .4 });
        c.on.push((f) => {
            if (bit)
                return;
            bit = true;
            let shut = false;
            const r = f.d.r, s = Math.max(46, r * 2.3);
            S.run((t, dt) => {
                if (t >= END)
                    return false;
                const g = S.hi, { x, y } = f.d, come = out(part(t, 0, 120), 1.6), jaw = 1 - inn(part(t, 110, SHUT), 2) * .92, a = come * (1 - inn(part(t, 420, 720), 1.4));
                if (!shut && t >= SHUT) {
                    shut = true;
                    S.hop(x, y, 1.25);
                    for (let i = 18; i--;) {
                        const b = rnd(0, TAU);
                        S.spark(x + Math.cos(b) * r * .5, y + Math.sin(b) * r * .5, Math.cos(b) * rnd(60, 260), Math.sin(b) * rnd(60, 260), 'psy', { life: rnd(.25, .5) });
                    }
                }
                if (a > .01) {
                    S.light(S.lo, x, y, s * 1.7, .45 * a, '170, 110, 255');
                    g.save();
                    g.globalAlpha = .92 * a;
                    g.translate(x, y + (1 - come) * -30);
                    g.lineJoin = g.lineCap = 'round';
                    for (const e of [-1, 1]) {
                        g.save();
                        g.scale(e < 0 ? .84 : 1, e);
                        g.translate(0, -s * (.2 + .62 * jaw));
                        g.beginPath();
                        g.moveTo(-s * .82, s * .1);
                        g.bezierCurveTo(-s * .9, -s * .62, -s * .34, -s * (e < 0 ? .5 : .94), 0, -s * (e < 0 ? .5 : .94));
                        g.bezierCurveTo(s * .34, -s * (e < 0 ? .5 : .94), s * .9, -s * .62, s * .82, s * .1);
                        g.quadraticCurveTo(0, -s * .22, -s * .82, s * .1);
                        g.closePath();
                        const l = g.createLinearGradient(0, -s, 0, s * .1);
                        l.addColorStop(0, '#b78cff');
                        l.addColorStop(1, '#3f8fb0');
                        g.fillStyle = l;
                        g.fill();
                        g.strokeStyle = '#1b1030';
                        g.lineWidth = 2.4;
                        g.stroke();
                        if (e > 0)
                            for (const d of [-1, 1]) {
                                g.beginPath();
                                g.ellipse(d * s * .4, -s * .46, s * .15, s * .1, d * .5, 0, TAU);
                                g.fillStyle = '#ffe27a';
                                g.fill();
                                g.lineWidth = 1.6;
                                g.stroke();
                                g.beginPath();
                                g.ellipse(d * s * .39, -s * .46, s * .03, s * .09, 0, 0, TAU);
                                g.fillStyle = '#1b1030';
                                g.fill();
                            }
                        for (const [d, L] of e > 0 ? [[-.42, .74], [.42, .74]] : [[-.5, .3], [.5, .3]]) {
                            g.beginPath();
                            g.moveTo((d - .07) * s, -s * .09);
                            g.quadraticCurveTo(d * s * 1.08, s * L * .5, d * s * .9, s * L);
                            g.quadraticCurveTo(d * s * 1.02 + s * .05, s * L * .4, (d + .07) * s, -s * .09);
                            g.closePath();
                            g.fillStyle = '#fbf6ff';
                            g.fill();
                            g.strokeStyle = '#1b1030';
                            g.lineWidth = 1.6;
                            g.stroke();
                        }
                        g.restore();
                    }
                    g.restore();
                }
                const w = part(t, SHUT, SHUT + 60) * (1 - inn(part(t, 640, END), 1.5));
                if (w > 0)
                    for (const d of [-1, 1]) {
                        const X = f.d.x + d * r * .42, Y = f.d.y - r * .2;
                        S.light(g, X, Y, r * .55, .8 * w, '210, 150, 255');
                        g.fillStyle = `rgba(255, 240, 255, ${w})`;
                        g.beginPath();
                        g.ellipse(X, Y, 2.6, 4.6, 0, 0, TAU);
                        g.fill();
                        if (Math.random() < 16 * dt)
                            S.spark(X, Y, rnd(-10, 10), rnd(10, 60), 'psy', { life: rnd(.3, .5) });
                    }
                return undefined;
            });
        });
    },
    'spells2a-devil'(c) {
        const { S, from } = c;
        let hit = -1, X = 0, Y = 0;
        carry(c, { trail: .3, hit: .8 });
        const rock = Array.from({ length: 11 }, (_, i) => ({ a: i * 2.4, z: rnd(.12, .85), r: rnd(3, 7), s: rnd(5, 9), n: Array.from({ length: 6 }, () => rnd(.7, 1.2)) }));
        c.on.push((f) => { if (hit >= 0)
            return; hit = S.now; X = f.x; Y = f.y; S.hop(X, Y, 1.1); for (let i = 16; i--;) {
            const a = rnd(0, TAU), v = rnd(80, 320);
            S.shard(X, Y, Math.cos(a) * v, Math.sin(a) * v * .8, rnd(1.6, 4.4), ['#d9bd8c', '#8a6b44', '#3a2a1a'], { vz: rnd(120, 340), life: rnd(.35, .7) });
        } });
        S.run((t, dt) => {
            if (hit < 0) {
                if (t > 3000)
                    return false;
                const p = mid(c.dice);
                X = p.x;
                Y = p.y;
            }
            const s = hit < 0 ? 0 : S.now - hit, g = S.hi, H = 128, grow = out(part(t, 0, 260), 1.5) * (1 - inn(part(s, 320, 900), 1.4)), base = Y + 26;
            if (s > 960)
                return false;
            const x = mix(from.x, X, out(part(t, 0, 380), 1.4));
            g.save();
            g.translate(x, base);
            devil(g, H, t, Math.sin(t / 210) * .16, grow);
            const fly = part(s, 0, 420);
            for (const q of rock) {
                const a = q.a + t / 90, R = H * (.05 + .34 * q.z ** 1.5) * (1 + 2.6 * fly) + 5, al = (1 - fly) * Math.min(1, grow * 1.5);
                if (al <= 0 || q.z > grow)
                    continue;
                g.save();
                g.globalAlpha = al * (Math.sin(a) < 0 ? .55 : 1);
                g.translate(Math.cos(a) * R, -H * q.z + Math.sin(a) * R * .32);
                g.rotate(t / 1000 * q.s);
                g.beginPath();
                q.n.forEach((m, i) => g.lineTo(Math.cos(i / 6 * TAU) * q.r * m, Math.sin(i / 6 * TAU) * q.r * m));
                g.closePath();
                g.fillStyle = '#8f7350';
                g.fill();
                g.strokeStyle = '#2e2115';
                g.lineWidth = 1.4;
                g.stroke();
                g.restore();
            }
            g.restore();
            if (Math.random() < 34 * dt * grow)
                S.puff('dust', x + rnd(-24, 24), base - rnd(0, 12), rnd(-70, 70), rnd(-20, 4), 5, 15, rnd(.3, .55), { a: .5 });
            return undefined;
        });
    },
    'spells2a-shove'(c) {
        const { S, from } = c;
        let felt = false;
        carry(c, { trail: .5, hit: .2 });
        c.on.push((f) => {
            if (felt)
                return;
            felt = true;
            const { x, y } = f, r = f.d.r, L = Math.hypot(x - from.x, y - from.y) || 1, ux = (x - from.x) / L, uy = (y - from.y) / L, wx = x + ux * r * 1.15, wy = y + uy * r * 1.15, a = Math.atan2(uy, ux), END = 760;
            S.hop(x, y, 1.2);
            for (let i = 16; i--;) {
                const b = a + Math.PI + rnd(-1.1, 1.1), v = rnd(80, 300);
                S.spark(wx, wy, Math.cos(b) * v, Math.sin(b) * v, 'force', { life: rnd(.25, .5) });
            }
            S.run((t) => {
                if (t >= END)
                    return false;
                const g = S.hi, z = 1 - inn(part(t, 360, END), 1.4), bend = Math.cos(t / 48) * Math.exp(-t / 170) * 22, crack = out(part(t, 0, 200), 1.6), H = r * 3;
                S.light(S.lo, wx, wy, r * 3.4, .5 * z, '150, 150, 255');
                g.save();
                g.translate(wx, wy);
                g.rotate(a);
                g.lineCap = g.lineJoin = 'round';
                g.globalAlpha = z;
                const X = (v) => bend * Math.exp(-((v / (r * 1.3)) ** 2));
                for (const [w, col] of ([[12, 'rgba(120, 110, 255, .3)'], [4.6, '#a9a0ff'], [1.6, '#ffffff']])) {
                    g.strokeStyle = col;
                    g.lineWidth = w;
                    g.beginPath();
                    for (let i = -14; i <= 14; i++) {
                        const v = i / 14 * H;
                        g.lineTo(X(v) + (v / H) ** 2 * -14, v);
                    }
                    g.stroke();
                }
                g.strokeStyle = 'rgba(214, 208, 255, .85)';
                g.lineWidth = 1.5;
                for (const [i, j] of [[0, 0], [1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [2, 0]]) {
                    const R = r * .52, hx = R * .9 + i * R * 1.5 + X(j * R * 1.7), hy = (j + (i % 2) * .5) * R * 1.74, k = Math.min(1, Math.max(0, crack * 2.4 - (i + Math.abs(j)) * .6));
                    if (k <= 0)
                        continue;
                    g.globalAlpha = z * k * (1 - .24 * (i + Math.abs(j)));
                    g.beginPath();
                    for (let n = 0; n < 6; n++)
                        g.lineTo(hx + Math.cos(n / 6 * TAU) * R * k, hy + Math.sin(n / 6 * TAU) * R * k);
                    g.closePath();
                    g.stroke();
                }
                g.restore();
                return undefined;
            });
        });
    },
};
export const BOOK = { 'phantasmal-force': ['spells2a-fangs'], 'phantasmal-force-hurt': ['spells2a-fangs'], 'dust-devil': ['spells2a-devil'], 'dust-devil-whirl': ['spells2a-devil'], 'kinetic-jaunt': ['spells2a-shove'], 'kinetic-jaunt-shove': ['spells2a-shove'] };
