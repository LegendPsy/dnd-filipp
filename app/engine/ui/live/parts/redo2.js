// ВОЗВРАЩЁННЫЕ АЛЕКСЕЕМ СЦЕНЫ ЗАКЛИНАНИЙ 1–5 КРУГА, НАРИСОВАННЫЕ ЗАНОВО. Прежние были плоскими картинками с контуром; здесь огонь, камень, масло,
// листва и золото считаются видеокартой (redo2-lens.js, как это устроено: ../lens.js). Свои таблицы заклинаний остались в прежних частях, они берут сцены
// отсюда. Броски: redo2-rolls.js.
//
// СЦЕНАРИИ
//  пламя на плитке (пиротехника) — горит сама верхняя кромка плитки: языки растут, их рвёт вверх, на плитке лежит их свет. Ракеты вылетают из этого
//    огня, и на каждый пуск он приседает. Для дыма огонь придушен: опал, кромка дотлевает, и дым валит со всей её длины.
//  пылающий шар — огонь над плиткой стянулся в шар, он кипит и крутится от собственного хода, языки сносит назад. Покатился, разогнался, врезался
//    в соседнюю плитку: та отлетела, шар отскочил, встал и горит. На листе за ним дотлевают угли.
//  рост растений — листья лезут из щелей между плитками, сперва у нажатой, дальше всё шире, закрывают лист, раскрываются цветы. Плитки под ними
//    ворочаются. Постояло, и листва ушла обратно в щели, от краёв к нажатой.
//  свадьба — две плитки съехались, с двух сторон летят два золотых кольца, крутятся, и в полёте продеваются одно в другое: звякнули, качнулись. На всех
//    сыплются лепестки. Кольца ушли в плитки, каждой своё.
//  скольжение — с нажатой плитки срываются капли, падают на лист, расплываются и сливаются в тонкую плёнку под плитками; те едут, шлёпаются, встают и
//    опять едут. Плёнка редеет.
//  потолок в грязь — сверху опускается каменный свод. Камень темнеет от сырости, размякает, провисает, капает и срывается целым пластом: прошёл
//    через весь лист, плитки вбивает вниз одну за другой, и они отряхиваются.

import { part, mix, inn, out, both, rnd, clamp, press, shove } from '../kit.js';
import { foe, some } from '../holds/first.js';
import { other } from '../ways.js';
import { drop, plate, put } from '../lens.js';
import { often, timed, times } from './circle1-draw.js';
import { hash } from './druid-draw.js';
import { sink } from './spells2b-self.js';
import { cards, dust, go, hump } from './spells5a-kit.js';
import { BALL, FIRE, GAPS, LEAVES, MUD, OIL, RINGS } from './redo2-lens.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('../holds/world.js').Scene} Scene */
/** @typedef {import('../ways.js').Way} Way */
/** @typedef {import('./spells5a-kit.js').Pose} Pose */
/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
const TAU = Math.PI * 2;
/** Поднялось и сошло: 0…1…0. @param {number} t @param {number} a @param {number} b @param {number} c @param {number} d */
const hold = (t, a, b, c, d) => both(part(t, a, b)) * (1 - both(part(t, c, d)));
/** Один раз за сцену. */
const once = () => { const done = new Set(); return (/** @type {string | number} */ k, /** @type {() => void} */ f) => { if (!done.has(k)) { done.add(k); f(); } }; };
/** Остальные плитки. @param {World} w @param {Tile[]} skip */
const rest = (w, ...skip) => cards(w).filter((p) => !skip.some((s) => s.el === p.el)).map((p) => p.el);
/** Чёткость рисунка на w×h точек листа: не больше px точек; телефон не успевает, рисуем мягче. @param {number} W @param {number} H @param {number} px */
export function clear(W, H, px) {
  const q = Math.min(1.35, Math.sqrt(px / (W * H))); let fine = 1, slow = 0, last = 0;
  return (/** @type {number} */ t) => { if (last && t - last > 27 && ++slow > 5) { fine = Math.max(.5, fine * .75); slow = 0; } last = t; return q * fine; };
}

/** Верхняя кромка плитки горит. pw — сила огня, 1 обычная. @param {World} w @param {number} t @param {number} pw */
export function blaze(w, t, pw) {
  if (pw <= .02) return;
  const { me, F, lo, hi: g, k } = w, hw = Math.min(me.w * .46, 130 * k), H = 74 * k, x = me.x - hw - 34, y = me.t - H * 1.5, h = H * 1.5 + 22 * k, W = hw * 2 + 68;
  F.light(lo, me.x, me.t - 10 * k, hw * 2, .5 * pw, '255, 140, 60'); F.light(g, me.x, me.t + 6 * k, hw * 1.2, .3 * pw, '255, 150, 60');
  if (!put(g, FIRE, x, y, W, h, 1.3, { F: [W / 2, H * 1.5 + 9 * k, hw, H], t: t / 1000 + 2, PW: pw, ICE: 0 })) for (let i = times(3 * pw); i--;) F.puff('fire', me.x + rnd(-hw, hw), me.t, rnd(-12, 12), rnd(-120, -60), 7 * k, 17 * k, rnd(.25, .45), { add: true });
  if (often(.35 * pw)) F.spark(me.x + rnd(-hw, hw) * .8, me.t - rnd(10, 40) * k, rnd(-30, 30), rnd(-170, -70), 'fire', { life: rnd(.4, .8), fall: -40 });
}

/** @type {Scene} */
export const flamingSphere = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, p = foe(w, 170), R = Math.min(29 * k, 46), GO = 400, HIT = 840, BACK = 1260, ms = 1720, solo = p.el === me.el, dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 1, ux = solo ? 0 : dx / d, uy = solo ? -1 : dy / d;
  const edge = Math.min(ux ? p.w * .5 / Math.abs(ux) : 1e4, uy ? p.h * .5 / Math.abs(uy) : 1e4), far = solo ? 90 * k : Math.max(24, d - edge - R * .75), home = far * .42;
  /** Сколько прокатился. @param {number} t */
  const way = (t) => (t < HIT ? far * inn(part(t, GO, HIT), 1.9) : mix(far, home, out(part(t, HIT, BACK), 2.2)));
  const pos = (/** @type {number} */ t) => { const s = way(t); return /** @type {P} */ ([clamp(me.x + ux * s, v.l + R, v.l + v.w - R), clamp(me.y + uy * s, v.t + R, v.t + v.h - R)]); };
  const coals = /** @type {{x: number, y: number, t: number}[]} */ ([]); let hit = false, last = 0;
  const A = R * 5.2; // кусок с запасом на языки
  return { ms, begin() { press(S, me.el, .5); go(w, me, 0, GO + 200, (t) => ({ y: 5 * hump(t, GO - 60, GO + 160), sy: 1 - .06 * hump(t, 0, GO) }), 20); }, step(t, o) {
    const [x, y] = pos(t), s = way(t), sp = clamp((way(t + 8) - way(t - 8)) / 16 * 1.9, -1, 1), born = out(part(t, 40, GO), 1.7), [X, Y, z, e] = sink(w, o, x, y);
    if (Math.abs(s - last) > 9) { last = s; coals.push({ x: x + rnd(-.5, .5) * R, y: y + rnd(.1, .8) * R, t }); }
    for (const [i, c] of coals.entries()) { const a = 1 - part(t, c.t + 120, c.t + 900); if (a > 0) for (let j = 0; j < 3; j++) { lo.fillStyle = `rgba(255, ${Math.round(mix(70, 190, a))}, ${Math.round(mix(20, 90, a))}, ${.8 * a})`; lo.beginPath(); lo.arc(c.x + (hash(i * 3 + j) - .5) * R * 1.4, c.y + (hash(i * 5 + j) - .5) * R * .9, mix(.8, 2.6, hash(i + j * 7)) * k * a, 0, TAU); lo.fill(); } }
    if (e >= 1) return;
    // огонь сперва стоит над плиткой, потом его скручивает в шар
    if (t < GO) blaze(w, t, .9 * hump(t, -120, GO)); const r = R * born * z; if (r < 1) return;
    F.light(lo, X, Y, r * 4.4, .55, '255, 130, 50'); const turn = sp < 0 ? -1 : 1, V = Math.max(.02, Math.abs(sp)) * turn, squash = t >= HIT ? .2 * hump(t, HIT, HIT + 130) : 0, a = A * born * z;
    g.save(); g.translate(X, Y); g.rotate(Math.atan2(uy, ux)); g.scale(1 - squash, 1 + squash * .6); g.rotate(-Math.atan2(uy, ux));
    if (!put(g, BALL, -a / 2, -a * .56, a, a, Math.min(1.6, 260 / a), { C: [a / 2, a * .56], r, V: [ux * V, uy * V], ROLL: s / R * turn, t: t / 1000 + 1, PW: 1 })) for (let i = times(4); i--;) F.puff('fire', X + rnd(-.5, .5) * r, Y + rnd(-.5, .5) * r, rnd(-20, 20), rnd(-80, -20), r * .5, r, rnd(.15, .3), { add: true });
    g.restore();
    if (often(.9) && o < 0) F.spark(x + rnd(-1, 1) * R, y + rnd(-1, .6) * R, -ux * sp * 160 + rnd(-30, 30), -uy * sp * 160 + rnd(-120, -30), 'fire', { life: rnd(.3, .6), fall: -30 });
    if (!hit && t >= HIT) { hit = true; const X1 = x + ux * R, Y1 = y + uy * R; if (!solo) { go(w, p, HIT, HIT + 620, (q) => { const z1 = Math.exp(-(q - HIT) / 150) * Math.sin(part(q, HIT, HIT + 110) * Math.PI / 2), back = Math.sin((q - HIT) / 52) * Math.exp(-(q - HIT) / 170) * 4; return { x: ux * 24 * k * z1 + ux * back, y: uy * 22 * k * z1 + uy * back, r: (ux >= 0 ? 1 : -1) * 5 * z1, sx: 1 - .06 * z1 * Math.abs(ux), sy: 1 - .1 * z1 * Math.abs(uy) }; }, 40); shove(S, p, { push: 10, far: 130, list: rest(w, p) }); }
      for (let i = 34; i--;) { const b = Math.atan2(-uy, -ux) + rnd(-1.5, 1.5), q = rnd(80, 380); F.spark(X1, Y1, Math.cos(b) * q, Math.sin(b) * q, 'fire', { life: rnd(.3, .8) }); } for (let i = 14; i--;) F.puff('fire', X1, Y1, rnd(-130, 130) - ux * 40, rnd(-130, 60) - uy * 40, 7 * k, rnd(16, 28) * k, rnd(.25, .5), { add: true }); }
  } };
});

/** @type {Way} */
export const plantGrowth = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, END = 3160, OFF = 2080, ME = [me.x - v.l, me.y - v.t], FAR = Math.max(...[[0, 0], [v.w, 0], [0, v.h], [v.w, v.h]].map(([x, y]) => Math.hypot(x - ME[0], y - ME[1]))), Z = Math.min(1.35, k), q = clear(v.w, v.h, 620000);
  const near = [me, ...cards(w)].sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)).slice(0, 24), T = new Float32Array(96), S1 = 1 + 190 / FAR; near.forEach((p, i) => T.set([p.l - v.l, p.t - v.t, p.w, p.h], i * 4));
  const map = plate(GAPS, v.w, v.h, .25, { T }); S.back(() => drop(map));
  const grow = (/** @type {number} */ t) => S1 * out(part(t, 40, 1320), 1.35), wake = (/** @type {Tile} */ p) => 90 + 1050 * (Math.hypot(p.x - me.x, p.y - me.y) / FAR) ** 1.2;
  return { ms: END - 60, begin() {
    press(S, me.el, .8);
    // корни проходят под плиткой: приподняли, она ворочается на листве, потом легла
    for (const p of near) { const A = wake(p), s = hash(p.x + p.y) * 9, d = s % 2 < 1 ? -1 : 1; go(w, p, A, END, (t) => { const z = both(part(t, A, A + 420)) * (1 - both(part(t, OFF + 260, END - 80))); return { y: -9 * k * hump(t, A, A + 420) - 2 * k * z + Math.sin(t / 330 + s) * 1.3 * z, x: Math.sin(t / 410 + s) * 1.6 * z, r: d * (2.4 * hump(t, A, A + 520) + 1.5 * z) + Math.sin(t / 360 + s) * .8 * z }; }, 60); }
  }, step(t) {
    if (t >= END) return;
    if (map) put(g, LEAVES, v.l, v.t, v.w, v.h, q(t), { MAP: map, ME, FR: grow(t), GO: 1.3 * inn(part(t, OFF, END - 60), 1.35), FAR, t: t / 1000, Z, LUSH: S1 * 1.15 * out(part(t, 880, 1760), 1.3) });
    const R = grow(t) * FAR; if (t < 1200) for (let i = times(1.4 * w.f); i--;) { const a = rnd(0, TAU), x = me.x + Math.cos(a) * R * .9, y = me.y + Math.sin(a) * R * .9; if (x > v.l && x < v.l + v.w && y > v.t && y < v.t + v.h) F.puff('dust', x, y, rnd(-40, 40), rnd(-50, 0), 4 * k, 12 * k, .4, { a: .55 }); }
    if (t > 1300 && t < OFF && often(.25 * w.f)) F.dot('d', v.l + rnd(0, v.w), v.t + rnd(.1, .9) * v.h, rnd(-20, 20), rnd(-46, -16), { c: ['#fbffc4', '#c8e07a'], r: rnd(.8, 1.6) * k, life: rnd(.6, 1), drag: .3 });
  } };
});

/** Лепесток, нарисованный один раз: мягкая чашечка, свет на загнутом крае. @param {number} i @param {number} s */
function petal(i, s) {
  const c = document.createElement('canvas'), n = 48; c.width = c.height = n; const d = /** @type {G} */ (c.getContext('2d')), a = i ? ['#fff6f4', '#f3cdd2', '#d99aa8'] : ['#ffe6e6', '#eba4b4', '#c26a84'];
  d.translate(n / 2, n / 2); d.scale(n / 48, n / 48); d.beginPath(); d.moveTo(0, 21); d.bezierCurveTo(-9, 15, -20, 2, -15, -11); d.bezierCurveTo(-11, -20, -4, -19, 0, -14.5); d.bezierCurveTo(4, -19, 12, -20, 15, -11); d.bezierCurveTo(20, 2, 9, 15, 0, 21); d.closePath();
  const l = d.createRadialGradient(-5, -9, 1, 0, 0, 27); l.addColorStop(0, a[0]); l.addColorStop(.5, a[1]); l.addColorStop(1, a[2]); d.fillStyle = l; d.fill(); d.clip(); const m = d.createLinearGradient(-3, 0, 15, 4); m.addColorStop(0, 'rgba(120, 40, 64, 0)'); m.addColorStop(.3, 'rgba(120, 40, 64, .22)'); m.addColorStop(1, 'rgba(255, 255, 255, .2)'); d.fillStyle = m; d.fillRect(-24, -24, 48, 48);
  return { c, s };
}
/** Свадьба внутри «Церемонии»: движение нажатой, движение второй, рисунок. o — пора уходить, 0…1. */
export const WEDDING = 3180;
/** @param {World} w @returns {{move: (t: number) => Pose, other?: (t: number) => Pose, step: (t: number, o: number) => void}} */
export const wedding = (w) => {
  const { S, F, hi: g, me, k, view: v } = w, do1 = once(), p = other(w, me.h * 1.1), solo = p.el === me.el, mx = (me.x + p.x) / 2, my = (me.y + p.y) / 2, row = Math.abs(me.y - p.y) < me.h * .5, FLY = [620, 1420], LEAVE = [2360, 2760];
  const near = (/** @type {Tile} */ q) => (row ? { x: mx + Math.sign(q.x - mx) * (q.w / 2 + 2) - q.x, y: my - q.y } : { x: mx - q.x, y: my + Math.sign(q.y - my) * (q.h / 2 + 2) - q.y }), A = near(me), B = near(p);
  const pose = (/** @type {number} */ t, /** @type {P2} */ d) => { const q = hold(t, 480, 860, LEAVE[1] - 60, LEAVE[1] + 280), clink = Math.exp(-Math.max(0, t - FLY[1]) / 130) * (t > FLY[1] ? 1 : 0); return { x: solo ? 0 : d.x * q, y: (solo ? 0 : d.y * q) + 3 * k * clink + 5 * k * hump(t, LEAVE[1], LEAVE[1] + 170), r: Math.sin((t - 1560) / 170) * 1.1 * hold(t, 1560, 1700, 2200, LEAVE[0]) }; };
  const H = clamp(me.h * 2.6, 118 * k, 176 * k), U = H / 2, c0 = (mx - v.x) / U, pics = [petal(0, 1), petal(1, 1)], rain = Array.from({ length: Math.round(34 * w.f) }, (_, i) => ({ x: rnd(v.l, v.l + v.w), T: rnd(1120, 1950), a: rnd(0, 6), v: rnd(.75, 1.25), s: rnd(14, 23) * k, i }));
  return { move: (t) => pose(t, A), other: solo ? undefined : (t) => pose(t, B), step(t) {
    const q = part(t, FLY[0], FLY[1]), u = both(q), gone = inn(part(t, LEAVE[0], LEAVE[1]), 1.7);
    // кольца летят дугой навстречу, повернулись ребром и прошли одно в другое; потом расцепились и легли каждое в свою плитку
    if (q > 0 && gone < 1) {
      const swing = Math.exp(-Math.max(0, t - FLY[1]) / 420) * Math.sin((t - FLY[1]) / 95) * (t > FLY[1] ? 1 : 0), offL = mix((mx - v.l) / U + .7, .25, u) + .05 * swing, offR = mix((v.l + v.w - mx) / U + .7, .25, u) + .05 * swing, y0 = Math.sin(q * Math.PI) * .22 + (t < FLY[1] ? 0 : .03 * swing), z = 1 - .82 * gone;
      if (gone <= 0) { F.light(g, mx, my, H * .7, .28 * u, '255, 214, 130'); put(g, RINGS, v.l, my - H / 2, v.w, H, Math.min(2, 420 / H, Math.sqrt(260000 / (v.w * H))), { P1: [c0 - offL, y0, 0], P2: [c0 + offR, y0, 0], A1: [.35 + .3 * swing, .5 + (1 - u) * 7, .1 * swing], A2: [-.3 - .3 * swing, -.75 - (1 - u) * 7, -.1 * swing] }); }
      else for (const s of [-1, 1]) { const m = s < 0 === (row ? me.x <= p.x : me.y <= p.y) ? me : p, d = m.el === me.el ? A : B, tx = solo ? me.x + s * me.w * .2 : m.x + d.x, ty = solo ? me.y : m.y + d.y, X = mix(mx + s * .25 * H / 2, tx, both(gone)), Y = mix(my, ty, both(gone)) - Math.sin(gone * Math.PI) * 14 * k, h = H * z; g.globalAlpha = 1 - part(gone, .8, 1); put(g, RINGS, X - h * .65, Y - h / 2, h * 1.3, h, Math.min(2.4, 420 / H), { P1: [0, 0, 0], P2: [40, 0, 0], A1: [s < 0 ? .35 : -.3, (s < 0 ? .5 : -.75) + s * gone * 5, 0], A2: [0, 0, 0] }); g.globalAlpha = 1; }
    }
    if (t >= FLY[1]) do1('clink', () => { shove(S, { x: mx, y: my }, { push: 7, far: 180, list: rest(w, p) }); for (let i = 34; i--;) { const a = rnd(0, TAU), z = rnd(60, 300); F.spark(mx, my, Math.cos(a) * z, Math.sin(a) * z, 'gold', { r: rnd(.6, 1.5), fall: 160, life: rnd(.35, .8) }); } });
    if (gone >= 1) do1('in', () => { for (const [m, d] of /** @type {[Tile, P2][]} */ ([[me, A], [p, B]])) for (let i = 10; i--;) F.spark(m.x + (solo ? 0 : d.x) + rnd(-.3, .3) * m.w, m.y + (solo ? 0 : d.y), rnd(-90, 90), rnd(-150, -30), 'gold', { fall: 220, life: rnd(.3, .6) }); });
    for (const f of rain) { const m = part(t, f.T, f.T + 1300 / f.v); if (m <= 0 || m >= 1) continue; const pic = pics[f.i % 2], x = f.x + Math.sin(m * 7 + f.a) * 26 * k, y = mix(v.t - 14, v.t + v.h * .9, m ** 1.1), flip = Math.cos(m * 8 + f.a * 2); g.save(); g.globalAlpha = 1 - inn(part(m, .72, 1), 1.4); g.translate(x, y); g.rotate(m * 4 + f.a); g.scale(1, Math.sign(flip) * (.28 + .72 * Math.abs(flip))); g.drawImage(pic.c, -f.s / 2, -f.s / 2, f.s, f.s); g.restore(); }
  } };
};
/** @typedef {{x: number, y: number}} P2 */

/** Рисовать на листе под плитками там, где они сейчас: сдвинулась, и масло видно на её месте. @param {World} w @param {G} g @param {(p: Tile) => Pose | null} pose @param {() => void} f */
const under = (w, g, pose, f) => {
  const { view: v } = w; g.save(); g.beginPath(); g.rect(v.l, v.t, v.w, v.h); g.clip();
  for (const p of w.list) { const q = pose(p) || {}, m = new DOMMatrix([1, 0, 0, 1, p.x + (q.x || 0), p.y + (q.y || 0)]).rotate(q.r || 0).scale(q.sx ?? 1, q.sy ?? 1), all = new Path2D(), one = new Path2D(); all.rect(v.l - 9, v.t - 9, v.w + 18, v.h + 18); one.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 9); all.addPath(one, m); g.clip(all, 'evenodd'); }
  f(); g.restore();
};
/** @type {Way} */
export const grease = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, END = 3000, HIT = 470, near = some(w, 5).filter((p) => p.el !== me.el), mid = near.length ? near.reduce((a, p) => [a[0] + p.x / near.length, a[1] + p.y / near.length], [0, 0]) : [me.x, me.y - 90 * k], do1 = once();
  const c = near.length ? [...near].sort((a, b) => Math.hypot(a.x - mid[0], a.y - mid[1]) - Math.hypot(b.x - mid[0], b.y - mid[1]))[0] : me, R = Math.min(190 * k, v.w * .5, v.h * .5), cx = clamp(c.x, v.l + R * .8, Math.max(v.l + R * .8, v.l + v.w - R * .8)), cy = clamp(c.y, v.t + R * .7, Math.max(v.t + R * .7, v.t + v.h - R * .7));
  const all = cards(w).filter((p) => Math.hypot(p.x - cx, (p.y - cy) * 1.4) < R * .95).slice(0, 7);
  // капли: каждая летит своей дугой, падает на своё место и расплывается, соседние лужицы сливаются
  const drops = Array.from({ length: 15 }, (_, i) => { const a = i * 2.4 + .6, z = i ? R * (.24 + .66 * Math.sqrt(i / 14)) : 0; return { x: cx + Math.cos(a) * z, y: cy + Math.sin(a) * z * .66, at: 60 + (i % 7) * 34 + 90 * hash(i), fly: 330 + 130 * hash(i + 4), r: (4.5 + 4.5 * hash(i + 9)) * k, R: R * (i > 11 ? .1 : i ? .3 + .12 * hash(i + 2) : .46), up: (60 + 60 * hash(i + 5)) * k, x0: me.x + (hash(i + 3) - .5) * me.w * .5, i }; });
  /** Ноги едут: туда, сюда, всё шире; хлоп; встала; опять. @param {number} t @param {number} i @returns {Pose} */
  const slip = (t, i) => {
    const T = HIT + 170 + i * 80, s = i % 2 ? 1 : -1, FALL = T + 620, UP = FALL + 380, F2 = UP + 420, END2 = Math.min(END - 40, F2 + 560); if (t < T || t > END2) return {};
    const a = part(t, T, FALL), b = part(t, UP, F2), z = Math.sin(a * 3.6 * Math.PI) * (.3 + a) * (1 - part(t, FALL, FALL + 40)) + Math.sin(b * 2.4 * Math.PI) * (.3 + b) * .8 * (1 - part(t, F2, F2 + 40)), flat = hold(t, FALL - 50, FALL + 10, FALL + 190, UP) + hold(t, F2 - 50, F2 + 10, F2 + 200, END2 - 20), jig = hump(t, FALL + 10, FALL + 130) + hump(t, F2 + 10, F2 + 130);
    return { x: s * (17 * z + 9 * flat) * k, y: (11 * flat - 5 * jig) * k, r: s * (-9 * z + 5 * flat), sy: 1 - .3 * flat, sx: 1 + .07 * flat };
  };
  const X = Math.max(v.l, cx - R * 1.45), Y = Math.max(v.t, cy - R * 1.15), W = Math.min(v.l + v.w, cx + R * 1.45) - X, H = Math.min(v.t + v.h, cy + R * 1.15) - Y, q = clear(W, H, 260000), pool = new Float32Array(72);
  return { ms: END - 60, begin() {
    go(w, me, 0, 460, (t) => ({ y: 7 * hump(t, 0, 150) - 10 * hump(t, 130, 330), r: -5 * hump(t, 0, 160) + 6 * hump(t, 130, 330) }), 22);
    all.forEach((p, i) => go(w, p, HIT + 170 + i * 80, END - 40, (t) => slip(t, i), 100));
  }, step(t) {
    const s = t / 1000, thin = part(t, END - 760, END - 60); pool.fill(0); let any = false;
    for (const d of drops) {
      const u = part(t, d.at, d.at + d.fly), z = part(t, d.at + d.fly, d.at + d.fly + 620); if (u <= 0) continue;
      if (u < 1) { // летит, тянется по ходу
        const at = (/** @type {number} */ q1) => /** @type {P} */ ([mix(d.x0, d.x, q1), mix(me.t, d.y, q1) - Math.sin(q1 * Math.PI) * d.up]), [x, y] = at(u), [x1, y1] = at(u + .04), r = d.r, m = 1.25 - .2 * Math.sin(t / 45 + d.i);
        g.save(); g.translate(x, y); g.rotate(Math.atan2(y1 - y, x1 - x)); g.scale(m, 1 / m); const l = g.createRadialGradient(r * .25, r * .3, r * .1, 0, 0, r); l.addColorStop(0, 'rgba(236, 184, 78, .85)'); l.addColorStop(.62, 'rgba(150, 100, 28, .8)'); l.addColorStop(1, 'rgba(74, 46, 12, .75)'); g.fillStyle = l; g.beginPath(); g.moveTo(-r * 1.9, 0); g.bezierCurveTo(-r * .9, -r * .35, -r * .6, -r, 0, -r); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.bezierCurveTo(-r * .6, r, -r * .9, r * .35, -r * 1.9, 0); g.fill(); g.fillStyle = 'rgba(255, 246, 214, .9)'; g.beginPath(); g.ellipse(r * .1, -r * .45, r * .34, r * .16, 0, 0, TAU); g.fill(); g.restore(); continue;
      }
      do1(d.i, () => { for (let j = 7; j--;) { const a = rnd(0, TAU), m = rnd(40, 150); F.dot('d', d.x, d.y, Math.cos(a) * m, Math.sin(a) * m * .6 - 60, { c: ['#e8cf8a', '#8a6c2c'], r: rnd(.8, 2) * k, fall: 520, life: rnd(.2, .45) }); } if (!d.i) shove(S, { x: cx, y: cy }, { push: 4, far: 120, list: rest(w, ...all) }); });
      any = true; const m = (.2 + .8 * out(z, 2.4)) * (1 - .4 * inn(thin, 1.3)); pool.set([d.x - X, d.y - Y, d.R * m * 1.25, d.R * m * .72], d.i * 4);
    }
    if (any && thin < 1) under(w, lo, (p) => { const i = all.indexOf(p); return i < 0 ? null : slip(t, i); }, () => put(lo, OIL, X, Y, W, H, q(t), { B: pool, t: s, AL: 1 - inn(thin, 1.2) }));
    all.forEach((p, i) => { const T = HIT + 170 + i * 80 + 620, T2 = T + 800; for (const z of [T, T2]) if (t >= z) do1(i + '.' + z, () => { for (let j = 0; j < 9; j++) F.dot('d', p.x + rnd(-.5, .5) * p.w, p.t + p.h * .9, rnd(-170, 170), rnd(-190, -60), { c: ['#e8cf8a', '#8a6c2c'], r: rnd(1, 2.4) * k, fall: 620, life: rnd(.25, .5) }); }); });
  } };
});

/** @type {Way} */
export const ceilingFalls = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, END = 3140, DROP = 1420, FLOW = 760, top = Math.min(74 * k, v.h * .13), thick = clamp(v.h * .42, 180 * k, 420 * k), list = [me, ...cards(w)], do1 = once(), q = clear(v.w, v.h, 430000), B = new Float32Array(128);
  /** Нижний край свода. @param {number} t */
  const low = (t) => (t < DROP ? mix(-34 * k, top, out(part(t, 0, 460), 2.4)) + 10 * k * both(part(t, 620, DROP)) : top + 10 * k + (v.h + thick + 120 * k) * inn(part(t, DROP, DROP + FLOW), 1.9));
  /** Когда пласт дошёл до плитки. @param {Tile} p */
  const when = (p) => DROP + FLOW * clamp((p.y - v.t - top) / (v.h + thick + 120 * k)) ** (1 / 1.9);
  // потёки, что остались на плитках, и капли до обвала
  const left = [...list].sort((a, b) => hash(a.x + a.y * 3) - hash(b.x + b.y * 3)).slice(0, 7).map((p, i) => ({ x: p.x - v.l + (hash(i + 2) - .5) * p.w * .6, y: p.t - v.t + 3, r: Math.min(p.w * .2, (13 + 10 * hash(i + 6)) * k), T: when(p) + 150, i })), drip = Array.from({ length: 6 }, (_, i) => ({ x: v.w * (i + .2 + .6 * hash(i + 3)) / 6, T: 880 + 420 * hash(i + 1), r: (3 + 2.4 * hash(i)) * k, i }));
  return { ms: END - 60, begin() {
    for (const p of list) { const T = when(p), s = hash(p.x + p.y) - .5, up = T + 330; go(w, p, 900, END, (t) => { const down = both(part(t, T - 40, T + 60)) * (1 - both(part(t, up, up + 200))), shake = part(t, T, T + 40) * (1 - part(t, up - 40, up)); return { y: 15 * k * down - 6 * k * hump(t, up + 120, up + 420) + Math.sin(t / 17 + s) * 1.3 * shake, x: Math.sin(t / 23 + s * 9) * 1.4 * shake + Math.sin(t / 30) * 2.4 * hump(t, up + 130, up + 520), r: s * 9 * down + Math.sin(t / 34) * 1.5 * hump(t, up + 130, up + 520), sy: 1 - .16 * down }; }, 90); }
  }, step(t) {
    if (t >= END) return; const Y = low(t), sag = both(part(t, 640, DROP + 60)), wet = part(t, 480, 1180), TOP = t < DROP ? -260 : Y - thick - 60 * k + (1 - part(t, DROP, DROP + 260)) * -240; B.fill(0);
    drip.forEach((d) => { const u = part(t, d.T, d.T + 420); if (u <= 0 || u >= 1) return; const y = low(t) + 6 * k + (v.h * .5) * inn(u, 1.8); B.set([d.x, y, d.r, d.r * (1.4 + u)], d.i * 4); });
    left.forEach((d) => { const a = part(t, d.T, d.T + 60), z = inn(part(t, d.T + 420, END - 90), 1.3); if (a <= 0 || z >= 1) return; const m = (1 - z) ** .8; B.set([d.x, d.y, d.r * m, d.r * .42 * m], (d.i + 8) * 4); B.set([d.x - d.r * .4, d.y + (6 + 26 * z) * k, 3.4 * k * m, 9 * k * m], (d.i + 16) * 4); B.set([d.x + d.r * .45, d.y + (4 + 15 * z) * k, 2.8 * k * m, 7 * k * m], (d.i + 24) * 4); });
    const last = t > DROP + FLOW + 60;
    put(g, MUD, v.l, v.t, v.w, v.h, q(t), { B, Y: last ? -400 : Y, SAG: sag, WET: wet, t: t / 1000, X0: v.l, TOP: last ? -900 : TOP });
    if (t < 460 && often(.9)) F.puff('dust', v.l + rnd(0, v.w), v.t + Y, rnd(-30, 30), rnd(20, 70), 4 * k, rnd(10, 18) * k, rnd(.3, .6), { a: .6 }); if (t >= 430) do1('stop', () => { for (let i = Math.round(16 * w.f); i--;) F.shard(v.l + rnd(0, v.w), v.t + Y, rnd(-30, 30), rnd(20, 90), rnd(1.6, 3.6) * k, ['#a29d98', '#55514f', ''], { vz: 0, fall: 700, life: rnd(.4, .7), lo: false }); });
    for (const p of list) if (t >= when(p)) do1(p.x + ':' + p.y, () => { for (let i = 7; i--;) F.dot('d', p.x + rnd(-.5, .5) * p.w, p.t, rnd(-190, 190), rnd(-230, -60), { c: ['#8b8378', '#4a453f'], r: rnd(1.4, 3.2) * k, fall: 900, life: rnd(.35, .6) }); });
    if (t >= DROP + FLOW * .92) do1('floor', () => { dust(w, v.x, v.t + v.h, v.w * .5, 14); shove(S, { x: v.x, y: v.t + v.h }, { push: 8, far: 200, list: list.map((p) => p.el) }); });
  } };
});
