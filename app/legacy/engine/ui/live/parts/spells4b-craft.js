// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells4b-craft.js
import { clamp, part, mix, inn, out, both, rnd, press, shove } from '../kit.js';
import { tug } from '../holds/world.js';
import { foe } from '../holds/first.js';
import { often, timed, times } from './circle1-draw.js';
import { at, hash, ink, pop, TAU } from './druid-draw.js';
import { hand } from './rogue-draw.js';
import { rope, soft } from './spells1b-draw.js';
import { line } from './spells2a-draw.js';
import { ember } from './spells3b-draw.js';
import { cards, dust, dye, go, hump, once, pic, rest } from './spells3b-kit.js';
import { bend, chest, incense, knot, plank, run, tree, wash } from './spells4b-draw.js';
import { taken } from './spells4b-field.js';
export const stoneShape = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, END = 2320, SET = 340, DRAW = ([430, 800]), CARVE = 1010, OPEN = 1090, SHUT = 1560, CLICK = 1700, MELT = 1840, h = me.h * .8, W = Math.min(h * .72, me.w * .24), dx = me.w * .2, foot = me.h * .44, clicked = once(), cracked = once(), opened = once();
    let rock;
    const arch = (c, e = 0) => { c.beginPath(); c.moveTo(-W / 2 - e, 0); c.lineTo(-W / 2 - e, -h + W * .5); c.quadraticCurveTo(-W / 2 - e, -h - e, 0, -h - e); c.quadraticCurveTo(W / 2 + e, -h - e, W / 2 + e, -h + W * .5); c.lineTo(W / 2 + e, 0); };
    const edge = run(24, (q) => { const L = h - W * .5; if (q < .36)
        return ([-W / 2, -L * q / .36]); if (q > .64)
        return ([W / 2, -L * (1 - q) / .36]); const a = Math.PI * (1 - (q - .36) / .28); return ([Math.cos(a) * W / 2, -L - Math.sin(a) * W * .5]); });
    const shut = (t) => both(part(t, OPEN, OPEN + 230)) * (1 - inn(part(t, SHUT, CLICK - 40), 1.7));
    return { ms: END - 60, begin() {
            rock = pic(me.w * 2, me.h * 2, (c) => { c.scale(2, 2); c.fillStyle = wash(c, 0, 0, me.w * .3, me.h, ['#c3bdb0', '#918b80', '#66615a']); c.fillRect(0, 0, me.w, me.h); for (let i = 0; i < 26; i++) {
                const x = hash(i) * me.w, y = hash(i + 40) * me.h, r = 7 + 18 * hash(i + 9);
                soft(c, Array.from({ length: 7 }, (_, j) => { const a = j / 7 * TAU, z = r * (.7 + .5 * hash(i * 7 + j)); return [x + Math.cos(a) * z * 1.5, y + Math.sin(a) * z * .7]; }));
                c.fillStyle = i % 2 ? 'rgba(236, 230, 214, .22)' : 'rgba(60, 54, 50, .2)';
                c.fill();
            } c.strokeStyle = 'rgba(50, 44, 40, .5)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) {
                let x = hash(i + 70) * me.w, y = 0;
                c.beginPath();
                c.moveTo(x, y);
                while (y < me.h) {
                    x += (hash(x + y) - .5) * 16;
                    y += 9;
                    c.lineTo(x, y);
                }
                c.stroke();
            } });
            go(w, me, 60, END, (t) => ({ y: 3 * both(part(t, 80, SET)) * (1 - both(part(t, MELT + 60, END - 60))) + 3.4 * hump(t, CLICK, CLICK + 150), x: 2.4 * hump(t, CLICK, CLICK + 120) }), 90);
        }, step(t) {
            const cover = both(part(t, 20, SET)), melt = both(part(t, MELT + 90, END - 70)), y0 = 3 * both(part(t, 80, SET));
            if (melt >= 1)
                return;
            g.save();
            g.translate(me.x, me.y + y0);
            g.beginPath();
            g.roundRect(-me.w / 2, -me.h / 2, me.w, me.h, 10);
            g.clip();
            const top = mix(me.h / 2 + 12, -me.h / 2 - 12, cover * (1 - melt));
            g.beginPath();
            g.moveTo(-me.w / 2, me.h);
            for (let i = 0; i <= 14; i++)
                g.lineTo(-me.w / 2 + me.w * i / 14, top + (hash(i) - .5) * 16);
            g.lineTo(me.w / 2, me.h);
            g.closePath();
            g.clip();
            if (rock)
                g.drawImage(rock, -me.w / 2, -me.h / 2, me.w, me.h);
            g.strokeStyle = 'rgba(255, 250, 236, .6)';
            g.lineWidth = 2;
            g.strokeRect(-me.w / 2 + 1, -me.h / 2 + 1, me.w - 2, me.h - 2);
            const q = part(t, ...DRAW), deep = both(part(t, DRAW[1] - 40, CARVE)) * (1 - both(part(t, MELT, MELT + 170))), o = shut(t);
            g.translate(dx, foot);
            if (q > 0 && t < MELT + 170) {
                const z = 1 - part(t, MELT, MELT + 170), pts = edge.slice(0, Math.max(2, Math.ceil(q * 24) + 1));
                g.save();
                g.globalAlpha = z;
                line(g, pts, [[5 * k, '#3d3833'], [2 * k, q < 1 ? '#ffd98a' : '#5c554c']]);
                g.restore();
            }
            if (deep > 0) {
                arch(g);
                g.save();
                g.clip();
                g.fillStyle = wash(g, 0, -h, 0, 0, ['#fff6c8', '#ffce62', '#e08a2e']);
                g.globalAlpha = deep;
                g.fillRect(-W, -h * 1.1, W * 2, h * 1.2);
                g.globalAlpha = 1;
                g.restore();
                const c = Math.cos(o * 1.25), D = W * c;
                g.save();
                g.translate(-W / 2, 0);
                g.transform(1, -.22 * o, 0, 1, 0, 0);
                g.beginPath();
                g.moveTo(0, 0);
                g.lineTo(0, -h + W * .5);
                g.quadraticCurveTo(0, -h, D / 2, -h);
                g.quadraticCurveTo(D, -h, D, -h + W * .5);
                g.lineTo(D, 0);
                g.closePath();
                g.globalAlpha = Math.min(1, deep * 1.3);
                ink(g, wash(g, 0, 0, Math.max(4, D), 0, ['#aba498', '#8a8378', '#6c665d']), 2, '#2c2824');
                for (const y of [.28, .7]) {
                    g.beginPath();
                    g.roundRect(0, -h * y - 2.6 * k, D * .62, 5.2 * k, 2);
                    ink(g, '#d9a94e', 1.2, '#38210c');
                    g.beginPath();
                    g.arc(1, -h * y, 3.4 * k, 0, TAU);
                    ink(g, '#fff0b8', 1.2, '#38210c');
                }
                g.beginPath();
                g.arc(D * .8, -h * .48, 3.6 * k, 0, TAU);
                ink(g, '#ffe08a', 1.3, '#38210c');
                g.restore();
                const bolt = both(part(t, CLICK - 60, CLICK));
                g.globalAlpha = deep;
                g.beginPath();
                g.roundRect(W / 2 - 1 - 9 * k * (bolt), -h * .52, 14 * k, 6 * k, 2);
                ink(g, '#ffe08a', 1.3, '#38210c');
            }
            g.restore();
            if (o > 0) {
                F.light(lo, me.x + dx, me.y, h * 1.8 * o, .6 * o, '255, 214, 120');
                g.save();
                g.globalCompositeOperation = 'lighter';
                g.fillStyle = wash(g, 0, me.t + me.h, 0, me.t + me.h + 62 * k, [`rgba(255, 214, 120, ${.6 * o})`, 'rgba(255, 214, 120, 0)']);
                g.beginPath();
                g.moveTo(me.x + dx - W * .3, me.y + foot + y0);
                g.lineTo(me.x + dx + W * .5, me.y + foot + y0);
                g.lineTo(me.x + dx + W * 1.7 * o, me.t + me.h + 62 * k);
                g.lineTo(me.x + dx - W * .5 * o, me.t + me.h + 62 * k);
                g.closePath();
                g.fill();
                g.restore();
                if (often(.8))
                    F.spark(me.x + dx + rnd(-.3, .4) * W, me.y + foot - rnd(0, .8) * h, rnd(-20, 40), rnd(-50, 30), 'rad', { life: .5, fall: 0 });
            }
            const f = part(t, SET - 60, DRAW[0]) * (1 - part(t, DRAW[1] + 40, DRAW[1] + 220));
            if (f > 0) {
                const [x, y] = edge[Math.min(24, Math.round(q * 24))], X = me.x + dx + x, Y = me.y + foot + y0 + y, off = (1 - both(f)) * 120 * k;
                at(g, X + off + 26 * k, Y + off * .7 + 20 * k, Math.PI + .66, 1, 1, () => hand(g, 19 * k, { pinch: .85, arm: 1.6 }));
                if (q > 0 && q < 1) {
                    ember(g, X, Y, 9 * k, '255, 224, 150', .9);
                    for (let i = times(1.3); i--;)
                        F.puff('dust', X, Y, rnd(-50, 50), rnd(-20, 60), 2 * k, rnd(6, 10) * k, rnd(.2, .4), { a: .6 });
                }
            }
            if (t < SET && often(1.6))
                F.puff('dust', me.x + rnd(-.5, .5) * me.w, me.y + top, rnd(-30, 30), rnd(-60, 0), 3 * k, rnd(8, 14) * k, .35, { a: .6 });
            cracked(t > CARVE, () => { for (let i = 0; i < 12; i++)
                F.shard(me.x + dx + rnd(-.5, .5) * W, me.y + foot, rnd(-110, 110), rnd(-150, -20), rnd(2, 4), ['#cfc8ba', '#6b655c', '#fff'], { life: .6 }); });
            opened(t > OPEN, () => tug(S, me.el, 0, 0, 100));
            clicked(t > CLICK, () => { for (let i = 0; i < 9; i++)
                F.spark(me.x + dx + W * .5, me.y + foot - h * .5, rnd(-120, 170), rnd(-120, 60), 'steel', { life: .35 }); });
        } };
});
export const deathWard = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, END = 2340, TIE = 430, KNOT = 560, FALL = 700, TAUT = 960, PULL = [1420, 1590, 1760], HOME = 1930, D = clamp(v.t + v.h - me.t - me.h - 6, 58 * k, 118 * k), dir = me.x <= v.x ? 1 : -1, body = taken(w, me), tied = once(), fell = once(), taut = once(), home = once(), C = ['#6b4210', '#e8b04a', '#fff4c8'], ax = me.x, top = v.t - 14;
    let up = false;
    const heave = (t) => PULL.reduce((s, T, i) => s + [.34, .34, .32][i] * both(part(t, T, T + 130)), 0);
    const pose = (t) => { if (t < FALL)
        return { x: 0, y: 5 * hump(t, KNOT, KNOT + 130) + (t > FALL - 70 ? -3 * hump(t, FALL - 70, FALL) : 0), r: 0 }; const u = inn(part(t, FALL, TAUT), 2), f = t - TAUT, b = f > 0 ? Math.exp(-f / 190) * Math.sin(f / 52) * .26 : 0, h = heave(t), sw = Math.exp(-Math.max(0, f) / 520) * (f > 0 ? Math.sin(f / 150) : 0); return { x: dir * 14 * k * sw * (1 - h), y: D * (u + b) * (1 - h), r: dir * (13 * u * (f > 0 ? Math.exp(-f / 300) : 1) - 7 * sw) * (1 - h) }; };
    return { ms: END - 60, begin() { S.back(() => body.give()); for (const p of cards(w))
            if (Math.abs(p.x - me.x) < p.w * .7 && p.y > me.y && p.y - me.y < D + p.h)
                go(w, p, FALL + 60, HOME + 140, (t) => { const z = both(part(t, FALL + 60, TAUT)) * (1 - both(part(t, PULL[1], HOME + 130))), s = Math.sign(p.x - me.x) || dir; return { x: s * 9 * z, y: 6 * z, r: s * 2 * z }; }, 50); go(w, me, 60, FALL - 10, (t) => ({ y: 5 * hump(t, KNOT, KNOT + 130), sx: 1 - .04 * hump(t, KNOT - 30, KNOT + 130), sy: 1 - .06 * hump(t, KNOT - 30, KNOT + 130) }), 40); },
        step(t) {
            const { x, y, r } = pose(t), off = t >= FALL && t < HOME, a = r * Math.PI / 180, W = me.w / 2, H = me.h / 2, gone = both(part(t, HOME + 160, END - 60));
            if (off && !up) {
                up = true;
                body.take();
            }
            F.light(lo, me.x + x, me.y + y, me.w * .8, .3 * part(t, KNOT, KNOT + 100) * (1 - gone), '255, 210, 110');
            if (off) {
                const z = Math.min(1, Math.abs(y) / (20 * k));
                lo.save();
                lo.globalAlpha = .55 * z;
                lo.setLineDash([6, 6]);
                lo.strokeStyle = '#d9b36a';
                lo.lineWidth = 1.6;
                lo.beginPath();
                lo.roundRect(me.l + 3, me.t + 3, me.w - 6, me.h - 6, 9);
                lo.stroke();
                lo.restore();
            }
            if (off)
                at(g, me.x + x, me.y + y, a, 1, 1, () => { body.draw(g); const dead = part(t, FALL, FALL + 130) * (1 - part(t, PULL[1], HOME)); if (dead > 0) {
                    g.beginPath();
                    g.roundRect(-W, -H, me.w, me.h, 10);
                    g.fillStyle = `rgba(70, 72, 84, ${.62 * dead})`;
                    g.fill();
                } });
            const come = out(part(t, 0, 200), 1.6), tie = part(t, 170, TIE), tight = pop(part(t, TIE, KNOT)), slack = (t < FALL ? 1 - tight : 1 - part(t, FALL, TAUT)) * 16 * k, kx = me.x + x + Math.sin(a) * H, ky = me.y + y - Math.cos(a) * H;
            if (gone < 1) {
                g.save();
                const ty = mix(top, ky, come);
                const main = run(16, (q) => [mix(ax, kx, q) + Math.sin(q * 7 + t / 90) * slack * Math.sin(q * Math.PI) + (off && t > TAUT ? Math.sin(t / 9 + q * 9) * 1.6 * Math.exp(-(t - TAUT) / 160) : 0), mix(top, ty, q) - (ty - top + 20) * gone]);
                rope(g, main, 6.4 * k);
                if (tie > 0 && gone < 1) {
                    g.globalAlpha = 1 - part(gone, 0, .5);
                    at(g, me.x + x, me.y + y, a, 1, 1, () => { const e = 3; for (const [i, pts] of [[[0, -H - e], [-W * .5, -H * .2], [-W * .62, H + e]], [[0, -H - e], [W * .5, -H * .2], [W * .62, H + e]], [[-W - e, H * .1], [0, H * .3], [W + e, H * .1]]].entries()) {
                        const q = part(tie, i * .3, i * .3 + .4);
                        if (q <= 0)
                            continue;
                        const [A, B, C1] = pts;
                        rope(g, run(9, (u) => ([(1 - u) ** 2 * A[0] + 2 * u * (1 - u) * B[0] + u * u * C1[0], (1 - u) ** 2 * A[1] + 2 * u * (1 - u) * B[1] + u * u * C1[1]]), q), 5 * k);
                    } if (t > TIE - 60) {
                        g.translate(0, -H - 1);
                        knot(g, 13 * k * pop(part(t, TIE - 60, TIE + 40)), C, tight);
                    } });
                }
                g.restore();
            }
            tied(t > KNOT - 20, () => { for (let i = 0; i < 12; i++)
                F.spark(me.x, me.t, rnd(-190, 190), rnd(-130, 60), 'rad', { life: rnd(.3, .5) }); });
            fell(t > FALL, () => { for (let i = 0; i < 12; i++)
                F.puff('necro', me.x + rnd(-.5, .5) * me.w, me.y, rnd(-60, 60), rnd(-110, -20), 4 * k, rnd(12, 20) * k, rnd(.3, .5), { a: .6 }); });
            taut(t > TAUT, () => { for (let i = 0; i < 22; i++) {
                const q = rnd(.2, 1);
                F.spark(mix(ax, kx, q), mix(top, ky, q), rnd(-170, 170), rnd(-60, 60), 'rad', { life: rnd(.25, .5) });
            } shove(S, me, { push: 7, far: 190 * k, list: rest(w) }); });
            home(t >= HOME, () => { body.give(); press(S, me.el, .7); dust(w, me.x, me.t + me.h, me.w * .5, 10); shove(S, me, { push: 8, far: 160 * k, list: rest(w) }); for (let i = 0; i < 16; i++)
                F.spark(me.x + rnd(-.5, .5) * me.w, me.y, rnd(-150, 150), rnd(-210, -30), 'heal', { life: rnd(.4, .7) }); });
        } };
});
export const divination = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, END = 2360, s = Math.min(34 * k, me.h * .6), side = me.x <= v.x ? 1 : -1, bx = me.x - side * me.w * .24, by = me.y + me.h * .36, H = Math.min(112 * k, v.h * .22), gy = Math.max(v.t + H * .62 + 26 * k, me.t - H * .46), gx = clamp(me.x + side * me.w * .1, v.l + 60 * k, v.l + v.w - 60 * k), ASK = ([380, 860]), TOUCH = 1090, TURN = 1420, DOWN = ([1640, 1880]), touched = once(), sealed = once();
    const Q = ([[-.3, -.2], [-.3, -.4], [-.1, -.52], [.12, -.5], [.28, -.36], [.24, -.18], [.08, -.06], [0, .06], [0, .2]]), X = Q.map((_, i) => [0, mix(-.52, .2, i / 8)]);
    return { ms: END - 60, begin() { go(w, me, 80, END, (t) => ({ y: 2.6 * hump(t, 90, 240) + 9 * hump(t, DOWN[1] - 10, DOWN[1] + 200), sy: 1 - .05 * hump(t, DOWN[1] - 10, DOWN[1] + 170) }), 80); for (const p of cards(w))
            dye(w, p, 'brightness(.68) saturate(.8)', 60, DOWN[1] + 260, .16, .82); }, step(t) {
            const show = pop(part(t, 20, 230)), away = both(part(t, DOWN[0] - 60, DOWN[1])), draw = part(t, ...ASK), turn = pop(part(t, TOUCH, TURN)), fall = inn(part(t, ...DOWN), 2), melt = part(t, DOWN[1], END - 60), gold = part(t, TOUCH, TOUCH + 160);
            if (show > 0 && away < 1)
                at(g, bx, by, 0, show * (1 - away * .2), show * (1 - away), () => incense(g, s, 1));
            const tip = [bx + s * .1, by - s * 1.4];
            if (t > 160 && t < DOWN[0]) {
                F.light(lo, tip[0], tip[1], 34 * k, .5, '255, 170, 80');
                if (often(.35))
                    F.spark(tip[0], tip[1], rnd(-14, 14), rnd(-50, -10), 'fire', { life: .4, fall: -40 });
            }
            const pts = Q.map(([x, y], i) => { const z = 1 - turn, [u, r] = [mix(x, X[i][0], turn), mix(y, X[i][1], turn)]; return ([gx + u * H + Math.sin(t / 210 + i * .9) * 5 * k * z, mix(gy, me.y, fall) + r * H * (1 - .55 * fall) + Math.sin(t / 260 + i) * 3 * k * z]); }), dot = ([gx + Math.sin(t / 190) * 2 * k * (1 - turn), mix(gy, me.y, fall) + .42 * H * (1 - .55 * fall)]);
            const stem = part(t, 220, ASK[0] + 60) * (1 - part(t, TOUCH - 60, TOUCH + 120));
            if (stem > 0) {
                g.save();
                g.globalAlpha = .75 * stem;
                for (const [lw, c] of ([[9 * k, 'rgba(206, 214, 236, .22)'], [3.2 * k, 'rgba(236, 240, 252, .8)']])) {
                    g.strokeStyle = c;
                    g.lineWidth = lw;
                    g.lineCap = 'round';
                    g.beginPath();
                    g.moveTo(tip[0], tip[1]);
                    g.bezierCurveTo(tip[0] + Math.sin(t / 170) * 20 * k, mix(tip[1], dot[1], .5), dot[0] - Math.sin(t / 200) * 24 * k, mix(tip[1], dot[1], .7), draw > 0 ? dot[0] : tip[0] + 6 * k, draw > 0 ? dot[1] : mix(tip[1], dot[1], .4));
                    g.stroke();
                }
                g.restore();
            }
            if (draw > 0 && melt < 1) {
                const n = Math.max(2, Math.ceil(draw * 8) + 1), part1 = pts.slice().reverse().slice(0, n), c0 = gold > 0 ? '255, 214, 120' : '196, 206, 236', c1 = gold > 0 ? '255, 250, 226' : '244, 247, 255';
                g.save();
                g.globalAlpha = 1 - melt;
                g.lineCap = g.lineJoin = 'round';
                F.light(lo, gx, mix(gy, me.y, fall), H * .9, .4 * gold * (1 - melt), '255, 220, 140');
                for (const [lw, c, d] of ([[26, `rgba(${c0}, .2)`, 4], [17, `rgba(${c0}, .5)`, 2], [9.5, `rgba(${c1}, .96)`, 0]])) {
                    g.strokeStyle = g.fillStyle = c;
                    g.lineWidth = lw * k * (1 - .2 * fall);
                    g.beginPath();
                    bend(g, part1.map(([x, y]) => [x + Math.sin(t / 150 + y) * d, y]));
                    g.stroke();
                    const r = pop(part(t, ASK[0] - 60, ASK[0] + 80)) * lw * .66 * k * (1 - .2 * fall);
                    g.beginPath();
                    g.arc(dot[0], dot[1], r, 0, TAU);
                    g.fill();
                }
                g.restore();
                if (t < TOUCH && often(.5)) {
                    const [x, y] = part1[part1.length - 1];
                    F.puff('fog', x, y, rnd(-16, 16), rnd(-34, -8), 4 * k, rnd(10, 16) * k, rnd(.4, .7), { a: .35 });
                }
            }
            const f = both(part(t, ASK[1] - 60, TOUCH)) * (1 - inn(part(t, TOUCH + 130, TURN + 60), 1.4));
            if (f > 0) {
                const y = mix(v.t - 90 * k, pts[0][1] - H * .04, f), x = gx - H * .16 * (1 - turn);
                g.save();
                g.fillStyle = wash(g, 0, v.t, 0, y, ['rgba(255, 238, 180, .34)', 'rgba(255, 238, 180, .06)']);
                g.beginPath();
                g.moveTo(x - 34 * k, v.t);
                g.lineTo(x + 34 * k, v.t);
                g.lineTo(x + 12 * k, y);
                g.lineTo(x - 12 * k, y);
                g.closePath();
                g.fill();
                at(g, x - 16 * k, y - 34 * k, Math.PI / 2 - .2, 1, 1, () => hand(g, 24 * k, { c: ['#fffdf0', '#ffe7a6', '#e0a94a', '#8a5a1c'], pinch: .8, arm: 2.4 }));
                g.restore();
            }
            touched(t > TOUCH, () => { for (let i = 0; i < 24; i++) {
                const a = rnd(0, TAU);
                F.spark(pts[0][0], pts[0][1], Math.cos(a) * rnd(40, 260), Math.sin(a) * rnd(40, 260), 'rad', { life: rnd(.3, .6), fall: 60 });
            } });
            const rp = part(t, TOUCH, TOUCH + 420);
            if (rp > 0 && rp < 1) {
                g.save();
                g.globalAlpha = (1 - rp) * .8;
                g.strokeStyle = '#fff2c4';
                for (let i = 0; i < 2; i++) {
                    g.lineWidth = (3 - i) * k * (1 - rp);
                    g.beginPath();
                    g.ellipse(pts[0][0], pts[0][1], (12 + 80 * out(rp) - i * 13) * k, (7 + 44 * out(rp) - i * 8) * k, 0, 0, TAU);
                    g.stroke();
                }
                g.restore();
            }
            sealed(t > DOWN[1], () => { for (let i = 0; i < 26; i++)
                F.spark(me.x + rnd(-.4, .4) * me.w, me.y, rnd(-230, 230), rnd(-200, 60), 'rad', { life: rnd(.3, .7) }); shove(S, me, { push: 10, far: 180 * k, list: rest(w) }); });
        } };
});
export const fabricate = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, END = 2420, p = foe(w, 230 * k), a = Math.atan2(p.y - me.y, p.x - me.x), GROW = 230, SAW = 430, PLANKS = 660, STEP = 62, H = clamp(Math.min(96 * k, me.t - v.t + me.h * .3), 54 * k, 96 * k), base = me.y + me.h * .3;
    const edge = (q, s) => { const c = Math.cos(a) * s, n = Math.sin(a) * s, z = Math.min(q.w * .34 / Math.abs(c || 1e-6), q.h * .3 / Math.abs(n || 1e-6)); return ([q.x + c * z, q.y + n * z]); }, A = edge(me, 1), B = edge(p, -1), D = Math.hypot(B[0] - A[0], B[1] - A[1]), N = Math.round(clamp(D / (19 * k), 5, 14)), DONE = PLANKS + N * STEP + 120, FALL = DONE + 380, wide = 40 * k, laid = Array.from({ length: N }, () => once()), saw = once(), hop = once(), sag = Math.min(26 * k, D * .16), flat = Math.abs(Math.cos(a));
    const on = (q, t) => { let b = 0; for (let i = 0; i < N; i++)
        b += 5 * k * hump(t, PLANKS + i * STEP + 150, PLANKS + i * STEP + 300) * Math.exp(-Math.abs(i / N - q) * 5); const walk = part(t, DONE, FALL), z = Math.exp(-(((q - walk) * 4) ** 2)) * 9 * k * (walk > 0 && walk < 1 ? 1 : 0); return ([mix(A[0], B[0], q), mix(A[1], B[1], q) + Math.sin(q * Math.PI) * sag * (.35 + .65 * flat) + (b + z) * Math.sin(q * Math.PI)]); };
    const trees = [[-.32, .82, 0], [.02, 1, 60], [.33, .74, 110]].map(([x, z, d]) => ({ x: me.x + x * me.w * .8, h: H * z, d }));
    return { ms: END - 60, begin() {
            go(w, me, 40, FALL + 200, (t) => ({ y: trees.reduce((s, n) => s - 4 * hump(t, 30 + n.d, 150 + n.d), 0) + Math.sin(t / 13) * 1.4 * part(t, SAW - 90, SAW) * (1 - part(t, PLANKS, PLANKS + 60)) + 3 * hump(t, DONE, DONE + 140) }), 80);
            go(w, p, DONE - 100, END - 40, (t) => ({ y: 4 * hump(t, DONE - 100, DONE + 60) + 8 * hump(t, FALL - 30, FALL + 150), r: 2 * hump(t, FALL - 30, FALL + 190) }), 60);
        }, step(t) {
            for (const [i, n] of trees.entries()) {
                const up = pop(part(t, 20 + n.d, GROW + n.d)), bare = both(part(t, SAW - 60 + n.d, SAW + 90 + n.d)), split = both(part(t, SAW + 110 + n.d, PLANKS + 60 + i * 60));
                if (up <= 0 || split >= 1)
                    continue;
                at(g, n.x, base, Math.sin(t / 15) * .03 * part(t, SAW - 90, SAW) * (1 - split), up * (1 - .5 * split), up * (1 - split * .9), () => tree(g, n.h, bare, Math.sin(t / 150 + i) * .5));
                if (bare > 0 && bare < 1)
                    for (let j = times(1.6); j--;)
                        F.dot('s', n.x + rnd(-.3, .3) * n.h, base - n.h * rnd(.5, 1), rnd(-130, 130), rnd(-120, 20), { ramp: [[.4, '#d8ee9a'], [.8, '#8fb84e'], [1, '#5f8034']], r: rnd(1.4, 3), life: rnd(.5, .9), fall: 160, drag: 2 });
            }
            saw(t > SAW + 60, () => { for (let i = 0; i < 16; i++)
                F.puff('dust', me.x + rnd(-.4, .4) * me.w, base - rnd(0, .6) * H, rnd(-90, 90), rnd(-90, 0), 3 * k, rnd(9, 15) * k, rnd(.3, .5), { a: .55 }); });
            const rp = part(t, PLANKS - 110, PLANKS + 60), nx = -Math.sin(a) * wide * .42, ny = Math.cos(a) * wide * .42, slip = part(t, FALL + 160, END - 80);
            if (rp > 0 && slip < 1)
                for (const s of [-1, 1])
                    rope(g, run(14, (q) => { const [x, y] = on(q * rp, t); return [x + nx * s + Math.sin(q * 8 + s) * 8 * k * slip, y + ny * s - (s < 0 ? 2 : 0) + 260 * k * inn(slip, 2) * (.4 + q)]; }), 4 * k, 1 - slip);
            for (let i = 0; i < N; i++) {
                const T = PLANKS + i * STEP, u = part(t, T, T + 170);
                if (u <= 0)
                    continue;
                const q = (i + .5) / N, [x, y] = on(q, t), n = trees[i % 3], drop = part(t, FALL + i * 34, FALL + i * 34 + 420), sx = n.x, sy = base - n.h * .4, X = mix(sx, x, both(u)), Y = mix(sy, y, both(u)) - Math.sin(u * Math.PI) * 46 * k + 300 * k * inn(drop, 2);
                if (drop >= 1)
                    continue;
                g.save();
                g.globalAlpha = 1 - inn(drop, 3);
                at(g, X, Y, a + Math.PI / 2 + (1 - u) * 5 * (i % 2 ? 1 : -1) + drop * 4 * (hash(i) - .5), 1, 1, () => plank(g, wide, Math.min(17 * k, D / N * .92), i));
                g.restore();
                laid[i](u >= 1, () => { for (let j = 0; j < 3; j++)
                    F.puff('dust', x, y, rnd(-60, 60), rnd(-50, 10), 2 * k, rnd(6, 10) * k, .3, { a: .5 }); });
            }
            const wk = part(t, DONE, FALL);
            if (wk > 0 && wk < 1) {
                const [x, y] = on(wk, t);
                ember(g, x, y - 13 * k, 12 * k, '255, 226, 150', .95);
                if (often(1.2))
                    F.spark(x, y - 8 * k, rnd(-30, 30), rnd(-60, 0), 'rad', { life: .4 });
            }
            hop(t > FALL - 20, () => { for (let i = 0; i < 12; i++)
                F.spark(B[0], B[1], rnd(-150, 150), rnd(-190, -20), 'rad', { life: .45 }); });
            void S;
            void v;
        } };
});
export const secretChest = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, END = 2440, p = foe(w, 170 * k), W = Math.min(p.w * .9, 132 * k), foot = clamp(p.t + p.h + 2, v.t + W * .9, v.t + v.h - 4), body = taken(w, p), LAND = 240, SNAP = 440, ETHER = ([620, 900]), TINY = 760, TAP = [1100, 1250], BACK = 1440, SPIT = 1640, HOME = 1890, FADE = ([1990, 2320]), s1 = Math.min(30 * k, me.h * .6), z = Math.min(.62, W * .78 / p.w), fell = once(), snap = once(), tiny = once(), taps = TAP.map(() => once()), back = once(), spit = once(), home = once();
    const lid = (t) => Math.max(1 - inn(part(t, SNAP - 90, SNAP), 2), both(part(t, SPIT - 70, SPIT)) * (1 - both(part(t, HOME, HOME + 90))));
    return { ms: END - 60, begin() {
            S.back(() => body.give());
            go(w, me, TINY - 20, END, (t) => ({ y: 5 * hump(t, TINY, TINY + 130) + TAP.reduce((s, T) => s + 5 * hump(t, T, T + 100), 0) }), 90);
        }, step(t) {
            const u = inn(part(t, 0, LAND), 1.9), gone = both(part(t, ...ETHER)), here = inn(part(t, BACK - 170, BACK), 2), f2 = both(part(t, ...FADE)), a = t < BACK - 170 ? 1 - gone : t < FADE[0] ? 1 : 1 - f2, y = t < LAND ? mix(v.t - W * .4, foot, u) : foot - (t < BACK && t > BACK - 170 ? 90 * k * (1 - here) : 0) - 26 * k * (t < BACK ? gone * (t < BACK - 170 ? 1 : 0) : f2), waver = (t < BACK - 170 ? gone : f2);
            const fly = part(t, SPIT, HOME);
            if (t >= LAND && t < HOME) {
                const q = both(part(t, LAND, SNAP - 40));
                if (t < SNAP)
                    at(g, p.x, mix(p.y, foot - W * .2, q), .16 * Math.sin(q * 5), mix(1, z, q), mix(1, z, q) * (1 - .5 * q), () => body.draw(g));
                else if (fly > 0)
                    at(g, p.x + Math.sin(fly * Math.PI) * 10 * k, mix(foot - W * .3, p.y, fly) - Math.sin(fly * Math.PI) * Math.min(92 * k, p.y - v.t - 14), (1 - fly) * TAU, mix(z, 1, fly), mix(z, 1, fly), () => body.draw(g));
            }
            if (a > .01 && (t < ETHER[1] || t > BACK - 170)) {
                const L = lid(t), sq = hump(t, LAND, LAND + 140) * .12 + hump(t, BACK, BACK + 150) * .15 + hump(t, SNAP, SNAP + 120) * .07;
                F.light(lo, p.x, y - W * .3, W * 1.1, .42 * waver * a + .5 * L * (t > SPIT - 80 ? 1 : 0), waver ? '150, 130, 255' : '255, 214, 120');
                if (waver > .02)
                    for (const e of [-1, 1]) {
                        g.save();
                        g.globalAlpha = a * .5;
                        g.translate(p.x + e * 13 * k * waver * (1 + .4 * Math.sin(t / 60)), y);
                        chest(g, W, L);
                        g.restore();
                    }
                g.save();
                g.globalAlpha = a;
                g.translate(p.x, y);
                g.rotate(t < LAND ? -.2 * (1 - u) : 0);
                g.scale(1 + sq * .6, 1 - sq);
                chest(g, W, L);
                g.restore();
                if (waver > .05 && waver < .95)
                    for (let i = times(1.6); i--;)
                        F.puff('force', p.x + rnd(-.5, .5) * W, y - rnd(0, .6) * W, rnd(-30, 30), rnd(-90, -30), 3 * k, rnd(9, 15) * k, rnd(.3, .6), { a: .5 });
            }
            const c = pop(part(t, TINY - 60, TINY + 150)) * (1 - inn(part(t, FADE[0] + 40, FADE[1] - 40), 1.5));
            if (c > 0)
                at(g, me.x, me.y + me.h * .3 - 20 * k * hump(t, TINY - 60, TINY + 150), 0, c, c * (1 - .16 * TAP.reduce((s, T) => s + hump(t, T, T + 100), 0)), () => chest(g, s1, .9 * lid(t) * (t > SPIT - 80 ? 1 : 0)));
            const hq = both(part(t, TAP[0] - 200, TAP[0] - 40)) * (1 - both(part(t, TAP[1] + 60, TAP[1] + 260)));
            if (hq > 0) {
                const d = TAP.reduce((s, T) => s + hump(t, T - 60, T + 70), 0);
                at(g, me.x + (22 + 80 * (1 - hq)) * k, me.y + me.h * .3 - s1 * .62 - (40 + 70 * (1 - hq) - 19 * d) * k, Math.PI / 2 + .55, 1, 1, () => hand(g, 19 * k, { pinch: .85, arm: 1.6 }));
            }
            const th = part(t, ETHER[1] - 60, TAP[0]) * (1 - part(t, BACK - 60, BACK + 80));
            if (th > 0) {
                g.save();
                g.globalAlpha = .8 * th;
                g.setLineDash([3, 9]);
                g.lineDashOffset = -t / 14;
                line(g, run(12, (q) => ([mix(me.x, p.x, q), mix(me.y, foot - W * .3, q) - Math.sin(q * Math.PI) * 26 * k])), [[2.4 * k, '#c9bcff']]);
                g.restore();
            }
            fell(t >= LAND, () => { body.take(); dust(w, p.x, foot, W * .5, 14); shove(S, p, { push: 13, far: 200 * k, list: rest(w, p) }); });
            snap(t >= SNAP, () => { for (let i = 0; i < 12; i++)
                F.spark(p.x + rnd(-.4, .4) * W, foot - W * .36, rnd(-190, 190), rnd(-110, 40), 'steel', { life: .4 }); });
            tiny(t >= TINY + 90, () => { for (let i = 0; i < 9; i++)
                F.spark(me.x, me.y, rnd(-130, 130), rnd(-150, 0), 'force', { life: .4 }); });
            for (const [i, T] of TAP.entries())
                taps[i](t >= T, () => { for (let j = 0; j < 6; j++)
                    F.spark(me.x, me.y, rnd(-110, 110), rnd(-130, 0), 'rad', { life: .3 }); });
            back(t >= BACK, () => { dust(w, p.x, foot, W * .5, 16); shove(S, p, { push: 15, far: 220 * k, list: rest(w, p) }); for (let i = 0; i < 14; i++)
                F.spark(p.x, foot - W * .3, rnd(-230, 230), rnd(-200, 20), 'force', { life: .45 }); });
            spit(t >= SPIT, () => { for (let i = 0; i < 18; i++)
                F.spark(p.x + rnd(-.3, .3) * W, foot - W * .36, rnd(-150, 150), rnd(-330, -90), 'rad', { life: rnd(.4, .7) }); });
            home(t >= HOME, () => { body.give(); press(S, p.el, .7); dust(w, p.x, p.t + p.h, p.w * .5, 8); });
        } };
});
