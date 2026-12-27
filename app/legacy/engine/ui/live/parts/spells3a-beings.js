// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells3a-beings.js
import { mix } from '../kit.js';
import { limb } from '../../roll-fx/draw.js';
import { at, DARK, hash, ink, leaf, poly, TAU } from './druid-draw.js';
import { line } from './spells2a-draw.js';
export function feast(g, s) {
    const e = '#2b1510';
    g.beginPath();
    g.ellipse(0, -s * .06, s * .5, s * .11, 0, 0, TAU);
    let l = g.createLinearGradient(-s * .5, 0, s * .5, 0);
    l.addColorStop(0, '#8f98b4');
    l.addColorStop(.3, '#f2f5ff');
    l.addColorStop(.6, '#a9b2cc');
    l.addColorStop(1, '#6d7592');
    ink(g, l, 1.8, '#23253a');
    g.beginPath();
    g.ellipse(0, -s * .075, s * .4, s * .075, 0, 0, TAU);
    g.fillStyle = 'rgba(40, 44, 66, .4)';
    g.fill();
    for (const [x, r, c] of ([[-.36, 2.8, '#5f9a3c'], [-.2, 3.4, '#7ab94c'], [.3, -.3, '#6aa843'], [.16, .2, '#8cc95a']]))
        at(g, s * x, -s * .08, r, 1, 1, () => leaf(g, s * .17, c));
    l = g.createRadialGradient(-s * .1, -s * .34, s * .04, 0, -s * .2, s * .36);
    l.addColorStop(0, '#ffd98c');
    l.addColorStop(.4, '#dd8a35');
    l.addColorStop(1, '#8a3d14');
    for (const d of [-1, 1])
        at(g, d * s * .2, -s * .2, d * .95, 1, 1, () => { g.beginPath(); g.moveTo(-s * .07, 0); g.bezierCurveTo(-s * .13, -s * .12, -s * .05, -s * .2, 0, -s * .23); g.bezierCurveTo(s * .05, -s * .2, s * .13, -s * .12, s * .07, 0); g.closePath(); ink(g, '#c66f26', 1.7, e); g.beginPath(); g.roundRect(-s * .018, -s * .33, s * .036, s * .11, 2); ink(g, '#fff6e2', 1.3, e); g.beginPath(); g.arc(-s * .02, -s * .335, s * .027, 0, TAU); g.arc(s * .02, -s * .335, s * .027, 0, TAU); g.fillStyle = '#fff6e2'; g.fill(); });
    g.beginPath();
    g.moveTo(-s * .29, -s * .1);
    g.bezierCurveTo(-s * .33, -s * .34, -s * .13, -s * .46, 0, -s * .43);
    g.bezierCurveTo(s * .13, -s * .46, s * .33, -s * .34, s * .29, -s * .1);
    g.quadraticCurveTo(0, -s * .01, -s * .29, -s * .1);
    g.closePath();
    ink(g, l, 1.9, e);
    g.strokeStyle = 'rgba(110, 44, 14, .55)';
    g.lineWidth = 1.5;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(0, -s * .42);
    g.quadraticCurveTo(s * .015, -s * .25, 0, -s * .1);
    g.stroke();
    for (const d of [-1, 1]) {
        g.beginPath();
        g.moveTo(d * s * .25, -s * .14);
        g.quadraticCurveTo(d * s * .12, -s * .2, d * s * .08, -s * .3);
        g.stroke();
    }
    g.fillStyle = 'rgba(255, 250, 226, .85)';
    g.beginPath();
    g.ellipse(-s * .13, -s * .35, s * .06, s * .024, -.6, 0, TAU);
    g.fill();
    for (let i = 0; i < 9; i++) {
        const r = Math.floor(i / 3), x = s * (.33 + (i % 3 - 1) * .055 + (r % 2) * .025), y = -s * (.13 + r * .05);
        g.beginPath();
        g.arc(x, y, s * .034, 0, TAU);
        ink(g, '#8a55c4', 1, '#2f1648');
        g.fillStyle = 'rgba(255, 255, 255, .8)';
        g.beginPath();
        g.arc(x - s * .01, y - s * .012, s * .009, 0, TAU);
        g.fill();
    }
}
export const FEY = { fuming: ['#c2342f', '#ff9a5a', '#ffb03a', '255, 130, 70'], mirthful: ['#e05a9c', '#ffc4e4', '#ffe07a', '255, 170, 220'], tricksy: ['#5a3fb0', '#b99aff', '#6af0d0', '130, 240, 220'] };
export function fairy(g, s, dir, flap, bow, arm, c) {
    const e = '#2a1530';
    at(g, 0, 0, bow * .55 * dir, dir, 1, () => {
        for (const f of [-1, 1]) {
            const w = (.42 + .58 * Math.abs(Math.cos(flap))) * (f < 0 ? 1 : .55);
            at(g, -s * .04, -s * .1, 0, f * w, 1, () => { for (const [a, b, L] of [[-.8, -.05, .62], [.25, .9, .42]]) {
                g.beginPath();
                g.moveTo(0, 0);
                g.bezierCurveTo(Math.cos(a) * s * L, Math.sin(a) * s * L * 1.3, Math.cos(a * .6 + b * .4) * s * L * 1.5, Math.sin(a * .6 + b * .4) * s * L * 1.2, Math.cos(b) * s * L * .9, Math.sin(b) * s * L * .6);
                g.quadraticCurveTo(Math.cos(b) * s * L * .3, Math.sin(b) * s * L * .3, 0, 0);
                g.closePath();
                g.fillStyle = `rgba(${c[3]}, .42)`;
                g.fill();
                g.strokeStyle = `rgba(${c[3]}, .95)`;
                g.lineWidth = 1.3;
                g.stroke();
                g.beginPath();
                g.moveTo(0, 0);
                g.lineTo(Math.cos((a + b) / 2) * s * L * .8, Math.sin((a + b) / 2) * s * L * .8);
                g.lineWidth = .8;
                g.stroke();
            } });
        }
        for (const [x, b] of [[-.03, .12], [.04, .02]])
            limb(g, [[s * x, s * .16], [s * (x - b * .5), s * .34], [s * (x - b * 1.3), s * .5]], s * .085, ['#ffe2cc', '#fff6ee', e]);
        limb(g, [[-s * .05, -s * .13], [-s * .19, -s * (.02 + .16 * arm)], [-s * (.27 + .02 * arm), -s * (.0 + .42 * arm) + s * .08]], s * .07, ['#ffe2cc', '#fff6ee', e]);
        for (let i = 0; i < 5; i++)
            at(g, (i - 2) * s * .032, -s * .04, (i - 2) * -.3, 1, 1, () => { g.beginPath(); g.moveTo(-s * .035, 0); g.quadraticCurveTo(-s * .11, s * .16, 0, s * .29); g.quadraticCurveTo(s * .11, s * .16, s * .035, 0); g.closePath(); ink(g, i % 2 ? c[1] : c[0], 1.2, e); });
        g.beginPath();
        g.moveTo(-s * .065, -s * .17);
        g.quadraticCurveTo(0, -s * .2, s * .065, -s * .17);
        g.lineTo(s * .05, s * .02);
        g.lineTo(-s * .05, s * .02);
        g.closePath();
        ink(g, c[0], 1.3, e);
        limb(g, [[s * .05, -s * .13], [s * .17, -s * (.03 - .1 * bow)], [s * .2, -s * (-.08 + .05 * bow)]], s * .07, ['#ffe2cc', '#fff6ee', e]);
        at(g, s * .01, -s * .31, 0, 1, 1, () => {
            g.beginPath();
            g.moveTo(s * .13, -s * .06);
            g.bezierCurveTo(s * .1, -s * .25, -s * .2, -s * .24, -s * .19, -s * .02);
            g.bezierCurveTo(-s * .24, s * .08, -s * .2, s * .17, -s * .1, s * .15);
            g.quadraticCurveTo(-s * .06, s * .04, 0, s * .06);
            g.closePath();
            ink(g, c[2], 1.4, e);
            g.beginPath();
            g.ellipse(s * .02, s * .01, s * .115, s * .12, 0, 0, TAU);
            ink(g, '#ffe9d8', 1.4, e);
            poly(g, [[-s * .09, -s * .01], [-s * .23, -s * .08], [-s * .08, s * .05]], true);
            ink(g, '#ffe9d8', 1.2, e);
            g.beginPath();
            g.moveTo(s * .13, -s * .05);
            g.quadraticCurveTo(s * .04, -s * .07, -s * .06, -s * .01);
            g.quadraticCurveTo(-s * .06, -s * .15, s * .04, -s * .15);
            g.quadraticCurveTo(s * .12, -s * .13, s * .13, -s * .05);
            ink(g, c[2], 1, e);
            g.fillStyle = e;
            for (const x of [.005, .08]) {
                g.beginPath();
                g.ellipse(s * x, s * .02, s * .015, s * .026, 0, 0, TAU);
                g.fill();
            }
            g.strokeStyle = '#c2506e';
            g.lineWidth = 1.2;
            g.beginPath();
            if (c === FEY.fuming)
                g.arc(s * .045, s * .095, s * .022, Math.PI * 1.15, TAU * .92);
            else
                g.arc(s * .045, s * .058, s * .028, .25, Math.PI - .25);
            g.stroke();
            if (c === FEY.fuming) {
                g.strokeStyle = e;
                g.beginPath();
                g.moveTo(-s * .02, -s * .035);
                g.lineTo(s * .03, -s * .012);
                g.moveTo(s * .11, -s * .035);
                g.lineTo(s * .065, -s * .012);
                g.stroke();
            }
        });
    });
}
export function chatFlower(g, h, kind, open, mouth, lean, blink) {
    if (open <= .02)
        return;
    const H = h * open, x = lean * H, y = -H, r = h * .27 * Math.min(1, open * 1.2), stem = ([]);
    for (let i = 0; i <= 8; i++) {
        const q = i / 8;
        stem.push([x * q * q + Math.sin(q * 5) * h * .03, y * q]);
    }
    line(g, stem, [[h * .1, '#1d3a1c'], [h * .062, '#5aa03c'], [h * .02, '#b4e07a']]);
    for (const [i, d] of [[3, 1], [5, -1]])
        at(g, stem[i][0], stem[i][1], d > 0 ? -.35 : Math.PI + .35, open, open, () => leaf(g, h * .26, '#6fb548'));
    const [n, L, b, col, edge, core] = ([[13, 1.05, .19, '#fffdf4', '#8d8566', '#ffd23f'], [16, 1.1, .2, '#ffbe2e', '#8a4f0e', '#a5622a'], [7, 1, .34, '#7f8cf5', '#2b2f7c', '#c9d2ff'], [6, 1.08, .5, '#f0533f', '#7a1c1a', '#ffd9b8']][kind]);
    at(g, x, y, lean * .55, 1, 1, () => {
        for (let i = 0; i < n; i++)
            at(g, 0, 0, i / n * TAU + .15, 1, 1, () => { g.beginPath(); g.ellipse(0, -r * L * .72, r * b, r * L * .5, 0, 0, TAU); ink(g, col, 1.1, edge); });
        g.beginPath();
        g.arc(0, 0, r * .62, 0, TAU);
        ink(g, core, 1.4, edge);
        const E = kind === 1 ? '#fff4d8' : '#2a1c26';
        for (const s of [-1, 1]) {
            g.fillStyle = E;
            g.beginPath();
            g.ellipse(s * r * .24 + lean * r * .16, -r * .14, r * .085, r * .13 * (1 - blink) + r * .012, 0, 0, TAU);
            g.fill();
        }
        g.beginPath();
        g.ellipse(lean * r * .16, r * .2, r * mix(.2, .15, mouth), r * mix(.035, .19, mouth), 0, 0, TAU);
        g.fillStyle = kind === 1 ? '#4a1c12' : '#7a2038';
        g.fill();
    });
}
export function jewel(g, r, turn) {
    const n = 8, pt = (i, R, y) => { const a = i / n * TAU + turn; return ([Math.cos(a) * R, y + Math.sin(a) * R * .24, Math.sin(a)]); }, top = Array.from({ length: n }, (_, i) => pt(i, r * .56, -r * .56)), belt = Array.from({ length: n }, (_, i) => pt(i + .5, r, -r * .16)), C = ['#8b0f3e', '#c41d58', '#ef4c84', '#ff9dbf', '#ffe3ee'];
    const f = [];
    for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, h = (n + i - 1) % n;
        f.push({ z: belt[i][2], p: [belt[i], belt[j], [0, r * 1.04, 0]], c: .5 + .5 * Math.cos((i + .9) / n * TAU + turn + 1.9) }, { z: belt[i][2] + .02, p: [top[i], top[j], belt[i]], c: .5 + .5 * Math.cos((i + .5) / n * TAU + turn + 2.6) }, { z: belt[h][2] + .02, p: [belt[h], belt[i], top[i]], c: .5 + .5 * Math.sin((i + .2) / n * TAU + turn) });
    }
    const shade = (q) => C[Math.max(0, Math.min(4, Math.floor(q * 4.99)))];
    g.lineJoin = 'round';
    for (const x of f.filter((x) => x.z > -.25).sort((a, b) => a.z - b.z)) {
        g.beginPath();
        for (const [X, Y] of x.p)
            g.lineTo(X, Y);
        g.closePath();
        g.fillStyle = shade(x.c);
        g.fill();
        g.strokeStyle = 'rgba(255, 214, 230, .55)';
        g.lineWidth = .9;
        g.stroke();
    }
    g.beginPath();
    for (const [X, Y] of top)
        g.lineTo(X, Y);
    g.closePath();
    g.fillStyle = '#ffc4d8';
    g.fill();
    g.strokeStyle = '#fff';
    g.lineWidth = 1.1;
    g.stroke();
    g.strokeStyle = '#3f0620';
    g.lineWidth = 1.7;
    const o = [...belt].sort((a, b) => a[0] - b[0]), L = o[0], R = o[n - 1];
    g.beginPath();
    g.moveTo(L[0], L[1]);
    g.lineTo(0, r * 1.04);
    g.lineTo(R[0], R[1]);
    g.stroke();
}
export function glassEye(g, r, lx, ly, lid) {
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    let l = g.createRadialGradient(-r * .3, -r * .4, r * .1, 0, 0, r);
    l.addColorStop(0, '#ffffff');
    l.addColorStop(.7, '#d9e6f7');
    l.addColorStop(1, '#8fa6cc');
    ink(g, l, 1.7, '#1a2140');
    g.save();
    g.beginPath();
    g.arc(0, 0, r * .95, 0, TAU);
    g.clip();
    const X = lx * r * .4, Y = ly * r * .4;
    g.beginPath();
    g.ellipse(X, Y, r * .52 * (1 - Math.abs(lx) * .2), r * .52 * (1 - Math.abs(ly) * .2), 0, 0, TAU);
    l = g.createRadialGradient(X, Y, r * .1, X, Y, r * .52);
    l.addColorStop(0, '#ffe9a0');
    l.addColorStop(.6, '#e89a2e');
    l.addColorStop(1, '#8a4410');
    ink(g, l, 1.3, '#3a1c0a');
    g.beginPath();
    g.arc(X, Y, r * .23, 0, TAU);
    g.fillStyle = '#130d18';
    g.fill();
    if (lid > 0) {
        g.fillStyle = '#6b7fb8';
        g.fillRect(-r, -r, r * 2, r * lid);
        g.fillRect(-r, r * (1 - lid), r * 2, r * lid);
    }
    g.restore();
    g.fillStyle = 'rgba(255, 255, 255, .95)';
    g.beginPath();
    g.ellipse(-r * .36, -r * .46, r * .2, r * .13, -.6, 0, TAU);
    g.fill();
}
export function badEgg(g, r, half) {
    const e = '#2c3012', zig = [[-1, .05], [-.6, -.18], [-.25, .14], [.1, -.16], [.45, .16], [.75, -.1], [1, .05]];
    g.save();
    if (half) {
        g.beginPath();
        for (const [x, y] of zig)
            g.lineTo(x * r * 1.1, y * r);
        g.lineTo(r * 1.4, half * r * 2);
        g.lineTo(-r * 1.4, half * r * 2);
        g.closePath();
        g.clip();
    }
    g.beginPath();
    g.moveTo(0, -r * 1.28);
    g.bezierCurveTo(r * .72, -r * 1.24, r * 1.02, -r * .2, r * .94, r * .22);
    g.bezierCurveTo(r * .82, r * .98, -r * .82, r * .98, -r * .94, r * .22);
    g.bezierCurveTo(-r * 1.02, -r * .2, -r * .72, -r * 1.24, 0, -r * 1.28);
    g.closePath();
    const l = g.createRadialGradient(-r * .3, -r * .5, r * .1, 0, 0, r * 1.3);
    l.addColorStop(0, '#f2f3c4');
    l.addColorStop(.6, '#b7bd6a');
    l.addColorStop(1, '#6d7a34');
    ink(g, l, 1.7, e);
    g.fillStyle = 'rgba(74, 92, 34, .75)';
    for (let i = 0; i < 6; i++) {
        g.beginPath();
        g.ellipse((hash(i) - .5) * r * 1.3, (hash(i + 9) - .55) * r * 1.6, r * (.06 + .09 * hash(i + 4)), r * (.05 + .07 * hash(i + 6)), 0, 0, TAU);
        g.fill();
    }
    g.restore();
    if (half) {
        g.beginPath();
        for (const [x, y] of zig)
            g.lineTo(x * r * .95, y * r);
        g.strokeStyle = e;
        g.lineWidth = 1.7;
        g.stroke();
    }
}
export function meteor(g, r, a, s) {
    at(g, 0, 0, a, 1, 1, () => {
        g.beginPath();
        for (let i = 0; i < 9; i++) {
            const b = i / 9 * TAU, z = r * mix(.82, 1.14, hash(i + s));
            g.lineTo(Math.cos(b) * z, Math.sin(b) * z);
        }
        g.closePath();
        const l = g.createRadialGradient(0, 0, r * .1, 0, 0, r * 1.1);
        l.addColorStop(0, '#fff2b0');
        l.addColorStop(.35, '#ff9a34');
        l.addColorStop(.75, '#b8330f');
        l.addColorStop(1, '#4a1410');
        ink(g, l, 1.5, '#2a0c0a');
        g.save();
        g.clip();
        g.fillStyle = '#3d1a18';
        for (const [x, y, z] of [[-.5, -.42, .5], [.42, -.55, .46], [.6, .3, .44], [-.05, .66, .48], [-.68, .34, .4]]) {
            g.beginPath();
            for (let j = 0; j < 7; j++) {
                const c = j / 7 * TAU + s, q = r * z * mix(.72, 1.1, hash(j + s + x * 9));
                g.lineTo(x * r + Math.cos(c) * q, y * r + Math.sin(c) * q);
            }
            g.closePath();
            g.fill();
        }
        g.fillStyle = 'rgba(255, 190, 110, .35)';
        g.beginPath();
        g.ellipse(-r * .5, -r * .6, r * .28, r * .14, -.7, 0, TAU);
        g.fill();
        g.restore();
    });
}
export function envelope(g, s, flap, c) {
    const w = s, h = s * .62, e = '#3a2a22';
    if (flap > .5) {
        poly(g, [[-w / 2, -h / 2], [0, -h / 2 - h * .62 * (flap * 2 - 1)], [w / 2, -h / 2]], true);
        ink(g, c[1], 1.3, e);
    }
    g.beginPath();
    g.roundRect(-w / 2, -h / 2, w, h, s * .035);
    ink(g, c[0], 1.6, e);
    g.strokeStyle = 'rgba(90, 66, 50, .6)';
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(-w / 2, h / 2);
    g.lineTo(0, h * .04);
    g.lineTo(w / 2, h / 2);
    g.stroke();
    if (flap <= .5) {
        poly(g, [[-w / 2, -h / 2], [0, -h / 2 + h * .62 * (1 - flap * 2)], [w / 2, -h / 2]], true);
        ink(g, c[1], 1.4, e);
        if (flap < .1) {
            g.beginPath();
            for (let i = 0; i < 12; i++) {
                const a = i / 12 * TAU, r = s * .1 * (1 + .1 * (i % 2));
                g.lineTo(Math.cos(a) * r, h * .1 + Math.sin(a) * r);
            }
            g.closePath();
            ink(g, c[2], 1.2, e);
            g.fillStyle = 'rgba(255, 255, 255, .5)';
            g.beginPath();
            g.arc(-s * .025, h * .1 - s * .03, s * .025, 0, TAU);
            g.fill();
        }
    }
}
export { DARK };
