// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/gl/shape.js
import { TILT } from '../dice/draw.js';
import { TAU } from './kit.js';
export const insideR = (r, p) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
export const nearestR = (r, p) => ({ x: Math.min(r.x + r.w, Math.max(r.x, p.x)), y: Math.min(r.y + r.h, Math.max(r.y, p.y)) });
export const dieAt = (d) => ({ x: d.x + d.offX, y: d.y + d.offY - Math.max(0, d.z - d.zRest) * TILT });
export function rrPts(r, rad, inset, seg = 6) {
    const x = r.x + inset;
    const y = r.y + inset;
    const w = Math.max(1, r.w - 2 * inset);
    const h = Math.max(1, r.h - 2 * inset);
    const R = Math.max(0, Math.min(rad - inset, w / 2, h / 2));
    const pts = [];
    const corner = (cx, cy, a0) => {
        for (let i = 0; i <= seg; i++) {
            const a = a0 + (i / seg) * (Math.PI / 2);
            pts.push(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
        }
    };
    corner(x + w - R, y + R, -Math.PI / 2);
    corner(x + w - R, y + h - R, 0);
    corner(x + R, y + h - R, Math.PI / 2);
    corner(x + R, y + R, Math.PI);
    pts.push(pts[0], pts[1]);
    const n = pts.length >> 1;
    const s = new Float32Array(n);
    for (let i = 1; i < n; i++)
        s[i] = s[i - 1] + Math.hypot(pts[i * 2] - pts[i * 2 - 2], pts[i * 2 + 1] - pts[i * 2 - 1]);
    return { pts, s, total: s[n - 1] };
}
export function perim(r, inset) {
    const x = r.x + inset;
    const y = r.y + inset;
    const w = Math.max(1, r.w - 2 * inset);
    const h = Math.max(1, r.h - 2 * inset);
    const total = 2 * (w + h);
    return {
        total,
        at(s) {
            s = ((s % total) + total) % total;
            if (s < w)
                return { x: x + s, y, nx: 0, ny: 1 };
            s -= w;
            if (s < h)
                return { x: x + w, y: y + s, nx: -1, ny: 0 };
            s -= h;
            if (s < w)
                return { x: x + w - s, y: y + h, nx: 0, ny: -1 };
            s -= w;
            return { x, y: y + h - s, nx: 1, ny: 0 };
        },
    };
}
export function circlePts(x, y, R, n, wob) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
        const a = (i / n) * TAU;
        const rr = R * (1 + (wob ? wob(a) : 0));
        pts.push(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    return pts;
}
export function bolt(a, b, rnd, amp, levels = 4) {
    let pts = [a.x, a.y, b.x, b.y];
    let A = amp;
    for (let lvl = 0; lvl < levels; lvl++) {
        const next = [pts[0], pts[1]];
        for (let i = 2; i < pts.length; i += 2) {
            const px = pts[i - 2];
            const py = pts[i - 1];
            const qx = pts[i];
            const qy = pts[i + 1];
            const dx = qx - px;
            const dy = qy - py;
            const l = Math.hypot(dx, dy) || 1;
            const o = (rnd() - 0.5) * 2 * A;
            next.push((px + qx) / 2 - (dy / l) * o, (py + qy) / 2 + (dx / l) * o, qx, qy);
        }
        pts = next;
        A *= 0.55;
    }
    return pts;
}
export function boltTree(a, b, rnd, amp, nb = 2) {
    const main = bolt(a, b, rnd, amp);
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const twigs = [];
    const n = main.length >> 1;
    for (let k = 0; k < nb; k++) {
        const i = 2 + Math.floor(rnd() * (n - 4));
        const px = main[i * 2];
        const py = main[i * 2 + 1];
        const dx = main[i * 2 + 2] - main[i * 2 - 2];
        const dy = main[i * 2 + 3] - main[i * 2 - 1];
        const ang = Math.atan2(dy, dx) + (rnd() < 0.5 ? -1 : 1) * (0.5 + 0.6 * rnd());
        const l = len * (0.15 + 0.2 * rnd()) + 4;
        twigs.push(bolt({ x: px, y: py }, { x: px + Math.cos(ang) * l, y: py + Math.sin(ang) * l }, rnd, l * 0.25, 3));
    }
    return { main, twigs };
}
export function curveAt(line, ctrl, s) {
    const u = 1 - s;
    return {
        x: u * u * line.a.x + 2 * u * s * ctrl.x + s * s * line.b.x,
        y: u * u * line.a.y + 2 * u * s * ctrl.y + s * s * line.b.y,
    };
}
export function offsetPts(pts, off) {
    const n = pts.length >> 1;
    const out = [];
    for (let i = 0; i < n; i++) {
        const i0 = Math.max(0, i - 1);
        const i1 = Math.min(n - 1, i + 1);
        const dx = pts[i1 * 2] - pts[i0 * 2];
        const dy = pts[i1 * 2 + 1] - pts[i0 * 2 + 1];
        const l = Math.hypot(dx, dy) || 1;
        const o = off(i);
        out.push(pts[i * 2] - (dy / l) * o, pts[i * 2 + 1] + (dx / l) * o);
    }
    return out;
}
export function zap(g, pts, w, glow, core, a, low = false) {
    if (a <= 0.003)
        return;
    if (!low)
        g.line(pts, 7 * w, glow, 0.2 * a, 1);
    g.line(pts, 2.4 * w, glow, 0.55 * a, 0.6);
    g.line(pts, 0.95 * w, core, 0.95 * a, 0.15);
}
export function ringLine(g, x, y, R, w, c, a, soft = 0) {
    if (R <= 0 || a <= 0.001)
        return;
    if (R < 24) {
        g.ring(x, y, R, w, c, a, soft);
        return;
    }
    const n = Math.min(160, Math.max(40, Math.round(R * 0.6)));
    g.line(circlePts(x, y, R, n), w, c, a, soft, false);
}
