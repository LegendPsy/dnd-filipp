// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/warlock.js
import { part, mix, inn, out, both, rnd, clamp, press, shove } from '../kit.js';
import { shot } from '../shot.js';
import { ghosts, tug, gather } from '../holds/world.js';
import { coat, foe, round } from '../holds/first.js';
import { card, other } from '../ways.js';
import { jag, limb } from '../../roll-fx/draw.js';
import { often, timed, times } from './circle1-draw.js';
import { limitedWish } from './redo3.js';
import { sword, tongue } from './cantrips-draw.js';
import { antlers, bloom, bone, chain, eye, gem, hexblade, line, moth, partial, skull, specter, starHand, vein } from './warlock-draw.js';
const TAU = Math.PI * 2;
const rest = (w, ...skip) => w.list.filter((p) => p.el !== w.me.el && !skip.some((s) => s.el === p.el)).map((p) => p.el);
const ride = (w, el, T0, T1, f, n = 24) => w.S.move(el, [...Array.from({ length: n }, (_, i) => f(mix(T0, T1, i / n))), { transform: 'none', filter: 'none' }], { delay: T0, duration: T1 - T0, easing: 'linear' });
const clipTile = (g, p) => { g.beginPath(); g.roundRect(p.l, p.t, p.w, p.h, 9); g.clip(); };
const hump = (t, a, b) => Math.sin(part(t, a, b) * Math.PI);
const VIO = ([[.3, '#f6e8ff'], [.7, '#c07bff'], [1, '#7a3fc0']]), SLOT = ([[.3, '#ffffff'], [.7, '#8fe9ff'], [1, '#3fa9d8']]), PINK = ([[.4, '#ffe6f4'], [1, '#ff8ec6']]), GILT = ([[.4, '#fff3c8'], [1, '#e7b25f']]);
const SEA = ['#c9fff0', '#2b9aa0'];
const petal = (w, x, y, vx, vy, c, s = 1) => w.F.shard(x, y, vx, vy, rnd(2.6, 4.6) * w.k * s, c, { vz: 0, drag: 1.1, fall: 26, spin: rnd(-6, 6), life: rnd(.5, .95) });
export const eldritchMaster = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, s = 46 * k, COME = 330, AT = 640, GO = 1120, END = 1400, top = v.t - 200 * k, hy = Math.max(v.t + s * .55, me.t - s * 1.7), drops = [0, 1, 2, 3].map((i) => ({ at: AT + 40 + i * 95, dx: (i - 1.5) * Math.min(me.w * .19, 30 * k), hit: false }));
    return { ms: END - 40, begin() { ride(w, me.el, 0, 560, (t) => { const q = Math.abs(Math.sin(part(t, 0, 560) * Math.PI * 3)); return { transform: `perspective(340px) translateY(${(q * 5).toFixed(1)}px) rotateX(${(-q * 38).toFixed(1)}deg)` }; }, 36); }, step(t) {
            const q = out(part(t, COME, AT), 2) * (1 - inn(part(t, GO, END), 1.8)), y = mix(top, hy, q), open = both(part(t, AT - 50, AT + 90)) * (1 - both(part(t, GO - 80, GO + 60)));
            if (q > 0)
                starHand(g, me.x, y + Math.sin(t / 130) * 2, s, open, t, v.t - 260 * k);
            for (const d of drops) {
                const y0 = hy + s * .7, y1 = me.y, f = part(t, d.at, d.at + 190);
                if (f <= 0 || d.hit)
                    continue;
                gem(g, me.x + d.dx * out(f), mix(y0, y1, inn(f, 1.9)), 8.5 * k, f * 5 * Math.sign(d.dx));
                if (f >= 1) {
                    d.hit = true;
                    S.move(me.el, [{ transform: 'none' }, { transform: `translateY(5px) rotate(${(d.dx / me.w * 9).toFixed(1)}deg) scale(1.01, .93)`, offset: .3 }, { transform: 'none' }], { duration: 150, easing: 'ease-out' });
                    shove(S, me, { push: 4, far: 80, list: rest(w) });
                    for (let i = 0; i < 12; i++)
                        F.dot('s', me.x + d.dx, me.y, rnd(-170, 170), rnd(-230, 30), { ramp: SLOT, r: rnd(.7, 1.6), life: rnd(.2, .45), fall: 420 });
                }
            }
        } };
});
export const feyPresence = timed((w) => {
    var _a;
    const { S, F, hi: g, me, view: v, k } = w, fear = ((_a = w.opts) === null || _a === void 0 ? void 0 : _a.way) === 'frightened', GROW = 480, WAVE = 520, SHRINK = 1040, END = 1340, H = clamp(me.t - v.t + 14, 62 * k, 98 * k), gap = Math.min(me.w * .16, 26 * k), near = w.list.filter((p) => p.el !== me.el && card(p) && Math.hypot(p.x - me.x, p.y - me.y) < 300 * k), leaf = fear ? ['#8c8a78', '#4d4a40', ''] : ['#ffc6e2', '#e58abf', 'rgba(255, 255, 255, .5)'], wood = fear ? ['#6d7470', '#b9c4bd', '#191c1e'] : ['#d8c49a', '#fff6da', '#3a2a22'];
    let wave = false;
    return { ms: END - 40, begin() {
            ride(w, me.el, 0, SHRINK + 200, (t) => ({ transform: `translateY(${(-5 * both(part(t, 120, GROW)) * (1 - part(t, SHRINK, SHRINK + 200))).toFixed(1)}px) scale(${(1 + .05 * hump(t, WAVE - 60, WAVE + 200)).toFixed(3)})` }), 30);
            for (const p of near) {
                const dx = me.x - p.x, dy = me.y - p.y, d = Math.hypot(dx, dy) || 1, at = WAVE + d * .45, f = 15 * Math.exp(-d / 260), s = Math.sign(dx || 1);
                ride(w, p.el, at, END, (t) => { const q = out(part(t, at, at + 150)) * (1 - both(part(t, SHRINK, END))), sh = fear ? Math.sin(t / 11) * 1.7 * q : 0, r = fear ? -s * 3 * q : s * (3 + 1.6 * Math.sin(t / 110)) * q, z = fear ? -1 : 1; return { transform: `translate(${(dx / d * f * q * z + sh).toFixed(1)}px, ${(dy / d * f * q * z).toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${(1 - (fear ? .06 : 0) * q).toFixed(3)})`, filter: fear ? `brightness(${(1 - .3 * q).toFixed(2)}) saturate(${(1 - .5 * q).toFixed(2)})` : `brightness(${(1 + .14 * q).toFixed(2)})` }; }, 34);
            }
        }, step(t) {
            const grow = out(part(t, 30, GROW), 1.4) * (1 - inn(part(t, SHRINK, END), 1.6)), open = out(part(t, 330, WAVE + 60), 1.5) * (1 - part(t, SHRINK - 90, SHRINK + 60));
            if (t >= END)
                return;
            g.save();
            g.beginPath();
            g.rect(v.l, v.t - 60, v.w, me.t + 5 - v.t + 60);
            g.clip();
            const tips = antlers(g, me.x, me.t + 6, gap, H, grow, wood);
            g.restore();
            if (!fear)
                for (const [i, [x, y, q]] of tips.entries()) {
                    bloom(g, x, y, (i % 2 ? 7.5 : 9.5) * k, open * q, i * 1.3 + t / 900, i % 3 ? '#ffd3e8' : '#fff4fa');
                    if (t > WAVE && t < SHRINK && often(.05))
                        petal(w, x, y, rnd(-70, 70), rnd(-10, 50), leaf);
                }
            else
                for (const [x, y, q] of tips)
                    if (q > .5) {
                        g.fillStyle = '#eef6f0';
                        g.beginPath();
                        g.arc(x, y, 1.6 * k, 0, TAU);
                        g.fill();
                    }
            if (!wave && t >= WAVE) {
                wave = true;
                for (let i = 0; i < 40; i++) {
                    const a = i / 40 * TAU + rnd(-.08, .08), [x, y] = round(me, i / 40, 2), s = rnd(160, 470) * k;
                    petal(w, x, y, Math.cos(a) * s, Math.sin(a) * s, leaf, 1.1);
                }
                for (let i = 0; i < 16; i++) {
                    const [x, y, nx, ny] = round(me, i / 16, 0);
                    F.puff('fey', x, y, nx * 210, ny * 210, 5 * k, rnd(14, 22) * k, rnd(.3, .5), { a: fear ? .35 : .6 });
                }
            }
        } };
});
function strips(w) {
    const s = shot(w.me.el), { me, hi: g } = w, N = Math.round(me.h / 2.6);
    return (x, y, torn, al, t, drift) => {
        if (!s || al <= .01)
            return;
        const c = s.canvas, sh = c.height / N, hh = me.h / N;
        for (let i = 0; i < N; i++) {
            const z = Math.sin(i * 1.7 + 4) * .5 + Math.sin(i * .61) * .5;
            g.globalAlpha = al * clamp(1 - torn * (.55 + .45 * Math.abs(z)) * 1.1);
            if (g.globalAlpha < .01)
                continue;
            g.drawImage(c, 0, i * sh, c.width, sh, x - me.w / 2 + torn * (z * 34 + drift) + Math.sin(t / 60 + i * .5) * 5 * torn, y - me.h / 2 + i * hh - torn * 8 * Math.abs(z), me.w * (1 + torn * .25), hh + .5);
        }
        g.globalAlpha = 1;
    };
}
export const mistyEscape = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = other(w, 150), HIT = 60, GONE = 330, THERE = 600, WALK = 760, HOME = 1130, END = 1330, dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, dir = Math.sign(dx || 1);
    let body;
    let show = () => { }, home = false, hit = false;
    const outline = (x, y, a) => { if (a <= 0)
        return; const path = () => { g.beginPath(); g.roundRect(x - me.w / 2, y - me.h / 2, me.w, me.h, 9); }; coat(g, path, [[5, `rgba(190, 226, 220, ${.2 * a})`], [1.6, `rgba(236, 250, 246, ${.75 * a})`]]); };
    return { ms: END, begin() { body = strips(w); show = S.hide(me.el); }, step(t) {
            if (!body)
                return;
            if (!hit && t >= HIT) {
                hit = true;
                shove(S, me, { push: 5, far: 90, list: rest(w) });
            }
            const jolt = hump(t, 0, HIT * 2) * 7;
            if (t < GONE)
                body(me.x - dir * jolt, me.y + jolt * .4, inn(part(t, HIT, GONE), 1.3), 1, t, dir * 26);
            const fog = (q, n, way) => { for (let i = times(n); i--;) {
                const x = mix(me.x, p.x, q) + rnd(-.5, .5) * me.w * .8, y = mix(me.y, p.y, q) + rnd(-.5, .5) * me.h;
                F.puff(Math.random() < .3 ? 'fey' : 'fog', x, y, dx / D * 90 * way + rnd(-26, 26), dy / D * 90 * way + rnd(-26, 12), 8 * k, rnd(15, 26) * k, rnd(.28, .5), { a: .72 });
            } };
            if (t > HIT && t < THERE)
                fog(both(part(t, HIT + 60, THERE)), 3.4, 1);
            if (t > WALK && t < HOME)
                fog(1 - both(part(t, WALK, HOME)), 1.7, -1);
            const a = part(t, THERE - 60, THERE + 60) * (1 - part(t, HOME, HOME + 120)), q = 1 - both(part(t, WALK, HOME)), sway = Math.sin(part(t, WALK, HOME) * Math.PI * 3) * 6 * k;
            if (a > 0) {
                const x = mix(me.x, p.x, q) - dy / D * sway, y = mix(me.y, p.y, q) + dx / D * sway;
                outline(x, y, a);
                body(x, y, .35, .2 * a, t, 0);
            }
            if (t > HOME && !home)
                body(me.x, me.y, 1 - out(part(t, HOME, END - 40), 1.5), 1, t, -dir * 20);
            if (!home && t >= END - 40) {
                home = true;
                show();
                press(S, me.el, .35);
                for (let i = 0; i < 12; i++) {
                    const [x, y, nx, ny] = round(me, Math.random(), 0);
                    F.puff('fog', x, y, nx * 60, ny * 60, 5 * k, 13 * k, .3, { a: .5 });
                }
            }
        } };
});
export const beguilingDefenses = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 135), COME = 400, BACK = 500, LAND = 840, END = 1300, r = 15 * k, side = Math.sign(p.x - me.x) || 1, X = me.x + side * me.w * .28, Y = me.y, dx = clamp((me.x - p.x) * .16, -20, 20), dy = clamp((me.y - p.y) * .16, -16, 16);
    let hit = false, sat = false;
    const at = (q, n) => ([mix(p.x, X, q) + Math.sin(q * 9 + n * 2.1) * 15 * k * Math.sin(q * Math.PI), mix(p.t + 4, Y, q) - Math.sin(q * Math.PI) * (38 + n * 17) * k + Math.sin(q * 14 + n) * 5 * k * Math.sin(q * Math.PI)]);
    return { ms: END - 40, begin() {
            ride(w, me.el, COME - 170, BACK + 330, (t) => ({ transform: `perspective(360px) rotateY(${(-side * 40 * (both(part(t, COME - 170, COME - 10)) - both(part(t, BACK + 60, BACK + 330)))).toFixed(1)}deg)`, filter: `brightness(${(1 + .9 * hump(t, COME - 40, BACK + 60)).toFixed(2)})` }), 26);
            if (p.el !== me.el)
                ride(w, p.el, LAND, END, (t) => { const q = both(part(t, LAND + 30, LAND + 220)) * (1 - both(part(t, END - 150, END))); return { transform: `translate(${(dx * q).toFixed(1)}px, ${(dy * q + 3 * hump(t, LAND, LAND + 120)).toFixed(1)}px) rotate(${(-side * (4 + 2 * Math.sin(t / 90)) * q).toFixed(2)}deg)`, filter: `brightness(${(1 + .22 * q).toFixed(2)}) sepia(${(.35 * q).toFixed(2)})` }; }, 30);
        }, step(t) {
            if (t < COME) {
                const q = both(part(t, 0, COME)), [x, y] = at(q, 0), [x1, y1] = at(Math.min(1, q + .03), 0);
                moth(g, x, y, r * Math.min(1, .3 + q * 3), Math.atan2(y1 - y, x1 - x) + Math.PI / 2, t / 26, '#ff86c4', '#c24b98');
                if (often(.6))
                    F.dot('s', x, y, rnd(-20, 20), rnd(10, 40), { ramp: PINK, r: rnd(.6, 1.2), life: rnd(.25, .5), fall: 40 });
            }
            if (!hit && t >= COME) {
                hit = true;
                tug(S, me.el, -side * 3, 0, 160);
                for (let i = 0; i < 22; i++)
                    F.dot('s', X, Y, side * rnd(20, 260), rnd(-170, 170), { ramp: i % 2 ? PINK : GILT, r: rnd(.6, 1.5), life: rnd(.2, .45), fall: 120 });
            }
            if (t >= COME && t < END)
                for (let n = 0; n < 3; n++) {
                    const go = BACK - 100 + n * 55, q = both(part(t, go, LAND + n * 40)), off = part(t, END - 260 + n * 50, END - 40);
                    if (t < go || off >= 1)
                        continue;
                    const S1 = 1 - q, [x, y] = at(S1, n), sit = q >= 1, sx = p.x + (n - 1) * Math.min(p.w * .3, 34 * k), X1 = mix(x, sx, inn(q, 3)), Y1 = mix(y, p.t + 1, inn(q, 3));
                    moth(g, X1, Y1, r * (n ? .78 : 1) * (1 - inn(off, 1.5)), sit ? (n - 1) * .3 : -side * .7, sit ? Math.sin(t / 150 + n) * .8 : t / 27 + n, '#ffd76a', '#b8862f');
                    if (!sit && often(.4))
                        F.dot('s', X1, Y1, rnd(-20, 20), rnd(10, 40), { ramp: GILT, r: rnd(.6, 1.1), life: rnd(.25, .45), fall: 40 });
                }
            if (!sat && t >= LAND) {
                sat = true;
                for (let i = 0; i < 12; i++)
                    F.dot('s', p.x + rnd(-.4, .4) * p.w, p.t, rnd(-50, 50), rnd(-60, 20), { ramp: GILT, r: rnd(.7, 1.4), life: rnd(.4, .7), fall: 90 });
            }
        } };
});
export const darkDelirium = timed((w) => {
    var _a;
    const { S, F, hi: g, me, k } = w, p = foe(w, 130), fear = ((_a = w.opts) === null || _a === void 0 ? void 0 : _a.way) === 'frightened', ms = 1180, far = w.list.filter((q) => ![me.el, p.el].some((el) => q.el.contains(el))), others = far.filter((q) => !far.some((z) => z !== q && z.el.contains(q.el))), n = 9;
    const wood = Array.from({ length: n }, (_, i) => { const u = i / (n - 1) * 2 - 1, back = 1 - Math.abs(u) ** 2, x = p.x + u * (p.w * .5 + 24 * k), y = back > .3 ? p.t + 3 : p.t + p.h + 6 * k, H = rnd(.8, 1.15) * (back > .3 ? 76 : 88) * k; return { x, y, H, lean: u * .3 + rnd(-.16, .16), at: 90 + Math.abs(u) * 60 + rnd(0, 160), s: rnd(0, 6), b: rnd(9, 13) * k, arms: [.4, .58, .74].map((q, j) => ({ q, s: j % 2 ? 1 : -1, L: rnd(.26, .4) })) }; });
    const dots = [];
    let got = false;
    return { ms, begin() {
            for (const q of others)
                S.move(q.el, [{ filter: 'none' }, { filter: 'brightness(.5) saturate(.35)', offset: .3 }, { filter: 'brightness(.5) saturate(.35)', offset: .8 }, { filter: 'none' }], { duration: ms + 380, easing: 'ease-in-out' });
            if (p.el !== me.el)
                ride(w, p.el, 420, ms + 60, (t) => { const q = part(t, 420, ms + 60), z = Math.sin(q * Math.PI * 5) * (1 - q) ** .5; return { transform: `perspective(320px) translateX(${(z * 5).toFixed(1)}px) rotateY(${(z * 24).toFixed(1)}deg) scale(${(1 - (fear ? .07 : 0) * hump(t, 420, ms + 60)).toFixed(3)})` }; }, 40);
        }, step(t, o) {
            for (const [i, b] of wood.entries()) {
                const up = out(part(t, b.at, b.at + 380), 1.7);
                if (up <= 0)
                    continue;
                const at = (q) => { const H = b.H * q; return (w.pull(b.x + Math.sin(b.lean) * H + Math.sin(q * 5 + b.s) * 7 * k * q, b.y - Math.cos(b.lean) * H, o).slice(0, 2)); }, fade = 1 - part(o, 180, 420);
                if (fade <= 0)
                    continue;
                const c = ['#2a3340', '#7f95a0', '#0d1016'], thin = 1 - part(o, 0, 420) * .7;
                for (const a of b.arms) {
                    const z = clamp((up - a.q) / (1 - a.q) * 1.2);
                    if (z > 0)
                        limb(g, line(6, (q) => { const H = b.H * a.q, L = b.H * a.L * q, y0 = b.y - Math.cos(b.lean) * H, x0 = b.x + Math.sin(b.lean) * H + Math.sin(a.q * 5 + b.s) * 7 * k * a.q; return (w.pull(x0 + a.s * L, y0 - L * (.35 + q * .7), o).slice(0, 2)); }, z), b.b * .42 * thin, c);
                }
                limb(g, line(12, at, up), b.b * thin, c);
                if (o < 0 && t > 520 && i % 2 === (fear ? 0 : 1)) {
                    const [x, y] = at(fear ? .52 : .78), z = out(part(t, 520 + i * 40, 640 + i * 40));
                    if (z <= 0)
                        continue;
                    if (fear)
                        for (const s of [-1, 1]) {
                            g.fillStyle = '#0d1016';
                            g.beginPath();
                            g.ellipse(x + (s * 4.6 + 8) * k, y, 4.6 * k, 3.6 * k * z, 0, 0, TAU);
                            g.fill();
                            g.fillStyle = '#f7e27a';
                            g.beginPath();
                            g.ellipse(x + (s * 4.6 + 8) * k, y, 3.2 * k, 2.6 * k * z * (Math.sin(t / 150 + i) > .96 ? .1 : 1), s * .3, 0, TAU);
                            g.fill();
                        }
                    else {
                        F.light(g, x, y, 20 * k * z, .5, '150, 246, 200');
                        bloom(g, x, y, 7 * k, z, i, '#c9fbe6');
                    }
                }
            }
            if (o < 0)
                for (let i = times(1.7 * part(t, 60, 300)); i--;)
                    dots.push(F.puff(Math.random() < .3 ? 'fey' : 'fog', p.x + rnd(-.7, .7) * p.w, p.t + p.h + rnd(-6, 10) * k, rnd(-44, 44), rnd(-26, 4), 8 * k, rnd(16, 27) * k, rnd(.45, .8), { a: .5 }));
            if (!got && o >= 0) {
                got = true;
                gather(w, dots);
            }
        } };
});
function dart(g, L, a) {
    g.globalAlpha = a;
    g.lineCap = 'round';
    for (const [lw, c] of ([[5, '#17141f'], [2.4, '#c9a06a']])) {
        g.strokeStyle = c;
        g.lineWidth = lw;
        g.beginPath();
        g.moveTo(-L, 0);
        g.lineTo(-8, 0);
        g.stroke();
    }
    g.beginPath();
    g.moveTo(3, 0);
    g.lineTo(-11, -6);
    g.lineTo(-7, 0);
    g.lineTo(-11, 6);
    g.closePath();
    g.fillStyle = '#eef3fa';
    g.fill();
    g.strokeStyle = '#17141f';
    g.lineWidth = 1.4;
    g.stroke();
    for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(-L + 13, 0);
        g.lineTo(-L + 6, s * 6.5);
        g.lineTo(-L - 6, s * 6.5);
        g.lineTo(-L, 0);
        g.closePath();
        g.fillStyle = '#d9574c';
        g.fill();
        g.stroke();
    }
    g.globalAlpha = 1;
}
export const entropicWard = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, IN = 300, LOOP = 940, OUTT = 1130, END = 1340, right = me.x < v.x, sx = right ? 1 : -1, x0 = me.x - sx * (Math.abs(me.x - v.l) * .3), y0 = v.t - 70, q0 = right ? .9 : .1, TURN = 1.6 * sx, L = 46 * k;
    const at = (t) => {
        const [ex, ey] = round(me, q0, 30 * k);
        if (t < IN) {
            const q = part(t, 0, IN);
            return ([mix(x0, ex, q), mix(y0, ey, q)]);
        }
        if (t < LOOP) {
            const q = part(t, IN, LOOP), [x, y] = round(me, q0 + TURN * q, (30 - 19 * hump(t, IN, LOOP)) * k);
            return ([x, y]);
        }
        const [x, y] = round(me, q0 + TURN, 30 * k), [a, b] = round(me, q0 + TURN - .02 * sx, 30 * k), d = Math.hypot(x - a, y - b) || 1, z = (t - LOOP) / (OUTT - LOOP) * 620 * k;
        return ([x + (x - a) / d * z, y + (y - b) / d * z]);
    };
    let bye = false;
    return { ms: END - 40, begin() { ride(w, me.el, 150, 1200, (t) => { const q = hump(t, 150, 1200); return { transform: `skewX(${(Math.sin(t / 74) * 7 * q).toFixed(2)}deg) scale(${(1 + Math.sin(t / 58) * .045 * q).toFixed(3)}, ${(1 - Math.sin(t / 58) * .08 * q).toFixed(3)})` }; }, 50); for (const p of w.list)
            if (p.el !== me.el && Math.hypot(p.x - me.x, p.y - me.y) < 130 * k)
                ride(w, p.el, 200, 1150, (t) => ({ transform: `skewY(${(Math.sin(t / 80 + p.x) * 2.4 * hump(t, 200, 1150)).toFixed(2)}deg)` }), 30); }, step(t) {
            const a = both(part(t, 90, 330)) * (1 - both(part(t, 1050, END)));
            if (a > 0)
                for (let i = 0; i < 5; i++) {
                    const path = () => { g.beginPath(); for (let j = 0; j <= 64; j++) {
                        const u = j / 64, z = (7 + i * 10) * k * (.5 + .5 * a) + Math.sin(u * TAU * (3 + i % 3) + t / (150 + i * 22) * (i % 2 ? 1 : -1)) * (4 + i * 1.4) * k, [x, y] = round(me, u + Math.sin(t / 400 + i) * .03, z);
                        g.lineTo(x, y);
                    } g.closePath(); };
                    coat(g, path, [[4.4 * k, `rgba(40, 20, 66, ${.5 * a * (1 - i * .15)})`], [1.7 * k, `rgba(${i % 2 ? '92, 236, 206' : '186, 130, 255'}, ${a * (.95 - i * .15)})`]]);
                }
            if (t < OUTT)
                for (const [late, al] of [[90, .2], [48, .38], [0, 1]]) {
                    const T = t - late;
                    if (T < 0)
                        continue;
                    const [x, y] = at(T), [x1, y1] = at(T + 8);
                    g.save();
                    g.translate(x, y);
                    g.rotate(Math.atan2(y1 - y, x1 - x));
                    dart(g, L, al);
                    g.restore();
                }
            if (t > IN && t < LOOP && often(.6)) {
                const [x, y] = at(t);
                F.spark(x, y, rnd(-50, 50), rnd(-50, 50), 'force', { life: rnd(.2, .4), fall: 0 });
            }
            if (!bye && t >= LOOP) {
                bye = true;
                const [x, y] = at(LOOP);
                for (let i = 0; i < 12; i++)
                    F.spark(x, y, rnd(-150, 150), rnd(-150, 150), i % 2 ? 'force' : 'elec', { life: rnd(.2, .4), fall: 0 });
            }
        } };
});
export const entropicStrike = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 140), R = 31 * k, OPEN = 220, FIND = 560, GAP = 720, SHUT = 1080, END = 1260, y = me.t - v.t > R * 1.5 ? me.t - R * .62 : me.t + me.h + R * .62, a = Math.atan2(p.y - y, p.x - me.x), seam = jag(p.x - p.w * .4, p.y + p.h * .22, p.x + p.w * .4, p.y - p.h * .22, 13 * k, 4);
    let hit = false;
    return { ms: END - 40, begin() { press(S, me.el, .5); if (p.el !== me.el) {
            ride(w, p.el, FIND, SHUT + 90, (t) => ({ transform: `translateX(${(Math.sin(t / 10) * 1.6 * (1 - part(t, SHUT - 60, SHUT + 90))).toFixed(1)}px)`, filter: `brightness(${(1 - .25 * part(t, FIND, GAP)).toFixed(2)})` }), 40);
        } }, step(t) {
            const open = out(part(t, 40, OPEN), 1.8) * (1 - inn(part(t, SHUT, END - 30), 1.5)) * (Math.abs(t - 395) < 34 ? .2 : 1), hunt = part(t, OPEN, FIND), lock = both(part(t, 460, FIND)), lx = mix(Math.sin(hunt * 9), Math.cos(a), lock), ly = mix(Math.cos(hunt * 7) * .5, Math.sin(a), lock);
            if (t >= END)
                return;
            const see = part(t, FIND - 30, GAP) * (1 - part(t, SHUT - 80, SHUT));
            if (see > 0)
                for (let i = 0; i < 5; i++) {
                    const u = (i - 2) / 2, X = p.x + u * p.w * .42, Y = p.y - u * p.h * .1, q = Math.min(1, see * 1.4);
                    coat(g, () => { g.beginPath(); g.moveTo(me.x + lx * R * .4, y); g.lineTo(mix(me.x, X, q), mix(y, Y, q)); }, [[2.6 * k, `rgba(40, 20, 66, ${.4 * see})`], [1.1 * k, `rgba(146, 244, 214, ${.8 * see})`]]);
                }
            eye(g, me.x, y, R, Math.max(.02, open), lx, ly, lock);
            if (!hit && t >= GAP) {
                hit = true;
                tug(S, p.el, Math.cos(a) * 5, Math.sin(a) * 5, 220);
                for (let i = 0; i < 18; i++) {
                    const c = seam[(Math.random() * seam.length) | 0];
                    F.spark(c[0], c[1], rnd(-90, 90), rnd(-120, 40), i % 3 ? 'force' : 'elec', { life: rnd(.25, .5) });
                }
            }
            const z = out(part(t, GAP, GAP + 90)) * (1 - inn(part(t, SHUT, END - 20), 1.4));
            if (z > 0) {
                g.save();
                clipTile(g, p);
                g.beginPath();
                seam.forEach(([x, Y], i) => g.lineTo(x, Y - 6 * k * z * Math.sin(i / (seam.length - 1) * Math.PI)));
                seam.slice().reverse().forEach(([x, Y], i) => g.lineTo(x, Y + 6 * k * z * Math.sin(i / (seam.length - 1) * Math.PI)));
                g.closePath();
                g.fillStyle = '#d9fff2';
                g.fill();
                g.strokeStyle = '#3fd6b4';
                g.lineWidth = 2.4 * k;
                g.lineJoin = 'round';
                g.stroke();
                g.restore();
            }
        } };
});
export const createThrall = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 135), DOWN = 620, TIE = [560, 980], PULL = 1080, PLAY = [1240, 2420], END = 3000, W = Math.min(p.w * .36, 62 * k), up = clamp(p.t - v.t - 14 * k, 46 * k, 92 * k), y0 = p.t - up, knot = [[-1, -.5], [1, -.5], [-1, .5], [1, .5]].map(([x, y], i) => ({ x: x * p.w * .44, y: y * p.h * .8, bx: x * W * (i < 2 ? .96 : .5), T: TIE[0] + i * 90 }));
    let on = false;
    const sway = (t) => { const q = part(t, PLAY[0], PLAY[1]), z = Math.sin(q * Math.PI) ** .5; return { r: 9 * z * Math.sin(q * TAU * 1.5), x: 11 * k * z * Math.sin(q * TAU * 1.5), y: -7 * k * z * Math.abs(Math.sin(q * TAU * 1.5)) }; }, lift = (t) => both(part(t, PULL, PULL + 200)) * (1 - both(part(t, PLAY[1], PLAY[1] + 260)));
    const doll = (t) => { const s = sway(t - 70), q = lift(t); return { x: s.x, y: s.y - 7 * k * q + 5 * Math.sin(part(t, PLAY[1] + 200, PLAY[1] + 420) * Math.PI), r: s.r * .8 }; };
    return { ms: END - 40, begin() { for (const el of new Set([me.el, p.el]))
            ride(w, el, PULL, END - 100, (t) => { const d = doll(t), a = el === p.el ? 1 : .45; return { transform: `translate(${(d.x * a).toFixed(1)}px, ${(d.y * a).toFixed(1)}px) rotate(${(d.r * a).toFixed(2)}deg)` }; }, 80); }, step(t) {
            const come = out(part(t, 0, DOWN), 2), go = inn(part(t, PLAY[1] + 180, END - 60), 1.8), a = Math.min(1, come * 2) * (1 - go), s = sway(t), X = p.x + s.x, Y = y0 - (1 - come) * 60 * k - go * 50 * k + s.y * .6 - 3 * k * lift(t), c = Math.cos(s.r * Math.PI / 180), n = Math.sin(s.r * Math.PI / 180), d = doll(t), dc = Math.cos(d.r * Math.PI / 180), dn = Math.sin(d.r * Math.PI / 180);
            if (a <= 0)
                return;
            g.save();
            g.globalAlpha = a;
            g.lineCap = 'round';
            for (const [i, o] of knot.entries()) {
                const q = both(part(t, o.T, o.T + 260)), x0 = X + o.bx * c, y1 = Y + o.bx * n + (i < 2 ? 0 : 3 * k), tx = p.x + d.x + o.x * dc - o.y * .5 * dn, ty = p.y + d.y + o.x * dn + o.y * .5 * dc, x = mix(x0, tx, q), y = mix(y1 + 10 * k, ty, q), slack = 13 * k * (1 - both(part(t, PULL - 90, PULL + 30))) + 24 * k * go;
                if (t < o.T)
                    continue;
                for (const [lw, col] of ([[3, 'rgba(60, 34, 98, .7)'], [1.2, '#e2ccff']])) {
                    g.strokeStyle = col;
                    g.lineWidth = lw;
                    g.beginPath();
                    g.moveTo(x0, y1);
                    g.quadraticCurveTo((x0 + x) / 2 + (i % 2 ? 1 : -1) * slack, (y1 + y) / 2 + slack * .6, x, y);
                    g.stroke();
                }
                if (q >= 1) {
                    F.light(g, x, y, 9 * k, .5, '211, 180, 255');
                    g.fillStyle = '#f0e4ff';
                    g.beginPath();
                    g.arc(x, y, 2.4 * k, 0, TAU);
                    g.fill();
                }
            }
            g.translate(X, Y);
            g.rotate(s.r * Math.PI / 180);
            for (const [b, L, y] of [[-.42, W * .62, 1], [0, W, 0]]) {
                g.save();
                g.translate(0, y * k);
                g.rotate(b);
                for (const [lw, col] of ([[8.4, '#1b1030'], [5.4, '#7a5336'], [1.6, 'rgba(255, 226, 184, .55)']])) {
                    g.strokeStyle = col;
                    g.lineWidth = lw * k;
                    g.beginPath();
                    g.moveTo(-L, lw < 2 ? -1.6 * k : 0);
                    g.lineTo(L, lw < 2 ? -1.6 * k : 0);
                    g.stroke();
                }
                g.restore();
            }
            g.restore();
            if (!on && t >= PULL) {
                on = true;
                shove(S, p, { push: 5, far: 90, list: rest(w, p) });
                for (let i = 12; i--;)
                    F.spark(p.x + rnd(-.5, .5) * p.w, p.t, rnd(-90, 90), rnd(-120, 10), 'force', { life: rnd(.3, .6) });
            }
        } };
});
export const hexbladesCurse = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 135), FLY = 310, MELT = 640, HEAL = 1010, END = 1290, L = 88 * k, b = 5.4 * k, X = p.x, Y = p.t + p.h * .42, tilt = clamp((me.x - p.x) / 300, -.35, .35), cracks = Array.from({ length: 8 }, (_, i) => vein(X, Y, i / 8 * TAU + rnd(-.2, .2), p.w * (Math.abs(Math.cos(i / 8 * TAU)) * .42 + .1), 6));
    let hit = false, sunk = false;
    return { ms: END - 40, begin() { press(S, me.el, .5); }, step(t) {
            const f = part(t, 0, FLY);
            if (t < HEAL) {
                const e = inn(f, 1.25), q = f < 1 ? 0 : Math.sin((t - FLY) / 17) * Math.exp(-(t - FLY) / 85) * .16, melt = part(t, MELT, HEAL), stab = L * .24;
                const tipX = mix(me.x, X, e), tipY = mix(me.y, Y, e) - Math.sin(e * Math.PI) * 46 * k, a = f < 1 ? mix(Math.PI / 2 - TAU * 1.5 * Math.sign(X - me.x || 1), Math.PI / 2, e) : Math.PI / 2 + q;
                g.save();
                g.translate(tipX, tipY);
                g.rotate(a + tilt * e);
                g.translate(-L + (f >= 1 ? stab * 0 : 0), 0);
                if (melt > 0) {
                    g.beginPath();
                    const x = mix(-b * 7, L, melt);
                    g.moveTo(L + 9, -60);
                    g.lineTo(L + 9, 60);
                    for (let i = 12; i >= 0; i--)
                        g.lineTo(x + (i % 2 ? 7 : -5) * k, -60 + i * 10);
                    g.closePath();
                    g.clip();
                }
                hexblade(g, L, b, f < 1 ? .4 : 1, t);
                g.restore();
                if (melt > 0 && often(.8)) {
                    const u = mix(-L, 0, melt);
                    F.dot('d', X + Math.cos(Math.PI / 2 + tilt) * u + rnd(-3, 3), Y + Math.sin(Math.PI / 2 + tilt) * u, rnd(-12, 12), rnd(20, 60), { c: ['#c47bff', '#4a3b66'], r: rnd(1.2, 2.4) * k, fall: 420, life: rnd(.2, .35) });
                }
            }
            if (!hit && f >= 1) {
                hit = true;
                if (p.el !== me.el)
                    S.move(p.el, [{ transform: 'none' }, { transform: 'translateY(8px) scale(.98, .9)', offset: .14 }, { transform: 'translateY(-2px)', offset: .4 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
                shove(S, p, { push: 9, far: 110, list: rest(w, p) });
                for (let i = 0; i < 22; i++)
                    F.dot('s', X, Y, rnd(-230, 230), rnd(-260, 40), { ramp: VIO, r: rnd(.7, 1.7), life: rnd(.25, .5), fall: 420 });
            }
            if (!sunk && t >= MELT + 80) {
                sunk = true;
                if (p.el !== me.el)
                    ride(w, p.el, t, HEAL + 140, (T) => ({ transform: `translateX(${(Math.sin(T / 12) * 1.4 * (1 - part(T, HEAL, HEAL + 140))).toFixed(1)}px)`, filter: `brightness(${(1 - .3 * hump(T, MELT, HEAL + 140)).toFixed(2)}) hue-rotate(${(20 * hump(T, MELT, HEAL + 140)).toFixed(0)}deg)` }), 28);
            }
            const z = out(part(t, FLY, MELT + 60), 1.6) * (1 - inn(part(t, HEAL, END - 30), 1.4)), hot = .6 + .4 * hump(t, MELT, HEAL + 100);
            if (z > 0) {
                g.save();
                clipTile(g, p);
                g.lineCap = g.lineJoin = 'round';
                for (const c of cracks)
                    for (const [lw, col] of ([[6, `rgba(24, 14, 38, .7)`], [3.1, `rgba(176, 90, 255, ${hot})`], [1.1, `rgba(250, 232, 255, ${hot})`]])) {
                        partial(g, c, z);
                        g.strokeStyle = col;
                        g.lineWidth = lw * k;
                        g.stroke();
                    }
                g.restore();
            }
            void v;
        } };
});
export const hexWarrior = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, UP = 230, RUN = 300, DONE = 800, SLAM = 1010, END = 1240, L = clamp(me.w * .82, 96 * k, 170 * k), b = 6 * k, up = me.t - v.t > 60 * k ? -1 : 1, y1 = up < 0 ? me.t - 26 * k : me.t + me.h + 26 * k, x0 = me.x - L * .34;
    let hit = false;
    return { ms: END - 40, begin() { ride(w, me.el, 0, UP, (t) => ({ transform: `translateY(${(3 * hump(t, 0, UP)).toFixed(1)}px)` }), 10); }, step(t) {
            if (t < SLAM) {
                const q = out(part(t, 0, UP), 1.8) * (1 - inn(part(t, DONE + 60, SLAM), 2.2)), z = mix(.35, 1, out(part(t, 0, UP))), y = mix(me.y, y1, q) - Math.sin(part(t, DONE, SLAM) * Math.PI) * 13 * k, f = part(t, RUN, DONE), X = mix(-b * 6, L + 6, both(f)), tip = Math.sin(part(t, DONE, SLAM) * Math.PI) * -.1;
                g.save();
                g.translate(x0, y);
                g.rotate(tip);
                g.scale(z, z);
                g.save();
                g.beginPath();
                g.rect(X, -80, L * 2, 160);
                g.clip();
                sword(g, L, b);
                g.restore();
                if (f > 0) {
                    g.save();
                    g.beginPath();
                    g.rect(-L, -80, X + L, 160);
                    g.clip();
                    hexblade(g, L, b, part(t, RUN + 90, DONE + 60), t);
                    g.restore();
                }
                if (f > 0 && f < 1)
                    for (let i = -1; i < 2; i++)
                        tongue(g, X + i * 6 * k, b * 1.7, 7 * k, (30 - Math.abs(i) * 9) * k * (1 + .2 * Math.sin(t / 27 + i)), -6 * k + Math.sin(t / 40 + i) * 4, ['#7a3fc0', '#c07bff', '#f6e8ff']);
                g.restore();
                if (f > 0 && f < 1)
                    for (let i = times(1.6); i--;)
                        F.dot('s', x0 + X, y + rnd(-b, b), rnd(-120, 40), rnd(-150, 30), { ramp: VIO, r: rnd(.7, 1.6), life: rnd(.2, .45), fall: 260 });
            }
            if (!hit && t >= SLAM) {
                hit = true;
                S.move(me.el, [{ transform: 'none' }, { transform: 'translateY(6px) scale(1.02, .88)', offset: .22 }, { transform: 'translateY(-1px)', offset: .6 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
                shove(S, me, { push: 10, far: 110, list: rest(w) });
                for (let i = 0; i < 26; i++) {
                    const [x, y, nx, ny] = round(me, Math.random(), 0), s = rnd(60, 230);
                    F.dot('s', x, y, nx * s, ny * s, { ramp: VIO, r: rnd(.7, 1.6), life: rnd(.25, .5), fall: 200 });
                }
            }
            const lit = part(t, SLAM, SLAM + 40) * (1 - part(t, SLAM + 60, END - 20));
            if (lit > 0) {
                g.save();
                clipTile(g, me);
                g.translate(me.x - me.w * .4, me.y);
                g.globalAlpha = lit;
                hexblade(g, me.w * .8, Math.min(b * 1.3, me.h * .16), 1, t);
                g.restore();
            }
        } };
});
export const accursedSpecter = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 140), FALL = 190, RISE = 480, CAST = 400, CATCH = 560, DRAG = 960, BOW = 1160, END = 1390, s = 23 * k, hx = p.x, hy = Math.max(v.t + s, p.t - 48 * k), mx = me.x + Math.sign(p.x - me.x || 1) * me.w * .16, my = Math.max(v.t + s, me.t - s * 1.15), side = Math.sign(me.x - p.x) || 1;
    let hit = false, gone = false;
    return { ms: END - 40, begin() {
            if (p.el !== me.el)
                ride(w, p.el, 0, END, (t) => { const q = inn(part(t, 0, FALL), 2), z = 1 - both(part(t, DRAG, END)); return { transform: `translateY(${(9 * q * z + 2 * hump(t, FALL, FALL + 90)).toFixed(1)}px) rotate(${(side * 8 * q * z).toFixed(2)}deg)`, filter: `brightness(${(1 - .5 * q * z).toFixed(2)}) saturate(${(1 - .8 * q * z).toFixed(2)})` }; }, 50);
            ride(w, me.el, CAST - 60, DRAG, (t) => ({ transform: `translate(${(-side * (3 * hump(t, CAST - 60, CATCH) - 4 * hump(t, CATCH, CATCH + 220) * -1)).toFixed(1)}px, 0) rotate(${(side * 2 * hump(t, CATCH, DRAG)).toFixed(2)}deg)` }), 24);
        }, step(t) {
            if (t >= END)
                return;
            const up = out(part(t, FALL - 30, RISE), 1.5), yank = t > CATCH ? Math.exp(-(t - CATCH) / 80) * Math.sin((t - CATCH) / 20) : 0, d = both(part(t, CATCH + 70, DRAG)), dive = inn(part(t, BOW, END - 40), 1.8), bow = hump(t, DRAG, BOW + 60);
            const x = mix(mix(hx, mx, d), me.x, dive) - side * (1 - d) * 16 * k * hump(t, RISE - 80, CATCH + 60) + yank * 5, y = mix(mix(p.y, hy, up), my, d) - Math.sin(d * Math.PI) * 16 * k + (me.y - my) * dive + bow * 7 * k, S0 = s * mix(.45, 1, up) * (1 - dive * .85);
            const nx = x, ny = y + S0 * .12;
            if (up > 0)
                specter(g, x, y, S0, (t < CATCH ? -side * .14 * up : side * (.22 * hump(t, CATCH, DRAG) + .5 * bow)) + yank * .12, t, Math.min(1, up * 1.5) * .94, t < DRAG ? -side * hump(t, CATCH - 60, DRAG + 60) : 0);
            const c = part(t, CAST, CATCH), off = part(t, BOW, BOW + 80);
            if (c > 0 && off < 1 && up > 0) {
                const slack = (1 - d) * (t < CATCH ? 26 : 26 * Math.exp(-(t - CATCH) / 60)) * k, tip = inn(c, 1.2);
                chain(g, line(60, (q) => [mix(me.x, nx, q), mix(me.y, ny, q) + Math.sin(q * Math.PI) * slack], tip), 4.4 * k, ['#8f7bb8', '#cbb7f2']);
                if (c >= 1) {
                    g.beginPath();
                    g.ellipse(nx, ny, S0 * .55, S0 * .2, 0, 0, TAU);
                    g.strokeStyle = '#17141f';
                    g.lineWidth = 6 * k;
                    g.stroke();
                    g.strokeStyle = '#a78fd8';
                    g.lineWidth = 3.2 * k;
                    g.stroke();
                }
            }
            if (!hit && t >= CATCH) {
                hit = true;
                for (let i = 0; i < 16; i++)
                    F.dot('s', nx, ny, rnd(-190, 190), rnd(-190, 90), { ramp: VIO, r: rnd(.6, 1.4), life: rnd(.2, .4), fall: 260 });
            }
            if (up > 0 && dive < 1 && often(.5))
                F.puff('fog', x + rnd(-.6, .6) * S0, y + S0 * 1.2, rnd(-14, 14), rnd(0, 34), 4 * k, rnd(8, 13) * k, rnd(.3, .5), { a: .4 });
            if (!gone && t >= END - 60) {
                gone = true;
                press(S, me.el, .5);
                for (let i = 0; i < 12; i++) {
                    const [a, b, u, z] = round(me, Math.random(), 0);
                    F.puff('fog', a, b, u * 80, z * 80, 4 * k, 12 * k, .32, { a: .55 });
                }
            }
        } };
});
export const fathomlessPlunge = timed((w) => {
    const { S, F, hi: g, me, k } = w, crew = w.list.filter((p) => p.el !== me.el && card(p)).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)).slice(0, 5), all = [me, ...crew], SUCK = 220, SHUT = 800, BACK = 860, END = 1480, R = Math.max(66 * k, me.w * .66);
    const ride1 = all.map((p, i) => ({ p, a: Math.atan2(p.y - me.y, p.x - me.x), d: Math.hypot(p.x - me.x, p.y - me.y), go: i ? SUCK - 60 + (i - 1) * 34 : SUCK + 170, back: BACK + i * 52, n: (undefined), show: () => { }, up: false, on: false }));
    return { ms: END - 40, step(t) {
            const open = out(part(t, 20, SUCK + 60), 1.7) * (1 - inn(part(t, SHUT - 140, SHUT), 1.6));
            if (open > .01) {
                const r = R * open;
                g.save();
                g.translate(me.x, me.y + me.h * .2);
                g.scale(1, .56);
                const l = g.createRadialGradient(0, 0, 0, 0, 0, r);
                l.addColorStop(0, '#0c3b46');
                l.addColorStop(.35, '#176873');
                l.addColorStop(.8, '#2fa3a8');
                l.addColorStop(1, '#9ff0e2');
                g.beginPath();
                for (let i = 0; i <= 40; i++) {
                    const a = i / 40 * TAU, z = r * (1 + .05 * Math.sin(a * 5 + t / 70));
                    g.lineTo(Math.cos(a) * z, Math.sin(a) * z);
                }
                g.closePath();
                g.fillStyle = l;
                g.fill();
                g.strokeStyle = '#d9fff6';
                g.lineWidth = 3 * k;
                g.stroke();
                g.lineCap = 'round';
                for (let j = 0; j < 5; j++)
                    for (const [lw, c] of ([[7, 'rgba(12, 59, 70, .5)'], [3, 'rgba(218, 255, 246, .85)']])) {
                        g.beginPath();
                        for (let i = 0; i <= 20; i++) {
                            const q = i / 20, a = j / 5 * TAU + q * 3.6 + t / 95, z = r * (1 - q) ** 1.1 * .95;
                            g.lineTo(Math.cos(a) * z, Math.sin(a) * z);
                        }
                        g.strokeStyle = c;
                        g.lineWidth = lw * k;
                        g.stroke();
                    }
                g.restore();
                for (let i = times(1.8); i--;) {
                    const a = rnd(0, TAU);
                    F.dot('d', me.x + Math.cos(a) * r, me.y + me.h * .2 + Math.sin(a) * r * .56, -Math.sin(a) * 120 + rnd(-30, 30), Math.cos(a) * 70 - rnd(40, 130), { c: SEA, r: rnd(1, 2.6) * k, fall: 520, life: rnd(.25, .45) });
                }
            }
            for (const c of ride1) {
                if (!c.on && t >= c.go) {
                    c.on = true;
                    c.n = ghosts(w, c.p)[0];
                    c.show = S.hide(c.p.el);
                }
                const q = inn(part(t, c.go, SHUT - 40), 1.35);
                if (c.on && c.n) {
                    if (q >= 1) {
                        c.n.remove();
                        c.n = undefined;
                    }
                    else {
                        const a = c.a + q * 5.2, d = c.d * (1 - q), z = mix(1, .1, q);
                        c.n.style.transform = `translate(${(me.x + Math.cos(a) * d - c.p.x).toFixed(1)}px, ${(me.y + Math.sin(a) * d * mix(1, .6, q) + 14 * q - c.p.y).toFixed(1)}px) rotate(${(q * 330).toFixed(1)}deg) scale(${z.toFixed(3)})`;
                    }
                }
                if (!c.up && t >= c.back) {
                    c.up = true;
                    c.show();
                    S.move(c.p.el, [{ transform: 'translateY(26px) scale(.35, .5)', filter: 'brightness(1.8) hue-rotate(20deg)' }, { transform: 'translateY(-15px) scale(1.06, 1.1)', filter: 'brightness(1.25)', offset: .42 }, { transform: 'translateY(3px) scale(1.02, .93)', offset: .74 }, { transform: 'none', filter: 'none' }], { duration: 330, easing: 'ease-out' });
                    for (let i = 0; i < 15; i++)
                        F.dot('d', c.p.x + rnd(-.45, .45) * c.p.w, c.p.t + c.p.h, rnd(-90, 90), rnd(-400, -150), { c: SEA, r: rnd(1.2, 3.6) * k, fall: 980, life: rnd(.35, .6), drag: .6 });
                    for (let i = 0; i < 4; i++)
                        F.puff('water', c.p.x + rnd(-.3, .3) * c.p.w, c.p.t + c.p.h, rnd(-40, 40), rnd(-120, -50), 7 * k, rnd(16, 24) * k, rnd(.25, .4), { a: .7 });
                }
                if (c.up && t < END - 160 && often(.13))
                    F.dot('d', c.p.x + rnd(-.45, .45) * c.p.w, c.p.t + c.p.h - 1, 0, 10, { c: SEA, r: rnd(1, 2) * k, fall: 420, life: rnd(.25, .4) });
            }
        } };
});
export const formOfDread = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, GRIP = 270, RISE = 560, SCREAM = 640, SINK = 1080, END = 1360, s = clamp((me.t - v.t + 10) / 2.3, 22 * k, 36 * k), H = s * 1.62, base = me.t + clamp(H + s * .3 - (me.t - v.t), 0, me.h);
    let loud = false;
    return { ms: END - 40, begin() { ride(w, me.el, 60, END, (t) => { const q = part(t, 60, GRIP) * (1 - part(t, SINK, END)); return { transform: `translate(${(Math.sin(t / 12) * 1.2 * q).toFixed(1)}px, ${(3 * q).toFixed(1)}px) scale(${(1 - .03 * q).toFixed(3)})`, filter: `brightness(${(1 - .38 * q).toFixed(2)}) saturate(${(1 - .7 * q).toFixed(2)})` }; }, 60); }, step(t) {
            if (t >= END)
                return;
            const up = out(part(t, GRIP - 40, RISE), 1.8) * (1 - inn(part(t, SINK, END - 40), 1.6)), jaw = out(part(t, SCREAM - 90, SCREAM + 40), 2) * (1 - both(part(t, SINK - 110, SINK + 30))), sh = jaw * Math.sin(t / 9) * 2;
            if (up > 0) {
                g.save();
                g.beginPath();
                g.rect(v.l, v.t - 60, v.w, base - v.t + 61);
                g.clip();
                for (let i = 0; i < 3; i++) {
                    const u = i - 1;
                    g.beginPath();
                    g.ellipse(me.x + u * s * .75 + Math.sin(t / 130 + i) * 3, base + H * (1 - up) - s * .5, s * .9, s * (1.5 - Math.abs(u) * .3), u * .3, 0, TAU);
                    g.fillStyle = `rgba(70, 92, 84, ${.4 * up})`;
                    g.fill();
                }
                skull(g, me.x + sh, base - H * up + s * .8, s, jaw, up, sh * .02);
                g.restore();
            }
            const grip = out(part(t, 20, GRIP), 1.7) * (1 - inn(part(t, SINK + 60, END - 20), 1.5));
            for (const side of [-1, 1])
                for (let i = 0; i < 4; i++)
                    bone(g, side < 0 ? me.l : me.l + me.w, me.t + me.h * (.16 + i * .225), 24 * k * [.85, 1.05, 1, .8][i] * clamp(grip * 1.3 - i * .08), -side, 4.6 * k);
            if (often(.7 * up))
                F.puff('necro', me.x + rnd(-.5, .5) * me.w, me.t + rnd(-4, 6), rnd(-24, 24), rnd(-30, 20), 6 * k, rnd(13, 21) * k, rnd(.4, .7), { a: .5 });
            if (!loud && t >= SCREAM) {
                loud = true;
                const c = { x: me.x, y: base - H + s * 1.1 };
                for (const p of w.list) {
                    if (p.el === me.el)
                        continue;
                    const dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy) || 1, f = 17 * Math.exp(-d / 240);
                    if (f < 1)
                        continue;
                    ride(w, p.el, t + d / v.w * 130, SINK + 160, (T) => { const q = 1 - both(part(T, SINK - 160, SINK + 160)); return { transform: `translate(${(dx / d * f * q + Math.sin(T / 10 + d) * 1.6 * q).toFixed(1)}px, ${(dy / d * f * q).toFixed(1)}px) rotate(${(Math.sign(dx) * f * .22 * q).toFixed(2)}deg)`, filter: `brightness(${(1 - .25 * q).toFixed(2)})` }; }, 26);
                }
                for (let i = 0; i < 26; i++) {
                    const a = rnd(-Math.PI, 0) * 1.25 + .4, z = rnd(140, 380);
                    F.puff('necro', c.x + rnd(-8, 8), c.y, Math.cos(a) * z, Math.sin(a) * z, 5 * k, rnd(12, 24) * k, rnd(.3, .55), { a: .6 });
                }
            }
        } };
});
export const dreadFear = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 135), GO = 130, HIT = 430, END = 960, s = 26 * k, a = Math.atan2(p.y - me.y, p.x - me.x);
    let hit = false;
    return { ms: END - 40, begin() { press(S, me.el, .5); if (p.el !== me.el)
            ride(w, p.el, HIT - 70, END, (t) => { const q = out(part(t, HIT - 70, HIT + 40)) * (1 - both(part(t, END - 230, END))); return { transform: `translate(${(Math.cos(a) * 11 * q + Math.sin(t / 10) * 2 * q).toFixed(1)}px, ${(Math.sin(a) * 11 * q).toFixed(1)}px) scale(${(1 - .13 * q).toFixed(3)})`, filter: `brightness(${(1 - .35 * q).toFixed(2)}) saturate(${(1 - .6 * q).toFixed(2)})` }; }, 34); }, step(t) {
            const q = inn(part(t, GO, HIT), 1.5), up = out(part(t, 0, GO), 2), thru = part(t, HIT, HIT + 190), jaw = part(t, GO, HIT - 40);
            if (thru >= 1)
                return;
            const x = mix(me.x, p.x, q) + Math.cos(a) * 46 * k * thru, y = mix(me.y, p.y, q) + Math.sin(a) * 46 * k * thru - Math.sin(q * Math.PI) * 18 * k;
            g.save();
            g.globalAlpha = 1 - thru;
            skull(g, x, y, s * mix(.4, 1, up) * (1 + .5 * q + .4 * thru), jaw, 1, clamp(Math.cos(a), -.3, .3) * q);
            g.restore();
            for (let i = times(2); i--;)
                F.puff('necro', x + rnd(-s, s) * .6, y + rnd(-s, s) * .6, -Math.cos(a) * rnd(30, 120), -Math.sin(a) * rnd(30, 120), 5 * k, rnd(11, 18) * k, rnd(.25, .45), { a: .55 });
            if (!hit && t >= HIT) {
                hit = true;
                for (let i = 0; i < 18; i++) {
                    const b = a + rnd(-1.2, 1.2), z = rnd(90, 300);
                    F.spark(x, y, Math.cos(b) * z, Math.sin(b) * z, 'necro', { life: rnd(.25, .5), fall: 0 });
                }
            }
        } };
});
export const spiritProjection = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, ms = 1200, LEAVE = 330, dir = me.x > v.x ? -1 : 1, room = me.t - v.t, up = room > 40 * k ? Math.min(70 * k, Math.max(44 * k, room - 4)) : -64 * k, rx = 62 * k;
    let n;
    const at = (t) => { const q = out(part(t, 90, LEAVE), 1.5), z = both(part(t, LEAVE - 60, ms)) * TAU * .8; return ([me.x + dir * (Math.sin(z) * rx) * q, me.y - up * q * (.75 + .25 * Math.cos(z)) + (1 - Math.cos(z)) * 14 * k]); };
    const passed = new Set();
    return { ms, begin() { if (card(me))
            n = ghosts(w, me)[0]; if (n)
            n.style.filter = 'brightness(1.5) saturate(.35) hue-rotate(60deg) drop-shadow(0 0 7px rgba(170, 255, 226, .9))'; ride(w, me.el, 60, ms + 420, (t) => { const q = both(part(t, 60, LEAVE)) * (1 - both(part(t, ms + 180, ms + 420))); return { transform: `translateY(${(5 * q).toFixed(1)}px) rotate(${(-dir * 2.6 * q).toFixed(2)}deg)`, filter: `brightness(${(1 - .5 * q).toFixed(2)}) saturate(${(1 - .9 * q).toFixed(2)})` }; }, 50); }, step(t, o) {
            const [bx, by] = at(t), [x, y, z] = w.pull(bx, by, o);
            if (z >= 1) {
                n === null || n === void 0 ? void 0 : n.remove();
                n = undefined;
                return;
            }
            const r = Math.sin(t / 170) * 5, s = (1 + .05 * Math.sin(t / 120)) * (1 - z * .92);
            if (n) {
                n.style.opacity = String(.72 * Math.min(1, t / 90));
                n.style.transform = `translate(${(x - me.x).toFixed(1)}px, ${(y - me.y).toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(3)})`;
            }
            else {
                g.save();
                g.translate(x, y);
                g.rotate(r * .017);
                g.scale(s, s);
                const a = .85 * Math.min(1, t / 90), u = 19 * k, sil = () => { g.beginPath(); g.arc(0, -u * 1.05, u * .52, Math.PI * .72, Math.PI * 2.28); g.bezierCurveTo(u * .5, -u * .4, u * 1.05, -u * .3, u * 1.02, u * .5); for (let i = 0; i <= 6; i++)
                    g.lineTo(mix(u * .8, -u * .8, i / 6), u * (1.5 + (i % 2 ? .3 : 0) + .14 * Math.sin(t / 80 + i))); g.lineTo(-u * 1.02, u * .5); g.bezierCurveTo(-u * 1.05, -u * .3, -u * .5, -u * .4, -u * .37, -u * .66); g.closePath(); };
                const l = g.createLinearGradient(0, -u * 1.6, 0, u * 1.8);
                l.addColorStop(0, `rgba(226, 255, 244, ${a})`);
                l.addColorStop(.5, `rgba(132, 214, 192, ${a * .75})`);
                l.addColorStop(1, 'rgba(96, 180, 164, 0)');
                F.light(g, 0, 0, u * 2.6, .35 * a, '150, 255, 220');
                sil();
                g.fillStyle = l;
                g.fill();
                g.restore();
            }
            const cord = part(t, 120, 260) * (1 - part(o, 120, 330));
            if (cord > 0) {
                const path = () => { g.beginPath(); for (let i = 0; i <= 22; i++) {
                    const q = i / 22;
                    g.lineTo(mix(me.x, x, q) + Math.sin(q * 9 - t / 80) * 7 * k * Math.sin(q * Math.PI), mix(me.y, y, q));
                } };
                coat(g, path, [[5 * k, `rgba(150, 255, 220, ${.22 * cord})`], [2 * k, `rgba(236, 255, 250, ${.95 * cord})`]]);
            }
            if (often(.8))
                F.puff('fey', x + rnd(-.45, .45) * me.w * (1 - z), y + me.h * .4 * (1 - z), rnd(-14, 14), rnd(4, 40), 4 * k, rnd(9, 15) * k, rnd(.3, .55), { a: .4 });
            if (o < 0 && t > LEAVE)
                for (const p of w.list)
                    if (p.el !== me.el && !passed.has(p.el) && Math.abs(p.x - x) < p.w * .4 && Math.abs(p.y - y) < p.h * .5) {
                        passed.add(p.el);
                        ride(w, p.el, t, t + 260, (T) => ({ transform: `translateX(${(Math.sin(T / 11) * 1.8 * (1 - part(T, t, t + 260))).toFixed(1)}px)`, filter: `brightness(${(1 + .3 * (1 - part(T, t, t + 260))).toFixed(2)}) saturate(.6)` }), 16);
                    }
        } };
});
export const HOLDS = { 'dark-delirium': darkDelirium, 'spirit-projection': spiritProjection };
export const WAYS = {
    'eldritch-master': [eldritchMaster, 1480],
    'fey-presence': [feyPresence, 1460], 'misty-escape': [mistyEscape, 1440], 'beguiling-defenses': [beguilingDefenses, 1400],
    'entropic-ward': [entropicWard, 1440], 'entropic-ward-strike': [entropicStrike, 1360], 'create-thrall': [createThrall, 3080],
    'hexblades-curse': [hexbladesCurse, 1400], 'hex-warrior': [hexWarrior, 1360], 'accursed-specter': [accursedSpecter, 1480],
    'fathomless-plunge': [fathomlessPlunge, 1560], 'limited-wish': [limitedWish, 3200], 'form-of-dread': [formOfDread, 1440], 'form-of-dread-fear': [dreadFear, 1060],
};
