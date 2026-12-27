// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/cleric2-mage.js
import { both, inn, mix, out, part, press, rnd } from '../kit.js';
import { foe, round } from '../holds/first.js';
import { calm } from './calm.js';
import { often, timed, times } from './circle1-draw.js';
import { cards, dust, go, hump, on, roomy } from './spells3a-kit.js';
import { d20, jolt, spring } from './fighter-draw.js';
import { fan, hop01, lift, over, thump } from './fighter-kit.js';
import { arcAt, at, clamp, cracks, DARK, ink, links, memory, nightView, piece, poly, ring, same, shell, shutter, sole, stood, stool, TAU, WARD } from './cleric2-draw.js';
export const projectedWard = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 150), PEEL = [60, 260], FLY = [200, 620], HIT = 900, FALL = 1010, END = 1560, a = Math.atan2(p.y + 50, p.x + 50), C = Math.cos(a), N = Math.sin(a), D = Math.hypot(p.x + 60, p.y + 60), hx = -p.w * .16, hy = -p.h * .3;
    let on1 = false, hit = false, fell = false;
    const chips = Array.from({ length: 26 }, (_, i) => ({ x: (same(i) - .5) * p.w, y: (same(i + 30) - .5) * p.h, r: (4 + 8 * same(i + 50)) * k, vx: (same(i + 70) - .4) * 260, vy: -70 - 170 * same(i + 90), s: (same(i + 12) - .5) * 16, n: 3 + (i % 3), z: same(i + 21) * 6 }));
    return { ms: END - 60, begin() { go(w, me, 0, 420, (t) => { const h = hump(t, 0, 300); return { x: -5 * h * Math.sign(p.x - me.x || 1), sx: 1 + .03 * h, sy: 1 - .04 * h }; }); if (p.el !== me.el)
            go(w, p, FLY[1] - 20, END, (t) => { const c = jolt(t, FLY[1], 70, 24), h = jolt(t, HIT, 90, 26); return { x: C * 4 * h, y: N * 4 * h, sx: 1 - .03 * c, sy: 1 - .03 * c }; }, 50); }, step(t) {
            if (t < FALL) {
                const q = both(over(t, FLY)), off = over(t, PEEL), [x, y] = arcAt([me.x, me.y], [p.x, p.y], 44 * k, q), wob = (off * (1 - q) + .5 * hump(q, 0, 1)) + .9 * Math.abs(jolt(t, FLY[1], 110, 40)), W = mix(me.w, p.w, q) + 9 * k, H = mix(me.h, p.h, q) + 9 * k, h = jolt(t, HIT, 80, 22);
                at(g, x + (t > HIT ? C * 4 * h : 0), y - 7 * k * off * (1 - q) + (t > HIT ? N * 4 * h : 0), .1 * Math.sin(q * Math.PI) * Math.sign(p.x - me.x || 1), 1 + .05 * hump(q, 0, 1), 1 - .05 * hump(q, 0, 1), () => { shell(g, W, H, t < 200 ? 1 - part(t, 40, 200) * .5 : t > HIT ? 1 : .5 - .3 * part(t, FLY[1], HIT), part(t, 0, 90), wob); if (t >= HIT) {
                    g.beginPath();
                    g.roundRect(-W / 2, -H / 2, W, H, 10);
                    g.clip();
                    cracks(g, hx, hy, p.w * .95, part(t, HIT, HIT + 80), '#ffffff', 9);
                } });
                if (t < FLY[0] + 100 && often(1.2)) {
                    const [X, Y, nx, ny] = round(me, rnd(0, 1), 2);
                    F.spark(X, Y, nx * 60, ny * 60, 'mana', { life: .3, fall: 0 });
                }
            }
            if (!on1 && t >= FLY[1]) {
                on1 = true;
                for (let i = 16; i--;) {
                    const [X, Y, nx, ny] = round(p, rnd(0, 1), 3);
                    F.spark(X, Y, nx * rnd(30, 140), ny * rnd(30, 140), 'mana', { life: rnd(.2, .4), fall: 0 });
                }
            }
            if (t > HIT - 240 && t < HIT + 90) {
                const q = inn(part(t, HIT - 240, HIT), 1.4), al = 1 - part(t, HIT, HIT + 90), X = p.x + hx, Y = p.y + hy;
                g.lineCap = 'round';
                for (let i = 9; i >= 0; i--) {
                    const u0 = Math.max(0, q - i * .05), u1 = Math.max(0, q - (i + 1) * .05);
                    g.beginPath();
                    g.moveTo(X - C * D * (1 - u0), Y - N * D * (1 - u0));
                    g.lineTo(X - C * D * (1 - u1), Y - N * D * (1 - u1));
                    g.strokeStyle = `rgba(255, ${214 - i * 13}, ${178 - i * 15}, ${.85 * al * (1 - i / 10)})`;
                    g.lineWidth = (10 - i * .9) * k;
                    g.stroke();
                }
            }
            if (!hit && t >= HIT) {
                hit = true;
                thump(w, p, 8, me);
                fan(w, p.x + hx, p.y + hy, a + Math.PI, 1.2, 26, 420);
            }
            if (t >= FALL) {
                if (!fell) {
                    fell = true;
                    for (let i = 18; i--;)
                        F.spark(p.x + rnd(-.5, .5) * p.w, p.y + rnd(-.5, .5) * p.h, rnd(-150, 150), rnd(-200, 40), 'mana', { life: rnd(.25, .5) });
                }
                const s = (t - FALL) / 1000;
                for (const c of chips) {
                    const y = p.y + c.y + c.vy * s + 1150 * s * s, z = 1 - part(s, .3, .52);
                    if (z <= 0)
                        continue;
                    at(g, p.x + c.x + c.vx * s, y, c.z + c.s * s, z, z * (.45 + .55 * Math.abs(Math.cos(c.z + s * 9))), () => { poly(g, Array.from({ length: c.n }, (_, i) => { const b = i / c.n * TAU, r = c.r * (.7 + .5 * same(i + c.z)); return [Math.cos(b) * r, Math.sin(b) * r]; }), true); g.fillStyle = 'rgba(170, 216, 255, .55)'; g.fill(); g.strokeStyle = WARD[0]; g.lineWidth = 1.3; g.lineJoin = 'round'; g.stroke(); });
                }
            }
        } };
});
const CALL = ['#eafff4', '#37b98a'];
export const minorConjuration = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, y0 = me.y + me.h * .22, h = Math.min(74 * k, y0 - v.t - 16), rx = h * .82, ry = rx * .3, DRAW = [60, 460], UP = [500, 1100], SNAP = 1140, LAND = 1260, IN = [1720, 1980], END = 2080;
    let snap = false, land = false, gone = false;
    return { ms: END - 60, begin() { press(S, me.el, .4); go(w, me, LAND - 20, END, (t) => { const j = jolt(t, LAND, 70, 26), q = hop01(t, IN), z = jolt(t, IN[1], 70, 26); return { y: 4 * Math.abs(j) + 6 * q, sy: 1 - .05 * Math.abs(j) - .06 * q + .03 * z }; }); }, step(t) {
            const rise = both(over(t, UP)), y = y0 - rise * h * 1.06, turn = t / 640, ringOn = t < SNAP + 160, lift1 = 9 * k * (1 - inn(part(t, SNAP, LAND), 2)) * part(t, UP[0], UP[0] + 100), sink = inn(over(t, IN), 1.7), q = over(t, DRAW), al = 1 - part(t, SNAP, SNAP + 150), r = 1 + .5 * out(part(t, SNAP, SNAP + 160));
            if (t < IN[1])
                F.light(g, me.x, y0 - h * .4, h * 1.7, .34 * part(t, DRAW[0], UP[0]) * (1 - over(t, IN)), '120, 235, 186');
            if (ringOn)
                at(g, me.x, y, 0, r, r, () => { g.globalAlpha = al; ring(g, rx, ry, turn, q, CALL, rise > 0 ? -1 : 0); });
            if (t > UP[0] && t < IN[1]) {
                const wob = .06 * jolt(t, LAND, 190, 42);
                g.save();
                if (rise < 1) {
                    g.beginPath();
                    g.ellipse(me.x, y, rx, ry, 0, 0, Math.PI);
                    g.lineTo(me.x - rx - 40, y);
                    g.lineTo(me.x - rx - 40, y0 + 60);
                    g.lineTo(me.x + rx + 40, y0 + 60);
                    g.lineTo(me.x + rx + 40, y);
                    g.closePath();
                    g.clip();
                }
                g.beginPath();
                g.rect(-50, -300, S.w + 100, y0 + 300 + ry * .4);
                g.clip();
                at(g, me.x, y0 - lift1 + sink * h * 1.1, wob, 1, 1, () => stool(g, h * .92));
                g.restore();
                if (rise < 1) {
                    F.light(g, me.x, y + 4, rx * .8, .8, '190, 255, 226');
                    for (let i = times(2.4); i--;) {
                        const b = rnd(0, TAU);
                        F.spark(me.x + Math.cos(b) * rx * .6, y + Math.sin(b) * ry * .6, rnd(-40, 40), rnd(-30, 90), 'heal', { ramp: [[.3, '#ffffff'], [.7, '#9ff2cc'], [1, '#37b98a']], life: rnd(.2, .45), fall: 60 });
                    }
                }
            }
            if (ringOn)
                at(g, me.x, y, 0, r, r, () => { g.globalAlpha = al; ring(g, rx, ry, turn, q, CALL, rise > 0 ? 1 : 0); });
            if (q > 0 && q < 1) {
                const b = q * TAU;
                F.light(g, me.x + Math.cos(b) * rx, y0 + Math.sin(b) * ry, 18 * k, .9, '210, 255, 234');
            }
            if (!snap && t >= SNAP) {
                snap = true;
                for (let i = 24; i--;) {
                    const b = i / 24 * TAU;
                    F.spark(me.x + Math.cos(b) * rx, y + Math.sin(b) * ry, Math.cos(b) * rnd(80, 260), Math.sin(b) * rnd(40, 130), 'heal', { ramp: [[.3, '#ffffff'], [1, '#37b98a']], life: rnd(.2, .5), fall: 0 });
                }
            }
            if (!land && t >= LAND) {
                land = true;
                thump(w, me, 7);
                dust(w, me.x, y0, h * .5, 14);
            }
            if (!gone && t >= IN[1]) {
                gone = true;
                for (let i = 14; i--;) {
                    const [X, Y, nx, ny] = round(me, rnd(0, 1), 1);
                    F.spark(X, Y, nx * rnd(40, 160), ny * rnd(40, 160), 'heal', { ramp: [[.3, '#ffffff'], [1, '#37b98a']], life: rnd(.2, .45), fall: 0 });
                }
            }
        } };
});
const PALE = ['#ffffff', '#cfd6f4', '#9aa4d4', '#5b659c'], REAL = ['#6d7fe0', '#3b4aa6', '#262f78', '#ffe2a0'];
const hops = (pts, H) => (u) => { const n = pts.length - 1, z = Math.min(n - 1e-4, clamp(u) * n), i = Math.floor(z), q = z - i, h = H * (1 - i / n) ** 1.2; return { x: mix(pts[i][0], pts[i + 1][0], q), y: mix(pts[i][1], pts[i + 1][1], q) - 4 * h * q * (1 - q), r: (1 - u) * -9 }; };
export const portentSelf = timed((w) => {
    const { S, F, hi: g, me, k, opts } = w, R = Math.min(me.h * .56, 25 * k), n = String((opts === null || opts === void 0 ? void 0 : opts.v) || 20), side = me.x > S.w / 2 ? 1 : -1, x0 = side > 0 ? S.w + 40 : -40, GHOST = [40, 700], RUN = [860, 1480], IN = [1820, 2000], END = 2100, way = hops([[x0, me.y - 40 * k], [mix(x0, me.x, .42), me.y + me.h * .2], [mix(x0, me.x, .76), me.y + me.h * .12], [me.x, me.y]], 70 * k), marks = [.16, .32, .48, .64, .8, .92];
    let met = -1, set = false, gone = false;
    return { ms: END - 60, begin() { press(S, me.el, .3); go(w, me, RUN[1], END, (t) => { const h = jolt(t, RUN[1], 80, 26), q = hop01(t, IN); return { y: 5 * Math.abs(h) + 5 * q, sy: 1 - .05 * Math.abs(h) - .04 * q }; }); }, step(t) {
            const q = 1 - (1 - over(t, GHOST)) ** 1.25, z = 1 - (1 - over(t, RUN)) ** 1.25, breath = .5 + .08 * Math.sin(t / 150);
            marks.forEach((m) => { if (q < m || z >= m)
                return; const s = way(m); g.globalAlpha = breath * .8; at(g, s.x, s.y, 0, 1, 1, () => d20(g, R, s.r, n, PALE)); g.globalAlpha = 1; });
            const e = way(1);
            if (q > 0 && t < RUN[1]) {
                const s = q < 1 ? way(q) : e;
                g.globalAlpha = q < 1 ? .75 : breath + .15;
                at(g, s.x, s.y, 0, 1, 1, () => d20(g, R, s.r, n, PALE));
                g.globalAlpha = 1;
            }
            if (z > 0 && t < IN[1]) {
                const s = way(z), i = inn(over(t, IN), 1.6), sc = 1 - i * .9;
                for (let j = 1; j < 5 && z < 1; j++) {
                    const o = way(z - j * .03);
                    g.globalAlpha = .16 - j * .03;
                    at(g, o.x, o.y, 0, 1, 1, () => d20(g, R, o.r, n, REAL));
                    g.globalAlpha = 1;
                }
                F.light(g, s.x, s.y, R * 2.2, .35 * (1 - i), '255, 226, 160');
                at(g, s.x, s.y, 0, sc, sc * (1 - i * .5), () => d20(g, R, s.r, n, REAL));
            }
            const now = marks.filter((m) => z >= m).length - 1;
            if (now > met) {
                met = now;
                const s = way(marks[now]);
                for (let i = 10; i--;) {
                    const b = i / 10 * TAU;
                    F.spark(s.x + Math.cos(b) * R, s.y + Math.sin(b) * R, Math.cos(b) * rnd(50, 170), Math.sin(b) * rnd(50, 170), i % 2 ? 'steel' : 'gold', { life: rnd(.2, .4), fall: 60 });
                }
            }
            if (!set && t >= RUN[1]) {
                set = true;
                thump(w, me, 9);
                fan(w, me.x, me.y + R * .6, -Math.PI / 2, 1.6, 26, 330, 'gold');
            }
            if (!gone && t >= IN[1]) {
                gone = true;
                for (let i = 14; i--;) {
                    const [X, Y, nx, ny] = round(me, rnd(0, 1), 1);
                    F.spark(X, Y, nx * rnd(40, 170), ny * rnd(40, 170), 'gold', { life: rnd(.2, .45), fall: 0 });
                }
            }
        } };
});
export const portentOther = timed((w) => {
    const { S, F, hi: g, me, k, opts } = w, p = foe(w, 170), R = Math.min(me.h * .52, 23 * k), n = String((opts === null || opts === void 0 ? void 0 : opts.v) || 20), far = p.x < S.w / 2 ? 1 : -1, sy = me.y > p.y ? 1 : -1;
    const a = ([p.x, p.y]), miss = ([p.x + far * p.w * .95, p.y - sy * p.h * .5]), mine = ([me.x + (p.x - me.x) * .1, me.y]), bez = (u) => { const c1 = ([p.x + far * p.w * .8, p.y - sy * 10 * k]), c2 = ([p.x + far * p.w * .9, mix(p.y, me.y, .8)]), m = 1 - u; return ([m ** 3 * a[0] + 3 * m * m * u * c1[0] + 3 * m * u * u * c2[0] + u ** 3 * mine[0], m ** 3 * a[1] + 3 * m * m * u * c1[1] + 3 * m * u * u * c2[1] + u ** 3 * mine[1]]); };
    const N = 8, LAY = [60, 520], RUN = [620, 1320], IN = [1660, 1840], END = 1960;
    let met = -1, set = false, thrown = false;
    return { ms: END - 60, begin() { press(S, me.el, .6); if (p.el !== me.el)
            go(w, p, 480, 900, (t) => { const q = part(t, 480, RUN[0]), h = jolt(t, RUN[0], 80, 26); return { x: -far * 7 * Math.sin(q * Math.PI) + far * 7 * h, r: -far * 2.4 * Math.sin(q * Math.PI) }; }); go(w, me, RUN[1], END, (t) => { const h = jolt(t, RUN[1], 80, 26); return { y: 5 * Math.abs(h) + 4 * hop01(t, IN), sy: 1 - .05 * Math.abs(h) }; }); }, step(t) {
            const z = part(t, RUN[0], RUN[1]), e = 1 - (1 - z) ** 1.15, end = inn(over(t, IN), 1.6);
            for (let i = 0; i < N; i++) {
                const u = 1 - i / (N - .4), T = mix(LAY[0], LAY[1], i / N), q = out(part(t, T, T + 110), 2);
                if (q <= 0 || e >= u)
                    continue;
                const [x, y] = bez(u);
                g.globalAlpha = .56 + .08 * Math.sin(t / 150 - i);
                at(g, x, y, 0, q, q, () => d20(g, R * (i ? .86 : 1), (1 - u) * 6, n, PALE));
                g.globalAlpha = 1;
            }
            if (z > 0 && t < IN[1]) {
                const veer = both(part(e, .02, .3)), [bx, by] = bez(e), sx = mix(a[0], miss[0], out(part(e, 0, .3))), syy = mix(a[1], miss[1], out(part(e, 0, .3))) - 20 * k * Math.sin(part(e, 0, .3) * Math.PI), x = mix(sx, bx, veer), y = mix(syy, by, veer) - (z < 1 ? 8 * k * Math.abs(Math.sin(e * N * Math.PI)) * (1 - e) : 0), s = 1 - end * .9;
                F.light(g, x, y, R * 2.2, .3 * (1 - end), '255, 200, 170');
                at(g, x, y, 0, s, s, () => d20(g, R, (1 - e) * 11, z > .93 ? n : '1', ['#f0998a', '#b24a48', '#7a2c34', '#ffe9c8']));
            }
            if (!thrown && t >= RUN[0]) {
                thrown = true;
                fan(w, p.x + far * 10, p.y, far > 0 ? 0 : Math.PI, 1, 12, 260);
            }
            const now = z > 0 ? Math.floor(e * N) : -1;
            if (now > met && now < N) {
                met = now;
                const [x, y] = bez(e);
                for (let i = 8; i--;) {
                    const b = i / 8 * TAU;
                    F.spark(x + Math.cos(b) * R, y + Math.sin(b) * R, Math.cos(b) * rnd(40, 150), Math.sin(b) * rnd(40, 150), 'steel', { life: rnd(.2, .4), fall: 60 });
                }
            }
            if (!set && t >= RUN[1]) {
                set = true;
                thump(w, me, 9);
                fan(w, mine[0], me.y + R * .6, -Math.PI / 2, 1.6, 26, 330, 'gold');
            }
        } };
});
const SIGHT = {
    dark: (g, r) => nightView(g, r, 2),
    ethereal(g, r, t) {
        const l = g.createLinearGradient(0, -r, 0, r);
        l.addColorStop(0, '#6f83a6');
        l.addColorStop(.6, '#cfdcec');
        l.addColorStop(1, '#eef4fb');
        g.fillStyle = l;
        g.fillRect(-r, -r, r * 2, r * 2);
        for (const [x, y, s] of [[-.5, -.02, .3], [.42, -.3, .24], [.1, .34, .42]]) {
            const Y = r * (y + .05 * Math.sin(t / 420 + x * 9));
            g.beginPath();
            g.ellipse(x * r, Y, s * r, s * r * .22, 0, 0, TAU);
            g.fillStyle = '#5c7396';
            g.fill();
            poly(g, [[(x - s * .8) * r, Y + s * r * .1], [(x - s * .1) * r, Y + s * r * .95], [(x + s * .75) * r, Y + s * r * .1]], true);
            g.fillStyle = '#7f95b6';
            g.fill();
        }
        const q = part(t, 120, 760), bh = r * .36;
        g.save();
        g.lineWidth = r * .05;
        for (let j = 0; j < 6; j++)
            for (let i = -2; i < 3; i++) {
                const x = (i + (j % 2 ? .5 : 0)) * r * .62, y = -r + j * bh, a = 1 - part(q * 1.7 - Math.hypot(x + r * .3, y + bh * .5) / r * .62, 0, .5);
                if (a <= 0)
                    continue;
                g.globalAlpha = a;
                g.beginPath();
                g.rect(x, y, r * .62, bh);
                g.fillStyle = same(i * 5 + j + 9) > .5 ? '#6d6470' : '#7c7280';
                g.fill();
                g.strokeStyle = '#3c3542';
                g.stroke();
            }
        g.restore();
        for (let i = 0; i < 4; i++) {
            const y = r * (-.6 + i * .42);
            g.beginPath();
            g.moveTo(-r, y);
            g.bezierCurveTo(-r * .4, y - r * .3 * Math.sin(t / 340 + i), r * .4, y + r * .3 * Math.sin(t / 300 + i), r, y);
            g.strokeStyle = `rgba(244, 249, 255, ${.34 * q})`;
            g.lineWidth = r * .15;
            g.stroke();
        }
    },
    read(g, r, t) { g.fillStyle = '#efdfb8'; g.fillRect(-r, -r, r * 2, r * 2); const own = part(t, 0, 420); g.textAlign = 'center'; g.textBaseline = 'middle'; const rows = [['ᚱᚢᚾᚨ', 'ЗДЕСЬ'], ['ᛞᚨᚷᛟ', 'ЛЕЖИТ'], ['ᛖᚱᛒᛃ', 'КЛАД']]; rows.forEach((x, i) => { const q = clamp(own * 3 - i), y = r * (-.42 + i * .42); g.font = `700 ${Math.round(r * .36)}px Georgia, serif`; g.fillStyle = '#4a2c1c'; g.save(); g.translate(0, y); g.scale(1, Math.abs(Math.cos(q * Math.PI))); g.fillText(x[q > .5 ? 1 : 0], 0, 0); g.restore(); }); },
    unseen(g, r, t) { g.fillStyle = '#5b4152'; g.fillRect(-r, -r, r * 2, r * 2); for (let i = 0; i < 6; i++) {
        g.fillStyle = i % 2 ? '#664a58' : '#573d4e';
        g.fillRect(-r + i * r / 3, -r, r / 3 - r * .03, r * 2);
        g.fillStyle = '#38263a';
        g.fillRect(-r + i * r / 3, r * (same(i + 2) * 1.6 - .8), r / 3, r * .03);
    } for (let i = 0; i < 5; i++) {
        const q = part(t, 160 + i * 190, 230 + i * 190), m = i % 2 ? 1 : -1;
        if (q > 0)
            at(g, r * (-.62 + i * .3) + m * r * .1, r * (.66 - i * .3) + m * r * .13, -.78, 1.3 - .3 * q, 1.3 - .3 * q, () => { sole(g, r * .19, m, '40, 18, 30', .5 * q); g.translate(-r * .015, -r * .025); sole(g, r * .18, m, '255, 206, 158', q); });
    } },
};
export const thirdEye = timed((w) => {
    var _a;
    const { S, F, hi: g, me, view: v, k, opts } = w, see = SIGHT[String((_a = opts === null || opts === void 0 ? void 0 : opts.way) !== null && _a !== void 0 ? _a : '')] || SIGHT.dark, R = 34 * k, up = me.t - v.t > R * 1.5 ? -1 : 1, x = clamp(me.x, R * 1.3, S.w - R * 1.3), y = up < 0 ? me.t - R * .72 : me.t + me.h + R * .72, OUT = [0, 260], OPEN = [360, 720], SHUT = [1720, 1950], IN = [1960, 2180], END = 2240;
    let click = false, shut = false;
    return { ms: END - 60, begin() { press(S, me.el, .7); go(w, me, OPEN[0], END, (t) => { const h = .6 * jolt(t, OPEN[1], 70, 26) + jolt(t, IN[1], 70, 26); return { y: 3 * h, sy: 1 - .03 * h }; }); }, step(t) {
            const q = spring(part(t, OUT[0], 420)), back = inn(over(t, IN), 1.6), z = q * (1 - back * .92), o = spring(part(t, OPEN[0], OPEN[1] + 120)) * (1 - out(over(t, SHUT), 2));
            if (t < IN[1]) {
                F.light(g, mix(x, me.x, back), mix(y, me.y, back), R * 2.2 * z, .35 * o, '255, 224, 160');
                at(g, mix(me.x, x, q * (1 - back)), mix(me.y, y, q * (1 - back)), 0, z, z, () => shutter(g, R, clamp(o * .92, 0, 1), (r) => see(g, r, t - OPEN[0])));
            }
            if (!click && t >= OPEN[1] - 120) {
                click = true;
                for (let i = 20; i--;) {
                    const b = i / 20 * TAU;
                    F.spark(x + Math.cos(b) * R, y + Math.sin(b) * R, Math.cos(b) * rnd(60, 220), Math.sin(b) * rnd(60, 220), 'gold', { life: rnd(.2, .45), fall: 0 });
                }
            }
            if (!shut && t >= SHUT[1]) {
                shut = true;
                fan(w, x, y, 0, 3.1, 10, 130, 'gold');
            }
        } };
});
const IRIS = ['#f4d8ff', '#b06be0', '#5fd6c6', '#3f2a78'];
export const hypnoticGaze = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 150), D = Math.hypot(p.x - me.x, p.y - me.y) || 1, X = (p.x - me.x) / D, Y = (p.y - me.y) / D, a = Math.atan2(Y, X), side = X < 0 ? 1 : -1, STOP = 1560, DEEP = [1560, 1760], FREE = [2160, 2480], END = 2520, free = stood(w);
    const swing = (t) => Math.sin((t - 420) / 118) * part(t, 420, 700) * (1 - part(t, 900, STOP + 60)) ** .8;
    return { ms: END - 60, begin() { press(S, me.el, .6); if (p.el !== me.el)
            go(w, p, 300, END, (t) => { const s = swing(t), q = free ? 0 : both(over(t, DEEP)) * (1 - both(over(t, FREE))), no = free ? hump(t, STOP, STOP + 420) * Math.sin(t / 24) : 0, br = q * Math.sin(t / 240); return { x: -Y * 13 * k * s - X * 10 * k * q, y: X * 13 * k * s - Y * 10 * k * q + 5 * q + br, r: 8 * s + side * 7 * q + 5 * no, sy: 1 - .04 * q }; }, 90); }, step(t) {
            const fade = 1 - part(t, STOP + 60, STOP + 420), s = swing(t);
            for (let i = 11; i >= 0; i--) {
                const T = 60 + i * 135, q = (t - T) / 620;
                if (q <= 0 || q >= 1 || fade <= 0)
                    continue;
                const r = mix(9, 40, q ** .8) * k, x = mix(me.x, p.x, q) - Y * 13 * k * s * q, y = mix(me.y, p.y, q) + X * 13 * k * s * q, al = Math.min(1, q * 5, (1 - q) * 4) * fade;
                at(g, x, y, a, 1, 1, () => { for (const [lw, c, kk] of ([[7 * k, IRIS[3], 1], [4.4 * k, IRIS[i % 2 ? 1 : 2], 1], [1.6 * k, IRIS[0], .97]])) {
                    g.beginPath();
                    g.ellipse(0, 0, r * .5 * kk, r * kk, 0, 0, TAU);
                    g.globalAlpha = al * (lw > 5 * k ? .5 : .95);
                    g.strokeStyle = c;
                    g.lineWidth = lw * mix(.5, 1, q);
                    g.stroke();
                } g.globalAlpha = 1; });
            }
            const q = both(over(t, DEEP)) * (1 - over(t, FREE));
            if (q > 0 && !free)
                for (const z of [0, .5]) {
                    const u = ((t / 1100 + z) % 1), r = u * p.h * .75;
                    g.save();
                    g.beginPath();
                    g.roundRect(p.l, p.t, p.w, p.h, 9);
                    g.clip();
                    g.beginPath();
                    g.ellipse(p.x - X * 10 * k, p.y - Y * 10 * k + 5, r * 1.5, r, 0, 0, TAU);
                    g.strokeStyle = z ? IRIS[1] : IRIS[2];
                    g.globalAlpha = q * Math.sin(u * Math.PI) * .8;
                    g.lineWidth = 3 * k;
                    g.stroke();
                    g.restore();
                }
            if (t < 1200 && often(.3))
                F.spark(me.x + X * 20, me.y + Y * 20, X * 200 + rnd(-40, 40), Y * 200 + rnd(-40, 40), 'psy', { life: .5, fall: 0 });
        } };
});
export const gazeHold = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 150), side = p.x < me.x ? 1 : -1, OUT = [40, 260], DROP = 980, FREE = [1260, 1500], HOME = [960, 1160], END = 1560, L = 62 * k, r = 16 * k, low = me.y + me.h * .5 - 3, y0 = Math.min(low, v.t + v.h - L - r * 1.4), x0 = clamp(me.x, v.l + L, v.l + v.w - L);
    const swing = (t) => Math.sin((t - 200) / 84) * part(t, 200, 380) * (1 - .75 * part(t, 700, HOME[1]));
    let limp = false;
    return { ms: END - 60, begin() { go(w, me, 0, HOME[1] + 200, (t) => ({ y: 4 * hump(t, OUT[0], OUT[1]) - 3 * hump(t, HOME[0], HOME[1] + 100), x: 1.6 * swing(t) }), 60); if (p.el !== me.el)
            go(w, p, 60, END, (t) => { const wake = part(t, 60, 200) * (1 - part(t, 330, 620)), s = swing(t - 60) * part(t, 380, 640) * (1 - part(t, DROP - 60, DROP + 60)), q = out(part(t, DROP, DROP + 180), 2) * (1 - both(over(t, FREE))), hold = part(t, 60, 100) * Math.max(1 - part(t, 60, 420), q); return { x: Math.sin(t / 26) * 4.5 * wake + 9 * k * s, y: -7 * wake + 7 * q + 2 * jolt(t, DROP + 180, 80, 30) * q, r: side * 7 * hold + Math.sin(t / 26) * 2 * wake + 6 * s, sy: 1 - .04 * q }; }, 90); }, step(t) {
            const q = out(over(t, OUT), 1.8) * (1 - inn(over(t, HOME), 1.6)), a = -.72 * swing(t), len = L * q, bx = x0 + Math.sin(-a) * len, by = y0 + Math.cos(a) * len;
            for (let i = 0; i < 3; i++) {
                const u = part(t, 330 + i * 150, 760 + i * 130);
                if (u <= 0 || u >= 1)
                    continue;
                const D = Math.atan2(p.y - by, p.x - bx), R = mix(8, 34, u ** .8) * k;
                at(g, mix(bx, p.x, u), mix(by, p.y, u), D, 1, 1, () => { for (const [lw, c] of ([[6 * k, IRIS[3]], [3.6 * k, IRIS[i % 2 ? 1 : 2]], [1.4 * k, IRIS[0]]])) {
                    g.beginPath();
                    g.ellipse(0, 0, R * .5, R, 0, 0, TAU);
                    g.globalAlpha = Math.min(1, u * 5, (1 - u) * 4) * (lw > 5 * k ? .5 : .95);
                    g.strokeStyle = c;
                    g.lineWidth = lw * mix(.6, 1, u);
                    g.stroke();
                } g.globalAlpha = 1; });
            }
            if (q > .02 && t < HOME[1]) {
                g.save();
                if (y0 >= low) {
                    g.beginPath();
                    g.rect(-50, y0, S.w + 100, 900);
                    g.clip();
                }
                at(g, x0, y0, a, 1, 1, () => {
                    links(g, 0, len - L, len - r, 3.4 * k);
                    g.translate(0, len);
                    g.beginPath();
                    g.arc(0, 0, r, 0, TAU);
                    ink(g, '#d9a94e', 2, DARK);
                    g.save();
                    g.beginPath();
                    g.arc(0, 0, r * .8, 0, TAU);
                    g.clip();
                    g.fillStyle = IRIS[3];
                    g.fillRect(-r, -r, r * 2, r * 2);
                    for (let i = 0; i < 4; i++) {
                        const u = 1 - (t / 900 + i / 4) % 1;
                        g.beginPath();
                        g.arc(0, 0, r * .9 * u, 0, TAU);
                        g.strokeStyle = IRIS[i % 2 ? 1 : 2];
                        g.lineWidth = r * .13;
                        g.stroke();
                    }
                    g.beginPath();
                    g.arc(0, 0, r * .16, 0, TAU);
                    g.fillStyle = IRIS[0];
                    g.fill();
                    g.restore();
                });
                g.restore();
            }
            if (t > 300 && t < HOME[0] && often(.35))
                F.spark(bx, by, rnd(-40, 40), rnd(10, 60), 'psy', { life: rnd(.25, .45), fall: 0 });
            if (!limp && t >= DROP + 170) {
                limp = true;
                dust(w, p.x, p.t + p.h, p.w * .4, 6);
            }
        } };
});
export const instinctiveCharm = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 150), free = stood(w), c = free ? me : cards(w).filter((q) => q.el !== p.el).sort((q, z) => { const d = (x) => Math.abs(Math.hypot(x.x - me.x, x.y - me.y) - 130 * k) + (Math.sign(x.x - me.x) === Math.sign(p.x - me.x) ? 60 : 0); return d(q) - d(z); })[0] || p, b = lift(w, p), D = Math.hypot(me.x - p.x, me.y - p.y) || 1, X = (me.x - p.x) / D, Y = (me.y - p.y) / D, stop = Math.max(12, D - Math.abs(X) * me.w * .85 - Math.abs(Y) * me.h * .92), near1 = ([p.x + X * stop, p.y + Y * stop]), Dc = Math.hypot(c.x - near1[0], c.y - near1[1]) || 1, cx = (c.x - near1[0]) / Dc, cy = (c.y - near1[1]) / Dc, hitP = ([c.x - cx * (Math.abs(cx) * c.w * .7 + Math.abs(cy) * c.h * .7), c.y - cy * (Math.abs(cx) * c.w * .7 + Math.abs(cy) * c.h * .7)]);
    const WIND = 170, GO = [170, 400], TURN = [430, 760], HIT = 760, HOME = [1080, 1520], END = 1640, bend = ([mix(near1[0], hitP[0], .5) - cy * 56 * k * (cx * X - cy * Y > 0 ? 1 : -1), mix(near1[1], hitP[1], .5) + cx * 56 * k * (cx * X - cy * Y > 0 ? 1 : -1)]);
    let hit = false, sign = false;
    const pose = (t) => { if (t < GO[0]) {
        const q = both(t / WIND);
        return { x: p.x - X * 16 * k * q, y: p.y - Y * 16 * k * q, r: -4 * q };
    } if (t < GO[1]) {
        const q = inn(over(t, GO), 1.7);
        return { x: mix(p.x - X * 16 * k, near1[0], q), y: mix(p.y - Y * 16 * k, near1[1], q), r: mix(-4, 7, q) };
    } if (t < TURN[0])
        return { x: near1[0], y: near1[1], r: 7 }; if (t < TURN[1]) {
        const q = inn(over(t, TURN), 1.35), m = 1 - q;
        return { x: m * m * near1[0] + 2 * m * q * bend[0] + q * q * hitP[0], y: m * m * near1[1] + 2 * m * q * bend[1] + q * q * hitP[1], r: 7 + Math.sin(q * Math.PI) * 26 * (cx > 0 ? 1 : -1) };
    } const h = jolt(t, HIT, 110, 30), q = both(over(t, HOME)); return { x: mix(hitP[0] - cx * 9 * (1 - h), p.x, q), y: mix(hitP[1] - cy * 9 * (1 - h), p.y, q), r: 7 * h * (1 - q) + Math.sin(q * Math.PI * 6) * 2.4 * (1 - q) }; };
    return { ms: END - 80, begin() { b.up(); go(w, me, 330, 760, (t) => { const q = hump(t, 330, 560); return { sx: 1 + .04 * q, sy: 1 + .07 * q }; }); if (c.el !== p.el && !free)
            go(w, c, HIT, HIT + 560, (t) => { const h = jolt(t, HIT, 110, 30); return { x: cx * 14 * k * h, y: cy * 14 * k * h, r: 3 * h }; }); }, step(t) {
            if (t < HOME[1]) {
                const z = pose(t);
                for (let i = 1; i < 5; i++) {
                    const o = pose(t - i * 15);
                    if (Math.hypot(z.x - o.x, z.y - o.y) > 9)
                        b.draw({ x: o.x - p.x, y: o.y - p.y, r: o.r }, .16 - i * .03);
                }
                b.draw({ x: z.x - p.x, y: z.y - p.y, r: z.r });
            }
            else
                b.down(.4);
            const q = out(part(t, 360, 460), 2.4), off = part(t, 620, 820), sx = mix(near1[0], me.x, .5), sy = mix(near1[1], me.y, .5);
            if (q > 0 && off < 1)
                at(g, sx, sy, 0, q, q, () => { g.globalAlpha = 1 - off; F.light(g, 0, 0, 60 * k, .5 * (1 - off), '240, 150, 230'); ring(g, 34 * k, 34 * k, t / 200, 1, [IRIS[0], IRIS[1]]); g.beginPath(); g.moveTo(0, 10 * k); g.bezierCurveTo(-20 * k, -4 * k, -9 * k, -17 * k, 0, -6 * k); g.bezierCurveTo(9 * k, -17 * k, 20 * k, -4 * k, 0, 10 * k); g.closePath(); ink(g, '#ff9fd8', 1.8, IRIS[3]); g.globalAlpha = 1; });
            if (!sign && t >= 400) {
                sign = true;
                fan(w, sx, sy, Math.atan2(-Y, -X), 1.2, 22, 300, 'psy');
            }
            if (t > TURN[0] && t < TURN[1] && often(1.2)) {
                const z = pose(t);
                F.puff('dust', z.x, z.y + p.h * .4, rnd(-60, 60), rnd(-30, 10), 5 * k, rnd(12, 22) * k, .35, { a: .6 });
            }
            if (!hit && t >= HIT) {
                hit = true;
                const x = mix(hitP[0], c.x, .5), y = mix(hitP[1], c.y, .5);
                thump(w, c, 11, p);
                fan(w, x, y, Math.atan2(-cy, -cx), 1.5, 34, 440);
            }
        } };
});
export const alterMemories = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, free = stood(w), W = Math.min(126 * k, v.w * .42), H = W * .69, p = roomy(w, H * .75, 150), X = clamp(p.x, v.l + W * .55, v.l + v.w - W * .55), Y = Math.max(v.t + H * .56, p.t - H * .34), n = 4, m = 3, cw = W / n, ch = H / m, OUT = [80, 560], POP = [900, 1260], NEW = [1240, 1640], IN = [2160, 2460], END = 2620, was = memory(Math.ceil(W), Math.ceil(H), false), now = memory(Math.ceil(W), Math.ceil(H), !free), spot = [{ i: 2, j: 2 }, { i: 2, j: 1 }, { i: 3, j: 1 }, { i: 3, j: 2 }], parts = Array.from({ length: n * m }, (_, z) => ({ i: z % n, j: Math.floor(z / n), T: same(z + 3) * 230, a: same(z + 9) * 5 - 2.5 })), isNew = (c) => spot.some((s) => s.i === c.i && s.j === c.j);
    let click = false, home = false;
    const put = (c, img, x, y, r, s) => { if (s > .03)
        at(g, x, y, r, s, s, () => { g.save(); piece(g, c.i, c.j, n, m, cw, ch); g.clip(); g.drawImage(img, -(c.i + .5) * cw, -(c.j + .5) * ch, W, H); g.restore(); piece(g, c.i, c.j, n, m, cw, ch); g.lineJoin = 'round'; g.strokeStyle = 'rgba(28, 20, 40, .85)'; g.lineWidth = 2; g.stroke(); g.save(); g.translate(-.7, -.7); g.strokeStyle = 'rgba(255, 246, 226, .35)'; g.lineWidth = .8; g.stroke(); g.restore(); }); };
    return { ms: END - 60, begin() { press(S, me.el, .5); if (p.el !== me.el)
            go(w, p, 0, END, (t) => { const a = hump(t, 60, 300), b = jolt(t, POP[0], 60, 24), c = jolt(t, NEW[1], 60, 24), nod = hump(t, IN[1] - 20, END); return { y: 3 * a + 9 * nod, x: 4 * b + 3 * c, r: 1.6 * b, sy: 1 - .04 * a - .05 * nod }; }, 80); }, step(t) {
            const cell = (c) => ([X + (c.i - (n - 1) / 2) * cw, Y + (c.j - (m - 1) / 2) * ch]), snap = 1 + .03 * jolt(t, NEW[1], 80, 24), all = inn(over(t, IN), 1.6);
            for (const c of parts) {
                const [x, y] = cell(c), q = out(part(t, OUT[0] + c.T, OUT[0] + c.T + 260), 2.2);
                if (q <= 0)
                    continue;
                if (all > 0) {
                    if (all < 1) {
                        const e = clamp(all * 1.4 - c.T / 600);
                        put(c, isNew(c) ? now : was, mix(x, p.x, e), mix(y, p.y, e), c.a * .5 * e, 1 - e);
                    }
                    continue;
                }
                const [x0, y0] = arcAt([p.x, p.y], [x, y], 20 * k, q);
                if (!isNew(c)) {
                    put(c, was, X + (x0 - X) * snap, Y + (y0 - Y) * snap, c.a * (1 - q), .2 + .8 * q);
                    continue;
                }
                if (t < POP[0])
                    put(c, was, x0, y0, c.a * (1 - q), .2 + .8 * q);
                else {
                    const o = part(t, POP[0], POP[1]), e = inn(o, 1.5), [gx, gy] = arcAt([x, y], [me.x, me.y], 40 * k, e);
                    if (o < 1)
                        put(c, was, gx, gy - 10 * k * hump(o, 0, .3), c.a * .5 * e, 1 - .85 * e);
                }
            }
            if (t > POP[0] && t < NEW[1])
                for (const c of spot) {
                    const [x, y] = cell(c);
                    at(g, x, y, 0, 1, 1, () => { piece(g, c.i, c.j, n, m, cw, ch); g.fillStyle = 'rgba(24, 18, 36, .72)'; g.fill(); });
                }
            if (t > NEW[0])
                for (const c of parts)
                    if (isNew(c) && all <= 0) {
                        const [x, y] = cell(c), q = part(t, NEW[0], NEW[1]), e = both(q), [gx, gy] = arcAt([me.x, me.y], [x, y], 40 * k, e);
                        put(c, now, X + (gx - X) * (q < 1 ? 1 : snap), Y + (gy - Y) * (q < 1 ? 1 : snap), c.a * .4 * (1 - e), .15 + .85 * e);
                    }
            if (!click && t >= NEW[1]) {
                click = true;
                const [x, y] = cell({ i: 2.5, j: 1.5 });
                for (let i = 24; i--;) {
                    const b = rnd(0, TAU);
                    F.spark(x + Math.cos(b) * cw, y + Math.sin(b) * ch, Math.cos(b) * rnd(50, 220), Math.sin(b) * rnd(50, 220), 'psy', { life: rnd(.2, .5), fall: 0 });
                }
            }
            if (!home && t >= IN[1]) {
                home = true;
                for (let i = 14; i--;) {
                    const [x, y, nx, ny] = round(p, rnd(0, 1), 1);
                    F.spark(x, y, nx * rnd(40, 150), ny * rnd(40, 150), 'psy', { life: rnd(.2, .45), fall: 0 });
                }
            }
        } };
});
const GLASS = [
    { c: ['#ffd9f1', '#e86ab8'], at: [[.24, 0, 0, .22, .1], [.3, .26, .8, .22, .13], [.2, 0, 0, .2, .05]] },
    { c: ['#e6fbff', '#58b8e8'], at: [[.55, 0, 0, .34, .1], [.62, 0, 0, .3, .2], [.52, 0, 0, .34, .05]] },
    { c: ['#fff6cf', '#f0b840'], at: [[.42, .52, 1.57, .16, .1], [.86, .3, 1.2, .12, .1], [.72, .17, .7, .17, .045]] },
    { c: ['#eadcff', '#8a5ce0'], at: [[.84, 0, 0, .15, .07], [.4, .52, 0, .2, .07], [.72, -.17, -.7, .17, .045]] },
    { c: ['#dcffe9', '#3fbf8c'], at: [[.7, .4, .5, .13, .06], [.12, .5, 1.57, .1, .09], [.94, 0, 1.57, .1, .05]] },
];
export const malleableIllusions = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 150), R = 54 * k, x = clamp(p.x, R + 6, S.w - R - 6), y = p.y, UP = [0, 300], CLICK = [560, 1080], STEP = 330, IN = [1900, 2180], END = 2240, dir = p.x < me.x ? -1 : 1;
    const did = [false, false];
    const turn = (t) => CLICK.reduce((s, T) => s + spring(part(t, T, T + 260)), 0);
    return { ms: END - 60, begin() { press(S, me.el, .4); go(w, me, 420, 1620, (t) => { let r = 0; for (const T of CLICK)
            r += -5 * hump(t, T - 120, T + 10) * dir + 15 * dir * (out(part(t, T, T + 110), 2) * (1 - both(part(t, T + 230, T + 420)))); return { r: r * .8, sx: 1 - Math.abs(r) * .003, sy: 1 - Math.abs(r) * .003 }; }, 80); }, step(t) {
            const born = spring(part(t, UP[0], 460)), back = inn(over(t, IN), 1.5), s = born * (1 - back), q = CLICK.map((T) => both(part(t, T + 20, T + STEP))), flow = q[0] + q[1];
            if (s < .02)
                return;
            at(g, mix(me.x, x, out(part(t, 0, 240)) * (1 - back)), mix(me.y, y, out(part(t, 0, 240)) * (1 - back)), turn(t) * .52 * dir + .06 * Math.sin(t / 500), s, s, () => {
                g.beginPath();
                g.arc(0, 0, R, 0, TAU);
                const l = g.createRadialGradient(0, 0, R * .1, 0, 0, R);
                l.addColorStop(0, 'rgba(72, 44, 120, .82)');
                l.addColorStop(1, 'rgba(24, 16, 58, .86)');
                g.fillStyle = l;
                g.fill();
                g.save();
                g.clip();
                for (let i = 0; i < 6; i++) {
                    g.save();
                    g.rotate(i / 6 * TAU);
                    for (const [j, c] of GLASS.entries()) {
                        const i0 = Math.min(1, Math.floor(flow)), z = clamp(flow - i0), A = c.at[i0], B = c.at[i0 + 1], u = both(clamp(z * 1.5 - j * .12)), fall = Math.sin(u * Math.PI), rr = (mix(A[0], B[0], u) + .1 * fall) * R, an = mix(A[1], B[1], u) + .5 * fall * (j % 2 ? 1 : -1), rot = mix(A[2], B[2], u) + fall * 2.6 * (j % 2 ? 1 : -1), L = mix(A[3], B[3], u) * R, W = mix(A[4], B[4], u) * R;
                        for (const m of Math.abs(an) > .02 ? [1, -1] : [1]) {
                            g.save();
                            g.scale(1, m);
                            g.rotate(an);
                            g.translate(rr, 0);
                            g.rotate(rot);
                            poly(g, [[-L, 0], [0, -W], [L, 0], [0, W]], true);
                            g.fillStyle = c.c[1];
                            g.globalAlpha = .92;
                            g.fill();
                            poly(g, [[-L, 0], [0, -W], [L, 0]], true);
                            g.fillStyle = c.c[0];
                            g.globalAlpha = .75;
                            g.fill();
                            g.globalAlpha = 1;
                            poly(g, [[-L, 0], [0, -W], [L, 0], [0, W]], true);
                            g.strokeStyle = 'rgba(20, 12, 44, .8)';
                            g.lineWidth = 1.2;
                            g.lineJoin = 'round';
                            g.stroke();
                            g.restore();
                        }
                    }
                    g.restore();
                }
                g.restore();
                for (const [lw, c] of ([[6 * k, DARK], [3.8 * k, '#b99cf0'], [1.2, '#ffffff']])) {
                    g.beginPath();
                    g.arc(0, 0, R, 0, TAU);
                    g.strokeStyle = c;
                    g.lineWidth = lw;
                    g.stroke();
                }
                for (let i = 0; i < 12; i++) {
                    const a = i / 12 * TAU;
                    g.beginPath();
                    g.moveTo(Math.cos(a) * R * .97, Math.sin(a) * R * .97);
                    g.lineTo(Math.cos(a) * R * 1.05, Math.sin(a) * R * 1.05);
                    g.strokeStyle = '#3f2a78';
                    g.lineWidth = 2;
                    g.stroke();
                }
            });
            CLICK.forEach((T, i) => { if (did[i] || t < T)
                return; did[i] = true; thump(w, p, 5, me); for (let j = 20; j--;) {
                const a = rnd(0, TAU), v1 = rnd(80, 260);
                F.spark(x + Math.cos(a) * R, y + Math.sin(a) * R, Math.cos(a + 1.3 * dir) * v1, Math.sin(a + 1.3 * dir) * v1, ['psy', 'mana', 'gold'][j % 3], { life: rnd(.25, .5), fall: 0 });
            } });
        } };
});
export const WAYS = {
    'projected-ward': calm(projectedWard, 1560, 1.7, [[860, 1010, 1.1], [1010, 1200, 2.2]]),
    'minor-conjuration': calm(minorConjuration, 2080, 1.35, [[1300, 1720, 1.7]]),
    'portent-self': calm(portentSelf, 2100, 1.35, [[1500, 1820, 1.8]]), portent: calm(portentOther, 1960, 1.4, [[1340, 1660, 1.9]]),
    'the-third-eye': calm(thirdEye, 2240, 1.3, [[900, 1720, 1.5]]),
    'hypnotic-gaze': calm(hypnoticGaze, 2520, 1.25),
    'hypnotic-gaze-hold': calm(gazeHold, 1560, 1.65, [[1000, 1260, 2.2]]),
    'instinctive-charm': calm(instinctiveCharm, 1640, 1.7, [[180, 420, 1.3], [740, 800, 1.1]]),
    'alter-memories': calm(alterMemories, 2620, 1.25, [[1660, 2160, 1.5]]),
    'malleable-illusions': calm(malleableIllusions, 2240, 1.3, [[1080, 1900, 1.5]]),
};
