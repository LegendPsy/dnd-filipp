// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/races-hurt.js
import { both, clamp, hpHold, hpLook, inn, mix, out, part, rnd, shove, stage } from '../kit.js';
import { woundType } from '../wounds.js';
import { fxStage } from '../../roll-fx/stage.js';
import { hold, once, ring, TAU } from './feats-kit.js';
const ACT = 'relentless-endurance';
const hp = (s) => { var _a, _b, _c, _d; return (((_b = (_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.form) === null || _b === void 0 ? void 0 : _b.hp) ? 0 : ((_d = (_c = s.hero.state) === null || _c === void 0 ? void 0 : _c.hp) === null || _d === void 0 ? void 0 : _d.cur) || 0); };
const spent = (s) => { var _a, _b; return ((_b = (_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.res) === null || _b === void 0 ? void 0 : _b[ACT]) || 0; };
const DRAIN = [90, 520], KNEEL = [380, 760], HARD = [1080, 1300], HEAVE = [[1340, 1560], [1700, 1920], [2060, 2260]], END = 2820;
function sinew(x, y, L, dir, h) { const l = [[x, y]], n = 12; for (let i = 1; i <= n; i++)
    l.push([x + dir * L * i / n, clamp(l[i - 1][1] + rnd(-.24, .24) * h, y - h * .4, y + h * .4)]); return l; }
export const endurance = {
    id: 'body.endurance',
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
                const F = fxStage(S.layer, () => pad, () => null), g = S.g, k = clamp(S.w / 402, 1, 1.3), one = once();
                F.run(() => false);
                S.back(() => F.clear());
                const p = S.at(h.b), bar = S.at(h.bar), f = S.at(h.fill), num = (h.b.querySelector('.tile-v b')), x0 = clamp(f.l + Math.min(f.w, 26 * k), bar.l + 16 * k, bar.l + bar.w - 20), dy = 13 * k;
                const low = (t) => both(part(t, KNEEL[0], KNEEL[1])) * (1 - HEAVE.reduce((a, ab) => a + out(part(t, ab[0], ab[1]), 2) / 3, 0)), strain = (t) => HEAVE.reduce((a, ab) => a + hold(t, ab[0] - 60, ab[0] + 40, ab[1], ab[1] + 60), 0), stood = (t) => ring(t - HEAVE[2][1], 120, 44) * (t > HEAVE[2][1] ? 1 : 0);
                const pose = (t) => { const d = low(t), s = strain(t); return { x: Math.sin(t / 11) * 1.6 * s + Math.sin(t / 9) * 5 * Math.exp(-t / 90), y: dy * d + 3 * stood(t) * k, r: 5.5 * d + Math.sin(t / 13) * .25 * s, z: 1 + .03 * Math.sin(part(t, HEAVE[2][0], HEAVE[2][1] + 240) * Math.PI) }; };
                S.move(h.b, Array.from({ length: 111 }, (_, i) => { const q = pose((END - 40) * i / 110); return { transform: i === 110 ? 'none' : `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px) rotate(${q.r.toFixed(2)}deg) scale(${q.z.toFixed(3)})` }; }), { duration: END - 40, easing: 'linear' });
                const veins = [[1, 1], [1, .7], [-1, .4], [1, .45]].map(([d, q]) => sinew(0, 0, (d > 0 ? bar.l + bar.w - x0 - 8 : x0 - bar.l - 4) * q, d, bar.h));
                S.run((t) => {
                    var _a;
                    const dr = part(t, DRAIN[0], DRAIN[1]), w = Math.max(0, x0 - bar.l + 3 * k), q = pose(t), a = q.r * Math.PI / 180, rx = (x0 - p.x), ry = bar.t + bar.h / 2 - p.y, X = p.x + q.x + rx * Math.cos(a) - ry * Math.sin(a), Y = p.y + q.y + rx * Math.sin(a) + ry * Math.cos(a);
                    if (t < HEAVE[2][1]) {
                        const left = mix(f.w, w, inn(dr, 1.3)) / bar.w * 100;
                        h.fill.style.width = `${left}%`;
                        (_a = h.seal) === null || _a === void 0 ? void 0 : _a.style.setProperty('--hp-fill', `${Math.round(left * (1 - .9 * dr))}%`);
                        if (num)
                            num.textContent = '0';
                    }
                    if (dr > 0 && dr < 1) {
                        const ex = mix(f.l + f.w, x0, inn(dr, 1.3));
                        for (let i = 2; i--;)
                            F.dot('d', ex, bar.t + rnd(0, bar.h), rnd(-60, 120), rnd(-140, 30), { c: ['#ff6a5c', '#7a1018'], r: rnd(1.2, 3) * k, life: rnd(.4, .8), fall: 700 });
                    }
                    one('blow', t >= 20, () => { for (let i = 22; i--;)
                        F.spark(f.l + f.w, bar.y, rnd(-240, 240), rnd(-260, 60), type || 'blood', { life: rnd(.2, .5) }); shove(S, { x: f.l + f.w, y: bar.y }, { push: 9, far: 170, skip: (x) => x === h.b }); });
                    one('knee', t >= KNEEL[1] - 80, () => { for (let i = 14; i--;)
                        F.puff('dust', p.x + rnd(-.45, .45) * p.w, p.t + p.h + dy, rnd(-160, 160), rnd(-50, 0), 6, rnd(16, 28) * k, rnd(.35, .6), { a: .85 }); shove(S, { x: p.x, y: p.t + p.h }, { push: 6, far: 130, skip: (x) => x === h.b }); });
                    const grow = both(part(t, DRAIN[1] - 60, 1060)), hard = both(part(t, HARD[0], HARD[1])), back = inn(part(t, HEAVE[2][1] - 80, HEAVE[2][1] + 120), 1.5), len = (6 + 24 * grow * (1 - .15 * hard)) * k * (1 - back), r = (4 + 4.6 * grow) * k * (1 - back), wob = Math.sin(t / 62) * 2.2 * grow * (1 - hard), y1 = Y + bar.h * .5 + len, xx = X + wob;
                    if (t > DRAIN[1] - 60 && back < 1) {
                        F.light(F.lo, xx, y1, (26 + 26 * hard) * k, .5, hard > .5 ? '255, 120, 70' : '230, 40, 40');
                        const l = g.createRadialGradient(xx - r * .35, y1 - r * .4, .5, xx, y1, r * 1.35);
                        l.addColorStop(0, '#ffd8cc');
                        l.addColorStop(.28, '#f0433c');
                        l.addColorStop(1, '#5c0a12');
                        g.beginPath();
                        g.moveTo(X - 2.4 * k, Y + bar.h * .42);
                        g.quadraticCurveTo(xx - 1.2, y1 - r * 2.2, xx - r * .8, y1 - r * .5);
                        g.arc(xx, y1, r, Math.PI + .5, -.5, true);
                        g.quadraticCurveTo(xx + 1.2, y1 - r * 2.2, X + 2.4 * k, Y + bar.h * .42);
                        g.closePath();
                        g.fillStyle = l;
                        g.fill();
                        g.strokeStyle = 'rgba(60, 6, 12, .8)';
                        g.lineWidth = 1;
                        g.stroke();
                        if (hard > 0) {
                            g.save();
                            g.clip();
                            g.globalAlpha = hard * .75;
                            g.strokeStyle = '#ffe2d2';
                            g.lineWidth = 1.1;
                            for (const [m, n, o, z] of [[-.7, -.9, .1, -.1], [.1, -.1, .8, -.5], [.1, -.1, -.1, 1], [.1, -.1, -.9, .4]]) {
                                g.beginPath();
                                g.moveTo(xx + m * r, y1 + n * r);
                                g.lineTo(xx + o * r, y1 + z * r);
                                g.stroke();
                            }
                            g.restore();
                        }
                    }
                    one('hard', t >= HARD[1] - 60, () => { for (let i = 12; i--;) {
                        const c = rnd(0, TAU);
                        F.spark(xx, y1, Math.cos(c) * rnd(40, 170), Math.sin(c) * rnd(40, 170), 'fire', { life: rnd(.2, .45), fall: 0 });
                    } });
                    const v = out(part(t, HARD[1] - 40, HEAVE[1][0]), 1.6), al = v ? 1 - part(t, HEAVE[2][1] + 60, END - 160) : 0, s = strain(t);
                    if (al > 0) {
                        g.save();
                        g.translate(X, Y);
                        g.rotate(a);
                        g.lineCap = g.lineJoin = 'round';
                        for (const [m, c] of ([[4.6, `rgba(70, 6, 14, ${.75 * al})`], [2.8, `rgba(226, 62, 50, ${.95 * al})`], [1, `rgba(255, 206, 176, ${.85 * al})`]]))
                            veins.forEach((l, j) => { const n = Math.floor(v * 12); if (n < 1)
                                return; g.beginPath(); l.slice(0, n + 1).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = c; g.lineWidth = m * (1 + .5 * s) * (1 - j * .14) * k; g.stroke(); });
                        g.restore();
                    }
                    HEAVE.forEach((ab, i) => one(`h${i}`, t >= ab[0], () => { for (let j = 6; j--;)
                        F.puff('dust', p.x + rnd(-.45, .45) * p.w, p.t + p.h + dy, rnd(-120, 120), rnd(-60, 0), 5, rnd(12, 22) * k, rnd(.3, .5), { a: .8 }); }));
                    one('up', t >= HEAVE[2][1], () => { h.put(1); for (let j = 18; j--;)
                        F.puff('dust', p.x + rnd(-.5, .5) * p.w, p.t + p.h, rnd(-260, 260), rnd(-60, 0), 6, rnd(18, 32) * k, rnd(.35, .65), { a: .9 }); for (let j = 18; j--;)
                        F.spark(X, Y, rnd(-220, 220), rnd(-260, -20), 'blood', { life: rnd(.25, .55) }); shove(S, p, { push: 9, far: 180, skip: (x) => x === h.b }); });
                    return t < END || F.busy;
                });
            } };
    },
};
