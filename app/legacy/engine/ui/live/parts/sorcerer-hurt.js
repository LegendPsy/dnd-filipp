// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/sorcerer-hurt.js
import { part, mix, inn, out, both, rnd, clamp, shove, stage, hpLook, hpHold } from '../kit.js';
import { fallChips, woundType } from '../wounds.js';
import { fxStage } from '../../roll-fx/stage.js';
import { line, murk, shade } from './sorcerer-draw.js';
import { at } from './druid-draw.js';
const ACT = 'strength-of-the-grave';
const hp = (s) => { var _a, _b, _c, _d; return (((_b = (_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.form) === null || _b === void 0 ? void 0 : _b.hp) ? 0 : ((_d = (_c = s.hero.state) === null || _c === void 0 ? void 0 : _c.hp) === null || _d === void 0 ? void 0 : _d.cur) || 0); };
const spent = (s) => { var _a, _b; return ((_b = (_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.res) === null || _b === void 0 ? void 0 : _b[ACT]) || 0; };
const HIT = 130, SINK = [330, 640], GRAB = [560, 760], PUSH = [1010, 1190], CLOSE = [1230, 1480];
export const grave = {
    id: 'body.grave',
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
                const p = S.at(h.b), bar = S.at(h.bar), f = S.at(h.fill), x1 = f.l + f.w, W = Math.min(p.w, 230 * k), slit = p.t + p.h + 26 * k, s = 58 * k, down = Math.max(20, 24 * k), num = (h.b.querySelector('.tile-v b'));
                const fall = (t) => both(part(t, SINK[0], SINK[1])) * (1 - out(part(t, PUSH[0], PUSH[1]), 2.4)), strain = (t) => part(t, GRAB[1], GRAB[1] + 90) * (1 - part(t, PUSH[0], PUSH[0] + 40));
                S.move(h.b, Array.from({ length: 61 }, (_, i) => { const t = CLOSE[1] * i / 60, q = fall(t), j = t > HIT ? Math.sin((t - HIT) / 17) * 6 * Math.exp(-(t - HIT) / 80) : 0, z = strain(t), up = Math.sin(part(t, PUSH[1] - 40, PUSH[1] + 150) * Math.PI); return { transform: `perspective(520px) translate(${(j + Math.sin(t / 13) * 1.2 * z).toFixed(1)}px, ${(down * q - 6 * z - 7 * up).toFixed(1)}px) rotate(${(-7 * q * (1 - .75 * z)).toFixed(2)}deg) rotateX(${(26 * q).toFixed(1)}deg)`, filter: `brightness(${(1 - .45 * q + .35 * up).toFixed(2)}) saturate(${(1 - .5 * q).toFixed(2)})`, offset: i / 60 }; }), { duration: CLOSE[1] });
                let hit = false, back = false, gap = false;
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
                            F.spark(rnd(f.l, x1), f.t + f.h / 2, rnd(-220, 220), rnd(-300, 40), type || 'blood', { life: rnd(.2, .5) });
                        shove(S, { x: p.x, y: bar.t }, { push: 8, far: 150, skip: (n0) => n0 === h.b });
                    }
                    const open = both(part(t, SINK[0] - 60, SINK[0] + 170)) * (1 - both(part(t, CLOSE[0], CLOSE[1])));
                    if (open > .01) {
                        F.light(F.lo, p.x, slit, W * .7, .34 * open, '140, 104, 230');
                        murk(F.lo, line(26, (q) => [p.x + (q - .5) * W * (1 + .12 * open) * Math.min(1, open * 1.6), slit + Math.sin(q * 9 + 1) * 3 * k]), 15 * k * open, 1, t);
                        if (Math.random() < 34 * dt)
                            F.puff('necro', p.x + rnd(-.45, .45) * W, slit, rnd(-20, 20), rnd(-60, -14), 4 * k, rnd(10, 20) * k, rnd(.3, .6), { a: .6 * open, lo: true });
                    }
                    const rise = both(part(t, GRAB[0] - 80, GRAB[1])) * (1 - inn(part(t, PUSH[1] + 20, CLOSE[1] - 40), 1.6)), grip = both(part(t, GRAB[1] - 90, GRAB[1])) * (1 - part(t, PUSH[1], PUSH[1] + 70)), q = fall(t), z = strain(t);
                    if (rise > .01)
                        for (const m of [-1, 1]) {
                            const x = p.x + m * W * .3, edge = p.t + p.h + down * q - 6 * z + m * -4 * q, y = mix(slit + s * .9, Math.min(slit + s * .2, edge + s * .5), rise);
                            g.save();
                            g.beginPath();
                            g.rect(0, 0, S.w, slit + 5 * k);
                            g.clip();
                            at(g, x + Math.sin(t / 12 + m) * 1.2 * z, y, m * mix(.18, .04, grip), 1, 1, () => shade(g, s, grip, m));
                            g.restore();
                        }
                    if (!back && t >= PUSH[1]) {
                        back = true;
                        h.put(1);
                        h.fill.style.width = `${h.z.fill}%`;
                        if (num)
                            num.textContent = '1';
                        const c = h.seal ? S.at(h.seal) : p;
                        for (let i = 20; i--;)
                            F.spark(c.x, c.y, rnd(-150, 150), rnd(-170, 60), 'blood', { life: rnd(.25, .6) });
                        shove(S, p, { push: 6, far: 140, skip: (n0) => n0 === h.b });
                    }
                    if (!gap && t >= CLOSE[1] - 30) {
                        gap = true;
                        for (let i = 12; i--;)
                            F.puff('dust', p.x + rnd(-.5, .5) * W, slit, rnd(-70, 70), rnd(-30, 10), 4 * k, rnd(9, 16) * k, rnd(.2, .4), { a: .5 });
                    }
                    if (list.length)
                        fallChips(g, list, dt, 1 - part(t, HIT + 420, HIT + 700));
                    return t < CLOSE[1] || F.busy;
                });
            } };
    },
};
