// МЕЧИ (заход 4, порция 6.3): Язык пламени, меч жадности, Солнечный клинок двух видов, Танцующий меч, меч головоруб.
// Приёмы: items2-kit.js, вещи: items2-draw.js. Руки не видно: меч ведут вес, ножны и сама магия.
//
// СЦЕНАРИИ
//  зажечь клинок — из плитки встают ножны с мечом. Клинок тянут медленно, у устья летят искры, и всё, что вышло из ножен, уже горит. Вышел
//    весь: меч завис, пламя гудит. Взмах через плитку, за остриём остаётся огненный след, и клинок входит в плитку, она раскаляется.
//  зажечь клинок жадности — короткий меч стоит остриём вверх. От соседей к нему по одной скатываются монеты, каждая у гарды вспыхивает, и огонь
//    забирается по клинку на ступень выше. Пятая монета зажигает остриё, пламя встаёт столбом. Меч уходит в плитку.
//  найти драгоценности — меч висит на шнуре остриём вниз, как лоза. Качнулся, поискал и вдруг натянулся вбок, к чужой плитке: из-под неё
//    показался самоцвет. Отпустило, качнулся в другую сторону, там второй. Камни спрятались, шнур обмяк.
//  клинок света — встаёт пустая рукоять, без клинка. Пауза, щелчок, и вверх вырастает свет: он длиннее, чем надо, и садится на место.
//    От него у соседних плиток ложатся тени. Свет уходит в плитку вместе с рукоятью.
//  ярче или тусклее — клинок света лежит вдоль верха плитки. Три толчка силы: клинок толстеет, пятно света каждый раз захватывает новые плитки,
//    они светлеют. Потом клинок тонет в себя, и свет сужается обратно к плитке.
//  клинок света (Sunsword) — на рукояти собираются осколки старого хрустального клинка, каждый встаёт на своё место со звоном. Из трещин
//    просвечивает. Свет рвётся, осколки сгорают в нём, на рукояти стоит уже чистый свет.
//  ярче или тусклее (Sunsword) — светящийся клинок над плиткой, на него наползают ножны, и соседние плитки гаснут вместе с ним, осталась щель света у
//    гарды. Ножны отпускают, и свет снова раздаётся.
//  танец меча — меч выскакивает из плитки, делает два круга вокруг себя, плывёт к соседней плитке, замирает над ней и бьёт. Возвращается, повисает
//    на месте, покачиваясь, и садится остриём в плитку.
//  отсечь голову — над плиткой встаёт клинок, один взмах, такой быстрый, что видна только тонкая черта через соседнюю плитку. Ничего не
//    происходит. Пауза. Верх соседней плитки съезжает по черте и падает рядом. Потом возвращается на место.

import { press } from '../kit.js';
import { shades } from '../ways.js';
import { often, timed } from './circle1-draw.js';
import { fan, lift, thump } from './fighter-kit.js';
import { cards, go, hump, tone } from './spells3a-kit.js';
import { at, beam, blaze, both, clamp, coin, hilt, ink, inn, jewel, METAL, mix, out, part, pieces, poly, rnd, sheath, steel, sword, TAU } from './items2-draw.js';
import { around, beside, puffs, rim, shade, shiver, shocks, stay } from './items2-kit.js';
import { inout, once, rise, stand } from './artificer-kit.js';

/** @typedef {import('../ways.js').Way} Way */
/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {[number, number]} P */
/** Меч в своих осях: рукоять в (x, y), клинок смотрит вдоль a. @param {CanvasRenderingContext2D} g @param {number} x @param {number} y @param {number} a @param {number} L @param {number} b @param {() => void} [f] */
const hold = (g, x, y, a, L, b, f) => at(g, x, y, a, 1, 1, f || (() => sword(g, L, b)));
/** Клинок упёрся в плитку и ушёл в неё: рисуем только то, что над ней. @param {World} w @param {number} y @param {() => void} f */
const above = (w, y, f) => { const g = w.hi; g.save(); g.beginPath(); g.rect(0, 0, w.S.w, y); g.clip(); f(); g.restore(); };

/** @type {Way} */
export const flameTongue = timed((w) => {
  const { S, F, hi: g, lo, me, k } = w, dir = me.x > w.view.x ? -1 : 1, L = 96 * k, b = 5.6 * k, UP = [0, 280], PULL = [380, 1240], SHEATH = [1380, 1640], SWING = [1640, 1980], DIVE = [2300, 2560], END = 3060, do1 = once(), a0 = -.3, mx = -16 * k, my = -30 * k, X = (/** @type {number} */ x) => me.x + dir * x;
  const pull = (/** @type {number} */ t) => { const q = part(t, ...PULL); return q < .7 ? .34 * (q / .7) ** 1.3 : .34 + .66 * inn((q - .7) / .3, 1.5); };
  /** Где меч: рукоять и угол клинка. @param {number} t */
  const pose = (t) => { const s = pull(t) * L * 1.04, hx = mx + Math.cos(a0) * s, hy = my + Math.sin(a0) * s, q = both(part(t, ...SWING)), z = inn(part(t, ...DIVE), 2), f = both(part(t, SHEATH[0] - 60, SWING[0])); return { x: mix(mix(hx, 30 * k, f), 0, q), y: mix(mix(hy, -46 * k, f), -L - 12 * k - 8 * k * Math.sin(part(t, SWING[1], DIVE[0]) * Math.PI), q) + z * L, a: mix(a0 + Math.PI - .5 * f, TAU + Math.PI / 2, q) }; };
  return { ms: END, begin() { press(S, me.el, .4); go(w, me, 0, END, (t) => ({ y: 2.4 * k * stay(t, 0, 200, 1240, 1500) + 7 * k * shocks(t, [DIVE[1]], 100), x: dir * 2.4 * k * shiver(t, 26) * stay(t, PULL[0], PULL[0] + 90, 960, 1000) }), 90); tone(w, me, DIVE[1] - 60, END, 'brightness(1.5) saturate(1.6) sepia(.35)', .16, .3); }, step(t) {
    const p = pose(t), ca = Math.cos(p.a), sa = Math.sin(p.a), out1 = pull(t), T = /** @type {P} */ ([p.x + ca * L, p.y + sa * L]), H = /** @type {P} */ ([p.x + ca * b, p.y + sa * b]), lit = part(out1, .05, 1), z = part(t, ...DIVE), sh = inout(t, UP[0], UP[1], SHEATH[0], SHEATH[1]);
    const M = /** @type {P} */ ([mx, my]), end = out1 < 1 ? M : T, down = 1 - z, heat = lit * (1 - part(t, DIVE[1], DIVE[1] + 200)); if (heat > 0) { F.light(lo, X((H[0] + end[0]) / 2), me.y + (H[1] + end[1]) / 2, L * (.9 + .06 * Math.sin(t / 60)), .5 * heat, '255, 130, 40'); shades(w, X((H[0] + end[0]) / 2), me.y + (H[1] + end[1]) / 2, 9 * k * heat, .24 * heat * down, 220 * k); }
    above(w, z > 0 ? me.y + 2 : w.S.h, () => at(g, me.x, me.y, 0, dir, 1, () => {
      // за остриём тянется горящий след
      const tr = stay(t, SWING[0] + 40, SWING[0] + 120, SWING[1], SWING[1] + 220); if (tr > 0) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { const A = pose(Math.max(SWING[0], t - i * 15)), B = pose(Math.max(SWING[0], t - (i + 1) * 15)), q = (1 - i / 12) * tr, r = (/** @type {typeof A} */ o, /** @type {number} */ u) => /** @type {P} */ ([o.x + Math.cos(o.a) * L * u, o.y + Math.sin(o.a) * L * u]); for (const [u0, col, al] of /** @type {[number, string, number][]} */ ([[.45, '206, 58, 18', .26], [.7, '255, 140, 40', .4], [.9, '255, 232, 170', .6]])) { poly(g, [r(A, u0), r(A, 1.02), r(B, 1.02), r(B, u0)], true); g.fillStyle = `rgba(${col}, ${al * q})`; g.fill(); } } g.restore(); }
      const sheathed = () => { if (sh > 0) at(g, mx, my + 34 * k * (1 - sh), a0, 1, 1, () => { g.globalAlpha = Math.min(1, sh * 1.6); sheath(g, L * 1.06, b * 1.05, '#4a2320', METAL.brass); g.globalAlpha = 1; }); };
      if (t < UP[1] * .4 && sh < .4) { sheathed(); return; }
      g.save(); g.globalAlpha = Math.min(1, sh * 1.6 + (t > UP[1] ? 1 : 0)); hold(g, p.x, p.y + (t < UP[1] ? 34 * k * (1 - sh) : 0), p.a, L, b, () => sword(g, L, b, METAL.brass, '#5a1f1a', '#ff7a2c')); g.restore();
      if (lit > 0) { const h = 24 * k * (.5 + .5 * lit) * (1 + .25 * stay(t, 1240, 1320, 1500, 1640)), vert = Math.abs(sa); blaze(g, H, end, h * mix(1, .62, vert), t); if (vert > .5) at(g, p.x, p.y, p.a, 1, 1, () => { blaze(g, [b, 0], [L, 0], h * .46, t); blaze(g, [L, 0], [b, 0], -h * .46, t); g.save(); g.scale(1, -1); blaze(g, [b, 0], [L, 0], h * .46, t + 300); g.restore(); }); }
      sheathed();
    }));
    if (t > PULL[0] && t < PULL[1] && often(1.5)) fan(w, X(mx), me.y + my, -Math.PI / 2 + dir * .5, 1.1, 2, 260, 'fire'); if (lit > .3 && t < DIVE[1] && often(.8)) { const u = rnd(.2, 1); F.spark(X(mix(p.x, end[0], u)), me.y + mix(p.y, end[1], u), rnd(-30, 30), rnd(-120, -40), 'fire', { life: rnd(.4, .8), fall: -70 }); }
    do1('out', t >= PULL[1], () => { thump(w, me, 7, me); fan(w, X(mx), me.y + my, -Math.PI / 2, 2, 22, 300, 'fire'); }); do1('hit', t >= DIVE[1], () => { thump(w, me, 10); fan(w, me.x, me.y, -Math.PI / 2, 1.7, 30, 340, 'fire'); for (let i = 9; i--;) F.puff('fire', me.x + rnd(-40, 40) * k, me.y, rnd(-90, 90), rnd(-120, -20), 6 * k, rnd(14, 26) * k, rnd(.3, .6), { a: .8 }); });
  } };
});

/** @type {Way} */
export const greedFlame = timed((w) => {
  const { S, F, hi: g, lo, me, k } = w, N = 5, from = around(w, N), L = 74 * k, b = 5.4 * k, y = stand(w, L * 1.1), UP = [0, 340], STEP = 250, FIRST = 700, T = (/** @type {number} */ i) => FIRST + i * STEP, DOWN = [2380, 2680], END = 3040, do1 = once(), r = 8.5 * k, foot = y, H0 = 38 * k;
  const way = Array.from({ length: N }, (_, i) => { const p = from[i % Math.max(1, from.length)] || me, s = p.x < me.x || (Math.abs(p.x - me.x) < 20 && i % 2) ? -1 : 1; return { p, s, x: p.x + rnd(-.25, .25) * p.w, y: p.t + rnd(2, 10) }; });
  return { ms: END, begin() { press(S, me.el, .4); go(w, me, 0, END, (t) => ({ y: 2 * k * stay(t, 0, 300, DOWN[0], DOWN[1]) + 2.4 * k * shocks(t, way.map((_, i) => T(i)), 60) + 7 * k * shocks(t, [DOWN[1]], 90) }), 100); from.forEach((p, i) => go(w, p, Math.max(0, T(i) - 480), T(i) - 160, (t) => ({ y: -4 * k * hump(t, T(i) - 480, T(i) - 160), r: way[i].s * 1.2 * hump(t, T(i) - 480, T(i) - 160) }), 14)); tone(w, me, T(4), END, 'brightness(1.4) saturate(1.5) sepia(.3)', .2, .7); }, step(t) {
    const up = inout(t, UP[0], UP[1], DOWN[0], DOWN[1]), step = way.reduce((s, _, i) => s + out(part(t, T(i), T(i) + 160), 2.2), 0) / N, full = stay(t, T(4), T(4) + 220, DOWN[0] - 60, DOWN[1]), by = y - H0;
    if (step > 0) { F.light(lo, me.x, by - L * .4, L * (.6 + .7 * step), .5 * step * up, '255, 140, 46'); shades(w, me.x, by - L * .4, 9 * k * step, .2 * step * up, 200 * k); }
    rise(g, w, me.x, y, L * 1.5 + H0, up, () => { at(g, 0, -H0, -Math.PI / 2, 1, 1, () => sword(g, L, b, METAL.gold, '#3a1c3a', '#ffcf4a')); if (step > 0) { const h = L * step, z = (8 + 5 * full) * k * (1 + .1 * Math.sin(t / 50)); at(g, 0, -H0, -Math.PI / 2, 1, 1, () => { blaze(g, [b, 0], [h + b, 0], z, t); g.scale(1, -1); blaze(g, [b, 0], [h + b, 0], z, t + 400); }); blaze(g, [-9 * k, 2 * k - H0 - h], [9 * k, 2 * k - H0 - h], (15 + 26 * full) * k, t + 90); } });
    way.forEach((c, i) => { const q = part(t, T(i) - 420, T(i)); if (q <= 0 || q >= 1) return; const x = mix(c.x, me.x, both(q)), yy = mix(c.y, foot - r, inn(q, 1.2)) - Math.abs(Math.sin(q * Math.PI * 2)) * 24 * k * (1 - q * .6); shade(lo, x, foot, r, 3 * k, .4); at(g, x, yy, 0, 1, 1, () => coin(g, r, t / 70 + i, METAL.gold)); });
    way.forEach((c, i) => do1(i, t >= T(i), () => { fan(w, me.x, foot - r, -Math.PI / 2, 1.6, 9 + i * 3, 230, 'gold'); for (let j = 3; j--;) F.puff('fire', me.x, foot - r, rnd(-60, 60), rnd(-90, -10), 5 * k, rnd(10, 18) * k, .35, { a: .8 }); thump(w, me, 2 + i, me); })); if (step > .5 && t < DOWN[0] && often(.8)) F.spark(me.x + rnd(-8, 8), by - L * rnd(.4, 1) * step, rnd(-30, 30), rnd(-140, -50), 'fire', { life: rnd(.4, .8), fall: -60 });
    do1('in', t >= DOWN[1], () => { thump(w, me, 8); fan(w, me.x, me.y, -Math.PI / 2, 1.7, 20, 280, 'fire'); });
  } };
});

/** @type {Way} */
export const greedFind = timed((w) => {
  const { S, F, hi: g, lo, me, k } = w, L = 56 * k, b = 4.6 * k, D = [30, 460], A = [900, 1180, 1720, 1880], B = [1960, 2240, 2720, 2900], END = 3300, do1 = once(), C = 22 * k, py = me.t - 74 * k, near = around(w, 8).filter((p) => p.t > me.t - 4), left = near.find((p) => p.x < me.x - 20), right = near.find((p) => p.x > me.x + 20), low = near.filter((p) => p.t > me.t + me.h * .5), p1 = right || left || low[0] || me, p2 = (right && left) || low.find((p) => p.el !== p1.el) || low[0] || me, GEM = [['#ff9db0', '#c8234c', '#5c0b22'], ['#b8f3dc', '#1f9e78', '#0a3f34']];
  const aim = (/** @type {Tile} */ p) => clamp(Math.atan2(p.t - py, p.x - me.x) - Math.PI / 2, -1.05, 1.05), t1 = aim(p1), t2 = aim(p2) * (p2.x === me.x ? 1 : 1) || (t1 > 0 ? -.35 : .35), pullA = (/** @type {number} */ t) => stay(t, ...(/** @type {[number, number, number, number]} */ (A))), pullB = (/** @type {number} */ t) => stay(t, ...(/** @type {[number, number, number, number]} */ (B)));
  const th = (/** @type {number} */ t) => { const u = Math.max(0, t - D[1]); return .3 * Math.exp(-u / 900) * Math.sin(u / 118) * (1 - pullA(t)) * (1 - pullB(t)) + t1 * pullA(t) + t2 * pullB(t) + .014 * shiver(t, 40) * (pullA(t) + pullB(t)); };
  return { ms: END, begin() { press(S, me.el, .4); for (const [p, q] of /** @type {[Tile, (t: number) => number][]} */ ([[p1, pullA], [p2, pullB]])) if (p.el !== me.el) go(w, p, 860, END, (t) => ({ y: 5 * k * q(t), x: 1.2 * k * shiver(t, 30) * q(t) })); }, step(t) {
    const q = out(part(t, ...D), 2), off = inn(part(t, 2920, END - 20), 1.8), y0 = mix(-150 * k, py, q) - off * (py + 160 * k), a = th(t);
    [[p1, A, GEM[0]], [p2, B, GEM[1]]].forEach(([p, T, c], i) => { const P = /** @type {Tile} */ (p), Q = /** @type {number[]} */ (T), z = inout(t, Q[1] - 100, Q[1] + 160, Q[2], Q[3]), x = P.x + Math.sign(me.x - P.x || 1) * P.w * .16; if (z > 0) { F.light(lo, x, P.t - 6 * k, 58 * k, .4 * z, i ? '60, 220, 170' : '255, 80, 120'); rise(g, w, x, P.t + 5 * k, 36 * k, z, () => at(g, 0, -15 * k, .08 * Math.sin(t / 170), 1, 1, () => jewel(g, 14 * k, /** @type {string[]} */ (c)))); } do1('g' + i, t >= Q[1], () => { fan(w, x, P.t - 14 * k, -Math.PI / 2, 1.3, 12, 200, 'gold'); thump(w, P, 5, P, me); }); });
    // шнур от края листа, на нём меч
    const X = me.x + Math.sin(-a) * 0; g.lineCap = 'round'; const hx = me.x - Math.sin(a) * C, hy = y0 + Math.cos(a) * C; for (const [z, c] of /** @type {[number, string][]} */ ([[3.4, '#241826'], [2, '#b98f5a']])) { g.beginPath(); g.moveTo(me.x, -20); g.lineTo(X, y0); g.lineTo(hx, hy); g.strokeStyle = c; g.lineWidth = z * k; g.stroke(); }
    const e = C + 7.6 * b, sx = me.x - Math.sin(a) * e, sy = y0 + Math.cos(a) * e; shade(lo, me.x - Math.sin(a) * (e + L * .5), me.t + 6 * k, 9 * k, 5 * k, .5 * q * (1 - off)); hold(g, sx, sy, Math.PI / 2 + a, L, b, () => sword(g, L, b, METAL.gold, '#3a1c3a', '#ffcf4a'));
    const pull = Math.max(pullA(t), pullB(t)); if (pull > .6 && often(.5)) F.spark(sx - Math.sin(a) * L, sy + Math.cos(a) * L, -Math.sin(a) * 120 + rnd(-20, 20), Math.cos(a) * 120, 'gold', { life: rnd(.2, .45) });
  } };
});

// ── СОЛНЕЧНЫЙ КЛИНОК ──

/** Плитки светлеют от близкого клинка, каждая по расстоянию. @param {World} w @param {number} T0 @param {number} T1 @param {number} R @param {number} [a] @param {number} [b] */
const daylight = (w, T0, T1, R, a = .16, b = .74) => { for (const p of cards(w)) { const d = Math.hypot(p.x - w.me.x, p.y - w.me.y); if (d < R) tone(w, p, T0, T1, `brightness(${(1 + .4 * (1 - d / R)).toFixed(2)}) sepia(${(.3 * (1 - d / R)).toFixed(2)})`, a, b); } };

/** @type {Way} */
export const sunOn = timed((w) => {
  const { S, F, hi: g, lo, me, k } = w, L = 104 * k, b = 5 * k, y = stand(w, L * .86), UP = [0, 340], CLICK = 860, DOWN = [2420, 2700], END = 3060, do1 = once(), h = 40 * k, grow = (/** @type {number} */ t) => { const u = part(t, CLICK + 30, CLICK + 620); return u <= 0 ? 0 : 1 - Math.exp(-6 * u) * Math.cos(u * 10); };
  return { ms: END, begin() { press(S, me.el, .4); go(w, me, 0, END, (t) => ({ y: 2 * k * stay(t, 0, 300, DOWN[0], DOWN[1]) + 5 * k * shocks(t, [CLICK, DOWN[1]], 90) }), 80); daylight(w, CLICK, DOWN[1], 260 * k); tone(w, me, CLICK, END, 'brightness(1.4) sepia(.3)', .2, .8); }, step(t) {
    const q = grow(t), up = inout(t, UP[0], UP[1], DOWN[0], DOWN[1]), e = Math.min(1, q) * up; if (e > 0) { F.light(lo, me.x, y - h - L * .5 * q, L * 1.5, .5 * e, '255, 214, 120'); shades(w, me.x, y - h - L * .3, 15 * k * e, .34 * e, 300 * k); }
    rise(g, w, me.x, y, L + h + 20 * k, up, () => { if (q > 0) at(g, 0, -h, -Math.PI / 2, 1, 1, () => beam(g, L * q, b * (1 + .5 * shocks(t, [CLICK + 60], 160)), t)); at(g, 0, -h, -Math.PI / 2, 1, 1, () => { hilt(g, b * 1.1, METAL.gold, '#f0e2bd', '#ffe9a0'); if (q <= 0) { g.beginPath(); g.ellipse(b * .3, 0, b * .28, b * .8, 0, 0, TAU); g.fillStyle = '#1a120c'; g.fill(); } }); });
    do1('click', t >= CLICK, () => { thump(w, me, 8, me); fan(w, me.x, y - h - 4 * k, -Math.PI / 2, .7, 26, 420, 'gold'); }); if (e > .6 && often(.5)) F.spark(me.x + rnd(-6, 6) * k, y - h - rnd(0, 1) * L, rnd(-24, 24), rnd(-40, -5), 'gold', { life: rnd(.4, .9), fall: -20 }); do1('in', t >= DOWN[1], () => { thump(w, me, 6); fan(w, me.x, me.y, -Math.PI / 2, 2.6, 18, 240, 'gold'); });
  } };
});

/** @type {Way} */
export const sunDim = timed((w) => {
  const { S, F, hi: g, lo, me, k } = w, dir = me.x > w.view.x ? -1 : 1, L = me.w * .92, b = 4.4 * k, UP = [0, 320], ON = [320, 520], P3 = [760, 1080, 1400], DIM = [2060, 2600], OFF = [2700, 2940], END = 3060, do1 = once(), x0 = me.x - dir * me.w * .42, y = me.t - 7 * k, F1 = Math.max(w.view.w, w.view.h) * .5;
  const pow = (/** @type {number} */ t) => P3.reduce((s, T) => s + out(part(t, T, T + 170), 2.4), 0) / 3, R = (/** @type {number} */ t) => mix(56 * k, Math.min(290 * k, F1), pow(t)) * (1 - .86 * both(part(t, ...DIM)));
  return { ms: END, begin() { press(S, me.el, .4); go(w, me, 0, END, (t) => ({ y: 3 * k * stay(t, 60, 300, OFF[0], OFF[1]) + 3 * k * shocks(t, P3, 80) }), 80); for (const p of cards(w)) { const d = Math.hypot(p.x - me.x, p.y - me.y), i = P3.findIndex((_, j) => d < mix(56 * k, Math.min(290 * k, F1), (j + 1) / 3)); if (i < 0) continue; const u = 1 - d / (320 * k); tone(w, p, P3[i], DIM[1] - i * 130, `brightness(${(1.12 + .4 * Math.max(0, u)).toFixed(2)}) sepia(.22)`, .1, .7); } tone(w, me, ON[0], END, 'brightness(1.3) sepia(.25)', .15, .8); }, step(t) {
    const up = stay(t, UP[0], UP[1], OFF[0], OFF[1]), on = both(part(t, ...ON)) * up, r = R(t), dim = both(part(t, ...DIM)); if (on > 0) { F.light(lo, me.x, y, r, .55 * on, '255, 214, 120'); }
    if (up > 0) at(g, x0, y - 26 * k * (1 - up), 0, dir, 1, () => { g.save(); g.globalAlpha = up; beam(g, L * on, b * (.7 + 1 * pow(t)) * (1 - .62 * dim) * (1 + .35 * shocks(t, P3, 90)), t); hilt(g, b * 1.15, METAL.gold, '#f0e2bd', '#ffe9a0'); g.restore(); });
    P3.forEach((T, i) => do1(i, t >= T, () => { thump(w, me, 4 + i * 3); for (let j = 14 + i * 6; j--;) { const a = rnd(0, TAU); F.spark(x0 + dir * rnd(0, L), y, Math.cos(a) * rnd(60, 260), Math.sin(a) * rnd(60, 260), 'gold', { life: rnd(.3, .6) }); } })); do1('off', t >= OFF[1], () => press(S, me.el, .2));
  } };
});

/** @type {Way} */
export const shardSword = timed((w) => {
  const { S, F, hi: g, lo, me, k } = w, L = 98 * k, b = 6 * k, y = stand(w, L * .86), h = 42 * k, list = pieces(L, b, 5), near = around(w, 8), UP = [0, 320], GLOW = [1240, 1760], BURST = 1780, DOWN = [2540, 2820], END = 3140, do1 = once(), X = me.x, Y = y - h;
  const it = list.map((P0, i) => { const m = P0.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0]), p = near[i % Math.max(1, near.length)] || me; return { P0, m, x: p.x + rnd(-.36, .36) * p.w, y: p.y + rnd(-.3, .3) * p.h, a: rnd(-3, 3), T: 420 + i * 78 }; });
  return { ms: END, begin() { press(S, me.el, .4); go(w, me, 0, END, (t) => ({ y: 2 * k * stay(t, 0, 300, DOWN[0], DOWN[1]) + .9 * k * shocks(t, it.map((s) => s.T + 330), 50, 18) + 6 * k * shocks(t, [BURST, DOWN[1]], 100) }), 100); daylight(w, GLOW[0], DOWN[1], 270 * k, .36, .8); tone(w, me, GLOW[0], END, 'brightness(1.45) sepia(.25)', .3, .8); }, step(t) {
    const up = inout(t, UP[0], UP[1], DOWN[0], DOWN[1]), q = part(t, ...GLOW), hot = t >= BURST, e = (hot ? 1 : q * .55) * up; if (e > 0) { F.light(lo, X, Y - L * .5, L * (hot ? 1.5 : .9), .5 * e, '255, 222, 140'); shades(w, X, Y - L * .3, 15 * k * e, .32 * e, 300 * k); }
    rise(g, w, X, y, L + h + 20 * k, up, () => at(g, 0, -h, -Math.PI / 2, 1, 1, () => { if (hot || q > 0) beam(g, L * (hot ? 1 + .12 * shocks(t, [BURST], 120) : .98), b * (hot ? 1 + .7 * Math.exp(-(t - BURST) / 130) : .3 + .5 * q), t, ['255, 190, 90', '255, 236, 170', '255, 255, 250']); hilt(g, b, METAL.silver, '#5a6a86', '#bfe6ff'); }));
    for (const s of it) { if (hot) break; const z = part(t, s.T - 200, s.T + 330), a = part(t, s.T - 420, s.T - 200); if (a <= 0) continue; const u = both(z), R = -Math.PI / 2, tx = X + Math.cos(R) * s.m[0] - Math.sin(R) * s.m[1], ty = Y + Math.sin(R) * s.m[0] + Math.cos(R) * s.m[1], x = mix(s.x, tx, u), yy = mix(s.y, ty, u) - Math.sin(z * Math.PI) * 34 * k, sp = 1 + .7 * (1 - u); at(g, x, yy, mix(s.a, R, u), sp, sp, () => { g.globalAlpha = a; poly(g, s.P0.map(([px, py]) => /** @type {P} */ ([(px - s.m[0]) * .95, (py - s.m[1]) * .95])), true); const l = g.createLinearGradient(0, -b, 0, b); l.addColorStop(0, `rgba(240, 252, 255, ${.95 - .5 * q})`); l.addColorStop(.5, `rgba(150, 196, 226, ${.85 - .5 * q})`); l.addColorStop(1, `rgba(74, 110, 150, ${.9 - .5 * q})`); ink(g, l, 1.3, q > .3 ? '#ffe9a8' : '#22384f'); g.globalAlpha = 1; }); do1(it.indexOf(s), z >= 1, () => fan(w, tx, ty, rnd(0, TAU), 1.6, 4, 150, 'ice')); }
    do1('burst', hot, () => { thump(w, me, 12, me); for (const s of it) for (let j = 5; j--;) F.shard(X + rnd(-5, 5) * k, Y - s.m[0], rnd(-280, 280), rnd(-200, 60), rnd(1.4, 4) * k, ['#fffbe2', '#ffd36a', '']); for (let i = 26; i--;) F.spark(X, Y - rnd(0, L), rnd(-260, 260), rnd(-160, 60), 'gold', { life: rnd(.3, .7) }); }); do1('in', t >= DOWN[1], () => { thump(w, me, 6); fan(w, me.x, me.y, -Math.PI / 2, 2.6, 16, 240, 'gold'); });
  } };
});

/** @type {Way} */
export const sheathLight = timed((w) => {
  const { S, F, hi: g, lo, me, k } = w, dir = me.x > w.view.x ? -1 : 1, L = 112 * k, b = 5 * k, UP = [0, 340], IN = [620, 1180], OUT = [1720, 2220], OFF = [2700, 2960], END = 3080, do1 = once(), x0 = me.x - dir * L * .42, y = Math.max(w.view.t + 26 * k, me.t - 22 * k), cover = (/** @type {number} */ t) => ratch(part(t, ...IN)) * (1 - both(part(t, ...OUT))), ratch = (/** @type {number} */ q) => { const n = Math.min(2, Math.floor(q * 3)), u = q * 3 - n; return q >= 1 ? 1 : (n + out(u, 2.6)) / 3; };
  return { ms: END, begin() { press(S, me.el, .4); go(w, me, 0, END, (t) => ({ y: 2.6 * k * stay(t, 60, 300, OFF[0], OFF[1]), r: dir * .8 * cover(t) }), 60); for (const p of cards(w)) { const d = Math.hypot(p.x - me.x, p.y - me.y); if (d > 280 * k) continue; const a = 1 + .42 * (1 - d / (280 * k)), f = (/** @type {number} */ v) => ({ filter: `brightness(${(1 + (a - 1) * v).toFixed(3)}) sepia(${(.26 * v).toFixed(3)})` }), n = 30; w.S.move(p.el, [{ filter: 'none' }, ...Array.from({ length: n - 1 }, (_, i) => { const t = (i + 1) / n * END; return f(stay(t, 200, 460, OFF[0], OFF[1]) * (1 - .94 * cover(t))); }), { filter: 'none' }], { delay: 0, duration: END, easing: 'linear' }); } }, step(t) {
    const up = stay(t, UP[0], UP[1], OFF[0], OFF[1]), c = cover(t), open = L * (1 - .88 * c), e = up * (1 - c * .9), slide = t < IN[0] ? 1 - both(part(t, IN[0] - 260, IN[0])) : both(part(t, OUT[1] - 60, OUT[1] + 260)); F.light(lo, x0 + dir * open * .5, y, mix(64 * k, 250 * k, 1 - c), .52 * up * mix(.5, 1, 1 - c), '255, 218, 130'); shades(w, x0 + dir * open * .5, y, 15 * k * e, .32 * e, 280 * k);
    if (up > 0) at(g, x0, y - 30 * k * (1 - up), 0, dir, 1, () => { g.globalAlpha = up; g.save(); g.beginPath(); g.rect(-60 * k, -80 * k, 60 * k + open + 6 * k + (c > 0 ? 0 : 60 * k), 160 * k); g.clip(); beam(g, L, b, t, ['255, 190, 90', '255, 236, 170', '255, 255, 250']); g.restore(); hilt(g, b * 1.1, METAL.silver, '#5a6a86', '#bfe6ff'); const m = open + slide * 70 * k; g.globalAlpha = up * (1 - slide); if (slide < 1) at(g, m, 0, Math.PI, 1, 1, () => sheath(g, L * 1.02, b * 1.15, '#2b3550', METAL.silver)); g.globalAlpha = 1; if (c > .02 && slide < 1) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255, 244, 200, ${.8 * up})`; g.beginPath(); g.ellipse(m, 0, 2.4 * k, 9 * k, 0, 0, TAU); g.fill(); g.restore(); } });
    for (let i = 0; i < 3; i++) do1(i, t >= IN[0] + (i + .3) * (IN[1] - IN[0]) / 3, () => { thump(w, me, 3); fan(w, x0 + dir * open, y, -Math.PI / 2, 2.6, 7, 190, 'gold'); }); do1('open', t >= OUT[1] - 120, () => { thump(w, me, 7); fan(w, x0 + dir * L, y, dir > 0 ? 0 : Math.PI, 1, 18, 320, 'gold'); });
  } };
});

// ── ТАНЦУЮЩИЙ МЕЧ, ГОЛОВОРУБ ──

/** @type {Way} */
export const danceSword = timed((w) => {
  const { S, F, hi: g, lo, me, k } = w, p = beside(w), self = p.el === me.el, L = 78 * k, b = 5.4 * k, UP = [0, 320], SPIN = [420, 1160], FLY = [1180, 1520], RAISE = [1520, 1700], STAB = [1700, 1800], PULL = [1960, 2160], BACK = [2160, 2560], SIT = [2760, 2940], END = 3100, do1 = once(), hx = me.x, hy = Math.max(w.view.t + L * .75, me.t - 44 * k), tx = self ? me.x + 20 * k : p.x + Math.sign(me.x - p.x) * p.w * .12, side = Math.sign(tx - hx) || 1, ty = self ? me.t : p.y;
  /** Середина меча и куда смотрит остриё. @param {number} t */
  const pose = (t) => { const u = both(part(t, ...UP)), s = part(t, ...SPIN), f = both(part(t, ...FLY)), r = both(part(t, ...RAISE)), z = inn(part(t, ...STAB), 2.4), o = both(part(t, ...PULL)), c = both(part(t, ...BACK)), d = inn(part(t, ...SIT), 1.8), bob = 4 * k * Math.sin(t / 170); let x = hx + Math.sin(s * TAU) * 26 * k * side, y = mix(me.y + L * .5, hy, u) - Math.sin(s * TAU * 2) * 9 * k, a = -Math.PI / 2 + side * both(s) * TAU * 2 + side * (Math.PI) * f; const up = ty - L * .5 - 34 * k; x = mix(x, tx, f) - side * 14 * k * r * (1 - z); y = mix(y, up, f) - 12 * k * r * (1 - z) + (L * .5 + 34 * k) * .72 * z * (1 - o); x = mix(x, hx, c); y = mix(y, hy, c) - Math.sin(c * Math.PI) * 20 * k + bob * stay(t, UP[1], UP[1] + 60, SPIN[0], SPIN[0] + 60) + bob * stay(t, BACK[1] - 60, BACK[1], SIT[0], SIT[0] + 60) + d * (me.y - hy + L * .5); return { x, y, a: a + .16 * side * r * (1 - z) }; };
  return { ms: END, begin() { press(S, me.el, .4); go(w, me, 0, END, (t) => ({ y: 2 * k * hump(t, 0, 300) + 6 * k * shocks(t, [SIT[1]], 90) }), 60); if (!self) go(w, p, STAB[1] - 20, BACK[0] + 340, (t) => ({ y: 8 * k * shocks(t, [STAB[1]], 120, 34) + 3 * k * stay(t, STAB[1], STAB[1] + 60, PULL[0], PULL[1]) - 4 * k * hump(t, PULL[0], PULL[1]), r: side * 2.4 * shocks(t, [STAB[1]], 120, 34), sy: 1 - .06 * shocks(t, [STAB[1]], 100, 34) }), 50); }, step(t) {
    const q = pose(t), into = t > STAB[0] && t < PULL[1] ? ty : t > SIT[0] || t < UP[1] ? me.y + 2 : S.h, tr = stay(t, SPIN[0], SPIN[0] + 90, SPIN[1] - 40, SPIN[1] + 90) + stay(t, STAB[0], STAB[0] + 20, STAB[1], STAB[1] + 90);
    if (t < SIT[1]) { shade(lo, q.x, (t < FLY[0] || t > BACK[0] ? me.y : p.y), 12 * k, 8 * k, .5); above(w, into, () => { if (tr > 0) { g.save(); g.lineCap = 'round'; for (let i = 0; i < 14; i++) { const A = pose(t - i * 13), B = pose(t - i * 13 - 13), al = (1 - i / 14) ** 1.4 * tr, tip = (/** @type {typeof A} */ o, /** @type {number} */ u) => /** @type {P} */ ([o.x + Math.cos(o.a) * L * u, o.y + Math.sin(o.a) * L * u]); poly(g, [tip(A, .5), tip(A, .12), tip(B, .12), tip(B, .5)], true); g.fillStyle = `rgba(196, 220, 255, ${.3 * al})`; g.fill(); g.beginPath(); g.moveTo(...tip(A, .5)); g.lineTo(...tip(B, .5)); g.strokeStyle = `rgba(246, 251, 255, ${.8 * al})`; g.lineWidth = 2.2 * k * (1 - i / 16); g.stroke(); } g.restore(); }
      hold(g, q.x - Math.cos(q.a) * L * .5, q.y - Math.sin(q.a) * L * .5, q.a, L, b, () => sword(g, L, b, METAL.silver, '#27405e', '#8fd0ff')); }); }
    do1('out', t >= 60, () => fan(w, me.x, me.y, -Math.PI / 2, .9, 10, 220)); do1('stab', t >= STAB[1], () => { thump(w, self ? me : p, 11, p); fan(w, tx, ty, -Math.PI / 2, 1.3, 20, 320); puffs(w, tx, ty, -Math.PI / 2, 1.5, 6, 120, 13); }); do1('sit', t >= SIT[1], () => { thump(w, me, 6); fan(w, me.x, me.y, -Math.PI / 2, 1.2, 12, 240); }); if (t > BACK[1] - 100 && t < SIT[0] && often(.3)) F.spark(q.x + rnd(-6, 6), q.y + rnd(-30, 30), rnd(-14, 14), rnd(-20, 20), 'steel', { life: .4, fall: 0 });
  } };
});

/** @type {Way} */
export const vorpalCut = timed((w) => {
  const { S, F, hi: g, lo, me, k } = w, p = beside(w), up = lift(w, p), side = p.x >= me.x ? 1 : -1, L = 104 * k, b = 7 * k, UP = [0, 360], CUT = [620, 700], SLIDE = [1240, 1800], BACK = [2380, 2780], END = 2960, do1 = once(), x0 = me.x, y0 = Math.max(w.view.t + L + 8 * k, me.y - 4 * k), W = p.w / 2, H = p.h / 2, A = /** @type {P} */ ([-W - 3, H * .5 * 1]), B = /** @type {P} */ ([W + 3, -H * .46]), n = side > 0 ? 1 : -1;
  /** Линия среза в осях плитки, высоким концом от героя. */ const cut = /** @type {[P, P]} */ (n > 0 ? [A, B] : [[-W - 3, -H * .46], [W + 3, H * .5]]), low = n > 0 ? cut[0] : cut[1], high = n > 0 ? cut[1] : cut[0], ux = (low[0] - high[0]) / Math.hypot(low[0] - high[0], low[1] - high[1]), uy = (low[1] - high[1]) / Math.hypot(low[0] - high[0], low[1] - high[1]);
  const ang = (/** @type {number} */ t) => { const wind = both(part(t, UP[1], CUT[0])), q = both(part(t, ...CUT)); return -Math.PI / 2 - n * .75 * wind + n * 2.5 * q; };
  const top = (/** @type {CanvasRenderingContext2D} */ c) => { c.beginPath(); c.moveTo(...cut[0]); c.lineTo(...cut[1]); c.lineTo(W + 4, -H - 4); c.lineTo(-W - 4, -H - 4); c.closePath(); c.clip(); }, base = (/** @type {CanvasRenderingContext2D} */ c) => { c.beginPath(); c.moveTo(...cut[0]); c.lineTo(...cut[1]); c.lineTo(W + 4, H + 4); c.lineTo(-W - 4, H + 4); c.closePath(); c.clip(); };
  return { ms: END, begin() { press(S, me.el, .4); go(w, me, 0, 1500, (t) => ({ x: n * 5 * k * shocks(t, [CUT[1]], 110, 40), y: 2 * k * stay(t, 0, 200, 900, 1200) }), 50); }, step(t) {
    do1('up', t >= CUT[0] - 20, () => up.up()); const s = part(t, ...SLIDE), c = both(part(t, ...BACK)), sl = inn(Math.min(1, s / .62), 1.9), fall = inn(part(s, .5, 1), 1.7), D = W * 1.05 * sl, z = 1 - c;
    if (!up.off && up.img) { const im = up.img.own, drop = 30 * k * fall, dx = ux * D * z, dy = (uy * D + drop) * z, r = -n * .3 * fall * z; at(g, p.x, p.y, 0, 1, 1, () => { g.save(); base(g); g.drawImage(im, -W, -H, p.w, p.h); g.restore(); if (z > 0 && s > 0) { g.beginPath(); g.moveTo(...cut[0]); g.lineTo(...cut[1]); g.strokeStyle = `rgba(236, 226, 255, ${.8 * Math.min(1, s * 5) * z})`; g.lineWidth = 1.6 * k; g.stroke(); } if (fall > 0) shade(lo, p.x + dx, p.y + dy, W * .7, H * .4, .4 * z); at(g, dx, dy - 6 * k * Math.sin(c * Math.PI), r, 1, 1, () => { g.save(); top(g); g.drawImage(im, -W, -H, p.w, p.h); g.restore(); if (z > 0 && s > 0) { g.beginPath(); g.moveTo(...cut[0]); g.lineTo(...cut[1]); g.strokeStyle = `rgba(236, 226, 255, ${.8 * Math.min(1, s * 5) * z})`; g.lineWidth = 1.6 * k; g.stroke(); } }); }); }
    // черта: тоньше волоса, вспыхнула вдоль клинка и осталась еле видной
    const e = part(t, CUT[0] + 20, CUT[1] + 40), al = e * (1 - part(t, CUT[1] + 60, CUT[1] + 420)) + .4 * e * (1 - part(t, SLIDE[0], SLIDE[0] + 120)); if (al > 0) { const from = n > 0 ? cut[0] : cut[1], to = n > 0 ? cut[1] : cut[0], x1 = p.x + mix(from[0] - n * 16 * k, to[0] + n * 34 * k, e), y1 = p.y + mix(from[1] + 5 * k, to[1] - 12 * k, e); g.lineCap = 'round'; for (const [q, col] of /** @type {[number, string][]} */ ([[4, `rgba(170, 200, 255, ${.4 * al})`], [1.3, `rgba(255, 255, 255, ${al})`]])) { g.beginPath(); g.moveTo(p.x + from[0] - n * 16 * k, p.y + from[1] + 5 * k); g.lineTo(x1, y1); g.strokeStyle = q > 2 && t > CUT[1] + 300 ? 'transparent' : col; g.lineWidth = q * k; g.stroke(); } }
    const u = inout(t, UP[0], UP[1], 960, 1220), a = ang(t), sm = stay(t, CUT[0], CUT[0] + 16, CUT[1], CUT[1] + 130); if (sm > 0) { for (let i = 0; i < 10; i++) { const a1 = ang(t - i * 8), a2 = ang(t - i * 8 - 8); g.beginPath(); g.arc(x0, y0, L, a1, a2, a1 > a2); g.arc(x0, y0, L * .4, a2, a1, a2 > a1); g.closePath(); g.fillStyle = `rgba(214, 228, 255, ${.4 * sm * (1 - i / 10)})`; g.fill(); } }
    if (u > 0) { g.save(); g.globalAlpha = Math.min(1, u * 2); if (t < UP[1]) { g.beginPath(); g.rect(0, 0, S.w, me.y + 2); g.clip(); } hold(g, x0 + n * 0, y0 + (1 - u) * L * (t < UP[1] ? 1 : .2), a, L, b, () => { steel(g, L, b); hilt(g, b, METAL.iron, '#4c1420', '#e0344e'); }); g.restore(); }
    do1('cut', t >= CUT[1], () => { for (let i = 10; i--;) { const v = rnd(0, 1); F.spark(p.x + mix(cut[0][0], cut[1][0], v), p.y + mix(cut[0][1], cut[1][1], v), n * rnd(60, 260), rnd(-60, 20), 'steel', { life: rnd(.15, .4) }); } }); do1('fall', t >= SLIDE[1], () => { thump(w, p, 9, p); puffs(w, p.x + ux * W, p.y + H + 14 * k, -Math.PI / 2, 1.6, 9, 140, 14); }); do1('home', t >= BACK[1], () => { up.down(.4); thump(w, p, 5, p); for (let i = 8; i--;) { const [x, y] = rim(p, rnd(0, 1)); F.spark(x, y, rnd(-60, 60), rnd(-60, 20), 'steel', { life: .3 }); } });
  } };
});

/** @type {Record<string, [Way, number]>} */
export const WAYS = {
  'flame-tongue-m1': [flameTongue, 3060], 'flame-tongue-shortsword-of-greed-m1': [greedFlame, 3040], 'flame-tongue-shortsword-of-greed-v1': [greedFind, 3300],
  'sun-blade-k1': [sunOn, 3060], 'sun-blade-k2': [sunDim, 3060], 'sunsword-v1': [shardSword, 3140], 'sunsword-v2': [sheathLight, 3080], 'dancing-sword-l1': [danceSword, 3100], 'vorpal-sword-k1': [vorpalCut, 2960],
};
