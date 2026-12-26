// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/roll-fx/joy.js
import { clamp, inn, mix, out, part, rnd } from '../live/kit.js';
import { trace } from './draw.js';
import { flower, glare } from './forms.js';
const TAU = Math.PI * 2;
const lies = (d) => d.die.state === 'rest';
const tint = (a, b, q) => a.map((v, i) => mix(v, b[i], q));
export function shine(S, d) {
    const rays = Array.from({ length: 22 }, (_, i) => ({ a: ((i + rnd(-.4, .4)) / 22) * TAU, l: i % 2 ? rnd(.5, .85) : rnd(.9, 1.3), w: rnd(.022, .075), v: rnd(.07, .2) * (i % 3 ? 1 : -1), p: rnd(0, TAU) }));
    let off = 0, owe = 0, next = 1150, n = 0, joy = 0;
    const land = (k) => {
        if (!lies(d))
            return;
        joy = Math.max(joy, k);
        S.hop(d.x, d.y, .7 * k);
        for (let i = Math.round(30 * k); i--;) {
            const a = -Math.PI / 2 + rnd(-1.35, 1.35), v = rnd(120, 520) * (.6 + .4 * k);
            S.spark(d.x + rnd(-d.r, d.r) * .8, d.y + d.r * .5, Math.cos(a) * v, Math.sin(a) * v, 'gold', { life: rnd(.4, .95), fall: 620, lo: i % 3 === 0 });
        }
    };
    S.run((t, dt) => {
        var _a, _b, _c, _d, _e, _f, _g, _h;
        if (!lies(d))
            off += dt / .26;
        if (off >= 1) {
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.skin) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, null);
            return false;
        }
        if (t > next && !off) {
            const h = (_c = [46, 18, 9][n]) !== null && _c !== void 0 ? _c : rnd(5, 10), dur = 2 * Math.sqrt((2 * h) / 900) + .05;
            (_e = (_d = S.tray) === null || _d === void 0 ? void 0 : _d.bump) === null || _e === void 0 ? void 0 : _e.call(_d, d.die, { h, spin: n ? 0 : 1, dur });
            S.when(dur * 1000, () => land(Math.min(1.25, h / 30 + .25)));
            next = t + ((_f = [1500, 2200][n]) !== null && _f !== void 0 ? _f : rnd(2800, 4400));
            n++;
        }
        joy *= Math.exp(-dt * 2.6);
        const q = out(part(t, 60, 900)) * (1 - off), wave = .9 + .1 * Math.sin(t * .0023), R = d.r * (3.9 + .9 * joy), g = S.lo, x = d.x, y = d.y;
        g.globalCompositeOperation = 'lighter';
        S.light(g, x, y, R * 1.05 * wave, (.5 + .3 * joy) * q, '255, 190, 84');
        S.light(g, x, y, d.r * 2.1, .6 * q, '255, 232, 170');
        for (const b of rays) {
            const a = b.a + b.v * t * .001, l = R * b.l * (.9 + .1 * Math.sin(t * .0017 + b.p)) * (.3 + .7 * q), k = (.33 + .34 * joy + .1 * Math.sin(t * .0013 + b.p * 2)) * q, c = g.createRadialGradient(x, y, d.r * .6, x, y, l);
            c.addColorStop(0, `rgba(255, 236, 178, ${k})`);
            c.addColorStop(.5, `rgba(255, 200, 96, ${k * .5})`);
            c.addColorStop(1, 'rgba(255, 176, 60, 0)');
            g.fillStyle = c;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(x + Math.cos(a - b.w) * l, y + Math.sin(a - b.w) * l);
            g.lineTo(x + Math.cos(a + b.w) * l, y + Math.sin(a + b.w) * l);
            g.fill();
        }
        g.globalCompositeOperation = 'source-over';
        (_h = (_g = S.tray) === null || _g === void 0 ? void 0 : _g.skin) === null || _h === void 0 ? void 0 : _h.call(_g, d.die, { a: [1, .93, .7], b: [.92, .6, .2], p: 5, k: (.46 + .06 * wave + .2 * joy) * q, g: (.34 + .1 * wave + .35 * joy) * q });
        if (!off)
            for (owe += (15 + 26 * joy) * dt; owe > 1; owe--) {
                const a = rnd(0, TAU), r = d.r * rnd(.7, 2.5);
                S.spark(x + Math.cos(a) * r, y + Math.sin(a) * r * .8 + 6, rnd(-14, 14), -rnd(12, 46), 'gold', { life: rnd(1, 2.1), fall: -rnd(10, 34), drag: .5, len: .035, r: rnd(.5, 1.35) });
            }
        return undefined;
    });
}
function roots(d, L) {
    const l = [];
    const grow = (x, y, a, len, w, at, deep) => {
        const n = Math.max(4, Math.round(len / 7)), p = [[x, y]], turn = rnd(-.055, .055), leaf = [];
        for (let i = 1; i <= n; i++) {
            a += turn + rnd(-.13, .13);
            if (y > d.y + d.r * .9 && Math.sin(a) > 0)
                a = Math.cos(a) > 0 ? rnd(-.3, 0) : Math.PI + rnd(0, .3);
            x += Math.cos(a) * 7;
            y += Math.sin(a) * 7;
            p.push([x, y]);
            if (i > 2 && i < n - 1 && i % 3 === (deep ? 1 : 0))
                leaf.push({ i, s: i % 2 ? 1 : -1, r: rnd(4.5, 8) * (deep ? .8 : 1) });
            if (deep < 2 && n > 7 && (i === Math.round(n * .42) || (!deep && i === Math.round(n * .7))))
                grow(x, y, a + (i % 2 ? 1 : -1) * rnd(.45, .85), len * rnd(.34, .5), w * .66, at + i * 7, deep + 1);
        }
        l.push({ p, at, len: n * 7, w, leaf, bud: deep < 2 ? rnd(5, 8.5) * (deep ? .8 : 1) : rnd(3, 4.4), sway: rnd(0, TAU) });
    };
    const n = 9;
    for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + ((i - (n - 1) / 2 + rnd(-.25, .25)) / (n - 1)) * 3.75;
        grow(d.x + Math.cos(a) * d.r * .7, d.y + Math.sin(a) * d.r * .7, a, L * rnd(.75, 1.05), 2.3, 0, 0);
    }
    return l;
}
function leafAt(g, x, y, a, r) {
    if (r < .5)
        return;
    const c = Math.cos(a), s = Math.sin(a), X = x + c * r * 2, Y = y + s * r * 2;
    g.fillStyle = '#8fbf5a';
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + c * r - s * r * .85, y + s * r + c * r * .85, X, Y);
    g.quadraticCurveTo(x + c * r + s * r * .85, y + s * r - c * r * .85, x, y);
    g.fill();
    g.strokeStyle = '#dcf2a6';
    g.lineWidth = .9;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(mix(x, X, .85), mix(y, Y, .85));
    g.stroke();
}
let SEAL;
function heartAt(S) {
    const h = document.querySelector('.hp-seal'), c = S.cube().getBoundingClientRect(), b = h === null || h === void 0 ? void 0 : h.getBoundingClientRect();
    return (b === null || b === void 0 ? void 0 : b.width) ? { x: b.left + b.width / 2 - c.left, y: b.top + b.height / 2 - c.top, r: b.width / 2 } : null;
}
export function revive(S, d) {
    const BEAT = [260, 860, 1320, 1660], REACH = [.24, .48, .74, 1], IN = 1880, OUT = 2380, HEART = OUT + 560, L = Math.min(190, S.w * .44);
    const vines = roots(d, L), far = Math.max(...vines.map((v) => v.at + v.len)), cold = [[.66, .66, .78], [.33, .31, .44]], warm = [[1, .85, .7], [.78, .4, .26]];
    let off = 0, owe = 0, heat = 0, thump = 0, next = HEART + 700, pulse = 9;
    const beat = (k, h) => {
        var _a, _b;
        if (!lies(d))
            return;
        thump = Math.max(thump, k);
        pulse = 0;
        (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h });
        S.hop(d.x, d.y, .75 * k);
    };
    BEAT.forEach((at, i) => { const k = .5 + i * .2; S.when(at, () => { heat = Math.max(heat, (i + 1) / 5); beat(k, 4 + i * 2.5); for (let j = 8 + i * 5; j--;) {
        const a = rnd(0, TAU), v = rnd(50, 150 + i * 40);
        S.spark(d.x + Math.cos(a) * d.r, d.y + Math.sin(a) * d.r, Math.cos(a) * v, Math.sin(a) * v, 'heal', { fall: 0, life: rnd(.25, .55), lo: true });
    } }); });
    S.when(IN, () => { var _a, _b; if (lies(d))
        (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 44, dur: .98 }); });
    S.when(OUT, () => {
        if (!lies(d))
            return;
        heat = 1;
        thump = 1.5;
        pulse = 0;
        S.hop(d.x, d.y, 1.5);
        glare(S, 'heal', d.x, d.y, Math.min(230, S.w * .55), 1);
        S.run((t) => { if (t > 900)
            return false; S.light(S.lo, d.x, d.y, S.w * .95, .62 * (1 - out(t / 900)), '255, 196, 140'); return undefined; });
        for (let i = 26; i--;) {
            const a = -Math.PI / 2 + rnd(-1.2, 1.2), v = rnd(120, 420);
            S.spark(d.x, d.y, Math.cos(a) * v, Math.sin(a) * v, i % 2 ? 'leaf' : 'heal', { life: rnd(.6, 1.3), fall: 180, drag: 1.4 });
        }
    });
    S.when(OUT + 120, () => {
        const h = lies(d) ? heartAt(S) : null, x0 = d.x, y0 = d.y;
        if (!h)
            return;
        const at = (u) => ([mix(x0, h.x, u) + Math.sin(Math.PI * u) * 46, mix(y0, h.y, u) - Math.sin(Math.PI * u) * 34]);
        S.run((t, dt) => {
            if (t > 560)
                return false;
            const q = inn(clamp(t / 440), 1.4), e = part(t, 400, 560), g = S.hi, pts = [];
            for (let i = 0; i <= 16; i++)
                pts.push(at(mix(Math.max(0, q - .5) + e * .5, q, i / 16)));
            g.globalCompositeOperation = 'lighter';
            g.lineCap = 'round';
            for (const [w, c] of ([[13, `rgba(255, 150, 110, ${.24 * (1 - e)})`], [6, `rgba(255, 206, 160, ${.5 * (1 - e)})`], [2.2, `rgba(255, 250, 236, ${.95 * (1 - e)})`]])) {
                trace(g, pts);
                g.strokeStyle = c;
                g.lineWidth = w;
                g.stroke();
            }
            g.globalCompositeOperation = 'source-over';
            if (q < 1)
                for (let i = Math.ceil(130 * dt); i--;) {
                    const [x, y] = at(q);
                    S.spark(x, y, rnd(-70, 70), rnd(-70, 70), 'heal', { life: rnd(.3, .7), fall: 40 });
                }
            return undefined;
        });
        S.when(440, () => { for (let i = 30; i--;) {
            const a = rnd(0, TAU), v = rnd(60, 300);
            S.spark(h.x + Math.cos(a) * h.r * .6, h.y + Math.sin(a) * h.r * .6, Math.cos(a) * v, Math.sin(a) * v, 'heal', { life: rnd(.35, .8), fall: 60 });
        } });
    });
    S.run((t, dt) => {
        var _a, _b, _c, _d;
        if (!lies(d))
            off += dt / .3;
        if (off >= 1) {
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.skin) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, null);
            return false;
        }
        if (t > next && !off) {
            beat(.6, 3);
            S.when(230, () => beat(.4, 1.8));
            next = t + 1350;
        }
        thump *= Math.exp(-dt * 4.2);
        pulse += dt;
        const g = S.lo, keep = 1 - off, live = out(part(t, OUT, OUT + 520)), sigh = part(t, IN, OUT - 60) * (1 - part(t, OUT, OUT + 40));
        let reach = 0;
        BEAT.forEach((at, i) => { if (t >= at)
            reach = Math.max(reach, mix(i ? REACH[i - 1] : 0, REACH[i], out(part(t, at, at + 300)))); });
        const front = far * reach * (1 - .72 * inn(sigh, 1.6));
        S.light(g, d.x, d.y, d.r * (2 + 1.5 * heat + 1.2 * thump), (.12 + .32 * heat + .34 * thump) * keep, heat < .3 ? '222, 196, 214' : '255, 168, 128');
        if (sigh > 0)
            S.light(S.hi, d.x, d.y, d.r * 2.4 * sigh, .8 * sigh * keep, '255, 226, 190');
        g.lineCap = 'round';
        g.lineJoin = 'round';
        const stem = tint(heat < .5 ? [226, 168, 178] : [255, 184, 140], [168, 200, 104], live).map(Math.round).join(', ');
        for (const v of vines) {
            const got = clamp((front - v.at) / v.len);
            if (got <= 0)
                continue;
            const n = got * (v.p.length - 1), i1 = Math.floor(n), pts = v.p.slice(0, i1 + 1), f = n - i1;
            if (f && v.p[i1 + 1])
                pts.push([mix(v.p[i1][0], v.p[i1 + 1][0], f), mix(v.p[i1][1], v.p[i1 + 1][1], f)]);
            if (pts.length < 2)
                continue;
            trace(g, pts);
            g.strokeStyle = `rgba(255, 138, 100, ${(.16 + .3 * thump) * keep * (1 - .6 * live)})`;
            g.lineWidth = v.w * 3.4;
            g.stroke();
            trace(g, pts);
            g.strokeStyle = `rgba(${stem}, ${(.62 + .3 * live) * keep})`;
            g.lineWidth = v.w * (1 - .25 * live) * (1 + .5 * thump * (1 - live));
            g.stroke();
            const p1 = pulse * 520 - v.at, a = clamp(Math.floor((p1 - 34) / 7), 0, pts.length - 1), b = clamp(Math.ceil(p1 / 7), 0, pts.length - 1);
            if (b > a) {
                trace(g, pts.slice(a, b + 1));
                g.strokeStyle = `rgba(255, 244, 222, ${.9 * keep * (live ? .55 : 1)})`;
                g.lineWidth = v.w * .8;
                g.stroke();
            }
            if (!live)
                continue;
            const w = Math.sin(t * .0016 + v.sway) * .12;
            for (const e of v.leaf) {
                const [x, y] = v.p[e.i], [px, py] = v.p[e.i - 1], k = out(part(t, OUT + (v.at + e.i * 7) * 2, OUT + (v.at + e.i * 7) * 2 + 420));
                leafAt(g, x, y, Math.atan2(y - py, x - px) + e.s * (.95 + w), e.r * k * keep * (1 + .08 * thump));
            }
            const tip = v.p[v.p.length - 1], open = out(part(t, OUT + 160 + (v.at + v.len) * 2.2, OUT + 700 + (v.at + v.len) * 2.2));
            flower(g, tip[0], tip[1], v.bud * open * keep * (1 + .14 * thump), v.sway + (1 - open) * 1.6 + w);
        }
        const k = mix(.62, .5, live) * Math.min(1, t / 160) * keep;
        (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.skin) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { a: tint(cold[0], warm[0], heat), b: tint(cold[1], warm[1], heat), p: 5, k: k + .12 * thump * keep, g: (.1 + .3 * heat + .4 * thump) * keep });
        if (!off && sigh > 0 && sigh < .8)
            for (let i = Math.ceil(150 * dt); i--;) {
                const a = rnd(0, TAU), r = rnd(110, 210), s = S.spark(d.x + Math.cos(a) * r, d.y + Math.sin(a) * r, 0, 0, 'heal', { life: .55, fall: 0, len: .012, r: rnd(.6, 1.6) });
                s.to = { x: d.x, y: d.y, k: 95 };
            }
        if (!off && live) {
            for (owe += 9 * dt; owe > 1; owe--) {
                const v = vines[(Math.random() * vines.length) | 0], [x, y] = v.p[v.p.length - 1];
                S.spark(x, y, rnd(-12, 12), -rnd(10, 34), Math.random() < .5 ? 'leaf' : 'gold', { life: rnd(1.1, 2.2), fall: -rnd(8, 24), drag: .5, len: .03, r: rnd(.5, 1.2) });
            }
            const h = t > HEART ? heartAt(S) : null;
            if (h) {
                S.light(S.hi, h.x, h.y, h.r * (1.9 + .8 * thump), (.22 + .5 * thump) * keep, '255, 150, 110');
                const c = S.hi, z = (h.r / 7.8) * (.9 + .16 * thump);
                SEAL || (SEAL = new Path2D('M12 19.6C7.4 15.9 4.2 13 4.2 9.3c0-2.5 1.9-4.3 4.2-4.3 1.5 0 2.8.8 3.6 2.1C12.8 5.8 14.1 5 15.6 5c2.3 0 4.2 1.8 4.2 4.3 0 3.7-3.2 6.6-7.8 10.3z'));
                c.save();
                c.translate(h.x - 12 * z, h.y - 12.3 * z);
                c.scale(z, z);
                c.globalAlpha = Math.min(1, .5 + .5 * thump) * keep * out(part(t, HEART, HEART + 200));
                const l = c.createRadialGradient(12, 9.5, 0, 12, 11, 9);
                l.addColorStop(0, '#ffe6cf');
                l.addColorStop(.45, '#ff9c84');
                l.addColorStop(1, '#d9574c');
                c.fillStyle = l;
                c.fill(SEAL);
                c.restore();
            }
        }
        return undefined;
    });
}
