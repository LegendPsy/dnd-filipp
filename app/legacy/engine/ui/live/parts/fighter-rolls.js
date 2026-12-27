// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/fighter-rolls.js
import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { lately } from '../live.js';
import { carry, mid } from '../../roll-fx/forms.js';
import { crack } from '../../roll-fx/draw.js';
import { arrow, at, chain, facet, groove, jolt, reach, spring, TAU } from './fighter-draw.js';
const lies = (d) => d.die.state === 'rest' || d.die.state === 'done';
export const FORMS = {
    'fighter-wind'(c) {
        const { S } = c;
        let end = -1;
        carry(c, { trail: .15, hit: .35 });
        c.on.push(() => { end = S.now; });
        const BEAT = [380, 600];
        let beat = 0;
        const airs = Array.from({ length: 16 }, (_, i) => ({ m: i % 2 ? 1 : -1, y: rnd(-1, 1), at: rnd(0, 170), b: rnd(-1, 1), L: rnd(.7, 1.1), w: rnd(1.6, 4.4) }));
        S.run((t, dt) => {
            var _a, _b, _c, _d;
            if (end < 0)
                return t > 3000 ? false : undefined;
            const s = S.now - end;
            if (s > 1150)
                return false;
            const p = mid(c.dice), g = S.lo, R = p.r, far = Math.min(S.w * .5, 260);
            if (s < BEAT[0])
                for (const a of airs) {
                    const q = part(s, a.at, a.at + 230);
                    if (q <= 0 || q >= 1)
                        continue;
                    const e = inn(q, 1.5), pt = (u) => { const z = clamp(e * 1.25 + u * .34 - .25); return ([p.x + a.m * mix(far * a.L, R * .5, z), p.y + a.y * mix(110, 12, inn(z, .8)) + a.b * 26 * Math.sin(z * Math.PI)]); };
                    g.lineCap = 'round';
                    g.beginPath();
                    for (let i = 0; i <= 8; i++)
                        g.lineTo(...pt(i / 8));
                    g.strokeStyle = `rgba(255, 238, 214, ${.62 * Math.sin(q * Math.PI)})`;
                    g.lineWidth = a.w;
                    g.stroke();
                }
            const glow = Math.max(jolt(s, BEAT[0], 120, 999) * .6, jolt(s, BEAT[1], 260, 999));
            if (glow > .01)
                S.light(g, p.x, p.y, R * 4.2, .5 * glow, '255, 176, 130');
            while (beat < 2 && s >= BEAT[beat]) {
                const k = beat++;
                for (const d of c.dice)
                    if (d.die.state === 'rest')
                        (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: k ? 30 : 12, turn: k ? .16 : .05, dx: 0 });
                S.hop(p.x, p.y, k ? 1.2 : .6);
                if (k)
                    (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.thud) === null || _d === void 0 ? void 0 : _d.call(_c, .7);
                for (let i = k ? 40 : 12; i--;) {
                    const b = rnd(0, TAU), v = rnd(70, k ? 460 : 200);
                    S.spark(p.x + Math.cos(b) * R * .7, p.y + Math.sin(b) * R * .7, Math.cos(b) * v, Math.sin(b) * v, i % 3 ? 'heal' : 'gold', { life: rnd(.25, .6), fall: -40 });
                }
            }
            if (s > BEAT[1] && s < BEAT[1] + 260)
                for (let i = Math.floor(95 * dt + Math.random()); i--;) {
                    const m = Math.random() < .5 ? 1 : -1, v = rnd(140, 460) * (1 - part(s, BEAT[1], BEAT[1] + 360));
                    S.puff('fog', p.x + m * R * .8, p.y + R * .35 + rnd(-6, 6), m * v, rnd(-46, 14), 8, rnd(22, 42), rnd(.45, .8), { a: .55, lo: Math.random() < .5 });
                }
            return undefined;
        });
    },
    'fighter-shackle'(c) {
        const { S } = c;
        let end = -1;
        carry(c, { trail: .7, hit: .7 });
        c.on.push(() => { end = S.now; });
        const LASH = 230, TIGHT = 430, SNAP = 930;
        let tight = false, snap = false, cut = 0;
        const seed = c.dice.map(() => rnd(0, TAU));
        S.run((t, dt) => {
            var _a, _b, _c, _d;
            if (end < 0)
                return t > 3000 ? false : undefined;
            const s = S.now - end;
            if (s > 1250)
                return false;
            const p = mid(c.dice), g = S.lo, big = clamp(p.r * 2.5, 60, 96), heat = s < TIGHT ? 1 : 1 - .8 * part(s, TIGHT + 120, SNAP), al = 1 - part(s, SNAP, 1240);
            S.light(g, p.x, p.y, big * 2, .42 * heat * al * Math.min(1, s / 120), '255, 130, 50');
            g.save();
            g.translate(p.x, p.y);
            groove(g, 'fire', big, part(s, 0, LASH), heat, al);
            g.restore();
            const n = Math.floor(part(s, 0, LASH) * 9);
            if (n > cut) {
                cut = n;
                for (let i = 5; i--;)
                    S.spark(p.x + rnd(-.5, .5) * big, p.y + rnd(-1, 1) * big, rnd(-150, 150), rnd(-220, 0), 'fire', {});
            }
            c.dice.forEach((d, i) => {
                if (s < LASH - 60 || s > SNAP)
                    return;
                const q = part(s, LASH - 60, TIGHT), z = out(q, 1.4), R = d.r * mix(2.5, 1.36, inn(part(s, TIGHT - 110, TIGHT), 1.6)) + 3 * jolt(s, TIGHT, 70, 16), a0 = seed[i];
                const ring = [];
                for (let j = 0; j <= 30 * z; j++) {
                    const a = a0 + j / 30 * TAU;
                    ring.push([d.x + Math.cos(a) * R, d.y + Math.sin(a) * R * .94]);
                }
                const [rx, ry] = ring[0], tail = Array.from({ length: 9 }, (_, j) => ([mix(p.x, rx, j / 8), mix(p.y, ry, j / 8) + Math.sin(j / 8 * Math.PI) * 12 * (1 - part(s, TIGHT - 80, TIGHT))]));
                chain(S.lo, tail, 7, heat);
                if (ring.length > 1)
                    chain(S.hi, ring, 7.6, heat);
                if (q < 1 && Math.random() < 60 * dt) {
                    const e = ring[ring.length - 1];
                    S.spark(e[0], e[1], rnd(-90, 90), rnd(-120, 40), 'fire', {});
                }
            });
            if (!tight && s >= TIGHT) {
                tight = true;
                S.hop(p.x, p.y, 1.3);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .9);
                for (const d of c.dice) {
                    if (d.die.state === 'rest')
                        (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 12, turn: rnd(-.2, .2), dx: 0 });
                    for (let i = 16; i--;) {
                        const a = rnd(0, TAU);
                        S.spark(d.x + Math.cos(a) * d.r * 1.3, d.y + Math.sin(a) * d.r * 1.3, Math.cos(a) * rnd(60, 340), Math.sin(a) * rnd(60, 340), 'fire', { life: rnd(.2, .5) });
                    }
                }
            }
            if (!snap && s >= SNAP) {
                snap = true;
                for (const d of c.dice)
                    for (let i = 16; i--;) {
                        const a = i / 16 * TAU;
                        S.shard(d.x + Math.cos(a) * d.r * 1.36, d.y + Math.sin(a) * d.r * 1.3, Math.cos(a) * rnd(60, 260), Math.sin(a) * rnd(60, 260), rnd(2.6, 5), ['#a5603c', '#4a2c24', '#f0a060'], { vz: rnd(60, 240) });
                    }
            }
            return undefined;
        });
    },
};
const DEEDS = {
    'protective-field'(S, { dice }) {
        let on = 0, hit = false;
        const HIT = 420, a = .98, C = Math.cos(a), N = Math.sin(a);
        S.run((t) => {
            var _a, _b, _c, _d;
            if (!on) {
                if (dice.every(lies))
                    on = t || 1;
                else
                    return t > 4000 ? false : undefined;
            }
            const s = t - on;
            if (s > 1120)
                return false;
            const m = mid(dice);
            let R = 0;
            for (const d of dice)
                R = Math.max(R, Math.hypot(d.x - m.x, d.y - m.y) + d.r);
            const r = R + 20, gone = part(s, 860, 1100), far = reach(m.x, m.y, a, 60);
            const n = Math.max(8, Math.round(r / 6.5));
            for (let i = 0; i < n; i++) {
                const b = i / n * TAU + a + Math.PI, d = Math.abs(((i / n + .5) % 1) - .5) * 2, q = spring(part(s, d * 150, d * 150 + 170)) * (1 - both(clamp(gone * 1.4 - d * .4))), push = jolt(s, HIT, 100, 24) * 9 * Math.max(0, 1 - d * 1.6);
                if (q <= .02 || Math.sin(b) > .72)
                    continue;
                at(S.hi, m.x + Math.cos(b) * mix(r * 1.7, r, q) + C * push, m.y + Math.sin(b) * mix(r * 1.7, r, q) + N * push, b, mix(.4, 1, q), q, () => facet(S.hi, 13, 0, Math.max(0, 1 - Math.abs(s - HIT - d * 90) / 130), Math.min(1, q * 2)));
            }
            const f = s < HIT ? (1 - inn(part(s, HIT - 190, HIT), 1.3)) * far : 0, z = part(s, HIT, HIT + 200);
            if (s > HIT - 190 && z < 1) {
                const hx = m.x - C * (r + 8 + f), hy = m.y - N * (r + 8 + f), L = mix(150, 26, z);
                S.hi.globalAlpha = 1 - inn(z, 2);
                at(S.hi, hx, hy, a, 1, 1, () => { const g = S.hi, w = mix(9, 17, z); g.beginPath(); g.moveTo(0, -w); g.quadraticCurveTo(9 * (1 - z), 0, 0, w); g.lineTo(-L, 0); g.closePath(); const l = g.createLinearGradient(0, 0, -L, 0); l.addColorStop(0, '#ffe2d2'); l.addColorStop(.25, '#e0503c'); l.addColorStop(1, 'rgba(150, 26, 30, 0)'); g.fillStyle = l; g.fill(); });
                S.hi.globalAlpha = 1;
            }
            if (!hit && s >= HIT) {
                hit = true;
                S.hop(m.x, m.y, 1.1);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7);
                const x = m.x - C * r, y = m.y - N * r;
                for (const d of dice)
                    if (d.die.state === 'rest')
                        (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 6, turn: .08, dx: C * 5 });
                for (let i = 40; i--;) {
                    const b = a + Math.PI / 2 * (i % 2 ? 1 : -1) + rnd(-.6, .6), v = rnd(90, 520);
                    S.spark(x, y, Math.cos(b) * v - C * 40, Math.sin(b) * v - N * 40, i % 3 ? 'force' : 'blood', { life: rnd(.2, .5), fall: 0 });
                }
            }
            return undefined;
        });
    },
};
const curve = (S, d) => {
    let done = false;
    return () => {
        if (done)
            return;
        done = true;
        const T = 520, m = d.x > S.w * .5 ? -1 : 1, R = Math.min(120, S.w * .27), OUT = T + 330;
        let hit = false;
        const start = m > 0 ? -90 : S.w + 90;
        const way = (q) => { const X = d.x, Y = d.y; if (q < .36) {
            const u = q / .36;
            return ([mix(start, X + m * R * .5, u), Y + mix(-60, -d.r * 1.5, u)]);
        } const u = (q - .36) / .64, b = -Math.PI / 2 + u * Math.PI * 1.06, k = inn(part(u, .72, 1), 1.5); return ([mix(X + m * (R * .5 + Math.cos(b) * R * .8), X + m * d.r * .4, k), mix(Y - d.r * 1.5 + R * .78 + Math.sin(b) * R * .78, Y, k)]); };
        S.run((t, dt) => {
            var _a, _b, _c, _d;
            if (t > OUT)
                return false;
            const g = S.hi, q = inn(clamp(t / T), 1.12), [x, y] = way(q), [x1, y1] = way(Math.max(0, q - .015)), a = Math.atan2(y - y1, x - x1), off = part(t, T + 150, OUT);
            if (t < T + 120) {
                const fade = 1 - part(t, T, T + 120);
                S.lo.lineCap = 'round';
                for (const [w, col] of ([[12, '90, 180, 236'], [3, '214, 246, 255']]))
                    for (let i = 0; i < 14; i++) {
                        const u0 = Math.max(0, q - .34 * (1 - i / 14)), u1 = Math.max(0, q - .34 * (1 - (i + 1) / 14));
                        S.lo.beginPath();
                        S.lo.moveTo(...way(u0));
                        S.lo.lineTo(...way(u1));
                        S.lo.strokeStyle = `rgba(${col}, ${.5 * fade * i / 14})`;
                        S.lo.lineWidth = w * i / 14;
                        S.lo.stroke();
                    }
                if (Math.random() < 60 * dt && t < T)
                    S.spark(x, y, rnd(-50, 50), rnd(-50, 50), 'mana', { fall: 0 });
            }
            const sh = hit ? Math.sin((t - T) / 11) * .18 * Math.exp(-(t - T) / 100) : 0;
            g.globalAlpha = 1 - off;
            at(S.lo, x, y, a + sh, 1, 1, () => { S.lo.globalAlpha = 1 - off; arrow(S.lo, 86, 6.4); S.lo.globalAlpha = 1; });
            g.globalAlpha = 1;
            if (!hit && t >= T) {
                hit = true;
                const X = d.x, Y = d.y;
                S.hop(X, Y, 1.4);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .9);
                if (d.die.state === 'rest')
                    (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 16, turn: m * -.3, dx: -m * 8 });
                crack(S, X, Y, { n: 6, len: 70, ms: 480, dir: a, spread: 2, rgb: '200, 240, 255', w: 2 });
                for (let i = 34; i--;) {
                    const b = a + rnd(-1.1, 1.1), v = rnd(110, 520);
                    S.spark(X, Y, Math.cos(b) * v, Math.sin(b) * v, i % 3 ? 'mana' : 'steel', { life: rnd(.2, .5) });
                }
            }
            return undefined;
        });
    };
};
export function deed(S, o) {
    var _a, _b;
    if (!o.dice.length)
        return undefined;
    if (o.e.kind === 'attack' && ((_a = lately(1)) === null || _a === void 0 ? void 0 : _a.act) === 'curving-shot')
        return curve(S, o.dice[Math.max(0, (o.e.dice || []).findIndex((x) => !x.off))] || o.dice[0]);
    return (_b = DEEDS[o.e.of]) === null || _b === void 0 ? void 0 : _b.call(DEEDS, S, o);
}
export const LESS = Object.keys(DEEDS);
export const BOOK = { 'second-wind': ['fighter-wind'], 'fire-rune': ['fighter-shackle'] };
