// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/monk-rolls.js
import { both } from '../kit.js';
import { carry } from '../../roll-fx/forms.js';
import { arrow, jolt, katana, reach } from './fighter-draw.js';
import { bed, dust, kick, rig, room, spray, chips } from './maneuvers-rolls.js';
import { at, clamp, DARK, hand, ink, inn, mix, out, over, PALM, part, poly, rnd, TAU, TWO, wash } from './monk-draw.js';
const lies = (d) => d.die.state === 'rest' || d.die.state === 'done';
const edge = (S, x, y, a) => { const c = -Math.cos(a), n = -Math.sin(a); return Math.min(c > .01 ? (S.w - x) / c : c < -.01 ? -x / c : 1e9, n > .01 ? (S.h - y) / n : n < -.01 ? -y / n : 1e9); };
const arm = (S, x, y, a, s, back, o, flip = 1, g = S.hi) => { const L = edge(S, x, y, a) + s * 3; if (back >= L)
    return; at(g, x - Math.cos(a) * back, y - Math.sin(a) * back, a, 1, flip, () => hand(g, s, { ...o, arm: L / s })); };
const SHAFT = 108;
const rays = (n, R0, R1) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + rnd(-.25, .25), L = rnd(R0, R1), pts = [([0, 0])]; let b = a; for (let j = 1; j <= 7; j++) {
    b = a + rnd(-.55, .55);
    const [x, y] = pts[j - 1];
    pts.push([x + Math.cos(b) * L / 7, y + Math.sin(b) * L / 7 * .9]);
} return { a, pts, fork: rnd(.35, .6), fa: a + (i % 2 ? .7 : -.7), fl: L * rnd(.25, .45) }; });
function trail(g, pts, q) { const n = pts.length - 1, z = clamp(q) * n, k = Math.floor(z); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i <= k; i++)
    g.lineTo(pts[i][0], pts[i][1]); if (k < n) {
    const u = z - k, [A, B] = [pts[k], pts[k + 1]];
    g.lineTo(mix(A[0], B[0], u), mix(A[1], B[1], u));
} }
export const FORMS = {
    'monk-throw'(c) {
        const { S } = c, m = room(S, c.from.x), A = m > 0 ? .5 : Math.PI - .5, C = Math.cos(A), N = Math.sin(A);
        let hit = false, snap = false, a1 = 0;
        carry(c, { trail: .1, hit: .3 });
        rig(c, 900, ({ s, left, hx, hy, r }) => {
            var _a, _b;
            const g = S.hi, X = hx - C * r * .3, Y = hy - N * r * .3;
            if (s < 0) {
                if (left > 330)
                    return undefined;
                const q = 1 - left / 330, D = (1 - q) * (Math.min(S.w, 700) * .5 + 230), turn = (1 - q) ** 1.35 * TAU * 2.1 * -m, x = X - C * D, y = Y - N * D - Math.sin(q * Math.PI) * 54, z = 1 + .16 * Math.sin(q * Math.PI);
                for (let i = 4; i >= 0; i--) {
                    S.lo.save();
                    S.lo.globalAlpha = i ? .16 - i * .03 : 0;
                    at(S.lo, x, y, A + turn + i * .22 * m, z, z, () => { S.lo.translate(SHAFT * .5, 0); arrow(S.lo, SHAFT, 6); });
                    S.lo.restore();
                }
                at(g, x - C * SHAFT * .5, y - N * SHAFT * .5, A + turn, z, z, () => { g.translate(SHAFT * .5, 0); arrow(g, SHAFT, 6); });
                return undefined;
            }
            if (!hit) {
                hit = true;
                S.hop(hx, hy, 1.2);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7, C * .5, N * .4);
                kick(S, c.dice, { h: 11, turn: .3 * m, dx: C * 10 });
                spray(S, X, Y, A + Math.PI, 1, 30, 460, 'steel');
                dust(S, X, Y, A + Math.PI, 1.1, 8, 190);
            }
            const jar = Math.exp(-s / 90) * Math.sin(s / 9) * .16, BREAK = 210, off = part(s, 640, 900);
            if (!snap && s >= BREAK) {
                snap = true;
                a1 = rnd(3, 5) * m;
                const x = X - C * SHAFT * .46, y = Y - N * SHAFT * .46;
                S.hop(x, y, .5);
                chips(S, x, y, A + Math.PI, 1.6, 22, 380, ['#e9d9b4', '#a5753f', ''], 5);
                spray(S, x, y, A + Math.PI, 1.5, 16, 300, 'paper');
            }
            g.save();
            g.globalAlpha = 1 - off;
            at(g, X, Y, A + (snap ? 0 : jar), 1, 1, () => { if (snap) {
                g.beginPath();
                g.moveTo(20, -30);
                g.lineTo(-SHAFT * .42, -30);
                for (let i = 0; i <= 6; i++)
                    g.lineTo(-SHAFT * (.46 + (i % 2 ? .05 : -.03)), -6 + i * 2);
                g.lineTo(-SHAFT * .42, 30);
                g.lineTo(20, 30);
                g.closePath();
                g.clip();
            } arrow(g, SHAFT, 6); });
            g.restore();
            if (snap) {
                const u = (s - BREAK) / 1000, x = X - C * (SHAFT * .7 + 190 * u), y = Y - N * SHAFT * .7 - 250 * u + 760 * u * u, q = part(s, 620, 880);
                g.save();
                g.globalAlpha = 1 - q;
                at(g, x, y, A + a1 * u * 2.4, 1, 1, () => { g.beginPath(); g.rect(-SHAFT * .4, -30, SHAFT * .62, 60); g.clip(); g.translate(SHAFT * .7, 0); arrow(g, SHAFT, 6); });
                g.restore();
            }
            return s < 900 ? undefined : false;
        });
    },
    'monk-mend'(c) {
        const { S } = c, POKE = [330, 520, 710], END = 1120;
        let cut = ([]), hit = false;
        const did = [false, false, false];
        carry(c, { trail: .5, hit: .3 });
        rig(c, END, ({ s, hx, hy, r }) => {
            var _a, _b;
            if (s < 0)
                return undefined;
            const g = S.lo;
            if (!hit) {
                hit = true;
                cut = rays(9, r * 2.3, r * 3.6);
                S.hop(hx, hy, 1.1);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6);
                dust(S, hx, hy, -Math.PI / 2, 2.4, 7, 170);
            }
            g.save();
            g.translate(hx, hy);
            g.lineCap = g.lineJoin = 'round';
            cut.forEach((k, i) => {
                const T = POKE[i % 3], low = Math.sin(k.a) > .55 ? .55 : 1, q = out(part(s, 0, 130), 2) * low * (1 - both(part(s, T + 20, T + 240)));
                if (q <= .01)
                    return;
                const warm = part(s, T, T + 70);
                for (const [w, col] of ([[7, 'rgba(24, 16, 26, .8)'], [2.6, warm ? '#fff0c4' : '#e9dcc6']])) {
                    trail(g, k.pts, q);
                    g.strokeStyle = col;
                    g.lineWidth = w * (.6 + .4 * q);
                    g.stroke();
                    if (q > k.fork) {
                        const j = k.pts[Math.floor(k.fork * 7)], z = Math.min(1, (q - k.fork) / (1 - k.fork)) * k.fl;
                        g.beginPath();
                        g.moveTo(j[0], j[1]);
                        g.lineTo(j[0] + Math.cos(k.fa) * z, j[1] + Math.sin(k.fa) * z);
                        g.lineWidth = w * .6;
                        g.stroke();
                    }
                }
            });
            g.restore();
            const a = S.w - hx < hx ? Math.PI - .42 : .42, m = Math.cos(a) > 0 ? 1 : -1, spot = ([[-m * r * 1.75, r * .25], [m * r * .5, -r * 1.75], [-m * r * 1.25, -r * 1.35]]);
            const i = s < POKE[0] + 90 ? 0 : s < POKE[1] + 90 ? 1 : 2, from = i ? spot[i - 1] : spot[0], T = POKE[i], go = i ? both(part(s, POKE[i - 1] + 90, T - 30)) : 1, x = hx + mix(from[0], spot[i][0], go), y = hy + mix(from[1], spot[i][1], go), lift = i ? 26 * Math.sin(part(s, POKE[i - 1] + 40, T) * Math.PI) : 0, back = s < POKE[0] ? (1 - out(part(s, 130, POKE[0]), 1.8)) * 360 + 1 : s > POKE[2] + 60 ? inn(part(s, POKE[2] + 60, END - 80), 1.6) * 460 : 0;
            if (s > 130)
                arm(S, x, y, a, 16, back + lift, { ext: TWO, thumb: .15 }, m);
            POKE.forEach((P0, j) => { var _a, _b; if (did[j] || s < P0)
                return; did[j] = true; const [px, py] = [hx + spot[j][0], hy + spot[j][1]]; S.hop(px, py, .55); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .2); spray(S, px, py, 0, Math.PI, 16, 230, 'heal'); if (j === 2) {
                kick(S, c.dice, { h: 9, turn: .12 });
                spray(S, hx, hy, -Math.PI / 2, 2.2, 26, 280, 'heal', { fall: 120 });
            } });
            return s < END ? undefined : false;
        });
    },
    'monk-strings'(c) {
        const { S } = c, SNAP = 260, END = 700;
        let snap = false;
        carry(c, { trail: .45, hit: .35 });
        rig(c, END, ({ s, z, X, Y, R }) => {
            var _a, _b;
            if (s < 0)
                return undefined;
            const g = S.lo, px = X, py = Math.max(30, Y - Math.max(R * .5, 54) - 62), a = Math.PI / 2, pull = snap ? 0 : both(part(z, -140, SNAP)), grip = part(z, SNAP - 60, SNAP), up = 22 * out(part(z, SNAP - 40, SNAP + 90), 2);
            if (!snap && z >= SNAP) {
                snap = true;
                S.hop(X, Y, 1.9);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1);
                c.dice.forEach((d) => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: rnd(16, 26), turn: rnd(-.6, .6), dx: rnd(-7, 7), early: 260 }); for (let i = 5; i--;)
                    S.spark(d.x, d.y - d.r * .6, rnd(-190, 190), rnd(-260, -20), 'necro', { life: rnd(.2, .5) }); });
                spray(S, px, py + 14, Math.PI / 2, 1.4, 22, 380, 'gold');
            }
            const n = c.dice.length;
            g.lineCap = 'round';
            c.dice.forEach((d, i) => {
                const u = n > 1 ? i / (n - 1) - .5 : 0, x0 = px + u * 34, y0 = py + 10 - up, q = out(part(s, 20 + i * 14, 210 + i * 14), 1.6), back = part(z, SNAP, SNAP + 170);
                if (q <= 0 || back >= 1)
                    return;
                const x1 = mix(x0, d.x, q), y1 = mix(y0, d.y - d.r * .3, q), L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, amp = snap ? 9 * (1 - back) : (1 - pull * .8) * 4.4, w = .2 + i * .013;
                const half = (A, B) => { g.beginPath(); for (let j = 0; j <= 16; j++) {
                    const v = mix(A, B, j / 16), o = Math.sin(v * Math.PI * (1 + i % 3)) * Math.sin(s * w) * amp;
                    g.lineTo(mix(x0, x1, v) + nx * o, mix(y0, y1, v) + ny * o);
                } };
                for (const [lw, col] of ([[4.2, 'rgba(40, 20, 46, .55)'], [1.5, mixed(pull)]])) {
                    g.strokeStyle = col;
                    g.lineWidth = lw;
                    g.globalAlpha = 1 - back;
                    if (snap) {
                        half(0, .5 * (1 - back));
                        g.stroke();
                        half(1 - .5 * (1 - back), 1);
                        g.stroke();
                    }
                    else {
                        half(0, 1);
                        g.stroke();
                    }
                }
                g.globalAlpha = 1;
            });
            const come = 1 - out(part(s, 0, 170), 1.8), go = inn(part(z, SNAP + 150, END - 60), 1.6);
            arm(S, px, py + 17 - up + (snap ? 0 : Math.sin(s / 13) * pull * 1.6), a, 17, (come + go) * 170, { ext: PALM.map((v) => mix(v, .04, grip)), spread: mix(1.05, 0, grip), thumb: 1 - grip });
            return undefined;
        });
    },
    'monk-wither'(c) {
        const { S } = c, END = 1180;
        let tx = 0, ty = 0, a = .5, m = 1, flakes = ([]), on = false;
        carry(c, { trail: .6, hit: .35 });
        rig(c, END + 700, ({ s, hx, fx, fy, X, Y, R }) => {
            if (s < 0)
                return undefined;
            const g = S.lo, TOUCH = 130;
            if (!on) {
                a = hx > S.w / 2 ? Math.PI - .5 : .5;
                m = Math.cos(a) > 0 ? 1 : -1;
                tx = clamp(fx, 60, S.w - 60);
                ty = fy;
                on = true;
                const G = 21, W = clamp(Math.max(R, 60) * 1.5, 120, 230), rows = Math.ceil(W / G);
                for (let j = -rows; j <= rows; j++)
                    for (let i = -rows; i <= rows; i++) {
                        const x = (i + (j % 2 ? .5 : 0)) * G * 1.12 + rnd(-3, 3), y = j * G * .92 + rnd(-3, 3), d = Math.hypot(x, y);
                        if (d > W * rnd(.82, 1.06) || y > W * .48)
                            continue;
                        const n = 5 + (i + j & 1), t0 = rnd(0, 6);
                        flakes.push({ x, y, r: G * .63, p: Array.from({ length: n }, (_, k) => { const b = t0 + k / n * TAU, q = G * rnd(.52, .72); return ([Math.cos(b) * q, Math.sin(b) * q * .94]); }), d: d / W, go: 430 + d / W * 250 + rnd(0, 100), w: rnd(-5, 5), tone: ['#cbb894', '#d8c8a6', '#bda983'][(i * i + j * 3 & 3) % 3] });
                    }
            }
            if (s > TOUCH)
                for (const f of flakes) {
                    const T = TOUCH + 10 + f.d * 210, q = out(part(s, T, T + 110), 1.6), fly = s - f.go;
                    if (q <= 0 || fly > 420)
                        continue;
                    const curl = part(s, T + 90, f.go), u = Math.max(0, fly) / 1000, x = tx + f.x + (260 * u + 900 * u * u) * m, y = ty + f.y - 60 * Math.sin(u * 5) - 90 * u, al = q * (1 - part(fly, 200, 420)), sq = 1 - .16 * curl - (fly > 0 ? .5 * Math.abs(Math.sin(u * 13 + f.w)) : 0);
                    if (al <= 0)
                        continue;
                    g.save();
                    g.globalAlpha = al;
                    if (curl > 0)
                        at(g, x + 1.5 + 2 * curl, y + 2 + 3 * curl, f.w * u, q, q * sq, () => { poly(g, f.p, true); g.fillStyle = 'rgba(20, 14, 12, .4)'; g.fill(); });
                    at(g, x, y - 2.4 * curl, f.w * u, q * (1 - .06 * curl), q * sq, () => { poly(g, f.p, true); ink(g, f.tone, 1.3, '#6d5a44'); g.beginPath(); g.moveTo(f.p[0][0] * .8, f.p[0][1] * .8); g.lineTo(f.p[1][0] * .8, f.p[1][1] * .8); g.strokeStyle = 'rgba(255, 246, 222, .7)'; g.lineWidth = 1.2 + curl; g.stroke(); });
                    g.restore();
                }
            if (s > 470 && s < 860 && Math.random() < .5)
                S.puff('dust', X + rnd(-R, R), Y + rnd(-R, R * .5), m * rnd(120, 260), rnd(-40, 10), 6, rnd(12, 24), rnd(.35, .6), { lo: true, a: .5 });
            const come = 1 - out(part(s, 0, TOUCH), 1.8), go = inn(part(s, 330, 570), 1.6);
            if (come + go < 1)
                arm(S, tx, ty, a, 17, (come + go) * 380, { ext: [1, 1, 1, .92], spread: .7, thumb: .6 }, m);
            return s < END ? undefined : false;
        });
    },
    'monk-iaido'(c) {
        const { S } = c, a = -.46, C = Math.cos(a), N = Math.sin(a), CLICK = 300, END = 700;
        let set = (null), open = false, click = false;
        carry(c, { trail: .2, hit: .3 });
        rig(c, END + 300, ({ s, z, fx, fy }) => {
            var _a, _b, _c, _d;
            if (s < 0 || z < -170)
                return undefined;
            if (!set)
                set = [fx, fy];
            const u = z + 170, [cx, cy] = set, g = S.hi, L = Math.hypot(S.w, S.h) * .62, q = part(u, 0, 60);
            if (u < CLICK) {
                const al = u < 60 ? 1 : mix(.75, .4, part(u, 60, CLICK));
                g.lineCap = 'round';
                for (const [w, col] of ([[5 * (1 - part(u, 40, 170)), 'rgba(214, 232, 250, .5)'], [1.5, `rgba(250, 252, 255, ${al})`]])) {
                    if (w <= .1)
                        continue;
                    g.beginPath();
                    g.moveTo(cx - C * L, cy - N * L);
                    g.lineTo(cx - C * L + C * L * 2 * q, cy - N * L + N * L * 2 * q);
                    g.strokeStyle = col;
                    g.lineWidth = w;
                    g.stroke();
                }
            }
            const kx = clamp(cx + Math.min(S.w * .3, 150), 90, S.w - 70), ky = clamp(cy - Math.min(S.h * .3, 120), 40, S.h), show = both(part(u, 70, 170)) * (1 - part(u, 640, 800)), go = inn(part(u, 170, CLICK), 1.8);
            if (show > 0) {
                g.save();
                g.globalAlpha = show;
                at(g, kx, ky, Math.PI - .32, 1, 1, () => { const K = 104, d = (1 - go) * K * .5; g.save(); g.translate(-K * .25 - d + (u > CLICK ? jolt(u, CLICK, 60, 12) * 2 : 0), 0); katana(g, K, 4.6); g.restore(); g.beginPath(); g.roundRect(-K * .19, -5.6, K * 1.02, 11.2, 5); ink(g, wash(g, 0, -6, 0, 6, ['#5b2f3e', '#3a1b28', '#23101a']), 1.7, DARK); g.beginPath(); g.roundRect(-K * .19, -6.6, 8, 13.2, 2.4); ink(g, '#d8b56a', 1.4, DARK); });
                g.restore();
            }
            if (!click && u >= CLICK) {
                click = true;
                spray(S, kx, ky, 0, Math.PI, 9, 150, 'gold');
            }
            if (u < CLICK)
                return undefined;
            const v = u - CLICK, wide = 10 * out(part(v, 0, 70), 2) * (1 - both(part(v, 210, 470)));
            if (!open) {
                open = true;
                S.hop(cx, cy, 1.5);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .85, C * .3, N * .3);
                for (const d of S.all) {
                    const side = (d.x - cx) * -N + (d.y - cy) * C > 0 ? 1 : -1;
                    (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 7, dx: -N * side * 11, dy: C * side * 9, turn: side * .12, early: 260 });
                }
                for (let i = 44; i--;) {
                    const o = rnd(-.8, .8) * L, side = i % 2 ? 1 : -1, V = rnd(60, 380);
                    S.spark(cx + C * o, cy + N * o, -N * side * V + C * rnd(-60, 60), C * side * V, 'steel', { life: rnd(.18, .5) });
                }
            }
            if (wide > .2) {
                const h = S.lo;
                h.save();
                at(h, cx, cy, a, 1, 1, () => { h.beginPath(); h.moveTo(-L, 0); h.quadraticCurveTo(0, -wide * 2, L, 0); h.quadraticCurveTo(0, wide * 2, -L, 0); h.closePath(); h.fillStyle = 'rgba(14, 10, 20, .9)'; h.fill(); for (const m of [-1, 1]) {
                    h.beginPath();
                    h.moveTo(-L, 0);
                    h.quadraticCurveTo(0, m * wide * 2, L, 0);
                    h.strokeStyle = m < 0 ? '#ffffff' : 'rgba(206, 224, 246, .8)';
                    h.lineWidth = 1.8;
                    h.stroke();
                } });
                h.restore();
            }
            return v < 480 ? undefined : false;
        });
    },
};
const mixed = (q) => `rgb(${Math.round(mix(196, 255, q))}, ${Math.round(mix(160, 236, q))}, ${Math.round(mix(190, 206, q))})`;
const DEEDS = {
    'deflect-missiles'(S, { dice }) {
        let on = 0, hit = false, grab = false;
        const HIT = 330, STOP = 470, OFF = 800, END = 1120, a = .9, C = Math.cos(a), N = Math.sin(a), L = 118;
        S.run((t) => {
            var _a, _b, _c, _d;
            const b0 = bed(S, dice);
            if (!on) {
                if (b0.ms <= 250)
                    on = t || 1;
                else
                    return t > 4000 ? false : undefined;
            }
            const s = t - on;
            if (s > END)
                return false;
            const g = S.hi, m = { x: b0.X, y: b0.Y }, { R } = b0, far = reach(m.x, m.y, a, L), gap = R + 5;
            const d = s < HIT ? gap + 34 + (1 - part(s, 0, HIT)) * far : gap + 34 * (1 - out(part(s, HIT, STOP), 2.2)), away = inn(part(s, OFF, END - 40), 1.7), b = a + Math.PI / 2 + .16, bx = Math.cos(b), by = Math.sin(b), w = away * 420, jar = s > STOP ? Math.sin((s - STOP) / 8) * .05 * Math.exp(-(s - STOP) / 130) : 0;
            const x = m.x - C * d - bx * w, y = m.y - N * d - by * w, hold = gap + 34 + L * .52, hx = m.x - C * hold - bx * w, hy = m.y - N * hold - by * w;
            if (s < HIT)
                for (let i = 1; i < 7; i++) {
                    g.beginPath();
                    g.moveTo(x - C * (L + i * 16), y - N * (L + i * 16));
                    g.lineTo(x - C * (L + i * 16 + 15), y - N * (L + i * 16 + 15));
                    g.strokeStyle = `rgba(255, 246, 226, ${.42 * (1 - i / 7)})`;
                    g.lineWidth = 3;
                    g.stroke();
                }
            at(g, x, y, a + jar, 1, 1, () => arrow(g, L, 6.4));
            const come = 1 - out(part(s, HIT - 210, HIT), 1.7);
            if (s > HIT - 210) {
                const o = grab ? .06 : .75;
                arm(S, hx + bx * 13, hy + by * 13, b, 17, come * 330, { ext: [o, o, o, o], spread: .1, thumb: grab ? 0 : .8 });
            }
            if (!grab && s >= HIT) {
                grab = true;
                S.hop(hx, hy, .8);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .4, C * .3, N * .3);
                spray(S, hx, hy, a, .5, 22, 360, 'paper');
                dust(S, hx, hy, a, .7, 6, 200);
            }
            if (grab && s < STOP && Math.random() < .7)
                S.spark(hx, hy, C * rnd(60, 260) + rnd(-50, 50), N * rnd(60, 260) + rnd(-50, 50), 'gold', { life: rnd(.15, .35) });
            if (!hit && s >= STOP - 60) {
                hit = true;
                for (const e of dice)
                    if (lies(e))
                        (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, e.die, { h: 3, turn: .05, dx: C * 3 });
                for (let i = 5; i--;)
                    S.puff('dust', m.x - C * gap, m.y - N * gap, C * rnd(60, 160) + rnd(-50, 50), N * rnd(40, 120) + rnd(-50, 50), 5, rnd(12, 22), rnd(.2, .4), { a: .5 });
            }
            return undefined;
        });
    },
};
export const deed = (S, o) => { var _a; return (o.dice.length ? (_a = DEEDS[o.e.of]) === null || _a === void 0 ? void 0 : _a.call(DEEDS, S, o) : undefined); };
export const LESS = Object.keys(DEEDS);
export const GIFTS = {
    'focused-aim'(S, d) {
        const m = d.x > S.w / 2 ? -1 : 1, a = m > 0 ? .2 : Math.PI - .2, C = Math.cos(a), N = Math.sin(a), IN = 230, HIT = 470, GAP = 22, END = 760;
        let hit = false;
        const s = 17;
        let X = d.x, Y = d.y;
        S.run((t) => {
            var _a, _b, _c, _d;
            if (t > END)
                return false;
            if (!hit) {
                X = d.x;
                Y = d.y;
            }
            const come = (1 - out(part(t, 0, IN), 2)) * 320, tense = both(part(t, IN, HIT - 50)), jab = inn(part(t, HIT - 34, HIT), 1.4), home = inn(part(t, HIT + 110, END), 1.5) * 440;
            const back = come + home + GAP * (1 - jab) + 5 * tense * (1 - part(t, HIT - 34, HIT)) - (hit ? 7 * (1 - part(t, HIT, HIT + 110)) : 0), sh = Math.sin(t / 7) * .8 * tense * (hit ? 0 : 1), x = X - C * d.r * .96, y = Y - N * d.r * .96 + sh;
            arm(S, x, y, a, s, back, {}, m);
            if (!hit && t >= HIT) {
                hit = true;
                if (d.die.state === 'rest')
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 17, turn: .6 * m, dx: C * 12, dy: -N * 6 });
                S.hop(X, Y, 1.4);
                (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.thud) === null || _d === void 0 ? void 0 : _d.call(_c, .8, C * .6, 0);
                for (let i = 34; i--;) {
                    const b = a + rnd(-.8, .8), v = rnd(110, 560);
                    S.spark(x, y, Math.cos(b) * v, Math.sin(b) * v, i % 3 ? 'gold' : 'paper', { life: rnd(.2, .5) });
                }
                for (let i = 7; i--;) {
                    const b = a + rnd(-.9, .9), v = rnd(140, 420);
                    S.puff('dust', x, y, Math.cos(b) * v, Math.sin(b) * v, 6, rnd(16, 32), rnd(.2, .42), { a: .6 });
                }
            }
            const q = part(t, HIT, HIT + 170);
            if (q > 0 && q < 1) {
                const R = d.r * (1 + 1.1 * out(q, 2));
                S.lo.beginPath();
                S.lo.arc(X, Y, R, a - .8, a + .8);
                S.lo.lineCap = 'round';
                S.lo.strokeStyle = `rgba(255, 246, 226, ${.75 * (1 - q)})`;
                S.lo.lineWidth = 5 * (1 - q) + 1;
                S.lo.stroke();
            }
            return undefined;
        });
    },
};
export const BOOK = { 'deflect-missiles-throw': ['monk-throw'], 'quickened-healing': ['monk-mend'], 'quivering-palm-end': ['monk-strings'], 'touch-of-the-long-death': ['monk-wither'], 'deft-strike': ['monk-iaido'] };
