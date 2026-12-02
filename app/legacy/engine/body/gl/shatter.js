// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/gl/shatter.js
export function cells(seeds, fence = [], R = 9) {
    const n = seeds.length >> 1;
    const all = seeds.concat(fence);
    const m = all.length >> 1;
    const S = 3 * R;
    const grid = new Map();
    const key = (gx, gy) => (gx + 4096) * 8192 + (gy + 4096);
    for (let j = 0; j < m; j++) {
        const k = key(Math.floor(all[j * 2] / S), Math.floor(all[j * 2 + 1] / S));
        const got = grid.get(k);
        if (got)
            got.push(j);
        else
            grid.set(k, [j]);
    }
    const out = [];
    const near = [];
    for (let i = 0; i < n; i++) {
        const sx = all[i * 2];
        const sy = all[i * 2 + 1];
        let poly = [sx - R, sy - R, sx + R, sy - R, sx + R, sy + R, sx - R, sy + R];
        const gx = Math.floor(sx / S);
        const gy = Math.floor(sy / S);
        near.length = 0;
        let dup = false;
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                const got = grid.get(key(gx + dx, gy + dy));
                if (!got)
                    continue;
                for (const j of got) {
                    if (j === i)
                        continue;
                    const ox = all[j * 2] - sx;
                    const oy = all[j * 2 + 1] - sy;
                    const d2 = ox * ox + oy * oy;
                    if (d2 < 1e-6) {
                        if (j < i)
                            dup = true;
                        continue;
                    }
                    if (d2 <= 8 * R * R)
                        near.push(d2, j);
                }
            }
        }
        if (dup) {
            out.push(null);
            continue;
        }
        const order = [];
        for (let q = 0; q < near.length; q += 2)
            order.push(q);
        order.sort((a, b) => near[a] - near[b]);
        let far2 = 2 * R * R;
        for (const q of order) {
            if (near[q] > 4 * far2)
                break;
            const j = near[q + 1];
            const ox = all[j * 2] - sx;
            const oy = all[j * 2 + 1] - sy;
            poly = halfPlane(poly, sx + ox / 2, sy + oy / 2, ox, oy);
            if (!poly)
                break;
            far2 = 0;
            for (let k = 0; k < poly.length; k += 2)
                far2 = Math.max(far2, (poly[k] - sx) ** 2 + (poly[k + 1] - sy) ** 2);
        }
        out.push(poly);
    }
    return out;
}
export function halfPlane(poly, mx, my, nx, ny) {
    const n = poly.length >> 1;
    const out = [];
    for (let i = 0; i < n; i++) {
        const ax = poly[i * 2];
        const ay = poly[i * 2 + 1];
        const j = (i + 1) % n;
        const bx = poly[j * 2];
        const by = poly[j * 2 + 1];
        const fa = (ax - mx) * nx + (ay - my) * ny;
        const fb = (bx - mx) * nx + (by - my) * ny;
        if (fa <= 0)
            out.push(ax, ay);
        if (fa < 0 !== fb < 0) {
            const t = fa / (fa - fb);
            out.push(ax + (bx - ax) * t, ay + (by - ay) * t);
        }
    }
    return out.length >= 6 ? out : null;
}
export function clipRect(poly, r) {
    let p = poly;
    p = p && halfPlane(p, r.x, 0, -1, 0);
    p = p && halfPlane(p, r.x + r.w, 0, 1, 0);
    p = p && halfPlane(p, 0, r.y, 0, -1);
    p = p && halfPlane(p, 0, r.y + r.h, 0, 1);
    return p;
}
export function centroid(poly) {
    const n = poly.length >> 1;
    let A = 0;
    let cx = 0;
    let cy = 0;
    for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const x0 = poly[i * 2];
        const y0 = poly[i * 2 + 1];
        const x1 = poly[j * 2];
        const y1 = poly[j * 2 + 1];
        const c = x0 * y1 - x1 * y0;
        A += c;
        cx += (x0 + x1) * c;
        cy += (y0 + y1) * c;
    }
    if (Math.abs(A) < 1e-9) {
        let sx = 0;
        let sy = 0;
        for (let i = 0; i < n; i++) {
            sx += poly[i * 2];
            sy += poly[i * 2 + 1];
        }
        return { area: 0, cx: sx / n, cy: sy / n };
    }
    return { area: Math.abs(A) / 2, cx: cx / (3 * A), cy: cy / (3 * A) };
}
export function uvOf(xy, r) {
    const uv = [];
    for (let i = 0; i < xy.length; i += 2)
        uv.push((xy[i] - r.x) / r.w, (xy[i + 1] - r.y) / r.h);
    return uv;
}
export function cut(rect, seeds, fence = [], R = 9) {
    const polys = cells(seeds, fence, R);
    const out = [];
    for (let i = 0; i < polys.length; i++) {
        const p = polys[i];
        if (!p)
            continue;
        const xy = clipRect(p, rect);
        if (!xy)
            continue;
        const c = centroid(xy);
        if (c.area < 0.5)
            continue;
        out.push({ xy, uv: uvOf(xy, rect), cx: c.cx, cy: c.cy, area: c.area, i });
    }
    return out;
}
export function seedsAround(at, r, n, rnd, dense = 1) {
    const seeds = [];
    for (let i = 0; i < n; i++) {
        const d = r * Math.pow(rnd(), 0.5 * dense);
        const a = rnd() * Math.PI * 2;
        seeds.push(at.x + Math.cos(a) * d, at.y + Math.sin(a) * d);
    }
    const fence = [];
    const k = Math.max(8, Math.round((2 * Math.PI * r) / 6));
    for (let i = 0; i < k; i++) {
        const a = (i / k) * Math.PI * 2;
        fence.push(at.x + Math.cos(a) * (r + 5), at.y + Math.sin(a) * (r + 5));
    }
    return { seeds, fence };
}
export function seedsAlong(path, hw, step, rnd) {
    const seeds = [];
    const fence = [];
    const at = [];
    const n = path.length >> 1;
    if (n < 2)
        return { seeds, fence, at };
    const L = [0];
    for (let i = 1; i < n; i++)
        L.push(L[i - 1] + Math.hypot(path[i * 2] - path[i * 2 - 2], path[i * 2 + 1] - path[i * 2 - 1]));
    const len = L[n - 1] || 1;
    let k = 0;
    for (let s = 0; s <= len; s += step) {
        while (k < n - 2 && L[k + 1] < s)
            k++;
        const u = (s - L[k]) / Math.max(1e-6, L[k + 1] - L[k]);
        const x = path[k * 2] + (path[k * 2 + 2] - path[k * 2]) * u;
        const y = path[k * 2 + 1] + (path[k * 2 + 3] - path[k * 2 + 1]) * u;
        const dx = path[k * 2 + 2] - path[k * 2];
        const dy = path[k * 2 + 3] - path[k * 2 + 1];
        const dl = Math.hypot(dx, dy) || 1;
        const nx = -dy / dl;
        const ny = dx / dl;
        const w = (typeof hw === 'number' ? hw : hw(s / len)) * (0.8 + 0.4 * rnd());
        for (let o = -w; o <= w; o += 4.2 + rnd() * 1.6) {
            if (rnd() < 0.55) {
                seeds.push(x + nx * (o + (rnd() - 0.5) * 2) + (rnd() - 0.5) * 2, y + ny * (o + (rnd() - 0.5) * 2) + (rnd() - 0.5) * 2);
                at.push(s / len);
            }
        }
        for (const sd of [-1, 1])
            if (rnd() < 0.7)
                fence.push(x + nx * sd * (w + 2.5 + rnd() * 3), y + ny * sd * (w + 2.5 + rnd() * 3));
    }
    const tx = path[n * 2 - 2];
    const ty = path[n * 2 - 1];
    for (let q = 0; q < 10; q++) {
        const a = (q / 10) * Math.PI * 2;
        fence.push(tx + Math.cos(a) * 4.5, ty + Math.sin(a) * 4.5);
    }
    return { seeds, fence, at };
}
