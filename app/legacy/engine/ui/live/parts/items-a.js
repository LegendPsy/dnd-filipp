// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/items-a.js
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { foe } from '../holds/first.js';
import { tug } from '../holds/world.js';
import { gear } from './sorcerer-draw.js';
import { above, around, at, bead, beats, blow, bombshell, burst, cards, drops, dust, dyed, fade, go, gust, hash, hold, hump, ink, jolt, lay, line, often, on, once, poly, run, side, slab, spring, TAU, thingOf, timed, times, twin, vial, wash, wave, wordsOf } from './items-kit.js';
export const machine = timed((w) => {
    const { S, F, hi: g, me: p, k } = w, T = thingOf(w).tone, tw = twin(w, p), OPEN = [90, 300], TICKS = [380, 520, 660, 800, 880, 940, 990], SHUT = [1080, 1230], R = p.h * .36, shut = once(), n = Math.max(3, Math.round(p.w / (R * 1.72)));
    const tick = beats(TICKS, (i) => { press(S, p.el, .1); burst(w, p.x + (i % 2 ? 1 : -1) * R, p.y, 5, 'steel', 130, { life: rnd(.15, .3) }); shove(S, p, { push: 2.2 + i * .5, far: 150 * w.f, ms: 130, skip: (e) => e === p.el }); });
    return { ms: 1380, begin() { tw.take(); }, step(t) {
            if (!tw.away)
                return;
            tick(t);
            const turn = TICKS.reduce((a, b, i) => a + .52 * spring(part(t, b, b + (i < 4 ? 120 : 90))), 0), open = out(part(t, OPEN[0], OPEN[1]), 2) * (1 - inn(part(t, SHUT[0], SHUT[1]), 2)), y = 3 * k * hump(t, 0, 110) + 2.4 * k * jolt(t, SHUT[1], 60, 14), a = .6 * jolt(t, TICKS[4], 160, 12);
            on(g, p, { y, r: a }, () => {
                g.save();
                slab(g, p, -1);
                g.clip();
                g.fillStyle = wash(g, 0, -p.h / 2, 0, p.h / 2, ['#0c0a12', T.deep, '#0c0a12']);
                g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                F.light(g, 0, 0, p.w * .5, .4 * open, T.rgb);
                for (let i = 0; i < n; i++) {
                    const x = (i - (n - 1) / 2) * R * 1.62, m = i % 2 ? -1 : 1, big = i % 2 ? .84 : 1.06;
                    at(g, x, (i % 2 ? -.18 : .16) * R, 0, 1, 1, () => gear(g, R * big, i % 2 ? 9 : 12, m * turn * (i % 2 ? 1.33 : 1) + i * .3, i % 2 ? [T.lite, T.mid, T.deep, '#17141f'] : undefined));
                }
                g.restore();
                const pic = (tw.pic), z = Math.max(.02, Math.cos(open * 1.42));
                for (const m of [-1, 1]) {
                    g.save();
                    g.translate(m * p.w / 2, 0);
                    g.scale(z, 1 + .05 * open);
                    g.drawImage(pic, m < 0 ? 0 : pic.width / 2, 0, pic.width / 2, pic.height, m < 0 ? 0 : -p.w / 2, -p.h / 2, p.w / 2, p.h);
                    if (open > .02) {
                        g.fillStyle = `rgba(6, 4, 10, ${.55 * open})`;
                        g.fillRect(m < 0 ? 0 : -p.w / 2, -p.h / 2, p.w / 2, p.h);
                        g.fillStyle = T.lite;
                        g.fillRect(m < 0 ? p.w / 2 - 2 : -p.w / 2, -p.h / 2 + 3, 2, p.h - 6);
                    }
                    g.restore();
                }
            });
            if (t > OPEN[0] && t < SHUT[1] && often(.35))
                F.puff('fog', p.x + rnd(-.3, .3) * p.w, p.y, rnd(-10, 10), rnd(-60, -30), 3 * k, rnd(9, 15) * k, rnd(.3, .5), { a: .22 });
            shut(t >= SHUT[1], () => { shove(S, p, { push: 7, far: 190 * w.f, ms: 240, skip: (e) => e === p.el }); for (const m of [-1, 1])
                for (let i = 9; i--;)
                    F.puff('fog', p.x + m * p.w / 2, p.y + rnd(-.3, .3) * p.h, m * rnd(80, 280), rnd(-40, 10), 4 * k, rnd(13, 24) * k, rnd(.35, .6), { a: .55 }); burst(w, p.x, p.t + 2, 10, 'steel', 170); });
            if (t >= SHUT[1] + 110)
                tw.put(.3);
        } };
}, [[0, .55], [380, .42], [900, .42], [1010, .3], [1080, .9], [1380, .8]]);
export const throwKind = (w) => { const s = wordsOf(w); return /рассып|посып|высып|пыл|порош|зерн|сем|горст|шарик|калтроп|прах/i.test(s) && !/взрывн/i.test(s) ? 'scatter' : /бомб|гранат|динамит|боч|снаряд|шашк|порох|погибель|взрывн|мин[аы]/i.test(s) ? 'bomb' : 'flask'; };
export function bit(g, s, what, T) {
    if (what === 'ball') {
        bead(g, 0, 0, s * .8, { ...T, lite: '#ffffff', mid: '#a9b6c6', deep: '#3b4452' });
        return;
    }
    if (what === 'spike') {
        for (const [lw, c] of ([[s * .62, '#17141f'], [s * .34, '#c9d3e0']])) {
            g.strokeStyle = c;
            g.lineWidth = lw;
            g.lineCap = 'round';
            g.beginPath();
            for (const a of [-1.57, .52, 2.62]) {
                g.moveTo(0, 0);
                g.lineTo(Math.cos(a) * s * 1.25, Math.sin(a) * s * 1.25);
            }
            g.stroke();
        }
        return;
    }
    g.beginPath();
    g.ellipse(0, 0, s * .6, s * .42, 0, 0, TAU);
    ink(g, T.mid, 1, T.deep);
    g.fillStyle = T.lite;
    g.beginPath();
    g.arc(-s * .15, -s * .12, s * .14, 0, TAU);
    g.fill();
}
export const bitKind = (w) => { const s = wordsOf(w); return /калтроп|колюч|шип|гвозд/i.test(s) ? 'spike' : /шар|дробин|бусин/i.test(s) ? 'ball' : 'grain'; };
export const toss = timed((w) => {
    const { S, F, hi: g, me: p, k } = w, T = thingOf(w).tone, kind = throwKind(w), what = bitKind(w), tw = twin(w, p), q = foe(w, 170), dir = q.x >= p.x ? 1 : -1, s = 15 * k, GO = 250, HIT = kind === 'bomb' ? 640 : 620, BOOM = 860, hit = once(), boom = once(), L = Math.hypot(q.x - p.x, q.y - p.y), top = Math.min(p.y, q.y) - clamp(L * .42, 60 * k, 150 * k);
    const land = [q.x, kind === 'bomb' ? q.t + q.h * .4 : q.y];
    const road = (u) => ([mix(p.x + dir * p.w * .2, land[0], u), (1 - u) ** 2 * (p.y - 8 * k) + 2 * u * (1 - u) * (top * 2 - (p.y + land[1]) / 2) + u * u * land[1]]);
    const few = Array.from({ length: Math.round(16 * Math.min(1.5, w.f)) }, (_, i) => ({ T: GO + i * 9, d: rnd(300, 390), x: q.x + rnd(-.62, .62) * q.w, y: q.t + rnd(.1, 1.25) * q.h, up: rnd(70, 150) * k, a: rnd(0, 6), v: rnd(-8, 8), s: rnd(5, 7.5) * k * (what === 'grain' ? .7 : 1), roll: rnd(-24, 24) * k, end: rnd(1130, 1330), hop: rnd(10, 20) * k, on: false }));
    const lobes = Array.from({ length: 9 }, (_, i) => ({ x: (i / 8 - .5) * q.w * .92, h: rnd(.25, 1) * (i % 2 ? 1 : .55), T: rnd(0, 120) }));
    return { tempo: kind === 'bomb' ? [[0, .5], [250, .6], [330, .85], [640, .85], [700, .3], [840, .3], [870, 1], [1000, .6], [1500, .6]] : undefined, ms: kind === 'bomb' ? 1500 : 1400, begin() { tw.take(); }, step(t) {
            const fly = part(t, GO, HIT), back = both(part(t, 0, 170)) * (1 - part(t, 170, 260)), fling = hump(t, 180, 460), [x, y] = road(kind === 'scatter' ? 0 : fly);
            if (kind === 'scatter')
                for (const b of few) {
                    const u = part(t, b.T, b.T + b.d), z = t - b.T - b.d, gone = 1 - part(t, b.end - 160, b.end);
                    if (u <= 0 || gone <= 0)
                        continue;
                    const roll = out(part(z, 0, 320)), X = u < 1 ? mix(p.x + dir * p.w * .3, b.x, u) : b.x + b.roll * roll, Y = u < 1 ? mix(p.y, b.y, u) - Math.sin(u * Math.PI) * b.up : b.y - Math.abs(Math.sin(Math.min(z, 260) / 260 * Math.PI * 2)) * b.hop * (1 - part(z, 0, 260));
                    if (!b.on && u >= 1) {
                        b.on = true;
                        F.spark(X, Y, rnd(-70, 70), rnd(-120, -30), what === 'grain' ? T.spark : 'steel', { life: rnd(.15, .3) });
                        if (hash(b.a) > .5)
                            S.move(q.el, [{ transform: 'none' }, { transform: `translate(${rnd(-2, 2).toFixed(1)}px, 2.5px)` }, { transform: 'none' }], { duration: 90 });
                        if (what === 'grain')
                            F.puff(T.m, X, Y, rnd(-30, 30), rnd(-40, -10), 3 * k, rnd(9, 16) * k, rnd(.3, .5), { a: .45 });
                    }
                    at(g, X, Y, b.a + b.v * (u + roll * .4), gone, gone, () => bit(g, b.s, what, T));
                }
            else if (fly > 0 && t < (kind === 'bomb' ? BOOM : HIT)) {
                const rest = t >= HIT ? out(part(t, HIT, BOOM)) : 0;
                F.light(g, x, y, s * 2.4, .3, T.rgb);
                at(g, x + dir * rest * 14 * k, y - Math.abs(Math.sin(rest * 6)) * 9 * k * (1 - rest), dir * (fly * 7.4 + rest * .8), 1, 1, () => (kind === 'bomb' ? bombshell(g, s * .95, T) : vial(g, s, T, Math.sin(t / 50))));
                if (kind === 'bomb') {
                    const a = dir * (fly * 7.4 + rest * .8), fx = x + dir * rest * 14 * k + Math.cos(a) * s * .5 + Math.sin(a) * s * 1.3, fy = y + Math.sin(a) * s * .5 - Math.cos(a) * s * 1.3;
                    F.light(g, fx, fy, 13 * k, .9, '255, 226, 150');
                    for (let i = times(2.2); i--;)
                        F.spark(fx, fy, rnd(-130, 130), rnd(-150, 60), 'fire', { life: rnd(.12, .3) });
                }
                else if (often(.5))
                    F.dot('d', x, y - s, rnd(-40, 40), rnd(-40, 20), { c: [T.lite, T.mid], r: rnd(1, 2) * k, life: .3, fall: 500 });
            }
            if (kind === 'flask' && t > HIT) {
                const wide = out(part(t, HIT, HIT + 200), 2.4), dry = both(part(t, 1080, 1390));
                g.save();
                g.beginPath();
                g.rect(q.l - 14 * k, q.t - 10 * k, q.w + 28 * k, q.h * 2.2);
                g.clip();
                g.globalAlpha = 1 - dry;
                g.beginPath();
                const H = q.h, W = q.w * .54 * wide;
                g.moveTo(q.x - W, q.y);
                g.bezierCurveTo(q.x - W * .9, q.t - 5 * k, q.x + W * .9, q.t - 5 * k, q.x + W, q.y);
                for (let i = 8; i >= 0; i--) {
                    const b = lobes[i], x1 = q.x + b.x * wide, r = q.w * .06, y0 = q.y + H * .34 * wide * (1 - (b.x / q.w * 1.9) ** 2), y1 = y0 + H * .85 * b.h * out(part(t, HIT + 90 + b.T, HIT + 560 + b.T), 1.6);
                    g.lineTo(x1 + r, y0);
                    g.bezierCurveTo(x1 + r * .8, mix(y0, y1, .6), x1 + r * 1.1, y1, x1, y1 + r * .8);
                    g.bezierCurveTo(x1 - r * 1.1, y1, x1 - r * .8, mix(y0, y1, .6), x1 - r, y0);
                }
                g.closePath();
                g.fillStyle = wash(g, 0, q.t, 0, q.t + H * 1.7, [fade(T.lite, .62), fade(T.mid, .72), fade(T.deep, .8)]);
                g.fill();
                g.strokeStyle = fade(T.lite, .8);
                g.lineWidth = 1.5 * k;
                g.stroke();
                g.restore();
                if (t < 1150 && often(.8))
                    F.puff(T.m, q.x + rnd(-.4, .4) * q.w, q.y + rnd(-.2, .3) * q.h, rnd(-14, 14), rnd(-80, -30), 4 * k, rnd(12, 22) * k, rnd(.35, .6), { a: .55 });
            }
            if (tw.away) {
                tw.draw(g, { x: -dir * 7 * k * back + dir * 16 * k * fling, y: -5 * k * fling, r: dir * (-13 * back + 15 * fling), sx: 1 - .04 * back });
                if (t >= 470)
                    tw.put(.3);
            }
            if (kind === 'flask')
                hit(t >= HIT, () => { tug(S, q.el, dir * 9, 6, 340, dir * 3); for (let i = 15; i--;)
                    F.shard(q.x, q.y, rnd(-260, 260), rnd(-240, 60), rnd(2.5, 6.5) * k, ['rgba(236, 248, 255, .95)', 'rgba(150, 190, 214, .8)', '#ffffff'], { life: rnd(.45, .8) }); drops(w, q.x, q.y, 26, T, 330); blow(w, q.x, q.y, 8, T.m, 150, 30 * k); shove(S, q, { push: 7, far: 170 * w.f, skip: (e) => e === p.el || e === q.el }); });
            if (kind === 'bomb') {
                hit(t >= HIT, () => { tug(S, q.el, 0, 5, 200, dir * 1.5); dust(w, q.x, q.t + q.h * .6, q.w * .2, 5); });
                boom(t >= BOOM, () => { const X = land[0] + dir * 14 * k, Y = land[1]; shove(S, { x: X, y: Y }, { push: 24, far: 330 * w.f, ms: 420, skip: (e) => e === p.el }); blow(w, X, Y, 20, T.m, 330, 52 * k, { a: .85 }); blow(w, X, Y - 10 * k, 9, 'dust', 170, 46 * k, { a: .6 }); burst(w, X, Y, 60, T.spark, 640); for (let i = 16; i--;)
                    F.shard(X, Y, rnd(-420, 420), rnd(-400, 140), rnd(3, 8) * k, ['#8a8494', '#4a4458', '#c9c2d4'], { life: rnd(.5, .9) }); });
                if (t > BOOM)
                    F.light(g, land[0], land[1], 190 * k, .75 * (1 - part(t, BOOM, BOOM + 300)), T.rgb);
                if (t > BOOM && t < BOOM + 380 && often(1.4))
                    F.puff('dust', land[0] + rnd(-30, 30) * k, land[1], rnd(-24, 24), rnd(-110, -50), 8 * k, rnd(24, 38) * k, rnd(.45, .7), { a: .5 });
            }
        } };
}, [[0, .5], [250, .6], [330, .85], [640, .85], [760, .4], [1400, .5]]);
const HEAVY = /молот|булав|палиц|цеп|кувалд|дубин|моргенштерн|посох|скипетр|сокруш|топор|секир/i, SHOT = /лук(?![а-я])|арбалет|стрел|болт|пращ|игл|снаряд|трубк|дрот/i;
export function bare(g, L, b, T, lit) {
    poly(g, [[0, -b], [L * .9, -b * .82], [L, 0], [L * .9, b * .82], [0, b]], true);
    ink(g, wash(g, 0, -b, 0, b, ['#ffffff', '#c3cedc', '#7c8798', '#4e586a']), 1.8);
    poly(g, [[0, -b * .16], [L * .82, -b * .12], [L * .82, b * .12], [0, b * .2]], true);
    g.fillStyle = 'rgba(48, 56, 74, .7)';
    g.fill();
    if (lit > 0) {
        g.save();
        poly(g, [[0, -b], [L * .9, -b * .82], [L, 0], [L * .9, b * .82], [0, b]], true);
        g.clip();
        const x = L * lit;
        g.fillStyle = wash(g, 0, 0, x, 0, [fade(T.mid, .15), fade(T.mid, .55), fade(T.lite, .95)]);
        g.fillRect(0, -b, x, b * 2);
        g.restore();
        g.strokeStyle = fade(T.lite, .95);
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(0, b * .96);
        g.lineTo(Math.min(x, L * .9), b * .8);
        g.stroke();
    }
}
export const blade = timed((w) => {
    const s = wordsOf(w);
    return (SHOT.test(s) ? shoot : HEAVY.test(s) ? slam : draw)(w);
});
function draw(w) {
    const { S, F, hi: g, me: p, view: v, k } = w, T = thingOf(w).tone, tw = twin(w, p), m = side(w), room = m > 0 ? v.l + v.w - p.l - p.w : p.l - v.l, L = clamp(room * 1.02, 96 * k, 210 * k), b = clamp(p.h * .17, 6, 10 * k), OUT = [60, 300], RUN = [330, 620], CUT = [700, 850], IN = [1000, 1150], cut = once(), home = once();
    const trail = [];
    return { tempo: [[0, .5], [330, .4], [620, .36], [700, .9], [850, .9], [900, .45], [1000, .5], [1300, .7]], ms: 1300, begin() { tw.take(); }, step(t) {
            if (!tw.away)
                return;
            const long = out(part(t, OUT[0], OUT[1]), 2.4) * (1 - inn(part(t, IN[0], IN[1]), 2)), lit = both(part(t, RUN[0], RUN[1])) * (1 - part(t, IN[0], IN[1])), up = both(part(t, 420, CUT[0])), sw = part(t, CUT[0], CUT[1]), a = m * (-26 * up * (1 - out(sw, 2.2)) + 20 * out(sw, 2.2) * (1 - both(part(t, 900, IN[0])))), q = { x: m * -10 * k * hump(t, 60, 330) + m * 9 * k * hump(t, CUT[0], 960), y: -7 * k * up * (1 - part(t, 900, 1040)), r: a };
            const rad = a * Math.PI / 180, X = (d) => p.x + q.x + Math.cos(rad) * m * d, Y = (d) => p.y + q.y + Math.sin(rad) * m * d;
            if (sw > 0 && t < CUT[1])
                trail.push([X(p.w / 2 + L), Y(p.w / 2 + L), X(p.w / 2 + L * .58), Y(p.w / 2 + L * .58)]);
            const f = 1 - part(t, CUT[1] - 20, 1040), n = trail.length - 1;
            if (n > 1 && f > 0) {
                for (let i = 1; i <= n; i++) {
                    const [x0, y0, a0, b0] = trail[i - 1], [x1, y1, a1, b1] = trail[i], u = i / n, z = .75 * (1 - u);
                    poly(g, [[x0, y0], [x1, y1], [mix(a1, x1, z), mix(b1, y1, z)], [mix(a0, x0, z), mix(b0, y0, z)]], true);
                    g.fillStyle = fade(T.lite, .5 * f * u ** 1.4);
                    g.fill();
                }
                line(g, trail.map(([x, y]) => ([x, y])), [[2.2 * k, fade(T.lite, .9 * f)]]);
            }
            if (long > .01) {
                on(g, p, q, () => { g.save(); g.scale(m, 1); g.translate(p.w / 2 - 4 - L * (1 - long), 0); g.beginPath(); g.rect(L * (1 - long), -p.h, L + 40, p.h * 2); g.clip(); bare(g, L, b, T, lit); g.restore(); });
                if (lit > .02)
                    F.light(g, X(p.w / 2 + L * lit), Y(p.w / 2 + L * lit), 34 * k, .55, T.rgb);
            }
            if (t > OUT[0] && t < OUT[1] || t > IN[0] && t < IN[1])
                for (let i = times(1.6); i--;)
                    F.spark(X(p.w / 2), Y(p.w / 2) + rnd(-b, b), m * rnd(20, 190), rnd(-110, 90), 'steel', { life: rnd(.12, .3) });
            if (lit > 0 && lit < 1 && often(1))
                F.puff(T.m, X(p.w / 2 + L * lit), Y(p.w / 2 + L * lit), rnd(-10, 10), rnd(-50, -20), 3 * k, rnd(9, 16) * k, rnd(.3, .5), { a: .45 });
            tw.draw(g, q);
            cut(t >= mix(CUT[0], CUT[1], .5), () => { shove(S, { x: X(p.w / 2 + L * .6), y: p.y }, { push: 12, far: 210 * w.f, ms: 340, skip: (e) => e === p.el }); for (let i = 26; i--;) {
                const d = p.w / 2 + L * rnd(.2, 1);
                F.spark(X(d), Y(d), rnd(-60, 60), rnd(80, 420), T.spark, { life: rnd(.2, .5) });
            } });
            home(t >= IN[1], () => { burst(w, p.x + m * p.w / 2, p.y, 14, 'steel', 190); });
            if (t >= IN[1] + 20)
                tw.put(.7);
        } };
}
function slam(w) {
    const { S, F, hi: g, lo, me: p, view: v, k } = w, T = thingOf(w).tone, tw = twin(w, p), UP = [40, 420], HIT = 620, hit = once(), H = clamp(p.t - v.t + p.h * .3, 34 * k, 86 * k), rays = Array.from({ length: 11 }, (_, i) => { const a = i / 11 * TAU + rnd(-.2, .2), L = rnd(70, 150) * k; let x = 0, y = 0; return run(6, (q) => { x = Math.cos(a) * L * q; y = Math.sin(a) * L * .7 * q; return [x + rnd(-8, 8) * k * q, y + rnd(-7, 7) * k * q]; }); });
    return { tempo: [[0, .5], [420, .2], [500, .2], [540, 1], [700, 1], [800, .5], [1250, .55]], ms: 1250, begin() { tw.take(); }, step(t) {
            const up = both(part(t, UP[0], UP[1])) * (1 - inn(part(t, 500, HIT), 2.4)), s = 1 + .17 * up, squash = t > HIT ? .16 * Math.exp(-(t - HIT) / 90) * Math.cos((t - HIT) / 46) : 0;
            if (t > HIT) {
                const q = out(part(t, HIT, HIT + 130), 2), f = 1 - both(part(t, 860, 1210));
                w.gaps(lo, () => { for (const r of rays) {
                    const pts = r.slice(0, Math.max(2, Math.ceil(r.length * q * mix(.35, 1, f)))).map(([x, y], i) => ([p.x + x + Math.sign(x) * p.w * .42 * (i ? 1 : .4), p.y + y + Math.sign(y) * p.h * .3]));
                    for (let i = 1; i < pts.length; i++) {
                        const z = 1 - (i - 1) / 6;
                        line(lo, [pts[i - 1], pts[i]], [[5 * k * f * z, fade(T.mid, .5 * f)], [1.5 * k * f * z + .3, fade(T.lite, f)]]);
                    }
                } });
            }
            if (t < HIT && t > UP[0]) {
                F.light(g, p.x, p.y - H * up, p.w * .62 * s, .42 * up, T.rgb);
                for (let i = times(1.6); i--;) {
                    const a = rnd(0, TAU), d = rnd(60, 120) * k;
                    F.spark(p.x + Math.cos(a) * d, p.y - H * up + Math.sin(a) * d * .7, -Math.cos(a) * d * 3.2, -Math.sin(a) * d * 2.4, T.spark, { life: .26, fall: 0, drag: .5 });
                }
            }
            if (tw.away) {
                tw.draw(g, { y: -H * up + 4 * k * jolt(t, HIT, 70, 18), r: -5 * hump(t, 60, 500), sx: s + squash, sy: s - squash * 1.4 });
                if (t >= HIT + 380)
                    tw.put(0);
            }
            hit(t >= HIT, () => { shove(S, p, { push: 24, far: 340 * w.f, ms: 460, skip: (e) => e === p.el }); dust(w, p.x, p.t + p.h, p.w * .5, 20); burst(w, p.x, p.y + p.h * .3, 44, T.spark, 520); blow(w, p.x, p.y + p.h * .3, 9, T.m, 220, 32 * k); });
        } };
}
function shoot(w) {
    const { S, F, hi: g, me: p, view: v, k } = w, T = thingOf(w).tone, tw = twin(w, p), m = side(w), H = clamp(p.h * 1.15, 40 * k, 74 * k), PULL = [60, 520], GO = 640, loose = once(), xs = p.x - m * p.w * .5, far = m > 0 ? v.l + v.w + 60 : v.l - 60;
    return { tempo: [[0, .5], [520, .3], [630, .3], [640, 1], [800, 1], [900, .5], [1250, .6]], ms: 1250, begin() { tw.take(); }, step(t) {
            const pull = both(part(t, PULL[0], PULL[1])) * (t < GO ? 1 : 0), back = 42 * k * pull + (t > PULL[1] && t < GO ? Math.sin(t / 8) * .9 : 0), ring = t > GO ? Math.sin((t - GO) / 13) * 15 * k * Math.exp(-(t - GO) / 150) : 0, tx = t < GO ? -m * back : m * 26 * k * Math.exp(-(t - GO) / 90) * Math.cos((t - GO) / 60), al = part(t, 0, 90) * (1 - part(t, 1050, 1230));
            const bend = 13 * k * pull, arch = run(16, (q) => ([xs + m * (Math.sin(q * Math.PI) * 26 - 6) * k - m * bend * (1 - Math.sin(q * Math.PI)), p.y - H + H * 2 * q]));
            g.globalAlpha = al;
            line(g, arch, [[7.5 * k, '#17141f'], [4.6 * k, '#8a5a30'], [1.6 * k, '#dba864']]);
            const e0 = arch[0], e1 = arch[16], mx = t < GO ? xs + tx : e0[0] + m * ring;
            g.beginPath();
            g.moveTo(...e0);
            if (t < GO)
                g.lineTo(mx, p.y);
            else
                g.quadraticCurveTo(e0[0] + m * ring * 2, p.y, ...e1);
            g.lineTo(...e1);
            g.strokeStyle = '#17141f';
            g.lineWidth = 3;
            g.lineJoin = 'round';
            g.stroke();
            g.strokeStyle = '#f7ecd0';
            g.lineWidth = 1.4;
            g.stroke();
            g.globalAlpha = 1;
            if (tw.away) {
                tw.draw(g, { x: tx, sx: 1 - .05 * pull, r: t < GO ? 0 : 1.4 * jolt(t, GO, 120, 20) });
                if (t >= GO + 420)
                    tw.put(0);
            }
            if (t < GO && pull > .1)
                F.light(g, p.x + tx + m * p.w * .5, p.y, 30 * k * pull, .7 * pull, T.rgb);
            if (t >= GO && t < GO + 330) {
                const q = part(t, GO, GO + 170), head = mix(p.x + m * p.w * .5, far, q), tail = mix(p.x + m * p.w * .5, far, part(t, GO + 90, GO + 330));
                if (Math.abs(head - tail) > 3) {
                    line(g, [[tail, p.y], [head, p.y]], [[11 * k, fade(T.mid, .3)], [5 * k, fade(T.mid, .85)], [2 * k, T.lite]]);
                    for (let i = times(3); i--;)
                        F.spark(mix(tail, head, rnd(0, 1)), p.y, rnd(-30, 30), rnd(-110, 110), T.spark, { life: rnd(.2, .45), fall: 60 });
                }
            }
            loose(t >= GO, () => { for (const q of cards(w).filter((c) => (c.x - p.x) * m > 0)) {
                tug(S, q.el, 0, (q.y < p.y ? -1 : 1) * 9 * Math.exp(-Math.abs(q.y - p.y) / (90 * k)), 360);
            } });
        } };
}
export const pour = timed((w) => {
    const { S, F, hi: g, me: p, view: v, k } = w, T = thingOf(w).tone, s = wordsOf(w), how = /котёл|сварить|кипя|похлёб/i.test(s) ? 'boil' : /благовон|зажечь|дым|кадил/i.test(s) ? 'smoke' : /порош|пыль|прах|песок|соль|пудр|зерн/i.test(s) ? 'dry' : 'wet';
    const FALL = 210, STOP = 760, X = p.x - p.w * .12, top = v.t - 20, lob = Array.from({ length: 11 }, (_, i) => ({ u: i / 10, h: rnd(.3, 1) * (i % 2 ? 1 : .6), T: rnd(0, 160), r: rnd(.75, 1.2) })), bub = Array.from({ length: 22 }, () => ({ u: rnd(.04, .96), T: rnd(120, 900), r: rnd(2.5, 6.5) * k })), land = once(), shake = once(), drip = beats([700, 850, 1000], (i) => { const b = lob[1 + i * 3]; F.dot('d', p.l + p.w * b.u, p.t + p.h + 9 * k, rnd(-8, 8), 40, { c: [T.lite, T.mid], r: 3.6 * k, life: .6, fall: 720 }); });
    if (how === 'smoke')
        return { tempo: [[0, .5]], ms: 1500, begin() { press(S, p.el, .3); }, step(t) {
                const q = part(t, 80, 1150), a = 1 - part(t, 1200, 1480), x = p.l + p.w * mix(.96, .06, q);
                if (q > 0 && a > 0) {
                    line(g, [[x, p.t + 1], [p.l + p.w * .97, p.t + 1]], [[4.2 * k, fade('#d8d2c4', .85 * a)], [2 * k, fade('#8d867a', a)]]);
                    if (q < 1) {
                        F.light(g, x, p.t + 1, 24 * k, .9, '255, 170, 80');
                        bead(g, x, p.t + 1, 3.6 * k, { ...T, lite: '#fff3c0', mid: '#ff8a2c', deep: '#a02c0c' });
                    }
                }
                if (q > 0 && q < 1)
                    for (let i = times(1.8); i--;)
                        F.puff(i % 2 ? T.m : 'fog', x + rnd(-3, 3), p.t, Math.sin(t / 130) * 46 * k, rnd(-150, -80) * k, 4 * k, rnd(18, 34) * k, rnd(.6, 1), { a: .42 });
                if (often(.4) && q < 1)
                    F.spark(x, p.t, rnd(-30, 50), rnd(-90, -20), 'fire', { life: rnd(.2, .4), fall: -20 });
                for (const c of cards(w))
                    if (!hash(Math.round(c.x + c.y)))
                        tug(S, c.el, 0, 0, 1);
            } };
    if (how === 'boil')
        return { tempo: [[0, .5]], ms: 1500, begin() { S.move(p.el, [{ transform: 'none' }, ...Array.from({ length: 22 }, (_, i) => ({ transform: `translate(${(Math.sin(i * 2.3) * 1.6 * Math.sin(i / 22 * Math.PI)).toFixed(1)}px, ${(Math.cos(i * 3.1) * 1.8 * Math.sin(i / 22 * Math.PI)).toFixed(1)}px)` })), { transform: 'none' }], { duration: 2800 }); }, step(t) {
                const up = out(part(t, 40, 420), 1.7) * (1 - both(part(t, 1120, 1470))), over = both(part(t, 520, 820)) * (1 - both(part(t, 1020, 1330))), y = p.t + p.h * (1 - up * .92);
                if (up <= .01)
                    return;
                g.save();
                g.beginPath();
                g.roundRect(p.l + 1, p.t + 1, p.w - 2, p.h - 2, 9);
                g.clip();
                g.beginPath();
                g.moveTo(p.l, p.t + p.h);
                for (let i = 0; i <= 26; i++)
                    g.lineTo(p.l + p.w * i / 26, y + Math.sin(i * .9 + t / 70) * 2.6 * k + Math.sin(i * 2.1 - t / 50) * 1.4 * k);
                g.lineTo(p.l + p.w, p.t + p.h);
                g.closePath();
                g.fillStyle = wash(g, 0, y, 0, p.t + p.h, [fade(T.lite, .7), fade(T.mid, .72), fade(T.deep, .85)]);
                g.fill();
                g.strokeStyle = T.lite;
                g.lineWidth = 1.6 * k;
                g.stroke();
                for (const b of bub) {
                    const q = part(t, b.T, b.T + 330);
                    if (q <= 0 || q >= 1)
                        continue;
                    const Y = mix(p.t + p.h, y, q);
                    g.globalAlpha = q > .85 ? (1 - q) / .15 : 1;
                    g.beginPath();
                    g.arc(p.l + p.w * b.u, Y, b.r * (.5 + .5 * q), 0, TAU);
                    g.fillStyle = fade(T.lite, .35);
                    g.fill();
                    g.strokeStyle = T.lite;
                    g.lineWidth = 1.2;
                    g.stroke();
                }
                g.restore();
                if (over > .02) {
                    g.beginPath();
                    for (let i = 0; i <= 12; i++) {
                        const u = i / 12, r = (6 + 5 * hash(i)) * k * over * Math.sin(u * Math.PI) ** .4;
                        const x = p.l + p.w * (.03 + .94 * u);
                        g.moveTo(x + r, p.t - r * .3);
                        g.arc(x, p.t - r * .3 + Math.sin(t / 90 + i) * k, Math.max(.1, r), 0, TAU);
                    }
                    g.fillStyle = fade(T.lite, .82);
                    g.fill();
                    g.strokeStyle = fade(T.mid, .9);
                    g.lineWidth = 1;
                    g.stroke();
                }
                if (t < 1200)
                    for (let i = times(1.1); i--;)
                        F.puff('fog', p.l + p.w * rnd(.08, .92), p.t, rnd(-16, 16), rnd(-120, -50), 5 * k, rnd(16, 28) * k, rnd(.4, .7), { a: .35 });
                if (t > 480 && t < 1050 && often(.5))
                    drops(w, p.l + p.w * rnd(.1, .9), p.t, 1, T, 130);
            } };
    const dry = how === 'dry';
    return { ms: 1450, begin() { go(w, p, FALL, 1430, (t) => { const load = both(part(t, FALL, STOP)) * (1 - both(part(t, 900, 1020))), z = dry ? hump(t, 900, 1230) * Math.sin(t / 15) : 0; return { x: z * 5, y: load * 5 * k, r: load * -1.6 + z * 2 }; }, 60); }, step(t) {
            const sink = both(part(t, FALL, STOP)) * (1 - both(part(t, 900, 1020))) * 5 * k, y0 = p.t + sink, head = mix(top, y0, inn(part(t, 30, FALL), 1.5)), tail = mix(top, y0, inn(part(t, STOP, STOP + 170), 1.6)), heap = out(part(t, FALL, STOP), 1.3) * (1 - part(t, 910, 1010));
            if (head - tail > 2) {
                const W = (dry ? 5.5 : 4.4) * k;
                if (dry) {
                    for (let i = 0; i < 60; i++) {
                        const Y = tail + ((hash(i) * 997 + t * .9) % (head - tail));
                        g.fillStyle = i % 3 ? T.mid : T.lite;
                        g.fillRect(X + (hash(i + 7) - .5) * W * 1.5, Y, 1.9 * k, 5 * k);
                    }
                    g.fillStyle = fade(T.mid, .6);
                    g.fillRect(X - W * .4, tail, W * .8, head - tail);
                }
                else
                    line(g, run(26, (q) => { const Y = mix(tail, head, q), z = part(Y, y0 - 60 * k, y0); return [X + Math.sin(t / 45 + q * 20) * 5 * k * z * z * (t > FALL ? 1 : 0), Y]; }), [[W * 1.9, T.deep], [W * 1.4, T.mid], [W * .4, T.lite]]);
                if (t > FALL) {
                    if (dry)
                        for (let i = times(1.6); i--;)
                            F.spark(X + rnd(-4, 4), y0 - 12 * k * heap, rnd(-130, 130), rnd(-110, 0), T.spark, { life: rnd(.2, .45), fall: 520 });
                    else if (often(.9))
                        drops(w, X, y0, 1, T, 150);
                }
            }
            if (dry) {
                if (heap > .02) {
                    const H = 17 * k * heap, B = p.w * .34 * heap + 6 * k;
                    g.beginPath();
                    g.moveTo(X - B, y0 + 1);
                    g.quadraticCurveTo(X - B * .35, y0 - H * .5, X, y0 - H);
                    g.quadraticCurveTo(X + B * .35, y0 - H * .5, X + B, y0 + 1);
                    g.closePath();
                    ink(g, wash(g, X - B, 0, X + B, 0, [T.lite, T.mid, T.deep]), 1.3, T.deep);
                    for (let i = 0; i < 24; i++) {
                        g.fillStyle = i % 2 ? T.lite : T.deep;
                        g.fillRect(X + (hash(i) - .5) * B * 1.3 * (1 - hash(i + 3) * .8), y0 - H * .85 * hash(i + 3) * .9, 1.6, 1.6);
                    }
                }
                shake(t >= 930, () => { for (let i = 34; i--;) {
                    const m = i % 2 ? 1 : -1;
                    F.puff(i % 3 ? T.m : 'dust', X + rnd(-.3, .3) * p.w, p.t, m * rnd(40, 260), rnd(-130, 10), 5 * k, rnd(16, 32) * k, rnd(.4, .8), { a: .55 });
                } burst(w, X, p.t, 30, T.spark, 260); shove(S, p, { push: 4, far: 150 * w.f, skip: (e) => e === p.el }); });
                return;
            }
            const cov = out(part(t, FALL, 860), 1.5), soak = both(part(t, 1080, 1430));
            if (cov > .01 && soak < 1) {
                drip(t);
                g.save();
                g.globalAlpha = 1 - soak;
                g.translate(0, sink);
                g.beginPath();
                const x0 = mix(X, p.l, out(part(t, FALL, 520))), x1 = mix(X, p.l + p.w, out(part(t, FALL, 560))), W = x1 - x0, R = Math.min(9, W / 2);
                g.moveTo(x0, p.t + R);
                g.quadraticCurveTo(x0, p.t - 2, x0 + R, p.t - 2);
                g.lineTo(x1 - R, p.t - 2);
                g.quadraticCurveTo(x1, p.t - 2, x1, p.t + R);
                const base = p.t + (p.h - 1) * clamp(cov * 1.12), long = part(t, 430, 1080);
                for (let i = 64; i >= 0; i--) {
                    const u = i / 64, edge = Math.min(1, Math.min(u, 1 - u) * W / 9);
                    let y = 0;
                    for (const b of lob) {
                        const d = Math.abs(u - .04 - b.u * .92) / (.034 * b.r);
                        if (d < 1)
                            y = Math.max(y, Math.sqrt(1 - d * d) ** .7 * (4 + 21 * b.h * out(clamp(long * 1.3 - b.T / 700), 1.4)) * k * cov);
                    }
                    g.lineTo(x0 + W * u, base - (1 - Math.sqrt(1 - (1 - edge) ** 2)) * 9 + y * edge);
                }
                g.closePath();
                g.fillStyle = wash(g, 0, p.t, 0, p.t + p.h, [fade(T.lite, .62), fade(T.mid, .66), fade(T.deep, .72)]);
                g.fill();
                g.strokeStyle = fade(T.deep, .9);
                g.lineWidth = 1.6;
                g.stroke();
                g.strokeStyle = fade('#ffffff', .7);
                g.lineWidth = 2.2 * k;
                g.lineCap = 'round';
                g.beginPath();
                g.moveTo(mix(x0, x1, .1), p.t + 3);
                g.lineTo(mix(x0, x1, .1 + .5 * cov), p.t + 3);
                g.stroke();
                g.restore();
                if (soak > 0 && often(1))
                    F.puff(T.m, p.x + rnd(-.45, .45) * p.w, p.y, rnd(-10, 10), rnd(-50, -20), 4 * k, rnd(10, 18) * k, .4, { a: .4 });
            }
            land(t >= FALL, () => { drops(w, X, p.t, 12, T, 190); });
        } };
}, [[0, .7], [210, .7], [300, .5], [1450, .5]]);
export const drink = timed((w) => {
    const s = wordsOf(w), act = thingOf(w).act;
    return (/втереть|натереть|намаз|мазь|бальзам/i.test(act) ? smear : /съе|корень|ягод|лепест|пирож|сыр|хлеб|печень/i.test(act) ? eat : /съе/i.test(s) ? eat : gulp)(w);
});
function gulp(w) {
    const { S, F, hi: g, me: p, k } = w, T = thingOf(w).tone, tw = twin(w, p), FILL = [30, 330], G = [470, 640, 810], tip = Math.min(17, Math.asin(Math.min(1, 46 * k / (p.w / 2))) * 57.3), bub = Array.from({ length: 16 }, () => ({ u: rnd(.06, .94), T: rnd(80, 420), r: rnd(1.4, 3.6) * k })), done = once();
    const sip = beats(G, () => { for (let i = 4; i--;)
        F.puff(T.m, p.l + p.w * .06, p.t + rnd(0, 8), rnd(-50, -10), rnd(-60, -10), 3 * k, rnd(8, 14) * k, .35, { a: .45 }); });
    return { tempo: [[0, .45], [330, .4], [470, .45], [1300, .5]], ms: 1300, begin() { tw.take(); }, step(t) {
            sip(t);
            if (!tw.away)
                return;
            const lean = both(part(t, 330, 470)) * (1 - both(part(t, 900, 1040))), a = -tip * lean, level = out(part(t, FILL[0], FILL[1]), 1.7) - G.reduce((z, b) => z + .335 * both(part(t, b, b + 110)), 0), bob = G.reduce((z, b) => z + hump(t, b, b + 130), 0), breath = hump(t, 1020, 1290), warm = part(t, 900, 1220), q = { x: -5 * k * lean, y: -11 * k * lean + 3 * k * bob, r: a - 1.5 * bob, sx: 1 + .035 * breath, sy: 1 + .07 * breath };
            tw.draw(g, q);
            on(g, p, q, () => {
                g.save();
                slab(g, p, -1);
                g.clip();
                if (level > .01) {
                    const rad = q.r * Math.PI / 180, y = p.h * (.5 - level), W = p.w;
                    g.save();
                    g.rotate(-rad * .75);
                    g.beginPath();
                    g.moveTo(-W, p.h * 2);
                    for (let i = 0; i <= 30; i++) {
                        const x = mix(-W * .62, W * .62, i / 30);
                        g.lineTo(x, y + Math.sin(i * .55 + t / 62) * (2.4 + 4 * bob) * k + (x > 0 ? 1 : -1) * 0);
                    }
                    g.lineTo(W, p.h * 2);
                    g.closePath();
                    g.fillStyle = wash(g, 0, y, 0, y + p.h, [fade(T.lite, .78), fade(T.mid, .74), fade(T.deep, .82)]);
                    g.fill();
                    g.strokeStyle = T.lite;
                    g.lineWidth = 1.8 * k;
                    g.stroke();
                    g.restore();
                    for (const b of bub) {
                        const u = part(t, b.T, b.T + 300);
                        if (u <= 0 || u >= 1)
                            continue;
                        g.beginPath();
                        g.arc((b.u - .5) * p.w, mix(p.h / 2, y, u), b.r, 0, TAU);
                        g.strokeStyle = fade(T.lite, 1 - u);
                        g.lineWidth = 1.2;
                        g.stroke();
                    }
                }
                if (warm > 0 && warm < 1) {
                    const y = mix(p.h * .7, -p.h * .7, both(warm));
                    g.fillStyle = wash(g, 0, y - p.h * .5, 0, y + p.h * .5, [fade(T.mid, 0), fade(T.lite, .5 * Math.sin(warm * Math.PI)), fade(T.mid, 0)]);
                    g.fillRect(-p.w / 2, y - p.h * .5, p.w, p.h);
                }
                g.restore();
            });
            done(t >= 1110, () => { for (let i = 12; i--;)
                F.puff(T.m, p.x + rnd(-.42, .42) * p.w, p.t, rnd(-20, 20), rnd(-100, -40), 4 * k, rnd(12, 22) * k, rnd(.35, .6), { a: .5 }); burst(w, p.x, p.t, 12, T.spark, 130, { fall: -60 }); });
            if (t >= 1290)
                tw.put(0);
        } };
}
function eat(w) {
    const { F, hi: g, me: p, k } = w, T = thingOf(w).tone, tw = twin(w, p), B = [170, 420, 670], r = p.h * .46, m = side(w), bites = [[.5, -.26], [.5, .3], [.34, -.02]].map(([x, y]) => [x * p.w * m - (Math.abs(x) < .5 ? 0 : m * r * .2), y * p.h]), teeth = (c, [x, y], R) => { for (let i = 0; i <= 26; i++) {
        const a = i / 26 * TAU, z = R * (1 - .1 * Math.abs(Math.sin(a * 3.5)));
        c.lineTo(x + Math.cos(a) * z, y + Math.sin(a) * z);
    } c.closePath(); };
    const chew = beats(B, (i) => { const [x, y] = bites[i]; for (let j = 18; j--;)
        F.dot('d', p.x + x, p.y + y, rnd(-150, 150), rnd(-190, 20), { c: [T.lite, T.mid], r: rnd(1.2, 3.4) * k, life: rnd(.35, .7), fall: 760 }); for (let j = 4; j--;)
        F.puff(T.m, p.x + x, p.y + y, rnd(-50, 50), rnd(-50, 0), 4 * k, 13 * k, .35, { a: .4 }); });
    return { tempo: [[0, .5], [1300, .45]], ms: 1300, begin() { tw.take(); }, step(t) {
            chew(t);
            if (!tw.away)
                return;
            const n = B.filter((b) => t >= b).length, back = both(part(t, 960, 1200)), jerk = B.reduce((z, b) => z + hump(t, b - 60, b + 140), 0), q = { x: m * 6 * k * jerk, r: m * 2.4 * jerk, sy: 1 - .04 * jerk + .05 * hump(t, 1080, 1290) };
            on(g, p, q, () => {
                g.save();
                g.beginPath();
                g.rect(-p.w, -p.h * 1.5, p.w * 2, p.h * 3);
                g.clip();
                for (let i = 0; i < n; i++) {
                    g.beginPath();
                    g.rect(-p.w, -p.h * 1.5, p.w * 2, p.h * 3);
                    teeth(g, bites[i], r * (1 - back));
                    g.clip('evenodd');
                }
                g.drawImage((tw.pic), -p.w / 2, -p.h / 2, p.w, p.h);
                g.restore();
                g.save();
                slab(g, p, 0);
                g.clip();
                for (let i = 0; i < n; i++)
                    if (back < 1) {
                        g.beginPath();
                        teeth(g, bites[i], r * (1 - back) + 1);
                        g.strokeStyle = T.lite;
                        g.lineWidth = 4 * k;
                        g.stroke();
                        g.strokeStyle = T.mid;
                        g.lineWidth = 1.6 * k;
                        g.stroke();
                    }
                g.restore();
            });
            if (t > 960 && t < 1200)
                F.light(g, p.x + m * p.w * .4, p.y, p.h, .4 * hump(t, 960, 1200), T.rgb);
            if (t >= 1295)
                tw.put(0);
        } };
}
function smear(w) {
    const { S, F, hi: g, me: p, view: v, k } = w, T = thingOf(w).tone, FALL = 200, ST = [[260, 520], [540, 800], [820, 1040]], ys = [-.24, .24, 0], b = p.h * .21, land = once();
    return { tempo: [[0, .8], [200, .7], [260, .5], [1420, .5]], ms: 1420, begin() { go(w, p, 0, 1300, (t) => { const i = ST.findIndex(([a, z]) => t >= a && t < z), u = i < 0 ? 0 : part(t, ST[i][0], ST[i][1]), m = i % 2 ? -1 : 1; return { x: i < 0 ? 0 : m * 5 * k * Math.sin(u * Math.PI), y: 5 * k * hump(t, FALL - 20, FALL + 120), r: i < 0 ? 0 : m * (u - .5) * 2.4 * Math.sin(u * Math.PI) }; }, 60); }, step(t) {
            const soak = both(part(t, 1100, 1410));
            if (t < FALL) {
                const u = inn(part(t, 0, FALL), 1.6);
                bead(g, p.l + p.w * .16, mix(v.t - 30 * k, p.y + ys[0] * p.h, u), 11 * k, T);
                return;
            }
            g.save();
            g.beginPath();
            g.roundRect(p.l, p.t, p.w, p.h, 9);
            g.clip();
            g.globalAlpha = 1 - soak;
            ST.forEach(([a, z], i) => { const u = both(part(t, a, z)); if (t < a && i)
                return; const m = i % 2 ? -1 : 1, x0 = m > 0 ? p.l + p.w * .1 : p.l + p.w * .9, x1 = mix(x0, m > 0 ? p.l + p.w * .92 : p.l + p.w * .08, u), y = p.y + ys[i] * p.h, dry = 1 - .35 * u; for (let j = -4; j <= 4; j++) {
                const off = j / 4 * b;
                g.strokeStyle = fade(j % 3 === 0 ? T.lite : j % 2 ? T.mid : T.deep, .55 * dry + .2);
                g.lineWidth = b / 3.1;
                g.lineCap = 'round';
                g.beginPath();
                for (let c = 0; c <= 10; c++) {
                    const q = c / 10;
                    g.lineTo(mix(x0, x1, q * (1 - .05 * hash(j + 9 + i))), y + off + Math.sin(q * 5 + j + i) * 1.5 * k);
                }
                g.stroke();
            } if (u > 0 && u < 1) {
                bead(g, x1, y, b * 1.25 * mix(1, .7, u), T);
            } });
            g.restore();
            land(true, () => { drops(w, p.l + p.w * .16, p.y, 9, T, 150); tug(S, p.el, 0, 0, 10); });
            if (soak > 0 && often(1.4))
                F.spark(p.x + rnd(-.45, .45) * p.w, p.y + rnd(-.3, .3) * p.h, rnd(-14, 14), rnd(-70, -20), T.spark, { life: rnd(.3, .5), fall: -30 });
        } };
}
export const handle = timed((w) => {
    const { S, F, hi: g, me: p, k } = w, T = thingOf(w).tone, tw = twin(w, p), A = Math.min(64, Math.asin(Math.min(1, 84 * k / (p.w / 2))) * 57.3), C = [230, 390, 550, 710], BACK = [860, 990], tick = beats(C, (i) => { burst(w, p.x, p.y, 6 + i * 2, 'steel', 120 + 30 * i, { life: rnd(.15, .3) }); shove(S, p, { push: 2 + i, far: 170 * w.f, ms: 150, skip: (e) => e === p.el }); }), clap = once();
    return { ms: 1250, begin() { tw.take(); }, step(t) {
            tick(t);
            const up = both(part(t, 0, 160)) * (1 - inn(part(t, BACK[1] - 60, BACK[1] + 40), 2)), rot = C.reduce((z, b, i) => z + (i + 1) / 10 * A * spring(part(t, b - 40, b + 110)), 0) * (1 - inn(part(t, BACK[0], BACK[1]), 2.2)) - 4 * k * jolt(t, BACK[1], 90, 22) + (t > C[3] + 80 && t < BACK[0] ? Math.sin(t / 9) * .9 : 0);
            if (up > .05) {
                const R = p.h * .5 + 15 * k;
                for (const m of [0, Math.PI]) {
                    g.strokeStyle = fade(T.mid, .3 * up);
                    g.lineWidth = 7 * k;
                    g.beginPath();
                    g.arc(p.x, p.y, R, m - .15, m + A / 57.3 + .15);
                    g.stroke();
                    g.strokeStyle = fade(T.lite, .95 * up);
                    g.lineWidth = 2.6 * k;
                    g.beginPath();
                    g.arc(p.x, p.y, R, m, m + Math.max(.02, rot / 57.3));
                    g.stroke();
                    C.forEach((b, i) => { if (t < b)
                        return; const a = m + [1, 3, 6, 10][i] / 10 * A / 57.3; g.lineWidth = 2.4 * k; g.beginPath(); g.moveTo(p.x + Math.cos(a) * (R - 6 * k), p.y + Math.sin(a) * (R - 6 * k)); g.lineTo(p.x + Math.cos(a) * (R + 7 * k), p.y + Math.sin(a) * (R + 7 * k)); g.stroke(); });
                }
            }
            if (tw.away) {
                const s = 1 + .07 * up;
                tw.draw(g, { y: -5 * k * up, r: rot, sx: s, sy: s });
                if (t >= 1180)
                    tw.put(0);
            }
            clap(t >= BACK[1], () => { for (let i = 46; i--;) {
                const [x, y, nx, ny] = around(p, i / 46);
                F.spark(x, y, nx * rnd(60, 280) + rnd(-20, 20), ny * rnd(60, 240) + rnd(-20, 20), T.spark, { life: rnd(.25, .5), fall: 120 });
            } for (let i = 14; i--;) {
                const [x, y, nx, ny] = around(p, i / 14);
                F.puff(T.m, x, y, nx * 120, ny * 100, 5 * k, rnd(14, 24) * k, rnd(.3, .5), { a: .5 });
            } shove(S, p, { push: 13, far: 240 * w.f, ms: 340, skip: (e) => e === p.el }); });
        } };
}, [[0, .45], [710, .4], [830, .25], [880, .9], [1000, .9], [1250, .6]]);
export const cloth = timed((w) => {
    const { S, F, hi: g, me: p, view: v, k } = w, T = thingOf(w).tone, tw = twin(w, p), m = side(w), crack = beats([420, 760], (i) => { const x = p.x + m * p.w * .5; burst(w, x, p.y, 10, T.spark, 190); shove(S, { x, y: p.y }, { push: 5 + 3 * i, far: 200 * w.f, ms: 320, skip: (e) => e === p.el }); });
    return { ms: 1350, begin() { tw.take(); for (const q of cards(w))
            S.move(q.el, [{ transform: 'none' }, { transform: `translateX(${m * 5}px) skewX(${-m * 2.4}deg)`, offset: .4 }, { transform: `translateX(${m * 2}px) skewX(${-m * 1}deg)`, offset: .7 }, { transform: 'none' }], { duration: 1500, delay: 240 + Math.abs(q.x - (m > 0 ? v.l : v.l + v.w)) * .7, easing: 'ease-in-out' }); }, step(t) {
            crack(t);
            const x0 = m > 0 ? v.l - 40 : v.l + v.w + 40;
            gust(w, x0, p.y, m > 0 ? 0 : Math.PI, v.w * 1.25 + 80, p.h * 2.6, part(t, 40, 640), T.rgb, 11);
            gust(w, x0, p.y, m > 0 ? 0 : Math.PI, v.w * 1.25 + 80, p.h * 1.8, part(t, 400, 1000), T.rgb, 7);
            if (!tw.away)
                return;
            const air = both(part(t, 90, 330)) * (1 - both(part(t, 860, 1290))), fall = hump(t, 980, 1330);
            wave(g, tw.pic, p, (u0) => { const u = m > 0 ? u0 : 1 - u0, f = u * 6.4 - t / 62, amp = air * u ** 1.25 * 21 * k, y = Math.sin(f) * amp - air * u * 13 * k - fall * Math.sin(u * Math.PI) * 5 * k, d = Math.cos(f) * air * u ** 1.25; return [y, -d * .42, 1 - Math.abs(d) * .07 + .03 * fall]; }, Math.round(p.w / 3));
            if (air > .03) {
                const x = p.x + m * p.w / 2, f = 6.4 - t / 62, y = p.y + Math.sin(f) * air * 21 * k - air * 13 * k;
                line(g, [[x, y - p.h * .46], [x + m * 3, y], [x, y + p.h * .46]], [[4 * k, fade(T.mid, .6 * air)], [1.6 * k, fade(T.lite, .95 * air)]]);
                for (let i = times(1.5 * air); i--;)
                    F.spark(x, y + rnd(-.45, .45) * p.h, m * rnd(60, 260), rnd(-60, 60), T.spark, { life: rnd(.25, .5), fall: 40 });
                if (often(.6 * air))
                    F.puff(T.m, x, y, m * rnd(60, 160), rnd(-30, 30), 4 * k, rnd(12, 20) * k, rnd(.3, .5), { a: .4 });
            }
            if (t >= 1340)
                tw.put(0);
        } };
}, [[0, .5]]);
export const chance = timed((w) => {
    const { S, F, hi: g, me: p, view: v, k } = w, T = thingOf(w).tone, tw = twin(w, p), D = Math.min(p.w * .62, 118 * k, Math.max(40, Math.min(p.x - v.l, v.l + v.w - p.x) - 20)), SWAP = [[0, 1], [1, 2], [0, 2], [0, 1], [1, 2]], T0 = 340, STEP = 132, PICK = T0 + SWAP.length * STEP, back = document.createElement('canvas'), show = once(), s = Math.min(1, D * 1.5 / p.w);
    const slot = [0, 1, 2], pos = [-1, 0, 1];
    return { ms: 1560, begin() { const pic = tw.take(); if (!pic)
            return; back.width = pic.width; back.height = pic.height; const c = (back.getContext('2d')), z = pic.width / p.w; c.scale(z, z); c.translate(p.w / 2, p.h / 2); slab(c, p, -1); ink(c, wash(c, 0, -p.h / 2, 0, p.h / 2, [T.mid, T.deep]), 2, '#17141f'); c.save(); slab(c, p, -4); c.clip(); c.strokeStyle = fade(T.lite, .5); c.lineWidth = 1.2; c.beginPath(); for (let i = -30; i < 30; i++) {
            c.moveTo(i * 13, -p.h);
            c.lineTo(i * 13 + p.h * 2, p.h);
            c.moveTo(i * 13, p.h);
            c.lineTo(i * 13 + p.h * 2, -p.h);
        } c.stroke(); c.restore(); slab(c, p, -4); c.strokeStyle = T.lite; c.lineWidth = 1.4; c.stroke(); }, step(t) {
            if (!tw.away)
                return;
            const spread = out(part(t, 90, 300), 1.8) * (1 - inn(part(t, 1330, 1500), 1.6)), turn = part(t, 0, 200), up = part(t, PICK + 40, PICK + 260), n = Math.min(SWAP.length, Math.max(0, Math.floor((t - T0) / STEP))), u = clamp((t - T0) / STEP - n);
            const order = [0, 1, 2];
            for (let i = 0; i < n; i++) {
                const [a, b] = SWAP[i];
                [order[a], order[b]] = [order[b], order[a]];
            }
            const run1 = SWAP[n] && t >= T0 ? SWAP[n] : null;
            const list = slot.map((who) => { const i = order.indexOf(who); let x = pos[i], y = 0, z = 1; if (run1 && run1.includes(i)) {
                const j = run1[0] === i ? run1[1] : run1[0], q = both(u), h = Math.sin(q * Math.PI) * (j > i ? 1 : -1);
                x = mix(pos[i], pos[j], q);
                y = h * 17 * k;
                z = 1 + h * .09;
            } return { who, x: x * D * spread, y, z }; }).sort((a, b) => a.z - b.z), win = order[1];
            for (const c of list) {
                const mine = c.who === win, flip = mine && t > PICK ? up : 0, face = turn < .5 || flip > .5, sx = flip > 0 ? Math.abs(Math.cos(flip * Math.PI)) : Math.abs(Math.cos(Math.min(1, turn) * Math.PI)), size = mix(1, s, spread) * c.z * (1 + .16 * hump(t, PICK, PICK + 420) * (mine ? 1 : 0)), gone = !mine && t > PICK ? part(t, PICK + 120, PICK + 420) : 0;
                lay(g, face ? tw.pic : back, p, { x: c.x, y: c.y - (mine ? 12 * k * hump(t, PICK, PICK + 460) : -26 * k * inn(gone, 1.6)), r: c.y * .12 * (1 - gone) + gone * c.x * .1, sx: Math.max(.03, sx) * size, sy: size }, 1 - gone);
            }
            show(t >= PICK + 150, () => { F.light(g, p.x, p.y, 60, .3, T.rgb); burst(w, p.x, p.y, 40, T.spark, 380); blow(w, p.x, p.y, 8, T.m, 170, 26 * k); shove(S, p, { push: 9, far: 220 * w.f, skip: (e) => e === p.el }); });
            if (t > PICK + 100)
                F.light(g, p.x, p.y, p.w * .7, .4 * hump(t, PICK + 100, PICK + 560), T.rgb);
            if (t >= 1510)
                tw.put(.3);
        } };
}, [[0, .5], [340, .55], [1000, .5], [1040, .3], [1250, .35], [1560, .5]]);
export const curse = timed((w) => {
    const { S, F, hi: g, me: p, k } = w, T = thingOf(w).tone, q = foe(w, 150), tw = twin(w, q), dir = q.x >= p.x ? 1 : -1, FLY = [110, 360], HIT = 360, END = 1480, splat = once(), crumb = once(), L = Math.hypot(q.x - p.x, q.y - p.y);
    let sick = null;
    const veins = [];
    const twig = (f) => (run(4, (f)));
    const X0 = q.x - dir * q.w * .3, Y0 = q.y;
    for (let i = 0; i < 9; i++) {
        const a = i / 9 * TAU + rnd(-.25, .25), n = 7, st = Math.max(q.w * .085 * (Math.abs(Math.cos(a)) + .35), 7);
        let x = X0, y = Y0, b = a;
        const pts = ([[x, y]]);
        for (let j = 0; j < n; j++) {
            b += rnd(-.55, .55);
            x += Math.cos(b) * st * (Math.cos(b) * dir > 0 ? 1.45 : .7);
            y += Math.sin(b) * st * .55;
            pts.push([x, clamp(y, q.t - 5, q.t + q.h + 5)]);
        }
        veins.push({ pts, T: rnd(0, 60), w: rnd(2, 3.4) });
        for (const j of [2, 4]) {
            const [bx, by] = pts[j], c = b + rnd(.6, 1.2) * (j === 2 ? 1 : -1);
            veins.push({ pts: twig((u) => [bx + Math.cos(c) * st * 1.7 * u + rnd(-2, 2), clamp(by + Math.sin(c) * st * u + rnd(-2, 2), q.t - 4, q.t + q.h + 4)]), T: 90 + j * 45, w: rnd(1.1, 1.8) });
        }
    }
    return { ms: END, begin() { go(w, p, 0, 420, (t) => ({ x: -dir * 7 * k * hump(t, 0, 130) + dir * 10 * k * hump(t, 100, 330), r: -dir * 2.5 * hump(t, 0, 130) + dir * 3 * hump(t, 100, 330) }), 24); }, step(t) {
            if (t > FLY[0] && t < HIT) {
                const u = part(t, FLY[0], FLY[1]), f = (z) => ([mix(p.x + dir * p.w * .4, X0, z), mix(p.y, Y0, z) - Math.sin(z * Math.PI) * clamp(L * .2, 14, 46) * k]);
                const pts = run(10, f, Math.max(0, u - .34), u);
                pts.forEach(([x, y], i) => bead(g, x, y, (1.5 + 7.5 * i / 10) * k, T));
                if (often(1))
                    F.dot('d', ...f(u), rnd(-30, 30), rnd(-20, 40), { c: [T.lite, T.mid], r: rnd(1, 2.2) * k, life: .4, fall: 400 });
            }
            splat(t >= HIT, () => { tw.take(); sick = dyed(tw.pic, T.deep, .46, true); drops(w, X0, Y0, 20, T, 260); burst(w, X0, Y0, 14, T.spark, 240); shove(S, q, { push: 6, far: 170 * w.f, skip: (e) => e === q.el || e === p.el }); });
            if (tw.away) {
                const ill = both(part(t, HIT, 720)) * (1 - both(part(t, 1200, 1380))), sag = ill * (1 + .25 * Math.sin((t - HIT) / 95)), pulse = .5 + .5 * Math.sin((t - HIT) / 82), kick = 11 * k * dir * jolt(t, HIT, 80, 26), z = t > 1240 ? 2.4 * jolt(t, 1240, 110, 10) : ill * Math.sin(t / 17) * .8;
                const f = (u) => ([sag * (Math.sin(u * Math.PI) * 5.5 + (dir > 0 ? u : 1 - u) * 3) * k + z, -.1 * sag * Math.sin(u * Math.PI * 3), 1 - .05 * sag]);
                g.save();
                g.translate(kick, 0);
                wave(g, tw.pic, q, f);
                if (sick && ill > .01) {
                    g.globalAlpha = ill * .92;
                    wave(g, sick, q, f);
                    g.globalAlpha = 1;
                }
                const dry = part(t, 1160, 1330);
                if (dry < 1)
                    for (const c of veins) {
                        const u = out(part(t, HIT + c.T, HIT + c.T + 330), 1.4);
                        if (u <= 0)
                            continue;
                        const n = Math.max(2, Math.ceil(c.pts.length * u)), pts = c.pts.slice(0, n).map(([x, y]) => ([x, y + f(clamp((x - q.l) / q.w))[0]]));
                        g.globalAlpha = 1 - dry;
                        const W = c.w * k * (1 + .4 * pulse * ill);
                        line(g, pts, [[W + 2.6, T.deep], [W, dry > 0 ? '#6b6570' : T.mid], [W * .35, T.lite]]);
                    }
                g.restore();
                g.globalAlpha = 1;
                if (ill > .4 && often(.7))
                    F.puff(T.m, q.x + rnd(-.45, .45) * q.w, q.t + rnd(.3, 1) * q.h, rnd(-12, 12), rnd(-46, -14), 3 * k, rnd(10, 18) * k, rnd(.4, .6), { a: .42 });
                if (t >= END - 60)
                    tw.put(0);
            }
            crumb(t >= 1230, () => { for (const c of veins)
                for (let i = 3; i--;) {
                    const [x, y] = c.pts[Math.floor(rnd(0, c.pts.length))];
                    F.dot('d', x, y, rnd(-70, 70), rnd(-110, 0), { c: ['#8a8490', T.deep], r: rnd(1, 2.4) * k, life: rnd(.3, .6), fall: 700 });
                } });
        } };
}, [[0, .5], [110, .6], [360, .8], [460, .45], [1480, .5]]);
export const shellUp = timed((w) => {
    const { S, F, hi: g, me: p, view: v, k } = w, T = thingOf(w).tone, N = Math.max(18, Math.round((p.w + p.h) * 2 / (17 * k))), RISE = [60, 470], HIT = 760, SINK = [1060, 1340], D = 13 * k, meet = once(), hit = once(), [sx, sy] = above(w, p.l + p.w * .3, p.t, 50), hx = p.l + p.w * .3, hy = p.t - D, seed = Array.from({ length: N + 1 }, (_, i) => [rnd(.72, 1.2), rnd(-.12, .12), i]);
    const pt = (i, d) => { const j = ((i % N) + N) % N, [x, y, nx, ny] = around(p, (p.w * .5 + p.h + p.w * .5) / ((p.w + p.h) * 2) + j / N + seed[j][1] / N, 0); const e = d * seed[j][0], qx = (x - p.x) / (p.w / 2), qy = (y - p.y) / (p.h / 2), corner = Math.abs(qx) > .8 && Math.abs(qy) > .6 ? .75 : 0; return ([x + nx * e + (nx ? 0 : Math.sign(qx) * e * corner), y + ny * e + (ny ? 0 : Math.sign(qy) * e * corner)]); };
    return { ms: 1400, begin() { go(w, p, 0, 1380, (t) => ({ y: 2 * k * hump(t, 0, 120) + 5 * k * jolt(t, HIT, 80, 26), x: 3.4 * k * jolt(t, HIT, 80, 26), sx: 1 - .02 * hump(t, 400, 600), sy: 1 - .04 * hump(t, 400, 600) }), 60); }, step(t) {
            const grow = both(part(t, RISE[0], RISE[1])), set = part(t, RISE[1], RISE[1] + 90), sink = inn(part(t, SINK[0], SINK[1]), 1.5), y = 5 * k * jolt(t, HIT, 80, 26), a = 1 - .3 * sink;
            g.save();
            g.translate(3.4 * k * jolt(t, HIT, 80, 26), y);
            for (let i = 0; i < N; i++) {
                const far = Math.abs(((i + .5) / N) * 2 - 1), on1 = clamp((grow * 1.12 - (1 - far)) * 6), q = out(on1) * (1 - sink);
                if (q <= .02)
                    continue;
                const d = D * q * (1 + .35 * hump(t, RISE[1], RISE[1] + 160)), A = pt(i, 0), B = pt(i + 1, 0), C = pt(i + 1, d), E = pt(i, d), hot = Math.exp(-(((A[0] - hx) ** 2 + (A[1] - p.t) ** 2) / (46 * k) ** 2)) * (t > HIT ? Math.exp(-(t - HIT) / 130) : 0), shade = .5 + .5 * Math.sin(i * 2.4);
                poly(g, [A, B, C, E], true);
                g.fillStyle = wash(g, A[0], A[1], E[0], E[1], [fade(T.mid, .55 * a), fade(shade > .5 ? T.lite : T.mid, (.7 + .3 * hot) * a)]);
                g.fill();
                g.strokeStyle = fade(set < 1 ? T.lite : hot > .2 ? '#ffffff' : T.lite, .8 * a);
                g.lineWidth = (set < 1 ? 1 : 1.5) * k;
                g.stroke();
                poly(g, [E, C]);
                g.strokeStyle = fade(T.deep, .9 * a);
                g.lineWidth = 2.4 * k;
                g.stroke();
                g.strokeStyle = fade('#ffffff', .7 * a * set);
                g.lineWidth = 1;
                g.stroke();
            }
            g.restore();
            if (t < RISE[1])
                for (const m of [-1, 1])
                    if (often(.8)) {
                        const [x, y1] = pt(Math.round(N * (.5 + m * .5 * (1 - grow)) + N * .5) % N, D);
                        F.spark(x, y1, rnd(-50, 50), rnd(-90, 10), T.spark, { life: rnd(.2, .4) });
                    }
            meet(t >= RISE[1], () => { burst(w, p.x, p.t - D, 20, T.spark, 230); blow(w, p.x, p.t - D * .5, 5, T.m, 90, 18 * k); shove(S, p, { push: 5, far: 170 * w.f, skip: (e) => e === p.el }); });
            const u = part(t, HIT - 260, HIT), z = (t - HIT) / 1000;
            if (u > 0 && z < .5) {
                const x = z < 0 ? mix(sx, hx, inn(u, 1.3)) : hx - 190 * k * z, y1 = z < 0 ? mix(sy, hy, inn(u, 1.3)) - 9 * k : hy - 9 * k - 260 * k * z + 900 * k * z * z;
                g.globalAlpha = 1 - part(z, .34, .5);
                at(g, x, y1, t / 60, 1, 1, () => { poly(g, [[-9, -5], [-2, -9], [7, -7], [10, 2], [4, 8], [-6, 8], [-10, 1]].map(([a1, b1]) => ([a1 * k, b1 * k])), true); ink(g, wash(g, -9, -9, 9, 9, ['#d8cfc0', '#8f8576', '#544b42']), 1.7); });
                g.globalAlpha = 1;
            }
            hit(t >= HIT, () => { burst(w, hx, hy, 30, T.spark, 360); burst(w, hx, hy, 12, 'steel', 260); shove(S, { x: hx, y: hy }, { push: 9, far: 210 * w.f, skip: (e) => e === p.el }); });
            if (sink > 0) {
                g.save();
                g.globalAlpha = .8 * hump(t, SINK[0], 1390);
                g.beginPath();
                g.roundRect(p.l + 1, p.t + 1, p.w - 2, p.h - 2, 9);
                g.strokeStyle = T.lite;
                g.lineWidth = 2.4 * k;
                g.stroke();
                g.restore();
            }
        } };
}, [[0, .5], [470, .45], [700, .6], [760, 1], [860, .8], [950, .4], [1400, .5]]);
