// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/barbarian-beast.js
import { part, mix, inn, out, both, rnd, clamp, shove } from '../kit.js';
import { foe, some } from '../holds/first.js';
import { volt } from '../../roll-fx/draw.js';
import { often, timed, times } from './circle1-draw.js';
import { around, beats, cards, dust, go, hump, on, twin } from './spells5a-kit.js';
import { at, fur, giantHand, greataxe, hash, ink, line, PELT, poly, pop, ROCK, run, spineTail, talonPaw, TAU, teeth } from './barbarian-draw.js';
const HAIR = [[.5, PELT.hi], [1, PELT.low]];
const CHIP = [[.4, '#d9dfe8'], [1, '#6d7688']];
const rest = (w, ...skip) => cards(w).filter((n) => !skip.some((s) => s.el === n.el)).map((n) => n.el);
function bristle(g, p, q, t, k) {
    if (q < .02)
        return;
    const n = Math.round((p.w + p.h) / (5.2 * k));
    for (const [z, c, j] of ([[1.18, PELT.edge, 0], [1, PELT.low, 0], [.72, PELT.mid, .5]])) {
        g.beginPath();
        for (let i = 0; i < n; i++) {
            const [x, y, nx, ny] = around(p, (i + j) / n, -4), h = hash(i + j * 40), L = mix(8, 17, h) * k * q * z * (ny < 0 ? 1.25 : 1), a = (h - .5) * .9 + Math.sin(t / 70 + i) * .09, ux = nx * Math.cos(a) - ny * Math.sin(a), uy = nx * Math.sin(a) + ny * Math.cos(a) + (nx ? .35 : 0), b = 5 * k;
            g.moveTo(x - p.x - ny * b, y - p.y + nx * b);
            g.quadraticCurveTo(x - p.x + ux * L * .5 - ny * b * .7, y - p.y + uy * L * .5 + nx * b * .7, x - p.x + ux * L, y - p.y + uy * L);
            g.quadraticCurveTo(x - p.x + ux * L * .4 + ny * b * .6, y - p.y + uy * L * .4 - nx * b * .6, x - p.x + ny * b, y - p.y - nx * b);
        }
        g.fillStyle = c;
        g.fill();
    }
}
function jaws(g, pic, p, open, f, k, t, inside) {
    const W = p.w, H = p.h, cut = .52, a = open * .3, hx = -f * W * .46, gap = H * .1 * open, X = (x) => x - hx;
    if (open > .02) {
        g.save();
        g.beginPath();
        g.moveTo(hx, -2);
        g.lineTo(f * W * .46, -Math.sin(a) * W * .92 - gap);
        g.quadraticCurveTo(-f * W * .02, 0, f * W * .46, Math.sin(a) * W * .92 * .8 + gap);
        g.lineTo(hx, 4);
        g.closePath();
        const l = g.createLinearGradient(hx, 0, f * W * .5, 0);
        l.addColorStop(0, '#1c0507');
        l.addColorStop(1, '#6d161b');
        g.fillStyle = l;
        g.fill();
        const tip = ([f * W * .3, Math.sin(a) * W * .42 + 3 * k * Math.sin(t / 60)]);
        g.beginPath();
        g.moveTo(hx + f * 8, 2);
        g.quadraticCurveTo(0, H * .1 * open, tip[0], tip[1] - 5 * k * open);
        g.quadraticCurveTo(tip[0] + f * 9 * k, tip[1], tip[0], tip[1] + 5 * k * open);
        g.quadraticCurveTo(0, H * .34 * open, hx + f * 8, 8 * open);
        g.closePath();
        ink(g, '#d4545c', 1.4, '#4a0f14');
        g.restore();
        inside === null || inside === void 0 ? void 0 : inside();
    }
    for (const m of [-1, 1])
        at(g, hx, m * gap, m * f * a * (m < 0 ? 1 : .8), 1, 1, () => {
            const sy = m < 0 ? 0 : cut, sh = m < 0 ? cut : 1 - cut, y0 = m < 0 ? -H * cut : 0, y = m < 0 ? 0 : 0;
            if (open > .02) {
                const g0 = ([X(-f * W * .38), y]), g1 = ([X(f * W * .47), y]);
                line(g, [g0, g1], [[11 * k, '#3a0a0e'], [8 * k, PELT.gum]]);
                const L = Math.min(1, open * 1.6) * 14 * k, lr = g0[0] < g1[0] ? [g0, g1] : [g1, g0];
                teeth(g, lr[m < 0 ? 0 : 1], lr[m < 0 ? 1 : 0], 9, L, m + 3);
            }
            g.drawImage(pic, 0, pic.height * sy, pic.width, pic.height * sh, X(-W / 2), y0 + (m > 0 ? 0 : H * 0), W, H * sh);
        });
}
export const beastBite = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, T = twin(w, me), f = me.x > v.x ? -1 : 1, FUR = 180, SNAP = [560, 820], SHUT = 1010, END = 1290;
    const open = (t) => { if (t < SNAP[0])
        return both(part(t, FUR, SNAP[0] - 110)) * (1 - inn(part(t, SNAP[0] - 55, SNAP[0]), 1.4)); if (t < SNAP[1])
        return 1.12 * out(part(t, SNAP[0] + 40, SNAP[1] - 90)) * (1 - inn(part(t, SNAP[1] - 50, SNAP[1]), 1.4)); return .3 * hump(t, SNAP[1] + 20, SHUT); };
    const pose = (t) => { const s = t < FUR + 100 ? Math.sin(t / 14) * 3 * hump(t, 0, FUR + 100) : 0, b = SNAP.reduce((a, x, i) => a + hump(t, x - 8, x + 110) * (1 + i * .6), 0), lunge = hump(t, SNAP[1] - 130, SNAP[1] + 170); return { x: s + f * 13 * k * lunge, y: 2 * k * b - 5 * k * lunge, r: s * .5 - f * 3 * open(t) + f * 2 * b, sx: 1 + .04 * b, sy: 1 - .06 * b }; };
    const tick = beats([FUR - 60, ...SNAP], (i) => {
        if (!i) {
            for (let j = 16; j--;)
                F.dot('s', me.x + rnd(-.5, .5) * me.w, me.y + rnd(-.5, .5) * me.h, rnd(-120, 120), rnd(-150, 10), { ramp: HAIR, r: rnd(.7, 1.6) * k, life: .5, fall: 260, len: .03 });
            return;
        }
        shove(S, { x: me.x + f * me.w * .3, y: me.y }, { push: 4 + 6 * (i - 1), far: 190, list: rest(w) });
        for (let j = 12 + i * 8; j--;)
            F.dot('s', me.x + f * rnd(0, .55) * me.w, me.y, f * rnd(-40, 260), rnd(-170, 130), { ramp: [[.5, '#ffffff'], [1, '#d8b8a8']], r: rnd(.7, 2) * k, life: rnd(.2, .45), fall: 600 });
    });
    return { ms: END - 40, begin() { T.take(); }, step(t) {
            tick(t);
            const q = pose(t), o = open(t), fr = pop(part(t, 40, FUR + 60)) * (1 - inn(part(t, SHUT, END - 60)));
            if (t >= END - 30)
                T.put(.2);
            if (!T.away || !T.pic)
                return;
            const pic = T.pic;
            on(g, me, q, () => {
                if (o < .05)
                    bristle(g, me, fr, t, k);
                else
                    for (const m of [-1, 1])
                        at(g, -f * me.w * .46, m * me.h * .1 * o, m * f * o * .3 * (m < 0 ? 1 : .8), 1, 1, () => { g.save(); g.beginPath(); g.rect(-me.w * 1.2, m < 0 ? -me.h : 0, me.w * 2.4, me.h); g.clip(); g.translate(f * me.w * .46, 0); bristle(g, me, fr, t, k); g.restore(); });
                jaws(g, pic, me, o, f, k, t, () => {
                    const z = part(t, FUR + 40, SNAP[0] - 130);
                    if (t < SNAP[0] && z > .1 && z < 1)
                        for (let i = 0; i < 3; i++) {
                            const x = f * me.w * (.1 + i * .13), h = Math.sin(o * .3) * (x + f * me.w * .46) * f;
                            if (z < .6 + i * .15)
                                line(g, [[x, -h * .9], [x + 2, 0], [x, h * .7]], [[1.8 * k * (1 - z * .6), 'rgba(255, 240, 232, .85)']]);
                        }
                });
            });
        } };
});
export const beastClaws = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, T = twin(w, me), OUT = 190, UP = 420, RAKE = [470, 640], BACK = [860, 1060], END = 1430, s = clamp(me.h * .4, 23 * k, 34 * k), roomL = me.l - v.l, roomR = v.l + v.w - me.l - me.w, below = v.t + v.h - me.t - me.h > s * 3;
    const paw = (t, m) => {
        const o = out(part(t, OUT, UP - 60)), u = both(part(t, OUT + 60, UP + 30)), r = inn(part(t, ...((RAKE))), 1.2), b = both(part(t, ...((BACK)))), d = below ? 1 : -1, room = m < 0 ? roomL : roomR, X = me.w * .5 + Math.min(s * 1.5, Math.max(0, room - s * .5));
        const x = mix(me.w * .3, X - s * .4, o) * (1 - b) + me.w * .2 * b, y = mix(0, -d * me.h * .75, u) * (1 - r) + d * me.h * 1.15 * r;
        return [m * x, y * (1 - b), mix(mix(m > 0 ? -.4 : Math.PI + .4, (d > 0 ? -1 : 1) * Math.PI / 2 + m * .5 * d, u), (d > 0 ? 1 : -1) * Math.PI / 2 - m * .25 * d, r), .4 + .6 * u * (1 - .3 * r)];
    };
    const pose = (t) => { const sh = hump(t, 0, OUT + 60) * Math.sin(t / 13) * 3, u = both(part(t, OUT + 60, UP)) * (1 - inn(part(t, ...((RAKE))))), b = hump(t, RAKE[1] - 40, RAKE[1] + 170); return { x: sh, y: (below ? 1 : -1) * (-9 * u + 8 * b) * k, sx: 1 + .05 * hump(t, OUT - 20, UP) - .03 * b, r: sh * .4 }; };
    const cuts = [-1, 1].flatMap((m) => Array.from({ length: 4 }, (_, i) => ({ m, i, pts: run(12, (q) => { const [x, y] = paw(mix(RAKE[0], RAKE[1], q), m); return ([me.x + x + (i - 1.5) * s * .42 + Math.sin(q * 7 + i * 1.9) * 1.1 * k, me.y + y + (below ? 1 : -1) * s * .9]); }) })));
    const tick = beats([OUT, RAKE[0] + 50, RAKE[1]], (i) => {
        for (const m of [-1, 1]) {
            const [x, y] = paw(i === 2 ? RAKE[1] : i ? RAKE[0] + 60 : OUT, m);
            for (let j = i ? 14 : 9; j--;)
                F.dot('s', me.x + x, me.y + y, m * rnd(-40, 200), rnd(-220, 60), { ramp: i ? CHIP : HAIR, r: rnd(.8, 2.4) * k, life: rnd(.3, .6), fall: 800 });
        }
        if (i === 1)
            shove(S, me, { push: 7, far: 180, list: rest(w) });
    });
    return { ms: END - 40, begin() { T.take(); }, step(t) {
            tick(t);
            const q = pose(t), heal = part(t, 960, END - 60);
            if (t >= END - 200)
                T.put(.2);
            for (const c of cuts) {
                const u = part(t, ...((RAKE))), n = Math.max(2, Math.ceil(u * 12));
                if (u <= 0 || heal >= 1)
                    continue;
                const pts = c.pts.slice(0, n), z = 1 - inn(heal), W = 3.1 * k * z * (c.i % 3 ? 1.15 : .85);
                g.save();
                g.globalAlpha = Math.min(1, z * 1.6);
                g.beginPath();
                pts.forEach(([x, y], j) => { const b = W * Math.sin(Math.min(1, (j + .4) / 11) * Math.PI) ** .5; if (j)
                    g.lineTo(x - b, y);
                else
                    g.moveTo(x, y); });
                [...pts].reverse().forEach(([x, y], j) => { const b = W * Math.sin(Math.min(1, (n - 1 - j + .4) / 11) * Math.PI) ** .5; g.lineTo(x + b, y); });
                g.closePath();
                ink(g, '#140d14', 1.3 * k, '#c9b7a6');
                g.restore();
            }
            const o = part(t, OUT - 30, OUT + 60) * (1 - part(t, BACK[1] - 60, BACK[1])), fr = pop(part(t, 30, OUT)) * (1 - inn(part(t, BACK[1], END - 220)));
            if (o > 0)
                for (const m of [-1, 1]) {
                    const [x, y, a, sp] = paw(t, m), bx = m * me.w * .34 + (q.x || 0), by = q.y || 0, d = Math.hypot(x - bx, y - by), z = clamp(d / (s * 1.4), .35, 1);
                    void lo;
                    line(g, run(7, (u) => { const n = Math.sin(u * Math.PI) * s * .5; return [me.x + mix(bx, x, u) + m * n, me.y + mix(by, y, u)]; }), [[s * .98 * z, PELT.edge], [s * .86 * z, PELT.low], [s * .5 * z, PELT.mid]]);
                    at(g, me.x + x, me.y + y, a, z, z * m, () => talonPaw(g, s, sp, s * .5, t));
                }
            if (T.away) {
                on(g, me, q, () => bristle(g, me, fr, t, k));
                T.draw(g, q);
            }
        } };
});
export const beastTail = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, T = twin(w, me), GROW = [80, 380], LASH = [560, 830], COIL = [930, 1130], END = 1500, up = me.t - v.t > 110 * k ? -1 : 1, L = clamp(Math.min(v.w * .4, 168 * k), 110 * k, 210 * k), wide = 17 * k, s0 = me.x > v.x ? -1 : 1, by = up * me.h * .5;
    const lean = (t) => s0 * (-.5 * both(part(t, GROW[0], LASH[0] - 130)) + 1.85 * inn(part(t, LASH[0] - 130, LASH[0]), 1.5) - 2.7 * inn(part(t, LASH[1] - 190, LASH[1]), 1.6)), N = 28;
    const spine = (t) => {
        const g0 = out(part(t, ...((GROW))), 1.4), a0 = lean(t), a1 = lean(t - 70), c = both(part(t, ...((COIL)))), pull = inn(part(t, COIL[1] + 60, END - 110)), len = L * g0;
        let x = 0, y = by * .4;
        const pts = ([[x, y]]);
        for (let i = 1; i <= N; i++) {
            const u = i / N, a = mix(a0, a1, u) * (.35 + u * 1.05) + Math.sin(t / 110 + u * 5) * .22 * u * (1 - c), b = a;
            x += Math.sin(b) * len / N;
            y += up * Math.cos(b) * len / N;
            pts.push([x, y]);
        }
        return pts.map(([X, Y], i) => { const u = i / N * (1 - pull), q0 = (up < 0 ? .19 : .69) + s0 * u * .9; let ax = 0, ay = 0; for (const e of [-.035, -.0175, 0, .0175, .035]) {
            const [x1, y1] = around(me, q0 + e, 6 * k);
            ax += x1 / 5;
            ay += y1 / 5;
        } return ([me.x + mix(X, ax - me.x, c), me.y + mix(Y, ay - me.y, c)]); });
    };
    const pose = (t) => { let x = 0, r = 0; LASH.forEach((b, i) => { const m = (i ? -1 : 1) * s0; x += -m * (4 + 3 * i) * k * hump(t, b - 130, b + 60) + m * 5 * k * hump(t, b, b + 170); r += -m * 5 * hump(t, b - 140, b + 60); }); const c = hump(t, COIL[1] - 60, COIL[1] + 160); return { x: x + hump(t, 0, 170) * Math.sin(t / 13) * 3, r, sx: 1 - .05 * c, sy: 1 - .05 * c }; };
    const tick = beats([GROW[0], ...LASH, COIL[1]], (i) => {
        if (!i) {
            for (let j = 14; j--;)
                F.dot('s', me.x + rnd(-.3, .3) * me.w, me.y + by, rnd(-120, 120), up * rnd(20, 220), { ramp: HAIR, r: rnd(.8, 1.8) * k, life: .45, fall: 500 });
            return;
        }
        if (i === 3)
            return;
        const pts = spine(LASH[i - 1]), [x, y] = pts[N];
        shove(S, { x, y }, { push: 9 + i * 3, far: 150, list: rest(w) });
        for (let j = 24; j--;)
            F.dot('s', x, y, (i === 1 ? 1 : -1) * s0 * rnd(-30, 320), rnd(-220, 90), { ramp: CHIP, r: rnd(.8, 2.6) * k, life: rnd(.25, .5), fall: 800 });
        dust(w, x, y + 6 * k, 26 * k, 8);
    });
    return { ms: END - 40, begin() { T.take(); }, step(t) {
            tick(t);
            const q = pose(t), z = t > GROW[0] && t < END - 110, pull = inn(part(t, COIL[1] + 60, END - 110)), coil = t > COIL[0] + 60;
            if (t >= END - 100)
                T.put(.2);
            if (!z) {
                if (T.away)
                    T.draw(g, q);
                return;
            }
            const pts = spine(t), W = wide * out(part(t, ...((GROW)))) * (1 - .8 * pull);
            for (const b of LASH)
                if (t > b - 110 && t < b) {
                    const [x, y] = pts[N];
                    for (let i = times(3); i--;)
                        F.dot('s', x + rnd(-6, 6), y + rnd(-6, 6), 0, 0, { ramp: [[.5, '#e8d8c0'], [1, '#6b4a30']], r: rnd(.7, 1.7) * k, life: .18, fall: 0 });
                }
            if (T.away && coil)
                T.draw(g, q);
            if (T.away && !coil) {
                w.gaps(lo, () => { lo.save(); lo.translate(8 * k, 12 * k); line(lo, pts, [[W * 1.1, 'rgba(8, 5, 12, .28)']]); lo.restore(); });
            }
            spineTail(g, pts, W, -s0 * up);
            if (T.away && !coil)
                T.draw(g, q);
        } };
});
export const biteHeal = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 125), T = twin(w, me), Q = twin(w, p), f = p.x >= me.x ? 1 : -1, OPEN = [170, 350], BITE = 480, TEAR = 600, HOME = 770, CHEW = [840, 950, 1060], GULP = [1110, 1380], END = 1700, R = Math.min(p.h * .52, 32 * k), low = p.y >= me.y ? -1 : 1;
    const cx = -f * p.w * .5, cy = low * p.h * .5, tx = p.x + cx - me.x - f * me.w * .28, ty = p.y + cy - me.y;
    const scallop = (g, r) => { for (let i = 0; i <= 14; i++) {
        const a = i / 14 * TAU, z = r * (i % 2 ? .82 : 1);
        g.lineTo(cx + Math.cos(a) * z, cy + Math.sin(a) * z);
    } g.closePath(); };
    const pose = (t) => { const a = inn(part(t, OPEN[1] - 30, BITE), 1.5), b = both(part(t, TEAR, HOME)), z = a * (1 - b), y = CHEW.reduce((n, c) => n + hump(t, c - 40, c + 60), 0), wr = t > BITE && t < TEAR ? Math.sin((t - BITE) / 16) * 5 : 0; return { x: tx * z + wr * k * .6 - f * 8 * k * hump(t, 0, OPEN[1]), y: ty * z + 3 * k * y - 12 * k * Math.sin(b * Math.PI), r: f * (-8 * hump(t, 0, BITE) + 9 * hump(t, BITE, HOME)) + wr, sy: 1 - .06 * y, sx: 1 + .03 * y }; };
    const open = (t) => { const c = CHEW.reduce((n, x) => n + .34 * hump(t, x - 90, x), 0); return t < BITE ? both(part(t, ...((OPEN)))) * (1 - .62 * inn(part(t, BITE - 50, BITE))) : t < HOME ? .3 : c; };
    const wounds = [[-.3, -.32, -.12, .3], [-.06, -.36, .1, .26], [.18, -.3, .36, .32]], shut = (i, t) => both(part(t, GULP[0] + 40 + i * 80, GULP[0] + 230 + i * 80));
    const tick = beats([BITE, TEAR, ...CHEW], (i) => {
        const x = p.x + cx, y = p.y + cy;
        if (i === 0)
            shove(S, p, { push: 5, far: 140, list: rest(w, p) });
        if (i < 2)
            for (let j = 12 + i * 12; j--;)
                F.spark(x + rnd(-1, 1) * R * .5, y + rnd(-1, 1) * R * .5, -f * rnd(-60, 230), rnd(-200, 60), 'blood', { life: rnd(.25, .5) });
        else
            for (let j = 5; j--;)
                F.dot('s', me.x + f * me.w * .4, me.y + 4, f * rnd(20, 130), rnd(-90, 20), { ramp: [[.5, '#ff8a80'], [1, '#6b1218']], r: rnd(.8, 1.8) * k, life: .3, fall: 600 });
    });
    return { ms: END - 40, begin() { T.take(); if (p.el !== me.el)
            Q.take(); }, step(t) {
            tick(t);
            if (t >= END - 30) {
                T.put(.3);
                Q.put(0);
            }
            const q = pose(t), o = open(t), grow = both(part(t, 1240, END - 90)), r = R * (1 - grow), sh = t > BITE && t < TEAR ? Math.sin((t - BITE) / 16) * 3 * k : 9 * k * hump(t, TEAR, TEAR + 220), pz = ({ x: t < TEAR ? -sh * .5 : f * sh, r: t > BITE ? f * 3 * hump(t, BITE, TEAR + 260) : 0 });
            if (Q.away && Q.pic) {
                const pic = Q.pic;
                if (t < TEAR || r < 1)
                    Q.draw(g, pz);
                else
                    on(g, p, pz, () => { g.save(); g.beginPath(); g.rect(-p.w, -p.h, p.w * 2, p.h * 2); scallopPath(g, scallop, r); g.clip('evenodd'); g.drawImage(pic, -p.w / 2, -p.h / 2, p.w, p.h); g.restore(); g.save(); g.beginPath(); g.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 11); g.clip(); g.beginPath(); scallop(g, r); g.lineWidth = 5 * k; g.strokeStyle = '#7a1a1e'; g.stroke(); g.lineWidth = 1.8 * k; g.strokeStyle = '#ff9a8a'; g.stroke(); g.restore(); });
            }
            if (!T.away || !T.pic)
                return;
            const pic = T.pic, held = t > TEAR && t < CHEW[2];
            const morsel = () => { if (!held || !Q.pic)
                return; const z = 1 - .28 * CHEW.filter((c) => t > c).length, qp = Q.pic; at(g, f * me.w * .3, 0, f * .3, z, z * mix(1, .7, part(t, HOME, CHEW[1])), () => { g.translate(-cx - f * R * .45, -cy - low * -R * .45); g.beginPath(); scallop(g, R); g.save(); g.clip(); g.drawImage(qp, -p.w / 2, -p.h / 2, p.w, p.h); g.restore(); g.beginPath(); scallop(g, R); g.lineWidth = 2.4 * k; g.strokeStyle = '#8a1f24'; g.stroke(); }); };
            const gu = part(t, ...((GULP)));
            if (gu > 0 && gu < 1)
                T.bend(g, q, (u) => [0, 1 + .13 * Math.exp(-(((u - mix(-.15, 1.15, gu)) / .16) ** 2))], 64);
            else
                on(g, me, q, () => jaws(g, pic, me, o, f, k, t, morsel));
            on(g, me, q, () => wounds.forEach(([a, b, c, d], i) => { const z = 1 - shut(i, t), s = part(t, 0, 70); if (z <= .02 || (o > .12))
                return; const pts = run(8, (u) => ([mix(a, c, u) * me.w * s + (hash(i * 9 + u * 8) - .5) * 4 * k, mix(b, d, u) * me.h])), W = 5.4 * k * z; g.beginPath(); pts.forEach(([x, y], j) => g.lineTo(x - W * Math.sin(j / 8 * Math.PI), y)); [...pts].reverse().forEach(([x, y], j) => g.lineTo(x + W * Math.sin(j / 8 * Math.PI), y)); g.closePath(); ink(g, '#a3161c', 1.6, z < .75 ? '#ffc0a4' : '#4a0a0e'); }));
            if (gu > .1 && t < END - 200 && often(.35))
                F.puff('heal', me.x + rnd(-.35, .35) * me.w, me.y + rnd(-.2, .4) * me.h, rnd(-12, 12), rnd(-50, -20), 2 * k, rnd(4, 7) * k, rnd(.3, .5), { a: .7 });
        } };
});
const scallopPath = (g, f, r) => { g.moveTo(0, 0); g.closePath(); f(g, r); };
function shade(g, s, r, howl) {
    const leg = (x, ph) => { const go = 1 - howl, q = Math.sin(r + ph) * .95 * go + (x < 0 ? .34 : -.12) * howl, b = Math.max(0, Math.cos(r + ph)) * .9 * go + (x < 0 ? .62 : -.1) * howl, x1 = x + Math.sin(q) * .34, y1 = -.66 + Math.cos(q) * .34, x2 = x1 + Math.sin(q - b) * .34, y2 = y1 + Math.cos(q - b) * .34; return ([[x * s, -.66 * s], [x1 * s, y1 * s], [x2 * s, y2 * s], [(x2 + .09) * s, y2 * s]]); }, lift = -Math.abs(Math.sin(r)) * .1 * s * (1 - howl);
    g.save();
    g.translate(0, lift);
    const legs = [leg(.36, .5), leg(-.46, 2.7), leg(.44, 0), leg(-.38, 2.2)];
    for (const [lw, c] of ([[s * .19, '#ffb347'], [s * .13, '#231433']]))
        for (const l of legs)
            line(g, l, [[lw, c]]);
    const body = [[-.58, -.5], [-.68, -.72], [-.56, -.92], [-.28, -.88], [.08, -.96], [.36, -1.14], [.58, -.98], [.56, -.66], [.4, -.48], [.14, -.56], [-.24, -.64]], tail = [[-.56, -.8], [-.86, -.92 + .1 * Math.sin(r * .8)], [-1.12, -.8], [-.88, -.7], [-.58, -.68]];
    const draw = (lw) => {
        fur(g, tail, s, -.05, .055, r * 20);
        if (lw)
            ink(g, '#231433', lw, '#ffb347');
        else {
            g.fillStyle = '#231433';
            g.fill();
        }
        fur(g, body, s, -.055, .06, r * 20);
        if (lw)
            ink(g, '#231433', lw, '#ffb347');
        else {
            g.fillStyle = '#231433';
            g.fill();
        }
        at(g, s * .46, -s * .98, -howl * 1.05, 1, 1, () => { fur(g, [[-.16, .16], [-.16, -.1], [-.1, -.34], [.04, -.18], [.1, -.4], [.2, -.16], [.44, -.02], [.46, .06], [.2, .1], [.36, .14], [.18, .22]], s, -.02, .2, 0); if (lw)
            ink(g, '#231433', lw, '#ffb347');
        else {
            g.fillStyle = '#231433';
            g.fill();
        } });
    };
    draw(2.6);
    draw(0);
    for (const l of legs)
        line(g, l.slice(0, 2), [[s * .2, '#231433']]);
    at(g, s * .46, -s * .98, -howl * 1.05, 1, 1, () => { g.beginPath(); g.ellipse(s * .16, -s * .06, s * .06, s * (.036 - .022 * howl), .3, 0, TAU); g.fillStyle = '#ffe08a'; g.fill(); });
    g.restore();
}
export const callHunt = timed((w) => {
    var _a;
    const { S, F, lo, hi: g, me, view: v, k } = w, T = twin(w, me), HOWL = [170, 620], RUN = 760, BACK = 1640, END = 1880, pack = [me, ...some(w, clamp(Number((_a = w.opts) === null || _a === void 0 ? void 0 : _a.n) || 3, 1, 5))], s = clamp(me.h * .8, 44 * k, 62 * k), dir = me.x > v.x ? -1 : 1;
    const rx = v.w * .5 - s * 1.15, ry = Math.min(v.h * .5 - s * 1.2, 250 * k), cy = clamp(me.y, v.t + ry + s * 1.3, Math.max(v.t + ry + s * 1.3, v.t + v.h - ry - 8));
    const beasts = pack.map((p, i) => { const a0 = Math.atan2((p.y - cy) / ry, (p.x - v.x) / rx), T0 = RUN + i * 26, up = HOWL[0] + 60 + i * 95; return { p, a0, T0, up, z: i ? .84 + .1 * hash(i) : 1.08 }; });
    const pos = (b, t) => { const q = both(part(t, b.T0, BACK)), a = b.a0 + dir * TAU * q, e = both(part(q, 0, .16)) * (1 - both(part(q, .84, 1))), hx = b.p.x, hy = b.p.t + b.p.h * .5; return [mix(hx, v.x + Math.cos(a) * rx, e), mix(hy, cy + Math.sin(a) * ry + s * .4, e)]; };
    const pose = (t) => { const z = both(part(t, 20, HOWL[0])) * (1 - both(part(t, HOWL[1], HOWL[1] + 160))); return { y: -4 * k * z, r: -dir * 9 * z + Math.sin(t / 15) * z * .8, sy: 1 + .06 * z }; };
    const tick = beats([HOWL[0], RUN, BACK + 40], (i) => { if (i === 1)
        for (const b of beasts)
            dust(w, b.p.x, b.p.t + b.p.h, b.p.w * .4, 5); if (i === 2)
        for (const b of beasts)
            for (let j = 6; j--;)
                F.dot('s', b.p.x + rnd(-.5, .5) * b.p.w, b.p.t + b.p.h, rnd(-60, 60), rnd(-90, -10), { ramp: [[.5, '#ffcf7a'], [1, '#6b3a8a']], r: rnd(.8, 1.9) * k, life: .4, fall: 100 }); });
    return { ms: END - 40, begin() { T.take(); for (const c of cards(w))
            go(w, c, RUN + 60, BACK, (t) => { const n = part(t, RUN + 60, RUN + 200) * (1 - part(t, BACK - 200, BACK)); return { y: Math.sin(t / 21 + c.x) * 1.3 * k * n, r: Math.sin(t / 29 + c.y) * .5 * n }; }, 60); for (const b of beasts.slice(1))
            S.when(b.up, () => S.move(b.p.el, [{ transform: 'none' }, { transform: `translateY(${-5 * k}px) rotate(${-dir * 4}deg)` }, { transform: 'none' }], { duration: 330, easing: 'ease-in-out' })); }, step(t) {
            tick(t);
            if (t >= HOWL[1] + 170)
                T.put(0);
            const hz = part(t, HOWL[0], HOWL[0] + 90) * (1 - part(t, HOWL[1] - 60, HOWL[1] + 120));
            for (const b of [...beasts].sort((a, c) => pos(a, t)[1] - pos(c, t)[1])) {
                const rise = out(part(t, b.up, b.up + 260)), end = both(part(t, BACK, END - 70)), [x, y] = pos(b, t), [x2, y2] = pos(b, t + 16), moving = t > b.T0 + 10 && t < BACK - 20, f = moving && Math.abs(x2 - x) > .4 ? Math.sign(x2 - x) : dir, h = rise * (1 - end), r = (t - b.T0) / 62 + b.a0;
                if (h <= .02)
                    continue;
                void y2;
                const stand = 1 - both(part(t, b.T0, b.T0 + 160)), Y = y + s * .5 * (1 - stand) - b.p.h * .42 * stand, howl = (moving ? 0 : 1) * (1 - end) * part(t, b.up + 120, b.up + 260) * (t < b.T0 ? 1 : 0), z = b.z, fits = Y - v.t > s * 1.5 ? 1 : .8;
                w.gaps(lo, () => { lo.fillStyle = `rgba(20, 8, 34, ${.4 * h})`; lo.beginPath(); lo.ellipse(x, Y + 3, s * z * .8, s * .12, 0, 0, TAU); lo.fill(); });
                g.save();
                g.globalAlpha = Math.min(1, h * 1.5) * .96;
                at(g, x, Y, 0, f * z * fits, z * fits * h, () => shade(g, s, moving ? r : b.a0, howl));
                g.restore();
                if (hz > 0 && b === beasts[0]) {
                    const hx = x + dir * s * .72 * z, hy = Y - s * 1.62 * z * fits;
                    for (let i = 0; i < 3; i++) {
                        const u = ((t - HOWL[0]) / 330 + i / 3) % 1;
                        g.save();
                        g.globalAlpha = hz * Math.sin(u * Math.PI) * .85;
                        g.beginPath();
                        const m = -Math.PI / 2 + dir * .5;
                        g.arc(hx, hy, (10 + 50 * u) * k, m - .62, m + .62);
                        g.lineCap = 'round';
                        g.lineWidth = 5 * k * (1 - u * .5);
                        g.strokeStyle = 'rgba(64, 30, 96, .6)';
                        g.stroke();
                        g.lineWidth = 2 * k * (1 - u * .5);
                        g.strokeStyle = '#ffcf7a';
                        g.stroke();
                        g.restore();
                    }
                }
                if (moving && often(.3))
                    F.puff('dust', x - f * s * .4, Y, -f * rnd(20, 80), rnd(-30, 0), 4 * k, rnd(8, 14) * k, rnd(.2, .4), { a: .6 });
            }
            if (T.away)
                T.draw(g, pose(t));
        } };
});
const CLEAVER = {
    acid: { c: ['#efff9a', '#8fce2a', '#3d7a12'], glow: '170, 240, 60', puff: 'acid', ramp: [[.4, '#f0ff9a'], [1, '#4f8f1a']], cut: ['#24480a', '#b6ec3a'] },
    cold: { c: ['#ffffff', '#a4dcf4', '#3f8ec0'], glow: '160, 224, 255', puff: 'cold', ramp: [[.4, '#ffffff'], [1, '#6fb8e0']], cut: ['#1d5078', '#d8f4ff'] },
    fire: { c: ['#fff0b0', '#ff8a24', '#b83410'], glow: '255, 150, 50', puff: 'fire', ramp: [[.3, '#fff0b0'], [.6, '#ff8a24'], [1, '#7a1f0a']], cut: ['#7a1a06', '#ffc04a'] },
    snd: { c: ['#f2ecff', '#a89ae0', '#5a4a9a'], glow: '190, 176, 255', puff: 'snd', ramp: [[.4, '#ffffff'], [1, '#8a7ad0']], cut: ['#33286a', '#d8ceff'] },
    elec: { c: ['#ffffff', '#6fb4ff', '#2a50c0'], glow: '120, 180, 255', puff: 'elec', ramp: [[.4, '#ffffff'], [1, '#5a96ff']], cut: ['#122a78', '#cfe6ff'] },
};
export const cleaver = timed((w) => {
    var _a, _b;
    const { S, F, lo, hi: g, me, view: v, k } = w, T = twin(w, me), way = [].concat((_b = (_a = w.opts) === null || _a === void 0 ? void 0 : _a.way) !== null && _b !== void 0 ? _b : [])[0] || '', E = CLEAVER[way] || CLEAVER.fire, kind = CLEAVER[way] ? way : 'fire', m = me.x > v.x ? -1 : 1, L = clamp(v.w * .36, 120 * k, 176 * k), B = L * .3, DRAW = [60, 380], FILL = [400, 760], WIND = [760, 900], HIT = 1000, OFF = [1290, 1480], END = 1620;
    const hold = -Math.PI / 2 + m * .32, down = me.t - v.t < L ? 1 : 0, ang = (t) => mix(mix(mix(hold + m * 1.9, hold + (down ? m * .9 : 0), out(part(t, ...((DRAW))), 1.5)), hold - m * .75, both(part(t, ...((WIND))))), hold + m * 2.1, inn(part(t, WIND[1], HIT), 1.5)), hx = m * me.w * .22, hy = -me.h * .12;
    const pose = (t) => { const d = hump(t, DRAW[0], DRAW[1]), b = hump(t, HIT - 8, HIT + 170), wi = both(part(t, ...((WIND)))) * (1 - inn(part(t, WIND[1], HIT))); return { x: -m * 6 * k * d - m * 7 * k * wi + m * 9 * k * b, y: 5 * k * d + 4 * k * wi + 3 * k * b, r: -m * 6 * d - m * 7 * wi + m * 6 * b + (t > FILL[0] && t < FILL[1] ? Math.sin(t / 13) * .8 : 0) }; };
    const a1 = hold + m * 2.1, hub = ([me.x + hx + m * 9 * k, me.y + hy]), end = ([hub[0] + Math.cos(a1) * L, hub[1] + Math.sin(a1) * L]);
    const cut = run(16, (q) => { const x = mix(end[0] - m * L * .34, clamp(end[0] + m * L * 1.1, v.l + 6, v.l + v.w - 6), q), y = end[1] + mix(-16, 20, q) * k + (hash(q * 16) - .5) * 9 * k; return ([x, y]); });
    const tick = beats([DRAW[0] + 40, FILL[1], HIT, HIT + 60], (i) => {
        if (!i) {
            for (let j = 8; j--;)
                F.spark(hub[0], hub[1], rnd(-90, 90), rnd(-160, 20), 'steel', { life: .3 });
            return;
        }
        if (i === 1) {
            shove(S, me, { push: 4, far: 130, list: rest(w) });
            return;
        }
        if (i === 2) {
            shove(S, { x: end[0], y: end[1] }, { push: 14, far: 240, list: rest(w) });
            dust(w, end[0], end[1], 34 * k, 10);
        }
        for (let j = 22; j--;) {
            const [x, y] = cut[Math.floor(rnd(0, 16))], u = rnd(80, 380), b = rnd(-2.6, -.5);
            if (kind === 'cold')
                F.shard(x, y, Math.cos(b) * u, Math.sin(b) * u, rnd(2, 6) * k, ['#eefaff', '#7fc4e6', '#ffffff'], { life: rnd(.35, .7) });
            else
                F.dot('s', x, y, Math.cos(b) * u, Math.sin(b) * u, { ramp: E.ramp, r: rnd(1, 3) * k, life: rnd(.3, .65), fall: kind === 'acid' ? 1000 : 500 });
        }
    });
    return { ms: END - 40, begin() { T.take(); }, step(t) {
            tick(t);
            const q = pose(t), a = ang(t), fill = part(t, ...((FILL))), back = both(part(t, ...((OFF)))), show = out(part(t, DRAW[0], DRAW[1] - 40)) * (1 - back), X = me.x + hx + (q.x || 0), Y = me.y + hy + (q.y || 0), stuck = t > HIT ? hump(t, HIT, HIT + 120) * Math.sin((t - HIT) / 12) * .04 : 0;
            if (t >= END - 30)
                T.put(.3);
            const o = part(t, HIT - 10, HIT + 90), c = 1 - both(part(t, HIT + 330, END - 60));
            if (o > 0 && c > .02) {
                const n = Math.max(2, Math.ceil(o * 16)), pts = cut.slice(0, n), W = (i) => 9 * k * Math.sin((i + .3) / 16.6 * Math.PI) ** .7 * c;
                g.beginPath();
                pts.forEach(([x, y], i) => g.lineTo(x, y - W(i)));
                [...pts].reverse().forEach(([x, y], i) => g.lineTo(x, y + W(n - 1 - i)));
                g.closePath();
                const l = g.createLinearGradient(0, end[1] - 12 * k, 0, end[1] + 12 * k);
                l.addColorStop(0, E.cut[0]);
                l.addColorStop(.5, E.cut[1]);
                l.addColorStop(1, E.cut[0]);
                ink(g, l, 1.8, '#17101c');
                F.light(lo, (cut[0][0] + cut[n - 1][0]) / 2, end[1], 90 * k * o, .4 * c, E.glow);
                if (often(.9 * c)) {
                    const [x, y] = cut[Math.floor(rnd(1, n - 1))];
                    F.puff(E.puff, x, y, rnd(-20, 20), rnd(-90, -30), 3 * k, rnd(7, 12) * k, rnd(.25, .5), { a: .8 });
                }
            }
            if (T.away && t < DRAW[0] + 60)
                T.draw(g, q);
            if (show > .02)
                at(g, X, Y, a + stuck, show, show, () => {
                    const Lz = L, reach = fill * L * 1.35;
                    greataxe(g, Lz, B);
                    if (fill > 0) {
                        g.save();
                        g.beginPath();
                        g.rect(-10, -L, reach + 10, L * 2);
                        g.clip();
                        greataxe(g, Lz, B, E.c);
                        const s = g.createLinearGradient(0, 0, L, 0);
                        s.addColorStop(0, `rgba(${E.glow}, .15)`);
                        s.addColorStop(1, `rgba(${E.glow}, .5)`);
                        line(g, [[L * .06, 0], [L, 0]], [[B * .2, `rgba(${E.glow}, .55)`]]);
                        g.restore();
                        if (reach < L + B * .5)
                            line(g, run(6, (u) => [reach + Math.sin(u * 7 + t / 30) * 3 * k, mix(-1, 1, u) * B * (reach > L - B * .5 ? .8 : .16)]), [[4 * k, E.c[1]], [1.6 * k, '#ffffff']]);
                        const full = part(t, FILL[1] - 90, FILL[1] + 40);
                        if (full > 0)
                            for (const e of [-1, 1]) {
                                if (kind === 'cold')
                                    for (let i = 0; i < 6; i++) {
                                        const u = i / 5, x = L + mix(-.55, .6, u) * B, y = e * B * mix(.86, .98, Math.sin(u * Math.PI));
                                        at(g, x, y, e * mix(2.0, 1.1, u), 1, 1, () => { const z = mix(.2, .42, hash(i)) * B * full; poly(g, [[0, -B * .07], [z, 0], [0, B * .07]], true); ink(g, '#e6f8ff', 1.1, '#2f7aa8'); });
                                    }
                                if (kind === 'acid')
                                    for (let i = 0; i < 5; i++) {
                                        const u = i / 4, d = B * mix(.12, .4, (t / 420 + hash(i + 4)) % 1) * full, x = L + mix(-.5, .56, u) * B;
                                        line(g, [[x, e * B * .9], [x, e * (B * .9) + d * (e > 0 ? 1 : .3)]], [[5 * k, '#3d7a12'], [3.2 * k, '#c4f04a']]);
                                    }
                                if (kind === 'snd')
                                    for (let i = 0; i < 2; i++) {
                                        const u = (t / 300 + i / 2) % 1;
                                        g.save();
                                        g.globalAlpha *= Math.sin(u * Math.PI) * full;
                                        g.beginPath();
                                        g.ellipse(L, 0, B * (.8 + u * .4), B * (1.02 + u * .5), 0, e > 0 ? .9 : -Math.PI + .9, e > 0 ? Math.PI - .9 : -.9);
                                        g.lineWidth = 2.4 * k;
                                        g.strokeStyle = '#e4dcff';
                                        g.stroke();
                                        g.restore();
                                    }
                                if (kind === 'elec' && Math.floor(t / 45) % 3 !== (e > 0 ? 0 : 1))
                                    volt(g, run(9, (u) => [L + mix(-.6, .62, u) * B, e * B * (.84 + .3 * (hash(Math.floor(t / 45) * 7 + u * 31 + e) - .4))]), 1.5 * k, .8 * full);
                            }
                    }
                });
            if (fill > 0 && back < .5) {
                const ca = Math.cos(a), sa = Math.sin(a), u = Math.min(fill * 1.35, 1), x = X + ca * L * u, y = Y + sa * L * u;
                F.light(lo, x, y, 80 * k, .45 * (1 - back), E.glow);
                const rate = kind === 'fire' ? 2.6 : kind === 'cold' ? 1 : .5;
                if (fill >= .7)
                    for (let i = times(rate); i--;) {
                        const e = rnd(-1, 1) * B * .9, z = L + rnd(-.5, .5) * B;
                        F.puff(E.puff, X + ca * z - sa * e, Y + sa * z + ca * e, rnd(-24, 24), rnd(-120, -40), 4 * k, rnd(7, 13) * k, rnd(.2, .42), { a: .85 });
                    }
            }
            if (T.away && t >= DRAW[0] + 60)
                T.draw(g, q);
        } };
});
export const mightyImpel = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, near = foe(w, 95), p = near, T = twin(w, me), Q = twin(w, p), s = clamp(p.h * .62, 38 * k, 56 * k), REACH = [90, 330], GRIP = 430, LIFT = 620, FLING = 840, LAND = 1240, REST = 1420, END = 1800;
    const tx = p.x < v.x ? v.l + v.w - p.w * .56 : v.l + p.w * .56, ty = clamp(p.y > v.y ? v.t + v.h * .2 : v.t + v.h * .8, v.t + p.h * .7, v.t + v.h - p.h * .7), m = tx > p.x ? 1 : -1, hub = ([me.x, me.y]);
    const spin = (t) => inn(part(t, LIFT, FLING), 1.35), a0 = Math.atan2(p.y - me.y, p.x - me.x) || 0, D = Math.max(60 * k, Math.hypot(p.x - me.x, p.y - me.y));
    const goal = Math.atan2(ty - me.y, tx - me.x) - m * 1.1, turn = (() => { let d = (goal - a0) % TAU; if (m > 0 && d < 1.6)
        d += TAU; if (m < 0 && d > -1.6)
        d -= TAU; return d; })();
    const where = (t) => {
        if (t < GRIP)
            return { x: 0, y: 0, r: 0, z: 0 };
        if (t < FLING) {
            const l = both(part(t, GRIP, LIFT)), a = a0 + turn * spin(t), d = D * (1 + .12 * l), x = me.x + Math.cos(a) * d - p.x, y = me.y + Math.sin(a) * d * mix(1, .8, spin(t)) - p.y - 12 * k * l;
            return { x: clamp(p.x + x, v.l - 10, v.l + v.w + 10) - p.x, y: clamp(p.y + y, v.t + 14, v.t + v.h - 14) - p.y, r: -m * 8 * l + turn * spin(t) * 24, z: l };
        }
        const f = part(t, FLING, LAND), o = where(FLING - .01), b = both(part(t, REST, END - 60)), lie = hump(t, LAND, LAND + 170);
        if (t < LAND)
            return { x: mix(o.x || 0, tx - p.x, f), y: mix(o.y || 0, ty - p.y, f) - Math.sin(f * Math.PI) * 60 * k, r: mix(o.r || 0, Math.round((o.r || 0) / 360) * 360 + m * 720, out(f, 1.1)), z: 1 - .5 * inn(f, 3) };
        const hop = Math.abs(Math.sin(b * Math.PI * 3));
        return { x: mix(tx - p.x, 0, b), y: mix(ty - p.y, 0, b) - 20 * k * hop * (1 - b * .5), r: (b > 0 && b < 1 ? -m * 5 * Math.sin(b * Math.PI * 6) : 0) + 7 * m * part(t, LAND, LAND + 60) * (1 - both(part(t, REST - 90, REST))), sy: 1 - .2 * lie, sx: 1 + .08 * lie, z: .3 * hop };
    };
    const tick = beats([REACH[0], GRIP, FLING, LAND], (i) => {
        if (!i) {
            for (let j = 12; j--;)
                F.shard(me.x, me.y, rnd(-150, 150), rnd(-220, -20), rnd(2, 5) * k, [ROCK.hi, ROCK.mid, '#ffffff'], { life: rnd(.3, .6) });
            return;
        }
        if (i === 1) {
            shove(S, p, { push: 5, far: 120, list: rest(w, p) });
            for (let j = 8; j--;)
                F.dot('s', p.x, p.y, rnd(-150, 150), rnd(-150, 40), { ramp: [[.5, ROCK.hi], [1, ROCK.low]], r: rnd(1, 2.4) * k, life: .35, fall: 700 });
            return;
        }
        if (i === 2) {
            shove(S, me, { push: 8, far: 200, list: rest(w, p) });
            return;
        }
        shove(S, { x: tx, y: ty }, { push: 17, far: 300, list: rest(w, p) });
        dust(w, tx, ty + p.h * .45, p.w * .6, 26);
        for (let j = 16; j--;)
            F.shard(tx + rnd(-.5, .5) * p.w, ty + p.h * .4, rnd(-240, 240), rnd(-330, -60), rnd(2, 6) * k, ['#d9dfe8', '#6d7688', '#ffffff'], { life: rnd(.4, .8) });
    });
    return { ms: END - 40, begin() { T.take(); if (p.el !== me.el)
            Q.take(); }, step(t) {
            tick(t);
            if (t >= END - 30)
                Q.put(.3);
            const q = where(t), hx = p.x + (q.x || 0), hy = p.y + (q.y || 0), re = out(part(t, ...((REACH))), 1.6), off = both(part(t, FLING + 90, FLING + 330)), a = t < FLING ? Math.atan2(hy - hub[1], hx - hub[0]) : a0 + turn, d = (t < FLING ? Math.hypot(hx - hub[0], hy - hub[1]) : D * 1.12) * re * (1 - off), grip = t < FLING ? both(part(t, GRIP - 110, GRIP)) : 1 - part(t, FLING - 10, FLING + 60), arm = re * (1 - off) > .04;
            const body = ({ x: Math.cos(a) * -7 * k * hump(t, GRIP, FLING) + Math.cos(a) * 7 * k * hump(t, FLING, FLING + 200), y: Math.sin(a) * -7 * k * hump(t, GRIP, FLING) + 3 * k * hump(t, GRIP, LIFT), r: m * 6 * Math.sin(spin(t) * Math.PI), sx: 1 + .04 * hump(t, 0, GRIP) });
            if (t >= FLING + 350)
                T.put(.2);
            if (q.z > .1)
                w.gaps(lo, () => { lo.fillStyle = `rgba(8, 5, 12, ${.3 * q.z})`; lo.beginPath(); lo.ellipse(hx + 12 * k, hy + 44 * k * q.z, p.w * .46, p.h * .3, 0, 0, TAU); lo.fill(); });
            const hand = (front) => { if (arm)
                at(g, hub[0] + Math.cos(a) * d, hub[1] + Math.sin(a) * d, a, 1, (Math.cos(a) < 0 ? -1 : 1), () => giantHand(g, s, grip, Math.max(s * .7, d), front)); };
            hand(false);
            if (Q.away) {
                Q.draw(g, q);
                if (t > FLING && t < LAND)
                    for (let i = times(1.6); i--;)
                        F.dot('s', hx + rnd(-.4, .4) * p.w, hy + rnd(-.4, .4) * p.h, 0, 0, { ramp: [[.5, '#ffffff'], [1, '#8d97a8']], r: rnd(.8, 1.8) * k, life: .22, fall: 0 });
            }
            hand(true);
            if (T.away)
                T.draw(g, body);
            if (p.el === me.el)
                return;
        } };
});
export const WAYS = {
    'beast-bite': [beastBite, 1310],
    'beast-claws': [beastClaws, 1450],
    'beast-tail': [beastTail, 1520],
    'bite-heal': [biteHeal, 1720],
    'call-the-hunt': [callHunt, 1900],
    'elemental-cleaver': [cleaver, 1640],
    'mighty-impel': [mightyImpel, 1820],
};
