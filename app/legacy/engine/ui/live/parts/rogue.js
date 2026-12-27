// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/rogue.js
import { part, mix, inn, out, both, rnd, clamp, press, shove } from '../kit.js';
import { pourNow } from '../glass.js';
import { shot } from '../shot.js';
import { ghosts, tug } from '../holds/world.js';
import { coat, foe, round, some } from '../holds/first.js';
import { card, carry, other } from '../ways.js';
import { sword } from './cantrips-draw.js';
import { often, timed, times } from './circle1-draw.js';
import { at, poly, TAU } from './bard-draw.js';
import { glide } from './sorcerer-craft.js';
import { crossbow, fabric, gemstone, HAND, hand, knight, lens, locket, mask, mindblade, PSI, rope, runes, SOULS, tape, wisp } from './rogue-draw.js';
const PINK = ([[.3, '#ffffff'], [.65, '#ff9fe4'], [1, '#a24fe0']]), SOUL = ([[.3, '#f4fffb'], [.65, '#a4e0dc'], [1, '#5b98a4']]);
const rest = (w, ...skip) => w.list.filter((p) => p.el !== w.me.el && !skip.some((s) => s.el === p.el)).map((p) => p.el);
const ride = (w, el, T0, T1, f, n = 24) => w.S.move(el, [...Array.from({ length: n }, (_, i) => f(mix(T0, T1, i / n))), { transform: 'none', filter: 'none' }], { delay: T0, duration: T1 - T0, easing: 'linear' });
const over = (t, [a, b]) => part(t, a, b);
const hump = (t, a, b) => Math.sin(part(t, a, b) * Math.PI);
const hill = (t, a, b, c, d) => both(part(t, a, b)) * (1 - both(part(t, c, d)));
const burst = (w, x, y, n, ramp, v) => { for (let i = n; i--;) {
    const a = rnd(0, TAU), s = rnd(.2, 1) * v;
    w.F.spark(x, y, Math.cos(a) * s, Math.sin(a) * s, 'steel', { ramp, fall: 160, life: rnd(.2, .5) });
} };
const dust = (w, x, y, W, n) => { for (let i = n; i--;) {
    const s = i % 2 ? 1 : -1;
    w.F.puff('dust', x + s * W * rnd(.2, .5), y, s * rnd(30, 150), rnd(-40, 0), 4 * w.k, rnd(9, 17) * w.k, rnd(.25, .45), { a: .75 });
} };
const line = (n, f, a = 0, b = 1) => Array.from({ length: n + 1 }, (_, i) => f(mix(a, b, i / n)));
const css = (x, y, r = 0, sx = 1, sy = sx) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
const free = ({ me, view: v }) => (me.x < v.x ? 1 : -1);
export const cloakLeft = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, dir = free(w), OUT = [110, 330], HIT = 430, PULL = 590, GONE = 930, HOME = [860, 1190], X = dir * Math.min(me.w * .62, 116 * k), Y = me.y > v.y ? -me.h * .5 : me.h * .5, L = 150 * k, C = ['#1d3a33', '#37685a', '#5f9a86'];
    const stab = [-1, 1].map((m) => ({ m, a: (dir > 0 ? 0 : Math.PI) + m * dir * .2, y: me.y + m * me.h * .16, x: me.x - dir * me.w * .02 * m }));
    let hit = false;
    const far = Math.abs(me.x - (dir > 0 ? v.l : v.l + v.w)) + L + 40;
    return { ms: HOME[1] + 10, begin() { ride(w, me.el, 0, HOME[1], (t) => { const q = out(over(t, OUT), 2.2) * (1 - both(over(t, HOME))), d = hump(t, 0, OUT[0]), run = over(t, HOME); return { transform: css(X * q, Y * q + d * 4 - Math.abs(Math.sin(run * Math.PI * 3)) * 6 * k * (run < 1 ? 1 : 0), -dir * 5 * Math.sin(over(t, OUT) * Math.PI), 1 - .04 * d, 1 - .2 * d - .1 * Math.sin(over(t, OUT) * Math.PI)), zIndex: 1 }; }, 50); }, step(t) {
            const drag = inn(part(t, PULL, GONE), 1.7) * far, show = part(t, 30, 130), fall = both(part(t, 130, 330));
            if (t < GONE && show > 0) {
                const f = (u, q) => { const near = clamp(1 - Math.hypot((u - .5) * 1.7, (q - .4) * .9)), lag = inn(clamp((drag / far) * 1.5 - (1 - near) * .32), 1), pull = drag * mix(.55, 1, near), sag = Math.sin(u * Math.PI) * 5 * k * fall, poke = t >= HIT ? near * dir * 13 * k * Math.exp(-(t - HIT) / 260) : 0, wave = Math.sin(u * 7 + t / 60 + q * 2) * (2 + 9 * lag) * k * q; return [me.l - 7 * k + u * (me.w + 14 * k) * mix(1, .52, lag) - dir * pull + poke + (dir > 0 ? 0 : me.w * .48 * lag), me.t - 8 * k + q * (me.h + 22 * k) * mix(.55, 1, show) + sag + wave + lag * q * 26 * k]; };
                g.globalAlpha = show;
                fabric(g, f, 5, C);
                g.globalAlpha = 1;
                const [cx, cy] = f(.5, .06);
                g.beginPath();
                g.arc(cx, cy, 6 * k, 0, TAU);
                g.fillStyle = '#e7b25f';
                g.fill();
                g.strokeStyle = '#17141f';
                g.lineWidth = 1.6;
                g.stroke();
            }
            for (const s of stab) {
                const q = inn(part(t, HIT - 150, HIT), 1.6), z = t < HIT ? (1 - q) * far : drag;
                if (t < HIT - 150 || t > GONE)
                    continue;
                const jolt = t >= HIT && t < PULL ? Math.sin((t - HIT) / 13) * 3 * Math.exp(-(t - HIT) / 60) : 0;
                at(g, s.x + dir * me.w * .2 - dir * z - Math.cos(s.a) * L, s.y - Math.sin(s.a) * (L + z) + jolt, s.a, 1, 1, () => sword(g, L, 5.4 * k));
            }
            if (!hit && t >= HIT) {
                hit = true;
                shove(S, me, { push: 5, far: 90, list: rest(w) });
                for (let i = 16; i--;)
                    F.shard(me.x + rnd(-.3, .3) * me.w, me.y + rnd(-.3, .3) * me.h, dir * rnd(20, 240), rnd(-150, 90), rnd(2, 5) * k, [C[1], C[0], ''], { life: rnd(.3, .6), vz: 60 });
            }
            if (t > HOME[0] && t < HOME[1] && often(.3))
                dust(w, me.x + X * (1 - both(over(t, HOME))), me.t + me.h, me.w * .3, 1);
        } };
});
export const tiptoe = timed((w) => {
    const { S, hi: g, me, k } = w, p = other(w, 140), GO = 420, PEEK = [500, 640], LOOK = 860, BACK = [960, 1330], UP = me.h * .5, side = Math.sign(p.x - me.x) || 1;
    let s = null;
    let show = () => { }, home = false;
    return { ms: BACK[1] + 40, begin() {
            s = shot(me.el);
            show = S.hide(me.el);
            if (p.el !== me.el)
                ride(w, p.el, PEEK[1], LOOK + 180, (t) => { const q = part(t, PEEK[1], LOOK + 180), a = Math.sin(q * TAU) * 34 * (1 - q * .4); return { transform: `perspective(340px) rotateY(${a.toFixed(1)}deg) translateX(${(a * .12).toFixed(1)}px)` }; }, 30);
        }, step(t) {
            if (!s || home)
                return;
            const go = both(part(t, 60, GO)) * (1 - both(over(t, BACK))), walk = t < GO ? part(t, 60, GO) : over(t, BACK), n = walk * Math.PI * 5, step = walk > 0 && walk < 1 ? Math.abs(Math.sin(n)) : 0, up = hill(t, PEEK[0], PEEK[1], LOOK, LOOK + 90) * UP, crouch = both(part(t, 0, 90)) * (1 - part(t, BACK[1] - 60, BACK[1]));
            const x = mix(me.x, p.x + side * (me.w - p.w) * .1, go), y = mix(me.y, p.y, go) - step * 8 * k - up, W = me.w * (1 - .05 * crouch), H = me.h * (1 - .14 * crouch);
            g.save();
            if (p.el !== me.el) {
                g.beginPath();
                g.rect(w.view.l, w.view.t, w.view.w, w.view.h);
                g.roundRect(p.l, p.t, p.w, p.h, 9);
                g.clip('evenodd');
            }
            g.translate(x, y);
            g.rotate(Math.sin(n) * .06 * (step ? 1 : 0));
            g.drawImage(s.canvas, -W / 2, -H / 2, W, H);
            const dark = .45 * go;
            g.fillStyle = `rgba(14, 10, 22, ${dark})`;
            g.beginPath();
            g.roundRect(-W / 2, -H / 2, W, H, 9);
            g.fill();
            if (up > 2) {
                const l = Math.sin(part(t, PEEK[1], LOOK) * TAU) * 7 * k, open = Math.abs(((t - PEEK[1]) % 190) - 95) < 6 ? .15 : 1;
                for (const m of [-1, 1])
                    at(g, m * 13 * k + l, -H / 2 + 13 * k, m * .18, 1, open, () => { g.beginPath(); g.moveTo(-8 * k, 1); g.quadraticCurveTo(0, -7 * k, 8 * k, 1); g.quadraticCurveTo(0, 5 * k, -8 * k, 1); g.fillStyle = '#ffe9a6'; g.fill(); g.strokeStyle = '#17141f'; g.lineWidth = 1.6; g.stroke(); g.beginPath(); g.ellipse(l * .3, -.6 * k, 2 * k, 3 * k, 0, 0, TAU); g.fillStyle = '#17141f'; g.fill(); });
            }
            g.restore();
            if (step > .97 && often(.5))
                dust(w, x, y + H * .5, W * .4, 1);
            if (t >= BACK[1]) {
                home = true;
                show();
                press(S, me.el, .3);
            }
        } };
});
export const heldBreath = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 165), OPEN = 190, COCK = [220, 430], STILL = 860, REST = [1040, 1240], a = Math.atan2(p.y - me.y, p.x - me.x), s = Math.min(46 * k, me.h * .95), calm = rest(w, p);
    let snap = false, click = false, set = false;
    return { ms: REST[1], begin() {
            ride(w, me.el, 0, REST[1], (t) => { const z = Math.exp(-t / 330) * (1 - part(t, STILL, REST[0])), c = hill(t, 0, 160, REST[0], REST[1]); return { transform: css(0, 5 * k * c + Math.sin(t / 95) * 3 * z, Math.sin(t / 130) * 1.6 * z, 1 - .02 * c, 1 - .09 * c) }; }, 40);
            for (const n of calm)
                S.move(n, [{ filter: 'none' }, { filter: 'brightness(.58) saturate(.6)', offset: .5 }, { filter: 'brightness(.5) saturate(.5)', offset: .78 }, { filter: 'none' }], { duration: REST[1], easing: 'ease-in-out' });
        }, step(t) {
            const open = out(part(t, 60, OPEN), 3), pull = both(over(t, COCK)), away = inn(over(t, REST), 1.7), wob = (1 - part(t, COCK[1] - 60, STILL)) ** 1.5, X = p.x + Math.sin(t / 74) * p.w * .42 * wob, Y = p.y + Math.sin(t / 51 + 1) * p.h * .62 * wob;
            if (away < 1) {
                const A = Math.atan2(Y - me.y, X - me.x), z = out(part(t, 0, 120)) * (1 - away);
                at(g, me.x - Math.cos(A) * 4 * pull, me.y - Math.sin(A) * 4 * pull, mix(a, A, .7), z, z, () => crossbow(g, s, open, pull, part(t, 330, 400)));
            }
            if (!snap && t >= OPEN) {
                snap = true;
                shove(S, me, { push: 4, far: 70, list: calm });
            }
            if (!click && t >= COCK[1]) {
                click = true;
                tug(S, me.el, -Math.cos(a) * 4, -Math.sin(a) * 4, 160);
                for (let i = 8; i--;)
                    F.spark(me.x - Math.cos(a) * s * .3, me.y - Math.sin(a) * s * .3, rnd(-90, 90), rnd(-120, 20), 'steel');
            }
            const b = part(t, COCK[1] - 80, COCK[1] + 40) * (1 - away);
            if (b > 0) {
                const still = part(t, STILL - 120, STILL), R = mix(15, 7, still) * k;
                g.globalAlpha = b;
                for (let i = 0; i < 4; i++) {
                    const z = i / 4 * TAU + Math.PI / 4;
                    coat(g, () => { g.beginPath(); g.moveTo(X + Math.cos(z) * R, Y + Math.sin(z) * R); g.lineTo(X + Math.cos(z) * (R + 9 * k), Y + Math.sin(z) * (R + 9 * k)); }, [[4.4 * k, 'rgba(16, 12, 22, .8)'], [2.2 * k, still >= 1 ? '#ffd76a' : '#fff6e0']]);
                }
                g.beginPath();
                g.arc(X, Y, 2.6 * k, 0, TAU);
                g.fillStyle = still >= 1 ? '#ffb02e' : '#ffffff';
                g.fill();
                g.globalAlpha = 1;
                if (!set && still >= 1) {
                    set = true;
                    S.move(p.el, [{ transform: 'none', filter: 'none' }, { transform: 'scale(.95)', filter: 'brightness(1.35)', offset: .25 }, { transform: 'none', filter: 'none' }], { duration: 320, easing: 'ease-out' });
                }
            }
        } };
});
export const lightFingers = timed((w) => {
    const { S, hi: g, me, k } = w, all = w.list.filter((q) => q.el !== me.el && card(q) && q.el.querySelector('.ft-kind')), far = (q) => Math.abs(Math.hypot(q.x - me.x, q.y - me.y) - 120 * k), p = all.sort((x, y) => far(x) - far(y))[0] || other(w, 120), icon = p.el.querySelector('.ft-kind') || p.el, z = S.at(icon), TAKE = [130, 230], BACK = 390, SPIN = [430, 830], PUT = 960, END = 1130;
    const s = Math.min(20 * k, me.h * .42), dir = Math.sign(z.x - me.x) || 1, H = { x: me.x + dir * me.w * .16, y: me.t - s * .3 }, coin = icon === p.el, size = clamp(z.w, 18, 26);
    let pic = null;
    let show = () => { }, took = false, gave = false;
    return { ms: END, begin() {
            pic = coin ? null : shot((icon), 2);
            ride(w, p.el, TAKE[1] + 40, PUT - 60, (t) => { const q = hill(t, TAKE[1] + 40, TAKE[1] + 170, PUT - 230, PUT - 70); return { transform: `perspective(340px) rotateY(${(dir * 30 * q).toFixed(1)}deg)` }; }, 24);
            S.move(me.el, [{ transform: 'none' }, { transform: `translateX(${dir * 5}px) rotate(${dir * 1.4}deg)`, offset: .2 }, { transform: 'none', offset: .5 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
        }, step(t) {
            const go = t < BACK ? hump(t, TAKE[0] - 60, BACK) ** .7 : hump(t, SPIN[1] + 20, END) ** .8, leg = t < BACK || t > SPIN[1] + 20, x = mix(H.x, z.x - dir * s * 1.1, leg ? go : 0), y = mix(H.y, z.y, leg ? go : 0), on = out(part(t, 20, 90)) * (1 - inn(part(t, END - 90, END), 2));
            if (on <= 0)
                return;
            const a = leg ? Math.atan2(z.y - H.y, z.x - H.x) * go + (dir > 0 ? -1.2 : Math.PI + 1.2) * (1 - go) : dir > 0 ? -1.2 : Math.PI + 1.2, held = t > TAKE[1] && t < PUT, air = !leg && t > SPIN[0] && t < SPIN[1] ? over(t, SPIN) : -1;
            coat(g, () => { g.beginPath(); g.moveTo(me.x + dir * me.w * .1, me.y); g.quadraticCurveTo(mix(me.x, x, .4), Math.min(me.y, y) - 8 * k * (1 - go), x - Math.cos(a) * s * 1.2 * on, y - Math.sin(a) * s * 1.2 * on); }, [[s * .98 * on, '#17141f'], [s * .8 * on, '#2c4a3f'], [s * .2 * on, '#5f9a86']]);
            if (leg && go > .1 && go < .95) {
                g.globalAlpha = .3;
                at(g, x - Math.cos(a) * 16 * k, y - Math.sin(a) * 16 * k, a, on, on * (dir > 0 ? 1 : -1), () => hand(g, s, { arm: 0, pinch: held ? 1 : .2 }));
                g.globalAlpha = 1;
            }
            at(g, x, y, a, on, on * (dir > 0 ? 1 : -1), () => hand(g, s, { arm: .5, pinch: air >= 0 ? .25 + .2 * Math.sin(t / 40) : held ? 1 : .15, curl: air >= 0 ? .18 + .16 * Math.sin(t / 45) : 0 }));
            if (!took && t >= TAKE[1]) {
                took = true;
                if (!coin)
                    show = S.hide(icon);
            }
            if (held) {
                const tx = x + Math.cos(a) * s * 1.25, ty = y + Math.sin(a) * s * 1.25, up = air >= 0 ? Math.abs(Math.sin(air * Math.PI * 2)) : 0, flip = air >= 0 ? Math.cos(air * TAU * 3) : 1, S1 = size * (1 + .5 * up);
                at(g, tx, ty - up * 40 * k, air >= 0 ? air * TAU : 0, Math.abs(flip) < .12 ? .12 : flip, 1, () => { g.beginPath(); g.arc(0, 0, S1 * .72, 0, TAU); g.fillStyle = pic ? 'rgba(36, 26, 40, .92)' : '#e7b25f'; g.fill(); g.strokeStyle = pic ? '#e7b25f' : '#6d4a1c'; g.lineWidth = 1.8; g.stroke(); if (pic)
                    g.drawImage(pic.canvas, -S1 / 2, -S1 / 2, S1, S1);
                else {
                    g.beginPath();
                    g.arc(0, 0, S1 * .5, 0, TAU);
                    g.strokeStyle = '#fff0c4';
                    g.lineWidth = 1.4;
                    g.stroke();
                } });
            }
            if (!gave && t >= PUT) {
                gave = true;
                show();
                if (!coin)
                    S.move(icon, [{ transform: 'scale(1.6)', filter: 'brightness(1.8)' }, { transform: 'scale(.85)', offset: .5 }, { transform: 'none', filter: 'none' }], { duration: 260, easing: 'ease-out' });
                tug(S, p.el, dir * 3, 0, 240, dir);
            }
        } };
});
export const wrongShoulder = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 140), dir = free({ ...w, me: p }), COME = 370, TAP = [400, 540], TURN = [560, 700], YANK = 820, END = 1270, s = Math.min(24 * k, p.h * .5), A = { x: p.x + dir * p.w * .4, y: p.t - s * .5 }, B = { x: p.x - dir * p.w * .44, y: p.t + p.h * .7 };
    let n = 0, pulled = false;
    return { ms: END, begin() {
            press(S, me.el, .35);
            ride(w, p.el, TAP[0], END - 40, (t) => {
                const tap = TAP.reduce((z, T) => z + hump(t, T, T + 110), 0), turn = both(over(t, TURN)) * (1 - both(part(t, END - 230, END - 40))), y = hill(t, YANK, YANK + 90, END - 230, END - 40);
                return { transform: `perspective(330px) translate(${(dir * 3 * tap - dir * 9 * y).toFixed(1)}px, ${(4 * tap + 5 * y).toFixed(1)}px) rotate(${(dir * 2 * tap - dir * 8 * y).toFixed(2)}deg) rotateY(${(dir * 46 * turn).toFixed(1)}deg)`, filter: `brightness(${(1 + .3 * y).toFixed(2)})` };
            }, 46);
        }, step(t) {
            const q = both(part(t, 0, COME)), slip = both(part(t, TAP[1] + 60, YANK - 20)), off = inn(part(t, YANK + 160, END), 1.5), tap = TAP.reduce((z, T) => z + hump(t, T - 70, T + 60), 0), over = Math.sin(slip * Math.PI), yank = hump(t, YANK - 10, YANK + 130);
            let x = mix(me.x, A.x, q), y = mix(me.y, A.y, q) - Math.sin(q * Math.PI) * 46 * k;
            x = mix(x, B.x, slip) - dir * 14 * k * yank;
            y = mix(y, B.y, slip) - over * (p.h + 30 * k) * .9 + 9 * k * yank - off * 34 * k + 8 * k * tap;
            const al = part(t, 0, 90) * (1 - off), face = mix(mix(dir > 0 ? -.4 : Math.PI + .4, Math.PI / 2 + dir * .5, q), dir > 0 ? .25 : Math.PI - .25, slip) + tap * dir * .34, m = Math.cos(face) < 0 ? -1 : 1;
            if (al > 0) {
                F.light(g, x, y, s * 2.6, .32 * al, '120, 208, 246');
                at(g, x, y, face, 1, m, () => hand(g, s, { c: HAND.spook, al: .92 * al, arm: .55, pinch: slip >= 1 ? 1 - off : 0, curl: tap * .3 }));
            }
            if (al > .2 && often(.5))
                F.puff('fey', x - Math.cos(face) * s * 1.5, y - Math.sin(face) * s * 1.5, rnd(-18, 18), rnd(-18, 18), 4 * k, rnd(8, 13) * k, rnd(.25, .45), { a: .4 * al });
            while (n < 2 && t >= TAP[n]) {
                n++;
                for (let i = 8; i--;)
                    F.spark(A.x, p.t + 3, rnd(-120, 120), rnd(-150, 0), 'mana', { life: rnd(.15, .32) });
            }
            if (!pulled && t >= YANK) {
                pulled = true;
                for (let i = 12; i--;)
                    F.spark(B.x, B.y, -dir * rnd(20, 200), rnd(-60, 130), 'mana', { life: rnd(.18, .4) });
            }
        } };
});
export const spellReel = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, CATCH = 300, END = 1330, TAIL = 900, dir = free(w), x0 = dir > 0 ? v.l + v.w * .86 : v.l + v.w * .14, W = 15 * k, HOT = ['#8f2f1c', '#e0632c', '#fff0b8'], MINE = ['#2f4f9a', '#5d8df0', '#eef4ff'], TURNS = 3;
    let caught = false, done = false, D = 1;
    const y0 = v.t - 30;
    const path = (q) => ([mix(x0, me.x, q) + Math.sin(q * Math.PI) * dir * 46 * k, mix(y0, me.y, out(q, 1.4)) + Math.sin(q * 9) * 7 * k * (1 - q)]);
    const len = line(40, path).reduce((z, p, i, l) => (i ? z + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0);
    return { ms: END - 20, begin() { ride(w, me.el, CATCH, TAIL + 220, (t) => { const q = both(part(t, CATCH, TAIL + 60)), a = q * TURNS * 360, b = hump(t, CATCH, TAIL); return { transform: `perspective(${Math.round(me.w * 3)}px) translateX(${(Math.sin(a / 57.3) * 3).toFixed(1)}px) rotateY(${(a * dir).toFixed(1)}deg) scale(${(1 - .05 * b).toFixed(3)})` }; }, 72); }, step(t) {
            const head = inn(part(t, 0, CATCH), 1.25), tail = both(part(t, CATCH + 90, TAIL)), wound = part(t, CATCH + 40, TAIL + 40), sink = inn(part(t, TAIL + 90, END - 40), 1.4);
            if (tail < 1 && head > .02) {
                const snap = part(tail, .72, 1);
                runes(g, line(34, (q) => { const [x, y] = path(q); return [x + Math.sin(q * 11 + t / 40) * 16 * k * snap * (1 - q), y + Math.cos(q * 9 + t / 36) * 10 * k * snap * (1 - q)]; }, tail, head), W, HOT, -t / 1000 * len * 1.1);
                if (t < CATCH) {
                    const [x, y] = path(head);
                    F.light(g, x, y, 44 * k, .6, '255, 160, 70');
                    for (let i = times(1.6); i--;)
                        F.spark(x, y, rnd(-90, 90), rnd(-90, 40), 'fire', { life: rnd(.2, .45) });
                }
            }
            if (!caught && t >= CATCH) {
                caught = true;
                shove(S, me, { push: 6, far: 100, list: rest(w) });
                for (let i = 22; i--;)
                    F.spark(me.x + rnd(-.2, .2) * me.w, me.y, rnd(-240, 240), rnd(-200, 120), 'fire', { life: rnd(.2, .5) });
            }
            if (wound > 0 && sink < 1) {
                const N = 5;
                g.save();
                g.beginPath();
                g.roundRect(me.l - 4 * k, me.t - 6 * k, me.w + 8 * k, me.h + 12 * k, 10);
                g.clip();
                for (let i = 0; i < N; i++) {
                    const z = clamp(wound * N - i), cool = clamp((t - CATCH - 160 - i * 110) / 240);
                    if (z <= 0)
                        continue;
                    const x = mix(me.l + me.w * .14, me.l + me.w * .86, i / (N - 1)), c = cool > .5 ? MINE : HOT, tilt = 9 * k;
                    g.globalAlpha = 1 - sink;
                    runes(g, line(6, (q) => [mix(x, me.x, sink) - tilt + q * tilt * 2 + Math.sin(q * Math.PI) * 5 * k, me.t - 5 * k + q * (me.h + 10 * k)], 0, z), W * mix(1, .4, sink) * .92, c, t / 1000 * 46 * (1 - part(t, TAIL, TAIL + 80)) + i * 20);
                }
                g.globalAlpha = 1;
                g.restore();
                if (often(.5))
                    F.spark(me.x + rnd(-.45, .45) * me.w, me.t, rnd(-40, 40), rnd(-120, -20), wound < .6 ? 'fire' : 'mana', { life: rnd(.2, .45) });
            }
            if (!done && t >= END - 60) {
                done = true;
                press(S, me.el, .4);
                burst(w, me.x, me.y, 16, [[.3, '#ffffff'], [1, '#5d8df0']], 220);
                D = 0;
            }
            if (D && sink > .3)
                F.light(g, me.x, me.y, me.w * .5, .45 * sink, '110, 160, 255');
        } };
});
export const magnifier = timed((w) => {
    const { S, F, hi: g, me, k } = w, r = 40 * k, stops = [foe(w, 100), ...some(w, 5)].filter((p, i, l) => p.el !== me.el && l.findIndex((q) => q.el === p.el) === i).slice(0, 3), END = 1480, AT = [220, 480, 800], FOUND = 1010, BACK = [1130, 1430];
    const pics = new Map();
    let hit = false;
    const pts = [me, ...stops].map((p, i) => [p.x + (i === stops.length ? -p.w * .2 : (i % 2 ? .2 : -.2) * p.w * (i ? 1 : 0)), p.y]), last = stops[stops.length - 1] || me, L = pts.length - 1;
    const where = (t) => { let [x, y] = pts[0], from = 0; for (let i = 0; i < L; i++) {
        const q = both(part(t, from, AT[i]));
        if (t >= from) {
            x = mix(pts[i][0], pts[i + 1][0], q);
            y = mix(pts[i][1], pts[i + 1][1], q);
        }
        from = AT[i] + 40;
    } const b = both(over(t, BACK)); return [mix(x, me.x, b), mix(y, me.y, b)]; };
    const prints = [];
    for (let i = 1; i < pts.length; i++) {
        const A = pts[i], B = pts[i + 1] || [A[0] + 60 * k, A[1]], a = Math.atan2(B[1] - A[1], B[0] - A[0]), d = Math.hypot(B[0] - A[0], B[1] - A[1]);
        for (let j = 0; j * 25 * k < d - 8 * k; j++) {
            const s = j % 2 ? 1 : -1, u = j * 25 * k;
            prints.push([A[0] + Math.cos(a) * u - Math.sin(a) * 5 * k * s, A[1] + Math.sin(a) * u + Math.cos(a) * 5 * k * s, a, s]);
        }
    }
    return { ms: END, begin() { press(S, me.el, .3); }, step(t) {
            const [x, y] = where(t), grow = out(part(t, 0, 160), 2) * (1 - inn(part(t, BACK[1] - 170, BACK[1]), 1.6)), lean = both(part(t, AT[L - 1] - 40, FOUND)) * (1 - over(t, BACK)), z = mix(1.55, 2.3, lean), R = r * grow * (1 + .14 * lean);
            if (grow <= .02)
                return;
            g.save();
            g.beginPath();
            g.arc(x, y, R, 0, TAU);
            g.fillStyle = '#241c2b';
            g.fill();
            g.clip();
            for (const p of w.list) {
                if (!card(p) || Math.abs(p.x - x) > p.w / 2 + R || Math.abs(p.y - y) > p.h / 2 + R)
                    continue;
                if (!pics.has(p.el))
                    pics.set(p.el, shot(p.el));
                const s = pics.get(p.el);
                if (s)
                    g.drawImage(s.canvas, x + (p.l - x) * z, y + (p.t - y) * z, p.w * z, p.h * z);
            }
            for (const [fx, fy, fa, s] of prints) {
                if (Math.abs(fx - x) > R || Math.abs(fy - y) > R)
                    continue;
                at(g, x + (fx - x) * z, y + (fy - y) * z, fa, z, z * s, () => { g.fillStyle = 'rgba(255, 214, 130, .85)'; for (const [ex, rx, ry] of [[3.4, 5.4, 3.3], [-5, 2.7, 2.5]]) {
                    g.beginPath();
                    g.ellipse(ex * k, 0, rx * k, ry * k, 0, 0, TAU);
                    g.fill();
                } });
            }
            const l = g.createRadialGradient(x, y, R * .55, x, y, R);
            l.addColorStop(0, 'rgba(255, 246, 220, 0)');
            l.addColorStop(1, 'rgba(255, 236, 190, .34)');
            g.fillStyle = l;
            g.fillRect(x - R, y - R, R * 2, R * 2);
            g.restore();
            at(g, x, y, Math.sin(t / 210) * .08, 1, 1, () => lens(g, R));
            if (!hit && t >= FOUND) {
                hit = true;
                S.move(last.el, [{ transform: 'none', filter: 'none' }, { transform: 'translateY(-6px) scale(1.07)', filter: 'brightness(1.5)', offset: .3 }, { transform: 'none', filter: 'none' }], { duration: 420, easing: 'ease-out' });
                for (let i = 14; i--;) {
                    const a = i / 14 * TAU;
                    F.spark(x + Math.cos(a) * R * 1.15, y + Math.sin(a) * R * 1.15, Math.cos(a) * rnd(60, 170), Math.sin(a) * rnd(60, 170), 'gold', { life: rnd(.2, .45), fall: 80 });
                }
            }
        } };
});
export const maskOff = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 130), dx = me.x - p.x, dy = me.y - p.y, D = Math.hypot(dx, dy) || 1, UP = [40, 220], NEAR = [120, 350], CRACK = [520, 740], END = 1260, s = Math.min(31 * k, p.h * .66), stop = Math.min(D * .8, Math.abs(dx) > Math.abs(dy) ? me.w * .9 : me.h * 1.02), X = -dx * (1 - stop / D), Y = -dy * (1 - stop / D);
    let off = false;
    return { ms: END - 20, begin() {
            ride(w, me.el, 0, END, (t) => { const q = both(over(t, NEAR)) * (1 - both(part(t, 880, END))), l = hill(t, NEAR[1], NEAR[1] + 160, CRACK[1], CRACK[1] + 120); return { transform: css(X * q - dx / D * 5 * l, Y * q - dy / D * 5 * l - Math.abs(Math.sin(over(t, NEAR) * Math.PI * 2)) * 5, -Math.sign(dx || 1) * 4 * l, 1 + .05 * l), zIndex: 3 }; }, 46);
            if (p.el !== me.el)
                ride(w, p.el, UP[0], END, (t) => { const sh = part(t, NEAR[1], CRACK[1]) * (t < CRACK[1] ? 1 : 0), b = hill(t, CRACK[1], CRACK[1] + 90, 960, END); return { transform: css(Math.sin(t / 15) * 1.8 * sh - dx / D * 13 * b, -dy / D * 10 * b, Math.sin(t / 60) * 2.4 * b), filter: `brightness(${(1 + .3 * b).toFixed(2)}) saturate(${(1 - .4 * b).toFixed(2)})` }; }, 46);
        }, step(t) {
            const up = out(over(t, UP), 2.2), crack = inn(over(t, CRACK), .8), x = p.x, y = p.y;
            if (up <= 0)
                return;
            if (t < CRACK[1]) {
                const j = Math.sin(t / 15) * 1.8 * part(t, NEAR[1], CRACK[1]);
                at(g, x + j, y + (1 - up) * p.h * .6, 0, up, up, () => mask(g, s, 0, crack));
                if (crack > 0 && often(.35))
                    F.shard(x + rnd(-4, 4), y + mix(-s, s, crack), rnd(-70, 70), rnd(-60, 30), rnd(1.5, 3) * k, ['#ffffff', '#cbb7a4', ''], { life: .35 });
            }
            else {
                const u = (t - CRACK[1]) / 1000, al = 1 - part(t, 1010, 1180);
                for (const m of [-1, 1]) {
                    g.globalAlpha = al;
                    at(g, x + m * (10 + 92 * u) * k, y - 60 * u * k + 560 * u * u * k, m * u * 3.4, 1, 1, () => mask(g, s, m, 1));
                    g.globalAlpha = 1;
                }
            }
            if (!off && t >= CRACK[1]) {
                off = true;
                shove(S, p, { push: 5, far: 90, list: rest(w, p) });
                for (let i = 18; i--;)
                    F.shard(x, y + rnd(-1, 1) * s, rnd(-220, 220), rnd(-200, 60), rnd(1.6, 4.2) * k, ['#ffffff', '#cbb7a4', '#fff'], { life: rnd(.35, .7) });
            }
        } };
});
export const trueSight = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, WAVE = 420, R1 = Math.hypot(v.w, v.h) * .72, SPEED = 640, END = 1290, near = w.list.filter((p) => p.el !== me.el && card(p)).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)).slice(0, 14), front = (t) => R1 * out(part(t, WAVE, WAVE + SPEED), 1.35);
    let twins = [];
    let go = false;
    return { ms: END, begin() {
            twins = near.map((p, i) => { const d = Math.hypot(p.x - me.x, p.y - me.y); let T = WAVE; while (T < WAVE + SPEED && front(T) < d)
                T += 8; return { p, n: ghosts(w, p, 2), at: T, a: i * 2.1, on: true }; });
            for (const x of twins)
                for (const [i, n] of x.n.entries()) {
                    n.style.opacity = '0';
                    n.style.filter = i ? 'hue-rotate(80deg) saturate(1.4)' : 'hue-rotate(-60deg) saturate(1.4)';
                }
            ride(w, me.el, 0, END, (t) => ({ transform: `scale(${(1 - .07 * hill(t, 80, 380, WAVE, WAVE + 60) + .05 * hump(t, WAVE, WAVE + 200)).toFixed(3)})`, filter: `brightness(${(1 - .35 * hill(t, 80, 380, WAVE, WAVE + 60) + .7 * hump(t, WAVE, WAVE + 260)).toFixed(2)})` }), 40);
        }, step(t) {
            for (const x of twins) {
                if (!x.on)
                    continue;
                const q = both(part(t, 20, 330)), shut = inn(part(t, x.at - 20, x.at + 70), 2), z = q * (1 - shut), d = 15 * k * z;
                if (shut >= 1) {
                    x.on = false;
                    for (const n of x.n)
                        n.remove();
                    S.move(x.p.el, [{ transform: 'scale(.95)', filter: 'brightness(1.8)' }, { transform: 'scale(1.03)', filter: 'brightness(1.3)', offset: .45 }, { transform: 'none', filter: 'none' }], { duration: 260, easing: 'ease-out' });
                    continue;
                }
                x.n.forEach((n, i) => { const a = x.a + t / 190 + i * Math.PI; n.style.opacity = (.62 * Math.min(1, z * 2)).toFixed(2); n.style.transform = css(Math.cos(a) * d, Math.sin(a) * d * .6, Math.sin(a) * 1.6 * z); });
            }
            if (t >= WAVE) {
                if (!go) {
                    go = true;
                    shove(S, me, { push: 4, far: 90, list: rest(w) });
                }
                const R = front(t), a = 1 - part(t, WAVE + SPEED * .72, WAVE + SPEED + 60);
                if (a > 0) {
                    g.save();
                    g.beginPath();
                    g.rect(v.l, v.t, v.w, v.h);
                    g.clip();
                    const l = g.createRadialGradient(me.x, me.y, Math.max(0, R - 54 * k), me.x, me.y, R + 2);
                    l.addColorStop(0, 'rgba(255, 236, 178, 0)');
                    l.addColorStop(.86, `rgba(255, 236, 178, ${.22 * a})`);
                    l.addColorStop(1, `rgba(255, 250, 226, ${.5 * a})`);
                    g.fillStyle = l;
                    g.beginPath();
                    g.arc(me.x, me.y, R + 2, 0, TAU);
                    g.fill();
                    coat(g, () => { g.beginPath(); g.arc(me.x, me.y, R, 0, TAU); }, [[5 * k, `rgba(120, 82, 30, ${.45 * a})`], [2.2 * k, `rgba(255, 250, 230, ${a})`]]);
                    g.restore();
                }
            }
            else if (t > 120 && often(.7)) {
                const a = rnd(0, TAU), d = rnd(50, 90) * k, s = F.spark(me.x + Math.cos(a) * d, me.y + Math.sin(a) * d * .6, 0, 0, 'gold', { life: .32, fall: 0 });
                s.to = { x: me.x, y: me.y, k: 90 };
            }
        } };
});
export const knightMove = timed((w) => {
    const { S, hi: g, me, view: v, k } = w, foeT = foe(w, 200), p = w.list.filter((q) => q.el !== me.el && q.el !== foeT.el && card(q)).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0] || foeT, NOD = 150, UP = 300, HIT = 760, STAY = 940, HOME = 1290;
    const wide = Math.abs(foeT.x - p.x) > p.w * .5, end = { x: clamp(foeT.x + (wide ? Math.sign(p.x - foeT.x) * p.w * .5 : 0), v.l + p.w * .46, v.l + v.w - p.w * .46), y: foeT.y + (wide ? 0 : Math.sign(p.y - foeT.y || 1) * p.h * .86) }, dx = end.x - p.x, dy = end.y - p.y, long = Math.abs(dy) >= Math.abs(dx), mid = long ? { x: 0, y: dy } : { x: dx, y: 0 };
    const track = (q) => (q < .64 ? { x: mid.x * both(q / .64), y: mid.y * both(q / .64) } : { x: mix(mid.x, dx, both((q - .64) / .36)), y: mix(mid.y, dy, both((q - .64) / .36)) }), cells = [0, .32, .64, 1].map((q) => ({ ...track(q), q }));
    const nod = () => S.move(me.el, [{ transform: 'none' }, { transform: 'perspective(320px) translateY(4px) rotateX(-34deg)', offset: .4 }, { transform: 'none' }], { duration: 260, easing: 'ease-in-out' });
    let hit = false;
    const fly = carry({ ...w, me: p }, HOME, { shade: 0, pose: (t) => { const q = t < HIT ? part(t, UP, HIT) : 1 - both(part(t, STAY, HOME)), z = t < HIT ? track(q) : { x: dx * q, y: dy * q }, up = t < HIT ? hill(t, NOD + 60, UP, HIT - 90, HIT) : .5 * hump(t, STAY, HOME); return { ...z, y: z.y - 14 * k * up, up: up * .4, r: Math.sin(q * Math.PI) * 3 * (t < HIT ? 1 : -1) }; }, step(t, q) {
            const C = 24 * k;
            for (const [i, c] of cells.entries()) {
                const on = part(t, UP - 60 + c.q * (HIT - UP) * .8, UP + 30 + c.q * (HIT - UP) * .8) * (1 - part(t, STAY - 60 + i * 40, STAY + 120 + i * 40));
                if (on <= 0)
                    continue;
                g.save();
                g.globalAlpha = on;
                g.beginPath();
                g.roundRect(p.x + c.x - C * out(on), p.y + c.y - C * out(on), C * 2 * out(on), C * 2 * out(on), 3);
                g.fillStyle = i % 2 ? 'rgba(74, 49, 40, .8)' : 'rgba(196, 162, 112, .62)';
                g.fill();
                g.strokeStyle = 'rgba(231, 178, 95, .95)';
                g.lineWidth = 1.6;
                g.stroke();
                g.restore();
            }
            const h = clamp(q.up / .4);
            if (h > .02) {
                g.save();
                g.globalAlpha = .92 * h;
                g.translate(p.x + q.x + p.w * .2, p.y + q.y - p.h * (.5 + .08 * h) + 3);
                g.rotate(q.r / 57.3);
                g.scale(Math.sign(dx || 1), out(h, 2));
                knight(g, 50 * k);
                g.fillStyle = '#f3e4c4';
                g.fill();
                g.strokeStyle = '#3a2618';
                g.lineWidth = 2;
                g.stroke();
                g.restore();
            }
            if (!hit && t >= HIT) {
                hit = true;
                dust(w, p.x + dx, p.y + dy + p.h * .5, p.w * .8, 10);
                S.move(foeT.el, [{ transform: 'none' }, { transform: css(-Math.sign(p.x + dx - foeT.x || 1) * (wide ? 9 : 2), wide ? 0 : -Math.sign(dy || 1) * -8, 3), offset: .25 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
                shove(S, { x: p.x + dx, y: p.y + dy }, { push: 6, far: 100, list: rest(w, p, foeT) });
            }
        }, land() { press(S, p.el, .35); } });
    return { ms: fly.ms, begin() { var _a; nod(); (_a = fly.begin) === null || _a === void 0 ? void 0 : _a.call(fly); }, step: fly.step };
});
export const takeMeasure = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 135), a = Math.atan2(p.y - me.y, p.x - me.x), dir = Math.sign(p.x - me.x) || 1, box = { x: me.x + dir * me.w * .3, y: me.y }, HOOK = 210, ROUND = 610, TIGHT = 740, LET = 860, END = 1230, W = 8.5 * k, R = 12 * k;
    let hook = false, tight = false, back = false;
    const q0 = (() => { let best = 0, d = 1e9; for (let i = 0; i < 48; i++) {
        const [x, y] = round(p, i / 48, 5), z = Math.hypot(x - box.x, y - box.y);
        if (z < d) {
            d = z;
            best = i / 48;
        }
    } return best; })(), [hx, hy] = round(p, q0, 5 * k);
    return { ms: END, begin() { if (p.el !== me.el)
            ride(w, p.el, HOOK, END, (t) => { const s = hill(t, TIGHT - 40, TIGHT, LET, LET + 80), f = part(t, HOOK, ROUND) * (1 - part(t, ROUND, TIGHT)); return { transform: css(Math.sin(t / 40) * 1.6 * f, 0, Math.sin(t / 52) * 1.3 * f, 1 - .1 * s, 1 - .12 * s) }; }, 40); }, step(t) {
            const go = out(part(t, 30, HOOK), 1.6), loop = both(part(t, HOOK, ROUND)), rew = inn(part(t, LET, LET + 230), 1.6), near = hill(t, TIGHT - 60, TIGHT, LET, LET + 60) * 4 * k;
            const pts = [];
            if (rew < 1) {
                const L = 40, full = 1.02, tail = loop * full * (1 - rew);
                if (loop > 0 && t < LET + 230)
                    for (let i = Math.round(L * Math.max(.02, tail)); i >= 0; i--) {
                        const z = i / L, [x, y] = round(p, q0 + z * dir, 5 * k - near);
                        pts.push([x + (rew > 0 ? Math.sin(z * 14 + t / 22) * 13 * k * rew : 0), y + (rew > 0 ? Math.cos(z * 11 + t / 20) * 13 * k * rew : 0)]);
                    }
                const ex = mix(box.x, hx, loop > 0 ? 1 - rew * .7 : go), ey = mix(box.y, hy, loop > 0 ? 1 - rew * .7 : go);
                if (!pts.length)
                    pts.push([ex, ey]);
                else if (rew > 0)
                    for (const q of pts) {
                        q[0] = mix(q[0], box.x, rew ** 1.5);
                        q[1] = mix(q[1], box.y, rew ** 1.5);
                    }
                const sag = loop > 0 && loop < 1 ? 7 * k : 0;
                for (let i = 1; i <= 8; i++) {
                    const z = i / 8;
                    pts.push([mix(pts[0] && loop > 0 ? mix(hx, box.x, rew) : ex, box.x, z), mix(loop > 0 ? mix(hy, box.y, rew) : ey, box.y, z) + Math.sin(z * Math.PI) * sag]);
                }
                tape(g, pts, W);
            }
            if (rew < 1 && pts.length) {
                const [x, y] = pts[0];
                at(g, x, y, a, 1, 1, () => { g.beginPath(); g.roundRect(-3 * k, -W * .8, 6 * k, W * 1.6, 1.5); g.fillStyle = '#d7deea'; g.fill(); g.strokeStyle = '#17141f'; g.lineWidth = 1.4; g.stroke(); });
            }
            const on = out(part(t, 0, 90)) * (1 - inn(part(t, END - 120, END - 20), 2));
            at(g, box.x, box.y, t < LET ? 0 : -dir * (t - LET) / 40 * (1 - part(t, LET + 230, LET + 260)), on, on, () => { g.beginPath(); g.roundRect(-R, -R, R * 2, R * 2, R * .5); g.fillStyle = '#b3303f'; g.fill(); g.strokeStyle = '#17141f'; g.lineWidth = 1.8; g.stroke(); g.beginPath(); g.arc(0, 0, R * .56, 0, TAU); g.fillStyle = '#f2c94c'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(-R * .3, 0); g.lineTo(R * .3, 0); g.stroke(); });
            if (!hook && t >= HOOK) {
                hook = true;
                tug(S, p.el, Math.cos(a) * 5, Math.sin(a) * 5, 200, dir);
                for (let i = 7; i--;)
                    F.spark(hx, hy, rnd(-110, 110), rnd(-120, 40), 'gold');
            }
            if (!tight && t >= TIGHT) {
                tight = true;
                for (let i = 14; i--;) {
                    const [x, y, nx, ny] = round(p, i / 14, 4);
                    F.spark(x, y, nx * rnd(60, 170), ny * rnd(60, 170), 'gold', { life: rnd(.15, .35) });
                }
            }
            if (!back && t >= LET + 230) {
                back = true;
                S.move(me.el, [{ transform: 'none' }, { transform: css(-Math.cos(a) * 7, -Math.sin(a) * 6, -dir * 2.4, .97), offset: .28 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
                shove(S, me, { push: 4, far: 80, list: rest(w) });
            }
        } };
});
export const revolvingDoor = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = other(w, Math.max(me.h * 1.5, 70)), COME = 250, TURN = [270, 500], HIT = 590, BACK = [900, 1200], dir = free(w), cx = (me.x + p.x) / 2, cy = (me.y + p.y) / 2, sx = v.t, ang = dir * .32 + Math.PI / 2, L = 66 * k;
    const two = (p.el === me.el ? [me] : [me, p]).map((x) => ({ p: x, show: () => { } }));
    let hit = false, home = false;
    const turn = (t) => both(over(t, TURN)) * Math.PI + both(over(t, BACK)) * Math.PI;
    return { ms: BACK[1] + 40, begin() { for (const x of two) {
            x.n = ghosts(w, x.p)[0];
            if (x.n)
                x.show = S.hide(x.p.el);
        } }, step(t) {
            var _a;
            const a = turn(t) * dir, rec = hit ? Math.exp(-(t - HIT) / 90) * Math.sin((t - HIT) / 26) * 10 : 0, grab = hump(t, COME - 90, TURN[0] + 60);
            if (!home)
                for (const [i, x] of two.entries()) {
                    if (!x.n)
                        continue;
                    const ox = x.p.x - cx, oy = (x.p.y - cy), X = ox * Math.cos(a) - oy * Math.sin(a), Y = ox * Math.sin(a) + oy * Math.cos(a), s = Math.sin(turn(t));
                    x.n.style.transform = css(X - ox + (i ? Math.cos(ang) * rec : 0) - (i ? 0 : dir * 4 * grab), Y - oy + (i ? Math.sin(ang) * rec : 0), dir * 13 * s + (i ? rec * .5 : 0), 1 + (i ? .03 : .07) * Math.abs(s));
                    x.n.style.zIndex = i ? '1' : '2';
                    if (i && hit)
                        x.n.style.filter = `brightness(${(1 + .9 * Math.exp(-(t - HIT) / 130)).toFixed(2)})`;
                }
            const q = inn(part(t, 120, HIT), 1.5), out1 = part(t, 780, 980), far = me.y - sx + 90 * k;
            if (t > 120 && out1 < 1) {
                const d = (1 - q) * far / Math.sin(ang), shake = hit ? Math.sin((t - HIT) / 11) * .16 * Math.exp(-(t - HIT) / 90) : 0;
                at(g, me.x - Math.cos(ang) * d, me.y - me.h * .34 - Math.sin(ang) * d + inn(out1, 2) * 130 * k, ang + shake + out1 * dir * 1.5, 1, 1, () => { g.globalAlpha = 1 - inn(out1, 2); g.lineCap = 'round'; for (const [lw, c] of ([[5.4 * k, '#17141f'], [2.8 * k, '#c9a06a']])) {
                    g.strokeStyle = c;
                    g.lineWidth = lw;
                    g.beginPath();
                    g.moveTo(-L, 0);
                    g.lineTo(0, 0);
                    g.stroke();
                } g.beginPath(); g.moveTo(9 * k, 0); g.lineTo(-7 * k, -6 * k); g.lineTo(-7 * k, 6 * k); g.closePath(); g.fillStyle = '#eef3fa'; g.fill(); g.strokeStyle = '#17141f'; g.lineWidth = 1.5; g.stroke(); for (const m of [-1, 1]) {
                    g.beginPath();
                    g.moveTo(-L + 18 * k, 0);
                    g.lineTo(-L + 9 * k, m * 8 * k);
                    g.lineTo(-L - 7 * k, m * 8 * k);
                    g.lineTo(-L, 0);
                    g.closePath();
                    g.fillStyle = '#8f5bb0';
                    g.fill();
                    g.stroke();
                } g.globalAlpha = 1; });
            }
            if (!hit && t >= HIT) {
                hit = true;
                shove(S, me, { push: 7, far: 100, list: rest(w, p) });
                for (let i = 20; i--;)
                    F.spark(me.x, me.t + 4, rnd(-240, 240), rnd(-260, 20), 'steel', { life: rnd(.2, .45) });
            }
            if (t > TURN[0] && t < TURN[1] && often(.6))
                dust(w, cx + rnd(-30, 30), cy + rnd(-20, 20), 40 * k, 1);
            if (!home && t >= BACK[1]) {
                home = true;
                for (const x of two) {
                    (_a = x.n) === null || _a === void 0 ? void 0 : _a.remove();
                    x.show();
                    press(S, x.p.el, .35);
                }
            }
        } };
});
export const tumble = timed((w) => {
    const { S, F, me, view: v, k } = w, q = foe(w, 90), dir = Math.abs(q.x - me.x) > me.w * .4 ? Math.sign(me.x - q.x) || 1 : free(w), LUNGE = 130, HOP = [150, 400, 640], SKID = 860, HOME = 1330, X = clamp(me.x + dir * 190 * k, v.l + me.w * .3, v.l + v.w - me.w * .3) - me.x, Y = me.y > v.y ? -Math.min(118 * k, me.y - v.t - me.h) : Math.min(118 * k, v.t + v.h - me.y - me.h), GRASS = ['#9ccf6a', '#4f8f3f', ''];
    let n = 0, step = -1;
    const tear = (x, y, c) => { for (let i = c; i--;)
        F.shard(x + rnd(-.3, .3) * me.w, y, -dir * rnd(20, 200) + rnd(-60, 60), rnd(-230, -40), rnd(2.6, 6) * k, GRASS, { life: rnd(.4, .8), vz: rnd(80, 200) }); };
    const fly = carry(w, HOME, { shade: 0, pose: (t) => {
            if (t < HOP[0]) {
                const c = part(t, 0, HOP[0]);
                return { x: dir * 6 * c, y: 4 * c, sy: 1 - .2 * c, sx: 1 - .03 * c };
            }
            if (t < HOP[2]) {
                const i = t < HOP[1] ? 0 : 1, z = part(t, HOP[i], HOP[i + 1]), a = (i + z) / 2, h = Math.sin(z * Math.PI);
                return { x: dir * 6 + (X * .86 - dir * 6) * a, y: Y * .86 * a - h * (i ? 20 : 34) * k, up: h * (i ? .35 : .6), r: dir * 360 * (i + both(z)), sx: 1 - .32 * h, sy: 1 + .12 * h };
            }
            if (t < SKID) {
                const z = out(part(t, HOP[2], SKID - 60), 2);
                return { x: X * mix(.86, 1, z), y: Y * mix(.86, 1, z), r: dir * 7 * (1 - z), sy: 1 - .18 * (1 - z) };
            }
            const z = both(part(t, SKID, HOME)), s = Math.sin(part(t, SKID, HOME) * Math.PI * 5);
            return { x: X * (1 - z), y: Y * (1 - z) - Math.abs(s) * 9 * k, up: .06 * Math.abs(s), r: -dir * 4 * hump(t, SKID, HOME) + s * 2 };
        }, step(t, p) {
            while (n < 3 && t >= HOP[n]) {
                tear(me.x + p.x, me.t + me.h + p.y, 13);
                dust(w, me.x + p.x, me.t + me.h + p.y, me.w * .7, 7);
                if (n)
                    shove(S, { x: me.x + p.x, y: me.y + p.y }, { push: 7, far: 90, list: rest(w) });
                n++;
            }
            if (t > HOP[2] && t < SKID - 80 && often(.9)) {
                tear(me.x + p.x - dir * me.w * .3, me.t + me.h + p.y, 1);
                dust(w, me.x + p.x, me.t + me.h + p.y, me.w * .5, 1);
            }
            const i = Math.floor(part(t, SKID, HOME) * 5);
            if (t > SKID && i !== step) {
                step = i;
                dust(w, me.x + p.x, me.t + me.h + p.y, me.w * .4, 3);
            }
        }, land() { press(S, me.el, .35); } });
    return { ms: fly.ms, begin() { var _a; (_a = fly.begin) === null || _a === void 0 ? void 0 : _a.call(fly); if (q.el !== me.el)
            S.move(q.el, [{ transform: 'none' }, { transform: css((q.x - me.x) * .08, (q.y - me.y) * .08, 0, .97), offset: .2 }, { transform: css((me.x - q.x) * .42, (me.y - q.y) * .42, dir * 3, 1.04), offset: .45 }, { transform: css((me.x - q.x) * .36, (me.y - q.y) * .36, -dir * 2), offset: .62 }, { transform: 'none' }], { duration: LUNGE * 4.6, easing: 'ease-in-out' }); }, step: fly.step };
});
export const snare = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, tall = 150 * k, list = w.list.filter((q) => q.el !== me.el && card(q) && q.y - v.t > tall * .75), p = (list.length ? list : [foe(w, 140)]).sort((a, b) => Math.abs(Math.hypot(a.x - me.x, a.y - me.y) - 140 * k) - Math.abs(Math.hypot(b.x - me.x, b.y - me.y) - 140 * k))[0], side = p.x > v.x ? 1 : -1, SNAP = 330, TOP = 520, LET = 1090, END = 1370, ex = p.x + side * p.w * .42, R = Math.min(p.w * .34, 62 * k), tx = p.x + side * p.w * .1, up = Math.min(tall, p.y - v.t + p.h * .3), H = up + p.w * .1, C = ['#6b4a26', '#b98f55', '#ecd3a0'];
    let snap = false, down = false;
    const leafs = ['#9ccf6a', '#4f8f3f', ''];
    const hang = (t) => { const q = out(part(t, SNAP, TOP), 2) * (1 - inn(part(t, LET, END - 90), 2)), sw = Math.sin((t - SNAP) / 105) * Math.exp(-(t - SNAP) / 520) * .62, a = q * (side * (Math.PI / 2 - .08)) + sw * q * .9; return { q, a, x: mix(ex, tx, q) + sw * 26 * k * q, y: p.y - H * q * .86 }; };
    return { ms: END, begin() { press(S, me.el, .3); ride(w, p.el, SNAP, END - 90, (t) => { const { q, a, x, y } = hang(t), s = mix(1, Math.min(1, 118 * k / p.w), q), A = -a * 1; return { transform: css(x - side * Math.cos(A) * p.w * .42 * s - p.x, y - side * Math.sin(A) * p.w * .42 * s - p.y, A * 57.3, s), zIndex: 6 }; }, 60); }, step(t) {
            const { q, x, y } = hang(t), tight = out(part(t, SNAP, SNAP + 80), 2), draw = part(t, 0, 200), al = 1 - part(t, END - 110, END);
            if (al <= 0)
                return;
            g.globalAlpha = al;
            const topY = v.t - 40, X = mix(ex, x, t < SNAP ? 0 : 1), Y = t < SNAP ? p.y : y;
            if (draw > .1)
                rope(g, line(16, (z) => [mix(tx, X, z) + Math.sin(z * 13) * 10 * k * (1 - tight) * Math.sin(z * Math.PI), mix(topY, Y, z)], 1 - draw, 1), 5.4 * k, C);
            const rx = mix(R, 9 * k, tight), ry = mix(p.h * .72, p.h * .42 * mix(1, .8, q), tight);
            rope(g, line(26, (z) => { const b = z * TAU - Math.PI / 2; return [X + Math.cos(b) * (t < SNAP ? rx : rx) - side * (1 - tight) * R * .5, Y + Math.sin(b) * ry * (q > .5 ? .55 : 1)]; }, 0, draw), 5 * k, C);
            g.globalAlpha = 1;
            if (!snap && t >= SNAP) {
                snap = true;
                shove(S, p, { push: 9, far: 110, list: rest(w, p) });
                dust(w, p.x, p.t + p.h, p.w, 12);
                for (let i = 26; i--;)
                    F.shard(p.x + rnd(-.6, .6) * p.w, p.y + rnd(-.4, .6) * p.h, rnd(-190, 190), rnd(-280, -30), rnd(3, 7) * k, leafs, { life: rnd(.5, 1), vz: rnd(100, 260) });
            }
            if (t > SNAP && t < LET && often(.22))
                F.shard(tx + rnd(-60, 60) * k, v.t + 6, rnd(-30, 30), rnd(20, 90), rnd(3, 6) * k, leafs, { life: rnd(.6, 1), vz: 0, fall: 60, drag: 1 });
            if (!down && t >= END - 90) {
                down = true;
                press(S, p.el, .5);
                dust(w, p.x, p.t + p.h, p.w, 10);
                shove(S, p, { push: 5, far: 90, list: rest(w, p) });
            }
        } };
});
export const ricochet = timed((w) => {
    const { S, F, hi: g, me, k } = w, a = foe(w, 120), rest1 = w.list.filter((q) => q.el !== me.el && q.el !== a.el && card(q)), b = rest1.sort((x, y) => Math.abs(Math.hypot(x.x - a.x, x.y - a.y) - 160 * k) - Math.abs(Math.hypot(y.x - a.x, y.y - a.y) - 160 * k))[0] || a, HIT = [260, 520], HOME = 860, two = [a, b];
    const edge = (from, to) => { const dx = from.x - to.x, dy = from.y - to.y, d = Math.hypot(dx, dy) || 1, m = Math.min((to.w * .5 + me.w * .32) / Math.max(.01, Math.abs(dx / d)), (to.h * .5 + me.h * .32) / Math.max(.01, Math.abs(dy / d))) * .72; return { x: to.x + dx / d * m, y: to.y + dy / d * m }; }, A = edge(me, a), B = edge(A, b), D = { x: me.x, y: me.y };
    const legs = [[D, A, 110, HIT[0], 2.2], [A, B, HIT[0] + 24, HIT[1], 1.7], [B, D, HIT[1] + 40, HOME, .8]];
    let n = 0;
    const pos = (t) => { let z = { x: D.x, y: D.y, r: 0 }; for (const [f, to, t0, t1, e] of (legs))
        if (t >= t0) {
            const q = part(t, t0, t1) ** e;
            z = { x: mix(f.x, to.x, q), y: mix(f.y, to.y, q), r: clamp((to.x - f.x) / 22, -11, 11) * Math.sin(part(t, t0, t1) * Math.PI) };
        } return z; };
    const cuts = [];
    return carry(w, HOME, { shade: 0, pose: (t) => { const p = pos(t), c = hump(t, 0, 110), j = HIT.reduce((s, T) => s + hump(t, T - 10, T + 60), 0); return { x: p.x - me.x, y: p.y - me.y + 4 * c, r: p.r, up: t > 110 && t < HOME ? .16 : 0, sx: 1 - .05 * c - .08 * j, sy: 1 - .16 * c - .08 * j }; }, step(t) {
            if (t > 110)
                for (const [w0, col] of ([[.34, 'rgba(190, 208, 238, .2)'], [.14, 'rgba(236, 243, 255, .5)']])) {
                    const L0 = [], R0 = [];
                    for (let i = 0; i <= 12; i++) {
                        const p = pos(Math.max(110, t - 130 + i * 10.8)), q = pos(Math.max(110, t - 130 + i * 10.8) + 6), z = Math.atan2(q.y - p.y, q.x - p.x), h = me.h * w0 * i / 12;
                        L0.push([p.x - Math.sin(z) * h, p.y + Math.cos(z) * h]);
                        R0.unshift([p.x + Math.sin(z) * h, p.y - Math.cos(z) * h]);
                    }
                    poly(g, [...L0, ...R0], true);
                    g.fillStyle = col;
                    g.fill();
                }
            while (n < 2 && t >= HIT[n]) {
                const q = two[n], f = n ? A : D, to = n ? B : A, d = Math.atan2(to.y - f.y, to.x - f.x), X = mix(to.x, q.x, .6), Y = mix(to.y, q.y, .6);
                cuts.push({ x: X, y: Y, a: d + (n ? -1.1 : 1.1), t });
                S.move(q.el, [{ transform: 'none' }, { transform: css(Math.cos(d) * 15, Math.sin(d) * 13, n ? -4 : 4, .96), filter: 'brightness(1.5)', offset: .2 }, { transform: css(-Math.cos(d) * 3, -Math.sin(d) * 3), filter: 'none', offset: .6 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
                shove(S, { x: X, y: Y }, { push: 6 + n * 2, far: 90, list: rest(w, a, b) });
                for (let i = 20; i--;) {
                    const z = d + rnd(-1, 1), s = rnd(90, 380);
                    F.spark(X, Y, Math.cos(z) * s, Math.sin(z) * s, 'steel', { life: rnd(.18, .42) });
                }
                n++;
            }
            for (const c of cuts) {
                const q = part(t, c.t - 10, c.t + 90), al = 1 - part(t, c.t + 110, c.t + 300);
                if (al <= 0)
                    continue;
                const L = 62 * k;
                at(g, c.x, c.y, c.a, 1, 1, () => { g.globalAlpha = al; g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, -13 * k * al, mix(-L, L, q), 0); g.quadraticCurveTo(0, 3 * k * al, -L, 0); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = 'rgba(40, 52, 84, .7)'; g.lineWidth = 1.2; g.stroke(); g.globalAlpha = 1; });
            }
        }, land() { press(S, me.el, .45); shove(S, me, { push: 4, far: 80, list: rest(w) }); } });
});
export const gauntlet = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 135), dx = me.x - p.x, dy = me.y - p.y, D = Math.hypot(dx, dy) || 1, dir = Math.sign(p.x - me.x) || 1, THROW = 210, SLAP = [430, 590], DROP = 690, END = 1370, s = Math.min(23 * k, p.h * .46);
    let n = 0;
    return { ms: END - 20, begin() {
            ride(w, me.el, 0, END, (t) => { const b = hump(t, 0, THROW + 60), up = hill(t, 640, 800, END - 220, END); return { transform: `perspective(360px) translateY(${(5 * b - 4 * up).toFixed(1)}px) rotateX(${(-38 * b + 8 * up).toFixed(1)}deg) rotate(${(-dir * 2.4 * up).toFixed(2)}deg) scale(${(1 + .03 * up).toFixed(3)})` }; }, 40);
            if (p.el !== me.el)
                ride(w, p.el, SLAP[0], END, (t) => { const h = SLAP.map((T) => Math.exp(-Math.max(0, t - T) / 70) * (t >= T ? 1 : 0)), rage = hill(t, 740, 900, END - 200, END), x = dir * 15 * h[0] - dir * 17 * h[1] + dx / D * 15 * rage, sh = Math.sin(t / 17) * 1.7 * rage; return { transform: `perspective(340px) translate(${(x + sh).toFixed(1)}px, ${(dy / D * 11 * rage).toFixed(1)}px) rotate(${(dir * 5 * h[0] - dir * 6 * h[1]).toFixed(2)}deg) rotateY(${(dir * 40 * h[0] - dir * 44 * h[1]).toFixed(1)}deg)`, filter: `brightness(${(1 + .22 * rage).toFixed(2)}) sepia(${(.55 * rage).toFixed(2)}) hue-rotate(${(-38 * rage).toFixed(0)}deg) saturate(${(1 + 1.4 * rage).toFixed(2)})` }; }, 60);
        }, step(t) {
            if (t < THROW - 60 || t > END - 120)
                return;
            const fly = both(part(t, THROW - 60, SLAP[0] - 90)), sw = t < SLAP[0] ? part(t, SLAP[0] - 90, SLAP[0]) : t < SLAP[1] ? 1 - 2 * both(part(t, SLAP[0] + 20, SLAP[1])) : -1, drop = inn(part(t, DROP, DROP + 260), 2), al = 1 - part(t, END - 300, END - 130);
            let x = mix(me.x, p.x - dir * p.w * .42, fly), y = mix(me.y, p.y - 30 * k, fly) - Math.sin(fly * Math.PI) * 44 * k, a = mix(0, dir > 0 ? .5 : Math.PI - .5, fly) + (1 - fly) * t / 60;
            if (t >= SLAP[0] - 90) {
                const u = t < SLAP[0] ? sw : (1 - sw) / 2;
                x = t < SLAP[0] ? mix(p.x - dir * p.w * .42, p.x - dir * p.w * .16, inn(sw)) : p.x + dir * p.w * mix(-.16, .2, u);
                y = t < SLAP[0] ? mix(p.y - 30 * k, p.y, inn(sw)) : p.y - Math.sin(u * Math.PI) * 34 * k;
                a = t < SLAP[0] ? mix(dir > 0 ? .5 : Math.PI - .5, dir > 0 ? .1 : Math.PI - .1, sw) : mix(dir > 0 ? .1 : Math.PI - .1, dir > 0 ? Math.PI * .86 : Math.PI * .14, u);
            }
            if (t >= SLAP[1]) {
                x = p.x + dir * p.w * .2 - dir * 10 * k * part(t, SLAP[1], DROP);
                y = p.y - 14 * k * hump(t, SLAP[1], DROP + 60) + drop * (p.h * .62 + 8 * k);
                a = (dir > 0 ? Math.PI * .86 : Math.PI * .14) + (dir > 0 ? -1 : 1) * part(t, SLAP[1], DROP + 200) * .9;
            }
            g.globalAlpha = al;
            at(g, x, y, a, 1, Math.cos(a) < 0 ? -1 : 1, () => hand(g, s, { c: HAND.white, arm: .3, curl: t > DROP ? .35 : .08 + .1 * Math.sin(t / 30) }));
            g.globalAlpha = 1;
            while (n < 2 && t >= SLAP[n]) {
                const m = n ? -dir : dir;
                shove(S, p, { push: 4, far: 80, list: rest(w, p) });
                for (let i = 14; i--;)
                    F.puff('dust', p.x - m * p.w * .1, p.y, m * rnd(40, 200), rnd(-90, 60), 3 * k, rnd(6, 12) * k, rnd(.18, .34), { a: .8 });
                for (let i = 10; i--;)
                    F.spark(p.x - m * p.w * .1, p.y, m * rnd(60, 260), rnd(-160, 60), 'gold', { life: rnd(.15, .35) });
                n++;
            }
        } };
});
export const chandelierSwing = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, dir = free(w), GRAB = 170, FAR = 620, HIT = 1130, H = Math.max(200 * k, me.t - v.t + 60), reach = Math.min(H * 1.3, Math.max(90 * k, (dir > 0 ? v.l + v.w - me.x : me.x - v.l) * .5)), L = Math.hypot(reach, H), px = me.x + dir * reach, py = me.t - H, a0 = -dir * Math.asin(clamp(reach / L)), C = ['#8a5a1e', '#dcae55', '#fff0c4'];
    const ang = (t) => (t < FAR ? mix(a0, -a0 * .92, both(part(t, GRAB, FAR))) : mix(-a0 * .92, a0, both(part(t, FAR + 60, HIT))));
    const duck = new Set();
    const end = (a) => ({ x: px + Math.sin(a) * L, y: py + Math.cos(a) * L });
    return carry(w, HIT, { shade: 0, pose: (t) => { const a = ang(t), e = end(a), z = hill(t, GRAB - 60, GRAB + 90, HIT - 110, HIT), spin = both(part(t, FAR - 130, FAR + 190)); return { x: e.x - me.x, y: e.y - me.t, up: .5 * z, r: -a * 57.3 * .5 * z, sx: Math.max(.06, Math.abs(Math.cos(spin * TAU))) * (1 - .04 * z), sy: 1 + .05 * hump(t, GRAB, FAR) - .12 * hump(t, 0, GRAB) }; }, step(t, q) {
            const come = out(part(t, 20, GRAB), 2), go = inn(part(t, HIT - 30, HIT + 10), 1), a = ang(t), e = end(a), X = t < GRAB ? me.x : e.x, Y = t < GRAB ? mix(v.t - 20, me.t, come) : e.y;
            if (go < 1) {
                rope(g, line(14, (z) => [mix(mix(px, X, .02), X, z), mix(py, Y, z)], clamp((v.t - 30 - py) / Math.max(1, Y - py), 0, .9), 1), 6 * k, C);
                at(g, X, Y, -a * .6, 1, 1, () => { g.beginPath(); g.arc(0, -5 * k, 6.5 * k, 0, TAU); g.fillStyle = C[1]; g.fill(); g.strokeStyle = '#17141f'; g.lineWidth = 1.6; g.stroke(); });
            }
            if (t > GRAB && t < HIT)
                for (const p of w.list) {
                    if (p.el === me.el || !card(p) || duck.has(p.el) || Math.abs(p.x - me.x - q.x) > p.w * .4 || Math.abs(p.y - me.y - q.y) > me.h * 1.7)
                        continue;
                    duck.add(p.el);
                    S.move(p.el, [{ transform: 'none' }, { transform: `translateY(6px) scale(1.02, .78) rotate(${dir * 2}deg)`, offset: .3 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
                }
            if (t > GRAB && often(.35))
                F.spark(X, Y, rnd(-50, 50), rnd(0, 90), 'gold', { life: rnd(.3, .6) });
        }, land() { S.move(me.el, [{ transform: 'perspective(320px) rotateX(-30deg) translateY(3px)' }, { transform: 'perspective(320px) rotateX(-24deg) translateY(2px)', offset: .5 }, { transform: 'none' }], { duration: 300, easing: 'ease-in-out' }); dust(w, me.x, me.t + me.h, me.w * .8, 8); } });
});
export const soulCatch = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 140), OPEN = 230, PULL = [330, 840], SHUT = 900, END = 1300, r = Math.min(21 * k, me.h * .42), X = me.x, Y = me.y;
    let shut = false;
    const way = (q) => { const e = inn(clamp(q), 1.7), dx = X - p.x, dy = Y - p.y, d = Math.hypot(dx, dy) || 1, s = Math.sin(clamp(q) * Math.PI) * 26 * k * Math.sin(q * 7); return ([mix(p.x, X, e) - dy / d * s, mix(p.y - p.h * .2 * Math.min(1, q * 6), Y, e) + dx / d * s]); };
    return { ms: END - 20, begin() { if (p.el !== me.el)
            ride(w, p.el, 120, END, (t) => { const q = hill(t, 160, PULL[1] - 160, SHUT + 60, END), up = hump(t, 160, PULL[0] + 160); return { transform: css(0, 6 * q - 6 * up, -5 * q, 1 - .02 * q, 1 - .11 * q + .06 * up), filter: `saturate(${(1 - .85 * q).toFixed(2)}) brightness(${(1 - .3 * q).toFixed(2)})` }; }, 40); }, step(t) {
            const on = out(part(t, 20, 130), 2), sink = inn(part(t, SHUT + 190, END - 40), 1.6), open = t < SHUT - 90 ? out(part(t, 110, OPEN), 2) : 1 - inn(part(t, SHUT - 90, SHUT), 2), q = over(t, PULL), beat = t > SHUT ? Math.abs(Math.sin((t - SHUT) / 90)) * Math.exp(-(t - SHUT) / 260) : 0;
            if (on > 0 && sink < 1)
                at(g, X, Y + r * .3, Math.sin(t / 26) * .07 * beat, on * (1 - sink) * (1 + .14 * beat), on * (1 - sink) * (1 + .14 * beat), () => locket(g, r, open, t < SHUT ? .3 + .7 * q : .55 + .45 * beat));
            if (t > PULL[0] - 120 && q < 1) {
                const h = part(t, PULL[0] - 60, PULL[1]), l = Math.max(0, h - mix(.34, .12, h)), pts = line(16, way, l, h);
                wisp(g, pts, mix(9.5, 4, inn(h)) * k, part(t, PULL[0] - 120, PULL[0]), .5 + .5 * Math.sin(t / 50));
                if (often(.7)) {
                    const [x, y] = pts[rnd(0, 16) | 0];
                    F.spark(x, y, rnd(-24, 24), rnd(-30, 20), 'steel', { ramp: SOUL, life: rnd(.25, .5), fall: 20 });
                }
            }
            if (t > OPEN && t < PULL[1] && often(.8)) {
                const a = rnd(0, TAU), d = rnd(34, 74) * k, s = F.spark(X + Math.cos(a) * d, Y + Math.sin(a) * d * .7, 0, 0, 'steel', { ramp: SOUL, life: .3, fall: 0 });
                s.to = { x: X, y: Y, k: 100 };
            }
            if (!shut && t >= SHUT) {
                shut = true;
                press(S, me.el, .6);
                shove(S, me, { push: 6, far: 100, list: rest(w) });
                burst(w, X, Y, 20, SOUL, 240);
            }
        } };
});
export const lastWords = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, OPEN = [130, 260], UP = [220, 520], TALK = [560, 960], CRACK = 1040, END = 1420, r = Math.min(20 * k, me.h * .4), top = clamp(me.t - v.t - 6, 40 * k, 92 * k), X = me.x + free(w) * me.w * .1, Y = me.y, SAY = ['да', 'там', 'ключ', 'ночь', 'три', 'он'];
    let broke = false;
    const R = Math.min(17 * k, top * .27), y1 = me.t - top + R * 1.5;
    const words = [];
    return { ms: END - 20, begin() { ride(w, me.el, UP[0], END, (t) => { const l = hill(t, UP[1] - 80, UP[1] + 80, TALK[1], CRACK + 60); return { transform: css(0, -5 * k * l, Math.sin(t / 150) * 1.4 * l, 1 + .03 * l) }; }, 40); }, step(t) {
            const on = out(part(t, 0, 110), 2), open = out(over(t, OPEN), 2), up = both(over(t, UP)), bye = inn(part(t, CRACK, END - 40), 1.4), talk = over(t, TALK), mouth = talk > 0 && talk < 1 ? Math.abs(Math.sin(t / 48)) : 0;
            if (t < CRACK)
                at(g, X, Y + r * .3, 0, on, on, () => locket(g, r, open, .7));
            else {
                const u = (t - CRACK) / 1000, al = 1 - part(t, CRACK + 170, CRACK + 340);
                for (const m of [-1, 1]) {
                    g.save();
                    g.globalAlpha = al;
                    g.translate(X + m * 80 * u * k, Y + r * .3 - 70 * u * k + 460 * u * u * k);
                    g.rotate(m * u * 5);
                    g.beginPath();
                    g.rect(m < 0 ? -r * 3 : 0, -r * 4, r * 3, r * 8);
                    g.clip();
                    locket(g, r, 1, 0);
                    g.restore();
                }
            }
            if (up > 0 && bye < 1) {
                const x = X + Math.sin(t / 170) * 5 * k, y = mix(Y, y1, up) - bye * (y1 - v.t + 90 * k), tail = (q) => ([mix(X, x, q) + Math.sin(t / 110 + q * 5) * 7 * k * (1 - q), mix(mix(Y, y + 70 * k, bye), y, q)]);
                F.light(g, x, y, R * 3.4, .3 * (1 - bye), '164, 224, 220');
                wisp(g, line(14, tail), R * mix(.4, 1, up), (1 - bye ** 3) * .97, mouth);
            }
            if (talk > 0 && talk < 1 && words.length < 6 && t >= TALK[0] + words.length * 66)
                words.push({ x: rnd(-30, 30) * k, y: 0, s: SAY[words.length], t });
            for (const [i, o] of words.entries()) {
                const q = part(t, o.t, o.t + 420);
                if (q >= 1)
                    continue;
                const sx = (i % 2 ? 1 : -1) * (24 + 9 * (i % 3)) * k, x = X + sx * out(q), y = mix(y1 + R * .5, me.y, inn(q, 1.4));
                g.save();
                g.globalAlpha = Math.sin(q * Math.PI) ** .6;
                g.font = `italic 700 ${(12.5 * k).toFixed(1)}px Georgia, serif`;
                g.textAlign = 'center';
                g.lineWidth = 3.4;
                g.strokeStyle = 'rgba(16, 44, 52, .85)';
                g.strokeText(o.s, x, y);
                g.fillStyle = SOULS[0];
                g.fillText(o.s, x, y);
                g.restore();
            }
            if (often(.4 * up * (1 - bye)))
                F.puff('fog', X + rnd(-9, 9) * k, me.t + 4, rnd(-14, 14), rnd(-60, -14), 4 * k, rnd(9, 15) * k, rnd(.3, .55), { a: .4 });
            if (!broke && t >= CRACK) {
                broke = true;
                press(S, me.el, .4);
                burst(w, X, Y, 18, SOUL, 230);
                shove(S, me, { push: 5, far: 90, list: rest(w) });
            }
        } };
});
export const headVoice = timed((w) => {
    const { S, F, hi: g, me, k } = w, list = some(w, 4).filter((p) => p.el !== me.el), IN = 150, TALK = [430, 1080], END = 1330, T0 = (i) => IN + i * 60;
    let s = null;
    const on = list.map(() => false);
    const nod = (t) => { const q = over(t, TALK), z = Math.sin(q * Math.PI * 3) ** 2 * (q < 1 ? 1 : 0); return { y: 4.5 * k * z, r: Math.sin(q * Math.PI * 3) * 3.4, s: 1 + .05 * z }; };
    return { ms: END, begin() {
            s = shot(me.el);
            const same = (t) => { const n = nod(t); return { transform: css(0, n.y, n.r, n.s) }; };
            ride(w, me.el, TALK[0], TALK[1], same, 44);
            for (const p of list)
                ride(w, p.el, TALK[0], TALK[1], same, 44);
            list.forEach((p, i) => S.move(p.el, [{ transform: 'none' }, { transform: 'scale(.96) rotate(-1.4deg)', offset: .3 }, { transform: 'none' }], { delay: T0(i), duration: 240, easing: 'ease-out' }));
        }, step(t) {
            if (!s)
                return;
            list.forEach((p, i) => {
                const a = hill(t, T0(i), T0(i) + 260, TALK[1] - 40, END - 40);
                if (a <= 0)
                    return;
                const n = nod(t), z = Math.min(.74, (p.w - 16) / me.w, (p.h - 8) / me.h), W = me.w * z, H = me.h * z, N = 14, c = (s).canvas, sh = c.height / N;
                g.save();
                g.beginPath();
                g.roundRect(p.l, p.t, p.w, p.h, 9);
                g.clip();
                const l = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.w * .56);
                l.addColorStop(0, `rgba(122, 48, 168, ${.86 * a})`);
                l.addColorStop(.7, `rgba(96, 38, 150, ${.55 * a})`);
                l.addColorStop(1, 'rgba(80, 30, 130, 0)');
                g.fillStyle = l;
                g.fillRect(p.l, p.t, p.w, p.h);
                g.translate(p.x, p.y + n.y);
                g.rotate(n.r / 57.3);
                g.globalAlpha = a;
                for (let j = 0; j < N; j++) {
                    const d = Math.sin(t / 55 + j * .8 + i) * mix(13, 1.4, a) * k;
                    g.drawImage(c, 0, j * sh, c.width, sh, -W / 2 + d, -H / 2 + j * H / N, W, H / N + .6);
                }
                g.globalCompositeOperation = 'overlay';
                g.fillStyle = `rgba(255, 130, 224, ${.5 * a})`;
                g.fillRect(-W / 2, -H / 2, W, H);
                g.globalCompositeOperation = 'source-over';
                g.beginPath();
                g.roundRect(-W / 2, -H / 2, W, H, 7);
                g.strokeStyle = `rgba(255, 176, 236, ${.9 * a})`;
                g.lineWidth = 1.8;
                g.stroke();
                g.restore();
                if (!on[i]) {
                    on[i] = true;
                    for (let j = 10; j--;)
                        F.spark(p.x + rnd(-.3, .3) * p.w, p.y, rnd(-110, 110), rnd(-110, 60), 'psy', { life: rnd(.2, .45), fall: 0 });
                }
            });
            if (t > 40 && t < TALK[1] && often(.5)) {
                const [x, y, nx, ny] = round(me, Math.random(), 0);
                F.puff('psy', x, y, nx * 26, ny * 26, 3 * k, rnd(7, 12) * k, rnd(.3, .5), { a: .5, add: true });
            }
        } };
});
export const pieceTogether = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, r = 27 * k, AT = [330, 420, 500, 575, 640, 700], TURN = 860, HIT = 1010, END = 1260, hy = me.y - v.t > 120 * k ? me.t - r * 1.25 : me.t + me.h + r * 1.25, from = Array.from({ length: 6 }, (_, i) => { const a = (i + .5) / 6 * TAU - Math.PI / 2 + rnd(-.25, .25), d = rnd(150, 230) * k; return { x: Math.cos(a) * d, y: Math.sin(a) * d * .8, r: rnd(3, 6) * (i % 2 ? 1 : -1) }; });
    let n = 0, hit = false, spin = 0;
    return { ms: END - 20, begin() { S.move(me.el, [{ transform: 'none' }, { transform: `translateY(${hy < me.y ? 4 : -4}px) scale(.98)`, offset: .4 }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' }); }, step(t) {
            const fall = inn(part(t, TURN, HIT), 2.1);
            if (t < HIT) {
                spin = both(part(t, AT[5], TURN)) * TAU / 2;
                const y = mix(hy, me.y, fall), z = 1 + .16 * hump(t, AT[5], TURN) - .3 * fall;
                F.light(g, me.x, y, r * 2.6, .1 + .06 * n, '255, 140, 224');
                at(g, me.x, y, 0, z, z, () => gemstone(g, r, spin, (i) => { const q = inn(part(t, AT[i] - 290, AT[i]), 1.8), f = from[i], b = 1 - q; return { x: f.x * b, y: f.y * b, r: f.r * b, al: part(t, AT[i] - 290, AT[i] - 190) }; }, hump(t, AT[5] - 10, TURN) + part(t, AT[5], AT[5] + 30) * .4));
            }
            while (n < 6 && t >= AT[n]) {
                n++;
                const a = (n - .5) / 6 * TAU - Math.PI / 2;
                for (let i = 6 + n; i--;)
                    F.spark(me.x + Math.cos(a) * r * .7, hy + Math.sin(a) * r * .7, Math.cos(a) * rnd(40, 210) + rnd(-50, 50), Math.sin(a) * rnd(40, 210) + rnd(-50, 50), 'psy', { life: rnd(.18, .4) });
                tug(S, me.el, Math.cos(a) * -1.6, 1.4, 120);
            }
            if (!hit && t >= HIT) {
                hit = true;
                press(S, me.el, .9);
                shove(S, me, { push: 8, far: 110, list: rest(w) });
                S.move(me.el, [{ filter: 'brightness(1.9) hue-rotate(-20deg)' }, { filter: 'none' }], { duration: 420, easing: 'ease-out' });
                burst(w, me.x, me.y, 28, PINK, 320);
                for (let i = 8; i--;)
                    F.puff('psy', me.x + rnd(-.3, .3) * me.w, me.y, rnd(-120, 120), rnd(-70, 40), 4 * k, rnd(10, 17) * k, rnd(.25, .45), { a: .6, add: true });
            }
        } };
});
export const throughBlade = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, near = other(w, 210), X = clamp(near.x, v.l + me.w * .5, v.l + v.w - me.w * .5), Y = near.y, a = Math.atan2(Y - me.y, X - me.x), STICK = 230, GO = [290, 560], BACK = [760, 1040], HIT = 1070, L = 58 * k, N = 18, D = Math.hypot(X - me.x, Y - me.y) || 1;
    let s = null;
    let show = () => { }, hid = false, stuck = false, home = false, there = false;
    const strips = (q, x0, y0, x1, y1) => { if (!s)
        return; const c = s.canvas, sw = c.width / N, W = me.w / N, lead = Math.sign(x1 - x0) || 1; for (let i = 0; i < N; i++) {
        const o = lead > 0 ? N - 1 - i : i, z = both(clamp(q * 1.7 - o / N * .7)), h = Math.sin(z * Math.PI), x = mix(x0, x1, z) + (i + .5) * W - me.w / 2, y = mix(y0, y1, z), H = me.h * (1 - .72 * h);
        g.globalAlpha = 1 - .15 * h;
        g.save();
        g.translate(mix(x, mix(x0, x1, z), h * .6), y);
        g.rotate(h > .05 ? Math.atan2(y1 - y0, x1 - x0) * h * .5 : 0);
        g.drawImage(c, i * sw, 0, sw, c.height, -W * (.5 + 2.4 * h), -H / 2, W * (1 + 4.8 * h) + .5, H);
        if (h > .05) {
            g.fillStyle = `rgba(255, 130, 224, ${.6 * h})`;
            g.fillRect(-W * (.5 + 2.4 * h), -H / 2, W * (1 + 4.8 * h), H);
        }
        g.restore();
    } g.globalAlpha = 1; };
    return { ms: HIT + 200, begin() { s = shot(me.el); S.move(me.el, [{ transform: 'none' }, { transform: css(-Math.cos(a) * 9, -Math.sin(a) * 7, -5 * (Math.sign(X - me.x) || 1)), offset: .45 }, { transform: css(Math.cos(a) * 8, Math.sin(a) * 6, 3 * (Math.sign(X - me.x) || 1)), offset: .75 }, { transform: 'none' }], { duration: 230, easing: 'ease-out' }); }, step(t) {
            if (!s || home)
                return;
            const f = inn(part(t, 110, STICK), 1.2), al = 1 - part(t, BACK[1] - 90, BACK[1] + 40), tipX = X, tipY = Y;
            if (t > 110 && al > 0) {
                const shake = t > STICK ? Math.sin((t - STICK) / 13) * .13 * Math.exp(-(t - STICK) / 90) : 0;
                at(g, mix(me.x, tipX, f) - Math.cos(a) * L, mix(me.y, tipY, f) - Math.sin(a) * L, a + shake, 1, 1, () => mindblade(g, L, 10 * k, al));
                if (f < 1)
                    for (let i = times(2); i--;)
                        F.puff('psy', mix(me.x, tipX, f) - Math.cos(a) * rnd(0, L), mix(me.y, tipY, f) - Math.sin(a) * rnd(0, L), rnd(-14, 14), rnd(-14, 14), 3 * k, rnd(7, 12) * k, rnd(.2, .4), { a: .6, add: true });
            }
            if (!stuck && t >= STICK) {
                stuck = true;
                shove(S, { x: X, y: Y }, { push: 7, far: 90, list: rest(w) });
                for (let i = 16; i--;)
                    F.spark(X, Y, rnd(-210, 210), rnd(-210, 120), 'psy', { life: rnd(.2, .45) });
            }
            if (t >= GO[0]) {
                if (!hid) {
                    hid = true;
                    show = S.hide(me.el);
                }
                if (t < BACK[0])
                    strips(over(t, GO), me.x, me.y, X, Y);
                else
                    strips(over(t, BACK), X, Y, me.x, me.y);
            }
            if (!there && t >= GO[1]) {
                there = true;
                for (let i = 14; i--;) {
                    const [x, y, nx, ny] = round({ ...me, x: X, y: Y }, i / 14, 0);
                    F.puff('psy', x, y, nx * 120, ny * 120, 4 * k, rnd(9, 15) * k, rnd(.25, .4), { a: .7, add: true });
                }
                shove(S, { x: X, y: Y }, { push: 6, far: 100, list: rest(w) });
            }
            if (t >= HIT) {
                home = true;
                show();
                press(S, me.el, .5);
                shove(S, me, { push: Math.min(7, D * .05), far: 100, list: rest(w) });
                burst(w, me.x, me.y, 16, PINK, 230);
            }
        } };
});
export const facetVeil = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = other(w, 110), HIDE = [60, 520], BACK = [900, 1330], NX = Math.max(8, Math.round(me.w / (17 * k))), NY = 3;
    let s = null;
    let show = () => { }, home = false;
    const cell = Array.from({ length: NX * NY }, (_, i) => { const x = i % NX, y = Math.floor(i / NX); return { x, y, q: (x / NX * .74 + ((x * 7 + y * 5) % 4) / 4 * .26), c: ['#ffd9f7', '#e79bf0', '#b76be6', '#8a45cc'][(x * 3 + y * 5) % 4] }; });
    return { ms: BACK[1] + 40, begin() {
            pourNow(me.el);
            s = shot(me.el);
            show = S.hide(me.el);
            if (p.el !== me.el)
                ride(w, p.el, HIDE[1] - 60, BACK[0] + 120, (t) => { const q = part(t, HIDE[1] - 60, BACK[0] + 120), a = Math.sin(q * Math.PI * 3) * 32 * (1 - q * .3); return { transform: `perspective(330px) translate(${((me.x - p.x) * .05 * Math.sin(q * Math.PI)).toFixed(1)}px, ${((me.y - p.y) * .08 * Math.sin(q * Math.PI)).toFixed(1)}px) rotateY(${a.toFixed(1)}deg)` }; }, 40);
        }, step(t) {
            if (!s || home)
                return;
            const W = me.w / NX, H = me.h / NY, c = s.canvas, cw = c.width / NX, ch = c.height / NY;
            for (const z of cell) {
                const o = part(t, HIDE[0] + z.q * 300, HIDE[0] + z.q * 300 + 170), b = part(t, BACK[0] + z.q * 260, BACK[0] + z.q * 260 + 170), q = o - b, x = me.l + (z.x + .5) * W, y = me.t + (z.y + .5) * H;
                if (q >= 1)
                    continue;
                const f = Math.cos(q * Math.PI / 2), lift = Math.sin(q * Math.PI);
                at(g, x, y - 7 * k * lift, lift * .5, Math.max(.04, f), 1 + .16 * lift, () => { if (o >= 1 && q > .04) {
                    g.fillStyle = z.c;
                    g.fillRect(-W / 2, -H / 2, W + .4, H + .4);
                    g.beginPath();
                    g.moveTo(-W / 2, -H / 2);
                    g.lineTo(W / 2, -H / 2);
                    g.lineTo(-W / 2, H / 2);
                    g.closePath();
                    g.fillStyle = 'rgba(255, 255, 255, .4)';
                    g.fill();
                }
                else
                    g.drawImage(c, z.x * cw, z.y * ch, cw, ch, -W / 2, -H / 2, W + .5, H + .5); if (lift > .15) {
                    g.fillStyle = `rgba(255, 170, 236, ${.65 * lift})`;
                    g.fillRect(-W / 2, -H / 2, W, H);
                } g.strokeStyle = `rgba(58, 21, 96, ${.8 * lift})`; g.lineWidth = 1; if (lift > .1)
                    g.strokeRect(-W / 2, -H / 2, W, H); });
                if (q > .4 && q < .6 && often(.05))
                    F.spark(x, y, rnd(-60, 60), rnd(-90, 10), 'psy', { life: rnd(.2, .45), fall: 60 });
            }
            const e = part(t, HIDE[1] - 160, HIDE[1]) * (1 - part(t, BACK[0], BACK[0] + 160));
            if (e > 0) {
                g.save();
                g.setLineDash([3 * k, 9 * k]);
                g.lineDashOffset = -t / 34;
                g.beginPath();
                g.roundRect(me.l, me.t, me.w, me.h, 9);
                g.strokeStyle = `rgba(255, 176, 236, ${.45 * e})`;
                g.lineWidth = 1.5;
                g.stroke();
                g.restore();
            }
            if (t >= BACK[1]) {
                home = true;
                show();
                press(S, me.el, .22);
            }
        } };
});
export const tornMind = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 140), a = Math.atan2(p.y - me.y, p.x - me.x), HIT = 260, RIP = 330, JOIN = [1030, 1200], END = 1290, L = 62 * k, seam = Array.from({ length: 7 }, (_, i) => [.5 + (i % 2 ? .035 : -.035) * (1 + (i * 3 % 4) * .3), i / 6]);
    let s = null;
    let show = () => { }, hit = false, home = false;
    return { ms: END, begin() { S.move(me.el, [{ transform: 'none' }, { transform: css(Math.cos(a) * 10, Math.sin(a) * 8, 0, .98), offset: .35 }, { transform: 'none' }], { duration: 330, easing: 'ease-out' }); }, step(t) {
            const f = inn(part(t, 60, HIT), 1.3), into = part(t, HIT, RIP);
            if (t > 60 && into < 1) {
                at(g, mix(me.x, p.x - Math.cos(a) * L * .9, f) + Math.cos(a) * L * .9 * into, mix(me.y, p.y - Math.sin(a) * L * .9, f) + Math.sin(a) * L * .9 * into, a, 1 - .4 * into, 1, () => mindblade(g, L, 11 * k, 1 - into));
                if (f < 1)
                    for (let i = times(1.6); i--;)
                        F.puff('psy', mix(me.x, p.x, f), mix(me.y, p.y, f), rnd(-14, 14), rnd(-14, 14), 3 * k, rnd(7, 12) * k, rnd(.2, .4), { a: .6, add: true });
            }
            if (!hit && t >= HIT) {
                hit = true;
                s = shot(p.el);
                show = S.hide(p.el);
                shove(S, p, { push: 7, far: 110, list: rest(w, p) });
                for (let i = 18; i--;)
                    F.spark(p.x, p.y, rnd(-60, 60), rnd(-300, 300), 'psy', { life: rnd(.2, .45), fall: 0 });
            }
            if (s && hit && !home) {
                const open = out(part(t, HIT, RIP + 60), 2) * (1 - inn(over(t, JOIN), 2));
                F.light(g, p.x, p.y, p.h * 1.3, .5 * open, '255, 130, 224');
                for (const m of [-1, 1]) {
                    const w1 = Math.sin(t / (m < 0 ? 84 : 61) + m), x = m * (9 + 3 * Math.sin(t / 47 + m)) * k * open, y = (m * 7 + 5 * w1) * k * open, r = (m * 5 + 5 * w1) * open;
                    g.save();
                    g.translate(p.x + x + m * p.w * .25, p.y + y);
                    g.rotate(r / 57.3);
                    g.translate(-m * p.w * .25, 0);
                    g.beginPath();
                    for (const [u, q] of seam)
                        g.lineTo((u - .5) * p.w, (q - .5) * p.h * 1.02);
                    g.lineTo(m * p.w * .6, p.h * .6);
                    g.lineTo(m * p.w * .6, -p.h * .6);
                    g.closePath();
                    g.clip();
                    g.drawImage(s.canvas, -p.w / 2, -p.h / 2, p.w, p.h);
                    g.beginPath();
                    g.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 9);
                    g.fillStyle = m < 0 ? `rgba(255, 110, 214, ${.34 * open})` : `rgba(110, 72, 236, ${.36 * open})`;
                    g.fill();
                    g.beginPath();
                    for (const [u, q] of seam)
                        g.lineTo((u - .5) * p.w, (q - .5) * p.h);
                    g.strokeStyle = `rgba(255, 226, 250, ${open})`;
                    g.lineWidth = 3.4;
                    g.stroke();
                    g.restore();
                }
                if (open > .3 && often(.8)) {
                    const y = p.y + rnd(-.5, .5) * p.h;
                    coat(g, () => { g.beginPath(); for (let i = 0; i <= 5; i++)
                        g.lineTo(p.x + mix(-13, 13, i / 5) * k * open, y + (i % 5 ? rnd(-5, 5) : 0)); }, [[4, 'rgba(120, 40, 170, .6)'], [1.6, PSI[0]]]);
                }
                if (t >= JOIN[1]) {
                    home = true;
                    show();
                    press(S, p.el, .5);
                    for (let i = 14; i--;)
                        F.spark(p.x, p.y + rnd(-.5, .5) * p.h, rnd(-150, 150), rnd(-80, 40), 'psy', { life: rnd(.2, .4) });
                }
            }
        } };
});
export const ghostWalk = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, FADE = [0, 520], GO = [420, 2720], FULL = [2680, 3080], END = 3300;
    const ring = some(w, 3).filter((p) => p.el !== me.el), cx = ring.reduce((n, p) => n + p.x, me.x) / (ring.length + 1), cy = ring.reduce((n, p) => n + p.y, me.y) / (ring.length + 1), way = ring.sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx)), a0 = Math.atan2(me.y - cy, me.x - cx), turn = (p) => { const d = Math.atan2(p.y - cy, p.x - cx) - a0; return ((d % TAU) + TAU) % TAU; };
    const inside = (x, y) => ([clamp(x, v.l + me.w * .3, v.l + v.w - me.w * .3), clamp(y, v.t + me.h * .5, v.t + v.h - me.h * .4)]), road = glide([[me.x, me.y], ...way.sort((a, b) => turn(a) - turn(b)).map((p) => inside(p.x, p.y)), [me.x, me.y]]);
    const go = (t) => { const q = over(t, GO); return q * .45 + both(q) * .55; }, spot = (t) => road(go(t)), ghostly = (t) => both(over(t, FADE)) * (1 - both(over(t, FULL)));
    const met = w.list.filter((p) => p.el !== me.el).map((p) => { let T = 0, best = 9e9; for (let t = GO[0]; t < GO[1]; t += 30) {
        const [x, y] = spot(t), d = Math.hypot(x - p.x, (y - p.y) * 1.6);
        if (d < best) {
            best = d;
            T = t;
        }
    } return { p, T, d: best }; }).filter((x) => x.d < me.w * .62);
    return { ms: END, begin() {
            ride(w, me.el, 0, END - 10, (t) => { const z = ghostly(t), [x, y] = spot(t), [x1] = spot(Math.min(GO[1], t + 40)), h = Math.sin(part(t, FULL[1] - 60, END - 10) * Math.PI), rise = 7 * z + Math.sin(t / 300) * 3 * z, hem = `linear-gradient(to bottom, #000 ${(100 - 62 * z).toFixed(0)}%, rgba(0, 0, 0, ${(1 - .94 * z).toFixed(2)}) 100%)`; return { transform: `translate(${(x - me.x).toFixed(1)}px, ${(y - me.y - rise + 3 * h).toFixed(1)}px) rotate(${(clamp((x1 - x) * .5, -7, 7) * z).toFixed(2)}deg) scale(${(1 + .05 * z).toFixed(3)}, ${(1 + .05 * z - .07 * h).toFixed(3)})`, opacity: (1 - .34 * z).toFixed(3), filter: `saturate(${(1 - .85 * z).toFixed(2)}) brightness(${(1 + .75 * z + .2 * h).toFixed(2)})`, maskImage: hem, webkitMaskImage: hem, zIndex: 6 }; }, 110);
            for (const { p, T } of met)
                S.move(p.el, [{ transform: 'none', filter: 'none' }, { transform: 'scale(.975)', filter: 'brightness(1.12) saturate(.35)', offset: .28 }, { transform: 'translate(-2px, 0) rotate(-1deg) scale(.985)', filter: 'brightness(1.35) saturate(.1)', offset: .46 }, { transform: 'translate(2px, 0) rotate(.9deg) scale(.99)', filter: 'brightness(1.25) saturate(.3)', offset: .58 }, { transform: 'translate(-1px, 0)', filter: 'brightness(1.1) saturate(.65)', offset: .72 }, { transform: 'none', filter: 'none' }], { delay: Math.max(0, T - 330), duration: 860, easing: 'ease-in-out' });
        }, step(t) {
            const z = ghostly(t), [x, y] = spot(t), [x0, y0] = spot(Math.max(GO[0], t - 50)), away = Math.hypot(x - me.x, y - me.y);
            const empty = clamp(away / 40) * z;
            if (empty > .02) {
                lo.globalAlpha = empty;
                lo.setLineDash([7, 8]);
                lo.lineDashOffset = -t / 60;
                lo.beginPath();
                lo.roundRect(me.l + 1, me.t + 1, me.w - 2, me.h - 2, 9);
                lo.strokeStyle = 'rgba(178, 232, 236, .75)';
                lo.lineWidth = 1.6;
                lo.stroke();
                lo.setLineDash([]);
                lo.globalAlpha = 1;
            }
            if (z <= .02)
                return;
            for (let i = times(.9 * Math.sqrt(w.f)); i--;)
                F.puff('fog', x + rnd(-.46, .46) * me.w, y + me.h * rnd(.2, .5), (x0 - x) * 4 + rnd(-12, 12), (y0 - y) * 4 + rnd(2, 22), 5 * k, rnd(20, 34) * k, rnd(.7, 1.3), { a: .2 * z });
            if (often(.5))
                F.dot('s', x + rnd(-.5, .5) * me.w, y + rnd(-.3, .5) * me.h, (x0 - x) * 3 + rnd(-10, 10), rnd(-26, 4), { ramp: SOULS_RAMP, r: rnd(.6, 1.5), len: .003, fall: -8, life: rnd(.6, 1.1) });
            F.light(lo, x, y, me.w * .72, .26 * z, '176, 236, 240');
            for (const { p, T } of met) {
                const q = Math.sin(part(t, T - 330, T + 420) * Math.PI);
                if (q <= 0)
                    continue;
                g.save();
                g.beginPath();
                g.roundRect(p.l, p.t, p.w, p.h, 9);
                g.clip();
                F.light(g, x, y, me.w * .6, .34 * q, '200, 246, 248');
                g.restore();
                g.beginPath();
                g.roundRect(p.l + .8, p.t + .8, p.w - 1.6, p.h - 1.6, 8);
                g.strokeStyle = `rgba(206, 246, 248, ${(.8 * q).toFixed(3)})`;
                g.lineWidth = 1.7;
                g.stroke();
            }
        } };
});
const SOULS_RAMP = ([[.35, '#ffffff'], [.7, '#bfeef0'], [1, '#6fb2bd']]);
export const WAYS = {
    'cunning-disengage': [cloakLeft, 1210], 'cunning-hide': [tiptoe, 1390], 'steady-aim': [heldBreath, 1250], 'fast-hands': [lightFingers, 1140],
    'versatile-trickster': [wrongShoulder, 1290], 'spell-thief': [spellReel, 1400],
    'eye-for-detail': [magnifier, 1490], 'insightful-fighting': [maskOff, 1280], 'unerring-eye': [trueSight, 1330],
    'master-of-tactics': [knightMove, 1500], 'insightful-manipulator': [takeMeasure, 1260], misdirection: [revolvingDoor, 1330],
    skirmisher: [tumble, 1530], 'ambush-master': [snare, 1440], 'sudden-strike': [ricochet, 1180],
    panache: [gauntlet, 1390], 'elegant-maneuver': [chandelierSwing, 1450],
    'ghost-walk': [ghostWalk, 3340], 'soul-trinket': [soulCatch, 1320], 'soul-trinket-question': [lastWords, 1440],
    'psychic-whispers': [headVoice, 1340], 'psionic-recover': [pieceTogether, 1380], 'psychic-teleportation': [throughBlade, 1360], 'psychic-veil': [facetVeil, 1410], 'rend-mind': [tornMind, 1380],
};
