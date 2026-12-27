// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/surge-draw.js
import { part, mix, both, inn, out, rnd, press, shove } from '../kit.js';
export const TAU = Math.PI * 2;
export const HUES = ['#ff8ad0', '#8fe0ff', '#ffe08a', '#b79bff', '#9cf0b4', '#ffab7a'];
export function sheet(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return [c, (c.getContext('2d'))]; }
export function copy(from, f) { const [c, g] = sheet(from.width, from.height); g.drawImage(from, 0, 0); f(g, c.width, c.height); return c; }
export function cardOf(pic, p) {
    const K = Math.min(5, 520 / p.w), [c, g] = sheet(p.w * K, p.h * K), img = (pic.querySelector('.ch-face')), mono = pic.querySelector('.ch-mono'), m = 1.6;
    g.scale(K, K);
    g.beginPath();
    g.roundRect(m, m, p.w - m * 2, p.h - m * 2, 11);
    g.save();
    g.clip();
    const l = g.createLinearGradient(0, 0, 0, p.h);
    l.addColorStop(0, '#423650');
    l.addColorStop(1, '#2a2233');
    g.fillStyle = l;
    g.fillRect(0, 0, p.w, p.h);
    if (img === null || img === void 0 ? void 0 : img.naturalWidth) {
        const z = Math.max(p.w / img.naturalWidth, p.h / img.naturalHeight), w = img.naturalWidth * z, h = img.naturalHeight * z;
        g.drawImage(img, (p.w - w) / 2, (p.h - h) / 2, w, h);
    }
    else if (mono) {
        const s = getComputedStyle(mono);
        g.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
        g.fillStyle = s.color;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(mono.textContent || '', p.w / 2, p.h / 2 + 2);
    }
    g.restore();
    g.strokeStyle = '#d9b675';
    g.lineWidth = 1.5;
    g.stroke();
    return c;
}
export function stagePoint({ v, p, k }, low = 0) {
    const w = Math.min(196 * k, v.w * .5), h = w * p.h / p.w, x = Math.abs(v.x - p.x) < 260 ? v.x : p.x + w * 1.05;
    return { x, y: Math.max(p.y + h * .5 + 46 * k, v.t + h * .5 + 60 * k) + low, w, h };
}
export const many = (n, dt) => Math.floor(n * dt + Math.random());
export function hero(b, o) {
    var _a, _b;
    const { hi, lo, p, card } = b, OUT = 170, UP = OUT + 330, HOME = o.back + 330, c = stagePoint(b, o.low), lift = (_a = o.up) !== null && _a !== void 0 ? _a : 26;
    let gone = false, home = false;
    return { ms: HOME + ((_b = o.tail) !== null && _b !== void 0 ? _b : 420), step(t, dt) {
            var _a, _b, _c, _d, _e;
            if (!gone && t >= OUT) {
                gone = true;
                b.face.hide();
            }
            const go = both(part(t, OUT, UP)), back = both(part(t, o.back, HOME)), q = go * (1 - back);
            const a = { x: mix(p.x, c.x, q), y: mix(p.y, c.y, q) - Math.sin(q * Math.PI) * lift, w: mix(p.w, c.w, q), r: 0, sx: 1, sy: 1, q };
            if (gone && t < HOME) {
                (_a = o.pose) === null || _a === void 0 ? void 0 : _a.call(o, t, a);
                const w = a.w, h = w * p.h / p.w, z = w / c.w;
                const dark = .085 * q * ((_c = (_b = o.shade) === null || _b === void 0 ? void 0 : _b.call(o, t)) !== null && _c !== void 0 ? _c : 1);
                for (let i = 0; i < 6 && dark > .001; i++) {
                    const d = (i - 3) * 3.4 * q;
                    lo.fillStyle = `rgba(6, 4, 10, ${dark.toFixed(3)})`;
                    lo.beginPath();
                    lo.roundRect(a.x - w * a.sx / 2 + 9 * q + d, a.y + h / 2 - h * a.sy + 16 * q + d, w * a.sx - d * 2, h * a.sy - d * 2, 18);
                    lo.fill();
                }
                for (const f of [o.under, () => { var _a; return hi.drawImage(((_a = o.src) === null || _a === void 0 ? void 0 : _a.call(o, t)) || card, -w / 2, -h / 2, w, h); }, o.over]) {
                    if (!f)
                        continue;
                    hi.save();
                    hi.translate(a.x, a.y + h / 2);
                    hi.rotate(a.r);
                    hi.scale(a.sx, a.sy);
                    hi.translate(0, -h / 2);
                    f(hi, w, h, t, z);
                    hi.restore();
                }
            }
            (_d = o.step) === null || _d === void 0 ? void 0 : _d.call(o, t, dt, a);
            if (!home && t >= HOME) {
                home = true;
                b.face.show();
                shove(b.S, p, { push: 6, far: 120, skip: (n) => n === b.pic });
                (_e = o.land) === null || _e === void 0 ? void 0 : _e.call(o);
            }
        } };
}
export function pour(b, from, colors, n = 34, r = 1) {
    const { F, S, row } = b;
    for (let i = 0; i < n; i++) {
        const f = rnd(0, TAU), v = rnd(30, 190);
        F.dot('s', from.x + Math.cos(f) * rnd(6, 46), from.y + Math.sin(f) * rnd(6, 38), Math.cos(f) * v, Math.sin(f) * v, { ramp: [[1, colors[i % colors.length]]], r: rnd(.8, 2.1) * r, life: .55, drag: 5, len: .012, to: { x: row.x + rnd(-.3, .3) * row.w, y: row.y, k: 80 } });
    }
    S.when(S.now + 360, () => b.turn());
}
export function line(g, l, q = 1) {
    const n = (l.length - 1) * q;
    g.beginPath();
    g.moveTo(l[0][0], l[0][1]);
    for (let i = 1; i <= n; i++)
        g.lineTo(l[i][0], l[i][1]);
    const i = Math.floor(n), f = n - i;
    if (f > 0 && i + 1 < l.length)
        g.lineTo(mix(l[i][0], l[i + 1][0], f), mix(l[i][1], l[i + 1][1], f));
}
export function plume(g, L, w, a, z, bend = 0) {
    const l = g.createLinearGradient(0, 0, L, 0);
    l.addColorStop(0, a);
    l.addColorStop(1, z);
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(L * .2, -w, L * .75, -w * .95 + bend * .7, L, bend);
    g.bezierCurveTo(L * .75, w * .95 + bend * .7, L * .2, w, 0, 0);
    g.closePath();
    g.fillStyle = l;
    g.fill();
    g.strokeStyle = 'rgba(24, 14, 30, .55)';
    g.lineWidth = .9;
    g.stroke();
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(L * .6, bend * .3, L * .94, bend * .9);
    g.strokeStyle = 'rgba(255, 250, 236, .8)';
    g.lineWidth = 1;
    g.stroke();
    g.strokeStyle = 'rgba(24, 14, 30, .3)';
    g.lineWidth = .8;
    for (const [q, s] of [[.38, 1], [.52, -1], [.68, 1], [.8, -1]]) {
        g.beginPath();
        g.moveTo(L * q, bend * q * q);
        g.lineTo(L * (q + .13), s * w * .62 + bend * q);
        g.stroke();
    }
}
export const shake = (q, n) => Math.sin(q * n * TAU) * (1 - q) ** 1.5;
export const frame = (g, w, h) => { g.beginPath(); g.roundRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4, 11 * w / 118); };
export const ball = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
export const put = (b, g, x, y, sx = 1, sy = sx, r = 0) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(sx, sy); g.drawImage(b.card, -b.p.w / 2, -b.p.h / 2, b.p.w, b.p.h); g.restore(); };
export function cube(g, x, y, s, r, f, hot) {
    const c = Math.cos(Math.PI / 6), u = .5;
    const faces = [[c, u, -c, u, '#fff8e6', '#ffd58a'], [c, u, 0, 1, '#d6c7ea', '#ff9b4e'], [c, -u, 0, 1, '#a394c0', '#e8642c']];
    const at = [[0, -1], [-c, -u], [0, 0]], DOT = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 1, 2, 6, 7, 8]];
    g.save();
    g.translate(x, y);
    g.rotate(r);
    g.scale(s, s);
    g.lineJoin = 'round';
    g.beginPath();
    for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU - Math.PI / 2;
        g.lineTo(Math.cos(a), Math.sin(a));
    }
    g.closePath();
    g.strokeStyle = '#1a1422';
    g.lineWidth = .16;
    g.stroke();
    faces.forEach(([ax, ay, bx, by, cold, warm], i) => {
        g.save();
        g.transform(ax, ay, bx, by, at[i][0], at[i][1]);
        g.beginPath();
        g.rect(0, 0, 1, 1);
        g.fillStyle = cold;
        g.fill();
        if (hot > 0) {
            g.globalAlpha = hot;
            g.fillStyle = warm;
            g.fill();
            g.globalAlpha = 1;
        }
        g.strokeStyle = 'rgba(26, 20, 34, .55)';
        g.lineWidth = .035;
        g.stroke();
        g.fillStyle = hot > .5 ? '#7a2408' : '#33264a';
        for (const n of DOT[f[i]]) {
            g.beginPath();
            g.arc(.24 + (n % 3) * .26, .24 + Math.floor(n / 3) * .26, .095, 0, TAU);
            g.fill();
        }
        g.restore();
    });
    g.restore();
}
export function d20(g, x, y, s, r, n, fill) {
    const P = Array.from({ length: 6 }, (_, i) => { const a = i / 6 * TAU - Math.PI / 2; return [Math.cos(a), Math.sin(a)]; }), T = [[0, -.58], [.52, .34], [-.52, .34]];
    const tri = [[P[5], P[0], T[0]], [P[0], P[1], T[0]], [P[1], T[0], T[1]], [P[1], P[2], T[1]], [P[2], P[3], T[1]], [P[3], T[1], T[2]], [P[3], P[4], T[2]], [P[4], P[5], T[2]], [P[5], T[0], T[2]], [T[0], T[1], T[2]]];
    const tone = ['#b8a4ec', '#8a74cc', '#9d88dc', '#6a57a8', '#54438c', '#6a57a8', '#7b68ba', '#9d88dc', '#c9b9f4', '#e2d8fb'], lead = ['#aab0ba', '#7c838e', '#8f96a2', '#636a75', '#4e545e', '#636a75', '#747b87', '#8f96a2', '#bcc2cb', '#d2d6dc'];
    const face = (c) => tri.forEach((q, i) => { g.beginPath(); q.forEach(([X, Y], j) => (j ? g.lineTo(X, Y) : g.moveTo(X, Y))); g.closePath(); g.fillStyle = c[i]; g.fill(); g.strokeStyle = 'rgba(30, 20, 50, .5)'; g.lineWidth = .03; g.stroke(); });
    g.save();
    g.translate(x, y);
    g.rotate(r);
    g.scale(s, s);
    g.lineJoin = 'round';
    g.beginPath();
    P.forEach(([X, Y]) => g.lineTo(X, Y));
    g.closePath();
    g.strokeStyle = '#1a1422';
    g.lineWidth = .13;
    g.stroke();
    face(tone);
    if (fill > 0) {
        g.save();
        g.beginPath();
        P.forEach(([X, Y]) => g.lineTo(X, Y));
        g.closePath();
        g.clip();
        g.rotate(-r);
        g.beginPath();
        g.rect(-1.2, 1.05 - 2.1 * fill, 2.4, 2.4);
        g.clip();
        g.rotate(r);
        face(lead);
        g.restore();
    }
    g.fillStyle = '#33205e';
    g.font = '700 .56px Georgia, serif';
    g.font = '700 56px Georgia, serif';
    g.scale(.01, .01);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(n, 0, 6);
    g.restore();
}
export function thud(b, c, push, r = 30) {
    shove(b.S, c, { push, far: 150, skip: (n) => n === b.pic });
    for (let i = 0; i < 18; i++) {
        const f = rnd(0, TAU);
        b.F.puff('dust', c.x + Math.cos(f) * r, c.y + Math.sin(f) * r * .35, Math.cos(f) * rnd(70, 210), Math.sin(f) * rnd(20, 80), 5, rnd(11, 20), rnd(.25, .5), { a: .8, lo: true });
    }
}
export { inn, out, press };
