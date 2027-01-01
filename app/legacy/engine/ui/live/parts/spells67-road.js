// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells67-road.js
import { both, clamp, inn, mix, out, part, press, rnd } from '../kit.js';
import { GEM, rgb3 } from './feats-lens.js';
import { timed, times, often } from './circle1-draw.js';
import { hash } from './druid-draw.js';
import { ready } from './redo3-lens.js';
import { beats, hump } from './spells5a-kit.js';
import { ELSEWHERE, ETHER, FORK, HUM, MIRAGE, VEIL } from './spells67-lens2.js';
import { TAU, burstRim, cards, drop1, dust, go, hold, near, on, put, quake, reach, ring, sheet, twin, whole } from './spells67-kit.js';
export const teleport = timed((w) => {
    const { F, lo, hi: g, me, view: v, k } = w, l = cards(w).filter((p) => whole(w, p)), tall = l.some((p) => Math.abs(p.y - me.y) > 120 * k) || v.h > v.w, ax = (p) => (tall ? p.y - me.y : p.x - me.x), size = (p) => (tall ? p.h : p.w);
    const B = [...l].sort((a, b) => { const z = (p) => Math.abs(Math.abs(ax(p)) - 250 * k) + .4 * Math.abs(tall ? p.x - me.x : p.y - me.y); return z(a) - z(b); })[0] || me, sg = Math.sign(ax(B)) || 1, D = Math.abs(ax(B)), a0 = size(me) / 2 + 4, G = Math.max(0, D - size(B) / 2 - 4 - a0), side = tall ? B.x - me.x : B.y - me.y;
    const FOLD = [120, 640], STEP = [700, 960], OPEN = [1020, 1440], F2 = [1900, 2230], S2 = [2250, 2450], O2 = [2480, 2830], END = 3050, tw = twin(w, me);
    const h = (t) => both(part(t, ...((FOLD)))) - both(part(t, ...((OPEN)))) + both(part(t, ...((F2)))) - both(part(t, ...((O2)))), over = (t) => both(part(t, ...((STEP)))) - both(part(t, ...((S2))));
    const map = (s, q) => { const c = 1 - .93 * q, z = G * (1 - c) / 2; return s <= a0 ? [s + z, 1] : s >= a0 + G ? [s - z, 1] : [a0 + z + (s - a0) * c, c]; };
    const tick = beats([STEP[1], OPEN[1] - 90, S2[1], O2[1]], (i) => { const p = i === 0 || i === 1 ? B : me; if (i % 2) {
        for (let j = 18; j--;)
            F.puff('dust', v.l + rnd(0, v.w), me.y + sg * (a0 + rnd(0, G)), rnd(-60, 60), rnd(-40, 40), 5 * k, rnd(12, 24) * k, rnd(.3, .6), { a: .4 });
        return;
    } dust(w, me.x + (i ? 0 : tall ? side : sg * D), (i ? me.t + me.h : B.t + B.h) + (tall && !i ? -sg * G * .465 : 0), p.w * .5, 12); });
    return { ms: END - 60, begin() {
            tw.take();
            for (const p of l) {
                const s = sg * ax(p), n = 90;
                go(w, p, 0, END - 100, (t) => { const q = h(t), [z, c] = map(s, q), d = (z - s) * sg, bump = p.el === B.el ? 5 * k * (hump(t, STEP[1] - 40, STEP[1] + 200)) : 0, j = 2.4 * ring(t, OPEN[1], 90, 30) * k; return tall ? { y: d + bump + j * sg, sy: Math.max(.07, c), x: 0 } : { x: d + j * sg, y: bump, sx: Math.max(.07, c) }; }, n);
            }
        }, step(t) {
            tick(t);
            const q = h(t), z = G * .93 * q / 2, A0 = a0 + z, W = G * (1 - .93 * q);
            if (q > .01 && G > 20) {
                const N = Math.min(9, Math.max(4, Math.round(G / (34 * k)))), ln = W / N;
                lo.save();
                lo.globalAlpha = Math.min(1, q * 1.5);
                for (let i = 0; i < N; i++) {
                    const s = A0 + i * ln, p0 = sg > 0 ? s : -s - ln, l = tall ? lo.createLinearGradient(0, me.y + p0, 0, me.y + p0 + ln) : lo.createLinearGradient(me.x + p0, 0, me.x + p0 + ln, 0);
                    l.addColorStop(0, `rgba(196, 184, 232, ${.34 * q})`);
                    l.addColorStop(.42, `rgba(120, 108, 160, ${.1 * q})`);
                    l.addColorStop(.5, `rgba(5, 3, 12, ${.86 * q})`);
                    l.addColorStop(1, `rgba(20, 14, 34, ${.2 * q})`);
                    lo.fillStyle = l;
                    if (tall)
                        lo.fillRect(v.l, me.y + p0, v.w, ln + .6);
                    else
                        lo.fillRect(me.x + p0, v.t, ln + .6, v.h);
                }
                lo.restore();
            }
            if (!tw.away)
                return;
            if (t >= O2[1] + 40) {
                tw.put(.4);
                return;
            }
            const s = over(t), [m0] = map(0, q), [b0] = map(D, q), u = mix(m0, b0, s) * sg, c = side * s, hop = -26 * k * (hump(t, ...((STEP))) + hump(t, ...((S2)))), land = hump(t, STEP[1] - 10, STEP[1] + 200) + hump(t, S2[1] - 10, S2[1] + 200), x = tall ? c : u, y = (tall ? u : c) + hop;
            lo.save();
            lo.translate(me.x + x + 6, me.y + y - hop * 1.4 + me.h * .35);
            lo.scale(1, .4);
            F.light(lo, 0, 0, me.w * .6, -hop / (26 * k) * .5, '3, 2, 8');
            lo.restore();
            tw.draw(g, { x, y: y + 4 * k * land, r: 5 * Math.sin(part(t, ...((STEP))) * TAU) - 5 * Math.sin(part(t, ...((S2))) * TAU), sy: 1 - .1 * land });
        } };
});
export const recall = timed((w) => {
    const { F, lo, hi: g, me, view: v, k } = w, five = [me, ...near(w).filter((p) => whole(w, p)).slice(0, 5)], HOOK = [90, 480], SNAP = 860, GONE = 1120, END = 3300, all = five.map((p, i) => ({ p, tw: twin(w, p), on: HOOK[1] + i * 24, T: 1560 + i * 190, up: p.t + p.h - v.t + 30, r: (hash(i * 3 + 1) - .5) * 16, down: false }));
    const tick = beats([SNAP], () => { for (const { p } of all)
        burstRim(w, p, 12, 150 * k); for (let j = 40; j--;) {
        const p = five[j % five.length];
        F.spark(p.x + rnd(-.4, .4) * p.w, p.y, rnd(-50, 50), rnd(-620, -160), 'rad', { life: rnd(.25, .6), fall: 0, len: .05 });
    } });
    return { ms: END - 60, begin() { for (const o of all)
            o.tw.take(); for (const o of all)
            quake(w, o.T + 420, o.p, 4 * k, five, 90); for (const p of cards(w))
            if (!five.some((q) => q.el === p.el))
                go(w, p, SNAP, SNAP + 520, (t) => ({ y: -9 * k * hump(t, SNAP, SNAP + 260) + 3 * k * hump(t, SNAP + 240, SNAP + 520), r: 1.4 * Math.sin(t / 40) * (1 - part(t, SNAP, SNAP + 520)) }), 30); }, step(t) {
            tick(t);
            for (const o of all) {
                const { p, tw } = o, taut = both(part(t, o.on, SNAP - 60)), q = inn(part(t, SNAP, GONE), 1.9), dn = part(t, o.T, o.T + 470);
                if (t < GONE) {
                    const len = both(part(t, HOOK[0], o.on)), y = p.y + 8 * k * taut - o.up * q, top = v.t - 10, sl = (1 - taut) * 12 * k;
                    for (const s of [-1, 1]) {
                        const x = p.x + s * p.w * .3, yy = mix(top, y - p.h * .42, len);
                        if (yy > top + 2) {
                            const from = Math.max(top, yy - 170 * k), path = () => { g.beginPath(); for (let j = 0; j <= 14; j++) {
                                const u = mix((from - top) / (yy - top), 1, j / 14);
                                g[j ? 'lineTo' : 'moveTo'](x + s * -10 * k * (1 - u) + Math.sin(u * 5 + t / 120 + s) * sl * Math.sin(u * Math.PI) + Math.sin(t / 7 + u * 24) * 1.3 * taut, mix(top, yy, u));
                            } };
                            g.save();
                            g.lineCap = 'round';
                            for (const [W, c] of ([[8 - 3 * taut, '255, 206, 120, ' + (.16 + .16 * taut)], [3 - taut, '255, 226, 164, .8'], [1.1, '255, 252, 240, 1']])) {
                                const l = g.createLinearGradient(0, from, 0, yy);
                                l.addColorStop(0, 'rgba(255, 214, 140, 0)');
                                l.addColorStop(.75, `rgba(${c})`);
                                g.lineWidth = W * k;
                                g.strokeStyle = l;
                                path();
                                g.stroke();
                            }
                            g.restore();
                            if (len > .97)
                                F.light(g, x, yy, 15 * k, .8, '255, 226, 160');
                        }
                    }
                    for (const [d, a] of q > .02 ? [[.16, .22], [.08, .4]] : []) {
                        const e = inn(Math.max(0, part(t, SNAP, GONE) - d), 1.9);
                        tw.draw(g, { y: 8 * k - o.up * e, sy: 1.12, r: o.r * e }, a);
                    }
                    tw.draw(g, { y: 8 * k * taut - o.up * q + Math.sin(t / 8 + p.x) * 1.1 * taut * (1 - q), sy: 1 + .07 * taut + .3 * hump(t, SNAP, GONE), sx: 1 - .03 * taut - .06 * q, r: o.r * q });
                    continue;
                }
                if (t < o.T || o.down)
                    continue;
                if (dn >= 1) {
                    o.down = true;
                    tw.put(.35);
                    dust(w, p.x, p.t + p.h, p.w * .45, 5);
                    continue;
                }
                const e = out(dn, 2.6), y = -(1 - e) * o.up;
                F.light(lo, p.x, p.y + p.h * .3, p.w * .75, .55 * hump(dn, .2, 1.15), '255, 220, 150');
                tw.draw(g, { y, r: -o.r * .6 * (1 - e) * Math.cos(dn * 7) });
                if (often(.5))
                    F.spark(p.x + rnd(-.5, .5) * p.w, p.y + y + p.h / 2, rnd(-14, 14), rnd(20, 80), 'rad', { life: rnd(.25, .5), fall: -30 });
            }
            for (const o of all)
                if (t >= GONE && !o.down)
                    F.light(lo, o.p.x, o.p.y, o.p.w * .6, .22 * part(t, GONE, GONE + 500), '255, 214, 140');
        } };
});
export const planeShift = timed((w) => {
    const { F, hi: g, me, view: v, k } = w, tw = twin(w, me), HIT = 420, END = 3600, FH = Math.min(170 * k, Math.max(110 * k, v.h * .2)), FW = FH * 90 / 190, paint = sheet(w, HUM, 230000), sky = sheet(w, ELSEWHERE, 190000), K = .16, GO = [1250, 1720], HOME = [2560, 2960], tip = { x: me.x + me.w * .12, y: me.t - 2 };
    const A = ([tip.x - 13 * k, tip.y]), B = ([tip.x + 13 * k, tip.y]), far = Math.hypot(v.w, v.h), fr = (t) => Math.max(0, t - HIT) * .62 * w.f, pw = (t) => (t < HIT ? 0 : 1 - both(part(t, 1900, 2700)));
    const tick = beats([HIT], () => { for (let j = 34; j--;) {
        const a = rnd(-Math.PI, 0), z = rnd(80, 330);
        F.spark(tip.x + rnd(-14, 14) * k, tip.y, Math.cos(a) * z, Math.sin(a) * z, 'steel', { life: rnd(.2, .5) });
    } });
    return { ms: END - 60, begin() {
            ready(FORK, HUM, ELSEWHERE);
            tw.take();
            for (const p of cards(w)) {
                const a = Math.hypot(p.x - A[0], p.y - A[1]), b = Math.hypot(p.x - B[0], p.y - B[1]), T0 = HIT + a / (.62 * w.f), ph = hash(p.x + p.y) * TAU;
                go(w, p, T0, END - 120, (t) => { const s = both(part(t, T0, T0 + 160)) * pw(t), z = Math.sin(t / 62 - a * .05) + Math.sin(t / 62 - b * .05 + .3); return { x: Math.sin(t / 9 + ph) * .8 * s, y: 3.6 * k * z * s, r: 1.5 * Math.sin(t / 74 + ph) * s }; }, 150);
            }
        }, step(t) {
            tick(t);
            const p1 = pw(t), open = 1.2 * both(part(t, 760, 1500)) * (1 - both(part(t, 2620, 3240))), c = [me.x - v.l, me.y - v.t];
            if (open > 0)
                w.gaps(g, () => { sky(g, t, { C: c, OPEN: open, AL: 1 }); });
            if (t > HIT && p1 > 0)
                paint(g, t, { A: [A[0] - v.l, A[1] - v.t], B: [B[0] - v.l, B[1] - v.t], K, FR: Math.min(far * 1.2, fr(t)), BACK: -60, PW: p1 * .85 });
            const q = inn(part(t, 170, HIT), 1.8), off = both(part(t, 1700, 2150)), z = ring(t, HIT, 60, 30), y = mix(v.t - FH, tip.y - FH + 3, q) - 7 * k * Math.max(0, z) - off * 70 * k;
            if (off < 1 && t > 170) {
                g.save();
                g.translate(tip.x, y + FH);
                g.rotate((1 - q) * .5 - .03 * z);
                g.scale(1, -1);
                g.globalAlpha = 1 - off;
                put(g, FORK, -FW / 2, 0, FW, FH, 1.8, { SH: t < HIT ? 0 : .25 + .75 * Math.exp(-(t - HIT) / 700), AL: 1, t: t / 1000 });
                g.restore();
            }
            if (!tw.away)
                return;
            if (t >= HOME[1] + 30) {
                tw.put(.6);
                return;
            }
            const away = both(part(t, ...((GO)))), back = both(part(t, ...((HOME)))), d = away - back, s = 1 - .92 * d, h = hump(t, HIT - 10, HIT + 170), j = t > HIT ? Math.sin(t / 7) * 1.6 * p1 : 0;
            if (d > .98) {
                F.light(g, me.x, me.y, 7 * k, .8, '210, 230, 255');
                return;
            }
            F.light(w.lo, me.x, me.y, me.w * .7, .4 * d, '150, 200, 255');
            tw.draw(g, { x: j, y: 6 * k * h, r: (away - back) * 34 * (t > 2000 ? -1 : 1), sx: s, sy: s * (1 - .1 * h) }, 1 - .35 * d);
        } };
});
export const etherealness = timed((w) => {
    const { F, hi: g, me, view: v, k } = w, l = near(w).filter((p) => whole(w, p) && Math.hypot(p.x - me.x, p.y - me.y) < 330 * k), A = l.find((p) => Math.hypot(p.x - me.x, p.y - me.y) > 70 * k) || l[0], ang = (p) => Math.atan2(p.y - me.y, p.x - me.x), B = A && l.filter((p) => p.el !== A.el && Math.hypot(p.x - me.x, p.y - me.y) > 60 * k).sort((a, b) => Math.abs(Math.cos(ang(a) - ang(A)) - .2) - Math.abs(Math.cos(ang(b) - ang(A)) - .2))[0] || A;
    const END = 3600, GO = [560, 2960], paint = sheet(w, ETHER, 170000), tw = twin(w, me), a = A ? [A.x - me.x, A.y - me.y] : [60 * k, 40 * k], b = B ? [B.x - me.x, B.y - me.y] : [-60 * k, 40 * k];
    const road = (t) => { const q = mix(part(t, ...((GO))), both(part(t, ...((GO)))), .6), u = 1 - q, m = 3 * u * u * q, n = 3 * u * q * q; return [m * a[0] * 2 + n * b[0] * 2, m * a[1] * 2 + n * b[1] * 2]; };
    const wet = l.slice(0, 7).map((p) => ({ p, tw: twin(w, p), near: Array.from({ length: 61 }, (_, i) => { const t = mix(GO[0], GO[1], i / 60), [x, y] = road(t); return { t, d: Math.max(Math.abs(me.x + x - p.x) / (p.w * .9), Math.abs(me.y + y - p.y) / (p.h * .95)) }; }).filter((x) => x.d < 1).map((x) => x.t) })).filter((o) => o.near.length).slice(0, 4).map((o) => ({ ...o, T0: o.near[0], T1: o.near[o.near.length - 1] }));
    return { ms: END - 60, begin() { ready(ETHER); tw.take(); for (const o of wet)
            o.tw.take(); }, step(t) {
            const [x, y] = road(t), gh = both(part(t, 160, 620)) * (1 - both(part(t, GO[1] - 60, END - 260))), X = me.x + x, Y = me.y + y + Math.sin(t / 260) * 4 * k * gh - 5 * k * gh;
            paint(g, t, { P: [X - v.l, Y - v.t], ON: .82 * both(part(t, 60, 620)) * (1 - both(part(t, END - 700, END - 120))), C: [me.x - v.l, me.y - v.t] });
            for (const o of wet) {
                if (!o.tw.away)
                    continue;
                const s = both(part(t, o.T0 - 60, o.T0 + 260)) * (t > o.T1 ? Math.exp(-(t - o.T1) / 190) : 1);
                if (t > o.T1 + 900 || (t > END - 160)) {
                    o.tw.put(0);
                    continue;
                }
                if (s < .02) {
                    o.tw.draw(g, {});
                    continue;
                }
                const c = clamp((Y - o.p.t) / o.p.h, 0, 1);
                o.tw.bend(g, {}, (u) => [Math.sin((u - c) * 8 - t / 70) * 4 * k * s, 1 + .022 * Math.sin((u - c) * 10 - t / 60) * s], 34);
                g.save();
                g.beginPath();
                g.roundRect(o.p.l - 4, o.p.t, o.p.w + 8, o.p.h, 10);
                g.clip();
                F.light(g, X, Y, 70 * k, .3 * s, '196, 210, 232');
                g.restore();
            }
            if (!tw.away)
                return;
            if (t >= END - 200) {
                tw.put(.35);
                return;
            }
            const [x0, y0] = road(t - 40), dx = x - x0, r = clamp(dx * .5, -8, 8) * gh;
            for (const [d, al] of gh > .1 ? [[150, .1], [75, .18]] : []) {
                const [ex, ey] = road(t - d);
                tw.draw(g, { x: ex, y: ey, r }, al * gh);
            }
            void y0;
            F.light(g, X, Y, me.w * .6, .28 * gh, '200, 220, 255');
            tw.draw(g, { x, y: Y - me.y, r }, 1 - .42 * gh);
            if (gh > .4 && often(.7))
                F.puff('fog', X + rnd(-.5, .5) * me.w, Y + rnd(-.4, .4) * me.h, rnd(-14, 14), rnd(-20, 10), 5 * k, rnd(12, 26) * k, rnd(.5, .9), { a: .3 });
        } };
});
export const blueVeil = timed((w) => {
    const { F, me, hi: g, view: v, k } = w, END = 3700, paint = sheet(w, VEIL, 220000), IN = [120, 1200], OFF = [2760, 3560];
    return { ms: END - 60, begin() { ready(VEIL); for (const p of [me, ...cards(w)]) {
            const T = mix(IN[0], IN[1], clamp((p.t + p.h * .5 - v.t) / v.h)), U = OFF[0] + 480 * clamp((p.x - v.l) / v.w);
            go(w, p, T - 40, END - 70, (t) => { const s = both(part(t, T, T + 320)) * (1 - both(part(t, U, U + 220))), b = Math.sin((t - T) / 300), z = ring(t, U + 200, 90, 32); return { y: (3 * hump(t, T - 40, T + 260) + 1.4 * b * s) * k - 5 * k * hump(t, U, U + 300), sx: 1 + (.012 * b - .012) * s, sy: 1 + (.045 * b - .05) * s, r: 1.5 * z * (t > U + 200 ? 1 : 0) }; }, 130);
        } }, step(t) {
            const drop = both(part(t, ...((IN)))) * (v.h + 60 * k), lift = both(part(t, ...((OFF))));
            if (lift >= 1)
                return;
            paint(g, t, { DROP: drop, LIFT: lift, S: 1, SKY: both(part(t, 1250, 2000)) * (1 - .6 * lift) });
            if (t > 1300 && t < OFF[0] && often(.35 * w.f))
                F.dot('s', v.l + rnd(0, v.w), v.t + rnd(0, .9) * v.h, rnd(-6, 6), rnd(4, 18), { ramp: [[.4, '#ffffff'], [1, '#7fb0ff']], r: rnd(.5, 1.4), life: rnd(.6, 1.1), fall: 0 });
            if (lift > 0)
                for (let i = times(2 * w.f); i--;)
                    F.puff('snd', v.l + v.w * clamp(lift + rnd(-.25, .05)), v.t + rnd(0, 1) * v.h, rnd(160, 420), rnd(-40, 20), 6 * k, rnd(16, 32) * k, rnd(.3, .5), { a: .3 });
        } };
});
export const mirage = timed((w) => {
    const { F, me, hi: g, view: v, k } = w, END = 3900, paint = sheet(w, MIRAGE, 180000), far = Math.hypot(Math.max(me.x - v.l, v.l + v.w - me.x), Math.max(me.y - v.t, v.t + v.h - me.y)) * 1.12, IN = [120, 1350], SEA = [1450, 2250], OFF = [2980, 3780], B = new Float32Array(64);
    [me, ...cards(w)].slice(0, 16).forEach((p, i) => B.set([p.x - v.l, p.y - v.t, p.w / 2, p.h / 2], i * 4));
    return { ms: END - 60, begin() { ready(MIRAGE); for (const p of [me, ...cards(w)]) {
            const d = Math.hypot(p.x - me.x, p.y - me.y), T = IN[0] + (IN[1] - IN[0]) * Math.min(.9, d / far);
            go(w, p, T, END - 80, (t) => { const s = both(part(t, T, T + 300)) * (1 - both(part(t, OFF[0] + 200, OFF[1]))), sea = both(part(t, ...((SEA)))), hot = both(part(t, OFF[0], OFF[0] + 300)); return { x: (Math.sin(t / 520 + p.y * .02) * 3 * sea + Math.sin(t / 28 + p.y) * 1.6 * hot) * s * k, y: (6 * hump(t, T, T + 320) + Math.sin(t / 380 + p.x * .02) * 4 * sea * s) * k, r: (Math.sin(p.x * .7 + p.y) * 2.2 * (1 - sea) + Math.sin(t / 440 + p.x * .03) * 2.6 * sea) * s }; }, 150);
        } }, step(t) {
            const q = out(part(t, ...((IN))), 1.5), fade = both(part(t, ...((OFF))));
            if (fade < 1)
                paint(g, t, { C: [me.x - v.l, me.y - v.t], FR: q * far, SEA: both(part(t, ...((SEA)))), FADE: fade, B });
            if (t < IN[1])
                for (let i = times(3 * w.f); i--;) {
                    const a = rnd(0, TAU), r = q * far * .95, x = me.x + Math.cos(a) * r, y = me.y + Math.sin(a) * r;
                    if (x > v.l && x < v.l + v.w && y > v.t && y < v.t + v.h)
                        F.dot('s', x, y, Math.cos(a) * rnd(40, 160) + 40, Math.sin(a) * rnd(40, 160), { ramp: [[.5, '#ffe2ac'], [1, '#b98a52']], r: rnd(.5, 1.5) * k, life: rnd(.25, .6), fall: 60 });
                }
        } };
});
export const instantSummon = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, l = near(w).filter((p) => whole(w, p)), A = l.filter((p) => Math.hypot(p.x - me.x, p.y - me.y) < 420 * k).slice(-1)[0] || l[0] || me, solo = A.el === me.el, tw = twin(w, A), LAND = 420, CRUSH = 860, POP = 1120, BACK = 2220, HOME = 2470, END = 3000, W = 46 * k, H = 25 * k, fall = drop1(Math.max(40, me.y - v.t + H), 3300 * k, .32), T0 = LAND - fall.ms, blue = ['#0c1f78', '#5fa0ff'], DK = rgb3(blue[0]), LT = rgb3(blue[1]);
    const tick = beats([LAND, CRUSH, CRUSH + 150, POP, BACK, HOME], (i) => {
        if (i === 0) {
            for (let j = 14; j--;)
                F.spark(me.x, me.y + 8 * k, rnd(-170, 170), rnd(-160, -10), 'elec', { life: rnd(.2, .4) });
        }
        if (i === 1) {
            for (let j = 64; j--;) {
                const a = rnd(0, TAU), z = rnd(30, 330) * k;
                F.shard(me.x + Math.cos(a) * 9 * k, me.y + Math.sin(a) * 6 * k, Math.cos(a) * z, Math.sin(a) * z * .7, rnd(.8, 3.6) * k, ['#5f9bff', '#dcebff', '#142a80'], { vz: rnd(30, 240), life: rnd(.4, .9) });
            }
            for (let j = 16; j--;)
                F.puff('elec', me.x + rnd(-16, 16) * k, me.y, rnd(-90, 90), rnd(-70, 10), 5 * k, rnd(14, 28) * k, rnd(.4, .8), { a: .5 });
        }
        if (i === 2 || i === 4) {
            const p = i === 2 ? A : me;
            for (let j = 40; j--;) {
                const a = rnd(0, TAU), r = rnd(40, 110) * k, z = rnd(.14, .26);
                F.spark(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * .7, -Math.cos(a) * r / z * .9, -Math.sin(a) * r / z * .63, 'mana', { life: z, fall: 0, drag: 0 });
            }
        }
        if (i === 3) {
            burstRim(w, me, 20, 200 * k, 'elec');
        }
        if (i === 5) {
            burstRim(w, A, 18, 190 * k, 'elec');
            if (!solo)
                tw.put(.5);
        }
    });
    return { ms: END - 60, begin() {
            ready(GEM);
            if (!solo)
                tw.take();
            quake(w, POP, me, 9 * k, [me, A]);
            go(w, me, LAND - 10, END - 120, (t) => { const a = hump(t, LAND - 10, LAND + 160), b = ring(t, CRUSH, 60, 26), c = both(part(t, POP - 10, POP + 60)) * (1 - both(part(t, BACK, BACK + 220))), z = ring(t, POP + 40, 110, 36); return { y: (4 * a + 3 * b + 7 * c + 5 * z) * k, sy: 1 - .06 * a - .07 * c - .05 * z, r: 1.6 * z }; }, 110);
        }, step(t) {
            tick(t);
            void S;
            if (t > T0 && t < CRUSH) {
                const h = fall.at(t - T0), s = part(t, T0, LAND + 300), sq = part(t, CRUSH - 170, CRUSH), x = me.x + 10 * k * (s - 1), y = me.y - h, r = -.6 + 2.6 * (1 - s) + Math.sin(t / 14) * .06 * sq;
                lo.save();
                lo.translate(x + 6 * k, me.y + 11 * k);
                lo.scale(1, .4);
                F.light(lo, 0, 0, W * .7, .6 * clamp(1 - h / (170 * k)), '3, 4, 16');
                lo.restore();
                g.save();
                g.translate(x, y);
                g.rotate(r);
                g.scale(1 + .1 * sq, 1 - .3 * sq);
                put(g, GEM, -W / 2, -H / 2, W, H, 2, { ROLL: t / 260 * (1 - s) + s * 1.1, DK, LT });
                g.restore();
                F.light(g, x, y, 36 * k, .25 + .6 * sq, '110, 170, 255');
            }
            if (solo || !tw.away)
                return;
            const X = me.x - A.x, Y = me.y - A.y - 9 * k;
            const pop = (T) => { const q = part(t, T, T + 190); return q < .5 ? out(q * 2) * 1.14 : mix(1.14, 1, both(q * 2 - 1)); }, imp = (T) => 1 - inn(part(t, T, T + 170), 2.2);
            if (t < CRUSH + 190) {
                const s = imp(CRUSH + 10);
                if (s > .02)
                    tw.draw(g, { sx: s, sy: s ** 1.5, r: (1 - s) * 70, x: t > CRUSH - 200 ? Math.sin(t / 8) * 1.5 : 0 });
                if (s < .4)
                    F.light(g, A.x, A.y, 40 * k, .8 * (1 - part(t, CRUSH + 150, CRUSH + 190)), '150, 200, 255');
            }
            else if (t >= POP && t < BACK + 180) {
                const s = t < BACK ? pop(POP) : imp(BACK);
                if (s > .02)
                    tw.draw(g, { x: X, y: Y + 3 * k * hump(t, POP + 60, POP + 260), sx: s, sy: s, r: 5 + 4 * ring(t, POP + 60, 120, 40) + (t > BACK ? (1 - s) * -70 : 0) });
            }
            else if (t >= HOME - 190 && t < HOME) {
                const s = part(t, HOME - 190, HOME);
                tw.draw(g, { sx: s, sy: s, r: (1 - s) * 50 });
            }
        } };
});
export const contingency = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, l = cards(w).filter((p) => whole(w, p)), cx = v.x, cy = l.length ? l.reduce((a, p) => a + p.y, me.y) / (l.length + 1) : v.y, ang = (p) => Math.atan2(p.y - cy, p.x - cx), a0 = ang(me), turn = (p) => { const a = (ang(p) - a0) % TAU; return a <= 0 ? a + TAU : a; };
    let ringOf = l.sort((a, b) => turn(a) - turn(b));
    if (ringOf.length > 10) {
        const n = ringOf.length;
        ringOf = Array.from({ length: 10 }, (_, i) => ringOf[Math.floor(i * n / 10)]);
    }
    const chain = [...ringOf, me], DT = Math.min(125, 1050 / Math.max(1, chain.length - 1)), T0 = 420, HITME = T0 + DT * (chain.length - 1), RW = HITME + 520, RDT = DT * .5, END = Math.max(3100, RW + chain.length * RDT + 900), first = chain[0];
    const rows = chain.map((p, i) => { const q = chain[i + 1] || p, d = Math.hypot(q.x - p.x, q.y - p.y) || 1, [rx, ry] = reach(p, q, 7), L = Math.hypot(rx, ry), s = Math.min(1, 20 * k / (L || 1)); return { p, T: T0 + i * DT, U: RW + (chain.length - 1 - i) * RDT, x: rx * s || (q.x - p.x) / d * 6 * k, y: ry * s || (q.y - p.y) / d * 6 * k, r: (q.x >= p.x ? 1 : -1) * 11, q }; });
    const cock = (t) => both(part(t, RW + chain.length * RDT, RW + chain.length * RDT + 260)) * (1 - both(part(t, END - 420, END - 140)));
    const tick = beats([...rows.map((o) => o.T + DT), RW], (i) => { if (i === rows.length)
        return; const o = rows[i], x = mix(o.p.x + o.x, o.q.x, .5), y = mix(o.p.y + o.y, o.q.y, .5); if (o.p.el === me.el) {
        for (let j = 50; j--;) {
            const a = rnd(0, TAU), z = rnd(80, 380);
            F.spark(me.x + Math.cos(a) * me.w * .4, me.y + Math.sin(a) * me.h * .4, Math.cos(a) * z, Math.sin(a) * z * .8, 'mana', { life: rnd(.3, .7) });
        }
        return;
    } for (let j = 5; j--;)
        F.puff('dust', x, y, rnd(-70, 70), rnd(-70, 30), 4 * k, rnd(9, 18) * k, rnd(.25, .45), { a: .6 }); for (let j = 6; j--;)
        F.spark(x, y, rnd(-130, 130), rnd(-130, 60), 'mana', { life: rnd(.15, .35) }); });
    return { ms: END - 60, begin() {
            press(S, me.el, .6);
            for (const o of rows) {
                const mine = o.p.el === me.el, one = o.p.el === first.el;
                go(w, o.p, 300, END - 80, (t) => { const f = inn(part(t, o.T, o.T + DT), 1.7), b = both(part(t, o.U, o.U + RDT + 70)), q = f * (1 - b); if (mine) {
                    const h = f * (1 - both(part(t, RW, RW + 160))), z = ring(t, HITME + DT, 110, 34);
                    return { y: -6 * k * h, r: 3 * z * (t > HITME ? 1 : 0), sx: 1 + .05 * h + .03 * z * h, sy: 1 + .08 * h + .05 * z * h };
                } const c = one ? cock(t) : 0, z = t < o.U ? ring(t, o.T + DT, 60, 24) * .18 : ring(t, o.U + RDT + 70, 80, 28) * -.2; return { x: o.x * (q - .35 * c) + Math.sin(t / 10) * 1.1 * c, y: o.y * (q - .35 * c), r: o.r * (q + z * (q > 0 || b >= 1 ? 1 : 0) - .42 * c) + Math.sin(t / 13) * .7 * c, sx: 1 - .1 * q, sy: 1 - .1 * q }; }, 150);
            }
        }, step(t) {
            tick(t);
            const lit = both(part(t, HITME, HITME + 160)) * (1 - both(part(t, RW + 40, RW + 260)));
            if (lit > 0) {
                F.light(lo, me.x, me.y, me.w, .7 * lit, '120, 220, 255');
                on(g, me, { y: -6 * k * lit, sx: 1 + .05 * lit, sy: 1 + .08 * lit }, () => { g.strokeStyle = `rgba(190, 244, 255, ${.9 * lit})`; g.lineWidth = 2.2; g.beginPath(); g.roundRect(-me.w / 2, -me.h / 2, me.w, me.h, 10); g.stroke(); });
            }
            if (t > RW && t < RW + chain.length * RDT) {
                const o = rows[clamp(Math.floor(chain.length - 1 - (t - RW) / RDT), 0, chain.length - 1)];
                for (let i = times(3); i--;) {
                    const a = rnd(0, TAU), r = rnd(20, 50) * k;
                    F.spark(o.p.x + Math.cos(a) * r, o.p.y + Math.sin(a) * r, -Math.cos(a) * r * 5, -Math.sin(a) * r * 5, 'mana', { life: .18, fall: 0, drag: 0 });
                }
            }
            const c = cock(t);
            if (c > 0) {
                F.light(lo, first.x, first.y, first.w * .8, .45 * c, '120, 220, 255');
                if (often(.5 * c))
                    F.spark(first.x + rnd(-.5, .5) * first.w, first.t + rnd(0, first.h), rnd(-20, 20), rnd(-50, -10), 'mana', { life: rnd(.25, .5), fall: -20 });
            }
        } };
});
