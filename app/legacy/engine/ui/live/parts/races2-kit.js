// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/races2-kit.js
import { clamp } from '../kit.js';
import { put } from '../lens.js';
import { GEL } from './races-lens.js';
import { CAST, HORN, SCAR } from './races2-lens.js';
import { fine } from './feats-kit.js';
export { CHROMA, ELEM, GEMS } from './races2-hues.js';
const KIND = { cut: 0, hoof: 1, dent: 2, hole: 3, foot: 4 };
export function scar(g, all, al = 1, q = 1) {
    const l = all.filter((m) => m.d > .3 && m.r > 1).slice(0, 14);
    if (!l.length || al <= .01)
        return;
    const far = (m) => m.r * (m.k === 'cut' ? 2.6 : 1.7) + 6;
    let box = [];
    for (const m of l) {
        const P = m.k === 'cut' ? [m.a, m.b || m.a] : [m.a], f = far(m), b = { x0: Math.min(...P.map((p) => p[0])) - f, y0: Math.min(...P.map((p) => p[1])) - f, x1: Math.max(...P.map((p) => p[0])) + f, y1: Math.max(...P.map((p) => p[1])) + f, l: [m] };
        box = box.filter((o) => { if (o.x0 > b.x1 || o.x1 < b.x0 || o.y0 > b.y1 || o.y1 < b.y0)
            return true; b.x0 = Math.min(b.x0, o.x0); b.y0 = Math.min(b.y0, o.y0); b.x1 = Math.max(b.x1, o.x1); b.y1 = Math.max(b.y1, o.y1); b.l.push(...o.l); return false; });
        box.push(b);
    }
    for (const { x0, y0, x1, y1, l: some } of box) {
        const A = new Float32Array(56), B = new Float32Array(56);
        some.forEach((m, i) => { const b = m.b || [m.a[0], m.a[1] - 10]; A.set([m.a[0] - x0, m.a[1] - y0, b[0] - x0, b[1] - y0], i * 4); B.set([m.r, m.d, KIND[m.k], 0], i * 4); });
        put(g, SCAR, x0, y0, x1 - x0, y1 - y0, q, { A, B, AL: al });
    }
}
export function horn(g, a, b, c, W, K = 0, al = 1, FD = 0) {
    const x0 = Math.min(a[0], b[0], c[0]) - W - 3, y0 = Math.min(a[1], b[1], c[1]) - W - 3, x1 = Math.max(a[0], b[0], c[0]) + W + 3, y1 = Math.max(a[1], b[1], c[1]) + W + 3, at = (p) => [p[0] - x0, p[1] - y0];
    put(g, HORN, x0, y0, x1 - x0, y1 - y0, fine(), { P0: at(a), P1: at(b), P2: at(c), W, K, AL: al, FD });
}
export const rigid = (l, a, x, y) => l.map(([X, Y]) => [x + X * Math.cos(a) - Y * Math.sin(a), y + X * Math.sin(a) + Y * Math.cos(a)]);
export const RED = { DK: [.2, 0, .03], MD: [.72, .05, .07], LT: [1, .62, .52] }, BLOOD = ['#ff8a78', '#8f1420'];
export function gel(g, pts, t, c = RED, a = 1) {
    const l = pts.filter((p) => p[2] > .5).slice(0, 18), P = new Float32Array(72);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    if (!l.length || a <= .01)
        return;
    for (const [x, y, r] of l) {
        x0 = Math.min(x0, x - r);
        y0 = Math.min(y0, y - r);
        x1 = Math.max(x1, x + r);
        y1 = Math.max(y1, y + r);
    }
    x0 -= 12;
    y0 -= 12;
    x1 += 12;
    y1 += 12;
    l.forEach(([x, y, r], i) => P.set([x - x0, y - y0, r], i * 4));
    put(g, GEL, x0, y0, x1 - x0, y1 - y0, 1, { t: t / 1000, P, CNT: l.length, SM: 1, ...c, AL: a });
}
export const cast = (g, x, y, r, { HOT = 0, CK = 0, OFF = 0, CM, AL = 1, S = 3, SQ = 1.25 }, t) => { const w = r * 1.55, h = w / SQ; if (r > 3 && AL > .01 && OFF < 1)
    put(g, CAST, x - w, y - h, w * 2, h * 2, 1, { C: [w, h], FR: r, HOT, CK, OFF, S, CM, AL, t: t / 1000, SQ }); };
export const FUR = {
    beasthide: { LEN: 34, CA: [.12, .07, .045], CB: [.5, .32, .19], SPOT: 0 }, longtooth: { LEN: 27, CA: [.12, .12, .15], CB: [.68, .69, .75], SPOT: .2 },
    swiftstride: { LEN: 15, CA: [.34, .19, .07], CB: [.93, .7, .36], SPOT: 1 }, wildhunt: { LEN: 21, CA: [.17, .05, .02], CB: [.84, .4, .16], SPOT: .3 },
};
export const beyond = ({ view: v }, x, y, a) => { const c = Math.cos(a), s = Math.sin(a), d = Math.min(c ? (c > 0 ? v.l + v.w - x : x - v.l) / Math.abs(c) : 1e9, s ? (s > 0 ? v.t + v.h - y : y - v.t) / Math.abs(s) : 1e9) + 40; return [x + c * d, y + s * d]; };
export const within = (dx, dy, A, half) => Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - A), Math.cos(Math.atan2(dy, dx) - A))) < half;
export const line = (me, p) => { const dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, ux = dx / D, uy = dy / D, half = (q) => Math.min(q.w / 2 / Math.max(.02, Math.abs(ux)), q.h / 2 / Math.max(.02, Math.abs(uy))); return { dx, dy, D, ux, uy, A: Math.atan2(dy, dx), e: half(me), gap: Math.max(0, D - half(me) - half(p)) }; };
export const shade = ({ lo, me }, x, y, h, s = 1) => { if (h < 1)
    return; lo.save(); lo.shadowColor = `rgba(4, 3, 9, ${clamp(.6 - h / 260, .16, .6)})`; lo.shadowBlur = 8 + h * .3; lo.fillStyle = 'rgba(6, 4, 12, .3)'; lo.beginPath(); lo.roundRect(x - me.w * s * .47, y - me.h * s * .4, me.w * s * .94, me.h * s * .88, 10); lo.fill(); lo.restore(); };
