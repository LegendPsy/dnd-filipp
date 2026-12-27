// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/items2-things.js
import { press } from '../kit.js';
import { round as rimOf } from '../holds/first.js';
import { often, timed } from './circle1-draw.js';
import { buckler } from './fighter-draw.js';
import { fan, lift, thump } from './fighter-kit.js';
import { cards, dust, go, hump, tone } from './spells3a-kit.js';
import { card, sign, WOE } from './items2-cards.js';
import { at, axe, bell, both, carafe, clamp, coin, DARK, hoop, horn, ink, inn, leaf, METAL, mix, out, part, poly, rnd, rock, spear, stem, stopper, sword, TAU } from './items2-draw.js';
import { around, beside, blow, edgeX, puffs, rim, shade, shiver, shocks, stay } from './items2-kit.js';
import { inout, once, rise, stand } from './artificer-kit.js';
const EARTH = ['#8a6a48', '#4f3a28', ''];
export const bean = timed((w) => {
    const { S, F, hi: g, lo, me, k, view: v } = w, y0 = me.t + me.h, DROP = [40, 420], KNOCK = [900, 1080, 1230], UP = [1300, 1760], DOWN = [2460, 2860], END = 3000, do1 = once(), H = 40 * k;
    const high = (t) => H * (1 + .12 * Math.exp(-Math.max(0, t - UP[1]) / 160) * Math.sin((t - UP[1]) / 46) * (t > UP[1] ? 1 : 0)) * out(part(t, ...UP), 2.6) * (1 - both(part(t, ...DOWN)));
    return { ms: END, begin() { go(w, me, 380, END, (t) => ({ y: -high(t) - 5 * k * KNOCK.reduce((s, T) => s + hump(t, T, T + 130), 0) + 2.4 * k * shocks(t, [DROP[1]], 70), r: 2.6 * Math.sin(t / 210) * part(t, UP[0], UP[1]) * (1 - part(t, ...DOWN)) + 1.2 * shocks(t, KNOCK, 70, 20) }), 90); }, step(t) {
            const d = part(t, ...DROP);
            if (d < 1) {
                const y = mix(v.t - 20 * k, y0 + 2 * k, inn(d, 1.8));
                at(g, me.x + 14 * k * (1 - d), y, t / 90, 1, 1, () => { g.beginPath(); g.moveTo(-11 * k, 1 * k); g.bezierCurveTo(-12 * k, -11 * k, 12 * k, -11 * k, 11 * k, 1 * k); g.bezierCurveTo(10 * k, 9 * k, 4 * k, 5 * k, 0, 3 * k); g.bezierCurveTo(-4 * k, 5 * k, -10 * k, 9 * k, -11 * k, 1 * k); g.closePath(); ink(g, '#a4532f', 1.6); g.beginPath(); g.ellipse(-3 * k, -4 * k, 4 * k, 2 * k, -.4, 0, TAU); g.fillStyle = '#e5a57c'; g.fill(); });
            }
            const m = both(part(t, DROP[1], DROP[1] + 260)) * (1 - both(part(t, DOWN[1] - 120, END - 20)));
            if (m > 0) {
                const j = KNOCK.reduce((s, T) => s + hump(t, T, T + 130), 0), W = 44 * k, h = (9 + 6 * j + 5 * part(t, ...UP)) * k * m;
                lo.beginPath();
                lo.moveTo(me.x - W, y0 + 6 * k);
                for (let i = 0; i <= 14; i++) {
                    const u = i / 14;
                    lo.lineTo(me.x - W + W * 2 * u, y0 + 6 * k - h * Math.sin(u * Math.PI) * (1 + .22 * Math.sin(i * 4.1)));
                }
                lo.closePath();
                const l = lo.createLinearGradient(0, y0 - h, 0, y0 + 6 * k);
                l.addColorStop(0, '#8a6a48');
                l.addColorStop(1, '#3c2b1e');
                ink(lo, l, 1.4, '#20160f');
            }
            const h = high(t);
            if (h > 1) {
                const wilt = both(part(t, ...DOWN)), p = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return ([me.x + Math.sin(u * 6 + .6) * (4 + 9 * wilt) * k, y0 + 4 * k - u * (h + 6 * k)]); });
                stem(g, p, 11 * k, 8 * k);
                const o = out(part(t, UP[0] + 180, UP[1] + 240), 2.2) * (1 - wilt * .9);
                for (const s of [-1, 1])
                    at(g, me.x + s * 3 * k, y0 - h * .42, (s > 0 ? 0 : Math.PI) + s * (-.5 + .75 * wilt - .06 * Math.sin(t / 190)), 1, s, () => leaf(g, 54 * k * o));
                shade(lo, me.x, me.y - h * .4, me.w * .46, me.h * .4, h / H * .8);
            }
            do1('in', t >= DROP[1], () => { thump(w, me, 3); for (let i = 9; i--;)
                F.shard(me.x + rnd(-10, 10), y0, rnd(-120, 120), rnd(-90, 10), rnd(1.4, 3.6) * k, EARTH); puffs(w, me.x, y0, -Math.PI / 2, 1.4, 6, 80, 12); });
            KNOCK.forEach((T, i) => do1(i, t >= T, () => { thump(w, me, 3 + i * 2, me); for (let j = 5 + i * 2; j--;)
                F.shard(me.x + rnd(-30, 30) * k, y0, rnd(-130, 130), rnd(-150, -20), rnd(1.4, 4) * k, EARTH); }));
            do1('up', t >= UP[0] + 40, () => { thump(w, me, 10, me); for (let j = 18; j--;)
                F.shard(me.x + rnd(-34, 34) * k, y0, rnd(-240, 240), rnd(-260, -20), rnd(2, 5.4) * k, EARTH); puffs(w, me.x, y0, 0, 3.1, 10, 170, 18); });
            do1('down', t >= DOWN[1], () => { press(S, me.el, .3); dust(w, me.x, y0, me.w * .4, 8); for (let j = 6; j--;)
                F.spark(me.x + rnd(-40, 40), y0, rnd(-60, 60), rnd(-60, 0), 'leaf', { life: rnd(.5, .9), fall: 90 }); });
        } };
});
const SPOUT = 120, FALL = 1250, LEAN = 1.86;
const flight = (dy, k) => { const v = -Math.cos(LEAN) * SPOUT * k; return (-v + Math.sqrt(v * v + 2 * FALL * k * Math.max(1, dy))) / (FALL * k); };
export const pourWater = timed((w) => {
    var _a, _b;
    const { S, F, hi: g, me, view: v, k } = w, H = 84 * k, y = stand(w, H), C = H * .3, NECK = H * .7, UP = H * .34, POP = 420, TIP = [560, 1060], STOP = [2080, 2420], DOWN = [2420, 2680], END = 3200, do1 = once();
    const drop = (p) => flight(p.t + 4 * k - (y - C - UP - NECK * Math.cos(LEAN)), k), reach = (p) => Math.sin(LEAN) * (NECK + SPOUT * k * drop(p));
    const plan = cards(w).filter((p) => p.el !== me.el && p.t > me.t - me.h * .5).flatMap((p) => [-1, 1].map((dir) => { const bx = clamp(p.x - dir * p.w * .16 - dir * reach(p), me.l - 6 * k, me.l + me.w + 6 * k), x = bx + dir * reach(p), miss = Math.max(0, p.l + 14 * k - x, x - p.l - p.w + 14 * k); return { p, dir, bx, x, cost: miss * 9 + Math.abs(p.y - me.y) + (bx - H * .4 < v.l || bx + H * .4 > v.l + v.w ? 200 : 0) }; })).sort((a, b) => a.cost - b.cost)[0];
    const p = (plan === null || plan === void 0 ? void 0 : plan.p) || me, dir = (plan === null || plan === void 0 ? void 0 : plan.dir) || 1, bx = (_a = plan === null || plan === void 0 ? void 0 : plan.bx) !== null && _a !== void 0 ? _a : me.x, L = (_b = plan === null || plan === void 0 ? void 0 : plan.x) !== null && _b !== void 0 ? _b : me.x, TL = drop(p) * 1000, ON = TIP[1] - 130, OFF = STOP[0] + 110, HIT = ON + TL, LAST = OFF + TL;
    const tilt = (t) => dir * LEAN * both(part(t, ...TIP)) * (1 - both(part(t, ...STOP)));
    const mouth = (t) => { const a = tilt(t); return { a, x: bx + Math.sin(a) * NECK, y: y - C - UP * Math.min(1, Math.abs(a) / 1.2) - Math.cos(a) * NECK }; };
    const drip = (t, s) => { const m = mouth(t - s * 1000); return { x: m.x + Math.sin(m.a) * SPOUT * k * s, y: m.y - Math.cos(m.a) * SPOUT * k * s + FALL * k * s * s / 2, v: Math.hypot(SPOUT * k, FALL * k * s) }; };
    const wide = (t) => out(part(t, HIT, HIT + 620), 1.7), dry = (t) => both(part(t, LAST, END - 60)), wet = (t) => wide(t) * (1 - dry(t));
    const RUNS = Array.from({ length: 6 }, (_, i) => { const x = p.l + p.w * ((i + .5 + rnd(-.36, .36)) / 6); return { x, r: rnd(2.2, 4.4) * k, T: HIT + 230 + 520 * Math.abs(x - L) / p.w, z: rnd(0, 9) }; });
    return { ms: END, begin() { press(S, me.el, .5); go(w, me, 0, END, (t) => ({ y: 2 * k * stay(t, 100, 260, DOWN[0], DOWN[1]), r: dir * 1.4 * stay(t, TIP[0], TIP[1], STOP[0], STOP[1]) })); if (p.el !== me.el)
            go(w, p, HIT, END, (t) => { const q = wet(t); return { y: (3 + Math.sin(t / 150) * 1.2) * k * q, r: (L - p.x) / p.w * 3 * q + .5 * q * Math.sin(t / 190) }; }, 80); }, step(t) {
            const film = wide(t), gone = dry(t);
            if (film > .01 && gone < 1) {
                const l = mix(L, p.l, Math.min(1, film * 1.25)), r = mix(L, p.l + p.w, Math.min(1, film * 1.25)), top = mix(p.t, p.t + p.h, gone), rag = (u) => Math.sin(u / 9 + t / 130) * 2 * k;
                g.save();
                g.beginPath();
                g.roundRect(p.l, p.t, p.w, p.h, 9);
                g.clip();
                g.globalAlpha = 1 - part(gone, .7, 1);
                g.beginPath();
                for (let i = 0; i <= 10; i++)
                    g.lineTo(mix(l, r, i / 10), top + (gone > 0 ? 3 * k * Math.sin(i * 1.9 + t / 90) : 0));
                for (let i = 0; i <= 8; i++)
                    g.lineTo(r + rag(i * 7) * (film < .8 ? 1 : 0), mix(top, p.t + p.h, i / 8));
                for (let i = 8; i >= 0; i--)
                    g.lineTo(l + rag(i * 7 + 30) * (film < .8 ? 1 : 0), mix(top, p.t + p.h, i / 8));
                g.closePath();
                const c = g.createLinearGradient(0, p.t, 0, p.t + p.h);
                c.addColorStop(0, 'rgba(150, 218, 242, .5)');
                c.addColorStop(.5, 'rgba(58, 142, 196, .44)');
                c.addColorStop(1, 'rgba(122, 202, 234, .58)');
                g.fillStyle = c;
                g.fill();
                g.strokeStyle = 'rgba(232, 250, 255, .85)';
                g.lineWidth = 1.8 * k;
                g.stroke();
                g.clip();
                if (t < LAST + 300)
                    for (let i = 0; i < 3; i++) {
                        const q = ((t - HIT) / 620 + i / 3) % 1;
                        g.beginPath();
                        g.ellipse(L, p.t + 7 * k, 78 * k * q, 24 * k * q, 0, 0, TAU);
                        g.strokeStyle = `rgba(240, 252, 255, ${(.7 * (1 - q) * (1 - part(t, LAST, LAST + 300))).toFixed(3)})`;
                        g.lineWidth = 2 * k * (1 - q * .5);
                        g.stroke();
                    }
                g.restore();
            }
            for (const q of RUNS) {
                const a = part(t, q.T, q.T + 380), z = part(t, LAST + 120 + q.z * 14, END - 40);
                if (a <= 0 || z >= 1)
                    continue;
                const y0 = p.t + p.h - 1, len = (14 + q.z * 5) * k * inn(a, 1.6), y1 = y0 + len * (1 + .12 * Math.sin(t / 95 + q.z)), b = mix(y0, y1 + 16 * k, inn(z, 1.4));
                g.lineCap = 'round';
                for (const [m, c] of ([[1.5, 'rgba(24, 70, 120, .55)'], [1, '#6fc3e6'], [.36, '#f2fcff']])) {
                    g.beginPath();
                    g.moveTo(q.x, b);
                    g.lineTo(q.x, Math.max(b + .1, y1));
                    g.strokeStyle = c;
                    g.lineWidth = q.r * m;
                    g.stroke();
                }
                if (a >= 1 && often(.16))
                    F.spark(q.x, y1, rnd(-6, 6), rnd(70, 130), 'water', { life: rnd(.25, .45), fall: 620 });
            }
            const m = mouth(t), up = inout(t, 0, 260, DOWN[0], DOWN[1] + 60);
            rise(g, w, bx, y, H * 1.45, up, () => at(g, 0, -C - UP * Math.min(1, Math.abs(m.a) / 1.2), m.a, 1, 1, () => { g.translate(0, C); carafe(g, H, .82, m.a, t, t >= POP ? 1 : 0); }));
            if (t >= POP && t < DOWN[1]) {
                const s = (t - POP) / 1000, h = Math.max(0, 230 * k * s - 720 * k * s * s, .26 < s && s < .52 ? 40 * k * Math.sin((s - .32) / .2 * Math.PI) : 0), x = bx - dir * Math.min(1, s * 2.4) * 40 * k;
                g.globalAlpha = 1 - part(t, ...DOWN);
                stopper(g, H, x, y + 2 * k - h - (s < .32 ? (1 - s / .32) * H * .9 : 0));
                g.globalAlpha = 1;
            }
            const s0 = Math.max(0, (t - OFF) / 1000), s1 = Math.min(TL / 1000, (t - ON) / 1000);
            if (s1 > s0 && t > ON) {
                const pts = Array.from({ length: 19 }, (_, i) => { const s = mix(s0, s1, i / 18), q = drip(t, s); return { x: q.x + Math.sin(s * 40 - t / 42) * 1.1 * k * part(s, 0, .12), y: Math.min(q.y, p.t + 6 * k), r: Math.max(.5, Math.sqrt(SPOUT * k / q.v)) * mix(1, .8, part(t, OFF - 120, OFF)) }; });
                g.lineCap = 'round';
                for (const [z, c, off] of ([[15.5, 'rgba(24, 70, 120, .8)', 0], [12, '#4ea9d6', 0], [7, '#8fdcf4', -.8], [2.2, '#ffffff', -2.4]])) {
                    g.strokeStyle = c;
                    for (let i = 1; i < pts.length; i++) {
                        g.beginPath();
                        g.moveTo(pts[i - 1].x + off * k * dir, pts[i - 1].y);
                        g.lineTo(pts[i].x + off * k * dir, pts[i].y);
                        g.lineWidth = z * k * pts[i].r;
                        g.stroke();
                    }
                }
                if (t > HIT && t < LAST) {
                    if (often(1.5))
                        F.spark(L, p.t + 4 * k, rnd(-170, 170), rnd(-180, -40), 'water', { life: rnd(.25, .5), fall: 700 });
                    if (often(.4))
                        F.puff('fog', L + rnd(-10, 10), p.t + 2 * k, rnd(-50, 50), rnd(-36, 0), 6 * k, 17 * k, .4, { a: .45 });
                }
            }
            do1('pop', t >= POP, () => { fan(w, bx, y - H, -Math.PI / 2, .8, 9, 200, 'water'); press(S, me.el, .3); });
            do1('hit', t >= HIT, () => { thump(w, p, 6, me); fan(w, L, p.t + 2 * k, -Math.PI / 2, 2.2, 16, 230, 'water'); });
        } };
});
export const drawCard = timed((w) => {
    var _a;
    const { S, F, hi: g, me, k } = w, n = clamp(Math.round(((_a = w.opts) === null || _a === void 0 ? void 0 : _a.total) || 2), 1, 22), bad = WOE.has(n - 1), H = Math.min(128 * k, 170), W = H * .31, DECK = [40, 360], LIFT = [560, 900], TURN = [900, 1240], IN = [2420, 2820], END = 3060, y = stand(w, H * .8), do1 = once(), x = clamp(me.x, w.view.l + W * 1.5, w.view.l + w.view.w - W * 1.5), cy = Math.max(w.view.t + H * .56, y - H * .62);
    return { ms: END, begin() { press(S, me.el, .4); go(w, me, 1240, END, (t) => { const q = stay(t, 1260, 1640, IN[0], IN[1]); return { y: (bad ? 6 : -7) * k * q + 5 * k * hump(t, IN[1] - 40, END), r: (bad ? 1.8 : -.8) * q, sy: 1 - (bad ? .05 : -.03) * q }; }); if (bad)
            tone(w, me, 1240, END, 'saturate(.35) brightness(.72)', .14, .8);
        else
            tone(w, me, 1240, END, 'brightness(1.28) saturate(1.2)', .14, .8); }, step(t) {
            const up = inout(t, DECK[0], DECK[1], IN[0] - 260, IN[0] + 40), q = both(part(t, ...LIFT)), f = part(t, ...TURN), z = inn(part(t, ...IN), 1.8);
            rise(g, w, x, y, H * .34, up, () => { for (let i = 7; i >= 0; i--)
                at(g, 0, -H * .12 - (7 - i) * 1.5 * k, 0, 1, .42, () => card(g, H * .8, 1, false)); });
            if (t > DECK[1] && z < 1) {
                const Y = mix(y - H * .24, cy, q), a = Math.cos(f * Math.PI), face = f > .5, sway = Math.sin(t / 260) * .03 * part(t, TURN[1], TURN[1] + 200), sq = mix(.42, 1, q) * (1 - z * .55);
                F.light(w.lo, x, Y, H * 1.05, .42 * part(f, .5, 1) * (1 - z), bad ? '150, 90, 190' : '255, 214, 130');
                at(g, x, mix(Y, me.y, z), sway, mix(.8, 1, q) * (1 - z * .4), sq, () => card(g, H, n, face, Math.max(.03, Math.abs(a))));
            }
            if (t > TURN[1] && t < IN[0] && often(.5)) {
                const b = rnd(0, TAU);
                F.spark(x + Math.cos(b) * W * 1.1, cy + Math.sin(b) * H * .5, rnd(-20, 20), bad ? rnd(20, 90) : rnd(-90, -20), bad ? 'necro' : 'gold', { life: rnd(.4, .9), fall: bad ? 90 : -60 });
            }
            do1('pull', t >= LIFT[0], () => puffs(w, x, y - H * .2, -Math.PI / 2, 1.4, 5, 90, 10));
            do1('show', t >= TURN[0] + 180, () => { thump(w, me, bad ? 8 : 5, me); for (let i = 20; i--;) {
                const b = rnd(0, TAU), s = rnd(60, 220);
                F.spark(x, cy, Math.cos(b) * s, Math.sin(b) * s, bad ? 'necro' : 'gold', { life: rnd(.3, .7), fall: 80 });
            } });
            do1('in', t >= IN[1], () => { thump(w, me, 5); fan(w, me.x, me.y, -Math.PI / 2, 2.8, 14, 240, bad ? 'necro' : 'gold'); });
        } };
});
const given = (way = '') => (/^star/.test(way) ? 4 : /throne/.test(way) ? 7 : /idiot/.test(way) ? 15 : 4);
export const cardGift = timed((w) => {
    var _a, _b;
    const { S, F, hi: g, me, k } = w, n = given(((_a = w.opts) === null || _a === void 0 ? void 0 : _a.way) || ((_b = w.opts) === null || _b === void 0 ? void 0 : _b.pick)), bad = WOE.has(n - 1), H = 96 * k, { side, x: far } = edgeX(w), FLY = [40, 620], PEEL = [900, 1500], STAMP = [2000, 2180], SLIP = [1500, 2050], END = 2980, do1 = once(), s = H * .3, col = bad ? '#8f97a8' : '#ffd875';
    return { ms: END, begin() { go(w, me, FLY[1], END, (t) => ({ y: 4 * k * shocks(t, [FLY[1]], 80) + 7 * k * shocks(t, [STAMP[1]], 110, 34) + (bad ? 5 : 0) * k * stay(t, STAMP[1], STAMP[1] + 200, 2650, END), sx: 1 - .03 * shocks(t, [STAMP[1]], 110, 34), sy: 1 - .09 * shocks(t, [STAMP[1]], 110, 34) }), 60); }, step(t) {
            const f = part(t, ...FLY), p = part(t, ...PEEL), z = inn(part(t, ...STAMP), 2), sl = inn(part(t, ...SLIP), 1.8), cx = mix(far, me.x, out(f, 1.5)) - side * -70 * k * sl * -1, cy = mix(me.y - 90 * k, me.y, f) - Math.sin(f * Math.PI) * 60 * k + 170 * k * sl;
            if (sl < 1) {
                g.save();
                g.globalAlpha = 1 - part(sl, .5, 1);
                at(g, cx, cy, side * ((1 - f) * 7 + .06 + sl * 1.1) + Math.PI / 2 * 0, 1, 1, () => { card(g, H, n, f > .3, f < 1 ? Math.max(.1, Math.abs(Math.cos(f * Math.PI * 3))) : 1); if (p > 0) {
                    g.beginPath();
                    g.roundRect(-H * .25, -H * .36, H * .5, H * .6, 4);
                    g.fillStyle = `rgba(242, 230, 201, ${p})`;
                    g.fill();
                } });
                g.restore();
            }
            if (p > 0 && t < STAMP[1] + 760) {
                const h = both(p) * (1 - z), Y = me.y - 52 * k * h - (1 - p) * H * .07, sc = s * (1 + .5 * h) * mix(1, .95, z), a = 1 - both(part(t, STAMP[1] + 260, STAMP[1] + 760));
                if (h > .05)
                    shade(w.lo, me.x, me.y, s * 1.1, s * .8, h);
                F.light(g, me.x, Y, sc * 2.2, .4 * p * a, bad ? '170, 180, 210' : '255, 210, 120');
                g.save();
                g.globalAlpha = a;
                if (t >= STAMP[1]) {
                    g.beginPath();
                    g.roundRect(me.l + 1, me.t + 1, me.w - 2, me.h - 2, 8);
                    g.clip();
                }
                at(g, me.x, Y, 0, 1, 1, () => sign(g, n, Math.min(sc, t >= STAMP[1] ? me.h * .44 : sc)));
                g.restore();
                if (z <= 0 && often(.7))
                    F.spark(me.x + rnd(-1, 1) * sc, Y + rnd(-1, 1) * sc, rnd(-20, 20), rnd(20, 90), bad ? 'necro' : 'gold', { life: rnd(.3, .7), fall: 60 });
            }
            do1('slap', t >= FLY[1], () => { thump(w, me, 6); puffs(w, me.x, me.y, 0, 3.1, 8, 130, 13); });
            do1('stamp', t >= STAMP[1], () => { thump(w, me, 11); fan(w, me.x, me.y, -Math.PI / 2, 3, 26, 300, bad ? 'necro' : 'gold'); });
            void S;
            void col;
        } };
});
const valhalla = (m, ms, make) => timed((w) => {
    var _a;
    const { S, F, hi: g, me, k } = w, dir = me.x > w.view.x ? -1 : 1, s = 40 * k, y = stand(w, 74 * k), SING = [[340, 760], [900, 1420]], do1 = once(), hx = me.x - dir * s * .95, b = bell(s), CALL = 980, OFF = ms - 460, M = make(w, { n: clamp(((_a = w.opts) === null || _a === void 0 ? void 0 : _a.total) || 6, 2, 12), k, CALL, OFF });
    return { ms, begin() { var _a; press(S, me.el, .5); go(w, me, SING[0][0], SING[1][1] + 200, (t) => { const q = Math.max(...SING.map(([a, z]) => stay(t, a, a + 90, z - 90, z))); return { x: shiver(t, 30) * 1.3 * q, y: 2 * k * q, sy: 1 - .04 * q }; }, 70); (_a = M.begin) === null || _a === void 0 ? void 0 : _a.call(M); }, step(t) {
            const q = Math.max(...SING.map(([a, z]) => stay(t, a, a + 100, z - 100, z))), up = inout(t, 0, 300, SING[1][1] + 60, SING[1][1] + 420), X = hx + dir * b.x, Y = y - 24 * k + b.y - 4 * k * q;
            rise(g, w, hx, y, 100 * k, up, () => at(g, 0, -24 * k - 4 * k * q, -.06 * dir * q, dir, 1, () => horn(g, s, m, q * (1 + .18 * Math.sin(t / 28)))));
            if (q > .4) {
                const a = dir > 0 ? b.a : Math.PI - b.a;
                if (often(1.4)) {
                    const c = a + rnd(-.4, .4), z = rnd(150, 330) * k;
                    F.puff('fog', X, Y, Math.cos(c) * z, Math.sin(c) * z, 7 * k, rnd(20, 36) * k, rnd(.5, .95), { a: .5 });
                }
                for (let j = 0; j < 3; j++) {
                    const u = ((t / 330 + j / 3) % 1), r = (18 + u * 96) * k;
                    g.beginPath();
                    for (let i = 0; i <= 20; i++) {
                        const c = a + (i / 20 - .5) * 1.15, rr = r + Math.sin(i * 1.7 + t / 40) * 2.6 * k;
                        g.lineTo(X + Math.cos(c) * rr, Y + Math.sin(c) * rr);
                    }
                    g.strokeStyle = `rgba(226, 238, 252, ${.5 * q * (1 - u) * Math.min(1, u * 5)})`;
                    g.lineWidth = 3 * k * (1 - .5 * u);
                    g.lineCap = 'round';
                    g.stroke();
                }
            }
            do1('a', t >= SING[0][0], () => thump(w, me, 5, me));
            do1('b', t >= SING[1][0], () => thump(w, me, 9, me));
            M.step(t);
        } };
});
const mist = (w, x, y, n) => { for (let i = n; i--;)
    w.F.puff('fog', x + rnd(-16, 16) * w.k, y + rnd(-4, 6), rnd(-50, 50), rnd(-24, 6), 7 * w.k, rnd(18, 32) * w.k, rnd(.5, .9), { a: .5 }); };
const rank = (w, n) => { const { view: v, me, k } = w, W = Math.min(v.w * .84, n * 58 * k), x0 = clamp(me.x - W / 2, v.l + v.w * .06, v.l + v.w * .94 - W), y = Math.min(v.t + v.h - 24 * k, me.t + me.h + 74 * k); return { W, x0, y, at: (i) => x0 + W * (n > 1 ? i / (n - 1) : .5) }; };
export const hornSilver = valhalla(METAL.silver, 3500, (w, { n, k, CALL, OFF }) => {
    const R = rank(w, n), r = Math.min(27 * k, R.W / n * .78), T = (i) => CALL + 330 + Math.abs(i - (n - 1) / 2) * 90, LAST = T(0) + 60, do1 = once(), g = w.hi, L = w.view.l - 40 * k, E = w.view.l + w.view.w + 40 * k;
    return { step(t) {
            const go1 = both(part(t, OFF, OFF + 420));
            for (let i = 0; i < n; i++) {
                const q = part(t, T(i) - 420, T(i));
                if (q <= 0)
                    continue;
                const left = i < n / 2, x = mix(left ? L : E, R.at(i), out(q, 1.7)), y = R.y - 6 * k * shocks(t, [T(i), LAST + 260, LAST + 560], 70, 24);
                g.save();
                g.globalAlpha = (1 - go1);
                shade(w.lo, x, R.y + r * .6, r * .8, r * .2, .3 * (1 - go1));
                at(g, x, y + 24 * k * go1, 0, 1, 1, () => buckler(g, r, (left ? 1 : -1) * (x - R.at(i)) / r));
                g.restore();
                do1(i, t >= T(i), () => { thump(w, w.me, 3); fan(w, x + (left ? r : -r), R.y, -Math.PI / 2, 1.6, 7, 210); mist(w, x, R.y + r, 2); });
            }
            for (const [j, D] of [260, 560].entries())
                do1('k' + j, t >= LAST + D, () => { thump(w, w.me, 9 + j * 4); for (let i = 0; i < n; i++)
                    fan(w, R.at(i), R.y - r, -Math.PI / 2, .8, 4, 240, 'ice'); });
            do1('off', t >= OFF, () => { for (let i = 0; i < n; i++)
                mist(w, R.at(i), R.y, 3); });
        } };
});
export const hornBrass = valhalla(METAL.brass, 3500, (w, { n, k, CALL, OFF }) => {
    const R = rank(w, n), g = w.hi, do1 = once(), L = Math.min(62 * k, R.W / n * 1.5), it = Array.from({ length: n }, (_, i) => ({ x: R.at(i) + rnd(-8, 8) * k, y: R.y + rnd(-26, 18) * k, T: CALL + 330 + ((i * 5) % n) * 760 / n, s: i % 2 ? 1 : -1, a: rnd(-.35, .35) }));
    return { step(t) { const z = both(part(t, OFF, OFF + 420)); for (const [i, p] of it.entries()) {
            const q = part(t, p.T - 360, p.T);
            if (q <= 0)
                continue;
            const x = mix(p.x + p.s * 220 * k, p.x, q), y = mix(w.view.t - 70 * k, p.y, inn(q, 1.3)), a1 = Math.PI / 2 + p.a, a = q < 1 ? a1 - p.s * (1 - q) * 11 : a1 + .13 * shocks(t, [p.T], 110, 16);
            g.save();
            g.globalAlpha = 1 - z;
            at(g, x, y + 14 * k * z, a, 1, p.s, () => { g.translate(-L * .95, 0); g.beginPath(); axe(g, L, L * .085, METAL.brass); });
            g.restore();
            do1(i, t >= p.T, () => { thump(w, w.me, 6); puffs(w, p.x, p.y, -Math.PI / 2, 1.5, 5, 120, 13); fan(w, p.x, p.y, -Math.PI / 2, 1.2, 7, 260); for (let j = 4; j--;)
                w.F.shard(p.x, p.y, rnd(-150, 150), rnd(-160, -20), rnd(1.5, 4) * k, ['#5a5168', '#2a2433', '']); });
        } do1('off', t >= OFF, () => { for (const p of it)
            mist(w, p.x, p.y, 2); }); } };
});
export const hornBronze = valhalla(METAL.bronze, 3500, (w, { n, k, CALL, OFF }) => {
    const R = rank(w, n), g = w.hi, do1 = once(), L = 92 * k, T = (i) => CALL + 300 + i * 820 / n;
    return { step(t) { const z = both(part(t, OFF, OFF + 420)); for (let i = 0; i < n; i++) {
            const q = part(t, T(i) - 260, T(i));
            if (q <= 0)
                continue;
            const x = R.at(i), y = mix(w.view.t - L, R.y + 8 * k, inn(q, 1.5)), a = Math.PI / 2 + (i - (n - 1) / 2) * -.045 + .06 * shocks(t, [T(i)], 170, 17);
            g.save();
            g.globalAlpha = 1 - z;
            g.beginPath();
            g.rect(0, 0, w.S.w, R.y + 2 * k + 26 * k * (q < 1 ? 1 : 0));
            g.clip();
            at(g, x, y - (q < 1 ? 0 : 0) + 20 * k * z, a, 1, 1, () => { g.translate(-L * (1 - .12 * q), 0); spear(g, L * 1.02, 5.8 * k, METAL.bronze); });
            g.restore();
            if (q >= 1 && z < 1) {
                g.save();
                g.globalAlpha = 1 - z;
                for (const s of [-1, 1]) {
                    poly(g, [[x + s * 2 * k, R.y + 3 * k], [x + s * 13 * k, R.y + 6 * k], [x + s * 6 * k, R.y - 3 * k]], true);
                    ink(g, '#3b3348', 1, DARK);
                }
                g.restore();
            }
            do1(i, t >= T(i), () => { thump(w, w.me, 4 + i * .7); puffs(w, x, R.y, -Math.PI / 2, 1.5, 4, 120, 12); fan(w, x, R.y, -Math.PI / 2, 1, 5, 220); });
        } do1('off', t >= OFF, () => { for (let i = 0; i < n; i++)
            mist(w, R.at(i), R.y, 3); }); } };
});
export const hornIron = valhalla(METAL.iron, 3600, (w, { n, k, CALL, OFF }) => {
    const R = rank(w, n), g = w.hi, do1 = once(), L = 78 * k, UP = [CALL + 60, CALL + 620], KNOCK = [CALL + 900, CALL + 1180, CALL + 1460];
    return { step(t) { const z = both(part(t, OFF, OFF + 420)); if (t > CALL - 200 && t < OFF && often(.9))
            mist(w, rnd(R.x0 - 10, R.x0 + R.W + 10), R.y, 1); for (let i = 0; i < n; i++) {
            const d = i / n * 240, q = out(part(t, UP[0] + d, UP[1] + d), 2.2) * (1 - z), s = i % 2 ? 1 : -1, hit = KNOCK.reduce((a, T) => a + hump(t, T - 150, T + 90), 0);
            if (q <= 0)
                continue;
            g.save();
            g.beginPath();
            g.rect(0, 0, w.S.w, R.y + 4 * k);
            g.clip();
            at(g, R.at(i), R.y + L * 1.05 * (1 - q) - 8 * k, -Math.PI / 2 - s * .3 * hit, 1, 1, () => sword(g, L, 5 * k, METAL.iron, '#31262b'));
            g.restore();
        } KNOCK.forEach((T, j) => do1(j, t >= T, () => { thump(w, w.me, 7 + j * 3); for (let i = 0; i < n; i += 2)
            fan(w, (R.at(i) + R.at(Math.min(n - 1, i + 1))) / 2, R.y - L * .8, -Math.PI / 2, 1.6, 9, 280); })); do1('off', t >= OFF, () => { for (let i = 0; i < n; i++)
            mist(w, R.at(i), R.y - 10 * k, 3); }); } };
});
export const portableHole = timed((w) => {
    const { S, F, hi: g, me, k } = w, r = Math.min(me.h * .74, 44 * k), ry = r * .72, FALL = [40, 380], OPEN = [440, 1130], STONE = [1300, 1620], SHUT = [2300, 2840], END = 3080, do1 = once(), X = me.x, Y = me.y, p = beside(w), side = p.x >= me.x ? 1 : -1;
    return { ms: END, begin() { go(w, me, FALL[1], END, (t) => ({ y: 3 * k * shocks(t, [FALL[1], SHUT[1]], 80) }), 40); if (p.el !== me.el)
            go(w, p, 1000, SHUT[0] + 200, (t) => { const q = stay(t, 1000, 1500, SHUT[0] - 100, SHUT[0] + 180); return { x: -side * 7 * k * q, r: -side * 2 * q }; }); }, step(t) {
            const f = part(t, ...FALL), o = part(t, ...OPEN) * (1 - part(t, ...SHUT)), step3 = (q) => { const n = Math.min(2, Math.floor(q * 3)), u = q * 3 - n; return q >= 1 ? 1 : (n + out(u, 2.4)) / 3; }, q = step3(o);
            if (t < FALL[0])
                return;
            if (t < OPEN[0] || q <= .02) {
                const y = mix(w.view.t - 40 * k, Y, inn(f, 1.6)), a = t > SHUT[1] ? 1 - part(t, SHUT[1], END - 40) : 1;
                at(g, X, y, (1 - f) * 2.4, 1, 1, () => { g.globalAlpha = a; for (let i = 3; i--;) {
                    g.beginPath();
                    g.roundRect(-15 * k, (-9 - i * 3 + 6) * k, 30 * k, 15 * k, 4 * k);
                    ink(g, i ? '#1d1828' : '#2e2740', 1.6, '#756a92');
                } g.globalAlpha = 1; });
            }
            else {
                const W = r * mix(.36, 1, q), H = ry * mix(.36, 1, q), wob = (a) => 1 + .035 * Math.sin(a * 5 + 1) + .02 * Math.sin(a * 9 + t / 160) * (1 - Math.min(1, o * 1.02)), ell = (z, dy) => { g.beginPath(); for (let i = 0; i <= 40; i++) {
                    const a = i / 40 * TAU;
                    g.lineTo(X + Math.cos(a) * W * z * wob(a), Y + dy + Math.sin(a) * H * z * wob(a));
                } g.closePath(); };
                ell(1.1, 0);
                ink(g, '#2e2740', 1.6, '#8a7fa8');
                ell(1, 0);
                g.save();
                g.clip();
                const l = g.createLinearGradient(0, Y - H, 0, Y + H);
                l.addColorStop(0, '#8b7d92');
                l.addColorStop(.5, '#4c4258');
                l.addColorStop(1, '#241d30');
                g.fillStyle = l;
                g.fill();
                for (let j = 0; j < 5; j++) {
                    const z = 1 - j * .13, dy = H * (.05 + j * .13);
                    ell(z, dy);
                    g.strokeStyle = `rgba(20, 14, 26, ${.85 - j * .08})`;
                    g.lineWidth = 2 * k;
                    g.stroke();
                    for (let i = 0; i < 16; i++) {
                        const a = (i + (j % 2) * .5) / 16 * TAU, z2 = z - .13;
                        g.beginPath();
                        g.moveTo(X + Math.cos(a) * W * z, Y + dy + Math.sin(a) * H * z);
                        g.lineTo(X + Math.cos(a) * W * z2, Y + dy + H * .13 + Math.sin(a) * H * z2);
                        g.strokeStyle = `rgba(20, 14, 26, ${.75 - j * .1})`;
                        g.lineWidth = 1.5 * k;
                        g.stroke();
                    }
                }
                ell(.36, H * .66);
                ink(g, '#6a5a4a', 1.4, '#17121e');
                ell(.24, H * .62);
                g.fillStyle = 'rgba(255, 224, 170, .28)';
                g.fill();
                const u = part(t, ...STONE), d = part(t, STONE[1], STONE[1] + 420);
                if (u > 0 && d < 1 && u >= 1)
                    at(g, X + side * W * mix(.6, .06, d), Y + mix(-H * .1, H * .66, inn(d, 1.5)), 0, 1, 1, () => rock(g, 8 * k * mix(1, .34, d), t / 80, 5));
                g.restore();
                if (u > 0 && u < 1)
                    at(g, mix(p.x - side * p.w * .3, X + side * W * .7, u), mix(p.y, Y, u) - Math.abs(Math.sin(u * 9)) * 6 * k, 0, 1, 1, () => rock(g, 8 * k, -side * t / 70, 5));
            }
            do1('fall', t >= FALL[1], () => { thump(w, me, 4); puffs(w, X, Y, 0, 3.1, 6, 110, 12); });
            for (let i = 0; i < 3; i++) {
                do1('o' + i, t >= OPEN[0] + i * 230 + 60, () => { puffs(w, X, Y, 0, 3.1, 6 + i * 2, 150 + 30 * i, 14); thump(w, me, 3 + i * 2); });
                do1('s' + i, t >= SHUT[0] + i * 180 + 60, () => puffs(w, X, Y, 0, 3.1, 4, 110, 12));
            }
            do1('deep', t >= STONE[1] + 420, () => { press(S, me.el, .16); for (let i = 7; i--;)
                F.spark(X + rnd(-4, 4), Y + H1(), rnd(-30, 30), rnd(-110, -40), 'paper', { life: rnd(.3, .6) }); });
        } };
    function H1() { return ry * .5; }
});
export const vanish = timed((w) => {
    const { S, F, hi: g, me, k } = w, dir = me.x > w.view.x ? -1 : 1, RX = 15 * k, RY = me.h * .5 + 15 * k, DROP = [40, 420], PASS = [640, 1620], LEAVE = [1620, 1960], BACK = [2660, 3040], END = 3120, do1 = once(), up = lift(w, me), a0 = dir > 0 ? me.l - 20 * k : me.l + me.w + 20 * k, a1 = dir > 0 ? me.l + me.w + 20 * k : me.l - 20 * k;
    return { ms: END, begin() { press(S, me.el, .3); }, step(t) {
            const q = both(part(t, ...PASS)), x = mix(a0, a1, q), f = part(t, ...DROP), y = mix(w.view.t - RY * 1.4, me.y, inn(f, 1.7)) - 10 * k * Math.abs(Math.sin((t - DROP[1]) / 52)) * Math.exp(-Math.max(0, t - DROP[1]) / 90) * (t > DROP[1] ? 1 : 0), lv = part(t, ...LEAVE), back = both(part(t, ...BACK)), sq = 1 - inn(lv, 1.5);
            do1('up', t >= PASS[0] - 40, () => up.up());
            if (sq > 0 && f > 0)
                at(g, x, y, 0, 1, 1, () => { g.globalAlpha = Math.min(1, sq * 3); hoop(g, RX * sq, RY * sq, 7 * k * mix(.6, 1, sq), dir < 0 ? false : true); g.globalAlpha = 1; });
            if (!up.off) {
                if (q < 1) {
                    g.save();
                    g.beginPath();
                    if (dir > 0)
                        g.rect(x, 0, S.w, S.h);
                    else
                        g.rect(0, 0, x, S.h);
                    g.clip();
                    up.draw({});
                    g.restore();
                }
                const e = q * (1 - back);
                if (e > 0) {
                    g.save();
                    g.beginPath();
                    if (dir > 0)
                        g.rect(0, 0, x, S.h);
                    else
                        g.rect(x, 0, S.w, S.h);
                    g.clip();
                    g.lineCap = 'round';
                    for (let i = 0; i < 40; i++) {
                        const u = i / 40, [px, py] = rim(me, u), z = .5 + .5 * Math.sin(u * TAU * 3 - t / 260);
                        if (z < .35)
                            continue;
                        const [qx, qy] = rim(me, u + .017);
                        g.beginPath();
                        g.moveTo(px + Math.sin(t / 130 + i) * 1.6, py + Math.cos(t / 150 + i) * 1.6);
                        g.lineTo(qx + Math.sin(t / 130 + i + 1) * 1.6, qy + Math.cos(t / 150 + i + 1) * 1.6);
                        g.strokeStyle = `rgba(222, 236, 255, ${.34 * z * e})`;
                        g.lineWidth = 1.8 * k;
                        g.stroke();
                    }
                    g.restore();
                    if (back > 0)
                        up.draw({}, back);
                }
            }
            if (sq > 0 && f > 0)
                at(g, x, y, 0, 1, 1, () => { g.globalAlpha = Math.min(1, sq * 3); hoop(g, RX * sq, RY * sq, 7 * k * mix(.6, 1, sq), dir < 0 ? true : false); g.globalAlpha = 1; });
            if (q > 0 && q < 1 && often(1)) {
                const s = rnd(-1, 1);
                F.spark(x - dir * RX * .3, me.y + s * me.h * .5, -dir * rnd(10, 90), rnd(-30, 30), 'gold', { life: rnd(.2, .5), fall: 0 });
            }
            do1('hit', t >= DROP[1], () => { thump(w, me, 5); fan(w, a0, me.y + RY, -Math.PI / 2, 1.5, 9, 220, 'gold'); });
            do1('off', t >= LEAVE[1] - 30, () => fan(w, a1, me.y, 0, 3.1, 12, 150, 'gold'));
            do1('home', t >= BACK[1], () => up.down(.2));
        } };
});
export const reveal = timed((w) => {
    const { S, F, hi: g, me, k } = w, dir = me.x > w.view.x ? -1 : 1, up = lift(w, me), HIDE = [0, 180], RAIN = [360, 1450], POP = 1880, ROLL = [2140, 2820], END = 3000, do1 = once(), dots = ([]);
    for (let i = 0; i < 620; i++) {
        const e = i < 330, u = rnd(0, 1), [x, y] = e ? rim(me, u, rnd(-4, 1) * k) : [me.l + rnd(.02, .98) * me.w, me.t + rnd(.08, .92) * me.h];
        dots.push({ x, y, T: mix(RAIN[0], RAIN[1], ((x - me.l) / me.w * .6 + rnd(0, .4))), r: rnd(.45, 1.15) * k, h: rnd(60, 130) * k });
    }
    return { ms: END, step(t) {
            do1('up', true, () => up.up());
            const show = both(part(t, POP, POP + 220));
            if (!up.off)
                up.draw({ y: -9 * k * hump(t, POP, POP + 280), sx: 1 + .04 * hump(t, POP, POP + 280) }, Math.max(1 - part(t, ...HIDE), show));
            if (t < POP + 300) {
                const fly = part(t, POP, POP + 300);
                for (const d of dots) {
                    const q = part(t, d.T - 260, d.T);
                    if (q <= 0)
                        continue;
                    const X = d.x + (d.x - me.x) * fly * .5, Y = d.y - d.h * (1 - inn(q, 1.4)) + fly * 24 * k + (d.y - me.y) * fly * .5;
                    g.fillStyle = `rgba(226, 206, 168, ${(q < 1 ? .55 : .9) * (1 - fly)})`;
                    g.fillRect(X - d.r, Y - d.r * .7, d.r * 2, d.r * 1.4);
                }
                if (t > RAIN[0] - 100 && t < RAIN[1] && often(.8))
                    F.puff('dust', me.l + me.w * clamp((t - RAIN[0]) / (RAIN[1] - RAIN[0]) + rnd(-.25, .25)), me.t - rnd(10, 50) * k, rnd(-20, 20), rnd(60, 150), 5 * k, rnd(12, 20) * k, rnd(.3, .6), { a: .45 });
            }
            if (t >= POP) {
                const s = (t - POP) / 1000, r = 13 * k, x0 = me.x + dir * me.w * .2, land = .26, q = part(t, ...ROLL), y = me.t + me.h + 6 * k;
                let X = x0 + dir * 70 * k * Math.min(s, land) / land, Y = s < land ? mix(me.y, y - r, s / land) - 60 * k * Math.sin(s / land * Math.PI) : y - r - Math.abs(Math.sin((s - land) / .11)) * 12 * k * Math.exp(-(s - land) / .09);
                X += dir * inn(q, 1.5) * (w.view.w * .9);
                const turn = Math.abs(Math.cos(t / 120)), z = q > 0 || s > land ? .78 : Math.max(.2, turn);
                g.save();
                at(g, X, Y, 0, 1, 1, () => { hoop(g, r * z, r, 4.4 * k, true); hoop(g, r * z, r, 4.4 * k, false); at(g, 0, 0, dir * X / r, z, 1, () => { g.beginPath(); g.arc(0, -r, 2.8 * k, 0, TAU); ink(g, '#7fe0ff', 1); }); });
                g.restore();
                do1('ring', s >= land, () => fan(w, X, y, -Math.PI / 2, 1.3, 9, 220, 'gold'));
            }
            do1('pop', t >= POP, () => { thump(w, me, 8); for (let i = 16; i--;) {
                const [x, y, nx, ny] = rimOf(me, rnd(0, 1), 0);
                F.puff('dust', x, y, nx * rnd(60, 180), ny * rnd(60, 180), 5 * k, rnd(12, 20) * k, rnd(.3, .6), { a: .7 });
            } });
            do1('home', t >= POP + 290, () => up.down(0));
            void S;
        } };
});
export const sphere = timed((w) => {
    var _a, _b;
    const { S, F, hi: g, me, k } = w, p = beside(w), wild = (((_b = (_a = w.opts) === null || _a === void 0 ? void 0 : _a.saves) === null || _b === void 0 ? void 0 : _b[0]) ? !w.opts.saves[0].ok : false), side = p.x >= me.x ? 1 : -1, r = 22 * k, BORN = [120, 620], EAT = [980, 1900], END = 3100, do1 = once(), up = lift(w, p), up2 = wild ? lift(w, me) : null, gap = side * (Math.abs(p.x - me.x) / 2), sx = p.el === me.el ? me.x + me.w * .5 : me.x + gap, sy = p.el === me.el ? me.y : (me.y + p.y) / 2;
    const tx = wild ? me.x + side * me.w * .3 : p.x - side * p.w * .22, ty = wild ? me.y : p.y - p.h * .14, prey = wild ? me : p, away = wild ? -1 : 1, GOLD = [2200, 2700];
    const pos = (t) => { const q = both(part(t, ...EAT)), z = inn(part(t, ...GOLD), 1.7); return ([mix(mix(sx, tx, q), away > 0 ? w.view.l + (side > 0 ? w.view.w + 60 * k : -60 * k) : sx, z) + shiver(t, 12) * 1.6 * k, mix(mix(sy, ty, q), away > 0 ? ty - 30 * k : sy, z) + shiver(t + 90, 10) * 1.6 * k]); };
    const bite = ([]);
    return { ms: END, begin() { go(w, me, 600, 2700, (t) => { const q = stay(t, 620, 900, 2200, 2650); return { x: -side * 4 * k * q + shiver(t, 24) * 1.4 * q, r: -side * 1.2 * q }; }, 80); }, step(t) {
            const q = out(part(t, ...BORN), 2.4), [x, y] = pos(t), gone = away < 0 ? both(part(t, 2620, 2960)) : 0, R = r * q * (1 - gone);
            do1('up', t >= EAT[0] - 20 && prey.el !== me.el, () => up.up());
            if (wild)
                do1('up2', t >= EAT[0] - 20, () => up2 === null || up2 === void 0 ? void 0 : up2.up());
            const L = wild ? up2 : up;
            if (t > EAT[0] && t < GOLD[1] && (!bite.length || Math.hypot(bite[bite.length - 1][0] - x, bite[bite.length - 1][1] - y) > 5 * k))
                bite.push([x, y]);
            if (L && !L.off && L.img) {
                const heal = both(part(t, 2440, 2980)), c = document.createElement('canvas'), z = 2;
                c.width = prey.w * z;
                c.height = prey.h * z;
                const o = (c.getContext('2d'));
                o.drawImage(L.img.own, 0, 0, c.width, c.height);
                o.globalCompositeOperation = 'destination-out';
                for (const [bx, by] of bite) {
                    o.beginPath();
                    o.arc((bx - prey.l) * z, (by - prey.t) * z, r * z * 1.02 * (1 - heal), 0, TAU);
                    o.fill();
                }
                const j = shiver(t, 26) * 1.5 * k * stay(t, EAT[0], EAT[0] + 100, EAT[1], EAT[1] + 200);
                g.drawImage(c, prey.l + j, prey.t, prey.w, prey.h);
            }
            if (R > 1) {
                g.lineCap = 'round';
                for (let i = 0; i < 14; i++) {
                    const u = ((t / 760 + i * .618) % 1), a = i * 2.4 + u * 1.7, d = R * mix(2.7, 1.04, u ** 1.4);
                    g.beginPath();
                    for (let j = 0; j <= 6; j++) {
                        const b = a + j * .07, e = d - j * R * .035;
                        g.lineTo(x + Math.cos(b) * e, y + Math.sin(b) * e);
                    }
                    g.strokeStyle = `rgba(206, 192, 240, ${.55 * Math.sin(u * Math.PI) * q})`;
                    g.lineWidth = 1.7 * k;
                    g.stroke();
                }
                const e = stay(t, EAT[0], EAT[0] + 160, EAT[1] - 60, EAT[1] + 160);
                if (e > 0)
                    for (let i = 0; i < 26; i++) {
                        const u = (t / (430 + i % 5 * 60) + i * .618) % 1, a = i * 2.4 + u * 2.6, d = R * mix(1.9 + i % 4 * .2, .96, u ** 1.6), c = Math.cos(a), n = Math.sin(a), z = (1.4 + i % 3 * .8) * k * (1 - u * .6) * e;
                        at(g, x + c * d, y + n * d, a + 1.2 + u, 1, 1, () => { g.fillStyle = i % 4 ? '#5d4f74' : '#efe3c8'; g.fillRect(-z * 1.5, -z * .6, z * 3, z * 1.2); });
                    }
                const l = g.createRadialGradient(x, y, R * .9, x, y, R * 1.5);
                l.addColorStop(0, 'rgba(196, 176, 255, .7)');
                l.addColorStop(.3, 'rgba(120, 96, 190, .24)');
                l.addColorStop(1, 'rgba(80, 60, 140, 0)');
                g.fillStyle = l;
                g.beginPath();
                g.arc(x, y, R * 1.5, 0, TAU);
                g.fill();
                g.beginPath();
                g.arc(x, y, R, 0, TAU);
                g.fillStyle = '#030206';
                g.fill();
                g.strokeStyle = 'rgba(234, 226, 255, .9)';
                g.lineWidth = 1.5 * k;
                g.stroke();
            }
            do1('born', t >= BORN[0], () => thump(w, me, 4));
            do1('eat', t >= EAT[0] + 260, () => thump(w, prey, 5, prey));
            do1('home', t >= END - 60, () => { up.down(.2); up2 === null || up2 === void 0 ? void 0 : up2.down(.2); });
            void S;
        } };
});
function pole(g, L, b, f = () => 0) {
    const n = 26, pt = (u) => ([(u - .5) * L, f(u)]);
    g.lineCap = g.lineJoin = 'round';
    for (const [z, c, d] of ([[2.5, '#21170f', 0], [2, '#6f7f3e', 0], [.7, '#b8c26c', -.5]])) {
        g.beginPath();
        for (let i = 0; i <= n; i++) {
            const [x, y] = pt(i / n);
            g.lineTo(x, y + d * b);
        }
        g.strokeStyle = c;
        g.lineWidth = b * z;
        g.stroke();
    }
    for (let i = 1; i < 22; i++) {
        const [x, y] = pt(i / 22);
        poly(g, [[x - b * .8, y], [x, y - b * .72], [x + b * .8, y], [x, y + b * .72]], true);
        g.fillStyle = i % 2 ? '#3f4b22' : '#8f9c50';
        g.fill();
    }
    for (const u of [.04, .9]) {
        const [x, y] = pt(u);
        g.beginPath();
        g.roundRect(x - b * .8, y - b * 1.25, b * 1.6, b * 2.5, b * .4);
        ink(g, METAL.gold[1], 1.2, METAL.gold[3]);
    }
    {
        const [x, y] = pt(1);
        g.beginPath();
        g.ellipse(x, y, b * 1.9, b * 1.45, 0, 0, TAU);
        ink(g, '#8f9c50', 1.6, '#21170f');
        g.beginPath();
        g.ellipse(x - b * .4, y - b * .5, b * .7, b * .35, 0, 0, TAU);
        g.fillStyle = '#dbe2a0';
        g.fill();
    }
}
function trail(w, p) {
    const { me, k } = w, n = 60, y0 = me.t + me.h + 5 * k, l = ([]), x1 = p.x < me.x ? p.l + p.w + 6 * k : p.l - 6 * k, end = p.el === me.el ? me.y : p.y, dx = x1 - me.x, dy = end - y0, d = Math.hypot(dx, dy) || 1;
    for (let i = 0; i <= n; i++) {
        const u = i / n, s = Math.sin(u * 6.9) * 15 * k * Math.sin(u * Math.PI) ** .6;
        l.push([me.x + dx * u - dy / d * s, y0 + dy * u + dx / d * s]);
    }
    const from = p.x < me.x ? (p.w + p.h / 2) / ((p.w + p.h) * 2) : 1 - p.h / 2 / ((p.w + p.h) * 2);
    for (let i = 1; i <= 60; i++) {
        const u = i / 60;
        l.push(rim(p, from + (p.x < me.x ? 1 : -1) * u * 1.25, (5 + u * 4) * k));
    }
    return l;
}
function furrow(w, l, a, b, al) {
    if (al <= 0 || b <= a)
        return;
    const i0 = Math.floor(a * (l.length - 1)), i1 = Math.ceil(b * (l.length - 1)), { k, hi: g } = w;
    g.save();
    g.globalAlpha = al;
    g.lineCap = g.lineJoin = 'round';
    for (const [W, c, d] of ([[17, 'rgba(8, 6, 12, .22)', 0], [12, 'rgba(8, 6, 12, .3)', -.5], [7, 'rgba(6, 4, 9, .42)', -1.2], [1.3, 'rgba(206, 190, 214, .5)', 6.4]])) {
        g.beginPath();
        for (let i = i0; i <= i1; i++)
            g.lineTo(l[i][0], l[i][1] + d * k);
        g.strokeStyle = c;
        g.lineWidth = W * k;
        g.stroke();
    }
    for (let i = i0; i < i1; i++) {
        const s = i % 2 ? 1 : -1, [x, y] = l[i], [X, Y] = l[i + 1], d = Math.hypot(X - x, Y - y) || 1, e = (8.5 + 2.4 * Math.sin(i * 3.7)) * k, z = (.9 + .7 * Math.sin(i * 7.3) ** 2) * k;
        g.fillStyle = i % 3 ? '#574a63' : '#8d7f9c';
        g.fillRect(x - (Y - y) / d * e * s, y + (X - x) / d * e * s, z * 1.6, z);
    }
    g.restore();
}
function under(w, l, p, head, T0, T1) { for (const c of cards(w)) {
    if (c.el === p.el)
        continue;
    const i = l.slice(0, 61).findIndex(([x, y]) => x > c.l - 4 && x < c.l + c.w + 4 && y > c.t - 4 && y < c.t + c.h + 4);
    if (i < 0)
        continue;
    const u = i / (l.length - 1) + .04, s = c.x > w.me.x ? 1 : -1;
    go(w, c, T0, T1, (t) => { const d = (head(t) - u) / .11, q = Math.exp(-d * d); return { y: -9 * w.k * q, r: s * 3.4 * q * Math.sin(d * 2) + s * q }; }, 90);
} }
export const pythonOut = timed((w) => {
    const { S, F, hi: g, me, k } = w, near = around(w, 9).filter((q) => Math.abs(q.y - me.y) > me.h * .6), p = near[Math.min(3, near.length - 1)] || beside(w), l = trail(w, p), THROW = [60, 520], SOFT = [560, 980], CRAWL = [980, 2050], SQ = [2180, 2420, 2660], OFF = [2860, 3240], END = 3300, do1 = once(), L = 128 * k, x0 = me.x, y0 = me.t + me.h + 5 * k, head = (t) => both(part(t, ...CRAWL)) * .5 + .5 * both(part(t, CRAWL[1] - 330, SQ[0] - 40));
    return { ms: END, begin() { press(S, me.el, .5); under(w, l, p, head, CRAWL[0], SQ[0]); if (p.el !== me.el)
            go(w, p, CRAWL[1] - 200, END, (t) => { const q = SQ.reduce((s, T) => s + stay(t, T - 90, T, T + 90, T + 220), 0); return { x: shiver(t, 30) * 1.8 * q, y: -3 * k * q, sx: 1 - .1 * q, sy: 1 + .05 * q - .14 * q, r: shiver(t, 14) * 1.4 * q }; }, 90); }, step(t) {
            const f = part(t, ...THROW), s = part(t, ...SOFT), gone = part(t, CRAWL[0], CRAWL[0] + 300);
            if (f > 0 && gone < 1) {
                const y = mix(me.y, y0, f) - Math.sin(f * Math.PI) * 92 * k - 13 * k * Math.abs(Math.sin((t - THROW[1]) / 60)) * Math.exp(-Math.max(0, t - THROW[1]) / 80) * (f >= 1 ? 1 : 0);
                g.save();
                g.globalAlpha = 1 - gone;
                at(g, x0, y, f < 1 ? (1 - f) * 8 : .12 * Math.sin((t - THROW[1]) / 40) * Math.exp(-(t - THROW[1]) / 70), 1, 1, () => pole(g, L, 5.6 * k, (u) => Math.sin(u * 9 - t / 90) * 13 * k * both(s)));
                g.restore();
            }
            const h = head(t), off = both(part(t, ...OFF));
            if (h > 0) {
                furrow(w, l, 0, h, 1 - off);
                const [x, y] = l[Math.min(l.length - 1, Math.round(h * (l.length - 1)))];
                if (h < 1 && often(1))
                    puffs(w, x, y, 0, 3.1, 1, 70, 13);
                if (h < 1) {
                    g.save();
                    shade(g, x, y - 8 * k, 13 * k, 8 * k, .5);
                    g.restore();
                }
            }
            do1('knock', t >= THROW[1], () => { thump(w, me, 8); fan(w, x0, y0, -Math.PI / 2, 1.6, 12, 230, 'leaf'); puffs(w, x0, y0, 0, 3.1, 8, 130); });
            SQ.forEach((T, i) => do1(i, t >= T - 40, () => { thump(w, p, 5 + i * 2, p); for (let j = 8; j--;) {
                const [x, y] = rim(p, rnd(0, 1), 6 * k);
                F.spark(x, y, (x - p.x) * rnd(.5, 1.6), (y - p.y) * rnd(1, 3), 'paper');
            } }));
        } };
});
export const pythonBack = timed((w) => {
    const { S, F, hi: g, me, k } = w, near = around(w, 9).filter((q) => Math.abs(q.y - me.y) > me.h * .6), p = near[Math.min(3, near.length - 1)] || beside(w), l = trail(w, p).slice(0, 61), CRAWL = [120, 1350], STIFF = [1430, 1760], UP = [1800, 2100], KNOCK = [2260, 2440], DOWN = [2560, 2860], END = 3000, do1 = once(), L = 116 * k, y0 = me.t + me.h + 5 * k, head = (t) => 1 - both(part(t, ...CRAWL)), foot = stand(w, L);
    return { ms: END, begin() { under(w, [...l, ...l], p, (t) => head(t) * .5, 0, CRAWL[1] + 100); go(w, me, CRAWL[1], END, (t) => ({ y: -5 * k * hump(t, CRAWL[1], STIFF[1]) + 5 * k * shocks(t, [KNOCK[0], KNOCK[1], DOWN[1]], 80) }), 70); }, step(t) {
            const h = head(t);
            if (h > 0) {
                furrow(w, l, h, Math.min(1, h + .5 * part(t, 0, 300)), 1 - part(t, CRAWL[1] - 60, CRAWL[1]));
                const [x, y] = l[Math.round(h * 60)];
                if (often(1))
                    puffs(w, x, y, 0, 3.1, 1, 70, 13);
            }
            const s = part(t, ...STIFF), u = both(part(t, ...UP)), d = inn(part(t, ...DOWN), 1.8), hop = 26 * k * (hump(t, UP[1], KNOCK[0]) + .7 * hump(t, KNOCK[0], KNOCK[1]));
            if (t > CRAWL[1] - 60 && d < 1) {
                const wave = Math.exp(-s * 5) * (1 - s), x = me.x, y = mix(y0, foot - L / 2, u) - hop + d * L;
                g.save();
                if (d > 0) {
                    g.beginPath();
                    g.rect(0, 0, S.w, foot + 1);
                    g.clip();
                }
                g.globalAlpha = part(t, CRAWL[1] - 60, CRAWL[1] + 60);
                at(g, x, y, -Math.PI / 2 * u, 1, 1, () => pole(g, L, 5.6 * k, (q) => Math.sin(q * 9 - t / 70) * 15 * k * wave));
                g.restore();
            }
            do1('stiff', t >= STIFF[0] + 90, () => { thump(w, me, 7, me); fan(w, me.x, y0, 0, 3.1, 18, 260, 'leaf'); });
            KNOCK.forEach((T, i) => do1(i, t >= T, () => { thump(w, me, 7 + i * 4); puffs(w, me.x, foot, 0, 3.1, 7, 130); fan(w, me.x, foot, -Math.PI / 2, 1.5, 9, 240, 'leaf'); }));
            do1('in', t >= DOWN[1], () => { thump(w, me, 6); for (let i = 10; i--;)
                F.spark(me.x, me.y, rnd(-130, 130), rnd(-150, 0), 'leaf'); });
        } };
});
export const WAYS = {
    'bag-of-beans-k1': [bean, 3000], 'decanter-of-endless-water-b1': [pourWater, 3200], 'deck-of-many-things-k1': [drawCard, 3060], 'deck-of-many-things-k2': [cardGift, 2980],
    'horn-of-valhalla-silver-m1': [hornSilver, 3500], 'horn-of-valhalla-brass-m1': [hornBrass, 3500], 'horn-of-valhalla-bronze-m1': [hornBronze, 3500], 'horn-of-valhalla-iron-m1': [hornIron, 3600],
    'portable-hole-b1': [portableHole, 3080], 'ring-of-invisibility-b1': [vanish, 3120], 'ring-of-invisibility-b2': [reveal, 3000], 'sphere-of-annihilation-b1': [sphere, 3100], 'staff-of-the-python-k1': [pythonOut, 3300], 'staff-of-the-python-k2': [pythonBack, 3000],
};
