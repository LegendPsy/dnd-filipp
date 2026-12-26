// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/holds/first.js
import { part, mix, inn, out, both, rnd, clamp, press, warm, shove } from '../kit.js';
import { ghosts, tug, gather } from './world.js';
const TAU = Math.PI * 2;
const card = (p) => p.w > 60 && p.h > 30 && p.el.matches('.ft-card');
export function foe(w, far = 135) {
    const { me, view: v, list } = w, score = (p) => Math.abs(Math.hypot(p.x - me.x, p.y - me.y) - far) + Math.hypot(p.x - v.x, p.y - v.y) * .25;
    const all = list.filter((p) => p.el !== me.el);
    return (all.some(card) ? all.filter(card) : all).sort((a, b) => score(a) - score(b))[0] || me;
}
export function some(w, n) {
    const { me, view: v } = w, all = w.list.filter((p) => p.el !== me.el && card(p));
    const got = [];
    while (got.length < n && all.length) {
        const s = (p) => Math.min(120, ...got.map((q) => Math.hypot(p.x - q.x, p.y - q.y))) - Math.hypot(p.x - v.x, (p.y - v.t - v.h * .5) * .8) * .5;
        all.sort((a, b) => s(b) - s(a));
        got.push((all.shift()));
    }
    return got.length ? got : [me];
}
export function coat(g, path, coat) {
    g.lineCap = g.lineJoin = 'round';
    for (const [lw, col, dy] of coat) {
        g.save();
        if (dy)
            g.translate(dy * .5, dy);
        path();
        g.restore();
        g.lineWidth = lw;
        g.strokeStyle = col;
        g.stroke();
    }
}
export function round(p, q, d) {
    const a = q * TAU - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), n = .42, x = Math.sign(c) * Math.abs(c) ** n, y = Math.sign(s) * Math.abs(s) ** n, L = Math.hypot(x / p.w, y / p.h) || 1;
    return [p.x + x * (p.w / 2 + d), p.y + y * (p.h / 2 + d), x / p.w / L, y / p.h / L];
}
const others = (w, p) => w.list.filter((q) => q.el !== p.el).map((q) => q.el);
export const friends = (w) => {
    const { S, F, me, k } = w, near = w.list.filter((p) => p.el !== me.el && Math.hypot(p.x - me.x, p.y - me.y) < 240 * k), ms = 860;
    const dots = [];
    let got = false, away = false;
    return { ms, begin() {
            S.move(me.el, [{ transform: 'none' }, { transform: 'translateY(3px) rotate(-5deg) scale(1.03)', offset: .16 }, { transform: 'translateY(-1px) rotate(1deg) scale(1.04)', offset: .34 }, { transform: 'translateY(2px) rotate(4deg) scale(1.03)', offset: .54 }, { transform: 'scale(1.03)', offset: .78 }, { transform: 'none' }], { duration: ms + 160, easing: 'ease-in-out' });
            for (const p of near) {
                const dx = me.x - p.x, dy = me.y - p.y, d = Math.hypot(dx, dy) || 1, f = 15 * Math.exp(-d / 210), X = dx / d * f, Y = dy / d * f, r = clamp(dx / 60, -1, 1) * f * .42;
                const at = (q, z) => `translate(${(X * q).toFixed(1)}px, ${(Y * q).toFixed(1)}px) rotate(${(r * z).toFixed(1)}deg)`;
                S.move(p.el, [{ transform: 'none' }, { transform: at(1, 1), offset: .3 }, { transform: at(.8, .3), offset: .45 }, { transform: at(1.05, 1.1), offset: .6 }, { transform: at(.9, .5), offset: .8 }, { transform: at(1, .9) }], { duration: ms - d * .5, delay: 60 + d * .5, easing: 'ease-in-out', fill: 'forwards' });
            }
        }, step(t, o) {
            if (o < 0 && t > 60 && t < 640)
                for (let i = 0; i < 2; i++) {
                    const [x, y, nx, ny] = round(me, t / 520 + i * .5 + rnd(-.05, .05), rnd(0, 7)), s = rnd(50, 110);
                    dots.push(F.puff('psy', x, y, -ny * s + nx * 14, nx * s + ny * 14 - 16, 5 * k, rnd(9, 17) * k, rnd(.45, .8), { a: .62, drag: 1.4, add: true }));
                    if (Math.random() < .5)
                        dots.push(F.dot('s', x, y, -ny * s * 1.4, nx * s * 1.4 - 20, { ramp: [[.5, '#fff2fa'], [1, '#ff9fdc']], r: rnd(.7, 1.5), life: rnd(.5, .8), drag: 1.6, len: .01 }));
                }
            if (o >= 0 && !got) {
                got = true;
                gather(w, dots);
            }
            if (o > 60 && !away) {
                away = true;
                for (const p of near) {
                    const dx = me.x - p.x, dy = me.y - p.y, d = Math.hypot(dx, dy) || 1, f = 15 * Math.exp(-d / 210), m = (q) => `translate(${(dx / d * f * q).toFixed(1)}px, ${(dy / d * f * q).toFixed(1)}px)`;
                    S.move(p.el, [{ transform: m(1) }, { transform: m(-.75), offset: .4 }, { transform: m(.12), offset: .75 }, { transform: 'none' }], { duration: 400, easing: 'ease-out', fill: 'forwards' });
                }
            }
        } };
};
export const trueStrike = (w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 170), AIM = 620, ms = 860, X = p.x + p.w * .2, Y = p.y - p.h * .1, L = Math.hypot(X - me.x, Y - me.y), a0 = Math.atan2(Y - me.y, X - me.x);
    let hit = false;
    return { ms, begin() { press(S, me.el, .45); }, step(t, o) {
            const len = L * out(part(t, 20, 200), 2), wob = Math.sin(t / 58) * .34 * (1 - part(t, 60, AIM)) ** 1.6, a = a0 + wob, b = o < 0 ? 0 : inn(part(o, 0, 260), 1.6), still = part(t, AIM - 90, AIM);
            const from = [me.x, me.y], to = [me.x + Math.cos(a) * len, me.y + Math.sin(a) * len];
            const [x0, y0] = [mix(from[0], X, b), mix(from[1], Y, b)];
            if (b < 1) {
                coat(g, () => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(to[0], to[1]); }, [[4 * k, 'rgba(8, 6, 12, .32)', 2], [mix(1.1, 2.1, still) * k, still > .5 ? '#ffe2a0' : '#efe6d2']]);
                for (let i = 1; i < 7; i++) {
                    const z = i / 7;
                    if (z < b)
                        continue;
                    const x = mix(from[0], to[0], z), y = mix(from[1], to[1], z), h = (i % 2 ? 3 : 5) * k;
                    g.beginPath();
                    g.moveTo(x - Math.sin(a) * h, y + Math.cos(a) * h);
                    g.lineTo(x + Math.sin(a) * h, y - Math.cos(a) * h);
                    g.lineWidth = 1.2;
                    g.stroke();
                }
            }
            if (t >= AIM && !hit) {
                hit = true;
                S.move(p.el, [{ transform: 'none' }, { transform: `translate(${(Math.cos(a0) * 9).toFixed(1)}px, ${(Math.sin(a0) * 9).toFixed(1)}px) scale(.96)`, offset: .2 }, { transform: `translate(${(-Math.cos(a0) * 2).toFixed(1)}px, 0)`, offset: .6 }, { transform: 'none' }], { duration: 330, easing: 'ease-out' });
                for (let i = 0; i < 26; i++) {
                    const z = a0 + Math.PI + rnd(-1.1, 1.1), s = rnd(80, 380);
                    F.spark(X, Y, Math.cos(z) * s, Math.sin(z) * s, i % 3 ? 'gold' : 'steel', { fall: 260 });
                }
            }
            if (t >= AIM) {
                const [x, y, q] = w.pull(X, Y, o - 120);
                if (q >= 1)
                    return;
                const s = t - AIM;
                F.light(g, x, y, (26 + 30 * Math.exp(-s / 70)) * k, .85, '255, 226, 150');
                g.fillStyle = '#ffffff';
                g.beginPath();
                g.arc(x, y, (2.6 + 3 * Math.exp(-s / 60)) * k, 0, TAU);
                g.fill();
            }
        } };
};
const ROCK = ['#cdbfa9', '#7d7061', '#3b342d'];
function rock(g, x, y, r, rot) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.beginPath();
    [1, .82, 1.06, .78, .98, .86, 1.08].forEach((z, i) => { const a = i / 7 * TAU; g.lineTo(Math.cos(a) * r * z, Math.sin(a) * r * z); });
    g.closePath();
    g.fillStyle = ROCK[1];
    g.fill();
    g.strokeStyle = ROCK[2];
    g.lineWidth = 1.4;
    g.stroke();
    g.beginPath();
    g.moveTo(-r * .7, -r * .3);
    g.lineTo(0, -r * .8);
    g.lineTo(r * .65, -r * .35);
    g.lineTo(r * .1, r * .1);
    g.closePath();
    g.fillStyle = ROCK[0];
    g.fill();
    g.restore();
}
export const resistance = (w) => {
    const { S, F, hi: g, me, view: v, k } = w, side = me.x < v.x ? 1 : -1, AT = [190, 430, 670], ms = 900, edge = me.x + side * (me.w / 2 + 4);
    const stones = AT.map((at, i) => ({ at, y: me.y + [-.2, .22, 0][i] * me.h, y0: me.y - [130, -90, 150][i] * k, r: [10, 11, 14][i] * k, back: [70, 170, 330][i], hit: false }));
    return { ms, step(t, o) {
            const n = stones.filter((s) => t >= s.at).length, al = (n / 3) * (o < 0 ? 1 : 1 - part(o, 60, 330));
            if (al > 0) {
                g.beginPath();
                g.roundRect(me.l - 1, me.t - 1, me.w + 2, me.h + 2, 10);
                g.lineWidth = (1 + n * 1.3) * k;
                g.strokeStyle = `rgba(228, 214, 186, ${al})`;
                g.stroke();
            }
            stones.forEach((s, i) => {
                const q = part(t, s.at - 190, s.at);
                if (q <= 0)
                    return;
                if (q < 1) {
                    rock(g, mix(edge + side * 230 * k, edge + side * s.r, q), mix(s.y0, s.y, q), s.r, t / 60);
                    return;
                }
                if (!s.hit) {
                    s.hit = true;
                    const f = [17, 8, 1.5][i];
                    S.move(me.el, [{ transform: 'none' }, { transform: `translateX(${-side * f}px) rotate(${-side * f * .28}deg)`, offset: .2 }, { transform: `translateX(${side * f * .2}px)`, offset: .7 }, { transform: 'none' }], { duration: 230, easing: 'ease-out' });
                    for (let j = 0; j < 8 + i * 9; j++) {
                        const z = rnd(-1.2, 1.2), u = rnd(60, 160 + i * 130);
                        F.spark(edge, s.y, side * Math.cos(z) * u, Math.sin(z) * u, i === 2 ? 'steel' : 'paper');
                    }
                    if (i === 2) {
                        shove(S, { x: edge, y: s.y }, { push: 6, far: 110, list: others(w, me) });
                        for (let j = 0; j < 7; j++)
                            F.shard(edge + side * 4, s.y, side * rnd(80, 340), rnd(-220, 160), rnd(3, 6) * k, ROCK);
                    }
                }
                if (i === 2)
                    return;
                const z = (t - s.at) / 1000, X = edge + side * (s.r + s.back * z * 1.6), Y = s.y - 150 * z + 900 * z * z, r = s.r * (1 - part(z, .26, .44));
                if (r > .5)
                    rock(g, X, Y, r, 3 + z * 9 * side);
            });
            if (o >= 0 && o < 200)
                for (let i = 0; i < 2; i++) {
                    const [x, y] = round(me, Math.random(), 0);
                    F.dot('s', x, y, 0, 0, { ramp: [[.5, '#fffaf0'], [1, '#e4d6ba']], r: rnd(.8, 1.6), life: .52, drag: 5, to: { x: w.c.x, y: w.c.y, k: 60 }, len: .009 });
                }
        } };
};
export const bane = (w) => {
    const { S, F, hi: g, me, k } = w, FLY = 250, ms = 880;
    const RUST = ['#c9793a', '#a4552a', '#e0a060'];
    const prey = some(w, 3).map((p, i) => {
        const sx = p.x > me.x ? -1 : 1, X = p.x + sx * p.w * .42, Y = p.t + p.h * .9, at = 30 + i * 110;
        const spots = Array.from({ length: 34 }, () => { const u = Math.random() ** 1.3, a = rnd(0, Math.PI / 2); return { x: X - sx * Math.cos(a) * u * p.w * .66, y: Y - Math.sin(a) * u * p.h * .86, u, r: rnd(4, 9) * (1.2 - u * .7) * k, c: RUST[(Math.random() * 3) | 0], off: rnd(0, 120), gone: false }; });
        return { p, X, Y, sx, at, spots, hit: false };
    });
    let freed = false;
    return { ms, begin() { press(S, me.el, .5); }, step(t, o) {
            for (const b of prey) {
                const q = part(t, b.at, b.at + FLY), { p } = b;
                if (q <= 0)
                    continue;
                if (q < 1) {
                    const x = mix(me.x, b.X, q), y = mix(me.y, b.Y, q) - Math.sin(q * Math.PI) * 74 * k;
                    for (let i = 0; i < 6; i++) {
                        const a = i * 1.05 + t / 70;
                        g.fillStyle = RUST[i % 3];
                        g.beginPath();
                        g.arc(x + Math.cos(a) * 4 * k, y + Math.sin(a) * 3.4 * k, (5.4 - i * .4) * k, 0, TAU);
                        g.fill();
                    }
                    if (Math.random() < .7)
                        F.shard(x, y, rnd(-30, 30), rnd(-20, 40), rnd(1, 2.2), [RUST[0], RUST[1], ''], { vz: 0, fall: 300, life: .4 });
                    continue;
                }
                const s = t - b.at - FLY;
                if (!b.hit) {
                    b.hit = true;
                    const D = ms - b.at - FLY + 120, orig = `${b.sx > 0 ? 6 : 94}% 8%`, r = (d) => `rotate(${(b.sx * d).toFixed(1)}deg)`;
                    S.move(p.el, [{ transform: 'none', transformOrigin: orig }, { transform: 'scale(.97, .93)', transformOrigin: orig, offset: .1 }, { transform: r(.8), transformOrigin: orig, offset: .3 }, { transform: r(9), transformOrigin: orig, offset: .52 }, { transform: r(4.5), transformOrigin: orig, offset: .7 }, { transform: r(7.6), transformOrigin: orig, offset: .86 }, { transform: r(6.4), transformOrigin: orig }], { duration: D, easing: 'ease-in-out', fill: 'forwards' });
                    for (let i = 0; i < 12; i++)
                        F.shard(b.X, b.Y, rnd(-150, 150), rnd(-190, 40), rnd(1.6, 3.6), RUST, { life: rnd(.4, .7) });
                }
                if (o >= 0 && !freed) {
                    freed = true;
                    for (const x of prey) {
                        const orig = `${x.sx > 0 ? 6 : 94}% 8%`;
                        S.move(x.p.el, [{ transform: `rotate(${x.sx * 6.4}deg)`, transformOrigin: orig }, { transform: `rotate(${-x.sx * 1.6}deg)`, transformOrigin: orig, offset: .6 }, { transform: 'none', transformOrigin: orig }], { duration: 340, easing: 'ease-out', fill: 'forwards' });
                    }
                }
                const m = new DOMMatrixReadOnly(getComputedStyle(p.el).transform), ox = p.l + p.w * (b.sx > 0 ? .06 : .94), oy = p.t + p.h * .08;
                g.save();
                g.translate(ox, oy);
                g.transform(m.a, m.b, m.c, m.d, m.e, m.f);
                g.translate(-ox, -oy);
                g.beginPath();
                g.roundRect(p.l, p.t, p.w, p.h, 9);
                g.clip();
                for (const z of b.spots) {
                    const r = z.r * out(part(s, z.u * 330, z.u * 330 + 130), 2);
                    if (r <= 0 || z.gone)
                        continue;
                    if (o >= z.off) {
                        z.gone = true;
                        F.dot('h', z.x, z.y, rnd(-50, 50), rnd(-60, 20), { pts: [-z.r * .5, 0, 0, -z.r * .4, z.r * .55, 0, 0, z.r * .35], c: [RUST[0], RUST[1], ''], life: .58, drag: 5, spin: rnd(-10, 10), to: { x: w.c.x, y: w.c.y, k: 65 } });
                        continue;
                    }
                    g.fillStyle = z.c;
                    g.globalAlpha = .72;
                    g.beginPath();
                    for (let i = 0; i < 7; i++) {
                        const a = i / 7 * TAU, R = r * (.72 + .4 * Math.abs(Math.sin(i * 2.7 + z.off)));
                        g.lineTo(z.x + Math.cos(a) * R, z.y + Math.sin(a) * R);
                    }
                    g.closePath();
                    g.fill();
                }
                g.restore();
                g.globalAlpha = 1;
                if (o < 0 && Math.random() < .22) {
                    const z = b.spots[(Math.random() * b.spots.length) | 0];
                    F.shard(z.x, p.t + p.h, rnd(-14, 14), 20, rnd(1.4, 3), RUST, { vz: 0, fall: 460, life: .5 });
                }
            }
        } };
};
export const retreat = (w) => {
    const { S, F, me, view: v, list, k } = w, side = me.x < v.x ? -1 : 1, GO = 130, GONE = 300, IN = 380, STOP = 640, ms = 700;
    const away = side < 0 ? -(me.l + me.w - v.l) - 10 : v.l + v.w - me.l + 10, back = side < 0 ? v.l + v.w - me.l + 10 : -(me.l + me.w - v.l) - 10;
    const at = (t) => (t < GO ? -side * 10 * both(part(t, 0, GO)) : t < GONE ? mix(-side * 10, away, inn(part(t, GO, GONE), 1.9)) : t < IN ? NaN : mix(back, 0, out(part(t, IN, STOP), 2.4)));
    let copies = [];
    let show = () => { }, home = false, off = false;
    const hit = new Set();
    return { ms, begin() { copies = ghosts(w, me, 4).map((n, i) => ({ n, lag: i * 20 })); show = S.hide(me.el); }, step(t) {
            if (home)
                return;
            for (const { n, lag } of copies) {
                const x = at(t - lag), z = at(t - lag - 14), run = Number.isNaN(x) || Number.isNaN(z) ? 0 : x - z, st = clamp(Math.abs(run) / 120, 0, .32), crouch = t < GO ? both(part(t, 0, GO)) : 0, skid = part(t, IN + 90, STOP - 60) * (1 - part(t, STOP - 60, STOP));
                if (Number.isNaN(x) || (lag && Math.abs(run) < 2)) {
                    n.style.opacity = '0';
                    continue;
                }
                n.style.opacity = lag ? String(.42 - lag / 200) : '1';
                const l = Math.max(0, v.l - (me.l + x)), r = Math.max(0, me.l + me.w + x - (v.l + v.w));
                n.style.clipPath = l || r ? `inset(-20px ${r.toFixed(1)}px -20px ${l.toFixed(1)}px)` : 'none';
                n.style.transform = `translateX(${x.toFixed(1)}px) rotate(${(side * -7 * crouch - side * 9 * skid).toFixed(1)}deg) scale(${(1 + st - .1 * crouch).toFixed(3)}, ${(1 - st * .5 - .08 * crouch).toFixed(3)})`;
            }
            const x = at(t);
            if (!Number.isNaN(x) && t > GO) {
                const X = me.x + x, low = me.t + me.h, sp = Math.abs(x - at(t - 14)) || 0;
                if (sp > 1.5 && X > v.l - 20 && X < v.l + v.w + 20)
                    for (let i = 0; i < 4; i++)
                        F.puff('dust', X - side * rnd(-.5, .5) * me.w, low - rnd(0, 6), -side * rnd(20, 130), rnd(-70, 8), 7 * k, rnd(16, 30) * k, rnd(.4, .8), { a: .95 });
                for (const p of list) {
                    const key = p.el.className + p.l + '|' + p.t + (t > IN);
                    if (p.el === me.el || hit.has(key) || Math.abs(p.y - me.y) > me.h * .5 + p.h * .5 + 26 || Math.abs(p.x - X) > 46 || sp < 5)
                        continue;
                    hit.add(key);
                    tug(S, p.el, side * 9, (p.y - me.y) * .06, 300, side * 2);
                }
            }
            if (t > GO && !off) {
                off = true;
                for (let i = 0; i < 22; i++)
                    F.puff('dust', me.x - side * me.w * .3, me.t + me.h, -side * rnd(20, 260), rnd(-120, 20), 8 * k, rnd(20, 36) * k, rnd(.45, .9), { a: 1 });
            }
            if (t >= STOP) {
                home = true;
                for (const c of copies)
                    c.n.remove();
                show();
                S.move(me.el, [{ transform: `rotate(${-side * 5}deg)` }, { transform: `translateX(${side * 3}px) rotate(${side * 2}deg)`, offset: .45 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
            }
        } };
};
export const ward = (w) => {
    const { S, F, hi: g, me, k } = w, POUR = 420, AT = [470, 600, 730], ms = 940, GAP = 10 * k;
    const grains = Array.from({ length: 170 }, (_, i) => { const q = i / 170, [x, y] = round(me, q, GAP + rnd(-2.2, 2.2)); return { x, y, at: 20 + q * POUR + rnd(0, 26), r: rnd(.8, 2) * k, off: rnd(0, 150), hot: 0 }; });
    const claws = AT.map((at, i) => { const q = [.12, .62, .87][i] + rnd(-.03, .03), [x, y, nx, ny] = round(me, q, GAP); return { at, x, y, nx, ny, hit: false }; });
    return { ms, begin() { press(S, me.el, .4); }, step(t, o) {
            if (t < POUR + 20) {
                const [x, y] = round(me, part(t, 20, 20 + POUR), GAP);
                for (let i = 0; i < 3; i++)
                    F.dot('d', x + rnd(-3, 3), y - 26 * k + rnd(-4, 4), rnd(-12, 12), rnd(120, 200), { r: rnd(.7, 1.6), c: ['#ffffff', '#b9c4d6'], life: .15, drag: 0 });
            }
            for (const c of claws) {
                const s = t - c.at;
                if (s < -150 || s > 260)
                    continue;
                const q = inn(part(s, -150, 0), 1.7), al = s < 0 ? part(s, -150, -90) : 1 - part(s, 60, 260), kick = s > 0 ? out(part(s, 0, 200), 2) * 26 : 0;
                for (let j = -1; j <= 1; j++) {
                    const px = -c.ny, py = c.nx, d = mix(84, 1, q) + kick, L = (30 - Math.abs(j) * 5) * k, bx = c.x + c.nx * d + px * (j * 11 + 5) * k, by = c.y + c.ny * d + py * (j * 11 + 5) * k, tx = bx + c.nx * L + px * 9 * k, ty = by + c.ny * L + py * 9 * k;
                    const path = () => { g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(mix(bx, tx, .4) + px * 7, mix(by, ty, .4) + py * 7, tx + px * 3, ty + py * 3); g.quadraticCurveTo(mix(bx, tx, .5) - px * 2, mix(by, ty, .5) - py * 2, bx, by); };
                    g.globalAlpha = al;
                    path();
                    g.fillStyle = '#d9c4f2';
                    g.fill();
                    g.strokeStyle = '#4a3468';
                    g.lineWidth = 1.3;
                    g.stroke();
                    g.globalAlpha = 1;
                }
                if (s >= 0 && !c.hit) {
                    c.hit = true;
                    for (const p of grains)
                        if (Math.hypot(p.x - c.x, p.y - c.y) < 40 * k)
                            p.hot = t;
                    for (let i = 0; i < 20; i++) {
                        const a = Math.atan2(c.ny, c.nx) + rnd(-1.2, 1.2), z = rnd(80, 330);
                        F.spark(c.x, c.y, Math.cos(a) * z, Math.sin(a) * z, 'rad', { fall: 200 });
                    }
                    for (let i = 0; i < 6; i++)
                        F.puff('rad', c.x + rnd(-14, 14), c.y + rnd(-10, 10), c.nx * rnd(10, 60), c.ny * rnd(10, 60), 8, 20, .34, { add: true, a: .9 });
                    S.move(me.el, [{ transform: 'none' }, { transform: `translate(${(-c.nx * 2.5).toFixed(1)}px, ${(-c.ny * 2.5).toFixed(1)}px)`, offset: .3 }, { transform: 'none' }], { duration: 160, easing: 'ease-out' });
                }
            }
            for (const p of grains) {
                if (t < p.at)
                    continue;
                const [x, y, q] = w.pull(p.x, p.y, o - p.off * .5);
                if (q >= .98)
                    continue;
                const hot = p.hot ? 1 - part(t, p.hot, p.hot + 240) : 0;
                g.fillStyle = hot > .05 ? '#fffbe8' : '#dfe6f0';
                g.beginPath();
                g.arc(x, y, p.r * (1 + hot * .9), 0, TAU);
                g.fill();
                g.strokeStyle = 'rgba(16, 14, 24, .4)';
                g.lineWidth = .6;
                g.stroke();
            }
        } };
};
export const image = (w) => {
    const { S, F, hi: g, me, view: v, c, k } = w, DRAW = 430, ms = 1040, R = 56 * k, side = me.x < v.x ? 1 : -1;
    const X = clamp(me.x + side * 74 * k, v.l + 76 * k, v.l + v.w - 76 * k), Y = clamp(me.y - 104 * k, v.t + 66 * k, v.t + v.h - 80 * k);
    const UP = new Path2D('M3 -4 C12 -34 34 -56 56 -50 C68 -46 62 -20 48 -6 C36 4 16 4 3 2 Z'), LOW = new Path2D('M3 2 C18 4 38 8 42 24 C45 42 30 54 20 44 C12 36 6 18 3 6 Z'), VEIN = new Path2D('M5 -4 C18 -18 32 -34 48 -42 M6 -2 C22 -10 38 -16 54 -22 M7 0 C20 0 34 -2 46 -6 M6 6 C16 14 26 26 30 40 M6 5 C18 10 30 16 38 26');
    return { ms, begin() { press(S, me.el, .4); }, step(t, o) {
            const line = part(t, 40, DRAW), full = part(t, DRAW - 80, DRAW + 130), fly = part(t, DRAW + 40, ms), q = o < 0 ? 0 : inn(part(o, 0, 420), 1.8);
            if (q >= 1)
                return;
            const x0 = X + Math.sin(fly * 5) * 62 * k * side * fly, y0 = Y + Math.sin(fly * 8) * 16 * k + fly * 46 * k, x = mix(x0, c.x, q), y = mix(y0, c.y, q), s = R / 60 * mix(1, .16, q), beat = t < DRAW + 40 ? 1 : .22 + .78 * Math.abs(Math.cos((t - DRAW - 40) / 74)), rot = Math.cos(fly * 5) * .26 * side * fly;
            if (line < 1) {
                const a = line * TAU, px = x + Math.cos(a * 2) * R * .7, py = y - Math.sin(a) * R * .6;
                coat(g, () => { g.beginPath(); g.moveTo(me.x, me.y); g.quadraticCurveTo(mix(me.x, px, .5), mix(me.y, py, .5) - 20, px, py); }, [[5 * k, 'rgba(190, 210, 255, .16)'], [1.3, 'rgba(236, 244, 255, .75)']]);
                F.light(g, px, py, 18 * k, .8, '220, 232, 255');
            }
            g.save();
            g.translate(x, y);
            g.rotate(rot);
            g.scale(s, s);
            g.lineJoin = g.lineCap = 'round';
            for (const m of [-1, 1]) {
                g.save();
                g.scale(m * beat, 1);
                for (const [p, a, b] of ([[LOW, '#ffd36e', '#e0568f'], [UP, '#ffb04d', '#7a5be0']])) {
                    if (full > 0) {
                        const l = g.createRadialGradient(4, 0, 4, 8, -8, 66);
                        l.addColorStop(0, '#fff3cf');
                        l.addColorStop(.45, a);
                        l.addColorStop(1, b);
                        g.globalAlpha = full * .94;
                        g.fillStyle = l;
                        g.fill(p);
                        g.globalAlpha = 1;
                    }
                    g.setLineDash([line * 210, 400]);
                    g.strokeStyle = full > .5 ? '#3b2350' : '#eef4ff';
                    g.lineWidth = full > .5 ? 2.6 : 2;
                    g.stroke(p);
                    g.setLineDash([]);
                }
                if (full > 0) {
                    g.globalAlpha = full * .7;
                    g.strokeStyle = '#3b2350';
                    g.lineWidth = 1.2;
                    g.stroke(VEIN);
                    g.globalAlpha = full;
                    g.fillStyle = '#fffaf0';
                    for (const [dx, dy, r] of [[52, -42, 2.6], [57, -32, 2], [32, 42, 2.2]]) {
                        g.beginPath();
                        g.arc(dx, dy, r, 0, TAU);
                        g.fill();
                    }
                    g.globalAlpha = 1;
                }
                g.restore();
            }
            if (full > 0) {
                g.globalAlpha = full;
                g.fillStyle = '#3b2350';
                g.beginPath();
                g.ellipse(0, 4, 3.6, 21, 0, 0, TAU);
                g.fill();
                g.strokeStyle = '#3b2350';
                g.lineWidth = 1.6;
                g.beginPath();
                g.moveTo(-1, -16);
                g.quadraticCurveTo(-6, -32, -15, -36);
                g.moveTo(1, -16);
                g.quadraticCurveTo(6, -32, 15, -36);
                g.stroke();
            }
            g.restore();
            g.globalAlpha = 1;
            if (o < 0 && full > .5 && Math.random() < .45)
                F.dot('s', x + rnd(-30, 30), y + rnd(-10, 26), rnd(-14, 14), rnd(14, 50), { ramp: [[.5, '#ffffff'], [1, '#ffcf8a']], r: rnd(.5, 1.1), life: rnd(.3, .6), drag: 1, len: .004 });
        } };
};
export const hex = (w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w), X = p.w * .27, Y = p.h * .27, ms = 780;
    const P = [[me.x, me.y], [p.x - X, p.y - Y], [p.x + X, p.y + Y], [p.x + X, p.y - Y], [p.x - X, p.y + Y], [w.c.x, w.c.y]];
    const HEAD = [20, 200, 310, 380, 490], TAIL = [300, 440], seen = new Set();
    const at = (u) => { const i = Math.min(4, Math.floor(u)), f = u - i, a = P[i], b = P[i + 1], up = i === 0 ? -60 * k : i === 4 ? -34 * k : 0; return [mix(a[0], b[0], f), mix(a[1], b[1], f) + Math.sin(f * Math.PI) * up]; };
    const head = (t, o) => { if (o >= 0)
        return 4 + inn(part(o, 0, 240), 1.4); let u = 0; for (let i = 0; i < 4; i++)
        u += both(part(t, HEAD[i], HEAD[i + 1])); return u; };
    const tail = (t, o) => (o < 0 ? inn(part(t, TAIL[0], TAIL[1]), 1.5) : 1 + 4 * inn(part(o, 60, 460), 1.4));
    return { ms, begin() { press(S, me.el, .4); }, step(t, o) {
            const h = head(t, o), b = tail(t, o);
            if (b >= 4.98)
                return;
            const tight = part(t, 500, 580);
            for (let i = 0; i < 5; i++) {
                if (i === 2 || h <= i || b >= i + 1)
                    continue;
                const u0 = Math.max(i, b), u1 = Math.min(i + 1, h), sag = i === 1 || i === 3 ? (1 - tight) * 7 : 0;
                coat(g, () => { g.beginPath(); for (let j = 0; j <= 16; j++) {
                    const z = mix(u0, u1, j / 16), [x, y] = at(z);
                    g.lineTo(x, y + Math.sin((z - i) * Math.PI) * sag);
                } }, [[5.4 * k, 'rgba(10, 6, 16, .4)', 2.5], [3.8 * k, '#5b3a86'], [2.3 * k, '#c79cf2'], [.8, '#f3e6ff', -.5]]);
            }
            for (let i = 1; i < 5; i++)
                if (h >= i && !seen.has(i)) {
                    seen.add(i);
                    const [x, y] = P[i], s = i % 2 ? 1 : -1;
                    tug(S, p.el, s * 5, 3, 150, s * 1.6);
                    for (let j = 0; j < 8; j++)
                        F.puff('necro', x, y, rnd(-50, 50), rnd(-60, 20), 4, rnd(8, 14), rnd(.3, .5), { a: .8 });
                }
            if (tight > 0 && !seen.has('t')) {
                seen.add('t');
                S.move(p.el, [{ transform: 'none' }, { transform: 'scale(.86, .82) rotate(-2.5deg)', offset: .22 }, { transform: 'scale(.93, .9) rotate(-2deg)', offset: .4 }, { transform: 'scale(.92, .89) rotate(-2.4deg)', offset: .72 }, { transform: 'none' }], { duration: 560, easing: 'ease-out' });
                shove(S, p, { push: -4, far: 90, list: others(w, p) });
                for (let j = 0; j < 14; j++) {
                    const a = rnd(0, TAU);
                    F.puff('necro', p.x + Math.cos(a) * p.w * .3, p.y + Math.sin(a) * p.h * .3, Math.cos(a) * rnd(20, 90), Math.sin(a) * rnd(20, 90), 5, 14, .45, { a: .75 });
                }
            }
            if (h < 4.98 && !(h > 2 && h < 3)) {
                const [x, y] = at(h), [x0, y0] = at(Math.max(0, h - .04)), a = h === 4 ? 2.4 : Math.atan2(y - y0, x - x0), L = 25 * k;
                g.save();
                g.translate(x, y);
                g.rotate(a);
                g.beginPath();
                g.moveTo(5, 0);
                g.lineTo(-L * .8, -2.5 * k);
                g.quadraticCurveTo(-L * 1.1, 0, -L * .8, 2.5 * k);
                g.closePath();
                g.fillStyle = '#eef2fa';
                g.fill();
                g.strokeStyle = '#3a3448';
                g.lineWidth = 1;
                g.stroke();
                g.beginPath();
                g.ellipse(-L * .82, 0, 3 * k, .9 * k, 0, 0, TAU);
                g.fillStyle = '#3a3448';
                g.fill();
                g.restore();
            }
        } };
};
export const faith = (w) => {
    const { S, F, hi: g, me, view: v, k } = w, N = 6, ms = 880, SNAP = (i) => 150 + i * 62, STONE = 690, IN = 5 * k, OUT = 16 * k, order = [0, 3, 1, 4, 2, 5];
    const seen = new Set(), side = me.x < v.x ? 1 : -1, [hx, hy] = round(me, side > 0 ? .13 : .87, OUT);
    return { ms, begin() { press(S, me.el, .35); }, step(t, o) {
            order.forEach((n, i) => {
                const at = SNAP(i), q = part(t, at - 150, at);
                if (q <= 0)
                    return;
                const d = mix(74 * k, 0, inn(q, 2)) + (q >= 1 ? Math.sin(part(t, at, at + 110) * Math.PI) * 3 : 0), a = Math.min(1, q * 2), mid = (n + .5) / N, [, , nx, ny] = round(me, mid, 0), hot = Math.max(1 - part(t, at, at + 200), t > STONE && Math.hypot(...[0, 1].map((z) => round(me, mid, OUT)[z] - [hx, hy][z])) < 70 * k ? 1 - part(t, STONE, STONE + 220) : 0) * (q >= 1 ? 1 : 0);
                const pts = [];
                for (let j = 0; j <= 12; j++) {
                    const [x, y] = round(me, (n + .04 + .92 * j / 12) / N, OUT);
                    pts.push([x, y]);
                }
                for (let j = 12; j >= 0; j--) {
                    const [x, y] = round(me, (n + .07 + .86 * j / 12) / N, IN);
                    pts.push([x, y]);
                }
                let far = 0;
                const all = pts.map(([x, y]) => { const [X, Y, z] = w.pull(x + nx * d, y + ny * d, o - i * 26); far = z; return [X, Y]; });
                if (far >= .98)
                    return;
                const path = () => { g.beginPath(); all.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); };
                g.save();
                g.translate(1, 3);
                path();
                g.fillStyle = `rgba(8, 6, 12, ${.3 * a})`;
                g.fill();
                g.restore();
                path();
                g.fillStyle = `rgba(${hot > .4 ? '255, 250, 226' : '250, 214, 132'}, ${(.6 + .4 * hot) * a})`;
                g.fill();
                g.strokeStyle = `rgba(122, 80, 26, ${.85 * a})`;
                g.lineWidth = 1.3;
                g.stroke();
                g.beginPath();
                all.slice(1, 12).forEach(([x, y]) => g.lineTo(x, y));
                g.strokeStyle = `rgba(255, 252, 238, ${a})`;
                g.lineWidth = 1.6;
                g.stroke();
                if (q >= 1 && !seen.has(n)) {
                    seen.add(n);
                    const [x, y] = round(me, mid, OUT);
                    S.move(me.el, [{ transform: 'none' }, { transform: `translate(${(-nx * 3).toFixed(1)}px, ${(-ny * 3).toFixed(1)}px) scale(.985)`, offset: .3 }, { transform: 'none' }], { duration: 130, easing: 'ease-out' });
                    for (let j = 0; j < 7; j++) {
                        const z = Math.atan2(ny, nx) + rnd(-1.3, 1.3), s = rnd(50, 190);
                        F.spark(x, y, Math.cos(z) * s, Math.sin(z) * s, 'rad', { fall: 120 });
                    }
                }
            });
            const q = part(t, STONE - 170, STONE), X0 = hx + side * 150 * k, Y0 = hy - 130 * k, r = 9 * k;
            if (q > 0 && q < 1)
                rock(g, mix(X0, hx, q), mix(Y0, hy, q), r, t / 55);
            if (q >= 1) {
                if (!seen.has('hit')) {
                    seen.add('hit');
                    shove(S, { x: hx, y: hy }, { push: 4, far: 90, list: others(w, me) });
                    for (let i = 0; i < 22; i++) {
                        const z = Math.atan2(-1, side) + rnd(-1.3, 1.3), s = rnd(90, 360);
                        F.spark(hx, hy, Math.cos(z) * s, Math.sin(z) * s, 'rad');
                    }
                }
                const z = (t - STONE) / 1000, R = r * (1 - part(z, .3, .5));
                if (R > .5)
                    rock(g, hx + side * 260 * z, hy - 330 * z + 1100 * z * z, R, z * 14);
            }
        } };
};
export const favor = (w) => {
    const { S, F, hi: g, me, view: v, k } = w, HONE = 380, CUT = 520, ms = 820, side = me.x < v.x ? 1 : -1, y0 = me.t + me.h, R = Math.max(me.w * .5, 40) + 66 * k;
    let show = () => { }, cut = false, home = false;
    let n;
    const A0 = side > 0 ? -1.75 : Math.PI + 1.75, A1 = side > 0 ? .85 : Math.PI - .85;
    return { ms, begin() { n = ghosts(w, me)[0]; show = S.hide(me.el); }, step(t, o) {
            const run = both(part(t, 20, HONE)), al = 1 - part(o, 0, 240), back = part(t, HONE, CUT - 60), sw = inn(part(t, CUT - 60, CUT + 60), 1.6), ret = both(part(t, CUT + 130, CUT + 300));
            const rot = (-side * 24 * out(back) + side * 62 * sw) * (1 - ret), dx = (-side * 12 * back + side * 40 * sw) * (1 - ret), shake = t < HONE && run > 0 ? rnd(-1, 1) : 0;
            if (n && !home) {
                n.style.transform = `translate(${(dx + shake).toFixed(1)}px, ${(shake * .6 - 8 * sw * (1 - ret)).toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`;
                if (ret >= 1) {
                    home = true;
                    n.remove();
                    show();
                    press(S, me.el, .3);
                }
            }
            if (run > 0 && al > 0) {
                g.save();
                g.translate(me.x + dx + shake, me.y);
                g.rotate(rot * Math.PI / 180);
                const x0 = -me.w / 2 + 6, L = (me.w - 12) * run, y = me.h / 2 - 1;
                g.globalAlpha = al;
                coat(g, () => { g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + L, y); }, [[9 * k, 'rgba(255, 214, 120, .3)'], [4.4 * k, '#ffdb84'], [1.8 * k, '#ffffff']]);
                g.restore();
                g.globalAlpha = 1;
                if (run < 1) {
                    const x = me.l + 6 + L;
                    F.light(g, x, y0, 30 * k, .9, '255, 236, 180');
                    for (let i = 0; i < 4; i++)
                        F.spark(x, y0, rnd(60, 340), rnd(-240, 60), i ? 'rad' : 'steel', { fall: 500, len: .03 });
                }
            }
            if (t > CUT - 50) {
                const h = out(part(t, CUT - 50, CUT + 70), 1.5), b = inn(part(t, CUT + 60, CUT + 330), 1.4), pts = [], inner = [];
                if (b >= 1)
                    return;
                for (let i = 0; i <= 30; i++) {
                    const z = mix(b, h, i / 30), a = mix(A0, A1, z), W = Math.sin(i / 30 * Math.PI) ** .7 * 19 * k * (1 - b * .7);
                    pts.push([me.x + side * 14 + Math.cos(a) * R, me.y + Math.sin(a) * R * .84]);
                    inner.push([me.x + side * 14 + Math.cos(a) * (R - W), me.y + Math.sin(a) * (R - W) * .84]);
                }
                const path = (l) => { g.beginPath(); l.forEach(([x, y]) => g.lineTo(x, y)); };
                path([...pts, ...inner.reverse()]);
                g.closePath();
                g.fillStyle = 'rgba(255, 222, 140, .82)';
                g.fill();
                path(pts);
                g.strokeStyle = '#ffffff';
                g.lineWidth = 2.6 * k * (1 - b * .6);
                g.lineCap = 'round';
                g.stroke();
                if (!cut) {
                    cut = true;
                    for (const p of w.list) {
                        const X = p.x - me.x, d = Math.hypot(X, p.y - me.y);
                        if (p.el !== me.el && d < R + 50 && X * side > -20)
                            tug(S, p.el, side * 11, (p.y - me.y) * .08 + 4, 330, side * 3);
                    }
                    for (let i = 0; i < 34; i++) {
                        const a = mix(A0, A1, Math.random()), s = rnd(60, 260);
                        F.spark(me.x + side * 14 + Math.cos(a) * R, me.y + Math.sin(a) * R * .84, -Math.sin(a) * s * side + Math.cos(a) * 60, Math.cos(a) * s * side + Math.sin(a) * 60, 'rad', { fall: 200 });
                    }
                }
            }
            if (o >= 0 && o < 180)
                for (let i = 0; i < 2; i++)
                    F.dot('s', rnd(me.l, me.l + me.w), y0, 0, 0, { ramp: [[.5, '#ffffff'], [1, '#ffdb84']], r: rnd(.9, 1.8), life: .52, drag: 5, to: { x: w.c.x, y: w.c.y, k: 60 }, len: .009 });
        } };
};
export const heroism = (w) => {
    const { S, F, hi: g, me, list, k } = w, AT = [40, 330, 620], F0 = [.55, .85, 1.3], ms = 900, seen = new Set();
    return { ms, step(t, o) {
            AT.forEach((at, i) => {
                if (t < at || seen.has(i))
                    return;
                seen.add(i);
                const f = F0[i];
                S.move(me.el, [{ transform: 'none' }, { transform: `scale(${1 + .085 * f})`, offset: .2 }, { transform: 'scale(.985)', offset: .42 }, { transform: `scale(${1 + .05 * f})`, offset: .6 }, { transform: 'none' }], { duration: 270, easing: 'ease-out' });
                shove(S, me, { push: 6 * f, far: i === 2 ? 300 : 120, ms: 260, list: others(w, me) });
                if (i)
                    for (let j = 0; j < 16; j++) {
                        const [x, y, nx, ny] = round(me, Math.random(), 1), s = rnd(60, 190) * f;
                        F.puff('dust', x, y, nx * s, ny * s - 10, 6 * k, rnd(12, 24) * k, rnd(.4, .8), { a: .9 });
                        F.shard(x, y, nx * s * 1.4, ny * s * 1.4, rnd(1.4, 3), ['#b9b4b0', '#77716e', ''], { life: rnd(.4, .7) });
                    }
                if (i === 2)
                    for (let j = 0; j < 36; j++) {
                        const [x, y, nx, ny] = round(me, Math.random(), 0), s = rnd(90, 330);
                        F.spark(x, y, nx * s, ny * s, j % 3 ? 'gold' : 'heal', { fall: 60 });
                    }
            });
            const lvl = AT.reduce((a, at, i) => a + (t > at ? F0[i] * (.3 + .55 * Math.exp(-(t - at) / 150)) : 0), 0), al = Math.min(.95, lvl * .5) * (o < 0 ? 1 : 1 - part(o, 0, 300));
            if (al <= 0)
                return;
            const r = Math.max(me.w, me.h) * Math.min(.85, .28 + lvl * .4);
            g.save();
            g.beginPath();
            g.roundRect(me.l, me.t, me.w, me.h, 9);
            g.clip();
            const l = g.createRadialGradient(me.x, me.y, 0, me.x, me.y, r);
            l.addColorStop(0, `rgba(255, 214, 150, ${al * .8})`);
            l.addColorStop(.55, `rgba(240, 120, 78, ${al * .5})`);
            l.addColorStop(1, 'rgba(210, 70, 52, 0)');
            g.globalCompositeOperation = 'lighter';
            g.fillStyle = l;
            g.fillRect(me.l, me.t, me.w, me.h);
            g.restore();
            if (t > AT[2]) {
                g.beginPath();
                g.roundRect(me.l, me.t, me.w, me.h, 9);
                g.strokeStyle = `rgba(255, 214, 140, ${al})`;
                g.lineWidth = 2.4 * k;
                g.stroke();
            }
            if (o >= 0 && o < 200)
                for (let i = 0; i < 2; i++)
                    F.dot('s', rnd(me.l, me.l + me.w), rnd(me.t, me.t + me.h), 0, 0, { ramp: [[.4, '#fff4dc'], [1, '#ffab72']], r: rnd(.9, 1.8), life: .5, drag: 5, to: { x: w.c.x, y: w.c.y, k: 60 }, len: .009 });
            if (list.length && o < 0 && t > AT[2] && Math.random() < .3) {
                const [x, y] = round(me, Math.random(), 0);
                F.spark(x, y, rnd(-12, 12), rnd(-70, -30), 'gold', { fall: -20, r: rnd(.5, 1.1) });
            }
        } };
};
export const laughter = (w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = foe(w), COME = 230, FALL = 600, ms = 1000, side = p.x < v.x ? 1 : -1;
    let show = () => { }, down = false, home = false;
    let n;
    return { ms, begin() { press(S, me.el, .4); n = ghosts(w, p)[0]; show = S.hide(p.el); }, step(t, o) {
            const loud = part(t, COME, FALL) * (.45 + .55 * Math.abs(Math.sin(t / 95))), fell = t < FALL ? 0 : 1 - (1 - part(t, FALL, FALL + 170)) ** 2, bump = t > FALL + 170 ? Math.abs(Math.sin((t - FALL - 170) / 62)) * Math.exp(-(t - FALL - 170) / 420) : 0, up = o < 0 ? 0 : both(part(o, 0, 300)), lie = (o < 0 ? 1 : 1 - part(o, 0, 160)) * fell;
            if (n && !home) {
                const j = Math.sin(t / 13), rot = j * 5.5 * loud * (1 - fell) + side * (82 * fell - 13 * bump) * (1 - up) + j * 3.4 * lie, hop = -Math.abs(Math.sin(t / 26)) * 9 * loud * (1 - fell) - 8 * bump * (1 - up);
                n.style.transform = `translate(${(side * p.w * .16 * fell * (1 - up) + j * 2).toFixed(1)}px, ${hop.toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${(1 + .05 * loud * Math.sin(t / 26)).toFixed(3)})`;
                if (up >= 1) {
                    home = true;
                    n.remove();
                    show();
                    press(S, p.el, .3);
                }
            }
            if (t >= FALL + 150 && !down) {
                down = true;
                shove(S, p, { push: 10, far: 130, list: others(w, p) });
                for (let i = 0; i < 18; i++)
                    F.puff('dust', p.x + rnd(-.4, .4) * p.w, p.y + p.h * .5, rnd(-130, 130), rnd(-60, 20), 7 * k, rnd(16, 26) * k, rnd(.35, .7), { a: .95 });
            }
            if (t > COME && o < 0 && Math.random() < .3)
                F.dot('d', p.x + rnd(-.3, .3) * p.w, p.t + 6, rnd(-110, 110), rnd(-40, 20), { r: rnd(1.2, 2.4) * k, c: ['#e8f7ff', '#8cc4e4'], vz: rnd(180, 340), life: .6 });
            const q = both(part(t, 10, COME)), tick = part(t, COME, FALL) > 0 && t < FALL ? Math.sin((t - COME) / 46) : 0, z = t > FALL ? part(t, FALL, FALL + 240) : 0, x1 = p.x + tick * p.w * .3 - side * 60 * z * k, y1 = p.t - 2 - 46 * z * k + Math.abs(tick) * 5, [x, y, gone] = w.pull(mix(me.x, x1, q), mix(me.y, y1, q) - Math.sin(q * Math.PI) * 60 * k, o);
            if (gone >= .98)
                return;
            const L = 46 * k * (1 - gone * .6), a = -1.05 * side + tick * .5 + Math.sin(t / 120) * .12 + gone * 5;
            g.save();
            g.translate(x, y);
            g.rotate(a);
            g.scale(1, side);
            g.beginPath();
            g.moveTo(0, 0);
            g.bezierCurveTo(L * .3, -11 * k, L * .75, -13 * k, L, -3 * k);
            g.bezierCurveTo(L * .8, 7 * k, L * .35, 8 * k, 0, 0);
            g.save();
            g.translate(1.5, 3);
            g.fillStyle = 'rgba(8, 6, 12, .35)';
            g.fill();
            g.restore();
            g.fillStyle = '#ff9fc9';
            g.fill();
            g.strokeStyle = '#7e2f58';
            g.lineWidth = 1.2;
            g.stroke();
            g.beginPath();
            for (let i = 1; i < 8; i++) {
                const u = i / 8 * L;
                g.moveTo(u, -1);
                g.lineTo(u + 6 * k, -8 * k * Math.sin(i / 8 * 2.6));
                g.moveTo(u, 0);
                g.lineTo(u + 6 * k, 5 * k * Math.sin(i / 8 * 2.8));
            }
            g.strokeStyle = 'rgba(255, 236, 246, .85)';
            g.lineWidth = 1;
            g.stroke();
            g.beginPath();
            g.moveTo(-9 * k, 1);
            g.quadraticCurveTo(L * .5, -2, L * .94, -3 * k);
            g.strokeStyle = '#fff6ee';
            g.lineWidth = 1.8 * k;
            g.stroke();
            g.restore();
        } };
};
export const fright = (w) => {
    const { S, hi: g, me, view: v, k } = w, p = foe(w, 150), CREEP = 260, ms = 980, seen = new Set();
    const way = [1, 2, 3].map((i) => w.near(mix(me.x, p.x, i / 4), mix(me.y, p.y, i / 4), [me, p])).filter((x, i, l) => x && l.indexOf(x) === i);
    const eyes = [.02, .19, .36, .53, .7, .86].map((q, i) => { const d = (i % 2 ? 34 : 21) * k, [x, y] = round(p, q, d); return { x: clamp(x, v.l + 26, v.l + v.w - 26), y: clamp(y, v.t + 14, v.t + v.h - 14), at: CREEP + 20 + i * 58, off: i * 34, s: (i % 2 ? 1.15 : .9) * k, wink: rnd(560, 820) }; });
    const T = ms + 260, kf = Array.from({ length: Math.floor(T / 30) }, (_, i) => { const t = i * 30, q = out(part(t, CREEP, CREEP + 380), 2) * (1 - both(part(t, ms - 40, T))), j = (i % 2 ? 1 : -1) * 2.2 * q; return { offset: Math.min(1, t / T), transform: `translate(${j.toFixed(1)}px, ${(rnd(-1, 1) * q).toFixed(1)}px) scale(${(1 - .23 * q).toFixed(3)})` }; });
    kf[kf.length - 1] = { offset: 1, transform: 'none' };
    return { ms, begin() { press(S, me.el, .5); S.move(p.el, kf, { duration: T, easing: 'linear' }); S.move(p.el, [{ filter: 'none' }, { filter: 'none', offset: .24 }, { filter: 'saturate(.2) brightness(1.15)', offset: .5 }, { filter: 'saturate(.2) brightness(1.15)', offset: .8 }, { filter: 'none' }], { duration: T }); }, step(t, o) {
            way.forEach((x, i) => { if (x && t > 40 + i * 70 && !seen.has(i)) {
                seen.add(i);
                S.move(x.el, [{ transform: 'none' }, { transform: 'translateY(-7px) rotate(3deg)', offset: .35 }, { transform: 'translateY(-2px) rotate(-2.4deg)', offset: .65 }, { transform: 'none' }], { duration: 260, easing: 'ease-in-out' });
            } });
            for (const e of eyes) {
                const wink = 1 - Math.sin(part(t, e.wink, e.wink + 110) * Math.PI) * .95, lid = out(part(t, e.at, e.at + 90), 2) * (o < 0 ? wink : 1 - part(o, e.off, e.off + 110));
                if (lid <= .02)
                    continue;
                const a = Math.atan2(p.y - e.y, p.x - e.x), px = Math.cos(a) * 4 * e.s, py = Math.sin(a) * 2.6 * e.s * lid;
                for (const m of [-1, 1]) {
                    const x = e.x + m * 12.5 * e.s, y = e.y, W = 10 * e.s, H = 6.8 * e.s * lid, tilt = m * 2.2 * e.s;
                    const eye = () => { g.beginPath(); g.moveTo(x - W, y + (m < 0 ? -tilt * -1 : 0) * .4); g.quadraticCurveTo(x + m * 2, y - H * (m > 0 ? 1.5 : 1.5) + tilt * m * .5, x + W, y - (m > 0 ? tilt * .8 : 0)); g.quadraticCurveTo(x - m * 1, y + H * 1.35, x - W, y + (m < 0 ? tilt * .4 : 0)); g.closePath(); };
                    eye();
                    g.strokeStyle = 'rgba(12, 8, 18, .85)';
                    g.lineWidth = 5 * e.s;
                    g.lineJoin = 'round';
                    g.stroke();
                    g.fillStyle = '#f2e36b';
                    g.fill();
                    g.save();
                    g.clip();
                    g.fillStyle = '#ffb53a';
                    g.beginPath();
                    g.arc(x + px, y + py, 5 * e.s, 0, TAU);
                    g.fill();
                    g.fillStyle = '#160d1c';
                    g.beginPath();
                    g.ellipse(x + px, y + py, 1.7 * e.s, 5 * e.s, 0, 0, TAU);
                    g.fill();
                    g.fillStyle = '#ffffff';
                    g.beginPath();
                    g.arc(x + px - 1.6, y + py - 2, 1 * e.s, 0, TAU);
                    g.fill();
                    g.restore();
                }
            }
        } };
};
export const duel = (w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 175), a = Math.atan2(p.y - me.y, p.x - me.x), c = Math.cos(a), s = Math.sin(a), edge = (q) => Math.min(q.w / 2 / (Math.abs(c) || .001), q.h / 2 / (Math.abs(s) || .001));
    const x0 = me.x + c * edge(me) * .7, y0 = me.y + s * edge(me) * .7, x1 = p.x - c * edge(p) * .55, y1 = p.y - s * edge(p) * .55, L = Math.hypot(x1 - x0, y1 - y0), STEP = 9.5 * k, n = Math.max(3, Math.round(L / STEP)), HIT = 210, YANK = [360, 600], ms = 860;
    const seen = new Set();
    const pulled = (t) => YANK.reduce((d, at, i) => d + [.6, .4][i] * out(part(t, at, at + 90), 2), 0);
    let freed = false;
    return { ms, begin() { press(S, me.el, .4); }, step(t, o) {
            YANK.forEach((at, i) => { if (t < at || seen.has(i))
                return; seen.add(i); const D0 = i ? .6 : 0, D1 = i ? 1 : .6, m = (q, f, r) => `translate(${(c * f * q).toFixed(1)}px, ${(s * f * q).toFixed(1)}px) rotate(${r}deg)`; for (const [e, f, r] of ([[p.el, -22, 3], [me.el, 13, -2]]))
                S.move(e, [{ transform: m(D0, f, i ? r : 0) }, { transform: m(D1 * 1.18, f, r * 1.6), offset: .35 }, { transform: m(D1, f, r) }], { duration: 230, easing: 'ease-out', fill: 'forwards' }); shove(S, { x: (x0 + x1) / 2, y: (y0 + y1) / 2 }, { push: 5, far: 90, list: w.list.filter((q) => q.el !== p.el && q.el !== me.el).map((q) => q.el) }); for (let j = 0; j < 12; j++)
                F.spark(mix(x0, x1, Math.random()), mix(y0, y1, Math.random()), rnd(-120, 120), rnd(-150, 40), 'steel'); });
            if (o >= 0 && !freed) {
                freed = true;
                for (const [e, f, r] of ([[p.el, -22, 3], [me.el, 13, -2]]))
                    S.move(e, [{ transform: `translate(${c * f}px, ${s * f}px) rotate(${r}deg)` }, { transform: `translate(${-c * f * .2}px, ${-s * f * .2}px)`, offset: .55 }, { transform: 'none' }], { duration: 330, easing: 'ease-out', fill: 'forwards' });
            }
            const fly = out(part(t, 10, HIT), 1.4), d = pulled(t), sag = (t < HIT ? Math.sin(fly * Math.PI) * -44 : 26 * Math.cos((t - HIT) / 60) * Math.exp(-(t - HIT) / 90) + 12 * (1 - part(t, YANK[0] - 40, YANK[0] + 20))) * k, jit = t > YANK[0] ? Math.sin(t / 11) * 3.2 * Math.exp(-((t > YANK[1] ? t - YANK[1] : t - YANK[0]) / 110)) : 0;
            if (t >= HIT && !seen.has('h')) {
                seen.add('h');
                tug(S, p.el, c * 7, s * 7, 140);
                for (let j = 0; j < 20; j++) {
                    const z = a + Math.PI + rnd(-1.2, 1.2), u = rnd(80, 330);
                    F.spark(x1, y1, Math.cos(z) * u, Math.sin(z) * u, 'steel');
                }
            }
            const ax = x0 + c * 13 * d, ay = y0 + s * 13 * d, bx = mix(x0, x1 - c * 22 * d, fly), by = mix(y0, y1 - s * 22 * d, fly);
            const at = (q) => { const b = Math.sin(q * Math.PI) * (sag + jit); return w.pull(mix(ax, bx, q) - s * b * .3, mix(ay, by, q) + Math.abs(c) * b + (Math.abs(c) < .5 ? b * .2 : 0), o - 30); };
            for (let i = 0; i < n; i++) {
                const q = (i + .5) / n, [x, y, z] = at(q), [xx, yy] = at(Math.min(1, q + .02)), [xa, ya] = at(q - .02);
                if (z >= .97)
                    continue;
                g.save();
                g.translate(x, y);
                g.rotate(Math.atan2(yy - ya, xx - xa) + z * 6 * (i % 2 ? 1 : -1));
                const lw = STEP * .74, lh = (i % 2 ? 1.6 : 4.3) * k;
                for (const [q2, col, dy] of ([[5.4, 'rgba(8, 6, 12, .4)', 3], [4.4, '#2f2b36', 0], [2.6, '#b9b6c4', 0], [.9, '#ffffff', -1]])) {
                    g.strokeStyle = col;
                    g.lineWidth = q2 * k;
                    g.beginPath();
                    g.ellipse(0, dy, lw, lh, 0, 0, TAU);
                    g.stroke();
                }
                g.restore();
            }
            const [hx, hy, hz] = at(1);
            if (hz < .97) {
                g.save();
                g.translate(hx, hy);
                g.rotate(a);
                coat(g, () => { g.beginPath(); g.moveTo(-3 * k, 0); g.lineTo(9 * k, 0); g.arc(9 * k, 8 * k, 8 * k, -Math.PI / 2, Math.PI * .75); }, [[6 * k, '#2f2b36'], [3.6 * k, '#d5d2de'], [1.1, '#ffffff', -.8]]);
                g.restore();
            }
        } };
};
export const searing = (w) => {
    const { S, F, hi: g, me, k } = w, HEAT = 560, ms = 860;
    const tint = (q) => { const T = [[120, 14, 8], [214, 52, 16], [255, 138, 34], [255, 214, 104], [255, 252, 232]], u = clamp(q) * 4, i = Math.min(3, Math.floor(u)); return [0, 1, 2].map((j) => Math.round(mix(T[i][j], T[i + 1][j], u - i))).join(', '); };
    const n = Math.max(8, Math.round(me.w / 8)), tongues = Array.from({ length: n }, (_, i) => ({ u: (i + .5) / n, h: rnd(16, 34) * k, p: rnd(0, 6), w: rnd(6, 10) * k }));
    let hot = false, puff = false;
    return { ms, begin() { S.move(me.el, Array.from({ length: 24 }, (_, i) => ({ transform: `translate(${(i % 2 ? 1 : -1) * i * .055}px, ${rnd(-.6, .6).toFixed(1)}px) scale(${(1 + i * .0022).toFixed(3)})` })).concat([{ transform: 'none' }]), { duration: ms + 60 }); }, step(t, o) {
            const q = part(t, 20, HEAT), cool = o < 0 ? 0 : part(o, 0, 430), al = 1 - part(o, 300, 520);
            if (al <= 0)
                return;
            g.save();
            g.beginPath();
            g.roundRect(me.l, me.t, me.w, me.h, 9);
            g.clip();
            const l = g.createLinearGradient(0, me.t + me.h, 0, me.t);
            for (let i = 0; i <= 6; i++) {
                const z = i / 6, h = clamp(q * 1.75 - z * .75) * (1 - cool * 1.1);
                l.addColorStop(z, `rgba(${tint(h)}, ${clamp(h * 1.6) * .62 * al})`);
            }
            g.fillStyle = l;
            g.fillRect(me.l, me.t, me.w, me.h);
            g.restore();
            const rim = clamp(q * 1.2) * (1 - cool);
            coat(g, () => { g.beginPath(); g.roundRect(me.l, me.t, me.w, me.h, 9); }, [[9 * k, `rgba(255, 110, 24, ${.3 * rim * al})`], [3.6 * k, `rgba(${tint(rim * .75)}, ${al * Math.min(1, rim * 2)})`], [1.4 * k, `rgba(${tint(rim)}, ${al * rim})`]]);
            const up = part(t, 220, HEAT) * (1 - part(o, 0, 220));
            if (up > 0)
                for (const z of tongues) {
                    const x = me.l + 5 + z.u * (me.w - 10), H = z.h * up * (.65 + .35 * Math.sin(t / 47 + z.p)) + 3, b = Math.sin(t / 71 + z.p) * 6;
                    for (const [m, col] of ([[1, '#e2521a'], [.68, '#ffa53a'], [.36, '#fff0b8']])) {
                        g.fillStyle = col;
                        g.beginPath();
                        g.moveTo(x - z.w * m, me.t + 3);
                        g.quadraticCurveTo(x - z.w * m * .8, me.t - H * m * .5, x + b * m, me.t - H * m);
                        g.quadraticCurveTo(x + z.w * m * .9, me.t - H * m * .4, x + z.w * m, me.t + 3);
                        g.closePath();
                        g.fill();
                    }
                }
            if (o < 0 && t > 120) {
                for (let i = 0; i < 2; i++)
                    F.puff('fire', rnd(me.l, me.l + me.w), me.t + rnd(-4, 8), rnd(-16, 16), rnd(-130, -60), 6 * k, rnd(10, 18) * k, rnd(.25, .45), { add: true, drag: 1, a: .8 });
                if (Math.random() < .6)
                    F.spark(rnd(me.l, me.l + me.w), me.t, rnd(-60, 60), rnd(-220, -80), 'fire', { fall: -40 });
            }
            if (t > 260 && !hot) {
                hot = true;
                for (const p of w.list) {
                    const dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 1, f = 12 * Math.exp(-d / 110);
                    if (p.el === me.el || f < .6)
                        continue;
                    const m = `translate(${(dx / d * f).toFixed(1)}px, ${(dy / d * f).toFixed(1)}px)`;
                    S.move(p.el, [{ transform: 'none' }, { transform: m, offset: .4 }, { transform: m, offset: .7 }, { transform: 'none' }], { duration: 860, easing: 'ease-in-out' });
                }
            }
            if (o >= 0 && !puff) {
                puff = true;
                for (let i = 0; i < 34; i++) {
                    const [x, y] = round(me, Math.random(), 0);
                    F.dot('s', x, y, rnd(-40, 40), rnd(-60, 10), { ramp: [[.3, '#fff4cc'], [.7, '#ffb04a'], [1, '#e2521a']], r: rnd(.9, 2), life: rnd(.5, .62), drag: 5, to: { x: w.c.x, y: w.c.y, k: 60 }, len: .01 });
                }
            }
        } };
};
export const snare = (w) => {
    const { S, F, hi: g, me, k } = w, GROW = 520, BITE = 640, ms = 900, TURNS = 2.15, N = 150, q0 = me.x < w.view.x ? .3 : .7, dir = me.x < w.view.x ? 1 : -1;
    const at = (u, tight) => { const wave = Math.sin(u * 31) * 3.2, d = mix(15, 4, u) * k * mix(1.5, .75, tight) + wave * mix(1, .5, tight) - (u > .5 ? 7 * k * tight : 0); return round(me, q0 + dir * u * TURNS, d); };
    const thorns = Array.from({ length: 34 }, (_, i) => ({ u: (i + .5) / 34, m: i % 3 ? 1 : -1, L: rnd(8, 14) * k, off: rnd(0, 60) }));
    let bit = false;
    return { ms, begin() { press(S, me.el, .3); }, step(t, o) {
            const q = both(part(t, 20, GROW)), tight = out(part(t, GROW, BITE), 2), b = o < 0 ? 0 : inn(part(o, 0, 420), 1.4);
            if (b >= 1)
                return;
            const n0 = Math.floor(b * N), n1 = Math.max(2, Math.floor(q * N));
            const pts = [];
            for (let i = n0; i <= n1; i++) {
                const [x, y] = at(i / N, tight), [X, Y] = w.pull(x, y, o - (1 - i / N) * 120);
                pts.push([X, Y]);
            }
            if (pts.length < 2)
                return;
            for (const h of thorns) {
                const z = out(part(t, BITE + h.off, BITE + h.off + 60), 2) * (1 + .4 * Math.sin(part(t, BITE + 60, BITE + 160) * Math.PI)), i = Math.floor(h.u * N);
                if (z <= 0 || i <= n0 || i >= n1)
                    continue;
                const [x, y, nx, ny] = at(h.u, tight), [X, Y, p] = w.pull(x, y, o - (1 - h.u) * 120), L = h.L * z * h.m * (1 - p), tx = -ny, ty = nx;
                g.beginPath();
                g.moveTo(X - tx * 3.4 * k, Y - ty * 3.4 * k);
                g.lineTo(X + nx * L + tx * 3, Y + ny * L + ty * 3);
                g.lineTo(X + tx * 3.4 * k, Y + ty * 3.4 * k);
                g.closePath();
                g.fillStyle = '#e8dcae';
                g.fill();
                g.strokeStyle = '#2b2412';
                g.lineWidth = 1.1;
                g.stroke();
            }
            coat(g, () => { g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); }, [[7.6 * k, 'rgba(6, 5, 8, .36)', 3.5], [7 * k, '#1b2612'], [4.9 * k, '#56762f'], [1.5 * k, '#a9cc68', -1.4]]);
            if (q < 1 && Math.random() < .5) {
                const [x, y] = pts[pts.length - 1];
                F.shard(x, y, rnd(-60, 60), rnd(-90, 10), rnd(1.4, 2.8), ['#86ab4a', '#55752f', ''], { life: .5 });
            }
            if (t >= BITE && !bit) {
                bit = true;
                S.move(me.el, [{ transform: 'none' }, { transform: 'scale(.9, .86)', offset: .14 }, { transform: 'scale(.955, .93)', offset: .4 }, { transform: 'scale(.95, .92)', offset: .7 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
                shove(S, me, { push: 9, far: 120, list: others(w, me) });
                for (let i = 0; i < 18; i++) {
                    const [x, y, nx, ny] = round(me, Math.random(), 6);
                    F.shard(x, y, nx * rnd(80, 240), ny * rnd(80, 240), rnd(1.6, 3.4), ['#86ab4a', '#55752f', '#1f2c14'], { life: rnd(.4, .7) });
                }
                warm(S, me.el);
            }
        } };
};
export const HOLDS = {
    friends, 'true-strike': trueStrike, resistance, bane, 'expeditious-retreat': retreat, 'protection-from-evil-and-good': ward, 'silent-image': image, hex, 'shield-of-faith': faith, 'divine-favor': favor,
    heroism, 'tashas-hideous-laughter': laughter, 'cause-fear': fright, 'compelled-duel': duel, 'searing-smite': searing, 'ensnaring-strike': snare,
};
