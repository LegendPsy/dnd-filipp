// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/monk-hurt.js
import { part, mix, inn, out, both, rnd, clamp, shove, stage, hpLook, hpHold } from '../kit.js';
import { fallChips, woundType } from '../wounds.js';
import { fxStage } from '../../roll-fx/stage.js';
import { spring } from './fighter-draw.js';
import { at, BONE, bony, hand, over, poly } from './monk-draw.js';
const ACT = 'mastery-of-death';
const hp = (s) => { var _a, _b, _c, _d; return (((_b = (_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.form) === null || _b === void 0 ? void 0 : _b.hp) ? 0 : ((_d = (_c = s.hero.state) === null || _c === void 0 ? void 0 : _c.hp) === null || _d === void 0 ? void 0 : _d.cur) || 0); };
const ki = (s) => { var _a, _b; return ((_b = (_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.res) === null || _b === void 0 ? void 0 : _b.ki) || 0; };
const HIT = 130, RISE = [260, 470], GRIP = [450, 540], PULL = [540, 800], CATCH = 850, TWIST = [930, 1060], CRUMB = [1130, 1420], END = 1640;
export const mastery = {
    id: 'body.mastery',
    when: ({ a, b, cmds }) => (hp(a) > 0 && hp(b) === 1 && ki(b) > ki(a) && b.sheet.acts.some((x) => x.id === ACT) && cmds.some((c) => c.t === 'hp.damage') ? { type: woundType(cmds) } : null),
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
                const p = S.at(h.b), bar = S.at(h.bar), f = S.at(h.fill), sp = h.seal ? S.at(h.seal) : p, num = (h.b.querySelector('.tile-v b')), foot = bar.t + bar.h, s = 13 * k, hy = sp.y, LOW = 17 * k;
                const gap = { x: sp.x - 4 * k, y: Math.max(sp.t + sp.h, foot) + 46 * k }, drag = (t) => (t < TWIST[0] + 60 ? LOW * both(over(t, PULL)) + Math.sin(t / 19) * 1.2 * part(t, PULL[0], PULL[1]) : LOW * (1 - spring(part(t, TWIST[0] + 60, TWIST[0] + 380))));
                const frames = (fn) => Array.from({ length: 71 }, (_, i) => ({ transform: fn(END * i / 70), offset: i / 70 }));
                S.move(h.seal, frames((t) => { const d = t < PULL[0] ? 0 : drag(t), sq = both(over(t, GRIP)) * (t < TWIST[0] + 60 ? 1 : 0); return `translate(0px, ${d.toFixed(1)}px) scale(${(1 - .12 * sq).toFixed(3)}, ${(1 + .05 * sq).toFixed(3)})`; }), { duration: END });
                S.move(h.b, frames((t) => { const j = t > HIT ? Math.sin((t - HIT) / 17) * 6 * Math.exp(-(t - HIT) / 80) : 0, d = t < PULL[0] ? 0 : drag(t); return `translate(${j.toFixed(1)}px, ${(d * .3).toFixed(1)}px) rotate(${(d * .11).toFixed(2)}deg)`; }), { duration: END });
                const bones = Array.from({ length: 26 }, (_, i) => ({ u: i / 25, x: rnd(-6, 6) * k, vx: rnd(-46, 46) * k, a: rnd(0, 6), w: rnd(-8, 8), r: rnd(2.2, 5.4) * k })), teeth = Array.from({ length: 9 }, () => rnd(.6, 1.3));
                let hit = false, open = false, grab = false, crack = false, one = false;
                let list = [];
                S.run((t, dt) => {
                    var _a;
                    if (!hit && t >= HIT) {
                        hit = true;
                        h.fill.style.width = '0%';
                        (_a = h.seal) === null || _a === void 0 ? void 0 : _a.style.setProperty('--hp-fill', '0%');
                        if (num)
                            num.textContent = '0';
                        const n = Math.max(4, Math.round(f.w / 26));
                        list = Array.from({ length: n }, (_, i) => { const w = f.w / n; return { pts: [[-w / 2 + rnd(-3, 3), -f.h / 2], [w / 2, -f.h / 2 + rnd(0, 3)], [w / 2 + rnd(-4, 2), f.h / 2], [-w / 2, f.h / 2]], x: f.l + w * (i + .5), y: f.t + f.h / 2, vx: rnd(-90, 90), vy: rnd(-230, -40), a: 0, w: rnd(-9, 9), c: 'rgb(196, 70, 62)' }; });
                        for (let i = 30; i--;)
                            F.spark(rnd(f.l, f.l + f.w), f.t + f.h / 2, rnd(-220, 220), rnd(-300, 40), type || 'blood', { life: rnd(.2, .5) });
                        shove(S, { x: p.x, y: bar.t }, { push: 8, far: 150, skip: (n0) => n0 === h.b });
                    }
                    const wide = 9 * k * spring(part(t, RISE[0] - 60, RISE[0] + 120)) * (1 - both(part(t, CRUMB[1] - 60, END - 40))), W = 27 * k;
                    if (wide > .2) {
                        const lip = (m) => teeth.map((q, i) => { const u = i / 8 * 2 - 1; return ([gap.x + u * W, gap.y + m * wide * (1 - u * u) * q]); });
                        const [A, B] = [lip(-1), lip(1)];
                        poly(g, [...A, ...[...B].reverse()], true);
                        g.fillStyle = 'rgba(12, 9, 16, .92)';
                        g.fill();
                        for (const l of [A, B]) {
                            poly(g, l, false);
                            g.strokeStyle = l === A ? 'rgba(236, 226, 206, .5)' : '#f3ead4';
                            g.lineWidth = 1.7 * k;
                            g.stroke();
                        }
                    }
                    if (!open && t >= RISE[0] - 40) {
                        open = true;
                        for (let i = 14; i--;)
                            F.puff('dust', gap.x + rnd(-1, 1) * W, gap.y, rnd(-90, 90), rnd(-120, -10), 4 * k, rnd(9, 17) * k, rnd(.25, .5), { a: .65 });
                    }
                    const up = out(over(t, RISE), 1.7), grip = t < TWIST[0] ? both(over(t, GRIP)) : 1 - out(over(t, TWIST), 1.6), tw = out(over(t, TWIST), 1.7), fall = part(t, CRUMB[0], CRUMB[0] + 40), wy = mix(gap.y + 40 * k, hy + 27 * k, up) + (t < PULL[0] ? 0 : t < TWIST[0] ? drag(t) : LOW * (1 - part(t, TWIST[0], CRUMB[0])) + 10 * k * tw), wx = sp.x + 2 * k * Math.sin(t / 23) * grip - 4 * k * tw;
                    if (up > 0 && fall < 1) {
                        g.save();
                        g.globalAlpha = 1 - fall;
                        g.beginPath();
                        g.rect(gap.x - 90 * k, -99, 180 * k, gap.y + 99 + 2 * k);
                        g.clip();
                        at(g, wx, wy, -Math.PI / 2 + .1 * tw, .55, .55, () => bony(g, 25 * k, grip, .9 * tw, 7));
                        g.restore();
                    }
                    if (t > CRUMB[0])
                        for (const b of bones) {
                            const u = (t - CRUMB[0]) / 1000, y = mix(wy - 26 * k, gap.y, b.u) + 520 * k * u * u, al = 1 - part(y, gap.y - 6 * k, gap.y + 4 * k);
                            if (al <= 0)
                                continue;
                            const x = mix(wx, gap.x, b.u) + b.x + b.vx * u * (1 - part(y, gap.y - 60 * k, gap.y));
                            g.save();
                            g.globalAlpha = al;
                            at(g, x, y, b.a + b.w * u, 1, 1, () => { g.beginPath(); g.roundRect(-b.r, -b.r * .42, b.r * 2, b.r * .84, b.r * .4); g.fillStyle = BONE[1]; g.fill(); g.strokeStyle = BONE[0]; g.lineWidth = .9; g.stroke(); });
                            g.restore();
                        }
                    const q = t < CATCH ? inn(part(t, CATCH - 130, CATCH), 1.6) : 1 - out(part(t, CRUMB[0] + 20, CRUMB[0] + 230), 1.5);
                    if (q > 0) {
                        const x0 = sp.x - 74 * k, y0 = foot - 14 * k, tx = wx + 7 * k, ty = wy + 8 * k + 4 * k * tw, a = Math.atan2(ty - y0, tx - x0), L = Math.hypot(tx - x0, ty - y0) * q, o = t < CATCH ? .8 : .05;
                        g.save();
                        g.beginPath();
                        g.rect(-99, foot + 1, S.w + 200, S.h);
                        g.clip();
                        at(g, x0 + Math.cos(a) * L, y0 + Math.sin(a) * L, a + .55 * tw, 1, 1, () => hand(g, s, { ext: [o, o, o, o], thumb: t < CATCH ? .8 : 0, arm: Math.max(3, L / s + 1) }));
                        g.restore();
                    }
                    if (!grab && t >= CATCH) {
                        grab = true;
                        for (let i = 12; i--;)
                            F.spark(wx, wy, rnd(-180, 180), rnd(-160, 60), 'paper', { life: rnd(.2, .4) });
                    }
                    if (!crack && t >= TWIST[0] + 60) {
                        crack = true;
                        for (let i = 24; i--;)
                            F.spark(wx, wy, rnd(-260, 260), rnd(-280, 40), i % 3 ? 'paper' : 'necro', { life: rnd(.25, .6) });
                        shove(S, { x: wx, y: wy }, { push: 6, far: 130, skip: (n0) => n0 === h.b });
                    }
                    if (!one && t >= TWIST[0] + 130) {
                        one = true;
                        h.put(1);
                        h.fill.style.width = `${h.z.fill}%`;
                        if (num)
                            num.textContent = '1';
                        for (let i = 18; i--;)
                            F.spark(sp.x + rnd(-14, 14) * k, sp.y + rnd(-12, 6) * k, rnd(-150, 150), rnd(-190, 40), 'heal', { life: rnd(.3, .6) });
                    }
                    if (list.length)
                        fallChips(g, list, dt, 1 - part(t, HIT + 420, HIT + 700));
                    return t < END || F.busy;
                });
            } };
    },
};
