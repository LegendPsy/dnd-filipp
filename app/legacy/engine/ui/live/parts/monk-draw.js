// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/monk-draw.js
import { clamp, inn, mix, out, part, rnd } from '../kit.js';
import { at, ink, poly, TAU } from './bard-draw.js';
export const DARK = '#17141f';
export const SKIN = ['#3b241c', '#d99f74', '#f6cda6', '#f1e6d0', '#b9a583', '#d8812f'];
export const BONE = ['#1f1a24', '#cfc7b2', '#f6f1e2', '#8d8571'];
export const SANDS = [[.5, '#fff1d2'], [1, '#c8a46a']];
export const RED = ['#d43a26', '#8c1a14', '#ff8a62'];
export const WINE = [[.4, '#fff0c0'], [.8, '#f0a63c'], [1, '#a85c18']];
export const wash = (g, x0, y0, x1, y1, c) => { const l = g.createLinearGradient(x0, y0, x1, y1); c.forEach((v, i) => l.addColorStop(i / (c.length - 1), v)); return l; };
export function outside(g, p, f, a) { g.save(); if (a !== undefined) {
    g.translate(p.x, p.y);
    g.rotate(a);
    g.beginPath();
    g.rect(0, -9999, 9999, 19998);
    g.clip();
    g.rotate(-a);
    g.translate(-p.x, -p.y);
} g.beginPath(); g.rect(-9999, -9999, 19998, 19998); g.roundRect(p.l, p.t, p.w, p.h, 9); g.clip('evenodd'); f(); g.restore(); }
export const rim = (p, a) => Math.min(p.w / 2 / Math.max(.001, Math.abs(Math.cos(a))), p.h / 2 / Math.max(.001, Math.abs(Math.sin(a))));
export const jab = (t, a, b, c, d) => (t < b ? inn(part(t, a, b), 1.8) : 1 - out(part(t, c, d), 1.7));
const REACH = [.95, 1.1, 1.05, .84];
export function hand(g, s, { ext = [0, 0, 0, 0], spread = 0, thumb = 0, arm = 2.4, al = 1, fade = false } = {}) {
    const [edge, skin, light, linen, shade, cuff] = SKIN, L = ext.map((e, i) => s * REACH[i] * mix(.46, 1, e)), top = Math.max(...L) + s * .19;
    g.save();
    g.globalAlpha *= al;
    g.translate(-top, 0);
    g.lineCap = g.lineJoin = 'round';
    if (arm > 0) {
        const E = -s * (1 + arm), e = fade ? Math.max(E, -s * 2.9) : E;
        g.beginPath();
        g.moveTo(-s * .9, -s * .5);
        g.lineTo(e, -s * .66);
        g.lineTo(e, s * .66);
        g.lineTo(-s * .9, s * .5);
        g.closePath();
        ink(g, wash(g, 0, -s * .6, 0, s * .6, [light, skin, '#a86f4c']), 1.7, edge);
        g.save();
        g.clip();
        for (let i = 0; i < 6; i++) {
            const x = -s * (1.02 + i * .36);
            if (x < E)
                break;
            g.beginPath();
            g.moveTo(x, -s * .8);
            g.lineTo(x - s * .24, s * .8);
            g.strokeStyle = shade;
            g.lineWidth = s * .34;
            g.stroke();
            g.strokeStyle = linen;
            g.lineWidth = s * .25;
            g.stroke();
        }
        g.restore();
        if (arm > 1.9) {
            g.beginPath();
            g.moveTo(-s * 2.75, -s * .82);
            g.quadraticCurveTo(-s * 2.56, 0, -s * 2.75, s * .82);
            g.lineTo(E, s * 1.02);
            g.lineTo(E, -s * 1.02);
            g.closePath();
            if (fade) {
                g.fillStyle = wash(g, -s * 2.7, 0, E, 0, ['#e08c36', 'rgba(224, 140, 54, .8)', 'rgba(142, 74, 22, 0)']);
                g.fill();
                g.strokeStyle = wash(g, -s * 2.7, 0, E, 0, ['#2b1a16', 'rgba(43, 26, 22, .6)', 'rgba(43, 26, 22, 0)']);
                g.lineWidth = 1.7;
                g.stroke();
            }
            else
                ink(g, wash(g, 0, -s, 0, s, ['#f2a552', cuff, '#8e4a16']), 1.7, edge);
        }
    }
    const ta = mix(.42, -.75, thumb), tx = -s * .72, ty = -s * .5;
    for (const [w, c] of ([[s * .37 + 2.6, edge], [s * .37, skin], [s * .1, light]])) {
        g.beginPath();
        g.moveTo(tx, ty);
        g.lineTo(tx + Math.cos(ta - .5) * s * .4, ty + Math.sin(ta - .5) * s * .4);
        g.lineTo(tx + Math.cos(ta - .5) * s * .4 + Math.cos(ta) * s * .42, ty + Math.sin(ta - .5) * s * .4 + Math.sin(ta) * s * .42);
        g.strokeStyle = c;
        g.lineWidth = w;
        g.stroke();
    }
    for (let i = 3; i >= 0; i--) {
        const u = i - 1.5, a = u * .2 * spread, y = u * s * .35, x1 = Math.cos(a) * L[i], y1 = y + Math.sin(a) * L[i], w = s * .36;
        for (const [lw, c] of ([[w + 2.8, edge], [w, skin]])) {
            g.beginPath();
            g.moveTo(-s * .12, y);
            g.lineTo(x1, y1);
            g.strokeStyle = c;
            g.lineWidth = lw;
            g.stroke();
        }
        g.beginPath();
        g.moveTo(mix(0, x1, .35), mix(y, y1, .35) - w * .2);
        g.lineTo(x1, y1 - w * .2);
        g.strokeStyle = light;
        g.lineWidth = w * .24;
        g.stroke();
    }
    g.beginPath();
    g.roundRect(-s * 1.1, -s * .72, s * 1.18, s * 1.42, s * .4);
    ink(g, wash(g, 0, -s * .7, 0, s * .7, [light, skin, '#b57a55']), 1.7, edge);
    g.save();
    g.clip();
    for (const x of [-.86, -.5]) {
        g.beginPath();
        g.moveTo(s * x, -s);
        g.lineTo(s * (x + .14), s);
        g.strokeStyle = shade;
        g.lineWidth = s * .33;
        g.stroke();
        g.strokeStyle = linen;
        g.lineWidth = s * .24;
        g.stroke();
    }
    g.restore();
    for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.arc(-s * .04, (i - 1.5) * s * .35, s * .12, -1.9, 1.2);
        g.strokeStyle = light;
        g.lineWidth = s * .08;
        g.stroke();
    }
    g.restore();
}
export const FIST = [0, 0, 0, 0], PALM = [1, 1, 1, 1], TWO = [1, 1, 0, 0];
export function bony(g, s, grip, twist = 0, arm = 5) {
    const [edge, body, light, low] = BONE;
    g.save();
    g.lineCap = g.lineJoin = 'round';
    const bar = (x0, y0, x1, y1, w) => { for (const [k, c] of ([[w + 3, edge], [w, body], [w * .3, light]])) {
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
        g.strokeStyle = c;
        g.lineWidth = k;
        g.stroke();
    } for (const [x, y] of [[x0, y0], [x1, y1]]) {
        g.beginPath();
        g.arc(x, y, w * .72, 0, TAU);
        ink(g, body, 1.4, edge);
    } };
    bar(-s * arm, -s * .2, -s * .1, -s * .2, s * .24);
    bar(-s * arm, s * .24, -s * .1, s * .22, s * .2);
    g.rotate(-twist);
    for (let i = 0; i < 4; i++) {
        const u = i - 1.5, y0 = u * s * .2, a = u * .2 * (1 - grip * .6), x1 = s * .92, y1 = u * s * .36, b = a + grip * 1.15, c = b + grip * 1.25, L = s * [.6, .7, .66, .52][i];
        bar(s * .16, y0, x1, y1, s * .13);
        const x2 = x1 + Math.cos(b) * L, y2 = y1 + Math.sin(b) * L;
        bar(x1, y1, x2, y2, s * .15);
        bar(x2, y2, x2 + Math.cos(c) * L * .7, y2 + Math.sin(c) * L * .7, s * .12);
    }
    const t = mix(-1.1, .1, grip);
    bar(s * .1, -s * .3, s * .5, -s * .78, s * .15);
    bar(s * .5, -s * .78, s * .5 + Math.cos(t) * s * .62, -s * .78 + Math.sin(t) * s * .62, s * .14);
    g.beginPath();
    g.ellipse(s * .04, 0, s * .28, s * .42, 0, 0, TAU);
    ink(g, low, 1.6, edge);
    for (const y of [-.2, .06, .26]) {
        g.beginPath();
        g.arc(s * .06, y * s, s * .12, 0, TAU);
        ink(g, body, 1.1, edge);
    }
    g.restore();
}
export function skew(g, img, p, d) {
    const N = 6, M = 2, q = (u, v) => ([0, 1].map((k) => (k ? p.t + v * p.h : p.l + u * p.w) + (d[0][k] * (1 - u) + d[1][k] * u) * (1 - v) + (d[3][k] * (1 - u) + d[2][k] * u) * v));
    const tri = (s, t) => {
        const [a, b, c] = s, [A, B, C] = t, D = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]), f = (k) => { const x = ((B[k] - A[k]) * (c[1] - a[1]) - (C[k] - A[k]) * (b[1] - a[1])) / D, y = ((C[k] - A[k]) * (b[0] - a[0]) - (B[k] - A[k]) * (c[0] - a[0])) / D; return [x, y, A[k] - x * a[0] - y * a[1]]; }, X = f(0), Y = f(1), mx = (A[0] + B[0] + C[0]) / 3, my = (A[1] + B[1] + C[1]) / 3;
        g.save();
        g.beginPath();
        for (const [x, y] of t) {
            const L = Math.hypot(x - mx, y - my) || 1;
            g.lineTo(x + (x - mx) / L * .7, y + (y - my) / L * .7);
        }
        g.closePath();
        g.clip();
        g.transform(X[0], Y[0], X[1], Y[1], X[2], Y[2]);
        g.drawImage(img, 0, 0);
        g.restore();
    };
    for (let j = 0; j < M; j++)
        for (let i = 0; i < N; i++) {
            const [u, v, U, V] = [i / N, j / M, (i + 1) / N, (j + 1) / M], s = (a, b) => ([a * img.width, b * img.height]);
            tri([s(u, v), s(U, v), s(U, V)], [q(u, v), q(U, v), q(U, V)]);
            tri([s(u, v), s(U, V), s(u, V)], [q(u, v), q(U, V), q(u, V)]);
        }
}
export function surf(g, img, p, f, n = Math.round(p.w / 3)) { const sw = img.width / n, W = p.w / n; for (let i = 0; i < n; i++)
    g.drawImage(img, i * sw, 0, sw, img.height, p.l + i * W, p.t + f((i + .5) / n), W + .5, p.h); }
export const chladni = (n, m, x, y) => Math.cos(n * Math.PI * x) * Math.cos(m * Math.PI * y) - Math.cos(m * Math.PI * x) * Math.cos(n * Math.PI * y);
export function calm(n, m) { let x = Math.random(), y = Math.random(); for (let i = 0; i < 40 && Math.abs(chladni(n, m, x, y)) > .1; i++) {
    x = Math.random();
    y = Math.random();
} return [x, y]; }
export function stroke(g, pts, w, c, al = 1) {
    if (pts.length < 2 || al <= 0)
        return;
    const n = pts.length - 1, side = (m, z = 1) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], r = Math.atan2(b[1] - a[1], b[0] - a[0]), k = w(i / n) * m * z * (1 + .12 * Math.sin(i * 2.3 + m)); return ([p[0] - Math.sin(r) * k, p[1] + Math.cos(r) * k]); });
    g.save();
    g.globalAlpha *= al;
    poly(g, [...side(1), ...side(-1).reverse()], true);
    g.fillStyle = c[0];
    g.fill();
    poly(g, [...side(.95), ...side(.35).reverse()], true);
    g.fillStyle = c[1];
    g.fill();
    g.lineCap = 'round';
    for (const m of [-.55, -.15, .15]) {
        const s = side(m).slice(Math.floor(n * .45));
        poly(g, s);
        g.setLineDash([3, 7, 9, 6]);
        g.strokeStyle = c[2];
        g.lineWidth = .9;
        g.stroke();
    }
    g.restore();
}
export function brush(g, s, c = RED[0]) {
    g.beginPath();
    g.roundRect(-s * 4.6, -s * .17, s * 3.4, s * .34, s * .15);
    ink(g, wash(g, 0, -s * .2, 0, s * .2, ['#c98a4a', '#6d3f1c']), 1.5, DARK);
    g.beginPath();
    g.roundRect(-s * 1.55, -s * .26, s * .5, s * .52, s * .1);
    ink(g, '#e6c069', 1.4, DARK);
    g.beginPath();
    g.moveTo(-s * 1.08, -s * .25);
    g.quadraticCurveTo(-s * .4, -s * .52, 0, 0);
    g.quadraticCurveTo(-s * .4, s * .52, -s * 1.08, s * .25);
    g.closePath();
    ink(g, wash(g, -s, 0, 0, 0, ['#fff3dc', c, RED[1]]), 1.5, DARK);
}
export function gourd(g, s) {
    g.beginPath();
    g.moveTo(-s * .13, 0);
    g.bezierCurveTo(-s * .2, s * .2, -s * .5, s * .3, -s * .42, s * .62);
    g.bezierCurveTo(-s * .38, s * .8, -s * .22, s * .82, -s * .24, s * .92);
    g.bezierCurveTo(-s * .92, s * 1.12, -s * .84, s * 2.1, 0, s * 2.1);
    g.bezierCurveTo(s * .84, s * 2.1, s * .92, s * 1.12, s * .24, s * .92);
    g.bezierCurveTo(s * .22, s * .82, s * .38, s * .8, s * .42, s * .62);
    g.bezierCurveTo(s * .5, s * .3, s * .2, s * .2, s * .13, 0);
    g.closePath();
    ink(g, wash(g, -s * .7, 0, s * .8, 0, ['#ffd98c', '#dd8f35', '#8a4b16']), 1.7, DARK);
    g.beginPath();
    g.moveTo(-s * .3, s * .9);
    g.quadraticCurveTo(0, s * 1.02, s * .3, s * .9);
    g.strokeStyle = '#b3303f';
    g.lineWidth = s * .16;
    g.lineCap = 'round';
    g.stroke();
    g.beginPath();
    g.ellipse(-s * .34, s * 1.42, s * .11, s * .26, .3, 0, TAU);
    g.fillStyle = 'rgba(255, 250, 225, .75)';
    g.fill();
    g.beginPath();
    g.roundRect(-s * .15, -s * .2, s * .3, s * .24, s * .06);
    ink(g, '#7a4a24', 1.4, DARK);
}
export function sickle(g, H, m, al = 1) {
    g.save();
    g.globalAlpha *= al;
    g.scale(m, 1);
    const W = H * .3;
    if (al === 1) {
        g.lineCap = 'round';
        for (const [w, c] of ([[.05, DARK], [.036, '#6d4a2c'], [.012, '#b98a55']])) {
            g.beginPath();
            g.moveTo(-W * .7, -H * .44);
            g.quadraticCurveTo(-H * .75, -H * .62, -H * 1.7, -H * 1.25);
            g.strokeStyle = c;
            g.lineWidth = H * w;
            g.stroke();
        }
    }
    g.beginPath();
    g.moveTo(-W * .6, -H * .5);
    g.quadraticCurveTo(W * 1.25, -H * .2, -W * .9, H * .5);
    g.quadraticCurveTo(W * .5, -H * .14, -W * .95, -H * .42);
    g.closePath();
    ink(g, wash(g, -W * .4, 0, W * .5, 0, ['#4d566a', '#9fabc0', '#f4f8ff']), 2.2, DARK);
    g.beginPath();
    g.moveTo(-W * .5, -H * .49);
    g.quadraticCurveTo(W * 1.17, -H * .2, -W * .86, H * .47);
    g.strokeStyle = '#ffffff';
    g.lineWidth = Math.max(1.4, H * .008);
    g.stroke();
    g.restore();
}
export function knife(g, L) { poly(g, [[0, 0], [-L * .5, -L * .11], [-L * .56, 0], [-L * .5, L * .11]], true); ink(g, wash(g, 0, -L * .1, 0, L * .1, ['#f7faff', '#8a96ac']), 1.5, DARK); g.beginPath(); g.roundRect(-L * .92, -L * .05, L * .4, L * .1, L * .03); ink(g, '#4a3340', 1.4, DARK); g.beginPath(); g.arc(-L * .97, 0, L * .09, 0, TAU); g.strokeStyle = DARK; g.lineWidth = L * .085; g.stroke(); g.strokeStyle = '#a9b4c8'; g.lineWidth = L * .04; g.stroke(); }
export const over = (t, r) => part(t, r[0], r[1]);
export { at, clamp, ink, inn, mix, out, part, poly, rnd, TAU };
