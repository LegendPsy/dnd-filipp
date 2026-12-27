// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/meta-rage.js
import { both, clamp, inn, mix, out, press, rnd, shove } from '../kit.js';
import { crack } from '../../roll-fx/draw.js';
import { often, timed } from './circle1-draw.js';
import { burst, dust, near, once, over, rest, rival, swell } from './sorcerer-craft.js';
import { at, face, hash, ink, lay, poly, shade, stand, TAU } from './meta-draw.js';
export const WILD = [['#fff3c4', '#ffb03a', '255, 176, 58'], ['#ffe0f2', '#ff62ad', '255, 98, 173'], ['#e3dcff', '#8a6bff', '138, 107, 255'], ['#d9fbff', '#3fc3e8', '63, 195, 232'], ['#e6ffd9', '#6cd04e', '108, 208, 78'], ['#ffe2d6', '#ff5d36', '255, 93, 54']];
export function ribbon(g, way, q, len, c, W) {
    const a = Math.max(0, q - len);
    if (q <= 0 || a >= 1)
        return;
    const n = 18, pts = Array.from({ length: n + 1 }, (_, i) => way(mix(a, Math.min(1, q), i / n)));
    const L = ([]), R = ([]);
    pts.forEach(([x, y], i) => { const [x1, y1] = pts[Math.min(n, i + 1)], [x0, y0] = pts[Math.max(0, i - 1)], d = Math.hypot(x1 - x0, y1 - y0) || 1, w = W * Math.sin(Math.min(1, i / n * 1.25) * Math.PI * .8) ** .8; L.push([x - (y1 - y0) / d * w, y + (x1 - x0) / d * w]); R.push([x + (y1 - y0) / d * w, y - (x1 - x0) / d * w]); });
    g.save();
    poly(g, [...L, ...R.reverse()], true);
    g.fillStyle = `rgba(${c[2]}, .92)`;
    g.fill();
    g.strokeStyle = `rgba(${c[2]}, .3)`;
    g.lineWidth = 5;
    g.lineJoin = 'round';
    g.stroke();
    lay(g, () => poly(g, pts), [[W * .42, c[0]]]);
    g.restore();
}
export const curlway = (x, y, a, L, curl) => (u) => { const b = a + curl * u * u, r = L * u; return [x + Math.cos(b) * r + Math.cos(a + 1.6) * Math.sin(u * 9) * 10 * u, y + Math.sin(b) * r + Math.sin(a + 1.6) * Math.sin(u * 9) * 10 * u]; };
function gem(g, r, lit) {
    const pts = ([[0, -r], [r * .72, -r * .3], [r * .72, r * .4], [0, r], [-r * .72, r * .4], [-r * .72, -r * .3]]);
    poly(g, pts, true);
    const l = g.createLinearGradient(-r, -r, r, r);
    l.addColorStop(0, '#d8fbff');
    l.addColorStop(.5, '#46c2dd');
    l.addColorStop(1, '#16627e');
    ink(g, l, 1.6);
    for (const [i, j, c] of ([[0, 1, 'rgba(255, 255, 255, .5)'], [2, 3, 'rgba(8, 52, 74, .4)'], [5, 0, 'rgba(255, 255, 255, .25)']])) {
        poly(g, [pts[i], pts[j], [0, 0]], true);
        g.fillStyle = c;
        g.fill();
    }
    if (lit > 0) {
        poly(g, pts, true);
        g.fillStyle = `rgba(255, 214, 150, ${.7 * lit})`;
        g.fill();
    }
}
export const RAGE = {
    'magic-awareness': [timed((w) => {
            const { S, F, lo, hi: g, me, view: v, k } = w, it = stand(w), HIT = 230, SPEED = Math.max(.75, Math.hypot(v.w, v.h) / 900), did = once(), all = near(w, 3000), step = all.length > 12 ? 3 : 2;
            const lit = all.filter((_, i) => i % step === 1).slice(0, 9).map((x, i) => ({ ...x, c: WILD[i % 6], T: HIT + x.d / SPEED })), END = 1500;
            return { ms: END, begin: () => it.take(), step(t) {
                    if (!it.home) {
                        const up = out(over(t, [0, 130])) * (1 - inn(over(t, [130, HIT]), 2.4));
                        shade(lo, me, 0, 0, up * .9);
                        if (t < HIT)
                            face(g, it.img, me, { y: -20 * up, r: -2.4 * up, sx: 1 + .1 * up });
                        else
                            it.back(() => { press(S, me.el, 1.4); shove(S, me, { push: 5, far: 80, list: rest(w) }); dust(w, me.x, me.t + me.h, me.w, 18); crack(F, me.x, me.y, { n: 7, len: 46 * k, ms: 420, rgb: '255, 150, 90', w: 1.6 }); });
                    }
                    const R = (t - HIT) * SPEED;
                    if (R > 0 && R < Math.hypot(v.w, v.h) * 1.1)
                        w.gaps(lo, () => { for (const [d, a, W] of [[0, .8, 9], [26, .45, 6], [50, .22, 5]]) {
                            const r = R - d * k;
                            if (r < 4)
                                continue;
                            lay(lo, () => { lo.beginPath(); lo.arc(me.x, me.y, r, 0, TAU); }, [[W * k, `rgba(255, 122, 62, ${a * .5 * (1 - over(t, [900, END]))})`], [W * .34 * k, `rgba(255, 222, 172, ${a * (1 - over(t, [900, END]))})`]]);
                        } });
                    for (const [i, m] of lit.entries()) {
                        const { p } = m, s = t - m.T, q = out(over(s, [0, 160]), 2) * (1 - both(over(s, [330, 560])));
                        if (s < 0)
                            continue;
                        did('m' + i, () => { S.move(p.el, [{ transform: 'none', filter: 'none' }, { transform: 'translateY(-6px) scale(1.03)', filter: 'brightness(1.35)', offset: .3 }, { transform: 'none', filter: 'none' }], { duration: 330, easing: 'ease-out' }); for (let j = 8; j--;)
                            F.spark(p.x + rnd(-.5, .5) * p.w, p.t, rnd(-30, 30), rnd(-190, -60), ['gold', 'pink', 'arc', 'ice', 'heal', 'fire'][i % 6], { fall: 0 }); });
                        if (q <= .01)
                            continue;
                        g.save();
                        g.globalAlpha = q;
                        for (const [grow, col] of ([[1, `rgba(${m.c[2]}, .3)`], [.66, `rgba(${m.c[2]}, .5)`], [.34, m.c[0]]])) {
                            g.beginPath();
                            g.moveTo(p.l + 3, p.t + 1);
                            const n = 18;
                            for (let j = 0; j <= n; j++) {
                                const u = j / n, z = (.45 + .55 * Math.sin(j * 2.3 + t / 95 + i)) * Math.sin(u * Math.PI) ** .5;
                                g.lineTo(mix(p.l + 3, p.l + p.w - 3, u), p.t - 1 - (j % 2 ? 24 : 9) * z * grow * q * k ** .5);
                            }
                            g.lineTo(p.l + p.w - 3, p.t + 1);
                            g.closePath();
                            g.fillStyle = col;
                            g.fill();
                        }
                        lay(g, () => { g.beginPath(); g.roundRect(p.l, p.t, p.w, p.h, 9); }, [[5, `rgba(${m.c[2]}, .35)`], [1.8, m.c[0]]]);
                        g.restore();
                    }
                } };
        }), 1500],
    'bolstering-magic-slot': [timed((w) => {
            const { S, F, lo, hi: g, me, view: v, k } = w, p = rival(w, 140 * k), did = once(), JOIN = 430, WELD = 620, DROP = 780, r = clamp(17 * k ** .5, 15, 24), up = p.t - v.t > r * 3.4 ? -1 : 1, X = p.x, Y = p.y + up * (p.h / 2 + r * 1.35), cut = [[[0, -1], [.72, -.3], [0, 0], [-.2, -.5]], [[.72, -.3], [.72, .4], [.1, .3], [0, 0]], [[.72, .4], [0, 1], [-.2, .5], [.1, .3]], [[0, 1], [-.72, .4], [-.3, 0], [-.2, .5]], [[-.72, .4], [-.72, -.3], [-.3, 0]], [[-.72, -.3], [0, -1], [-.2, -.5], [0, 0], [-.3, 0]]];
            const bits = cut.map((c, i) => { const a = i / 6 * TAU + .4, R = Math.max(v.w, v.h) * .7; return { c, x: clamp(X + Math.cos(a) * R, v.l - 50, v.l + v.w + 50), y: clamp(Y + Math.sin(a) * R, v.t - 50, v.t + v.h + 50), r: (hash(i) - .5) * 14, at: i * 34 }; });
            return { ms: 1050, step(t) {
                    const heat = swell(t, 200, JOIN, WELD, DROP), blow = over(t, [JOIN - 140, WELD]);
                    F.light(lo, me.x, me.y, 110 * k, .55 * heat, '255, 88, 36');
                    if (blow > 0 && blow < 1)
                        for (let i = 0; i < 2; i++)
                            if (often(1.5)) {
                                const a = Math.atan2(Y - me.y, X - me.x) + rnd(-.25, .25);
                                F.spark(me.x + Math.cos(a) * me.w * .3, me.y + Math.sin(a) * me.h * .4, Math.cos(a) * 260, Math.sin(a) * 260, 'fire', { fall: -40, to: { x: X, y: Y, k: 60 }, life: .4, r: rnd(.8, 2.2) });
                            }
                    const drop = inn(over(t, [WELD + 60, DROP]), 2), y = mix(Y, p.y, drop) + up * 9 * Math.sin(over(t, [WELD, WELD + 80]) * Math.PI), melt = over(t, [DROP, DROP + 130]);
                    if (t < JOIN + 40)
                        for (const b of bits) {
                            const q = inn(over(t, [b.at, JOIN]), 1.5);
                            if (t < b.at)
                                continue;
                            at(g, mix(b.x, X, q) + Math.sin(q * Math.PI) * 40 * k * (b.r > 0 ? 1 : -1), mix(b.y, Y, q), b.r * (1 - q), 1, 1, () => { poly(g, b.c.map(([a, c]) => ([a * r, c * r])), true); ink(g, `rgb(${mix(74, 150, q) | 0}, ${mix(98, 220, q) | 0}, ${mix(116, 236, q) | 0})`, 1.4); });
                        }
                    else if (melt < 1) {
                        const glow = 1 - over(t, [WELD - 40, DROP]);
                        F.light(g, X, y, r * 3, .6 * glow, '255, 190, 110');
                        at(g, X, y, 0, 1 + melt * .5, (1 + .16 * drop) * (1 - melt * .8), () => { g.globalAlpha = 1 - melt; gem(g, r, glow); if (t < WELD)
                            for (const b of bits)
                                lay(g, () => poly(g, b.c.map(([a, c]) => ([a * r, c * r])), true), [[3 * (1 - over(t, [JOIN, WELD])) + .2, '#fff0c0']]); });
                    }
                    if (t >= 210)
                        did('puff', () => S.move(me.el, [{ transform: 'none' }, { transform: 'scale(1.06, 1.1)', offset: .3 }, { transform: 'scale(.97, .92)', offset: .7 }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' }));
                    if (t >= JOIN)
                        did('join', () => { burst(w, X, Y, 16, 'ice', 200); });
                    if (t >= WELD)
                        did('weld', () => burst(w, X, Y, 18, 'fire', 220));
                    if (t >= DROP)
                        did('drop', () => { if (p !== me) {
                            press(S, p.el, 1.1);
                            shove(S, p, { push: 7, far: 100, list: rest(w, p) });
                        } burst(w, p.x, p.y, 22, 'ice', 260); dust(w, p.x, p.t + p.h, p.w, 8); });
                } };
        }), 1050],
};
