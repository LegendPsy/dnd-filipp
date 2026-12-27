// Рисунки последней трети заклинаний второго круга (заход 2, порция 3.15): каменные губы, стрелы в земле, клеймо, засов, кольцо,
// верёвка со светлым люком, молот из света. Сцены: spells2c.js, броски: spells2c-rolls.js.

import { clamp, mix, part } from '../kit.js';
import { DARK, TAU, at, hash, ink, poly } from './druid-draw.js';
import { line } from './spells2a-draw.js';
import { limb } from '../../roll-fx/draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */

/** Переход цвета сверху вниз (или вдоль). @param {G} g @param {number} x0 @param {number} y0 @param {number} x1 @param {number} y1 @param {string[]} c */
export const wash = (g, x0, y0, x1, y1, c) => { const l = g.createLinearGradient(x0, y0, x1, y1); c.forEach((v, i) => l.addColorStop(i / (c.length - 1), v)); return l; };

/** Плеть мысли: сужается к кончику, внутри светлая жила. w — у корня. @param {G} g @param {P[]} pts @param {number} w @param {number} [a] @param {number} [w1] у кончика */
export function lash(g, pts, w, a = 1, w1 = .25) {
  if (pts.length < 2) return; g.save(); g.globalAlpha *= a;
  for (const [m, c] of /** @type {[number, string][]} */ ([[1.5, '#2c0f3e'], [1, '#c23fb4'], [.42, '#ffd9f6']])) {
    const L = [], R = []; pts.forEach(([x, y], i) => { const o = pts[Math.max(0, i - 1)], q = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, b = w * .5 * m * mix(1, w1, i / (pts.length - 1)); L.push([x - (q[1] - o[1]) / l * b, y + (q[0] - o[0]) / l * b]); R.push([x + (q[1] - o[1]) / l * b, y - (q[0] - o[0]) / l * b]); });
    poly(g, [...L, ...R.reverse()], true); g.fillStyle = c; g.fill();
  }
  g.restore();
}

/** Каменные губы, выпирают из плитки: w — полуширина, open 0…1, out — насколько вылезли, chew — перекос челюсти. @param {G} g @param {number} w @param {number} open @param {number} out @param {number} chew @param {string[]} [c] тень, тело, свет */
export function lips(g, w, open, out, chew, c = ['#5e4a34', '#b8946a', '#f0d9b0']) {
  if (out <= .02) return; const H = w * .56 * open, T = w * .34 * out, W = w * mix(.72, 1, out), j = chew * w * .12;
  g.save(); g.globalAlpha *= clamp(out * 2.4);
  const hole = () => { g.beginPath(); g.moveTo(-W * .8, 0); g.bezierCurveTo(-W * .4, -H * .95, W * .4, -H * .95, W * .8, 0); g.bezierCurveTo(W * .4 + j, H * 1.1, -W * .4 + j, H * 1.1, -W * .8, 0); g.closePath(); };
  if (open > .04) { hole(); g.fillStyle = '#2a1014'; g.fill(); g.save(); hole(); g.clip();
    g.beginPath(); g.ellipse(j, H * .74, W * .42, H * .5, 0, 0, TAU); g.fillStyle = '#b5525a'; g.fill(); // язык
    for (const e of [-1, 1]) for (let i = -3; i <= 3; i++) { const x = i * W * .2 + (e > 0 ? j : 0), y = e * H * .82 * (1 - (i / 4.2) ** 2 * .8); g.beginPath(); g.roundRect(x - W * .088, e < 0 ? y - w * .1 : y - w * .1, W * .176, w * .24, 3); ink(g, '#fff3dc', 1, '#4a3726'); }
    g.restore(); }
  // верхняя губа с ложбинкой, нижняя толще
  g.beginPath(); g.moveTo(-W, 0); g.bezierCurveTo(-W * .62, -H - T * 1.05, -W * .24, -H - T * 1.5, 0, -H - T * .86); g.bezierCurveTo(W * .24, -H - T * 1.5, W * .62, -H - T * 1.05, W, 0); g.bezierCurveTo(W * .5, -H * 1.02 + T * .1, -W * .5, -H * 1.02 + T * .1, -W, 0); g.closePath(); ink(g, wash(g, 0, -H - T * 1.3, 0, -H + 2, [c[2], c[1], c[0]]), 1.6);
  g.beginPath(); g.moveTo(-W, 0); g.bezierCurveTo(-W * .5 + j, H * 1.05 - T * .12, W * .5 + j, H * 1.05 - T * .12, W, 0); g.bezierCurveTo(W * .66 + j, H * 1.1 + T * 1.75, -W * .66 + j, H * 1.1 + T * 1.75, -W, 0); g.closePath(); ink(g, wash(g, 0, H * .7, 0, H + T * 1.4, [c[0], c[1], c[2], c[1]]), 1.6);
  g.strokeStyle = 'rgba(255, 250, 232, .75)'; g.lineWidth = Math.max(1, w * .05); g.lineCap = 'round'; g.beginPath(); g.moveTo(-W * .4 + j, H + T * .82); g.quadraticCurveTo(j, H + T * 1.12, W * .3 + j, H + T * .84); g.stroke();
  g.restore();
}
/** Слово росчерком: у каждого i свой почерк, всё из одной линии. s — высота буквы. @param {G} g @param {number} i @param {number} s @param {string} [c] @param {string} [edge] */
export function rune(g, i, s, c = '#fff0c4', edge = '#3a2410') {
  const W = [2.6, 3.4, 2.2][i % 3] * s, pts = /** @type {P[]} */ (Array.from({ length: 34 }, (_, j) => { const q = j / 33; return [(q - .5) * W + Math.sin(q * [19, 26, 15][i % 3]) * s * .34, Math.cos(q * [19, 26, 15][i % 3] + i) * s * (.34 + .2 * Math.sin(q * 9 + i * 2))]; }));
  line(g, pts, [[s * .3 + 2.4, edge], [s * .3, c]]);
}
/** Облачко речи: w, h — полуразмеры, tail — куда смотрит хвостик; spike 0 — гладкое, 1 — колючее. Середина в нуле. @param {G} g @param {number} w @param {number} h @param {number} spike @param {number} t @param {string[]} c свет, тело, край */
export function speech(g, w, h, spike, t, c) {
  const n = 22; g.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * TAU, m = 1 + spike * (i % 2 ? .34 + .16 * Math.sin(i * 2.7 + t / 40) : -.08), x = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** .72, y = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .72; g.lineTo(x * w * m, y * h * m); } g.closePath(); ink(g, wash(g, 0, -h, 0, h, [c[0], c[1]]), 2, c[2]);
}

/** Деревянный нос: растёт из нуля вправо на L, на конце листок. @param {G} g @param {number} L @param {number} r @param {number} leafy */
export function nose(g, L, r, leafy) {
  if (L < 1) return; g.beginPath(); g.moveTo(-r * .3, -r); g.quadraticCurveTo(L * .5, -r * 1.02, L - r * .6, -r * .72); g.arc(L - r * .3, 0, r * .74, -1.3, 1.3); g.quadraticCurveTo(L * .5, r * 1.08, -r * .3, r); g.closePath(); ink(g, wash(g, 0, -r, 0, r, ['#f6d6a0', '#cf9a5c', '#8a5a30']), 1.8);
  g.strokeStyle = 'rgba(110, 66, 30, .6)'; g.lineWidth = 1.1; for (const [y, b] of [[-.3, .06], [.28, .16]]) { g.beginPath(); g.moveTo(L * b, r * y); g.quadraticCurveTo(L * .5, r * (y + .24), L * .82, r * y); g.stroke(); }
  for (let x = r * 2.2; x < L - r * 1.4; x += r * 2.6) { g.beginPath(); g.ellipse(x, -r * .1, r * .2, r * .3, 0, 0, TAU); g.stroke(); }
  if (leafy > 0) at(g, L * .72, -r * .8, -1.1, leafy, leafy, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * 1.4, -r * 1.3, r * 3, 0); g.quadraticCurveTo(r * 1.4, r * 1.3, 0, 0); g.closePath(); ink(g, '#8fcf5c', 1.4); g.beginPath(); g.moveTo(0, 0); g.lineTo(r * 2.4, 0); g.strokeStyle = '#3f7a34'; g.stroke(); });
}

/** Клеймящее железо вдоль x: ручка слева, знак в нуле. heat — накал знака. @param {G} g @param {number} L @param {number} r знак @param {number} heat */
export function iron(g, L, r, heat) {
  g.beginPath(); g.roundRect(-L, -r * .16, L - r * .8, r * .32, r * .1); ink(g, wash(g, 0, -r * .16, 0, r * .16, ['#8d95a5', '#4c5464']), 1.6);
  if (heat > 0) { g.globalAlpha *= 1; g.fillStyle = wash(g, -r * 3.6, 0, -r * .6, 0, ['rgba(255, 120, 40, 0)', `rgba(255, 170, 70, ${heat})`]); g.fillRect(-r * 3.6, -r * .14, r * 3, r * .28); }
  g.beginPath(); g.roundRect(-L - r * 1.7, -r * .3, r * 1.9, r * .6, r * .26); ink(g, wash(g, 0, -r * .3, 0, r * .3, ['#a8744a', '#5c3820']), 1.6);
}
/** Знак клейма: солнце с мечом, выложено полосой. @param {G} g @param {number} r @param {[number, string][]} coat */
export function brand(g, r, coat) {
  g.lineCap = g.lineJoin = 'round'; for (const [lw, c] of coat) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.arc(0, 0, r * .52, -2.1, 2.1 - TAU, true); g.moveTo(r * .52, 0); g.arc(0, 0, r * .52, 0, 2.1); g.moveTo(-r * .52, 0); g.arc(0, 0, r * .52, Math.PI, Math.PI + 1.04); g.moveTo(0, -r); g.lineTo(0, r * .98); g.moveTo(-r * .3, r * .62); g.lineTo(r * .3, r * .62); g.stroke(); }
}
/** Раскалённое клеймо: от белого к вишнёвому. @param {number} q остыло 0…1 @param {number} w @returns {[number, string][]} */
export const glowing = (q, w) => { const c = (/** @type {number[]} */ a, /** @type {number[]} */ b, /** @type {number[]} */ d) => { const [x, y, z] = q < .5 ? [a, b, q * 2] : [b, d, q * 2 - 1]; return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], z))).join(', ')})`; }; return [[w + 2.6, c([120, 40, 10], [70, 20, 12], [40, 18, 14])], [w, c([255, 214, 120], [255, 140, 44], [150, 46, 26])], [w * .42, c([255, 255, 240], [255, 220, 130], [220, 100, 56])]]; };

/** Засов вдоль x: край плитки в нуле, x 0…1 — насколько вышел из неё в скобу на листе. @param {G} g @param {number} s @param {number} x */
export function bolt(g, s, x) {
  const loop = (/** @type {number} */ X) => { g.beginPath(); g.roundRect(X - s * .24, -s * .56, s * .48, s * 1.12, s * .16); ink(g, wash(g, X - s * .24, 0, X + s * .24, 0, ['#f7d684', '#b77f2c', '#7a4f1a']), 1.6); };
  g.beginPath(); g.roundRect(s * (1.55 * x - 1.5), -s * .32, s * 1.6, s * .64, s * .3); ink(g, wash(g, 0, -s * .32, 0, s * .32, ['#fff4cc', '#e9b44c', '#96641f']), 1.7);
  g.beginPath(); g.arc(s * (1.55 * x - 1.12), -s * .3, s * .24, 0, TAU); ink(g, '#fff6d2', 1.5); loop(-s * .42); loop(s * .95);
}

/** Гадательная палочка с зарубками вдоль x: light — светлая сторона. @param {G} g @param {number} L @param {number} b @param {number} light @param {number} glow */
export function lot(g, L, b, light, glow) {
  const c = light > 0 ? ['#fff6df', '#e6cfa2', '#a98652'] : ['#9a86a8', '#6d5a80', '#43364f'], f = Math.max(.16, Math.abs(light));
  g.beginPath(); g.moveTo(-L, -b * f * .8); g.quadraticCurveTo(0, -b * f * 1.25, L, -b * f * .8); g.quadraticCurveTo(L + b * .9, 0, L, b * f * .8); g.quadraticCurveTo(0, b * f * 1.25, -L, b * f * .8); g.quadraticCurveTo(-L - b * .9, 0, -L, -b * f * .8); g.closePath(); ink(g, wash(g, 0, -b, 0, b, c), 1.6);
  g.lineCap = 'round'; for (const [lw, col] of /** @type {[number, string][]} */ ([[2.4, light > 0 ? 'rgba(92, 58, 26, .9)' : 'rgba(16, 12, 24, .9)'], ...(glow > 0 ? [[4.6, `rgba(255, 196, 92, ${.5 * glow})`], [1.8, `rgba(255, 250, 222, ${glow})`]] : [])])) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (const u of [-.62, -.36, .1, .36, .62]) { g.moveTo(L * u - b * .3, -b * f * .62); g.lineTo(L * u + b * .3 * (u > 0 ? 1 : -1), b * f * .62); } g.stroke(); }
}

/** Монета в повороте: flip — косинус поворота (ребром 0). glow — светится. @param {G} g @param {number} r @param {number} flip @param {number} glow @param {string[]} [c] свет, тело, край */
export function coin(g, r, flip, glow, c = ['#fff3bf', '#eab54a', '#8a5a1a']) {
  const f = Math.max(.12, Math.abs(flip)); if (glow > 0) { const l = g.createRadialGradient(0, 0, 0, 0, 0, r * 3.6); l.addColorStop(0, `rgba(255, 240, 180, ${.75 * glow})`); l.addColorStop(.36, `rgba(255, 214, 120, ${.26 * glow})`); l.addColorStop(1, 'rgba(255, 214, 120, 0)'); g.fillStyle = l; g.fillRect(-r * 3.6, -r * 3.6, r * 7.2, r * 7.2); }
  g.beginPath(); g.ellipse(r * .16 * Math.sign(flip || 1) * (1 - f), 0, r * f, r, 0, 0, TAU); ink(g, c[2], 1.6); g.beginPath(); g.ellipse(0, 0, r * f, r, 0, 0, TAU); ink(g, wash(g, -r * f, -r, r * f, r, [c[0], c[1], c[2]]), 1.5);
  if (f > .3) { g.strokeStyle = 'rgba(110, 66, 16, .75)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 0, r * f * .74, r * .74, 0, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(-r * f * .34, r * .3); g.lineTo(-r * f * .4, -r * .16); g.lineTo(-r * f * .14, r * .06); g.lineTo(0, -r * .34); g.lineTo(r * f * .14, r * .06); g.lineTo(r * f * .4, -r * .16); g.lineTo(r * f * .34, r * .3); g.closePath(); g.stroke(); }
}

/** Кольцо-обруч: половина спереди или сзади. rx, ry — полуоси, w — ширина обода. @param {G} g @param {number} rx @param {number} ry @param {number} w @param {boolean} front @param {string[]} [c] свет, тело, тень */
export function hoop(g, rx, ry, w, front, c = ['#ffffff', '#cfd9ea', '#6e7c98']) {
  g.lineCap = 'butt'; const p = (/** @type {number} */ d, /** @type {number} */ e = .04) => { g.beginPath(); if (front) g.ellipse(0, d, rx, ry, 0, -e, Math.PI + e); else g.ellipse(0, d, rx, ry, 0, Math.PI - e, TAU + e); };
  for (const [lw, col, d] of /** @type {[number, string, number][]} */ ([[w + 2.8, DARK, 0], [w, front ? c[1] : c[2], 0], [w * .34, front ? c[0] : c[1], -w * .2], [w * .2, c[2], w * .34]])) { p(d); g.lineWidth = lw; g.strokeStyle = col; g.stroke(); }
}

/** Молот из света, рукоять вдоль x от нуля, боёк на конце. grow — сколько уже собралось от рукояти к бойку. @param {G} g @param {number} s @param {number} grow @param {number} [t] */
export function maul(g, s, grow, t = 0) {
  const L = s * 2.1, x1 = L * Math.min(1, grow * 1.6), h = clamp(grow * 2.4 - 1.4), c = ['#fffef2', '#ffe08a', '#d98f2c'];
  g.save(); const l = g.createRadialGradient(L, 0, 0, L, 0, s * 2.2); l.addColorStop(0, `rgba(255, 226, 140, ${.5 * h})`); l.addColorStop(1, 'rgba(255, 226, 140, 0)'); g.fillStyle = l; g.fillRect(L - s * 2.2, -s * 2.2, s * 4.4, s * 4.4);
  if (x1 > 1) { g.beginPath(); g.roundRect(0, -s * .13, x1, s * .26, s * .12); ink(g, wash(g, 0, -s * .13, 0, s * .13, c), 1.6, '#6a3e10'); g.strokeStyle = 'rgba(150, 88, 24, .7)'; g.lineWidth = 1.4; for (let x = s * .16; x < Math.min(x1, s * .9); x += s * .2) { g.beginPath(); g.moveTo(x, -s * .12); g.lineTo(x + s * .1, s * .12); g.stroke(); } g.beginPath(); g.arc(0, 0, s * .2, 0, TAU); ink(g, c[1], 1.6, '#6a3e10'); }
  if (h > 0) { const H = s * .86 * h, W = s * .5; g.beginPath(); g.moveTo(L - W * .8, -H); g.lineTo(L + W * .8, -H); g.lineTo(L + W, -H * .72); g.lineTo(L + W * .74, -H * .4); g.lineTo(L + W * .74, H * .4); g.lineTo(L + W, H * .72); g.lineTo(L + W * .8, H); g.lineTo(L - W * .8, H); g.lineTo(L - W, H * .72); g.lineTo(L - W * .74, H * .4); g.lineTo(L - W * .74, -H * .4); g.lineTo(L - W, -H * .72); g.closePath(); ink(g, wash(g, L - W, 0, L + W, 0, [c[1], c[0], c[1], c[2]]), 1.8, '#6a3e10');
    g.strokeStyle = 'rgba(196, 120, 34, .85)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(L, -H * .5); g.lineTo(L, H * .5); g.moveTo(L - W * .4, -H * .1); g.lineTo(L + W * .4, -H * .1); g.stroke(); g.globalAlpha *= .5 + .3 * Math.sin(t / 160); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(L - W * .3, 0, W * .14, H * .66, 0, 0, TAU); g.fill(); }
  g.restore();
}

/** Наковальня: подошва в нуле, s — ширина. @param {G} g @param {number} s */
export function anvil(g, s) {
  g.beginPath(); g.moveTo(-s * .34, 0); g.lineTo(s * .34, 0); g.lineTo(s * .28, -s * .1); g.quadraticCurveTo(s * .12, -s * .16, s * .14, -s * .3); g.lineTo(s * .36, -s * .36); g.lineTo(s * .4, -s * .56); g.lineTo(-s * .3, -s * .56); g.quadraticCurveTo(-s * .56, -s * .54, -s * .7, -s * .46); g.quadraticCurveTo(-s * .5, -s * .3, -s * .14, -s * .3); g.quadraticCurveTo(-s * .12, -s * .16, -s * .28, -s * .1); g.closePath(); ink(g, wash(g, 0, -s * .56, 0, 0, ['#aab4c6', '#5d6779', '#343c4b']), 1.9);
  g.strokeStyle = 'rgba(240, 246, 255, .85)'; g.lineWidth = 1.7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-s * .5, -s * .5); g.quadraticCurveTo(-s * .4, -s * .53, -s * .28, -s * .53); g.lineTo(s * .34, -s * .53); g.stroke();
}

/** Шов кармашка: вниз по левому краю, по дну и вверх по правому. q — доля пути. @param {number} w @param {number} h @param {number} q @returns {P} */
export function seam(w, h, q) { const L = h * 2 - w * .7, A = Math.PI * w * .85, u = clamp(q) * (L * 2 + A); return u < L ? [-w, -h + u] : u < L + A ? [-Math.cos((u - L) / A * Math.PI) * w, -h + L + Math.sin((u - L) / A * Math.PI) * w * .7] : [w, -h + L - (u - L - A)]; }
/** Нашитый кармашек: w, h — полуразмеры, open — зев сверху, q — докуда прошит, flap 1 — клапан застёгнут на пуговицу. @param {G} g @param {number} w @param {number} h @param {number} open @param {number} q @param {number} flap */
export function pouch(g, w, h, open, q, flap) {
  if (q <= 0) return; const E = h * .34 * open, n = 24, body = () => { g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(...seam(w, h, i / n)); }; g.save(); g.globalAlpha *= part(q, .02, .3);
  // зев: задняя стенка темнее, в глубине звёздная подкладка
  if (open > .02) { g.beginPath(); g.ellipse(0, -h, w, E, 0, 0, TAU); g.fillStyle = '#0b0916'; g.fill(); g.strokeStyle = DARK; g.lineWidth = 4.4; g.stroke(); g.strokeStyle = '#8d6fd0'; g.lineWidth = 2.2; g.stroke(); for (let i = 0; i < 9; i++) { const a = hash(i + 3) * TAU, d = hash(i + 9) * .8; g.fillStyle = `rgba(214, 204, 255, ${.4 + .5 * hash(i)})`; g.fillRect(Math.cos(a) * w * d, -h + Math.sin(a) * E * d, 1.6, 1.6); } }
  body(); g.quadraticCurveTo(w * .6, -h + E * 1.3, 0, -h + E * 1.3); g.quadraticCurveTo(-w * .6, -h + E * 1.3, -w, -h); g.closePath(); ink(g, wash(g, 0, -h, 0, h, ['#5a4796', '#3c2f6e', '#29204e']), 1.8);
  g.beginPath(); g.moveTo(-w, -h); g.quadraticCurveTo(-w * .6, -h + E * 1.3, 0, -h + E * 1.3); g.quadraticCurveTo(w * .6, -h + E * 1.3, w, -h); g.strokeStyle = '#a58be2'; g.lineWidth = 2.2; g.stroke(); g.restore();
  g.strokeStyle = '#ffe9a8'; g.lineWidth = 1.7; g.lineCap = 'round'; const N = 17; for (let i = 0; i < N; i++) { const a = (i + .25) / N, b = (i + .72) / N; if (b > q) break; const [x0, y0] = seam(w - 3.4, h - 1.6, a), [x1, y1] = seam(w - 3.4, h - 1.6, b); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  if (flap > .03 && q >= 1) { const F = h * .95 * flap; g.beginPath(); g.moveTo(-w - 1, -h); g.lineTo(-w * .8, -h + F * .55); g.quadraticCurveTo(0, -h + F * 1.35, w * .8, -h + F * .55); g.lineTo(w + 1, -h); g.closePath(); ink(g, wash(g, 0, -h, 0, -h + F, ['#7a63c0', '#4b3b88']), 1.8); if (flap > .8) { g.beginPath(); g.arc(0, -h + F * .62, 4.4, 0, TAU); ink(g, '#ffe09a', 1.5); g.fillStyle = '#7a4f16'; for (const e of [-1, 1]) g.fillRect(e * 1.5 - .7, -h + F * .62 - .7, 1.5, 1.5); } }
}

/** Светлый люк, вид снизу-сбоку: w — полуширина, open 0…1. @param {G} g @param {number} w @param {number} open */
export function hatch(g, w, open) {
  if (open <= .01) return; const W = w * Math.min(1, open * 1.5), H = w * .36 * open; const l = g.createRadialGradient(0, 0, 0, 0, 0, w * 1.9); l.addColorStop(0, `rgba(255, 236, 178, ${.6 * open})`); l.addColorStop(1, 'rgba(255, 236, 178, 0)'); g.fillStyle = l; g.fillRect(-w * 1.9, -w * 1.9, w * 3.8, w * 3.8);
  g.beginPath(); g.ellipse(0, 0, W, H, 0, 0, TAU); g.fillStyle = wash(g, 0, -H, 0, H, ['#fffdf0', '#ffe49c', '#e9a94c']); g.fill(); g.lineWidth = 5; g.strokeStyle = '#3a2814'; g.stroke(); g.lineWidth = 2.6; g.strokeStyle = '#c08a48'; g.stroke();
}

/** Жемчужина: r, crack 0…1 — скорлупа треснула поперёк. @param {G} g @param {number} r @param {number} crack */
export function pearl(g, r, crack) {
  const half = (/** @type {number} */ e) => { g.save(); g.translate(e * crack * r * .1, 0); g.rotate(e * .1 * crack); g.beginPath(); for (let i = 0; i <= 7; i++) g.lineTo(crack ? Math.sin(i * 2.4) * r * .14 : 0, mix(-r, r, i / 7) * (i % 7 ? 1 : .99)); g.arc(0, 0, r, Math.PI / 2, -Math.PI / 2, e > 0); g.closePath(); const l = g.createRadialGradient(-r * .3, -r * .4, r * .1, 0, 0, r * 1.05); l.addColorStop(0, '#ffffff'); l.addColorStop(.5, '#f2ecf6'); l.addColorStop(.82, '#d6cbe2'); l.addColorStop(1, '#f4dfe6'); ink(g, l, 1.5, '#4d4660'); g.restore(); };
  if (crack <= 0) { const l = g.createRadialGradient(-r * .3, -r * .4, r * .1, 0, 0, r * 1.05); l.addColorStop(0, '#ffffff'); l.addColorStop(.5, '#f2ecf6'); l.addColorStop(.82, '#d6cbe2'); l.addColorStop(1, '#f4dfe6'); g.beginPath(); g.arc(0, 0, r, 0, TAU); ink(g, l, 1.5, '#4d4660'); } else { half(-1); half(1); }
  g.fillStyle = 'rgba(255, 255, 255, .95)'; g.beginPath(); g.ellipse(-r * .36, -r * .44, r * .2, r * .13, -.7, 0, TAU); g.fill();
}

/** Светлый след копыта, вверх по оси. @param {G} g @param {number} r @param {number} a */
export function hoof(g, r, a) { g.lineCap = 'round'; for (const [lw, c] of /** @type {[number, string][]} */ ([[r * .95, `rgba(255, 214, 130, ${.3 * a})`], [r * .5, `rgba(255, 246, 214, ${a})`]])) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.arc(0, 0, r * .72, Math.PI * .72, Math.PI * 2.28); g.stroke(); } }

/** Стрела стоит в земле: наконечник в нуле, древко вверх. bend — дрожь. @param {G} g @param {number} L @param {number} b @param {number} bend @param {boolean} [tip] наконечник виден: летит @param {string[]} [c] перо, перо в тени */
export function stuck(g, L, b, bend, tip = false, c = ['#ffffff', '#b9c6dc']) {
  if (tip) { g.beginPath(); g.moveTo(0, b * 1.2); g.lineTo(-b * 1.7, -b * 3); g.lineTo(0, -b * 2); g.lineTo(b * 1.7, -b * 3); g.closePath(); ink(g, '#dfe7f2', 1.5); }
  const X = (/** @type {number} */ q) => bend * q * q * L; line(g, /** @type {P[]} */ (Array.from({ length: 8 }, (_, i) => [X(i / 7), -L * i / 7])), [[b + 2.4, DARK], [b, '#c79a5e'], [b * .36, '#f4dcae']]);
  at(g, X(.92), -L * .9, bend * 1.6, 1, 1, () => { for (const e of [-1, 1]) { g.beginPath(); g.moveTo(e * b * .4, b * 4); g.lineTo(e * b * 2.5, b * 2.2); g.lineTo(e * b * 2.5, -b * 3); g.lineTo(e * b * .4, -b * 1.4); g.closePath(); ink(g, c[e < 0 ? 0 : 1], 1.4); g.beginPath(); g.moveTo(e * b * .5, b * .9); g.lineTo(e * b * 2.4, -b * .6); g.strokeStyle = 'rgba(60, 60, 90, .5)'; g.lineWidth = 1; g.stroke(); } });
}

/** Капли, что едят металл, и дырки от них: куда и насколько глубоко (0…1). @param {number} i @param {number} q */
export const hole = (i, q) => ({ x: (hash(i * 3 + 1) - .5) * .86, y: (hash(i * 5 + 2) - .5) * .78, r: (.1 + .13 * hash(i + 40)) * part(q, hash(i + 7) * .45, hash(i + 7) * .45 + .5) });

/** Двадцатигранник из перламутра: грани переливаются от поворота. Числа на нём нет: что выпадет, решит бросок. @param {G} g @param {number} r @param {number} a */
export function nacre(g, r, a) {
  const V = Array.from({ length: 6 }, (_, i) => /** @type {P} */ ([Math.cos(i / 6 * TAU - Math.PI / 2) * r, Math.sin(i / 6 * TAU - Math.PI / 2) * r])), I = [0, 2, 4].map((i) => /** @type {P} */ ([V[i][0] * .58, V[i][1] * .58])), hue = (/** @type {number} */ i, /** @type {number} */ l) => `hsl(${(300 + 130 * Math.sin(a * 2 + i * 1.3)).toFixed(0)}, ${46 + (i % 3) * 8}%, ${l}%)`;
  g.save(); g.rotate(a); poly(g, V, true); ink(g, '#f7f1fb', 1.8, '#4d4660'); const F = [[I[0], I[1], I[2]], [V[0], V[1], I[0]], [V[1], I[1], I[0]], [V[1], V[2], I[1]], [V[2], V[3], I[1]], [V[3], I[2], I[1]], [V[3], V[4], I[2]], [V[4], V[5], I[2]], [V[5], I[0], I[2]], [V[5], V[0], I[0]]];
  F.forEach((f, i) => { poly(g, f, true); g.fillStyle = hue(i, i ? 82 - ((i * 5) % 14) : 93); g.fill(); g.strokeStyle = 'rgba(96, 84, 124, .55)'; g.lineWidth = 1; g.lineJoin = 'round'; g.stroke(); }); g.restore();
  g.fillStyle = 'rgba(255, 255, 255, .9)'; g.beginPath(); g.ellipse(-r * .36, -r * .44, r * .17, r * .1, -.7, 0, TAU); g.fill();
}

/** Конь из света, бежит вправо при dir 1: шея дугой, грива и хвост летят. Стоит на y, s — рост в холке с головой. @param {G} g @param {number} x @param {number} y @param {number} s @param {string[]} c свет, тело, тень @param {number} dir @param {number} ph шаг @param {number} run */
export function horse(g, x, y, s, c, dir, ph, run) {
  const edge = 'rgba(70, 38, 12, .9)', fl = (/** @type {number} */ i) => Math.sin(ph * .5 + i) * s * (.02 + .03 * run);
  at(g, x, y, 0, dir, 1, () => {
    const leg = (/** @type {number} */ X, /** @type {number} */ p, /** @type {boolean} */ hind, /** @type {string[]} */ skin) => { const q = Math.sin(ph + p) * run, up = Math.max(0, Math.cos(ph + p)) * run, hip = [X, -s * .46], kn = [X + s * (q * .15 + (hind ? -.05 : .02)), -s * (.25 + up * .05)], ho = [X + s * (q * .27 - (hind ? .02 : 0) - up * .06), -s * (.045 + up * .13)]; limb(g, [/** @type {P} */ (hip), [mix(hip[0], kn[0], .5) + (hind ? s * .02 : 0), mix(hip[1], kn[1], .5)], /** @type {P} */ (kn), [mix(kn[0], ho[0], .5), mix(kn[1], ho[1], .5)], /** @type {P} */ (ho)], s * .15, skin); g.beginPath(); g.ellipse(ho[0] + s * .012, ho[1] + s * .012, s * .034, s * .036, 0, 0, TAU); ink(g, c[2], 1.2, edge); };
    leg(-s * .24, .7, true, [c[2], c[1], edge]); leg(s * .2, 3.5, false, [c[2], c[1], edge]);
    // хвост прядями
    for (let i = 0; i < 4; i++) limb(g, [[-s * .3, -s * .6], [-s * (.42 + i * .02), -s * (.62 - i * .05) + fl(i)], [-s * (.52 + run * .1), -s * (.46 - i * .07 + run * .1) + fl(i + 1)], [-s * (.55 + run * .2 - i * .02), -s * (.24 - i * .03 + run * .26) + fl(i + 2)]], s * .085, [i % 2 ? c[0] : c[1], '#ffffff', edge]);
    g.beginPath(); g.moveTo(-s * .31, -s * .6); g.bezierCurveTo(-s * .24, -s * .7, -s * .06, -s * .61, s * .1, -s * .66); g.bezierCurveTo(s * .2, -s * .74, s * .24, -s * .9, s * .34, -s * .97); g.lineTo(s * .35, -s * 1.04); g.lineTo(s * .395, -s * .985); g.bezierCurveTo(s * .47, -s * .96, s * .53, -s * .86, s * .6, -s * .79); g.bezierCurveTo(s * .61, -s * .74, s * .56, -s * .72, s * .52, -s * .74); g.bezierCurveTo(s * .46, -s * .78, s * .42, -s * .79, s * .385, -s * .78); g.bezierCurveTo(s * .38, -s * .66, s * .35, -s * .56, s * .29, -s * .46); g.bezierCurveTo(s * .2, -s * .36, s * .04, -s * .4, -s * .1, -s * .41); g.bezierCurveTo(-s * .24, -s * .36, -s * .36, -s * .44, -s * .31, -s * .6); g.closePath(); ink(g, wash(g, 0, -s, 0, -s * .35, [c[0], c[1], c[2]]), 1.6, edge);
    leg(-s * .19, 0, true, [c[1], c[0], edge]); leg(s * .24, 2.8, false, [c[1], c[0], edge]);
    for (let i = 0; i < 6; i++) { const q = i / 5, X = mix(s * .35, s * .13, q), Y = mix(-s * 1, -s * .69, q); limb(g, [[X, Y], [X - s * .07, Y - s * (.02 + run * .02) + fl(i)], [X - s * (.13 + run * .06), Y + s * (.06 - run * .06) + fl(i + 1)], [X - s * (.15 + run * .12), Y + s * (.14 - run * .12) + fl(i + 2)]], s * .07, [i % 2 ? '#ffffff' : c[0], c[1], edge]); }
    g.fillStyle = '#3a2008'; g.beginPath(); g.ellipse(s * .445, -s * .89, s * .016, s * .02, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(s * .57, -s * .775, s * .009, s * .011, 0, 0, TAU); g.fill();
  });
}
