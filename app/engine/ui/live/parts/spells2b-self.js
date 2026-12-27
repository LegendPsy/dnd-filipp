// ЧАСТЬ «ЗАКЛИНАНИЯ 2 КРУГА, ВТОРАЯ ТРЕТЬ»: то, что герой делает с собой и своими руками. Остальное и общий список — spells2b.js.
//
// СЦЕНАРИИ
//  теневой клинок — из щелей к плитке стекаются тени соседей и сплетаются в меч; замах, удар: соседняя плитка разрезана наискось,
//    половинки разъехались, постояли и сошлись. Меч остаётся в руке и уходит в знак.
//  паук — у плитки вырастают восемь лап, она перебирает ими, взбирается по листу, повисает вниз головой и сползает обратно.
//  дубовая кора — кора нарастает на плитку снизу вверх, пластина за пластиной; прилетевший топор вязнет в ней, щепки летят, а
//    плитка почти не дрогнула; топор вываливается сам.
//  защита от яда — плитка позеленела от яда; её выкрутило, как мокрое полотенце, яд вышел каплями и испарился. Змея кусает ещё
//    раз и ломает клыки.
//  размытый образ — плитка расслоилась на четыре дрожащих двойника; стрела летит точно в середину и проходит насквозь: там никого.
//  смена обличья — плитку мнут, как глину; дальше то, что выбрали: выросли плавники, и она поплыла; выдвинулись когти и полоснули
//    соседа; или лицо лепится заново, чужое за чужим.
//  увеличение — плитка растёт тремя толчками, каждый отжимает соседей; постояла великаном и рухнула в свой размер.
//  уменьшение — трижды сжимается, соседи придвигаются на пустое место; крошечная, подпрыгивает среди них и вырастает обратно.
//  дыхание дракона — плитка вдыхает стихию со всего листа, раздувается, держит, не удержала: икнула дымком и пыхнула из ноздрей.
//  горящий клинок — плитка чиркает о соседнюю, как спичка о коробок; огонь бежит по кромке и вытягивается в кривой клинок; взмах.
//  левитация — соседняя плитка беспомощно всплывает над листом, с нею крошки; вокруг неё проносят золотой обруч: ниток нет.
//  заимствованные знания — соседняя плитка открывается, как книга; из неё в нажатую вереницей текут буквы; книга захлопнулась.
//  увядание и цветение — после броска: ветка у плитки сохнет, листья осыпаются пеплом, и на голой ветке раскрывается цветок.
//  чувства зверя — из-за плитки поднимается гончая, ведёт носом, и видно то, что чует она: цветные ленты запахов от соседей.

import { part, mix, inn, out, both, rnd, clamp, press, shove } from '../kit.js';
import { ghosts, tug } from '../holds/world.js';
import { coat, foe, round, some } from '../holds/first.js';
import { card } from '../ways.js';
import { often, timed, times } from './circle1-draw.js';
import { bough, hash, pop } from './druid-draw.js';
import { axe, shaft } from './ranger-draw.js';
import { barkPlates, bow, fireSword, hound, plate, run, shadeSword, spiderLeg, viper } from './spells2b-draw.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('../holds/world.js').Scene} Scene */
/** @typedef {import('./spells2b-draw.js').P} P */
const TAU = Math.PI * 2;

/** Остальные плитки. @param {World} w @param {Tile[]} skip */
export const rest = (w, ...skip) => w.list.filter((p) => p.el !== w.me.el && !skip.some((s) => s.el === p.el)).map((p) => p.el);
/** Элемент едет по формуле f от T0 до T1; в конце он дома. @param {World} w @param {Element} el @param {number} T0 @param {number} T1 @param {(t: number) => Keyframe} f @param {number} [n] */
export const ride = (w, el, T0, T1, f, n = 24) => w.S.move(el, [...Array.from({ length: n }, (_, i) => f(mix(T0, T1, i / n))), { transform: 'none', filter: 'none' }], { delay: T0, duration: T1 - T0, easing: 'linear' });
/** Плитку сняли с листа: летает снимок между нижним и верхним холстом, поэтому рисовать можно и под ней, и над ней. @param {World} w @param {Tile} p @param {number} [n] */
export function lift(w, p, n = 1) {
  const l = ghosts(w, p, n), show = w.S.hide(p.el);
  for (const x of l) w.hi.canvas.before(x);
  return { l, put(/** @type {string} */ css, i = 0) { if (l[i]) l[i].style.transform = css; }, home() { for (const x of l) x.remove(); show(); } };
}
/** Знак «держу» втягивает вещь: где она, во сколько раз меньше и доля пути. @param {World} w @param {number} o @param {number} x @param {number} y @param {number} [ms] @returns {[number, number, number, number]} */
export const sink = (w, o, x, y, ms = 420) => { const q = o < 0 ? 0 : inn(part(o, 0, ms), 1.8); return [mix(x, w.c.x, q), mix(y, w.c.y, q), 1 - .86 * q, q]; };
/** Сдвиг и поворот словами стилей. @param {number} x @param {number} y @param {number} r @param {number} sx @param {number} [sy] */
export const pose = (x, y, r, sx, sy = sx) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;

/** @type {Scene} */
export const shadowBlade = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 125), L = 104 * k, b = 7.5 * k, GROW = 440, SWING = 640, CUT = 710, SHUT = 1010, ms = 1160, side = Math.abs(p.x - me.x) > 40 ? Math.sign(p.x - me.x) : me.x < v.x ? 1 : -1;
  const hx = clamp(me.x, v.l + 40 * k, v.l + v.w - 40 * k), hy = Math.max(me.t - 2, v.t + L * .8), from = some(w, 6).filter((q) => q.el !== me.el), strands = from.flatMap((q, i) => [0, 1].map((j) => ({ a: /** @type {P} */ ([q.x + (j ? 1 : -1) * q.w * .42, q.t + q.h]), m: /** @type {P} */ ([mix(q.x, hx, .5) + (hash(i * 3 + j) - .5) * 120, mix(q.y, hy, .5) + (hash(i * 5 + j) - .5) * 120]), at: i * 34 + j * 20 })));
  /** @type {ReturnType<typeof lift> | null} */
  let up = null, hit = false, done = false;
  return { ms, begin() { press(S, me.el, .5); }, step(t, o) {
    // тени стекают к рукояти: у каждой хвост тянется следом
    for (const s of strands) { const h = inn(part(t, s.at, s.at + 250), 1.3), z = inn(part(t, s.at + 110, s.at + 390), 1.3); if (h <= 0 || z >= 1) continue; coat(g, () => { g.beginPath(); for (const q of run(12, (u) => bow(s.a, s.m, [hx, hy], u), z, h)) g.lineTo(...q); }, [[13 * k * (1 - z * .6), 'rgba(74, 42, 128, .5)'], [7 * k * (1 - z * .6), '#5b3a9c'], [1.5 * k, 'rgba(206, 180, 255, .9)']]); }
    const grown = both(part(t, 170, GROW)); if (grown <= 0) return;
    const wind = both(part(t, GROW, SWING)), sw = inn(part(t, SWING, CUT + 50), 1.5), back = both(part(t, CUT + 90, ms)), a0 = -Math.PI / 2;
    // рукоять идёт к цели, остриё описывает дугу через неё
    const gx = p.x - side * L * .62, gy = p.y + 26 * k, X0 = mix(hx, mix(hx, gx, .5) - side * 16 * k, wind), Y0 = mix(hy, hy - 14 * k, wind), X = mix(mix(X0, gx, sw), hx, back), Y = mix(mix(Y0, gy, sw), hy, back), a = mix(mix(a0, a0 - side * .95, wind) + side * 2.35 * sw, a0, back);
    if (sw > 0 && t < CUT + 230) { const f = 1 - part(t, CUT + 20, CUT + 230), n = 14, A0 = a0 - side * .95; for (const [z, c] of /** @type {[number, string][]} */ ([[.38, `rgba(106, 67, 176, ${.5 * f})`], [.12, `rgba(226, 208, 255, ${.9 * f})`]])) { g.beginPath(); for (const u of run(n, (q) => { const A = mix(A0, a, q); return [X + Math.cos(A) * L, Y + Math.sin(A) * L]; })) g.lineTo(...u); for (const u of run(n, (q) => { const A = mix(A0, a, q), r = L * (1 - z * Math.sin(q * Math.PI * .5)); return [X + Math.cos(A) * r, Y + Math.sin(A) * r]; }).reverse()) g.lineTo(...u); g.closePath(); g.fillStyle = c; g.fill(); } }
    const [x, y, s, q] = sink(w, o, X, Y); if (q < 1) { g.save(); g.translate(x, y); g.rotate(a + q * side * 2); g.scale(s, s); shadeSword(g, L, b, t, grown); g.restore(); }
    if (o < 0 && often(.5) && grown > .3) F.puff('necro', X + Math.cos(a) * L * rnd(.2, .9), Y + Math.sin(a) * L * rnd(.2, .9), rnd(-14, 14), rnd(-30, 4), 3 * k, rnd(7, 12) * k, rnd(.25, .45), { a: .7 });
    // разрез: половинки едут вдоль клинка в разные стороны и сходятся
    if (t >= CUT && !hit && p.el !== me.el) {
      hit = true; up = lift(w, p, 2); if (up.l[0]) up.l[0].style.clipPath = 'polygon(-5% -10%, 105% -10%, 105% 22%, -5% 78%)'; if (up.l[1]) up.l[1].style.clipPath = 'polygon(-5% 78%, 105% 22%, 105% 110%, -5% 110%)';
      for (let i = 0; i < 22; i++) { const u = rnd(-.5, .5); F.spark(p.x + u * p.w, p.y - u * p.h * .56, side * rnd(40, 300), rnd(-190, 90), 'psy', { life: rnd(.2, .45) }); }
      shove(S, p, { push: 7, far: 110, list: rest(w, p) });
    }
    if (up && !done) {
      if (t >= SHUT) { done = true; up.home(); tug(S, p.el, 0, 2, 180); } else { const d = out(part(t, CUT, CUT + 110), 2.4) * (1 - inn(part(t, SHUT - 130, SHUT), 1.8)), n = Math.hypot(p.w, p.h * .56), ux = p.w / n, uy = -p.h * .56 / n; up.put(pose(ux * 9 * d - uy * -3 * d, uy * 9 * d - 5 * d, -1.6 * d, 1)); up.put(pose(-ux * 9 * d, -uy * 9 * d + 5 * d, 1.6 * d, 1), 1); if (d > .05) coat(g, () => { g.beginPath(); g.moveTo(p.l + 2, p.t + p.h * .78); g.lineTo(p.l + p.w - 2, p.t + p.h * .22); }, [[7 * d, 'rgba(120, 76, 200, .55)'], [2.2 * d, '#efe2ff']]); }
    }
  } };
});

/** @type {Scene} */
export const spider = timed((w) => {
  const { S, F, lo, me, view: v, k } = w, OUT = 190, UP = 720, HANG = 930, DOWN = 1420, TUCK = 1560, up = me.t - v.t > 84 * k ? -1 : 1, D = Math.min(96 * k, up < 0 ? me.t - v.t - 14 : v.t + v.h - me.t - me.h - 20), sx = clamp(v.x - me.x, -34, 34) * k, s = 31 * k, STEP = 118;
  /** Где тело: сдвиг и поворот в градусах. @param {number} t */
  const body = (t) => { const q = both(part(t, OUT, UP)) * (1 - both(part(t, HANG, DOWN))); return { x: sx * Math.sin(q * Math.PI / 2) + Math.sin(q * 9) * 5 * k, y: up * D * q, r: 180 * both(part(q, .3, 1)) * (sx < 0 ? -1 : 1) }; };
  const HIP = Array.from({ length: 8 }, (_, i) => { const m = i < 4 ? -1 : 1, j = i % 4; return { m, hx: m * me.w * .47, hy: (j - 1.5) * me.h * .24, rx: m * (me.w * .5 + s * mix(.95, .62, Math.abs(j - 1.5) / 1.5)), ry: (j - 1.5) * s * .92, ph: (j + (m > 0 ? 1 : 0)) % 2 }; });
  /** Точка тела на листе. @param {{x: number, y: number, r: number}} b @param {number} x @param {number} y @returns {P} */
  const on = (b, x, y) => { const a = b.r * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); return [me.x + b.x + x * c - y * n, me.y + b.y + x * n + y * c]; };
  /** @type {ReturnType<typeof lift> | null} */
  let gh = null, down = false;
  return { ms: TUCK - 20, begin() { gh = lift(w, me); }, step(t) {
    if (t >= TUCK) { if (!down) { down = true; gh?.home(); press(S, me.el, .4); } return; }
    const b = body(t), grow = out(part(t, 20, OUT), 2) * (1 - inn(part(t, DOWN + 10, TUCK), 1.6)), swing = Math.sin(part(t, UP - 40, HANG + 40) * Math.PI) * Math.sin(t / 60) * 3;
    gh?.put(pose(b.x, b.y - 3 * grow, b.r + swing, 1 + .03 * grow));
    for (const h of HIP) {
      // стопа стоит на листе, пока тело едет мимо, потом быстро переступает
      const u = t / STEP + h.ph * .5, n = Math.floor(u), f = both(part(u - n, .5, 1)), t0 = Math.max(0, (n - h.ph * .5 + .5) * STEP), A = on(body(t0), h.rx, h.ry), B = on(body(t0 + STEP), h.rx, h.ry), move = Math.hypot(A[0] - B[0], A[1] - B[1]) > 1.5 ? 1 : 0, fx = mix(A[0], B[0], f), fy = mix(A[1], B[1], f) - Math.sin(f * Math.PI) * s * .3 * move, [hx, hy] = on(b, h.hx, h.hy), a = b.r * Math.PI / 180;
      if (grow > .03) spiderLeg(lo, hx, hy, mix(hx, fx, grow), mix(hy, fy, grow), s * mix(.4, 1, grow), h.m * Math.cos(a), h.m * Math.sin(a));
      if (move && f > .9 && often(.12)) F.spark(fx, fy, rnd(-30, 30), rnd(-30, 10), 'paper', { life: .2, r: .7 });
    }
  } };
});

/** @type {Scene} */
export const barkskin = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, list = barkPlates(me.w + 4, me.h + 6), GROW = 560, HIT = 760, OFF = 990, ms = 1180, side = me.x < v.x ? 1 : -1, s = 27 * k, ax = me.x + side * me.w * .2, ay = me.y - me.h * .1, x0 = side > 0 ? v.l + v.w + 60 * k : v.l - 60 * k, y0 = me.y - 130 * k;
  let hit = false;
  const chips = (/** @type {number} */ n, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => { for (let i = 0; i < n; i++) F.shard(x, y, rnd(-150, 150) + side * 60, rnd(-160, 60), rnd(2, z) * k, ['#e0b67c', '#7d5a39', '#2c1b10'], { life: rnd(.4, .7) }); };
  return { ms, begin() { ride(w, me.el, 0, GROW, (t) => ({ transform: `translateX(${(Math.sin(t / 17) * 1.1).toFixed(1)}px)` }), 30); }, step(t, o) {
    // кора: у каждой пластины свой миг; в знак они уходят тоже по одной
    // под пластинами тёмная сердцевина трещин: сквозь кору плитки не видно
    if (o < 0) { g.fillStyle = '#2c1b10'; for (const p of list) { const z = out(part(t, 130 + p.at * (GROW - 170), 230 + p.at * (GROW - 170)), 2); if (z > 0) g.fillRect(me.x + p.x - 8 * z, me.y + p.y - p.h * .46 * z, 16 * z, p.h * .92 * z); } }
    for (const p of list) { const z = pop(part(t, 40 + p.at * (GROW - 170), 190 + p.at * (GROW - 170))), X = me.x + p.x, Y = me.y + p.y, [x, y, q] = w.pull(X, Y, o - hash(p.at * 90) * 90); if (z <= 0 || q >= .98) continue; g.save(); g.translate(x - p.x, y - p.y); plate(g, p, z * (1 - .8 * q)); g.restore(); if (z < .9 && often(.05)) F.dot('d', X, Y, rnd(-50, 50), rnd(-90, 0), { c: ['#c79a62', '#5c3f27'], r: rnd(.8, 1.8) * k, fall: 420, life: .35 }); }
    // топор: летит, кувыркаясь, вяз и вывалился
    if (t < HIT) { const q = part(t, HIT - 250, HIT); if (q > 0) { g.save(); g.translate(mix(x0, ax, q), mix(y0, ay - s * .3, q)); g.scale(-side, 1); g.rotate((1 - q) * -9 + 2.5); axe(g, s); g.restore(); } } else {
      if (!hit) { hit = true; chips(16, ax, ay, 5); for (let i = 0; i < 8; i++) F.puff('dust', ax, ay, side * rnd(-20, 90), rnd(-70, 10), 4 * k, 13 * k, .35, { a: .7 }); S.move(me.el, [{ transform: 'none' }, { transform: `translateX(${-side * 2.4}px)`, offset: .3 }, { transform: 'none' }], { duration: 130, easing: 'ease-out' }); }
      const z = (t - OFF) / 1000, stuck = Math.sin(part(t, HIT, HIT + 170) * Math.PI * 5) * .12 * (1 - part(t, HIT, HIT + 170)), fall = Math.max(0, z), y = ay - s * .3 - 60 * fall + 1500 * fall * fall;
      if (y < v.t + v.h + 80 * k) { g.save(); g.translate(ax + side * 90 * fall, y); g.scale(-side, 1); g.rotate(2.5 + stuck - fall * 7); axe(g, s); g.restore(); }
    }
  } };
});

/** @type {Scene} */
export const poisonWard = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, SICK = 260, DRY = 720, BITE = 960, OFF = 1090, END = 1420, side = me.x < v.x ? 1 : -1, X = me.x + side * me.w * .5, x0 = side > 0 ? v.l + v.w + 60 * k : v.l - 60 * k, Y = me.y, s = 25 * k;
  // жилы яда ветвятся от укуса, как корешки
  const veins = Array.from({ length: 7 }, (_, i) => { const main = i < 3, q0 = main ? 0 : .2 + .1 * i, y0 = (i % 3 - 1) * .2, y1 = (i % 3 - 1) * .42 + (main ? 0 : (hash(i) - .5) * .7), L = main ? mix(.6, .92, hash(i + 20)) : mix(.18, .3, hash(i + 5)); return run(8, (q) => { const u = main ? q * L : q0 + q * L; return /** @type {P} */ ([me.x + side * me.w * (.5 - u), me.y + me.h * mix(y0, y1, main ? u : q0 + (1 - q0) * q) + Math.sin(u * 23 + i) * 2.4]); }); });
  let bit = false;
  return { ms: END - 60, begin() {
    // выкручивает: перекос то туда, то сюда, и вся высохла
    ride(w, me.el, SICK, DRY + 90, (t) => { const q = part(t, SICK, DRY), a = Math.sin(q * Math.PI), z = Math.sin(q * Math.PI * 3); return { transform: `rotate(${(z * 5 * a).toFixed(2)}deg) skewX(${(z * 15 * a).toFixed(2)}deg) scale(${(1 + .03 * a).toFixed(3)}, ${(1 - .2 * a).toFixed(3)})` }; }, 34);
    ride(w, me.el, 0, SICK, (t) => ({ transform: `translateX(${(Math.sin(t / 20) * 1.6).toFixed(1)}px)` }), 14);
  }, step(t) {
    const bad = out(part(t, 0, SICK - 40), 1.6) * (1 - part(t, SICK + 60, DRY - 40));
    if (bad > .01) {
      g.save(); g.beginPath(); g.roundRect(me.l, me.t, me.w, me.h, 9); g.clip(); g.globalAlpha = bad; const l = g.createLinearGradient(X, 0, X - side * me.w, 0); l.addColorStop(0, 'rgba(112, 176, 42, .72)'); l.addColorStop(1, 'rgba(82, 132, 40, .3)'); g.fillStyle = l; g.fillRect(me.l, me.t, me.w, me.h);
      const q = part(t, 0, SICK); g.lineCap = g.lineJoin = 'round'; for (const [lw, c] of /** @type {[number, string][]} */ ([[4, 'rgba(46, 78, 18, .8)'], [1.6, '#d4f57a']])) { g.strokeStyle = c; g.lineWidth = lw * k; for (const p of veins) { g.beginPath(); for (const u of p.slice(0, 1 + Math.ceil(q * 6))) g.lineTo(...u); g.stroke(); } } g.restore(); g.globalAlpha = 1;
    }
    // яд выходит каплями по нижнему краю, падает и испаряется
    if (t > SICK + 30 && t < DRY) for (let i = times(1.5 * Math.abs(Math.sin(part(t, SICK, DRY) * Math.PI * 3)) + .3); i--;) { const x = me.x + rnd(-.48, .48) * me.w, low = Math.random() < .75; F.dot('d', x, low ? me.t + me.h : me.t, rnd(-34, 34), low ? rnd(20, 90) : rnd(-110, -40), { c: ['#dcf77e', '#6d9a24'], r: rnd(1.4, 3.6) * k, fall: 620, drag: .3, life: rnd(.32, .5) }); if (often(.3)) F.puff('poi', x, me.t + me.h + rnd(14, 40) * k, rnd(-10, 10), rnd(-40, -10), 4 * k, 12 * k, .4, { a: .6 }); }
    // змея
    const go = inn(part(t, BITE - 170, BITE), 1.6), back = out(part(t, OFF, END), 1.5), q = go * (1 - back); if (q <= 0 || t < BITE - 170) return;
    const hx = mix(x0, X, q), hy = Y + Math.sin((1 - q) * 5) * 16 * k, daze = t > BITE ? 1 : 0, n = 16, tail = /** @type {P} */ ([hx + side * 190 * k, hy + 34 * k]);
    const pts = run(n, (u) => [mix(tail[0], hx + side * s * .9, u), mix(tail[1], hy - s * .1, u) + Math.sin(u * 8 - t / 60) * 11 * k * Math.sin(u * Math.PI)]);
    coat(g, () => { g.beginPath(); for (const u of pts) g.lineTo(...u); }, [[s * .74, '#17141f'], [s * .62, '#5f8a35'], [s * .3, '#a9d65a', -2]]);
    g.fillStyle = '#3d5f22'; for (let i = 1; i < n - 1; i++) { const [x, y] = pts[i]; g.beginPath(); g.ellipse(x, y - 1, s * .2, s * .1, .5, 0, TAU); g.fill(); }
    const jaw = t < BITE ? part(t, BITE - 170, BITE - 40) * 1.1 : t < OFF ? .12 : .75, sh = daze ? Math.sin(t / 28) * .2 * (1 - part(t, BITE, END)) : 0;
    g.save(); g.translate(hx, hy); g.scale(-side, 1); g.rotate(sh); viper(g, s, jaw, t < BITE + 10 ? 1 : .22, daze); g.restore();
    if (!bit && t >= BITE) { bit = true; for (let i = 0; i < 2; i++) F.shard(X + side * 3, Y + (i ? 5 : -4), side * rnd(90, 190), rnd(-220, -90), 4.6 * k, ['#fffbe6', '#d8cfa8', '#17141f'], { life: .85, vz: rnd(260, 420) }); for (let i = 0; i < 14; i++) F.spark(X, Y, side * rnd(40, 240), rnd(-170, 120), 'steel', { life: rnd(.15, .35) }); S.move(me.el, [{ transform: 'none' }, { transform: `translateX(${-side * 2}px)`, offset: .3 }, { transform: 'none' }], { duration: 140 }); }
  } };
});

/** @type {Scene} */
export const blur = (w) => {
  const { S, F, hi: g, me, view: v, k } = w, N = 4, AT = [470, 800], ms = 1120, side = me.x < v.x ? 1 : -1, OP = [.62, .5, .42, .36];
  /** @type {ReturnType<typeof lift> | null} */
  let gh = null, down = false;
  const gust = (/** @type {number} */ t) => AT.reduce((m, a) => m + Math.sin(part(t, a - 40, a + 260) * Math.PI) ** 1.4, 0);
  return { ms, begin() { gh = lift(w, me, N); }, step(t) {
    const END = ms + 90;
    if (t >= END) { if (!down) { down = true; gh?.home(); press(S, me.el, .25); } return; }
    const z = out(part(t, 0, 230), 1.6) * (1 - both(part(t, ms - 130, END))), part2 = gust(t);
    for (let i = 0; i < N; i++) {
      const a = t / mix(92, 150, hash(i)) + i * 1.9, x = Math.sin(a) * (9 + i * 3.5) * z * k + (i % 2 ? 1 : -1) * 5 * part2, y = Math.sin(a * 1.37 + i) * (4 + i * 1.6) * z * k + (i < 2 ? -1 : 1) * 14 * part2 * k;
      gh?.put(pose(x, y, Math.sin(a * .8 + i) * 1.5 * z, 1 + .02 * z * Math.sin(a * 1.2)), i); const n = gh?.l[i]; if (n) n.style.opacity = mix(1, OP[i], z).toFixed(2);
    }
    // стрелы проходят насквозь и улетают за другой край
    for (const [i, a] of AT.entries()) {
      const s = i ? -side : side, X0 = s > 0 ? v.l + v.w + 90 * k : v.l - 90 * k, V = 1.25 * k * Math.max(1, w.f), X = me.x - s * (t - a) * V, Y = me.y + (i ? 7 : -5) * k; if ((X - X0) * s > 0 || X < v.l - 120 * k || X > v.l + v.w + 120 * k) continue;
      g.save(); g.translate(X, Y); g.scale(-s, 1); shaft(g, 52 * k, 4 * k); g.restore();
      for (const d of [-9, 0, 9]) { g.strokeStyle = 'rgba(232, 226, 250, .35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X + s * 58 * k, Y + d * k * .5); g.lineTo(X + s * (100 + Math.abs(d) * 3) * k, Y + d * k * .5); g.stroke(); }
      if (Math.abs(X - me.x) < me.w * .5) for (let j = 0; j < 2; j++) F.puff('fog', X + rnd(-10, 10), Y + rnd(-6, 6), -s * rnd(20, 80), rnd(-50, 50), 4 * k, 12 * k, .3, { a: .5 });
    }
  } };
};

/** Обличье выбирают, накладывая: вода, когти, внешность. @type {Scene} */
export const alterSelf = timed((w) => {
  const { S, F, hi: g, lo, me, view: v, k } = w, way = w.opts?.way || 'look', KNEAD = 430, GROW = 620, BACK = 1130, END = 1290, side = me.x < v.x ? 1 : -1, faces = way === 'look' ? some(w, 3).filter((p) => p.el !== me.el) : [], p = foe(w, 120), SWIPE = 800;
  /** @type {ReturnType<typeof lift> | null} */
  let gh = null, down = false, cut = false, dx = 0, dy = 0;
  /** @type {HTMLElement[]} */
  const masks = [];
  const swim = (/** @type {number} */ t) => { const q = part(t, GROW, BACK); return { x: side * Math.sin(q * TAU) * 40 * k, y: -Math.sin(q * Math.PI) * 32 * k, r: Math.cos(q * TAU) * -side * 7 * Math.sin(q * Math.PI) + Math.sin(t / 70) * 2.5 }; };
  return { ms: END - 40, begin() {
    gh = lift(w, me);
    for (const f of faces) { const n = ghosts(w, f)[0]; if (!n) continue; n.style.left = `${me.x - f.w / 2}px`; n.style.top = `${me.y - f.h / 2}px`; n.style.opacity = '0'; g.canvas.before(n); masks.push(n); }
  }, step(t) {
    if (t >= END) { if (!down) { down = true; gh?.home(); for (const n of masks) n.remove(); press(S, me.el, .5); } return; }
    // глина: мнут с разных сторон, каждый раз по-другому
    const q = part(t, 0, KNEAD), a = Math.sin(q * Math.PI), z = Math.sin(q * Math.PI * 4), last = Math.sin(part(t, BACK, END) * Math.PI) * .22; let sx = 1 + z * .2 * a + last, sy = 1 - z * .3 * a - last, r = Math.sin(q * Math.PI * 3) * 6 * a; dx = dy = 0;
    if (a > .05 && often(.8)) { const [x, y] = round(me, Math.random(), -2); F.puff('dust', x, y, rnd(-20, 20), rnd(-20, 20), 4 * k, 10 * k, .28, { a: .5 }); }
    if (way === 'aquatic') {
      const f = pop(part(t, KNEAD - 60, GROW)) * (1 - inn(part(t, BACK - 40, END - 40), 1.5)), m = swim(t); dx = m.x; dy = m.y; r += m.r * (t > GROW ? 1 : 0);
      const X = me.x + dx, Y = me.y + dy, wag = Math.sin(t / 62) * .35;
      const fin = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ b, /** @type {number} */ L, /** @type {number} */ n, /** @type {number} */ wide) => { lo.save(); lo.translate(x, y); lo.rotate(b); lo.scale(f, f); lo.beginPath(); lo.moveTo(0, -L * .3); for (let i = 0; i <= n; i++) { const u = (i / n - .5) * wide, R = L * (i % 2 ? .82 : 1.05); lo.lineTo(Math.cos(u) * R, Math.sin(u) * R); } lo.lineTo(0, L * .3); lo.closePath(); const l = lo.createLinearGradient(0, 0, L, 0); l.addColorStop(0, '#1f7f8c'); l.addColorStop(1, '#a8f0dc'); lo.fillStyle = l; lo.fill(); lo.strokeStyle = '#123c4a'; lo.lineWidth = 1.5; lo.lineJoin = 'round'; lo.stroke(); for (let i = 1; i < n; i += 2) { const u = (i / n - .5) * wide; lo.beginPath(); lo.moveTo(L * .12, 0); lo.lineTo(Math.cos(u) * L * .8, Math.sin(u) * L * .8); lo.strokeStyle = 'rgba(18, 60, 74, .6)'; lo.lineWidth = 1; lo.stroke(); } lo.restore(); };
      if (f > .02) {
        const c = Math.cos(r * Math.PI / 180), n = Math.sin(r * Math.PI / 180), at = (/** @type {number} */ u, /** @type {number} */ h) => /** @type {P} */ ([X + u * c - h * n, Y + u * n + h * c]);
        fin(...at(-side * me.w * .48, 0), (side > 0 ? Math.PI : 0) + wag, 38 * k, 8, 1.9); fin(...at(0, -me.h * .44), -Math.PI / 2 - side * .35, 30 * k, 8, 1.9); fin(...at(side * me.w * .2, me.h * .44), Math.PI / 2 + side * .5 + wag * .7, 25 * k, 6, 1.3);
        // чешуя бежит по спине
        g.save(); g.translate(X, Y); g.rotate(r * Math.PI / 180); g.beginPath(); g.roundRect(-me.w / 2, -me.h / 2, me.w, me.h, 9); g.clip(); g.lineWidth = 1.5; const R = 9 * k; for (let j = 0; j * R * .9 < me.h + R; j++) for (let i = 0; i * R * 2 < me.w + R * 2; i++) { const x = -me.w / 2 + i * R * 2 + (j % 2) * R, y = -me.h / 2 + j * R * .9, e = f * (.35 + .3 * Math.sin(x / 26 - t / 80)); g.strokeStyle = `rgba(150, 240, 222, ${e.toFixed(2)})`; g.beginPath(); g.arc(x, y, R, .25, Math.PI - .25); g.stroke(); } g.restore();
        if (t > GROW && t < BACK && often(.5)) { const x = X + rnd(-.4, .4) * me.w, y = Y - me.h * .3; F.dot('d', x, y, rnd(-10, 10), rnd(-80, -30), { c: ['rgba(230, 255, 250, .9)', 'rgba(90, 190, 200, .75)'], r: rnd(1.4, 3.6) * k, fall: -90, life: rnd(.35, .6) }); }
      }
    } else if (way === 'weapons') {
      const f = out(part(t, KNEAD, GROW), 2.2) * (1 - inn(part(t, BACK - 60, END - 60), 1.6)), hit = inn(part(t, GROW + 40, SWIPE), 1.8) * (1 - both(part(t, SWIPE + 60, BACK))), tx = p.el === me.el ? 0 : (p.x - me.x) * .62, ty = p.el === me.el ? 0 : (p.y - me.y) * .62; dx = tx * hit; dy = ty * hit - Math.sin(hit * Math.PI) * 26 * k; const b = Math.atan2(p.y - me.y || 1, p.x - me.x); r += Math.sin(part(t, GROW, SWIPE + 120) * Math.PI) * -side * 12;
      for (let i = -2; i <= 2; i++) { // когти выезжают из края, что смотрит на цель
        const [x, y] = round(me, .25 + b / TAU + i * .045, -4), L = 34 * k * f * (1 - Math.abs(i) * .1), c = b + i * .12; if (f <= .02) break; lo.save(); lo.translate(x + dx, y + dy); lo.rotate(c); lo.beginPath(); lo.moveTo(-6, -5 * k); lo.quadraticCurveTo(L * .7, -6 * k, L, 5 * k); lo.quadraticCurveTo(L * .5, 3 * k, -6, 5 * k); lo.closePath(); const l = lo.createLinearGradient(0, 0, L, 0); l.addColorStop(0, '#6a5844'); l.addColorStop(.5, '#e8d9b8'); l.addColorStop(1, '#fffbf0'); lo.fillStyle = l; lo.fill(); lo.strokeStyle = '#231a16'; lo.lineWidth = 1.4; lo.stroke(); lo.restore();
      }
      if (!cut && t >= SWIPE && p.el !== me.el) { cut = true; tug(S, p.el, Math.cos(b) * 11, Math.sin(b) * 9, 300, side * 3); for (let i = 0; i < 18; i++) F.spark(p.x + rnd(-24, 24), p.y + rnd(-12, 12), Math.cos(b) * rnd(60, 280) + rnd(-60, 60), Math.sin(b) * rnd(60, 280) + rnd(-60, 60), 'steel', { life: rnd(.2, .45) }); }
      const f2 = part(t, SWIPE - 20, SWIPE + 60), g2 = 1 - part(t, SWIPE + 170, SWIPE + 420); if (f2 > 0 && g2 > 0 && p.el !== me.el) for (let i = -1; i <= 1; i++) coat(g, () => { g.beginPath(); for (const u of run(8, (q2) => [p.x + i * 17 * k + mix(p.h * .34, -p.h * .34, q2) * side, p.y + mix(-p.h * .46, p.h * .46, q2) + Math.abs(i) * 3], 0, f2)) g.lineTo(...u); }, [[5.4 * k * g2, 'rgba(120, 30, 30, .75)'], [2.6 * k * g2, '#ffe9d6']]);
    } else {
      // лицо лепят заново: сжали в щепоть, растянули, и оно уже чужое
      const n = masks.length, u = part(t, KNEAD, BACK) * (n + 1), i = Math.floor(u), f = u - i, thin = n && t > KNEAD && t < BACK ? Math.abs(Math.cos(Math.min(1, f * 1.7) * Math.PI * .5)) ** 2 : 0, edge = n && t > KNEAD && t < BACK ? part(f, .72, 1) ** 2 : 0, zz = Math.max(i ? thin : 0, edge); sx *= 1 - .86 * zz; sy *= 1 + .5 * zz; r += Math.sin(u * 5) * 2 * (t > KNEAD && t < BACK ? 1 : 0);
      const who = t > KNEAD && t < BACK ? i : 0; masks.forEach((m, j) => { m.style.opacity = who === j + 1 ? '1' : '0'; const h = [1.12, .9, 1.16][j] || 1; m.style.transform = pose(0, 0, r, sx * (2 - h), sy * h); }); if (gh?.l[0]) gh.l[0].style.opacity = who ? '0' : '1';
      if (zz > .8 && often(1.4)) F.puff('dust', me.x + rnd(-14, 14), me.y + rnd(-.6, .6) * me.h, rnd(-90, 90), rnd(-20, 20), 4 * k, 12 * k, .3, { a: .7 });
    }
    gh?.put(pose(dx, dy, r, sx, sy));
  } };
});

/** Больше или меньше: выбирают, накладывая. @type {Scene} */
export const enlarge = (w) => {
  const { S, F, lo, me, view: v, k } = w, less = w.opts?.way === 'reduce', AT = [110, 330, 550], FALL = 1010, HIT = 1130, top = Math.max(1.25, Math.min(less ? 1 : 2.1, (v.w - 14) / me.w, 2.1)), Z = less ? [1, .66, .4, .2] : [1, mix(1, top, .32), mix(1, top, .64), top];
  const roomX = (/** @type {number} */ z) => clamp(me.x, v.l + me.w * z / 2 + 4, v.l + v.w - me.w * z / 2 - 4) - me.x, roomY = (/** @type {number} */ z) => Math.max(0, v.t + me.h * z / 2 + 4 - me.y) - Math.max(0, me.y + me.h * z / 2 + 4 - v.t - v.h);
  /** @type {ReturnType<typeof lift> | null} */
  let gh = null, n = 0, down = false;
  const size = (/** @type {number} */ t) => { let z = Z[0]; AT.forEach((a, i) => { if (t > a) { const q = part(t, a, a + 170); z = mix(Z[i], Z[i + 1], out(q, 2.4) + Math.sin(q * Math.PI) * .22); } }); return less ? mix(z, 1, out(part(t, FALL, HIT + 60), 2) + Math.sin(part(t, FALL, HIT + 60) * Math.PI) * .24) : mix(z, 1, inn(part(t, FALL, HIT), 2.2)); };
  return { ms: HIT + 90, begin() { gh = lift(w, me); }, step(t) {
    const END = less ? HIT + 60 : HIT;
    if (t < END) {
      const z = size(t), hop = less && t > 760 && t < FALL ? Math.abs(Math.sin((t - 760) / 250 * Math.PI)) * 17 * k : 0, pow = less ? 0 : z - 1; gh?.put(pose(roomX(z), roomY(z) - hop, less ? Math.sin(t / 45) * 5 * (hop > 0 ? 1 : 0) : 0, z));
      if (pow > 0) for (let i = 0; i < 5; i++) { const d = i * 4 * pow; lo.fillStyle = 'rgba(6, 4, 10, .1)'; lo.beginPath(); lo.roundRect(me.x + roomX(z) - me.w * z / 2 + 10 * pow - d, me.y + roomY(z) - me.h * z / 2 + 16 * pow - d, me.w * z + d * 2, me.h * z + d * 2, 14); lo.fill(); }
      while (n < 3 && t >= AT[n]) { // каждый толчок теснит соседей или, наоборот, пускает их ближе
        const p = less ? -8 - n * 3 : 10 + n * 7; shove(S, me, { push: p, far: 120 + n * 30, ms: 360, list: rest(w) }); for (let i = 0; i < 16; i++) { const [x, y, nx, ny] = round(me, i / 16, less ? 12 : 2), a = Math.hypot(nx, ny) || 1, s = less ? -rnd(60, 150) : rnd(70, 190); F.puff('dust', x, y, nx / a * s, ny / a * s, 5 * k, rnd(10, 18) * k, .34, { a: .8 }); } n++;
      }
      return;
    }
    if (!down) { down = true; gh?.home(); press(S, me.el, less ? .5 : 1); shove(S, me, { push: less ? 13 : 15, far: 170, list: rest(w) }); for (let i = 0; i < 24; i++) { const [x, y, nx, ny] = round(me, Math.random(), 0), a = Math.hypot(nx, ny) || 1; F.puff('dust', x, y, nx / a * rnd(60, 210), ny / a * rnd(60, 210), 5 * k, rnd(12, 20) * k, rnd(.3, .5), { a: .85 }); } }
  } };
};

/** Стихия: клуб, свет, искра. @type {Record<string, [string, string, string]>} */
const ELEM = { fire: ['fire', '255, 150, 60', 'fire'], cold: ['cold', '170, 214, 255', 'cold'], elec: ['elec', '130, 190, 255', 'elec'], acid: ['acid', '196, 240, 80', 'acid'], poi: ['poi', '176, 214, 96', 'poi'] };
/** @type {Scene} */
export const dragonBreath = timed((w) => {
  const { S, F, hi: g, lo, me, view: v, k } = w, [m, rgb, sp] = ELEM[w.opts?.type] || ELEM.fire, FULL = 470, HIC = 610, PUFF = 790, ms = 1080, add = m !== 'cold' && m !== 'poi', up = me.t - v.t > 60 * k ? -1 : 1, src = some(w, 5).filter((p) => p.el !== me.el);
  /** @type {ReturnType<typeof lift> | null} */
  let gh = null, hic = false, blow = false, down = false;
  return { ms, begin() {
    gh = lift(w, me); // вдох тянет соседей к себе, выдох отпускает
    for (const el of rest(w)) { const p = S.at(el), dx = me.x - p.x, dy = me.y - p.y, d = Math.hypot(dx, dy) || 1, f = 9 * Math.exp(-d / 170); if (f > .8) ride(w, el, 40, PUFF + 200, (t) => { const q = both(part(t, 40, FULL)) * (1 - out(part(t, PUFF - 20, PUFF + 90), 2)) - Math.sin(part(t, PUFF - 20, PUFF + 200) * Math.PI) * .8; return { transform: `translate(${(dx / d * f * q).toFixed(1)}px, ${(dy / d * f * q).toFixed(1)}px)` }; }, 20); }
  }, step(t, o) {
    const END = PUFF + 170, fill = both(part(t, 40, FULL)) * (1 - out(part(t, PUFF, END), 1.6)), jolt = Math.sin(part(t, HIC - 60, HIC + 90) * Math.PI);
    if (t < FULL - 40) for (const p of src) if (often(.55)) { const x = p.x + rnd(-.5, .5) * p.w, y = p.y + rnd(-.5, .5) * p.h, d = F.puff(m, x, y, 0, 0, rnd(3, 6) * k, 9 * k, rnd(.36, .5), { add, a: .9 }); d.to = { x: me.x, y: me.y, k: 34 }; d.drag = 2.4; }
    if (t < END) {
      const tr = fill > .85 ? Math.sin(t / 13) * 1.2 : 0; gh?.put(pose(tr, -jolt * 7 * k, tr * .5, 1 + .17 * fill + .05 * jolt, 1 + .42 * fill - .08 * jolt));
      // светится изнутри: ярче к горлу
      if (fill > .03) { const W = me.w * (1 + .17 * fill), H = me.h * (1 + .42 * fill); g.save(); g.beginPath(); g.roundRect(me.x - W / 2, me.y - H / 2 - jolt * 7 * k, W, H, 11); g.clip(); const l = g.createRadialGradient(me.x, me.y - H * .1, 4, me.x, me.y, W * .56); l.addColorStop(0, `rgba(${rgb}, ${.62 * fill})`); l.addColorStop(1, `rgba(${rgb}, 0)`); g.fillStyle = l; g.fillRect(me.x - W / 2, me.y - H, W, H * 2); g.restore(); lo.beginPath(); lo.roundRect(me.x - W / 2 - 2, me.y - H / 2 - 2, W + 4, H + 4, 13); lo.strokeStyle = `rgba(${rgb}, ${.75 * fill})`; lo.lineWidth = 3; lo.stroke(); }
    } else if (!down) { down = true; gh?.home(); press(S, me.el, .3); }
    const nose = (/** @type {number} */ s) => /** @type {P} */ ([me.x + s * me.w * .24, me.y + up * me.h * .62]);
    if (!hic && t >= HIC) { hic = true; const [x, y] = nose(1); for (let i = 0; i < 7; i++) F.puff(m, x, y, rnd(10, 60), up * rnd(50, 130), 4 * k, rnd(9, 15) * k, rnd(.28, .45), { add }); }
    if (t >= PUFF && t < PUFF + 210) for (const s of [-1, 1]) { const [x, y] = nose(s), a = up * (Math.PI / 2 - s * up * .55), p = 1 - part(t, PUFF + 90, PUFF + 210); for (let i = times(2.6 * p); i--;) { const b = a + rnd(-.16, .16), z = rnd(260, 430) * k; F.puff(m, x, y, Math.cos(b) * z, Math.sin(b) * z, 4 * k, rnd(13, 22) * k, rnd(.24, .4), { add }); } if (often(.9 * p)) F.spark(x, y, Math.cos(a) * rnd(160, 420), Math.sin(a) * rnd(160, 420), sp, { fall: 160 }); }
    if (!blow && t >= PUFF) { blow = true; shove(S, me, { push: 6, far: 100, list: [] }); }
    if (o > 0 && o < 200 && often(1.6)) { const [x, y] = round(me, Math.random(), 0), d = F.spark(x, y, 0, 0, sp, { life: .5, fall: 0, drag: 5 }); d.to = { x: w.c.x, y: w.c.y, k: 60 }; }
  } };
});

/** @type {Scene} */
export const flameBlade = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, WIND = 170, STRIKE = 300, GROW = 560, SWING = 720, ms = 1010, side = me.x < v.x ? 1 : -1, L = 100 * k, b = 7 * k, hx = clamp(me.x, v.l + 62 * k, v.l + v.w - 62 * k), hy = Math.max(me.t + 4, v.t + L * .9);
  /** Куда съехала плитка: оттяжка, рывок вбок, домой. @param {number} t */
  const x = (t) => (t < WIND ? -side * 15 * both(part(t, 0, WIND)) : t < STRIKE ? mix(-side * 15, side * 34, inn(part(t, WIND, STRIKE), 1.4)) : side * 34 * (1 - both(part(t, STRIKE + 40, GROW)))) * k;
  return { ms, begin() { ride(w, me.el, 0, GROW, (t) => ({ transform: `translateX(${x(t).toFixed(1)}px) rotate(${(x(t) * .06).toFixed(2)}deg)` }), 34); for (const el of rest(w)) { const p = S.at(el); if (Math.abs(p.x - me.x) < me.w && Math.abs(p.y - me.y) < me.h * 1.6) ride(w, el, WIND, STRIKE + 160, (t) => { const q = Math.sin(part(t, WIND, STRIKE + 160) * Math.PI); return { transform: `translateX(${(-side * 4 * q).toFixed(1)}px)` }; }, 10); } }, step(t, o) {
    // чиркнула: искры бьют из-под нижней кромки назад
    if (t > WIND && t < STRIKE) for (let i = times(5); i--;) F.spark(me.x + x(t) + side * rnd(-.5, .5) * me.w, me.t + me.h + 2, -side * rnd(120, 460), rnd(-60, 170), 'steel', { life: rnd(.18, .42) });
    // огонь бежит по кромке к углу
    const lit = part(t, STRIKE - 40, STRIKE + 120), dim = 1 - part(t, STRIKE + 120, GROW); if (lit > 0 && dim > 0) for (let i = times(3.4 * dim); i--;) F.puff('fire', me.x + x(t) - side * me.w * .5 + side * me.w * lit * Math.random(), me.t + me.h * mix(1, .1, Math.random() * lit), rnd(-14, 14), rnd(-110, -50), 4 * k, rnd(9, 15) * k, rnd(.2, .34), { add: true });
    const grow = out(part(t, STRIKE + 40, GROW), 1.8); if (grow <= .02) return;
    const wind = both(part(t, GROW, GROW + 90)), sw = inn(part(t, GROW + 90, SWING + 30), 1.6), back = both(part(t, SWING + 80, ms)), A0 = -Math.PI / 2 - side * .9, a = mix(mix(mix(-Math.PI / 2 + side * .2, A0, wind), -Math.PI / 2 + side * 1.75, sw), -Math.PI / 2 + side * .2, back);
    if (sw > 0 && t < SWING + 260) { const f = 1 - part(t, SWING + 20, SWING + 260), n = 16; for (const [R, z, c] of /** @type {[number, number, string][]} */ ([[1.02, .42, `rgba(224, 84, 24, ${.55 * f})`], [1, .26, `rgba(255, 176, 60, ${.75 * f})`], [.97, .09, `rgba(255, 246, 214, ${.95 * f})`]])) { g.beginPath(); for (const u of run(n, (q) => { const A = mix(A0, a, q); return [hx + Math.cos(A) * L * R, hy + Math.sin(A) * L * R]; })) g.lineTo(...u); for (const u of run(n, (q) => { const A = mix(A0, a, q), r = L * R * (1 - z * Math.sin(q * Math.PI * .5) * (.8 + .2 * Math.sin(q * 23 + t / 40))); return [hx + Math.cos(A) * r, hy + Math.sin(A) * r]; }).reverse()) g.lineTo(...u); g.closePath(); g.fillStyle = c; g.fill(); } if (often(2)) { const r = L * rnd(.5, 1.05), A = mix(A0, a, Math.random()); F.spark(hx + Math.cos(A) * r, hy + Math.sin(A) * r, rnd(-40, 40), rnd(-70, 10), 'fire'); } }
    const [X, Y, s, q] = sink(w, o, hx, hy); if (q >= 1) return; g.save(); g.translate(X, Y); g.rotate(a + q * side * 2); g.scale(s, s * -side); fireSword(g, L, b, t, grow); g.restore();
    if (o < 0 && often(.7)) { const u = rnd(.2, 1); F.spark(hx + Math.cos(a) * L * u * grow, hy + Math.sin(a) * L * u * grow, rnd(-20, 20), rnd(-90, -30), 'fire', { life: rnd(.25, .5), fall: -30 }); }
  } };
});

/** @type {Scene} */
export const levitate = timed((w) => {
  const { S, F, hi, lo, me, k } = w, p = foe(w, 130), UP = 460, HOOP = [560, 940], DOWN = 1060, HIT = 1330, ms = 1290;
  const high = (/** @type {number} */ t) => both(part(t, 40, UP)) * (1 - both(part(t, DOWN, HIT))), bits = Array.from({ length: 11 }, (_, i) => ({ x: p.x + (hash(i) - .5) * p.w * 1.15, y: p.y + (hash(i + 9) - .1) * p.h * .8, h: mix(24, 62, hash(i + 3)) * k, r: mix(1.6, 3.6, hash(i + 5)) * k, at: hash(i + 7) * 180 }));
  /** @type {ReturnType<typeof lift> | null} */
  let gh = null, down = false;
  return { ms, begin() { press(S, me.el, .4); gh = lift(w, p); }, step(t) {
    if (t >= HIT) { if (!down) { down = true; gh?.home(); tug(S, p.el, 0, 2, 200); } return; }
    const h = high(t), y = (-34 * h + Math.sin(t / 170) * 4 * h) * k, x = Math.sin(t / 260) * 5 * h * k, r = Math.sin(t / 230 + 1) * 5.5 * h, z = 1 + .13 * h;
    for (let i = 0; i < 6; i++) { const d = (i - 3) * 3.4 * h; lo.fillStyle = `rgba(6, 4, 10, ${(.09 * Math.min(1, h * 3)).toFixed(3)})`; lo.beginPath(); lo.roundRect(p.l + d + 5 * h, p.t + d + 9 * h, p.w - d * 2 - 10 * h, p.h - d * 2, 14); lo.fill(); }
    // обруч проходит от края до края: дальняя половина за плиткой, ближняя перед ней
    const q = part(t, HOOP[0], HOOP[1]), show = part(t, HOOP[0] - 90, HOOP[0]) * (1 - part(t, HOOP[1], HOOP[1] + 110)), X = p.x + x + mix(-.68, .68, both(q)) * p.w, Y = p.y + y, ry = p.h * .95 * mix(.4, 1, show), rx = 13 * k * mix(.4, 1, show);
    if (show > 0) for (const [g, a, b] of /** @type {[CanvasRenderingContext2D, number, number][]} */ ([[lo, Math.PI / 2, Math.PI * 1.5], [hi, -Math.PI / 2, Math.PI / 2]])) for (const [lw, c] of /** @type {[number, string][]} */ ([[6.4, `rgba(23, 20, 31, ${.8 * show})`], [3.8, `rgba(214, 150, 62, ${show})`], [1.4, `rgba(255, 244, 206, ${show})`]])) { g.strokeStyle = c; g.lineWidth = lw * k; g.beginPath(); g.ellipse(X, Y, rx, ry, 0, a, b); g.stroke(); }
    if (q > 0 && q < 1 && often(.6)) F.spark(X + rx, Y + rnd(-1, 1) * ry, rnd(-10, 30), rnd(-20, 20), 'gold', { fall: 30, life: .3 });
    gh?.put(pose(x, y, r, z));
    for (const b of bits) { const u = both(part(t, 60 + b.at, UP + b.at)) * (1 - inn(part(t, DOWN + b.at * .5, HIT - 20), 1.6)); if (u <= 0) continue; const Y1 = b.y - b.h * u + Math.sin(t / 140 + b.at) * 2.5 * u, a = t / 300 + b.at; hi.save(); hi.translate(b.x, Y1); hi.rotate(a); hi.beginPath(); for (let i = 0; i < 5; i++) hi.lineTo(Math.cos(i / 5 * TAU) * b.r * (i % 2 ? .75 : 1.1), Math.sin(i / 5 * TAU) * b.r); hi.closePath(); hi.fillStyle = '#d8c8e8'; hi.fill(); hi.strokeStyle = '#3d3450'; hi.lineWidth = 1; hi.stroke(); hi.restore(); }
  } };
});

const ABC = [...'АЗБУКАВЕДИГЛАГОЛЬЗНАЮ'];
/** @type {Scene} */
export const borrowed = timed((w) => {
  const { S, F, hi: g, lo, me, k } = w, p = foe(w, 125), OPEN = 300, SHUT = 1130, END = 1290, FLOW = [330, 1060];
  const chars = ABC.map((ch, i) => ({ ch, at: mix(FLOW[0], FLOW[1] - 330, i / ABC.length), x: p.l + p.w * mix(.36, .9, hash(i)), y: p.t + p.h * mix(.25, .8, hash(i + 40)), m: (hash(i + 7) - .5) * 70 * k, s: mix(12, 18, hash(i + 3)) * k, in: false }));
  /** @type {ReturnType<typeof lift> | null} */
  let gh = null, down = false;
  return { ms: END - 20, begin() { press(S, me.el, .4); if (p.el !== me.el) { gh = lift(w, p); const n = gh.l[0]; if (n) n.style.transformOrigin = '0% 50%'; } }, step(t) {
    if (gh && !down) {
      if (t >= END) { down = true; gh.home(); tug(S, p.el, 0, 3, 200); for (let i = 0; i < 8; i++) F.puff('dust', p.l + p.w, p.y + rnd(-.4, .4) * p.h, rnd(20, 90), rnd(-30, 30), 4 * k, 11 * k, .35, { a: .7 }); } else {
        // обложка распахивается вокруг левого края, под ней страницы
        const q = both(part(t, 60, OPEN)) * (1 - inn(part(t, SHUT, END), 1.7)), c = Math.cos(q * Math.PI * .86); gh.l[0].style.transform = `perspective(520px) rotateY(${(-q * 155).toFixed(1)}deg)`;
        const X = p.l + 5, Y = p.t + 4, W = p.w - 9, H = p.h - 8; lo.beginPath(); lo.roundRect(p.l, p.t, p.w, p.h, 9); lo.fillStyle = '#5a3a2a'; lo.fill(); for (const d of [3, 1.5, 0]) { lo.beginPath(); lo.roundRect(X + d, Y + d * .6, W, H, 5); lo.fillStyle = d ? '#cbb88f' : '#f5e9cd'; lo.fill(); } lo.strokeStyle = 'rgba(96, 66, 40, .75)'; lo.lineWidth = 1.3; for (let i = 1; i <= 4; i++) { const y = Y + H * i / 5, e = 1 - part(t, FLOW[0] + i * 90, FLOW[0] + 260 + i * 90) * .0; lo.beginPath(); for (let x = 0; x <= 1; x += .04) if (hash(Math.round(x * 25) + i * 50) > .2 * e) lo.lineTo(X + 8 + x * (W - 16), y + Math.sin(x * 60 + i) * 1.2); lo.stroke(); }
        // листы перекидываются один за другим
        for (let i = 0; i < 3; i++) { const u = part(t, OPEN - 40 + i * 230, OPEN + 210 + i * 230); if (u <= 0 || u >= 1 || c > .6) continue; const a = Math.cos(u * Math.PI), bend = Math.sin(u * Math.PI) * 13 * k; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + W * a * .5, Y - bend * 1.6, X + W * a, Y - bend); g.lineTo(X + W * a, Y + H - bend); g.quadraticCurveTo(X + W * a * .5, Y + H - bend * 1.6, X, Y + H); g.closePath(); g.fillStyle = a > 0 ? '#fff7e0' : '#dfd0aa'; g.fill(); g.strokeStyle = 'rgba(70, 48, 30, .7)'; g.lineWidth = 1.1; g.stroke(); }
      }
    }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const c of chars) {
      const q = part(t, c.at, c.at + 330); if (q <= 0) continue;
      if (q >= 1) { if (!c.in) { c.in = true; if (hash(c.at) > .5) press(S, me.el, .16); for (let i = 0; i < 3; i++) F.spark(me.x + rnd(-12, 12), me.y, rnd(-70, 70), rnd(-90, 20), 'gold', { life: .28 }); } continue; }
      const e = both(q), [x, y] = bow([c.x, c.y], [mix(c.x, me.x, .5) + c.m, Math.min(c.y, me.y) - 46 * k + c.m * .3], [me.x, me.y], e), z = c.s * Math.sin(Math.min(1, .3 + q * 1.1) * Math.PI * .5) * (1 - .45 * inn(q, 3));
      g.save(); g.translate(x, y); g.rotate(Math.sin(q * 5 + c.m) * .4); g.font = `700 ${z.toFixed(1)}px serif`; g.lineJoin = 'round'; g.strokeStyle = 'rgba(48, 28, 14, .9)'; g.lineWidth = 3.4; g.strokeText(c.ch, 0, 0); g.fillStyle = '#ffe9b4'; g.fillText(c.ch, 0, 0); g.restore();
    }
  } };
});

/** Цвет от одного к другому. @param {number[]} a @param {number[]} b @param {number} q */
const hue = (a, b, q) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], q))).join()})`;
/** @type {Scene} */
export const witherBloom = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, GROW = 330, DRY = 760, BUD = 860, OPEN = 1120, BACK = 1560, END = 1800, side = me.x < v.x ? 1 : -1, up = me.t - v.t > 96 * k ? -1 : 1, Y0 = me.y + up * me.h * .44, X0 = me.x - side * me.w * .3, A = /** @type {P} */ ([X0, Y0]), M = /** @type {P} */ ([X0 + side * 6 * k, Y0 + up * 72 * k]), B = /** @type {P} */ ([X0 + side * 96 * k, Y0 + up * 66 * k]), f = (/** @type {number} */ q) => bow(A, M, B, q);
  const fall = Array.from({ length: 12 }, (_, i) => ({ q: (i + .6) / 12, at: GROW + 110 + hash(i) * 300, off: false }));
  return { ms: END, begin() { press(S, me.el, .4); }, step(t) {
    if (t >= END) return;
    const back = inn(part(t, BACK, END), 1.5), grow = out(part(t, 20, GROW), 1.7) * (1 - back), dry = part(t, GROW, DRY), left = 1 - part(t, GROW + 110, DRY), c = [[95, 160, 74], [127, 191, 90], [63, 127, 70]].map((x) => hue(x, [104, 82, 62], dry));
    bough(g, f, grow, 6.4 * k, 13 * k * mix(.35, 1, left), left > .02 ? 12 : 0, t, c, dry);
    for (const l of fall) if (!l.off && t >= l.at) { l.off = true; const [x, y] = f(l.q); for (let i = 0; i < 4; i++) F.dot('h', x + rnd(-7, 7), y + rnd(-7, 7), rnd(-34, 34), rnd(-20, 50), { pts: [-4, -1, 1, -3, 4, 1, -1, 2.6], c: ['#8f7f6b', '#5c5046', ''], r: 3, life: rnd(.45, .8), spin: rnd(-8, 8), drag: 1.4, fall: 130 }); F.puff('necro', x, y, rnd(-20, 20), rnd(-30, 0), 4 * k, 11 * k, .4, { a: .6 }); }
    // почка на конце сухой ветки набухла и раскрылась
    const [x, y] = f(Math.max(.02, grow)), bud = pop(part(t, DRY, BUD)), open = out(part(t, BUD + 30, OPEN), 1.8) * (1 - back); if (bud <= 0 || back >= 1) return;
    g.save(); g.translate(x, y); g.scale(1 - .7 * back, 1 - .7 * back); g.rotate(side * .2);
    if (open > 0) for (const [n, R, col, off] of /** @type {[number, number, string, number][]} */ ([[7, 27, '#e88fb4', 0], [6, 20, '#ffc2d8', .4], [5, 12, '#fff0f4', .1]])) for (let i = 0; i < n; i++) { const z = R * k * open; g.save(); g.rotate(i / n * TAU + off + (1 - open) * 1.2); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(z * .3, -z * .5, z * .95, -z * .42, z, 0); g.bezierCurveTo(z * .95, z * .42, z * .3, z * .5, 0, 0); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = '#7a2f52'; g.lineWidth = 1.1; g.stroke(); g.restore(); }
    g.beginPath(); g.arc(0, 0, (open > 0 ? 5.2 : 7 * bud) * k, 0, TAU); g.fillStyle = open > 0 ? '#ffd76a' : '#d6709a'; g.fill(); g.strokeStyle = '#5c2540'; g.lineWidth = 1.2; g.stroke(); g.restore();
    if (open > .5 && t < BACK && often(.35)) F.spark(x + rnd(-20, 20) * k, y + rnd(-20, 20) * k, rnd(-20, 20), rnd(-10, 40), 'pink', { life: rnd(.4, .7), fall: 30 });
  } };
});

const SMELL = [['#ff9d6c', '255, 157, 108'], ['#a5e07a', '165, 224, 122'], ['#8fc8ff', '143, 200, 255'], ['#e7a2ff', '231, 162, 255'], ['#ffe07a', '255, 224, 122']];
/** @type {Scene} */
export const beastSense = timed((w) => {
  const { S, hi: g, me, view: v, k } = w, UP = 300, SNIFF = [380, 560, 740], ms = 1150, side = me.x < v.x ? 1 : -1, s = 43 * k, up = me.t - v.t > s * 1.6, base = up ? me.t + 3 : me.t + me.h * .9, X = me.x - side * me.w * .16;
  const src = some(w, 5).filter((p) => p.el !== me.el && card(p)), nose = (/** @type {number} */ n) => /** @type {P} */ ([X + side * s * mix(1.08, .96, n), base - s * mix(.78, 1.12, n)]);
  return { ms, begin() { press(S, me.el, .4); for (const [i, p] of src.entries()) ride(w, p.el, 300 + i * 70, 1100, (t) => ({ transform: `rotate(${(Math.sin(part(t, 300 + i * 70, 1100) * Math.PI * 4) * 1.1).toFixed(2)}deg)` }), 18); }, step(t, o) {
    const q = o < 0 ? 0 : inn(part(o, 0, 380), 1.5), h = out(part(t, 40, UP), 1.9) * (1 - q), sniff = SNIFF.reduce((m, a) => Math.max(m, Math.sin(part(t, a - 70, a + 90) * Math.PI)), 0), nod = .1 + .34 * both(part(t, UP, UP + 120)) + sniff * .16;
    // запахи текут от плиток к носу, у каждой свой цвет
    const N = nose(part(t, UP, UP + 120));
    for (const [i, p] of src.entries()) {
      const a = inn(part(t, 330 + i * 60, 760 + i * 60), 1.2), z = inn(part(t, 800 + i * 50, ms + 60), 1.4), c = SMELL[i % SMELL.length]; if (a <= 0 || z >= 1) continue; const M = /** @type {P} */ ([mix(p.x, N[0], .5) + (hash(i) - .5) * 90 * k, Math.min(p.y, N[1]) - 30 * k]), wv = (/** @type {number} */ u) => { const [x, y] = bow([p.x, p.y], M, N, u); const e = 15 * k * Math.sin(Math.min(1, u * 1.15) * Math.PI) ** .7; return /** @type {P} */ ([x + Math.sin(u * 12 - t / 85 + i) * e, y + Math.cos(u * 9 - t / 100 + i * 2) * e]); }, L = run(38, wv, z, a);
      for (const [lw, col] of /** @type {[number, string][]} */ ([[17, `rgba(${c[1]}, .16)`], [10, `rgba(${c[1]}, .26)`], [4.6, `rgba(${c[1]}, .5)`], [1.4, c[0]]])) { g.strokeStyle = col; g.lineWidth = lw * k; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (const u of L) g.lineTo(...u); g.stroke(); }
    }
    if (h > .02) { g.save(); g.beginPath(); g.rect(v.l, v.t, v.w, base - v.t); g.clip(); g.translate(X, base + s * .1 + (1 - h) * s * 2.2); g.scale(side, 1); hound(g, s, nod, sniff, Math.sin(part(t, SNIFF[1], SNIFF[1] + 260) * Math.PI) * .9, t > 920 && t < 1010 ? 1 : 0); g.restore(); }
  } };
});
