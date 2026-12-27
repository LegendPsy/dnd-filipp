// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells5b-mind.js
import { pourNow } from '../glass.js';
import { part, mix, inn, out, both, rnd, press, shove } from '../kit.js';
import { ghosts } from '../holds/world.js';
import { foe } from '../holds/first.js';
import { often, timed, times } from './circle1-draw.js';
import { at, hash, ink, poly, TAU } from './druid-draw.js';
import { line, road } from './spells2a-draw.js';
import { censer, clock, ivory, blister, legend, memory, nock, quiver, relicBlade, scissors, slit, wash } from './spells5b-draw.js';
import { cards, css, dye, go, hump, near, once, pic, rest } from './spells3b-kit.js';
import { close, gloom, suck, span } from './spells5b-kit.js';
const cloud = (rgb) => pic(96, 96, (c) => { const l = c.createRadialGradient(48, 48, 4, 48, 48, 47); l.addColorStop(0, `rgba(${rgb}, .85)`); l.addColorStop(.55, `rgba(${rgb}, .34)`); l.addColorStop(1, `rgba(${rgb}, 0)`); c.fillStyle = l; c.fillRect(0, 0, 96, 96); });
export const legendLore = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, LOCK = [260, 350, 440, 530], TALE = [[560, 1130], [1060, 1640], [1570, 2160]], SUCK = [2120, 2420], END = 2780, W = Math.min(v.w - 30 * k, Math.max(me.w * 1.12, 190 * k)), H = Math.min(v.h * .5, Math.max(me.h * 1.25, 118 * k)), x = Math.max(v.l + W / 2 + 12 * k, Math.min(v.l + v.w - W / 2 - 12 * k, me.x)), y = Math.max(v.t + H / 2 + 12 * k, Math.min(v.t + v.h - H / 2 - 12 * k, me.y)), b = 7.5 * k, puff = cloud('214, 196, 160'), dim = cloud('92, 72, 104'), lock = LOCK.map(() => once()), sip = once();
    const D = Math.hypot(v.w, v.h), bars = [[0, -H / 2, 0, W + b * 2], [W / 2, 0, Math.PI / 2, H + b * 2], [0, H / 2, 0, W + b * 2], [-W / 2, 0, Math.PI / 2, H + b * 2]].map(([bx, by, a, L], i) => ({ x: bx, y: by, a, L, fx: [0, 1, 0, -1][i] * D * .7, fy: [-1, 0, 1, 0][i] * D * .7 }));
    return { ms: END - 60, begin() {
            go(w, me, 0, END - 60, (t) => { const z = LOCK.reduce((s, T, i) => s + hump(t, T, T + 130) * (i % 2 ? 1 : -1), 0), d = hump(t, SUCK[0], SUCK[1] + 120); return { x: z * 2, y: z * 2, sx: 1 + .06 * d, sy: 1 + .06 * d }; }, 80);
            for (const p of cards(w))
                if (p.el !== me.el)
                    dye(w, p, 'brightness(.66) sepia(.3)', 300, SUCK[1], .15, .8);
        }, step(t) {
            if (t >= END)
                return;
            const fill = both(part(t, LOCK[3], LOCK[3] + 260)), drink = inn(span(t, SUCK), 1.6), off = inn(part(t, SUCK[1] - 40, END - 70), 1.6), lit = both(part(t, LOCK[3], LOCK[3] + 200)) * (1 - part(t, SUCK[1] - 60, SUCK[1] + 100));
            if (fill > 0 && drink < 1) {
                g.save();
                g.translate(x + (me.x - x) * drink, y + (me.y - y) * drink);
                g.scale(1 - .9 * drink, 1 - .9 * drink);
                g.beginPath();
                g.rect(-W / 2, -H / 2, W, H);
                g.clip();
                g.globalAlpha = fill * (1 - .4 * drink);
                g.fillStyle = wash(g, 0, -H / 2, 0, H / 2, ['#2a1f36', '#4a3548', '#7a573e']);
                g.fillRect(-W / 2, -H / 2, W, H);
                for (let i = 0; i < 14; i++) {
                    const u = (hash(i) + t / 5200 * (.6 + hash(i + 4))) % 1, r = (46 + 40 * hash(i + 2)) * k;
                    g.globalAlpha = .34 * fill;
                    g.drawImage(i % 2 ? dim : puff, mix(-W / 2 - r, W / 2 + r, u) - r, (hash(i + 9) - .5) * H * 1.1 - r + Math.sin(t / 500 + i) * 8, r * 2, r * 2);
                }
                TALE.forEach(([A, B], i) => { const a = both(part(t, A, A + 190)) * (1 - both(part(t, B - 170, B))); if (a <= 0)
                    return; const s = Math.min(H * .62, W * .36) * (1 + .08 * part(t, A, B)), X = [mix(24, -26, part(t, A, B)), 0, mix(-10, 12, part(t, A, B))][i] * k; g.save(); g.globalAlpha = a * fill; const l = g.createRadialGradient(X, -H * .05, 0, X, -H * .05, H * .7); l.addColorStop(0, ['rgba(255, 150, 70, .5)', 'rgba(255, 226, 160, .5)', 'rgba(255, 240, 200, .6)'][i]); l.addColorStop(1, 'rgba(255, 200, 120, 0)'); g.fillStyle = l; g.fillRect(-W / 2, -H / 2, W, H); g.translate(X, H * .4 + (1 - a) * 7); g.save(); g.translate(2.6 * k, 3 * k); legend(g, i, s, 'rgba(20, 10, 20, .75)'); g.restore(); legend(g, i, s, i === 0 ? '#ffcf96' : '#fff0cc'); if (i === 0)
                    for (let j = times(1.4); j--;) {
                        const u = 1;
                        F.puff('fire', x + X + s * .86 * u, y + H * .4 - s * .68, rnd(60, 150), rnd(-10, 40), 3 * k, rnd(7, 13) * k, .28, { a: .7 * a, add: true });
                    } g.restore(); });
                for (let i = 0; i < 6; i++) {
                    const u = (hash(i + 50) + t / 3600) % 1, r = 50 * k;
                    g.globalAlpha = .2 * fill;
                    g.drawImage(puff, mix(W / 2 + r, -W / 2 - r, u) - r, H * (.18 + .3 * hash(i + 60)) - r, r * 2, r * 2);
                }
                g.restore();
                g.globalAlpha = 1;
            }
            bars.forEach((n, i) => { const u = inn(part(t, LOCK[i] - 250, LOCK[i]), 1.6); if (u <= 0)
                return; at(g, x + n.x + n.fx * (1 - u) + n.fx * off, y + n.y + n.fy * (1 - u) + n.fy * off, n.a + (1 - u) * .7 + off * .6, 1, 1, () => ivory(g, n.L, b, lit)); lock[i](t >= LOCK[i], () => { for (const m of [-1, 1])
                for (let j = 5; j--;)
                    F.spark(x + n.x + (n.a ? 0 : m * W / 2), y + n.y + (n.a ? m * H / 2 : 0), rnd(-130, 130), rnd(-130, 130), 'gold', { life: rnd(.2, .4) }); }); });
            sip(t >= SUCK[1] - 60, () => { press(S, me.el, .5); F.light(g, me.x, me.y, me.w, .5, '255, 220, 150'); for (let i = 20; i--;) {
                const a = rnd(0, TAU);
                F.spark(me.x + Math.cos(a) * me.w * .4, me.y + Math.sin(a) * me.h * .4, Math.cos(a) * 110, Math.sin(a) * 110 - 40, 'gold', { fall: -40, life: rnd(.4, .8) });
            } });
            if (t > SUCK[1] - 60)
                F.light(lo, me.x, me.y, me.w * .9, .55 * (1 - part(t, SUCK[1], END - 100)), '255, 214, 140');
        } };
});
const REPLY = [['#9df5c4', '120, 240, 180'], ['#ff9a84', '255, 130, 110'], ['#a8c8ff', '140, 180, 255'], ['#ffe08a', '255, 214, 110'], ['#dcaaff', '200, 140, 255']];
export const contactPlane = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, TEAR = [90, 480], CAST = [380, 640], ASK = [860, 1130, 1400, 1670, 1940], SEW = [2200, 2560], END = 2640, below = v.t + v.h - (me.t + me.h) > me.t - v.t, RX = Math.min(98 * k, v.w * .34), RY = Math.min(72 * k, v.h * .16), hx = Math.max(v.l + RX + 6, Math.min(v.l + v.w - RX - 6, me.x + (me.x < v.x ? 1 : -1) * 34 * k)), hy = Math.max(v.t + RY + 6, Math.min(v.t + v.h - RY - 6, below ? me.t + me.h + RY + 22 * k : me.t - RY - 22 * k)), m = below ? 1 : -1, bite = ASK.map(() => once()), deep = pic(RX * 2.6, RY * 2.6, (c) => { const X = RX * 1.3, Y = RY * 1.3, l = c.createRadialGradient(X, Y, 0, X, Y, RX * 1.3); l.addColorStop(0, '#3a1f6a'); l.addColorStop(.4, '#170f3e'); l.addColorStop(1, '#070616'); c.fillStyle = l; c.fillRect(0, 0, X * 2, Y * 2); for (let i = 0; i < 4; i++) {
        const a = i * 1.7, L = c.createRadialGradient(X + Math.cos(a) * RX * .5, Y + Math.sin(a) * RY * .5, 0, X + Math.cos(a) * RX * .5, Y + Math.sin(a) * RY * .5, RX * .7);
        L.addColorStop(0, ['rgba(80, 200, 200, .3)', 'rgba(230, 110, 200, .3)', 'rgba(90, 120, 255, .34)', 'rgba(255, 190, 110, .2)'][i]);
        L.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = L;
        c.fillRect(0, 0, X * 2, Y * 2);
    } });
    const rim = Array.from({ length: 34 }, (_, i) => .86 + .24 * hash(i * 3 + 1)), stars = Array.from({ length: 70 }, (_, i) => ({ a: hash(i) * TAU, d: hash(i + 80) ** .6, z: .35 + hash(i + 33) }));
    const jerk = (t) => ASK.reduce((s, T) => s + hump(t, T - 40, T + 130), 0), bait = (t) => { const u = both(span(t, CAST)) * (1 - both(part(t, SEW[0] - 170, SEW[0] + 60))), i = ASK.findIndex((T) => t < T + 130), s = [-.4, .45, -.1, .5, -.5][Math.max(0, i)]; return ([mix(me.x, hx + s * RX * .5 + Math.sin(t / 170) * 9 * k, u), mix(me.y + m * me.h * .4, hy + Math.cos(t / 210) * 6 * k + m * 10 * k * jerk(t), u)]); };
    return { ms: END - 60, begin() {
            go(w, me, 60, END - 60, (t) => { const j = jerk(t); return { y: m * 8 * j - m * 3 * hump(t, 380, SEW[0]), r: Math.sin(t / 26) * 1.1 * j, sx: 1 + .02 * j }; }, 100);
            for (const p of near(w, { x: hx, y: hy }).slice(0, 5)) {
                const a = Math.atan2(p.y - hy, p.x - hx), d = Math.max(0, RX * .9 + p.w * .3 - Math.hypot(p.x - hx, p.y - hy));
                if (d > 0)
                    go(w, p, TEAR[0], END - 70, (t) => { const q = both(span(t, TEAR)) * (1 - both(part(t, SEW[0], SEW[1]))); return { x: Math.cos(a) * Math.min(20 * k, d) * q, y: Math.sin(a) * Math.min(20 * k, d) * q }; }, 60);
            }
        }, step(t) {
            if (t >= END)
                return;
            const q = out(span(t, TEAR), 1.6) * (1 - both(span(t, SEW)));
            gloom(w, .3 * q, '10, 6, 26');
            if (q <= .01)
                return;
            const edge = (s) => { g.beginPath(); rim.forEach((r, i) => { const a = i / rim.length * TAU; g.lineTo(hx + Math.cos(a) * RX * r * q * s, hy + Math.sin(a) * RY * r * q * s); }); g.closePath(); };
            edge(1.09);
            ink(g, '#e8dcc4', 1.3, '#5b4a3a');
            edge(1);
            g.save();
            g.clip();
            g.drawImage(deep, hx - RX * 1.3 + Math.sin(t / 600) * 8, hy - RY * 1.3);
            for (const s of stars) {
                const a = s.a + t / 5200 * s.z, d = s.d * (1 + .12 * jerk(t) * s.z), x = hx + Math.cos(a) * RX * d * 1.1, y = hy + Math.sin(a) * RY * d * 1.1;
                g.globalAlpha = .5 + .5 * s.z;
                g.fillStyle = s.z > 1 ? '#ffffff' : '#b7c2ff';
                g.beginPath();
                g.arc(x, y, (.6 + s.z) * k, 0, TAU);
                g.fill();
            }
            g.globalAlpha = 1;
            const j = ASK.findIndex((T) => t < T + 200), T = ASK[Math.max(0, j)], pass = j < 0 ? 0 : hump(t, T - 260, T + 200);
            if (pass > 0) {
                const c = REPLY[j], X = hx + (j % 2 ? 1 : -1) * mix(RX * 1.5, -RX * .9, part(t, T - 260, T + 200));
                g.globalAlpha = .75 * pass;
                const l = g.createRadialGradient(X, hy + RY * .2, 0, X, hy + RY * .2, RX * .9);
                l.addColorStop(0, `rgba(${c[1]}, .6)`);
                l.addColorStop(1, `rgba(${c[1]}, 0)`);
                g.fillStyle = l;
                g.fillRect(hx - RX * 1.4, hy - RY * 1.4, RX * 2.8, RY * 2.8);
                g.strokeStyle = c[0];
                g.lineWidth = 2 * k;
                for (let i = 0; i < 4; i++) {
                    g.beginPath();
                    g.ellipse(X, hy + RY * .9, RX * (.5 + i * .2), RY * (.8 + i * .22), 0, Math.PI * 1.1, Math.PI * 1.9);
                    g.stroke();
                }
                g.globalAlpha = 1;
            }
            g.restore();
            edge(1);
            g.lineWidth = 2;
            g.strokeStyle = 'rgba(190, 170, 255, .7)';
            g.stroke();
            const [bx, by] = bait(t), ax = me.x, ay = me.y + m * me.h * .44, taut = jerk(t), f = (z) => ([mix(ax, bx, z) + Math.sin(z * Math.PI) * 12 * k * (1 - taut) * Math.sin(t / 300), mix(ay, by, z)]);
            if (t > CAST[0]) {
                line(g, Array.from({ length: 13 }, (_, i) => f(i / 12)), [[3, 'rgba(20, 12, 40, .7)'], [1.4, '#f4eedd']]);
                F.light(g, bx, by, 26 * k, .9, '255, 244, 200');
                g.beginPath();
                g.arc(bx, by, 4.4 * k, 0, TAU);
                ink(g, '#fffbe6', 1.2, '#a98a3c');
            }
            ASK.forEach((T1, i) => { const z = part(t, T1 + 60, T1 + 330), [c, rgb] = REPLY[i]; if (z > 0 && z < 1) {
                const [x, y] = f(1 - both(z));
                F.light(g, x, y, 34 * k, .85, rgb);
                g.beginPath();
                g.arc(x, y, 6.4 * k, 0, TAU);
                ink(g, c, 1.5, '#1c1436');
            } bite[i](z >= 1, () => { press(S, me.el, .25); for (let j = 12; j--;) {
                const a = rnd(0, TAU);
                F.dot('s', ax, ay, Math.cos(a) * rnd(40, 190), Math.sin(a) * rnd(40, 190), { ramp: [[.4, '#ffffff'], [1, c]], r: rnd(.9, 1.9), life: rnd(.3, .55), fall: 0 });
            } }); if (z >= 1) {
                const x = me.x + (i - 2) * Math.min(18 * k, me.w * .16), y = me.y - m * me.h * .5;
                const a = 1 - part(t, SEW[1] - 180, END - 80);
                g.globalAlpha = a;
                F.light(g, x, y, 15 * k * a, .8, rgb);
                g.beginPath();
                g.arc(x, y, 4 * k, 0, TAU);
                ink(g, c, 1.3, '#1c1436');
                g.globalAlpha = 1;
            } });
        } };
});
export const contactMad = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, BREAK = 240, WRONG = [270, 560], AGAIN = [820, 1060], HOME = [1380, 1660], END = 1980, nx = 4, ny = 3, n = nx * ny, burst = once(), ok = once();
    let bits = [];
    let show = () => { };
    const node = (i, j) => [(i + (i && i < nx ? (hash(i * 7 + j) - .5) * .5 : 0)) / nx, (j + (j && j < ny ? (hash(i * 3 + j * 11) - .5) * .5 : 0)) / ny], cell = Array.from({ length: n }, (_, q) => { const i = q % nx, j = Math.floor(q / nx), p = [node(i, j), node(i + 1, j), node(i + 1, j + 1), node(i, j + 1)]; return { i, j, p, x: (i + .5) / nx * me.w, y: (j + .5) / ny * me.h }; }), swap = [[7, 2, 9, 4, 11, 0, 5, 10, 1, 8, 3, 6], [3, 10, 6, 8, 1, 9, 11, 2, 5, 0, 7, 4]], turn = [[90, -90, 180, 0, -90, 180, 90, -90, 0, 90, 180, -90], [180, 90, -90, 90, 0, -90, 180, 0, 90, -90, 90, 180]];
    return { ms: END - 60, begin() { pourNow(me.el); bits = ghosts(w, me, n); bits.forEach((b, q) => { const c = cell[q]; b.style.clipPath = `polygon(${c.p.map(([x, y]) => `${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%`).join(', ')})`; b.style.transformOrigin = `${(c.x / me.w * 100).toFixed(1)}% ${(c.y / me.h * 100).toFixed(1)}%`; }); if (bits.length)
            show = S.hide(me.el); }, step(t) {
            if (t >= END)
                return;
            const mad = both(part(t, 120, WRONG[1])) * (1 - both(part(t, HOME[0], HOME[1] + 120)));
            gloom(w, .26 * mad, '30, 8, 40');
            F.light(lo, me.x, me.y, me.w * 1.1, .5 * mad, '210, 90, 230');
            if (t < HOME[1] + 40)
                bits.forEach((b, q) => { const c = cell[q], a = out(part(t, WRONG[0] + q * 9, WRONG[1] + q * 6), 1.8), z = both(part(t, AGAIN[0] + q * 7, AGAIN[1] + q * 5)), h = both(part(t, HOME[0] + (q * 5 % 7) * 12, HOME[1] - 50 + (q * 5 % 7) * 8)), A = cell[swap[0][q]], B = cell[swap[1][q]], X = mix(mix(c.x, A.x, a), B.x, z), Y = mix(mix(c.y, A.y, a), B.y, z), R = mix(turn[0][q] * a, turn[1][q], z), gap = 1 + .34 * Math.max(hump(t, BREAK, WRONG[1] + 60), hump(t, AGAIN[0], AGAIN[1])), jit = mad * (t > WRONG[1] ? 1.4 : 0) + (t < BREAK ? 1.6 * part(t, 40, BREAK) : 0), J = Math.floor(t / 45) * 13 + q; const x = me.w / 2 + (mix(X, c.x, h) - me.w / 2) * gap - c.x + (hash(J) - .5) * 2 * jit * (1 - h), y = me.h / 2 + (mix(Y, c.y, h) - me.h / 2) * gap * 1.05 - c.y + (hash(J + 5) - .5) * 2 * jit * (1 - h); b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(R * (1 - h) + (hash(J + 9) - .5) * 7 * jit * (1 - h)).toFixed(1)}deg)`; });
            else if (bits.length) {
                for (const b of bits)
                    b.remove();
                bits = [];
                show();
            }
            burst(t >= BREAK, () => { shove(S, me, { push: 9, far: 160, list: rest(w) }); for (let i = 34; i--;) {
                const a = rnd(0, TAU), V = rnd(80, 340);
                F.spark(me.x + Math.cos(a) * me.w * .4, me.y + Math.sin(a) * me.h * .4, Math.cos(a) * V, Math.sin(a) * V, 'psy', { life: rnd(.3, .7) });
                F.puff('psy', me.x, me.y, Math.cos(a) * V * .4, Math.sin(a) * V * .4, 5 * k, rnd(14, 26) * k, rnd(.3, .6), { a: .5, lo: true });
            } });
            if (mad > 0)
                for (let i = 0; i < 4; i++) {
                    g.beginPath();
                    for (let j = 0; j <= 34; j++) {
                        const a = j / 34 * TAU * 1.2 + i * 1.6 + t / 360 * (i % 2 ? -1 : 1), r = 1.08 + .1 * i + .07 * Math.sin(a * 3 + t / 90 + i);
                        g.lineTo(me.x + Math.cos(a) * (me.w * .5 * r + 6), me.y + Math.sin(a) * (me.h * .5 * r + 10));
                    }
                    for (const [W, c] of ([[5, `rgba(60, 10, 80, ${.5 * mad})`], [1.8, `rgba(${i % 2 ? '255, 130, 220' : '190, 130, 255'}, ${.9 * mad})`]])) {
                        g.lineWidth = W;
                        g.strokeStyle = c;
                        g.stroke();
                    }
                }
            ok(t >= HOME[1] + 40, () => { press(S, me.el, .7); shove(S, me, { push: 6, far: 120, list: rest(w) }); });
        } };
});
export const modifyMemory = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, p = foe(w, 150), ms = 2320, PULL = [100, 680], CUT = [860, 1040], NEW = [1130, 1420], SEW = [1420, 1680], BACK = [1760, 2220], s = Math.min(62 * k, v.w / 5.3), fw = s * 1.24, L = fw * 4, x0 = Math.max(v.l + 8, Math.min(v.l + v.w - L - 8, p.x - L / 2)), up = p.t - v.t > s * 1.5, y0 = up ? p.t - s * .72 : Math.min(v.t + v.h - s * .6, p.t + p.h + s * .72), tape = [0, 3, 1, 2], snip = CUT.map(() => once()), done = once(), BAD = 1;
    const pos = (i, t) => { const T = PULL[0] + (3 - i) * 90, a = both(part(t, T, T + 310)), b = both(part(t, BACK[0] + i * 60, BACK[0] + 280 + i * 60)), q = a * (1 - b); return [mix(p.x, x0 + fw * (i + .5), q), mix(p.y, y0 + Math.sin(t / 190 + i * .9) * 3.6 * k, q ** .8), q]; };
    return { ms, begin() {
            go(w, p, PULL[0], ms + 40, (t) => ({ x: Math.sin(t / 24) * 1.5 * (part(t, 110, 200) * (1 - part(t, 600, 700)) + part(t, BACK[0], BACK[0] + 60) * (1 - part(t, BACK[1] - 60, BACK[1]))), r: 2.4 * Math.sin(t / 260) * part(t, 700, 860) * (1 - part(t, 1640, 1760)), y: 6 * hump(t, BACK[1], ms + 30) }), 90);
            dye(w, p, 'saturate(.35) brightness(.86)', 200, ms, .16, .9);
            go(w, me, 1080, 1300, (t) => ({ y: -7 * hump(t, 1080, 1300) }), 14);
        }, step(t, o) {
            gloom(w, .2 * part(t, 80, 400) * (1 - part(t, BACK[1], ms + 200)), '26, 10, 34');
            const cutQ = part(t, CUT[1], CUT[1] + 60), frame = (x, y, a, z, pic1) => at(g, x, y, a, z, z, () => { g.fillStyle = 'rgba(10, 6, 14, .45)'; g.fillRect(-fw / 2 + 3, -s * .62 + 4, fw, s * 1.24); g.fillStyle = '#241a2c'; g.fillRect(-fw / 2, -s * .62, fw, s * 1.24); g.fillStyle = '#e9dcc0'; for (let j = 0; j < 7; j++)
                for (const m of [-1, 1])
                    g.fillRect(-fw / 2 + fw * (j + .28) / 7, m * s * .565 - s * .032, fw * .06, s * .064); g.save(); g.scale(.93, .93); memory(g, pic1, s); g.restore(); });
            for (let i = 0; i < 4; i++) {
                if (i === BAD && cutQ > 0)
                    continue;
                const [x, y, q] = pos(i, t);
                if (q > .02)
                    frame(x, y, Math.sin(t / 210 + i) * .02, .3 + .7 * q, tape[i]);
            }
            const [bx, by] = pos(BAD, t), sc = part(t, 720, CUT[0] - 40) * (1 - part(t, CUT[1] + 90, CUT[1] + 260));
            if (sc > 0) {
                const j = part(t, CUT[0] + 50, CUT[1] - 60), x = bx + mix(-fw / 2, fw / 2, both(j)), open = 1 - Math.max(hump(t, CUT[0] - 110, CUT[0] + 90), hump(t, CUT[1] - 90, CUT[1] + 100)), m = up ? -1 : 1;
                at(g, x, by + m * s * (.62 + .9 * (1 - both(sc))) + m * s * .22, m < 0 ? Math.PI : 0, 1, 1, () => { g.globalAlpha = Math.min(1, sc * 2); scissors(g, s * 1.1, .15 + .85 * open); });
            }
            snip.forEach((f, i) => f(t >= CUT[i], () => { for (let j = 12; j--;)
                F.dot('d', bx + (i ? 1 : -1) * fw / 2, by + rnd(-.5, .5) * s, rnd(-90, 90), rnd(-90, 60), { c: ['#ffffff', '#b99ac8'], r: rnd(.9, 2) * k, life: rnd(.25, .5), fall: 300 }); S.move(p.el, [{ filter: 'brightness(1.5)' }, { filter: 'none' }], { duration: 160 }); }));
            if (cutQ > 0) {
                const z = part(t, CUT[1], CUT[1] + 420), x = mix(bx, me.x, both(z)), y = mix(by, me.y, inn(z, 1.6)) - Math.sin(z * Math.PI) * 26 * k, c = both(part(z, .15, .9));
                suck(w, g, x, y, o, () => { g.rotate(z * 4.6 + Math.sin(t / 26) * .04 * (z >= 1 ? 1 : 0)); if (c < .98) {
                    g.save();
                    g.globalAlpha = 1 - inn(c, 3);
                    g.scale(1 - .7 * c, 1 - .62 * c);
                    memory(g, 3, s);
                    g.restore();
                } if (c > .3) {
                    const r = s * .26 * part(c, .3, .8);
                    g.beginPath();
                    for (let j = 0; j < 11; j++) {
                        const a = j / 11 * TAU, d = r * (.78 + .34 * hash(j + 3));
                        g.lineTo(Math.cos(a) * d, Math.sin(a) * d);
                    }
                    g.closePath();
                    ink(g, wash(g, -r, -r, r, r, ['#d8566a', '#8a1e36', '#3e0c1e']), 1.6, '#1e0610');
                    g.strokeStyle = 'rgba(255, 200, 200, .5)';
                    g.lineWidth = 1.2;
                    for (let j = 0; j < 4; j++) {
                        g.beginPath();
                        g.moveTo(Math.cos(j * 1.7) * r * .7, Math.sin(j * 1.7) * r * .7);
                        g.lineTo(Math.cos(j * 2.3 + 2) * r * .4, Math.sin(j * 2.3 + 2) * r * .4);
                        g.stroke();
                    }
                } });
            }
            const n = both(span(t, NEW));
            if (n > 0) {
                const [x, y, q] = pos(BAD, t);
                if (q > .02) {
                    const X = mix(me.x, x, n), Y = mix(me.y, y, n) - Math.sin(n * Math.PI) * 34 * k;
                    if (n < 1)
                        F.light(lo, X, Y, s * 1.4, .7, '255, 220, 140');
                    frame(X, Y, (1 - n) * -.7, (.3 + .7 * q) * mix(.3, 1, n), 4);
                    for (const [i, m] of [-1, 1].entries()) {
                        const z = part(t, SEW[0] + i * 125, SEW[0] + 130 + i * 125);
                        for (let j = 0; j < 5; j++) {
                            if (z < (j + .5) / 5)
                                break;
                            const Y1 = y + (j - 2) * s * .22 * q, X1 = x + m * fw / 2 * (.3 + .7 * q);
                            line(g, [[X1 - 4.4 * k * q, Y1 - 3 * k * q], [X1 + 4.4 * k * q, Y1 + 3 * k * q]], [[3.4, '#2a1830'], [1.7, '#ffe08a']]);
                        }
                        if (z > 0 && z < 1) {
                            const Y1 = y + (z - .5) * s * 1.1;
                            line(g, [[x + m * fw / 2 - 9 * k, Y1 - 6 * k], [x + m * fw / 2 + 9 * k, Y1 + 6 * k]], [[3.6, '#1b1826'], [1.9, '#f2f5ff']]);
                        }
                    }
                }
            }
            done(t >= BACK[1], () => { press(S, p.el, .4); for (let i = 16; i--;) {
                const a = rnd(0, TAU);
                F.spark(p.x + Math.cos(a) * p.w * .4, p.y + Math.sin(a) * p.h * .4, Math.cos(a) * 120, Math.sin(a) * 120, 'pink', { life: rnd(.3, .6), fall: 0 });
            } });
        } };
});
export const contagion = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, p = foe(w, 130), TOUCH = 380, END = 2480, POP = 1500, a0 = Math.atan2(p.y - me.y, p.x - me.x), gap = Math.max(0, Math.hypot(p.x - me.x, p.y - me.y) - Math.min((p.w + me.w) / 2 / Math.max(.01, Math.abs(Math.cos(a0))), (p.h + me.h) / 2 / Math.max(.01, Math.abs(Math.sin(a0)))) + 4), tx = Math.max(p.l + 6, Math.min(p.l + p.w - 6, me.x)), ty = Math.max(p.t + 6, Math.min(p.t + p.h - 6, me.y)), touch = once();
    const sore = Array.from({ length: 11 }, (_, i) => ({ x: p.l + p.w * (.07 + .86 * ((i * 4) % 11 + .8 * hash(i + 2)) / 11), y: p.t + p.h * (.14 + .72 * hash(i + 31)), r: (3 + 7 * hash(i + 7) ** 2) * k, d: 0, pop: once() })).map((s) => ({ ...s, d: Math.hypot(s.x - tx, s.y - ty) })), R = Math.hypot(p.w, p.h) * 1.05, fly = [0, 1, 2, 3, 4, 5].map((i) => ({ i, a: hash(i) * TAU, r: .55 + .3 * hash(i + 4) }));
    return { ms: END - 60, begin() {
            if (p !== me)
                go(w, me, 60, 760, (t) => { const z = inn(part(t, 80, TOUCH), 1.6) * (1 - both(part(t, TOUCH + 110, 740))); return { x: Math.cos(a0) * gap * z, y: Math.sin(a0) * gap * z }; }, 40);
            S.move(p.el, [[TOUCH, 'none'], [1000, 'saturate(.7) sepia(.5) hue-rotate(34deg) brightness(.8)'], [2000, 'saturate(.7) sepia(.5) hue-rotate(34deg) brightness(.76)'], [END - 70, 'none']].map(([t, f]) => ({ filter: `${f}`, offset: (+t - TOUCH) / (END - 70 - TOUCH) })), { delay: TOUCH, duration: END - 70 - TOUCH });
            go(w, p, TOUCH, END - 70, (t) => { const ill = both(part(t, TOUCH + 120, 1100)) * (1 - both(part(t, 2060, END - 80))), cough = hump(t, 1240, 1400) + hump(t, 1700, 1830) + .7 * hump(t, 1840, 1950); return { x: Math.sin(t / 9.5) * 1.5 * ill + Math.cos(a0) * 5 * hump(t, TOUCH, TOUCH + 160), y: 8 * ill - 8 * cough, r: (p.x < v.x ? -1 : 1) * 3.2 * ill + 3 * cough, sy: 1 - .05 * ill + .05 * cough }; }, 130);
        }, step(t) {
            if (t >= END)
                return;
            const heal = both(part(t, 1980, END - 90)), q = out(part(t, TOUCH, 1180), 1.5), z = 1 - heal;
            if (t < TOUCH + 120 && t > 60) {
                const f = part(t, 60, TOUCH), x = me.x + Math.cos(a0) * (gap * inn(f, 1.6) + me.w * .3), y = me.y + Math.sin(a0) * (gap * inn(f, 1.6) + me.h * .3);
                F.light(lo, x, y, 70 * k, .5 * f, '150, 190, 60');
                for (let i = times(1); i--;)
                    F.puff('necro', x + rnd(-14, 14), y + rnd(-10, 10), rnd(-20, 20), rnd(-30, 10), 4 * k, rnd(9, 16) * k, .4, { a: .6 });
            }
            if (q > 0 && z > 0) {
                g.save();
                g.beginPath();
                g.roundRect(p.l - 2, p.t - 2, p.w + 4, p.h + 14, 11);
                g.clip();
                g.globalAlpha = z;
                g.beginPath();
                for (let i = 0; i <= 40; i++) {
                    const a = i / 40 * TAU, d = R * q * (.72 + .36 * hash(i % 40) * (i % 3 ? .6 : 1));
                    g.lineTo(tx + Math.cos(a) * d, ty + Math.sin(a) * d);
                }
                g.closePath();
                const l = g.createRadialGradient(tx, ty, 0, tx, ty, Math.max(8, R * q));
                l.addColorStop(0, 'rgba(84, 104, 26, .62)');
                l.addColorStop(.72, 'rgba(70, 84, 26, .48)');
                l.addColorStop(1, 'rgba(66, 20, 52, .72)');
                g.fillStyle = l;
                g.fill();
                g.lineWidth = 3;
                g.strokeStyle = `rgba(52, 12, 40, ${.7 * z})`;
                g.stroke();
                g.strokeStyle = 'rgba(122, 26, 66, .7)';
                g.lineWidth = 1.7;
                g.lineCap = 'round';
                for (let i = 0; i < 9; i++) {
                    const a = i / 9 * TAU + hash(i), d = R * q * .9;
                    g.beginPath();
                    g.moveTo(tx, ty);
                    g.quadraticCurveTo(tx + Math.cos(a + .4) * d * .5, ty + Math.sin(a + .4) * d * .5, tx + Math.cos(a) * d, ty + Math.sin(a) * d);
                    g.stroke();
                }
                g.restore();
                sore.forEach((s, i) => { const T = TOUCH + 160 + s.d * 3.2, u = out(part(t, T, T + 420), 1.6), P1 = POP + i * 60, big = i % 3 === 0, y = s.y + 8 * part(t, TOUCH + 120, 1100) * z; if (u <= 0)
                    return; if (big && t > P1) {
                    s.pop(true, () => { for (let j = 9; j--;) {
                        const a = rnd(-Math.PI, 0);
                        F.dot('d', s.x, y, Math.cos(a) * rnd(40, 170), Math.sin(a) * rnd(60, 200), { c: ['#e8f08a', '#7f8c2c'], r: rnd(1, 2.4) * k, life: rnd(.3, .6), fall: 520 });
                    } F.puff('acid', s.x, y, 0, -30, 4 * k, 16 * k, .5, { a: .6 }); });
                    g.save();
                    g.globalAlpha = z;
                    g.beginPath();
                    g.ellipse(s.x, y, s.r * .9, s.r * .6, 0, 0, TAU);
                    ink(g, '#5c1c2e', 1.3, '#2c0a16');
                    g.restore();
                    return;
                } g.save(); g.globalAlpha = Math.min(1, z * 1.6); blister(g, s.x, y, s.r * u * (1 + .1 * Math.sin(t / 60 + i)) * z, 1); g.restore(); });
            }
            const f = part(t, 760, 1000) * (1 - part(t, 2050, 2300));
            if (f > 0)
                for (const b of fly) {
                    const a = b.a + t / 230 * (b.i % 2 ? 1 : -1) * (1 + b.r), x = p.x + Math.cos(a) * p.w * b.r + Math.sin(t / 31 + b.i) * 5, y = p.y - 6 * k + Math.sin(a * 1.4 + b.i) * p.h * b.r * .8 + Math.cos(t / 27 + b.i * 2) * 5;
                    g.globalAlpha = f;
                    for (const m of [-1, 1]) {
                        g.beginPath();
                        g.ellipse(x + m * 3 * k, y - 2.4 * k, 3.6 * k, 1.7 * k * (.4 + .6 * Math.abs(Math.sin(t / 11 + b.i))), m * -.5, 0, TAU);
                        g.fillStyle = 'rgba(226, 236, 255, .7)';
                        g.fill();
                    }
                    g.beginPath();
                    g.ellipse(x, y, 2.6 * k, 2 * k, 0, 0, TAU);
                    ink(g, '#1d1a26', .8, '#5f6a3a');
                    g.globalAlpha = 1;
                }
            if (t > 900 && t < 2050 && often(.22))
                F.puff('acid', p.x + rnd(-.4, .4) * p.w, p.t + 4, rnd(-10, 10), rnd(-40, -20), 4 * k, rnd(10, 18) * k, rnd(.5, .8), { a: .34 });
            touch(t >= TOUCH, () => { for (let i = 18; i--;) {
                const a = a0 + rnd(-1.4, 1.4);
                F.spark(tx, ty, Math.cos(a) * rnd(40, 220), Math.sin(a) * rnd(40, 220), 'acid', { life: rnd(.25, .5) });
            } });
        } };
});
const THREAD = ['#ff9ab8', '#8fd8ff', '#ffd97a', '#a8f0b0', '#d3a6ff', '#ffb27a', '#8ff0e4', '#f3f0ff'];
export const telepathicBond = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, END = 2620, TIE = [120, 760], SAY = [900, 1230], ECHO = [1420, 1750], FADE = [2120, 2540], all = cards(w).sort((a, b) => Math.atan2(a.y - me.y, a.x - me.x) - Math.atan2(b.y - me.y, b.x - me.x)), step1 = Math.max(1, all.length / 8), pals = Array.from({ length: Math.min(8, all.length) }, (_, i) => all[Math.floor(i * step1)]), first = pals[Math.floor(pals.length / 2)] || me, got = pals.map(() => once());
    const wire = pals.map((p, i) => { const dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 1, b = (i % 2 ? 1 : -1) * Math.min(46 * k, d * .24); return { p, i, c: THREAD[i], m: ([(p.x + me.x) / 2 - dy / d * b, (p.y + me.y) / 2 + dx / d * b]) }; });
    const f = (n, q, t) => { const u = 1 - q, s = Math.sin(t / 150 + n.i + q * 5) * 3 * k * Math.sin(q * Math.PI); return ([u * u * me.x + 2 * u * q * n.m[0] + q * q * n.p.x + s, u * u * me.y + 2 * u * q * n.m[1] + q * q * n.p.y + s]); };
    const nod = (t) => { let y = 0, r = 0; const a = SAY[1], b = ECHO[1]; y -= 9 * hump(t, a, a + 190) - 4 * hump(t, a + 190, a + 330); r += 4.6 * Math.sin(part(t, b, b + 380) * TAU) * (1 - part(t, b, b + 380) * .5); return { y, r }; };
    return { ms: END - 60, begin() { for (const p of [me, ...pals])
            go(w, p, SAY[1], ECHO[1] + 390, nod, 60); }, step(t) {
            if (t >= END)
                return;
            const fade = 1 - both(span(t, FADE));
            gloom(w, .24 * both(part(t, 60, 400)) * fade, '16, 10, 34');
            for (const n of wire) {
                const T = TIE[0] + n.i * 40, q = both(part(t, T, T + 380));
                if (q <= 0 || fade <= 0)
                    continue;
                const from = 1 - fade, pts = Array.from({ length: 23 }, (_, i) => f(n, mix(from, q, i / 22), t)), glow = hump(t, SAY[0], SAY[1]) + hump(t, ECHO[0], ECHO[1]);
                line(g, pts, [[7 * k, `rgba(255, 255, 255, ${.08 + .1 * glow})`], [4 * k, 'rgba(20, 12, 34, .6)'], [2.3 * k, n.c], [.9 * k, 'rgba(255, 255, 255, .8)']]);
                if (q < 1) {
                    const [x, y] = pts[22];
                    F.light(g, x, y, 18 * k, .8, '255, 255, 255');
                }
                got[n.i](q >= 1, () => { const [x, y] = [n.p.x, n.p.y]; S.move(n.p.el, [{ filter: 'none' }, { filter: 'brightness(1.4)', offset: .3 }, { filter: 'none' }], { duration: 300 }); for (let j = 8; j--;) {
                    const a = rnd(0, TAU);
                    F.dot('s', x, y, Math.cos(a) * 110, Math.sin(a) * 110, { ramp: [[.3, '#ffffff'], [1, n.c]], r: rnd(.9, 1.7), life: rnd(.25, .5), fall: 0 });
                } });
            }
            const bead = (n, q, c) => { if (q <= 0 || q >= 1)
                return; const [x, y] = f(n, q, t); F.light(g, x, y, 22 * k, .9, '255, 255, 255'); g.beginPath(); g.arc(x, y, 5.4 * k, 0, TAU); ink(g, c, 1.4, '#1c1430'); g.beginPath(); g.arc(x - 1.5 * k, y - 1.6 * k, 1.6 * k, 0, TAU); g.fillStyle = '#ffffff'; g.fill(); };
            for (const n of wire) {
                bead(n, both(span(t, SAY)), '#fff2c0');
                if (n.p === first)
                    bead(n, 1 - both(part(t, ECHO[0], ECHO[0] + 165)), '#bfe6ff');
                else
                    bead(n, both(part(t, ECHO[0] + 165, ECHO[1])), '#bfe6ff');
            }
            const kn = both(part(t, 40, 200)) * (1 - both(part(t, FADE[1] - 160, END - 80)));
            if (kn > 0) {
                F.light(lo, me.x, me.y, me.w * .8, .4 * kn, '220, 200, 255');
                const r = 11 * k * kn * (1 + .25 * (hump(t, SAY[0] - 90, SAY[0] + 90) + hump(t, ECHO[0] + 80, ECHO[0] + 250)));
                g.beginPath();
                g.arc(me.x, me.y, r, 0, TAU);
                const l = g.createLinearGradient(me.x - r, me.y - r, me.x + r, me.y + r);
                THREAD.slice(0, 5).forEach((c, i) => l.addColorStop(i / 4, c));
                ink(g, l, 1.6, '#2a1f44');
                g.beginPath();
                g.arc(me.x - r * .32, me.y - r * .34, r * .26, 0, TAU);
                g.fillStyle = '#ffffff';
                g.fill();
            }
        } };
});
export const commune = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, SAY = [940, 1420, 1900], END = 2680, yes = [true, false, true], L = Math.min(92 * k, Math.max(44 * k, me.t - v.t + me.h * .1)), hx = Math.max(v.l + 74 * k, Math.min(v.l + v.w - 74 * k, me.x)), top = Math.max(v.t - 6, me.t + me.h * .16 - L - 26 * k), puff = cloud('224, 214, 240'), hit = SAY.map(() => once()), smoke = Array.from({ length: 26 }, (_, i) => ({ at: 240 + i * 74, x: hash(i) - .5, s: hash(i + 9) }));
    const sw = (t) => .85 * Math.sin((t - 60) / 236) * both(part(t, 60, 420)) * (1 - .8 * both(part(t, 2100, END - 150)));
    return { ms: END - 60, begin() { go(w, me, SAY[0], SAY[2] + 420, (t) => { let y = 0, x = 0, r = 0; SAY.forEach((T, i) => { const q = part(t, T, T + 360), a = Math.sin(q * TAU * 2) * (1 - q * .3) * (q > 0 && q < 1 ? 1 : 0); if (yes[i])
            y += Math.max(0, Math.sin(q * TAU * 2 - .6)) * 9 * (q > 0 && q < 1 ? 1 : 0);
        else {
            x += 7 * a;
            r += 1.6 * a;
        } }); return { x, y, r }; }, 90); }, step(t) {
            if (t >= END)
                return;
            const q = both(part(t, 20, 300)), off = both(part(t, END - 420, END - 80));
            gloom(w, .3 * q * (1 - off), '18, 12, 26');
            const a = sw(t), bx = hx - Math.sin(a) * L, by = top + Math.cos(a) * L;
            for (const s of smoke) {
                const A = part(t, s.at, s.at + 1000);
                if (A <= 0 || A >= 1)
                    continue;
                const b = sw(s.at), x = hx - Math.sin(b) * L + s.x * 30 * k + Math.sin(A * 5 + s.s * 6) * 14 * k * A, y = top + Math.cos(b) * L - 12 * k - A * 74 * k, r = (12 + 34 * A) * k;
                lo.globalAlpha = .5 * Math.sin(A * Math.PI) * (1 - off);
                lo.drawImage(puff, x - r, y - r, r * 2, r * 2);
                lo.globalAlpha = 1;
            }
            SAY.forEach((T, i) => {
                const f = inn(part(t, T - 240, T), 1.5), z = 1 - part(t, T + 60, T + 380);
                if (f <= 0 || z <= 0)
                    return;
                const y1 = mix(v.t - 20, me.t + 4, f), W = Math.min(26 * k, me.w * .16) * (1 + .5 * part(t, T, T + 200)), rgb = yes[i] ? '255, 224, 140' : '176, 206, 255', l = g.createLinearGradient(0, v.t, 0, y1);
                l.addColorStop(0, `rgba(${rgb}, 0)`);
                l.addColorStop(1, `rgba(${rgb}, ${.62 * z})`);
                g.fillStyle = l;
                poly(g, [[me.x - W * .5, v.t - 4], [me.x + W * .5, v.t - 4], [me.x + W, y1], [me.x - W, y1]], true);
                g.fill();
                F.light(g, me.x, y1, 52 * k * z, .8, rgb);
                if (f >= 1)
                    F.light(lo, me.x, me.y, me.w * .95, .6 * z, rgb);
                hit[i](f >= 1, () => { for (let j = 20; j--;) {
                    const b = rnd(-Math.PI, 0), V = rnd(50, 260);
                    F.spark(me.x + rnd(-1, 1) * W, me.t + 4, Math.cos(b) * V, Math.sin(b) * V * .6, yes[i] ? 'gold' : 'ice', { life: rnd(.3, .6) });
                } });
            });
            if (q > 0 && off < 1)
                at(g, hx, top - (1 - q) * 60 * k - off * 90 * k, 0, 1, 1, () => { g.globalAlpha = 1 - off * .6; g.rotate(a); censer(g, L, 38 * k, q); g.globalAlpha = 1; });
            if (q > .5 && !off)
                F.light(lo, bx, by, 60 * k, .4, '255, 180, 90');
        } };
});
const FLETCH = ['#c8473a', '#3f8a5a', '#d9a43a', '#4a6fc0', '#c8473a'];
export const swiftQuiver = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 2120, VOLLEY = [560, 860, 1140, 1400], h = Math.min(104 * k, v.h * .24), x = Math.max(v.l + 50 * k, Math.min(v.l + v.w - 50 * k, me.x)), y = Math.max(v.t + h * .5 + 46 * k, Math.min(v.t + v.h - h * .56, me.y - h * .1)), dir = x < v.x ? 1 : -1, L = 82 * k, shots = VOLLEY.flatMap((T, i) => [0, 1].map((j) => ({ T: T + j * 62, i, j, slot: (i * 2 + j) % 5, go: once(), a: dir > 0 ? -.34 - .16 * j - .07 * i : Math.PI + .34 + .16 * j + .07 * i })));
    const up = (t) => (s) => { const l = shots.filter((q) => q.slot === s && t >= q.T); const q = l[l.length - 1]; return t < 460 ? out(part(t, 250 + s * 40, 420 + s * 40), 1.6) : q ? both(part(t, q.T + 60, q.T + 260)) : 1; };
    return { ms, begin() {
            go(w, me, 0, ms, (t) => ({ y: 5 * hump(t, 210, 360) + VOLLEY.reduce((s, T) => s + 5 * hump(t, T, T + 150), 0), r: -dir * VOLLEY.reduce((s, T) => s + 1.6 * hump(t, T, T + 170), 0) }), 90);
        }, step(t, o) {
            const q = out(part(t, 30, 260), 1.7), kick = VOLLEY.reduce((s, T) => s + hump(t, T, T + 170), 0);
            F.light(lo, x, y, h * .9, .34 * q * (1 - part(o, 0, 300)), '255, 206, 120');
            if (q <= 0)
                return;
            suck(w, g, x, y + h * .5 - 30 * k * (1 - q) + 3 * k * kick, o, () => { g.globalAlpha = Math.min(1, q * 2); g.translate(0, -h * .5); g.rotate(dir * (.14 - .06 * kick)); quiver(g, h, up(t)); g.globalAlpha = 1; });
            for (const s of shots) {
                const j = part(t, s.T, s.T + 150), f = inn(part(t, s.T + 120, s.T + 420), 1.7);
                if (j <= 0 || f >= 1)
                    continue;
                const X = x + dir * 8 * k * (s.j ? 1 : -1) + dir * 26 * k * j, Y = y - h * .5 - 30 * k * out(j, 1.6), D = (v.w + v.h) * .9, px = X + Math.cos(s.a) * D * f, py = Y + Math.sin(s.a) * D * f, turn = mix(Math.PI / 2 + dir * .14, dir > 0 ? s.a : s.a - TAU, both(j));
                if (f > .02)
                    line(g, [[px - Math.cos(s.a) * L * 1.6, py - Math.sin(s.a) * L * 1.6], [px, py]], [[5 * k, 'rgba(255, 220, 150, .28)']]);
                at(g, px, py, turn - Math.PI / 2, 1, 1, () => { g.translate(0, -L * .5); nock(g, L, 5.6 * k, FLETCH[s.slot]); poly(g, [[-4.4 * k, L * .98], [0, L * 1.2], [4.4 * k, L * .98]], true); ink(g, '#dfe6f2', 1.3); });
                s.go(f > 0, () => { for (let i = 7; i--;)
                    F.spark(X, Y, Math.cos(s.a + rnd(-.6, .6)) * rnd(60, 260), Math.sin(s.a + rnd(-.6, .6)) * rnd(60, 260), 'gold', { life: rnd(.2, .4) }); if (!s.j)
                    shove(S, { x: X, y: Y }, { push: 5, far: 110, list: rest(w) }); });
            }
            if (t > 460 && o < 0 && often(.5))
                F.spark(x + rnd(-14, 14) * k, y - h * .5, rnd(-14, 14), rnd(-70, -20), 'gold', { fall: -20, life: rnd(.3, .6) });
        } };
});
export const holyWeapon = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 2140, HUSK = [420, 860], WING = [840, 1130], CUT = [1240, 1420], L = Math.min(170 * k, v.w * .44), b = 9.5 * k, x = Math.max(v.l + L * .74, Math.min(v.l + v.w - L * .74, me.x)), y = Math.max(v.t + 60 * k, Math.min(v.t + v.h - 60 * k, me.t - 4 * k)), crack = [0, 1, 2, 3, 4].map(() => once()), cut = once();
    const ang = (t) => -.3 * both(part(t, 80, 380)) - .5 * both(part(t, 1080, CUT[0])) + 1.55 * inn(span(t, CUT), 1.4) - .75 * both(part(t, CUT[1] + 60, CUT[1] + 420));
    return { ms, begin() {
            go(w, me, 0, ms + 60, (t) => ({ y: 4 * hump(t, 60, 330) + 7 * hump(t, CUT[1] - 40, CUT[1] + 200), r: Math.sin(t / 14) * .7 * hump(t, HUSK[0], HUSK[1]) }), 80);
            for (const p of near(w, me).slice(0, 9))
                dye(w, p, 'brightness(1.24) sepia(.2)', 760, ms + 220, .2, .72);
        }, step(t, o) {
            const q = out(part(t, 40, 320), 1.7), h = span(t, HUSK), wing = both(span(t, WING)), a = ang(t), free = part(h, .2, 1);
            gloom(w, .2 * q * (1 - part(o, 0, 260)), '18, 14, 26');
            if (q <= 0)
                return;
            const Y = mix(me.y, y, q) + Math.sin(t / 200) * 3 * k;
            F.light(lo, x, Y, L * 1.25, .6 * free * (1 - part(o, 0, 300)), '255, 224, 150');
            if (free > 0)
                suck(w, lo, x, Y, o, () => { lo.rotate(a * .4); for (let i = 0; i < 14; i++) {
                    const z = i / 14 * TAU + .1, R = L * (i % 2 ? .95 : .62) * free * (1 + .05 * Math.sin(t / 160 + i)), l = lo.createLinearGradient(0, 0, Math.cos(z) * R, Math.sin(z) * R);
                    l.addColorStop(.2, 'rgba(255, 236, 170, .34)');
                    l.addColorStop(1, 'rgba(255, 236, 170, 0)');
                    lo.fillStyle = l;
                    poly(lo, [[0, 0], [Math.cos(z - .075) * R, Math.sin(z - .075) * R], [Math.cos(z + .075) * R, Math.sin(z + .075) * R]], true);
                    lo.fill();
                } });
            const s = span(t, CUT);
            if (s > 0 && t < CUT[1] + 240) {
                const z = 1 - part(t, CUT[1] - 20, CUT[1] + 230), a0 = ang(CUT[0]), n = 16;
                g.beginPath();
                for (let i = 0; i <= n; i++) {
                    const A = mix(a0, a, i / n);
                    g.lineTo(x + Math.cos(A) * L * .98, Y + Math.sin(A) * L * .98);
                }
                for (let i = n; i >= 0; i--) {
                    const A = mix(a0, a, i / n), R = L * (.98 - .52 * (i / n) * z);
                    g.lineTo(x + Math.cos(A) * R, Y + Math.sin(A) * R);
                }
                g.closePath();
                g.fillStyle = `rgba(255, 238, 180, ${.55 * z})`;
                g.fill();
            }
            suck(w, g, x, Y, o, () => { g.rotate(a); g.translate(-L * .5, 0); g.globalAlpha = Math.min(1, q * 2); const u = mix(.6, 1, q); g.scale(u, u); relicBlade(g, L, b, 1 - h, wing, t); g.globalAlpha = 1; });
            crack.forEach((f, i) => f(t >= mix(HUSK[0], HUSK[1], (i + .4) / 5), () => { const d = L * (.6 - i * .16) - L * .06, X = x + Math.cos(a) * d, Z = Y + Math.sin(a) * d; for (let j = 9; j--;) {
                const A = rnd(0, TAU);
                F.shard(X, Z, Math.cos(A) * rnd(40, 210), Math.sin(A) * rnd(40, 170), rnd(2.4, 6) * k, ['#8f8a94', '#3f3b46', '#1c1922'], { vz: rnd(120, 340), life: rnd(.4, .8) });
                F.spark(X, Z, Math.cos(A) * rnd(60, 260), Math.sin(A) * rnd(60, 260), 'gold', { life: rnd(.25, .5) });
            } }));
            cut(t >= CUT[1] - 30, () => { shove(S, { x: x + L * .3, y: Y }, { push: 12, far: 190, list: rest(w) }); for (let i = 26; i--;) {
                const A = a + rnd(-.5, .5) + Math.PI / 2;
                F.spark(x + Math.cos(a) * L * .7, Y + Math.sin(a) * L * .7, Math.cos(A) * rnd(80, 380), Math.sin(A) * rnd(80, 380), 'gold', { life: rnd(.25, .6) });
            } });
            if (wing > .4 && o < 0 && often(.35)) {
                const d = rnd(-.1, .5) * L;
                F.spark(x + Math.cos(a) * d, Y + Math.sin(a) * d, rnd(-20, 20), rnd(-90, -30), 'gold', { fall: -30, life: rnd(.4, .8) });
            }
        } };
});
export const banishingSmite = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 1980, CUT = [120, 330], OPEN = [330, 620], FOLD = [1340, 1700], L = Math.min(v.w * .86, Math.max(me.w * 1.35, 190 * k)), W = 30 * k, y = Math.max(v.t + W * 1.6, me.t - 20 * k), x = Math.max(v.l + L / 2 + 4, Math.min(v.l + v.w - L / 2 - 4, me.x)), a0 = -.13, snap = once(), rip = once(), prey = close(w, { x, y }, Math.round(9 * Math.min(1.8, w.f)));
    const open = (t) => out(span(t, OPEN), 1.6) * (1 + .1 * Math.sin(t / 90)) * (1 - both(part(t, FOLD[0], FOLD[0] + 240)));
    return { ms, begin() {
            for (const p of prey) {
                const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy) || 1, T = OPEN[0] + d * .5, z = 26 * k * Math.exp(-d / (210 * k)) + 3;
                go(w, p, T, FOLD[0] + 420, (t) => { const q = both(part(t, T, T + 420)) * (1 - out(part(t, FOLD[0] + 160, FOLD[0] + 400), 2)), s = Math.sin(t / 13 + d) * .9 * q; return { x: dx / d * z * q + s, y: dy / d * z * q, r: dx / d * 3.4 * q, sx: 1 - .04 * q, sy: 1 + .05 * q }; }, 70);
            }
            go(w, me, FOLD[0] + 180, ms + 60, (t) => ({ sy: 1 - .1 * hump(t, FOLD[0] + 220, FOLD[0] + 420), sx: 1 + .04 * hump(t, FOLD[0] + 220, FOLD[0] + 420) }), 24);
        }, step(t, o) {
            const c = span(t, CUT), O = open(t), f = both(span(t, FOLD)), blade = part(t, 60, 400);
            gloom(w, .3 * O, '8, 6, 26');
            F.light(lo, x, y, L * .7, .4 * Math.max(O, .3 * c) * (1 - f), '140, 120, 255');
            const X = mix(x, me.x, f), Y = mix(y, me.y, f), A = a0 * (1 - f), LL = mix(L, me.w * .8, f);
            if (c > 0)
                suck(w, g, X, Y, o, () => { g.rotate(A); if (O > .02)
                    slit(g, LL * c, W * O, t);
                else {
                    const e = LL * (c - .5);
                    line(g, [[-LL / 2, 0], [e, 0]], [[6 * k, 'rgba(150, 120, 255, .4)'], [3.2 * k, '#1a1140'], [1.7 * k, '#efe9ff']]);
                } });
            if (blade > 0 && blade < 1) {
                const e = mix(-L * .6, L * .66, out(c, 1.2)) + 60 * k * part(t, CUT[1], 400), px = x + Math.cos(a0) * e, py = y + Math.sin(a0) * e;
                at(g, px, py, a0 - .5, 1, 1, () => { g.globalAlpha = Math.min(1, blade * 6) * (1 - part(t, 330, 400)); poly(g, [[4 * k, 0], [-6 * k, -7 * k], [-84 * k, -7 * k], [-84 * k, 5 * k], [-8 * k, 5 * k]], true); ink(g, wash(g, 0, -7 * k, 0, 5 * k, ['#ffffff', '#bcc6e6', '#6a74a0']), 1.6, '#20203a'); poly(g, [[-84 * k, -16 * k], [-92 * k, -16 * k], [-92 * k, 14 * k], [-84 * k, 14 * k]], true); ink(g, '#c9a24a', 1.5, '#3f2a0c'); g.globalAlpha = 1; });
                for (let i = times(1.6); i--;)
                    F.spark(px, py, rnd(-140, 40), rnd(-110, 110), 'force', { life: rnd(.2, .4) });
            }
            if (O > .3 && o < 0)
                for (let i = times(2.4 * w.f); i--;) {
                    const a = rnd(0, TAU), d = rnd(90, 210) * k, px = x + Math.cos(a) * (d + L * .3), py = y + Math.sin(a) * d;
                    F.dot('d', px, py, -Math.sin(a) * 90, Math.cos(a) * 90, { c: ['#e8e2ff', '#8f7ad8'], r: rnd(.9, 2.2) * k, life: rnd(.4, .7), fall: 0, to: { x: x + rnd(-.3, .3) * L, y, k: 26 } });
                }
            rip(t >= OPEN[0], () => shove(S, { x, y }, { push: 6, far: 140, list: rest(w, ...prey) }));
            snap(t >= FOLD[0] + 220, () => { shove(S, me, { push: 10, far: 180, list: rest(w) }); for (let i = 30; i--;) {
                const m = i % 2 ? 1 : -1;
                F.spark(me.x + m * rnd(0, .4) * me.w, me.y, m * rnd(40, 330), rnd(-130, 130), 'force', { life: rnd(.25, .6) });
            } });
            const wait = both(part(t, FOLD[0] + 180, FOLD[1])) * (1 - part(o, 200, 480));
            if (wait > 0) {
                g.beginPath();
                g.roundRect(me.l - 1, me.t - 1, me.w + 2, me.h + 2, 11);
                for (const [z, col] of ([[8, `rgba(120, 90, 255, ${.3 * wait})`], [2.2, `rgba(226, 214, 255, ${.9 * wait})`]])) {
                    g.lineWidth = z;
                    g.strokeStyle = col;
                    g.stroke();
                }
            }
        } };
});
export const temporalShunt = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, p = foe(w, 170), HOLD = 420, OUT = [470, 760], TICK = [760, 1480], IN = 1500, MISS = [1680, 1900], END = 2360, a = Math.atan2(me.y - p.y, me.x - p.x), D = Math.hypot(me.x - p.x, me.y - p.y), run = Math.max(0, D - Math.min((p.w + me.w) / 2 / Math.max(.01, Math.abs(Math.cos(a))), (p.h + me.h) / 2 / Math.max(.01, Math.abs(Math.sin(a)))) - 8 * k), gone = once(), back = once(), miss = once(), N = 5;
    let twins = [];
    let show = () => { };
    const dash = (t) => inn(part(t, 90, HOLD), 2.2), poke = (t) => inn(part(t, MISS[0], MISS[1]), 2) * (1 - both(part(t, MISS[1] + 60, END - 90)));
    return { ms: END - 60, begin() {
            if (p === me)
                return;
            pourNow(p.el);
            twins = ghosts(w, p, N);
            if (twins.length)
                show = S.hide(p.el);
            go(w, me, 200, 800, (t) => ({ x: Math.cos(a) * 7 * hump(t, 240, 790), y: Math.sin(a) * 7 * hump(t, 240, 790), r: 2.4 * hump(t, 240, 790) }), 30);
        }, step(t) {
            if (t >= END)
                return;
            const x = p.x + Math.cos(a) * run * dash(t), y = p.y + Math.sin(a) * run * dash(t), o = both(span(t, OUT)), out1 = t > OUT[1] && t < IN;
            gloom(w, .24 * both(part(t, HOLD - 60, HOLD + 120)) * (1 - both(part(t, IN, IN + 200))), '10, 16, 34');
            twins.forEach((b, i) => {
                const u = Math.max(0, t - i * 34), q = t < HOLD ? dash(u) : mix(dash(Math.max(90, HOLD - i * 34)), 1 - i * .09, part(t, HOLD, HOLD + 70)), X = Math.cos(a) * run * q, Y = Math.sin(a) * run * q;
                let tr = '', op = i ? .5 - i * .08 : 1;
                if (t < IN) {
                    tr = css({ x: X + Math.cos(a) * -26 * i * k * hump(t, HOLD, OUT[1]), y: Y + Math.sin(a) * -26 * i * k * hump(t, HOLD, OUT[1]), sx: Math.max(.012, 1 - o), sy: 1 + .5 * o });
                    op = i ? op * part(t, 140, 260) * (1 - o) : 1 - part(o, .92, 1);
                }
                else {
                    const z = part(t, IN, IN + 130), m = poke(t);
                    if (i)
                        op = 0;
                    tr = css({ x: Math.cos(a) * 36 * k * m, y: Math.sin(a) * 36 * k * m, r: 7 * Math.sin(part(t, MISS[1], END - 80) * TAU * 1.5) * (1 - part(t, MISS[1], END - 80)), sx: mix(.012, 1, out(z, 2)) + .1 * hump(t, IN + 100, IN + 260), sy: 1.5 - .5 * out(z, 2) });
                }
                b.style.transform = tr;
                b.style.opacity = `${Math.max(0, op)}`;
            });
            if (o > 0 && t < OUT[1] + 160) {
                const z = o * (1 - part(t, OUT[1], OUT[1] + 160));
                line(g, [[x, y - p.h * .8 * (1 + z * .5)], [x, y + p.h * .8 * (1 + z * .5)]], [[11 * z * k, 'rgba(120, 170, 255, .3)'], [4 * z * k, '#9cc4ff'], [1.7 * z * k, '#ffffff']]);
            }
            gone(t >= OUT[1], () => { for (let i = 22; i--;) {
                const m = i % 2 ? 1 : -1;
                F.spark(x, y + rnd(-.7, .7) * p.h, m * rnd(30, 260), rnd(-30, 30), 'ice', { life: rnd(.2, .45), fall: 0 });
            } shove(S, { x, y }, { push: 7, far: 120, list: rest(w, p) }); });
            const c = both(part(t, OUT[1] - 160, OUT[1] + 40)) * (1 - part(t, IN - 40, IN + 80));
            if (c > 0 && p !== me) {
                g.save();
                g.globalAlpha = c;
                g.beginPath();
                g.roundRect(p.l, p.t, p.w, p.h, 10);
                g.setLineDash([7, 6]);
                g.lineDashOffset = -t / 24;
                g.lineWidth = 2;
                g.strokeStyle = '#b8d2ff';
                g.stroke();
                g.setLineDash([]);
                const r = Math.min(p.h * .44, 40 * k), z = both(span(t, TICK));
                g.translate(p.x, p.y);
                F.light(g, 0, 0, r * 1.7, .4, '120, 170, 255');
                clock(g, r, -Math.PI / 2 + z * TAU * 3, -Math.PI / 2 + z * TAU * .5 + .6, '#d6e5ff');
                g.restore();
                if (out1 && often(.4)) {
                    const b = rnd(0, TAU);
                    F.dot('s', p.x + Math.cos(b) * p.w * .5, p.y + Math.sin(b) * p.h * .5, -Math.sin(b) * 90, Math.cos(b) * 60, { ramp: [[.4, '#ffffff'], [1, '#7fa8f0']], r: 1.2, life: .45, fall: 0 });
                }
            }
            back(t >= IN, () => { shove(S, p, { push: 9, far: 140, list: rest(w, p) }); for (let i = 26; i--;) {
                const b = rnd(0, TAU);
                F.spark(p.x + Math.cos(b) * p.w * .3, p.y + Math.sin(b) * p.h * .3, Math.cos(b) * rnd(60, 260), Math.sin(b) * rnd(60, 260), 'ice', { life: rnd(.25, .5), fall: 0 });
            } });
            miss(t >= MISS[1] - 20, () => { const X = p.x + Math.cos(a) * (p.w * .5 + 34 * k), Y = p.y + Math.sin(a) * (p.h * .5 + 26 * k); for (let i = 9; i--;) {
                const b = a + rnd(-.6, .6);
                F.puff('dust', X, Y, Math.cos(b) * rnd(50, 190), Math.sin(b) * rnd(50, 190), 4 * k, rnd(10, 16) * k, .35, { a: .6 });
            } });
            if (t >= END - 85 && twins.length) {
                for (const b of twins)
                    b.remove();
                twins = [];
                show();
            }
        } };
});
