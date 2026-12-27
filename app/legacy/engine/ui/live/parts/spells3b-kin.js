// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells3b-kin.js
import { part, mix, inn, out, both, rnd, shove } from '../kit.js';
import { foe, round } from '../holds/first.js';
import { other } from '../ways.js';
import { often, timed, times } from './circle1-draw.js';
import { sword } from './cantrips-draw.js';
import { at, hash, ink, poly, TAU } from './druid-draw.js';
import { line } from './spells2a-draw.js';
import { fabric } from './rogue-draw.js';
import { band, coil, diamond, ember, script, tower } from './spells3b-draw.js';
import { cards, dust, dye, go, hump, near, on, once, pic, rest, slab } from './spells3b-kit.js';
const PAIR = [['#b8542c', '#ffb066', '#ffe2b8'], ['#2f7f86', '#7fe0d4', '#dcfff6']];
function braid(g, pts, w, a, b) {
    const n = pts.length, i0 = Math.floor(a * n), i1 = Math.floor(b * n);
    if (i1 - i0 < 2)
        return;
    const strand = (s) => { const l = []; for (let i = i0; i <= i1; i++) {
        const p = pts[i % n], q = pts[(i + 1) % n], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, z = Math.sin(i * .72 + s * Math.PI) * w * .5;
        l.push([p[0] - (q[1] - p[1]) / d * z, p[1] + (q[0] - p[0]) / d * z]);
    } return l; };
    const A = [strand(0), strand(1)];
    for (let i = 0; i < 2; i++)
        line(g, (A[i]), [[w * .95, 'rgba(26, 18, 30, .9)'], [w * .66, PAIR[i][1]], [w * .2, PAIR[i][2]]]);
    for (let i = 0; i + 5 < A[0].length; i += 9)
        line(g, (A[0].slice(i, i + 5)), [[w * .95, 'rgba(26, 18, 30, .9)'], [w * .66, PAIR[0][1]], [w * .2, PAIR[0][2]]]);
}
export const fastFriends = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = other(w, 90), solo = p.el === me.el, RUN = 460, PULL_IN = 640, HOP = [700, 880, 1060], ms = 1300, dx = p.x - me.x, dy = p.y - me.y, gx = Math.max(0, Math.abs(dx) - (me.w + p.w) / 2), gy = Math.max(0, Math.abs(dy) - (me.h + p.h) / 2), side = Math.abs(dx) > me.w * .5, X = side ? Math.sign(dx) * (gx / 2 + 1) : dx / 2, Y = side ? dy / 2 : Math.sign(dy) * (gy / 2 + 1), bump = once();
    const pose = (s, t) => { const a = inn(part(t, RUN, PULL_IN), 1.8) * (1 - both(part(t, ms + 40, ms + 260))), h = HOP.reduce((q, T) => q + hump(t, T, T + 150), 0), sq = hump(t, PULL_IN, PULL_IN + 90), l = side ? Math.sign(dx) : 0; return { x: s * X * a, y: s * Y * a - 15 * k * h, r: s * l * 3.2 * a * (1 - .4 * h) + (t > HOP[0] ? 4 * Math.sin((t - HOP[0]) / 180 * Math.PI) * a : 0), sx: 1 - .05 * sq, sy: 1 + .05 * sq - .03 * hump(t, RUN, PULL_IN) }; };
    return { ms, begin() { go(w, me, RUN - 40, ms + 280, (t) => pose(1, t), 80); if (!solo)
            go(w, p, RUN - 40, ms + 280, (t) => pose(-1, t), 80); dye(w, me, 'brightness(1.2) sepia(.35)', PULL_IN, ms + 300, .15, .8); if (!solo)
            dye(w, p, 'brightness(1.15) hue-rotate(12deg) saturate(1.3)', PULL_IN, ms + 300, .15, .8); }, step(t, o) {
            const boxes = (solo ? [[me, 1]] : [[me, 1], [p, -1]]).map(([q, s]) => { const z = pose((s), t), T = (q); return { x: T.x + (z.x || 0), y: T.y + (z.y || 0), w: T.w, h: T.h, r: (z.r || 0) * Math.PI / 180 }; }), grow = both(part(t, 20, RUN)), pad = mix(11, 5, part(t, RUN, PULL_IN)) * k, pts = band(boxes, pad, 150);
            if (o <= 0) {
                braid(g, pts, 9 * k, 0, grow);
                if (grow < 1) {
                    const [x, y] = pts[Math.min(149, Math.floor(grow * 150))];
                    F.light(g, x, y, 24 * k, .7, '255, 226, 170');
                    if (often(.8))
                        F.spark(x, y, rnd(-40, 40), rnd(-40, 40), Math.random() > .5 ? 'gold' : 'heal');
                }
            }
            bump(t >= PULL_IN, () => { const x = (boxes[0].x + (boxes[1] || boxes[0]).x) / 2, y = (boxes[0].y + (boxes[1] || boxes[0]).y) / 2; for (let i = 0; i < 16; i++)
                F.spark(x, y, rnd(-170, 170), rnd(-190, 30), i % 2 ? 'gold' : 'mana'); shove(S, { x, y }, { push: 5, far: 110, list: rest(w, p) }); });
            if (o > 0) {
                const l = pts.map(([x, y], i) => w.pull(x, y, o - (i % 30)));
                if (l[29][2] < 1)
                    braid(g, l.map(([x, y]) => ([x, y])), 9 * k * (1 - .6 * l[0][2]), 0, 1);
            }
        } };
});
export const auraOfVitality = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 1360, N = Math.min(80, Math.round(38 * w.f)), hurt = near(w, me).slice(0, 5), R = Math.max(150 * k, Math.min(v.w, v.h) * .46), healed = hurt.map(() => once());
    const bugs = Array.from({ length: N }, (_, i) => ({ a: hash(i) * TAU, d: (.25 + .75 * Math.sqrt(hash(i + 7))) * R, s: hash(i + 13), at: 60 + 260 * hash(i + 21), to: hurt[i % 3 ? i % Math.max(1, hurt.length) : -1] }));
    const cuts = hurt.map((p, i) => ({ p, T: 560 + i * 110, l: [0, 1, 2].map((j) => ({ x: p.x + (hash(i * 7 + j) - .5) * p.w * .56, y: p.y + (hash(i * 9 + j) - .5) * p.h * .3, L: (12 + 9 * hash(i + j)) * k, a: .9 + .5 * hash(i * 3 + j) })) }));
    return { ms, begin() {
            go(w, me, 0, ms, (t) => ({ y: -4 * hump(t, 60, 420), sx: 1 + .03 * (hump(t, 40, 400) + hump(t, 560, 920)), sy: 1 + .07 * (hump(t, 40, 400) + .6 * hump(t, 560, 920)) }), 60);
            dye(w, me, 'brightness(1.3) sepia(.35) hue-rotate(25deg) saturate(1.5)', 60, ms + 260, .2, .75);
            for (const c of cuts) {
                go(w, c.p, c.T - 60, c.T + 460, (t) => ({ y: 4 * (1 - part(t, c.T, c.T + 200)) * part(t, c.T - 60, c.T) - 6 * hump(t, c.T + 120, c.T + 460), sy: 1 + .06 * hump(t, c.T + 120, c.T + 460) }), 26);
                dye(w, c.p, 'brightness(1.35) sepia(.25) hue-rotate(30deg)', c.T + 60, c.T + 620, .25, .4);
            }
        }, step(t, o) {
            F.light(lo, me.x, me.y, me.w * .95, .4 * part(t, 40, 260) * (1 - part(o, 0, 260)), '206, 255, 150');
            for (const c of cuts) {
                const come = part(t, 60, 260), heal = both(part(t, c.T, c.T + 300));
                if (heal >= 1)
                    continue;
                for (const [j, n] of c.l.entries()) {
                    const L = n.L * come * (1 - heal), x = Math.cos(n.a) * L, y = Math.sin(n.a) * L;
                    line(g, ([[n.x - x, n.y - y], [n.x + 1.4, n.y - .6], [n.x + x, n.y + y]]), [[4.6 * k * (1 - heal * .5), 'rgba(60, 6, 14, .85)'], [2.4 * k * (1 - heal * .6), heal > .1 ? '#fff0b4' : '#ef5a55']]);
                    void j;
                }
            }
            for (const c of cuts)
                healed[cuts.indexOf(c)](t > c.T + 240, () => { for (let i = 0; i < 9; i++)
                    F.spark(c.p.x + rnd(-.4, .4) * c.p.w, c.p.y + rnd(-.3, .3) * c.p.h, rnd(-20, 20), rnd(-90, -20), 'leaf', { life: rnd(.3, .6), fall: -20 }); });
            g.save();
            g.globalCompositeOperation = 'lighter';
            for (const [i, b] of bugs.entries()) {
                const u = out(part(t, b.at, b.at + 420), 1.6);
                if (u <= 0)
                    continue;
                const a = b.a + t / (900 + 500 * b.s), d = b.d * u * (.9 + .1 * Math.sin(t / 200 + i));
                let x = me.x + Math.cos(a) * d, y = me.y + Math.sin(a) * d * .72, al = 1;
                const c = b.to && cuts.find((n) => n.p.el === b.to.el);
                if (c) {
                    const q = both(part(t, c.T - 220 - 60 * b.s, c.T + 60 * b.s)), n = c.l[i % 3];
                    x = mix(x, n.x + (b.s - .5) * n.L, q);
                    y = mix(y, n.y, q);
                    al = 1 - part(t, c.T + 120, c.T + 300);
                }
                const [X, Y, q] = w.pull(x, y, o);
                if (q >= 1 || al <= 0)
                    continue;
                const r = (2 + 1.6 * b.s) * k * (.7 + .3 * Math.sin(t / 90 + i * 2)) * al;
                ember(g, X, Y, r, b.s > .4 ? '190, 255, 110' : '255, 226, 120', .85 * al);
            }
            g.restore();
        } };
});
export const beaconOfHope = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, DUSK = 240, UP = 430, A = 500, B = 1240, ms = 1380, H = Math.max(62 * k, Math.min(116 * k, me.y - v.t - 8)), foot = me.y - H < v.t ? me.t + me.h - 4 : me.y + me.h * .2, lamp = foot - H * .805, all = cards(w), R = Math.hypot(v.w, v.h), lit = once();
    const base = Math.atan2(v.y - lamp, v.x - me.x) - Math.PI, turn = (t) => base + TAU * both(part(t, A, B)), when = all.map((p) => { const a = ((Math.atan2(p.y - lamp, p.x - me.x) - base) % TAU + TAU) % TAU / TAU; let q0 = 0, q1 = 1; for (let i = 0; i < 14; i++) {
        const m = (q0 + q1) / 2;
        if (both(m) < a)
            q0 = m;
        else
            q1 = m;
    } return { p, at: mix(A, B, q0) }; });
    return { ms, begin() {
            go(w, me, DUSK - 100, UP + 120, (t) => ({ y: 5 * hump(t, UP - 60, UP + 110), sy: 1 - .08 * hump(t, UP - 60, UP + 110) }), 16);
            for (const { p, at: T } of when) {
                go(w, p, T - 40, ms + 200, (t) => { const z = out(part(t, T - 40, T + 130)) * (1 - both(part(t, ms - 80, ms + 180))); return { y: -7 * z, sx: 1 + .03 * z, sy: 1 + .05 * z }; }, 46);
                S.move(p.el, [{ filter: 'none' }, { filter: 'brightness(1.8) sepia(.35)', offset: .14 }, { filter: 'brightness(1.18) sepia(.25)', offset: .4 }, { filter: 'none' }], { delay: T - 40, duration: ms + 260 - T, easing: 'linear' });
            }
        }, step(t, o) {
            const d = both(part(t, 0, DUSK)) * (1 - both(part(t, B - 60, ms + 120))), a = turn(t), on1 = part(t, UP, A + 40) * (1 - part(o, -40, 90));
            if (d > .004) {
                lo.fillStyle = `rgba(10, 13, 38, ${.68 * d})`;
                lo.beginPath();
                lo.rect(v.l, v.t, v.w, v.h);
                for (const { p, at: T } of when)
                    if (t > T)
                        lo.roundRect(p.l, p.t - 7 * part(t, T, T + 130), p.w, p.h, 10);
                lo.fill('evenodd');
            }
            if (on1 > 0) {
                lo.save();
                lo.translate(me.x, lamp);
                lo.rotate(a);
                const l = lo.createLinearGradient(0, 0, R, 0);
                l.addColorStop(0, `rgba(255, 240, 180, ${.62 * on1})`);
                l.addColorStop(.5, `rgba(255, 228, 150, ${.26 * on1})`);
                l.addColorStop(1, 'rgba(255, 220, 140, 0)');
                lo.fillStyle = l;
                for (const z of [1, .84, .69, .55, .42, .3, .19]) {
                    lo.globalAlpha = .24 + .1 * (1 - z);
                    lo.beginPath();
                    lo.moveTo(0, -4 * k * z);
                    lo.lineTo(R, -R * .17 * z);
                    lo.lineTo(R, R * .17 * z);
                    lo.lineTo(0, 4 * k * z);
                    lo.closePath();
                    lo.fill();
                }
                lo.restore();
            }
            const up = out(part(t, 60, UP), 1.7), [X, Y, q] = w.pull(me.x, foot, o);
            if (up <= 0 || q >= 1)
                return;
            lit(t >= UP, () => { dust(w, me.x, foot, 24 * k, 8); });
            g.save();
            g.beginPath();
            g.rect(v.l - 50, v.t - 200, v.w + 100, (o > 0 ? v.h + 400 : foot - v.t + 200));
            g.clip();
            at(g, X, Y + (1 - up) * H * 1.02, q * 2, 1 - .86 * q, 1 - .86 * q, () => tower(g, H, on1));
            g.restore();
            if (t > 120 && t < UP && often(.8))
                F.puff('dust', me.x + rnd(-1, 1) * H * .2, foot, rnd(-70, 70), rnd(-20, 0), 4 * k, rnd(9, 16) * k, .35, { a: .6 });
        } };
});
export const crusadersMantle = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, LAND = 420, WIDE = 820, ms = 1420, all = near(w, me).slice(0, 6), Wm = Math.min(v.w * .96, me.w + 210 * k), Hm = Math.min(v.h * .5, 230 * k), cx = Math.max(v.l + Wm / 2 + 2, Math.min(v.l + v.w - Wm / 2 - 2, me.x)), land = once(), arms = all.map((p, i) => ({ p, at: WIDE - 80 + i * 55 })), ring = arms.map(() => once());
    const cloth = (t) => { const f = part(t, 0, LAND), e = inn(f, 1.5), s = both(part(t, LAND - 60, WIDE)), top0 = v.t - 90 * k, ty = mix(top0, me.t + 4, e), gust = Math.sin(t / 120); return (u, y) => { const half = mix(mix(34 * k, me.w * .46, e), Wm / 2, y ** .8 * s), x = mix(me.x, cx, y * s) + (u - .5) * 2 * half, len = mix(120 * k, Hm, s), side = Math.abs(u - .5) * 2; return [x + Math.sin(u * 14 + t / 110) * 5 * k * y, ty + y * len * (1 - .1 * side * side) - (1 - e) * y * 40 * k * Math.abs(gust) - 7 * k * (1 - y) * (1 - side) + Math.sin(u * 16 + t / 90) * 5 * k * y]; }; };
    return { ms, begin() {
            go(w, me, LAND - 20, ms + 100, (t) => ({ y: 9 * hump(t, LAND - 20, LAND + 170) - 4 * part(t, WIDE, WIDE + 160) * (1 - part(t, ms - 40, ms + 90)), sy: 1 - .13 * hump(t, LAND - 20, LAND + 170) }), 60);
            dye(w, me, 'brightness(1.2) sepia(.4) hue-rotate(-14deg) saturate(1.5)', LAND, ms + 360, .12, .75);
            for (const a of arms) {
                go(w, a.p, a.at - 40, ms + 160, (t) => { const z = both(part(t, a.at - 40, a.at + 120)) * (1 - both(part(t, ms - 20, ms + 150))); return { y: -6 * z - 4 * hump(t, a.at + 60, a.at + 200) }; }, 40);
            }
        }, step(t, o) {
            const f = cloth(t), fade = part(o, 0, 330), C = ['#5c0f1e', '#b3243a', '#ef6a5e'];
            const draw = (c) => { const F2 = (u, y) => { const [x, Y] = f(u, y), [a, b] = o > 0 ? w.pull(x, Y, o - (1 - y) * 60) : [x, Y]; return [a, b]; }; fabric(c, F2, 7, C, 7); for (const [lw, col] of ([[8 * k, '#6b430f'], [5.4 * k, '#f3c25a'], [1.6 * k, '#fff3c4']])) {
                poly(c, Array.from({ length: 41 }, (_, i) => F2(i / 40, .975)));
                c.strokeStyle = col;
                c.lineWidth = lw * (1 - fade * .7);
                c.lineJoin = c.lineCap = 'round';
                c.stroke();
            } };
            if (o < 540) {
                if (t < LAND - 40)
                    draw(g);
                else
                    w.gaps(lo, () => draw(lo));
            }
            land(t >= LAND, () => { dust(w, me.x, me.t + me.h, me.w * .5, 10); shove(S, me, { push: 10, far: 150, list: rest(w) }); });
            const tie = part(t, LAND - 40, LAND + 60) * (1 - part(o, 0, 160));
            if (tie > 0) {
                const y = me.t + 9 * hump(t, LAND - 20, LAND + 170) + 3;
                g.save();
                g.globalAlpha = tie;
                poly(g, [[me.l + 3, y - 3], [me.l + me.w - 3, y - 3], [me.l + me.w - 13 * k, y + 11 * k], [me.x, y + 6 * k], [me.l + 13 * k, y + 11 * k]], true);
                ink(g, C[1], 1.8);
                poly(g, [[me.l + 13 * k, y + 11 * k], [me.x, y + 6 * k], [me.l + me.w - 13 * k, y + 11 * k]]);
                g.strokeStyle = '#f3c25a';
                g.lineWidth = 3 * k;
                g.stroke();
                g.beginPath();
                g.arc(me.x, y + 5 * k, 8 * k, 0, TAU);
                ink(g, '#f3c25a', 1.8);
                poly(g, Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU, r = (i % 2 ? 2.6 : 6) * k; return [me.x + Math.cos(a) * r, y + 5 * k + Math.sin(a) * r]; }), true);
                g.fillStyle = '#fff8dc';
                g.fill();
                g.restore();
            }
            for (const [i, a] of arms.entries()) {
                const u = out(part(t, a.at, a.at + 170), 1.8), L = Math.min(58 * k, a.p.h * 1.1), sx = a.p.x >= me.x ? 1 : -1, x = a.p.x + sx * a.p.w * .3, y = a.p.t - 4 * k;
                if (u <= 0)
                    continue;
                const [X, Y, q] = w.pull(x, y, o);
                if (q >= 1)
                    continue;
                ring[i](u > .8, () => { for (let j = 0; j < 7; j++)
                    F.spark(x, y - L * .8, rnd(-90, 90), rnd(-110, 20), 'rad'); });
                F.light(g, X, Y - L * .4 * u, L * .6 * (1 - q), .5 * u, '255, 226, 140');
                g.save();
                g.globalAlpha = Math.min(1, u * 2);
                at(g, X, Y + L * .22, -Math.PI / 2 + sx * .24 + (1 - u) * sx * 1.1, u * (1 - .8 * q), u * (1 - .8 * q), () => { sword(g, L, 3.6 * k); g.globalCompositeOperation = 'lighter'; g.beginPath(); g.moveTo(0, -6 * k); g.lineTo(L * 1.05, 0); g.lineTo(0, 6 * k); g.closePath(); g.fillStyle = 'rgba(255, 214, 110, .5)'; g.fill(); });
                g.restore();
            }
        } };
});
export const removeCurse = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, SHOW = 220, GRAB = 380, OFF = 1020, BURN = 1240, END = 1800, sx = me.x < v.x ? 1 : -1, Wd = me.w + 8, Hd = me.h + 8, nx = -sx * .82, ny = .57, D = (Wd * .82 + Hd * .57) / 2, off = once(), pop1 = once(), ball = { x: me.x + sx * me.w * .34, y: Math.max(v.t + 34 * k, me.t - 40 * k) };
    const film = pic(Wd * 2, Hd * 2, (c) => { c.scale(2, 2); c.beginPath(); c.roundRect(0, 0, Wd, Hd, 12); c.clip(); const l = c.createLinearGradient(0, 0, Wd, Hd); l.addColorStop(0, '#241536'); l.addColorStop(1, '#120a1e'); c.fillStyle = l; c.fillRect(0, 0, Wd, Hd); const s = 11, n = Math.floor(Hd / (s * 1.35)); for (let i = 0; i < n; i++) {
        c.save();
        c.translate(7, (i + .75) * Hd / n - Hd / n * .2);
        script(c, Wd - 12, s, i + 3, 'rgba(202, 140, 255, .95)');
        c.restore();
    } c.strokeStyle = '#8f4fd8'; c.lineWidth = 2.4; c.beginPath(); c.roundRect(1, 1, Wd - 2, Hd - 2, 12); c.stroke(); });
    return { ms: END - 60, begin() {
            go(w, me, 60, OFF + 420, (t) => { const tug1 = part(t, GRAB, OFF), z = 1 - part(t, OFF, OFF + 300); if (t < OFF)
                return { y: 4 * part(t, 60, SHOW) - 5 * tug1, r: -sx * 2.6 * tug1 + Math.sin(t / 24) * .8 * (tug1 > 0 ? 1 : 0), sy: 1 - .04 * part(t, 60, SHOW) }; return { y: -5 * z * Math.cos((t - OFF) / 60) - 5 * hump(t, OFF + 60, OFF + 420), r: -sx * 2.6 * z * Math.cos((t - OFF) / 55), sy: 1 + .06 * hump(t, OFF + 60, OFF + 420) }; }, 70);
            S.move(me.el, [{ filter: 'brightness(1.8) sepia(.2)' }, { filter: 'none' }], { delay: OFF, duration: 520, easing: 'ease-out' });
        }, step(t) {
            if (t >= END)
                return;
            const peel = mix(-D - 4, D * .98, both(part(t, GRAB, OFF)) ** 1.15), a = both(part(t, 0, SHOW));
            if (t < OFF) {
                const s = -peel;
                on(g, me, { y: 4 * part(t, 60, SHOW) - 5 * part(t, GRAB, OFF), r: -sx * 2.6 * part(t, GRAB, OFF) }, () => {
                    const clip = (d) => { const far = 900, tx = -ny, ty = nx, px = nx * s, py = ny * s; g.beginPath(); g.moveTo(px + tx * far, py + ty * far); g.lineTo(px - tx * far, py - ty * far); g.lineTo(px - tx * far + nx * far * d, py - ty * far + ny * far * d); g.lineTo(px + tx * far + nx * far * d, py + ty * far + ny * far * d); g.closePath(); g.clip(); };
                    g.save();
                    clip(-1);
                    g.globalAlpha = .93 * a;
                    if (a < 1) {
                        g.beginPath();
                        for (let i = 0; i <= 30; i++)
                            g.lineTo(-Wd / 2 + Wd * i / 30, -Hd / 2 + Hd * a * 1.15 + Math.sin(i * 1.3) * 5);
                        g.lineTo(Wd / 2, -Hd / 2 - 4);
                        g.lineTo(-Wd / 2, -Hd / 2 - 4);
                        g.clip();
                    }
                    g.drawImage(film, -Wd / 2, -Hd / 2, Wd, Hd);
                    g.restore();
                    if (t > GRAB) {
                        g.save();
                        g.transform(1 - 2 * nx * nx, -2 * nx * ny, -2 * nx * ny, 1 - 2 * ny * ny, 2 * s * nx, 2 * s * ny);
                        clip(1);
                        g.drawImage(film, -Wd / 2, -Hd / 2, Wd, Hd);
                        g.beginPath();
                        g.roundRect(-Wd / 2, -Hd / 2, Wd, Hd, 12);
                        const l = g.createLinearGradient(nx * s, ny * s, nx * (s + 60), ny * (s + 60));
                        l.addColorStop(0, 'rgba(196, 150, 240, .85)');
                        l.addColorStop(.35, 'rgba(96, 60, 140, .8)');
                        l.addColorStop(1, 'rgba(50, 30, 80, .82)');
                        g.fillStyle = l;
                        g.fill();
                        g.strokeStyle = '#1a0f28';
                        g.lineWidth = 1.6;
                        g.stroke();
                        g.restore();
                        const px = nx * s, py = ny * s;
                        if (often(.7)) {
                            const u = rnd(-1, 1) * Hd * .7;
                            F.spark(me.x + px - ny * u, me.y + py + nx * u, rnd(-30, 30), rnd(-60, 10), 'rad', { life: rnd(.2, .4) });
                        }
                    }
                });
                const G = part(t, SHOW, GRAB);
                if (G > 0) {
                    const c0 = [nx * D, ny * D], r2 = 2 * (s - (c0[0] * nx + c0[1] * ny)), X = me.x + c0[0] + (t > GRAB ? nx * r2 : 0), Y = me.y + c0[1] + (t > GRAB ? ny * r2 : 0);
                    F.light(lo, X, Y, 60 * k, .5 * G, '255, 236, 180');
                    for (const e of [-1, 1])
                        at(g, X, Y, Math.atan2(ny, nx) + (t > GRAB ? 0 : Math.PI) + e * .3, 1, 1, () => { const b = 9 * k; g.beginPath(); g.moveTo(-4 * k, -b * .4); g.bezierCurveTo(b, -b * .9, 34 * k, -b * .8, 60 * k * G, -b * .3); g.lineTo(60 * k * G, b * .5); g.bezierCurveTo(30 * k, b * .7, b, b * .8, -4 * k, b * .4); g.closePath(); const l = g.createLinearGradient(0, 0, 60 * k, 0); l.addColorStop(0, 'rgba(255, 252, 236, .98)'); l.addColorStop(1, 'rgba(255, 226, 150, 0)'); g.fillStyle = l; g.fill(); });
                }
                return;
            }
            off(true, () => { shove(S, me, { push: 7, far: 130, list: rest(w) }); for (let i = 0; i < 14; i++) {
                const [x, y, ax, ay] = round(me, i / 14, 2);
                F.spark(x, y, ax * rnd(40, 170), ay * rnd(40, 170), 'rad');
            } });
            const c = both(part(t, OFF, BURN)), b = inn(part(t, BURN, END - 160), 1.3), r = mix(me.h * .7, 17 * k, out(part(t, OFF, OFF + 150), 1.5)) * (1 - b), x = mix(me.x + sx * me.w * .3, ball.x, c), y = mix(me.y - 10, ball.y, c);
            F.light(lo, x, y, 74 * k, .55 * (1 - part(t, END - 260, END - 60)), '255, 232, 170');
            if (r > 1.5)
                at(g, x, y, t / 260, 1, 1, () => { poly(g, Array.from({ length: 13 }, (_, i) => { const a1 = i / 13 * TAU, z = r * (.72 + .42 * hash(i + Math.floor(t / 90))); return [Math.cos(a1) * z, Math.sin(a1) * z]; }), true); ink(g, '#221433', 1.8, b > 0 ? '#ffcf7a' : '#8f4fd8'); for (let i = 0; i < 4; i++) {
                    g.beginPath();
                    g.moveTo(Math.cos(i * 1.7) * r * .8, Math.sin(i * 1.7) * r * .8);
                    g.lineTo(Math.cos(i * 1.7 + 2.2) * r * .4, Math.sin(i * 1.7 + 2.2) * r * .4);
                    g.strokeStyle = '#a868f0';
                    g.lineWidth = 1.4;
                    g.stroke();
                } });
            pop1(t > BURN, () => { for (let i = 0; i < 18; i++) {
                const a1 = rnd(0, TAU), s = rnd(40, 200);
                F.spark(x, y, Math.cos(a1) * s, Math.sin(a1) * s, 'rad', { life: rnd(.3, .6) });
            } });
            if (b > 0 && b < 1)
                for (let i = times(1.6); i--;) {
                    F.puff('rad', x + rnd(-r, r), y + rnd(-r, r), rnd(-14, 14), rnd(-80, -30), 4 * k, rnd(9, 16) * k, rnd(.2, .4), { a: .7, add: true });
                    F.dot('d', x + rnd(-r, r), y, rnd(-24, 24), rnd(-50, 0), { c: ['#8c7aa0', '#3a2c4a'], r: rnd(.8, 1.8) * k, fall: 90, life: rnd(.4, .7) });
                }
        } };
});
export const motivationalSpeech = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, BARS = 520, FLY = 560, OUT = 1560, END = 2000, all = cards(w), n = 5, up = Math.max(v.t + 26 * k, me.t - 8), burst = once();
    const dir = me.x < v.x ? 1 : -1, low = Math.min(v.t + v.h - 24, Math.max(me.y, v.t + v.h * .62)), pts = ([[me.x - dir * me.w * .34, me.t + me.h * .7], [me.x + dir * me.w * .06, me.t + me.h * .4], [me.x + dir * me.w * .2, me.t + me.h * .55], [me.x + dir * me.w * .42, up]]), x1 = pts[3][0], far = dir > 0 ? v.l + v.w : v.l;
    const deep = up - v.t < v.h * .4, y0 = deep ? low : up, wide = far - dir * 26 - x1;
    if (deep)
        pts.push([x1 + wide * .16, low]);
    for (let i = 0; i < 6; i++) {
        const u = (i + 1) / 6, z = deep ? .16 : 0;
        pts.push([x1 + wide * (z + (1 - z) * u), mix(y0, v.t + 40, Math.min(1, (i + 1.6) / 6)) + (i % 2 ? Math.min(46 * k, v.h * .07) + (y0 - v.t) / 6 : 0)]);
    }
    pts.push([far + dir * 70, v.t - 60]);
    const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), L = len.reduce((a, b) => a + b, 0), way = (s) => { let i = 0, d = s; while (i < len.length - 1 && d > len[i])
        d -= len[i++]; const u = Math.min(1, d / (len[i] || 1)); return ([mix(pts[i][0], pts[i + 1][0], u), mix(pts[i][1], pts[i + 1][1], u), Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0])]); }, head0 = len[0] + len[1] + len[2], head = (t) => t < FLY ? head0 * both(part(t, 90, FLY)) : head0 + (L - head0) * part(t, FLY, OUT);
    const lifts = all.map((p) => { let best = 1e9, s1 = 0; for (let s = head0; s < L; s += 14) {
        const [x, y] = way(s), d = Math.hypot((x - p.x) / (p.w * .5), (y - p.y) / (p.h * .5));
        if (d < best) {
            best = d;
            s1 = s;
        }
    } return { p, at: FLY + (s1 - head0) / (L - head0) * (OUT - FLY), best }; }), plus = lifts.map(() => once());
    return { ms: END - 60, begin() {
            go(w, me, 40, FLY + 240, (t) => { let y = 0; for (let i = 0; i < n; i++)
                y += 3 * hump(t, 60 + i * 80, 150 + i * 80); return { y: -y - 9 * hump(t, FLY - 40, FLY + 220), sy: 1 + .08 * hump(t, FLY - 40, FLY + 220) }; }, 46);
            dye(w, me, 'brightness(1.2) sepia(.45) saturate(1.4)', 60, OUT, .15, .7);
            for (const l of lifts) {
                go(w, l.p, l.at, l.at + 420, (t) => ({ y: -17 * k * hump(t, l.at, l.at + 380) * (l.best < 2.4 ? 1 : .5), r: dir * 1.8 * Math.sin(part(t, l.at, l.at + 400) * TAU), sy: 1 - .06 * hump(t, l.at + 320, l.at + 420) }), 24);
                S.move(l.p.el, [{ filter: 'none' }, { filter: 'brightness(1.5) sepia(.4) saturate(1.4)', offset: .2 }, { filter: 'brightness(1.12) sepia(.2)', offset: .6 }, { filter: 'none' }], { delay: l.at, duration: 700, easing: 'linear' });
            }
        }, step(t) {
            if (t >= END)
                return;
            const down = inn(part(t, FLY + 260, FLY + 560), 1.6), bw = me.w * .1;
            for (let i = 0; i < n; i++) {
                const u = out(part(t, 50 + i * 80, 220 + i * 80), 1.7) * (1 - down);
                if (u <= 0)
                    continue;
                const h = me.h * (.28 + .5 * i / (n - 1)) * u, x = me.x + dir * (i - (n - 1) / 2) * bw * 1.7, l = g.createLinearGradient(0, me.t + me.h - h, 0, me.t + me.h);
                l.addColorStop(0, '#fff0b8');
                l.addColorStop(1, '#d9952e');
                g.beginPath();
                g.roundRect(x - bw / 2, me.t + me.h - 5 - h, bw, h, [3, 3, 0, 0]);
                ink(g, l, 1.5);
            }
            const s = head(t), tail = Math.max(0, t < OUT - 260 ? 0 : inn(part(t, OUT - 260, END - 60), 1.4) * L), cut = Math.min(s, L), at1 = (a, b) => { const l = []; const [x, y] = way(a); l.push([x, y]); let d = 0; for (let i = 0; i < len.length; i++) {
                d += len[i];
                if (d > a && d < b)
                    l.push(pts[i + 1]);
            } const [X, Y] = way(b); l.push([X, Y]); return l; };
            if (cut > tail + 2) {
                line(g, (at1(tail, cut)), [[17 * k, 'rgba(255, 206, 90, .2)'], [8.6 * k, 'rgba(70, 40, 10, .9)'], [5.6 * k, '#ffc648'], [1.8 * k, '#fff8dc']]);
                if (s < L) {
                    const [x, y, a] = way(s);
                    F.light(lo, x, y, 60 * k, .5, '255, 214, 110');
                    at(g, x, y, a, 1, 1, () => { poly(g, [[22 * k, 0], [-7 * k, -14 * k], [-2 * k, 0], [-7 * k, 14 * k]], true); ink(g, '#ffd75e', 2, '#46280a'); });
                    if (t > FLY)
                        for (let i = times(1.2); i--;)
                            F.spark(x, y, -Math.cos(a) * rnd(20, 160) + rnd(-40, 40), -Math.sin(a) * rnd(20, 160) + rnd(-40, 40), 'gold');
                }
            }
            burst(t >= FLY, () => { const [x, y] = way(head0); for (let i = 0; i < 16; i++)
                F.spark(x, y, rnd(-160, 160), rnd(-220, 0), 'gold'); shove(S, me, { push: 5, far: 130, list: rest(w) }); });
            for (const [i, l] of lifts.entries()) {
                plus[i](t >= l.at + 40, () => { for (let j = 0; j < 5; j++)
                    F.spark(l.p.x + rnd(-.3, .3) * l.p.w, l.p.t, rnd(-40, 40), rnd(-140, -40), 'gold', { fall: 200 }); });
                const u = part(t, l.at + 60, l.at + 520);
                if (u > 0 && u < 1 && l.best < 3) {
                    const x = l.p.x + l.p.w * .32, y = l.p.t + 4 - 22 * k * out(u), z = 6.4 * k * Math.sin(Math.min(1, u * 2.4) * Math.PI / 2) * (1 - inn(part(u, .7, 1)));
                    for (const [lw, c] of ([[5.4 * k, 'rgba(30, 20, 8, .9)'], [3 * k, '#ffe27a']])) {
                        g.strokeStyle = c;
                        g.lineWidth = lw;
                        g.lineCap = 'round';
                        g.beginPath();
                        g.moveTo(x - z, y);
                        g.lineTo(x + z, y);
                        g.moveTo(x, y - z);
                        g.lineTo(x, y + z);
                        g.stroke();
                    }
                }
            }
        } };
});
export const speechAnger = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, HIT = 190, HOLD = 820, GO = 860, END = 1480, D = 17 * k, from = me.x > v.x ? -1 : 1, bang = once(), snap = once(), H = 24 * k;
    const y = (t) => t < HIT ? 0 : t < GO ? D * out(part(t, HIT, HIT + 60)) + Math.sin(t / 11) * 1.3 * part(t, HIT + 120, HOLD) : D * Math.exp(-(t - GO) / 170) * Math.cos((t - GO) / 52);
    return { ms: END - 60, begin() { go(w, me, 0, END - 40, (t) => { const s = y(t) / D; return { y: y(t), x: t > HIT && t < GO ? Math.sin(t / 8) * 1.4 * part(t, HIT + 100, HOLD) : 0, sy: 1 - .16 * Math.max(0, s) + .12 * Math.max(0, -s), sx: 1 + .04 * Math.max(0, s) }; }, 110); S.move(me.el, [{ filter: 'none' }, { filter: 'brightness(.8) saturate(1.4)', offset: .17 }, { filter: 'brightness(1.15) sepia(.6) hue-rotate(-28deg) saturate(2.4)', offset: .57 }, { filter: 'none' }], { duration: END - 40, easing: 'linear' }); }, step(t) {
            if (t >= END)
                return;
            const f = inn(part(t, 0, HIT), 1.9), b = part(t, HIT + 40, HIT + 330);
            if (b < 1) {
                const x = mix(me.x - from * 190 * k, me.x, f) - from * 60 * k * inn(b), Y = mix(v.t - 70 * k, me.t - 8 * k + (t > HIT ? y(t) : 0), f) - 110 * k * inn(b, 1.4);
                g.save();
                g.globalAlpha = 1 - inn(b);
                at(g, x, Y, from * .5 * (1 - f), from, 1, () => { const l = g.createLinearGradient(0, -60 * k, 0, 14 * k); l.addColorStop(0, 'rgba(60, 40, 80, 0)'); l.addColorStop(.5, '#4a3458'); l.addColorStop(1, '#8b6a92'); g.beginPath(); g.moveTo(-34 * k, -76 * k); g.quadraticCurveTo(-30 * k, -40 * k, -19 * k, -22 * k); g.quadraticCurveTo(-28 * k, 6 * k, -14 * k, 12 * k); g.lineTo(18 * k, 12 * k); g.quadraticCurveTo(28 * k, 0, 19 * k, -22 * k); g.quadraticCurveTo(6 * k, -46 * k, -6 * k, -80 * k); g.closePath(); ink(g, l, 1.8); for (let i = 0; i < 4; i++) {
                    g.beginPath();
                    g.roundRect((-15 + i * 8.6) * k, -5 * k, 8 * k, 18 * k, 4 * k);
                    ink(g, '#a584ac', 1.6);
                } });
                g.restore();
            }
            bang(t >= HIT, () => { for (let i = 0; i < 22; i++)
                F.spark(me.x + rnd(-.3, .3) * me.w, me.t, rnd(-220, 220), rnd(-180, 20), 'blood'); shove(S, me, { push: 9, far: 130, list: rest(w) }); });
            const a = both(part(t, HIT - 100, HIT + 20)) * (1 - both(part(t, END - 340, END - 90)));
            if (a > 0)
                for (const m of [-1, 1]) {
                    const x = me.x + m * me.w * .3, bottom = me.t + me.h + y(t) - 2;
                    g.save();
                    g.globalAlpha = a;
                    g.translate(x, bottom);
                    coil(g, 10 * k, Math.max(6 * k, H - y(t) * .95) * a, 4);
                    g.restore();
                }
            const heat = part(t, HIT + 160, HOLD) * (1 - part(t, END - 380, END - 80));
            if (heat > 0) {
                F.light(lo, me.x, me.y, me.w * .8, .5 * heat, '255, 110, 60');
                on(g, me, { y: y(t) }, () => { slab(g, me, 2); g.strokeStyle = `rgba(255, 150, 80, ${.9 * heat})`; g.lineWidth = 2.2; g.stroke(); });
                if (often(.7 * heat)) {
                    const [x, Y, ax, ay] = round(me, Math.random(), 2);
                    F.spark(x, Y + y(t), ax * rnd(20, 90), ay * rnd(20, 90) - 30, 'fire', { life: rnd(.2, .4) });
                }
            }
            snap(t >= GO + 60, () => { for (let i = 0; i < 24; i++) {
                const [x, Y, ax, ay] = round(me, i / 24, 0);
                F.spark(x, Y, ax * rnd(80, 260), ay * rnd(80, 260) - 40, 'fire');
            } shove(S, me, { push: 12, far: 170, list: rest(w) }); });
        } };
});
export const revivify = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, p = foe(w, 120), FLOAT = 420, CRUSH = 620, BEAT = [860, 1120], GASP = 1240, END = 1900, cy = Math.max(v.t + 24 * k, p.t - 40 * k), crush = once(), beat = BEAT.map(() => once()), wake = once();
    const dead = 'grayscale(1) brightness(.52)';
    return { ms: END - 60, begin() {
            if (p.el !== me.el)
                go(w, me, 0, 300, (t) => ({ y: -6 * hump(t, 20, 280) }), 14);
            go(w, p, 0, END - 40, (t) => { if (t < GASP) {
                const a = both(part(t, 0, 220));
                let j = 0;
                for (const T of BEAT)
                    j += hump(t, T, T + 130);
                return { y: 9 * a - 10 * j, r: -4.5 * a + 3 * j, sx: 1, sy: 1 - .13 * a + .17 * j };
            } const z = 1 - both(part(t, GASP, GASP + 200)), q = part(t, GASP + 60, GASP + 520); return { y: 9 * z - 13 * hump(t, GASP, GASP + 300), r: -4.5 * z, sx: 1 + .05 * hump(q, 0, .6), sy: 1 - .13 * z + .15 * hump(t, GASP, GASP + 260) - .05 * hump(t, GASP + 280, GASP + 420) }; }, 110);
            S.move(p.el, [{ filter: 'none' }, { filter: dead, offset: .11 }, { filter: dead, offset: BEAT[0] / END }, { filter: 'grayscale(.75) brightness(.7)', offset: BEAT[0] / END + .03 }, { filter: 'grayscale(.7) brightness(.66)', offset: BEAT[1] / END }, { filter: 'grayscale(.2) brightness(1.7) sepia(.4)', offset: (GASP + 90) / END }, { filter: 'none' }], { duration: END, easing: 'linear' });
        }, step(t) {
            if (t >= END)
                return;
            const c = part(t, 40, FLOAT);
            if (t < CRUSH)
                for (let i = 0; i < 3; i++) {
                    const u = both(part(t, 40 + i * 50, FLOAT - 100 + i * 50)), sq = inn(part(t, FLOAT + 40, CRUSH), 2), a = i / 3 * TAU + t / 520, R = 24 * k * (1 - .75 * sq), x = mix(me.x, p.x, u) + Math.cos(a) * R * u, y = mix(me.y, cy, u) - Math.sin(u * Math.PI) * 34 * k + Math.sin(a) * R * .5 * u;
                    F.light(g, x, y, 24 * k, .4 * c, '190, 236, 255');
                    at(g, x, y, Math.sin(t / 200 + i) * .3, 1, 1, () => diamond(g, 15 * k, sq));
                }
            crush(t >= CRUSH, () => { for (let i = 0; i < 22; i++)
                F.shard(p.x, cy, rnd(-150, 150), rnd(-120, 60), rnd(1.4, 3.6) * k, ['#ffffff', '#8fc6ee', '#ffffff'], { life: rnd(.4, .8) }); for (let i = 0; i < 40; i++)
                F.dot('d', p.x + rnd(-20, 20) * k, cy + rnd(-8, 8), rnd(-60, 60), rnd(20, 120), { c: ['#ffffff', '#9fd4f6'], r: rnd(.8, 2) * k, fall: 260, life: rnd(.35, .7) }); });
            for (const [i, T] of BEAT.entries()) {
                beat[i](t >= T, () => { shove(S, p, { push: 5 + 4 * i, far: 120, list: rest(w, p) }); for (let j = 0; j < 14; j++) {
                    const [x, y, ax, ay] = round(p, j / 14, 0);
                    F.spark(x, y, ax * rnd(40, 160), ay * rnd(40, 160), 'heal');
                } });
                const u = part(t, T, T + 380);
                if (u > 0 && u < 1)
                    for (const d of [0, .22]) {
                        const z = out(part(u, d, 1));
                        if (z > 0) {
                            on(g, p, { y: 6 }, () => { slab(g, p, 4 + 42 * k * z); g.strokeStyle = `rgba(255, ${190 + i * 30}, ${170 + i * 20}, ${.85 * (1 - z)})`; g.lineWidth = (5 - 4 * z) * k; g.stroke(); });
                        }
                    }
            }
            const life = part(t, BEAT[0], GASP + 60), warm = life * (1 - part(t, GASP + 260, END - 60));
            if (warm > 0) {
                F.light(lo, p.x, p.y, p.w * .75, .5 * warm, '255, 196, 150');
                F.light(g, p.x, p.y, mix(12, p.w * .5, out(life)), .5 * warm, '255, 214, 170');
            }
            wake(t >= GASP + 40, () => { for (let i = 0; i < 26; i++)
                F.spark(p.x + rnd(-.5, .5) * p.w, p.t + rnd(0, p.h), rnd(-50, 50), rnd(-230, -60), 'heal', { fall: -60, life: rnd(.4, .8) }); });
        } };
});
export const lifeTransference = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, q = foe(w, 120), p = q.el === me.el ? null : q, FILL = 260, POUR = 420, DRY = 1260, END = 1780, dir = p && p.x < me.x ? -1 : 1, fed = once(), C = ['#ffe9b0', '#ff8a5c', '#c8283c'];
    const tilt = (t) => dir * 15 * both(part(t, FILL, POUR + 40)) * (1 - both(part(t, DRY - 60, DRY + 200))), poseMe = (t) => ({ x: 0, y: -10 * k * Math.abs(tilt(t)) / 15, r: tilt(t), sx: 1, sy: 1 }), much = (t) => both(part(t, POUR, DRY)), poseP = (t) => ({ y: 4 * hump(t, POUR + 100, POUR + 260) - 8 * hump(t, DRY, DRY + 260), sx: 1 + .03 * much(t) * (1 - part(t, DRY + 40, END - 80)), sy: 1 + .07 * much(t) * (1 - part(t, DRY + 40, END - 80)) });
    const pool = (n, s, level, a, t, heat) => { if (level <= 0 || a <= 0)
        return; on(g, n, s, () => { slab(g, n, -2); g.save(); g.clip(); g.rotate(-(s.r || 0) * Math.PI / 180); const Y = n.h / 2 - n.h * level + 2, B = n.h / 2 + n.w * .16, l = g.createLinearGradient(0, Y, 0, B); l.addColorStop(0, C[0]); l.addColorStop(.18, C[1]); l.addColorStop(1, C[2]); g.globalAlpha = a; g.fillStyle = l; g.beginPath(); g.moveTo(-n.w, B); for (let i = 0; i <= 24; i++) {
        const x = mix(-n.w * .7, n.w * .7, i / 24);
        g.lineTo(x, Y + Math.sin(i * .8 + t / 85) * (1.4 + heat * 2.4));
    } g.lineTo(n.w, B); g.closePath(); g.fill(); g.restore(); }); };
    return { ms: END - 60, begin() {
            go(w, me, FILL - 20, DRY + 320, (t) => { const z = 1 - .07 * much(t) * (1 - part(t, DRY + 60, DRY + 300)); return { ...poseMe(t), sy: z, sx: z }; }, 70);
            S.move(me.el, [{ filter: 'none' }, { filter: 'none', offset: .24 }, { filter: 'grayscale(.7) brightness(.66)', offset: .7 }, { filter: 'grayscale(.5) brightness(.75)', offset: .85 }, { filter: 'none' }], { duration: END - 30, easing: 'linear' });
            if (p) {
                go(w, p, POUR, END - 60, poseP, 60);
                S.move(p.el, [{ filter: 'brightness(.75) saturate(.5)' }, { filter: 'brightness(1.1)', offset: .55 }, { filter: 'brightness(1.6) sepia(.4)', offset: .74 }, { filter: 'none' }], { delay: 60, duration: END - 100, easing: 'linear' });
            }
        }, step(t) {
            if (t >= END)
                return;
            const m = much(t), a = part(t, 20, FILL), s = poseMe(t), r = s.r * Math.PI / 180;
            pool(me, s, .62 * a * (1 - m), .86, t, part(t, POUR, POUR + 100));
            if (p)
                pool(p, poseP(t), Math.min(1.1, m * 1.24), .82 * (1 - both(part(t, DRY + 60, END - 60))), t, 1 - part(t, DRY, DRY + 160));
            const cx = me.x + dir * Math.cos(r) * me.w * .49 + Math.sin(r) * me.h * .1 * dir, cy = me.y + s.y + Math.abs(Math.sin(r)) * me.w * .49 - me.h * .2, tx = p ? p.x : me.x + dir * me.w * .8, ty = p ? p.t + p.h * (1 - Math.min(.95, m)) + 4 : v.t + v.h + 40;
            const u0 = inn(part(t, DRY - 90, DRY + 90), 1.5), u1 = inn(part(t, POUR, POUR + 190), 1.4);
            if (u1 > 0 && u0 < 1) {
                const lift = p && ty < cy ? cy - ty + 34 * k : 22 * k, f = (u) => ([mix(cx, tx, u) + dir * Math.sin(u * Math.PI) * 9 * k, mix(cy, ty, u) - Math.sin(u * Math.PI) * lift * (1 - u * .3) + Math.sin(u * 13 - t / 40) * 1.6]), pts = Array.from({ length: 21 }, (_, i) => f(mix(u0, u1, i / 20)));
                for (const [m, c] of ([[1.9, 'rgba(255, 130, 90, .2)'], [1.12, '#7c1426'], [.86, C[2]], [.5, C[1]], [.2, C[0]]])) {
                    g.fillStyle = c;
                    g.beginPath();
                    const wide = (i) => (3.3 + 5 * (1 - i / 20) ** 1.5 + 1.5 * Math.sin(i * .95 - t / 46)) * k * m * Math.min(1, (20.6 - i) / 2.4, (i + .5 + 9 * (1 - u0 * 1.6)) / 2);
                    for (const s of [1, -1])
                        for (let j = 0; j <= 20; j++) {
                            const i = s > 0 ? j : 20 - j, [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(20, i + 1)], D = Math.hypot(bx - ax, by - ay) || 1, h = Math.max(0, wide(i)) / 2 * s;
                            g.lineTo(pts[i][0] - (by - ay) / D * h, pts[i][1] + (bx - ax) / D * h);
                        }
                    g.closePath();
                    g.fill();
                }
                const [x, y] = pts[20];
                if (u1 >= 1)
                    for (let i = times(1.4); i--;)
                        F.dot('d', x, y, rnd(-100, 100), rnd(-150, -30), { c: ['#ffb27c', '#c8283c'], r: rnd(1, 2.4) * k, fall: 700, life: rnd(.2, .4) });
            }
            F.light(lo, p ? p.x : me.x, p ? p.y : me.y, me.w * .7, .4 * m * (1 - part(t, DRY + 100, END - 60)), '255, 160, 110');
            fed(t >= DRY + 60, () => { const n = p || me; for (let i = 0; i < 22; i++)
                F.spark(n.x + rnd(-.5, .5) * n.w, n.y + rnd(-.4, .4) * n.h, rnd(-40, 40), rnd(-190, -50), 'heal', { fall: -40, life: rnd(.35, .7) }); });
        } };
});
