// Вещи и существа монаха, часть вторая (заход 3, порция 5.10): их рисуют сцены (monk2.js) и броски (monk2-rolls.js).
// У каждой традиции своё вещество: у кэнсэя сталь и камень точила, у солнечной души свет, у милосердия перчатки лекаря и иглы,
// у астрального тела нефритовое стекло, по которому идут меридианы, у восходящего дракона длинный змеиный дракон из самой стихии,
// у четырёх стихий огненные змеи, сжатый воздух и живая вода.
import { clamp, mix } from '../kit.js';
import { at, hash, ink, line, poly, run, TAU } from './barbarian-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
export { at, hash, ink, line, poly, run, TAU };

/** Плавная кривая через точки. @param {P[]} p @param {number} [n] точек на отрезок @returns {P[]} */
export const curve = (p, n = 8) => {
  const o = /** @type {P[]} */ ([]);
  for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n, u = t * t, v = u * t, f = (/** @type {0 | 1} */ k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * v); o.push([f(0), f(1)]); } }
  o.push(p[p.length - 1]); return o;
};
/** Нормали кривой. @param {P[]} p @returns {P[]} */
export const sides = (p) => p.map((_, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [y / l, -x / l]; });
/** Переливы. @param {G} g @param {number} x @param {number} y @param {number} u @param {number} v @param {string[]} c */
export const wash = (g, x, y, u, v, c) => { const l = g.createLinearGradient(x, y, u, v); c.forEach((s, i) => l.addColorStop(i / (c.length - 1), s)); return l; };

// ── РУКИ ──

/** Кусок руки: ось и ширина в её точках. @typedef {{p: P[], w: number[]}} Bit */
/**
 * Кисть: запястье в нуле, пальцы вдоль x, большой со стороны y < 0. curl — насколько согнут каждый из четырёх (0 прямой, 1 в кулаке),
 * wide — растопырены, thumb — большой прижат (0) или отставлен (1). @param {number} s @param {{curl?: number | number[], wide?: number, thumb?: number}} [o] @returns {Bit[]}
 */
export function hand(s, { curl = 0, wide = .3, thumb = .6 } = {}) {
  const list = /** @type {Bit[]} */ ([{ p: [[-.05 * s, 0], [.34 * s, -.01 * s], [.6 * s, 0]], w: [.56 * s, .84 * s, .9 * s] }]);
  for (let i = 0; i < 4; i++) {
    const c = Array.isArray(curl) ? curl[i] : curl, u = i - 1.5, L = s * [.8, .92, .86, .66][i], a = u * mix(.03, .17, wide) * (1 - c * .8), W = s * [.235, .245, .235, .205][i];
    let x = s * (.86 - Math.abs(u) * .045), y = u * s * .235, z = 0; const p = /** @type {P[]} */ ([[x, y]]);
    for (const [q, b] of /** @type {P[]} */ ([[.46, 1.35], [.31, 1.75], [.26, 1.1]])) { z += b * c; x += Math.cos(z) * Math.cos(a) * L * q; y += (Math.cos(z) * Math.sin(a)) * L * q; p.push([x, y]); }
    list.push({ p, w: [W * 1.02, W, W * .94, W * .8] });
  }
  const a = mix(-.42, -1.12, thumb), b = mix(.32, .28, thumb), x = .2 * s, y = -.3 * s, x1 = x + Math.cos(a) * s * .4, y1 = y + Math.sin(a) * s * .4;
  list.push({ p: [[x, y], [x1, y1], [x1 + Math.cos(a + b) * s * .34, y1 + Math.sin(a + b) * s * .34]], w: [.36 * s, .28 * s, .2 * s] });
  return list;
}
/** Предплечье за кистью: от запястья назад на L. @param {number} s @param {number} L @returns {Bit} */
export const sleeve = (s, L) => ({ p: [[-L, 0], [-L * .5, .02 * s], [0, 0]], w: [.86 * s, .74 * s, .52 * s] });
/** Сдвинуть и повернуть куски. @param {Bit[]} l @param {number} x @param {number} y @param {number} a @param {number} [m] зеркало @returns {Bit[]} */
export const put = (l, x, y, a, m = 1) => { const c = Math.cos(a), n = Math.sin(a); return l.map((b) => ({ w: b.w, p: b.p.map(([u, v]) => /** @type {P} */ ([x + u * c - v * m * n, y + u * n + v * m * c])) })); };
/** Кусок целиком: бока и круглые концы. @param {G} g @param {Bit} b @param {number} [more] */
const bit = (g, b, more = 0) => {
  const n = sides(b.p), m = b.p.length - 1, h = (/** @type {number} */ i) => b.w[i] / 2 + more, e = Math.atan2(n[m][1], n[m][0]), s = Math.atan2(n[0][1], n[0][0]);
  g.beginPath(); b.p.forEach(([x, y], i) => g.lineTo(x + n[i][0] * h(i), y + n[i][1] * h(i))); g.arc(b.p[m][0], b.p[m][1], h(m), e, e + Math.PI);
  for (let i = m; i >= 0; i--) g.lineTo(b.p[i][0] - n[i][0] * h(i), b.p[i][1] - n[i][1] * h(i)); g.arc(b.p[0][0], b.p[0][1], h(0), s + Math.PI, s + TAU); g.closePath();
};
/** Плотная рука: сначала край у всех кусков, потом тело, потом свет. Пальцы отделены тонкой тенью. @param {G} g @param {Bit[]} l @param {string[]} c край, тело, свет, тень @param {number} [lw] */
export function solid(g, l, [edge, body, light, shade], lw = 1.8) {
  g.fillStyle = edge; for (const b of l) { bit(g, b, lw); g.fill(); }
  l.forEach((b, i) => { bit(g, b); g.fillStyle = body; g.fill(); if (i && b.p.length > 2) { g.strokeStyle = shade; g.lineWidth = lw * .6; g.stroke(); } });
  g.lineCap = g.lineJoin = 'round'; g.strokeStyle = light;
  for (const b of l) { const n = sides(b.p), k = n[0][1] > 0 ? -1 : 1; g.beginPath(); b.p.forEach(([x, y], i) => g.lineTo(x + n[i][0] * b.w[i] * .24 * k, y + n[i][1] * b.w[i] * .24 * k)); g.lineWidth = Math.max(1, b.w[b.w.length - 1] * .17); g.stroke(); }
}

/** Общий черновой холст для просвечивающих тел. @type {CanvasRenderingContext2D | null} */
let pad = null;
/**
 * Просвечивающее тело без швов: f рисует его плотно на черновике, на лист оно ложится целиком с прозрачностью al. Область в координатах g.
 * @param {G} g @param {number} x @param {number} y @param {number} w @param {number} h @param {number} al @param {(p: G) => void} f
 */
export function veil(g, x, y, w, h, al, f) {
  if (al <= .01 || w < 2 || h < 2) return;
  const k = 1.5; w = Math.min(w, 1400); h = Math.min(h, 1100);
  if (!pad) pad = /** @type {G} */ (document.createElement('canvas').getContext('2d'));
  const c = pad.canvas, W = Math.ceil(w * k), H = Math.ceil(h * k); if (c.width < W || c.height < H) { c.width = Math.max(c.width, W); c.height = Math.max(c.height, H); }
  pad.setTransform(1, 0, 0, 1, 0, 0); pad.globalAlpha = 1; pad.globalCompositeOperation = 'source-over'; pad.clearRect(0, 0, W, H); pad.setTransform(k, 0, 0, k, -x * k, -y * k); f(pad);
  g.save(); g.globalAlpha *= al; g.drawImage(c, 0, 0, W, H, x, y, w, h); g.restore();
}
/** Нефрит астрального тела: край, светлое, тело, глубина. */
export const JADE = ['#eafff8', '#8fe8dc', '#3f9fb4', '#1c4a7c'];
/**
 * Астральная плоть: стекло, а по нему меридианы с узлами в суставах; flow — бегущая по ним ци. Рисуется внутри veil.
 * @param {G} g @param {Bit[]} l @param {number} t @param {number} [flow] яркость ци
 */
export function jade(g, l, t, flow = 1) {
  let X = 1e9, Y = 1e9, U = -1e9, V = -1e9; for (const b of l) for (const [x, y] of b.p) { X = Math.min(X, x); Y = Math.min(Y, y); U = Math.max(U, x); V = Math.max(V, y); }
  g.fillStyle = JADE[0]; for (const b of l) { bit(g, b, 1.9); g.fill(); }
  g.fillStyle = wash(g, X, Y, U, V, [JADE[1], JADE[2], JADE[3]]); for (const b of l) { bit(g, b); g.fill(); }
  // мягкий свет вдоль верхнего края
  g.lineCap = g.lineJoin = 'round'; g.strokeStyle = 'rgba(234, 255, 248, .34)'; for (const b of l) { const n = sides(b.p), k = n[0][1] > 0 ? -1 : 1; g.beginPath(); b.p.forEach(([x, y], i) => g.lineTo(x + n[i][0] * b.w[i] * .27 * k, y + n[i][1] * b.w[i] * .27 * k)); g.lineWidth = Math.max(1.4, b.w[b.w.length - 1] * .26); g.stroke(); }
  if (flow <= 0) return;
  for (const b of l) { poly(g, b.p); g.strokeStyle = `rgba(255, 236, 170, ${.42 * flow})`; g.lineWidth = 3.4; g.stroke(); g.strokeStyle = `rgba(255, 252, 232, ${.9 * flow})`; g.lineWidth = 1.2; g.stroke(); }
  for (const b of l) b.p.forEach(([x, y], i) => { const z = .7 + .3 * Math.sin(t / 130 - i * 1.4); g.beginPath(); g.arc(x, y, clamp(b.w[i] * .11, 1.3, 4.2) * z, 0, TAU); g.fillStyle = `rgba(255, 253, 238, ${flow})`; g.fill(); });
}
/** Рука от плеча до кисти в два сустава: колено гнётся в сторону m. @param {P} a плечо @param {P} b запястье @param {number} s ширина кисти @param {number} m @param {number} turn куда смотрит кисть (угол) @param {any} [pose] @returns {Bit[]} */
export function armTo(a, b, s, m, turn, pose) {
  const x = b[0] - a[0], y = b[1] - a[1], L = Math.hypot(x, y) || 1, B = Math.max(0, s * 2.7 - L * .5) * .8 + L * .13, e = /** @type {P} */ ([mix(a[0], b[0], .5) - y / L * B * m, mix(a[1], b[1], .5) + x / L * B * m]), p = curve([a, [mix(a[0], e[0], .55), mix(a[1], e[1], .55)], e, [mix(e[0], b[0], .5), mix(e[1], b[1], .5)], b], 4);
  const w = p.map((_, i) => { const q = i / (p.length - 1); return s * (q < .5 ? mix(1.02, .8, q * 2) + .16 * Math.sin(q * 2 * Math.PI) : mix(.8, .54, q * 2 - 1) + .16 * Math.sin((q * 2 - 1) * Math.PI)); });
  return [{ p, w }, ...put(hand(s, pose), b[0], b[1], turn, m)];
}

/** Перчатка лекаря: тёмная кожа, на запястье полотняные обмотки. @param {G} g @param {number} s @param {any} pose @param {number} L сколько руки за запястьем @param {string[]} [c] */
export function healer(g, s, pose, L, c = ['#15121c', '#4a4358', '#8f86a4', '#241f30']) {
  solid(g, [sleeve(s, L)], ['#15121c', '#6e2f3a', '#b05a5c', '#3a1620'], 1.8);
  solid(g, hand(s, pose), c, 1.8);
  // обмотки
  for (let i = 0; i < 5; i++) { const x = -s * (.02 + i * .17), h = s * (.31 + i * .018); g.beginPath(); g.moveTo(x, -h); g.quadraticCurveTo(x + s * .1, 0, x - s * .06, h); g.lineTo(x - s * .15, h); g.quadraticCurveTo(x + s * .0, 0, x - s * .1, -h); g.closePath(); ink(g, i % 2 ? '#d9cdb8' : '#f1e8d6', 1.1, '#4d4032'); }
}
/** Серебряная игла: остриё в нуле, стержень вверх (y < 0), ручка обмотана. @param {G} g @param {number} L @param {string} [knob] */
export function needle(g, L, knob = '#d5483f') {
  line(g, [[0, 0], [0, -L * .62]], [[3, '#1a1c26'], [1.7, '#dfe7f2']]); line(g, [[0, -L * .6], [0, -L]], [[6, '#1a1c26'], [4, '#c9a24a']]);
  g.strokeStyle = '#7a5a1e'; g.lineWidth = 1; for (let i = 1; i < 6; i++) { const y = -L * (.62 + i * .06); g.beginPath(); g.moveTo(-2, y + 1); g.lineTo(2, y - 1); g.stroke(); }
  g.beginPath(); g.arc(0, -L * 1.03, 3.6, 0, TAU); ink(g, knob, 1.4, '#1a1c26');
}

// ── ДРАКОН ──

/** Краски стихий: свет, тело, глубина, край, брюхо. @type {Record<string, string[]>} */
export const DRAKE = {
  fire: ['#fff2b0', '#ff8a2e', '#c22f12', '#4c0d08', '#ffd873'], cold: ['#ffffff', '#9fdcf7', '#3b86c4', '#143a63', '#e8f8ff'], elec: ['#ffffff', '#86a8ff', '#3b4fd0', '#151a5c', '#dfe8ff'],
  acid: ['#f7ffc0', '#b4dc3c', '#5f8f1c', '#223b0a', '#eaf79a'], poi: ['#e7ffd0', '#6fb86a', '#2f6e58', '#0f2f2a', '#cfe6a0'], pearl: ['#ffffff', '#d9cdf0', '#8f86c8', '#2f2a5c', '#fff1da'],
};
/** Толщина тела от хвоста (0) к шее (1). @param {number} q */
const girth = (q) => Math.min(1, .1 + q * 2.1) * (1 - .3 * Math.max(0, (q - .72) / .28));
/** Голова дракона: шея в нуле, морда вдоль x. jaw — раскрыта пасть. @param {G} g @param {number} s @param {string[]} c @param {number} jaw @param {number} t */
export function drakeHead(g, s, [light, body, deep, edge, belly], jaw, t) {
  const o = jaw * .62, w = (/** @type {number} */ z) => Math.sin(t / 160 + z);
  // грива и рога уходят назад
  for (let i = 0; i < 7; i++) { const a = Math.PI + mix(-.95, .75, i / 6), L = s * (.86 + .24 * hash(i)), b = a + .22 * w(i); g.beginPath(); g.moveTo(-s * .06 + Math.cos(a - 1.2) * s * .26, Math.sin(a - 1.2) * s * .3); g.quadraticCurveTo(Math.cos(b - .22) * L * .7, Math.sin(b - .22) * L * .62, Math.cos(b) * L, Math.sin(b) * L * .8); g.quadraticCurveTo(Math.cos(b + .24) * L * .5, Math.sin(b + .24) * L * .5, -s * .06 + Math.cos(a + 1.2) * s * .26, Math.sin(a + 1.2) * s * .3); g.closePath(); ink(g, i % 2 ? light : body, 1.4, edge); }
  for (const m of [1, 0]) { const y = -s * (.42 + m * .03), k = m ? .84 : 1, X = -s * (.04 - m * .16); line(g, curve([[X, y], [X - s * .4 * k, y - s * .34 * k], [X - s * .86 * k, y - s * .4 * k]], 5), [[s * .15, edge], [s * .09, m ? deep : '#f4e6c6']]); line(g, [[X - s * .42 * k, y - s * .35 * k], [X - s * .5 * k, y - s * .66 * k]], [[s * .12, edge], [s * .065, m ? deep : '#f4e6c6']]); }
  // нижняя челюсть
  at(g, -s * .02, s * .12, o, 1, 1, () => { g.beginPath(); g.moveTo(-s * .16, -s * .1); g.quadraticCurveTo(s * .4, s * .02, s * .84, -s * .03); g.quadraticCurveTo(s * .94, s * .1, s * .74, s * .16); g.quadraticCurveTo(s * .3, s * .3, -s * .14, s * .24); g.closePath(); ink(g, belly, 1.6, edge); if (jaw > .1) for (let i = 0; i < 4; i++) { const x = s * (.42 + i * .12); poly(g, [[x - s * .035, -s * .01], [x + s * .01, -s * .15], [x + s * .045, -s * .01]], true); ink(g, '#fffdf2', .9, edge); } });
  if (jaw > .1) { g.beginPath(); g.moveTo(-s * .02, s * .08); g.lineTo(s * .7, -s * .02); g.lineTo(s * .66 * Math.cos(o), s * .1 + s * .66 * Math.sin(o)); g.closePath(); g.fillStyle = light; g.fill(); }
  // череп и верхняя челюсть
  g.beginPath(); g.moveTo(-s * .34, -s * .3); g.quadraticCurveTo(-s * .1, -s * .56, s * .16, -s * .44); g.quadraticCurveTo(s * .34, -s * .3, s * .6, -s * .3); g.quadraticCurveTo(s * .74, -s * .46, s * .94, -s * .32); g.quadraticCurveTo(s * 1.1, -s * .16, s * .96, -s * .02); g.quadraticCurveTo(s * .5, s * .0, s * .2, s * .1); g.quadraticCurveTo(-s * .1, s * .26, -s * .36, s * .26); g.closePath(); ink(g, wash(g, 0, -s * .5, 0, s * .24, [light, body, deep]), 1.8, edge);
  for (let i = 0; i < 4; i++) { const x = s * (.4 + i * .15); poly(g, [[x - s * .04, -s * .015], [x + s * .015, s * (i === 2 ? .17 : .11)], [x + s * .05, -s * .02]], true); ink(g, '#fffdf2', .9, edge); }
  g.beginPath(); g.arc(s * .87, -s * .22, s * .035, 0, TAU); g.fillStyle = edge; g.fill();
  // бровь и глаз
  g.beginPath(); g.moveTo(-s * .04, -s * .26); g.quadraticCurveTo(s * .16, -s * .36, s * .3, -s * .16); g.quadraticCurveTo(s * .1, -s * .12, -s * .04, -s * .26); ink(g, '#fffbe0', 1.3, edge); g.beginPath(); g.ellipse(s * .15, -s * .225, s * .026, s * .065, .2, 0, TAU); g.fillStyle = edge; g.fill(); line(g, [[-s * .12, -s * .34], [s * .14, -s * .38], [s * .36, -s * .2]], [[s * .1, edge], [s * .055, body]]);
  // усы
  for (const m of [-1, 1]) line(g, curve([[s * .88, -s * .1], [s * .8, s * (.1 + m * .16)], [s * .3, s * (.12 + m * .52) + s * .1 * w(m)], [-s * .3, s * (.2 + m * .7) + s * .16 * w(m + 1.4)], [-s * .9, s * (.16 + m * .62) + s * .2 * w(m + 2.6)]], 6), [[s * .062, edge], [s * .034, light]]);
}
/**
 * Змеиный дракон по кривой от хвоста к голове. W — толщина, jaw — пасть, up — где спина (−1 или 1), from — откуда тело уже видно (0…1, хвост растаял).
 * @param {G} g @param {P[]} p @param {number} W @param {string[]} c @param {number} t @param {{jaw?: number, up?: number, from?: number, head?: number, legs?: boolean}} [o]
 */
export function drake(g, p, W, c, t, { jaw = 0, up = 1, from = 0, head = 1, legs = true } = {}) {
  const n = sides(p), N = p.length - 1, i0 = Math.max(0, Math.floor(from * N)); if (N - i0 < 2) return;
  const [light, body, deep, edge, belly] = c, h = (/** @type {number} */ i) => W * .5 * girth(i / N) * Math.min(1, (i - i0) / 4 + .05), S = (/** @type {number} */ i, /** @type {number} */ k) => /** @type {P} */ ([p[i][0] + n[i][0] * h(i) * k * up, p[i][1] + n[i][1] * h(i) * k * up]);
  const leg = (/** @type {number} */ q, /** @type {number} */ far) => { const i = Math.floor(q * N); if (i <= i0 + 3) return; const [x, y] = S(i, -.5), a = Math.atan2(-n[i][1] * up, -n[i][0] * up), z = W * (far ? .82 : 1), sw = Math.sin(t / 120 + q * 9) * .3, k = [x + Math.cos(a + .7 * up) * z * .55, y + Math.sin(a + .7 * up) * z * .55], e = [k[0] + Math.cos(a - .5 * up + sw) * z * .55, k[1] + Math.sin(a - .5 * up + sw) * z * .55]; line(g, [[x, y], /** @type {P} */ (k), /** @type {P} */ (e)], [[z * .34, edge], [z * .24, far ? deep : body]]); for (const b of [-.6, 0, .6]) line(g, [/** @type {P} */ (e), [e[0] + Math.cos(a - .5 * up + sw + b) * z * .32, e[1] + Math.sin(a - .5 * up + sw + b) * z * .32]], [[z * .16, edge], [z * .09, '#fff6dc']]); };
  if (legs) { leg(.42, 1); leg(.76, 1); }
  // гребень
  for (let i = i0 + 2; i < N - 1; i += 2) { const [x, y] = S(i, .8), [u, v] = S(Math.min(N, i + 2), .8), q = h(i) * 1.15, a = Math.atan2(n[i][1] * up, n[i][0] * up) + Math.sin(t / 140 - i * .5) * .12, b = Math.atan2(y - v, x - u); g.beginPath(); g.moveTo(u, v); g.quadraticCurveTo(x + Math.cos(a) * q * .5, y + Math.sin(a) * q * .5, x + Math.cos(a) * q * .8 + Math.cos(b) * q * .7, y + Math.sin(a) * q * .8 + Math.sin(b) * q * .7); g.lineTo(x, y); g.closePath(); ink(g, i % 4 ? light : body, 1.1, edge); }
  const idx = Array.from({ length: N - i0 + 1 }, (_, j) => i0 + j); poly(g, [...idx.map((i) => S(i, 1)), ...[...idx].reverse().map((i) => S(i, -1))], true); ink(g, body, 2, edge);
  poly(g, [...idx.map((i) => S(i, .98)), ...[...idx].reverse().map((i) => S(i, .34))], true); g.fillStyle = deep; g.globalAlpha *= .55; g.fill(); g.globalAlpha /= .55;
  poly(g, [...idx.map((i) => S(i, -.98)), ...[...idx].reverse().map((i) => S(i, -.42))], true); g.fillStyle = belly; g.fill();
  g.strokeStyle = edge; g.lineCap = 'round'; for (let i = i0 + 1; i < N; i++) { if (h(i) < 2.4) continue; g.lineWidth = .9; g.beginPath(); g.moveTo(...S(i, -.44)); g.lineTo(...S(i, -.96)); g.stroke(); }
  g.strokeStyle = light; g.lineWidth = Math.max(1, W * .05); for (let i = i0 + 2; i < N; i++) for (const k of [.56, .1, -.26]) { if (h(i) < 4) continue; const [x, y] = S(i, k + (i % 2 ? .16 : 0)), a = Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]); g.beginPath(); g.arc(x, y, h(i) * .24, a - 1.1, a + 1.1); g.stroke(); }
  if (legs) { leg(.38, 0); leg(.72, 0); }
  if (head > 0) { const [x, y] = p[N], [u, v] = p[Math.max(0, N - 2)]; at(g, x, y, Math.atan2(y - v, x - u), 1, -up * -1, () => drakeHead(g, W * 1.02 * head, c, jaw, t)); }
}

// ── ОГНЕННАЯ ЗМЕЯ ──

/** Змея из огня по кривой от хвоста к голове; bite — раскрыта пасть. @param {G} g @param {P[]} p @param {number} W @param {number} t @param {number} [bite] */
export function snake(g, p, W, t, bite = 0) {
  if (p.length < 3) return; const n = sides(p), N = p.length - 1, h = (/** @type {number} */ i) => W * .5 * Math.min(1, .12 + i / N * 1.7) * (1 - .22 * Math.max(0, i / N - .8) / .2), S = (/** @type {number} */ i, /** @type {number} */ k) => /** @type {P} */ ([p[i][0] + n[i][0] * h(i) * k, p[i][1] + n[i][1] * h(i) * k]);
  // языки пламени с обоих боков
  for (const m of [-1, 1]) for (let i = 1; i < N; i += 2) { const [x, y] = S(i, m * .6), [u, v] = S(Math.max(0, i - 2), m * .6), f = .55 + .6 * Math.abs(Math.sin(t / 61 + i * 2.3 + m)), a = Math.atan2(n[i][1] * m, n[i][0] * m), b = Math.atan2(p[i - 1][1] - p[i][1], p[i - 1][0] - p[i][0]), L = h(i) * 1.7 * f; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * .7, y + Math.sin(a) * L * .7, x + Math.cos(a) * L * .7 + Math.cos(b) * L, y + Math.sin(a) * L * .7 + Math.sin(b) * L); g.quadraticCurveTo((x + u) / 2 + Math.cos(a) * L * .1, (y + v) / 2 + Math.sin(a) * L * .1, u, v); g.closePath(); g.fillStyle = i % 4 === 1 ? '#ff6a1c' : '#ffb03a'; g.fill(); }
  const all = p.map((_, i) => i); poly(g, [...all.map((i) => S(i, 1)), ...[...all].reverse().map((i) => S(i, -1))], true); ink(g, '#d5380f', 1.8, '#5a0f05');
  poly(g, [...all.map((i) => S(i, .62)), ...[...all].reverse().map((i) => S(i, -.62))], true); g.fillStyle = '#ff9327'; g.fill();
  // ромбы вдоль спины, раскалённые
  for (let i = 2; i < N - 1; i += 2) { const a = S(i, .5), b = S(i, -.5); poly(g, [p[i - 1], a, p[i + 1], b], true); g.fillStyle = Math.sin(t / 90 - i * .7) > 0 ? '#fff0a8' : '#ffd45c'; g.fill(); }
  const [x, y] = p[N], [u, v] = p[N - 1], s = W * 1.1; at(g, x, y, Math.atan2(y - v, x - u), 1, 1, () => {
    for (const m of [1, -1]) at(g, 0, 0, m * bite * .55, 1, m, () => { g.beginPath(); g.moveTo(-s * .3, 0); g.quadraticCurveTo(-s * .24, s * .58, s * .24, s * .54); g.quadraticCurveTo(s * .8, s * .42, s * .98, s * .04); g.lineTo(s * .1, 0); g.closePath(); ink(g, wash(g, 0, s * .5, 0, 0, ['#e2470f', '#ff9c30']), 1.7, '#5a0f05'); if (bite > .15) { poly(g, [[s * .66, s * .1], [s * .8, -s * .22], [s * .88, s * .1]], true); ink(g, '#fffbe0', 1, '#5a0f05'); } g.beginPath(); g.ellipse(s * .2, s * .3, s * .13, s * .08, .35, 0, TAU); ink(g, '#fffbd0', 1, '#5a0f05'); g.beginPath(); g.ellipse(s * .22, s * .3, s * .035, s * .08, .35, 0, TAU); g.fillStyle = '#5a0f05'; g.fill(); });
    if (bite < .2) { const L = s * (.5 + .22 * Math.sin(t / 45)); line(g, [[s * .95, 0], [s * .95 + L, 0]], [[2, '#ffe38a']]); for (const m of [-1, 1]) line(g, [[s * .95 + L, 0], [s * 1.15 + L, m * s * .16]], [[1.7, '#ffe38a']]); }
  });
}

// ── ВОДА ──

/** Струя воды по кривой: тёмный край, толща, свет внутри, пена по гребню. w(q) — толщина. @param {G} g @param {P[]} p @param {(q: number) => number} w @param {number} t @param {number} [ice] насколько замёрзла */
export function stream(g, p, w, t, ice = 0) {
  if (p.length < 3) return; const n = sides(p), N = p.length - 1, S = (/** @type {number} */ i, /** @type {number} */ k) => { const r = (1 - ice) * Math.sin(i * .9 - t / 70 + k * 2) * .1, z = w(i / N) / 2 * (k + r * Math.sign(k)); return /** @type {P} */ ([p[i][0] + n[i][0] * z, p[i][1] + n[i][1] * z]); }, band = (/** @type {number} */ a, /** @type {number} */ b) => { const l = p.map((_, i) => i); poly(g, [...l.map((i) => S(i, a)), ...[...l].reverse().map((i) => S(i, b))], true); };
  band(1, -1); ink(g, ice > .5 ? '#7fc4e8' : '#2f8fc4', 2, ice > .5 ? '#2b6a9c' : '#0f3f68'); band(.72, -.5); g.fillStyle = ice > .5 ? '#bfe6f8' : '#58bde6'; g.fill(); band(.56, .12); g.fillStyle = ice > .5 ? '#f4fcff' : '#a9e8fb'; g.fill();
  if (ice > .5) { g.strokeStyle = 'rgba(43, 106, 156, .75)'; g.lineWidth = 1.3; for (let i = 2; i < N - 1; i += 3) { const a = S(i, .9), b = S(i + (hash(i) > .5 ? 1 : -1), -.1), c = S(i, -.85); poly(g, [a, b, c]); g.stroke(); } return; }
  g.lineCap = 'round'; g.strokeStyle = 'rgba(255, 255, 255, .9)'; for (let i = 0; i < 5; i++) { const q0 = (hash(i) + t / 620) % 1, a = Math.floor(q0 * N), b = Math.min(N, a + 3); if (b - a < 2) continue; g.lineWidth = 1.1 + hash(i + 5) * 1.6; g.beginPath(); for (let j = a; j <= b; j++) g.lineTo(...S(j, mix(-.6, .7, hash(i + 9)))); g.stroke(); }
}

// ── КЛИНОК ──

/** Катана вдоль x: гарда в нуле, остриё у L, лезвие со стороны y > 0. keen — насколько наточена. @param {G} g @param {number} L @param {number} b @param {number} keen */
export function katana(g, L, b, keen) {
  const y = (/** @type {number} */ q) => -b * 1.7 * q * q; // изгиб к обуху
  const back = run(12, (q) => /** @type {P} */ ([q * L * .97, y(q) - b * .5])), edge = run(12, (q) => /** @type {P} */ ([q * L * .94, y(q) + b * .5])); poly(g, [...back, [L, y(1) + b * .05], ...edge.reverse()], true); ink(g, '#8e9bb0', 1.8, '#1b2030');
  poly(g, [...run(12, (q) => /** @type {P} */ ([q * L * .95, y(q) - b * .04 + Math.sin(q * 34) * b * .1])), [L, y(1) + b * .05], ...run(12, (q) => /** @type {P} */ ([q * L * .94, y(q) + b * .46])).reverse()], true); g.fillStyle = keen > .5 ? '#f7fbff' : '#c3cddb'; g.fill();
  line(g, run(12, (q) => /** @type {P} */ ([q * L * .93, y(q) - b * .3])), [[1.1, '#dfe6f0']]);
  g.beginPath(); g.ellipse(0, 0, b * .3, b * 1.05, 0, 0, TAU); ink(g, '#d3a146', 1.6, '#2c1a08'); g.beginPath(); g.roundRect(-L * .32, -b * .42, L * .31, b * .84, b * .3); ink(g, '#232838', 1.6, '#0c0e16'); for (let i = 0; i < 6; i++) { const x = -L * (.045 + i * .046); poly(g, [[x, -b * .4], [x - L * .022, 0], [x, b * .4], [x + L * .016, 0]], true); g.fillStyle = '#e9e2cf'; g.fill(); }
}
/** Глаз дракона: ширина W, высота H в раскрытом виде, open — раскрыт, slit — зрачок (0 нить, 1 широкий), lx — куда смотрит (−1…1). @param {G} g @param {number} W @param {number} H @param {number} open @param {number} slit @param {number} lx @param {string[]} c @param {number} t */
export function wyrmEye(g, W, H, open, slit, lx, [light, body, deep, edge], t) {
  const h = H * open, lid = (/** @type {number} */ k) => { g.beginPath(); g.moveTo(-W * k, H * .06); g.bezierCurveTo(-W * .5 * k, -h * 1.24 * k, W * .4 * k, -h * 1.2 * k, W * k, -H * .1); g.bezierCurveTo(W * .5 * k, h * 1.05 * k, -W * .36 * k, h * 1.18 * k, -W * k, H * .06); g.closePath(); };
  lid(1.13); ink(g, edge, 0); lid(1); g.save(); g.clip(); const X = lx * W * .34, R = H * .98; g.fillStyle = deep; g.fillRect(-W, -H, W * 2, H * 2); const l = g.createRadialGradient(X, 0, R * .08, X, 0, R * 1.35); l.addColorStop(0, light); l.addColorStop(.42, body); l.addColorStop(1, deep); g.fillStyle = l; g.fillRect(-W, -H, W * 2, H * 2);
  g.lineCap = 'round'; for (let i = 0; i < 34; i++) { const a = i / 34 * TAU + Math.sin(t / 400 + i) * .03, r0 = R * mix(.28, .4, hash(i)), r1 = R * mix(.8, 1.15, hash(i + 7)); g.strokeStyle = i % 2 ? light : deep; g.globalAlpha = .5; g.lineWidth = R * .035; g.beginPath(); g.moveTo(X + Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(X + Math.cos(a) * r1, Math.sin(a) * r1); g.stroke(); } g.globalAlpha = 1;
  const z = R * mix(.05, .34, slit); g.beginPath(); g.moveTo(X, -R * .86); g.quadraticCurveTo(X + z * 1.6, 0, X, R * .86); g.quadraticCurveTo(X - z * 1.6, 0, X, -R * .86); g.fillStyle = '#0a0710'; g.fill(); g.beginPath(); g.ellipse(X - R * .34, -R * .36, R * .15, R * .1, -.5, 0, TAU); g.fillStyle = 'rgba(255, 255, 255, .85)'; g.fill(); g.restore();
  lid(1); g.strokeStyle = body; g.lineWidth = 1.6; g.stroke();
}
