// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells67-rolls.js
import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { carry, eta, mid } from '../../roll-fx/forms.js';
import { dragonBreath } from '../star-dragon.js';
import { put } from '../lens.js';
import { STAR } from '../star-dragon.js';
import { COMET } from './redo4-lens.js';
import { BLADES, BOOM, EMBER, FROST, ICEWALL, ORB, RIFT, TWISTER } from './spells67-lens.js';
import { DRUM, VEINS } from './spells67-lens2.js';
import { TAU, flow } from './spells67-kit.js';
import { hump } from './spells5a-kit.js';
const q0 = ({ S }, px) => Math.min(1.6, Math.sqrt(px / (S.w * S.h)));
function after(c, END, hit, f) { let on = false; c.on.push((h) => { if (on)
    return; on = true; const { x, y } = h; hit(x, y); c.S.run((t) => { if (t >= END)
    return false; f(t, x, y); return undefined; }); }); }
const jolt = (c, k) => { for (const d of c.dice)
    c.S.hop(d.x, d.y, k); };
const spray = ({ S }, x, y, n, m, v, o) => { for (let i = n; i--;) {
    const a = rnd(0, TAU), z = rnd(.2, 1) * v;
    S.spark(x, y, Math.cos(a) * z, Math.sin(a) * z, m, { life: rnd(.25, .65), ...o });
} };
function fly(c, draw) { const { S } = c; let hit = false, T = 520, x = 0, y = 0; c.on.push(() => { hit = true; }); S.run((t) => { if (hit || t > 3000)
    return false; const e = eta(c), p = e || (t > 160 ? mid(c.dice) : null); if (!p)
    return undefined; if (e)
    T = t + e.ms; const u = clamp(t / Math.max(90, T)), left = c.from.x < S.w / 2 ? 1 : -1; x = mix(-90 * left + (left < 0 ? S.w : 0), p.x, u); y = mix(p.y - 210, p.y, inn(u, 1.3)); draw(x, y, (1 - u) * 170, u, t); return undefined; }); }
const rime = (c, t, x, y, END) => { const { S } = c; put(S.lo, FROST, 0, 0, S.w, S.h, q0(c, 150000), { C: [x, y], RAD: out(part(t, 0, 620), 2) * clamp(S.w * .52, 170, 270), AL: 1 - both(part(t, END - 420, END)), t: t / 1000, SC: 1 }); };
const ice = (c, x, y, n) => { for (let i = n; i--;) {
    const a = rnd(0, TAU), z = rnd(60, 380);
    c.S.shard(x, y, Math.cos(a) * z, Math.sin(a) * z * .8, rnd(1, 5), ['#dff4ff', '#ffffff', '#5a9cc0'], { vz: rnd(60, 360), life: rnd(.45, 1) });
} };
const skid = (c) => { var _a, _b; for (const d of c.dice)
    (_b = (_a = c.S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 6, turn: rnd(-.5, .5), dx: rnd(-26, 26), dy: rnd(-16, 16) }); };
export const FORMS = {
    'spells67-frost'(c) {
        const { S, from } = c, END = 1550;
        carry(c, { trail: .9, hit: .6 });
        let hit = false;
        c.on.push(() => { hit = true; });
        S.run((t) => { if (hit || t > 2600)
            return false; const p = mid(c.dice), D = Math.hypot(p.x - from.x, p.y - from.y) || 1, a = Math.atan2(p.y - from.y, p.x - from.x); for (let i = 5; i--;) {
            const l = rnd(.18, .3), b = a + rnd(-.09, .09), v = D / l;
            S.puff('cold', from.x, from.y, Math.cos(b) * v, Math.sin(b) * v, 7, rnd(18, 34), l, { a: .6, drag: 0 });
        } return undefined; });
        after(c, END, (x, y) => { var _a, _b; ice(c, x, y, 26); skid(c); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6); }, (t, x, y) => rime(c, t, x, y, END));
    },
    'spells67-iceball'(c) {
        const { S } = c, END = 1650, R = clamp(S.w * .105, 36, 54);
        carry(c, { trail: 0, hit: 0 });
        fly(c, (x, y, h, u, t) => { const g = S.lo; g.save(); g.translate(x + h * .4, y + R * .6 + h * .2); g.scale(1, .5); S.light(g, 0, 0, R * 1.5, .6 / (1 + h / 130), '3, 6, 14'); g.restore(); const r = R * (1 + .3 * (1 - u)) * 1.16; put(S.hi, ORB, x - r, y - r, r * 2, r * 2, 1.7, { A: [t / 170, t / 260], GROW: 1, CK: 0, t: t / 1000 }); if (Math.random() < .6)
            S.puff('cold', x, y, rnd(-30, 30), rnd(-30, 30), 10, 26, .4, { a: .45 }); });
        after(c, END, (x, y) => { var _a, _b; ice(c, x, y, 70); S.hop(x, y, 1.9); skid(c); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1); for (let i = 14; i--;) {
            const a = i / 14 * TAU;
            S.puff('cold', x + Math.cos(a) * 20, y + Math.sin(a) * 14, Math.cos(a) * rnd(90, 260), Math.sin(a) * rnd(60, 180), 14, rnd(40, 66), rnd(.5, 1), { a: .6 });
        } }, (t, x, y) => rime(c, t, x, y, END));
    },
    'spells67-icewall'(c) {
        const { S } = c, END = 1500, H = clamp(S.h * .2, 90, 150);
        let broke = false;
        carry(c, { trail: .5, hit: .5 });
        after(c, END, (x, y) => { var _a, _b; ice(c, x, y, 34); jolt(c, 1.5); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1); }, (t, x, y) => {
            const W = Math.min(S.w, 480), l = clamp(x - W / 2, 0, S.w - W), Y = Math.min(S.h - 14, y + 26), G = out(part(t, 0, 330), 2.4) * 1.05, CK = .95 * out(part(t, 620, 920));
            if (!broke && t > 980) {
                broke = true;
                for (let i = 5; i--;)
                    ice(c, l + W * (i + .5) / 5, Y - H * .4, 14);
                jolt(c, .7);
            }
            put(S.lo, ICEWALL, l, Y - H * 1.32, W, H * 1.5, Math.min(1.5, Math.sqrt(120000 / (W * H * 1.5))), { Y: H * 1.32, H: H * (1 - .75 * inn(part(t, 980, 1300), 2)), G, X0: x - l, CK, AL: 1 - part(t, 1000, 1300), t: t / 1000 });
            if (t < 900 && Math.random() < .5)
                S.puff('cold', l + rnd(0, W), Y, rnd(-30, 30), rnd(10, 50), 10, 30, .7, { a: .35 });
        });
    },
    'spells67-blades'(c) {
        const { S } = c, END = 1250;
        carry(c, { trail: .3, hit: .6 });
        const L = new Float32Array(56), done = new Set();
        after(c, END, (x, y) => { spray(c, x, y, 26, 'steel', 380); }, (t) => {
            L.fill(0);
            let y0 = 1e9, y1 = -1e9;
            const l = c.dice.slice(0, 7).flatMap((d, i) => [0, 1].map((j) => { const s = (i + j) % 2 ? -1 : 1, T = 30 + i * 85 + j * 260, u = part(t, T, T + 520); if (u <= 0 || u >= 1)
                return null; const x = s > 0 ? mix(-60, S.w + 60, u) : mix(S.w + 60, -60, u), y = d.y + (j ? 10 : -6), k = `${i}:${j}`; if (!done.has(k) && (x - d.x) * s > 0) {
                done.add(k);
                S.hop(d.x, d.y, 1);
                for (let n = 16; n--;)
                    S.spark(d.x, d.y - 8, s * rnd(60, 520), rnd(-260, 60), 'steel', { life: rnd(.2, .5), len: .04 });
            } y0 = Math.min(y0, y - 50); y1 = Math.max(y1, y + 50); return [x, y, 38 + 6 * j, s * 3]; }).filter((b) => !!b));
            if (!l.length)
                return;
            l.slice(0, 14).forEach((b, i) => L.set([b[0], b[1] - y0, b[2], b[3]], i * 4));
            put(S.hi, BLADES, 0, y0, S.w, y1 - y0, Math.min(1.6, Math.sqrt(140000 / (S.w * (y1 - y0)))), { L, t: t / 1000, PW: 1 });
        });
    },
    'spells67-net'(c) {
        const { S } = c, HIT = [330, 760], END = 1500;
        let n = 0;
        carry(c, { trail: .5, hit: .5 });
        const B = new Float32Array(16);
        after(c, END, () => { n = 0; }, (t, x, y) => {
            var _a, _b;
            const m = mid(c.dice), R = clamp(Math.max(...c.dice.map((d) => Math.hypot(d.x - m.x, d.y - m.y))) + m.r, 70, 150);
            while (n < 2 && t >= HIT[n]) {
                n++;
                jolt(c, 1.25);
                spray(c, m.x, m.y, 44, n % 2 ? 'gold' : 'necro', 360);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .5);
            }
            const h = HIT.reduce((a, T) => Math.max(a, both(part(t, T - 240, T)) * (1 - inn(part(t, T, T + 90), 2))), 0);
            B.set([m.x, m.y, R, 46 * h], 0);
            const fl = HIT.reduce((a, T) => Math.max(a, t > T ? Math.exp(-(t - T) / 120) : 0), 0);
            S.light(S.lo, m.x, m.y, R * 1.8, .5 * h + .6 * fl, '255, 208, 120');
            put(S.lo, DRUM, 0, 0, S.w, S.h, q0(c, 150000), { B, ORD: both(part(t, 0, 200)) * (1 - both(part(t, END - 380, END))) * (.8 + .4 * fl), WV: out(part(t, 0, 600)) * Math.hypot(S.w, S.h), C: [x, y], t: t / 1000 });
        });
    },
    'spells67-rift'(c) {
        const { S } = c, SHUT = 860, END = 1250;
        let slam = false;
        carry(c, { trail: .5, hit: .5 });
        after(c, END, (x, y) => { spray(c, x, y, 24, 'force', 300); }, (t, x, y) => {
            var _a, _b;
            const open = out(part(t, 20, 260), 2) * (1 - inn(part(t, SHUT - 150, SHUT), 2.4)), run = out(part(t, 0, 200)), a = -.32, L = Math.max(S.w, 420) * .6 * run, dx = Math.cos(a) * L, dy = Math.sin(a) * L;
            if (!slam && t >= SHUT) {
                slam = true;
                jolt(c, 1.9);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.2);
                for (let i = 40; i--;) {
                    const u = rnd(-1, 1);
                    S.puff('dust', x + dx * u, y + dy * u, rnd(-60, 60), rnd(-190, 190), 8, rnd(20, 40), rnd(.4, .8), { a: .5 });
                }
            }
            if (open > .01) {
                S.light(S.lo, x, y, 210, .4 * open, '132, 96, 255');
                put(S.lo, RIFT, 0, 0, S.w, S.h, q0(c, 190000), { A: [x - dx, y - dy], B: [x + dx, y + dy], W: 34, OPEN: open, AL: 1, t: t / 1000 });
                for (let i = 2; i--;) {
                    const u = rnd(-.9, .9), s = Math.random() < .5 ? -1 : 1;
                    S.spark(x + dx * u, y + dy * u + s * 80, 0, -s * 260, 'force', { life: .28, fall: 0, drag: 0 });
                }
            }
        });
    },
    'spells67-star'(c) {
        const { S } = c;
        let X = 0, Y = 0;
        carry(c, { trail: 0, hit: .5 });
        fly(c, (x, y, _h, u, t) => { const dx = X ? x - X : 1, dy = X ? y - Y : .4, L = Math.hypot(dx, dy) || 1; X = x; Y = y; S.light(S.lo, x, y, 130, .5, '255, 224, 160'); const Z = 210; put(S.hi, COMET, x - Z, y - Z, Z * 2, Z * 2, 1.2, { C: [Z, Z], V: [dx / L, dy / L], COL: [1, .82, .5], r: 13, LEN: 180, PW: Math.min(1.2, u * 5), t: t / 1000, S: 3 }); S.spark(x, y, rnd(-60, 60), rnd(-60, 60), 'rad', { life: rnd(.2, .5) }); });
        after(c, 620, (x, y) => { var _a, _b; S.hop(x, y, 1.8); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .8); spray(c, x, y, 80, 'rad', 460); spray(c, x, y, 20, 'gold', 260); }, (t, x, y) => { S.light(S.lo, x, y, 240, .75 * (1 - part(t, 0, 620)) ** 2, '255, 224, 160'); });
    },
    'spells67-breath'(c) { carry(c, { trail: .5, hit: .75 }); dragonBreath(c, { m: 'force', rgb: STAR.gem, mid, rnd }); },
    'spells67-finger'(c) {
        const { S, from } = c, BEAT = [120, 470, 900], POW = [1, .66, .36], END = 1650;
        let n = 0;
        carry(c, { trail: .2, hit: .4 });
        after(c, END, (x, y) => { n = 0; spray(c, x, y, 26, 'necro', 240); S.hop(x, y, 1.1); }, (t, x, y) => {
            const off = part(t, 0, 380), s = inn(off, .7);
            if (off < 1)
                for (const [gg, W, col, a] of ([[S.lo, 20, '90, 190, 110', .34], [S.hi, 6, '12, 8, 20', .95], [S.hi, 2.2, '176, 255, 190', 1]])) {
                    gg.save();
                    gg.globalAlpha = 1 - off;
                    gg.lineCap = 'round';
                    gg.strokeStyle = `rgba(${col}, ${a})`;
                    gg.lineWidth = W * (1 - .6 * off);
                    gg.beginPath();
                    gg.moveTo(mix(from.x, x, s), mix(from.y, y, s));
                    gg.lineTo(x, y);
                    gg.stroke();
                    gg.restore();
                }
            while (n < 3 && t >= BEAT[n]) {
                jolt(c, POW[n] * .9);
                n++;
            }
            let rad = .12, pulse = 0;
            BEAT.forEach((T, i) => { rad += .3 * out(part(t, T, T + 280), 2); pulse = Math.max(pulse, POW[i] * hump(t, T, T + 240)); });
            put(S.lo, VEINS, 0, 0, S.w, S.h, q0(c, 150000), { C: [x, y], RAD: rad * clamp(S.w * .42, 150, 200), HOT: 0, PULSE: pulse, AL: 1 - both(part(t, END - 460, END)), t: t / 1000, BOX: [0, 0, 0, 0] });
        });
    },
    'spells67-fold'(c) {
        const { S } = c, END = 1150;
        carry(c, { trail: .3, hit: .4 });
        after(c, END, (x, y) => { spray(c, x, y, 20, 'mana', 240); }, (t) => {
            const { x, y } = mid(c.dice), q = both(part(t, 0, 330)) * (1 - both(part(t, 600, 900))), N = 8, W = mix(Math.min(S.w * .5, 320), 84, q), g = S.lo;
            if (q <= .01)
                return;
            g.save();
            g.globalAlpha = Math.min(1, q * 1.6);
            for (let i = 0; i < N; i++) {
                const w = W * 2 / N, a = x - W + i * w, l = g.createLinearGradient(a, 0, a + w, 0);
                l.addColorStop(0, `rgba(196, 214, 255, ${.72 * q})`);
                l.addColorStop(.45, `rgba(104, 112, 196, ${.34 * q})`);
                l.addColorStop(.52, `rgba(3, 3, 12, ${.94 * q})`);
                l.addColorStop(1, `rgba(30, 30, 66, ${.5 * q})`);
                g.fillStyle = l;
                g.fillRect(a, 0, w + .6, S.h);
            }
            g.globalCompositeOperation = 'destination-in';
            const m = g.createLinearGradient(0, y - 190, 0, y + 190);
            m.addColorStop(0, 'rgba(0, 0, 0, 0)');
            m.addColorStop(.3, '#000');
            m.addColorStop(.7, '#000');
            m.addColorStop(1, 'rgba(0, 0, 0, 0)');
            g.globalAlpha = 1;
            g.fillStyle = m;
            g.fillRect(0, 0, S.w, S.h);
            g.restore();
            if (t > 320 && t < 345)
                jolt(c, .8);
            if (t > 890 && t < 915)
                jolt(c, .8);
        });
    },
    'spells67-twister'(c) {
        const { S } = c, END = 1500, H = Math.min(S.h * .7, 380), W = 74, done = new Set();
        carry(c, { trail: .4, hit: .5 });
        after(c, END, (x, y) => { for (let i = 20; i--;)
            S.puff('dust', x, y, rnd(-160, 160), rnd(-60, 60), 8, rnd(18, 34), rnd(.3, .6), { a: .5 }); }, (t) => {
            var _a, _b;
            const m = mid(c.dice), q = part(t, 0, END - 60), X = mix(-W, S.w + W, both(q)), Y = m.y + 26 + 20 * Math.sin(q * 6), pw = Math.min(1, q * 6) * (1 - part(q, .88, 1));
            for (const d of c.dice)
                if (!done.has(d.die) && X > d.x - 12) {
                    done.add(d.die);
                    S.hop(d.x, d.y, 1.6);
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 34, turn: rnd(1, 2.4), dx: rnd(10, 40), dy: rnd(-20, 20) });
                }
            const RW = W * 3.4;
            put(S.hi, TWISTER, X - RW / 2, Y - H, RW, H + 60, Math.min(1.1, Math.sqrt(130000 / (RW * (H + 60)))), { C: [RW / 2, H], H, W, PW: pw, t: t / 1000, LEAN: .5 });
            for (let i = 2; i--;) {
                const a = rnd(0, TAU);
                S.spark(X + Math.cos(a) * W * .6, Y + Math.sin(a) * W * .2, -Math.sin(a) * 300, Math.cos(a) * 90 - 60, 'dust', { life: rnd(.25, .5), ramp: [[.4, '#d8cbb2'], [1, '#6d6156']] });
            }
        });
    },
    'spells67-knit'(c) {
        const { S, from } = c, BEAT = [160, 520, 880], END = 1450;
        let n = 0;
        carry(c, { trail: .5, hit: .5 });
        after(c, END, () => { n = 0; }, (t) => {
            while (n < 3 && t >= BEAT[n]) {
                n++;
                for (const d of c.dice) {
                    S.hop(d.x, d.y, .55);
                    spray(c, d.x, d.y, 9, 'heal', 170, { fall: 20 });
                }
            }
            const l = [...c.dice].sort((a, b) => a.x - b.x), al = both(part(t, 0, 260)) * (1 - both(part(t, END - 380, END))), w = ({ k: 1, F: S }), beat = BEAT.reduce((a, T) => Math.max(a, hump(t, T, T + 300)), 0);
            S.hi.save();
            S.hi.globalAlpha = al * (.7 + .3 * beat);
            if (l.length < 2)
                flow(w, S.hi, from, l[0], 30, 0, part(t, 0, 300), t, '255, 160, 120', 6);
            for (let i = 1; i < l.length; i++)
                flow(w, S.hi, l[i - 1], l[i], i % 2 ? 22 : -22, 0, part(t, (i - 1) * 110, (i - 1) * 110 + 260), t, '255, 160, 120', 6);
            S.hi.restore();
            for (const d of l)
                S.light(S.lo, d.x, d.y, d.r * 2.4, (.2 + .4 * beat) * al, '255, 170, 130');
        });
    },
    'spells67-blast'(c) {
        const { S } = c, WAIT = 230, END = 1750, R = clamp(Math.min(S.w, S.h) * .44, 150, 250);
        let bang = false;
        carry(c, { trail: 0, hit: .2 });
        fly(c, (x, y, h, u, t) => { const r = 9 + 3 * u, Z = r * 5.4 + 8; S.light(S.lo, x, y + h * .3, 130, .5, '255, 132, 48'); put(S.hi, EMBER, x - Z, y - Z, Z * 2, Z * 2, 1.7, { C: [Z, Z], r, HEAT: .7, t: t / 1000, PW: 1 }); });
        after(c, END, () => { }, (t, x, y) => {
            var _a, _b, _c, _d;
            if (t < WAIT) {
                const q = part(t, 0, WAIT), r = 12 * (1 - .55 * inn(q, 3)), Z = r * 5.4 + 8;
                S.light(S.lo, x, y, 150 * (1 - .6 * q), .6, '255, 150, 60');
                put(S.hi, EMBER, x - Z, y - Z, Z * 2, Z * 2, 1.7, { C: [Z, Z], r, HEAT: 1, t: t / 1000, PW: 1 });
                return;
            }
            if (!bang) {
                bang = true;
                jolt(c, 2.2);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.6);
                for (const d of c.dice) {
                    const a = Math.atan2(d.y - y, d.x - x);
                    (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 40, turn: rnd(-2, 2), dx: Math.cos(a) * 34, dy: Math.sin(a) * 26 });
                }
                spray(c, x, y, 110, 'fire', 760, { fall: 160 });
            }
            const age = part(t, WAIT, END - 40), Z = R * 1.5;
            S.light(S.lo, x, y, R * 2, .9 * (1 - age) ** 2, '255, 140, 60');
            put(S.hi, BOOM, x - Z, y - Z, Z * 2, Z * 2, Math.min(1.1, Math.sqrt(170000 / (Z * Z * 4))), { C: [Z, Z], RAD: R, AGE: out(age, 1.5), S: 3, t: t / 1000 });
        });
    },
    'spells67-share'(c) {
        const { S, from } = c, SIP = [120, 460, 800], END = 1350;
        let n = 0;
        carry(c, { trail: .4, hit: .4 });
        after(c, END, () => { n = 0; }, (t) => { while (n < 3 && t >= SIP[n]) {
            n++;
            jolt(c, .5);
        } const m = mid(c.dice), w = ({ k: 1, F: S }); for (const T of SIP) {
            const a = part(t, T, T + 280), e = part(t, T + 130, T + 420);
            if (a > 0 && e < 1)
                flow(w, S.hi, m, from, 40, e, a, t, '255, 150, 110', 9);
            S.light(S.lo, m.x, m.y, 110, .45 * hump(t, T, T + 260), '255, 150, 110');
        } });
    },
};
export const BOOK = {
    'otilukes-freezing-sphere': ['spells67-frost'], 'otilukes-freezing-sphere-throw': ['spells67-iceball'], 'wall-of-ice': ['spells67-icewall'], 'blade-barrier': ['spells67-blades'], forbiddance: ['spells67-net'], 'gravity-fissure': ['spells67-rift'],
    'crown-of-stars-shot': ['spells67-star'], 'draconic-transformation': ['spells67-breath'], 'draconic-transformation-breath': ['spells67-breath'], 'finger-of-death': ['spells67-finger'], teleport: ['spells67-fold'], whirlwind: ['spells67-twister'], regenerate: ['spells67-knit'],
    'delayed-blast-fireball-blast': ['spells67-blast'], 'create-homunculus-share': ['spells67-share'],
};
