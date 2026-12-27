// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/sorcerer-draw.js
import { clamp, inn, mix, out } from '../kit.js';
import { at, hash, ink, poly, TAU } from './druid-draw.js';
export const DARK = '#17141f';
export const line = (n, f, a = 0, b = 1) => Array.from({ length: n + 1 }, (_, i) => f(mix(a, b, i / n)));
export const dirOf = (pts, i) => { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(pts.length - 1, i + 1)]; return Math.atan2(q[1] - p[1], q[0] - p[0]); };
export function ribbon(g, pts, w) {
    const n = pts.length - 1, L = ([]), R = ([]);
    for (let i = 0; i <= n; i++) {
        const a = dirOf(pts, i), r = w(i / n);
        L.push([pts[i][0] - Math.sin(a) * r, pts[i][1] + Math.cos(a) * r]);
        R.push([pts[i][0] + Math.sin(a) * r, pts[i][1] - Math.cos(a) * r]);
    }
    poly(g, [...L, ...R.reverse()], true);
}
export const KIN = {
    fire: ['#ffd9a0', '#e2622f', '#8f2b1c', '#3a0f10'], cold: ['#f2fbff', '#9ccdea', '#4a7fb0', '#173350'], lightning: ['#f0f8ff', '#6aa2ee', '#2f56b0', '#101f4c'],
    acid: ['#f2ffb8', '#a9c93c', '#566f1e', '#202c0c'], poison: ['#dcf2a8', '#6fa552', '#34662f', '#12280f'], gold: ['#fff3c4', '#e8b54a', '#9a6424', '#3c220c'],
};
export function scales(g, pts, w, c, side, lit = -1) {
    const n = pts.length - 1;
    if (n < 2)
        return;
    for (let i = 1; i < n; i += 2) {
        const r = w(i / n), a = dirOf(pts, i) + side * Math.PI / 2;
        if (r > 2.5)
            at(g, pts[i][0] + Math.cos(a) * r * .8, pts[i][1] + Math.sin(a) * r * .8, a, 1, 1, () => { g.beginPath(); g.moveTo(-r * .2, -r * .5); g.quadraticCurveTo(r * .5, -r * .3, r * (.62 + .3 * hash(i)), -r * .1 * side); g.quadraticCurveTo(r * .3, r * .3, -r * .2, r * .5); g.closePath(); ink(g, c[2], 1.1, c[3]); });
    }
    ribbon(g, pts, w);
    ink(g, c[1], 2, c[3]);
    g.save();
    g.clip();
    for (let i = n; i >= 0; i--) {
        const r = w(i / n), a = dirOf(pts, i), hot = lit < 0 ? 0 : clamp(1 - Math.abs(i / n - lit) * 5);
        if (r < 1.5)
            continue;
        for (const [j, s] of i % 2 ? [[-.8, .5], [-.27, .54], [.27, .54], [.8, .5]] : [[-1, .4], [-.54, .53], [.54, .53], [0, .56], [1, .4]])
            at(g, pts[i][0] - Math.sin(a) * r * j, pts[i][1] + Math.cos(a) * r * j, a, 1, 1, () => {
                const R = r * s;
                g.beginPath();
                g.moveTo(-R * .2, -R * .62);
                g.quadraticCurveTo(R * 1.1, -R * .5, R * .95, 0);
                g.quadraticCurveTo(R * 1.1, R * .5, -R * .2, R * .62);
                g.closePath();
                g.fillStyle = j * side > .5 ? c[2] : hash(i * 3 + j) > .3 ? c[1] : c[2];
                g.fill();
                if (hot > .05) {
                    g.globalAlpha = hot * .75;
                    g.fillStyle = c[0];
                    g.fill();
                    g.globalAlpha = 1;
                }
                g.strokeStyle = c[3];
                g.lineWidth = Math.max(.7, r * .05);
                g.stroke();
                g.strokeStyle = c[0];
                g.globalAlpha = .5;
                g.lineWidth = Math.max(.6, r * .08);
                g.beginPath();
                g.moveTo(R * .1, -R * .42);
                g.quadraticCurveTo(R * .72, -R * .34, R * .72, -R * .02);
                g.stroke();
                g.globalAlpha = 1;
            });
    }
    g.restore();
}
export function claw(g, r, q, heat) {
    const hole = (x, y, a, path) => at(g, x, y, a, 1, 1, () => {
        path();
        g.strokeStyle = 'rgba(28, 10, 10, .75)';
        g.lineWidth = r * .13;
        g.lineJoin = 'round';
        g.stroke();
        g.fillStyle = `rgb(${Math.round(mix(150, 226, heat))}, ${Math.round(mix(46, 96, heat))}, 30)`;
        g.fill();
        g.save();
        g.clip();
        path();
        g.strokeStyle = `rgba(255, ${Math.round(mix(168, 226, heat))}, 130, .95)`;
        g.lineWidth = r * .07;
        g.stroke();
        g.restore();
    });
    g.save();
    g.globalAlpha = q;
    hole(0, r * .34, 0, () => { g.beginPath(); g.moveTo(-r * .3, -r * .16); g.quadraticCurveTo(0, -r * .32, r * .3, -r * .16); g.quadraticCurveTo(r * .36, r * .22, 0, r * .36); g.quadraticCurveTo(-r * .36, r * .22, -r * .3, -r * .16); g.closePath(); });
    for (const [a, L] of [[-.72, .78], [0, 1], [.72, .78]]) {
        const X = Math.sin(a), Y = -Math.cos(a), b = r * .3;
        hole(X * b, r * .22 + Y * b, a, () => { g.beginPath(); g.moveTo(-r * .1, 0); g.quadraticCurveTo(-r * .22, -r * .34 * L, -r * .1, -r * .66 * L); g.quadraticCurveTo(0, -r * .76 * L, r * .1, -r * .66 * L); g.quadraticCurveTo(r * .22, -r * .34 * L, r * .1, 0); g.quadraticCurveTo(0, r * .08, -r * .1, 0); g.closePath(); });
        const e = b + r * .86 * L;
        hole(X * e, r * .22 + Y * e, a, () => { g.beginPath(); g.moveTo(-r * .09, 0); g.quadraticCurveTo(-r * .06, -r * .2, r * .03, -r * .4); g.quadraticCurveTo(r * .12, -r * .2, r * .09, 0); g.quadraticCurveTo(0, r * .06, -r * .09, 0); g.closePath(); });
    }
    g.restore();
}
export function halo(g, x, y, rx, ry, side, w, a) {
    g.save();
    g.globalAlpha = a;
    g.lineCap = 'round';
    for (const [lw, col] of ([[w * 3.4, 'rgba(255, 216, 130, .22)'], [w * 1.7, '#d99a3a'], [w, '#ffdf92'], [w * .38, '#fffbea']])) {
        g.strokeStyle = col;
        g.lineWidth = lw;
        g.beginPath();
        g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, side > 0 ? 0 : Math.PI, side > 0 ? Math.PI : TAU);
        g.stroke();
    }
    g.restore();
}
export function murk(g, pts, w, a, t) {
    g.save();
    g.globalAlpha = a;
    for (const [z, col] of ([[1.35, 'rgba(150, 118, 226, .55)'], [1, '#2b2142'], [.55, '#120d1d']])) {
        ribbon(g, pts, (q) => w * z * Math.sin(Math.min(1, q * 1.08 + .04) * Math.PI) ** .5 * (1 + .2 * Math.sin(q * 17 + t / 90)));
        g.fillStyle = col;
        g.fill();
    }
    g.restore();
}
export function shade(g, s, grip, m) {
    g.save();
    g.scale(m, 1);
    const finger = (x, a, L, b) => at(g, x * s, -s * .34, a * (1 - .5 * grip), 1, 1, () => { const f = mix(.1, 1.25, grip) * b; g.beginPath(); g.moveTo(-s * .075, 0); g.lineTo(-s * .066, -L * s * .55); g.quadraticCurveTo(-s * .05 + Math.sin(f) * L * s * .2, -L * s * (.55 + .5 * Math.cos(f)), Math.sin(f) * L * s * .55, -L * s * (.52 + .46 * Math.cos(f))); g.quadraticCurveTo(s * .1, -L * s * .5, s * .075, 0); g.closePath(); ink(g, '#3a2d58', 1.5, '#a68be8'); });
    g.beginPath();
    g.moveTo(-s * .19, s * .75);
    g.quadraticCurveTo(-s * .1, s * .2, -s * .24, -s * .12);
    g.quadraticCurveTo(-s * .26, -s * .4, 0, -s * .4);
    g.quadraticCurveTo(s * .27, -s * .4, s * .24, -s * .08);
    g.quadraticCurveTo(s * .1, s * .22, s * .19, s * .75);
    g.closePath();
    const l = g.createLinearGradient(0, -s * .4, 0, s * .7);
    l.addColorStop(0, '#3a2d58');
    l.addColorStop(1, 'rgba(30, 22, 48, 0)');
    g.fillStyle = l;
    g.fill();
    g.strokeStyle = 'rgba(166, 139, 232, .7)';
    g.lineWidth = 1.4;
    g.stroke();
    for (const [x, a, L] of [[-.19, -.34, .56], [-.065, -.1, .68], [.065, .1, .66], [.19, .3, .54]])
        finger(x, a, L, 1);
    at(g, s * .2, -s * .02, mix(1.15, .5, grip), 1, 1, () => { g.beginPath(); g.moveTo(-s * .06, s * .06); g.quadraticCurveTo(-s * .05, -s * .3, s * .02, -s * .42); g.quadraticCurveTo(s * .11, -s * .3, s * .07, s * .06); g.closePath(); ink(g, '#3a2d58', 1.4, '#a68be8'); });
    g.restore();
}
export const FLESH = ['#ffd3ea', '#e58abf', '#a2487f', '#3d1634'];
export function stalk(g, pts, r, lx, ly, lid) {
    ribbon(g, pts, (q) => mix(r * .62, r * .34, q));
    ink(g, FLESH[2], 1.6, FLESH[3]);
    ribbon(g, pts, (q) => mix(r * .3, r * .12, q));
    g.fillStyle = FLESH[1];
    g.fill();
    const [x, y] = pts[pts.length - 1];
    g.beginPath();
    g.arc(x, y, r * 1.12, 0, TAU);
    ink(g, FLESH[1], 1.6, FLESH[3]);
    if (lid < .1)
        return;
    g.save();
    g.beginPath();
    g.ellipse(x, y, r * .94, r * .94 * lid, 0, 0, TAU);
    g.fillStyle = '#fff6fb';
    g.fill();
    g.clip();
    const ex = x + lx * r * .42, ey = y + ly * r * .42;
    g.beginPath();
    g.arc(ex, ey, r * .52, 0, TAU);
    g.fillStyle = '#7de0d0';
    g.fill();
    g.strokeStyle = '#1f6a6a';
    g.lineWidth = r * .1;
    g.stroke();
    g.beginPath();
    g.ellipse(ex, ey, r * .15, r * .4, 0, 0, TAU);
    g.fillStyle = DARK;
    g.fill();
    g.beginPath();
    g.arc(ex - r * .2, ey - r * .22, r * .12, 0, TAU);
    g.fillStyle = '#ffffff';
    g.fill();
    g.restore();
}
export function feeler(g, pts, w, c = FLESH) { ribbon(g, pts, (q) => w * (1 - .72 * q)); ink(g, c[2], 1.2, c[3]); ribbon(g, pts, (q) => w * .45 * (1 - .8 * q)); g.fillStyle = c[1]; g.fill(); const [x, y] = pts[pts.length - 1]; g.beginPath(); g.arc(x, y, w * .55, 0, TAU); ink(g, c[0], 1, c[3]); }
export const BRASS = ['#fff0b8', '#dba544', '#8a5a20', '#38210c'];
export function gear(g, r, n, a, c = BRASS) {
    g.save();
    g.rotate(a);
    g.beginPath();
    for (let i = 0; i < n; i++) {
        const b = i / n * TAU, s = TAU / n;
        for (const [u, R] of [[-.3, .84], [-.17, 1], [.17, 1], [.3, .84]])
            g.lineTo(Math.cos(b + u * s) * r * R, Math.sin(b + u * s) * r * R);
    }
    g.closePath();
    for (let i = 0; i < 4; i++) {
        const b = i / 4 * TAU + .4;
        g.moveTo(Math.cos(b) * r * .44 + r * .17, Math.sin(b) * r * .44);
        g.arc(Math.cos(b) * r * .44, Math.sin(b) * r * .44, r * .17, 0, TAU, true);
    }
    const l = g.createLinearGradient(-r, -r, r, r);
    l.addColorStop(0, c[0]);
    l.addColorStop(.45, c[1]);
    l.addColorStop(1, c[2]);
    g.fillStyle = l;
    g.fill('evenodd');
    g.strokeStyle = c[3];
    g.lineWidth = Math.max(1, r * .07);
    g.stroke();
    g.beginPath();
    g.arc(0, 0, r * .16, 0, TAU);
    ink(g, c[0], Math.max(.8, r * .05), c[3]);
    g.restore();
}
export function hoop(g, rx, ry, a, side, w, glow = 0) {
    g.save();
    g.rotate(a);
    g.lineCap = 'butt';
    for (const [lw, col] of ([[w + 2.6, BRASS[3]], [w, side > 0 ? BRASS[1] : BRASS[2]], [w * .34, glow > .05 ? '#fffbe2' : side > 0 ? BRASS[0] : '#b98534']])) {
        g.strokeStyle = col;
        g.lineWidth = lw;
        g.beginPath();
        g.ellipse(0, 0, Math.max(.1, rx), Math.max(.1, Math.abs(ry)), 0, side > 0 ? 0 : Math.PI, side > 0 ? Math.PI : TAU);
        g.stroke();
    }
    if (side > 0)
        for (let i = 1; i < 12; i++) {
            const b = i / 12 * Math.PI, x = Math.cos(b) * rx, y = Math.sin(b) * Math.abs(ry);
            g.strokeStyle = BRASS[3];
            g.lineWidth = 1;
            g.beginPath();
            g.moveTo(x * .985, y - w * .3);
            g.lineTo(x * 1.01, y + w * .3);
            g.stroke();
        }
    g.restore();
}
export function toy(g, s, step, key, hit) {
    const b = s * .56, Y = -s * .3 - Math.abs(Math.sin(step)) * s * .06;
    g.lineCap = 'round';
    for (const m of [-1, 1]) {
        const a = Math.sin(step) * m * .5, x = m * b * .22, fx = x + Math.sin(a) * s * .3, fy = -Math.max(0, Math.cos(step) * m) * s * .1;
        for (const [lw, col] of ([[s * .12, BRASS[3]], [s * .06, BRASS[1]]])) {
            g.strokeStyle = col;
            g.lineWidth = lw;
            g.beginPath();
            g.moveTo(x, Y);
            g.lineTo(fx, fy);
            g.lineTo(fx + s * .1, fy);
            g.stroke();
        }
    }
    at(g, -b * .5, Y - b * .5, 0, 1, 1, () => { g.fillStyle = BRASS[2]; g.fillRect(-s * .16, -s * .03, s * .17, s * .06); const z = Math.max(.12, Math.abs(Math.cos(key))); for (const m of [-1, 1]) {
        g.beginPath();
        g.ellipse(-s * .2, m * s * .1 * z, s * .055, s * .1 * z, 0, 0, TAU);
        ink(g, BRASS[1], 1.2, BRASS[3]);
    } });
    at(g, 0, Y - b * .5, Math.sin(step) * .06, 1, 1, () => {
        g.beginPath();
        g.roundRect(-b / 2, -b / 2, b, b, b * .14);
        const l = g.createLinearGradient(-b / 2, -b / 2, b / 2, b / 2);
        l.addColorStop(0, BRASS[0]);
        l.addColorStop(.4, BRASS[1]);
        l.addColorStop(1, BRASS[2]);
        ink(g, l, 1.6, BRASS[3]);
        g.strokeStyle = 'rgba(56, 33, 12, .55)';
        g.lineWidth = 1;
        g.strokeRect(-b * .38, -b * .38, b * .76, b * .76);
        g.beginPath();
        g.arc(b * .12, -b * .06, b * .24, 0, TAU);
        ink(g, '#fdfbf0', 1.4, BRASS[3]);
        g.beginPath();
        g.arc(b * .2, -b * .04, b * .11, 0, TAU);
        g.fillStyle = '#2b6f8f';
        g.fill();
        g.beginPath();
        g.moveTo(-b * .1, b * .3);
        g.lineTo(b * .32, b * .3);
        g.stroke();
        at(g, b * .4, b * .12, mix(-1.5, .5, hit), 1, 1, () => { g.fillStyle = BRASS[2]; g.fillRect(0, -s * .025, s * .3, s * .05); g.beginPath(); g.roundRect(s * .26, -s * .1, s * .12, s * .2, 2); ink(g, '#cfd8e6', 1.2, BRASS[3]); });
    });
}
export const LUNA = ['#ffffff', '#dfe8fb', '#a3b4dc', '#4c5b8c'];
export function moon(g, r, phase, shadeA = .93) {
    if (r < .5)
        return;
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    const l = g.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r);
    l.addColorStop(0, '#f1f5ff');
    l.addColorStop(.55, '#c6d3f0');
    l.addColorStop(1, '#7f92c4');
    g.fillStyle = l;
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = 'rgba(112, 130, 184, .42)';
    for (const [x, y, a, b, q] of [[-.32, -.3, .34, .26, .4], [.18, -.42, .24, .18, -.2], [.3, .02, .3, .22, .7], [-.2, .28, .2, .15, 0], [.12, .5, .28, .14, .2], [-.6, .1, .16, .24, .3]]) {
        g.beginPath();
        g.ellipse(x * r, y * r, a * r, b * r, q, 0, TAU);
        g.fill();
    }
    if (r > 40)
        for (let i = 0; i < 26; i++) {
            const a = hash(i + 3.1) * TAU, d = Math.sqrt(hash(i * 2.7 + 1)) * .92 * r, z = r * (.022 + .05 * hash(i * 5.3) ** 2), x = Math.cos(a) * d, y = Math.sin(a) * d;
            g.beginPath();
            g.arc(x, y, z, 0, TAU);
            g.fillStyle = 'rgba(92, 110, 164, .4)';
            g.fill();
            g.beginPath();
            g.arc(x, y, z, .1, 2.4);
            g.strokeStyle = 'rgba(246, 249, 255, .75)';
            g.lineWidth = Math.max(.8, z * .28);
            g.stroke();
        }
    if (phase > .001) {
        const c = Math.cos(phase * Math.PI);
        g.beginPath();
        g.arc(0, 0, r * 1.02, Math.PI / 2, Math.PI * 1.5);
        g.ellipse(0, 0, Math.max(.01, Math.abs(c) * r * 1.02), r * 1.02, 0, Math.PI * 1.5, Math.PI / 2, c > 0);
        g.closePath();
        g.fillStyle = `rgba(16, 18, 38, ${shadeA})`;
        g.fill();
    }
    g.restore();
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.strokeStyle = 'rgba(226, 236, 255, .85)';
    g.lineWidth = Math.max(1, r * .035);
    g.stroke();
}
export function sickle(g, r) {
    g.beginPath();
    g.arc(0, -r, r, .02 * Math.PI, .98 * Math.PI);
    g.quadraticCurveTo(-r * .72, -r * .28, 0, -r * .3);
    g.quadraticCurveTo(r * .72, -r * .28, Math.cos(.02 * Math.PI) * r, -r + Math.sin(.02 * Math.PI) * r);
    g.closePath();
    const l = g.createLinearGradient(0, -r, 0, 0);
    l.addColorStop(0, '#ffffff');
    l.addColorStop(.6, '#d7e2f9');
    l.addColorStop(1, '#8ea1d2');
    ink(g, l, 1.5, '#3c4a7a');
    g.strokeStyle = 'rgba(255, 255, 255, .9)';
    g.lineWidth = Math.max(1, r * .03);
    g.lineCap = 'round';
    g.beginPath();
    g.arc(0, -r, r * .92, .16 * Math.PI, .84 * Math.PI);
    g.stroke();
}
export function twister(g, H, w0, w1, t, side, a) {
    const N = 11;
    g.save();
    g.lineCap = 'round';
    for (let i = 0; i < N; i++) {
        const q = ((i + (t / 520) % 1) / N), y = -H * q, r = mix(w0, w1, q ** 1.4), sway = Math.sin(t / 130 + q * 5) * w0 * .7 * q, p = t / 90 + i * 1.7, fade = Math.sin(clamp(q * 1.06) * Math.PI) ** .5 * a, from = side > 0 ? 0 : Math.PI;
        for (const [lw, col] of ([[5.4, `rgba(96, 128, 172, ${.4 * fade})`], [2.4, `rgba(226, 240, 255, ${.85 * fade})`]])) {
            g.strokeStyle = col;
            g.lineWidth = lw * (.6 + .6 * q);
            g.beginPath();
            const s = (p % 1) * 1.6;
            g.ellipse(sway, y, r, r * .24, .05, from + s * .3, from + s * .3 + Math.PI * (.5 + .4 * hash(i)));
            g.stroke();
        }
    }
    g.restore();
}
export function gust(g, pts, w, a) { if (a <= .02 || pts.length < 3)
    return; g.save(); g.globalAlpha = a; ribbon(g, pts, (q) => w * Math.sin(q * Math.PI) ** .7); g.fillStyle = 'rgba(150, 178, 214, .55)'; g.fill(); ribbon(g, pts, (q) => w * .42 * Math.sin(q * Math.PI)); g.fillStyle = '#f2f8ff'; g.fill(); g.restore(); }
export function drop(g, x, y, r, a, st) { at(g, x, y, a, 1, 1, () => { g.beginPath(); g.moveTo(-r * (1 + st * 2.4), 0); g.quadraticCurveTo(-r * .3, -r, r * .1, -r); g.arc(r * .1, 0, r, -Math.PI / 2, Math.PI / 2); g.quadraticCurveTo(-r * .3, r, -r * (1 + st * 2.4), 0); g.closePath(); g.fillStyle = '#9fd2f2'; g.fill(); g.strokeStyle = 'rgba(38, 84, 128, .75)'; g.lineWidth = Math.max(.7, r * .18); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(r * .32, -r * .3, r * .28, 0, TAU); g.fill(); }); }
export const spring = (q) => (q <= 0 ? 0 : q >= 1 ? 1 : 1 - (1 - q) ** 2.4 * Math.cos(q * 8));
export { at, hash, ink, poly, TAU, inn, out };
