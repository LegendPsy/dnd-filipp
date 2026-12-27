// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells4a-call.js
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { card } from '../ways.js';
import { limb } from '../../roll-fx/draw.js';
import { often, timed } from './circle1-draw.js';
import { creature, flame, pop, shag } from './druid-draw.js';
import { gust, ribbon, stalk } from './sorcerer-draw.js';
import { skull } from './warlock-draw.js';
import { exit, tabOf } from './spells4a-kit.js';
import { rest, ride } from './spells2b-self.js';
import { at, hash, ink, line, poly, run, TAU } from './spells4a-draw.js';
import { dent } from './trace.js';
const who = (w) => { var _a; return [(_a = w.opts) === null || _a === void 0 ? void 0 : _a.creature].flat().filter(Boolean).map(String); };
const off = (t, a, b, from, goal, k) => { const q = part(t, a, b), e = inn(q, 1.4); return [mix(from[0], goal[0], both(q)), mix(from[1], goal[1], e) - Math.sin(q * Math.PI) * 46 * k, mix(1, .16, inn(q, 1.5)), q]; };
const arrive = (w, goal, spark) => { const b = tabOf(w); if (b)
    press(w.S, b.n, 1.4); for (let i = 0; i < 16; i++)
    w.F.spark(goal[0], goal[1], rnd(-160, 160), rnd(-200, 30), spark, { life: rnd(.25, .5) }); };
const thump = (w, x, y, z) => { const { S, F, me, k } = w; press(S, me.el, z); shove(S, me, { push: 8 * z, far: 120, list: rest(w) }); for (let i = 0; i < 16 * z; i++)
    F.puff('dust', x + rnd(-30, 30) * k, y, rnd(-160, 160) * z, rnd(-46, 0), 4 * k, rnd(8, 16) * k, .35, { a: .7 }); };
function tarot(g, s, face, open) {
    const h = s * 1.62;
    g.beginPath();
    g.roundRect(-s, -h, s * 2, h * 2, s * .16);
    const l = g.createLinearGradient(-s, -h, s, h);
    l.addColorStop(0, '#ffefb4');
    l.addColorStop(.5, '#d59c38');
    l.addColorStop(1, '#8a5a1c');
    ink(g, l, 2, '#2c190a');
    g.beginPath();
    g.roundRect(-s * .84, -h * .9, s * 1.68, h * 1.8, s * .1);
    ink(g, face ? '#e8dcc0' : '#3a2560', 1.3, '#2c190a');
    if (!face) {
        for (let i = 0; i < 8; i++)
            at(g, 0, 0, i / 8 * TAU, 1, 1, () => { g.beginPath(); g.moveTo(0, -s * .16); g.lineTo(s * .13, -s * .44); g.lineTo(0, -s * .72); g.lineTo(-s * .13, -s * .44); g.closePath(); ink(g, i % 2 ? '#ffd873' : '#c9a6ff', 1, '#1c1034'); });
        g.beginPath();
        g.arc(0, 0, s * .17, 0, TAU);
        ink(g, '#fff3c8', 1.1, '#1c1034');
        for (const m of [-1, 1]) {
            g.beginPath();
            g.arc(0, m * h * .7, s * .12, 0, TAU);
            ink(g, '#ffd873', 1, '#1c1034');
        }
        return;
    }
    g.beginPath();
    g.moveTo(-s * .52, h * .74);
    g.lineTo(-s * .52, -h * .3);
    g.arc(0, -h * .3, s * .52, Math.PI, 0);
    g.lineTo(s * .52, h * .74);
    g.closePath();
    const d = g.createRadialGradient(0, 0, 2, 0, 0, h * .8);
    d.addColorStop(0, '#d8ffe6');
    d.addColorStop(.4, '#4fc98a');
    d.addColorStop(1, '#0e4a3a');
    ink(g, d, 1.8, '#2c190a');
    if (open < 1) {
        g.save();
        g.clip();
        const W = s * 1.04 * (1 - open * .9);
        g.beginPath();
        g.rect(-s * .52, -h * .8, W, h * 1.6);
        ink(g, '#5c3a24', 1.6, '#1f1008');
        for (const u of [.3, .62]) {
            g.beginPath();
            g.moveTo(-s * .52 + W * u, -h);
            g.lineTo(-s * .52 + W * u, h);
            g.stroke();
        }
        g.beginPath();
        g.arc(-s * .52 + W * .84, h * .2, s * .07, 0, TAU);
        ink(g, '#ffd873', 1, '#1f1008');
        g.restore();
    }
}
function grim(g, s, t, swing, side) {
    const hem = run(14, (u) => ([mix(-s * .36, s * .36, u), Math.sin(u * 19 + t / 90) * s * .04 + (Math.round(u * 14) % 2 ? s * .05 : -s * .07)])), hand = ([side * s * .3, -s * .5]), a = side * (swing * 1.15 + .12);
    const scythe = () => at(g, hand[0], hand[1], a, side, 1, () => { line(g, run(8, (u) => [Math.sin(u * 4) * s * .02, mix(s * .5, -s * .66, u)]), [[s * .062, '#1c1008'], [s * .038, '#8a5a34']]); g.beginPath(); g.moveTo(-s * .03, -s * .62); g.bezierCurveTo(s * .3, -s * .86, s * .62, -s * .66, s * .76, -s * .3); g.bezierCurveTo(s * .54, -s * .52, s * .3, -s * .6, -s * .02, -s * .5); g.closePath(); const l = g.createLinearGradient(0, -s * .8, 0, -s * .36); l.addColorStop(0, '#8c98b0'); l.addColorStop(1, '#f6fbff'); ink(g, l, 1.7, '#161a24'); });
    g.beginPath();
    g.moveTo(-s * .1, -s * .86);
    g.bezierCurveTo(-s * .4, -s * .74, -s * .34, -s * .3, -s * .38, 0);
    for (const [x, y] of hem)
        g.lineTo(x, y);
    g.bezierCurveTo(s * .34, -s * .3, s * .4, -s * .74, s * .1, -s * .86);
    g.closePath();
    const l = g.createLinearGradient(0, -s, 0, s * .1);
    l.addColorStop(0, '#5b5478');
    l.addColorStop(.6, '#352f52');
    l.addColorStop(1, 'rgba(60, 120, 110, .75)');
    ink(g, l, 1.9, '#120f1e');
    for (const u of [-.2, -.04, .15])
        line(g, run(6, (q) => [u * s * mix(.7, 1.3, q) + Math.sin(q * 4 + t / 160) * s * .012, mix(-s * .6, -s * .06, q)]), [[1.4, 'rgba(18, 15, 30, .6)']]);
    g.beginPath();
    g.moveTo(-s * .24, -s * .66);
    g.bezierCurveTo(-s * .34, -s * 1.02, -s * .12, -s * 1.2, s * .02, -s * 1.2);
    g.bezierCurveTo(s * .2, -s * 1.16, s * .32, -s, s * .24, -s * .66);
    g.quadraticCurveTo(0, -s * .52, -s * .24, -s * .66);
    g.closePath();
    ink(g, '#4a4468', 1.9, '#120f1e');
    g.beginPath();
    g.ellipse(0, -s * .86, s * .165, s * .22, 0, 0, TAU);
    g.fillStyle = '#221c38';
    g.fill();
    skull(g, 0, -s * .84, s * .125, .1 + .25 * Math.max(0, swing), 1, 0);
    scythe();
    limb(g, [[side * s * .2, -s * .66], [side * s * .34, -s * .58], hand], s * .2, ['#4a4468', '#6b6490', '#120f1e']);
    g.beginPath();
    g.arc(hand[0], hand[1], s * .045, 0, TAU);
    ink(g, '#e8e4cc', 1.3, '#120f1e');
}
export const reaper = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, s = 24 * k, X = clamp(me.x, v.l + 60 * k, v.l + v.w - 60 * k), Y = clamp(me.y, v.t + 60 * k, v.t + v.h - 46 * k), DROP = 230, FLIP = [330, 520], DOOR = [500, 620], RISE = [560, 850], CUT = [900, 1060], GO = 1120, ms = 1420, goal = exit(w), H = 104 * k, side = X < v.x ? 1 : -1, BY = Math.max(Y - 8 * k, v.t + H * 1.24);
    let hit = false, cut = false, end = false;
    return { ms, step(t) {
            const fade = 1 - part(t, GO + 40, GO + 260);
            if (fade > 0) {
                const f = part(t, 0, DROP), y = mix(v.t - 60 * k, Y, inn(f, 1.5)), fl = part(t, FLIP[0], FLIP[1]), c = Math.cos(both(fl) * Math.PI), up = Math.sin(fl * Math.PI) * 22 * k;
                at(g, X + Math.sin((1 - f) * 7) * 26 * k * (1 - f), y - up, (1 - f) * 2.4 + side * .06, (f < 1 ? Math.max(.12, Math.abs(Math.cos((1 - f) * 8))) : Math.max(.05, Math.abs(c))), 1, () => { g.globalAlpha = fade; tarot(g, s, fl > .5, both(part(t, DOOR[0], DOOR[1]))); });
            }
            if (!hit && t >= DROP) {
                hit = true;
                thump(w, X, Y + s, 1);
            }
            if (t > DOOR[0] && t < GO && often(1.1))
                F.puff('sick', X + rnd(-10, 10) * k, Y + rnd(-12, 12) * k, rnd(-26, 26), rnd(-60, -20), 3 * k, rnd(8, 13) * k, .45, { a: .7 });
            const r = both(part(t, RISE[0], RISE[1])), [x, y, z, q] = off(t, GO, ms, [X, BY], goal, k);
            if (r <= 0 || q >= 1)
                return;
            const sw = t < CUT[0] ? -both(part(t, RISE[1] - 90, CUT[0])) * .75 : mix(-.75, 1.05, out(part(t, CUT[0], CUT[0] + 110), 1.6)) * (1 - both(part(t, CUT[1], GO + 40)));
            const zz = z * mix(.22, 1, r);
            at(g, x, mix(Y + 8 * k, y, r), Math.sin(t / 130) * .03 + sw * side * .08, zz, zz, () => { g.globalAlpha = Math.min(1, r * 1.6); grim(g, H, t, sw, side); });
            const a = part(t, CUT[0] + 10, CUT[0] + 90), b = 1 - part(t, CUT[0] + 100, CUT[0] + 290);
            if (a > 0 && b > 0) {
                const R = H * .92, cx = X + side * H * .3, cy = BY - H * .5, A = (u) => -Math.PI / 2 + side * mix(-.7, 1.75, u);
                g.beginPath();
                for (const p of run(16, (u) => [cx + Math.cos(A(u)) * R, cy + Math.sin(A(u)) * R], 0, a))
                    g.lineTo(...p);
                for (const p of run(16, (u) => { const rr = R * (1 - .3 * Math.sin(u * Math.PI)); return [cx + Math.cos(A(u)) * rr, cy + Math.sin(A(u)) * rr]; }, 0, a).reverse())
                    g.lineTo(...p);
                g.closePath();
                g.fillStyle = `rgba(206, 255, 226, ${(.75 * b).toFixed(2)})`;
                g.fill();
            }
            if (!cut && t >= CUT[0] + 20) {
                cut = true;
                for (const el of rest(w)) {
                    const p = S.at(el), d = Math.hypot(p.x - X, p.y - BY + H * .4);
                    if (d > 210 * k)
                        continue;
                    const T = CUT[0] + 20 + d * .35;
                    ride(w, el, T, T + 330, (u) => { const m = Math.sin(part(u, T, T + 330) ** .6 * Math.PI); return { transform: `translate(${(side * 6 * m).toFixed(1)}px, ${(8 * k * m).toFixed(1)}px) scale(1, ${(1 - .2 * m).toFixed(3)})` }; }, 16);
                }
            }
            if (q > 0 && often(1.3))
                F.puff('necro', x + rnd(-14, 14) * z, y - H * .3 * z, rnd(-24, 24), rnd(-20, 20), 4 * k, rnd(8, 14) * k * z, .4, { a: .7 });
            if (!end && q > .97) {
                end = true;
                arrive(w, goal, 'necro');
            }
        } };
});
const EYE = (g, x, y, r, c, line0, lid) => { for (const m of [-1, 1]) {
    g.beginPath();
    g.ellipse(x + m * r * 1.5, y, r, r * 1.15 * (1 - lid), m * .3, 0, TAU);
    ink(g, c, 1.4, line0);
} };
const SPIRIT = {
    air(g, s, t, q, nod) {
        const H = s * q, L = (u) => ([Math.sin(t / 120 + u * 3) * s * .07 * u, -H * u]);
        for (const [z, c] of ([[1.1, 'rgba(38, 58, 96, .9)'], [1, 'rgba(150, 184, 224, .94)']])) {
            ribbon(g, run(16, L), (u) => s * mix(.05, .36, u ** .8) * z * Math.min(1, (1 - u) * 6 + .3));
            g.fillStyle = c;
            g.fill();
        }
        for (let i = 0; i < 9; i++) {
            const u = (i + .5) / 9, [x, y] = L(u), w0 = s * mix(.06, .36, u ** .8), A = t / 74 + i * 1.7;
            g.beginPath();
            g.ellipse(x, y, w0, w0 * .26, 0, A, A + 2.7);
            g.strokeStyle = i % 2 ? 'rgba(255, 255, 255, .95)' : 'rgba(84, 116, 170, .8)';
            g.lineWidth = s * .026;
            g.lineCap = 'round';
            g.stroke();
        }
        for (const m of [-1, 1]) {
            const [x, y] = L(.62);
            gust(g, run(12, (u) => [x + m * s * (.2 + .46 * u), y + Math.sin(u * 5 + t / 80) * s * .08 - s * .12 * u - nod * s * .1]), s * .075, 1);
        }
        const [x, y] = L(.8);
        EYE(g, x, y + nod * s * .05, s * .066, '#f6ffff', '#26406a', 0);
        for (const m of [-1, 1])
            line(g, [[x + m * s * .03, y - s * .07], [x + m * s * .17, y - s * .13]], [[s * .035, '#26406a']]);
    },
    earth(g, s, t, q, nod) {
        const R = ([[-.2, -.09, .15, .12, 0], [.2, -.09, .15, .12, 1], [-.17, -.27, .13, .12, 2], [.17, -.27, .13, .12, 3], [0, -.53, .32, .21, 4], [-.38, -.62, .15, .14, 5], [.38, -.62, .15, .14, 6], [-.45, -.4, .12, .13, 7], [.45, -.4, .12, .13, 8], [-.45, -.2, .15, .12, 9], [.45, -.2, .15, .12, 10], [0, -.84, .19, .15, 11]]);
        for (const [x, y, a, b, i] of R) {
            const z = clamp(q * 1.8 - i * .07), m = clamp(z);
            if (m <= .02)
                continue;
            const up = 1 - out(m, 2.4), X = x * s * (1 + up * .8), Y = y * s * (1 - up) + (i === 11 ? nod * s * .05 : 0), sh = Math.sin(t / 150 + i) * s * .006;
            at(g, X + sh, Y, up * (i % 2 ? 2 : -2) + (hash(i) - .5) * .24, m, m, () => { poly(g, Array.from({ length: 7 }, (_, j) => { const A = j / 7 * TAU + .3, r = mix(.84, 1.13, hash(i * 9 + j)); return [Math.cos(A) * a * s * r, Math.sin(A) * b * s * r]; }), true); const l = g.createLinearGradient(0, -b * s, 0, b * s); l.addColorStop(0, '#d9c49a'); l.addColorStop(.5, '#96805e'); l.addColorStop(1, '#55452f'); ink(g, l, 1.9, '#241a10'); if (i % 3 === 0 || i === 4) {
                g.beginPath();
                g.ellipse(-a * s * .2, -b * s * .74, a * s * .6, b * s * .28, -.1, 0, TAU);
                ink(g, '#7db34e', 1.2, '#26401a');
            } line(g, [[-a * s * .3, -b * s * .1], [0, b * s * .2], [a * s * .1, b * s * .6]], [[1.2, 'rgba(36, 26, 16, .6)']]); });
        }
        if (q > .85) {
            EYE(g, 0, -s * .84 + nod * s * .05, s * .036, '#ffd05a', '#241a10', 0);
            line(g, [[-s * .13, -s * .92 + nod * s * .05], [s * .13, -s * .92 + nod * s * .05]], [[s * .04, '#55452f']]);
        }
    },
    fire(g, s, t, q, nod) {
        const c = ['#a32a12', '#f0641e', '#ffb53e', '#fff3bc'], H = s * q;
        g.save();
        at(g, 0, 0, 0, 1.08, 1.05, () => flame(g, s * .3 * Math.min(1, q * 1.5), H, t, ['#3a0d08'], Math.sin(t / 160) * .06));
        flame(g, s * .3 * Math.min(1, q * 1.5), H, t, c, Math.sin(t / 160) * .06);
        g.restore();
        if (q > .4)
            for (const m of [-1, 1]) {
                const z = part(q, .4, 1), up = .55 + nod * .5;
                const p = run(9, (u) => [m * s * (.14 + .34 * u * z), -s * (.44 + (Math.sin(u * 2.4) * .06 + u * u * .3 * up) * z) + Math.sin(t / 60 + u * 5) * s * .014]);
                limb(g, p, s * .2 * z, ['#f0641e', '#ffd15c', '#3a0d08']);
                const [x, y] = p[9];
                at(g, x, y + s * .02, m * .3, 1, 1, () => flame(g, s * .07 * z, s * .22 * z, t + m * 200, c));
            }
        for (let i = 0; i < 6; i++) {
            const X = (i / 5 - .5) * s * .46;
            g.beginPath();
            g.ellipse(X, -s * .01, s * .07, s * .045, hash(i), 0, TAU);
            ink(g, i % 2 ? '#4a1c12' : '#7a2614', 1.2, '#1c0805');
        }
        if (q > .7) {
            EYE(g, 0, -s * .5 + nod * s * .04, s * .046, '#fffdf0', '#7a1c0c', 0);
            g.beginPath();
            g.moveTo(-s * .09, -s * .37);
            g.quadraticCurveTo(0, -s * (.29 - .05 * nod), s * .09, -s * .37);
            g.quadraticCurveTo(0, -s * .34, -s * .09, -s * .37);
            g.fillStyle = '#7a1c0c';
            g.fill();
        }
    },
    water(g, s, t, q, nod) {
        g.beginPath();
        g.ellipse(0, 0, s * .52 * Math.min(1, q * 2.4), s * .1 * Math.min(1, q * 2.4), 0, 0, TAU);
        ink(g, '#3f9fd0', 1.6, '#12406a');
        const z = part(q, .25, 1);
        if (z <= .02)
            return;
        const H = s * z, w0 = Math.sin(t / 130) * s * .03;
        const body = () => { g.beginPath(); g.moveTo(-s * .4, 0); g.bezierCurveTo(-s * .26, -H * .3, -s * .34 + w0, -H * .74, -s * .04 + w0, -H * .97); g.bezierCurveTo(s * .16 + w0, -H * 1.08, s * .42, -H * (.96 - nod * .08), s * .4 + w0, -H * (.7 - nod * .1)); g.bezierCurveTo(s * .3, -H * .82, s * .2, -H * .78, s * .21, -H * .62); g.bezierCurveTo(s * .22, -H * .36, s * .22, -H * .2, s * .4, 0); g.closePath(); };
        body();
        const l = g.createLinearGradient(-s * .3, -H, s * .3, 0);
        l.addColorStop(0, '#d6f8ff');
        l.addColorStop(.4, '#5cc0e6');
        l.addColorStop(1, '#1f6fae');
        ink(g, l, 2, '#12406a');
        g.save();
        body();
        g.clip();
        for (let i = 0; i < 5; i++)
            line(g, run(12, (u) => [mix(-s * .4 + i * s * .15, -s * .05 + i * s * .07 + w0, u) + Math.sin(u * 7 + t / 80 + i) * s * .016, -H * u]), [[s * .022, i % 2 ? 'rgba(255, 255, 255, .7)' : 'rgba(18, 64, 106, .4)']]);
        for (let i = 0; i < 7; i++) {
            const u = (t / 700 + hash(i)) % 1;
            g.beginPath();
            g.arc((hash(i + 3) - .5) * s * .4, -H * u, s * .018 * (1 + hash(i + 6)), 0, TAU);
            g.strokeStyle = 'rgba(255, 255, 255, .9)';
            g.lineWidth = 1.2;
            g.stroke();
        }
        g.restore();
        line(g, run(14, (u) => { const a = mix(-2.7, .5, u); return [s * .14 + w0 + Math.cos(a) * s * .27, -H * .82 + Math.sin(a) * H * .19]; }), [[s * .06, 'rgba(255, 255, 255, .92)']]);
        for (const m of [-1, 1])
            limb(g, run(8, (u) => [m * s * (.22 + .32 * u) - s * .03, -H * (.46 + .2 * Math.sin(u * 2.2 + nod)) + Math.sin(t / 90 + u * 4) * s * .02]), s * .15 * z, ['#5cc0e6', '#d6f8ff', '#12406a']);
        EYE(g, s * .0 + w0, -H * .7 + nod * s * .04, s * .05, '#ffffff', '#12406a', 0);
        for (const m of [-1, 1]) {
            g.beginPath();
            g.arc(w0 + m * s * .075 + s * .012, -H * .7 + nod * s * .04 + s * .008, s * .022, 0, TAU);
            g.fillStyle = '#12406a';
            g.fill();
        }
    },
};
const KIND = { air: 'snd', earth: 'gold', fire: 'fire', water: 'water' };
export const elemental = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, id = who(w)[0] || '', type = (['air', 'earth', 'fire', 'water'].find((x) => id.includes(x)) || 'earth'), s = 108 * k, X = clamp(me.x, v.l + 62 * k, v.l + v.w - 62 * k), Y = clamp(me.t + me.h * .45, v.t + s * 1.24, v.t + v.h - 6), COME = [20, 520], FORM = [330, 760], NOD = [800, 1020], GO = 1050, ms = 1380, goal = exit(w), N = Math.round(26 * Math.min(2, w.f));
    const bits = Array.from({ length: N }, (_, i) => { const a = hash(i) * TAU, r = mix(90, 250, hash(i + 50)) * k * Math.min(1.6, w.f), x = clamp(X + Math.cos(a) * r, v.l + 4, v.l + v.w - 4), y = clamp(Y + Math.sin(a) * r * .8, v.t + 4, v.t + v.h - 4); return { x, y, at: COME[0] + hash(i + 90) * 190, r: mix(3.6, 8.4, hash(i + 20)) * k, a: hash(i + 7) * 6, i }; });
    let set = false, end = false;
    return { ms, begin() { press(S, me.el, .5); if (type === 'air')
            for (const el of rest(w)) {
                const p = S.at(el), dx = X - p.x, dy = Y - p.y, d = Math.hypot(dx, dy) || 1, z = Math.exp(-d / 230);
                if (z > .1)
                    ride(w, el, 30, FORM[1], (t) => { const u = Math.sin(part(t, 30, FORM[1]) * Math.PI); return { transform: `translate(${(dx / d * 12 * z * u + Math.sin(t / 22) * 1.4 * u).toFixed(1)}px, ${(dy / d * 9 * z * u).toFixed(1)}px) rotate(${(Math.sin(t / 60 + d) * 3 * z * u).toFixed(2)}deg)` }; }, 26);
            } }, step(t) {
            for (const b of bits) {
                const T = b.at + 330, q = inn(part(t, b.at, T), 1.5);
                if (t < b.at || q >= 1)
                    continue;
                const jump = type === 'earth' ? Math.sin(q * Math.PI) * 54 * k : 0, sw = Math.sin(q * Math.PI) * 34 * k, dx = X - b.x, dy = Y - b.y, d = Math.hypot(dx, dy) || 1, x = mix(b.x, X, q) - dy / d * sw * (type === 'air' ? 1.6 : type === 'water' ? .3 : .7), y = mix(b.y, Y - (type === 'air' ? 30 * k : 4), q) + dx / d * sw * (type === 'water' ? .2 : .7) - jump;
                if (type === 'air')
                    gust(g, run(10, (u) => { const Q = clamp(q - u * .3); const SW = Math.sin(Q * Math.PI) * 54 * k; return [mix(b.x, X, Q) - dy / d * SW, mix(b.y, Y - 30 * k, Q) + dx / d * SW * .7]; }), 5 * k, .95);
                else if (type === 'earth') {
                    const z = Math.min(1, q * 5 + .3);
                    at(g, x, y, b.a + q * 5, z, z, () => { poly(g, Array.from({ length: 6 }, (_, j) => { const A = j / 6 * TAU, r = b.r * mix(.8, 1.3, hash(b.i * 5 + j)); return [Math.cos(A) * r, Math.sin(A) * r * .84]; }), true); const l = g.createLinearGradient(0, -b.r, 0, b.r); l.addColorStop(0, '#d9c49a'); l.addColorStop(1, '#6a573c'); ink(g, l, 1.5, '#241a10'); });
                    if (q < .16 && often(.5))
                        F.puff('dust', b.x, b.y, rnd(-30, 30), rnd(-60, 0), 3 * k, 9 * k, .3, { a: .7 });
                }
                else if (type === 'fire') {
                    g.beginPath();
                    g.arc(x, y, b.r * .5 * (1 - .4 * q), 0, TAU);
                    ink(g, t / 60 % 2 > 1 ? '#ffb53e' : '#ff8a2c', 1.4, '#6e1c0c');
                    if (often(.6))
                        F.spark(x, y, rnd(-20, 20), rnd(-50, 0), 'fire', { life: .3 });
                }
                else {
                    const A = Math.atan2(dy, dx);
                    at(g, x, y, A, 1, 1, () => { g.beginPath(); g.ellipse(0, 0, b.r * (.8 + 1.1 * q), b.r * .62, 0, 0, TAU); const l = g.createLinearGradient(0, -b.r, 0, b.r); l.addColorStop(0, '#e2fbff'); l.addColorStop(1, '#3a94cc'); ink(g, l, 1.3, '#12406a'); });
                }
            }
            const f = part(t, FORM[0], FORM[1]), grown = type === 'earth' ? f : clamp(pop(f)), [x, y, z, q] = off(t, GO, ms, [X, Y], goal, k), nod = Math.sin(part(t, NOD[0], NOD[1]) * Math.PI);
            if (!set && t >= FORM[1] - 90) {
                set = true;
                thump(w, X, Y, type === 'earth' ? 1.2 : .6);
            }
            if (f <= 0 || q >= 1)
                return;
            const swirl = type === 'air' ? .04 : .02;
            at(g, x, y, Math.sin(t / 120) * swirl, z, z, () => SPIRIT[type](g, s, t, grown, nod));
            if (often(type === 'earth' ? .5 : 1.1)) {
                const px = x + rnd(-30, 30) * k * z, py = y - rnd(0, s) * z;
                if (type === 'fire')
                    F.spark(px, py, rnd(-24, 24), rnd(-150, -50), 'fire', { life: rnd(.3, .55), fall: -40 });
                else if (type === 'water')
                    F.dot('d', px, py, rnd(-60, 60), rnd(-60, 10), { c: ['#f2fdff', '#4fa9d8'], r: rnd(1.2, 2.8) * k, fall: 460, life: .45 });
                else if (type === 'earth')
                    F.dot('d', px, py, rnd(-20, 20), 0, { c: ['#c9a877', '#6b4e32'], r: rnd(1, 2.4) * k, fall: 460, life: .45 });
                else
                    F.puff('fog', px, py, rnd(-60, 60), rnd(-20, 20), 3 * k, 9 * k, .35, { a: .5 });
            }
            if (!end && q > .97) {
                end = true;
                arrive(w, goal, KIND[type]);
            }
        } };
});
function jar(g, s, t, crack) {
    const h = s * 2.5, body = () => { g.beginPath(); g.roundRect(-s, -h, s * 2, h, s * .36); };
    body();
    const l = g.createLinearGradient(-s, 0, s, 0);
    l.addColorStop(0, 'rgba(116, 214, 168, .9)');
    l.addColorStop(.5, 'rgba(186, 246, 204, .82)');
    l.addColorStop(1, 'rgba(60, 146, 118, .92)');
    ink(g, l, 0);
    g.save();
    body();
    g.clip();
    const wob = Math.sin(t / 60);
    limb(g, run(12, (u) => [s * (.62 - Math.sin(u * 5 + wob * .5) * .4), -h * (.04 + u * .74)]), s * .56, ['#a2487f', '#ffb3dc', '#3d1634']);
    stalk(g, run(8, (u) => ([-s * (.3 + .16 * Math.sin(u * 4 + wob)), -h * (.02 + .46 * u)])), s * .46, wob * .5, -.2, 0);
    g.restore();
    body();
    g.strokeStyle = '#12302a';
    g.lineWidth = 2;
    g.stroke();
    line(g, [[-s * .7, -h * .8], [-s * .74, -h * .3]], [[s * .13, 'rgba(255, 255, 255, .85)']]);
    g.beginPath();
    g.roundRect(-s * .86, -h - s * .36, s * 1.72, s * .5, s * .12);
    ink(g, '#b98a54', 1.7, '#2c190a');
    if (crack > 0)
        for (const p of [[[-.2, -.3], [.1, -.46], [-.14, -.62], [.2, -.86]], [[.1, -.46], [.52, -.4], [.86, -.52]], [[-.14, -.62], [-.5, -.6], [-.92, -.76]], [[-.2, -.3], [-.6, -.2], [-.7, -.04]]]) {
            const n = Math.max(2, Math.ceil(p.length * crack));
            line(g, p.slice(0, n).map(([x, y]) => ([x * s, y * h])), [[3, 'rgba(18, 48, 42, .7)'], [1.4, '#ffffff']]);
        }
}
const HORROR = {
    eyes(g, s, t, q, act) {
        const y = -s * .56, r = s * .36;
        for (let i = 0; i < 6; i++) {
            const a = mix(.25, 2.9, i / 5);
            limb(g, run(9, (u) => [Math.cos(a) * r * (.7 + u * .75) + Math.sin(u * 5 + t / 90 + i) * s * .05 * u, y + r * .5 + Math.sin(a) * s * .5 * u]), s * .11, ['#a2487f', '#ffb3dc', '#3d1634']);
        }
        for (const [i, a] of [-2.5, -1.95, -1.4, -.8].entries()) {
            const L = r * (1.55 + .2 * hash(i));
            stalk(g, run(8, (u) => ([Math.cos(a) * L * u + Math.sin(u * 3 + t / 110 + i) * s * .04, y + Math.sin(a) * L * u])), s * .085, Math.sin(t / 130 + i) * .6, -.1, Math.max(0, 1 - act * 3) * .15);
        }
        shag(g, run(17, (u) => [Math.sin(u * TAU * 17 / 18) * r * 1.02, y - Math.cos(u * TAU * 17 / 18) * r]), s * .02, t);
        const l = g.createRadialGradient(-r * .3, y - r * .4, 1, 0, y, r * 1.1);
        l.addColorStop(0, '#ffd3ea');
        l.addColorStop(.5, '#d67ab4');
        l.addColorStop(1, '#7c3162');
        ink(g, l, 2, '#3d1634');
        for (const [ex, ey, er, ph] of [[-.36, .1, .35, 0], [.32, -.26, .31, 1], [-.46, -.54, .16, 2], [.5, .36, .2, 3], [-.04, .64, .15, 4]]) {
            const X = ex * r, Y = y + ey * r, R = er * r, lid = Math.max(0, Math.sin(t / 210 + ph * 1.9) - .86) * 6 * (1 - act), lx = Math.sin(t / 170 + ph) * .34;
            g.beginPath();
            g.ellipse(X, Y, R, R * (1 - Math.min(.9, lid)), 0, 0, TAU);
            ink(g, '#fffbea', 1.6, '#3d1634');
            g.beginPath();
            g.arc(X + lx * R, Y, R * .52 * (1 - Math.min(.9, lid)), 0, TAU);
            g.fillStyle = ['#e8a526', '#59c7a2', '#6fa3ff', '#e8a526', '#59c7a2'][ph];
            g.fill();
            g.beginPath();
            g.ellipse(X + lx * R, Y, R * .16, R * .44 * (1 - Math.min(.9, lid)), 0, 0, TAU);
            g.fillStyle = '#1d0a18';
            g.fill();
            g.beginPath();
            g.arc(X - R * .3, Y - R * .36, R * .15, 0, TAU);
            g.fillStyle = '#fff';
            g.fill();
        }
    },
    leaper(g, s, t, q, act, f) {
        at(g, 0, 0, 0, f, 1, () => {
            const c = ['#6aa05c', '#c6e89a', '#142a14'], sq = 1 - act;
            limb(g, [[-s * .2, -s * .34], [-s * .5, -s * (.36 + .14 * sq)], [-s * .24, -s * .14], [-s * (.46 + .1 * act), 0]], s * .3, c);
            limb(g, [[s * .1, -s * .3], [s * .02, -s * .12], [s * (.22 + .1 * act), 0]], s * .19, c);
            g.beginPath();
            g.moveTo(-s * .4, -s * .24);
            g.bezierCurveTo(-s * .5, -s * .7, -s * .2, -s * .92, s * .1, -s * .8);
            g.bezierCurveTo(s * .42, -s * .8, s * .6, -s * .62, s * .56, -s * .5);
            g.lineTo(s * .1, -s * .42);
            g.lineTo(s * .4, -s * (.2 - .08 * act));
            g.bezierCurveTo(s * .2, -s * .06, -s * .2, -s * .06, -s * .4, -s * .24);
            g.closePath();
            const l = g.createLinearGradient(0, -s * .9, 0, 0);
            l.addColorStop(0, '#c6e89a');
            l.addColorStop(.45, '#6aa05c');
            l.addColorStop(1, '#31603a');
            ink(g, l, 2, '#142a14');
            for (const [x, y] of [[-.34, -.62], [-.2, -.8], [-.02, -.86]]) {
                g.beginPath();
                g.moveTo(x * s - s * .05, y * s + s * .04);
                g.lineTo(x * s - s * .06, y * s - s * .12);
                g.lineTo(x * s + s * .06, y * s + s * .01);
                g.closePath();
                ink(g, '#ffd1b0', 1.3, '#142a14');
            }
            const J = s * (.07 + .22 * act);
            g.beginPath();
            g.moveTo(s * .57, -s * .52);
            g.quadraticCurveTo(s * .2, -s * .52, s * .02, -s * .42);
            g.quadraticCurveTo(s * .16, -s * .4 + J, s * .48, -s * .42 + J);
            g.closePath();
            ink(g, '#6e1430', 1.8, '#142a14');
            for (let i = 0; i < 5; i++) {
                const x = mix(.16, .54, i / 4) * s;
                g.beginPath();
                g.moveTo(x - s * .035, -s * .51);
                g.lineTo(x, -s * .51 + J * .62);
                g.lineTo(x + s * .035, -s * .51);
                g.closePath();
                g.fillStyle = '#fffbe6';
                g.fill();
            }
            limb(g, run(8, (u) => [s * (.2 + .5 * u * act), -s * .41 + J * .5 + Math.sin(u * 5 + t / 50) * s * .04]), s * .1, ['#ff7ea2', '#ffc4d4', '#6e1430']);
            for (const [x, y, r] of [[.26, -.72, .085], [.42, -.66, .06]]) {
                g.beginPath();
                g.arc(x * s, y * s, r * s, 0, TAU);
                ink(g, '#ffe45a', 1.6, '#142a14');
                g.beginPath();
                g.ellipse(x * s + s * .015, y * s, r * s * .25, r * s * .7, 0, 0, TAU);
                g.fillStyle = '#142a14';
                g.fill();
            }
        });
    },
    starborn(g, s, t, q, act) {
        const sky = (y) => { const l = g.createLinearGradient(0, y - s * .5, 0, y + s * .5); l.addColorStop(0, '#8a7bff'); l.addColorStop(.5, '#4b3fb8'); l.addColorStop(1, '#26206e'); return l; }, L = '#120d36';
        for (let i = 0; i < 9; i++) {
            const a = mix(-3.6, .46, i / 8) + Math.sin(t / 210 + i) * .1, len = s * (.42 + .16 * hash(i)) * (.85 + .25 * act), pts = run(12, (u) => { const A = a + Math.sin(u * 3.4 + t / 130 + i * 1.7) * .5 * u; return ([Math.cos(A) * len * u * 1.1, -s * .46 + Math.sin(A) * len * u * (a > -.1 || a < -3.05 ? .9 : 1)]); });
            ribbon(g, pts, (u) => s * mix(.085, .018, u));
            ink(g, sky(-s * .4), 1.8, L);
            for (const j of [3, 6, 9]) {
                g.beginPath();
                g.arc(pts[j][0], pts[j][1], s * .013 * (1 + hash(i + j)), 0, TAU);
                g.fillStyle = j % 2 ? '#fff6c4' : '#c9f4ff';
                g.fill();
            }
        }
        g.beginPath();
        g.moveTo(-s * .15, -s * .04);
        g.bezierCurveTo(-s * .3, -s * .34, -s * .27, -s * .74, 0, -s * .86);
        g.bezierCurveTo(s * .27, -s * .74, s * .3, -s * .34, s * .15, -s * .04);
        g.quadraticCurveTo(0, s * .05, -s * .15, -s * .04);
        g.closePath();
        ink(g, sky(-s * .45), 2.1, L);
        for (let i = 0; i < 17; i++) {
            const X = (hash(i + 3) - .5) * s * .36, Y = -s * mix(.1, .78, hash(i + 31));
            g.beginPath();
            g.arc(X, Y, s * mix(.006, .016, hash(i + 60)), 0, TAU);
            g.fillStyle = ['#ffffff', '#c9f4ff', '#fff6c4'][i % 3];
            g.fill();
        }
        at(g, 0, -s * .56, Math.sin(t / 260) * .14, 1, 1, () => { g.beginPath(); for (let i = 0; i < 16; i++) {
            const r = s * (i % 2 ? .036 : i % 4 ? .09 : .17) * (1 + .1 * act);
            g.lineTo(Math.sin(i / 16 * TAU) * r, -Math.cos(i / 16 * TAU) * r);
        } g.closePath(); ink(g, '#fffbd8', 1.4, '#6a4fd8'); });
    },
};
export const aberration = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, id = who(w)[0] || '', kind = ['eyes', 'leaper', 'starborn'].find((x) => id.includes(x)) || 'eyes', s = 17 * k, H = 112 * k, X = clamp(me.x, v.l + 62 * k, v.l + v.w - 62 * k), Y = clamp(me.t + me.h * .5 + s, v.t + H * 1.05, v.t + v.h - 6), HIT = 230, HIT2 = 410, CRACK = [420, 590], FORM = [590, 840], ACT = [860, 1040], GO = 1060, ms = 1390, goal = exit(w), f = goal[0] > X ? 1 : -1;
    let n = 0, burst = false, end = false;
    return { ms, step(t) {
            if (t < CRACK[1]) {
                const y = t < HIT ? mix(v.t - 60 * k, Y, inn(part(t, 0, HIT), 1.7)) : Y - Math.sin(part(t, HIT, HIT2) * Math.PI) * 26 * k, sq = t >= HIT ? Math.max(1 - part(t, HIT, HIT + 60), t > HIT2 ? .5 * (1 - part(t, HIT2, HIT2 + 60)) : 0) : 0;
                at(g, X + (t > HIT2 ? Math.sin(t / 7) * 2.6 * part(t, HIT2, CRACK[1]) : 0), y, t < HIT ? (HIT - t) / 260 : Math.sin(part(t, HIT, HIT2) * TAU) * .16, 1 + .12 * sq, 1 - .12 * sq, () => jar(g, s, t, part(t, CRACK[0], CRACK[1] - 30)));
            }
            if (n < 2 && t >= [HIT, HIT2][n]) {
                thump(w, X, Y, n ? .5 : 1);
                n++;
            }
            if (!burst && t >= CRACK[1]) {
                burst = true;
                shove(S, me, { push: 9, far: 130, list: rest(w) });
                for (let i = 0; i < 24; i++)
                    F.shard(X + rnd(-s, s), Y - rnd(0, s * 2.4), rnd(-280, 280), rnd(-330, 20), rnd(3, 8) * k, ['#f2fff8', '#8fdcb8', '#1f5c48'], { life: rnd(.4, .8), fall: 820 });
                for (let i = 0; i < 26; i++)
                    F.dot('d', X + rnd(-s, s), Y - rnd(0, s * 2), rnd(-240, 240), rnd(-260, 40), { c: ['#dcffe8', '#4fae88'], r: rnd(1.6, 4) * k, fall: 620, life: rnd(.35, .65) });
            }
            const a = part(t, FORM[0] - 10, FORM[1]), [x, y, z, q] = off(t, GO, ms, [X, Y], goal, k);
            if (a <= 0 || q >= 1)
                return;
            const p = clamp(pop(a)), act = Math.sin(part(t, ACT[0], ACT[1]) * Math.PI) + (kind === 'leaper' ? Math.sin(q * Math.PI) : 0), fly = kind === 'eyes' ? Math.sin(t / 150) * 4 * k + 6 * k : 0, zz = z * mix(.2, 1, p);
            at(g, x, y - fly * (1 - q), kind === 'leaper' ? f * mix(0, .5, Math.sin(q * Math.PI)) : Math.sin(t / 140) * .05, zz * (1 + .1 * Math.sin(a * Math.PI)), zz * (1 - .08 * Math.sin(a * Math.PI)), () => HORROR[kind](g, H, t, p, clamp(act), f));
            if (often(.8))
                F.dot('d', x + rnd(-24, 24) * k * z, y - rnd(0, H * .6) * z, rnd(-20, 20), rnd(-10, 20), { c: kind === 'starborn' ? ['#fffbd8', '#8a7bff'] : ['#dcffe8', '#4fae88'], r: rnd(1, 2.6) * k, fall: kind === 'starborn' ? 20 : 420, life: .45 });
            if (!end && q > .97) {
                end = true;
                arrive(w, goal, kind === 'starborn' ? 'psy' : 'poi');
            }
        } };
});
function wood(g, h, q, kind, t) {
    const H = h * q, sway = Math.sin(t / 190 + kind) * h * .02, birch = kind % 3 === 1, fir = kind % 3 === 2;
    ribbon(g, run(8, (u) => [sway * u * u, -H * u * .86]), (u) => h * mix(.072, .035, u) * Math.min(1, q * 1.5));
    ink(g, birch ? '#f2ede0' : '#8a5a34', 1.6, '#24150b');
    if (birch)
        for (let i = 1; i < 5; i++)
            line(g, [[-h * .04, -H * .16 * i], [h * .015 * (i % 2 ? 1 : -1), -H * .16 * i - 1]], [[1.8, '#3b342c']]);
    const z = clamp(q * 1.5 - .4);
    if (z <= 0)
        return;
    if (fir) {
        for (const i of [0, 1, 2]) {
            const y = -H * (.3 + i * .22), R = h * (.34 - i * .075) * z;
            g.beginPath();
            g.moveTo(-R + sway, y);
            g.quadraticCurveTo(-R * .4 + sway, y + h * .02, 0 + sway, y + h * .05);
            g.quadraticCurveTo(R * .4 + sway, y + h * .02, R + sway, y);
            g.quadraticCurveTo(R * .3 + sway, y - h * .16, sway * 1.4, y - h * .36 * z);
            g.quadraticCurveTo(-R * .3 + sway, y - h * .16, -R + sway, y);
            g.closePath();
            ink(g, ['#2f6e44', '#3d8a50', '#58a860'][i], 1.6, '#12301f');
        }
        return;
    }
    for (const [x, y, r, c] of (birch ? [[-.16, -.72, .19, '#7fb844'], [.17, -.76, .18, '#7fb844'], [0, -.94, .22, '#a6d662'], [.02, -.72, .16, '#c4ea84']] : [[-.2, -.66, .21, '#3f8a44'], [.21, -.68, .2, '#3f8a44'], [0, -.88, .26, '#5cab52'], [-.05, -.78, .15, '#8fd06e']])) {
        shag(g, run(10, (u) => [x * h + sway + Math.sin(u * TAU * 10 / 11) * r * h * z, y * H - Math.cos(u * TAU * 10 / 11) * r * h * .86 * z]), h * .035, t);
        ink(g, c, 1.4, '#17351a');
    }
}
export const woodland = timed((w) => {
    const { F, S, hi: g, me, view: v, k } = w, ids = who(w), n = clamp(ids.length || 4, 1, 8), GROW = [20, 420], PEEK = 430, GO = 830, STEP = 64, goal = exit(w), cards = w.list.filter(card), LEN = 430, ms = GO + LEN + (Math.min(n, 8) - 1) * STEP * .6;
    const spots = cards.flatMap((p, i) => [-.36, .3].map((u, j) => ({ x: p.x + u * p.w + (hash(i * 3 + j) - .5) * 14, y: p.t + 2, id: i * 2 + j, d: Math.hypot(p.x - me.x, p.y - me.y) }))).filter((s) => s.y - v.t > 44 * k && s.d < 330 * k * Math.min(1.5, w.f)).sort((a, b) => a.d - b.d).slice(0, Math.round(11 * Math.min(1.7, w.f))), list = (spots.length ? spots : [{ x: me.x, y: me.t + 2, id: 0, d: 0 }]).map((s) => ({ ...s, h: Math.min(mix(62, 92, hash(s.id + 4)) * k, s.y - v.t - 4), at: GROW[0] + s.d * .5 })).sort((a, b) => a.y - b.y);
    const fey = Array.from({ length: n }, (_, i) => { const tr = list[Math.floor((i + .5) / n * list.length)]; return { i, tr, id: ids[i % Math.max(1, ids.length)] || 'satyr', side: hash(i + 2) > .5 ? 1 : -1, c: [['#fff0c0', '#e79a4c', '#9c4a24'], ['#e6ffd0', '#7cc46a', '#2f7a4c'], ['#ffe2f2', '#e07ab4', '#8a3a76'], ['#dff4ff', '#74b4e8', '#3a5cae']][i % 4], T: PEEK + i * 46, out: GO + i * STEP * .6 }; });
    let end = 0;
    return { ms, begin() { press(S, me.el, .5); for (const p of cards)
            if (p.el !== me.el && list.some((s) => Math.abs(s.x - p.x) < p.w * .5 && Math.abs(s.y - p.t) < 4)) {
                const T = GROW[0] + Math.hypot(p.x - me.x, p.y - me.y) * .5;
                S.move(p.el, [{ transform: 'none' }, { transform: 'translateY(4px) scale(1, .95)', offset: .35 }, { transform: 'none' }], { delay: T + 80, duration: 240 });
            } }, step(t) {
            const size = 44 * k;
            for (const s of list) {
                let sh = 0;
                for (const f of fey)
                    if (f.tr === s && t >= f.T && t < f.out + 60) {
                        sh = Math.sin((t - f.T) / 24) * .16 * Math.exp(-((t - f.T) % 210) / 90);
                        if (often(.35))
                            F.puff('dust', s.x + f.side * 10 * k, s.y - rnd(10, 50) * k, f.side * rnd(10, 60), rnd(-20, 20), 2 * k, 7 * k, .3, { a: .35 });
                        if (often(.4))
                            F.spark(s.x + rnd(-16, 16) * k, s.y - rnd(30, 70) * k, rnd(-50, 50), rnd(-20, 40), 'leaf', { life: .6, fall: 120 });
                    }
                const q = clamp(pop(part(t, s.at, s.at + 260))) * (1 - inn(part(t, GO + 180 + hash(s.id) * 120, ms + 60), 1.5));
                if (q > .02)
                    at(g, s.x, s.y, sh, 1, 1, () => wood(g, s.h, q, s.id, t));
                if (t >= s.at && t < s.at + 160 && often(.5))
                    F.dot('d', s.x, s.y, rnd(-70, 70), rnd(-140, -20), { c: ['#b08a58', '#54371f'], r: rnd(1.2, 2.6) * k, fall: 520, life: .4 });
            }
            for (const f of fey) {
                const q = part(t, f.out, f.out + LEN);
                if (q <= 0 || q >= 1)
                    continue;
                const x0 = f.tr.x + f.side * 15 * k, y0 = f.tr.y, X = (u) => mix(x0, goal[0], mix(u, inn(u, 1.4), .6)), Y = (u) => mix(y0, goal[1], mix(u, inn(u, 1.4), .6));
                for (let j = 0; j < 6; j++) {
                    const u = (j + .4) / 6, z = part(q, u - .04, u) * (1 - part(q, u + .28, u + .5));
                    if (z <= 0)
                        continue;
                    const a = Math.atan2(Y(u + .05) - Y(u), X(u + .05) - X(u)) + Math.PI / 2;
                    for (const e of [-1, 1])
                        dent(g, f.i % 3 === 1 ? 'bird' : 'split', X(u) + Math.cos(a) * e * 8 * k, Y(u) + Math.sin(a) * e * 8 * k + e * 3, 10 * k, a, z, ['255, 206, 130', '180, 250, 150', '255, 176, 220', '170, 220, 255'][f.i % 4]);
                }
                if (often(.8))
                    F.spark(X(q), Y(q) - Math.abs(Math.sin(q * Math.PI * 6)) * 12 * k, rnd(-20, 20), rnd(-40, 10), 'leaf', { life: .5, fall: 60 });
            }
            if (end < n && t >= fey[end].out + LEN - 20) {
                end++;
                if (end === 1 || end === n)
                    arrive(w, goal, 'leaf');
            }
            if (t < GROW[1] && often(.6))
                F.spark(rnd(v.l, v.l + v.w), rnd(v.t, v.t + v.h), rnd(-20, 20), rnd(-30, 0), 'leaf', { life: .6, fall: 20 });
        } };
});
