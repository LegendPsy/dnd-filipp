// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells89-kit.js
import { both, clamp, mix, part, rnd } from '../kit.js';
import { foe } from '../holds/first.js';
import { cards, on } from './spells3a-kit.js';
import { hash } from './spells6a-kit.js';
const cutBy = (z, a, b, j) => {
    const X = (a[0] + b[0]) / 2, Y = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], side = (q) => (q[0] - X) * dx + (q[1] - Y) * dy;
    const r = [];
    z.forEach((A, i) => { const B = z[(i + 1) % z.length], u = side(A), v = side(B), at = () => ([A[0] + (B[0] - A[0]) * u / (u - v), A[1] + (B[1] - A[1]) * u / (u - v)]); if (u <= 0) {
        r.push(A);
        if (v > 0) {
            const q = at();
            q.j = j;
            r.push(q);
        }
    }
    else if (v <= 0) {
        const q = at();
        q.j = A.j;
        r.push(q);
    } });
    return r;
};
export function split(p, nx, ny, seed = 1) {
    const C = [];
    for (let y = 0; y < ny; y++)
        for (let x = 0; x < nx; x++) {
            const i = y * nx + x + seed * 31;
            C.push([((x + .5 + (y % 2 ? .22 : -.22) + (hash(i) - .5) * .7) / nx - .5) * p.w, ((y + .5 + (hash(i + 77) - .5) * .66) / ny - .5) * p.h]);
        }
    const all = [];
    const edges = [];
    C.forEach((c, i) => {
        let z = [[-p.w / 2, -p.h / 2], [p.w / 2, -p.h / 2], [p.w / 2, p.h / 2], [-p.w / 2, p.h / 2]];
        C.forEach((q, j) => { if (j !== i)
            z = cutBy(z, c, q, j); });
        if (z.length < 3)
            return;
        z.forEach((A, n) => { if (A.j !== undefined && A.j > i) {
            const B = z[(n + 1) % z.length];
            edges.push(A[0] < B[0] ? [A, B] : [B, A]);
        } });
        all.push({ i, z, x: z.reduce((s, q) => s + q[0], 0) / z.length, y: z.reduce((s, q) => s + q[1], 0) / z.length, a: hash(i + 3 + seed), b: hash(i + 41 + seed), c: hash(i + 97 + seed) });
    });
    const way = (g, s) => { g.beginPath(); s.z.forEach(([x, y], i) => (i ? g.lineTo(x - s.x, y - s.y) : g.moveTo(x - s.x, y - s.y))); g.closePath(); };
    return {
        all, edges, way,
        draw(g, c, pic, f, tint, lit = 0) {
            if (!pic)
                return;
            for (const s of all) {
                const q = f(s);
                if (!q || q[4] <= .01 || q[3] <= .01)
                    continue;
                const [x, y, r, k, a, ox = 0, oy = 0] = q;
                g.save();
                g.translate(c.x + s.x + x, c.y + s.y + y);
                g.rotate(r);
                g.scale(k, k);
                g.globalAlpha *= Math.min(1, a);
                way(g, s);
                g.save();
                g.clip();
                g.drawImage(pic, -p.w / 2 - s.x + ox, -p.h / 2 - s.y + oy, p.w, p.h);
                if (tint) {
                    g.fillStyle = tint(s);
                    g.fillRect(-p.w, -p.h, p.w * 2, p.h * 2);
                }
                g.restore();
                if (lit > .01) {
                    way(g, s);
                    g.strokeStyle = `rgba(236, 240, 255, ${lit.toFixed(2)})`;
                    g.lineWidth = 1;
                    g.stroke();
                }
                g.restore();
            }
        },
        lines(g, c, q, col, W, o = {}) { if (q <= 0)
            return; on(g, { x: c.x, y: c.y }, o, () => { g.strokeStyle = col; g.lineWidth = W; g.lineCap = 'round'; g.beginPath(); for (const [A, B] of edges) {
            const s = clamp((q * 1.5 - (A[0] / p.w + .5) * .7 - (A[1] / p.h + .5) * .3) * 2.4);
            if (s <= 0)
                continue;
            g.moveTo(A[0], A[1]);
            g.lineTo(mix(A[0], B[0], s), mix(A[1], B[1], s));
        } g.stroke(); }); },
    };
}
export const solid = (w, far) => { const { me, view: v } = w, z = (p) => Math.abs(Math.hypot(p.x - me.x, p.y - me.y) - far) + Math.hypot(p.x - v.x, p.y - v.y) * .25, all = cards(w).filter((p) => p.el !== me.el && !p.el.matches('.is-auto')); return all.sort((a, b) => z(a) - z(b))[0] || foe(w, far); };
export const lying = (p, q, r = 0) => ({ y: p.h * .3 * q, sy: 1 - .62 * q, sx: 1 + .03 * q, r: r * q });
export const gather = ({ F, k }, x, y, n, R, c, o) => { for (let i = n; i--;) {
    const a = rnd(0, 6.283), r = rnd(.5, 1) * R, l = rnd(.35, .6);
    F.spark(x + Math.cos(a) * r, y + Math.sin(a) * r, -Math.cos(a) * r / l, -Math.sin(a) * r / l, c, { life: l, fall: 0, drag: 0, r: rnd(.6, 1.4), len: .01, ...o });
} };
export const ease = (t, a, b) => both(part(t, a, b));
export function cord(n) {
    const z = Array.from({ length: n }, () => ({ x: 0, y: 0, px: 0, py: 0 }));
    let on_ = false, last = 0;
    return {
        step(t, A, B, slack, g = .06) {
            if (!on_) {
                on_ = true;
                z.forEach((q, i) => { q.x = q.px = mix(A[0], B[0], i / (n - 1)); q.y = q.py = mix(A[1], B[1], i / (n - 1)); });
                last = t;
            }
            const s = Math.max(1, Math.min(4, Math.round((t - last) / 8))), L = Math.hypot(B[0] - A[0], B[1] - A[1]) * slack / (n - 1);
            last = t;
            for (let i = s; i--;) {
                for (const q of z) {
                    const vx = (q.x - q.px) * .975, vy = (q.y - q.py) * .975;
                    q.px = q.x;
                    q.py = q.y;
                    q.x += vx;
                    q.y += vy + g;
                }
                for (let r = 7; r--;) {
                    [z[0].x, z[0].y] = A;
                    [z[n - 1].x, z[n - 1].y] = B;
                    for (let j = 0; j < n - 1; j++) {
                        const p = z[j], q = z[j + 1], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, f = (d - L) / d * .5;
                        p.x += dx * f;
                        p.y += dy * f;
                        q.x -= dx * f;
                        q.y -= dy * f;
                    }
                }
            }
            return z;
        },
    };
}
export const strand = (g, z, l) => { g.save(); g.lineCap = g.lineJoin = 'round'; for (const [W, c] of l) {
    g.beginPath();
    g.moveTo(z[0].x, z[0].y);
    for (let i = 1; i < z.length - 1; i++)
        g.quadraticCurveTo(z[i].x, z[i].y, (z[i].x + z[i + 1].x) / 2, (z[i].y + z[i + 1].y) / 2);
    g.lineTo(z[z.length - 1].x, z[z.length - 1].y);
    g.strokeStyle = c;
    g.lineWidth = W;
    g.stroke();
} g.restore(); };
