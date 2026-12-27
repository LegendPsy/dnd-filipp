// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/barbarian-rolls.js
import { clamp, inn, mix, out, both, part, rnd } from '../kit.js';
import { carry, mid } from '../../roll-fx/forms.js';
import { crack, volt } from '../../roll-fx/draw.js';
import { dent } from './trace.js';
import { at, breaker, DARK, greataxe, hash, ink, KIN, line, pauldron, PELT, poly, run, spineTail, targe, TAU } from './barbarian-draw.js';
const bump = (c, h, dx = 0, turn = .14) => { var _a, _b; for (const d of c.dice)
    if (d.die.state === 'rest')
        (_b = (_a = c.S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h, turn: rnd(-turn, turn), dx }); };
function rig(c, END, draw, beats = []) {
    let end = -1, n = 0, R = 0, seen = false;
    const p = { x: 0, y: 0, r: 0 };
    c.on.push(() => { end = c.S.now; });
    c.S.run((t, dt) => {
        if (end < 0)
            return t < 3000;
        const s = c.S.now - end;
        if (s > END)
            return false;
        const m = mid(c.dice);
        let r0 = 0;
        for (const d of c.dice)
            r0 = Math.max(r0, Math.hypot(d.x - m.x, d.y - m.y) + d.r);
        const f = seen ? 1 - Math.exp(-dt * (s < 450 ? 16 : 5)) : 1;
        seen = true;
        p.x = mix(p.x, m.x, f);
        p.y = mix(p.y, m.y, f);
        p.r = m.r;
        R = mix(R, Math.max(R * .8, r0), f);
        while (n < beats.length && s >= beats[n][0])
            beats[n++][1](p.x, p.y, R);
        draw({ t, dt, s, X: p.x, Y: p.y, R, r: p.r });
        return undefined;
    });
}
const hole = (g, x, y, r, seed) => { for (const [k, c] of ([[1.5, '#cfd6e2'], [1, '#2b2434']])) {
    g.beginPath();
    for (let i = 0; i < 11; i++) {
        const a = i / 11 * TAU, z = r * k * mix(.72, 1.15, hash(seed + i * 1.3));
        g.lineTo(x + Math.cos(a) * z, y + Math.sin(a) * z * .82);
    }
    g.closePath();
    g.fillStyle = c;
    g.fill();
} };
const whip = (a, b, bend, t) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return run(26, (u) => { const w = Math.sin(u * Math.PI) * bend + Math.sin(u * 7.5 + t / 70) * 15 * u * (1 - u) * 4; return [mix(a[0], b[0], u) - dy / L * w, mix(a[1], b[1], u) + dx / L * w]; }); };
const sword = (g, L) => { const w = L * .06; poly(g, [[0, 0], [-L * .13, -w], [-L * .74, -w], [-L * .74, w], [-L * .13, w]], true); ink(g, '#b9c4d3', 1.7, '#1d222c'); poly(g, [[-L * .02, 0], [-L * .14, -w * .8], [-L * .74, -w * .8], [-L * .74, -w * .1]], true); g.fillStyle = '#f2f6fb'; g.fill(); g.beginPath(); g.roundRect(-L * .78, -w * 3, L * .05, w * 6, 2); ink(g, '#c08a3e', 1.6, '#24140a'); g.beginPath(); g.roundRect(-L * .96, -w * .7, L * .18, w * 1.4, 2); ink(g, '#5a3420', 1.4, '#1a0d07'); g.beginPath(); g.arc(-L * .97, 0, w * 1.1, 0, TAU); ink(g, '#c08a3e', 1.4, '#24140a'); };
export const FORMS = {
    'barbarian-spikes'(c) {
        const { S } = c, HIT = 400, A = -.32, C = Math.cos(A), N = Math.sin(A);
        let holes = [];
        carry(c, { trail: .3, hit: .4 });
        rig(c, 1180, ({ s, X, Y, r }) => {
            const z = r * 1.25, go = inn(part(s, 150, HIT), 1.7), back = both(part(s, HIT + 90, HIT + 420)), D = (1 - go) * (X + 160) + back * (X + 160) + r * .9 - z * .5 * hold(s, HIT), x = X - C * D, y = Y - N * D;
            const heal = both(part(s, 830, 1150));
            if (heal < 1) {
                S.lo.save();
                S.lo.globalAlpha = 1 - heal;
                holes.forEach(([u, v], i) => hole(S.lo, u, v, r * .2 * (1 - heal * .6), i * 20));
                S.lo.restore();
            }
            if (s > 150 && back < 1) {
                at(S.hi, x, y, A, 1, 1, () => { limbSleeve(S.hi, z); pauldron(S.hi, z, 1); });
                if (go > .2 && go < 1)
                    for (let i = 2; i--;)
                        S.dot('s', x - C * z + rnd(-6, 6), y + rnd(-1, 1) * z, -C * 90, 0, { ramp: [[.5, '#ffffff'], [1, '#8d97a8']], r: rnd(.8, 1.8), life: .2, fall: 0 });
            }
        }, [[HIT, (X, Y, R) => { var _a, _b; S.hop(X, Y, 1.5); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1); bump(c, 22, 26, .5); holes = [-1, 0, 1].map((i) => [X - C * R * .55 - N * i * R * .42, Y - N * R * .55 + C * i * R * .42]); crack(S, X - C * R * .4, Y, { n: 5, len: 62, ms: 520, dir: A, spread: 1.5, rgb: '214, 222, 236', w: 2 }); for (let i = 26; i--;) {
                    const b = A + rnd(-.9, .9), v = rnd(120, 520);
                    S.spark(X - C * R * .5, Y, Math.cos(b) * v, Math.sin(b) * v - 60, 'steel', { life: rnd(.2, .5) });
                } }]]);
    },
    'barbarian-elk'(c) {
        const { S } = c, k = clamp(S.w / 402, 1, 1.25), FIRST = 80, GAP = 235, N = 6, UNDER = 2, STEP = clamp(S.w * .27, 104, 150), END = 2300;
        carry(c, { trail: .4, hit: .7 });
        const prints = [];
        let n = 0;
        const DUST = ([[.4, '#f3e4c4'], [.7, '#c98a4e'], [1, '#6b3b1e']]);
        rig(c, END, ({ s, X, Y, R }) => {
            var _a, _b, _c, _d;
            for (const o of prints)
                dent(S.lo, 'split', o.x, o.y, 17 * k, o.a, part(s, o.t, o.t + 40) * (1 - both(part(s, END - 650 + (o.x - X) * .5, END - 250 + (o.x - X) * .5))), '222, 184, 128');
            while (n < N * 2 && s >= FIRST + Math.floor(n / 2) * GAP + (n % 2) * 85) {
                const i = Math.floor(n / 2), back = n % 2 === 0, x = X + (i - UNDER) * STEP + (back ? -26 : 20) * k, y = Y + 16 * k, hit = i === UNDER && !back;
                n++;
                for (const m of [-1, 1])
                    prints.push({ x: x + m * 5 * k, y: y + m * (back ? 15 : 11) * k, a: Math.PI / 2 + m * .1, t: s });
                S.hop(x, y, hit ? 1.6 : .9);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, hit ? 1.2 : .6);
                for (let j = 9; j--;)
                    S.puff('dust', x + rnd(-16, 10), y + rnd(-6, 16), rnd(-190, -20), rnd(-70, -8), 5, rnd(14, 26), rnd(.35, .65), { a: .7 });
                for (let j = 8; j--;)
                    S.dot('s', x, y, rnd(-260, 30), rnd(-220, -20), { ramp: DUST, r: rnd(1, 2.4), life: rnd(.25, .5), fall: 800 });
                if (!hit)
                    continue;
                for (const d of c.dice) {
                    if (d.die.state === 'rest')
                        (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 46, turn: rnd(.4, .8), dx: 16 });
                    for (let j = 18; j--;) {
                        const a = rnd(-2.2, -.4), v = rnd(140, 480);
                        S.dot('s', d.x, d.y + d.r * .6, Math.cos(a) * v, Math.sin(a) * v, { ramp: DUST, r: rnd(1, 2.8), life: rnd(.35, .7), fall: 800 });
                    }
                }
                crack(S, X, Y + R * .5, { n: 6, len: 66, ms: 900, w: 1.8 });
            }
            const u = (s - FIRST) / GAP;
            if (u > 0 && u < N && Math.random() < .5)
                S.puff('dust', X + (u - UNDER) * STEP - rnd(30, 70) * k, Y + rnd(-6, 26) * k, -rnd(40, 150), rnd(-40, -6), 6, rnd(20, 34), rnd(.45, .8), { a: .5 });
        });
    },
    'barbarian-sea'(c) {
        const { S } = c, IN = [20, 380], BOLT = 470;
        let nets = [];
        let flick = 0;
        carry(c, { trail: .8, hit: .6 });
        c.on.push((f) => { S.hop(f.x, f.y, .9); });
        const FOAM = ([[.4, '#ffffff'], [1, '#6fc3e2']]);
        rig(c, 1140, ({ t, dt, s, X, Y, R }) => {
            const L = clamp(R * 1.9, 96, 210), H = clamp(R * 1.1, 62, 104), q = inn(part(s, IN[0], IN[1]), 1.15), dry = both(part(s, 820, 1120)), wet = out(part(s, IN[1] - 120, IN[1] + 160), 1.5) * (1 - .5 * dry), g = S.lo;
            if (wet > .02 && dry < 1) {
                g.save();
                g.globalAlpha = 1 - dry;
                g.beginPath();
                for (let i = 0; i <= 30; i++) {
                    const a = i / 30 * TAU, z = L * wet * (1 + .13 * Math.sin(a * 3 + 1) + .07 * Math.sin(a * 5 + t / 160));
                    g.lineTo(X + Math.cos(a) * z, Y + 8 + Math.sin(a) * z * .6);
                }
                g.closePath();
                const l = g.createRadialGradient(X, Y, 6, X, Y, L * 1.1);
                l.addColorStop(0, 'rgba(92, 184, 226, .85)');
                l.addColorStop(1, 'rgba(24, 92, 142, .8)');
                ink(g, l, 1.4, 'rgba(200, 240, 255, .8)');
                g.clip();
                g.strokeStyle = 'rgba(214, 244, 255, .55)';
                g.lineWidth = 1.8;
                for (let i = -4; i <= 4; i++) {
                    g.beginPath();
                    for (let j = 0; j <= 14; j++)
                        g.lineTo(X - L * 1.2 + j / 14 * L * 2.4, Y + 8 + i * L * .13 + Math.sin(j * .9 + i * 2 + t / 100) * 4);
                    g.stroke();
                }
                g.restore();
            }
            const z = 1 - inn(part(s, IN[1] - 40, IN[1] + 200), 1.2);
            if (z > .03) {
                const x = mix(-H * 2, X, q);
                g.save();
                g.globalAlpha = Math.min(1, z * 1.6);
                at(g, x, Y + H * .55, 0, 1, z, () => breaker(g, H * 1.8, H, clamp(part(s, IN[0] + 90, IN[1])), t));
                g.restore();
                if (Math.random() < 36 * dt)
                    S.dot('s', x + rnd(-.2, .8) * H, Y - H * rnd(.1, .6) * z, rnd(20, 240), rnd(-160, 40), { ramp: FOAM, r: rnd(1, 2.4), life: rnd(.25, .5), fall: 700 });
            }
            const b = part(s, BOLT - 20, BOLT) * (1 - part(s, BOLT + 130, BOLT + 230)), net = part(s, BOLT, BOLT + 60) * (1 - part(s, BOLT + 330, BOLT + 440));
            if (s >= flick) {
                flick = s + 45;
                const wob = (a, e, amp) => run(11, (u) => { const m = Math.sin(u * Math.PI) * amp; return [mix(a[0], e[0], u) + rnd(-m, m), mix(a[1], e[1], u) + rnd(-m, m)]; });
                nets = [{ pts: wob([X - 190, -50], [X - R * .2, Y - R * .2], 34), n: 0 }, ...Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU + rnd(-.3, .3); return { pts: wob([X, Y], [X + Math.cos(a) * L * rnd(.6, 1), Y + 8 + Math.sin(a) * L * .56], 13), n: 1 }; })];
            }
            for (const o of nets)
                if (o.n ? net > .02 : b > .02)
                    volt(o.n ? S.lo : S.hi, o.pts, o.n ? 1.5 : 3, o.n ? net * .9 : b);
            if (net > .1)
                S.light(S.lo, X, Y, L * 1.2, .3 * net, '150, 200, 255');
            if (net > .2 && Math.random() < 16 * dt)
                bump(c, 6, 0, .1);
        }, [[IN[1], (X, Y, R) => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .5); bump(c, 9, 12); for (let i = 26; i--;)
                    S.dot('s', X + rnd(-1, 1) * R, Y + R * .4, rnd(-200, 260), rnd(-260, -30), { ramp: FOAM, r: rnd(1, 3), life: rnd(.3, .6), fall: 800 }); }], [BOLT, (X, Y) => { var _a, _b; S.hop(X, Y, 1.5); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1); bump(c, 24, 0, .4); for (let i = 34; i--;) {
                    const a = rnd(0, TAU), v = rnd(120, 560);
                    S.spark(X, Y, Math.cos(a) * v, Math.sin(a) * v * .8, 'elec', { life: rnd(.2, .5) });
                } }]]);
    },
    'barbarian-shield'(c) {
        const { S } = c, UP = [40, 330], HIT = 520, OFF = [840, 1160], GOLD = ([[.4, '#fffbe8'], [1, '#c9963c']]);
        carry(c, { trail: .4, hit: .5 });
        rig(c, 1180, ({ dt, s, X, Y, R }) => {
            const r = clamp(R * 1.3, 74, 136), q = out(part(s, UP[0], UP[1]), 2), off = both(part(s, OFF[0], OFF[1])), al = Math.min(1, q * 1.6) * (1 - off), j = s > HIT ? Math.exp(-(s - HIT) / 170) * Math.sin((s - HIT) / 21) : 0, g = S.lo;
            if (al <= .01)
                return;
            S.light(g, X, Y, r * 1.7, .3 * al, '255, 220, 150');
            g.save();
            g.globalAlpha = al;
            at(g, X + 5 * j, Y + 4 * Math.abs(j) - 20 * off, .06 * j, mix(.12, 1, q) * (1 + .02 * j), 1, () => ghostShield(g, r));
            g.restore();
            const ring = part(s, HIT, HIT + 360);
            if (ring > 0 && ring < 1)
                for (let i = 0; i < 3; i++) {
                    const u = clamp(ring * 1.4 - i * .18);
                    if (u <= 0 || u >= 1)
                        continue;
                    S.hi.save();
                    S.hi.globalAlpha = Math.sin(u * Math.PI) * .8;
                    S.hi.beginPath();
                    S.hi.arc(X + r * .45, Y - r * .72, r * (.2 + u * 1.1), Math.PI * .45, Math.PI * 1.15);
                    S.hi.strokeStyle = '#fff1c4';
                    S.hi.lineWidth = 3 * (1 - u) + .8;
                    S.hi.lineCap = 'round';
                    S.hi.stroke();
                    S.hi.restore();
                }
            const f = part(s, HIT - 230, HIT), b = part(s, HIT, HIT + 430), hx = X + r * .45, hy = Y - r * .72, L = r * .92;
            if (f > 0 && b < 1) {
                const D = (1 - inn(f, 1.5)) * (hy + 180), x = hx + D * .6 + 190 * b, y = hy - D - Math.sin(b * 2.2) * 120 + 90 * b * b, a = mix(2.9, 2.0, f) - 7 * b;
                S.hi.save();
                S.hi.globalAlpha = 1 - inn(b, 3);
                at(S.hi, x, y, a, 1, 1, () => { S.hi.translate(-L, -L * .26); greataxe(S.hi, L, L * .28, ['#e4ddd2', '#7d746c', '#3c3733']); });
                S.hi.restore();
            }
            if (off > 0 && Math.random() < 60 * dt) {
                const a = rnd(0, TAU), z = r * rnd(.2, 1);
                S.dot('s', X + Math.cos(a) * z, Y + Math.sin(a) * z - 20 * off, rnd(-20, 20), rnd(-110, -40), { ramp: GOLD, r: rnd(.8, 2.2), life: rnd(.4, .8), fall: -60 });
            }
        }, [[HIT, (X, Y, R) => { var _a, _b; const r = clamp(R * 1.3, 74, 136), x = X + r * .45, y = Y - r * .72; S.hop(x, y, 1.4); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1); bump(c, 18, -6); for (let i = 34; i--;) {
                    const a = rnd(-Math.PI, .3), v = rnd(90, 500);
                    S.spark(x, y, Math.cos(a) * v, Math.sin(a) * v, i % 3 ? 'gold' : 'steel', { life: rnd(.2, .55) });
                } }]]);
    },
    'barbarian-tail'(c) {
        const { S } = c, HIT = 420;
        carry(c, { trail: .3, hit: .4 });
        rig(c, 1150, ({ s, t, X, Y, R, r }) => {
            const root = ([X + S.w * .3 + 60, S.h + 60]), wind = both(part(s, 0, 240)), lash = inn(part(s, 250, HIT), 1.6), back = both(part(s, HIT + 170, HIT + 560)), stuck = hold(s, HIT);
            const tx = X + r * .5, ty = Y + r * .75, w0 = ([X + S.w * .32, Y - 30]), tip = ([mix(mix(root[0], w0[0], wind), tx, lash), mix(mix(root[1], w0[1], wind), ty, lash)]), e = ([mix(tip[0], root[0], back), mix(tip[1], root[1] + 40, back)]);
            if (s < HIT + 560 && s > 10)
                spineTail(S.hi, whip(root, e, mix(-70, 104, lash) * (1 - back * .5) + 10 * stuck * Math.sin(s / 16), t), clamp(r * .8, 19, 34), 1);
            if (lash > .1 && lash < 1)
                for (let i = 3; i--;)
                    S.dot('s', e[0] + rnd(-6, 6), e[1] + rnd(-6, 6), 0, 0, { ramp: [[.5, '#f0e2cc'], [1, '#6b4a30']], r: rnd(.8, 2), life: .18, fall: 0 });
            const h = part(s, HIT, HIT + 40) * (1 - both(part(s, 860, 1140)));
            if (h > .02) {
                S.lo.save();
                S.lo.globalAlpha = h;
                hole(S.lo, tx - 2, ty, r * .24, 5);
                S.lo.restore();
            }
        }, [[HIT, (X, Y, R) => { var _a, _b; S.hop(X, Y, 1.5); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1); bump(c, 30, -20, .6); crack(S, X + R * .3, Y + R * .5, { n: 6, len: 66, ms: 520, dir: Math.PI * .9, spread: 2.2, rgb: '240, 226, 204', w: 2 }); for (let i = 26; i--;) {
                    const a = Math.PI + rnd(-.8, 1.2), v = rnd(110, 480);
                    S.dot('s', X + R * .3, Y + R * .5, Math.cos(a) * v, Math.sin(a) * v - 60, { ramp: [[.4, '#fff3dc'], [1, '#7a5636']], r: rnd(1, 2.6), life: rnd(.25, .55), fall: 700 });
                } }]]);
    },
    'barbarian-swipe'(c) {
        const { S } = c, HIT = 470;
        carry(c, { trail: .3, hit: .4 });
        rig(c, 1200, ({ s, t, X, Y, r }) => {
            const root = ([X - S.w * .3 - 60, S.h + 60]), mx = X - r * 1.25, my = Y - r * 1.5, up = both(part(s, 30, 300)), sw = inn(part(s, 320, HIT), 1.6), thru = out(part(s, HIT, HIT + 150)), back = both(part(s, HIT + 200, HIT + 580));
            const a0 = ([X - S.w * .3, Y + 60]), p1 = ([mix(mix(root[0], a0[0], up), mx, sw) + 74 * thru, mix(mix(root[1], a0[1], up), my, sw) - 46 * thru]), e = ([mix(p1[0], root[0], back), mix(p1[1], root[1] + 40, back)]);
            const f = inn(part(s, 170, HIT), 1.25), b = (s - HIT) / 1000, L = clamp(r * 3.1, 92, 150), A = .98, D = (1 - f) * (my + 260);
            if (s > 170 && s < HIT + 620) {
                const x = s < HIT ? mx + 8 - Math.cos(A) * D : mx + 8 + 300 * b, y = s < HIT ? my + 8 - Math.sin(A) * D : my - 640 * b + 700 * b * b;
                S.hi.save();
                S.hi.globalAlpha = 1 - part(s, HIT + 480, HIT + 620);
                at(S.hi, x, y, s < HIT ? A : A - 15 * b, 1, 1, () => { if (s >= HIT)
                    S.hi.translate(L * .5, 0); sword(S.hi, L); });
                S.hi.restore();
            }
            if (s > 30 && s < HIT + 580)
                spineTail(S.hi, whip(root, e, mix(64, -96, sw) * (1 - back * .5) - 20 * thru * (1 - back), t), clamp(r * .8, 19, 34), -1);
        }, [[HIT, (X, Y, R) => { var _a, _b; const x = X - R * .8, y = Y - R; S.hop(x, y, 1.2); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7); bump(c, 12, 5); for (let i = 34; i--;) {
                    const a = -.9 + rnd(-1, 1), v = rnd(120, 560);
                    S.spark(x, y, Math.cos(a) * v, Math.sin(a) * v, i % 3 ? 'steel' : 'gold', { life: rnd(.2, .5) });
                } }]]);
    },
    'barbarian-rabid'(c) {
        const { S } = c, SNAP = 330, DRY = [1000, 1400], N = 9;
        carry(c, { trail: .6, hit: .5 });
        let quake = 0;
        const veins = [];
        for (let i = 0; i < N * 2; i++) {
            const up = i < N, q = (i % N + .5) / N, a0 = up ? mix(-Math.PI * .92, -Math.PI * .08, q) : mix(Math.PI * .92, Math.PI * .08, q);
            let a = a0, x = 0, y = 0;
            const pts = ([[0, 0]]), n = 7 + Math.floor(rnd(0, 5));
            for (let j = 0; j < n; j++) {
                a += rnd(-.55, .55);
                a = mix(a, a0, .3);
                x += Math.cos(a) * 15;
                y += Math.sin(a) * 13;
                pts.push([x, y]);
                if (j > 1 && Math.random() < .42) {
                    const b = a + (Math.random() < .5 ? -.8 : .8), sub = ([[x, y]]);
                    let u = x, v = y;
                    for (let k = 0; k < 3; k++) {
                        u += Math.cos(b + rnd(-.4, .4)) * 11;
                        v += Math.sin(b + rnd(-.4, .4)) * 10;
                        sub.push([u, v]);
                    }
                    veins.push({ q, up, pts: sub, w: 2, d: .35 + j / n * .5 });
                }
            }
            veins.push({ q, up, pts, w: 3.6, d: 0 });
        }
        rig(c, 1420, ({ s, t, X, Y, R, r }) => {
            const E = R * 1.25, sp = (q, up) => { const a = up ? mix(-Math.PI * .92, -Math.PI * .08, q) : mix(Math.PI * .92, Math.PI * .08, q); return ([X + Math.cos(a) * E, Y + Math.sin(a) * E * .86]); }, dry = both(part(s, ...((DRY)))), g = S.lo;
            const j = inn(part(s, 150, SNAP), 1.8), open = part(s, 60, 190), gone = part(s, SNAP + 60, SNAP + 190);
            if (open > 0 && gone < 1) {
                S.hi.save();
                S.hi.globalAlpha = open * (1 - gone);
                for (const up of [true, false]) {
                    const m = up ? -1 : 1, lift = (1 - j) * r * 1.6 * m;
                    for (let i = 0; i < N; i++) {
                        const [x, y] = sp((i + .5) / N, up), L = r * (i % 4 === 1 || i === N - 2 ? .82 : .55);
                        at(S.hi, x, y + lift, 0, 1, m, () => { S.hi.beginPath(); S.hi.moveTo(-r * .16, L); S.hi.quadraticCurveTo(-r * .12, L * .3, 0, 0); S.hi.quadraticCurveTo(r * .12, L * .3, r * .16, L); S.hi.closePath(); ink(S.hi, PELT.bone, 1.6, PELT.edge); });
                    }
                }
                S.hi.restore();
            }
            if (s < SNAP)
                return;
            g.save();
            g.globalAlpha = 1 - inn(dry, 2);
            const beat = 1 + .22 * Math.sin(t / 70) * (1 - dry);
            for (const [k, col] of ([[1.9, 'rgba(255, 90, 80, .5)'], [1, '#3a0610']]))
                for (const o of veins) {
                    const q = part(s, SNAP + o.d * 420, SNAP + o.d * 420 + 420) * (1 - .6 * dry);
                    if (q <= 0)
                        continue;
                    const [x, y] = sp(o.q, o.up), n = Math.max(2, Math.ceil(q * o.pts.length)), z = clamp(R / 44, .8, 1.5);
                    for (let i = 1; i < n; i++) {
                        const [a, b] = o.pts[i - 1], [u, v] = o.pts[i];
                        g.lineCap = 'round';
                        g.strokeStyle = col;
                        g.lineWidth = o.w * k * beat * (1 - .7 * i / o.pts.length);
                        g.beginPath();
                        g.moveTo(x + a * z, y + b * z);
                        g.lineTo(x + u * z, y + v * z);
                        g.stroke();
                    }
                }
            for (const up of [true, false])
                for (let i = 0; i < N; i++) {
                    const [x, y] = sp((i + .5) / N, up);
                    g.beginPath();
                    g.ellipse(x, y, r * .13, r * .17, 0, 0, TAU);
                    ink(g, '#5a0a14', 1.8, '#ff9a8a');
                }
            g.restore();
            if (s >= quake && s < DRY[0]) {
                quake = s + 105;
                bump(c, 5 + 4 * part(s, SNAP, DRY[0]), 0, .22);
            }
        }, [[SNAP, (X, Y, R) => { var _a, _b; S.hop(X, Y, 1.4); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .9); quake = SNAP + 200; bump(c, 16, 0, .3); for (let i = 26; i--;) {
                    const a = rnd(0, TAU), v = rnd(90, 380);
                    S.spark(X + Math.cos(a) * R, Y + Math.sin(a) * R * .8, Math.cos(a) * v, Math.sin(a) * v, i % 2 ? 'blood' : 'psy', { life: rnd(.25, .55) });
                } }]]);
    },
};
function hold(s, T) { return s < T ? 0 : Math.exp(-(s - T) / 80); }
function ghostShield(g, r) {
    const l = g.createRadialGradient(0, 0, r * .1, 0, 0, r);
    l.addColorStop(0, 'rgba(255, 224, 160, .16)');
    l.addColorStop(.7, 'rgba(232, 178, 96, .3)');
    l.addColorStop(1, 'rgba(255, 222, 156, .62)');
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.fillStyle = l;
    g.fill();
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(255, 220, 156, .4)';
    g.lineWidth = 1.6;
    for (let i = -2; i <= 2; i++) {
        const x = i * r * .3 + r * .06, y = Math.sqrt(Math.max(0, r * r * .74 - x * x));
        if (Math.abs(x) < r * .24)
            for (const m of [-1, 1]) {
                g.beginPath();
                g.moveTo(x, m * y);
                g.lineTo(x, m * r * .3);
                g.stroke();
            }
        else {
            g.beginPath();
            g.moveTo(x, -y);
            g.lineTo(x + Math.sin(i * 9) * 2, y);
            g.stroke();
        }
    }
    for (const [z, w, c] of ([[1, .035, '#fff0c8'], [.86, .02, 'rgba(255, 226, 170, .7)'], [.25, .03, '#fff0c8']])) {
        g.beginPath();
        g.arc(0, 0, r * z, 0, TAU);
        g.strokeStyle = c;
        g.lineWidth = Math.max(1.2, r * w);
        g.stroke();
    }
    g.fillStyle = '#fff6dc';
    for (let i = 0; i < 12; i++) {
        const a = i / 12 * TAU;
        g.beginPath();
        g.arc(Math.cos(a) * r * .93, Math.sin(a) * r * .93, r * .026, 0, TAU);
        g.fill();
    }
    g.strokeStyle = 'rgba(255, 240, 200, .75)';
    g.lineWidth = r * .028;
    for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU + .3;
        g.beginPath();
        g.moveTo(Math.cos(a) * r * .38, Math.sin(a) * r * .38);
        g.quadraticCurveTo(Math.cos(a + .34) * r * .56, Math.sin(a + .34) * r * .56, Math.cos(a) * r * .74, Math.sin(a) * r * .74);
        g.stroke();
    }
}
function limbSleeve(g, z) { line(g, [[-z * 5, z * .5], [-z * .6, 0]], [[z * 1.5, DARK], [z * 1.34, '#5a3a26'], [z * .7, '#7d5538']]); g.strokeStyle = '#8d97a8'; g.lineWidth = z * .12; for (let i = 1; i < 5; i++) {
    g.beginPath();
    g.moveTo(-z * (1.1 + i * .55), -z * .62 + i * z * .05);
    g.lineTo(-z * (1.1 + i * .55), z * .72 + i * z * .05);
    g.stroke();
} }
export const BOOK = {
    'armor-spikes': ['barbarian-spikes'], 'elk-trample': ['barbarian-elk'], 'storm-aura-sea': ['barbarian-sea'], 'spirit-shield': ['barbarian-shield'], tail: ['barbarian-tail'], 'tail-swipe': ['barbarian-swipe'], 'infectious-fury': ['barbarian-rabid'],
};
