// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/meta-pact.js
import { both, clamp, inn, mix, out, press, rnd, shove } from '../kit.js';
import { tug } from '../holds/world.js';
import { crack } from '../../roll-fx/draw.js';
import { often, timed } from './circle1-draw.js';
import { burst, crawl, dust, near, once, over, pose, rest, ride, rival, swell } from './sorcerer-craft.js';
import { at, face, hash, ink, lay, picture, poly, shade, stand, tinted, DARK, TAU } from './meta-draw.js';
const within = (g, p, f, d = 0) => { g.save(); g.beginPath(); g.roundRect(p.l - d, p.t - d, p.w + d * 2, p.h + d * 2, 10); g.clip(); f(); g.restore(); };
function steel(g, i, L, b) {
    const cut = [-.5, -.3, -.24, .02, .27, .5].map((x) => x * L), a = cut[i], z = cut[i + 1];
    const metal = g.createLinearGradient(0, -b, 0, b);
    metal.addColorStop(0, '#8d84b4');
    metal.addColorStop(.48, '#4a4270');
    metal.addColorStop(.52, '#2a2446');
    metal.addColorStop(1, '#5d5488');
    if (i === 0) {
        g.beginPath();
        g.roundRect(a + b * .6, -b * .34, z - a - b * .5, b * .68, 3);
        ink(g, '#3c2338', 1.6);
        for (let x = a + b * 1.3; x < z - 3; x += b * .55)
            lay(g, () => { g.beginPath(); g.moveTo(x, -b * .32); g.lineTo(x + b * .28, b * .32); }, [[1.5, '#8a5a78']]);
        g.beginPath();
        g.arc(a + b * .55, 0, b * .55, 0, TAU);
        ink(g, metal, 1.6);
        g.beginPath();
        g.arc(a + b * .55, 0, b * .24, 0, TAU);
        g.fillStyle = '#c79bff';
        g.fill();
        return;
    }
    if (i === 1) {
        const x = (a + z) / 2;
        g.beginPath();
        g.moveTo(x - b * .3, -b * 1.9);
        g.quadraticCurveTo(x + b * .9, -b * 1.5, x + b * .34, -b * .6);
        g.lineTo(x + b * .34, b * .6);
        g.quadraticCurveTo(x + b * .9, b * 1.5, x - b * .3, b * 1.9);
        g.quadraticCurveTo(x - b * .05, 0, x - b * .3, -b * 1.9);
        g.closePath();
        ink(g, metal, 1.6);
        return;
    }
    const jag = (x, s) => ([[x, -b], [x + s * b * .5, -b * .3], [x - s * b * .2, b * .2], [x + s * b * .3, b]]);
    const left = i === 2 ? ([[a, -b], [a, b]]) : jag(a, 1);
    const edge = i === 4 ? ([...left, [mix(a, z, .55), b * .8], [z, 0], [mix(a, z, .55), -b * .8]]) : [...left, ...jag(z, 1).reverse()];
    poly(g, edge, true);
    ink(g, metal, 1.6);
    lay(g, () => { g.beginPath(); g.moveTo(a + b * .7, 0); g.lineTo(i === 4 ? z - b * .8 : z - b * .2, 0); }, [[1.2, 'rgba(214, 204, 255, .55)']]);
}
function script(g, L, b, q, a) {
    if (a <= 0)
        return;
    g.save();
    g.globalAlpha = a;
    for (let i = 0; i < 9; i++) {
        const u = i / 8;
        if (u > q)
            break;
        const x = mix(-.19, .36, u) * L, s = b * .5;
        lay(g, () => { g.beginPath(); g.moveTo(x, -s); g.quadraticCurveTo(x + s * (hash(i) - .3) * 2, 0, x - s * .2, s); g.moveTo(x - s * .5, (hash(i + 5) - .5) * s); g.lineTo(x + s * .6, (hash(i + 9) - .5) * s); }, [[4.5, 'rgba(172, 92, 255, .4)'], [1.7, '#f1dcff']]);
    }
    g.restore();
}
function eye(g, x, y, r, open, lx, ly, c = ['#6a3fae', '#c99bff', '#f6ecff']) {
    if (open <= .02)
        return;
    const H = r * .92 * open;
    g.save();
    g.translate(x, y);
    const lid = () => { g.beginPath(); g.moveTo(-r * 1.5, 0); g.quadraticCurveTo(0, -H * 1.8, r * 1.5, 0); g.quadraticCurveTo(0, H * 1.8, -r * 1.5, 0); g.closePath(); };
    lid();
    g.fillStyle = '#efe6f7';
    g.fill();
    g.save();
    lid();
    g.clip();
    const ix = lx * r * .5, iy = ly * r * .3, l = g.createRadialGradient(ix, iy, r * .1, ix, iy, r * .72);
    l.addColorStop(0, c[1]);
    l.addColorStop(.7, c[0]);
    l.addColorStop(1, '#22123d');
    g.beginPath();
    g.arc(ix, iy, r * .72, 0, TAU);
    g.fillStyle = l;
    g.fill();
    g.beginPath();
    g.ellipse(ix, iy, r * .2, r * .5, 0, 0, TAU);
    g.fillStyle = '#0d0716';
    g.fill();
    g.beginPath();
    g.arc(ix - r * .2, iy - r * .24, r * .13, 0, TAU);
    g.fillStyle = c[2];
    g.fill();
    g.fillStyle = 'rgba(20, 8, 40, .35)';
    g.fillRect(-r * 1.5, -H * 1.8, r * 3, H * .55);
    g.restore();
    lay(g, lid, [[2.6, '#1d1030'], [1, '#a77fd6']]);
    g.restore();
}
function lids(g, p, q) {
    if (q <= .01)
        return;
    const H = p.h / 2 + 3;
    within(g, p, () => {
        for (const s of [-1, 1]) {
            const edge = p.y + s * H * (1 - q), bend = s * H * .55 * (1 - q) * 1.1;
            const path = () => { g.beginPath(); g.moveTo(p.l - 4, p.y + s * (H * .1) * (1 - q)); g.quadraticCurveTo(p.x, edge + bend, p.l + p.w + 4, p.y + s * (H * .1) * (1 - q)); };
            path();
            g.lineTo(p.l + p.w + 4, p.y + s * (H + 6));
            g.lineTo(p.l - 4, p.y + s * (H + 6));
            g.closePath();
            const l = g.createLinearGradient(0, p.y, 0, p.y + s * H);
            l.addColorStop(0, '#4c2f74');
            l.addColorStop(1, '#24143d');
            g.fillStyle = l;
            g.fill();
            lay(g, path, [[4, '#170b28'], [1.6, '#b58ae6']]);
            if (s > 0)
                for (let i = 1; i < 14; i++) {
                    const u = i / 14, x = mix(p.l, p.l + p.w, u), y = p.y + s * H * (1 - q) * 4 * u * (1 - u) * .78;
                    lay(g, () => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + (u - .5) * 9, y + 6); }, [[1.4, '#c9a4f2']]);
                }
        }
    });
}
let FLY = [];
function flies() {
    if (FLY.length)
        return FLY;
    FLY = [0, 1].map((f) => {
        const c = document.createElement('canvas');
        c.width = c.height = 48;
        const g = (c.getContext('2d'));
        g.translate(24, 24);
        lay(g, () => { g.beginPath(); for (const s of [-1, 1])
            for (const x of [-4, 0, 4]) {
                g.moveTo(x, s * 3);
                g.lineTo(x + (x - 1) * .9, s * 11);
            } }, [[1.3, '#6f7466']]);
        g.beginPath();
        g.ellipse(-6, 0, 9.5, 6.4, 0, 0, TAU);
        g.fillStyle = '#12150f';
        g.fill();
        g.strokeStyle = '#59654a';
        g.lineWidth = 1.2;
        g.stroke();
        g.beginPath();
        g.ellipse(-7, -2, 5, 1.8, 0, 0, TAU);
        g.fillStyle = '#4f7a63';
        g.fill();
        g.beginPath();
        g.ellipse(4, 0, 5.5, 5, 0, 0, TAU);
        g.fillStyle = '#1b1f16';
        g.fill();
        g.stroke();
        for (const s of [-1, 1]) {
            g.save();
            g.translate(3, s * 2);
            g.rotate(s * (f ? 1.15 : .32));
            g.beginPath();
            g.ellipse(-10, 0, 11, 3.8, 0, 0, TAU);
            g.fillStyle = 'rgba(214, 220, 228, .4)';
            g.fill();
            g.strokeStyle = 'rgba(228, 234, 240, .5)';
            g.lineWidth = .9;
            g.stroke();
            g.restore();
        }
        for (const s of [-1, 1]) {
            g.beginPath();
            g.arc(9, s * 3, 2.7, 0, TAU);
            g.fillStyle = '#d8482c';
            g.fill();
        }
        return c;
    });
    return FLY;
}
function secret(g, i, s) {
    const c = '#e9fbff', path = () => {
        g.beginPath();
        switch (i % 6) {
            case 0:
                g.arc(-s * .5, 0, s * .34, 0, TAU);
                g.moveTo(-s * .16, 0);
                g.lineTo(s * .9, 0);
                g.moveTo(s * .55, 0);
                g.lineTo(s * .55, s * .34);
                g.moveTo(s * .82, 0);
                g.lineTo(s * .82, s * .3);
                break;
            case 1:
                g.moveTo(-s * .9, 0);
                g.lineTo(-s * .35, 0);
                g.moveTo(-s * .35, -s * .36);
                g.lineTo(-s * .35, s * .36);
                g.moveTo(-s * .35, -s * .16);
                g.lineTo(s * .95, 0);
                g.lineTo(-s * .35, s * .16);
                break;
            case 2:
                g.arc(0, -s * .12, s * .56, Math.PI * .82, Math.PI * 2.18);
                g.lineTo(s * .3, s * .3);
                g.lineTo(s * .3, s * .62);
                g.lineTo(-s * .3, s * .62);
                g.lineTo(-s * .3, s * .3);
                g.closePath();
                g.moveTo(-s * .08, -s * .06);
                g.arc(-s * .24, -s * .06, s * .15, 0, TAU);
                g.moveTo(s * .4, -s * .06);
                g.arc(s * .24, -s * .06, s * .15, 0, TAU);
                break;
            case 3:
                g.moveTo(-s * .5, -s * .6);
                g.quadraticCurveTo(-s * .45, s * .12, 0, s * .14);
                g.quadraticCurveTo(s * .45, s * .12, s * .5, -s * .6);
                g.closePath();
                g.moveTo(0, s * .14);
                g.lineTo(0, s * .55);
                g.moveTo(-s * .36, s * .6);
                g.lineTo(s * .36, s * .6);
                break;
            case 4:
                g.moveTo(-s * .7, -s * .2);
                g.lineTo(-s * .36, -s * .56);
                g.lineTo(s * .36, -s * .56);
                g.lineTo(s * .7, -s * .2);
                g.lineTo(0, s * .64);
                g.closePath();
                g.moveTo(-s * .7, -s * .2);
                g.lineTo(s * .7, -s * .2);
                g.moveTo(-s * .24, -s * .2);
                g.lineTo(0, s * .64);
                g.lineTo(s * .24, -s * .2);
                break;
            default:
                g.roundRect(-s * .7, -s * .36, s * 1.4, s * .72, s * .12);
                g.moveTo(-s * .4, -s * .1);
                g.lineTo(s * .4, -s * .1);
                g.moveTo(-s * .4, s * .12);
                g.lineTo(s * .2, s * .12);
        }
    };
    lay(g, path, [[5, 'rgba(120, 214, 240, .3)'], [1.8, c]]);
}
function glassy(g, p, i, a) {
    if (a <= .01)
        return;
    g.save();
    g.globalAlpha = a;
    g.beginPath();
    g.roundRect(p.l, p.t, p.w, p.h, 9);
    g.fillStyle = '#0d2530';
    g.fill();
    const d = 9;
    g.strokeStyle = 'rgba(126, 206, 226, .55)';
    g.lineWidth = 1.1;
    g.beginPath();
    g.roundRect(p.l + d * 1.6, p.t + d, p.w - d * 3.2, p.h - d * 2, 5);
    for (const [x, y, s, z] of ([[p.l, p.t, 1, 1], [p.l + p.w, p.t, -1, 1], [p.l, p.t + p.h, 1, -1], [p.l + p.w, p.t + p.h, -1, -1]])) {
        g.moveTo(x + s * 2, y + z * 2);
        g.lineTo(x + s * d * 1.6, y + z * d);
    }
    g.stroke();
    g.beginPath();
    g.roundRect(p.l + .8, p.t + .8, p.w - 1.6, p.h - 1.6, 9);
    g.lineWidth = 1.6;
    g.strokeStyle = '#a5eefc';
    g.stroke();
    g.translate(p.x, p.y);
    g.rotate((hash(i) - .5) * .5);
    secret(g, i, Math.min(p.h, p.w) * .34);
    g.restore();
}
function hexmark(g, x, y, r, q, a) {
    if (q <= .01)
        return;
    g.save();
    g.translate(x, y);
    g.scale(1, .8);
    const l = g.createRadialGradient(0, 0, 0, 0, 0, r);
    l.addColorStop(0, 'rgba(92, 20, 120, .55)');
    l.addColorStop(1, 'rgba(40, 8, 66, 0)');
    g.fillStyle = l;
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.fill();
    lay(g, () => { g.beginPath(); g.arc(0, 0, r * .86, a, a + TAU * q); }, [[5, 'rgba(190, 70, 230, .3)'], [1.8, '#ecb0ff']]);
    for (let i = 0; i < 7 * q; i++) {
        const b = a + i / 7 * TAU;
        g.save();
        g.rotate(b);
        g.translate(r * .68, 0);
        lay(g, () => { g.beginPath(); g.moveTo(-r * .1, -r * .08); g.lineTo(r * .06, 0); g.lineTo(-r * .1, r * .1); if (i % 2) {
            g.moveTo(-r * .02, -r * .12);
            g.lineTo(-r * .02, r * .12);
        } }, [[1.7, '#e29bff']]);
        g.restore();
    }
    g.scale(1, 1.25);
    eye(g, 0, 0, r * .32, q, 0, 0, ['#8a1fae', '#ff9cf4', '#fff']);
    g.restore();
}
function chain(g, pts, s, c = ['#5a3f80', '#d9b8ff']) {
    let rem = 0, n = 0;
    for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0);
        let d = rem;
        for (; d < L; d += s * 1.55) {
            const x = x0 + (x1 - x0) * d / L, y = y0 + (y1 - y0) * d / L, flat = n++ % 2;
            g.save();
            g.translate(x, y);
            g.rotate(a);
            lay(g, () => { g.beginPath(); g.ellipse(0, 0, s, flat ? s * .16 : s * .56, 0, 0, TAU); }, [[s * .62, DARK], [s * .4, c[0]], [s * .16, c[1]]]);
            g.restore();
        }
        rem = d - L;
    }
}
function slit(g, x, y, h, q, c = '#c97bff') {
    if (q <= .01)
        return;
    const w = 7 * q;
    g.save();
    g.translate(x, y);
    const path = (k) => { g.beginPath(); g.moveTo(0, -h * k); g.quadraticCurveTo(w * k, -h * .2, w * .5, 0); g.quadraticCurveTo(w * k, h * .3, 0, h * k); g.quadraticCurveTo(-w * k, h * .2, -w * .6, 0); g.quadraticCurveTo(-w * k, -h * .3, 0, -h * k); g.closePath(); };
    path(1.08);
    g.fillStyle = 'rgba(170, 80, 230, .4)';
    g.fill();
    path(1);
    g.fillStyle = '#150722';
    g.fill();
    lay(g, () => path(1), [[3.6, c], [1.4, '#fbeaff']]);
    g.restore();
}
function locket(g, x, y, r, side, lit, turn = 0) {
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    if (lit > 0) {
        const l = g.createRadialGradient(0, 0, 0, 0, 0, r * 2.6);
        l.addColorStop(0, `rgba(120, 226, 214, ${.6 * lit})`);
        l.addColorStop(1, 'rgba(120, 226, 214, 0)');
        g.fillStyle = l;
        g.beginPath();
        g.arc(0, 0, r * 2.6, 0, TAU);
        g.fill();
    }
    const cut = ([[0, -1], [.18, -.55], [-.16, -.15], [.2, .3], [-.08, .7], [0, 1]].map(([a, b]) => [a * r, b * r])), path = (k) => { g.beginPath(); if (!side)
        g.arc(0, 0, r * k, 0, TAU);
    else {
        for (const [a, b] of cut)
            g.lineTo(a * k, b * k);
        g.arc(0, 0, r * k, Math.PI / 2, -Math.PI / 2, side > 0);
        g.closePath();
    } };
    path(1);
    const m = g.createLinearGradient(-r, -r, r, r);
    m.addColorStop(0, '#ffe9ad');
    m.addColorStop(.5, '#c98f3d');
    m.addColorStop(1, '#7a4c1c');
    ink(g, m, 1.8);
    g.save();
    path(.98);
    g.clip();
    g.beginPath();
    g.arc(0, 0, r * .62, 0, TAU);
    ink(g, '#2c5f68', 1.4);
    g.beginPath();
    g.arc(0, 0, r * .42, 0, TAU);
    g.fillStyle = `rgb(${mix(70, 214, lit) | 0}, ${mix(170, 255, lit) | 0}, ${mix(168, 246, lit) | 0})`;
    g.fill();
    g.beginPath();
    g.arc(-r * .14, -r * .16, r * .11, 0, TAU);
    g.fillStyle = '#fff';
    g.fill();
    g.restore();
    if (side)
        lay(g, () => poly(g, cut), [[1.6, '#fff1c4']]);
    g.restore();
}
function imp(g, s, f, dir) {
    g.save();
    g.scale(dir, 1);
    for (const m of [-1, 1]) {
        g.save();
        g.translate(-s * .1, -s * .12);
        g.rotate(m * .16 - f * .55 - .2);
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(-s * .5, -s * .9, -s * 1.25, -s * .8 - m * s * .1);
        g.quadraticCurveTo(-s * .95, -s * .5, -s * 1.08, -s * .18);
        g.quadraticCurveTo(-s * .7, -s * .3, -s * .62, s * .08);
        g.quadraticCurveTo(-s * .34, -s * .12, 0, s * .16);
        g.closePath();
        ink(g, m < 0 ? '#5b2436' : '#8e3a4c', 1.5);
        lay(g, () => { g.beginPath(); g.moveTo(-s * .06, 0); g.quadraticCurveTo(-s * .5, -s * .7, -s * 1.2, -s * .78); g.moveTo(-s * .1, 0); g.quadraticCurveTo(-s * .6, -s * .36, -s * 1.02, -s * .2); }, [[1.2, '#d97a7c']]);
        g.restore();
    }
    lay(g, () => { g.beginPath(); g.moveTo(-s * .16, s * .4); g.quadraticCurveTo(-s * .8, s * .7, -s * .7, s * 1.05 + f * 3); }, [[s * .17, DARK], [s * .09, '#a9434f']]);
    g.beginPath();
    g.ellipse(0, s * .14, s * .32, s * .42, .15, 0, TAU);
    ink(g, '#b24a54', 1.5);
    g.beginPath();
    g.ellipse(s * .1, s * .2, s * .17, s * .27, .1, 0, TAU);
    g.fillStyle = '#e6977f';
    g.fill();
    for (const m of [0, 1])
        lay(g, () => { g.beginPath(); g.moveTo(s * (.1 + m * .08), s * .02); g.quadraticCurveTo(s * .5, s * (.2 - m * .16), s * .66, -s * .06 - m * s * .16); }, [[s * .17, DARK], [s * .1, '#c4585c']]);
    for (const [x, y] of ([[-.08, -.92], [.36, -.94]])) {
        g.beginPath();
        g.moveTo(s * (x < 0 ? -.12 : .16), -s * .56);
        g.quadraticCurveTo(s * x * 1.3, -s * .7, s * x, s * y);
        g.quadraticCurveTo(s * (x + .12), -s * .7, s * (x < 0 ? .04 : .3), -s * .54);
        g.closePath();
        ink(g, '#f0dfc0', 1.3);
    }
    g.beginPath();
    g.ellipse(s * .1, -s * .42, s * .33, s * .28, 0, 0, TAU);
    ink(g, '#c4585c', 1.5);
    for (const x of [.08, .28]) {
        g.beginPath();
        g.ellipse(s * x, -s * .45, s * .07, s * .1, 0, 0, TAU);
        g.fillStyle = '#ffe27a';
        g.fill();
        g.beginPath();
        g.arc(s * (x + .02), -s * .44, s * .035, 0, TAU);
        g.fillStyle = DARK;
        g.fill();
    }
    lay(g, () => { g.beginPath(); g.moveTo(s * .04, -s * .28); g.quadraticCurveTo(s * .18, -s * .2, s * .32, -s * .3); }, [[1.4, DARK]]);
    g.restore();
}
function spear(g, x, y, a, L) { at(g, x, y, a, 1, 1, () => { lay(g, () => { g.beginPath(); g.moveTo(-L, 0); g.lineTo(-L * .12, 0); }, [[7, DARK], [4.2, '#8a6242'], [1.3, '#d2a878']]); g.beginPath(); g.moveTo(0, 0); g.lineTo(-L * .16, -7.5); g.lineTo(-L * .24, 0); g.lineTo(-L * .16, 7.5); g.closePath(); ink(g, '#dfe6f0', 1.6); lay(g, () => { g.beginPath(); g.moveTo(-L * .2, 0); g.lineTo(-3, 0); }, [[1.2, '#7c8798']]); }); }
export const PACT = {
    'pact-weapon': [timed((w) => {
            const { S, F, lo, hi: g, me, view: v, k } = w, L = Math.min(me.w * 1.32, v.w * .82, 330), b = clamp(me.h * .19, 8, 13), IN = [150, 250, 340, 420, 490], RUN = 700, DOWN = 900, did = once(), X = clamp(me.x, v.l + L * .56 + 10, v.l + v.w - L * .56 - 10), Y = me.y;
            const from = IN.map((_, i) => { const a = -2.5 + i * 1.3, R = Math.hypot(v.w, v.h) * .62; return { x: clamp(X + Math.cos(a) * R, v.l - 90, v.l + v.w + 90), y: clamp(Y + Math.sin(a) * R, v.t - 90, v.t + v.h + 90), r: (i % 2 ? 1 : -1) * (3 + i) }; });
            return { ms: DOWN + 160, step(t) {
                    const spin = both(over(t, [RUN, DOWN - 70])), sink = inn(over(t, [DOWN - 110, DOWN]), 2), gone = over(t, [DOWN, DOWN + 150]), z = mix(1.12, .94, sink), y = Y - 9 * (1 - sink) * over(t, [0, 200]);
                    if (gone >= 1)
                        return;
                    shade(lo, me, X - me.x, 0, .6 * over(t, [140, 420]) * (1 - sink), .8);
                    for (const [i, T] of IN.entries()) {
                        const q = inn(over(t, [T - 150, T]), 1.5);
                        if (t < T - 150)
                            continue;
                        const f = from[i], jolt = t > T ? Math.sin((t - T) / 13) * 2.6 * Math.exp(-(t - T) / 60) : 0;
                        g.save();
                        g.globalAlpha = 1 - gone;
                        g.translate(mix(f.x, X, q), mix(f.y, y, q) + jolt);
                        g.rotate(mix(f.r, -.05, q));
                        g.scale(z, z * (q >= 1 ? Math.cos(spin * TAU) || .01 : 1));
                        steel(g, i, L, b);
                        g.restore();
                        if (t >= T)
                            did('c' + i, () => { const x = X + [-.3, -.27, 0, .2, .3][i] * L; burst(w, x, y, 12, 'gold', 260); burst(w, x, y, 6, 'arc', 160); S.move(me.el, [{ transform: 'none' }, { transform: `translate(${(f.x < X ? 3 : -3)}px, 2px)`, offset: .3 }, { transform: 'none' }], { duration: 90 }); });
                    }
                    const fire = over(t, [IN[4] + 20, RUN]);
                    if (fire > 0) {
                        g.save();
                        g.translate(X, y);
                        g.rotate(-.05);
                        g.scale(z, z * Math.cos(spin * TAU));
                        script(g, L, b, fire, 1 - gone);
                        g.restore();
                        if (fire < 1 && often(1.4))
                            F.spark(X + mix(-.19, .36, fire) * L, y, rnd(-60, 60), rnd(-90, 30), 'arc', { life: .3 });
                    }
                    if (t >= DOWN)
                        did('in', () => { press(S, me.el, 1.1); shove(S, me, { push: 7, far: 110, list: rest(w) }); dust(w, me.x, me.t + me.h, me.w, 12); for (let i = 22; i--;)
                            F.spark(me.x + rnd(-.5, .5) * me.w, me.y, rnd(-90, 90), rnd(-200, 60), 'arc', {}); });
                } };
        }), 1060],
    'gaze-of-two-minds': [timed((w) => {
            const { S, hi: g, me, k } = w, p = rival(w, 130 * k), it = { a: (null) }, way = crawl(me, p, 3), did = once(), OPEN = 430, SEE = 560, BLINK = 980, dir = Math.sign(me.x - p.x) || 1;
            return { ms: 1200, begin() { it.a = tinted(picture(p), '190, 130, 255', .24); }, step(t) {
                    const shut = t < SEE ? both(over(t, [0, 190])) * (1 - both(over(t, [SEE, SEE + 10]))) : 0, open = both(over(t, [SEE, SEE + 170])) * (1 - both(over(t, [BLINK - 130, BLINK]))), last = both(over(t, [BLINK, BLINK + 180]));
                    if (t < BLINK && t >= SEE - 2)
                        within(g, me, () => { g.fillStyle = '#1a0f2c'; g.fillRect(me.l, me.t, me.w, me.h); face(g, it.a, me, { x: Math.sin((t - SEE) / 110) * 5, sx: 1.12, sy: 1.12 }); g.fillStyle = 'rgba(150, 90, 230, .1)'; g.fillRect(me.l, me.t, me.w, me.h); });
                    lids(g, me, t < SEE ? shut : t < BLINK ? 1 - open : 1 - last);
                    const run = both(over(t, [170, OPEN])), off = over(t, [BLINK - 60, BLINK + 140]);
                    if (run > 0 && off < 1) {
                        const pts = (Array.from({ length: 25 }, (_, i) => { const u = mix(off, run, i / 24), [x, y] = way(u); return [x, y + Math.sin(u * 14 - t / 60) * 2]; }));
                        lay(g, () => poly(g, pts), [[7, 'rgba(160, 84, 230, .25)'], [2.6, '#8f56d8'], [1, '#f3e4ff']]);
                        for (let i = 0; i < 3; i++) {
                            const u = (t / 420 + i / 3) % 1;
                            if (t > OPEN && u > off) {
                                const [x, y] = way(1 - u);
                                g.beginPath();
                                g.arc(x, y, 2.6, 0, TAU);
                                g.fillStyle = '#fff';
                                g.fill();
                            }
                        }
                    }
                    const e = both(over(t, [OPEN - 30, OPEN + 140])) * (1 - both(over(t, [BLINK - 40, BLINK + 120]))), look = Math.sin((t - OPEN) / 130);
                    if (p !== me)
                        eye(g, p.x, p.y, Math.min(p.h * .52, 30), e * (Math.abs(t - 800) < 36 ? .2 : 1), look * .9 * dir, .25 * Math.sin(t / 170), undefined);
                    if (t >= OPEN - 20)
                        did('open', () => { if (p !== me)
                            press(S, p.el, .5); burst(w, p.x, p.y, 10, 'arc', 150); });
                    if (t >= 180)
                        did('shut', () => press(S, me.el, .25));
                    if (t >= SEE + 40)
                        did('see', () => burst(w, me.x, me.y, 8, 'arc', 140));
                } };
        }), 1200],
    'one-with-shadows': [timed((w) => {
            const { S, lo, hi: g, F, me, view: v, k } = w, up = me.t - v.t > 74 * k ? -1 : 1, side = me.x < v.x ? 1 : -1, cast = near(w, 260 * k).slice(0, 10).map((x) => x.p), DARKEN = 760, did = once(), y0 = me.y + up * (me.h / 2 + 30 * k);
            const fall = (p, x, y, len) => {
                const d = Math.hypot(p.x - x, p.y - y) || 1, dx = (p.x - x) / d * len, dy = (p.y - y) / d * len, c = ([[p.l + 4, p.t + 2], [p.l + p.w - 4, p.t + 2], [p.l + p.w - 4, p.t + p.h - 2], [p.l + 4, p.t + p.h - 2]]), all = [...c, ...c.map(([a, b]) => ([a + dx, b + dy]))].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
                const half = (l) => { const h = []; for (const q of l) {
                    while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (q[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (q[0] - h[h.length - 2][0]) <= 0)
                        h.pop();
                    h.push(q);
                } return h.slice(0, -1); };
                return [...half(all), ...half([...all].reverse())];
            };
            return { ms: 1000, step(t) {
                    const q = both(over(t, [0, DARKEN])), x = mix(side > 0 ? v.l - 70 : v.l + v.w + 70, side > 0 ? v.l + v.w + 90 : v.l - 90, q), sw = Math.sin(t / 95), y = y0 - Math.sin(q * Math.PI) * 14 + Math.abs(sw) * 3, lit = 1 - over(t, [DARKEN - 60, DARKEN]);
                    const away = Math.abs(x - me.x), a = .5 * over(t, [30, 160]) * (1 - over(t, [DARKEN + 20, 990]));
                    g.save();
                    g.beginPath();
                    g.rect(v.l, v.t, v.w, v.h);
                    for (const p of cast)
                        g.roundRect(p.l, p.t, p.w, p.h, 9);
                    g.clip('evenodd');
                    g.fillStyle = `rgba(7, 4, 15, ${a})`;
                    g.beginPath();
                    for (const p of cast) {
                        const h = fall(p, x, y, clamp(5 + Math.hypot(p.x - x, p.y - y) * mix(.14, .42, q), 5, 96 * k));
                        h.forEach(([X, Y], i) => (i ? g.lineTo(X, Y) : g.moveTo(X, Y)));
                        g.closePath();
                    }
                    g.fill();
                    g.restore();
                    const deep = both(over(t, [DARKEN * .62, DARKEN])) * (1 - both(over(t, [DARKEN + 20, 990])));
                    if (deep > 0) {
                        g.save();
                        g.globalAlpha = deep;
                        g.beginPath();
                        g.roundRect(me.l, me.t, me.w, me.h, 9);
                        g.fillStyle = 'rgba(8, 5, 17, .95)';
                        g.fill();
                        lay(g, () => { g.beginPath(); g.roundRect(me.l + 1, me.t + 1, me.w - 2, me.h - 2, 9); }, [[3.4, 'rgba(136, 112, 200, .22)'], [1.2, '#8d7cc0']]);
                        g.restore();
                    }
                    if (t < DARKEN + 20) {
                        F.light(g, x, y, 130 * k, .46 * lit, '255, 206, 122');
                        at(g, x, y - 26 * k, sw * .22, k, k, () => {
                            lay(g, () => { g.beginPath(); g.arc(0, 8, 9, Math.PI, TAU); }, [[3.2, DARK], [1.6, '#a88246']]);
                            g.beginPath();
                            g.moveTo(-9, 12);
                            g.lineTo(9, 12);
                            g.lineTo(6, 6);
                            g.lineTo(-6, 6);
                            g.closePath();
                            ink(g, '#8a6530', 1.5);
                            g.beginPath();
                            g.roundRect(-8, 12, 16, 22, 3);
                            ink(g, '#ffdf94', 1.6);
                            g.beginPath();
                            g.moveTo(0, 16);
                            g.quadraticCurveTo(6 + sw * 2, 25, 0, 31);
                            g.quadraticCurveTo(-6 + sw * 2, 25, 0, 16);
                            g.fillStyle = '#ff9836';
                            g.fill();
                            lay(g, () => { g.beginPath(); g.moveTo(-3, 12); g.lineTo(-3, 34); g.moveTo(3, 12); g.lineTo(3, 34); }, [[1.2, '#6d4c22']]);
                            g.beginPath();
                            g.roundRect(-10, 33, 20, 4.5, 2);
                            ink(g, '#8a6530', 1.5);
                        });
                    }
                    if (t >= DARKEN - 10)
                        did('in', () => { S.move(me.el, [{ transform: 'none' }, { transform: 'scale(.965, .93)', offset: .4 }, { transform: 'none' }], { duration: 300, easing: 'ease-in-out' }); });
                } };
        }), 1000],
    'cloak-of-flies': [timed((w) => {
            const { S, hi: g, me, view: v, k, f } = w, N = Math.round(84 * Math.min(1.6, f)), SIT = 760, img = flies(), did = once(), R = Math.hypot(v.w, v.h) * .6;
            const all = Array.from({ length: N }, (_, i) => { const a = hash(i) * TAU, s = hash(i + 40) * 230, big = mix(17, 27, hash(i + 80)) * k ** .5; return { a, s, big, w: mix(2.2, 3.6, hash(i + 9)) * (i % 5 ? 1 : -1), r: mix(.8, 1.5, hash(i + 60)), x: (hash(i + 3) - .5) * (me.w - 10), y: (hash(i + 17) - .5) * (me.h - 8), h: hash(i + 23) * TAU, px: 0, py: 0 }; });
            return { ms: 1120, step(t) {
                    const off = over(t, [SIT + 130, 1100]);
                    if (off >= 1)
                        return;
                    if (t > SIT - 330) {
                        const c = both(over(t, [SIT - 330, SIT - 40])) * (1 - off);
                        g.beginPath();
                        g.roundRect(me.l, me.t, me.w, me.h, 9);
                        g.fillStyle = `rgba(20, 26, 14, ${.7 * c})`;
                        g.fill();
                    }
                    for (const [i, m] of all.entries()) {
                        const q = both(over(t, [m.s, m.s + 330]));
                        if (t < m.s)
                            continue;
                        const sit = both(over(t, [SIT - 260 + m.s * .5, SIT - 90 + m.s * .5])), a = m.a + q * m.w + t / 330 * Math.sign(m.w), rx = mix(R, me.w * .62 * m.r, q), ry = mix(R, me.h * 1.15 * m.r, q);
                        const buzz = (1 - sit) * 4, x = mix(me.x + Math.cos(a) * rx, me.x + m.x, sit) + Math.sin(t / 23 + i) * buzz, y = mix(me.y + Math.sin(a) * ry, me.y + m.y, sit) + Math.cos(t / 19 + i * 2) * buzz, dx = x - m.px, dy = y - m.py, dir = sit > .95 ? m.h + Math.sin(t / 130 + i) * .3 : Math.atan2(dy, dx);
                        m.px = x;
                        m.py = y;
                        const s = m.big * (1 - inn(off, 2));
                        g.save();
                        g.translate(x, y);
                        g.rotate(dir);
                        g.drawImage(img[sit > .95 ? (hash(i + Math.floor(t / 90)) > .75 ? 1 : 0) : (Math.floor(t / 28) + i) % 2], -s / 2, -s / 2, s, s);
                        g.restore();
                    }
                    if (t >= 330)
                        did('shy', () => near(w, 150 * k).slice(0, 6).forEach(({ p, d }, i) => { const x = (p.x - me.x) / (d || 1), y = (p.y - me.y) / (d || 1); S.move(p.el, [{ transform: 'none' }, { transform: `translate(${x * 7}px, ${y * 7}px) rotate(${x * 1.6}deg)`, offset: .25 }, { transform: `translate(${x * 5}px, ${y * 5}px) rotate(${x}deg)`, offset: .75 }, { transform: 'none' }], { duration: 560, delay: i * 22, easing: 'ease-out' }); }));
                    if (t >= SIT - 40)
                        did('sit', () => S.move(me.el, [{ transform: 'none' }, ...Array.from({ length: 6 }, (_, i) => ({ transform: `translate(${i % 2 ? 1.4 : -1.4}px, ${i % 3 ? 1 : -1}px)` })), { transform: 'none' }], { duration: 230 }));
                } };
        }), 1120],
    'maddening-hex': [timed((w) => {
            const { S, F, lo, hi: g, me, k } = w, p = rival(w, 150 * k), HIT = 220, OPEN = 380, MAD = 460, did = once(), by = w.list.filter((q) => q.el !== me.el && q.el !== p.el && q.w > 60).map((q) => ({ q, d: Math.hypot(q.x - p.x, q.y - p.y) })).filter((x) => x.d < 190 * k).sort((a, b) => a.d - b.d).slice(0, 4);
            const R = clamp(p.h * .9, 34, 58) * k ** .5, tw = [1, -1, 1, -1];
            return { ms: 1050, begin() { S.move(me.el, [{ transform: 'none' }, { transform: 'scale(.93)', offset: .35 }, { transform: 'scale(1.05)', offset: .6 }, { transform: 'none' }], { duration: 170 }); }, step(t) {
                    const q = both(over(t, [60, HIT]));
                    if (t > 60 && t < HIT) {
                        for (let i = 0; i < 9; i++) {
                            const u = Math.max(0, q - i * .035), x = mix(me.x, p.x, u), y = mix(me.y, p.y, u) - Math.sin(u * Math.PI) * 34 * k;
                            g.beginPath();
                            g.arc(x, y, (5 - i * .5) * k ** .5, 0, TAU);
                            g.fillStyle = i ? `rgba(214, 90, 240, ${.5 - i * .05})` : '#fff';
                            g.fill();
                        }
                    }
                    const grow = both(over(t, [HIT, OPEN])) * (1 - both(over(t, [860, 1010]))), swirl = over(t, [OPEN, 860]);
                    if (grow > 0) {
                        F.light(lo, p.x, p.y, R * 2.4, .5 * grow, '200, 70, 240');
                        hexmark(g, p.x, p.y, R * mix(.6, 1, grow), grow, t / 260 + swirl * swirl * 5);
                        if (swirl > 0)
                            for (const m of [0, 1])
                                lay(g, () => { g.beginPath(); for (let i = 0; i <= 40; i++) {
                                    const u = i / 40, a = m * Math.PI + u * 7 - t / 90, r = u * R * mix(.4, 3, out(swirl));
                                    g.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * .62);
                                } }, [[5, `rgba(190, 60, 235, ${.26 * (1 - swirl)})`], [1.7, `rgba(255, 176, 250, ${.9 * (1 - swirl)})`]]);
                    }
                    if (t >= HIT)
                        did('hit', () => { if (p !== me)
                            press(S, p.el, .8); burst(w, p.x, p.y, 18, 'arc', 240); });
                    if (t >= MAD)
                        did('mad', () => { [{ q: p, d: 0 }, ...by].forEach(({ q: b, d }, i) => { if (b === me)
                            return; const s = tw[i % 4], T = d * .5, n = 5 + (i % 3); S.move(b.el, [{ transform: 'none', filter: 'none' }, ...Array.from({ length: n }, (_, j) => { const z = (1 - j / n) * (i ? .8 : 1.25), m = j % 2 ? -s : s; return { transform: `translate(${(m * 6 * z * hash(i * 9 + j)).toFixed(1)}px, ${((hash(i + j * 5) - .5) * 9 * z).toFixed(1)}px) rotate(${(m * 7 * z * (.5 + hash(j + i * 3))).toFixed(1)}deg) skewX(${(m * 6 * z * hash(j * 3 + i)).toFixed(1)}deg)`, filter: `brightness(${1 + .25 * z})` }; }), { transform: 'none', filter: 'none' }], { delay: T, duration: 460 }); S.when(MAD + T, () => burst(w, b.x, b.y, 12, 'arc', 210)); }); });
                } };
        }), 1050],
    'relentless-hex': [timed((w) => {
            const { S, F, hi: g, lo, me, view: v, k } = w, p = rival(w, 170 * k), it = stand(w), R = clamp(p.h * .85, 32, 54) * k ** .5, s = p.x >= me.x ? 1 : -1, T = { hook: 230, in: 420, out: 440, hit: 600, back: 780, home: 980 }, did = once(), H = me.h * .72;
            const gate0 = me.x + s * (me.w / 2 + 5), free = p.x - s * (p.w / 2 + me.w * .62), side = free - me.w * .4 > v.l && free + me.w * .4 < v.l + v.w, gx = side ? p.x - s * (p.w / 2 + me.w * 1.02) : clamp(p.x - me.w * .55, v.l + 12, v.l + v.w - 12), gy = side ? p.y : p.y + (p.y > v.y ? -1 : 1) * (p.h / 2 + me.h * .62), dir = side ? s : 1;
            const through = (x0, y, q, d, r = 0) => { g.save(); g.beginPath(); if (d > 0)
                g.rect(x0 - 2000, y - 200, 2000, 400);
            else
                g.rect(x0, y - 200, 2000, 400); g.clip(); const x = x0 - d * me.w * (.5 - q); face(g, it.img, me, { x: x - me.x, y: y - me.y, r, sy: 1 - .16 * Math.sin(q * Math.PI) }); g.restore(); };
            return { ms: T.home + 160, begin: () => it.take(), step(t) {
                    const mark = both(over(t, [0, 150])) * (1 - both(over(t, [T.hit + 60, T.back + 60])));
                    hexmark(g, p.x, p.y, R, mark, t / 300);
                    const run = out(over(t, [60, T.hook]), 1.5), pull = 1 - over(t, [T.hook + 20, T.in]);
                    if (run > 0 && pull > 0) {
                        const ax = gate0 - s * 8, sag = 20 * (1 - run) + 4;
                        chain(g, (Array.from({ length: 17 }, (_, i) => { const u = i / 16 * run; return [mix(p.x, ax, u), mix(p.y, me.y, u) + Math.sin(u * Math.PI) * sag + (t > T.hook ? Math.sin(t / 12 + i) * 1.4 : 0)]; })), 5 * k ** .5);
                    }
                    const g0 = both(over(t, [T.hook - 40, T.hook + 60])) * (1 - both(over(t, [T.in, T.in + 100]))) + both(over(t, [T.back + 10, T.back + 80])) * (1 - both(over(t, [T.home, T.home + 120]))), g1 = both(over(t, [T.in - 60, T.out + 20])) * (1 - both(over(t, [T.back, T.back + 110])));
                    slit(lo, gate0, me.y, H, g0);
                    slit(lo, gx, gy, H, g1);
                    if (t < T.hook + 20)
                        face(g, it.img, me, { x: s * 3 * over(t, [T.hook - 30, T.hook]) });
                    else if (t < T.in)
                        through(gate0, me.y, inn(over(t, [T.hook + 20, T.in]), 1.7), s);
                    else if (t >= T.out && t < T.back) {
                        const e = out(over(t, [T.out, T.out + 110]), 1.6), hit = inn(over(t, [T.out + 60, T.hit]), 1.6) * (1 - over(t, [T.hit, T.hit + 80])), go = inn(over(t, [T.hit + 80, T.back]), 1.7), q = 1 - e + go;
                        if (q > .01)
                            through(gx, gy, q, -dir, 0);
                        else {
                            shade(lo, me, gx + dir * me.w / 2 - me.x, gy - me.y, .3);
                            face(g, it.img, me, { x: gx + dir * me.w / 2 - me.x + (side ? dir * 14 * hit : 0), y: gy - me.y + (side ? 0 : (p.y > gy ? 1 : -1) * 14 * hit), sx: 1 + .05 * hit });
                        }
                    }
                    else if (t >= T.back + 40 && t < T.home)
                        through(gate0, me.y, 1 - out(over(t, [T.back + 40, T.home]), 1.5), s);
                    if (t >= T.hook)
                        did('hook', () => { burst(w, gate0, me.y, 12, 'arc', 200); });
                    if (t >= T.in)
                        did('in', () => burst(w, gate0, me.y, 14, 'arc', 230));
                    if (t >= T.out)
                        did('out', () => burst(w, gx, gy, 14, 'arc', 230));
                    if (t >= T.hit)
                        did('hit', () => { if (p !== me) {
                            tug(S, p.el, side ? s * 11 : 0, side ? 0 : (p.y > gy ? 9 : -9), 320, 3 * s);
                            shove(S, p, { push: 6, far: 100, list: rest(w, p) });
                        } burst(w, p.x, p.y, 20, 'arc', 260); crack(F, p.x, p.y, { n: 5, len: 40 * k, ms: 380, rgb: '236, 170, 255', w: 1.5 }); });
                    if (t >= T.home)
                        it.back(() => { press(S, me.el, .7); burst(w, gate0, me.y, 10, 'arc', 180); });
                } };
        }), 1140],
    'tomb-of-levistus': [timed((w) => {
            const { S, F, hi: g, me, view: v, k } = w, HIT = 640, END = 1050, did = once(), from = ([me.x < v.x ? v.l + v.w + 150 : v.l - 150, me.y - 120 * k]), tip = ([me.x + (me.x < v.x ? 1 : -1) * me.w * .3, me.y - me.h * .1]), a = Math.atan2(tip[1] - from[1], tip[0] - from[0]);
            const n = 11, rimp = Array.from({ length: n }, (_, i) => { const b = i / n * TAU - Math.PI / 2, c = Math.cos(b), s = Math.sin(b), d = 4 + 6 * hash(i + 2); return { o: ([Math.sign(c) * Math.abs(c) ** .42 * (me.w / 2 + d), Math.sign(s) * Math.abs(s) ** .42 * (me.h / 2 + d * .8)]), i: ([Math.sign(c) * Math.abs(c) ** .5 * me.w * mix(.26, .36, hash(i)), Math.sign(s) * Math.abs(s) ** .5 * me.h * mix(.14, .26, hash(i + 7))]), at: 30 + ((i * 5) % n) * 34 }; });
            return { ms: END, step(t) {
                    const melt = both(over(t, [HIT + 170, END - 20]));
                    if (melt >= 1)
                        return;
                    const jar = t > HIT ? Math.sin((t - HIT) / 11) * 2.4 * Math.exp(-(t - HIT) / 70) : 0;
                    g.save();
                    g.translate(me.x + jar, me.y);
                    g.globalAlpha = 1 - melt;
                    const cap = both(over(t, [330, 470]));
                    if (cap > 0) {
                        poly(g, rimp.map((r) => ([r.i[0], r.i[1]])), true);
                        const l = g.createLinearGradient(0, -me.h / 2, 0, me.h / 2);
                        l.addColorStop(0, `rgba(206, 242, 255, ${.5 * cap})`);
                        l.addColorStop(1, `rgba(96, 170, 214, ${.3 * cap})`);
                        g.fillStyle = l;
                        g.fill();
                    }
                    for (const [i, r] of rimp.entries()) {
                        const m = rimp[(i + 1) % n], q = out(over(t, [r.at, r.at + 110]), 1.8);
                        if (q <= 0)
                            continue;
                        const mid = ([(r.o[0] + m.o[0]) / 2, (r.o[1] + m.o[1]) / 2]), z = (p) => ([mix(mid[0], p[0], q), mix(mid[1] + 14 * (1 - q), p[1], q)]);
                        poly(g, [z(r.o), z(m.o), z(m.i), z(r.i)], true);
                        const s = hash(i + 31);
                        g.fillStyle = `rgba(${mix(92, 200, s) | 0}, ${mix(168, 236, s) | 0}, ${mix(216, 255, s) | 0}, ${mix(.62, .86, hash(i + 5))})`;
                        g.fill();
                        lay(g, () => poly(g, [z(r.o), z(m.o), z(m.i), z(r.i)], true), [[1.3, '#e9fbff']]);
                        if (t >= r.at + 90)
                            did('f' + i, () => { burst(w, me.x + mid[0], me.y + mid[1], 4, 'ice', 130); });
                    }
                    lay(g, () => { g.beginPath(); g.moveTo(-me.w * .3, -me.h * .22); g.lineTo(-me.w * .12, -me.h * .3); }, [[2.4, `rgba(255, 255, 255, ${.9 * cap})`]]);
                    const c = out(over(t, [HIT, HIT + 90]));
                    if (c > 0)
                        for (let i = 0; i < 6; i++) {
                            const b = i / 6 * TAU + hash(i), L = c * mix(.2, .44, hash(i + 3)) * me.w, x = tip[0] - me.x, y = tip[1] - me.y;
                            lay(g, () => { g.beginPath(); g.moveTo(x, y); for (let j = 1; j < 5; j++)
                                g.lineTo(clamp(x + Math.cos(b + (hash(i * 5 + j) - .5) * .9) * L * j / 4, -me.w / 2, me.w / 2), clamp(y + Math.sin(b + (hash(i * 7 + j) - .5) * .9) * L * j / 5, -me.h / 2, me.h / 2)); }, [[2.6, 'rgba(24, 74, 110, .55)'], [1.2, '#ffffff']]);
                        }
                    g.restore();
                    const fly = inn(over(t, [HIT - 190, HIT]), 1.4), back = over(t, [HIT, HIT + 330]);
                    if (fly > 0 && back < 1) {
                        const X = t < HIT ? mix(from[0], tip[0], fly) : tip[0] - Math.cos(a) * 150 * out(back) * k, Y = t < HIT ? mix(from[1], tip[1], fly) : tip[1] - Math.sin(a) * 60 * back - Math.sin(back * Math.PI) * 40 + inn(back) * 160;
                        g.save();
                        g.globalAlpha = 1 - over(back, [.7, 1]);
                        spear(g, X, Y, a + (t > HIT ? back * 7 * Math.sign(a > 1 || a < -1 ? 1 : -1) : 0), 104 * k ** .6);
                        g.restore();
                    }
                    if (t >= HIT)
                        did('hit', () => { for (let i = 18; i--;) {
                            const b = a + Math.PI + rnd(-1.2, 1.2), s = rnd(80, 300);
                            F.shard(tip[0], tip[1], Math.cos(b) * s, Math.sin(b) * s, rnd(2.5, 7), ['#e4f8ff', '#79bfe0', '#ffffff'], { life: rnd(.4, .7) });
                        } S.move(me.el, [{ transform: 'none' }, { transform: `translate(${(Math.cos(a) * 5).toFixed(1)}px, ${(Math.sin(a) * 4).toFixed(1)}px)`, offset: .25 }, { transform: 'none' }], { duration: 200 }); shove(S, me, { push: 6, far: 100, list: rest(w) }); });
                    if (t >= 440)
                        did('shut', () => { press(S, me.el, .4); dust(w, me.x, me.t + me.h + 4, me.w, 8); });
                } };
        }), 1050],
    'bond-of-the-talisman': [timed((w) => {
            const { S, hi: g, lo, me, view: v, k } = w, p = rival(w, 160 * k), it = stand(w), r = 20 * k ** .6, did = once(), T = { in: 340, out: 360, there: 520, back: 720, home: 920 }, ups = (q) => (q.t - v.t > r * 2 + 8 ? -1 : 1);
            const A = ([me.x, me.y + ups(me) * (me.h / 2 + r * .5)]), B = ([p.x, p.y + ups(p) * (p.h / 2 + r * .5)]), side = p.x + p.w / 2 + me.w * .5 < v.l + v.w ? 1 : -1, spot = ([clamp(p.x + side * p.w * .4, v.l + me.w * .42, v.l + v.w - me.w * .42), p.y + (p.y > v.y ? -1 : 1) * (p.h * .5 + me.h * .55)]);
            const swirl = (q, c, o, a) => { const z = 1 - inn(q, 1.3), b = q * 2.4 * a, x = o[0] - c[0], y = o[1] - c[1], m = 1 - both(q); face(g, it.img, me, { x: c[0] + (x * Math.cos(b) - y * Math.sin(b)) * m - me.x, y: c[1] + (x * Math.sin(b) + y * Math.cos(b)) * m - me.y, r: b * 70, sx: Math.max(.03, z), sy: Math.max(.03, z * (1 - .3 * Math.sin(q * Math.PI))) }); };
            return { ms: 1120, begin: () => it.take(), step(t) {
                    const on = out(over(t, [0, 150]), 2) * (1 - over(t, [T.home + 30, 1100])), sw = Math.sin(t / 90) * .2, la = swell(t, 90, T.in, T.in + 20, T.in + 160) + swell(t, T.back - 40, T.back + 40, T.home - 40, T.home + 80), lb = swell(t, T.out - 140, T.out, T.out + 90, T.there) + swell(t, T.there + 60, T.back, T.back, T.back + 120);
                    if (!it.home) {
                        if (t < 120)
                            face(g, it.img, me);
                        else if (t < T.in)
                            swirl(over(t, [120, T.in]), A, [me.x, me.y], 1);
                        else if (t >= T.out && t < T.there)
                            swirl(1 - over(t, [T.out, T.there]), B, spot, -1);
                        else if (t >= T.there && t < T.there + 60) {
                            shade(lo, me, spot[0] - me.x, spot[1] - me.y, .25);
                            face(g, it.img, me, { x: spot[0] - me.x, y: spot[1] - me.y });
                        }
                        else if (t >= T.there + 60 && t < T.back)
                            swirl(over(t, [T.there + 60, T.back]), B, spot, 1);
                        else if (t >= T.back + 20 && t < T.home)
                            swirl(1 - over(t, [T.back + 20, T.home]), A, [me.x, me.y], -1);
                    }
                    if (on > 0)
                        for (const [c, q, l] of ([[A, me, la], [B, p, lb]])) {
                            const s = q === me ? -1 : 1;
                            g.save();
                            g.globalAlpha = on;
                            lay(g, () => { g.beginPath(); g.moveTo(c[0] - r * 1.5, c[1] - r * 1.1); g.quadraticCurveTo(c[0], c[1] - r * 1.7, c[0], c[1] - r * .9); g.quadraticCurveTo(c[0], c[1] - r * 1.7, c[0] + r * 1.5, c[1] - r * 1.1); }, [[2.8, DARK], [1.4, '#e3b45e']]);
                            g.restore();
                            g.save();
                            g.globalAlpha = on;
                            locket(g, c[0], c[1], r * mix(.5, 1, on) * (1 + .14 * l), s, l, sw);
                            g.restore();
                        }
                    for (const [id, T0, c, q] of ([['a', T.in, A, me], ['b', T.out, B, p], ['c', T.back, B, p], ['d', T.back + 20, A, me]]))
                        if (t >= T0)
                            did(id, () => { burst(w, c[0], c[1], 14, 'heal', 210); if (q !== me)
                                press(S, q.el, .3); });
                    if (t >= T.there)
                        did('bump', () => { if (p !== me) {
                            tug(S, p.el, 0, spot[1] < p.y ? 7 : -7, 260, side * 2);
                            dust(w, spot[0], spot[1] + me.h / 2, me.w, 8);
                        } });
                    if (t >= T.home)
                        it.back(() => { press(S, me.el, .7); shove(S, me, { push: 5, far: 90, list: rest(w) }); });
                } };
        }), 1120],
    'gift-of-the-protectors': [timed((w) => {
            const { S, F, hi: g, me, k } = w, p = rival(w, 150 * k), did = once(), FALL = 260, LIT = 470, CATCH = 650, UP = 900, s = p.x >= me.x ? 1 : -1, drop = Math.min(26 * k, p.h * .55), way = crawl(me, { ...p, t: p.t + drop, y: p.y + drop }, 5);
            const pen = (u) => { const x = mix(-.36, .36, u) * me.w, z = me.h * .2; return ([me.x + x + Math.sin(u * 40) * 4, me.y + Math.sin(u * 26 + 1) * z * (1 - .5 * u) + Math.cos(u * 61) * 2]); };
            return { ms: 1200, begin() { if (p !== me)
                    ride(w, p.el, 40, UP + 120, (t) => { const f = inn(over(t, [40, FALL]), 2), b = t > FALL ? Math.abs(Math.sin((t - FALL) / 60)) * 4 * Math.exp(-(t - FALL) / 90) : 0, u = out(over(t, [CATCH, UP]), 1.7), hop = Math.sin(over(t, [CATCH, UP + 80]) * Math.PI) * 9, q = f * (1 - u); return { transform: pose(0, drop * q - b * (1 - u) - hop, s * 11 * q), filter: `brightness(${(1 - .5 * q).toFixed(2)}) saturate(${(1 - .7 * q).toFixed(2)})` }; }, 40); }, step(t) {
                    const page = both(over(t, [0, 160])) * (1 - both(over(t, [UP, 1160]))), wr = both(over(t, [60, 260])), lit = both(over(t, [FALL + 40, LIT]));
                    if (page > 0) {
                        g.save();
                        g.globalAlpha = page;
                        within(g, me, () => { const l = g.createLinearGradient(0, me.t, 0, me.t + me.h); l.addColorStop(0, '#efe0b8'); l.addColorStop(1, '#cdb27c'); g.fillStyle = l; g.fillRect(me.l, me.t, me.w, me.h); g.strokeStyle = 'rgba(122, 88, 44, .35)'; g.lineWidth = 1; g.beginPath(); for (let i = 1; i < 4; i++) {
                            g.moveTo(me.l + 10, me.t + me.h * i / 4);
                            g.lineTo(me.l + me.w - 10, me.t + me.h * i / 4);
                        } g.stroke(); F.light(g, me.x, me.y, me.w * .5, .55 * lit, '255, 196, 74'); });
                        const pts = Array.from({ length: Math.max(2, Math.round(90 * wr)) }, (_, i) => pen(i / 89));
                        lay(g, () => poly(g, pts), lit > 0 ? [[5, `rgba(255, 170, 40, ${.6 * lit})`], [2.4, '#5a2f0c'], [1.8 * lit + .01, '#ffe9a0']] : [[2.4, '#3a2412']]);
                        g.restore();
                    }
                    const run = both(over(t, [LIT - 40, CATCH])), off = both(over(t, [UP, 1120]));
                    if (run > 0 && off < 1) {
                        const under = (u) => { const lift = drop * (1 - out(over(t, [CATCH, UP]), 1.7)); return ([p.l + p.w * mix(s > 0 ? -.03 : 1.03, s > 0 ? 1.03 : -.03, u), p.t + p.h + 4 + lift + Math.sin(u * Math.PI) * 5]); };
                        const reach = both(over(t, [CATCH - 60, CATCH + 60])), line = (Array.from({ length: 22 }, (_, i) => { const u = mix(off, run, i / 21), [x, y] = way(u * .82), e = under(0), m = over(u, [.55, 1]); return [mix(x, e[0], both(m)), mix(y, e[1], both(m))]; }));
                        if (reach > 0)
                            for (let i = 0; i <= 14; i++)
                                if (i / 14 <= reach)
                                    line.push(under(i / 14));
                        g.save();
                        g.globalAlpha = 1 - off;
                        lay(g, () => poly(g, line), [[8, 'rgba(255, 176, 56, .28)'], [3.4, '#7a4310'], [2, '#ffd67a'], [.8, '#fffbe6']]);
                        g.restore();
                    }
                    if (t >= FALL)
                        did('fall', () => { dust(w, p.x, p.t + p.h + drop, p.w, 12); shove(S, p, { push: 5, far: 90, list: rest(w, p) }); });
                    if (t >= LIT)
                        did('lit', () => { press(S, me.el, .6); for (let i = 16; i--;) {
                            const [x, y] = pen(Math.random());
                            F.spark(x, y, rnd(-60, 60), rnd(-160, -20), 'gold', {});
                        } });
                    if (t >= CATCH)
                        did('catch', () => burst(w, p.x, p.t + p.h + drop, 18, 'gold', 230));
                    if (t >= UP)
                        did('up', () => { burst(w, p.x, p.y, 18, 'heal', 230); });
                } };
        }), 1200],
    'chain-master-shield': [timed((w) => {
            const { S, F, hi: g, lo, me, view: v, k } = w, up = me.t - v.t > 96 * k ? -1 : 1, s = me.x < v.x ? 1 : -1, z = 24 * k ** .8, did = once(), HIT = 640, END = 1180, X = clamp(me.x + s * me.w * .1, v.l + 70, v.l + v.w - 70), Y = me.y + up * (me.h / 2 + z * 1.5), SX = X + s * z * 2, R = z * 1.15, from = ([s > 0 ? v.l + v.w + 130 : v.l - 130, Y - 60 * k]), a = Math.atan2(Y - from[1], SX - from[0]);
            const hang = ([me.x - s * me.w * .28, me.y + up * me.h * .4]);
            return { ms: END, step(t) {
                    const come = out(over(t, [0, 300]), 1.7), go = inn(over(t, [HIT + 260, END - 20]), 1.8), jolt = t > HIT ? 12 * Math.exp(-(t - HIT) / 90) : 0, bob = Math.sin(t / 120) * 3, x = mix(mix(s > 0 ? v.l - 60 : v.l + v.w + 60, X - s * jolt, come), s > 0 ? v.l - 70 : v.l + v.w + 70, go), y = Y + bob - Math.sin(come * Math.PI) * 24 - 30 * go;
                    const flap = Math.sin(t / 34), weave = both(over(t, [300, 560])) * (1 - both(over(t, [HIT + 200, HIT + 380])));
                    shade(lo, { ...me, w: z * 1.4, h: z * .7 }, x - me.x, y + z - me.y, .35 * come * (1 - go));
                    const chainOn = 1 - over(t, [END - 330, END - 200]);
                    if (chainOn > 0) {
                        g.save();
                        g.globalAlpha = chainOn;
                        chain(g, (Array.from({ length: 12 }, (_, i) => { const u = i / 11; return [mix(hang[0], x - s * z * .2, u), mix(hang[1], y + z * .3, u) + Math.sin(u * Math.PI) * 12 * (1 - over(t, [HIT, HIT + 60]))]; })), 4.2 * k ** .5, ['#6b5a4a', '#e8d3a2']);
                        g.restore();
                    }
                    g.save();
                    g.translate(x, y);
                    imp(g, z, flap, s);
                    g.restore();
                    if (weave > 0) {
                        const cx = x + s * z * 1.9, rr = R * mix(.3, 1, weave);
                        g.save();
                        g.globalAlpha = Math.min(1, weave * 2);
                        F.light(lo, cx, y, R * 2, .35 * weave, '255, 206, 110');
                        for (const [q, n] of [[1, 1], [.62, -1], [.26, 1]])
                            chain(g, (Array.from({ length: Math.max(2, Math.round(26 * weave)) }, (_, i) => { const b = n * (i / 25 * TAU + (1 - weave) * 4); return [cx + Math.cos(b) * rr * q * .55, y + Math.sin(b) * rr * q]; })), 3.6 * k ** .5, ['#6b5a4a', '#ffe3a0']);
                        g.restore();
                    }
                    const fly = inn(over(t, [HIT - 180, HIT]), 1.3), back = over(t, [HIT, HIT + 300]), tip = SX + s * R * .5;
                    if (fly > 0 && back < 1) {
                        g.save();
                        g.globalAlpha = 1 - over(back, [.6, 1]);
                        spear(g, t < HIT ? mix(from[0], tip, fly) : tip + s * 90 * out(back), t < HIT ? mix(from[1], Y, fly) : Y - Math.sin(back * Math.PI) * 30 + inn(back) * 150, a + s * back * 6, 96 * k ** .6);
                        g.restore();
                    }
                    const slide = over(t, [HIT + 20, HIT + 170]);
                    if (slide > 0 && slide < 1) {
                        const X1 = mix(x, hang[0], slide), Y1 = mix(y, hang[1], slide);
                        F.light(g, X1, Y1, 26, .9, '255, 190, 90');
                        if (often(2))
                            F.spark(X1, Y1, rnd(-90, 90), rnd(-90, 90), 'gold', { life: .25 });
                    }
                    if (t >= HIT)
                        did('hit', () => { burst(w, tip, Y, 26, 'gold', 330); crack(F, SX, Y, { n: 5, len: 30 * k, ms: 300, rgb: '255, 230, 160', w: 1.4 }); });
                    if (t >= HIT + 170)
                        did('half', () => { S.move(me.el, [{ transform: 'none' }, { transform: `translate(${-s * 6}px, ${-up * 4}px) rotate(${-s * 1.6}deg)`, offset: .3 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); burst(w, hang[0], hang[1], 10, 'gold', 160); });
                } };
        }), 1180],
    'rebuke-of-the-talisman': [timed((w) => {
            const { S, F, lo, hi: g, me, view: v, k } = w, p = rival(w, 150 * k), r = 16 * k ** .6, HIT = 330, did = once(), up = me.t - v.t > r * 3.4 ? -1 : 1, dx = p.x - me.x, dy = p.y - me.y, L = Math.hypot(dx, dy) || 1, x = dx / L, y = dy / L, len = r * 2.1, X0 = me.x, Y0 = me.t - (up < 0 ? len * .5 : -me.h * .2), far = 40 * k;
            return { ms: 1050, begin() { if (p !== me)
                    ride(w, p.el, 60, 1000, (t) => { const a = Math.sin(over(t, [60, 190]) * Math.PI) * -6 + inn(over(t, [170, 250]), 2) * 16 * (1 - over(t, [HIT, HIT + 40])), f = out(over(t, [HIT, HIT + 150]), 2) * (1 - both(over(t, [620, 980]))); return { transform: pose(x * (-a + far * f), y * (-a + far * f), Math.sign(dx || 1) * 9 * f), filter: `brightness(${(1 + .5 * swell(t, HIT, HIT + 30, HIT + 90, HIT + 260)).toFixed(2)})` }; }, 48); }, step(t) {
                    const on = out(over(t, [0, 140]), 2) * (1 - over(t, [820, 1000])), sw = t < 250 ? Math.sin(t / 60) * .3 : Math.sign(dx || 1) * .9 * Math.cos((t - 250) / 85) * Math.exp(-(t - 250) / 320), lit = swell(t, 200, HIT, HIT + 120, 700), px = X0 + Math.sin(sw) * len, py = Y0 + Math.cos(sw) * len;
                    if (on > 0) {
                        g.save();
                        g.globalAlpha = on;
                        lay(g, () => { g.beginPath(); g.moveTo(X0 - r * .8, Y0 - 2); g.lineTo(px, py - r * .8); g.lineTo(X0 + r * .8, Y0 - 2); }, [[2.8, DARK], [1.4, '#e3b45e']]);
                        locket(g, px, py, r * on, 0, lit, -sw);
                        g.restore();
                    }
                    const q = out(over(t, [HIT, HIT + 230]), 1.4);
                    if (q > 0 && q < 1) {
                        const a = Math.atan2(p.y - py, p.x - px), R = q * (L + 60 * k);
                        F.light(lo, px, py, 90 * k, .5 * (1 - q), '236, 120, 220');
                        for (const [d, o] of [[0, 1], [14, .6], [26, .35]])
                            if (R > d)
                                lay(g, () => { g.beginPath(); for (let i = -10; i <= 10; i++) {
                                    const b = a + i / 10 * .5, z = R - d + Math.sin(i * 1.7 + t / 26) * 3;
                                    g.lineTo(px + Math.cos(b) * z, py + Math.sin(b) * z);
                                } }, [[8, `rgba(226, 80, 200, ${.26 * o * (1 - q)})`], [3, `rgba(255, 159, 220, ${o * (1 - q * .7)})`], [1.2, `rgba(255, 255, 255, ${o * (1 - q)})`]]);
                    }
                    if (t >= 240)
                        did('blow', () => { S.move(me.el, [{ transform: 'none' }, { transform: `translate(${(-x * 7).toFixed(1)}px, ${(-y * 5).toFixed(1)}px)`, offset: .3 }, { transform: 'none' }], { duration: 240, easing: 'ease-out' }); burst(w, me.x + x * me.w * .35, me.y + y * me.h * .4, 10, 'gold', 180); });
                    if (t >= HIT)
                        did('ring', () => { burst(w, px, py, 20, 'pink', 260); });
                    if (t >= HIT + 60)
                        did('hit', () => { burst(w, p.x, p.y, 20, 'pink', 280); shove(S, { x: p.x + x * far, y: p.y + y * far }, { push: 7, far: 90, list: rest(w, p) }); });
                } };
        }), 1050],
};
export const GAZE = {
    'ghostly-gaze': timed((w) => {
        const { S, F, lo, hi: g, me, view: v, k } = w, MS = 1050, open = 190, did = once(), base = Math.atan2(v.y - me.y, v.x - me.x), L = Math.hypot(v.w, v.h) * .8, all = near(w, L).map((x) => x.p).slice(0, 26).map((p, i) => ({ p, i, d: Math.atan2(Math.sin(Math.atan2(p.y - me.y, p.x - me.x) - base), Math.cos(Math.atan2(p.y - me.y, p.x - me.x) - base)), seen: 0 })), W = .42, e = Math.min(13, me.h * .27) * k ** .3;
        const far = Math.max(1, ...all.map((x) => Math.abs(x.d))) + W * .6;
        return { ms: MS, step(t, o) {
                const q = both(over(t, [open, MS - 60])), a = base + mix(-far, far, q), on = both(over(t, [open - 60, open + 60])) * (1 - both(over(t, [MS - 90, MS + 60]))), lid = out(over(t, [20, open]), 1.6) * (1 - both(over(t, [MS + 40, MS + 220])));
                if (on > 0) {
                    const c = lo.createRadialGradient(me.x, me.y, 0, me.x, me.y, L * .8);
                    c.addColorStop(0, `rgba(150, 236, 255, ${.5 * on})`);
                    c.addColorStop(.5, `rgba(120, 214, 240, ${.2 * on})`);
                    c.addColorStop(1, 'rgba(120, 214, 240, 0)');
                    lo.fillStyle = c;
                    for (const m of [1, .6]) {
                        lo.beginPath();
                        lo.moveTo(me.x, me.y);
                        lo.arc(me.x, me.y, L * .8, a - W * m, a + W * m);
                        lo.closePath();
                        lo.fill();
                    }
                }
                for (const x of all) {
                    const d = Math.abs(base + x.d - a), hit = on * clamp((W * 1.15 - d) / (W * .5));
                    x.seen = Math.max(hit, x.seen - .035);
                    glassy(g, x.p, x.i, x.seen);
                    if (hit > .8)
                        did('p' + x.i, () => { S.move(x.p.el, [{ transform: 'none' }, { transform: 'scale(.97)', offset: .4 }, { transform: 'none' }], { duration: 220 }); for (let i = 5; i--;)
                            F.spark(x.p.x + rnd(-.5, .5) * x.p.w, x.p.y + rnd(-.5, .5) * x.p.h, Math.cos(a) * 60, Math.sin(a) * 60, 'ice', { fall: 0, life: .4 }); });
                }
                if (lid > 0) {
                    const [cx, cy, z] = w.pull(me.x, me.y, o);
                    within(g, me, () => { g.fillStyle = `rgba(8, 28, 38, ${.62 * lid * (1 - z)})`; g.fillRect(me.l, me.t, me.w, me.h); });
                    for (const m of [-1, 1])
                        eye(g, cx + m * e * 1.9 * (1 - z), cy, e * (1 - z * .7), lid, Math.cos(a), Math.sin(a), ['#2f8fae', '#b8f6ff', '#ffffff']);
                }
                if (t >= MS)
                    did('home', () => { for (let i = 26; i--;)
                        F.spark(me.x + rnd(-.5, .5) * me.w, me.y + rnd(-.5, .5) * me.h, rnd(-60, 60), rnd(-60, 60), 'ice', { fall: 0, life: .6, to: { x: w.c.x, y: w.c.y, k: 60 } }); });
            } };
    }),
};
