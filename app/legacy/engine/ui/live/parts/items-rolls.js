// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/items-rolls.js
import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { carry, mid } from '../../roll-fx/forms.js';
import { strikeOf } from '../../roll-fx/change.js';
import { bead, bombshell, vial } from './items-things.js';
import { at, ink, poly, TAU, wash } from './spells5a-draw.js';
const jolt2 = (s, T) => (s < T ? 0 : Math.exp(-(s - T) / 110) * Math.cos((s - T) / 26));
const lies = (d) => d.die.state === 'rest' || d.die.state === 'done';
const kick = (S, d, o) => { var _a, _b; if (d.die.state === 'rest')
    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, o); };
const fade = (rgb, a) => `rgba(${rgb}, ${a.toFixed(3)})`;
const unit = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
const warm = (S, d, T, q) => { var _a, _b; if (lies(d))
    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.skin) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, q > .01 ? { a: unit(T.deep), b: unit(T.mid), p: 4, k: .7 * q, g: .6 * q } : null); };
const nest = (c) => { const l = c.dice.map((d) => { var _a, _b, _c, _d; const e = (_b = (_a = c.S.tray) === null || _a === void 0 ? void 0 : _a.lie) === null || _b === void 0 ? void 0 : _b.call(_a, d.die); return { ...d, x: (_c = e === null || e === void 0 ? void 0 : e.x) !== null && _c !== void 0 ? _c : d.x, y: (_d = e === null || e === void 0 ? void 0 : e.y) !== null && _d !== void 0 ? _d : d.y }; }), m = mid(l); let far = 0; for (const d of l)
    far = Math.max(far, Math.hypot(d.x - m.x, d.y - m.y)); return { ...m, R: far + m.r }; };
function smooth(g, p) { g.beginPath(); const n = p.length; g.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2); for (let i = 0; i < n; i++) {
    const a = p[i], b = p[(i + 1) % n];
    g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
} g.closePath(); }
const shore = (seed, a) => 1 + .1 * Math.sin(a * 2 + seed) + .07 * Math.sin(a * 3 + seed * 2.3) + .045 * Math.sin(a * 5 - seed * 1.7);
const low = (a, d) => Math.sin(a) * d * (Math.sin(a) > 0 ? .6 : .9);
function puddle(g, x, y, p, T, a) {
    const pts = (p.map(([u, v]) => [x + u, y + v])), R = Math.max(...p.map(([u, v]) => Math.hypot(u, v)));
    g.save();
    g.globalAlpha = a;
    smooth(g, pts);
    const l = g.createRadialGradient(x, y, R * .15, x, y, R * 1.02);
    l.addColorStop(0, `${T.mid}66`);
    l.addColorStop(.6, `${T.mid}a6`);
    l.addColorStop(.88, `${T.mid}e6`);
    l.addColorStop(1, T.deep);
    g.fillStyle = l;
    g.fill();
    g.clip();
    g.lineJoin = 'round';
    g.translate(2.5, 4);
    g.strokeStyle = `${T.lite}d9`;
    g.lineWidth = 2.6;
    smooth(g, pts);
    g.stroke();
    g.translate(-5, -8);
    g.strokeStyle = 'rgba(12, 8, 20, .3)';
    g.lineWidth = 5;
    smooth(g, pts);
    g.stroke();
    g.restore();
    g.save();
    g.globalAlpha = a * .7;
    g.strokeStyle = T.lite;
    g.lineCap = 'round';
    g.lineWidth = Math.max(1.5, R * .05);
    g.beginPath();
    g.ellipse(x, y, R * .76, R * .62, 0, Math.PI * 1.08, Math.PI * 1.36);
    g.stroke();
    g.beginPath();
    g.ellipse(x, y, R * .76, R * .62, 0, Math.PI * 1.42, Math.PI * 1.46);
    g.stroke();
    g.restore();
}
const rest = (c) => { var _a, _b; let ms = 0; for (const d of c.dice) {
    const e = (_b = (_a = c.S.tray) === null || _a === void 0 ? void 0 : _a.lie) === null || _b === void 0 ? void 0 : _b.call(_a, d.die);
    if (!e)
        return null;
    ms = Math.max(ms, e.ms);
} return ms; };
function chase(c, draw, spot, hit) {
    const { S } = c;
    let T0 = -1, T1 = -1;
    S.run((t) => {
        if (T1 < 0) {
            const ms = rest(c);
            if (ms === null)
                return t > 4000 ? false : undefined;
            T1 = t + ms + 120;
            T0 = Math.max(t, T1 - 620);
        }
        if (t < T0)
            return undefined;
        const u = part(t, T0, T1), [x, y] = spot();
        if (u >= 1) {
            hit(x, y);
            return false;
        }
        const q = inn(u, 1.15);
        draw(S.hi, mix(-70, x, u), mix(Math.min(-60, y - 330), y, q) - Math.sin(Math.PI * u) * 40, u, t);
        return undefined;
    });
}
const settled = (c, f) => c.S.run((t) => { const ms = rest(c); if (ms === null || ms > 90)
    return t > 5000 ? false : undefined; f(nest(c)); return false; });
function arm(g, shape, s, T) {
    const steel = wash(g, -s, -s, s, s, ['#ffffff', '#b9c5d4', '#5c6779']);
    if (shape === 'disc') {
        g.beginPath();
        g.arc(0, 0, s, 0, TAU);
        ink(g, steel, 2);
        g.beginPath();
        g.arc(0, 0, s * .74, 0, TAU);
        ink(g, wash(g, -s, -s, s, s, [T.mid, T.deep]), 1.6);
        g.strokeStyle = '#d6dfea';
        g.lineWidth = s * .1;
        for (let i = 0; i < 3; i++) {
            const a = i / 3 * Math.PI;
            g.beginPath();
            g.moveTo(Math.cos(a) * s * .72, Math.sin(a) * s * .72);
            g.lineTo(-Math.cos(a) * s * .72, -Math.sin(a) * s * .72);
            g.stroke();
        }
        g.beginPath();
        g.arc(0, 0, s * .26, 0, TAU);
        ink(g, steel, 1.6);
        return;
    }
    g.beginPath();
    g.roundRect(-s * .09, -s * .95, s * .18, s * 2.1, s * .08);
    ink(g, wash(g, -s * .1, 0, s * .1, 0, ['#a9804f', '#5b3d22']), 1.6);
    if (shape === 'hammer') {
        g.beginPath();
        g.roundRect(-s * .62, -s * 1.12, s * 1.24, s * .62, s * .1);
        ink(g, steel, 2);
        g.fillStyle = T.mid;
        for (const m of [-1, 1])
            g.fillRect(m * s * .42 - s * .05, -s * 1.06, s * .1, s * .5);
        return;
    }
    for (const m of [-1, 1]) {
        g.save();
        g.scale(m, 1);
        g.beginPath();
        g.moveTo(s * .06, -s * .86);
        g.quadraticCurveTo(s * .4, -s * .86, s * .66, -s * 1.16);
        g.quadraticCurveTo(s * .98, -s * .6, s * .66, -s * .04);
        g.quadraticCurveTo(s * .4, -s * .36, s * .06, -s * .36);
        g.closePath();
        ink(g, steel, 1.8);
        g.restore();
    }
}
function linen(g, x0, x1, y, h, sag) {
    if (x1 - x0 < 2)
        return;
    const n = Math.max(2, Math.ceil((x1 - x0) / 12)), xs = Array.from({ length: n + 1 }, (_, i) => mix(x0, x1, i / n)), edge = (m) => xs.map((x) => ([x, y + m * h / 2 + sag(x)]));
    poly(g, [...edge(-1), ...edge(1).reverse()], true);
    ink(g, wash(g, 0, y - h / 2, 0, y + h / 2, ['#fbf4e4', '#e6d9bd', '#b7a582']), 1.8);
    g.save();
    g.clip();
    for (let x = Math.floor(x0 / 23) * 23; x < x1; x += 23) {
        const k = Math.sin(x * 1.7) * 6;
        g.fillStyle = 'rgba(92, 74, 48, .13)';
        poly(g, [[x, y - h], [x + 6, y - h], [x + 6 + k, y + h], [x + k, y + h]], true);
        g.fill();
    }
    g.strokeStyle = 'rgba(120, 96, 62, .5)';
    g.lineWidth = 1.3;
    g.setLineDash([5, 4]);
    for (const m of [-.74, .74]) {
        poly(g, edge(m));
        g.stroke();
    }
    g.setLineDash([]);
    g.restore();
}
function rollOf(g, r, a, h) {
    g.beginPath();
    g.roundRect(-r, -h / 2, r * 2, h, r * .55);
    ink(g, wash(g, -r, 0, r, 0, ['#d8c8a6', '#fdf7ea', '#cdbb97', '#8f7d5d']), 1.8);
    g.strokeStyle = 'rgba(120, 96, 62, .55)';
    g.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
        const x = Math.cos(a + i * TAU / 4) * r;
        if (Math.sin(a + i * TAU / 4) < 0)
            continue;
        g.beginPath();
        g.moveTo(x, -h / 2 + 2);
        g.lineTo(x, h / 2 - 2);
        g.stroke();
    }
}
export const FORMS = {
    'items-flask'(c) {
        const { S } = c, T = (c.p.tone), LAST = 2600, seed = rnd(0, 9);
        carry(c, { trail: 0, hit: .2 });
        let end = -1, x = 0, y = 0, R = 60;
        const spray = Array.from({ length: 9 }, (_, i) => ({ a: i / 9 * TAU + rnd(-.3, .3), d: rnd(1.18, 1.62), r: rnd(3, 8), T: rnd(60, 200) }));
        chase(c, (g, X, Y, u, t) => { S.light(g, X, Y, 52, .28, T.rgb); at(g, X, Y, u * 8.6, 1, 1, () => vial(g, 24, T, Math.sin(t / 50))); if (Math.random() < .35)
            S.spark(X, Y, rnd(-30, 10), rnd(-20, 40), T.spark, { life: rnd(.15, .3) }); }, () => { const n = nest(c); return [n.x, n.y]; }, (X, Y) => {
            var _a, _b;
            end = S.now;
            x = X;
            y = Y;
            R = Math.min(nest(c).R + 20, S.w * .25);
            S.hop(x, y, 1.1);
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .8);
            for (const d of c.dice)
                kick(S, d, { h: 12, turn: rnd(-.16, .16), dx: 0 });
            for (let i = 22; i--;) {
                const a = rnd(0, TAU), v = rnd(70, 330);
                S.shard(x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(2.5, 6.5), ['rgba(240, 249, 255, .95)', 'rgba(150, 188, 212, .85)', '#ffffff'], { vz: rnd(150, 420), life: rnd(.7, 1.2) });
            }
            for (let i = 34; i--;) {
                const a = rnd(0, TAU), v = rnd(60, 340);
                S.dot('d', x, y, Math.cos(a) * v, Math.sin(a) * v, { c: [T.lite, T.mid], r: rnd(1.4, 5), vz: rnd(120, 420), life: rnd(.5, 1) });
            }
        });
        S.run((t, dt) => {
            if (end < 0)
                return t > 5000 ? false : undefined;
            const s = S.now - end;
            if (s > LAST)
                return false;
            const g = S.lo;
            const dry = both(part(s, 1600, LAST)), q = out(part(s, 0, 380), 2.2), r = R * q * (1 - .4 * dry), pts = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * TAU, d = r * (shore(seed, a) + .012 * Math.sin(s / 150 + a * 4)); return ([Math.cos(a) * d, low(a, d)]); });
            S.light(g, x, y, R * 1.9, .26 * (1 - dry), T.rgb);
            puddle(g, x, y, pts, T, 1 - dry);
            for (const b of spray) {
                const k = out(part(s, b.T, b.T + 160)) * (1 - both(part(s, 1300 + b.T, 1900 + b.T)));
                if (k <= .02)
                    continue;
                const X = x + Math.cos(b.a) * R * b.d, Y = y + low(b.a, R * b.d);
                g.beginPath();
                g.ellipse(X, Y, b.r * k, b.r * k * .82, 0, 0, TAU);
                g.fillStyle = T.mid;
                g.fill();
                g.beginPath();
                g.arc(X - b.r * .3 * k, Y - b.r * .3 * k, b.r * .26 * k, 0, TAU);
                g.fillStyle = T.lite;
                g.fill();
            }
            const work = (1 - dry) * Math.min(1, s / 260);
            for (let i = Math.floor((T.id === 'fire' ? 46 : 18) * work * dt + Math.random()); i--;) {
                const a = rnd(0, TAU), d = r * Math.sqrt(Math.random()) * .9;
                S.puff(T.m, x + Math.cos(a) * d, y + Math.sin(a) * d * .8, rnd(-12, 12), rnd(-90, -34), 7, rnd(15, 30), rnd(.45, .85), { a: .55, lo: d < R * .55 });
            }
            if (Math.random() < 14 * work * dt)
                S.dot('d', x + rnd(-.7, .7) * r, y + rnd(-.5, .5) * r, rnd(-16, 16), rnd(-10, 10), { c: [T.lite, T.mid], r: rnd(1.5, 3), vz: rnd(90, 190), life: rnd(.35, .6) });
            return undefined;
        });
    },
    'items-bomb'(c) {
        const { S } = c, T = (c.p.tone), FUSE = 760, LAST = 2500;
        carry(c, { trail: 0, hit: .25 });
        let end = -1, x = 0, y = 0, R = 50, boom = false, hops = 0;
        const spot = () => { const n = nest(c); return ([Math.max(34, n.x - n.R - 26), n.y + n.r * .5]); };
        const fuse = (X, Y, a, dt, k) => { const fx = X + Math.cos(a) * 13 + Math.sin(a) * 34, fy = Y + Math.sin(a) * 13 - Math.cos(a) * 34; S.light(S.hi, fx, fy, 26 * k, .85, '255, 226, 150'); for (let i = Math.floor(70 * dt * k + Math.random()); i--;)
            S.spark(fx, fy, rnd(-90, 90), rnd(-150, 20), 'gold', { life: rnd(.15, .35) }); };
        chase(c, (g, X, Y, u) => { const a = u * 7.4 - 7.4; at(g, X, Y, a, 1, 1, () => bombshell(g, 25, T)); fuse(X, Y, a, .016, 1); }, spot, (X, Y) => { var _a, _b; end = S.now; x = X; y = Y; R = nest(c).R; S.hop(x, y, .8); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6); });
        S.run((t, dt) => {
            var _a, _b;
            if (end < 0)
                return t > 5000 ? false : undefined;
            const s = S.now - end;
            if (s > LAST)
                return false;
            const g = S.hi;
            if (s < FUSE) {
                const h = s < 200 ? Math.sin(s / 200 * Math.PI) * 22 : s < 320 ? Math.sin((s - 200) / 120 * Math.PI) * 7 : 0, a = .3 * out(part(s, 0, 420)), sw = 1 + .1 * inn(part(s, FUSE - 200, FUSE), 2);
                if (hops < 2 && s > [200, 320][hops]) {
                    S.hop(x, y, .5 - hops * .2);
                    for (let i = 5; i--;)
                        S.puff('dust', x + rnd(-16, 16), y + 22, rnd(-70, 70), rnd(-24, 6), 5, rnd(12, 20), rnd(.3, .5), { lo: true, a: .5 });
                    hops++;
                }
                at(g, x + 5 * a, y - h, a, sw, sw, () => bombshell(g, 25, T));
                fuse(x + 5 * a, y - h, a, dt, 1 + .5 * part(s, FUSE - 260, FUSE));
                return undefined;
            }
            if (!boom) {
                boom = true;
                for (let i = 7; i--;)
                    S.hop(x + rnd(-120, 120), y + rnd(-90, 90), 1.5);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.5, .3, 0);
                for (const d of c.dice) {
                    const a = Math.atan2(d.y - y, d.x - x), k = clamp(1.4 - Math.hypot(d.x - x, d.y - y) / 260, .4, 1);
                    kick(S, d, { h: 46 * k, turn: rnd(-.3, .3), dx: Math.cos(a) * 12 * k, dy: -Math.sin(a) * 12 * k });
                }
                for (let i = 26; i--;) {
                    const a = rnd(0, TAU), v = rnd(60, 520);
                    S.puff(T.m, x + Math.cos(a) * 10, y + Math.sin(a) * 10, Math.cos(a) * v, Math.sin(a) * v * .85, 14, rnd(34, 64), rnd(.45, .95), { a: .85 });
                }
                for (let i = 16; i--;) {
                    const a = rnd(0, TAU), v = rnd(140, 520);
                    S.shard(x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(3, 7), ['#8f879e', '#3a3547', '#cfc6dd'], { vz: rnd(240, 620), life: rnd(.7, 1.2) });
                }
                for (let i = 60; i--;) {
                    const a = rnd(0, TAU), v = rnd(160, 760);
                    S.spark(x, y, Math.cos(a) * v, Math.sin(a) * v, T.spark, { life: rnd(.3, .8) });
                }
            }
            const b = s - FUSE;
            S.light(S.lo, x, y, 210, .75 * Math.exp(-b / 190), T.rgb);
            const q = out(part(b, 0, 460), 1.8), a = 1 - part(b, 120, 460);
            if (a > 0) {
                S.lo.strokeStyle = fade('255, 244, 224', .4 * a);
                S.lo.lineWidth = 20 * a + 2;
                S.lo.beginPath();
                S.lo.ellipse(x, y, 24 + 210 * q, (24 + 210 * q) * .84, 0, 0, TAU);
                S.lo.stroke();
            }
            for (let i = Math.floor(26 * dt * (1 - part(b, 0, 900)) + Math.random()); i--;)
                S.puff('dust', x + rnd(-1, 1) * (40 + R * .5), y + rnd(-.8, .8) * 44, rnd(-24, 24), rnd(-46, -14), 14, rnd(28, 50), rnd(.6, 1.05), { a: .42 });
            return undefined;
        });
    },
    'items-hurl'(c) {
        const { S } = c, T = (c.p.tone), s = c.p.shape === 'disc' ? 32 : 36, LAST = 1500;
        carry(c, { trail: 0, hit: .3 });
        let end = -1, x = 0, y = 0;
        const show = (g, X, Y, a, m) => { for (const [k, al] of [[.5, .16], [.25, .3], [0, 1]])
            at(g, X, Y, a - m * k, 1, 1, () => { g.globalAlpha = al; arm(g, c.p.shape, s, T); }); g.globalAlpha = 1; };
        chase(c, (g, X, Y, u, t) => { S.light(g, X, Y, 60, .2, T.rgb); show(g, X, Y, t * .017, 1); }, () => { const n = nest(c); return [n.x - n.r * .7, n.y - n.r * .5]; }, (X, Y) => { var _a, _b; end = S.now; x = X; y = Y; S.hop(x, y, 1.3); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1); for (const d of c.dice)
            kick(S, d, { h: 22, turn: .24, dx: 8 }); for (let i = 30; i--;) {
            const a = rnd(-.9, 1.7), v = rnd(90, 460);
            S.spark(x, y, Math.cos(a) * v, Math.sin(a) * v, i % 3 ? 'steel' : T.spark, { life: rnd(.2, .55) });
        } });
        S.run((t) => {
            if (end < 0)
                return t > 5000 ? false : undefined;
            const z = S.now - end, u = part(z, 60, LAST);
            if (u >= 1)
                return false;
            const q = u < .45 ? .45 * out(u / .45, 1.6) : .45 + .55 * inn((u - .45) / .55, 1.7), X = (1 - q) ** 2 * x + 2 * q * (1 - q) * (x + 210) + q * q * -90, Y = (1 - q) ** 2 * y + 2 * q * (1 - q) * (y - 130) + q * q * (y - 120);
            show(S.hi, X, Y, -z * .013, -1);
            return undefined;
        });
    },
    'items-drink'(c) {
        const { S } = c, T = (c.p.tone), SIP = [820, 1180, 1540], LAST = 2300, seed = rnd(0, 9);
        carry(c, { trail: .5, hit: .3 });
        let end = -1, x = 0, y = 0, R = 60, sip = 0;
        settled(c, (n) => { end = S.now; x = n.x; y = n.y; R = Math.min(n.R + 20, S.w * .25); S.hop(x, y, .8); for (let i = 30; i--;) {
            const a = rnd(0, TAU), v = rnd(60, 260);
            S.dot('d', x, y, Math.cos(a) * v, Math.sin(a) * v, { c: [T.lite, T.mid], r: rnd(1.4, 4.6), vz: rnd(160, 470), life: rnd(.5, 1) });
        } });
        S.run((t, dt) => {
            if (end < 0)
                return t > 5000 ? false : undefined;
            const s = S.now - end;
            if (s > LAST) {
                for (const d of c.dice)
                    warm(S, d, T, 0);
                return false;
            }
            const g = S.lo;
            let full = out(part(s, 0, 340), 2);
            for (const [i, b] of SIP.entries())
                full -= [.26, .3, .44][i] * both(part(s, b, b + 260));
            const r = R * Math.max(0, full), sw = Math.sin(s / 95) * 5 * Math.exp(-s / 700) + SIP.reduce((a, b) => a + (s > b ? Math.sin((s - b) / 48) * 3.4 * Math.exp(-(s - b) / 150) : 0), 0);
            if (r > 3) {
                const pts = Array.from({ length: 36 }, (_, i) => { const a = i / 36 * TAU, z = r * (1 + (shore(seed, a) - 1) * .6); return ([Math.cos(a) * (z + Math.sin(a * 3 + s / 210) * 1.6 + Math.cos(a) * sw), low(a, z + Math.sin(a * 2 - s / 260) * 1.6 - Math.cos(a) * sw)]); });
                S.light(g, x, y, r * 1.7, .3, T.rgb);
                puddle(g, x, y, pts, T, .95);
                for (const k of [0, 170, 340]) {
                    const u = part(s, 40 + k, 760 + k), q = mix(R * .3, r * .95, out(u));
                    if (u <= 0 || u >= 1 || q > r)
                        continue;
                    g.strokeStyle = fade('255, 255, 255', .55 * (1 - u));
                    g.lineWidth = 2.4 * (1 - u) + .6;
                    g.beginPath();
                    g.ellipse(x, y, q, q * .88, 0, Math.PI, TAU);
                    g.ellipse(x, y, q, q * .58, 0, 0, Math.PI);
                    g.stroke();
                }
                if (Math.random() < 20 * dt)
                    S.dot('d', x + rnd(-.6, .6) * r, y + rnd(-.5, .5) * r, 0, 0, { c: [T.lite, T.mid], r: rnd(1.4, 3), vz: rnd(60, 130), life: rnd(.25, .45), lo: true });
            }
            while (sip < 3 && s >= SIP[sip]) {
                sip++;
                for (const d of c.dice)
                    kick(S, d, { h: 5 + sip * 3, turn: .05, dx: 0 });
                for (let i = 16; i--;) {
                    const a = rnd(0, TAU), p = S.spark(x + Math.cos(a) * r, y + Math.sin(a) * r * .86, 0, 0, T.spark, { life: .45, fall: 0, len: .03 });
                    p.to = { x, y, k: 80 };
                }
            }
            const heat = both(part(s, SIP[0], SIP[2] + 260)) * (1 - part(s, 1880, LAST));
            for (const d of c.dice) {
                warm(S, d, T, heat);
                if (heat > .4 && Math.random() < 9 * dt)
                    S.puff(T.m, d.x + rnd(-10, 10), d.y - d.r * .5, rnd(-8, 8), rnd(-60, -30), 5, rnd(12, 20), rnd(.5, .8), { a: .35 });
            }
            return undefined;
        });
    },
    'items-mend'(c) {
        const { S } = c, T = (c.p.tone), COME = 380, OVER = 1180, WARM = 1280, PULL = 2050, LAST = 2650;
        carry(c, { trail: .15, hit: .2 });
        let end = -1, y = 0, h = 60;
        const past = new Set();
        settled(c, () => { end = S.now; });
        S.run((t, dt) => {
            if (end < 0)
                return t > 5000 ? false : undefined;
            const s = S.now - end;
            if (s > LAST) {
                for (const d of c.dice)
                    warm(S, d, T, 0);
                return false;
            }
            if (s < COME)
                return undefined;
            const m = mid(c.dice), g = S.lo;
            if (!y || s < COME + 90) {
                y = m.y;
                h = m.r * 2.5;
            }
            const r = 13, pull = inn(part(s, PULL, LAST), 1.7), head = mix(-r * 2, S.w + r * 3, both(part(s, COME, OVER))), tail = mix(-10, S.w + 30, pull), tight = jolt2(s, OVER), heat = both(part(s, WARM, WARM + 330)) * (1 - both(part(s, PULL - 60, PULL + 320)));
            linen(g, tail, Math.min(head, S.w + 20), y, h * (1 + .05 * tight), (x) => Math.sin(x / 38 + s / 170) * 2.6 * (1 - part(s, OVER - 120, OVER)) + Math.sin(x / 21) * tight * 3);
            if (head < S.w + r * 2) {
                g.fillStyle = 'rgba(16, 10, 24, .28)';
                g.beginPath();
                g.ellipse(head + 5, y + 5, r * 1.2, h * .56, 0, 0, TAU);
                g.fill();
                at(g, head, y, 0, 1, 1, () => rollOf(g, r, head / r, h + 5));
            }
            for (const d of c.dice) {
                if (!past.has(d) && head > d.x - d.r * .4) {
                    past.add(d);
                    kick(S, d, { h: 17, turn: .08, dx: 3 });
                    S.hop(d.x, d.y, .4);
                    for (let i = 5; i--;)
                        S.puff('dust', d.x + rnd(-14, 14), y + rnd(-.4, .4) * h, rnd(10, 70), rnd(-30, 6), 4, rnd(9, 15), rnd(.3, .5), { a: .4, lo: true });
                }
                if (heat > 0) {
                    const l = g.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 2.7);
                    l.addColorStop(0, fade(T.rgb, .95 * heat));
                    l.addColorStop(.45, fade(T.rgb, .5 * heat));
                    l.addColorStop(1, fade(T.rgb, 0));
                    g.save();
                    g.beginPath();
                    g.rect(tail, y - h / 2, S.w, h);
                    g.clip();
                    g.fillStyle = l;
                    g.fillRect(d.x - d.r * 3, y - h, d.r * 6, h * 2);
                    g.restore();
                }
                warm(S, d, T, .85 * heat);
                if (heat > .3 && Math.random() < 16 * dt)
                    S.spark(d.x + rnd(-1, 1) * d.r * 1.4, d.y + rnd(-.6, .6) * d.r, rnd(-14, 14), rnd(-70, -30), T.spark, { life: rnd(.4, .8), fall: -40 });
            }
            return undefined;
        });
    },
};
function roll(S, d, T, hit) {
    const COME = 720, LAST = 1900, m = d.x > S.w * .5 ? 1 : -1, r = clamp(d.r * .5, 11, 17), X0 = m > 0 ? S.w + r * 2 : -r * 2, bend = -46;
    let on = false, X = d.x, Y = d.y;
    S.run((t, dt) => {
        var _a, _b;
        if (t > LAST) {
            warm(S, d, T, 0);
            return false;
        }
        const g = S.hi, u = inn(part(t, 0, COME), 1.25), tx = d.x + m * (d.r + r * .8), x = mix(X0, tx, u), y = d.y + r * .5 + Math.sin(u * Math.PI) * bend;
        if (t < COME) {
            S.lo.fillStyle = 'rgba(20, 14, 30, .22)';
            S.lo.beginPath();
            S.lo.ellipse(x + 3, y + r * .8, r, r * .45, 0, 0, TAU);
            S.lo.fill();
            S.light(S.lo, x, y, r * 3.6, .4, T.rgb);
            bead(g, x, y, r, T);
            g.save();
            g.beginPath();
            g.arc(x, y, r * .94, 0, TAU);
            g.clip();
            const roll0 = (x / r) % TAU;
            g.strokeStyle = 'rgba(255, 255, 255, .7)';
            g.lineWidth = r * .22;
            g.beginPath();
            g.ellipse(x + Math.sin(roll0) * r, y, Math.max(.5, Math.abs(Math.cos(roll0)) * r * .5), r * 1.05, 0, 0, TAU);
            g.stroke();
            g.restore();
            if (Math.random() < 42 * dt)
                S.puff(T.m, x + m * r * .7, y + rnd(-4, 6), m * rnd(10, 50), rnd(-20, 4), 5, rnd(11, 19), rnd(.35, .6), { a: .4, lo: true });
            return undefined;
        }
        if (!on) {
            on = true;
            X = d.x + m * d.r * .9;
            Y = d.y + r * .3;
            S.hop(d.x, d.y, 1.1);
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7, -m * .4, 0);
            hit(m > 0 ? Math.PI : 0);
            for (let i = 22; i--;) {
                const a = (m > 0 ? 0 : Math.PI) + rnd(-1.2, 1.2), v = rnd(60, 300);
                S.dot('d', X, Y, Math.cos(a) * v, Math.sin(a) * v, { c: [T.lite, T.mid], r: rnd(1.3, 4), vz: rnd(90, 300), life: rnd(.35, .7) });
            }
        }
        const z = t - COME, q = part(z, 0, 240);
        if (q < 1)
            at(g, d.x + m * (d.r * .95 + r * .3 * (1 - q)), d.y + r * .3, 0, (1 - q) * .8, 1.25 - q * .5, () => bead(g, 0, 0, r, T));
        if (z < 420 && Math.random() < 90 * dt) {
            const a = rnd(0, TAU), p = S.spark(d.x + Math.cos(a) * d.r * 2.1, d.y + Math.sin(a) * d.r * 2.1, 0, 0, T.spark, { life: .45, fall: 0, len: .03 });
            p.to = { x: d.x, y: d.y, k: 90 };
        }
        warm(S, d, T, both(part(z, 60, 360)) * (1 - both(part(z, 620, LAST - COME))));
        return undefined;
    });
}
const boost = (T) => ({ S, dice }) => settled((({ S, dice })), () => {
    const l = dice.toSorted((a, b) => b.x - a.x).slice(0, 3);
    let n = 0;
    S.run((t) => {
        var _a, _b, _c, _d;
        if (t < n * 260)
            return undefined;
        const d = l[n++], e = (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.lie) === null || _b === void 0 ? void 0 : _b.call(_a, d.die);
        roll(S, { ...d, x: (_c = e === null || e === void 0 ? void 0 : e.x) !== null && _c !== void 0 ? _c : d.x, y: (_d = e === null || e === void 0 ? void 0 : e.y) !== null && _d !== void 0 ? _d : d.y }, T, (b) => kick(S, d, { h: 14, turn: .2, dx: Math.cos(b) * 8 }));
        return n < l.length ? undefined : false;
    });
});
const missile = (thing) => { const s = `${thing.act} ${thing.n}`; return /карт/i.test(s) ? 'card' : /щит/i.test(s) ? 'disc' : /молот/i.test(s) ? 'hammer' : /топор|лезви|секир/i.test(s) ? 'axe' : /бомб|гранат|динамит|шашк|снаряд|взрывн|бочон|бусин/i.test(s) ? 'bomb' : 'flask'; };
export function ROLL_OF(kin, thing) {
    const { a, tone, id } = thing, h = a.hook || '';
    if (h === 'add-to-roll' && a.when && JSON.stringify(a.dice || a.add || a.roll || a).match(/\dd\d|"d\d/))
        return { grow: (S, l, go) => { const d = l.find((x) => { var _a; return ((_a = x.die.shape) === null || _a === void 0 ? void 0 : _a.id) === 'd20'; }) || l[0]; if (!d) {
                go();
                return;
            } roll(S, d, tone, () => { kick(S, d, { h: 12, turn: .1, dx: 0 }); go(d); }); } };
    if (h === 'roll-pass' || h === 'add-to-roll')
        return { gift: (S, d) => roll(S, d, tone, (b) => kick(S, d, { h: 16, turn: .22, dx: Math.cos(b) * 8 })) };
    if (/^(reroll-fail|reroll-die|reroll-dmg|lucky)$/.test(h) && strikeOf(id) === 'flick')
        return { redo: (S, r, go) => { const d = r.dice[0]; roll(S, d, tone, (b) => go({ a: b, k: 1.1 })); } };
    if (kin === 'усилила заклинание')
        return { meta: boost(tone) };
    if (!a.dmg && !a.heal && !a.healHalf)
        return {};
    if (kin === 'прочитали свиток, он рассыпался')
        return { book: ['rain', { size: 1.7, small: 26, bits: tone.id, m: tone.id }] };
    if (kin === 'бросили или рассыпали') {
        const k = missile(thing);
        return { book: k === 'card' ? ['cards'] : k === 'flask' || k === 'bomb' ? [`items-${k}`, { tone }] : ['items-hurl', { tone, shape: k }] };
    }
    if (kin === 'выпили, съели, намазали')
        return { book: /Дохнуть/.test(thing.act) ? ['cone', { wide: .5, pow: 1.2 }] : ['items-drink', { tone }] };
    if (kin === 'лечит или снимает беду')
        return { book: ['items-mend', { tone }] };
    return {};
}
