// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/sorcerer-rolls.js
import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { carry, mid } from '../../roll-fx/forms.js';
import { at, hash, hoop, ink, moon, spring, TAU } from './sorcerer-draw.js';
const lies = (d) => d.die.state === 'rest' || d.die.state === 'done';
const span = (c, min) => { const p = mid(c.dice); let R = 0; for (const d of c.dice)
    R = Math.max(R, Math.hypot(d.x - p.x, d.y - p.y) + d.r); return Math.max(min, R); };
function lit(g, r, phase) {
    const c = Math.cos(phase * Math.PI);
    g.save();
    g.beginPath();
    g.arc(0, 0, r * 1.03, -Math.PI / 2, Math.PI / 2);
    g.ellipse(0, 0, Math.max(.01, Math.abs(c) * r * 1.03), r * 1.03, 0, Math.PI / 2, -Math.PI / 2, c < 0);
    g.closePath();
    g.clip();
    moon(g, r, 0);
    g.restore();
}
const quill = (g, L, b) => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * .5, -b, L * .94, -b * .3); g.quadraticCurveTo(L * 1.02, b * .1, L * .9, b * .5); g.quadraticCurveTo(L * .4, b * .9, 0, 0); g.closePath(); const l = g.createLinearGradient(0, 0, L, 0); l.addColorStop(0, '#ffe3a0'); l.addColorStop(.35, '#fff8e6'); l.addColorStop(1, '#ffffff'); ink(g, l, 1.1, 'rgba(176, 128, 52, .85)'); };
export const FORMS = {
    'sorc-implode'(c) {
        const { S } = c;
        carry(c, { trail: .5, hit: .3 });
        c.on.push(() => {
            const p = mid(c.dice), R = clamp(Math.min(S.w, S.h) * .42, 120, 240), IN = 330, END = 760, folds = Array.from({ length: 26 }, (_, i) => ({ a: i / 26 * TAU + rnd(-.08, .08), r: rnd(.62, 1.1), w: rnd(1.2, 3.4), T: rnd(0, 90) })), bits = Array.from({ length: 34 }, () => ({ a: rnd(0, TAU), r: rnd(.4, 1.15), s: rnd(3, 8), T: rnd(0, 80), g: Math.random() }));
            let shut = false;
            S.hop(p.x, p.y, .8);
            S.run((t) => {
                var _a, _b;
                if (t >= END)
                    return false;
                const g = S.lo, q = inn(part(t, 30, IN), 2.1), x = p.x, y = p.y;
                if (t < IN) {
                    S.light(g, x, y, R * mix(1, .3, q), .5 * part(t, 0, 120), '176, 140, 255');
                    g.lineCap = 'round';
                    for (const f of folds) {
                        const u = inn(part(t, f.T, IN), 1.8), r0 = R * f.r * (1 - u), r1 = r0 * mix(.72, .2, u), tw = 2.6 * u;
                        g.beginPath();
                        for (let i = 0; i <= 8; i++) {
                            const z = i / 8, r = mix(r0, r1, z), a = f.a + tw * (1 + z * .5);
                            g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * .9);
                        }
                        g.strokeStyle = `rgba(214, 196, 255, ${.8 * part(t, f.T, f.T + 80)})`;
                        g.lineWidth = f.w;
                        g.stroke();
                    }
                    for (const b of bits) {
                        const u = inn(part(t, b.T, IN), 2), r = R * b.r * (1 - u), a = b.a + 3 * u;
                        at(S.hi, x + Math.cos(a) * r, y + Math.sin(a) * r * .9, a * 2, 1 - .7 * u, 1 - .7 * u, () => { S.hi.beginPath(); S.hi.moveTo(-b.s, -b.s * .5); S.hi.lineTo(b.s, -b.s * .3); S.hi.lineTo(b.s * .4, b.s * .7); S.hi.closePath(); ink(S.hi, b.g > .5 ? '#ff9fdc' : '#c3b8ff', 1, '#3a2460'); });
                    }
                    return undefined;
                }
                if (!shut) {
                    shut = true;
                    S.hop(x, y, 1.5);
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .8);
                    for (let i = 46; i--;) {
                        const a = rnd(0, TAU), v = rnd(160, 620);
                        S.spark(x, y, Math.cos(a) * v, Math.sin(a) * v, i % 3 ? 'force' : 'psy', { life: rnd(.25, .6), fall: 60 });
                    }
                    for (let i = 9; i--;) {
                        const a = rnd(0, TAU);
                        S.puff('force', x, y, Math.cos(a) * 260, Math.sin(a) * 240, 10, rnd(26, 46), rnd(.2, .4), { a: .6, lo: true });
                    }
                }
                const u = part(t, IN, END), r = R * .95 * out(u, 2.4), a0 = (1 - u) ** 1.5;
                for (const [lw, col] of ([[9, `rgba(122, 99, 240, ${.4 * a0})`], [2.6, `rgba(255, 236, 255, ${.9 * a0})`]])) {
                    g.strokeStyle = col;
                    g.lineWidth = lw * (1 - .5 * u);
                    for (let s = 0; s < 9; s++) {
                        g.beginPath();
                        for (let i = 0; i <= 6; i++) {
                            const a = (s + i / 6 * .72) / 9 * TAU + 1.5 * (1 - u), z = r * (1 + .05 * Math.sin(a * 6));
                            g.lineTo(x + Math.cos(a) * z, y + Math.sin(a) * z * .9);
                        }
                        g.stroke();
                    }
                }
                return undefined;
            });
        });
    },
    'sorc-fullmoon'(c) {
        const { S } = c;
        carry(c, { trail: .1, hit: .3 });
        c.on.push(() => {
            const p = mid(c.dice), R = clamp(span(c, 70) * 1.25, 84, 150), END = 1050, rays = Array.from({ length: 15 }, (_, i) => ({ a: i / 15 * TAU + rnd(-.1, .1), w: rnd(.05, .13), L: rnd(1.9, 3.1) }));
            S.hop(p.x, p.y, .8);
            S.run((t, dt) => {
                if (t >= END)
                    return false;
                const g = S.lo, up = spring(part(t, 0, 330)), set = both(part(t, 740, END)), m = mid(c.dice), y = m.y + R * .9 * (1 - up), r = R * (.5 + .5 * up) * (1 - .92 * set), a = Math.min(1, t / 90) * (1 - inn(set, 3)), beam = both(part(t, 160, 380)) * (1 - both(part(t, 520, 860)));
                for (const e of rays) {
                    const b = e.a + t / 5200, L = R * e.L * (.5 + .5 * beam);
                    g.beginPath();
                    g.moveTo(m.x + Math.cos(b - e.w * .5) * r, y + Math.sin(b - e.w * .5) * r);
                    g.lineTo(m.x + Math.cos(b - e.w) * L, y + Math.sin(b - e.w) * L);
                    g.lineTo(m.x + Math.cos(b + e.w) * L, y + Math.sin(b + e.w) * L);
                    g.lineTo(m.x + Math.cos(b + e.w * .5) * r, y + Math.sin(b + e.w * .5) * r);
                    g.closePath();
                    const l = g.createRadialGradient(m.x, y, r * .9, m.x, y, L);
                    l.addColorStop(0, `rgba(214, 226, 255, ${.26 * beam})`);
                    l.addColorStop(.5, `rgba(206, 220, 255, ${.1 * beam})`);
                    l.addColorStop(1, 'rgba(200, 216, 255, 0)');
                    g.fillStyle = l;
                    g.fill();
                }
                S.light(g, m.x, y, R * 2.6, .3 * a * (.4 + .6 * beam), '210, 222, 255');
                g.globalAlpha = a;
                at(g, m.x, y, -.2 + t / 6000, 1, 1, () => moon(g, r, 0));
                g.globalAlpha = 1;
                if (beam > .2 && Math.random() < 80 * dt) {
                    const b = rnd(0, TAU);
                    S.spark(m.x + Math.cos(b) * r, y + Math.sin(b) * r, Math.cos(b) * rnd(30, 130), Math.sin(b) * rnd(30, 130), 'heal', { fall: -20, life: rnd(.3, .7) });
                }
                return undefined;
            });
        });
    },
    'sorc-newmoon'(c) {
        const { S } = c;
        carry(c, { trail: .25, hit: .3 });
        c.on.push(() => {
            const p = mid(c.dice), R = clamp(span(c, 64) * 1.2, 80, 140), END = 900;
            S.hop(p.x, p.y, .9);
            S.run((t, dt) => {
                if (t >= END)
                    return false;
                const g = S.lo, m = mid(c.dice), up = spring(part(t, 0, 200)), ph = both(part(t, 210, 760)), r = R * (.55 + .45 * up), left = 1 - ph;
                S.light(g, m.x + R * .5 * ph, m.y, R * 1.9, .34 * left * up, '196, 206, 255');
                at(g, m.x, m.y, -.35, 1, 1, () => lit(g, r, Math.min(.985, ph)));
                if (ph > .02 && ph < .98)
                    for (let i = Math.floor(150 * dt + Math.random()); i--;) {
                        const b = rnd(-1.2, 1.2), x0 = Math.cos(ph * Math.PI) * -r * Math.cos(b), d = c.dice[(Math.random() * c.dice.length) | 0], s = S.spark(m.x + x0, m.y + Math.sin(b) * r, 0, 0, i % 2 ? 'necro' : 'ice', { life: .5, fall: 0, len: .03, r: rnd(.8, 1.8) });
                        s.to = { x: d.x, y: d.y, k: 90 };
                    }
                return undefined;
            });
            S.when(760, () => { var _a, _b; for (const d of c.dice) {
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 5, dur: .22, turn: .08 });
                for (let i = 9; i--;) {
                    const a = rnd(0, TAU);
                    S.spark(d.x + Math.cos(a) * d.r, d.y + Math.sin(a) * d.r, Math.cos(a) * rnd(40, 170), Math.sin(a) * rnd(40, 170), 'necro', { fall: 0 });
                }
            } });
        });
    },
};
const DEEDS = {
    'bastion-of-law-ward'(S, o) {
        const rings = o.dice.map((d, i) => ({ d, T: 0, a: i % 2 ? -.5 : .5, on: false }));
        const LOCK = 330;
        let all = 0;
        S.run((t) => {
            for (const r of rings)
                if (!r.T && lies(r.d))
                    r.T = t || 1;
            if (!all) {
                if (rings.every((r) => r.T))
                    all = Math.max(...rings.map((r) => r.T)) + LOCK + 420;
                else if (t > 4000)
                    return false;
            }
            const shut = all ? both(part(t, all, all + 260)) : 0, m = mid(o.dice);
            if (shut >= 1)
                return false;
            for (const side of [-1, 1])
                for (const r of rings) {
                    if (!r.T)
                        continue;
                    const q = t - r.T, z = spring(part(q, 0, 200)), lock = both(part(q, 120, LOCK)), R = r.d.r * 1.75, g = side < 0 ? S.lo : S.hi, ry = R * mix(Math.cos(q * .02), .36, lock);
                    g.globalAlpha = Math.min(1, z * 2) * (1 - inn(shut, 2));
                    at(g, mix(r.d.x, m.x, .25 * shut), mix(r.d.y, m.y, .25 * shut), 0, z * (1 - .2 * shut), z * (1 - .2 * shut), () => hoop(g, R, ry, mix(r.a + q * .008, r.a, lock), side, 5, q > LOCK ? Math.exp(-(q - LOCK) / 140) : 0));
                    g.globalAlpha = 1;
                    if (q >= LOCK && !r.on) {
                        r.on = true;
                        S.hop(r.d.x, r.d.y, .5);
                        for (let i = 12; i--;) {
                            const a = r.a + (i % 2 ? Math.PI : 0) + rnd(-.5, .5);
                            S.spark(r.d.x + Math.cos(a) * R, r.d.y + Math.sin(a) * R, Math.cos(a) * rnd(50, 260), Math.sin(a) * rnd(50, 260), 'steel', { life: rnd(.2, .45) });
                        }
                    }
                }
            return undefined;
        });
        return () => { };
    },
};
export const deed = (S, o) => { var _a; return (o.dice.length ? (_a = DEEDS[o.e.of]) === null || _a === void 0 ? void 0 : _a.call(DEEDS, S, o) : undefined); };
export const LESS = Object.keys(DEEDS);
export const BOOK = {
    'warping-implosion': ['sorc-implode'], 'lunar-phenomenon-full': ['sorc-fullmoon'], 'lunar-phenomenon-new': ['sorc-newmoon'],
};
export const REDO = {
    'empowered-healing'(S, r, go) {
        const T = 250, END = 620, few = r.dice.slice(0, 5), N = 8;
        let hit = false;
        const from = few.map((d) => ({ x: d.x, y: d.y, r: d.r }));
        S.run((t) => {
            var _a, _b;
            if (t >= END)
                return false;
            const g = S.lo, rise = both(part(t, 0, 110)), beat = inn(part(t, 100, T), 1.6), ease = out(part(t, T, 400), 2), gone = both(part(t, 420, END));
            from.forEach((p, i) => {
                const L = p.r * 3.1, x = p.x - p.r * 1.7, y = p.y + p.r * (1.5 + 1.1 * (1 - rise)), a = mix(.32, -1.05, beat) - .25 * ease;
                S.light(g, p.x, p.y, L * 1.1, .38 * rise * (1 - gone), '255, 232, 170');
                g.globalAlpha = rise * (1 - inn(gone, 1.4));
                at(g, x, y, a, 1, 1, () => { for (const row of [0, 1])
                    for (let j = N; j--;) {
                        const q = j / (N - 1);
                        at(g, L * .34 * q, -p.r * .1 * q, mix(.95, .02, q) * mix(.5, 1, rise) + Math.sin(t / 60 + j) * .02 + .25 * beat * (1 - ease) * (1 - q), 1, 1, () => quill(g, L * (row ? .5 : 1) * mix(.58, 1, q) * (.6 + .4 * rise), p.r * .24));
                    } });
                g.globalAlpha = 1;
                void i;
            });
            if (t >= T && !hit) {
                hit = true;
                for (const p of from) {
                    S.hop(p.x, p.y, .8);
                    for (let i = 7; i--;)
                        S.dot('s', p.x + rnd(-1, 1) * p.r, p.y, rnd(-90, 90), rnd(-200, -40), { ramp: ([[.5, '#ffffff'], [1, '#ffe3a0']]), r: rnd(1, 2.4), life: rnd(.4, .9), fall: 120, drag: 2.4, len: .012 });
                }
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .4);
                go({ a: -Math.PI / 2 + .25 * (hash(from.length) - .5), k: 1.05 });
            }
            return undefined;
        });
    },
};
