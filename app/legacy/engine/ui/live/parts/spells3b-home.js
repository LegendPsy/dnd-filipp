// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells3b-home.js
import { part, mix, inn, out, both, rnd, press, shove } from '../kit.js';
import { tug } from '../holds/world.js';
import { card, carry, other } from '../ways.js';
import { often, timed, times } from './circle1-draw.js';
import { at, hash, ink, poly, print, TAU } from './druid-draw.js';
import { line, road } from './spells2a-draw.js';
import { fabric } from './rogue-draw.js';
import { carve, compass, food, imp, mug, SIGNS, steed, storey } from './spells3b-draw.js';
import { cards, css, dust, dye, go, hump, near, on, once, pic, rest } from './spells3b-kit.js';
import { dent } from './trace.js';
const lift = (w, hit, { pose, step, land }) => {
    const { S, lo, me } = w, down = once(), at0 = (t) => { const p = { x: 0, y: 0, r: 0, sx: 1, sy: 1, up: 0, ...pose(t) }; return { ...p, z: 1 + Math.min(.42, 46 / me.h) * p.up }; }, n = Math.round(hit / 18);
    return { ms: hit + 160, begin() { S.move(me.el, [...Array.from({ length: n }, (_, i) => { const p = at0(hit * i / n); return { transform: css({ ...p, sx: p.sx * p.z, sy: p.sy * p.z }), zIndex: 6 }; }), { transform: 'none', zIndex: 6 }], { duration: hit, easing: 'linear' }); }, step(t) {
            if (t >= hit) {
                down(true, land);
                return;
            }
            const p = at0(t), h = p.up;
            if (h > 0)
                for (let i = 0; i < 6; i++) {
                    const d = (i - 3) * 3.2 * h;
                    lo.fillStyle = `rgba(6, 4, 10, ${.1 * Math.min(1, h * 3)})`;
                    lo.beginPath();
                    lo.roundRect(me.l + p.x + 20 * h + d, me.t + p.y + 30 * h + d, me.w - d * 2, me.h - d * 2, 14);
                    lo.fill();
                }
            step(t, p);
        } };
};
export const glyphOfWarding = timed((w) => {
    const { S, F, hi: g, lo, me, view: v, k } = w, UP = 230, CUT = 960, DUST = 1000, BLOW = 1290, HIDE = 1480, HIT = 1800, puffed = once(), wake = once(), zoom = Math.min(1.5, (v.w - 24) / me.w / 1.2), r = me.h * .36;
    const list = [{ s: SIGNS[1], x: -me.w * .31, r: r * .7 }, { s: SIGNS[0], x: 0, r }, { s: SIGNS[2], x: me.w * .31, r: r * .7 }], dx = Math.max(v.l + me.w * .72 + 14 - me.x, Math.min(v.l + v.w - me.w * .72 - 14 - me.x, 0)), dy = Math.max(0, v.t + me.h * .9 - me.y);
    const cut = (t, i) => part(t, UP + i * (CUT - UP) / 3, UP + (i + .94) * (CUT - UP) / 3);
    const grit = Array.from({ length: 64 }, (_, i) => ({ x: (hash(i) - .5) * me.w * .84, y: (hash(i + 40) - .5) * me.h * .74, r: .7 + 1.1 * hash(i + 9), at: CUT - 20 + 230 * hash(i + 3), a: hash(i + 5) * 6 }));
    return lift(w, HIT, {
        pose: (t) => { const u = both(part(t, 0, UP)) * (1 - inn(part(t, HIDE + 40, HIT), 2)), i = Math.min(2, Math.floor(part(t, UP, CUT) * 3)), b = t > UP && t < CUT ? 1 : 0; return { x: dx * u + Math.sin(t / 13) * .8 * b, y: (dy - 6) * u + Math.cos(t / 11) * .6 * b, up: u, r: (b ? (i - 1) * 1.5 : 0) * Math.min(1, (CUT - t) / 80) + 4 * hump(t, BLOW - 90, BLOW + 60) - 5 * hump(t, BLOW + 60, BLOW + 200), sx: mix(1, zoom / 1.42, u * .4), sy: 1 }; },
        step: (t, p) => {
            const glow = t < BLOW ? 0 : hump(t, BLOW + 60, HIDE + 120);
            if (glow > 0)
                F.light(lo, me.x + dx, me.y + dy, me.w, .55 * glow, '120, 200, 255');
            puffed(t > BLOW + 50, () => { for (let i = 0; i < 46; i++)
                F.dot('d', me.x + dx + rnd(-.6, .6) * me.w, me.y + dy + rnd(-.5, .5) * me.h, rnd(120, 460), rnd(-90, 60), { c: ['#ffffff', '#9fd4f6'], r: rnd(.7, 1.8) * k, life: rnd(.3, .6), fall: 80 }); });
            wake(t > BLOW + 170, () => shove(S, me, { push: 6, far: 170, list: rest(w) }));
            const z = p.z;
            g.save();
            g.translate(me.x + p.x, me.y + p.y);
            g.rotate(p.r * Math.PI / 180);
            g.scale(z * p.sx, z * p.sy);
            const lit = t < BLOW ? 0 : hump(t, BLOW + 60, HIDE + 90) ** .6, gone = 1 - part(t, HIDE + 60, HIT);
            for (const [i, l] of list.entries()) {
                const c = cut(t, i);
                if (c <= 0)
                    continue;
                g.save();
                g.translate(l.x, 0);
                const e = carve(g, l.s, l.r, c, [[5.2, `rgba(10, 6, 14, ${.75 * gone})`], [2.6, `rgba(${t > DUST ? '190, 232, 255' : '96, 78, 110'}, ${.95 * gone})`]]);
                if (lit > 0) {
                    g.globalAlpha = lit;
                    carve(g, l.s, l.r, 1, [[9, 'rgba(110, 190, 255, .35)'], [3.4, '#dff4ff']]);
                    g.globalAlpha = 1;
                }
                if (c < 1) {
                    const a = -.95;
                    at(g, e[0], e[1], a, 1, 1, () => { poly(g, [[0, 0], [15, -3.4], [42, -3], [42, 3], [15, 3.4]], true); const s = g.createLinearGradient(0, 0, 42, 0); s.addColorStop(0, '#ffffff'); s.addColorStop(.5, '#ffe7a6'); s.addColorStop(1, 'rgba(255, 214, 130, 0)'); g.fillStyle = s; g.fill(); });
                    F.light(g, e[0], e[1], 13, .9, '255, 236, 180');
                    const X = me.x + p.x + (l.x + e[0]) * z * p.sx, Y = me.y + p.y + e[1] * z;
                    if (often(.8))
                        F.shard(X, Y, rnd(-120, 120), rnd(-120, 20), rnd(.8, 2) * k, ['#e6d8c4', '#6b5a50'], { vz: rnd(60, 220), life: rnd(.25, .5) });
                    if (often(.7))
                        F.spark(X, Y, rnd(-140, 140), rnd(-160, 20), 'steel', { life: rnd(.15, .3) });
                }
                g.restore();
            }
            if (t > CUT - 20 && t < BLOW + 60)
                for (const n of grit) {
                    const f = inn(part(t, n.at, n.at + 170), 1.6);
                    if (f <= 0)
                        continue;
                    const y = n.y - (1 - f) * 90;
                    g.fillStyle = Math.sin(t / 60 + n.a) > .4 ? '#ffffff' : '#a9dcff';
                    g.beginPath();
                    g.arc(n.x, y, n.r, 0, TAU);
                    g.fill();
                }
            g.restore();
        },
        land: () => { dust(w, me.x, me.t + me.h, me.w * .5, 8); press(S, me.el, .5); },
    });
});
export const tinyHut = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, RISE = 520, SNOW = 340, FOLD = 1700, END = 2120, H0 = Math.min(150 * k, v.h * .42), base = Math.min(v.t + v.h - 8, Math.max(me.t + me.h + 12 * k, v.t + H0 + 8)), H = Math.min(H0 * 1.15, base - v.t - 6), R = Math.min(v.w * .47, Math.max(H * 1.12, me.w * .5 + 40 * k)), cx = Math.max(v.l + R + 4, Math.min(v.l + v.w - R - 4, me.x)), up = (t) => out(part(t, 90, RISE), 1.8) * (1 - inn(part(t, FOLD, END - 40), 1.7));
    const inside = (p) => ((p.x - cx) / R) ** 2 + ((base - p.y) / H) ** 2 < .92 && p.y < base, kin = near(w, me).filter(inside), out1 = cards(w).filter((p) => !kin.includes(p)), done = once();
    const dome = (u, z) => { const a = Math.PI * (1 - u); return [cx + Math.cos(a) * R, base - Math.sin(a) * H * z]; };
    return { ms: END - 60, begin() {
            press(S, me.el, .6);
            for (const [i, p] of kin.entries()) {
                const dx = Math.sign(me.x - p.x) * Math.min(9 * k, Math.abs(me.x - p.x) * .1), dy = Math.sign(me.y - p.y) * Math.min(6 * k, Math.abs(me.y - p.y) * .1);
                go(w, p, RISE + i * 50, END - 60, (t) => { const z = both(part(t, RISE + i * 50, RISE + 260 + i * 50)) * (1 - both(part(t, FOLD, END - 80))); return { x: dx * z, y: dy * z + Math.sin(t / 380 + i) * 1.4 * z }; }, 60);
            }
            for (const p of [me, ...kin])
                dye(w, p, 'brightness(1.18) sepia(.45) saturate(1.4)', RISE - 160, END - 20, .2, .8);
            for (const p of out1) {
                const s = hash(p.x + p.y);
                dye(w, p, 'brightness(.72) saturate(.55) hue-rotate(14deg)', 200, END - 20, .2, .8);
                go(w, p, SNOW + 160, FOLD, (t) => { const z = Math.min(part(t, SNOW + 160, SNOW + 320), 1 - part(t, FOLD - 160, FOLD)); return { x: Math.sin(t / 13 + s * 9) * 1.1 * z, sx: 1 - .025 * z }; }, 90);
            }
        }, step(t) {
            if (t >= END)
                return;
            const z = up(t), cold = both(part(t, 160, 460)) * (1 - both(part(t, FOLD, END - 60)));
            lo.fillStyle = `rgba(26, 40, 78, ${.38 * cold})`;
            lo.beginPath();
            lo.rect(v.l, v.t, v.w, v.h);
            if (z > .02) {
                const p = Array.from({ length: 33 }, (_, i) => dome(i / 32, z));
                for (const [i, [x, y]] of p.entries())
                    if (i)
                        lo.lineTo(x, y);
                    else
                        lo.moveTo(x, y);
                lo.closePath();
            }
            lo.fill('evenodd');
            if (z > .02) {
                const shell = () => { g.beginPath(); for (let i = 0; i <= 40; i++) {
                    const [x, y] = dome(i / 40, z);
                    g.lineTo(x, y);
                } g.closePath(); }, l = g.createRadialGradient(cx, base, R * .1, cx, base - H * .3, R * 1.05);
                l.addColorStop(0, `rgba(255, 196, 104, ${.26 * z})`);
                l.addColorStop(.62, `rgba(255, 176, 96, ${.1 * z})`);
                l.addColorStop(1, `rgba(150, 190, 255, ${.34 * z})`);
                shell();
                g.fillStyle = l;
                g.fill();
                g.lineCap = 'round';
                for (const c of [-.66, -.3, .08, .44, .8]) {
                    g.beginPath();
                    for (let i = 0; i <= 18; i++) {
                        const a = i / 18 * Math.PI / 2, y = Math.sin(a) * H * z, x = cx + c * R * Math.cos(a) ** .9;
                        g.lineTo(x, base - y);
                    }
                    g.strokeStyle = 'rgba(206, 226, 255, .38)';
                    g.lineWidth = 1.3;
                    g.stroke();
                }
                for (const h of [.38, .72]) {
                    g.beginPath();
                    for (let i = 0; i <= 24; i++) {
                        const a = i / 24 * Math.PI;
                        g.lineTo(cx + Math.cos(a) * R * Math.sqrt(1 - h * h), base - H * z * h + Math.sin(a) * 7 * k);
                    }
                    g.strokeStyle = 'rgba(206, 226, 255, .3)';
                    g.lineWidth = 1.2;
                    g.stroke();
                }
                for (const [lw, c] of ([[7 * k, 'rgba(140, 186, 255, .28)'], [2.2, 'rgba(236, 246, 255, .95)']])) {
                    g.beginPath();
                    for (let i = 0; i <= 40; i++) {
                        const [x, y] = dome(i / 40, z);
                        g.lineTo(x, y);
                    }
                    g.strokeStyle = c;
                    g.lineWidth = lw;
                    g.stroke();
                }
                const cap = part(t, SNOW + 200, FOLD - 100) * (1 - part(t, FOLD - 60, FOLD + 120));
                if (cap > 0) {
                    g.beginPath();
                    for (let i = 0; i <= 26; i++) {
                        const [x, y] = dome(mix(.3, .7, i / 26), z);
                        g.lineTo(x, y + 1);
                    }
                    for (let i = 26; i >= 0; i--) {
                        const u = i / 26, [x, y] = dome(mix(.3, .7, u), z);
                        g.lineTo(x, y - Math.sin(u * Math.PI) ** .7 * (9 + 1.5 * Math.sin(i * 1.7)) * k * cap);
                    }
                    g.closePath();
                    ink(g, '#f6fbff', 1.2, 'rgba(120, 150, 200, .8)');
                }
            }
            done(t > RISE - 40, () => { for (let i = 0; i < 26; i++) {
                const [x, y] = dome(i / 25, 1);
                F.spark(x, y, rnd(-50, 50), rnd(-90, 20), 'mana', { life: rnd(.25, .5) });
            } });
            if (t > 180 && t < FOLD + 80)
                for (let i = times(3.2 * w.f * cold); i--;) {
                    const x = v.l + rnd(-.04, .98) * v.w, y = v.t - 6, vy = rnd(230, 380), vx = rnd(30, 110), r = rnd(1.1, 2.5) * k, a = R * R, sx = x - cx, B = base - y;
                    let life = Math.min(v.h / vy, (v.l + v.w - x) / vx);
                    for (let n = 1; n < 40; n++) {
                        const s = life * n / 40, X = sx + vx * s, Y = B - vy * s;
                        if (Y > 0 && X * X / a + (Y / (H * Math.max(.05, z))) ** 2 < 1) {
                            life = s;
                            break;
                        }
                    }
                    F.dot('d', x, y, vx, vy, { c: ['#ffffff', '#bcd4f4'], r, drag: 0, life });
                }
            if (z > .9 && often(1.1)) {
                const s = Math.random() > .5 ? 1 : -1, u = .5 + s * rnd(.14, .24), [x, y] = dome(u, z);
                F.dot('d', x, y - 2, s * rnd(50, 110), rnd(20, 70), { c: ['#ffffff', '#c9dcf6'], r: rnd(1.4, 2.8) * k, fall: 420, life: rnd(.25, .45) });
            }
        } };
});
export const magicCircle = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, SET = 170, DRAWN = 820, WALL = 960, HITS = [1190, 1480], OUT = 1820, END = 2220, R = Math.min(v.w * .46, Math.max(me.w * .5 + 16 * k, 92 * k)), sq = .62, cx = Math.max(v.l + R + 4, Math.min(v.l + v.w - R - 4, me.x)), cy = Math.max(v.t + R * sq + 60 * k, Math.min(v.t + v.h - R * sq - 10, me.y)), side = cx < v.x ? 1 : -1, N = 12, lit = once(), bang = HITS.map(() => once()), edge = side > 0 ? v.l + v.w + 40 * k : v.l - 40 * k;
    const tracks = [];
    let paw = edge, foot = 1;
    const ang = (t) => -Math.PI / 2 + TAU * both(part(t, SET, DRAWN)), pt = (a, z = 1) => ([cx + Math.cos(a) * R * z, cy + Math.sin(a) * R * sq * z]);
    const fiend = (t) => { const wx = cx + side * (R + 15 * k); let x = edge, hurt = 0; if (t < HITS[0])
        x = mix(edge, wx, inn(part(t, WALL - 60, HITS[0]), 1.3));
    else if (t < HITS[1]) {
        const u = part(t, HITS[0], HITS[0] + 150), b = inn(part(t, HITS[0] + 170, HITS[1]), 1.6);
        x = wx + side * 46 * k * (out(u) * (1 - b));
        hurt = 1 - part(t, HITS[0], HITS[0] + 190);
    }
    else {
        const u = part(t, HITS[1], HITS[1] + 170);
        x = mix(wx + side * 74 * k * out(u), edge + side * 40, inn(part(t, HITS[1] + 200, OUT), 1.5));
        hurt = 1 - part(t, HITS[1], HITS[1] + 240);
    } return { x, hurt }; };
    return { ms: END - 60, begin() { go(w, me, WALL - 60, END - 60, (t) => { let j = 0; for (const T of HITS)
            j += hump(t, T, T + 140); return { y: -5 * both(part(t, WALL - 60, WALL + 120)) * (1 - both(part(t, OUT, END - 100))) - 2 * j }; }, 60); for (const p of cards(w))
            dye(w, p, 'brightness(.8)', 60, END - 40, .15, .85); }, step(t) {
            if (t >= END)
                return;
            const a = ang(t), fade = both(part(t, OUT, END - 60)), al = 1 - fade, wall = both(part(t, DRAWN, WALL + 60)) * (1 - inn(part(t, OUT - 20, END - 120), 1.5)), H = 62 * k * wall;
            const arc = (z, from, to) => { g.beginPath(); for (let i = 0; i <= 64; i++) {
                const [x, y] = pt(mix(from, to, i / 64), z);
                g.lineTo(x, y);
            } };
            g.save();
            g.lineCap = 'round';
            for (const [z, lw, c] of ([[1, 7, 'rgba(120, 200, 255, .3)'], [1, 2.4, '#eaf8ff'], [.8, 1.5, 'rgba(190, 232, 255, .85)']])) {
                g.globalAlpha = al;
                arc(z, -Math.PI / 2, a);
                g.strokeStyle = c;
                g.lineWidth = lw * k;
                g.stroke();
            }
            const spin = part(t, DRAWN, END) * .5;
            for (let i = 0; i < N; i++) {
                const b = -Math.PI / 2 + (i + .5) / N * TAU, u = part(a, b, b + .5);
                if (u <= 0)
                    continue;
                const [x, y] = pt(b + spin, .9);
                g.save();
                g.translate(x, y);
                g.scale(1, sq + .14);
                g.rotate(b + spin + Math.PI / 2);
                g.globalAlpha = al * u;
                carve(g, SIGNS[1 + i % 6], 6.4 * k, 1, [[4.4, 'rgba(20, 40, 80, .6)'], [2, wall > 0 ? '#ffe9a8' : '#cfeeff']]);
                g.restore();
            }
            g.restore();
            lit(t >= DRAWN, () => { for (let i = 0; i < 30; i++) {
                const [x, y] = pt(i / 30 * TAU);
                F.spark(x, y, rnd(-20, 20), rnd(-220, -60), 'mana', { fall: 0, life: rnd(.3, .6) });
            } shove(S, { x: cx, y: cy }, { push: 6, far: 170, list: rest(w) }); });
            if (H > 1) {
                for (const [s0, s1, c] of ([[Math.PI, TAU, lo], [0, Math.PI, g]])) {
                    const l = c.createLinearGradient(0, cy - H * 1.4, 0, cy + R * sq);
                    l.addColorStop(0, 'rgba(170, 224, 255, 0)');
                    l.addColorStop(1, `rgba(150, 214, 255, ${c === lo ? .34 : .42})`);
                    c.beginPath();
                    for (let i = 0; i <= 36; i++) {
                        const [x, y] = pt(mix(s0, s1, i / 36));
                        c.lineTo(x, y);
                    }
                    for (let i = 36; i >= 0; i--) {
                        const [x, y] = pt(mix(s0, s1, i / 36));
                        c.lineTo(x, y - H);
                    }
                    c.closePath();
                    c.fillStyle = l;
                    c.fill();
                    c.strokeStyle = `rgba(230, 247, 255, ${c === lo ? .4 : .7})`;
                    c.lineWidth = 1.5;
                    c.beginPath();
                    for (let i = 0; i <= 36; i++) {
                        const [x, y] = pt(mix(s0, s1, i / 36));
                        c.lineTo(x, y - H);
                    }
                    c.stroke();
                }
                for (let i = 0; i < 10; i++) {
                    const b = i / 10 * TAU + t / 900, [x, y] = pt(b);
                    g.strokeStyle = `rgba(220, 244, 255, ${.2 + .2 * Math.sin(b)})`;
                    g.lineWidth = 1.4;
                    g.beginPath();
                    g.moveTo(x, y);
                    g.lineTo(x, y - H);
                    g.stroke();
                }
            }
            if (t < DRAWN + 220) {
                const u = both(part(t, 20, SET)), o1 = inn(part(t, DRAWN + 20, DRAWN + 210), 1.6), ca = Math.atan2(Math.sin(a) * sq, Math.cos(a)), r1 = Math.hypot(Math.cos(a), Math.sin(a) * sq) * R;
                g.save();
                g.globalAlpha = u * (1 - o1);
                at(g, cx, cy - (1 - u) * 50 * k - o1 * 60 * k, ca, 1, 1, () => compass(g, r1, 74 * k, -Math.PI / 2 - ca));
                g.restore();
                if (t > SET && t < DRAWN) {
                    const [x, y] = pt(a);
                    F.light(g, x, y, 20 * k, .8, '210, 240, 255');
                    if (often(.8))
                        F.spark(x, y, rnd(-90, 90), rnd(-110, 30), 'mana', { life: rnd(.15, .35) });
                }
            }
            if (t > WALL - 60 && t < OUT + 30) {
                const f = fiend(t), y = cy + 14 * k;
                if (Math.abs(f.x - paw) > 17 * k) {
                    const go1 = Math.sign(f.x - paw);
                    paw = f.x;
                    foot = -foot;
                    tracks.push({ x: f.x, y: y + foot * 7 * k, a: go1 * Math.PI / 2, T: t });
                    F.puff('fire', f.x, y, rnd(-20, 20), rnd(-50, -10), 3 * k, 9 * k, .35, { a: .7, add: true });
                }
                if (often(1.4))
                    F.puff(f.hurt > 0 ? 'fire' : 'necro', f.x + rnd(-9, 9) * k, y - rnd(0, 34) * k, side * rnd(-20, 60), rnd(-50, 0), 4 * k, rnd(10, 18) * k, rnd(.25, .45), { a: .55 });
            }
            for (const m of tracks)
                dent(g, 'claw', m.x, m.y, 11 * k, m.a, part(t, m.T, m.T + 40) * (1 - part(t, m.T + 420, m.T + 800)), '255, 110, 60');
            for (const [i, T] of HITS.entries()) {
                const q = part(t, T - 20, T + 60) * (1 - part(t, T + 260, T + 620)) * wall;
                if (q <= 0)
                    continue;
                g.save();
                g.translate(cx + side * R * .97, cy - H * .42);
                g.rotate(side * (i ? .5 : -.4));
                g.globalAlpha = q;
                g.lineCap = 'round';
                for (const j of [-1, 0, 1])
                    for (const [W, c] of ([[5, 'rgba(120, 30, 14, .7)'], [2, '#ffd0a0']])) {
                        g.beginPath();
                        g.moveTo(j * 9 * k - 3 * k, -19 * k);
                        g.quadraticCurveTo(j * 9 * k + 4 * k, 0, j * 9 * k - 1 * k, 19 * k);
                        g.strokeStyle = c;
                        g.lineWidth = W * k;
                        g.stroke();
                    }
                g.restore();
            }
            for (const [i, T] of HITS.entries()) {
                bang[i](t >= T, () => { const x = cx + side * R, y = cy - 4 * k; for (let j = 0; j < 18; j++)
                    F.spark(x, y, side * rnd(40, 240), rnd(-170, 110), 'mana'); });
            }
        } };
});
export const meldIntoStone = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, GROW = 420, IN = 470, SHUT = 860, BEAT = [1060, 1380], CRUMBLE = 1620, END = 2140, W = Math.min(v.w - 8, me.w + 34 * k), H = Math.min(me.h + 66 * k, v.h * .6), base = Math.min(v.t + v.h - 6, Math.max(me.t + me.h + 14 * k, v.t + H + 8)), cx = Math.max(v.l + W / 2 + 4, Math.min(v.l + v.w - W / 2 - 4, me.x)), top = base - H, seal = once(), beat = BEAT.map(() => once()), fall = once(), my = me.y - (top + H / 2), mx = me.x - cx;
    const shape = Array.from({ length: 26 }, (_, i) => { const a = i / 26 * TAU, c = Math.cos(a), s = Math.sin(a), n = .5, z = 1 + (hash(i * 3) - .5) * .1; return ([Math.sign(c) * Math.abs(c) ** n * W / 2 * z * (s < 0 ? .92 : 1), Math.sign(s) * Math.abs(s) ** n * H / 2 * (s > 0 ? 1 : z)]); });
    const rock = pic(W * 1.5, H * 1.5, (c) => { c.scale(1.5, 1.5); c.translate(W / 2, H / 2); poly(c, shape, true); const l = c.createLinearGradient(-W * .3, -H / 2, W * .3, H / 2); l.addColorStop(0, '#b9b4b0'); l.addColorStop(.45, '#858085'); l.addColorStop(1, '#4b4752'); ink(c, l, 3); c.save(); c.clip(); for (let i = 0; i < 620; i++) {
        c.fillStyle = ['rgba(255, 250, 240, .35)', 'rgba(38, 32, 46, .4)', 'rgba(206, 170, 160, .4)'][i % 3];
        const s = 1 + 3 * hash(i + 3);
        c.fillRect((hash(i) - .5) * W, (hash(i + 700) - .5) * H, s, s * .8);
    } for (let i = 0; i < 7; i++) {
        const y = mix(-H / 2, H / 2, (i + .6) / 7), a = Array.from({ length: 9 }, (_, j) => ([mix(-W / 2, W / 2, j / 8), y + (hash(i * 9 + j) - .5) * 16]));
        line(c, a, [[2.4, 'rgba(40, 34, 48, .35)']]);
        line(c, a.map(([x, Y]) => ([x, Y + 2])), [[1.2, 'rgba(255, 250, 240, .22)']]);
    } c.restore(); });
    return { ms: END - 60, begin() {
            go(w, me, IN - 40, END - 40, (t) => { const u = both(part(t, IN - 40, SHUT)) * (1 - both(part(t, CRUMBLE, CRUMBLE + 260))); return { sx: 1 - .1 * u, sy: 1 - .16 * u, y: 3 * u + 5 * hump(t, CRUMBLE + 120, CRUMBLE + 330) }; }, 60);
            dye(w, me, 'grayscale(1) brightness(.6) contrast(1.1)', IN, CRUMBLE + 400, .3, .68);
            for (const p of near(w, me).slice(0, 5)) {
                const dx = Math.sign(p.x - me.x) || 1;
                go(w, p, 60, END - 60, (t) => { const u = both(part(t, 100, GROW)) * (1 - both(part(t, CRUMBLE + 60, END - 80))); return { x: dx * 7 * k * u + Math.sin(t / 14) * 1.2 * hump(t, 60, GROW + 60), y: Math.sign(p.y - me.y) * 4 * u }; }, 50);
            }
        }, step(t) {
            if (t >= END)
                return;
            const up = out(part(t, 40, GROW), 1.6), hole = 1 - both(part(t, SHUT - 230, SHUT)), j = t < GROW ? Math.sin(t / 12) * 1.6 : 0, gone = part(t, CRUMBLE, CRUMBLE + 330);
            if (gone < 1) {
                const paint = () => {
                    g.save();
                    g.beginPath();
                    g.rect(v.l - 20, top - 40, v.w + 40, base - top + 40);
                    g.clip();
                    g.translate(cx + j, top + H / 2 + (1 - up) * H);
                    let th = 0;
                    for (const T of BEAT)
                        th += hump(t, T, T + 90) + .6 * hump(t, T + 120, T + 210);
                    g.scale(1 + .02 * th, 1 + .025 * th);
                    g.beginPath();
                    g.rect(-W, -H, W * 2, H * 2);
                    if (hole > .01) {
                        const w2 = (me.w + 6) * mix(.2, 1, hole), h2 = (me.h + 6) * hole;
                        g.roundRect(mx - w2 / 2, my - (1 - up) * H - h2 / 2, w2, h2, 10);
                    }
                    g.clip('evenodd');
                    g.drawImage(rock, -W / 2, -H / 2, W, H);
                    g.restore();
                };
                if (gone <= 0)
                    paint();
                else
                    for (let c = 0; c < 5; c++)
                        for (let r = 0; r < 3; r++) {
                            const s = hash(c * 5 + r), u = inn(part(gone, s * .3, .7 + s * .3), 1.7), x0 = cx - W / 2 - 4 + c * (W + 8) / 5, y0 = top - 4 + r * (H + 8) / 3, w1 = (W + 8) / 5, h1 = (H + 8) / 3;
                            if (u >= 1)
                                continue;
                            g.save();
                            g.translate(x0 + w1 / 2, y0 + h1 / 2 + (H * .5 + 30) * u);
                            g.rotate((s - .5) * 1.6 * u);
                            g.scale(1 - .55 * u, 1 - .55 * u);
                            g.beginPath();
                            g.rect(-w1 / 2, -h1 / 2, w1, h1);
                            g.clip();
                            g.drawImage(rock, -(x0 + w1 / 2 - cx + W / 2), -(y0 + h1 / 2 - top), W, H);
                            g.restore();
                        }
                if (hole > .01 && t > GROW - 120) {
                    const w2 = (me.w + 6) * mix(.2, 1, hole), h2 = (me.h + 6) * hole;
                    g.beginPath();
                    g.roundRect(me.x - w2 / 2, me.y - h2 / 2, w2, h2, 10);
                    g.strokeStyle = 'rgba(20, 16, 26, .85)';
                    g.lineWidth = 4;
                    g.stroke();
                    g.strokeStyle = 'rgba(230, 224, 214, .55)';
                    g.lineWidth = 1.4;
                    g.stroke();
                }
            }
            if (t < GROW && often(1))
                dust(w, cx, base, W * .5, 2);
            seal(t >= SHUT, () => { for (let i = 0; i < 16; i++)
                F.shard(me.x + rnd(-.3, .3) * me.w, me.y + rnd(-8, 8), rnd(-120, 120), rnd(-120, 20), rnd(1.2, 3) * k, ['#d8d2ca', '#6a6470']); shove(S, me, { push: 5, far: 130, list: rest(w) }); });
            for (const [i, T] of BEAT.entries()) {
                beat[i](t >= T, () => { for (let n = 0; n < 6; n++)
                    F.puff('dust', cx + rnd(-.5, .5) * W, base, rnd(-20, 20), rnd(-16, 0), 3 * k, rnd(8, 12) * k, .35, { a: .5 }); });
                const h = hump(t, T, T + 130) + .7 * hump(t, T + 120, T + 260);
                if (h > 0)
                    F.light(g, cx, top + H * .5, 46 * k, .55 * h, '255, 176, 96');
            }
            fall(t >= CRUMBLE + 60, () => { dust(w, cx, base, W * .5, 14); for (let i = 0; i < 22; i++)
                F.shard(cx + rnd(-.5, .5) * W, top + rnd(0, 1) * H, rnd(-140, 140), rnd(-60, 60), rnd(1.6, 5) * k, ['#c9c4be', '#6a6470', '#f2eee8'], { life: rnd(.4, .8) }); });
            void lo;
        } };
});
export const linkedGlyphs = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, p = other(w, 190), solo = p.el === me.el, BURN = 640, DROP = 880, PING = 960, ANSWER = 1240, BACK = 1560, END = 1980, sg = SIGNS[1], sm = SIGNS[2], r = Math.min(me.h, p.h) * .34, burnt = once(), hit = once(), ans = once(), wire = road([[p.x, p.y], [mix(p.x, me.x, .3), mix(p.y, me.y, .2) - 24 * k], [mix(p.x, me.x, .7), mix(p.y, me.y, .8) - 24 * k], [me.x, me.y]]), peb = 5 * k;
    const nod = (t, T) => ({ y: t < T ? 0 : 8 * Math.exp(-(t - T) / 110) * Math.cos((t - T) / 34), sy: t < T ? 1 : 1 - .1 * Math.exp(-(t - T) / 90) });
    const pair = solo ? ([[me, sg, DROP]]) : ([[me, sm, ANSWER], [p, sg, DROP]]);
    return { ms: END - 60, begin() { for (const [n, , T] of pair) {
            go(w, n, 60, END - 100, (t) => (t < T ? { x: Math.sin(t / 12) * .9 * part(t, 60, 160) * (1 - part(t, BURN - 60, BURN)) } : { y: -(nod(t, T).y) * (n.el === me.el && !solo ? 1.5 : -1), sy: nod(t, T).sy }), 90);
            dye(w, n, 'brightness(.8)', 40, BURN + 200, .2, .7);
        } }, step(t) {
            if (t >= END)
                return;
            const q = both(part(t, 80, BURN)), fade = 1 - both(part(t, BACK + 60, END - 60)), run = part(t, PING, ANSWER);
            for (const [n, s, T] of pair) {
                const b = nod(t, T), flash = t < T ? 0 : Math.exp(-(t - T) / 190), hot = 1 - part(t, BURN, BURN + 260);
                on(g, n, { y: t < T ? 0 : (n.el === me.el && !solo ? -1.5 : 1) * b.y, sy: b.sy }, () => { g.globalAlpha = fade; g.beginPath(); g.arc(0, 0, r * 1.36, -Math.PI / 2, -Math.PI / 2 + TAU * q * (n.el === me.el ? -1 : 1), n.el === me.el); for (const [lw, c] of ([[4.6, 'rgba(24, 12, 8, .8)'], [2, hot > .3 ? '#ffb45c' : '#8fe0ff']])) {
                    g.strokeStyle = c;
                    g.lineWidth = lw * Math.min(1, k);
                    g.stroke();
                } const e = carve(g, s, r * .84, q, [[5.4, 'rgba(24, 12, 8, .85)'], [2.6, hot > .3 ? '#ffd08a' : '#c8f1ff']]); if (q < 1) {
                    F.light(g, e[0], e[1], 15 * k, .95, '255, 190, 100');
                } if (flash > .02) {
                    g.globalAlpha = fade * flash;
                    carve(g, s, r * .84, 1, [[11, 'rgba(120, 214, 255, .5)'], [4.4, '#ffffff']]);
                    g.globalAlpha = 1;
                } });
                if (q > 0 && q < 1 && often(.9))
                    F.puff('dust', n.x + rnd(-r, r), n.y + rnd(-r, r) * .7, rnd(-8, 8), rnd(-60, -20), 2.6 * k, rnd(7, 11) * k, rnd(.3, .5), { a: .4 });
                F.light(lo, n.x, n.y, n.w * .62, .6 * flash * fade, '120, 214, 255');
            }
            burnt(t >= BURN, () => { for (const [n] of pair)
                for (let i = 0; i < 12; i++)
                    F.spark(n.x + rnd(-r, r), n.y + rnd(-r, r), rnd(-90, 90), rnd(-120, 0), 'fire', { life: rnd(.2, .45) }); });
            const f = part(t, BURN + 40, DROP), T = pair[pair.length - 1][0];
            if (f > 0 && t < BACK) {
                const u = part(t, DROP, DROP + 300), x = T.x + (t > DROP ? 26 * k * u : 0), y = mix(v.t - 20, T.y - peb, inn(f)) - (t > DROP ? Math.abs(Math.sin(u * Math.PI * 1.5)) * 22 * k * (1 - u) : 0), a = 1 - part(t, BACK - 160, BACK);
                at(g, x, y, t / 90 * (1 - u * .9), a, a, () => { poly(g, [[-peb, -peb * .3], [-peb * .2, -peb], [peb, -peb * .5], [peb * .8, peb * .7], [-peb * .5, peb]], true); ink(g, '#c9b89c', 1.5); });
            }
            hit(t >= DROP, () => { for (let i = 0; i < 14; i++)
                F.spark(T.x, T.y, rnd(-150, 150), rnd(-150, 60), 'mana'); shove(S, T, { push: 4, far: 80, list: rest(w, T) }); });
            if (!solo && run > 0 && run < 1) {
                const pts = Array.from({ length: 11 }, (_, i) => wire(Math.max(0, both(run) - .22 + i * .022)));
                line(g, pts, [[9 * k, 'rgba(110, 206, 255, .3)'], [3.2 * k, '#eafaff']]);
                const [x, y] = pts[10];
                F.light(g, x, y, 26 * k, .8, '150, 226, 255');
                if (often(1))
                    F.spark(x, y, rnd(-50, 50), rnd(-50, 50), 'mana');
            }
            if (!solo)
                ans(t >= ANSWER, () => { shove(S, me, { push: 6, far: 110, list: rest(w, p) }); for (let i = 0; i < 20; i++)
                    F.spark(me.x + rnd(-r, r), me.y, rnd(-150, 150), rnd(-200, 0), 'mana'); });
        } };
});
export const phantomSteed = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, s = Math.min(80 * k, 92, v.h * .2), dir = me.x <= v.x ? 1 : -1, COME = 470, GO = 640, HOME = 1760, HIT = 1900, tw = me.w * .5 + s * 1.7, gone = dir > 0 ? v.l + v.w + tw - me.x : -(me.x - v.l + tw), from = dir > 0 ? v.l - tw - me.x : v.l + v.w + tw - me.x, A = Math.abs(gone), B = Math.abs(from), step = A + B, puffed = once();
    let mark = 0, side = 1;
    const trail = [];
    const run = (t) => { const u = part(t, GO, HOME), e = u < .2 ? u * u * 2.5 : u > .8 ? 1 - (1 - u) ** 2 * 2.5 : .1 + (u - .2) * (.8 / .6); return e * step; }, where = (t) => { const d = run(t); return d < A ? dir * d : dir * (d - A) + from; }, foot = Math.min(v.t + v.h - 4, me.t + me.h * .5 + s * .95);
    const seat = foot - s * 1.02 - me.y - me.h * .36;
    const speed = (t) => Math.min(part(t, GO, GO + 160), 1 - part(t, HOME - 120, HOME)), ph = (t) => (t < GO ? Math.sin(t / 200) * .2 : run(t) / (s * .62)), hop = (t) => Math.abs(Math.sin(ph(t))) * 9 * k * speed(t);
    return carry(w, HIT, { shade: .5,
        pose: (t) => { const u = both(part(t, COME - 150, COME + 60)) * (1 - inn(part(t, HOME + 20, HIT), 2)); return { x: where(t) * (t >= GO ? 1 : 0) - dir * s * .2 * u, y: seat * u - hop(t) - 7 * hump(t, COME - 150, COME + 60), up: .12 * u, r: dir * (-9 * hump(t, GO, GO + 200) + 4 * Math.sin(ph(t) * 2) * speed(t) + 6 * hump(t, HOME - 160, HOME + 60)), sx: 1 - .36 * u, sy: 1 - .36 * u }; },
        step: (t) => {
            const show = part(t, 40, COME), melt = part(t, HOME + 30, HIT + 60), x = me.x + (t >= GO ? where(t) : 0), y = foot - hop(t) * .7;
            if (t < COME)
                for (const [i, d] of [-.62, -.3, .28, .6].entries()) {
                    const u = part(t, 10 + i * 45, 80 + i * 45);
                    if (u > 0) {
                        lo.save();
                        lo.globalAlpha = u * (1 - show * .6);
                        dent(g, 'hoof', me.x + d * s, foot, 11 * k, dir * Math.PI / 2, u * (1 - melt) * (t < GO ? 1 : 0), '176, 214, 255');
                        lo.restore();
                        if (u < 1 && often(.6))
                            F.puff('moon', me.x + d * s, foot, rnd(-30, 30), rnd(-20, 0), 3 * k, 10 * k, .3, { a: .6 });
                    }
                }
            F.light(lo, x, y - s * .8, s * 1.7, .34 * show * (1 - melt), '150, 190, 255');
            if (melt < 1 && show > .3)
                for (let i = times(3.4 * show); i--;) {
                    const u = rnd(-1, 1);
                    F.puff('moon', x + u * s * .75, foot - hop(t) - s * rnd(.62, .98) + Math.abs(u) * 8 * k, -dir * rnd(10, 60) - (t > GO ? dir * 90 * speed(t) : 0), rnd(-16, 12), 6 * k, rnd(14, 24) * k, rnd(.28, .46), { a: .5 });
                }
            for (const m of trail)
                dent(g, 'hoof', m.x, foot, 11 * k, dir * Math.PI / 2, part(t, m.T, m.T + 30) * (1 - part(t, m.T + 500, m.T + 900)), '176, 214, 255');
            const d = run(t);
            if (t > GO && d > mark && t < HOME) {
                mark = d + s * .62;
                side = -side;
                trail.push({ x: x + side * s * .3, T: t });
                for (let i = 0; i < 4; i++)
                    F.puff('moon', x - dir * s * .5, foot, -dir * rnd(20, 150), rnd(-50, -6), 4 * k, rnd(11, 18) * k, rnd(.3, .5), { a: .6 });
                for (let i = 0; i < 4; i++)
                    F.spark(x + dir * s * .4, foot, -dir * rnd(10, 140), rnd(-120, -10), 'ice');
                for (const p of cards(w))
                    if (Math.abs(p.x - x) < p.w * .5 && Math.abs(p.y - foot) < 80 * k)
                        tug(S, p.el, dir * 2, 4, 170);
            }
            if (t > GO && often(1.3))
                F.puff('moon', x - dir * s * rnd(.4, 1.4), foot - s * rnd(.5, 1.2), -dir * rnd(20, 80), rnd(-20, 10), 4 * k, rnd(10, 18) * k, rnd(.25, .45), { a: .45 });
            puffed(t > HOME + 40, () => { for (let i = 0; i < 20; i++)
                F.puff('moon', x + rnd(-1, 1) * s, foot - rnd(0, 1.3) * s, rnd(-50, 50), rnd(-70, -10), 6 * k, rnd(16, 26) * k, rnd(.35, .6), { a: .6 }); });
        },
        land: () => { dust(w, me.x, me.t + me.h, me.w * .5, 8); press(S, me.el, .5); },
    });
});
export const galdersTower = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, room = me.t + me.h - v.t - 8, H = Math.min(210 * k, Math.max(room, 110 * k)), foot = Math.min(v.t + v.h - 6, Math.max(me.t + me.h, v.t + H + 8)), roof = H * .24, N = Math.max(3, Math.min(6, Math.round((H - roof) / (30 * k)))), h = (H - roof) / N, W = Math.min(me.w * .8, 104 * k), STEP = 105, BUILT = 200 + N * STEP, LIT = BUILT + 200, DOWN = 1500, END = 2060, thud = Array.from({ length: N + 1 }, () => once()), packed = once();
    const slot = (i, t) => { const T = 120 + i * STEP, f = inn(part(t, T - 90, T + 60), 1.8), pack = both(part(t, DOWN + (N - i) * 26, DOWN + 240 + (N - i) * 26)); return { y: mix(v.t - 60 * k, foot - i * h, f) + i * h * pack, T: T + 60, f, sq: 1 + .16 * -hump(t, T + 60, T + 150), pack }; };
    return { ms: END - 60, begin() {
            go(w, me, 100, END - 60, (t) => { let y = 0; for (let i = 0; i <= N; i++)
                y += 3.4 * hump(t, 180 + i * STEP, 270 + i * STEP); return { y: y + 4 * part(t, 180, BUILT) * (1 - part(t, DOWN + 260, END - 80)), sy: 1 - .012 * y }; }, 110);
            for (const p of near(w, me).slice(0, 5))
                go(w, p, 170, BUILT + 160, (t) => { let y = 0; for (let i = 0; i <= N; i++)
                    y += 1.6 * hump(t, 185 + i * STEP, 260 + i * STEP); return { y }; }, 60);
        }, step(t) {
            if (t >= END)
                return;
            const out1 = part(t, END - 230, END - 70), scale = 1 - inn(out1, 1.5);
            if (scale <= 0)
                return;
            g.save();
            g.beginPath();
            g.rect(v.l - 20, v.t - 160, v.w + 40, foot - v.t + 160);
            g.clip();
            g.translate(me.x, foot);
            g.scale(scale, scale);
            g.translate(0, -foot);
            for (let i = 0; i < N; i++) {
                const s = slot(i, t);
                if (s.f <= 0)
                    continue;
                const w1 = W * (1 - i * .035);
                at(g, 0, s.y, 0, 1 / Math.max(.8, s.sq), s.sq, () => storey(g, w1, h, i, i % 2 || N < 4 ? both(part(t, LIT + i * 70, LIT + 90 + i * 70)) * (1 - part(t, DOWN - 60, DOWN + 40)) : -1));
                thud[i](t >= s.T, () => { dust(w, me.x, s.y, w1 * .6, 5); for (let j = 0; j < 5; j++)
                    F.shard(me.x + rnd(-.5, .5) * w1, s.y, rnd(-120, 120), rnd(-60, 0), rnd(1, 2.6) * k, ['#cfc4b2', '#5f5863'], { life: .5 }); });
            }
            const r = slot(N, t), sway = Math.sin(t / 90);
            if (r.f > 0)
                at(g, 0, r.y, 0, 1, r.sq, () => { const w1 = W * .62; for (let i = 0; i < 5; i++) {
                    g.beginPath();
                    g.rect(-w1 * .9 + i * w1 * .4, -h * .2, w1 * .22, h * .2);
                    ink(g, '#8f8590', 1.3);
                } poly(g, [[-w1 * .82, 0], [0, -roof], [w1 * .82, 0]], true); const l = g.createLinearGradient(-w1, 0, w1, 0); l.addColorStop(0, '#6fa0e0'); l.addColorStop(1, '#2f4a8c'); ink(g, l, 1.7); g.strokeStyle = 'rgba(20, 30, 60, .45)'; g.lineWidth = 1.1; for (const y of [.25, .5, .72]) {
                    g.beginPath();
                    g.moveTo(-w1 * .82 * (1 - y), -roof * y);
                    g.quadraticCurveTo(0, -roof * y + 5, w1 * .82 * (1 - y), -roof * y);
                    g.stroke();
                } line(g, [[0, -roof], [0, -roof * 1.5]], [[3, '#17141f'], [1.4, '#d8c08a']]); const f = part(t, BUILT + 60, BUILT + 200) * (1 - part(t, DOWN, DOWN + 90)); if (f > 0) {
                    g.beginPath();
                    g.moveTo(0, -roof * 1.5);
                    g.quadraticCurveTo(12 * k * f, -roof * 1.5 - 4 * sway, 24 * k * f, -roof * 1.44 + 3 * sway);
                    g.lineTo(18 * k * f, -roof * 1.36 + 2 * sway);
                    g.lineTo(25 * k * f, -roof * 1.28 + 3 * sway);
                    g.quadraticCurveTo(12 * k * f, -roof * 1.26 - 3 * sway, 0, -roof * 1.22);
                    g.closePath();
                    ink(g, '#e0483c', 1.4);
                } });
            thud[N](t >= r.T, () => { dust(w, me.x, r.y, W * .5, 6); shove(S, me, { push: 6, far: 160, list: rest(w) }); });
            g.restore();
            const lamp = part(t, LIT, LIT + 300) * (1 - part(t, DOWN - 60, DOWN + 40));
            F.light(lo, me.x, foot - H * .5, H * .7, .3 * lamp, '255, 206, 120');
            packed(t >= END - 90, () => { dust(w, me.x, foot, W * .6, 8); for (let i = 0; i < 12; i++)
                F.spark(me.x, foot - 10, rnd(-120, 120), rnd(-140, 0), 'gold'); });
        } };
});
export const tinyServant = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, s = 40 * k, WAKE = 260, STAND = 540, SALUTE = 860, WALK = 980, FIX = 1400, BACK = 1560, HOME = 1980, END = 2280, y0 = me.t + 5, all = near(w, me).filter((p) => Math.abs(p.t - me.t) < 90 * k), p = all[0] || near(w, me)[0], fixed = once(), up = once(), px = p ? p.x - Math.sign(p.x - me.x || 1) * p.w * .36 : me.x, py = p ? p.t + 5 : y0;
    const place = (t) => { const a = both(part(t, WALK, FIX - 60)), b = both(part(t, BACK, HOME)), q = a * (1 - b); return { q, x: mix(me.x, px, q), y: mix(y0, py, q) - Math.sin(q * Math.PI) * 26 * k * (Math.abs(py - y0) > 20 ? 1 : .35), walking: (a > 0 && a < 1) || (b > 0 && b < 1), dir: b > 0 ? -Math.sign(px - me.x || 1) : Math.sign(px - me.x || 1) }; };
    return { ms: END - 60, begin() {
            go(w, me, 0, STAND + 100, (t) => ({ y: 5 * hump(t, 60, 190) - 3 * hump(t, WAKE + 40, STAND), r: Math.sin(t / 26) * 1.2 * hump(t, WAKE, STAND) }), 24);
            if (p)
                go(w, p, 120, END - 200, (t) => { const c = both(part(t, 120, 420)), f = out(part(t, FIX, FIX + 130), 1.8); return { r: 5 * c * (1 - f) - 1.6 * hump(t, FIX + 110, FIX + 230), y: 3 * c * (1 - f) }; }, 60);
        }, step(t) {
            if (t >= END)
                return;
            const n = place(t), legs = 1 - (1 - part(t, WAKE, STAND)) ** 3 * Math.cos(part(t, WAKE, STAND) * 5), z = out(part(t, 20, 170), 1.7), off = inn(part(t, HOME + 60, END - 40), 1.6), push = hump(t, FIX - 60, FIX + 130), wave = both(part(t, STAND + 40, STAND + 130)) * (1 - both(part(t, SALUTE, SALUTE + 100))) + both(part(t, HOME, HOME + 90)) * (1 - off), blink = hump(t, 640, 720) + hump(t, 1700, 1770), ph = n.walking ? t / 34 : 0;
            const fall = t < 170 ? -(1 - z) * 90 * k : 0, hop = n.walking ? Math.abs(Math.sin(ph)) * 4 * k : 0;
            if (off < 1) {
                F.light(lo, n.x, n.y - s * .4, s * 1.5, .3 * part(t, WAKE, STAND) * (1 - off), '255, 214, 130');
                at(g, n.x + push * Math.sign(px - me.x || 1) * 5 * k, n.y + fall - hop, push * Math.sign(px - me.x || 1) * .3 + (n.walking ? Math.sin(ph) * .08 : 0), 1, (1 - off * .3) * (1 - .14 * hump(t, 165, 260)), () => mug(g, s, Math.min(1.08, legs) * (1 - off), ph, Math.min(1, wave), n.walking ? n.dir : t > FIX - 80 && t < BACK ? Math.sign(px - me.x || 1) : 0, Math.min(1, blink + off * 2)));
            }
            up(t >= WAKE, () => { for (let i = 0; i < 14; i++)
                F.spark(me.x + rnd(-.5, .5) * s, y0 - rnd(0, s), rnd(-80, 80), rnd(-130, 0), 'gold', { fall: 100 }); });
            if (n.walking && often(.16)) {
                F.dot('d', n.x, n.y - s * 1.3, rnd(-60, 60), rnd(-90, -40), { c: ['#fffaf0', '#e8c890'], r: rnd(1, 2) * k, fall: 600, life: .4 });
            }
            if (p)
                fixed(t >= FIX, () => { dust(w, px, py + p.h, p.w * .2, 4); for (let i = 0; i < 7; i++)
                    F.spark(px, py, rnd(-90, 90), rnd(-120, 0), 'gold'); });
            if (off > .5 && off < .56)
                for (let i = 0; i < 10; i++)
                    F.spark(n.x + rnd(-.4, .4) * s, n.y - rnd(0, 1) * s, rnd(-40, 40), rnd(-60, 0), 'gold', { life: .3 });
            void v;
        } };
});
export const createFood = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, OPEN = 430, FALL = 480, EAT = 1040, DONE = 1720, END = 2140, p = other(w, 110), W = Math.min(v.w * .72, 240 * k), Hh = 74 * k, cx = Math.max(v.l + W / 2 + 6, Math.min(v.l + v.w - W / 2 - 6, mix(me.x, p.x, .5))), cy = Math.max(v.t + Hh, Math.min(v.t + v.h - Hh * .7, mix(me.y, p.y, .5))), sx = cx > v.x ? 1 : -1;
    const items = [0, 3, 1, 2, 1].map((kind, i) => ({ kind, x: (i - 2) * W * .185, y: (i % 2 ? .1 : .24) * Hh, s: [30, 20, 26, 26, 19][i] * k, T: FALL + i * 95, eat: EAT + ((i * 2) % 5) * 95 })), thud = items.map(() => once()), guests = near(w, { x: cx, y: cy }).slice(0, 3), bites = items.map(() => ({ n: 0 }));
    if (!guests.length && card(me))
        guests.push(me);
    const cloth = (t) => { const f = out(part(t, 20, OPEN), 1.7), off = inn(part(t, DONE + 60, END - 50), 1.8), wave = (1 - f) * 26 * k + 4 * k * Math.exp(-Math.max(0, t - OPEN) / 200) * Math.sin(t / 40); return (a, b) => { const x0 = (a - .5) * W, y0 = (b - .5) * Hh, late = clampA(f * 1.5 - (sx > 0 ? 1 - a : a) * .5), X = mix(sx * (v.w * .7), x0, late), Y = y0 - Math.sin(a * 9 + t / 60) * wave - (1 - late) * 60 * k; return [cx + X + sx * off * v.w * 1.15, cy + Y + Math.sin(a * 11 + t / 45) * 12 * k * off + Math.sin(a * 15) * 1.6 * k * b]; }; };
    return { ms: END - 60, begin() {
            press(S, me.el, .6);
            for (const [i, n] of guests.entries()) {
                const dx = Math.max(-14 * k, Math.min(14 * k, (cx - n.x) * .14)), dy = Math.max(-11 * k, Math.min(11 * k, (cy - n.y) * .14)), T = EAT - 160 + i * 60;
                go(w, n, T, DONE + 260, (t) => { const z = both(part(t, T, T + 150)) * (1 - both(part(t, DONE, DONE + 240))), c = Math.max(0, Math.sin((t - T) / 62 + i)) * (t < DONE ? 1 : 0); return { x: dx * z * (.75 + .25 * c), y: dy * z * (.75 + .25 * c), sx: 1 + .02 * c * z, sy: 1 - .06 * c * z }; }, 80);
                dye(w, n, 'brightness(1.15) sepia(.25) saturate(1.3)', DONE - 120, END, .3, .5);
            }
        }, step(t) {
            if (t >= END)
                return;
            const f = cloth(t), on1 = part(t, OPEN - 60, OPEN + 40) * (1 - part(t, DONE + 40, DONE + 120));
            F.light(lo, cx, cy, W * .6, .26 * on1, '255, 226, 170');
            fabric(g, f, 8, ['#c9b8a4', '#f7efe2', '#ffffff'], 4);
            g.save();
            g.lineJoin = 'round';
            for (const [b, lw] of [[.9, 6], [.1, 6], [.78, 1.6], [.22, 1.6]]) {
                poly(g, Array.from({ length: 25 }, (_, i) => f(i / 24, b)));
                g.strokeStyle = 'rgba(206, 62, 54, .85)';
                g.lineWidth = lw * Math.min(1, k);
                g.stroke();
            }
            for (const a of [.04, .96]) {
                poly(g, Array.from({ length: 6 }, (_, i) => f(a, i / 5)));
                g.strokeStyle = 'rgba(206, 62, 54, .85)';
                g.lineWidth = 6 * Math.min(1, k);
                g.stroke();
            }
            g.restore();
            for (const [i, n] of items.entries()) {
                const q = inn(part(t, n.T - 190, n.T), 1.9);
                if (q <= 0)
                    continue;
                const left = 1 - part(t, n.eat, n.eat + 380), sq = hump(t, n.T, n.T + 110), y = cy + n.y - (1 - q) * (cy - v.t + 80 * k);
                if (left <= .02)
                    continue;
                if (q >= 1) {
                    g.fillStyle = 'rgba(120, 90, 70, .24)';
                    g.beginPath();
                    g.ellipse(cx + n.x, cy + n.y, n.s * .7, n.s * .13, 0, 0, TAU);
                    g.fill();
                }
                at(g, cx + n.x, y, (1 - q) * (i % 2 ? 1 : -1) * .7, 1 + .16 * sq, 1 - .18 * sq, () => food(g, n.kind, n.s, left >= 1 ? 1 : Math.ceil(left * 4) / 4));
                thud[i](t >= n.T, () => { for (let j = 0; j < 5; j++)
                    F.dot('d', cx + n.x, cy + n.y, rnd(-90, 90), rnd(-110, -20), { c: ['#ffe9bd', '#c98f4e'], r: rnd(.8, 1.7) * k, fall: 600, life: .35 }); for (const m of guests)
                    if (Math.hypot(m.x - cx - n.x, m.y - cy) < 150 * k && t < EAT - 200)
                        tug(S, m.el, 0, 2.4, 140); });
                const b = Math.ceil(left * 4);
                if (left < 1 && b !== bites[i].n) {
                    bites[i].n = b;
                    for (let j = 0; j < 7; j++)
                        F.dot('d', cx + n.x + n.s * .3, cy + n.y - n.s * .35, rnd(-100, 100), rnd(-130, -20), { c: n.kind === 3 ? ['#d8f4ff', '#6fb4dc'] : n.kind === 1 ? ['#fff0d8', '#d8423a'] : ['#ffe9bd', '#b9783a'], r: rnd(.9, 2) * k, fall: 620, life: rnd(.25, .45) });
                }
            }
        } };
});
const clampA = (x) => Math.max(0, Math.min(1, x));
