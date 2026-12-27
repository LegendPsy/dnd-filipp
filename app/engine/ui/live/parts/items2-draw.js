// ВЕЩИ «ОСОБЕННЫХ ВЕЩЕЙ И ПЕРВЫХ ЧЕРТ» (items2*.js): мечи, клинок света, куб, ковёр, рог, графин, карты, монеты, лоза, ткань и камень.
// Каждая рисуется в своих осях вокруг нуля, размер дают снаружи.
import { both, clamp, inn, mix, out, part as span, rnd } from '../kit.js';
import { at, DARK, ink, poly, TAU } from './bard-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
/** Доля пути между двумя мигами; промежуток можно дать парой: part(t, ...ВЗМАХ). @type {(t: number, ...ab: number[]) => number} */
export const part = (t, a, b) => span(t, a, b);
export { at, both, clamp, DARK, ink, inn, mix, out, poly, rnd, TAU };

/** Металл: блик, тело, тень, край. @type {Record<string, string[]>} */
export const METAL = {
  steel: ['#f3f7fc', '#a9b5c6', '#616d80', '#1d222c'], gold: ['#fff1c4', '#dba94f', '#8f5e24', '#3b260f'], silver: ['#ffffff', '#c3ccd8', '#77828f', '#272c34'],
  brass: ['#fff0b8', '#d8a23c', '#8b5a1c', '#38230c'], bronze: ['#ffd8ae', '#b87443', '#6c3c20', '#2c170b'], iron: ['#d3dae2', '#727d8a', '#3b434d', '#14181d'],
};
/** Заливка поперёк: свет сверху, тень снизу. @param {G} g @param {number} h половина толщины @param {string[]} c */
export const roundel = (g, h, c) => { const l = g.createLinearGradient(0, -h, 0, h); l.addColorStop(0, c[1]); l.addColorStop(.26, c[0]); l.addColorStop(.55, c[1]); l.addColorStop(1, c[2]); return l; };

// ── КЛИНКИ ──

/** Рукоять и гарда меча вдоль x: клинок начинается в нуле и идёт вправо. @param {G} g @param {number} b полуширина клинка @param {string[]} [m] @param {string} [wrap] @param {string} [gem] */
export function hilt(g, b, m = METAL.gold, wrap = '#4a2c2a', gem = '') {
  g.beginPath(); g.roundRect(-b * 6.2, -b * .62, b * 5.8, b * 1.24, b * .5); ink(g, wrap, 1.4); g.strokeStyle = 'rgba(255, 226, 190, .35)'; g.lineWidth = b * .22; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-b * (5.4 - i), -b * .55); g.lineTo(-b * (4.9 - i), b * .55); g.stroke(); }
  g.beginPath(); g.arc(-b * 6.9, 0, b * 1.05, 0, TAU); ink(g, roundel(g, b, m), 1.4, m[3]);
  g.beginPath(); g.moveTo(-b * .6, -b * 3.1); g.quadraticCurveTo(b * .7, -b * 2.6, b * .35, -b); g.lineTo(b * .35, b); g.quadraticCurveTo(b * .7, b * 2.6, -b * .6, b * 3.1); g.quadraticCurveTo(-b * 1.1, b * 1.4, -b * .7, 0); g.quadraticCurveTo(-b * 1.1, -b * 1.4, -b * .6, -b * 3.1); g.closePath(); ink(g, roundel(g, b * 3, m), 1.5, m[3]);
  if (gem) { g.beginPath(); g.ellipse(-b * .2, 0, b * .55, b * .75, 0, 0, TAU); ink(g, gem, 1.1); g.beginPath(); g.arc(-b * .36, -b * .28, b * .2, 0, TAU); g.fillStyle = 'rgba(255, 255, 255, .85)'; g.fill(); }
}
/** Стальной клинок вдоль x, от нуля до L: две грани и дол. @param {G} g @param {number} L @param {number} b @param {string[]} [m] */
export function steel(g, L, b, m = METAL.steel) {
  const P = b * 3.2; poly(g, [[0, -b], [L - P, -b * .86], [L, 0], [L - P, b * .86], [0, b]], true); ink(g, m[1], 1.6, m[3]);
  poly(g, [[0, -b], [L - P, -b * .86], [L, 0], [0, 0]], true); g.fillStyle = m[0]; g.fill(); poly(g, [[0, b * .3], [L - P * 1.1, b * .24], [L, 0], [L - P, b * .86], [0, b]], true); g.fillStyle = m[2]; g.globalAlpha *= .55; g.fill(); g.globalAlpha /= .55;
  g.beginPath(); g.moveTo(b, 0); g.lineTo(L * .72, 0); g.strokeStyle = m[2]; g.lineWidth = b * .34; g.lineCap = 'round'; g.stroke();
}
/** Меч целиком. @param {G} g @param {number} L @param {number} b @param {string[]} [m] @param {string} [wrap] @param {string} [gem] */
export function sword(g, L, b, m, wrap, gem) { steel(g, L, b); hilt(g, b, m, wrap, gem); }
/** Клинок из света от нуля до L: ядро, тело и рыхлый край, край дышит. @param {G} g @param {number} L @param {number} b @param {number} t @param {string[]} [c] край, тело, ядро */
export function beam(g, L, b, t, c = ['255, 176, 66', '255, 226, 140', '255, 255, 246']) {
  if (L < 1) return; g.save(); g.globalCompositeOperation = 'lighter';
  for (const [w, a, col] of /** @type {[number, number, string][]} */ ([[3.4, .13, c[0]], [2.3, .24, c[0]], [1.45, .6, c[1]], [.8, .95, c[2]]])) { const n = 16, up = /** @type {P[]} */ ([]), lo = /** @type {P[]} */ ([]); for (let i = 0; i <= n; i++) { const u = i / n, h = b * w * (u < .86 ? 1 : 1 - inn((u - .86) / .14, 1.7)) * (1 + (w > 1 ? .1 : .03) * Math.sin(u * 17 - t / 46 + w)); up.push([u * L, -h]); lo.unshift([u * L, h]); } poly(g, [...up, ...lo], true); g.fillStyle = `rgba(${col}, ${a})`; g.fill(); }
  g.restore();
}
/** Ножны вдоль x: устье в нуле, хвост слева. @param {G} g @param {number} L @param {number} b @param {string} [c] @param {string[]} [m] */
export function sheath(g, L, b, c = '#5a2a2c', m = METAL.gold) {
  poly(g, [[0, -b * 1.35], [-L + b * 2.4, -b * 1.15], [-L, 0], [-L + b * 2.4, b * 1.15], [0, b * 1.35]], true); const l = g.createLinearGradient(0, -b * 1.4, 0, b * 1.4); l.addColorStop(0, c); l.addColorStop(.3, '#a25a4e'); l.addColorStop(.6, c); l.addColorStop(1, '#2a1216'); ink(g, l, 1.6);
  for (const x of [-b * 1.1, -L * .52]) { g.beginPath(); g.roundRect(x - b * .6, -b * 1.6, b * 1.7, b * 3.2, b * .4); ink(g, roundel(g, b * 1.6, m), 1.3, m[3]); } poly(g, [[-L + b * 3.4, -b * 1.3], [-L - b * .4, 0], [-L + b * 3.4, b * 1.3]], true); ink(g, roundel(g, b * 1.3, m), 1.3, m[3]);
}
/** Топор вдоль x: рукоять от нуля, лезвие у L, смотрит вниз. @param {G} g @param {number} L @param {number} b @param {string[]} m */
export function axe(g, L, b, m) {
  g.beginPath(); g.roundRect(0, -b * .4, L * 1.04, b * .8, b * .3); ink(g, roundel(g, b * .4, ['#d8ab78', '#a2703f', '#6d4524', '#2e1a0c']), 1.3);
  g.beginPath(); g.moveTo(L * .84, -b * .9); g.lineTo(L * 1.02, -b * .9); g.lineTo(L * 1.03, b * .7); g.quadraticCurveTo(L * 1.12, b * 2, L * 1.26, b * 3); g.quadraticCurveTo(L * .95, b * 4.4, L * .62, b * 3); g.quadraticCurveTo(L * .8, b * 2, L * .83, b * .7); g.closePath(); ink(g, roundel(g, b * 3, m), 1.5, m[3]);
  g.beginPath(); g.moveTo(L * 1.26, b * 3); g.quadraticCurveTo(L * .95, b * 4.4, L * .62, b * 3); g.quadraticCurveTo(L * .95, b * 3.6, L * 1.26, b * 3); g.fillStyle = m[0]; g.fill();
}
/** Копьё вдоль x: остриё в L. @param {G} g @param {number} L @param {number} b @param {string[]} m */
export function spear(g, L, b, m) { g.beginPath(); g.roundRect(0, -b * .4, L - b * 5, b * .8, b * .3); ink(g, roundel(g, b * .4, ['#d8ab78', '#a2703f', '#6d4524', '#2e1a0c']), 1.3); poly(g, [[L - b * 6, -b * .5], [L - b * 4, -b * 1.5], [L, 0], [L - b * 4, b * 1.5], [L - b * 6, b * .5]], true); ink(g, m[1], 1.4, m[3]); poly(g, [[L - b * 6, -b * .5], [L - b * 4, -b * 1.5], [L, 0]], true); g.fillStyle = m[0]; g.fill(); }

// ── КУБ СИЛОВОГО ПОЛЯ ──

/** @typedef {{x: number, y: number, W: number, H: number, D: number}} Box середина передней грани, её половины, глубина */
/** Восемь углов: спереди 0–3 от левого верхнего по часовой, сзади 4–7. @param {Box} b @returns {P[]} */
export const corners = ({ x, y, W, H, D }) => { const f = /** @type {P[]} */ ([[x - W, y - H], [x + W, y - H], [x + W, y + H], [x - W, y + H]]); return [...f, ...f.map(([a, c]) => /** @type {P} */ ([a + D * .62, c - D * .7]))]; };
/** Рёбра по порядку: перед, глубина, зад. */
export const EDGES = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 5], [2, 6], [3, 7], [4, 5], [5, 6], [6, 7], [7, 4]];
/** Грани: зад, левая, низ, правая, верх, перед. */
export const FACES = [[4, 5, 6, 7], [0, 4, 7, 3], [3, 2, 6, 7], [1, 5, 6, 2], [0, 1, 5, 4], [0, 1, 2, 3]];
/** Стенка куба: плёнка и косой блеск. @param {G} g @param {P[]} q четыре угла @param {string} rgb @param {number} a */
export function film(g, q, rgb, a) {
  if (a <= .004) return; poly(g, q, true); const l = g.createLinearGradient(q[0][0], q[0][1], q[2][0], q[2][1]); l.addColorStop(0, `rgba(${rgb}, ${a * 1.25})`); l.addColorStop(.46, `rgba(${rgb}, ${a * .5})`); l.addColorStop(1, `rgba(${rgb}, ${a})`); g.fillStyle = l; g.fill();
  const u = (/** @type {number} */ s, /** @type {number} */ v) => /** @type {P} */ ([mix(mix(q[0][0], q[1][0], s), mix(q[3][0], q[2][0], s), v), mix(mix(q[0][1], q[1][1], s), mix(q[3][1], q[2][1], s), v)]); poly(g, [u(.1, .06), u(.24, .06), u(.12, .94), u(.02, .94)], true); g.fillStyle = `rgba(255, 255, 255, ${a * .55})`; g.fill();
}
/** Ребро: тёмный кант и светлая жила. @param {G} g @param {P} a @param {P} b @param {string} rgb @param {number} w @param {number} al @param {number} [q] сколько прочерчено */
export function edge(g, a, b, rgb, w, al, q = 1) { if (al <= 0 || q <= 0) return; const e = [mix(a[0], b[0], q), mix(a[1], b[1], q)]; g.lineCap = 'round'; for (const [z, c] of /** @type {[number, string][]} */ ([[2.6, `rgba(14, 18, 34, ${.5 * al})`], [1.5, `rgba(${rgb}, ${.9 * al})`], [.6, `rgba(255, 255, 255, ${.9 * al})`]])) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(e[0], e[1]); g.strokeStyle = c; g.lineWidth = w * z; g.stroke(); } }

// ── КОВЁР ──

/** Узоры четырёх ковров: поле, кайма, рисунок, свет. */
export const RUGS = [
  { c: ['#8f2433', '#d9a84e', '#f4e2b8', '#c8434d'], pat: 0 }, { c: ['#1f4f73', '#e0b65c', '#f0ead2', '#3f86ad'], pat: 1 },
  { c: ['#2f6148', '#d99a4a', '#f3e6bf', '#4f9468'], pat: 2 }, { c: ['#4b2a66', '#d8b45a', '#f2dff0', '#7d4aa0'], pat: 3 },
];
/** Ткань ковра на своём холсте: один раз на сцену. @param {number} W @param {number} H @param {number} n какой */
export function weave(W, H, n) {
  const { c, pat } = RUGS[n], s = 2, o = document.createElement('canvas'); o.width = Math.ceil(W * s); o.height = Math.ceil(H * s); const g = /** @type {G} */ (o.getContext('2d')); g.scale(s, s);
  g.fillStyle = c[1]; g.fillRect(0, 0, W, H); const m = H * .1; g.fillStyle = DARK; g.fillRect(m * .5, m * .5, W - m, H - m); g.fillStyle = c[1]; g.fillRect(m * .72, m * .72, W - m * 1.44, H - m * 1.44); g.fillStyle = c[0]; g.fillRect(m * 1.5, m * 1.5, W - m * 3, H - m * 3);
  const dia = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ a, /** @type {number} */ b, /** @type {string} */ col) => { poly(g, [[x - a, y], [x, y - b], [x + a, y], [x, y + b]], true); g.fillStyle = col; g.fill(); };
  // кайма: зубчатый ряд
  for (let x = m * 1.6; x < W - m * 1.6; x += m * 1.3) for (const y of [m * 1.1, H - m * 1.1]) dia(x, y, m * .5, m * .34, c[0]);
  const X = W / 2, Y = H / 2, R = H * .3;
  if (pat === 0) { for (const x of [.2, .5, .8]) { dia(W * x, Y, R * 1.15, R, c[2]); dia(W * x, Y, R * .82, R * .72, c[0]); dia(W * x, Y, R * .5, R * .44, c[1]); } } else if (pat === 1) { for (let i = 0; i < 7; i++) { const x = mix(m * 3, W - m * 3, i / 6); poly(g, [[x - R * .55, Y + R], [x, Y - R], [x + R * .55, Y + R]], true); g.fillStyle = i % 2 ? c[3] : c[2]; g.fill(); dia(x, Y + R * .3, R * .2, R * .3, c[1]); } } else if (pat === 2) { dia(X, Y, W * .33, R * 1.2, c[2]); dia(X, Y, W * .28, R, c[3]); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; at(g, X, Y, a, 1, 1, () => { g.beginPath(); g.ellipse(R * .62, 0, R * .3, R * .16, 0, 0, TAU); g.fillStyle = c[2]; g.fill(); }); } g.beginPath(); g.arc(X, Y, R * .3, 0, TAU); g.fillStyle = c[1]; g.fill(); } else { for (const x of [.24, .76]) { g.beginPath(); for (let i = 0; i < 16; i++) { const r = R * (i % 2 ? .55 : 1.05), a = i / 16 * TAU; g.lineTo(W * x + Math.cos(a) * r, Y + Math.sin(a) * r); } g.closePath(); g.fillStyle = c[2]; g.fill(); g.beginPath(); g.arc(W * x, Y, R * .36, 0, TAU); g.fillStyle = c[0]; g.fill(); } dia(X, Y, R * .8, R * 1.1, c[1]); dia(X, Y, R * .5, R * .7, c[3]); }
  // нить: ковёр тканый, а не крашеный
  g.globalAlpha = .13; g.fillStyle = '#000'; for (let y = 0; y < H; y += 2) g.fillRect(0, y, W, .8); g.globalAlpha = .08; g.fillStyle = '#fff'; for (let x = 0; x < W; x += 3) g.fillRect(x, 0, .8, H); return o;
}
/** Ковёр волной: середина в нуле, f(u) — подъём полоски; бахрома по коротким краям. @param {G} g @param {HTMLCanvasElement} o @param {number} W @param {number} H @param {(u: number) => number} f @param {number} t @param {string} thread */
export function rug(g, o, W, H, f, t, thread) {
  const n = 60, dx = W / n; g.lineCap = 'round';
  for (const s of [0, 1]) for (let i = 0; i <= 12; i++) { const y = mix(-H / 2, H / 2, i / 12), x = s ? W / 2 : -W / 2, d = s ? 1 : -1; g.beginPath(); g.moveTo(x, y + f(s)); g.quadraticCurveTo(x + d * H * .08, y + f(s) + Math.sin(t / 90 + i) * 2, x + d * H * .14, y + f(s) + H * .05 + Math.sin(t / 90 + i + 1) * 3); g.strokeStyle = thread; g.lineWidth = Math.max(1.4, H * .03); g.stroke(); }
  for (let i = 0; i < n; i++) { const u = (i + .5) / n, y = f(u), k = (f(u + .02) - f(u - .02)) / (W * .04); g.drawImage(o, i / n * o.width, 0, o.width / n, o.height, -W / 2 + i * dx, -H / 2 + y, dx + .7, H); if (Math.abs(k) > .01) { g.fillStyle = k > 0 ? `rgba(8, 4, 14, ${Math.min(.5, k * 1.5)})` : `rgba(255, 240, 210, ${Math.min(.3, -k)})`; g.fillRect(-W / 2 + i * dx, -H / 2 + y, dx + .7, H); } }
}

// ── РОГ, ГРАФИН, КОЛЬЦО, МОНЕТА ──

/** Рог: мундштук в нуле, раструб вправо и вверх; blow — его распёрло. @param {G} g @param {number} s @param {string[]} m @param {number} blow */
export function horn(g, s, m, blow) {
  const n = 22, L = /** @type {P[]} */ ([]), R = /** @type {P[]} */ ([]), c = (/** @type {number} */ u) => /** @type {P} */ ([s * 2 * u, s * (.62 * Math.sin(u * 2.4) - .95 * u * u)]), wd = (/** @type {number} */ u) => s * (.07 + .4 * u ** 1.6) * (1 + blow * .22 * u);
  for (let i = 0; i <= n; i++) { const u = i / n, p = c(u), q = c(u + .01), d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = -(q[1] - p[1]) / d, y = (q[0] - p[0]) / d, w = wd(u); L.push([p[0] + x * w, p[1] + y * w]); R.unshift([p[0] - x * w, p[1] - y * w]); }
  poly(g, [...L, ...R], true); const l = g.createLinearGradient(0, -s, s * .5, s * .8); l.addColorStop(0, '#fff3da'); l.addColorStop(.5, '#d8bd92'); l.addColorStop(1, '#7a5b3c'); ink(g, l, 1.8);
  // обручи из металла рога
  for (const u of [.02, .3, .62, .97]) { const i = Math.round(u * n), a = L[i], b = R[n - i]; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineCap = 'butt'; g.strokeStyle = m[3]; g.lineWidth = s * (u > .9 ? .26 : .19); g.stroke(); g.strokeStyle = m[1]; g.lineWidth = s * (u > .9 ? .19 : .12); g.stroke(); g.strokeStyle = m[0]; g.lineWidth = s * .035; g.stroke(); }
  const e = c(1), f = c(.98); at(g, e[0], e[1], Math.atan2(e[1] - f[1], e[0] - f[0]), 1, 1, () => { g.beginPath(); g.ellipse(0, 0, s * .15, wd(1) * 1.04, 0, 0, TAU); ink(g, '#2a1a16', 2, m[1]); });
}
/** Где у рога раструб и куда он смотрит. @param {number} s */
export const bell = (s) => ({ x: s * 2.05, y: s * (.62 * Math.sin(2.4) - .95), a: -1.17 });
/** Графин: дно в нуле, горлышко вверх; fill — сколько воды; уровень стоит по горизонту. @param {G} g @param {number} h @param {number} fill @param {number} a его наклон @param {number} t @param {number} plug пробка: 0 на месте, 1 снята */
export function carafe(g, h, fill, a, t, plug) {
  const body = () => { g.beginPath(); g.moveTo(-h * .1, -h * .96); g.lineTo(-h * .08, -h * .62); g.bezierCurveTo(-h * .12, -h * .5, -h * .36, -h * .4, -h * .34, -h * .2); g.quadraticCurveTo(-h * .32, 0, -h * .2, 0); g.lineTo(h * .2, 0); g.quadraticCurveTo(h * .32, 0, h * .34, -h * .2); g.bezierCurveTo(h * .36, -h * .4, h * .12, -h * .5, h * .08, -h * .62); g.lineTo(h * .1, -h * .96); g.closePath(); };
  body(); g.fillStyle = 'rgba(196, 226, 240, .24)'; g.fill(); g.save(); body(); g.clip(); g.translate(0, -h * .3); g.rotate(-a); const y = mix(h * .34, -h * .36, fill); g.beginPath(); g.moveTo(-h, h); for (let i = 0; i <= 14; i++) { const x = mix(-h, h, i / 14); g.lineTo(x, y + Math.sin(x / h * 14 + t / 90) * h * .018); } g.lineTo(h, h); g.closePath(); const l = g.createLinearGradient(0, y, 0, y + h * .7); l.addColorStop(0, '#9fe0f4'); l.addColorStop(.12, '#4fa9d2'); l.addColorStop(1, '#1f5f92'); g.fillStyle = l; g.fill(); g.restore();
  body(); g.lineJoin = 'round'; g.strokeStyle = 'rgba(14, 22, 38, .8)'; g.lineWidth = h * .055; g.stroke(); g.strokeStyle = '#e2f3fa'; g.lineWidth = h * .026; g.stroke();
  g.beginPath(); g.moveTo(-h * .22, -h * .32); g.quadraticCurveTo(-h * .28, -h * .2, -h * .22, -h * .09); g.strokeStyle = 'rgba(255, 255, 255, .85)'; g.lineWidth = h * .035; g.lineCap = 'round'; g.stroke();
  g.beginPath(); g.roundRect(-h * .13, -h, h * .26, h * .06, h * .02); ink(g, '#d9b25c', 1.2);
  if (plug <= 0) stopper(g, h, 0, -h);
}
/** Пробка-шар. @param {G} g @param {number} h @param {number} x @param {number} y */
export function stopper(g, h, x, y) { g.beginPath(); g.roundRect(x - h * .06, y - h * .04, h * .12, h * .1, h * .02); ink(g, '#b98a48', 1.1); g.beginPath(); g.arc(x, y - h * .1, h * .085, 0, TAU); ink(g, '#8fd0ea', 1.4); g.beginPath(); g.arc(x - h * .025, y - h * .13, h * .025, 0, TAU); g.fillStyle = '#ffffff'; g.fill(); }
/** Половина золотого обруча, стоящего на листе: back — дальняя. @param {G} g @param {number} rx @param {number} ry @param {number} w @param {boolean} back */
export function hoop(g, rx, ry, w, back) {
  const a0 = back ? Math.PI / 2 : -Math.PI / 2; g.lineCap = 'butt'; for (const [z, c] of /** @type {[number, string][]} */ ([[1.5, METAL.gold[3]], [1.1, METAL.gold[2]], [.76, METAL.gold[1]], [.22, METAL.gold[0]]])) { g.beginPath(); g.ellipse(0, 0, rx, ry, 0, a0, a0 + Math.PI); g.strokeStyle = c; g.lineWidth = w * z; g.stroke(); }
}
/** Монета, повёрнутая на угол f к глазу. @param {G} g @param {number} r @param {number} f @param {string[]} [m] */
export function coin(g, r, f, m = METAL.gold) { const c = Math.max(.12, Math.abs(Math.cos(f))); g.beginPath(); g.ellipse(0, r * .12, r, r * c, 0, 0, TAU); g.fillStyle = m[3]; g.fill(); g.beginPath(); g.ellipse(0, 0, r, r * c, 0, 0, TAU); ink(g, m[1], 1.1, m[3]); g.beginPath(); g.ellipse(0, 0, r * .68, r * .68 * c, 0, 0, TAU); g.strokeStyle = m[2]; g.lineWidth = Math.max(.8, r * .13); g.stroke(); g.beginPath(); g.ellipse(-r * .3, -r * .34 * c, r * .26, r * .14 * c, -.5, 0, TAU); g.fillStyle = m[0]; g.fill(); }
/** Самоцвет гранями. @param {G} g @param {number} r @param {string[]} c свет, тело, тень */
export function jewel(g, r, c) { poly(g, [[-r, -r * .3], [-r * .5, -r * .85], [r * .5, -r * .85], [r, -r * .3], [0, r]], true); ink(g, c[1], 1.5); poly(g, [[-r, -r * .3], [-r * .5, -r * .85], [-r * .32, -r * .3]], true); g.fillStyle = c[0]; g.fill(); poly(g, [[-r * .32, -r * .3], [r * .32, -r * .3], [0, r]], true); g.fillStyle = c[0]; g.globalAlpha *= .6; g.fill(); g.globalAlpha /= .6; poly(g, [[r, -r * .3], [r * .32, -r * .3], [0, r]], true); g.fillStyle = c[2]; g.fill(); g.beginPath(); g.moveTo(-r, -r * .3); g.lineTo(r, -r * .3); g.strokeStyle = 'rgba(255, 255, 255, .6)'; g.lineWidth = 1; g.stroke(); }

// ── РАСТЕНИЯ ──

/** Лист растения: черешок в нуле, растёт вдоль x. @param {G} g @param {number} L @param {string[]} [c] */
export function leaf(g, L, c = ['#b7dc78', '#6ea548', '#2c4a22']) { if (L < 1) return; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * .25, -L * .46, L * .75, -L * .4, L, 0); g.bezierCurveTo(L * .75, L * .4, L * .25, L * .46, 0, 0); g.closePath(); ink(g, c[1], 1.3, c[2]); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * .25, -L * .46, L * .75, -L * .4, L, 0); g.closePath(); g.fillStyle = c[0]; g.fill(); g.beginPath(); g.moveTo(0, 0); g.lineTo(L * .9, 0); g.strokeStyle = c[2]; g.lineWidth = Math.max(.8, L * .05); g.stroke(); }
/** Стебель по точкам: толще у корня. @param {G} g @param {P[]} p @param {number} w0 @param {number} w1 @param {string[]} [c] */
export function stem(g, p, w0, w1, c = ['#a9cf6c', '#5f8f3e', '#253f1d']) { const n = p.length - 1; if (n < 1) return; g.lineCap = 'round'; for (const [z, col, d] of /** @type {[number, string, number][]} */ ([[1.5, c[2], 0], [1, c[1], 0], [.34, c[0], -.22]])) for (let i = 0; i < n; i++) { const w = mix(w0, w1, i / n); g.beginPath(); g.moveTo(p[i][0] + d * w, p[i][1] + d * w); g.lineTo(p[i + 1][0] + d * w, p[i + 1][1] + d * w); g.strokeStyle = col; g.lineWidth = w * z; g.stroke(); } }
/** Клевер о четырёх листках. @param {G} g @param {number} r @param {number} a @param {number} [open] */
export function clover(g, r, a, open = 1) { g.save(); g.rotate(a); for (let i = 0; i < 4; i++) at(g, 0, 0, i * TAU / 4 + TAU / 8, 1, 1, () => { const R = r * open; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(R * .2, -R * .75, R * .95, -R * .8, R * .9, -R * .1); g.quadraticCurveTo(R * .78, 0, R * .9, R * .1); g.bezierCurveTo(R * .95, R * .8, R * .2, R * .75, 0, 0); g.closePath(); ink(g, i % 2 ? '#5fa84c' : '#74bd58', 1.4, '#1f4420'); g.beginPath(); g.moveTo(R * .12, 0); g.lineTo(R * .66, 0); g.strokeStyle = '#d2f0a4'; g.lineWidth = Math.max(1, R * .07); g.stroke(); }); g.restore(); }

// ── ЧЕРТЫ: ПОДКОВА, КРУЖКА, ИГЛА, ЗНАМЯ ──

/** Подкова: разрыв смотрит вдоль −y... по часовой на a. @param {G} g @param {number} r @param {number} a */
export function horseshoe(g, r, a) { g.save(); g.rotate(a); g.lineCap = 'butt'; for (const [w, c] of /** @type {[number, string][]} */ ([[.62, METAL.iron[3]], [.5, METAL.iron[1]], [.16, METAL.iron[0]]])) { g.beginPath(); g.ellipse(0, 0, r * .8, r, 0, -Math.PI / 2 + .62, Math.PI * 1.5 - .62); g.strokeStyle = c; g.lineWidth = r * w; g.stroke(); } for (let i = 0; i < 7; i++) { const b = -Math.PI / 2 + .95 + i / 6 * (TAU - 1.9); g.beginPath(); g.arc(Math.cos(b) * r * .8, Math.sin(b) * r, r * .07, 0, TAU); g.fillStyle = '#14181d'; g.fill(); } g.restore(); }
/** Деревянная кружка с пеной: дно в нуле. @param {G} g @param {number} s @param {number} foam */
export function mug(g, s, foam) {
  g.beginPath(); g.arc(s * .52, -s * .52, s * .34, -1.35, 1.35); g.strokeStyle = DARK; g.lineWidth = s * .2; g.stroke(); g.strokeStyle = '#8d9aab'; g.lineWidth = s * .12; g.stroke();
  g.beginPath(); g.roundRect(-s * .5, -s, s, s, s * .08); ink(g, '#a86c3a', 1.8); g.strokeStyle = 'rgba(58, 30, 14, .7)'; g.lineWidth = 1.4; for (const x of [-.25, 0, .25]) { g.beginPath(); g.moveTo(s * x, -s * .98); g.lineTo(s * x, 0); g.stroke(); } g.fillStyle = 'rgba(255, 214, 150, .28)'; g.fillRect(-s * .42, -s * .98, s * .14, s * .96); for (const y of [-.84, -.18]) { g.beginPath(); g.roundRect(-s * .54, s * y, s * 1.08, s * .13, s * .03); ink(g, '#8d9aab', 1.2); }
  if (foam > 0) { g.beginPath(); for (let i = 0; i < 5; i++) { const x = mix(-s * .42, s * .42, i / 4); g.moveTo(x + s * .17 * foam, -s * 1.02); g.arc(x, -s * (1.02 + .05 * (i % 2)), s * .17 * foam, 0, TAU); } g.fillStyle = '#fff6df'; g.fill(); g.strokeStyle = 'rgba(120, 88, 50, .55)'; g.lineWidth = 1.2; g.stroke(); g.fillStyle = '#fff6df'; g.fillRect(-s * .42, -s * 1.03, s * .84, s * .08); }
}
/** Игла вдоль x: остриё в нуле. @param {G} g @param {number} L */
export function needle(g, L) { g.lineCap = 'round'; for (const [w, c] of /** @type {[number, string][]} */ ([[.11, DARK], [.065, '#dfe7f0'], [.02, '#ffffff']])) { g.beginPath(); g.moveTo(-L, 0); g.lineTo(0, 0); g.strokeStyle = c; g.lineWidth = L * w; g.stroke(); } g.beginPath(); g.ellipse(-L * .93, 0, L * .05, L * .018, 0, 0, TAU); g.fillStyle = DARK; g.fill(); }
/** Камень неправильной формы. @param {G} g @param {number} r @param {number} a @param {number} seed @param {string[]} [c] */
export function rock(g, r, a, seed, c = ['#cbbfae', '#8d8072', '#514840', '#1e1a18']) { const h = (/** @type {number} */ i) => { const s = Math.sin(seed * 12.9 + i * 78.2) * 43758.5; return s - Math.floor(s); }, n = 9, p = Array.from({ length: n }, (_, i) => { const b = i / n * TAU, z = r * (.78 + .3 * h(i)); return /** @type {P} */ ([Math.cos(b) * z, Math.sin(b) * z]); }); g.save(); g.rotate(a); poly(g, p, true); ink(g, c[1], 1.8, c[3]); poly(g, [p[4], p[5], p[6], p[7], [r * .1, -r * .2], [-r * .3, r * .06]], true); g.fillStyle = c[0]; g.fill(); poly(g, [p[1], p[2], p[3], [-r * .1, r * .35], [r * .3, r * .2]], true); g.fillStyle = c[2]; g.fill(); g.restore(); }

// ── ОГОНЬ ──

/** Пламя стоит на отрезке: языки рвутся вверх, у корня светлые. Концы отрезка сходят на нет. @param {G} g @param {P} a @param {P} b @param {number} h высота языков @param {number} t @param {string[]} [c] край, тело, ядро */
export function blaze(g, a, b, h, t, c = ['214, 62, 22', '255, 146, 36', '255, 236, 164']) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 2 || h < 1) return; const n = Math.max(10, Math.round(L / 2.6)); g.save();
  for (const [k, al, col, v] of /** @type {[number, number, string, number][]} */ ([[1.25, .72, c[0], 0], [.86, .85, c[1], 2.1], [.4, .92, c[2], 4.4]])) {
    g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; g.lineTo(mix(a[0], b[0], u), mix(a[1], b[1], u) + h * .16 * k * Math.sin(u * Math.PI)); }
    for (let i = n; i >= 0; i--) { const u = i / n, s = u * L, e = Math.sin(u * Math.PI) ** .45, q = .5 + .28 * Math.sin(s / 11 + t / 88 + v) + .22 * Math.sin(s / 6.2 - t / 61 + v * 2), y = h * k * e * (.3 + .6 * q ** 1.4), lean = Math.sin(t / 130 + s / 30) * h * .16 * q; g.lineTo(mix(a[0], b[0], u) + lean * k, mix(a[1], b[1], u) - y); }
    g.closePath(); g.fillStyle = `rgba(${col}, ${al})`; g.fill();
  }
  g.restore();
}
/** Осколки клинка: многоугольники, что вместе складываются в клинок длины L. @param {number} L @param {number} b @param {number} n @returns {P[][]} */
export function pieces(L, b, n) {
  const cut = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, j = i && i < n ? Math.sin(i * 7.7) * .035 : 0; return [(u + j) * L, (u - j * 1.7) * L]; }), h = (/** @type {number} */ x) => b * (x > L * .84 ? Math.max(0, 1 - (x / L - .84) / .16) : 1), l = /** @type {P[][]} */ ([]);
  for (let i = 0; i < n; i++) { const [a, c] = cut[i], [d, e] = cut[i + 1], m = Math.sin(i * 3.1) * b * .3; l.push([[a, -h(a)], [d, -h(d)], [(d + e) / 2, m], [(a + c) / 2, Math.sin((i - 1) * 3.1) * b * .3 * (i ? 1 : 0)]], [[(a + c) / 2, Math.sin((i - 1) * 3.1) * b * .3 * (i ? 1 : 0)], [(d + e) / 2, m], [e, h(e)], [c, h(c)]]); }
  return l;
}

// ── ЩИТ, РЕМЕНЬ, ЗНАМЯ ──

/** Большой щит сбоку: выпуклой стороной вдоль x, высота H, середина в нуле. @param {G} g @param {number} H @param {number} b толщина @param {number} [hot] край раскалён */
export function bulwark(g, H, b, hot = 0) {
  const h = H / 2; g.lineCap = 'round'; for (const y of [-h * .42, h * .42]) { g.beginPath(); g.moveTo(-b * .2, y); g.lineTo(-b * 1.5, y * .5); g.strokeStyle = DARK; g.lineWidth = b * .62; g.stroke(); g.strokeStyle = '#7a5030'; g.lineWidth = b * .36; g.stroke(); }
  g.beginPath(); g.moveTo(-b * .5, -h); g.quadraticCurveTo(b * 1.9, 0, -b * .5, h); g.lineTo(-b * 1.35, h * .97); g.quadraticCurveTo(b * .7, 0, -b * 1.35, -h * .97); g.closePath(); const l = g.createLinearGradient(-b, 0, b, 0); l.addColorStop(0, '#5a3820'); l.addColorStop(.5, '#a8713f'); l.addColorStop(1, '#d9a468'); ink(g, l, 1.7, '#2a170c');
  for (const [w, c] of /** @type {[number, string][]} */ ([[.62, DARK], [.4, '#8f9bb0'], [.12, '#f2f6fb']])) { g.beginPath(); g.moveTo(-b * .5, -h); g.quadraticCurveTo(b * 1.9, 0, -b * .5, h); g.strokeStyle = c; g.lineWidth = b * w; g.stroke(); } if (hot > 0) { g.beginPath(); g.moveTo(-b * .3, -h * .8); g.quadraticCurveTo(b * 1.7, 0, -b * .3, h * .8); g.strokeStyle = `rgba(255, 120, 40, ${.85 * hot})`; g.lineWidth = b * .5; g.stroke(); g.strokeStyle = `rgba(255, 232, 170, ${.7 * hot})`; g.lineWidth = b * .16; g.stroke(); }
  g.beginPath(); g.ellipse(b * .85, 0, b * .72, h * .2, 0, 0, TAU); ink(g, roundel(g, h * .2, METAL.steel), 1.6);
}
/** Кожаный ремень от x0 до x1 на высоте y, пряжка у bx. @param {G} g @param {number} x0 @param {number} x1 @param {number} y @param {number} b @param {number} bx @param {(x: number) => number} [sag] */
export function strap(g, x0, x1, y, b, bx, sag = () => 0) {
  if (x1 - x0 < 2) return; const n = 24, p = Array.from({ length: n + 1 }, (_, i) => { const x = mix(x0, x1, i / n); return /** @type {P} */ ([x, y + sag(x)]); }), up = p.map(([x, z]) => /** @type {P} */ ([x, z - b])), lo = p.map(([x, z]) => /** @type {P} */ ([x, z + b])).reverse();
  poly(g, [...up, ...lo], true); const l = g.createLinearGradient(0, y - b, 0, y + b); l.addColorStop(0, '#b57a45'); l.addColorStop(.35, '#8f5a30'); l.addColorStop(1, '#4f2e18'); ink(g, l, 1.7, '#24130a'); g.setLineDash([b * .55, b * .5]); g.strokeStyle = 'rgba(255, 224, 176, .7)'; g.lineWidth = Math.max(1, b * .14); for (const s of [-.68, .68]) { poly(g, p.map(([x, z]) => /** @type {P} */ ([x, z + b * s]))); g.stroke(); } g.setLineDash([]);
  if (bx > x0 + b && bx < x1 - b) { const z = y + sag(bx); for (const [w, c] of /** @type {[number, string][]} */ ([[.62, METAL.brass[3]], [.4, METAL.brass[1]], [.12, METAL.brass[0]]])) { g.beginPath(); g.roundRect(bx - b * 1.05, z - b * 1.45, b * 2.1, b * 2.9, b * .4); g.strokeStyle = c; g.lineWidth = b * w; g.stroke(); } g.beginPath(); g.moveTo(bx - b * 1.05, z); g.lineTo(bx + b * 1.15, z); g.strokeStyle = METAL.brass[3]; g.lineWidth = b * .46; g.stroke(); g.strokeStyle = METAL.brass[0]; g.lineWidth = b * .22; g.stroke(); }
}
/** Лучистый знак из восьми клиньев. @param {G} g @param {number} r @param {string} c */
export function burst(g, r, c) { for (let i = 0; i < 8; i++) at(g, 0, 0, i * TAU / 8, 1, 1, () => { const R = i % 2 ? r * .74 : r; poly(g, [[R, 0], [r * .3, -r * .15], [r * .22, 0], [r * .3, r * .15]], true); g.fillStyle = c; g.fill(); }); g.beginPath(); g.arc(0, 0, r * .2, 0, TAU); g.fillStyle = c; g.fill(); }
