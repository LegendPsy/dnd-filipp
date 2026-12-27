// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells4a.js
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { tug } from '../holds/world.js';
import { round, some } from '../holds/first.js';
import { card } from '../ways.js';
import { often, timed, times } from './circle1-draw.js';
import { pop } from './druid-draw.js';
import { ribbon } from './sorcerer-draw.js';
import { lift, pose, rest, ride, sink } from './spells2b-self.js';
import { at, bow, bullBack, bullHead, cocoon, cord, crossbar, fiendBack, fiendFront, frogBack, frogFront, FUR, hash, ink, line, poly, run, slack, TAU, walnut, wreath } from './spells4a-draw.js';
import { BANE, flake, on, prey } from './spells4a-kit.js';
import * as call from './spells4a-call.js';
import * as field from './spells4a-field.js';
import * as own from './spells4a-self.js';
import { calm } from './calm.js';
import { calmHold } from './guests2.js';
import { dent } from './trace.js';
export const charmMonster = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, p = prey(w, 130, 64 * k, 26 * k), side = p.x > me.x ? 1 : -1, dir = -side, GROW = [40, 380], ROAR = [380, 640], THROW = [470, 800], SOFT = [810, 1060], BACK = [1560, 1800], r = 30 * k, top = () => -p.h / 2 - 37 * k;
    let up = null, roared = false, crowned = false, done = false, pat = 0;
    return { ms: BACK[1], begin() { up = lift(w, p); press(S, me.el, .3); }, step(t) {
            if (t >= BACK[1]) {
                if (!done) {
                    done = true;
                    up === null || up === void 0 ? void 0 : up.home();
                    tug(S, p.el, 0, 2, 160);
                }
                return;
            }
            const q = clamp(pop(part(t, GROW[0], GROW[1]))) * (1 - inn(part(t, BACK[0], BACK[1]), 1.6)), mood = both(part(t, SOFT[0], SOFT[1])), roar = Math.sin(part(t, ROAR[0], ROAR[1]) * Math.PI), wind = Math.sin(part(t, ROAR[0] - 90, ROAR[0] + 40) * Math.PI);
            const hop = mood * (1 - part(t, BACK[0] - 60, BACK[0])) * Math.abs(Math.sin(t / 95)), b = { x: dir * (roar * 26 - wind * 9) * k + Math.sin(t / 9) * roar * 2.4, y: -hop * 9 * k + (t > SOFT[0] ? Math.sin(part(t, SOFT[0] - 10, SOFT[0] + 120) * Math.PI) * 6 : 0), r: dir * (roar * 7 - wind * 4) + Math.sin(t / 95) * 4 * mood * q, sx: 1 + .05 * q + .04 * roar, sy: 1 + .05 * q - .05 * hop };
            up === null || up === void 0 ? void 0 : up.put(pose(b.x, b.y, b.r, b.sx, b.sy));
            const L = Math.hypot(me.x - p.x, me.y - p.y) || 1, look = (mood > .5 ? [Math.sin(t / 240) * .5, -.3] : [(me.x - p.x) / L, (me.y - p.y) / L]);
            const fly = part(t, THROW[0], THROW[1]), tx = p.x + b.x, ty = p.y + b.y + top(), [fx, fy] = bow([me.x, me.t], [mix(me.x, tx, .5), Math.min(me.t, ty) - 70 * k], [tx, ty], both(fly) * .55 + fly * .45), wz = fly < 1 ? mix(.5, 1, fly) : 1, sit = fly >= 1 && q > .02;
            on(lo, p, b, () => fiendBack(lo, p.w, p.h, k, q, mood, t, side));
            if (sit)
                on(lo, p, b, () => at(lo, 0, top(), 0, q, q, () => wreath(lo, r, true)));
            on(g, p, b, () => fiendFront(g, p.w, p.h, k, q, mood, t, look, roar));
            if (sit)
                on(g, p, b, () => at(g, 0, top(), 0, q, q, () => wreath(g, r, false)));
            if (fly > 0 && fly < 1) {
                at(g, fx, fy, fly * 7 * dir, wz, wz, () => { wreath(g, r, true, wz); wreath(g, r, false, wz); });
                if (often(.5))
                    F.dot('d', fx + rnd(-20, 20), fy, rnd(-30, 30), rnd(-20, 40), { c: ['#fffdf2', '#ee9a8a'], r: rnd(1.2, 2.4) * k, fall: 160, life: rnd(.4, .7) });
            }
            if (!roared && t >= ROAR[0] + 40) {
                roared = true;
                shove(S, p, { push: 9, far: 130, list: rest(w, p) });
                if (me.el !== p.el)
                    tug(S, me.el, side * -10, 0, 380, side * -3);
            }
            if (roar > .3 && often(.7))
                F.puff('fog', p.x + b.x + rnd(-20, 20), p.t + p.h + 6, rnd(-90, 90) + dir * 90, rnd(30, 130), 4 * k, 14 * k, .3, { a: .5 });
            if (!crowned && fly >= 1) {
                crowned = true;
                for (let i = 0; i < 16; i++)
                    F.dot('d', p.x + rnd(-40, 40), p.t - 20 * k, rnd(-120, 120), rnd(-150, -20), { c: [['#fffdf2', '#e9b7c4'], ['#8fb0ff', '#3f63c4'], ['#ff9a80', '#c9402f']][i % 3], r: rnd(1.6, 3.2) * k, fall: 300, life: rnd(.4, .8) });
            }
            if (mood > .8 && t < BACK[0] && t - pat > 210) {
                pat = t;
                const n = w.near(p.x + side * (p.w * .5 + 40 * k), p.y - 20 * k, [p, me]);
                if (n && Math.abs(n.x - p.x) < p.w * 1.4) {
                    tug(S, n.el, side * 5, -3, 190, side * 2);
                    for (let i = 0; i < 4; i++)
                        F.puff('dust', n.x - side * n.w * .4, n.y, rnd(-30, 30), rnd(-40, 0), 3 * k, 8 * k, .25, { a: .5 });
                }
            }
            if (t > BACK[0] && t < BACK[1] - 40 && often(.8)) {
                const [x, y] = round(p, Math.random(), 4);
                F.dot('d', x, y, rnd(-30, 30), rnd(-60, 0), { c: [FUR.hi, FUR.low], r: rnd(1, 2.2) * k, fall: 200, life: .4 });
            }
        } };
});
export const dominateBeast = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, p = prey(w, 135, 40 * k, 34 * k), f = Math.sign(me.x - p.x) || 1, GROW = [30, 260], BUCK = [250, 760], THROW = [430, 660], TIGHT = 760, YANK = [770, 960], WALK = [1010, 1340], ms = 1300, OFF = ms + 230, C = ['#4a2f14', '#d6a45c', '#fff0c2'];
    let up = null, done = false, step = 0, taut = false;
    const hand = ([me.x + (p.x - me.x > 0 ? 1 : -1) * me.w * .3, me.t + me.h * .2]);
    return { ms, begin() { up = lift(w, p); }, step(t, o) {
            if (t >= OFF) {
                if (!done) {
                    done = true;
                    up === null || up === void 0 ? void 0 : up.home();
                    tug(S, p.el, 0, 2, 170);
                }
            }
            const q = clamp(pop(part(t, GROW[0], GROW[1]))) * (1 - inn(part(t, ms, OFF - 20), 1.5)), calm = both(part(t, YANK[1] - 60, YANK[1] + 90)), wild = part(t, BUCK[0], BUCK[0] + 60) * (1 - part(t, TIGHT, YANK[1])), hop = Math.abs(Math.sin((t - BUCK[0]) / 78)), pull = Math.sin(part(t, YANK[0], YANK[1]) * Math.PI), walk = both(part(t, WALK[0], WALK[1] - 90)) * (1 - both(part(t, ms, OFF - 30))), going = t > WALK[0] && t < OFF - 30 ? 1 : 0;
            const L = Math.hypot(me.x - p.x, me.y - p.y) || 1, ux = (me.x - p.x) / L, uy = (me.y - p.y) / L, way = Math.min(26 * k, L * .2), b = { x: ux * (pull * 20 * k + walk * way) - f * wild * Math.sin(t / 78) * 7 * k, y: uy * (pull * 12 * k + walk * way * .7) - wild * hop * 24 * k - (going ? Math.abs(Math.sin(t / 62)) * 3 * k : 0), r: f * (Math.sin((t - BUCK[0]) / 78 + .9) * 13 * wild - pull * 9) + (going ? Math.sin(t / 62) * 1.6 : 0) }, ph = t / (going ? 62 : 40), tuck = wild * hop * .5 + .75 * both(part(t, YANK[1] - 60, YANK[1])) * (1 - part(t, WALK[0] - 40, WALK[0] + 60));
            if (t < OFF) {
                up === null || up === void 0 ? void 0 : up.put(pose(b.x, b.y, b.r, 1, 1));
                on(g, p, b, () => { for (const e of [-1, 1]) {
                    const m = wild > .3 ? Math.floor((t - BUCK[0]) / (78 * Math.PI)) % 2 : going ? Math.floor(t / 195) % 2 : 0;
                    dent(g, 'split', (f * (m ? .3 : -.24) + e * .1) * p.w * .8, e * (m ? -5 : 5) * k, 13 * k, f * (.5 + .9 * wild * (m ? 1 : -1)), Math.min(1, q) * (.55 + .45 * calm + .4 * wild * (1 - hop)), calm > .5 ? '255, 214, 140' : undefined);
                } });
            }
            const n = Math.floor((t - BUCK[0]) / (78 * Math.PI));
            if (wild > .4 && n > step) {
                step = n;
                shove(S, p, { push: 6, far: 110, list: rest(w, p) });
                for (let i = 0; i < 12; i++)
                    F.puff('dust', p.x + rnd(-.5, .5) * p.w, p.t + p.h + 16 * k, rnd(-140, 140), rnd(-60, 0), 5 * k, rnd(10, 18) * k, .35, { a: .7 });
            }
            if (q > .6 && (wild > .2 || (calm > .5 && t % 260 < 90)) && often(.8))
                F.puff('fog', p.x + b.x + f * (p.w * .43 + 24 * k), p.y + b.y + 12 * k, f * rnd(60, 130), rnd(-10, 40), 3 * k, 10 * k, .28, { a: .75 });
            const spin = part(t, 90, 260), fly = part(t, THROW[0], THROW[1]);
            if (spin <= 0)
                return;
            const tight = both(part(t, THROW[1], TIGHT)), H = ([hand[0] + Math.sin(t / 40) * 5 * (1 - fly), hand[1] - (30 * spin * (1 - fly) + 8) * k + pull * 4]), at1 = ([p.x + b.x - f * p.w * .06, p.y + b.y - 2 * k]), c0 = ([H[0], H[1] - 20 * k]), [X, Y] = bow(c0, [mix(c0[0], at1[0], .5), Math.min(c0[1], at1[1]) - 46 * k], at1, both(fly)), [sx, sy, z, e] = sink(w, o, X, Y, 360);
            if (e >= 1)
                return;
            const rx = mix(26 * k * spin, mix(p.w * .56, 13 * k, tight), fly) * z, ry = mix(9 * k * spin, mix(p.h * .8, p.h * .6, tight), fly) * z, a = (b.r * Math.PI / 180) * fly, half = (c, from) => cord(c, run(14, (u) => { const A = from + u * Math.PI, s = fly > .9 ? 0 : t / 34; return [sx + Math.cos(A + s) * rx * Math.cos(a) - Math.sin(A + s) * ry * Math.sin(a), sy + Math.sin(A + s) * ry * Math.cos(a) + Math.cos(A + s) * rx * Math.sin(a)]; }), 3.4 * k * z, C);
            if (fly > .75) {
                half(lo, Math.PI / 2);
                half(g, -Math.PI / 2);
            }
            else {
                half(g, 0);
                half(g, Math.PI);
            }
            const knot = ([sx + (fly > .75 ? f * rx : 0), sy + (fly > .75 ? 0 : ry)]), sag = mix(20, 2, pull + (t > TIGHT && t < YANK[0] + 100 ? .5 : 0)) * k * (1 - e) + (going ? 10 * k : 0);
            cord(g, slack(([mix(H[0], w.c.x, e), mix(H[1], w.c.y, e)]), knot, sag * (1 - wild * .6)), 3.4 * k * z, C);
            g.beginPath();
            g.arc(knot[0], knot[1], 3.6 * k * z, 0, TAU);
            ink(g, C[1], 1.3, C[0]);
            if (!taut && t >= YANK[0]) {
                taut = true;
                if (me.el !== p.el)
                    tug(S, me.el, -ux * 10, -uy * 7, 320, -f * 2);
                for (let i = 0; i < 14; i++)
                    F.puff('dust', p.x + rnd(-.5, .5) * p.w, p.t + p.h + 14 * k, ux * rnd(40, 200), rnd(-60, 10), 5 * k, rnd(10, 20) * k, .4, { a: .75 });
            }
        } };
});
export const confusion = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, all = w.list.filter((p) => p.el !== me.el && card(p) && p.t - v.t > 30 * k), mid = all.sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)), one = mid[0] || me, ps = [one];
    for (const loose of [1.9, .8])
        for (const p of mid)
            if (ps.length < 3 && !ps.includes(p) && ps.every((q) => Math.abs(q.x - p.x) > p.w * .8 || Math.abs(q.y - p.y) > p.h * loose))
                ps.push(p);
    const n = ps.length, LAND = 300, TURN = n < 2 ? [] : [[340, 540, 0, 1], [540, 710, n - 1, n > 2 ? 1 : 0], [710, 850, 0, n - 1], [850, 970, n > 2 ? 1 : 0, 0]], OPEN = 1000, ms = 1330, HOME = ms + 330;
    const place = (i, t) => { let seat = i; for (const [a, b, x, y] of TURN) {
        if (t < a)
            break;
        const to = seat === x ? y : seat === y ? x : seat;
        if (t < b && to !== seat) {
            const q = both(part(t, a, b)), A = ps[seat], B = ps[to], m = seat === x ? 1 : -1, d = Math.hypot(B.x - A.x, B.y - A.y) || 1, z = Math.sin(q * Math.PI) * Math.min(40 * k, d * .4) * m;
            return [mix(A.x, B.x, q) - (B.y - A.y) / d * z, mix(A.y, B.y, q) + (B.x - A.x) / d * z];
        }
        seat = to;
    } return [ps[seat].x, ps[seat].y]; };
    let ups = [];
    let landed = 0, beat = 0, done = false;
    const s = ps[0].w * .555, dome = clamp(ps[0].h * 1.55 / s, .5, 1.1);
    return { ms, begin() { press(S, me.el, .5); }, step(t, o) {
            var _a;
            if (t >= LAND && !landed) {
                landed = 1;
                ups = ps.map((p) => lift(w, p));
                shove(S, one, { push: 6, far: 150, list: rest(w, ...ps) });
                for (const p of ps)
                    for (let i = 0; i < 9; i++)
                        F.puff('dust', p.x + rnd(-.55, .55) * p.w, p.t + p.h, rnd(-120, 120), rnd(-40, 0), 4 * k, 12 * k, .32, { a: .7 });
            }
            ps.forEach((p, i) => {
                var _a, _b;
                const [x, y] = place(i, t), h = o < 0 ? 0 : both(part(o, 20 + i * 24, HOME - ms)), woozy = part(t, OPEN, OPEN + 60) * (1 - h);
                (_a = ups[i]) === null || _a === void 0 ? void 0 : _a.put(pose((x - p.x) * (1 - h) + Math.sin(t / 60 + i * 2) * 6 * woozy, (y - p.y) * (1 - h) - Math.sin(h * Math.PI) * 14 * k, (180 + Math.sin(t / 74 + i * 2) * 11 * woozy) * both(part(t, LAND, 760)) * (1 - h), t < OPEN ? .94 : 1));
                if ((_b = ups[i]) === null || _b === void 0 ? void 0 : _b.l[0])
                    ups[i].l[0].style.opacity = t > LAND + 60 && t < OPEN - 30 ? '0' : '1';
            });
            if (t >= HOME && !done) {
                done = true;
                for (const u of ups)
                    u.home();
                for (const p of ps)
                    tug(S, p.el, 0, 2, 160);
            }
            const list = ps.map((p, i) => { const fly = both(part(t, 20 + i * 45, LAND - 40 + i * 20)), off = part(t, OPEN - 40 + i * 24, OPEN + 230 + i * 24), [x, y] = place(i, t), rise = inn(off, 1.5), a = bow([me.x, me.y], [mix(me.x, p.x, .5), Math.min(me.y, p.y) - 90 * k], [x, y], fly), b = bow([x, y], [mix(x, me.x, .4), Math.min(y, me.y) - 90 * k], [me.x, me.y], rise); return { i, x: fly < 1 ? a[0] : b[0], y: fly < 1 ? a[1] : b[1], z: mix(.2, 1, fly) * mix(1, .16, rise), a: (1 - fly) * 5 * (i % 2 ? 1 : -1) + Math.min(1, off * 5) * -.5 * (1 - rise) + rise * 4, on: t > 20 + i * 45 && off < 1, squash: Math.sin(part(t, LAND - 40 + i * 20, LAND + 80 + i * 20) * Math.PI) * .14 }; }).filter((c) => c.on).sort((a, b) => a.y - b.y);
            for (const c of list) {
                const go = t > ((_a = TURN[0]) === null || _a === void 0 ? void 0 : _a[0]) && t < OPEN - 40;
                at(g, c.x, c.y + ps[0].h * .5 * c.z + 3, c.a + (go ? Math.sin(t / 21 + c.i) * .03 : 0), c.z * (1 + c.squash), c.z * dome * (1 - c.squash), () => walnut(g, s, c.i * 13 + 5));
                if (go && often(.6))
                    F.puff('dust', c.x + rnd(-.5, .5) * s, c.y + ps[0].h * .6, rnd(-50, 50), rnd(-20, 10), 3 * k, 9 * k, .25, { a: .5 });
            }
            if (beat < TURN.length && t >= TURN[beat][1] - 20) {
                const p = ps[TURN[beat][2]];
                beat++;
                shove(S, p, { push: 4, far: 90, list: rest(w, ...ps) });
            }
            if (t > OPEN + 60 && o < 0 && often(.3)) {
                const i = Math.floor(rnd(0, n)), [x, y] = place(i, t);
                F.spark(x + Math.cos(t / 60 + i) * 40 * k, y - ps[i].h * .5 - 8 * k + Math.sin(t / 60 + i) * 6, 0, -6, 'gold', { life: .3, fall: 0 });
            }
        } };
});
export const compulsion = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, ps = some(w, v.w > 700 ? 6 : 5).sort((a, b) => a.x - b.x), n = ps.length, UP = [30, 300], TIE = [250, 420], LEFT = [860, 1110], ms = 1220, sx = clamp(me.x, v.l + 80 * k, v.l + v.w - 80 * k), Y0 = Math.max(v.t + 34 * k, Math.min(me.t, ...ps.map((p) => p.t)) - 60 * k), s = 74 * k, OFF = ms + 190;
    const lean = (t) => both(part(t, 440, 640)) - 2 * both(part(t, LEFT[0] - 140, LEFT[0] + 90)) + both(part(t, LEFT[1], ms + 40));
    const drag = (t, i) => { const L = lean(t - 40 - i * 14), stick = L + Math.sin(t / 19 + i * 1.7) * .09 * Math.min(1, Math.abs(L) * 2); return stick * mix(16, 22, hash(i)) * k; };
    let slip = 0;
    return { ms, begin() { ps.forEach((p, i) => ride(w, p.el, TIE[1] - 40, OFF, (t) => { const d = drag(t, i) * (1 - both(part(t, ms, OFF - 20))), up = part(t, TIE[1] - 40, TIE[1] + 60) * (1 - part(t, ms, OFF - 30)); return { transform: `translate(${d.toFixed(1)}px, ${(-4 * up - Math.abs(d) * .12).toFixed(1)}px) rotate(${(-d * .34).toFixed(2)}deg)` }; }, 60)); press(S, me.el, .3); }, step(t, o) {
            const q = out(part(t, UP[0], UP[1]), 2), L = lean(t), x0 = mix(me.x, sx, q) + L * 30 * k, y0 = mix(me.y, Y0, q), [x, y, z, e] = sink(w, o, x0, y0, 380);
            if (e >= 1)
                return;
            const a = L * .34 + Math.sin(t / 70) * .03, zz = z * mix(.25, 1, q), tie = part(t, TIE[0], TIE[1]);
            if (tie > 0 && o < 200)
                ps.forEach((p, i) => {
                    const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, bx = x + Math.cos(a) * u * s * zz, by = y + Math.sin(a) * u * s * zz, d = drag(t, i) * (1 - both(part(t, ms, OFF - 20))), cut = 1 - inn(part(o, 0, 170)), ang = -d * .34 * Math.PI / 180;
                    for (const m of [-1, 1]) {
                        const ex = p.x + d + (m * (p.w * .5 - 7)) * Math.cos(ang) + p.h * .5 * Math.sin(ang), ey = p.y - 4 - Math.abs(d) * .12 - p.h * .5 * Math.cos(ang) + m * p.w * .5 * Math.sin(ang) + 5, r = tie * cut, X = mix(bx, ex, r), Y = mix(by, ey, r), slackY = (1 - Math.abs(L)) * 7 * k;
                        line(g, run(8, (h) => [mix(bx, X, h) + Math.sin(h * Math.PI) * (t < TIE[1] ? Math.sin(t / 30 + i) * 8 : 0), mix(by, Y, h) + Math.sin(h * Math.PI) * slackY]), [[2.8, 'rgba(60, 34, 6, .55)'], [1.3, '#ffe08a']]);
                        if (r > .97) {
                            g.beginPath();
                            g.arc(ex, ey, 2.6 * k, 0, TAU);
                            ink(g, '#ffd873', 1.1, '#5b3a14');
                        }
                    }
                });
            at(g, x, y, a + e * 3, zz, zz, () => crossbar(g, s, L));
            if (Math.abs(L) > .4 && o < 0 && often(1.1)) {
                const p = ps[Math.floor(rnd(0, n))];
                F.puff('dust', p.x + rnd(-.5, .5) * p.w, p.t + p.h, -Math.sign(L) * rnd(20, 90), rnd(-26, 0), 3 * k, 9 * k, .3, { a: .6 });
            }
            if (t - slip > 190 && Math.abs(L) > .6) {
                slip = t;
                press(S, me.el, .16);
            }
        } };
});
export const polymorph = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, p = prey(w, 130, 44 * k, 30 * k), WRAP = [40, 480], BUMP = [470, 760], POP = 790, SIT = [800, 1030], JUMP = [1040, 1240], BACK = [1270, 1460], ms = 1440, OFF = ms + 240, dir = p.x > v.x ? -1 : 1, far = Math.min(74 * k, (dir > 0 ? v.l + v.w - p.x : p.x - v.l) - p.w * .4), kicks = [[-.4, 0], [2.6, 90], [-1.5, 150], [.9, 200]].map(([a, T]) => ({ a, T: BUMP[0] + T }));
    let up = null, burst = false, done = false, land = 0;
    const rags = [];
    return { ms, begin() { up = lift(w, p); press(S, me.el, .4); }, step(t, o) {
            if (t >= OFF) {
                if (!done) {
                    done = true;
                    up === null || up === void 0 ? void 0 : up.home();
                    tug(S, p.el, 0, 2, 170);
                }
                return;
            }
            const n = part(t, WRAP[0] + 70, WRAP[1]), beat = kicks.reduce((m, c) => m + Math.sin(part(t, c.T, c.T + 120) * Math.PI), 0), dizzy = t < POP ? Math.sin(t / 11) * 1.6 * beat : 0, j1 = part(t, JUMP[0], JUMP[1]), j2 = part(t, BACK[0], BACK[1]), leap = j2 > 0 ? j2 : j1, high = leap > 0 && leap < 1 ? Math.sin(leap * Math.PI) : 0, frog = clamp(pop(part(t, POP - 20, POP + 170))) * (1 - inn(part(t, ms, OFF - 10), 1.5));
            const crouch = Math.sin(part(t, JUMP[0] - 90, JUMP[0] + 20) * Math.PI) + Math.sin(part(t, BACK[0] - 60, BACK[0] + 20) * Math.PI) + Math.sin(part(t, JUMP[1], JUMP[1] + 60) * Math.PI) * .7 + Math.sin(part(t, BACK[1], BACK[1] + 90) * Math.PI) * .7, tall = Math.sin(part(t, POP, POP + 160) * Math.PI);
            const b = { x: dir * far * (both(j1) - both(j2)), y: -high * 58 * k - tall * 16 * k + crouch * 4 * k, r: t < POP ? Math.sin(t / 26) * 2.4 * beat : (j2 > 0 ? -1 : 1) * dir * Math.cos(leap * Math.PI) * -9 * (high > 0 ? 1 : 0), sx: 1 + crouch * .08 - high * .06, sy: 1 - crouch * .2 + high * .1 + tall * .1 };
            up === null || up === void 0 ? void 0 : up.put(pose(b.x + dizzy, b.y, b.r, b.sx, b.sy));
            if (up === null || up === void 0 ? void 0 : up.l[0])
                up.l[0].style.opacity = n >= 1 && !burst ? '0' : '1';
            if (t < WRAP[1] + 40) {
                const come = part(t, WRAP[0], WRAP[0] + 90), a = t / 21, ex = p.l - 9 + (p.w + 18) * n, ey = p.y + Math.sin(a) * (p.h * .5 + 12), end = 1 - part(t, WRAP[1], WRAP[1] + 40);
                line(g, slack([me.x, me.y], [mix(me.x, ex, come), mix(me.y, ey, come)], 14 * k * end, 12), [[4 * k * end + .1, 'rgba(56, 48, 31, .6)'], [2.2 * k * end + .1, '#fffdf4']]);
            }
            if (!burst)
                on(g, p, { x: dizzy, y: 0, r: b.r }, () => cocoon(g, p.w, p.h, n, (a) => kicks.reduce((m, c) => m + Math.sin(part(t, c.T, c.T + 120) * Math.PI) * 15 * k * Math.exp(-((((a - c.a + 9.42) % TAU) - Math.PI) ** 2) / .12), 0)));
            if (!burst && t >= POP) {
                burst = true;
                shove(S, p, { push: 9, far: 130, list: rest(w, p) });
                for (let i = 0; i < 26; i++) {
                    const [x, y, nx, ny] = round(p, i / 26, 4);
                    rags.push({ x, y, vx: nx * rnd(120, 330) + rnd(-40, 40), vy: ny * rnd(80, 260) - rnd(20, 120), a: rnd(0, 6), w: rnd(4, 9) * k, L: rnd(12, 30) * k });
                    F.puff('fog', x, y, nx * 90, ny * 90, 5 * k, rnd(14, 24) * k, .35, { a: .8 });
                }
            }
            const T = (t - POP) / 1000;
            for (const r of rags) {
                const life = 1 - part(T, .45, .8);
                if (life <= 0)
                    continue;
                const dr = (1 - Math.exp(-4 * T)) / 4, x = r.x + r.vx * dr, y = r.y + r.vy * dr + 90 * T * T;
                at(g, x, y, r.a + T * 6 * Math.sign(r.vx), life, life, () => { ribbon(g, run(5, (u) => [(u - .5) * r.L, Math.sin(u * 5 + T * 14) * r.w * .5]), () => r.w * .5); ink(g, '#efe9da', 1, 'rgba(56, 48, 31, .75)'); });
            }
            if (t >= POP) {
                const fold = clamp(1 - high * 1.5 - tall * .8), croak = Math.sin(part(t, SIT[0] + 110, SIT[1] - 10) * Math.PI);
                on(lo, p, b, () => frogBack(lo, p.w, p.h, k, frog, fold));
                on(g, p, b, () => frogFront(g, p.w, p.h, k, frog, croak * (.85 + .15 * Math.sin(t / 12)), Math.sin(part(t, SIT[0] + 40, SIT[0] + 130) * Math.PI)));
            }
            if ((land < 1 && t >= JUMP[1]) || (land < 2 && t >= BACK[1])) {
                land++;
                const x = p.x + b.x;
                for (let i = 0; i < 12; i++)
                    F.puff('dust', x + rnd(-.5, .5) * p.w, p.t + p.h + 6, rnd(-130, 130), rnd(-40, 0), 4 * k, 12 * k, .32, { a: .65 });
                const hit = w.near(x, p.y, [p]);
                if (hit)
                    tug(S, hit.el, 0, 6, 220, dir * 2);
            }
            if (o > 0 && often(.8)) {
                const [x, y] = round(p, Math.random(), 5);
                F.spark(x, y, rnd(-30, 30), rnd(-50, 0), 'leaf', { life: .35, fall: 80 });
            }
        } };
});
export const banishment = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, p = prey(w, 130, 20 * k, 20 * k), STOMP = 150, OPEN = [180, 320], HANG = 430, FALL = [430, 680], SHUT = [720, 800], PEEK = [830, 1080], ms = 1130, OUT = [ms + 20, ms + 120], LAND = ms + 390, W = p.w / 2 + 7, H = p.h / 2 + 7, stars = Array.from({ length: 34 }, (_, i) => ({ a: hash(i) * TAU, r: hash(i + 40), s: .6 + 1.5 * hash(i + 80), c: ['#ffffff', '#bfe0ff', '#ffd6f2'][i % 3] }));
    let up = null, stomp = false, slam = false, done = false;
    const hatch = (c, open, t, a) => at(c, p.x, p.y, 0, 1, 1, () => {
        c.globalAlpha = a;
        c.beginPath();
        c.roundRect(-W, -H, W * 2, H * 2, 6);
        const l = c.createRadialGradient(0, 0, 2, 0, 0, W);
        l.addColorStop(0, '#6b4fd0');
        l.addColorStop(.35, '#33247e');
        l.addColorStop(1, '#141038');
        ink(c, l, 3, '#2a1a0e');
        c.save();
        c.clip();
        for (const s of stars) {
            const r = ((s.r + t / 2600) % 1) ** 1.4;
            c.beginPath();
            c.arc(Math.cos(s.a + t / 1400) * r * W * 1.1, Math.sin(s.a + t / 1400) * r * H * 1.6, s.s * (.4 + r) * k, 0, TAU);
            c.fillStyle = s.c;
            c.fill();
        }
        for (let j = 0; j < 3; j++) {
            c.beginPath();
            for (let i = 0; i <= 18; i++) {
                const u = i / 18, A = j * TAU / 3 + u * 4 + t / 500;
                c.lineTo(Math.cos(A) * W * u * 1.1, Math.sin(A) * H * u * 1.4);
            }
            c.strokeStyle = 'rgba(178, 160, 255, .45)';
            c.lineWidth = 3;
            c.stroke();
        }
        c.restore();
        for (const m of [-1, 1]) {
            const lw = W * mix(1, .1, open);
            if (lw < 1)
                continue;
            const x = m > 0 ? W - lw : -W;
            c.beginPath();
            c.rect(x, -H, lw, H * 2);
            const d = c.createLinearGradient(x, 0, x + lw, 0);
            d.addColorStop(m > 0 ? 1 : 0, '#a06a38');
            d.addColorStop(m > 0 ? 0 : 1, open > .5 ? '#5c3619' : '#c08a4e');
            ink(c, d, 2, '#2a1a0e');
            for (const u of [.25, .5, .75]) {
                c.beginPath();
                c.moveTo(x, -H + H * 2 * u);
                c.lineTo(x + lw, -H + H * 2 * u);
                c.strokeStyle = 'rgba(42, 26, 14, .6)';
                c.lineWidth = 1.2;
                c.stroke();
            }
            for (const u of [-.62, .62]) {
                c.beginPath();
                c.roundRect(m > 0 ? W - lw * .7 : -W, H * u - 3.4, lw * .7, 6.8, 2);
                ink(c, '#8c94a8', 1.2, '#20222c');
            }
            if (open < .3) {
                c.beginPath();
                c.arc(m * W * .12, 0, 5 * k, 0, TAU);
                c.strokeStyle = '#20222c';
                c.lineWidth = 4;
                c.stroke();
                c.strokeStyle = '#c4ccdc';
                c.lineWidth = 2;
                c.stroke();
            }
        }
    });
    return { ms, begin() { S.move(me.el, [{ transform: 'none' }, { transform: 'translateY(-15px) rotate(-3deg)', offset: .55, easing: 'cubic-bezier(.6,0,1,.6)' }, { transform: 'translateY(4px) scale(1.04, .88)', offset: .76 }, { transform: 'none' }], { duration: STOMP + 50 }); }, step(t, o) {
            if (!stomp && t >= STOMP) {
                stomp = true;
                if (p.el !== me.el)
                    shove(S, me, { push: 7, far: 130, list: rest(w, p) });
                up = lift(w, p);
                for (let i = 0; i < 14; i++)
                    F.puff('dust', me.x + rnd(-.5, .5) * me.w, me.t + me.h, rnd(-150, 150), rnd(-40, 0), 5 * k, 13 * k, .32, { a: .7 });
            }
            if (!stomp || done)
                return;
            const open = t < SHUT[0] ? out(part(t, OPEN[0], OPEN[1]), 1.8) : t < ms ? 1 - inn(part(t, SHUT[0], SHUT[1]), 2) : out(part(t, OUT[0], OUT[1]), 1.8);
            hatch(lo, open, t, part(t, STOMP, STOMP + 30));
            const back = part(t, OUT[0] + 40, LAND), fall = inn(part(t, FALL[0], FALL[1]), 1.6), gh = up === null || up === void 0 ? void 0 : up.l[0];
            if (t < FALL[1]) {
                const hang = part(t, OPEN[1], HANG) * (fall > 0 ? 0 : 1);
                up === null || up === void 0 ? void 0 : up.put(pose(Math.sin(t / 10) * 2.2 * hang, -7 * Math.sin(part(t, STOMP, HANG) * Math.PI) * k, Math.sin(t / 14) * 2 * hang + fall * 250, mix(1, .02, fall)));
            }
            else if (t < OUT[0]) {
                if (gh)
                    gh.style.opacity = '0';
            }
            else {
                if (gh)
                    gh.style.opacity = '1';
                const h = Math.sin(back * Math.PI) * 62 * k, z = back < .55 ? mix(.05, 1.16, out(back / .55, 1.6)) : mix(1.16, 1, both((back - .55) / .45));
                up === null || up === void 0 ? void 0 : up.put(pose(0, -h, (1 - back) * -300, z));
                if (back < .5 && often(1.2))
                    F.spark(p.x + rnd(-14, 14), p.y, rnd(-160, 160), rnd(-260, -40), 'psy', { life: .35 });
            }
            if (!slam && t >= SHUT[1]) {
                slam = true;
                shove(S, p, { push: 11, far: 150, list: rest(w, p) });
                for (let i = 0; i < 22; i++) {
                    const [x, y, nx, ny] = round(p, i / 22, 6);
                    F.puff('dust', x, y, nx * rnd(60, 190), ny * rnd(40, 130), 5 * k, rnd(11, 20) * k, .4, { a: .75 });
                }
                for (const el of rest(w, p)) {
                    const q = S.at(el), dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy);
                    if (d < 190 * k)
                        ride(w, el, PEEK[0], ms + 40, (T) => { const u = both(part(T, PEEK[0], PEEK[0] + 110)) * (1 - both(part(T, PEEK[1], ms + 30))); return { transform: `translate(${(dx / d * 9 * u).toFixed(1)}px, ${(dy / d * 7 * u).toFixed(1)}px) rotate(${(Math.sign(dx || 1) * 5 * u).toFixed(2)}deg)` }; }, 14);
                }
            }
            if (t >= LAND) {
                done = true;
                up === null || up === void 0 ? void 0 : up.home();
                S.move(p.el, [{ transform: 'none' }, { transform: 'translateY(3px) scale(1.04, .86)', offset: .3 }, { transform: 'none' }], { duration: 180 });
                shove(S, p, { push: 7, far: 110, list: rest(w, p) });
                for (let i = 0; i < 12; i++)
                    F.puff('dust', p.x + rnd(-.5, .5) * p.w, p.t + p.h, rnd(-130, 130), rnd(-40, 0), 4 * k, 12 * k, .3, { a: .7 });
            }
        } };
});
export const elementalBane = timed((w) => {
    var _a;
    const { S, F, hi: g, me, k } = w, p = prey(w, 130, 10), B = BANE[(_a = w.opts) === null || _a === void 0 ? void 0 : _a.type] || BANE.fire, IN = [30, 300], HIT1 = 430, PEEL = [600, 940], HIT2 = 1050, ms = 1300, R = 10.5 * k, L = Math.hypot(p.x - me.x, p.y - me.y) || 1, ux = (p.x - me.x) / L, uy = (p.y - me.y) / L, edge = ([p.x - ux * p.w * .42, p.y - uy * p.h * .5]);
    const rows = Math.ceil(p.h / (R * .82)) + 1, cols = Math.ceil(p.w / (R * 1.42)) + 1, list = Array.from({ length: rows * cols }, (_, i) => { const j = rows - 1 - Math.floor(i / cols), x = -p.w / 2 + ((i % cols) + (j % 2 ? .5 : 0) + (hash(i + 60) - .5) * .3) * R * 1.42, y = -p.h / 2 + (j + (hash(i + 70) - .5) * .35) * R * .82 - 2; return { i, z: mix(.86, 1.22, hash(i + 80)), r: (hash(i + 90) - .5) * .5, x: Math.min(x, p.w / 2 + 2), y: Math.min(y, p.h / 2 - 3), d: Math.hypot(x + ux * p.w * .5, y), at: PEEL[0] + hash(i) * (PEEL[1] - PEEL[0] - 90), off: false }; });
    let n = 0;
    const shake = { x: 0, y: 0 };
    const bolt = (t, T0, T1) => { const q = part(t, T0, T1); if (q <= 0 || q >= 1)
        return; const x = mix(me.x, edge[0], q), y = mix(me.y, edge[1], q) - Math.sin(q * Math.PI) * 24 * k; for (let i = 0; i < 3; i++)
        F.spark(x, y, rnd(-30, 30), rnd(-30, 30), B.spark, { life: rnd(.12, .24) }); g.beginPath(); g.arc(x, y, 5.5 * k, 0, TAU); ink(g, B.c[0], 1.6, B.c[2]); };
    return { ms, begin() { press(S, me.el, .3); }, step(t, o) {
            for (const s of list) {
                const q = clamp(pop(part(t, IN[0] + s.d * .9, IN[0] + s.d * .9 + 150))), e = part(t, s.at, s.at + 330);
                if (q <= .02 || e >= 1)
                    continue;
                const lift0 = Math.sin(Math.min(1, e * 3) * Math.PI / 2), T = Math.max(0, t - s.at - 100) / 1000, x = p.x + shake.x + s.x + (hash(s.i + 9) - .5) * 260 * T, y = p.y + s.y - lift0 * 7 * k + (-130 * T + 900 * T * T) * k;
                at(g, x, y, s.r + e * (hash(s.i + 5) - .5) * 9, s.z * q * .84 * (1 + .12 * lift0), s.z * q * 1.12 * (1 - .55 * Math.abs(Math.sin(e * 9)) * (e > 0 ? 1 : 0)), () => { g.globalAlpha = 1 - part(e, .7, 1); flake(g, R, B.c); });
                if (e > 0 && !s.off) {
                    s.off = true;
                    if (s.i % 2)
                        F.spark(x, y, rnd(-60, 60), rnd(-80, 0), 'necro', { life: .4 });
                }
            }
            const cur = part(t, 520, 640) * (1 - part(t, PEEL[1], PEEL[1] + 90));
            if (cur > .02)
                for (const m of [-1, 0, 1]) {
                    const tx = p.x + Math.sin(t / 70 + m * 2) * p.w * .42, ty = p.y + m * p.h * .32;
                    line(g, run(12, (u) => { const [x, y] = bow([me.x, me.y], [mix(me.x, p.x, .5) + m * 30 * k, mix(me.y, p.y, .5) - 40 * k], [tx, ty], u * cur); return [x + Math.sin(u * 13 - t / 45 + m) * 5 * k * Math.sin(u * Math.PI), y]; }), [[4.6 * k * cur, '#2a1440'], [2.2 * k * cur, '#a45cff'], [.8, '#f0dcff']]);
                }
            bolt(t, HIT1 - 130, HIT1);
            bolt(t, HIT2 - 130, HIT2);
            if (n < 1 && t >= HIT1) {
                n = 1;
                tug(S, p.el, ux * 2, uy * 2, 120);
                for (let i = 0; i < 9; i++)
                    F.spark(edge[0], edge[1], -ux * rnd(80, 260) + rnd(-90, 90), -uy * rnd(80, 260) - rnd(20, 130), B.spark, { life: rnd(.2, .4) });
            }
            if (n < 2 && t >= HIT2) {
                n = 2;
                const s = Math.sign(ux) || 1;
                if (p.el !== me.el)
                    ride(w, p.el, HIT2, ms + 260, (T) => { const a = part(T, HIT2, HIT2 + 90), b = both(part(T, HIT2 + 200, ms + 240)), q = out(a, 2) * (1 - b); return { transform: `translate(${(ux * 24 * k * q).toFixed(1)}px, ${(uy * 18 * k * q - Math.sin(a * Math.PI) * 10).toFixed(1)}px) rotate(${(s * 16 * q + Math.sin(T / 16) * 3 * q).toFixed(2)}deg)` }; }, 34);
                shove(S, p, { push: 9, far: 130, list: rest(w, p) });
                for (let i = 0; i < 34; i++) {
                    const a = Math.atan2(uy, ux) + rnd(-1.1, 1.1), z = rnd(80, 380);
                    F.spark(edge[0], edge[1], Math.cos(a) * z, Math.sin(a) * z - 60, B.spark, { life: rnd(.25, .6) });
                    if (i % 2)
                        F.puff(B.puff, edge[0] + rnd(-20, 20), edge[1] + rnd(-12, 12), Math.cos(a) * z * .5, Math.sin(a) * z * .5, 6 * k, rnd(18, 32) * k, rnd(.25, .45), { a: .9 });
                }
            }
            if (o < 60 && t > HIT2 && often(1.4))
                F.spark(p.x + ux * 24 * k + rnd(-.5, .5) * p.w, p.y + rnd(-.5, .5) * p.h, rnd(-40, 40), rnd(-90, 0), B.spark, { life: .35 });
        } };
});
export const graspingVine = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, p = prey(w, 130, 20), side = p.x > v.x ? -1 : 1, GROW = [30, 380], WIND = [340, 520], LASH = [520, 640], TUG1 = [700, 900], TUG2 = [920, 1130], ms = 1230, OFF = ms + 230;
    const root = ([clamp(p.x + side * (p.w * .5 + 34 * k), v.l + 26 * k, v.l + v.w - 26 * k), Math.min(v.t + v.h - 8, p.t + p.h + 62 * k)]), G = ['#1c3a16', '#4f8f35', '#a9d866'], reach = Math.hypot(root[0] - p.x, root[1] - p.y);
    let up = null, hit = false, done = false, n = 0;
    const stem = (c, pts, f) => { if (pts.length < 3)
        return; ribbon(c, pts, (q) => f(q) + 1.4); c.fillStyle = G[0]; c.fill(); ribbon(c, pts, f); c.fillStyle = G[1]; c.fill(); ribbon(c, pts.map(([x, y]) => [x - 1.2 * k, y - 1.2 * k]), (q) => f(q) * .3); c.fillStyle = G[2]; c.fill(); for (let i = 1; i < pts.length - 1; i += 2) {
        const [x, y] = pts[i], d = Math.atan2(pts[i + 1][1] - pts[i - 1][1], pts[i + 1][0] - pts[i - 1][0]), m = i % 4 === 1 ? 1 : -1, r = f(i / (pts.length - 1));
        if (r < 1.5)
            continue;
        at(c, x, y, d + m * (Math.PI / 2 + .35), 1, 1, () => { c.beginPath(); c.moveTo(r * .7, -r * .55); c.lineTo(r * 2.1, r * .15); c.lineTo(r * .7, r * .55); c.closePath(); ink(c, '#e6e0b0', 1, G[0]); });
    } };
    const pullAt = (t) => (both(part(t, TUG1[0], TUG1[0] + 90)) * .55 + both(part(t, TUG2[0], TUG2[0] + 90)) * .45) * (1 - both(part(t, ms, OFF - 40)));
    return { ms, begin() { press(S, me.el, .4); }, step(t, o) {
            const q = out(part(t, GROW[0], GROW[1]), 1.6), wind = both(part(t, WIND[0], WIND[1])), lash = inn(part(t, LASH[0], LASH[1]), 1.6), z = pullAt(t), d = Math.min(38 * k, reach * .35), slap = Math.sin(part(t, LASH[1], LASH[1] + 140) * Math.PI) * 6, jit = t > TUG1[0] && t < ms ? Math.sin(t / 11) * 1.3 : 0, off = { x: (root[0] - p.x) / reach * d * z - side * slap + jit, y: (root[1] - p.y) / reach * d * z + slap, r: side * 8 * z };
            if (up && !done) {
                up.put(pose(off.x, off.y, off.r, 1));
                if (t >= OFF) {
                    done = true;
                    up.home();
                    tug(S, p.el, 0, 2, 160);
                }
            }
            const drop = o < 0 ? 0 : inn(part(o, 0, 330), 1.6), H = (p.h + 120 * k) * q * (1 - drop), top = ([mix(root[0] + Math.sin(t / 110) * 10 * k, root[0] + side * 40 * k, wind * (1 - lash)), root[1] - H]);
            if (often(q < 1 ? .9 : z > 0 && o < 0 ? .5 : 0))
                F.dot('d', root[0] + rnd(-12, 12) * k, root[1], rnd(-90, 90), rnd(-160, -30), { c: ['#b08a58', '#54371f'], r: rnd(1.4, 3) * k, fall: 520, life: .45 });
            const px = p.x + off.x, py = p.y + off.y, wrap = part(t, LASH[1] - 30, LASH[1] + 120) * (1 - drop), hold = ([px + side * p.w * .3, py - p.h * .5 - 3 * k]);
            const tip = lash < 1 ? ([mix(top[0] - side * 30 * k * (1 - wind) + side * 50 * k * wind, hold[0], lash), mix(top[1] + mix(8, 34, wind) * k, hold[1], lash)]) : hold, C = ([mix(top[0], mix(root[0], tip[0], .5) + side * 26 * k, lash * .8), mix(top[1] - 20 * k, mix(root[1], tip[1], .75) - 40 * k, lash)]), body = run(22, (u) => bow(root, C, tip, u));
            if (q > .03 && drop < 1)
                stem(g, body, (u) => mix(7.4, lash < 1 ? 1.4 : 4.4, u) * k * Math.min(1, q * 1.4) * (1 - drop));
            if (wrap > 0)
                on(g, p, off, () => {
                    const H2 = p.h / 2;
                    for (const [i, x0] of [.31, .03, -.25].entries()) {
                        const a = clamp(wrap * 3 - i), X = side * p.w * x0, w1 = (5.6 - i * .8) * k;
                        if (a <= .02)
                            continue;
                        on(lo, p, off, () => stem(lo, run(6, (u) => [X + side * (-12 + 24 * u) * k * -1 + side * 13 * k, mix(H2 + 6 * k, -H2 - 6 * k, u)], 0, a), () => w1 * .7));
                        stem(g, run(9, (u) => [X + side * (9 - 20 * u) * k, mix(-H2 - 5 * k, H2 + 5 * k, u)], 0, a), (u) => w1 * (.72 + .5 * Math.sin(u * Math.PI)));
                    }
                });
            if (!hit && t >= LASH[1]) {
                hit = true;
                up = lift(w, p);
                shove(S, p, { push: 5, far: 90, list: rest(w, p) });
                for (let i = 0; i < 16; i++)
                    F.spark(hold[0], hold[1], rnd(-160, 160), rnd(-160, 60), 'leaf', { life: rnd(.3, .6) });
            }
            if (n < 2 && t >= [TUG1, TUG2][n][0] + 60) {
                n++;
                for (let i = 0; i < 10; i++)
                    F.puff('dust', px - side * p.w * .4, py + p.h * .4, side * rnd(20, 90), rnd(-40, 20), 4 * k, 11 * k, .3, { a: .6 });
                if (n === 2)
                    shove(S, { ...p, x: px, y: py }, { push: 5, far: 90, list: rest(w, p) });
            }
        } };
});
export const HOLDS = {
    'dominate-beast': calmHold(dominateBeast, 1300, 1.7), confusion, compulsion, polymorph, banishment, 'elemental-bane': elementalBane, 'grasping-vine': graspingVine,
    'wall-of-fire': field.wallOfFire, 'sickening-radiance': field.radiance, 'storm-sphere': field.stormSphere, 'watery-sphere': field.waterySphere,
    stoneskin: own.stoneskin, 'greater-invisibility': own.unseen, 'guardian-of-nature': own.guardian, 'locate-creature': own.locate,
    'spirit-of-death': call.reaper, 'summon-elemental': call.elemental, 'summon-aberration': call.aberration, 'conjure-woodland-beings': calmHold(call.woodland, 1300, 1.5),
};
export const WAYS = {
    'charm-monster': [charmMonster, 1900], 'gate-seal': calm(field.gateSeal, 1760, 1.45), 'hallucinatory-terrain': [field.mirage, 2000], 'vitriolic-sphere': [field.vitriolic, 1900],
};
export const AFTER = ['vitriolic-sphere'];
