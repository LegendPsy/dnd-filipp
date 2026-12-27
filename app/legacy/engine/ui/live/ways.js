// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/ways.js
import { pourNow } from './glass.js';
import { part, mix, inn, out, both, rnd, clamp, press, shove } from './kit.js';
import { ghosts, tug } from './holds/world.js';
const TAU = Math.PI * 2;
const rest = (w, ...skip) => w.list.filter((p) => p.el !== w.me.el && !skip.some((s) => s.el === p.el)).map((p) => p.el);
export const card = (p) => p.w > 60 && p.h > 30 && p.el.matches('.ft-card');
export function other(w, far) {
    const { me } = w, score = (p) => Math.abs(Math.hypot(p.x - me.x, p.y - me.y) - far) + Math.abs(p.w - me.w) + Math.abs(p.h - me.h);
    return w.list.filter((p) => p.el !== me.el && card(p)).sort((a, b) => score(a) - score(b))[0] || me;
}
export function carry(w, hit, { pose, under, step, land, shade = 1 }) {
    const { S, lo, hi, me } = w, grow = Math.min(.42, 46 / me.h);
    let down = false, show = () => { };
    let n;
    return { ms: hit + 160, begin() { pourNow(me.el); n = ghosts(w, me)[0]; show = S.hide(me.el); }, step(t) {
            const p = ({ x: 0, y: 0, up: 0, r: 0, sx: 1, sy: 1, ...pose(t) }), z = 1 + grow * p.up;
            if (t < hit && n) {
                n.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) rotate(${p.r.toFixed(2)}deg) scale(${(z * p.sx).toFixed(3)}, ${(z * p.sy).toFixed(3)})`;
                const h = clamp(p.up, 0, 1.2) * shade;
                if (h > 0)
                    for (let i = 0; i < 6; i++) {
                        const d = (i - 3) * 3.2 * h;
                        lo.fillStyle = `rgba(6, 4, 10, ${.1 * Math.min(1, h * 3)})`;
                        lo.beginPath();
                        lo.roundRect(me.l + p.x + 20 * h + d, me.t + p.y + 30 * h + d, me.w - d * 2, me.h - d * 2, 14);
                        lo.fill();
                    }
                if (under) {
                    hi.save();
                    hi.translate(me.x + p.x, me.y + p.y);
                    hi.rotate(p.r * Math.PI / 180);
                    hi.scale(z * p.sx, z * p.sy);
                    under(hi, t);
                    hi.restore();
                }
                step === null || step === void 0 ? void 0 : step(t, p);
            }
            if (t >= hit && !down) {
                down = true;
                n === null || n === void 0 ? void 0 : n.remove();
                show();
                land === null || land === void 0 ? void 0 : land();
            }
        } };
}
const room = ({ me, view: v }) => clamp((v.x - me.x) * .55, -90, 90);
function leather(g, s, w, h, k, f, u, v) {
    const P = (x, y, a, L) => [x + Math.cos(a) * L * s, y + Math.sin(a) * L];
    const a1 = mix(-1.05, .3, (f + 1) / 2) - (1 - u) * .5, [x0, y0] = [s * w * .3, -h * .3], [x1, y1] = P(x0, y0, a1, 34 * k * mix(.5, 1, u)), a2 = a1 - mix(1.2, .45, u), [x2, y2] = P(x1, y1, a2, 34 * k * mix(.6, 1, u));
    const tips = [58, 62, 58, 48].map((L, i) => P(x2, y2, a2 + (.25 + i * .56) * mix(.25, 1, u) + (1 - u) * 1.3, L * k * mix(.55, 1, u)));
    const root = [s * w * .22, h * .42], all = [...tips, root];
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.lineTo(x2, y2);
    g.lineTo(tips[0][0], tips[0][1]);
    for (let i = 1; i < all.length; i++) {
        const [ax, ay] = all[i - 1], [bx, by] = all[i];
        g.quadraticCurveTo(mix((ax + bx) / 2, x2, .3), mix((ay + by) / 2, y2, .3) - v * 9 * k, bx, by);
    }
    g.closePath();
    const l = g.createLinearGradient(x0, y0, tips[1][0], tips[1][1]);
    l.addColorStop(0, '#5a1f20');
    l.addColorStop(.55, '#a23c2d');
    l.addColorStop(1, '#d97a45');
    g.fillStyle = l;
    g.fill();
    g.strokeStyle = '#2a0f12';
    g.lineWidth = 1.6;
    g.stroke();
    g.lineCap = g.lineJoin = 'round';
    for (const [lw, col] of ([[4.6, '#2a0f12'], [2.7, '#e2b083']])) {
        g.strokeStyle = col;
        for (const [x, y] of tips) {
            g.lineWidth = lw * .6 * k;
            g.beginPath();
            g.moveTo(x2, y2);
            g.lineTo(x, y);
            g.stroke();
        }
        g.lineWidth = lw * k;
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
        g.lineTo(x2, y2);
        g.stroke();
    }
    const [cx, cy] = P(x2, y2, a2 - .5, 11 * k);
    g.lineWidth = 2.6 * k;
    g.strokeStyle = '#f2e2c4';
    g.beginPath();
    g.moveTo(x2, y2);
    g.lineTo(cx, cy);
    g.stroke();
}
export const dragonWings = (w) => {
    const { S, F, me, k } = w, OPEN = 300, BEAT = [330, 610, 890], HIT = 1420, X = room(w), wide = Math.min(k, 1.1);
    const flap = (t) => { if (t < BEAT[0])
        return -1; for (let i = BEAT.length; i--;)
        if (t >= BEAT[i])
            return t < BEAT[i] + 130 ? mix(-1, 1, both(part(t, BEAT[i], BEAT[i] + 130))) : mix(1, i < 2 ? -1 : -.35, both(part(t, BEAT[i] + 130, BEAT[i] + 280))); return -1; };
    const lift = (t) => { let h = 0; BEAT.forEach((b, i) => { h = mix(h, [.5, .85, 1.15][i], out(part(t, b, b + 170), 2)) - .1 * both(part(t, b + 170, b + 280)); }); return h * (1 - inn(part(t, 1180, HIT), 2.4)); };
    let beat = 0, open = false;
    return carry(w, HIT, {
        pose: (t) => { const c = Math.sin(part(t, 0, OPEN) * Math.PI), h = lift(t); return { x: X * both(part(t, 90, 470)) * (1 - inn(part(t, 1140, HIT), 1.6)), y: 5 * c - 26 * h, up: h, r: Math.sin(t / 170) * 2.4 * clamp(h), sx: 1 + .05 * c, sy: 1 - .16 * c }; },
        under(g, t) { const u = out(part(t, 90, OPEN), 1.6) * (1 - inn(part(t, 1160, HIT - 40), 1.5)); if (u <= .02)
            return; const f = flap(t), v = flap(t + 12) - flap(t - 12); for (const s of [-1, 1])
            leather(g, s, me.w, me.h, wide, f, u, v * 2); },
        step(t, p) {
            if (!open && t > 100) {
                open = true;
                for (let i = 0; i < 16; i++) {
                    const s = i % 2 ? 1 : -1;
                    F.spark(me.x + s * me.w * .4, me.y - me.h * .3, s * rnd(40, 260), rnd(-240, 40), 'steel');
                }
            }
            while (beat < 3 && t >= BEAT[beat] + 50) {
                const f = [8, 11, 14][beat++], y = me.y + me.h * .4;
                shove(S, { x: me.x + p.x, y }, { push: f, far: 170, list: rest(w) });
                for (let i = 0; i < 20; i++) {
                    const a = rnd(0, Math.PI), c = Math.cos(a), s = Math.sin(a) * .5;
                    F.puff('dust', me.x + p.x + c * me.w * .5, y + s * 20, c * rnd(140, 380), s * rnd(80, 200), 6, rnd(12, 24), rnd(.25, .5), { a: .7, lo: true });
                }
            }
        },
        land() { press(S, me.el, 1); shove(S, me, { push: 12, far: 150, list: rest(w) }); for (let i = 0; i < 26; i++) {
            const a = rnd(0, TAU), c = Math.cos(a), s = Math.sin(a);
            F.puff('dust', me.x + c * me.w * .5, me.y + s * me.h * .5, c * rnd(80, 230), s * rnd(80, 230), 6, rnd(12, 22), rnd(.3, .5), { a: .85 });
        } },
    });
};
function feather(g, L, b) {
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(L * .45, -b, L, -b * .1);
    g.quadraticCurveTo(L * .7, b * 1.05, 0, b * .35);
    g.closePath();
    const l = g.createLinearGradient(0, 0, L, 0);
    l.addColorStop(0, '#f1dba8');
    l.addColorStop(.35, '#fff6df');
    l.addColorStop(1, '#ffffff');
    g.fillStyle = l;
    g.fill();
    g.strokeStyle = 'rgba(176, 132, 66, .75)';
    g.lineWidth = .9;
    g.stroke();
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(L * .86, 0);
    g.strokeStyle = 'rgba(200, 160, 92, .55)';
    g.stroke();
}
export const otherWings = (w) => {
    const { S, F, hi, me, view: v, k } = w, HIT = 1560, BEAT = 560, X = room(w), N = 9, wide = Math.min(k, 1.1);
    const lift = (t) => mix(.12 * out(part(t, 200, 520)), 1, out(part(t, BEAT, BEAT + 330), 2)) * (1 - both(part(t, 980, HIT)));
    const drop = Array.from({ length: 9 }, () => ({ at: rnd(620, 1250), x: rnd(-.7, .7), p: rnd(0, 6), s: rnd(.4, .62), on: (null) }));
    return carry(w, HIT, {
        pose: (t) => { const h = lift(t); return { x: (X + Math.sin(t / 260) * 7) * h, y: -30 * h, up: h, r: Math.sin(t / 260) * 2.6 * h }; },
        under(g, t) {
            const f = mix(mix(-.5, -.95, both(part(t, 360, BEAT))), mix(.55, -.25, both(part(t, BEAT + 170, 1000))), both(part(t, BEAT, BEAT + 170))), shut = part(t, 1240, HIT - 30);
            const l = g.createRadialGradient(0, 0, 0, 0, 0, 130 * wide), a = .3 * part(t, 60, 400) * (1 - shut);
            l.addColorStop(0, `rgba(255, 236, 186, ${a})`);
            l.addColorStop(1, 'rgba(255, 236, 186, 0)');
            g.fillStyle = l;
            g.fillRect(-140 * wide, -140 * wide, 280 * wide, 280 * wide);
            for (const s of [-1, 1]) {
                g.save();
                g.scale(s, 1);
                g.translate(me.w * .3, -me.h * .2);
                for (const row of [0, 1])
                    for (let i = 0; i < N; i++) {
                        const u = out(part(t, 60 + i * 34 + row * 60, 260 + i * 34 + row * 60), 2) * (1 - inn(clamp(shut * 1.7 - (N - i) * .07), 1.5));
                        if (u <= .03)
                            continue;
                        const q = i / (N - 1), a = mix(-1.25, .75, q) + f * mix(.75, .25, q) + (1 - u) * .9;
                        g.save();
                        g.translate(q * -me.w * .1 + (1 - q) * 9, q * me.h * .5);
                        g.rotate(a);
                        feather(g, (row ? 40 : 88 - 34 * q) * wide * u, (row ? 7.5 : 9.5) * wide);
                        g.restore();
                    }
                g.restore();
            }
        },
        step(t, p) {
            if (t > BEAT && t < BEAT + 160)
                for (let i = 0; i < 2; i++)
                    F.spark(me.x + p.x + rnd(-80, 80), me.y + p.y + rnd(0, 40), rnd(-40, 40), rnd(120, 300), 'gold', { fall: 0, life: rnd(.25, .5) });
            if (Math.abs(t - BEAT - 60) < 9)
                shove(S, { x: me.x + p.x, y: me.y }, { push: 5, far: 170, list: rest(w) });
            for (const d of drop) {
                if (t < d.at)
                    continue;
                d.on || (d.on = [me.x + p.x + d.x * me.w, me.y + p.y]);
                const z = (t - d.at) / 1000, a = clamp((HIT + 140 - t) / 260);
                if (a <= 0)
                    continue;
                hi.save();
                hi.globalAlpha = a;
                hi.translate(clamp(d.on[0] + Math.sin(z * 5 + d.p) * 16, v.l, v.l + v.w), d.on[1] + z * 95);
                hi.rotate(Math.cos(z * 5 + d.p) * .7);
                feather(hi, 26 * d.s * 1.7, 4.6);
                hi.restore();
            }
        },
        land() { press(S, me.el, .25); },
    });
};
export const genieSmoke = (w) => {
    const { S, F, hi: g, me, view: v, k } = w, HIT = 1360, X = clamp(room(w), -36, 36), H = Math.min(104 * k, me.y - v.t - me.h * .7);
    const lift = (t) => out(part(t, 170, 620), 1.8) * (1 - inn(part(t, 960, HIT), 1.8)) * (1 + .05 * Math.sin(t / 110));
    return carry(w, HIT, {
        shade: 0,
        pose: (t) => { const h = lift(t); return { x: X * h + Math.sin(t / 150) * 10 * h, y: -H * h, up: h * .5, r: Math.cos(t / 150) * 5 * h, sx: 1 - .1 * Math.sin(part(t, 0, 200) * Math.PI) }; },
        step(t, p) {
            const y0 = me.t + me.h - 3, y1 = me.y + p.y + me.h * .4, L = y0 - y1, x1 = me.x + p.x;
            if (L < 4)
                return;
            const at = (q) => mix(me.x, x1, q) + Math.sin(q * 5.2 - t / 95) * 15 * k * q * (1 - q) * 2.4, wide = (q) => (3 + (me.w * .36 - 3) * q ** 1.5) * k ** .5;
            g.beginPath();
            for (let i = 0; i <= 18; i++) {
                const q = i / 18;
                g.lineTo(at(q) - wide(q), y0 - L * q);
            }
            for (let i = 18; i >= 0; i--) {
                const q = i / 18;
                g.lineTo(at(q) + wide(q), y0 - L * q);
            }
            g.closePath();
            const l = g.createLinearGradient(0, y0, 0, y1);
            l.addColorStop(0, '#fff1cf');
            l.addColorStop(.3, '#58c7bd');
            l.addColorStop(1, '#2b6f86');
            g.fillStyle = l;
            g.fill();
            g.strokeStyle = '#17404f';
            g.lineWidth = 1.4;
            g.stroke();
            g.lineCap = 'round';
            for (let i = 0; i < 6; i++) {
                const q = (i / 6 + t / 520) % 1, W = wide(q) * .92, y = y0 - L * q, x = at(q);
                if (q < .08)
                    continue;
                g.beginPath();
                g.moveTo(x - W, y + 3);
                g.quadraticCurveTo(x, y + W * .42 + 3, x + W, y - W * .16);
                g.strokeStyle = `rgba(214, 250, 240, ${.75 * Math.sin(q * Math.PI)})`;
                g.lineWidth = 1.2 + 2 * q;
                g.stroke();
            }
            if (Math.random() < .8) {
                const q = rnd(.2, 1), s = Math.random() < .5 ? -1 : 1;
                F.puff('fey', at(q) + s * wide(q), y0 - L * q, s * rnd(10, 60), rnd(-50, 0), 4, rnd(8, 18), rnd(.3, .55), { a: .5 });
            }
            if (Math.random() < .5)
                F.spark(me.x, y0, rnd(-70, 70), rnd(-120, -30), 'gold', { fall: 200 });
        },
        land() { press(S, me.el, .7); for (let i = 0; i < 18; i++) {
            const a = rnd(Math.PI, TAU);
            F.puff('fey', me.x + rnd(-6, 6), me.t + me.h - 4, Math.cos(a) * rnd(30, 170), Math.sin(a) * rnd(20, 90), 4, rnd(8, 16), rnd(.25, .45), { a: .6 });
        } tug(S, me.el, 0, 5, 260); },
    });
};
export const nightSteps = (w) => {
    const { S, F, hi: g, me, view: v, k } = w, N = 4, T0 = 130, GAP = 165, HIT = 1480, side = me.x < v.x ? 1 : -1, H = Math.min(27 * k, Math.max(10, (me.t - v.t - 14) / N)), DX = side * 24 * k, W = me.w * .56, off = 1180;
    const spot = (i) => [me.x + DX * i, me.t + me.h - H * i];
    let foot = 0;
    return carry(w, HIT, {
        shade: 0,
        pose(t) {
            const s = clamp((t - T0) / GAP, 0, N), i = Math.min(N - 1, Math.floor(s)), q = s >= N ? 1 : s - i, a = i + both(q), back = part(t, off, HIT), b = inn(back, 1.7), hop = s > 0 && s < N ? Math.sin(q * Math.PI) * 13 * k : 0;
            return { x: DX * a * (1 - b), y: (-H * a - hop) * (1 - b) - Math.sin(back * Math.PI) * 10, up: a / N * .28 * (1 - b), r: side * (hop * .28 - back * (1 - back) * 22) };
        },
        step(t) {
            while (foot < N && t >= T0 + GAP * (foot + 1)) {
                foot++;
                const [x, y] = spot(foot);
                for (let i = 0; i < 9; i++)
                    F.dot('s', x + rnd(-W / 2, W / 2), y + 4, rnd(-50, 50), rnd(10, 90), { ramp: [[.4, '#ffffff'], [1, '#9db4ff']], r: rnd(.5, 1.4), life: rnd(.3, .7), fall: 90, drag: 1 });
            }
            for (let i = 1; i <= N; i++) {
                const on = out(part(t, T0 + GAP * i - 200, T0 + GAP * i - 50), 2), gone = part(t, 900 + i * 75, 1080 + i * 75), a = on * (1 - gone);
                if (a <= 0)
                    continue;
                const [x, y] = spot(i), ww = W * mix(.3, 1, on), dip = 3 * Math.sin(part(t, T0 + GAP * i, T0 + GAP * i + 130) * Math.PI);
                F.light(g, x, y + 4, W * .75, .32 * a, '150, 176, 255');
                g.globalAlpha = a;
                g.beginPath();
                g.roundRect(x - ww / 2, y + 1 + dip, ww, 8 * k, 4);
                const l = g.createLinearGradient(0, y, 0, y + 9 * k);
                l.addColorStop(0, '#fbfcff');
                l.addColorStop(.35, '#c3d0ff');
                l.addColorStop(1, '#5a68b4');
                g.fillStyle = l;
                g.fill();
                g.strokeStyle = '#2b3266';
                g.lineWidth = 1;
                g.stroke();
                for (let j = 0; j < 4; j++) {
                    g.fillStyle = '#ffffff';
                    const X = x - ww * .4 + ww * .8 * ((j * .37 + i * .21) % 1);
                    g.fillRect(X, y + 3 + dip + (j % 2) * 2, 1.6, 1.6);
                }
                g.globalAlpha = 1;
            }
        },
        land() { press(S, me.el, .45); shove(S, me, { push: 5, far: 110, list: rest(w) }); },
    });
};
export const farDoor = (w) => {
    const { S, F, hi: g, me, k } = w, p = other(w, 190), OPEN = 300, SHUT = 640, END = 1300, TWO = 620;
    const doors = [{ a: me, show: () => { }, t0: 40, bang: false, side: 1 }, ...(p.el === me.el ? [] : [{ a: p, show: () => { }, t0: TWO, bang: false, side: -1 }])];
    return { ms: END, step(t) {
            doors.forEach((d, i) => {
                const s = t - d.t0, q = s < 0 ? 0 : both(part(s, 0, OPEN - 40)) * (1 - inn(part(s, OPEN + 130, SHUT - 40), 2.4)), { a } = d;
                if (s < 0 || d.bang)
                    return;
                if (!d.n) {
                    d.n = ghosts(w, a)[0];
                    if (!d.n) {
                        d.bang = true;
                        return;
                    }
                    d.show = S.hide(a.el);
                    d.n.style.transformOrigin = d.side > 0 ? '0 50%' : '100% 50%';
                }
                d.n.style.transform = `perspective(520px) rotateY(${(-d.side * 82 * q).toFixed(1)}deg)`;
                d.n.style.filter = `brightness(${(1 - .35 * q).toFixed(2)})`;
                g.save();
                g.beginPath();
                g.roundRect(a.l, a.t, a.w, a.h, 9);
                const l = g.createRadialGradient(a.x, a.y, 0, a.x, a.y, a.w * .6);
                l.addColorStop(0, '#ffffff');
                l.addColorStop(.4, '#e4dcff');
                l.addColorStop(1, '#7b62d8');
                g.fillStyle = l;
                g.fill();
                g.clip();
                const z = i ? part(s, 60, 330) : 1 - part(s, 180, 470), W = a.w * .8 * z ** 1.4, H = a.h * .8 * z ** 1.4;
                if (z > 0 && z < 1) {
                    g.fillStyle = 'rgba(58, 38, 122, .8)';
                    g.beginPath();
                    g.roundRect(a.x - W / 2, a.y - H / 2, W, H, 9 * z);
                    g.fill();
                }
                g.restore();
                F.light(g, a.x, a.y, a.w * .95, .42 * q, '196, 180, 255');
                if (q > .5 && Math.random() < .7) {
                    const A = rnd(0, TAU);
                    F.spark(a.x + Math.cos(A) * a.w * .5, a.y + Math.sin(A) * a.h * .5, Math.cos(A) * rnd(60, 240) * (i ? 1 : -1), Math.sin(A) * rnd(60, 240) * (i ? 1 : -1), 'mana', { fall: 0, life: rnd(.18, .36) });
                }
                if (s >= SHUT) {
                    d.bang = true;
                    d.n.remove();
                    d.show();
                    press(S, a.el, .7);
                    tug(S, a.el, d.side * -5, 0, 240, d.side * -1);
                    shove(S, a, { push: 7, far: 110, list: rest(w, a) });
                    for (let j = 0; j < 16; j++) {
                        const e = d.side > 0 ? a.l + a.w : a.l;
                        F.puff('dust', e, rnd(a.t, a.t + a.h), rnd(-90, 90), rnd(-50, 50), 4 * k, rnd(8, 14) * k, rnd(.25, .4), { a: .7 });
                    }
                }
            });
        } };
};
export const shadowStep = (w) => {
    const { S, F, lo: g, me } = w, p = other(w, 150), DIP = 220, GO = 480, BACK = 860, HIT = 1010;
    let n = (undefined), show = () => { }, peek = false, up = false;
    return { ms: HIT + 100, begin() { n = ghosts(w, me)[0]; show = S.hide(me.el); }, step(t) {
            if (n && t < HIT) {
                const q = inn(part(t, 40, DIP), 1.8);
                n.style.transform = `translateY(${(q * me.h * .5).toFixed(1)}px) scale(${mix(1, .94, q).toFixed(3)}, ${Math.max(.02, 1 - q).toFixed(3)})`;
                n.style.filter = `brightness(${(1 - .8 * q).toFixed(2)})`;
                n.style.opacity = q >= 1 ? '0' : '1';
            }
            const q = t < BACK ? both(part(t, DIP, GO)) : 1 - inn(part(t, BACK, HIT), 1.7), sway = Math.sin(q * Math.PI), a = part(t, 60, DIP) * (1 - part(t, HIT, HIT + 60));
            if (a > 0) {
                const x = mix(me.x, p.x, q), y = mix(me.y, p.y, q), dx = p.x - me.x, dy = p.y - me.y, A = Math.atan2(dy, dx), W = mix(me.w, p.w, q), H = mix(me.h, p.h, q) * (1 - .35 * sway);
                g.save();
                g.beginPath();
                g.rect(w.view.l, w.view.t, w.view.w, w.view.h);
                for (const o of w.list)
                    if (o.el !== me.el)
                        g.roundRect(o.l, o.t, o.w, o.h, 9);
                g.clip('evenodd');
                for (let i = 0; i < 5; i++) {
                    const b = i / 4 * sway * (t < BACK ? -1 : 1) * 46;
                    g.fillStyle = `rgba(20, 12, 34, ${.3 * a})`;
                    g.beginPath();
                    g.roundRect(x - W / 2 + Math.cos(A) * b - 4, y - H / 2 + Math.sin(A) * b - 4, W + 8, H + 8, 13);
                    g.fill();
                }
                g.strokeStyle = `rgba(172, 138, 240, ${.95 * a})`;
                g.lineWidth = 2.4;
                g.beginPath();
                g.roundRect(x - W / 2 - 4, y - H / 2 - 4, W + 8, H + 8, 13);
                g.stroke();
                g.restore();
                if (sway > .15)
                    for (let i = 0; i < 2; i++)
                        F.spark(x + rnd(-W, W) * .5, y + rnd(-H, H) * .5, -Math.cos(A) * (t < BACK ? 90 : -90), -Math.sin(A) * (t < BACK ? 90 : -90), 'necro', { fall: 0, life: rnd(.2, .4), r: rnd(.5, 1.2) });
            }
            if (!peek && t >= GO - 20 && p.el !== me.el) {
                peek = true;
                S.move(p.el, [{ transform: 'none' }, { transform: 'translateY(-9px) rotate(-3deg) scale(1.05)', offset: .3 }, { transform: 'translateY(-6px) rotate(2.4deg) scale(1.04)', offset: .72 }, { transform: 'none' }], { duration: BACK - GO + 40, easing: 'ease-in-out' });
            }
            if (!up && t >= HIT) {
                up = true;
                n === null || n === void 0 ? void 0 : n.remove();
                show();
                S.move(me.el, [{ transform: 'translateY(6px) scale(.95, .5)' }, { transform: 'translateY(-9px) scale(1.04, 1.12)', offset: .4 }, { transform: 'none' }], { duration: 250, easing: 'ease-out' });
                shove(S, me, { push: 7, far: 110, list: rest(w) });
                for (let i = 0; i < 18; i++) {
                    const a = rnd(0, TAU);
                    F.spark(me.x + Math.cos(a) * me.w * .5, me.y + Math.sin(a) * me.h * .5, Math.cos(a) * rnd(60, 260), Math.sin(a) * rnd(60, 260), 'necro', { fall: 60 });
                }
            }
        } };
};
function leaf(g, r, col) { g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * .85, r, 0); g.quadraticCurveTo(0, r * .85, -r, 0); g.fillStyle = col; g.fill(); g.strokeStyle = 'rgba(20, 34, 18, .7)'; g.lineWidth = .8; g.stroke(); g.beginPath(); g.moveTo(-r, 0); g.lineTo(r * .8, 0); g.strokeStyle = 'rgba(250, 255, 224, .6)'; g.stroke(); }
const LEAF = ['#8fcf6a', '#5da552', '#c9e07a', '#f0b9d6', '#b7a4f0'];
export const hiddenPath = (w) => {
    const { S, F, hi: g, me, view: v, k } = w, END = 1420, sx = me.x < v.x ? 1 : -1, R = Math.min(v.w * .36, 150 * k), sy = me.y - v.t > v.h * .5 ? -1 : 1, N = 64;
    const path = (q) => { const a = q * TAU; return [me.x + sx * R * (1 - Math.cos(a)) * .8, me.y + sy * R * .85 * Math.sin(a) + Math.sin(a * 3) * 8]; };
    const all = Array.from({ length: N }, (_, i) => ({ x: rnd(-.5, .5), y: rnd(-.5, .5), late: i / N, r: rnd(5, 9.5) * k, c: LEAF[i % 7 === 0 ? 3 : i % 11 === 0 ? 4 : i % 3], s: rnd(-6, 6), p: rnd(0, 6), o: rnd(-11, 11) }));
    let back = false;
    const touched = new Set();
    return { ms: END, begin() { S.move(me.el, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.94)', offset: .17 }, { opacity: 0, transform: 'scale(.94)', offset: .86 }, { opacity: 1, transform: 'none' }], { duration: 1330, easing: 'linear' }); }, step(t) {
            for (const l of all) {
                const q = both(part(t, 130 + l.late * 330, 780 + l.late * 420)), z = t / 1000, [X, Y] = path(q), out1 = part(t, 0, 160), home = Math.max(0, 1 - Math.min(q, 1 - q) * 7), a = out1 * (1 - part(t, 1210, 1390));
                if (a <= 0)
                    continue;
                const x = X + l.x * me.w * home + (1 - home) * l.o + Math.sin(z * 7 + l.p) * 3, y = Y + l.y * me.h * home + (1 - home) * l.o * Math.cos(l.p);
                g.save();
                g.globalAlpha = a;
                g.translate(x, y);
                g.rotate(l.p + z * l.s);
                g.scale(1, .35 + .65 * Math.abs(Math.cos(z * 4 + l.p)));
                leaf(g, l.r, l.c);
                g.restore();
                if (l.late < .1 && home === 0) {
                    const p = w.near(X, Y);
                    if (p && p.el !== me.el && !touched.has(p.el) && Math.abs(p.x - X) < p.w / 2 && Math.abs(p.y - Y) < p.h / 2) {
                        touched.add(p.el);
                        tug(S, p.el, sx * 4, sy * 3, 340, 1.6);
                    }
                }
            }
            if (!back && t > 1230) {
                back = true;
                press(S, me.el, .35);
                for (let i = 0; i < 16; i++) {
                    const a = rnd(0, TAU);
                    F.spark(me.x + Math.cos(a) * me.w * .5, me.y + Math.sin(a) * me.h * .5, Math.cos(a) * rnd(40, 170), Math.sin(a) * rnd(40, 170), 'fey', { fall: 120 });
                }
            }
        } };
};
export const arcaneCharge = (w) => {
    const { S, F, hi: g, me, view: v, k } = w, AT = [150, 330, 510], HIT = 720, dir = me.x < v.x ? 1 : -1, clampY = (y) => clamp(y, v.t + me.h * .6, v.t + v.h - me.h * .6);
    const spots = [[me.x + dir * me.w * .62, clampY(me.y - 74 * k)], [me.x + dir * me.w * .12, clampY(me.y + 78 * k)], [me.x + dir * me.w * .78, clampY(me.y + 6)]];
    let n = (undefined), show = () => { }, i = 0, end = false;
    return { ms: HIT + 260, begin() { n = ghosts(w, me)[0]; show = S.hide(me.el); }, step(t) {
            const j = AT.filter((a) => t >= a).length, now = j ? spots[j - 1] : [me.x, me.y];
            if (n && t < HIT) {
                const s = j ? t - AT[j - 1] : t, hid = j ? s > 130 && j < 3 : t > 110, wind = !j ? inn(part(t, 0, 110)) : 0, last = j === 3 ? inn(part(t, 590, HIT), 2) : 0;
                n.style.opacity = hid ? '0' : '1';
                n.style.filter = `brightness(${(1 + (j ? 1.6 * Math.exp(-s / 60) : wind * 1.4)).toFixed(2)})`;
                n.style.transform = `translate(${(mix(now[0], me.x, last) - me.x).toFixed(1)}px, ${(mix(now[1], me.y, last) - me.y).toFixed(1)}px) rotate(${(dir * (j ? [-9, 8, -4][j - 1] * (1 - last) : 0)).toFixed(1)}deg) scale(${(1 + (j ? .14 * Math.exp(-s / 70) : -.08 * wind) + .1 * last).toFixed(3)})`;
            }
            while (i < 3 && t >= AT[i]) {
                const [x, y] = spots[i++];
                shove(S, { x, y }, { push: 6 + i * 2, far: 100, list: rest(w) });
                for (let q = 0; q < 24; q++) {
                    const a = rnd(0, TAU), c = Math.cos(a), s = Math.sin(a);
                    F.spark(x + c * me.w * .45, y + s * me.h * .45, c * rnd(100, 420), s * rnd(100, 420), 'force', { fall: 0 });
                }
            }
            for (let q = 0; q < 3; q++) {
                const s = t - AT[q], a = s < 0 ? 0 : 1 - part(s, 40, 230);
                if (a <= 0)
                    continue;
                const [x0, y0] = q ? spots[q - 1] : [me.x, me.y], [x1, y1] = spots[q], L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
                for (const [lw, col] of ([[7, `rgba(112, 92, 250, ${.4 * a})`], [2.4, `rgba(238, 234, 255, ${a})`]])) {
                    g.beginPath();
                    for (let z = 0; z <= 6; z++) {
                        const f = z / 6, o = z % 6 ? (z % 2 ? 9 : -9) * k * (1 - .4 * f) : 0;
                        g.lineTo(mix(x0, x1, f) + nx * o, mix(y0, y1, f) + ny * o);
                    }
                    g.lineWidth = lw * k;
                    g.lineJoin = 'miter';
                    g.strokeStyle = col;
                    g.stroke();
                }
            }
            if (!end && t >= HIT) {
                end = true;
                n === null || n === void 0 ? void 0 : n.remove();
                show();
                press(S, me.el, 1);
                shove(S, me, { push: 15, far: 190, list: rest(w) });
                for (let q = 0; q < 40; q++) {
                    const a = rnd(0, TAU), c = Math.cos(a), s = Math.sin(a);
                    F.spark(me.x + c * me.w * .5, me.y + s * me.h * .5, c * rnd(120, 520), s * rnd(120, 520), q % 3 ? 'force' : 'steel', { fall: 160 });
                }
            }
        } };
};
export const swapPlaces = (w) => {
    const { S, F, hi: g, me, k } = w, p = other(w, 150), IN = 260, OVER = 480, SHOW = 640, IN2 = 960, OVER2 = 1160, HIT = 1320, two = [me, p];
    let n = [];
    let show = [() => { }, () => { }], end = false;
    const at = (t) => (t < OVER ? [1 - inn(part(t, 60, IN), 1.7), both(part(t, IN - 20, OVER))] : t < IN2 - 140 ? [out(part(t, OVER, SHOW), 2.2), 1] : t < OVER2 ? [1 - inn(part(t, IN2 - 140, IN2), 1.7), 1 - both(part(t, IN2 - 20, OVER2))] : [out(part(t, OVER2, HIT), 2.2), 0]);
    if (p.el === me.el)
        return { ms: 300, step() { } };
    return { ms: HIT + 80, begin() { n = two.map((x) => ghosts(w, x)[0]); show = two.map((x) => S.hide(x.el)); }, step(t) {
            if (t >= HIT) {
                if (!end) {
                    end = true;
                    n.forEach((x) => x === null || x === void 0 ? void 0 : x.remove());
                    show.forEach((f) => f());
                    two.forEach((x) => press(S, x.el, .45));
                }
                return;
            }
            const [size, q] = at(t), nx = -(p.y - me.y), ny = p.x - me.x, L = Math.hypot(nx, ny) || 1;
            two.forEach((a, i) => {
                const b = two[1 - i], s = (i ? -1 : 1) * Math.sin(q * Math.PI) * 34 * k, x = mix(a.x, b.x, q) + nx / L * s, y = mix(a.y, b.y, q) + ny / L * s, z = Math.max(.02, size), e = n[i];
                if (e) {
                    e.style.transform = `translate(${(x - a.x).toFixed(1)}px, ${(y - a.y).toFixed(1)}px) rotate(${((1 - size) * (i ? -200 : 200)).toFixed(0)}deg) scale(${z.toFixed(3)})`;
                    e.style.opacity = size < .06 ? '0' : '1';
                }
                const d = 1 - size, col = i ? '143, 233, 255' : '255, 214, 140';
                F.light(g, x, y, 34 * k * d, .9 * d, col);
                if (d > .4) {
                    g.fillStyle = '#ffffff';
                    g.beginPath();
                    g.arc(x, y, 3.6 * k * d, 0, TAU);
                    g.fill();
                    for (let j = 0; j < 2; j++)
                        F.dot('s', x, y, rnd(-26, 26), rnd(-26, 26), { ramp: i ? [[.3, '#ffffff'], [1, '#5fc4ee']] : [[.3, '#ffffff'], [1, '#eea94e']], r: rnd(.8, 2), life: rnd(.2, .42), drag: 2, len: .012 });
                }
                g.strokeStyle = `rgba(${col}, ${.6 * Math.max(q, d) * (1 - part(t, OVER2, HIT))})`;
                g.lineWidth = 1.5;
                g.beginPath();
                g.roundRect(a.l + 1, a.t + 1, a.w - 2, a.h - 2, 9);
                g.stroke();
            });
        } };
};
export const rogueDash = (w) => {
    const { S, F, me, view: v, k } = w, dir = me.x < v.x ? 1 : -1, FAR = Math.min(118 * k, v.w * .3) * dir, GO = 420, TURN = 600, HIT = 960, STEP = 62;
    const x = (t) => FAR * (t < TURN ? both(part(t, 60, GO)) + .1 * out(part(t, GO, TURN - 60)) : 1.1 * (1 - both(part(t, TURN, HIT))));
    let n = 0, skid = false;
    return carry(w, HIT, {
        shade: 0,
        pose(t) { const run = (t > 60 && t < GO) || (t > TURN && t < HIT) ? 1 : 0, f = Math.abs(Math.sin(t / STEP * Math.PI / 1)), way = t < TURN ? dir : -dir, stop = Math.sin(part(t, GO - 40, TURN) * Math.PI); return { x: x(t), y: -5.5 * f * run, r: way * (run * 5 + Math.sin(t / STEP * Math.PI) * 2.6 * run) - way * stop * 9, sx: 1 - .07 * run, sy: 1 - .05 * (1 - f) * run }; },
        step(t, p) {
            const run = (t > 60 && t < GO) || (t > TURN && t < HIT), way = t < TURN ? dir : -dir, i = Math.floor(t / STEP);
            if (run && i !== n) {
                n = i;
                for (let j = 0; j < 6; j++)
                    F.puff('dust', me.x + p.x - way * me.w * .32 + rnd(-8, 8), me.t + me.h, -way * rnd(30, 150), rnd(-70, -10), 4, rnd(7, 13) * k, rnd(.22, .4), { a: .85 });
            }
            if (!skid && t > GO - 20) {
                skid = true;
                for (let j = 0; j < 16; j++)
                    F.spark(me.x + p.x + dir * me.w * .4, me.t + me.h - 2, dir * rnd(60, 330), rnd(-130, 0), j % 3 ? 'paper' : 'steel');
            }
        },
        land() { tug(S, me.el, -dir * 5, 0, 220, -dir); },
    });
};
export const catching = (w) => {
    const { S, F, hi: g, me, k } = w, HOP = 250;
    const line = [me];
    while (line.length < 5) {
        const a = line[line.length - 1], b = w.list.filter((p) => card(p) && !line.some((q) => q.el === p.el)).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0];
        if (!b)
            break;
        line.push(b);
    }
    let n = 0;
    return { ms: 120 + line.length * HOP + 420, step(t) {
            while (n < line.length && t >= 60 + n * HOP) {
                const p = line[n++];
                S.move(p.el, [{ transform: 'none' }, { transform: 'translateY(2px) scale(1.03, .9)', offset: .08 }, { transform: 'translateY(-9px) rotate(-2.5deg)', offset: .22 }, { transform: 'translateY(2px) scale(1.03, .92)', offset: .4 }, { transform: 'translateY(-14px) rotate(3deg)', offset: .6 }, { transform: 'translateY(2px) scale(1.04, .9)', offset: .84 }, { transform: 'none' }], { duration: 640, easing: 'ease-in-out' });
                for (let i = 0; i < 9; i++)
                    F.spark(p.x + rnd(-p.w, p.w) * .4, p.t, rnd(-90, 90), rnd(-190, -60), 'fey', { fall: 260 });
            }
            for (let i = 0; i + 1 < line.length; i++) {
                const q = part(t, 60 + i * HOP + 90, 60 + (i + 1) * HOP);
                if (q <= 0 || q >= 1)
                    continue;
                const a = line[i], b = line[i + 1], x = mix(a.x, b.x, q), y = mix(a.t, b.t, q) - Math.sin(q * Math.PI) * 34 * k, r = 5.4 * k;
                g.save();
                g.translate(x, y);
                g.rotate(Math.sin(q * 6) * .3);
                for (const [o, col] of ([[2, '#123c34'], [0, '#a8f4d4']])) {
                    g.fillStyle = g.strokeStyle = col;
                    g.beginPath();
                    g.ellipse(0, 0, r + o, r * .76 + o, -.4, 0, TAU);
                    g.fill();
                    g.lineWidth = 2 + o * 1.6;
                    g.lineCap = 'round';
                    g.beginPath();
                    g.moveTo(r * .9, -1);
                    g.lineTo(r * .9, -r * 3.4);
                    g.quadraticCurveTo(r * 2.4, -r * 2.8, r * 2.1, -r * 1.5);
                    g.stroke();
                }
                g.restore();
                F.dot('s', x, y, rnd(-20, 20), rnd(-10, 30), { ramp: [[.4, '#ffffff'], [1, '#7ee0bd']], r: rnd(.5, 1.2), life: .35 });
            }
        } };
};
export const holyPillar = (w) => {
    const { S, F, hi: g, me, view: v, k } = w, FALL = 210, RUN = 620, FAR = v.w;
    let hit = false;
    const met = new Set();
    return { ms: 1080, step(t) {
            const q = inn(part(t, 40, FALL), 2), a = 1 - part(t, 620, 980), y = mix(v.t, me.y, q), W = me.w * .34 * (1 - .5 * part(t, FALL, 900));
            if (a <= 0)
                return;
            const l0 = g.createLinearGradient(me.x - W, 0, me.x + W, 0);
            for (const [z, al] of [[0, 0], [.24, .16], [.4, .6], [.46, .97], [.54, .97], [.6, .6], [.76, .16], [1, 0]])
                l0.addColorStop(z, `rgba(${al > .9 ? '255, 254, 244' : '255, 236, 178'}, ${al * a})`);
            g.fillStyle = l0;
            g.fillRect(me.x - W, v.t, W * 2, y - v.t);
            F.light(g, me.x, y, W * 1.5, .8 * a, '255, 246, 212');
            if (t >= FALL && !hit) {
                hit = true;
                press(S, me.el, 1);
                for (let i = 0; i < 40; i++) {
                    const s = i % 2 ? 1 : -1;
                    F.spark(me.x, me.y, s * rnd(120, 620), rnd(-150, 90), 'gold', { fall: 220 });
                }
            }
            if (t < FALL)
                return;
            const r = FAR * out(part(t, FALL, FALL + RUN), 1.5), H = 128 * k;
            for (const s of [-1, 1]) {
                const x = me.x + s * r, z = 1 - part(t, FALL + 200, FALL + RUN);
                if (z <= 0)
                    continue;
                const l = g.createLinearGradient(x - s * 62 * k, 0, x, 0);
                l.addColorStop(0, 'rgba(255, 238, 186, 0)');
                l.addColorStop(.86, `rgba(255, 244, 208, ${.5 * z})`);
                l.addColorStop(1, `rgba(255, 255, 250, ${.95 * z})`);
                g.fillStyle = l;
                g.beginPath();
                g.moveTo(x - s * 58 * k, me.y - H);
                g.quadraticCurveTo(x + s * 30 * k, me.y, x - s * 58 * k, me.y + H);
                g.quadraticCurveTo(x - s * 14 * k, me.y, x - s * 58 * k, me.y - H);
                g.fill();
                for (const p of w.list) {
                    if (p.el === me.el || met.has(p.el) || Math.abs(p.y - me.y) > H || (p.x - me.x) * s < -4 || Math.abs(p.x - me.x) > r + p.w * .3)
                        continue;
                    met.add(p.el);
                    const f = 20 * Math.exp(-Math.abs(p.x - me.x) / 260) + 4;
                    S.move(p.el, [{ transform: 'none' }, { transform: `translateX(${s * f}px) rotate(${s * f * .34}deg)`, offset: .2 }, { transform: `translateX(${s * f * .8}px) rotate(${s * f * .2}deg)`, offset: .6 }, { transform: 'none' }], { duration: 640, easing: 'ease-out' });
                }
            }
            F.light(g, me.x, me.y, 120 * k, .5 * a, '255, 240, 196');
        } };
};
export const leafGale = (w) => {
    const { S, F, hi: g, me, k } = w, GO = 160, FAR = 280 * k;
    const all = Array.from({ length: 74 }, (_, i) => { const a = i / 74 * TAU + rnd(-.1, .1); return { a, v: rnd(.55, 1), at: GO + rnd(0, 130), r: rnd(4.5, 9) * k, c: LEAF[i % 3], s: rnd(-9, 9), p: rnd(0, 6), b: rnd(-.7, .7) }; });
    let go = false;
    return { ms: 1050, begin() { S.move(me.el, [{ transform: 'none' }, { transform: 'scale(.93)', offset: .3, easing: 'cubic-bezier(.2, .8, .4, 1)' }, { transform: 'scale(1.09)', offset: .5 }, { transform: 'none' }], { duration: 520, easing: 'ease-in' }); }, step(t) {
            if (!go && t >= GO) {
                go = true;
                for (const p of w.list) {
                    if (p.el === me.el)
                        continue;
                    const dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 1, f = 17 * Math.exp(-(d - 50) / 170);
                    if (f < 1)
                        continue;
                    const m = (q) => `translate(${(dx / d * f * q).toFixed(1)}px, ${(dy / d * f * q).toFixed(1)}px) skewX(${(-dx / d * f * q * .9).toFixed(1)}deg)`;
                    S.move(p.el, [{ transform: 'none' }, { transform: m(1), offset: .24 }, { transform: m(.62), offset: .4 }, { transform: m(.95), offset: .58 }, { transform: m(-.16), offset: .82 }, { transform: 'none' }], { duration: 860, delay: d * .7, easing: 'ease-in-out' });
                }
                for (let i = 0; i < 18; i++) {
                    const a = rnd(0, TAU);
                    F.puff('fey', me.x + Math.cos(a) * me.w * .5, me.y + Math.sin(a) * me.h * .5, Math.cos(a) * rnd(120, 340), Math.sin(a) * rnd(120, 340), 6, rnd(14, 26) * k, rnd(.3, .55), { a: .4 });
                }
            }
            for (const l of all) {
                const q = part(t, l.at, l.at + 820);
                if (q <= 0 || q >= 1)
                    continue;
                const d = out(q, 1.8) * FAR * l.v, a = l.a + l.b * q * .7, z = t / 1000;
                g.save();
                g.globalAlpha = 1 - part(q, .7, 1);
                g.translate(me.x + Math.cos(a) * (me.w * .42 + d), me.y + Math.sin(a) * (me.h * .4 + d));
                g.rotate(l.p + z * l.s);
                g.scale(1, .35 + .65 * Math.abs(Math.cos(z * 6 + l.p)));
                leaf(g, l.r, l.c);
                g.restore();
            }
        } };
};
export function shades(w, x, y, len, a, far) {
    const g = w.lo;
    g.fillStyle = `rgba(10, 7, 14, ${a})`;
    for (const p of w.list) {
        const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1;
        if (p.el === w.me.el || d > far)
            continue;
        const X = dx / d * len, Y = dy / d * len;
        g.beginPath();
        g.roundRect(p.l + X, p.t + Y, p.w, p.h, 9);
        g.roundRect(p.l, p.t, p.w, p.h, 9);
        g.fill('evenodd');
    }
}
export const tinkerLamp = (w) => {
    const { S, F, hi: g, me, k } = w, AT = [90, 290, 490], END = 1180, x = me.l + me.w - 20 * k, y = me.t - 7 * k;
    let n = 0;
    return { ms: END, step(t) {
            while (n < 3 && t >= AT[n]) {
                const last = n === 2;
                S.move(me.el, [{ transform: 'none' }, { transform: `translateY(${last ? 5 : 3}px) rotate(${n % 2 ? -1.4 : 1.4}deg)`, offset: .25 }, { transform: 'none' }], { duration: 170, easing: 'ease-out' });
                for (let i = 0; i < (last ? 22 : 9); i++)
                    F.spark(x, y + 6, rnd(-150, 150), rnd(-190, 30), last ? 'gold' : 'steel');
                n++;
            }
            const heat = t < AT[2] ? Math.max(0, ...AT.slice(0, 2).map((a, i) => (t < a ? 0 : [.3, .5][i] * Math.exp(-(t - a) / 60)))) : 1, a = part(t, 0, 80) * (1 - part(t, 980, END)), r = 7.5 * k, on = t >= AT[2] ? out(part(t, AT[2], AT[2] + 110)) * a : 0;
            if (on > 0) {
                shades(w, x, y, 12 * k, .3 * on, 200 * k);
                F.light(g, x, y, 170 * k, .5 * on, '255, 224, 160');
                F.light(g, x, y, 36 * k, .95 * on, '255, 248, 224');
            }
            if (a <= 0)
                return;
            g.globalAlpha = a;
            g.beginPath();
            g.arc(x, y, r, 0, TAU);
            g.fillStyle = on ? '#fff3cd' : 'rgba(206, 224, 232, .4)';
            g.fill();
            g.strokeStyle = '#e8f1f4';
            g.lineWidth = 1.2;
            g.stroke();
            g.beginPath();
            for (let i = 0; i <= 6; i++)
                g.lineTo(x - r * .5 + r * i / 6, y + (i % 2 ? -2.4 : 1.4) * k);
            g.strokeStyle = heat > .8 ? '#ffffff' : `rgb(${Math.round(120 + 135 * heat * 2)}, ${Math.round(80 + 90 * heat)}, 60)`;
            g.lineWidth = 1.5 * k;
            g.stroke();
            g.fillStyle = '#b58a4c';
            g.beginPath();
            g.roundRect(x - 4 * k, y + r - 1, 8 * k, 5.5 * k, 1.5);
            g.fill();
            g.strokeStyle = '#5c4020';
            g.lineWidth = 1;
            g.stroke();
            g.globalAlpha = 1;
        } };
};
export const sunrise = (w) => {
    const { S, F, hi: g, me, view: v, k } = w, END = 1500, R = Math.min(me.w * .62, 96 * k), r = 15 * k;
    let warm = false;
    return { ms: END, step(t) {
            const q = both(part(t, 60, 1320)), a = Math.PI * (1 - q), x = me.x - Math.cos(Math.PI - a) * R * -1, y = me.t + me.h * .35 - Math.sin(a) * (me.h * .5 + 46 * k), up = Math.sin(q * Math.PI), z = out(part(t, 60, 260)) * (1 - inn(part(t, 1180, END - 40)));
            if (z <= 0)
                return;
            const low = 1 - up, rgb = `${255}, ${Math.round(mix(244, 186, low))}, ${Math.round(mix(214, 110, low))}`;
            shades(w, x, y, mix(9, 30, low) * k, .25 * z, 900);
            F.light(g, x, y, Math.max(v.w, v.h) * .75, .42 * z * mix(1, .6, low), rgb);
            F.light(g, x, y, r * 3.4, .9 * z, rgb);
            g.save();
            g.beginPath();
            g.rect(v.l, v.t, v.w, me.t - v.t);
            g.clip();
            g.globalAlpha = z;
            g.beginPath();
            g.arc(x, y, r, 0, TAU);
            g.fillStyle = low > .5 ? '#ffd58a' : '#fffbe8';
            g.fill();
            g.strokeStyle = `rgba(${rgb}, .95)`;
            g.lineCap = 'round';
            for (let i = 0; i < 12; i++) {
                const b = i / 12 * TAU + t / 1500, L = (i % 2 ? 7 : 12) * k * up;
                g.lineWidth = 2.2 * k;
                g.beginPath();
                g.moveTo(x + Math.cos(b) * (r + 4 * k), y + Math.sin(b) * (r + 4 * k));
                g.lineTo(x + Math.cos(b) * (r + 4 * k + L), y + Math.sin(b) * (r + 4 * k + L));
                g.stroke();
            }
            g.restore();
            if (!warm && up > .9) {
                warm = true;
                for (const p of w.list)
                    S.move(p.el, [{ filter: 'none' }, { filter: 'brightness(1.35) sepia(.18)', offset: .4 }, { filter: 'none' }], { duration: 620, delay: Math.hypot(p.x - me.x, p.y - me.y) * .5, easing: 'ease-in-out' });
            }
        } };
};
export const lightCrown = (w) => {
    const { S, F, hi: g, me, k } = w, N = 18, GO = 40, FULL = 620, END = 1280;
    let full = false;
    return { ms: END, step(t) {
            const shut = inn(part(t, 1000, END), 1.6), glow = part(t, 0, FULL) * (1 - shut);
            if (shut >= 1)
                return;
            shades(w, me.x, me.y, 13 * k * glow, .26 * glow, 230 * k);
            F.light(g, me.x, me.y, me.w * 1.15, .5 * glow, '255, 226, 150');
            for (let i = 0; i < N; i++) {
                const u = out(part(t, GO + i * 27, GO + i * 27 + 150), 2.4) * (1 - shut), pop = 1 + .28 * Math.sin(part(t, FULL, FULL + 230) * Math.PI);
                if (u <= 0)
                    continue;
                const a = i / N * TAU - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), x = me.x + Math.sign(c) * Math.abs(c) ** .5 * me.w * .5, y = me.y + Math.sign(s) * Math.abs(s) ** .5 * me.h * .5, L = (i % 2 ? 20 : 38) * k * u * pop, b = (i % 2 ? 4 : 6) * k;
                g.beginPath();
                g.moveTo(x + s * b, y - c * b);
                g.lineTo(x + c * L, y + s * L);
                g.lineTo(x - s * b, y + c * b);
                g.closePath();
                const l = g.createLinearGradient(x, y, x + c * L, y + s * L);
                l.addColorStop(0, '#fffdf2');
                l.addColorStop(.6, '#ffdc8c');
                l.addColorStop(1, '#e8a23c');
                g.fillStyle = l;
                g.fill();
                g.strokeStyle = 'rgba(120, 74, 20, .6)';
                g.lineWidth = .9;
                g.stroke();
            }
            g.strokeStyle = `rgba(255, 244, 206, ${glow})`;
            g.lineWidth = 3 * k;
            g.beginPath();
            g.roundRect(me.l, me.t, me.w, me.h, 9);
            g.stroke();
            if (!full && t >= FULL) {
                full = true;
                press(S, me.el, .7);
                for (const p of w.list) {
                    const dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 1, f = 13 * Math.exp(-d / 190);
                    if (p.el === me.el || f < 1)
                        continue;
                    const m = `translate(${(dx / d * f).toFixed(1)}px, ${(dy / d * f).toFixed(1)}px) scale(.97)`;
                    S.move(p.el, [{ transform: 'none' }, { transform: m, offset: .22 }, { transform: m, offset: .7 }, { transform: 'none' }], { duration: 620, delay: d * .3, easing: 'ease-out' });
                }
                for (let i = 0; i < 26; i++) {
                    const a = rnd(0, TAU);
                    F.spark(me.x + Math.cos(a) * me.w * .55, me.y + Math.sin(a) * me.h * .7, Math.cos(a) * rnd(60, 320), Math.sin(a) * rnd(60, 320), 'gold', { fall: 60 });
                }
            }
        } };
};
export const WAYS = {
    'dragon-wings': [dragonWings, 1960], 'otherworldly-wings': [otherWings, 1720], 'elemental-gift-flight': [genieSmoke, 1840], 'steps-of-night': [nightSteps, 1740],
    'dimension-door': [farDoor, 1640], 'shadow-step': [shadowStep, 1420], 'hidden-paths-self': [hiddenPath, 1660], 'arcane-charge': [arcaneCharge, 1220], 'benign-transposition': [swapPlaces, 1560],
    'cunning-dash': [rogueDash, 1200], 'infectious-inspiration': [catching, 1920],
    'turn-the-unholy': [holyPillar, 1080], 'turn-the-faithless': [leafGale, 1180],
    'tinker-light': [tinkerLamp, 1200], daylight: [sunrise, 1500], 'corona-of-light': [lightCrown, 1360],
};
