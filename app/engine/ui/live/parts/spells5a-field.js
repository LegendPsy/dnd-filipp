// ЧАСТЬ «ЗАКЛИНАНИЯ 5 КРУГА, ПЕРВАЯ ПОЛОВИНА»: что случается С ПОЛЕМ и с тем, кто по нему ходит. Остальное: spells5a.js, spells5a-made.js.
//
// СЦЕНАРИИ
//  власть над ветрами (держим) — по листу плывут пушинки одуванчика, ветер по ним виден. Шквал: их срывает вбок, плитки полощутся, как бельё на
//    верёвке, волна за волной. Нисходящий: валится сверху, плитки прижало и расплющило, пушинки бьются о лист и разлетаются. Восходящий: плитки
//    всплыли и качаются, пушинки спиралью уходят вверх.
//  стена света (держим) — из щели во всю ширину встало полотно света. От него у плиток ниже легли длинные тени, ближние жмурятся и отодвигаются.
//    Полотно укоротилось с обоих концов и ушло в знак.
//  каменная стена (держим) — десять плит одна за другой, с грохотом, выламываются из щели зигзагом, пыль, соседей расталкивает. Плитка снизу
//    с разбега бьётся в стену и отлетает. Плиты складываются в знак.
//  облако смерти (держим) — тяжёлый жёлто-зелёный туман валом ползёт от нажатой по листу и стекает в щели. Кого накрыло, те позеленели и кашляют.
//  шаг через деревья (держим) — у нажатой вырос дуб, дупло открылось и проглотило её. Ком прошёл по стволу вниз, пробежал под листом по корню к
//    дальнему дубу, поднялся, и тот выплюнул плитку вместе с листьями. Тем же путём домой.
//  далёкий шаг (держим) — плитка тянется резинкой: передний край уже далеко, задний ещё дома, щёлк, и вся там. Ещё раз, ещё, и домой.
//  круг телепортации — мелок обвёл плитку кругом, поставил знаки, обвёл ещё раз. Лист внутри круга открылся окном в другой город: небо, крыши.
//    Плитка упала туда, стала точкой, вернулась. Окно закрылось, мел сдуло.
//  общение с природой — от нажатой по листу расходится живая земля: каждая плитка стала своим угодьем (лес, холмы, поле, озеро, луг с руинами),
//    в щелях бежит река, через всё идёт стадо. Постояло на один вдох и ушло обратно в нажатую.
//  притворство — вдоль рядов едут складные ширмы. Проехала ширма, а за ней все уже переодеты: волшебник, щёголь, пират, королева, огр. Поехала
//    назад, и все снова как были.

import { part, mix, inn, out, both, rnd, clamp, shove, RAMP } from '../kit.js';
import { often, timed, times } from './circle1-draw.js';
import { faraway } from './sorcerer-craft.js';
import { gust } from './sorcerer-draw.js';
import { LEAF, above, beats, cards, dust, fit, go, hump, twin } from './spells5a-kit.js';
import { TAU, at, chalk, fluff, hash, ink, leafScreen, line, oak, outfit, poly, pop, run, sign, slab, wash } from './spells5a-draw.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('../holds/world.js').Scene} Scene */
/** @typedef {import('../ways.js').Way} Way */
/** @typedef {[number, number]} P */
/** Свой холст под то, что рисуется раз или мягко. @param {number} w @param {number} h */
const pad = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return /** @type {CanvasRenderingContext2D} */ (c.getContext('2d')); };

/** @type {Scene} */
export const controlWinds = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k, f } = w, way = w.opts?.way || 'gusts', BLOW = 420, ms = 1660, N = Math.round(26 * Math.min(3, f)), all = [me, ...cards(w)], W = v.w + 120 * k, H = v.h + 120 * k;
  const seeds = Array.from({ length: N }, (_, i) => ({ x: v.l + v.w * hash(i * 1.3), y: v.t + v.h * hash(i * 2.9 + 1), r: mix(9, 15, hash(i * 4.1)) * k, s: hash(i * 7.7), a: hash(i * 5.9) * TAU })), wrap = (/** @type {number} */ x, /** @type {number} */ L) => ((x % L) + L) % L;
  // сколько ветра прошло к часу t: сперва тишина, потом порывами
  const blown = (/** @type {number} */ t) => { const u = Math.max(0, t - BLOW) / 1000; return u < .18 ? u * u / .36 : u - .09 + .05 * Math.sin(u * 9); };
  /** @param {typeof seeds[0]} s @param {number} t @returns {[number, number, number]} */
  const spot = (s, t) => { const b = blown(t), idle = t / 1000, X = s.x + Math.sin(idle * 1.4 + s.a) * 9 * k, Y = s.y + idle * 14 * k; if (way === 'gusts') { const x = v.l - 60 * k + wrap(X - v.l + 60 * k + b * (900 + 500 * s.s) * Math.max(1, f * .8), W); return [x, Y + Math.sin(x / (70 * k) + s.a) * 13 * k * Math.min(1, b * 4), Math.min(1.25, b * 6) + .2 * Math.sin(t / 60 + s.a)]; } if (way === 'downdraft') { const y = v.t - 60 * k + wrap(Y - v.t + 60 * k + b * (760 + 420 * s.s), H); return [X, y, .12 * Math.sin(t / 60 + s.a)]; } const u = Math.min(1, b * 3), up = wrap(v.t + v.h + 60 * k - Y + b * (520 + 380 * s.s), H), R = mix(0, 34 + 26 * s.s, u) * k; return [X + Math.sin(t / 190 + s.a) * R, v.t + v.h + 60 * k - up, Math.cos(t / 190 + s.a) * .5 * u]; };
  return { ms, begin() {
    for (const p of all) { const d = way === 'gusts' ? (p.x - v.l) / v.w * 170 : Math.abs(p.y - v.t) / v.h * 120, T0 = BLOW + d, T1 = ms + 260;
      if (way === 'gusts') S.move(p.el, Array.from({ length: 46 }, (_, i) => { const u = i / 45, t = mix(T0, T1, u), z = Math.sin(Math.PI * Math.min(1, u * 1.02)) ** .5, wv = Math.sin(t / 74 - p.x / (60 * k) - p.y / (110 * k)); return { transform: `translate(${((7 + 5 * wv) * z).toFixed(1)}px, ${(wv * 2.5 * z).toFixed(1)}px) skewY(${(wv * 4.6 * z).toFixed(2)}deg) scaleX(${(1 - .035 * z * (1 + wv)).toFixed(3)})` }; }).concat({ transform: 'none' }), { delay: T0, duration: T1 - T0 });
      else if (way === 'downdraft') go(w, p, T0, T1, (t) => { const z = pop(part(t, T0, T0 + 170)) * (1 - both(part(t, ms, T1))), j = Math.sin(t / 15 + p.x) * z; return { y: 5 * k * z + j * .8, sx: 1 + .035 * z, sy: 1 - .17 * z + .012 * j }; }, 60);
      else go(w, p, T0, T1, (t) => { const z = pop(part(t, T0, T0 + 330)) * (1 - inn(part(t, ms - 20, T1 - 40), 1.6)); return { y: -(13 + 5 * hash(p.x)) * k * z + 3 * Math.sin(t / 150 + p.x) * z, x: 2.5 * Math.sin(t / 210 + p.y) * z, r: 2.4 * Math.sin(t / 190 + p.x * 3) * z }; }, 60); }
  }, step(t, o) {
    const force = part(t, BLOW, BLOW + 160) * (1 - part(o, -80, 160));
    if (way === 'updraft' && force > 0) w.gaps(lo, () => { for (const p of all) { lo.fillStyle = `rgba(8, 5, 12, ${.22 * force})`; lo.beginPath(); lo.roundRect(p.l + 5, p.t + 9, p.w, p.h, 12); lo.fill(); } });
    // струи: длинные, плавные, по ходу ветра
    if (force > 0) for (let i = 0, n = Math.round((way === 'gusts' ? 9 : 10) * Math.min(2.4, way === 'gusts' ? 1 + (v.h / 900 - 1) * .5 : f)); i < n; i++) {
      const c = (t - BLOW) / 520 + hash(i * 3), q = c % 1, m = Math.floor(c), s = hash(i * 5 + m * 7), len = .34; let pts;
      if (way === 'gusts') { const Y = v.t + v.h * ((i + s) / n), X = (/** @type {number} */ u) => mix(v.l - v.w * .45, v.l + v.w * 1.1, q) + u * v.w * len; pts = run(14, (u) => { const curl = u > .8 ? (u - .8) * 5 : 0; return [X(u) - curl * curl * 16 * k, Y + Math.sin(X(u) / (90 * k) + i) * 10 * k - Math.sin(curl * 2.6) * 15 * k * (i % 3 === 0 ? 1 : 0)]; }); }
      else if (way === 'downdraft') { const X = v.l + v.w * ((i + s) / n), Y = mix(v.t - v.h * .4, v.t + v.h, q); pts = run(14, (u) => { const y = Y + u * v.h * .3, end = part(u, .72, 1); return [X + (i % 2 ? 1 : -1) * 34 * k * end * end + Math.sin(u * 5 + i) * 3 * k, y - 9 * k * end * end]; }); }
      else { const X = v.l + v.w * ((i + s) / n), Y = mix(v.t + v.h * 1.2, v.t - v.h * .3, q); pts = run(20, (u) => [X + Math.sin(u * 7 + t / 170 + i) * 24 * k * (.5 + u * .8), Y - u * v.h * .26]); }
      gust(g, /** @type {P[]} */ (pts), 6.5 * k, .72 * force * Math.sin(q * Math.PI) ** .5);
    }
    for (const s of seeds) { const [X, Y, r] = spot(s, Math.min(t, ms + 60)), [x, y, z] = w.pull(X, Y, o - s.s * 110); if (z >= 1) continue; at(g, x, y, r + z * 4, 1 - z * .7, 1 - z * .7, () => fluff(g, s.r, Math.min(1, part(t, s.s * 200, s.s * 200 + 220)))); }
    if (way === 'downdraft' && force > .5 && often(.5 * f)) { const p = all[(Math.random() * all.length) | 0], m = Math.random() < .5 ? -1 : 1; F.puff('dust', p.x + m * p.w * .5, p.t + p.h, m * rnd(60, 150), rnd(-12, 6), 4 * k, rnd(9, 15) * k, .32, { a: .6 }); }
  } };
});

/** Самая длинная щель между рядами плиток возле нажатой: где встать стене. @param {World} w @param {number} up сколько над ней нужно места */
const slit = (w, up) => { const { me, view: v } = w, all = [me, ...cards(w)], ys = [...new Set(all.flatMap((p) => [Math.round(p.t - 4), Math.round(p.t + p.h + 4)]))].filter((y) => y - v.t > up && y < v.t + v.h - 14 && !all.some((p) => y > p.t + 6 && y < p.t + p.h - 6)); return ys.sort((a, b) => Math.abs(a - me.t - me.h) - Math.abs(b - me.t - me.h))[0] ?? clamp(me.t + me.h + 5, v.t + up, v.t + v.h - 14); };

/** @type {Scene} */
export const wallOfLight = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, H = clamp(v.h * .17, 58 * k, 104 * k), Y = slit(w, H * .8), UP = [70, 470], ms = 1560, below = cards(w).concat(me).filter((p) => p.t > Y - 8), aboveIt = cards(w).concat(me).filter((p) => p.t + p.h < Y + 8), X0 = me.x, reach = (/** @type {number} */ t) => out(part(t, ...(/** @type {P} */ (UP))), 1.7);
  const lit = (/** @type {Tile} */ p) => UP[0] + 60 + Math.abs(p.x - X0) / v.w * 330;
  return { ms, begin() {
    go(w, me, 0, 260, (t) => ({ y: 5 * hump(t, 0, 120) - 6 * hump(t, 110, 260) }));
    for (const p of cards(w)) { const d = Math.min(Math.abs(p.t - Y), Math.abs(p.t + p.h - Y)); if (d > p.h * 1.7) continue; const s = p.t > Y - 8 ? 1 : -1, z = 1 - d / (p.h * 2.2), T0 = lit(p); go(w, p, T0, ms + 300, (t) => { const q = pop(part(t, T0, T0 + 190)) * (1 - both(part(t, ms, ms + 300))), b = Math.sin(t / 110 + p.x) * .5 * q; return { y: s * 7 * k * z * q + b, sy: 1 - .15 * z * q, r: b * .6 }; }, 44); S.move(p.el, [{ filter: 'none' }, { filter: `brightness(${1 + .75 * z}) saturate(.8)`, offset: .14 }, { filter: `brightness(${1 + .55 * z}) saturate(.85)`, offset: .72 }, { filter: 'none' }], { delay: T0, duration: ms + 320 - T0 }); }
  }, step(t, o) {
    const r = reach(t), shrink = both(part(o, -40, 300)), a = mix(v.l, X0, (1 - r)), b = mix(v.l + v.w, X0, (1 - r)), L = mix(a, clamp(w.c.x, v.l, v.l + v.w) - 12 * k, shrink), R = mix(b, clamp(w.c.x, v.l, v.l + v.w) + 12 * k, shrink), gone = part(o, 300, 470), [cx, cy, z] = w.pull((L + R) / 2, Y, o - 240), h = H * pop(part(t, 40, 330)) * (1 - z * .9) * (1 + .025 * Math.sin(t / 70)), on1 = part(t, 60, 300) * (1 - part(o, 60, 300));
    // длинные тени: свет стоит за спиной, тень тянется от него и чем дальше, тем мягче
    if (on1 > 0) w.gaps(lo, () => {
      const l = lo.createLinearGradient(0, Y, 0, Y + 260 * k); l.addColorStop(0, `rgba(255, 238, 176, ${.62 * on1})`); l.addColorStop(1, 'rgba(255, 226, 140, 0)'); lo.fillStyle = l; lo.fillRect(L, Y, R - L, 260 * k); const l2 = lo.createLinearGradient(0, Y, 0, Y - 190 * k); l2.addColorStop(0, `rgba(255, 238, 176, ${.5 * on1})`); l2.addColorStop(1, 'rgba(255, 226, 140, 0)'); lo.fillStyle = l2; lo.fillRect(L, Y - 190 * k, R - L, 190 * k);
      for (const [list, s] of /** @type {[Tile[], number][]} */ ([[below, 1], [aboveIt, -1]])) for (const p of list) { const far = s > 0 ? p.t - Y : Y - p.t - p.h; if (far > 190 * k || p.x < L || p.x > R) continue; const y0 = s > 0 ? p.t + p.h - 6 : p.t + 6, len = (70 + far * .5) * k * on1, sp = (p.x - X0) / v.w * 46 * k, c = lo.createLinearGradient(0, y0, 0, y0 + s * len); c.addColorStop(0, `rgba(16, 9, 26, ${.74 * on1})`); c.addColorStop(1, 'rgba(16, 9, 26, 0)'); poly(lo, [[p.l + 2, y0], [p.l + p.w - 2, y0], [p.l + p.w + sp + 10 * k, y0 + s * len], [p.l + sp - 10 * k, y0 + s * len]], true); lo.fillStyle = c; lo.fill(); }
    });
    if (gone >= 1 || t < 40) return; const l0 = z > 0 ? cx - (R - L) / 2 * (1 - z) : L, r0 = z > 0 ? cx + (R - L) / 2 * (1 - z) : R, y = z > 0 ? cy : Y;
    g.save(); g.globalAlpha = 1 - gone; const m = g.createLinearGradient(0, y - h, 0, y + 6); m.addColorStop(0, 'rgba(255, 240, 180, 0)'); m.addColorStop(.18, 'rgba(255, 236, 164, .4)'); m.addColorStop(.7, 'rgba(255, 246, 206, .72)'); m.addColorStop(1, 'rgba(255, 255, 244, .98)'); g.beginPath(); g.moveTo(l0, y + 3); const n = Math.max(6, Math.round((r0 - l0) / (13 * k))); for (let i = 0; i <= n; i++) { const x = mix(l0, r0, i / n), u = Math.min(1, Math.min(x - l0, r0 - x) / (30 * k) + .25); g.lineTo(x, y - h * u * (.9 + .08 * Math.sin(x / (17 * k) + t / 95) + .05 * Math.sin(x / (7 * k) - t / 60))); } g.lineTo(r0, y + 3); g.closePath(); g.fillStyle = m; g.fill();
    // нити света в полотне, медленно плывут вверх
    g.beginPath(); g.rect(l0, y - h, r0 - l0, h); g.clip(); for (let i = 0, c = Math.round((r0 - l0) / (15 * k)); i < c; i++) { const x = l0 + (i + hash(i)) * 15 * k, u = (t / 900 + hash(i * 3)) % 1; g.strokeStyle = `rgba(255, 255, 240, ${.75 * Math.sin(u * Math.PI)})`; g.lineWidth = 1.6 * k; g.beginPath(); g.moveTo(x, y - h * u * .8); g.lineTo(x, y - h * (u * .8 + .22)); g.stroke(); } g.restore();
    g.save(); g.globalAlpha = 1 - gone; g.lineCap = 'round'; for (const [lw, c] of /** @type {[number, string][]} */ ([[7 * k, 'rgba(255, 224, 130, .7)'], [2.6 * k, '#fffef2']])) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(l0, y); g.lineTo(r0, y); g.stroke(); } g.restore();
    if (r < 1) for (const x of [L, R]) for (let i = times(1.4); i > 0; i--) F.spark(x, Y - rnd(0, h), rnd(-90, 90), rnd(-160, 20), 'rad', { life: rnd(.2, .45) }); else if (o < 0 && often(.4)) F.spark(rnd(L, R), Y - rnd(0, h * .6), rnd(-10, 10), rnd(-90, -30), 'rad', { life: .6, fall: -20 });
  } };
});

/**
 * Где поставить стену высотой H: там, где она закроет меньше всего плиток (нажатую почти никогда), поближе к нажатой.
 * @param {World} w @param {number} H @param {number} low сколько оставить под ней @returns {number}
 */
function spare(w, H, low) {
  const { me, view: v } = w, all = cards(w), cost = (/** @type {number} */ y) => all.reduce((n, p) => n + Math.max(0, Math.min((p.t + p.h), y) - Math.max(p.t, y - H)) * (p.el === me.el ? 5 : 2), Math.min(Math.abs(y - me.t), Math.abs(y - H - (me.t + me.h))) * .25);
  let best = v.t + H + 12, sum = Infinity;
  for (let y = best; y < v.t + v.h - low; y += 4) { const c = cost(y); if (c < sum) { sum = c; best = y; } }
  return best;
}

/** @type {Scene} */
export const wallOfStone = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, n = 10, W = (v.w - 8) / n, H = clamp(W * 1.35, 58 * k, Math.min(118 * k, v.h * .2)), Y = spare(w, H, 24 * k), T = (/** @type {number} */ i) => 70 + i * 74, LAST = T(n - 1) + 150, d = 11 * k, left = me.x < v.x, order = Array.from({ length: n }, (_, i) => (left ? i : n - 1 - i)), others = cards(w).filter((p) => p.el !== me.el), off = (/** @type {Tile} */ p) => (p.t > Y - 4 ? p.t - Y : Y - H - (p.t + p.h)), low = others.filter((p) => p.t > Y - 4 || (p.t + p.h) < Y - H * .6).sort((a, b) => off(a) + (a.t > Y - 4 ? 0 : 200) + Math.abs(a.x - v.x) * .5 - off(b) - (b.t > Y - 4 ? 0 : 200) - Math.abs(b.x - v.x) * .5)[0], side = low && low.t < Y - 4 ? -1 : 1, foot = side > 0 ? Y + 4 : Y - H, RAM = LAST + 60, HIT = RAM + 260, ms = HIT + 360;
  const zig = (/** @type {number} */ i) => (i % 2 ? 6 : -6) * k, land = beats(order.map((_, i) => T(i) + 90), (i) => { const c = order[i], x = v.l + 4 + W * (c + .5), y = Y + zig(c); for (let j = 0; j < 7; j++) F.shard(x + rnd(-.5, .5) * W, y, rnd(-130, 130), rnd(-250, -60), rnd(2, 5) * k, ['#8c837b', '#c9c1b6', '#2f2a28'], { life: rnd(.35, .7) }); dust(w, x, y, W * .5, 5); shove(S, { x, y: y - H * .2 }, { push: 7, far: 110 * k, ms: 240 }); });
  const ram = beats([HIT], () => { if (!low) return; const y = foot; dust(w, low.x, y, low.w * .5, 14); for (let j = 0; j < 10; j++) F.shard(low.x + rnd(-20, 20), y - rnd(0, H * .4), rnd(-120, 120), rnd(-120, 40), rnd(1.6, 3.6) * k, ['#8c837b', '#c9c1b6', '#2f2a28'], { life: rnd(.3, .6) }); });
  return { ms, begin() { go(w, me, 0, 250, (t) => ({ y: -8 * hump(t, 0, 110) + 6 * hump(t, 100, 250), sy: 1 - .08 * hump(t, 100, 250) })); if (low) { const run1 = side * clamp(side > 0 ? low.t - Y - 4 * k : Y - H * .94 - (low.t + low.h), 5, 60 * k), back = side * 18 * k; go(w, low, RAM - 100, HIT + 420, (t) => { const wind = both(part(t, RAM - 100, RAM + 60)) * (1 - inn(part(t, RAM + 60, HIT), 1)), hit = inn(part(t, RAM + 60, HIT), 2.4), off = part(t, HIT, HIT + 420); return { y: t < HIT ? back * wind - run1 * hit : -run1 * (1 - out(off, 3)) + side * 11 * k * hump(off, 0, .8), r: t < HIT ? 0 : 7 * Math.sin(off * 9) * (1 - off), sx: 1 + .07 * hump(t, HIT - 30, HIT + 110), sy: 1 - .14 * hump(t, HIT - 30, HIT + 110) }; }, 60); } }, step(t, o) {
    land(t); ram(t); order.slice().sort((a, b) => zig(a) - zig(b)).forEach((c) => {
      const i = order.indexOf(c), q = part(t, T(i), T(i) + 150); if (q <= 0) return; const h = H * mix(.88, 1.06, hash(c * 3)) * (1 - (1 - q) ** 3 * Math.cos(q * 6)), x = v.l + 4 + W * c, y = Y + zig(c), [a, b, z] = w.pull(x + W / 2, y, o - (n - 1 - i) * 13); if (z >= 1) return; const j = hump(t, HIT, HIT + 160) * (Math.abs(x + W / 2 - (low?.x || -999)) < W * 1.6 ? 1 : 0);
      at(g, a - W / 2 * (1 - z * .92), b - 3 * j, 0, 1 - z * .92, 1 - z * .92, () => slab(g, W + 1.5, h, d, c + 2));
      if (q < 1 || o < 0) { const e = Math.min(1, q * 2) * (1 - part(o, -20, 40)); g.save(); g.globalAlpha = e; g.fillStyle = '#4a423d'; for (let r = 0; r < 4; r++) { g.beginPath(); g.ellipse(x + W * (r + .3 + .4 * hash(r + c * 4)) / 4, y + 1, W * .13, 3.6 * k * mix(.6, 1.2, hash(r * 3 + c)), 0, 0, TAU); g.fill(); } g.restore(); }
    });
  } };
});

/** @type {Scene} */
export const cloudkill = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, POUR = 90, FULL = 980, ms = 1620, R = Math.max(150 * k, Math.hypot(Math.max(me.x - v.l, v.l + v.w - me.x), Math.max(me.y - v.t, v.t + v.h - me.y)) * .93), Q = .36, st = Math.max(52 * k, Math.sqrt(v.w * v.h / 150)), nx = Math.ceil(v.w / st) + 1, ny = Math.ceil(v.h / st) + 1, M = st * 2.7, s2 = pad((v.w + M * 2) * Q, (v.h + M * 2) * Q), sky = s2.canvas;
  const all = Array.from({ length: nx * ny }, (_, i) => { const x = v.l + (i % nx + .1 + .8 * hash(i) - .5) * st, y = v.t + (Math.floor(i / nx) + .1 + .8 * hash(i + 3) - .5) * st, d = Math.hypot(x - me.x, y - me.y); return { x, y, d, ux: (x - me.x) / (d || 1), uy: (y - me.y) / (d || 1), r: st * (1.1 + .5 * hash(i + 5)), w: hash(i + 9) - .5, s: hash(i + 13) }; }).sort((a, b) => b.d - a.d);
  const pic = [0, 1, 2].map((n) => { const x = pad(128, 128); for (let i = 0; i < 22; i++) { const a = hash(i + n * 20 + 3) * TAU, d = 32 * hash(i * 3 + n * 20 + 1) ** .6, r = 22 + 16 * hash(i * 7 + n), X = 64 + Math.cos(a) * d, Y = 64 + Math.sin(a) * d * .8, up = 1 - (Y - 30) / 90, l = x.createRadialGradient(X - r * .25, Y - r * .4, 0, X, Y, r); l.addColorStop(0, `rgba(${Math.round(mix(62, 178, up))}, ${Math.round(mix(74, 182, up))}, ${Math.round(mix(30, 88, up))}, .3)`); l.addColorStop(.6, `rgba(${Math.round(mix(50, 142, up))}, ${Math.round(mix(62, 150, up))}, ${Math.round(mix(26, 60, up))}, .17)`); l.addColorStop(1, 'rgba(96, 112, 44, 0)'); x.fillStyle = l; x.fillRect(0, 0, 128, 128); } return x.canvas; });
  const when = (/** @type {Tile} */ p) => POUR + (FULL - POUR) * (Math.hypot(p.x - me.x, p.y - me.y) / R) ** 1.1;
  return { ms, begin() {
    go(w, me, 0, 480, (t) => ({ x: Math.sin(t / 15) * .9 * hump(t, 0, 480), sy: 1 - .09 * hump(t, 0, 200), sx: 1 + .04 * hump(t, 0, 200) }));
    for (const [i, p] of cards(w).entries()) { const T0 = when(p); if (T0 > ms - 260) continue; S.move(p.el, [{ filter: 'none' }, { filter: 'saturate(.55) sepia(.75) hue-rotate(28deg) brightness(.92)', offset: .3 }, { filter: 'saturate(.55) sepia(.75) hue-rotate(28deg) brightness(.92)', offset: .75 }, { filter: 'none' }], { delay: T0, duration: ms + 380 - T0 }); for (let c = 0, T1 = T0 + 130 + 200 * hash(i); c < 3 && T1 < ms - 60; c++, T1 += 270 + 160 * hash(i + c * 5)) S.move(p.el, [{ transform: 'none' }, { transform: `translate(${i % 2 ? 4 : -4}px, 5px) rotate(${i % 2 ? 3 : -3}deg) scale(1.02, .92)`, offset: .22 }, { transform: 'translateY(-2px) scale(.99, 1.03)', offset: .4 }, { transform: `translate(${i % 2 ? 3 : -3}px, 4px) rotate(${i % 2 ? 2 : -2}deg) scale(1.02, .94)`, offset: .6 }, { transform: 'none' }], { delay: T1, duration: 250, easing: 'ease-out' }); }
  }, step(t, o) {
    if (t < POUR) return; const front = R * part(t, POUR, FULL) ** .9; s2.setTransform(1, 0, 0, 1, 0, 0); s2.clearRect(0, 0, sky.width, sky.height); let any = false;
    for (const [i, c] of all.entries()) {
      if (c.d > R * (.92 + .12 * c.s)) continue; const far = Math.min(c.d, front * (.84 + .26 * c.s)), z = front / Math.max(1, c.d), a = Math.min(1, z * 1.6); if (a <= .05) continue; any = true;
      // вал катится низко: передние клубы переваливаются через себя, задние оседают
      const roll = (1 - part(z, .85, 1.5)) * 9 * k, x = me.x + c.ux * far + Math.sin(t / 150 + c.s * 9) * (roll + 5 * k) + c.w * 20 * k, y = me.y + c.uy * far + Math.cos(t / 130 + c.s * 9) * roll * .7 + 10 * k * part(t, FULL, ms), r = c.r * mix(.3, 1, Math.min(1, far / (110 * k))) * (1 + .14 * (1 - part(z, .9, 1.3))), an = c.w * t / 330 + c.s * 6 + far / (r * 1.6) * .5, co = Math.cos(an) * Q, si = Math.sin(an) * Q;
      s2.globalAlpha = a; s2.setTransform(co, si, -si, co, (x - v.l + M) * Q, (y - v.t + M) * Q); s2.drawImage(pic[i % 3], -r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
    }
    if (!any) return; const z = o <= 0 ? 0 : inn(part(o, 0, 460), 1.8), K = 1 - z * .97, put = (/** @type {CanvasRenderingContext2D} */ q, /** @type {number} */ a) => { if (a <= .01) return; q.save(); q.globalAlpha = a; q.translate(w.c.x, w.c.y); q.rotate(z * 1.4); q.scale(K, K); q.translate(-w.c.x, -w.c.y); q.beginPath(); q.rect(v.l, v.t, v.w, v.h); q.clip(); q.drawImage(sky, v.l - M, v.t - M, v.w + M * 2, v.h + M * 2); q.restore(); };
    // сперва накрывает плитки, потом стекает с них и стоит в щелях
    const sink = both(part(t, FULL - 260, FULL + 260)); w.gaps(lo, () => put(lo, 1)); if (z > 0) put(lo, Math.min(1, z * 5)); put(g, mix(.86, .36, sink) + .4 * z);
    if (o < 0 && often(.3)) { const a = Math.random() * TAU, d = Math.random() * front * .8; F.puff('poi', me.x + Math.cos(a) * d, me.y + Math.sin(a) * d, rnd(-14, 14), rnd(-34, -8), 4 * k, 14 * k, .6, { a: .45 }); }
  } };
});

/** @type {Scene} */
export const treeStride = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, H = clamp(v.h * .23, 96 * k, 132 * k), far = faraway(w, Math.max(230 * k, Math.min(v.w * .6, 520))), T = twin(w, me), stand = (/** @type {Tile} */ p, /** @type {number} */ s) => fit(w, p.x + s * p.w * .28, p.t + p.h + 4 * k, H * .4, H * 1.1), sd = Math.sign(far.x - me.x) || (me.x < v.x ? 1 : -1), A = stand(me, sd), B = far.el === me.el ? fit(w, me.x + sd * 150 * k, me.t + me.h + 90 * k, H * .4, H * 1.1) : stand(far, -sd), GROW = [70, 330], EAT = [430, 600], RUN = [700, 960], SPIT = [1060, 1250], BITE = [1420, 1560], HOME = [1640, 1850], OUT = [1930, 2100], ms = 2140, D = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const mouth = (/** @type {P} */ c) => /** @type {P} */ ([c[0], c[1] - H * .62 * .55]), Am = mouth(A), Bm = mouth(B), out1 = /** @type {P} */ ([clamp(B[0] - sd * H * .1, v.l + me.w / 2, v.l + v.w - me.w / 2), Math.min(B[1] - me.h * .1, v.t + v.h - me.h / 2 - 4)]);
  // корень под листом: идёт дугой, на нём бугор
  const root = run(30, (q) => [mix(A[0], B[0], q) + Math.sin(q * 9) * 7 * k * Math.sin(q * Math.PI), mix(A[1], B[1], q) + Math.sin(q * Math.PI) * Math.min(26 * k, D * .12) + Math.sin(q * 13) * 3 * k]);
  const tick = beats([GROW[0], GROW[0] + 60, EAT[1], RUN[0], RUN[1], SPIT[0], SPIT[1], BITE[1], OUT[0], OUT[1]], (i) => { if (i < 2) { const c = i ? B : A; for (let j = 0; j < 12; j++) F.shard(c[0] + rnd(-14, 14), c[1], rnd(-110, 110), rnd(-230, -60), rnd(2, 4.6) * k, ['#7a5a3a', '#a5825a', '#3a2a1c'], { life: rnd(.4, .7) }); } if (i === 5 || i === 8) { const c = i === 5 ? Bm : Am; for (let j = 0; j < 22; j++) F.dot('s', c[0], c[1], rnd(-180, 180), rnd(-240, 20), { ramp: LEAF, r: rnd(1.4, 3.2), life: rnd(.5, .9), fall: 220, drag: 1.8 }); } if (i === 6) { dust(w, out1[0], out1[1] + me.h / 2, me.w * .45, 12); shove(S, { x: out1[0], y: out1[1] }, { push: 9, far: 170, list: cards(w).map((n) => n.el) }); } if (i === 9) { T.put(.9); dust(w, me.x, me.t + me.h, me.w * .45, 12); } });
  return { ms, begin() { T.take(); }, step(t, o) {
    tick(t); const lump = t < BITE[1] ? both(part(t, ...(/** @type {P} */ (RUN)))) : 1 - both(part(t, ...(/** @type {P} */ (HOME)))), under = (t > EAT[1] && t < SPIT[0]) || (t > BITE[1] && t < OUT[0]), grown = part(t, 180, 480), rot = part(o, 0, 260);
    if (grown > 0 && rot < 1) for (const [d, c] of /** @type {[number, string][]} */ ([[3, '#2a1a10'], [0, '#6d4a2c'], [-3.2, '#a97f50']])) { g.lineCap = 'round'; for (let i = 1; i <= 30; i++) { const u = i / 30, near = Math.min(u, 1 - u) * 2; if (near > grown || near < rot * 0 + (rot > 0 ? 1 - (1 - rot) : 0)) continue; const fat = under ? 12 * k * Math.exp(-(((u - lump) / .06) ** 2)) : 0; g.beginPath(); g.moveTo(...root[i - 1]); g.lineTo(...root[i]); g.lineWidth = Math.max(1, 5 * k + fat + d * (d > 0 ? 1 : k)); g.strokeStyle = c; g.stroke(); } }
    const stem = (/** @type {number} */ a, /** @type {number} */ b, /** @type {boolean} */ dn) => { const q = part(t, a, b); return q <= 0 || q >= 1 ? -1 : dn ? 1 - q : q; }, gulpA = Math.max(stem(EAT[1] - 30, RUN[0], true), stem(HOME[1], OUT[0], false)), gulpB = Math.max(stem(RUN[1], SPIT[0], false), stem(BITE[1] - 30, HOME[0], true));
    const open = (/** @type {number[][]} */ l) => l.reduce((a, [p, q]) => a + part(t, p - 110, p) * (1 - part(t, q, q + 70)), 0), pA = w.pull(A[0], A[1], o), pB = w.pull(B[0], B[1], o - 40);
    if (pB[2] < 1) at(g, pB[0], pB[1], 0, 1 - pB[2] * .95, 1 - pB[2] * .95, () => oak(g, H, part(t, GROW[0] + 60, GROW[1] + 60), gulpB, open([SPIT, BITE]), t, .02 * Math.sin(t / 160) - sd * .1 * hump(t, SPIT[0] - 60, SPIT[0] + 140))); if (pA[2] < 1) at(g, pA[0], pA[1], 0, 1 - pA[2] * .95, 1 - pA[2] * .95, () => oak(g, H, part(t, ...(/** @type {P} */ (GROW))), gulpA, open([EAT, OUT]), t, .02 * Math.sin(t / 170) + sd * .1 * hump(t, OUT[0] - 60, OUT[0] + 140)));
    // сама плитка: в дупло, из дупла, постояла у дальнего дуба, обратно
    if (!T.away) return; const sit = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z, /** @type {number} */ r) => T.draw(g, { x: x - me.x, y: y - me.y, sx: z, sy: z, r }); if (t < EAT[1]) { const q = inn(part(t, ...(/** @type {P} */ (EAT))), 1.5); sit(mix(me.x, Am[0], q), mix(me.y, Am[1], q) - hump(t, EAT[0], EAT[1]) * 18 * k, 1 - .88 * q, sd * 14 * q); } else if (t >= SPIT[0] && t < BITE[1]) { const a = out(part(t, ...(/** @type {P} */ (SPIT))), 1.6), b = inn(part(t, ...(/** @type {P} */ (BITE))), 1.5), q = a - b; sit(mix(Bm[0], out1[0], q), mix(Bm[1], out1[1], q) - (hump(t, SPIT[0], SPIT[1]) + hump(t, BITE[0], BITE[1])) * 18 * k, mix(.12, 1, q), 14 * (1 - q) + 3 * Math.sin((t - SPIT[1]) / 60) * hump(t, SPIT[1], BITE[0])); } else if (t >= OUT[0]) { const q = out(part(t, ...(/** @type {P} */ (OUT))), 1.6); sit(mix(Am[0], me.x, q), mix(Am[1], me.y, q) - hump(t, OUT[0], OUT[1]) * 18 * k, mix(.12, 1, q), -14 * (1 - q)); }
   
  } };
});

/** @type {Scene} */
export const farStep = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, T = twin(w, me), far = cards(w), inside = (/** @type {number} */ x, /** @type {number} */ y) => /** @type {P} */ ([clamp(x, v.l + me.w / 2 + 4, v.l + v.w - me.w / 2 - 4), clamp(y, v.t + me.h / 2 + 4, v.t + v.h - me.h / 2 - 4)]), take = (/** @type {P[]} */ got) => far.slice().sort((a, b) => { const s = (/** @type {Tile} */ p) => Math.min(...got.map((c) => Math.hypot(p.x - c[0], p.y - c[1]))); return s(b) - s(a); })[0];
  /** @type {P[]} */ const stops = [[me.x, me.y]]; while (stops.length < 3) { const n = take(stops); stops.push(n ? inside(n.x, n.y) : inside(me.x + (stops.length % 2 ? 120 : -120) * k, me.y + 80 * k * stops.length)); } stops.push([me.x, me.y]);
  const HOP = 390, WAIT = 110, T0 = (/** @type {number} */ i) => 110 + i * (HOP + WAIT), ms = T0(2) + HOP + 80;
  /** Передний край и задний: кто где. @param {number} i @param {number} t */
  const ends = (i, t) => { const q = part(t, T0(i), T0(i) + HOP), [a, b] = [stops[i], stops[i + 1]], f0 = out(part(q, .1, .5), 2.2), b0 = inn(part(q, .52, .94), 2.6); return { f: /** @type {P} */ ([mix(a[0], b[0], f0), mix(a[1], b[1], f0)]), b: /** @type {P} */ ([mix(a[0], b[0], b0), mix(a[1], b[1], b0)]), pull: f0 - b0 }; };
  const tick = beats([0, 1, 2].flatMap((i) => [T0(i) + HOP * .5, T0(i) + HOP * .94]), (j) => { const i = j >> 1, c = stops[i + 1]; if (j % 2) { shove(S, { x: c[0], y: c[1] }, { push: 12, far: 190, list: far.map((n) => n.el) }); for (let q = 0; q < 26; q++) { const a = q / 26 * TAU; F.spark(c[0] + Math.cos(a) * me.w * .5, c[1] + Math.sin(a) * me.h * .5, Math.cos(a) * rnd(60, 260), Math.sin(a) * rnd(60, 260), 'force', { life: rnd(.2, .5) }); } if (i === 2) T.put(1); } else for (let q = 0; q < 8; q++) F.spark(c[0] + rnd(-.5, .5) * me.w, c[1] + rnd(-.5, .5) * me.h, rnd(-80, 80), rnd(-80, 80), 'force', { life: .3 }); });
  // где стояла, остаётся её след-рамка: он и уйдёт в знак
  return { ms, begin() { T.take(); }, step(t, o) {
    tick(t); stops.slice(0, 3).forEach(([x, y], i) => { const a = part(t, T0(i) + HOP * .9, T0(i) + HOP), [X, Y, z] = w.pull(x, y, o - i * 40); if (a <= 0 || z >= 1) return; at(g, X, Y, 0, 1 - z * .95, 1 - z * .95, () => { g.globalAlpha = .75 * a * (1 - .5 * z); g.setLineDash([9 * k, 6 * k]); g.lineDashOffset = -t / 40; for (const [lw, c] of /** @type {[number, string][]} */ ([[4.5, 'rgba(40, 24, 96, .8)'], [2, '#b9a4ff']])) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.roundRect(-me.w / 2 + 3, -me.h / 2 + 3, me.w - 6, me.h - 6, 10); g.stroke(); } }); });
    const pic = T.pic; if (!T.away || !pic) return; const i = clamp(Math.floor((t - T0(0)) / (HOP + WAIT)), 0, 2), e = ends(i, t), dx = e.f[0] - e.b[0], dy = e.f[1] - e.b[1], L = Math.hypot(dx, dy);
    const crouch = t < T0(i) + HOP * .1 ? part(t, T0(i) - 90, T0(i) + HOP * .1) : 0, snap = hump(t, T0(i) + HOP * .9, T0(i) + HOP + 100), A = stops[i], B = stops[i + 1], ax = Math.sign(B[0] - A[0]), ay = Math.sign(B[1] - A[1]);
    if (L < 2) { T.draw(g, { x: e.f[0] - me.x - ax * 6 * crouch, y: e.f[1] - me.y - ay * 6 * crouch, sx: 1 - .08 * crouch + .1 * snap, sy: 1 + .04 * crouch - .1 * snap }); return; }
    // резинка: снимок режется поперёк хода, ломтики раздвинуты от заднего края к переднему, в середине лента тоньше
    const flat = Math.abs(dx) >= Math.abs(dy), N = 46, thin = 1 - .42 * Math.min(1, L / (240 * k)), side = flat ? ax : ay, W = me.w, H = me.h; g.save();
    for (let j = 0; j < N; j++) { const s0 = j / N, s1 = (j + 1) / N, u = side > 0 ? (s0 + s1) / 2 : 1 - (s0 + s1) / 2, cx = mix(e.b[0], e.f[0], u), cy = mix(e.b[1], e.f[1], u), z = mix(1, thin, Math.sin(u * Math.PI) ** .7); if (flat) { const x = cx + ((s0 + s1) / 2 - .5) * W, ww = W / N + Math.abs(dx) / N + 1; g.drawImage(pic, s0 * pic.width, 0, pic.width / N, pic.height, x - ww / 2, cy - H * z / 2, ww, H * z); } else { const y = cy + ((s0 + s1) / 2 - .5) * H, hh = H / N + Math.abs(dy) / N + 1; g.drawImage(pic, 0, s0 * pic.height, pic.width, pic.height / N, cx - W * z / 2, y - hh / 2, W * z, hh); } }
    g.restore(); if (often(.9)) { const u = Math.random(); F.spark(mix(e.b[0], e.f[0], u), mix(e.b[1], e.f[1], u) + rnd(-.4, .4) * H, rnd(-40, 40), rnd(-40, 40), 'force', { life: .3 }); }
  } };
});

/** Окно в другой город: небо, облака, крыши. Рисуется раз. @param {number} R */
const elsewhere = (R) => { const g = pad(R * 2, R * 2); g.translate(R, R); g.fillStyle = wash(g, 0, -R, 0, R, ['#2f7fc8', '#8fd0f2', '#ffe9c0']); g.fillRect(-R, -R, R * 2, R * 2); g.fillStyle = 'rgba(255, 255, 255, .92)'; for (const [x, y, r] of [[-.5, -.4, .16], [-.34, -.46, .2], [-.18, -.39, .15], [.36, -.18, .13], [.5, -.24, .17], [.64, -.17, .12]]) { g.beginPath(); g.arc(x * R, y * R, r * R, 0, TAU); g.fill(); } [[-.8, .5, .3, '#c26a4a'], [-.45, .34, .26, '#7a86b8'], [-.08, .5, .34, '#d08a4c'], [.28, .28, .24, '#a8586a'], [.56, .46, .36, '#6a90a0']].forEach(([x, y, w, c], i) => { const X = /** @type {number} */ (x) * R, Y = /** @type {number} */ (y) * R, W = /** @type {number} */ (w) * R; g.beginPath(); g.rect(X - W * .42, Y, W * .84, R); ink(g, i % 2 ? '#f0dfc2' : '#e3cda8', 1.4); poly(g, [[X - W * .56, Y + 2], [X, Y - W * (.7 + .5 * (i % 2))], [X + W * .56, Y + 2]], true); ink(g, /** @type {string} */ (c), 1.4); g.fillStyle = '#4a5a80'; g.fillRect(X - W * .1, Y + W * .2, W * .2, W * .26); }); return g.canvas; };
const CHALK = '#f4f7ff';
/** @type {Way} */
export const teleportationCircle = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, T = twin(w, me), R = Math.min(Math.hypot(me.w, me.h) / 2 + 24 * k, v.w * .47, v.h * .4), [X, Y] = [clamp(me.x, v.l + R + 4, v.l + v.w - R - 4), clamp(me.y, v.t + R + 4, v.t + v.h - R - 4)], r = R * .8, RING = [90, 450], SIGN = [450, 700], RING2 = [700, 860], OPEN = [900, 1040], FALL = [1040, 1300], UP = [1420, 1650], SHUT = [1660, 1790], END = 2180, n = 12, city = elsewhere(R);
  const pen = (/** @type {number} */ a, /** @type {number} */ d) => /** @type {P} */ ([X + Math.cos(a) * d, Y + Math.sin(a) * d]), start = above(w, ...pen(-Math.PI / 2, R));
  // меловая линия крошится: рисуется короткими мазками разной толщины
  const ring = (/** @type {number} */ d, /** @type {number} */ q, /** @type {number} */ a) => { if (q <= 0 || a <= 0) return; const m = Math.ceil(64 * q); for (const [lw, c] of /** @type {[number, string][]} */ ([[2.4, 'rgba(24, 26, 48, .75)'], [0, CHALK]])) for (let i = 0; i < m; i++) { const a0 = -Math.PI / 2 + i / 64 * TAU, a1 = -Math.PI / 2 + Math.min(64 * q, i + 1.12) / 64 * TAU; g.globalAlpha = a; g.beginPath(); g.arc(X, Y, d + (hash(i) - .5) * 1.4, a0, a1); g.strokeStyle = c; g.lineWidth = mix(2.2, 4, hash(i * 3)) * k + lw; g.stroke(); } g.globalAlpha = 1; };
  let blown = false; const tick = beats([FALL[1], UP[1]], (i) => { if (i) { T.put(1); shove(S, me, { push: 9, far: 190 }); for (let j = 0; j < 20; j++) { const a = j / 20 * TAU; F.dot('s', X + Math.cos(a) * r * .5, Y + Math.sin(a) * r * .5, Math.cos(a) * rnd(60, 200), Math.sin(a) * rnd(60, 200), { ramp: [[.4, '#ffffff'], [1, '#8fd0f2']], r: rnd(.8, 1.8), life: .5 }); } } else for (let j = 0; j < 12; j++) F.spark(X, Y, rnd(-90, 90), rnd(-120, 40), 'mana', { life: .35 }); });
  return { ms: END - 60, begin() { T.take(); go(w, me, 0, 200, (t) => ({ sx: 1 - .05 * hump(t, 0, 200), sy: 1 - .05 * hump(t, 0, 200) })); shove(S, me, { push: 6, far: 170, ms: 420 }); }, step(t) {
    tick(t); const wide = pop(part(t, ...(/** @type {P} */ (OPEN)))) * (1 - inn(part(t, ...(/** @type {P} */ (SHUT))), 1.6)), wind = part(t, SHUT[1] + 30, SHUT[1] + 110), a = 1 - wind;
    if (wide > .02) { g.save(); g.beginPath(); g.arc(X, Y, r * wide, 0, TAU); g.clip(); const c = part(t, OPEN[0], SHUT[1]) * .16; g.drawImage(city, X - R * (1 + c), Y - R * (1 + c), R * 2 * (1 + c), R * 2 * (1 + c)); // край колодца: толща листа
      const e = g.createRadialGradient(X, Y, r * wide * .8, X, Y, r * wide); e.addColorStop(0, 'rgba(20, 24, 60, 0)'); e.addColorStop(1, 'rgba(20, 24, 60, .55)'); g.fillStyle = e; g.fillRect(X - R, Y - R, R * 2, R * 2); g.restore(); }
    // плитка: падает в окно, внизу её видно точкой, возвращается
    if (T.away) { const d = inn(part(t, ...(/** @type {P} */ (FALL))), 1.5), u = out(part(t, ...(/** @type {P} */ (UP))), 1.7), z = mix(1, .1, d - u), hop = hump(t, FALL[0] - 60, FALL[0] + 60) * 6 * k + hump(t, UP[1] - 120, UP[1]) * 14 * k; g.save(); if (z < .62) { g.beginPath(); g.arc(X, Y, r * wide, 0, TAU); g.clip(); } T.draw(g, { x: (X - me.x) * (1 - (z - .1) / .9) + Math.sin(d * 5) * 10 * k * (d - u), y: (Y + 12 * k - me.y) * (1 - (z - .1) / .9) - hop, r: 200 * (d - u), sx: z, sy: z }); g.restore(); }
    ring(R, part(t, ...(/** @type {P} */ (RING))), a); ring(r, part(t, ...(/** @type {P} */ (RING2))), a); for (let i = 0; i < n; i++) { const s = part(t, mix(SIGN[0], SIGN[1], i / n), mix(SIGN[0], SIGN[1], (i + 1) / n)); if (s <= 0 || a <= 0) continue; const b = -Math.PI / 2 + (i + .5) / n * TAU, [x, y] = pen(b, (R + r) / 2); at(g, x, y, b + Math.PI / 2, 1, 1, () => { g.globalAlpha = a * s; sign(g, i, (R - r) * .27 + 1.2, 'rgba(24, 26, 48, .8)'); sign(g, i, (R - r) * .27, CHALK); }); }
    // сам мелок
    if (t < RING2[1] + 130) { const q = t < SIGN[0] ? part(t, ...(/** @type {P} */ (RING))) : t < RING2[0] ? part(t, ...(/** @type {P} */ (SIGN))) : part(t, ...(/** @type {P} */ (RING2))), d = t < SIGN[0] ? R : t < RING2[0] ? (R + r) / 2 + Math.sin(t / 9) * 3 * k : r, c = pen(-Math.PI / 2 + q * TAU, d), i0 = out(part(t, 0, RING[0]), 1.5), o1 = inn(part(t, RING2[1], RING2[1] + 130), 1.6), x = mix(mix(start[0], c[0], i0), start[0], o1), y = mix(mix(start[1], c[1], i0), start[1], o1); at(g, x, y, Math.sin(t / 30) * .08, 1, 1, () => chalk(g, 30 * k)); if (i0 >= 1 && !o1 && often(.7)) F.dot('s', c[0], c[1], rnd(-30, 30), rnd(-10, 40), { ramp: RAMP.ice, r: rnd(.5, 1.2), life: .4, fall: 300 }); }
    if (wind > 0 && !blown) { blown = true; for (let i = 0; i < 90; i++) { const [x, y] = pen(rnd(0, TAU), rnd(r, R)); F.dot('s', x, y, rnd(60, 230), rnd(-70, 30), { ramp: [[.5, '#ffffff'], [1, '#a9b1cc']], r: rnd(.7, 1.8), life: rnd(.25, .5), fall: 20 }); } }
   
  } };
});

/** Стадо оленей издалека, точка за точкой: тело, шея, ноги в беге. @param {CanvasRenderingContext2D} g @param {number} s @param {number} ph */
const deer = (g, s, ph) => { const l = Math.sin(ph) * s * .3; g.strokeStyle = '#4a2c16'; g.lineCap = 'round'; g.lineWidth = Math.max(1, s * .1); g.beginPath(); for (const [x, m] of [[-.34, 1], [-.26, -1], [.26, 1], [.34, -1]]) { g.moveTo(x * s, -s * .5); g.lineTo(x * s + l * m, 0); } g.moveTo(s * .34, -s * .66); g.lineTo(s * .54, -s * 1.02); g.moveTo(s * .56, -s * 1.08); g.lineTo(s * .44, -s * 1.42); g.moveTo(s * .52, -s * 1.26); g.lineTo(s * .7, -s * 1.42); g.stroke(); g.beginPath(); g.ellipse(0, -s * .6, s * .46, s * .2, -.05, 0, TAU); g.fillStyle = '#b87a42'; g.fill(); g.lineWidth = .9; g.stroke(); g.beginPath(); g.ellipse(s * .6, -s * 1.06, s * .16, s * .1, .3, 0, TAU); g.fill(); g.stroke(); };
/** @type {Way} */
export const communeWithNature = timed((w) => {
  const { F, hi: g, me, view: v, k } = w, all = [me, ...cards(w)].slice().sort((a, b) => a.y - b.y), GROW = [90, 780], BACK = [1540, 2080], END = 2200, Z = Math.min(2, devicePixelRatio || 1), R = Math.hypot(Math.max(me.x - v.l, v.l + v.w - me.x), Math.max(me.y - v.t, v.t + v.h - me.y)) + 20;
  // вся земля рисуется один раз на свой холст, дальше только открывается кругом
  /** @type {HTMLCanvasElement | undefined} */ let land;
  const draw = () => { const c = pad(v.w * Z, v.h * Z); c.scale(Z, Z); c.translate(-v.l, -v.t); c.fillStyle = '#6fae52'; c.fillRect(v.l, v.t, v.w, v.h); // луг
    for (let i = 0, n = Math.round(v.w * v.h / 900); i < n; i++) { const x = v.l + hash(i) * v.w, y = v.t + hash(i * 3 + 1) * v.h; c.strokeStyle = i % 2 ? '#8fcb66' : '#4f8f42'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 2, y - 5); c.stroke(); }
    const river = run(40, (q) => [v.l - 20 + (v.w + 40) * q, mix(v.t + v.h * .24, v.t + v.h * .82, q) + Math.sin(q * 8) * v.h * .1]); line(c, river, [[21 * k, '#3a7048'], [17 * k, '#3f8fc4'], [12 * k, '#6fc0e6']]); line(c, river.map(([x, y]) => /** @type {P} */ ([x + 2, y - 3])), [[1.8 * k, '#d6f4ff']]);
    all.forEach((p, i) => { const kind = p.el === me.el ? 5 : i % 5, h = (/** @type {number} */ n) => hash(n * 3.1 + i * 17); c.save(); c.beginPath(); c.roundRect(p.l, p.t + 5, p.w, p.h, 11); c.fillStyle = '#3d6b34'; c.fill(); c.beginPath(); c.roundRect(p.l, p.t, p.w, p.h, 11); c.fillStyle = wash(c, 0, p.t, 0, p.t + p.h, [['#9ad86a', '#6db04e'], ['#e9cf70', '#c89a3c'], ['#a6cf7a', '#7da854'], ['#86c98a', '#5aa06c'], ['#b7dc78', '#86b456'], ['#c6f08c', '#7cc458']][kind]); c.fill(); c.strokeStyle = '#2b4a26'; c.lineWidth = 1.5; c.stroke(); c.clip(); c.translate(p.x, p.y); const W = p.w, H = p.h, m = Math.min(W * .3, H * .5);
      if (kind === 0) for (const j of Array.from({ length: 9 }, (_, n) => n).sort((a, b) => h(a) - h(b))) { const x = (h(j + 20) - .5) * W * .92, y = -H * .3 + h(j) * H * .72, s = m * mix(.5, .75, h(j + 9)); poly(c, [[x - s * .34, y], [x, y - s * 1.1], [x + s * .34, y]], true); ink(c, j % 2 ? '#2f7a4a' : '#3f9455', 1.2, '#143a24'); } // ельник
      if (kind === 1) { c.strokeStyle = '#a4762a'; c.lineWidth = 1.5; for (let j = 0; j < 9; j++) { const y = -H / 2 + (j + .5) * H / 9; c.beginPath(); c.moveTo(-W / 2, y + 3); c.quadraticCurveTo(0, y - 4, W / 2, y + 3); c.stroke(); } const s = m * .7; c.beginPath(); c.rect(-W * .3 - s * .3, -H * .1 - s * .1, s * .7, s * .56); ink(c, '#f4e4c4', 1.3); poly(c, [[-W * .3 - s * .42, -H * .1 - s * .08], [-W * .3 + s * .05, -H * .1 - s * .6], [-W * .3 + s * .52, -H * .1 - s * .08]], true); ink(c, '#b8503a', 1.3); } // поле и дом
      if (kind === 2) for (const [x, y, s] of [[-.26, .2, 1], [.24, .06, 1.25], [.02, .36, .8]]) { const X = x * W, Y = y * H + m * .2, r = m * s; poly(c, [[X - r * .9, Y], [X - r * .2, Y - r * 1.02], [X + r * .1, Y - r * .8], [X + r * .9, Y]], true); ink(c, '#8f8a96', 1.4, '#3c3844'); poly(c, [[X - r * .42, Y - r * .7], [X - r * .2, Y - r * 1.02], [X + r * .1, Y - r * .8], [X + r * .22, Y - r * .64], [X, Y - r * .58], [X - r * .2, Y - r * .7]], true); c.fillStyle = '#ffffff'; c.fill(); } // горы
      if (kind === 3) { c.beginPath(); c.ellipse(0, H * .04, W * .34, H * .28, .1, 0, TAU); ink(c, '#4fa6d8', 1.6, '#24506e'); c.strokeStyle = '#d6f4ff'; c.lineWidth = 1.5; for (const [x, y] of [[-.16, -.04], [.08, .08], [.14, -.1]]) { c.beginPath(); c.moveTo(x * W - 6, y * H); c.quadraticCurveTo(x * W, y * H - 3, x * W + 6, y * H); c.stroke(); } c.strokeStyle = '#5a7a34'; c.lineWidth = 1.8; for (let j = 0; j < 7; j++) { const x = -W * .38 + j * 3.4; c.beginPath(); c.moveTo(x, H * .3); c.lineTo(x + 1, H * .3 - m * (.3 + .3 * h(j))); c.stroke(); } } // озеро
      if (kind === 4) { for (const [x, q] of [[-.24, 1], [-.08, .6], [.1, 1.1], [.26, .4]]) { c.beginPath(); c.rect(x * W - m * .1, H * .24 - m * q, m * .2, m * q); ink(c, '#d9d2c4', 1.3, '#5a5048'); } c.beginPath(); c.rect(-W * .3, H * .24 - m * 1.06, W * .22, m * .14); ink(c, '#efe9dc', 1.3, '#5a5048'); for (let j = 0; j < 8; j++) { c.beginPath(); c.arc((h(j) - .5) * W * .9, H * (.3 + .16 * h(j + 5)), 2, 0, TAU); c.fillStyle = j % 2 ? '#ff9ab4' : '#fff0a0'; c.fill(); } } // руины
      if (kind === 5) for (let j = 0; j < 16; j++) { const x = (h(j) - .5) * W * .94, y = (h(j + 30) - .5) * H * .86; for (let q = 0; q < 5; q++) { c.beginPath(); c.arc(x + Math.cos(q / 5 * TAU) * 2.6, y + Math.sin(q / 5 * TAU) * 2.6, 2, 0, TAU); c.fillStyle = ['#ffffff', '#ffc4dc', '#fff0a0'][j % 3]; c.fill(); } c.beginPath(); c.arc(x, y, 1.6, 0, TAU); c.fillStyle = '#e8a030'; c.fill(); } // цветущий луг нажатой
      c.restore(); }); return c.canvas; };
  const herd = Array.from({ length: Math.round(9 * Math.min(2.2, w.f)) }, (_, i) => ({ d: i * .034 + .02 * hash(i), y: (hash(i * 5) - .5) * 40 * k, s: mix(11, 16, hash(i * 3)) * k })), y0 = clamp(me.y + (me.y > v.y ? -1 : 1) * v.h * .2, v.t + 60 * k, v.t + v.h - 40 * k), dir = me.x < v.x ? 1 : -1;
  return { ms: END - 60, begin() { land = draw(); go(w, me, 0, GROW[0] + 260, (t) => ({ sx: 1 + .05 * hump(t, 60, 350), sy: 1 + .05 * hump(t, 60, 350), y: 4 * hump(t, 0, 130) })); }, step(t) {
    if (!land) return; const r = R * out(part(t, ...(/** @type {P} */ (GROW))), 1.5) * (1 - inn(part(t, ...(/** @type {P} */ (BACK))), 1.6)), breath = 1 + .008 * Math.sin((t - GROW[1]) / 180) * hump(t, GROW[1], BACK[0]); if (r < 3) return;
    const edge = () => { g.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, q = r * (1 + .035 * Math.sin(a * 7 + t / 300) + .02 * Math.sin(a * 17)); g.lineTo(me.x + Math.cos(a) * q, me.y + Math.sin(a) * q); } g.closePath(); }; g.save(); edge(); g.clip(); g.translate(me.x, me.y); g.scale(breath, breath); g.translate(-me.x, -me.y); g.drawImage(land, v.l, v.t, v.w, v.h);
    const u = part(t, 560, 1900) * 1.5; for (const h of herd) { const q = u - h.d, x = (dir > 0 ? v.l - 30 : v.l + v.w + 30) + dir * q * (v.w + 60), y = y0 + h.y + Math.sin(q * 7) * 18 * k; if (q <= 0 || q > 1.05) continue; at(g, x, y - Math.abs(Math.sin(t / 58 + h.d * 90)) * 4 * k, 0, dir, 1, () => deer(g, h.s, t / 58 + h.d * 90)); if (often(.05)) F.puff('dust', x - dir * h.s * .5, y, -dir * 20, -8, 2 * k, 7 * k, .35, { a: .5 }); }
    g.restore(); g.save(); edge(); g.lineWidth = 7 * k; g.strokeStyle = 'rgba(214, 255, 160, .5)'; g.stroke(); g.lineWidth = 2.4 * k; g.strokeStyle = '#4f8f42'; g.stroke(); g.restore(); if (r < R * .96) for (let i = times(2); i > 0; i--) { const a = rnd(0, TAU); F.dot('s', me.x + Math.cos(a) * r, me.y + Math.sin(a) * r, rnd(-40, 40), rnd(-90, -10), { ramp: LEAF, r: rnd(1, 2.4), life: .5, fall: 160 }); }
  } };
});

/** @type {Way} */
export const seeming = timed((w) => {
  const { F, hi: g, me, view: v, k, f } = w, all = [me, ...cards(w)], PASS = 620, BACK = 1360, END = 2160;
  // ряды плиток, ближние к нажатой; у каждого своя ширма
  /** @type {{y: number, b: number, list: Tile[]}[]} */ const rows = []; for (const p of all.slice().sort((a, b) => a.y - b.y)) { const r = rows.find((q) => Math.abs(q.y - p.y) < p.h * .5); if (r) { r.list.push(p); r.b = Math.max(r.b, p.t + p.h); } else rows.push({ y: p.y, b: p.t + p.h, list: [p] }); }
  const near = rows.sort((a, b) => Math.abs(a.y - me.y) - Math.abs(b.y - me.y)).slice(0, Math.min(4, rows.length)).map((r, i) => { const hi0 = Math.max(...r.list.map((p) => p.h)), H = hi0 + 40 * k, wide = Math.max(...r.list.map((p) => p.w)) * 1.12, n = 4, l = Math.min(...r.list.map((p) => p.l)), e = Math.max(...r.list.map((p) => p.l + p.w)); return { ...r, H, n, pw: wide / n, W: wide, dir: i % 2 ? -1 : 1, T: 90 + i * 90, l: Math.max(v.l, l) - 8, e: Math.min(v.l + v.w, e) + 8 }; }), tail = PASS + 60 * (f - 1);
  const X = (/** @type {typeof near[0]} */ r, /** @type {number} */ t) => { const a = part(t, r.T, r.T + tail), b = part(t, BACK + r.T - 90, BACK + r.T - 90 + tail), from = r.dir > 0 ? v.l - r.W - 20 : v.l + v.w + 20, to = r.dir > 0 ? v.l + v.w + 20 : v.l - r.W - 20; return t < BACK ? mix(from, to, a) : mix(to, from, b); };
  // кто во что: по порядку, соседи не повторяются
  const looks = new Map(all.map((p, i) => [p.el, (i + (i / 5 | 0)) % 5]));
  return { ms: END - 60, begin() { for (const r of near) for (const p of r.list) { const at0 = (/** @type {number} */ a, /** @type {number} */ d) => a + tail * clamp(((d > 0 ? p.x - v.l + r.W : v.l + v.w - p.x + r.W * .5)) / (v.w + r.W)); const T0 = at0(r.T, r.dir), T1 = Math.max(T0 + 200, BACK + r.T); go(w, p, T0 + 60, T1, (t) => { const u = part(t, T0 + 60, T1); return { y: -5 * k * Math.abs(Math.sin(u * TAU)) * (1 - u), r: 3.4 * Math.sin(u * TAU * 1.5) * Math.sin(u * Math.PI) }; }, 34); } }, step(t) {
    for (const r of near) { const x = X(r, t), mid = x + r.W / 2, going = t < BACK ? r.dir : -r.dir;
      for (const p of r.list) { const passed = going > 0 ? mid > p.x : mid < p.x, dressed = t < BACK ? passed : !passed; if (!dressed || (t < r.T)) continue; const u = part(t, r.T + 200, r.T + 900), sw = Math.sin(t / 130 + p.x) * .02 * u; at(g, p.x, p.y, sw, 1, 1, () => { g.fillStyle = 'rgba(20, 12, 30, .3)'; outfit(g, looks.get(p.el) || 0, p.w, p.h, 1); }); }
      if (x > v.l + v.w || x + r.W < v.l) continue; const h = Math.min(r.H, r.b - v.t); for (let i = 0; i < r.n; i++) at(g, x + i * r.pw, r.b + 4 * k + (i % 2 ? 0 : 0), 0, 1, 1, () => leafScreen(g, r.pw + .6, h, (i % 2 ? -1 : 1) * .1, i)); if (often(.5)) F.puff('dust', x + (going > 0 ? 0 : r.W), r.b + 2, -going * rnd(10, 60), rnd(-14, 0), 3 * k, 9 * k, .3, { a: .5 }); }
  } };
});
