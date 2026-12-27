// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/fighter-gifts.js
import { part, mix, inn, out, both, rnd, clamp, press, shove, RAMP } from '../kit.js';
import { foe, round } from '../holds/first.js';
import { often, timed, times } from './circle1-draw.js';
import { sword } from './cantrips-draw.js';
import { hand } from './rogue-draw.js';
import { bolt } from '../bolt.js';
import { cards, dust, go, hump, near, on, rest, roomy } from './spells3a-kit.js';
import { ASH, ASHES, at, arrow, cloth, crumble, d20, DARK, facet, gem, groove, ink, jolt, katana, lay, poly, reach, slab, spring, TAU, twin, wall, WILL, WILLS } from './fighter-draw.js';
import { fan, hop01, lift, over, thump } from './fighter-kit.js';
const freeSide = ({ me, view: v }) => (me.x < v.x ? 1 : -1);
const ash = (w, x, y, n, v, up = 40) => { for (let i = n; i--;)
    w.F.shard(x + rnd(-6, 6), y + rnd(-4, 4), rnd(-v, v), rnd(-v, v * .4) - up, rnd(1.2, 3.4) * w.k, ASH, { life: rnd(.35, .7), vz: rnd(0, 90) }); };
export const fightingSpirit = timed((w) => {
    const { S, F, hi: g, me, k } = w, dir = freeSide(w), WRAP = [170, 520], TIE = 600, RISE = 780, OFF = [1150, 1400], y = me.t + me.h * .12, W = 13 * k, kx = me.x + dir * me.w * .5, lx = me.x - dir * me.w * .5, C = ['#c8283a', '#7c1424', '#f58a86'];
    let tied = false, up = false;
    const from = dir > 0 ? S.w + 60 : -60;
    return { ms: OFF[1] + 40, begin() { go(w, me, 0, OFF[1], (t) => { const q = both(part(t, 0, 200)) * (1 - out(part(t, TIE + 60, RISE), 2)), j = jolt(t, TIE, 90, 20), u = hump(t, TIE + 90, RISE + 160); return { y: 6 * q - 5 * u, sx: 1 - .03 * j + .035 * u, sy: 1 - .1 * q - .05 * j + .05 * u }; }, 60); }, step(t) {
            const gone = over(t, OFF);
            if (gone >= 1)
                return;
            const q = both(over(t, WRAP)), tight = out(part(t, TIE - 60, TIE), 2), slack = (1 - tight) * 7 * k, flap = t / 70, al = 1 - inn(gone, 2), sway = (u, s = 1) => Math.sin(u * 5.5 - flap + s) * (3 + 8 * u) * k;
            g.globalAlpha = al;
            if (q < 1) {
                const head = mix(from, lx, q), n = 26, len = 300 * k;
                const pts = (([]));
                for (let i = 0; i <= n; i++) {
                    const u = i / n, x = head + dir * u * len, onIt = clamp((dir > 0 ? me.l + me.w - x : x - me.l) / (me.w * .3));
                    if ((x - from) * dir > 0)
                        break;
                    pts.push([x, y + (1 - onIt) * (sway(u) - 26 * k * (1 - q) * Math.sin(u * 3)) + slack * onIt * .5]);
                }
                cloth(g, (pts), W, C);
            }
            else
                cloth(g, Array.from({ length: 12 }, (_, i) => { const u = i / 11; return ([mix(me.l - 1, me.l + me.w + 1, u), y + Math.sin(u * Math.PI) * slack]); }), W * (1 + .12 * jolt(t, TIE, 90, 20)), C);
            if (q >= 1) {
                for (const m of [-1, 1]) {
                    const L = (m > 0 ? 58 : 44) * k * out(part(t, WRAP[1], TIE + 40), 2) * (1 - inn(gone, 1.6));
                    cloth(g, Array.from({ length: 12 }, (_, i) => { const u = i / 11; return ([kx + dir * u * L, y + 4 * k + m * u * 11 * k + u * u * 20 * k + sway(u, m) * .7]); }), W * .8, C);
                }
                g.beginPath();
                g.ellipse(kx, y, 7 * k, 9 * k, 0, 0, TAU);
                ink(g, C[0], 1.8);
                g.beginPath();
                g.arc(kx - 1.5, y - 2, 2 * k, 0, TAU);
                g.fillStyle = C[2];
                g.fill();
            }
            g.globalAlpha = 1;
            if (!tied && t >= TIE) {
                tied = true;
                thump(w, me, 4);
                fan(w, kx, y, dir > 0 ? 0 : Math.PI, 1, 12, 200, 'paper');
            }
            if (!up && t >= RISE - 90) {
                up = true;
                thump(w, me, 14);
                for (let i = 30; i--;) {
                    const [x, yy, nx, ny] = round(me, i / 30, 2), v = rnd(110, 330);
                    F.dot('s', x, yy, nx * v, ny * v - 30, { ramp: [[.2, '#fff3e0'], [.5, '#ff9a6a'], [1, '#c8283a']], r: rnd(.9, 2.1), life: rnd(.3, .6), fall: -60 });
                }
            }
            if (t > RISE - 90 && t < OFF[1] - 80)
                for (let i = times(1.6); i--;) {
                    const x = me.l + rnd(0, 1) * me.w;
                    F.puff('fire', x, me.t + 3, rnd(-14, 14), rnd(-110, -50), 4 * k, rnd(9, 17) * k, rnd(.25, .45), { a: .42, add: true });
                }
        } };
});
export const strengthBeforeDeath = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, dir = freeSide(w), FALL = [0, 330], HUSH = 720, CUT = [760, 880], OPEN = 1160, RISE = [1130, 1420], b = lift(w, me), a = dir > 0 ? -.42 : Math.PI + .42, C = Math.cos(a), N = Math.sin(a), y0 = me.y + 6, far = Math.max(S.w, S.h) * 1.2;
    let fell = false, cut = false, stood = false;
    const crack = ([[-.5, -.28], [-.3, .02], [-.14, -.16], [.04, .14], [.2, -.06], [.36, .2], [.5, .08]]), tilt = (t) => { const q = inn(over(t, FALL), 2.2), e = jolt(t, FALL[1], 90, 26), u = both(over(t, RISE)); return { r: -dir * 15 * (q + .16 * e * (t > FALL[1] ? 1 : 0)) * (1 - u), y: 13 * k * q * (1 - u) - 4 * Math.sin(u * Math.PI), x: -dir * 5 * q * (1 - u) }; };
    const others = rest(w).map((el) => ({ el, p: S.at(el) }));
    return { ms: RISE[1] + 180, begin() { b.up(); }, step(t) {
            const q = tilt(t);
            if (!b.off) {
                b.draw(q);
                const cold = both(part(t, 120, 500)) * (1 - part(t, CUT[0], CUT[1])), s = b.img;
                if (s && cold > 0)
                    lay(g, s.ash, me, q, cold * .85);
                const c = part(t, FALL[1], HUSH - 120), heal = part(t, RISE[0], RISE[1] - 60);
                if (c > 0 && heal < 1)
                    on(g, me, q, () => { const n = c * 6, pts = (crack.slice(0, Math.floor(n) + 1).map(([x, y]) => [x * me.w, y * me.h])); if (pts.length < 2)
                        return; g.globalAlpha = 1 - heal; g.lineJoin = g.lineCap = 'round'; poly(g, pts); g.strokeStyle = '#120a0c'; g.lineWidth = 3.4 * k; g.stroke(); const hot = part(t, CUT[0] - 40, CUT[1]); g.strokeStyle = hot > 0 ? '#ff9a7a' : '#8c1f2c'; g.lineWidth = 1.5 * k; g.stroke(); g.globalAlpha = 1; });
            }
            if (!fell && t >= FALL[1]) {
                fell = true;
                thump(w, me, 7);
                dust(w, me.x - dir * me.w * .3, me.t + me.h + 6, me.w * .4, 9);
            }
            if (t > 200 && t < HUSH && often(.34))
                F.dot('h', me.x + rnd(-.9, .9) * me.w, me.y - rnd(60, 130) * k, rnd(-26, 26) - dir * 14, rnd(40, 76), { pts: [-4 * k, 0, -1 * k, -3 * k, 4 * k, -1 * k, 1 * k, 2.6 * k], c: ['#ffd7de', '#e9899c', ''], life: rnd(1, 1.5), spin: rnd(-3, 3), fall: 8, drag: .4 });
            const z = out(over(t, CUT), 1.5), shut = part(t, CUT[1] + 40, OPEN);
            if (z > 0 && shut < 1) {
                const X0 = me.x - C * me.w * .34, Y0 = y0 - N * me.w * .34, L = far * z, w0 = (1 - both(shut)) * 8 * k;
                const px = (u) => X0 + C * L * u, py = (u) => Y0 + N * L * u;
                for (const [m, col] of ([[1.7, 'rgba(200, 40, 58, .85)'], [1, '#1a0b10'], [.34, '#fff4ec']])) {
                    g.beginPath();
                    g.moveTo(px(0), py(0));
                    g.quadraticCurveTo(px(.4) - N * w0 * m, py(.4) + C * w0 * m, px(1), py(1));
                    g.quadraticCurveTo(px(.4) + N * w0 * m, py(.4) - C * w0 * m, px(0), py(0));
                    g.fillStyle = col;
                    g.fill();
                }
                if (t < CUT[1] + 60) {
                    const d = Math.min(L, 250 * k);
                    at(g, X0 + C * d * .5, Y0 + N * d * .5, a, 1, dir, () => katana(g, 130 * k, 5 * k));
                }
            }
            if (!cut && t >= CUT[0] + 30) {
                cut = true;
                for (const { el, p } of others) {
                    const s = (p.x - me.x) * -N + (p.y - y0) * C, along = Math.max(0, (p.x - me.x) * C + (p.y - y0) * N), m = (s < 0 ? -1 : 1) * 17 * k * Math.exp(-Math.abs(s) / 150), D = along / 5;
                    S.move(el, [{ transform: 'none' }, { transform: `translate(${(-N * m).toFixed(1)}px, ${(C * m).toFixed(1)}px) rotate(${(m * .12).toFixed(2)}deg)`, offset: .22 }, { transform: `translate(${(-N * m * .7).toFixed(1)}px, ${(C * m * .7).toFixed(1)}px)`, offset: .55 }, { transform: 'none' }], { duration: 430, delay: D, easing: 'ease-out' });
                }
                for (let i = 40; i--;) {
                    const u = rnd(0, 260) * k;
                    F.spark(me.x + C * u, y0 + N * u, C * rnd(100, 620) - N * rnd(-80, 80), N * rnd(100, 620) + C * rnd(-80, 80), i % 3 ? 'steel' : 'blood', { life: rnd(.2, .5) });
                }
            }
            if (!stood && t >= RISE[1]) {
                stood = true;
                b.down(.5);
                thump(w, me, 8);
                for (let i = 12; i--;) {
                    const [x, y, nx, ny] = round(me, rnd(0, 1), 1);
                    F.spark(x, y, nx * 120, ny * 120, 'blood');
                }
            }
        } };
});
export const manifestEcho = timed((w) => {
    const { S, F, hi: g, me, k } = w, dir = freeSide(w), pic = me.h > me.w * .6, X = dir * (pic ? me.w * .72 : Math.min(me.w * .4, 90 * k)), Y = pic ? 0 : (me.y > w.view.y ? -1 : 1) * me.h * .72, OUT = [120, 480], T1 = 560, T2 = 800, LAG = 110, GO = [1090, 1420], b = lift(w, me);
    let shown = false, end = false;
    const nod = (t) => 10 * hump(t, T1, T1 + 210) - 12 * hump(t, T2, T2 + 220), hop = (t) => 9 * k * (hump(t, T1, T1 + 210) + hump(t, T2, T2 + 220));
    return { ms: GO[1] + 60, begin() { b.up(); }, step(t) {
            const s = b.img, away = both(over(t, OUT)), q = over(t, GO);
            if (s) {
                const shiver = (1 - part(t, OUT[0], OUT[1])) * Math.sin(t / 13) * 2.4, p = { x: X * away + shiver, y: Y * away - hop(t - LAG), r: nod(t - LAG) }, vis = Math.min(1, part(t, 40, 200) * 1.2) * .86;
                if (q <= 0)
                    lay(g, s.ash, me, p, vis);
                else
                    crumble(g, s.ash, me, p, (u, v, r) => { const z = clamp(q * 1.75 - (dir > 0 ? 1 - u : u) * .45 - r * .3); return { q: z, x: dir * z * z * 90 * k + Math.sin(z * 8 + r * 9) * 7 * z, y: -z * (26 + 50 * r) * k }; }, vis);
                if (t > 160 && t < GO[0] && often(.7))
                    F.shard(me.x + p.x + rnd(-.5, .5) * me.w, me.y + p.y + me.h * .5, dir * rnd(4, 40), rnd(-10, 20), rnd(1, 2.2) * k, ASH, { life: rnd(.4, .7), vz: 0, fall: 120 });
            }
            if (!b.off) {
                b.draw({ x: -dir * 6 * k * hump(t, 0, OUT[1]), y: -hop(t), r: nod(t) - dir * 3 * hump(t, 30, 330) });
                if (t >= GO[0])
                    b.down(.25);
            }
            if (!shown && t >= OUT[1]) {
                shown = true;
                shove(S, { x: me.x + X, y: me.y + Y }, { push: 4, far: 80, list: rest(w) });
                ash(w, me.x + X, me.y + Y + me.h * .5, 14, 90, 0);
            }
            if (!end && t >= GO[0]) {
                end = true;
                ash(w, me.x + X, me.y + Y, 22, 130);
            }
        } };
});
export const echoSwap = timed((w) => {
    const { S, hi: g, me, k } = w, p = foe(w, 190), T0 = 260, MEET = 470, T1 = 690, DONE = 900, b = lift(w, me), dir = Math.sign(p.x - me.x) || 1, D = Math.hypot(p.x - me.x, p.y - me.y) || 1, nx = -(p.y - me.y) / D, ny = (p.x - me.x) / D, X = p.x - me.x + (p.el === me.el ? dir * 120 * k : 0), Y = p.y - me.y - me.h * .2;
    let met = false;
    return { ms: DONE + 60, begin() { b.up(); }, step(t) {
            const s = b.img;
            if (!s || b.off)
                return;
            const q = t < MEET ? .5 * inn(part(t, T0, MEET), 1.7) : .5 + .5 * out(part(t, MEET, T1), 1.7), lean = hump(t, T0, T1), bow = 16 * k * Math.sin(q * Math.PI), come = both(part(t, 40, T0 - 40)), gone = part(t, T1, DONE), f = both(part(t, MEET - 34, MEET + 34));
            const A = { x: X * q + nx * bow, y: Y * q + ny * bow, r: dir * 7 * lean, sx: 1 + .07 * lean }, B = { x: X * (1 - q) - nx * bow, y: Y * (1 - q) - ny * bow, r: -dir * 7 * lean, sx: 1 + .07 * lean };
            for (let i = 3; i; i--) {
                const back = (o, m) => ({ ...o, x: (o.x || 0) - m * X * .045 * i * lean, y: (o.y || 0) - m * Y * .045 * i * lean });
                if (lean > .1) {
                    lay(g, s.ash, me, back(A, 1), .13);
                    lay(g, s.ash, me, back(B, -1), .13);
                }
            }
            if (gone <= 0) {
                lay(g, s.ash, me, A, f * .9);
                lay(g, s.own, me, A, 1 - f);
            }
            else
                crumble(g, s.ash, me, A, (u, v, r) => { const z = clamp(gone * 1.6 - r * .6); return { q: z, x: dir * z * 34 * k * r, y: z * z * (30 + 40 * v) * k }; }, .9);
            lay(g, s.ash, me, B, come * (1 - f) * .88);
            lay(g, s.own, me, B, f);
            if (!met && t >= MEET) {
                met = true;
                const x = me.x + X * .5, y = me.y + Y * .5;
                ash(w, x, y, 34, 260);
                shove(S, { x, y }, { push: 9, far: 120, list: rest(w) });
            }
            if (t > MEET + 20 && t < T1 && often(.9))
                ash(w, me.x + (A.x || 0), me.y + (A.y || 0), 1, 40, 0);
            if (t >= T1 + 60) {
                b.down(.45);
            }
        } };
});
export const echoAvatar = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, up = me.t - v.t > 110 * k, HX = clamp(me.x + (v.x - me.x) * .7 + freeSide(w) * 30, v.l + 60, v.l + v.w - 60), HY = up ? Math.max(v.t + 104, me.t - 330 * k) : me.t + me.h + 230 * k, DIM = [0, 240], WALK = [220, 860], EYE = [820, 1000], LOOK = [1020, 1420], SHUT = [1440, 1580], END = 1680, STEPS = 7;
    let s = (null), n = 0;
    const prints = [];
    const at1 = (q) => ({ x: mix(me.x, HX, q) + Math.sin(q * 5) * 14 * k * (1 - q), y: mix(me.y, HY, out(q, 1.35)), z: mix(1, .13, out(q, 1.25)) });
    return { ms: END - 40, begin() { s = twin(me.el); go(w, me, 0, END, (t) => ({ y: 2 * both(over(t, DIM)) * (1 - part(t, SHUT[1], END)), sy: 1 - .03 * both(over(t, DIM)) * (1 - part(t, SHUT[1], END)) }), 14); }, step(t) {
            if (!s)
                return;
            const dim = both(over(t, DIM)) * (1 - both(part(t, SHUT[1] - 40, END - 40)));
            lay(g, s.ash, me, { y: 2 * dim }, dim * .92);
            const q = over(t, WALK), o = at1(q), i = Math.floor(q * STEPS), bob = q > 0 && q < 1 ? Math.abs(Math.sin(q * STEPS * Math.PI)) : 0, gone = part(t, SHUT[0], SHUT[1]);
            if (q > 0 && q < 1 && i >= n) {
                n = i + 1;
                prints.push({ ...o, y: o.y + me.h * .5 * o.z });
                ash(w, o.x, o.y + me.h * .5 * o.z, 3, 50 * o.z, 0);
            }
            for (const [j, p] of prints.entries())
                for (const m of [-1, 1]) {
                    g.beginPath();
                    g.ellipse(p.x + (m * 13 + (j % 2 ? 5 : -5)) * p.z * k, p.y + m * 3 * p.z, 6.5 * p.z * k, 3.2 * p.z * k, 0, 0, TAU);
                    g.fillStyle = `rgba(200, 210, 222, ${.62 * (1 - gone)})`;
                    g.fill();
                }
            if (q > 0 && gone < 1)
                lay(g, s.ash, me, { x: o.x - me.x, y: o.y - me.y - 9 * k * bob * o.z, r: Math.sin(q * STEPS * Math.PI) * 5 * (q < 1 ? 1 : 0), sx: o.z }, 1 - gone);
            const open = both(over(t, EYE)) * (1 - both(over(t, SHUT)));
            if (open > .02) {
                const W = Math.min(me.w * .36, 62 * k), H = Math.min(me.h * .43, 25 * k) * open, look = Math.sin(over(t, LOOK) * TAU) * W * .3, lid = () => { g.beginPath(); g.moveTo(me.x - W, me.y + 2); g.quadraticCurveTo(me.x, me.y + 2 - H * 2, me.x + W, me.y + 2); g.quadraticCurveTo(me.x, me.y + 2 + H * 2, me.x - W, me.y + 2); g.closePath(); };
                g.save();
                lid();
                g.fillStyle = '#dfe5ec';
                g.fill();
                g.clip();
                const R = Math.min(me.h * .36, 21 * k), ex = me.x + look, ey = me.y + 2;
                g.beginPath();
                g.arc(ex, ey, R, 0, TAU);
                ink(g, '#6d7887', 2);
                for (let j = 0; j < 14; j++) {
                    const a = j / 14 * TAU;
                    g.beginPath();
                    g.moveTo(ex + Math.cos(a) * R * .62, ey + Math.sin(a) * R * .62);
                    g.lineTo(ex + Math.cos(a) * R * .92, ey + Math.sin(a) * R * .92);
                    g.strokeStyle = '#aeb9c7';
                    g.lineWidth = 1.4;
                    g.stroke();
                }
                g.beginPath();
                g.arc(ex, ey, R * .6, 0, TAU);
                g.fillStyle = '#11161d';
                g.fill();
                g.clip();
                const z = R * .6;
                g.fillStyle = '#3a4654';
                g.fillRect(ex - z, ey + z * .1, z * 2, z);
                g.fillStyle = '#8d9aa9';
                for (const [a, h] of [[-.8, .5], [-.35, .9], [.15, .6], [.6, 1.05]])
                    g.fillRect(ex + (a - look / W * .5) * z, ey + z * .1 - h * z * .5, z * .28, h * z * .5);
                g.beginPath();
                g.arc(ex - z * .4, ey - z * .45, z * .2, 0, TAU);
                g.fillStyle = '#ffffff';
                g.fill();
                g.restore();
                lid();
                g.strokeStyle = DARK;
                g.lineWidth = 2.6;
                g.stroke();
                g.strokeStyle = '#eef2f6';
                g.lineWidth = 1;
                g.stroke();
            }
            if (gone > 0 && gone < .7)
                for (let j = times(1.6); j--;)
                    ash(w, HX, HY, 1, 60, 10);
        } };
});
export const shadowMartyr = timed((w) => {
    const { S, hi: g, me, k } = w, p = roomy(w, 50 * k, 150), a = 1.12, C = Math.cos(a), N = Math.sin(a), L = 138 * k, DASH = [90, 330], HIT = 420, CRACK = 560, FADE = 980, tx = p.x, ty = p.t - 4, far = reach(tx, ty, a, L), X = p.x - me.x, Y = p.y - me.y - p.h * .5;
    let s = (null), hit = false, broke = false;
    return { ms: FADE + 120, begin() { s = twin(me.el); press(S, me.el, .5); if (p.el !== me.el)
            go(w, p, 200, 700, (t) => { const q = both(part(t, 200, 330)) * (1 - both(part(t, CRACK, 700))); return { y: 5 * q + 3 * jolt(t, HIT, 60, 18), sx: 1 - .05 * q, sy: 1 - .07 * q }; }, 24); }, step(t) {
            if (!s)
                return;
            const q = out(over(t, DASH), 1.8), br = part(t, CRACK, FADE), j = jolt(t, HIT, 90, 20) * 6 * k, P0 = { x: X * q + C * j, y: Y * q - 24 * k * Math.sin(q * Math.PI) + N * j, r: 7 * Math.sin(q * Math.PI) };
            if (t < DASH[0])
                return;
            for (let i = 3; i && q < 1; i--) {
                const z = out(over(t - i * 22, DASH), 1.8);
                lay(g, s.ash, me, { x: X * z, y: Y * z - 24 * k * Math.sin(z * Math.PI) }, .16);
            }
            const pierce = t < HIT ? -far * (1 - inn(part(t, HIT - 180, HIT), 1.5)) : mix(0, L * .46, out(part(t, HIT, HIT + 60), 2)), drop = part(t, CRACK + 60, FADE), bx = tx + C * pierce, by = ty + N * pierce - 0 + inn(drop, 2) * 46 * k, ba = a - drop * 1.1;
            const blade = () => { g.globalAlpha = 1 - inn(drop, 2.4); at(g, bx - C * L, by - N * L, ba, 1, 1, () => sword(g, L, 7 * k)); g.globalAlpha = 1; };
            if (t > HIT - 180)
                blade();
            if (br <= 0) {
                lay(g, s.ash, me, P0, .94);
                if (hit) {
                    g.lineCap = 'round';
                    for (let i = 0; i < 9; i++) {
                        const b = i / 9 * TAU + .3, z = out(part(t, HIT, CRACK), 2) * rnd(.96, 1), R = (30 + 34 * ((i * 37) % 10) / 10) * k * z, x = me.x + P0.x, y = me.y + P0.y;
                        g.beginPath();
                        g.moveTo(x, y);
                        g.lineTo(x + Math.cos(b + .16) * R * .5, y + Math.sin(b + .16) * R * .3);
                        g.lineTo(x + Math.cos(b) * R, y + Math.sin(b) * R * .6);
                        for (const [lw, c] of ([[3, '#2b333e'], [1.2, '#ffffff']])) {
                            g.strokeStyle = c;
                            g.lineWidth = lw;
                            g.stroke();
                        }
                    }
                }
            }
            else
                crumble(g, s.ash, me, P0, (u, v, r) => { const d = Math.hypot(u - .5, (v - .5) * .5), z = clamp(br * 1.7 - d * .7 - r * .25), b = Math.atan2(v - .5, u - .5); return { q: z, x: Math.cos(b) * z * 46 * k * r, y: Math.sin(b) * z * 20 * k + z * z * 74 * k }; }, .94);
            if (t > HIT - 180 && br < .75) {
                g.save();
                const m = L * .54;
                g.beginPath();
                g.moveTo(0, 0);
                const ex = tx + C * 0, ey = ty;
                g.beginPath();
                g.moveTo(ex - N * 60, ey + C * 60);
                g.lineTo(ex + N * 60, ey - C * 60);
                g.lineTo(ex + N * 60 - C * (m + 900), ey - C * 60 - N * (m + 900));
                g.lineTo(ex - N * 60 - C * (m + 900), ey + C * 60 - N * (m + 900));
                g.closePath();
                g.clip();
                blade();
                g.restore();
            }
            if (!hit && t >= HIT) {
                hit = true;
                thump(w, p, 10, me);
                ash(w, tx, ty, 24, 230);
            }
            if (!broke && t >= CRACK) {
                broke = true;
                ash(w, tx, ty + 6, 30, 170, 20);
                shove(S, { x: tx, y: ty }, { push: 5, far: 90, list: rest(w) });
            }
        } };
});
export const reclaim = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = roomy(w, 40 * k, 150), BREAK = 170, HANG = 420, IN = [520, 1050], SKIN = 1090, END = 1420, X = p.x - me.x, Y = p.y - me.y - p.h * .4;
    let s = (null), broke = false, full = false;
    const bits = Array.from({ length: 34 }, (_, i) => { const [x, y] = round(me, i / 34, -1), a = rnd(0, TAU), r = rnd(.3, 1); return { x, y, hx: me.x + X + Math.cos(a) * r * me.w * .62, hy: me.y + Y + Math.sin(a) * r * me.h * 1.15, z: rnd(3.4, 7.4) * k, a: rnd(0, TAU), v: rnd(-1.4, 1.4), at: rnd(0, 230), c: ASH[i % 3], n: 3 + i % 3, bend: rnd(-1, 1) }; });
    return { ms: END - 40, begin() { s = twin(me.el); go(w, me, IN[0], END, (t) => { const q = over(t, IN), h = jolt(t, SKIN, 110, 30); return { x: Math.sin(t / 17) * 1.2 * hop01(t, IN), sx: 1 + .035 * both(q) * (1 - part(t, SKIN, END)) + .02 * h, sy: 1 + .07 * both(q) * (1 - part(t, SKIN, END)) + .04 * h }; }, 50); }, step(t) {
            if (!s)
                return;
            if (t < BREAK) {
                lay(g, s.ash, me, { x: X + Math.sin(t / 8) * 2.4 * part(t, 60, BREAK), y: Y }, Math.min(.9, t / 70));
                return;
            }
            if (!broke) {
                broke = true;
                ash(w, me.x + X, me.y + Y, 26, 210);
                shove(S, { x: me.x + X, y: me.y + Y }, { push: 7, far: 100, list: rest(w) });
            }
            const fly = out(part(t, BREAK, HANG), 2.4), sink = part(t, SKIN + 90, END - 40);
            let here = 0;
            for (const o of bits) {
                const q = inn(part(t, IN[0] + o.at, IN[0] + o.at + 300), 1.8), sx = mix(me.x + X, o.hx, fly), sy = mix(me.y + Y, o.hy, fly) + Math.sin(t / 160 + o.a) * 3, dx = o.x - sx, dy = o.y - sy, b = Math.sin(q * Math.PI) * o.bend * 46 * k, L = Math.hypot(dx, dy) || 1, x = mix(sx, o.x, q) - dy / L * b, y = mix(sy, o.y, q) + dx / L * b;
                if (q >= 1)
                    here++;
                const flat = clamp((q - .85) / .15), z = o.z * (1 + .3 * flat);
                g.globalAlpha = q >= 1 ? 1 - sink : 1;
                at(g, x, y, o.a + o.v * (1 - q) * t / 400, 1, mix(1, .62, flat), () => { poly(g, Array.from({ length: o.n + 1 }, (_, i) => ([Math.cos(i / (o.n + 1) * TAU) * z, Math.sin(i / (o.n + 1) * TAU) * z * .8])), true); ink(g, o.c, 1.3, '#2b333e'); });
                g.globalAlpha = 1;
                if (q > .05 && q < 1 && often(.1))
                    F.dot('s', x, y, 0, 0, { ramp: ASHES, r: rnd(.6, 1.3), life: .3, fall: 0 });
            }
            const al = here / bits.length * (1 - sink);
            if (al > 0) {
                g.beginPath();
                g.roundRect(me.l - 1.5, me.t - 1.5, me.w + 3, me.h + 3, 10);
                for (const [lw, c] of ([[7 * k, `rgba(86, 96, 112, ${al * .8})`], [4 * k, `rgba(200, 209, 220, ${al})`]])) {
                    g.lineWidth = lw;
                    g.strokeStyle = c;
                    g.stroke();
                }
            }
            if (!full && t >= SKIN) {
                full = true;
                thump(w, me, 9);
                for (let i = 18; i--;) {
                    const [x, y, nx, ny] = round(me, i / 18, 3);
                    F.dot('s', x, y, nx * rnd(60, 190), ny * rnd(60, 190), { ramp: ASHES, r: rnd(.8, 1.6), life: rnd(.2, .45), fall: 0 });
                }
            }
        } };
});
export const psiReplenish = timed((w) => {
    const { S, F, hi: g, me, k } = w, up = me.y - 76 * k > 14 ? -1 : 1, X = me.x, Y = me.y + up * (me.h * .5 + 44 * k), RISE = 60, FORM = [330, 860], FALL = [980, 1110], END = 1360, all = near(w, me, 14), r = 17 * k;
    let hard = false, down = false;
    return { ms: END - 40, begin() {
            for (const p of all) {
                const d = Math.hypot(p.x - me.x, p.y - me.y), f = 15 * k * Math.exp(-d / 240), tl = clamp((p.x - me.x) / 90, -1, 1) * f * .16;
                if (f < 1.2)
                    continue;
                go(w, p, RISE + d * .4, END, (t) => { const q = both(part(t, RISE + d * .4, RISE + 380 + d * .4)) * (1 - inn(part(t, FALL[1] - 60, FALL[1] + 10), 2)), e = t > FALL[1] ? hump(t, FALL[1], FALL[1] + 170) : 0; return { x: (me.x - p.x) * .02 * q, y: -f * q + Math.sin(t / 210 + p.x) * 2 * q + 4 * e, r: tl * q, sy: 1 - .06 * e }; }, 60);
            }
            go(w, me, RISE, END, (t) => { const q = both(part(t, RISE, 400)) * (1 - inn(part(t, FALL[0], FALL[1]), 2)), e = hump(t, FALL[1], END); return { y: 4 * q + 8 * e, sx: 1 + .03 * e, sy: 1 - .04 * q - .1 * e }; }, 60);
        }, step(t) {
            const q = over(t, FORM), drop = inn(over(t, FALL), 2), y = mix(Y, me.y, drop), sq = Math.sin(t / 46) * .16 * (1 - q) * (q > 0 ? 1 : 0);
            if (t > RISE && t < FORM[1] - 120)
                for (let i = times(4.5); i--;) {
                    const p = all[(Math.random() * all.length) | 0] || me, x = p.x + rnd(-.5, .5) * p.w, y0 = p.t + p.h * rnd(0, 1);
                    F.dot('s', x, y0, rnd(-12, 12), rnd(-60, -20), { ramp: WILLS, r: rnd(.7, 1.7), life: rnd(.4, .62), fall: 0, drag: 3, len: .02, to: { x: X, y: Y, k: 42 } });
                }
            if (t > FORM[0] - 60 && t < FALL[1]) {
                for (let i = 0; i < 3; i++) {
                    const z = ((t / 420 + i / 3) % 1), R = mix(74, 14, z) * k;
                    if (q < 1) {
                        g.beginPath();
                        g.ellipse(X, Y, R, R * .34, t / 700 + i, 0, TAU);
                        g.strokeStyle = `rgba(167, 155, 255, ${.75 * Math.sin(z * Math.PI) * (1 - q)})`;
                        g.lineWidth = 2 * k;
                        g.stroke();
                    }
                }
                if (q < .72) {
                    const R = r * mix(.2, 1, out(q / .72, 1.6));
                    at(g, X, Y, t / 300, 1 + sq, 1 - sq, () => { const l = g.createRadialGradient(-R * .3, -R * .35, 0, 0, 0, R); l.addColorStop(0, '#ffffff'); l.addColorStop(.4, WILL[1]); l.addColorStop(1, WILL[2]); g.beginPath(); g.arc(0, 0, R, 0, TAU); ink(g, l, 1.6, WILL[3]); });
                }
                else {
                    const z = part(q, .72, 1), pop = 1 + .28 * Math.sin(z * Math.PI);
                    at(g, X, y, (1 - z) * 1.4 + drop * 3, pop, pop * (1 - .3 * hump(t, FALL[1] - 30, FALL[1])), () => gem(g, r * 1.12));
                }
            }
            if (!hard && t >= mix(FORM[0], FORM[1], .72)) {
                hard = true;
                for (let i = 24; i--;) {
                    const b = rnd(0, TAU), v = rnd(60, 280);
                    F.spark(X, Y, Math.cos(b) * v, Math.sin(b) * v, 'force', { life: rnd(.18, .4), fall: 0 });
                }
            }
            if (!down && t >= FALL[1]) {
                down = true;
                shove(S, me, { push: 12, far: 150, list: rest(w) });
                for (let i = 26; i--;) {
                    const [x, yy, nx, ny] = round(me, rnd(0, 1), 1);
                    F.spark(x, yy, nx * rnd(60, 300), ny * rnd(60, 300), 'force', { life: rnd(.2, .45), fall: 0 });
                }
                dust(w, me.x, me.t + me.h, me.w * .6, 8);
            }
        } };
});
export const psiLeap = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, dir = freeSide(w), high = Math.max(40, me.t - v.t - 6), H = Math.min(high, 250 * k), PUSH = [140, 430, 700], TOP = 960, DOWN = 1340, b = lift(w, me), up = high > 56, kick = [0, 0, 0].map(() => false);
    const X = (t) => dir * 70 * k * (both(part(t, PUSH[1], PUSH[1] + 230)) - .8 * both(part(t, PUSH[2], PUSH[2] + 260)) - .2 * both(part(t, TOP, DOWN))), Y = (t) => { let y = 0; PUSH.forEach((T, i) => { y += H * [.36, .32, .32][i] * out(part(t, T, T + 270), 2.6); }); const d = both(part(t, TOP, DOWN)); return -y * (1 - d) - Math.sin(t / 60) * 2 * hump(t, TOP - 100, DOWN); };
    const pads = PUSH.map((T, i) => ({ T, x: me.x + X(T), y: me.y + (i ? Y(T) : 0) + me.h * .5 + 9 * k }));
    return { ms: DOWN + 200, begin() { b.up(); for (const p of near(w, me, 7)) {
            const d = Math.hypot(p.x - me.x, p.y - me.y) || 1, f = 11 * k * Math.exp(-d / 150);
            go(w, p, 40, 420, (t) => { const q = both(part(t, 40, PUSH[0])) * (1 - spring(part(t, PUSH[0], 420))); return { x: (me.x - p.x) / d * f * q, y: (me.y - p.y) / d * f * q, r: clamp((p.x - me.x) / 60, -1, 1) * -f * .2 * q }; }, 24);
        } }, step(t) {
            const x = X(t), y = Y(t), crouch = PUSH.reduce((a, T) => a + hump(t, T - 90, T + 30), 0), st = PUSH.reduce((a, T) => a + hump(t, T, T + 170), 0), side = clamp((X(t) - X(t - 16)) * .9, -9, 9);
            for (const [i, p] of pads.entries()) {
                const on1 = spring(part(t, p.T - 110, p.T - 10)), off = part(t, p.T + 60, p.T + 330);
                if (on1 <= 0 || off >= 1)
                    continue;
                const f = .36 + .1 * jolt(t, p.T, 80, 20);
                for (const m of [-1, 0, 1])
                    at(g, p.x + m * 34 * k * on1, p.y + inn(off, 2) * 20 * k, 0, on1, on1 * f, () => facet(g, 21 * k, 0, Math.max(0, 1 - Math.abs(t - p.T) / 130), 1 - off));
                if (!kick[i] && t >= p.T) {
                    kick[i] = true;
                    shove(S, p, { push: i ? 5 : 12, far: 110, list: rest(w) });
                    for (let j = 20; j--;) {
                        const s = rnd(-1, 1);
                        F.spark(p.x + s * 40 * k, p.y, s * rnd(60, 320), rnd(20, 130), 'force', { fall: 0, life: rnd(.2, .45) });
                    }
                }
            }
            const land = part(t, DOWN - 120, DOWN);
            if (land > 0 && t < DOWN + 170) {
                const br = part(t, DOWN, DOWN + 170);
                if (br <= 0)
                    at(g, me.x, me.y + me.h * .5 + 9 * k, 0, land, land * .36, () => { for (const m of [-1, 0, 1]) {
                        g.save();
                        g.translate(m * 34 * k, 0);
                        facet(g, 21 * k, 0, .2);
                        g.restore();
                    } });
            }
            if (!b.off) {
                if (t > PUSH[0])
                    for (let i = 1; i < 4; i++) {
                        const yy = Y(t - i * 18);
                        if (Math.abs(yy - y) > 6)
                            b.draw({ x: X(t - i * 18), y: yy }, .15 - i * .03);
                    }
                b.draw({ x, y: y + 6 * k * crouch * (t < PUSH[0] ? 1 : .3), r: side, sx: 1 + .05 * crouch - .06 * st, sy: 1 - .16 * crouch + .14 * st });
            }
            if (t >= DOWN && !b.off) {
                b.down(.55);
                thump(w, me, 10);
                for (let i = 20; i--;)
                    F.shard(me.x + rnd(-.5, .5) * me.w, me.t + me.h + 5, rnd(-240, 240), rnd(-150, 20), rnd(3, 7) * k, ['#d9d3ff', '#5b49d6', '#ffffff'], { life: rnd(.3, .6), vz: rnd(20, 140) });
            }
            if (!up && often(.01))
                dust(w, me.x, me.y, 10, 1);
        } };
});
export const guardedMind = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, up = me.t > 84 * k ? 1 : -1, GRIP = [30, 210], OPEN = [560, 760], RIP = 800, GONE = 1010, BACK = [1090, 1330], s = 25 * k, N = 14, top = me.t + (up > 0 ? 0 : me.h);
    let free = false, shut = false;
    return { ms: BACK[1] + 40, begin() { go(w, me, GRIP[1] - 30, BACK[1], (t) => { const h = part(t, GRIP[1] - 30, GRIP[1] + 40) * (1 - part(t, OPEN[0], OPEN[1])), j = jolt(t, RIP, 110, 26); return { x: Math.sin(t / 19) * 5 * h, y: up * 5 * h + 4 * j, r: Math.sin(t / 23) * 3.4 * h, sy: 1 - .06 * h + .05 * j }; }, 90); }, step(t) {
            const come = out(over(t, GRIP), 2), grip = part(t, GRIP[1] - 60, GRIP[1] + 20) * (1 - out(part(t, OPEN[0] + 60, RIP), 1.6)), away = inn(part(t, RIP, GONE), 1.6), hy = top + up * (mix(-S.h * .25 - 90 * k, me.h * .02, come) - away * (S.h * .3 + 110 * k)) + Math.sin(t / 23) * 4 * grip, push = out(part(t, OPEN[0], RIP), 1.4) * 17 * k;
            if (away < 1 && come > 0) {
                const hx = me.x + Math.sin(t / 19) * 5 * grip;
                g.save();
                at(g, hx, hy - up * push, up * Math.PI / 2, 1, 1, () => hand(g, s, { curl: .62 * grip - .1 * part(t, RIP - 60, RIP), arm: 18, c: ['#0b0712', '#2a1a3c', '#5d3f7e', '#160d22'] }));
                g.restore();
                if (t < RIP)
                    for (let i = times(1); i--;)
                        F.puff('fog', hx + rnd(-30, 30) * k, hy - up * rnd(10, 90) * k, rnd(-20, 20), -up * rnd(10, 50), 5 * k, rnd(10, 18) * k, .4, { a: .22 });
            }
            const back = over(t, BACK);
            for (let i = 0; i < N; i++) {
                const d = Math.abs(((i / N + .5) % 1) - .5) * 2, q = spring(part(t, OPEN[0] - 90 + d * 170, OPEN[0] + 70 + d * 170)) * (1 - both(clamp(back * 1.5 - d * .5)));
                if (q <= .02)
                    continue;
                const [x, y, nx, ny] = round(me, i / N + (up > 0 ? 0 : .5), mix(-7, 5, q) * k);
                at(g, x, y, Math.atan2(ny, nx), mix(.3, 1, q), q, () => facet(g, 12.5 * k, 0, Math.max(0, 1 - Math.abs(t - OPEN[1] - d * 60) / 120), Math.min(1, q * 2)));
            }
            if (!shut && t >= OPEN[1]) {
                shut = true;
                thump(w, me, 5);
            }
            if (!free && t >= RIP) {
                free = true;
                thump(w, me, 9);
                for (let i = 26; i--;) {
                    const b = up * -Math.PI / 2 + rnd(-1.2, 1.2), z = rnd(80, 420);
                    F.spark(me.x + rnd(-30, 30), top, Math.cos(b) * z, Math.sin(b) * z, 'force', { fall: 0, life: rnd(.2, .45) });
                }
            }
        } };
});
export const bulwark = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, l = [me, ...cards(w).filter((p) => p.t - v.t > 6).sort((a, b) => Math.hypot(a.x - me.x, (a.y - me.y) * 1.6) - Math.hypot(b.x - me.x, (b.y - me.y) * 1.6)).slice(0, 4)], UP = 230, A = 1.05, C = Math.cos(A), N = Math.sin(A), L = 58 * k, DOWN = [1130, 1360];
    const walls = l.map((p, i) => ({ p, T: 60 + i * 80, H: p.h * .8 + 14 * k, hit: 0 })), shots = [0, 1, 2].map((i) => { const o = walls[i % walls.length], x = o.p.x + rnd(-.12, .12) * o.p.w, y = o.p.t + o.p.h - o.H * .62, T = 640 + i * 130; return { o, x, y, T, far: reach(x, y, A, L), done: false }; });
    return { ms: DOWN[1] + 40, begin() { press(S, me.el, .4); }, step(t) {
            for (const o of walls) {
                const q = spring(part(t, o.T, o.T + UP)) * (1 - inn(clamp(over(t, DOWN)), 1.7)), lit = Math.max(0, 1 - part(t, o.T + 60, o.T + UP + 120)) * .7 + (o.hit ? Math.exp(-(t - o.hit) / 130) : 0);
                if (q <= 0)
                    continue;
                at(g, o.p.x + (o.hit ? jolt(t, o.hit, 60, 14) * 2.4 : 0), o.p.t + o.p.h + 3, 0, 1, 1, () => wall(g, o.p.w * .98, o.H * q, Math.min(1, lit)));
                if (t > o.T && t < o.T + 90 && often(.8))
                    F.spark(o.p.x + rnd(-.5, .5) * o.p.w, o.p.t + o.p.h, rnd(-40, 40), rnd(-160, -30), 'force');
            }
            for (const s of shots) {
                if (t < s.T - 200)
                    continue;
                const f = (1 - inn(part(t, s.T - 200, s.T), 1.1)) * s.far, z = Math.max(0, t - s.T) / 1000, al = 1 - part(z, .24, .46);
                if (al <= 0)
                    continue;
                if (!s.done && t >= s.T) {
                    s.done = true;
                    s.o.hit = t;
                    fan(w, s.x, s.y, A + Math.PI, 1.1, 16, 330, 'force');
                    shove(S, s, { push: 4, far: 70, list: rest(w) });
                }
                g.globalAlpha = al;
                at(g, s.x - C * f - z * 130 * k, s.y - N * f - z * 170 * k + 900 * k * z * z, A - z * 11, 1, 1, () => { if (z)
                    g.translate(L * .5, 0); arrow(g, L, 4.8 * k, ['#e9d9b4', '#dfe6ef', '#b5463a', '#8a2f2a']); });
                g.globalAlpha = 1;
            }
            if (t > DOWN[0] && t < DOWN[1] && often(.8)) {
                const o = walls[(Math.random() * walls.length) | 0];
                F.spark(o.p.x + rnd(-.5, .5) * o.p.w, o.p.t + o.p.h, rnd(-60, 60), rnd(-50, 0), 'force');
            }
        } };
});
export const giantsMight = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, room = Math.min((v.w - 14) / me.w, 1.62), SIGN = [40, 300], GROW = [380, 560, 740], STOMP = 1010, SHED = 1180, HOME = [1190, 1430], b = lift(w, me), N = 10;
    let down = false, stomp = false, i0 = 0;
    const size = (t) => 1 + (room - 1) * (GROW.reduce((a, T, i) => a + [.3, .33, .37][i] * spring(part(t, T, T + 200)), 0)) * (1 - both(over(t, HOME))), z1 = clamp(me.x, v.l + me.w * room / 2 + 4, v.l + v.w - me.w * room / 2 - 4) - me.x, zy = clamp(me.y, v.t + me.h * room / 2 + 20 * k, v.t + v.h - me.h * room / 2 - 20 * k) - me.y;
    const rocks = Array.from({ length: N }, (_, i) => { const q = i / N, [x, y] = round(me, q, 0); return { x: x - me.x, y: y - me.y, W: rnd(17, 25) * k, H: rnd(11, 15) * k, T: 330 + i * 34 + rnd(0, 30), a: rnd(-.3, .3), seed: i + 1, sx: x + rnd(-90, 90) * k, sy: v.t + v.h * .5 + (me.y > v.y ? -1 : 1) * rnd(-70, 70), v: rnd(-160, 160) }; });
    return { ms: HOME[1] + 160, begin() { b.up(); for (const p of near(w, me, 9)) {
            const dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 1, f = 24 * k * Math.exp(-d / 170);
            go(w, p, GROW[0], HOME[1], (t) => { const q = (size(t) - 1) / (room - 1 || 1), e = jolt(t, STOMP, 100, 24); return { x: dx / d * f * q, y: dy / d * f * q - 5 * e * (t > STOMP ? 1 : 0), r: clamp(dx / 80, -1, 1) * f * .12 * q }; }, 60);
        } }, step(t) {
            if (b.off)
                return;
            const z = size(t), g1 = clamp((z - 1) / (room - 1 || 1)), lift1 = hump(t, STOMP - 190, STOMP) * 20 * k, sh = GROW.reduce((a, T) => a + hump(t, T, T + 130), 0), x = z1 * g1 + Math.sin(t / 8) * 1.8 * sh, y = zy * g1 - lift1, j = jolt(t, STOMP, 80, 22) * .04 * (t > STOMP ? 1 : 0);
            const pose = { x, y, r: -4 * hump(t, STOMP - 190, STOMP), sx: z * (1 + j), sy: z * (1 - j * 1.6) };
            b.draw(pose);
            const cut = over(t, SIGN), cool = 1 - part(t, SHED - 40, HOME[1] - 60);
            on(g, me, pose, () => { g.translate(me.w * .27, 0); groove(g, 'giant', Math.min(me.h * .38, 26 * k), cut, 1, cool); });
            for (const o of rocks) {
                const q = part(t, o.T, o.T + 190), off = t - SHED;
                if (q <= 0)
                    continue;
                {
                    const e = inn(q, 1.6), px = me.x + x + o.x * pose.sx, py = me.y + y + o.y * pose.sy;
                    if (off > 0) {
                        const s = off / 1000, al = 1 - part(off, 170, 330);
                        if (al <= 0)
                            continue;
                        g.globalAlpha = al;
                        at(g, px + o.v * s, py + 40 * s + 900 * s * s * k, o.a + o.v * s * .02, 1, 1, () => slab(g, o.W, o.H, o.seed));
                        g.globalAlpha = 1;
                    }
                    else
                        at(g, mix(o.sx, px, e), mix(o.sy, py, e) - Math.sin(q * Math.PI) * 30 * k, o.a + (1 - e) * 4, mix(.5, 1, Math.min(1, q * 3)) * (1 + .12 * g1), mix(.5, 1, Math.min(1, q * 3)) * (1 + .12 * g1), () => slab(g, o.W, o.H, o.seed));
                }
                if (q >= 1 && !((o).on)) {
                    (o).on = true;
                    for (let i = 5; i--;)
                        F.shard(me.x + x + o.x * z, me.y + y + o.y * z, rnd(-150, 150), rnd(-160, 20), rnd(1.6, 4) * k, ['#b9ad9b', '#5b5148', ''], { life: rnd(.3, .6) });
                }
            }
            while (i0 < 3 && t >= GROW[i0]) {
                i0++;
                shove(S, me, { push: 5 + i0 * 2, far: 170, list: [] });
                dust(w, me.x, me.y + me.h * .5 * z, me.w * .7, 8);
            }
            if (cut > 0 && cut < 1 && often(.9))
                F.spark(me.x + me.w * .27 + rnd(-16, 16) * k, me.y + rnd(-14, 14) * k, rnd(-120, 120), rnd(-160, 0), 'gold');
            if (!stomp && t >= STOMP) {
                stomp = true;
                dust(w, me.x + x, me.y + y + me.h * .5 * z, me.w * .9, 22);
                for (let i = 22; i--;)
                    F.shard(me.x + x + rnd(-.6, .6) * me.w * z, me.y + y + me.h * .5 * z, rnd(-240, 240), rnd(-320, -40), rnd(2, 5) * k, ['#b9ad9b', '#5b5148', ''], { life: rnd(.4, .8), vz: rnd(40, 200) });
            }
            if (!down && t >= HOME[1]) {
                down = true;
                b.down(.5);
                shove(S, me, { push: 6, far: 100, list: rest(w) });
            }
        } };
});
export const runicShield = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = roomy(w, 74 * k, 130), a = 1.0, C = Math.cos(a), N = Math.sin(a), R = 21 * k, W = Math.min(p.w * .4, 62 * k), H = 19 * k, RISE = [90, 330], HIT = 480, REST = 1000, FADE = [1200, 1430], sy0 = p.t - 12 * k, x = p.x, ty = sy0 - H - R * .8, far = reach(x, ty, a, R * 2), dir = p.x > w.view.x ? -1 : 1;
    let hit = false, lay1 = false;
    return { ms: FADE[1] + 40, begin() { press(S, me.el, .5); if (p.el !== me.el)
            go(w, p, HIT - 20, HIT + 260, (t) => ({ y: 3 * jolt(t, HIT, 80, 20) * (t > HIT ? 1 : 0) }), 16); }, step(t) {
            const q = both(over(t, RISE)), out1 = over(t, FADE), j = jolt(t, HIT, 90, 20) * (t > HIT ? 1 : 0), X = mix(me.x, x, q), Y = mix(me.y, sy0, q) - 34 * k * Math.sin(q * Math.PI) + 6 * j * k + inn(out1, 2) * p.h * .8, hot = t < HIT ? .25 : Math.exp(-(t - HIT) / 420) + .2;
            if (t > RISE[0]) {
                g.save();
                if (out1 > 0) {
                    g.beginPath();
                    g.rect(0, 0, S.w, p.t + 6);
                    g.clip();
                }
                const z = mix(.4, 1, Math.min(1, q * 2));
                at(g, X, Y, (1 - q) * dir * 2.4 + .03 * j, z, z, () => { slab(g, W, H, 4); for (const [m, id] of ([[-.56, 'ward'], [0, 'ward'], [.56, 'ward']])) {
                    g.save();
                    g.translate(m * W, 0);
                    groove(g, id, H * .56, part(t, 170 + (m + .56) * 120, 330 + (m + .56) * 120), Math.min(1, hot * 1.4));
                    g.restore();
                } });
                g.restore();
            }
            if (t > HIT - 220) {
                const f = t < HIT ? (1 - inn(part(t, HIT - 220, HIT), 1.2)) * far : 0, z = part(t, HIT, REST), u = z < .62 ? z / .62 : 1, h = z < .62 ? Math.sin(u * Math.PI) * 58 * k : Math.sin(part(z, .62, .86) * Math.PI) * 13 * k, dx = dir * mix(0, 78 * k, out(z, 1.3)), fallTo = R * .2, al = 1 - part(t, FADE[0] - 60, FADE[0] + 120), rot = t < HIT ? (t - HIT) / 60 : dir * z * 13 * (1 - z * .35), n = t < HIT ? '19' : z < .8 ? ['7', '15', '11', '2', '16', '9'][Math.floor(t / 60) % 6] : '4';
                if (al > 0) {
                    g.globalAlpha = al;
                    at(g, x - C * f + dx, ty - N * f - h + z * fallTo, 0, 1, 1, () => d20(g, R, z >= .8 ? .0 : rot, n, z >= .8 ? ['#8b93a5', '#5c6478', '#3a4152', '#e8edf6'] : ['#f0a090', '#c8453a', '#7e1f24', '#fff4e8']));
                    g.globalAlpha = 1;
                }
            }
            if (!hit && t >= HIT) {
                hit = true;
                for (let i = 34; i--;) {
                    const b = -Math.PI / 2 + rnd(-1.3, 1.3), v = rnd(100, 480);
                    F.spark(x + rnd(-1, 1) * W * .6, sy0 - H, Math.cos(b) * v, Math.sin(b) * v, i % 3 ? 'gold' : 'fire');
                }
                for (let i = 9; i--;)
                    F.shard(x, sy0 - H, rnd(-220, 220), rnd(-260, -40), rnd(2, 5) * k, ['#b9ad9b', '#5b5148', '']);
                shove(S, { x, y: sy0 }, { push: 9, far: 110, list: rest(w, p) });
            }
            if (!lay1 && t >= mix(HIT, REST, .62)) {
                lay1 = true;
                fan(w, x + dir * 60 * k, ty + R, -Math.PI / 2, 1.2, 8, 130, 'paper');
            }
        } };
});
export const stormFate = timed((w) => {
    const { S, F, hi: g, me, k } = w, up = me.t > 120 * k ? -1 : 1, cx = me.x, cy = me.y + up * (me.h * .5 + 66 * k), GROW = [30, 420], SEE = [470, 640, 800], HIT = 980, IN = 1160, FADE = [1130, 1460], R = 19 * k, pick = Math.random() < .5 ? -1 : 1, dx = 34 * k;
    let hit = false, down = false;
    const puffs = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * TAU, d = i % 3 ? rnd(.55, 1) : rnd(0, .4); return { x: Math.cos(a) * d * 92 * k, y: Math.sin(a) * d * 34 * k, r: rnd(24, 40) * k, at: rnd(0, 150), s: rnd(0, 6), far: rnd(60, 130) * k * (i % 2 ? 1 : -1) }; });
    const flash = (t) => Math.max(...SEE.map((T, i) => (t < T ? 0 : Math.exp(-(t - T) / [90, 80, 170][i]))), t < HIT ? 0 : Math.exp(-(t - HIT) / 160));
    const kind = [['#f7d999', '#c98f3e', '#7c4f1c', '#fff8e4'], ['#a9b8dc', '#5a6796', '#2c3560', '#eef2ff']];
    return { ms: FADE[1] + 20, begin() { go(w, me, IN - 30, FADE[1], (t) => { const h = jolt(t, IN, 110, 26) * (t > IN ? 1 : 0); return { y: -up * 6 * h, sx: 1 + .03 * h, sy: 1 - .07 * h }; }, 30); }, step(t) {
            const f = flash(t), go1 = over(t, FADE), body = (front) => { for (const [i, p] of puffs.entries()) {
                if ((i % 2 === 0) !== front)
                    continue;
                const q = out(part(t, GROW[0] + p.at, GROW[1] + p.at), 2), al = Math.min(1, q * 1.6) * (1 - go1);
                if (al <= 0)
                    continue;
                const x = cx + mix(p.far + p.x, p.x, q) + Math.sin(t / 420 + p.s) * 4 + p.x * go1 * .8, y = cy + p.y + Math.cos(t / 380 + p.s) * 3 + go1 * up * 16, r = p.r * mix(.5, 1, q) * (1 + go1 * .4), l = g.createRadialGradient(x - r * .2, y - r * .35, r * .05, x, y, r), b = f * .8;
                l.addColorStop(0, `rgba(${mix(112, 226, b)}, ${mix(120, 232, b)}, ${mix(150, 255, b)}, ${al * .95})`);
                l.addColorStop(.6, `rgba(${mix(54, 128, b)}, ${mix(58, 138, b)}, ${mix(84, 196, b)}, ${al * .8})`);
                l.addColorStop(1, 'rgba(30, 32, 52, 0)');
                g.fillStyle = l;
                g.beginPath();
                g.arc(x, y, r, 0, TAU);
                g.fill();
            } };
            body(false);
            for (const m of [-1, 1]) {
                const mine = m === pick, see = Math.max(f, part(t, SEE[2], HIT) * .9), fall = mine ? inn(part(t, HIT + 50, IN), 1.9) : 0, al = mine ? (t > HIT ? 1 : see) * (1 - part(t, IN - 20, IN)) : see * (1 - part(t, HIT, HIT + 180));
                if (al <= .02)
                    continue;
                g.globalAlpha = al;
                at(g, mix(cx + m * dx, me.x, fall), mix(cy, me.y, fall) + Math.sin(t / 130 + m) * 2.4 * (1 - fall), 0, 1, 1, () => d20(g, R, Math.sin(t / 240 + m) * .3 + fall * 5 * m, m > 0 ? '20' : '1', kind[m > 0 ? 0 : 1]));
                g.globalAlpha = 1;
            }
            body(true);
            if (t > HIT && t < HIT + 130) {
                const x = cx + pick * dx;
                bolt(g, { x: x + pick * 26 * k, y: cy + up * 36 * k }, { x, y: cy }, '#9db8ff', 1.2 * k);
            }
            if (!hit && t >= HIT) {
                hit = true;
                for (let i = 26; i--;) {
                    const b = rnd(0, TAU), v = rnd(80, 380);
                    F.spark(cx + pick * dx, cy, Math.cos(b) * v, Math.sin(b) * v, 'elec', { fall: 60, life: rnd(.15, .4) });
                }
                shove(S, { x: cx, y: cy }, { push: 5, far: 110, list: rest(w) });
            }
            if (!down && t >= IN) {
                down = true;
                thump(w, me, 11);
                for (let i = 22; i--;) {
                    const [x, y, nx, ny] = round(me, rnd(0, 1), 1);
                    F.spark(x, y, nx * rnd(60, 260), ny * rnd(60, 260), 'elec', { fall: 0, life: rnd(.18, .4) });
                }
            }
            if (t > GROW[1] && t < FADE[0] && up < 0 && often(.7))
                F.dot('s', cx + rnd(-70, 70) * k, cy + 22 * k, rnd(-8, 8), 330, { ramp: RAMP.ice, r: .8, life: .16, len: .03, fall: 500 });
        } };
});
export const WAYS = {
    'fighting-spirit': [fightingSpirit, 1500], 'strength-before-death': [strengthBeforeDeath, 1660],
    'manifest-echo': [manifestEcho, 1540], 'echo-swap': [echoSwap, 1020], 'echo-avatar': [echoAvatar, 1700], 'shadow-martyr': [shadowMartyr, 1160], 'reclaim-potential': [reclaim, 1440],
    'psi-replenish': [psiReplenish, 1380], 'psi-powered-leap': [psiLeap, 1600], 'guarded-mind': [guardedMind, 1430], 'bulwark-of-force': [bulwark, 1460],
    'giants-might': [giantsMight, 1650], 'runic-shield': [runicShield, 1530], 'storm-rune-fate': [stormFate, 1540],
};
