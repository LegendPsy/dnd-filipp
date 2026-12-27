// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/cantrips.js
import { part, mix, inn, out, both, rnd, clamp, press, shove } from '../kit.js';
import { ghosts, tug, gather } from '../holds/world.js';
import { coat, foe, round, some } from '../holds/first.js';
import { card, carry, other } from '../ways.js';
import { sword, tongue } from './cantrips-draw.js';
const TAU = Math.PI * 2;
const rest = (w, ...skip) => w.list.filter((p) => p.el !== w.me.el && !skip.some((s) => s.el === p.el)).map((p) => p.el);
const above = (w, need) => (w.me.t - w.view.t > need || w.me.t - w.view.t > w.view.t + w.view.h - w.me.t - w.me.h ? 1 : -1);
const ride = (w, el, T0, T1, f, n = 18) => w.S.move(el, [...Array.from({ length: n }, (_, i) => ({ transform: f(mix(T0, T1, i / n)) })), { transform: 'none' }], { delay: T0, duration: T1 - T0, easing: 'linear' });
const FIRE = ['rgba(226, 74, 24, .92)', '#ff9a34', '#fff1b8'], GREEN = [[.25, '#f4ffe4'], [.6, '#8df58a'], [1, '#2fa85c']], EMBER = [[.2, '#fff3c4'], [.55, '#ffb04a'], [1, '#c8431c']];
let pace = 1;
const often = (n) => Math.random() < n * pace;
const times = (n) => Math.floor(n * pace) + (Math.random() < (n * pace) % 1 ? 1 : 0);
const timed = (make) => ((w) => { const p = make(w), step = p.step; let last = 0; p.step = (t, o) => { pace = clamp((t - last) / 16.7, 0, 3); last = t; return step.call(p, t, o); }; return p; });
const green = (GREEN), ember = (EMBER);
export const bladeWard = timed((w) => {
    const { S, F, hi: g, me, k } = w, sx = me.x < w.view.x ? 1 : -1, HIT = 230, END = 500, L = 92 * k, GAP = 6 * k, X0 = -me.w * .36, X1 = me.w * .47;
    let hit = false, snap = false;
    const at = (t) => mix(X0, X1, both(part(t, HIT, END)) ** .85);
    return { ms: 620, step(t) {
            const y = me.t - GAP;
            if (!hit && t >= HIT) {
                hit = true;
                S.move(me.el, [{ transform: 'none' }, { transform: 'translateY(3px)', offset: .16 }, { transform: 'translateY(1.5px)', offset: .6 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
                for (let i = 0; i < 14; i++)
                    F.spark(me.x + sx * X0, y, sx * rnd(-180, 260), rnd(-300, -30), 'steel');
            }
            if (t < END) {
                const q = inn(part(t, 0, HIT), 2.1), c = at(t), z = part(t, HIT, END), A = mix(mix(1.95, .46, q), .24, z), R = L * mix(.8, .3, z), lift = (1 - q) * (me.t + L);
                g.save();
                g.translate(me.x + sx * c, y - lift);
                g.scale(sx, 1);
                g.rotate(-A);
                g.translate(R, 0);
                g.scale(-1, 1);
                sword(g, L, 4.6 * k);
                g.restore();
            }
            const on = part(t, HIT - 20, HIT + 20) * (1 - part(t, END, END + 170));
            if (on > 0) {
                const x = me.x + sx * at(t), r = 58 * k, l = g.createLinearGradient(x - r, 0, x + r, 0);
                l.addColorStop(0, 'rgba(150, 196, 255, 0)');
                l.addColorStop(.5, `rgba(226, 240, 255, ${on})`);
                l.addColorStop(1, 'rgba(150, 196, 255, 0)');
                g.save();
                g.beginPath();
                g.rect(x - r, y - 30, r * 2, me.h + 60);
                g.clip();
                g.strokeStyle = l;
                for (const [d, lw] of [[0, 2.6], [5, 1.2], [9.5, .7]]) {
                    g.lineWidth = lw * k;
                    g.beginPath();
                    g.roundRect(me.l - GAP - d, me.t - GAP - d, me.w + (GAP + d) * 2, me.h + (GAP + d) * 2, 14 + d);
                    g.stroke();
                }
                g.restore();
                F.light(g, x, y, 34 * k, .5 * on, '196, 220, 255');
            }
            if (t > HIT && t < END)
                for (let i = times(3); i--;)
                    F.spark(me.x + sx * at(t), y, sx * rnd(60, 330), rnd(-230, 10), 'steel', { life: rnd(.2, .5) });
            if (!snap && t >= END) {
                snap = true;
                tug(S, me.el, sx * 2.5, 0, 220);
                const x = me.x + sx * X1;
                for (let i = 0; i < 9; i++)
                    F.shard(x + sx * (i - 2) * 6 * k, y - i * 2.4 * k, sx * rnd(20, 190), rnd(-40, 90), rnd(3, 6.5) * k, ['#eef3fa', '#8491a8', '#17141f'], { vz: rnd(200, 430), life: rnd(.42, .56) });
                for (let i = 0; i < 12; i++)
                    F.spark(x, y, sx * rnd(-60, 330), rnd(-280, 40), 'steel');
            }
        } };
});
function stand(w, L) { const { me, k } = w, up = above(w, L + 24 * k); return { up, x: me.x, y: up > 0 ? me.t : me.t + me.h, mid: (up > 0 ? me.t : me.t + me.h) - up * L * .55 }; }
export const boomingBlade = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, L = 88 * k, o = stand(w, L), SLAM = 560, N = 4, near = w.list.filter((p) => p.el !== me.el && Math.hypot(p.x - me.x, p.y - me.y) < 210 * k);
    let n = 0, hit = false;
    return { ms: 900, step(t) {
            const out1 = out(part(t, 0, 130), 2), drop = inn(part(t, SLAM - 70, SLAM), 2), up = out1 * (1 - drop), load = part(t, 200, SLAM - 70);
            while (n < N && t >= 120 + n * 95) {
                n++;
                for (const p of near) {
                    const dx = o.x - p.x, dy = o.mid - p.y, d = Math.hypot(dx, dy) || 1, f = (3 + n) * Math.exp(-d / 170);
                    if (f > .7)
                        S.move(p.el, [{ transform: 'none' }, { transform: `translate(${(dx / d * f).toFixed(1)}px, ${(dy / d * f).toFixed(1)}px)`, offset: .5 }, { transform: 'none' }], { duration: 170, delay: 40, easing: 'ease-in-out' });
                }
            }
            for (let i = 0; i < N; i++) {
                const q = part(t, 100 + i * 95, 330 + i * 95);
                if (q <= 0 || q >= 1)
                    continue;
                const r = mix(150 * k, 9 * k, inn(q, 1.5)), a = Math.min(1, q * 3) * mix(.45, 1, q);
                for (const [d, lw, col] of ([[0, 3, `rgba(236, 244, 255, ${a})`], [7 * k, 1.6, `rgba(168, 188, 222, ${a * .7})`]])) {
                    g.strokeStyle = col;
                    g.lineWidth = lw * k;
                    g.lineCap = 'round';
                    for (const s of [0, Math.PI]) {
                        g.beginPath();
                        for (let j = 0; j <= 16; j++) {
                            const b = s + (j / 16 - .5) * 1.7, R = r + d + Math.sin(j * 2.6 + t / 14) * 1.8 * k;
                            g.lineTo(o.x + Math.cos(b) * R, o.mid + Math.sin(b) * R * .92);
                        }
                        g.stroke();
                    }
                }
            }
            if (up > .01) {
                g.save();
                g.beginPath();
                if (o.up > 0)
                    g.rect(v.l, v.t, v.w, o.y - v.t);
                else
                    g.rect(v.l, o.y, v.w, v.t + v.h - o.y);
                g.clip();
                const hum = 5.5 * k * load * load;
                for (const [j, a] of hum > .4 ? [[-1, .32], [1, .32], [.55, .5], [0, 1]] : [[0, 1]]) {
                    g.save();
                    g.globalAlpha = a;
                    g.translate(o.x + Math.sin(t / 7) * hum * j + (j ? j * hum * .6 : 0), o.y);
                    g.rotate(-o.up * Math.PI / 2);
                    g.translate(-L * (1 - up) - 2, 0);
                    sword(g, L, 4.8 * k);
                    g.restore();
                }
                if (load > .1)
                    F.light(g, o.x, o.mid, 50 * k * load, .5 * load, '206, 224, 255');
                g.restore();
            }
            if (!hit && t >= SLAM) {
                hit = true;
                shove(S, me, { push: 15, far: 150, list: rest(w) });
                S.move(me.el, Array.from({ length: 15 }, (_, i) => ({ transform: i === 14 ? 'none' : `translate(${((i % 2 ? 1 : -1) * 4.2 * (1 - i / 14) ** 1.5).toFixed(2)}px, ${i ? 0 : 2}px)` })), { duration: 430, easing: 'linear' });
                for (let i = 0; i < 26; i++) {
                    const [x, y, nx, ny] = round(me, i / 26, 0), s = rnd(90, 230);
                    F.puff('snd', x, y, nx * s, ny * s, 5 * k, rnd(12, 24) * k, rnd(.22, .4), { a: .8 });
                }
            }
            if (t > SLAM && t < 900) {
                const a = 1 - part(t, SLAM, 880);
                for (const d of [2, 6]) {
                    g.strokeStyle = `rgba(226, 238, 255, ${a * (d > 2 ? .5 : .95)})`;
                    g.lineWidth = 1.7 * k;
                    g.beginPath();
                    for (let i = 0; i <= 72; i++) {
                        const [x, y] = round(me, i / 72, d + Math.sin(i * 1.9 + t / 9) * 2.6 * a);
                        g.lineTo(x, y);
                    }
                    g.stroke();
                }
            }
        } };
});
export const greenFlameBlade = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 120), L = 84 * k, o = stand(w, L), side = p.x >= me.x ? 1 : -1, CUT = 440, LAND = 610, END = 1010, base = -o.up * Math.PI / 2;
    const [px, py] = [p.l + p.w * (side > 0 ? .16 : .84), p.t + 2];
    let hit = false, x0 = 0, y0 = 0;
    const burn = (x, y, vx, vy, r = 1) => { F.puff('fey', x, y, vx + rnd(-14, 14), vy + rnd(-70, -30), 5 * k * r, rnd(9, 14) * k * r, rnd(.18, .32), { add: true, a: .95 }); if (Math.random() < .3)
        F.dot('s', x, y, vx * .5 + rnd(-50, 50), vy * .5 + rnd(-150, -40), { ramp: green, r: rnd(.6, 1.3), life: rnd(.25, .5), fall: 60, drag: 2 }); };
    return { ms: END, step(t) {
            const up = out(part(t, 0, 120), 2) * (1 - inn(part(t, CUT + 50, CUT + 190), 1.6)), swing = -.5 * both(part(t, 230, 330)) + 1.95 * inn(part(t, 330, CUT), 1.6), a = base + side * o.up * swing, fire = out(part(t, 90, 300), 1.4);
            if (up > .01) {
                const X = o.x, Y = o.y + o.up * 6 * k, c = Math.cos(a), s = Math.sin(a);
                g.save();
                g.beginPath();
                if (o.up > 0)
                    g.rect(v.l, v.t, v.w, o.y - v.t + (swing > .3 ? 90 : 0));
                else
                    g.rect(v.l, o.y - (swing > .3 ? 90 : 0), v.w, v.h);
                g.clip();
                g.translate(X, Y);
                g.rotate(a);
                g.translate(-L * (1 - up), 0);
                sword(g, L, 4.6 * k);
                if (fire > 0 && t < CUT + 40) {
                    const l = g.createLinearGradient(0, 0, L * fire + 1, 0);
                    l.addColorStop(0, 'rgba(90, 232, 120, .5)');
                    l.addColorStop(1, 'rgba(226, 255, 196, .95)');
                    g.fillStyle = l;
                    g.beginPath();
                    g.moveTo(3, -4.6 * k);
                    g.lineTo(L * fire, -3 * k);
                    g.lineTo(L * fire, 3 * k);
                    g.lineTo(3, 4.6 * k);
                    g.closePath();
                    g.fill();
                }
                g.restore();
                if (t < CUT)
                    for (let i = times(5); i--;) {
                        const q = rnd(.06, 1) * fire;
                        burn(X + c * L * q * up, Y + s * L * q * up, 0, 0, .8 + .4 * q);
                    }
                x0 = X + c * L;
                y0 = Y + s * L;
            }
            const fly = part(t, CUT - 20, LAND);
            if (fly > 0 && fly < 1) {
                const at = (q) => [mix(x0, px, q), mix(y0, py, q) - Math.sin(q * Math.PI) * 34 * k];
                for (let i = 0; i < 6; i++) {
                    if (!often(1))
                        continue;
                    const [x, y] = at(clamp(fly - i * .035));
                    burn(x, y, 0, 40, 1.25 - i * .12);
                }
                const [x, y] = at(fly);
                F.light(g, x, y, 60 * k, .55, '130, 255, 150');
            }
            if (!hit && t >= LAND) {
                hit = true;
                if (p.el !== me.el)
                    tug(S, p.el, side * 5, 3, 300, side * 1.6);
                for (let i = 0; i < 14; i++)
                    F.dot('s', px, py, side * rnd(-60, 260), rnd(-240, -30), { ramp: green, r: rnd(.7, 1.6), life: rnd(.3, .6), fall: 420, drag: 1.8 });
            }
            if (t > LAND && t < END - 60) {
                const q = out(part(t, LAND, LAND + 230), 1.5), z = 1 - part(t, LAND + 170, END - 60);
                for (let i = 0; i < 5; i++)
                    if (often(z + .1))
                        burn(mix(px, p.x + side * p.w * .46, rnd(part(t, LAND + 140, END - 40), 1) * q), py, 0, -10, .55 + .6 * z);
                F.light(g, mix(px, p.x + side * p.w * .3, q), py, 74 * k, .34 * z, '130, 255, 150');
            }
        } };
});
export const controlFlames = timed((w) => {
    const { S, F, hi: g, me, k } = w, up = above(w, 120 * k), y0 = up > 0 ? me.t : me.t + me.h, cx = me.x, cy = y0 - up * 60 * k, N = 30, PINCH = 850;
    const form = [
        (q) => [me.l + me.w * (.08 + .84 * q), y0],
        (q) => { const a = q * TAU * 5, r = 17 * k * Math.sqrt(q); return [cx + Math.cos(a) * r, cy + 12 * k + Math.sin(a) * r]; },
        (q) => [cx + Math.sin(q * 9) * 6 * k * (1 - q), y0 - up * (6 + 108 * q) * k],
        (q, t) => { const a = q * TAU + t / 130; return [cx + Math.cos(a) * 40 * k, cy + Math.sin(a) * 36 * k]; },
        () => [cx, cy],
    ], at = [0, 150, 330, 500, 760];
    let done = false;
    return { ms: 1000, begin() { S.move(me.el, [{ transform: 'none' }, { transform: 'scale(1.03, .94)', offset: .3 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); }, step(t) {
            if (t < PINCH) {
                let j = at.length - 1;
                while (t < at[j])
                    j--;
                const m = both(part(t, at[j], at[j] + (j === 4 ? 90 : 140))), z = part(t, 0, 90) * (1 - .55 * part(t, at[4], PINCH)), r = (j === 2 ? .95 : 1.05) * z;
                for (let i = 0; i < N; i++) {
                    if (!often(.62))
                        continue;
                    const q = (i + Math.random()) / N, [x1, y1] = form[j](q, t), [a, b] = j ? form[j - 1](q, t) : [x1, y1], x = mix(a, x1, m), y = mix(b, y1, m);
                    F.puff('fire', x, y, rnd(-12, 12), rnd(-85, -35), 6.5 * k * r, rnd(10, 16) * k * r, rnd(.16, .27), { add: true });
                }
                if (often(.5))
                    F.dot('s', cx + rnd(-30, 30) * k, cy + rnd(-20, 20) * k, rnd(-60, 60), rnd(-190, -60), { ramp: ember, r: rnd(.6, 1.2), life: rnd(.25, .5), fall: -40 });
                F.light(g, cx, mix(y0, cy, part(t, 120, 260)), 120 * k, .3 * z, '255, 170, 80');
            }
            else if (!done) {
                done = true;
                press(S, me.el, .3);
                for (let i = 0; i < 9; i++)
                    F.dot('s', cx, cy, rnd(-90, 90), rnd(-90, 60), { ramp: ember, r: rnd(.6, 1.1), life: rnd(.15, .3), fall: 300 });
                for (let i = 0; i < 6; i++)
                    F.puff('dust', cx + rnd(-2, 2), cy - i * 3 * k, rnd(-6, 6), -40 - i * 16, 3 * k, rnd(8, 15) * k, rnd(.35, .55), { a: .75, drag: 1 });
            }
        } };
});
export const shapeWater = timed((w) => {
    const { S, F, hi: g, me, k } = w, up = above(w, 104 * k), y0 = up > 0 ? me.t + 4 : me.t + me.h - 4, H = 58 * k, R = 24 * k, OUT = 260, BOX = 420, GO = 760, HIT = 890, N = 48;
    let hit = false;
    return { ms: HIT + 120, step(t) {
            const rise = out(part(t, 30, OUT), 1.8), fall = inn(part(t, GO, HIT), 2), h = rise * (1 - fall), y = up > 0 ? y0 - H * h : y0 + H * h, z = Math.min(1, .3 + rise), sq = both(part(t, OUT + 30, BOX)) * (1 - part(t, GO, GO + 60) * .6);
            if (t < HIT) {
                const kick = Math.exp(-Math.max(0, t - BOX) / 150) * part(t, OUT, BOX), W = 3 * k * (1 + 1.6 * kick), pts = [];
                for (let i = 0; i < N; i++) {
                    const a = i / N * TAU, c = Math.cos(a), s = Math.sin(a), box = 1 / Math.max(Math.abs(c), Math.abs(s)), r = R * z * mix(1, Math.min(box, 1.3) * .92, sq) + W * (Math.sin(a * 3 + t / 62) * .5 + Math.sin(a * 2 - t / 47) * .5) * z;
                    pts.push([me.x + c * r * (1 + .1 * Math.sin(t / 70) * (1 - sq)), y + s * r * (1 + .22 * fall)]);
                }
                const body = (q) => { q.beginPath(); for (let i = 0; i < N; i++) {
                    const [a, b] = pts[i], [c, d] = pts[(i + 1) % N];
                    if (!i)
                        q.moveTo((a + c) / 2, (b + d) / 2);
                    else
                        q.quadraticCurveTo(a, b, (a + c) / 2, (b + d) / 2);
                } q.closePath(); };
                const neck = 1 - part(t, OUT - 30, OUT + 120);
                if (neck > 0) {
                    const b = 9 * k * neck, yb = y + up * R * z * .7;
                    g.beginPath();
                    g.moveTo(me.x - b * 1.7, y0);
                    g.quadraticCurveTo(me.x - b * .3, (y0 + yb) / 2, me.x - b, yb);
                    g.lineTo(me.x + b, yb);
                    g.quadraticCurveTo(me.x + b * .3, (y0 + yb) / 2, me.x + b * 1.7, y0);
                    g.closePath();
                    g.fillStyle = 'rgba(96, 184, 224, .88)';
                    g.fill();
                }
                const l = g.createLinearGradient(me.x - R, y - R, me.x + R * .6, y + R * 1.1);
                l.addColorStop(0, 'rgba(206, 242, 255, .92)');
                l.addColorStop(.4, 'rgba(92, 184, 226, .86)');
                l.addColorStop(1, 'rgba(26, 92, 146, .92)');
                body(g);
                g.fillStyle = l;
                g.fill();
                g.save();
                body(g);
                g.clip();
                g.lineCap = 'round';
                for (let i = 0; i < 3; i++) {
                    const yy = y - R * .5 + i * R * .55;
                    g.strokeStyle = `rgba(226, 250, 255, ${.5 - i * .12})`;
                    g.lineWidth = (3 - i * .7) * k;
                    g.beginPath();
                    for (let j = 0; j <= 10; j++)
                        g.lineTo(me.x - R * 1.2 + j * R * .24, yy + Math.sin(j * .9 + t / 90 + i * 2) * 3.4 * k);
                    g.stroke();
                }
                g.restore();
                body(g);
                g.strokeStyle = 'rgba(232, 251, 255, .95)';
                g.lineWidth = 1.6 * k;
                g.stroke();
                g.fillStyle = 'rgba(255, 255, 255, .9)';
                g.beginPath();
                g.ellipse(me.x - R * .5 * z, y - R * .52 * z, 5.4 * k * z, 3 * k * z, -.6, 0, TAU);
                g.fill();
                if (t < BOX && often(.5))
                    F.dot('d', me.x + rnd(-R, R), y + rnd(0, R), rnd(-30, 30), rnd(0, 60), { c: ['#d6f3ff', '#6fb4d4'], r: rnd(1, 2.2) * k, fall: 520, life: .4 });
            }
            if (!hit && t >= HIT) {
                hit = true;
                press(S, me.el, .9);
                shove(S, me, { push: 5, far: 100, list: rest(w) });
                for (let i = 0; i < 30; i++) {
                    const a = rnd(-Math.PI, 0), s = rnd(60, 280);
                    F.dot('d', me.x + rnd(-R, R), y0, Math.cos(a) * s * 1.2, Math.sin(a) * s * up, { c: ['#d6f3ff', '#6fb4d4'], r: rnd(1.2, 3.6) * k, fall: 700 * up, drag: 1.2, life: rnd(.35, .6) });
                }
                for (let i = 0; i < 10; i++)
                    F.puff('water', me.x + rnd(-R, R), y0, rnd(-190, 190), rnd(-70, 20), 7 * k, rnd(14, 24) * k, rnd(.25, .42), { a: .75 });
            }
        } };
});
const SOIL = ['#7a5638', '#5a3d28', '#93704a'], CLOD = ['#a57b51', '#5c3f29', '#2c1d14'];
export const moldEarth = timed((w) => {
    const { S, F, me, k } = w, KNEAD = [40, 190, 340], DOWN = 640, HIT = 830, top = Math.min(40 * k, Math.max(16, me.t - w.view.t - 4));
    const lift = (t) => { let h = 0; KNEAD.forEach((b, i) => { h = mix(h, [.38, .72, 1][i], out(part(t, b, b + 130), 2.4)); }); return h * (1 - inn(part(t, DOWN, HIT), 2)); };
    const lumps = Array.from({ length: 26 }, (_, i) => ({ x: rnd(-.5, .5), y: rnd(0, 1), r: rnd(2.4, 6), c: SOIL[i % 3], a: rnd(0, 3) })), jag = Array.from({ length: 15 }, () => rnd(-3, 4));
    let n = 0;
    return carry(w, HIT, {
        shade: 0,
        pose: (t) => { const h = lift(t), q = KNEAD.reduce((s, b, i) => s + Math.sin(part(t, b, b + 190) * Math.PI) * (i % 2 ? -1 : 1), 0); return { y: -top * h, up: h * .12, r: q * 2.2 * (t < DOWN ? 1 : 0) }; },
        step(t, p) {
            const h = -p.y, g = w.hi, b = me.t + me.h, x0 = me.l + 3, W = me.w - 6;
            if (h > 1) {
                g.save();
                g.beginPath();
                g.moveTo(x0, b - h - 14);
                g.lineTo(x0 + W, b - h - 14);
                g.lineTo(x0 + W + 3, b - 3);
                for (let i = 14; i >= 0; i--)
                    g.lineTo(x0 - 3 + (W + 6) * i / 14, b + jag[i]);
                g.closePath();
                const l = g.createLinearGradient(0, b - top - 8, 0, b);
                l.addColorStop(0, '#8b9a4e');
                l.addColorStop(.14, '#6d5133');
                l.addColorStop(.55, '#7d5a3a');
                l.addColorStop(1, '#4a3222');
                g.fillStyle = l;
                g.fill();
                g.strokeStyle = '#24170f';
                g.lineWidth = 1.5;
                g.stroke();
                g.clip();
                for (const o of lumps) {
                    g.save();
                    g.translate(me.x + o.x * W, b - top * .95 + o.y * top + (top - h) * .4);
                    g.rotate(o.a);
                    g.fillStyle = o.c;
                    g.beginPath();
                    g.ellipse(0, 0, o.r * 1.5 * k, o.r * k, 0, 0, TAU);
                    g.fill();
                    g.strokeStyle = 'rgba(30, 18, 10, .5)';
                    g.lineWidth = .9;
                    g.stroke();
                    g.restore();
                }
                g.restore();
                if (often(.55) && t < DOWN + 60) {
                    const s = Math.random() < .5 ? -1 : 1;
                    F.shard(me.x + s * me.w * .49, b - rnd(0, h), s * rnd(10, 60), 20, rnd(1.6, 3.6) * k, CLOD, { vz: 0, fall: 520, life: rnd(.3, .5) });
                }
            }
            while (n < 3 && t >= KNEAD[n]) {
                n++;
                shove(S, me, { push: 4 + n * 1.6, far: 110, list: rest(w) });
                for (let i = 0; i < 9; i++) {
                    const s = i % 2 ? 1 : -1;
                    F.shard(me.x + s * me.w * rnd(.3, .52), b - 3, s * rnd(30, 170), rnd(-60, 40), rnd(2, 5) * k, CLOD, { vz: rnd(130, 330), life: rnd(.4, .7) });
                }
            }
        },
        land() { press(S, me.el, .7); shove(S, me, { push: 8, far: 120, list: rest(w) }); for (let i = 0; i < 22; i++) {
            const [x, y, nx, ny] = round(me, Math.random(), 0), s = rnd(40, 170);
            F.puff('dust', x, y, nx * s, ny * s, 6, rnd(12, 22) * k, rnd(.25, .42), { a: .85 });
        } },
    });
});
export const gust = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 130), self = p.el === me.el, dx = self ? 1 : p.x - me.x, dy = self ? 0 : p.y - me.y, D = Math.hypot(dx, dy) || 1, ux = dx / D, uy = dy / D, A = Math.atan2(uy, ux), LEN = (self ? 120 : D) + 90 * k, HIT = 190;
    const lines = Array.from({ length: 11 }, (_, i) => ({ o: (i / 10 - .5) * 2, at: rnd(0, 250), ms: rnd(230, 330), c: i % 4 === 1 ? (i % 8 === 1 ? 1 : -1) : 0 }));
    let hit = false;
    return { ms: 620, begin() { S.move(me.el, [{ transform: 'none' }, { transform: `translate(${(-ux * 6).toFixed(1)}px, ${(-uy * 6).toFixed(1)}px)`, offset: .25 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); }, step(t) {
            g.save();
            g.translate(me.x, me.y);
            g.rotate(A);
            g.lineCap = 'round';
            for (const l of lines) {
                const q = part(t, l.at, l.at + l.ms);
                if (q <= 0 || q >= 1)
                    continue;
                const head = LEN * out(q, 1.3), tail = Math.max(10, head - 95 * k * Math.sin(q * Math.PI)), wide = (x) => l.o * mix(9, 31, x / LEN) * k + Math.sin(x / 30 + l.at) * 5 * k;
                g.beginPath();
                for (let i = 0; i <= 14; i++) {
                    const x = mix(tail, head, i / 14);
                    g.lineTo(x, wide(x));
                }
                if (l.c) {
                    const r = 9 * k * part(q, .35, .8), y = wide(head);
                    if (r > 1)
                        for (let i = 1; i <= 12; i++) {
                            const a = -Math.PI / 2 + i / 12 * 4.4, R = r * (1 - i / 17);
                            g.lineTo(head + Math.cos(a) * R, y + l.c * (r + Math.sin(a) * R));
                        }
                }
                const a = Math.sin(q * Math.PI);
                g.strokeStyle = `rgba(150, 178, 214, ${.4 * a})`;
                g.lineWidth = 4.4 * k;
                g.stroke();
                g.strokeStyle = `rgba(242, 248, 255, ${.95 * a})`;
                g.lineWidth = 1.7 * k;
                g.stroke();
            }
            g.restore();
            if (t < 380)
                for (let i = times(2); i--;) {
                    const o = rnd(-14, 14) * k, s = rnd(420, 760);
                    F.puff('dust', me.x + ux * me.w * .3 - uy * o, me.y + uy * me.h * .3 + ux * o, ux * s, uy * s, 4, rnd(9, 16) * k, rnd(.2, .34), { a: .6, drag: 1.4 });
                }
            if (!hit && t >= HIT) {
                hit = true;
                const r = (uy < 0 ? -1 : 1) * (ux < 0 ? -1 : 1) * 5, X = ux * 24 * k, Y = uy * 24 * k, m = (q, z) => `translate(${(X * q).toFixed(1)}px, ${(Y * q).toFixed(1)}px) rotate(${(r * z).toFixed(1)}deg)`;
                if (!self)
                    S.move(p.el, [{ transform: 'none' }, { transform: m(.8, 1), offset: .2, easing: 'ease-out' }, { transform: m(1, .8), offset: .42 }, { transform: m(1, .2), offset: .6, easing: 'ease-in-out' }, { transform: 'none' }], { duration: 640, easing: 'ease-out' });
                for (const q of w.list) {
                    const X1 = q.x - me.x, Y1 = q.y - me.y, off = Math.abs(X1 * uy - Y1 * ux), on = X1 * ux + Y1 * uy;
                    if (q.el !== p.el && q.el !== me.el && on > 0 && on < LEN && off < 50 * k)
                        tug(S, q.el, ux * 4, uy * 4, 300);
                }
            }
            if (hit && !self && t < 430) {
                const s = rnd(-.45, .45);
                F.puff('dust', p.x + ux * 18 - uy * s * p.w, p.y + p.h * .45 + ux * s * p.h * .3, ux * rnd(20, 90), uy * rnd(20, 90) - 10, 4, rnd(9, 15) * k, rnd(.25, .4), { a: .8 });
            }
        } };
});
export const produceFlame = timed((w) => {
    const { S, F, hi: g, me, k } = w, LIT = 110, SIT = 700, END = 900, y0 = me.t + 5, H = Math.min(52 * k, Math.max(30, me.t - w.view.t)), near = w.list.filter((p) => p.el !== me.el);
    let lit = false, sat = false;
    return { ms: END, step(t) {
            if (t < LIT) {
                if (often(.8))
                    F.spark(me.x + rnd(-2, 2), y0 - 3, rnd(-120, 120), rnd(-190, -40), 'fire', { life: rnd(.1, .24) });
                return;
            }
            if (!lit) {
                lit = true;
                press(S, me.el, .35);
                for (const p of near) {
                    const d = Math.hypot(p.x - me.x, p.y - y0), f = .55 * Math.exp(-d / (120 * k));
                    if (f > .05)
                        S.move(p.el, [{ filter: 'none' }, { filter: `brightness(${1 + f}) sepia(${(f * .5).toFixed(2)})`, offset: .18 }, { filter: `brightness(${1 + f * .75}) sepia(${(f * .4).toFixed(2)})`, offset: .4 }, { filter: `brightness(${1 + f}) sepia(${(f * .5).toFixed(2)})`, offset: .72 }, { filter: 'none' }], { duration: SIT - LIT + 160, easing: 'ease-in-out' });
                }
                for (let i = 0; i < 9; i++)
                    F.spark(me.x, y0 - 8, rnd(-110, 110), rnd(-230, -60), 'fire');
            }
            const grow = out(part(t, LIT, LIT + 150), 2) * (1 + .3 * Math.sin(part(t, LIT + 40, LIT + 240) * Math.PI)), sit = both(part(t, SIT, END - 40)), z = grow * (1 - sit);
            if (z <= .02)
                return;
            const sway = (Math.sin(t / 88) * 5 + Math.sin(t / 37) * 2.2) * k, y = y0 + sit * me.h * .3;
            F.light(g, me.x, y - H * .4 * z, 92 * k, .42 * z, '255, 178, 92');
            tongue(g, me.x, y, 14 * k * z, (H + Math.sin(t / 51) * 3 * k) * z, sway, FIRE);
            g.fillStyle = `rgba(90, 150, 255, ${.55 * z})`;
            g.beginPath();
            g.ellipse(me.x, y - 1.5 * k, 7 * k * z, 3 * k * z, 0, 0, TAU);
            g.fill();
            if (often(.22))
                F.dot('s', me.x + rnd(-6, 6), y - H * .6, rnd(-20, 20), rnd(-90, -40), { ramp: ember, r: rnd(.5, 1.1), life: rnd(.3, .55), fall: -30 });
            if (!sat && t >= SIT + 90) {
                sat = true;
                S.move(me.el, [{ filter: 'none' }, { filter: 'brightness(1.5) sepia(.3)', offset: .4 }, { filter: 'none' }], { duration: 420, easing: 'ease-out' });
            }
        } };
});
function palm(g, s, grip, t) {
    const pts = [[-10.5, 14], [-3.6, 17.5], [3.6, 17], [10, 13.5]], ink = '#12384a', skin = 'rgba(126, 222, 244, .94)';
    g.save();
    g.scale(s, s);
    g.lineCap = g.lineJoin = 'round';
    const l = g.createLinearGradient(0, -6, 0, -34);
    l.addColorStop(0, 'rgba(126, 222, 244, .9)');
    l.addColorStop(1, 'rgba(126, 222, 244, 0)');
    g.fillStyle = l;
    g.beginPath();
    g.moveTo(-10, -4);
    g.bezierCurveTo(-7, -14, -9 + Math.sin(t / 90) * 3, -24, -4 + Math.sin(t / 70) * 5, -36);
    g.bezierCurveTo(8 + Math.sin(t / 80) * 3, -24, 7, -14, 10, -4);
    g.closePath();
    g.fill();
    const draw = (lw, col, shine) => {
        g.strokeStyle = g.fillStyle = col;
        pts.forEach(([x, y], i) => { const L = [10, 12, 11.5, 9][i] * mix(1, .52, grip), a = (x / 34) * mix(1, .25, grip) + Math.sin(t / 120 + i) * .05 * (1 - grip), x1 = x * .9 + Math.sin(a) * L, y1 = y - 6 + Math.cos(a) * L, x2 = x1 + Math.sin(a * .6) * L * .8, y2 = y1 + Math.cos(a * .6) * L * mix(.8, .5, grip); g.lineWidth = lw; g.beginPath(); g.moveTo(x * .9 - (shine ? 1.3 : 0), y - 7); g.lineTo(x1 - (shine ? 1.3 : 0), y1); g.lineTo(x2 - (shine ? 1.3 : 0), y2 - (shine ? 1 : 0)); g.stroke(); });
        const a = mix(.95, .2, grip);
        g.lineWidth = lw * 1.12;
        g.beginPath();
        g.moveTo(9, -1);
        g.lineTo(9 + Math.sin(a) * 10, 4 + Math.cos(a) * 7);
        g.lineTo(9 + Math.sin(a * .7) * 17, 5 + Math.cos(a * .7) * 15);
        g.stroke();
        if (!shine) {
            const e = lw / 2 - 3.2;
            g.beginPath();
            g.roundRect(-12.5 - e, -7 - e, 24.5 + e * 2, 18 + e * 2, 7.5);
            g.fill();
        }
    };
    draw(9.4, ink, false);
    draw(6.4, skin, false);
    draw(1.7, 'rgba(240, 254, 255, .95)', true);
    g.restore();
}
const called = (w) => press(w.S, w.me.el.ownerDocument.querySelector('.tab[data-tab="summon"] .tab-ic'), 1.6);
export const mageHand = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = other(w, 110), TAKE = 390, UP = 470, DOWN = 800, FREE = 850, END = 1120, z = 1.15 * k;
    const over = ([p.x, p.t - 6 * k]), home = ([me.x, me.t + me.h * .2]);
    const lift = (t) => both(part(t, UP, UP + 130)) * (1 - inn(part(t, DOWN - 130, DOWN), 1.5)), sway = (t) => Math.sin((t - UP) / 62) * lift(t);
    let got = false, put = false, dive = false;
    return { ms: END, begin() { press(S, me.el, .4); if (p.el !== me.el)
            ride(w, p.el, UP, DOWN, (t) => `translate(${(sway(t) * 7).toFixed(1)}px, ${(-20 * k * lift(t)).toFixed(1)}px) rotate(${(sway(t) * 4.5).toFixed(2)}deg)`, 22); }, step(t) {
            if (t >= END - 20)
                return;
            const go = both(part(t, 100, TAKE)), back = both(part(t, FREE + 30, END - 60)), born = out(part(t, 0, 150), 2) * (1 - inn(part(t, END - 130, END - 20), 1.6)), arc = Math.sin(go * Math.PI) * 34 + Math.sin(back * Math.PI) * 34;
            const x = mix(mix(home[0], over[0], go), home[0], back) + sway(t) * 7, y = mix(mix(home[1] - 24 * k * out(part(t, 0, 150)), over[1], go), home[1], back) - arc * k - 20 * k * lift(t) - Math.sin(part(t, FREE, FREE + 80) * Math.PI) * 8 * k;
            const grip = both(part(t, TAKE - 40, UP)) * (1 - both(part(t, DOWN, FREE)));
            F.light(g, x, y, 46 * k * born, .34 * born, '126, 226, 250');
            g.save();
            g.translate(x, y);
            g.rotate(sway(t) * .08 + (go < 1 ? (over[0] - home[0]) / 900 * Math.sin(go * Math.PI) : (home[0] - over[0]) / 900 * Math.sin(back * Math.PI)));
            palm(g, z * born, grip, t);
            g.restore();
            if (often(.5))
                F.dot('s', x + rnd(-12, 12) * k, y - 20 * k * born, rnd(-20, 20), rnd(-50, -10), { ramp: [[.4, '#e8fdff'], [1, '#5fc4e2']], r: rnd(.5, 1.2), life: rnd(.25, .45), fall: 0 });
            if (!got && t >= UP - 20) {
                got = true;
                if (p.el !== me.el)
                    press(S, p.el, .25);
            }
            if (!put && t >= DOWN) {
                put = true;
                press(S, p.el, .5);
                shove(S, p, { push: 4, far: 80, list: rest(w, p) });
                for (let i = 0; i < 8; i++)
                    F.puff('dust', p.l + rnd(0, p.w), p.t + p.h, rnd(-60, 60), rnd(-10, 20), 4, rnd(8, 13) * k, rnd(.2, .34), { a: .75 });
            }
            if (!dive && t >= END - 60) {
                dive = true;
                press(S, me.el, .5);
                called(w);
            }
        } };
});
export const minorIllusion = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 125), a = 25 * k, SIZE = Math.ceil(a * 3.4), D = 2, HITS = 520, END = 960, by = p.y + p.h * .24, pic = document.createElement('canvas');
    pic.width = pic.height = SIZE * D;
    const q = (pic.getContext('2d')), hx = a * .92, hy = a * .48, bx = SIZE / 2, bot = SIZE - 6, tall = a * 1.15, N = 3;
    q.scale(D, D);
    q.lineJoin = 'round';
    q.strokeStyle = '#2a1a12';
    q.lineWidth = 1.5;
    const plank = (s, j) => { const y1 = bot - tall * j / N, y2 = bot - tall * (j + 1) / N; q.beginPath(); q.moveTo(bx, y1); q.lineTo(bx + s * hx, y1 - hy); q.lineTo(bx + s * hx, y2 - hy); q.lineTo(bx, y2); q.closePath(); q.fillStyle = s > 0 ? ['#8a5a34', '#7d4f2d', '#8f6038'][j] : ['#c08a52', '#b37e48', '#c8935a'][j]; q.fill(); q.stroke(); q.fillStyle = '#2a1a12'; for (const f of [.16, .84]) {
        q.beginPath();
        q.arc(bx + s * hx * f, (y1 + y2) / 2 - hy * f, 1.1, 0, TAU);
        q.fill();
    } };
    const lid = () => { const y = bot - tall; q.beginPath(); q.moveTo(bx, y); q.lineTo(bx + hx, y - hy); q.lineTo(bx, y - hy * 2); q.lineTo(bx - hx, y - hy); q.closePath(); q.fillStyle = '#dcab70'; q.fill(); q.stroke(); for (const f of [.33, .66]) {
        q.beginPath();
        q.moveTo(bx - hx * f, y - hy * f);
        q.lineTo(bx + hx * (1 - f), y - hy * (1 + f));
        q.stroke();
    } };
    const steps = [...Array(N).keys()].map((j) => () => { plank(-1, j); plank(1, j); }).concat(lid);
    let n = 0, hit = false;
    const sx = p.x >= me.x ? 1 : -1, X0 = me.x, Y0 = me.y - me.h * .2, X1 = p.x + sx * a * 1.5, Y1 = by + 3;
    return { ms: END, begin() { press(S, me.el, .35); }, step(t) {
            while (n < steps.length && t >= 40 + n * 75) {
                steps[n++]();
            }
            const s = Math.max(0, t - HITS), gone = part(t, HITS + 130, END - 60), wave = Math.min(1, s / 60) * (1 + gone * 3) * 4.4 * k, left = p.x - SIZE / 2, top = by - bot + 4 * k;
            if (gone < 1) {
                const row = 4, H = SIZE * D;
                for (let y = 0; y < H; y += row * D) {
                    const u = y / D / SIZE, dx = s ? Math.sin(u * 15 - s / 34) * wave * Math.exp(-Math.abs(u - .6) * .9) : 0, h = row * D * (1 - gone * .8);
                    g.globalAlpha = (s ? .92 : 1) * (1 - gone) ** .7;
                    g.drawImage(pic, 0, y, H, h, left + dx, top + y / D, SIZE, h / D);
                }
                g.globalAlpha = 1;
                if (n < steps.length || t < 380)
                    for (let i = times(2); i--;)
                        F.dot('s', p.x + rnd(-hx, hx), by - rnd(0, tall + hy), rnd(-20, 20), rnd(-30, 10), { ramp: [[.4, '#ffffff'], [1, '#c49bff']], r: rnd(.6, 1.4), life: rnd(.15, .3), fall: 0 });
            }
            const f = part(t, HITS - 210, HITS + 60);
            if (f > 0 && f < 1) {
                const x = mix(X0, X1, f), y = mix(Y0, Y1, f) - Math.sin(f * Math.PI) * 40 * k;
                g.save();
                g.translate(x, y);
                g.rotate(f * 9);
                g.beginPath();
                for (let i = 0; i < 7; i++) {
                    const b = i / 7 * TAU, R = (i % 2 ? 4.8 : 6) * k;
                    g.lineTo(Math.cos(b) * R, Math.sin(b) * R);
                }
                g.closePath();
                g.fillStyle = '#b9b0a4';
                g.fill();
                g.strokeStyle = '#2a2530';
                g.lineWidth = 1.3;
                g.stroke();
                g.restore();
            }
            if (!hit && f >= 1) {
                hit = true;
                if (p.el !== me.el)
                    tug(S, p.el, sx * 2, 4, 240, sx * .8);
                for (let i = 0; i < 6; i++)
                    F.shard(X1, Y1, sx * rnd(10, 120), rnd(-60, 30), rnd(1.4, 3.2) * k, ['#cdc4b6', '#7d7468', '#2a2530'], { vz: rnd(100, 260), life: rnd(.3, .42) });
            }
        } };
});
export const prestidigitation = timed((w) => {
    const { S, F, hi: g, me, k } = w, near = w.list.filter((p) => p.el !== me.el && card(p)).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)).slice(0, 2), trio = [me, ...near], T0 = 250, STEP = 135;
    const swaps = trio.length === 3 ? [[0, 1], [1, 2], [0, 1], [0, 2]] : trio.length === 2 ? [[0, 1], [0, 1]] : [], SHOW = T0 + swaps.length * STEP, HOP = SHOW + 130, HOME = HOP + 210, last = trio[trio.length - 1];
    let fly = [];
    let show = [];
    let down = false, got = false;
    const place = (i, t) => {
        const spot = trio.map((_, j) => j);
        let x = trio[i].x, y = trio[i].y;
        swaps.forEach(([a, b], n) => {
            const q = both(part(t, T0 + n * STEP, T0 + (n + 1) * STEP)), ia = spot.indexOf(a), ib = spot.indexOf(b);
            if (q <= 0)
                return;
            if (i === ia || i === ib) {
                const [f, z] = i === ia ? [a, b] : [b, a], dx = trio[z].x - trio[f].x, dy = trio[z].y - trio[f].y, L = Math.hypot(dx, dy) || 1, bow = Math.sin(q * Math.PI) * 20 * k;
                x = mix(trio[f].x, trio[z].x, q) - dy / L * bow;
                y = mix(trio[f].y, trio[z].y, q) + dx / L * bow;
            }
            if (q >= 1) {
                spot[ia] = b;
                spot[ib] = a;
            }
        });
        return [x, y];
    };
    const bead = (x, y, r = 1) => { F.light(g, x, y, 34 * k * r, .75, '255, 214, 120'); g.beginPath(); g.arc(x, y, 6.4 * k * r, 0, TAU); g.fillStyle = '#ffce5c'; g.fill(); g.strokeStyle = '#6b431a'; g.lineWidth = 1.2; g.stroke(); g.beginPath(); g.arc(x - 2 * k, y - 2.2 * k, 2.1 * k, 0, TAU); g.fillStyle = '#fffbe6'; g.fill(); };
    return { ms: HOME + 60, begin() { fly = trio.map((p) => ghosts(w, p)[0]); show = trio.map((p) => S.hide(p.el)); }, step(t) {
            const up = Math.sin(part(t, 0, T0 - 20) * Math.PI) ** .6, open = Math.sin(part(t, SHOW, HOME) * Math.PI) ** .6;
            if (t < HOME)
                trio.forEach((p, i) => {
                    const n = fly[i], [x, y] = place(i, t), h = (i === 0 ? up : 0) + (i === 0 || p === last ? open : 0), tip = i === 0 ? -1 : 1;
                    if (n)
                        n.style.transform = `translate(${(x - p.x).toFixed(1)}px, ${(y - p.y - h * p.h * .62).toFixed(1)}px) rotate(${(tip * h * 7).toFixed(1)}deg)`;
                });
            if (up > 0 && t < T0)
                bead(me.x, me.y + me.h * .16);
            if (t > SHOW && t < HOME) {
                const q = both(part(t, HOP, HOME)), z = Math.sin(q * Math.PI);
                bead(mix(last.x, me.x, q), mix(last.y + last.h * .16, me.y + me.h * .1, q) - z * 46 * k, 1 + .2 * z);
                if (q > 0)
                    F.dot('s', mix(last.x, me.x, q), mix(last.y, me.y, q) - z * 46 * k, rnd(-40, 40), rnd(-40, 40), { ramp: ember, r: rnd(.6, 1.2), life: .3, fall: 120 });
            }
            if (!down && t >= T0) {
                down = true;
                for (let i = 0; i < 8; i++)
                    F.puff('dust', me.x + rnd(-.5, .5) * me.w, me.t + me.h, rnd(-50, 50), 10, 4, rnd(8, 13), rnd(.2, .3), { a: .7 });
            }
            if (!got && t >= HOME) {
                got = true;
                for (const n of fly)
                    n === null || n === void 0 ? void 0 : n.remove();
                for (const f of show)
                    f();
                press(S, me.el, .6);
                for (let i = 0; i < 22; i++) {
                    const a = rnd(0, TAU), s = rnd(60, 240);
                    F.dot('s', me.x, me.y, Math.cos(a) * s, Math.sin(a) * s, { ramp: [[.3, '#fffbe6'], [1, ['#ff9f7a', '#8fe3ff', '#ffd76a', '#c9a0ff'][i % 4]]], r: rnd(.7, 1.6), life: rnd(.25, .5), fall: 260, drag: 2 });
                }
            }
        } };
});
export const message = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = other(w, 190), self = p.el === me.el, dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, ux = dx / D, uy = dy / D;
    const rim = (a, s) => { const m = Math.min(a.w / 2 / (Math.abs(ux) || 1e-3), a.h / 2 / (Math.abs(uy) || 1e-3)) * .3; return [a.x + ux * m * s, a.y + uy * m * s]; };
    const [ax, ay] = rim(me, 1), [bx, by] = self ? [me.x + 90 * k, me.y] : rim(p, -1), L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L, ny = (bx - ax) / L, ON = 150, SAY = [210, 430], ASK = [540, 740], OFF = 790, END = 980, N = 60;
    let heard = false, told = false, off = false;
    return { ms: END, step(t) {
            const q1 = out(part(t, 0, ON), 1.7) * (1 - inn(part(t, OFF + 20, END), 1.8));
            if (q1 <= .01)
                return;
            const ring = Math.sin(t / 11) * 4 * k * Math.exp(-Math.max(0, t - ON) / 45) * (t > ON ? 1 : 0), sag = 18 * k * (part(t, OFF, OFF + 90) + .8 * (1 - part(t, 0, ON)));
            const pts = [];
            for (let i = 0; i <= N; i++) {
                const q = i / N * q1;
                let y = Math.sin(Math.min(1, q / q1) * Math.PI) * (ring + sag), hot = 0;
                for (const [T, dir] of ([[SAY, 1], [ASK, -1]])) {
                    const s = part(t, T[0], T[1]);
                    if (s <= 0 || s >= 1)
                        continue;
                    const c = dir > 0 ? s * 1.2 - .1 : 1.1 - s * 1.2, e = Math.exp(-(((q - c) * L / (24 * k)) ** 2));
                    y += Math.sin((q - c) * L / (3.6 * k) + t / 30) * 6.5 * k * e;
                    hot += e;
                }
                pts.push([mix(ax, bx, q) + nx * y, mix(ay, by, q) + ny * y, hot]);
            }
            const line = () => { g.beginPath(); for (const [x, y] of pts)
                g.lineTo(x, y); };
            coat(g, line, [[5 * k, 'rgba(28, 14, 10, .55)', 2], [3.4 * k, '#7b3f1e'], [2.2 * k, '#d98848'], [.9 * k, '#ffe2b8']]);
            g.lineCap = 'round';
            for (let i = 1; i <= N; i++) {
                const h = pts[i][2];
                if (h < .06)
                    continue;
                g.strokeStyle = `rgba(255, 246, 214, ${Math.min(1, h)})`;
                g.lineWidth = 3 * k;
                g.beginPath();
                g.moveTo(pts[i - 1][0], pts[i - 1][1]);
                g.lineTo(pts[i][0], pts[i][1]);
                g.stroke();
            }
            const top = pts.reduce((a, b) => (b[2] > a[2] ? b : a));
            if (top[2] > .3)
                F.light(g, top[0], top[1], 30 * k, .55, '255, 206, 136');
            const lean = (a, s) => S.move(a.el, [{ transform: 'none' }, { transform: `translate(${(-ux * 5 * s).toFixed(1)}px, ${(-uy * 5 * s).toFixed(1)}px) rotate(${(3 * s * (ux < 0 ? -1 : 1)).toFixed(1)}deg)`, offset: .3 }, { transform: `translate(${(-ux * 5 * s).toFixed(1)}px, ${(-uy * 5 * s).toFixed(1)}px) rotate(${(2 * s * (ux < 0 ? -1 : 1)).toFixed(1)}deg)`, offset: .7 }, { transform: 'none' }], { duration: 330, easing: 'ease-in-out' });
            if (!heard && t >= SAY[0] + 60) {
                heard = true;
                if (!self)
                    lean(p, 1);
            }
            if (!told && t >= ASK[0] + 60) {
                told = true;
                lean(me, -1);
            }
            if (!off && t >= END - 70) {
                off = true;
                press(S, me.el, .4);
                for (let i = 0; i < 8; i++)
                    F.spark(ax, ay, rnd(-90, 90), rnd(-120, 30), 'steel', { life: rnd(.15, .35) });
            }
        } };
});
export const encodeThoughts = timed((w) => {
    const { S, F, hi: g, me, k } = w, up = above(w, 110 * k), sx = me.x < w.view.x ? 1 : -1, x0 = me.l + me.w * .3, y0 = me.y - 4, PULL = 480, COIL = 860, END = 1080, cx = me.x + sx * me.w * .2, cy = (up > 0 ? me.t : me.t + me.h) - up * 46 * k, R = 17 * k;
    const head = (t) => {
        const q = both(part(t, 40, PULL)), a = -Math.PI / 2 * up + sx * Math.max(0, t - PULL) / (COIL - PULL) * TAU * 2.2, r = R * (1 - .12 * part(t, PULL, COIL));
        const sway = Math.sin(q * 6.5) * 16 * k * (1 - q), X = cx + Math.cos(-Math.PI / 2 * up) * r, Y = cy + Math.sin(-Math.PI / 2 * up) * r;
        if (t <= PULL)
            return [mix(x0, X, q) + sway, mix(y0, Y, q)];
        return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * .8 + r * .2 * Math.sin(-Math.PI / 2 * up)];
    };
    let free = false, in1 = false;
    return { ms: END, begin() { S.move(me.el, [{ transform: 'none' }, { transform: `translateY(${-3 * up}px) rotate(${sx * 1.6}deg)`, offset: .55 }, { transform: 'translateY(1px) rotate(0deg)', offset: .75 }, { transform: 'none' }], { duration: PULL + 130, easing: 'ease-in-out' }); }, step(t) {
            const N = 64, sit = both(part(t, COIL, END - 50)), LONG = 640;
            if (sit >= 1)
                return;
            for (const [d, lw, col] of ([[0, 5 * k, 'rgba(120, 140, 220, .32)'], [2.6, 1.3 * k, 'rgba(176, 196, 255, .9)'], [-2.6, 1.3 * k, 'rgba(214, 206, 255, .8)'], [0, 1.8 * k, '#ffffff']])) {
                g.beginPath();
                for (let i = 0; i <= N; i++) {
                    const s = Math.min(t, COIL) - i / N * LONG;
                    let [x, y] = head(Math.max(40, s));
                    const z = Math.sin(i * .55 + t / 60) * d * k * Math.min(1, i / 8);
                    x += z;
                    y += z * .6;
                    x = mix(x, me.x, sit);
                    y = mix(y, me.y, sit) - Math.sin(sit * Math.PI) * 10 * k;
                    if (sit) {
                        x = mix(me.x, x, 1 - sit * .8);
                        y = mix(me.y, y, 1 - sit * .5);
                    }
                    g.lineTo(x, y);
                }
                g.strokeStyle = col;
                g.lineWidth = lw * (1 - sit * .5);
                g.lineCap = g.lineJoin = 'round';
                g.stroke();
            }
            const [hx, hy] = head(Math.min(t, COIL));
            if (!sit) {
                F.light(g, hx, hy, 26 * k, .8, '206, 214, 255');
                if (often(.4))
                    F.dot('s', hx, hy, rnd(-30, 30), rnd(-30, 30), { ramp: [[.5, '#ffffff'], [1, '#a9b8ff']], r: rnd(.5, 1.1), life: rnd(.2, .4), fall: 40 });
            }
            if (!free && t >= PULL + 90) {
                free = true;
                for (let i = 0; i < 6; i++)
                    F.dot('s', x0, y0, rnd(-60, 60), rnd(-70, 20), { ramp: [[.5, '#ffffff'], [1, '#a9b8ff']], r: rnd(.5, 1.2), life: .3, fall: 160 });
            }
            if (!in1 && t >= END - 90) {
                in1 = true;
                press(S, me.el, .35);
            }
        } };
});
export const thaumaturgy = timed((w) => {
    const { S, F, hi: g, me, k } = w, all = w.list.filter((p) => p.el !== me.el && p.w > 40).map((p) => ({ p, d: Math.hypot(p.x - me.x, p.y - me.y) })).sort((a, b) => a.d - b.d).slice(0, 18), far = Math.max(120, ...all.map((x) => x.d)), OPEN = 200, WAVE = 380, T = 330;
    const slams = all.map(({ p, d }, i) => ({ p, s: (p.x < me.x || (p.x === me.x && i % 2)) ? -1 : 1, at: OPEN + d / far * WAVE, hit: false }));
    return { ms: OPEN + WAVE + T + 40, begin() {
            S.move(me.el, [{ transform: 'none' }, { transform: 'scale(.95, .9)', offset: .3 }, { transform: 'scale(1.09, 1.16)', offset: .52 }, { transform: 'scale(1.03, 1.05)', offset: .75 }, { transform: 'none' }], { duration: 480, easing: 'ease-in-out' });
            for (const x of slams) {
                const o = x.s > 0 ? '100% 50%' : '0% 50%', m = (a) => `perspective(360px) rotateY(${(a * x.s).toFixed(0)}deg)`;
                S.move(x.p.el, [{ transform: m(0), transformOrigin: o }, { transform: m(58), transformOrigin: o, offset: .38, easing: 'ease-in-out' }, { transform: m(50), transformOrigin: o, offset: .55, easing: 'cubic-bezier(.6, 0, 1, .7)' }, { transform: m(0), transformOrigin: o, offset: .8 }, { transform: m(7), transformOrigin: o, offset: .89 }, { transform: m(0), transformOrigin: o }], { delay: x.at, duration: T, easing: 'ease-out' });
            }
        }, step(t) {
            const say = part(t, 150, 230) * (1 - part(t, 260, 620));
            F.light(g, me.x, me.y, me.w * .95, .5 * say, '255, 226, 160');
            if (t > 150 && t < 330)
                for (let i = times(3); i--;) {
                    const [x, y, nx, ny] = round(me, Math.random(), 0), s = rnd(150, 380);
                    F.dot('s', x, y, nx * s, ny * s, { ramp: [[.4, '#fffbe8'], [1, '#e8b45c']], r: rnd(.6, 1.4), life: rnd(.25, .5), fall: 0, len: .04 });
                }
            for (const x of slams) {
                const { p, s } = x, q = Math.sin(part(t, x.at, x.at + T * .8) * Math.PI), e = s > 0 ? p.l : p.l + p.w;
                if (q > .05 && q < 1) {
                    const W = p.w * .42 * q, l = g.createLinearGradient(e, 0, e + s * W, 0);
                    l.addColorStop(0, `rgba(255, 240, 196, ${.62 * q})`);
                    l.addColorStop(1, 'rgba(255, 214, 140, 0)');
                    g.fillStyle = l;
                    g.fillRect(Math.min(e, e + s * W), p.t + 2, W, p.h - 4);
                }
                if (!x.hit && t >= x.at + T * .8) {
                    x.hit = true;
                    for (let i = 0; i < 5; i++)
                        F.puff('dust', e, rnd(p.t, p.t + p.h), -s * rnd(20, 90), rnd(-30, 30), 4, rnd(8, 14) * k, rnd(.2, .34), { a: .75 });
                }
            }
        } };
});
export const spareDying = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 125), GO = 330, HIT = 640, END = 1240, X = p.x, Y = p.y;
    let hit = false;
    return { ms: END, begin() {
            const dim = (b, s) => `grayscale(${s}) brightness(${b})`, m = (y, z) => `translateY(${y}px) scale(${z})`;
            S.move(p.el, [
                { filter: 'none', transform: 'none', offset: 0 }, { filter: dim(.62, .9), transform: m(3, .965), offset: .13 }, { filter: dim(.7, .9), transform: m(1.5, .985), offset: .22 }, { filter: dim(.45, 1), transform: m(4.5, .95), offset: .36 }, { filter: dim(.42, 1), transform: m(5, .945), offset: HIT / END },
                { filter: dim(.95, .5), transform: m(0, 1.02), offset: .63 }, { filter: dim(.8, .45), transform: m(1.5, .985), offset: .75 }, { filter: dim(1.05, .2), transform: m(0, 1.012), offset: .88 }, { filter: 'none', transform: 'none', offset: 1 }
            ], { duration: END, easing: 'ease-in-out' });
        }, step(t) {
            const q = both(part(t, GO - 130, HIT)), born = out(part(t, GO - 200, GO - 60)), x = mix(me.x, X, q), y = mix(me.y - me.h * .3, Y, q) - Math.sin(q * Math.PI) * 30 * k;
            if (t < HIT && born > 0) {
                const r = (7 + Math.sin(t / 60) * 1.2) * k * born;
                F.light(g, x, y, 52 * k * born, .7, '255, 190, 130');
                F.light(g, x, y, r * 2, 1, '255, 246, 224');
                g.fillStyle = '#fffaf0';
                g.beginPath();
                g.arc(x, y, r * .62, 0, TAU);
                g.fill();
                if (often(.45))
                    F.dot('s', x, y, rnd(-22, 22), rnd(-6, 40), { ramp: [[.4, '#fff4dc'], [1, '#ff9c6a']], r: rnd(.6, 1.3), life: rnd(.3, .5), fall: 60 });
            }
            if (!hit && t >= HIT) {
                hit = true;
                for (let i = 0; i < 12; i++) {
                    const a = rnd(0, TAU);
                    F.puff('heal', X, Y, Math.cos(a) * rnd(30, 150), Math.sin(a) * rnd(10, 46), 7 * k, rnd(16, 28) * k, rnd(.35, .6), { a: .5, add: true });
                }
            }
            if (t >= HIT) {
                const a = (1 - part(t, HIT, END)) * (.75 + .25 * Math.cos((t - HIT) / 48)), l = g.createRadialGradient(X, Y, 0, X, Y, p.w * .55);
                l.addColorStop(0, `rgba(255, 214, 160, ${.62 * a})`);
                l.addColorStop(1, 'rgba(255, 160, 110, 0)');
                g.save();
                g.beginPath();
                g.roundRect(p.l, p.t, p.w, p.h, 9);
                g.clip();
                g.fillStyle = l;
                g.fillRect(p.l, p.t, p.w, p.h + 6);
                g.restore();
            }
        } };
});
export const magicStone = timed((w) => {
    const { S, F, hi: g, me, k } = w, high = me.y + 30 * k, LIT = 560, SINK = 900, END = 1070;
    const stones = [-.29, 0, .29].map((x, i) => ({ x: me.x + x * me.w * (me.w > 260 ? .6 : 1), y: me.y + [2, -3, 3][i] * k, at: 20 + i * 105, r: [10.5, 12.5, 11][i] * k, a: rnd(0, 6), hit: false, lit: false, p: Array.from({ length: 9 }, () => rnd(.86, 1.12)), z: Array.from({ length: 5 }, () => rnd(-.24, .24)) }));
    return { ms: END, step(t) {
            stones.forEach((s, i) => {
                const q = part(t, s.at, s.at + 270);
                if (q <= 0)
                    return;
                const b = part(t, s.at + 270, s.at + 400), y = s.y - high * (1 - inn(q, 2)) - Math.sin(b * Math.PI) * 9 * k, sink = inn(part(t, SINK + i * 25, END - 50 + i * 15), 1.4), z = 1 - sink, on = part(t, LIT + i * 80, LIT + 130 + i * 80);
                if (z <= .03)
                    return;
                if (!s.hit && q >= 1) {
                    s.hit = true;
                    S.move(me.el, [{ transform: 'none' }, { transform: `translateY(4px) rotate(${(s.x - me.x) / me.w * 9}deg)`, offset: .25 }, { transform: `translateY(-1px) rotate(${-(s.x - me.x) / me.w * 2}deg)`, offset: .6 }, { transform: 'none' }], { duration: 200, easing: 'ease-out' });
                    for (let j = 0; j < 6; j++)
                        F.puff('dust', s.x, s.y + s.r * .7, rnd(-90, 90), rnd(-24, 16), 3, rnd(7, 12) * k, rnd(.18, .3), { a: .75 });
                }
                if (!s.lit && on > .4) {
                    s.lit = true;
                    for (let j = 0; j < 9; j++) {
                        const a = rnd(0, TAU);
                        F.dot('s', s.x, s.y, Math.cos(a) * rnd(40, 170), Math.sin(a) * rnd(40, 170), { ramp: green, r: rnd(.6, 1.4), life: rnd(.2, .42), fall: 160 });
                    }
                    press(S, me.el, .16);
                }
                const a = s.a + (1 - q) * 5 + b * .8;
                if (on > 0)
                    F.light(g, s.x, y, s.r * 2.7, .6 * on * z, '132, 255, 160');
                g.save();
                g.translate(s.x, y);
                g.rotate(a);
                g.scale(z, z);
                g.beginPath();
                s.p.forEach((m, j) => { const f = j / 9 * TAU; g.lineTo(Math.cos(f) * s.r * m * 1.1, Math.sin(f) * s.r * m * .92); });
                g.closePath();
                g.fillStyle = '#8c8a90';
                g.fill();
                g.save();
                g.clip();
                g.rotate(-a);
                g.fillStyle = '#c3c1c4';
                g.beginPath();
                g.ellipse(-s.r * .3, -s.r * .42, s.r * .95, s.r * .7, 0, 0, TAU);
                g.fill();
                g.restore();
                g.strokeStyle = '#24222b';
                g.lineWidth = 1.6;
                g.stroke();
                if (on > 0)
                    for (const [lw, col] of ([[4.4, 'rgba(70, 220, 120, .75)'], [1.8, '#f0ffe8']])) {
                        g.strokeStyle = col;
                        g.lineWidth = lw * k;
                        g.lineCap = g.lineJoin = 'round';
                        g.beginPath();
                        s.z.forEach((m, j) => g.lineTo((j / 4 - .5) * 1.7 * s.r * on, m * s.r * 1.6));
                        g.moveTo(0, s.z[2] * s.r * 1.6);
                        g.lineTo(s.r * .25 * on, s.r * .75 * on);
                        g.stroke();
                    }
                g.restore();
            });
        } };
});
export const druidcraft = timed((w) => {
    const { S, F, hi: g, me, k } = w, sx = me.x < w.view.x ? 1 : -1, GROW = 480, BLOW = 800, END = 1180, Q0 = sx > 0 ? .68 : .32, Q1 = sx > 0 ? 1.1 : -.1, N = 70;
    const at = (f) => { const q = mix(Q0, Q1, f), [x, y, nx, ny] = round(me, q, 2 * k), z = Math.sin(f * 21) * 2.4 * k; return [x + nx * z, y + ny * z, nx, ny]; };
    const leaves = Array.from({ length: 9 }, (_, i) => ({ f: .1 + i * .092, s: i % 2 ? 1 : -.75, r: rnd(8, 11.5) * k })), hues = ['#ffd3ea', '#ff9ccb', '#f06fae'];
    const [fx, fy, fnx, fny] = at(1), bx = fx + fnx * 12 * k, by = fy + fny * 12 * k;
    let blown = false;
    return { ms: END, step(t) {
            const q = both(part(t, 0, GROW)), back = both(part(t, BLOW + 60, END - 40)), tip = q * (1 - back);
            if (tip <= .01)
                return;
            coat(g, () => { g.beginPath(); for (let i = 0; i <= N * tip; i++) {
                const [x, y] = at(i / N);
                g.lineTo(x, y);
            } }, [[5.4 * k, '#16301c'], [3.4 * k, '#4f9a45'], [1.1 * k, '#c4ee8e']]);
            for (const l of leaves) {
                const u = out(part(tip, l.f, l.f + .13), 2);
                if (u <= 0)
                    continue;
                const [x, y, nx, ny] = at(l.f), a = Math.atan2(ny, nx) + l.s * .8 + Math.sin(t / 130 + l.f * 9) * .09;
                g.save();
                g.translate(x, y);
                g.rotate(a);
                g.scale(u, u);
                g.beginPath();
                g.moveTo(0, 0);
                g.quadraticCurveTo(l.r * .5, -l.r * .62, l.r * 1.35, 0);
                g.quadraticCurveTo(l.r * .5, l.r * .62, 0, 0);
                g.fillStyle = l.s > 0 ? '#79c65c' : '#4ea04b';
                g.fill();
                g.strokeStyle = '#1c3a20';
                g.lineWidth = 1;
                g.stroke();
                g.beginPath();
                g.moveTo(1, 0);
                g.lineTo(l.r, 0);
                g.strokeStyle = 'rgba(232, 255, 206, .8)';
                g.stroke();
                g.restore();
            }
            const bud = part(tip, .9, 1), open = out(part(t, GROW, GROW + 210), 2), z = blown ? 0 : 1;
            if (bud > 0) {
                g.save();
                g.translate(bx, by);
                g.scale(bud, bud);
                if (z)
                    for (let i = 0; i < 12; i++) {
                        const lay = i < 6 ? 0 : 1, a = (i % 6) / 6 * TAU + lay * .5 + Math.sin(t / 200) * .05, r = (lay ? 11 : 16) * k * mix(.62, 1, open);
                        g.save();
                        g.rotate(mix(Math.atan2(fny, fnx) + (i % 6 - 2.5) * .14, a, open));
                        g.beginPath();
                        g.moveTo(0, 0);
                        g.bezierCurveTo(r * .35, -r * .62, r * 1.05, -r * .42, r, 0);
                        g.bezierCurveTo(r * 1.05, r * .42, r * .35, r * .62, 0, 0);
                        g.fillStyle = hues[lay ? 0 : 1 + i % 2];
                        g.fill();
                        g.strokeStyle = 'rgba(110, 28, 76, .75)';
                        g.lineWidth = .9;
                        g.stroke();
                        g.restore();
                    }
                g.beginPath();
                g.arc(0, 0, 4.4 * k * mix(.4, 1, open), 0, TAU);
                g.fillStyle = '#ffd95e';
                g.fill();
                g.strokeStyle = '#7a4d12';
                g.stroke();
                g.restore();
            }
            if (open > .3 && t < BLOW && often(.25))
                F.dot('s', bx + rnd(-8, 8), by, rnd(-20, 20), rnd(-40, -10), { ramp: [[.5, '#fff6c8'], [1, '#f0c040']], r: rnd(.5, 1.1), life: rnd(.3, .5), fall: 20 });
            if (!blown && t >= BLOW) {
                blown = true;
                tug(S, me.el, -sx * 2, 0, 300);
                for (let i = 0; i < 12; i++) {
                    const a = i / 12 * TAU, r = rnd(4, 6.4) * k;
                    F.dot('h', bx + Math.cos(a) * 9 * k, by + Math.sin(a) * 9 * k, -sx * rnd(70, 230), rnd(-110, 10), { pts: [-r, 0, -r * .2, -r * .55, r, -r * .1, r * .6, r * .45, -r * .4, r * .5], c: [hues[i % 3], hues[(i + 1) % 3], 'rgba(110, 28, 76, .6)'], r, life: rnd(.5, .85), fall: 90, drag: .9, spin: rnd(-6, 6) });
                }
            }
        } };
});
export const shillelagh = timed((w) => {
    const { S, F, me, k } = w, COVER = 300, HIT = 600, OFF = 640, END = 960, D = Math.min(2, devicePixelRatio || 1), grow = Math.min(.3, 34 / me.h), front = Array.from({ length: 12 }, () => rnd(-14, 14));
    const wood = document.createElement('canvas');
    wood.width = Math.round(me.w * D);
    wood.height = Math.round(me.h * D);
    const q = (wood.getContext('2d'));
    q.scale(D, D);
    q.beginPath();
    q.roundRect(0, 0, me.w, me.h, 9);
    q.clip();
    const l = q.createLinearGradient(0, 0, 0, me.h);
    l.addColorStop(0, '#b98552');
    l.addColorStop(.45, '#93603a');
    l.addColorStop(1, '#5e3a22');
    q.fillStyle = l;
    q.fillRect(0, 0, me.w, me.h);
    const knots = [[me.w * .26, me.h * .42, 9 * k], [me.w * .72, me.h * .6, 7 * k]];
    for (let y = -6; y < me.h + 8; y += 3.6) {
        q.beginPath();
        for (let x = -4; x <= me.w + 4; x += 6) {
            let d = Math.sin(x / 31 + y * .21) * 2.4;
            for (const [a, b, r] of knots)
                d += Math.sign(y - b || 1) * r * Math.exp(-(((x - a) / (r * 1.7)) ** 2) - ((y - b) / (r * 2)) ** 2);
            q.lineTo(x, y + d);
        }
        q.strokeStyle = `rgba(${Math.random() < .5 ? '52, 28, 14' : '222, 170, 112'}, ${rnd(.25, .6).toFixed(2)})`;
        q.lineWidth = rnd(.7, 1.7);
        q.stroke();
    }
    for (const [a, b, r] of knots) {
        q.beginPath();
        q.ellipse(a, b, r * .8, r * .55, 0, 0, TAU);
        q.fillStyle = '#4a2a16';
        q.fill();
        q.strokeStyle = '#d9a066';
        q.lineWidth = 1.2;
        q.stroke();
    }
    q.strokeStyle = '#2c180c';
    q.lineWidth = 3;
    q.beginPath();
    q.roundRect(0, 0, me.w, me.h, 9);
    q.stroke();
    let n;
    let g = null;
    let show = () => { }, hit = false, bare = false;
    const sprigs = [[.08, 0], [.93, 0], [.5, 0], [.04, 1], [.97, 1]].map(([x, y]) => ({ x: me.w * x, y: me.h * y, a: y ? Math.PI / 2 : -Math.PI / 2, r: rnd(9, 13) * k }));
    return { ms: END, begin() {
            n = ghosts(w, me)[0];
            show = S.hide(me.el);
            if (!n) {
                show();
                return;
            }
            const c = document.createElement('canvas'), pad = 18;
            c.width = (me.w + pad * 2) * D;
            c.height = (me.h + pad * 2) * D;
            c.style.cssText = `position:absolute;left:${-pad}px;top:${-pad}px;width:${me.w + pad * 2}px;height:${me.h + pad * 2}px`;
            n.append(c);
            g = (c.getContext('2d'));
            g.setTransform(D, 0, 0, D, pad * D, pad * D);
        }, step(t) {
            if (!n || !g || bare)
                return;
            const up = out(part(t, COVER - 20, 500), 2) * (1 - inn(part(t, 510, HIT), 2.4)), tilt = -7 * up;
            n.style.transform = `translateY(${(-26 * k * up).toFixed(1)}px) rotate(${tilt.toFixed(2)}deg) scale(${(1 + grow * up).toFixed(3)})`;
            if (up > 0)
                for (let i = 0; i < 6; i++) {
                    const d = (i - 3) * 3.2 * up;
                    w.lo.fillStyle = `rgba(6, 4, 10, ${.09 * Math.min(1, up * 3)})`;
                    w.lo.beginPath();
                    w.lo.roundRect(me.l + 14 * up + d, me.t + 24 * up + d, me.w - d * 2, me.h - d * 2, 14);
                    w.lo.fill();
                }
            const c = both(part(t, 20, COVER)), away = both(part(t, OFF, END - 70)), A = mix(-16, me.w + 16, away), B = mix(-16, me.w + 16, c);
            g.clearRect(-18, -18, me.w + 36, me.h + 36);
            if (away < 1) {
                g.save();
                g.beginPath();
                for (let i = 0; i < 12; i++)
                    g.lineTo(B + front[i] * (c < 1 ? 1 : 0), me.h * i / 11 + (i ? 0 : -2));
                for (let i = 11; i >= 0; i--)
                    g.lineTo(A + front[11 - i] * (away > 0 ? 1 : 0), me.h * i / 11 + (i ? 0 : -2));
                g.closePath();
                g.clip();
                g.drawImage(wood, 0, 0, me.w, me.h);
                g.restore();
                for (const s of sprigs) {
                    const u = out(part(B, s.x, s.x + 26), 2) * (1 - part(A, s.x - 26, s.x));
                    if (u > 0)
                        for (const f of [-.6, .6]) {
                            g.save();
                            g.translate(s.x, s.y);
                            g.rotate(s.a + f);
                            g.scale(u, u);
                            g.beginPath();
                            g.moveTo(-2, 0);
                            g.quadraticCurveTo(s.r * .5, -s.r * .55, s.r * 1.2, 0);
                            g.quadraticCurveTo(s.r * .5, s.r * .55, -2, 0);
                            g.fillStyle = f > 0 ? '#86cf62' : '#55a64c';
                            g.fill();
                            g.strokeStyle = '#1c3a20';
                            g.lineWidth = 1;
                            g.stroke();
                            g.restore();
                        }
                }
            }
            if (c < 1 && often(.7))
                F.dot('s', me.l + B, me.t + rnd(0, me.h), rnd(-20, 60), rnd(-60, 20), { ramp: green, r: rnd(.6, 1.3), life: rnd(.2, .4), fall: 60 });
            if (!hit && t >= HIT) {
                hit = true;
                S.move(n, [{ scale: '1.05 .84' }, { scale: '.99 1.03', offset: .5 }, { scale: '1' }], { duration: 230, easing: 'ease-out' });
                shove(S, me, { push: 19, far: 170, ms: 360, list: rest(w) });
                for (let i = 0; i < 28; i++) {
                    const [x, y, nx, ny] = round(me, Math.random(), 0), s = rnd(70, 230);
                    F.puff('dust', x, y, nx * s, ny * s, 6, rnd(14, 24) * k, rnd(.28, .5), { a: .9 });
                }
            }
            if (away > 0 && away < 1)
                for (let i = times(2); i--;)
                    F.shard(me.l + A + rnd(-6, 6), me.t + rnd(0, me.h), rnd(-60, 40), rnd(-40, 60), rnd(1.6, 4) * k, ['#c8935a', '#6b4226', '#2c180c'], { vz: rnd(60, 220), life: rnd(.25, .4) });
            if (away >= 1) {
                bare = true;
                n.remove();
                show();
            }
        } };
});
export const createBonfire = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 125), HIT = 230, ms = 900, N = Math.max(5, Math.round(p.w / (26 * k)));
    const all = Array.from({ length: N }, (_, i) => ({ x: p.l + p.w * (i + .5) / N, b: rnd(13, 18) * k, h: (54 - Math.abs(i - (N - 1) / 2) / N * 58) * rnd(.85, 1.15) * k, s: rnd(0, 6), at: HIT + Math.abs(i - (N - 1) / 2) * 34 }));
    const dots = [];
    let hit = false, got = false;
    return { ms, begin() { press(S, me.el, .4); }, step(t, o) {
            const f = part(t, 0, HIT);
            if (f < 1) {
                const x = mix(me.x, p.x, f), y = mix(me.y, p.t + p.h, f) - Math.sin(f * Math.PI) * 60 * k;
                F.light(g, x, y, 30 * k, .8, '255, 160, 70');
                g.fillStyle = '#ffd27a';
                g.beginPath();
                g.arc(x, y, 4.6 * k, 0, TAU);
                g.fill();
                for (let i = times(2); i--;)
                    F.puff('fire', x, y, rnd(-10, 10), rnd(-20, 10), 5 * k, 10 * k, .2, { add: true });
                return;
            }
            if (!hit) {
                hit = true;
                if (p.el !== me.el)
                    S.move(p.el, Array.from({ length: 25 }, (_, i) => ({ transform: i === 24 ? 'none' : i === 1 ? 'translateY(-7px) scale(1.02)' : `translate(${(i % 2 ? .9 : -.9)}px, ${(i % 3 - 1) * .8}px)`, filter: i === 24 || !i ? 'none' : 'brightness(1.32) sepia(.3)' })), { duration: ms - HIT + 160, easing: 'linear' });
                for (let i = 0; i < 20; i++)
                    F.dot('s', p.l + rnd(0, p.w), p.t + p.h, rnd(-120, 120), rnd(-340, -90), { ramp: ember, r: rnd(.7, 1.6), life: rnd(.4, .8), fall: 60 });
            }
            const z = 1 - part(o, 0, 230);
            if (z > 0) {
                F.light(g, p.x, p.y, p.w * .95, .34 * z, '255, 150, 70');
                g.save();
                g.beginPath();
                g.rect(v.l, v.t, v.w, v.h);
                g.roundRect(p.l, p.t, p.w, p.h, 9);
                g.clip('evenodd');
                for (const a of all) {
                    const u = out(part(t, a.at, a.at + 170), 2) * z * (1 + .13 * Math.sin(t / 47 + a.s));
                    if (u > .03)
                        tongue(g, a.x, p.t + 16 * k, a.b * u, (a.h + 16 * k) * u, Math.sin(t / 85 + a.s) * 8 * k, FIRE);
                }
                for (const s of [-1, 1])
                    for (let i = 0; i < 2; i++)
                        tongue(g, s < 0 ? p.l + 4 : p.l + p.w - 4, p.t + p.h - 2 - i * 20 * k, 9 * k * z, 26 * k * z * (1 + .2 * Math.sin(t / 40 + i + s)) * part(t, HIT, HIT + 160), s * (5 + Math.sin(t / 60) * 3) * k, FIRE);
                g.restore();
            }
            if (o < 0) {
                for (let i = times(2); i--;)
                    dots.push(F.dot('s', p.l + rnd(0, p.w), p.t + rnd(-10, 4), rnd(-30, 30), rnd(-180, -70), { ramp: ember, r: rnd(.7, 1.6), life: rnd(.5, .95), fall: -20, drag: 1 }));
                if (often(.5))
                    dots.push(F.puff('fire', p.l + rnd(0, p.w), p.t, rnd(-10, 10), rnd(-110, -50), 6 * k, 13 * k, .3, { add: true }));
            }
            if (o >= 0 && !got) {
                got = true;
                gather(w, dots);
            }
        } };
});
export const dancingLights = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, hosts = some(w, 4), ms = 980, HUE = ['255, 214, 130', '150, 222, 255', '186, 255, 176', '255, 170, 214'], c0 = { x: mix(me.x, v.x, .55), y: clamp(me.y, v.t + 90 * k, v.t + v.h - 90 * k) };
    const all = HUE.map((rgb, i) => ({ rgb, p: hosts[i % hosts.length], lit: false, a: i / 4 * TAU }));
    let home = false;
    return { ms, begin() { press(S, me.el, .5); }, step(t, o) {
            if (!home && o >= 0) {
                home = true;
                called(w);
            }
            all.forEach((l, i) => {
                const s = t - i * 45;
                if (s < 0)
                    return;
                const go = both(part(s, 0, 330)), ring = both(part(s, 430, 660)), b = l.a + t / 170, R = 36 * k;
                let x = mix(mix(me.x, l.p.x, go), c0.x + Math.cos(b) * R, ring) + Math.sin(t / 70 + i * 2) * 7 * k * (1 - ring), y = mix(mix(me.y, l.p.t - 8 * k, go), c0.y + Math.sin(b) * R * .8, ring) - Math.sin(go * Math.PI) * 40 * k + Math.cos(t / 60 + i) * 5 * k;
                let z = Math.min(1, s / 90);
                if (o > 0) {
                    const [X, Y, q] = w.pull(x, y, o);
                    x = X;
                    y = Y;
                    z *= 1 - .7 * q;
                    if (q >= 1)
                        return;
                }
                if (!l.lit && go > .82) {
                    l.lit = true;
                    if (l.p.el !== me.el)
                        S.move(l.p.el, [{ filter: 'none' }, { filter: 'brightness(1.7)', offset: .3 }, { filter: 'brightness(1.25)', offset: .55 }, { filter: 'none' }], { duration: 520, easing: 'ease-in-out' });
                }
                F.light(g, x, y, 58 * k * z, .5 * z, l.rgb);
                F.light(g, x, y, 17 * k * z, 1, l.rgb);
                g.fillStyle = '#ffffff';
                g.beginPath();
                g.arc(x, y, 3.8 * k * z, 0, TAU);
                g.fill();
                if (often(.75))
                    F.dot('s', x, y, rnd(-16, 16), rnd(-4, 36), { ramp: [[.3, '#ffffff'], [1, `rgb(${l.rgb})`]], r: rnd(.8, 1.9) * k, life: rnd(.25, .5), fall: 24 });
            });
        } };
});
export const HOLDS = { 'create-bonfire': createBonfire, 'dancing-lights': dancingLights };
export const WAYS = {
    'blade-ward': [bladeWard, 1070], 'booming-blade': [boomingBlade, 960], 'green-flame-blade': [greenFlameBlade, 1180],
    'control-flames': [controlFlames, 1380], 'shape-water': [shapeWater, 1420], 'mold-earth': [moldEarth, 1330], gust: [gust, 900], 'produce-flame': [produceFlame, 1140],
    'mage-hand': [mageHand, 1260], 'minor-illusion': [minorIllusion, 1100], prestidigitation: [prestidigitation, 1450], message: [message, 1160], 'encode-thoughts': [encodeThoughts, 1200], thaumaturgy: [thaumaturgy, 1200], 'spare-the-dying': [spareDying, 1280],
    'magic-stone': [magicStone, 1130], druidcraft: [druidcraft, 1560], shillelagh: [shillelagh, 1180],
};
