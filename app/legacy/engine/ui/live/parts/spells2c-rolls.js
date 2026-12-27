// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells2c-rolls.js
import { both, inn, mix, out, part, rnd } from '../kit.js';
import { carry, eta, mid } from '../../roll-fx/forms.js';
import { hash } from './druid-draw.js';
import { brand, glowing, iron, stuck } from './spells2c-draw.js';
const TAU = Math.PI * 2;
const threads = (R) => {
    const N = 11, ray = Array.from({ length: N }, (_, i) => ({ a: (i + (hash(i + 4) - .5) * .5) / N * TAU, L: R * (.82 + .34 * hash(i + 11)) })), at = (i, k) => { const q = ray[(i + N) % N]; return ([Math.cos(q.a) * q.L * k, Math.sin(q.a) * q.L * k * .8]); };
    const l = [];
    for (let i = 0; i < N; i++) {
        for (let j = 0; j < 8; j++)
            l.push([at(i, j / 8), at(i, (j + 1) / 8)]);
        for (const k of [.16, .3, .45, .61, .78, .93]) {
            const a = at(i, k), b = at(i + 1, k), m = ([(a[0] + b[0]) * .43, (a[1] + b[1]) * .43]);
            l.push([a, m], [m, b]);
        }
    }
    return l;
};
export const FORMS = {
    'spells2c-web'(c) {
        const { S } = c, R = 150, BURN = 760, END = 1150, net = threads(R);
        let hit = -1, X = 0, Y = 0, hx = 0, hy = 0, set = false;
        carry(c, { trail: .7, hit: .7 });
        c.on.push((f) => { if (hit >= 0)
            return; hit = S.now; if (!set) {
            X = f.x;
            Y = f.y;
            set = true;
        } hx = f.x - X; hy = f.y - Y; for (let i = 14; i--;) {
            const a = rnd(0, TAU), v = rnd(60, 240);
            S.spark(f.x, f.y, Math.cos(a) * v, Math.sin(a) * v, 'fire', { life: rnd(.25, .55) });
        } });
        S.run((t, dt) => {
            if (hit < 0) {
                if (t > 3000)
                    return false;
                if (!set) {
                    const p = eta(c) || (t > 200 ? mid(c.dice) : null);
                    if (p) {
                        X = p.x;
                        Y = p.y;
                        set = true;
                    }
                    else
                        return undefined;
                }
            }
            const s = hit < 0 ? 0 : S.now - hit;
            if (hit >= 0 && s > END)
                return false;
            const g = S.hi, come = out(part(t, 0, 220), 1.6), front = hit < 0 ? -40 : out(part(s, 0, BURN), 1.25) * R * 2.1 - 14, sag = hit < 0 ? 0 : 20 * Math.exp(-s / 260) * Math.cos(s / 55);
            const bend = ([x, y]) => { const k = sag * Math.exp(-(((x - hx) ** 2 + (y - hy) ** 2) / 3600)); return ([X + x + (hx - x) * k * .012, Y + y + k + Math.sin(t / 240 + x * .03) * 1.2]); };
            if (s > 0 && s < BURN)
                S.light(S.lo, X + hx, Y + hy, Math.max(30, front * 1.2), .5 * (1 - s / BURN), '255, 150, 60');
            g.save();
            g.lineCap = 'round';
            for (let i = 0; i < net.length; i++) {
                const [a, b] = net[i], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, d = Math.hypot(mx - hx, my - hy) + (hash(i) - .5) * 26, q = front - d;
                if (q > 46)
                    continue;
                const [x0, y0] = bend(a), [x1, y1] = bend(b), hot = Math.max(0, Math.min(1, (q + 12) / 16)), left = 1 - Math.max(0, q / 46);
                g.beginPath();
                g.moveTo(x0, y0);
                g.lineTo(x1, y1);
                if (hot > 0) {
                    g.strokeStyle = `rgba(255, 120, 30, ${.34 * hot * left})`;
                    g.lineWidth = 9 * left;
                    g.stroke();
                    g.strokeStyle = `rgba(255, ${Math.round(mix(120, 236, left))}, ${Math.round(mix(30, 160, left))}, ${left})`;
                    g.lineWidth = 1 + 2 * left;
                    g.stroke();
                    if (q > 0 && q < 40 && Math.random() < 5 * dt)
                        S.spark(x0, y0, rnd(-30, 30), rnd(-110, -30), 'fire', { life: rnd(.3, .6), fall: -60 });
                    if (q > 20 && Math.random() < 1.6 * dt)
                        S.puff('dust', x0, y0, rnd(-14, 14), rnd(-60, -26), 3, 11, rnd(.4, .7), { a: .35 });
                }
                else {
                    g.strokeStyle = `rgba(34, 40, 60, ${.5 * come})`;
                    g.lineWidth = 3.4;
                    g.stroke();
                    g.strokeStyle = `rgba(226, 234, 250, ${.85 * come})`;
                    g.lineWidth = 1.3;
                    g.stroke();
                }
            }
            g.restore();
            return undefined;
        });
    },
    'spells2c-shot'(c) {
        const { S, from } = c;
        let hit = -1, set = false, X = 0, Y = 0, T = 420;
        let die = null;
        const L = 74, b = 4.4, side = -1;
        carry(c, { trail: 0, hit: .8 });
        c.on.push((f) => { if (hit >= 0)
            return; hit = S.now; die = f.d; S.hop(f.x, f.y, 1.15); for (let i = 14; i--;) {
            const a = rnd(-2.6, .6), v = rnd(60, 260);
            S.spark(f.x, f.y, Math.cos(a) * v, Math.sin(a) * v, 'steel', { life: rnd(.2, .45) });
        } });
        S.run((t) => {
            const g = S.hi, e = eta(c);
            if (hit < 0 && t > 3000)
                return false;
            if (!set) {
                const p = e || (t > 200 ? mid(c.dice) : null);
                if (!p)
                    return undefined;
                set = true;
                X = Math.max(62, p.x + side * 124);
                Y = p.y + 46;
                if (e)
                    T = t + e.ms;
                if (Math.abs(X - from.x) < 30)
                    X += 40;
            }
            g.save();
            if (hit < 0) {
                const p = e || mid(c.dice);
                if (e)
                    T = t + e.ms;
                const q = Math.min(1, t / Math.max(60, T)), up = out(part(q, .2, .5), 1.7), turn = both(part(q, .42, .72)), fly = inn(part(q, .7, 1), 1.5), sx = X, sy = Y - 44 * up, a = Math.atan2(p.y - sy, p.x - sx) - Math.PI / 2, d = Math.hypot(p.x - sx, p.y - sy) - 12;
                if (up < 1) {
                    g.fillStyle = 'rgba(150, 118, 78, .9)';
                    g.beginPath();
                    g.ellipse(X, Y + 1, 9, 3.4, 0, 0, TAU);
                    g.fill();
                }
                g.globalAlpha = Math.min(1, t / 90);
                g.translate(sx + Math.cos(a + Math.PI / 2) * d * fly - Math.cos(a + Math.PI / 2) * 9 * hump01(q), sy + Math.sin(a + Math.PI / 2) * d * fly);
                g.rotate(a * turn + Math.sin(t / 13) * .07 * part(q, .04, .2) * (1 - up));
                stuck(g, L, b, 0, up > .1);
                if (up > .1 && up < .5)
                    for (let i = 2; i--;)
                        S.shard(X, Y, rnd(-90, 90), rnd(-120, -30), rnd(1, 2.6), ['#b28d5c', '#7a5a36', '#3a2a1a'], { vz: rnd(80, 200), life: rnd(.25, .5) });
            }
            else {
                const s = S.now - hit;
                if (s > 1000) {
                    g.restore();
                    return false;
                }
                const a = Math.atan2(die.y - (Y - 44), die.x - X) - Math.PI / 2;
                g.globalAlpha = 1 - inn(part(s, 700, 1000), 1.4);
                g.translate(die.x, die.y);
                g.rotate(a + Math.sin(s / 17) * .13 * Math.exp(-s / 150));
                stuck(g, L, b, Math.sin(s / 17) * 2.2 * Math.exp(-s / 150));
            }
            g.restore();
            return undefined;
        });
    },
    'spells2c-brand'(c) {
        const { S } = c, IN = 190, END = 1120;
        let on = false;
        carry(c, { trail: 1, hit: .5 });
        c.on.push((f) => {
            if (on)
                return;
            on = true;
            let stamp = false;
            const d = f.d, r = Math.max(40, d.r * 2.1), D = Math.hypot(f.x, f.y) + 260, ux = -.58, uy = -.815;
            S.run((t, dt) => {
                if (t >= END)
                    return false;
                const x = d.x, y = d.y;
                if (!stamp && t >= IN) {
                    stamp = true;
                    S.hop(x, y, 1.35);
                    for (let i = 34; i--;) {
                        const a = rnd(0, TAU), v = rnd(80, 380);
                        S.spark(x + Math.cos(a) * r, y + Math.sin(a) * r * .9, Math.cos(a) * v, Math.sin(a) * v, i % 3 ? 'rad' : 'fire', { life: rnd(.25, .65) });
                    }
                    for (let i = 8; i--;)
                        S.puff('dust', x + rnd(-r, r), y + rnd(-r, r) * .6, rnd(-20, 20), rnd(-90, -40), 6, 22, rnd(.5, .9), { a: .35 });
                }
                if (t >= IN) {
                    const q = part(t, IN, END), a = 1 - inn(part(q, .7, 1), 1.4);
                    S.light(S.lo, x, y, r * 2.4, .6 * (1 - q), '255, 170, 70');
                    for (const o of [S.lo, S.hi]) {
                        o.save();
                        o.globalAlpha = a * (o === S.lo ? 1 : .55);
                        o.translate(x, y);
                        brand(o, r, glowing(Math.min(1, q * 1.15), 6));
                        o.restore();
                    }
                    if (Math.random() < 9 * dt * (1 - q))
                        S.puff('dust', x + rnd(-r, r) * .8, y, rnd(-8, 8), rnd(-60, -30), 3, 12, rnd(.4, .7), { a: .3 });
                }
                const k = t < IN ? 1 - inn(part(t, 0, IN), 1.5) : both(part(t, IN + 90, IN + 520));
                if (k < 1) {
                    const g = S.hi, X = x + ux * D * k, Y = y + uy * D * k;
                    g.save();
                    g.translate(X, Y);
                    S.light(g, 0, 0, r * 1.6, .45, '255, 190, 90');
                    g.rotate(Math.atan2(-uy, -ux));
                    iron(g, D * .75, r * .8, .9);
                    g.scale(.8, 1);
                    g.rotate(Math.PI / 2);
                    brand(g, r, glowing(.1, 6));
                    g.restore();
                }
                return undefined;
            });
        });
    },
};
const hump01 = (q) => Math.sin(part(q, .56, .74) * Math.PI);
export const BOOK = { 'web-burn': ['spells2c-web'], 'cordon-of-arrows-shot': ['spells2c-shot'], 'branding-smite-hit': ['spells2c-brand'] };
