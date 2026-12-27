// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/fighter.js
import { part, mix, inn, out, both, rnd, clamp, press, shove } from '../kit.js';
import { tug } from '../holds/world.js';
import { foe, round } from '../holds/first.js';
import { other } from '../ways.js';
import { often, timed, times } from './circle1-draw.js';
import { sword } from './cantrips-draw.js';
import { hand, runes } from './rogue-draw.js';
import { axe, spear } from './ranger-draw.js';
import { cards, dust, go, hump, on, rest, roomy } from './spells3a-kit.js';
import { at, arrow, buckler, chalk, hoof, ink, jolt, lance, lay, mace, poly, reach, spring, TAU, twin } from './fighter-draw.js';
import { fan, hop01, lift, over, thump } from './fighter-kit.js';
import * as gifts from './fighter-gifts.js';
export const actionSurge = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 125), D = Math.hypot(p.x - me.x, p.y - me.y) || 1, X = (p.x - me.x) / D, Y = (p.y - me.y) / D, gap = Math.max(18, Math.min(D * .5, D - Math.abs(X) * me.w * .8 - Math.abs(Y) * me.h * .7)), A = Math.min(gap, 74 * k), HIT = [150, 430], SET = 250, HOME = 720, side = Math.sign(X) || 1, b = lift(w, me);
    const did = [false, false];
    const pose = (t) => {
        if (t < HIT[0]) {
            const q = part(t, 0, HIT[0]), z = q < .4 ? -both(q / .4) * .14 : mix(-.14, 1, inn((q - .4) / .6, 1.7));
            return { d: A * z, r: side * 5 * Math.max(0, z), s: q > .4 ? .1 : -.06 * q };
        }
        if (t < SET) {
            const q = out(part(t, HIT[0], SET), 2);
            return { d: mix(A, A * .3, q), r: side * mix(5, -7, q), s: -.05 * q };
        }
        if (t < HIT[1]) {
            const q = part(t, SET, HIT[1]), z = q < .5 ? mix(.3, .12, both(q * 2)) : mix(.12, 1.22, inn((q - .5) * 2, 1.9));
            return { d: A * z, r: side * mix(-7, 9, inn(q, 2)), s: q > .5 ? .16 : -.12 * q };
        }
        const q = both(part(t, HIT[1] + 50, HOME));
        return { d: A * 1.22 * (1 - q), r: side * 9 * (1 - q), s: 0 };
    };
    return { ms: HOME + 220, begin() { b.up(); if (p.el !== me.el)
            go(w, p, 0, HOME + 200, (t) => { const a = jolt(t, HIT[0], 80, 26) * 8, c = jolt(t, HIT[1], 150, 34) * 24 * k; return { x: X * (a + c), y: Y * (a + c), r: side * (a * .3 + c * .28), sx: 1 - .003 * Math.abs(c), sy: 1 - .003 * Math.abs(c) }; }, 60); }, step(t) {
            if (b.off)
                return;
            const q = pose(t), a = Math.atan2(Y, X);
            for (let i = 1; i < 5; i++) {
                const o = pose(t - i * 16);
                if (q.d - o.d > 9)
                    b.draw({ x: X * o.d, y: Y * o.d, r: o.r }, .16 - i * .028);
            }
            b.draw({ x: X * q.d, y: Y * q.d - Math.abs(q.r) * .5, r: q.r, sx: 1 + q.s * Math.abs(X) - .06 * Math.max(0, -q.s), sy: 1 + q.s * Math.abs(Y) * .5 - .5 * Math.max(0, -q.s) });
            HIT.forEach((T, i) => { if (did[i] || t < T)
                return; did[i] = true; const x = me.x + X * (A + me.w * .5 * Math.abs(X)), y = me.y + Y * (A + me.h * .5 * Math.abs(Y)); thump(w, p, i ? 15 : 6, me); fan(w, x, y, a, i ? 1.3 : .9, i ? 46 : 16, i ? 620 : 300); if (i)
                for (let j = 6; j--;)
                    F.shard(x, y, X * rnd(60, 300) + rnd(-120, 120), Y * rnd(60, 300) + rnd(-160, 40), rnd(2, 4.6) * k, ['#e8d8bc', '#8b7355', '']); });
            if (t > SET - 60 && t < SET + 70)
                for (let i = times(2.2); i--;)
                    F.puff('dust', me.x - side * me.w * .3, me.t + me.h, -X * rnd(60, 220) + rnd(-40, 40), rnd(-50, 10), 5 * k, rnd(12, 22) * k, rnd(.3, .5), { a: .8 });
            if (t > HIT[1] - 90 && t < HIT[1])
                for (let i = times(1.6); i--;) {
                    const z = rnd(-.5, .5);
                    F.dot('s', me.x + X * q.d - Y * me.w * z - X * me.w * .4, me.y + Y * q.d + X * me.h * z - Y * me.h * .4, -X * 160, -Y * 160, { ramp: [[.5, '#fff3d6'], [1, '#e7a95e']], r: rnd(.7, 1.4), life: .16, len: .1 });
                }
            if (t >= HOME) {
                b.down(.5);
                for (let i = 10; i--;) {
                    const s = i % 2 ? 1 : -1;
                    F.puff('fog', me.x + s * me.w * .5, me.y + rnd(-.2, .3) * me.h, s * rnd(50, 170), rnd(-60, -10), 5 * k, rnd(13, 24) * k, rnd(.35, .55), { a: .5 });
                }
            }
        } };
});
export const knowEnemy = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = roomy(w, 24 * k, 130), AT = [90, 390, 690], WIPE = 1040, DO = [1080, 1230, 1380], END = 1620, dir = Math.sign(p.x - me.x) || 1;
    const pose = [{ x: -dir * 15 * k, y: 3, r: -dir * 9 }, { x: dir * 9 * k, y: -13 * k, r: dir * 13 }, { x: dir * 2, y: 7 * k, r: 0, sx: 1.06, sy: .82 }];
    const mixed = (t, T, hold, move, m) => { let q = ({ x: 0, y: 0, r: 0, sx: 1, sy: 1 }); const seq = [...T.map((x, i) => ({ x, p: pose[i] })), { x: T[2] + hold + move, p: {} }]; for (const s of seq) {
        const z = out(part(t, s.x, s.x + move), 2.6);
        if (z <= 0)
            break;
        const n = ({ x: 0, y: 0, r: 0, sx: 1, sy: 1, ...s.p });
        q = { x: mix(q.x, n.x * m, z), y: mix(q.y, n.y, z), r: mix(q.r, n.r * m, z), sx: mix(q.sx, n.sx, z), sy: mix(q.sy, n.sy, z) };
    } return q; };
    const box = Array.from({ length: 49 }, (_, i) => { const [x, y] = round(p, i / 48, 3); return ([x - p.x, y - p.y]); });
    const done = [false, false, false];
    return { ms: END, begin() { press(S, me.el, .25); if (p.el !== me.el)
            go(w, p, 0, WIPE, (t) => mixed(t, AT, 190, 110, 1), 60); go(w, me, DO[0] - 30, END, (t) => mixed(t, DO, 70, 80, dir > 0 ? 1 : -1), 50); }, step(t) {
            AT.forEach((T, i) => { var _a; const q = part(t, T + 110, T + 300), old = AT.filter((x) => t > x + 110).length - 1 - i, off = part(t, WIPE + i * 50, WIPE + 130 + i * 50); if (q <= 0 || off >= 1)
                return; const n = Math.max(2, Math.round(q * 48) + 1); on(g, p, pose[i], () => chalk(g, box.slice(0, n), 2.6 * k, (1 - .22 * Math.max(0, old)) * (1 - off))); if (q < 1) {
                const [bx, by] = box[n - 1], a = (pose[i].r || 0) * Math.PI / 180, x = p.x + (pose[i].x || 0) + Math.cos(a) * bx - Math.sin(a) * by, y = p.y + (pose[i].y || 0) + (Math.sin(a) * bx + Math.cos(a) * by) * ((_a = pose[i].sy) !== null && _a !== void 0 ? _a : 1);
                at(g, x, y, -.9, 1, 1, () => { g.beginPath(); g.roundRect(0, -3.6 * k, 19 * k, 7.2 * k, 2.5); ink(g, '#f6f2e8', 1.4); });
                if (often(.7))
                    F.shard(x, y, rnd(-30, 30), rnd(0, 50), rnd(1, 2.2), ['#f6f2e8', '#cfc8ba', ''], { life: .4, vz: 0, fall: 320 });
            } });
            DO.forEach((T, i) => { if (done[i] || t < T + 80)
                return; done[i] = true; const q = pose[i], m = dir > 0 ? 1 : -1; for (let j = 12; j--;) {
                const [x, y, nx, ny] = round(me, rnd(0, 1), 2);
                F.puff('dust', x + (q.x || 0) * m, y + (q.y || 0), nx * rnd(40, 130), ny * rnd(40, 130) - 20, 3 * k, rnd(7, 13) * k, rnd(.2, .36), { a: .65 });
            } if (i === 2)
                thump(w, me, 6); });
            if (t > WIPE && t < WIPE + 200)
                for (let i = times(2); i--;) {
                    const [x, y, nx, ny] = round(p, rnd(0, 1), rnd(0, 12));
                    F.puff('dust', x, y, nx * 60 + (me.x - p.x) * .5, ny * 60 + (me.y - p.y) * .5, 4 * k, rnd(9, 15) * k, .4, { a: .6 });
                }
        } };
});
const BOND = ['#1c3f6e', '#2f78b8', '#e6fbff'];
export const bondRitual = timed((w) => {
    const { S, F, hi: g, me, k } = w, L = Math.min(me.w * .95, 128 * k), DOWN = [40, 360], WIND = [420, 900], BURN = 960, SINK = [1090, 1330], END = 1560, x = me.x, tip = me.y - me.h * .02;
    let stuck = false, burnt = false, gone = false;
    const y = (t) => (t < DOWN[1] ? mix(-L * 1.6, tip - L, inn(over(t, DOWN), 1.8)) : tip - L + inn(over(t, SINK), 2.2) * L * 1.45);
    return { ms: END - 60, begin() { go(w, me, DOWN[1], END, (t) => { const h = jolt(t, DOWN[1], 70, 24), s = over(t, SINK), z = Math.sin(part(t, SINK[1] - 40, END) * Math.PI) * Math.exp(-part(t, SINK[1], END)); return { y: 5 * h + 5 * hop01(t, SINK) + 7 * z, sx: 1 + .03 * h + .03 * z, sy: 1 - .06 * h - .05 * s * (1 - s) * 4 - .08 * z }; }, 60); }, step(t) {
            const Y = y(t);
            if (t < SINK[1] + 40) {
                g.save();
                if (t >= DOWN[1]) {
                    g.beginPath();
                    g.rect(0, 0, S.w, tip + 2);
                    g.clip();
                }
                const hum = t > BURN && t < SINK[0] ? Math.sin(t / 9) * 1.4 : t > DOWN[1] ? jolt(t, DOWN[1], 110, 14) * .05 : 0;
                at(g, x + (t > BURN ? hum : 0), Y, Math.PI / 2 + (t < BURN ? hum : 0), 1, 1, () => sword(g, L, 7.4 * k));
                const q = over(t, WIND), tight = both(part(t, WIND[1], BURN)), hot = t < BURN ? 0 : Math.exp(-(t - BURN) / 240);
                if (q > 0 && t < BURN) {
                    const N = 64, turn = 3.2, pts = (front) => { const all = []; let run = []; for (let i = 0; i <= N * q; i++) {
                        const u = i / N, a = u * turn * TAU + t / 520, f = Math.cos(a) > 0;
                        if (f === front)
                            run.push([x + Math.sin(a) * mix(24, 8.5, Math.max(tight, u * .3)) * k, tip - u * L * .96]);
                        else if (run.length) {
                            all.push(run);
                            run = [];
                        }
                    } if (run.length)
                        all.push(run); return all; };
                    for (const f of [false, true]) {
                        if (f) {
                            g.save();
                            at(g, x, Y, Math.PI / 2 + (t < BURN ? hum : 0), 1, 1, () => sword(g, L, 7.4 * k));
                            g.restore();
                        }
                        for (const r of pts(f))
                            if (r.length > 1) {
                                g.globalAlpha = f ? 1 : .5;
                                runes(g, (r), (f ? 10 : 7) * k, BOND, t / 14);
                                g.globalAlpha = 1;
                            }
                    }
                }
                if (t >= BURN)
                    for (let i = 0; i < 6; i++) {
                        const yy = tip - L * (.14 + i * .14) + (Y - (tip - L)), s = 5.2 * k;
                        if (yy > tip)
                            continue;
                        g.lineCap = 'round';
                        for (const [lw, c] of ([[4.4 * k, `rgba(90, 190, 255, ${.3 + .6 * hot})`], [1.8 * k, hot > .4 ? '#ffffff' : '#2f78b8']])) {
                            g.strokeStyle = c;
                            g.lineWidth = lw;
                            g.beginPath();
                            g.moveTo(x - s * .7, yy - s * (i % 2 ? 1 : .2));
                            g.lineTo(x + s * .7, yy + s * (i % 3 ? .3 : -.6));
                            g.moveTo(x, yy - s);
                            g.lineTo(x, yy + s);
                            g.stroke();
                        }
                    }
                g.restore();
            }
            if (!stuck && t >= DOWN[1]) {
                stuck = true;
                thump(w, me, 8);
                fan(w, x, tip, -Math.PI / 2, 1.3, 26, 380);
            }
            if (q01(t, WIND) && often(.8))
                F.spark(x + rnd(-20, 20) * k, tip - over(t, WIND) * L, rnd(-70, 70), rnd(-40, 60), 'mana', { fall: 120 });
            if (!burnt && t >= BURN) {
                burnt = true;
                for (let i = 34; i--;) {
                    const yy = tip - rnd(0, L);
                    F.spark(x, yy, rnd(-300, 300), rnd(-90, 40), 'mana', { life: rnd(.2, .45), fall: 60 });
                }
                thump(w, me, 5);
            }
            if (!gone && t >= SINK[1]) {
                gone = true;
                thump(w, me, 11);
                for (let i = 26; i--;) {
                    const [X, Yy, nx, ny] = round(me, rnd(0, 1), 1);
                    F.spark(X, Yy, nx * rnd(60, 260), ny * rnd(60, 260), 'mana', { life: rnd(.25, .5), fall: 40 });
                }
            }
            const lit = t < SINK[1] ? 0 : 1 - part(t, SINK[1], END - 30);
            if (lit > 0) {
                g.beginPath();
                g.roundRect(me.l, me.t, me.w, me.h, 9);
                g.strokeStyle = `rgba(150, 220, 255, ${lit})`;
                g.lineWidth = 2.6 * k;
                g.stroke();
            }
        } };
});
const q01 = (t, [a, b]) => t > a && t < b;
export const bondSummon = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, dir = me.x < v.x ? 1 : -1, up = me.y - 78 * k > 10 ? -1 : 1, s = 19 * k, L = Math.min(118 * k, dir > 0 ? S.w - me.x - 20 : me.x - 20), RISE = [60, 260], GRAB = 380, FORM = [390, 560], SWING = [820, 960], BACK = [1040, 1220], a0 = up < 0 ? -Math.PI / 2 : Math.PI / 2;
    let shut = false, cut = false, home = false;
    const X = (t) => me.x - dir * me.w * .2 + dir * 26 * k * hump(t, SWING[0], BACK[0]);
    const high = (t) => 62 * k * spring(over(t, RISE)) * (1 - inn(over(t, BACK), 2)) - 26 * k * (t > FORM[0] ? hump(t, FORM[0] + 40, 780) : 0);
    const blade = (t) => { const sag = .62 * hump(t, FORM[0] + 40, 780), sw = both(over(t, SWING)); return (dir > 0 ? 0 : Math.PI) + dir * (-.35 * up * -1 + sag * 1 - 1.5 * part(t, 700, SWING[0]) + 2.4 * sw); };
    return { ms: BACK[1] + 160, begin() { go(w, me, 0, BACK[1] + 180, (t) => { const h = jolt(t, 60, 80, 30) * -up * -4, b = 7 * hump(t, FORM[0] + 60, 760), e = 6 * hump(t, BACK[1] - 30, BACK[1] + 160); return { x: dir * 5 * hop01(t, SWING), y: h + b * .5 + e, r: dir * b * .35 }; }, 50); }, step(t) {
            if (t > BACK[1]) {
                if (!home) {
                    home = true;
                    thump(w, me, 6);
                    fan(w, X(t), me.y, a0, 1.2, 16, 260, 'mana');
                }
                return;
            }
            const h = high(t), x = X(t), y = me.y + up * (h + me.h * .1), curl = part(t, GRAB - 50, GRAB), made = over(t, FORM), a = blade(t), out1 = over(t, BACK);
            if (made > 0) {
                const show = (from, to) => { g.beginPath(); g.rect(from, -40 * k, to - from, 80 * k); g.clip(); };
                g.save();
                g.translate(x, y);
                g.rotate(a);
                g.save();
                show(-50 * k, mix(-34 * k, L + 6, made));
                sword(g, L, 6.8 * k);
                g.restore();
                if (made < 1) {
                    const e = mix(-30 * k, L, made);
                    g.beginPath();
                    g.moveTo(e, -13 * k);
                    g.quadraticCurveTo(e + 9 * k, 0, e, 13 * k);
                    g.strokeStyle = '#e6fbff';
                    g.lineWidth = 3.4 * k;
                    g.lineCap = 'round';
                    g.stroke();
                    for (let i = times(3); i--;) {
                        const r = rnd(30, 74) * k, b = rnd(0, TAU), X0 = x + Math.cos(a) * e, Y0 = y + Math.sin(a) * e;
                        F.dot('s', X0 + Math.cos(b) * r, Y0 + Math.sin(b) * r, -Math.cos(b) * r * 5, -Math.sin(b) * r * 5, { ramp: [[.4, '#5ab4ec'], [1, '#ffffff']], r: rnd(.8, 1.6), life: .18, drag: 0, len: .03 });
                    }
                }
                g.restore();
            }
            g.save();
            g.beginPath();
            g.rect(0, up < 0 ? 0 : me.t + me.h - 2, S.w, up < 0 ? me.t + 2 : S.h);
            g.clip();
            const la = mix(a0, a + dir * .5 * up, made * .35), arm = Math.max(1.2, h / s);
            at(g, x, y, la, 1, dir * -up, () => hand(g, s, { curl: mix(.02, .92, curl), arm: arm + .5, c: ['#2b3242', '#8f9bb0', '#eef3fa', '#b3303f'] }));
            g.restore();
            if (!shut && t >= GRAB) {
                shut = true;
                thump(w, me, 5);
            }
            if (t > SWING[0] && t < SWING[1] + 90) {
                const q = part(t, SWING[0], SWING[1]), z = part(t, SWING[1], SWING[1] + 90), b0 = blade(SWING[0]);
                g.save();
                g.translate(x, y);
                g.beginPath();
                g.arc(0, 0, L * .95, Math.min(b0, a), Math.max(b0, a));
                g.arc(dir * 8, 6, L * .62, Math.max(b0, a), Math.min(b0, a), true);
                g.closePath();
                g.fillStyle = `rgba(214, 242, 255, ${.55 * Math.min(1, q * 3) * (1 - z)})`;
                g.fill();
                g.restore();
            }
            if (!cut && t >= SWING[1]) {
                cut = true;
                shove(S, { x: x + Math.cos(a) * L * .7, y: y + Math.sin(a) * L * .7 }, { push: 8, far: 100, list: rest(w) });
            }
            if (out1 > 0 && often(.7))
                F.spark(x, me.y, rnd(-90, 90), up * rnd(20, 90), 'mana');
        } };
});
export const curvingShot = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, l = cards(w).sort((a, b) => Math.abs(Math.hypot(a.x - me.x, a.y - me.y) - 120) - Math.abs(Math.hypot(b.x - me.x, b.y - me.y) - 120)), one = l[0] || me, two = l.slice(1).sort((a, b) => Math.abs(Math.hypot(a.x - one.x, a.y - one.y) - 170) - Math.abs(Math.hypot(b.x - one.x, b.y - one.y) - 170))[0] || one, PASS = 190, HIT = 690, OUT = 1010, L = 54 * k, side = one.x >= me.x ? 1 : -1;
    const n = Math.atan2(one.y - me.y, one.x - me.x), off = ([one.x - Math.sin(n) * (one.h * .5 + 12 * k), one.y + Math.cos(n) * (one.h * .5 + 12 * k)]), turn = ([clamp(off[0] + Math.cos(n) * 210 * k, v.l + 24, v.l + v.w - 24), clamp(off[1] + Math.sin(n) * 170 * k - 60 * k, 24, S.h - 24)]);
    const K = ([[me.x, me.y], [me.x, me.y], off, turn, [mix(turn[0], two.x, .45) + side * 70 * k, mix(turn[1], two.y, .5) - 70 * k], [two.x, two.y], [two.x, two.y]]), way = (q) => { const z = clamp(q) * (K.length - 3), i = Math.min(K.length - 4, Math.floor(z)), u = z - i, [a, b, c, d] = K.slice(i, i + 4), f = (j) => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u); return ([f(0), f(1)]); };
    const time = (t) => (t < PASS ? .25 * inn(part(t, 30, PASS), 1.3) : t < 440 ? mix(.25, .56, out(part(t, PASS, 440), 1.5)) : mix(.56, 1, inn(part(t, 440, HIT), 1.7)));
    let hit = false, by = false;
    return { ms: OUT + 60, begin() { press(S, me.el, .4); if (one.el !== me.el)
            go(w, one, PASS - 60, PASS + 360, (t) => { const q = hump(t, PASS - 60, PASS + 360); return { x: Math.sin(n) * 9 * q, y: -Math.cos(n) * 9 * q, r: side * 5 * q }; }, 24); }, step(t) {
            const q = time(t);
            if (t < HIT + 90) {
                const tail = Math.max(0, q - .3 * (1 - part(t, HIT, HIT + 90)) - part(t, HIT, HIT + 90) * .3), a = part(t, 60, 200) * (1 - part(t, HIT, HIT + 90));
                for (const [e, lw, c] of ([[-9, 2.2, '143, 233, 255'], [0, 5, '90, 180, 236'], [9, 2.2, '143, 233, 255']])) {
                    g.lineCap = 'round';
                    for (let i = 0; i < 16; i++) {
                        const u0 = mix(tail, q, i / 16), u1 = mix(tail, q, (i + 1) / 16), [x0, y0] = way(u0), [x1, y1] = way(u1), b = Math.atan2(y1 - y0, x1 - x0), s = Math.sin(i * .9 + t / 60) * 3;
                        g.strokeStyle = `rgba(${c}, ${a * .6 * (i / 16)})`;
                        g.lineWidth = lw * k * (i / 16);
                        g.beginPath();
                        g.moveTo(x0 - Math.sin(b) * (e + s) * k, y0 + Math.cos(b) * (e + s) * k);
                        g.lineTo(x1 - Math.sin(b) * (e + s) * k, y1 + Math.cos(b) * (e + s) * k);
                        g.stroke();
                    }
                }
            }
            const [x, y] = way(q), [x0, y0] = way(Math.max(0, q - .012)), a = q > .02 ? Math.atan2(y - y0, x - x0) : n, fall = part(t, OUT - 130, OUT), sh = hit ? Math.sin((t - HIT) / 12) * .16 * Math.exp(-(t - HIT) / 110) : 0;
            if (t > 30 && fall < 1) {
                g.globalAlpha = 1 - fall;
                g.save();
                if (q < .1) {
                    g.beginPath();
                    g.rect(0, 0, S.w, S.h);
                    g.roundRect(me.l, me.t, me.w, me.h, 9);
                    g.clip('evenodd');
                }
                at(g, x + (hit ? Math.cos(a) * 8 * k : 0), y + (hit ? Math.sin(a) * 8 * k : 0) + inn(fall, 2) * 40, a + sh + fall * .5, 1, 1, () => arrow(g, L, 5.4 * k));
                g.restore();
                g.globalAlpha = 1;
            }
            if (!by && t >= PASS) {
                by = true;
                for (let i = 9; i--;)
                    F.spark(off[0], off[1], Math.cos(n) * rnd(60, 260), Math.sin(n) * rnd(60, 260) + rnd(-60, 60), 'mana', { fall: 0 });
            }
            if (t > PASS && t < HIT && often(.8))
                F.spark(x, y, rnd(-50, 50), rnd(-50, 50), 'mana', { fall: 0 });
            if (!hit && t >= HIT) {
                hit = true;
                tug(S, two.el, Math.cos(a) * 15, Math.sin(a) * 15, 320, side * 4);
                thump(w, two, 10);
                fan(w, x, y, a + Math.PI, 1.1, 34, 460, 'mana');
            }
        } };
});
export const unwavering = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 165), a = Math.atan2(p.y - me.y, p.x - me.x), C = Math.cos(a), N = Math.sin(a), dir = Math.sign(C) || 1, L = 150 * k, SIGN = 230, HIT = 560, HOLD = 800, BACK = 1010, END = 1290, mx = p.x - C * p.w * .12, my = p.y - N * p.h * .12, D = Math.hypot(mx - me.x, my - me.y), m = 11 * k, READY = 390, back = Math.min(C > .05 ? me.x / C : C < -.05 ? (S.w - me.x) / -C : 1e9, N > .05 ? me.y / N : N < -.05 ? (S.h - me.y) / -N : 1e9) + 14;
    let hit = false, fell = false;
    const rear = (t) => out(part(t, HIT, HIT + 130), 2) * (1 - inn(part(t, HOLD, HOLD + 190), 2.4));
    return { ms: END, begin() { go(w, me, 0, END, (t) => { const q = both(part(t, SIGN, HIT - 130)) * (1 - inn(part(t, HIT - 130, HIT), 2)), f = inn(part(t, HIT - 130, HIT), 2) * (1 - both(part(t, HOLD, BACK))), j = jolt(t, HIT, 60, 18) * 4; return { x: C * (-10 * q + 13 * f - j) * k, y: N * (-10 * q + 13 * f - j) * k, r: dir * (-2 * q + 3 * f) }; }, 60); if (p.el !== me.el)
            go(w, p, HIT, END, (t) => { const q = rear(t), b = hump(t, HOLD + 190, END); return { x: C * 9 * k * q, y: -13 * k * q + N * 10 * q + 4 * b, r: dir * 13 * q, sx: 1 + .03 * b, sy: 1 - .09 * b }; }, 60); }, step(t) {
            const al = 1 - part(t, HIT + 40, HIT + 140);
            if (al > 0)
                on(g, { x: mx, y: my }, {}, () => { for (const [i, s] of [[0, 1], [1, -1]]) {
                    const q = out(part(t, 40 + i * 95, 125 + i * 95), 1.6);
                    if (q > 0)
                        chalk(g, [[-m * s, -m], [mix(-m * s, m * s, q), mix(-m, m, q)]], 4.6 * k, al);
                } });
            if (t < SIGN && often(.7))
                F.shard(mx + rnd(-m, m), my + rnd(-m, m), rnd(-40, 40), rnd(0, 60), rnd(1, 2), ['#f6f2e8', '#cfc8ba', ''], { life: .35, vz: 0, fall: 320 });
            const d = t < READY ? mix(-back, D * .22, out(part(t, SIGN - 60, READY), 1.8)) : t < HIT ? mix(D * .22, D, inn(part(t, READY, HIT), 2) - .28 * hump(t, READY, HIT)) : t < HOLD ? D + 14 * k * rear(t) : mix(D + 10 * k, -back, inn(part(t, HOLD, BACK), 1.6));
            if (t > SIGN - 60 && t < BACK) {
                g.save();
                g.beginPath();
                g.rect(0, 0, S.w, S.h);
                g.roundRect(me.l, me.t, me.w, me.h, 9);
                g.clip('evenodd');
                at(g, me.x + C * d, me.y + N * d, a + (hit ? jolt(t, HIT, 90, 16) * .035 : 0), 1, dir, () => lance(g, L, 6 * k, t));
                g.restore();
            }
            if (!hit && t >= HIT) {
                hit = true;
                thump(w, p, 13, me);
                fan(w, mx, my, a + Math.PI, 1.2, 40, 520);
                for (let i = 9; i--;)
                    F.shard(mx, my, C * rnd(-60, 260) + rnd(-120, 120), rnd(-260, 30), rnd(2, 5) * k, ['#e9ddc6', '#b3303f', '']);
            }
            if (!fell && t >= HOLD + 190) {
                fell = true;
                thump(w, p, 11);
                dust(w, p.x, p.t + p.h, p.w * .6, 14);
            }
        } };
});
export const wardingManeuver = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = roomy(w, 60 * k, 140), a = .95, C = Math.cos(a), N = Math.sin(a), r = 34 * k, L = 134 * k, HIT = 360, SLIP = 600, GONE = 860, HOME = 940, dir = Math.sign(p.x - me.x) || 1;
    const tx = p.x, ty = p.t - 7 * k, far = reach(tx, ty, a, 90 * k);
    let hit = false, end = false;
    const gx = p.x - dir * L * .5, gy = p.t + 8 * k, ba = dir > 0 ? -.2 : Math.PI + .2, from = { x: me.x, y: me.y };
    return { ms: HOME + 60, begin() { go(w, me, 0, HOME + 60, (t) => { const q = both(part(t, 120, 260)) * (1 - both(part(t, GONE - 60, HOME))), j = jolt(t, HIT, 90, 20) * 5; return { x: clamp(p.x - me.x, -1, 1) * 9 * q, y: clamp(p.y - me.y, -1, 1) * 7 * q + j, r: dir * 3 * q }; }, 40); }, step(t) {
            const come = both(part(t, 120, 270)), leave = inn(part(t, SLIP + 60, GONE), 1.7), q = come * (1 - leave), bow = jolt(t, HIT, 130, 24) * 7 * k, press1 = part(t, HIT, HIT + 60) * (1 - part(t, SLIP, SLIP + 60));
            if (come > 0 && leave < 1) {
                g.globalAlpha = Math.min(1, q * 4);
                at(g, mix(from.x, gx, q), mix(from.y, gy, q) + bow + press1 * 5 * k, mix(ba + dir * 1.1, ba, q), 1, 1, () => sword(g, L, 6.6 * k));
                g.globalAlpha = 1;
            }
            if (t > HIT - 210 && t < GONE) {
                const f = t < HIT ? (1 - inn(part(t, HIT - 210, HIT), 1.4)) * far : 0, s = both(part(t, HIT, SLIP)), o = inn(part(t, SLIP, GONE), 1.5), X = tx - C * f + dir * (-L * .12 + s * L * .6) + dir * o * 330 * k - (t < HIT ? -dir * L * .12 * 0 : 0), Y = ty - N * f + (s * -L * .1) + (o > 0 ? -90 * o * k + 460 * o * o * k : 0) + press1 * 4 * k;
                at(g, X, Y - r * .4, a + Math.PI / 2 - .5 + s * dir * .5 + o * dir * 7, 1, 1, () => { g.rotate(-Math.PI / 2 + .5); g.translate(-r * .1, r * .1); g.rotate(Math.PI * .85); axe(g, r); });
                if (t > HIT && t < SLIP)
                    for (let i = times(4.5); i--;)
                        F.spark(X, ty, dir * rnd(40, 420), rnd(-300, -10), i % 3 ? 'steel' : 'gold', { life: rnd(.18, .45) });
            }
            if (!hit && t >= HIT) {
                hit = true;
                fan(w, tx - dir * L * .12, ty, -Math.PI / 2, 1.3, 26, 420);
                shove(S, { x: tx, y: ty }, { push: 6, far: 110, list: rest(w, p) });
            }
            if (!end && t >= HOME) {
                end = true;
                press(S, me.el, .3);
            }
        } };
});
export const charger = timed((w) => {
    const { S, F, hi: g, lo, me, k } = w, p = foe(w, 175), dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, X = dx / D, Y = dy / D, dir = Math.sign(X) || 1, back = 34 * k, stop = Math.max(D * .45, D - Math.abs(X) * (me.w + p.w) * .42 - Math.abs(Y) * (me.h + p.h) * .4), SET = 260, HIT = 660, LIE = 760, UP = [1020, 1230], HOME = [860, 1180], BEAT = 4, b = lift(w, me), foeTile = p.el !== me.el ? lift(w, p) : null;
    let hit = false, i0 = -1, end = false;
    const prints = [];
    const at1 = (t) => (t < SET ? -back * both(part(t, 30, SET)) : t < HIT ? mix(-back, stop, inn(part(t, SET, HIT), 1.7)) : stop * (1 - both(over(t, HOME))));
    return { ms: UP[1] + 170, begin() { b.up(); foeTile === null || foeTile === void 0 ? void 0 : foeTile.up(); }, step(t) {
            const run = part(t, SET, HIT), n = run * BEAT, i = Math.floor(n), z = n - i, d = at1(t), hop = run > 0 && run < 1 ? Math.sin(z * Math.PI) : 0, walk = t > HOME[0] && t < HOME[1] ? Math.abs(Math.sin(over(t, HOME) * Math.PI * 4)) : 0;
            for (const s of prints) {
                const al = (1 - part(t - s.t, 380, 760));
                if (al > 0) {
                    lo.globalAlpha = al;
                    hoofAt(g, s.x, s.y, Math.atan2(Y, X), 5.6 * k, al);
                    lo.globalAlpha = 1;
                }
            }
            if (run > 0 && run < 1 && i !== i0) {
                i0 = i;
                const x = me.x + X * d, y = me.y + Y * d;
                for (const m of [-1, 1])
                    prints.push({ x: x - Y * m * me.h * .3 - X * me.w * .1 * m, y: y + X * m * me.h * .3 - Y * me.h * .1 * m, t });
                dust(w, x - X * me.w * .3, y + me.h * .4, me.w * .35, 7);
                shove(S, { x, y }, { push: 4 + i * 1.5, far: 80, list: rest(w, p) });
            }
            if (foeTile && !foeTile.off) {
                const q = out(part(t, HIT, LIE), 1.8), lie = q * (1 - both(over(t, UP))), e = jolt(t, LIE, 70, 22) * (t > LIE ? 1 : 0), slide = 26 * k * q * (1 - both(over(t, UP))), wig = t > LIE + 90 && t < UP[0] ? Math.sin((t - LIE) / 34) * 4 * (1 - part(t, LIE + 90, UP[0])) : 0;
                foeTile.draw({ x: X * slide, y: Y * slide - 20 * k * Math.sin(q * Math.PI) - 4 * e, r: dir * (180 * lie) + wig, sx: 1, sy: (1 - .06 * e) });
                if (t >= UP[1]) {
                    foeTile.down(.5);
                    dust(w, p.x, p.t + p.h, p.w * .5, 6);
                }
            }
            if (!b.off) {
                b.draw({ x: X * d, y: Y * d - 12 * k * hop - 5 * k * walk, r: dir * (hop ? Math.cos(z * Math.PI) * -7 : 0) - dir * 4 * part(t, 30, SET) * (1 - part(t, SET, SET + 60)), sx: 1 + .05 * hop, sy: 1 - .04 * hop });
                if (t < SET && t > 120 && often(.5))
                    dust(w, me.x + X * d - dir * me.w * .3, me.t + me.h, 20 * k, 1);
                if (t >= HOME[1])
                    b.down(.35);
            }
            if (!hit && t >= HIT) {
                hit = true;
                const x = me.x + X * (stop + me.w * .4 * Math.abs(X)), y = me.y + Y * (stop + me.h * .4 * Math.abs(Y));
                thump(w, p, 17, me);
                fan(w, x, y, Math.atan2(Y, X), 1.2, 34, 520);
                dust(w, x, y, 40 * k, 12);
            }
            if (!end && t >= LIE) {
                end = true;
                thump(w, p, 8, me);
                dust(w, p.x + X * 26 * k, p.y + p.h * .4, p.w * .6, 12);
            }
        } };
});
const hoofAt = (g, x, y, a, s, al) => { g.save(); g.globalAlpha = al; at(g, x, y, a, 1, 1, () => hoof(g, s)); g.restore(); };
export const protection = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = other(w, 110), a = 1.02, C = Math.cos(a), N = Math.sin(a), R = 33 * k, L = 128 * k, GO = 240, HIT = 440, DROP = 800, HOME = [840, 1120], dx = p.x - me.x, dy = p.y - me.y, gap = 5, X = Math.abs(dx) > me.w * .6 ? dx - Math.sign(dx) * Math.min(Math.abs(dx), (me.w + p.w) / 2 + gap) : dx * .3, Y = Math.abs(dx) > me.w * .6 ? dy : dy - Math.sign(dy) * Math.min(Math.abs(dy), (me.h + p.h) / 2 + gap), sx = mix(me.x + X, p.x, .72), sy = p.y - 2, far = reach(sx, sy, a, L), b = lift(w, me);
    let hit = false;
    return { ms: HOME[1] + 60, begin() { b.up(); if (p.el !== me.el)
            go(w, p, 80, HOME[1], (t) => { const q = both(part(t, 80, GO)) * (1 - both(part(t, DROP, HOME[0] + 60))); return { sx: 1 - .05 * q, sy: 1 - .09 * q, y: 3 * q }; }, 40); }, step(t) {
            const q = both(part(t, 20, GO)) * (1 - both(over(t, HOME))), j = jolt(t, HIT, 100, 22), z = q * 1;
            if (!b.off)
                b.draw({ x: X * z + C * 5 * j * k, y: Y * z - 10 * k * Math.sin(q * Math.PI) + N * 5 * j * k, r: 2.2 * j });
            const s = spring(part(t, GO - 70, GO + 140)) * (1 - inn(part(t, DROP + 40, HOME[0] + 130), 2)), hx = mix(me.x + X * z, sx, s) + C * 9 * j * k, hy = mix(me.y + Y * z, sy, s) + N * 9 * j * k;
            if (s > .02)
                at(g, hx, hy, -.2 + .12 * j, s, s, () => buckler(g, R, 0));
            if (t > HIT - 170) {
                const f = (1 - inn(part(t, HIT - 170, HIT), 1.3)) * far, fall = part(t, DROP - 40, DROP + 230), sh = hit ? Math.sin((t - HIT) / 13) * .12 * Math.exp(-(t - HIT) / 130) : 0, tx = hx - C * R * .1, ty = hy - N * R * .1;
                if (fall < 1) {
                    g.globalAlpha = 1 - inn(fall, 3);
                    at(g, tx - C * f, ty - N * f + inn(fall, 2) * 120 * k, a + sh + fall * .9, 1, 1, () => { g.translate(8 * k, 0); g.beginPath(); g.rect(-L - 90 * k, -60 * k, L + 82 * k, 120 * k); if (hit)
                        g.clip(); spear(g, L, 5.6 * k); });
                    g.globalAlpha = 1;
                }
            }
            if (!hit && t >= HIT) {
                hit = true;
                thump(w, { ...me, x: sx, y: sy }, 9, p);
                fan(w, sx, sy, a + Math.PI, 1, 18, 330);
                for (let i = 16; i--;)
                    F.shard(sx, sy, rnd(-240, 80), rnd(-280, 40), rnd(2, 5.4) * k, ['#e0b27c', '#7a4a2c', ''], { vz: rnd(60, 220) });
            }
            if (t >= HOME[1] && !b.off)
                b.down(.35);
        } };
});
export const interception = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = roomy(w, 40 * k, 130), a = 1.1, C = Math.cos(a), N = Math.sin(a), L = 96 * k, r = 19 * k, X = p.x - me.x, Y = p.y - me.y - p.h * .32, JUMP = [60, 330], HIT = 400, SKID = 600, POP = 820, HOME = [900, 1200], tx = me.x + X - C * me.h * .1, ty = me.y + Y - me.h * .34, far = reach(tx, ty, a, L), b = lift(w, me), dir = Math.sign(-X) || 1;
    let hit = false, pop = false;
    return { ms: HOME[1] + 60, begin() { b.up(); if (p.el !== me.el)
            go(w, p, 120, HOME[0], (t) => { const q = both(part(t, 120, 300)) * (1 - both(part(t, SKID, HOME[0]))), j = jolt(t, HIT, 80, 20); return { y: 4 * q + 3 * j, sx: 1 - .04 * q, sy: 1 - .06 * q }; }, 40); }, step(t) {
            const q = both(over(t, JUMP)) * (1 - both(over(t, HOME))), dent = out(part(t, HIT, HIT + 50), 2) * (1 - (t < POP ? 0 : spring(part(t, POP, POP + 150)))), sl = out(part(t, HIT, SKID), 2.4) * 26 * k * (1 - both(over(t, HOME)));
            const x = X * q + C * sl * .5, y = Y * q - 26 * k * hop01(t, JUMP) - 18 * k * hop01(t, HOME) + N * sl * .55, rot = dir * 6 * hop01(t, JUMP) + dir * 4 * dent;
            const f = t < HIT ? (1 - inn(part(t, HIT - 190, HIT), 1.4)) * far : 0, off = part(t, HIT + 70, HIT + 330), mx = tx - C * f + C * sl * .5 - 230 * k * inn(off, 1.3), my = ty - N * f + N * sl * .55 - 210 * k * out(off, 1.5) + 90 * k * off * off;
            if (!b.off) {
                const s = b.img;
                if (s && dent > .02) {
                    const n = 14;
                    for (let i = 0; i < n; i++) {
                        const u = (i + .5) / n, e = Math.exp(-(((u - .5) / .2) ** 2)) * dent * me.h * .3;
                        at(g, me.x + x, me.y + y, rot * Math.PI / 180, 1, 1, () => { g.drawImage(s.own, i / n * s.own.width, 0, s.own.width / n, s.own.height, -me.w / 2 + i / n * me.w, -me.h / 2 + e, me.w / n + .5, me.h - e * .75); });
                    }
                }
                else
                    b.draw({ x, y, r: rot, sx: 1 + .04 * jolt(t, POP, 60, 20), sy: 1 - .05 * jolt(t, POP, 60, 20) });
            }
            if (t > HIT - 190 && off < 1) {
                g.globalAlpha = 1 - inn(off, 4);
                at(g, mx - C * L + (off ? 0 : 0), my - N * L, a - off * 2.6, 1, 1, () => mace(g, L, r));
                g.globalAlpha = 1;
            }
            if (!hit && t >= HIT) {
                hit = true;
                thump(w, p, 13, me);
                fan(w, tx, ty, -Math.PI / 2, 1.4, 36, 480);
            }
            if (t > HIT && t < SKID && often(1.4))
                dust(w, me.x + x, me.y + y + me.h * .5, me.w * .45, 1);
            if (!pop && t >= POP) {
                pop = true;
                shove(S, { x: me.x + x, y: me.y + y }, { push: 5, far: 90, list: rest(w) });
                for (let i = 14; i--;)
                    F.spark(me.x + x + rnd(-30, 30) * k, me.y + y - me.h * .3, rnd(-160, 160), rnd(-240, -60), 'steel');
            }
            if (t >= HOME[1] && !b.off)
                b.down(.4);
        } };
});
export const WAYS = {
    'action-surge': [actionSurge, 1000], 'know-your-enemy': [knowEnemy, 1680],
    'weapon-bond-ritual': [bondRitual, 1620], 'weapon-bond-summon': [bondSummon, 1440], 'curving-shot': [curvingShot, 1130],
    'unwavering-strike': [unwavering, 1350], 'warding-maneuver': [wardingManeuver, 1060], 'ferocious-charger': [charger, 1460],
    protection: [protection, 1240], interception: [interception, 1320],
    ...gifts.WAYS,
};
