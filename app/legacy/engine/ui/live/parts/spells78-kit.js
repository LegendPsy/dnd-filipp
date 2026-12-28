// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells78-kit.js
import { both, clamp, part, rnd } from '../kit.js';
import { put } from '../lens.js';
import { cards, on } from './spells3a-kit.js';
import { hash } from './spells6a-kit.js';
import { times } from './circle1-draw.js';
export function rects(w, skip = [], c = w.me) {
    const out = new Float32Array(40), v = w.view;
    [w.me, ...cards(w)].filter((p) => !skip.some((s) => s.el === p.el)).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y)).slice(0, 10).forEach((p, i) => out.set([p.l - v.l, p.t - v.t, p.w, p.h], i * 4));
    return out;
}
export const field = ({ view: v }, g, src, q, args) => put(g, src, v.l, v.t, v.w, v.h, q, args);
export const reach = ({ view: v }, c) => Math.max(...[[v.l, v.t], [v.l + v.w, v.t], [v.l, v.t + v.h], [v.l + v.w, v.t + v.h]].map(([x, y]) => Math.hypot(x - c.x, y - c.y)));
export const beyond = ({ view: v }, c, a, m = 40) => { const X = Math.cos(a), Y = Math.sin(a), d = Math.min(Math.abs(X) < .01 ? 1e4 : ((X > 0 ? v.l + v.w : v.l) - c.x) / X, Math.abs(Y) < .01 ? 1e4 : ((Y > 0 ? v.t + v.h : v.t) - c.y) / Y) + m; return [c.x + X * d, c.y + Y * d]; };
export const crowdAt = (w) => {
    const l = cards(w), v = w.view, { x, y } = w.me;
    if (!l.length)
        return [Math.atan2(v.y - y, v.x - x || .1), .7];
    const cx = l.reduce((s, p) => s + p.x, 0) / l.length, cy = l.reduce((s, p) => s + p.y, 0) / l.length, a = Math.atan2(cy - y, cx - x || .1);
    return [a, clamp(Math.max(...l.map((p) => Math.abs(turnTo(a, Math.atan2(p.y - y, p.x - x))))) * 1.02, .5, .92)];
};
export const turnTo = (a, b) => { const d = b - a; return Math.atan2(Math.sin(d), Math.cos(d)); };
export function crumbs(pic, p, cap = 230) {
    const s = Math.max(6, Math.sqrt(p.w * p.h / cap)), nx = Math.max(1, Math.round(p.w / s)), ny = Math.max(1, Math.round(p.h / s)), cw = p.w / nx, ch = p.h / ny;
    const all = [];
    for (let y = 0; y < ny; y++)
        for (let x = 0; x < nx; x++) {
            const i = y * nx + x;
            all.push({ i, x: (x + .5) * cw - p.w / 2, y: (y + .5) * ch - p.h / 2, a: hash(i + 1), b: hash(i + 211), c: hash(i + 503), sx: x, sy: y });
        }
    return {
        all,
        draw(g, c, f) {
            if (!pic)
                return;
            const kx = pic.width / nx, ky = pic.height / ny, was = g.globalAlpha;
            g.save();
            g.translate(c.x, c.y);
            const m = g.getTransform();
            for (const b of all) {
                const q = f(b);
                if (!q || q[3] <= .02 || q[4] <= .02)
                    continue;
                const C = Math.cos(q[2]) * q[3], S = Math.sin(q[2]) * q[3];
                g.setTransform(m);
                g.transform(C, S, -S, C, q[0], q[1]);
                g.globalAlpha = was * Math.min(1, q[4]);
                g.drawImage(pic, b.sx * kx, b.sy * ky, kx, ky, -cw / 2 - .3, -ch / 2 - .3, cw + .6, ch + .6);
            }
            g.restore();
        },
    };
}
export const halfOf = (g, pic, p, q, a, side) => { if (pic)
    on(g, p, q, () => { const L = p.w + p.h; g.beginPath(); g.save(); g.rotate(a); g.rect(-L, side > 0 ? 0 : -L, L * 2, L); g.restore(); g.clip(); g.drawImage(pic, -p.w / 2, -p.h / 2, p.w, p.h); }); };
export function doors(g, pic, x, y, W, H, a) {
    if (!pic)
        return;
    const N = 14, half = W / 2, cos = Math.cos(a), sin = Math.sin(a), at = (u) => { const z = 1 / (1 - u * sin * .42); return [u * half * cos * (1 + (z - 1) * .35), z]; };
    for (const s of [-1, 1])
        for (let i = 0; i < N; i++) {
            const u0 = i / N, [x0, z0] = at(u0), [x1] = at((i + 1) / N), sw = pic.width / 2 / N, src = s < 0 ? i * sw : pic.width - (i + 1) * sw, X = s < 0 ? x - half + x0 : x + half - x1, h = H * z0;
            if (x1 - x0 < .2)
                continue;
            g.drawImage(pic, src, 0, sw, pic.height, X, y - h / 2, x1 - x0 + .6, h);
            g.fillStyle = `rgba(16, 10, 30, ${(sin * (s < 0 ? .32 : .58)).toFixed(3)})`;
            g.fillRect(X, y - h / 2, x1 - x0 + .6, h);
        }
}
export const drain = (w, o, x, y, hw, hh, c, n = 2) => { if (o <= 0 || o > 280)
    return; for (let i = times(n); i--;) {
    const X = rnd(-1, 1) * hw, Y = rnd(-1, 1) * hh;
    w.F.dot('s', x + X, y + Y, X * rnd(.2, 1), Y * rnd(.6, 2), { ramp: [[.4, '#ffffff'], [1, c]], r: rnd(1, 2.2) * w.k, life: .5, fall: 0, drag: 4, to: { x: w.c.x, y: w.c.y, k: 70 } });
} };
export const shiver = (t, a, i = 0) => [Math.sin(t / 13 + i * 2.1) * a, Math.cos(t / 10.5 + i * 1.3) * a * .7];
export const arcTo = (A, B, q, up) => [A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q - Math.sin(q * Math.PI) * up];
export const stay = (t, a, b, c, d) => both(part(t, a, b)) * (1 - both(part(t, c, d)));
