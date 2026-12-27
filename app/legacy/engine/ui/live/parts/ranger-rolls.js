// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/ranger-rolls.js
import { mix, out, both, part, rnd } from '../kit.js';
import { lately } from '../live.js';
import { drakeBreath } from './drake-signs.js';
import { blade } from '../../roll-fx/draw.js';
import { carry, mid } from '../../roll-fx/forms.js';
import { shaft } from './ranger-draw.js';
export const FORMS = {
    'ranger-breath'(c) { carry(c, { trail: .5, hit: .75 }); drakeBreath(c, { m: c.m, mid }); },
};
export const BOOK = { 'drakes-breath': ['ranger-breath', { m: (on) => on.map((x) => { var _a; return (_a = x.match(/^drake\d+-(\w+)$/)) === null || _a === void 0 ? void 0 : _a[1]; }).find(Boolean) || 'fire' }] };
export const GIFTS = {
    'foe-slayer'(S, d) {
        const T = 210, a = .72, C = Math.cos(a), D = Math.sin(a), far = Math.min(d.x, d.y) + 260;
        let hit = false;
        S.run((t) => {
            var _a, _b, _c, _d;
            const u = t - T;
            if (u > 620)
                return false;
            const q = part(t, 0, T), k = (1 - q) * far, jar = u > 0 ? Math.exp(-u / 80) * Math.sin(u / 10) * .13 : 0, x = d.x - C * (d.r * .92 + k), y = d.y - D * (d.r * .92 + k), gone = part(u, 380, 620), g = S.hi;
            if (u < 0)
                blade(g, (z) => [x - C * (1 - z) * 170, y - D * (1 - z) * 170], 0, .98, 11, 'rgba(255, 232, 170, .7)');
            if (!hit && u >= 0) {
                hit = true;
                if (d.die.state === 'rest')
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 13, turn: .5, dx: C * 9, dy: -D * 9 });
                S.hop(d.x, d.y, 1.2);
                (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.thud) === null || _d === void 0 ? void 0 : _d.call(_c, .6, C * .5, -D * .5);
                for (let i = 34; i--;) {
                    const b = a + rnd(-.9, .9) + (i % 3 ? 0 : Math.PI), v = rnd(80, 520);
                    S.spark(d.x - C * d.r * .7, d.y - D * d.r * .7, Math.cos(b) * v, Math.sin(b) * v, 'gold', { life: rnd(.25, .6) });
                }
            }
            g.save();
            g.translate(x + gone * -30 * C, y - Math.sin(gone * Math.PI) * 16 + gone * gone * 110);
            g.rotate(a + jar + gone * 1.4);
            g.globalAlpha = 1 - part(gone, .6, 1);
            shaft(g, 92, 6.4);
            g.restore();
            return undefined;
        });
    },
    'foe-slayer-dmg'(S, d) {
        const T = 190, GO = 430, a = .72, C = Math.cos(a), D = Math.sin(a), X = d.x, Y = d.y, far = Math.min(X, Y) + 260, burst = (n, v0, wide) => { for (let i = n; i--;) {
            const b = a + rnd(-wide, wide), v = rnd(90, v0);
            S.spark(X, Y, Math.cos(b) * v, Math.sin(b) * v, i % 3 ? 'gold' : 'fire', { life: rnd(.25, .6), fall: 200 });
        } };
        const rays = Array.from({ length: 7 }, (_, i) => { const b = a + (i - 3) * .8 + rnd(-.2, .2), L = d.r * rnd(1.5, 2.4); return [Math.cos(b) * L, Math.sin(b) * L]; });
        let hit = false, through = false;
        S.run((t) => {
            var _a, _b, _c, _d, _e, _f, _g, _h;
            if (t > 900)
                return false;
            const g = S.hi, u = t - GO, back = (1 - part(t, 0, T)) * far, jar = t > T && u < 0 ? Math.exp(-(t - T) / 90) * Math.sin(t / 10) * .14 : 0, deep = u < 0 ? -d.r * .95 - 16 * both(part(t, GO - 150, GO - 40)) * (1 - part(t, GO - 40, GO)) : -d.r * .95 + u * 3.4;
            if (!hit && t >= T) {
                hit = true;
                if (d.die.state === 'rest')
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 6, dx: C * 4, dy: -D * 4 });
                (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.thud) === null || _d === void 0 ? void 0 : _d.call(_c, .35, C * .4, -D * .4);
                burst(12, 260, 3.1);
            }
            if (!through && u >= 0) {
                through = true;
                if (d.die.state === 'rest')
                    (_f = (_e = S.tray) === null || _e === void 0 ? void 0 : _e.bump) === null || _f === void 0 ? void 0 : _f.call(_e, d.die, { h: 16, turn: 1, dx: C * 6, dy: -D * 6 });
                S.hop(X, Y, 1.4);
                (_h = (_g = S.tray) === null || _g === void 0 ? void 0 : _g.thud) === null || _h === void 0 ? void 0 : _h.call(_g, .85, C * .6, -D * .6);
                burst(40, 620, .7);
            }
            if (u > 0 && u < 340) {
                const q = out(part(u, 0, 90), 2), o = part(u, 130, 340);
                for (const [x, y] of rays)
                    for (const [w, col] of ([[7, 'rgba(38, 14, 10, .85)'], [3.4, '#ffb45e']]))
                        blade(g, (z) => [X + x * z, Y + y * z], o * .98, Math.max(o, q * .99), w, col);
            }
            const x = X + C * (deep - back), y = Y + D * (deep - back);
            if (x > S.w + 220 || y > S.h + 220)
                return undefined;
            if (t < T || u > 0)
                blade(g, (z) => [x - C * (1 - z) * 190, y - D * (1 - z) * 190], 0, .98, u > 0 ? 14 : 11, 'rgba(255, 232, 170, .7)');
            g.save();
            g.translate(x, y);
            g.rotate(a + jar);
            shaft(g, 92, 6.4);
            g.restore();
            return undefined;
        });
    },
};
function ambush(S, d) {
    let x = d.x, y = d.y + 90, a = -1.57;
    const eyes = (g, open, k) => { for (const e of [-1, 1]) {
        g.save();
        g.translate(x, y);
        g.rotate(a + 1.57);
        g.translate(e * d.r * .62 * k, 0);
        g.rotate(e * -.28);
        g.beginPath();
        g.moveTo(-d.r * .42 * k, 0);
        g.quadraticCurveTo(0, -d.r * .34 * open * k, d.r * .42 * k, 0);
        g.quadraticCurveTo(0, d.r * .3 * open * k, -d.r * .42 * k, 0);
        g.closePath();
        g.fillStyle = '#ffd257';
        g.strokeStyle = '#120b22';
        g.lineWidth = 3;
        g.stroke();
        g.fill();
        g.beginPath();
        g.ellipse(0, 0, d.r * .07 * k, d.r * .24 * open * k, 0, 0, 6.283);
        g.fillStyle = '#120b22';
        g.fill();
        g.restore();
    } };
    S.run((t, dt) => {
        if (d.hits || t > 3000)
            return false;
        const dx = d.x - x, dy = d.y - y, D = Math.hypot(dx, dy) || 1, gap = d.r * 2.1, q = 1 - Math.exp(-dt * 9);
        if (D > gap) {
            x += dx / D * (D - gap) * q;
            y += dy / D * (D - gap) * q;
        }
        a = Math.atan2(dy, dx);
        for (let i = Math.ceil(50 * dt); i--;)
            S.puff('necro', x + rnd(-14, 14), y + rnd(-8, 8), rnd(-20, 20), rnd(-20, 20), d.r * .7, d.r * 1.3, rnd(.2, .4), { lo: true, a: .7 });
        eyes(S.hi, out(part(t, 60, 200)), 1);
        return undefined;
    });
    let done = false;
    return () => {
        var _a, _b;
        if (done)
            return;
        done = true;
        S.hop(d.x, d.y, 1.2);
        (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7);
        const X = d.x, Y = d.y, C = Math.cos(a), D = Math.sin(a), L = d.r * 2.6;
        S.run((t) => { if (t > 460)
            return false; if (t < 170)
            eyes(S.hi, 1 - part(t, 90, 170), 1 + .3 * part(t, 0, 90)); for (const s of [-1, 0, 1]) {
            const t0 = (s + 1) * 28, c = out(part(t, t0, t0 + 100), 1.8), o = part(t, t0 + 150, t0 + 340);
            if (c <= 0 || o >= 1)
                continue;
            const at = (u) => ([d.x + C * mix(-L, L, u) - D * (s * d.r * .62 + Math.sin(u * Math.PI) * 12), d.y + D * mix(-L, L, u) + C * (s * d.r * .62 + Math.sin(u * Math.PI) * 12)]);
            for (const [w, col] of ([[15, '#b48cff'], [10, '#0d0818']]))
                blade(S.hi, at, o * .98, Math.max(o, c * .99), w, col);
        } return undefined; });
        for (let i = 26; i--;) {
            const b = a + rnd(-.8, .8), v = rnd(80, 460);
            S.spark(X, Y, Math.cos(b) * v, Math.sin(b) * v, i % 2 ? 'psy' : 'steel', { life: rnd(.2, .5) });
        }
    };
}
export function deed(S, { e, dice }) {
    var _a;
    const was = (_a = lately(1)) === null || _a === void 0 ? void 0 : _a.act, by = e.kind !== 'attack' ? '' : was === 'dread-ambusher' ? 'ambush' : was === 'stalkers-flurry' ? 'flurry' : '';
    if (!by)
        return undefined;
    const d = dice[Math.max(0, (e.dice || []).findIndex((x) => !x.off))] || dice[0];
    if (!d)
        return undefined;
    if (by === 'ambush')
        return ambush(S, d);
    const way = [];
    S.run((t) => {
        if (d.hits || t > 3000)
            return false;
        way.push([d.x, d.y]);
        if (way.length > 16)
            way.shift();
        if (way.length < 6)
            return undefined;
        const g = S.lo;
        for (let i = way.length - 5; i > 0; i -= 3) {
            const [x, y] = way[i], r = d.r * mix(.55, 1.02, i / way.length);
            g.globalAlpha = .34 + .4 * i / way.length;
            g.beginPath();
            for (let j = 0; j < 6; j++)
                g.lineTo(x + Math.cos(j / 6 * 6.283 + t / 60) * r, y + Math.sin(j / 6 * 6.283 + t / 60) * r);
            g.closePath();
            g.fillStyle = '#1a1030';
            g.fill();
            g.strokeStyle = '#8f6fd6';
            g.lineWidth = 1.6;
            g.stroke();
        }
        g.globalAlpha = 1;
        return undefined;
    });
    let done = false;
    return () => {
        var _a, _b;
        if (done)
            return;
        done = true;
        S.hop(d.x, d.y, 1.1);
        (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6);
        const x = d.x, y = d.y, L = d.r * 2.5;
        S.run((t) => { if (t > 420)
            return false; for (const s of [-1, 1]) {
            const t0 = s > 0 ? 110 : 0, c = out(part(t, t0, t0 + 90), 1.8), o = part(t, t0 + 130, t0 + 300);
            if (c <= 0 || o >= 1)
                continue;
            const at = (u) => ([x + s * mix(-L, L, u), y + mix(-L, L, u) * .8 + Math.sin(u * Math.PI) * -14]);
            for (const [w, col] of ([[17, '#b48cff'], [11.5, '#120b22']]))
                blade(S.hi, at, o * .98, Math.max(o, c * .99), w, col);
        } return undefined; });
        for (let i = 26; i--;) {
            const a = rnd(0, 6.283), v = rnd(80, 420);
            S.spark(x, y, Math.cos(a) * v, Math.sin(a) * v, i % 2 ? 'psy' : 'steel', { life: rnd(.2, .5) });
        }
    };
}
