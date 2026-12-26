// Рисунки части «Заклинания 2 круга, вторая треть»: вещи, звери и руки, которыми это делают. Сцены на листе — spells2b.js и
// spells2b-self.js, броски — spells2b-rolls.js. Всё считается формулами, картинок нет: чёткость одна на любом экране.
import { inn, mix, out, part } from '../kit.js';
import { limb } from '../../roll-fx/draw.js';
import { sheet } from './surge-draw.js';
import { at, DARK, flame, hash, ink, poly, TAU, WILD } from './druid-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */

/** Точки кривой f(0…1). @param {number} n @param {(q: number) => P} f @param {number} [a] @param {number} [b] @returns {P[]} */
export const run = (n, f, a = 0, b = 1) => Array.from({ length: n + 1 }, (_, i) => f(mix(a, b, i / n)));
/** Точка на кривой с одной опорой. @param {P} a @param {P} m @param {P} b @param {number} q @returns {P} */
export const bow = (a, m, b, q) => { const u = 1 - q; return [u * u * a[0] + 2 * u * q * m[0] + q * q * b[0], u * u * a[1] + 2 * u * q * m[1] + q * q * b[1]]; };

/** Теневой клинок вдоль оси x: рукоять в нуле, остриё в L. Тело тёмное, свет только по кромке; q — сколько клинка уже вытянулось. @param {G} g @param {number} L @param {number} b @param {number} t @param {number} [q] */
export function shadeSword(g, L, b, t, q = 1) {
  const l = L * q, wave = (/** @type {number} */ x, /** @type {number} */ s) => Math.sin(x / 9 + t / 70 + s) * b * .22 * (x / L);
  if (l > 2) {
    // спинка дымит, лезвие ровное
    g.beginPath(); g.moveTo(0, -b * .8); for (let i = 1; i <= 12; i++) { const x = l * i / 12; g.lineTo(x, -b * (1.05 - .95 * (i / 12) ** 3) + wave(x, 0) - (i % 3 === 1 ? b * .5 : 0)); }
    g.lineTo(l, 0); g.quadraticCurveTo(l * .8, b * .95, 0, b * .8); g.closePath();
    const c = g.createLinearGradient(0, 0, L, 0); c.addColorStop(0, '#2c1a4c'); c.addColorStop(.6, '#5a37a0'); c.addColorStop(1, '#9d74ea'); ink(g, c, 1.6, '#120b20');
    for (const [w, col] of /** @type {[number, string][]} */ ([[4.5, 'rgba(176, 130, 255, .35)'], [1.6, '#ecdcff']])) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(l, 0); g.quadraticCurveTo(l * .8, b * .95, b * .5, b * .8); g.stroke(); }
  }
  g.beginPath(); g.moveTo(-b * .2, -b * 2.3); g.quadraticCurveTo(b * 1.5, 0, -b * .2, b * 2.3); g.quadraticCurveTo(b * .1, 0, -b * .2, -b * 2.3); g.closePath(); ink(g, '#b89aec', 1.4, '#120b20');
  g.beginPath(); g.roundRect(-b * 3.8, -b * .5, b * 3.8, b, 2); ink(g, '#3a2560', 1.3, '#120b20'); g.beginPath(); g.arc(-b * 4.1, 0, b * .72, 0, TAU); ink(g, '#b89aec', 1.3, '#120b20');
}

/** Кривой клинок из огня вдоль оси x, выгнут вниз; язычки сходят со спинки. @param {G} g @param {number} L @param {number} b @param {number} t @param {number} [q] */
export function fireSword(g, L, b, t, q = 1) {
  const n = 18, axis = (/** @type {number} */ u) => /** @type {P} */ ([u * L * q, Math.sin(u * Math.PI * .62) * -b * 1.5 * q]);
  const layer = (/** @type {number} */ z, /** @type {string} */ col, /** @type {number} */ lick) => {
    g.beginPath();
    for (let i = 0; i <= n; i++) { const u = i / n, [x, y] = axis(u), h = b * z * Math.sin(Math.min(1, .28 + u * .9) * Math.PI) ** .7, z0 = lick * b * (.35 + .65 * Math.abs(Math.sin(i * 1.9 + t / 58))) * (i % 2) * (1 - u * .4); g.lineTo(x - z0 * .5, y - h - z0); }
    const [ex, ey] = axis(1.05); g.lineTo(ex, ey + b * .5);
    for (let i = n; i >= 0; i--) { const u = i / n, [x, y] = axis(u); g.lineTo(x, y + b * z * Math.sin(Math.min(1, .28 + u * .9) * Math.PI) ** .7 * .8); }
    g.closePath(); g.fillStyle = col; g.fill();
  };
  if (q > .02) { layer(1.45, 'rgba(150, 34, 12, .9)', 1.5); layer(1.12, '#ef6a22', 1.2); layer(.74, '#ffc04a', .7); layer(.32, '#fff6d6', 0); }
  g.beginPath(); g.roundRect(-b * 2.7, -b * .42, b * 2.7, b * .84, 2); ink(g, '#6b2f1c', 1.3); g.beginPath(); g.ellipse(0, 0, b * .42, b * 1.35, 0, 0, TAU); ink(g, '#f0a648', 1.4); g.beginPath(); g.arc(-b * 2.9, 0, b * .55, 0, TAU); ink(g, '#f0a648', 1.2);
}

/** Шар огня, который катится: пятна жара уходят за край и выходят с другого. spin — сколько прокатился, радиан; dx, dy — куда. @param {G} g @param {number} x @param {number} y @param {number} r @param {number} spin @param {number} dx @param {number} dy @param {number} t */
export function fireBall(g, x, y, r, spin, dx, dy, t) {
  const a = Math.atan2(dy + Math.hypot(dx, dy) * .45, dx); // пламя сбивает против хода, и само оно тянется вверх
  g.save(); g.translate(x, y); g.lineJoin = 'round';
  for (const [b, w, h, i] of [[-.7, .42, 1.35, 0], [.66, .46, 1.5, 1], [-.28, .56, 1.9, 3], [.2, .7, 2.2, 2]]) at(g, 0, 0, a - Math.PI / 2 + b, 1, 1, () => { g.translate(0, r * .35); flame(g, r * w, r * h, t + i * 170, WILD, Math.sin(t / 90 + i) * .2); });
  g.beginPath(); g.arc(0, 0, r, 0, TAU); const l = g.createRadialGradient(-r * .25, -r * .3, r * .1, 0, 0, r); l.addColorStop(0, '#fff2bd'); l.addColorStop(.4, '#ffb23c'); l.addColorStop(.8, '#e2571c'); l.addColorStop(1, '#8f2410'); g.fillStyle = l; g.fill(); g.save(); g.clip();
  g.rotate(a);
  for (let i = 0; i < 9; i++) { // корка: тёмные острова едут по шару
    const lat = (hash(i) - .5) * 1.9, lon = i * 2.4 + spin, z = Math.cos(lon) * Math.cos(lat); if (z < .05) continue;
    const X = Math.sin(lon) * Math.cos(lat) * r, Y = Math.sin(lat) * r, s = r * mix(.16, .3, hash(i + 4)); g.beginPath(); for (let j = 0; j < 7; j++) { const b = j / 7 * TAU, q = s * mix(.7, 1.15, hash(i * 7 + j)); g.lineTo(X + Math.cos(b) * q * z, Y + Math.sin(b) * q); } g.closePath(); g.fillStyle = 'rgba(122, 30, 12, .82)'; g.fill(); g.strokeStyle = 'rgba(255, 224, 130, .85)'; g.lineWidth = r * .045; g.stroke();
  }
  g.restore(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.strokeStyle = 'rgba(82, 18, 10, .85)'; g.lineWidth = 1.5; g.stroke(); g.restore();
}

/** Лапа паука: бедро, колено над телом, стопа. @param {G} g @param {number} hx @param {number} hy @param {number} fx @param {number} fy @param {number} s @param {number} nx куда наружу @param {number} ny */
export function spiderLeg(g, hx, hy, fx, fy, s, nx, ny) {
  const kx = mix(hx, fx, .46) + nx * s * .16, ky = mix(hy, fy, .46) + ny * s * .16 - s * .46;
  limb(g, run(10, (q) => (q < .5 ? [mix(hx, kx, q * 2), mix(hy, ky, q * 2)] : [mix(kx, fx, q * 2 - 1), mix(ky, fy, q * 2 - 1)])), s * .36, ['#5d4a80', '#c4b0ea', DARK]);
  g.beginPath(); g.arc(kx, ky, s * .13, 0, TAU); ink(g, '#b39ddb', 1); g.strokeStyle = '#17141f'; g.lineWidth = 1; for (const q of [.25, .5, .75]) { const x = mix(kx, fx, q), y = mix(ky, fy, q); g.beginPath(); g.moveTo(x, y); g.lineTo(x + nx * s * .12, y + ny * s * .12 - s * .08); g.stroke(); }
}

/** Шов в пространстве: рваная щель, за которой видно другое место: небо, луна, холмы. open 0…1. @param {G} g @param {number} x @param {number} y @param {number} h @param {number} open @param {number} t @param {number} hue 0 зелёный … 1 лиловый */
export function rift(g, x, y, h, open, t, hue) {
  if (open <= .01) return;
  const w = h * .27 * open, H = h * mix(.55, 1, open), n = 13, lean = (hue > .5 ? 1 : -1) * h * .09, side = (/** @type {number} */ q, /** @type {number} */ s) => { const i = Math.round(q * n), e = i === 0 || i === n ? 0 : (hash(i * 7 + (s > 0 ? 3 : 0) + hue * 50) - .5) * h * .075; return /** @type {P} */ ([x + s * Math.sin(q * Math.PI) ** .62 * w + (q - .5) * 2 * lean + e * open + Math.sin(q * 6 + t / 110) * 1.2, y + (q - .5) * H]); };
  const path = () => { g.beginPath(); for (const p of run(n, (q) => side(q, 1))) g.lineTo(...p); for (const p of run(n, (q) => side(q, -1)).reverse()) g.lineTo(...p); g.closePath(); };
  const C = hue > .5 ? ['#241046', '#7a3fc0', '#ffb3e6', '#fff1c4', '#3d2069', '#1c0c3a'] : ['#06283f', '#147a86', '#a6f7d2', '#fdfbe0', '#0f5058', '#062c38'];
  g.save(); path(); const l = g.createLinearGradient(0, y - H / 2, 0, y + H / 2); l.addColorStop(0, C[0]); l.addColorStop(.45, C[1]); l.addColorStop(.68, C[2]); g.fillStyle = l; g.fill(); g.clip();
  g.fillStyle = 'rgba(255, 255, 255, .9)'; for (let i = 0; i < 9; i++) g.fillRect(x + (hash(i + hue * 9) - .5) * h * .5, y - H * mix(.44, .1, hash(i + 5)), 1.3, 1.3);
  g.beginPath(); g.arc(x - h * .06, y - H * .12, h * .085, 0, TAU); g.fillStyle = C[3]; g.fill();
  for (const [u, c, f] of /** @type {[number, string, number][]} */ ([[.2, C[4], 17], [.33, C[5], 11]])) { g.beginPath(); g.moveTo(x - h * .5, y + h); for (let i = 0; i <= 12; i++) g.lineTo(x + (i / 12 - .5) * h, y + H * u - Math.abs(Math.sin(i * .9 + f)) * h * .09); g.lineTo(x + h * .5, y + h); g.closePath(); g.fillStyle = c; g.fill(); }
  g.restore(); path(); g.lineJoin = 'round'; for (const [lw, c] of /** @type {[number, string][]} */ ([[5, 'rgba(18, 13, 30, .6)'], [2.1, hue > .5 ? '#f0d4ff' : '#d2fff0'], [.8, '#fff']])) { g.strokeStyle = c; g.lineWidth = lw; g.stroke(); }
}

/** Еловая лапа вдоль оси x: черенок в нуле, хвоя назад к концу. bend — куда гнёт. @param {G} g @param {number} L @param {number} bend */
export function fir(g, L, bend) {
  const f = (/** @type {number} */ q) => /** @type {P} */ ([q * L, bend * q * q]);
  g.lineCap = 'round';
  for (const [dark, lw] of /** @type {[boolean, number][]} */ ([[true, 4], [false, 2]])) for (let i = 2; i <= 24; i++) { const q = i / 24, [x, y] = f(q), n = L * .3 * Math.sin(Math.min(1, .25 + (1 - q) * 1.1) * Math.PI * .6) + 3; for (const s of [-1, 1]) { const b = s * mix(.95, .5, q) + bend / L * q; g.strokeStyle = dark ? '#14301f' : i % 3 === 0 ? '#9fd08a' : i % 2 ? '#4f9358' : '#6bb068'; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * n, y + Math.sin(b) * n); g.stroke(); } }
  limb(g, run(8, f), L * .075, ['#6b4a30', '#b08a5c', DARK]);
}

/** Крыса бежит вдоль x: спина горбом, хвост волной, лапы мелькают. Лапы стоят на y = 0; ph — шаг, go 0…1 — бежит или замерла и нюхает. @param {G} g @param {number} s длина тела @param {number} ph @param {number} go */
export function ratRun(g, s, ph, go) {
  const bob = Math.sin(ph * 2) * s * .03 * go, sit = (1 - go) * .16; g.lineCap = g.lineJoin = 'round';
  for (const [lw, c] of /** @type {[number, string][]} */ ([[4, DARK], [2, '#d9a3a0']])) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 12; i++) { const q = i / 12; g.lineTo(-s * (.42 + q * .7), -s * .2 + Math.sin(q * 6 - ph * .5) * s * .07 * q - q * s * .06); } g.stroke(); }
  const paw = (/** @type {number} */ x, /** @type {number} */ p, /** @type {string} */ c) => { const a = Math.sin(ph + p) * go, u = Math.max(0, Math.cos(ph + p)) * go; for (const [lw, col] of /** @type {[number, string][]} */ ([[s * .13 + 2.4, DARK], [s * .13, c]])) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x * s, -s * .16); g.lineTo(s * (x + a * .16), -s * (.05 + u * .08)); g.stroke(); } };
  paw(-.26, .4, '#7a6a63'); paw(.2, 3.4, '#7a6a63');
  g.save(); g.translate(0, bob); g.rotate(-sit);
  g.beginPath(); g.moveTo(-s * .5, -s * .2); g.bezierCurveTo(-s * .5, -s * .56, -s * .1, -s * .6, s * .16, -s * .46); g.quadraticCurveTo(s * .4, -s * .44, s * .62, -s * .2); g.quadraticCurveTo(s * .5, -s * .1, s * .3, -s * .12); g.quadraticCurveTo(-s * .1, -s * .04, -s * .5, -s * .2); g.closePath(); const l = g.createLinearGradient(0, -s * .55, 0, -s * .08); l.addColorStop(0, '#9a877d'); l.addColorStop(1, '#e4d5c8'); ink(g, l, 1.5);
  g.beginPath(); g.arc(s * .24, -s * .46, s * .1, 0, TAU); ink(g, '#d9a3a0', 1.2); g.fillStyle = DARK; g.beginPath(); g.arc(s * .43, -s * .28, s * .035, 0, TAU); g.fill(); g.fillStyle = '#e8908e'; g.beginPath(); g.arc(s * .61, -s * .2, s * .04, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(255, 250, 240, .75)'; g.lineWidth = .8; for (const e of [-.1, .03, .14]) { g.beginPath(); g.moveTo(s * .55, -s * .2); g.lineTo(s * .7, -s * (.2 + e) + Math.sin(ph) * 1); g.stroke(); }
  g.restore(); paw(-.32, 2, '#a89488'); paw(.26, 5, '#a89488');
}

/** Рогатина лозоходца: два конца держат, третий ищет. Развилка в нуле, нос вниз. @param {G} g @param {number} s @param {number} dip клюнула 0…1 */
export function dowser(g, s, dip) {
  const w = ['#8a6238', '#d6ab73', DARK];
  for (const m of [-1, 1]) limb(g, run(8, (q) => [m * s * .62 * q ** .8, -s * (.95 * q + .12 * Math.sin(q * Math.PI))]), s * .17, w);
  limb(g, run(6, (q) => [Math.sin(q * 2) * s * .04 * dip, s * q * mix(.6, .78, dip)]), s * .2, w); g.beginPath(); g.arc(0, 0, s * .1, 0, TAU); ink(g, '#b98a54', 1.1);
}

/** Зуб капкана или шип: основание в нуле, остриё вдоль −y. @param {G} g @param {number} b @param {number} h @param {string[]} c свет, тень */
export function fang(g, b, h, c) { g.beginPath(); g.moveTo(-b, 0); g.lineTo(0, -h); g.lineTo(b, 0); g.closePath(); ink(g, c[1], 1.3); g.beginPath(); g.moveTo(-b * .6, 0); g.lineTo(0, -h * .9); g.lineTo(0, 0); g.closePath(); g.fillStyle = c[0]; g.fill(); }

/** Голова змеи вдоль оси x, пасть в нуле смотрит вправо. fangs — клыки целы. @param {G} g @param {number} s @param {number} jaw @param {number} fangs 0…1 @param {number} [daze] ошалела */
export function viper(g, s, jaw, fangs, daze = 0) {
  g.save(); g.rotate(jaw * .42); g.beginPath(); g.moveTo(-s * 1.1, 0); g.quadraticCurveTo(-s * .5, s * .42, s * .12, s * .16); g.quadraticCurveTo(s * .2, s * .02, 0, 0); g.closePath(); ink(g, '#5f8a35', 1.4); g.beginPath(); g.moveTo(-s * .7, s * .02); g.lineTo(s * .02, s * .06); g.lineTo(-s * .4, s * .16); g.closePath(); g.fillStyle = '#c8505a'; g.fill(); g.restore();
  g.save(); g.rotate(-jaw * .5);
  if (fangs > .02) for (const x of [-.05, -.24]) { g.beginPath(); g.moveTo(s * (x - .07), s * .02); g.quadraticCurveTo(s * x, s * .3 * fangs, s * (x - .1), s * .42 * fangs); g.quadraticCurveTo(s * (x + .1), s * .24 * fangs, s * (x + .07), 0); g.closePath(); ink(g, '#fffbe6', 1); }
  g.beginPath(); g.moveTo(-s * 1.15, s * .06); g.quadraticCurveTo(-s * 1.05, -s * .6, -s * .5, -s * .56); g.quadraticCurveTo(0, -s * .44, s * .2, -s * .08); g.quadraticCurveTo(s * .22, s * .06, 0, s * .05); g.closePath(); const l = g.createLinearGradient(0, -s * .6, 0, s * .1); l.addColorStop(0, '#a9d65a'); l.addColorStop(1, '#557f2f'); ink(g, l, 1.5);
  g.fillStyle = '#3d5f22'; for (const [X, Y] of [[-.82, -.34], [-.62, -.44], [-.6, -.24]]) { g.beginPath(); g.ellipse(s * X, s * Y, s * .09, s * .06, .4, 0, TAU); g.fill(); }
  if (daze > .5) { g.strokeStyle = DARK; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-s * .38, -s * .36); g.lineTo(-s * .2, -s * .2); g.moveTo(-s * .2, -s * .36); g.lineTo(-s * .38, -s * .2); g.stroke(); } else { g.beginPath(); g.ellipse(-s * .28, -s * .28, s * .11, s * .1, 0, 0, TAU); ink(g, '#ffd94a', 1.1); g.fillStyle = DARK; g.beginPath(); g.ellipse(-s * .27, -s * .28, s * .03, s * .09, 0, 0, TAU); g.fill(); }
  g.restore();
}

/** Колокол: висит в нуле, качнулся на a, язык отстаёт. @param {G} g @param {number} s @param {number} a @param {number} tongue */
export function chime(g, s, a, tongue) {
  g.save(); g.rotate(a); g.strokeStyle = DARK; g.lineWidth = s * .16; g.beginPath(); g.arc(0, s * .08, s * .13, 0, TAU); g.stroke(); g.strokeStyle = '#e0ab4e'; g.lineWidth = s * .08; g.stroke();
  g.save(); g.translate(0, s * .3); g.rotate(tongue); g.strokeStyle = DARK; g.lineWidth = s * .1; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, s * .86); g.stroke(); g.beginPath(); g.arc(0, s * .92, s * .14, 0, TAU); ink(g, '#b9803a', 1.2); g.restore();
  g.beginPath(); g.moveTo(-s * .2, s * .26); g.quadraticCurveTo(-s * .5, s * .36, -s * .5, s * .78); g.quadraticCurveTo(-s * .54, s * 1.02, -s * .74, s * 1.12); g.lineTo(s * .74, s * 1.12); g.quadraticCurveTo(s * .54, s * 1.02, s * .5, s * .78); g.quadraticCurveTo(s * .5, s * .36, s * .2, s * .26); g.quadraticCurveTo(0, s * .18, -s * .2, s * .26); g.closePath();
  const l = g.createLinearGradient(-s * .6, 0, s * .6, 0); l.addColorStop(0, '#a8732e'); l.addColorStop(.35, '#ffe1a0'); l.addColorStop(.6, '#d99c42'); l.addColorStop(1, '#8a5724'); ink(g, l, 1.7); g.strokeStyle = 'rgba(94, 56, 20, .8)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-s * .54, s * .92); g.lineTo(s * .54, s * .92); g.stroke(); g.restore();
}

/** Голова гончей боком: нос вверх-вправо, длинные уши. sniff — раздула ноздрю, ear — ухо приподнято. Шея уходит вниз из нуля. @param {G} g @param {number} s @param {number} nod @param {number} sniff @param {number} ear @param {number} blink */
export function hound(g, s, nod, sniff, ear, blink) {
  const fur = '#b9793f', lite = '#efc890', deep = '#6d4022';
  g.beginPath(); g.moveTo(-s * .5, s * .5); g.quadraticCurveTo(-s * .5, -s * .4, -s * .12, -s * .72); g.lineTo(s * .34, -s * .42); g.quadraticCurveTo(s * .26, s * .1, s * .5, s * .5); g.closePath(); ink(g, fur, 1.6);
  g.beginPath(); g.moveTo(s * .1, s * .5); g.quadraticCurveTo(s * .04, -s * .1, s * .26, -s * .4); g.quadraticCurveTo(s * .24, s * .1, s * .46, s * .5); g.closePath(); g.fillStyle = lite; g.fill();
  g.save(); g.translate(0, -s * .72); g.rotate(-nod);
  g.beginPath(); g.moveTo(s * .2, s * .28); g.quadraticCurveTo(s * .7, s * .4, s * .98, s * .16); g.lineTo(s * .9, s * .02); g.lineTo(s * .2, s * .06); g.closePath(); ink(g, lite, 1.4);
  g.beginPath(); g.moveTo(-s * .44, s * .16); g.quadraticCurveTo(-s * .46, -s * .42, 0, -s * .44); g.quadraticCurveTo(s * .3, -s * .42, s * .42, -s * .16); g.quadraticCurveTo(s * .8, -s * .14, s * 1.04, -s * .06); g.quadraticCurveTo(s * 1.1, s * .1, s * .96, s * .16); g.quadraticCurveTo(s * .6, s * .26, s * .3, s * .22); g.quadraticCurveTo(0, s * .42, -s * .44, s * .16); g.closePath(); ink(g, fur, 1.6);
  g.beginPath(); g.moveTo(s * .4, -s * .06); g.quadraticCurveTo(s * .8, -s * .04, s * .98, s * .04); g.quadraticCurveTo(s * .7, s * .2, s * .36, s * .16); g.closePath(); g.fillStyle = lite; g.fill();
  g.beginPath(); g.ellipse(s * 1.05, -s * .05, s * (.12 + .03 * sniff), s * (.1 + .04 * sniff), -.2, 0, TAU); ink(g, '#2a1d22', 1.2); g.fillStyle = 'rgba(255, 255, 255, .75)'; g.beginPath(); g.ellipse(s * 1.02, -s * .1, s * .04, s * .025, 0, 0, TAU); g.fill();
  if (blink > .5) { g.strokeStyle = DARK; g.lineWidth = s * .05; g.lineCap = 'round'; g.beginPath(); g.arc(s * .24, -s * .16, s * .08, .2, Math.PI - .2); g.stroke(); } else { g.beginPath(); g.ellipse(s * .24, -s * .16, s * .085, s * .095, 0, 0, TAU); ink(g, '#ffd257', 1.2); g.fillStyle = DARK; g.beginPath(); g.arc(s * .27, -s * .16, s * .045, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(s * .25, -s * .19, s * .018, 0, TAU); g.fill(); }
  g.save(); g.translate(-s * .16, -s * .3); g.rotate(ear * .75); g.beginPath(); g.moveTo(-s * .16, 0); g.quadraticCurveTo(-s * .44, s * .5, -s * .18, s * .92); g.quadraticCurveTo(s * .12, s * .9, s * .14, s * .44); g.quadraticCurveTo(s * .14, s * .1, s * .06, -s * .04); g.closePath(); ink(g, deep, 1.5); g.restore(); g.restore();
}

/** Лесной дух с зонтиком из листа: капля света, ножки, два глаза. Стоит в нуле. @param {G} g @param {number} s рост @param {number} step шаг @param {number} lean @param {number} joy зажмурился */
export function sprite(g, s, step, lean, joy) {
  g.save(); g.rotate(lean); g.lineCap = 'round';
  for (const m of [-1, 1]) { const f = Math.sin(step + (m > 0 ? Math.PI : 0)); g.strokeStyle = '#2f6b55'; g.lineWidth = s * .12; g.beginPath(); g.moveTo(m * s * .1, -s * .2); g.lineTo(m * s * .12 + f * s * .08, -Math.max(0, f) * s * .1); g.stroke(); g.strokeStyle = '#d8fff0'; g.lineWidth = s * .065; g.stroke(); }
  g.beginPath(); g.moveTo(0, -s * .88); g.bezierCurveTo(s * .36, -s * .86, s * .4, -s * .46, s * .27, -s * .2); g.quadraticCurveTo(0, -s * .06, -s * .27, -s * .2); g.bezierCurveTo(-s * .4, -s * .46, -s * .36, -s * .86, 0, -s * .88); g.closePath(); const l = g.createRadialGradient(-s * .08, -s * .6, s * .05, 0, -s * .5, s * .5); l.addColorStop(0, '#ffffff'); l.addColorStop(.6, '#d6fbe9'); l.addColorStop(1, '#8edcc0'); ink(g, l, 1.4, '#2f6b55');
  for (const m of [-1, 1]) { if (joy > .5) { g.strokeStyle = '#1f4538'; g.lineWidth = s * .045; g.beginPath(); g.arc(m * s * .12, -s * .54, s * .055, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } else { g.fillStyle = '#1f4538'; g.beginPath(); g.ellipse(m * s * .12, -s * .56, s * .045, s * .065, 0, 0, TAU); g.fill(); } g.fillStyle = 'rgba(255, 158, 142, .6)'; g.beginPath(); g.ellipse(m * s * .2, -s * .44, s * .055, s * .035, 0, 0, TAU); g.fill(); }
  // стебель и лист над головой
  g.strokeStyle = '#3f7f46'; g.lineWidth = s * .06; g.beginPath(); g.moveTo(s * .26, -s * .4); g.quadraticCurveTo(s * .34, -s * .8, s * .06, -s * 1.12); g.stroke();
  at(g, s * .06, -s * 1.1, -.08 - lean * .6, 1, 1, () => { g.beginPath(); g.moveTo(-s * .56, s * .1); g.quadraticCurveTo(-s * .42, -s * .34, s * .04, -s * .3); g.quadraticCurveTo(s * .5, -s * .26, s * .62, s * .12); g.quadraticCurveTo(s * .34, 0, s * .02, s * .08); g.quadraticCurveTo(-s * .3, 0, -s * .56, s * .1); g.closePath(); ink(g, '#77bf5e', 1.4, '#24482a'); g.strokeStyle = 'rgba(36, 72, 42, .55)'; g.lineWidth = 1; for (const x of [-.3, 0, .32]) { g.beginPath(); g.moveTo(s * .02, -s * .28); g.quadraticCurveTo(s * x * .8, -s * .16, s * x, s * .03); g.stroke(); } });
  g.restore();
}

/** Позолоченный жёлудь; crack 0…1 — половинки разошлись. @param {G} g @param {number} s @param {number} crack */
export function acorn(g, s, crack) {
  for (const m of crack > 0 ? [-1, 1] : [0]) {
    g.save(); if (m) { g.translate(m * s * .7 * crack, s * .3 * crack * crack); g.rotate(m * 1.5 * crack); g.beginPath(); g.rect(m < 0 ? -s * 2 : 0, -s * 2, s * 2, s * 4); g.clip(); }
    g.beginPath(); g.moveTo(-s * .56, -s * .2); g.bezierCurveTo(-s * .62, s * .5, -s * .2, s * .8, 0, s * 1.02); g.bezierCurveTo(s * .2, s * .8, s * .62, s * .5, s * .56, -s * .2); g.closePath(); const l = g.createLinearGradient(-s * .6, 0, s * .6, 0); l.addColorStop(0, '#a8692a'); l.addColorStop(.35, '#ffedb0'); l.addColorStop(.6, '#efb24e'); l.addColorStop(1, '#8f5520'); ink(g, l, 1.6);
    g.beginPath(); g.moveTo(-s * .72, -s * .16); g.quadraticCurveTo(-s * .66, -s * .78, 0, -s * .8); g.quadraticCurveTo(s * .66, -s * .78, s * .72, -s * .16); g.quadraticCurveTo(0, s * .04, -s * .72, -s * .16); g.closePath(); ink(g, '#8a5a30', 1.6); g.strokeStyle = 'rgba(255, 214, 140, .6)'; g.lineWidth = 1; for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(i * s * .26, -s * .3, s * .13, .2, Math.PI - .2); g.stroke(); g.beginPath(); g.arc(i * s * .2, -s * .52, s * .11, .2, Math.PI - .2); g.stroke(); }
    limb(g, [[0, -s * .78], [s * .06, -s * .98], [s * .2, -s * 1.12]], s * .2, ['#8a5a30', '#c99a5e', DARK]); g.restore();
  }
}

/** Существо становится духом: рисунок тот же, но прозрачный и мятный. Рисует на своём холсте, вокруг его середины. @param {number} size */
export function ghostly(size) {
  const [c, q] = sheet(size * 2, size * 2);
  /** @param {G} g @param {number} x @param {number} y @param {number} a @param {(g: G) => void} f */
  return (g, x, y, a, f) => {
    q.setTransform(2, 0, 0, 2, 0, 0); q.clearRect(0, 0, size, size); q.save(); q.translate(size / 2, size / 2); f(q); q.restore();
    q.globalCompositeOperation = 'source-atop'; const l = q.createLinearGradient(0, size * .2, 0, size * .8); l.addColorStop(0, 'rgba(238, 255, 240, .72)'); l.addColorStop(.6, 'rgba(126, 222, 186, .55)'); l.addColorStop(1, 'rgba(60, 160, 140, .35)'); q.fillStyle = l; q.fillRect(0, 0, size, size); q.globalCompositeOperation = 'source-over';
    g.globalAlpha = a; g.drawImage(c, x - size / 2, y - size / 2, size, size); g.globalAlpha = 1;
  };
}

/** Дубовая кора: вытянутые вверх пластины разной ширины и длины, между ними трещины; нарастают снизу вверх. @param {number} w @param {number} h */
export function barkPlates(w, h) {
  const list = [], L = -w / 2 - 2, R = w / 2 + 2, bot = h / 2 + 2, top = -h / 2 - 2; let x = L, id = 0;
  while (x < R - 3) {
    const cw = Math.min(R - x, mix(7, 15, hash(++id * 3.7))), wide = R - x - cw < 6 ? R - x : cw; let y = bot;
    while (y > top + 2) {
      const n = ++id, ch = mix(16, 58, hash(n * 5.1)), y1 = y - ch < top + 13 ? top : y - ch, X = x + wide / 2, Y = (y + y1) / 2, a = wide * .47, b = (y - y1) * .48, j = (/** @type {number} */ i) => (hash(n * 13 + i) - .5) * wide * .34;
      list.push({ x: X, y: Y, h: y - y1, pts: /** @type {P[]} */ ([[X + j(1) * 1.2, Y - b * 1.12], [X + a * .8, Y - b * .72], [X + a * 1.06, Y - b * .2 + j(4)], [X + a * .86 + j(5) * .4, Y + b * .5], [X + j(6) * 1.4, Y + b * 1.12], [X - a * .74, Y + b * .7], [X - a * 1.06, Y + b * .1 + j(9)], [X - a * .84, Y - b * .56]]), at: (bot - Y) / (h + 4) * .72 + hash(n) * .2, c: ['#7d5a39', '#8c6743', '#6a4a30', '#99784f', '#745640'][Math.floor(hash(n + 3) * 5)], moss: y1 === top && hash(n + 8) > .55 });
      y = y1;
    }
    x += wide;
  }
  return list;
}
/** Одна пластина. @param {G} g @param {ReturnType<typeof barkPlates>[number]} p @param {number} z */
export function plate(g, p, z) {
  if (z <= .02) return;
  at(g, p.x, p.y, 0, z, z, () => { g.translate(-p.x, -p.y); poly(g, p.pts, true); g.strokeStyle = '#2c1b10'; g.lineWidth = 3.6; g.lineJoin = 'round'; g.stroke(); ink(g, p.c, .8, '#2c1b10'); g.save(); g.clip(); g.lineWidth = 1.2; for (const [d, col] of /** @type {[number, string][]} */ ([[-5, 'rgba(255, 226, 176, .55)'], [0, 'rgba(44, 27, 16, .6)'], [5, 'rgba(44, 27, 16, .45)']])) { g.strokeStyle = col; g.beginPath(); g.moveTo(p.x + d - 2, p.y - p.h * .5); g.quadraticCurveTo(p.x + d + 3, p.y, p.x + d - 1, p.y + p.h * .5); g.stroke(); } g.restore(); if (p.moss) for (let i = 0; i < 6; i++) { const q = hash(p.x + i * 9.1); g.fillStyle = ['#567f34', '#7fae4a', '#9cc760'][i % 3]; g.beginPath(); g.ellipse(p.x + (i - 2.5) * 3.4, p.y - p.h * .5 + 4 + q * 7, 3.6 + q * 2.4, 2.4 + q * 2, q * 2, 0, TAU); g.fill(); } });
}

/** Толстый палец из глины вдоль точек: тень снизу-справа, свет слева сверху. @param {G} g @param {P[]} pts @param {number} w */
export function clay(g, pts, w) {
  g.lineCap = g.lineJoin = 'round';
  for (const [lw, c, d] of /** @type {[number, string, number][]} */ ([[w + 3.6, CLAY[2], 0], [w, '#76644f', 0], [w * .76, '#9c8870', -w * .1], [w * .34, '#cdb994', -w * .2]])) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (const [x, y] of pts) g.lineTo(x + d, y + d * .6); g.stroke(); }
}
/** Палец земляной руки: перевесился через край (y0) и прижал до y1; curl 0…1 сжал. @param {G} g @param {number} x @param {number} y0 @param {number} y1 @param {number} w @param {number} curl @param {number} lean */
export function clayFinger(g, x, y0, y1, w, curl, lean) {
  const up = w * mix(1.1, .3, curl), top = y0 - up, f = (/** @type {number} */ q) => /** @type {P} */ ([x + lean * Math.sin(q * Math.PI * .8), mix(top, y1 - w * .4, q)]);
  clay(g, run(8, f), w); g.strokeStyle = 'rgba(58, 47, 38, .8)'; g.lineWidth = 1.4;
  for (const [q, h] of [[.3, .16], [.62, .12]]) { const [X, Y] = f(q); g.beginPath(); g.moveTo(X - w * .4, Y - 1); g.quadraticCurveTo(X, Y + w * h, X + w * .4, Y - 1); g.stroke(); }
  const [X, Y] = f(1); g.beginPath(); g.ellipse(X, Y + w * .06, w * .25, w * .3, 0, 0, TAU); ink(g, '#dccaa6', 1.1, '#3a2f26');
}
export const CLAY = ['#8a7762', '#d8c6a8', '#3a2f26'];
/** Ком земли. @param {G} g @param {number} x @param {number} y @param {number} r @param {number} seed */
export function clod(g, x, y, r, seed) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = r * mix(.75, 1.15, hash(seed * 8 + i)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * .8); } g.closePath(); ink(g, seed % 2 ? '#7a6753' : '#93806a', 1.3, '#3a2f26'); g.fillStyle = 'rgba(236, 220, 190, .45)'; g.beginPath(); g.ellipse(x - r * .25, y - r * .3, r * .35, r * .18, -.4, 0, TAU); g.fill(); }

/** Голова дракона из стихии вдоль оси x: пасть смотрит вправо. c — тень, тело, свет. @param {G} g @param {number} s @param {number} jaw @param {string[]} c */
export function maw(g, s, jaw, c) {
  const l = g.createLinearGradient(-s * 1.6, 0, s, 0); l.addColorStop(0, 'rgba(0, 0, 0, 0)'); l.addColorStop(.35, c[0]); l.addColorStop(.8, c[1]); l.addColorStop(1, c[2]);
  const teeth = (/** @type {number} */ y, /** @type {number} */ d) => { for (let i = 0; i < 5; i++) { const x = s * (.12 + i * .17); g.beginPath(); g.moveTo(x - s * .05, y); g.lineTo(x + s * .02, y + d * s * (i === 4 ? .22 : .14)); g.lineTo(x + s * .06, y); g.closePath(); ink(g, '#fffdf2', .9); } };
  g.save(); g.rotate(jaw * .5); teeth(s * .06, -1); g.beginPath(); g.moveTo(-s * .7, s * .02); g.lineTo(s * .84, s * .04); g.quadraticCurveTo(s * .9, s * .2, s * .6, s * .28); g.quadraticCurveTo(0, s * .5, -s * .7, s * .4); g.closePath(); ink(g, l, 1.6, 'rgba(30, 14, 18, .75)'); g.restore();
  g.save(); g.rotate(-jaw * .42); teeth(0, 1);
  for (const [x, y, L, d] of [[-.36, -.42, .95, .2], [-.62, -.32, .7, -.02]]) { g.beginPath(); g.moveTo(s * (x + .2), s * y); g.quadraticCurveTo(s * (x - L * .5), s * (y - .34), s * (x - L), s * (y - .2 - d)); g.quadraticCurveTo(s * (x - L * .4), s * (y - .02), s * (x - .08), s * (y + .2)); g.closePath(); ink(g, c[1], 1.4, 'rgba(30, 14, 18, .75)'); }
  g.beginPath(); g.moveTo(-s * 1.6, -s * .2); g.quadraticCurveTo(-s * .8, -s * .56, -s * .2, -s * .5); g.quadraticCurveTo(s * .14, -s * .46, s * .34, -s * .26); g.quadraticCurveTo(s * .66, -s * .34, s * .94, -s * .16); g.quadraticCurveTo(s * 1.04, -s * .02, s * .9, s * .02); g.lineTo(-s * .2, s * .06); g.quadraticCurveTo(-s * .8, s * .4, -s * 1.6, s * .36); g.closePath(); ink(g, l, 1.6, 'rgba(30, 14, 18, .75)');
  g.beginPath(); g.moveTo(-s * .06, -s * .26); g.lineTo(s * .22, -s * .16); g.lineTo(0, -s * .1); g.closePath(); ink(g, '#fffbe0', 1.2); g.fillStyle = DARK; g.beginPath(); g.arc(s * .08, -s * .17, s * .03, 0, TAU); g.fill(); g.beginPath(); g.ellipse(s * .82, -s * .12, s * .05, s * .035, -.3, 0, TAU); g.fill(); g.restore();
}

/** Пружинистое появление и уход: вырос к b, стоял до c, ушёл к d. @param {number} t @param {number} a @param {number} b @param {number} c @param {number} d */
export const stay = (t, a, b, c, d) => out(part(t, a, b), 2) * (1 - inn(part(t, c, d), 1.7));
