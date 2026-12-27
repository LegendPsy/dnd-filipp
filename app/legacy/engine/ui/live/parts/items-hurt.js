// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/items-hurt.js
import { both, clamp, hpHold, hpLook, inn, out, part, rnd, shove, stage } from '../kit.js';
import { fallChips, woundType } from '../wounds.js';
import { fxStage } from '../../roll-fx/stage.js';
import { plateGuard } from './items-b.js';
import { fade } from './items-kit.js';
import { TONES } from './items-tone.js';
export const SAVERS = new Map();
const hp = (s) => { var _a, _b, _c; return ((_c = (((_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.form) ? s.hero.state.form.hp : (_b = s.hero.state) === null || _b === void 0 ? void 0 : _b.hp)) === null || _c === void 0 ? void 0 : _c.cur) || 0; };
const spent = (s, id) => { var _a, _b; return ((_b = (_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.res) === null || _b === void 0 ? void 0 : _b[id]) || 0; };
const FLY = 380, HIT = 760, SOAK = [900, 1650], STAY = 1050, END = 2300;
export const saved = {
    id: 'body.saved',
    when: ({ a, b, cmds }) => {
        var _a, _b, _c, _d;
        const x = hp(a), y = hp(b), c = cmds.find((v) => v.t === 'hp.damage');
        if (!c || !(x > 0) || (((_b = (_a = a.hero.state) === null || _a === void 0 ? void 0 : _a.form) === null || _b === void 0 ? void 0 : _b.id) || '') !== (((_d = (_c = b.hero.state) === null || _c === void 0 ? void 0 : _c.form) === null || _d === void 0 ? void 0 : _d.id) || ''))
            return null;
        if (c.dodge && y >= x && SAVERS.has(c.by))
            return { by: c.by, type: woundType(cmds), last: false };
        if (y !== 1)
            return null;
        const by = [...SAVERS.keys()].find((id) => { var _a; return ((_a = SAVERS.get(id)) === null || _a === void 0 ? void 0 : _a.a.hook) === 'relentless' && spent(b, id) > spent(a, id); });
        return by ? { by, type: woundType(cmds), last: true } : null;
    },
    pre: ({ app }) => hpLook(app),
    post: ({ app }, { by, type, last }, was) => {
        const h = hpHold(app, was), thing = SAVERS.get(by);
        if (!h || !thing)
            return null;
        h.put(0);
        return { drop: () => h.put(1), go: () => {
                const S = stage(app, { end: () => h.put(1) }), pad = document.createElement('canvas');
                pad.className = 'r2-fx';
                S.layer.prepend(pad);
                const F = fxStage(S.layer, () => pad, () => null), g = S.g, k = clamp(S.w / 402, 1, 1.35);
                F.run(() => false);
                S.back(() => F.clear());
                const bar = S.at(h.bar), body = S.at(h.b), f = S.at(h.fill), T = TONES[type] || TONES.steel, aim = { x: bar.x, y: bar.t + bar.h * .3 }, A = Math.atan2(aim.y, aim.x), C = Math.cos(A), N = Math.sin(A), far = Math.hypot(aim.x, aim.y) + 60 * k;
                const G = plateGuard(thing, STAY)(S, { body, bar, el: h.b }), H = Math.max(30 * k, bar.h + 18 * k), n = Math.max(3, Math.round(bar.w / 46));
                let hit = false, prev = far;
                let list = [];
                S.run((t, dt) => {
                    G.step(g, t, HIT);
                    const s = t - HIT;
                    if (s < 0 && t > FLY) {
                        const d = far * (1 - inn(part(t, FLY, HIT), 1.5));
                        F.light(g, aim.x - C * d, aim.y - N * d, 46 * k, .7, T.rgb);
                        for (let i = Math.ceil((prev - d) / (5 * k)); i-- > 0;) {
                            const z = d + rnd(0, prev - d);
                            F.puff(T.m, aim.x - C * z + rnd(-6, 6), aim.y - N * z + rnd(-6, 6), C * 90, N * 90, 9 * k, rnd(15, 28) * k, rnd(.16, .36), { a: .9 });
                        }
                        prev = d;
                    }
                    if (!hit && s >= 0) {
                        hit = true;
                        shove(S, { x: aim.x, y: bar.t }, { push: 9, far: 170 * k, ms: 320, skip: (e) => e === h.b });
                        S.move(h.b, [{ transform: 'none' }, { transform: `translateY(${4 * k}px)`, offset: .16 }, { transform: `translateY(${-1.5 * k}px)`, offset: .5 }, { transform: 'none' }], { duration: 360, easing: 'ease-out' });
                        for (let i = 18; i--;)
                            F.puff(T.m, aim.x + rnd(-.3, .3) * bar.w, aim.y - H * .3, rnd(-230, 230), rnd(-90, 10), 6 * k, rnd(15, 28) * k, rnd(.3, .55), { a: .8 });
                        for (let i = 34; i--;)
                            F.spark(aim.x + rnd(-20, 20), aim.y - H * .3, rnd(-320, 320), rnd(-330, -20), T.spark, { life: rnd(.2, .55) });
                        if (last) {
                            h.put(1);
                            const m = Math.max(3, Math.round(f.w / 26));
                            list = Array.from({ length: m }, (_, i) => { const w = f.w / m; return { pts: [[-w / 2 + rnd(-3, 3), -f.h / 2], [w / 2, -f.h / 2 + rnd(0, 3)], [w / 2 + rnd(-4, 2), f.h / 2], [-w / 2, f.h / 2 - rnd(0, 3)]], x: f.l + w * (i + .5), y: f.t + f.h / 2, vx: rnd(-60, 90), vy: rnd(-260, -80), a: 0, w: rnd(-5, 5), c: '#cf4a42' }; });
                        }
                    }
                    if (list.length)
                        fallChips(g, list, dt, 1 - part(s, 460, 760));
                    if (s >= 0 && s < STAY) {
                        const wide = out(part(s, 0, 260), 2), dry = both(part(t, SOAK[0], SOAK[1]));
                        g.lineCap = 'round';
                        for (let i = 0; i <= n; i++) {
                            const x = bar.l + bar.w * i / n, q = clamp(1 - Math.abs(x - aim.x) / (bar.w * .56 * wide + 1));
                            if (q <= 0)
                                continue;
                            const y = bar.t + bar.h / 2, z = H * .5 * (1 - dry);
                            for (const [w, c] of ([[7 * k, fade(T.mid, .55 * (1 - dry))], [2.6 * k, fade(T.lite, .95 * (1 - dry))]])) {
                                g.strokeStyle = c;
                                g.lineWidth = w;
                                g.beginPath();
                                g.moveTo(x, y - z);
                                g.lineTo(x, y + z);
                                g.stroke();
                            }
                        }
                        if (dry > 0 && dry < 1 && Math.random() < 60 * dt)
                            F.puff(thing.tone.m, bar.l + rnd(.1, .9) * bar.w, bar.t, rnd(-10, 10), rnd(-50, -20), 4 * k, rnd(9, 16) * k, rnd(.3, .5), { a: .5 });
                    }
                    if (!last)
                        h.put(both(part(t, SOAK[0] + 120, SOAK[1] + 150)));
                    return t < END || F.busy;
                });
            } };
    },
};
