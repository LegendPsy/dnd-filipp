// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/barbarian-hurt.js
import { part, mix, inn, out, both, rnd, clamp, shove, stage, hpLook, hpHold } from '../kit.js';
import { fallChips, woundType } from '../wounds.js';
import { fxStage } from '../../roll-fx/stage.js';
import { at, ink, poly, TAU } from './barbarian-draw.js';
const ACT = 'relentless-rage';
const hp = (s) => { var _a, _b, _c, _d; return (((_b = (_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.form) === null || _b === void 0 ? void 0 : _b.hp) ? 0 : ((_d = (_c = s.hero.state) === null || _c === void 0 ? void 0 : _c.hp) === null || _d === void 0 ? void 0 : _d.cur) || 0); };
const spent = (s) => { var _a, _b; return ((_b = (_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.res) === null || _b === void 0 ? void 0 : _b[ACT]) || 0; };
const HIT = 150, LEAN = [230, 400], BEATS = [560, 800, 1010], RISE = [1010, 1170], END = 1620;
function blade(g, L, w, from = 0, to = 1) {
    g.save();
    g.beginPath();
    g.rect(-L * to, -L, L * (to - from), L * 2);
    g.clip();
    poly(g, [[0, 0], [-L * .16, -w], [-L * .8, -w * .92], [-L * .8, w * .92], [-L * .16, w]], true);
    ink(g, '#c4cedb', 1.7, '#1d222c');
    poly(g, [[-L * .02, 0], [-L * .17, -w * .85], [-L * .8, -w * .78], [-L * .8, -w * .1]], true);
    g.fillStyle = '#f2f6fb';
    g.fill();
    g.beginPath();
    g.roundRect(-L * .83, -w * 2.9, L * .045, w * 5.8, 2);
    ink(g, '#8a5b2c', 1.6, '#24140a');
    g.beginPath();
    g.roundRect(-L, -w * .7, L * .17, w * 1.4, 2);
    ink(g, '#4a2a1a', 1.4, '#1a0d07');
    g.restore();
}
export const relentless = {
    id: 'body.relentless',
    when: ({ a, b, cmds }) => (hp(a) > 0 && hp(b) === 1 && spent(b) > spent(a) && cmds.some((c) => c.t === 'hp.damage') ? { type: woundType(cmds) } : null),
    pre: ({ app }) => hpLook(app),
    post: ({ app }, { type }, was) => {
        const h = hpHold(app, was);
        if (!h)
            return null;
        h.put(0);
        return { drop: () => h.put(1), go: () => {
                const S = stage(app, { end: () => { h.fill.style.width = `${h.z.fill}%`; h.put(1); } }), pad = document.createElement('canvas');
                pad.className = 'r2-fx';
                S.layer.prepend(pad);
                const F = fxStage(S.layer, () => pad, () => null), g = S.g, k = clamp(S.w / 402, 1, 1.3);
                F.run(() => false);
                S.back(() => F.clear());
                const p = S.at(h.b), bar = S.at(h.bar), f = S.at(h.fill), x1 = f.l + f.w, W = Math.min(p.w, 230 * k), num = (h.b.querySelector('.tile-v b')), L = 92 * k, seal = h.seal ? S.at(h.seal) : p;
                const wx = clamp(x1 - 8 * k, p.l + p.w * .3, p.l + p.w * .82), wy = bar.t + bar.h * .5, dir = wx > S.w * .5 ? -1 : 1, a = dir > 0 ? 2.05 : 1.09, far = wy + L + 40;
                const beat = (t) => BEATS.reduce((s, b, i) => s + (t > b ? Math.exp(-(t - b) / (70 + i * 25)) * Math.min(1, (t - b) / 26) * [.45, .8, 1.35][i] : 0), 0), down = (t) => both(part(t, LEAN[0], LEAN[1])) * (1 - out(part(t, RISE[0], RISE[1]), 2.6));
                S.move(h.b, Array.from({ length: 81 }, (_, i) => { const t = (END - 40) * i / 80, j = t > HIT ? Math.sin((t - HIT) / 16) * 7 * Math.exp(-(t - HIT) / 75) : 0, d = down(t), b = beat(t), up = Math.sin(part(t, RISE[0] + 40, RISE[1] + 200) * Math.PI), roar = part(t, RISE[0], RISE[1]) * (1 - part(t, RISE[1] + 120, RISE[1] + 260)) * Math.sin(t / 12) * 1.7; return { transform: i === 80 ? 'none' : `translate(${(j + roar).toFixed(1)}px, ${(9 * k * d - 8 * k * up - 2 * b).toFixed(1)}px) rotate(${(-dir * 9 * d + roar * .3).toFixed(2)}deg) scale(${(1 + .035 * b + .04 * up).toFixed(3)}, ${(1 + .05 * b).toFixed(3)})` }; }), { duration: END - 40, easing: 'linear' });
                let hit = false, back = false, broke = false, n = 0;
                let list = [];
                let drops = [];
                S.run((t, dt) => {
                    var _a;
                    if (!hit && t >= HIT) {
                        hit = true;
                        h.fill.style.width = '0%';
                        (_a = h.seal) === null || _a === void 0 ? void 0 : _a.style.setProperty('--hp-fill', '0%');
                        if (num)
                            num.textContent = '0';
                        const m = Math.max(4, Math.round(f.w / 30));
                        list = Array.from({ length: m }, (_, i) => { const w = f.w / m; return { pts: [[-w / 2 + rnd(-3, 3), -f.h / 2], [w / 2, -f.h / 2 + rnd(0, 3)], [w / 2 + rnd(-4, 2), f.h / 2], [-w / 2, f.h / 2]], x: f.l + w * (i + .5), y: f.t + f.h / 2, vx: rnd(-90, 90), vy: rnd(-230, -40), a: 0, w: rnd(-9, 9), c: 'rgb(196, 70, 62)' }; });
                        drops = Array.from({ length: 26 }, () => ({ x: wx, y: wy, vx: rnd(-230, 230), vy: rnd(-250, 40), r: rnd(1.6, 4) * k }));
                        for (let i = 24; i--;)
                            F.spark(wx, wy, rnd(-240, 240), rnd(-300, 60), type || 'blood', { life: rnd(.2, .5) });
                        shove(S, { x: wx, y: wy }, { push: 9, far: 170, skip: (x) => x === h.b });
                    }
                    while (n < 3 && t >= BEATS[n]) {
                        const z = n++;
                        for (let i = 6 + z * 7; i--;) {
                            const b = rnd(0, TAU), v = rnd(60, 130 + z * 110);
                            F.spark(seal.x, seal.y, Math.cos(b) * v, Math.sin(b) * v, 'blood', { life: rnd(.2, .45) });
                        }
                        shove(S, p, { push: 2 + z * 4, far: 110 + z * 60, skip: (x) => x === h.b });
                    }
                    const be = beat(t);
                    if (be > .02)
                        F.light(F.lo, seal.x, seal.y, (40 + 60 * be) * k, Math.min(.7, .6 * be), '235, 60, 50');
                    if (hit && !back)
                        for (const d of drops) {
                            if (t < RISE[0]) {
                                if (d.vx || d.vy) {
                                    d.vy += 1100 * dt;
                                    d.x += d.vx * dt;
                                    d.y += d.vy * dt;
                                    if (d.y > p.t + p.h + 16 * k + d.r * 3 && d.vy > 0) {
                                        d.vx = d.vy = 0;
                                    }
                                }
                            }
                            else {
                                const q = inn(part(t, RISE[0], RISE[1] + 30), 1.7);
                                d.x = mix(d.x, seal.x, q * .5);
                                d.y = mix(d.y, seal.y, q * .5);
                            }
                            g.beginPath();
                            g.ellipse(d.x, d.y, d.r * (d.vx || d.vy ? 1 : 1.5), d.r * (d.vx || d.vy ? 1 : .7), 0, 0, TAU);
                            ink(g, '#c22a2a', 1.1, '#4a0a0e');
                        }
                    const go = inn(part(t, HIT - 130, HIT), 1.3), out0 = out(part(t, RISE[0], RISE[1] + 40), 1.4), d = down(t), sx = wx, sy = wy + 9 * k * d + (wx - p.x) * Math.sin(-dir * 9 * d * Math.PI / 180);
                    if (t > HIT - 130 && !broke) {
                        const D = (1 - go) * far + out0 * 34 * k - 13 * k * go * (1 - out0), w = 6.4 * k, q = t > HIT ? Math.sin((t - HIT) / 13) * .07 * Math.exp(-(t - HIT) / 90) + be * .03 : 0;
                        at(g, sx - Math.cos(a) * D, sy - Math.sin(a) * D, a + q - dir * .15 * d, 1, 1, () => { g.save(); if (t > HIT) {
                            g.beginPath();
                            g.rect(-L * 2, -L, L * 2 - 13 * k * (1 - out0), L * 2);
                            g.clip();
                        } blade(g, L, w); g.restore(); });
                    }
                    if (!broke && t >= RISE[1] + 40) {
                        broke = true;
                        for (let i = 18; i--;)
                            F.spark(wx - Math.cos(a) * L * .5, wy - Math.sin(a) * L * .5, rnd(-240, 240), rnd(-260, 80), 'steel', { life: rnd(.2, .45) });
                    }
                    if (broke) {
                        const u = (t - RISE[1] - 40) / 1000, al = 1 - part(t, END - 190, END - 20);
                        if (al > 0)
                            for (const [lo, hi, m] of [[0, .42, 1], [.42, 1, -1]]) {
                                g.save();
                                g.globalAlpha = al;
                                const c = (lo + hi) / 2 * L;
                                at(g, wx - Math.cos(a) * (34 * k + c) + m * -dir * 90 * u * k, wy - Math.sin(a) * (34 * k + c) - 170 * u * k + 900 * u * u * k, a + m * u * 9, 1, 1, () => { g.translate(c, 0); blade(g, L, 6.4 * k, lo, hi); });
                                g.restore();
                            }
                    }
                    if (!back && t >= RISE[1]) {
                        back = true;
                        h.put(1);
                        h.fill.style.width = `${h.z.fill}%`;
                        if (num)
                            num.textContent = '1';
                        for (let i = 14; i--;)
                            F.spark(seal.x, seal.y, rnd(-150, 150), rnd(-170, 60), 'blood', { life: rnd(.25, .6) });
                    }
                    if (list.length)
                        fallChips(g, list, dt, 1 - part(t, HIT + 380, HIT + 640));
                    return t < END || F.busy;
                });
            } };
    },
};
