// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/redo4.js
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { put } from '../lens.js';
import { foe } from '../holds/first.js';
import { timed } from './circle1-draw.js';
import { burst, css, hump, rest, ride } from './paladin-draw.js';
import { DROP, ready } from './redo3-lens.js';
import { COMET, VENOM, WASH, WOUND } from './redo4-lens.js';
export const layHands = timed((w) => {
    var _a;
    const { S, F, hi: g, me, k } = w, far = ((_a = w.opts) === null || _a === void 0 ? void 0 : _a.self) === false, p = far ? foe(w, 130) : me, T0 = far ? 330 : 0, CRACK = T0 + 60, PUSH = [T0 + 430, T0 + 860], POUR = [T0 + 560, T0 + 1500], WHOLE = POUR[1], SOAK = [WHOLE + 340, WHOLE + 1000], END = WHOLE + 1120, SD = rnd(1, 40);
    let split = false, whole = false, n = 0;
    const low = (t) => (3 * out(part(t, CRACK, CRACK + 120)) + PUSH.reduce((s, a) => s + 3.4 * hump(t, a, a + 460), 0)) * (1 - both(part(t, WHOLE - 60, WHOLE + 200))) - 5 * hump(t, WHOLE + 40, SOAK[1]);
    ready(WOUND);
    return { ms: END - 30, begin() {
            if (far)
                press(S, me.el, .5);
            ride(w, p.el, 0, END, (t) => { const ill = part(t, CRACK, CRACK + 100) * (1 - both(part(t, POUR[0], WHOLE))), j = Math.exp(-Math.max(0, t - CRACK) / 90) * part(t, CRACK - 1, CRACK), b = hump(t, WHOLE + 40, SOAK[1]); return { transform: css(Math.sin(t / 13) * 3 * j, low(t), 0, 1 + .03 * b), filter: `brightness(${(1 - .24 * ill + .26 * b).toFixed(2)}) saturate(${(1 - .5 * ill).toFixed(2)})` }; }, 70);
        }, step(t) {
            if (t >= END)
                return;
            if (far && t < T0 + 60) {
                const q = inn(part(t, 40, T0), 1.4), dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 1, a = 190 * k, x = mix(me.x, p.x, q), y = mix(me.y, p.y, q);
                if (q > 0) {
                    g.save();
                    g.globalCompositeOperation = 'lighter';
                    put(g, COMET, x - a / 2, y - a / 2, a, a, 1.2, { C: [a / 2, a / 2], V: [dx / d, dy / d], COL: [1, .68, .28], r: 9 * k, LEN: 80 * k * part(t, 40, 160), PW: .9 * (1 - part(t, T0, T0 + 60)), t: t / 1000, S: 1 });
                    g.restore();
                }
            }
            if (t < CRACK)
                return;
            if (!split) {
                split = true;
                for (let i = 14; i--;)
                    F.spark(p.l + rnd(.1, .9) * p.w, p.y, rnd(-60, 60), rnd(-150, 20), 'fire', { life: rnd(.2, .45), fall: 420 });
                shove(S, p, { push: 4, far: 90 * k, list: rest(w, p) });
            }
            const fill = both(part(t, POUR[0], POUR[1])) * .5 + part(t, POUR[0], POUR[1]) * .5, soak = part(t, SOAK[0], SOAK[1]), y = p.t + low(t);
            const heat = part(t, PUSH[0], PUSH[0] + 240) * (1 - part(t, SOAK[0], END));
            for (const m of [-1, 1])
                F.light(g, p.x + m * p.w * .5 * (1 - fill), p.y, 58 * k, .42 * heat, '255, 196, 110');
            put(g, WOUND, p.l, y, p.w, p.h, Math.min(2, S.k), { OPEN: out(part(t, CRACK, CRACK + 170), 2.4), FILL: fill, SOAK: soak, SD, t: t / 1000 });
            if (n < 2 && t >= PUSH[n]) {
                n++;
                shove(S, p, { push: 2.6, far: 80 * k, list: rest(w, p) });
            }
            if (fill > .02 && fill < 1 && Math.random() < .5)
                for (const m of [-1, 1])
                    F.spark(p.x + m * p.w * .5 * (1 - fill), p.y + rnd(-4, 4), rnd(-24, 24), rnd(-120, -40), 'rad', { fall: 160, life: rnd(.3, .6) });
            if (!whole && t >= WHOLE - 40) {
                whole = true;
                burst(w, p.x, p.y, 22, 'rad', 230);
                shove(S, p, { push: 6, far: 130 * k, list: rest(w, p) });
            }
            const q = part(t, WHOLE - 40, WHOLE + 380);
            if (q > 0 && q < 1)
                F.light(g, p.x, p.y, mix(50, 150, out(q)) * k, .6 * (1 - q), '255, 224, 150');
            if (soak > 0 && soak < 1)
                F.light(g, p.x, p.y, p.w * .75, .3 * Math.sin(soak * Math.PI), '255, 206, 130');
        } };
});
export const drawPoison = timed((w) => {
    var _a;
    const { S, F, hi: g, view: v, k } = w, p = ((_a = w.opts) === null || _a === void 0 ? void 0 : _a.self) === false ? foe(w, 130) : w.me, PULL = [560, 1420], SNAP = 1480, HANG = 1740, LIT = [1720, 2200], BURST = 2330, END = 2900, r = 17 * k, px = p.w * .56, X = p.l + px, up = clamp(p.t - v.t - r * 1.2, 16 * k, 52 * k), bw = 170 * k, bh = up + p.h + r * 3, B = new Float32Array(40);
    let torn = false, gone = false;
    ready(VENOM, DROP);
    return { ms: END - 30, begin() { ride(w, p.el, 0, END, (t) => { const ill = part(t, 0, 380) * (1 - both(part(t, PULL[0] + 200, PULL[1]))), rec = t < SNAP ? 0 : Math.exp(-(t - SNAP) / 150) * Math.cos((t - SNAP) / 46), b = hump(t, BURST, END), draw = hump(t, PULL[0], SNAP); return { transform: css(Math.sin(t / 17) * 1.5 * ill, -3 * draw + 5 * rec - 3 * b, 0, 1 + .035 * b), filter: `brightness(${(1 - .2 * ill + .32 * b).toFixed(2)}) saturate(${(1 - .5 * ill).toFixed(2)})` }; }, 70); }, step(t) {
            if (t >= END)
                return;
            const T = t / 1000, pull = both(part(t, PULL[0], PULL[1]));
            if (t < PULL[1] + 60)
                put(g, VENOM, p.l, p.t, p.w, p.h, Math.min(2, S.k), { PULL: [px, 0], BAD: out(part(t, 20, 480), 1.4), OUT: pull, t: T });
            if (t < 520 && Math.random() < .3)
                F.puff('poi', p.l + rnd(.1, .9) * p.w, p.t + 6, rnd(-12, 12), rnd(-34, -10), 3 * k, rnd(8, 13) * k, rnd(.4, .7), { a: .4 });
            B.fill(0);
            let n = 0;
            const y0 = up + r * 1.6, by = p.t - y0, bx = X - bw / 2, add = (x, y, a, b) => { if (n < 10 && a > .7 && b > .7)
                B.set([x - bx, y - by, a, b], n++ * 4); };
            const glow = both(part(t, LIT[0], LIT[1])), swell = glow * .28 + .1 * Math.sin(t / 38) * part(t, LIT[1] - 120, BURST), over = inn(part(t, BURST - 90, BURST), 2);
            let y = p.t, R = r * Math.sqrt(pull);
            if (t < BURST && pull > .04) {
                const rec = t < SNAP ? 0 : Math.exp(-(t - SNAP) / 200) * Math.cos((t - SNAP) / 55), h = t < SNAP ? mix(.05, .62, inn(pull, 1.6)) : mix(.62, 1, out(part(t, SNAP, HANG), 2.2));
                y = p.t - up * h + Math.sin(t / 240) * 2 * k * part(t, HANG, HANG + 200);
                const st = 1 + .2 * rec;
                R *= 1 + swell + .5 * over;
                add(X, y, R / Math.sqrt(st), R * st);
                if (t < SNAP) {
                    const q = 1 - inn(pull, 2);
                    add(X, p.t + 2, mix(5, 26, pull * (1 - pull) * 4) * k, 5 * k * q + 1.5);
                    add(X, mix(p.t, y, .5), mix(1.8 * k, R * .7, q), Math.max(3, (p.t - y) * .55));
                }
                put(g, DROP, bx, by, bw, bh, Math.min(S.k, 1.6), { B, K: 9 * k, GLOW: glow, t: T, AL: 1 - over * .5, BAD: 1 });
                F.light(g, X, y, 80 * k * (1 + swell), .42 * glow, '255, 222, 140');
            }
            if (!torn && t >= SNAP) {
                torn = true;
                shove(S, p, { push: 4, far: 90 * k, list: rest(w, p) });
                for (let i = 7; i--;)
                    F.dot('d', X, p.t, rnd(-70, 70), rnd(-120, -30), { c: ['#dff59a', '#7fa52a'], r: rnd(1.2, 2.4) * k, fall: 620, life: rnd(.3, .5) });
            }
            if (!gone && t >= BURST) {
                gone = true;
                burst(w, X, p.t - up, 34, 'rad', 260);
                shove(S, { x: X, y: p.t - up }, { push: 6, far: 130 * k, list: rest(w) });
                for (let i = 16; i--;)
                    F.spark(X + rnd(-.4, .4) * p.w, p.t, rnd(-14, 14), rnd(-30, 60), 'rad', { fall: 60, life: rnd(.4, .8) });
            }
            const q = part(t, BURST, BURST + 460);
            if (q > 0 && q < 1) {
                F.light(g, X, p.t - up, mix(40, 170, out(q)) * k, .75 * (1 - q), '255, 230, 160');
                F.light(g, p.x, p.y, p.w * .7, .3 * (1 - q), '255, 222, 150');
            }
        } };
});
export const wipeClean = timed((w) => {
    const { S, F, hi: g, me: p, k } = w, GROW = [40, 620], ROLL = [820, 1780], END = 2650, padX = 22 * k, padY = 18 * k, W = p.w + padX * 2, H = p.h + padY * 2, X = (t) => mix(-26 * k, W + 24 * k, both(part(t, ROLL[0], ROLL[1])) * .6 + part(t, ROLL[0], ROLL[1]) * .4);
    let off = false;
    ready(WASH);
    return { ms: END - 30, begin() { ride(w, p.el, 0, END, (t) => { const tied = both(part(t, GROW[0], GROW[1])) * (1 - both(part(t, ROLL[0] + 160, ROLL[1]))), roll = hump(t, ROLL[0], ROLL[1] + 80), b = hump(t, ROLL[1], END); return { transform: css(Math.sin(t / 150) * 1.6 * tied + 3.2 * roll, 0, .7 * roll, 1 - .045 * tied + .035 * b, 1 - .09 * tied + .05 * b), filter: `brightness(${(1 - .3 * tied + .34 * b).toFixed(2)})` }; }, 70); }, step(t) {
            if (t >= END)
                return;
            const x = X(t), at = p.l - padX + x;
            put(g, WASH, p.l - padX, p.t - padY, W, H, Math.min(2, S.k), { X: x, ON: part(t, GROW[0], GROW[1]) * (t < ROLL[1] ? 1 : 0), WET: 1 - both(part(t, ROLL[1] + 60, END - 120)), t: t / 1000, T: [padX, padY, p.w, p.h] });
            if (t > ROLL[0] && t < ROLL[1]) {
                F.light(g, at, p.y, 46 * k, .22, '160, 226, 255');
                if (at > p.l)
                    for (let i = 2; i--;)
                        if (Math.random() < .55)
                            F.dot('d', at + 8 * k, p.y + rnd(-.5, .5) * p.h, rnd(30, 170), rnd(-170, -20), { c: Math.random() < .5 ? ['#eafcff', '#7cc4e2'] : ['#d9b6ff', '#6a3aa8'], r: rnd(1, 2.5) * k, fall: 620, life: rnd(.3, .55) });
            }
            if (!off && t >= ROLL[1] - 90) {
                off = true;
                const ex = p.l + p.w;
                for (let i = 26; i--;) {
                    const l = i % 5 < 3;
                    F.dot('d', ex + rnd(-6, 8), p.y + rnd(-.5, .5) * p.h, rnd(20, 260) * k, rnd(-230, 40) * k, { c: l ? ['#c79bff', '#5a2c96'] : ['#eafcff', '#7cc4e2'], r: rnd(1.4, l ? 4.2 : 3) * k, fall: 760, life: rnd(.4, .8) });
                }
                shove(S, { x: ex - 20, y: p.y }, { push: 7, far: 120 * k, list: rest(w) });
            }
            const q = part(t, ROLL[1], ROLL[1] + 560);
            if (q > 0 && q < 1)
                F.light(g, p.x, p.y, p.w * .72, .34 * Math.sin(q * Math.PI), '214, 242, 255');
        } };
});
