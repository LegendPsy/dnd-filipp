// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells4a-rolls.js
import { clamp, inn, mix, out, part, rnd } from '../kit.js';
import { arc, crack } from '../../roll-fx/draw.js';
import { carry, eta, mid } from '../../roll-fx/forms.js';
import { gale, hash } from './spells4a-draw.js';
import { BANE, flake } from './spells4a-kit.js';
const TAU = Math.PI * 2;
const goal = (c) => c.first || eta(c) || mid(c.dice);
const GLOW = { fire: '255, 140, 50', cold: '150, 215, 255', elec: '120, 160, 255', acid: '180, 230, 60', snd: '200, 180, 245' };
export const FORMS = {
    'spells4a-bolt'(c) {
        const { S } = c;
        let hit = -1, X = 0;
        carry(c, { trail: .35, hit: .5 });
        const R = () => clamp(S.w * .15, 40, 66), Y0 = () => R() * 1.35;
        c.on.push((f) => {
            if (hit >= 0)
                return;
            hit = S.now;
            const d = f.d, a = () => ([X, Y0() + R() * .5, d.x, d.y - d.r * .55]);
            S.when(70, () => { arc(S, a, { ms: 230, w: 2.7, amp: .3, fork: 4 }); S.hop(d.x, d.y, 1.3); crack(S, d.x, d.y, { n: 6, len: 44, ms: 420, rgb: '120, 160, 255', w: 1.3 }); for (let i = 26; i--;) {
                const b = rnd(0, TAU), v = rnd(120, 420);
                S.spark(d.x, d.y, Math.cos(b) * v, Math.sin(b) * v - 80, 'elec', { life: rnd(.25, .6) });
            } });
            S.when(330, () => { arc(S, a, { ms: 150, w: 1.5, amp: .36, fork: 2 }); for (let i = 10; i--;) {
                const b = rnd(0, TAU);
                S.spark(d.x, d.y, Math.cos(b) * rnd(80, 240), Math.sin(b) * rnd(80, 240) - 60, 'elec', { life: rnd(.2, .4) });
            } });
        });
        S.run((t, dt) => {
            const p = goal(c), s = hit < 0 ? 0 : S.now - hit;
            if (hit < 0) {
                if (t > 3000)
                    return false;
                X = clamp(mix(S.w * .5, p.x, .55), R() * 1.2, S.w - R() * 1.2);
            }
            if (s > 700)
                return false;
            const pull = part(s, 0, 70) * (1 - part(s, 70, 150)), kick = Math.sin(part(s, 70, 420) * Math.PI) * 16, gone = inn(part(s, 360, 700), 1.4), r = R() * out(part(t, 0, 240), 1.7) * (1 - .2 * pull + .5 * gone), y = Y0() - kick, a = t / 118, q = 1 - gone, L = Math.exp(-(((s - 110) / 70) ** 2));
            if (r < 2 || q <= .01)
                return undefined;
            S.light(S.lo, X, y, r * 2, .35 * q, '120, 160, 255');
            gale(S.lo, X, y, r, a, true, r / 60, q);
            if (hit >= 0)
                S.light(S.lo, X, y + r * .3, r * 1.3, .9 * L, '220, 234, 255');
            gale(S.hi, X, y, r, a, false, r / 60, q);
            if (Math.random() < 40 * dt * q) {
                const b = rnd(0, TAU), D = S.dot('s', X + Math.cos(b) * r * 1.5, y + Math.sin(b) * r * 1.2, -Math.sin(b) * 240, Math.cos(b) * 190, { c: ['rgba(236, 244, 255, .9)', 'rgba(140, 166, 210, .8)'], r: rnd(.8, 1.6), life: .35, drag: 1 });
                if (hit < 0)
                    D.to = { x: X, y, k: 26 };
            }
            return undefined;
        });
    },
    'spells4a-breach'(c) {
        const { S, m } = c, B = BANE[m] || BANE.fire, rgb = GLOW[m] || GLOW.fire, r0 = clamp(S.w * .033, 11, 15);
        let hit = -1, X = 0, Y = 0;
        carry(c, { trail: .5, hit: .5 });
        const bed = [];
        for (let j = 6; j >= -6; j--)
            for (let i = -6; i <= 6; i++) {
                const x = (i + (j & 1) * .5) * r0 * 1.42, y = j * r0 * .86 + (hash(j * 17 + i * 5 + 90) - .5) * r0 * .3, n = j * 31 + i * 7 + 400, z = Math.hypot(x / 1.18, y);
                if (z < r0 * (5.1 + .9 * hash(n))) {
                    const a = Math.atan2(y, x) + rnd(-.35, .35), v = rnd(150, 380) * clamp(1.5 - z / (r0 * 5));
                    bed.push({ x, y, z, s: r0 * (.92 + .22 * hash(n + 3)) * (1 - .3 * clamp((z / r0 - 3.4) / 2.6)), a: (hash(n + 5) - .5) * .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8, up: rnd(170, 420), w: rnd(-7, 7), tip: rnd(5, 11), end: rnd(430, 620) });
                }
            }
        c.on.push((f) => {
            if (hit >= 0)
                return;
            hit = S.now;
            X = f.x;
            Y = f.y;
            S.hop(X, Y, 1.3);
            crack(S, X, Y, { n: 9, len: r0 * 5.4, ms: 460, rgb, w: 1.5 });
            for (let i = 30; i--;) {
                const b = rnd(0, TAU), v = rnd(120, 400);
                S.spark(X, Y, Math.cos(b) * v, Math.sin(b) * v - 90, B.spark, { life: rnd(.3, .7) });
            }
            for (let i = 9; i--;) {
                const b = rnd(0, TAU);
                S.shard(X, Y, Math.cos(b) * rnd(80, 300), Math.sin(b) * rnd(60, 240), rnd(2, 4.5), [B.c[0], B.c[1], B.c[2]]);
            }
        });
        S.run((t, dt) => {
            const s = hit < 0 ? 0 : S.now - hit;
            if (hit < 0) {
                if (t > 3000)
                    return false;
                const p = goal(c);
                X = p.x;
                Y = p.y;
            }
            if (s > 1050)
                return false;
            const g = S.lo, open = out(part(s, 0, 200), 1.6) * (1 - inn(part(s, 480, 1050), 1.3));
            if (hit >= 0)
                S.light(g, X, Y, r0 * 9 * (.5 + .5 * open), .75 * open, rgb);
            for (const q of bed) {
                const on = hit < 0 ? out(part(t - q.z * 1.5, 0, 150), 1.6) : 1, go = Math.max(0, s - 18 - q.z * 1.1), u = go / 1000, fade = 1 - part(go, q.end - 190, q.end);
                if (on <= .02 || fade <= 0)
                    continue;
                const lift = part(go, 0, 60), k = 1 - Math.exp(-u * 3.2), x = X + q.x + q.vx * k / 3.2 * 1.6, z = Math.max(0, q.up * u - 620 * u * u), y = Y + q.y + q.vy * k / 3.2 * 1.6 - z;
                g.save();
                g.globalAlpha = fade * on;
                g.translate(x, y);
                g.rotate(q.a + q.w * u * (z ? 1 : .6));
                g.scale(on, on * (z > 0 ? .35 + .65 * Math.abs(Math.cos(q.tip * u + lift * .5)) : 1));
                flake(g, q.s, B.c);
                g.restore();
            }
            const jet = hit < 0 ? 0 : (1 - part(s, 260, 560)) * part(s, 0, 40);
            for (let i = Math.floor(jet * 95 * dt + Math.random()); i--;) {
                const b = rnd(0, TAU), v = rnd(70, 250);
                S.puff(B.puff, X + Math.cos(b) * r0, Y + Math.sin(b) * r0 * .7, Math.cos(b) * v, Math.sin(b) * v * .7 - 60, rnd(7, 12), rnd(22, 40), rnd(.3, .6), { a: .8, lo: Math.random() < .6 });
                if (Math.random() < .7)
                    S.spark(X, Y, Math.cos(b) * v * 1.5, Math.sin(b) * v - 120, B.spark, { life: rnd(.3, .6) });
            }
            return undefined;
        });
        if (m === 'elec')
            c.on.push((f) => { for (let i = 5; i--;) {
                const b = rnd(0, TAU), L = rnd(50, 96), x = f.x, y = f.y;
                S.when(30 + i * 60, () => arc(S, () => [x, y, x + Math.cos(b) * L, y + Math.sin(b) * L * .8], { ms: 150, w: 1.3, fork: 1 }));
            } });
    },
};
export const BOOK = { 'storm-sphere-bolt': ['spells4a-bolt'], 'elemental-bane-more': ['spells4a-breach'] };
