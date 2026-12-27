// ВЕЩИ ВОИНА (заход 3, порция 5.2): чем рисуют сцены fighter.js и броски fighter-rolls.js.
//
// ТРИ РАЗНЫХ ВЕЩЕСТВА, их нельзя спутать:
//  эхо — серая копия самой вещи листа: ни цвета, ни блеска; она сложена из праха и в прах же рассыпается;
//  пси воина — сила без цвета огня и дыма: прозрачные гранёные пластины сине-фиолетового стекла, у них есть толщина и край;
//  руны великанов — камень с вырубленной бороздой, в борозде раскалённое золото.

import { clamp, inn, mix, out, part, rnd } from '../kit.js';
import { shot } from '../shot.js';
import { at, ink, poly, TAU } from './bard-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {{x?: number, y?: number, r?: number, sx?: number, sy?: number}} Pose */

export const DARK = '#17141f';
/** Прах эха: свет, тело, тень. */
export const ASH = ['#f0f3f7', '#a7b1bf', '#566070'];
export const ASHES = /** @type {import('../kit.js').Ramp} */ ([[.3, '#f0f3f7'], [.7, '#a7b1bf'], [1, '#566070']]);
/** Сила пси-воина: блик, стекло, глубина, край. */
export const WILL = ['#f1efff', '#a79bff', '#5b49d6', '#1f1852'];
export const WILLS = /** @type {import('../kit.js').Ramp} */ ([[.3, '#ffffff'], [.65, '#b9aeff'], [1, '#5b49d6']]);
/** Камень великанов: свет, тело, тень, край; потом накал борозды. */
export const ROCK = ['#b9ad9b', '#7d7264', '#4b433b', '#211c1a'];
export const GLOW = ['#fff7dc', '#ffcf6e', '#f08a2c', '#8c3414'];

// ── ЭХО ──

/** Снимок плитки в двух видах: как есть и серый. Значки ложатся на снимок мигом позже, поэтому серый первые мгновения переделывают. @param {HTMLElement} el */
export function twin(el) {
  const s = shot(el); if (!s) return null;
  const c = document.createElement('canvas'), g = /** @type {G} */ (c.getContext('2d')); c.width = s.canvas.width; c.height = s.canvas.height; let made = 0;
  const wash = () => {
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height); g.drawImage(s.canvas, 0, 0);
    g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'screen'; g.fillStyle = '#4a535f'; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(s.canvas, 0, 0);
  };
  wash();
  return { own: s.canvas, get ash() { if (made < 3) { made++; wash(); } return c; } };
}
/** @typedef {NonNullable<ReturnType<typeof twin>>} Twin */
/** Положить снимок на лист. @param {G} g @param {CanvasImageSource} img @param {Tile} p @param {Pose} q @param {number} [a] */
export function lay(g, img, p, q, a = 1) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(p.x + (q.x || 0), p.y + (q.y || 0)); g.rotate((q.r || 0) * Math.PI / 180); g.scale(q.sx ?? 1, q.sy ?? q.sx ?? 1); g.drawImage(img, -p.w / 2, -p.h / 2, p.w, p.h); g.restore();
}
/**
 * Рассыпать снимок в прах: f(u, v, s) говорит, насколько ушла крупинка (0 — на месте, 1 — её нет) и куда её снесло.
 * @param {G} g @param {HTMLCanvasElement} img @param {Tile} p @param {Pose} q @param {(u: number, v: number, s: number) => {q: number, x: number, y: number}} f @param {number} [a] @param {number} [n] крупинок в ряду
 */
export function crumble(g, img, p, q, f, a = 1, n = 22) {
  const m = Math.max(5, Math.round(n * p.h / p.w)), W = p.w / n, H = p.h / m, sw = img.width / n, sh = img.height / m;
  g.save(); g.translate(p.x + (q.x || 0), p.y + (q.y || 0)); g.rotate((q.r || 0) * Math.PI / 180); g.scale(q.sx ?? 1, q.sy ?? q.sx ?? 1); g.translate(-p.w / 2, -p.h / 2); const base = g.globalAlpha * a;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const s = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453, z = s - Math.floor(s), o = f((i + .5) / n, (j + .5) / m, z); if (o.q >= 1) continue;
    const k = o.q <= 0 ? 1 : mix(.92, .3, o.q); g.globalAlpha = base * (o.q <= 0 ? 1 : 1 - inn(o.q, 1.6));
    g.drawImage(img, i * sw, j * sh, sw, sh, i * W + o.x + W * (1 - k) / 2, j * H + o.y + H * (1 - k) / 2, W * k + (o.q <= 0 ? .4 : 0), H * k + (o.q <= 0 ? .4 : 0));
  }
  g.restore();
}

// ── ПСИ ──

/** Пластина силы: шестиугольное стекло с толщиной. Нуль в середине. @param {G} g @param {number} r @param {number} a поворот @param {number} [lit] вспыхнул край @param {number} [al] */
export function facet(g, r, a, lit = 0, al = 1) {
  if (al <= 0 || r <= 0) return; const v = (/** @type {number} */ R, dx = 0, dy = 0) => Array.from({ length: 6 }, (_, i) => /** @type {P} */ ([Math.cos(a + i / 6 * TAU) * R + dx, Math.sin(a + i / 6 * TAU) * R + dy]));
  g.save(); g.globalAlpha *= al; const l = g.createLinearGradient(-r, -r, r, r); l.addColorStop(0, `rgba(214, 208, 255, ${.34 + .4 * lit})`); l.addColorStop(.5, `rgba(128, 112, 240, ${.2 + .3 * lit})`); l.addColorStop(1, `rgba(74, 58, 190, ${.4 + .3 * lit})`);
  poly(g, v(r, r * .05, r * .09), true); g.fillStyle = 'rgba(31, 24, 82, .75)'; g.fill(); poly(g, v(r), true); g.fillStyle = l; g.fill();
  g.lineJoin = 'round'; g.strokeStyle = WILL[3]; g.lineWidth = Math.max(1.6, r * .1); g.stroke(); g.strokeStyle = lit > .5 ? '#ffffff' : WILL[1]; g.lineWidth = Math.max(1, r * .05) * (1 + lit); g.stroke();
  g.beginPath(); const w = v(r * .8); g.moveTo(...w[3]); g.lineTo(...w[4]); g.lineTo(...w[5]); g.strokeStyle = 'rgba(255, 255, 255, .6)'; g.lineWidth = Math.max(1, r * .06); g.lineCap = 'round'; g.stroke(); g.restore();
}
/** Кость силы: гранёная, из того же стекла. @param {G} g @param {number} r @param {number} [al] */
export function gem(g, r, al = 1) {
  const v = (/** @type {number} */ i, /** @type {number} */ R) => /** @type {P} */ ([Math.cos(i / 8 * TAU + .39) * R, Math.sin(i / 8 * TAU + .39) * R]); g.save(); g.globalAlpha *= al;
  poly(g, Array.from({ length: 8 }, (_, i) => v(i, r)), true); ink(g, WILL[2], 2.2, WILL[3]); for (let i = 0; i < 8; i++) { poly(g, [v(i, r), v(i + 1, r), v(i + 1, r * .52), v(i, r * .52)], true); ink(g, ['#7c6bea', '#5b49d6', '#4636ae', '#5b49d6', '#8f80f2', '#c9c1ff', '#f1efff', '#b0a5ff'][i], .8, WILL[3]); }
  poly(g, Array.from({ length: 8 }, (_, i) => v(i, r * .52)), true); ink(g, WILL[1], 1, WILL[3]); poly(g, [v(4, r * .44), v(5, r * .44), v(6, r * .44), v(7, r * .3)], true); g.fillStyle = 'rgba(255, 255, 255, .8)'; g.fill(); g.restore();
}
/** Стоячая плита силы: высокий прямоугольник со срезанными углами. Низ в нуле. @param {G} g @param {number} W @param {number} H @param {number} [lit] @param {number} [al] */
export function wall(g, W, H, lit = 0, al = 1) {
  if (al <= 0 || H <= 2) return; const c = Math.min(W * .2, H * .3), pts = (/** @type {number} */ d) => /** @type {P[]} */ ([[-W / 2 + d, 0], [-W / 2 + d, -H + c], [-W / 2 + c, -H + d], [W / 2 - c, -H + d], [W / 2 - d, -H + c], [W / 2 - d, 0]]);
  g.save(); g.globalAlpha *= al; const l = g.createLinearGradient(-W / 2, -H, W / 2, 0); l.addColorStop(0, `rgba(226, 221, 255, ${.36 + .4 * lit})`); l.addColorStop(.4, `rgba(140, 124, 245, ${.16 + .34 * lit})`); l.addColorStop(1, `rgba(70, 54, 186, ${.34 + .26 * lit})`);
  poly(g, pts(0), true); g.fillStyle = l; g.fill(); g.lineJoin = 'round'; g.strokeStyle = WILL[3]; g.lineWidth = 3; g.stroke(); g.strokeStyle = lit > .4 ? '#ffffff' : WILL[1]; g.lineWidth = 1.5 + lit; g.stroke();
  g.beginPath(); g.moveTo(-W * .3, -H * .12); g.lineTo(-W * .05, -H * .88); g.moveTo(-W * .16, -H * .12); g.lineTo(W * .04, -H * .7); g.strokeStyle = 'rgba(255, 255, 255, .38)'; g.lineWidth = 2; g.lineCap = 'round'; g.stroke(); g.restore();
}

// ── РУНЫ ──

/** Знаки: ломаные в квадрате ±1. @type {Record<string, P[][]>} */
const SIGN = {
  giant: [[[-.55, .95], [-.55, -.95]], [[.55, .95], [.55, -.95]], [[-.55, -.5], [.55, .1]], [[-.55, .1], [.55, -.5]]],
  ward: [[[0, 1], [0, -1]], [[-.62, -.72], [0, -.1], [.62, -.72]], [[-.62, .5], [0, 1], [.62, .5]]],
  fire: [[[-.1, -1], [-.1, 1]], [[-.1, -.2], [.62, -.85]], [[-.1, .55], [.62, -.1]]],
  storm: [[[.45, -1], [-.45, -.05], [.45, -.05], [-.35, 1]]],
};
/** Борозда руны: q — сколько её прорублено, hot — накал. Нуль в середине, r — половина роста. @param {G} g @param {keyof typeof SIGN | string} id @param {number} r @param {number} q @param {number} hot @param {number} [al] */
export function groove(g, id, r, q, hot, al = 1) {
  if (q <= 0 || al <= 0) return; const list = SIGN[id], n = list.length; g.save(); g.globalAlpha *= al; g.lineCap = g.lineJoin = 'round';
  const path = () => { g.beginPath(); list.forEach((l, i) => { let left = clamp(q * n - i) * l.slice(1).reduce((s, p, j) => s + Math.hypot(p[0] - l[j][0], p[1] - l[j][1]), 0); if (left <= 0) return; g.moveTo(l[0][0] * r, l[0][1] * r); for (let j = 1; j < l.length && left > 0; j++) { const [a, b] = [l[j - 1], l[j]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), z = Math.min(1, left / d); g.lineTo(mix(a[0], b[0], z) * r, mix(a[1], b[1], z) * r); left -= d; } }); };
  path(); for (const [w, c, a] of /** @type {[number, string, number][]} */ ([[.62, '#f08a2c', .34 * hot], [.36, ROCK[3], 1], [.24, hot > .5 ? GLOW[2] : '#6a4a2c', 1], [.12, hot > .5 ? GLOW[0] : '#a5793f', 1]])) { g.globalAlpha = al * a; g.strokeStyle = c; g.lineWidth = r * w; g.stroke(); }
  g.restore();
}
/** Каменная плита неправильной формы, половинный размер W×H. @param {G} g @param {number} W @param {number} H @param {number} seed */
export function slab(g, W, H, seed) {
  const n = 9, h = (/** @type {number} */ i) => { const v = Math.sin((i + seed * 7.3) * 91.7) * 4375.5; return v - Math.floor(v); };
  const pts = Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * TAU, c = Math.cos(a), s = Math.sin(a), k = .5, z = .86 + .2 * h(i); return /** @type {P} */ ([Math.sign(c) * Math.abs(c) ** k * W * z, Math.sign(s) * Math.abs(s) ** k * H * z]); });
  poly(g, pts, true); const l = g.createLinearGradient(-W * .4, -H, W * .4, H); l.addColorStop(0, ROCK[0]); l.addColorStop(.38, ROCK[1]); l.addColorStop(1, ROCK[2]); ink(g, l, 2, ROCK[3]);
  g.lineCap = 'round'; g.beginPath(); g.moveTo(-W * .7, -H * .1 + H * .4 * h(20)); g.lineTo(-W * .2, H * .1); g.lineTo(-W * .05, H * .55); g.moveTo(W * .25, -H * .7); g.lineTo(W * .4, -H * .1); g.strokeStyle = 'rgba(33, 28, 26, .6)'; g.lineWidth = 1.4; g.stroke();
  g.beginPath(); g.moveTo(...pts[5]); g.lineTo(...pts[6]); g.lineTo(...pts[7]); g.strokeStyle = 'rgba(255, 244, 224, .5)'; g.lineWidth = 1.6; g.stroke();
}
/** Цепь из звеньев по точкам; heat — раскалена. @param {G} g @param {P[]} pts @param {number} w @param {number} heat */
export function chain(g, pts, w, heat) {
  let d = 0, next = 0, i = 0; const step = w * 1.5;
  for (let j = 1; j < pts.length; j++) { const [ax, ay] = pts[j - 1], [bx, by] = pts[j], L = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
    while (next <= d + L && L > 0) { const z = (next - d) / L; at(g, mix(ax, bx, z), mix(ay, by, z), a, 1, 1, () => { const flat = i % 2, h = flat ? w * .28 : w * .62; for (const [lw, c] of /** @type {[number, string][]} */ ([[w * .52, '#2a0f0a'], [w * .32, heat > .6 ? '#ff9a3a' : heat > .25 ? '#c2471c' : '#5a4038'], [w * .12, heat > .5 ? '#fff2c0' : '#e08a4a']])) { g.beginPath(); g.ellipse(0, 0, w * .98, h, 0, 0, TAU); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); } }); i++; next += step; } d += L; }
}

// ── ОРУЖИЕ И СБРУЯ ──

/** Копьё всадника вдоль x: остриё в нуле, древко назад, у пятки чашка; flag — трепет флажка. @param {G} g @param {number} L @param {number} b @param {number} t @param {string} [col] */
export function lance(g, L, b, t, col = '#b3303f') {
  g.beginPath(); g.moveTo(-b * 3.4, -b * .55); g.lineTo(-L * .7, -b * 1.15); g.lineTo(-L * .7, b * 1.15); g.lineTo(-b * 3.4, b * .55); g.closePath(); ink(g, '#e9ddc6', 1.7); g.fillStyle = col; for (let i = 0; i < 6; i++) { const x0 = -L * .7 + (L * .7 - b * 3.4) * i / 6, x1 = x0 + (L * .7) / 13; poly(g, [[x0, -b * 1.05 + i * b * .09], [x1, -b * 1.02 + i * b * .09], [x1 + b * 1.6, b * 1 - i * b * .09], [x0 + b * 1.6, b * 1.03 - i * b * .09]], true); g.fill(); }
  g.beginPath(); g.moveTo(-L * .7, -b * 2.5); g.quadraticCurveTo(-L * .7 + b * 2.6, 0, -L * .7, b * 2.5); g.quadraticCurveTo(-L * .7 - b * .8, 0, -L * .7, -b * 2.5); g.closePath(); ink(g, '#c9a25a', 1.7); g.beginPath(); g.roundRect(-L, -b * .8, L * .3 - b * .4, b * 1.6, b * .4); ink(g, '#7a4a2c', 1.6);
  g.beginPath(); g.moveTo(0, 0); g.lineTo(-b * 3.8, -b * 1.05); g.lineTo(-b * 3.2, 0); g.lineTo(-b * 3.8, b * 1.05); g.closePath(); ink(g, '#e6ecf4', 1.6);
  const F = (/** @type {number} */ u, /** @type {number} */ s) => /** @type {P} */ ([-b * 5 - u * b * 9, b * .5 + s * b * 3 * (1 - u * .15) + Math.sin(u * 5 - t / 55) * b * .9 * u]), n = 8; poly(g, [...Array.from({ length: n + 1 }, (_, i) => F(i / n, .1)), F(.72, .55), ...Array.from({ length: n + 1 }, (_, i) => F(1 - i / n, 1))], true); ink(g, col, 1.6);
}
/** Круглый деревянный щит с умбоном, вид спереди. @param {G} g @param {number} r @param {number} a */
export function buckler(g, r, a) {
  g.save(); g.rotate(a); g.beginPath(); g.arc(0, 0, r, 0, TAU); const l = g.createRadialGradient(-r * .3, -r * .4, r * .1, 0, 0, r); l.addColorStop(0, '#c58b52'); l.addColorStop(1, '#6e4424'); ink(g, l, 2); g.save(); g.clip(); g.strokeStyle = 'rgba(48, 26, 12, .7)'; g.lineWidth = 1.6; for (const x of [-.6, -.2, .2, .6]) { g.beginPath(); g.moveTo(x * r, -r); g.lineTo(x * r, r); g.stroke(); } g.restore();
  for (const [w, c] of /** @type {[number, string][]} */ ([[r * .2, DARK], [r * .14, '#8f9bb0'], [r * .04, '#e8eef6']])) { g.beginPath(); g.arc(0, 0, r * .92, 0, TAU); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } for (let i = 0; i < 8; i++) { const b = i / 8 * TAU; g.beginPath(); g.arc(Math.cos(b) * r * .92, Math.sin(b) * r * .92, r * .05, 0, TAU); ink(g, '#dfe6ef', 1); }
  g.beginPath(); g.arc(0, 0, r * .28, 0, TAU); const b = g.createRadialGradient(-r * .1, -r * .12, 0, 0, 0, r * .3); b.addColorStop(0, '#f4f8fc'); b.addColorStop(1, '#6c778b'); ink(g, b, 1.8); g.restore();
}
/** Булава вдоль x: рукоять от нуля, било в L. @param {G} g @param {number} L @param {number} r */
export function mace(g, L, r) {
  g.beginPath(); g.roundRect(-L * .16, -r * .17, L, r * .34, r * .12); ink(g, '#6e4a2c', 1.6); g.beginPath(); g.roundRect(-L * .16, -r * .24, L * .26, r * .48, r * .16); ink(g, '#3b2a22', 1.4);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .2, C = Math.cos(a), S = Math.sin(a); g.beginPath(); g.moveTo(L + C * r * .62 - S * r * .24, S * r * .62 + C * r * .24); g.lineTo(L + C * r * 1.25, S * r * 1.25); g.lineTo(L + C * r * .62 + S * r * .24, S * r * .62 - C * r * .24); g.closePath(); ink(g, '#dbe2ec', 1.4); }
  g.beginPath(); g.arc(L, 0, r * .74, 0, TAU); const l = g.createRadialGradient(L - r * .25, -r * .3, r * .05, L, 0, r * .8); l.addColorStop(0, '#eef3fa'); l.addColorStop(1, '#5d6879'); ink(g, l, 1.8);
}
/** Катана вдоль x: гарда в нуле, остриё в L, лезвие слегка изогнуто. @param {G} g @param {number} L @param {number} b */
export function katana(g, L, b) {
  const top = (/** @type {number} */ u) => /** @type {P} */ ([L * u, -Math.sin(u * 1.5) * L * .035 - b * (u > .93 ? (1 - u) / .07 : 1)]), low = (/** @type {number} */ u) => /** @type {P} */ ([L * u, -Math.sin(u * 1.5) * L * .035 + b * .7 * (u > .9 ? (1 - u) / .1 : 1)]), U = [0, .2, .4, .6, .8, .93, 1];
  poly(g, [...U.map(top), ...U.slice().reverse().map(low)], true); ink(g, '#eef3fa', 1.5); poly(g, [...U.map((u) => { const [x, y] = top(u); return /** @type {P} */ ([x, y + b * .62]); }), ...U.slice().reverse().map(top)], true); g.fillStyle = '#7d889c'; g.fill();
  g.beginPath(); g.ellipse(0, 0, b * .5, b * 2.1, 0, 0, TAU); ink(g, '#c9a25a', 1.4); g.beginPath(); g.roundRect(-L * .3, -b * .75, L * .3, b * 1.5, b * .5); ink(g, '#2a2230', 1.4); g.strokeStyle = '#b3303f'; g.lineWidth = b * .34; for (let i = 0; i < 6; i++) { const x = -L * .27 + i * L * .045; g.beginPath(); g.moveTo(x, -b * .6); g.lineTo(x + L * .035, b * .6); g.stroke(); }
}
/** Подкова-отпечаток: открытой стороной назад по оси x. @param {G} g @param {number} s */
export function hoof(g, s) { g.lineCap = 'round'; for (const [w, c] of /** @type {[number, string][]} */ ([[.62, 'rgba(20, 14, 12, .5)'], [.34, 'rgba(226, 205, 168, .85)']])) { g.beginPath(); g.arc(0, 0, s, -2.3, 2.3); g.strokeStyle = c; g.lineWidth = s * w; g.stroke(); } }
/** Меловая черта: рваная, с крошкой. @param {G} g @param {P[]} pts @param {number} w @param {number} al @param {boolean} [shut] */
export function chalk(g, pts, w, al, shut = false) { if (al <= 0 || pts.length < 2) return; g.save(); g.globalAlpha *= al; g.lineCap = g.lineJoin = 'round'; poly(g, pts, shut); g.strokeStyle = 'rgba(246, 242, 232, .92)'; g.lineWidth = w; g.stroke(); g.setLineDash([w * .4, w * 2.3, w * .9, w * 3.1]); g.strokeStyle = 'rgba(120, 112, 104, .7)'; g.lineWidth = w * .5; g.stroke(); g.restore(); }
/** Лента ткани по точкам: плоская, шириной w, с кромкой и косыми складками. @param {G} g @param {P[]} pts @param {number} w @param {string[]} c тело, тень, свет */
export function cloth(g, pts, w, c) {
  if (pts.length < 2) return; const side = (/** @type {number} */ m) => pts.map((p, i) => { const q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)], a = Math.atan2(q[1] - o[1], q[0] - o[0]); return /** @type {P} */ ([p[0] - Math.sin(a) * w * m, p[1] + Math.cos(a) * w * m]); }), top = side(-.5), low = side(.5);
  g.save(); poly(g, [...top, ...low.slice().reverse()], true); ink(g, c[0], 1.8, DARK); g.save(); g.clip(); g.lineCap = 'round';
  for (let i = 1; i < pts.length; i += 3) { g.beginPath(); g.moveTo(...top[i]); const e = low[Math.min(pts.length - 1, i + 1)]; g.quadraticCurveTo(pts[i][0] + 2, pts[i][1], e[0], e[1]); g.strokeStyle = c[1]; g.lineWidth = w * .2; g.stroke(); }
  g.restore(); poly(g, side(-.34)); g.strokeStyle = c[2]; g.lineWidth = Math.max(1, w * .08); g.stroke(); poly(g, side(.36)); g.strokeStyle = c[1]; g.lineWidth = w * .14; g.stroke(); g.restore();
}
/** Двадцатигранник плашмя с числом. @param {G} g @param {number} r @param {number} a @param {string} n @param {string[]} c свет, тело, тень, число */
export function d20(g, r, a, n, c) {
  g.save(); g.rotate(a); const v = (/** @type {number} */ i, /** @type {number} */ R) => /** @type {P} */ ([Math.cos(i / 6 * TAU - Math.PI / 2) * R, Math.sin(i / 6 * TAU - Math.PI / 2) * R]), O = Array.from({ length: 6 }, (_, i) => v(i, r)), T = [0, 2, 4].map((i) => v(i, r * .6));
  poly(g, O, true); ink(g, c[1], 2); T.forEach((p, i) => { const q = T[(i + 1) % 3], o = O[(i * 2 + 1) % 6]; poly(g, [p, q, o], true); g.fillStyle = i === 2 ? c[0] : c[2]; g.fill(); }); g.beginPath(); T.forEach((p, i) => { g.moveTo(...p); g.lineTo(...O[i * 2]); g.moveTo(...p); g.lineTo(...O[(i * 2 + 1) % 6]); g.moveTo(...p); g.lineTo(...O[(i * 2 + 5) % 6]); }); g.strokeStyle = DARK; g.lineWidth = 1.2; g.stroke(); poly(g, T, true); ink(g, c[1], 1.4);
  g.rotate(-a * .4); g.fillStyle = c[3]; g.font = `700 ${Math.round(r * .62)}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 0, r * .04); g.restore();
}
/** Стрела вдоль x: остриё в нуле. @param {G} g @param {number} L @param {number} b @param {string[]} [c] древко, остриё, перья */
export function arrow(g, L, b, c = ['#e9d9b4', '#dff6ff', '#5aa6d8', '#2f6f9e']) {
  g.beginPath(); g.rect(-L, -b * .32, L - b * 2, b * .64); ink(g, c[0], 1.3); g.beginPath(); g.moveTo(0, 0); g.lineTo(-b * 3.8, -b * 1.35); g.lineTo(-b * 2.7, 0); g.lineTo(-b * 3.8, b * 1.35); g.closePath(); ink(g, c[1], 1.4);
  for (const e of [-1, 1]) { g.beginPath(); g.moveTo(-L + b * 5.4, e * b * .3); g.lineTo(-L + b * 3.6, e * b * 1.9); g.lineTo(-L - b * 1.4, e * b * 1.9); g.lineTo(-L, e * b * .3); g.closePath(); ink(g, e < 0 ? c[2] : c[3], 1.2); }
}
/** Откуда бить, чтобы начало было за краем листа: сколько пройти вдоль направления a до точки x, y. @param {number} x @param {number} y @param {number} a @param {number} L длина вещи */
export const reach = (x, y, a, L) => Math.min(Math.sin(a) > .05 ? (y + L + 40) / Math.sin(a) : 1e9, Math.abs(Math.cos(a)) > .05 && Math.cos(a) > 0 ? (x + L + 40) / Math.cos(a) : 1e9);
/** Пружина: 0 → 1 с перехлёстом. @param {number} q */
export const spring = (q) => (q <= 0 ? 0 : q >= 1 ? 1 : 1 - Math.exp(-5.5 * q) * Math.cos(q * 9));
/** Возвращается сам: рывок в миг T и затухание. @param {number} t @param {number} T @param {number} [tau] @param {number} [w] */
export const jolt = (t, T, tau = 90, w = 26) => (t < T ? 0 : Math.exp(-(t - T) / tau) * Math.cos((t - T) / w));
export { at, clamp, ink, inn, mix, out, part, poly, rnd, TAU };
