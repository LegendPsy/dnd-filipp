// ЧАСТЬ «ЗАКЛИНАНИЯ 2 КРУГА, ВТОРАЯ ТРЕТЬ». Здесь то, что случается с листом и соседями, и общий список части; что герой делает
// с собой и своими руками — spells2b-self.js. Рисунки вещей и зверей — spells2b-draw.js.
//
// СЦЕНАРИИ
//  чувство искажения — от плитки идёт рябь; там, где она наткнулась на складку, лист расходится швом, за швом другое место;
//    плитки у шва перекосило к нему, от нажатой к каждому шву тянется дрожащая нить, как стрелка компаса. Швы затянулись.
//  речь златоуста — от плитки вьётся золотая лента речи, проходит за соседями и перед ними; те поворачиваются к говорящему и
//    покачиваются в такт, а под носом у них пробегает крыса, и никто не смотрит.
//  бесследное передвижение — от края листа к плитке отпечатываются следы сапог; по ним идёт еловая лапа и заметает: пыль, и пусто.
//  рост шипов — волна шипов встаёт из листа от плитки во все стороны, плитки вздрагивают; сверху шипы прикрывает молодая зелень.
//  небесные письмена — облака складываются в слова поверх листа, буква за буквой; подул ветер, и слова растянуло в дымку.
//  поиск ловушек — лозоходная рогатина плывёт над листом и клюёт: из-под плитки щёлкнул капкан, вылезли шипы, высунулась стрела;
//    увидели, что замечены, и спрятались.
//  раскалённый металл — после броска: от плитки к соседней идёт жар, её оправа краснеет, рыжеет, желтеет; плитка скачет, как
//    горячая картошка, роняет капли металла, шлёпается и шипит паром.
//  тишина — над плиткой звонит колокол, соседи дрожат от каждого удара; звук застыл в воздухе, посерел, осыпался черепками;
//    колокол ещё качается, но уже беззвучно, и никто не дрожит.
//  исцеляющий дух — из плитки выбирается лесной дух с листом вместо зонтика, скачет по верхам соседних плиток, где ступил, там
//    цветы, и прыгает во вкладку «Призванные».
//  призыв духа зверя — на лист падает золочёный жёлудь, подскочил, треснул; из него поднимается полупрозрачный орёл, волк или
//    дельфин, кого позвали, и уходит во вкладку «Призванные».
//  умиротворение — над соседними плитками красные каракули злости, плитки трясёт; каждую каракулю нажатая тянет за кончик, как
//    нитку, та распускается, голубеет, и плитка затихает.
//  пылающий шар — из плитки выкатывается огненный шар, катится по листу, таранит соседнюю и откатывается; за ним тлеет светлый след.
//  земляная хватка — после броска: из-под соседней плитки лезет земляная рука, пальцы загибаются через край, сжали раз, другой,
//    и рука осыпалась комьями.

import { part, mix, inn, out, both, rnd, clamp, press, shove } from '../kit.js';
import { tug } from '../holds/world.js';
import { coat, foe, round, some } from '../holds/first.js';
import { card } from '../ways.js';
import { often, sole, timed, times } from './circle1-draw.js';
import { at, hash, meadow, pop, sprout } from './druid-draw.js';
import { dolphin, eagle, shaft, trap, wolf } from './ranger-draw.js';
import { sheet } from './surge-draw.js';
import { acorn, bow, chime, clay, clayFinger, CLAY, clod, dowser, fang, fir, fireBall, ghostly, ratRun, rift, run, sprite, stay } from './spells2b-draw.js';
import * as self from './spells2b-self.js';
import { lift, pose, rest, ride, sink } from './spells2b-self.js';
import { spiritBeast } from './beasts2.js';
import { calmHold } from './guests2.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('../holds/world.js').Scene} Scene */
/** @typedef {import('../ways.js').Way} Way */
/** @typedef {import('./spells2b-draw.js').P} P */
const TAU = Math.PI * 2;
/** Несколько слоёв одной линии по точкам. @param {CanvasRenderingContext2D} g @param {P[]} pts @param {[number, string, number?][]} c */
const wire = (g, pts, c) => coat(g, () => { g.beginPath(); for (const p of pts) g.lineTo(...p); }, c);

// ── ЛИСТ ВОКРУГ ──

/** @type {Scene} */
export const warpSense = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, ps = some(w, 3).filter((p) => p.el !== me.el), ms = 1130;
  const folds = (ps.length ? ps : [me]).map((p, i) => { const s = p.x > me.x ? 1 : -1, x = clamp(p.x + s * p.w * (ps.length ? .5 : 1), v.l + 24 * k, v.l + v.w - 24 * k), y = clamp(p.y + (i - 1) * 8 * k, v.t + 46 * k, v.t + v.h - 46 * k), d = Math.hypot(x - me.x, y - me.y); return { p, x, y, d, at: 60 + d * 1.15, hue: i % 2, h: mix(66, 92, hash(i + 2)) * k }; });
  return { ms, begin() {
    press(S, me.el, .5);
    for (const f of folds) for (const el of rest(w)) { const p = S.at(el), dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy) || 1, z = Math.exp(-d / 95); if (z > .16) ride(w, el, f.at, ms - 20, (t) => { const q = stay(t, f.at, f.at + 200, ms - 260, ms - 30) * z, b = Math.sin(t / 60) * .15; return { transform: `translate(${(dx / d * 11 * q).toFixed(1)}px, ${(dy / d * 9 * q).toFixed(1)}px) skewX(${(Math.sign(dx) * -(13 + b) * q).toFixed(2)}deg) skewY(${(Math.sign(dy) * 4 * q).toFixed(2)}deg)` }; }, 24); }
  }, step(t, o) {
    // рябь: видна, пока бежит, рвётся о складки
    const R = t * .92, dim = 1 - part(t, 330, 640); if (dim > 0) for (const [z, a] of [[1, .9], [.86, .5], [.7, .28]]) { const r = R * z; g.beginPath(); for (let i = 0; i <= 60; i++) { const b = i / 60 * TAU, q = r + Math.sin(b * 7 + t / 50) * 4 * k; g.lineTo(me.x + Math.cos(b) * q, me.y + Math.sin(b) * q * .82); } g.strokeStyle = `rgba(196, 172, 255, ${a * dim})`; g.lineWidth = 2.6 * k * z; g.stroke(); }
    for (const [i, f] of folds.entries()) {
      const q = stay(t, f.at, f.at + 230, ms - 230, ms + 60 + i * 30); if (q <= .01) continue;
      const line = part(t, f.at - 60, f.at + 60) * (1 - part(o, 0, 200)), pts = run(18, (u) => [mix(me.x, f.x, u) + Math.sin(u * 16 + t / 26) * 3.4 * k * Math.sin(u * Math.PI), mix(me.y, f.y, u) + Math.cos(u * 13 + t / 21) * 3.4 * k * Math.sin(u * Math.PI)], 0, line);
      if (line > .02) wire(g, pts, [[3.4 * k, 'rgba(24, 16, 44, .5)'], [1.3 * k, f.hue ? '#d9b8ff' : '#a8fff0']]);
      rift(g, f.x, f.y, f.h, q, t, f.hue);
      if (often(.4)) { const a = rnd(0, TAU), d = F.spark(f.x + Math.cos(a) * 40 * k, f.y + Math.sin(a) * 46 * k, -Math.sin(a) * 60, Math.cos(a) * 60, f.hue ? 'psy' : 'ice', { life: .4, fall: 0 }); d.to = { x: f.x, y: f.y, k: 26 }; }
    }
  } };
});

/** @type {Way} */
export const enthrall = timed((w) => {
  const { F, hi: g, me, view: v, k } = w, ps = some(w, 4).filter((p) => p.el !== me.el).sort((a, b) => Math.atan2(a.y - me.y, a.x - me.x) - Math.atan2(b.y - me.y, b.x - me.x)), GROW = 640, OUT = 1240, ms = 1620;
  const knots = /** @type {P[]} */ ([[me.x, me.y], ...(ps[0] ? [[mix(me.x, ps[0].x, .4) + 34 * k, mix(me.y, ps[0].y, .3)], [mix(me.x, ps[0].x, .7) - 34 * k, mix(me.y, ps[0].y, .66)]] : []), ...ps.flatMap((p, i) => { const s = i % 2 ? 1 : -1; return [[p.x - s * p.w * .5, p.y + p.h * .5 * s], [p.x + s * p.w * .42, p.y - p.h * .5 * s]]; })]), n = knots.length - 1;
  /** Плавная дорога через узлы. @param {number} q @returns {P} */
  const road = (q) => { const u = clamp(q, 0, .9999) * n, i = Math.floor(u), f = u - i, A = knots[Math.max(0, i - 1)], B = knots[i], C = knots[i + 1] || B, D = knots[Math.min(n, i + 2)]; return /** @type {P} */ ([0, 1].map((j) => .5 * (2 * B[j] + (C[j] - A[j]) * f + (2 * A[j] - 5 * B[j] + 4 * C[j] - D[j]) * f * f + (3 * B[j] - A[j] - 3 * C[j] + D[j]) * f ** 3))); };
  const low = [...ps].sort((a, b) => b.y - a.y)[0] || me, dir = low.x > v.x ? -1 : 1, x0 = dir > 0 ? v.l - 50 * k : v.l + v.w + 50 * k, x1 = dir > 0 ? v.l + v.w + 50 * k : v.l - 50 * k, RUN = [560, 1400], s = 30 * k;
  const ribbon = (/** @type {CanvasRenderingContext2D} */ c, /** @type {number} */ t, /** @type {number} */ a, /** @type {number} */ b) => {
    const N = 64, P = run(N, road, a, b), W = P.map((_, i) => { const u = mix(a, b, i / N); return Math.sin(u * n * 2.6 - t / 130) * 8 * k * clamp((u - a) * n * 1.6 + .12) * clamp((b - u) * n * 1.6 + .12); }), top = P.map(([x, y], i) => /** @type {P} */ ([x, y - W[i]])), bot = P.map(([x, y], i) => /** @type {P} */ ([x + 2, y + W[i]]));
    for (let i = 0; i < N; i++) { c.beginPath(); c.moveTo(...top[i]); c.lineTo(...top[i + 1]); c.lineTo(...bot[i + 1]); c.lineTo(...bot[i]); c.closePath(); c.fillStyle = c.strokeStyle = W[i] > 0 ? '#ffd873' : '#c98a2e'; c.lineWidth = 1; c.fill(); c.stroke(); }
    c.lineJoin = 'round'; for (const L of [top, bot]) { c.beginPath(); for (const p of L) c.lineTo(...p); c.strokeStyle = 'rgba(92, 52, 12, .85)'; c.lineWidth = 1.2; c.stroke(); }
  };
  return { ms, begin() {
    ride(w, me.el, 0, 1200, (t) => { const q = Math.sin(part(t, 0, 1200) * Math.PI); return { transform: `translateY(${(-Math.abs(Math.sin(t / 110)) * 3 * q).toFixed(1)}px) rotate(${(Math.sin(t / 190) * 2.4 * q).toFixed(2)}deg)` }; }, 30);
    for (const [i, p] of ps.entries()) { const s = p.x > me.x ? -1 : 1, T = 200 + i * 130; ride(w, p.el, T, ms - 60, (t) => { const q = stay(t, T, T + 260, ms - 330, ms - 80); return { transform: `perspective(360px) rotateY(${(s * 24 * q).toFixed(1)}deg) rotate(${(Math.sin(t / 165 + i) * 3.4 * q).toFixed(2)}deg)` }; }, 34); }
  }, step(t) {
    const b = both(part(t, 40, GROW)), a = inn(part(t, OUT - 200, ms - 40), 1.4); if (b > 0 && a < b) { w.gaps(g, () => ribbon(g, t, a, b)); const over = Math.min(b, 2.6 / n); if (a < over) ribbon(g, t, a, over); /* начало речи поверх плиток, дальше она вьётся между ними */ if (often(.5)) { const [x, y] = road(mix(a, b, Math.random())); F.spark(x, y, rnd(-14, 14), rnd(-30, 6), 'gold', { life: rnd(.3, .6), fall: 20 }); } }
    // крыса: пробежала, замерла, оглянулась, побежала дальше
    const q = part(t, RUN[0], RUN[1]); if (q > 0 && q < 1) { const u = q < .42 ? q / .42 * .5 : q < .6 ? .5 : .5 + (q - .6) / .4 * .5, go = q < .42 || q > .6 ? 1 : 0; at(g, mix(x0, x1, u), low.t + 1, 0, dir, 1, () => ratRun(g, s, t / 24, go)); if (go && often(.3)) F.puff('dust', mix(x0, x1, u) - dir * s * .6, low.t, -dir * 20, -14, 3 * k, 7 * k, .3, { a: .5 }); }
  } };
});

/** @type {Scene} */
export const traceless = timed((w) => {
  const { F, hi: g, me, view: v, k } = w, side = me.x < v.x ? 1 : -1, WALK = 560, SWEEP = [470, 1080], ms = 1120, A = /** @type {P} */ ([side > 0 ? v.l + v.w + 20 : v.l - 20, clamp(me.y + (me.y > v.y ? -1 : 1) * v.h * .3, v.t + 40, v.t + v.h - 40)]), B = /** @type {P} */ ([me.x + side * me.w * .4, me.y]), M = /** @type {P} */ ([mix(A[0], B[0], .35), mix(A[1], B[1], .95) + (me.y > v.y ? 40 : -40) * k]), L = Math.hypot(A[0] - B[0], A[1] - B[1]), n = Math.max(6, Math.round(L / (31 * k))), f = (/** @type {number} */ q) => bow(A, M, B, q);
  const feet = Array.from({ length: n }, (_, i) => { const q = (i + .5) / n, [x, y] = f(q), [x2, y2] = f(Math.min(1, q + .02)), a = Math.atan2(y2 - y, x2 - x), m = i % 2 ? 1 : -1; return { q, x: x - Math.sin(a) * m * 9 * k, y: y + Math.cos(a) * m * 9 * k, a: a + m * .14, at: q * WALK, s: 15 * k, gone: false }; });
  return { ms, begin() { ride(w, me.el, WALK - 60, WALK + 200, (t) => ({ transform: `translateY(${(Math.sin(part(t, WALK - 60, WALK + 200) * TAU) * 3).toFixed(1)}px)` }), 12); }, step(t, o) {
    const q = part(t, SWEEP[0], SWEEP[1]), head = both(q) * 1.08;
    for (const p of feet) { if (t < p.at) continue; const e = part(head, p.q - .03, p.q + .07), z = 1 + .35 * (1 - out(part(t, p.at, p.at + 90))); if (e >= 1) continue; at(g, p.x, p.y, p.a, z, z * (1 - .5 * e), () => sole(g, p.s, .92 * (1 - e) * part(t, p.at, p.at + 50))); if (e > 0 && !p.gone) { p.gone = true; for (let i = 0; i < 6; i++) F.puff('dust', p.x + rnd(-8, 8), p.y + rnd(-6, 6), rnd(-50, 50) - side * 40, rnd(-50, 10), 4 * k, rnd(10, 18) * k, rnd(.3, .5), { a: .75 }); } }
    if (t > SWEEP[0] - 160) {
      // лапа метёт поперёк следа: туда-сюда, хвоя гнётся против хода
      const come = out(part(t, SWEEP[0] - 160, SWEEP[0]), 1.6), [x, y] = f(Math.min(1, head)), [x2, y2] = f(Math.min(1, head) - .03), a = Math.atan2(y2 - y, x2 - x), ph = t / 62, sw = Math.sin(ph) * .62 * (o < 0 ? 1 : 0), len = 74 * k, X = x - Math.cos(a) * len * .3, Y = y - Math.sin(a) * len * .3 - (1 - come) * 70 * k, [sx, sy, z, e] = sink(w, o, X, Y);
      if (e < 1 && come > 0) { g.save(); g.translate(sx, sy); g.rotate(a + sw + e * 2); g.scale(z * mix(.6, 1, come), z * mix(.6, 1, come)); g.globalAlpha = Math.min(1, come * 2); fir(g, len, -Math.cos(ph) * 15 * k); g.restore(); if (o < 0 && often(.25)) F.dot('d', x, y, rnd(-60, 60), rnd(-60, 0), { c: ['#6bb068', '#2f6b3a'], r: 1.3 * k, fall: 260, life: .4 }); }
    }
  } };
});

/** @type {Scene} */
export const spikeGrowth = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, STEP = 45 * k, far = Math.max(...[[v.l, v.t], [v.l + v.w, v.t], [v.l, v.t + v.h], [v.l + v.w, v.t + v.h]].map(([x, y]) => Math.hypot(x - me.x, y - me.y))), RUN = 430, HIDE = 640, ms = 1060, list = [];
  for (let j = 0, y = v.t + STEP * .4; y < v.t + v.h + STEP * .5; j++, y += STEP * .86) for (let i = 0, x = v.l + (j % 2 ? STEP * .5 : 0); x < v.l + v.w + STEP * .4; i++, x += STEP) { const id = j * 57 + i, X = x + (hash(id) - .5) * STEP * .8, Y = y + (hash(id + 3) - .5) * STEP * .7, d = Math.hypot(X - me.x, Y - me.y); if (Math.abs(X - me.x) < me.w * .52 && Math.abs(Y - me.y) < me.h * .8) continue; list.push({ x: X, y: Y, d, at: 40 + d / far * RUN, h: mix(17, 36, hash(id + 5) ** 1.4) * k, lean: (hash(id + 7) - .5) * .9, two: hash(id + 9) > .45, id }); }
  list.sort((a, b) => a.y - b.y);
  return { ms, begin() { press(S, me.el, .8); for (const el of rest(w)) { const p = S.at(el), T = 40 + Math.hypot(p.x - me.x, p.y - me.y) / far * RUN, z = (hash(p.x + p.y) - .5) * 5; S.move(el, [{ transform: 'none' }, { transform: `translateY(-6px) rotate(${z.toFixed(1)}deg)`, offset: .25 }, { transform: `translateY(1px) rotate(${(-z * .4).toFixed(1)}deg)`, offset: .6 }, { transform: 'none' }], { delay: T, duration: 230 }); } }, step(t, o) {
    for (const p of list) {
      const q = part(t, p.at, p.at + 110); if (q <= 0) continue; const [x, y, e] = w.pull(p.x, p.y, o); if (e > .97) continue;
      const up = out(q, 2.2) * (1 + .25 * Math.sin(q * Math.PI)) * (1 - .82 * both(part(t, HIDE + hash(p.id + 1) * 180, HIDE + 330))) * (1 - e), z = 1 - .8 * e;
      if (up > .04) { if (p.two) at(g, x + p.h * .3, y + 2, p.lean + .42, z, z, () => fang(g, p.h * .13, p.h * .66 * up, ['#d9c9a6', '#7a5a3c'])); at(g, x, y, p.lean, z, z, () => fang(g, p.h * .17, p.h * up, ['#f0e2c0', '#8a6845'])); }
      const s = pop(part(t, HIDE - 40 + hash(p.id + 1) * 180, HIDE + 260)); if (s > 0) at(g, x, y + 2, p.lean * .4, z, z, () => sprout(g, 0, 0, p.h * .62, s, p.id % 3 ? '#8fd45e' : '#6cb85a'));
      if (q < 1 && often(.09)) F.dot('d', p.x, p.y, rnd(-70, 70), rnd(-130, -30), { c: ['#c9a877', '#6b4e32'], r: rnd(1, 2.2) * k, fall: 460, life: .4 });
    }
  } };
});

/** Клубок облака: светлый верх, голубая тень снизу. @returns {[HTMLCanvasElement, HTMLCanvasElement]} */
function cloudlet() {
  const [a, g] = sheet(64, 64), [b, q] = sheet(64, 64), l = g.createRadialGradient(26, 22, 2, 32, 32, 30); l.addColorStop(0, 'rgba(250, 252, 255, .92)'); l.addColorStop(.55, 'rgba(232, 240, 251, .62)'); l.addColorStop(1, 'rgba(190, 210, 238, 0)'); g.fillStyle = l; g.fillRect(0, 0, 64, 64);
  const s = q.createRadialGradient(32, 32, 8, 32, 32, 32); s.addColorStop(0, 'rgba(58, 88, 136, .95)'); s.addColorStop(.7, 'rgba(58, 88, 136, .7)'); s.addColorStop(1, 'rgba(58, 88, 136, 0)'); q.fillStyle = s; q.fillRect(0, 0, 64, 64); return [a, b];
}
/** @type {Scene} */
export const skywrite = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, TEXT = v.w < 620 ? ['МЫ', 'ЗДЕСЬ!'] : ['МЫ ЗДЕСЬ!'], W = Math.min(v.w * .9, 760), size = Math.min(W / (TEXT.length > 1 ? 3.9 : 5.6), 118), H = size * 1.02 * TEXT.length, X0 = v.x - W / 2, Y0 = clamp(v.t + v.h * .34 - H / 2, v.t + 20, v.t + v.h - H), WRITE = 760, BLOW = 1010, ms = 1180, [lit, shade] = cloudlet();
  const [c, q] = sheet(W, H); q.font = `800 ${size}px Arial, sans-serif`; q.textAlign = 'left'; q.textBaseline = 'middle'; TEXT.forEach((s, i) => { const gap = size * .09, wide = [...s].map((c) => q.measureText(c).width + gap), all = wide.reduce((m, x) => m + x, 0), z = Math.min(1, W / all); let x = (W - all * z) / 2; q.save(); q.scale(z, 1); [...s].forEach((c, j) => { q.fillText(c, x / z, size * (.54 + i * 1.02)); x += wide[j] * z; }); q.restore(); }); // буквы врозь: облако раздувает каждую
  const px = q.getImageData(0, 0, c.width, c.height).data, step = Math.max(4.4, size / 15), blobs = [];
  for (let y = step / 2; y < c.height; y += step) for (let x = step / 2; x < c.width; x += step) { const X = Math.round(x), Y = Math.round(y); if (px[(Y * c.width + X) * 4 + 3] < 130) continue; const id = blobs.length, line = Math.floor(y / (size * 1.02)), u = (line + x / W) / TEXT.length; blobs.push({ x: X0 + x + rnd(-1.6, 1.6), y: Y0 + y + rnd(-1.6, 1.6), at: 50 + u * (WRITE - 50) + rnd(0, 26), r: step * rnd(1.35, 2.2), id, v: rnd(.7, 1.5) }); }
  return { ms, begin() { press(S, me.el, .5); }, step(t, o) {
    // перо-вихрь: из него ложится облако
    const pen = part(t, 50, WRITE); if (pen > 0 && pen < 1) { const u = pen * TEXT.length, i = Math.min(TEXT.length - 1, Math.floor(u)), x = X0 + W * (u - i), y = Y0 + size * (.54 + i * 1.02) + Math.sin(t / 34) * size * .36; for (let j = times(1.6); j--;) F.puff('fog', x + rnd(-6, 6), y + rnd(-8, 8), rnd(-90, 20), rnd(-40, 40), 6 * k, rnd(12, 22) * k, .3, { a: .6 }); }
    for (const [im, d] of /** @type {[HTMLCanvasElement, number][]} */ ([[shade, 4], [lit, 0]])) for (const b of blobs) {
      const q = out(part(t, b.at, b.at + 170), 2); if (q <= 0) continue; const z = part(t, BLOW + (b.x - X0) / W * 120, ms + 330), [x, y, e] = w.pull(b.x + Math.sin(t / 260 + b.y / 30) * 1.6, b.y + Math.cos(t / 300 + b.x / 40) * 1.6, o - hash(b.id) * 90); if (e > .97 || z >= 1) continue;
      const r = b.r * q * (1 + .22 * (1 - q)) * (1 - .8 * e) * (1 + z * .9), sx = 1 + z * 2.6; g.globalAlpha = (1 - z) ** 1.3; g.drawImage(im, x + z * 46 * b.v * k * (1 - e) - r * sx, y - r * (1 - z * .4) + d, r * 2 * sx, r * 2 * (1 - z * .4));
    }
    g.globalAlpha = 1;
  } };
});

/** @type {Way} */
export const findTraps = timed((w) => {
  const { S, F, lo, hi: g, me, k } = w, ps = some(w, 3).filter((p) => p.el !== me.el).sort((a, b) => Math.atan2(a.y - me.y, a.x - me.x) - Math.atan2(b.y - me.y, b.x - me.x)), list = ps.length ? ps : [me], LEG = 230, STAY = 300, at0 = (/** @type {number} */ i) => 120 + i * (LEG + STAY) + LEG, ms = at0(list.length - 1) + STAY + 260, s = 30 * k;
  const spot = (/** @type {Tile} */ p) => /** @type {P} */ ([p.x, p.t - s * .62]), stops = [spot(me), ...list.map(spot), spot(me)];
  /** Рогатина: где она. @param {number} t @returns {P} */
  const wand = (t) => { for (let i = 0; i < stops.length - 1; i++) { const T = 120 + i * (LEG + STAY); if (t < T + LEG || i === stops.length - 2) { const q = both(part(t, T, T + LEG)), a = stops[i], b = stops[i + 1]; return [mix(a[0], b[0], q), mix(a[1], b[1], q) - Math.sin(q * Math.PI) * 24 * k]; } if (t < T + LEG + STAY) return stops[i + 1]; } return stops[0]; };
  const lifts = /** @type {(ReturnType<typeof lift> | null)[]} */ (list.map(() => null)), over = list.map(() => false);
  return { ms, begin() { press(S, me.el, .4); }, step(t) {
    let dip = 0;
    list.forEach((p, i) => {
      const T = at0(i), q = stay(t, T + 30, T + 120, T + STAY - 90, T + STAY + 50); dip = Math.max(dip, stay(t, T, T + 60, T + STAY - 60, T + STAY)); if (t < T || over[i]) return;
      if (t > T + STAY + 60) { over[i] = true; lifts[i]?.home(); return; } if (!lifts[i]) { lifts[i] = lift(w, p); for (let j = 0; j < 10; j++) F.puff('dust', p.x + rnd(-.5, .5) * p.w, p.t + p.h, rnd(-50, 50), rnd(-10, 40), 4 * k, 11 * k, .35, { a: .6 }); }
      const jump = Math.sin(part(t, T + 30, T + 190) * Math.PI); lifts[i]?.put(pose(0, -jump * 7 * k, Math.sin(t / 22) * jump * 2, 1));
      if (i % 3 === 0) { // капкан клацнул вокруг плитки
        const gape = 1 - .72 * Math.sin(part(t, T + 130, T + 230) * Math.PI), W = p.w * .56 * mix(.8, 1, q), H = p.h * .95 * q; if (q > .05) { trap(lo, p.x, p.y, W, H, gape, false); trap(g, p.x, p.y, W, H, gape, true); }
      } else if (i % 3 === 1) { // шипы по краям, каждый сам по себе
        for (let j = 0; j < 13; j++) { const [x, y, nx, ny] = round(p, (j + hash(j) * .6) / 13, -4), z = clamp(q * 1.3 - hash(j + 4) * .3); at(lo, x, y, Math.atan2(ny, nx) + Math.PI / 2 + (hash(j + 8) - .5) * .4, z, z, () => fang(lo, 5.5 * k, mix(20, 34, hash(j + 2)) * k, ['#f0f4fa', '#7d8798'])); }
      } else for (const [j, y] of [-.28, .02, .3].entries()) { // стрелы высунулись из щелей
        const m = p.x > me.x ? -1 : 1, z = clamp(q * 1.4 - j * .2); lo.save(); lo.translate(p.x + m * (p.w * .5 - 10 + 40 * k * z), p.y + p.h * y); lo.scale(m, 1); shaft(lo, 60 * k, 5.4 * k); lo.restore();
      }
    });
    const [x, y] = wand(t), show = out(part(t, 0, 130), 2) * (1 - inn(part(t, ms - 160, ms - 10), 1.8)); if (show > .02) { g.save(); g.translate(x + Math.sin(t / 15) * dip * 1.6, y + dip * 5 * k); g.rotate(Math.sin(t / 90) * .1 * (1 - dip)); g.scale(show, show); dowser(g, s, dip); g.restore(); }
  } };
});

/** Цвет раскалённого металла: 0 холодный … 1 жёлтый. @param {number} q @param {number} a */
const ember = (q, a) => { const c = [[96, 92, 104], [150, 30, 18], [232, 88, 28], [255, 206, 96]], u = clamp(q) * 2.999, i = Math.floor(u), f = u - i; return `rgba(${[0, 1, 2].map((j) => Math.round(mix(c[i][j], c[i + 1][j], f))).join()}, ${a})`; };
/** @type {Scene} */
export const heatMetal = timed((w) => {
  const { S, F, hi: g, me, k } = w, p = foe(w, 125), HEAT = [260, 620], HOP = 170, T0 = 520, N = 3, END = T0 + HOP * N, ms = 1180;
  /** @type {ReturnType<typeof lift> | null} */
  let up = null, land = 0, down = false;
  return { ms, begin() { press(S, me.el, .4); up = lift(w, p); }, step(t, o) {
    // жар волнами идёт к цели: дрожащий воздух, а не огонь
    const go = part(t, 20, 420), wisp = go * (1 - part(t, 420, 700)); if (wisp > 0) for (let j = 0; j < 4; j++) { const A = part(t, 20 + j * 45, 400 + j * 45), B = part(t, 160 + j * 45, 620 + j * 45); if (A <= B) continue; const m = (j - 1.5) * 15 * k; wire(g, run(16, (u) => { const [x, y] = bow([me.x, me.y], [mix(me.x, p.x, .5) - m, Math.min(me.y, p.y) - 34 * k + m], [p.x, p.y + m * .5], u); const e = Math.sin(u * 14 - t / 40 + j * 2) * 9 * k * Math.sin(Math.min(1, u * 1.3) * Math.PI) ** .5; return [x + e, y + e * .5]; }, B, A), [[13 * k, 'rgba(255, 120, 44, .16)'], [7 * k, 'rgba(255, 150, 70, .24)'], [2.4 * k, 'rgba(255, 214, 150, .5)']]); }
    const heat = both(part(t, HEAT[0], HEAT[1])) * (1 - both(part(t, END - 40, ms + 160))), hop = t > T0 && t < END ? (t - T0) % HOP / HOP : 0, i = Math.floor((t - T0) / HOP), h = Math.sin(hop * Math.PI) * [24, 19, 12][clamp(i, 0, 2)] * k, r = t > T0 && t < END ? (i % 2 ? -1 : 1) * Math.sin(hop * Math.PI) * 7 : Math.sin(t / 18) * 1.4 * heat, dx = t > T0 && t < END ? (i % 2 ? -1 : 1) * Math.sin(hop * Math.PI) * 8 * k : 0;
    if (t < END + 60) { up?.put(pose(dx, -h, r, 1 + .03 * h / 24, 1 + (hop && hop < .12 ? -.12 : 0))); } else if (!down) { down = true; up?.home(); }
    if (heat > .02) {
      const e = o < 0 ? 0 : part(o, 0, 300), dyn = t < END + 60; g.save(); g.translate(p.x + (dyn ? dx : 0), p.y - (dyn ? h : 0)); g.rotate((dyn ? r : 0) * Math.PI / 180); g.lineJoin = 'round';
      const box = (/** @type {number} */ d) => { g.beginPath(); g.roundRect(-p.w / 2 - d, -p.h / 2 - d, p.w + d * 2, p.h + d * 2, 9 + d); };
      for (const [d, lw, q, a] of [[3, 11, .55, .3], [1, 7, .8, .85], [0, 3, 1, 1]]) { box(d); g.strokeStyle = ember(heat * q, a * Math.min(1, heat * 3) * (1 - e)); g.lineWidth = lw * k; g.stroke(); }
      for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.beginPath(); g.arc(x * (p.w / 2 - 7), y * (p.h / 2 - 7), 3.6 * k, 0, TAU); g.fillStyle = ember(heat * 1.1, Math.min(1, heat * 3) * (1 - e)); g.fill(); g.strokeStyle = `rgba(40, 12, 8, ${.7 * heat})`; g.lineWidth = 1; g.stroke(); } g.restore();
      if (often(.6 * heat) && t < END) { const x = p.x + dx + rnd(-.5, .5) * p.w, y = p.y - h + p.h * .5; F.dot('d', x, y, rnd(-30, 30), rnd(20, 80), { c: ['#ffe08a', '#d9491c'], r: rnd(1.4, 3) * k, fall: 620, life: rnd(.25, .45) }); }
    }
    if (t >= T0 && land <= Math.min(i, N) && land <= N && t < END + 120) { land = i + 1; if (i > 0 || t < T0 + 30) { shove(S, p, { push: 5, far: 90, list: rest(w, p) }); for (let j = 0; j < 12; j++) F.spark(p.x + rnd(-.5, .5) * p.w, p.t + p.h, rnd(-190, 190), rnd(-150, 0), 'fire', { life: rnd(.2, .42) }); } }
    if (t > END - 30 && t < END + 260) for (let j = times(1.5); j--;) F.puff('fog', p.x + rnd(-.5, .5) * p.w, p.t + p.h * rnd(.6, 1), rnd(-24, 24), rnd(-120, -50), 4 * k, rnd(10, 18) * k, rnd(.3, .55), { a: .7 });
  } };
});

/** @type {Scene} */
export const silence = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, up = me.t - v.t > 90 * k, s = 38 * k, X = me.x, Y = up ? me.t - s * 1.95 : me.t + me.h + s * .5, RING = [150, 350], STILL = 560, FALL = 700, ms = 1200, V = .62 * Math.max(1, w.f), reach = Math.max(v.w, v.h) * .75;
  const cy = Y + s * .75, waves = RING.flatMap((T, j) => [-1, 1].flatMap((m) => Array.from({ length: 10 }, (_, i) => { const a = (i - 4.5) * .155, r = 34 * k + Math.min(reach, (STILL - T) * V) * (1); return { T, m, a, r, i, j, dly: hash(i + j * 11 + (m > 0 ? 40 : 0)) * 150, spin: rnd(-6, 6) }; }))), mid = waves.map(() => false);
  return { ms, begin() {
    for (const el of rest(w)) { const p = S.at(el), d = Math.hypot(p.x - X, p.y - cy), hit = RING.map((T) => T + Math.max(0, d - 34 * k) / V).filter((T) => T < STILL - 20); for (const T of hit) S.move(el, [0, 1, 2, 3, 4, 5, 6].map((i) => ({ transform: i % 6 ? `translateX(${((i % 2 ? 1 : -1) * 3.4 * (1 - i / 7)).toFixed(1)}px)` : 'none' })), { delay: T, duration: 190 }); }
  }, step(t, o) {
    // звук: дуги бегут, застывают, сереют, осыпаются черепками
    for (const [n, q] of waves.entries()) {
      if (t < q.T) continue; const r = t < STILL ? 34 * k + (t - q.T) * V : q.r, a = q.a, cold = part(t, STILL - 60, STILL + 90), z = Math.max(0, t - FALL - q.dly) / 1000, x = X + q.m * Math.cos(a) * r, y = cy + Math.sin(a) * r + 900 * z * z, L = r * .155 * .5 + .8, al = t < STILL ? .95 : 1 - part(z, .3, .5); if (al <= 0) continue;
      g.save(); g.translate(x, y); g.rotate((q.m > 0 ? a : Math.PI - a) + Math.PI / 2 + q.spin * z); const lw = mix(6.4, 4, q.j) * k * (t < STILL ? 1 : 1.12), c = [mix(255, 150, cold), mix(222, 152, cold), mix(140, 164, cold)].map(Math.round).join(); g.lineCap = z > 0 ? 'butt' : 'round'; for (const [W, col] of /** @type {[number, string][]} */ ([[lw + 2.6, `rgba(34, 28, 44, ${.75 * al})`], [lw, `rgba(${c}, ${al})`], [lw * .3, `rgba(255, 255, 255, ${.75 * al})`]])) { g.strokeStyle = col; g.lineWidth = W; g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, -L * .12 * q.m, L, 0); g.stroke(); } g.restore();
      if (z > 0 && !mid[n]) { mid[n] = true; for (let i = 0; i < 2; i++) F.shard(x + rnd(-6, 6), y, rnd(-30, 30), rnd(-30, 20), rnd(2, 4) * k, ['#c4c8d2', '#7f8494', '#34303e'], { life: rnd(.35, .55) }); }
    }
    const come = out(part(t, 0, 130), 2), swing = Math.sin((t - 60) / 100 * Math.PI) * .42 * part(t, 60, 140) * (1 - .35 * part(t, 700, ms)), [x, y, z, e] = sink(w, o, X, Y); if (e < 1 && come > 0) { g.save(); g.translate(x, y - (1 - come) * 26 * k); g.scale(z * mix(.5, 1, come), z * mix(.5, 1, come)); g.globalAlpha = come; chime(g, s, swing, -swing * 1.5); g.restore(); }
  } };
});

// ── ПРИЗВАННЫЕ ──

/** Вкладка «Призванные», если она на виду. @param {World} w */
const tabOf = (w) => { const n = /** @type {HTMLElement | null} */ (w.S.app.querySelector('.tab[data-tab="summon"]')); return n && n.getClientRects().length ? { n, p: w.S.at(n) } : null; };
/** Куда уходит призванный: во вкладку, а нет её — в знак «держу». @param {World} w @returns {P} */
const exit = (w) => { const p = tabOf(w)?.p; return p ? [p.x, p.t + p.h * .5] : [w.c.x, w.c.y]; };

/** @type {Scene} */
export const healingSpirit = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, s = 40 * k, goal = exit(w), HOP = 200, REST = 70, T0 = 260, room = w.list.filter((p) => p.el !== me.el && card(p) && p.t - v.t > s * 1.2), stops = [me];
  for (let i = 0; i < 2; i++) { const a = stops[stops.length - 1], b = room.filter((p) => !stops.includes(p)).sort((x, y) => { const f = (/** @type {Tile} */ p) => Math.abs(Math.hypot(p.x - a.x, p.y - a.y) - 120) + Math.hypot(p.x - goal[0], p.y - goal[1]) * .15; return f(x) - f(y); })[0]; if (b) stops.push(b); }
  const n = stops.length - 1, JUMP = T0 + n * (HOP + REST) + REST, ms = JUMP + 300, seat = stops.map((p, i) => /** @type {P} */ ([p.x + (hash(i + 3) - .5) * p.w * .4, p.t + 2])), beds = seat.flatMap(([x, y], i) => Array.from({ length: 6 }, (_, j) => ({ x: x + (j - 2.5) * 11 * k + rnd(-3, 3), y: y + rnd(-3, 4), kind: (i + j) % 3, at: i ? T0 + i * (HOP + REST) - REST + j * 14 : 130 + j * 20, r: rnd(7, 11) * k })));
  let hit = 0, inn1 = false;
  return { ms, begin() { ride(w, me.el, 0, 240, (t) => { const q = Math.sin(part(t, 0, 240) * Math.PI); return { transform: `scale(${(1 + .03 * q).toFixed(3)}, ${(1 - .1 * q).toFixed(3)})` }; }, 10); }, step(t, o) {
    for (const b of beds) { const e = o < 0 ? 0 : part(o, 0, 300), q = clamp((t - b.at) / 220) * (1 - e); if (q > 0) { g.save(); g.translate(b.x, b.y); meadow(g, b.r, b.kind, q); g.restore(); } }
    const up = out(part(t, 60, T0 - 20), 1.8); let x = 0, y = 0, z = 1, step = 0, lean = 0, joy = 0; if (t < JUMP) {
      const i = clamp(Math.floor((t - T0) / (HOP + REST)), 0, n), u = Math.max(0, t - T0 - i * (HOP + REST)), q = i < n ? part(u, REST, REST + HOP) : 0, a = seat[i], b = seat[i + 1] || a, land = i ? Math.sin(part(u, 0, REST) * Math.PI) : 0; x = mix(a[0], b[0], q); y = mix(a[1], b[1], q) - Math.sin(q * Math.PI) * 40 * k + land * 3; step = q > 0 ? t / 40 : 0; lean = Math.sin(q * Math.PI * 2) * .22 * Math.sign(b[0] - a[0] || 1); joy = q > .3 || land > 0 ? 1 : 0; if (i > hit && u >= 0) { hit = i; tug(S, stops[i].el, 0, 4, 190); }
    } else { const a = seat[n], q = part(t, JUMP, ms); x = mix(a[0], goal[0], q); y = mix(a[1], goal[1], inn(q, 1.6)) - Math.sin(q * Math.PI) * 60 * k; z = mix(1, .35, inn(q)); lean = q * .6 * Math.sign(goal[0] - a[0] || 1); joy = 1; }
    if (t < ms && up > .02) { const down = 1 - up; g.save(); if (t < T0) { g.beginPath(); g.rect(v.l, v.t, v.w, me.t + 3 - v.t); g.clip(); } g.translate(x, y + down * s * 1.3); g.scale(z, z); sprite(g, s, step, lean, joy); g.restore(); if (often(.8)) F.spark(x + rnd(-10, 10), y - s * rnd(.2, .8), rnd(-18, 18), rnd(-26, 14), Math.random() < .5 ? 'leaf' : 'heal', { life: rnd(.3, .6), fall: 40 }); }
    if (t >= ms && !inn1) { inn1 = true; const b = tabOf(w); if (b) press(S, b.n, 1.4); for (let i = 0; i < 16; i++) F.spark(goal[0], goal[1], rnd(-150, 150), rnd(-190, 30), 'leaf', { life: rnd(.25, .5) }); }
  } };
});

/** @type {Scene} */
export const summonBeast = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, kind = /water/.test(String([w.opts?.creature].flat()[0])) ? 'water' : /air/.test(String([w.opts?.creature].flat()[0])) ? 'air' : 'land', s = 24 * k, X = me.x, Y = me.t + me.h * .3 - s, HIT = 210, HIT2 = 430, CRACK = [500, 620], FORM = [560, 840], GO = 940, ms = 1290, goal = exit(w), size = 210 * k, soul = ghostly(size), dir = Math.sign(goal[0] - X) || 1, BY = clamp(Y - 34 * k, v.t + size * .3, v.t + v.h);
  let n = 0, open = false, end = false;
  return { ms, step(t) {
    // жёлудь упал из-за края, подскочил, лёг и треснул
    if (t < CRACK[1] + 220) { const y = t < HIT ? mix(v.t - 40 * k, Y, inn(part(t, 0, HIT), 1.7)) : t < HIT2 ? Y - Math.sin(part(t, HIT, HIT2) * Math.PI) * 44 * k : Y, sq = Math.max(1 - part(t, HIT, HIT + 70), t > HIT2 ? .5 * (1 - part(t, HIT2, HIT2 + 70)) : 0) * (t >= HIT ? 1 : 0), shake = t > HIT2 + 50 && t < CRACK[0] ? Math.sin(t / 9) * 2 : 0, fade = 1 - part(t, CRACK[1], CRACK[1] + 200); g.save(); g.translate(X + shake, y + s * .2 * sq); g.rotate(t < HIT2 ? (t - HIT2) / 130 : 0); g.scale(1 + .25 * sq, 1 - .25 * sq); g.globalAlpha = fade; acorn(g, s, out(part(t, CRACK[0], CRACK[1]), 1.8)); g.restore(); }
    if (n < 2 && t >= [HIT, HIT2][n]) { S.move(me.el, [{ transform: 'none' }, { transform: `translateY(${n ? 3 : 6}px) scale(1, ${n ? .96 : .9})`, offset: .3 }, { transform: 'none' }], { duration: 170 }); if (!n) shove(S, me, { push: 7, far: 110, list: rest(w) }); for (let i = 0; i < (n ? 6 : 14); i++) F.puff('dust', X + rnd(-22, 22), Y + s, rnd(-120, 120), rnd(-50, 0), 4 * k, rnd(8, 15) * k, .35, { a: .7 }); n++; }
    if (!open && t >= CRACK[0]) { open = true; for (let i = 0; i < 26; i++) F.spark(X, Y, rnd(-190, 190), rnd(-260, 40), i % 3 ? 'gold' : 'heal', { life: rnd(.3, .6) }); }
    // дух: собрался из света и ушёл
    const a = both(part(t, FORM[0], FORM[1])), q = part(t, GO, ms); if (a > 0 && q < 1) {
      const z = mix(.25, 1, out(part(t, FORM[0], FORM[1]), 1.8)) * mix(1, .24, inn(q, 1.6)), e = inn(q, 1.3), x = mix(X, goal[0], both(q)), y = mix(mix(Y, BY, a), goal[1], e) - Math.sin(q * Math.PI) * 50 * k, rush = part(t, GO - 60, GO + 60);
      soul(g, x, y, Math.min(1, a * 1.2) * .95, (c) => { c.scale(z, z); if (kind === 'air') { c.scale(dir, 1); eagle(c, 0, 0, 62 * k, Math.sin(t / 58), .2 + .5 * rush, 0); } else if (kind === 'land') wolf(c, 0, 26 * k, 62 * k, { f: dir, run: t / 52, gait: rush, head: -.3 * (1 - rush), wag: Math.sin(t / 60), jaw: t > 820 && t < 930 ? 1 : 0 }); else dolphin(c, 0, 0, 58 * k, (q > 0 ? mix(-.7, 1.1, q) : -.35) * dir, Math.sin(t / 70) * .5, dir); });
      if (often(.9)) F.spark(x + rnd(-40, 40) * z * k, y + rnd(-26, 26) * z * k, rnd(-14, 14) - dir * 40 * q, rnd(-40, 10), 'heal', { life: rnd(.3, .6), fall: -20 });
    }
    if (!end && t >= ms) { end = true; const b = tabOf(w); if (b) press(S, b.n, 1.4); for (let i = 0; i < 18; i++) F.spark(goal[0], goal[1], rnd(-160, 160), rnd(-200, 30), 'heal', { life: rnd(.25, .5) }); }
  } };
});

// ── СОСЕДИ ──

/** @type {Scene} */
export const calm = timed((w) => {
  const { S, F, hi: g, me, k } = w, ps = some(w, 4).filter((p) => p.el !== me.el), PULL0 = 420, ms = 1190;
  const knots = ps.map((p, i) => { const T = PULL0 + i * 70, N = 190, pts = run(N, (q) => { const a = q * TAU * 5.3 + i, r = .55 + .45 * Math.sin(q * 41 + i * 2); return [p.x + Math.cos(a) * p.w * .4 * r + Math.sin(q * 67) * 7, p.y + Math.sin(a * 1.31) * p.h * .52 * r + Math.cos(q * 53) * 5]; }); return { p, pts, T, E: T + 560, N, m: (hash(i) - .5) * 60 * k, off: false }; });
  return { ms, begin() {
    for (const n of knots) ride(w, n.p.el, 40, n.E, (t) => { const z = part(t, 40, 200) * (1 - part(t, n.T, n.E - 120)); return { transform: `translate(${(Math.sin(t / 12 + n.m) * 2.6 * z).toFixed(1)}px, ${(Math.cos(t / 9) * 1.8 * z).toFixed(1)}px) rotate(${(Math.sin(t / 17) * 2.2 * z).toFixed(2)}deg)` }; }, 60);
    ride(w, me.el, PULL0, ms, (t) => ({ transform: `scale(${(1 + .035 * Math.sin(part(t, PULL0, ms) * Math.PI)).toFixed(3)})` }), 14);
  }, step(t) {
    for (const n of knots) {
      const grow = part(t, 30, 260), q = part(t, n.T, n.E), i1 = Math.max(0, Math.round(n.N * grow * (1 - both(q)))), jit = 1.6 * (1 - q), live = n.pts.slice(0, i1 + 1).map(([x, y]) => /** @type {P} */ ([x + Math.sin(t / 11 + x) * jit, y + Math.cos(t / 9 + y) * jit])), end = live[live.length - 1];
      const hue = [[226, 58, 52], [120, 190, 240]], c = [0, 1, 2].map((j) => Math.round(mix(hue[0][j], hue[1][j], both(q)))).join();
      if (q < 1 && live.length > 2) wire(g, live, [[5 * k, 'rgba(40, 8, 14, .45)'], [2.7 * k, `rgb(${c})`], [.9 * k, 'rgba(255, 226, 216, .9)']]);
      if (q > 0) { // кончик тянут к себе: сперва нить дёргается, к концу лежит ровной волной
        const far = out(part(t, n.T, n.T + 150), 1.6), tail = q >= 1 ? part(t, n.E, n.E + 200) : 0; if (tail < 1) wire(g, run(24, (u) => { const [x, y] = bow(end, [mix(end[0], me.x, .5) + n.m * 1.5, mix(end[1], me.y, .5) + 26 * k], [me.x, me.y], u); return [x, y + Math.sin(u * 11 + t / 70) * mix(15, 5, q) * k * Math.sin(u * Math.PI)]; }, tail, far), [[5 * k, 'rgba(14, 26, 44, .4)'], [2.7 * k, `rgb(${c})`], [.9 * k, 'rgba(240, 250, 255, .9)']]);
        if (q >= 1 && !n.off) { n.off = true; press(S, me.el, .2); for (let j = 0; j < 6; j++) F.spark(n.p.x + rnd(-.4, .4) * n.p.w, n.p.y, rnd(-20, 20), rnd(-40, -10), 'ice', { life: .5, fall: -10 }); }
      }
    }
  } };
});

/** @type {Scene} */
export const flamingSphere = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, p = foe(w, 150), R = Math.min(27 * k, 46), OUT = 220, HIT = 610, BACK = 1130, ms = 1150, dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 1, solo = p.el === me.el, ux = solo ? 0 : dx / d, uy = solo ? -1 : dy / d, stop = solo ? 80 * k : Math.max(20, d - (Math.abs(ux) * p.w + Math.abs(uy) * p.h) * .5 - R * .8), sx = clamp(me.x + ux * stop, v.l + R, v.l + v.w - R) - me.x, sy = clamp(me.y + uy * stop, v.t + R, v.t + v.h - R) - me.y, bx = me.x + sx * .42 - uy * 34 * k, by = me.y + sy * .42 + ux * 34 * k;
  /** Где шар. @param {number} t @returns {P} */
  const pos = (t) => { if (t < HIT) { const q = inn(part(t, OUT, HIT), 1.7); return [me.x + sx * q, me.y + sy * q]; } const q = both(part(t, HIT + 40, BACK)); return bow([me.x + sx, me.y + sy], [mix(me.x + sx, bx, .5) - uy * 40 * k, mix(me.y + sy, by, .5) + ux * 40 * k], [bx, by], q); };
  const trail = /** @type {{x: number, y: number, t: number}[]} */ ([]);
  let hit = false, spin = 0, last = pos(0);
  return { ms, begin() { ride(w, me.el, 0, OUT + 120, (t) => ({ transform: `scale(${(1 + .05 * Math.sin(part(t, 0, OUT + 120) * Math.PI)).toFixed(3)})` }), 10); }, step(t, o) {
    const [x, y] = pos(t), vx = x - last[0], vy = y - last[1], run1 = Math.hypot(vx, vy); spin += run1 / R; last = [x, y]; if (run1 > .5 && (!trail.length || Math.hypot(x - trail[trail.length - 1].x, y - trail[trail.length - 1].y) > 8)) trail.push({ x, y, t });
    // след: светлые угли, остывают
    for (const [i, m] of trail.entries()) { const a = 1 - part(t, m.t + 60, m.t + 560); if (a <= 0) continue; lo.fillStyle = `rgba(255, ${Math.round(mix(120, 206, a))}, ${Math.round(mix(50, 130, a))}, ${.7 * a})`; for (let j = 0; j < 3; j++) { lo.beginPath(); lo.arc(m.x + (hash(i * 3 + j) - .5) * R * 1.3, m.y + (hash(i * 5 + j) - .5) * R * 1.3, mix(1.2, 3.4, hash(i + j * 7)) * k * a, 0, TAU); lo.fill(); } }
    const come = pop(part(t, 40, OUT + 40)), [X, Y, z, e] = sink(w, o, x, y); if (come <= 0 || e >= 1) return; const sq = t >= HIT ? Math.sin(part(t, HIT, HIT + 110) * Math.PI) * .26 : 0, still = run1 < .4;
    g.save(); g.translate(X, Y); g.rotate(Math.atan2(uy, ux)); g.scale(1 - sq, 1 + sq * .7); g.rotate(-Math.atan2(uy, ux)); fireBall(g, 0, 0, R * come * z, spin, still ? 0 : vx, still ? 1 : vy, t); g.restore();
    if (often(1.3) && o < 0) F.spark(x + rnd(-1, 1) * R, y + rnd(-1, 1) * R, -vx * 14 + rnd(-30, 30), -vy * 14 + rnd(-80, -10), 'fire', { life: rnd(.25, .5), fall: -20 });
    if (!hit && t >= HIT) { hit = true; if (!solo) { S.move(p.el, [{ transform: 'none' }, { transform: `translate(${(ux * 17).toFixed(1)}px, ${(uy * 15).toFixed(1)}px) rotate(${ux > 0 ? 4 : -4}deg)`, offset: .22 }, { transform: `translate(${(-ux * 4).toFixed(1)}px, ${(-uy * 4).toFixed(1)}px)`, offset: .6 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' }); shove(S, p, { push: 9, far: 120, list: rest(w, p) }); } const X1 = x + ux * R, Y1 = y + uy * R; for (let i = 0; i < 30; i++) { const a = Math.atan2(-uy, -ux) + rnd(-1.5, 1.5), q = rnd(70, 330); F.spark(X1, Y1, Math.cos(a) * q, Math.sin(a) * q, 'fire', { life: rnd(.25, .6) }); } for (let i = 0; i < 12; i++) F.puff('fire', X1, Y1, rnd(-110, 110), rnd(-120, 40), 6 * k, rnd(14, 24) * k, rnd(.25, .45), { add: true }); }
  } };
});

/** @type {Scene} */
export const earthenGrasp = timed((w) => {
  const { S, F, lo, hi: g, me, k } = w, p = foe(w, 125), CRACK = 60, RISE = [130, 380], CURL = [330, 480], SQ = [560, 780], FALL = 960, ms = 1200, W = p.w * 1.1, H = p.h, fw = Math.min(p.w * .17, 22 * k), fx = [-.36, -.13, .1, .32], pour = Array.from({ length: 22 }, (_, i) => ({ x: p.x + (hash(i) - .5) * W, y: p.y + (hash(i + 7) - .5) * H * 1.7, r: mix(4, 11, hash(i + 3)) * k, vx: (hash(i + 11) - .5) * 150, vy: -mix(20, 170, hash(i + 13)), i }));
  /** @type {ReturnType<typeof lift> | null} */
  let up = null, n = 0, down = false;
  return { ms, begin() { press(S, me.el, .5); up = lift(w, p); }, step(t) {
    const rise = out(part(t, RISE[0], RISE[1]), 2), curl = both(part(t, CURL[0], CURL[1])), sq = SQ.reduce((m, a) => Math.max(m, Math.sin(part(t, a, a + 170) * Math.PI)), 0), gone = part(t, FALL, FALL + 90), shake = t < RISE[1] ? Math.sin(t / 14) * 1.8 * part(t, CRACK, RISE[0]) : Math.sin(t / 11) * 1.4 * sq;
    if (t < FALL + 60) up?.put(pose(shake, -5 * k * rise + 1.5 * sq, shake * .5, 1 - .1 * sq, 1 - .13 * sq)); else if (!down) { down = true; up?.home(); tug(S, p.el, 0, 3, 190); }
    if (rise > 0 && gone < 1) { // ладонь снизу, под плиткой: запястье и бугор большого пальца
      lo.save(); lo.globalAlpha = 1 - gone; const w1 = W * .44 * (1 - .06 * sq);
      const T = p.t + H * .5 + (1 - rise) * H * 1.4, X = p.x + shake * .5 + p.w * .03; // бугор ладони широкий, к запястью сходит; низ прячут комья
      lo.beginPath(); lo.moveTo(X - w1 * .98, T); lo.lineTo(X + w1 * .96, T); lo.bezierCurveTo(X + w1 * 1.06, T + H * .62, X + w1 * .8, T + H * .9, X + w1 * .66, T + H * 1.12); lo.quadraticCurveTo(X + w1 * .58, T + H * 1.3, X + w1 * .6, T + H * 1.5); lo.lineTo(X - w1 * .56, T + H * 1.5); lo.quadraticCurveTo(X - w1 * .56, T + H * 1.24, X - w1 * .72, T + H * 1.06); lo.bezierCurveTo(X - w1 * .98, T + H * .86, X - w1 * 1.08, T + H * .5, X - w1 * .98, T); lo.closePath();
      const l = lo.createLinearGradient(X - w1, 0, X + w1, 0); l.addColorStop(0, '#6b5a49'); l.addColorStop(.35, CLAY[1]); l.addColorStop(.7, CLAY[0]); l.addColorStop(1, '#55463a'); lo.fillStyle = l; lo.fill(); lo.lineJoin = 'round'; lo.strokeStyle = CLAY[2]; lo.lineWidth = 2; lo.stroke();
      lo.lineWidth = 1.4; lo.strokeStyle = 'rgba(58, 47, 38, .75)'; for (const [x, y, d] of [[-.3, .62, .2], [.12, .58, -.16], [-.1, .98, .1], [.24, 1.02, -.08], [0, 1.28, .14]]) { lo.beginPath(); lo.moveTo(X + w1 * x, T + H * y); lo.quadraticCurveTo(X + w1 * (x + d * .3), T + H * (y + .16), X + w1 * (x + d), T + H * (y + .26)); lo.stroke(); } lo.restore();
      for (let i = 0; i < 9; i++) clod(lo, p.x + (i / 8 - .5) * W * .8, p.t + H * (1.96 + .16 * Math.sin(i * 3)), mix(6, 11, hash(i + 2)) * k * rise * (1 - gone), i);
    }
    const f = both(part(t, CURL[0] - 90, CURL[0] + 60)); if (f > 0 && gone < 1) {
      g.save(); g.globalAlpha = 1 - gone; const top = p.t - 5 * k + H * .06 * sq + (1 - f) * H * .6; g.beginPath(); g.rect(p.l - 60, p.t - 90 * k, p.w + 120, H * 3 + 90 * k); g.clip();
      for (const [i, u] of fx.entries()) clayFinger(g, p.x + u * p.w * (1 - .1 * sq) + shake, top + (i === 0 || i === 3 ? 3 * k : 0), top + mix(4 * k, H * [.44, .56, .54, .42][i], curl), fw * (i === 3 ? .86 : 1), curl, (u < 0 ? 1 : -1) * 2);
      // большой палец обхватывает сбоку
      const tx = p.l + p.w * .05 * sq; clay(g, run(12, (q) => bow([p.x - p.w * .26, p.t + H * 1.34], [tx - 7 * k, p.t + H * 1.24], [tx + p.w * .24 * curl, p.t + H * mix(1, .62, curl)], q)).map(([x, y]) => /** @type {P} */ ([x, y + (1 - f) * H * .5])), fw * 1.15); g.restore();
    }
    if (n < 2 && t >= SQ[n]) { n++; for (let i = 0; i < 14; i++) { const [x, y] = round(p, Math.random(), 2); F.dot('d', x, y, rnd(-70, 70), rnd(-90, 20), { c: [CLAY[1], CLAY[2]], r: rnd(1.2, 3) * k, fall: 520, life: rnd(.3, .55) }); } shove(S, p, { push: -4, far: 100, list: rest(w, p) }); }
    if (t > CRACK && t < RISE[1] && often(1.2)) { const x = p.x + rnd(-.55, .55) * W; F.puff('dust', x, p.t + H + 4, rnd(-30, 30), rnd(-70, -10), 4 * k, rnd(10, 16) * k, .4, { a: .7 }); F.dot('d', x, p.t + H, rnd(-60, 60), rnd(-160, -60), { c: [CLAY[0], CLAY[2]], r: rnd(1.4, 3) * k, fall: 520, life: .45 }); }
    // рука рассыпалась: комья летят своим весом, а что держали, уходит в знак
    if (t >= FALL) { const z = (t - FALL) / 1000; for (const c of pour) { const y = c.y + c.vy * z + 760 * z * z, a = 1 - part(z, .24, .46); if (a <= 0) continue; g.globalAlpha = a; clod(g, c.x + c.vx * z, y, c.r * mix(1, .7, part(z, 0, .4)), c.i); } g.globalAlpha = 1; if (t < FALL + 120) for (let i = times(2.4); i--;) F.puff('dust', p.x + rnd(-.5, .5) * W, p.y + rnd(-.5, .7) * H, rnd(-60, 60), rnd(-50, 40), 5 * k, rnd(12, 22) * k, .45, { a: .75 }); }
  } };
});

/** @type {Record<string, Scene>} */
export const HOLDS = {
  'shadow-blade': self.shadowBlade, 'spider-climb': self.spider, 'warp-sense': warpSense, 'pass-without-trace': traceless, 'spike-growth': spikeGrowth, skywrite,
  barkskin: self.barkskin, 'heat-metal': heatMetal, silence, 'beast-sense': calmHold(self.beastSense, 1150, 1.7), 'healing-spirit': healingSpirit, 'summon-beast': (w) => (/water/.test(String(w.opts?.creature)) ? summonBeast : spiritBeast)(w), 'alter-self': self.alterSelf,
  blur: self.blur, 'calm-emotions': calm, 'dragons-breath': self.dragonBreath, 'enlarge-reduce': self.enlarge, 'flame-blade': self.flameBlade, 'flaming-sphere': flamingSphere,
  levitate: self.levitate, 'maximilians-earthen-grasp': earthenGrasp,
};
/** @type {Record<string, [Way, number]>} */
export const WAYS = {
  'wither-and-bloom': [self.witherBloom, 1800], enthrall: [enthrall, 1620], 'borrowed-knowledge': [self.borrowed, 1290], 'find-traps': [findTraps, 2130], 'protection-from-poison': [self.poisonWard, 1420],
};
