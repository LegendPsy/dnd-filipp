// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/holds/body.js
import { part, mix, inn, out, both, rnd, press, warm, shove } from '../kit.js';
import { ghosts, tug } from './world.js';
const TAU = Math.PI * 2;
function walk(w, n) {
    const way = [];
    const a = w.me, L = Math.hypot(w.c.x - a.x, w.c.y - a.y);
    for (let i = 1; i <= n; i++) {
        const q = i / (n + 1), nx = -(w.c.y - a.y) / (L || 1), ny = (w.c.x - a.x) / (L || 1), side = (i % 2 ? 1 : -1) * 22;
        const t = w.near(mix(a.x, w.c.x, q) + nx * side, mix(a.y, w.c.y, q) + ny * side, [...way, w.me]);
        if (t)
            way.push(t);
    }
    return way;
}
function stroll(w) {
    const { me, c, view: v } = w, low = Math.min(v.t + v.h * .72, Math.max(me.y, c.y) + Math.min(v.h * .46, 330)), side = me.x < v.x ? 1 : -1;
    const way = [];
    for (let i = 1; i <= 6; i++) {
        const a = i / 7 * Math.PI, X = v.x - side * Math.cos(a) * v.w * .3, Y = mix(mix(me.y, c.y, i / 7), low, Math.sin(a)), t = w.near(X, Y, [...way, me]);
        if (t && t.w < v.w * .8)
            way.push(t);
    }
    return way;
}
export const unseen = (w) => {
    const { S, F, hi: g, me } = w, steps = stroll(w), GONE = 300, STEP = 105, ms = GONE + 60 + steps.length * STEP, seen = new Set();
    const r = Math.min(16, me.h * .2);
    return { ms, begin() { S.move(me.el, [{ opacity: 1, filter: 'none' }, { opacity: .55, filter: 'brightness(1.5) blur(.6px)', offset: .16 }, { opacity: .05, filter: 'brightness(1.8) blur(1.6px)', offset: .36 }, { opacity: .05, filter: 'blur(1.6px)', offset: .78 }, { opacity: 1, filter: 'none' }], { duration: ms + 460, easing: 'linear' }); }, step(t, o) {
            const al = part(t, 40, 200) * (1 - part(t, GONE + 120, GONE + 420));
            if (al > 0)
                for (const [lw, col, d] of ([[4, `rgba(160, 200, 230, ${.22 * al})`, 0], [1.6, `rgba(236, 248, 255, ${.9 * al})`, 0], [1, `rgba(150, 190, 225, ${.7 * al})`, 3.5]])) {
                    g.strokeStyle = col;
                    g.lineWidth = lw;
                    g.beginPath();
                    const P = 2 * (me.w + me.h), n = 90;
                    for (let i = 0; i <= n; i++) {
                        let s = i / n * P, x = 0, y = 0;
                        if (s < me.w) {
                            x = s;
                        }
                        else if ((s -= me.w) < me.h) {
                            x = me.w;
                            y = s;
                        }
                        else if ((s -= me.h) < me.w) {
                            x = me.w - s;
                            y = me.h;
                        }
                        else {
                            y = me.h - (s - me.w);
                        }
                        const cx = Math.min(Math.max(x, r), me.w - r), cy = Math.min(Math.max(y, r), me.h - r), dx = x - cx, dy = y - cy, L = Math.hypot(dx, dy) || 1, rr = Math.min(L, r) - d + Math.sin(i * .55 + t / 45) * 1.7 * (1 - part(t, 200, GONE + 300));
                        g.lineTo(me.l + cx + dx / L * rr, me.t + cy + dy / L * rr);
                    }
                    g.closePath();
                    g.stroke();
                }
            steps.forEach((p, i) => {
                const at = GONE + i * STEP;
                if (t < at || seen.has(i))
                    return;
                seen.add(i);
                const L = i % 2 ? -1 : 1;
                S.move(p.el, [{ transform: 'none' }, { transform: `translateY(4px) scale(.93, .84) rotate(${L * 2.4}deg)`, offset: .22 }, { transform: 'scale(1.01, 1.02)', offset: .62 }, { transform: 'none' }], { duration: 330, easing: 'ease-out' });
                for (let k = 0; k < 9; k++) {
                    const a = rnd(0, TAU);
                    F.puff('dust', p.x + Math.cos(a) * 10, p.y + 4 + Math.sin(a) * 4, Math.cos(a) * rnd(30, 110), Math.sin(a) * rnd(10, 40), 4, rnd(8, 14), rnd(.3, .5), { a: .8 });
                }
            });
            if (o >= 0 && o < 260) {
                const q = o / 260;
                g.strokeStyle = `rgba(236, 248, 255, ${.7 * (1 - q)})`;
                g.lineWidth = 1.3;
                for (const d of [0, 7]) {
                    g.beginPath();
                    for (let i = 0; i <= 40; i++) {
                        const a = i / 40 * TAU, R = mix(26 - d, 5, q) + Math.sin(a * 5 + o / 30) * 1.8;
                        g.lineTo(w.c.x + Math.cos(a) * R, w.c.y + Math.sin(a) * R);
                    }
                    g.stroke();
                }
            }
        } };
};
export const haste = (w) => {
    const { S, F, me, view: v, list } = w, LAPS = 3, LAP = 230, ms = 90 + LAPS * LAP;
    const path = (t) => {
        const u = Math.max(0, Math.min(LAPS, (t - 90) / LAP)), i = Math.min(LAPS - 1, Math.floor(u)), q = u - i, e = q < .5 ? 2 * q * q : 1 - 2 * (1 - q) ** 2;
        const far = [.62, .95, .8][i], X = (me.x < v.x ? 1 : -1) * v.w * .62 * far, Y = (me.y < v.y ? 1 : -1) * Math.min(v.h * .5, 330) * [.35, .8, 1.1][i] * far, a = e * TAU;
        return { x: X * (1 - Math.cos(a)) / 2 * (i === 2 ? .8 : 1), y: Y * (1 - Math.cos(a)) / 2 + Math.sin(a) * 46 * (i % 2 ? -1 : 1), go: t > 90 && t < ms };
    };
    let copies = [];
    let show = () => { };
    const hit = new Set();
    let back = false, px = 0, py = 0;
    return { ms, begin() { copies = ghosts(w, me, 5).map((n, i) => ({ n, lag: i * 24 })); show = S.hide(me.el); }, step(t, o) {
            for (let i = copies.length - 1; i >= 0; i--) {
                const { n, lag } = copies[i];
                const p = path(t - lag), z = path(t - lag - 14), dx = p.x - z.x, dy = p.y - z.y, s = Math.hypot(dx, dy), a = Math.atan2(dy, dx) * 57.3, st = Math.min(.24, s / 190);
                if (o >= 0 && lag > 0 && !p.go) {
                    n.style.opacity = '0';
                    continue;
                }
                n.style.opacity = i ? String(s > 1.5 ? .46 - i * .085 : 0) : back ? '0' : '1';
                n.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) rotate(${a.toFixed(1)}deg) scale(${1 + st}, ${1 - st * .7}) rotate(${(-a).toFixed(1)}deg) scale(${(1 - .28 * Math.min(1, Math.hypot(p.x, p.y) / 160)).toFixed(3)})`;
            }
            const p = path(t), x = me.x + p.x, y = me.y + p.y, vx = (p.x - px) * 60, vy = (p.y - py) * 60, s = Math.hypot(vx, vy);
            px = p.x;
            py = p.y;
            if (s > 300) {
                for (const q of list) {
                    const key = q.el.className + q.l + '|' + Math.floor((t - 90) / LAP);
                    if (q.el === me.el || hit.has(key) || Math.hypot(q.x - x, q.y - y) > 62)
                        continue;
                    hit.add(key);
                    tug(S, q.el, vx / s * 9, vy / s * 7, 280, vx > 0 ? 2.4 : -2.4);
                }
                for (let i = 0; i < 2; i++)
                    F.spark(x + rnd(-.4, .4) * me.w * .7, y + rnd(-.4, .4) * me.h * .7, -vx * .12, -vy * .12, 'gold', { life: rnd(.16, .34), len: .06, fall: 0, r: rnd(.5, 1.2) });
            }
            if (t >= ms && !back) {
                back = true;
                show();
                copies.forEach((c) => { c.n.style.opacity = '0'; });
                S.move(me.el, [{ transform: 'scale(1.1, .9)' }, { transform: 'scale(.96, 1.05)', offset: .4 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
                shove(S, me, { push: 9, far: 100, list: list.filter((q) => q.el !== me.el).map((q) => q.el) });
                for (let i = 0; i < 16; i++) {
                    const a = rnd(0, TAU), z = rnd(60, 240);
                    F.spark(me.x + Math.cos(a) * me.w * .45, me.y + Math.sin(a) * me.h * .45, Math.cos(a) * z, Math.sin(a) * z, 'gold');
                }
            }
        } };
};
export const fly = (w) => {
    const { S, F, lo, me, view: v, list } = w, UP = 340, DOWN = 960, HIT = 1090;
    const grow = Math.min(.42, 46 / me.h), room = Math.max(0, me.w * grow / 2 + 6 - (me.l - v.l)), low = Math.max(0, me.h * grow / 2 + 6 - (me.t - v.t));
    const high = (t) => (t < 60 ? 0 : t < UP ? out(part(t, 60, UP), 2.2) : t < DOWN ? 1 + .12 * Math.sin((t - UP) / 95) : 1 - inn(part(t, DOWN, HIT), 2.3));
    const others = list.filter((p) => p.el !== me.el);
    let gust = false, down = false, show = () => { };
    let n;
    return { ms: 760, begin() { n = ghosts(w, me)[0]; show = S.hide(me.el); }, step(t) {
            const h = high(t), sway = Math.min(1, h) * (1 - part(t, DOWN, HIT));
            if (t < HIT && n) {
                const x = (room + Math.sin((t - 60) / 210) * 6) * Math.min(1, h), y = (low + Math.cos((t - 60) / 170) * 4) * Math.min(1, h);
                n.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(Math.sin((t - 60) / 150) * 3.2 * sway).toFixed(2)}deg) scale(${(1 + grow * h).toFixed(3)})`;
                for (let i = 0; i < 6; i++) {
                    const d = (i - 3) * 3.2 * h, X = me.l + x + 20 * h, Y = me.t + y + 30 * h;
                    lo.fillStyle = `rgba(6, 4, 10, ${.1 * Math.min(1, h * 3)})`;
                    lo.beginPath();
                    lo.roundRect(X + d, Y + d, me.w - d * 2, me.h - d * 2, 14);
                    lo.fill();
                }
                if (t > 50 && t < DOWN && Math.random() < (t < UP ? 1 : .45)) {
                    const a = rnd(0, TAU), c = Math.cos(a), s = Math.sin(a), k = rnd(260, 420);
                    F.spark(me.x + x + c * me.w * .55, me.y + y + s * me.h * .55, c * k, s * k, 'snd', { life: rnd(.18, .34), fall: 0, drag: 3, len: .045, r: rnd(.5, 1) });
                }
            }
            if (!gust && t > 70) {
                gust = true;
                for (const p of others) {
                    const dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 1, f = 11 * Math.exp(-d / 190), X = dx / d * f, Y = dy / d * f;
                    if (f > .6)
                        S.move(p.el, [{ transform: 'none' }, { transform: `translate(${X.toFixed(1)}px, ${Y.toFixed(1)}px)`, offset: .25 }, { transform: `translate(${(X * .4).toFixed(1)}px, ${(Y * .4).toFixed(1)}px)`, offset: .45 }, { transform: `translate(${(X * .8).toFixed(1)}px, ${(Y * .8).toFixed(1)}px)`, offset: .7 }, { transform: 'none' }], { duration: 950, delay: d * .4, easing: 'ease-in-out' });
                }
            }
            if (t >= HIT && !down) {
                down = true;
                n === null || n === void 0 ? void 0 : n.remove();
                show();
                press(S, me.el, .8);
                shove(S, me, { push: 9, far: 130, list: others.map((p) => p.el) });
                for (let i = 0; i < 24; i++) {
                    const a = rnd(0, TAU), c = Math.cos(a), s = Math.sin(a);
                    F.puff('dust', me.x + c * me.w * .5, me.y + s * me.h * .5, c * rnd(60, 190), s * rnd(60, 190), 6, rnd(12, 20), rnd(.3, .55), { a: .85 });
                }
            }
        } };
};
export const bless = (w) => {
    const { S, F, hi: g, from, list, view: v, k } = w, FLY = 420;
    const own = w.near(from.x, from.y), card = (p) => p.w > 60, no = [...(own ? [own] : []), ...list.filter((p) => !card(p))], goal = [.2, .5, .8].map((q) => w.near(v.l + v.w * q, v.t + v.h * rnd(.32, .74), no)).filter((p, i, l) => p && l.indexOf(p) === i).map((p) => (p));
    if (goal.length < 3)
        for (const p of [...list].sort(() => Math.random() - .5)) {
            if (goal.length >= 3)
                break;
            if (card(p) && !goal.includes(p))
                goal.push(p);
        }
    const big = goal.map((p, i) => ({ p, at: 40 + i * 120, hit: false }));
    let splash = false;
    return { ms: 900, step(t, o) {
            var _a;
            if (!splash) {
                splash = true;
                press(S, (_a = w.near(from.x, from.y)) === null || _a === void 0 ? void 0 : _a.el, .5);
                for (let i = 0; i < 26; i++)
                    F.dot('d', from.x, from.y, rnd(-210, 210), rnd(-170, 60), { r: rnd(1, 2.6) * k, c: ['#fffaf0', '#f0cf8c'], vz: rnd(260, 620), life: rnd(.6, 1), drag: .6 });
            }
            for (const b of big) {
                const q = part(t, b.at, b.at + FLY), { p } = b;
                if (q <= 0)
                    continue;
                if (q < 1) {
                    const pos = (z) => [mix(from.x, p.x, z), mix(from.y, p.y, z) - 150 * k * 4 * z * (1 - z) * (1 - .18 * z)], [x, y] = pos(q), [x0, y0] = pos(q - .03), a = Math.atan2(y - y0, x - x0), r = 7.4 * k;
                    g.save();
                    g.translate(x, y);
                    g.rotate(a);
                    g.beginPath();
                    g.moveTo(-r * 2.5, 0);
                    g.bezierCurveTo(-r, -r * .9, r, -r * 1.05, r, 0);
                    g.bezierCurveTo(r, r * 1.05, -r, r * .9, -r * 2.5, 0);
                    const l = g.createLinearGradient(-r * 2.5, 0, r, 0);
                    l.addColorStop(0, 'rgba(255, 226, 158, .25)');
                    l.addColorStop(.55, '#ffdf96');
                    l.addColorStop(1, '#fff8e4');
                    g.fillStyle = l;
                    g.fill();
                    g.strokeStyle = 'rgba(120, 78, 24, .6)';
                    g.lineWidth = 1;
                    g.stroke();
                    g.beginPath();
                    g.ellipse(r * .2, -r * .34, r * .34, r * .16, 0, 0, TAU);
                    g.fillStyle = '#ffffff';
                    g.fill();
                    g.restore();
                    continue;
                }
                const s = t - b.at - FLY;
                if (!b.hit) {
                    b.hit = true;
                    S.move(p.el, [{ transform: 'none' }, { transform: 'scale(.95, .88)', offset: .12 }, { transform: 'scale(1.05, 1.07)', offset: .4 }, { transform: 'scale(1.035, 1.045)', offset: .8 }, { transform: 'none' }], { duration: 900, easing: 'ease-out' });
                    warm(S, p.el);
                    for (let i = 0; i < 22; i++) {
                        const a = rnd(0, TAU), z = rnd(50, 210);
                        F.dot('d', p.x, p.y, Math.cos(a) * z, Math.sin(a) * z * .7, { r: rnd(1, 2.8) * k, c: ['#fffaf0', '#f0cf8c'], vz: rnd(120, 330), life: rnd(.4, .7), drag: 1.6 });
                    }
                }
                const sp = out(part(s, 0, 300), 1.8), al = (1 - part(s, 260, 620)) * .85;
                if (al <= 0)
                    continue;
                g.save();
                g.beginPath();
                g.roundRect(p.l, p.t, p.w, p.h, 9);
                g.clip();
                g.translate(p.x, p.y);
                g.scale(1, .72);
                const R = Math.max(12, p.w * .8 * sp), l = g.createRadialGradient(0, 0, 0, 0, 0, R);
                l.addColorStop(0, `rgba(255, 236, 184, ${al * .35})`);
                l.addColorStop(.7, `rgba(255, 224, 150, ${al * .5})`);
                l.addColorStop(.93, `rgba(255, 248, 222, ${al})`);
                l.addColorStop(1, 'rgba(255, 224, 150, 0)');
                g.fillStyle = l;
                g.beginPath();
                g.arc(0, 0, R, 0, TAU);
                g.fill();
                g.restore();
                if (o > 0 && o < 200 && Math.random() < .5)
                    F.dot('s', rnd(p.l, p.l + p.w), rnd(p.t, p.t + p.h), 0, -30, { ramp: [[.4, '#fff8e4'], [1, '#f6d391']], r: rnd(.8, 1.5), life: .5, drag: 5, to: { x: w.c.x, y: w.c.y, k: 60 }, len: .009 });
            }
        } };
};
export const quarry = (w) => {
    const { S, F, hi: g, list, from, k } = w, pool = list.filter((p) => p.el !== w.me.el || list.length < 4), far = [...pool].sort(() => Math.random() - .5);
    const stop = [far[0], far[1] || far[0], far[2] || far[0]], at = [90, 260, 430], LOCK = 640, ms = 820, R0 = 34 * k, R1 = 15 * k, prey = stop[2];
    let bit = false;
    const run = (t) => (t < LOCK ? 0 : 11 * Math.sin(part(t, LOCK, LOCK + 330) * Math.PI) - 4 * Math.sin(part(t, LOCK + 330, LOCK + 480) * Math.PI));
    return { ms, step(t, o) {
            let x = from.x, y = from.y;
            stop.forEach((p, i) => { const q = out(part(t, at[i], at[i] + 90), 3); x = mix(x, p.x, q); y = mix(y, p.y, q); });
            const close = inn(part(t, 560, LOCK), 2.4), q = o < 0 ? 0 : inn(part(o, 0, 420), 2), r = mix(mix(R0, R1, close), 3, q), al = part(t, 30, 110);
            if (t >= LOCK && !bit) {
                bit = true;
                S.move(prey.el, [{ transform: 'none' }, { transform: 'scale(.95, .9)', offset: .08 }, { transform: 'translateX(11px) rotate(2deg)', offset: .4 }, { transform: 'translateX(-4px) rotate(-1deg)', offset: .82 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
                shove(S, prey, { push: 6, far: 80, list: list.filter((p) => p !== prey).map((p) => p.el) });
                for (let i = 0; i < 20; i++) {
                    const a = rnd(0, TAU), z = rnd(70, 260);
                    F.spark(x + Math.cos(a) * R1, y + Math.sin(a) * R1, Math.cos(a) * z, Math.sin(a) * z, 'steel');
                }
            }
            x = mix(x + run(t), w.c.x, q);
            y = mix(y, w.c.y, q);
            if (q >= 1)
                return;
            const spin = (1 - close) * t / 420 + q * 4;
            for (const [lw, col, d] of ([[5, 'rgba(10, 7, 12, .55)', 1.5], [2.3, t >= LOCK ? '#ffcf6b' : '#e9dfc6', 0]])) {
                g.save();
                g.translate(x, y + d);
                g.rotate(spin);
                g.globalAlpha = al;
                g.strokeStyle = col;
                g.lineWidth = lw;
                g.lineCap = 'round';
                for (let i = 0; i < 4; i++) {
                    const a = i * Math.PI / 2;
                    g.beginPath();
                    g.arc(0, 0, r, a + .26, a + Math.PI / 2 - .26);
                    g.stroke();
                    g.beginPath();
                    g.moveTo(Math.cos(a) * r * 1.32, Math.sin(a) * r * 1.32);
                    g.lineTo(Math.cos(a) * r * mix(.92, .46, close), Math.sin(a) * r * mix(.92, .46, close));
                    g.stroke();
                }
                g.restore();
            }
            g.globalAlpha = 1;
        } };
};
export const hold = (w) => {
    const { S, F, hi: g, view: v, list } = w, big = list.filter((p) => p.el !== w.me.el && p.w > 60 && p.h > 34), p = (big.length ? big : list).sort((a, b) => Math.hypot(a.x - v.x, a.y - v.y) - Math.hypot(b.x - v.x, b.y - v.y))[0] || w.me, GRIP = [170, 290, 410, 530], ms = 760;
    const kf = [], T = ms + 420, JERK = 22;
    for (let i = 0; i <= T / JERK; i++) {
        const t = i * JERK, n = GRIP.filter((x) => t > x).length, a = t > GRIP[3] ? 0 : [9, 6.5, 4, 1.8][n] * part(t, 0, 90), s = i % 2 ? 1 : -1;
        kf.push({ offset: Math.min(1, t / T), transform: `translate(${(s * a * rnd(.6, 1)).toFixed(1)}px, ${(a * rnd(-.35, .35)).toFixed(1)}px) rotate(${(s * a * .28).toFixed(2)}deg) scale(${1 - .012 * n})` });
    }
    kf[kf.length - 1] = { offset: 1, transform: 'none' };
    const cor = [[p.l, p.t, 1, 1], [p.l + p.w, p.t + p.h, -1, -1], [p.l + p.w, p.t, -1, 1], [p.l, p.t + p.h, 1, -1]], hit = new Set();
    return { ms, begin() {
            S.move(p.el, kf, { duration: T, easing: 'linear' });
            S.move(p.el, [{ filter: 'none' }, { filter: 'none', offset: .28 }, { filter: 'saturate(.15) brightness(1.18)', offset: .5 }, { filter: 'saturate(.15) brightness(1.18)', offset: .74 }, { filter: 'none' }], { duration: T, easing: 'linear' });
        }, step(t, o) {
            cor.forEach(([x, y, sx, sy], i) => {
                const T0 = GRIP[i], q = inn(part(t, T0 - 150, T0), 2), z = o < 0 ? 0 : part(o, i * 70, 200 + i * 70);
                if (q <= 0 || z >= 1)
                    return;
                for (let j = 0; j < 5; j++) {
                    const d = mix(60 + j * 16, 2 + j * 4.6, q) + z * (14 + j * 7), L = mix(20, 17 - j * 2.2, q), al = (.95 - j * .16) * Math.min(1, q * 1.6) * (1 - z);
                    for (const [lw, col] of ([[4.6, `rgba(10, 8, 16, ${.45 * al})`], [2.1, `rgba(214, 206, 240, ${al})`]])) {
                        g.strokeStyle = col;
                        g.lineWidth = lw;
                        g.lineCap = g.lineJoin = 'round';
                        g.beginPath();
                        g.moveTo(x - sx * d * .7 + sx * L, y - sy * d * .7);
                        g.quadraticCurveTo(x - sx * d * .7, y - sy * d * .7, x - sx * d * .7, y - sy * d * .7 + sy * L);
                        g.stroke();
                    }
                }
                if (t >= T0 && !hit.has(i)) {
                    hit.add(i);
                    for (let j = 0; j < 7; j++)
                        F.puff('necro', x, y, -sx * rnd(10, 70), -sy * rnd(10, 70), 6, 13, .34, { a: .7 });
                    shove(S, { x, y }, { push: 3.5, far: 60, ms: 200, list: list.filter((q2) => q2 !== p).map((q2) => q2.el) });
                }
            });
        } };
};
export const guide = (w) => {
    const { S, F, hi: g, me, c, k } = w, TOUCH = 210, RUN = 640, ms = TOUCH + RUN - 40, lone = Math.hypot(c.x - me.x, c.y - me.y) < 90;
    const pts = [[me.x, me.y]];
    if (lone) {
        const b = 7;
        pts.push([me.x, me.t - b], [me.l + me.w + b, me.t - b], [me.l + me.w + b, me.t + me.h + b], [me.l - b, me.t + me.h + b], [me.l - b, c.y], [c.x, c.y]);
    }
    else {
        for (const p of walk(w, Math.max(1, Math.min(4, Math.round(Math.hypot(c.x - me.x, c.y - me.y) / 100))))) {
            const [lx, ly] = pts[pts.length - 1], sx = lx < p.x ? p.l - 4 : p.l + p.w + 4, sy = c.y > ly ? p.t + p.h + 4 : p.t - 4;
            pts.push([sx, ly], [sx, sy]);
        }
        pts.push([c.x, pts[pts.length - 1][1]], [c.x, c.y]);
    }
    const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), LEN = seg.reduce((a, b) => a + b, 0);
    const at = (d) => { let i = 0; while (i < seg.length - 1 && d > seg[i])
        d -= seg[i++]; const q = Math.min(1, d / (seg[i] || 1)); return [mix(pts[i][0], pts[i + 1][0], q), mix(pts[i][1], pts[i + 1][1], q)]; };
    const soft = (d) => { let x = 0, y = 0; for (let i = -3; i <= 3; i++) {
        const p = at(Math.max(0, Math.min(LEN, d + i * 4)));
        x += p[0];
        y += p[1];
    } return [x / 7, y / 7]; };
    let touched = false;
    return { ms, step(t, o) {
            if (t < TOUCH) {
                const q = out(part(t, 0, TOUCH), 1.6), x = mix(w.from.x, me.x, q), y = mix(w.from.y, me.y, q) - Math.sin(q * Math.PI) * 30;
                if (w.from.x === me.x && w.from.y === me.y)
                    return;
                F.light(g, x, y, 26 * k, .8, '255, 222, 150');
                g.fillStyle = '#fff8e4';
                g.beginPath();
                g.arc(x, y, 4 * k, 0, TAU);
                g.fill();
                return;
            }
            if (!touched) {
                touched = true;
                press(S, me.el, .45);
                warm(S, me.el);
                for (let i = 0; i < 12; i++) {
                    const a = rnd(0, TAU);
                    F.puff('rad', me.x, me.y, Math.cos(a) * rnd(20, 100), Math.sin(a) * rnd(20, 100), 5, 14, .4, { add: true, a: .8 });
                }
            }
            const h = both(part(t, TOUCH, TOUCH + RUN)) * LEN, b = o < 0 ? 0 : inn(part(o, 0, 430), 1.7) * LEN;
            if (b >= LEN)
                return;
            const n = Math.max(2, Math.ceil((h - b) / 5));
            for (const [lw, col] of ([[6.5, 'rgba(255, 208, 120, .2)'], [2.6, '#f6cf7e'], [1, '#fffaf0']])) {
                g.strokeStyle = col;
                g.lineWidth = lw * k;
                g.lineCap = g.lineJoin = 'round';
                g.beginPath();
                for (let i = 0; i <= n; i++) {
                    const [x, y] = soft(b + (h - b) * i / n);
                    g.lineTo(x, y);
                }
                g.stroke();
            }
            if (h < LEN) {
                const [x, y] = soft(h);
                F.light(g, x, y, 22 * k, .85, '255, 226, 160');
                g.fillStyle = '#ffffff';
                g.beginPath();
                g.arc(x, y, 3 * k, 0, TAU);
                g.fill();
                if (Math.random() < .5)
                    F.spark(x, y, rnd(-50, 50), rnd(-50, 30), 'gold', { r: rnd(.4, .9) });
            }
        } };
};
const SCHOOL = { abjuration: ['cold', '#a9d4ff'], conjuration: ['fey', '#8ff5cc'], divination: ['rad', '#ffe9a8'], enchantment: ['psy', '#ff9fdc'], evocation: ['fire', '#ffb066'], illusion: ['force', '#c4a4ff'], necromancy: ['necro', '#c0aad6'], transmutation: ['acid', '#cdea6a'] };
export const sense = (schoolOf) => (w) => {
    const { S, F, hi: g, me, view: v, list, k } = w, SPEED = Math.hypot(v.w, v.h) / 620;
    const hot = list.map((p) => { var _a, _b, _c; const id = p.el.dataset.spell || ((_c = (_b = (_a = p.el).querySelector) === null || _b === void 0 ? void 0 : _b.call(_a, '[data-spell]')) === null || _c === void 0 ? void 0 : _c.getAttribute('data-spell')) || '', s = id && SCHOOL[schoolOf(id)]; return s ? { p, s, at: 80 + Math.hypot(p.x - me.x, p.y - me.y) / SPEED, on: false } : null; }).filter((x) => !!x);
    return { ms: 940, begin() {
            S.move(me.el, [{ filter: 'none' }, { filter: 'brightness(1.5)', offset: .3 }, { filter: 'none' }], { duration: 420, easing: 'ease-out' });
            for (const p of list)
                if (p.el !== me.el) {
                    const d = Math.hypot(p.x - me.x, p.y - me.y);
                    S.move(p.el, [{ transform: 'none' }, { transform: 'translateY(-2.5px)', offset: .3 }, { transform: 'none' }], { duration: 240, delay: 80 + d / SPEED - 60, easing: 'ease-out' });
                }
        }, step(t, o) {
            const r = (t - 80) * SPEED;
            if (r > 0 && t < 760) {
                const al = .5 * (1 - part(t, 380, 760));
                for (let i = 0; i < 3; i++) {
                    g.strokeStyle = `rgba(226, 240, 255, ${al * (1 - i * .3)})`;
                    g.lineWidth = 2.4 - i * .7;
                    g.beginPath();
                    g.arc(me.x, me.y, Math.max(0, r - i * 9), 0, TAU);
                    g.stroke();
                }
            }
            for (const h of hot) {
                if (t < h.at)
                    continue;
                const { p, s } = h, a = part(t, h.at, h.at + 160) * (o < 0 ? 1 : 1 - part(o, 0, 260));
                if (!h.on) {
                    h.on = true;
                    for (let i = 0; i < 12; i++)
                        F.puff(s[0], rnd(p.l, p.l + p.w), rnd(p.t, p.t + p.h * .7), rnd(-14, 14), rnd(-90, -30), 10 * k, rnd(18, 28) * k, rnd(.5, .9), { add: true, a: .85 });
                }
                if (a <= 0)
                    continue;
                if (o < 0 && Math.random() < .5)
                    F.puff(s[0], rnd(p.l, p.l + p.w), p.t + rnd(0, 8), rnd(-10, 10), rnd(-70, -30), 8 * k, rnd(14, 22) * k, rnd(.4, .7), { add: true, a: .7 });
                g.strokeStyle = s[1];
                g.globalAlpha = a;
                g.lineWidth = 2;
                g.beginPath();
                g.roundRect(p.l + 1, p.t + 1, p.w - 2, p.h - 2, 9);
                g.stroke();
                g.globalAlpha = 1;
                if (o >= 0 && o < 140)
                    F.dot('s', rnd(p.l, p.l + p.w), rnd(p.t, p.t + p.h), 0, -30, { ramp: [[1, s[1]]], r: rnd(.9, 1.7), life: .56, drag: 5, to: { x: w.c.x, y: w.c.y, k: 60 }, len: .009 });
            }
        } };
};
