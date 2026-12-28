// РАСЫ, ЧАСТЬ ВТОРАЯ: то, во что плитка превращается или чем наполняется. Остальные сцены и общие слова: races2.js.
//
// СЦЕНАРИИ
//  панцирная защита — на плитке один за другим встают роговые щитки, от кромки к хребту, последний со стуком. Она тяжело ложится на лист, лист
//    вздрагивает. Соседняя бьёт в неё с разбега и отскакивает, а панцирь не шелохнулся.
//  смена формы — из-под плитки снизу вверх прорастает мех, свой у каждого зверя, и дальше он её ведёт:
//    толстокож — бурый, густой; плитка раздалась и дважды топнула так, что подпрыгнул лист; сосед налетает и отваливается;
//    длиннозуб — серый; из края выходят два клыка, выпад, соседнюю прокусило и треплет;
//    быстроног — светлый, пятнистый, короткий; три рывка от соседа к соседу с паузой на каждом толчке;
//    охотник — рыжий; плитка припала и тянет воздух: от каждого соседа к ней идёт его след. Один след вспыхнул, и она поворачивается за ним,
//      куда бы тот ни сдвинулся.
//  укус вампира, подпитка — короткий выпад, у соседней два прокола. Из них к нашей тянутся две струи крови, три тяжёлых глотка: та бледнеет и
//    съёживается, наша наливается и теплеет.
//  прилив сил — внутри плитки поднимается тёмная кровь. Сердце: удар, ещё удар, с каждым плитка крепче и толкает соседей.
//  хроматическая защита — по плитке волной встаёт чешуя цвета предка. Из-за края бьёт та самая стихия, расшибается о чешую и стекает, а швы
//    только ярче горят.
//  самоцветный полёт — из-под плитки раскрываются два крыла из огранённого камня. Она поднимается, висит на медленных взмахах, под ней тень.
//    Крылья складываются, плитка мягко встаёт.

import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { put } from '../lens.js';
import { foe } from '../holds/first.js';
import { times, timed } from './circle1-draw.js';
import { cards, dust, go, hump, near, rest } from './spells3a-kit.js';
import { twin } from './spells5a-kit.js';
import { at, drops, fine, hold, once, ring, seg, spray } from './feats-kit.js';
import { GEL } from './races-lens.js';
import { ready } from './redo3-lens.js';
import { GEMWING, HIDE, LANCE, PELT, SCAR, SHELL, VAT } from './races2-lens.js';
import { beyond, BLOOD, CHROMA, ELEM, FUR, gel, GEMS, horn, line, rigid, scar, shade } from './races2-kit.js';

/** @typedef {import('../ways.js').Way} Way */
/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('./races2-kit.js').P} P */
/** @typedef {{x?: number, y?: number, r?: number, sx?: number, sy?: number}} Pose */
/** @typedef {CanvasRenderingContext2D} G */

/** Вещество на плитке: кусок с запасом pad, движется вместе с ней. @param {G} g @param {Tile} me @param {Pose} q @param {number} pad @param {string} src @param {any} o */
const wear = (g, me, { x = 0, y = 0, r = 0, sx = 1, sy = 1 }, pad, src, o) => at(g, me.x + x, me.y + y, r * Math.PI / 180, sx, sy, () => { put(g, src, -me.w / 2 - pad, -me.h / 2 - pad, me.w + pad * 2, me.h + pad * 2, fine(), { BX: [pad, pad, me.w, me.h], ...o }); });
/** Шкура на плитке: едет и гнётся вместе с ней каждый кадр, а сами пряди пересчитываются тридцать раз в секунду: глаз разницы не видит, работы вдвое меньше. @param {Tile} me @param {number} pad */
const coat = (me, pad) => {
  const n = document.createElement('canvas'), c = /** @type {CanvasRenderingContext2D} */ (n.getContext('2d')), q = fine(), W = me.w + pad * 2, H = me.h + pad * 2; let last = -1e9; n.width = Math.ceil(W * q); n.height = Math.ceil(H * q);
  return (/** @type {CanvasRenderingContext2D} */ g, /** @type {any} */ { x = 0, y = 0, r = 0, sx = 1, sy = 1 }, /** @type {any} */ o, /** @type {number} */ t) => {
    if (Math.abs(t - last) > 26) { last = t; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, n.width, n.height); c.scale(q, q); put(c, PELT, 0, 0, W, H, q, { BX: [pad, pad, me.w, me.h], ...o }); }
    at(g, me.x + x, me.y + y, r * Math.PI / 180, sx, sy, () => { g.drawImage(n, 0, 0, W * q, H * q, -W / 2, -H / 2, W, H); });
  };
};
/** Соседняя налетела на нашу и отскочила. @param {World} w @param {Tile} p @param {number} T когда удар @param {number} END */
const bump = (w, p, T, END) => { const { ux, uy, gap } = line(w.me, p), k = w.k; go(w, p, T - 420, END, (t) => { const q = inn(part(t, T - 150, T), 1.8), wind = hump(t, T - 420, T - 90), back = t > T ? out(part(t, T, T + 260), 2) * (1 - both(part(t, T + 520, END))) : 0, z = t > T ? ring(t - T, 200, 46) : 0, m = t < T ? (gap + 4) * q - 14 * k * wind : (gap + 4) * (1 - out(part(t, T, T + 160), 2)) - 24 * k * back; return { x: -ux * m, y: -uy * m, r: (ux >= 0 ? 1 : -1) * (9 * back + 4 * z), sy: 1 - .08 * z }; }, 100); return { ux, uy }; };

/** @type {Way} */
const shell = timed((w) => {
  ready(SHELL);
  const { S, F, hi: g, me, k } = w, tw = twin(w, me), p = foe(w, 110 * k), alone = p.el === me.el, ON = [80, 1180], DROP = 1240, HIT = 1960, END = 3080, one = once(), { ux, uy, e } = alone ? { ux: 0, uy: -1, e: 20 } : line(me, p); let n = 0;
  return { ms: END, begin() { tw.take(); if (!alone) bump(w, p, HIT, END - 80); }, step(t) {
    if (!tw.away) return; const on = seg(t, ON), lift = both(part(t, 980, 1130)) * (1 - inn(part(t, 1130, DROP), 2)), z = t > DROP ? ring(t - DROP, 110, 36) : 0, j = t > HIT ? ring(t - HIT, 60, 22) : 0, q = { x: -ux * 1.6 * j, y: -13 * k * lift - uy * 1.6 * j + 4 * k * hold(t, DROP, DROP + 60, END - 500, END), sx: 1 + .035 * z + .03 * lift, sy: 1 - .1 * z + .02 * lift }, al = 1 - part(t, END - 460, END - 40);
    shade(w, me.x, me.y, 13 * k * lift); tw.draw(g, q); wear(g, me, q, me.h * .2, SHELL, { ON: on, AL: al, H0: [me.w / 2 + me.h * .2 + ux * e, me.h * .7 + uy * e, t > HIT ? 1 - part(t, HIT, HIT + 420) : 0] });
    // щитки садятся не разом: каждый стук отдаётся
    if (on > 0 && on < 1 && Math.floor(on * 11) > n) { n = Math.floor(on * 11); for (let i = 3; i--;) F.spark(me.x + rnd(-.5, .5) * me.w, me.y + rnd(-.4, .4) * me.h, rnd(-90, 90), rnd(-120, 0), 'gold', { life: .3 }); }
    one('drop', t >= DROP, () => { dust(w, me.x, me.y + me.h * .55, me.w * .62, 24); shove(S, me, { push: 11, far: 230 * k, list: rest(w) }); }); one('hit', t >= HIT && !alone, () => { const x = me.x + ux * e, y = me.y + uy * e; spray(F, x, y, Math.atan2(uy, ux), 1.2, 38, 420 * k, 'steel'); dust(w, x, y, 24, 8); });
    one('home', t >= END - 30, () => tw.put(.2));
  } };
});

/** Мех рос снизу вверх, теперь уходит под плитку. @param {number} t @param {number} END */
const furOn = (t, END) => ({ GROW: out(part(t, 120, 940), 1.4) * (1 - .5 * inn(part(t, END - 560, END - 60), 1.5)), AL: 1 - both(part(t, END - 420, END - 40)) });
/** Чем пахнет каждый сосед: у следов разный цвет. */
const SMELL = ['heal', 'fog', 'sick', 'fey', 'dust', 'rad', 'snd'];
/** Что делает зверь: где плитка сейчас и что нарисовать под ней и над ней. @typedef {{END: number, begin?: () => void, pose: (t: number) => Pose & {wind?: number, up?: number}, under?: (t: number, q: Pose) => void, over?: (t: number, q: Pose) => void}} Beast */
/** @type {Record<string, (w: World) => Beast>} */
const BEAST = {
  beasthide(w) {
    const { S, me, k } = w, p = foe(w, 105 * k), STOMP = [1240, 1640], HIT = 2240, END = 3260, one = once(), alone = p.el === me.el;
    return { END, begin() { if (!alone) bump(w, p, HIT, END - 60); }, pose(t) { const big = hold(t, 300, 1000, END - 600, END - 80), up = STOMP.reduce((a, T) => a + both(part(t, T - 220, T - 90)) * (1 - inn(part(t, T - 90, T), 2)), 0), z = STOMP.reduce((a, T) => a + (t > T ? ring(t - T, 100, 36) : 0), 0), j = t > HIT ? ring(t - HIT, 70, 24) : 0; return { x: 2 * j, y: -15 * k * up, up: 15 * k * up, sx: 1 + .11 * big + .03 * z, sy: 1 + .17 * big - .1 * z, r: .6 * j }; },
      over(t) { STOMP.forEach((T, i) => one(i, t >= T, () => { dust(w, me.x, me.y + me.h * .6, me.w * .6, 20); shove(S, me, { push: 11 + 4 * i, far: 240 * k, list: rest(w) }); })); one('hit', t >= HIT, () => dust(w, me.x, me.y, me.w * .4, 8)); } };
  },
  longtooth(w) {
    const { F, hi: g, me, k } = w, p = foe(w, 105 * k), alone = p.el === me.el, { ux, uy, A, e, gap } = alone ? { ux: 0, uy: 1, A: Math.PI / 2, e: me.h / 2, gap: 40 } : line(me, p), HIT = 1500, SHAKE = [1720, 1980, 2240], OPEN = 2480, HOME = [2560, 2980], END = 3360, one = once(), LEN = 36 * k, wide = clamp((Math.abs(uy) > .7 ? me.w * .17 : me.h * .3), 11, 32), s0 = -Math.max(18 * k, LEN + 8 - gap), s1 = gap - LEN * .3;
    // клыки твёрдые: нарисованы один раз, дальше только едут и качаются вместе с плиткой
    const R = Math.hypot(e + LEN, wide + 20 * k) + 4; /** @type {HTMLCanvasElement | null} */ let fangs = null;
    const tusks = () => { const n = document.createElement('canvas'), c = /** @type {CanvasRenderingContext2D} */ (n.getContext('2d')); n.width = n.height = Math.ceil(R * 2 * fine()); c.scale(fine(), fine()); for (const s of [-1, 1]) { const l = rigid([[e - 7, s * wide], [e - 7 + LEN * .55, s * (wide + 5 * k)], [e - 7 + LEN, s * wide * .8]], A, R, R); horn(c, l[0], l[1], l[2], 7.5 * k, 1); } return n; };
    const run = (/** @type {number} */ t) => (t < HIT - 150 ? s0 * both(part(t, 1000, HIT - 190)) : mix(s0, s1, inn(part(t, HIT - 150, HIT), 1.8))) * (1 - both(seg(t, HOME))), tear = (/** @type {number} */ t) => SHAKE.reduce((a, T, i) => a + (i % 2 ? -1 : 1) * hump(t, T - 120, T + 130), 0);
    return { END, begin() { fangs = tusks(); if (!alone) go(w, p, HIT - 20, END, (t) => { const b = hold(t, HIT, HIT + 60, OPEN, OPEN + 220), s = tear(t); return { x: (ux * 7 * b - uy * 9 * s) * k, y: (uy * 7 * b + ux * 9 * s) * k, r: 6 * s, sx: 1 - .03 * b, sy: 1 - .06 * b }; }, 90); },
      pose(t) { const d = run(t), s = tear(t); return { x: ux * d - uy * 8 * k * s, y: uy * d + ux * 8 * k * s, r: 5 * s, sx: 1 + .05 * hump(t, 1000, HIT) }; },
      over(t, { x = 0, y = 0, r = 0 }) {
        const f = out(part(t, 560, 940), 2) * (1 - inn(part(t, HOME[1] - 160, HOME[1] + 160), 1.5)), gone = 1 - part(t, OPEN + 300, END - 60); if (t > HIT && !alone) scar(g, [-1, 1].map((s) => ({ k: 'hole', a: [p.x - ux * (line(me, p).D - e - gap - LEN * .7) - uy * s * wide * .8, p.y - uy * (line(me, p).D - e - gap - LEN * .7) + ux * s * wide * .8], r: 7 * k, d: 7 * gone })));
        if (f > .02) at(g, me.x + x, me.y + y, r * Math.PI / 180, 1, 1, () => { if (fangs) g.drawImage(fangs, -R - ux * LEN * (1 - f), -R - uy * LEN * (1 - f), R * 2, R * 2); });
        one('hit', t >= HIT, () => { spray(F, p.x - ux * p.w * .2, p.y - uy * p.h * .4, A, 1.4, 22, 340 * k, 'steel'); drops(F, p.x - ux * p.w * .2, p.y - uy * p.h * .4, 9, 220 * k, BLOOD); });
      } };
  },
  swiftstride(w) {
    const { hi: g, me, k, F } = w, l = cards(w).filter((p) => Math.hypot(p.x - me.x, p.y - me.y) > 60).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)), a = l[1] || l[0] || me, b = l.slice(2).sort((p, q) => Math.hypot(q.x - a.x, q.y - a.y) + Math.hypot(q.x - me.x, q.y - me.y) * -.3 - Math.hypot(p.x - a.x, p.y - a.y) + Math.hypot(p.x - me.x, p.y - me.y) * .3)[0] || a, V = [me, a, b, me], T = [[1080, 1380], [1640, 1960], [2220, 2560]], END = 3120, one = once();
    const where = (/** @type {number} */ t) => { let i = 0; while (i < 2 && t >= T[i + 1][0]) i++; const q = both(seg(t, T[i])); return { i, q, x: mix(V[i].x, V[i + 1].x, q) - me.x, y: mix(V[i].y, V[i + 1].y, q) - me.y, dir: Math.sign(V[i + 1].x - V[i].x) || 1 }; };
    return { END, begin() { for (const [i, p] of /** @type {[number, Tile][]} */ ([[0, a], [1, b]])) if (p.el !== me.el) go(w, p, T[i][1] - 30, T[i][1] + 700, (t) => { const c = hold(t, T[i][1] - 20, T[i][1] + 50, T[i + 1][0] - 10, T[i + 1][0] + 60), z = t > T[i + 1][0] ? ring(t - T[i + 1][0], 120, 44) : 0; return { y: 6 * k * c - 5 * k * z, sy: 1 - .1 * c + .06 * z, r: 2 * z }; }, 40); },
      pose(t) { const o = where(t), air = o.q > 0 && o.q < 1 ? Math.sin(o.q * Math.PI) : 0, c = T.reduce((s, ab) => s + hump(t, ab[0] - 230, ab[0] + 30), 0), land = T.reduce((s, ab) => s + (t > ab[1] ? ring(t - ab[1], 90, 40) : 0), 0); return { x: o.x, y: o.y - 30 * k * air + 5 * k * c, up: 30 * k * air, r: o.dir * (10 * Math.cos(o.q * Math.PI) * -air - 3 * c), sx: 1 + .13 * air + .03 * c + .02 * land, sy: 1 - .09 * air - .15 * c - .07 * land, wind: -o.dir * 1.1 * air }; },
      under(t) { const o = where(t); scar(g, [me, a, b].flatMap((p, i) => [-1, 1].map((s) => /** @type {import('./races2-kit.js').Mark} */ ({ k: 'foot', a: [p.x + s * 14 * k, p.y + 4], b: [V[i + 1].x + s * 14 * k, V[i + 1].y], r: 14 * k, d: 7 * part(t, T[i][0] - 20, T[i][0] + 30) * (1 - part(t, T[i][0] + 500, T[i][0] + 1000)) })))); T.forEach((ab, i) => one(i, t >= ab[0], () => dust(w, V[i].x, V[i].y + me.h * .3, me.w * .3, 9))); if (o.q > 0 && o.q < 1) for (let i = times(1); i--;) F.puff('dust', me.x + o.x + rnd(-.4, .4) * me.w, me.y + o.y + rnd(0, .4) * me.h, rnd(-30, 30), rnd(-20, 10), 4, rnd(8, 16) * k, .35, { a: .5 }); } };
  },
  wildhunt(w) {
    const { F, me, k, f, hi: g } = w, L = near(w, me, 7), p = L[Math.min(2, L.length - 1)] || me, END = 3420, SNIFF = [[980, 1240], [1340, 1600], [1700, 1980]], FOUND = 2060, SNEAK = [[2300, 2520], [2700, 2920]], one = once(), dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, sx = dx >= 0 ? 1 : -1;
    const shift = (/** @type {number} */ t) => (both(seg(t, SNEAK[0])) * -1 + both(seg(t, SNEAK[1])) * 2) * 17 * k * (1 - both(part(t, END - 340, END - 60)));
    return { END, begin() { if (p.el !== me.el) go(w, p, FOUND, END, (t) => { const m = shift(t); return { x: -dy / D * m + Math.sin(t / 15) * 1.2 * hold(t, FOUND + 60, FOUND + 160, END - 500, END - 200), y: dx / D * m, r: .16 * m, sx: .97, sy: .95 }; }, 110); },
      pose(t) { const low = hold(t, 700, 980, FOUND - 40, FOUND + 100), s = SNIFF.reduce((a, ab) => a + hump(t, ab[0], ab[1]), 0), lock = hold(t, FOUND, FOUND + 130, END - 480, END - 100), m = shift(t); return { x: dx / D * 13 * k * lock + sx * 3 * k * s, y: dy / D * 10 * k * lock + 6 * k * low, r: -sx * 3.4 * low + sx * (.2 * m + 4 * (lock - .5) * lock * 2), sx: 1 + .045 * s, sy: 1 - .09 * low + .1 * s }; },
      over(t) {
        // след каждого соседа тянется к нам дымкой; найденный светится до конца
        const s = SNIFF.reduce((a, ab) => a + hump(t, ab[0], ab[1]), 0); if (s > .15) for (const [i, n] of L.entries()) for (let j = times(.55 * s * Math.min(1.5, f)); j--;) { const u = rnd(0, 1), x = mix(n.x, me.x, u * .5) + rnd(-.4, .4) * n.w * (1 - u), y = mix(n.y, me.y, u * .5) + rnd(-.4, .4) * n.h * (1 - u), X = me.x - x, Y = me.y - y; F.puff(SMELL[i % 7], x, y, X * 1.8 - Y * .5, Y * 1.8 + X * .5, 5, rnd(9, 18) * k, rnd(.5, .8), { a: .5, drag: .9 }); }
        const lit = hold(t, FOUND, FOUND + 160, END - 460, END - 120); if (lit > 0 && p.el !== me.el) { const m = shift(t), X = p.x - dy / D * m, Y = p.y + dx / D * m; F.light(g, X, Y, p.w * .6, .24 * lit, '255, 170, 90'); for (let i = times(1.1 * lit); i--;) { const u = rnd(0, 1); F.dot('s', mix(X, me.x, u) + rnd(-7, 7), mix(Y, me.y, u) + rnd(-7, 7), (me.x - X) * .5, (me.y - Y) * .5, { ramp: [[.4, '#fff0d8'], [1, '#e8893c']], r: rnd(.7, 1.6), life: rnd(.35, .7), drag: .6, len: .012 }); } }
        one('found', t >= FOUND, () => dust(w, me.x, me.y + me.h * .4, me.w * .3, 6));
      } };
  },
};
/** @param {string} kind @returns {Way} */
const shift = (kind) => timed((w) => {
  ready(PELT, SCAR);
  const { hi: g, me, k } = w, tw = twin(w, me), B = BEAST[kind](w), f = FUR[kind], one = once(), LEN = f.LEN * clamp(k, .9, 1.2), fur = coat(me, LEN * 1.25);
  return { ms: B.END, begin() { tw.take(); press(w.S, me.el, .2); B.begin?.(); }, step(t) {
    if (!tw.away) return; const q = B.pose(t), wake = hump(t, 100, 900), r = (q.r || 0) + Math.sin(t / 26) * 1.1 * wake;
    if (q.up) shade(w, me.x + (q.x || 0), me.y + (q.y || 0) + q.up, q.up); B.under?.(t, q); tw.draw(g, { ...q, r }); fur(g, { ...q, r }, { LEN, WIND: (q.wind || 0) + .08 * Math.sin(t / 400), SPOT: f.SPOT, CA: f.CA, CB: f.CB, t: t / 1000, ...furOn(t, B.END) }, t); B.over?.(t, q); one('home', t >= B.END - 30, () => tw.put(.3));
  } };
});

/** @type {Way} */
const drain = timed((w) => {
  ready(SCAR, GEL);
  const { S, F, hi: g, me, k } = w, tw = twin(w, me), p = foe(w, 150 * k), alone = p.el === me.el, { ux, uy, gap, D, e } = alone ? { ux: 0, uy: -1, gap: 40, D: 90, e: 24 } : line(me, p), BITE = 480, GULP = [1240, 1700, 2160], END = 3060, one = once(), y0 = Math.min(11 * k, me.h * .2);
  const holes = /** @type {P[]} */ ([-1, 1].map((s) => [p.x - ux * (D - e - gap) * .45 - uy * s * 9 * k, p.y - uy * (D - e - gap) * .45 + ux * s * 9 * k])), gulp = (/** @type {number} */ t) => GULP.reduce((a, T) => a + hump(t, T, T + 300), 0);
  return { ms: END, begin() {
    tw.take(); if (alone) return; go(w, p, BITE - 40, END, (t) => { const b = t > BITE ? ring(t - BITE, 140, 44) : 0, d = GULP.reduce((a, T) => a + both(part(t, T - 120, T + 120)), 0) / 3 * (1 - both(part(t, END - 460, END - 40))), z = GULP.reduce((a, T) => a + hump(t, T - 160, T + 140), 0); return { x: -ux * 5 * k * z + ux * 4 * b, y: -uy * 5 * k * z + uy * 4 * b, r: 2.2 * b + Math.sin(t / 17) * .8 * d, sx: 1 - .07 * d, sy: 1 - .13 * d }; }, 110);
    S.move(p.el, [{ filter: 'none' }, { filter: 'grayscale(.9) brightness(1.12)', offset: .62 }, { filter: 'grayscale(.9) brightness(1.12)', offset: .8 }, { filter: 'none' }], { delay: 900, duration: END - 900 });
  }, step(t) {
    if (!tw.away) return; const lunge = inn(part(t, 300, BITE), 1.8) * (1 - both(part(t, BITE + 120, 900))), wind = hump(t, 60, 330), z = gulp(t), full = GULP.reduce((a, T) => a + both(part(t, T + 60, T + 320)), 0) / 3 * (1 - both(part(t, END - 380, END - 40))), q = { x: ux * ((gap + 6) * lunge - 9 * k * wind), y: uy * ((gap + 6) * lunge - 9 * k * wind), sx: 1 + .05 * full + .03 * z, sy: 1 + .07 * full + .07 * z };
    // две струи от проколов к нашей плитке: кровь идёт толчками
    const go0 = part(t, 700, GULP[0]), dry = part(t, GULP[2] + 60, GULP[2] + 420); if (t > BITE && !alone) scar(g, holes.map((a) => ({ k: 'hole', a, r: 7.5 * k, d: 7 * (1 - part(t, END - 500, END - 60)) })));
    if (go0 > 0 && dry < 1 && !alone) holes.forEach((a, i) => { const s = i ? 1 : -1, b = /** @type {P} */ ([me.x + ux * me.w * .2 - uy * s * y0, me.y + uy * me.h * .22 + ux * s * y0]), bow = s * 13 * k; gel(g, Array.from({ length: 18 }, (_, j) => { const u = mix(dry, go0, j / 17), h = Math.sin(u * Math.PI) * (bow + 3 * k * Math.sin(t / 130 + u * 8)), lump = Math.max(0, Math.sin(u * 9 - t / 62)) ** 3; return /** @type {[number, number, number]} */ ([mix(a[0], b[0], u) - uy * h, mix(a[1], b[1], u) + ux * h, Math.max((2.6 + 3.2 * lump) * k, Math.hypot(b[0] - a[0], b[1] - a[1]) * (go0 - dry) * .03)]); }), t + i * 400); });
    tw.draw(g, q); if (full > .01) { g.save(); g.globalCompositeOperation = 'lighter'; F.light(g, me.x, me.y, me.w * .7, .5 * full + .2 * z, '220, 40, 40'); g.restore(); }
    one('bite', t >= BITE, () => { drops(F, holes[0][0], holes[0][1], 12, 230 * k, BLOOD); shove(S, p, { push: 6, far: 120 * k, list: rest(w, p) }); }); GULP.forEach((T, i) => one(i, t >= T + 150, () => { drops(F, me.x + ux * me.w * .3, me.y + uy * me.h * .5, 4, 130 * k, BLOOD); shove(S, me, { push: 3 + 2 * i, far: 120 * k, list: rest(w, p) }); })); one('home', t >= END - 30, () => tw.put(.4));
  } };
});

/** @type {Way} */
const surge = timed((w) => {
  ready(VAT);
  const { S, F, hi: g, me, k } = w, tw = twin(w, me), BEAT = [860, 1400, 1940], END = 2980, one = once(), beat = (/** @type {number} */ t) => BEAT.reduce((a, T, i) => a + (.6 + .3 * i) * (hump(t, T, T + 170) + .5 * hump(t, T + 190, T + 340)), 0);
  return { ms: END, begin() { tw.take(); press(S, me.el, .2); }, step(t) {
    if (!tw.away) return; const lv = (.34 * both(part(t, 60, 700)) + BEAT.reduce((a, T) => a + .24 * out(part(t, T, T + 260), 2), 0)), b = beat(t), off = 1 - both(part(t, END - 480, END - 40)), q = { sx: 1 + .055 * b, sy: 1 + .12 * b };
    F.light(g, me.x, me.y, me.w * .75, (.16 * lv + .3 * b) * off, '210, 30, 36'); tw.draw(g, q); at(g, me.x, me.y, 0, q.sx, q.sy, () => put(g, VAT, -me.w / 2, -me.h / 2, me.w, me.h, fine(), { t: t / 1000, LV: Math.min(1.12, lv), KICK: Math.min(1, b), AL: off * .97 }));
    BEAT.forEach((T, i) => one(i, t >= T + 70, () => { shove(S, me, { push: 6 + 5 * i, far: (150 + 50 * i) * k, list: rest(w) }); drops(F, me.x + rnd(-.3, .3) * me.w, me.t, 4 + 4 * i, (130 + 60 * i) * k, BLOOD); })); one('home', t >= END - 30, () => tw.put(.3));
  } };
});

/** @type {Way} */
const warding = timed((w) => {
  ready(HIDE, LANCE);
  const { S, F, hi: g, me, view: v, k, f } = w, tw = twin(w, me), E = ELEM[CHROMA[w.opts?.kin] || 'fire'], HIT = 1440, OFF = 2380, END = 3240, one = once(), A = Math.atan2(me.y - v.y < 0 ? 1 : -1, me.x < v.x ? 1.1 : -1.1), [x0, y0] = beyond(w, me.x, me.y, A), D = Math.hypot(x0 - me.x, y0 - me.y), W = clamp(me.h * .42, 18, 30) * Math.min(1.15, k), ex = Math.cos(A) * Math.min(me.w / 2, me.h / 2 / Math.abs(Math.sin(A))), ey = Math.sin(A) * me.h / 2, e = Math.hypot(ex, ey), HB = me.h;
  return { ms: END, begin() { tw.take(); }, step(t) {
    if (!tw.away) return; const on = out(part(t, 80, 980), 1.2), q = hold(t, HIT, HIT + 80, OFF - 160, OFF), j = q * (1 + .4 * Math.sin(t / 23)), pose = { x: -Math.cos(A) * 6 * k * j, y: -Math.sin(A) * 6 * k * j, sx: 1 + .02 * Math.sin(t / 19) * q, sy: 1 - .03 * j }, flare = hold(t, HIT, HIT + 200, OFF, OFF + 500), al = 1 - part(t, END - 460, END - 40);
    // стихия летит из-за края и расшибается о чешую
    const head = part(t, HIT - 260, HIT), tail = part(t, OFF - 200, OFF + 60); if (head > 0 && tail < 1) at(g, x0, y0, A + Math.PI, 1, 1, () => put(g, LANCE, 0, -W * 2.6, D - e + 6, W * 5.2, 1, { HD: (D - e + W) * head, TL: (D - e + 40) * tail - 40, W, K: E.n, t: t / 1000, ...E.c, AL: 1 }));
    F.light(w.lo, me.x, me.y, me.w * .9, .4 * flare, E.rgb); tw.draw(g, pose); wear(g, me, pose, 6, HIDE, { ON: on, OFF: 0, H0: [me.w / 2 + 6 - Math.cos(A) * me.w / 2, HB / 2 + 6 - Math.sin(A) * HB / 2], HOT: .15 + .85 * flare, t: t / 1000, ...E.c, AL: al });
    if (q > .1) for (let i = times(4.2 * Math.sqrt(f)); i--;) { const s = Math.random() < .5 ? -1 : 1, a = A + s * rnd(1.1, 1.9), V = rnd(120, 430) * k, x = me.x + ex + rnd(-8, 8), y = me.y + ey; F.spark(x, y, Math.cos(a) * V, Math.sin(a) * V, E.spark, { life: rnd(.3, .6), fall: 260 }); if (i % 2) F.puff(E.puff, x, y, Math.cos(a) * V * .8, Math.sin(a) * V * .8, 6, rnd(16, 32) * k, rnd(.3, .55), { a: .66, add: E.n === 0 || E.n === 3 }); }
    one('hit', t >= HIT, () => shove(S, me, { push: 7, far: 150 * k, list: rest(w) })); one('home', t >= END - 30, () => tw.put(.3));
  } };
});

/** @type {Way} */
const gemFlight = timed((w) => {
  ready(GEMWING);
  const { S, F, lo, hi: g, me, view: v, k } = w, tw = twin(w, me), C = GEMS[w.opts?.kin] || GEMS.amethyst, W = clamp((v.w - me.w * .5) * .4, 96, 176 * k), RT = .7, need = W * RT - (me.t - v.t) + 26 * k, down = clamp(need, 0, 120 * k), x1 = clamp(me.x, v.l + W + 14, v.l + v.w - W - 14) - me.x, OPEN = [260, 1060], UP = [900, 1460], FOLD = [2540, 3020], END = 3400, one = once(), H = 24 * k;
  return { ms: END, begin() { tw.take(); }, step(t) {
    if (!tw.away) return; const mv = hold(t, 40, 420, FOLD[0] + 200, END - 60), op = both(seg(t, OPEN)) * (1 - both(seg(t, FOLD))), up = both(seg(t, UP)) * (1 - both(part(t, FOLD[0] + 120, END - 120))), beat = Math.sin((t - UP[0]) / 190), flap = op * (t > UP[0] ? .34 * beat * up : -.2 * hump(t, UP[0] - 300, UP[0])), bob = -Math.cos((t - UP[0]) / 190) * 3.4 * k * up, x = x1 * mv, y = down * mv - H * up + bob, r = 1.3 * Math.sin(t / 420) * up, al = Math.min(1, op * 5);
    shade(w, me.x + x, me.y + down * mv + 6, H * up + 2, 1 + .04 * up);
    // камень бросает на лист цветные зайчики
    if (op > .3) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) F.light(lo, me.x + x + s * (me.w * .3 + W * (.3 + .27 * i)), me.y + down * mv + (18 + 26 * i) * k + 6 * Math.sin(t / 260 + i), 26 * k, .3 * op * (.6 + .4 * Math.sin(t / 240 + i * 2 + s)), C.rgb);
    if (al > .01) for (const s of [-1, 1]) at(g, me.x + x + s * (me.w * .5 - W * .16), me.y + y - me.h * .1, r * Math.PI / 180, s, 1, () => put(g, GEMWING, 0, -W * RT, W, W, fine(), { t: t / 1000, OPEN: op, FLAP: flap, RT, AL: al, DK: C.DK, LT: C.LT }));
    tw.draw(g, { x, y, r, sx: 1 + .02 * op, sy: 1 + .03 * hump(t, UP[0] - 160, UP[0] + 200) });
    one('open', t >= OPEN[1] - 160, () => { for (const s of [-1, 1]) for (let i = 9; i--;) F.shard(me.x + x + s * (me.w * .5 + rnd(10, W * .7)), me.y + y - rnd(0, W * .5), s * rnd(10, 90), rnd(-60, 30), rnd(1.4, 3.4) * k, [`rgb(${C.LT.map((c) => Math.round(c * 255)).join()})`, `rgb(${C.DK.map((c) => Math.round(c * 255)).join()})`, '#ffffff']); });
    [UP[0] + 60, UP[0] + 1250].forEach((T, i) => one('w' + i, t >= T, () => shove(S, { ...me, x: me.x + x, y: me.y + y }, { push: 7, far: 170 * k, list: rest(w) }))); one('home', t >= END - 30, () => { tw.put(.3); dust(w, me.x, me.y + me.h * .4, me.w * .4, 6); });
  } };
});

/** @type {Record<string, [Way, number]>} */
const OWN = {
  'shell-defense': [shell, 3080], 'vampiric-bite-drain': [drain, 3060], 'vampiric-bite-power': [surge, 2980], 'chromatic-warding': [warding, 3240], 'gem-flight': [gemFlight, 3400],
};
/** Формы зверя: по книге Эберрона и по «Монстрам мультивселенной» сцена одна. @type {[string, number][]} */
const FORMS = [['beasthide', 3260], ['longtooth', 3360], ['swiftstride', 3120], ['wildhunt', 3420]];
for (const [id, ms] of FORMS) OWN[`${id}-shifting`] = OWN[`${id}-shifting-2022`] = [shift(id), ms];
export const BODY = OWN;
