// ВЕЩИ ВОЛШЕБНИКА (заход 3, порция 5.8): чем рисуют сцены wizard-*.js и броски wizard-rolls.js. Сценарии словами: wizard.js.
//
// ВЕЩЕСТВА ЧАСТИ, их нельзя спутать:
//  наваждение — светлая линия без толщи, сквозь неё видно лист;
//  камень преобразователя — гладкий рубиновый желвак, свет в нём стоит внутри;
//  живая книга — призрачная бумага, холодная, с тёплыми чернилами;
//  время — тонкая серебряная черта и отпечатки мгновений;
//  тяжесть рисуется самими плитками, своей вещи у неё нет.

import { clamp, mix } from '../kit.js';
import { at, ink, poly, TAU } from './bard-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
/** Отрезок времени парой. @param {[number, number]} t @returns {[number, number]} */
export const span = (t) => t;

export const DARK = '#17141f';
/** Одно и то же случайное число для i. @param {number} i */
export const hash = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
/** Растяжка цвета вдоль отрезка. @param {G} g @param {number} x0 @param {number} y0 @param {number} x1 @param {number} y1 @param {string[]} c */
export const wash = (g, x0, y0, x1, y1, c) => { const l = g.createLinearGradient(x0, y0, x1, y1); c.forEach((v, i) => l.addColorStop(i / (c.length - 1), v)); return l; };
/** Мягкая линия через точки. @param {G} g @param {P[]} p */
export function flow(g, p) { if (p.length < 2) return; g.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); g.lineTo(...p[p.length - 1]); }
/** Линия в несколько слоёв: сперва широкий тёмный, потом цвет. @param {G} g @param {P[]} pts @param {[number, string][]} coat */
export function line(g, pts, coat) { if (pts.length < 2) return; g.lineCap = g.lineJoin = 'round'; for (const [w, c] of coat) { g.beginPath(); flow(g, pts); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } }

// ── ИЛЛЮЗИЯ ──

/** Расписной щит декорации: лицом (снимок плитки) или изнанкой (картон с рейками). q — кусок в долях плитки. @param {G} g @param {CanvasImageSource} img @param {number} w @param {number} h @param {P[]} q @param {boolean} back */
export function flat(g, img, w, h, q, back) {
  g.save(); poly(g, q.map(([x, y]) => /** @type {P} */ ([x * w, y * h])), true); g.lineJoin = 'round'; g.strokeStyle = '#6b4a2b'; g.lineWidth = 4; g.stroke(); g.strokeStyle = '#d9b27c'; g.lineWidth = 2; g.stroke(); g.clip();
  if (!back) { g.fillStyle = '#5a4a80'; g.fillRect(-w / 2, -h / 2, w, h); g.globalAlpha *= .8; g.drawImage(img, -w / 2, -h / 2, w, h); g.globalAlpha /= .8; }
  else {
    g.fillStyle = '#c39a66'; g.fillRect(-w / 2, -h / 2, w, h); g.strokeStyle = 'rgba(94, 62, 32, .3)'; g.lineWidth = 1.2; for (let x = -w / 2; x < w / 2; x += 5) { g.beginPath(); g.moveTo(x, -h / 2); g.lineTo(x, h / 2); g.stroke(); }
    for (const [x0, y0, x1, y1] of [[-.5, -.36, .5, -.36], [-.5, .36, .5, .36], [-.3, -.5, -.3, .5], [.3, -.5, .3, .5], [-.3, .36, .3, -.36]]) for (const [lw, c] of /** @type {[number, string][]} */ ([[8, '#4a2f1a'], [5.4, '#9b6b3d'], [1.4, '#c99a63']])) { g.beginPath(); g.moveTo(x0 * w, y0 * h); g.lineTo(x1 * w, y1 * h); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); }
  }
  g.restore();
}
/** Очерк бочки, низ в нуле. @param {G} g @param {number} s рост */
const cask = (g, s) => { const a = s * .33, b = s * .43; g.beginPath(); g.moveTo(-a, 0); g.quadraticCurveTo(-b - s * .06, -s * .5, -a, -s); g.lineTo(a, -s); g.quadraticCurveTo(b + s * .06, -s * .5, a, 0); g.closePath(); };
/** Бочка из наваждения: одни светлые линии. @param {G} g @param {number} s @param {number} t @param {number} al */
export function dreamCask(g, s, t, al) {
  if (al <= 0) return; g.save(); g.globalAlpha *= al; const sh = (/** @type {number} */ y) => Math.sin(y * .16 + t / 90) * 1.8;
  g.lineCap = 'round'; for (const [w, c] of /** @type {[number, string][]} */ ([[5, 'rgba(126, 96, 230, .35)'], [1.9, '#cfe4ff']])) {
    g.strokeStyle = c; g.lineWidth = w; for (let i = -3; i <= 3; i++) { g.beginPath(); for (let j = 0; j <= 10; j++) { const u = j / 10, y = -s * u, x = i / 3 * s * (.33 + .13 * Math.sin(u * Math.PI)); g.lineTo(x + sh(y), y); } g.stroke(); }
    for (const u of [0, .2, .8, 1]) { const r = s * (.33 + .13 * Math.sin(u * Math.PI)); g.beginPath(); g.ellipse(sh(-s * u), -s * u, r, r * .2, 0, 0, u < .5 ? Math.PI : TAU); g.stroke(); }
  }
  g.restore();
}
/** Настоящая бочка: клёпки, обручи, крышка. @param {G} g @param {number} s */
export function realCask(g, s) {
  cask(g, s); ink(g, wash(g, -s * .45, 0, s * .45, 0, ['#6b3f20', '#c98a4a', '#e0a963', '#a8672f', '#532e16']), 2); g.save(); g.clip(); g.strokeStyle = 'rgba(50, 26, 12, .65)'; g.lineWidth = 1.4;
  for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * s * .13, 0); g.quadraticCurveTo(i * s * .19, -s * .5, i * s * .13, -s); g.stroke(); }
  for (const u of [.18, .8]) { const r = s * (.36 + .13 * Math.sin(u * Math.PI)); for (const [w, c] of /** @type {[number, string][]} */ ([[s * .12, DARK], [s * .085, '#7d8799'], [s * .025, '#dbe3ee']])) { g.beginPath(); g.ellipse(0, -s * u - r * .12, r, r * .2, 0, 0, Math.PI); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } }
  g.restore(); g.beginPath(); g.ellipse(0, -s, s * .33, s * .075, 0, 0, TAU); ink(g, '#b67a40', 1.8); g.beginPath(); g.ellipse(0, -s, s * .25, s * .05, 0, 0, TAU); g.strokeStyle = 'rgba(60, 32, 14, .6)'; g.lineWidth = 1.2; g.stroke();
}

// ── НЕКРОМАНТИЯ ──

/** Колос жизни, корень в нуле, растёт вверх. @param {G} g @param {number} h @param {number} lean @param {number} [al] */
export function ear(g, h, lean, al = 1) {
  if (h < 3) return; g.save(); g.globalAlpha *= al; const X = (/** @type {number} */ u) => lean * u * u * h * .4;
  for (const [w, c] of /** @type {[number, string][]} */ ([[3.6, '#24401f'], [1.7, '#c9f08a']])) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(X(.5) * .6, -h * .5, X(1), -h); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); }
  for (let i = 0; i < 9; i++) { const u = .56 + i * .052, r = h * .085; for (const m of i === 8 ? [0] : [-1, 1]) at(g, X(u) + m * r * .8, -h * u, lean * .5 + m * .55, 1, 1, () => { g.beginPath(); g.ellipse(0, 0, r * .52, r * 1.15, 0, 0, TAU); ink(g, m < 0 ? '#e6ffb0' : '#a6dc5e', 1.1, '#24401f'); }); }
  g.restore();
}
/** Жнецкий серп из чёрного железа: рукоять в нуле, лезвие дугой. @param {G} g @param {number} r */
export function sickle(g, r) {
  g.beginPath(); g.arc(r * .55, 0, r, -2.5, 1.35); g.arc(r * .42, -r * .02, r * .8, 1.2, -2.42, true); g.closePath(); ink(g, wash(g, -r, -r, r, r, ['#6f6a86', '#2b2838', '#0f0d16']), 1.8);
  g.beginPath(); g.arc(r * .42, -r * .02, r * .82, -2.3, 1.1); g.strokeStyle = '#d6ffb0'; g.lineWidth = 1.8; g.stroke();
  g.save(); g.translate(r * .72, r * .98); g.rotate(1.25); g.beginPath(); g.roundRect(-r * .1, -r * .13, r * .95, r * .26, r * .1); ink(g, '#5a4032', 1.7); g.strokeStyle = '#a5805a'; g.lineWidth = 1.3; for (const x of [.25, .42, .59]) { g.beginPath(); g.moveTo(r * x, -r * .12); g.lineTo(r * (x + .07), r * .12); g.stroke(); } g.restore();
}
/** Узел поводка в нуле и обрывок нити: чужой, пока rgb красный. way — куда его относит, q — сколько обрывка цело 0…1. @param {G} g @param {number} r @param {string} rgb @param {number} lit @param {number} way @param {number} q */
export function tether(g, r, rgb, lit, way, q) {
  if (lit <= 0) return; g.save(); g.globalAlpha *= lit; const L = r * 6 * q;
  if (L > 1) { const pts = /** @type {P[]} */ ([]); for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([way * L * u * u * .8 + Math.sin(u * 5 + way * 3) * r * .5 * u, L * u * (1 - .35 * Math.abs(way) * u)]); } line(g, pts, [[r * .95, 'rgba(12, 10, 15, .8)'], [r * .5, `rgb(${rgb})`]]); const [x, y] = pts[8]; for (const e of [.5, -.5]) line(g, [[x, y], [x + r * e, y + r * .8]], [[r * .25, `rgb(${rgb})`]]); }
  const l = g.createRadialGradient(0, 0, 0, 0, 0, r * 2.2); l.addColorStop(0, `rgba(${rgb}, .6)`); l.addColorStop(1, `rgba(${rgb}, 0)`); g.fillStyle = l; g.fillRect(-r * 2.2, -r * 2.2, r * 4.4, r * 4.4);
  for (const m of [-1, 1]) { g.beginPath(); g.ellipse(m * r * .28, 0, r * .8, r * .42, m * .6, 0, TAU); g.strokeStyle = '#0c0a0f'; g.lineWidth = r * .62; g.stroke(); g.strokeStyle = `rgb(${rgb})`; g.lineWidth = r * .32; g.stroke(); }
  g.restore();
}

// ── ПРЕОБРАЗОВАНИЕ ──

/** Камень: свет, тело, глубина, край. */
export const RUBY = ['#ffd9cf', '#f0415a', '#8d0f38', '#2d0616'];
/** Во что красится камень с новым свойством. @type {Record<string, string[]>} */
export const TINT = { dark: ['#e6e0ff', '#7a68d8', '#2f2470', '#0e0a2a'], speed: ['#ffffff', '#6fe0ff', '#1b7fb0', '#06283c'], con: ['#fff0d2', '#c9955a', '#6e4320', '#241206'], acid: ['#fbffd0', '#b7e23c', '#5c8416', '#1a2a05'], cold: ['#ffffff', '#a6d8ff', '#4a86c4', '#10294a'], fire: ['#fff6c4', '#ff9a32', '#b8330f', '#3a0c04'], elec: ['#ffffff', '#8fb8ff', '#3a55d0', '#0d1448'], snd: ['#ffffff', '#c7d0dd', '#6d7a90', '#1d2431'] };
/** Гладкий желвак камня. Нуль в середине. @param {G} g @param {number} r @param {number} a @param {string[]} c @param {number} [lit] */
export function stone(g, r, a, c, lit = 0) {
  if (r <= .5) return; g.save(); g.rotate(a); const path = () => { g.beginPath(); g.moveTo(-r * .98, r * .08); g.bezierCurveTo(-r * .98, -r * .8, -r * .2, -r * 1.02, r * .3, -r * .84); g.bezierCurveTo(r * 1.02, -r * .6, r * 1.08, r * .12, r * .82, r * .5); g.bezierCurveTo(r * .5, r * .94, -r * .3, r * .96, -r * .66, r * .72); g.bezierCurveTo(-r * .9, r * .55, -r * .98, r * .4, -r * .98, r * .08); g.closePath(); };
  path(); const l = g.createRadialGradient(r * .25, r * .3, r * .05, 0, 0, r * 1.1); l.addColorStop(0, lit > .5 ? '#ffffff' : c[0]); l.addColorStop(.35, c[1]); l.addColorStop(1, c[2]); ink(g, l, Math.max(1.5, r * .11), c[3]);
  g.save(); path(); g.clip(); g.beginPath(); g.moveTo(-r, r * .3); g.quadraticCurveTo(-r * .1, -r * .05, r, -r * .35); g.strokeStyle = `rgba(255, 255, 255, ${.22 + .4 * lit})`; g.lineWidth = r * .13; g.stroke(); g.restore();
  g.restore(); g.beginPath(); g.ellipse(-r * .35, -r * .48, r * .28, r * .15, -.6, 0, TAU); g.fillStyle = 'rgba(255, 255, 255, .85)'; g.fill();
}
/** Половинка лопнувшей корки: m = −1 левая, 1 правая. @param {G} g @param {number} r @param {number} m @param {string[]} c */
export function husk(g, r, m, c) { g.beginPath(); g.moveTo(0, -r); for (let i = 1; i < 5; i++) g.lineTo((i % 2 ? 1 : -1) * r * .16, -r + i * r * .4); g.lineTo(0, r * .94); g.quadraticCurveTo(m * r * 1.12, r * .8, m * r * 1.02, 0); g.quadraticCurveTo(m * r * .98, -r * .84, 0, -r); g.closePath(); ink(g, wash(g, 0, -r, 0, r, [c[1], c[2]]), 1.6, c[3]); }
/** Пипетка алхимика: кончик в нуле, тянется вверх; pinch — грушу сжали. @param {G} g @param {number} L @param {number} b @param {number} pinch @param {string} juice @param {number} fill */
export function dropper(g, L, b, pinch, juice, fill) {
  const tube = () => { g.beginPath(); g.moveTo(-b * .26, 0); g.lineTo(-b * .32, -L * .16); g.quadraticCurveTo(-b, -L * .22, -b, -L * .32); g.lineTo(-b, -L * .66); g.lineTo(b, -L * .66); g.lineTo(b, -L * .32); g.quadraticCurveTo(b, -L * .22, b * .32, -L * .16); g.lineTo(b * .26, 0); g.closePath(); };
  tube(); g.fillStyle = 'rgba(206, 230, 240, .34)'; g.fill(); g.save(); tube(); g.clip(); g.fillStyle = juice; g.fillRect(-b, -L * mix(.1, .6, fill), b * 2, L); g.restore(); tube(); g.strokeStyle = DARK; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = '#e8f6fc'; g.lineWidth = 1.3; g.stroke(); g.beginPath(); g.moveTo(-b * .5, -L * .3); g.lineTo(-b * .5, -L * .6); g.strokeStyle = 'rgba(255, 255, 255, .8)'; g.lineWidth = b * .24; g.stroke();
  g.beginPath(); g.roundRect(-b * 1.2, -L * .74, b * 2.4, L * .09, 2); ink(g, '#d5a349', 1.5); const W = b * mix(1.25, .8, pinch); g.beginPath(); g.moveTo(-b * .9, -L * .73); g.bezierCurveTo(-W * 1.5, -L * .82, -W * 1.3, -L, 0, -L * 1.01); g.bezierCurveTo(W * 1.3, -L, W * 1.5, -L * .82, b * .9, -L * .73); g.closePath(); ink(g, '#a4383c', 1.7); g.beginPath(); g.ellipse(-W * .45, -L * .88, W * .16, L * .045, .2, 0, TAU); g.fillStyle = 'rgba(255, 226, 214, .75)'; g.fill();
}
/** Из чего стала плитка. @type {Record<string, (g: G, w: number, h: number) => void>} */
const STUFF = {
  wood(g, w, h) { g.fillStyle = wash(g, 0, 0, 0, h, ['#c98f52', '#8d5528']); g.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) { const y = h * (i + .5) / 3; g.strokeStyle = 'rgba(70, 34, 12, .5)'; g.lineWidth = 1.3; for (let j = -2; j <= 2; j++) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + j * h * .055 + Math.sin(x * .035 + i * 2.4) * h * .05 * (1 + .4 * j)); g.stroke(); } g.beginPath(); g.ellipse(w * (.2 + hash(i + 3) * .6), y, h * .1, h * .045, 0, 0, TAU); g.fillStyle = '#5b3014'; g.fill(); if (i) { g.fillStyle = '#3a1d0c'; g.fillRect(0, h * i / 3 - 1.2, w, 2.4); } } },
  stone(g, w, h) { g.fillStyle = wash(g, 0, 0, w * .3, h, ['#b7b3ab', '#77736d']); g.fillRect(0, 0, w, h); for (let i = 0; i < 150; i++) { g.fillStyle = i % 2 ? 'rgba(255, 255, 255, .28)' : 'rgba(30, 28, 28, .3)'; const s = 1 + hash(i) * 2.6; g.fillRect(hash(i * 2 + 1) * w, hash(i * 3 + 2) * h, s, s * .8); } for (let i = 0; i < 4; i++) { g.beginPath(); let x = w * (.1 + .27 * i), y = 0; g.moveTo(x, y); while (y < h) { x += (hash(i * 9 + y) - .45) * 14; y += h * .2; g.lineTo(x, y); } g.strokeStyle = 'rgba(38, 34, 34, .5)'; g.lineWidth = 1.4; g.stroke(); } },
  silver(g, w, h) { g.fillStyle = wash(g, 0, 0, w * .25, h, ['#ffffff', '#b8c4d6', '#e9eff8', '#8290a8']); g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(86, 98, 122, .4)'; g.lineWidth = 1; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, h * i / 9); g.lineTo(w, h * (i / 9 + .03)); g.stroke(); } },
  gold(g, w, h) { g.fillStyle = wash(g, 0, 0, w * .3, h, ['#fff4c2', '#eab54a', '#c07f20', '#f6d57e']); g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(hash(i * 2 + 5) * w, hash(i * 3 + 6) * h, 2 + hash(i) * 5, 0, TAU); g.strokeStyle = 'rgba(255, 246, 206, .22)'; g.lineWidth = 1.2; g.stroke(); } },
};
/**
 * Плитка из другого вещества: рисунок и слова на ней вырезаны рельефом. Возвращает холст. @param {HTMLCanvasElement} img снимок @param {number} w @param {number} h @param {'wood' | 'stone' | 'silver' | 'gold'} kind
 */
export function carved(img, w, h, kind) {
  const s = 2, W = Math.ceil(w * s), H = Math.ceil(h * s), c = document.createElement('canvas'), g = /** @type {G} */ (c.getContext('2d')); c.width = W; c.height = H; g.save(); g.scale(s, s); STUFF[kind](g, w, h); g.restore();
  // рельеф: снимок светом, со сдвигом на толщину; потом тёмная кромка по кругу
  const bump = document.createElement('canvas'), b = /** @type {G} */ (bump.getContext('2d')); bump.width = W; bump.height = H; b.filter = 'grayscale(1) contrast(2.4) brightness(1.15)'; b.drawImage(img, 0, 0, W, H); b.filter = 'none';
  g.globalCompositeOperation = 'multiply'; g.globalAlpha = .28; g.filter = 'invert(1)'; g.drawImage(bump, s * 1.1, s * 1.1); g.filter = 'none'; g.globalCompositeOperation = 'screen'; g.globalAlpha = .38; g.drawImage(bump, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.beginPath(); g.roundRect(s, s, W - s * 2, H - s * 2, 9 * s); g.strokeStyle = 'rgba(20, 14, 12, .75)'; g.lineWidth = s * 2.4; g.stroke(); g.beginPath(); g.roundRect(s * 2.6, s * 2.6, W - s * 5.2, H - s * 5.2, 7.6 * s); g.strokeStyle = 'rgba(255, 255, 255, .5)'; g.lineWidth = s; g.stroke();
  g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0, W, H); return c;
}
/** Половина глиняной формы: m = −1 левая (полость справа), 1 правая. Нуль в середине плитки w×h. @param {G} g @param {number} w @param {number} h @param {number} m @param {number} heat */
export function mold(g, w, h, m, heat) {
  const W = w / 2 + 15, H = h / 2 + 13; g.save(); g.scale(m, 1); poly(g, [[0, -H], [W * .7, -H * 1.04], [W * .97, -H * .84], [W, H * .7], [W * .9, H * 1.02], [0, H]], true); ink(g, wash(g, 0, -H, 0, H, ['#c58e6c', '#9a5f44', '#6b3a2a']), 2.4, '#2b130c');
  g.strokeStyle = 'rgba(56, 22, 12, .5)'; g.lineWidth = 1.5; for (const [x, y, l] of [[.3, -.6, .2], [.62, .3, .18], [.2, .62, .3], [.74, -.3, .12]]) { g.beginPath(); g.moveTo(W * x, H * y); g.lineTo(W * (x + l), H * (y + .1)); g.stroke(); }
  // обруч стяжки и литник
  for (const [lw, c] of /** @type {[number, string][]} */ ([[8, DARK], [5, '#6f7788'], [1.4, '#cbd4e0']])) { g.beginPath(); g.moveTo(W * .55, -H * 1.03); g.lineTo(W * .55, H * 1.02); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); }
  if (heat > 0) { g.beginPath(); g.moveTo(0, -H); g.lineTo(0, H); g.strokeStyle = `rgba(255, 150, 50, ${heat})`; g.lineWidth = 9; g.stroke(); g.strokeStyle = `rgba(255, 244, 200, ${heat})`; g.lineWidth = 3.4; g.stroke(); }
  g.restore();
}
/** Колодец под плиткой: стенки уходят в глубину, dep — глубина 0…1. @param {G} g @param {{l: number, t: number, w: number, h: number, x: number, y: number}} p @param {number} dep */
export function shaft(g, p, dep) {
  if (dep <= .01) return; const N = 6, z = (/** @type {number} */ q) => mix(1, .34, q * dep); g.save(); g.beginPath(); g.roundRect(p.l, p.t, p.w, p.h, 9); g.fillStyle = '#0b0910'; g.fill(); g.clip();
  for (let i = 0; i < N; i++) { const a = z(i / N), b = z((i + 1) / N), q = i / N, W = p.w / 2, H = p.h / 2; for (const [k, s] of /** @type {[number, number][]} */ ([[0, .8], [1, 1], [2, .62], [3, .5]])) { const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]], [x0, y0] = c[k], [x1, y1] = c[(k + 1) % 4], v = s * (1 - q * .82); poly(g, [[p.x + x0 * W * a, p.y + y0 * H * a], [p.x + x1 * W * a, p.y + y1 * H * a], [p.x + x1 * W * b, p.y + y1 * H * b], [p.x + x0 * W * b, p.y + y0 * H * b]], true); g.fillStyle = `rgb(${Math.round((i % 2 ? 96 : 118) * v)}, ${Math.round((i % 2 ? 82 : 98) * v)}, ${Math.round((i % 2 ? 98 : 108) * v)})`; g.fill(); } }
  g.restore(); g.beginPath(); g.roundRect(p.l, p.t, p.w, p.h, 9); g.strokeStyle = '#d8cbb6'; g.lineWidth = 1.8; g.stroke();
}
/** Старость плитки: желтизна, морщины, паутина, обитые углы. Возвращает холст. @param {HTMLCanvasElement} img @param {number} w @param {number} h */
export function aged(img, w, h) {
  const s = 2, c = document.createElement('canvas'), g = /** @type {G} */ (c.getContext('2d')); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); g.scale(s, s); g.filter = 'grayscale(.8) sepia(.7) brightness(.82) contrast(.85)'; g.drawImage(img, 0, 0, w, h); g.filter = 'none'; g.fillStyle = 'rgba(178, 148, 96, .34)'; g.fillRect(0, 0, w, h);
  g.lineCap = 'round'; for (let i = 0; i < 9; i++) { let x = w * hash(i * 5 + 2), y = hash(i) < .5 ? 0 : h, a = y ? -1.57 : 1.57; const pts = /** @type {P[]} */ ([[x, y]]); for (let j = 0; j < 5; j++) { a += (hash(i * 13 + j) - .5) * 1.7; x += Math.cos(a) * h * .16; y += Math.sin(a) * h * .16; pts.push([x, y]); } for (const [lw, k] of /** @type {[number, string][]} */ ([[2.2, 'rgba(48, 28, 14, .8)'], [.8, 'rgba(255, 236, 196, .45)']])) { poly(g, pts); g.strokeStyle = k; g.lineWidth = lw; g.stroke(); } }
  // паутина в углу
  g.strokeStyle = 'rgba(240, 238, 232, .75)'; g.lineWidth = .9; const R = h * .62; for (let i = 0; i <= 4; i++) { const a = i / 4 * 1.57; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); g.stroke(); if (i) for (const q of [.35, .62, .9]) { const b = a - 1.57 / 4, m = (a + b) / 2; g.beginPath(); g.moveTo(Math.cos(b) * R * q, Math.sin(b) * R * q); g.quadraticCurveTo(Math.cos(m) * R * q * .8, Math.sin(m) * R * q * .8, Math.cos(a) * R * q, Math.sin(a) * R * q); g.stroke(); } }
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 16; i++) { const e = i % 4, q = hash(i * 7 + 3), r = 2 + hash(i + 40) * 5; g.beginPath(); g.arc(e === 0 ? q * w : e === 1 ? w : e === 2 ? q * w : 0, e === 0 ? 0 : e === 1 ? q * h : e === 2 ? h : q * h, r, 0, TAU); g.fill(); }
  g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0, w, h); return c;
}

// ── КЛИНОК ──

/** Нотный стан: пять светлых линий вдоль пути. pts — точки с нормалью [x, y, nx, ny]. @param {G} g @param {number[][]} pts @param {number} gap @param {number} al @param {number} [taper] сужается к началу */
export function stave(g, pts, gap, al, taper = 1) {
  if (pts.length < 3 || al <= 0) return; g.save(); g.globalAlpha *= al; g.lineCap = g.lineJoin = 'round'; const N = pts.length - 1;
  for (const [w, c] of /** @type {[number, string][]} */ ([[4.2, 'rgba(24, 60, 84, .55)'], [1.7, '#c8f4ff']])) for (let e = -2; e <= 2; e++) { g.beginPath(); pts.forEach(([x, y, nx, ny], i) => { const z = e * gap * mix(1, taper, 1 - i / N); g.lineTo(x + nx * z, y + ny * z); }); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
  g.restore();
}
/** Нота: головка в нуле, хвост вверх. @param {G} g @param {number} s @param {number} kind 0 четверть, 1 восьмая, 2 две под ребром */
export function note(g, s, kind) {
  const head = (/** @type {number} */ x) => { g.beginPath(); g.ellipse(x, 0, s * .36, s * .26, -.35, 0, TAU); ink(g, '#fff3cc', 1.4); }, stem = (/** @type {number} */ x) => { for (const [w, c] of /** @type {[number, string][]} */ ([[4, DARK], [1.9, '#fff3cc']])) { g.beginPath(); g.moveTo(x + s * .32, -s * .08); g.lineTo(x + s * .32, -s * 1.25); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); } };
  stem(0); if (kind === 2) { stem(s); poly(g, [[s * .32, -s * 1.3], [s * 1.32, -s * 1.3], [s * 1.32, -s * 1.05], [s * .32, -s * 1.05]], true); ink(g, '#fff3cc', 1.2); head(s); } if (kind === 1) { g.beginPath(); g.moveTo(s * .32, -s * 1.25); g.quadraticCurveTo(s * .9, -s, s * .7, -s * .5); g.quadraticCurveTo(s * .75, -s * .8, s * .32, -s * .88); g.closePath(); ink(g, '#fff3cc', 1.2); } head(0);
}

// ── ПИСЦЫ ──

/** Призрачная бумага: свет, тело, тень, край, чернила. */
export const PAGE = ['#f6fffb', '#bfeee6', '#5fa8ab', '#143c46', '#f7a53c'];
/** Живая книга: корешок в нуле, страницы машут, как крылья. s — полуширина, flap −1…1, look — куда она слушает: строки с той стороны разгораются, закладку относит прочь. al. @param {G} g @param {number} s @param {number} flap @param {number} look @param {number} [al] */
export function mindBook(g, s, flap, look, al = 1) {
  if (al <= 0 || s < 1) return; g.save(); g.globalAlpha *= al; const l = g.createRadialGradient(0, 0, 0, 0, 0, s * 2.1); l.addColorStop(0, 'rgba(196, 255, 242, .5)'); l.addColorStop(1, 'rgba(120, 220, 214, 0)'); g.fillStyle = l; g.fillRect(-s * 2.1, -s * 2.1, s * 4.2, s * 4.2);
  for (const m of [-1, 1]) for (let i = 2; i >= 0; i--) { const u = flap * (1 - i * .22), X = m * s * (1.02 - Math.abs(u) * .24 - i * .07), Y = -u * s * .72; g.beginPath(); g.moveTo(0, -s * .44); g.quadraticCurveTo(X * .5, -s * .6 + Y * .35, X, -s * .5 + Y); g.lineTo(X * .96, s * .4 + Y); g.quadraticCurveTo(X * .5, s * .3 + Y * .35, 0, s * .5); g.closePath(); ink(g, i ? (i > 1 ? PAGE[2] : PAGE[1]) : wash(g, 0, 0, X, Y, [PAGE[1], PAGE[0]]), 1.6, PAGE[3]); if (!i) { const on = clamp(m * look), warm = `rgb(${[20, 60, 70].map((v, c) => Math.round(mix(v, [226, 112, 14][c], on))).join(', ')})`; g.strokeStyle = warm; g.lineWidth = Math.max(1, s * (.045 + .045 * on)); g.globalAlpha = al * (.5 + .5 * on); for (let j = 0; j < 4; j++) { const y = -s * .28 + j * s * .19; g.beginPath(); g.moveTo(X * .3, y + Y * .22); g.quadraticCurveTo(X * .55, y - s * .05 + Y * .4, X * (j % 2 ? .74 : .86), y - s * .02 + Y * .8); g.stroke(); } g.globalAlpha = al; } }
  g.beginPath(); g.roundRect(-s * .06, -s * .5, s * .12, s * 1.06, s * .05); ink(g, PAGE[2], 1.3, PAGE[3]);
  const sw = -look * s * .3; g.beginPath(); g.moveTo(-s * .09, s * .42); g.quadraticCurveTo(-s * .09 + sw * .2, s * .8, sw - s * .1, s * 1.22); g.lineTo(sw + s * .01, s * 1.1); g.lineTo(sw + s * .12, s * 1.2); g.quadraticCurveTo(s * .1 + sw * .3, s * .8, s * .09, s * .42); g.closePath(); ink(g, PAGE[4], 1.3, '#5a2c08');
  g.restore();
}
/** Двенадцать букв: каждая из штрихов, штрих это начало и дуги (опора, конец). */
const GLYPH = [
  [[-.4, -.9, -.4, 0, -.4, .9], [-.4, -.1, .5, -.6, .5, .1, .5, .8, -.1, .8]], [[.5, -.8, -.7, -1, -.5, 0, -.4, .9, .5, .7], [-.5, 0, 0, 0, .3, -.1]], [[0, -.9, -.7, -.2, 0, 0, .7, .3, 0, .9], [-.5, -.5, 0, -.8, .5, -.5]],
  [[-.5, -.8, 0, -.2, .5, -.8], [0, -.45, 0, .3, 0, .9], [-.3, .4, 0, .3, .3, .4]], [[-.5, .8, -.3, -1.2, 0, -.7, .3, -1.2, .5, .8]], [[.45, -.7, -.6, -1, -.4, -.2, -.1, .3, .4, .1, .6, 1, -.5, .8]],
  [[-.5, -.8, 0, -.9, .5, -.8], [.1, -.8, -.6, .3, .1, .8, .5, .8, .5, .4]], [[0, -.9, .8, 0, 0, .9, -.8, 0, 0, -.9], [-.1, 0, 0, 0, .1, 0]], [[-.4, -.9, -.6, .8, .1, .7, .7, .6, .3, -.9], [.3, .2, .5, .5, .6, .9]],
  [[-.5, -.4, 0, -1.3, .4, -.5, .5, .1, -.3, .1], [-.3, .1, .2, .3, .5, .9]], [[-.5, .9, -.2, 0, .5, -.9], [-.5, -.6, 0, 0, .5, .6]], [[.4, -.9, -.6, -.7, -.1, -.1, .3, .4, -.4, .9], [.1, -.1, .4, -.2, .5, -.3]],
];
/** Буква несуществующего письма, нуль в середине. @param {G} g @param {number} i @param {number} s @param {string} c @param {string} [edge] */
export function letter(g, i, s, c, edge) {
  g.lineCap = g.lineJoin = 'round'; const L = GLYPH[Math.abs(Math.round(i * 5 + (i >> 3))) % GLYPH.length];
  for (const [w, k] of /** @type {[number, string | undefined][]} */ ([[s * .52, edge], [s * .27, c]])) if (k) { g.beginPath(); for (const st of L) { g.moveTo(st[0] * s, st[1] * s); for (let n = 2; n < st.length; n += 4) g.quadraticCurveTo(st[n] * s, st[n + 1] * s, st[n + 2] * s, st[n + 3] * s); } g.strokeStyle = k; g.lineWidth = w; g.stroke(); }
}
/** Вырванная страница, середина в нуле; q — сколько букв с неё ушло. @param {G} g @param {number} s @param {number} seed @param {number} q */
export function leafOf(g, s, seed, q) {
  poly(g, [[-s * .7, -s], [s * .62, -s * .96], [s * .7, s * .92], [s * .3, s], [s * .05, s * .9], [-s * .3, s * 1.02], [-s * .68, s * .9]], true); ink(g, wash(g, -s, -s, s, s, ['#fffdf2', '#cfeee6']), 1.3, PAGE[3]); g.strokeStyle = `rgba(20, 60, 70, ${.75 * (1 - q)})`; g.lineWidth = Math.max(1, s * .1); g.lineCap = 'round'; for (let i = 0; i < 5; i++) { const y = -s * .66 + i * s * .32; g.beginPath(); g.moveTo(-s * .48, y); g.lineTo(s * (.1 + .35 * hash(seed * 5 + i)), y); g.stroke(); }
}
/** Перо силы: кончик в нуле, a — куда наклонено опахало. @param {G} g @param {number} L */
export function forceQuill(g, L) {
  g.save(); g.rotate(-1.02); g.beginPath(); g.moveTo(L * .24, 0); g.bezierCurveTo(L * .36, -L * .24, L * .78, -L * .27, L * 1.08, -L * .1); g.lineTo(L * .98, -L * .05); g.lineTo(L * 1.02, 0); g.bezierCurveTo(L * .82, L * .13, L * .48, L * .15, L * .24, 0); g.closePath(); ink(g, wash(g, L * .24, 0, L, 0, [PAGE[1], PAGE[0], '#ffe3a6']), 1.6, PAGE[3]);
  g.strokeStyle = 'rgba(20, 60, 70, .45)'; g.lineWidth = 1.1; for (let i = 0; i < 7; i++) { const x = L * (.34 + i * .09); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + L * .1, -L * .12); g.moveTo(x, 0); g.lineTo(x + L * .09, L * .06); g.stroke(); }
  for (const [w, c] of /** @type {[number, string][]} */ ([[L * .07, PAGE[3]], [L * .035, '#ffd98a']])) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * .5, -L * .03, L, -L * .05); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); } g.restore();
}

// ── ВРЕМЯ ──

/** Серебро времени. */
export const HOUR = ['#ffffff', '#c9d6ee', '#7f90b8', '#1d2746'];
/** Кромка остановленного мгновения вокруг плитки: тонкая рамка с делениями. @param {G} g @param {number} w @param {number} h @param {number} a @param {number} [q] сколько обведено */
export function frame(g, w, h, a, q = 1) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a; const P1 = (w + h) * 2 * q; g.setLineDash([P1, 9999]); for (const [lw, c] of /** @type {[number, string][]} */ ([[4.4, HOUR[3]], [2, HOUR[0]]])) { g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 9); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); } g.setLineDash([]); g.restore();
}
export { at, clamp, ink, mix, poly, TAU };
