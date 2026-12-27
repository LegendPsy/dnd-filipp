// ВЕЩИ ЖРЕЦА И ВОЛШЕБНИКА (заход 3, порция 5.7): чем рисуют сцены cleric2.js, cleric2-mage.js и броски cleric2-rolls.js.
//
// КАЖДОМУ СВОЁ ВЕЩЕСТВО, общего золотого света ни у кого нет:
//  Упокоение — серый прах, замшелая плита, кованое железо, нить жизни; Порядок — полированное дерево, латунь, ровная линия;
//  Мир — тканые пряди и белое перо; Сумерки — ночная бумага, звёзды, полоса заката; Кузня — железо под окалиной;
//  волшебник — стекло защиты, латунные приборы, знаки по кругу.

import { clamp, inn, mix, out, part } from '../kit.js';
import { at, ink, poly, TAU } from './bard-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */

export const DARK = '#17141f';
/** Замшелый камень: свет, тело, тень, край, мох. */
export const GRAVE = ['#c3c7bd', '#8b9189', '#565c58', '#262a2a', '#6f8a4e'];
/** Кованое железо: блик, тело, тень. */
export const IRON = ['#a9b4c4', '#525b6b', '#262b36'];
/** Полированное дерево суда: свет, тело, тень. */
export const OAK = ['#d9995a', '#96582c', '#54301b'];
export const BRASS = ['#fff0c0', '#d9a94e', '#8a5f24', '#3a2610'];
/** Ночная бумага: свет, тело, тень, край. */
export const NIGHT = ['#8fa3e6', '#4a5bb0', '#2a3478', '#12153a'];
/** Приказ: свет, тело, тень. */
export const LAW = ['#ffe3f5', '#d977c8', '#6a2a78'];
/** Стекло защиты. */
export const WARD = ['#f4fbff', '#9fd6ff', '#4c8fe0', '#1e3f86'];

/** Одно и то же «случайное» число. @param {number} n */
export const same = (n) => { const v = Math.sin(n * 91.7 + 4.1) * 43758.5; return v - Math.floor(v); };
/** Середина маленького круга на пути от a к b, с прогибом вверх. @param {P} a @param {P} b @param {number} h @param {number} q @returns {P} */
export const arcAt = (a, b, h, q) => [mix(a[0], b[0], q), mix(a[1], b[1], q) - Math.sin(q * Math.PI) * h];

// ── УПОКОЕНИЕ ──

/** Лежачий слой серого праха, вытянут вдоль x: гуще в середине, к краю редеет. Нуль рисунка — середина холста, z — точек холста на точку листа. @param {number} rx @param {number} ry */
export function ash(rx, ry) {
  const z = 2, c = document.createElement('canvas'); c.width = Math.ceil(rx * 2 * z); c.height = Math.ceil(ry * 2 * z); const g = /** @type {G} */ (c.getContext('2d')); g.setTransform(z, 0, 0, z, c.width / 2, c.height / 2);
  // намело неровно: край ходит языками, к нему прах редеет до отдельных крупинок
  const edge = (/** @type {number} */ a) => .74 + .1 * Math.sin(a * 3 + 1) + .08 * Math.sin(a * 5 + 2.6) + .05 * Math.sin(a * 9);
  for (const [k, al] of [[1, .2], [.9, .28], [.78, .36], [.64, .42]]) { g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, r = edge(a) * k; g.lineTo(Math.cos(a) * r * rx, Math.sin(a) * r * ry); } g.closePath(); g.fillStyle = `rgba(98, 105, 101, ${al})`; g.fill(); }
  for (let i = 0, n = Math.round(rx * ry * .3); i < n; i++) { const a = same(i * 3.1) * TAU, u = same(i * 7.7 + 1) ** .6 * 1.28, r = u * edge(a), v = same(i * 1.9 + 5), s = .7 + 1.3 * same(i * 5.3 + 2); if (r > .97 || (u > .7 && same(i + 40) < (u - .7) * 1.9)) continue; g.fillStyle = v < .4 ? '#4b524f' : v < .74 ? '#7f8681' : v < .96 ? '#a3a9a2' : '#cfd3ca'; g.fillRect(Math.cos(a) * r * rx, Math.sin(a) * r * ry, s, s); }
  return { c, g, rx, ry };
}
/** Ступня вдавилась в прах: вокруг валик, внутри чисто. Зовут, пока нога давит, каждый раз чуть глубже. @param {ReturnType<typeof ash>} a @param {number} x @param {number} y @param {number} s @param {number} m @param {number} q */
export function tread(a, x, y, s, m, q) {
  const g = a.g; g.save(); g.translate(x, y); if (q < .5) { g.save(); g.scale(1.16, 1.24); sole(g, s, m, '205, 210, 201', .5); g.restore(); } g.globalCompositeOperation = 'destination-out'; sole(g, s, m, '0, 0, 0', .62); g.restore();
}
/** Могильная плита на листе, вид чуть сверху: низ в нуле, up — насколько встала (0 — ребром, 1 — лежит всей гранью). @param {G} g @param {number} W @param {number} H @param {number} seed @param {number} [lit] */
export function stone(g, W, H, seed, lit = 0) {
  const r = W * .42, body = () => { g.beginPath(); g.moveTo(-W / 2, 0); g.lineTo(-W / 2, -H + r); g.bezierCurveTo(-W / 2, -H, -W * .2, -H, 0, -H); g.bezierCurveTo(W * .2, -H, W / 2, -H, W / 2, -H + r); g.lineTo(W / 2, 0); g.closePath(); };
  g.save(); g.translate(0, H * .09); body(); ink(g, GRAVE[3], 2, DARK); g.restore(); body(); const l = g.createLinearGradient(-W / 2, -H, W / 2, 0); l.addColorStop(0, GRAVE[0]); l.addColorStop(.45, GRAVE[1]); l.addColorStop(1, GRAVE[2]); ink(g, l, 2, GRAVE[3]);
  g.save(); body(); g.clip(); g.fillStyle = GRAVE[4]; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse((same(seed + i) - .5) * W * 1.1, -H * .1 * same(seed * 3 + i) - (i % 3 ? 0 : H * .7), W * .17, H * .1, 0, 0, TAU); g.globalAlpha = .7; g.fill(); } g.globalAlpha = 1;
  g.lineCap = 'round'; const cross = () => { g.beginPath(); g.moveTo(0, -H * .82); g.lineTo(0, -H * .3); g.moveTo(-W * .17, -H * .64); g.lineTo(W * .17, -H * .64); }; cross(); g.strokeStyle = GRAVE[3]; g.lineWidth = W * .09; g.stroke(); g.save(); g.translate(W * .02, H * .02); cross(); g.strokeStyle = lit > 0 ? `rgba(206, 255, 214, ${.35 + .65 * lit})` : 'rgba(235, 240, 230, .5)'; g.lineWidth = W * .03 * (1 + lit); g.stroke(); g.restore();
  poly(g, [[-W * .5, -H * .34], [-W * .3, -H * .27], [-W * .24, -H * .1]]); g.strokeStyle = 'rgba(38, 42, 42, .75)'; g.lineWidth = 1.3; g.stroke(); g.restore();
}
/** Опускная решётка: нижние острия в нуле, растёт вверх. @param {G} g @param {number} W @param {number} H @param {number} n прутьев */
export function grille(g, W, H, n) {
  const w = Math.max(5, W / n * .3), X = (/** @type {number} */ i) => -W / 2 + W * (i + .5) / n, bar = (/** @type {number} */ x) => { g.beginPath(); g.moveTo(x - w / 2, -H); g.lineTo(x - w / 2, -w * 1.7); g.lineTo(x, 0); g.lineTo(x + w / 2, -w * 1.7); g.lineTo(x + w / 2, -H); g.closePath(); ink(g, IRON[1], 1.7, DARK); g.beginPath(); g.moveTo(x - w * .2, -H); g.lineTo(x - w * .2, -w * 1.9); g.strokeStyle = IRON[0]; g.lineWidth = w * .2; g.stroke(); };
  for (let i = 0; i < n; i++) bar(X(i));
  const rows = Math.max(2, Math.round(H / (w * 5))); for (let j = 0; j < rows; j++) { const y = -w * 2.9 - j * (H - w * 4) / Math.max(1, rows - .4); g.beginPath(); g.rect(-W / 2, y - w * .42, W, w * .84); ink(g, IRON[1], 1.6, DARK); g.beginPath(); g.moveTo(-W / 2, y - w * .2); g.lineTo(W / 2, y - w * .2); g.strokeStyle = IRON[0]; g.lineWidth = w * .16; g.stroke(); for (let i = 0; i < n; i++) { g.beginPath(); g.arc(X(i), y, w * .3, 0, TAU); ink(g, IRON[0], 1.1, DARK); } }
}
/** Железная цепь отвесно, снизу вверх. @param {G} g @param {number} x @param {number} y0 @param {number} y1 @param {number} w */
export function links(g, x, y0, y1, w) {
  for (let y = y1, i = 0; y > y0; y -= w * 2.1, i++) for (const [lw, c] of /** @type {[number, string][]} */ ([[w * .95, DARK], [w * .56, IRON[1]], [w * .2, IRON[0]]])) { g.beginPath(); g.ellipse(x, y - w, i % 2 ? w * .3 : w * .82, w * 1.3, 0, 0, TAU); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); }
}
/** Веретено стоймя, остриё в нуле: full — сколько намотано, a — оборот. @param {G} g @param {number} s высота @param {number} full @param {number} a @param {string[]} c нить: свет, тело, тень */
export function spindle(g, s, full, a, c) {
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * .05, -s * .3, s * .025, -s); g.lineTo(-s * .025, -s); g.quadraticCurveTo(-s * .05, -s * .3, 0, 0); g.closePath(); ink(g, OAK[0], 1.6, DARK);
  g.beginPath(); g.ellipse(0, -s * .15, s * .17, s * .055, 0, 0, TAU); ink(g, OAK[1], 1.6, DARK); g.beginPath(); g.ellipse(0, -s * .175, s * .17, s * .05, 0, 0, TAU); ink(g, OAK[0], 1.2, DARK); for (let i = 0; i < 3; i++) { const b = a + i / 3 * TAU; g.beginPath(); g.arc(Math.cos(b) * s * .11, -s * .175 + Math.sin(b) * s * .03, s * .014, 0, TAU); g.fillStyle = OAK[2]; g.fill(); }
  if (full <= .02) return; const R = s * (.045 + .13 * full), h = s * (.24 + .1 * full), y0 = -s * .22 - h; const path = () => { g.beginPath(); g.moveTo(-s * .03, y0); g.bezierCurveTo(-R * 1.1, y0 + h * .2, -R * 1.1, y0 + h * .85, -s * .05, y0 + h); g.lineTo(s * .05, y0 + h); g.bezierCurveTo(R * 1.1, y0 + h * .85, R * 1.1, y0 + h * .2, s * .03, y0); g.closePath(); };
  path(); const l = g.createLinearGradient(-R, 0, R, 0); l.addColorStop(0, c[1]); l.addColorStop(.35, c[0]); l.addColorStop(1, c[2]); ink(g, l, 1.6, DARK); g.save(); path(); g.clip(); g.strokeStyle = c[2]; g.lineWidth = Math.max(.8, s * .012); for (let i = 0; i < 9; i++) { const y = y0 + h * ((i + (a / TAU) % 1) / 9); g.beginPath(); g.moveTo(-R, y + s * .03); g.quadraticCurveTo(0, y + s * .06, R, y - s * .03); g.stroke(); } g.restore();
}

// ── ПОРЯДОК ──

/** Посох герольда стоймя: пятка в нуле. @param {G} g @param {number} L @param {number} b */
export function rod(g, L, b) {
  g.beginPath(); g.roundRect(-b * .42, -L * .8, b * .84, L * .8 - b * .5, 2); const l = g.createLinearGradient(-b * .5, 0, b * .5, 0); l.addColorStop(0, OAK[0]); l.addColorStop(1, OAK[2]); ink(g, l, 1.7, DARK);
  g.beginPath(); g.roundRect(-b * .6, -b * 1.5, b * 1.2, b * 1.5, b * .3); ink(g, BRASS[1], 1.5, DARK); for (const y of [.36, .62, .79]) { g.beginPath(); g.roundRect(-b * .66, -L * y - b * .3, b * 1.32, b * .6, b * .2); ink(g, BRASS[1], 1.4, DARK); }
  // навершие: столб закона с прямой перекладиной и двумя равными чашами граней
  g.beginPath(); g.rect(-b * 2.3, -L * .84 - b * .35, b * 4.6, b * .7); ink(g, BRASS[1], 1.6, DARK); for (const m of [-1, 0, 1]) { const x = m * b * 1.9, y = -L * .84 - b * (m ? 1.15 : 1.9); poly(g, [[x, y - b * .95], [x + b * .72, y], [x, y + b * .95], [x - b * .72, y]], true); ink(g, m ? BRASS[1] : LAW[1], 1.5, DARK); poly(g, [[x, y - b * .8], [x + b * .1, y], [x - b * .55, y]], true); g.fillStyle = m ? BRASS[0] : LAW[0]; g.fill(); }
}
/** Судейский молоток: рукоять вдоль x от нуля, боёк в L, бьёт вниз (y > 0). @param {G} g @param {number} L @param {number} r */
export function gavel(g, L, r) {
  g.beginPath(); g.moveTo(-r * .2, -r * .24); g.quadraticCurveTo(L * .5, -r * .1, L, -r * .2); g.lineTo(L, r * .2); g.quadraticCurveTo(L * .5, r * .1, -r * .2, r * .24); g.quadraticCurveTo(-r * .55, 0, -r * .2, -r * .24); g.closePath(); ink(g, OAK[1], 1.7, DARK);
  const l = g.createLinearGradient(L - r * .7, 0, L + r * .7, 0); l.addColorStop(0, OAK[2]); l.addColorStop(.35, OAK[0]); l.addColorStop(1, OAK[2]); g.beginPath(); g.moveTo(L - r * .7, -r * 1.2); g.quadraticCurveTo(L - r * .5, 0, L - r * .7, r * 1.2); g.lineTo(L + r * .7, r * 1.2); g.quadraticCurveTo(L + r * .5, 0, L + r * .7, -r * 1.2); g.closePath(); ink(g, l, 1.9, DARK);
  for (const m of [-1, 1]) { g.beginPath(); g.roundRect(L - r * .8, m * r * 1.2 - r * .22, r * 1.6, r * .44, r * .16); ink(g, BRASS[1], 1.6, DARK); g.beginPath(); g.moveTo(L - r * .55, m * r * 1.2 - r * .08); g.lineTo(L + r * .1, m * r * 1.2 - r * .08); g.strokeStyle = BRASS[0]; g.lineWidth = r * .1; g.stroke(); }
}
/** Доска колодок: длинная, с двумя полукруглыми вырезами по нижней кромке (нуль), растёт вверх. @param {G} g @param {number} W @param {number} H @param {number} lit фиолетовый свет приговора в вырезах */
export function stocks(g, W, H, lit) {
  const body = () => { g.beginPath(); g.moveTo(-W / 2, 0); for (const x of [-.24, .24]) { g.lineTo(W * x - H * .3, 0); g.arc(W * x, 0, H * .3, Math.PI, TAU); } g.lineTo(W / 2, 0); g.lineTo(W / 2 - 2, -H); g.lineTo(-W / 2 + 2, -H); g.closePath(); };
  body(); const l = g.createLinearGradient(0, -H, 0, 0); l.addColorStop(0, OAK[0]); l.addColorStop(.3, OAK[1]); l.addColorStop(1, OAK[2]); ink(g, l, 2, DARK); g.save(); body(); g.clip(); g.strokeStyle = 'rgba(48, 26, 14, .6)'; g.lineWidth = 1.3; for (let i = 0; i < 4; i++) { const y = -H * (.18 + i * .22); g.beginPath(); g.moveTo(-W / 2, y); g.bezierCurveTo(-W * .2, y - H * .1, W * .15, y + H * .1, W / 2, y - H * .03); g.stroke(); } g.restore();
  if (lit > 0) for (const x of [-.24, .24]) { g.beginPath(); g.arc(W * x, 0, H * .3, Math.PI, TAU); g.strokeStyle = `rgba(240, 150, 226, ${lit})`; g.lineWidth = 2.6; g.stroke(); }
  for (const x of [-.44, 0, .44]) { g.beginPath(); g.rect(W * x - H * .11, -H - 1, H * .22, H); ink(g, IRON[1], 1.5, DARK); for (const y of [.2, .75]) { g.beginPath(); g.arc(W * x, -H * y, H * .055, 0, TAU); ink(g, IRON[0], 1, DARK); } }
}
/** Меч-потеря: клинок вдоль x, рукоять в нуле. @param {G} g @param {number} L @param {number} b */
export function blade(g, L, b) { poly(g, [[0, -b * .5], [L * .84, -b * .42], [L, 0], [L * .84, b * .42], [0, b * .5]], true); ink(g, '#e4eaf2', 1.5, DARK); poly(g, [[0, 0], [L * .95, 0], [L * .84, b * .42], [0, b * .5]], true); g.fillStyle = '#8d99ac'; g.fill(); g.beginPath(); g.roundRect(-b * .25, -b * 1.5, b * .6, b * 3, b * .2); ink(g, BRASS[1], 1.4, DARK); g.beginPath(); g.roundRect(-L * .24, -b * .34, L * .23, b * .68, b * .2); ink(g, '#5a3524', 1.4, DARK); }

// ── МИР ──

/** Коса из трёх прядей по дороге: way(u) → точка, loose — насколько распущена. Дальние пряди рисуются первыми. @param {G} g @param {(u: number) => P} way @param {number} q сколько заплетено @param {number} w толщина пряди @param {number} loose @param {number} turns @param {string[][]} c по прядям: свет, тело, тень */
export function braid(g, way, q, w, loose, turns, c) {
  if (q <= 0) return; const N = Math.max(8, Math.round(turns * 14)), n = Math.max(2, Math.ceil(N * q)), side = (/** @type {number} */ u) => { const [x0, y0] = way(Math.max(0, u - .01)), [x1, y1] = way(Math.min(1, u + .01)), d = Math.hypot(x1 - x0, y1 - y0) || 1; return [-(y1 - y0) / d, (x1 - x0) / d]; };
  g.lineCap = 'butt'; for (let i = 0; i < n; i++) { const u0 = i / N, u1 = Math.min(q, (i + 1.35) / N); /** @type {{z: number, k: number, a: P, b: P}[]} */ const seg = []; for (let k = 0; k < 3; k++) { const pt = (/** @type {number} */ u) => { const a = u * turns * TAU + k / 3 * TAU, [nx, ny] = side(u), [x, y] = way(u), r = w * (.72 + loose * 2.2) * Math.sin(a); return /** @type {P} */ ([x + nx * r, y + ny * r]); }; seg.push({ z: Math.sin((u0 * turns * TAU + k / 3 * TAU) * 2), k, a: pt(u0), b: pt(u1) }); } for (const s of seg.sort((a, b) => a.z - b.z)) { for (const [lw, col] of /** @type {[number, string][]} */ ([[w * 1.24, DARK], [w, c[s.k][1]], [w * .34, c[s.k][0]]])) { g.beginPath(); g.moveTo(...s.a); g.lineTo(...s.b); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); } } }
}
/** Белое перо: очин в нуле, вдоль x, bend — прогиб. @param {G} g @param {number} L @param {number} bend */
export function plume(g, L, bend) {
  const y = (/** @type {number} */ u) => -Math.sin(u * 2.6) * bend * L * .22, w = (/** @type {number} */ u) => L * .17 * Math.sin(clamp((u - .1) / .9) ** .7 * Math.PI) ** .8, U = [.1, .22, .36, .5, .64, .78, .9, 1];
  poly(g, [...U.map((u) => [u * L, y(u) - w(u) * .8]), ...U.slice().reverse().map((u) => [u * L, y(u) + w(u)])], true); g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = 'rgba(112, 128, 160, .85)'; g.lineWidth = 1; g.stroke();
  poly(g, [...U.map((u) => [u * L, y(u)]), ...U.slice().reverse().map((u) => [u * L, y(u) + w(u)])], true); g.fillStyle = '#d5deee'; g.fill(); poly(g, [0, .3, .6, .95].map((u) => [u * L, y(u)])); g.strokeStyle = '#8d9ab4'; g.lineWidth = 1.1; g.stroke();
}
/** След босой ступни, пальцами вдоль x: светлый, с подъёмом. @param {G} g @param {number} s @param {number} m левая или правая @param {string} rgb @param {number} al */
export function sole(g, s, m, rgb, al) {
  if (al <= 0) return; g.save(); g.scale(1, m); g.fillStyle = `rgba(${rgb}, ${al})`; g.beginPath(); g.moveTo(-s * .95, -s * .22); g.bezierCurveTo(-s * 1.2, s * .34, -s * .55, s * .38, -s * .3, s * .1); g.bezierCurveTo(s * .05, -s * .02, s * .1, s * .5, s * .5, s * .4); g.bezierCurveTo(s * .86, s * .24, s * .74, -s * .5, s * .3, -s * .5); g.bezierCurveTo(-s * .1, -s * .52, -s * .7, -s * .5, -s * .95, -s * .22); g.fill();
  for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(s * (.98 - i * .06 - (i ? 0 : .02)), s * (-.36 + i * .19), s * (.17 - i * .018), s * (.13 - i * .012), 0, 0, TAU); g.fill(); } g.restore();
}

// ── СУМЕРКИ ──

/** Семь звёзд ковша: ручка слева, чаша справа, в единицах высоты чаши; нуль — у стыка ручки и чаши. @type {P[]} */
export const DIPPER = [[-2.7, -.62], [-1.75, -.72], [-.9, -.28], [0, 0], [.18, 1], [1.62, 1.02], [1.72, -.08]];
/** Звезда о четырёх лучах. @param {G} g @param {number} x @param {number} y @param {number} r @param {string} [c] */
export function star(g, x, y, r, c = '#ffffff') { if (r <= .2) return; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, R = i % 2 ? r * .26 : r; g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); } g.closePath(); g.fillStyle = c; g.fill(); }
/** Сторожевой колокольчик: висит в нуле, r — радиус юбки, a — отклонение, b — где язычок. @param {G} g @param {number} r @param {number} a @param {number} b */
export function bell(g, r, a, b) {
  g.save(); g.rotate(a); g.beginPath(); g.arc(0, r * .3, r * .26, 0, TAU); g.strokeStyle = DARK; g.lineWidth = r * .3; g.stroke(); g.strokeStyle = BRASS[1]; g.lineWidth = r * .14; g.stroke();
  g.save(); g.translate(0, r * .8); g.rotate(b); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, r * 1.5); g.strokeStyle = DARK; g.lineWidth = r * .2; g.stroke(); g.beginPath(); g.arc(0, r * 1.62, r * .25, 0, TAU); ink(g, BRASS[2], 1.4, DARK); g.restore();
  const l = g.createLinearGradient(-r, 0, r, 0); l.addColorStop(0, BRASS[2]); l.addColorStop(.32, BRASS[0]); l.addColorStop(.55, BRASS[1]); l.addColorStop(1, BRASS[2]);
  g.beginPath(); g.moveTo(-r, r * 2); g.bezierCurveTo(-r * .62, r * 1.7, -r * .74, r * .55, 0, r * .52); g.bezierCurveTo(r * .74, r * .55, r * .62, r * 1.7, r, r * 2); g.quadraticCurveTo(0, r * 2.3, -r, r * 2); g.closePath(); ink(g, l, 1.7, DARK);
  g.beginPath(); g.moveTo(-r * .78, r * 1.72); g.quadraticCurveTo(0, r * 1.98, r * .78, r * 1.72); g.strokeStyle = BRASS[3]; g.lineWidth = 1.2; g.stroke(); star(g, 0, r * 1.22, r * .3, NIGHT[2]); g.restore();
}
/** Кручёный ночной шнур по точкам. @param {G} g @param {P[]} pts @param {number} w */
export function cord(g, pts, w) {
  g.lineCap = g.lineJoin = 'round'; for (const [lw, c] of /** @type {[number, string][]} */ ([[w + 2.6, NIGHT[3]], [w, NIGHT[1]]])) { poly(g, pts); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); }
  g.save(); g.lineCap = 'butt'; g.setLineDash([w * .9, w * 1.1]); poly(g, pts); g.strokeStyle = NIGHT[0]; g.lineWidth = w * .6; g.stroke(); g.restore();
}
/** Холмы, видные ночью как днём: всё в серебре. Рисуется в круге радиуса r. @param {G} g @param {number} r @param {number} seed */
export function nightView(g, r, seed) {
  g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip(); const l = g.createLinearGradient(0, -r, 0, r); l.addColorStop(0, '#3a4358'); l.addColorStop(1, '#9aa5ba'); g.fillStyle = l; g.fillRect(-r, -r, r * 2, r * 2);
  for (let i = 0; i < 5; i++) star(g, (same(seed + i) * 1.6 - .8) * r, (-.85 + same(seed * 2 + i) * .5) * r, r * .09, '#f3f6ff');
  for (const [y, c, k] of /** @type {[number, string, number][]} */ ([[.05, '#7e899f', 2.3], [.35, '#566177', 3.1], [.66, '#2c3446', 2.1]])) { g.beginPath(); g.moveTo(-r, r); for (let i = 0; i <= 14; i++) { const u = i / 14 * 2 - 1; g.lineTo(u * r, (y - .16 * Math.sin(u * k + seed + y * 9)) * r); } g.lineTo(r, r); g.closePath(); g.fillStyle = c; g.fill(); }
  g.restore(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.strokeStyle = '#e4ebfa'; g.lineWidth = Math.max(1.4, r * .09); g.stroke();
}

// ── ВОЛШЕБНИК ──

/** Знаки школы: ломаные в квадрате ±1. @type {P[][][]} */
const GLYPH = [[[[-.6, 1], [0, -1], [.6, 1]], [[-.36, .2], [.36, .2]]], [[[-.5, -1], [-.5, 1]], [[-.5, -.2], [.6, -1]], [[-.5, .1], [.6, 1]]], [[[0, -1], [0, 1]], [[-.6, -.4], [.6, .4]]], [[[-.6, -.8], [.6, -.8], [-.6, .8], [.6, .8]]], [[[0, 1], [0, 0], [-.6, -1]], [[0, 0], [.6, -1]]], [[[-.5, -.9], [.5, -.3], [-.5, .3], [.5, .9]]], [[[-.6, .7], [-.6, -.7], [.6, .7], [.6, -.7]]]];
/** Круг со знаками, лежит на листе: rx, ry — полуоси, a — поворот, q — сколько вычерчено. Половину можно рисовать отдельно. @param {G} g @param {number} rx @param {number} ry @param {number} a @param {number} q @param {string[]} c свет, тело @param {0 | 1 | -1} [half] 1 — ближняя, -1 — дальняя */
export function ring(g, rx, ry, a, q, c, half = 0) {
  if (q <= 0) return; const from = half < 0 ? Math.PI : 0, to = half ? from + Math.PI : TAU, end = Math.min(to, from + (to - from) * q); g.lineCap = 'round';
  for (const [k, lw, col] of /** @type {[number, number, string][]} */ ([[1, 4.6, c[1]], [1, 1.8, c[0]], [.78, 1.2, c[0]]])) { g.beginPath(); g.ellipse(0, 0, rx * k, ry * k, 0, from, end); g.strokeStyle = col; g.globalAlpha = lw > 4 ? .5 : 1; g.lineWidth = lw; g.stroke(); } g.globalAlpha = 1;
  const n = 14, s = rx * .075; for (let i = 0; i < n; i++) { const b = ((a + i / n * TAU) % TAU + TAU) % TAU; if (b < from || b > end) continue; at(g, Math.cos(b) * rx * .89, Math.sin(b) * ry * .89, 0, 1, Math.max(.35, ry / rx), () => { g.rotate(b + Math.PI / 2); for (const l of GLYPH[i % GLYPH.length]) { poly(g, l.map(([x, y]) => [x * s, y * s])); g.strokeStyle = c[0]; g.lineWidth = 1.5; g.stroke(); } }); }
}
/** Табурет о трёх ножках: ножки стоят в нуле. @param {G} g @param {number} s высота */
export function stool(g, s) {
  const leg = (/** @type {number} */ x0, /** @type {number} */ x1, /** @type {string} */ c) => { poly(g, [[x0 - s * .06, -s * .8], [x0 + s * .06, -s * .8], [x1 + s * .045, 0], [x1 - s * .045, 0]], true); ink(g, c, 1.7, DARK); };
  leg(0, s * .04, OAK[2]); g.beginPath(); g.rect(-s * .33, -s * .36, s * .66, s * .07); ink(g, OAK[2], 1.4, DARK); leg(-s * .3, -s * .42, OAK[1]); leg(s * .3, s * .42, OAK[1]);
  g.beginPath(); g.ellipse(0, -s * .78, s * .52, s * .15, 0, 0, Math.PI); g.lineTo(-s * .52, -s * .88); g.ellipse(0, -s * .88, s * .52, s * .15, 0, Math.PI, TAU); g.closePath(); ink(g, OAK[1], 1.7, DARK); g.beginPath(); g.ellipse(0, -s * .88, s * .52, s * .15, 0, 0, TAU); ink(g, OAK[0], 1.7, DARK); g.strokeStyle = 'rgba(84, 48, 27, .6)'; g.lineWidth = 1; for (const k of [.66, .34]) { g.beginPath(); g.ellipse(s * .03, -s * .88, s * .52 * k, s * .15 * k, 0, 0, TAU); g.stroke(); }
}
/** Латунный затвор: лепестки расходятся от середины по спирали. o — раскрыт (0–1), внутри рисует view. @param {G} g @param {number} R @param {number} o @param {(r: number) => void} view */
export function shutter(g, R, o, view) {
  g.beginPath(); g.arc(0, 0, R * 1.16, 0, TAU); ink(g, BRASS[2], 2.2, DARK); g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); if (o > .02) { g.save(); view(R); g.restore(); }
  const n = 8, r = R * o * .97, tw = o * 1.05; for (let i = 0; i < n; i++) { const a = i / n * TAU + tw, b = a + TAU / n, p0 = /** @type {P} */ ([Math.cos(a) * r, Math.sin(a) * r]), p1 = /** @type {P} */ ([Math.cos(b) * r, Math.sin(b) * r]), e = a - .55 + tw * .1; poly(g, [p0, p1, [Math.cos(b + .35) * R * 1.3, Math.sin(b + .35) * R * 1.3], [Math.cos(e) * R * 1.5, Math.sin(e) * R * 1.5]], true); const l = g.createLinearGradient(p0[0], p0[1], Math.cos(b) * R, Math.sin(b) * R); l.addColorStop(0, BRASS[0]); l.addColorStop(.3, BRASS[1]); l.addColorStop(1, BRASS[2]); ink(g, l, 1.5, BRASS[3]); }
  g.restore(); for (const [lw, c] of /** @type {[number, string][]} */ ([[R * .2, DARK], [R * .15, BRASS[1]], [R * .045, BRASS[0]]])) { g.beginPath(); g.arc(0, 0, R * 1.08, 0, TAU); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); } for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + tw * .6; g.beginPath(); g.arc(Math.cos(a) * R * 1.08, Math.sin(a) * R * 1.08, R * .022, 0, TAU); g.fillStyle = BRASS[3]; g.fill(); }
}
/** Стеклянная оболочка защиты вокруг плитки W×H; crack — трещины от точки (доли размера), wob — волна по стеклу. @param {G} g @param {number} W @param {number} H @param {number} lit @param {number} al @param {number} [wob] */
export function shell(g, W, H, lit, al, wob = 0) {
  if (al <= 0) return; g.save(); g.globalAlpha *= al; const n = 26, pts = /** @type {P[]} */ ([]), r = Math.min(W, H) * .2; for (const [cx, cy, a0] of [[W / 2 - r, -H / 2 + r, -Math.PI / 2], [W / 2 - r, H / 2 - r, 0], [-W / 2 + r, H / 2 - r, Math.PI / 2], [-W / 2 + r, -H / 2 + r, Math.PI]]) for (let i = 0; i <= n / 4; i++) { const a = a0 + i / (n / 4) * Math.PI / 2, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; pts.push([x + Math.sin(y * .09 + wob * 7) * wob * 5, y + Math.sin(x * .05 + wob * 5) * wob * 6]); }
  poly(g, pts, true); const l = g.createLinearGradient(-W / 2, -H / 2, W / 2, H / 2); l.addColorStop(0, `rgba(226, 244, 255, ${.4 + .4 * lit})`); l.addColorStop(.36, `rgba(132, 196, 255, ${.1 + .3 * lit})`); l.addColorStop(1, `rgba(76, 143, 224, ${.34 + .3 * lit})`); g.fillStyle = l; g.fill();
  g.lineJoin = 'round'; for (const [lw, c] of /** @type {[number, string][]} */ ([[4.6, WARD[3]], [2.6, WARD[1]], [1, WARD[0]]])) { g.strokeStyle = c; g.lineWidth = lw; g.stroke(); }
  g.beginPath(); g.moveTo(-W * .43, H * .12); g.quadraticCurveTo(-W * .45, -H * .36, -W * .26, -H * .38); g.strokeStyle = 'rgba(255, 255, 255, .85)'; g.lineWidth = 2.6; g.lineCap = 'round'; g.stroke(); g.restore();
}
/** Трещины по стеклу от точки: q — сколько пробежали. @param {G} g @param {number} x @param {number} y @param {number} L @param {number} q @param {string} c @param {number} [n] */
export function cracks(g, x, y, L, q, c, n = 7) {
  if (q <= 0) return; g.lineCap = g.lineJoin = 'round'; for (let i = 0; i < n; i++) { const a0 = i / n * TAU + same(i) * .6, l = L * (.55 + .5 * same(i + 9)), pts = /** @type {P[]} */ ([[x, y]]); let a = a0, d = 0; for (let j = 0; j < 4 && d < l * q; j++) { const s = Math.min(l / 4, l * q - d), p = pts[pts.length - 1]; a = a0 + (same(i * 7 + j) - .5) * 1.1; pts.push([p[0] + Math.cos(a) * s, p[1] + Math.sin(a) * s]); d += s; } poly(g, pts); g.strokeStyle = 'rgba(20, 34, 70, .5)'; g.lineWidth = 2.6; g.stroke(); g.strokeStyle = c; g.lineWidth = 1.2; g.stroke(); }
}
/** Картина памяти, W×H: вечер, дом и огонь. Справа голое сухое дерево, а в другой памяти оно в цвету. @param {number} W @param {number} H @param {boolean} other */
export function memory(W, H, other) {
  const c = document.createElement('canvas'), z = 2; c.width = W * z; c.height = H * z; const g = /** @type {G} */ (c.getContext('2d')); g.scale(z * W / 96, z * H / 66);
  const l = g.createLinearGradient(0, 0, 0, 44); l.addColorStop(0, '#41386e'); l.addColorStop(.6, '#c8688a'); l.addColorStop(1, '#f7b56f'); g.fillStyle = l; g.fillRect(0, 0, 96, 66); g.beginPath(); g.arc(54, 12, 6, 0, TAU); g.fillStyle = '#fff1c8'; g.fill(); g.beginPath(); g.moveTo(0, 40); g.quadraticCurveTo(24, 28, 50, 38); g.quadraticCurveTo(74, 30, 96, 40); g.lineTo(96, 66); g.lineTo(0, 66); g.fillStyle = '#4d6b52'; g.fill(); g.fillStyle = '#334a3f'; g.fillRect(0, 50, 96, 16);
  poly(g, [[6, 50], [6, 32], [18, 22], [30, 32], [30, 50]], true); ink(g, '#b97c55', 1, '#2a1c28'); poly(g, [[3, 33], [18, 19], [33, 33]], true); ink(g, '#7d3a40', 1, '#2a1c28'); g.fillStyle = '#ffd98a'; g.fillRect(14, 36, 8, 8);
  poly(g, [[34, 60], [37, 48], [40, 53], [42, 45], [46, 60]], true); ink(g, '#ffb545', .8, '#7a2c14');
  // дерево: ствол и сучья одни и те же
  const bark = other ? '#5a3a38' : '#2c222c'; g.lineCap = 'round'; for (const [x0, y0, x1, y1, X, Y, w] of [[73, 62, 71, 50, 73, 40, 5], [73, 44, 66, 38, 58, 33, 2.8], [73, 42, 76, 33, 74, 24, 2.8], [73, 46, 82, 42, 88, 32, 2.8], [65, 37, 62, 32, 63, 27, 1.6], [83, 39, 82, 33, 83, 27, 1.6]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, X, Y); g.strokeStyle = bark; g.lineWidth = w; g.stroke(); }
  if (other) { for (const [col, dx, dy, k] of /** @type {[string, number, number, number][]} */ ([['#7c2f5c', 0, 1.4, 1.08], ['#e77fae', 0, 0, 1], ['#ffc4dc', -1.4, -1.8, .62]])) for (const [x, y, r] of [[60, 33, 6.4], [65, 27.5, 6.6], [74, 25.5, 7.4], [83, 28, 6.8], [88, 34, 6], [76, 34, 7], [68, 35, 6]]) { g.beginPath(); g.arc(x + dx, y + dy, r * k, 0, TAU); g.fillStyle = col; g.fill(); } for (let i = 0; i < 16; i++) { g.beginPath(); g.ellipse(55 + same(i) * 36, 57 + same(i + 9) * 7, 1.3, .8, 0, 0, TAU); g.fillStyle = i % 3 ? '#f39cc0' : '#ffd9e8'; g.fill(); } }
  return c;
}
/** Кусочек мозаики-складушки: путь клетки i, j из n×m, с замочками. Нуль в её середине. @param {G} g @param {number} i @param {number} j @param {number} n @param {number} m @param {number} w @param {number} h */
export function piece(g, i, j, n, m, w, h) {
  const r = Math.min(w, h) * .2, knob = (/** @type {number} */ x0, /** @type {number} */ y0, /** @type {number} */ x1, /** @type {number} */ y1, /** @type {number} */ s) => { if (!s) { g.lineTo(x1, y1); return; } const dx = (x1 - x0), dy = (y1 - y0), L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = uy * s, ny = -ux * s, mx = (x0 + x1) / 2, my = (y0 + y1) / 2; g.lineTo(mx - ux * r * .6, my - uy * r * .6); g.bezierCurveTo(mx - ux * r * 1.5 + nx * r * 1.7, my - uy * r * 1.5 + ny * r * 1.7, mx + ux * r * 1.5 + nx * r * 1.7, my + uy * r * 1.5 + ny * r * 1.7, mx + ux * r * .6, my + uy * r * .6); g.lineTo(x1, y1); };
  const s = (/** @type {number} */ a, /** @type {number} */ b) => ((a + b) % 2 ? 1 : -1), W = w / 2, H = h / 2; g.beginPath(); g.moveTo(-W, -H); knob(-W, -H, W, -H, j ? -s(i, j) : 0); knob(W, -H, W, H, i < n - 1 ? s(i, j) : 0); knob(W, H, -W, H, j < m - 1 ? s(i, j + 1) : 0); knob(-W, H, -W, -H, i ? -s(i - 1, j) : 0); g.closePath();
}
/** Мастер сказал, что устояли все: рисовать, будто получилось, нельзя. @param {{opts?: any}} w */
export const stood = (w) => { const l = Object.values(w.opts?.saves || {}); return l.length > 0 && l.every((x) => x === 'ok'); };
export { at, clamp, ink, inn, mix, out, part, poly, TAU };
