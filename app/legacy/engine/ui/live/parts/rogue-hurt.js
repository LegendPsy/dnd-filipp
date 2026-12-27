// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/rogue-hurt.js
import { part, mix, inn, out, both, rnd, clamp, shove, stage, hpLook, hpHold } from '../kit.js';
import { shot } from '../shot.js';
import { fallChips, woundType } from '../wounds.js';
import { fxStage } from '../../roll-fx/stage.js';
import { sword } from './cantrips-draw.js';
import { at } from './bard-draw.js';
export const DODGE = /(^|-)uncanny-dodge$/;
const STEEL = /^(|slash|pierce|blunt)$/;
const hp = (s) => { var _a, _b, _c; return ((_c = (((_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.form) ? s.hero.state.form.hp : (_b = s.hero.state) === null || _b === void 0 ? void 0 : _b.hp)) === null || _c === void 0 ? void 0 : _c.cur) || 0; };
const HIT = 330, REST = 760, END = 1180;
export const uncanny = {
    id: 'body.dodge',
    when: ({ a, b, cmds }) => {
        var _a, _b, _c, _d;
        const x = hp(a), y = hp(b), same = (((_b = (_a = a.hero.state) === null || _a === void 0 ? void 0 : _a.form) === null || _b === void 0 ? void 0 : _b.id) || '') === (((_d = (_c = b.hero.state) === null || _c === void 0 ? void 0 : _c.form) === null || _d === void 0 ? void 0 : _d.id) || '');
        return same && y < x && y > 0 && cmds.some((c) => c.t === 'hp.damage' && [c.by, ...(c.also || [])].some((id) => DODGE.test(id || ''))) ? { type: woundType(cmds) } : null;
    },
    pre: ({ app }) => hpLook(app),
    post: ({ app }, { type }, was) => {
        const h = hpHold(app, was);
        if (!h)
            return null;
        h.put(0);
        return { drop: () => h.put(1), go: () => {
                const S = stage(app, { end: () => h.put(1) }), pad = document.createElement('canvas');
                pad.className = 'r2-fx';
                S.layer.prepend(pad);
                const F = fxStage(S.layer, () => pad, () => null), g = S.g, k = clamp(S.w / 402, 1, 1.35);
                F.run(() => false);
                S.back(() => F.clear());
                const body = S.at(h.b), bar = S.at(h.bar), f = S.at(h.fill), whole = f.w / Math.max(.01, h.a.fill / 100), x1 = Math.min(f.l + whole * h.a.fill / 100, bar.l + bar.w - 6), x0 = Math.min(x1 - 9, f.l + whole * h.z.fill / 100), x00 = Math.max(f.l, x0 * 2 - x1), cy = f.t + f.h / 2;
                const pic = shot(h.b, 2), steel = STEEL.test(type), L = 118 * k, A = Math.atan2(.8, .62), C = Math.cos(A), N = Math.sin(A), aim = { x: x0, y: cy }, far = Math.max(aim.x / C, aim.y / N) + L + 30, gone = Math.max((S.w - aim.x) / C, 460) + L, hue = ['--fx-hp-lo', '--fx-hp-hi'].map((n) => getComputedStyle(h.b).getPropertyValue(n).split(',').map(Number)), tone = `rgb(${hue[0].map((v, i) => Math.round(mix(v, hue[1][i], .4)))})`;
                const lean = (t) => both(part(t, HIT - 170, HIT - 10)) * (1 - both(part(t, REST, END - 60))), D = { x: -13 * k, y: 7 * k, r: -5 };
                S.move(h.b, Array.from({ length: 41 }, (_, i) => { const t = END * i / 40, q = lean(t), j = t > HIT ? Math.sin((t - HIT) / 26) * 3 * Math.exp(-(t - HIT) / 90) : 0; return { transform: `perspective(420px) translate(${(D.x * q + j).toFixed(1)}px, ${(D.y * q).toFixed(1)}px) rotate(${(D.r * q).toFixed(2)}deg) rotateX(${(-34 * q).toFixed(1)}deg)`, offset: i / 40 }; }), { duration: END });
                const half = (m, d, a) => { if (!pic)
                    return; g.save(); g.globalAlpha = a; g.translate(m * d * N, -m * d * C); g.beginPath(); const [px, py] = [aim.x, aim.y], B = 900; g.moveTo(px - C * B, py - N * B); g.lineTo(px + C * B, py + N * B); g.lineTo(px + C * B + m * N * B, py + N * B - m * C * B); g.lineTo(px - C * B + m * N * B, py - N * B - m * C * B); g.closePath(); g.clip(); g.drawImage(pic.canvas, body.l, body.t, body.w, body.h); g.restore(); };
                let cut = false, last = -far;
                let list = [];
                S.run((t, dt) => {
                    const q = lean(t), s = t - HIT;
                    if (q > .06 && s < 0)
                        half(1, 0, .5 * q), half(-1, 0, .5 * q);
                    else if (s >= 0 && s < 330)
                        for (const m of [-1, 1])
                            half(m, 20 * k * out(s / 330), .5 * (1 - inn(s / 330, 1.3)));
                    const go = t < HIT ? inn(part(t, 90, HIT), 1.7) : 1, past = s > 0 ? inn(part(s, 0, 210), .9) : 0, d = -far * (1 - go) + gone * past, X = aim.x + C * d, Y = aim.y + N * d;
                    if (t > 90 && past < 1) {
                        const tail = Math.min(150 * k, 40 * k + 220 * k * go);
                        const l = g.createLinearGradient(X - C * (L + tail), Y - N * (L + tail), X, Y);
                        l.addColorStop(0, 'rgba(226, 236, 255, 0)');
                        l.addColorStop(1, steel ? 'rgba(238, 244, 255, .55)' : 'rgba(255, 240, 214, .35)');
                        g.beginPath();
                        g.moveTo(X, Y);
                        g.lineTo(X - C * (L + tail) - N * 2, Y - N * (L + tail) + C * 2);
                        g.lineTo(X - C * L * .5 + N * 9 * k, Y - N * L * .5 - C * 9 * k);
                        g.closePath();
                        g.fillStyle = l;
                        g.fill();
                        if (steel)
                            at(g, X - C * L, Y - N * L, A, 1, 1, () => sword(g, L, 6.4 * k));
                        else {
                            F.light(g, X, Y, 26 * k, .5, '255, 246, 230');
                            for (let i = Math.ceil((d - last) / (9 * k)); i-- > 0;) {
                                const z = d - rnd(0, d - last);
                                F.puff(type, aim.x + C * z, aim.y + N * z, rnd(-30, 30) + C * 60, rnd(-30, 30) + N * 60, 9 * k, rnd(13, 24) * k, rnd(.14, .34), { add: true });
                            }
                        }
                        last = d;
                    }
                    if (!cut && s >= 0) {
                        cut = true;
                        h.put(1);
                        shove(S, { x: x0, y: bar.t }, { push: 6, far: 120, ms: 280, skip: (n) => n === h.b });
                        const w = x1 - x0, H = f.h, ox = D.x, oy = D.y;
                        list = [{ pts: [[-w / 2 - 3, -H / 2], [w / 2, -H / 2], [w / 2, H / 2], [-w / 2 + 3, H / 2]], x: x0 + w / 2 + ox, y: cy + oy, vx: 70, vy: -190, a: 0, w: 5.5, c: tone }];
                        for (let i = 26; i--;) {
                            const a = A + rnd(-.5, .5), v = rnd(120, 520);
                            F.spark(x0 + ox, cy + oy, Math.cos(a) * v, Math.sin(a) * v, steel ? 'steel' : type, { life: rnd(.18, .45) });
                        }
                    }
                    if (s > 0 && s < 130)
                        for (let i = Math.floor(170 * dt + Math.random()); i--;)
                            F.spark(mix(x0, x00, s / 130) + D.x, f.t + D.y + rnd(-1, 2), rnd(-160, 20), rnd(-220, -60), steel ? 'steel' : type, { life: rnd(.14, .34) });
                    if (list.length)
                        fallChips(g, list, dt, 1 - part(s, 480, 720));
                    return t < END || F.busy;
                });
            } };
    },
};
