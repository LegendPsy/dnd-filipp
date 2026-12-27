// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells3b-dead.js
import { part, mix, inn, out, both, rnd, press, shove } from '../kit.js';
import { tug } from '../holds/world.js';
import { some } from '../holds/first.js';
import { jag } from '../../roll-fx/draw.js';
import { often, timed, times } from './circle1-draw.js';
import { candle } from './bard-draw.js';
import { at, hash, ink, TAU } from './druid-draw.js';
import { line, road } from './spells2a-draw.js';
import { claw, ember, imp, MOOD, shade, skull, spook, undead } from './spells3b-draw.js';
import { behind, cards, dust, dye, go, hump, near, once, rest, roomy } from './spells3b-kit.js';
import { dent } from './trace.js';
export const speakWithDead = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, RISE = 420, ASK = [560, 830, 1100, 1370, 1640], SLEEP = 1760, END = 2140, r = Math.min(30 * k, me.w * .2), seat = Math.max(v.t + r * 2.2, me.t + 3), gone = ASK.map(() => once());
    const RX = Math.min(me.w * .62, v.w * .4), cx = Math.max(v.l + RX + 16 * k, Math.min(v.l + v.w - RX - 16 * k, me.x)), fl = ASK.map((_, i) => { const a = Math.PI * (1.06 + .88 * i / 4); return ([cx + Math.cos(a) * RX, Math.max(v.t + 30 * k, seat + r * .6 + Math.sin(a) * r * 2.5) + (i % 4 ? 0 : 6 * k)]); });
    const jaw = (t) => ASK.reduce((s, T) => s + Math.max(0, Math.sin(part(t, T - 170, T) * Math.PI * 3)) * (t < T ? 1 : 0), 0);
    return { ms: END - 60, begin() {
            go(w, me, 60, END, (t) => { const a = both(part(t, 80, RISE)) * (1 - both(part(t, SLEEP, END - 80))); return { y: 7 * a + jaw(t) * 1.6, r: 1.4 * Math.sin(t / 60) * (a > 0 && a < 1 ? 1 : 0) }; }, 80);
            for (const p of cards(w))
                dye(w, p, 'brightness(.62) saturate(.7)', 40, END, .18, .84);
        }, step(t) {
            if (t >= END)
                return;
            const a = out(part(t, 90, RISE), 1.7) * (1 - inn(part(t, SLEEP + 60, END - 30), 1.7)), J = jaw(t), i = ASK.findIndex((T) => t < T), look = i < 0 ? 0 : (i - 2) / 2;
            const d = both(part(t, 40, 300)) * (1 - both(part(t, SLEEP, END)));
            lo.fillStyle = `rgba(8, 10, 22, ${.34 * d})`;
            lo.fillRect(v.l, v.t, v.w, v.h);
            F.light(lo, cx, seat, RX * 1.5, .3 * d, '110, 236, 190');
            if (a > 0)
                behind(w, g, me, { y: 7 * a + J * 1.6 }, () => at(g, me.x + look * 4 * k, seat + r * 1.05 - a * r * 1.75 + 7, look * .16 + Math.sin(t / 300) * .03, 1, 1, () => skull(g, r, J, .9 * part(t, RISE, RISE + 80) * (1 - part(t, SLEEP - 30, SLEEP + 60)), '120, 255, 200')));
            for (const [j, [x, y]] of fl.entries()) {
                const on1 = part(t, 260 + j * 40, 380 + j * 40), off = part(t, ASK[j], ASK[j] + 90), h = 24 * k * on1, melt = 1 - part(t, SLEEP + 60, END - 60);
                if (on1 <= 0 || melt <= 0)
                    continue;
                g.save();
                g.globalAlpha = melt;
                g.translate(x, y);
                candle(g, h, (1 - off) * on1, Math.sin(t / 90 + j) * .2 + (t < ASK[j] && t > ASK[j] - 170 ? .5 * Math.sin(t / 22) : 0));
                g.restore();
                if (off < 1)
                    F.light(g, x, y - h, 24 * k, .35 * on1, '150, 255, 210');
                gone[j](t >= ASK[j], () => {
                    for (let n = 0; n < 4; n++)
                        F.puff('moon', x, y - h, rnd(-8, 8), rnd(-60, -24), 2.4 * k, rnd(7, 12) * k, rnd(.4, .7), { a: .6 });
                    const f = road([[me.x, seat - r * .5], [mix(me.x, x, .5), Math.min(seat - r, y) - 16 * k], [x, y - h]]);
                    for (let n = 0; n < 7; n++) {
                        const [X, Y] = f(n / 6);
                        F.spark(X, Y, 0, 0, 'heal', { life: .2 + n * .04, fall: 0 });
                    }
                });
            }
        } };
});
const COAT = { cold: { c: ['#ffffff', '#b9e4ff', '#5b98cc', '#173a5e'], rgb: '150, 214, 255', f: 'brightness(1.25) saturate(.5) hue-rotate(170deg) sepia(.12)' }, necro: { c: ['#f6ecff', '#b79ae0', '#6a4a9c', '#22143c'], rgb: '180, 130, 240', f: 'grayscale(.7) brightness(.72)' }, rad: { c: ['#fffef4', '#ffe7a6', '#d9a043', '#6a4212'], rgb: '255, 220, 130', f: 'brightness(1.3) sepia(.5)' } };
export const spiritShroud = timed((w) => {
    var _a;
    const { S, F, lo, hi: g, me, view: v, k } = w, m = COAT[(_a = w.opts) === null || _a === void 0 ? void 0 : _a.type] ? w.opts.type : 'cold', C = COAT[m], N = 3, ms = 1280, R = 10 * k, RX = Math.min(me.w * .5 + 22 * k, v.w * .48), RY = me.h * .5 + 15 * k, chill = near(w, me).slice(0, 3);
    const pos = (i, t) => { const u = part(t, 40 + i * 90, 420 + i * 90), a = i / N * TAU + t / 260, x = me.x + Math.cos(a) * RX, y = me.y + Math.sin(a) * RY * .62 + (i - 1) * me.h * .3, s = i % 2 ? 1 : -1, e = out(u, 1.6); return { x: mix(me.x + s * me.w * .3, x, e), y: mix(me.t + me.h + 6, y, e), back: Math.sin(a) < 0 && u >= 1, u }; };
    return { ms, begin() {
            go(w, me, 60, ms + 60, (t) => ({ x: Math.sin(t / 130) * 2.6 * part(t, 300, 520), y: -5 * both(part(t, 120, 480)) * (1 - both(part(t, ms - 60, ms + 50))) }), 50);
            for (const [i, p] of chill.entries()) {
                const T = 480 + i * 120, dx = Math.sign(p.x - me.x) || 1;
                dye(w, p, C.f, T, ms + 420, .2, .75);
                go(w, p, T, ms + 200, (t) => { const z = both(part(t, T, T + 160)) * (1 - both(part(t, ms, ms + 190))); return { x: dx * 7 * z + Math.sin(t / 15) * 1 * z, sx: 1 - .03 * z, sy: 1 - .03 * z }; }, 50);
            }
        }, step(t, o) {
            const glow = part(t, 200, 500) * (1 - part(o, 0, 200));
            F.light(lo, me.x, me.y, me.w * .8, .34 * glow, C.rgb);
            for (let i = 0; i < N; i++) {
                if (pos(i, t).u <= 0)
                    continue;
                const pts = [];
                let q1 = 0;
                for (let j = 15; j >= 0; j--) {
                    const z = pos(i, Math.max(0, t - j * 17)), [x, y, q] = w.pull(z.x, z.y, o - j * 7);
                    pts.push([x, y]);
                    q1 = q;
                }
                if (q1 >= 1)
                    continue;
                const p = pos(i, t), r = R * (1 - .6 * q1), body = () => { g.save(); g.globalAlpha = .9; spook(g, pts, r, .4 + .4 * Math.sin(t / 120 + i * 2), C.c); g.restore(); };
                if (p.back && o <= 0)
                    behind(w, g, me, {}, body);
                else
                    body();
                if (often(.3))
                    F.puff(m === 'cold' ? 'cold' : m === 'rad' ? 'rad' : 'necro', p.x, p.y, rnd(-10, 10), rnd(-10, 20), 3 * k, rnd(8, 13) * k, rnd(.25, .45), { a: .4 });
            }
            for (const [i, p] of chill.entries()) {
                const a = both(part(t, 520 + i * 120, 900 + i * 120)) * (1 - part(o, 0, 260));
                if (a <= 0)
                    continue;
                const sx = Math.sign(me.x - p.x) || 1;
                g.save();
                g.beginPath();
                g.roundRect(p.l, p.t, p.w, p.h, 10);
                g.clip();
                for (let j = 0; j < 7; j++) {
                    const y = p.t + p.h * (j + .5) / 7, L = (10 + 20 * hash(j + i * 7)) * k * a, x = sx > 0 ? p.l + p.w : p.l;
                    line(g, ([[x, y], [x - sx * L, y + (hash(j) - .5) * 9]]), [[1.7, C.c[0]]]);
                    for (const s of [-1, 1])
                        line(g, ([[x - sx * L * .5, y], [x - sx * L * .8, y + s * L * .28]]), [[1.2, C.c[1]]]);
                }
                g.restore();
            }
        } };
});
export const lesserDemons = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, TEAR = 420, ms = 1480, s = 46 * k, W = Math.min(110 * k, me.w * .8), ry = Math.min(v.t + v.h - 12, me.t + me.h + 6 * k), goal = some(w, 4), ok = once(), jag1 = jag(-W / 2, 0, W / 2, 0, 10 * k, 4);
    while (goal.length && goal.length < 4)
        goal.push(goal[goal.length % 2]);
    if (!goal.length)
        goal.push(me, me);
    const team = goal.map((p, i) => ({ p, at: TEAR - 30 + i * 150, run: 330, s: hash(i + 2), side: i % 2 ? 1 : -1 })), landed = team.map(() => once()), scrape = team.map(() => once());
    return { ms, begin() {
            go(w, me, 0, TEAR + 120, (t) => ({ y: -6 * both(part(t, 100, 330)) * (1 - both(part(t, TEAR, TEAR + 120))), x: Math.sin(t / 16) * 1.8 * part(t, 60, 200) * (1 - part(t, TEAR, TEAR + 100)) }), 32);
            for (const [i, n] of team.entries()) {
                const T = n.at + n.run;
                go(w, n.p, T, T + 230, (t) => ({ y: 8 * hump(t, T, T + 150), r: (i % 2 ? 2.4 : -2.4) * hump(t, T, T + 230) }), 16);
            }
        }, step(t, o) {
            const open = out(part(t, 90, TEAR), 1.5) * (1 - both(part(t, TEAR + 620, ms - 60))), H = 15 * k * open;
            if (open > .01) {
                const edge = () => { g.beginPath(); for (const [x, y] of jag1)
                    g.lineTo(me.x + x * (.3 + .7 * open), ry + y - H * (1 - (x / W * 2) ** 2)); for (const [x, y] of jag1.slice().reverse())
                    g.lineTo(me.x + x * (.3 + .7 * open), ry + y * .6 + H * (1 - (x / W * 2) ** 2)); g.closePath(); };
                F.light(lo, me.x, ry, W * .9, .6 * open, '255, 90, 40');
                edge();
                const l = g.createLinearGradient(0, ry - H, 0, ry + H);
                l.addColorStop(0, '#5a0d12');
                l.addColorStop(.5, '#ff7a2c');
                l.addColorStop(1, '#ffe28a');
                ink(g, l, 2.6, '#2a070b');
                edge();
                g.strokeStyle = 'rgba(255, 176, 96, .9)';
                g.lineWidth = 1.1;
                g.stroke();
                if (often(.8))
                    F.puff('fire', me.x + rnd(-.4, .4) * W, ry, rnd(-10, 10), rnd(-90, -30), 3 * k, rnd(8, 14) * k, rnd(.2, .4), { a: .7, add: true });
            }
            for (const [i, n] of team.entries()) {
                if (t < n.at)
                    continue;
                const u = part(t, n.at, n.at + n.run), { p } = n, fx = p.x + n.side * p.w * .16, fy = p.t + 4 * k, after = Math.max(0, t - n.at - n.run), dir0 = Math.sign(fx - me.x) || n.side;
                const span = p.w * .3, walk = Math.sin(after / 210) * span * .5, x = mix(me.x, fx, both(u)) + walk, y = mix(ry, fy, u) - Math.sin(u * Math.PI) * 64 * k, dir = u < 1 ? dir0 : Math.cos(after / 210) >= 0 ? 1 : -1, [X, Y, q] = w.pull(x, y, o);
                if (q >= 1)
                    continue;
                const z = mix(.45, 1, Math.min(1, u * 1.6)) * (1 - .8 * q) * (.88 + .2 * n.s);
                landed[i](u >= 1, () => { for (let j = 0; j < 9; j++)
                    F.spark(fx, fy, rnd(-150, 150), rnd(-150, -10), 'fire'); });
                scrape[i](after > 380, () => { for (let j = 0; j < 6; j++)
                    F.spark(x, fy + 6 * k, dir * -rnd(30, 140), rnd(-60, 60), 'steel'); });
                if (u < 1) {
                    F.light(g, X, Y, 20 * k * z, .9, '255, 120, 50');
                    for (let j = times(2.6); j--;)
                        F.puff(j % 2 ? 'fire' : 'necro', X + rnd(-7, 7) * k, Y + rnd(-7, 7) * k, -dir0 * rnd(10, 70), rnd(-30, 20), 4 * k, rnd(9, 15) * k, rnd(.2, .38), { a: .8 });
                    continue;
                }
                const steps = Math.floor(after / 105);
                for (let j = Math.max(0, steps - 6); j <= steps; j++) {
                    const T = j * 105, wx = fx + Math.sin(T / 210) * span * .5, a = Math.cos(T / 210) >= 0 ? 1 : -1, e = j % 2 ? 1 : -1, [hx, hy, h] = w.pull(wx, p.y + e * 8 * k, o);
                    dent(g, 'claw', hx, hy, 9.5 * k * (1 - .8 * h), a * Math.PI / 2, part(after, T, T + 30) * (1 - part(after, T + 380, T + 640)) * (1 - h), '255, 104, 50');
                }
                if (o < 0) {
                    if (often(.5))
                        F.puff('necro', x, p.y - 6 * k, -dir * rnd(10, 50), rnd(-50, -16), 3 * k, rnd(8, 14) * k, rnd(.25, .45), { a: .5 });
                    if (often(.5))
                        F.spark(x, p.y + 6 * k, -dir * rnd(20, 120), rnd(-90, 0), 'fire', { life: rnd(.2, .4) });
                }
            }
            ok(t > TEAR + 610, () => { for (let i = 0; i < 12; i++)
                F.spark(me.x + rnd(-.5, .5) * W, ry, rnd(-60, 60), rnd(-120, 20), 'fire'); });
        } };
});
export const shadowspawn = timed((w) => {
    var _a;
    const { S, F, lo, hi: g, me, view: v, k } = w, mood = String(((_a = w.opts) === null || _a === void 0 ? void 0 : _a.creature) || '').split('-').pop() || 'fury', M = MOOD[mood] || MOOD.fury, DROP = 300, UP = 640, ACT = 760, ms = 1420, h = 112 * k, p = roomy(w, h * .92, 140), y0 = p.t + 8, crack = once(), roar = once(), all = near(w, p).filter((q) => q.el !== p.el).slice(0, 5);
    const reach = (t) => mood === 'fury' ? 1.1 * hump(t, ACT, ACT + 210) - 1.1 * hump(t, ACT + 230, ACT + 440) : mood === 'despair' ? Math.sin(t / 420) * .2 : 0;
    return { ms, begin() {
            press(S, me.el, .7);
            go(w, p, DROP, ms + 120, (t) => ({ y: 6 * hump(t, DROP, DROP + 160) + 3 * part(t, DROP + 100, UP) * (1 - part(t, ms - 40, ms + 100)), x: reach(t) * 4 }), 60);
            dye(w, p, 'brightness(.55) saturate(.6) hue-rotate(30deg)', DROP, ms + 360, .2, .75);
            for (const [i, q] of all.entries()) {
                const dx = Math.sign(q.x - p.x) || (i % 2 ? 1 : -1), dy = Math.sign(q.y - p.y);
                if (mood === 'fury') {
                    const T = ACT + (dx > 0 ? 110 : 340);
                    go(w, q, T, T + 300, (t) => { const z = Math.exp(-(t - T) / 90); return { x: dx * 17 * z, y: dy * 5 * z, r: dx * 5 * z }; }, 20);
                }
                else if (mood === 'despair') {
                    dye(w, q, 'grayscale(.9) brightness(.62)', UP + i * 60, ms + 400, .3, .75);
                    go(w, q, UP + i * 60, ms + 260, (t) => { const z = both(part(t, UP + i * 60, UP + 420 + i * 60)) * (1 - both(part(t, ms, ms + 250))); return { y: 11 * z, r: dx * 3.2 * z, sy: 1 - .09 * z }; }, 40);
                }
                else
                    go(w, q, ACT, ms + 220, (t) => { const z = out(part(t, ACT, ACT + 130)) * (1 - both(part(t, ms - 40, ms + 210))); return { x: dx * 12 * z + Math.sin(t / 12) * 1.8 * z, y: dy * 9 * z, sx: 1 - .1 * z, sy: 1 - .1 * z }; }, 60);
            }
        }, step(t, o) {
            const f = part(t, 20, DROP);
            if (f < 1) {
                const x = mix(me.x, p.x, both(f)), y = mix(me.y, y0, f) - Math.sin(f * Math.PI) * 58 * k;
                at(g, x, y, f * 3, 1, 1, () => { g.beginPath(); g.moveTo(0, -17 * k); g.bezierCurveTo(3 * k, -8 * k, 10 * k, -2 * k, 10 * k, 5 * k); g.arc(0, 5 * k, 10 * k, 0, Math.PI); g.bezierCurveTo(-10 * k, -2 * k, -3 * k, -8 * k, 0, -17 * k); g.closePath(); ink(g, 'rgba(190, 210, 255, .78)', 1.6); g.beginPath(); g.arc(Math.sin(t / 40) * 2, 5 * k, 5.4 * k, 0, TAU); g.fillStyle = '#1a1030'; g.fill(); ember(g, 0, 5 * k, 1.8 * k, M.eye); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-4 * k, 1 * k, 1.4 * k, 3 * k, .4, 0, TAU); g.fill(); });
                return;
            }
            crack(true, () => { for (let i = 0; i < 16; i++)
                F.shard(p.x, y0, rnd(-190, 190), rnd(-160, 60), rnd(1.6, 4) * k, ['#e6efff', '#8b9cd8', '#ffffff']); for (let i = 0; i < 12; i++)
                F.puff('necro', p.x + rnd(-20, 20), y0, rnd(-120, 120), rnd(-80, 0), 6 * k, rnd(16, 26) * k, rnd(.35, .6), { a: .75 }); });
            const grow = out(part(t, DROP, UP), 1.6), [X, Y, q] = w.pull(p.x, y0, o);
            if (q >= 1)
                return;
            const z = 1 - .85 * q, wide = mood === 'fear' ? both(part(t, ACT - 70, ACT + 80)) : mood === 'fury' ? .55 * part(t, UP, ACT) : 0, gape = mood === 'despair' ? .3 : part(t, ACT - 60, ACT + 40) * (.8 + .2 * Math.sin(t / 40));
            F.light(lo, X, Y - h * .7 * z, h * .8 * z, .34 * grow, M.eye);
            roar(t >= ACT, () => { if (mood !== 'despair')
                shove(S, p, { push: mood === 'fear' ? 7 : 3, far: 180, list: rest(w, p, ...all) }); });
            if (mood === 'fear' && t > ACT)
                for (let i = 0; i < 3; i++) {
                    const u = part(t, ACT + i * 90, ACT + 420 + i * 90);
                    if (u <= 0 || u >= 1)
                        continue;
                    g.beginPath();
                    for (let j = 0; j <= 40; j++) {
                        const a = j / 40 * TAU, R = (20 + 130 * out(u)) * k + (j % 2 ? 7 : -4) * k;
                        g.lineTo(X + Math.cos(a) * R, Y - h * .72 + Math.sin(a) * R * .8);
                    }
                    g.closePath();
                    g.strokeStyle = `rgba(${M.eye}, ${.5 * (1 - u)})`;
                    g.lineWidth = 2.4 * (1 - u) + .5;
                    g.stroke();
                }
            at(g, X, Y + (mood === 'despair' ? 0 : -4 * k * grow), 0, z, z, () => shade(g, h, t, mood, grow, reach(t), wide, gape));
            if (mood === 'fury')
                for (const [a, s] of [[ACT + 60, 1], [ACT + 290, -1]]) {
                    const u = part(t, a, a + 210);
                    if (u > 0 && u < 1)
                        for (let i = 0; i < 3; i++) {
                            const x = p.x + s * (h * .55), y = y0 - h * .62 + i * 11 * k;
                            g.beginPath();
                            g.moveTo(x - s * 16 * k, y - 17 * k);
                            g.quadraticCurveTo(x + s * 26 * k, y, x + s * 4 * k, y + 28 * k);
                            g.quadraticCurveTo(x + s * 15 * k, y, x - s * 16 * k, y - 17 * k);
                            g.fillStyle = `rgba(255, 170, 150, ${1 - u})`;
                            g.fill();
                        }
                }
            for (let i = times(.9 * grow * (1 - q)); i--;)
                F.puff('necro', X + rnd(-.32, .32) * h, Y - rnd(0, 14) * k, rnd(-24, 24), rnd(-40, -8), 5 * k, rnd(12, 20) * k, rnd(.3, .55), { a: .5 });
            if (mood === 'despair' && often(.6)) {
                const n = all[Math.floor(rnd(0, all.length))];
                if (n)
                    F.dot('d', n.x + rnd(-.4, .4) * n.w, n.t, 0, rnd(60, 160), { c: ['#cfe6ff', '#5f86c4'], r: rnd(1, 1.9) * k, fall: 260, life: rnd(.25, .4) });
            }
        } };
});
export const summonUndead = timed((w) => {
    var _a;
    const { S, F, lo, hi: g, me, k } = w, id = String(((_a = w.opts) === null || _a === void 0 ? void 0 : _a.creature) || ''), kind = /putrid/.test(id) ? 'putrid' : /ghost/.test(id) ? 'ghostly' : 'skeletal', ROLL = 420, FULL = 1000, BOW = 1080, ms = 1500, h = 104 * k, p = roomy(w, h * .95, 145), y0 = p.t + 5, set = once(), rgb = kind === 'putrid' ? '190, 220, 90' : kind === 'ghostly' ? '160, 240, 230' : '110, 255, 190', path = road([[me.x, me.y - 6 * k], [mix(me.x, p.x, .4), Math.min(me.y, y0) - 46 * k], [mix(me.x, p.x, .72), y0 - 9 * k], [p.x, y0 - 9 * k]]), clacks = Array.from({ length: 11 }, () => once());
    return { ms, begin() {
            press(S, me.el, .7);
            go(w, p, ROLL - 130, ms + 60, (t) => { let y = 4 * hump(t, ROLL - 130, ROLL); for (let i = 0; i < 11; i++) {
                const T = 580 + i * 42;
                y += 2.4 * hump(t, T, T + 70);
            } return { y, r: Math.sin(t / 23) * .7 * part(t, ROLL, ROLL + 60) * (1 - part(t, FULL - 60, FULL)) }; }, 90);
            dye(w, p, kind === 'putrid' ? 'sepia(.6) hue-rotate(30deg) brightness(.8)' : kind === 'ghostly' ? 'brightness(1.1) saturate(.5) hue-rotate(120deg)' : 'saturate(.5) brightness(1.1)', ROLL, ms + 340, .25, .75);
        }, step(t, o) {
            const [X, Y, q] = w.pull(p.x, y0, o), z = 1 - .85 * q;
            if (q >= 1)
                return;
            F.light(lo, X, Y - h * .45 * z, h * .75 * z, .42 * part(t, ROLL, FULL), rgb);
            if (t < ROLL) {
                const f = both(part(t, 10, ROLL)), [x, y] = path(f);
                at(g, x, y, f * Math.sign(p.x - me.x || 1) * 13, 1, 1, () => { skull(g, h * .1, .1, .6, rgb, ['#fff3b0', '#e8b94a', '#8a5c1a']); });
                if (often(.5))
                    F.spark(x, y, rnd(-30, 30), rnd(-30, 30), 'gold');
                return;
            }
            const melt = 1 - part(t, FULL - 200, FULL);
            if (melt > 0)
                at(g, X + h * .02, Y - h * .1 + h * .02, 0, melt, melt, () => skull(g, h * .1, .4, 1, rgb, ['#fff3b0', '#e8b94a', '#8a5c1a']));
            const order = [2, 3, 0, 1, 7, 5, 4, 8, 9, 10, 6, 11], fit = (i) => part(t, ROLL + 20 + order.indexOf(i) * 38, ROLL + 200 + order.indexOf(i) * 38), bow = both(part(t, BOW, BOW + 130)) * (1 - both(part(t, BOW + 220, BOW + 340)));
            for (let i = 0; i < 11; i++)
                clacks[i](t > 600 + i * 42, () => { for (let j = 0; j < 2; j++) {
                    if (kind === 'skeletal')
                        F.shard(X + rnd(-14, 14), Y - h * rnd(.1, .8), rnd(-90, 90), rnd(-60, 20), rnd(1, 2.4) * k, ['#fff8e6', '#a8936c'], { life: .4 });
                    else
                        F.puff(kind === 'putrid' ? 'poi' : 'moon', X + rnd(-20, 20), Y - h * rnd(.1, .8), rnd(-30, 30), rnd(-30, 10), 4 * k, rnd(10, 16) * k, .4, { a: .5 });
                } });
            at(g, X, Y, 0, z, z, () => { g.save(); g.transform(1, .06 * bow, -.3 * bow, 1 - .1 * bow, 0, 0); if (kind === 'ghostly')
                g.globalAlpha = .92; undead(g, h, kind, fit, t < BOW ? 0 : 0, part(t, BOW + 330, BOW + 420), .25 * bow + (t > BOW + 340 ? .5 * Math.abs(Math.sin(t / 60)) : 0), t, bow * 1.4); g.restore(); });
            set(t >= FULL, () => { dust(w, X, y0, 26 * k, 7, kind === 'putrid' ? 'poi' : 'dust'); shove(S, p, { push: 4, far: 110, list: rest(w, p) }); });
            if (kind === 'putrid' && t > FULL && often(.3))
                F.puff('poi', X + rnd(-24, 24) * k, Y - h * rnd(.2, .8), rnd(-20, 20), rnd(-30, 0), 4 * k, rnd(11, 18) * k, rnd(.35, .6), { a: .42 });
            if (kind === 'ghostly' && often(.4))
                F.puff('moon', X + rnd(-16, 16) * k, Y - 4 * k, rnd(-30, 30), rnd(-16, 4), 4 * k, rnd(12, 18) * k, rnd(.3, .5), { a: .45 });
        } };
});
export const animateDead = timed((w) => {
    var _a;
    const { S, F, lo, hi: g, me, view: v, k } = w, kind = /zombie/.test(String(((_a = w.opts) === null || _a === void 0 ? void 0 : _a.creature) || '')) ? 'putrid' : 'skeletal', KNOCK = [120, 250], LID = 380, OPEN = 760, CLIMB = 1240, DROP = 1340, DOWN = 1760, END = 2120, h = 100 * k, p = roomy(w, h * .9, 125), dir = p.x < v.x ? 1 : -1, SKIN = kind === 'putrid' ? ['#c4cf8a', '#7f9455', '#33402a'] : ['#fff8e6', '#e4d5b4', '#8a7650'], thud = once(), knock = KNOCK.map(() => once()), salute = once();
    const lid = (t) => { let y = 0; for (const T of KNOCK)
        y -= 6 * hump(t, T, T + 90); const a = both(part(t, LID, OPEN)) * (1 - inn(part(t, CLIMB, DROP), 2.2)), b = 5 * hump(t, DROP, DROP + 120) + (t > DOWN && t < DOWN + 200 ? -5 * hump(t, DOWN, DOWN + 200) : 0); return { x: dir * p.w * .1 * a, y: y - p.h * .5 * a + b, r: dir * 19 * a, sy: 1 - .1 * hump(t, DROP, DROP + 110) }; };
    return { ms: END - 60, begin() { tug(S, me.el, 0, 6, 220); go(w, p, 100, END - 40, lid, 110); dye(w, p, 'brightness(.7) saturate(.6)', LID, END - 40, .2, .7); }, step(t) {
            if (t >= END)
                return;
            const q = lid(t), gap = both(part(t, LID, OPEN)) * (1 - part(t, CLIMB + 40, DROP));
            for (const [i, T] of KNOCK.entries())
                knock[i](t > T, () => dust(w, p.x, p.t + p.h, p.w * .4, 5));
            if (gap > 0) {
                behind(w, g, p, q, () => { g.beginPath(); g.roundRect(p.l + 2, p.t + 2, p.w - 4, p.h - 4, 9); const l = g.createLinearGradient(0, p.t, 0, p.t + p.h); l.addColorStop(0, '#2a1d16'); l.addColorStop(1, '#5a4030'); ink(g, l, 1.6); g.save(); g.clip(); F.light(g, p.x, p.t + p.h, p.w * .6, .7 * gap, '120, 236, 160'); g.restore(); });
            }
            const up = both(part(t, LID + 120, CLIMB)), legs = part(t, CLIMB - 140, CLIMB + 40), stand = part(t, CLIMB, CLIMB + 80), away = inn(part(t, DOWN, END - 70), 1.7), step = t < CLIMB ? t / 80 : 0, sal = both(part(t, CLIMB + 160, CLIMB + 270)) * (1 - part(t, DOWN - 60, DOWN)), y1 = mix(p.t + p.h * .7 + h * .72, p.t + 4, up);
            if (t > LID - 70) {
                const body = () => at(g, p.x - dir * p.w * .17 * (1 - stand), y1 + away * h * .1, 0, 1 - .0 * away, 1, () => undead(g, h, kind, () => 1, step, sal, .35 * hump(t, CLIMB + 40, CLIMB + 210), t, 0));
                g.save();
                g.globalAlpha = 1 - away;
                if (t < DROP) {
                    g.beginPath();
                    g.rect(v.l, v.t - 20, v.w, mix(p.t + p.h - 4, p.t + 6, legs) - v.t + 20);
                    g.clip();
                    behind(w, g, p, q, body);
                }
                else
                    body();
                g.restore();
            }
            const c = part(t, LID - 80, LID + 60) * (1 - part(t, OPEN, OPEN + 160));
            if (c > 0) {
                const a = (q.r || 0) * Math.PI / 180, X = p.x + (q.x || 0) - dir * Math.cos(a) * p.w * .42, Y = p.y + (q.y || 0) - dir * Math.sin(a) * p.w * .42 + p.h * .42;
                at(g, X, Y, a, c, c, () => claw(g, 26 * k, 1, SKIN));
            }
            thud(t >= DROP, () => { dust(w, p.x, p.t + p.h, p.w * .5, 12); shove(S, p, { push: 9, far: 140, list: rest(w, p) }); });
            salute(t >= CLIMB + 250, () => { for (let i = 0; i < 6; i++)
                F.spark(p.x + h * .12, y1 - h * .95, rnd(-60, 60), rnd(-60, 20), 'heal', { life: .3 }); });
            if (away > 0 && often(1))
                F.puff(kind === 'putrid' ? 'poi' : 'dust', p.x + rnd(-.2, .2) * h, y1 - rnd(0, .9) * h, rnd(-20, 20), rnd(-50, -10), 5 * k, rnd(12, 20) * k, rnd(.25, .45), { a: .6 });
        } };
});
