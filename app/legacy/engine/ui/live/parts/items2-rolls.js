// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/items2-rolls.js
import { carry } from '../../roll-fx/forms.js';
import { crack } from '../../roll-fx/draw.js';
import { burst, lies, rig } from './cleric-rolls.js';
import { chips, dust, heap, kick } from './maneuvers-rolls.js';
import { at, beam, both, clamp, ink, inn, METAL, mix, needle, out, part, poly, rnd, rock, roundel, sword, TAU } from './items2-draw.js';
import { d20, jolt } from './fighter-draw.js';
import { stay } from './items2-kit.js';
const once = () => { const did = new Set(); return (id, ok, f) => { if (ok && !did.has(id)) {
    did.add(id);
    f();
} }; };
const tint = (S, l, q, a, b) => { var _a, _b; for (const d of l)
    if (lies(d))
        (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.skin) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, q > .01 ? { a, b, p: 4, k: .7 * q, g: .6 * q } : null); };
const WARM = [[.72, .2, .06], [1, .78, .4]], GLOOM = ['necro', '40, 28, 58'];
const each = (n, dt, f) => { for (let i = Math.floor(n * dt + Math.random()); i-- > 0;)
    f(); };
export const FORMS = {
    'items2-beans'(c) {
        const { S } = c, do1 = once(), LEFT = 260, STEP = 170, LAST = 1700;
        carry(c, { trail: .15, hit: .2 });
        const B = Array.from({ length: 7 }, (_, i) => ({ a: i === 6 ? .5 : i / 6 * TAU + .4 + rnd(-.2, .2), d: i === 6 ? .9 : rnd(1.05, 1.35), z: i === 6 ? 1.75 : rnd(.85, 1.15), sp: rnd(-1, 1), T: i === 6 ? LEFT + 6 * STEP + 330 : LEFT + i * STEP })), C = ['#c65a3a', '#8f2f22', '#551614'];
        rig(c, LAST + 500, ({ dt, s, X, Y, R, r }) => {
            const g = S.hi;
            for (const [i, b] of B.entries()) {
                const go = out(part(s, -480 + i * 26, 60 + i * 20), 1.7), tx = clamp(X + Math.cos(b.a) * (R * b.d + 14), 26, S.w - 26), ty = Math.max(30, Y + Math.sin(b.a) * (Math.min(R, S.w * .3) * b.d + 10) * .82), x = mix(-50, tx, go), y = mix(ty - 110 + i * 14, ty, go) - Math.abs(Math.sin(go * Math.PI * 3)) * 34 * (1 - go), z = clamp(r * .3, 8, 13) * b.z, hot = inn(part(s, b.T - 330, b.T), 1.6);
                if (go > 0 && s < b.T) {
                    const sw = 1 + .22 * hot + .05 * hot * Math.sin(s / 9);
                    S.light(S.lo, x, y, z * 3.4, .5 * hot, '255, 132, 48');
                    at(g, x, y, go * 13 * (i % 2 ? 1 : -1) + b.a, sw, sw, () => { g.beginPath(); g.moveTo(-z, -z * .1); g.bezierCurveTo(-z, -z * .95, z, -z * .95, z, -z * .1); g.bezierCurveTo(z, z * .75, z * .35, z * .62, 0, z * .34); g.bezierCurveTo(-z * .35, z * .62, -z, z * .75, -z, -z * .1); ink(g, C[1], 1.8); g.beginPath(); g.ellipse(-z * .25, -z * .42, z * .45, z * .16, -.2, 0, TAU); g.fillStyle = C[0]; g.fill(); g.globalAlpha = hot; g.beginPath(); g.ellipse(0, -z * .1, z * .7, z * .42, 0, 0, TAU); g.fillStyle = '#ffb24a'; g.fill(); g.globalAlpha = 1; });
                    if (hot > .1)
                        each(40 * hot, dt, () => S.puff('fog', x, y - z * .6, rnd(-16, 16), rnd(-90, -40), 3, rnd(7, 13), rnd(.25, .5), { a: .5 }));
                }
                do1(i, s >= b.T, () => {
                    var _a, _b;
                    const big = i === 6 ? 1 : .42;
                    S.hop(tx, ty, .8 + big);
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .25 + .8 * big);
                    for (const d of c.dice) {
                        const h = Math.hypot(d.x - tx, d.y - ty) || 1, near = clamp(1.5 - h / (R + 40), .2, 1);
                        kick(S, [d], { h: 8 + 26 * big * near, dx: (d.x - tx) / h * 14 * big, dy: (d.y - ty) / h * 9 * big, turn: rnd(-.4, .4) * big });
                    }
                    for (let k = Math.round(9 + 22 * big); k--;) {
                        const a = rnd(0, TAU), v = rnd(60, 180 + 330 * big);
                        S.puff('fire', tx, ty, Math.cos(a) * v, Math.sin(a) * v - 30, 7, rnd(14, 24 + 32 * big), rnd(.3, .62), { add: k % 3 > 0, drag: 4 });
                    }
                    for (let k = Math.round(4 + 9 * big); k--;)
                        S.puff('dust', tx, ty, rnd(-160, 160) * (big + .3), rnd(-120, 60) * (big + .3), 9, rnd(20, 34 + 24 * big), rnd(.5, .95), { a: .7, lo: k % 2 > 0 });
                    for (let k = 7; k--;)
                        S.shard(tx, ty, rnd(-1, 1) * 330 * (big + .4), rnd(-1, 1) * 260 * (big + .4), rnd(2, 4.6), C);
                    burst(S, tx, ty, Math.round(10 + 26 * big), 0, Math.PI, 340 + 380 * big, 'fire', { life: rnd(.3, .7) });
                    S.run((t) => { const q = part(t, 0, 240 + 160 * big); if (q >= 1)
                        return false; S.light(S.lo, tx, ty, 60 + 130 * big, .75 * (1 - q) ** 1.6, '255, 150, 60'); return undefined; });
                });
            }
        });
    },
    'items2-geyser'(c) {
        const { S } = c, do1 = once(), ON = [-190, 0], OFF = [1080, 1420], END = 1900;
        let a0 = 0, m = 0;
        carry(c, { trail: .1, hit: .4 });
        rig(c, END, ({ dt, s, X, Y, r }) => {
            if (!m) {
                m = X > S.w / 2 ? 1 : -1;
                a0 = m > 0 ? 0 : Math.PI;
            }
            const p = heap(c.dice), press = stay(s, ON[1] - 20, ON[1] + 90, OFF[0], OFF[1]), W = clamp(r * .62, 16, 26), hx = p.X - m * r * .8, hy = p.Y + r * .12, ex = m > 0 ? -40 : S.w + 40, ey = Y + 92, q = inn(part(s, ...ON), 1.2), low = inn(part(s, ...OFF), 1.5);
            const way = (u) => ([mix(ex, hx, u), mix(ey, hy, u) - Math.sin(u * Math.PI) * 62 * (1 - low * .6) + low * low * 60 * u]), head = q * (1 - low), n = 26;
            if (head > .02)
                for (const [k, col, wob] of ([[1.22, 'rgba(28, 92, 134, .9)', 0], [1, '#3f9cc8', 1], [.66, '#86d2ee', 2], [.26, 'rgba(244, 253, 255, .95)', 3]])) {
                    const up = ([]), lo = ([]);
                    for (let i = 0; i <= n; i++) {
                        const u = i / n * head, [x, y] = way(u), [x1, y1] = way(Math.min(1, u + .02)), a = Math.atan2(y1 - y, x1 - x), w = W * k * (.72 + .28 * u) * (1 - .5 * low) * (i === n && head < 1 ? .5 : 1) + Math.sin(u * 21 - s / 38 + wob * 1.7) * W * .11 + Math.sin(u * 37 - s / 23 + wob) * W * .05;
                        up.push([x + Math.sin(a) * w, y - Math.cos(a) * w]);
                        lo.unshift([x - Math.sin(a) * w, y + Math.cos(a) * w]);
                    }
                    poly(S.lo, [...up, ...lo], true);
                    S.lo.fillStyle = col;
                    S.lo.fill();
                    if (head < 1 && low <= 0) {
                        const [x, y] = way(head);
                        S.lo.beginPath();
                        S.lo.arc(x, y, W * k * .95, 0, TAU);
                        S.lo.fill();
                    }
                }
            if (q > 0 && low < .8)
                each(60, dt, () => { const [x, y] = way(rnd(.05, 1) * head); S.dot('d', x, y - W * .6, m * rnd(60, 260), rnd(-120, 40), { c: ['#dff6ff', '#5fb6dc'], r: rnd(1.2, 3.2), vz: rnd(40, 200), life: rnd(.3, .6) }); });
            if (press > .1) {
                each(150 * press, dt, () => { const a = a0 + Math.PI + (Math.random() < .5 ? 1 : -1) * rnd(.7, 1.9), v = rnd(160, 460) * press; S.dot('d', hx, hy, Math.cos(a) * v, Math.sin(a) * v, { c: ['#eefbff', '#62bade'], r: rnd(1.4, 4.6), vz: rnd(80, 340), life: rnd(.35, .75) }); });
                each(46 * press, dt, () => { const a = a0 + Math.PI + rnd(-1.7, 1.7); S.puff('water', hx, hy, Math.cos(a) * rnd(40, 200), Math.sin(a) * rnd(40, 200), W * .5, rnd(16, 32), rnd(.22, .42), { a: .7 }); });
            }
            do1('hit', s >= ON[1], () => { var _a, _b; S.hop(hx, hy, 1.5); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1, m * .8); kick(S, c.dice, { h: 9, dx: m * 40, dy: -5, turn: m * .3, dur: .95 }); for (let i = 34; i--;) {
                const a = a0 + Math.PI + rnd(-1.5, 1.5), v = rnd(140, 620);
                S.dot('d', hx, hy, Math.cos(a) * v, Math.sin(a) * v, { c: ['#ffffff', '#6cc3e6'], r: rnd(1.6, 5.4), vz: rnd(120, 460), life: rnd(.4, .9) });
            } });
            [330, 640].forEach((T) => do1(T, s >= T, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .4, m * .5); S.hop(hx, hy, .7); }));
            do1('off', s >= OFF[1], () => { for (let i = 14; i--;)
                S.dot('d', p.X + rnd(-60, 60), p.Y + rnd(-10, 50), rnd(-30, 30), rnd(-10, 30), { c: ['#eefbff', '#62bade'], r: rnd(1.5, 3.6), vz: rnd(20, 120), life: rnd(.3, .5) }); });
        });
    },
    'items2-dawn'(c) {
        const { S } = c, do1 = once(), CUT = [30, 230], HOLD = 900, END = 1650, A0 = -2.5, A1 = .62;
        carry(c, { trail: .1, hit: .3 });
        rig(c, END, ({ dt, s, X, Y, r }) => {
            const p = heap(c.dice), L = Math.max(r * 4.6, 150), q = inn(part(s, ...CUT), 1.4), a = mix(A0, A1, q) + .02 * jolt(s, CUT[1], 90, 20), come = out(part(s, -330, -20), 1.8), stuck = s > CUT[1], cx = stuck ? p.X : X, cy = stuck ? p.Y : Y, bx = cx - Math.cos(A1) * L * .5 - (1 - come) * 170, by = cy - Math.sin(A1) * L * .5 - (1 - come) * 90, die = part(s, HOLD, HOLD + 420), burn = part(s, CUT[1], HOLD);
            if (s > -420 && s < CUT[1] + 200)
                each(46, dt, () => { const b = rnd(0, TAU); S.puff('necro', p.X + Math.cos(b) * r * rnd(.7, 1.35), p.Y + Math.sin(b) * r * rnd(.6, 1.15), -Math.sin(b) * 46, Math.cos(b) * 40 - 14, 8, rnd(20, 34), rnd(.5, .8), { a: .8, lo: Math.random() < .6 }); });
            if (s >= CUT[1] && burn < 1) {
                each(70 * (1 - burn), dt, () => { const u = rnd(-.5, .5) * L * .9; S.puff(Math.random() < .5 ? 'rad' : 'necro', cx + Math.cos(A1) * u, cy + Math.sin(A1) * u, rnd(-70, 70), rnd(-150, -40), 8, rnd(14, 26), rnd(.3, .6), { a: .7 }); });
                each(60 * (1 - burn), dt, () => { const u = rnd(-.5, .5) * L * .9; S.spark(cx + Math.cos(A1) * u, cy + Math.sin(A1) * u, rnd(-60, 60), rnd(-190, -40), 'rad', { life: rnd(.4, .9), fall: -60 }); });
            }
            if (come > 0 && die < 1) {
                S.light(S.lo, cx, cy, L * 1.1, .5 * come * (1 - die) * (.4 + .6 * q), '255, 218, 130');
                if (q > 0 && q < 1) {
                    S.lo.beginPath();
                    S.lo.moveTo(bx, by);
                    for (let i = 0; i <= 14; i++) {
                        const b = mix(mix(A0, A1, Math.max(0, q - .4)), a, i / 14);
                        S.lo.lineTo(bx + Math.cos(b) * L, by + Math.sin(b) * L);
                    }
                    S.lo.closePath();
                    S.lo.fillStyle = 'rgba(255, 226, 150, .12)';
                    S.lo.fill();
                }
                at(S.hi, bx, by, a, 1, 1, () => { S.hi.save(); S.hi.beginPath(); S.hi.rect(L * inn(die, 1.2) - 4, -90, L * 1.2, 180); S.hi.clip(); beam(S.hi, L, clamp(r * .16, 4.4, 7), s); S.hi.restore(); S.hi.globalAlpha = 1 - part(die, .6, 1); S.hi.beginPath(); S.hi.roundRect(-30, -4.4, 26, 8.8, 3); ink(S.hi, roundel(S.hi, 4.4, METAL.gold), 1.6); S.hi.beginPath(); S.hi.roundRect(-6, -12, 7, 24, 3); ink(S.hi, roundel(S.hi, 12, METAL.gold), 1.6); S.hi.globalAlpha = 1; });
            }
            tint(S, c.dice, stay(s, CUT[1], CUT[1] + 180, HOLD, END - 100), [.8, .5, .12], [1, .93, .66]);
            do1('cut', s >= mix(CUT[0], CUT[1], .82), () => { var _a, _b; S.hop(X, Y, 1.5); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .9, .5); kick(S, c.dice, { h: 16, dx: Math.cos(A1) * 14, dy: Math.sin(A1) * 10, turn: .35 }); burst(S, X, Y, 46, A1, .5, 720, 'rad', { life: rnd(.25, .6) }); burst(S, X, Y, 18, A1 + Math.PI, .8, 380, 'rad', { life: rnd(.25, .5) }); for (let i = 12; i--;) {
                const b = A1 + (i % 2 ? 1 : -1) * Math.PI / 2 + rnd(-.5, .5), v = rnd(120, 320);
                S.puff(GLOOM[0], X, Y, Math.cos(b) * v, Math.sin(b) * v, 12, rnd(24, 40), rnd(.4, .7), { a: .8 });
            } });
        });
    },
    'items2-daylight'(c) {
        const { S } = c, do1 = once(), SHUT = [1450, 1800], END = 1900;
        carry(c, { trail: .1, hit: .3 });
        const M = Array.from({ length: 26 }, () => ({ u: rnd(0, 1), v: rnd(-1, 1), r: rnd(.7, 2), p: rnd(0, 9), w: rnd(.5, 1.4) }));
        rig(c, END, ({ dt, s, X, Y, r }) => {
            const p = heap(c.dice), come = both(part(s, -560, 120)), sy = s < 120 ? 0 : 1, shut = inn(part(s, ...SHUT), 1.5), W = r * 1.75 * (1 - shut), x = mix(S.w + 90, sy ? mix(X, p.X, part(s, 120, 420)) : X, come), y = mix(Y - 60, sy ? mix(Y, p.Y, part(s, 120, 420)) : Y, come) + r * .35, top = -40, sx = x + (y - top) * .42, hot = stay(s, 120, 460, SHUT[0], END);
            if (W > 1 && come > 0)
                for (const g of [S.lo, S.hi]) {
                    const up = g === S.hi, al = up ? .1 + .06 * hot : .3 + .16 * hot;
                    g.save();
                    g.globalCompositeOperation = 'lighter';
                    for (let i = 0; i < 7; i++) {
                        const k = 1.34 - i * .11, a = .1 + i * .022;
                        const l = g.createLinearGradient(0, top, 0, y);
                        l.addColorStop(0, `rgba(255, 240, 190, ${al * a * .5})`);
                        l.addColorStop(1, `rgba(255, 222, 140, ${al * a})`);
                        g.beginPath();
                        g.moveTo(sx - W * .42 * k, top);
                        g.lineTo(sx + W * .42 * k, top);
                        g.lineTo(x + W * k * .8, y);
                        g.ellipse(x, y, W * k * .8, W * .4 * k, 0, 0, Math.PI);
                        g.closePath();
                        g.fillStyle = l;
                        g.fill();
                    }
                    if (!up)
                        at(g, x, y, 0, 1, .5, () => { const l = g.createRadialGradient(0, 0, 0, 0, 0, W * 1.4); l.addColorStop(0, `rgba(255, 238, 186, ${al * 1.5})`); l.addColorStop(.5, `rgba(255, 226, 150, ${al})`); l.addColorStop(1, 'rgba(255, 214, 120, 0)'); g.fillStyle = l; g.fillRect(-W * 1.4, -W * 1.4, W * 2.8, W * 2.8); });
                    g.restore();
                    if (up)
                        for (const o of M) {
                            const u = (o.u + s / 5200 * o.w + 1) % 1, mx = mix(sx, x, u) + o.v * W * (.4 + .5 * u) + Math.sin(s / 260 + o.p) * 5, my = mix(top, y, u);
                            g.globalAlpha = (1 - shut) * come * Math.sin(u * Math.PI) * .85;
                            g.beginPath();
                            g.arc(mx, my, o.r, 0, TAU);
                            g.fillStyle = '#fff6d4';
                            g.fill();
                        }
                    g.globalAlpha = 1;
                }
            if (s > 90 && s < SHUT[0]) {
                const h = 1 - part(s, 500, SHUT[0]);
                each(24 + 70 * h, dt, () => { const b = rnd(0, TAU); S.puff('necro', p.X + Math.cos(b) * r * .7, p.Y + Math.sin(b) * r * .6, Math.cos(b) * rnd(20, 90), rnd(-190, -70), 7, rnd(18, 34), rnd(.4, .75), { a: .85 * (.35 + .65 * h) }); });
                each(34, dt, () => { const b = rnd(0, TAU); S.spark(p.X + Math.cos(b) * r * .8, p.Y + Math.sin(b) * r * .8, Math.cos(b) * 60, rnd(-150, -50), 'rad', { life: rnd(.4, .8), fall: -50 }); });
            }
            tint(S, c.dice, hot, [.85, .52, .14], [1, .95, .72]);
            do1('on', s >= 120, () => { var _a, _b; S.hop(X, Y, .8); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .35); kick(S, c.dice, { h: 7, turn: .2 }); });
            [520, 860, 1160].forEach((T) => do1(T, s >= T, () => kick(S, c.dice, { h: 5, turn: rnd(-.16, .16), dx: rnd(-5, 5) })));
        });
    },
    'items2-headsman'(c) {
        const { S } = c, do1 = once(), GO = [-60, 620], END = 1500;
        carry(c, { trail: .1, hit: .35 });
        const cut = new Set();
        rig(c, END, ({ dt, s, X, Y, R, r }) => {
            var _a, _b;
            const L = S.w * 1.15 + 120, b = clamp(r * .5, 13, 20), q = part(s, ...GO), u = q < .5 ? inn(q * 2, 1.25) / 2 : .5 + out((q - .5) * 2, 1.05) / 2, tip = mix(-60, S.w + L + 160, u), A = -.13, yy = (x) => Y + (x - X) * Math.tan(A), heal = part(s, GO[1], END);
            if (s > GO[0] && heal < 1) {
                const x1 = Math.min(S.w + 10, tip), g = S.lo;
                if (x1 > 0) {
                    g.save();
                    g.lineCap = 'round';
                    for (const [w, col, dy] of ([[5.5, 'rgba(8, 5, 13, .75)', 0], [1.8, 'rgba(255, 246, 226, .7)', 3.2]])) {
                        g.beginPath();
                        g.moveTo(mix(-10, X, heal), yy(mix(-10, X, heal)) + dy);
                        g.lineTo(mix(x1, X, heal), yy(mix(x1, X, heal)) + dy);
                        g.strokeStyle = col;
                        g.lineWidth = w * (1 - heal);
                        g.stroke();
                    }
                    g.restore();
                }
            }
            if (q > 0 && q < 1) {
                const x = tip - Math.cos(A) * L, y = yy(tip) - Math.sin(A) * L;
                S.hi.save();
                S.hi.globalAlpha = .28;
                at(S.hi, x + 8, y + 26, A, 1, 1, () => { poly(S.hi, [[0, -b], [L, 0], [0, b]], true); S.hi.fillStyle = '#05030a'; S.hi.fill(); });
                S.hi.restore();
                at(S.hi, x, y, A, 1, 1, () => sword(S.hi, L, b, METAL.gold, '#4a1c1c'));
                each(120, dt, () => { const z = Math.min(S.w, tip) * rnd(.6, 1); S.spark(z, yy(z), rnd(80, 420), rnd(-120, 90), 'steel', { life: rnd(.2, .45) }); });
            }
            for (const d of c.dice)
                if (!cut.has(d) && s > GO[0] && tip >= d.x - d.r) {
                    cut.add(d);
                    const up = d.y < yy(d.x) ? -1 : 1, far = clamp(1.25 - Math.abs(d.y - yy(d.x)) / (r * 3), .35, 1);
                    kick(S, [d], { h: 16, dy: up * (b + 26) * far, dx: 12, turn: up * -.6, dur: .74 });
                    S.hop(d.x, d.y, 1);
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .35, .5);
                    burst(S, d.x, yy(d.x), 14, A, .5, 620, 'steel', { life: rnd(.2, .45) });
                }
            do1('end', s >= GO[1], () => { var _a, _b; S.hop(X, Y, 1.2); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .9); dust(S, X, Y + R * .3, 0, Math.PI, 10, 240, 26); });
        });
    },
    'items2-stitch'(c) {
        const { S } = c, do1 = once(), N = 5, T0 = 160, DT = 250, KNOT = T0 + N * DT, END = KNOT + 760;
        carry(c, { trail: .1, hit: .25 });
        rig(c, END, ({ s, r }) => {
            const p = heap(c.dice), W = Math.max(r * 1.7, 54), cy = p.Y - r * 1.55 - 8, g = S.hi, open = out(part(s, -180, 40), 1.6), bow = (u) => Math.sin(u * Math.PI * 1.7 + .4) * 5 - (u - .5) * 22, X = (u) => p.X + (u - .5) * 2 * W, at0 = (i) => (i + .5) / N, off = part(s, KNOT + 330, END), tight = (u) => { let z = 1; for (let i = 0; i < N; i++)
                z = Math.min(z, 1 - .93 * out(part(s, T0 + i * DT + 150, T0 + i * DT + 240), 2) * clamp(1.35 - Math.abs(u - at0(i)) * N * .72)); return z; };
            if (off >= 1)
                return;
            const n = 34, half = (u) => 7.4 * open * Math.sin(u * Math.PI) ** .5 * (1 + .3 * Math.sin(u * 47) * Math.sin(u * 19)) * tight(u) * (1 - out(part(s, KNOT, KNOT + 200), 2));
            const up = Array.from({ length: n + 1 }, (_, i) => ([X(i / n), cy + bow(i / n) - half(i / n)])), lo = Array.from({ length: n + 1 }, (_, i) => ([X(1 - i / n), cy + bow(1 - i / n) + half(1 - i / n)]));
            g.save();
            g.globalAlpha = 1 - off;
            poly(g, [...up, ...lo], true);
            const l = g.createLinearGradient(0, cy - 14, 0, cy + 8);
            l.addColorStop(0, '#1a070c');
            l.addColorStop(1, '#6e1d22');
            g.fillStyle = l;
            g.fill();
            g.lineJoin = 'round';
            g.strokeStyle = 'rgba(196, 176, 208, .7)';
            g.lineWidth = 1.5;
            g.stroke();
            g.lineCap = 'round';
            const H = 13;
            for (let i = 0; i < N; i++) {
                const q = part(s, T0 + i * DT, T0 + i * DT + 200);
                if (q <= 0)
                    continue;
                const u = at0(i), x = X(u), y = cy + bow(u), h = mix(H + 4, H * .78, part(q, .6, 1));
                g.beginPath();
                g.moveTo(x - 5, y - h);
                g.lineTo(mix(x - 5, x + 5, q), mix(y - h, y + h, Math.min(1, q * 1.5)));
                g.strokeStyle = 'rgba(40, 22, 14, .55)';
                g.lineWidth = 4;
                g.stroke();
                g.strokeStyle = '#ffe9bf';
                g.lineWidth = 2.2;
                g.stroke();
            }
            const i = Math.floor((s - T0) / DT), f = ((s - T0) / DT) % 1;
            let nx = X(1.25), ny = cy - 30, na = .9;
            if (s < T0) {
                const q = out(part(s, -260, T0), 1.6);
                nx = mix(-60, X(at0(0)) - 5, q);
                ny = mix(cy - 120, cy + bow(at0(0)) - H - 4, q);
                na = 1.2;
            }
            else if (i < N) {
                const u = at0(i), u2 = at0(Math.min(N - 1, i + 1)), dn = part(f, 0, .42), over = part(f, .42, 1);
                nx = f < .42 ? mix(X(u) - 5, X(u) + 5, dn) : mix(X(u) + 5, X(u2) - 5 + (i === N - 1 ? 34 : 0), over);
                ny = f < .42 ? mix(cy + bow(u) - H, cy + bow(u) + H + 5, both(dn)) : mix(cy + bow(u) + H + 5, cy + bow(u2) - H, both(over)) - Math.sin(over * Math.PI) * 14;
                na = f < .42 ? 1.25 : mix(1.25, -1.1, Math.sin(over * Math.PI));
            }
            else {
                const q = inn(part(s, KNOT + 120, KNOT + 460), 1.6);
                nx = mix(X(at0(N - 1)) + 34, S.w + 80, q);
                ny = mix(cy - H, cy - 90, q);
                na = -.35;
            }
            if (s >= T0 && s < KNOT + 330) {
                const j = Math.min(N - 1, Math.max(0, i)), a = ([X(at0(j)) + 5, cy + bow(at0(j)) + H * .7]);
                g.beginPath();
                g.moveTo(...a);
                g.quadraticCurveTo((a[0] + nx) / 2, Math.max(a[1], ny) + 13 * (1 - part(f, .7, 1)), nx - Math.cos(na) * 26, ny - Math.sin(na) * 26);
                g.strokeStyle = '#ffe9bf';
                g.lineWidth = 1.8;
                g.globalAlpha = (1 - off) * (1 - part(s, KNOT + 240, KNOT + 330));
                g.stroke();
                g.globalAlpha = 1 - off;
            }
            at(g, nx, ny, na, 1, 1, () => needle(g, 34));
            if (s > KNOT) {
                const u = at0(N - 1), k = out(part(s, KNOT, KNOT + 160), 2);
                g.beginPath();
                g.arc(X(u) + 5, cy + bow(u) + H * .8, 4 * k, 0, TAU);
                ink(g, '#ffe9bf', 1.4, '#8a5a34');
            }
            g.restore();
            for (let k = 0; k < N; k++)
                do1(k, s >= T0 + k * DT + 190, () => { kick(S, c.dice, { h: 4.5, turn: k % 2 ? .06 : -.06 }); S.hop(X(at0(k)), cy, .35); for (let z = 5; z--;)
                    S.puff('heal', X(at0(k)) + rnd(-9, 9), cy, rnd(-20, 20), rnd(-70, -20), 5, rnd(11, 19), rnd(.35, .6), { a: .6 }); });
            const w = stay(s, T0 + DT, KNOT + 60, KNOT + 420, END);
            tint(S, c.dice, w, WARM[0], WARM[1]);
            S.light(S.lo, p.X, p.Y, r * 3, .3 * w, '255, 190, 130');
            do1('done', s >= KNOT + 60, () => { kick(S, c.dice, { h: 13, turn: .12 }); for (let z = 16; z--;) {
                const a = rnd(0, TAU);
                S.puff('heal', p.X + Math.cos(a) * r * .8, p.Y + Math.sin(a) * r * .8, Math.cos(a) * 60, rnd(-120, -30), 7, rnd(16, 28), rnd(.5, .85), { a: .7 });
            } });
        });
    },
    'items2-foe'(c) {
        const { S } = c, do1 = once(), HIT = 110, END = 1250, IRON = ['#aab4c2', '#616b7a', '#363d48', '#ffb3a6'];
        let m = 0;
        carry(c, { trail: .2, hit: .4 });
        rig(c, END, ({ dt, s, X, Y, r }) => {
            if (!m)
                m = X > S.w / 2 ? 1 : -1;
            const g = S.hi, R = r * 1.02, far = m > 0 ? -R - 40 : S.w + R + 40, hx = X - m * (r + R) * .93, q = part(s, -600, HIT), o = part(s, HIT, HIT + 620), roll = Math.abs(far - hx) / R;
            if (o >= 1)
                return;
            const x = s < HIT ? mix(far, hx, out(q, 1.12)) : hx - m * (Math.abs(far - hx) + 60) * out(o, 1.15), y = s < HIT ? Y + 34 * (1 - q) - Math.abs(Math.sin(q * Math.PI * 2.5)) * 30 * (1 - q) : Y - Math.sin(Math.min(1, o * 1.25) * Math.PI) * 86 + 40 * o * o, a = s < HIT ? m * roll * out(q, 1.12) : m * (roll - out(o, 1.1) * 15);
            if (q > 0) {
                S.lo.beginPath();
                S.lo.ellipse(x + 5, Y + R * .8 + (s < HIT ? 34 * (1 - q) : 30 * o), R * .8, R * .24, 0, 0, TAU);
                S.lo.fillStyle = 'rgba(6, 4, 10, .26)';
                S.lo.fill();
                at(g, x, y, 0, 1, 1, () => d20(g, R, a, s < HIT ? (q > .86 ? '19' : String(1 + Math.floor(s / 62 + 40) * 7 % 20)) : '1', IRON));
                if (s < HIT)
                    each(20, dt, () => S.puff('dust', x - m * R * .4, Y + R * .9, -m * rnd(20, 80), rnd(-30, 0), 4, rnd(10, 17), rnd(.25, .45), { a: .6, lo: true }));
            }
            do1('hit', s >= HIT, () => { var _a, _b; const ix = X - m * r * .9; S.hop(ix, Y, 1.7); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.1, -m * .8); kick(S, c.dice, { h: 15, dx: -m * 20, turn: -m * .5 }); burst(S, ix, Y, 50, m > 0 ? Math.PI : 0, 1.1, 720, 'gold', { life: rnd(.25, .6) }); chips(S, ix, Y, m > 0 ? Math.PI : 0, .9, 12, 460, ['#c4ccd8', '#5d6675', ''], 5); });
        });
    },
    'items2-butt'(c) {
        const { S } = c, do1 = once(), HIT = 140, AWAY = [700, 1250], END = 1500;
        let m = 0;
        carry(c, { trail: .15, hit: .35 });
        rig(c, END, ({ s, X, Y, r }) => {
            if (!m)
                m = X > S.w / 2 ? -1 : 1;
            const g = S.hi, L = Math.max(230, S.w * .62), b = clamp(r * .17, 4.6, 7.4), q = part(s, -460, HIT), A1 = m > 0 ? Math.PI - .95 : .95, away = inn(part(s, ...AWAY), 1.4), back = out(part(s, HIT, HIT + 170), 2) * (1 - away), turns = m * TAU * 1.25;
            const a = s < HIT ? A1 - turns * (1 - inn(q, .8)) : A1 + m * .26 * back + jolt(s, HIT, 90, 18) * .03 + m * away * 5, ox = m * (1 - out(q, 1.4)) * (S.w * .8) + m * away * S.w, oy = -(1 - out(q, 1.4)) * 120 - away * 130, mx = X + ox - Math.cos(A1) * L * .5, my = Y - r * .72 + oy - Math.sin(A1) * L * .5;
            if (q > 0 && away < 1)
                at(g, mx, my, a, 1, 1, () => {
                    g.beginPath();
                    g.roundRect(-L * .5, -b, L, b * 2, b);
                    ink(g, roundel(g, b, ['#dcb07c', '#a87546', '#6a4322', '#2c190c']), 1.8);
                    for (const u of [-.18, .02]) {
                        g.beginPath();
                        g.roundRect(L * u, -b * 1.12, L * .12, b * 2.24, b * .4);
                        ink(g, roundel(g, b, ['#8a4a3c', '#6a2f28', '#421a18', '#200c0c']), 1.2);
                    }
                    g.beginPath();
                    g.roundRect(L * .5 - b * 5.4, -b * 1.5, b * 5.8, b * 3, b * .8);
                    ink(g, roundel(g, b * 1.5, METAL.iron), 1.8);
                    g.beginPath();
                    g.arc(L * .5 + b * .5, 0, b * 1.15, -Math.PI / 2, Math.PI / 2);
                    ink(g, METAL.iron[1], 1.6);
                    poly(g, [[-L * .5 + b, -b], [-L * .5 - b * 5.5, 0], [-L * .5 + b, b]], true);
                    ink(g, roundel(g, b, METAL.steel), 1.6);
                });
            if (q > 0 && q < 1) {
                g.save();
                g.lineCap = 'round';
                for (let i = 0; i < 7; i++) {
                    const z = a - m * (i + 1) * .1, h = L * .5;
                    g.beginPath();
                    g.arc(mx, my, h, Math.min(z, z + m * .1), Math.max(z, z + m * .1));
                    g.strokeStyle = `rgba(255, 242, 220, ${.3 * (1 - i / 7)})`;
                    g.lineWidth = b * 1.8 * (1 - i / 8);
                    g.stroke();
                }
                g.restore();
            }
            do1('hit', s >= HIT, () => { var _a, _b; S.hop(X, Y, 2); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.5, 0, .3); kick(S, c.dice, { h: 30, dx: -m * 10, dy: 8, turn: -m * .45 }); crack(S, X, Y + r * .4, { n: 7, len: r * 2.2, ms: 620 }); dust(S, X, Y + r * .6, 0, Math.PI, 18, 380, 30); burst(S, X, Y - r * .6, 22, -Math.PI / 2, 1.4, 460, 'steel', { life: rnd(.2, .45) }); });
        });
    },
    'items2-rake'(c) {
        const { S } = c, do1 = once(), STEP = 150, GO = 190, COOL = [900, 1500], END = 2000, A = .5;
        carry(c, { trail: .1, hit: .3 });
        const J = Array.from({ length: 3 }, () => Array.from({ length: 15 }, () => rnd(-1, 1)));
        rig(c, END, ({ dt, s, X, Y, R, r }) => {
            const L = R * 2 + 74, g = S.lo, cool = part(s, ...COOL), heal = inn(part(s, 1420, END), 1.2);
            for (let i = 0; i < 3; i++) {
                const T = -40 + i * STEP, q = inn(part(s, T, T + GO), 1.3);
                if (q <= 0 || heal >= 1)
                    continue;
                const o = (i - 1) * r * .62 - r * .5, len = L * (i === 1 ? 1.08 : .92), cx = X - Math.sin(A) * o, cy = Y + Math.cos(A) * o;
                at(g, cx, cy, A, 1, 1, () => {
                    const n = 14, wid = (u) => 8.4 * Math.sin(clamp(u) * Math.PI) ** .55 * (1 - heal) * (1 + .16 * J[i][Math.round(u * n)]), ax = (u) => (u - .5) * len, ys = (u) => Math.sin(u * 3.1) * 7 + J[i][Math.round(u * n)] * 1.3, side = (m, k = 1) => Array.from({ length: n + 1 }, (_, j) => { const u = j / n * q; return ([ax(u), ys(u) + m * wid(u) * k]); });
                    poly(g, [...side(-1, 1.75), ...side(-1, .8).reverse()], true);
                    g.fillStyle = 'rgba(112, 100, 138, .95)';
                    g.fill();
                    poly(g, [...side(1, 1.9), ...side(1, .8).reverse()], true);
                    g.fillStyle = 'rgba(172, 158, 200, .95)';
                    g.fill();
                    poly(g, [...side(-1), ...side(1).reverse()], true);
                    g.fillStyle = '#0b0610';
                    g.fill();
                    g.globalAlpha = 1 - cool;
                    poly(g, [...side(-1, .62), ...side(1, .72).reverse()], true);
                    g.fillStyle = '#c23a16';
                    g.fill();
                    poly(g, [...side(-1, .2), ...side(1, .4).reverse()], true);
                    g.fillStyle = '#ffb455';
                    g.fill();
                    g.globalAlpha = 1;
                });
                const tx = cx + Math.cos(A) * (q - .5) * len, ty = cy + Math.sin(A) * (q - .5) * len;
                S.light(g, cx, cy, len * .5, .22 * q * (1 - cool), '255, 120, 44');
                if (q < 1) {
                    if (Math.random() < .4)
                        chips(S, tx, ty, A + Math.PI, 1.3, 1, 380, ['#a99cc4', '#5d5276', ''], 5);
                    each(90, dt, () => S.spark(tx, ty, Math.cos(A) * rnd(60, 480) + rnd(-120, 120), Math.sin(A) * rnd(60, 480) + rnd(-160, 60), 'fire', { life: rnd(.25, .55) }));
                }
                do1(i, q >= .5, () => { var _a, _b; S.hop(cx, cy, 1.1); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6, .5, .4); kick(S, c.dice, { h: 13, dx: Math.cos(A) * 12, dy: Math.sin(A) * 9, turn: i % 2 ? -.34 : .34 }); });
                if (q >= 1 && cool < .8)
                    each(9 * (1 - cool), dt, () => { const u = rnd(-.4, .4) * len; S.puff('dust', cx + Math.cos(A) * u, cy + Math.sin(A) * u, rnd(-8, 8), rnd(-50, -20), 4, rnd(9, 17), rnd(.4, .7), { a: .45 }); });
            }
        });
    },
    'items2-stone'(c) {
        const { S } = c, do1 = once(), HIT = 150, END = 2000, sd = rnd(0, 9);
        carry(c, { trail: .1, hit: .3 });
        rig(c, END, ({ s, X, Y, r }) => {
            const p = heap(c.dice), g = S.hi, z = r * 1.7, q = part(s, -380, HIT), split = out(part(s, HIT + 170, HIT + 620), 1.5), fall = inn(part(s, HIT + 170, HIT + 620), 1.5), off = part(s, HIT + 820, HIT + 1150), y = mix(-z - 40, Y - r * .72 - z * .62, inn(q, 1.7));
            if (q > 0 && s < HIT) {
                S.lo.beginPath();
                S.lo.ellipse(X, Y + r * .7, z * (.5 + .5 * q), z * .3, 0, 0, TAU);
                S.lo.fillStyle = `rgba(6, 4, 10, ${.3 * q})`;
                S.lo.fill();
            }
            if (q > 0 && off < 1)
                for (const m of [-1, 1]) {
                    g.save();
                    g.globalAlpha = 1 - off;
                    at(g, X + m * split * (r + z * .72), y + fall * (r * 1.1 + z * .22), m * split * 1.15 + jolt(s, HIT, 60, 12) * .02, 1, 1, () => { g.beginPath(); const Z = z * 1.3; g.moveTo(0, -Z); for (const [u, v] of ([[.08, -.5], [-.09, -.2], [.1, .16], [-.06, .5]]))
                        g.lineTo(s < HIT ? 0 : u * z, v * z); g.lineTo(0, Z); g.lineTo(m * Z, Z); g.lineTo(m * Z, -Z); g.closePath(); g.save(); g.clip(); rock(g, z, 0, sd); g.restore(); if (s >= HIT) {
                        g.beginPath();
                        g.moveTo(0, -z * .82);
                        for (const [u, v] of ([[.08, -.5], [-.09, -.2], [.1, .16], [-.06, .5], [0, .8]]))
                            g.lineTo(u * z, v * z);
                        g.strokeStyle = split > 0 ? '#e9dcc6' : '#15100e';
                        g.lineWidth = split > 0 ? 3 : 2 + 2 * part(s, HIT, HIT + 170);
                        g.lineJoin = 'round';
                        g.stroke();
                    } });
                    g.restore();
                }
            do1('hit', s >= HIT, () => { var _a, _b; S.hop(X, Y, 2.1); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.7); kick(S, c.dice, { h: 6, turn: .08 }); dust(S, X, Y + r * .6, 0, Math.PI, 18, 420, 30); chips(S, X, Y - r * .7, -Math.PI / 2, 1.5, 16, 420, ['#cbbfae', '#6c6156', ''], 6); });
            do1('split', s >= HIT + 170, () => { var _a, _b; S.hop(X, Y, 1.1); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6); kick(S, c.dice, { h: 15, turn: -.12 }); burst(S, X, Y - r * .7, 18, -Math.PI / 2, 1.2, 360, 'gold', { life: rnd(.3, .6) }); chips(S, X, Y - r * .7, -Math.PI / 2, 1.8, 14, 340, ['#cbbfae', '#6c6156', ''], 5); });
            do1('land', s >= HIT + 600, () => { var _a, _b; for (const m of [-1, 1]) {
                S.hop(X + m * (r + z * .7), Y + r * .5, 1);
                dust(S, X + m * (r + z * .7), Y + r, 0, Math.PI, 8, 220, 24);
            } (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7); });
            const w = stay(s, HIT + 420, HIT + 900, END - 500, END);
            tint(S, c.dice, w, WARM[0], WARM[1]);
            S.light(S.lo, p.X, p.Y, r * 2.8, .34 * w, '255, 176, 96');
            do1('warm', s >= HIT + 760, () => { kick(S, c.dice, { h: 9 }); for (let i = 14; i--;) {
                const a = rnd(0, TAU);
                S.puff('heal', p.X + Math.cos(a) * r * .8, p.Y + Math.sin(a) * r * .8, Math.cos(a) * 50, rnd(-110, -30), 6, rnd(15, 26), rnd(.45, .8), { a: .6 });
            } });
        });
    },
};
export const GIFTS = {
    'charger-rush'(S, d) {
        const X = d.x, Y = d.y, r = d.r, m = X > S.w / 2 ? 1 : -1, L = Math.max(170, r * 5), b = clamp(r * .5, 14, 21), HIT = 420, BACK = [HIT + 90, HIT + 960], END = 1450, do1 = once(), far = (m > 0 ? X : S.w - X) + L + 60;
        S.run((t, dt) => {
            if (t > END)
                return false;
            const q = inn(part(t, 0, HIT), 1.5), o = part(t, ...BACK), x = X - m * (r * .85 + far * (1 - q) + 34 * out(part(o, 0, .35), 2) + far * inn(part(o, .35, 1), 1.6)), bob = Math.sin(t / 34) * 3 * (1 - part(t, HIT - 60, HIT)), g = S.hi;
            S.lo.fillStyle = 'rgba(6, 4, 10, .26)';
            S.lo.beginPath();
            S.lo.ellipse(x - m * L * .5, Y + b + 10, L * .5, b * .5, 0, 0, TAU);
            S.lo.fill();
            at(g, x, Y + bob, 0, m, 1, () => { g.beginPath(); g.roundRect(-L, -b * .8, L, b * 1.6, b * .5); ink(g, roundel(g, b * .8, ['#cf9f6a', '#94683d', '#5b3a20', '#28170b']), 2); g.strokeStyle = 'rgba(48, 28, 14, .6)'; g.lineWidth = 1.4; for (const v of [-.34, .1, .46]) {
                g.beginPath();
                g.moveTo(-L + 12, v * b);
                g.quadraticCurveTo(-L * .6, v * b + 3, -b * 2.4, v * b);
                g.stroke();
            } for (const u of [.42, .74]) {
                g.beginPath();
                g.roundRect(-L * u, -b * .92, b * .55, b * 1.84, 3);
                ink(g, roundel(g, b, METAL.iron), 1.6);
            } g.beginPath(); g.moveTo(-b * 1.9, -b); g.lineTo(-b * .5, -b); g.quadraticCurveTo(b * .1, -b * .9, b * .1, 0); g.quadraticCurveTo(b * .1, b * .9, -b * .5, b); g.lineTo(-b * 1.9, b); g.closePath(); ink(g, roundel(g, b, METAL.iron), 2.2); for (const v of [-.6, .6]) {
                g.beginPath();
                g.arc(-b * 1.45, v * b, 2.4, 0, TAU);
                g.fillStyle = '#e6edf6';
                g.fill();
            } });
            if (t < HIT)
                each(90, dt, () => S.puff('dust', x - m * rnd(20, L), Y + b + 6, -m * rnd(40, 180), rnd(-70, 0), 7, rnd(18, 32), rnd(.35, .65), { a: .8, lo: true }));
            do1('hit', t >= HIT, () => { var _a, _b, _c, _d; S.hop(X, Y, 2.1); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.5, m); (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 15, dx: m * 38, turn: m * .5, dur: .62 }); burst(S, X - m * r * .8, Y, 44, m > 0 ? Math.PI : 0, 1.3, 560, 'steel', { life: rnd(.25, .55) }); chips(S, X - m * r * .8, Y, m > 0 ? Math.PI : 0, 1.2, 14, 420, ['#d9ad78', '#7d5330', ''], 6); dust(S, X, Y + r * .7, m > 0 ? 0 : Math.PI, 1, 16, 420, 30); });
            return undefined;
        });
    },
};
export const BOOK = {
    'bag-of-beans-m1': ['items2-beans'], 'decanter-of-endless-water-b2': ['items2-geyser'], 'sun-blade-foe': ['items2-dawn'], 'sunsword-foe': ['items2-daylight'], 'vorpal-sword-k2': ['items2-headsman'],
    'healer-tend': ['items2-stitch'], 'lucky-foe': ['items2-foe'], 'polearm-master-butt': ['items2-butt'], 'dragon-hide': ['items2-rake'], 'dwarven-fortitude': ['items2-stone'],
};
