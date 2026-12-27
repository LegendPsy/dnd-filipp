// РИСУНКИ ДЛЯ ЗАКЛИНАНИЙ 4 КРУГА, ПЕРВАЯ ПОЛОВИНА (spells4a.js, spells4a-self.js, spells4a-call.js): чудище, бык, скорлупа, крестовина,
// лягушка, кости, клубок, оазис. Каждый рисует одну вещь в своих осях и ничего не знает о плитках. Общие приёмы: druid-draw.js.

import { clamp, mix, part } from '../kit.js';
import { limb } from '../../roll-fx/draw.js';
import { at, DARK, hash, ink, meadow, poly, shag, TAU } from './druid-draw.js';
import { line } from './spells2a-draw.js';
import { gust, ribbon } from './sorcerer-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
/** Точки кривой f от a до b. @param {number} n @param {(q: number) => P} f @param {number} [a] @param {number} [b] @returns {P[]} */
export const run = (n, f, a = 0, b = 1) => Array.from({ length: n + 1 }, (_, i) => f(mix(a, b, i / n)));
/** Дуга через среднюю точку. @param {P} a @param {P} m @param {P} b @param {number} q @returns {P} */
export const bow = (a, m, b, q) => { const u = 1 - q; return [u * u * a[0] + 2 * u * q * m[0] + q * q * b[0], u * u * a[1] + 2 * u * q * m[1] + q * q * b[1]]; };
/** Провисшая верёвка: чем меньше taut, тем ниже середина. @param {P} a @param {P} b @param {number} sag @param {number} [n] */
export const slack = (a, b, sag, n = 16) => run(n, (q) => [mix(a[0], b[0], q), mix(a[1], b[1], q) + Math.sin(q * Math.PI) * sag]);
/** Кручёная верёвка. @param {G} g @param {P[]} pts @param {number} w @param {string[]} c край, тело, свет */
export function cord(g, pts, w, c) { line(g, pts, [[w + 2.4, c[0]], [w, c[1]]]); g.save(); g.setLineDash([w * .9, w * 1.1]); line(g, pts, [[w * .45, c[2]]]); g.restore(); }

// ── ЧУДИЩЕ ИЗ ПЛИТКИ ── нуль в середине плитки, w и h её размеры

export const FUR = { hi: '#a6e6cf', mid: '#4aa891', low: '#23665f', edge: '#0d2a2c' };
/** Лапа с когтями на нижнем крае. @param {G} g @param {number} x @param {number} y @param {number} s @param {number} out когти 0…1 @param {{hi: string, mid: string, low: string, edge: string}} c */
export function paw(g, x, y, s, out, c = FUR) {
  at(g, x, y, 0, s, s, () => {
    for (const i of [-1, 0, 1]) { if (out > .05) { g.beginPath(); g.moveTo(i * .56 - .16, .5); g.quadraticCurveTo(i * .62, .62 + .9 * out, i * .72, .7 + .75 * out); g.quadraticCurveTo(i * .7 + .16, .7, i * .56 + .2, .44); g.closePath(); ink(g, '#fff6dc', .1, c.edge); } }
    g.beginPath(); g.moveTo(-.86, -.5); g.bezierCurveTo(-1.14, .2, -1, .7, -.56, .72); g.quadraticCurveTo(-.3, .8, -.24, .66); g.quadraticCurveTo(0, .9, .24, .66); g.quadraticCurveTo(.3, .8, .56, .72); g.bezierCurveTo(1, .7, 1.14, .2, .86, -.5); g.closePath(); ink(g, c.mid, .11, c.edge);
    g.strokeStyle = c.edge; g.lineWidth = .09; g.beginPath(); g.moveTo(-.25, .66); g.lineTo(-.22, .32); g.moveTo(.25, .66); g.lineTo(.22, .32); g.stroke(); g.fillStyle = c.hi; g.globalAlpha *= .5; g.beginPath(); g.ellipse(0, -.1, .6, .24, 0, 0, TAU); g.fill();
  });
}
/** Шкура выглядывает из-под плитки со всех сторон: плитка в ней, а не под ней. smooth — без шерсти. @param {G} g @param {number} w @param {number} h @param {number} d @param {{hi: string, mid: string, low: string, edge: string}} c @param {number} t @param {boolean} [smooth] */
export function hide(g, w, h, d, c, t, smooth = false) {
  if (d < .6) return; const pts = run(33, (u) => { const a = -Math.PI / 2 + u * TAU * 33 / 34, x = Math.cos(a), y = Math.sin(a); return /** @type {P} */ ([Math.sign(x) * Math.abs(x) ** .36 * (w / 2 + d * .5), Math.sign(y) * Math.abs(y) ** .5 * (h / 2 + d * .5)]); });
  if (smooth) { g.beginPath(); g.roundRect(-w / 2 - d, -h / 2 - d, w + d * 2, h + d * 2, h * .36); } else shag(g, pts, d * 1.3, t);
  const l = g.createLinearGradient(0, -h / 2 - d, 0, h / 2 + d); l.addColorStop(0, c.hi); l.addColorStop(.45, c.mid); l.addColorStop(1, c.low); ink(g, l, 1.7, c.edge);
}
/** Что у чудища позади плитки: хвост и косматая макушка с ушами. @param {G} g @param {number} w @param {number} h @param {number} k @param {number} q выросло @param {number} mood 0 злое, 1 ручное @param {number} t @param {number} side с какой стороны хвост */
export function fiendBack(g, w, h, k, q, mood, t, side) {
  if (q <= .02) return;
  const wag = mix(Math.sin(t / 130) * .18, Math.sin(t / 48) * .75, mood), a0 = -.5 + wag * .4;
  const tail = run(12, (u) => { const a = a0 + u * (1.1 + wag); return [side * (w * .44 + Math.sin(a + .9) * 46 * k * u * q), h * .12 - (Math.sin(u * 2.2) * 34 + u * 14) * k * q + wag * 10 * k * u]; });
  ribbon(g, tail, (u) => k * mix(7.5, 4, u)); ink(g, FUR.mid, 1.8, FUR.edge);
  for (const u of [3, 5, 7, 9]) { const [x, y] = tail[u]; at(g, x, y, Math.atan2(tail[u + 1][1] - y, tail[u + 1][0] - x), 1, 1, () => { g.fillStyle = FUR.low; g.fillRect(-1.6 * k, -5.2 * k, 3.4 * k, 10.4 * k); }); }
  const [ex, ey] = tail[12]; shag(g, run(7, (u) => [ex + Math.cos(u * TAU * .875) * 7 * k * q, ey + Math.sin(u * TAU * .875) * 7 * k * q]), 6 * k * q, t); ink(g, FUR.hi, 1.4, FUR.edge);
  // уши: торчат от злости, опускаются
  for (const m of [-1, 1]) at(g, m * 27 * k, -h / 2 - 12 * k * q, m * mix(.45, 1.35, mood) + Math.sin(t / 70) * .05, q, q, () => { g.beginPath(); g.moveTo(-8 * k, 6 * k); g.quadraticCurveTo(-7 * k, -16 * k, 0, -23 * k); g.quadraticCurveTo(7 * k, -14 * k, 8 * k, 6 * k); g.closePath(); ink(g, FUR.mid, 1.6, FUR.edge); g.beginPath(); g.moveTo(-3.6 * k, 4 * k); g.quadraticCurveTo(-3 * k, -9 * k, 0, -14 * k); g.quadraticCurveTo(3 * k, -8 * k, 3.6 * k, 4 * k); g.closePath(); g.fillStyle = '#e79ab0'; g.fill(); });
  hide(g, w, h, 5 * k * q, FUR, t);
  const H = 33 * k * q; shag(g, [...run(12, (u) => [Math.cos(Math.PI * (1 + u)) * 36 * k, -h / 2 + 3 * k - Math.sin(u * Math.PI) * H]), [36 * k, -h / 2 + 10 * k], [-36 * k, -h / 2 + 10 * k]], 7 * k * q, t);
  const l = g.createLinearGradient(0, -h / 2 - H, 0, -h / 2 + 6 * k); l.addColorStop(0, FUR.hi); l.addColorStop(.6, FUR.mid); l.addColorStop(1, FUR.low); ink(g, l, 1.8, FUR.edge);
}
/** Что впереди: глаза, брови, пасть под нижним краем, лапы. look — куда смотрит. @param {G} g @param {number} w @param {number} h @param {number} k @param {number} q @param {number} mood @param {number} t @param {P} look @param {number} roar пасть 0…1 */
export function fiendFront(g, w, h, k, q, mood, t, look, roar) {
  if (q <= .02) return;
  const jaw = k * mix(8 + 15 * roar, 9, mood) * q, W = w * .24;
  // пасть: подбородок под плиткой, снизу торчат клыки, у ручного вывалился язык
  g.beginPath(); g.moveTo(-W, h / 2 - 1); g.bezierCurveTo(-W * 1.02, h / 2 + jaw * 1.5, W * 1.02, h / 2 + jaw * 1.5, W, h / 2 - 1); g.closePath(); ink(g, '#3b0f1f', 2, FUR.edge);
  if (mood > .05) { const z = mood * (1 + .12 * Math.sin(t / 55)); at(g, W * .18, h / 2 + 2 * k, .08 * Math.sin(t / 60), 1, z, () => { g.beginPath(); g.moveTo(-7 * k, -2 * k); g.bezierCurveTo(-8 * k, 14 * k, -5 * k, 19 * k, 0, 19 * k); g.bezierCurveTo(5 * k, 19 * k, 8 * k, 14 * k, 7 * k, -2 * k); g.closePath(); ink(g, '#ff8fa8', 1.4, '#7a2340'); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 13 * k); g.strokeStyle = '#c4506e'; g.lineWidth = 1.2; g.stroke(); }); }
  const bite = q * (1 - .8 * mood); for (let i = 0; i < 7; i++) { const x = mix(-W * .84, W * .84, i / 6), L = k * (i % 2 ? 7 : 11) * bite; if (L < 1) continue; g.beginPath(); g.moveTo(x - 4 * k, h / 2 - 1); g.lineTo(x, h / 2 + L); g.lineTo(x + 4 * k, h / 2 - 1); g.closePath(); ink(g, '#fff6dc', 1, FUR.edge); }
  for (const m of [-1, 1]) paw(g, m * w * .39, h / 2 + 2 * k, 10.5 * k * q, 1 - mood);
  for (const m of [-1, 1]) at(g, m * 14.5 * k, -h / 2 - 9 * k * q, 0, q, q, () => {
    const r = 11 * k; g.beginPath(); g.arc(0, 0, r, 0, TAU); ink(g, '#fffdf2', 1.8, FUR.edge);
    const R = mix(3.2, 7, mood) * k, X = look[0] * (r - R - 1), Y = look[1] * (r - R - 1); g.beginPath(); g.arc(X, Y, R, 0, TAU); g.fillStyle = mood > .5 ? '#3a1d10' : '#a31526'; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(X - R * .35, Y - R * .4, Math.max(1, R * .34), 0, TAU); g.fill();
    // веко: злое срезает глаз наискось, доброе приподнято
    g.save(); g.beginPath(); g.arc(0, 0, r + .6, 0, TAU); g.clip(); at(g, 0, 0, m * mix(.5, -.12, mood), 1, 1, () => { g.fillStyle = FUR.low; g.fillRect(-r * 1.6, -r * 2.3, r * 3.2, r * mix(2.15, 1.3, mood)); }); g.restore();
    at(g, 0, -r * mix(.42, 1.05, mood), m * mix(.5, -.2, mood), 1, 1, () => { g.beginPath(); g.roundRect(-r * .95, -2.4 * k, r * 1.9, 4.8 * k, 2.4 * k); ink(g, FUR.edge, 0); });
  });
}
/** Венок: back — та половина, что позади. @param {G} g @param {number} r @param {boolean} back @param {number} [open] */
export function wreath(g, r, back, open = 1) {
  line(g, run(14, (u) => { const a = Math.PI * u; return [Math.cos(a) * r, (back ? -1 : 1) * Math.sin(a) * r * .34]; }), [[r * .26, '#1d3a1c'], [r * .16, '#6db04c']]);
  for (let i = 0; i < 5; i++) { const a = Math.PI * (i + .5) / 5; at(g, Math.cos(a) * r, (back ? -1 : 1) * Math.sin(a) * r * .34, 0, 1, 1, () => meadow(g, r * .3, (i * 2 + (back ? 1 : 0)) % 3, open)); }
}

// ── БЫК ИЗ ПЛИТКИ ──

const HIDE = { hi: '#d98f5c', mid: '#97502f', low: '#5c2d1c', edge: '#22100a' };
/** Ноги и хвост позади плитки. ph — шаг, tuck — ноги поджаты 0…1. @param {G} g @param {number} w @param {number} h @param {number} k @param {number} q @param {number} ph @param {number} tuck @param {number} f куда головой */
export function bullBack(g, w, h, k, q, ph, tuck, f) {
  if (q <= .02) return;
  for (const [x, p] of [[-.36, 0], [-.24, 2.2], [.24, 1.1], [.36, 3.4]]) { const s = Math.sin(ph + p), L = 23 * k * q * (1 - .72 * tuck), X = x * w, fx = X + s * 9 * k * (1 - tuck); limb(g, [[X, h * .3], [X + s * 3 * k, h / 2 + L * .5], [fx, h / 2 + L]], 13 * k * q, [x * f > .1 || x * f < -.3 ? HIDE.mid : HIDE.low, HIDE.hi, HIDE.edge]); g.beginPath(); g.roundRect(fx - 5.5 * k, h / 2 + L - 4 * k, 11 * k, 7 * k * q, 2); ink(g, '#33221c', 1.2, HIDE.edge); }
  const tail = run(8, (u) => [-f * (w * .47 + 22 * k * u * q), -h * .1 - Math.sin(u * 2.6 + ph) * 13 * k * u * q + 8 * k * u]); line(g, tail, [[6 * k * q, HIDE.edge], [3.6 * k * q, HIDE.mid]]); const [x, y] = tail[8]; hide(g, w, h, 6.5 * k * q, HIDE, 0, true); at(g, x, y, Math.atan2(y - tail[7][1], x - tail[7][0]), q, q, () => { g.beginPath(); g.ellipse(5 * k, 0, 8 * k, 4.4 * k, 0, 0, TAU); ink(g, HIDE.low, 1.3, HIDE.edge); });
}
/** Рога, глаза и ноздри на той стороне, куда смотрит. calm 0…1. @param {G} g @param {number} w @param {number} h @param {number} k @param {number} q @param {number} f @param {number} calm */
export function bullHead(g, w, h, k, q, f, calm) {
  if (q <= .02) return;
  at(g, f * w * .43, -h * .12, 0, f * q, q, () => {
    for (const [y, s] of [[-h * .3, -1], [-h * .16, 1]]) { // дальний рог и ближний
      const p = run(9, (u) => [(-2 + 25 * Math.sin(u * 2.1) * (s > 0 ? 1.1 : .8)) * k, y - (u * 27 - 8 * u * u) * k]); ribbon(g, p, (u) => k * mix(6, .8, u)); ink(g, s > 0 ? '#fff0cf' : '#c9b48c', 1.7, HIDE.edge);
    }
    g.beginPath(); g.moveTo(-15 * k, -19 * k); g.bezierCurveTo(6 * k, -27 * k, 18 * k, -13 * k, 23 * k, 6 * k); g.bezierCurveTo(29 * k, 13 * k, 23 * k, 25 * k, 10 * k, 23 * k); g.bezierCurveTo(-3 * k, 22 * k, -10 * k, 11 * k, -15 * k, 8 * k); g.closePath(); const l = g.createLinearGradient(0, -20 * k, 0, 24 * k); l.addColorStop(0, HIDE.hi); l.addColorStop(1, HIDE.mid); ink(g, l, 1.9, HIDE.edge);
    g.beginPath(); g.ellipse(20 * k, 15 * k, 9 * k, 7.5 * k, .5, 0, TAU); ink(g, '#e9b9a0', 1.4, HIDE.edge); g.fillStyle = HIDE.edge; g.beginPath(); g.ellipse(23.5 * k, 13 * k, 1.9 * k, 2.8 * k, .5, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(6.5 * k, -5 * k, 4.6 * k, 4.4 * k, 0, 0, TAU); ink(g, '#fff', 1.2, HIDE.edge); g.beginPath(); g.arc(8 * k, -4.4 * k, mix(1.7, 2.9, calm) * k, 0, TAU); g.fillStyle = calm > .5 ? '#2b1710' : '#c0141f'; g.fill(); line(g, [[0, mix(-13, -11, calm) * k], [12 * k, mix(-7.5, -12.5, calm) * k]], [[3.4 * k, HIDE.edge]]);
    at(g, -9 * k, -12 * k, mix(-.4, .5, calm), 1, 1, () => { g.beginPath(); g.ellipse(-8 * k, 0, 10 * k, 5 * k, 0, 0, TAU); ink(g, HIDE.mid, 1.4, HIDE.edge); });
  });
}

// ── СКОРЛУПА, КРЕСТОВИНА, КОКОН, ЛЯГУШКА ──

/** Половинка грецкого ореха куполом: низ в нуле, s — полуширина. Скорлупа бугристая, по ней петляют борозды. @param {G} g @param {number} s @param {number} seed */
export function walnut(g, s, seed) {
  const H = s * 1.02, dome = () => { g.beginPath(); g.moveTo(-s * .97, s * .06); for (let i = 0; i <= 26; i++) { const a = Math.PI * (1 + i / 26), r = 1 + .022 * Math.sin(i * 1.9 + seed) + .018 * Math.sin(i * 3.7); g.lineTo(Math.cos(a) * s * r, Math.sin(a) * H * r); } g.lineTo(s * .97, s * .06); g.quadraticCurveTo(0, s * .2, -s * .97, s * .06); g.closePath(); };
  dome(); const l = g.createRadialGradient(-s * .3, -H * .72, s * .08, 0, -H * .3, s * 1.15); l.addColorStop(0, '#f7dcae'); l.addColorStop(.45, '#c98f52'); l.addColorStop(1, '#6b4020'); ink(g, l, 2.2, '#2c170b');
  g.save(); dome(); g.clip(); g.lineCap = g.lineJoin = 'round';
  // борозды: каждая бродит сама, у шва гуще
  for (let i = 0; i < 26; i++) { let a = hash(seed + i) * TAU, x = (hash(seed + i + 40) * 2 - 1) * s * .94, y = -hash(seed + i + 80) * H * .98; const pts = /** @type {P[]} */ ([[x, y]]); for (let j = 0; j < 4; j++) { a += (hash(seed + i * 5 + j) - .5) * 2.6; x += Math.cos(a) * s * .1; y += Math.sin(a) * s * .09; pts.push([x, y]); } const w = s * mix(.03, .055, hash(i)); for (const [dx, c] of /** @type {[number, string][]} */ ([[w * .7, 'rgba(255, 232, 190, .55)'], [0, 'rgba(74, 40, 18, .78)']])) { g.beginPath(); pts.forEach(([X, Y], j) => { if (!j) g.moveTo(X + dx, Y + dx); else { const [px, py] = pts[j - 1]; g.quadraticCurveTo(px + dx, py + dx, (px + X) / 2 + dx, (py + Y) / 2 + dx); } }); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } }
  g.restore(); const seam = () => { g.beginPath(); g.moveTo(-s * .05, -H * 1.02); g.bezierCurveTo(s * .07, -H * .7, -s * .08, -H * .35, s * .03, s * .14); }; seam(); g.strokeStyle = '#4c2a12'; g.lineWidth = s * .13; g.stroke(); seam(); g.strokeStyle = '#d6a267'; g.lineWidth = s * .075; g.stroke();
}
/** Кукольная крестовина: длинная планка и поперечина, нуль в середине. @param {G} g @param {number} s полудлина @param {number} lean */
export function crossbar(g, s, lean) {
  const bar = (/** @type {number} */ L, /** @type {number} */ b) => { g.beginPath(); g.roundRect(-L, -b, L * 2, b * 2, b * .6); const l = g.createLinearGradient(0, -b, 0, b); l.addColorStop(0, '#f0c98b'); l.addColorStop(1, '#8c5a30'); ink(g, l, 1.8, '#2c170b'); g.strokeStyle = 'rgba(80, 44, 18, .5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-L * .8, -b * .1); g.quadraticCurveTo(0, b * .4, L * .8, -b * .2); g.stroke(); };
  at(g, 0, 0, 1.15 + lean * .3, 1, 1, () => bar(s * .26, s * .034)); bar(s, s * .042);
  g.beginPath(); g.arc(0, 0, s * .055, 0, TAU); ink(g, '#ffe7a6', 1.6, '#5b3a14');
}
/** Кокон вокруг плитки: сколько витков намотано. Нуль в середине. @param {G} g @param {number} w @param {number} h @param {number} n доля намотанного 0…1 @param {(a: number) => number} bump насколько выпирает край под углом a */
export function cocoon(g, w, h, n, bump) {
  if (n <= 0) return;
  const rx = w / 2 + 9, ry = h / 2 + 11, edge = (/** @type {number} */ a, /** @type {number} */ z = 1) => /** @type {P} */ ([Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** .62 * (rx + bump(a)) * z, Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** .8 * (ry + bump(a)) * z]);
  g.save(); const x1 = mix(-rx - 26, rx + 26, n); g.beginPath(); g.moveTo(-rx - 90, -ry - 60); for (let i = 0; i <= 14; i++) g.lineTo(x1 + (i % 2 ? 6 : -3) * (.5 + hash(i)) + (i / 7 - 1) * 12, mix(-ry - 60, ry + 60, i / 14)); g.lineTo(-rx - 90, ry + 60); g.closePath(); g.clip();
  poly(g, run(40, (u) => edge(u * TAU)), true); const l = g.createLinearGradient(0, -ry, 0, ry); l.addColorStop(0, '#ffffff'); l.addColorStop(.45, '#e2dccd'); l.addColorStop(1, '#94897a'); ink(g, l, 2, '#38301f'); g.clip();
  // нити идут наискось в две стороны
  g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = mix(-rx * 1.25, rx * 1.25, i / 25), s = i % 2 ? 26 : -26, y = (hash(i) - .5) * 6; g.beginPath(); g.moveTo(x - s, -ry - 8); g.quadraticCurveTo(x + (hash(i + 7) - .5) * 24, y, x + s, ry + 8); g.strokeStyle = i % 3 ? 'rgba(255, 255, 255, .85)' : 'rgba(120, 108, 88, .55)'; g.lineWidth = i % 3 ? 2 : 1.3; g.stroke(); }
  g.restore();
}
const FROG = { hi: '#d5f28a', mid: '#79bd3c', low: '#3f7a2a', edge: '#15290f' };
/** Лягушка из плитки: лапы позади. fold 1 — сидит, 0 — вытянулась в прыжке. @param {G} g @param {number} w @param {number} h @param {number} k @param {number} q @param {number} fold */
export function frogBack(g, w, h, k, q, fold) {
  if (q <= .02) return;
  for (const m of [-1, 1]) { const hip = /** @type {P} */ ([m * w * .4, h * .18]), knee = /** @type {P} */ ([m * (w * .5 + mix(8, 15, fold) * k * q), h * mix(.5, -.2, fold)]), foot = /** @type {P} */ ([m * (w * .46 + mix(2, 9, fold) * k), h / 2 + mix(26, 8, fold) * k * q]);
    line(g, [hip, knee, foot], [[15 * k * q, FROG.edge], [11.5 * k * q, FROG.mid]]); line(g, [knee, foot], [[4 * k * q, FROG.hi]]); for (const a of [-.55, 0, .55]) { const T = /** @type {P} */ ([foot[0] + Math.sin(a + m * .3) * 11 * k * q, foot[1] + Math.cos(a) * 8 * k * q]); line(g, [foot, T], [[5 * k * q, FROG.edge], [2.8 * k * q, FROG.hi]]); g.beginPath(); g.arc(T[0], T[1], 2.7 * k * q, 0, TAU); ink(g, FROG.hi, 1, FROG.edge); } }
  hide(g, w, h, 7 * k * q, FROG, 0, true);
}
/** Глаза и рот лягушки. puff — раздула горло 0…1. @param {G} g @param {number} w @param {number} h @param {number} k @param {number} q @param {number} puff @param {number} blink */
export function frogFront(g, w, h, k, q, puff, blink) {
  if (q <= .02) return;
  if (puff > .02) { g.beginPath(); g.ellipse(0, h / 2 + 2 * k, w * .26 * (.7 + .3 * puff), 17 * k * puff, 0, 0, Math.PI); g.closePath(); ink(g, '#f3f6c4', 1.7, FROG.edge); }
  g.beginPath(); g.moveTo(-w * .34, h * .36); g.quadraticCurveTo(0, h * .62, w * .34, h * .36); g.strokeStyle = FROG.edge; g.lineWidth = 4.4; g.lineCap = 'round'; g.stroke(); g.strokeStyle = FROG.hi; g.lineWidth = 1.8; g.stroke();
  for (const m of [-1, 1]) { at(g, m * w * .27, -h / 2 - 4 * k, 0, q, q, () => { g.beginPath(); g.arc(0, 0, 13 * k, 0, TAU); ink(g, FROG.mid, 1.8, FROG.edge); g.beginPath(); g.ellipse(0, -1 * k, 9 * k, 9 * k * (1 - .92 * blink), 0, 0, TAU); ink(g, '#ffe98c', 1.2, FROG.edge); g.beginPath(); g.ellipse(0, -1 * k, 6.4 * k, 2.6 * k * (1 - blink), 0, 0, TAU); g.fillStyle = FROG.edge; g.fill(); }); g.beginPath(); g.ellipse(m * w * .08, h * .3, 1.6 * k, 1.2 * k, 0, 0, TAU); g.fillStyle = FROG.edge; g.fill(); }
}

// ── КОСТИ НА ПРОСВЕТ ──

/** Снимок плитки насквозь: тёмно-зелёная плоть и светлый скелет, лежащий на боку. Возвращает холст. @param {number} w @param {number} h @param {number} seed */
export function xray(w, h, seed) {
  const c = document.createElement('canvas'), z = 2; c.width = Math.ceil(w * z); c.height = Math.ceil(h * z); const g = /** @type {G} */ (c.getContext('2d')); g.scale(z, z);
  g.beginPath(); g.roundRect(0, 0, w, h, 9); const l = g.createRadialGradient(w * .5, h * .5, 4, w * .5, h * .5, w * .6); l.addColorStop(0, 'rgba(58, 92, 22, .97)'); l.addColorStop(1, 'rgba(20, 36, 12, .97)'); g.fillStyle = l; g.fill(); g.strokeStyle = '#c6e866'; g.lineWidth = 1.6; g.stroke();
  const f = hash(seed) > .5 ? 1 : -1, y = h * .5, B = ['rgba(20, 34, 8, .8)', '#e9ffb0'], bone = (/** @type {P[]} */ p, /** @type {number} */ d) => { line(g, p, [[d + 2, B[0]], [d, B[1]]]); };
  at(g, w / 2, 0, 0, f, 1, () => {
    const L = w / 2, s = h * .31;
    const spine = run(16, (u) => [mix(-L * .5, L * .8, u), y + Math.sin(u * 5 + seed) * h * .05]); for (const [i, [X, Y]] of spine.entries()) { g.beginPath(); g.roundRect(X - 2, Y - 2.8, 4, 5.6, 1.4); g.fillStyle = B[1]; g.globalAlpha = i > 13 ? .7 : 1; g.fill(); } g.globalAlpha = 1;
    for (let i = 0; i < 6; i++) { const X = mix(-L * .32, L * .24, i / 5), H = h * (.36 - .035 * Math.abs(i - 2)); for (const m of [-1, 1]) bone(run(7, (u) => [X + Math.sin(u * 1.7) * 7, y + m * H * Math.sin(u * 1.5)]), 2.3); }
    g.beginPath(); g.ellipse(L * .42, y, h * .15, h * .24, .3, 0, TAU); g.strokeStyle = B[1]; g.lineWidth = 3; g.stroke();
    for (const m of [-1, 1]) { bone([[L * .46, y + m * h * .16], [L * .66, y + m * h * .31], [L * .88, y + m * h * .24]], 2.8); bone([[-L * .38, y + m * h * .12], [-L * .2, y + m * h * .4], [-L * .02, y + m * h * .36]], 2.4); }
    // череп
    g.beginPath(); g.ellipse(-L * .68, y - h * .03, s * .95, s, 0, 0, TAU); g.fillStyle = B[1]; g.fill(); g.beginPath(); g.roundRect(-L * .68 - s * .5, y + s * .55, s, s * .56, 2); g.fill(); g.fillStyle = '#20340c'; for (const m of [-1, 1]) { g.beginPath(); g.ellipse(-L * .68 + m * s * .38, y - s * .02, s * .25, s * .3, 0, 0, TAU); g.fill(); } g.beginPath(); g.moveTo(-L * .68, y + s * .26); g.lineTo(-L * .68 - s * .11, y + s * .5); g.lineTo(-L * .68 + s * .11, y + s * .5); g.closePath(); g.fill(); g.lineWidth = 1; g.strokeStyle = '#20340c'; for (const i of [-.25, 0, .25]) { g.beginPath(); g.moveTo(-L * .68 + i * s, y + s * .72); g.lineTo(-L * .68 + i * s, y + s * 1.1); g.stroke(); }
  });
  return c;
}

// ── КЛУБОК, ОАЗИС, КЛЮЧ ──

/** Клубок шерсти: a — на сколько прокатился. @param {G} g @param {number} r @param {number} a */
export function clew(g, r, a) {
  g.save(); g.rotate(a); g.beginPath(); g.arc(0, 0, r, 0, TAU); const l = g.createRadialGradient(-r * .3, -r * .4, r * .1, 0, 0, r); l.addColorStop(0, '#ff9b84'); l.addColorStop(.6, '#d63a3a'); l.addColorStop(1, '#7d1626'); ink(g, l, 1.8, '#380811'); g.clip(); g.lineCap = 'round';
  for (const [b, n] of [[.3, 5], [1.7, 4], [2.7, 4]]) { g.save(); g.rotate(b); for (let i = 0; i < n; i++) { const y = mix(-.62, .62, i / (n - 1)) * r; g.beginPath(); g.moveTo(-r, y); g.quadraticCurveTo(0, y + r * .5, r, y); g.strokeStyle = i % 2 ? 'rgba(255, 190, 170, .8)' : 'rgba(110, 14, 30, .75)'; g.lineWidth = r * .1; g.stroke(); } g.restore(); }
  g.restore();
}
/** Кто прятался: уши, глаза, лапки на крае; низ в нуле, up — насколько высунулся. @param {G} g @param {number} s @param {number} up @param {number} blink @param {number} look */
export function lurker(g, s, up, blink, look) {
  if (up <= .02) return; const c = { hi: '#ffd9a0', mid: '#c98246', low: '#7c4626', edge: '#26130a' };
  g.save(); g.translate(0, s * (1 - up) * 1.5); for (const m of [-1, 1]) at(g, m * s * .55, -s * .95, m * .35, 1, 1, () => { g.beginPath(); g.moveTo(-s * .3, s * .2); g.quadraticCurveTo(-s * .3, -s * .9, 0, -s * 1.1); g.quadraticCurveTo(s * .3, -s * .9, s * .3, s * .2); g.closePath(); ink(g, c.mid, 1.6, c.edge); g.beginPath(); g.ellipse(0, -s * .3, s * .13, s * .45, 0, 0, TAU); g.fillStyle = '#ffb3a0'; g.fill(); });
  shag(g, run(11, (u) => [Math.cos(Math.PI * (1 + u)) * s, -Math.sin(u * Math.PI) * s * 1.15]), s * .16, 0); const l = g.createLinearGradient(0, -s * 1.2, 0, 0); l.addColorStop(0, c.hi); l.addColorStop(1, c.mid); ink(g, l, 1.7, c.edge);
  for (const m of [-1, 1]) { g.beginPath(); g.ellipse(m * s * .36, -s * .55, s * .27, s * .3 * (1 - .9 * blink), 0, 0, TAU); ink(g, '#fff', 1.2, c.edge); if (blink < .5) { g.beginPath(); g.arc(m * s * .36 + look * s * .1, -s * .52, s * .14, 0, TAU); g.fillStyle = c.edge; g.fill(); } }
  g.beginPath(); g.ellipse(0, -s * .22, s * .12, s * .08, 0, 0, TAU); g.fillStyle = c.edge; g.fill(); g.restore();
  for (const m of [-1, 1]) { g.beginPath(); g.roundRect(m * s * .78 - s * .2, -s * .24 * up, s * .4, s * .42 * up, s * .18); ink(g, c.hi, 1.4, c.edge); }
}
/** Пальма: корень в нуле, H рост. @param {G} g @param {number} H @param {number} lean @param {number} t */
export function palm(g, H, lean, t) {
  const tr = run(10, (u) => [lean * H * .42 * u * u, -H * u]), [x, y] = tr[10]; ribbon(g, tr, (u) => H * mix(.062, .036, u)); ink(g, '#b07c48', 1.6, '#3b2212');
  for (let i = 1; i < 10; i++) { const [X, Y] = tr[i]; g.beginPath(); g.moveTo(X - H * .05, Y); g.quadraticCurveTo(X, Y + H * .022, X + H * .05, Y); g.strokeStyle = 'rgba(70, 38, 16, .7)'; g.lineWidth = 1.3; g.stroke(); }
  for (const [i, a] of [-2.75, -2.2, -1.75, -1.3, -.85, -.35, .1].entries()) { const L = H * (.52 + .08 * hash(i)), s = Math.sin(t / 260 + i) * .05, tip = /** @type {P} */ ([x + Math.cos(a + s) * L, y + Math.sin(a + s) * L * .62 + L * .34]), m = /** @type {P} */ ([x + Math.cos(a) * L * .55, y + Math.sin(a) * L * .72 - L * .06]), rib = run(9, (u) => bow([x, y], m, tip, u)); ribbon(g, rib, (u) => H * .072 * Math.sin(Math.min(1, u * 1.06 + .08) * Math.PI) ** .6); ink(g, i % 2 ? '#5fae4c' : '#3f8c43', 1.2, '#12301a'); line(g, rib, [[1.2, 'rgba(206, 240, 150, .7)']]); }
  for (const d of [-1, 1]) { g.beginPath(); g.arc(x + d * H * .045, y + H * .05, H * .04, 0, TAU); ink(g, '#8a5630', 1.2, '#2c170b'); }
}
/** Оазис на песке, картинка целиком w на h: дюны, озеро, пальмы, верблюд. @param {number} w @param {number} h @param {number} k */
export function oasis(w, h, k) {
  const c = document.createElement('canvas'), z = 1.5; c.width = Math.ceil(w * z); c.height = Math.ceil(h * z); const g = /** @type {G} */ (c.getContext('2d')); g.scale(z, z);
  const sky = g.createLinearGradient(0, 0, 0, h * .4); sky.addColorStop(0, 'rgba(255, 214, 150, .0)'); sky.addColorStop(.35, 'rgba(255, 206, 140, .75)'); sky.addColorStop(1, '#ffe2ac'); g.fillStyle = sky; g.fillRect(0, 0, w, h * .45);
  for (const [i, y] of [.3, .42, .56, .74].entries()) { g.beginPath(); g.moveTo(0, h); const n = Math.max(2, Math.round(w / (230 * k))); for (let j = 0; j <= n * 12; j++) { const u = j / (n * 12), s = ((u * n + i * .37) % 1); g.lineTo(u * w, h * y - (s < .7 ? Math.sin(s / .7 * Math.PI / 2) : Math.cos((s - .7) / .3 * Math.PI / 2)) * h * .085); } g.lineTo(w, h); g.closePath(); const l = g.createLinearGradient(0, h * (y - .1), 0, h * (y + .22)); l.addColorStop(0, ['#ffdc9c', '#fbcf84', '#f2bd6a', '#e8aa57'][i]); l.addColorStop(.5, ['#cf8f4c', '#c47c3e', '#b36a34', '#a05b2c'][i]); l.addColorStop(1, ['#b0713a', '#a7652f', '#985626', '#8a4b20'][i]); g.fillStyle = l; g.fill(); g.strokeStyle = 'rgba(255, 240, 200, .8)'; g.lineWidth = 1.6; g.stroke(); }
  // озёра: на широком листе их больше, а не крупнее
  const n = Math.max(1, Math.round(w / (430 * k)));
  for (let j = 0; j < n; j++) { const X = w * (j + .5) / n + (j % 2 ? 20 : -10) * k, Y = h * (.66 + .05 * (j % 2)), R = Math.min(w / n * .42, 170 * k); g.beginPath(); g.ellipse(X, Y, R * 1.1, R * .33, 0, 0, TAU); g.fillStyle = '#7fae4c'; g.fill(); g.beginPath(); g.ellipse(X, Y, R, R * .28, 0, 0, TAU); const l = g.createLinearGradient(0, Y - R * .28, 0, Y + R * .28); l.addColorStop(0, '#d8fbff'); l.addColorStop(.4, '#5fc6dc'); l.addColorStop(1, '#1f7da6'); ink(g, l, 2, '#22586a'); g.strokeStyle = 'rgba(255, 255, 255, .8)'; g.lineWidth = 1.6; for (const [a, b, q] of [[-.5, -.1, -.3], [.1, .55, .1], [-.3, .2, .5]]) { g.beginPath(); g.moveTo(X + a * R, Y + q * R * .24); g.lineTo(X + b * R, Y + q * R * .24); g.stroke(); }
    for (const [q, H, le] of [[-.92, 150, .5], [-.7, 108, -.55], [.86, 164, -.5], [1.04, 116, .6]]) at(g, X + q * R, Y + R * .06, 0, 1, 1, () => palm(g, H * k, le, j * 900)); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; line(g, [[X + Math.cos(a) * R * 1.05, Y + Math.sin(a) * R * .31], [X + Math.cos(a) * R * 1.05 + (hash(i) - .5) * 8, Y + Math.sin(a) * R * .31 - (8 + 9 * hash(i + 3)) * k]], [[2.4, '#3f8c43']]); } }
  return c;
}
/** Сломанный ключ портала из старого золота, бородка справа; whole — отломан ли конец. @param {G} g @param {number} s @param {boolean} [bow1] только ручка @param {boolean} [bit] только бородка */
export function gateKey(g, s, bow1 = true, bit = true) {
  const c = '#4a2c08', gold = '#ffd873';
  if (bow1) { line(g, [[-s * .5, 0], [s * .12, 0]], [[s * .2, c], [s * .12, gold]]); g.beginPath(); g.arc(-s * .72, 0, s * .27, 0, TAU); g.strokeStyle = c; g.lineWidth = s * .2; g.stroke(); g.strokeStyle = gold; g.lineWidth = s * .12; g.stroke(); g.beginPath(); g.arc(-s * .72, 0, s * .09, 0, TAU); ink(g, '#8fe0ff', 1.2, c); }
  if (bit) { line(g, [[s * .12, 0], [s * .92, 0]], [[s * .2, c], [s * .12, gold]]); for (const [x, L] of [[.52, .26], [.7, .18], [.88, .28]]) line(g, [[s * x, 0], [s * x, s * L]], [[s * .17, c], [s * .1, gold]]); }
}
/** Портал: рваный овал, внутри чужое небо завивается. open 0…1. @param {G} g @param {number} rx @param {number} ry @param {number} open @param {number} t */
export function portal(g, rx, ry, open, t) {
  if (open <= .02) return; const X = rx * open, ring = (/** @type {number} */ z) => { g.beginPath(); for (let i = 0; i <= 44; i++) { const a = i / 44 * TAU, q = 1 + .05 * Math.sin(a * 5 + t / 90) + .035 * Math.sin(a * 11 - t / 60); g.lineTo(Math.cos(a) * X * z * q, Math.sin(a) * ry * z * q); } g.closePath(); };
  ring(1); const l = g.createRadialGradient(0, 0, 2, 0, 0, ry); l.addColorStop(0, '#fff2d8'); l.addColorStop(.18, '#ff9c5a'); l.addColorStop(.55, '#a3286a'); l.addColorStop(1, '#2c0f4a'); g.fillStyle = l; g.fill(); g.save(); ring(1); g.clip();
  g.lineCap = 'round'; for (let j = 0; j < 4; j++) { g.beginPath(); for (let i = 0; i <= 22; i++) { const u = i / 22, a = j * TAU / 4 + u * 3.6 + t / 260; g.lineTo(Math.cos(a) * X * u * 1.05, Math.sin(a) * ry * u * 1.05); } g.strokeStyle = 'rgba(255, 196, 132, .6)'; g.lineWidth = 5; g.stroke(); g.strokeStyle = 'rgba(255, 244, 220, .75)'; g.lineWidth = 1.6; g.stroke(); }
  g.restore(); for (const [lw, c] of /** @type {[number, string][]} */ ([[9, 'rgba(255, 130, 70, .4)'], [4, '#ff9c5a'], [1.6, '#fff4dc']])) { ring(1); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); }
}
/** Шар из ветра: полосы обегают его кругом. Рисуют в два слоя: back дальняя половина с телом шара, потом ближняя. a поворот, w толщина полос, q сила. @param {G} g @param {number} x @param {number} y @param {number} r @param {number} a @param {boolean} back @param {number} w @param {number} [q] */
export function gale(g, x, y, r, a, back, w, q = 1) {
  g.save(); g.globalAlpha *= q;
  if (back) { const l = g.createRadialGradient(x - r * .3, y - r * .4, r * .1, x, y, r); l.addColorStop(0, 'rgba(210, 226, 248, .55)'); l.addColorStop(.7, 'rgba(112, 138, 188, .6)'); l.addColorStop(1, 'rgba(66, 84, 132, .8)'); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = l; g.fill(); }
  for (let j = 0; j < 9; j++) { const u = (j + .5) / 9 * 2 - 1, Y = y + u * r * .92, w0 = Math.sqrt(1 - (u * .92) ** 2) * r, a0 = a * 1.5 + j * 2.1, tilt = .2 * r * Math.cos(u * 1.4), pts = run(16, (v) => { const b = a0 + v * 2.4; return [x + Math.cos(b) * w0, Y + Math.sin(b) * tilt + Math.sin(v * 6 + j) * 1.5]; }).filter(([, yy]) => (yy < Y) === back); if (pts.length > 2) gust(g, pts, (back ? 6 : 8) * w, (back ? .7 : .95) * q); }
  if (!back) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.strokeStyle = 'rgba(232, 242, 255, .8)'; g.lineWidth = 2 * w; g.stroke(); }
  g.restore();
}
export { at, clamp, DARK, hash, ink, line, part, poly, TAU };
