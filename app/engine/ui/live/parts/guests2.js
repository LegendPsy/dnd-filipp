// ФИГУРЫ ЗАХОДА 2 БЕЗ ФИГУР: чем видны стражи, демоны, фея, гости в круге. Почему так: шапка trace.js.
//  страж — клинок света: летит остриём вперёд, за ним тянется лента; гость в круге — вихрь того, из чего он сделан (камни, перья,
//  листья, угли), в котором защёлкиваются браслеты; фея — яркая искра с лучами, которые дрожат, как крылья; голод Хадара — сама темнота
//  с инеем по краю накатывает на плитку, как прилив, и сходит.
import { mix, part } from '../kit.js';
import { plume } from './circle1-draw.js';
import { hash, ink } from './druid-draw.js';
import { clod } from './spells2b-draw.js';
import { calm } from './calm.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
const TAU = Math.PI * 2;
/** Заклинание с сосредоточением спокойным ходом: ms — его длина до того, как его ловит знак; дальше ход обычный. @param {any} make @param {number} ms @param {number} k @param {[number, number, number][]} [parts] @returns {import('../holds/world.js').Scene} */
export const calmHold = (make, ms, k, parts = []) => /** @type {any} */ (calm(make, ms, k, [...parts, [ms, 1e6, 1]])[0]);

/** Клинок света остриём по a, длина L. @param {G} g @param {number} x @param {number} y @param {number} a @param {number} L @param {string} rgb @param {number} [q] видно */
export function lightBlade(g, x, y, a, L, rgb, q = 1) {
  if (q <= 0) return; g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha *= q; g.shadowColor = `rgb(${rgb})`; g.shadowBlur = 16;
  const b = L * .085, l = g.createLinearGradient(0, 0, L, 0); l.addColorStop(0, `rgba(${rgb}, .75)`); l.addColorStop(.35, '#fffdf4'); l.addColorStop(1, '#ffffff'); g.beginPath(); g.moveTo(0, -b); g.lineTo(L * .8, -b * .8); g.lineTo(L, 0); g.lineTo(L * .8, b * .8); g.lineTo(0, b); g.closePath(); g.fillStyle = l; g.fill(); g.shadowBlur = 0; g.strokeStyle = `rgba(${rgb}, .9)`; g.lineWidth = 1.2; g.stroke(); g.beginPath(); g.moveTo(L * .04, 0); g.lineTo(L * .82, 0); g.strokeStyle = `rgba(${rgb}, .7)`; g.stroke();
  g.fillStyle = `rgb(${rgb})`; g.strokeStyle = 'rgba(60, 36, 10, .7)'; g.beginPath(); g.roundRect(-b * .7, -b * 3.2, b * 1.4, b * 6.4, b * .6); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-L * .2, -b * .55, L * .2, b * 1.1, b * .5); g.fill(); g.stroke(); g.restore();
}
/** Клинок-страж: pts — где он был, от нынешнего мига назад. @param {G} g @param {P[]} pts @param {number} L @param {string} rgb @param {number} q */
export function warder(g, pts, L, rgb, q) {
  if (q <= 0 || pts.length < 3) return; g.save(); g.lineCap = 'round'; g.globalCompositeOperation = 'lighter';
  for (let i = pts.length - 1; i > 0; i--) { const z = 1 - i / pts.length; g.strokeStyle = `rgba(${rgb}, ${(.5 * z * z * q).toFixed(3)})`; g.lineWidth = L * .34 * z; g.beginPath(); g.moveTo(...pts[i]); g.lineTo(...pts[i - 1]); g.stroke(); }
  g.restore(); const [x, y] = pts[0], [u, v] = pts[2], a = Math.atan2(y - v, x - u); g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = q; g.shadowColor = `rgb(${rgb})`; g.shadowBlur = 14; g.beginPath(); g.moveTo(L * .62, 0); g.quadraticCurveTo(L * .1, -L * .2, -L * .42, 0); g.quadraticCurveTo(L * .1, L * .2, L * .62, 0); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.shadowBlur = 0; g.strokeStyle = `rgba(${rgb}, 1)`; g.lineWidth = 1.6; g.stroke(); g.restore();
}
/** Фея: искра, и лучи дрожат, как крылья. @param {G} g @param {number} s @param {number} t @param {string[]} c светлый, цвет, тёмный @param {string} rgb @param {number} [open] */
export function glint(g, s, t, c, rgb, open = 1) {
  const l = g.createRadialGradient(0, 0, 0, 0, 0, s * .5); l.addColorStop(0, `rgba(${rgb}, .75)`); l.addColorStop(.4, `rgba(${rgb}, .25)`); l.addColorStop(1, `rgba(${rgb}, 0)`); g.fillStyle = l; g.fillRect(-s * .5, -s * .5, s, s);
  g.save(); g.globalCompositeOperation = 'lighter'; for (const m of [-1, 1]) for (const [a, L] of [[-.62, .5], [.34, .34]]) { const f = Math.abs(Math.sin(t / 26 + (a > 0 ? 1 : 0))), q = mix(.35, 1, f) * open; g.save(); g.scale(m, 1); g.rotate(a - .35 * (1 - f)); const w = g.createLinearGradient(0, 0, s * L, 0); w.addColorStop(0, `rgba(${rgb}, .85)`); w.addColorStop(1, `rgba(${rgb}, 0)`); g.fillStyle = w; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * L * .6, -s * .1 * q, s * L, 0); g.quadraticCurveTo(s * L * .6, s * .1 * q, 0, 0); g.fill(); g.restore(); } g.restore();
  g.fillStyle = '#ffffff'; g.shadowColor = c[1]; g.shadowBlur = 12; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - Math.PI / 2, r = s * (i % 2 ? .035 : .12); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.shadowBlur = 0;
}
const LEAVES = ['#d8f58a', '#7cc452', '#f2c05a'];
/** Кто в круге: вихрь того, из чего он сделан. rage — бушует (1) или присмирел (0). Ноль — середина круга на листе. @param {G} g @param {number} s @param {string} kin @param {string[]} c @param {number} rage @param {number} t */
export function whirl(g, s, kin, c, rage, t) {
  const n = 22, H = s * mix(.55, .98, rage), spin = t / mix(330, 150, rage);
  // сам воздух крутится: три витка
  g.lineCap = 'round'; for (let j = 0; j < 4; j++) { const u = (j + .5) / 4, r = s * (.16 + .26 * u) * mix(.8, 1, rage), a = spin * 1.3 + j * 1.7; for (const [W, q] of [[5, .22], [1.8, .7]]) { g.beginPath(); g.ellipse(0, -H * u, r, r * .3, 0, a, a + 2.5); g.strokeStyle = c[1]; g.globalAlpha = q; g.lineWidth = W; g.stroke(); } } g.globalAlpha = 1;
  const l = Array.from({ length: n }, (_, i) => { const u = ((hash(i) + t / mix(2600, 1100, rage) * (.5 + hash(i + 5))) % 1), a = spin * (1 + .3 * hash(i + 9)) + i * 2.4, r = s * (.14 + .32 * u) * (.85 + .3 * hash(i + 3)); return { i, x: Math.cos(a) * r, y: -H * u + Math.sin(a) * r * .3, z: Math.sin(a), a, q: Math.min(1, u * 6) * (1 - part(u, .8, 1)) }; }).sort((a, b) => a.z - b.z);
  for (const p of l) { const w = s * (.045 + .04 * hash(p.i + 1)) * (1 + .25 * p.z); g.save(); g.globalAlpha = p.q; g.translate(p.x, p.y); g.rotate(p.a * 1.6 + p.i); if (kin === 'elemental') { clod(g, 0, 0, w, p.i); ink(g, ['#b59a78', '#8a6d50', '#6a5140'][p.i % 3], 1.3, '#2c1f16'); } else if (kin === 'celestial') plume(g, w * 4, w * .62, -w * .8); else if (kin === 'fey') { g.beginPath(); g.moveTo(-w * 1.5, 0); g.quadraticCurveTo(0, -w * 1.3, w * 1.6, 0); g.quadraticCurveTo(0, w * 1.3, -w * 1.5, 0); ink(g, LEAVES[p.i % 3], 1.1, '#1d3a22'); } else { g.beginPath(); g.moveTo(-w, w * .3); g.lineTo(-w * .1, -w * .9); g.lineTo(w, -w * .1); g.lineTo(w * .2, w * .8); g.closePath(); g.shadowColor = '#ff6a2c'; g.shadowBlur = 9; ink(g, ['#ff9a3c', '#d2401e', '#5a1510'][p.i % 3], 1.1, '#2a0808'); } g.restore(); }
}
/** Браслет: разомкнутый обод, q — защёлкнут. @param {G} g @param {number} x @param {number} y @param {number} r @param {number} q @param {string} [c] */
export function cuff(g, x, y, r, q, c = '#8fe0fa') { if (q <= 0) return; const open = 1.1 * (1 - q); for (const [W, s] of /** @type {[number, string][]} */ ([[r * .62, '#0f3a58'], [r * .4, c], [r * .13, '#ffffff']])) { g.beginPath(); g.ellipse(x, y, r, r * .52, 0, Math.PI / 2 + open, Math.PI * 2.5 - open); g.strokeStyle = s; g.lineWidth = W; g.lineCap = 'butt'; g.stroke(); } }
/** Прилив темноты на плитку: q — докуда поднялся снизу. Ноль — середина плитки. @param {G} g @param {number} w @param {number} h @param {number} q @param {number} t @param {number} k */
export function tide(g, w, h, q, t, k) {
  if (q <= .01) return; const N = 22, top = (/** @type {number} */ i) => { const u = i / N; return h / 2 + 3 - (h + 8) * q * (.62 + .38 * Math.sin(u * 7.3 + 1 + t / 230) * Math.sin(u * 3.1 + t / 410) + .24 * Math.sin(u * 13 - t / 170) * .5) + (hash(i * 3 + 1) - .5) * 11 * k * Math.min(1, q * 2) + Math.sin(t / 120 + i * 2.1) * 1.5; }, X = (/** @type {number} */ i) => (i / N - .5) * w;
  g.save(); g.beginPath(); g.roundRect(-w / 2 - 1, -h / 2 - 1, w + 2, h + 2, 9); g.clip(); const line = () => { g.beginPath(); for (let i = 0; i <= N; i++) g.lineTo(X(i), top(i)); };
  line(); g.lineTo(w / 2, h); g.lineTo(-w / 2, h); g.closePath(); const l = g.createLinearGradient(0, -h / 2, 0, h / 2); l.addColorStop(0, 'rgba(14, 14, 36, .9)'); l.addColorStop(1, 'rgba(3, 2, 8, .97)'); g.fillStyle = l; g.fill();
  g.lineJoin = 'round'; for (const [W, c] of /** @type {[number, string][]} */ ([[5 * k, 'rgba(110, 170, 226, .6)'], [1.8 * k, '#f2fbff']])) { line(); g.strokeStyle = c; g.lineWidth = W; g.stroke(); }
  g.lineWidth = 1.2; g.strokeStyle = 'rgba(214, 240, 255, .9)'; for (let i = 0; i <= N; i++) { const L = (4 + 9 * hash(i + 2)) * k * Math.min(1, q * 2), a = -Math.PI / 2 + (hash(i) - .5) * 1.3; g.beginPath(); g.moveTo(X(i), top(i)); g.lineTo(X(i) + Math.cos(a) * L, top(i) + Math.sin(a) * L); g.stroke(); } g.restore();
}
/** Проколы когтей на верхнем краю плитки: четыре слева, четыре справа. @param {G} g @param {{x: number, t: number, w: number}} p @param {number} dx @param {number} q @param {number} k */
export function claws(g, p, dx, q, k) {
  if (q <= 0) return; g.save(); g.globalAlpha = q; g.shadowColor = '#ff6a2c'; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = p.x + dx + s * (p.w * .3 - i * 9 * k), L = (i === 0 ? 11 : 17) * k * (.4 + .6 * q); g.beginPath(); g.moveTo(x - 3.2 * k, p.t); g.quadraticCurveTo(x - 2.4 * k, p.t + L * .6, x - s * 2 * k, p.t + L); g.quadraticCurveTo(x + 3 * k, p.t + L * .5, x + 3.4 * k, p.t); g.closePath(); g.shadowBlur = 8; g.fillStyle = 'rgba(12, 4, 5, .92)'; g.fill(); g.shadowBlur = 0; g.strokeStyle = 'rgba(255, 150, 90, .9)'; g.lineWidth = 1; g.stroke(); } g.restore();
}
