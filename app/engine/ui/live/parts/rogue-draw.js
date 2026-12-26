// Вещи плута (заход 1, порция 3.8): перчатки, плащ, маска, лупа, лента, верёвка, безделушка, пси-клинок. Сцены: rogue.js, броски: rogue-rolls.js.
import { clamp, mix } from '../kit.js';
import { limb } from '../../roll-fx/draw.js';
import { DARK, ink, poly, TAU } from './bard-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
/** Цвета руки: тень, тело, свет, манжета. @type {Record<string, string[]>} */
export const HAND = { leather: ['#3a2418', '#7a4a2c', '#c08a56', '#2c4a3f'], spook: ['#2b6a9a', '#7fd0ee', '#e9fbff', '#4aa3cf'], white: ['#8f7f78', '#efe6da', '#ffffff', '#b3303f'] };
/** Душа: свет, тело, глубина, край. */
export const SOULS = ['#f4fffb', '#a4e0dc', '#5b98a4', '#1f4650'];
/** Пси-энергия клинка души. */
export const PSI = ['#fff0fb', '#ff8fe0', '#a24fe0', '#3a1560'];

/**
 * Рука в перчатке, ладонь в нуле, пальцы вдоль оси x, большой палец со стороны y < 0. curl — кулак, pinch — щепоть большим и указательным,
 * arm — сколько рукава за запястьем. @param {G} g @param {number} s @param {{c?: string[], curl?: number, pinch?: number, arm?: number, al?: number}} [o]
 */
export function hand(g, s, { c = HAND.leather, curl = 0, pinch = 0, arm = 1.2, al = 1 } = {}) {
  g.save(); g.globalAlpha *= al; g.lineCap = g.lineJoin = 'round';
  if (arm > 0) { g.beginPath(); g.moveTo(-s * .5, -s * .4); g.lineTo(-s * (.5 + arm), -s * .5); g.lineTo(-s * (.5 + arm), s * .5); g.lineTo(-s * .5, s * .4); g.closePath(); ink(g, c[1], 1.6, c[0]); }
  /** Палец из двух костей. @type {(x: number, y: number, a: number, b: number, L: number, w: number) => void} */
  const finger = (x, y, a, b, L, w) => {
    const x1 = x + Math.cos(a) * L * .52, y1 = y + Math.sin(a) * L * .52, x2 = x1 + Math.cos(a + b) * L * .5, y2 = y1 + Math.sin(a + b) * L * .5;
    for (const [lw, col] of /** @type {[number, string][]} */ ([[w + 2.6, c[0]], [w, c[1]]])) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
    g.strokeStyle = c[2]; g.lineWidth = w * .26; g.beginPath(); g.moveTo(mix(x, x1, .3), mix(y, y1, .3) - w * .18); g.lineTo(x1, y1 - w * .18); g.stroke();
  };
  for (let i = 3; i >= 0; i--) { const u = i / 3 * 2 - 1, k = i ? curl : Math.max(curl, pinch * .62); finger(s * .34, u * s * .4, u * .26 * (1 - k), -k * 2.5 * (i ? 1 : .8), s * [.98, 1.12, 1.06, .84][i], s * .3); }
  g.beginPath(); g.ellipse(0, 0, s * .6, s * .56, 0, 0, TAU); ink(g, c[1], 1.6, c[0]);
  const t = Math.max(curl * .8, pinch); finger(-s * .06, -s * .46, mix(-1.05, -.35, t), mix(.35, .62, t), s * .95, s * .32);
  g.beginPath(); g.ellipse(-s * .06, -s * .12, s * .3, s * .2, -.3, 0, TAU); g.fillStyle = c[2]; g.globalAlpha *= .45; g.fill(); g.globalAlpha = al;
  if (arm > 0) { g.beginPath(); g.moveTo(-s * .42, -s * .52); g.quadraticCurveTo(-s * .7, 0, -s * .42, s * .52); g.lineTo(-s * .86, s * .66); g.quadraticCurveTo(-s * 1.08, 0, -s * .86, -s * .66); g.closePath(); ink(g, c[3], 1.6, c[0]); }
  g.restore();
}

/** Ткань по сетке: f(u, v) — где точка полотна. n — складок. @param {G} g @param {(u: number, v: number) => number[]} f @param {number} n @param {string[]} c тень, тело, свет @param {number} [rows] */
export function fabric(g, f, n, c, rows = 5) {
  const M = n * 4, V = Array.from({ length: rows + 1 }, (_, j) => j / rows), U = Array.from({ length: M + 1 }, (_, i) => i / M);
  poly(g, [...U.map((u) => f(u, 0)), ...V.map((v) => f(1, v)), ...U.slice().reverse().map((u) => f(u, 1)), ...V.slice().reverse().map((v) => f(0, v))], true); ink(g, c[1], 2, DARK);
  for (let i = 0; i < n; i++) for (const [a, b, col] of /** @type {[number, number, string][]} */ ([[.5, .94, c[0]], [.12, .36, c[2]]])) { const u0 = (i + a) / n, u1 = (i + b) / n, m = (u0 + u1) / 2; poly(g, [...V.map((v) => f(mix(m, u0, .25 + v * .75), v)), ...V.slice().reverse().map((v) => f(mix(m, u1, .25 + v * .75), v))], true); g.fillStyle = col; g.fill(); }
}

/** Ручной арбалет: ложе вдоль оси x, дуга впереди. open — плечи расправлены, pull — тетива натянута, bolt — болт на месте. @param {G} g @param {number} s @param {number} open @param {number} pull @param {number} bolt */
export function crossbow(g, s, open, pull, bolt) {
  g.lineCap = g.lineJoin = 'round';
  const tip = (/** @type {number} */ m) => /** @type {P} */ ([mix(s * .1, s * .52 - pull * s * .16, open), m * mix(s * .2, s * .86 - pull * s * .1, open)]), nock = mix(tip(1)[0], -s * .34, pull);
  for (const m of [-1, 1]) { const [x, y] = tip(m); for (const [w, c] of /** @type {[number, string][]} */ ([[s * .2, DARK], [s * .13, '#8f9bb0'], [s * .04, '#eef3fa']])) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(s * .72, 0); g.quadraticCurveTo(s * .84, y * .55, x, y); g.stroke(); } }
  g.beginPath(); g.moveTo(s * .9, -s * .1); g.lineTo(-s * .5, -s * .13); g.quadraticCurveTo(-s * .95, -s * .16, -s * 1.12, s * .05); g.lineTo(-s * 1.08, s * .3); g.quadraticCurveTo(-s * .8, s * .2, -s * .5, s * .14); g.lineTo(s * .9, s * .1); g.closePath(); ink(g, '#7a4a2c', 1.7);
  g.beginPath(); g.moveTo(s * .84, -s * .05); g.lineTo(-s * .5, -s * .07); g.strokeStyle = '#c08a56'; g.lineWidth = s * .05; g.stroke();
  if (bolt > 0) { g.globalAlpha = bolt; g.strokeStyle = DARK; g.lineWidth = s * .12; g.beginPath(); g.moveTo(nock, 0); g.lineTo(s, 0); g.stroke(); g.strokeStyle = '#e8d3a2'; g.lineWidth = s * .06; g.stroke(); g.beginPath(); g.moveTo(s * 1.24, 0); g.lineTo(s * .96, -s * .1); g.lineTo(s * .96, s * .1); g.closePath(); ink(g, '#f4f8ff', 1.2); g.globalAlpha = 1; }
  for (const [w, c] of /** @type {[number, string][]} */ ([[s * .08, DARK], [s * .04, '#fff3d6']])) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...tip(-1)); g.lineTo(nock, 0); g.lineTo(...tip(1)); g.stroke(); }
}

/** Лента рун по точкам: полоса с краями, поперёк неё знаки. off — сдвиг знаков вдоль ленты. @param {G} g @param {P[]} pts @param {number} w @param {string[]} c край, полоса, знаки @param {number} off */
export function runes(g, pts, w, c, off) {
  if (pts.length < 2) return;
  g.lineCap = 'butt'; g.lineJoin = 'round'; for (const [lw, col] of /** @type {[number, string][]} */ ([[w + 3, DARK], [w, c[0]], [w * .78, c[1]]])) { g.strokeStyle = col; g.lineWidth = lw; poly(g, pts); g.stroke(); }
  let run = -off, i = Math.floor(off / (w * 1.15)); const step = w * 1.15; run = ((run % step) + step) % step; let next = run, d = 0;
  g.strokeStyle = c[2]; g.lineWidth = Math.max(1.2, w * .13); g.lineCap = 'round';
  for (let j = 1; j < pts.length; j++) {
    const [x0, y0] = pts[j - 1], [x1, y1] = pts[j], L = Math.hypot(x1 - x0, y1 - y0) || 1, a = Math.atan2(y1 - y0, x1 - x0);
    while (next <= d + L) { const q = (next - d) / L, z = SIGNS[((i++ % SIGNS.length) + SIGNS.length) % SIGNS.length]; g.save(); g.translate(mix(x0, x1, q), mix(y0, y1, q)); g.rotate(a); for (const l of z) { g.beginPath(); for (let m = 0; m < l.length; m += 2) g.lineTo(l[m] * w * .26, l[m + 1] * w * .26); g.stroke(); } g.restore(); next += step; }
    d += L;
  }
}
const SIGNS = [[[-1, 1, 0, -1, 1, 1], [-.5, .2, .5, .2]], [[0, -1, 0, 1], [-.9, -.3, .9, .3]], [[-.8, -1, .8, -1, -.8, 1, .8, 1]], [[-.8, 1, -.8, -1, .8, 0, -.8, 0]], [[0, -1, .9, 0, 0, 1, -.9, 0, 0, -1]], [[-.8, -.8, .8, .8], [.8, -.8, .1, -.1]]];

/** Лупа: оправа радиуса r вокруг нуля, ручка вниз-вправо. Стекло рисует тот, кто держит. @param {G} g @param {number} r */
export function lens(g, r) {
  g.save(); g.rotate(.78); g.beginPath(); g.roundRect(r * 1.02, -r * .13, r * .34, r * .26, 3); ink(g, '#b98a3c', 1.4); g.beginPath(); g.roundRect(r * 1.32, -r * .17, r * 1.05, r * .34, r * .15); ink(g, '#6b3d28', 1.8); g.beginPath(); g.moveTo(r * 1.46, -r * .06); g.lineTo(r * 2.2, -r * .06); g.strokeStyle = '#b4764c'; g.lineWidth = r * .06; g.stroke(); g.restore();
  for (const [w, c] of /** @type {[number, string][]} */ ([[r * .3, DARK], [r * .21, '#c99a48'], [r * .07, '#fff0c4']])) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r * 1.02, 0, TAU); g.stroke(); }
  g.beginPath(); g.arc(0, 0, r * .74, 3.5, 4.4); g.strokeStyle = 'rgba(255, 255, 255, .75)'; g.lineWidth = r * .09; g.lineCap = 'round'; g.stroke();
}

/** Фарфоровая маска с вежливой улыбкой. half — какую половину рисовать (0 обе), crack — докуда дошла трещина. @param {G} g @param {number} s @param {number} half @param {number} crack */
export function mask(g, s, half, crack) {
  const rift = [[.02, -1.05], [-.12, -.62], [.1, -.34], [-.06, .02], [.12, .34], [-.04, .7], [.02, 1.1]];
  g.save();
  if (half) { g.beginPath(); for (const [x, y] of rift) g.lineTo(x * s, y * s); g.lineTo(half * s * 1.4, s * 1.2); g.lineTo(half * s * 1.4, -s * 1.2); g.closePath(); g.clip(); }
  g.beginPath(); g.moveTo(-s * .84, -s * .7); g.quadraticCurveTo(0, -s * 1.08, s * .84, -s * .7); g.bezierCurveTo(s * 1.02, s * .1, s * .62, s * .98, 0, s * 1.04); g.bezierCurveTo(-s * .62, s * .98, -s * 1.02, s * .1, -s * .84, -s * .7); g.closePath();
  const l = g.createLinearGradient(-s, -s, s, s); l.addColorStop(0, '#ffffff'); l.addColorStop(.55, '#efe3d4'); l.addColorStop(1, '#bfa793'); ink(g, l, 1.8);
  for (const m of [-1, 1]) { g.beginPath(); g.moveTo(m * s * .16, -s * .18); g.quadraticCurveTo(m * s * .44, -s * .5, m * s * .72, -s * .2); g.quadraticCurveTo(m * s * .44, -s * .1, m * s * .16, -s * .18); g.closePath(); g.fillStyle = DARK; g.fill(); g.beginPath(); g.ellipse(m * s * .52, s * .2, s * .17, s * .1, 0, 0, TAU); g.fillStyle = 'rgba(214, 96, 92, .6)'; g.fill(); }
  g.beginPath(); g.moveTo(-s * .5, s * .36); g.quadraticCurveTo(0, s * .86, s * .5, s * .36); g.quadraticCurveTo(0, s * .58, -s * .5, s * .36); g.closePath(); ink(g, '#b3303f', 1.2);
  if (!half && crack > 0) { const n = (rift.length - 1) * crack; g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(rift[i][0] * s, rift[i][1] * s); const i = Math.floor(n), q = n - i; if (rift[i + 1]) g.lineTo(mix(rift[i][0], rift[i + 1][0], q) * s, mix(rift[i][1], rift[i + 1][1], q) * s); g.strokeStyle = DARK; g.lineWidth = s * .09; g.lineCap = g.lineJoin = 'round'; g.stroke(); }
  g.restore();
}

/** Мерная лента по точкам, деления через каждые 8. @param {G} g @param {P[]} pts @param {number} w */
export function tape(g, pts, w) {
  if (pts.length < 2) return;
  g.lineCap = 'butt'; g.lineJoin = 'round'; for (const [lw, c] of /** @type {[number, string][]} */ ([[w + 2.6, DARK], [w, '#f2c94c'], [w * .3, '#ffe9a0']])) { g.strokeStyle = c; g.lineWidth = lw; poly(g, pts); g.stroke(); }
  g.strokeStyle = '#3a2a16'; g.lineWidth = 1.1; let d = 0, next = 6, n = 0; g.beginPath();
  for (let j = 1; j < pts.length; j++) { const [x0, y0] = pts[j - 1], [x1, y1] = pts[j], L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L; while (next <= d + L) { const q = (next - d) / L, x = mix(x0, x1, q), y = mix(y0, y1, q), h = w * (n++ % 5 ? .5 : .95); g.moveTo(x + nx * w * .5, y + ny * w * .5); g.lineTo(x + nx * (w * .5 - h), y + ny * (w * .5 - h)); next += 6; } d += L; }
  g.stroke();
}

/** Верёвка в две пряди. @param {G} g @param {P[]} pts @param {number} w @param {string[]} c тень, тело, свет */
export function rope(g, pts, w, c) {
  if (pts.length < 2) return;
  g.lineCap = g.lineJoin = 'round'; for (const [lw, col] of /** @type {[number, string][]} */ ([[w + 2.8, DARK], [w, c[1]]])) { g.strokeStyle = col; g.lineWidth = lw; poly(g, pts); g.stroke(); }
  g.lineWidth = Math.max(1.1, w * .28); let d = 0, next = 2; const step = w * .95; for (const [col, sh] of /** @type {[string, number][]} */ ([[c[0], 0], [c[2], .45]])) { d = 0; next = 2 + sh * step; g.strokeStyle = col; g.beginPath(); for (let j = 1; j < pts.length; j++) { const [x0, y0] = pts[j - 1], [x1, y1] = pts[j], L = Math.hypot(x1 - x0, y1 - y0) || 1, tx = (x1 - x0) / L, ty = (y1 - y0) / L; while (next <= d + L) { const q = (next - d) / L, x = mix(x0, x1, q), y = mix(y0, y1, q), h = w * .42; g.moveTo(x - ty * h - tx * h * .7, y + tx * h - ty * h * .7); g.lineTo(x + ty * h + tx * h * .7, y - tx * h + ty * h * .7); next += step; } d += L; } g.stroke(); }
}

/** Безделушка: медальон, крышка на петле сверху. open — от 0 (закрыт) до 1, glow — свет души внутри. @param {G} g @param {number} r @param {number} open @param {number} glow */
export function locket(g, r, open, glow) {
  g.beginPath(); g.arc(0, 0, r, 0, TAU); ink(g, '#8a93a6', 1.8); g.beginPath(); g.arc(0, 0, r * .78, 0, TAU); ink(g, open > .1 ? '#1f3a42' : '#c3cbd9', 1.1);
  if (glow > 0) { const l = g.createRadialGradient(0, 0, 0, 0, 0, r * 1.9); l.addColorStop(0, `rgba(232, 255, 250, ${glow})`); l.addColorStop(.42, `rgba(140, 226, 218, ${glow * .55})`); l.addColorStop(1, 'rgba(120, 210, 205, 0)'); g.fillStyle = l; g.beginPath(); g.arc(0, 0, r * 1.9, 0, TAU); g.fill(); }
  const z = Math.cos(open * Math.PI * .82), H = r * Math.abs(z); g.save(); g.translate(0, -r); g.beginPath(); g.ellipse(0, z * r, r, Math.max(r * .06, H), 0, 0, TAU); ink(g, z > 0 ? '#d7deea' : '#6d7689', 1.8);
  if (H > r * .3) { g.save(); g.translate(0, z * r); g.scale(1, z); g.strokeStyle = z > 0 ? '#6d7689' : '#aab3c4'; g.lineWidth = r * .09; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.beginPath(); g.moveTo(0, -r * .16); g.bezierCurveTo(r * .34, -r * .3, r * .3, -r * .66, 0, -r * .7); g.stroke(); } g.beginPath(); g.arc(0, 0, r * .15, 0, TAU); g.fillStyle = z > 0 ? '#6d7689' : '#aab3c4'; g.fill(); g.restore(); }
  g.beginPath(); g.roundRect(-r * .24, -r * .1, r * .48, r * .2, r * .08); ink(g, '#eef3fa', 1.2); g.restore();
  g.beginPath(); g.arc(0, -r * 1.24, r * .2, 0, TAU); g.strokeStyle = DARK; g.lineWidth = r * .24; g.stroke(); g.strokeStyle = '#d7deea'; g.lineWidth = r * .11; g.stroke();
}

/** Душа по точкам пути: тонкий хвост, полная голова; в голове глаза. @param {G} g @param {P[]} pts от хвоста к голове @param {number} r @param {number} al @param {number} [mouth] */
export function wisp(g, pts, r, al, mouth = 0) {
  if (pts.length < 3 || al <= 0) return;
  g.save(); g.globalAlpha *= al; limb(g, pts.slice().reverse(), r * 2.1, [SOULS[2], SOULS[1], SOULS[3]]);
  const [x, y] = pts[pts.length - 1]; g.beginPath(); g.arc(x, y, r, 0, TAU); const l = g.createRadialGradient(x - r * .3, y - r * .4, 0, x, y, r); l.addColorStop(0, '#ffffff'); l.addColorStop(1, SOULS[1]); ink(g, l, 1.4, SOULS[3]);
  g.fillStyle = SOULS[3]; for (const m of [-1, 1]) { g.beginPath(); g.ellipse(x + m * r * .36, y - r * .08, r * .15, r * .24, 0, 0, TAU); g.fill(); } if (mouth > 0) { g.beginPath(); g.ellipse(x, y + r * .5, r * .16, r * .08 + r * .26 * mouth, 0, 0, TAU); g.fill(); } g.restore();
}

/** Воющая голова: лицо вытянуто криком, волосы несёт назад (вверх лица нет света). Смотрит вдоль −y. @param {G} g @param {number} s @param {number} cry @param {number} t @param {number} al */
export function wailer(g, s, cry, t, al) {
  if (al <= 0) return;
  g.save(); g.globalAlpha *= al;
  for (let i = 0; i < 7; i++) { const u = i / 6 * 2 - 1, L = s * (2.2 - Math.abs(u) * .5); limb(g, Array.from({ length: 7 }, (_, j) => { const q = j / 6; return /** @type {P} */ ([u * s * (.7 + q * .5) + Math.sin(t / 60 + i * 1.7 + q * 5) * s * .22 * q, -s * .5 + q * L + s * .5]); }), s * .42, [SOULS[2], SOULS[1], '']); }
  g.beginPath(); g.moveTo(0, -s); g.bezierCurveTo(s * .95, -s * .95, s * .82, s * .1, s * .5, s * (.5 + cry * .35)); g.quadraticCurveTo(0, s * (1 + cry * .6), -s * .5, s * (.5 + cry * .35)); g.bezierCurveTo(-s * .82, s * .1, -s * .95, -s * .95, 0, -s); g.closePath();
  const l = g.createLinearGradient(0, -s, 0, s * 1.4); l.addColorStop(0, '#ffffff'); l.addColorStop(.6, SOULS[1]); l.addColorStop(1, SOULS[2]); ink(g, l, 1.8, SOULS[3]);
  g.fillStyle = SOULS[3]; for (const m of [-1, 1]) { g.beginPath(); g.ellipse(m * s * .34, -s * .2, s * .17, s * (.2 + .1 * cry), m * -.35, 0, TAU); g.fill(); }
  g.beginPath(); g.ellipse(0, s * (.42 + cry * .12), s * (.16 + .1 * cry), s * (.1 + .42 * cry), 0, 0, TAU); g.fill(); g.restore();
}

/** Пси-клинок без рукояти: остриё в L, пятка в нуле, чистая энергия. @param {G} g @param {number} L @param {number} b @param {number} [al] */
export function mindblade(g, L, b, al = 1) {
  g.save(); g.globalAlpha *= al; const shape = (/** @type {number} */ z) => { g.beginPath(); g.moveTo(-L * .08 * z, 0); g.quadraticCurveTo(L * .16, -b * 1.5 * z, L * .52, -b * .9 * z); g.quadraticCurveTo(L * .8, -b * .5 * z, L * (.9 + .1 * z), 0); g.quadraticCurveTo(L * .74, b * .8 * z, L * .42, b * .72 * z); g.quadraticCurveTo(L * .12, b * .9 * z, -L * .08 * z, 0); g.closePath(); };
  shape(1.35); g.fillStyle = 'rgba(162, 79, 224, .35)'; g.fill(); shape(1); ink(g, PSI[1], 1.6, PSI[3]); shape(.56); g.fillStyle = PSI[0]; g.fill(); g.restore();
}

/** Гранёная кость энергии: шесть граней по кругу, у каждой своё место off (0 — на месте). @param {G} g @param {number} r @param {number} a @param {(i: number) => {x: number, y: number, r: number, al: number}} at @param {number} lit */
export function gemstone(g, r, a, at, lit) {
  const v = (/** @type {number} */ i, /** @type {number} */ R) => /** @type {P} */ ([Math.cos(i / 6 * TAU - Math.PI / 2) * R, Math.sin(i / 6 * TAU - Math.PI / 2) * R]);
  g.save(); g.rotate(a);
  for (let i = 0; i < 6; i++) { const o = at(i); if (o.al <= 0) continue; const A = v(i, r), B = v(i + 1, r), c = [(A[0] + B[0]) / 3, (A[1] + B[1]) / 3]; g.save(); g.globalAlpha *= o.al; g.translate(o.x + c[0], o.y + c[1]); g.rotate(o.r); poly(g, [[-c[0], -c[1]], [A[0] - c[0], A[1] - c[1]], [B[0] - c[0], B[1] - c[1]]], true); ink(g, ['#ffd9f7', '#ff9fe4', '#c96bf0', '#8c3fd0', '#b65ae6', '#ffb6ec'][i], 1.4, PSI[3]); g.restore(); }
  if (lit > 0) { g.globalAlpha = clamp(lit); poly(g, Array.from({ length: 6 }, (_, i) => v(i, r)), true); g.strokeStyle = '#ffffff'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.stroke(); } g.restore();
}

/** Силуэт шахматного коня: низ в нуле, рост h. @param {G} g @param {number} h */
export function knight(g, h) {
  g.beginPath(); g.moveTo(-h * .36, 0); g.lineTo(h * .38, 0); g.quadraticCurveTo(h * .4, -h * .1, h * .28, -h * .14); g.bezierCurveTo(h * .4, -h * .5, h * .34, -h * .84, 0, -h * .96); g.lineTo(-h * .04, -h * 1.08); g.lineTo(-h * .14, -h * .92); g.quadraticCurveTo(-h * .3, -h * .82, -h * .46, -h * .54); g.quadraticCurveTo(-h * .48, -h * .4, -h * .32, -h * .4); g.quadraticCurveTo(-h * .16, -h * .5, -h * .04, -h * .54); g.quadraticCurveTo(-h * .06, -h * .32, -h * .28, -h * .14); g.quadraticCurveTo(-h * .38, -h * .1, -h * .36, 0); g.closePath();
}
