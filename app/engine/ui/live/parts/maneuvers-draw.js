// ВЕЩИ ПРИЁМОВ И МАГИЧЕСКИХ ВЫСТРЕЛОВ (заход 3, порция 5.3): чем рисуют сцены maneuvers.js и броски maneuvers-rolls.js.
// Одинаковых значков у приёмов нет: каждый узнаётся по тому, что и как движется.

import { clamp, inn, mix, out, part, rnd } from '../kit.js';
import { at, ink, poly, TAU } from './bard-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */

export const DARK = '#17141f';
/** Солома: свет, тело, тень. */
export const HAY = ['#ffe9a6', '#dcb45a', '#94692a'];
export const HAYS = /** @type {import('../kit.js').Ramp} */ ([[.4, '#ffe9a6'], [.75, '#dcb45a'], [1, '#94692a']]);
/** Песок из-под ног. */
export const SAND = ['#f3dfb4', '#c9a26a', '#8a6a42'];
export const SANDS = /** @type {import('../kit.js').Ramp} */ ([[.4, '#f8e8c4'], [.75, '#d3ae78'], [1, '#8a6a42']]);

/**
 * Плащ на короткой палке: палка в нуле, лежит вдоль x, ткань висит вниз. blow — куда и насколько её отнесло (−1…1), t — волна.
 * @param {G} g @param {number} W @param {number} H @param {number} blow @param {number} t
 */
export function cape(g, W, H, blow, t) {
  const n = 12, m = 7, at0 = (/** @type {number} */ u, /** @type {number} */ v) => /** @type {P} */ ([(u - .5) * W * (1 + .16 * v) + blow * H * .9 * v ** 1.4 + Math.sin(u * 7 + t / 70 - v * 2) * 5 * v, H * v * (1 - .34 * Math.abs(blow)) + Math.sin(u * 9 - t / 60 + v * 3) * 7 * v + (v === 1 ? Math.sin(u * 23) * 3 : 0)]);
  const row = (/** @type {number} */ v) => Array.from({ length: n + 1 }, (_, i) => at0(i / n, v)), col = (/** @type {number} */ u) => Array.from({ length: m + 1 }, (_, j) => at0(u, j / m));
  poly(g, [...row(0), ...col(1), ...row(1).reverse(), ...col(0).reverse()], true); const l = g.createLinearGradient(-W / 2, 0, W / 2, H * .4); l.addColorStop(0, '#d8353f'); l.addColorStop(.55, '#b41f33'); l.addColorStop(1, '#7a1226'); ink(g, l, 2);
  // складки: тёмная впадина и светлый гребень рядом
  g.lineCap = 'round'; for (let i = 1; i < 6; i++) { const u = i / 6 + Math.sin(t / 130 + i) * .02; poly(g, col(u)); g.strokeStyle = 'rgba(74, 8, 24, .6)'; g.lineWidth = 3.4; g.stroke(); poly(g, col(u + .035)); g.strokeStyle = 'rgba(255, 150, 140, .55)'; g.lineWidth = 1.8; g.stroke(); }
  g.beginPath(); g.roundRect(-W * .56, -3.4, W * 1.12, 6.8, 3.4); ink(g, '#8a6238', 1.6);
}
/** Нога в сапоге, бьёт подошвой: подошва в нуле, стоит поперёк x, голень уходит назад на L. @param {G} g @param {number} s высота подошвы @param {number} L */
export function boot(g, s, L) {
  // штанина, голенище, стопа
  poly(g, [[-L, -s * .52], [-s * 1.5, -s * .42], [-s * 1.5, s * .36], [-L, s * .6]], true); ink(g, '#4d5568', 1.8); g.strokeStyle = 'rgba(214, 222, 238, .4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-L, -s * .3); g.lineTo(-s * 1.7, -s * .22); g.stroke();
  g.beginPath(); g.moveTo(-s * 1.75, -s * .5); g.lineTo(-s * .62, -s * .42); g.quadraticCurveTo(-s * .5, -s * .92, -s * .14, -s * .96); g.lineTo(-s * .1, s * .5); g.lineTo(-s * 1.75, s * .44); g.closePath(); const l = g.createLinearGradient(0, -s, 0, s * .5); l.addColorStop(0, '#a8703f'); l.addColorStop(.5, '#7a4a28'); l.addColorStop(1, '#4b2a17'); ink(g, l, 1.9);
  g.beginPath(); g.roundRect(-s * 1.9, -s * .58, s * .42, s * 1.12, 3); ink(g, '#c08a55', 1.7); g.beginPath(); g.rect(-s * 1.08, -s * .46, s * .2, s * .94); ink(g, '#3b2114', 1.2); g.beginPath(); g.rect(-s * 1.1, -s * .1, s * .26, s * .26); ink(g, '#e0b45a', 1.2);
  g.beginPath(); g.roundRect(-s * .18, -s * 1.02, s * .2, s * 1.56, 3); ink(g, '#2a1a12', 1.6); for (let i = 0; i < 5; i++) { g.fillStyle = '#c9b08c'; g.fillRect(-s * .02, -s * .86 + i * s * .3, s * .07, s * .1); }
}
/** Шест вдоль x от −L до 0: окован с конца. @param {G} g @param {number} L @param {number} b */
export function pole(g, L, b) {
  g.beginPath(); g.roundRect(-L, -b, L, b * 2, b * .8); ink(g, '#7d5430', 1.7); g.fillStyle = 'rgba(255, 226, 176, .5)'; g.fillRect(-L + 4, -b * .62, L - 8, b * .46);
  g.beginPath(); g.roundRect(-b * 7, -b * 1.3, b * 7.4, b * 2.6, b * .7); ink(g, '#8793a7', 1.6); g.fillStyle = '#e4eaf3'; g.fillRect(-b * 6.4, -b * .86, b * 6, b * .5); for (const x of [-6.2, -.9]) { g.beginPath(); g.arc(x * b, 0, b * .34, 0, TAU); g.fillStyle = DARK; g.fill(); }
}
/** Копьё, упёртое пяткой в лист: согнуто дугой под напором. a — остриё, b — пятка, bow — прогиб в точках. @param {G} g @param {P} a @param {P} b @param {number} bow @param {number} w */
export function pike(g, a, b, bow, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, pt = (/** @type {number} */ u) => /** @type {P} */ ([mix(a[0], b[0], u) + nx * bow * Math.sin(u * Math.PI), mix(a[1], b[1], u) + ny * bow * Math.sin(u * Math.PI)]), pts = Array.from({ length: 17 }, (_, i) => pt(.1 + i / 16 * .9));
  g.lineCap = 'round'; g.lineJoin = 'round'; for (const [k, c] of /** @type {[number, string][]} */ ([[1.5, DARK], [1, '#8a6238'], [.32, '#d9ab6c']])) { poly(g, pts); g.strokeStyle = c; g.lineWidth = w * k; g.stroke(); }
  const [x1, y1] = pt(.1); at(g, a[0], a[1], Math.atan2(a[1] - y1, a[0] - x1), 1, 1, () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(-w * 3.6, -w * 1.5); g.lineTo(-w * 4.6, 0); g.lineTo(-w * 3.6, w * 1.5); g.closePath(); ink(g, '#e6ecf4', 1.6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-w * 3.6, w * 1.5); g.lineTo(-w * 4.6, 0); g.closePath(); g.fillStyle = '#8793a7'; g.fill(); });
}
/** Соломина. @param {G} g @param {number} x @param {number} y @param {number} a @param {number} L @param {number} w @param {number} i */
export function straw(g, x, y, a, L, w, i) { const C = Math.cos(a) * L / 2, N = Math.sin(a) * L / 2; g.beginPath(); g.moveTo(x - C, y - N); g.quadraticCurveTo(x - N * .16, y + C * .16, x + C, y + N); g.strokeStyle = HAY[2]; g.lineWidth = w + 1.4; g.stroke(); g.strokeStyle = HAY[i % 2]; g.lineWidth = w; g.stroke(); }
/** Знамя: древко вверх от нуля на H, полотнище вправо. wave — время, furl 0 — развёрнуто, 1 — обвисло. @param {G} g @param {number} H @param {number} wave @param {number} furl @param {string[]} [c] */
export function banner(g, H, wave, furl, c = ['#c43a42', '#7a1226', '#f0c468']) {
  g.beginPath(); g.roundRect(-2.6, -H, 5.2, H, 2.4); ink(g, '#8a6238', 1.6); at(g, 0, -H, -Math.PI / 2, 1, 1, () => { g.beginPath(); g.moveTo(13, 0); g.lineTo(0, -5); g.lineTo(0, 5); g.closePath(); ink(g, '#eef3fa', 1.5); });
  const W = H * .72 * (1 - .62 * furl), h = H * .46, n = 12, F = (/** @type {number} */ u, /** @type {number} */ v) => /** @type {P} */ ([2 + u * W, -H * .97 + v * h * (1 - .1 * u) + Math.sin(u * 6.4 - wave / 80) * H * .055 * u + furl * u * u * H * .52]), top = Array.from({ length: n + 1 }, (_, i) => F(i / n, 0)), low = Array.from({ length: n + 1 }, (_, i) => F(i / n * (i === n ? 1 : 1), 1));
  poly(g, [...top, F(.82, .5), ...low.reverse()], true); const l = g.createLinearGradient(0, 0, W, 0); l.addColorStop(0, c[0]); l.addColorStop(.35, c[1]); l.addColorStop(.62, c[0]); l.addColorStop(1, c[1]); ink(g, l, 1.8);
  poly(g, Array.from({ length: n - 1 }, (_, i) => F(i / n, .14))); g.strokeStyle = c[2]; g.lineWidth = 2.2; g.stroke(); poly(g, Array.from({ length: n - 1 }, (_, i) => F(i / n, .86))); g.stroke();
}
/** Щепа древка: половина стрелы, что расходится и загибается, как стружка. Пятка в нуле, вдоль x на L; curl — насколько свернулась. @param {number} L @param {number} curl @param {number} m @param {number} [n] @returns {P[]} */
export const peel = (L, curl, m, n = 14) => { let x = 0, y = 0, a = 0; const p = [/** @type {P} */ ([0, 0])]; for (let i = 1; i <= n; i++) { a = m * curl * (i / n) ** 1.3 * 2.6; x += Math.cos(a) * L / n; y += Math.sin(a) * L / n; p.push([x, y]); } return p; };
/** Колючая плеть по точкам: стебель сужается, шипы в обе стороны. @param {G} g @param {P[]} p @param {number} w @param {number} [al] */
export function bramble(g, p, w, al = 1) {
  if (p.length < 3 || al <= 0) return; g.save(); g.globalAlpha *= al; const n = p.length - 1, dir = (/** @type {number} */ i) => Math.atan2(p[Math.min(n, i + 1)][1] - p[Math.max(0, i - 1)][1], p[Math.min(n, i + 1)][0] - p[Math.max(0, i - 1)][0]), th = (/** @type {number} */ i) => w * (1 - i / n) ** .6 * .5 + .9;
  for (let i = 2; i < n; i += 3) { const a = dir(i) + (i % 2 ? 1 : -1) * 1.25, [x, y] = p[i], h = th(i) * 2 + 3.4, b = th(i) * .9 + .6, c = dir(i); poly(g, [[x + Math.cos(c) * b, y + Math.sin(c) * b], [x + Math.cos(a) * h, y + Math.sin(a) * h], [x - Math.cos(c) * b, y - Math.sin(c) * b]], true); ink(g, '#e9dcae', 1.1, '#23301a'); }
  const s = (/** @type {number} */ m, k = 1) => p.map(([x, y], i) => { const a = dir(i), h = th(i) * m * k; return /** @type {P} */ ([x - Math.sin(a) * h, y + Math.cos(a) * h]); });
  poly(g, [...s(1), ...s(-1).reverse()], true); ink(g, '#5f8a3a', 1.5, '#23301a'); poly(g, s(-.35)); g.strokeStyle = '#b6da74'; g.lineWidth = Math.max(1, w * .16); g.lineCap = 'round'; g.stroke(); g.restore();
}
/** Перо ворона из сумрака вдоль x: стержень в нуле. @param {G} g @param {number} L @param {number} b */
export function pinion(g, L, b) {
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * .3, -b * 1.5, L, -b * .1); g.quadraticCurveTo(L * .72, b * .5, L * .5, b * .7); g.lineTo(L * .46, b * .36); g.quadraticCurveTo(L * .24, b * .95, 0, 0); g.closePath(); const l = g.createLinearGradient(0, -b, L * .3, b); l.addColorStop(0, '#9a86d8'); l.addColorStop(.5, '#5a4a92'); l.addColorStop(1, '#33285c'); ink(g, l, 1.2, '#1b1433'); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * .4, -b * .1, L * .94, -b * .1); g.strokeStyle = '#d8ccff'; g.lineWidth = 1.2; g.stroke();
}
/** Глаз из света: open — веки, look — куда смотрит (−1…1). @param {G} g @param {number} r @param {number} open @param {number} lx @param {number} ly */
export function eye(g, r, open, lx, ly) {
  const h = r * .62 * clamp(open); g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -h * 2, r, 0); g.quadraticCurveTo(0, h * 2, -r, 0); g.closePath(); ink(g, '#fdf4ff', 2.2, '#2a1c46');
  if (open > .12) { g.save(); g.clip(); g.beginPath(); g.arc(lx * r * .3, ly * r * .2, r * .44, 0, TAU); ink(g, '#8f6fe0', 1.6, '#2a1c46'); g.beginPath(); g.arc(lx * r * .34, ly * r * .22, r * .2, 0, TAU); g.fillStyle = '#1b1433'; g.fill(); g.restore(); }
  g.lineCap = 'round'; g.strokeStyle = '#2a1c46'; g.lineWidth = 2.4; for (let i = 0; i < 5; i++) { const u = i / 4 * 2 - 1, y = -h * (1 - u * u) - 1, d = open > .3 ? -1 : 1; g.beginPath(); g.moveTo(u * r * .7, y); g.lineTo(u * r * .92, y + d * r * .3); g.stroke(); }
}
/** Меч, у которого клинок потерял силу и повис: droop 0 — прямой, 1 — висит. Гарда в нуле, вдоль x на L. @param {G} g @param {number} L @param {number} b @param {number} droop */
export function limp(g, L, b, droop) {
  const n = 16; let x = 0, y = 0, a = 0; const mid = [/** @type {P} */ ([0, 0])]; for (let i = 1; i <= n; i++) { a = droop * out(i / n, 1.6) * 1.9; x += Math.cos(a) * L / n; y += Math.sin(a) * L / n; mid.push([x, y]); }
  const w = (/** @type {number} */ i) => b * (i > n - 3 ? (n - i) / 3 : 1), side = (/** @type {number} */ m) => mid.map(([px, py], i) => { const q = mid[Math.min(n, i + 1)], o = mid[Math.max(0, i - 1)], c = Math.atan2(q[1] - o[1], q[0] - o[0]); return /** @type {P} */ ([px - Math.sin(c) * w(i) * m, py + Math.cos(c) * w(i) * m]); });
  poly(g, [...side(-1), ...side(1).reverse()], true); const k = clamp(droop); ink(g, k > .5 ? '#b9adc6' : '#eef3fa', 1.5); poly(g, [...mid, ...side(1).reverse()], true); g.fillStyle = k > .5 ? '#7b668f' : '#8f9bb0'; g.fill();
  g.beginPath(); g.roundRect(-b * 4.4, -b * .55, b * 4.4, b * 1.1, 2); ink(g, '#5d3b26', 1.4); g.beginPath(); g.roundRect(-b * .5, -b * 2.6, b * 1.1, b * 5.2, 2); ink(g, '#d9a94e', 1.4); g.beginPath(); g.arc(-b * 4.9, 0, b * .85, 0, TAU); ink(g, '#d9a94e', 1.4);
}
export { at, clamp, ink, inn, mix, out, part, poly, rnd, TAU };
