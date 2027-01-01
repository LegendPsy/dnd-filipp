// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells78-rolls.js
import { both, clamp, mix, part, rnd } from '../kit.js';
import { put } from '../lens.js';
import { carry } from '../../roll-fx/forms.js';
import { STAR, dragonBreath } from '../star-dragon.js';
import { chips, room, spray } from './maneuvers-rolls.js';
import { act, kick, often, wideOf } from './feats-rolls.js';
import { ready } from './redo2-rolls.js';
import { hold, once, ring } from './spells6a-kit.js';
import { RUNES, rune } from './spells78-land.js';
import { SHADE_SMOKE, SPECTRUM } from './spells78-lens.js';
const BAND = { fire: { n: 0, rgb: '255, 90, 50' }, acid: { n: 1, rgb: '255, 160, 50' }, elec: { n: 2, rgb: '255, 226, 90' }, poi: { n: 3, rgb: '96, 230, 110' }, cold: { n: 4, rgb: '90, 180, 255' } };
const mid = (l) => ({ x: l.reduce((s, d) => s + d.x, 0) / l.length, y: l.reduce((s, d) => s + d.y, 0) / l.length });
export const FORMS = {
    'seven-ray'(c) {
        const { S } = c, m = BAND[c.m] ? c.m : 'fire', B = BAND[m], one = once(), k = wideOf(S), LEAD = 300, END = 2500, T = new Float32Array(40), OP = .5;
        ready(SPECTRUM);
        carry(c, { trail: .2, hit: .3 });
        let s = 0;
        act(c, LEAD + END, LEAD, ({ t, z, dt, fx, fy, R, r }) => {
            if (!s)
                s = room(S, fx);
            const u = z - LEAD, X = clamp(fx - s * S.w * .34, 10, S.w - 10), Y = Math.min(S.h + 30, fy + Math.max(190, S.h * .46)), A = Math.atan2(fy - Y, fx - X), D = Math.hypot(fx - X, fy - Y), un = (B.n + .5) / 7 * 2 - 1, sel = both(part(u, 380, 860)), ax = A - un * OP * sel, pw = hold(z, 0, 160, LEAD + 1700, LEAD + 2300);
            T.fill(0);
            S.all.slice(0, 10).forEach((d, i) => { const q = d.r * .74; T.set([d.x - q, d.y - q, q * 2, q * 2], i * 4); });
            if (pw > .01)
                put(S.lo, SPECTRUM, 0, 0, S.w, S.h, Math.min(1, Math.sqrt(230000 / Math.max(1, S.w * S.h))), { T, C: [X, Y], AX: [Math.cos(ax), Math.sin(ax)], OP, FR: part(z, 0, LEAD) * D * 1.02 + Math.max(0, u) * 1.6, R0: 6, PW: pw, t: t / 1000, SEL: sel, SU: un });
            S.light(S.lo, X, Math.min(S.h - 4, Y), 46 * k, .6 * pw, '255, 250, 240');
            S.light(S.lo, fx, fy, R + 110 * k, .5 * sel * pw, B.rgb);
            one('hit', u >= 0, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .5); kick(S, c.dice, { h: 6, dx: Math.cos(A) * 16, turn: .06, dur: .4 }); spray(S, fx, fy, A, 1.3, 24, 420, 'steel', { ramp: [[1, '#ffffff']] }); });
            one('one', u >= 820, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1); S.hop(fx, fy, 1.4); kick(S, c.dice, { h: 11, dx: Math.cos(A) * 34, dy: Math.sin(A) * 12, turn: Math.cos(A) * .3, dur: .6 }); spray(S, fx, fy, 0, Math.PI, 44, 520, m === 'cold' ? 'ice' : m); if (m === 'cold')
                chips(S, fx, fy, A, 1.6, 16, 360, ['#f1fbff', '#8fc2e4', '#ffffff'], 5); });
            if (u > 820 && u < 1900)
                for (const d of S.all)
                    for (let i = often(9, dt); i--;) {
                        const X1 = d.x + rnd(-1, 1) * r, Y1 = d.y + rnd(-1, .4) * r;
                        if (m === 'fire')
                            S.puff('fire', X1, Y1, rnd(-20, 20), rnd(-130, -60), 7, rnd(14, 24), rnd(.25, .45), { add: true, lo: true, a: .8 });
                        else if (m === 'elec')
                            S.spark(X1, Y1, rnd(-300, 300), rnd(-300, 300), 'elec', { fall: 0, life: .14 });
                        else
                            S.puff(m === 'cold' ? 'fog' : m, X1, Y1, rnd(-24, 24), m === 'cold' ? rnd(6, 26) : rnd(-46, -12), 6, rnd(16, 28), rnd(.5, .9), { a: .45, lo: true });
                    }
            return undefined;
        });
    },
    'seven-death'(c) {
        const { S } = c, one = once(), k = wideOf(S), LEAD = 200, END = 2700, R0 = RUNES.death, N = R0.z.length;
        carry(c, { trail: .2, hit: .3 });
        act(c, LEAD + END, LEAD, ({ t, z, dt, fx, R, r }) => {
            const u = z - LEAD, low = Math.max(...S.all.map((d) => d.y + d.r)) + 4, s = clamp(R + 34 * k, 70 * k, Math.min(S.w * .42, S.h * .3, low * .5 - 4)), N0 = clamp(u / (560 / N), 0, N), lit = both(part(u, 560, 760)) * (1 - both(part(u, 2150, 2640))), al = 1 - both(part(u, 2200, 2690)), Y = low - s, X = clamp(fx, s * .8 + 6, S.w - s * .8 - 6), beat = Math.max(0, ring(u - 980, 170, 80)) + Math.max(0, ring(u - 1420, 170, 80));
            if (u > 0)
                rune(S.lo, R0, X, Y, s, { N0, FILL: .8 * lit, GLO: lit * (.7 + .6 * beat), AL: al, t: t / 1000 });
            S.light(S.lo, X, Y, s * 2.1, .5 * lit * al, R0.rgb);
            if (u > 0 && N0 < N) {
                const i = Math.min(N - 1, Math.floor(N0)), q = R0.z[i], v = N0 - i;
                for (let j = often(70, dt); j--;)
                    S.shard(X + mix(q[0], q[2], v) * s * .78, Y + mix(q[1], q[3], v) * s, rnd(-120, 120), rnd(-150, 20), rnd(1, 3), ['#d8d2ea', '#6c6488', ''], { life: rnd(.3, .6), lo: true });
            }
            if (u > 760 && u < 2100)
                for (const d of S.all)
                    for (let i = often(26, dt); i--;) {
                        const q = R0.z[Math.floor(rnd(0, N))], v = Math.random(), x1 = X + mix(q[0], q[2], v) * s * .78, y1 = Y + mix(q[1], q[3], v) * s, l = rnd(.35, .6), x0 = d.x + rnd(-.8, .8) * r, y0 = d.y + rnd(-.8, .8) * r;
                        S.dot('s', x0, y0, (x1 - x0) / l, (y1 - y0) / l, { ramp: [[.35, '#ffffff'], [.7, '#c7a8ff'], [1, '#6a3fb8']], r: rnd(.9, 2.1) * k, life: l, fall: 0, drag: 0, len: .02, lo: true });
                    }
            one('lit', u >= 600, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.1); S.hop(X, Y, 1.7); kick(S, c.dice, { h: 14, turn: .1, dur: .5 }); spray(S, X, Y, 0, Math.PI, 40, 460, 'necro'); for (let i = 14; i--;) {
                const a = rnd(0, 6.283), v = rnd(80, 260);
                S.puff('necro', X, Y, Math.cos(a) * v, Math.sin(a) * v, 9, rnd(22, 40), rnd(.4, .8), { a: .6, lo: true });
            } });
            [980, 1420].forEach((T0, i) => one('b' + i, u >= T0, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .5); kick(S, c.dice, { h: 5 - i * 2, turn: i ? -.05 : .05, dur: .25 }); }));
            return undefined;
        });
    },
    'seven-dragon'(c) {
        const { S } = c, m = c.m === 'necro' || STAR[(c.m)] ? c.m : 'fire', rgb = m === 'necro' ? '196, 160, 240' : STAR[(m)], CO = rgb.split(',').map((x) => Number(x) / 255);
        ready(SHADE_SMOKE);
        carry(c, { trail: .5, hit: .75 });
        const x = clamp(c.from.x, 120, S.w - 120), q = Math.min(1, Math.sqrt(150000 / Math.max(1, S.w * S.h)));
        S.run((t) => { const a = both(part(t, 0, 300)) * (1 - both(part(t, 620, 1080))); if (a > .01)
            put(S.lo, SHADE_SMOKE, 0, S.h * .4, S.w, S.h * .6, q, { C: [x, S.h * .52], RR: [Math.min(S.w * .4, 210), S.h * .2], t: t / 1000 + 3, AL: a, CO }); return t < 1080; });
        dragonBreath(c, { m, rgb, mid, rnd });
    },
};
export const BOOK = { 'prismatic-spray-burn': ['seven-ray'], 'symbol-death': ['seven-death'], 'illusory-dragon-breath': ['seven-dragon'] };
