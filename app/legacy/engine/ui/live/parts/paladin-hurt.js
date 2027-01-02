// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/paladin-hurt.js
import { part, mix, inn, out, both, rnd, clamp, shove, stage, hpLook, hpHold } from '../kit.js';
import { fallChips, woundType } from '../wounds.js';
import { fxStage } from '../../roll-fx/stage.js';
import { ribbon } from './sorcerer-draw.js';
import { at, leaf } from './druid-draw.js';
import { hill, hump, line, over } from './paladin-draw.js';
const ACT = 'undying-sentinel';
const hp = (s) => { var _a, _b, _c, _d; return (((_b = (_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.form) === null || _b === void 0 ? void 0 : _b.hp) ? 0 : ((_d = (_c = s.hero.state) === null || _c === void 0 ? void 0 : _c.hp) === null || _d === void 0 ? void 0 : _d.cur) || 0); };
const spent = (s) => { var _a, _b; return ((_b = (_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.res) === null || _b === void 0 ? void 0 : _b[ACT]) || 0; };
const HIT = 130, FALL = [300, 660], ROOT = [480, 800], UP = [850, 1080], BUD = [1060, 1270], END = 1560;
export const sentinel = {
    id: 'body.sentinel',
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
                const p = S.at(h.b), bar = S.at(h.bar), f = S.at(h.fill), W = Math.min(bar.w, 230 * k), num = (h.b.querySelector('.tile-v b')), foot = bar.t + bar.h;
                const tilt = (t) => 15 * inn(part(t, FALL[0], FALL[1]), 1.8) * (1 - over(part(t, UP[0], UP[1] + 160))) + Math.sin(t / 15) * .7 * hill(t, ROOT[1] - 120, ROOT[1], UP[0], UP[0] + 40), px = -p.w * .42, py = foot - p.y;
                const pose = (t) => { const a = tilt(t) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return { a, x: px - (px * c - py * s), y: py - (px * s + py * c) }; };
                S.move(h.b, Array.from({ length: 71 }, (_, i) => { const t = END * i / 70, q = pose(t), j = t > HIT ? Math.sin((t - HIT) / 17) * 6 * Math.exp(-(t - HIT) / 80) : 0, dim = part(t, HIT, HIT + 90) * (1 - part(t, UP[1], BUD[1])); return { transform: `translate(${(q.x + j).toFixed(1)}px, ${q.y.toFixed(1)}px) rotate(${(q.a * 180 / Math.PI).toFixed(2)}deg)`, filter: `brightness(${(1 - .35 * dim + .3 * hump(t, BUD[0], END)).toFixed(2)}) saturate(${(1 - .5 * dim).toFixed(2)})`, offset: i / 70 }; }), { duration: END });
                const roots = Array.from({ length: 9 }, (_, i) => { const u = (i + .5) / 9 - .5; return { u, x: bar.x + u * W * 1.06, L: rnd(38, 64) * k, bend: rnd(-.7, .7) + u * 1.2, T: Math.abs(u) * 170, w: rnd(3, 4.8) * k }; });
                let hit = false, back = false, bit = false;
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
                    const q = pose(t), c = Math.cos(q.a), s = Math.sin(q.a), pull = both(part(t, ROOT[1], UP[0])) * (1 - part(t, UP[0], UP[1])), gone = part(t, BUD[1] - 40, END - 30);
                    for (const r of roots) {
                        const grow = out(part(t, ROOT[0] + r.T, ROOT[1] - 60 + r.T * .6), 1.7) * (1 - inn(clamp(gone * 1.2 - Math.abs(r.u) * .3), 1.4));
                        if (grow <= .02)
                            continue;
                        const X = bar.x - p.x + r.u * W, x0 = p.x + q.x + X * c - py * s, y0 = p.y + q.y + X * s + py * c - 3, x1 = r.x + r.bend * 20 * k, y1 = foot + r.L;
                        const pts = line(16, (u) => ([mix(x0, x1, u) + Math.sin(u * Math.PI) * r.bend * 15 * k * (1 - .8 * pull) + Math.sin(u * 7 + r.u * 9) * 3.4 * k * (1 - pull), mix(y0, y1, u)]), 0, grow);
                        for (const [z, col] of ([[1.6, '#1c140c'], [1.05, '#7a5a34'], [.34, pull > .3 ? '#d8f0a0' : '#c9a468']])) {
                            ribbon(g, pts, (u) => r.w * z * (1 - .72 * u));
                            g.fillStyle = col;
                            g.fill();
                        }
                        if (grow > .7)
                            for (const m of [-1, 1]) {
                                const [x, y] = pts[11], [x2, y2] = [x + m * 11 * k * grow, y + 10 * k * grow];
                                g.beginPath();
                                g.moveTo(x, y);
                                g.quadraticCurveTo(x + m * 7 * k, y + 2, x2, y2);
                                g.lineCap = 'round';
                                g.strokeStyle = '#1c140c';
                                g.lineWidth = 3.6 * k;
                                g.stroke();
                                g.strokeStyle = '#7a5a34';
                                g.lineWidth = 2 * k;
                                g.stroke();
                            }
                    }
                    if (!bit && t >= ROOT[1] - 60) {
                        bit = true;
                        for (let i = 16; i--;)
                            F.puff('dust', bar.x + rnd(-.5, .5) * W, foot + rnd(34, 58) * k, rnd(-60, 60), rnd(-50, 0), 4 * k, rnd(9, 17) * k, rnd(.25, .5), { a: .65 });
                    }
                    const sp = h.seal ? S.at(h.seal) : p, bud = over(part(t, BUD[0], BUD[1])) * (1 - inn(part(t, END - 150, END), 1.6));
                    if (bud > .02) {
                        F.light(g, sp.x, sp.y, 40 * k * bud, .5, '176, 236, 120');
                        g.beginPath();
                        g.moveTo(sp.x, sp.y + 8 * k);
                        g.quadraticCurveTo(sp.x - 2 * k, sp.y - 4 * k, sp.x, sp.y - 13 * k * bud);
                        g.lineCap = 'round';
                        g.strokeStyle = '#1c3a14';
                        g.lineWidth = 5 * k;
                        g.stroke();
                        g.strokeStyle = '#9ccf6a';
                        g.lineWidth = 2.8 * k;
                        g.stroke();
                        for (const m of [-1, 1])
                            at(g, sp.x, sp.y - 11 * k * bud, -Math.PI / 2 + m * mix(.1, .95, bud), bud, bud * m, () => leaf(g, 19 * k, m > 0 ? '#b6e27a' : '#7fbf5a'));
                    }
                    if (!back && t >= BUD[0]) {
                        back = true;
                        h.put(1);
                        h.fill.style.width = `${h.z.fill}%`;
                        if (num)
                            num.textContent = '1';
                        for (let i = 22; i--;)
                            F.spark(sp.x, sp.y, rnd(-150, 150), rnd(-190, 40), 'leaf', { life: rnd(.3, .7) });
                        shove(S, p, { push: 6, far: 140, skip: (n0) => n0 === h.b });
                    }
                    if (list.length)
                        fallChips(g, list, dt, 1 - part(t, HIT + 420, HIT + 700));
                    return t < END || F.busy;
                });
            } };
    },
};
