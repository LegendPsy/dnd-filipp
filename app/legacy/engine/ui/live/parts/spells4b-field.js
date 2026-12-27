// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells4b-field.js
import { clamp, part, mix, inn, out, both, rnd, press, shove } from '../kit.js';
import { ghosts, tug } from '../holds/world.js';
import { foe, round, some } from '../holds/first.js';
import { often, timed, times } from './circle1-draw.js';
import { sword } from './cantrips-draw.js';
import { at, flame, hash, ink, poly, pop, TAU } from './druid-draw.js';
import { bend, soft } from './spells1b-draw.js';
import { line, road } from './spells2a-draw.js';
import { ember } from './spells3b-draw.js';
import { behind, cards, dust, dye, go, hump, near, on, once, pic, rest, roomy, slab } from './spells3b-kit.js';
import { beside } from './spells4b-call.js';
import { CHILL, dread, murkFlame, orb, run, spyglass, WARM, wash } from './spells4b-draw.js';
export function taken(w, p) {
    let c;
    let show = () => { };
    return { take() { const [n] = ghosts(w, p); c = n === null || n === void 0 ? void 0 : n.querySelector('canvas'); n === null || n === void 0 ? void 0 : n.remove(); show = w.S.hide(p.el); }, give() { show(); c = null; }, draw(g) { if (c)
            g.drawImage(c, -p.w / 2, -p.h / 2, p.w, p.h); } };
}
const FOAM = 'rgba(240, 252, 255, .95)';
function sea(g, top, b, a) {
    const y0 = Math.min(...top.map(([, y]) => y)), x0 = top[0][0], x1 = top[top.length - 1][0];
    g.beginPath();
    bend(g, top);
    g.lineTo(x1, b);
    g.lineTo(x0, b);
    g.closePath();
    g.fillStyle = wash(g, 0, y0, 0, b, [`rgba(120, 214, 236, ${.5 * a})`, `rgba(42, 140, 196, ${.5 * a})`, `rgba(16, 74, 140, ${.62 * a})`]);
    g.fill();
    g.lineJoin = g.lineCap = 'round';
    for (const [lw, c, dy] of ([[9, `rgba(170, 236, 250, ${.4 * a})`, 5], [3.4, FOAM, 0]])) {
        g.save();
        g.translate(0, dy);
        g.globalAlpha *= a;
        g.beginPath();
        bend(g, top);
        g.lineWidth = lw;
        g.strokeStyle = c;
        g.stroke();
        g.restore();
    }
}
const glints = (g, l, t0, W, H, n, t, a) => { g.lineCap = 'round'; for (let i = 0; i < n; i++) {
    const x = l + ((hash(i) * W + t * (.04 + .05 * hash(i + 3))) % W), y = t0 + H * hash(i + 7), r = 10 + 16 * hash(i + 5), z = a * (.25 + .3 * Math.sin(t / 260 + i * 2));
    if (z <= 0)
        continue;
    g.strokeStyle = `rgba(214, 248, 255, ${z})`;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x - r, y);
    g.quadraticCurveTo(x, y - r * .35, x + r, y);
    g.stroke();
} };
const jet = (g, pts, b, t) => { line(g, (pts), [[b + 3, '#0f3f70'], [b, '#2f8fc8'], [b * .62, '#74cdea']]); g.save(); g.setLineDash([b * .9, b * 1.3]); g.lineDashOffset = -t * .42; line(g, (pts.map(([x, y]) => [x, y - b * .16])), [[b * .16, FOAM]]); g.lineDashOffset = -t * .3; line(g, (pts.map(([x, y]) => [x, y + b * .24])), [[b * .11, 'rgba(214, 246, 255, .8)']]); g.restore(); };
function drain(w, g, y, t, o) {
    if (o <= 0 || o > 520)
        return;
    const a = part(o, 0, 80) * (1 - part(o, 400, 520)), { c, k } = w, y1 = Math.max(y, c.y + 40 * k);
    jet(g, run(14, (q) => [c.x + Math.sin(q * 5 + o / 60) * 26 * k * q * (1 - q * .3), mix(c.y, y1, q)]), 15 * k * a + 1, t * 2);
    for (let i = times(1.2); i--;)
        w.F.spark(c.x + rnd(-10, 10), c.y + rnd(0, 20), rnd(-90, 90), rnd(-90, 60), 'water', { life: .3 });
}
const splash = (w, x, y, n, s) => { for (let i = 0; i < n; i++) {
    w.F.spark(x + rnd(-1, 1) * 16 * w.k, y, rnd(-1, 1) * s, -rnd(.3, 1.2) * s, 'water', { life: rnd(.3, .7), r: rnd(1, 2.4) });
    if (i % 2)
        w.F.puff('water', x + rnd(-1, 1) * 14 * w.k, y, rnd(-.5, .5) * s, -rnd(.1, .7) * s, 3 * w.k, rnd(8, 15) * w.k, rnd(.25, .45), { a: .6, fall: 300 });
} };
const WATERS = {
    flood(w) {
        const { S, F, hi: g, me, view: v, k } = w, ms = 1700, dir = me.x <= v.x ? 1 : -1, ROLL = 880, high = clamp(me.y - v.t, v.h * .3, v.h * .62), reach = 170 * k, met = new Set(), wash1 = once();
        const front = (t) => mix(-reach * 1.4, v.w + reach * 1.6, part(t, 0, ROLL)), hit = (p) => ROLL * (((dir > 0 ? p.x - v.l : v.l + v.w - p.x) - p.w * .4 + reach * 1.4) / (v.w + reach * 3));
        return { ms, begin() {
                for (const [i, p] of [...cards(w), me].entries()) {
                    const T = hit(p), deep = part(p.y, v.t + high * .7, v.t + high * 1.15), f = p === me ? 1 : .35 + .65 * deep;
                    go(w, p, T, ms + 440, (t) => { const u = part(t, T, T + 200), z = 1 - both(part(t, ms - 40, ms + 420)), ph = t / 170 + i * 1.3; return { x: dir * (15 * hump(t, T, T + 330) + 3 * Math.sin(ph * .7) * u) * f * z, y: (-13 * out(u) + 6 * Math.sin(ph)) * f * z, r: dir * (-7 * hump(t, T, T + 300) + 3.4 * Math.sin(ph + 1) * u) * f * z }; }, 90);
                }
            }, step(t, o) {
                const f = front(t), sink = inn(part(o, 0, 470), 1.6), n = Math.ceil(v.w / 15), y0 = v.t + high;
                const top = Array.from({ length: n + 1 }, (_, i) => { const u = i / n * v.w, d = f - u, up = clamp(d / reach + .2), crest = Math.exp(-(((d - reach * .62) / (reach * .36)) ** 2)) * 46 * k * (1 - part(t, ROLL - 200, ROLL + 80)), y = mix(v.t + v.h + 30, y0, both(up)) - crest + Math.sin(u / 46 - t / 150 * dir) * 4.5 * k + Math.sin(u / 21 + t / 210) * 2 * k; const face = up > .02 && up < .98 ? Math.sin(y / (17 * k) - t / 45) * 7 * k + 16 * k * Math.sin(up * 3.1) : 0; return ([(dir > 0 ? v.l + u : v.l + v.w - u) + dir * face, y + (v.t + v.h + 40 - y0) * sink]); });
                if (dir < 0)
                    top.reverse();
                top[0][0] = v.l - 6;
                top[top.length - 1][0] = v.l + v.w + 6;
                g.save();
                g.beginPath();
                g.rect(v.l, v.t, v.w, v.h);
                g.clip();
                if (sink < 1)
                    sea(g, top, v.t + v.h + 20, 1);
                if (t > ROLL * .7)
                    glints(g, v.l, y0 + 20, v.w, v.h - high, Math.round(12 * w.f), t * dir, part(t, ROLL * .7, ROLL) * (1 - part(o, 0, 120)));
                g.restore();
                if (t < ROLL) {
                    const cx = f - reach * .6;
                    if (cx > 0 && cx < v.w)
                        for (let i = times(2.6); i--;)
                            splash(w, dir > 0 ? v.l + cx + reach * .5 : v.l + v.w - cx - reach * .5, y0 - rnd(0, 40) * k, 2, 190);
                    for (let i = times(3); i--;) {
                        const q = rnd(0, 1), x = f - reach * (.62 - .42 * q);
                        F.puff('water', dir > 0 ? v.l + x : v.l + v.w - x, mix(y0 - 20 * k, v.t + v.h, q), dir * rnd(40, 160), rnd(-60, 60), 5 * k, rnd(13, 24) * k, rnd(.2, .4), { a: .6 });
                    }
                }
                for (const p of cards(w))
                    if (!met.has(p) && t > hit(p) + 40 && p.y > v.t + high * .8) {
                        met.add(p);
                        splash(w, dir > 0 ? p.l : p.l + p.w, p.y, 7, 230);
                    }
                wash1(t > ROLL, () => { const x = dir > 0 ? v.l + v.w : v.l; for (let i = 0; i < 24; i++)
                    F.spark(x, v.t + rnd(.2, .9) * v.h, -dir * rnd(60, 420), rnd(-260, 40), 'water', { life: rnd(.4, .7), r: rnd(1, 2.6) }); });
                drain(w, g, y0 + (v.h - high) * sink, t, o);
                void S;
            } };
    },
    part(w) {
        const { S, F, hi: g, me, view: v, k } = w, ms = 1760, FILL = 300, SPLIT = 400, OPEN = 760, FALL = 1390, SHUT = 1540, half = Math.min(me.w * .5 + 14 * k, v.w * .36), y0 = v.t + Math.min(26 * k, v.h * .06), clap = once();
        const gap = (t) => half * out(part(t, SPLIT, OPEN), 1.8) * (1 - inn(part(t, FALL, SHUT), 2.2));
        return { ms, begin() {
                go(w, me, 60, ms + 300, (t) => { const d = both(part(t, OPEN - 60, OPEN + 80)) * (1 - part(t, FALL, FALL + 60)); return { x: Math.sin(t / 60) * 1.6 * d, y: -6 * Math.abs(Math.sin(t / 80)) * d + 9 * hump(t, SHUT - 20, SHUT + 220) + 4 * Math.sin(t / 150) * (1 - d) * part(t, 60, 200) * (1 - part(t, ms, ms + 280)), sx: 1 - .1 * hump(t, SHUT - 20, SHUT + 160) }; }, 90);
                for (const [i, p] of cards(w).entries()) {
                    const s = Math.sign(p.x - me.x) || (i % 2 ? 1 : -1), f = Math.exp(-Math.abs(p.x - me.x) / (240 * k));
                    go(w, p, 40, ms + 320, (t) => { const z = part(t, 60, 260) * (1 - both(part(t, ms - 60, ms + 300))), d = gap(t) / half; return { x: s * 12 * f * d + 2.4 * Math.sin(t / 190 + i) * z, y: 4 * Math.sin(t / 170 + i * 1.7) * z, r: s * 4 * f * d + 1.4 * Math.sin(t / 210 + i) * z }; }, 80);
                    dye(w, p, 'brightness(.8) saturate(1.1) hue-rotate(-8deg)', 60, ms + 300, .15, .8);
                }
            }, step(t, o) {
                const lvl = both(part(t, 0, FILL)), sink = inn(part(o, 0, 460), 1.6), y = mix(v.t + v.h + 20, y0, lvl) + (v.h + 40) * sink, G = gap(t);
                if (sink >= 1)
                    return;
                g.save();
                g.beginPath();
                g.rect(v.l, v.t, v.w, v.h);
                g.clip();
                const wave = (x) => y + Math.sin(x / 42 - t / 160) * 4 * k + Math.sin(x / 19 + t / 200) * 2 * k, up = 20 * k * (G / half);
                for (const s of [-1, 1]) {
                    const X = me.x + s * G, E = s < 0 ? v.l - 8 : v.l + v.w + 8, n = 10, H = v.t + v.h + 20 - y;
                    const edge = Array.from({ length: n + 1 }, (_, i) => [X + s * (Math.sin(i * 1.3 + t / 90) * 5 * k + 10 * k * Math.sin(i / n * 3)) * (G > 2 ? 1 : 0) - s * (i === n ? 12 * k * (G / half) : 0), y + H * (1 - i / n) - (i === n ? up : 0)]);
                    g.beginPath();
                    g.moveTo(edge[0][0], edge[0][1]);
                    bend(g, edge);
                    g.quadraticCurveTo(X + s * 14 * k, y - up * 1.3, X + s * 40 * k, wave(X + s * 40 * k));
                    const N = Math.max(2, Math.ceil(Math.abs(E - X) / 30));
                    for (let i = 1; i <= N; i++) {
                        const x = mix(X + s * 40 * k, E, i / N);
                        g.lineTo(x, wave(x));
                    }
                    g.lineTo(E, v.t + v.h + 20);
                    g.closePath();
                    g.fillStyle = wash(g, X, 0, X + s * Math.min(170 * k, Math.abs(E - X)), 0, [`rgba(${mix(46, 150, G / half)}, ${mix(150, 230, G / half)}, ${mix(204, 246, G / half)}, ${mix(.5, .72, G / half)})`, 'rgba(46, 150, 204, .5)', 'rgba(24, 96, 160, .5)']);
                    g.fill();
                    if (G > 2) {
                        g.lineCap = 'round';
                        for (const [lw, c, d] of ([[10, 'rgba(180, 240, 252, .4)', 6], [3.6, FOAM, 0]])) {
                            g.save();
                            g.translate(s * d, 0);
                            g.beginPath();
                            bend(g, edge);
                            g.lineWidth = lw;
                            g.strokeStyle = c;
                            g.stroke();
                            g.restore();
                        }
                        for (let i = 0; i < 9; i++) {
                            const q = (hash(i) + t * .0011 * (1 + hash(i + 2))) % 1, yy = y + H * q;
                            g.strokeStyle = 'rgba(236, 252, 255, .6)';
                            g.lineWidth = 2;
                            g.beginPath();
                            g.moveTo(X + s * (12 + 22 * hash(i + 5)) * k, yy);
                            g.lineTo(X + s * (12 + 22 * hash(i + 5)) * k, yy + (22 + 20 * hash(i + 8)) * k);
                            g.stroke();
                        }
                        if (often(.9))
                            F.spark(X, y + rnd(0, H), -s * rnd(20, 90), rnd(-30, 60), 'water', { life: .4 });
                    }
                }
                glints(g, v.l, y + 20, v.w, v.h, Math.round(10 * w.f), t, lvl * (1 - part(t, SPLIT, OPEN)) * (1 - part(o, 0, 100)));
                g.restore();
                clap(t > SHUT - 10, () => { splash(w, me.x, me.t, 34, 460); shove(S, me, { push: 16, far: 200 * k, list: cards(w).map((p) => p.el) }); });
                drain(w, g, y, t, o);
            } };
    },
    redirect(w) {
        const { S, F, hi: g, me, view: v, k } = w, ms = 1760, dir = me.x <= v.x ? 1 : -1, IN = 380, TURN = ([480, 900]), b = 25 * k, y0 = Math.min(v.t + v.h - b, me.t + me.h + b * .6), X0 = dir > 0 ? v.l - 30 : v.l + v.w + 30, X1 = dir > 0 ? v.l + v.w + 30 : v.l - 30, y1 = Math.max(v.t + b, me.t - 130 * k), met = new Set(), bent = once();
        const way = (u) => { const z = both(u), a = me.x + dir * me.w * .16, c = me.x + dir * (me.w * .5 + b * .7); return road([[X0, y0], [mix(X0, me.x, .6), y0], [a, y0 + 5 * k * z], [mix(a + dir * 40 * k, c, z), mix(y0, me.y + me.h * .2, z)], [mix(mix(a, X1, .5), c - dir * 6 * k, z), mix(y0, me.t - 24 * k, z)], [mix(mix(a, X1, .75), c + dir * 50 * k, z), mix(y0, y1, z)], [X1, mix(y0, y1 - 24 * k, z)]]); };
        const turn = (t) => part(t, ...TURN) + .12 * Math.sin(part(t, TURN[1], TURN[1] + 260) * Math.PI) * (t > TURN[1] ? 1 : 0);
        return { ms, begin() { go(w, me, 60, ms + 260, (t) => { const u = both(part(t, TURN[0] - 90, TURN[0] + 160)) * (1 - both(part(t, ms - 40, ms + 240))); return { y: 3 * hump(t, 220, 420) - 9 * u + Math.sin(t / 40) * .8 * u, r: dir * (-9 * u + 3 * hump(t, 220, 440)) }; }, 70); },
            step(t, o) {
                const u = turn(t), f = way(clamp(u, 0, 1.12)), head = part(t, 40, IN), tail = inn(part(o, 0, 330), 1.5), N = 34;
                if (tail >= 1)
                    return;
                const pts = run(N, (q) => { const p = f(mix(tail, head, q)); return ([p[0] + Math.sin(q * 14 - t / 70) * 1.8 * k, p[1] + Math.sin(q * 11 - t / 60) * 2 * k]); }).map(([x, y], i) => { const [X, Y] = w.pull(x, y, o - (N - i) * 4); return ([X, Y]); });
                behind(w, g, me, { r: dir * -9 * both(part(t, TURN[0] - 90, TURN[0] + 160)) * (1 - both(part(t, ms - 40, ms + 240))) }, () => jet(g, pts, b * (1 - .5 * part(o, 0, 300)), t));
                const [hx, hy] = pts[N];
                if (head < 1 || (t > TURN[0] && t < TURN[1] + 100))
                    for (let i = times(2); i--;)
                        splash(w, head < 1 ? hx : me.x + dir * (me.w * .5 + b), head < 1 ? hy : me.y, 2, 170);
                for (const p of cards(w))
                    if (!met.has(p) && o <= 0 && pts.some(([x, y]) => Math.abs(x - p.x) < p.w * .5 && Math.abs(y - p.y) < p.h * .5 + b * .3)) {
                        met.add(p);
                        tug(S, p.el, dir * 7, t > TURN[0] ? -8 : 3, 330, dir * 2.4);
                        splash(w, p.x, p.y, 5, 170);
                    }
                bent(t > TURN[1], () => { splash(w, hx, hy, 16, 300); });
                void F;
            } };
    },
    whirlpool(w) {
        const { S, F, lo, hi: g, view: v, k } = w, ms = 1780, p = foe(w, 120 * k), R = Math.min(v.w * .47, v.h * .36, 210 * k), SPIN = 300;
        void S;
        return { ms, begin() {
                go(w, p, SPIN, ms + 260, (t) => { const u = both(part(t, SPIN, ms - 60)), z = both(part(t, SPIN, SPIN + 300)) * (1 - both(part(t, ms - 60, ms + 240))); return { r: 720 * (.35 * u + .65 * u * u), sx: 1 - .3 * z, sy: 1 - .3 * z, y: 7 * z }; }, 110);
                for (const [i, q] of w.list.filter((n) => cards(w).includes(n) && n !== p).entries()) {
                    const d = Math.hypot(q.x - p.x, q.y - p.y), f = Math.exp(-((d / (R * 1.1)) ** 2)) * 17 * k;
                    if (f < 1)
                        continue;
                    const a = Math.atan2(q.y - p.y, q.x - p.x), T = d * .5;
                    go(w, q, T, ms + 320, (t) => { const z = both(part(t, T, T + 380)) * (1 - both(part(t, ms - 80, ms + 300))), b = a + Math.PI / 2 + (t - T) / 190; return { x: (Math.cos(b) - Math.cos(a + Math.PI / 2) * 0) * f * z - Math.cos(a) * f * .5 * z, y: Math.sin(b) * f * .7 * z - Math.sin(a) * f * .5 * z, r: Math.sin((t - T) / 190 + i) * 4 * z }; }, 90);
                }
            }, step(t, o) {
                const a = both(part(t, 0, 340)), z = 1 - part(o, 60, 430), [X, Y, q] = w.pull(p.x, p.y, o);
                if (z <= 0 || q >= 1)
                    return;
                const rr = R * mix(.35, 1, a) * (1 - .8 * q), spin = -t / 230 - (t / 900) ** 2, sq = .72;
                g.save();
                g.globalAlpha = a * z;
                g.translate(X, Y);
                g.scale(1, sq);
                g.beginPath();
                for (let i = 0; i <= 40; i++) {
                    const b = i / 40 * TAU;
                    g.lineTo(Math.cos(b) * rr * (1 + .035 * Math.sin(b * 5 - t / 130)), Math.sin(b) * rr * (1 + .035 * Math.sin(b * 5 - t / 130)));
                }
                g.closePath();
                g.arc(0, 0, rr * .17, 0, TAU, true);
                const l = g.createRadialGradient(0, 0, rr * .15, 0, 0, rr);
                l.addColorStop(0, 'rgba(18, 74, 138, .8)');
                l.addColorStop(.3, 'rgba(34, 126, 188, .62)');
                l.addColorStop(.75, 'rgba(92, 196, 226, .5)');
                l.addColorStop(1, 'rgba(170, 238, 250, .16)');
                g.fillStyle = l;
                g.fill();
                for (let i = 0; i < 6; i++) {
                    const b0 = i / 6 * TAU + spin, m = i % 2, W = (m ? 5 : 9) * k;
                    const pts = Array.from({ length: 22 }, (_, j) => { const u = j / 21, r = rr * (1 - u) ** .8 * .97 + rr * .13, b = b0 - u * 4.4; return [Math.cos(b) * r, Math.sin(b) * r]; });
                    for (let j = 1; j < pts.length; j++) {
                        g.strokeStyle = m ? 'rgba(200, 244, 255, .75)' : 'rgba(240, 253, 255, .92)';
                        g.lineWidth = W * (1 - j / 23) * Math.min(1, j / 4) + .6;
                        g.lineCap = 'round';
                        g.beginPath();
                        g.moveTo(pts[j - 1][0], pts[j - 1][1]);
                        g.lineTo(pts[j][0], pts[j][1]);
                        g.stroke();
                    }
                }
                g.restore();
                F.light(lo, X, Y, rr * 1.2, .18 * a * z, '120, 220, 255');
                if (o <= 0)
                    for (let i = times(1.8 * w.k); i--;) {
                        const b = rnd(0, TAU), r = rr * rnd(.7, 1.05);
                        F.spark(X + Math.cos(b) * r, Y + Math.sin(b) * r * sq, -Math.sin(b) * -200 - Math.cos(b) * 60, Math.cos(b) * -200 * sq - Math.sin(b) * 40, 'water', { life: rnd(.3, .6), fall: 0, r: rnd(.8, 2) });
                    }
            } };
    },
};
export const controlWater = timed((w) => { var _a; return (WATERS[(_a = w.opts) === null || _a === void 0 ? void 0 : _a.way] || WATERS.flood)(w); });
export const shadowOfMoil = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 1780, r = Math.min(20 * k, me.h * .34), OPEN = 230, LOOK = ([380, 620]), BURN = 780, BUMP = 1230, p = foe(w, 140 * k), a = Math.atan2(p.y - me.y, p.x - me.x), hurt = once(), woke = once(), n = Math.round(clamp((me.w + me.h) / (15 * k), 12, 34)), L = Math.max(14 * k, Math.hypot(p.x - me.x, p.y - me.y) * .28);
    const gaze = (t) => mix(mix(0, -.95, both(part(t, OPEN + 60, LOOK[0]))), .95, both(part(t, LOOK[0] + 80, LOOK[1]))) * (1 - both(part(t, LOOK[1] + 60, BURN)));
    return { ms, begin() {
            go(w, me, 40, ms + 160, (t) => ({ x: 3 * gaze(t), r: 1.5 * gaze(t), y: -4 * hump(t, BURN - 40, BURN + 200) + Math.sin(t / 26) * .7 * part(t, BURN, BURN + 200) * (1 - part(t, ms, ms + 140)) }), 80);
            for (const q of cards(w)) {
                if (q === p)
                    continue;
                const s = Math.sign(q.x - me.x + .01), T = s < 0 ? OPEN + 80 : LOOK[0] + 100;
                dye(w, q, 'brightness(.42) saturate(.45)', T + Math.abs(q.x - me.x) * .3, ms + 420, .16, .72);
            }
            go(w, p, BUMP - 330, BUMP + 460, (t) => { const q = inn(part(t, BUMP - 330, BUMP), 1.6), b = out(part(t, BUMP, BUMP + 120), 2), m = both(part(t, BUMP + 160, BUMP + 440)), d = q * (1 - b) - .7 * b * (1 - m); return { x: -Math.cos(a) * L * d + Math.sin(t / 12) * 2.6 * b * (1 - m), y: -Math.sin(a) * L * d, r: 5 * b * (1 - m) }; }, 60);
            dye(w, p, 'brightness(.35) saturate(.4) contrast(1.2)', BUMP, BUMP + 560, .12, .4);
        }, step(t, o) {
            const gem = pop(part(t, 0, 200)) * (1 - both(part(t, BURN - 40, BURN + 120))), up = part(t, BURN - 60, BURN + 300);
            if (gem > 0)
                at(g, me.x + 3 * gaze(t), me.y, 0, gem, gem, () => {
                    poly(g, Array.from({ length: 6 }, (_, i) => [Math.cos(i / 6 * TAU + .52) * r * 1.85, Math.sin(i / 6 * TAU + .52) * r * 1.6]), true);
                    ink(g, wash(g, -r, -r * 1.6, r, r * 1.6, ['#cfa8ff', '#5b3a9c', '#1c1230']), 2);
                    g.strokeStyle = 'rgba(236, 220, 255, .75)';
                    g.lineWidth = 1.2;
                    for (let i = 0; i < 6; i++) {
                        const b = i / 6 * TAU + .52;
                        g.beginPath();
                        g.moveTo(Math.cos(b) * r * 1.85, Math.sin(b) * r * 1.6);
                        g.lineTo(Math.cos(b) * r * 1.08, Math.sin(b) * r * 1.02);
                        g.stroke();
                    }
                    orb(g, r * 1.06, gaze(t), .1, both(part(t, OPEN - 60, OPEN + 60)));
                });
            woke(t > OPEN, () => { for (let i = 0; i < 9; i++)
                F.spark(me.x, me.y, rnd(-170, 170), rnd(-150, 90), 'psy', { life: .4 }); });
            if (up <= 0)
                return;
            const live = 1 - part(o, 80, 440);
            const F1 = Array.from({ length: n }, (_, i) => { const q = (i + .5) / n, [x, y, nx, ny] = round(me, q, 1), z = out(part(up, .6 * Math.abs(((q + .5) % 1) - .5) * 1.2, 1)), wild = .72 + .5 * hash(i) + .2 * Math.sin(t / 95 + i * 2.2); return { x, y, nx: nx * me.w * .5, ny: ny * me.h * .5, h: 38 * k * z * wild, i }; }).sort((c, d) => c.y - d.y);
            for (const f of F1) {
                if (f.h < 2)
                    continue;
                const [X, Y, q] = w.pull(f.x, f.y + 3, o - f.i * 5);
                if (q >= 1)
                    continue;
                const h = f.h * (1 - q) * (.4 + .6 * live), draw = () => at(g, X, Y, clamp(f.nx / 60, -.85, .85) * .8 + q * 3, 1, 1, () => murkFlame(g, 9 * k * (1 - .5 * q), h, t + f.i * 90, Math.sin(t / 120 + f.i) * .3));
                if (f.ny < 0 && o <= 0)
                    behind(w, g, me, {}, draw);
                else
                    draw();
            }
            F.light(lo, me.x, me.y, me.w * .75, .3 * up * live, '150, 96, 240');
            if (often(1.2) && o <= 0) {
                const [x, y] = round(me, rnd(0, 1), 3);
                F.spark(x, y, rnd(-20, 20), -rnd(40, 130), 'psy', { life: rnd(.3, .6), fall: -60 });
            }
            const c = part(t, BUMP - 40, BUMP + 330);
            if (c > 0 && c < 1) {
                const [x, y] = round(me, ((a / TAU + .25) % 1 + 1) % 1, 0), q = Math.sin(c * Math.PI) ** .6, len = (Math.hypot(p.x - x, p.y - y) * .9 + 10) * q;
                for (const s of [-1, 0, 1])
                    at(g, x, y, a + Math.PI / 2 + s * .3, 1, 1, () => murkFlame(g, (s ? 9 : 14) * k, len * (s ? .72 : 1), t + s * 200, s * .3 * Math.sin(t / 60)));
            }
            hurt(t > BUMP, () => { const x = mix(p.x, me.x, .3), y = mix(p.y, me.y, .3); for (let i = 0; i < 16; i++)
                F.puff('necro', x, y, Math.cos(a) * rnd(20, 200) + rnd(-90, 90), Math.sin(a) * rnd(20, 200) + rnd(-90, 90), 4 * k, rnd(10, 18) * k, rnd(.25, .5), { a: .7 }); press(S, me.el, .25); });
            void lo;
            void v;
        } };
});
export const fireShield = timed((w) => {
    var _a;
    const { S, F, lo, hi: g, me, view: v, k } = w, cold = ((_a = w.opts) === null || _a === void 0 ? void 0 : _a.way) === 'cold', C = cold ? CHILL : WARM, END = 2320, p = beside(w, 160 * k), dir = Math.sign(p.x - me.x) || (me.x < v.x ? 1 : -1), HIT = 700, EAT = 1180, OUT = 1560, L = Math.min(118 * k, v.w * .3), n = Math.round(clamp((me.w + me.h) / (13 * k), 14, 38)), rgb = cold ? '120, 196, 255' : '255, 150, 60', hit = once(), burst = once(), DIE = 1780;
    const ang = Math.PI / 2 + dir * .62, tip = [me.x + dir * me.w * .22, me.t + 2], drop = (t) => part(t, EAT + 40, OUT);
    return { ms: END - 60, begin() {
            go(w, me, 30, END, (t) => ({ y: -4 * both(part(t, 60, 320)) * (1 - both(part(t, DIE, END - 80))) + 9 * hump(t, HIT, HIT + 170), r: dir * 3 * hump(t, HIT, HIT + 190) }), 90);
            go(w, p, HIT - 200, OUT + 200, (t) => { const s = dir, q = both(part(t, HIT - 200, HIT)) * (1 - out(part(t, HIT, HIT + 120))), b = both(part(t, EAT - 40, EAT + 60)) * (1 - both(part(t, OUT, OUT + 190))); return { x: s * (-15 * q + 17 * b) + Math.sin(t / 11) * 2.2 * part(t, HIT + 80, EAT) * (1 - part(t, EAT, EAT + 100)), r: s * (-4 * q + 6 * b) }; }, 70);
            if (cold)
                dye(w, p, 'brightness(1.25) saturate(.5) hue-rotate(160deg) sepia(.12)', EAT - 120, OUT + 300, .2, .6);
            else
                dye(w, p, 'brightness(1.35) sepia(.6) saturate(1.5)', EAT - 120, OUT + 300, .2, .6);
        }, step(t) {
            const grow = part(t, 30, 460), die = both(part(t, DIE, END - 50)), bite = 1 + .9 * hump(t, HIT, HIT + 420);
            F.light(lo, me.x, me.y, me.w * .95, .5 * grow * (1 - die) * (.9 + .1 * Math.sin(t / 60)), rgb);
            const F1 = Array.from({ length: n }, (_, i) => { const q = (i + .5) / n, [x, y, nx, ny] = round(me, q, 0), side = Math.abs(((q + .5) % 1) - .5) * 2, z = pop(part(grow, side * .62, side * .62 + .38)), wild = .75 + .45 * hash(i) + .2 * Math.sin(t / 80 + i * 1.9); return { x, y: y - 4, lean: clamp(nx * me.w * .5 / 46, -1, 1), top: ny < 0, h: (ny < 0 ? 42 : 25) * k * z * wild * (1 - die) * (ny < 0 && Math.abs(x - tip[0]) < 40 * k ? bite : 1), i }; }).sort((a, b) => a.y - b.y);
            for (const f of F1) {
                if (f.h < 2)
                    continue;
                const draw = () => at(g, f.x, f.y, f.lean * .7, 1, 1, () => {
                    if (!cold) {
                        flame(g, 9.5 * k, f.h, t + f.i * 77, C, Math.sin(t / 110 + f.i) * .3);
                        return;
                    }
                    flame(g, 9.5 * k, f.h, t * .8 + f.i * 77, C, Math.sin(t / 130 + f.i) * .25);
                    if (f.i % 3 === 0) {
                        g.beginPath();
                        g.moveTo(-3.4 * k, 0);
                        g.lineTo(-1 * k, -f.h * .74);
                        g.lineTo(2.6 * k, 0);
                        g.closePath();
                        ink(g, 'rgba(255, 255, 255, .85)', 1, '#4f8fc4');
                    }
                });
                if (f.top)
                    behind(w, g, me, {}, draw);
                else
                    draw();
            }
            if (grow > .5 && die < 1 && often(1.1)) {
                const [x, y] = round(me, rnd(0, 1), 2);
                F.spark(x, y, rnd(-30, 30), -rnd(60, 180), cold ? 'ice' : 'fire', { life: rnd(.3, .7), fall: -90 });
            }
            const come = inn(part(t, HIT - 330, HIT), 2), d = drop(t);
            if (t > HIT - 330 && d < 1) {
                const far = (1 - come) * (dir > 0 ? v.l + v.w - tip[0] + L : tip[0] - v.l + L), ux = Math.cos(ang), uy = Math.sin(ang), run1 = both(part(t, HIT + 50, EAT)), tx = tip[0] + dir * far - dir * 90 * k * d, ty = tip[1] - far * .5 + 190 * k * d * d - 30 * k * Math.sin(d * Math.PI), eaten = cold ? (t > EAT ? .72 : 0) : run1 * .72, swing = dir * (1 - come) * .9 - dir * 2.4 * d;
                at(g, tx, ty, ang + swing + (t > HIT && t < EAT ? Math.sin(t / 11) * .03 : 0), 1, 1, () => {
                    g.translate(-L * 1.0, 0);
                    g.save();
                    g.beginPath();
                    g.rect(-L, -L, L * (2 - eaten), L * 2);
                    g.clip();
                    sword(g, L, 6 * k);
                    g.restore();
                    if (run1 > 0) {
                        const b0 = L * (1 - run1), b1 = L * (1 - eaten);
                        if (b1 > b0) {
                            g.save();
                            g.beginPath();
                            g.moveTo(b0, -6 * k);
                            g.lineTo(b1, -5 * k);
                            g.lineTo(b1, 5 * k);
                            g.lineTo(b0, 6 * k);
                            g.closePath();
                            g.clip();
                            g.fillStyle = cold ? 'rgba(206, 240, 255, .82)' : wash(g, b0, 0, b1, 0, ['rgba(255, 90, 30, .2)', 'rgba(255, 140, 40, .95)', 'rgba(255, 244, 190, 1)']);
                            g.fillRect(b0, -L, b1 - b0, L * 2);
                            if (cold) {
                                g.strokeStyle = '#ffffff';
                                g.lineWidth = 1.4;
                                for (let i = 0; i < 9; i++) {
                                    const x = mix(b0, b1, (i + .5) / 9);
                                    g.beginPath();
                                    g.moveTo(x - 5 * k, (hash(i) - .5) * 10 * k);
                                    g.lineTo(x + 5 * k, (hash(i + 4) - .5) * 10 * k);
                                    g.stroke();
                                }
                            }
                            g.restore();
                        }
                        if (!cold && t < EAT)
                            for (let i = 0; i < 5; i++)
                                at(g, mix(b0, b1, i / 4), 0, -ang - swing, 1, 1, () => flame(g, 6 * k, 21 * k * Math.sin(part(run1, 0, .3) * 1.57), t + i * 60, C));
                        if (!cold && eaten > .05) {
                            g.beginPath();
                            g.ellipse(b1, 0, 5 * k, 6.4 * k, 0, 0, TAU);
                            ink(g, '#fff0b0', 1.4, '#d2501a');
                        }
                    }
                });
                if (!cold && t > HIT + 120 && t < EAT + 60 && often(.55)) {
                    const q = L * eaten;
                    F.shard(tx - ux * q, ty - uy * q, rnd(-30, 30), rnd(10, 80), rnd(3, 5) * k, ['#fff4b8', '#ff8a2c', '#c23a12'], { life: .7 });
                }
            }
            hit(t >= HIT, () => { for (let i = 0; i < 18; i++)
                F.spark(tip[0], tip[1], rnd(-260, 260), rnd(-280, -30), cold ? 'ice' : 'fire', { life: rnd(.3, .55) }); shove(S, me, { push: 8, far: 140 * k, list: rest(w, p) }); });
            burst(t >= EAT, () => { const ux = -Math.cos(ang) * -1, uy = -Math.sin(ang); for (let i = 0; i < 22; i++) {
                const q = rnd(0, .72) * L, x = tip[0] + dir * Math.abs(ux) * q, y = tip[1] + uy * q;
                if (cold)
                    F.shard(x, y, rnd(-190, 190), rnd(-190, 60), rnd(3, 7) * k, ['#ffffff', '#b4e6ff', '#5c9ed4'], { life: .9 });
                else
                    F.spark(x, y, rnd(-170, 170), rnd(-190, 40), 'fire', { life: rnd(.3, .6) });
            } });
        } };
});
export const privateSanctum = timed((w) => {
    const { F, lo, hi: g, me, view: v, k } = w, END = 2320, d = 17 * k, x0 = Math.max(v.l + 3, me.l - d), x1 = Math.min(v.l + v.w - 3, me.l + me.w + d), room = me.t - v.t, H = clamp(room - 10, 26 * k, 78 * k), yb = me.t - 7 * k, yf = me.t + me.h + d * .8, T = [70, 190, 310, 430], SND = 800, POKE = 1130, FOG = 1290, OFF = 1640, DOWN = 1810, dir = me.x <= v.x ? 1 : -1, p = foe(w, 160 * k), said = once(), poked = once(), sx = dir > 0 ? x1 : x0, sy = mix(yb, yf, .55) - H * .4;
    const wall = (i, q) => { const h = H * q, t = 9 * k * q; return ([[[x0 + 9 * k, yb], [x1 - 9 * k, yb], [x1 - 9 * k - t, yb - h], [x0 + 9 * k + t, yb - h]], [[x0, yf], [x0 + 9 * k, yb], [x0 + 9 * k + t, yb - h], [x0 + t, yf - h]], [[x1, yf], [x1 - 9 * k, yb], [x1 - 9 * k - t, yb - h], [x1 - t, yf - h]], [[x0, yf], [x1, yf], [x1 - t, yf - h], [x0 + t, yf - h]]][i]); };
    const up = (i, t) => pop(part(t, T[i], T[i] + 300)) * (1 - both(part(t, DOWN + (3 - i) * 70, DOWN + 260 + (3 - i) * 70)));
    const pane = (i, t) => {
        const q = up(i, t);
        if (q <= .01)
            return;
        const c = wall(i, q);
        poly(g, (c), true);
        g.fillStyle = wash(g, 0, c[0][1], 0, c[2][1], i === 3 ? ['rgba(150, 166, 196, .62)', 'rgba(196, 208, 230, .44)', 'rgba(226, 234, 248, .36)'] : ['rgba(104, 118, 150, .8)', 'rgba(150, 164, 194, .7)', 'rgba(206, 216, 236, .62)']);
        g.fill();
        g.save();
        g.clip();
        g.lineCap = 'round';
        const l = Math.min(c[0][0], c[3][0]), W = Math.max(c[1][0], c[2][0]) - l;
        for (let j = 0; j < (i % 3 ? 3 : 9); j++) {
            const u = (hash(j + i * 9) + t * .00005 * (1 + hash(j))) % 1, x = l + W * u, y1 = c[0][1], y2 = c[2][1] - 4;
            g.strokeStyle = `rgba(244, 248, 255, ${.16 + .16 * hash(j + 3)})`;
            g.lineWidth = (5 + 9 * hash(j + 5)) * k;
            g.beginPath();
            g.moveTo(x, y1);
            g.bezierCurveTo(x + Math.sin(t / 300 + j) * 14 * k, mix(y1, y2, .35), x - Math.sin(t / 260 + j) * 14 * k, mix(y1, y2, .7), x + 5, y2);
            g.stroke();
        }
        g.restore();
        line(g, ([c[3], c[2]]), [[3.4 * k, '#5d6c8e'], [1.8 * k, '#f2f6ff']]);
        line(g, ([c[0], c[3]]), [[1.4 * k, 'rgba(236, 242, 255, .8)']]);
        line(g, ([c[1], c[2]]), [[1.4 * k, 'rgba(236, 242, 255, .8)']]);
    };
    return { ms: END - 60, begin() {
            go(w, me, 40, END, (t) => ({ y: T.reduce((s, a) => s + 2.6 * hump(t, a, a + 110), 0) + 2 * hump(t, POKE, POKE + 120) }), 80);
            go(w, p, SND - 60, SND + 460, (t) => ({ r: Math.sin((t - SND) / 34) * 3 * hump(t, SND - 60, SND + 460), sx: 1 + .03 * hump(t, SND - 60, SND + 460) }), 40);
        }, step(t) {
            F.light(lo, me.x, me.y - H * .4, me.w * .8, .22 * up(3, t), '190, 210, 250');
            for (const i of [0, 1, 2])
                behind(w, g, me, {}, () => pane(i, t));
            pane(3, t);
            for (const [i, a] of T.entries())
                if (t > a && t < a + 200 && often(1.1)) {
                    const c = wall(i, 1);
                    const q = rnd(0, 1);
                    F.puff('fog', mix(c[0][0], c[1][0], q), mix(c[0][1], c[1][1], q), rnd(-30, 30), rnd(-90, -20), 4 * k, rnd(12, 20) * k, rnd(.3, .5), { a: .45 });
                }
            const ax = p.x, ay = p.y, A = Math.atan2(sy - ay, sx - ax), D = Math.max(20, Math.hypot(sx - ax, sy - ay));
            for (let i = 0; i < 4; i++) {
                const u = part(t, SND + i * 75, SND + 300 + i * 75);
                if (u <= 0 || u >= 1)
                    continue;
                const r = D * Math.min(1, u * 1.5), sq = part(u, .66, 1);
                g.save();
                g.translate(ax + Math.cos(A) * r, ay + Math.sin(A) * r);
                g.rotate(A);
                g.scale(1 - .85 * sq, 1 + .5 * sq);
                g.globalAlpha = (1 - sq) * .9;
                g.strokeStyle = '#fff2c4';
                g.lineWidth = 3 * k;
                g.lineCap = 'round';
                g.beginPath();
                g.arc(-12 * k, 0, (12 + 13 * u) * k, -.8, .8);
                g.stroke();
                g.restore();
            }
            said(t > SND + 200, () => { for (let i = 0; i < 7; i++)
                F.puff('fog', sx, sy + rnd(-14, 14) * k, dir * rnd(10, 70), rnd(-40, 40), 3 * k, rnd(9, 14) * k, .35, { a: .5 }); });
            const s = both(part(t, POKE - 240, POKE)) * (1 - inn(part(t, OFF, OFF + 260), 1.6));
            if (s > 0) {
                const L = Math.min(150 * k, v.w * .42), X = mix(dir > 0 ? v.l + v.w + L * 1.05 : v.l - L * 1.05, sx + dir * 3 * k, s), sag = both(part(t, FOG + 60, FOG + 240));
                at(g, X, sy, dir * .5 * sag * -1 + Math.sin(t / 30) * .05 * hump(t, FOG, FOG + 260), -dir, 1, () => spyglass(g, L, 14 * k, both(part(t, POKE + 60, FOG))));
            }
            poked(t > POKE, () => { for (let i = 0; i < 14; i++)
                F.puff('fog', sx, sy, dir * rnd(-10, 90), rnd(-80, 80), 5 * k, rnd(13, 22) * k, rnd(.4, .7), { a: .6 }); });
        } };
});
export const resilientSphere = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, p = foe(w, 130 * k), R = Math.min(56 * k, v.h * .1), z = Math.min(.72, R * 1.72 / Math.hypot(p.w, p.h)), CLOSE = 330, HOP = 470, LEG = 215, prey = taken(w, p), out0 = some(w, 6).filter((q) => q !== p && Math.hypot(q.x - p.x, q.y - p.y) > R * 1.6).slice(0, 3);
    if (!out0.length)
        out0.push(me);
    const stops = [{ x: p.x, y: p.y, a: 0 }];
    for (const q of out0) {
        const o = stops[stops.length - 1], a = Math.atan2(q.y - o.y, q.x - o.x);
        stops.push({ x: clamp(q.x - Math.cos(a) * R * .7, v.l + R, v.l + v.w - R), y: clamp(q.y - Math.sin(a) * R * .7, v.t + R, v.t + v.h - R), el: q.el, a });
    }
    stops.push({ x: p.x, y: p.y, a: Math.atan2(p.y - stops[stops.length - 1].y, p.x - stops[stops.length - 1].x) });
    const N = stops.length - 1, BACK = HOP + N * LEG, ms = BACK + 230, bang = stops.map(() => once()), shut = once(), free = once();
    const where = (t) => { if (t < HOP)
        return { x: p.x, y: p.y, i: 0, u: 0 }; const i = Math.min(N - 1, Math.floor((t - HOP) / LEG)), u = part(t, HOP + i * LEG, HOP + (i + 1) * LEG), A = stops[i], B = stops[i + 1]; return { x: mix(A.x, B.x, u), y: mix(A.y, B.y, u) - Math.sin(u * Math.PI) * 13 * k, i, u }; };
    return { ms, begin() { prey.take(); S.back(() => prey.give()); }, step(t, o) {
            const { x, y, i, u } = where(t), full = t >= BACK, roll = 360 * 2 * part(t, HOP, BACK) * (stops[1].x >= p.x ? 1 : -1), in1 = both(part(t, 60, CLOSE)), home = both(part(o, 40, 230)), s = mix(1, z, in1 * (1 - home)), q = part(o, 0, 330);
            const near1 = t >= HOP && !full ? Math.max(1 - u * 5, 0) * (i > 0 ? 1 : .6) + Math.max((u - .86) / .14, 0) : 0, sq = .24 * near1 + .1 * Math.sin(part(t, BACK, BACK + 260) * Math.PI * 3) * (1 - part(t, BACK, BACK + 260)), dirA = stops[Math.min(N, u > .5 ? i + 1 : i)].a, B = pop(part(t, 40, CLOSE));
            if (o < 240)
                at(g, x, y, 0, 1, 1, () => { g.rotate(roll * Math.PI / 180); g.scale(s, s); prey.draw(g); });
            const [X, Y, pq] = w.pull(x, y, o - 60);
            if (pq < 1 && B > 0) {
                const r = R * mix(1.7, 1, in1) * mix(.3, 1, B) * (1 - .86 * pq);
                F.light(lo, X, Y, r * 1.8, .34 * B * (1 - pq), '150, 120, 255');
                at(g, X, Y, dirA, 1 - sq, 1 + sq * .7, () => {
                    g.rotate(-dirA);
                    const l = g.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r);
                    l.addColorStop(0, 'rgba(230, 222, 255, .3)');
                    l.addColorStop(.6, 'rgba(150, 128, 255, .16)');
                    l.addColorStop(.9, 'rgba(160, 140, 255, .5)');
                    l.addColorStop(1, 'rgba(214, 204, 255, .85)');
                    g.beginPath();
                    g.arc(0, 0, r, 0, TAU);
                    g.fillStyle = l;
                    g.fill();
                    g.save();
                    g.clip();
                    g.rotate(roll * Math.PI / 180);
                    g.strokeStyle = `rgba(226, 218, 255, ${.34 + .4 * near1})`;
                    g.lineWidth = 1.3;
                    const h = r * .42;
                    for (let a = -3; a < 4; a++)
                        for (let b = -3; b < 4; b++) {
                            const cx = a * h * 1.5, cy = (b + (a & 1) * .5) * h * 1.732;
                            if (Math.hypot(cx, cy) > r * 1.25)
                                continue;
                            g.beginPath();
                            for (let m = 0; m < 6; m++) {
                                const A = m / 6 * TAU;
                                g.lineTo(cx + Math.cos(A) * h, cy + Math.sin(A) * h);
                            }
                            g.closePath();
                            g.stroke();
                        }
                    g.restore();
                    g.beginPath();
                    g.arc(0, 0, r, 0, TAU);
                    g.strokeStyle = '#4a34a8';
                    g.lineWidth = 3.6;
                    g.stroke();
                    g.strokeStyle = '#e6deff';
                    g.lineWidth = 1.7;
                    g.stroke();
                    g.beginPath();
                    g.ellipse(-r * .42, -r * .5, r * .26, r * .12, -.7, 0, TAU);
                    g.fillStyle = 'rgba(255, 255, 255, .85)';
                    g.fill();
                    g.beginPath();
                    g.arc(0, 0, r * .84, .5, 1.3);
                    g.strokeStyle = 'rgba(255, 255, 255, .6)';
                    g.lineWidth = 2.4;
                    g.stroke();
                });
            }
            shut(t > CLOSE - 60, () => { for (let j = 0; j < 14; j++) {
                const a = rnd(0, TAU);
                F.spark(p.x + Math.cos(a) * R, p.y + Math.sin(a) * R, Math.cos(a) * rnd(30, 170), Math.sin(a) * rnd(30, 170), 'force', { life: .4 });
            } });
            for (let j = 1; j <= N; j++)
                bang[j](t >= HOP + j * LEG, () => { const n = stops[j], cx = n.x + Math.cos(n.a) * R, cy = n.y + Math.sin(n.a) * R; if (n.el) {
                    tug(S, n.el, Math.cos(n.a) * 15, Math.sin(n.a) * 15, 330, 5 * (j % 2 ? 1 : -1));
                    for (let m = 0; m < 14; m++)
                        F.spark(cx, cy, -Math.cos(n.a) * rnd(-60, 200) + rnd(-140, 140), -Math.sin(n.a) * rnd(-60, 200) + rnd(-140, 140), 'force', { life: rnd(.25, .5) });
                }
                else
                    shove(S, p, { push: 9, far: 150 * k, list: rest(w, p) }); });
            free(o > 238, () => { prey.give(); press(S, p.el, .3); });
            void q;
        } };
});
export const phantasmalKiller = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 1800, p = roomy(w, 130 * k, 130 * k), GROW = 620, STRIKE = 1130, SAG = 1390, foot = p.t + p.h * .5, s = clamp((foot - v.t) * .5, 40 * k, 74 * k), struck = once(), sagged = once(), dir = p.x < v.x ? 1 : -1;
    void me;
    return { ms, begin() {
            go(w, p, 80, ms + 200, (t) => { const f = part(t, 200, GROW) * (1 - part(t, STRIKE, STRIKE + 40)), h = both(part(t, STRIKE, STRIKE + 60)) * (1 - both(part(t, ms - 60, ms + 180))); return { x: Math.sin(t / 11) * 2.6 * f + Math.sin(t / 14) * 2 * h * (1 - part(t, SAG, SAG + 160)), y: 5 * both(part(t, 200, GROW)) * (1 - both(part(t, ms, ms + 180))) + 9 * h, sx: 1 - .05 * f, sy: 1 - .05 * f - .16 * h, r: dir * -1.6 * f }; }, 110);
            dye(w, p, 'grayscale(.75) brightness(.95)', 160, ms + 260, .2, .7);
        }, step(t, o) {
            const u = both(part(t, 60, GROW)), sag = both(part(t, SAG, ms - 20)), lean = part(t, STRIKE - 130, STRIKE) * (1 - part(t, SAG, SAG + 200));
            if (o > 330)
                return;
            if (u < 1) {
                lo.save();
                lo.globalAlpha = .5 * (1 - u) * part(t, 0, 80);
                lo.fillStyle = '#0c0814';
                lo.beginPath();
                lo.moveTo(p.l + 6, p.t + p.h);
                lo.lineTo(p.l + p.w, p.t + p.h);
                lo.lineTo(p.l + p.w + dir * 14 * k, p.t + p.h + 12 * k);
                lo.lineTo(p.l + 6 + dir * 14 * k, p.t + p.h + 12 * k);
                lo.closePath();
                lo.fill();
                lo.restore();
            }
            const h = u * (1 - .94 * sag), [X, Y, q] = w.pull(p.x, foot, o);
            if (h > .02 && q < 1) {
                const draw = () => { g.save(); g.globalAlpha = Math.min(1, u * 1.5); at(g, X, Y + s * .1, dir * .02 * Math.sin(t / 130) + (sag > 0 ? Math.sin(t / 34) * .09 * (1 - sag) : 0), (1 + .5 * sag) * (1 - .9 * q) * (.8 + .2 * u), h * (1 - .9 * q), () => dread(g, s, part(t, GROW - 160, GROW) * (1 - sag), lean, t)); g.restore(); };
                if (lean > .02)
                    draw();
                else
                    behind(w, g, p, { y: 5 * u }, draw);
            }
            if (u > .4 && sag < .5 && often(.6))
                F.puff('psy', p.x + rnd(-1, 1) * s, foot - rnd(0, 1.6) * s, rnd(-16, 16), -rnd(20, 60), 3 * k, rnd(8, 14) * k, rnd(.3, .6), { a: .4 });
            struck(t > STRIKE, () => { for (let i = 0; i < 26; i++)
                F.spark(p.x + rnd(-.3, .3) * p.w, p.y, rnd(-280, 280), rnd(-240, 90), 'psy', { life: rnd(.3, .6) }); for (let i = 0; i < 8; i++)
                F.puff('psy', p.x + rnd(-.4, .4) * p.w, p.y, rnd(-150, 150), rnd(-120, 40), 4 * k, rnd(13, 22) * k, rnd(.25, .45), { a: .6, add: true }); });
            const c = part(t, STRIKE - 30, STRIKE + 330);
            if (c > 0 && c < 1)
                for (let i = 0; i < 4; i++) {
                    const x = p.x + (i - 1.5) * p.w * .16, L = p.h * .9 * out(part(c, 0, .3));
                    g.save();
                    g.globalAlpha = 1 - inn(c, 2);
                    line(g, ([[x + 9 * k, p.y - p.h * .44], [x + 3 * k, p.y - p.h * .44 + L * .5], [x - 7 * k, p.y - p.h * .44 + L]]), [[7 * k * (1 - c), 'rgba(255, 90, 190, .6)'], [3 * k * (1 - c), '#fff0fa']]);
                    g.restore();
                }
            sagged(t > SAG, () => { for (let i = 0; i < 12; i++)
                F.puff('necro', p.x + rnd(-.8, .8) * s, foot - rnd(.6, 1.6) * s, rnd(-120, 120), rnd(-70, 10), 4 * k, rnd(12, 20) * k, rnd(.3, .5), { a: .5 }); });
            void S;
        } };
});
const BEATS = [140, 540, 940, 1340];
export const auraOfLife = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 1820, all = cards(w).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)), down = foe(w, 170 * k), SPEED = .62 / w.f, reach = Math.hypot(Math.max(me.x - v.l, v.l + v.w - me.x), Math.max(me.y - v.t, v.t + v.h - me.y)), beat = BEATS.map(() => once()), rise = once(), dist = (p) => Math.hypot(p.x - me.x, p.y - me.y), UP = BEATS[2] + dist(down) * SPEED;
    const pulse = (t, d) => BEATS.reduce((s, T) => s + hump(t, T + d * SPEED, T + d * SPEED + 95) + .6 * hump(t, T + d * SPEED + 115, T + d * SPEED + 240), 0);
    const rot = Array.from({ length: Math.round(9 * w.f) }, (_, i) => { const q = (i + .5) / Math.round(9 * w.f) * 2 * (v.w + v.h), a = q < v.w ? [v.l + q, v.t, 0, 1] : q < v.w + v.h ? [v.l + v.w, v.t + q - v.w, -1, 0] : q < 2 * v.w + v.h ? [v.l + v.w - (q - v.w - v.h), v.t + v.h, 0, -1] : [v.l, v.t + v.h - (q - 2 * v.w - v.h), 1, 0], L = (54 + 34 * hash(i)) * k; return { a, L, d: Math.hypot(a[0] - me.x, a[1] - me.y), i }; });
    return { ms, begin() {
            go(w, me, 60, ms + 160, (t) => { const b = pulse(t, 0); return { sx: 1 + .075 * b, sy: 1 + .11 * b }; }, 130);
            for (const p of all) {
                if (p === down)
                    continue;
                const d = dist(p);
                go(w, p, 100, ms + 340, (t) => { const b = pulse(t, d); return { sx: 1 + .028 * b, sy: 1 + .055 * b }; }, 120);
            }
            go(w, down, 0, ms + 320, (t) => { const f = both(part(t, 0, 130)) * (1 - pop(part(t, UP, UP + 260))), b = pulse(t, dist(down)); return { x: 5 * f, y: 11 * f - 12 * hump(t, UP, UP + 300), r: 11 * f, sx: 1 + .03 * b * (f > .5 ? .5 : 1), sy: 1 + .05 * b * (f > .5 ? .5 : 1) }; }, 120);
            dye(w, down, 'grayscale(1) brightness(.5)', 0, UP + 280, .06, .82);
        }, step(t, o) {
            const live = 1 - part(o, 0, 330), first = BEATS[0];
            for (const r of rot) {
                const back = BEATS.reduce((s, T) => s + .26 * both(part(t, T + r.d * SPEED, T + r.d * SPEED + 160)), 0), q = both(part(t, 0, 200)) * (1 - back);
                if (q <= .02)
                    continue;
                const [x, y, dx, dy] = r.a;
                for (const m of [-1, 0, 1])
                    line(g, run(7, (u) => { const l = r.L * q * u * (m ? .66 : 1), j = Math.sin(u * 7 + r.i + m) * 7 * k * u + m * l * .5; return ([x + dx * l + dy * j, y + dy * l + dx * j]); }), [[(m ? 5 : 8) * k * q, '#2a1636'], [(m ? 2 : 3.6) * k * q, '#8b4fae']]);
                if (back > 0 && back < .95 && often(.05))
                    F.puff('necro', x + dx * r.L * q, y + dy * r.L * q, -dx * 40, -dy * 40, 3 * k, 11 * k, .4, { a: .5 });
            }
            w.gaps(lo, () => { F.light(lo, me.x, me.y, me.w, (.3 + .4 * pulse(t, 0)) * live, '255, 224, 140'); for (const p of all) {
                const d = dist(p), show = part(t, first, first + d * SPEED), glow = part(t, first, first + 60) * live;
                if (glow <= 0)
                    continue;
                const a = Math.atan2(p.y - me.y, p.x - me.x), pts = run(9, (q) => { const m = Math.sin(q * Math.PI * 2 + p.x) * 9 * k * Math.sin(q * Math.PI); return ([mix(me.x, p.x, q) - Math.sin(a) * m, mix(me.y, p.y, q) + Math.cos(a) * m]); }, show);
                line(lo, pts, [[7 * k, `rgba(255, 196, 90, ${.32 * glow})`], [2.6 * k, `rgba(255, 238, 180, ${.95 * glow})`]]);
                for (const T of BEATS) {
                    const u = part(t, T, T + d * SPEED);
                    if (u > 0 && u < 1)
                        ember(lo, mix(me.x, p.x, u), mix(me.y, p.y, u), 6 * k, '255, 244, 200', .55 * live);
                }
            } });
            for (const T of BEATS) {
                const r = (t - T) / SPEED;
                if (r > 0 && r < reach * 1.1) {
                    const a = .5 * (1 - r / reach / 1.1);
                    lo.strokeStyle = `rgba(255, 226, 150, ${a})`;
                    lo.lineWidth = 9 * k;
                    lo.beginPath();
                    lo.ellipse(me.x, me.y, r + me.w * .3, r + me.h * .3, 0, 0, TAU);
                    lo.stroke();
                }
            }
            if (o > 0)
                for (let i = 0; i < 9; i++) {
                    const a = i / 9 * TAU, [x, y, q] = w.pull(me.x + Math.cos(a) * me.w * .5, me.y + Math.sin(a) * me.h * .6, o - i * 10);
                    if (q < 1)
                        ember(g, x, y, 3.6 * k * (1 - .5 * q), '255, 220, 130', .85 * part(o, i * 10, i * 10 + 110));
                }
            for (const [i, T] of BEATS.entries())
                beat[i](t > T, () => { for (let j = 0; j < 10; j++) {
                    const a = rnd(0, TAU);
                    F.spark(me.x + Math.cos(a) * me.w * .45, me.y + Math.sin(a) * me.h * .5, Math.cos(a) * rnd(50, 200), Math.sin(a) * rnd(50, 200), 'rad', { life: rnd(.3, .5), fall: 0 });
                } });
            rise(t > UP + 60, () => { for (let j = 0; j < 18; j++)
                F.spark(down.x + rnd(-.4, .4) * down.w, down.y, rnd(-130, 130), -rnd(60, 250), 'heal', { life: rnd(.4, .7) }); });
            void S;
        } };
});
export const auraOfPurity = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 1700, WAIT = 380, DONE = 1330, far = Math.hypot(Math.max(me.x - v.l, v.l + v.w - me.x), Math.max(me.y - v.t, v.t + v.h - me.y)) + 40, R = (t) => far * both(part(t, WAIT, DONE)), when = (p) => { let T = WAIT; while (R(T) < Math.hypot(p.x - me.x, p.y - me.y) - p.w * .2 && T < DONE)
        T += 10; return T; };
    const SICK = ['#8fae3a', '#a45fc0', '#b9793a'], foul = cards(w).map((p, i) => ({ p, T: when(p), i, spots: Array.from({ length: 3 }, (_, j) => ({ x: (hash(i * 5 + j) - .5) * .8, y: (hash(i * 7 + j + 2) - .5) * .5, r: (6 + 7 * hash(i * 3 + j + 4)) * k, c: SICK[(i + j) % 3] })) })), wiped = foul.map(() => once());
    let haze;
    return { ms, begin() {
            const W = 190, H = Math.max(60, Math.round(W * v.h / v.w));
            haze = pic(W, H, (c) => { for (let i = 0; i < 90; i++) {
                const x = hash(i) * W, y = hash(i + 50) * H, r = 14 + 26 * hash(i + 9), l = c.createRadialGradient(x, y, 0, x, y, r), a = .13 + .12 * hash(i + 4);
                l.addColorStop(0, i % 3 ? `rgba(126, 158, 66, ${a})` : `rgba(150, 110, 160, ${a})`);
                l.addColorStop(1, 'rgba(126, 158, 66, 0)');
                c.fillStyle = l;
                c.fillRect(x - r, y - r, r * 2, r * 2);
            } });
            go(w, me, 60, ms, (t) => ({ y: -6 * both(part(t, WAIT - 140, WAIT)) * (1 - both(part(t, DONE, ms - 40))), sx: 1 + .03 * hump(t, WAIT - 60, WAIT + 260), sy: 1 + .06 * hump(t, WAIT - 60, WAIT + 260) }), 50);
            for (const f of foul) {
                go(w, f.p, f.T, f.T + 420, (t) => ({ x: Math.sin((t - f.T) / 22) * 3.4 * (1 - part(t, f.T, f.T + 380)), r: Math.sin((t - f.T) / 26) * 1.8 * (1 - part(t, f.T, f.T + 400)) }), 34);
                S.move(f.p.el, [{ filter: 'none' }, { filter: 'brightness(.82) saturate(.55) sepia(.25)', offset: .3 }, { filter: 'brightness(.82) saturate(.55) sepia(.25)' }], { delay: 60 + f.i * 8, duration: Math.max(60, f.T - 60 - f.i * 8), easing: 'linear' });
                S.move(f.p.el, [{ filter: 'brightness(1.45)' }, { filter: 'none' }], { delay: f.T, duration: 420, easing: 'ease-out' });
            }
        }, step(t, o) {
            const r = R(t), a = part(t, 0, 260);
            if (r < far && haze) {
                g.save();
                g.beginPath();
                g.rect(v.l, v.t, v.w, v.h);
                g.ellipse(me.x, me.y, r, r, 0, 0, TAU);
                g.clip('evenodd');
                g.globalAlpha = a;
                g.imageSmoothingEnabled = true;
                g.drawImage(haze, v.l - 12 + Math.sin(t / 420) * 10, v.t - 12, v.w + 24, v.h + 24);
                g.restore();
            }
            for (const [i, f] of foul.entries()) {
                const { p } = f, u = part(t, f.T, f.T + 330), show = part(t, 60 + i * 8, 260 + i * 8);
                if (u >= 1)
                    continue;
                g.save();
                if (u < .55) {
                    g.beginPath();
                    g.rect(p.l, p.t, p.w, p.h + 40 * k);
                    g.clip();
                }
                for (const [j, s] of f.spots.entries()) {
                    const drip = 7 * k * part(t, 200, f.T), y = p.y + s.y * p.h + inn(u, 1.8) * (p.h * 1.2 + 20 * k), x = p.x + s.x * p.w, rr = s.r * pop(show);
                    if (rr <= 0)
                        continue;
                    soft(g, [[x, y - rr * .8], [x + rr, y - rr * .2], [x + rr * .7, y + rr * .5], [x + rr * .25, y + rr * .7 + drip * (.5 + hash(j))], [x - rr * .1, y + rr * .6], [x - rr * .8, y + rr * .55], [x - rr, y - rr * .25]]);
                    g.globalAlpha = (1 - part(u, .8, 1));
                    ink(g, s.c, 1.3, 'rgba(30, 24, 20, .8)');
                    g.beginPath();
                    g.ellipse(x - rr * .3, y - rr * .35, rr * .26, rr * .15, -.5, 0, TAU);
                    g.fillStyle = 'rgba(255, 255, 255, .5)';
                    g.fill();
                }
                g.restore();
                wiped[i](t > f.T + 130, () => { for (let j = 0; j < 5; j++)
                    F.puff('poi', p.x + rnd(-.4, .4) * p.w, p.t + p.h, rnd(-30, 30), rnd(40, 130), 3 * k, rnd(6, 10) * k, rnd(.25, .4), { a: .6, fall: 300 }); });
            }
            if (r > 12 && r < far) {
                const z = 1 - part(r, far * .8, far);
                for (const [lw, c, d] of ([[16, 'rgba(170, 236, 255, .26)', -8], [5, 'rgba(255, 224, 250, .55)', -3], [2.6, '#ffffff', 0]])) {
                    g.save();
                    g.globalAlpha = z;
                    g.strokeStyle = c;
                    g.lineWidth = lw * k;
                    g.beginPath();
                    for (let i = 0; i <= 60; i++) {
                        const b = i / 60 * TAU, q = Math.max(1, r + d * k + Math.sin(b * 7 + t / 120) * 3 * k * Math.min(1, r / 70));
                        g.lineTo(me.x + Math.cos(b) * q, me.y + Math.sin(b) * q);
                    }
                    g.closePath();
                    g.stroke();
                    g.restore();
                }
                for (let i = times(1.6 * w.f); i--;) {
                    const b = rnd(0, TAU);
                    F.spark(me.x + Math.cos(b) * r, me.y + Math.sin(b) * r, Math.cos(b) * rnd(20, 120), Math.sin(b) * rnd(20, 120), 'moon', { life: rnd(.3, .6), fall: 0 });
                }
            }
            F.light(lo, me.x, me.y, me.w * .9, .4 * part(t, WAIT - 100, WAIT) * (1 - part(o, 0, 240)), '220, 246, 255');
            if (o > 0)
                for (let i = 0; i < 9; i++) {
                    const b = i / 9 * TAU, [x, y, q] = w.pull(me.x + Math.cos(b) * me.w * .55, me.y + Math.sin(b) * me.h * .8, o - i * 10);
                    if (q < 1)
                        ember(g, x, y, 3.6 * k * (1 - .5 * q), '214, 244, 255', .85 * part(o, i * 10, i * 10 + 110));
                }
        } };
});
export const staggeringSmite = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 1720, HIT = 270, L = Math.min(150 * k, v.w * .4, v.h * .28), dir = me.x <= v.x ? 1 : -1, hx = clamp(me.x - dir * L * .62, v.l + 34 * k, v.l + v.w - 34 * k), hy = Math.max(v.t + 46 * k, me.t - 34 * k), rung = once(), dizzy = cards(w).map((p) => ({ p, d: Math.hypot(p.x - me.x, p.y - me.y) })).filter((n) => n.d < 330 * k * w.f);
    const hum = (t) => part(t, HIT, HIT + 30) * (1 - .55 * part(t, HIT, ms));
    return { ms, begin() {
            go(w, me, HIT, ms, (t) => ({ y: 10 * hump(t, HIT, HIT + 130) + Math.sin(t / 9) * 2.2 * hum(t) * (1 - part(t, ms - 200, ms - 20)), x: Math.sin(t / 8) * 1.6 * hum(t) * (1 - part(t, ms - 200, ms - 20)) }), 160);
            for (const [i, { p, d }] of dizzy.entries()) {
                const T = HIT + 40 + d * .7 / w.f, f = Math.exp(-d / (260 * k * w.f)) * (1.1 + .5 * hash(i)), a = 95 + 60 * hash(i + 3), b = 130 + 70 * hash(i + 6);
                go(w, p, T, ms + 330, (t) => { const z = part(t, T, T + 160) * (1 - both(part(t, ms - 120, ms + 310))) * f; return { x: Math.sin((t - T) / b) * 13 * z, y: Math.abs(Math.sin((t - T) / a)) * 5 * z, r: Math.sin((t - T) / a + i) * 9 * z }; }, 90);
            }
        }, step(t, o) {
            const u = inn(part(t, 0, HIT), 2), rise = both(part(t, HIT + 60, HIT + 360)), a0 = dir > 0 ? mix(-1.9, .0, u) : mix(Math.PI + 1.9, Math.PI, u), a = a0 - dir * .85 * rise, X0 = mix(hx - dir * 40 * k, hx, u), Y0 = mix(v.t - L * .7, hy + 30 * k, u) - 18 * k * rise, [X, Y, q] = w.pull(X0 + Math.cos(a) * L * .4, Y0 + Math.sin(a) * L * .4, o), h = hum(t);
            if (q >= 1)
                return;
            const z = 1 - .85 * q;
            F.light(lo, X, Y, L * 1.1, .36 * h * (1 - q), '255, 110, 200');
            const blade = (d) => at(g, X, Y, a + d + q * 4 * dir, z, z * dir, () => { g.translate(-L * .4, 0); sword(g, L, 7 * k); });
            const A = Math.sin(t / 12) * .13 * h;
            if (h > .05)
                for (const [s, f] of ([[1, '255, 90, 190'], [-1, '150, 110, 255']])) {
                    at(g, X, Y, a + s * Math.abs(A) * 1.4 + s * .05 * h + q * 4 * dir, z, z * dir, () => { g.translate(-L * .4, 0); g.globalAlpha = .7 * h; g.beginPath(); g.moveTo(0, -7 * k); g.lineTo(L * .88, -6 * k); g.lineTo(L, 0); g.lineTo(L * .88, 6 * k); g.lineTo(0, 7 * k); g.closePath(); g.fillStyle = `rgba(${f}, .55)`; g.fill(); g.strokeStyle = `rgb(${f})`; g.lineWidth = 1.8; g.stroke(); });
                }
            blade(A * .5);
            for (let i = 0; i < 5; i++) {
                const w1 = part(t, HIT + i * 210, HIT + 620 + i * 210);
                if (w1 <= 0 || w1 >= 1 || o > 60)
                    continue;
                const r = mix(me.w * .3, 300 * k * w.f, out(w1, 1.4));
                g.save();
                g.globalAlpha = (1 - w1) ** 1.3 * .8;
                g.strokeStyle = i % 2 ? '#ff8ad6' : '#b9a0ff';
                g.lineWidth = 3.4 * k * (1 - w1) + 1;
                g.beginPath();
                for (let j = 0; j <= 72; j++) {
                    const b = j / 72 * TAU, m = r + Math.sin(b * 14 + t / 26) * 5 * k * (1 - w1);
                    g.lineTo(me.x + Math.cos(b) * m, me.y + Math.sin(b) * m * .72);
                }
                g.closePath();
                g.stroke();
                g.restore();
            }
            rung(t >= HIT, () => { for (let i = 0; i < 24; i++)
                F.spark(me.x + rnd(-.3, .3) * me.w, me.t + 6, rnd(-280, 280), rnd(-260, -20), i % 2 ? 'psy' : 'steel', { life: rnd(.3, .6) }); shove(S, me, { push: 10, far: 180 * k, list: cards(w).map((p) => p.el) }); });
        } };
});
