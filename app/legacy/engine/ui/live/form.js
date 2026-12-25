// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/form.js
import { stage, part, mix, inn, out, both, rnd, RAMP, shove, press, seen } from './kit.js';
import { shot, cover, place } from './shot.js';
const bodyOf = (s) => { var _a; return ((_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.form) || null; };
const typeOf = (rules, f) => { var _a, _b, _c; return ((_c = (_b = (_a = rules.creatures) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, f === null || f === void 0 ? void 0 : f.id)) === null || _c === void 0 ? void 0 : _c.type) || ''; };
const furry = (rules, f) => !!f && !/elemental|ooze|plant|construct|undead/.test(typeOf(rules, f));
const CLAW = new Path2D('M-9 -30C-11 -12 -6 8 5 26C7 6 11 -10 9 -30C4 -35 -4 -35 -9 -30Z');
const CLAW_LIT = new Path2D('M-9 -30C-11 -12 -6 8 5 26C0 8 -3 -10 -2 -33C-5 -33 -7 -32 -9 -30Z');
function claw(g, x, y, a, k) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(k, k);
    g.lineJoin = 'round';
    g.strokeStyle = 'rgba(18, 13, 21, .7)';
    g.lineWidth = 3;
    g.stroke(CLAW);
    const c = g.createLinearGradient(0, -34, 3, 26);
    c.addColorStop(0, '#4a3b3a');
    c.addColorStop(.45, '#a08a72');
    c.addColorStop(1, '#fff3d6');
    g.fillStyle = c;
    g.fill(CLAW);
    g.fillStyle = 'rgba(255, 246, 222, .3)';
    g.fill(CLAW_LIT);
    g.restore();
}
export const beastOn = {
    id: 'form.beast',
    look: true,
    when: ({ a, b, rules }) => !bodyOf(a) && furry(rules, bodyOf(b)),
    pre: ({ app }) => shot((app.querySelector('.sheet-pane'))),
    post: ({ app }, _d, s) => {
        if (!s)
            return null;
        const off = cover(app, s);
        return { drop: off, go: () => {
                const S = stage(app, { end: off }), g = S.g, p = place(app, s);
                off();
                const POKE = 130, RIP0 = 210, RIP1 = 560, RUN = 640, FALL = 620;
                const N = 4, top = p.t + p.h * .15, low = p.t + p.h + 40;
                const rnds = Array.from({ length: N }, () => Array.from({ length: 40 }, () => rnd(-1, 1)));
                const ln = (i, y) => { const q = (y - top) / (low - top); return p.l + p.w * (.24 + .175 * i) + (q * q * -46 + q * 18) + (i - 1.5) * q * 16; };
                const dip = [26, 0, 6, 34];
                const at = (i, t) => mix(top + dip[i], low + dip[i], inn(part(t, RIP0, RIP1), 1.7));
                const edge = (i, y, side, wide) => { const n = rnds[i][Math.abs(Math.round(y / 17) + (side > 0 ? 7 : 0)) % 40]; return ln(i, y) + side * (wide / 2 + n * Math.min(2.6, wide * .2)); };
                const gap = (i, y, t) => {
                    const tip = at(i, t), over = part(t, RIP1 - 30, RUN), from = mix(top + dip[i] - 14, p.t - 6, over);
                    if (y <= from || y >= tip)
                        return 0;
                    const w = 17 * part(t, RIP0, RUN) + 7;
                    return w * Math.min(1, (y - from) / mix(70, 1, over)) ** .6 * Math.min(1, (tip - y) / 60) ** .7;
                };
                const fall = Array.from({ length: N + 1 }, (_, i) => ({ d: [50, 0, 70, 20, 95][i], r: rnd(-.32, .32) + (i - 2) * .05, vx: (i - 2) * 22 + rnd(-14, 14) }));
                let shook = false, last = 0;
                const paint = (c) => c.drawImage(s.canvas, p.l, p.t, p.w, p.h);
                S.when(POKE, () => { for (let i = 0; i < N; i++)
                    for (let k = 0; k < 6; k++)
                        S.crumb(ln(i, top + dip[i]), top + dip[i], rnd(-70, 70), rnd(-120, -10), { ramp: RAMP.paper, r: rnd(.6, 1.5), len: .004 }); });
                S.run((t) => {
                    if (t < RUN) {
                        const up = Math.sin(part(t, 0, RIP0) * Math.PI) * .012;
                        g.save();
                        g.translate(p.l + p.w / 2, p.t + p.h * .2);
                        g.scale(1 + up, 1 + up);
                        g.translate(-(p.l + p.w / 2), -(p.t + p.h * .2));
                        paint(g);
                        g.restore();
                        for (let i = 0; i < N; i++) {
                            const y0 = p.t - 8, y1 = Math.min(low, at(i, t));
                            const l = [], r = [];
                            for (let y = y0; y <= y1; y += 9) {
                                const w = gap(i, y, t);
                                if (w > .4) {
                                    l.push([edge(i, y, -1, w), y]);
                                    r.push([edge(i, y, 1, w), y]);
                                }
                            }
                            if (l.length < 2)
                                continue;
                            const path = new Path2D();
                            l.forEach(([x, y], k) => (k ? path.lineTo(x, y) : path.moveTo(x, y)));
                            r.reverse().forEach(([x, y]) => path.lineTo(x, y));
                            path.closePath();
                            g.strokeStyle = 'rgba(205, 191, 166, .85)';
                            g.lineWidth = 3.4;
                            g.lineJoin = 'round';
                            g.stroke(path);
                            g.globalCompositeOperation = 'destination-out';
                            g.fill(path);
                            g.globalCompositeOperation = 'source-over';
                        }
                        for (let i = 0; i < N; i++) {
                            const y = at(i, t), k = 1.25 * out(part(t, 20 + i * 12, POKE + i * 12), 2);
                            const slope = (ln(i, y + 6) - ln(i, y)) / 6;
                            if (k > .02 && y < low)
                                claw(g, ln(i, y) - 3, y - 6 * k, -Math.atan(slope) * .8, k);
                            if (t > RIP0 && y < low - 30 && t - last > 14)
                                for (let q = 0; q < 2; q++)
                                    S.crumb(ln(i, y), y, rnd(-150, 150), rnd(40, 240), { ramp: RAMP.paper, r: rnd(.6, 1.9), len: .006, life: rnd(.3, .6) });
                        }
                        if (t - last > 14)
                            last = t;
                    }
                    else {
                        if (!shook) {
                            shook = true;
                            shove(S, { x: S.w / 2, y: S.h * .7 }, { push: 9, far: 330, ms: 380 });
                        }
                        for (let i = 0; i <= N; i++) {
                            const f = fall[i], q = Math.max(0, (t - RUN - f.d) / 1000), y = 1900 * q * q + 40 * q;
                            if (y > p.h + 120)
                                continue;
                            g.save();
                            g.translate(p.l + p.w * (i + .5) / (N + 1) + f.vx * q * 2, p.t + p.h * .4 + y);
                            g.rotate(f.r * q * 2.2);
                            g.translate(-(p.l + p.w * (i + .5) / (N + 1)), -(p.t + p.h * .4));
                            const path = new Path2D(), W = 24;
                            if (i === 0) {
                                path.moveTo(p.l - 2, p.t);
                                path.lineTo(p.l - 2, p.t + p.h);
                            }
                            else
                                for (let y2 = p.t; y2 <= p.t + p.h; y2 += 9)
                                    path.lineTo(edge(i - 1, y2, 1, W * Math.min(1, (low - y2) / 60) ** .7), y2);
                            if (i === N) {
                                path.lineTo(p.l + p.w + 2, p.t + p.h);
                                path.lineTo(p.l + p.w + 2, p.t);
                            }
                            else
                                for (let y2 = p.t + p.h; y2 >= p.t; y2 -= 9)
                                    path.lineTo(edge(i, y2, -1, W * Math.min(1, (low - y2) / 60) ** .7), y2);
                            path.closePath();
                            g.save();
                            g.shadowColor = 'rgba(6, 4, 9, .85)';
                            g.shadowBlur = 26;
                            g.fillStyle = '#1e1b26';
                            g.fill(path);
                            g.restore();
                            g.save();
                            g.clip(path);
                            paint(g);
                            g.restore();
                            g.strokeStyle = 'rgba(205, 191, 166, .7)';
                            g.lineWidth = 1.6;
                            g.stroke(path);
                            g.restore();
                        }
                    }
                    return t < RUN + FALL + 160;
                });
            } };
    },
};
export const beastOff = {
    id: 'form.off',
    look: true,
    when: ({ a, b, rules }) => furry(rules, bodyOf(a)) && !bodyOf(b),
    pre: ({ app }) => shot((app.querySelector('.sheet-pane'))),
    post: ({ app }, _d, s) => {
        if (!s)
            return null;
        const off = cover(app, s);
        return { drop: off, go: () => {
                const S = stage(app, { end: off }), g = S.g, p = place(app, s);
                off();
                const HANG = 90, SLIDE = 620, DROP = 800, N = 64, k = s.canvas.height / p.h;
                let landed = false;
                const ph = Array.from({ length: 6 }, () => rnd(0, 6.28));
                S.run((t) => {
                    const q = part(t, HANG, SLIDE), head = p.h * .9 * inn(q, 2.1), gone = inn(part(t, SLIDE - 40, DROP), 2) * (p.h * .14 + 30);
                    const pack = head / p.h;
                    const sh = p.h / N;
                    g.save();
                    g.beginPath();
                    g.rect(p.l - 20, 0, p.w + 40, p.t + p.h);
                    g.clip();
                    for (let i = 0; i < N; i++) {
                        const v = i / N, v2 = (i + 1) / N;
                        const f = (u) => head + (p.h - head) * mix(u, u ** (1 + pack * 1.6), pack);
                        const y = f(v) + gone, h = f(v2) - f(v);
                        const wave = Math.sin(v * 21 + ph[0] + pack * 5) * .6 + Math.sin(v * 9 + ph[1] - pack * 4) * .4;
                        const dx = wave * 17 * Math.min(1, pack * 3) * (1 - v * .35), sq = 1 - Math.min(.09, pack * .13) * (1 - v * .6);
                        g.drawImage(s.canvas, 0, i * sh * k, s.canvas.width, sh * k + 1, p.l + dx + p.w * (1 - sq) / 2, p.t + y, p.w * sq, h + 1);
                        if (pack > .01) {
                            const fold = Math.cos(v * 21 + ph[0] + pack * 5) * Math.min(1, pack * 2.6);
                            g.fillStyle = fold > 0 ? `rgba(255, 236, 206, ${(.16 * fold).toFixed(3)})` : `rgba(14, 9, 14, ${(-.42 * fold).toFixed(3)})`;
                            g.fillRect(p.l + dx + p.w * (1 - sq) / 2, p.t + y, p.w * sq, h + .6);
                        }
                    }
                    if (pack > .005) {
                        g.strokeStyle = 'rgba(205, 191, 166, .6)';
                        g.lineWidth = 2;
                        g.beginPath();
                        for (let x = 0; x <= 20; x++) {
                            const X = p.l + p.w * x / 20, Y = p.t + head + gone + Math.sin(x * 1.3 + ph[2]) * 3;
                            if (x)
                                g.lineTo(X, Y);
                            else
                                g.moveTo(X, Y);
                        }
                        g.stroke();
                    }
                    g.restore();
                    if (t >= DROP - 60 && !landed) {
                        landed = true;
                        shove(S, { x: S.w / 2, y: p.t + p.h }, { push: 9, far: 200, ms: 300 });
                        for (let i = 0; i < 18; i++)
                            S.crumb(p.l + rnd(20, p.w - 20), p.t + p.h - 2, rnd(-60, 60), rnd(-170, -40), { ramp: RAMP.paper, r: rnd(.5, 1.3), len: .004, life: rnd(.25, .5) });
                    }
                    return t < DROP + 240;
                });
            } };
    },
};
export const SKY = ({
    archer: { p: [[34, 14], [36, 30], [22, 40], [48, 36], [66, 33], [34, 54], [24, 76], [17, 94], [44, 74], [50, 94], [62, 10], [76, 22], [80, 36], [74, 52], [58, 62], [92, 35]], l: [[0, 1], [1, 2], [1, 3], [3, 4], [2, 3], [1, 5], [5, 6], [6, 7], [5, 8], [8, 9], [10, 11], [11, 12], [12, 13], [13, 14], [10, 2], [14, 2], [4, 12], [12, 15]] },
    chalice: { p: [[18, 14], [38, 20], [62, 20], [82, 14], [76, 38], [62, 54], [50, 58], [38, 54], [24, 38], [50, 78], [32, 92], [50, 88], [68, 92]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 0], [6, 9], [9, 11], [11, 10], [11, 12]] },
    dragon: { p: [[14, 30], [26, 22], [36, 30], [46, 42], [38, 8], [60, 12], [78, 4], [70, 26], [90, 24], [60, 50], [56, 66], [68, 78], [84, 74], [92, 60], [40, 58], [34, 72], [20, 26]], l: [[0, 16], [16, 1], [1, 2], [0, 2], [2, 3], [3, 4], [4, 5], [5, 6], [5, 7], [6, 8], [7, 8], [7, 3], [3, 9], [9, 10], [10, 11], [11, 12], [12, 13], [3, 14], [14, 15]] },
});
export const starOf = (s) => { var _a; return (((_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).map((x) => { var _a; return (_a = String(x.id).match(/^starry-form-(\w+)$/)) === null || _a === void 0 ? void 0 : _a[1]; }).find(Boolean) || ''; };
export function spark(g, x, y, r) {
    g.beginPath();
    for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 - Math.PI / 2, R = i % 2 ? r * .26 : r;
        g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R);
    }
    g.closePath();
    g.fill();
}
export const starsOn = {
    id: 'form.stars',
    look: true,
    when: ({ a, b }) => { const k = starOf(b); return k && k !== starOf(a) && SKY[k] ? { k, sky: SKY[k] } : null; },
    pre: ({ app }) => shot((app.querySelector('.sheet-pane'))),
    post: ({ app }, { sky }, s) => {
        if (!s)
            return null;
        const off = cover(app, s);
        return { drop: off, go: () => {
                const S = stage(app, { end: off }), g = S.g, p = place(app, s);
                off();
                const pic = seen(app, '.ch-pic'), to = pic ? S.at(pic) : { x: 70, y: 55, w: 100, h: 90 };
                const DARK = 200, DRAW = 900, OPEN = 1130, SIT = 1500, size = Math.min(S.w * .8, S.h * .5);
                const c0 = { x: S.w / 2, y: S.h * .46 };
                const each = (DRAW - DARK) / sky.l.length;
                const lit = sky.p.map((_, i) => { var _a; const n = sky.l.findIndex(([a, b]) => a === i || b === i); return DARK + each * (n + (((_a = sky.l[n]) === null || _a === void 0 ? void 0 : _a[0]) === i ? 0 : 1)) - 30; });
                let open = false, sat = false;
                S.run((t) => {
                    const wide = both(part(t, DRAW + 40, OPEN)), sit = inn(part(t, OPEN - 30, SIT), 1.8);
                    if (wide < 1) {
                        g.drawImage(s.canvas, p.l, p.t, p.w, p.h);
                        if (wide > 0) {
                            const r = wide * Math.hypot(S.w, S.h) * .72, m = g.createRadialGradient(c0.x, c0.y, Math.max(0, r - 90), c0.x, c0.y, r);
                            m.addColorStop(0, 'rgba(0, 0, 0, 1)');
                            m.addColorStop(1, 'rgba(0, 0, 0, 0)');
                            g.globalCompositeOperation = 'destination-out';
                            g.fillStyle = m;
                            g.fillRect(0, 0, S.w, S.h);
                            g.globalCompositeOperation = 'source-over';
                        }
                    }
                    const night = part(t, 0, DARK) * (1 - both(part(t, OPEN - 60, SIT)));
                    if (night > .004) {
                        g.fillStyle = `rgba(9, 11, 36, ${(.74 * night).toFixed(3)})`;
                        g.fillRect(0, 0, S.w, S.h);
                    }
                    if (!open && wide > 0) {
                        open = true;
                        shove(S, c0, { push: 8, far: 300, ms: 340 });
                    }
                    const k = mix(1, Math.min(to.w, to.h) * .72 / size, sit), cx = mix(c0.x, to.x, sit), cy = mix(c0.y, to.y, sit) - Math.sin(sit * Math.PI) * 24;
                    const X = (i) => cx + (sky.p[i][0] / 100 - .5) * size * k, Y = (i) => cy + (sky.p[i][1] / 100 - .5) * size * k;
                    if (t < SIT) {
                        if (wide > 0)
                            S.light(cx, cy, size * k * .75, .32 * (1 - sit * .5), '196, 216, 255');
                        g.lineCap = 'round';
                        for (const [w, col] of ([[5, 'rgba(160, 196, 255, .22)'], [1.5, 'rgba(236, 243, 255, .95)']])) {
                            g.strokeStyle = col;
                            g.lineWidth = Math.max(.9, w * mix(1, .55, sit));
                            sky.l.forEach(([a, b], i) => {
                                const q = part(t, DARK + each * i, DARK + each * (i + 1));
                                if (q <= 0)
                                    return;
                                g.beginPath();
                                g.moveTo(X(a), Y(a));
                                g.lineTo(mix(X(a), X(b), q), mix(Y(a), Y(b), q));
                                g.stroke();
                            });
                        }
                        sky.p.forEach((_, i) => {
                            const q = part(t, lit[i], lit[i] + 120);
                            if (q <= 0)
                                return;
                            const r = (7 + (i * 7 % 5)) * out(q) * (1 + .7 * (1 - part(t, lit[i], lit[i] + 260))) * mix(1, .45, sit);
                            S.light(X(i), Y(i), r * 3.4, .4, '190, 212, 255');
                            g.fillStyle = '#f7f9ff';
                            spark(g, X(i), Y(i), r);
                        });
                    }
                    else if (!sat) {
                        sat = true;
                        press(S, pic, .7);
                        for (let i = 0; i < sky.p.length; i++)
                            S.crumb(X(i), Y(i), rnd(-90, 90), rnd(-150, 20), { ramp: RAMP.ice, r: rnd(.5, 1.2), life: rnd(.3, .6) });
                        shove(S, to, { push: 6, far: 100, ms: 260, skip: (n) => n === pic });
                    }
                    if (t >= SIT) {
                        const a = 1 - part(t, SIT, SIT + 420);
                        if (a > 0)
                            S.light(to.x, to.y, 70, .5 * a, '196, 216, 255');
                        g.globalAlpha = a;
                        g.strokeStyle = '#e6eeff';
                        g.lineWidth = .9;
                        for (const [x, y] of sky.l) {
                            g.beginPath();
                            g.moveTo(X(x), Y(x));
                            g.lineTo(X(y), Y(y));
                            g.stroke();
                        }
                        g.fillStyle = '#f7f9ff';
                        sky.p.forEach((_, i) => spark(g, X(i), Y(i), 3.6));
                        g.globalAlpha = 1;
                    }
                    return t < SIT + 430;
                });
            } };
    },
};
