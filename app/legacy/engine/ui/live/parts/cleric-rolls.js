// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/cleric-rolls.js
import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { carry, mid } from '../../roll-fx/forms.js';
import { crack, jag, peal, volt } from '../../roll-fx/draw.js';
import { at, boneFinger, censer, hash, scythe, sprig, standard, stiletto, TAU, thunderhead } from './cleric-draw.js';
export const lies = (d) => d.die.state === 'rest' || d.die.state === 'done';
export const bump = (S, dice, h, turn = .14) => { var _a, _b; for (const d of dice)
    if (lies(d))
        (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h, turn: rnd(-turn, turn), dx: 0 }); };
export function rig(c, END, draw) {
    const LEAN = 130;
    const spot = { x: 0, y: 0, R: 0, r: 0, L: ([]) }, tray = (c.S.tray);
    let T0 = 0, seen = false;
    c.S.run((t, dt) => {
        if (!T0) {
            const l = c.dice.map((d) => { var _a; return (_a = tray === null || tray === void 0 ? void 0 : tray.lie) === null || _a === void 0 ? void 0 : _a.call(tray, d.die); }).filter(Boolean), quiet = c.dice.every((d) => d.die.state !== 'fly' && d.die.state !== 'wait');
            if (l.length === c.dice.length) {
                const w = Math.max(...l.map((e) => e.ms)) - LEAN, p = mid(c.dice);
                let x = 0, y = 0;
                for (const e of l) {
                    x += e.x / l.length;
                    y += e.y / l.length;
                }
                spot.x = x;
                spot.y = y;
                spot.R = Math.max(...l.map((e) => Math.hypot(e.x - x, e.y - y))) + p.r;
                spot.r = p.r;
                spot.L = l.map((e) => [e.x, e.y]);
                seen = true;
                if (w <= 0)
                    T0 = c.S.now;
                else {
                    draw({ t, dt, s: -Math.min(600, w), X: x, Y: y, R: spot.R, r: p.r, L: spot.L });
                    return undefined;
                }
            }
            else if (quiet && t > 120) {
                const p = mid(c.dice);
                if (!seen)
                    Object.assign(spot, { x: p.x, y: p.y, r: p.r, R: Math.max(...c.dice.map((d) => Math.hypot(d.x - p.x, d.y - p.y))) + p.r, L: c.dice.map((d) => [d.x, d.y]) });
                T0 = c.S.now;
            }
            else
                return t > 3200 ? false : undefined;
        }
        const s = c.S.now - T0;
        if (s > END)
            return false;
        draw({ t, dt, s, X: spot.x, Y: spot.y, R: spot.R, r: spot.r, L: spot.L });
        return undefined;
    });
}
export const burst = (S, x, y, n, a, wide, v1, c, p) => { for (let i = n; i--;) {
    const b = a + rnd(-wide, wide), v = rnd(60, v1);
    S.spark(x, y, Math.cos(b) * v, Math.sin(b) * v, c, p);
} };
export const FORMS = {
    'cleric-censer'(c) {
        const { S } = c, COALS = Array.from({ length: 11 }, (_, i) => ({ a: -.15 + rnd(-.75, .75) + (i % 3 ? 0 : Math.PI), v: rnd(40, 150), r: rnd(2.6, 5.4), q: rnd(0, 1) }));
        let hit = false, px = 0, py = 0, hx = 0, hy = 0;
        carry(c, { trail: .25, hit: .5 });
        rig(c, 1250, ({ t, dt, s, X, Y, R, r }) => {
            var _a, _b;
            const g = S.hi, L0 = clamp(Y + 70, 210, 380), a = s < 0 ? 1.25 * Math.sin(clamp(s / 460, -1, 0) * Math.PI / 2) * -1 : -1.05 * Math.sin(s / 310 * Math.PI / 2) * Math.exp(-s / 620), L = L0 * (1 - .8 * inn(part(s, 130, 900), 1.2)), ax = X + 6, ay = Y - R * .5 - L0, x = ax + Math.sin(a) * L, y = ay + Math.cos(a) * L, z = clamp(r * .82, 18, 30), vx = (x - px) / Math.max(dt, .008), vy = (y - py) / Math.max(dt, .008);
            px = x;
            py = y;
            if (s > -600 && s < 900) {
                at(g, ax, ay, -a, 1, 1, () => censer(g, L, z, s < 0 ? .8 : 1 - .6 * part(s, 0, 700)));
                if (Math.random() < 34 * dt && t > 60)
                    S.puff('fog', x, y - z, vx * .06, -26, 5, rnd(16, 30), rnd(.5, .9), { a: .4 });
            }
            if (!hit && s >= 0) {
                hit = true;
                hx = X;
                hy = Y + r * .4;
                S.hop(X, Y, 1.1);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7);
                bump(S, c.dice, 12, .3);
                burst(S, x, y + z * .4, 46, Math.PI + .25, 1.5, 460, 'fire', { life: rnd(.3, .7) });
                peal(S, x, y, { R: 90, k: .7, n: 2, rgb: '255, 226, 160' });
            }
            if (hit)
                for (const o of COALS) {
                    const q = out(part(s, 0, 620), 2.4), cool = part(s, 260 + 380 * o.q, 760 + 420 * o.q), cx = hx + Math.cos(o.a) * (R * .8 + o.v * q), cy = hy + Math.sin(o.a) * (R * .5 + o.v * q) * .8 - Math.abs(Math.sin(q * 7)) * 9 * (1 - q);
                    if (cool >= 1)
                        continue;
                    S.light(S.lo, cx, cy, o.r * 6, .55 * (1 - cool), '255, 130, 50');
                    S.lo.globalAlpha = 1 - inn(cool, 2);
                    S.lo.fillStyle = cool < .4 ? '#ffe3a0' : '#ff9a45';
                    S.lo.beginPath();
                    S.lo.ellipse(cx, cy, o.r, o.r * .78, o.a + q * 9, 0, TAU);
                    S.lo.fill();
                    S.lo.globalAlpha = 1;
                }
        });
    },
    'cleric-mend'(c) {
        const { S } = c, dusk = !!c.p.dusk, A = -.32, SEW = 230, SHUT = 700, seed = rnd(0, 99), mote = dusk ? ['216, 200, 255', '#e6dcff', '#8d76d8'] : ['255, 226, 150', '#fff6d8', '#e6a93e'];
        let last = 0, hit = false;
        carry(c, { trail: .5, hit: .5 });
        rig(c, 1080, ({ t, dt, s, X, Y, R, r }) => {
            var _a, _b;
            if (s < 0)
                return;
            if (!hit) {
                hit = true;
                S.hop(X, Y, 1);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7);
                bump(S, c.dice, 9);
                for (const m of [0, Math.PI])
                    burst(S, X, Y, 26, A + m, .3, 420, dusk ? 'force' : 'rad');
            }
            const g = S.lo, H = clamp(R * 1.9, 96, 170), open = out(part(s, 0, 170), 2.6), N = 9, thr = part(s, SEW, SHUT), W = r * .74 * open, fade = part(s, 740, 1060);
            const half = (u) => { const e = Math.sin(clamp((u + 1) / 2) * Math.PI) ** .7 * W * (.86 + .2 * hash(seed + Math.round((u + 1) * 5))), k = (u + 1) / 2, shut = both(part(thr, k * .86, k * .86 + .14)); return e * (1 - shut); };
            at(g, X, Y, A, 1, 1, () => {
                const up = ([]), dn = ([]);
                for (let i = 0; i <= 30; i++) {
                    const u = i / 15 - 1, w = half(u);
                    up.push([u * H * open, -w]);
                    dn.push([u * H * open, w]);
                }
                if (thr < 1) {
                    S.light(g, 0, 0, H * 1.15, .5 * open * (1 - thr), mote[0]);
                    const l = g.createLinearGradient(0, -W, 0, W);
                    l.addColorStop(0, mote[2]);
                    l.addColorStop(.5, mote[1]);
                    l.addColorStop(1, mote[2]);
                    g.beginPath();
                    for (const p of up)
                        g.lineTo(...p);
                    for (const p of dn.slice().reverse())
                        g.lineTo(...p);
                    g.closePath();
                    g.fillStyle = l;
                    g.fill();
                    g.lineWidth = 2.4;
                    g.strokeStyle = 'rgba(255, 255, 255, .85)';
                    for (const side of [up, dn]) {
                        g.beginPath();
                        for (const p of side)
                            g.lineTo(...p);
                        g.stroke();
                    }
                    g.globalCompositeOperation = 'lighter';
                    for (let i = 0; i < 9; i++) {
                        const u = -.8 + i * .2, w = half(u);
                        if (w < 2)
                            continue;
                        const len = (40 + 46 * hash(seed + i)) * open * (.8 + .2 * Math.sin(t / 90 + i * 2)), b = g.createLinearGradient(0, -w, 0, -w - len);
                        b.addColorStop(0, `rgba(${mote[0]}, .42)`);
                        b.addColorStop(1, `rgba(${mote[0]}, 0)`);
                        g.fillStyle = b;
                        g.beginPath();
                        g.moveTo(u * H - 7, -w * .3);
                        g.lineTo(u * H + 7, -w * .3);
                        g.lineTo(u * H + 15 + i * 2, -w - len);
                        g.lineTo(u * H - 12 + i * 2, -w - len);
                        g.fill();
                    }
                    g.globalCompositeOperation = 'source-over';
                }
                const done = Math.min(N, Math.floor(thr * N + .001));
                g.lineCap = 'round';
                for (let i = 0; i < done; i++) {
                    const u = -1 + (i + .5) * 2 / N, x = u * H;
                    g.globalAlpha = 1 - both(clamp(fade * 1.6 - i / N * .6));
                    for (const [w, col] of ([[3.6, 'rgba(60, 36, 16, .7)'], [1.9, '#fff4d2']])) {
                        g.strokeStyle = col;
                        g.lineWidth = w;
                        g.beginPath();
                        g.moveTo(x - 5, -9);
                        g.lineTo(x + 5, 9);
                        g.moveTo(x + 5, -9);
                        g.lineTo(x - 5, 9);
                        g.stroke();
                    }
                }
                g.globalAlpha = .8 * (1 - fade);
                if (thr > 0) {
                    g.strokeStyle = mote[1];
                    g.lineWidth = 1.6;
                    g.beginPath();
                    g.moveTo(-H, 0);
                    g.lineTo(mix(-H, H, thr), 0);
                    g.stroke();
                }
                g.globalAlpha = 1;
                if (thr > 0 && thr < 1) {
                    const x = mix(-H, H, thr), y = Math.sin(thr * N * TAU / 2) * 13;
                    at(g, x, y, Math.cos(thr * N * Math.PI) * .7, 1, 1, () => { g.fillStyle = '#f4f7fd'; g.strokeStyle = '#5a6276'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(17, 0); g.lineTo(-13, -2.6); g.lineTo(-13, 2.6); g.closePath(); g.fill(); g.stroke(); });
                }
                if (done > last) {
                    last = done;
                    bump(S, c.dice, 4, .05);
                }
            });
            if (thr < 1 && Math.random() < 60 * dt) {
                const u = rnd(-.8, .8) * H;
                S.spark(X + Math.cos(A) * u, Y + Math.sin(A) * u, rnd(-20, 20), rnd(-120, -30), dusk ? 'force' : 'rad', { fall: -30, life: rnd(.4, .9) });
            }
        });
    },
    'cleric-bush'(c) {
        const { S } = c, kind = c.m === 'cold' || c.m === 'fire' || c.m === 'elec' ? c.m : 'fire', rgb = { cold: '150, 210, 255', fire: '255, 140, 50', elec: '150, 170, 255' }[kind], N = 9, seeds = Array.from({ length: N }, (_, i) => ({ a: i / N * TAU + rnd(-.16, .16), l: rnd(.72, 1.12), s: rnd(0, 60), T: rnd(0, 90) }));
        let gone = false, jump = 0, hit = false;
        carry(c, { trail: .7, hit: .6 });
        rig(c, 860, ({ t, s, X, Y, R }) => {
            var _a, _b;
            if (s < 0)
                return;
            if (!hit) {
                hit = true;
                S.hop(X, Y, 1.1);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7);
                bump(S, c.dice, 10);
                crack(S, X, Y, { n: 6, len: 60, rgb });
            }
            const g = S.lo, L = clamp(R * 2, 92, 176), off = part(s, 360, 800);
            S.light(g, X, Y, L * 1.25, .5 * out(part(s, 0, 200)) * (1 - off), rgb);
            if (kind === 'elec' && t > jump) {
                jump = t + 70;
                for (const o of seeds)
                    o.s = rnd(0, 90);
            }
            for (const o of seeds) {
                const q = out(part(s, o.T, o.T + 280), 2.2), sway = kind === 'fire' ? Math.sin(t / 80 + o.s) * .07 : 0;
                at(g, X + Math.cos(o.a) * R * .3, Y + Math.sin(o.a) * R * .3, o.a + sway, 1, 1, () => sprig(g, L * o.l, q, kind, o.s, 1 - off));
                if (off <= 0 && q > .3 && Math.random() < .16) {
                    const z = R * .3 + L * o.l * q * rnd(.4, 1);
                    S.spark(X + Math.cos(o.a) * z, Y + Math.sin(o.a) * z, rnd(-30, 30), kind === 'fire' ? rnd(-110, -30) : rnd(-20, 30), kind, { life: rnd(.25, .5), fall: kind === 'fire' ? -60 : 60 });
                }
            }
            if (!gone && off > 0) {
                gone = true;
                for (const o of seeds)
                    for (let i = 7; i--;) {
                        const z = R * .4 + L * o.l * i / 7;
                        S.spark(X + Math.cos(o.a) * z, Y + Math.sin(o.a) * z, Math.cos(o.a) * rnd(10, 90) + rnd(-20, 20), Math.sin(o.a) * rnd(10, 90) + rnd(-20, 20), kind, { life: rnd(.4, .8), fall: kind === 'fire' ? -80 : 240 });
                    }
            }
        });
    },
    'cleric-storm'(c) {
        const { S } = c;
        let hit = false, next = 0;
        const seed = rnd(0, 50);
        carry(c, { trail: .5, hit: .8 });
        rig(c, 1050, ({ t, dt, s, X, Y, R, r }) => {
            var _a, _b;
            const g = S.hi, z = clamp(R * 1.05, 54, 88), y = Math.max(z * .75, Y - R - z * .95), far = S.w * .5 + z * 1.5, q = s < 0 ? inn(part(s, -520, 0), 1.8) : 1, back = out(part(s, 0, 160), 2) * (1 - part(s, 160, 520)), off = part(s, 460, 980), gap = mix(far, z * .52, q) + back * z * .34 + off * z * .9;
            if (s > -520)
                for (const m of [-1, 1]) {
                    g.save();
                    g.globalAlpha = 1 - both(off);
                    at(g, X + m * gap, y + Math.sin(t / 240 + m) * 2, m * .06 * back, m, 1, () => thunderhead(g, z, seed + m * 7, s < 0 ? 0 : Math.max(0, 1 - s / 260) + .5 * Math.max(0, Math.sin((s - 300) / 40)) * (s > 300 && s < 380 ? 1 : 0), s < 0 ? 0 : back));
                    g.restore();
                    if (off > 0 && Math.random() < 26 * dt)
                        S.puff('fog', X + m * gap + rnd(-z, z) * .6, y + rnd(-z, z) * .3, m * rnd(10, 60), rnd(-30, 6), 14, rnd(26, 44), rnd(.4, .7), { a: .45 });
                }
            if (!hit && s >= 0) {
                hit = true;
                S.hop(X, Y, 1.4);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1);
                bump(S, c.dice, 16, .25);
                peal(S, X, y + z * .3, { R: Math.min(300, S.w * .45), k: 1.2, n: 4, ms: 620, gap: 90 });
                for (let i = 22; i--;)
                    S.puff('fog', X + rnd(-14, 14), y + rnd(-z, z) * .5, rnd(-40, 40), rnd(-150, 190), 12, rnd(24, 40), rnd(.3, .6), { a: .5 });
            }
            if (hit && s < 260) {
                if (t > next)
                    next = t + 46;
                volt(g, jag(X - gap * .7, y - 6, X + gap * .7, y + 8, 40, 4), 1.7, 1 - s / 260);
                const p = part(s, 0, 240), w = mix(z * .4, R * 1.5, p), l = S.lo.createLinearGradient(0, y, 0, Y + r);
                l.addColorStop(0, `rgba(224, 236, 255, ${.4 * (1 - p)})`);
                l.addColorStop(1, 'rgba(224, 236, 255, 0)');
                S.lo.fillStyle = l;
                S.lo.beginPath();
                S.lo.moveTo(X - z * .3, y);
                S.lo.lineTo(X + z * .3, y);
                S.lo.lineTo(X + w, Y + r);
                S.lo.lineTo(X - w, Y + r);
                S.lo.fill();
            }
        });
    },
    'cleric-trick'(c) {
        const { S, from } = c, TRUE = 230;
        let fake = false, real = false;
        carry(c, { trail: .15, hit: .3 });
        rig(c, 900, ({ s, r, L: all }) => {
            var _a, _b, _c, _d;
            const [X, Y] = all.reduce((a, b) => (b[1] > a[1] ? b : a)), R = r;
            const g = S.hi, a = Math.atan2(Y - from.y, X - from.x), L = 118;
            if (s > -330 && s < 0) {
                const D = (1 - inn(part(s, -330, 0), 1.3)) * 330 + R * .7;
                at(g, X - Math.cos(a) * D, Y - Math.sin(a) * D, a, 1, 1, () => stiletto(g, L, ['#ffffff', '#b9c4d8']));
            }
            if (!fake && s >= 0) {
                fake = true;
                for (let i = 26; i--;) {
                    const z = R * .6 + L * i / 26;
                    S.puff('fog', X - Math.cos(a) * z, Y - Math.sin(a) * z, rnd(-46, 46), rnd(-60, 20), 9, rnd(20, 34), rnd(.35, .7), { a: .6 });
                }
                burst(S, X - Math.cos(a) * R, Y - Math.sin(a) * R, 14, a + Math.PI, .9, 220, 'psy');
            }
            const b = a + Math.PI + .5, f = inn(part(s, TRUE - 120, TRUE), 1.7), pull = inn(part(s, 620, 860), 1.7);
            if (f > 0 && pull < 1) {
                const D = (1 - f) * 420 + R * .82 + pull * 460, jar = s > TRUE ? Math.exp(-(s - TRUE) / 80) * Math.sin((s - TRUE) / 9) * .1 : 0;
                at(g, X - Math.cos(b) * D, Y - Math.sin(b) * D, b + jar, 1, 1, () => stiletto(g, L * 1.12, ['#efffd2', '#7fae3a']));
            }
            if (!real && s >= TRUE) {
                real = true;
                S.hop(X, Y, 1.3);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .8, Math.cos(b) * .5, -Math.sin(b) * .5);
                const d = c.dice.reduce((m, e) => (Math.hypot(e.x - X, e.y - Y) < Math.hypot(m.x - X, m.y - Y) ? e : m));
                if (lies(d))
                    (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 14, turn: .5, dx: Math.cos(b) * 9, dy: -Math.sin(b) * 9 });
                burst(S, X - Math.cos(b) * R * .8, Y - Math.sin(b) * R * .8, 46, b, 1, 420, 'poi');
                for (let i = 7; i--;)
                    S.puff('poi', X - Math.cos(b) * R * .8, Y - Math.sin(b) * R * .8, rnd(-80, 80), rnd(-80, 60), 7, rnd(20, 34), rnd(.4, .8), { lo: true, a: .8 });
            }
            if (s > TRUE) {
                const q = out(part(s, TRUE, TRUE + 420), 1.6), k = 1 - part(s, 620, 860), l = S.lo;
                l.lineCap = 'round';
                for (let i = 0; i < 6; i++) {
                    const e = b + (i - 2.5) * .42, x0 = X - Math.cos(b) * R * .8, y0 = Y - Math.sin(b) * R * .8, len = r * (1.5 + 1.3 * hash(i * 3)) * q;
                    for (const [w, col] of ([[6, 'rgba(48, 74, 18, .6)'], [3.4, '#a5cf4c'], [1.1, '#f0ffc4']])) {
                        l.globalAlpha = k;
                        l.strokeStyle = col;
                        l.lineWidth = w * (r / 32);
                        l.beginPath();
                        for (let j = 0; j <= 10; j++) {
                            const z = len * j / 10;
                            l.lineTo(x0 + Math.cos(e) * z - Math.sin(e) * Math.sin(z / 13 + i) * 5, y0 + Math.sin(e) * z + Math.cos(e) * Math.sin(z / 13 + i) * 5);
                        }
                        l.stroke();
                    }
                }
                l.globalAlpha = 1;
            }
        });
    },
    'cleric-standard'(c) {
        const { S } = c;
        let hit = false;
        carry(c, { trail: .4, hit: .8 });
        rig(c, 1300, ({ t, s, r, L: all }) => {
            var _a, _b;
            const g = S.hi, side = all.reduce((a, b) => (b[0] < a[0] ? b : a)), x = Math.max(28, side[0] - r - 16), y = side[1] + r * .8, L = clamp(y / .97, 150, 240), f = inn(part(s, -240, 0), 1.5), up = inn(part(s, 1010, 1280), 1.8);
            if (s < -240)
                return;
            const dy = -(1 - f) * (y + 30) - up * (y + 40), jar = s > 0 ? Math.exp(-s / 130) * Math.sin(s / 19) * .09 : 0, open = out(part(s, 20, 300), 1.8), ash = part(s, 430, 980);
            at(g, x, y + dy, .05 + jar, 1, 1, () => standard(g, L, t, Math.max(.04, open), ash));
            if (!hit && s >= 0) {
                hit = true;
                S.hop(x, y, 1.3);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1);
                bump(S, c.dice, 15, .3);
                crack(S, x, y, { n: 8, len: 74, ms: 900, rgb: '255, 224, 190', w: 2 });
                burst(S, x, y, 40, -Math.PI / 2, 1.4, 420, 'steel');
                peal(S, x, y, { R: 130, k: .8, n: 2, rgb: '255, 214, 180' });
            }
            if (ash > 0 && ash < .92) {
                const w = L * .62 * (1 - ash);
                for (let i = 2; i--;)
                    S.spark(x + w + rnd(-4, 4), y - L * .93 + rnd(0, L * .4), rnd(-10, 60), rnd(-130, -30), 'fire', { fall: -70, life: rnd(.3, .7) });
            }
        });
    },
    'cleric-scythe'(c) {
        const { S } = c;
        let hit = false;
        carry(c, { trail: .4, hit: .6 });
        rig(c, 860, ({ dt, s, X, Y, R, r }) => {
            var _a, _b, _c, _d;
            const g = S.hi, L = clamp(R * 2, 104, 150), cx = X + 1.02 * L, cy = Y + 1.62 * L, rad = Math.hypot(cx - X, cy - Y), a0 = Math.atan2(Y - cy, X - cx), turn = (v) => (v < 0 ? 1.15 * inn(-Math.max(v, -300) / 300, 1.25) : -1.5 * out(part(v, 0, 420), 1.7)), a = turn(s);
            if (s < -300)
                return;
            if (s < 470) {
                g.save();
                g.translate(cx, cy);
                g.rotate(a);
                g.translate(-.52 * L, -1.5 * L);
                scythe(g, L, 1 - part(s, 330, 470));
                g.restore();
            }
            const end = a0 + Math.min(.02, a), q = part(s, 0, 330), fade = part(s, 400, 800);
            if (s > 0) {
                const l = S.lo;
                l.lineCap = 'round';
                for (const [w, col] of ([[13, 'rgba(150, 120, 190, .28)'], [4.4, 'rgba(206, 184, 232, .8)'], [1.6, '#ffffff']])) {
                    l.strokeStyle = col;
                    l.globalAlpha = 1 - fade;
                    l.lineWidth = w * (1 - .7 * fade);
                    l.beginPath();
                    l.arc(cx, cy, rad, mix(end, a0 - .75, fade * .2), a0 + .5 * (1 - fade));
                    l.stroke();
                }
                l.globalAlpha = 1;
            }
            if (s > 0 && s < 640)
                for (let i = Math.floor(70 * dt + Math.random()); i--;) {
                    const b = a0 + mix(.35, -.7, Math.random() * Math.max(.2, q)), x = cx + Math.cos(b) * rad, y = cy + Math.sin(b) * rad;
                    S.puff('necro', x, y, rnd(-30, 10), rnd(-130, -50), 5, rnd(13, 24), rnd(.4, .8), { a: .55, lo: Math.hypot(x - X, y - Y) < R });
                }
            if (!hit && s >= 0) {
                hit = true;
                S.hop(X, Y, 1.2);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7, -.6, 0);
                for (const d of c.dice)
                    if (lies(d))
                        (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 11, turn: -.6, dx: -9 });
                burst(S, X, Y + r * .4, 40, Math.PI + .2, .5, 560, 'necro');
            }
        });
    },
    'cleric-answer'(c) {
        const { S } = c, snd = c.m === 'snd', BACK = 150;
        let hit = false, sent = 0, next = 0, set = ([]);
        carry(c, { trail: .6, hit: .7 });
        rig(c, 900, ({ t, s, X, Y, R }) => {
            var _a, _b, _c, _d, _e, _f;
            const x0 = -40, y0 = Math.min(-30, Y - 330), at1 = (q) => ([mix(x0, X, q) - Math.sin(q * Math.PI) * 24, mix(y0, Y, q) + Math.sin(q * Math.PI) * 30]), g = S.hi;
            if (s > -170 && s < BACK + 60) {
                const q1 = inn(part(s, -170, 0), 1.2), q0 = part(s, -60, BACK + 60) * .8;
                g.lineCap = 'round';
                for (const [w, col] of ([[9, 'rgba(190, 200, 220, .28)'], [3.2, '#e8edf6']])) {
                    g.strokeStyle = col;
                    g.lineWidth = w;
                    g.beginPath();
                    for (let i = 0; i <= 14; i++)
                        g.lineTo(...at1(mix(Math.min(q0, q1), q1, i / 14)));
                    g.stroke();
                }
            }
            if (!hit && s >= 0) {
                hit = true;
                S.hop(X, Y, 1);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6, .4, -.4);
                burst(S, X - R * .6, Y - R * .6, 26, Math.atan2(y0 - Y, x0 - X), 1.2, 380, 'steel');
            }
            if (s > 0 && s < BACK + 200)
                S.light(S.lo, X, Y, R * 2.6, .6 * part(s, 0, BACK) * (1 - part(s, BACK, BACK + 200)), snd ? '226, 236, 252' : '140, 180, 255');
            if (s < BACK)
                return;
            const go = out(part(s, BACK, BACK + 130), 1.5), off = 1 - part(s, BACK + 300, BACK + 460);
            if (snd) {
                while (sent < 4 && s >= BACK + sent * 70) {
                    const q = 1 - sent * .27, [x, y] = at1(Math.max(.1, q));
                    peal(S, x, y, { R: 86 + sent * 26, k: 1, n: 2, ms: 380, a: Math.atan2(y0 - Y, x0 - X), spread: 2.2 });
                    if (!sent) {
                        bump(S, c.dice, 14, .3);
                        (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.thud) === null || _d === void 0 ? void 0 : _d.call(_c, .9, -.6, .5);
                    }
                    sent++;
                }
                return;
            }
            if (t > next && off > 0) {
                next = t + 44;
                set = Array.from({ length: 3 }, (_, i) => { const [xa, ya] = at1(.98), [xb, yb] = at1(1 - go); return jag(xa + rnd(-9, 9), ya + rnd(-9, 9), xb + (i - 1) * 26, yb - (i - 1) * 18, 90 - i * 18, 6); });
            }
            if (off > 0)
                set.forEach((p, i) => volt(g, p, i ? 1.3 : 2.7, off * (i ? .7 : 1)));
            if (!sent) {
                sent = 1;
                bump(S, c.dice, 16, .4);
                (_f = (_e = S.tray) === null || _e === void 0 ? void 0 : _e.thud) === null || _f === void 0 ? void 0 : _f.call(_e, 1, -.7, .6);
                S.hop(X, Y, 1.5);
                burst(S, X, Y, 50, Math.atan2(y0 - Y, x0 - X), .8, 620, 'elec');
            }
        });
    },
    'cleric-dawn'(c) {
        const { S } = c, RAYS = Array.from({ length: 13 }, (_, i) => ({ a: -Math.PI / 2 + (i - 6) * .235 + rnd(-.09, .09), w: rnd(.03, .12), p: rnd(0, 6) }));
        let H = 0, card = (null);
        carry(c, { trail: .5, hit: .5 });
        c.on.push((f) => { S.hop(f.x, f.y, 1); });
        rig(c, 1850, ({ t, dt, s, X }) => {
            var _a;
            if (s < 0)
                return;
            if (!H) {
                const n = (_a = S.cube().parentElement) === null || _a === void 0 ? void 0 : _a.querySelector('.r3-card');
                card = n instanceof HTMLElement ? n : null;
                H = S.h - ((card === null || card === void 0 ? void 0 : card.offsetHeight) || 0);
            }
            const edge = card && s < 700 ? Math.max(H, card.getBoundingClientRect().top - S.cube().getBoundingClientRect().top) : H;
            const g = S.lo, W = S.w, up = out(part(s, 0, 760), 1.8), off = both(part(s, 1250, 1840)), a = Math.min(1, s / 160) * (1 - off), r = clamp(W * .16, 58, 130), sx = mix(X, W / 2, .5), sy = H + r * (1.05 - 1.15 * up), far = Math.hypot(W, H) * 1.05;
            g.save();
            g.beginPath();
            g.rect(0, 0, W, edge);
            g.clip();
            const sky = g.createLinearGradient(0, H, 0, H * mix(.8, .1, up));
            sky.addColorStop(0, `rgba(255, 176, 104, ${.4 * a})`);
            sky.addColorStop(.5, `rgba(255, 206, 140, ${.15 * a})`);
            sky.addColorStop(1, 'rgba(255, 214, 160, 0)');
            g.fillStyle = sky;
            g.fillRect(0, 0, W, edge);
            g.save();
            g.globalCompositeOperation = 'lighter';
            for (const o of RAYS) {
                const b = o.a + Math.sin(t / 900 + o.p) * .035, L = far * up * (.8 + .2 * Math.sin(o.p * 5)), l = g.createRadialGradient(sx, sy, r * .8, sx, sy, Math.max(r, L));
                l.addColorStop(0, `rgba(255, 226, 150, ${.34 * a})`);
                l.addColorStop(.45, `rgba(255, 210, 130, ${.13 * a})`);
                l.addColorStop(1, 'rgba(255, 200, 120, 0)');
                g.fillStyle = l;
                g.beginPath();
                g.moveTo(sx, sy);
                g.lineTo(sx + Math.cos(b - o.w) * L, sy + Math.sin(b - o.w) * L);
                g.lineTo(sx + Math.cos(b + o.w) * L, sy + Math.sin(b + o.w) * L);
                g.fill();
            }
            g.restore();
            for (const d of c.dice) {
                const e = Math.atan2(d.y - sy, d.x - sx), L = d.r * mix(9, 2.6, up), px = -Math.sin(e) * d.r * .8, py = Math.cos(e) * d.r * .8, l = g.createLinearGradient(d.x, d.y, d.x + Math.cos(e) * L, d.y + Math.sin(e) * L);
                l.addColorStop(0, `rgba(26, 12, 32, ${.6 * a})`);
                l.addColorStop(1, 'rgba(36, 18, 40, 0)');
                g.fillStyle = l;
                g.beginPath();
                g.moveTo(d.x + px, d.y + py);
                g.lineTo(d.x + Math.cos(e) * L + px * 1.3, d.y + Math.sin(e) * L + py * 1.3);
                g.lineTo(d.x + Math.cos(e) * L - px * 1.3, d.y + Math.sin(e) * L - py * 1.3);
                g.lineTo(d.x - px, d.y - py);
                g.fill();
            }
            const y = sy + off * r * 1.4, disc = g.createRadialGradient(sx, y, 0, sx, y, r);
            disc.addColorStop(0, '#fff8dc');
            disc.addColorStop(.7, '#ffd67e');
            disc.addColorStop(1, '#f59a4a');
            g.globalAlpha = a;
            g.fillStyle = disc;
            g.beginPath();
            g.arc(sx, y, r, 0, TAU);
            g.fill();
            g.globalAlpha = 1;
            S.light(g, sx, y, r * 3, .5 * a, '255, 190, 110');
            g.restore();
            if (Math.random() < 40 * dt * a)
                S.spark(rnd(0, W), H * rnd(.5, 1), rnd(-8, 8), rnd(-70, -20), 'rad', { fall: -14, life: rnd(.7, 1.3), r: rnd(.6, 1.6) });
        });
    },
};
const DOMS = ['knowledge', 'life', 'light', 'nature', 'tempest', 'trickery', 'war', 'death', 'arcana', 'forge', 'grave', 'order', 'peace', 'twilight'];
export const BOOK = {
    ...Object.fromEntries(DOMS.flatMap((d) => [`${d}-blessed-strikes`, `${d}-blessed-strikes-cantrip`]).map((id) => [id, (['cleric-censer'])])),
    'life-divine-strike': ['cleric-mend'], 'twilight-divine-strike': ['cleric-mend', { dusk: true }], 'nature-divine-strike': ['cleric-bush'], 'tempest-divine-strike': ['cleric-storm'],
    'trickery-divine-strike': ['cleric-trick'], 'war-divine-strike': ['cleric-standard'], 'death-divine-strike': ['cleric-scythe'],
    'wrath-of-the-storm': ['cleric-answer'], 'radiance-of-the-dawn': ['cleric-dawn'],
};
export const GIFTS = {
    'touch-of-death'(S, d) {
        const T = 430, A = 2.25, X = d.x, Y = d.y, veins = Array.from({ length: 9 }, (_, i) => { const a = Math.PI / 2 + .75 + i / 8 * (TAU - 1.5) + rnd(-.14, .14), l = d.r * rnd(1.9, 3); return jag(X + Math.cos(a) * d.r * .8, Y + Math.sin(a) * d.r * .8, X + Math.cos(a) * l, Y + Math.sin(a) * l, 20, 3); });
        let hit = false;
        S.run((t, dt) => {
            var _a, _b, _c, _d;
            if (t > 1450)
                return false;
            const s = t - T, near = both(part(t, 0, T)), off = inn(part(s, 330, 760), 1.5), D = d.r * .62 + mix(d.r * 6 + 150, 0, near) + off * (d.r * 6 + 170), x = X - Math.cos(A) * D, y = Y - Math.sin(A) * D, touch = part(s, -90, 0) - part(s, 60, 260), g = S.hi, l = S.lo;
            if (s > 0) {
                const q = out(part(s, 0, 260), 1.8), a = 1 - part(s, 560, 1000);
                for (const p of veins) {
                    const n = Math.max(2, Math.round(p.length * q));
                    for (const [w, col] of ([[5, 'rgba(120, 90, 160, .5)'], [1.8, '#dccbf0']])) {
                        l.globalAlpha = a;
                        l.lineCap = l.lineJoin = 'round';
                        l.strokeStyle = col;
                        l.lineWidth = w;
                        l.beginPath();
                        for (const z of p.slice(0, n))
                            l.lineTo(...z);
                        l.stroke();
                    }
                }
                l.globalAlpha = 1;
            }
            at(g, x, y, A, 1, 1, () => boneFinger(g, clamp(d.r * .3, 8, 13), .5 * touch));
            if (!hit && s >= 0) {
                hit = true;
                if (lies(d))
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 5, turn: .1, dx: 0 });
                (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.thud) === null || _d === void 0 ? void 0 : _d.call(_c, .35);
                for (let i = 16; i--;) {
                    const a = rnd(0, TAU);
                    S.puff('necro', X + Math.cos(a) * d.r * .8, Y + Math.sin(a) * d.r * .8, Math.cos(a) * rnd(10, 60), Math.sin(a) * rnd(10, 60) - 26, 5, rnd(12, 22), rnd(.4, .8), { a: .5, lo: true });
                }
            }
            if (s > 60 && s < 460 && Math.random() < 90 * dt) {
                const a = rnd(0, TAU), p = S.spark(X + Math.cos(a) * d.r * 2, Y + Math.sin(a) * d.r * 2, 0, 0, 'necro', { life: .5, fall: 0, len: .03 });
                p.to = { x, y, k: 90 };
            }
            return undefined;
        });
    },
};
export const REDO = {
    'destructive-wrath'(S, r, go) {
        const T = 300, END = 760, few = r.dice.slice(0, 8), top = few.map((d, i) => ([-60 + i * 26, Math.min(-40, d.y - 420)])), to = few.map((d) => ([d.x, d.y]));
        let next = 0, hit = false, set = ([]);
        S.run((t, dt) => {
            var _a, _b;
            if (t > END)
                return false;
            const g = S.hi, wait = part(t, 0, T), off = 1 - part(t, T + 170, END);
            if (t < T)
                for (const d of few) {
                    S.light(S.lo, d.x, d.y, d.r * (3.4 - 1.6 * wait), .5 * wait, '150, 180, 255');
                    if (Math.random() < 90 * dt) {
                        const a = rnd(0, TAU), z = d.r * rnd(2, 3.2), p = S.spark(d.x + Math.cos(a) * z, d.y + Math.sin(a) * z, -Math.sin(a) * 120, Math.cos(a) * 120, 'elec', { life: .3, fall: 0, len: .03 });
                        p.to = { x: d.x, y: d.y, k: 120 };
                    }
                }
            if (t < T)
                return undefined;
            if (t > next) {
                next = t + 46;
                set = to.map((p, i) => jag(top[i][0], top[i][1], p[0], p[1], 120, 6));
            }
            if (off > 0)
                for (const p of set)
                    volt(g, p, 2.6 * off + .5, off);
            if (!hit) {
                hit = true;
                for (const [x, y] of to) {
                    S.hop(x, y, 1.4);
                    crack(S, x, y, { n: 7, len: 70, rgb: '200, 220, 255', w: 2 });
                    burst(S, x, y, 30, -Math.PI / 2, 2, 560, 'elec');
                }
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1);
                const p = mid(few);
                peal(S, p.x, p.y, { R: Math.min(260, S.w * .42), k: 1.1, n: 3, ms: 560 });
                go({ a: .75, k: 1.25 });
            }
            return undefined;
        });
    },
};
