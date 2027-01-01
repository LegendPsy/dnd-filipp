// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/redo2-rolls.js
import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { carry, eta, mid } from '../../roll-fx/forms.js';
import { put } from '../lens.js';
import { hash } from './druid-draw.js';
import { BALL, ICES, METEOR, RIPS, ROCKS, SCORCH, SPIKES } from './redo2-lens.js';
const TAU = Math.PI * 2;
const first = (c, f) => { let was = false; c.on.push((h) => { if (was)
    return; was = true; f(h); }); };
const hump = (t, a, b) => Math.sin(part(t, a, b) * Math.PI);
const ball = (g, x, y, r, V, roll, t, pw = 1) => { const a = r * 5.2; return put(g, BALL, x - a / 2, y - a / 2, a, a, Math.min(1.6, 260 / a), { C: [a / 2, a / 2], r, V, ROLL: roll, t: t / 1000 + 1, PW: pw }); };
export const ready = (...l) => { const g = (document.createElement('canvas').getContext('2d')); for (const src of l)
    put(g, src, 0, 0, 2, 2, 1, {}); };
export function album(src, cols, n, w, h, q) {
    const c = document.createElement('canvas'), W = cols * w, H = Math.ceil(n / cols) * h, L = new Float32Array(n * 4), M = new Float32Array(n * 4);
    c.width = Math.ceil(W * q);
    c.height = Math.ceil(H * q);
    const d = (c.getContext('2d'));
    return {
        set(i, l, m = 0) { L.set(l, i * 4); M.set([m, 0, 0, 1], i * 4); },
        paint() { d.setTransform(1, 0, 0, 1, 0, 0); d.clearRect(0, 0, c.width, c.height); d.scale(q, q); put(d, src, 0, 0, W, H, q, { CELL: [w, h], L, M }); M.fill(0); },
        draw(g, i, x, y, dw, dh, up = 1) { g.drawImage(c, (i % cols) * w * q, Math.floor(i / cols) * h * q, w * q, h * q * up, x, y, dw, dh * up); },
    };
}
export function bits(n, make) {
    const l = Array.from({ length: n }, (_, i) => ({ ...make(i), z: 0, S: i * 7.3 + 1, a: rnd(0, 6), b: rnd(0, 6), wa: rnd(-9, 9), wb: rnd(-9, 9) }));
    return { l, go: (dt, draw) => l.forEach((b, i) => {
            b.vz -= 1500 * dt;
            b.z += b.vz * dt;
            if (b.z < 0) {
                b.z = 0;
                b.vz = b.vz < -110 ? -b.vz * .38 : 0;
                b.vx *= .62;
                b.vy *= .62;
                b.wa *= .6;
                b.wb *= .6;
            }
            if (!b.z && !b.vz) {
                const k = Math.max(0, 1 - 4 * dt);
                b.vx *= k;
                b.vy *= k;
                b.wa *= k;
                b.wb *= k;
            }
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.a += b.wa * dt;
            b.b += b.wb * dt;
            draw(b, i);
        }) };
}
export const sphere = (c) => {
    const { S, from } = c, r = clamp(S.w * .085, 28, 40), HIT = 330;
    let hit = false, t1 = -1, x = from.x, y = from.y, x1 = 0, y1 = 0, C = 0, N = -1, path = 0, v = 0;
    carry(c, { trail: .5, hit: .6 });
    first(c, (f) => { t1 = S.now; x1 = x; y1 = y; S.hop(f.x, f.y, .8); });
    S.run((t, dt) => {
        var _a, _b, _c, _d;
        if (t1 < 0 && t > 3000)
            return false;
        const u = t1 < 0 ? -1 : S.now - t1, x0 = x, y0 = y;
        if (u < 0) {
            const e = eta(c), p = e || mid(c.dice), q = .5 * (e ? clamp(t / Math.max(1, t + e.ms)) : 0) ** 1.15;
            x = mix(from.x, p.x, q);
            y = mix(from.y + r * 3 * (1 - q * 2), p.y, q);
        }
        else if (u < HIT) {
            const m = mid(c.dice), q = inn(u / HIT, 1.3);
            x = mix(x1, m.x, q);
            y = mix(y1, m.y, q);
        }
        else {
            x += C * v * dt;
            y += N * v * dt;
        }
        const L = Math.hypot(x - x0, y - y0);
        path += L;
        if (L > .3 && u < HIT) {
            C = mix(C, (x - x0) / L, .5);
            N = mix(N, (y - y0) / L, .5);
            const l = Math.hypot(C, N) || 1;
            C /= l;
            N /= l;
            if (dt > .004)
                v = clamp(L / dt, 420, 760);
        }
        if (u > HIT && (x < -r * 4 || x > S.w + r * 4 || y < -r * 4 || y > S.h + r * 4 || u > 2200))
            return false;
        if (!hit && u >= HIT - 40) {
            hit = true;
            const a = Math.atan2(N, C);
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .8, C * .5, -N * .5);
            S.hop(x, y, 1.4);
            for (const d of c.dice)
                if (d.die.state === 'rest')
                    (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: rnd(18, 26), turn: rnd(-.6, .6), dx: C * 8 + rnd(-6, 6), dy: -N * 8 + rnd(-4, 4) });
            for (let i = 38; i--;) {
                const b = a + rnd(-1.3, 1.3), z = rnd(100, 560);
                S.spark(x, y, Math.cos(b) * z, Math.sin(b) * z, 'fire', { life: rnd(.25, .7) });
            }
        }
        for (let i = Math.ceil(34 * dt); i--;)
            S.spark(x - C * r * rnd(.3, 1.3) + rnd(-r, r) * .6, y - N * r * rnd(.3, 1.3) + rnd(-r, r) * .6, -C * rnd(10, 90) + rnd(-20, 20), -N * rnd(10, 90) - rnd(10, 60), 'fire', { life: rnd(.3, .8), fall: -20, lo: true });
        S.light(S.lo, x, y, r * 4.2, .55, '255, 130, 46');
        if (!ball(S.lo, x, y, r, [C * .85, N * .85], path / r, t))
            for (let i = 3; i--;)
                S.puff('fire', x + rnd(-r, r) * .5, y + rnd(-r, r) * .5, rnd(-14, 14), -rnd(20, 60), r * .6, r, rnd(.15, .3), { add: true, lo: true });
        return undefined;
    });
};
export const meteor = (c) => {
    const { S, from } = c, D = from.x > S.w / 2 ? -1 : 1, seed = rnd(0, 40), LEN = Math.hypot(.62, 1), ux = D * .62 / LEN, uy = 1 / LEN, FLY = 420;
    let hit = -1, X = 0, Y = 0, R = 30;
    carry(c, { trail: .4, hit: .9 });
    ready(BALL, METEOR, SCORCH, ROCKS);
    S.run((t, dt) => {
        if (hit >= 0)
            return false;
        const e = eta(c);
        if (!e)
            return t < 2600;
        X = e.x;
        Y = e.y;
        R = Math.max(30, mid(c.dice).r * 1.35);
        if (e.ms > FLY)
            return undefined;
        const q = inn(1 - e.ms / FLY, 1.15), far = (Y + R * 5) * LEN * (1 - q), x = X - ux * far, y = Y - uy * far, r = R * mix(1.25, 1, q), g = S.hi;
        S.light(S.lo, X, Y, 90 * q + 10, .55 * q, '255, 130, 40');
        S.light(g, x, y, r * 3.4, .5, '255, 130, 46');
        ball(g, x - ux * r * .5, y - uy * r * .5, r * .92, [ux, uy], 0, t);
        for (let i = Math.ceil(110 * dt); i--;)
            S.puff('fire', x - ux * r * rnd(.6, 2.2) + rnd(-r, r) * .45, y - uy * r * rnd(.6, 2.2) + rnd(-r, r) * .45, ux * 160 + rnd(-30, 30), uy * 160 + rnd(-30, 30), r * .42, r * rnd(.5, .85), rnd(.18, .36), { a: .85, add: true });
        for (let i = Math.ceil(50 * dt); i--;)
            S.spark(x + rnd(-r, r) * .7, y + rnd(-r, r) * .7, -ux * rnd(40, 200) + rnd(-60, 60), -uy * rnd(40, 200) + rnd(-60, 60), 'fire', { life: rnd(.3, .7), fall: 200 });
        const s = r * 2.35;
        put(g, METEOR, x - s / 2, y - s / 2, s, s, clamp(150 / s, 1.2, 2.4), { S: seed, A: [t / 190, t / 260, .4], HOT: 1, FW: [ux, -uy, 0] });
        return undefined;
    });
    first(c, (f) => {
        var _a, _b;
        const rocks = album(ROCKS, 4, 8, 56, 56, 1.6);
        hit = S.now;
        X = f.x;
        Y = f.y;
        S.hop(X, Y, 1.7);
        (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7, ux * .4, -uy * .5);
        const END = 1900, RAD = clamp(S.w * .3, 96, 130);
        for (let i = 34; i--;) {
            const a = rnd(0, TAU), v = rnd(90, 460);
            S.spark(X, Y, Math.cos(a) * v, Math.sin(a) * v * .9, 'fire', { life: rnd(.3, .8) });
        }
        for (let i = 14; i--;) {
            const a = rnd(0, TAU), v = rnd(90, 280);
            S.shard(X, Y, Math.cos(a) * v, Math.sin(a) * v * .8, rnd(2, 4.4), ['#5b463c', '#2c211f', '#ff8a34'], { vz: rnd(130, 330), life: rnd(.55, .95) });
        }
        for (let i = 16; i--;) {
            const a = rnd(0, TAU), v = rnd(60, 240);
            S.puff('fire', X + Math.cos(a) * 10, Y + Math.sin(a) * 10, Math.cos(a) * v, Math.sin(a) * v * .9, 12, rnd(26, 42), rnd(.25, .5), { a: .8, add: true });
        }
        for (let i = 8; i--;)
            S.puff('dust', X + rnd(-20, 20), Y + rnd(-10, 10), rnd(-110, 110), rnd(-80, 0), 10, 36, rnd(.6, 1), { a: .4 });
        const fly = bits(8, (i) => { const a = Math.atan2(uy, ux) + (i - 3.5) * .62 + rnd(-.25, .25), v = rnd(110, 250); return { x: X + Math.cos(a) * 8, y: Y + Math.sin(a) * 8, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .85, vz: rnd(190, 380), s: R * [1.15, .8, .62, .95, .5, .72, .55, .85][i] }; });
        S.run((t, dt) => {
            if (t >= END)
                return false;
            const cool = part(t, 60, 1350), gone = inn(part(t, 1480, END), 1.5), A = RAD * 2.6;
            S.light(S.lo, X, Y, RAD * 1.5, .6 * (1 - part(t, 0, 900)), '255, 120, 36');
            put(S.lo, SCORCH, X - A / 2, Y - A / 2, A, A, 1.1, { C: [A / 2, A / 2], RAD: RAD * (.35 + .65 * out(part(t, 0, 190), 2)), HEAT: 1.15 * (1 - both(part(t, 120, 1700))), S: seed, t: t / 1000 });
            const heat = (i) => Math.max(0, 1 - cool * (1 + i * .06));
            fly.l.forEach((b, i) => rocks.set(i, [b.S, b.a, b.b, i], heat(i)));
            if (gone < 1)
                rocks.paint();
            fly.go(dt, (b, i) => { const s = b.s * (1 - gone); if (s < 2)
                return; const y = b.y - b.z * .55, H = heat(i), z = s * (1 + b.z / 500); if (b.z < 6)
                S.light(S.lo, b.x, b.y + s * .2, s * 1.3, .4 * H, '255, 120, 40'); rocks.draw(b.z > 12 ? S.hi : S.lo, i, b.x - z / 2, y - z / 2, z, z); if (H > .3 && Math.random() < 5 * dt)
                S.spark(b.x, y, rnd(-20, 20), rnd(-90, -30), 'fire', { life: rnd(.3, .6), fall: -20 }); });
            return undefined;
        });
    });
};
export const shield = (c) => {
    const { S, m, from } = c;
    carry(c, { trail: .5, hit: .5 });
    ready(...(m === 'cold' ? [SPIKES, ICES] : [BALL]));
    first(c, (f) => {
        const d = f.d, a = Math.atan2(from.y - f.y, from.x - f.x), ux = Math.cos(a), uy = Math.sin(a), R = f.d.r;
        if (m !== 'cold') {
            const LASH = 620, END = 1500;
            let bit = false;
            for (let i = 20; i--;) {
                const b = rnd(0, TAU);
                S.spark(f.x, f.y, Math.cos(b) * rnd(60, 260), Math.sin(b) * rnd(60, 260), 'fire', { life: rnd(.3, .6) });
            }
            S.run((t, dt) => {
                var _a, _b;
                if (t >= END)
                    return false;
                const up = out(part(t, 0, 260), 1.8), whip = both(part(t, LASH - 140, LASH + 90)), off = part(t, LASH + 260, END), x = d.x, y = d.y, r = R * (1.28 + .1 * Math.sin(t / 60)) * up * (1 - .55 * off);
                S.light(S.lo, x, y, R * 5, .55 * up * (1 - off), '255, 140, 50');
                if (off < 1) {
                    S.lo.globalAlpha = 1 - inn(off, 1.4);
                    ball(S.lo, x, y, r, [-ux * Math.max(.03, whip), -uy * Math.max(.03, whip)], t / 700, t, 1);
                    S.lo.globalAlpha = 1;
                }
                if (t > LASH - 60 && t < LASH + 330)
                    for (let i = Math.ceil(170 * dt); i--;) {
                        const b = a + rnd(-.24, .24), v = rnd(420, 900);
                        S.puff('fire', x + Math.cos(b) * R, y + Math.sin(b) * R, Math.cos(b) * v, Math.sin(b) * v, 9, rnd(22, 40), rnd(.28, .55), { a: .9, add: true, drag: 1.6 });
                    }
                if (!bit && t >= LASH) {
                    bit = true;
                    S.hop(x, y, 1.1);
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .4, ux * .5, -uy * .5);
                    for (let i = 40; i--;) {
                        const b = a + rnd(-.4, .4), v = rnd(200, 860);
                        S.spark(x + Math.cos(b) * R, y + Math.sin(b) * R, Math.cos(b) * v, Math.sin(b) * v, 'fire', { life: rnd(.3, .7), drag: 1.2 });
                    }
                }
                return undefined;
            });
            return;
        }
        const CR = 700, BOOM = 900, END = 1950, N = 11, H = clamp(R * 2.3, 56, 78), all = Array.from({ length: N }, (_, i) => { const b = i / N * TAU + (hash(i) - .5) * .25, far = Math.abs(Math.atan2(Math.sin(b - a - Math.PI), Math.cos(b - a - Math.PI))) / Math.PI; return { b, far, h: H * (.72 + .5 * hash(i + 3)), S: i * 3 + 1, i }; }).sort((p, q) => Math.sin(p.b) - Math.sin(q.b));
        let fly = null;
        let ox = f.x, oy = f.y;
        const pics = album(SPIKES, N, N * 2, H * .52, H * 1.15, 1.7), ices = album(ICES, 4, 8, 48, 48, 1.7);
        for (const s of all) {
            pics.set(s.i, [s.S, 0, 0, 0]);
            pics.set(s.i + N, [s.S, 0, 0, 0], 1);
        }
        pics.paint();
        for (let i = 22; i--;) {
            const b = rnd(0, TAU);
            S.spark(f.x, f.y, Math.cos(b) * rnd(60, 280), Math.sin(b) * rnd(60, 280), 'ice', { life: rnd(.3, .6) });
        }
        S.run((t, dt) => {
            var _a, _b;
            if (t >= END)
                return false;
            if (t < BOOM) {
                ox = d.x;
                oy = d.y;
            }
            S.light(S.lo, ox, oy, R * 4.6, .5 * out(part(t, 0, 200)) * (1 - part(t, BOOM, END - 300)), '130, 206, 255');
            if (t < BOOM)
                for (const s of all) {
                    const q = out(part(t, 30 + s.far * 260, 260 + s.far * 260), 2.6);
                    if (q <= .02)
                        continue;
                    const front = Math.sin(s.b) > .25, g = front ? S.hi : S.lo, bx = ox + Math.cos(s.b) * R * 1.02, by = oy + Math.sin(s.b) * R * .92 + R * .22, W = s.h * .46, tw = t > CR ? Math.sin(t / 15 + s.S) * 1.1 : 0;
                    g.save();
                    g.translate(bx + tw, by);
                    g.rotate(Math.atan2(Math.cos(s.b), front ? 1.15 : .85) * .95);
                    const h = s.h * (front ? .66 : 1);
                    const ck = part(t, CR, BOOM - 60);
                    pics.draw(g, s.i, -W / 2, -h * q, W, h, q);
                    if (ck > 0) {
                        g.globalAlpha = ck;
                        pics.draw(g, s.i + N, -W / 2, -h * q, W, h, q);
                        g.globalAlpha = 1;
                    }
                    g.restore();
                }
            if (t >= BOOM && !fly) {
                S.hop(ox, oy, 1.4);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .5, ux * .5, -uy * .5);
                fly = bits(8, (i) => { const b = a + (i < 6 ? (i - 2.5) * .2 : (i - 7) * 1.5 + Math.PI) + rnd(-.1, .1), v = i < 6 ? rnd(380, 680) : rnd(80, 170); return { x: ox + Math.cos(b) * R, y: oy + Math.sin(b) * R, vx: Math.cos(b) * v, vy: Math.sin(b) * v, vz: rnd(120, 300), s: H * (.18 + .36 * hash(i + 5)) }; });
                for (let i = 30; i--;) {
                    const b = a + rnd(-.55, .55), v = rnd(160, 620);
                    S.shard(ox + Math.cos(b) * R, oy + Math.sin(b) * R, Math.cos(b) * v, Math.sin(b) * v, rnd(1.8, 4.4), ['#eefaff', '#7db8de'], { vz: rnd(60, 260), life: rnd(.5, .9) });
                    S.spark(ox, oy, Math.cos(b) * v * 1.2, Math.sin(b) * v * 1.2, 'ice', { life: rnd(.3, .6) });
                }
                for (let i = 10; i--;)
                    S.puff('fog', ox + rnd(-R, R), oy + rnd(-R, R), ux * 160 + rnd(-90, 90), uy * 160 + rnd(-90, 60), 10, rnd(30, 52), rnd(.5, .8), { a: .4 });
            }
            if (fly) {
                fly.l.forEach((b, i) => ices.set(i, [b.S, b.a, b.b, .3]));
                ices.paint();
                fly.go(dt, (b, i) => { const s = b.s * (1 - inn(part(t, END - 480, END), 1.5)); if (s > 2)
                    ices.draw(b.z > 10 ? S.hi : S.lo, i, b.x - s / 2, b.y - b.z * .55 - s / 2, s, s); });
            }
            return undefined;
        });
    });
};
export const rip = (c) => {
    const { S } = c;
    carry(c, { trail: .4, hit: .3 });
    ready(RIPS);
    first(c, (f) => {
        const CUTS = [170, 620], HEAL = 1160, END = 1800, L = clamp(S.w * .62, 220, 300), A = L * 1.5, K = new Float32Array(32), O = new Float32Array(32), cx = f.d.x, cy = f.d.y;
        let n = 0;
        CUTS.forEach((_, s) => { const a = s ? 2.2 : .96, dx = Math.cos(a), dy = Math.sin(a), gap = L * .135; for (let i = 0; i < 4; i++) {
            const z = i - 1.5, l = L * (i === 1 || i === 2 ? .5 : .42), ox = A / 2 - dy * z * gap, oy = A / 2 + dx * z * gap;
            K.set([ox - dx * l, oy - dy * l, ox + dx * l, oy + dy * l], (s * 4 + i) * 4);
            O.set([[8, 11, 10, 6.5][i], 0, 0, i * 9 + 2 + s * 40], (s * 4 + i) * 4);
        } });
        S.run((t) => {
            var _a, _b, _c, _d;
            if (t >= END)
                return false;
            while (n < 2 && t >= CUTS[n] + 50) {
                const a = n ? 2.2 : .96, C = Math.cos(a), N = Math.sin(a);
                n++;
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7, C * .6, -N * .6);
                for (const d of c.dice) {
                    S.hop(d.x, d.y, 1.1);
                    if (d.die.state === 'rest')
                        (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: rnd(12, 18), turn: rnd(-.5, .5), dx: C * 11, dy: -N * 11 });
                }
                for (let i = 40; i--;) {
                    const u = rnd(-.5, .5) * L, z = rnd(-1.7, 1.7) * L * .135, v = rnd(80, 520), b = a + rnd(-.45, .45);
                    S.spark(cx + C * u - N * z, cy + N * u + C * z, Math.cos(b) * v, Math.sin(b) * v, 'psy', { life: rnd(.25, .65) });
                }
                for (let i = 12; i--;) {
                    const u = rnd(-.5, .5) * L, z = rnd(-1.5, 1.5) * L * .135;
                    S.shard(cx + C * u - N * z, cy + N * u + C * z, C * rnd(40, 220) + rnd(-60, 60), N * rnd(40, 220) + rnd(-60, 60), rnd(1.8, 4), ['#4a4058', '#262032', '#b9a0d8'], { vz: rnd(100, 260), life: rnd(.5, .9) });
                }
            }
            let open = 0;
            for (let i = 0; i < 8; i++) {
                const s = i >> 2, q = part(t, CUTS[s] + (i % 4) * 14, CUTS[s] + 130 + (i % 4) * 14), h = both(part(t, HEAL + s * 90 + (i % 4) * 30, END - 160 + s * 90));
                O[i * 4 + 1] = q * 1.15;
                O[i * 4 + 2] = h * 1.3;
                open = Math.max(open, q * (1 - h));
            }
            if (open > 0) {
                S.light(S.lo, cx, cy, L * .75, .34 * open, '200, 70, 230');
                put(S.lo, RIPS, cx - A / 2, cy - A / 2, A, A, 1.15, { K, O, t: t / 1000 });
            }
            return undefined;
        });
    });
};
