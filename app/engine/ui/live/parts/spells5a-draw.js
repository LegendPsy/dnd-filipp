// РИСУНКИ ЧАСТИ «ЗАКЛИНАНИЯ 5 КРУГА, ПЕРВАЯ ПОЛОВИНА»: вещи, существа и вещества. Что с ними происходит: spells5a.js, spells5a-field.js, spells5a-rolls.js.
import { clamp, inn, mix, out, part } from '../kit.js';
import { limb } from '../../roll-fx/draw.js';
import { at, bough, hash, ink, leaf, poly, pop } from './druid-draw.js';
import { ribbon } from './sorcerer-draw.js';
import { line } from './spells2a-draw.js';
import { wash } from './spells2c-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
const TAU = Math.PI * 2, DARK = '#17141f';
/** Точки кривой f(0…1). @param {number} n @param {(q: number) => P} f @param {number} [a] @param {number} [b] @returns {P[]} */
export const run = (n, f, a = 0, b = 1) => Array.from({ length: n + 1 }, (_, i) => f(mix(a, b, i / n)));

// ── УДЕРЖАНИЕ ЧУДОВИЩА ──

/** Рог: корень в нуле, вверх на L, кончик уходит на bend. @param {G} g @param {number} L @param {number} b @param {number} bend */
export function horn(g, L, b, bend) {
  const pts = run(12, (q) => [bend * q * q, -L * Math.sin(q * 1.35) / Math.sin(1.35)]);
  ribbon(g, pts, (q) => b * (1 - q * .94)); ink(g, wash(g, -b, 0, b, 0, ['#fff4d8', '#d2b686', '#6d5436']), 1.8);
  g.strokeStyle = 'rgba(80, 56, 30, .65)'; g.lineWidth = 1.2; for (let i = 2; i < 9; i++) { const [x, y] = pts[i], r = b * (1 - i / 12 * .94); g.beginPath(); g.moveTo(x - r, y + 1); g.quadraticCurveTo(x, y + r * .5, x + r, y - 1); g.stroke(); }
}
/** Когтистая лапа зверя, запястье в нуле, когти вниз. @param {G} g @param {number} s */
export function claw(g, s) {
  limb(g, [[0, -s * .7], [0, -s * .2]], s * .62, ['#5d3b4a', '#a06a78', DARK]);
  for (const i of [-1, 0, 1]) at(g, i * s * .34, 0, -i * .24, 1, 1, () => { g.beginPath(); g.ellipse(0, 0, s * .2, s * .3, 0, 0, TAU); ink(g, '#a06a78', 1.6); g.beginPath(); g.moveTo(-s * .13, s * .16); g.quadraticCurveTo(-s * .06, s * .5, s * .04, s * .68); g.quadraticCurveTo(s * .18, s * .4, s * .13, s * .14); g.closePath(); ink(g, '#fff4d8', 1.4); });
}
/** Зверская морда на плитке w на h, середина в нуле: глаза и пасть. open — оскал 0…1. @param {G} g @param {number} w @param {number} h @param {number} open @param {number} a */
export function snarl(g, w, h, open, a) {
  if (a <= .02) return; g.save(); g.globalAlpha = a; const e = Math.min(w * .16, h * .36);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * w * .34, -h * .34); g.quadraticCurveTo(s * w * .2, -h * .02, s * w * .07, -h * .06); g.quadraticCurveTo(s * w * .1, -h * .22, s * w * .34, -h * .34); g.closePath(); ink(g, '#ffd23c', 1.8, '#3a0d14'); g.beginPath(); g.ellipse(s * w * .185, -h * .15, e * .09, e * .28, 0, 0, TAU); g.fillStyle = '#3a0d14'; g.fill(); }
  const Y = h * .2, H = h * .26 * open + 2, W = w * .34; g.beginPath(); g.moveTo(-W, Y - H * .5); g.quadraticCurveTo(0, Y - H * .1, W, Y - H * .5); g.quadraticCurveTo(W * .7, Y + H, 0, Y + H); g.quadraticCurveTo(-W * .7, Y + H, -W, Y - H * .5); g.closePath(); ink(g, '#4a0f1a', 1.8, '#2a0810');
  for (let i = 0; i < 7; i++) { const x = mix(-W * .82, W * .82, i / 6), y = Y - H * .5 + H * .4 * (1 - (x / W) ** 2); g.beginPath(); g.moveTo(x - W * .1, y); g.lineTo(x, y + H * mix(.55, .8, i % 2)); g.lineTo(x + W * .1, y); g.closePath(); g.fillStyle = '#fff6e0'; g.fill(); if (i % 2) { g.beginPath(); g.moveTo(x - W * .08, Y + H * .82); g.lineTo(x, Y + H * .3); g.lineTo(x + W * .08, Y + H * .82); g.closePath(); g.fill(); } }
  g.restore();
}
/** Ком янтаря вокруг плитки w на h: q — сколько натекло сверху 0…1. @param {G} g @param {number} w @param {number} h @param {number} q */
export function amber(g, w, h, q) {
  if (q <= .02) return; const N = 80, R = 12;
  // гладкий наплыв: округлый, снизу толще, с двумя-тремя волнами, без углов
  const pts = /** @type {P[]} */ (Array.from({ length: N }, (_, i) => { const a = i / N * TAU, c = Math.cos(a), s = Math.sin(a), m = R + 3.4 * Math.sin(a * 5 + 1) + 2.4 * Math.sin(a * 9) + 6 * Math.max(0, s); return [Math.sign(c) * Math.abs(c) ** .46 * (w / 2 + m), Math.sign(s) * Math.abs(s) ** .62 * (h / 2 + m)]; }));
  g.save(); if (q < 1) { const Y = mix(-h / 2 - R * 2, h / 2 + R * 2.4, q); g.beginPath(); g.moveTo(-w, -h * 2); g.lineTo(w, -h * 2); for (let i = 0; i <= 20; i++) { const x = mix(w, -w, i / 20); g.lineTo(x, Y + 13 * Math.sin(i * .95) + 6 * Math.sin(i * 2.1 + 1)); } g.closePath(); g.clip(); }
  poly(g, pts, true); const l = g.createLinearGradient(-w * .4, -h, w * .4, h); l.addColorStop(0, 'rgba(255, 226, 128, .72)'); l.addColorStop(.45, 'rgba(244, 158, 40, .5)'); l.addColorStop(1, 'rgba(176, 82, 14, .74)'); g.fillStyle = l; g.fill(); g.strokeStyle = 'rgba(110, 50, 8, .9)'; g.lineWidth = 2; g.stroke();
  g.clip(); g.strokeStyle = 'rgba(255, 244, 196, .85)'; g.lineWidth = 3; g.beginPath(); pts.slice(43, 63).forEach(([x, y]) => g.lineTo(x * .95, y * .86)); g.stroke();
  for (let i = 0; i < 9; i++) { const x = (hash(i * 3) - .5) * w * 1.05, y = (hash(i * 5 + 1) - .5) * h * 1.2, r = 1.4 + 3 * hash(i + 8); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = 'rgba(255, 236, 170, .35)'; g.fill(); g.strokeStyle = 'rgba(255, 250, 220, .8)'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, 2.6, 4.7); g.stroke(); }
  g.restore();
}

// ── НАБЛЮДЕНИЕ ──

/** Хрустальный шар: внутри рисует look, поверх стекло. fog — сколько тумана. Середина в нуле. @param {G} g @param {number} r @param {number} fog @param {number} t @param {() => void} look */
export function orb(g, r, fog, t, look) {
  if (r < 1) return;
  g.beginPath(); g.ellipse(0, r * 1.12, r * .62, r * .2, 0, 0, TAU); ink(g, '#8a5a24', 1.8); g.beginPath(); g.moveTo(-r * .7, r * .84); g.quadraticCurveTo(0, r * 1.34, r * .7, r * .84); g.lineTo(r * .5, r * 1.12); g.quadraticCurveTo(0, r * 1.34, -r * .5, r * 1.12); g.closePath(); ink(g, wash(g, -r * .7, 0, r * .7, 0, ['#ffe29a', '#c98c34', '#7a4a16']), 1.8);
  g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = '#141a34'; g.fill(); g.clip(); look();
  if (fog > .01) for (let i = 0; i < 9; i++) { const a = i * .7 + t / 420 * (i % 2 ? 1 : -.7), d = r * mix(.1, .75, hash(i)), x = Math.cos(a) * d, y = Math.sin(a * 1.2) * d * .8, R = r * mix(.55, .9, hash(i + 5)), l = g.createRadialGradient(x, y, 0, x, y, R); l.addColorStop(0, `rgba(${i % 3 ? '176, 196, 246' : '222, 206, 255'}, ${.62 * fog})`); l.addColorStop(1, 'rgba(160, 176, 236, 0)'); g.fillStyle = l; g.fillRect(-r, -r, r * 2, r * 2); }
  const e = g.createRadialGradient(0, 0, r * .55, 0, 0, r); e.addColorStop(0, 'rgba(120, 160, 255, 0)'); e.addColorStop(1, 'rgba(150, 190, 255, .55)'); g.fillStyle = e; g.fillRect(-r, -r, r * 2, r * 2); g.restore();
  g.beginPath(); g.arc(0, 0, r, 0, TAU); g.strokeStyle = DARK; g.lineWidth = 3; g.stroke(); g.strokeStyle = '#d8e6ff'; g.lineWidth = 1.4; g.stroke();
  g.strokeStyle = 'rgba(255, 255, 255, .9)'; g.lineWidth = r * .09; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, r * .8, 3.5, 4.5); g.stroke(); g.beginPath(); g.arc(0, 0, r * .8, 4.75, 4.85); g.stroke();
}
/** Глаз-датчик: дымчатый, без тела. open 0…1, lx, ly — куда смотрит. @param {G} g @param {number} r @param {number} open @param {number} lx @param {number} ly @param {string} [c] радужка */
export function watcher(g, r, open, lx, ly, c = '#7fb4ff') {
  if (open <= .03) return; const eye = () => { g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * 1.25 * open, r, 0); g.quadraticCurveTo(0, r * 1.05 * open, -r, 0); g.closePath(); };
  eye(); g.fillStyle = 'rgba(238, 244, 255, .92)'; g.fill(); g.save(); g.clip(); g.beginPath(); g.arc(lx * r * .32, ly * r * .2, r * .42, 0, TAU); g.fillStyle = c; g.fill(); g.beginPath(); g.arc(lx * r * .36, ly * r * .22, r * .2, 0, TAU); g.fillStyle = '#10142a'; g.fill(); g.beginPath(); g.arc(lx * r * .3 - r * .1, ly * r * .2 - r * .13, r * .08, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.restore();
  eye(); g.strokeStyle = '#2a3460'; g.lineWidth = Math.max(1.4, r * .13); g.lineJoin = 'round'; g.stroke();
}

// ── ОЖИВЛЕНИЕ ВЕЩЕЙ ──

const WOOD = ['#d9a865', '#9a6431', '#5a3517'], TIN = ['#f4f8ff', '#a8b4c8', '#59647c'];
/** Домашняя вещь: низ в нуле, рост s; k — которая; alive 0…1 — ожила: ножки и взгляд. @type {((g: G, s: number, t: number) => void)[]} */
const THINGS = [
  // чайник
  (g, s) => { g.beginPath(); g.moveTo(s * .34, -s * .42); g.quadraticCurveTo(s * .62, -s * .46, s * .66, -s * .8); g.lineTo(s * .54, -s * .8); g.quadraticCurveTo(s * .46, -s * .6, s * .3, -s * .6); g.closePath(); ink(g, TIN[1], 1.6); line(g, run(10, (q) => [-s * (.34 + .26 * Math.sin(q * Math.PI)), -s * mix(.25, .7, q)]), [[s * .15, DARK], [s * .08, TIN[1]]]); g.beginPath(); g.ellipse(0, -s * .42, s * .42, s * .4, 0, 0, TAU); ink(g, wash(g, -s * .4, 0, s * .4, 0, TIN), 1.8); g.beginPath(); g.ellipse(0, -s * .78, s * .24, s * .08, 0, 0, TAU); ink(g, TIN[0], 1.6); g.beginPath(); g.arc(0, -s * .9, s * .07, 0, TAU); ink(g, '#c2503e', 1.4); },
  // башмак
  (g, s) => { g.beginPath(); g.moveTo(-s * .34, -s * .9); g.lineTo(s * .06, -s * .9); g.lineTo(s * .1, -s * .42); g.quadraticCurveTo(s * .6, -s * .4, s * .58, -s * .08); g.lineTo(-s * .36, -s * .08); g.closePath(); ink(g, wash(g, 0, -s, 0, 0, ['#b8733c', '#7a4320', '#4a2612']), 1.8); g.fillStyle = '#2d1a0e'; g.fillRect(-s * .38, -s * .1, s * .98, s * .1); g.strokeStyle = '#f2dcae'; g.lineWidth = 1.5; for (const y of [.74, .6, .46]) { g.beginPath(); g.moveTo(-s * .06, -s * y); g.lineTo(s * .1, -s * (y - .04)); g.stroke(); } },
  // книга
  (g, s) => { g.beginPath(); g.roundRect(-s * .36, -s * .92, s * .72, s * .92, 3); ink(g, '#8f2f3a', 1.8); g.fillStyle = '#f3e6c4'; g.fillRect(-s * .3, -s * .09, s * .62, s * .07); g.strokeStyle = '#f2c765'; g.lineWidth = 1.6; g.strokeRect(-s * .24, -s * .8, s * .48, s * .56); g.beginPath(); g.arc(0, -s * .52, s * .1, 0, TAU); g.fillStyle = '#f2c765'; g.fill(); },
  // подсвечник
  (g, s, t) => { g.beginPath(); g.moveTo(-s * .3, 0); g.quadraticCurveTo(-s * .08, -s * .1, -s * .07, -s * .4); g.lineTo(s * .07, -s * .4); g.quadraticCurveTo(s * .08, -s * .1, s * .3, 0); g.closePath(); ink(g, wash(g, -s * .3, 0, s * .3, 0, ['#ffe9a0', '#d79c3a', '#7d5115']), 1.7); g.beginPath(); g.ellipse(0, -s * .42, s * .22, s * .07, 0, 0, TAU); ink(g, '#ecbc5a', 1.5); g.beginPath(); g.rect(-s * .1, -s * .82, s * .2, s * .4); ink(g, '#fbf2dc', 1.5); const f = Math.sin(t / 60) * s * .03; g.beginPath(); g.moveTo(-s * .07, -s * .84); g.quadraticCurveTo(-s * .1, -s, f, -s * 1.16); g.quadraticCurveTo(s * .1, -s, s * .07, -s * .84); g.closePath(); g.fillStyle = '#ffb347'; g.fill(); g.beginPath(); g.ellipse(f * .4, -s * .92, s * .035, s * .08, 0, 0, TAU); g.fillStyle = '#fff6cf'; g.fill(); },
  // молоток
  (g, s) => { g.beginPath(); g.roundRect(-s * .07, -s * .74, s * .14, s * .74, 3); ink(g, wash(g, -s * .07, 0, s * .07, 0, WOOD), 1.6); g.beginPath(); g.roundRect(-s * .34, -s * .98, s * .6, s * .28, 3); ink(g, wash(g, 0, -s, 0, -s * .7, TIN), 1.8); g.beginPath(); g.moveTo(s * .26, -s * .96); g.lineTo(s * .46, -s * .84); g.lineTo(s * .26, -s * .74); g.closePath(); ink(g, TIN[1], 1.5); },
  // стул
  (g, s) => { for (const x of [-.3, .24]) { g.beginPath(); g.rect(s * x, -s * .42, s * .09, s * .42); ink(g, WOOD[2], 1.4); } g.beginPath(); g.moveTo(-s * .34, -s * .42); g.lineTo(-s * .4, -s * 1.02); g.lineTo(-s * .28, -s * 1.02); g.lineTo(-s * .22, -s * .42); g.closePath(); ink(g, WOOD[1], 1.6); for (const y of [.6, .78, .94]) { g.beginPath(); g.moveTo(-s * .24, -s * y); g.lineTo(-s * .1, -s * y); g.strokeStyle = WOOD[2]; g.lineWidth = 2; g.stroke(); } g.beginPath(); g.roundRect(-s * .4, -s * .5, s * .78, s * .13, 3); ink(g, WOOD[0], 1.7); },
  // метла
  (g, s) => { g.beginPath(); g.rect(-s * .045, -s * 1.05, s * .09, s * .7); ink(g, WOOD[1], 1.5); g.beginPath(); g.moveTo(-s * .1, -s * .42); g.lineTo(s * .1, -s * .42); g.lineTo(s * .24, 0); g.lineTo(-s * .24, 0); g.closePath(); ink(g, '#e2bd62', 1.6); g.strokeStyle = '#8f6a22'; g.lineWidth = 1.2; for (const x of [-.12, 0, .12]) { g.beginPath(); g.moveTo(s * x * .4, -s * .36); g.lineTo(s * x, -s * .02); g.stroke(); } g.fillStyle = '#b3403a'; g.fillRect(-s * .12, -s * .44, s * .24, s * .06); },
  // горшок
  (g, s) => { g.beginPath(); g.ellipse(0, -s * .36, s * .4, s * .36, 0, 0, TAU); ink(g, wash(g, -s * .4, 0, s * .4, 0, ['#e8a878', '#b4603a', '#6e3018']), 1.8); g.beginPath(); g.roundRect(-s * .3, -s * .78, s * .6, s * .16, 4); ink(g, '#d98c5c', 1.6); g.strokeStyle = '#ffe2bc'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(mix(-s * .32, s * .32, i / 12), -s * (.42 + .05 * (i % 2 ? 1 : -1))); g.stroke(); },
  // платяной шкаф, один за всех: самая большая вещь
  (g, s) => { g.beginPath(); g.roundRect(-s * .36, -s * 1.02, s * .72, s * .96, 4); ink(g, wash(g, -s * .36, 0, s * .36, 0, WOOD), 2.2); g.beginPath(); g.moveTo(-s * .42, -s); g.quadraticCurveTo(0, -s * 1.2, s * .42, -s); g.closePath(); ink(g, WOOD[1], 2); for (const m of [-1, 1]) { g.beginPath(); g.roundRect(m > 0 ? s * .03 : -s * .31, -s * .93, s * .28, s * .8, 3); ink(g, WOOD[1], 1.6); g.beginPath(); g.roundRect(m > 0 ? s * .08 : -s * .26, -s * .86, s * .18, s * .3, 3); g.strokeStyle = WOOD[0]; g.lineWidth = 2; g.stroke(); g.beginPath(); g.arc(m * s * .06, -s * .5, s * .03, 0, TAU); ink(g, '#ffd97a', 1.2); } },
];
export const CASE = THINGS.length - 1;
/** @param {G} g @param {number} k @param {number} s @param {number} t @param {number} legs 0…1 выросли ножки @param {number} step шаг в радианах */
export function thing(g, k, s, t, legs, step) {
  const up = s * .2 * legs; if (legs > .03) for (const m of [-1, 1]) { const u = Math.sin(step + (m > 0 ? 0 : Math.PI)), x = m * s * .17; limb(g, [[x, -up * 1.1], [x + u * s * .07, -up * .5 - Math.max(0, u) * s * .06], [x + u * s * .1 + s * .05, -Math.max(0, u) * s * .08]], s * .1, ['#8f6fe0', '#efe6ff', DARK]); }
  g.save(); g.translate(0, -up); THINGS[k % THINGS.length](g, s, t); g.restore();
}

// ── ВЕТЕР ──

/** Пушинка одуванчика: семечко внизу, зонтик вверх. @param {G} g @param {number} r @param {number} a */
export function fluff(g, r, a) {
  g.save(); g.globalAlpha *= a; g.lineCap = 'round'; for (const [lw, c] of /** @type {[number, string][]} */ ([[2.4, 'rgba(30, 40, 62, .5)'], [1, '#ffffff']])) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(0, r * .9); g.lineTo(0, 0); for (let i = 0; i < 7; i++) { const b = mix(-1.25, 1.25, i / 6); g.moveTo(0, 0); g.quadraticCurveTo(Math.sin(b) * r * .5, -Math.cos(b) * r * .3, Math.sin(b) * r, -Math.cos(b) * r * .72); } g.stroke(); }
  g.beginPath(); g.ellipse(0, r * .95, r * .1, r * .26, 0, 0, TAU); g.fillStyle = '#a9773d'; g.fill(); g.restore();
}

// ── ПОДЧИНЕНИЕ ЛИЧНОСТИ ──

/** Заводной ключ: стержень от нуля вправо, головка-бабочка поворачивается: turn — радианы. @param {G} g @param {number} s @param {number} turn */
export function winder(g, s, turn) {
  const c = Math.cos(turn), f = Math.max(.14, Math.abs(c)), B = ['#fff0b8', '#dba544', '#8a5a20'];
  g.beginPath(); g.roundRect(-s * .1, -s * .09, s * .95, s * .18, s * .07); ink(g, wash(g, 0, -s * .09, 0, s * .09, B), 1.7); for (const x of [.34, .46]) { g.beginPath(); g.roundRect(s * x, -s * .15, s * .07, s * .3, 2); ink(g, B[1], 1.3); }
  for (const m of [-1, 1]) { g.save(); g.translate(s * .92, m * s * .34 * f); g.beginPath(); g.ellipse(0, 0, s * .25, Math.max(s * .07, s * .33 * f), 0, 0, TAU); ink(g, c * m > 0 ? B[1] : B[2], 1.9); if (f > .3) { g.beginPath(); g.ellipse(0, 0, s * .12, s * .17 * f, 0, 0, TAU); ink(g, '#2a1b10', 1.2); } g.beginPath(); g.ellipse(-s * .04, -s * .1 * f, s * .17, s * .2 * f, 0, 3.3, 4.6); g.strokeStyle = B[0]; g.lineWidth = s * .05; g.stroke(); g.restore(); }
  g.beginPath(); g.arc(s * .84, 0, s * .1, 0, TAU); ink(g, B[0], 1.4);
}

// ── ПРИТВОРСТВО ──

/** Створка ширмы: левый низ в нуле, вверх на h; skew — поворот к нам. @param {G} g @param {number} w @param {number} h @param {number} skew @param {number} i */
export function leafScreen(g, w, h, skew, i) {
  g.save(); g.transform(1, skew, 0, 1, 0, 0); g.beginPath(); g.rect(0, -h, w, h); ink(g, wash(g, 0, -h, w, 0, i % 2 ? ['#7b2f52', '#571b3a'] : ['#93406a', '#6b2548']), 2); g.strokeStyle = '#efc36a'; g.lineWidth = 2; g.strokeRect(3.5, -h + 3.5, w - 7, h - 7);
  g.beginPath(); g.rect(5, -h + 5, w - 10, h - 10); g.clip(); // по шёлку вьётся ветка с цветами
  line(g, run(10, (q) => [w * (.2 + .6 * q + .12 * Math.sin(q * 7 + i)), -h * mix(.1, .92, q)]), [[2.4, '#e9b86a']]); for (let j = 0; j < 4; j++) { const q = (j + .7) / 4.4, x = w * (.2 + .6 * q + .12 * Math.sin(q * 7 + i)), y = -h * mix(.1, .92, q); for (let n = 0; n < 5; n++) { const a = n / 5 * TAU; g.beginPath(); g.arc(x + Math.cos(a) * 3.2, y + Math.sin(a) * 3.2, 2.5, 0, TAU); g.fillStyle = '#ffd8e4'; g.fill(); } g.beginPath(); g.arc(x, y, 1.7, 0, TAU); g.fillStyle = '#f0b03c'; g.fill(); }
  g.restore();
}
/** Наряд поверх плитки w на h (середина в нуле): что надели. @param {G} g @param {number} k @param {number} w @param {number} h @param {number} q надето 0…1 */
export function outfit(g, k, w, h, q) {
  const z = pop(q), H = Math.min(h * .8, w * .4), top = -h / 2; if (z <= .02) return;
  const hat = (/** @type {() => void} */ f, x = 0, a = 0) => at(g, x, top + 3, a, z, z, f), face = (/** @type {() => void} */ f) => at(g, 0, 0, 0, z, z, f);
  const eyes = (/** @type {number} */ gap = .16) => { for (const m of [-1, 1]) { g.beginPath(); g.ellipse(m * w * gap, -h * .12, H * .1, H * .13, 0, 0, TAU); ink(g, '#fff', 1.6); g.beginPath(); g.arc(m * w * gap + H * .02, -h * .1, H * .055, 0, TAU); g.fillStyle = DARK; g.fill(); } };
  if (k === 0) { // волшебник: колпак со звёздами и борода
    hat(() => { g.beginPath(); g.moveTo(-H * .5, 0); g.quadraticCurveTo(-H * .1, -H * .5, H * .22, -H * 1.12); g.quadraticCurveTo(H * .26, -H * .5, H * .5, 0); g.closePath(); ink(g, wash(g, -H * .5, 0, H * .5, 0, ['#7f8cff', '#4350b8', '#2a2f78']), 2); g.beginPath(); g.ellipse(0, 0, H * .78, H * .15, 0, 0, TAU); ink(g, '#4350b8', 2); g.fillStyle = '#ffe27a'; for (const [x, y, r] of [[-.12, -.3, .09], [.18, -.55, .07], [.16, -.18, .06]]) star(g, x * H, y * H, r * H); }, -w * .06, -.06);
    face(() => { eyes(); g.beginPath(); g.moveTo(-w * .2, h * .04); g.quadraticCurveTo(-w * .22, h * .5, 0, h * .86); g.quadraticCurveTo(w * .22, h * .5, w * .2, h * .04); g.quadraticCurveTo(0, h * .22, -w * .2, h * .04); g.closePath(); ink(g, wash(g, 0, 0, 0, h * .8, ['#ffffff', '#c9d2e4']), 2); });
  } else if (k === 1) { // щёголь: цилиндр, монокль, усы
    hat(() => { g.beginPath(); g.rect(-H * .36, -H * .74, H * .72, H * .74); ink(g, wash(g, -H * .36, 0, H * .36, 0, ['#5a5468', '#2c2836', '#17141f']), 2); g.fillStyle = '#b8344a'; g.fillRect(-H * .35, -H * .2, H * .7, H * .14); g.beginPath(); g.ellipse(0, 0, H * .66, H * .12, 0, 0, TAU); ink(g, '#2c2836', 2); }, w * .05, .08);
    face(() => { eyes(); g.beginPath(); g.arc(w * .16, -h * .12, H * .2, 0, TAU); g.strokeStyle = '#ffd97a'; g.lineWidth = 2.6; g.stroke(); line(g, run(8, (u) => [w * .16 + H * .2 + u * H * .2, -h * .12 + u * h * .5 + Math.sin(u * 3) * 4]), [[1.4, '#ffd97a']]); g.beginPath(); for (const m of [1, -1]) { g.moveTo(0, h * .14); g.quadraticCurveTo(m * w * .1, h * .04, m * w * .17, h * .22); g.quadraticCurveTo(m * w * .22, h * .3, m * w * .25, h * .1); g.quadraticCurveTo(m * w * .24, h * .46, m * w * .12, h * .38); g.quadraticCurveTo(m * w * .04, h * .34, 0, h * .14); } ink(g, '#3b2417', 1.6); });
  } else if (k === 2) { // пират: треуголка, повязка
    hat(() => { g.beginPath(); g.moveTo(-H * .95, -H * .1); g.quadraticCurveTo(-H * .5, -H * .78, 0, -H * .7); g.quadraticCurveTo(H * .5, -H * .78, H * .95, -H * .1); g.quadraticCurveTo(0, H * .18, -H * .95, -H * .1); g.closePath(); ink(g, '#2b2433', 2.2); g.strokeStyle = '#f0c258'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-H * .88, -H * .12); g.quadraticCurveTo(0, H * .1, H * .88, -H * .12); g.stroke(); g.beginPath(); g.arc(0, -H * .4, H * .14, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.fillRect(-H * .08, -H * .32, H * .16, H * .1); g.fillStyle = '#2b2433'; for (const m of [-1, 1]) { g.beginPath(); g.arc(m * H * .055, -H * .41, H * .035, 0, TAU); g.fill(); } });
    face(() => { eyes(); g.strokeStyle = '#17141f'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-w * .4, -h * .42); g.lineTo(w * .4, h * .04); g.stroke(); g.beginPath(); g.ellipse(-w * .16, -h * .13, H * .2, H * .2, 0, 0, TAU); ink(g, '#2b2433', 2); g.strokeStyle = '#f8e6cf'; g.lineWidth = 3; g.beginPath(); g.moveTo(-w * .1, h * .24); g.quadraticCurveTo(w * .06, h * .36, w * .16, h * .16); g.stroke(); });
  } else if (k === 3) { // королева: корона, румянец
    hat(() => { g.beginPath(); g.moveTo(-H * .55, 0); g.lineTo(-H * .62, -H * .52); g.lineTo(-H * .3, -H * .26); g.lineTo(0, -H * .66); g.lineTo(H * .3, -H * .26); g.lineTo(H * .62, -H * .52); g.lineTo(H * .55, 0); g.closePath(); ink(g, wash(g, -H * .6, 0, H * .6, 0, ['#fff0a8', '#eab03e', '#a36a18']), 2); for (const [x, c] of /** @type {[number, string][]} */ ([[-.34, '#e0405a'], [0, '#4aa8e0'], [.34, '#e0405a']])) { g.beginPath(); g.arc(x * H, -H * .14, H * .08, 0, TAU); ink(g, c, 1.3); } });
    face(() => { eyes(.15); for (const m of [-1, 1]) { g.beginPath(); g.ellipse(m * w * .28, h * .12, H * .16, H * .1, 0, 0, TAU); g.fillStyle = 'rgba(255, 128, 140, .8)'; g.fill(); g.strokeStyle = DARK; g.lineWidth = 1.8; for (const j of [-1, 0, 1]) { g.beginPath(); g.moveTo(m * w * .15 + j * 3, -h * .12 - H * .12); g.lineTo(m * w * .15 + j * 5.5, -h * .12 - H * .22); g.stroke(); } } g.beginPath(); g.moveTo(-H * .16, h * .22); g.quadraticCurveTo(-H * .06, h * .13, 0, h * .19); g.quadraticCurveTo(H * .06, h * .13, H * .16, h * .22); g.quadraticCurveTo(0, h * .38, -H * .16, h * .22); g.closePath(); ink(g, '#e0405a', 1.5); });
  } else { // огр: рога и клыки
    for (const m of [-1, 1]) at(g, m * w * .3, top + 2, m * .2, m * z, z, () => horn(g, H * .75, H * .17, H * .28));
    face(() => { eyes(); g.strokeStyle = '#3b2417'; g.lineWidth = 4; g.beginPath(); g.moveTo(-w * .27, -h * .34); g.lineTo(-w * .07, -h * .22); g.moveTo(w * .27, -h * .34); g.lineTo(w * .07, -h * .22); g.stroke(); g.beginPath(); g.moveTo(-w * .2, h * .2); g.quadraticCurveTo(0, h * .1, w * .2, h * .2); g.lineWidth = 3; g.stroke(); for (const m of [-1, 1]) { g.beginPath(); g.moveTo(m * w * .16, h * .24); g.lineTo(m * w * .13, -h * .06); g.lineTo(m * w * .08, h * .2); g.closePath(); ink(g, '#fff4d8', 1.5); } });
  }
}
/** Пятиконечная звезда. @param {G} g @param {number} x @param {number} y @param {number} r */
export function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, d = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.closePath(); g.fill(); }

/** Мячик жонглёра. @param {G} g @param {number} r @param {string[]} c @param {number} a */
export function ball(g, r, c, a) { g.beginPath(); g.arc(0, 0, r, 0, TAU); ink(g, c[1], 1.7); g.save(); g.clip(); g.rotate(a); g.fillStyle = c[0]; g.fillRect(-r, -r * .32, r * 2, r * .64); g.restore(); g.beginPath(); g.ellipse(-r * .35, -r * .42, r * .24, r * .15, -.7, 0, TAU); g.fillStyle = 'rgba(255, 255, 255, .9)'; g.fill(); }

// ── ДУХ ДРАКОНА ──

/** Дракон сверху: летит вверх по своей оси, s — длина тела; flap −1…1. bare — только гравировка (линии). @param {G} g @param {number} s @param {number} flap @param {number} sway @param {string[]} c свет, тело, глубина, край @param {number} [bare] 1 — линии, 0 — живой */
export function dragonFly(g, s, flap, sway, c, bare = 0) {
  const spine = run(18, (q) => [Math.sin(q * 5.2 - sway) * s * .07 * q ** 1.2, s * (q - .36)]), W = s * (.66 + .1 * flap), fill = (/** @type {string | CanvasGradient} */ f, lw = 1.7) => { if (bare >= 1) { g.strokeStyle = c[3]; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); } else ink(g, f, lw, c[3]); };
  for (const m of [-1, 1]) { // крыло: плечо, кисть, три пальца
    const y0 = -s * .1, ex = m * W * .5, ey = y0 - s * (.2 + .12 * flap), tips = [[1, -.06], [.94, .22], [.66, .38], [.34, .4]].map(([x, y]) => /** @type {P} */ ([m * W * x, y0 + s * (y - .1 * flap * x)]));
    g.beginPath(); g.moveTo(0, y0); g.quadraticCurveTo(ex * .6, ey + s * .04, ex, ey); g.quadraticCurveTo(mix(ex, tips[0][0], .6), ey - s * .02, tips[0][0], tips[0][1]); for (let i = 1; i < 4; i++) { const [ax, ay] = tips[i - 1], [bx, by] = tips[i]; g.quadraticCurveTo(mix((ax + bx) / 2, ex, .3), mix((ay + by) / 2, ey, .3), bx, by); } g.quadraticCurveTo(m * W * .16, y0 + s * .22, 0, y0 + s * .22); g.closePath(); fill(bare ? '' : wash(g, 0, 0, tips[0][0], tips[0][1], [c[2], c[1], c[0]]));
    g.lineCap = 'round'; for (const [x, y] of tips) { g.beginPath(); g.moveTo(ex, ey); g.lineTo(x, y); g.strokeStyle = bare ? c[3] : c[0]; g.lineWidth = bare ? 1 : 2; g.stroke(); }
  }
  ribbon(g, spine, (q) => s * (q < .16 ? mix(.045, .05, q / .16) : q < .4 ? mix(.05, .105, (q - .16) / .24) : .105 * (1 - (q - .4) / .6) ** 1.1 + .006)); fill(bare ? '' : wash(g, -s * .1, 0, s * .1, 0, [c[0], c[1], c[2]]));
  if (!bare) for (let i = 2; i < 17; i++) { const [x, y] = spine[i], r = s * .03 * (1 - i / 22); g.beginPath(); g.moveTo(x - r, y + r); g.lineTo(x, y - r * 1.4); g.lineTo(x + r, y + r); g.closePath(); g.fillStyle = c[0]; g.fill(); }
  const [tx, ty] = spine[18]; g.beginPath(); g.moveTo(tx, ty - s * .04); g.lineTo(tx - s * .06, ty + s * .03); g.lineTo(tx, ty + s * .09); g.lineTo(tx + s * .06, ty + s * .03); g.closePath(); fill(c[1], 1.4);
  const [hx, hy] = spine[0]; at(g, hx, hy, -Math.sin(sway) * .12, 1, 1, () => { for (const m of [-1, 1]) { g.beginPath(); g.moveTo(m * s * .035, -s * .01); g.quadraticCurveTo(m * s * .1, s * .03, m * s * .1, s * .1); g.quadraticCurveTo(m * s * .06, s * .05, m * s * .02, s * .04); g.closePath(); fill(c[0], 1.2); } g.beginPath(); g.moveTo(0, -s * .17); g.quadraticCurveTo(s * .035, -s * .15, s * .035, -s * .1); g.quadraticCurveTo(s * .075, -s * .06, s * .055, 0); g.quadraticCurveTo(0, s * .05, -s * .055, 0); g.quadraticCurveTo(-s * .075, -s * .06, -s * .035, -s * .1); g.quadraticCurveTo(-s * .035, -s * .15, 0, -s * .17); g.closePath(); fill(c[1]); if (!bare) { g.fillStyle = '#fffbe0'; for (const m of [-1, 1]) { g.beginPath(); g.ellipse(m * s * .033, -s * .055, s * .011, s * .02, m * .4, 0, TAU); g.fill(); } } });
}
/** Бронзовый медальон: круглый щиток с ободом. @param {G} g @param {number} r @param {number} flip косинус поворота */
export function medallion(g, r, flip) {
  const f = Math.max(.1, Math.abs(flip)); g.save(); g.scale(f, 1); g.beginPath(); g.arc(0, 0, r, 0, TAU); ink(g, wash(g, -r, -r, r, r, ['#ffe0a0', '#c98842', '#6b3d18']), 2.2, '#2c170a'); g.beginPath(); g.arc(0, 0, r * .84, 0, TAU); ink(g, wash(g, -r, -r, r, r, ['#b87a3a', '#dda255', '#8a5526']), 1.5, '#4d2a10'); g.fillStyle = '#ffe8b8'; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.beginPath(); g.arc(Math.cos(a) * r * .92, Math.sin(a) * r * .92, r * .035, 0, TAU); g.fill(); } g.restore();
}

// ── КРУГ ТЕЛЕПОРТАЦИИ ──

const SIGNS = [[[-.6, .8], [0, -.9], [.6, .8], [-.4, .15], [.4, .15]], [[-.7, -.6], [.6, -.6], [-.6, .7], [.7, .7]], [[0, -.9], [0, .9], [-.6, .3], [0, -.2], [.6, .3]], [[-.6, .8], [-.6, -.8], [.6, -.2], [-.6, .3]], [[-.7, 0], [0, -.8], [.7, 0], [0, .8], [-.7, 0]]];
/** Знак мелом. @param {G} g @param {number} i @param {number} s @param {string} c */
export function sign(g, i, s, c) { g.lineCap = g.lineJoin = 'round'; g.beginPath(); SIGNS[i % SIGNS.length].forEach(([x, y], j) => (j ? g.lineTo(x * s, y * s) : g.moveTo(x * s, y * s))); g.strokeStyle = c; g.lineWidth = Math.max(1.4, s * .3); g.stroke(); }
/** Кусок мела, пишет нижним концом в нуле. @param {G} g @param {number} L */
export function chalk(g, L) { at(g, 0, 0, .5, 1, 1, () => { g.beginPath(); g.roundRect(-L * .14, -L, L * .28, L, L * .09); ink(g, wash(g, -L * .14, 0, L * .14, 0, ['#ffffff', '#e8ecfa', '#a9b1cc']), 1.6); }); }

// ── КАМЕННАЯ СТЕНА ──

/** Плита встаёт из листа: низ слева в нуле, ширина w, высота h, d — толщина верха; seed — свой рисунок камня. @param {G} g @param {number} w @param {number} h @param {number} d @param {number} seed */
export function slab(g, w, h, d, seed) {
  if (h < 1) return; const j = (/** @type {number} */ i) => (hash(seed * 13 + i) - .5) * 5;
  poly(g, [[0, -h + j(1) * .4], [w * .3, -h + j(2)], [w * .7, -h + j(3)], [w, -h + j(4) * .4], [w - d * .3, -h - d], [d * .6, -h - d + j(5) * .4]], true); ink(g, '#ded6ca', 1.8, '#2f2a28');
  poly(g, [[0, 0], [0, -h + j(1) * .4], [w * .3, -h + j(2)], [w * .7, -h + j(3)], [w, -h + j(4) * .4], [w, 0]], true); ink(g, wash(g, 0, -h, 0, 0, ['#b3aaa0', '#857c74', '#5c544f']), 2, '#2f2a28');
  g.save(); g.clip(); g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const y = -h * (i + .5 + .4 * hash(seed + i)) / 3, x = w * hash(seed * 3 + i); for (const [lw, c, o] of /** @type {[number, string, number][]} */ ([[2, 'rgba(46, 40, 38, .75)', 0], [1.2, 'rgba(240, 232, 220, .5)', 1.6]])) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x - w * .4, y + o); g.lineTo(x - w * .1, y + j(i + 7) + o); g.lineTo(x + w * .16, y - j(i + 9) + o); g.lineTo(x + w * .2, y + h * .2 + o); g.stroke(); } }
  g.fillStyle = 'rgba(255, 250, 238, .3)'; g.fillRect(0, -h, 3, h); g.fillStyle = 'rgba(30, 24, 24, .28)'; g.fillRect(w - 4, -h, 4, h); g.restore();
}

// ── ОБЕТ ──

/** Сургучная лужица и печать. hot 1 — жидкий, 0 — застыл; stamp 0…1 — оттиск. @param {G} g @param {number} r @param {number} hot @param {number} stamp @param {number} glow */
export function seal(g, r, hot, stamp, glow) {
  if (r < 1) return;
  // край натёк: мягкие языки разной ширины, ни одного угла
  const N = 15, rim = Array.from({ length: N }, (_, i) => { const a = (i + .34 * (hash(i * 3) - .5)) / N * TAU, m = r * (i % 2 ? .9 + .06 * hash(i) : 1.02 + .13 * hash(i + 7)); return /** @type {P} */ ([Math.cos(a) * m, Math.sin(a) * m]); });
  const half = (/** @type {number} */ i) => /** @type {P} */ ([(rim[i % N][0] + rim[(i + 1) % N][0]) / 2, (rim[i % N][1] + rim[(i + 1) % N][1]) / 2]);
  if (glow > .02) { const l = g.createRadialGradient(0, 0, r * .8, 0, 0, r * 1.5); l.addColorStop(0, `rgba(255, 96, 50, ${.42 * glow})`); l.addColorStop(1, 'rgba(255, 80, 40, 0)'); g.fillStyle = l; g.fillRect(-r * 1.5, -r * 1.5, r * 3, r * 3); }
  g.beginPath(); g.moveTo(...half(N - 1)); for (let i = 0; i < N; i++) g.quadraticCurveTo(...rim[i], ...half(i)); g.closePath();
  ink(g, wash(g, -r, -r, r, r, hot > .5 ? ['#ff8a70', '#d8323a', '#8a1420'] : ['#e8606a', '#b01e30', '#6a0c1a']), 2, '#3a060e');
  if (glow > .02) { g.save(); g.globalAlpha *= glow * .72; g.fillStyle = wash(g, -r, -r, r, r, ['#ffcf7a', '#ff6a34', '#b0221c']); g.fill(); g.restore(); }
  g.beginPath(); g.ellipse(-r * .42, -r * .52, r * .3, r * .13, -.6, 0, TAU); g.fillStyle = `rgba(255, 226, 216, ${.45 + .4 * hot})`; g.fill();
  if (stamp > .02) { g.save(); g.globalAlpha = stamp; const c = glow > .3 ? '#fffbe0' : '#ffb0a4', d = '#5a0814'; for (const [col, o] of /** @type {[string, number][]} */ ([[d, 1.4], [c, 0]])) { g.save(); g.translate(0, o); g.strokeStyle = g.fillStyle = col; g.lineWidth = r * .09; g.beginPath(); g.arc(0, 0, r * .68, 0, TAU); g.stroke(); // раскрытая ладонь: дал слово
    g.lineCap = 'round'; g.lineWidth = r * .15; for (const [x, y] of [[-.26, -.2], [-.1, -.42], [.08, -.42], [.24, -.24]]) { g.beginPath(); g.moveTo(x * r * .7, r * .1); g.lineTo(x * r, y * r); g.stroke(); } g.beginPath(); g.moveTo(r * .12, r * .26); g.lineTo(r * .4, r * .02); g.stroke(); g.beginPath(); g.ellipse(0, r * .2, r * .22, r * .2, 0, 0, TAU); g.fill(); g.restore(); } g.restore(); }
}

// ── ПЛАНАРНЫЕ УЗЫ ──

/** Чей это слуга: свет, тело, глубина, край. @type {Record<string, string[]>} */
export const KINDS = { celestial: ['#fffbe8', '#ffe29a', '#c9973e', '#5a3a10'], elemental: ['#fff2c0', '#ff9a3c', '#b8361a', '#4a120a'], fey: ['#f4fff0', '#8fe0a4', '#2f8a62', '#0e3a2a'], fiend: ['#ffd9c8', '#d2514a', '#6d1a34', '#2a0814'] };
/** @typedef {'celestial' | 'elemental' | 'fey' | 'fiend'} Kin */
/** Крылья за спиной: перья, лепестки или перепонка; у элементаля вместо них висят камни. open 0…1. @param {G} g @param {number} s @param {string[]} c @param {Kin} kin @param {number} open @param {number} t */
function wings(g, s, c, kin, open, t) {
  for (const m of [-1, 1]) at(g, m * s * .12, -s * .62, 0, m, 1, () => {
    const beat = Math.sin(t / 130) * .05 * open;
    if (kin === 'celestial') for (let i = 6; i >= 0; i--) at(g, 0, 0, mix(.9 + i * .1, .1 + i * .3, open) + beat * i, 1, 1, () => { const L = s * (.74 - .055 * i), b = s * .07; g.beginPath(); g.moveTo(0, -b * .4); g.quadraticCurveTo(L * .6, -b * 1.5, L, 0); g.quadraticCurveTo(L * .7, b * 1.1, 0, b * .6); g.closePath(); ink(g, wash(g, 0, 0, L, 0, [c[1], '#fffdf2', '#ffffff']), 1.4, c[3]); });
    else if (kin === 'fey') for (const [a, L, b] of [[.75, .5, .17], [-.35, .72, .24]]) at(g, 0, 0, mix(a + .9, a, open) + beat * 2, 1, 1, () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(s * L * .3, -s * b * 1.5, s * L * 1.1, -s * b * 1.3, s * L, s * b * .1); g.bezierCurveTo(s * L * .9, s * b, s * L * .3, s * b * .8, 0, 0); g.closePath(); ink(g, wash(g, 0, 0, s * L, 0, ['#e9fff0', '#8ff0d2', '#c98cf0']), 1.5, c[3]); g.beginPath(); g.arc(s * L * .72, -s * b * .25, s * b * .26, 0, TAU); ink(g, '#fff3a8', 1.2, c[3]); });
    else if (kin === 'fiend') at(g, 0, 0, mix(.75, 0, open) + beat * 3, 1, 1, () => { const top = /** @type {P} */ ([s * .42, -s * .5]), tips = [[.86, -.2], [.72, .16], [.42, .3]].map(([x, y]) => /** @type {P} */ ([x * s, y * s])); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * .16, -s * .4, ...top); g.quadraticCurveTo(s * .72, -s * .46, ...tips[0]); g.quadraticCurveTo(s * .68, -s * .02, ...tips[1]); g.quadraticCurveTo(s * .5, s * .1, ...tips[2]); g.quadraticCurveTo(s * .24, s * .08, 0, s * .16); g.closePath(); ink(g, wash(g, 0, 0, s * .8, 0, ['#4a1026', '#8f2438', '#5a1430']), 1.6, c[3]); g.strokeStyle = c[3]; g.lineWidth = 1.5; for (const [x, y] of tips) { g.beginPath(); g.moveTo(...top); g.quadraticCurveTo(x * .8, y - s * .12, x, y); g.stroke(); } });
    else for (let i = 0; i < 3; i++) { const a = [-.5, .1, .6][i], d = s * mix(.3, [.58, .7, .56][i], open), r = s * [.09, .12, .07][i]; at(g, Math.cos(a) * d, Math.sin(a) * d + Math.sin(t / 170 + i * 2) * s * .03, t / 900 + i, 1, 1, () => { poly(g, run(6, (q) => { const u = q * TAU, z = r * (.78 + .4 * hash(i * 9 + Math.round(q * 7))); return [Math.cos(u) * z, Math.sin(u) * z]; }), true); ink(g, wash(g, -r, -r, r, r, ['#d8b48a', '#8a5a3a', '#3e2418']), 1.5, c[3]); }); }
  });
}
/** Что на голове: нимб, рога, ветки или пламя. Середина макушки в нуле. @param {G} g @param {number} s @param {string[]} c @param {Kin} kin @param {number} t */
function crest(g, s, c, kin, t) {
  if (kin === 'celestial') { g.beginPath(); g.ellipse(0, -s * .1, s * .17, s * .05, 0, 0, TAU); g.strokeStyle = c[3]; g.lineWidth = s * .055; g.stroke(); g.strokeStyle = '#ffe98a'; g.lineWidth = s * .03; g.stroke(); return; }
  if (kin === 'elemental') { for (let i = 0; i < 5; i++) { const x = (i - 2) * s * .062, h = s * (.2 - Math.abs(i - 2) * .045) * (1 + .16 * Math.sin(t / 60 + i * 2)); g.beginPath(); g.moveTo(x - s * .05, s * .05); g.quadraticCurveTo(x - s * .05, -h * .4, x + Math.sin(t / 90 + i) * s * .02, -h); g.quadraticCurveTo(x + s * .05, -h * .4, x + s * .05, s * .05); g.closePath(); ink(g, wash(g, 0, -h, 0, s * .05, ['#ffef9a', '#ff9a3c', c[1]]), 1.3, c[3]); } return; }
  for (const m of [-1, 1]) if (kin === 'fiend') at(g, m * s * .1, s * .06, 0, m, 1, () => { ribbon(g, run(12, (q) => [s * (.02 + .17 * Math.sin(q * 2.5)), -s * .26 * q + s * .03 * Math.sin(q * 6)]), (q) => s * .045 * (1 - q * .92)); ink(g, wash(g, 0, 0, 0, -s * .26, ['#5a4238', '#e8d2a8', '#fff6dc']), 1.5, c[3]); });
    else at(g, m * s * .08, s * .04, 0, m, 1, () => { line(g, [[0, 0], [s * .06, -s * .12], [s * .05, -s * .24]], [[s * .045, c[3]], [s * .022, '#b98a54']]); line(g, [[s * .055, -s * .11], [s * .15, -s * .19]], [[s * .04, c[3]], [s * .018, '#b98a54']]); for (const [x, y, a] of [[.05, -.24, -.6], [.15, -.19, .4], [.08, -.13, .9]]) at(g, x * s, y * s, a, 1, 1, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * .05, -s * .05, 0, -s * .1); g.quadraticCurveTo(-s * .05, -s * .05, 0, 0); ink(g, '#a8e05a', 1.1, c[3]); }); });
}
/** Гость с другого плана, по пояс, снизу дым; рост s, низ в нуле. arms: −1 прижаты к груди, 1 занесены; bow — поклон 0…1. @param {G} g @param {number} s @param {Kin} kin @param {number} arms @param {number} bow @param {number} t @param {number} cuffs 0…1 браслеты защёлкнуты */
export function guest(g, s, kin, arms, bow, t, cuffs) {
  const c = KINDS[kin], u = (arms + 1) / 2, sway = (/** @type {number} */ q) => Math.sin(t / 150 - q * 4) * s * .05 * q * q;
  wings(g, s, c, kin, u, t);
  // тело: плечи, талия и дымный хвост одним куском
  ribbon(g, run(20, (q) => [sway(q), -s * .7 * (1 - q)]), (q) => s * (q < .1 ? mix(.15, .25, q / .1) : q < .42 ? mix(.25, .15, (q - .1) / .32) : q < .66 ? mix(.15, .19, (q - .42) / .24) : .19 * (1 - (q - .66) / .34) ** .8 + .004));
  const l = g.createLinearGradient(0, -s * .72, 0, 0); l.addColorStop(0, c[1]); l.addColorStop(.5, c[2]); l.addColorStop(.8, c[2]); l.addColorStop(1, 'rgba(60, 20, 40, 0)'); ink(g, l, 1.6, c[3]);
  g.strokeStyle = c[3]; g.lineWidth = 1.5; g.lineCap = 'round'; g.globalAlpha *= .55; g.beginPath(); g.moveTo(0, -s * .56); g.lineTo(0, -s * .36); g.moveTo(-s * .17, -s * .5); g.quadraticCurveTo(-s * .08, -s * .43, 0, -s * .49); g.quadraticCurveTo(s * .08, -s * .43, s * .17, -s * .5); g.stroke(); g.globalAlpha /= .55;
  const head = () => at(g, 0, -s * .7 + s * .09 * bow, 0, 1, 1 - .12 * bow, () => {
    g.beginPath(); g.moveTo(-s * .06, s * .06); g.lineTo(-s * .05, -s * .06); g.lineTo(s * .05, -s * .06); g.lineTo(s * .06, s * .06); g.closePath(); ink(g, c[2], 1.4, c[3]);
    if (kin !== 'celestial') at(g, 0, -s * .27, 0, 1, 1, () => crest(g, s, c, kin, t));
    g.beginPath(); g.moveTo(0, s * .01); g.bezierCurveTo(-s * .1, 0, -s * .14, -s * .08, -s * .135, -s * .17); g.bezierCurveTo(-s * .13, -s * .31, s * .13, -s * .31, s * .135, -s * .17); g.bezierCurveTo(s * .14, -s * .08, s * .1, 0, 0, s * .01); g.closePath(); ink(g, wash(g, 0, -s * .3, 0, 0, [c[0], c[1]]), 1.7, c[3]);
    if (kin === 'celestial') at(g, 0, -s * .29, 0, 1, 1, () => crest(g, s, c, kin, t));
    for (const m of [-1, 1]) { g.beginPath(); if (bow > .5) { g.arc(m * s * .062, -s * .15, s * .034, .2, Math.PI - .2); g.strokeStyle = c[3]; g.lineWidth = 2; g.stroke(); } else { g.moveTo(m * s * .02, -s * .125); g.quadraticCurveTo(m * s * .07, -s * .1, m * s * .105, -s * .175); g.closePath(); ink(g, '#ffffff', 1.4, c[3]); g.beginPath(); g.arc(m * s * .06, -s * .135, s * .013, 0, TAU); g.fillStyle = c[3]; g.fill(); g.beginPath(); g.moveTo(m * s * .012, -s * .145); g.lineTo(m * s * .115, -s * .205); g.lineWidth = 2.6; g.strokeStyle = c[3]; g.stroke(); } }
    g.beginPath(); if (bow > .5) { g.arc(0, -s * .062, s * .03, .2, Math.PI - .2); g.strokeStyle = c[3]; g.lineWidth = 2; g.stroke(); } else { g.moveTo(-s * .055, -s * .045); g.quadraticCurveTo(0, -s * .1, s * .055, -s * .045); g.quadraticCurveTo(0, -s * .012, -s * .055, -s * .045); g.closePath(); ink(g, '#fff', 1.4, c[3]); g.beginPath(); g.moveTo(-s * .05, -s * .048); g.lineTo(s * .05, -s * .048); g.lineWidth = 1.2; g.stroke(); }
  });
  if (u > .5) head();
  for (const m of [-1, 1]) {
    const sh = /** @type {P} */ ([m * s * .22, -s * .6]), el = /** @type {P} */ ([m * s * mix(.34, .5, u), -s * mix(.36, .62, u)]), hd = /** @type {P} */ ([m * s * mix(.09, .46, u), -s * mix(.4, .98, u)]), q2 = (/** @type {number} */ q) => /** @type {P} */ (q < .5 ? [mix(sh[0], el[0], q * 2), mix(sh[1], el[1], q * 2)] : [mix(el[0], hd[0], q * 2 - 1), mix(el[1], hd[1], q * 2 - 1)]);
    // рука одним куском: круглое плечо, локоть уже, предплечье снова толще
    ribbon(g, run(20, q2), (q) => s * (.075 + .022 * Math.cos(q * TAU * 1.5) * (1 - q * .4) - .02 * q)); ink(g, wash(g, sh[0], sh[1], hd[0], hd[1], [c[2], c[1], c[1]]), 1.6, c[3]);
    const a = Math.atan2(hd[1] - el[1], hd[0] - el[0]);
    at(g, hd[0], hd[1], a, 1, m, () => { g.beginPath(); g.roundRect(-s * .05, -s * .07, s * .13, s * .14, s * .045); ink(g, wash(g, -s * .05, 0, s * .08, 0, [c[1], c[0]]), 1.6, c[3]); g.lineWidth = 1.2; g.beginPath(); for (const y of [-.035, 0, .035]) { g.moveTo(s * .035, s * y); g.lineTo(s * .075, s * y); } g.stroke(); });
    if (cuffs > .02) at(g, mix(el[0], hd[0], .66), mix(el[1], hd[1], .66), a, 1, pop(cuffs), () => { g.beginPath(); g.roundRect(-s * .05, -s * .095, s * .1, s * .19, 3); ink(g, wash(g, 0, -s * .1, 0, s * .1, ['#f4feff', '#7fd6f4', '#2a7fb4']), 1.6, '#123a5a'); });
  }
  if (u <= .5) head();
}
/** Огранённый камень: r, a — поворот; c — свет, тело, глубина. @param {G} g @param {number} r @param {number} a @param {string[]} c */
export function jewel(g, r, a, c) {
  const top = [-.62, -.3, .1, .5, .62].map((x, i) => /** @type {P} */ ([x * r * (1 + .06 * Math.sin(a + i)), -r * .62])), mid = [-1, -.52 + .16 * Math.sin(a), .04 + .2 * Math.sin(a), .56 + .14 * Math.sin(a), 1].map((x) => /** @type {P} */ ([x * r, -r * .16])), tip = /** @type {P} */ ([0, r]);
  poly(g, [top[0], top[4], mid[4], tip, mid[0]], true); ink(g, c[1], 2.2, c[3] || DARK);
  for (let i = 0; i < 4; i++) { const lit = .5 + .5 * Math.sin(a * 2 + i * 1.7); poly(g, [mid[i], mid[i + 1], tip], true); g.fillStyle = lit > .62 ? c[0] : lit > .3 ? c[1] : c[2]; g.fill(); poly(g, [top[i], top[i + 1], mid[i + 1], mid[i]], true); g.fillStyle = lit > .45 ? c[0] : c[1]; g.fill(); }
  g.strokeStyle = 'rgba(255, 255, 255, .65)'; g.lineWidth = 1; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(...top[i]); g.lineTo(...mid[i]); g.lineTo(...tip); g.stroke(); } poly(g, mid); g.stroke();
}

// ── ДЕРЕВЬЯ, КУСТ, АГАТ ──

/** Дуб: корни в нуле, рост h; grow 0…1; gulp — ком в стволе (0 у корней, 1 у дупла), −1 нет; mouth — дупло 0…1. @param {G} g @param {number} h @param {number} grow @param {number} gulp @param {number} mouth @param {number} t @param {number} [lean] */
export function oak(g, h, grow, gulp, mouth, t, lean = 0) {
  if (grow <= .02) return; const z = pop(grow), H = h * .62 * z, b = h * .13 * Math.sqrt(z), fat = (/** @type {number} */ q) => (gulp < 0 ? 0 : h * .085 * Math.exp(-(((q - gulp * .55) / .16) ** 2)));
  const X = (/** @type {number} */ q) => lean * h * q * q, wide = (/** @type {number} */ q) => b * (1 + .9 * (1 - q) ** 5 - .28 * q) + fat(q), L = run(14, (q) => [X(q) - wide(q), -H * q]), R = run(14, (q) => [X(q) + wide(q), -H * q]);
  // крона сзади ствола: купы листвы, свет сверху слева, по краю зубчики листьев, без ровных кругов
  const top = X(1), crown = [[-.32, -.6, .2], [.33, -.6, .2], [.02, -.6, .23], [-.2, -.78, .22], [.21, -.8, .21], [0, -.92, .19]], lobe = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r, /** @type {number} */ s) => { g.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU, m = r * (1 + (i % 2 ? .1 : -.04) + .07 * hash(i % 26 + s * 9) + .03 * Math.sin(t / 210 + i)); g.lineTo(x + Math.cos(a) * m, y + Math.sin(a) * m * .92); } g.closePath(); g.fill(); };
  const lay = crown.map(([x, y, r], i) => { const q = pop(clamp(grow * 1.7 - .5 - i * .05)); return { x: top + x * h * z + Math.sin(t / 240 + i) * 1.4, y: y * h * z, r: r * h * q, i }; }).filter((c) => c.r > 1);
  g.fillStyle = '#14321f'; for (const c of lay) lobe(c.x, c.y, c.r + 2.6, c.i); g.fillStyle = '#2f6e3c'; for (const c of lay) lobe(c.x, c.y, c.r, c.i);
  for (const c of lay) { g.fillStyle = '#4b9448'; lobe(c.x - c.r * .13, c.y - c.r * .17, c.r * .78, c.i + 7); g.fillStyle = '#6db556'; lobe(c.x - c.r * .24, c.y - c.r * .32, c.r * .5, c.i + 13); }
  g.lineCap = 'round'; g.lineWidth = Math.max(1.3, h * .014); for (const c of lay) for (let j = 0; j < 7; j++) { const a = hash(c.i * 7 + j) * TAU, d = c.r * mix(.2, .8, hash(c.i * 5 + j * 3)), x = c.x + Math.cos(a) * d, y = c.y + Math.sin(a) * d, u = (y - c.y) / c.r; g.strokeStyle = u > .25 ? '#1f5230' : u > -.2 ? '#7fc562' : '#b4e487'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + h * .02, y + h * .012); g.stroke(); }
  poly(g, [...L, ...R.slice().reverse()], true); ink(g, wash(g, -b, 0, b, 0, ['#b98a5a', '#80552f', '#4d2f1a']), 2);
  g.strokeStyle = 'rgba(52, 30, 16, .7)'; g.lineWidth = 1.4; for (const m of [-.5, 0, .45]) { g.beginPath(); for (let i = 1; i < 12; i++) { const q = i / 14; g.lineTo(X(q) + wide(q) * m + Math.sin(i * 1.3 + m * 5) * 1.3, -H * q); } g.stroke(); }
  if (mouth > .02) { const y = -H * .55, W = b * .72 + b * .5 * mouth, V = h * .15 * mouth; g.beginPath(); g.ellipse(X(.55), y, W * .86, V, 0, 0, TAU); ink(g, '#2a170d', 2.6, '#c79a68'); }
}
/** Куст с лицом: низ в нуле, рост s; eyes 0…1 открылись, look — куда смотрит, legs 0…1 — вытащил корни, step — шаг; mouth 0…1. @param {G} g @param {number} s @param {number} eyes @param {number} look @param {number} legs @param {number} step @param {number} mouth @param {number} t */
export function shrub(g, s, eyes, look, legs, step, mouth, t) {
  const up = s * .24 * legs; if (legs > .03) for (const m of [-1, 1]) { const u = Math.sin(step + (m > 0 ? 0 : Math.PI)), x = m * s * .16; const f = /** @type {P} */ ([x + u * s * .14, -Math.max(0, u) * s * .1]); limb(g, [[x, -up * 1.2], [x + m * s * .06, -up * .6], f], s * .1, ['#6b4527', '#b58453', DARK]); for (const j of [-1, 0, 1]) { g.beginPath(); g.moveTo(...f); g.lineTo(f[0] + j * s * .09, f[1] + s * .04); g.strokeStyle = '#b58453'; g.lineWidth = 2; g.stroke(); } }
  g.save(); g.translate(0, -up); for (const m of [-1, 1]) bough(g, (q) => [m * s * (.22 + .42 * q), -s * (.36 + .16 * q + .1 * Math.sin(step + q * 2 + m) * legs)], 1, s * .055, s * .15, 5, t);
  for (const [k, c] of /** @type {[number, string][]} */ ([[1.12, '#173a22'], [1, '#4c9a48'], [.7, '#79c25e']])) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = s * (.21 + .03 * Math.sin(t / 200 + i)) * k; g.beginPath(); g.arc(Math.cos(a) * s * .22, -s * .44 + Math.sin(a) * s * .24 - (k < 1 ? s * .04 : 0), r, 0, TAU); g.fillStyle = c; g.fill(); }
  g.fillStyle = '#79c25e'; g.beginPath(); g.arc(0, -s * .44, s * .24, 0, TAU); g.fill(); for (let i = 0; i < 12; i++) { const a = i * 2.4, d = s * (.2 + .2 * hash(i)); at(g, Math.cos(a) * d, -s * .44 + Math.sin(a) * d, a, 1, 1, () => leaf(g, s * .11, i % 2 ? '#a6e07c' : '#5fae50')); }
  if (eyes > .02) { for (const m of [-1, 1]) { g.beginPath(); g.ellipse(m * s * .13, -s * .5, s * .095, s * .12 * eyes, 0, 0, TAU); ink(g, '#fffdf0', 1.7); if (eyes > .3) { g.beginPath(); g.arc(m * s * .13 + look * s * .035, -s * .5, s * .045, 0, TAU); g.fillStyle = DARK; g.fill(); } } }
  if (mouth > .02) { g.beginPath(); g.ellipse(0, -s * .31, s * .08, s * .07 * mouth, 0, 0, TAU); ink(g, '#6b2530', 1.5); } g.restore();
}
/** Агат в разрезе: кольца камня, середина светится. @param {G} g @param {number} r @param {number} a */
export function agate(g, r, a) {
  if (r < .8) return; const ring = (/** @type {number} */ k, /** @type {string} */ c, edge = 0) => { g.beginPath(); for (let i = 0; i <= 26; i++) { const b = i / 26 * TAU; const m = r * k * (1 + .07 * Math.sin(b * 3 + 1) + .05 * Math.sin(b * 5 + 2)); g.lineTo(Math.cos(b) * m, Math.sin(b) * m * .86); } g.closePath(); g.fillStyle = c; g.fill(); if (edge) { g.strokeStyle = DARK; g.lineWidth = edge; g.stroke(); } };
  g.save(); g.rotate(a); ['#6b3a2a', '#c9764a', '#f6d8b0', '#b8524a', '#ffe9cc', '#6a8fc0', '#e8f4ff', '#fffdf2'].forEach((c, i) => ring(1 - i * .12, c, i ? 0 : 2)); g.beginPath(); g.ellipse(-r * .4, -r * .4, r * .26, r * .11, -.7, 0, TAU); g.fillStyle = 'rgba(255, 255, 255, .7)'; g.fill(); g.restore();
}

// ── СОТВОРЕНИЕ ──

/** Что вышло из-под рук: силуэт точёной вещи [высота 0…1, полуширина], цвета, пояски. @type {Record<string, {f: [number, number][], c: string[], ring: number[], m: string}>} */
export const MADE = {
  plant: { f: [[0, .26], [.12, .34], [.3, .41], [.5, .44], [.7, .41], [.88, .34], [1, .27]], c: ['#e8bb7c', '#a86f38', '#5a3517'], ring: [.16, .84], m: 'wood' },
  stone: { f: [[0, .3], [.08, .28], [.14, .12], [.3, .16], [.52, .38], [.7, .36], [.84, .16], [.93, .17], [1, .27]], c: ['#ffffff', '#cdd6e2', '#7d899c'], ring: [.52, .7], m: 'stone' },
  metal: { f: [[0, .3], [.06, .28], [.12, .08], [.4, .07], [.48, .14], [.58, .32], [.8, .36], [1, .4]], c: ['#fff6bc', '#efb63e', '#8f5a12'], ring: [.62, .9], m: 'metal' },
  gem: { f: [[0, .02], [.3, .24], [.62, .5], [.74, .5], [.86, .38], [1, .26]], c: ['#ffd8f0', '#e0387e', '#6d0f3e'], ring: [], m: 'gem' },
  adamant: { f: [[0, .47], [.07, .43], [.22, .32], [.5, .27], [.7, .25], [.81, .17], [.86, .06], [.93, .1], [1, .05]], c: ['#e6f0ff', '#7288a8', '#2a3650'], ring: [.1, .3, .66], m: 'metal' },
};
/** Сырая теневая глина на круге и то, во что она выросла. q 0 ком, 1 готовая вещь; real 0…1 — стала настоящей (снизу вверх); spin — поворот. Низ в нуле, рост s. @param {G} g @param {number} s @param {string} kind @param {number} q @param {number} real @param {number} spin */
export function turned(g, s, kind, q, real, spin) {
  const T = MADE[kind] || MADE.stone, N = 26, look = (/** @type {number} */ u) => { const f = T.f; let i = 0; while (i < f.length - 2 && u > f[i + 1][0]) i++; const a = f[i], b = f[i + 1], z = clamp((u - a[0]) / (b[0] - a[0])); return mix(a[1], b[1], kind === 'gem' ? z : z * z * (3 - 2 * z)); };
  const H = s * mix(.42, 1, q), r = (/** @type {number} */ u) => s * (mix(.46 * Math.sqrt(Math.max(0, 1 - (u * 1.04) ** 2.4)), look(u), q) + (1 - real) * .018 * Math.sin(u * 16 + spin * 2)), side = (/** @type {number} */ m) => run(N, (u) => [m * r(u), -H * u]);
  const path = () => poly(g, [...side(-1), ...side(1).reverse()], true); path(); ink(g, wash(g, -s * .45, 0, s * .45, 0, ['#8a7ab8', '#4a3a72', '#1f1636']), 2, '#120c22');
  g.save(); path(); g.clip(); if (real < 1) for (let i = 0; i < 7; i++) { const u = (i + .5) / 7, x = Math.sin(spin * 1.6 + i * 1.9); g.beginPath(); g.ellipse(x * r(u) * .3, -H * u, r(u) * .62, s * .016, 0, 0, TAU); g.fillStyle = 'rgba(196, 176, 255, .45)'; g.fill(); }
  if (real > 0) { g.beginPath(); g.rect(-s, -H * real, s * 2, H * real + 4); g.clip(); g.fillStyle = wash(g, -s * .45, 0, s * .45, 0, [T.c[1], T.c[0], T.c[1], T.c[2]]); g.fillRect(-s, -H, s * 2, H + 2);
    if (T.m === 'wood') { g.strokeStyle = 'rgba(70, 38, 14, .75)'; g.lineWidth = 1.6; for (const x of [-.7, -.35, 0, .35, .7]) { g.beginPath(); for (let i = 0; i <= 10; i++) g.lineTo(x * r(i / 10), -H * i / 10); g.stroke(); } }
    if (T.m === 'stone') { g.strokeStyle = 'rgba(122, 138, 168, .55)'; g.lineWidth = 1.4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-s * .4, -H * (i + .2) / 5); g.quadraticCurveTo(0, -H * (i + .9) / 5, s * .4, -H * (i + .4) / 5); g.stroke(); } }
    if (T.m === 'gem') for (let i = 0; i < 6; i++) { const x0 = mix(-1, 1, i / 6), x1 = mix(-1, 1, (i + 1) / 6), lit = Math.sin(i * 2.1 + spin * .4); poly(g, [[x0 * r(.68), -H * .68], [x1 * r(.68), -H * .68], [0, 0]], true); g.fillStyle = lit > .4 ? T.c[0] : lit > -.3 ? T.c[1] : T.c[2]; g.fill(); poly(g, [[x0 * r(1), -H], [x1 * r(1), -H], [x1 * r(.68), -H * .68], [x0 * r(.68), -H * .68]], true); g.fillStyle = lit > 0 ? T.c[1] : T.c[0]; g.fill(); g.strokeStyle = 'rgba(255, 255, 255, .55)'; g.lineWidth = 1; g.stroke(); }
    for (const u of T.ring) for (const [lw, c, o] of /** @type {[number, string, number][]} */ ([[s * .055, T.m === 'wood' ? '#5d6474' : T.c[2], 0], [s * .022, T.m === 'wood' ? '#c4ccd8' : T.c[0], -s * .012]])) { g.beginPath(); g.ellipse(0, -H * u + o, r(u) * 1.02, r(u) * .12, 0, 0, Math.PI); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); }
    if (T.m !== 'wood') { g.fillStyle = 'rgba(255, 255, 255, .6)'; g.beginPath(); for (let i = 2; i <= 22; i++) g.lineTo(-r(i / 24) * .66, -H * i / 24); for (let i = 22; i >= 2; i--) g.lineTo(-r(i / 24) * .5, -H * i / 24); g.closePath(); g.fill(); } }
  g.restore(); path(); g.strokeStyle = DARK; g.lineWidth = 2; g.stroke();
}

// ── СОН ──

/** Пузырь сна: клубы по краю, внутри рисует look. @param {G} g @param {number} w @param {number} h @param {number} t @param {() => void} look */
export function bubble(g, w, h, t, look) {
  if (w < 3) return; const n = 13, puffs = Array.from({ length: n }, (_, i) => { const a = i / n * TAU + Math.sin(t / 700) * .06; return [Math.cos(a) * w * .8, Math.sin(a) * h * .74, Math.min(w, h) * (.3 + .06 * hash(i) + .012 * Math.sin(t / 210 + i * 2))]; });
  const all = (/** @type {number} */ d) => { g.beginPath(); for (const [x, y, r] of puffs) { g.moveTo(x + r + d, y); g.arc(x, y, r + d, 0, TAU); } g.moveTo(w * .84 + d, 0); g.ellipse(0, 0, w * .84 + d, h * .8 + d, 0, 0, TAU); }; all(2.4); g.fillStyle = '#2b2a58'; g.fill(); all(0); g.fillStyle = '#e9edff'; g.fill();
  g.save(); g.beginPath(); g.ellipse(0, 0, w * .86, h * .8, 0, 0, TAU); g.fillStyle = wash(g, 0, -h, 0, h, ['#1f2158', '#4a4596', '#a878c0']); g.fill(); g.clip(); look(); g.restore();
}

// ── ОГОНЬ, ОБЛАКО, СТЕНА СВЕТА ──

/** Насекомое-саранча: летит вдоль x. @param {G} g @param {number} r @param {number} flap */
export function locust(g, r, flap) {
  g.fillStyle = `rgba(226, 238, 190, ${.35 + .3 * flap})`; for (const m of [-1, 1]) { g.beginPath(); g.ellipse(-r * .35, m * r * .5 * (0.5 + flap), r * .9, r * .34, m * .5, 0, TAU); g.fill(); }
  g.beginPath(); g.ellipse(0, 0, r, r * .36, 0, 0, TAU); g.fillStyle = '#a7a23a'; g.fill(); g.strokeStyle = '#1b1d08'; g.lineWidth = Math.max(.8, r * .2); g.stroke(); g.beginPath(); g.arc(r * .8, 0, r * .34, 0, TAU); g.fillStyle = '#c0d060'; g.fill(); g.stroke();
}
/** Нерв: ветвь от точки, с шишками-синапсами. Возвращает точки: сначала ствол, потом отростки. @param {P} a @param {P} b @param {number} seed @returns {P[][]} */
export function nerve(a, b, seed) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, trunk = run(16, (q) => { const v = Math.sin(q * Math.PI) * (Math.sin(q * 7 + seed) * L * .06 + (hash(seed) - .5) * L * .24); return [a[0] + dx * q + nx * v, a[1] + dy * q + ny * v]; }), list = [trunk];
  for (let i = 0; i < 5; i++) { const j = 3 + i * 2 + (hash(seed + i) > .5 ? 1 : 0), m = i % 2 ? 1 : -1, l = L * mix(.12, .24, hash(seed * 3 + i)), [x, y] = trunk[j], b0 = Math.atan2(dy, dx) + m * mix(.6, 1.2, hash(seed + i * 7)); list.push(run(6, (q) => [x + Math.cos(b0 + q * m * .5) * l * q, y + Math.sin(b0 + q * m * .5) * l * q])); }
  return list;
}
export { at, hash, ink, inn, line, out, part, poly, pop, TAU, wash };
/** Дерево, что вытащило корни и пошло: низ в нуле, рост h; eyes 0…1, step — шаг, legs 0…1. @param {G} g @param {number} h @param {number} eyes @param {number} legs @param {number} step @param {number} t */
export function treant(g, h, eyes, legs, step, t) {
  const up = h * .16 * legs; if (legs > .03) for (const m of [-1, 1]) { const u = Math.sin(step + (m > 0 ? 0 : Math.PI)), f = /** @type {P} */ ([m * h * .08 + u * h * .1, -Math.max(0, u) * h * .07]); limb(g, [[m * h * .05, -up * 1.3], [m * h * .11, -up * .6], f], h * .11, ['#5a3a20', '#9a6a3e', DARK]); for (const j of [-1, 0, 1]) { g.beginPath(); g.moveTo(...f); g.lineTo(f[0] + j * h * .07, f[1] + h * .025); g.strokeStyle = '#9a6a3e'; g.lineWidth = 2.4; g.stroke(); } }
  g.save(); g.translate(0, -up); for (const m of [-1, 1]) limb(g, [[m * h * .08, -h * .34], [m * h * .22, -h * (.3 + .05 * Math.sin(step + m))], [m * h * .3, -h * (.42 + .08 * Math.sin(step + m * 2))]], h * .07, ['#5a3a20', '#9a6a3e', DARK]);
  oak(g, h, 1, -1, 0, t, .015 * Math.sin(step)); if (eyes > .02) for (const m of [-1, 1]) { g.beginPath(); g.ellipse(m * h * .045, -h * .33, h * .032, h * .042 * eyes, 0, 0, TAU); ink(g, '#fff6c4', 1.6); if (eyes > .3) { g.beginPath(); g.arc(m * h * .045 + h * .008, -h * .33, h * .015, 0, TAU); g.fillStyle = DARK; g.fill(); } } if (eyes > .5) { g.beginPath(); g.moveTo(-h * .04, -h * .24); g.quadraticCurveTo(0, -h * .215, h * .045, -h * .245); g.strokeStyle = '#2a170d'; g.lineWidth = 2.6; g.stroke(); } g.restore();
}
