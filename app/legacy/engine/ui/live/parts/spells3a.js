// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells3a.js
import { part, mix, inn, out, both, rnd, clamp, press, shove } from '../kit.js';
import { tug } from '../holds/world.js';
import { foe } from '../holds/first.js';
import { jag } from '../../roll-fx/draw.js';
import { often, timed, times } from './circle1-draw.js';
import { at, flame, hash, TAU, WILD } from './druid-draw.js';
import { line, wisp } from './spells2a-draw.js';
import { cards, dust, go, hump, near, on, pad, rest, tone } from './spells3a-kit.js';
import * as self from './spells3a-self.js';
import * as land from './spells3a-land.js';
import { arrowUp, blade, block, buckler, nightmare, palm, snarl, spellRing, stitch, torch, turret } from './spells3a-draw.js';
const GLASS = ['#f2fcff', '#8fc6f0', '#ffffff'];
export const dispelMagic = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 140), SEEN = 260, CATCH = 440, A = 520, B = 1320, END = 1500;
    const W = p.w + 12, H = p.h + 12, nx = Math.max(6, Math.round(W / (12.5 * Math.min(1.25, k)))), ny = Math.max(4, Math.round(H / (9.5 * Math.min(1.25, k)))), cw = W / nx, rh = H / ny, N = nx * ny, a0 = Math.atan2(p.y - me.y, p.x - me.x), ux = Math.cos(a0), uy = Math.sin(a0), side = me.x >= p.x;
    const loop = (i) => { const y = Math.min(ny - 1, Math.floor(i / nx)), x = i - y * nx, back = (y % 2 === 0) === side; return [-W / 2 + (back ? nx - x - .5 : x + .5) * cw, -H / 2 + (y + .5) * rh]; };
    const done = (t) => N * (part(t, A, B) * .85 + .15 * both(part(t, A, B))), pull = (t) => { const z = part(t, CATCH, A) * (1 - part(t, B, B + 60)); return z * (.55 + .45 * Math.abs(Math.sin((t - A) / 96))); };
    const mine = (t) => ({ x: -ux * 13 * k * pull(t), y: -uy * 9 * k * pull(t), r: (ux > 0 ? -1 : 1) * 4 * pull(t) }), his = (t) => { const z = pull(t); return { x: -ux * 4 * k * z, y: -uy * 3 * k * z, r: Math.sin(t / 48) * 1.5 * z }; };
    let popped = false;
    return { ms: END - 60, begin() {
            go(w, me, CATCH - 60, B + 170, (t) => { const m = mine(t), q = hump(t, B, B + 170); return { x: m.x - ux * 12 * q, y: m.y - uy * 8 * q, r: m.r + (ux > 0 ? -5 : 5) * q }; }, 50);
            go(w, p, CATCH - 60, B + 30, his, 50);
        }, step(t) {
            if (t >= END)
                return;
            const n = done(t), h = his(t), m = mine(t), M = ([me.x + m.x + ux * me.w * .3, me.y + m.y + uy * me.h * .3]);
            on(g, p, h, () => { g.lineCap = g.lineJoin = 'round'; for (let i = Math.floor(n); i < N; i++) {
                const [x, y] = loop(i), q = out(part(t, 20 + (side ? W / 2 - x : x + W / 2) / W * 150 + (y + H / 2) / H * 50, SEEN), 2);
                if (q <= 0)
                    continue;
                const loose = clamp(1 - (i - n) / 3), row = Math.floor(i / nx) % 2;
                at(g, x, y - rh * .35 * loose * Math.sin(t / 30 + i), 0, q, q, () => stitch(g, cw * .5, rh * .5, row ? ['#26103f', '#a77bf0', '#f1e4ff'] : ['#1c1444', '#7f83f2', '#e6ecff']));
            } });
            if (t < CATCH - 170 || t > B + 40)
                return;
            const [lx, ly] = loop(Math.min(N - 1, n)), X = p.x + (h.x || 0) + lx, Y = p.y + (h.y || 0) + ly - rh * .4, q = both(part(t, CATCH - 170, CATCH)), L = Math.hypot(M[0] - X, M[1] - Y), nn = Math.max(10, Math.round(L / 5)), sag = 26 * k * (1 - pull(t)) * Math.sin(q * Math.PI * .5), z = 2.6 * k * (1 - .6 * pull(t)), pts = ([]);
            for (let i = 0; i <= nn * q; i++) {
                const u = i / nn, e = Math.sin(u * Math.PI), s = Math.sin(u * L / 4.6 - t / 22) * z * Math.min(1, e * 3);
                pts.push([mix(X, M[0], u) - uy * s, mix(Y, M[1], u) + ux * s + sag * e]);
            }
            if (pts.length > 1)
                line(g, pts, [[5 * k, 'rgba(28, 16, 62, .75)'], [2.9 * k, '#9a86f6'], [1.1 * k, '#f4ecff']]);
            if (q >= 1 && t < B) {
                F.light(g, M[0], M[1], 26 * k, .5, '196, 170, 255');
                for (let i = times(1.6); i--;)
                    F.spark(M[0] + rnd(-4, 4), M[1] + rnd(-4, 4), -ux * rnd(-60, 160) + rnd(-90, 90), rnd(-190, 10), 'force', { life: rnd(.2, .5) });
            }
            if (!popped && t >= B) {
                popped = true;
                press(S, p.el, .5);
                for (let i = 0; i < 18; i++) {
                    const u = i / 17;
                    F.spark(mix(X, M[0], u), mix(Y, M[1], u), rnd(-90, 90), rnd(-150, 20), 'force', { life: rnd(.2, .45) });
                }
            }
        } };
});
export const counterspell = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, p = foe(w, 160), R = Math.min(58 * k, v.w * .22), cx = clamp(p.x, v.l + R * 1.1, v.l + v.w - R * 1.1), cy = clamp(p.y, v.t + R * 1.1, v.t + v.h - R * 1.1), HIT = 660, BREAK = 860, END = 1380, r = 23 * k, dir = p.x >= me.x ? 1 : -1;
    const HOT = ['rgba(120, 20, 10, .5)', '#ff7a3a', '#ffe9b4'], ICE = ['rgba(20, 60, 110, .6)', '#8fd0f6', '#ffffff'];
    const D = Math.ceil(R * 2.6), pic = pad(D, D, 2), cuts = Array.from({ length: 7 }, (_, i) => (i + (hash(i + 3) - .5) * .6) / 7 * TAU), crack = cuts.map((a) => jag(0, 0, Math.cos(a) * R * 1.08, Math.sin(a) * R * 1.08, .18, 5)), bits = cuts.map((a, i) => { const b = cuts[(i + 1) % 7] + (i === 6 ? TAU : 0), m = (a + b) / 2; return { a, b, m, vx: Math.cos(m) * rnd(70, 150) * k, vy: Math.sin(m) * rnd(60, 120) * k - 130 * k, spin: rnd(-3, 3) }; });
    let hit = false, gone = false, shot = false;
    const ball = (t) => { const q = out(part(t, 240, HIT), 1.6); return R * .4 * q * (1 + .05 * Math.sin(t / 26)); };
    return { ms: END - 60, begin() { go(w, me, 330, 660, (t) => ({ x: dir * 12 * k * hump(t, 380, 560) - dir * 6 * hump(t, 330, 420), r: dir * 5 * hump(t, 380, 560) }), 20); S.move(p.el, [{ transform: 'none' }, { transform: 'translateY(-4px) scale(1.03)', offset: .3 }, { transform: 'translateY(-5px) scale(1.04)' }], { duration: HIT, easing: 'ease-out' }); }, step(t) {
            if (t >= END)
                return;
            const cold = part(t, HIT, HIT + 90), sx = me.x + dir * me.w * .3;
            if (t < BREAK) {
                F.light(lo, cx, cy, R * 1.7, .42 * part(t, 60, 400) * (1 - cold * .7), '255, 120, 50');
                at(g, cx, cy, 0, 1, 1, () => { g.globalAlpha = 1 - cold; if (cold < 1)
                    spellRing(g, R, part(t, 20, 440), t, HOT); g.globalAlpha = cold; if (cold > 0) {
                    g.fillStyle = `rgba(160, 214, 246, ${.34 * cold})`;
                    g.beginPath();
                    g.arc(0, 0, R, 0, TAU);
                    g.fill();
                    spellRing(g, R, 1, HIT, ICE);
                } g.globalAlpha = 1; });
                const b = ball(Math.min(t, HIT)) * (1 - .1 * cold);
                if (b > 1) {
                    for (const [z, c] of ([[1.18, 'rgba(194, 52, 18, .55)'], [1, '#e85a1e'], [.74, '#ffa63a'], [.44, '#fff0b4']])) {
                        g.fillStyle = c;
                        g.beginPath();
                        for (let i = 0; i < 26; i++) {
                            const a = i / 26 * TAU, q = b * z * (1 + .05 * Math.sin(a * 7 + t / 38) + .06 * Math.sin(a * 3 - t / 27));
                            g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q);
                        }
                        g.closePath();
                        g.fill();
                    }
                    if (t < HIT)
                        for (let i = times(1.3); i--;) {
                            const a = rnd(0, TAU);
                            F.spark(cx + Math.cos(a) * R * .9, cy + Math.sin(a) * R * .9, -Math.cos(a) * 190 - Math.sin(a) * 90, -Math.sin(a) * 190 + Math.cos(a) * 90, 'fire', { fall: 0, life: .22 });
                        }
                }
            }
            const q = part(t, 440, HIT);
            if (q > 0 && t < BREAK) {
                if (!shot) {
                    shot = true;
                    for (let i = 0; i < 8; i++)
                        F.spark(sx, me.y, dir * rnd(40, 260), rnd(-110, 90), 'mana');
                }
                const e = inn(q, 1.25), x = mix(sx, cx, e), y = mix(me.y, cy, e) - Math.sin(e * Math.PI) * 46 * k, z = mix(.55, 1.5, Math.sin(Math.min(1, q * 1.1) * Math.PI * .62)) * (1 - .22 * out(part(t, HIT, HIT + 70)));
                if (q < 1)
                    wisp(g, Array.from({ length: 8 }, (_, i) => { const u = Math.max(0, e - (7 - i) * .034); return ([mix(sx, cx, u), mix(me.y, cy, u) - Math.sin(u * Math.PI) * 46 * k]); }), 20 * k, 'rgba(150, 214, 255, .5)');
                at(g, x, y, (1 - q) * -dir * 5.4, z, z, () => palm(g, r));
            }
            if (!hit && t >= HIT) {
                hit = true;
                S.move(p.el, [{ transform: 'scale(.9)' }, { transform: 'scale(1.03)', offset: .5 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
                shove(S, { x: cx, y: cy }, { push: 9, far: 170, ms: 300, list: rest(w, p, me) });
                for (let i = 0; i < 22; i++) {
                    const a = rnd(0, TAU);
                    F.spark(cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.cos(a) * rnd(80, 340), Math.sin(a) * rnd(80, 340), 'ice', { fall: 200, life: rnd(.2, .4) });
                }
            }
            const c = part(t, HIT + 60, BREAK - 30);
            if (c > 0 && t < BREAK)
                at(g, cx, cy, 0, 1, 1, () => { for (const j of crack) {
                    const n = Math.max(2, Math.ceil(j.length * out(c)));
                    line(g, (j.slice(0, n)), [[3.2, 'rgba(16, 50, 96, .8)'], [1.5, '#ffffff']]);
                } });
            if (!gone && t >= BREAK) {
                gone = true;
                pic.g.scale(2, 2);
                pic.g.translate(D / 2, D / 2);
                pic.g.fillStyle = 'rgba(160, 214, 246, .42)';
                pic.g.beginPath();
                pic.g.arc(0, 0, R, 0, TAU);
                pic.g.fill();
                spellRing(pic.g, R, 1, HIT, ICE);
                for (let i = 0; i < 26; i++) {
                    const a = rnd(0, TAU), d = R * rnd(.2, 1);
                    F.shard(cx + Math.cos(a) * d, cy + Math.sin(a) * d, Math.cos(a) * rnd(40, 190), Math.sin(a) * rnd(40, 190), rnd(2.5, 6) * k, GLASS, { life: rnd(.35, .6) });
                }
                for (let i = 0; i < 9; i++)
                    F.puff('dust', cx + rnd(-8, 8) * k, cy + rnd(-6, 6) * k, rnd(-26, 26), rnd(-120, -40), 7 * k, rnd(17, 28) * k, rnd(.4, .7), { a: .85 });
                shove(S, { x: cx, y: cy }, { push: 6, far: 130, ms: 260, list: rest(w, me) });
            }
            if (t >= BREAK) {
                const s = (t - BREAK) / 1000, al = 1 - part(t, BREAK + 260, END - 30);
                for (const b of bits) {
                    g.globalAlpha = al;
                    at(g, cx + b.vx * s, cy + b.vy * s + 620 * k * s * s, b.spin * s, 1, 1 - .25 * part(t, BREAK, END), () => { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R * 1.12, b.a, b.b); g.closePath(); g.save(); g.clip(); g.drawImage(pic.c, -D / 2, -D / 2, D, D); g.restore(); g.strokeStyle = 'rgba(255, 255, 255, .8)'; g.lineWidth = 1; g.stroke(); });
                }
                g.globalAlpha = 1;
            }
        } };
});
export const enemiesAbound = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 135), IN = 330, OPEN = 380, ms = 1420, OFF = 420, all = [me, ...cards(w).filter((x) => x.el !== p.el)], near2 = near(w, p, 3).filter((x) => x.el !== me.el), A = near2[0] || me, B = near2[1] || me;
    const hits = [{ q: A, t: 800 }, { q: B, t: 1140 }].map((h) => { const dx = h.q.x - p.x, dy = h.q.y - p.y, gx = Math.max(0, Math.abs(dx) - (p.w + h.q.w) / 2), gy = Math.max(0, Math.abs(dy) - (p.h + h.q.h) / 2), L = Math.hypot(dx, dy) || 1, d = Math.min(L * .6, Math.hypot(gx, gy) + 13 * k); return { ...h, x: dx / L * d, y: dy / L * d, on: false }; });
    const pose = (t) => { let x = 0, y = 0, r = 0; const f = part(t, OPEN, OPEN + 120) * (1 - part(t, ms + 60, ms + 260)); x += Math.sin(t / 21) * 2.6 * f; y += Math.cos(t / 17) * 1.6 * f; r += Math.sin(t / 60) * 5 * f + 9 * hump(t, OPEN + 40, OPEN + 220) - 9 * hump(t, OPEN + 180, OPEN + 340); for (const h of hits) {
        const go = t < h.t ? inn(part(t, h.t - 130, h.t), 2) : 1 - out(part(t, h.t, h.t + 170), 2), back = hump(t, h.t - 230, h.t - 110);
        x += h.x * go - h.x * .22 * back;
        y += h.y * go - h.y * .22 * back;
    } return { x, y, r }; };
    return { ms, begin() { tug(S, me.el, (p.x - me.x) * .05, (p.y - me.y) * .05, 240); go(w, p, IN, ms + 300, pose, 100); tone(w, p, IN, ms + OFF, 'sepia(.75) saturate(3) hue-rotate(-38deg) brightness(.95)', .1, .74); }, step(t, o) {
            const q = part(t, 40, IN);
            if (q < 1) {
                const pts = Array.from({ length: 9 }, (_, i) => { const u = Math.max(0, inn(q, 1.2) - (8 - i) * .028); return ([mix(me.x, p.x, u), mix(me.y, p.y, u) - Math.sin(u * Math.PI) * 58 * k]); });
                wisp(g, pts, 15 * k, '#7a0f16', .85);
                wisp(g, pts, 9 * k, '#ff5a48', .85);
            }
            else if (t < IN + 20)
                for (let i = times(9); i--;) {
                    const a = rnd(0, TAU);
                    F.dot('d', p.x, p.y, Math.cos(a) * rnd(40, 190), Math.sin(a) * rnd(40, 130) - 60, { c: ['#ff7a66', '#8f141a'], r: rnd(1.4, 3.4) * k, fall: 620, life: rnd(.3, .5) });
                }
            const P0 = pose(t), px = p.x + (P0.x || 0), py = p.y + (P0.y || 0);
            for (const [i, c] of all.entries()) {
                const d = Math.hypot(c.x - p.x, c.y - p.y), a = OPEN + Math.min(260, d * .55) + hash(i) * 60, open = out(part(t, a, a + 150), 2) * (1 - hump(t, a + 330 + hash(i + 7) * 500, a + 410 + hash(i + 7) * 500));
                if (open <= .02)
                    continue;
                const hit = hits.find((h) => h.q.el === c.el), jaw = Math.max(.25 + .25 * Math.sin(t / 95 + i * 2), hit ? hump(t, hit.t - 200, hit.t + 200) : 0), s = Math.min(c.h * 1.35, c.w * .72), [x, y, u] = w.pull(c.x, c.y, o - hash(i + 3) * 60);
                if (u >= 1)
                    continue;
                at(g, x, y, 0, 1 - .8 * u, 1 - .8 * u, () => snarl(g, s, open, clamp((px - c.x) / 90, -1, 1), clamp((py - c.y) / 90, -1, 1), jaw));
            }
            for (const h of hits)
                if (!h.on && t >= h.t) {
                    h.on = true;
                    tug(S, h.q.el, h.x * .3 + Math.sign(h.x) * 4, h.y * .3 + Math.sign(h.y) * 4, 280, h.x > 0 ? 3 : -3);
                    const x = p.x + h.x + clamp(h.q.x - p.x - h.x, -p.w / 2, p.w / 2), y = p.y + h.y + clamp(h.q.y - p.y - h.y, -p.h / 2, p.h / 2);
                    for (let i = 0; i < 12; i++)
                        F.spark(x, y, rnd(-210, 210), rnd(-210, 90), 'steel', { life: rnd(.18, .36) });
                    dust(w, x, y, 12 * k, 4);
                }
        } };
});
export const fear = timed((w) => {
    const { F, lo, hi: g, me, view: v, k } = w, up = me.t - v.t, big = clamp(v.h * .46, 190 * k, 360 * k), stand = up > 150 * k, H = stand ? Math.min(big, up * .92) : Math.min(big, v.t + v.h - me.t - me.h), lean = stand ? clamp((v.x - me.x) / (v.w || 1), -.5, .5) * .9 : Math.PI - clamp((v.x - me.x) / (v.w || 1), -.5, .5) * .9, RISE = 170, FULL = 660, ROAR = 760, ms = 1460, dx = Math.sin(lean), dy = -Math.cos(lean), x0 = me.x, y0 = me.y + (stand ? me.h * .35 : -me.h * .1), foot = stand ? y0 : Math.min(me.t + me.h + H * .98, v.t + v.h - 8 * k), fx = stand ? x0 : clamp(me.x + (v.x - me.x) * .3, v.l + H * .34, v.l + v.w - H * .34), tilt = stand ? lean : 0;
    const all = cards(w).map((c, i) => { const a = (c.x - x0) * dx + (c.y - y0) * dy, d = Math.hypot(c.x - x0, c.y - y0) || 1; return { c, i, a, d, x: (c.x - x0) / d, y: (c.y - y0) / d, at: mix(ROAR - 60, ROAR + 160, part(d, 0, v.h * .7)) }; }), afraid = [...all].sort((a, b) => a.d - b.d), arms = afraid.slice(0, 3).map((a, i) => ({ ...a, kind: i, vx: a.x * rnd(20, 60) + (i % 2 ? 46 : -46), spin: (i % 2 ? 1 : -1) * rnd(3, 5) }));
    let roared = false;
    return { ms, begin() {
            go(w, me, 0, ms, (t) => ({ sy: 1 - .06 * hump(t, 40, RISE + 60) + .05 * hump(t, ROAR - 60, ROAR + 200), x: Math.sin(t / 15) * 1.2 * part(t, ROAR, ROAR + 60) * (1 - part(t, ROAR + 260, ROAR + 420)) }), 60);
            for (const { c, i, d, x, y, at: T } of all) {
                const z = 24 * k * Math.max(.25, 1 - d / (v.h * .8));
                go(w, c, T - 120, ms + 380, (t) => { const s = out(part(t, T, T + 260)) * (1 - both(part(t, ms + 60, ms + 380))), f = part(t, T - 120, T) * (1 - part(t, ms, ms + 200)); return { x: x * z * s + Math.sin(t / 13 + i) * 1.7 * f, y: y * z * s + Math.cos(t / 15 + i * 2) * 1.1 * f - 7 * hump(t, T - 40, T + 90), r: Math.sin(t / 19 + i) * 1.1 * f }; }, 46);
            }
        }, step(t, o) {
            const lit = out(part(t, 20, RISE)) * (1 - part(o, 40, 320));
            if (o > 520)
                return;
            F.light(lo, me.x - dx * me.h * .3, y0 - dy * me.h * .4, 120 * k, .8 * lit, '176, 255, 170');
            F.light(lo, me.x, me.y, me.w * .9, .4 * lit, '226, 255, 210');
            const grow = both(part(t, RISE - (stand ? 40 : -90), FULL)), roar = out(part(t, ROAR - 90, ROAR)), [bx, by, u] = w.pull(fx, foot, o);
            if (u >= 1 || t < RISE - 40)
                return;
            if (!stand) {
                const q = both(part(t, RISE - 40, RISE + 210)) * (1 - u), yb = mix(me.y, by, q), half = mix(me.w * .46, H * .3, q);
                lo.save();
                lo.beginPath();
                lo.rect(v.l, v.t, v.w, v.h);
                lo.roundRect(me.l, me.t, me.w, me.h, 10);
                lo.clip('evenodd');
                lo.fillStyle = 'rgba(18, 10, 34, .82)';
                lo.beginPath();
                lo.moveTo(me.x - me.w * .46, me.y);
                lo.bezierCurveTo(me.x - me.w * .4, mix(me.y, yb, .5), bx - half * .7, mix(me.y, yb, .7), bx - half, yb);
                lo.quadraticCurveTo(bx, yb + 16 * k * q, bx + half, yb);
                lo.bezierCurveTo(bx + half * .7, mix(me.y, yb, .7), me.x + me.w * .4, mix(me.y, yb, .5), me.x + me.w * .46, me.y);
                lo.closePath();
                lo.fill();
                lo.restore();
            }
            if (grow <= 0)
                return;
            const h = H * grow * (1 + .05 * roar + .012 * Math.sin(t / 47)) * (1 - u);
            lo.save();
            lo.beginPath();
            lo.rect(v.l, v.t, v.w, v.h);
            lo.roundRect(me.l, me.t, me.w, me.h, 10);
            lo.clip('evenodd');
            at(lo, bx, by, tilt + .035 * Math.sin(t / 210), 1, 1, () => { lo.globalAlpha = .38; nightmare(lo, h * 1.05, roar, roar, t + 60, '#0c0618', 'rgba(0,0,0,0)'); lo.globalAlpha = .9; nightmare(lo, h, roar, roar * (.85 + .15 * Math.sin(t / 40)), t, '#120a22', t > FULL - 160 ? '#d8ff9a' : '#120a22'); lo.globalAlpha = 1; });
            lo.restore();
            if (!roared && t >= ROAR) {
                roared = true;
                for (let i = 0; i < 16; i++) {
                    const a = Math.PI / 2 + tilt + rnd(-1, 1);
                    F.puff('necro', bx + Math.sin(tilt) * h * .66, by - Math.cos(tilt) * h * .66 + 10, Math.cos(a) * rnd(90, 320), Math.sin(a) * rnd(90, 320), 8 * k, rnd(16, 30) * k, rnd(.35, .6), { a: .6 });
                }
            }
            for (const a of arms) {
                const T = a.at + 20, s = (t - T) / 1000;
                if (s <= 0)
                    continue;
                const land = .34, fall = Math.min(s, land), j = part(s, land, land + .16), x = a.c.x + a.vx * k * Math.min(s, land + .12), y = a.c.y - 120 * k * fall + 760 * k * fall * fall - 9 * k * Math.sin(j * Math.PI), an = a.spin * Math.min(s, land + .1), al = 1 - part(t, ms - 40, ms + 220);
                if (al <= 0)
                    continue;
                g.globalAlpha = al;
                at(g, x, y, an, 1, 1, () => { if (a.kind === 0)
                    blade(g, 46 * k);
                else if (a.kind === 1)
                    buckler(g, 17 * k);
                else {
                    torch(g, 36 * k);
                    at(g, 0, -28 * k, -an, 1, 1, () => flame(g, 6 * k * (1 - part(s, .3, .55)), 20 * k * (1 - part(s, .3, .55)), t, WILD));
                } });
                g.globalAlpha = 1;
                if (!('rang' in a) && s >= land) {
                    Object.assign(a, { rang: true });
                    for (let i = 0; i < 7; i++)
                        F.spark(x, y, rnd(-130, 130), rnd(-160, -10), a.kind === 2 ? 'fire' : 'steel', { life: rnd(.15, .3) });
                }
            }
        } };
});
export const flameArrows = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, N = 12, room = me.t - v.t - 18, L = clamp(room, 40 * k, 74 * k), LIT = 500, STEP = 38, SHOOT = 1130, ms = 1330, span = Math.min(me.w * .86, 150 * k);
    const all = Array.from({ length: N }, (_, i) => { const u = i / (N - 1) * 2 - 1; return { i, x: me.x + u * span / 2, a: u * .34, l: L * (1 - .16 * u * u) * mix(.94, 1.04, hash(i)), up: 40 + hash(i + 5) * 170, lit: LIT + i * STEP }; }), fly = all[6], y0 = me.t + 9 * k;
    const reach = Math.max(v.w, v.h) + 120 * k;
    let struck = false, gone = false, last = -1;
    const tip = (a, q) => ([a.x + Math.sin(a.a) * a.l * q, y0 - Math.cos(a.a) * a.l * q]);
    return { ms, begin() { go(w, me, 0, 470, (t) => ({ y: 5 * hump(t, 0, 160) - 4 * hump(t, 150, 330), sy: 1 - .07 * hump(t, 0, 160) }), 20); go(w, me, SHOOT - 160, SHOOT + 240, (t) => ({ y: 6 * hump(t, SHOOT - 160, SHOOT) + 7 * hump(t, SHOOT, SHOOT + 220) }), 18); }, step(t, o) {
            if (!struck && t >= LIT - 20) {
                struck = true;
                const [x, y] = tip(all[0], 1);
                for (let i = 0; i < 20; i++)
                    F.spark(x, y, rnd(-200, 160), rnd(-220, 60), 'fire', { life: rnd(.18, .4) });
            }
            for (const a of all) {
                const q = pop2(part(t, a.up, a.up + 200));
                if (q <= 0)
                    continue;
                const heat = out(part(t, a.lit, a.lit + 130)), [tx, ty] = tip(a, q);
                let x = a.x, y = y0, an = a.a, z = 1, L1 = a.l;
                if (a === fly) {
                    const d = t < SHOOT ? -7 * k * hump(t, SHOOT - 160, SHOOT + 40) * 1.4 : reach * inn(part(t, SHOOT, SHOOT + 210), 1.15);
                    x += Math.sin(an) * d;
                    y -= Math.cos(an) * d;
                    if (t > SHOOT + 210)
                        continue;
                    if (t >= SHOOT) {
                        wisp(g, Array.from({ length: 7 }, (_, i) => ([x + Math.sin(an) * L1 - Math.sin(an) * (6 - i) * 24 * k, y - Math.cos(an) * L1 + Math.cos(an) * (6 - i) * 24 * k])), 16 * k, 'rgba(255, 140, 50, .8)');
                        for (let i = times(3); i--;)
                            F.spark(x + rnd(-3, 3), y, rnd(-50, 50), rnd(0, 120), 'fire');
                        if (!gone) {
                            gone = true;
                            shove(S, me, { push: 7, far: 160, ms: 260, list: rest(w) });
                        }
                    }
                }
                const back = o - a.i * 16;
                if (back > 0) {
                    const [X, Y, u] = w.pull(a.x + Math.sin(a.a) * a.l * .5, y0 - Math.cos(a.a) * a.l * .5, back);
                    if (u >= 1)
                        continue;
                    const to = Math.atan2(w.c.x - X, -(w.c.y - Y)), turn = part(back, 0, 110);
                    an = a.a + Math.atan2(Math.sin(to - a.a), Math.cos(to - a.a)) * turn;
                    z = 1 - .6 * u;
                    x = X - Math.sin(an) * L1 * .5 * z;
                    y = Y + Math.cos(an) * L1 * .5 * z;
                }
                const c = lo;
                c.save();
                if (back <= 0 && !(a === fly && t > SHOOT)) {
                    c.beginPath();
                    c.rect(v.l - 200, v.t - 400, v.w + 400, v.h + 800);
                    c.roundRect(me.l, me.t, me.w, me.h, 10);
                    c.clip('evenodd');
                }
                at(c, x, y, an, z, z, () => { if (q < 1)
                    c.translate(0, L1 * (1 - q)); arrowUp(c, L1, heat); });
                c.restore();
                if (heat > 0) {
                    const X = x + Math.sin(an) * L1 * z, Y = y - Math.cos(an) * L1 * z, big = 1 + .7 * hump(t, a.lit, a.lit + 200);
                    F.light(lo, X, Y, 26 * k * z, .34 * heat, '255, 150, 60');
                    at(g, X, Y + 5 * k, back > 0 ? an : an * .3, z, z, () => flame(g, 5.4 * k * heat * big, 21 * k * heat * big, t + a.i * 77, WILD, Math.sin(t / 70 + a.i) * .12));
                    if (often(.06))
                        F.spark(X, Y - 8 * k, rnd(-20, 20), rnd(-120, -50), 'fire', { fall: -60, life: rnd(.3, .6) });
                }
                if (a.i < N - 1 && t >= a.lit + STEP * .3 && a.i > last) {
                    last = a.i;
                    const [nx, ny] = tip(all[a.i + 1], 1);
                    for (let i = 0; i < 4; i++)
                        F.puff('fire', tx, ty, (nx - tx) * 9 + rnd(-20, 20), (ny - ty) * 9 - rnd(30, 90), 3 * k, 9 * k, .2, { add: true });
                }
            }
        } };
});
const pop2 = (q) => (q >= 1 ? 1 : q <= 0 ? 0 : 1 - (1 - q) ** 2 * Math.cos(q * 5.2));
export const intellectFortress = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k: k0 } = w, k = Math.min(1.2, k0), bw = 17 * k, bh = 10 * k, X0 = me.l - 9 * k, X1 = me.l + me.w + 9 * k, Y0 = me.t - 7 * k, Y1 = me.t + me.h + 9 * k, ms = 1500, END = 560;
    const all = [];
    const put = (x, y, W, H, front) => all.push({ x, y, w: W, h: H, at: 0, front, s: all.length });
    const cols = Math.max(4, Math.round((X1 - X0) / bw)), cw = (X1 - X0) / cols, rows = Math.max(3, Math.round((Y1 - Y0) / bh)), rh = (Y1 - Y0) / rows;
    for (let i = 0; i <= cols; i++)
        put(X0 + i * cw - (i ? 0 : -cw * .25) - (i === cols ? cw * .25 : 0), Y0 - bh * .4, i && i < cols ? cw : cw * .5, bh, false);
    for (let i = 0; i < cols; i += 2)
        put(X0 + (i + .75) * cw, Y0 - bh * 1.35, cw * .72, bh * .9, false);
    for (let i = 0; i < rows; i++)
        for (const x of [X0, X1])
            put(x, Y0 + (i + .7) * rh, bw * .7, rh, false);
    for (let r = 0; r < 2; r++)
        for (let i = 0; i <= cols - r; i++)
            put(X0 + (i + r * .5) * cw, Y1 + r * bh, cw, bh, true);
    for (let i = 0; i < cols; i += 2)
        put(X0 + (i + .75) * cw, Y1 - bh * .95, cw * .72, bh * .9, true);
    const towers = [[X0, Y0, false], [X1, Y0, false], [X0, Y1 + bh, true], [X1, Y1 + bh, true]];
    for (const [x, y, f] of (towers)) {
        for (let i = 0; i < 5; i++)
            put(x, y - i * bh, bw * (i === 4 ? 1.75 : 1.45), bh, f);
        put(x, y - 4.5 * bh, bw * 1.8, bh * 2.4, f);
        all[all.length - 1].roof = true;
    }
    const order = [...all].sort((a, b) => (b.y - a.y) * .02 + (hash(a.s) - hash(b.s)) * .8);
    order.forEach((b, i) => { b.at = 60 + (Number(b.front) * .15 + i / order.length * .85) * (END - 60) * .8; });
    for (const [i, b] of all.entries()) {
        if (i >= all.length - 24)
            b.at += 90;
        if (b.roof)
            b.at = END - 30 + b.s % 4 * 40;
    }
    const shots = [-2.5, -.5, .75].map((a, i) => { const ux = Math.cos(a), uy = Math.sin(a), hx = clamp(me.x + ux * 400, X0 - 5, X1 + 5), hy = clamp(me.y + uy * 260, Y0 - bh, Y1 + bh), far = Math.min(520, Math.max(v.w, v.h)) + 40; return { ux, uy, hx, hy, sx: hx + ux * far, sy: hy + uy * far, t: 850 + i * 190, on: false }; });
    return { ms, begin() { go(w, me, 0, END, (t) => ({ sy: 1 - .04 * hump(t, 0, 200), y: Math.sin(t / 22) * .8 * hump(t, 60, END) }), 26); }, step(t, o) {
            for (const s of shots) {
                if (!s.on && t >= s.t) {
                    s.on = true;
                    tug(S, me.el, -s.ux * 4, -s.uy * 3, 200);
                    shove(S, { x: s.hx, y: s.hy }, { push: 5, far: 90, ms: 240, list: rest(w) });
                    for (let i = 0; i < 20; i++) {
                        const a = Math.atan2(s.uy, s.ux) + rnd(-1.4, 1.4);
                        F.spark(s.hx, s.hy, Math.cos(a) * rnd(60, 330), Math.sin(a) * rnd(60, 330), 'psy', { fall: 160, life: rnd(.2, .45) });
                    }
                    for (let i = 0; i < 5; i++)
                        F.puff('psy', s.hx, s.hy, s.ux * rnd(20, 110) + rnd(-60, 60), s.uy * rnd(20, 110) + rnd(-60, 60), 5 * k, rnd(12, 20) * k, rnd(.25, .4), { a: .8, add: true });
                }
            }
            for (const layer of [false, true])
                for (const b of all) {
                    if (b.front !== layer)
                        continue;
                    const q = part(t, b.at, b.at + 130);
                    if (q <= 0)
                        continue;
                    const [px, py, u] = w.pull(b.x, b.y, o - hash(b.s) * 110);
                    if (u >= 1)
                        continue;
                    let dx = 0, dy = -30 * k * (1 - inn(q, 1.8)), lit = .9 * (1 - part(t, b.at + 100, b.at + 260)) * Number(q >= 1);
                    for (const s of shots) {
                        const d = Math.hypot(b.x - s.hx, b.y - s.hy), z = Math.exp(-d / (19 * k)) * (t > s.t ? 1 - out(part(t, s.t, s.t + 260)) : 0);
                        dx -= s.ux * 9 * k * z;
                        dy -= s.uy * 9 * k * z;
                        lit = Math.max(lit, z);
                    }
                    const c = layer ? g : lo;
                    c.globalAlpha = Math.min(1, q * 2);
                    at(c, px + dx, py + dy, u * (hash(b.s) - .5) * 5 + (1 - q) * (hash(b.s) - .5), 1 - .7 * u, 1 - .7 * u, () => (b.roof ? turret(c, b.w, b.h, t + b.s * 50, lit) : block(c, b.w, b.h, b.s, lit)));
                    c.globalAlpha = 1;
                }
            for (const s of shots) {
                const q = part(t, s.t - 170, s.t);
                if (q <= 0 || q >= 1)
                    continue;
                const e = inn(q, 1.2), pts = Array.from({ length: 9 }, (_, i) => { const u = Math.max(0, e - (8 - i) * .03), z = Math.sin(i * 1.1 + t / 26) * 6 * k * (1 - i / 9); return ([mix(s.sx, s.hx, u) - s.uy * z, mix(s.sy, s.hy, u) + s.ux * z]); });
                wisp(g, pts, 19 * k, '#8a1f74', .84);
                wisp(g, pts, 11 * k, '#ff7fd2', .84);
                wisp(g, pts, 4 * k, '#fff0fb', .84);
            }
        } };
});
export const HOLDS = { ...self.HOLDS, ...land.HOLDS, 'enemies-abound': enemiesAbound, fear, 'flame-arrows': flameArrows, 'intellect-fortress': intellectFortress };
export const WAYS = { ...self.WAYS, ...land.WAYS, 'dispel-magic': [dispelMagic, 1600], counterspell: [counterspell, 1480] };
