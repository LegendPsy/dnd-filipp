// «ЗАКЛИНАНИЯ 3 КРУГА, ПЕРВАЯ ПОЛОВИНА»: сцены, которые случаются на листе вокруг плитки. Собирает их spells3a.js.
//
// СЦЕНАРИИ
//  образ (держим) — рядом с плиткой из света проступает блюдо с жареной птицей, и запах тянется к соседям. Те принюхались; одна прыгает,
//    чтобы схватить, и пролетает насквозь. Образ пошёл рябью и снова стоит.
//  подсматривание (держим) — стеклянный глазок скачет от плитки к дальней, забирается на неё и вертится, а над нажатой открылось круглое
//    окошко: в нём то место, крупно.
//  послание — плитка запечатала конверт, воздух перед ней разошёлся щелью, конверт нырнул туда. Тишина. Щель открылась снова, и вылетел ответ
//    с чужой печатью.
//  спровоцированная жадность (держим) — из плитки поднялся огромный самоцвет. Соседи тянутся к нему, ползут рывками и отпихивают друг друга.
//  разговор с растениями — вокруг плитки выросли цветы с лицами, повернулись к ней и болтают наперебой; один наклонился и шепчет, плитка
//    подставила бок и кивает. Договорили и ушли в землю.
//  рост растений — из-под каждой плитки разом полезла трава, листья и цветы, и весь лист зарос по пояс. Плитки в зарослях качаются. Потом
//    всё ушло обратно в землю.
//  призыв духа феи (держим) — вокруг плитки кольцом выскочили грибы, из света выпорхнула фея, облетела плитку и раскланялась. Наряд по нраву:
//    яростная, весёлая или хитрая.
//  призыв животных (держим) — из плитки вырывается стая зверей из света и несётся по щелям вокруг соседних; кого задели, тот подпрыгнул. Стая
//    возвращается и встаёт рядом.
//  зловонное облако (держим) — на соседнюю плитку падает тухлое яйцо, хрусть, и из него валит жёлто-зелёный газ. Плитки в нём позеленели и
//    качаются: их мутит.
//  водяная стена (держим) — из щели через весь лист встаёт стена воды. Сверху летят стрелы: вошли в воду, увязли, клюнули носом и тонут.
//  стена ветра (держим) — дугой перед плиткой из пола бьёт ветер, листья летят вверх. Стрела долетела до дуги, и её вышвырнуло вверх, за край.
//  голод Хадара (держим) — пол под соседней плиткой разошёлся рваной дырой с инеем по краю. Плитки в ней гаснут, из пустоты лезут бледные
//    щупальца, хватают их и трясут.
//  малые метеоры (держим) — плитка раскалилась, из неё с хлопком вылетели шесть горящих камней и пошли вокруг неё, волоча хвосты.

import { part, mix, inn, out, both, rnd, clamp, press, shove } from '../kit.js';
import { tug } from '../holds/world.js';
import { foe, round } from '../holds/first.js';
import { shot } from '../shot.js';
import { limb } from '../../roll-fx/draw.js';
import { often, timed, times } from './circle1-draw.js';
import { at, hash, leaf, meadow, pop, shroom, TAU } from './druid-draw.js';
import { lightBeast, road, wisp } from './spells2a-draw.js';
import { shaft } from './ranger-draw.js';
import { cards, go, hump, near, pad, rest, tone } from './spells3a-kit.js';
import { badEgg, chatFlower, envelope, fairy, feast, FEY, glassEye, jewel, meteor } from './spells3a-beings.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('../holds/world.js').Scene} Scene */
/** @typedef {import('../ways.js').Way} Way */
/** @typedef {import('./spells3a-kit.js').Pose} Pose */
/** @typedef {[number, number]} P */
/** Угол от одного направления к другому короткой дорогой. @param {number} a @param {number} b @param {number} q */
const turn = (a, b, q) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * q;

// ── ОБРАЗЫ И ВЕСТИ ──

/** @type {Scene} */
export const majorImage = timed((w) => {
  const { F, lo, hi: g, me, view: v, k } = w, s = Math.min(128 * k, v.w * .4), SHOW = 430, SMELL = 480, JUMP = 900, ms = 1520, X = clamp(me.x + (v.x > me.x ? 1 : -1) * me.w * .55, v.l + s * .6, v.l + v.w - s * .6), Y = me.t - v.t > s * .7 ? me.t + me.h * .1 : me.t + me.h + s * .75, W = Math.ceil(s * 1.5), H = Math.ceil(s * 1.05), pic = pad(W, H, 2);
  const by = near(w, { x: X, y: Y - s * .2, el: me.el }, 6), p = by.find((c) => Math.abs(c.x - X) > 40 * k) || by[0] || foe(w, 90), dx = X - p.x, dy = Y - s * .2 - p.y, D = Math.hypot(dx, dy) || 1, side = Math.sign(dx) || 1;
  const jump = (/** @type {number} */ t) => (t < JUMP + 190 ? inn(part(t, JUMP, JUMP + 190), 1.4) : 1 - both(part(t, JUMP + 330, JUMP + 610))); let bit = false;
  return { ms, begin() {
    pic.g.scale(2, 2); pic.g.translate(W / 2, H - 4); feast(pic.g, s); go(w, me, 0, SHOW, (t) => ({ sy: 1 + .05 * hump(t, 0, SHOW), y: -2 * hump(t, 0, SHOW) }), 16);
    by.forEach((c, i) => { if (c.el === p.el) return; const a = Math.atan2(Y - s * .2 - c.y, X - c.x), T = SMELL + 60 + i * 50; go(w, c, T, ms + 120, (t) => { const z = both(part(t, T, T + 220)) * (1 - both(part(t, ms - 120, ms + 100))); return { x: Math.cos(a) * 8 * k * z, y: Math.sin(a) * 6 * k * z - 1.6 * Math.abs(Math.sin(t / 44)) * z, r: Math.cos(a) * 2.4 * z }; }, 40); });
    go(w, p, SMELL + 40, JUMP + 640, (t) => { const j = jump(t), z = both(part(t, SMELL + 40, SMELL + 240)), pre = hump(t, JUMP - 170, JUMP), over = t > JUMP + 150 && t < JUMP + 420 ? hump(t, JUMP + 150, JUMP + 420) : 0; return { x: dx * 1.12 * j - dx / D * 9 * pre + dx / D * 7 * z * (1 - j), y: dy * 1.12 * j - dy / D * 6 * pre + dy / D * 5 * z * (1 - j) - 22 * k * hump(t, JUMP, JUMP + 220) - 9 * k * hump(t, JUMP + 330, JUMP + 610), r: side * (16 * hump(t, JUMP, JUMP + 240) - 10 * over + 3 * Math.sin(t / 30) * hump(t, JUMP + 220, JUMP + 380)), sx: 1 - .05 * pre, sy: 1 + .04 * pre }; }, 70);
  }, step(t, o) {
    const q = part(t, 60, SHOW), [x, y, u] = w.pull(X, Y, o); if (q <= 0 || u >= 1) return; const rip = (1 - part(t, SHOW - 60, SHOW + 220)) * .7 + Math.exp(-Math.max(0, t - JUMP - 150) / 170) * (t > JUMP + 130 ? 1 : 0) + part(o, 0, 80) * 1.2;
    F.light(lo, x, y - s * .22, s * .75 * (1 - u), .28 * q, '255, 214, 140');
    // образ набирается полосками снизу вверх, и пока не устоялся, полоски ходят
    const n = 34, z = 1 - .8 * u; for (let i = 0; i < n; i++) { const b = (n - 1 - i) / n; if (b > q * 1.1) continue; const h = H / n, d = Math.sin(i * .62 + t / 38) * 13 * k * rip * Math.sin((i + 1) / n * 3); g.globalAlpha = Math.min(1, (q * 1.1 - b) * 9) * (1 - .35 * Math.min(1, rip)); g.drawImage(pic.c, 0, i * h * 2, W * 2, h * 2 + 1, x + (-W / 2 + d) * z, y + (-H + 4 + i * h) * z, W * z, (h + .6) * z); } g.globalAlpha = 1;
    if (q < 1) for (let i = times(2.2); i--;) F.spark(x + rnd(-.5, .5) * s, y - s * .6 * q, rnd(-26, 26), rnd(-90, -20), 'psy', { fall: 0, life: rnd(.2, .45) });
    // запах: ленты пара к соседям
    if (t > SMELL - 60 && o < 60) by.slice(0, 4).forEach((c, j) => { const a = part(t, SMELL - 60 + j * 60, SMELL + 380 + j * 60), al = a * (1 - part(t, ms - 200, ms + 40)); if (al <= 0) return; const pts = Array.from({ length: 13 }, (_, i) => { const e = i / 12 * a, bx = mix(X, c.x, e), y0 = mix(Y - s * .42, c.y, e) - Math.sin(e * Math.PI) * 34 * k; return /** @type {P} */ ([bx + Math.sin(e * 9 - t / 100 + j) * 6 * k * Math.sin(e * 3), y0 + Math.cos(e * 8 - t / 120) * 4 * k]); }); wisp(g, pts, 11 * k, `rgba(255, 238, 206, ${(.36 * al).toFixed(3)})`, .5); wisp(g, pts, 4 * k, `rgba(255, 252, 240, ${(.62 * al).toFixed(3)})`, .5); });
    if (!bit && t >= JUMP + 150) { bit = true; for (let i = 0; i < 22; i++) F.spark(X + rnd(-.3, .3) * s, Y - rnd(.05, .45) * s, side * rnd(20, 260), rnd(-140, 60), 'psy', { fall: 60, life: rnd(.2, .5) }); }
  } };
});

/** @type {Scene} */
export const clairvoyance = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, p = foe(w, Math.min(280 * k, v.h * .5)), r = 13 * k, A = 90, B = 780, OPEN = 860, ms = 1720, R = Math.min(56 * k, v.w * .2), up = me.t - v.t > R * 2.1, wx = clamp(me.x + (me.x > v.x ? -1 : 1) * me.w * .2, v.l + R + 4, v.l + v.w - R - 4), wy = up ? me.t - R - 5 * k : me.t + me.h + R + 5 * k, tx = p.x + p.w * .24, ty = p.t - r * .8, HOPS = 3;
  const spot = (/** @type {number} */ t) => { const q = part(t, A, B) * HOPS, i = Math.min(HOPS - 1, Math.floor(q)), u = q - i, e = (i + u) / HOPS; return /** @type {P} */ ([mix(me.x, tx, e), mix(me.t - r, ty, e) - Math.sin(u * Math.PI) * 46 * k]); }, look = (/** @type {number} */ t) => t < B ? [Math.sin(t / 60) * .6, .2] : [Math.sin((t - B) / 170) * .95, Math.cos((t - B) / 230) * .5];
  /** @type {{c: HTMLCanvasElement, p: Tile}[]} */ let seen = []; let hop = 0;
  return { ms, begin() { seen = [p, ...near(w, p, 4)].map((q) => ({ c: shot(q.el)?.canvas, p: q })).filter((x) => x.c).map((x) => ({ c: /** @type {HTMLCanvasElement} */ (x.c), p: x.p })); go(w, me, 0, 220, (t) => ({ y: 4 * hump(t, 0, A) - 3 * hump(t, A, 210), sy: 1 - .06 * hump(t, 0, A) }), 12); }, step(t, o) {
    if (o > 520) return; const [x0, y0] = spot(t), l = look(t), [x, y, u] = w.pull(x0, y0, o); if (hop < HOPS && t >= A + (B - A) * (hop + 1) / HOPS) { hop++; const c = w.near(x0, y0 + r, [me]); if (c && Math.hypot(c.x - x0, c.y - y0) < 90 * k) S.move(c.el, [{ transform: 'none' }, { transform: 'translateY(4px) scale(1, .95)', offset: .3 }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }); for (let i = 0; i < 5; i++) F.puff('dust', x0, y0 + r, rnd(-70, 70), -10, 3 * k, 9 * k, .3, { a: .6 }); }
    if (t > A && u < 1) { const sq = t < B ? 1 : 1 - .18 * hump(t, B, B + 110); at(g, x, y, t < B ? (tx > me.x ? 1 : -1) * t / 110 * (1 - part(t, B - 90, B)) : 0, (2 - sq) * (1 - .6 * u), sq * (1 - .6 * u), () => glassEye(g, r, l[0], l[1], hump(t, 1240, 1330) + hump(t, 1390, 1460))); }
    // окошко: раскрылось из точки, внутри то место крупно, и смотрит туда же, куда глазок
    const q = pop(part(t, OPEN - 40, OPEN + 220)), [X, Y, U] = w.pull(wx, wy, o - 40); if (q <= 0 || U >= 1) return; const z = q * (1 - U), M = 1.75;
    for (let i = 0; i < 3; i++) { const e = ((t / 620 + i / 3) % 1), a = Math.sin(e * Math.PI) * .75 * part(t, OPEN, OPEN + 100) * (o < 0 ? 1 : 0); g.fillStyle = `rgba(255, 226, 150, ${a.toFixed(3)})`; g.beginPath(); g.arc(mix(x0, wx, e), mix(y0, wy, e) - Math.sin(e * Math.PI) * 20 * k, 2.4 * k, 0, TAU); g.fill(); }
    g.save(); g.beginPath(); g.arc(X, Y, R * z, 0, TAU); g.fillStyle = '#171424'; g.fill(); g.clip(); const cx = p.x - p.w * .1 + l[0] * 22 * k, cy = p.y + l[1] * 13 * k; for (const s of seen) g.drawImage(s.c, X + (s.p.l - cx) * M * z, Y + (s.p.t - cy) * M * z, s.p.w * M * z, s.p.h * M * z); const f = g.createRadialGradient(X, Y, R * .5 * z, X, Y, R * z + .1); f.addColorStop(0, 'rgba(120, 190, 255, 0)'); f.addColorStop(1, 'rgba(120, 190, 255, .42)'); g.fillStyle = f; g.fillRect(X - R, Y - R, R * 2, R * 2); g.strokeStyle = 'rgba(255, 255, 255, .5)'; g.lineWidth = 5 * k; g.lineCap = 'round'; g.beginPath(); g.arc(X, Y, R * .8 * z, 3.5, 4.4); g.stroke(); g.restore();
    for (const [lw, c] of /** @type {[number, string][]} */ ([[7 * k, '#3b230c'], [4.6 * k, '#e0a544'], [1.4 * k, '#fff0c0']])) { g.strokeStyle = c; g.lineWidth = lw * Math.min(1, z + .2); g.beginPath(); g.arc(X, Y, R * z, 0, TAU); g.stroke(); }
  } };
});

/** @type {Way} */
export const sending = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, s = Math.min(60 * k, me.w * .48), up = me.t - v.t > 120 * k ? -1 : 1, d = me.x > v.x ? -1 : 1, X = clamp(me.x + d * me.w * .42, v.l + 50 * k, v.l + v.w - 50 * k), Y = me.y + up * (me.h * .5 + 56 * k), SEAL = 260, GO = 380, IN = 700, SHUT = 830, AGAIN = 1200, HOME = 1700, END = 2020, MINE = ['#fff2d4', '#eed8ac', '#c4342c'], HIS = ['#e4f0ff', '#bcd2f4', '#5b3fb4'];
  const slit = (/** @type {number} */ t) => out(part(t, GO, GO + 140)) * (1 - inn(part(t, IN, SHUT))) + out(part(t, AGAIN - 130, AGAIN)) * (1 - inn(part(t, AGAIN + 270, AGAIN + 420))), L = 47 * k; let n = 0;
  /** Щель в воздухе: узкая, с рваным светлым краем. @param {CanvasRenderingContext2D} c @param {number} q @param {number} t @param {boolean} rim */
  const gash = (c, q, t, rim) => { c.beginPath(); for (const e of [-1, 1]) for (let i = 0; i <= 14; i++) { const u = e < 0 ? i / 14 : 1 - i / 14, b = Math.sin(u * Math.PI) ** .7 * 11 * k * q * (1 + .16 * Math.sin(u * 19 + t / 45)); c.lineTo(X + e * b, Y + (u - .5) * 2 * L * Math.min(1, q * 1.2)); } c.closePath(); if (!rim) { const l = c.createLinearGradient(0, Y - L, 0, Y + L); l.addColorStop(0, '#2a1c66'); l.addColorStop(.5, '#0c0a24'); l.addColorStop(1, '#2a1c66'); c.fillStyle = l; c.fill(); } for (const [lw, col] of /** @type {[number, string][]} */ ([[6 * k, 'rgba(150, 130, 255, .5)'], [2 * k, '#f2eeff']])) { c.strokeStyle = col; c.lineWidth = lw; c.stroke(); } };
  return { ms: END - 60, begin() { go(w, me, 0, SEAL + 120, (t) => ({ y: -3 * hump(t, 0, SEAL) + 5 * hump(t, SEAL - 40, SEAL + 90), sy: 1 - .06 * hump(t, SEAL - 40, SEAL + 90) }), 18); go(w, me, SHUT, AGAIN, (t) => ({ r: 2.6 * Math.sin((t - SHUT) / 60) * hump(t, SHUT, AGAIN), y: -2 * hump(t, SHUT, AGAIN) }), 18); S.when(HOME, () => { press(S, me.el, .6); }); }, step(t) {
    if (t >= END) return; const q = slit(t); if (q > .02) { F.light(lo, X, Y, 78 * k, .5 * q, '150, 130, 255'); gash(g, q, t, false); if (often(.5)) F.spark(X + rnd(-6, 6) * k, Y + rnd(-1, 1) * L, rnd(-40, 40), rnd(-50, 50), 'force', { fall: 0, life: rnd(.2, .45) }); }
    const fly = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ a, /** @type {number} */ z, /** @type {number} */ f, /** @type {string[]} */ c) => at(g, x, y, a, z, z, () => envelope(g, s, f, c));
    if (t < IN) { const o = out(part(t, 20, 150)), e = inn(part(t, GO, IN), 1.7), hov = -me.h * .1 - 10 * k * o; const x = mix(me.x, X, e), y = mix(me.y + hov, Y, e) - Math.sin(e * Math.PI) * 26 * k, z = o * mix(1, .16, inn(e, 2.4)); fly(x, y, d * e * 1.3 + Math.sin(t / 90) * .04, z, 1 - both(part(t, 130, SEAL)), MINE); }
    if (n < 1 && t >= SEAL) { n = 1; for (let i = 0; i < 9; i++) F.spark(me.x, me.y - 6 * k, rnd(-120, 120), rnd(-120, 20), 'blood', { life: rnd(.15, .3) }); }
    if (n < 2 && t >= IN) { n = 2; for (let i = 0; i < 16; i++) { const a = rnd(0, TAU); F.spark(X, Y, Math.cos(a) * rnd(40, 200), Math.sin(a) * rnd(40, 200), 'force', { fall: 0, life: rnd(.2, .4) }); } }
    if (t >= AGAIN) { const e = out(part(t, AGAIN, HOME - 90), 1.6), dn = both(part(t, HOME - 260, HOME)), x = mix(X, me.x, both(e)), y = mix(Y, me.y - 26 * k * (1 - dn) * (up < 0 ? 1 : -.4), both(e)) - Math.sin(e * Math.PI) * 20 * k, f = part(t, HOME + 20, HOME + 130), z = mix(.16, 1, out(part(t, AGAIN, AGAIN + 160))); if (n < 3) { n = 3; shove(S, { x: X, y: Y }, { push: 6, far: 110, ms: 240, list: rest(w) }); } g.globalAlpha = 1 - part(t, END - 170, END - 60); fly(x, y, -d * 6 * (1 - e) + d * .06 * Math.sin(t / 80) * e, z, f, HIS); g.globalAlpha = 1; if (f > .5) { F.light(g, me.x, me.y - me.h * .3, 34 * k, .6 * (1 - part(t, HOME + 130, END - 60)), '190, 180, 255'); if (often(.4)) F.spark(me.x + rnd(-.2, .2) * s, me.y - s * .3, rnd(-50, 50), rnd(-110, -40), 'force', { fall: 0, life: .4 }); } }
  } };
});

/** @type {Scene} */
export const inciteGreed = timed((w) => {
  const { F, lo, hi: g, me, view: v, k } = w, RISE = 330, ms = 1640, r = Math.min(35 * k, me.w * .24), X = me.x, Y = Math.max(me.y - 14 * k, v.t + r * 1.3), all = near(w, me, 8).filter((c) => Math.hypot(c.x - me.x, c.y - me.y) < 320 * k);
  // каждый ползёт рывками до края нажатой и толкается
  const crawl = all.map((c, i) => { const dx = me.x - c.x, dy = me.y - c.y, d = Math.hypot(dx, dy) || 1, gx = Math.max(0, Math.abs(dx) - (c.w + me.w) / 2), gy = Math.max(0, Math.abs(dy) - (c.h + me.h) / 2), free = Math.hypot(gx, gy) + 7 * k; return { c, i, ux: dx / d, uy: dy / d, go: Math.min(free, 58 * k), at: RISE + 60 + i * 34 }; });
  const step3 = (/** @type {number} */ q) => { const n = q * 4, i = Math.floor(n); return Math.min(1, (i + both(clamp((n - i) * 1.7))) / 4); };
  return { ms, begin() { go(w, me, 0, RISE + 100, (t) => ({ y: 4 * hump(t, 0, 170), sy: 1 - .06 * hump(t, 0, 170), sx: 1 + .02 * hump(t, 0, 170) }), 18); for (const a of crawl) go(w, a.c, a.at, ms + 330, (t) => { const q = step3(part(t, a.at, a.at + 720)) * (1 - both(part(t, ms - 20, ms + 310))), n = part(t, a.at, a.at + 720) * 4, l = Math.sin((n - Math.floor(n)) * Math.PI) * (n < 4 ? 1 : 0), fight = part(t, a.at + 640, a.at + 760) * (1 - part(t, ms - 120, ms)); return { x: a.ux * a.go * q + Math.sin(t / 27 + a.i * 2) * 3.4 * fight, y: a.uy * a.go * q + Math.cos(t / 31 + a.i) * 2 * fight, r: a.ux * 4 * l + Math.sin(t / 33 + a.i * 3) * 2.6 * fight, sx: 1 + .035 * l * Math.abs(a.ux), sy: 1 + .05 * l * Math.abs(a.uy) }; }, 80); }, step(t, o) {
    const q = pop(part(t, 90, RISE)), [x, y, u] = w.pull(X, Y, o); if (q <= 0 || u >= 1) return; const z = q * (1 - .75 * u), Y1 = y - 3 * k * Math.sin(t / 170);
    // розовый отсвет граней ходит по листу: он и манит
    lo.save(); lo.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + t / 900, b = .1 + .05 * hash(i), R = 250 * k * z; const l = lo.createRadialGradient(x, Y1, r * .5, x, Y1, R); l.addColorStop(0, 'rgba(255, 110, 170, .34)'); l.addColorStop(1, 'rgba(255, 90, 150, 0)'); lo.fillStyle = l; lo.beginPath(); lo.moveTo(x, Y1); lo.arc(x, Y1, R, a - b, a + b); lo.closePath(); lo.fill(); } lo.restore();
    F.light(g, x, Y1, r * 2.1 * z, .5, '255, 120, 176'); at(g, x, Y1, .05 * Math.sin(t / 210), z, z, () => jewel(g, r, t / 700));
    if (often(.16)) F.spark(x + rnd(-r, r), Y1 + rnd(-r, r) * .8, rnd(-20, 20), rnd(-50, 0), 'pink', { fall: 0, life: rnd(.3, .6) });
  } };
});

// ── РАСТЕНИЯ, ФЕЯ, ЗВЕРИ ──

/** @type {Way} */
export const speakWithPlants = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, GROW = 460, WHISPER = 1130, OFF = 1760, END = 2140, h = Math.min(64 * k, Math.max(44, v.h * .1)), top = me.t - v.t > h * 1.5, all = [[-.46, 1, 0], [.1, .92, 2], [.5, 1.06, 1], [-.72, .72, 3], [.8, .78, 0]].map(([x, z, kind], i) => ({ x: clamp(me.x + x * me.w * .92, v.l + 14 * k, v.l + v.w - 14 * k), h: h * z * (top ? 1 : .86), kind, i, y: (top && i < 3) || (top && v.t + v.h - me.t - me.h < 40) ? me.t + 5 * k : me.t + me.h + h * (i < 3 ? .9 : .62), at: 40 + i * 70 }));
  const talk = (/** @type {typeof all[0]} */ f, /** @type {number} */ t) => { const s = t / 92 + f.i * 2.1, on = t < WHISPER ? part(t, GROW + 40, GROW + 120) * (1 - part(t, WHISPER - 90, WHISPER)) : f.i === 1 ? part(t, WHISPER + 90, WHISPER + 160) * (1 - part(t, OFF - 90, OFF)) * .6 : 0; return on * Math.max(0, Math.sin(s) * .7 + Math.sin(s * 1.7) * .5); };
  return { ms: END - 60, begin() { go(w, me, 60, END, (t) => { const a = part(t, GROW, GROW + 90) * (1 - part(t, WHISPER - 100, WHISPER)), l = both(part(t, WHISPER, WHISPER + 150)) * (1 - both(part(t, OFF - 60, OFF + 130))), nod = hump(t, OFF + 60, OFF + 190) + hump(t, OFF + 200, OFF + 320); return { r: 2.6 * Math.sin(t / 118) * a - 3.6 * l, y: (top ? -1 : 1) * 3.4 * l + 4 * nod, sy: 1 - .05 * nod }; }, 80); for (const c of near(w, me, 3)) tug(S, c.el, (c.x - me.x) * .02, (c.y - me.y) * .05, 380, 0); }, step(t) {
    if (t >= END) return; for (const f of all) { const q = part(t, f.at, f.at + 330), gone = inn(part(t, OFF + 60 + f.i * 26, END - 70)), op = pop(q) * (1 - gone); if (op <= .02) continue; const wh = f.i === 1 ? both(part(t, WHISPER, WHISPER + 160)) * (1 - both(part(t, OFF - 60, OFF + 90))) : 0, m = talk(f, t), to = clamp((me.x - f.x) / (me.w * .7), -1, 1) * .34, lean = to + .07 * Math.sin(t / 130 + f.i * 2) + .1 * m * Math.sin(t / 60 + f.i) + wh * .1, H = f.h * (1 - .42 * wh) * (1 + .04 * m);
      if (q > 0 && q < .5 && often(.6)) F.puff('dust', f.x + rnd(-6, 6) * k, f.y, rnd(-50, 50), rnd(-40, 0), 3 * k, 9 * k, .3, { a: .7 });
      g.save(); if (f.y < me.y) { g.beginPath(); g.rect(v.l - 99, v.t - 99, v.w + 198, me.t - v.t + 99 + 4 * k); g.clip(); } at(g, f.x, f.y, 0, 1, 1, () => chatFlower(g, H, f.kind, op, m, lean, hump(t, 780 + f.i * 90, 850 + f.i * 90))); g.restore();
      // слова цветка: пыльца из рта
      if (m > .45 && often(.24)) F.dot('d', f.x + lean * H, f.y - H, (me.x - f.x) * .5 + rnd(-30, 30), (me.y - f.y + H) * .7, { c: [['#fff6b0', '#ffe08a', '#d6dcff', '#ffc2b4'][f.kind], '#d9a23c'], r: rnd(1.2, 2.4) * k, life: rnd(.35, .6), drag: .6 }); }
   
  } };
});

/** @type {Way} */
export const plantGrowth = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, FULL = 760, OFF = 1420, END = 2060, R = Math.hypot(v.w, v.h), C = ['#2f6b2c', '#418a35', '#5aa842', '#79c454', '#255a30'];
  // травинки и листья растут рядами: дальние ряды тоньше и темнее, ближние крупнее
  const rows = Math.max(5, Math.round(v.h / (90 * k))), per = Math.round(15 * w.f), all = Array.from({ length: rows * per }, (_, i) => { const r = Math.floor(i / per), s = hash(i), x = v.l + (i % per + hash(i + 7)) / per * v.w, y = v.t + (r + 1) / rows * v.h + (hash(i + 11) - .3) * 22 * k, d = Math.hypot(x - me.x, y - me.y); return { i, x, y, s, d, h: (72 + 58 * hash(i + 3)) * k, bend: (hash(i + 9) - .5) * 1.1, kind: i % 9 === 4 ? 2 : i % 5 === 1 ? 1 : 0, at: 40 + d / R * 480 + s * 90, off: OFF + (1 - d / R) * 260 + s * 90 }; }).sort((a, b) => a.y - b.y);
  // каждое растение нарисовано один раз на общем листке и дальше только гнётся и растёт: сотню живых контуров телефон не успевает
  const Q = 1.4, field = pad(v.w, v.h, Q), TALL = 96 * k, DEEP = TALL + 26 * k, sheet = pad(760 * k, DEEP * 5, Q), album = /** @type {Map<string, {x: number, y: number, w: number}>} */ (new Map()); let free = 0, row = 0, drawn = -99;
  const picture = (/** @type {typeof all[number]} */ a) => {
    const turn = Math.round(a.bend * 1.8), key = `${a.kind}${a.kind === 2 ? a.i % 4 : a.i % 5}${turn}`, had = album.get(key); if (had) return had;
    const WIDE = [40, 92, 62][a.kind] * k, d = sheet.g, sway = turn * .5, b = 6.6 * k, X = sway * TALL * .32, Y = -TALL; if (free + WIDE > 760 * k) { free = 0; row++; } const p = { x: free, y: row * DEEP, w: WIDE }; free += WIDE; album.set(key, p); d.setTransform(Q, 0, 0, Q, (p.x + WIDE / 2) * Q, (p.y + DEEP - 8 * k) * Q);
    if (a.kind === 1) { d.strokeStyle = '#27512a'; d.lineWidth = 2.4 * k; d.lineCap = 'round'; d.beginPath(); d.moveTo(0, 0); d.quadraticCurveTo(0, Y * .5, X, Y * .8); d.stroke(); for (const [u, e] of [[.35, 1], [.55, -1], [.76, 1], [.8, -1]]) at(d, X * u * u, Y * .8 * u, e > 0 ? -.6 + sway * .4 : Math.PI + .6 + sway * .4, 1, 1, () => leaf(d, TALL * .4 * (1.15 - u * .5), C[(a.i + 2) % 5])); return p; }
    d.beginPath(); d.moveTo(-b, 0); d.quadraticCurveTo(-b * .7, Y * .55, X, Y); d.quadraticCurveTo(b * .9, Y * .5, b, 0); d.closePath(); d.fillStyle = C[a.kind === 2 ? a.i % 4 : a.i % 5]; d.fill(); d.strokeStyle = 'rgba(16, 40, 22, .75)'; d.lineWidth = 1; d.stroke(); d.strokeStyle = 'rgba(200, 240, 140, .45)'; d.beginPath(); d.moveTo(-b * .1, 0); d.quadraticCurveTo(0, Y * .5, X, Y); d.stroke(); if (a.kind === 2) at(d, X, Y, sway * .6, 1, 1, () => meadow(d, 11 * k, a.i % 4, 1)); return p;
  };
  for (const a of all) picture(a); // весь листок сразу: дорисовывать его на ходу дорого
  return { ms: END - 60, begin() { press(S, me.el, .6); for (const p of [me, ...cards(w)]) { const d = Math.hypot(p.x - me.x, p.y - me.y), T = 60 + d / R * 480, s = hash(p.x + p.y) * 9; go(w, p, T, END, (t) => { const z = both(part(t, T, T + 300)) * (1 - both(part(t, OFF + 100, END - 40))); return { y: -7 * k * hump(t, T, T + 320) + Math.sin(t / 210 + s) * 1.6 * z, r: (Math.sin(t / 240 + s) * 1.5 + (s % 2 - 1) * 1.6) * z }; }, 50); } }, step(t) {
    if (t >= END) return; const f = field.g, due = t - drawn > 24; if (due) { drawn = t; f.setTransform(1, 0, 0, 1, 0, 0); f.clearRect(0, 0, field.c.width, field.c.height); }
    // заросли перерисовываются через кадр, на глаз это та же трава
    if (due) for (const a of all) { const q = pop(part(t, a.at, a.at + 330)), z = q * (1 - inn(part(t, a.off, a.off + 300), 1.7)); if (z <= .02) continue; const m = z * a.h / TALL, p = picture(a);
      f.setTransform(Q * m, 0, -Q * m * (.06 * Math.sin(t / 190 + a.x / 60) + .22 * (1 - q)), Q * m, (a.x - v.l) * Q, (a.y - v.t) * Q); f.drawImage(sheet.c, p.x * Q, p.y * Q, p.w * Q, DEEP * Q, -p.w / 2, 8 * k - DEEP, p.w, DEEP);
      if (q > .02 && q < .4 && often(.12)) F.puff('dust', a.x, a.y, rnd(-40, 40), rnd(-50, 0), 4 * k, 11 * k, .35, { a: .6 }); }
    g.drawImage(field.c, v.l, v.t, v.w, v.h);
    if (t > FULL * .5 && t < OFF && often(.25 * w.f)) F.dot('d', v.l + rnd(0, v.w), v.t + rnd(.1, .9) * v.h, rnd(-20, 20), rnd(-46, -16), { c: ['#fbffc4', '#c8e07a'], r: rnd(1, 2) * k, life: rnd(.6, 1), drag: .3 });
  } };
});

/** @type {Scene} */
export const summonFey = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, mood = /fuming|mirthful|tricksy/.exec(JSON.stringify(w.opts || {}))?.[0] || 'mirthful', c = FEY[mood], RING = 420, OUT = 440, BOW = 1240, ms = 1720, s = 74 * k, N = 11, up = me.t - v.t > s * 1.4, hx = clamp(me.x, v.l + s * .6, v.l + v.w - s * .6), hy = up ? me.t - s * .42 : me.t + me.h + s * .72;
  const ring = Array.from({ length: N }, (_, i) => { const [x, y, nx] = round(me, (i + .5) / N, 11 * k); return { x, y: y + 6 * k, lean: Math.sign(nx) * .16 * hash(i + 2), h: (15 + 9 * hash(i)) * k, at: 50 + i * 28, front: y > me.y }; }).sort((a, b) => a.y - b.y), rx = me.w * .62, ry = me.h * .5 + s * .55, way = road([[me.x, me.y], [me.x - rx * .5, me.y - ry * .8], [me.x + rx, me.y - ry * .3], [me.x + rx * .5, me.y + ry * .7], [me.x - rx, me.y + ry * .25], [hx, hy]]); let born = false;
  const CAP = mood === 'fuming' ? ['#d8402c', '#ffe2b0', '#f0ddc4'] : mood === 'tricksy' ? ['#6a4cc8', '#7af0d6', '#e4dcf4'] : ['#e86aa8', '#fff2fa', '#fbe6ea'];
  return { ms, begin() { go(w, me, RING - 60, OUT + 260, (t) => ({ y: 5 * hump(t, RING - 60, OUT + 20) - 4 * hump(t, OUT, OUT + 230), sy: 1 - .08 * hump(t, RING - 60, OUT + 20) }), 20); for (const p of near(w, me, 4)) tug(S, p.el, Math.sign(p.x - me.x) * 5, Math.sign(p.y - me.y) * 4, 360); }, step(t, o) {
    const lit = part(t, 200, RING) * (1 - part(t, ms - 200, ms + 200)); F.light(lo, me.x, me.y, me.w * .85, .5 * lit, c[3]); const [px, py] = way(both(part(t, OUT, BOW - 60)));
    for (const m of ring) { const q = part(t, m.at, m.at + 260) * (1 - inn(part(o, 0, 240))); if (q <= .02) continue; const cx = m.front ? g : lo; at(cx, m.x, m.y, 0, 1, 1, () => shroom(cx, m.h, q, m.lean + .06 * Math.sin(t / 140 + m.x), CAP)); if (t > m.at && t < m.at + 40 && often(.8)) F.puff('dust', m.x, m.y, rnd(-50, 50), -20, 3 * k, 8 * k, .3, { a: .6 }); }
    if (t < OUT) { if (t > 220) for (let i = times(2); i--;) { const m = ring[Math.floor(rnd(0, N))]; F.spark(m.x, m.y - m.h, (me.x - m.x) * 3, (me.y - m.y + m.h) * 3, mood === 'fuming' ? 'fire' : mood === 'tricksy' ? 'heal' : 'pink', { fall: 0, life: .3 }); } return; }
    if (!born) { born = true; for (let i = 0; i < 30; i++) { const a = rnd(0, TAU); F.spark(me.x, me.y, Math.cos(a) * rnd(60, 320), Math.sin(a) * rnd(60, 260), mood === 'fuming' ? 'fire' : 'pink', { fall: 90, life: rnd(.25, .5) }); } for (let i = 0; i < 6; i++) F.puff(mood === 'fuming' ? 'fire' : mood === 'tricksy' ? 'fey' : 'psy', me.x + rnd(-20, 20), me.y, rnd(-90, 90), rnd(-120, -20), 8 * k, 24 * k, .45, { a: .7, add: true }); }
    const [ax] = way(both(part(t + 30, OUT, BOW - 60))), bob = Math.sin(t / 110) * 4 * k * part(t, BOW - 200, BOW), [x, y, u] = w.pull(px, py + bob, o); if (u >= 1) return; const dir = t < BOW - 80 ? (ax >= px ? 1 : -1) : me.x > v.x ? -1 : 1, z = out(part(t, OUT, OUT + 170)) * (1 - .8 * u);
    at(g, x, y, t < BOW - 60 ? clamp((ax - px) * .05, -.4, .4) : 0, z, z, () => fairy(g, s, dir, t / 26, hump(t, BOW, BOW + 330), 1 - part(t, BOW - 120, BOW) + .8 * part(t, BOW + 320, BOW + 420), c));
    for (let i = times(1.3); i--;) F.spark(x + rnd(-8, 8) * k, y + s * .3, rnd(-26, 26), rnd(10, 70), mood === 'fuming' ? 'fire' : mood === 'tricksy' ? 'mana' : 'pink', { fall: 60, life: rnd(.35, .7), drag: 1 });
  } };
});

/** @type {Scene} */
export const conjureAnimals = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, OUT = 130, HOME = 1230, ms = 1560, s = 36 * k, C = [['#f6ffe4', '#a8e07c', '#4f9a56'], ['#fffbe4', '#ffd98a', '#c8923e'], ['#eef8ff', '#a9d4f0', '#5488b4']], kinds = ['fox', 'cat', 'bull', 'fox', 'cat', 'fox', 'bull', 'cat'];
  // по щелям вокруг соседних и обратно
  const by = near(w, me, 8), far = [...by].sort((a, b) => Math.hypot(b.x - me.x, b.y - me.y) - Math.hypot(a.x - me.x, a.y - me.y)).slice(0, 4), box = { l: Math.min(me.l, ...far.map((p) => p.l)) - 6 * k, r: Math.max(me.l + me.w, ...far.map((p) => p.l + p.w)) + 6 * k, t: Math.min(me.t, ...far.map((p) => p.t)) - 5 * k, b: Math.max(me.t + me.h, ...far.map((p) => p.t + p.h)) + 5 * k }, base = me.t + me.h + (v.t + v.h - me.t - me.h > 30 ? s * .55 : 0), up = me.t - box.t > box.b - me.t - me.h, fy = up ? box.t : box.b + s * .3;
  const way = road([[me.x, me.y + me.h * .3], [me.x + me.w * .5, me.t + me.h + s * .1], [box.r - 10 * k, mix(me.y, fy, .5)], [box.r - 34 * k, fy], [v.x, fy + s * .15], [box.l + 34 * k, fy], [box.l + 10 * k, mix(me.y, fy, .5)], [me.x, base]]), all = kinds.map((kind, i) => ({ kind, i, lag: i * 52, dy: (hash(i) - .5) * 18 * k, z: mix(.82, 1.15, hash(i + 4)) * (kind === 'bull' ? 1.15 : 1), x1: clamp(me.x + (i - 3.5) * me.w * .185, v.l + s * .7, v.l + v.w - s * .7), c: C[i % 3] })); const hit = new Set();
  return { ms, begin() { go(w, me, 0, OUT + 460, (t) => ({ y: 4 * hump(t, 0, OUT) - 2 * Math.abs(Math.sin(t / 26)) * part(t, OUT, OUT + 60) * (1 - part(t, OUT + 330, OUT + 450)), sy: 1 - .07 * hump(t, 0, OUT) }), 30); }, step(t, o) {
    const show = all.map((a) => { const q = part(t - a.lag, OUT, HOME - 90), e = q * .75 + both(q) * .25, st = both(part(q, .9, 1)), [x, y] = way(e), [x2] = way(Math.min(1, e + .012)); return { a, q, x: mix(x, a.x1, st), y: mix(y + a.dy, base + (a.i % 2) * 6 * k, st), dir: q < 1 ? (x2 >= x - .01 ? 1 : -1) : a.x1 < me.x ? 1 : -1, st }; }).sort((a, b) => a.y - b.y);
    for (const { a, q, x: X, y: Y, dir, st } of show) { if (q <= 0) continue; const [x, y, u] = w.pull(X, Y, o - a.i * 14); if (u >= 1) continue; const run = 1 - st, ph = t / 40 + a.i, z = s * a.z * out(part(q, 0, .06)) * (1 - .7 * u), hopY = Math.abs(Math.sin(ph / 2)) * 5 * k * run;
      F.light(lo, x, y - z * .5, z * 1.3, .22, a.i % 3 === 1 ? '255, 214, 130' : a.i % 3 ? '150, 210, 255' : '170, 240, 130');
      at(g, x, y - hopY, dir * .07 * Math.sin(ph) * run, 1, 1, () => lightBeast(g, a.kind, z, dir, ph, run * .9 + .06, a.c));
      if (run > .5) { if (often(.3)) F.spark(x - dir * z * .5, y - 3, -dir * rnd(20, 90), rnd(-60, 0), 'heal', { life: rnd(.2, .4), fall: 120 }); if (often(.12)) F.puff('dust', x - dir * z * .3, y, -dir * rnd(10, 50), rnd(-30, 0), 3 * k, 9 * k, .3, { a: .5 }); for (const p of cards(w)) if (!hit.has(p.el) && Math.abs(p.x - x) < p.w * .5 + 6 && y > p.t - 4 && y - z * .5 < p.t + p.h) { hit.add(p.el); S.move(p.el, [{ transform: 'none' }, { transform: `translate(${dir * 5}px, -8px) rotate(${dir * 3}deg)`, offset: .3 }, { transform: 'none' }], { duration: 320, easing: 'ease-out' }); } } }
  } };
});

// ── ОБЛАКО, СТЕНЫ, ПУСТОТА ──

/** @type {Scene} */
export const stinkingCloud = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 140), CRACK = 330, FULL = 980, ms = 1700, r = 14 * k, R = Math.min(190 * k * Math.sqrt(w.f), Math.max(v.w, v.h) * .5), M = 60 * k, Q = .4, W = R * 2 + M * 2, sky = pad(W, W, Q), N = 46, y0 = Math.min(v.t - 40 * k, me.y - 300 * k), dir = p.x > me.x ? 1 : -1;
  const blob = [0, 1].map((n) => { const c = pad(96, 96, 1); for (let i = 0; i < 11; i++) { const a = hash(i + n * 30) * TAU, d = 26 * hash(i * 3 + n) ** .6, X = 48 + Math.cos(a) * d, Y = 48 + Math.sin(a) * d, z = 13 + 11 * hash(i + 5 + n), l = c.g.createRadialGradient(X - z * .3, Y - z * .4, 0, X, Y, z), h = 1 - Y / 96; l.addColorStop(0, `rgba(${Math.round(mix(118, 224, h))}, ${Math.round(mix(132, 226, h))}, ${Math.round(mix(28, 96, h))}, .5)`); l.addColorStop(1, 'rgba(110, 126, 30, 0)'); c.g.fillStyle = l; c.g.fillRect(0, 0, 96, 96); } return c.c; });
  const all = Array.from({ length: N }, (_, i) => { const a = i * 2.4, d = Math.sqrt((i + .5) / N); return { i, a, d, s: hash(i), at: CRACK + d * 260 + hash(i + 7) * 120, r: (40 + 26 * hash(i + 3)) * k }; }), sick = [p, ...cards(w).filter((c) => c.el !== p.el && Math.hypot(c.x - p.x, c.y - p.y) < R * 1.02)]; let broke = false;
  return { ms, begin() {
    tug(S, me.el, dir * 8, -6, 280, dir * 4);
    for (const [i, c] of sick.entries()) { const T = CRACK + 140 + Math.hypot(c.x - p.x, c.y - p.y) / R * 340; go(w, c, T, ms + 420, (t) => { const z = both(part(t, T, T + 260)) * (1 - both(part(t, ms + 60, ms + 420))), heave = hump(t, T + 420 + i * 60, T + 560 + i * 60) * z; return { x: Math.sin(t / 150 + i * 2) * 7 * z, y: Math.cos(t / 190 + i) * 3 * z - 4 * heave, r: Math.sin(t / 170 + i * 2) * 4.4 * z, sx: 1 + Math.sin(t / 115 + i) * .025 * z - .05 * heave, sy: 1 - Math.sin(t / 115 + i) * .045 * z + .09 * heave }; }, 60); tone(w, c, T, ms + 420, 'sepia(.7) saturate(2.6) hue-rotate(38deg) brightness(.92)', .2, .78); }
    S.when(CRACK, () => press(S, p.el, .5));
  }, step(t, o) {
    // яйцо кувыркается сверху; начало за краем
    const q = part(t, 20, CRACK); if (q < 1) { const e = inn(q, 1.5); at(g, mix(p.x - dir * 70 * k, p.x, e), mix(y0, p.t + p.h * .3, e), dir * (1 - e) * 8, 1, 1, () => badEgg(g, r, 0)); }
    if (!broke && t >= CRACK) { broke = true; for (let i = 0; i < 14; i++) F.dot('d', p.x, p.t + p.h * .3, rnd(-210, 210), rnd(-210, -30), { c: ['#eaf07a', '#7f8f22'], r: rnd(1.6, 4) * k, fall: 800, life: rnd(.35, .6) }); for (let i = 0; i < 10; i++) F.shard(p.x, p.t + p.h * .3, rnd(-160, 160), rnd(-120, 40), rnd(2, 4) * k, ['#f0f2c8', '#a4ac5c', '#5a6428'], { life: rnd(.4, .7) }); }
    if (t >= CRACK && o < 0) { const e = out(part(t, CRACK, CRACK + 260)); for (const h of [-1, 1]) at(g, p.x + h * 17 * k * e, p.t + p.h * .3 - 12 * k * hump(t, CRACK, CRACK + 260) + 4 * k * e, h * 1.5 * e, 1, 1, () => badEgg(g, r, h)); }
    if (t < CRACK || o > 520) return; const s = sky.g; s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, sky.c.width, sky.c.height); let any = false;
    for (const c of all) { const a = out(part(t, c.at, c.at + 420), 1.7); if (a <= 0) continue; const an = c.a + (t - CRACK) / 2600 * (1.4 - c.d), D = c.d * R * a, X = p.x + Math.cos(an) * D, Y = p.y + Math.sin(an) * D * .8 - 8 * k * Math.sin(t / 300 + c.s * 7), [x, y, u] = w.pull(X, Y, o - (1 - c.d) * 80); if (u >= 1) continue; any = true; const z = c.r * mix(.4, 1.25, a) * (1 - .75 * u); s.globalAlpha = Math.min(1, a * 2) * .92; s.setTransform(Q, 0, 0, Q, (x - p.x + W / 2) * Q, (y - p.y + W / 2) * Q); s.rotate(c.s * 6 + t / 1300 * (c.s - .5) * 4); s.drawImage(blob[c.i % 2], -z, -z, z * 2, z * 2); }
    if (any) { g.save(); g.beginPath(); g.rect(v.l, v.t, v.w, v.h); g.clip(); g.globalAlpha = .84; g.drawImage(sky.c, p.x - W / 2, p.y - W / 2, W, W); g.restore(); }
    if (t < FULL && often(.5)) F.puff('sick', p.x + rnd(-14, 14), p.y, rnd(-60, 60), rnd(-110, -30), 7 * k, 22 * k, rnd(.4, .7), { a: .6 });
  } };
});

/** Щель между рядами плиток, ближняя к y. @param {World} w @param {number} y @param {number} need @returns {number} */
function rowGap(w, y, need) {
  const { view: v } = w, all = [w.me, ...cards(w)], ys = /** @type {number[]} */ ([]); for (const p of all) { const b = p.t + p.h, next = Math.min(...all.filter((c) => c.t >= b - 2).map((c) => c.t)); if (Number.isFinite(next)) ys.push((b + next) / 2); }
  return ys.filter((q) => q - v.t > need).sort((a, b) => Math.abs(a - y) - Math.abs(b - y))[0] ?? clamp(y, v.t + need, v.t + v.h - 10);
}

/** @type {Scene} */
export const wallOfWater = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, H0 = Math.min(118 * k, v.h * .26), Y = rowGap(w, me.t + me.h + 4, H0 + 34 * k), H = Math.min(H0, Y - v.t - 26 * k), ms = 1720, n = Math.ceil(v.w / 12), L = 54 * k, y0 = v.t - 70 * k;
  const height = (/** @type {number} */ x, /** @type {number} */ t) => { const d = Math.abs(x - me.x) / v.w, q = part(t, 40 + d * 240, 280 + d * 240), up = q <= 0 ? 0 : 1 - (1 - q) ** 3 * Math.cos(q * 5); return H * up * (1 + .055 * Math.sin(x / 33 + t / 105) + .03 * Math.sin(x / 15 - t / 70)); };
  const shots = [[.3, 640], [.62, 830], [.46, 1010]].map(([u, T], i) => ({ x: v.l + v.w * u, T, a: Math.PI / 2 + (i - 1) * -.2, on: false, s: i })); let wet = false;
  return { ms, begin() { for (const p of [me, ...cards(w)]) { if (p.t > Y || p.t + p.h < Y - H) continue; const T = 60 + Math.abs(p.x - me.x) / v.w * 240, s = hash(p.x + p.y) * 9; go(w, p, T, ms + 300, (t) => { const z = both(part(t, T, T + 260)) * (1 - both(part(t, ms, ms + 280))); return { x: Math.sin(t / 160 + s) * 4 * z, y: -5 * hump(t, T, T + 280) + Math.cos(t / 190 + s) * 2.4 * z, r: Math.sin(t / 180 + s) * 1.5 * z }; }, 46); } }, step(t, o) {
    const gone = inn(part(o, 0, 430), 1.4); if (gone >= 1) return; const sx = (/** @type {number} */ x) => mix(x, w.c.x, gone), top = (/** @type {number} */ x) => mix(Y - height(x, t), w.c.y, gone), bot = mix(Y, w.c.y, gone);
    g.save(); g.beginPath(); g.rect(v.l, v.t, v.w, v.h); g.clip(); const path = () => { g.beginPath(); g.moveTo(sx(v.l), bot); for (let i = 0; i <= n; i++) { const x = v.l + v.w * i / n; g.lineTo(sx(x), top(x)); } g.lineTo(sx(v.l + v.w), bot); g.closePath(); };
    path(); const l = g.createLinearGradient(0, Y - H, 0, Y); l.addColorStop(0, 'rgba(178, 240, 255, .74)'); l.addColorStop(.3, 'rgba(66, 164, 212, .56)'); l.addColorStop(1, 'rgba(18, 74, 138, .74)'); g.fillStyle = l; g.fill();
    // внутри вода всё время идёт вверх и переваливает через гребень
    g.save(); path(); g.clip(); g.lineCap = 'round'; const m = Math.round(24 * w.f); for (let i = 0; i < m; i++) { const u = (hash(i) + t / 900 * mix(.7, 1.3, hash(i + 5))) % 1, x = sx(v.l + (i + hash(i + 2)) / m * v.w), h = H * .34; g.strokeStyle = `rgba(214, 246, 255, ${(.42 * Math.sin(u * Math.PI) * (1 - gone)).toFixed(3)})`; g.lineWidth = (1.4 + 2.4 * hash(i + 9)) * k; g.beginPath(); g.moveTo(x, Y - u * H + h * .5); g.quadraticCurveTo(x + 7 * k * Math.sin(t / 150 + i), Y - u * H, x, Y - u * H - h * .5); g.stroke(); } g.restore();
    for (const [lw, c, d] of /** @type {[number, string, number][]} */ ([[9 * k, 'rgba(224, 248, 255, .55)', 3], [3.4 * k, '#ffffff', 0]])) { g.strokeStyle = c; g.lineWidth = lw * (1 - gone); g.beginPath(); for (let i = 0; i <= n; i++) { const x = v.l + v.w * i / n; if (height(x, t) > 2) g.lineTo(sx(x), top(x) + d); } g.stroke(); } g.strokeStyle = 'rgba(226, 248, 255, .7)'; g.lineWidth = 3 * k * (1 - gone); g.beginPath(); for (let i = 0; i <= n; i++) { const x = v.l + v.w * i / n; if (height(x, t) > 2) g.lineTo(sx(x), bot + Math.sin(x / 13 + t / 70) * 1.8 * k); } g.stroke(); g.restore();
    if (o < 0) for (let i = times(1.5 * w.f); i--;) { const x = v.l + rnd(0, v.w), h = height(x, t); if (h > 6) F.dot('d', x, Y - h, rnd(-40, 40), rnd(-120, -30), { c: ['#f2fdff', '#8fd2ec'], r: rnd(1.2, 3) * k, fall: 520, life: rnd(.25, .5) }); }
    if (!wet && t > 60) { wet = true; for (let i = 0; i < 26 * w.f; i++) F.dot('d', v.l + rnd(0, v.w), Y, rnd(-60, 60), rnd(-330, -120), { c: ['#e6faff', '#64b4da'], r: rnd(1.4, 4) * k, fall: 820, life: rnd(.4, .7) }); shove(S, { x: me.x, y: Y }, { push: 7, far: 160, ms: 300, list: rest(w) }); }
    // стрелы: быстро до воды, в воде вязнут, клюют носом и опускаются
    for (const s of shots) { const top1 = Y - H, y1 = top1 + 6, t1 = s.T - 170, q = part(t, t1, s.T); if (q <= 0 || o > 60) continue; let x = s.x, y, a = s.a, al = 1; if (q < 1) { y = mix(y0, y1, q); x = s.x - Math.cos(s.a) * (y1 - y); } else { const e = 1 - Math.exp(-(t - s.T) / 190), z = part(t, s.T + 60, s.T + 700); y = y1 + H * .36 * e + H * .3 * z; x = s.x + Math.cos(s.a) * 22 * k * e + Math.sin((t - s.T) / 130) * 6 * k * z; a = turn(s.a, s.a + (s.s % 2 ? .9 : -.9), both(z)); al = 1 - part(t, s.T + 520, s.T + 760); if (!s.on) { s.on = true; for (let i = 0; i < 12; i++) F.dot('d', x, top1, rnd(-130, 130), rnd(-230, -70), { c: ['#f4feff', '#7cc8e8'], r: rnd(1.4, 3.4) * k, fall: 760, life: rnd(.3, .5) }); } if (often(.4) && al > .2) F.dot('d', x, y, rnd(-14, 14), rnd(-90, -40), { c: ['rgba(240, 254, 255, .9)', 'rgba(150, 214, 238, .5)'], r: rnd(1.4, 3) * k, life: .4 }); } g.globalAlpha = al; at(g, x, y, a, 1, 1, () => shaft(g, L, 3.2 * k)); g.globalAlpha = 1; }
   
  } };
});

/** @type {Scene} */
export const windWall = timed((w) => {
  const { F, lo, hi: g, me, view: v, k } = w, RX = me.w * .5 + 34 * k, RY = me.h * .5 + 30 * k, down = v.y > me.y ? 1 : -1, face = down > 0 ? Math.PI / 2 : -Math.PI / 2, N = Math.round(30 * Math.min(1.4, w.f)), H = Math.min(150 * k, v.h * .32), UP = 260, ms = 1640, dir = me.x > v.x ? -1 : 1;
  /** Точка дуги: u от −1 до 1. @param {number} u @returns {P} */
  const arc = (u) => { const a = face + u * 1.9; return [clamp(me.x + Math.cos(a) * RX * 1.25, v.l + 4, v.l + v.w - 4), me.y + Math.sin(a) * RY * 1.15]; };
  const on1 = (/** @type {number} */ u, /** @type {number} */ t) => out(part(t, 40 + (u + 1) * 90, UP + (u + 1) * 90));
  const all = Array.from({ length: N * 3 }, (_, i) => { const u = ((i % N) + hash(i)) / N * 2 - 1; return { u, s: hash(i + 3), v: mix(.8, 1.5, hash(i + 5)), h: mix(.55, 1.1, hash(i + 8)), i }; }), leaves = Array.from({ length: 13 }, (_, i) => ({ u: hash(i) * 2 - 1, s: hash(i + 30), c: ['#8fbf4c', '#d9a23c', '#c9602c'][i % 3] }));
  const arrows = [760, 1090].map((T, i) => { const u = i ? -.42 : .34, [x, y] = arc(u), a = Math.atan2(me.y - y, me.x - x) + (i ? .3 : -.3), far = Math.max(v.w, v.h) * .8 + 60 * k; return { T, x, y, a, sx: x - Math.cos(a) * far, sy: y - Math.sin(a) * far, on: false, i }; }), touched = cards(w).map((p) => { let d = 9e9; for (let i = 0; i <= 12; i++) { const [x, y] = arc(i / 6 - 1); d = Math.min(d, Math.hypot(Math.max(0, Math.abs(x - p.x) - p.w / 2), Math.max(0, Math.abs(y - p.y) - p.h / 2))); } return { p, d }; }).filter((x) => x.d < 26 * k);
  return { ms, begin() { go(w, me, 0, 260, (t) => ({ sy: 1 - .06 * hump(t, 0, 220), y: 3 * hump(t, 0, 220) }), 14); for (const [i, { p, d }] of touched.entries()) go(w, p, 130 + i * 20, ms + 260, (t) => { const z = both(part(t, 130 + i * 20, 330)) * (1 - both(part(t, ms - 30, ms + 240))), f = 1 - d / (40 * k); return { y: (-8 * k * f + Math.sin(t / 27 + i) * 1.5) * z, r: (Math.sin(t / 70 + i * 2) * 2.4 + (p.x > me.x ? 3 : -3) * f) * z }; }, 60); }, step(t, o) {
    if (o > 520) return; const gone = part(o, 0, 420);
    // у пола, откуда бьёт: светлая щель
    lo.lineCap = 'round'; for (const [lw, c] of /** @type {[number, string][]} */ ([[13 * k, 'rgba(150, 200, 230, .2)'], [4 * k, 'rgba(230, 248, 255, .55)']])) { lo.strokeStyle = c; lo.lineWidth = lw * (1 - gone); lo.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 15 - 1; if (on1(u, t) > .1) lo.lineTo(...arc(u)); } lo.stroke(); }
    for (const a of all) { const z = on1(a.u, t); if (z <= 0) continue; const [x0, y0] = arc(a.u), q = (a.s + t / 330 * a.v) % 1, h = H * a.h * z, len = (26 + 44 * a.s) * k * Math.sin(q * Math.PI), y = y0 - q * h, [X, Y, u] = w.pull(x0 + Math.sin(q * 5 + a.i) * 5 * k, y, o - a.s * 60); if (u >= 1 || len < 2) continue; const c = Math.sin(face + a.u * 1.9) < -.1 && down > 0 ? lo : g, al = Math.sin(q * Math.PI) * (a.i % 3 ? .5 : .85) * (1 - u); wisp(c, [[X, Y + len * .5], [X + 3 * k * Math.sin(t / 60 + a.i), Y + len * .1], [X, Y - len * .5]], (a.i % 3 ? 5 : 3) * k, `rgba(${a.i % 3 ? '186, 224, 244' : '250, 254, 255'}, ${al.toFixed(3)})`, .7); }
    for (const l of leaves) { const z = on1(l.u, t); if (z <= 0 || o > 0) continue; const q = (l.s + t / 760) % 1, [x0, y0] = arc(l.u); g.globalAlpha = Math.min(1, Math.sin(q * Math.PI) * 2); at(g, x0 + Math.sin(q * 9 + l.s * 9) * 13 * k, y0 - q * H * 1.25, t / 70 + l.s * 9, 1, Math.max(.2, Math.abs(Math.sin(t / 60 + l.s * 9))), () => leaf(g, 11 * k, l.c)); g.globalAlpha = 1; }
    for (const a of arrows) { const q = part(t, a.T - 190, a.T); if (q <= 0 || o > 100) continue; if (q < 1) at(g, mix(a.sx, a.x, q), mix(a.sy, a.y, q), a.a, 1, 1, () => shaft(g, 52 * k, 3.1 * k)); else { const s = (t - a.T) / 1000; if (!a.on) { a.on = true; for (let i = 0; i < 10; i++) F.spark(a.x, a.y, rnd(-90, 90), rnd(-360, -120), 'snd', { fall: 0, life: rnd(.2, .4) }); } const y = a.y - 260 * k * s - 2600 * k * s * s, x = a.x + (a.i ? -1 : 1) * 60 * k * s; if (y < v.t - 90) continue; at(g, x, y, turn(a.a, -Math.PI / 2, out(part(s, 0, .16))) + s * 7 * dir * (a.i ? 1 : -1), 1, 1, () => shaft(g, 52 * k, 3.1 * k)); } }
  } };
});

/** @type {Scene} */
export const hungerOfHadar = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, p = foe(w, 145), R = Math.min(168 * k, v.w * .46, v.h * .36), cx = clamp(p.x, v.l + R * .7, v.l + v.w - R * .7), cy = clamp(p.y, v.t + R * .72, v.t + v.h - R * .72), OPEN = 480, GRAB = 720, ms = 1780, N = 46, inside = [p, ...cards(w).filter((c) => c.el !== p.el && Math.hypot(c.x - cx, c.y - cy) < R * .95)], prey = inside.slice(0, 3);
  const edge = (/** @type {number} */ i, /** @type {number} */ t, /** @type {number} */ q) => { const a = i / N * TAU, z = R * q * (1 + .1 * Math.sin(a * 3 + 1.2 + t / 900) + .06 * Math.sin(a * 5 + 4 - t / 700) + (hash(i) - .5) * .13 + .025 * Math.sin(t / 160 + i * 1.7)); return /** @type {P} */ ([Math.cos(a) * z, Math.sin(a) * z * .84]); }, arms = prey.flatMap((c, i) => (i ? [i % 2 ? 1 : -1] : [-1, 1]).map((e, j) => ({ c, e, i, j, s: hash(i * 7 + j * 3 + 2), at: GRAB - 240 + i * 90 + j * 60 })));
  const grip = (/** @type {number} */ i, /** @type {number} */ t) => part(t, GRAB + i * 90, GRAB + 70 + i * 90) * (1 - part(t, ms - 20, ms + 130)), pose = (/** @type {number} */ i, /** @type {number} */ t) => { const z = grip(i, t); return { x: Math.sin(t / 31 + i * 2) * 5 * z, y: 5 * z + Math.cos(t / 43 + i) * 3 * z, r: Math.sin(t / 37 + i) * 3.4 * z }; };
  return { ms, begin() { tug(S, me.el, (p.x - me.x) * .05, (p.y - me.y) * .05, 260); inside.forEach((c, i) => { tone(w, c, 160 + i * 25, ms + 430, 'brightness(.3) saturate(.5) hue-rotate(20deg)', .16, .8); if (i < 3) go(w, c, GRAB + i * 90, ms + 160, (t) => pose(i, t), 80); }); }, step(t, o) {
    const q = out(part(t, 30, OPEN), 2.4) * (1 - inn(part(o, 40, 420), 1.5)), [X, Y] = w.pull(cx, cy, o - 60); if (q <= 0) return; const pts = Array.from({ length: N }, (_, i) => edge(i, t, q)), path = (/** @type {number} */ z) => { lo.beginPath(); for (const [x, y] of pts) lo.lineTo(X + x * z, Y + y * z); lo.closePath(); };
    lo.save(); lo.beginPath(); lo.rect(v.l, v.t, v.w, v.h); lo.clip(); path(1.07); lo.fillStyle = 'rgba(120, 176, 226, .3)'; lo.fill(); path(1); lo.save(); lo.clip(); lo.beginPath(); lo.rect(v.l, v.t, v.w, v.h); for (const c of inside) lo.roundRect(c.l, c.t, c.w, c.h, 9); const l = lo.createRadialGradient(X, Y, R * .1 * q, X, Y, R * 1.05 * q + .1); l.addColorStop(0, 'rgba(3, 2, 8, .93)'); l.addColorStop(.72, 'rgba(8, 7, 22, .9)'); l.addColorStop(1, 'rgba(26, 34, 70, .86)'); lo.fillStyle = l; lo.fill('evenodd'); lo.fillStyle = 'rgba(8, 8, 24, .3)'; for (const c of inside) lo.fillRect(c.l, c.t, c.w, c.h); lo.restore();
    // иней по рваному краю: иглы внутрь и наружу
    lo.lineCap = 'round'; for (const [lw, c] of /** @type {[number, string][]} */ ([[4.4 * k, 'rgba(110, 170, 226, .75)'], [1.7 * k, '#f2fbff']])) { path(1); lo.strokeStyle = c; lo.lineWidth = lw; lo.stroke(); } for (let i = 0; i < N * 2; i++) { const [x, y] = pts[Math.floor(i / 2)], a = Math.atan2(y, x) + (hash(i) - .5) * 1.5 + (i % 3 ? 0 : Math.PI), L = (5 + 11 * hash(i + 4)) * k * q; lo.strokeStyle = i % 2 ? 'rgba(214, 240, 255, .9)' : 'rgba(150, 200, 240, .8)'; lo.lineWidth = 1.2; lo.beginPath(); lo.moveTo(X + x, Y + y); lo.lineTo(X + x + Math.cos(a) * L, Y + y + Math.sin(a) * L); lo.stroke(); } lo.restore();
    if (t < OPEN && often(1)) { const [x, y] = pts[Math.floor(rnd(0, N))]; F.puff('cold', X + x, Y + y, x * .4, y * .4 - 20, 5 * k, 18 * k, rnd(.3, .6), { a: .5 }); }
    // щупальца лезут из темноты, обвивают плитку сверху
    for (const a of arms) {
      const z = out(part(t, a.at, a.at + 300), 1.6) * (1 - part(o, 0, 220)); if (z <= .04) continue; const P0 = pose(a.i, t), x = a.c.x + (P0.x || 0), y = a.c.y + (P0.y || 0), g0 = grip(a.i, t), W = a.c.w / 2, H = a.c.h / 2, e = a.e, sw = (/** @type {number} */ n) => Math.sin(t / 95 + n * 1.3 + a.s * 9) * 6 * k * (1 - .6 * g0);
      // снизу из темноты, вокруг бока, через верх и поперёк плитки, кончик ищет, за что ухватиться
      const rx = x + e * (W * .25 + 30 * k * a.s), ry = y + H + (52 + 24 * a.s) * k, rd = Math.max(1, Math.hypot(rx - cx, (ry - cy) / .84) / (R * .74)), bx = cx + (rx - cx) / rd, by = cy + (ry - cy) / rd, way = road([[bx, by], [x + e * (W + 24 * k) + sw(1), y + H + 20 * k], [x + e * (W + 13 * k) + sw(2), y - H * .4], [x + e * W * mix(.72, .45, a.s), y - H - 13 * k + sw(3) * .5], [x + e * W * .1, y - H * .1 + (1 - g0) * -26 * k], [x - e * W * .34, y + H * .5 + (1 - g0) * -40 * k + sw(4)], [x - e * W * .52, y + H * (1.1 - .7 * (1 - g0)) + sw(5) * .6]]);
      const pt = Array.from({ length: Math.max(3, Math.round(26 * z)) }, (_, i) => way(i / 26)), wd = 17 * k; limb(g, pt, wd + 3.4, ['#14122a', '#14122a']); limb(g, pt, wd, ['#8d8fb4', '#eceeff', '']); for (let i = 2; i < pt.length - 3; i++) { const [ax, ay] = pt[i - 1], [bx, by] = pt[i + 1], l2 = Math.hypot(bx - ax, by - ay) || 1, h = wd * .5 * (1 - i / pt.length) ** .7; if (h < 1.6) continue; g.beginPath(); g.arc(pt[i][0] - (by - ay) / l2 * h * .45 * e, pt[i][1] + (bx - ax) / l2 * h * .45 * e, h * .3, 0, TAU); g.fillStyle = '#e3bcd2'; g.fill(); }
      for (const m of [1, .8, .55]) F.light(g, bx, by, 27 * k * m, .95, '6, 6, 18');
    }
    if (o < 0 && often(.3)) F.dot('d', cx + rnd(-.7, .7) * R, cy + rnd(-.5, .5) * R, 0, rnd(20, 70), { c: ['#c8d0f4', '#6a719e'], r: rnd(1, 2.2) * k, life: rnd(.3, .6), fall: 200 });
  } };
});

/** @type {Scene} */
export const minuteMeteors = timed((w) => {
  const { S, F, lo, hi, me, view: v, k } = w, N = 6, HOT = 210, ms = 1560, r = 10.5 * k, RX = Math.min(me.w * .5 + 30 * k, v.w * .44), RY = Math.max(me.h * .62, RX * .44), cx = clamp(me.x, v.l + RX * .8, v.l + v.w - RX * .8);
  const spot = (/** @type {number} */ i, /** @type {number} */ t) => { const a = i / N * TAU + t / 300, q = out(part(t, HOT + i * 34, HOT + 300 + i * 34), 1.7), b = 1 + .55 * Math.sin(q * Math.PI) * (1 - q * .4); return /** @type {[number, number, number, number]} */ ([mix(me.x, cx + Math.cos(a) * RX * b, q), mix(me.y, me.y + Math.sin(a) * RY * b, q), Math.sin(a), q]); }; let n = 0;
  return { ms, begin() { go(w, me, 0, HOT + 420, (t) => ({ x: Math.sin(t / 11) * 1.7 * part(t, 40, HOT) * (1 - part(t, HOT + 200, HOT + 400)), sx: 1 + .035 * inn(part(t, 0, HOT)) * (1 - part(t, HOT, HOT + 100)), sy: 1 + .08 * inn(part(t, 0, HOT)) * (1 - part(t, HOT, HOT + 100)) }), 40); S.move(me.el, [{ filter: 'none' }, { filter: 'brightness(1.7) sepia(.8) saturate(3) hue-rotate(-18deg)', offset: .32 }, { filter: 'none' }], { duration: 700, easing: 'ease-out' }); }, step(t, o) {
    F.light(lo, me.x, me.y, me.w * .8, .5 * part(t, 20, HOT) * (1 - part(t, HOT + 60, HOT + 500)), '255, 130, 50'); if (n < N && t >= HOT + n * 34) { n++; const a = n / N * TAU; tug(S, me.el, -Math.cos(a) * 4, -Math.sin(a) * 3, 110); for (let i = 0; i < 6; i++) F.spark(me.x, me.y, Math.cos(a) * rnd(60, 300) + rnd(-50, 50), Math.sin(a) * rnd(60, 260) + rnd(-50, 50), 'fire'); if (n === 1) shove(S, me, { push: 8, far: 140, ms: 300, list: rest(w) }); }
    for (let i = 0; i < N; i++) { const [X, Y, z, q] = spot(i, t); if (q <= 0) continue; const [x, y, u] = w.pull(X, Y, o - i * 16); if (u >= 1) continue; const s = (1 + .24 * z * q) * (1 - .6 * u), g = z < 0 && u === 0 ? lo : hi; g.save(); if (z < 0 && q > .8 && u === 0) { g.beginPath(); g.rect(v.l - 60, v.t - 60, v.w + 120, v.h + 120); g.roundRect(me.l, me.t, me.w, me.h, 9); g.clip('evenodd'); }
      F.light(lo, x, y, 38 * k * s, .3, '255, 140, 56'); const pts = Array.from({ length: 9 }, (_, j) => { if (u > 0) { const e = (8 - j) * 5 * k, an = Math.atan2(w.c.y - Y, w.c.x - X); return /** @type {P} */ ([x - Math.cos(an) * e, y - Math.sin(an) * e]); } const [a, b] = spot(i, t - (8 - j) * 15); return /** @type {P} */ ([a, b - (8 - j) * .9 * k]); }); wisp(g, pts, 21 * k * s, 'rgba(194, 52, 20, .8)', .86); wisp(g, pts, 14 * k * s, '#ff9430', .86); wisp(g, pts, 6 * k * s, '#fff0b0', .86); at(g, x, y, 0, s, s, () => meteor(g, r, t / 140 + i, i * 11)); g.restore();
      if (often(.22)) F.spark(x, y, rnd(-40, 40), rnd(-60, 20), 'fire', { fall: -40, life: rnd(.25, .5) }); }
  } };
});

/** @type {Record<string, Scene>} */
export const HOLDS = {
  'major-image': majorImage, clairvoyance, 'incite-greed': inciteGreed, 'summon-fey': summonFey, 'conjure-animals': conjureAnimals, 'stinking-cloud': stinkingCloud, 'wall-of-water': wallOfWater, 'wind-wall': windWall, 'hunger-of-hadar': hungerOfHadar, 'melfs-minute-meteors': minuteMeteors,
};
/** @type {Record<string, [Way, number]>} */
export const WAYS = { sending: [sending, 2120], 'speak-with-plants': [speakWithPlants, 2240], 'plant-growth': [plantGrowth, 2160] };
