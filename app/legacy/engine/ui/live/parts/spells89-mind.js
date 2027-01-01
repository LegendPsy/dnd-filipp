// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells89-mind.js
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { often, timed, times } from './circle1-draw.js';
import { twin } from './spells5a-kit.js';
import { cards, dust, go, near, rest, tone } from './spells3a-kit.js';
import { clear } from './redo2.js';
import { ready } from './redo2-rolls.js';
import { chips, crowd, hold, once, ring, smoke, spray, TAU } from './spells6a-kit.js';
import { crumbs, drain, field, reach, rects } from './spells78-kit.js';
import { ease, gather, solid, split } from './spells89-kit.js';
import { DREAD, SPRING } from './spells89-lens.js';
import { AGED, VITAL } from './spells89-lens2.js';
import { skin } from './spells89-self.js';
export const healWord = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, END = 3500, p = solid(w, 150 * k), tw = twin(w, p), cut = split(p, Math.max(4, Math.round(p.w / 34)), 2, 5), SAY = 1020, GOLD = [1160, 1980], JOIN = [1640, 2240], JUMP = [2340, 2760], one = once(), solo = p.el === me.el;
    return { ms: END, begin() { tw.take(); if (!solo)
            go(w, me, 300, SAY + 460, (t) => { const u = ease(t, 300, SAY - 40) * (1 - part(t, SAY - 40, SAY + 30)), b = Math.max(0, ring(t - SAY, 150, 46)); return { sx: 1 - .05 * u + .06 * b, sy: 1 - .12 * u + .12 * b }; }, 40); tone(w, me, 300, SAY + 900, 'brightness(1.5) sepia(.4)', .5, .6); }, step(t) {
            const f = out(part(t, 40, 320), 2), jn = both(part(t, JOIN[0], JOIN[1])), z = f * (1 - jn), run = part(t, GOLD[0], GOLD[1]), j = part(t, JUMP[0], JUMP[1]), up = Math.sin(j * Math.PI), glow = hold(t, GOLD[0], GOLD[0] + 300, JUMP[1] - 200, JUMP[1] + 260), shake = Math.sin(t / 14) * 3 * k * hold(t, JUMP[1], JUMP[1] + 40, JUMP[1] + 160, JUMP[1] + 320), down = 7 * k * (1 - ease(t, JUMP[0] - 60, JUMP[0] + 60)) * f, c = { x: p.x + shake, y: p.y + down - 24 * k * up }, sick = 1 - ease(t, GOLD[0], JOIN[1]);
            if (tw.away) {
                const pos = (s) => [s.x * .16 * z + (s.a - .5) * 9 * k * z, (s.b - .3) * 13 * k * z, (s.c - .5) * .5 * z, 1, 1];
                cut.draw(g, c, tw.pic, pos, sick > .01 ? () => `rgba(38, 34, 46, ${(.56 * sick * f).toFixed(2)})` : undefined, .28 * z);
                if (run > 0 && glow > 0) {
                    const al = glow * (1 - part(t, JUMP[0], JUMP[1]));
                    g.save();
                    g.globalCompositeOperation = 'lighter';
                    cut.lines(g, c, run, `rgba(255, 168, 50, ${(.42 * al).toFixed(2)})`, 7 * k);
                    g.restore();
                    cut.lines(g, c, run, `rgba(255, 210, 110, ${al.toFixed(2)})`, 2.6 * k);
                    cut.lines(g, c, run, `rgba(255, 250, 226, ${al.toFixed(2)})`, 1 * k);
                }
            }
            F.light(lo, p.x, p.y, p.w * .9, .6 * glow, '255, 206, 120');
            F.light(g, me.x, me.y, 52 * k, .8 * ease(t, 380, SAY) * (1 - part(t, SAY, SAY + 220)), '255, 232, 180');
            if (t > SAY && t < GOLD[0] + 420)
                for (let i = times(3); i--;) {
                    const l = rnd(.24, .4);
                    F.dot('s', me.x + rnd(-14, 14), me.y, (p.x + rnd(-.45, .45) * p.w - me.x) / l, (p.y - me.y) / l, { ramp: [[.4, '#fffbe6'], [1, '#ffb84a']], r: rnd(.9, 2) * k, life: l, fall: 0, drag: 0, len: .012 });
                }
            if (run > .05 && run < 1 && often(1.6)) {
                const [A, B] = cut.edges[Math.floor(rnd(0, cut.edges.length))];
                F.dot('s', c.x + (A[0] + B[0]) / 2, c.y + (A[1] + B[1]) / 2, rnd(-10, 10), rnd(-50, -14), { ramp: [[.4, '#fff4cf'], [1, '#ffb347']], r: rnd(.8, 1.7) * k, life: rnd(.4, .7), fall: 60 });
            }
            one('brk', t >= 40, () => { chips(F, p.x, p.y, 10, 170 * k, ['#cfc8e6', '#6c6488', ''], 3 * k); dust(w, p.x, p.t + p.h, p.w * .5, 10); });
            one('say', t >= SAY, () => spray(F, me.x, me.y, 0, Math.PI, 16, 230 * k, 'gold', { fall: 0 }));
            one('jump', t >= JUMP[0], () => { spray(F, p.x, p.t + p.h, -Math.PI / 2, 1.1, 24, 300 * k, 'gold'); });
            one('land', t >= JUMP[1], () => { dust(w, p.x, p.t + p.h, p.w * .5, 12); chips(F, p.x, p.y, 16, 250 * k, ['#ffe9a8', '#c8a050', ''], 2.6 * k); shove(S, p, { push: 7, far: 150 * k, list: rest(w, p) }); });
            one('end', t >= JUMP[1] + 360, () => tw.put(.3));
        } };
});
export const trueResurrection = timed((w) => {
    const { F, lo, hi: g, me, view: v, k } = w, END = 4000, tw = twin(w, me), one = once(), DROP = 960, BEAT = [1000, 1660, 2280], ALL = 2760, full = Math.hypot(me.w / 2, me.h) + 60, side = crowd(w, 8, 340);
    let bits = null;
    return { ms: END, begin() { ready(VITAL); tw.take(); bits = crumbs(tw.pic, me, 210); side.forEach((p) => { const d = Math.hypot(p.x - me.x, p.y - me.y) || 1; go(w, p, BEAT[0], END, (t) => { let z = 0; BEAT.forEach((T, i) => { z += (.5 + .3 * i) * Math.sin(part(t, T + d * .5, T + d * .5 + 260) * Math.PI); }); z += 1.7 * Math.sin(part(t, ALL + d * .4, ALL + d * .4 + 320) * Math.PI); return { x: (p.x - me.x) / d * 7 * k * z, y: (p.y - me.y) / d * 6 * k * z }; }, 100); tone(w, p, 200, ALL + 300, 'brightness(.62) saturate(.6)', .15, .8); }); }, step(t) {
            if (t < DROP + 60 && bits)
                bits.draw(g, me, (b) => { const u = part(t, 60 + (b.x / me.w + .5) * 380 + b.a * 160, 60 + (b.x / me.w + .5) * 380 + b.a * 160 + 460), e = inn(u, 1.6); return [b.x + 74 * k * e * (.6 + b.b), b.y - 30 * k * e * b.c, e * 3 * (b.a - .5), 1 - .6 * e, (1 - u) * (1 - .3 * part(t, 0, 200))]; });
            const drop = part(t, 560, DROP);
            if (drop > 0 && drop < 1) {
                const y = mix(v.t - 10, me.y, inn(drop, 1.7));
                F.light(g, me.x, y, 17 * k, 1, '255, 236, 190');
                F.dot('s', me.x, y, 0, 60, { ramp: [[.4, '#ffffff'], [1, '#ffcf7a']], r: 1.6 * k, life: .3, fall: 0 });
            }
            const bt = BEAT.reduce((s, T) => Math.max(s, t >= T ? Math.exp(-(t - T) / 260) : 0), 0), i = BEAT.reduce((a, T, j) => (t >= T ? j : a), -1), wave = i < 0 ? 0 : part(t, BEAT[i], BEAT[i] + 560), rad = i < 0 ? 4 : full * mix([0, .3, .66][i], [.3, .66, 1.15][i], out(wave, 2)), al = 1 - ease(t, ALL, ALL + 300), pop = 1 + .045 * bt;
            if (t > DROP && al > 0) {
                skin(g, me, { sx: pop, sy: pop }, VITAL, { RAD: rad, BEAT: wave, FLESH: ease(t, BEAT[1], BEAT[2] + 300), AL: al, t: t / 1000 }, 3, 1.6);
                F.light(lo, me.x, me.y, me.w * (.45 + .4 * bt), (.25 + .55 * bt) * al, '255, 130, 80');
            }
            if (tw.away && t > BEAT[2])
                tw.draw(g, { sx: pop, sy: pop }, ease(t, BEAT[2] + 200, ALL + 160));
            BEAT.forEach((T, j) => one(j, t >= T, () => { spray(F, me.x, me.y, 0, Math.PI, 14 + j * 8, (190 + 70 * j) * k, 'gold', { fall: 30, ramp: [[.4, '#fff0cc'], [1, '#ff8a4a']] }); }));
            one('all', t >= ALL, () => { spray(F, me.x, me.y, 0, Math.PI, 54, 420 * k, 'gold', { fall: 30, life: .7 }); smoke(F, 'rad', me.x, me.y, 0, Math.PI, 10, 170 * k, 26 * k, { a: .4 }); });
            one('put', t >= ALL + 320, () => tw.put(.8));
            F.light(lo, me.x, me.y, me.w * 1.3, .7 * hold(t, ALL - 40, ALL + 80, ALL + 200, END - 100), '255, 226, 160');
        } };
});
export const weird = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, ms = 3500, q = clear(v.w, v.h, 260000), all = crowd(w, 14, 480).filter((p) => p.t - v.t > 30 * k), some = all.reduce((a, p) => (a.length < 8 && a.every((q) => Math.abs(q.x - p.x) > (q.w + p.w) * .42 || Math.abs(q.y - p.y) > p.h * 3.4) ? [...a, p] : a), []), T = new Float32Array(40), L = new Float32Array(32), one = once(), UP = 480, LOOM = 1500, OFF = [2960, 3440];
    some.forEach((p, i) => T.set([p.l - v.l, p.t - v.t, p.w, p.h], i * 4));
    const at = some.map((_, i) => UP + i * 110);
    return { ms, begin() { ready(DREAD); press(S, me.el, .6); some.forEach((p, i) => { const s = i % 2 ? 1 : -1; go(w, p, at[i], ms, (t) => { const z = ease(t, at[i] + 200, LOOM + i * 40) * (1 - ease(t, OFF[0], OFF[1])), j = Math.exp(-((t + i * 90) % 520) / 200) * z; return { x: Math.sin(t / 11 + i * 2) * 2.6 * k * j, y: 7 * k * z + Math.cos(t / 9 + i) * 1.6 * k * j, r: s * 2.4 * z + Math.sin(t / 13) * j, sx: 1 - .1 * z, sy: 1 - .2 * z }; }, 160); tone(w, p, at[i], ms, 'grayscale(.7) brightness(.6)', .35, .84); }); }, step(t, o) {
            const dk = hold(t, 40, 620, OFF[0], OFF[1]);
            some.forEach((_, i) => { const u = out(part(t, at[i], at[i] + 900), 1.8), l = ease(t, LOOM + i * 40, LOOM + 700 + i * 40), b = inn(part(t, OFF[0] + i * 20, OFF[1]), 1.6); L.set([u * (1.5 + .5 * l) * (1 - b), (i % 2 ? -1 : 1) * (.12 + .5 * l), 0, i + 1], i * 4); });
            if (dk > .01)
                field(w, g, DREAD, q(t), { T, G: L, t: t / 1000, DK: dk, C: [me.x - v.l, me.y - v.t] });
            F.light(g, me.x, me.y, me.w * .7, .22 * dk, '190, 110, 255');
            if (t > LOOM && t < OFF[0])
                for (let i = times(1); i--;) {
                    const p = some[Math.floor(rnd(0, some.length))];
                    if (p)
                        F.puff('necro', p.x + rnd(-.5, .5) * p.w, p.t - rnd(0, 40) * k, rnd(-16, 16), rnd(-30, 10), 6 * k, rnd(14, 24) * k, .7, { a: .3 });
                }
            some.forEach((p, i) => one(i, t >= at[i], () => { for (let j = 6; j--;)
                F.puff('necro', p.x + rnd(-.5, .5) * p.w, p.t + p.h, rnd(-60, 60), rnd(-20, 10), 6 * k, rnd(14, 26) * k, .5, { a: .5 }); }));
            drain(w, o, me.x, me.y, me.w * .8, me.h, '#a86adf', 3);
        } };
});
export const massHeal = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k, f } = w, END = 3900, q = clear(v.w, v.h, 280000), T = rects(w), far = reach(w, me) + 70, GO = [260, 1560], OFF = [2980, 3760], one = once(), all = cards(w), RAD = (t) => mix(me.w * .3, far, both(part(t, GO[0], GO[1])) ** .9), hit = all.map((p) => { const d = Math.hypot(p.x - me.x, p.y - me.y); let D = GO[0]; while (D < GO[1] && RAD(D) < d - p.h * .3)
        D += 16; return D; });
    return { ms: END, begin() {
            ready(SPRING);
            go(w, me, 40, END, (t) => ({ y: -10 * k * hold(t, 60, GO[0], GO[0] + 200, GO[0] + 700) - 4 * k * hold(t, GO[0] + 700, GO[0] + 900, OFF[0], OFF[1]) * (1 + Math.sin(t / 260)), sy: 1 + .05 * hold(t, 60, GO[0], GO[0] + 100, GO[0] + 400) }), 100);
            all.forEach((p, i) => { const D = hit[i], d = Math.hypot(p.x - me.x, p.y - me.y) || 1; S.move(p.el, [{ filter: 'grayscale(.7) brightness(.7)', offset: 0 }, { filter: 'grayscale(.7) brightness(.7)', offset: D / END }, { filter: 'brightness(1.4) sepia(.25)', offset: Math.min(.95, (D + 460) / END) }, { filter: 'none', offset: 1 }], { duration: END }); go(w, p, 0, END, (t) => { const s = ease(t, 0, 240) * (1 - ease(t, D, D + 420)), z = ease(t, D, D + 380) * (1 - ease(t, OFF[0], OFF[1])), b = Math.exp(-Math.max(0, t - D) / 420) * (t > D ? 1 : 0), ph = t / 330 - d * .012; return { x: (p.x - me.x) / d * 12 * k * b * Math.sin(Math.min(1.57, (t - D) / 80)), y: 6 * k * s - 6 * k * z + Math.sin(ph) * 3.4 * k * z, r: Math.cos(ph + i) * (1.6 + 2.6 * b) * z + (i % 2 ? 2 : -2) * s }; }, 130); });
        }, step(t) {
            const dp = hold(t, GO[0] - 60, GO[0] + 200, OFF[0], OFF[1]);
            if (dp > .01)
                field(w, g, SPRING, q(t), { T, C: [me.x - v.l, me.y - v.t], RAD: RAD(t), DEEP: dp, t: t / 1000 });
            F.light(lo, me.x, me.y, me.w, .5 * dp, '255, 214, 120');
            one('go', t >= GO[0], () => { spray(F, me.x, me.y, -Math.PI / 2, 1.4, 46, 420 * k, 'gold', { fall: 520, life: .8 }); press(S, me.el, .5); });
            if (t > GO[0] && t < GO[0] + 760)
                for (let i = times(3); i--;)
                    F.dot('d', me.x + rnd(-.3, .3) * me.w, me.t + 4, rnd(-110, 110) * k, rnd(-290, -130) * k, { c: ['#fff0b8', '#f0a83a'], r: rnd(1, 2.6) * k, life: .75, fall: 640 });
            all.forEach((p, i) => one(i, t >= hit[i], () => { const a = Math.atan2(p.y - me.y, p.x - me.x); spray(F, p.x - Math.cos(a) * p.w * .4, p.y - Math.sin(a) * p.h * .5, a + Math.PI, 1.1, 9, 170 * k, 'gold', { fall: 300 }); }));
            if (often(.9 * dp * f))
                F.spark(v.l + rnd(0, v.w), v.t + rnd(0, v.h), rnd(-6, 6), rnd(-44, -14) * k, 'gold', { fall: -8, life: rnd(.6, 1.2), len: .002, r: rnd(.6, 1.5) });
        } };
});
export const timeRavage = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, END = 4100, p = solid(w, 160 * k), tw = twin(w, p), one = once(), RUN = [160, 2500], HOLD = 2900, BACK = [2900, 3760], R = clamp(Math.min(v.w * .36, v.h * .24), 96, 170 * k);
    let bits = null;
    const year = (t) => (t < BACK[0] ? inn(part(t, RUN[0], RUN[1]), 2.3) : 1 - both(part(t, BACK[0], BACK[1]))), spin = (t) => -2.2 + year(t) * TAU * 7;
    return { ms: END, begin() { ready(AGED); press(S, me.el, .5); tw.take(); bits = crumbs(tw.pic, p, 260); for (const c of near(w, p, 9))
            S.move(c.el, [{ filter: 'none' }, { filter: 'brightness(.7) saturate(.6)', offset: .16 }, { filter: 'brightness(.7) saturate(.6)', offset: .84 }, { filter: 'none' }], { duration: END }); }, step(t) {
            const y = year(t), a = spin(t), vis = hold(t, 60, 420, BACK[1] - 80, END - 120), fast = clamp(Math.abs(spin(t + 16) - a) * 1.6), X = p.x + Math.cos(a) * R, Y = p.y + Math.sin(a) * R * .62, night = .5 - .5 * Math.sin(a + .4);
            if (vis > .01) {
                const n = 1 + Math.round(fast * 5), da = spin(t + 16) - a;
                for (let i = n; i--;) {
                    const b = a - da * i / n + Math.PI, dx = Math.cos(b) * p.w * .42, dy = Math.sin(b) * p.h * 1.15;
                    lo.save();
                    lo.globalAlpha = .5 * vis / n * (i ? 1 : 1.3);
                    lo.fillStyle = '#07050c';
                    lo.beginPath();
                    for (const [x1, y1] of hull(p, dx, dy))
                        lo.lineTo(x1, y1);
                    lo.closePath();
                    lo.fill();
                    lo.restore();
                    g.save();
                    g.globalAlpha = .34 * vis / n;
                    g.fillStyle = '#07050c';
                    g.beginPath();
                    for (const [x1, y1] of hull(p, dx, dy))
                        g.lineTo(x1, y1);
                    g.closePath();
                    g.rect(p.l + p.w, p.t, -p.w, p.h);
                    g.fill('evenodd');
                    g.restore();
                    F.light(g, p.x + Math.cos(b + Math.PI) * R, p.y + Math.sin(b + Math.PI) * R * .62, 34 * k, vis * (.95 / n + .1), '255, 224, 150');
                }
                F.light(lo, X, Y, R * 1.6, .4 * vis, '255, 206, 130');
            }
            const eat = part(y, .5, 1);
            if (tw.away && bits) {
                bits.draw(g, p, (b) => { const ed = Math.min(p.w / 2 - Math.abs(b.x), p.h / 2 - Math.abs(b.y)) / (p.h * .5), top = 1.15 - clamp(ed * 1.4) - .25 * b.a, u = clamp((eat - (1 - top) * .95) * 3.2), e = inn(u, 1.4); return u <= 0 ? [b.x, b.y, 0, 1, 1] : [b.x + (b.b - .4) * 34 * k * e, b.y + 46 * k * e * (.5 + b.c), (b.a - .5) * 4 * e, 1 - .5 * e, 1 - e]; });
                g.save();
                g.globalCompositeOperation = 'source-over';
                if (y > .01) {
                    const cl = 1 - .9 * part(eat, .15, .9);
                    skin(g, { ...p, w: p.w * mix(1, .86, 1 - cl), h: p.h * mix(1, .74, 1 - cl) }, {}, AGED, { A: y, t: t / 1000 }, 3, 1.7);
                }
                if (night > 0) {
                    g.globalAlpha = .4 * night * vis * (1 - .4 * fast);
                    g.fillStyle = '#0a0a20';
                    g.beginPath();
                    g.roundRect(p.l, p.t, p.w, p.h, 9);
                    g.fill();
                }
                g.restore();
            }
            if (y > .45 && t < HOLD)
                for (let i = times(1.8 * y); i--;)
                    F.dot('s', p.x + rnd(-.5, .5) * p.w, p.t + p.h * rnd(.4, 1), rnd(-10, 26), rnd(10, 50), { ramp: [[.5, '#b98d5e'], [1, '#6b5440']], r: rnd(.8, 2) * k, life: rnd(.5, .9), fall: 260 });
            if (t > BACK[0] && t < BACK[1])
                gather(w, p.x, p.y, times(1.8), 90 * k, 'gold');
            one('old', t >= RUN[1], () => { dust(w, p.x, p.t + p.h, p.w * .5, 14); chips(F, p.x, p.t + p.h, 9, 90 * k, ['#8d6a48', '#4e3a2a', ''], 4 * k); });
            one('put', t >= BACK[1] + 40, () => { tw.put(.6); spray(F, p.x, p.y, 0, Math.PI, 16, 190 * k, 'gold', { fall: 20 }); });
        } };
});
function hull(p, dx, dy) { const l = p.l + 3, r = p.l + p.w - 3, t = p.t + 3, b = p.t + p.h - 3, X = dx > 0, Y = dy > 0; return X === Y ? (X ? [[r, t], [r + dx, t + dy], [r + dx, b + dy], [l + dx, b + dy], [l, b], [l, t]] : [[r, t], [r, b], [l, b], [l + dx, b + dy], [l + dx, t + dy], [r + dx, t + dy]]) : X ? [[l, t], [l + dx, t + dy], [r + dx, t + dy], [r + dx, b + dy], [r, b], [l, b]] : [[l, t], [r, t], [r, b], [r + dx, b + dy], [l + dx, b + dy], [l + dx, t + dy]]; }
