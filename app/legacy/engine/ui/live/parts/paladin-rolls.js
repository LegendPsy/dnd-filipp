// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/paladin-rolls.js
import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { carry, mid } from '../../roll-fx/forms.js';
import { at, ink, poly, TAU } from './bard-draw.js';
import { ribbon } from './sorcerer-draw.js';
import { line, wash } from './paladin-draw.js';
const span = (c, min) => { const p = mid(c.dice); let R = 0; for (const d of c.dice)
    R = Math.max(R, Math.hypot(d.x - p.x, d.y - p.y) + d.r); return Math.max(min, R); };
function shadeBlade(g, L, b, t) {
    const j = (q, m) => m * b * (.55 + .5 * q) + Math.sin(q * 17 + t / 60 * m) * b * .12 * q;
    const up = line(9, (q) => [-L * .74 * q, j(q, -1)]), low = line(9, (q) => [-L * .74 * q, j(q, 1)]).reverse();
    poly(g, [[0, 0], ...up.slice(1), [-L * .74, -b * 2.6], [-L * .8, -b * 2.3], [-L * .8, -b * .5], [-L, -b * .55], [-L * 1.05, 0], [-L, b * .55], [-L * .8, b * .5], [-L * .8, b * 2.3], [-L * .74, b * 2.6], ...low.slice(0, -1)], true);
    ink(g, wash(g, -L, 0, 0, 0, ['rgba(36, 18, 62, .25)', 'rgba(58, 33, 96, .9)', 'rgba(94, 58, 150, .95)']), 1.7, 'rgba(206, 172, 255, .9)');
}
export const FORMS = {
    'pal-shadows'(c) {
        const { S } = c;
        carry(c, { trail: .35, hit: .3 });
        c.on.push(() => {
            const p = mid(c.dice), R = span(c, 60), L = clamp(R * 1.9, 110, 190), HIT = 260, END = 860, l = [-.62, .1, .74].map((o, i) => ({ a: -Math.PI / 2 + o * 1.5 + rnd(-.08, .08), T: i * 34 }));
            let hit = false;
            S.hop(p.x, p.y, .6);
            S.run((t) => {
                var _a, _b;
                if (t >= END)
                    return false;
                const g = S.hi, m = mid(c.dice), fade = both(part(t, 520, END));
                S.light(S.lo, m.x, m.y, R * 2.1, .4 * part(t, 0, 160) * (1 - fade), '132, 92, 214');
                for (const s of l) {
                    const rise = out(part(t, s.T, 170 + s.T), 2), fall = inn(part(t, 150 + s.T, HIT + s.T), 1.7), d = mix(R * 1.05 + 40 * (1 - rise), R * .38, fall), jar = t > HIT + s.T ? Math.sin((t - HIT - s.T) / 13) * .05 * Math.exp(-(t - HIT - s.T) / 110) : 0;
                    if (rise <= 0)
                        continue;
                    g.save();
                    g.globalAlpha = rise * (1 - fade);
                    at(g, m.x + Math.cos(s.a) * d, m.y + Math.sin(s.a) * d * .94, s.a + Math.PI + jar, 1, 1, () => { g.beginPath(); g.rect(-L * 1.1, -40, L * 1.12 - L * fade * .6, 80); g.clip(); shadeBlade(g, L, 8.5, t); });
                    g.restore();
                }
                if (!hit && t >= HIT) {
                    hit = true;
                    S.hop(m.x, m.y, 1.2);
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6);
                    for (let i = 36; i--;) {
                        const a = rnd(0, TAU), v = rnd(120, 460);
                        S.spark(m.x + Math.cos(a) * R * .4, m.y + Math.sin(a) * R * .4, Math.cos(a) * v, Math.sin(a) * v, i % 3 ? 'necro' : 'psy', { life: rnd(.25, .6), fall: 80 });
                    }
                    for (let i = 8; i--;) {
                        const a = rnd(0, TAU);
                        S.puff('necro', m.x, m.y, Math.cos(a) * 170, Math.sin(a) * 150, 9, rnd(24, 42), rnd(.35, .6), { a: .5, lo: true });
                    }
                }
                if (fade > 0 && fade < .9 && Math.random() < .5) {
                    const s = l[Math.floor(rnd(0, 3))], z = rnd(R * .5, L);
                    S.puff('necro', m.x + Math.cos(s.a) * z, m.y + Math.sin(s.a) * z, rnd(-12, 12), rnd(-50, -20), 4, rnd(12, 20), rnd(.3, .5), { a: .5 });
                }
                return undefined;
            });
        });
    },
    'pal-tide'(c) {
        const { S } = c;
        carry(c, { trail: .15, hit: .2 });
        c.on.push(() => {
            const p = mid(c.dice), R = clamp(Math.min(S.w, S.h) * .44, 130, 250), EBB = 330, BACK = 700, END = 1180;
            let came = false;
            S.hop(p.x, p.y, .6);
            const shore = (x, y, r, t, j) => { S.lo.beginPath(); for (let i = 0; i <= 110; i++) {
                const a = i / 110 * TAU, z = r * (1 + .05 * Math.sin(a * 2 + j) + .035 * Math.sin(a * 5 - t / 260 + j) + .02 * Math.sin(a * 9 + t / 200 + j));
                S.lo.lineTo(x + Math.cos(a) * z, y + Math.sin(a) * z * .82);
            } S.lo.closePath(); };
            S.run((t, dt) => {
                if (t >= END)
                    return false;
                const g = S.lo, m = mid(c.dice), ebb = out(part(t, 0, EBB), 1.9), back = inn(part(t, EBB + 70, BACK), 1.5), gold = both(part(t, EBB, EBB + 200)), dry = both(part(t, BACK + 80, END)), r = R * (back ? mix(1, .32, back) : ebb), warm = Math.round(mix(0, 1, gold) * 100) / 100, col = (a, b, o) => `rgba(${a.map((v, i) => Math.round(mix(v, b[i], warm))).join(', ')}, ${o})`;
                g.save();
                shore(m.x, m.y, r + 26 * (1 - dry), t, 1);
                g.save();
                g.clip();
                const l = g.createRadialGradient(m.x, m.y, Math.max(1, r * (back ? .2 : .55)), m.x, m.y, r + 26);
                l.addColorStop(0, col([150, 24, 32], [255, 206, 110], 0));
                l.addColorStop(.6, col([176, 34, 40], [255, 196, 92], .34 * (1 - dry)));
                l.addColorStop(1, col([226, 74, 66], [255, 224, 150], .8 * (1 - dry)));
                g.fillStyle = l;
                g.fillRect(m.x - R * 1.6, m.y - R * 1.6, R * 3.2, R * 3.2);
                g.restore();
                for (const [o, w0, al, j] of [[24, 5, .85, 1], [6, 2.4, .6, 2.4], [-14, 1.6, .45, 4]]) {
                    if (r + o < 8)
                        continue;
                    shore(m.x, m.y, r + o * (1 - .5 * back), t, j);
                    g.strokeStyle = col([255, 196, 184], [255, 250, 226], al * (1 - dry));
                    g.lineWidth = w0 * (1 - .4 * dry);
                    g.stroke();
                }
                g.fillStyle = col([255, 216, 206], [255, 252, 236], .9 * (1 - dry));
                for (let i = 0; i < 46; i++) {
                    const a = i / 46 * TAU + Math.sin(i * 7.1) * .06, z = (r + 24 - 10 * Math.abs(Math.sin(i * 3.7)) - 6 * Math.sin(t / 150 + i)) * (1 + .05 * Math.sin(a * 2 + 1) + .035 * Math.sin(a * 5 - t / 260 + 1));
                    g.beginPath();
                    g.arc(m.x + Math.cos(a) * z, m.y + Math.sin(a) * z * .82, 1.2 + 2.2 * Math.abs(Math.sin(i * 5.3)), 0, TAU);
                    g.fill();
                }
                g.restore();
                S.light(g, m.x, m.y, R * .9, .5 * back * (1 - dry), '255, 214, 130');
                if (t < BACK && Math.random() < 50 * dt) {
                    const a = rnd(0, TAU), z = r + 16;
                    S.spark(m.x + Math.cos(a) * z, m.y + Math.sin(a) * z * .82, Math.cos(a) * (back ? -90 : 90), Math.sin(a) * (back ? -80 : 80) - 40, gold > .5 ? 'rad' : 'blood', { life: rnd(.25, .5) });
                }
                if (!came && t >= BACK - 40) {
                    came = true;
                    S.hop(m.x, m.y, 1.5);
                    for (let i = 34; i--;) {
                        const a = rnd(0, TAU), v = rnd(80, 300);
                        S.spark(m.x + Math.cos(a) * 26, m.y + Math.sin(a) * 22, Math.cos(a) * v, Math.sin(a) * v - 120, i % 3 ? 'rad' : 'heal', { life: rnd(.35, .8), fall: 240 });
                    }
                    for (let i = 7; i--;)
                        S.puff('heal', m.x + rnd(-40, 40), m.y + rnd(-20, 20), rnd(-24, 24), rnd(-90, -40), 8, rnd(20, 36), rnd(.5, .8), { a: .5 });
                }
                return undefined;
            });
        });
    },
    'pal-rebuke'(c) {
        const { S } = c;
        carry(c, { trail: .4, hit: .3 });
        c.on.push(() => {
            const p = mid(c.dice), side = p.x < S.w / 2 ? 1 : -1, a = side > 0 ? -.5 : Math.PI + .5, u = [Math.cos(a), Math.sin(a)], far = Math.hypot(S.w, S.h), IN = 210, TAUT = 430, END = 800;
            let bit = false, shot = false;
            S.hop(p.x, p.y, .6);
            S.run((t, dt) => {
                var _a, _b;
                if (t >= END)
                    return false;
                const g = S.hi, m = mid(c.dice), come = out(part(t, 0, IN), 1.6), str = inn(part(t, IN, TAUT), 1.6), go = inn(part(t, TAUT + 40, END - 60), 1.5), f = (q) => ([m.x + u[0] * (mix(24, far, q)) - u[1] * Math.sin(q * 26 + t / 70) * 26 * (1 - str) * Math.min(1, q * 8), m.y + u[1] * (mix(24, far, q)) + u[0] * Math.sin(q * 26 + t / 70) * 26 * (1 - str) * Math.min(1, q * 8)]);
                const len = 170;
                if (str < 1) {
                    const l = line(46, f, (1 - come) * .9, mix(1, len / far, inn(part(t, TAUT - 70, TAUT), 1.4)));
                    ribbon(g, l, (q) => mix(3 + 9 * Math.min(1, q * 5), 7, str));
                    ink(g, wash(g, m.x, m.y, m.x + u[0] * 260, m.y + u[1] * 260, str > .6 ? ['#f0ebff', '#9a86f2', '#5a3f9e'] : ['#c79cff', '#6d3f9e', '#3a2160']), 1.7, '#1f1238');
                }
                else {
                    const d = 24 + (far + len) * go;
                    at(g, m.x + u[0] * (d + len), m.y + u[1] * (d + len), a, 1, 1, () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(-34, -11); g.lineTo(-27, -4); g.lineTo(-len, -3); g.lineTo(-len, 3); g.lineTo(-27, 4); g.lineTo(-34, 11); g.closePath(); ink(g, wash(g, -len, 0, 0, 0, ['#7a63f0', '#c3b8ff', '#ffffff']), 1.7, '#2b1d63'); });
                    const e = [m.x + u[0] * d, m.y + u[1] * d];
                    S.light(S.lo, e[0] + u[0] * len, e[1] + u[1] * len, 60, .5, '176, 160, 255');
                    if (Math.random() < 90 * dt)
                        S.spark(e[0], e[1], -u[0] * 90 + rnd(-50, 50), -u[1] * 90 + rnd(-50, 50), 'force', { life: rnd(.2, .5), fall: 60 });
                }
                if (!bit && t >= IN) {
                    bit = true;
                    S.hop(m.x, m.y, .7);
                    for (let i = 14; i--;) {
                        const b = a + rnd(-1, 1), v = rnd(60, 260);
                        S.spark(m.x + u[0] * 24, m.y + u[1] * 24, Math.cos(b) * v, Math.sin(b) * v, 'psy', { life: rnd(.2, .5) });
                    }
                }
                if (!shot && t >= TAUT) {
                    shot = true;
                    S.hop(m.x, m.y, 1.5);
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7);
                    for (let i = 40; i--;) {
                        const b = i % 2 ? a + rnd(-.5, .5) : rnd(0, TAU), v = rnd(120, 560);
                        S.spark(m.x, m.y, Math.cos(b) * v, Math.sin(b) * v, 'force', { life: rnd(.25, .6), fall: 60 });
                    }
                    for (let i = 6; i--;) {
                        const b = rnd(0, TAU);
                        S.puff('force', m.x, m.y, Math.cos(b) * 190, Math.sin(b) * 170, 9, rnd(24, 40), rnd(.25, .4), { a: .55, lo: true });
                    }
                }
                return undefined;
            });
        });
    },
};
export const BOOK = {
    'dread-lord-shadows': ['pal-shadows', {}], 'turn-the-tide': ['pal-tide', {}], 'vigilant-rebuke': ['pal-rebuke', {}],
};
