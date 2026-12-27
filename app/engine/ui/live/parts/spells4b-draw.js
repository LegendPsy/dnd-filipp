// РИСУНКИ ПОРЦИИ «ЗАКЛИНАНИЯ 4 КРУГА, ПОЛОВИНА ВТОРАЯ»: существа и вещи вокруг нуля. Сами ничего не двигают. Сцены: spells4b-*.js.
import { clamp, inn, mix, out, part } from '../kit.js';
import { limb } from '../../roll-fx/draw.js';
import { at, DARK, flame, hash, hawkWing, ink, poly, TAU } from './druid-draw.js';
import { bend, soft } from './spells1b-draw.js';
import { line } from './spells2a-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */

/** Переход цвета из точки в точку. @param {G} g @param {number} x0 @param {number} y0 @param {number} x1 @param {number} y1 @param {string[]} c */
export const wash = (g, x0, y0, x1, y1, c) => { const l = g.createLinearGradient(x0, y0, x1, y1); c.forEach((v, i) => l.addColorStop(i / (c.length - 1), v)); return l; };
/** Точки кривой f(0…1). @param {number} n @param {(q: number) => P} f @param {number} [to] @returns {P[]} */
export const run = (n, f, to = 1) => Array.from({ length: n + 1 }, (_, i) => f(i / n * to));
/** Мазок с тёмным краем. @param {G} g @param {number[][]} pts @param {number} w @param {string} c */
const stroke = (g, pts, w, c) => line(g, /** @type {P[]} */ (pts), [[w + 2.4, DARK], [w, c]]);
/** Фигура, симметричная слева направо: точки правой половины сверху вниз. @param {G} g @param {number[][]} r */
const twin = (g, r) => soft(g, [...r, ...r.slice().reverse().map(([x, y]) => [-x, y])]);

// ── ЩУПАЛЬЦА, ПЛАМЯ, ВОДА ──

/** Чёрное щупальце: эбеновое тело, лиловый блик, присоски по внутренней стороне. @param {G} g @param {P[]} pts от корня @param {number} w @param {number} s сторона присосок */
export function inky(g, pts, w, s) {
  if (pts.length < 3) return;
  limb(g, pts, w + 3.4, ['#8d76c8', '#8d76c8']); limb(g, pts, w, ['#191426', '#7a66ad', '']);
  for (let i = 1; i < pts.length - 2; i++) { const q = i / (pts.length - 1), [x0, y0] = pts[i - 1], [x1, y1] = pts[i + 1], l = Math.hypot(x1 - x0, y1 - y0) || 1, h = w * .5 * (1 - q) ** .7, r = h * .34; if (r < .9) continue; const X = pts[i][0] - (y1 - y0) / l * h * .5 * s, Y = pts[i][1] + (x1 - x0) / l * h * .5 * s; g.beginPath(); g.arc(X, Y, r, 0, TAU); ink(g, '#c9b8f0', .8, '#0c0a14'); g.beginPath(); g.arc(X, Y, r * .45, 0, TAU); g.fillStyle = '#3b2c63'; g.fill(); }
}

export const WARM = ['#b8330f', '#f0772a', '#ffc452', '#fff4c8'], CHILL = ['#1f5fae', '#4fa6ea', '#a9e2ff', '#f6fdff'], GLOOM = ['#6f4bb8', '#33214f', '#120c1e'];
/** Язык тёмного пламени: лиловая кромка, внутри чернота. @param {G} g @param {number} w @param {number} h @param {number} t @param {number} [lean] */
export const murkFlame = (g, w, h, t, lean = 0) => flame(g, w, h, t, GLOOM, lean);

// ── ДЕМОН ──

/** Голова высшего демона лицом к нам, подбородок около нуля: s — полуширина. jaw — пасть, hot — жар глаз, bow — опустил взгляд. @param {G} g @param {number} s @param {number} jaw @param {number} hot @param {number} [bow] */
export function demon(g, s, jaw, hot, bow = 0) {
  const c = ['#ff9a5c', '#b8322a', '#5a1220', '#24060f'], eye = `rgba(255, ${Math.round(200 + 40 * hot)}, 110, ${.5 + .5 * hot})`; g.lineJoin = g.lineCap = 'round';
  for (const e of [-1, 1]) { // рога: в стороны, вверх и внутрь, с кольцами
    const h = run(12, (q) => /** @type {P} */ ([e * s * (.55 + 1.05 * Math.sin(q * 2.2) * (1 - q * .28)), -s * (1.35 + 1.5 * q ** 1.25)])); limb(g, h, s * .52, ['#4b3a3a', '#d9c3a0', '#140a0c']);
    for (let i = 1; i < 8; i++) { const [x, y] = h[i], [u, v] = h[i + 1], a = Math.atan2(v - y, u - x), r = s * .2 * (1 - i / 12) ** .7; g.strokeStyle = 'rgba(20, 8, 10, .65)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - Math.sin(a) * r, y + Math.cos(a) * r); g.quadraticCurveTo(x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5, x + Math.sin(a) * r, y - Math.cos(a) * r); g.stroke(); }
    g.beginPath(); g.moveTo(e * s * .82, -s * 1.05); g.quadraticCurveTo(e * s * 1.35, -s * 1.3, e * s * 1.62, -s * 1.12); g.quadraticCurveTo(e * s * 1.3, -s * .9, e * s * .84, -s * .72); g.closePath(); ink(g, c[2], 1.8, c[3]);
  }
  const J = s * .5 * jaw; // нижняя челюсть
  twin(g, [[0, -s * .5 + J], [s * .62, -s * .62 + J * .5], [s * .66, -s * .3 + J], [s * .34, s * .06 + J], [0, s * .14 + J]]); ink(g, wash(g, 0, -s * .4 + J, 0, s * .2 + J, [c[1], c[2]]), 2, c[3]);
  if (jaw > .03) { twin(g, [[0, -s * .66], [s * .56, -s * .62], [s * .46, -s * .3 + J], [0, -s * .16 + J]]); g.fillStyle = wash(g, 0, -s * .6, 0, J, ['#1c0308', `rgba(255, ${90 + 60 * hot}, 30, 1)`]); g.fill(); }
  for (const [x, h] of [[.42, .3], [.24, .17], [.1, .14]]) for (const e of [-1, 1]) { g.beginPath(); g.moveTo(e * s * (x - .075), -s * .3 + J); g.lineTo(e * s * x, -s * (.3 + h) + J); g.lineTo(e * s * (x + .075), -s * .32 + J); g.closePath(); ink(g, '#fff0cf', 1, c[3]); }
  // череп
  twin(g, [[0, -s * 1.72], [s * .5, -s * 1.72], [s * .96, -s * 1.36], [s * .92, -s * .95], [s * .74, -s * .62], [s * .36, -s * .5], [0, -s * .56]]); ink(g, wash(g, -s * .4, -s * 1.7, s * .3, -s * .5, [c[0], c[1], c[2]]), 2.2, c[3]);
  for (const [x, h] of [[.5, .3], [.3, .19], [.12, .15]]) for (const e of [-1, 1]) { g.beginPath(); g.moveTo(e * s * (x - .08), -s * .58); g.lineTo(e * s * x, -s * (.58 - h)); g.lineTo(e * s * (x + .08), -s * .6); g.closePath(); ink(g, '#fff0cf', 1, c[3]); }
  for (const e of [-1, 1]) {
    // надбровье нависает, глаз под ним узкий
    g.beginPath(); g.moveTo(e * s * .14, -s * (.98 - .06 * bow)); g.lineTo(e * s * .7, -s * 1.24); g.quadraticCurveTo(e * s * .66, -s * .96, e * s * .34, -s * .92); g.closePath(); g.fillStyle = '#1c0308'; g.fill();
    g.beginPath(); g.moveTo(e * s * .2, -s * .985); g.lineTo(e * s * .62, -s * (1.16 - .1 * bow)); g.quadraticCurveTo(e * s * .56, -s * .98, e * s * .34, -s * .95); g.closePath(); g.fillStyle = eye; g.fill();
    g.beginPath(); g.moveTo(e * s * .06, -s * 1.06); g.quadraticCurveTo(e * s * .36, -s * 1.18, e * s * .82, -s * 1.46); g.quadraticCurveTo(e * s * .74, -s * 1.22, e * s * .5, -s * 1.12); g.quadraticCurveTo(e * s * .26, -s * 1, e * s * .06, -s * 1.06); g.closePath(); ink(g, c[1], 1.6, c[3]);
    g.beginPath(); g.ellipse(e * s * .1, -s * .74, s * .05, s * .035, e * .6, 0, TAU); g.fillStyle = '#1c0308'; g.fill();
    g.strokeStyle = 'rgba(36, 6, 15, .6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(e * s * .2, -s * .8); g.quadraticCurveTo(e * s * .44, -s * .78, e * s * .56, -s * .64); g.stroke();
  }
  for (let i = 0; i < 4; i++) { const y = -s * (1.62 - i * .14), w = s * (.09 + i * .012); g.beginPath(); g.moveTo(-w, y + s * .05); g.lineTo(0, y - s * .09); g.lineTo(w, y + s * .05); g.closePath(); ink(g, '#e98a5c', 1, c[3]); }
}

/** Лапа демона, запястье в нуле, пальцы вверх: grip 0 растопырена, 1 вцепилась. @param {G} g @param {number} s @param {number} grip @param {number} e левая или правая @param {string[]} [c] тело, свет, линия, когти */
export function talons(g, s, grip, e, c = ['#b8322a', '#ff9a5c', '#24060f', '#f0dcb8'], torn = 0) {
  // рука из тени кончается не ровным срезом, а живыми рваными языками
  if (torn) { g.beginPath(); g.moveTo(-s * .34, s * .2); g.quadraticCurveTo(-s * .22, s * .9, -s * .46, s * 1.6); for (let i = 0; i < 5; i++) { const x = s * (-.4 + i * .2), d = s * (2.5 + .5 * Math.sin(i * 2.4 + torn)); g.quadraticCurveTo(x - s * .06, d - s * .5, x + s * .1 * Math.sin(torn + i), d); g.quadraticCurveTo(x + s * .06, d - s * .6, s * (-.28 + i * .19), s * 1.75); } g.quadraticCurveTo(s * .22, s * .9, s * .34, s * .2); g.closePath(); ink(g, wash(g, 0, s * .3, 0, s * 2.6, [c[0], c[0], 'rgba(84, 52, 150, 0)']), 0); g.strokeStyle = c[1]; g.lineWidth = s * .05; g.lineCap = 'round'; g.beginPath(); g.moveTo(-s * .24, s * .5); g.quadraticCurveTo(-s * .14, s, -s * .3, s * 1.5); g.stroke(); } else limb(g, run(6, (q) => /** @type {P} */ ([e * s * .1 * q, s * (2.2 - 2.2 * q)])), s * 1.15, c);
  for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + (i - 1.4) * .36 * e * (1 - .3 * grip), L = s * [1.1, 1.3, 1.22, .95][i], x = Math.cos(a) * s * .36, y = Math.sin(a) * s * .3, kx = x + Math.cos(a) * L * .55, ky = y + Math.sin(a) * L * .55, b = a + e * grip * 1.6, tx = kx + Math.cos(b) * L * .45, ty = ky + Math.sin(b) * L * .45; stroke(g, [[x, y], [kx, ky], [tx, ty]], s * .27, c[0]); g.strokeStyle = c[1]; g.lineWidth = s * .06; g.beginPath(); g.moveTo(x, y); g.lineTo(kx, ky); g.stroke(); const n = b + e * .3; at(g, tx, ty, n, 1, 1, () => { g.beginPath(); g.moveTo(-s * .04, -s * .14); g.quadraticCurveTo(s * .3, -s * .1, s * .52, s * .06 * e); g.quadraticCurveTo(s * .24, s * .12, -s * .04, s * .14); g.closePath(); ink(g, c[3], 1.2, c[2]); }); }
  g.beginPath(); g.ellipse(e * s * .04, s * .1, s * .56, s * .48, 0, 0, TAU); ink(g, c[0], 1.8, c[2]);
}

// ── НАСЕКОМЫЕ, вид сверху, голова вправо ──

/** Лапка насекомого: бедро, колено, стопа. @param {G} g @param {number} x @param {number} e сторона @param {number} a куда @param {number} L @param {number} w @param {string} c @param {number} y0 */
const leg = (g, x, e, a, L, w, c, y0) => { const kx = x + Math.cos(a) * L * .45, ky = e * (y0 + Math.sin(Math.abs(a)) * L * .5); stroke(g, [[x, e * y0 * .6], [kx, ky], [kx + Math.cos(a) * L * .6 - L * .04, ky + e * L * .42]], w, c); };
/** Паук. @param {G} g @param {number} s @param {number} ph шаг */
export function spider(g, s, ph) {
  g.lineCap = g.lineJoin = 'round'; for (let i = 0; i < 4; i++) for (const e of [-1, 1]) leg(g, s * (.14 - i * .09), e, [.62, 1.2, 1.85, 2.45][i] + Math.sin(ph + i * 1.9 + (e > 0 ? 0 : 2)) * .22, s * [.95, .8, .8, 1][i], s * .075, '#6a4a34', s * .12);
  g.beginPath(); g.ellipse(-s * .46, 0, s * .42, s * .34, 0, 0, TAU); ink(g, wash(g, -s * .5, -s * .34, -s * .4, s * .34, ['#b98a5c', '#5c3a28', '#2b1a14']), 1.8);
  g.fillStyle = '#f0c27a'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-s * (.24 + i * .17), 0); g.lineTo(-s * (.34 + i * .17), -s * .11); g.lineTo(-s * (.31 + i * .17), 0); g.lineTo(-s * (.34 + i * .17), s * .11); g.closePath(); g.fill(); }
  g.beginPath(); g.ellipse(s * .1, 0, s * .23, s * .2, 0, 0, TAU); ink(g, '#7d5638', 1.6); for (const e of [-1, 1]) { stroke(g, [[s * .28, e * s * .07], [s * .42, e * s * .1], [s * .44, e * s * .03]], s * .055, '#3a241a'); for (const [x, y, r] of [[.24, .05, .035], [.2, .12, .026]]) { g.beginPath(); g.arc(s * x, e * s * y, s * r, 0, TAU); g.fillStyle = '#ff6a4a'; g.fill(); } }
}
/** Оса в полёте. @param {G} g @param {number} s @param {number} t */
export function wasp(g, s, t) {
  for (let i = 0; i < 3; i++) for (const e of [-1, 1]) leg(g, s * (.12 - i * .1), e, 1.9 + i * .3, s * .42, s * .04, '#4a3018', s * .08);
  const sting = Math.sin(t / 90) * s * .03; g.beginPath(); g.moveTo(-s * .8, sting); g.lineTo(-s * 1.06, sting * 2); g.lineTo(-s * .8, sting + s * .05); g.closePath(); ink(g, '#2a1a12', 1);
  soft(g, [[-s * .1, 0], [-s * .26, -s * .17], [-s * .56, -s * .19], [-s * .88, -s * .02], [-s * .88, s * .02], [-s * .56, s * .19], [-s * .26, s * .17]]); ink(g, '#ffc23a', 1.7); g.save(); g.clip(); g.fillStyle = '#2a1a12'; for (let i = 0; i < 4; i++) g.fillRect(-s * (.3 + i * .155), -s, s * .075, s * 2); g.restore(); g.strokeStyle = DARK; g.lineWidth = 1.5; g.stroke();
  g.beginPath(); g.ellipse(s * .06, 0, s * .2, s * .16, 0, 0, TAU); ink(g, '#7a4a1c', 1.5); g.beginPath(); g.ellipse(s * .32, 0, s * .12, s * .15, 0, 0, TAU); ink(g, '#ffc23a', 1.5);
  for (const e of [-1, 1]) { g.beginPath(); g.ellipse(s * .35, e * s * .1, s * .06, s * .05, e * .5, 0, TAU); g.fillStyle = '#3a0f14'; g.fill(); stroke(g, [[s * .42, e * s * .04], [s * .56, e * s * .12], [s * .66, e * s * .2]], s * .025, '#4a3018'); }
  g.save(); g.globalAlpha *= .5; for (const e of [-1, 1]) for (const [a, L, b] of [[1.9, .74, .16], [2.35, .56, .12]]) for (let i = 0; i < 3; i++) at(g, s * .06, e * s * .1, e * (a + (i - 1) * .2 * Math.cos(t / 14)), 1, 1, () => { g.beginPath(); g.ellipse(s * L * .52, 0, s * L * .5, s * b, 0, 0, TAU); g.fillStyle = 'rgba(214, 238, 255, .5)'; g.fill(); g.strokeStyle = 'rgba(255, 255, 255, .8)'; g.lineWidth = 1; g.stroke(); }); g.restore();
}
/** Скорпион: tail 0 закинут, 1 ударил вперёд; claw — клешни сведены. @param {G} g @param {number} s @param {number} ph @param {number} tail @param {number} claw */
export function scorpion(g, s, ph, tail, claw) {
  const c = ['#e08a4a', '#8a3a22', '#3c140f']; for (let i = 0; i < 4; i++) for (const e of [-1, 1]) leg(g, s * (.12 - i * .14), e, [.9, 1.35, 1.8, 2.2][i] + Math.sin(ph + i * 1.7 + (e > 0 ? 0 : 2.4)) * .2, s * .56, s * .065, c[1], s * .15);
  for (const e of [-1, 1]) { stroke(g, [[s * .26, e * s * .12], [s * .46, e * s * .38], [s * .74, e * s * (.36 - .06 * claw)]], s * .1, c[1]); at(g, s * .78, e * s * (.34 - .06 * claw), -e * .12, 1, e, () => { for (const [d, z] of [[-1, .5], [1, 1]]) { g.save(); g.rotate(d * .3 * (1 - claw)); g.beginPath(); g.moveTo(-s * .06, 0); g.quadraticCurveTo(s * .06, d * s * .26 * z, s * .44, d * s * .03); g.quadraticCurveTo(s * .2, 0, -s * .06, 0); g.closePath(); ink(g, d > 0 ? c[0] : c[1], 1.4, c[2]); g.restore(); } }); }
  for (let i = 5; i >= 0; i--) { const q = i / 5; g.beginPath(); g.ellipse(-s * (.02 + q * .42), 0, s * .15, s * (.24 - q * .09), 0, 0, TAU); ink(g, wash(g, 0, -s * .24, 0, s * .24, [c[0], c[1], c[2]]), 1.3, c[2]); }
  soft(g, [[s * .1, -s * .2], [s * .34, -s * .15], [s * .4, 0], [s * .34, s * .15], [s * .1, s * .2], [0, 0]]); ink(g, c[1], 1.6, c[2]); for (const e of [-1, 1]) { g.beginPath(); g.arc(s * .29, e * s * .05, s * .035, 0, TAU); g.fillStyle = '#ffe07a'; g.fill(); }
  // хвост поднят над спиной: чем дальше к жалу, тем выше и крупнее
  const X = (/** @type {number} */ q) => mix(-s * .5, mix(-s * .16, s * 1.12, tail), q) - Math.sin(q * Math.PI) * s * .52 * (1 - tail), Y = (/** @type {number} */ q) => -Math.sin(q * Math.PI) * s * .34 * (1 - tail * .7);
  for (let i = 0; i < 6; i++) { const q = i / 6; g.beginPath(); g.ellipse(X(q), Y(q), s * (.1 + .02 * q), s * (.09 + .02 * q), 0, 0, TAU); ink(g, i % 2 ? c[1] : c[0], 1.3, c[2]); }
  at(g, X(1), Y(1), mix(.5, 0, tail), 1, 1, () => { g.beginPath(); g.ellipse(0, 0, s * .14, s * .11, 0, 0, TAU); ink(g, c[0], 1.3, c[2]); g.beginPath(); g.moveTo(s * .08, -s * .07); g.quadraticCurveTo(s * .3, -s * .08, s * .36, s * .08); g.quadraticCurveTo(s * .2, s * .04, s * .08, s * .07); g.closePath(); ink(g, '#2a0d0a', 1); });
}
/** Сороконожка по дороге: pts от головы к хвосту. @param {G} g @param {P[]} pts @param {number} s ширина @param {number} ph */
export function centipede(g, pts, s, ph) {
  const n = pts.length, dir = (/** @type {number} */ i) => { const [a, b] = pts[Math.max(0, i - 1)], [c, d] = pts[Math.min(n - 1, i + 1)]; return Math.atan2(b - d, a - c); };
  for (let i = n - 1; i >= 1; i--) at(g, pts[i][0], pts[i][1], dir(i), 1, 1, () => { for (const e of [-1, 1]) { const a = Math.sin(ph + i * .9 + (e > 0 ? 0 : 1.2)) * .5; stroke(g, [[0, e * s * .3], [a * s * .3, e * s * .74], [a * s * .7 - s * .1, e * s * 1.06]], s * .12, '#e08a2c'); } });
  for (let i = n - 1; i >= 1; i--) at(g, pts[i][0], pts[i][1], dir(i), 1, 1, () => { const w = s * (.46 - .16 * (i / n) ** 3); g.beginPath(); g.ellipse(0, 0, s * .42, w, 0, 0, TAU); ink(g, wash(g, 0, -w, 0, w, ['#c9543a', '#7a2322', '#3a0f14']), 1.4, '#22080c'); });
  at(g, pts[0][0], pts[0][1], dir(0), 1, 1, () => { for (const e of [-1, 1]) { stroke(g, [[s * .3, e * s * .2], [s * .9, e * s * (.6 + .1 * Math.sin(ph))], [s * 1.5, e * s * .7]], s * .09, '#e08a2c'); g.beginPath(); g.moveTo(s * .3, e * s * .34); g.quadraticCurveTo(s * .86, e * s * .46, s * .76, e * s * .04); g.quadraticCurveTo(s * .6, e * s * .22, s * .3, e * s * .14); g.closePath(); ink(g, '#ffd58a', 1.2, '#22080c'); } g.beginPath(); g.ellipse(s * .06, 0, s * .5, s * .46, 0, 0, TAU); ink(g, '#e0672f', 1.6, '#22080c'); for (const e of [-1, 1]) { g.beginPath(); g.arc(s * .26, e * s * .2, s * .1, 0, TAU); g.fillStyle = '#1c0a08'; g.fill(); } });
}

// ── МАЛЫЕ ЭЛЕМЕНТАЛИ ──

/** Цвета малышей: свет, тело, тень, линия. @type {Record<string, string[]>} */
export const MOTES = { fire: ['#fff4c0', '#ffa63a', '#d2431a', '#5a1408'], ice: ['#ffffff', '#b4e6ff', '#5c9ed4', '#1b4166'], mud: ['#d8bd92', '#93704a', '#54402c', '#241a12'], steam: ['#ffffff', '#dfe8f2', '#a3b2c6', '#4d5a70'], dust: ['#fff0c8', '#dcbb82', '#a07e4c', '#4c3818'] };
/** Кто из них кто. @param {string} id @returns {keyof typeof MOTES} */
export const moteOf = (id) => (/magma|fire|azer|magmin|fume/.test(id) ? 'fire' : /ice|frost|weird|galvan|water/.test(id) ? 'ice' : /mud|garg|khargra|geonid|chwinga|earth/.test(id) ? 'mud' : /steam|smoke/.test(id) ? 'steam' : 'dust');
/** Малый элементаль: ноги в нуле, s — рост, ph — шаг, joy — всплеснул руками. @param {G} g @param {string} kind @param {number} s @param {number} ph @param {number} t @param {number} joy */
export function mote(g, kind, s, ph, t, joy) {
  const c = MOTES[kind], arm = mix(.5, -.9, joy) + Math.sin(ph) * .16 * (1 - joy); g.lineCap = g.lineJoin = 'round';
  if (kind !== 'steam' && kind !== 'dust') for (const e of [-1, 1]) { const a = Math.sin(ph + (e > 0 ? 0 : Math.PI)); line(g, [[e * s * .14, -s * .24], [e * s * .16 + a * s * .08, -Math.max(0, a) * s * .1]], [[s * .15 + 2.2, c[3]], [s * .15, c[2]]]); }
  for (const e of [-1, 1]) line(g, [[e * s * .26, -s * .44], [e * s * .46, -s * .44 + arm * s * .16], [e * s * .56, -s * .44 + arm * s * .36]], [[s * .12 + 2.2, c[3]], [s * .12, c[1]]]);
  const l = wash(g, 0, -s, 0, 0, [c[0], c[1], c[2]]);
  if (kind === 'fire') { at(g, 0, -s * .14, 0, 1, 1, () => flame(g, s * .34, s * 1.02, t, ['#5a1408', '#d2431a', '#ffa63a', '#fff0a8'])); }
  else if (kind === 'ice') { poly(g, [[0, -s * 1.04], [s * .16, -s * .76], [s * .36, -s * .82], [s * .32, -s * .4], [s * .16, -s * .14], [-s * .18, -s * .14], [-s * .33, -s * .42], [-s * .3, -s * .86], [-s * .13, -s * .74]], true); ink(g, l, 1.7, c[3]); poly(g, [[0, -s * 1.04], [s * .02, -s * .5], [-s * .18, -s * .14], [-s * .33, -s * .42], [-s * .3, -s * .86], [-s * .13, -s * .74]], true); g.fillStyle = 'rgba(255, 255, 255, .42)'; g.fill(); }
  else if (kind === 'mud') { const w = Math.sin(t / 120) * s * .02; soft(g, [[0, -s * .92 + w], [s * .3, -s * .78], [s * .38 + w, -s * .42], [s * .28, -s * .12], [-s * .28, -s * .12], [-s * .38 - w, -s * .42], [-s * .3, -s * .78]]); ink(g, l, 1.7, c[3]); g.fillStyle = c[2]; for (const [x, y, r] of [[.2, .7, .05], [-.24, .3, .06], [.1, .24, .04]]) { g.beginPath(); g.arc(x * s, -y * s, r * s, 0, TAU); g.fill(); } line(g, [[0, -s * .9], [s * .02, -s * 1.08], [s * .12, -s * 1.16]], [[3.4, c[3]], [1.8, '#8fc25a']]); }
  else { // пар и пыль: ног нет, хвост завивается
    const w = Math.sin(t / 110) * s * .05; soft(g, [[0, -s * .98], [s * .3, -s * .84], [s * .36, -s * .5], [s * .2, -s * .26], [s * .05 + w * 2, -s * .02], [-s * .02 + w * 2, -s * .02], [-s * .2, -s * .26], [-s * .36, -s * .5], [-s * .3, -s * .84]]); ink(g, l, 1.5, c[3]); g.strokeStyle = c[2]; g.lineWidth = s * .035; for (let i = 0; i < 3; i++) { const y = -s * (.18 + i * .13), r = s * (.1 + i * .08); g.beginPath(); g.ellipse(w * (1 - i * .3), y, r, r * .3, 0, .2 + t / 160 + i, 2.6 + t / 160 + i); g.stroke(); }
  }
  for (const e of [-1, 1]) { g.beginPath(); g.ellipse(e * s * .13, -s * .6, s * .065, s * .09, 0, 0, TAU); g.fillStyle = c[3]; g.fill(); g.beginPath(); g.arc(e * s * .13 + s * .02, -s * .63, s * .026, 0, TAU); g.fillStyle = '#fff'; g.fill(); }
  g.beginPath(); g.arc(0, -s * .47, s * .07, .2, Math.PI - .2); if (joy > .4) { g.closePath(); g.fillStyle = c[3]; g.fill(); } else { g.strokeStyle = c[3]; g.lineWidth = s * .035; g.stroke(); }
}

// ── КОНСТРУКТ ──

/** Чем сложен: свет, тело, тень, кромка, глаза. @type {Record<string, string[]>} */
export const STUFF = { clay: ['#e8b98a', '#b8744a', '#74402a', '#331a12', '255, 214, 120'], metal: ['#f2f6fc', '#93a2b8', '#4c5870', '#1a2030', '255, 128, 50'], stone: ['#d9d6cc', '#97948c', '#5a5850', '#24221f', '120, 226, 255'] };
/** Плита с фаской и швом. @param {G} g @param {number} x @param {number} y @param {number} w @param {number} h @param {string[]} c @param {number} [r] */
function block(g, x, y, w, h, c, r = 4) {
  g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, Math.min(r, w / 3, h / 3)); ink(g, wash(g, x - w * .3, y - h / 2, x + w * .3, y + h / 2, [c[0], c[1], c[2]]), 1.8, c[3]);
  g.strokeStyle = 'rgba(255, 255, 255, .5)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x - w / 2 + 3, y + h / 2 - 5); g.lineTo(x - w / 2 + 3, y - h / 2 + 3); g.lineTo(x + w / 2 - 5, y - h / 2 + 3); g.stroke();
}
/** Узор на плите: руна у камня, заклёпки у металла, отпечаток ладони у глины. @param {G} g @param {string} kind @param {number} x @param {number} y @param {number} r @param {number} lit */
function mark(g, kind, x, y, r, lit) {
  const c = STUFF[kind]; if (kind === 'metal') { g.fillStyle = c[3]; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.arc(x + u * r, y + v * r * .7, r * .16, 0, TAU); g.fill(); } g.beginPath(); g.arc(x, y, r * .55, 0, TAU); ink(g, `rgba(${c[4]}, ${.3 + .7 * lit})`, 1.6, c[3]); return; }
  if (kind === 'clay') { g.fillStyle = 'rgba(90, 44, 26, .6)'; g.beginPath(); g.ellipse(x, y + r * .3, r * .42, r * .4, 0, 0, TAU); g.fill(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .42; at(g, x + Math.cos(a) * r * .72, y + r * .3 + Math.sin(a) * r * .8, a, 1, 1, () => { g.beginPath(); g.ellipse(0, 0, r * .3, r * .12, 0, 0, TAU); g.fill(); }); } return; }
  g.strokeStyle = `rgba(${c[4]}, ${.35 + .65 * lit})`; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x, y + r); g.moveTo(x - r * .7, y - r * .3); g.lineTo(x, y - r); g.lineTo(x + r * .7, y - r * .3); g.moveTo(x - r * .6, y + r * .5); g.lineTo(x + r * .6, y + r * .5); g.stroke();
}
/**
 * Голем из плит: ступни в нуле, h — рост. fit(i) — насколько выехала часть i (0 таз, 1–2 ноги, 3 грудь, 4–5 руки, 6 голова): плиты выдвигаются одна из другой, а не слетаются.
 * raise — поднял кулаки, step — шаг, lit — глаза. @param {G} g @param {string} kind @param {number} h @param {(i: number) => number} fit @param {number} raise @param {number} step @param {number} lit
 */
export function golem(g, kind, h, fit, raise, step, lit) {
  const c = STUFF[kind], F = (/** @type {number} */ i) => clamp(fit(i)), hip = -h * .36 * mix(.35, 1, F(1)), W = h * .2; g.lineJoin = 'round';
  for (const [i, e] of [[1, -1], [2, 1]]) { const q = F(i), a = Math.max(0, Math.sin(step + (e > 0 ? Math.PI : 0))) * h * .07; if (q <= 0) continue; block(g, e * h * .12, mix(hip, hip * .55, q) - a, h * .13, h * .2 * q + 2, c); block(g, e * h * .13, mix(hip, -h * .05, q) - a, h * .19, h * .11, c); }
  const up = mix(hip, -h * .62, F(3)); if (F(3) > 0) { block(g, 0, up, h * .44 * mix(.55, 1, F(3)), h * .3, c, 7); mark(g, kind, 0, up, h * .075, lit); }
  block(g, 0, hip, W * 1.25, h * .13, c);
  for (const [i, e] of [[4, -1], [5, 1]]) { const q = F(i); if (q <= 0) continue; const sx = e * mix(h * .1, h * .28, q), sy = up - h * .08, a = mix(.14, 2.75, raise), el = [sx + e * Math.sin(a) * h * .15, sy + Math.cos(a) * h * .15], fist = [el[0] + e * Math.sin(a) * h * .12, el[1] + Math.cos(a) * h * .13]; block(g, (sx + el[0]) / 2, (sy + el[1]) / 2, h * .11, h * .19 * q, c); block(g, fist[0], fist[1], h * .18 * q, h * .2 * q, c, 6); block(g, sx, sy, h * .17 * q, h * .15 * q, c, 6); }
  if (F(6) > 0) { const y = mix(up, up - h * .23, F(6)); block(g, 0, y, h * .19, h * .16, c, 6); for (const e of [-1, 1]) { g.fillStyle = `rgba(${c[4]}, ${lit})`; g.fillRect(e * h * .045 - h * .022, y - h * .02, h * .044, h * .024); } g.fillStyle = c[3]; g.fillRect(-h * .045, y + h * .034, h * .09, h * .012); }
}
/** Узорная шкатулка, низ в нуле: s — ширина. @param {G} g @param {number} s @param {string[]} c */
export function casket(g, s, c) { block(g, 0, -s * .3, s, s * .6, c, 5); g.strokeStyle = '#ffd98a'; g.lineWidth = 1.8; g.strokeRect(-s * .4, -s * .52, s * .8, s * .44); g.beginPath(); g.moveTo(-s * .5, -s * .36); g.lineTo(s * .5, -s * .36); g.stroke(); g.beginPath(); g.arc(0, -s * .34, s * .1, 0, TAU); ink(g, '#ffd98a', 1.4, c[3]); }

// ── ВЕЩИ ──

/** Сундук, низ в нуле: s — ширина, lid 0…1 — крышка откинута. @param {G} g @param {number} s @param {number} lid */
export function chest(g, s, lid) {
  const h = s * .36, c = ['#c98a4e', '#8a5228', '#4a2814'], band = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ H) => { g.beginPath(); g.rect(x, y, w, H); ink(g, wash(g, x, y, x + w, y + H, ['#fff0b8', '#dba544', '#8a5a20']), 1.2, '#38210c'); };
  if (lid > 0) { // внутренность крышки, потом тёмное нутро со светом золота
    const L = s * .34 * Math.sin(lid * 1.7); g.beginPath(); g.moveTo(-s / 2, -h); g.lineTo(-s * .46, -h - L); g.quadraticCurveTo(0, -h - L - s * .16 * lid, s * .46, -h - L); g.lineTo(s / 2, -h); g.closePath(); ink(g, wash(g, 0, -h - L, 0, -h, [c[1], c[2]]), 1.8); g.beginPath(); g.ellipse(0, -h, s * .46, s * .07 * lid, 0, 0, TAU); ink(g, '#1c1008', 1.2); g.beginPath(); g.ellipse(0, -h + 1, s * .36, s * .045 * lid, 0, 0, TAU); g.fillStyle = '#ffd36a'; g.fill();
  }
  g.beginPath(); g.roundRect(-s / 2, -h, s, h, 4); ink(g, wash(g, 0, -h, 0, 0, c), 1.9); g.strokeStyle = 'rgba(40, 20, 8, .5)'; g.lineWidth = 1.2; for (const y of [.36, .68]) { g.beginPath(); g.moveTo(-s / 2 + 2, -h * y); g.lineTo(s / 2 - 2, -h * y); g.stroke(); }
  if (lid < 1) { const H = s * .24 * (1 - lid); g.beginPath(); g.moveTo(-s / 2 - 2, -h); g.quadraticCurveTo(-s / 2 - 2, -h - H, -s * .36, -h - H); g.lineTo(s * .36, -h - H); g.quadraticCurveTo(s / 2 + 2, -h - H, s / 2 + 2, -h); g.closePath(); ink(g, wash(g, 0, -h - H, 0, -h, [c[0], c[1]]), 1.9); if (H > 4) for (const e of [-1, 1]) band(e * s * .3 - s * .035, -h - H, s * .07, H); }
  for (const e of [-1, 1]) band(e * s * .3 - s * .035, -h, s * .07, h); if (lid < .5) { g.beginPath(); g.roundRect(-s * .07, -h - s * .05, s * .14, s * .16, 3); ink(g, '#ffe08a', 1.3, '#38210c'); g.beginPath(); g.arc(0, -h + s * .02, s * .022, 0, TAU); g.fillStyle = '#38210c'; g.fill(); }
}
/** Подзорная труба вдоль x: объектив в нуле, сама уходит влево. fog 0…1 — стекло запотело. @param {G} g @param {number} L @param {number} b @param {number} fog */
export function spyglass(g, L, b, fog) {
  for (const [a, z, w] of [[.62, 1.02, .62], [.3, .66, .8], [0, .34, 1]]) { g.beginPath(); g.roundRect(-L * z, -b * w, L * (z - a), b * w * 2, 3); ink(g, wash(g, 0, -b * w, 0, b * w, a === .3 ? ['#a5663a', '#6b3a20', '#3a1c10'] : ['#fff0b8', '#dba544', '#6e4418']), 1.7, '#2a160a'); }
  g.beginPath(); g.ellipse(0, 0, b * .36, b, 0, 0, TAU); ink(g, '#dba544', 1.7, '#2a160a'); g.beginPath(); g.ellipse(b * .04, 0, b * .26, b * .8, 0, 0, TAU); g.fillStyle = `rgb(${mix(60, 226, fog)}, ${mix(110, 232, fog)}, ${mix(170, 240, fog)})`; g.fill(); if (fog < .7) { g.fillStyle = 'rgba(255, 255, 255, .8)'; g.beginPath(); g.ellipse(-b * .02, -b * .36, b * .08, b * .2, .3, 0, TAU); g.fill(); }
}
/** Палочка благовоний в чаше с подношением, низ в нуле: tip — где тлеет. @param {G} g @param {number} s @param {number} glow @returns {P} */
export function incense(g, s, glow) {
  line(g, [[0, -s * .3], [s * .1, -s * 1.34]], [[s * .1 + 2, DARK], [s * .1, '#a8683c']]); g.beginPath(); g.arc(s * .1, -s * 1.36, s * .075, 0, TAU); ink(g, glow > .3 ? '#ffb04a' : '#8a5a40', 1.2);
  for (const [x, r, c] of /** @type {[number, number, string][]} */ ([[-.3, .17, '#e8a53a'], [.32, .16, '#d2503c'], [-.08, .15, '#a9c25a']])) { g.beginPath(); g.arc(x * s, -s * .36, r * s, 0, TAU); ink(g, c, 1.3); }
  g.beginPath(); g.moveTo(-s * .62, -s * .34); g.quadraticCurveTo(-s * .5, 0, -s * .2, 0); g.lineTo(s * .2, 0); g.quadraticCurveTo(s * .5, 0, s * .62, -s * .34); g.closePath(); ink(g, wash(g, 0, -s * .34, 0, 0, ['#fff0b8', '#c98f3c', '#6e4418']), 1.7, '#2a160a');
  return [s * .1, -s * 1.4];
}
/** Свисток серебряный вдоль x, мундштук слева. @param {G} g @param {number} s */
export function whistle(g, s) { g.beginPath(); g.moveTo(-s, -s * .26); g.lineTo(s * .1, -s * .34); g.arc(s * .38, 0, s * .44, -2.2, 2.6); g.lineTo(-s, s * .06); g.closePath(); ink(g, wash(g, 0, -s * .4, 0, s * .4, ['#ffffff', '#c4d0e4', '#6e7c98']), 1.6, '#28304a'); g.beginPath(); g.moveTo(-s * .12, -s * .33); g.lineTo(s * .12, -s * .35); g.lineTo(s * .02, -s * .06); g.closePath(); g.fillStyle = '#28304a'; g.fill(); }
/** Дерево: ствол в нуле, h — рост. Без кроны (bare 1) остаётся бревно. @param {G} g @param {number} h @param {number} bare @param {number} sway */
export function tree(g, h, bare, sway) {
  g.beginPath(); g.moveTo(-h * .09, 0); g.lineTo(-h * .055, -h * .7); g.lineTo(h * .055 + sway * h * .05, -h * .7); g.lineTo(h * .09, 0); g.closePath(); ink(g, wash(g, -h * .08, 0, h * .08, 0, ['#c08a56', '#7a4e2c', '#4a2c18']), 1.6); const z = 1 - bare; if (z <= .02) return;
  for (const [x, y, r, c] of /** @type {[number, number, number, string][]} */ ([[-.2, .62, .23, '#3f7a3a'], [.21, .66, .22, '#4c8a40'], [0, .86, .27, '#6fae4c'], [-.06, .66, .2, '#8cc75c']])) { soft(g, Array.from({ length: 11 }, (_, i) => { const a = i / 11 * TAU, R = h * r * z * (i % 2 ? .88 : 1.08); return [x * h + sway * h * y * .12 + Math.cos(a) * R, -y * h + Math.sin(a) * R]; })); ink(g, c, 1.5, '#1c3a1c'); }
}
/** Доска вдоль x вокруг нуля. @param {G} g @param {number} L @param {number} b @param {number} seed */
export function plank(g, L, b, seed) { g.beginPath(); g.roundRect(-L / 2, -b / 2, L, b, 2); ink(g, wash(g, 0, -b / 2, 0, b / 2, ['#edc58c', '#c08a50', '#8a5a30']), 1.5, '#3a2110'); g.strokeStyle = 'rgba(90, 52, 24, .55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-L * .4, b * (.1 - .2 * hash(seed))); g.quadraticCurveTo(0, b * (.3 - .6 * hash(seed + 2)), L * .42, b * .08); g.stroke(); g.fillStyle = '#4a2c18'; for (const e of [-1, 1]) { g.beginPath(); g.arc(e * L * .42, 0, 1.4, 0, TAU); g.fill(); } }

/** Парящий глаз-чародей: r — радиус, lx, ly — куда смотрит, lid 0 закрыт … 1 открыт. @param {G} g @param {number} r @param {number} lx @param {number} ly @param {number} lid */
export function orb(g, r, lx, ly, lid) {
  const l = g.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r); l.addColorStop(0, '#ffffff'); l.addColorStop(.62, '#e6f2ff'); l.addColorStop(1, '#8fb2de'); g.beginPath(); g.arc(0, 0, r, 0, TAU); ink(g, l, 1.7, '#22365e');
  g.save(); g.clip(); const d = Math.hypot(lx, ly), q = Math.sqrt(Math.max(.1, 1 - d * d * .55)), a = Math.atan2(ly, lx), x = lx * r * .6, y = ly * r * .6; at(g, x, y, a, q, 1, () => { g.beginPath(); g.arc(0, 0, r * .5, 0, TAU); ink(g, wash(g, 0, -r * .5, 0, r * .5, ['#6b4fe0', '#38c0e8', '#b8fff0']), 1.4, '#182a52'); g.strokeStyle = 'rgba(255, 255, 255, .4)'; g.lineWidth = 1; for (let i = 0; i < 12; i++) { const b = i / 12 * TAU; g.beginPath(); g.moveTo(Math.cos(b) * r * .24, Math.sin(b) * r * .24); g.lineTo(Math.cos(b) * r * .45, Math.sin(b) * r * .45); g.stroke(); } g.beginPath(); g.arc(0, 0, r * .22, 0, TAU); g.fillStyle = '#0c1226'; g.fill(); });
  g.beginPath(); g.ellipse(x - r * .18, y - r * .2, r * .13, r * .09, -.6, 0, TAU); g.fillStyle = '#fff'; g.fill();
  const c = 1 - lid; if (c > .01) { const Y = r * 1.05; g.fillStyle = '#5a6fb4'; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(-r * 1.2, e * Y * 1.2); g.lineTo(r * 1.2, e * Y * 1.2); g.lineTo(r * 1.2, e * Y * lid); g.quadraticCurveTo(0, e * Y * (lid * 1.5 - .02), -r * 1.2, e * Y * lid); g.closePath(); g.fill(); g.strokeStyle = '#22365e'; g.lineWidth = 1.5; g.stroke(); } } g.restore(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.strokeStyle = '#22365e'; g.lineWidth = 1.7; g.stroke();
}

// ── СТРАЖ ВЕРЫ ──

const GOLD = ['#fffdf0', '#ffe7a6', '#d9a043', '#8a5a1c'];
/** Рыцарь-страж по колено, низ в нуле: h — рост, blade — угол меча (0 остриём вниз перед собой, 1 занесён), lit — прорезь шлема. @param {G} g @param {number} h @param {number} blade @param {number} lit @param {number} t */
export function sentinel(g, h, blade, lit, t) {
  const body = wash(g, 0, -h, 0, 0, ['rgba(255, 252, 232, .97)', 'rgba(255, 226, 150, .93)', 'rgba(222, 164, 70, .74)', 'rgba(222, 164, 70, 0)']), edge = '#7a4e14'; g.lineJoin = 'round';
  for (const [lw, c] of /** @type {[number, string][]} */ ([[.034, 'rgba(255, 214, 110, .4)'], [.012, '#fffbe0']])) { g.beginPath(); g.ellipse(0, -h * .89, h * .165, h * .165, 0, 0, TAU); g.strokeStyle = c; g.lineWidth = h * lw; g.stroke(); } // нимб
  for (const e of [-1, 1]) { // плащ двумя полами позади
    g.beginPath(); g.moveTo(e * h * .1, -h * .74); g.quadraticCurveTo(e * h * .34, -h * .5, e * h * (.36 + .02 * Math.sin(t / 160 + e)), 0); g.lineTo(e * h * .1, 0); g.closePath(); g.fillStyle = wash(g, 0, -h * .7, 0, 0, ['rgba(214, 150, 56, .95)', 'rgba(160, 98, 28, .8)', 'rgba(160, 98, 28, 0)']); g.fill();
  }
  twin(g, [[0, -h * .78], [h * .15, -h * .76], [h * .2, -h * .62], [h * .13, -h * .42], [h * .2, -h * .1], [h * .16, 0], [0, 0]]); g.fillStyle = body; g.fill(); g.strokeStyle = edge; g.lineWidth = 1.6; g.stroke();
  g.strokeStyle = 'rgba(122, 78, 20, .75)'; g.lineWidth = 1.4; for (const y of [.56, .47, .41]) { g.beginPath(); g.moveTo(-h * .15, -h * y); g.quadraticCurveTo(0, -h * (y - .05), h * .15, -h * y); g.stroke(); } g.beginPath(); g.moveTo(0, -h * .74); g.lineTo(0, -h * .1); g.stroke();
  const a = mix(Math.PI / 2, -Math.PI / 2 - .5, blade), hx = mix(0, h * .2, blade), hy = mix(-h * .52, -h * .86, blade);
  for (const e of [-1, 1]) { limb(g, [[e * h * .2, -h * .72], [e * h * mix(.27, .28, blade), -h * mix(.6, .74, blade)], [hx + e * h * .02, hy]], h * .13, [GOLD[1], GOLD[0], edge]); g.beginPath(); g.ellipse(e * h * .19, -h * .73, h * .1, h * .075, e * .4, 0, TAU); ink(g, wash(g, 0, -h * .8, 0, -h * .66, [GOLD[0], GOLD[2]]), 1.5, edge); }
  at(g, hx, hy, a, 1, 1, () => { const L = h * .56, b = h * .026; g.beginPath(); g.moveTo(0, -b); g.lineTo(L * .9, -b * .8); g.lineTo(L, 0); g.lineTo(L * .9, b * .8); g.lineTo(0, b); g.closePath(); ink(g, wash(g, 0, -b, 0, b, ['#ffffff', '#ffeab0']), 1.4, edge); g.beginPath(); g.roundRect(-h * .014, -h * .085, h * .03, h * .17, 2); ink(g, GOLD[2], 1.3, edge); g.beginPath(); g.roundRect(-h * .1, -h * .014, h * .09, h * .028, 2); ink(g, GOLD[3], 1.2, edge); });
  // шлем с прорезью и гребнем
  g.beginPath(); g.moveTo(-h * .075, -h * .78); g.lineTo(-h * .085, -h * .9); g.quadraticCurveTo(0, -h * 1.02, h * .085, -h * .9); g.lineTo(h * .075, -h * .78); g.lineTo(0, -h * .745); g.closePath(); ink(g, wash(g, -h * .08, -h, h * .08, -h * .76, [GOLD[0], GOLD[1], GOLD[2]]), 1.7, edge);
  g.beginPath(); g.moveTo(-h * .06, -h * .885); g.lineTo(h * .06, -h * .885); g.lineTo(h * .05, -h * .862); g.lineTo(h * .014, -h * .858); g.lineTo(0, -h * .79); g.lineTo(-h * .014, -h * .858); g.lineTo(-h * .05, -h * .862); g.closePath(); g.fillStyle = `rgb(${mix(90, 255, lit)}, ${mix(56, 255, lit)}, ${mix(14, 236, lit)})`; g.fill(); g.strokeStyle = edge; g.lineWidth = 1; g.stroke();
  // гребень шлема из светлых перьев, назад и вверх
  for (let i = 0; i < 5; i++) limb(g, [[-h * .01, -h * .945], [-h * (.03 + i * .02), -h * (1.03 - i * .014)], [-h * (.07 + i * .035), -h * (1.07 - i * .036)]], h * .036, [i % 2 ? '#ffffff' : GOLD[1], '#ffffff', edge]);
}
/** Щит-башня стража, низ в нуле. @param {G} g @param {number} h */
export function bulwark(g, h) { const w = h * .36; g.beginPath(); g.moveTo(-w, -h * .94); g.quadraticCurveTo(0, -h * 1.06, w, -h * .94); g.lineTo(w, -h * .4); g.quadraticCurveTo(w * .8, -h * .12, 0, 0); g.quadraticCurveTo(-w * .8, -h * .12, -w, -h * .4); g.closePath(); ink(g, wash(g, -w, -h, w, 0, [GOLD[0], GOLD[1], GOLD[2]]), 2.4, '#7a4e14'); g.strokeStyle = '#a06a20'; g.lineWidth = 1.6; g.save(); g.translate(0, -h * .53); g.scale(.82, .84); g.translate(0, h * .53); g.stroke(); g.restore(); at(g, 0, -h * .58, 0, 1, 1, () => { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = i % 2 ? .13 : .22; g.beginPath(); g.moveTo(Math.cos(a - .16) * h * .08, Math.sin(a - .16) * h * .08); g.lineTo(Math.cos(a) * h * r, Math.sin(a) * h * r); g.lineTo(Math.cos(a + .16) * h * .08, Math.sin(a + .16) * h * .08); g.closePath(); g.fillStyle = '#fff'; g.fill(); } g.beginPath(); g.arc(0, 0, h * .085, 0, TAU); ink(g, '#ffffff', 1.5, '#a06a20'); }); }

// ── ВЫСШИЕ СКАКУНЫ, боком, морда вправо, копыта и лапы в нуле ──

/** Из какого мира: свет, тело, тень, линия, глаз. @type {Record<string, string[]>} */
export const REALM = { celestial: ['#ffffff', '#ffe9b4', '#cf9640', '#6a4212', '#5aa8ff'], fey: ['#f2ffe4', '#a5e6b0', '#4a9a86', '#174a48', '#ff8ad0'], fiend: ['#ffc48a', '#b8443a', '#5c1626', '#22060f', '#ffe04a'] };
/** У кого какое тело: голова, крылья, ноги, грузность. @type {Record<string, {head: string, wing: '' | 'feather' | 'skin', paw: [string, string], fat: number, neck: number, tail: string}>} */
const BUILD = {
  griffon: { head: 'eagle', wing: 'feather', paw: ['talon', 'paw'], fat: 1, neck: .9, tail: 'lion' }, pegasus: { head: 'horse', wing: 'feather', paw: ['hoof', 'hoof'], fat: .92, neck: 1.15, tail: 'horse' }, peryton: { head: 'stag', wing: 'feather', paw: ['hoof', 'talon'], fat: .82, neck: 1.1, tail: 'fan' },
  'dire-wolf': { head: 'wolf', wing: '', paw: ['paw', 'paw'], fat: .98, neck: .62, tail: 'brush' }, rhinoceros: { head: 'rhino', wing: '', paw: ['foot', 'foot'], fat: 1.42, neck: .34, tail: 'lion' }, 'saber-toothed-tiger': { head: 'tiger', wing: '', paw: ['paw', 'paw'], fat: 1.02, neck: .55, tail: 'cat' }, dragonnel: { head: 'dragon', wing: 'skin', paw: ['talon', 'talon'], fat: .86, neck: 1.2, tail: 'dragon' },
};
/** Кожистое крыло от плеча: open 0…1, flap −1…1. @param {G} g @param {number} s @param {number} open @param {number} flap @param {string[]} c */
function hide(g, s, open, flap, c) {
  const a0 = mix(-2.75, -1.75, open) + flap * .35, wx = Math.cos(a0) * s * .5, wy = Math.sin(a0) * s * .5, tips = [0, 1, 2, 3].map((i) => { const a = mix(-3.3, -2.3, open) - i * mix(.1, .42, open) + flap * .5, L = s * (.9 - i * .08) * mix(.75, 1, open); return /** @type {P} */ ([wx + Math.cos(a) * L, wy + Math.sin(a) * L]); });
  g.beginPath(); g.moveTo(0, 0); g.lineTo(wx, wy); g.lineTo(...tips[0]); for (let i = 1; i < 4; i++) { const [x, y] = tips[i - 1], [u, v] = tips[i]; g.quadraticCurveTo(mix((x + u) / 2, wx, .3), mix((y + v) / 2, wy, .3), u, v); } g.quadraticCurveTo(mix(tips[3][0] / 2, wx, .2), mix(tips[3][1] / 2, wy, .2) + s * .06, -s * .3, s * .1); g.closePath(); ink(g, wash(g, wx, wy, tips[2][0], tips[2][1], [c[2], c[1], c[0]]), 1.7, c[3]);
  for (const t of tips) stroke(g, [[wx, wy], t], s * .02, c[1]); stroke(g, [[0, 0], [wx, wy]], s * .06, c[0]);
}
/**
 * Скакун. ph — шаг, gait — размах шага, open и flap — крылья, nod — опустил голову. @param {G} g @param {string} id @param {number} s рост в холке @param {string[]} c @param {{ph?: number, gait?: number, open?: number, flap?: number, nod?: number, tuck?: number, jaw?: number}} [o] tuck — ноги поджаты (летит), jaw — пасть
 */
export function mount(g, id, s, c, { ph = 0, gait = 0, open = 0, flap = 0, nod = 0, tuck = 0, jaw = 0 } = {}) {
  const b = BUILD[id] || BUILD.griffon, f = b.fat, H = s * (id === 'rhinoceros' ? .56 : .62), edge = c[3], big = id === 'rhinoceros' ? 1.5 : 1; g.lineCap = g.lineJoin = 'round';
  const wing = (/** @type {boolean} */ far) => { if (!b.wing) return; at(g, s * (far ? .2 : .1), -H - s * .1, 0, -1, 1, () => { if (b.wing === 'skin') { g.scale(-1, 1); hide(g, s * 1.05, open, flap, far ? [c[1], c[2], c[2], edge] : c); return; } g.rotate((far ? -.95 : -.72) - flap * .3); hawkWing(g, s * 1.02, mix(.12, 1, open), flap * .6, { hi: far ? c[1] : c[0], mid: far ? c[2] : c[1], low: c[2], bar: 'rgba(0, 0, 0, .08)', edge }); }); };
  const foot = (/** @type {string} */ kind, /** @type {number} */ x, /** @type {number} */ y, /** @type {string} */ col) => {
    if (kind === 'hoof') { g.beginPath(); g.ellipse(x + s * .02, y - s * .025, s * .045, s * .04, 0, 0, TAU); ink(g, c[3], 1, edge); return; }
    if (kind === 'talon') { for (const u of [.12, .07, -.06]) stroke(g, [[x, y - s * .03], [x + s * u, y]], s * .035, '#e8b04a'); return; }
    g.beginPath(); g.ellipse(x + s * .035, y - s * .03, s * (kind === 'foot' ? .09 : .075), s * .05, 0, 0, TAU); ink(g, col, 1.3, edge); if (kind === 'foot') { g.fillStyle = c[0]; for (const u of [0, .05, .09]) { g.beginPath(); g.arc(x + s * (.02 + u), y - s * .015, s * .014, 0, TAU); g.fill(); } }
  };
  const lg = (/** @type {number} */ X, /** @type {number} */ p, /** @type {boolean} */ hind, /** @type {boolean} */ far) => { const q = Math.sin(ph + p) * gait, up = Math.max(0, Math.cos(ph + p)) * gait, x0 = X * s, y0 = -H + s * .1, x1 = x0 + s * (q * .16 + (hind ? .05 : .02)) + s * tuck * (hind ? -.02 : .16), y1 = -s * mix(.32, .42, tuck) - up * s * .06, x2 = x1 + s * (hind ? -.09 : -.02) + s * q * .1 - s * up * .1 - s * tuck * (hind ? .18 : .12), y2 = mix(-s * .02, -s * .2, tuck) - up * s * .14, col = far ? c[2] : c[1]; limb(g, [[x0, y0], [mix(x0, x1, .5) + (hind ? s * .02 : 0), mix(y0, y1, .5)], [x1, y1], [mix(x1, x2, .5), mix(y1, y2, .5)], [x2, y2]], s * .25 * Math.sqrt(f) * big, [col, far ? c[2] : c[0], edge]); foot(b.paw[hind ? 1 : 0], x2, y2 + s * .02, col); };
  wing(true); lg(.34, .5, false, true); lg(-.36, 2.8, true, true);
  // хвост
  const sw = Math.sin(ph * .5 + 1) * .08, T0 = [-s * .5, -H - s * .02]; if (b.tail === 'horse' || b.tail === 'brush') for (let i = 0; i < (b.tail === 'horse' ? 4 : 2); i++) limb(g, run(5, (q) => /** @type {P} */ ([T0[0] - s * (.42 * q + i * .03), T0[1] + s * (-.1 * Math.sin(q * 2.4) + (.42 - gait * .4) * q * q + sw * q + i * .04)])), s * (b.tail === 'horse' ? .12 : .24), [i % 2 ? c[0] : c[1], c[0], edge]);
  else if (b.tail === 'fan') for (let i = -2; i < 3; i++) limb(g, [/** @type {P} */ (T0), [T0[0] - s * .24, T0[1] + s * (i * .07 + sw)], [T0[0] - s * .46, T0[1] + s * (i * .13 + sw)]], s * .13, [i % 2 ? c[1] : c[2], c[0], edge]);
  else { const L = b.tail === 'dragon' ? .8 : .52, way = run(8, (q) => /** @type {P} */ ([T0[0] - s * L * q, T0[1] + s * (b.tail === 'dragon' ? .3 * q - .34 * q ** 3 : .34 * Math.sin(q * 3.6) - .3 * q * q + sw * q)])); limb(g, way, s * (b.tail === 'dragon' ? .26 : .11), [c[1], c[0], edge]); const [x, y] = way[8]; if (b.tail === 'lion') { g.beginPath(); g.ellipse(x, y, s * .06, s * .045, .4, 0, TAU); ink(g, c[2], 1.3, edge); } if (b.tail === 'dragon') { poly(g, [[x + s * .06, y - s * .02], [x - s * .03, y - s * .1], [x - s * .13, y - s * .03], [x - s * .02, y + s * .05]], true); ink(g, c[2], 1.3, edge); } }
  // туловище и шея одним куском
  const nx = s * (.5 + .16 * b.neck) + nod * s * .06, ny = -H - s * (.12 + .42 * b.neck) + nod * s * .34, B = s * .2 * f; soft(g, [[-s * .56, -H - s * .02], [-s * .4, -H - B * .95], [-s * .06, -H - B * .72], [s * .22, -H - B * 1.02], [mix(s * .3, nx, .6) - s * .06, mix(-H - B, ny, .6) - s * .05], [nx - s * .1, ny - s * .1], [nx + s * .08, ny + s * .02], [nx + s * .04, ny + s * .14], [s * .5, mix(-H, ny, .3) + s * .04], [s * .44, -H + B * .5], [s * .16, -H + B * 1.02], [-s * .18, -H + B * .74], [-s * .46, -H + B * .7]]); ink(g, wash(g, 0, -H - B * 1.6, 0, -H + B, [c[0], c[1], c[2]]), 1.9, edge);
  if (id === 'saber-toothed-tiger') { g.strokeStyle = c[3]; g.lineWidth = s * .032; for (let i = 0; i < 6; i++) { const x = -s * .44 + i * s * .14; g.beginPath(); g.moveTo(x, -H - B * .74); g.quadraticCurveTo(x + s * .05, -H - B * .2, x - s * .01, -H + B * (.1 + .2 * (i % 2))); g.stroke(); } }
  if (id === 'rhinoceros') { g.strokeStyle = 'rgba(0, 0, 0, .3)'; g.lineWidth = 1.7; for (const x of [-.24, .16]) { g.beginPath(); g.moveTo(x * s, -H - B * .84); g.quadraticCurveTo((x + .08) * s, -H, x * s, -H + B * .8); g.stroke(); } }
  if (b.head === 'horse' || b.head === 'dragon') for (let i = 0; i < 7; i++) { const q = i / 6, x = mix(nx - s * .08, s * .16, q), y = mix(ny - s * .12, -H - B * .95, q); if (b.head === 'horse') limb(g, [[x, y], [x - s * .1, y + s * (.02 + sw)], [x - s * .15, y + s * (.13 + sw - gait * .08)]], s * .09, [i % 2 ? '#ffffff' : c[0], c[1], edge]); else { poly(g, [[x - s * .04, y + s * .03], [x - s * .07, y - s * .1], [x + s * .04, y - s * .01]], true); ink(g, c[2], 1.2, edge); } }
  lg(-.4, 0, true, false); lg(.38, 3, false, false); wing(false);
  at(g, nx, ny, nod * .5, 1, 1, () => steedHead(g, b.head, s * .34 * (id === 'rhinoceros' ? 1.35 : 1), c, jaw));
}
/** Голова скакуна, затылок в нуле. @param {G} g @param {string} kind @param {number} s @param {string[]} c @param {number} jaw */
function steedHead(g, kind, s, c, jaw) {
  const e = c[3], l = wash(g, 0, -s * .5, 0, s * .5, [c[0], c[1], c[2]]), eye = (/** @type {number} */ x, /** @type {number} */ y) => { g.beginPath(); g.ellipse(x * s, y * s, s * .1, s * .08, .2, 0, TAU); ink(g, c[4], 1, e); g.beginPath(); g.arc(x * s + s * .02, y * s, s * .04, 0, TAU); g.fillStyle = '#10060a'; g.fill(); }, ear = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ h) => { poly(g, [[x * s, y * s], [(x - .06) * s, (y - h) * s], [(x + .24) * s, (y + .02) * s]], true); ink(g, c[1], 1.4, e); };
  if (kind === 'eagle') { for (const u of [0, .16]) { poly(g, [[(-.24 + u) * s, -s * .3], [(-.36 + u) * s, -s * .82], [(.06 + u) * s, -s * .4]], true); ink(g, u ? c[0] : c[2], 1.3, e); } if (jaw > 0) { g.beginPath(); g.moveTo(s * .42, s * .1); g.lineTo(s * .86, s * (.18 + .24 * jaw)); g.lineTo(s * .4, s * .3); g.closePath(); ink(g, '#c98a2c', 1.3, e); } soft(g, [[-s * .5, -s * .1], [-s * .2, -s * .5], [s * .3, -s * .44], [s * .56, -s * .1], [s * .44, s * .24], [0, s * .4], [-s * .44, s * .4]]); ink(g, l, 1.7, e); g.beginPath(); g.moveTo(s * .4, -s * .3); g.quadraticCurveTo(s * 1.08, -s * .32, s * 1.02, s * .3); g.quadraticCurveTo(s * .84, s * .04, s * .42, s * .14); g.closePath(); ink(g, '#ffc850', 1.6, e); eye(.24, -.14); return; }
  if (kind === 'stag') for (const u of [-.16, .1]) { const col = u < 0 ? c[2] : '#e8cfa0'; for (const w of [[[0, -.3], [-.2, -.9], [.1, -1.5]], [[-.16, -.8], [.24, -1.05], [.34, -1.4]], [[-.08, -.6], [-.5, -.94], [-.56, -1.3]]]) stroke(g, w.map(([x, y]) => [(x + u) * s, y * s]), s * .09, col); }
  if (kind === 'horse' || kind === 'stag') { ear(-.16, -.3, .36); soft(g, [[-s * .4, 0], [-s * .22, -s * .42], [s * .2, -s * .36], [s * .82, s * .12], [s * .98, s * .42], [s * .8, s * .58], [s * .5, s * .46], [s * .1, s * .36], [-s * .3, s * .4]]); ink(g, l, 1.7, e); g.beginPath(); g.ellipse(s * .86, s * .36, s * .04, s * .06, .5, 0, TAU); g.fillStyle = e; g.fill(); eye(.2, -.06); return; }
  if (kind === 'rhino') { ear(-.24, -.26, .3); soft(g, [[-s * .5, -s * .1], [-s * .1, -s * .36], [s * .4, -s * .16], [s * .92, s * .02], [s * .98, s * .36], [s * .6, s * .5], [s * .1, s * .44], [-s * .46, s * .5]]); ink(g, l, 1.8, e); for (const [x, y, h] of [[.36, -.12, .36], [.7, -.04, .92]]) { g.beginPath(); g.moveTo((x - .15) * s, y * s); g.quadraticCurveTo((x + .1) * s, (y - h * .4) * s, (x + .34 * h) * s, (y - h) * s); g.quadraticCurveTo((x + .3) * s, (y - h * .3) * s, (x + .17) * s, (y + .1) * s); g.closePath(); ink(g, '#fff0d0', 1.6, e); } eye(.12, .02); return; }
  if (kind === 'dragon') { for (const u of [0, .14]) limb(g, [[(-.1 + u) * s, -s * .3], [(-.5 + u) * s, -s * .6], [(-.98 + u) * s, -s * .72]], s * .22, ['#e8cfa0', '#fff6dc', e]); }
  else for (const u of [-.2, .04]) { if (kind === 'wolf') ear(u - .06, -.32, .5); else { g.beginPath(); g.arc(u * s, -s * .4, s * .16, 0, TAU); ink(g, u < 0 ? c[2] : c[1], 1.4, e); } }
  // пасть: нижняя челюсть отходит, клыки сверху
  at(g, s * .1, s * .18, jaw * .5, 1, 1, () => { soft(g, [[-s * .2, -s * .06], [s * .5, s * .02], [s * .76, s * .06], [s * .66, s * .22], [s * .1, s * .26]]); ink(g, c[2], 1.5, e); });
  const L = kind === 'tiger' ? .72 : 1; soft(g, [[-s * .5, s * .08], [-s * .3, -s * .42], [s * .16, -s * .44], [s * .46, -s * .2], [s * .98 * L, -s * .1], [s * 1.02 * L, s * .14], [s * .5, s * .24], [-s * .1, s * .42], [-s * .46, s * .42]]); ink(g, l, 1.7, e);
  g.beginPath(); g.ellipse(s * .98 * L, -s * .02, s * .08, s * .07, 0, 0, TAU); g.fillStyle = e; g.fill(); for (const [x, h] of kind === 'tiger' ? [[.6, .7], [.48, .56]] : [[.86, .2], [.68, .16], [.52, .14]]) { poly(g, [[(x - .06) * s, s * .16], [(x + .02) * s, (.16 + h) * s], [(x + .08) * s, s * .15]], true); ink(g, '#fffbe8', 1.1, e); } if (kind === 'tiger') { g.strokeStyle = e; g.lineWidth = s * .07; for (const [x, y] of [[-.2, -.3], [-.02, -.36], [-.34, .04]]) { g.beginPath(); g.moveTo(x * s, y * s); g.lineTo((x + .1) * s, (y + .2) * s); g.stroke(); } } eye(.26, -.14);
}

/** Узел вокруг плитки: бухта троса, петля и хвост. Точка в середине узла. @param {G} g @param {number} s @param {string[]} c тень, тело, свет @param {number} tight 0 распущен, 1 затянут */
export function knot(g, s, c, tight) {
  const w = s * .36, z = mix(1.5, 1, tight); for (const pts of [run(16, (q) => { const a = q * TAU; return /** @type {P} */ ([Math.sin(a) * s * .95 * z, Math.sin(a * 2) * s * .5 * z]); }), run(8, (q) => /** @type {P} */ ([mix(-s * .1, -s * .7, q), s * (.1 + 1.1 * q * z)])), run(8, (q) => /** @type {P} */ ([mix(s * .1, s * .6, q), s * (.1 + .9 * q * z)]))]) { line(g, pts, [[w + 2.6, DARK], [w, c[1]], [w * .3, c[2]]]); }
  g.beginPath(); g.roundRect(-s * .3, -s * .38, s * .6, s * .76, s * .2); ink(g, c[1], 1.6); g.strokeStyle = c[2]; g.lineWidth = w * .3; g.beginPath(); g.moveTo(-s * .16, -s * .18); g.lineTo(s * .16, -s * .06); g.stroke();
}
export { bend, inn, out, part, stroke };
/** Чужой страх: сгорбленная тень с когтями, ноги в нуле, s — полвысоты. see — глаза и пасть, lunge — бросилась вниз. @param {G} g @param {number} s @param {number} see @param {number} lunge @param {number} t */
export function dread(g, s, see, lunge, t) {
  const c = ['#120c1e', '#3a2356', '#a56bdc'], sway = Math.sin(t / 160) * s * .04, top = -s * 1.62 + lunge * s * .3;
  soft(g, [[-s * .5, 0], [-s * .34, -s * .5], [-s * .72, -s * 1.12 + sway], [-s * .5, -s * 1.5], [-s * .1, top + s * .1], [s * .26, top + s * .06], [s * .62, -s * 1.44], [s * .74, -s * 1.06 - sway], [s * .32, -s * .46], [s * .5, 0], [s * .16, -s * .1], [-s * .14, s * .04]]); ink(g, wash(g, 0, -s * 1.7, 0, 0, [c[0], c[0], c[1]]), 2.4, c[2]);
  for (const e of [-1, 1]) { // шипы на спине, потом руки до самых плиток
    for (let i = 0; i < 3; i++) { const x = e * s * (.3 + i * .16), y = -s * (1.5 - i * .1); poly(g, [[x - s * .07, y + s * .05], [x + e * s * .12, y - s * .26], [x + s * .07, y + s * .06]], true); ink(g, c[0], 1.4, c[2]); }
    const a = [[e * s * .56, -s * 1.3], [e * s * mix(1.12, .98, lunge), -s * mix(1.3, 1.7, Math.sin(lunge * Math.PI)) + lunge * s * .3], [e * s * mix(1.02, .46, lunge), mix(-s * .62, s * .02, lunge) + sway * e]]; limb(g, /** @type {P[]} */ (a), s * .3, [c[0], c[1], c[2]]);
    for (let i = -1.5; i < 2; i++) { const [x, y] = a[2], b = Math.PI / 2 + i * .34 - e * .1; poly(g, [[x + Math.cos(b + 1.4) * s * .05, y], [x + Math.cos(b) * s * .4, y + Math.sin(b) * s * .4], [x - Math.cos(b + 1.4) * s * .05, y + s * .03]], true); ink(g, '#e6d2ff', 1.2, c[0]); }
  }
  const y = top + s * .34; twin(g, [[0, top - s * .04], [s * .24, top + s * .02], [s * .32, y], [s * .2, y + s * .3], [0, y + s * .38]]); ink(g, c[0], 1.8, c[2]);
  if (see <= 0) return; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(e * s * .05, y - s * .02); g.lineTo(e * s * .24, y - s * .13); g.quadraticCurveTo(e * s * .2, y + s * .05, e * s * .05, y - s * .02); g.closePath(); g.fillStyle = `rgba(255, 130, 214, ${see})`; g.fill(); g.beginPath(); g.arc(e * s * .15, y - s * .05, s * .025, 0, TAU); g.fillStyle = `rgba(255, 255, 255, ${see})`; g.fill(); }
  const o = s * (.07 + .1 * lunge); g.beginPath(); g.moveTo(-s * .2 * see, y + s * .1); for (let i = 0; i <= 8; i++) g.lineTo(s * (-.2 + i * .05) * see, y + s * .13 + (i % 2 ? -o * .1 : o * .4)); g.lineTo(s * .2 * see, y + s * .1); for (let i = 8; i >= 0; i--) g.lineTo(s * (-.2 + i * .05) * see, y + s * .15 + o * (i % 2 ? .7 : 1.4)); g.closePath(); g.fillStyle = `rgba(255, 196, 236, ${see})`; g.fill();
}
