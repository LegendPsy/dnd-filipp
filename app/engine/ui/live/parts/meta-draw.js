// ВЕЩИ ПОРЦИИ 5.1: чем чародей меняет заклинание, чем живут договоры колдуна и что рвётся из варвара. Рисуют meta.js и meta-rolls.js.
// Метамагия одного вещества: розовая нить чародейства с белой жилой. Договоры: у каждого своё. Волна варвара: жар ярости.
import { pourNow } from '../glass.js';
import { clamp, inn, mix, out } from '../kit.js';
import { shot } from '../shot.js';
import { at, hash, ink, poly, TAU } from './druid-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
/** @typedef {import('../holds/world.js').Tile} Tile */
export { at, hash, ink, poly, TAU };
export const DARK = '#17141f';

/** Одна линия в несколько слоёв. @param {G} g @param {() => void} path @param {[number, string][]} coat */
export const lay = (g, path, coat) => { g.lineCap = g.lineJoin = 'round'; for (const [w, c] of coat) { path(); g.lineWidth = w; g.strokeStyle = c; g.stroke(); } };
/** Нить чародейства. @param {G} g @param {P[]} pts @param {number} [w] @param {number} [a] */
export function thread(g, pts, w = 1, a = 1) {
  if (pts.length < 2 || a <= 0) return;
  g.save(); g.globalAlpha *= a; lay(g, () => poly(g, pts), [[7 * w, 'rgba(224, 86, 159, .22)'], [3 * w, '#c2468f'], [1.8 * w, '#ff9bd0'], [.8 * w, '#fff3fa']]); g.restore();
}

/** Снимок плитки: дальше её рисуют на холсте как угодно, а сама она спрятана. @param {Tile} p @returns {HTMLCanvasElement | null} */
export const picture = (p) => { pourNow(p.el); return shot(p.el)?.canvas || null; };
/** Плитка со снимка: сдвиг от своего места, поворот в градусах, размер. @param {G} g @param {CanvasImageSource | null} img @param {Tile} p @param {{x?: number, y?: number, r?: number, sx?: number, sy?: number, a?: number, dim?: number}} o */
export function face(g, img, p, { x = 0, y = 0, r = 0, sx = 1, sy = sx, a = 1 } = {}) {
  if (!img || a <= 0) return;
  g.save(); g.globalAlpha *= a; g.translate(p.x + x, p.y + y); g.rotate(r * Math.PI / 180); g.scale(sx, sy); g.drawImage(img, -p.w / 2, -p.h / 2, p.w, p.h); g.restore();
}
/** Тот же снимок, выкрашенный светом: след, двойник. @param {HTMLCanvasElement | null} img @param {string} rgb @param {number} k */
export function tinted(img, rgb, k) {
  if (!img) return null;
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = /** @type {G} */ (c.getContext('2d')); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(${rgb}, ${k})`; g.fillRect(0, 0, c.width, c.height); return c;
}
/** Сцена на снимке плитки: сама она спрятана, пока её рисуют. ms — когда она снова дома. @param {import('../holds/world.js').World} w */
export function stand(w) {
  /** @type {HTMLCanvasElement | null} */
  let img = null;
  let show = () => {}, home = false;
  return {
    get img() { return img; },
    take() { img = picture(w.me); if (img) show = w.S.hide(w.me.el); },
    /** @param {() => void} [land] */
    back(land) { if (home) return; home = true; show(); land?.(); },
    get home() { return home; },
  };
}
/** Мягкая тень от поднятой плитки. @param {G} g @param {Tile} p @param {number} x @param {number} y @param {number} h @param {number} [z] @param {number} [r] поворот */
export function shade(g, p, x, y, h, z = 1, r = 0) {
  if (h <= .01) return; g.save(); g.translate(p.x + x + 14 * h, p.y + y + 24 * h); g.rotate(r * Math.PI / 180);
  for (let i = 0; i < 6; i++) { const d = (i - 3) * 3 * h; g.fillStyle = `rgba(6, 4, 10, ${.1 * Math.min(1, h * 3)})`; g.beginPath(); g.roundRect(-p.w * z / 2 + d, -p.h * z / 2 + d, p.w * z - d * 2, p.h * z - d * 2, 12); g.fill(); } g.restore();
}

/** Часть обвода плитки: от q0 до q1 долей оборота, на расстоянии d. @param {Tile} p @param {number} q0 @param {number} q1 @param {number} d @returns {P[]} */
export function lap(p, q0, q1, d) {
  const n = Math.max(2, Math.ceil(Math.abs(q1 - q0) * 56));
  return Array.from({ length: n + 1 }, (_, i) => { const a = mix(q0, q1, i / n) * TAU - Math.PI / 2, c = Math.cos(a), s = Math.sin(a); return /** @type {P} */ ([p.x + Math.sign(c) * Math.abs(c) ** .36 * (p.w / 2 + d), p.y + Math.sign(s) * Math.abs(s) ** .36 * (p.h / 2 + d)]); });
}
/** Пузырь вокруг плитки: стенка тонкая, свет по верхнему краю; push — вмятина, волна давит с этой стороны. @param {G} g @param {Tile} p @param {number} d @param {number} a @param {{x: number, y: number, k: number}} push */
export function bubble(g, p, d, a, push) {
  if (a <= 0) return;
  const pts = lap(p, 0, 1, d).map(([x, y]) => { const dx = x - push.x, dy = y - push.y, l = Math.hypot(dx, dy) || 1, f = push.k * Math.exp(-((l - 30) ** 2) / 9000); return /** @type {P} */ ([x + dx / l * f, y + dy / l * f]); });
  g.save(); g.globalAlpha = a; poly(g, pts, true);
  const l = g.createLinearGradient(0, p.t - d, 0, p.t + p.h + d); l.addColorStop(0, 'rgba(255, 214, 238, .3)'); l.addColorStop(.35, 'rgba(255, 170, 218, .06)'); l.addColorStop(1, 'rgba(255, 170, 218, .16)'); g.fillStyle = l; g.fill();
  lay(g, () => poly(g, pts, true), [[4.4, 'rgba(224, 86, 159, .3)'], [1.8, '#ff9bd0']]);
  lay(g, () => poly(g, pts.slice(Math.round(pts.length * .8), Math.round(pts.length * .95))), [[2.4, '#fff6fb']]); g.restore();
}

/** Ткань в полёте: складки идут от края к краю, подол шит серебром. Середина в нуле. @param {G} g @param {number} W @param {number} H @param {number} t @param {number} [fold] сложена с боков 0…1 */
export function cloth(g, W, H, t, fold = 0) {
  const N = 26, w = W * (1 - fold), wave = (/** @type {number} */ u, /** @type {number} */ s) => Math.sin(u * 7.4 - t / 95 + s) * H * .06 + Math.sin(u * 3.1 - t / 160 + s * 2) * H * .05;
  const top = Array.from({ length: N + 1 }, (_, i) => /** @type {P} */ ([(i / N - .5) * w, -H / 2 + wave(i / N, 0)])), low = Array.from({ length: N + 1 }, (_, i) => /** @type {P} */ ([(i / N - .5) * w * 1.08 + wave(i / N, 2) * .5, H / 2 + wave(i / N, 1.1) * 1.5]));
  poly(g, [...top, ...low.slice().reverse()], true); const l = g.createLinearGradient(0, -H / 2, 0, H / 2); l.addColorStop(0, '#5a4690'); l.addColorStop(1, '#3b2b66'); ink(g, l, 1.6, '#1c1433');
  for (let i = 0; i < N; i++) { const s = Math.sin(i / N * 14.8 - t / 95) ; g.fillStyle = s > 0 ? `rgba(196, 176, 255, ${.26 * s})` : `rgba(16, 8, 36, ${-.34 * s})`; poly(g, [top[i], top[i + 1], low[i + 1], low[i]], true); g.fill(); }
  const hem = low.map(([x, y]) => /** @type {P} */ ([x * .985, y - H * .07])); lay(g, () => poly(g, hem), [[3, '#241a45'], [1.5, '#d9d2f6']]);
  for (let i = 2; i < N; i += 4) { const [x, y] = low[i], r = Math.min(5, H * .05); at(g, x * .95, mix(top[i][1], y, .8), i, 1, 1, () => { g.beginPath(); for (let j = 0; j < 8; j++) { const a = j / 8 * TAU, q = j % 2 ? r * .36 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fillStyle = '#e8e2ff'; g.fill(); }); }
}

/** Знаки слов и жестов заклинания: ломаные и дуги в клетке от -1 до 1. */
const SIGNS = [[[-.7, .7, 0, -.8, .7, .7], [-.35, .1, .35, .1]], [[0, -.9, 0, .9], [-.7, -.3, .7, -.3], [-.5, .5, .5, .5]], [[-.7, -.7, .7, -.7, -.7, .7, .7, .7]], [[-.6, -.8, .6, 0, -.6, .8], [.6, -.8, .6, .8]], [[0, -.9, .8, 0, 0, .9, -.8, 0, 0, -.9], [0, -.3, 0, .3]], [[-.8, 0, -.2, -.7, .3, 0, .8, -.7], [-.8, .8, .8, .8]]];
/** @param {G} g @param {number} i @param {number} s @param {string} [c] */
export function sign(g, i, s, c = '#ffd9ee') {
  lay(g, () => { g.beginPath(); for (const l of SIGNS[i % SIGNS.length]) for (let j = 0; j < l.length; j += 2) (j ? g.lineTo(l[j] * s, l[j + 1] * s) : g.moveTo(l[j] * s, l[j + 1] * s)); }, [[s * .62, 'rgba(224, 86, 159, .3)'], [s * .3, '#a83a80'], [s * .16, c]]);
}

/** Песок в плитке-часах: сверху убывает воронкой, снизу растёт горкой, между ними струя. q — сколько просыпалось, flip — часы стоят вверх ногами.
 * @param {G} g @param {number} w @param {number} h @param {number} q @param {number} t */
export function sands(g, w, h, q, t) {
  const W = w / 2 - 5, H = h / 2 - 5, neck = 2.6, gold = '#e9b95c';
  g.save();
  const glass = () => { g.beginPath(); g.moveTo(-W, -H); g.lineTo(W, -H); g.quadraticCurveTo(W * .5, -H * .1, neck, 0); g.quadraticCurveTo(W * .5, H * .1, W, H); g.lineTo(-W, H); g.quadraticCurveTo(-W * .5, H * .1, -neck, 0); g.quadraticCurveTo(-W * .5, -H * .1, -W, -H); g.closePath(); };
  glass(); g.fillStyle = 'rgba(255, 238, 200, .16)'; g.fill(); g.save(); g.clip();
  const y0 = mix(-H * .82, 0, q), y1 = mix(H, H * .3, q ** .7);
  g.fillStyle = gold; g.beginPath(); g.moveTo(-W, y0 - 2); g.quadraticCurveTo(0, y0 + H * .34 * Math.min(1, (1 - q) * 3), W, y0 - 2); g.lineTo(neck, 0); g.lineTo(-neck, 0); g.closePath(); if (q < 1) g.fill();
  g.beginPath(); g.moveTo(-W, H + 2); g.quadraticCurveTo(-W * .3, mix(H, H * .75, q), 0, y1); g.quadraticCurveTo(W * .3, mix(H, H * .75, q), W, H + 2); g.closePath(); g.fill();
  if (q > 0 && q < 1) { g.strokeStyle = '#ffe2a0'; g.lineWidth = neck; g.beginPath(); g.moveTo(0, -2); g.lineTo(Math.sin(t / 30) * .6, y1); g.stroke(); }
  g.fillStyle = 'rgba(126, 78, 24, .55)'; for (let i = 0; i < 90; i++) { const x = (hash(i) - .5) * W * 2, y = (hash(i + 99) - .5) * H * 2; if ((y < 0 && y > y0 + 3) || y > y1 + Math.abs(x) * .35) g.fillRect(x, y, 1.3, 1.3); }
  g.restore(); glass(); g.strokeStyle = '#fff0cd'; g.lineWidth = 1.5; g.stroke(); g.restore();
}

/** Клетка делится: две плитки, между ними тянется перемычка. n — насколько перехвачена (0 целая, 1 порвалась). @param {G} g @param {number} x0 @param {number} y0 @param {number} x1 @param {number} y1 @param {number} h @param {number} n */
export function waist(g, x0, y0, x1, y1, h, n) {
  if (n >= 1) return;
  const L = Math.hypot(x1 - x0, y1 - y0); if (L < 2) return;
  at(g, x0, y0, Math.atan2(y1 - y0, x1 - x0), 1, 1, () => {
    const b = h * (1 - n) ** 1.5; g.beginPath(); g.moveTo(0, -h); g.bezierCurveTo(L * .32, -b, L * .68, -b, L, -h); g.lineTo(L, h); g.bezierCurveTo(L * .68, b, L * .32, b, 0, h); g.closePath();
    const l = g.createLinearGradient(0, 0, L, 0); l.addColorStop(0, 'rgba(194, 70, 143, .5)'); l.addColorStop(.5, 'rgba(255, 155, 208, .75)'); l.addColorStop(1, 'rgba(194, 70, 143, .5)'); g.fillStyle = l; g.fill();
    for (const k of [-.6, 0, .6]) thread(g, Array.from({ length: 13 }, (_, i) => { const u = i / 12; return /** @type {P} */ ([L * u, k * mix(h, b, Math.sin(u * Math.PI) ** .7)]); }), .5, .9);
  });
}
/** Щит чужой стойкости: геральдический, сталь с ребром. up — встал 0…1. @param {G} g @param {number} r @param {number} up */
export function shield(g, r, up) {
  g.save(); g.scale(1, Math.max(.05, out(up, 2)));
  const path = (/** @type {number} */ k) => { g.beginPath(); g.moveTo(0, -r * k); g.quadraticCurveTo(r * .5 * k, -r * .78 * k, r * .86 * k, -r * .84 * k); g.bezierCurveTo(r * .92 * k, r * .1 * k, r * .6 * k, r * .72 * k, 0, r * 1.1 * k); g.bezierCurveTo(-r * .6 * k, r * .72 * k, -r * .92 * k, r * .1 * k, -r * .86 * k, -r * .84 * k); g.quadraticCurveTo(-r * .5 * k, -r * .78 * k, 0, -r * k); g.closePath(); };
  path(1); ink(g, '#8a93a8', 2.2); path(.86); const l = g.createLinearGradient(-r, 0, r, 0); l.addColorStop(0, '#6d7fa6'); l.addColorStop(.5, '#aebfe0'); l.addColorStop(.501, '#7486ad'); l.addColorStop(1, '#4e5d80'); g.fillStyle = l; g.fill(); g.strokeStyle = '#e8efff'; g.lineWidth = 1.2; g.stroke(); g.restore();
}
/** Насколько волна прошла край. @param {number} q */
export const soft = (q) => clamp(out(inn(clamp(q), 1.4), 2));
