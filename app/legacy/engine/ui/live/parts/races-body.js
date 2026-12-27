// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/races-body.js
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { put } from '../lens.js';
import { foe } from '../holds/first.js';
import { times, timed } from './circle1-draw.js';
import { dust, go, near, rest, tone } from './spells3a-kit.js';
import { around, twin } from './spells5a-kit.js';
import { at, drops, fine, fit, hold, once, ring, seg, smoke, spray, TAU } from './feats-kit.js';
import { visit } from './trace.js';
import { BONE, CORONA, GEL, GILL, POOL, RAYWING, SEAM, SHROUD } from './races-lens.js';
const healingHands = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, DROP = 760, FLOW = [780, 1720], KNIT = [1860, 2620], END = 3000, cx = me.w * .42, cy = me.h * .46, one = once(), far = Math.hypot(me.w, me.h);
    return { ms: END, begin() { go(w, me, 100, END, (t) => { const c = hold(t, 120, 420, KNIT[0], KNIT[1]), z = ring(t - DROP, 110, 40) * (t > DROP ? 1 : 0), up = hold(t, KNIT[1] - 200, KNIT[1] + 40, KNIT[1] + 60, END); return { x: Math.sin(t / 23) * .8 * c * (t < DROP ? 1 : 0), y: 4 * k * z + 2 * k * c - 4 * k * up, sx: 1 - .025 * c + .025 * up, sy: 1 - .05 * c - .06 * z + .05 * up }; }, 90); }, step(t) {
            const op = both(part(t, 140, 520)), fr = far * out(seg(t, FLOW), 1.4) * (t > FLOW[0] ? 1 : 0), heal = both(seg(t, KNIT)), glow = hold(t, DROP, 1500, KNIT[0] + 200, END);
            F.light(lo, me.x, me.y, me.w * .85, .4 * glow, '255, 200, 110');
            if (heal < 1)
                put(g, SEAM, me.l, me.t, me.w, me.h, fine(), { MODE: 0, C: [cx, cy], FR: fr, OP: op, HEAL: heal, XS: [0, 0, 0, 0], t: t / 1000, S: 2 });
            const q = inn(part(t, 260, DROP), 1.7), x = me.l + cx, y0 = v.t - 40 * k;
            if (q > 0 && q < 1) {
                const y = mix(y0, me.t + cy, q), r = 9 * k;
                F.light(g, x, y, 46 * k, .6, '255, 206, 110');
                const l = g.createRadialGradient(x - r * .35, y - r * .3, 1, x, y, r * 1.3);
                l.addColorStop(0, '#fffdf0');
                l.addColorStop(.35, '#ffd670');
                l.addColorStop(1, '#a8640e');
                g.fillStyle = l;
                g.beginPath();
                g.moveTo(x, y - r * 2.7);
                g.bezierCurveTo(x + r * .4, y - r * 1.2, x + r, y - r * .6, x + r, y);
                g.arc(x, y, r, 0, Math.PI);
                g.bezierCurveTo(x - r, y - r * .6, x - r * .4, y - r * 1.2, x, y - r * 2.7);
                g.fill();
            }
            one('drop', t >= DROP, () => { drops(F, x, me.t + cy, 16, 230 * k, ['#fff3c0', '#d8921e']); });
            one('whole', t >= KNIT[1], () => { spray(F, me.x, me.y, -Math.PI / 2, 1.5, 28, 210 * k, 'gold', { fall: -30, life: .8 }); shove(S, me, { push: 5, far: 130, list: rest(w) }); });
        } };
});
const radiantSoul = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, tw = twin(w, me), W = clamp(me.w * .95, 130, 215) * Math.min(1.12, k), H = W * 1.45, OPEN = [220, 1160], BEAT = [1300, 1860], SHUT = [2620, 3160], END = 3360, one = once(), cx = clamp(me.x, v.l + 60, v.l + v.w - 60), RT = .766, low = Math.max(0, H * .74 + 30 * k - me.y);
    const up = (t) => both(part(t, BEAT[0], BEAT[0] + 420)) * (1 - inn(part(t, SHUT[0] + 180, END - 80), 1.5)), flap = (t) => BEAT.reduce((a, T) => a + (t > T - 220 ? -.5 * Math.sin(part(t, T - 220, T) * Math.PI) + Math.sin(part(t, T, T + 420) * Math.PI) : 0), 0);
    return { ms: END, begin() {
            tw.take();
            press(S, me.el, .4);
            for (const p of near(w, me, 9)) {
                const dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, f = 13 * k * Math.exp(-D / (190 * k));
                go(w, p, BEAT[0] - 40, SHUT[0], (t) => { const h = BEAT.reduce((a, T) => a + ring(t - T - D * .3, 200, 70) * (t > T + D * .3 ? 1 : 0), 0); return { x: dx / D * f * h, y: Math.abs(dy / D) * f * h * .6 + f * .3 * h, r: (dx > 0 ? 1 : -1) * f * .22 * h, sy: 1 - .012 * f * Math.max(0, h) }; }, 60);
            }
        }, step(t) {
            if (!tw.away)
                return;
            const o = both(seg(t, OPEN)) * (1 - both(seg(t, SHUT))), a = Math.min(1, o * 2.2), h = up(t), fl = flap(t), y = low * both(part(t, 60, 900)) * (1 - both(part(t, SHUT[0] + 60, END - 60))) - (26 * h + 5 * fl * h + 3 * h * Math.sin(t / 240)) * k;
            F.light(lo, me.x, me.y - 20 * k, W * 1.3, .42 * a, '255, 214, 140');
            if (h > .02) {
                lo.save();
                lo.fillStyle = `rgba(6, 4, 12, ${.34 * h})`;
                lo.filter = 'blur(7px)';
                lo.beginPath();
                lo.roundRect(me.l + 6, me.t + 10 + 12 * h, me.w - 12, me.h - 8, 10);
                lo.fill();
                lo.restore();
            }
            for (const s of [-1, 1])
                if (a > .01)
                    at(g, cx + s * me.w * .1, me.y + y, 0, s, 1, () => put(g, RAYWING, 0, -H * RT, W, H, 1.3, { t: t / 1000, OPEN: o, FLAP: clamp(fl, -.6, 1), RT, AL: a }));
            tw.draw(g, { y, sx: 1 + .06 * h, sy: 1 + .06 * h - .03 * fl * h });
            if (o > .3)
                for (let i = times(.8 * o); i--;) {
                    const s = Math.random() < .5 ? -1 : 1;
                    F.dot('s', cx + s * rnd(.2, .95) * W, me.y + y - rnd(-.2, .55) * H, s * rnd(0, 20), rnd(10, 46), { ramp: [[.4, '#ffffff'], [1, '#ffcf7a']], r: rnd(.7, 1.7), fall: 12, drag: 1, len: .002, life: rnd(.6, 1.1) });
                }
            BEAT.forEach((T, i) => one(i, t >= T, () => { for (const s of [-1, 1])
                smoke(F, 'dust', me.x + s * me.w * .5, me.y + 10 * k, s > 0 ? .3 : Math.PI - .3, .6, 13, 380 * k, 28 * k, { drag: 2.2 }); }));
            one('home', t >= END - 80, () => { tw.put(.5); spray(F, me.x, me.y, 0, Math.PI, 26, 250 * k, 'rad', { fall: 0 }); });
        } };
});
const radiantConsumption = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, tw = twin(w, me), HEAT = [160, 1500], PEAK = 1560, FALL = 2420, END = 3140, one = once(), pad = clamp(Math.min(v.w * .34, 150 * k), 90, 220), W = me.w + pad * 2, H = me.h + pad * 2, list = near(w, me, 14).filter((p) => Math.hypot(p.x - me.x, p.y - me.y) < 340 * k);
    const shade = (p, a) => { const c = ([[p.l, p.t], [p.l + p.w, p.t], [p.l + p.w, p.t + p.h], [p.l, p.t + p.h]]), D = Math.hypot(p.x - me.x, p.y - me.y) || 1, L = 1 + clamp(130 * k / D, .25, .9) * a, ux = (p.x - me.x) / D, uy = (p.y - me.y) / D; const far = c.map(([x, y]) => ([me.x + (x - me.x) * L, me.y + (y - me.y) * L])); const l = lo.createLinearGradient(p.x, p.y, p.x + ux * 120 * k, p.y + uy * 120 * k); l.addColorStop(0, `rgba(5, 3, 10, ${.62 * a})`); l.addColorStop(1, 'rgba(5, 3, 10, 0)'); lo.fillStyle = l; for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        lo.beginPath();
        lo.moveTo(...c[i]);
        lo.lineTo(...c[j]);
        lo.lineTo(...far[j]);
        lo.lineTo(...far[i]);
        lo.closePath();
        lo.fill();
    } };
    return { ms: END, begin() { tw.take(); for (const p of list) {
            const dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, f = 9 * k * Math.exp(-D / (180 * k));
            go(w, p, 700, FALL + 300, (t) => { const h = hold(t, 700, PEAK, FALL - 200, FALL + 300); return { x: dx / D * f * h, y: dy / D * f * h }; });
        } }, step(t) {
            if (!tw.away)
                return;
            const q = both(seg(t, HEAT)), off = both(part(t, FALL, END - 160)), a = q * (1 - off), pow = a * (.86 + .14 * Math.sin(t / 130) * Math.sin(t / 57)), sh = hold(t, 900, PEAK, FALL - 100, FALL + 200);
            F.light(lo, me.x, me.y, Math.min(W, 420 * k) * .75, .5 * a, '255, 196, 110');
            if (a > .03)
                w.gaps(lo, () => { for (const p of list)
                    shade(p, a); });
            tw.draw(g, { x: Math.sin(t / 17) * 1.5 * sh, y: Math.cos(t / 13) * 1 * sh, sx: 1 + .03 * a, sy: 1 + .05 * a });
            if (a > .01)
                put(g, CORONA, me.x - W / 2, me.y - H / 2, W, H, 1, { t: t / 1000, ZZ: [me.w / 2 * (1 + .03 * a), me.h / 2 * (1 + .05 * a)], POW: pow, BURN: .46 * a, AL: Math.min(1, a * 1.6) });
            if (a > .35)
                for (let i = times(1.5 * a); i--;) {
                    const x = me.x + rnd(-.5, .5) * me.w, y = me.y + rnd(-.5, .5) * me.h;
                    F.spark(x, y, (x - me.x) * rnd(.4, 1.4), rnd(-140, -30) * k, 'fire', { fall: -50, life: rnd(.4, .9), r: rnd(.5, 1.3) });
                }
            one('ash', t >= FALL, () => { for (let i = 46; i--;) {
                const x = me.x + rnd(-.5, .5) * me.w, y = me.y + rnd(-.5, .5) * me.h;
                F.shard(x, y, (x - me.x) * rnd(.5, 1.6), rnd(-60, 90) * k, rnd(1.5, 4.5) * k, ['#4a3a38', '#1c1416', ''], { vz: rnd(20, 160), life: rnd(.5, 1) });
            } smoke(F, 'dust', me.x, me.y, -Math.PI / 2, 1.6, 12, 110 * k, 24 * k, { a: .5 }); });
            one('home', t >= END - 140, () => { tw.put(.3); });
        } };
});
const necroticShroud = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, tw = twin(w, me), OPEN = [160, 1160], PULL = [2360, 3120], END = 3260, one = once(), ZX = Math.min(v.w * .5 + 14, me.w * .5 + 122 * k), ZY = me.h * .5 + 96 * k, W = ZX * 2.4, H = ZY * 2.4, L = near(w, me, 9).filter((p) => ((p.x - me.x) / ZX) ** 2 + ((p.y - me.y) / ZY) ** 2 < 1.15);
    return { ms: END, begin() {
            tw.take();
            press(S, me.el, .5);
            for (const p of L) {
                const dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, T = 420 + D / k * 1.9;
                go(w, p, T, PULL[0] + 420, (t) => { const h = hold(t, T, T + 240, PULL[0], PULL[0] + 400); return { x: dx / D * 9 * k * h + Math.sin(t / 19 + D) * 1.8 * h, y: dy / D * 7 * k * h, sx: 1 - .06 * h, sy: 1 - .08 * h }; }, 110);
                tone(w, p, T, PULL[0] + 520, 'grayscale(1) brightness(.72)', .2, .72);
            }
        }, step(t) {
            if (!tw.away)
                return;
            const o = out(seg(t, OPEN), 1.8) * (1 - inn(seg(t, PULL), 1.4)), a = Math.min(1, o * 4), br = Math.sin(t / 330);
            if (o > .02)
                put(g, SHROUD, me.x - W / 2, me.y - H / 2, W, H, 1, { t: t / 1000, ZZ: [ZX, ZY], OPEN: o * (1 + .012 * br), SAG: .5 + .5 * br, AL: a * .97, WIND: 1 });
            const h = hold(t, 60, 420, PULL[1] - 160, END);
            g.save();
            g.shadowColor = `rgba(3, 2, 8, ${.9 * h})`;
            g.shadowBlur = 20 * k;
            tw.draw(g, { y: -7 * k * h, sx: 1 + .05 * h, sy: 1 + .05 * h });
            g.restore();
            if (h > 0) {
                g.save();
                g.globalAlpha = .34 * h;
                g.fillStyle = '#0c0a16';
                g.beginPath();
                g.roundRect(me.x - me.w * .525, me.y - 7 * k * h - me.h * .525, me.w * 1.05, me.h * 1.05, 9);
                g.fill();
                g.restore();
            }
            if (o > .3)
                for (let i = times(1.1); i--;) {
                    const c = rnd(0, TAU), r = o * rnd(.8, 1.05);
                    F.puff('necro', me.x + Math.cos(c) * ZX * r, me.y + Math.sin(c) * ZY * r, Math.cos(c) * rnd(4, 34), rnd(-34, -6), 6 * k, rnd(14, 28) * k, rnd(.6, 1.1), { a: .34 });
                }
            one('home', t >= END - 60, () => { tw.put(.6); shove(S, me, { push: 4, far: 110, list: rest(w) }); });
        } };
});
function tuft(g, s, q, seed, t) {
    g.lineCap = 'round';
    for (let i = 0; i < 11; i++) {
        const r = Math.abs(Math.sin(seed * 9.1 + i * 4.7)), u = clamp(q * 1.6 - i * .055), x = (i - 5) * s * .13, L = s * (.45 + .55 * r) * out(u, 2), b = (i - 5) * .1 + .1 * Math.sin(t / 340 + i + seed);
        if (u <= 0)
            continue;
        const X = x + Math.sin(b) * L, Y = -Math.cos(b) * L;
        for (const [lw, c] of ([[s * .12, '#24401c'], [s * .075, i % 3 ? '#7fb04a' : '#b6d86e']])) {
            g.strokeStyle = c;
            g.lineWidth = lw * (1 - .2 * r);
            g.beginPath();
            g.moveTo(x, 0);
            g.quadraticCurveTo(x, -L * .6, X, Y);
            g.stroke();
        }
        if (i % 4 === 1 && u > .7) {
            const z = (u - .7) / .3 * s * .13;
            for (let j = 0; j < 5; j++) {
                const a = j / 5 * TAU + seed;
                g.fillStyle = '#fff6fb';
                g.beginPath();
                g.ellipse(X + Math.cos(a) * z, Y + Math.sin(a) * z, z * .8, z * .55, a, 0, TAU);
                g.fill();
            }
            g.fillStyle = '#ffc94d';
            g.beginPath();
            g.arc(X, Y, z * .55, 0, TAU);
            g.fill();
        }
    }
}
const hiddenStep = timed((w) => {
    const { S, F, hi: g, me, k } = w, V = visit(w), tw = twin(w, me), L = V.road(3).reverse(), GONE = [120, 760], T0 = 900, DT = 400, one = once(), way = L.length > 1 ? L.slice(0, 2) : L, trip = [...way, ...way.slice(0, -1).reverse()], T1 = T0 + trip.length * DT, BACK = [T1 + 60, T1 + 620];
    const feet = [];
    trip.forEach((p, i) => { const q = trip[i + 1] || me, a = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2, home = i >= way.length ? 1 : -1; for (const m of [-1, 1]) {
        const x = clamp(.26 * m + .22 * home * (way.length > 1 && p !== way[way.length - 1] ? 1 : 0), -.8, .8), y = m * .34, T = T0 + i * DT + (m > 0 ? DT * .46 : 0);
        V.step('boot', p, x, y, a, T, 1500, { r: 1.5, deep: .8, rgb: '196, 240, 190' });
        feet.push({ p, x: x * p.w / 2, y: y * p.h * .2, T, s: feet.length * 1.3 + 1 });
    } });
    const END = BACK[1] + 160, P = V.play(END), step = P.step, begin = P.begin;
    return { ...P, begin() { tw.take(); begin === null || begin === void 0 ? void 0 : begin(); }, step(t, o) {
            const go0 = both(seg(t, GONE)), up = both(seg(t, BACK)), a = Math.max(1 - go0, up);
            if (tw.away) {
                if (a > 0) {
                    g.save();
                    g.shadowColor = 'rgba(214, 236, 230, .8)';
                    g.shadowBlur = 12 * k * (1 - a);
                    tw.draw(g, { sx: 1 + .03 * (1 - a), sy: 1 + .05 * (1 - a) }, a);
                    g.restore();
                }
                g.save();
                g.globalAlpha = .75 * (1 - a);
                for (let i = 0; i < 40; i++) {
                    const [X, Y] = around(me, i / 40 + .004 * Math.sin(i * 7)), r = (.7 + .8 * Math.abs(Math.sin(i * 3.7))) * k;
                    g.fillStyle = i % 3 ? '#a9cfc4' : '#f2fffa';
                    g.beginPath();
                    g.arc(X, Y, r, 0, TAU);
                    g.fill();
                }
                g.restore();
            }
            if ((go0 > .03 && go0 < 1) || (up > .03 && up < .95))
                for (let i = times(2.6); i--;)
                    F.puff('fog', me.x + rnd(-.5, .5) * me.w, me.y + rnd(-.5, .5) * me.h, rnd(-46, 46), rnd(-40, -4), 7 * k, rnd(16, 30) * k, rnd(.5, .9), { a: .42, drag: 1 });
            step(t, o);
            for (const f of feet) {
                const q = both(part(t, f.T + 90, f.T + 520)) * (1 - inn(part(t, f.T + 1350, f.T + 1850), 1.5));
                if (q > .01)
                    V.on(f.p, t, () => { g.translate(f.x, f.y + f.p.h * .3); tuft(g, Math.min(20 * k, f.p.h * .4), q, f.s, t); }, false);
            }
            one('home', t >= BACK[1] + 40, () => { tw.put(.5); dust(w, me.x, me.t + me.h, me.w * .45, 8); });
        } };
});
const CRAFT = { shield: [2, 122, 122], club: [1, 220, 66], javelin: [0, 262, 62], dart: [3, 150, 36], 'blowgun-needle': [3, 128, 24] };
const artisan = timed((w) => {
    var _a;
    const { S, F, lo, hi: g, me, view: v, k } = w, id = (((_a = w.opts) === null || _a === void 0 ? void 0 : _a.give) || 'javelin'), [K, L0, H0] = CRAFT[id] || CRAFT.javelin, z0 = Math.min(1.25, k, v.w * .86 / L0), L = L0 * z0, H = H0 * z0, many = K === 3, FALL = 400, CUT = [[620, 940], [1060, 1380], [1500, 1820]], TIE = [1900, 2260], LIFT = [2300, 2560], END = 3000, one = once(), [x, y] = fit(w, me.x, me.y, L + 10, (many ? H * 3.4 : H) + 16);
    const cut = (t) => CUT.reduce((a, ab) => a + both(seg(t, ab)) / 3, 0), row = many ? [-1.12, 0, 1.12] : [0];
    return { ms: END + 60, step(t) {
            const f = inn(part(t, 60, FALL), 1.7), c = cut(t), b = ring(t - FALL, 100, 40) * (t > FALL ? 1 : 0), up = hold(t, LIFT[0], LIFT[1], LIFT[1] + 60, END), off = inn(part(t, LIFT[1] + 60, END), 1.7), z = (1.25 - .25 * f + .06 * up) * (1 - .85 * off), Y = mix(v.t - H, y, f) - 10 * k * up * (1 - off), push = CUT.reduce((a, ab) => a + hold(t, ab[0], ab[0] + 60, ab[1], ab[1] + 90), 0), A = -.05 + (1 - f) * .5 + .02 * b;
            if (t > FALL) {
                lo.save();
                lo.fillStyle = 'rgba(6, 4, 10, .3)';
                lo.filter = 'blur(6px)';
                lo.beginPath();
                lo.ellipse(x, y + H * .4, L * .46 * (1 - off), H * .3, 0, 0, TAU);
                lo.fill();
                lo.restore();
            }
            for (const [i, r] of row.entries())
                at(g, mix(x, me.x, off) + 3 * k * push + (i - 1) * (many ? 9 * k : 0), mix(Y, me.y, off) + r * H * (many ? both(part(t, 1840, 2240)) : 0) + 3 * k * b, A + (many ? r * .05 * up : 0), z, z, () => { g.globalAlpha *= 1 - part(off, .75, 1); put(g, BONE, -L / 2, -H / 2, L, H, fine(), { CUT: c, KIND: K, TIE: both(seg(t, TIE)), S: 1 + i }); });
            if (push > .3 && c > .01 && c < .99) {
                const X = x + (c * 1.14 - .57) * L;
                F.light(g, X, Y, 20 * k, .45, '255, 236, 190');
                for (let i = times(1.7); i--;)
                    F.shard(X, Y + rnd(-.3, .3) * H, rnd(-40, 190) * k, rnd(-190, -30) * k, rnd(2, 5.5) * k, ['#fff4dc', '#c9b48c', '#ffffff'], { vz: rnd(60, 240), life: rnd(.5, .9) });
                if (Math.random() < .5)
                    F.puff('dust', X, Y, rnd(20, 80), rnd(-40, 0), 3, rnd(8, 15) * k, .5, { a: .5 });
            }
            one('fall', t >= FALL, () => { press(S, me.el, .9); dust(w, x, y + H * .4, L * .4, 14); shove(S, me, { push: 6, far: 130, list: rest(w) }); });
            CUT.forEach((ab, i) => one(`c${i}`, t >= ab[0] + 40, () => press(S, me.el, .35)));
            one('in', t >= END - 30, () => { press(S, me.el, .8); spray(F, me.x, me.y, 0, Math.PI, 14, 160 * k, 'paper'); });
        } };
});
function scallop(g, r) { const N = 7; g.moveTo(-r * 2.4, -r * 1.02); for (let i = 0; i < N; i++) {
    const a0 = -Math.PI / 2 + i / N * Math.PI, a1 = a0 + Math.PI / N, am = (a0 + a1) / 2;
    if (!i)
        g.lineTo(Math.cos(a0) * r, Math.sin(a0) * r);
    g.quadraticCurveTo(Math.cos(am) * r * 1.3, Math.sin(am) * r * 1.3, Math.cos(a1) * r, Math.sin(a1) * r);
} g.lineTo(-r * 2.4, r * 1.02); g.closePath(); }
const hungryJaws = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, p = foe(w, 112 * k), alone = p.el === me.el, tp = twin(w, p), tw = twin(w, me), dx = me.x - p.x, dy = me.y - p.y, a = Math.atan2(dy, dx), D = Math.hypot(dx, dy) || 1, CHOMP = 420, FLY = [560, 900], GULP = [900, 1500], WARM = [1420, 2200], MEND = [1900, 2480], END = 2640, one = once(), r = p.h * .4;
    const tt = Math.min((p.w / 2) / Math.max(.02, Math.abs(Math.cos(a))), (p.h / 2) / Math.max(.02, Math.abs(Math.sin(a)))), ex = clamp(Math.cos(a) * tt, -p.w / 2, p.w / 2), ey = clamp(Math.sin(a) * tt, -p.h / 2, p.h / 2), ia = Math.abs(ex) > p.w / 2 - 1 ? (ex > 0 ? Math.PI : 0) : (ey > 0 ? -Math.PI / 2 : Math.PI / 2);
    return { ms: END, begin() { tw.take(); if (!alone)
            tp.take(); }, step(t) {
            const u = t - CHOMP, z = ring(u, 150, 38) * (u > 0 ? 1 : 0), lunge = hump3(t, 160, CHOMP, CHOMP + 260), heal = both(seg(t, MEND)), fly = inn(seg(t, FLY), 1.4), warm = hold(t, WARM[0], WARM[0] + 300, WARM[1], END), gu = seg(t, GULP);
            if (tp.away && tp.pic) {
                const pic = tp.pic, px = p.x - dx / D * 7 * k * z + Math.sin(t / 21) * 1.4 * hold(t, CHOMP, CHOMP + 60, 1500, 1900), py = p.y - dy / D * 6 * k * z, draw = () => g.drawImage(pic, -p.w / 2, -p.h / 2, p.w, p.h);
                if (u < 0)
                    at(g, px, py, 0, 1, 1, draw);
                else {
                    const R0 = r * (1 - heal);
                    at(g, px, py, .02 * z, 1, 1, () => {
                        g.save();
                        g.beginPath();
                        g.rect(-p.w, -p.h, p.w * 2, p.h * 2);
                        if (R0 > .5) {
                            const m = new DOMMatrix().translate(ex, ey).rotate(ia * 180 / Math.PI), h = new Path2D(), q = new Path2D();
                            scallop((h), R0);
                            q.rect(-p.w, -p.h, p.w * 2, p.h * 2);
                            q.addPath(h, m);
                            g.clip(q, 'evenodd');
                        }
                        draw();
                        g.restore();
                        if (R0 > .5) {
                            g.save();
                            g.beginPath();
                            g.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 9);
                            g.clip();
                            g.translate(ex, ey);
                            g.rotate(ia);
                            g.beginPath();
                            scallop(g, R0);
                            g.strokeStyle = 'rgba(8, 5, 12, .8)';
                            g.lineWidth = 3.4;
                            g.stroke();
                            g.strokeStyle = 'rgba(255, 226, 190, .85)';
                            g.lineWidth = 1.3;
                            g.stroke();
                            g.restore();
                        }
                    });
                    if (fly < 1) {
                        const X = mix(p.x + ex, me.x - Math.cos(a) * me.w * .2, fly), Y = mix(p.y + ey, me.y, fly) - Math.sin(fly * Math.PI) * 22 * k, s = 1 - .55 * fly;
                        at(g, X, Y, fly * 2.4, s, s, () => { g.save(); const m = new DOMMatrix().rotate(ia * 180 / Math.PI), h = new Path2D(), q = new Path2D(); scallop((h), r); q.addPath(h, m); g.clip(q); g.shadowColor = 'rgba(4, 3, 9, .7)'; g.drawImage(pic, -p.w / 2 - ex, -p.h / 2 - ey, p.w, p.h); g.restore(); });
                    }
                }
            }
            if (tw.away) {
                F.light(lo, me.x, me.y, me.w * .8, .5 * warm, '255, 120, 80');
                const pose = { x: -dx / D * 10 * k * lunge, y: -dy / D * 10 * k * lunge, sx: 1 + .03 * lunge + .05 * warm, sy: 1 + .03 * lunge + .07 * warm };
                if (gu > 0 && gu < 1)
                    tw.bend(g, pose, (v) => { const b = Math.exp(-(((v - mix(-.1, 1.1, gu)) / .17) ** 2)); return [0, 1 + .085 * b]; }, 26);
                else
                    tw.draw(g, pose);
                if (warm > 0) {
                    g.save();
                    g.globalCompositeOperation = 'lighter';
                    g.globalAlpha = .22 * warm;
                    g.fillStyle = '#ff7a4a';
                    g.beginPath();
                    g.roundRect(me.x + pose.x - me.w / 2 * pose.sx, me.y + pose.y - me.h / 2 * pose.sy, me.w * pose.sx, me.h * pose.sy, 9);
                    g.fill();
                    g.restore();
                }
            }
            if (!alone)
                one('chomp', u >= 0, () => { const X = p.x + ex, Y = p.y + ey; for (let i = 18; i--;) {
                    const c = a + rnd(-1.3, 1.3), V = rnd(60, 300) * k;
                    F.shard(X, Y, Math.cos(c) * V, Math.sin(c) * V, rnd(1.5, 4.5) * k, ['#cdbfa6', '#5a4636', ''], { vz: rnd(40, 200) });
                } shove(S, { x: X, y: Y }, { push: 6, far: 130, list: rest(w, p) }); });
            one('in', t >= FLY[1], () => { if (alone)
                return; spray(F, me.x - Math.cos(a) * me.w * .2, me.y, 0, Math.PI, 12, 150 * k, 'blood'); });
            one('mend', t >= MEND[1], () => tp.put(.2));
            one('home', t >= END - 60, () => tw.put(.3));
        } };
});
const hump3 = (t, a, b, c) => -.5 * Math.sin(part(t, a - 120, b - 110) * Math.PI) + inn(part(t, b - 110, b), 1.6) * (1 - both(part(t, b, c)));
const amphibious = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, tw = twin(w, me), W = Math.min(v.w, me.w + 170 * k), H = me.h + 128 * k, [cx, cy] = fit(w, me.x, me.y - 14 * k, W, H), RISE = [80, 900], GILL_ON = 1720, DOWN = [2960, 3560], END = 3620, one = once(), GH = Math.min(me.h * .74, 44 * k), GW = GH * .82;
    const breathe = (t) => (t < GILL_ON ? 0 : hold(t, GILL_ON, GILL_ON + 260, DOWN[0], DOWN[0] + 300) * (.62 + .38 * Math.sin((t - GILL_ON - 260) / 175)));
    return { ms: END, begin() { tw.take(); for (const p of near(w, me, 7))
            if (Math.abs(p.x - cx) < W / 2 && Math.abs(p.y - cy) < H / 2)
                go(w, p, 500, DOWN[1], (t) => { const h = hold(t, 500, 1000, DOWN[0], DOWN[1]); return { x: 3 * Math.sin(t / 420 + p.x) * h, y: 3 * Math.sin(t / 370 + p.y) * h, r: 1.2 * Math.sin(t / 510 + p.x) * h }; }, 60); }, step(t) {
            const lv = both(seg(t, RISE)) * (1 - inn(seg(t, DOWN), 1.3)), sunk = hold(t, 420, RISE[1], DOWN[0], DOWN[1]), hard = hold(t, 1100, 1620, GILL_ON, GILL_ON + 240), b = breathe(t), top = cy + H / 2 - lv * H;
            if (!tw.away)
                return;
            const pose = { x: 2.4 * Math.sin(t / 460) * sunk * k + Math.sin(t / 14) * 1.7 * hard, y: (3 * Math.sin(t / 380) - 3 * b) * sunk * k, r: 1.4 * Math.sin(t / 520) * sunk, sx: 1 - .05 * hard + .035 * b, sy: 1 - .09 * hard + .05 * b };
            tw.draw(g, pose);
            if (hard > 0) {
                g.save();
                g.globalAlpha = .2 * hard;
                g.fillStyle = '#5a7fd8';
                g.beginPath();
                g.roundRect(me.l + pose.x, me.t + pose.y, me.w, me.h, 9);
                g.fill();
                g.restore();
            }
            if (lv > .02)
                put(g, POOL, cx - W / 2, cy - H / 2, W, H, .8, { t: t / 1000, LV: lv * .97, AL: .92, BX: [0, 0, 0, 0] });
            const air = t < RISE[1] ? 1.1 * lv : t < GILL_ON ? .55 * (1 - part(t, RISE[1], GILL_ON)) + .04 : 0;
            for (let i = times(air); i--;)
                F.dot('d', me.x + rnd(-.42, .42) * me.w, me.t + pose.y + 4, rnd(-16, 16), rnd(-110, -60) * k, { c: ['rgba(255, 255, 255, .95)', 'rgba(150, 226, 240, .3)'], r: rnd(1.6, 4.6) * k, life: Math.max(.2, Math.min(1.1, (me.t - top) / 80 / k)), fall: -40, drag: .4 });
            const op = hold(t, GILL_ON - 200, GILL_ON + 120, DOWN[0] + 100, DOWN[1] - 60);
            if (op > 0)
                for (const s of [-1, 1])
                    at(g, me.x + pose.x + s * (me.w / 2 * pose.sx - GW * .55), me.y + pose.y, pose.r * Math.PI / 180, 1, pose.sy, () => put(g, GILL, -GW / 2, -GH / 2, GW, GH, fine(), { OPEN: b, SD: s, AL: op }));
            if (b > .3)
                for (let i = times(1.7 * b); i--;) {
                    const s = Math.random() < .5 ? -1 : 1, Y = me.y + rnd(-.32, .32) * me.h;
                    F.dot('s', me.x + s * me.w * .5, Y, s * rnd(50, 150) * k, rnd(-16, 16), { ramp: [[.4, '#ffffff'], [1, '#8fe6e0']], r: rnd(.6, 1.5) * k, fall: 0, drag: 1.4, len: .03, life: rnd(.35, .7) });
                }
            one('in', t >= 420, () => { for (let i = 16; i--;)
                F.dot('d', cx + rnd(-.45, .45) * W, top, rnd(-40, 40), rnd(-160, -50), { c: ['#ffffff', '#8fd8e6'], r: rnd(1.4, 3), life: .6, fall: 520 }); });
            one('home', t >= DOWN[1] - 40, () => { tw.put(.5); drops(F, me.x, me.t + me.h, 18, 170 * k, ['#e9fbff', '#6fb9d0']); });
        } };
});
function suckers(g, pts, n, al) {
    g.save();
    g.globalAlpha = al;
    for (const s of [0, 1])
        for (let j = 1; j < (n - 1) * 2; j++) {
            const i = Math.floor(j / 2), f = j / 2 - i, A = pts[s * n + i], B = pts[s * n + Math.min(n - 1, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy);
            if (d < 3)
                continue;
            const r = mix(A[2], B[2], f), q = s ? 1 : -1, x = A[0] + dx * f + q * -dy / d * r * .5, y = A[1] + dy * f + q * dx / d * r * .5;
            g.save();
            g.translate(x, y);
            g.rotate(Math.atan2(dy, dx));
            g.beginPath();
            g.ellipse(0, 0, r * .36, r * .26, 0, 0, Math.PI * 2);
            g.fillStyle = '#b9f2dc';
            g.fill();
            g.beginPath();
            g.ellipse(0, 0, r * .19, r * .13, 0, 0, Math.PI * 2);
            g.fillStyle = '#0c4a45';
            g.fill();
            g.restore();
        }
    g.restore();
}
const grab = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 128 * k), alone = p.el === me.el, dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, ux = dx / D, uy = dy / D, nx = -uy, ny = ux, REACH = [140, 900], WRAP = [820, 1240], TUG = [1280, 1640], FREE = [2340, 2880], END = 2960, one = once(), M = 9, P = new Float32Array(72);
    const halfP = Math.abs(nx) * p.w / 2 + Math.abs(ny) * p.h / 2, halfM = Math.abs(nx) * me.w / 2 + Math.abs(ny) * me.h / 2, near0 = Math.min(me.w / 2 / Math.max(.02, Math.abs(ux)), me.h / 2 / Math.max(.02, Math.abs(uy))), depth = Math.min(p.w / 2 / Math.max(.02, Math.abs(ux)), p.h / 2 / Math.max(.02, Math.abs(uy))), gap = Math.max(0, D - near0 - depth), pull = Math.max(0, gap - 4) + 5 * k;
    const haul = (t) => both(seg(t, TUG)) * (1 - both(seg(t, FREE))), rad = clamp(11.5 * k, 9, 17);
    return { ms: END, begin() {
            if (alone) {
                press(S, me.el, .8);
                return;
            }
            go(w, p, WRAP[0], END, (t) => { const h = haul(t), c = hold(t, WRAP[1] - 160, WRAP[1], FREE[0], FREE[0] + 200), z = ring(t - TUG[1], 120, 40) * (t > TUG[1] ? 1 : 0), fight = c * (1 - .6 * part(t, TUG[1], FREE[0])) * Math.sin(t / 24); return { x: -ux * pull * h + nx * 2.6 * fight, y: -uy * pull * h + ny * 2.6 * fight, r: 2 * fight, sx: 1 - (.06 * Math.abs(nx) + .02) * c - .03 * z * Math.abs(ux), sy: 1 - (.12 * Math.abs(ny) + .02) * c - .03 * z * Math.abs(uy) }; }, 130);
            go(w, me, 60, END, (t) => { const s = hold(t, 60, 260, 500, 900), z = ring(t - TUG[1], 120, 40) * (t > TUG[1] ? 1 : 0), h = hold(t, TUG[0] - 120, TUG[0] + 100, TUG[1], TUG[1] + 200); return { x: -ux * 6 * k * h - ux * 4 * k * z, y: -uy * 6 * k * h - uy * 4 * k * z, sx: 1 + .035 * s, sy: 1 - .05 * s + .03 * h }; }, 90);
        }, step(t) {
            if (alone)
                return;
            const q = both(seg(t, REACH)), wr = both(seg(t, WRAP)), h = haul(t), fr = inn(seg(t, FREE), 1.3), L = Math.min(M, 40), pad = 34 * k;
            P.fill(0);
            const far = D - pull * h;
            let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
            const pts = [];
            for (const s of [-1, 1])
                for (let i = 0; i < L; i++) {
                    const e = 1 - (1 - i / (L - 1)) ** 1.55, u = e * q * (1 - fr), al = u * (far + depth * .55), bow = Math.sin(Math.min(1, u * 1.25) * Math.PI) * 13 * k, side = mix(halfM * .72, halfP + rad * .35, both(clamp(u * 1.5))) + bow * (1 - .7 * wr), end = clamp((u - .74) / .26) * wr, off = side * (1 - end * .62), wave = Math.sin(t / 130 + i * .9 + s) * 2.6 * k * (1 - .7 * wr);
                    const X = me.x + ux * (near0 * .8 + al * (1 - near0 * .8 / (far || 1))) + nx * s * (off + wave), Y = me.y + uy * (near0 * .8 + al * (1 - near0 * .8 / (far || 1))) + ny * s * (off + wave), r = rad * mix(1.42, .62, e) * Math.min(1, q * 5) * (1 - .4 * fr);
                    pts.push([X, Y, r]);
                    x0 = Math.min(x0, X);
                    y0 = Math.min(y0, Y);
                    x1 = Math.max(x1, X);
                    y1 = Math.max(y1, Y);
                }
            x0 -= pad;
            y0 -= pad;
            x1 += pad;
            y1 += pad;
            pts.forEach(([X, Y, r], i) => { P[i * 4] = X - x0; P[i * 4 + 1] = Y - y0; P[i * 4 + 2] = r; });
            if (q > .02 && fr < 1) {
                const al = 1 - part(fr, .75, 1);
                g.save();
                g.beginPath();
                g.rect(x0, y0, x1 - x0, y1 - y0);
                g.rect(me.l, me.t, me.w, me.h);
                g.clip('evenodd');
                put(g, GEL, x0, y0, x1 - x0, y1 - y0, 1, { t: t / 1000, P, CNT: L * 2, SM: .62, DK: [.02, .17, .2], MD: [.1, .62, .52], LT: [.66, 1, .86], AL: al });
                suckers(g, pts, L, al);
                g.restore();
            }
            if (t < REACH[1])
                for (let i = times(.4); i--;) {
                    const [X, Y] = pts[Math.random() < .5 ? L - 1 : L * 2 - 1];
                    F.dot('d', X, Y, rnd(-40, 40), rnd(-10, 60), { c: ['#d8fff0', '#2fae92'], r: rnd(1.2, 2.8) * k, life: .5, fall: 420 });
                }
            one('clap', t >= WRAP[1], () => { const [X, Y] = [p.x, p.y]; drops(F, X, Y, 16, 210 * k, ['#d8fff0', '#2fae92']); shove(S, p, { push: 5, far: 110, list: rest(w, p) }); });
            one('bump', t >= TUG[1], () => { spray(F, me.x + ux * near0, me.y + uy * near0, 0, Math.PI, 20, 260 * k, 'steel'); dust(w, me.x + ux * near0, me.y + uy * near0, 30 * k, 10); shove(S, me, { push: 8, far: 140, list: rest(w, p) }); });
        } };
});
export const BODY = {
    'healing-hands': [healingHands, 3020], 'radiant-soul': [radiantSoul, 3400], 'radiant-consumption': [radiantConsumption, 3200], 'necrotic-shroud': [necroticShroud, 3300], 'hidden-step': [hiddenStep, 3440],
    'cunning-artisan': [artisan, 3080], 'cunning-artisan-ammo': [artisan, 3080], 'hungry-jaws-thp': [hungryJaws, 2680], 'partially-amphibious': [amphibious, 3660], 'grappling-appendages-grab': [grab, 3000],
};
