// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells4b-rolls.js
import { inn, mix, out, part, rnd } from '../kit.js';
import { carry } from '../../roll-fx/forms.js';
import { at, hash, pop } from './druid-draw.js';
import { murkFlame, run } from './spells4b-draw.js';
import { shield, rip } from './redo2-rolls.js';
const TAU = Math.PI * 2;
const first = (c, f) => { let was = false; c.on.push((h) => { if (was)
    return; was = true; f(h); }); };
export const FORMS = {
    'spells4b-whirl'(c) {
        const { S } = c, END = 1250;
        carry(c, { trail: .3, hit: .4 });
        first(c, (f) => {
            const R = 118, X = f.x, Y = f.y;
            for (let i = 26; i--;) {
                const a = rnd(0, TAU);
                S.spark(X, Y, Math.cos(a) * rnd(60, 320), Math.sin(a) * rnd(40, 220), 'water', { life: rnd(.3, .6), r: rnd(1, 2.4) });
            }
            S.run((t) => {
                if (t >= END)
                    return false;
                const q = pop(part(t, 0, 260)), z = 1 - inn(part(t, 860, END), 1.4), rr = R * q * (1 - .35 * (1 - z)), sp = -t / 150 - (t / 700) ** 2, g = S.lo;
                if (z <= 0 || q <= 0)
                    return undefined;
                g.save();
                g.globalAlpha = z;
                g.translate(mix(X, f.d.x, .8), mix(Y, f.d.y, .8));
                g.scale(1, .74);
                g.beginPath();
                for (let i = 0; i <= 44; i++) {
                    const b = i / 44 * TAU, r = rr * (1 + .04 * Math.sin(b * 5 - t / 90));
                    g.lineTo(Math.cos(b) * r, Math.sin(b) * r);
                }
                g.closePath();
                const l = g.createRadialGradient(0, 0, rr * .1, 0, 0, rr);
                l.addColorStop(0, 'rgba(24, 96, 160, .85)');
                l.addColorStop(.5, 'rgba(52, 150, 206, .7)');
                l.addColorStop(1, 'rgba(168, 236, 250, .35)');
                g.fillStyle = l;
                g.fill();
                for (let i = 0; i < 6; i++) {
                    const pts = run(20, (u) => { const r = rr * (.98 - .8 * u ** .8), b = i / 6 * TAU + sp - u * 4; return ([Math.cos(b) * r, Math.sin(b) * r]); });
                    for (let j = 1; j < 21; j++) {
                        g.strokeStyle = i % 2 ? 'rgba(196, 242, 255, .8)' : 'rgba(244, 254, 255, .95)';
                        g.lineWidth = (i % 2 ? 4 : 7) * (1 - j / 22) * Math.min(1, j / 4) + .5;
                        g.lineCap = 'round';
                        g.beginPath();
                        g.moveTo(...pts[j - 1]);
                        g.lineTo(...pts[j]);
                        g.stroke();
                    }
                }
                g.restore();
                if (t < 860 && Math.random() < .6) {
                    const b = rnd(0, TAU);
                    S.spark(f.d.x + Math.cos(b) * rr, f.d.y + Math.sin(b) * rr * .74, Math.sin(b) * 220, -Math.cos(b) * 160, 'water', { life: .4, fall: 0, r: rnd(.8, 2) });
                }
                return undefined;
            });
        });
    },
    'spells4b-moil'(c) {
        const { S } = c, END = 1150, N = 11;
        carry(c, { trail: .6, hit: .4 });
        first(c, (f) => {
            for (let i = 16; i--;)
                S.spark(f.x, f.y, rnd(-220, 220), rnd(-200, 80), 'psy', { life: rnd(.3, .5) });
            S.run((t) => {
                if (t >= END)
                    return false;
                const { x, y, r } = f.d, z = 1 - inn(part(t, 820, END), 1.5), close = part(t, 260, 620);
                if (z <= 0)
                    return undefined;
                S.light(S.lo, x, y, r * 4, .4 * z * part(t, 0, 160), '150, 96, 240');
                const all = Array.from({ length: N }, (_, i) => ({ i, a: i / N * TAU + .3 })).sort((p, q) => Math.sin(p.a) - Math.sin(q.a));
                for (const { i, a } of all) {
                    const up = pop(part(t, i * 18, 240 + i * 18)) * z, X = x + Math.cos(a) * r * 1.36, Y = y + Math.sin(a) * r * 1.02 + r * .4, h = r * (1.7 + .8 * hash(i)) * up;
                    if (h < 2)
                        continue;
                    const g = Math.sin(a) < -.1 ? S.lo : S.hi;
                    at(g, X, Y, -Math.cos(a) * mix(-.42, .5, close), 1, 1, () => murkFlame(g, r * .36, h * (Math.sin(a) > 0 ? .62 : 1), t + i * 80, Math.sin(t / 90 + i) * .3));
                }
                return undefined;
            });
        });
    },
    'spells4b-shield': shield,
    'spells4b-dread': rip,
    'spells4b-hum'(c) {
        const { S } = c, END = 1250, INK = ['255, 90, 190', '150, 110, 255', '255, 190, 236', '110, 150, 255'];
        carry(c, { trail: .5, hit: .6 });
        first(c, (f) => {
            for (let i = 24; i--;) {
                const a = rnd(0, TAU);
                S.spark(f.x, f.y, Math.cos(a) * rnd(60, 380), Math.sin(a) * rnd(60, 380), i % 2 ? 'psy' : 'steel', { life: rnd(.3, .55) });
            }
            S.run((t) => {
                if (t >= END)
                    return false;
                const z = 1 - inn(part(t, 700, END), 1.3), hum = 1 - .7 * part(t, 0, END), g = S.hi;
                for (const d of c.dice) {
                    if (d.at === undefined)
                        continue;
                    const { x, y, r } = d;
                    if (d === f.d)
                        S.light(S.lo, x, y, r * 4, .4 * z, '255, 110, 200');
                    for (const [i, col] of INK.entries()) {
                        const s = i % 2 ? 1 : -1, off = Math.sin(t / 34 + i * .8) * r * (.5 + .34 * i) * hum, rot = Math.sin(t / 41 + i) * .2 * hum, a = z * (.85 - .16 * i);
                        at(g, x + s * off, y + Math.cos(t / 47 + i * 2) * r * .14 * hum, rot, 1, 1, () => { g.beginPath(); for (let j = 0; j < 6; j++)
                            g.lineTo(Math.cos(j / 6 * TAU + .52) * r * 1.03, Math.sin(j / 6 * TAU + .52) * r * 1.03); g.closePath(); g.fillStyle = `rgba(${col}, ${.12 * a})`; g.fill(); g.strokeStyle = `rgba(${col}, ${a})`; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke(); });
                    }
                }
                const { x, y } = f.d;
                for (let i = 0; i < 4; i++) {
                    const w = part(t, i * 150, i * 150 + 560);
                    if (w <= 0 || w >= 1)
                        continue;
                    const R = f.d.r * (1.2 + 4.4 * out(w, 1.5));
                    S.lo.save();
                    S.lo.globalAlpha = (1 - w) ** 1.3;
                    S.lo.strokeStyle = i % 2 ? '#ff8ad6' : '#b9a0ff';
                    S.lo.lineWidth = 3.4 * (1 - w) + .8;
                    S.lo.beginPath();
                    for (let j = 0; j <= 60; j++) {
                        const b = j / 60 * TAU, m = R + Math.sin(b * 12 + t / 22) * 5 * (1 - w);
                        S.lo.lineTo(x + Math.cos(b) * m, y + Math.sin(b) * m);
                    }
                    S.lo.closePath();
                    S.lo.stroke();
                    S.lo.restore();
                }
                return undefined;
            });
        });
    },
};
export const BOOK = {
    'control-water-whirl': ['spells4b-whirl', { m: 'water' }], 'shadow-of-moil-burn': ['spells4b-moil'], 'fire-shield-burn': ['spells4b-shield'], 'phantasmal-killer-end': ['spells4b-dread'], 'staggering-smite-hit': ['spells4b-hum'],
};
