// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/maneuvers-rolls.js
import { lately } from '../live.js';
import { carry, eta, mid } from '../../roll-fx/forms.js';
import { blade, crack } from '../../roll-fx/draw.js';
import { axe } from './ranger-draw.js';
import { sword } from './cantrips-draw.js';
import { medal, sole } from './circle1-draw.js';
import { arrow, buckler, jolt, mace, reach } from './fighter-draw.js';
import { hand } from './rogue-draw.js';
import { at, bramble, cape, boot, clamp, eye, HAY, HAYS, inn, limp, mix, out, part, peel, pike, pinion, pole, poly, rnd, SAND, SANDS, straw, TAU } from './maneuvers-draw.js';
const lies = (d) => d.die.state === 'rest' || d.die.state === 'done';
export const heap = (l) => { const p = mid(l); let R = 0; for (const d of l)
    R = Math.max(R, Math.hypot(d.x - p.x, d.y - p.y) + d.r); return { X: p.x, Y: p.y, r: p.r, R }; };
export const bed = (S, l) => { const h = heap(l), at0 = l.map((d) => { var _a, _b; return (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.lie) === null || _b === void 0 ? void 0 : _b.call(_a, d.die); }), n = l.length; let ms = 0, X = 0, Y = 0; at0.forEach((b, i) => { var _a, _b; ms = Math.max(ms, b ? b.ms : lies(l[i]) || l[i].die.state === 'move' ? 0 : 400); X += ((_a = b === null || b === void 0 ? void 0 : b.x) !== null && _a !== void 0 ? _a : l[i].x) / n; Y += ((_b = b === null || b === void 0 ? void 0 : b.y) !== null && _b !== void 0 ? _b : l[i].y) / n; }); return { ...h, ms, X, Y }; };
export function rig(c, END, draw) {
    let end = -1, rest = -1, set = (null);
    c.on.push(() => { end = c.S.now; });
    c.S.run((t, dt) => {
        var _a;
        if (end < 0 && t > 3000)
            return false;
        const h = heap(c.dice), e = end < 0 ? eta(c) : null, f = c.first || e || { x: h.X, y: h.Y }, s = end < 0 ? -1 : c.S.now - end, b0 = bed(c.S, c.dice), wait = end < 0 ? Math.max(1, b0.ms) : Math.max(0, b0.ms - 110);
        if (rest < 0 && s >= 0 && !wait)
            rest = c.S.now;
        const z = rest < 0 ? Math.min(-1, -wait) : c.S.now - rest;
        if (s > END + 700 || z > END)
            return false;
        if (!set && z >= 260)
            set = [b0.X, b0.Y];
        return draw({ t, dt, s, z, fx: set ? set[0] : b0.X, fy: set ? set[1] : b0.Y, left: (_a = e === null || e === void 0 ? void 0 : e.ms) !== null && _a !== void 0 ? _a : (end < 0 ? 999 : 0), hx: f.x, hy: f.y, ...h });
    });
}
export const kick = (S, l, o) => { var _a, _b; for (const d of l)
    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 8, early: 260, ...o }); };
export const others = (c) => c.S.all.filter((d) => !c.dice.includes(d));
export const spray = (S, x, y, a, wide, n, v, m, o) => { for (let i = n; i--;) {
    const b = a + rnd(-wide, wide), k = rnd(.18, 1) * v;
    S.spark(x, y, Math.cos(b) * k, Math.sin(b) * k, m, { life: rnd(.2, .55), ...o });
} };
export const dust = (S, x, y, a, wide, n, v, r = 22) => { for (let i = n; i--;) {
    const b = a + rnd(-wide, wide), k = rnd(.25, 1) * v;
    S.puff('dust', x, y, Math.cos(b) * k, Math.sin(b) * k * .7, 6, r * rnd(.6, 1.2), rnd(.3, .6), { lo: true, a: .85, drag: 5 });
} };
export const chips = (S, x, y, a, wide, n, v, c, r = 5) => { for (let i = n; i--;) {
    const b = a + rnd(-wide, wide), k = rnd(.3, 1) * v;
    S.shard(x, y, Math.cos(b) * k, Math.sin(b) * k, rnd(.4, 1) * r, c, {});
} };
const WOOD = ['#e6cfa0', '#a5753f', ''], STEEL = ['#eef3fa', '#8f9bb0', ''];
export const room = (S, x) => (x > S.w / 2 ? -1 : 1);
const point = (g, x, y, a, L, b = 6, al = 1) => { if (al <= 0)
    return; g.save(); g.globalAlpha *= al; at(g, x, y, a, 1, 1, () => { g.translate(-L, 0); sword(g, L, b); }); g.restore(); };
const wake = (g, x, y, a, L, al, rgb = '255, 244, 222') => { if (al <= 0 || L <= 1)
    return; at(g, x, y, a, 1, 1, () => { const l = g.createLinearGradient(0, 0, -L, 0); l.addColorStop(0, `rgba(${rgb}, ${al})`); l.addColorStop(1, `rgba(${rgb}, 0)`); g.beginPath(); g.moveTo(0, 0); g.lineTo(-L, -5); g.lineTo(-L, 5); g.closePath(); g.fillStyle = l; g.fill(); }); };
export const FORMS = {
    'maneuvers-disarm'(c) {
        const { S } = c, L = 92, A = .84, T = 540;
        let m = 0, laid = 0;
        carry(c, { trail: .15, hit: .5 });
        rig(c, 900, ({ s, left, hx, hy }) => {
            var _a, _b, _c, _d;
            const g = S.hi;
            if (s < 0) {
                if (left < 170) {
                    const D = reach(hx, hy, A, L) * inn(left / 170, .9);
                    point(g, hx - Math.cos(A) * D, hy - Math.sin(A) * D, A, L);
                    wake(S.lo, hx - Math.cos(A) * D, hy - Math.sin(A) * D, A, 150, .5);
                }
                return undefined;
            }
            if (!m) {
                m = room(S, hx);
                S.hop(hx, hy, 1.3);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7, m * .4);
                spray(S, hx, hy, -Math.PI / 2 + m * .5, 1.1, 46, 640, 'steel');
            }
            const span = Math.min(136, S.w * .3), END = A + m * TAU * 2 + (m > 0 ? -.72 : Math.PI - .9), LAY = [T, T + 190, T + 310], q = part(s, 0, T), x = hx + m * span * (out(q, 1.25) + .16 * part(s, T, T + 330)), fall = hy + 84, H = 190;
            let y = mix(hy, fall, q * q) - 4 * H * q * (1 - q) * .8, a = mix(A, END, out(q, 1.1));
            if (s > T) {
                const b = s < LAY[1] ? part(s, T, LAY[1]) : part(s, LAY[1], LAY[2]), h = s < LAY[1] ? 22 : s < LAY[2] ? 8 : 0;
                y = fall - 4 * h * b * (1 - b);
                a = END + Math.sin(b * Math.PI) * h * .012 * m;
            }
            while (laid < 3 && s >= LAY[laid]) {
                (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.thud) === null || _d === void 0 ? void 0 : _d.call(_c, .34 - laid * .1);
                S.hop(x, fall, .7 - laid * .2);
                dust(S, x, fall, -Math.PI / 2, 1.9, 7 - laid * 2, 170, 18);
                spray(S, x + rnd(-30, 30), fall, -Math.PI / 2, 1.3, 12 - laid * 4, 300, 'steel');
                laid++;
            }
            const z = 1 + .34 * Math.sin(q * Math.PI), off = part(s, 960, 1180);
            g.save();
            g.globalAlpha = 1 - off;
            at(g, x, y, a, z, z, () => { g.translate(-L * .4, 0); sword(g, L, 6); });
            g.restore();
            return s < 1180 ? undefined : false;
        });
    },
    'maneuvers-distract'(c) {
        const { S } = c;
        let m = 0, throwN = 0, jab = false;
        carry(c, { trail: .3, hit: .4 });
        rig(c, 700, ({ s, hx, hy, X, Y, r }) => {
            var _a, _b;
            if (s < 0)
                return undefined;
            if (!m) {
                m = room(S, hx);
                S.hop(hx, hy, 1);
            }
            const a = m > 0 ? -.62 : Math.PI + .62, g = S.lo, q = out(part(s, 0, 120), 2), off = part(s, 620, 1000);
            if (off < 1) {
                g.lineCap = 'round';
                for (let i = 0; i < 5; i++) {
                    const o = (i - 2) * 7;
                    g.beginPath();
                    g.moveTo(hx - m * 60 + Math.abs(o), hy + 34 + o);
                    g.quadraticCurveTo(hx - m * 20, hy + 22 + o, hx - m * 60 + m * 84 * q, hy + 34 - 34 * q + o * .5);
                    g.strokeStyle = `rgba(243, 223, 180, ${.6 * (1 - off)})`;
                    g.lineWidth = 3 - Math.abs(i - 2) * .7;
                    g.stroke();
                }
            }
            while (throwN < 4 && s >= throwN * 42) {
                const k = 1 - throwN * .14;
                spray(S, hx, hy, a, .5, 46, 980 * k, 'gold', { ramp: SANDS, r: rnd(.8, 1.8), fall: 700, life: rnd(.4, .75), len: .01 });
                chips(S, hx, hy, a, .42, 9, 620 * k, [SAND[0], SAND[2], ''], 3.4);
                for (let i = 7; i--;) {
                    const b = a + rnd(-.42, .42), v = rnd(240, 700) * k;
                    S.puff('dust', hx, hy, Math.cos(b) * v, Math.sin(b) * v, 9, rnd(26, 46), rnd(.4, .75), { a: .95, drag: 2.6 });
                }
                throwN++;
            }
            const B = m > 0 ? -.5 : Math.PI + .5, T = 430, D = (1 - inn(part(s, T - 130, T), 1.4)) * (S.w * .5 + 260) + inn(part(s, T + 130, T + 380), 1.3) * (S.w * .5 + 260);
            if (s > T - 130 && s < T + 380) {
                const tx = X - Math.cos(B) * (r * .85 + D), ty = Y - Math.sin(B) * (r * .85 + D);
                at(S.hi, tx, ty, B, 1, 1, () => pole(S.hi, 300, 4.4));
                wake(S.lo, tx, ty, B, 180, .45 * (s < T ? 1 : 0));
            }
            if (!jab && s >= T) {
                jab = true;
                S.hop(X, Y, 1.1);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .5, m * .4);
                kick(S, c.dice, { h: 10, dx: Math.cos(B) * 16, dy: Math.sin(B) * 10, turn: .3 });
                spray(S, X - Math.cos(B) * r, Y - Math.sin(B) * r, B, 1.2, 26, 460, 'steel');
            }
            return s < 1050 ? undefined : false;
        });
    },
    'maneuvers-goad'(c) {
        const { S } = c;
        let m = 0, go = 0;
        carry(c, { trail: .2, hit: .6 });
        const W = 84, H = 116, RUN = 30;
        rig(c, 620, ({ t, s, z, fx, fy, r }) => {
            if (s < 0)
                return undefined;
            if (!m)
                m = room(S, fx);
            const come = out(part(s, 0, 170), 2), away = inn(part(z, RUN + 110, RUN + 430), 1.4), wag = z < RUN ? Math.sin(s / 38) * come : 0, lift = part(z, RUN + 60, RUN + 200), under = z >= RUN && z < RUN + 210, g = under ? S.lo : S.hi;
            const x = fx + m * (r + 62 + (1 - come) * (S.w * .5 + 60) + 8 * wag + away * 90), top = Math.max(16, fy - 58), y = top - away * (top + H + 90) - 5 * Math.abs(wag);
            if (z >= RUN && !go) {
                go = 1;
                kick(S, c.dice, { h: 9, dx: m * (r + 84), turn: m * .5, dur: .46 });
                const b = m > 0 ? Math.PI : 0;
                dust(S, fx - m * r * .6, fy + r * .7, b, .8, 12, 300, 26);
                chips(S, fx - m * r * .6, fy + r * .6, b, .7, 9, 260, [SAND[0], SAND[2], ''], 3.4);
            }
            if (z >= RUN + 120 && go === 1) {
                go = 2;
                S.hop(x, fy, .9);
                spray(S, fx + m * (r + 60), fy, m > 0 ? 0 : Math.PI, .9, 18, 300, 'blood');
            }
            if (away < 1)
                at(g, x, y, m * (.1 * wag - .5 * lift), 1, 1, () => cape(g, W, H, m * (-.55 * (1 - come) + .3 * wag + .75 * lift), t));
            return undefined;
        });
    },
    'maneuvers-pass'(c) {
        const { S } = c, L = 104, A = .5, N = 12;
        let step = 0, tap = 0, hit = false;
        carry(c, { trail: .15, hit: .6 });
        const marks = [];
        rig(c, 760, ({ s, left, hx, hy, X, Y, r }) => {
            var _a, _b;
            const T0 = 100, DT = 46, FREE = 820, C = Math.cos(A), K = Math.sin(A);
            const D = s < 0 ? reach(hx, hy, A, L) * inn(clamp(left / 150), .9) : inn(part(s, FREE, FREE + 170), 1.5) * reach(X, Y, A, L), pull = s > 0 && s < FREE ? Math.max(0, Math.sin(s / 38)) * .035 + Math.sin(s / 13) * .008 : 0;
            if (left < 150 && s < FREE + 170) {
                const x = (s < 0 ? hx : X) + C * 30 - C * D, y = (s < 0 ? hy : Y) + K * 30 - K * D;
                at(S.lo, x, y, A - pull, 1, 1, () => { S.lo.translate(-L, 0); sword(S.lo, L, 6); });
            }
            if (s < 0)
                return undefined;
            if (!hit) {
                hit = true;
                S.hop(hx, hy, 1.1);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6);
                spray(S, hx, hy, -Math.PI / 2, 1.4, 26, 420, 'steel');
            }
            if (tap < 3 && s > 330 + tap * 160) {
                tap++;
                kick(S, c.dice, { h: 4, turn: .12, dur: .1 });
                spray(S, X - C * r, Y - K * r, -2, .8, 7, 240, 'steel');
            }
            const way = (u) => ([mix(-26, S.w + 26, u), Y + r + 40 + Math.sin(u * Math.PI) * 26 - u * 30]);
            while (step < N && s >= T0 + step * DT) {
                const u = (step + .5) / N, [x, y] = way(u), [x1, y1] = way(u + .02), a = Math.atan2(y1 - y, x1 - x), n = step % 2 ? 1 : -1;
                marks.push({ x: x - Math.sin(a) * 11 * n, y: y + Math.cos(a) * 11 * n, a, at: s });
                dust(S, x, y, Math.PI, .7, 3, 150, 20);
                spray(S, x, y, Math.PI - .5, .6, 4, 200, 'gold', { ramp: SANDS });
                step++;
            }
            for (const k of marks) {
                const q = out(part(s, k.at, k.at + 60), 2), off = part(s, k.at + 300, k.at + 620);
                if (off < 1)
                    at(S.lo, k.x, k.y, k.a, mix(1.5, 1, q), mix(1.5, 1, q), () => sole(S.lo, 19, .9 * q * (1 - off)));
            }
            return s < 1100 ? undefined : false;
        });
    },
    'maneuvers-menace'(c) {
        const { S } = c, L = 168;
        let hit = false, back = 0;
        carry(c, { trail: .2, hit: .5 });
        rig(c, 900, ({ z, fx: hx, fy: hy, r }) => {
            var _a, _b;
            const s = z + 50, left = Math.max(0, -s), g = S.lo, UP = 480, y0 = Math.max(hy - r * .55, Math.min(hy + r * 1.3, 128)), D = s < 0 ? inn(clamp(left / 130), .9) * (y0 + L + 60) : inn(part(s, UP, UP + 220), 1.5) * (y0 + L + 60), sway = s < 0 ? 0 : .09 * jolt(s, 0, 150, 24);
            if (left < 130 && s < UP + 220) {
                at(g, hx, y0 - D + (s >= 0 ? 16 : 0), Math.PI / 2 + sway, 1, 1, () => { g.translate(-L, 0); g.save(); g.beginPath(); g.rect(-90, -60, L + 90 - (s >= 0 && s < UP ? 16 : 0), 120); g.clip(); sword(g, L, 10); g.restore(); });
                if (s < 0)
                    wake(g, hx, y0 - D - L, Math.PI / 2, 200, .5);
            }
            if (s < 0)
                return undefined;
            if (!hit) {
                hit = true;
                S.hop(hx, hy, 1.9);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.5);
                crack(S, hx, y0 + 4, { n: 10, len: 130, ms: 640, w: 2.6 });
                chips(S, hx, y0, 0, Math.PI, 20, 380, ['#efe6d6', '#8d8474', ''], 6);
                dust(S, hx, y0, 0, Math.PI, 16, 420, 34);
            }
            while (back < 3 && s >= 40 + back * 150) {
                for (const d of others(c)) {
                    const a = Math.atan2(d.y - hy, d.x - hx);
                    kick(S, [d], back ? { h: 2.4, dx: Math.cos(a) * 5, turn: back % 2 ? .2 : -.2, dur: .11 } : { h: 13, dx: Math.cos(a) * 44, dy: Math.sin(a) * 30, turn: .6 });
                }
                if (!back)
                    kick(S, c.dice, { h: 5, turn: .1 });
                back++;
            }
            return s < UP + 220 ? undefined : false;
        });
    },
    'maneuvers-push'(c) {
        const { S } = c;
        let done = false;
        carry(c, { trail: .15, hit: .7 });
        const K = 10, SL = 84;
        rig(c, 560, ({ s, z, fx, fy, r }) => {
            var _a, _b;
            if (s < 0)
                return undefined;
            const far = fx + 110, shove = out(part(z, K, K + 170), 1.6) * SL, back = inn(part(z, K + 180, K + 400), 1.5), D = (1 - inn(part(z, K - 140, K), 1.5)) * far + back * far, x = fx - r * .95 - D + shove, q = out(part(z, K, K + 200), 1.5), off = part(z, K + 260, K + 460), y0 = Math.max(fy, 58);
            if (z > K && off < 1)
                for (let i = 0; i < 4; i++) {
                    const g = S.lo, y = fy + (i - 1.5) * r * .44;
                    g.beginPath();
                    g.moveTo(fx - r * .5, y);
                    g.lineTo(fx - r * .5 + SL * q * (1 - .12 * (i % 2)), y);
                    g.lineCap = 'round';
                    g.strokeStyle = `rgba(20, 14, 10, ${.35 * (1 - off)})`;
                    g.lineWidth = 5;
                    g.stroke();
                    g.strokeStyle = `rgba(243, 223, 180, ${.7 * (1 - off)})`;
                    g.lineWidth = 2;
                    g.stroke();
                }
            if (z > K - 140 && back < 1)
                at(S.hi, x, mix(y0, fy, .7) + r * .3, 0, 1, 1, () => boot(S.hi, r * 1.35, S.w + 120));
            if (!done && z >= K) {
                done = true;
                S.hop(fx, fy, 1.6);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .9, 1.4);
                kick(S, c.dice, { h: 3, dx: SL, turn: .24, dur: .52 });
                dust(S, fx - r, fy, 0, 1.5, 12, 360, 26);
                chips(S, fx + r, fy + r * .4, 0, .6, 14, 520, [SAND[0], SAND[2], ''], 4);
                for (const d of others(c))
                    if (Math.abs(d.y - fy) < 90 && d.x > fx)
                        kick(S, [d], { wait: .1, h: 12, dx: 26, turn: .4 });
            }
            return undefined;
        });
    },
    'maneuvers-sweep'(c) {
        const { S } = c;
        carry(c, { trail: .15, hit: .3 });
        const cut = new Set(), T = 300;
        let p = null;
        rig(c, 620, ({ s, z }) => {
            var _a, _b;
            if (s < 0 || z < -150)
                return undefined;
            const all = S.all;
            if (!p)
                p = heap(all.map((d) => { var _a, _b; return ({ ...d, ...(((_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.lie) === null || _b === void 0 ? void 0 : _b.call(_a, d.die)) || {}) }); }));
            const RR = Math.max(170, S.w * .46), cx = p.X, cy = p.Y + RR * .62, q0 = part(z, -150, T - 150), q = q0 * q0 * (3 - 2 * q0), A = (u) => mix(-Math.PI - .35, .35, u), pt = (u, k = 1) => ([cx + Math.cos(A(u)) * RR * 1.12 * k, cy + Math.sin(A(u)) * RR * .66 * k]);
            const fade = 1 - part(z, T - 150, T + 80), tail = Math.max(0, q - .5 * (q0 < 1 ? 1 : fade));
            if (fade > 0) {
                S.hi.globalAlpha = fade;
                blade(S.hi, (u) => pt(u, .93), tail, q, 30, 'rgba(255, 236, 200, .3)');
                blade(S.hi, (u) => pt(u, .97), tail, q, 15, 'rgba(255, 250, 238, .85)');
                S.hi.globalAlpha = 1;
                if (q0 < 1) {
                    const [x, y] = pt(q, .46), [u, v] = pt(q);
                    at(S.hi, x, y, Math.atan2(v - y, u - x), 1, 1, () => sword(S.hi, Math.hypot(u - x, v - y), 7));
                }
            }
            for (const d of all)
                if (!cut.has(d) && pt(q)[0] >= d.x) {
                    cut.add(d);
                    S.hop(d.x, d.y, 1.1);
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .5, .7);
                    kick(S, [d], { h: 20, dx: 26, dy: -4, turn: .7 });
                    spray(S, d.x, d.y, -.2, .7, 26, 620, 'steel');
                    spray(S, d.x, d.y, 0, .5, 10, 420, 'blood');
                }
            return undefined;
        });
    },
    'maneuvers-trip'(c) {
        const { S } = c;
        let up = false, down = false;
        carry(c, { trail: .15, hit: .6 });
        const K = 10, DUR = .46, L = 420;
        rig(c, 760, ({ dt, s, z, fx, fy, r }) => {
            var _a, _b;
            if (s < 0)
                return undefined;
            const q = part(z, K - 170, K + 170), a = mix(-.62, .62, q * q * (3 - 2 * q)) - Math.PI / 2, py = fy + r * .75 + L, tip = (b) => ([fx + Math.cos(b) * L, py + Math.sin(b) * L]), [ex, ey] = tip(a);
            if (q > 0 && q < 1) {
                at(S.lo, ex, ey, a, 1, 1, () => pole(S.lo, L, 5.6));
                for (let i = Math.floor(120 * dt + Math.random()); i--;)
                    S.puff('dust', ex + rnd(-20, 20), ey + rnd(-4, 14), rnd(-40, 160), rnd(-90, 10), 8, rnd(20, 36), rnd(.35, .65), { a: .9, lo: true });
                if (Math.random() < 60 * dt)
                    S.spark(ex, ey, rnd(0, 200), rnd(-200, 0), 'gold', { ramp: SANDS });
            }
            if (!up && z >= K) {
                up = true;
                S.hop(fx, fy + r, 1);
                kick(S, c.dice, { h: 54, dx: -10, spin: 1, dur: DUR });
                spray(S, fx, fy + r, -.3, .8, 20, 420, 'gold', { ramp: SANDS });
            }
            if (!down && z >= K + DUR * 1000) {
                down = true;
                S.hop(fx, fy, 2);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.5);
                dust(S, fx, fy + r * .6, 0, Math.PI, 22, 460, 36);
                crack(S, fx, fy, { n: 6, len: 60, ms: 420 });
                for (const d of others(c))
                    kick(S, [d], { h: 7, turn: .16 });
            }
            return undefined;
        });
    },
    'maneuvers-feint'(c) {
        const { S } = c, L = 96;
        let hit = false, k = 0;
        carry(c, { trail: .15, hit: .6 });
        rig(c, 640, ({ z, fx: x, fy: y, r }) => {
            var _a, _b;
            const s = z - 10, g = S.hi;
            if (!k) {
                if (s < -420)
                    return undefined;
                k = room(S, x);
            }
            const q = out(part(s, -400, -190), 1.6), fade = part(s, -150, -20), wall = S.w + 120, ax = x + k * (r + 74) + k * (1 - q) * wall, face = k > 0 ? Math.PI : 0;
            if (q > 0 && fade < 1)
                for (const [d, al] of [[0, .85], [15, .4], [32, .2]])
                    point(g, ax + k * (d + fade * 26), y - 8, face + k * .1, L, 6, al * (1 - fade));
            const come = part(s, -400, -260), turn = out(part(s, -250, -120), 2), late = out(part(s, 120, 330), 1.6), gone = inn(part(s, 380, 640), 1.4), side = turn - 2 * late;
            if (come > 0 && gone < 1)
                at(S.lo, x + k * (side * (r + 32) + jolt(s, 0, 80, 16) * 4 - gone * wall), y - 6 - gone * 40 - (1 - Math.abs(clamp(side, -1, 1))) * (r + 24) + (1 - come) * -220, 0, .6 + .4 * Math.abs(clamp(side, -1, 1)), 1, () => buckler(S.lo, r * 1.2, k * side));
            const B = (k > 0 ? 0 : Math.PI) + k * .34, D = s < 0 ? inn(clamp(-s / 90)) * wall : inn(part(s, 170, 380), 1.4) * wall;
            if (s > -90 && s < 380) {
                const tx = x - k * r * .5 - Math.cos(B) * D, ty = y - Math.sin(B) * D;
                point(g, tx, ty, B, L, 6.4);
                wake(S.lo, tx, ty, B, 190, s < 60 ? .7 : 0);
            }
            if (!hit && s >= 0) {
                hit = true;
                S.hop(x, y, 1.4);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .8, k * .6);
                kick(S, c.dice, { h: 14, dx: k * 26, turn: k * .4 });
                spray(S, x - k * r * .4, y, B, 1, 40, 640, 'steel');
                spray(S, x, y, B, .7, 12, 420, 'blood');
            }
            return undefined;
        });
    },
    'maneuvers-lunge'(c) {
        const { S } = c, L = 128, A = .5;
        let foot = false, hit = false;
        carry(c, { trail: .15, hit: .6 });
        const GAP = 58, T1 = 110, T2 = 250, T3 = 330;
        rig(c, 700, ({ z, fx: X, fy: Y, r }) => {
            var _a, _b, _c, _d;
            const s = z + 270;
            if (s < 0)
                return undefined;
            const C = Math.cos(A), K = Math.sin(A), far = reach(X, Y, A, L), q = out(part(s, 0, T1), 1.8), go = inn(part(s, T2, T3), 1.6), back = inn(part(s, T3 + 170, T3 + 430), 1.4), strain = s > T1 && s < T2 ? Math.sin(s / 9) * 1.6 : 0, D = r * .5 + GAP * (1 - go) + (1 - q) * far + back * far, x = X - C * D, y = Y - K * D + strain;
            if (s < T3 + 430) {
                point(S.hi, x, y, A, L, 6.6);
                if (go > 0 && back <= 0)
                    wake(S.lo, x, y, A, 230, .75 * (1 - part(s, T3, T3 + 170)));
            }
            if (!foot && s >= T2 - 10) {
                foot = true;
                const fx = X - C * (GAP + r + 70), fy = Y - K * (GAP + r + 70) + 46;
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .35);
                dust(S, fx, fy, Math.PI + A, 1, 12, 280, 26);
                S.run((t) => { const o = 1 - part(t, 330, 560); if (o <= 0)
                    return false; at(S.lo, fx, fy, A, 1 + .4 * (1 - out(part(t, 0, 80), 2)), 1, () => sole(S.lo, 22, .9 * o)); return undefined; });
            }
            if (!hit && s >= T3) {
                hit = true;
                S.hop(X, Y, 1.7);
                (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.thud) === null || _d === void 0 ? void 0 : _d.call(_c, 1, .7);
                kick(S, c.dice, { h: 14, dx: C * 34, dy: K * 20, turn: .4 });
                spray(S, X - C * r * .5, Y - K * r * .5, A, .5, 46, 760, 'steel');
                crack(S, X, Y, { n: 5, len: 90, ms: 460, dir: A, spread: 1, w: 2 });
            }
            return undefined;
        });
    },
    'maneuvers-riposte'(c) {
        const { S } = c, L = 104, A = .8;
        let n = 0;
        carry(c, { trail: .15, hit: .4 });
        rig(c, 720, ({ z, fx: X, fy: Y, r }) => {
            var _a, _b;
            const s = z + 140, left = Math.max(0, -s);
            const C = Math.cos(A), K = Math.sin(A), far = reach(X, Y, A, L), T = 150, slip = out(part(s, 0, 260), 1.6), gone = inn(part(s, 230, 420), 1.3);
            if (left < 150 && gone < 1) {
                const D = s < 0 ? inn(clamp(left / 150), .9) * far : 0, x = X - C * (r * .8 + D) + slip * 8 - gone * 40, y = Y - K * (r * .8 + D) + slip * 74 + gone * 60;
                point(S.hi, x, y, A + slip * .8, L, 5.8, 1 - gone);
            }
            if (s < 0)
                return undefined;
            if (!n) {
                n = 1;
                S.hop(X, Y, 1);
                spray(S, X - C * r, Y - K * r, -.6, .8, 34, 560, 'steel');
            }
            const q = inn(part(s, T, T + 170), 1.5), back = A + Math.PI, run = (far + L + 60) * q;
            if (s >= T - 60 && q < 1) {
                const w = (1 - part(s, T - 60, T)) * 34, x = X - C * (run - w - L * .3), y = Y - K * (run - w - L * .3);
                point(S.hi, x, y, back, L, 6.6);
                wake(S.lo, x, y, back, 240, .8 * Math.min(1, q * 3));
            }
            const line = part(s, T + 60, T + 460);
            if (line > 0 && line < 1) {
                S.lo.lineCap = 'round';
                S.lo.beginPath();
                S.lo.moveTo(mix(X, X - C * far, line * .6), mix(Y, Y - K * far, line * .6));
                S.lo.lineTo(X - C * far, Y - K * far);
                S.lo.strokeStyle = `rgba(255, 244, 222, ${.6 * (1 - line)})`;
                S.lo.lineWidth = 5 * (1 - line) + 1;
                S.lo.stroke();
            }
            if (n === 1 && s >= T) {
                n = 2;
                S.hop(X, Y, 1.5);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .9, -.8, -.4);
                kick(S, c.dice, { h: 18, dx: -C * 22, dy: -K * 14, turn: -.5 });
                spray(S, X, Y, back, .35, 44, 860, 'steel');
                spray(S, X - C * 70, Y - K * 70, back, .6, 14, 420, 'blood');
            }
            return s < 760 ? undefined : false;
        });
    },
    'maneuvers-brace'(c) {
        const { S } = c;
        let n = 0;
        carry(c, { trail: .15, hit: .4 });
        const A = .56, HIT = 260, RB = 46;
        rig(c, 860, ({ z, fx: X, fy: Y, r }) => {
            var _a, _b;
            const s = z + 240;
            if (s < 0)
                return undefined;
            const C = Math.cos(A), K = Math.sin(A), tip = ([X - C * (r + 24), Y - K * (r + 24)]), butt = ([X + C * 118, Y + K * 118 + 26]), in0 = out(part(s, 0, 130), 1.8), out1 = inn(part(s, 720, 900), 1.4), slide = (1 - in0) * 260 + out1 * 300;
            const far = reach(tip[0], tip[1], A, RB), run = inn(part(s, 90, HIT), 1.2), press0 = Math.sin(part(s, HIT, HIT + 230) * Math.PI), fly = out(part(s, HIT + 200, HIT + 560), 1.2), D = (1 - run) * far - press0 * 20 + fly * (far + 30), sx = tip[0] - C * (RB * .25 + D), sy = tip[1] - K * (RB * .25 + D) - Math.sin(fly * Math.PI) * 40;
            if (s > 90 && fly < 1)
                at(S.hi, sx, sy, A, .62 + .3 * fly, 1, () => buckler(S.hi, RB, fly * 3 + jolt(s, HIT, 80, 14) * .2));
            if (out1 < 1)
                pike(S.hi, [tip[0] + C * slide + C * press0 * 20, tip[1] + K * slide + K * press0 * 20], [butt[0] + C * slide, butt[1] + K * slide], -46 * press0 + 14 * jolt(s, HIT + 230, 110, 20), 6);
            if (!n) {
                n = 1;
                dust(S, butt[0], butt[1], 0, Math.PI, 8, 160, 18);
            }
            if (n === 1 && s >= HIT) {
                n = 2;
                S.hop(tip[0], tip[1], 1.7);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.2, .8, .4);
                kick(S, c.dice, { h: 13, dx: C * 14, turn: .3 });
                chips(S, tip[0], tip[1], A + Math.PI, 1.2, 18, 480, WOOD, 6);
                spray(S, tip[0], tip[1], A + Math.PI, 1.2, 40, 640, 'steel');
                dust(S, butt[0], butt[1], A, 1.2, 12, 300, 26);
                crack(S, butt[0], butt[1], { n: 5, len: 48, ms: 520 });
            }
            return s < 900 ? undefined : false;
        });
    },
    'maneuvers-toss'(c) {
        const { S, from } = c;
        carry(c, { trail: 0, hit: .5 });
        let x0 = 0, y0 = 0, a0 = 0, n = false;
        rig(c, 900, ({ t, z, fx: hx, fy: hy, r }) => {
            var _a, _b;
            const s = z, left = -z;
            const g = S.hi, k = 30, sx = from.x, sy = Math.max(from.y, S.h + 60);
            if (s < 0) {
                if (left > 900)
                    return undefined;
                const q = t / Math.max(1, t + left), m = room(S, hx);
                x0 = hx + m * (r + 26);
                y0 = hy - 8;
                const p = (u) => ([mix(sx, x0, u), mix(sy, y0, u) - Math.sin(u * Math.PI) * 60]);
                a0 = -1.1;
                const turn = -(1 - q) * TAU * 2.5;
                for (const [d, al] of [[.06, .16], [.03, .34], [0, 1]]) {
                    const [x, y] = p(Math.max(0, q - d));
                    g.globalAlpha = al;
                    at(g, x, y, a0 + turn + d * 16, 1.1, 1.1, () => axe(g, k));
                }
                g.globalAlpha = 1;
                return undefined;
            }
            if (!n) {
                n = true;
                S.hop(x0, y0, 1.4);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .8);
                crack(S, x0, y0 - 16, { n: 6, len: 62, ms: 620, w: 2 });
                chips(S, x0, y0 - 16, -Math.PI / 2, 1.3, 12, 380, ['#efe6d6', '#8d8474', ''], 5);
                spray(S, x0, y0 - 16, -Math.PI / 2, 1.2, 24, 460, 'steel');
            }
            const off = inn(part(s, 760, 960), 1.3);
            if (off < 1) {
                g.globalAlpha = 1 - off;
                at(g, x0, y0, a0 + .34 * Math.exp(-s / 110) * Math.sin(s / 15), 1.1, 1.1, () => axe(g, k));
                g.globalAlpha = 1;
            }
            return s < 960 ? undefined : false;
        });
    },
    'maneuvers-banish'(c) {
        magic(c, 1100, ({ dt, s, x, y, a, k }) => {
            var _a, _b;
            const { S } = c, g = S.lo, open = out(part(s, 60, 260), 2) * (1 - inn(part(s, 620, 760), 1.6)), H = 74 * open, w = 24 * open * (1 + .12 * Math.sin(s / 28));
            if (k.keep && s > 60)
                k.keep = false;
            const eat = inn(part(s, 120, 520), 1.5);
            if (!k.keep && eat < 1)
                at(S.hi, x + Math.cos(a) * eat * 30, y + Math.sin(a) * eat * 30, a + eat * .5, 1 - eat, 1 - eat * .9, () => arrow(S.hi, k.L, 5.4, ['#cfc4ff', '#ffffff', '#9a86f2', '#6a54d8']));
            if (open > .02) {
                S.light(g, x, y, 150 * open, .5 * open, '150, 130, 255');
                const edge = (m, kz = 1) => Array.from({ length: 13 }, (_, i) => { const u = i / 12 * 2 - 1; return ([x + m * w * kz * (1 - u * u) * (.8 + .3 * Math.sin(i * 2.3 + m)), y + u * H * (kz > 1 ? 1.06 : 1)]); });
                poly(g, [...edge(-1, 1.35), ...edge(1, 1.35).reverse()], true);
                g.fillStyle = '#efeaff';
                g.fill();
                g.save();
                poly(g, [...edge(-1), ...edge(1).reverse()], true);
                const l = g.createLinearGradient(0, y - H, 0, y + H);
                l.addColorStop(0, '#2c4a86');
                l.addColorStop(.5, '#6fb7b0');
                l.addColorStop(.72, '#ffe2a8');
                l.addColorStop(1, '#2f6a52');
                g.fillStyle = l;
                g.fill();
                g.clip();
                g.fillStyle = '#1f4a3c';
                for (let i = 0; i < 5; i++) {
                    const tx = x - w + i * w * .5, h = H * (.5 + .2 * (i % 2));
                    poly(g, [[tx - w * .3, y + H], [tx, y + H - h], [tx + w * .3, y + H]], true);
                    g.fill();
                }
                g.restore();
            }
            if (s > 160 && s < 640) {
                for (let i = Math.floor(150 * dt + Math.random()); i--;) {
                    const b = rnd(0, TAU), d = rnd(70, 190);
                    S.spark(x + Math.cos(b) * d, y + Math.sin(b) * d, -Math.cos(b) * 120, -Math.sin(b) * 120, 'force', { to: { x, y, k: 26 }, fall: 0, life: .5, len: .03 });
                }
            }
            if (s > 200 && !k.n) {
                k.n = 1;
                for (const d of S.all) {
                    const b = Math.atan2(y - d.y, x - d.x), q = Math.min(26, Math.hypot(d.x - x, d.y - y) * .3);
                    kick(S, [d], { h: 5, dx: Math.cos(b) * q, dy: Math.sin(b) * q, turn: .3, dur: .55 });
                }
            }
            if (s > 690 && k.n === 1) {
                k.n = 2;
                S.hop(x, y, 1.2);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6);
                spray(S, x, y, 0, Math.PI, 40, 480, 'force', { fall: 0 });
            }
            return undefined;
        });
    },
    'maneuvers-beguile'(c) {
        magic(c, 860, ({ dt, s, x, y, a, k }) => {
            const { S } = c, g = S.hi, L = k.L, px = x - Math.cos(a) * L * .92, py = y - Math.sin(a) * L * .92, W = 215, grow = out(part(s, 0, 170), 1.8), off = part(s, 680, 840), T = 48 * grow, ang = Math.sin(s / W * Math.PI) * .95 * Math.min(1, s / 260) * (1 - .3 * off), mx = px + Math.sin(ang) * T, my = py + Math.cos(ang) * T;
            k.keep = true;
            if (off < 1) {
                g.globalAlpha = 1 - off;
                g.lineCap = 'round';
                for (let i = 0; i < 14; i++) {
                    const w = i / 14, b = Math.sin((s - w * 170) / W * Math.PI) * .95;
                    g.beginPath();
                    g.arc(px + Math.sin(b) * T, py + Math.cos(b) * T, 9 * (1 - w), 0, TAU);
                    g.fillStyle = `rgba(255, 158, 222, ${.2 * (1 - w)})`;
                    g.fill();
                }
                g.beginPath();
                g.moveTo(px, py);
                g.lineTo(mx, my);
                g.strokeStyle = '#2a1c46';
                g.lineWidth = 3;
                g.stroke();
                g.strokeStyle = '#ffd98a';
                g.lineWidth = 1.4;
                g.stroke();
                medal(g, mx, my, 15, s / 160);
                g.globalAlpha = 1;
            }
            if (Math.random() < 40 * dt * (1 - off))
                S.puff('psy', mx, my, rnd(-30, 30), rnd(-60, 0), 6, rnd(12, 22), rnd(.35, .6), { add: true, a: .6 });
            const n = Math.floor(s / W);
            if (n > (k.n || 0) && n < 3) {
                k.n = n;
                for (const d of S.all)
                    kick(S, [d], { h: 3, dx: (n % 2 ? 1 : -1) * 15, turn: (n % 2 ? 1 : -1) * .5, dur: W / 1000 });
            }
            return undefined;
        });
    },
    'maneuvers-burst'(c) {
        const crackle = Array.from({ length: 7 }, () => rnd(0, 1));
        magic(c, 900, ({ dt, s, x, y, a, k, R }) => {
            var _a, _b;
            const { S } = c, BOOM = 250;
            if (s < BOOM) {
                k.keep = false;
                const q = part(s, 0, BOOM), e = inn(q, 1.8), sh = q * 2.4, fx = x + rnd(-sh, sh), fy = y + rnd(-sh, sh);
                S.light(S.lo, x, y, 60 + 90 * e, .6 * e, '170, 150, 255');
                at(S.hi, fx, fy, a, 1, 1 + 1.9 * e, () => { const g = S.hi; arrow(g, k.L, 5.4, ['#cfc4ff', '#ffffff', '#9a86f2', '#6a54d8']); g.lineCap = 'round'; g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; for (let i = 0; i < 7 * q; i++) {
                    const u = -k.L * (.12 + .78 * crackle[i]);
                    g.beginPath();
                    g.moveTo(u, -2.4);
                    g.lineTo(u - 4, .4);
                    g.lineTo(u + 1, 2.6);
                    g.stroke();
                } });
                for (let i = Math.floor(90 * dt * q + Math.random()); i--;)
                    S.spark(x - Math.cos(a) * rnd(0, k.L), y - Math.sin(a) * rnd(0, k.L), rnd(-140, 140), rnd(-140, 140), 'force', { fall: 0 });
                return undefined;
            }
            if (!k.n) {
                k.n = 1;
                const bx = x - Math.cos(a) * k.L * .4, by = y - Math.sin(a) * k.L * .4;
                k.bx = bx;
                k.by = by;
                S.hop(bx, by, 2);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.4);
                crack(S, bx, by, { n: 8, len: 104, ms: 420, rgb: '216, 208, 255', hot: '122, 99, 240', w: 1.8 });
                chips(S, bx, by, 0, Math.PI, 26, 640, ['#efeaff', '#9a86f2', ''], 7);
                spray(S, bx, by, 0, Math.PI, 80, 940, 'force', { fall: 0 });
                for (let i = 22; i--;) {
                    const b = i / 22 * TAU, v = rnd(300, 560);
                    S.puff('force', bx, by, Math.cos(b) * v, Math.sin(b) * v, 10, rnd(26, 44), rnd(.25, .45), { add: true, a: .75, drag: 5 });
                }
                for (const d of S.all) {
                    const b = Math.atan2(d.y - by, d.x - bx);
                    kick(S, [d], { h: 24, dx: Math.cos(b) * 46, dy: Math.sin(b) * 34, turn: rnd(.5, .9) });
                }
            }
            const q = part(s, BOOM, BOOM + 330);
            if (q < 1) {
                const g = S.lo, rr = 20 + (R + 150) * out(q, 2);
                g.lineCap = 'round';
                for (let i = 0; i < 26; i++) {
                    const b = i / 26 * TAU + crackle[i % 7], w = .06 + .1 * crackle[(i * 3) % 7];
                    g.beginPath();
                    g.arc(k.bx, k.by, rr * (.92 + .16 * crackle[(i * 5) % 7]), b, b + w);
                    g.strokeStyle = `rgba(206, 196, 255, ${.85 * (1 - q)})`;
                    g.lineWidth = 7 * (1 - q) + 1;
                    g.stroke();
                }
            }
            return undefined;
        });
    },
    'maneuvers-wilt'(c) {
        magic(c, 1020, ({ dt, s, x, y, k, X, Y, r }) => {
            const { S } = c, m = k.m || (k.m = room(S, X)), L = 104, gx = X + m * (r + 46), gy = Y + 46, UP = -Math.PI / 2, rise = out(part(s, 0, 170), 1.6), reach0 = part(s, 150, 420), droop = out(part(s, 330, 700), 1.3), off = part(s, 820, 1000), g = S.hi;
            k.keep = true;
            if (s > 150 && s < 900)
                for (let j = 0; j < 4; j++) {
                    const pt = (u) => ([mix(x, gx, u) + Math.sin(u * 7 + s / 110 + j * 1.7) * 9 * Math.sin(u * Math.PI), mix(y, gy - L * .45, u) + (j - 1.5) * 9 * Math.sin(u * Math.PI) + Math.cos(u * 6 + s / 90 + j) * 7 * Math.sin(u * Math.PI)]), pts = Array.from({ length: 13 }, (_, i) => pt(i / 12 * reach0));
                    poly(S.lo, pts);
                    S.lo.lineCap = 'round';
                    const al = 1 - part(s, 700, 900);
                    S.lo.strokeStyle = `rgba(126, 104, 160, ${.5 * al})`;
                    S.lo.lineWidth = 6;
                    S.lo.stroke();
                    S.lo.strokeStyle = `rgba(232, 222, 244, ${.8 * al})`;
                    S.lo.lineWidth = 1.6;
                    S.lo.stroke();
                }
            if (off < 1) {
                g.globalAlpha = 1 - off;
                at(g, gx, gy + (1 - rise) * 160, UP + m * .14 * droop, m, 1, () => { g.save(); limp(g, L, 6.4, droop * 1.1); g.restore(); });
                g.globalAlpha = 1;
            }
            if (Math.random() < 46 * dt * reach0 * (1 - off))
                S.puff('necro', gx + rnd(-10, 10), gy - rnd(10, L), rnd(-14, 14), rnd(10, 60), 6, rnd(14, 24), rnd(.4, .7), { a: .7 });
            if (droop > .3 && !k.n) {
                k.n = 1;
                kick(S, S.all, { h: 3, turn: -.25, dur: .4 });
            }
            return undefined;
        });
    },
    'maneuvers-grasp'(c) {
        const seed = [0, 1, 2, 3].map(() => rnd(.85, 1.15));
        magic(c, 880, ({ dt, s, x, y, a, k, X, Y, R }) => {
            var _a, _b;
            const { S } = c, split = part(s, 0, 170), curl = out(part(s, 40, 300), 1.6), wrap = out(part(s, 170, 440), 1.5), TIGHT = 460, off = part(s, 580, 760), g = S.hi;
            k.keep = false;
            if (!k.n) {
                k.n = 1;
                S.hop(x, y, .9);
                chips(S, x, y, a + Math.PI, .9, 14, 360, WOOD, 4.4);
                spray(S, x, y, a + Math.PI, .8, 16, 380, 'leaf');
            }
            const root = ([x, y]), RR = (R + 13) * (1 - .1 * out(part(s, TIGHT, TIGHT + 70), 2)) + 3 * jolt(s, TIGHT, 80, 16);
            for (let j = 0; j < 4; j++) {
                const m = j % 2 ? 1 : -1, L = (k.L * 1.1 + 40 * wrap) * seed[j], free = peel(L, curl * (.5 + j * .16) + split * .12, m, 22), C = Math.cos(a + Math.PI), N = Math.sin(a + Math.PI), b0 = Math.atan2(y - Y, x - X) + j * .28;
                const pts = free.map(([px, py], i) => { const u = i / 22, fx = root[0] + px * C - py * N, fy = root[1] + px * N + py * C, b = b0 + m * u * (2.5 + j * .5), rr = RR * (1 + .07 * (j - 1.5)), wx = X + Math.cos(b) * rr, wy = Y + Math.sin(b) * rr * .96, w = wrap * Math.min(1, u * 3); return ([mix(fx, wx, w), mix(fy, wy, w)]); });
                const green = part(s, 60 + j * 20, 240 + j * 20);
                if (green < .5) {
                    poly(g, pts);
                    g.lineCap = 'round';
                    g.lineJoin = 'round';
                    g.strokeStyle = '#2a1b12';
                    g.lineWidth = 6;
                    g.stroke();
                    g.strokeStyle = '#d9c48c';
                    g.lineWidth = 3.6;
                    g.stroke();
                }
                else
                    bramble(j % 2 ? g : S.lo, pts, 9, 1 - off);
            }
            if (s < TIGHT && Math.random() < 40 * dt)
                S.puff('poi', X + rnd(-R, R), Y + rnd(-R, R), rnd(-20, 20), rnd(-40, 10), 8, rnd(16, 26), rnd(.35, .6), { a: .6 });
            if (s >= TIGHT && k.n === 1) {
                k.n = 2;
                S.hop(X, Y, 1.1);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6);
                kick(S, c.dice, { h: 9, turn: .3 });
                for (let i = 26; i--;) {
                    const b = rnd(0, TAU);
                    S.spark(X + Math.cos(b) * RR, Y + Math.sin(b) * RR, Math.cos(b) * rnd(60, 300), Math.sin(b) * rnd(60, 300), i % 3 ? 'poi' : 'leaf', {});
                }
            }
            return undefined;
        });
    },
    'maneuvers-gloom'(c) {
        const all = Array.from({ length: 24 }, (_, i) => ({ d: rnd(0, 170), a: rnd(0, TAU), k: rnd(.7, 1.25), L: rnd(20, 34), v: i % 2 ? 1 : -1, y: rnd(-1, 1) }));
        magic(c, 1060, ({ s, x, y, a, k, X, Y, r }) => {
            const { S } = c, g = S.hi, L = k.L, qx = x - Math.cos(a) * L * .9, qy = y - Math.sin(a) * L * .9, m = k.m || (k.m = room(S, X)), ex = X + m * (r + 54), ey = Y - 34, look = Math.sin(s / 90), wake0 = out(part(s, 0, 140), 1.8), shut = part(s, 440, 540), gone = part(s, 760, 900);
            k.keep = true;
            if (gone < 1)
                at(g, ex, ey, 0, wake0 * (1 - gone), wake0 * (1 - gone), () => eye(g, 27, 1 - shut, s < 300 ? look : -m, s < 300 ? 0 : .6));
            for (const f of all) {
                const t = s - 60 - f.d * .6;
                if (t < 0)
                    continue;
                const q = part(t, 0, 380), e = q * q * (3 - 2 * q), fly = inn(part(s, 720 + f.d * .5, 1120), 1.3), b = f.a + f.v * s / 190, orbit = mix(86, 15 + 15 * Math.abs(f.y), e) * f.k, tx = ex + Math.cos(b) * orbit, ty = ey + Math.sin(b) * orbit * .62, px = mix(qx, tx, out(q, 1.4)) + Math.cos(f.a) * fly * 340, py = mix(qy, ty, out(q, 1.4)) - fly * 280 + Math.sin(f.a) * fly * 120, al = Math.min(1, t / 60) * (1 - part(fly, .55, 1));
                if (al <= 0)
                    continue;
                g.globalAlpha = al;
                at(g, px, py, b + f.v * Math.PI / 2 + Math.sin(s / 60 + f.a) * .4, 1, .5 + .5 * Math.abs(Math.cos(s / 110 + f.a)), () => pinion(g, f.L, 6));
                g.globalAlpha = 1;
            }
            if (shut > .5 && !k.n) {
                k.n = 1;
                S.hop(ex, ey, .8);
                spray(S, ex, ey, 0, Math.PI, 22, 260, 'psy', { fall: 0 });
                kick(S, S.all, { h: 4, turn: .2 });
            }
            return undefined;
        });
    },
    'maneuvers-pierce'(c) {
        const { S } = c;
        if (c.of) {
            carry(c, { trail: 0, hit: .3 });
            return;
        }
        carry(c, { trail: 0, hit: .3 });
        const cut = new Set(), L = 118;
        rig(c, 620, ({ s, z }) => {
            var _a, _b;
            if (s < 0 || z < 0)
                return undefined;
            const all = S.all, p = heap(all), g = S.hi, sp = all.length > 1 ? Math.atan2(all[all.length - 1].y - all[0].y, all[all.length - 1].x - all[0].x) : 0, A = clamp(Math.abs(sp) > Math.PI / 2 ? sp - Math.sign(sp) * Math.PI : sp, -.5, .9), C = Math.cos(A), K = Math.sin(A), x0 = -10, y0 = p.Y - (p.X - x0) * Math.tan(A), way = (S.w + 60 + L) / C, d = inn(part(z, 20, 230), 1.05) * way, x = x0 + C * d, y = y0 + K * d, off = part(z, 260, 600);
            if (d > 0 && off < 1) {
                const e = Math.min(d, (S.w + 20) / C);
                S.lo.lineCap = 'round';
                for (const [w, col] of ([[9, `rgba(255, 240, 206, ${.22 * (1 - off)})`], [3.4, `rgba(24, 16, 10, ${.6 * (1 - off)})`], [1.6, `rgba(255, 248, 230, ${.95 * (1 - off)})`]])) {
                    S.lo.beginPath();
                    S.lo.moveTo(x0, y0);
                    S.lo.lineTo(x0 + C * e, y0 + K * e);
                    S.lo.strokeStyle = col;
                    S.lo.lineWidth = w * (1 - off * .6);
                    S.lo.stroke();
                }
            }
            if (d > 0 && d < way)
                at(g, x, y, A, 1, 1, () => arrow(g, L, 6.4, ['#efe2c0', '#ffffff', '#d9a94e', '#9a6a2a']));
            for (const o of all)
                if (!cut.has(o) && x >= o.x + o.r) {
                    cut.add(o);
                    S.hop(o.x, o.y, 1.3);
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6, 1);
                    kick(S, [o], { h: 16, dx: C * 40, dy: K * 30, turn: .6 });
                    spray(S, o.x + C * o.r, o.y, A, .3, 40, 1000, 'steel');
                    chips(S, o.x + C * o.r, o.y, A, .4, 9, 620, WOOD, 4.6);
                }
            return undefined;
        });
    },
    'maneuvers-seek'(c) {
        const { S } = c;
        if (c.of) {
            carry(c, { trail: 0, hit: .3 });
            return;
        }
        carry(c, { trail: 0, hit: .3 });
        let hit = false;
        const L = 84;
        rig(c, 900, ({ s, dt }) => {
            var _a, _b;
            if (s < 0)
                return undefined;
            const w = S.w, T = 420, g = S.hi, all = heap(S.all), goal = S.all.reduce((a, b) => (Math.abs(b.x - w / 2) < Math.abs(a.x - w / 2) ? b : a)), { X, Y, r } = bed(S, [goal]), m = -room(S, X), up = Math.max(34, all.Y - all.R - 46), low = Math.min(S.h - 40, all.Y + all.R + 60);
            const legs = ([[[-20, up + 60], [w * .5, up - 46], [w + 150, up + 24]], [[w + 20, low + 10], [w * .5, low + 40], [-150, low - 40]], [[X + m * 120, -20], [X + m * 96, Y - r - 60], [X, Y]]]), n = Math.min(2, Math.floor(s / (T / 3))), q = s >= T ? 1 : (s / (T / 3)) % 1, u = n === 2 ? inn(q, 1.3) : q, pt = (i, v) => { const [a, m, b] = legs[i], k = 1 - v; return ([a[0] * k * k + 2 * m[0] * k * v + b[0] * v * v, a[1] * k * k + 2 * m[1] * k * v + b[1] * v * v]); };
            const [x, y] = pt(n, u), [x1, y1] = pt(n, Math.max(0, u - .02)), a = u < .02 ? Math.atan2(legs[n][1][1] - y, legs[n][1][0] - x) : Math.atan2(y - y1, x - x1), off = part(s, T + 200, T + 360);
            for (let i = 0; i < 3; i++) {
                const e = s - (i + 1) * T / 3, to = i < n ? 1 : i === n ? u : 0, al = i < n ? 1 - part(e, 0, 240) : 1 - part(s, T, T + 160);
                if (to <= 0 || al <= 0)
                    continue;
                S.lo.lineCap = 'round';
                for (const [lw, col] of ([[9, '122, 99, 240'], [2.4, '236, 230, 255']])) {
                    poly(S.lo, Array.from({ length: 19 }, (_, j) => pt(i, to * j / 18)));
                    S.lo.strokeStyle = `rgba(${col}, ${(lw > 5 ? .28 : .7) * al})`;
                    S.lo.lineWidth = lw * al;
                    S.lo.stroke();
                }
            }
            if (off < 1) {
                g.globalAlpha = 1 - off;
                const sh = hit ? Math.sin((s - T) / 12) * .16 * Math.exp(-(s - T) / 110) : 0;
                at(g, x, y, a + sh, 1, 1, () => arrow(g, L, 6, ['#cfc4ff', '#ffffff', '#9a86f2', '#6a54d8']));
                g.globalAlpha = 1;
            }
            if (!hit && Math.random() < 90 * dt)
                S.spark(x, y, rnd(-40, 40), rnd(-40, 40), 'force', { fall: 0 });
            if (!hit && s >= T) {
                hit = true;
                S.hop(X, Y, 1.6);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .9);
                kick(S, [goal], { h: 18, dx: -m * 16, turn: .4 });
                crack(S, X, Y, { n: 6, len: 70, ms: 480, rgb: '216, 208, 255', w: 2 });
                spray(S, X, Y, 0, Math.PI, 50, 560, 'force', { fall: 0 });
            }
            return s > T + 420 ? false : undefined;
        });
    },
};
function magic(c, END, draw) {
    const { S } = c, born = S.now;
    let hit = -1, on = -1;
    let k = null;
    carry(c, { trail: .5, hit: .45 });
    c.on.push(() => { hit = S.now; });
    S.run((t, dt) => {
        if (hit < 0)
            return t > 3000 ? false : undefined;
        if (on < 0) {
            const w = S.stuck && S.stuck.on >= born ? S.stuck : null;
            if (!w && S.now - hit < 260)
                return undefined;
            const p = heap(c.dice);
            k = w || { x: p.X, y: p.Y, a: 1.1, L: 76, keep: false };
            on = S.now;
        }
        const s = S.now - on;
        if (s > END)
            return false;
        return draw({ dt, s, x: k.x, y: k.y, a: k.a, k, ...heap(c.dice) });
    });
}
const DEEDS = {
    'man-parry'(S, { dice }) {
        let on = -1, n = 0, m = 0;
        const HIT = 330;
        let p = null;
        S.run((t) => {
            var _a, _b;
            if (on < 0) {
                const b = bed(S, dice);
                if (b.ms > HIT - 90)
                    return t > 4000 ? false : undefined;
                on = S.now;
                p = b;
                m = room(S, b.X);
            }
            const s = S.now - on;
            if (s > 980 || !p)
                return false;
            const g = S.hi, A = m * 1.28, C = Math.cos(A), K = Math.sin(A), out0 = (x, y) => ([p.X + x * C - y * K, p.Y + x * K + y * C]), up = out(part(s, 60, 230), 1.7), sag = Math.sin(part(s, HIT, HIT + 300) * Math.PI * .5) * 18 * (1 - out(part(s, HIT + 230, HIT + 330), 2)) + 5 * jolt(s, HIT, 70, 14), throw0 = out(part(s, HIT + 240, HIT + 600), 1.3), off = inn(part(s, 740, 960), 1.4), fork = -p.r - 34, far = S.w * .6 + 190, y = fork + sag + (1 - up) * far + off * far, drop = inn(part(s, HIT - 170, HIT), 1.5);
            at(g, p.X, p.Y, A, 1, 1, () => {
                if (s > HIT - 170 && throw0 < 1)
                    at(g, -m * throw0 * 230, fork - 16 + sag - (1 - drop) * far - Math.sin(throw0 * Math.PI) * 40 - throw0 * far * .7, Math.PI / 2 - m * (.1 + throw0 * 4), 1, 1, () => { g.translate(-104, 0); mace(g, 104, 21); });
                for (const d of [-1, 1])
                    at(g, d * 44, y + 58, -Math.PI / 2 - d * (.68 + .1 * Math.sin(part(s, HIT + 230, HIT + 360) * Math.PI)), 1, 1, () => { g.translate(-14, 0); sword(g, 118, 6); });
            });
            if (!n && s >= HIT) {
                n = 1;
                const [x, v] = out0(0, fork);
                S.hop(x, v, 1.4);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .8, -m * .6);
                spray(S, x, v, A - Math.PI / 2, 1.5, 50, 620, 'steel');
                kick(S, dice, { h: 4, dx: -m * 9, turn: .1 });
            }
            if (n === 1 && s >= HIT + 240) {
                n = 2;
                const [x, v] = out0(0, fork);
                spray(S, x, v, A - Math.PI / 2 - m * .4, .5, 34, 720, 'steel');
                kick(S, dice, { h: 12, turn: m * .3 });
            }
            return undefined;
        });
    },
    'man-grappling-strike'(S, { dice }) {
        let on = -1, n = 0;
        const HOLD = 200;
        let p = null;
        S.run((t) => {
            var _a, _b, _c, _d;
            if (on < 0) {
                const b = bed(S, dice);
                if (b.ms > HOLD + 180)
                    return t > 4000 ? false : undefined;
                on = S.now;
                p = b;
            }
            const s = S.now - on;
            if (s > 800 || !p)
                return false;
            const { X, Y, R } = p, g = S.hi, come = inn(part(s, 0, HOLD), 1.5), open = out(part(s, 600, 800), 1.5), grip = out(part(s, HOLD - 20, HOLD + 80), 2) * (1 - open), up = Math.sin(part(s, HOLD + 20, 600) * Math.PI) * 18, shake = s > 280 && s < 560 ? Math.sin(s / 24) * 5 : 0, D = (1 - come + open) * (S.w * .6 + 150);
            for (const d of [-1, 1])
                at(g, X + d * (R * .95 + 13 + D) + shake, Y - up + 4, d < 0 ? 0 : Math.PI, 1, d, () => hand(g, 25, { curl: .35 + .5 * grip, arm: 26 }));
            if (!n && s >= HOLD) {
                n = 1;
                S.hop(X, Y, 1.2);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7);
                dust(S, X, Y, 0, Math.PI, 12, 220, 22);
                kick(S, dice, { h: 26, turn: .2, dur: .4 });
            }
            if (n === 1 && s >= 600) {
                n = 2;
                (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.thud) === null || _d === void 0 ? void 0 : _d.call(_c, .5);
                S.hop(X, Y, .9);
                dust(S, X, Y + R * .5, 0, Math.PI, 8, 200, 20);
            }
            return undefined;
        });
    },
    'man-ambush'(S, { dice }) {
        const N = 120, all = Array.from({ length: N }, (_, i) => { const b = rnd(0, TAU), k = Math.sqrt(rnd(0, 1)); return { x: Math.cos(b) * k, y: Math.sin(b) * k * .62 - .3 * (1 - k), a: rnd(-.9, .9) + (i % 3 ? 0 : 1.2), L: rnd(26, 46), w: rnd(1.6, 3), from: b + rnd(-.3, .3), d: rnd(0, 120), v: rnd(.6, 1.3) }; }).sort((p, q) => p.y - q.y);
        return () => {
            let n = 0, x0 = 0, y0 = 0;
            const LEAP = 520;
            S.run((t) => {
                var _a, _b;
                if (t > LEAP + 480)
                    return false;
                const h = heap(dice), g = S.hi;
                if (t < LEAP) {
                    x0 = h.X;
                    y0 = h.Y;
                }
                const W = h.R + 46, bang = part(t, LEAP, LEAP + 440), hush = t > 190 && t < LEAP - 110 ? 0 : 1, rustle = Math.sin(t / 17) * 2.4 * hush * (t < LEAP ? 1 : 0) * part(t, 120, 190) + (t > LEAP - 110 && t < LEAP ? Math.sin(t / 9) * 4 : 0);
                all.forEach((p, i) => { const q = out(part(t, p.d, p.d + 130), 1.8); if (q <= 0)
                    return; const e = out(bang, 1.6), far = (1 - q) * 190 + e * 250 * p.v, bx = x0 + p.x * W + Math.cos(p.from) * far, by = y0 + p.y * W + Math.sin(p.from) * far * .7 - Math.sin(bang * Math.PI) * 90 * p.v + bang * bang * 60; g.globalAlpha = Math.min(1, q * 2) * (1 - inn(bang, 2)); straw(g, bx + rustle * (i % 2 ? 1 : -1), by, p.a + (1 - q) * 2 + e * 5 * (i % 2 ? 1 : -1), p.L, p.w, i); });
                g.globalAlpha = 1;
                if (!n && t >= LEAP) {
                    n = 1;
                    S.hop(x0, y0, 1.9);
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1);
                    kick(S, dice, { h: 54, spin: 1, dur: .44 });
                    spray(S, x0, y0, -Math.PI / 2, 1.5, 60, 720, 'gold', { ramp: HAYS, len: .012 });
                    chips(S, x0, y0, -Math.PI / 2, 1.6, 12, 360, [HAY[0], HAY[2], ''], 3.6);
                }
                return undefined;
            });
        };
    },
};
export function deed(S, o) {
    var _a;
    if (!o.dice.length)
        return undefined;
    const by = [o.e.of, o.e.kind !== 'attack' && ((_a = lately(1)) === null || _a === void 0 ? void 0 : _a.act) === 'man-ambush' ? 'man-ambush' : '', ...(o.e.plus || []).map((p) => p.of)].find((k) => k && DEEDS[k]);
    return by ? DEEDS[by](S, o) : undefined;
}
export const DEED = Object.keys(DEEDS);
export const LESS = ['man-parry'];
export const BOOK = {
    'man-disarming-attack': ['maneuvers-disarm'], 'man-distracting-strike': ['maneuvers-distract'], 'man-goading-attack': ['maneuvers-goad'], 'man-maneuvering-attack': ['maneuvers-pass'], 'man-menacing-attack': ['maneuvers-menace'],
    'man-pushing-attack': ['maneuvers-push'], 'man-sweeping-attack': ['maneuvers-sweep'], 'man-trip-attack': ['maneuvers-trip'], 'man-feinting-attack': ['maneuvers-feint'], 'man-lunging-attack': ['maneuvers-lunge'],
    'man-riposte': ['maneuvers-riposte'], 'man-brace': ['maneuvers-brace'], 'man-quick-toss': ['maneuvers-toss'],
    'shot-banishing-arrow': ['maneuvers-banish'], 'shot-beguiling-arrow': ['maneuvers-beguile'], 'shot-bursting-arrow': ['maneuvers-burst'], 'shot-enfeebling-arrow': ['maneuvers-wilt'], 'shot-grasping-arrow': ['maneuvers-grasp'],
    'shot-piercing-arrow': ['maneuvers-pierce'], 'shot-seeking-arrow': ['maneuvers-seek'], 'shot-shadow-arrow': ['maneuvers-gloom'],
};
export { lies };
