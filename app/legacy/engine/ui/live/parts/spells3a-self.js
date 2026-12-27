// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells3a-self.js
import { part, mix, inn, out, both, rnd, clamp, press, shove } from '../kit.js';
import { ghosts, tug } from '../holds/world.js';
import { foe, round } from '../holds/first.js';
import { carry } from '../ways.js';
import { jag, volt } from '../../roll-fx/draw.js';
import { often, timed, times } from './circle1-draw.js';
import { at, flame, hash, TAU, WILD } from './druid-draw.js';
import { lightBeast, road, wisp } from './spells2a-draw.js';
import { eye } from './warlock-draw.js';
import { cards, dust, go, hump, near, pad, rest, tone } from './spells3a-kit.js';
import { catBall, housefly, sign } from './spells3a-draw.js';
import { catNap } from './beasts2.js';
const corners = (p, d) => [[p.l - d, p.t - d], [p.l + p.w + d, p.t - d], [p.l + p.w + d, p.t + p.h + d], [p.l - d, p.t + p.h + d]];
const xy = (p) => [p[0], p[1]];
const poof = (w, x, y, m, n) => { for (let i = 0; i < n; i++) {
    const a = i / n * TAU + rnd(-.2, .2), c = Math.cos(a), s = Math.sin(a);
    w.F.puff(m, x + c * w.me.w * .34, y + s * w.me.h * .3, c * rnd(40, 150), s * rnd(30, 110), 8 * w.k, rnd(16, 28) * w.k, rnd(.25, .5), { a: .75 });
} };
const ELEM = { acid: { c: ['#3f6a12', '#9fdc2e', '#f2ffb4'], m: 'acid' }, cold: { c: ['#2f6fae', '#a8e0ff', '#ffffff'], m: 'cold' }, fire: { c: ['#b8330f', '#ff9a34', '#fff2b8'], m: 'fire' }, elec: { c: ['#2f55d8', '#9fc4ff', '#ffffff'], m: 'elec' }, snd: { c: ['#7f6ab8', '#dcd2ff', '#ffffff'], m: 'snd' } };
export const protectionFromEnergy = timed((w) => {
    var _a;
    const { S, F, hi: g, me, view: v, k } = w, way = (_a = w.opts) === null || _a === void 0 ? void 0 : _a.way, five = Object.keys(ELEM), list = five.includes(way) ? [way, way, way, way] : five, POUR = 340, GAP = list.length > 4 ? 190 : 230, ms = 480 + GAP * list.length + 240, D = 6.5 * k, far = Math.min(560, Math.max(v.w, v.h)) + 50 * k;
    const hits = list.map((e, i) => { const q = ((i * .4 + .87) % 1), [x, y, nx, ny] = round(me, q, D), l = Math.hypot(nx, ny) || 1; return { e, q, x, y, nx: nx / l, ny: ny / l, t: 520 + i * GAP, on: false, bolt: ([]) }; });
    const N = 72, rim = (d, o) => Array.from({ length: N }, (_, i) => { const [x, y] = round(me, i / N, d), [X, Y] = w.pull(x, y, o - 40 * hash(i)); return ([X, Y]); });
    return { ms, begin() { go(w, me, 0, 360, (t) => ({ y: 2.5 * hump(t, 60, 240), sy: 1 - .05 * hump(t, 60, 240) }), 14); }, step(t, o) {
            if (o > 520)
                return;
            const pour = both(part(t, 20, POUR)), wet = me.t - 14 * k + (me.h + 40 * k) * pour;
            g.save();
            g.beginPath();
            g.moveTo(v.l - 99, v.t - 99);
            g.lineTo(v.l + v.w + 99, v.t - 99);
            for (let i = 0; i <= 20; i++) {
                const x = mix(me.l + me.w + 14, me.l - 14, i / 20);
                g.lineTo(i ? x : v.l + v.w + 99, wet + (Math.sin(i * 1.9) * 7 + Math.sin(i * .8) * 6) * k * (1 - pour));
            }
            g.lineTo(v.l - 99, wet);
            g.closePath();
            g.clip();
            const a = rim(D, o), b = rim(.5, o), path = () => { g.beginPath(); a.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); b.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
            path();
            const l = g.createLinearGradient(me.l, me.t, me.l + me.w * .5, me.t + me.h * 1.6);
            l.addColorStop(0, 'rgba(240, 253, 255, .86)');
            l.addColorStop(.45, 'rgba(136, 204, 226, .55)');
            l.addColorStop(1, 'rgba(206, 242, 250, .8)');
            g.fillStyle = l;
            g.fill('evenodd');
            for (const h of hits) {
                const z = t - h.t;
                if (z < 0 || z > 420)
                    continue;
                const span = .2 * out(part(z, 0, 200)), al = 1 - part(z, 170, 420), c = ELEM[h.e].c;
                g.save();
                path();
                g.clip('evenodd');
                for (const [lw, col] of ([[D * 2.6, c[1]], [D * .9, c[2]]])) {
                    g.globalAlpha = al;
                    g.strokeStyle = col;
                    g.lineWidth = lw;
                    g.beginPath();
                    for (let i = -14; i <= 14; i++) {
                        const [x, y] = round(me, (h.q + i / 14 * span + 1) % 1, D * .55);
                        g.lineTo(x, y);
                    }
                    g.stroke();
                }
                g.restore();
            }
            g.strokeStyle = 'rgba(18, 48, 70, .8)';
            g.lineWidth = 1.3;
            g.beginPath();
            a.forEach(([x, y]) => g.lineTo(x, y));
            g.closePath();
            g.stroke();
            g.strokeStyle = 'rgba(255, 255, 255, .95)';
            g.lineWidth = 1.7 * k;
            g.lineCap = 'round';
            for (const [i0, i1] of [[58, 70], [22, 27]]) {
                g.beginPath();
                for (let i = i0; i <= i1; i++)
                    g.lineTo(mix(a[i][0], b[i][0], .32), mix(a[i][1], b[i][1], .32));
                g.stroke();
            }
            g.restore();
            for (const h of hits) {
                const z = t - h.t;
                if (z < 0 || z > 460)
                    continue;
                const c = ELEM[h.e].c, run = .17 * out(part(z, 0, 220)), al = 1 - part(z, 250, 460);
                if (h.e === 'elec') {
                    if (z < 330) {
                        const pts = (Array.from({ length: 17 }, (_, i) => { const [x, y, nx, ny] = round(me, (h.q + (i / 8 - 1) * run + 1) % 1, D), l = Math.hypot(nx, ny) || 1, b = (i % 2 ? 7 : -1) * k * (.5 + hash(i + Math.floor(t / 34))); return [x + nx / l * b, y + ny / l * b]; }));
                        volt(g, pts, 1.2 * k, al);
                    }
                    continue;
                }
                if (h.e === 'snd') {
                    for (let j = 1; j < 4; j++) {
                        const d = D + (z / 9 - j * 7) * k;
                        if (d < D)
                            continue;
                        g.strokeStyle = c[1];
                        g.globalAlpha = al * (1 - j * .2);
                        g.lineWidth = (3.4 - j * .7) * k;
                        g.beginPath();
                        for (let i = -9; i <= 9; i++)
                            g.lineTo(...xy(round(me, (h.q + i / 9 * run * .8 + 1) % 1, d)));
                        g.stroke();
                    }
                    g.globalAlpha = 1;
                    continue;
                }
                for (let i = -5; i <= 5; i++) {
                    const lag = Math.abs(i) * 26, q = out(part(z, lag, lag + 120)) * al;
                    if (q <= 0)
                        continue;
                    const [x, y, nx, ny] = round(me, (h.q + i / 5 * run + 1) % 1, D * .9), a = Math.atan2(nx, -ny), s = q * (1 - Math.abs(i) * .1) * mix(.7, 1.2, hash(i + 20));
                    if (h.e === 'fire')
                        at(g, x, y, a * .55, 1, 1, () => flame(g, 6.5 * k * s, 24 * k * s, t + i * 130, WILD));
                    else if (h.e === 'cold')
                        at(g, x, y, a + (hash(i + 8) - .5) * .7, 1, 1, () => { g.beginPath(); g.moveTo(-3.6 * k * s, 0); g.lineTo(-.6 * k, -21 * k * s); g.lineTo(3.6 * k * s, 0); g.closePath(); g.fillStyle = c[1]; g.fill(); g.strokeStyle = c[0]; g.lineWidth = 1; g.stroke(); g.fillStyle = c[2]; g.beginPath(); g.moveTo(-3 * k * s, 0); g.lineTo(-.6 * k, -20 * k * s); g.lineTo(0, 0); g.fill(); });
                    else {
                        const L = (6 + 26 * part(z, 90, 420) * hash(i + 3)) * k;
                        g.lineCap = 'round';
                        for (const [lw, col] of ([[7, c[0]], [4.6, c[1]], [1.5, c[2]]])) {
                            g.globalAlpha = al;
                            g.strokeStyle = col;
                            g.lineWidth = lw * k * s;
                            g.beginPath();
                            g.moveTo(x, y);
                            g.lineTo(x, y + L * s);
                            g.stroke();
                        }
                        g.globalAlpha = 1;
                    }
                }
            }
            for (const h of hits) {
                const c = ELEM[h.e].c, q = part(t, h.t - 170, h.t), sx = h.x + h.nx * far, sy = h.y + h.ny * far;
                if (q <= 0 || t > h.t + 160)
                    continue;
                if (h.e === 'elec') {
                    if (t > h.t - 40) {
                        if (!h.bolt.length)
                            h.bolt = (jag(sx, sy, h.x, h.y, .12, 6));
                        volt(g, h.bolt, 1.5 * k, 1 - part(t, h.t + 40, h.t + 150));
                    }
                }
                else if (h.e === 'snd') {
                    if (q < 1)
                        for (let i = 0; i < 4; i++) {
                            const u = inn(q, 1.1) - i * .05;
                            if (u <= 0)
                                continue;
                            const an = Math.atan2(-h.ny, -h.nx), x = mix(sx, h.x, u), y = mix(sy, h.y, u);
                            g.strokeStyle = i % 2 ? c[1] : c[2];
                            g.globalAlpha = .9 - i * .2;
                            g.lineWidth = (4.5 - i * .8) * k;
                            g.beginPath();
                            g.arc(x - Math.cos(an) * 34 * k, y - Math.sin(an) * 34 * k, 34 * k, an - .62, an + .62);
                            g.stroke();
                            g.globalAlpha = 1;
                        }
                }
                else if (q < 1) {
                    const e = inn(q, 1.15), pts = Array.from({ length: 8 }, (_, i) => { const u = Math.max(0, e - (7 - i) * .024), z = Math.sin(i + t / 30) * (h.e === 'cold' ? 0 : 4) * k * (1 - i / 8); return ([mix(sx, h.x, u) - h.ny * z, mix(sy, h.y, u) + h.nx * z]); }), lead = h.e === 'cold' ? .5 : .84;
                    wisp(g, pts, 22 * k, c[0], lead);
                    wisp(g, pts, 14 * k, c[1], lead);
                    wisp(g, pts, 5 * k, c[2], lead);
                }
                if (!h.on && t >= h.t) {
                    h.on = true;
                    tug(S, me.el, -h.nx * 3, -h.ny * 2.4, 180);
                    const f = Math.atan2(h.ny, h.nx);
                    for (let i = 0; i < 16; i++) {
                        const an = f + rnd(-1.5, 1.5), z = rnd(50, 300) * k, x = Math.cos(an) * z, y = Math.sin(an) * z;
                        if (h.e === 'cold')
                            F.shard(h.x, h.y, x, y, rnd(1.8, 4.4) * k, ['#ffffff', '#9fd4f4', '#5a9ac8'], { life: rnd(.3, .5) });
                        else if (h.e === 'acid')
                            F.dot('d', h.x, h.y, x * .8, y * .8 - 60, { c: ['#dcff7a', '#6fae1e'], r: rnd(1.4, 3.6) * k, fall: 700, life: rnd(.3, .5) });
                        else
                            F.spark(h.x, h.y, x, y, h.e, { life: rnd(.16, .36) });
                    }
                    for (let i = 0; i < 4; i++)
                        F.puff(ELEM[h.e].m, h.x, h.y, h.nx * rnd(20, 100) - h.ny * rnd(-90, 90), h.ny * rnd(20, 100) + h.nx * rnd(-90, 90), 5 * k, rnd(12, 20) * k, rnd(.22, .4), { a: .75, add: h.e !== 'acid' });
                }
            }
        } };
});
export const nondetection = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, low = me.y > v.y, R = 30 * k, ex = clamp(v.x + (v.x - me.x) * .3, v.l + R * 1.3, v.l + v.w - R * 1.3), ey = low ? v.t + Math.max(R * 1.2, v.h * .1) : v.t + v.h - Math.max(R * 1.2, v.h * .12), OPEN = 230, CLOAK = 420, A = 520, MID = 1240, B = 1840, END = 2160;
    const home = Math.atan2(me.y - ey, me.x - ex), wide = .24, turn = (p) => { const a = Math.atan2(p.y - ey, p.x - ex) - home; return Math.atan2(Math.sin(a), Math.cos(a)); }, all = cards(w).map((p) => ({ p, a: turn(p), was: false })), L = Math.min(-.55, ...all.map((x) => x.a)) - .2, H = Math.max(.55, ...all.map((x) => x.a)) + .2, reach = Math.hypot(v.w, v.h);
    const aim = (t) => home + (t < MID ? mix(L, H, both(part(t, A, MID))) : mix(H, 0, both(part(t, MID, MID + 330)))) + (t > MID + 330 ? .05 * Math.sin((t - MID) / 60) : 0), on1 = (t) => part(t, A - 110, A) * (1 - part(t, B - 60, B + 40));
    const veil = (t) => both(part(t, CLOAK - 180, CLOAK)) * (1 - inn(part(t, B + 60, END - 60), 1.7));
    return { ms: END - 60, begin() { S.move(me.el, [{ opacity: 1 }, { opacity: 0 }], { delay: CLOAK - 20, duration: 1 }); S.move(me.el, [{ opacity: 0 }, { opacity: 0 }], { delay: CLOAK - 19, duration: B + 60 - CLOAK + 19 }); go(w, me, 60, CLOAK - 20, (t) => ({ sy: 1 - .06 * hump(t, 60, CLOAK), y: 2 * hump(t, 60, CLOAK) }), 14); S.when(B + 70, () => press(S, me.el, .3)); }, step(t) {
            if (t >= END)
                return;
            const a = aim(t), z = on1(t);
            if (z > 0) {
                lo.save();
                lo.translate(ex, ey);
                lo.rotate(a);
                lo.globalCompositeOperation = 'lighter';
                const l = lo.createRadialGradient(0, 0, R * .5, 0, 0, reach);
                l.addColorStop(0, `rgba(255, 238, 160, ${.5 * z})`);
                l.addColorStop(.35, `rgba(240, 220, 140, ${.24 * z})`);
                l.addColorStop(1, 'rgba(230, 210, 140, 0)');
                for (const [q, m] of [[1, .55], [.72, .6]]) {
                    lo.globalAlpha = m;
                    lo.fillStyle = l;
                    lo.beginPath();
                    lo.moveTo(0, 0);
                    lo.arc(0, 0, reach, -wide * q, wide * q);
                    lo.closePath();
                    lo.fill();
                }
                lo.restore();
            }
            for (const s of all) {
                const d = Math.abs(Math.atan2(Math.sin(a - home - s.a), Math.cos(a - home - s.a))), lit = z * part(wide - d, 0, .1);
                if (lit > .5 && !s.was) {
                    s.was = true;
                    S.move(s.p.el, [{ transform: 'none' }, { transform: 'scale(1.045) translateY(-3px)', offset: .3 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
                }
                if (lit < .1)
                    s.was = false;
                if (lit > 0) {
                    lo.strokeStyle = `rgba(255, 240, 170, ${.95 * lit})`;
                    lo.lineWidth = 2.4;
                    lo.beginPath();
                    lo.roundRect(s.p.l - 1, s.p.t - 1, s.p.w + 2, s.p.h + 2, 10);
                    lo.stroke();
                }
            }
            const c = veil(t);
            if (c > 0) {
                const off = t > B ? inn(part(t, B + 60, END - 60), 1.7) : 0, top = me.t - 5 * k + off * (me.h + 10 * k), bot = me.t - 5 * k + (me.h + 11 * k) * both(part(t, CLOAK - 180, CLOAK)), still = part(t, CLOAK, CLOAK + 130) * (1 - part(t, B, B + 80)), X0 = me.l - 5 * k, W = me.w + 10 * k, edge = (u, s) => Math.sin(u * 17 + t / 70 * (1 - still)) * 3.4 * k * s * (1 - still * .8);
                g.globalAlpha = 1 - .94 * still;
                g.beginPath();
                for (let i = 0; i <= 24; i++)
                    g.lineTo(X0 + W * i / 24, top + edge(i / 24, off > 0 ? 1.4 : .3));
                for (let i = 24; i >= 0; i--)
                    g.lineTo(X0 + W * i / 24, bot + edge(i / 24 + .4, 1));
                g.closePath();
                g.fillStyle = '#25222e';
                g.fill();
                g.save();
                g.clip();
                for (let i = 0; i < 9; i++) {
                    const u = (i + .5) / 9, x = X0 + W * u + Math.sin(i * 7) * 4, m = .3 * (1 - still * .82);
                    const f = g.createLinearGradient(x - 9 * k, 0, x + 9 * k, 0);
                    f.addColorStop(0, 'rgba(10, 8, 16, 0)');
                    f.addColorStop(.35, `rgba(10, 8, 16, ${m * 1.6})`);
                    f.addColorStop(.6, `rgba(196, 190, 220, ${m})`);
                    f.addColorStop(1, 'rgba(196, 190, 220, 0)');
                    g.fillStyle = f;
                    g.fillRect(x - 9 * k, top - 8, 18 * k, bot - top + 16);
                }
                g.restore();
                g.strokeStyle = `rgba(150, 144, 178, ${.75 * (1 - still * .72)})`;
                g.lineWidth = 1.2;
                g.stroke();
                g.globalAlpha = 1;
            }
            const lid = out(part(t, 60, OPEN), 1.7) * (1 - .93 * hump(t, MID + 380, MID + 470)) * (1 - inn(part(t, B - 10, B + 170), 1.6)), squint = 1 - .42 * both(part(t, MID + 330, MID + 380));
            if (lid > .02)
                eye(g, ex, ey, R, lid * squint, Math.cos(a) * .9 * z, Math.sin(a) * .9 * z, z);
            if (t < 120)
                for (let i = times(1); i--;)
                    F.spark(ex + rnd(-R, R), ey, rnd(-60, 60), rnd(-60, 60), 'gold', { fall: 0, life: .3 });
        } };
});
export const feignDeath = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = near(w, me, 6).filter((c) => Math.abs(c.w - me.w) < me.w * .6)[0] || foe(w, 70), FALL = 620, POKE = 1290, PEEK = 1690, UP = 1960, END = 2280, dx = me.x - p.x, dy = me.y - p.y, L = Math.hypot(dx, dy) || 1, gx = Math.max(0, Math.abs(dx) - (p.w + me.w) / 2), gy = Math.max(0, Math.abs(dy) - (p.h + me.h) / 2), reach = Math.hypot(gx, gy) + 5, side = me.x > w.view.x ? 1 : -1;
    const pose = (t) => { const grab = hump(t, 30, 190), stag = part(t, 150, FALL - 170), f = inn(part(t, FALL - 190, FALL), 1.6), b = out(part(t, UP, UP + 200), 1.5), bump = hump(t, FALL, FALL + 110); return { x: Math.sin(stag * 9.4) * 15 * k * Math.sin(stag * Math.PI) * side + 4 * hump(t, POKE, POKE + 90) + 4 * hump(t, POKE + 150, POKE + 240), y: -4 * grab - 20 * k * hump(t, FALL - 190, FALL) - 5 * bump - 26 * k * hump(t, UP, UP + 230), r: side * (Math.sin(stag * 9.4) * 13 * Math.sin(stag * Math.PI) + 180 * f + 180 * b), sx: 1 - .05 * grab, sy: 1 + .04 * grab - .13 * hump(t, FALL, FALL + 90) - .1 * hump(t, UP - 70, UP + 20) - .1 * hump(t, UP + 215, UP + 300) }; };
    const jab = (t) => both(part(t, POKE - 260, POKE - 70)) * .62 + .38 * (hump(t, POKE - 60, POKE + 60) + hump(t, POKE + 90, POKE + 210)) - .62 * both(part(t, POKE + 240, POKE + 400));
    let down = false, bit = 0;
    return { ms: END - 60, begin() { go(w, me, 30, END, pose, 130); S.move(me.el, [{ filter: 'none' }, { filter: 'grayscale(1) brightness(.72)' }], { delay: FALL - 40, duration: 260, fill: 'forwards', easing: 'ease-out' }); S.move(me.el, [{ filter: 'grayscale(1) brightness(.72)' }, { filter: 'none' }], { delay: UP - 40, duration: 180, fill: 'forwards' }); go(w, p, POKE - 260, POKE + 420, (t) => { const j = jab(t); return { x: dx / L * reach * j, y: dy / L * reach * j - Math.abs(Math.sin(t / 40)) * 2 * (j < .6 && j > .05 ? 1 : 0), r: 2.5 * side * hump(t, POKE - 260, POKE + 300) }; }, 60); }, step(t) {
            if (t >= END)
                return;
            if (!down && t >= FALL) {
                down = true;
                dust(w, me.x, me.t + me.h, me.w * .5, 12);
                shove(S, me, { push: 7, far: 110, ms: 260, list: rest(w) });
            }
            if (bit < 2 && t >= POKE + bit * 150) {
                bit++;
                F.puff('dust', mix(me.x, p.x, .5), mix(me.y, p.y, .5), rnd(-20, 20), -30, 4 * k, 10 * k, .3, { a: .7 });
            }
            const P0 = pose(t), q = part(t, FALL + 160, FALL + 420), run = part(t, UP - 20, UP + 260), hop = hump(t, POKE, POKE + 200);
            if (q > 0 && run < 1) {
                const sit = q >= 1 && hop <= 0 && run <= 0, fx = me.x + me.w * .16 * side, fy = me.t - 1 * k;
                const x = fx + (1 - out(q)) * 190 * k * side + Math.sin(q * 15) * 20 * k * (1 - q) + Math.sin(t / 25) * 13 * k * hop + run * 230 * k * side, y = fy - (1 - out(q)) * 90 * k + Math.cos(q * 17) * 15 * k * (1 - q) - 22 * k * hop - run * 160 * k + Math.sin(t / 20) * 6 * run;
                at(g, x, y, sit ? 0 : -.3 * side, -side, 1, () => housefly(g, 8.5 * k, t, sit));
            }
            const lid = both(part(t, PEEK, PEEK + 90)) * (1 - part(t, UP - 30, UP));
            if (lid > 0) {
                const r = Math.min(9 * k, me.h * .2), lx = Math.sin(part(t, PEEK + 90, UP - 40) * TAU) * .5, X = me.x + (P0.x || 0), Y = me.y + (P0.y || 0);
                g.save();
                g.beginPath();
                g.ellipse(X, Y, r * 1.3, r * lid, 0, 0, TAU);
                g.fillStyle = '#f7f3ff';
                g.fill();
                g.clip();
                g.fillStyle = '#17141f';
                g.beginPath();
                g.arc(X + lx * r * 1.3, Y, r * .55, 0, TAU);
                g.fill();
                g.fillStyle = '#fff';
                g.beginPath();
                g.arc(X + lx * r * 1.3 - r * .2, Y - r * .22, r * .15, 0, TAU);
                g.fill();
                g.restore();
                g.strokeStyle = '#17141f';
                g.lineWidth = 2;
                g.beginPath();
                g.ellipse(X, Y, r * 1.3, r * lid, 0, 0, TAU);
                g.stroke();
            }
        } };
});
export const blink = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, GO1 = 170, ROCK = 470, BACK1 = 880, GO2 = 1130, BACK2 = 1500, END = 1680, dir = me.x > v.x ? -1 : 1, ox = dir * Math.min(26 * k, 40), oy = me.t - v.t > 60 ? -13 * k : 13 * k, far = Math.max(me.x - v.l, v.l + v.w - me.x) + 60 * k, gone = [[GO1, BACK1, 0, 0], [GO2, BACK2, ox, oy]];
    let n = 0;
    const marks = [[GO1, 0, 0, 'fog'], [BACK1, ox, oy, 'fey'], [GO2, ox, oy, 'fog'], [BACK2, 0, 0, 'fey']];
    return { ms: END - 60, begin() {
            const snap = (T, a, x, y) => { const b = `translate(${x}px, ${y}px)`; return S.move(me.el, a ? [{ transform: `${b} scale(.1, 1.3)`, opacity: 0 }, { transform: `${b} scale(1.12, .92)`, opacity: 1, offset: .5 }, { transform: b, opacity: 1 }] : [{ transform: b, opacity: 1 }, { transform: `${b} scale(1.1, .9)`, opacity: 1, offset: .4 }, { transform: `${b} scale(.06, 1.25)`, opacity: 0 }], { delay: T, duration: 130, easing: 'ease-out' }); }, stay = (a, b, f) => S.move(me.el, [f, f], { delay: a, duration: b - a });
            snap(GO1, 0, 0, 0);
            stay(GO1 + 130, BACK1, { opacity: 0 });
            snap(BACK1, 1, ox, oy);
            stay(BACK1 + 130, GO2, { transform: `translate(${ox}px, ${oy}px)` });
            snap(GO2, 0, ox, oy);
            stay(GO2 + 130, BACK2, { opacity: 0 });
            snap(BACK2, 1, 0, 0);
        }, step(t) {
            if (t >= END)
                return;
            if (n < 4 && t >= Number(marks[n][0]) + (n % 2 ? 0 : 90)) {
                const [, x, y, m] = marks[n];
                poof(w, me.x + Number(x), me.y + Number(y), String(m), 14);
                for (let i = 0; i < 12; i++) {
                    const a = rnd(0, TAU);
                    F.spark(me.x + Number(x), me.y + Number(y), Math.cos(a) * rnd(80, 300), Math.sin(a) * rnd(60, 220), 'mana', { fall: 0, life: rnd(.16, .34) });
                }
                if (n % 2)
                    shove(S, me, { push: 6, far: 110, ms: 240, list: rest(w) });
                n++;
            }
            const rx = me.x - dir * far * (1 - 2 * part(t, ROCK - 230, ROCK + 230)), thru = Math.exp(-(((rx - me.x) / (me.w * .5)) ** 2)) * (t < BACK1 ? 1 : 0);
            for (const [a, b, x, y] of gone) {
                const q = part(t, a + 70, a + 200) * (1 - part(t, b - 40, b + 40));
                if (q <= 0)
                    continue;
                const pts = Array.from({ length: 60 }, (_, i) => { const u = i / 60, [X, Y] = round(me, u, (Math.sin(u * TAU * 4 + t / 90) * 1.8 + 3 * Math.sin((X0(u) - rx) / 13) * thru * 2.2) * k); return ([X + x, Y + y]); }), path = () => { g.beginPath(); for (const p of pts)
                    g.lineTo(p[0], p[1]); g.closePath(); };
                path();
                g.fillStyle = `rgba(150, 190, 236, ${.13 * q})`;
                g.fill();
                for (const [lw, c] of ([[9 * k, `rgba(150, 190, 240, ${.2 * q})`], [3.6 * k, `rgba(190, 220, 255, ${.4 * q})`], [1.2, `rgba(240, 250, 255, ${.95 * q})`]])) {
                    path();
                    g.strokeStyle = c;
                    g.lineWidth = lw;
                    g.stroke();
                }
                if (often(.5)) {
                    const [X, Y] = pts[Math.floor(rnd(0, 60))];
                    F.puff('fog', X, Y, rnd(-14, 14), rnd(-40, -10), 5 * k, rnd(12, 20) * k, rnd(.4, .7), { a: .4 });
                }
            }
            const q = part(t, ROCK - 230, ROCK + 230);
            if (q > 0 && q < 1) {
                const y = me.y + (q - .5) * 16 * k, r = 13 * k;
                for (let i = 5; i; i--) {
                    lo.fillStyle = `rgba(200, 190, 176, ${.1 * (6 - i) / 5})`;
                    lo.beginPath();
                    lo.arc(rx - dir * i * 13 * k, y, r * (1 - i * .1), 0, TAU);
                    lo.fill();
                }
                at(g, rx, y, dir * t / 90, 1, 1, () => { g.beginPath(); for (let i = 0; i < 9; i++) {
                    const a = i / 9 * TAU, z = r * mix(.8, 1.12, hash(i));
                    g.lineTo(Math.cos(a) * z, Math.sin(a) * z);
                } g.closePath(); g.fillStyle = '#8f8678'; g.fill(); g.strokeStyle = '#241f1c'; g.lineWidth = 1.8; g.stroke(); g.fillStyle = 'rgba(232, 224, 206, .75)'; g.beginPath(); g.ellipse(-r * .3, -r * .36, r * .36, r * .22, -.5, 0, TAU); g.fill(); g.fillStyle = 'rgba(40, 32, 28, .5)'; g.beginPath(); g.arc(r * .3, r * .2, r * .17, 0, TAU); g.fill(); });
            }
        } };
    function X0(u) { return round(me, u, 0)[0]; }
});
export const hasteDash = timed((w) => {
    const { S, F, lo, me, view: v, k } = w, KICK = 130, BACK = 1130, dx = me.w / 2 + 9 * k, dy = me.h / 2 + 9 * k, X0 = v.l + dx, X1 = v.l + v.w - dx, Y0 = Math.max(v.t + dy, Math.min(...w.list.map((p) => p.t)) - 4), Y1 = Math.max(Y0 + 60, Math.min(v.t + v.h - dy, Math.max(...w.list.map((p) => p.t + p.h)) + 4));
    const right = me.x > v.x, ring = (right ? [[X1, me.y], [X1, Y0], [X0, Y0], [X0, Y1], [X1, Y1], [X1, me.y + 30]] : [[X0, me.y], [X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1], [X0, me.y + 30]]), way = road([[me.x, me.y], ...(ring).filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 30), [me.x, me.y]]);
    const spot = (t) => way(both(part(t, KICK, BACK)) * .5 + part(t, KICK, BACK) * .5);
    let tail = [];
    let kicked = false;
    const play = carry(w, BACK, { shade: 0, pose(t) { const [x, y] = spot(t), [a, b] = spot(t + 14), u = Math.min(part(t, KICK, KICK + 80), 1 - part(t, BACK - 90, BACK)), s = Math.hypot(a - x, b - y); return { x: x - me.x - (right ? -8 : 8) * hump(t, 10, KICK), y: y - me.y, up: .12 * u, r: clamp((a - x) * .16, -5, 5) * u, sx: 1 + Math.min(.2, Math.abs(a - x) / (s + 1) * .16) * u - .06 * hump(t, 10, KICK), sy: 1 - .1 * u }; }, land() { press(S, me.el, .7); shove(S, me, { push: 9, far: 180, ms: 300, list: rest(w) }); dust(w, me.x, me.t + me.h, me.w * .5, 10); for (const n of tail)
            n.remove(); } }), begin = play.begin, step = play.step;
    play.begin = () => {
        tail = ghosts(w, me, 4);
        for (const n of tail)
            n.style.opacity = '0';
        begin === null || begin === void 0 ? void 0 : begin();
        cards(w).forEach((p, i) => { const d = Math.hypot(p.x - me.x, p.y - me.y), T = KICK + 20 + Math.min(150, d * .3), a = (hash(i) - .5) * 9, up = 5 + 8 * hash(i + 7), sx = (p.x - me.x) / (d || 1) * 6; go(w, p, T, BACK + 200, (t) => { const z = 1 - (1 - part(t, T, BACK)) ** 1.7, f = t > BACK ? 1 - inn(part(t, BACK, BACK + 130), 2) : 1, b = hump(t, BACK + 130, BACK + 200); return { x: sx * z * f, y: -up * z * f + 2.5 * b, r: a * z * f, sy: 1 - .04 * b }; }, 44); tone(w, p, T, BACK + 60, 'saturate(.45) brightness(.8)', .12, .92); });
    };
    play.step = (t, o) => {
        if (!kicked && t >= KICK) {
            kicked = true;
            dust(w, me.x, me.t + me.h, me.w * .4, 12);
        }
        if (t < BACK) {
            const live = Math.min(part(t, KICK, KICK + 60), 1);
            tail.forEach((n, i) => { const [x, y] = spot(t - (i + 1) * 24); n.style.opacity = String((.42 - i * .09) * live * Number(Math.hypot(x - spot(t)[0], y - spot(t)[1]) > 3)); n.style.transform = `translate(${(x - me.x).toFixed(1)}px, ${(y - me.y).toFixed(1)}px)`; });
            if (t > KICK)
                for (const [d, c, lw] of ([[-.3, '255, 214, 120', 5], [0, '255, 244, 210', 3], [.32, '255, 190, 90', 4]]))
                    for (let i = 0; i < 12; i++) {
                        const [x, y] = spot(t - i * 14), [a, b] = spot(t - (i + 1) * 14);
                        if (Math.hypot(a - x, b - y) < 1)
                            break;
                        lo.strokeStyle = `rgba(${c}, ${(.75 * (1 - i / 12)).toFixed(3)})`;
                        lo.lineWidth = lw * k * (1 - i / 13);
                        lo.lineCap = 'round';
                        lo.beginPath();
                        lo.moveTo(x, y + d * me.h);
                        lo.lineTo(a, b + d * me.h);
                        lo.stroke();
                    }
            if (t > KICK) {
                const [x, y] = spot(t);
                for (let i = times(1.2); i--;)
                    F.spark(x + rnd(-1, 1) * me.w * .4, y + me.h * .4, rnd(-50, 50), rnd(-60, 10), 'gold', { fall: 0, life: rnd(.4, .8), drag: 5 });
            }
        }
        step(t, o);
    };
    return play;
});
export const gaseousForm = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, SWELL = 260, OUT1 = 420, IN1 = 1330, ms = 1560, p = near(w, me, 1)[0] || me, q2 = near(w, p, 3).find((c) => c.el !== me.el) || p;
    const gap = ([(p.x + q2.x) / 2, (p.y + q2.y) / 2]), side = Math.abs(p.x - me.x) > Math.abs(p.y - me.y), wrap = corners(p, 13 * k).sort((a, b) => Math.hypot(b[0] - gap[0], b[1] - gap[1]) - Math.hypot(a[0] - gap[0], a[1] - gap[1])), path = road([[me.x, me.y], side ? [(me.x + p.x) / 2, (me.y + p.y) / 2 - p.h * .2] : [me.x + (p.x > v.x ? -1 : 1) * me.w * .3, (me.y + p.y) / 2], [gap[0], gap[1]], [mix(gap[0], wrap[0][0], .5) + (side ? 16 * k : 0), mix(gap[1], wrap[0][1], .5) + (side ? 0 : 16 * k)], wrap[0], [me.x, me.y]]);
    const N = 74, all = Array.from({ length: N }, (_, i) => ({ x: (hash(i) - .5) * me.w * .94, y: (hash(i + 40) - .5) * me.h * .84, r: (13 + 13 * hash(i + 80)) * k, lag: hash(i + 11) * 260, s: hash(i + 23) * 9, a: (hash(i + 31) - .5) }));
    const blob = pad(64, 64, 1);
    {
        const l = blob.g.createRadialGradient(28, 24, 2, 32, 32, 31);
        l.addColorStop(0, 'rgba(250, 253, 255, .8)');
        l.addColorStop(.45, 'rgba(196, 214, 236, .52)');
        l.addColorStop(1, 'rgba(140, 164, 200, 0)');
        blob.g.fillStyle = l;
        blob.g.fillRect(0, 0, 64, 64);
    }
    const low = v.t + me.h * .42 + 40 * k, way = (q, t) => { const [x, y] = path(q); return ([x, Math.max(y, mix(me.y, low, both(part(t, 60, SWELL + 60)) * (1 - both(part(t, IN1 - 40, IN1 + 240)))))]); };
    const Q = .5, sky = pad(v.w, v.h, Q);
    const along = (t, lag) => both(part(t - lag, OUT1, IN1 - 260)), slim = (q) => 1 - .78 * Math.exp(-(((q - .36) / .13) ** 2)) - .2 * Math.sin(q * Math.PI);
    return { ms, begin() {
            go(w, me, 0, SWELL + 60, (t) => ({ sx: 1 + .08 * inn(part(t, 0, SWELL)) + Math.sin(t / 26) * .012, sy: 1 + .2 * inn(part(t, 0, SWELL)) + Math.cos(t / 23) * .02 }), 24);
            S.move(me.el, [{ opacity: 1, filter: 'none' }, { opacity: 0, filter: 'blur(5px) brightness(1.7)' }], { delay: SWELL - 170, duration: 230, easing: 'ease-in' });
            S.move(me.el, [{ opacity: 0 }, { opacity: 0 }], { delay: SWELL + 60, duration: IN1 - SWELL - 60 });
            S.move(me.el, [{ opacity: 0, filter: 'blur(5px) brightness(1.7)', transform: 'scale(1.08, 1.2)' }, { opacity: 1, filter: 'none', transform: 'none' }], { delay: IN1, duration: 240, easing: 'ease-out' });
            for (const c of [p, q2])
                if (c.el !== me.el) {
                    const T = mix(OUT1, IN1 - 130, .42), dx = Math.sign(c.x - gap[0]), dy = Math.sign(c.y - gap[1]);
                    go(w, c, T - 130, T + 330, (t) => { const z = hump(t, T - 130, T + 330); return side ? { y: dy * 4.5 * z, r: dy * .8 * z } : { x: dx * 4.5 * z, r: dx * .8 * z }; }, 20);
                }
        }, step(t, o) {
            const show = part(t, SWELL - 190, SWELL + 60), fade = 1 - part(t, IN1 + 20, IN1 + 260);
            if (show <= 0 || o > 520)
                return;
            const d = sky.g;
            d.setTransform(1, 0, 0, 1, 0, 0);
            d.clearRect(0, 0, sky.c.width, sky.c.height);
            for (const c of all) {
                const q = along(t, c.lag), z = slim(q), [cx, cy] = way(q, t), X = cx + (c.x + Math.sin(t / 190 + c.s) * 6 * k) * z, Y = cy + (c.y + Math.cos(t / 170 + c.s) * 5 * k) * z, [x, y, u] = w.pull(X, Y, o - c.lag * .4);
                if (u >= 1)
                    continue;
                const r = c.r * mix(.75, 1.25, z) * 1.5 * (1 - .6 * u);
                d.globalAlpha = show * (.92 - (1 - fade) * .8);
                d.setTransform(Q, 0, 0, Q, (x - v.l) * Q, (y - v.t) * Q);
                d.rotate(c.a + t / 700 * c.a * 3);
                d.drawImage(blob.c, -r, -r, r * 2, r * 2);
            }
            g.drawImage(sky.c, v.l, v.t, v.w, v.h);
            const q = along(t, 90), [cx, cy] = way(q, t), [ax, ay] = way(Math.min(1, q + .03), t), see = part(t, SWELL + 40, OUT1) * (1 - part(t, IN1 - 30, IN1 + 60)), an = Math.atan2(ay - cy, ax - cx), z = slim(q);
            g.globalAlpha = 1;
            if (see > 0)
                for (const s of [-1, 1]) {
                    g.fillStyle = '#2b3350';
                    g.beginPath();
                    g.ellipse(cx + s * 9 * k * Math.max(.6, z) + Math.cos(an) * 4 * k * hump(q, 0, 1), cy + Math.sin(an) * 3 * k * hump(q, 0, 1) - 3 * k, 2.8 * k, 4.4 * k * see * (1 - hump(t, 900, 980)), 0, 0, TAU);
                    g.fill();
                }
            if (often(.35) && t < IN1)
                F.puff('fog', cx + rnd(-30, 30) * k * z, cy + rnd(-14, 14) * k * z, rnd(-12, 12), rnd(-26, -6), 5 * k, 15 * k, rnd(.4, .7), { a: .4 });
        } };
});
export const ashardalonsStride = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, GO = 210, BACK = 1130;
    const stops = near(w, me, 7).filter((_, i) => i % 2 === 0).slice(0, 3), pts = ([[me.x, me.y]]);
    stops.forEach((p, i) => { const c = corners(p, 12 * k); pts.push(i % 2 ? c[1] : c[0], i % 2 ? c[3] : c[2]); });
    pts.push([me.x, me.y]);
    const way = road(pts), spot = (t) => way(part(t, GO, BACK) * .6 + both(part(t, GO, BACK)) * .4), M = 34, trail = Array.from({ length: M }, (_, i) => { const u = (i + .5) / M, T = mix(GO, BACK, u), [x, y] = spot(T); return { x: x + rnd(-4, 4) * k, y: y + me.h * .2, at: T, s: hash(i), i }; }).filter((f) => Math.hypot(f.x - me.x, f.y - me.y) > me.h * .5);
    const jumped = new Set();
    let lit = false;
    const play = carry(w, BACK, { shade: 0, pose(t) { const [x, y] = spot(t), [a, b] = spot(t + 14), u = Math.min(part(t, GO, GO + 70), 1 - part(t, BACK - 90, BACK)); return { x: x - me.x, y: y - me.y, up: .05 * u, r: clamp((a - x) * .5, -9, 9) * u, sx: 1 - .22 * u + .05 * hump(t, 40, GO), sy: 1 - .22 * u - .1 * hump(t, 40, GO) + (b - y) * 0 }; }, under(c, t) { const u = Math.min(part(t, 60, GO), 1 - part(t, BACK - 60, BACK)), [x, y] = spot(t), [a, b] = spot(t - 40), an = Math.atan2(b - y, a - x) + Math.PI / 2; for (let i = -2; i <= 2; i++)
            at(c, i * me.w * .17, me.h * .1, t < GO ? i * .16 : an + i * .13, 1, 1, () => flame(c, 13 * k * u, (t < GO ? 34 : 62) * k * u * (1 - Math.abs(i) * .13), t + i * 90, WILD)); }, land() { press(S, me.el, .6); shove(S, me, { push: 7, far: 120, ms: 260, list: rest(w) }); for (let i = 0; i < 16; i++)
            F.spark(me.x + rnd(-.5, .5) * me.w, me.t + me.h, rnd(-200, 200), rnd(-190, -20), 'fire'); } }), step = play.step, ms = play.ms = BACK + 200;
    play.step = (t, o) => {
        if (!lit && t >= GO - 20) {
            lit = true;
            dust(w, me.x, me.t + me.h, me.w * .4, 6);
            for (let i = 0; i < 18; i++)
                F.spark(me.x + rnd(-.4, .4) * me.w, me.y + me.h * .3, rnd(-220, 220), rnd(-150, 60), 'fire');
        }
        for (const f of trail) {
            const q = out(part(t, f.at, f.at + 130), 1.5);
            if (q <= 0)
                continue;
            const [x, y, u] = w.pull(f.x, f.y, o - f.s * 70);
            if (u >= 1)
                continue;
            const z = q * (1 + .5 * hump(t, f.at, f.at + 220)) * (1 - .7 * u) * mix(.75, 1.15, f.s);
            lo.fillStyle = `rgba(255, 120, 40, ${.2 * z})`;
            lo.beginPath();
            lo.ellipse(x, y, 19 * k * z, 8 * k * z, 0, 0, TAU);
            lo.fill();
            at(g, x, y, 0, 1, 1, () => flame(g, 8.5 * k * z, 27 * k * z, t + f.s * 900, WILD, Math.sin(t / 80 + f.i) * .1));
            if (often(.035))
                F.spark(x, y - 14 * k, rnd(-16, 16), rnd(-110, -40), 'fire', { fall: -60, life: rnd(.3, .6) });
        }
        if (t > GO && t < BACK) {
            const [x, y] = spot(t);
            for (const p of cards(w))
                if (!jumped.has(p.el)) {
                    const dx = p.x - x, dy = p.y - y;
                    if (Math.abs(dx) < p.w / 2 + me.w * .28 && Math.abs(dy) < p.h / 2 + me.h * .3) {
                        jumped.add(p.el);
                        const d = Math.hypot(dx, dy) || 1;
                        tug(S, p.el, dx / d * 11, dy / d * 9, 320, dx > 0 ? 3 : -3);
                        S.move(p.el, [{ filter: 'none' }, { filter: 'brightness(1.6) sepia(.6) saturate(2.2) hue-rotate(-14deg)', offset: .15 }, { filter: 'none' }], { duration: 520, easing: 'ease-out' });
                    }
                }
        }
        step(t, o);
    };
    return play;
});
export const waterBreathing = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, HIT = 250, HOLD = 400, GASP = 860, GILL = 960, DRAIN = 1650, END = 1980, RX = me.w * .5 + 19 * k, RY = me.h * .5 + 17 * k, gx = me.w * .5, breathe = (t) => Math.sin((t - GILL) / 118) * part(t, GILL, GILL + 120) * (1 - part(t, DRAIN, DRAIN + 200)), y0 = v.t - RY * 1.4;
    const drop = (t, d) => { const q = part(t, 0, HIT), y = mix(y0, me.y, inn(q, 1.8)), z = t < HIT ? 0 : Math.exp(-(t - HIT) / 190) * Math.cos((t - HIT) / 42), s = 1 - inn(part(t, DRAIN, END - 60), 1.5), rx = RX * mix(.56, 1, part(q, .85, 1)) * (1 + .16 * z) * mix(.72, 1, s), ry = RY * mix(1.25, 1, part(q, .85, 1)) * (1 - .2 * z) * mix(.5, 1, s); return Array.from({ length: 50 }, (_, i) => { const a = i / 50 * TAU, c = Math.cos(a), b = Math.sin(a), n = t < HIT ? 1 : .72, w1 = 1 + (.028 * Math.sin(a * 4 + t / 110) + .02 * Math.sin(a * 3 - t / 80)) * s; return ([me.x + Math.sign(c) * Math.abs(c) ** n * (rx + d) * w1, y + Math.sign(b) * Math.abs(b) ** n * (ry + d) * w1 * (t < HIT && b < 0 ? 1.35 : 1)]); }); };
    let hit = false, breath = false;
    return { ms: END - 60, begin() {
            go(w, me, HIT, END, (t) => { const puffed = both(part(t, HOLD, HOLD + 130)) * (1 - out(part(t, GASP, GASP + 110))), strain = puffed * part(t, 620, GASP), b = breathe(t); return { x: Math.sin(t / 13) * 1.8 * strain, y: 5 * hump(t, HIT, HIT + 130) + Math.sin(t / 210) * 1.6, sx: 1 + .035 * puffed + .025 * b - .05 * hump(t, GASP, GASP + 130), sy: 1 + .17 * puffed + .05 * b - .12 * hump(t, HIT, HIT + 120) - .1 * hump(t, GASP, GASP + 130) }; }, 90);
            S.move(me.el, [{ filter: 'none' }, { filter: 'hue-rotate(20deg) saturate(1.3) brightness(1.1)', offset: .1 }, { filter: 'hue-rotate(20deg) saturate(1.3) brightness(1.1)', offset: .8 }, { filter: 'none' }], { delay: HIT, duration: END - HIT - 80, easing: 'linear' });
        }, step(t) {
            if (t >= END)
                return;
            const pts = drop(t, 0), path = (c, a) => { c.beginPath(); for (const [x, y] of a)
                c.lineTo(x, y); c.closePath(); }, ys = pts.map((p) => p[1]), T = Math.min(...ys), B = Math.max(...ys), al = 1 - part(t, END - 130, END - 60);
            g.globalAlpha = al;
            path(g, pts);
            const l = g.createLinearGradient(0, T, 0, B);
            l.addColorStop(0, 'rgba(176, 238, 255, .5)');
            l.addColorStop(.4, 'rgba(70, 168, 220, .32)');
            l.addColorStop(1, 'rgba(18, 78, 140, .56)');
            g.fillStyle = l;
            g.fill();
            path(g, pts);
            g.strokeStyle = 'rgba(10, 46, 84, .75)';
            g.lineWidth = 3.6;
            g.stroke();
            path(g, pts);
            g.strokeStyle = 'rgba(206, 246, 255, .95)';
            g.lineWidth = 1.6;
            g.stroke();
            g.lineCap = 'round';
            for (const [a, b, lw] of [[28, 34, 4], [35, 36, 3]]) {
                g.strokeStyle = 'rgba(255, 255, 255, .92)';
                g.lineWidth = lw * Math.min(1.2, k);
                g.beginPath();
                for (let i = a; i <= b; i++)
                    g.lineTo(mix(pts[i][0], me.x, .07), mix(pts[i][1], (T + B) / 2, .2));
                g.stroke();
            }
            if (!hit && t >= HIT) {
                hit = true;
                press(S, me.el, .5);
                shove(S, me, { push: 9, far: 130, ms: 320, list: rest(w) });
                for (let i = 0; i < 26; i++) {
                    const a = rnd(0, TAU);
                    F.dot('d', me.x + Math.cos(a) * RX, me.y + Math.sin(a) * RY, Math.cos(a) * rnd(60, 280), Math.sin(a) * rnd(40, 160) - 110, { c: ['#dcf8ff', '#58acd8'], r: rnd(1.4, 4) * k, fall: 760, life: rnd(.35, .6) });
                }
            }
            if (!breath && t >= GASP) {
                breath = true;
                for (let i = 0; i < 20; i++)
                    F.dot('d', me.x + rnd(-.36, .36) * me.w, me.t + rnd(0, 8), rnd(-50, 50), rnd(-150, -50), { c: ['rgba(236, 252, 255, .95)', 'rgba(140, 206, 232, .6)'], r: rnd(1.6, 5) * k, life: rnd(.22, .5), drag: 2 });
            }
            const o = both(part(t, GILL - 90, GILL + 60)) * (1 - part(t, DRAIN + 130, END - 110));
            if (o > 0) {
                const b = breathe(t);
                for (const s of [-1, 1])
                    for (let i = 0; i < 3; i++) {
                        const gap = (2.4 + 2 * (.5 + .5 * b)) * k * o, x = me.x + s * (gx - (9 + i * 9) * k), h = me.h * (.3 - i * .035);
                        g.beginPath();
                        g.moveTo(x, me.y - h);
                        g.quadraticCurveTo(x + s * (6 * k + gap * 1.6), me.y, x, me.y + h);
                        g.quadraticCurveTo(x + s * (6 * k - gap), me.y, x, me.y - h);
                        g.closePath();
                        g.fillStyle = '#7a1f3c';
                        g.fill();
                        g.strokeStyle = '#ff9aa8';
                        g.lineWidth = 1.5 * k;
                        g.beginPath();
                        g.moveTo(x, me.y - h);
                        g.quadraticCurveTo(x + s * (6 * k + gap * 1.6), me.y, x, me.y + h);
                        g.stroke();
                    }
                const flow = part(t, GILL, GILL + 100);
                for (let i = times(1.7 * flow); i--;) {
                    const s = often(.5) ? 1 : -1;
                    F.dot('d', me.x + s * (gx - 12 * k), me.y + rnd(-.24, .24) * me.h, s * rnd(50, 130), rnd(-34, 18), { c: ['#f4feff', '#8fd8f2'], r: rnd(.9, 2.2) * k, life: rnd(.2, .4), drag: 1.4 });
                    if (t > DRAIN) {
                        const a = rnd(0, TAU), x = me.x + Math.cos(a) * RX, y = me.y + Math.sin(a) * RY;
                        F.spark(x, y, (me.x + s * gx * .8 - x) * 4, (me.y - y) * 4, 'water', { fall: 0, life: .24, drag: 0 });
                    }
                }
            }
            g.globalAlpha = 1;
        } };
});
export const waterWalk = timed((w) => {
    const { S, F, lo, me, view: v, k } = w, FLOOD = 420, TRY = 430, WALK = 680, HOME = 1640, END = 1980, R = Math.min(Math.hypot(v.w, v.h), 520 * k), dir = me.x > v.x ? -1 : 1, up = me.y > v.y ? -1 : 1, D = Math.min(v.w * .42, 170 * k), H = Math.min(74 * k, v.h * .16), way = road([[0, 0], [dir * D * .55, up * H * .2], [dir * D, up * H * .7], [dir * D * .5, up * H * 1.25], [-dir * 4, up * H * .7], [0, 0]]), STEPS = 8, foot = (t) => part(t, WALK, HOME) * STEPS;
    const spot = (t) => { const f = foot(t), i = Math.floor(f), q = both(clamp((f - i) * 1.35)); return way(Math.min(1, (i + q) / STEPS)); }, front = (t) => R * out(part(t, 60, FLOOD + 160), 1.4), dry = (t) => inn(part(t, HOME + 60, END - 40), 1.4);
    const rings = [];
    let last = -1, tried = 0;
    const wetness = (d, t) => part(front(t) - d, 0, 60) * (1 - dry(t));
    const play = carry(w, HOME, { shade: 0, pose(t) { const f = foot(t), i = Math.floor(f), u = clamp((f - i) * 1.35), [x, y] = spot(t), a = t >= WALK && t < HOME ? 1 : 0, dab = hump(t, TRY, TRY + 90) + hump(t, TRY + 120, TRY + 230); return { x, y: y - Math.sin(u * Math.PI) * 13 * k * a + 3 * hump(t, WALK - 60, WALK), up: .1 * Math.sin(u * Math.PI) * a, r: a * (i % 2 ? 1 : -1) * Math.sin(u * Math.PI) * 5 + dir * 7 * dab, sx: 1, sy: 1 - .07 * a * hump(u, .82, 1) - .05 * hump(t, WALK - 60, WALK) }; }, land() { press(S, me.el, .4); } }), begin = play.begin, step = play.step;
    play.ms = END - 60;
    play.begin = () => { begin === null || begin === void 0 ? void 0 : begin(); cards(w).forEach((p, i) => { const d = Math.hypot(p.x - me.x, p.y - me.y), s = hash(i) * 7; if (d > R)
        return; go(w, p, 80, END, (t) => { const z = both(wetness(d, t)); return { y: 5 * z + Math.sin(t / 185 + s) * 3 * z, x: Math.cos(t / 230 + s) * 2 * z, r: Math.sin(t / 205 + s) * 1.8 * z, sx: 1 - .035 * z, sy: 1 - .05 * z }; }, 50); }); };
    play.step = (t, o) => {
        const r = front(t), a = 1 - dry(t);
        if (t < END && a > 0) {
            lo.save();
            lo.beginPath();
            lo.rect(v.l, v.t, v.w, v.h);
            lo.clip();
            lo.beginPath();
            for (let i = 0; i < 64; i++) {
                const q = i / 64 * TAU, z = r * (1 + .035 * Math.sin(q * 5 + t / 120) + .025 * Math.sin(q * 9 - t / 90));
                lo.lineTo(me.x + Math.cos(q) * z, me.y + Math.sin(q) * z);
            }
            lo.closePath();
            const l = lo.createLinearGradient(0, v.t, 0, v.t + v.h);
            l.addColorStop(0, `rgba(96, 190, 214, ${.44 * a})`);
            l.addColorStop(1, `rgba(24, 92, 150, ${.6 * a})`);
            lo.fillStyle = l;
            lo.fill();
            if (part(t, 60, FLOOD + 160) < 1) {
                lo.strokeStyle = `rgba(226, 250, 255, ${.9 * a})`;
                lo.lineWidth = 2.6;
                lo.stroke();
            }
            lo.clip();
            lo.lineCap = 'round';
            const n = Math.round(26 * w.f);
            for (let i = 0; i < n; i++) {
                const x = v.l + hash(i) * v.w + Math.sin(t / 400 + i) * 7, y = v.t + hash(i + 60) * v.h, L = (9 + 17 * hash(i + 9)) * k;
                lo.strokeStyle = `rgba(214, 246, 255, ${(.34 * a * (.55 + .45 * Math.sin(t / 260 + i * 2))).toFixed(3)})`;
                lo.lineWidth = 1.7;
                lo.beginPath();
                lo.moveTo(x - L, y);
                lo.quadraticCurveTo(x, y - 3.4 * k, x + L, y);
                lo.stroke();
            }
            for (const c of rings) {
                const q = (t - c.at) / 560;
                if (q >= 1)
                    continue;
                for (let j = 0; j < 2; j++) {
                    const u = q - j * .16;
                    if (u <= 0)
                        continue;
                    const z = (me.w * .4 + 92 * k * out(u)) * c.s;
                    lo.strokeStyle = `rgba(232, 252, 255, ${(.85 * (1 - u) * (1 - j * .25) * a).toFixed(3)})`;
                    lo.lineWidth = (2.8 - j * .7) * (1 - u * .5);
                    lo.beginPath();
                    lo.ellipse(c.x, c.y, z, z * .42, 0, 0, TAU);
                    lo.stroke();
                }
            }
            if (t > WALK - 80 && t < HOME + 60) {
                const [x, y] = spot(t), f = foot(t), u = clamp((f - Math.floor(f)) * 1.35), z = (1 - Math.sin(u * Math.PI)) * Math.min(1, part(t, WALK - 80, WALK));
                lo.fillStyle = `rgba(8, 40, 78, ${.42 * z})`;
                lo.beginPath();
                lo.ellipse(me.x + x, me.y + y + me.h * .34, me.w * .56, me.h * .46, 0, 0, TAU);
                lo.fill();
                lo.strokeStyle = `rgba(220, 250, 255, ${.75 * z})`;
                lo.lineWidth = 1.7;
                lo.beginPath();
                lo.ellipse(me.x + x, me.y + y + me.h * .34, me.w * .57, me.h * .47, 0, .15, Math.PI - .15);
                lo.stroke();
            }
            lo.restore();
        }
        const drip = (x, y, s) => { rings.push({ x, y, at: t, s }); for (let i = 0; i < 6; i++)
            F.dot('d', x + rnd(-.4, .4) * me.w * s, y, rnd(-70, 70), rnd(-130, -50), { c: ['#e6faff', '#72c0e2'], r: rnd(1, 2.4) * k, fall: 640, life: rnd(.22, .4) }); };
        if (tried < 2 && t >= TRY + 45 + tried * 130) {
            tried++;
            drip(me.x + dir * me.w * .42, me.t + me.h, .4);
        }
        const i = Math.floor(foot(t) + .26);
        if (t >= WALK && t < HOME && i !== last && i > 0) {
            last = i;
            const [x, y] = way(Math.min(1, i / STEPS));
            drip(me.x + x, me.y + y + me.h * .4, 1);
        }
        step(t, o);
    };
    return play;
});
export const tongues = timed((w) => {
    const { F, hi: g, me, view: v, k } = w, IN = 60, TURN = 560, SAY = 860, END = 1960, s = 12.5 * k, dir = me.x > v.x ? -1 : 1, GOLD = ['#5a3408', '#ffe6a0'], far = (dir > 0 ? v.l + v.w - me.x : me.x - v.l) + 40 * k, N = 9;
    const who = near(w, me, 9), pick = [who[0], who[2], who[4]].filter(Boolean).slice(0, 3), INK = [['#0f3b52', '#8fe6ff'], ['#4c1650', '#ffa8f0'], ['#20480f', '#c4f58a']], inkIn = ['#3a1d5e', '#d6b6ff'];
    const sway = (q, t) => Math.sin(q * 7 + t / 130) * 9 * k * Math.sin(q * Math.PI);
    return { ms: END - 60, begin() {
            go(w, me, 250, SAY, (t) => ({ r: -dir * 3 * hump(t, 250, 420) + dir * 3 * hump(t, 400, 600), sx: 1 + .03 * hump(t, 300, 640), sy: 1 + .05 * hump(t, 300, 640) }), 26);
            go(w, me, SAY, SAY + 620, (t) => ({ y: -Math.abs(Math.sin((t - SAY) / 100 * Math.PI / 2)) * 3.4 * (1 - part(t, SAY + 420, SAY + 620)), sy: 1 + .03 * Math.sin((t - SAY) / 50) * (1 - part(t, SAY + 420, SAY + 620)) }), 40);
            pick.forEach((p, i) => { const T = SAY + 420 + i * 60; go(w, p, T, T + 470, (t) => { const z = hump(t, T, T + 200) + .8 * hump(t, T + 210, T + 420); return { y: 6 * z, sy: 1 - .07 * z, r: (i - 1) * 1.5 * z }; }, 26); });
        }, step(t) {
            if (t >= END)
                return;
            for (let i = 0; i < N; i++) {
                const q = part(t, IN + i * 34, IN + 330 + i * 34);
                if (q <= 0 || q >= 1)
                    continue;
                const e = both(q) * .5 + q * .5;
                g.globalAlpha = 1 - part(q, .9, 1);
                at(g, me.x + dir * far * (1 - e) + dir * me.w * .1, me.y + sway(e, t) - 30 * k * Math.sin(e * Math.PI), Math.sin(t / 90 + i) * .2, 1 - .5 * part(q, .85, 1), 1 - .5 * part(q, .85, 1), () => sign(g, 0, i, s, inkIn));
            }
            const m = 5;
            for (let i = 0; i < m; i++) {
                const a = TURN - 190 + i * 36, q = part(t, a, a + 130), f = part(t, TURN + i * 34, TURN + 130 + i * 34), off = part(t, SAY - 40 + i * 18, SAY + 50 + i * 18);
                if (q <= 0 || off >= 1)
                    continue;
                const x = me.l + me.w * (i + .8) / (m + .6), y = me.t - 13 * k * (me.t - v.t > 40 ? 1 : -1) + (me.t - v.t > 40 ? 0 : me.h) - 5 * k * hump(t, TURN + i * 34, TURN + 170 + i * 34);
                g.globalAlpha = q * (1 - off);
                at(g, x, mix(me.y, y, out(q)), 0, Math.max(.07, Math.abs(Math.cos(f * Math.PI))) * q, q, () => sign(g, f > .5 ? 3 : 0, i, s * 1.15, f > .5 ? GOLD : inkIn));
                if (f > .45 && f < .6 && often(.5))
                    F.spark(x, y, rnd(-60, 60), rnd(-90, 10), 'gold', { life: .3, fall: 80 });
            }
            pick.forEach((p, j) => { for (let i = 0; i < 6; i++) {
                const a = SAY + j * 60 + i * 46, q = part(t, a, a + 400);
                if (q <= 0 || q >= 1)
                    continue;
                const e = both(q), dx = p.x - me.x, dy = p.y - me.y, L = Math.hypot(dx, dy) || 1, b = Math.sin(e * Math.PI) * 24 * k * (j - 1 || .6) + Math.sin(e * 9 + t / 110) * 4 * k, x = mix(me.x, p.x, e) - dy / L * b, y = mix(me.y, p.y, e) + dx / L * b, f = part(q, .34, .56), z = Math.min(1, q * 7) * (1 - .6 * part(q, .86, 1));
                g.globalAlpha = 1 - part(q, .9, 1);
                at(g, x, y, 0, z * Math.max(.07, Math.abs(Math.cos(f * Math.PI))), z, () => sign(g, f > .5 ? [1, 2, 0][j] : 3, i + j * 5, s, f > .5 ? INK[j] : GOLD));
            } });
            g.globalAlpha = 1;
        } };
});
export const HOLDS = { 'protection-from-energy': protectionFromEnergy, 'gaseous-form': gaseousForm, 'ashardalons-stride': ashardalonsStride };
export const WAYS = {
    nondetection: [nondetection, 2260], 'feign-death': [feignDeath, 2380], blink: [blink, 1780], 'haste-dash': [hasteDash, 1400], 'water-breathing': [waterBreathing, 2080], 'water-walk': [waterWalk, 2080], tongues: [tongues, 2060], catnap: [catNap, 3800],
};
