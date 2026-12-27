// РИСУНКИ ДЛЯ ЗАКЛИНАНИЙ 3 КРУГА, ПЕРВАЯ ПОЛОВИНА (spells3a.js и рядом): петли чар, чужой круг, стрелы, кладка, самоцвет, фея, кошка…
// Каждый рисует одну вещь в своих осях и ничего не знает о плитках. Общие приёмы: druid-draw.js.

import { clamp, mix, part } from '../kit.js';
import { limb } from '../../roll-fx/draw.js';
import { at, DARK, hash, ink, poly, TAU } from './druid-draw.js';
import { line } from './spells2a-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */

/** Петля вязания: галочка из двух дужек, нуль посередине. @param {G} g @param {number} a полуширина @param {number} b полувысота @param {string[]} c край, нить, свет */
export function stitch(g, a, b, c) {
  for (const [lw, col] of /** @type {[number, string][]} */ ([[b * 1.15, c[0]], [b * .74, c[1]], [b * .22, c[2]]])) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(-a, -b); g.quadraticCurveTo(-a * .5, b * .2, 0, b); g.quadraticCurveTo(a * .5, b * .2, a, -b); g.stroke(); }
}

/** Чужой чародейский круг: кольца, знаки между ними, звезда. q — докуда начерчен. @param {G} g @param {number} r @param {number} q @param {number} t @param {string[]} c ореол, линия, жила */
export function spellRing(g, r, q, t, c) {
  g.lineCap = g.lineJoin = 'round';
  /** @param {number} w @param {() => void} f */
  const ln = (w, f) => { for (const [k, col] of /** @type {[number, string][]} */ ([[3.4, c[0]], [1.5, c[1]], [.6, c[2]]])) { g.strokeStyle = col; g.lineWidth = w * k; f(); g.stroke(); } }, end = -Math.PI / 2 + TAU * Math.min(1, q * 1.5);
  ln(1.7, () => { g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, end); }); ln(1.2, () => { g.beginPath(); g.arc(0, 0, r * .72, end + .4, -Math.PI / 2 + .4, true); });
  const n = 9; for (let i = 0; i < n; i++) if (q * 1.4 > (i + 1) / n) at(g, 0, 0, i / n * TAU + t / 2600, 1, 1, () => { const z = r * .085, k = i % 4; ln(1, () => { g.beginPath(); g.moveTo(-z, -r * .86 - z); if (k === 0) { g.lineTo(z, -r * .86 + z); g.moveTo(z, -r * .86 - z); g.lineTo(-z, -r * .86 + z); } else if (k === 1) { g.lineTo(-z, -r * .86 + z); g.lineTo(z, -r * .86); g.closePath(); } else if (k === 2) { g.lineTo(z, -r * .86 - z); g.lineTo(0, -r * .86 + z * 1.2); g.closePath(); } else { g.lineTo(z, -r * .86); g.lineTo(-z, -r * .86 + z); } }); });
  const s = clamp(q * 1.5 - .45); if (s > 0) { const pts = Array.from({ length: 8 }, (_, i) => { const a = i * 3 / 7 * TAU - Math.PI / 2 - t / 1700; return /** @type {P} */ ([Math.cos(a) * r * .7, Math.sin(a) * r * .7]); }), L = s * 7; ln(1.1, () => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < 8; i++) { const f = clamp(L - i + 1); if (f <= 0) break; g.lineTo(mix(pts[i - 1][0], pts[i][0], f), mix(pts[i - 1][1], pts[i][1], f)); } }); }
}

/** Злой взгляд и оскал на чужой плитке; ширина s, open 0…1, lx — куда смотрят. @param {G} g @param {number} s @param {number} open @param {number} lx @param {number} ly @param {number} jaw */
export function snarl(g, s, open, lx, ly, jaw) {
  if (open <= .03) return;
  for (const e of [-1, 1]) at(g, e * s * .27, -s * .07, e * .3, e, open, () => {
    g.beginPath(); g.moveTo(-s * .19, -s * .07); g.quadraticCurveTo(0, -s * .06, s * .2, -s * .09); g.quadraticCurveTo(s * .12, s * .12, -s * .06, s * .09); g.closePath(); ink(g, '#ffd23c', 2.4, '#2a060a');
    g.save(); g.clip(); g.fillStyle = '#c21c16'; g.beginPath(); g.arc(s * .02 + e * lx * s * .08, ly * s * .04, s * .072, 0, TAU); g.fill(); g.fillStyle = '#1b0406'; g.beginPath(); g.ellipse(s * .02 + e * lx * s * .08, ly * s * .04, s * .022, s * .06, 0, 0, TAU); g.fill(); g.restore();
    g.beginPath(); g.moveTo(-s * .24, -s * .03); g.quadraticCurveTo(-s * .02, -s * .1, s * .24, -s * .2); g.quadraticCurveTo(s * .02, -s * .19, -s * .24, -s * .03); g.closePath(); ink(g, '#5c0d12', 1.4, '#2a060a');
  });
  const h = s * .1 * (.5 + jaw) * open, n = 9; g.beginPath(); g.moveTo(-s * .32, s * .13); g.quadraticCurveTo(0, s * .19, s * .32, s * .13); g.quadraticCurveTo(0, s * .19 + h * 2.6, -s * .32, s * .13); g.closePath(); ink(g, '#3a070c', 1.8, '#2a060a');
  g.save(); g.clip(); g.fillStyle = '#fff1d6'; for (let i = 0; i < n; i++) { const x = mix(-s * .29, s * .29, i / (n - 1)), y = s * .19 - (x / s) ** 2 * s * .5; g.beginPath(); g.moveTo(x - s * .034, y - s * .035); g.lineTo(x + s * .034, y - s * .035); g.lineTo(x, y + h * .85); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x, y + h * 1.5); g.lineTo(x + s * .036, y + h * .6); g.lineTo(x + s * .07, y + h * 1.5); g.closePath(); g.fill(); } g.restore();
}

/** Тень кошмара: рогатая, сутулая, руки с когтями вперёд. Растёт из нуля вдоль −y, h — рост; reach — руки вперёд, jaw — пасть, t качает. @param {G} g @param {number} h @param {number} reach @param {number} jaw @param {number} t @param {string} c @param {string} glow */
export function nightmare(g, h, reach, jaw, t, c, glow) {
  const sw = Math.sin(t / 130) * .03, X = (/** @type {number} */ v) => v * h, hx = X(sw * 1.4), hy = -h * .8;
  g.fillStyle = c; g.beginPath(); g.moveTo(-X(.09), 0); g.bezierCurveTo(-X(.16), -h * .2, -X(.4), -h * .36, -X(.34), -h * .62); g.quadraticCurveTo(-X(.24), -h * .76, hx - X(.1), -h * .72); g.lineTo(hx + X(.1), -h * .72); g.quadraticCurveTo(X(.24), -h * .76, X(.34), -h * .62); g.bezierCurveTo(X(.4), -h * .36, X(.16), -h * .2, X(.09), 0); g.closePath(); g.fill();
  // рваный низ плаща стекает по листу
  for (let i = 0; i < 6; i++) { const u = i / 5 * 2 - 1; g.beginPath(); g.moveTo(X(u * .24 - .05), -h * .24); g.quadraticCurveTo(X(u * .3), -h * .08, X(u * .34) + Math.sin(t / 90 + i) * h * .02, h * .02 * (i % 2)); g.quadraticCurveTo(X(u * .26), -h * .1, X(u * .24 + .06), -h * .26); g.fill(); }
  for (const e of [-1, 1]) {
    // рука: плечо, локоть, кисть, пять когтей
    const S = [e * X(.29), -h * .6], E = [e * X(mix(.44, .56, reach)), -h * mix(.42, .7, reach)], W = [e * X(mix(.36, .5, reach)) + Math.sin(t / 70 + e) * h * .012, -h * mix(.24, .96, reach)];
    line(g, /** @type {P[]} */ ([S, E, W]), [[h * .085, c]]);
    for (let i = 0; i < 5; i++) { const a = mix(1.2, -1.57, reach) * 1 + (i - 2) * .32 - (reach < .5 ? 0 : e * .1), L = h * (.17 + .03 * (i % 2)); at(g, W[0], W[1], a, 1, 1, () => { g.beginPath(); g.moveTo(0, -h * .022); g.quadraticCurveTo(L * .5, -h * .05, L, 0); g.quadraticCurveTo(L * .5, h * .012, 0, h * .022); g.closePath(); g.fill(); }); }
    // рога
    g.beginPath(); g.moveTo(hx + e * X(.05), hy - h * .06); g.bezierCurveTo(hx + e * X(.2), hy - h * .1, hx + e * X(.24), hy - h * .2, hx + e * X(.14), hy - h * .3); g.bezierCurveTo(hx + e * X(.17), hy - h * .18, hx + e * X(.12), hy - h * .06, hx + e * X(.1), hy); g.closePath(); g.fill();
  }
  g.beginPath(); g.moveTo(hx - X(.13), hy - h * .04); g.quadraticCurveTo(hx, hy - h * .17, hx + X(.13), hy - h * .04); g.quadraticCurveTo(hx + X(.12), hy + h * .1, hx, hy + h * .17); g.quadraticCurveTo(hx - X(.12), hy + h * .1, hx - X(.13), hy - h * .04); g.closePath(); g.fill();
  g.fillStyle = glow; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(hx + e * X(.022), hy + h * .02); g.lineTo(hx + e * X(.1), hy - h * .035); g.quadraticCurveTo(hx + e * X(.085), hy + h * .03, hx + e * X(.022), hy + h * .02); g.fill(); }
  const J = h * .07 * jaw; g.beginPath(); g.moveTo(hx - X(.075), hy + h * .06); for (let i = 0; i <= 8; i++) g.lineTo(hx + X(mix(-.075, .075, i / 8)), hy + h * .06 + (i % 2 ? h * .018 : 0)); for (let i = 8; i >= 0; i--) g.lineTo(hx + X(mix(-.06, .06, i / 8)), hy + h * .06 + J * (1 - ((i - 4) / 5) ** 2) - (i % 2 ? h * .02 * jaw : 0)); g.closePath(); g.fill();
}

/** Меч падает: остриё вправо. @param {G} g @param {number} L */
export function blade(g, L) { const b = L * .075; poly(g, [[-L * .3, -b], [L * .5, -b * .8], [L * .66, 0], [L * .5, b * .8], [-L * .3, b]], true); ink(g, '#e8eef8', 1.3); poly(g, [[-L * .3, 0], [L * .66, 0], [L * .5, b * .8], [-L * .3, b]], true); g.fillStyle = '#8b98b0'; g.fill(); g.beginPath(); g.roundRect(-L * .37, -b * 2.6, L * .08, b * 5.2, 2); ink(g, '#c79a4e', 1.1); g.beginPath(); g.roundRect(-L * .6, -b * .7, L * .24, b * 1.4, 2); ink(g, '#6b3a2c', 1); }
/** Круглый щит. @param {G} g @param {number} r */
export function buckler(g, r) { g.beginPath(); g.arc(0, 0, r, 0, TAU); ink(g, '#8a5a34', 1.6); g.beginPath(); g.arc(0, 0, r * .82, 0, TAU); g.strokeStyle = '#d7b06a'; g.lineWidth = r * .14; g.stroke(); for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * r * .4, -r * .68); g.lineTo(i * r * .4, r * .68); g.strokeStyle = 'rgba(40, 22, 12, .6)'; g.lineWidth = 1; g.stroke(); } g.beginPath(); g.arc(0, 0, r * .26, 0, TAU); ink(g, '#d9dfe8', 1.2); }
/** Факел: низ в нуле. @param {G} g @param {number} L */
export function torch(g, L) { g.beginPath(); g.roundRect(-L * .05, -L * .7, L * .1, L * .7, 2); ink(g, '#7a5230', 1.1); g.beginPath(); g.roundRect(-L * .09, -L * .84, L * .18, L * .2, 3); ink(g, '#3c2c28', 1.1); }

/** Стрела остриём вверх: пятка в нуле, L — длина. hot 0…1 — наконечник накалился. @param {G} g @param {number} L @param {number} hot */
export function arrowUp(g, L, hot) {
  const b = L * .035; g.beginPath(); g.rect(-b * .55, -L * .9, b * 1.1, L * .9); ink(g, '#e2c48c', 1);
  g.beginPath(); g.moveTo(0, -L); g.lineTo(b * 2.1, -L * .85); g.lineTo(0, -L * .88); g.lineTo(-b * 2.1, -L * .85); g.closePath(); ink(g, hot > .5 ? '#ffe0a0' : '#c9d3e2', 1);
  for (const e of [-1, 1]) { g.beginPath(); g.moveTo(e * b * .5, -L * .24); g.lineTo(e * b * 2.6, -L * .16); g.lineTo(e * b * 2.6, -L * .01); g.lineTo(e * b * .5, -L * .06); g.closePath(); ink(g, e < 0 ? '#d9563c' : '#a93426', .9); }
}

/** Каменный блок из света: лежит серединой в нуле. @param {G} g @param {number} W @param {number} H @param {number} s зерно @param {number} lit */
export function block(g, W, H, s, lit) {
  const j = (/** @type {number} */ i) => (hash(s + i) - .5) * 1.6; poly(g, [[-W / 2 + j(1), -H / 2 + j(2)], [W / 2 + j(3), -H / 2 + j(4)], [W / 2 + j(5), H / 2 + j(6)], [-W / 2 + j(7), H / 2 + j(8)]], true);
  const l = g.createLinearGradient(0, -H / 2, 0, H / 2), c = hash(s * 3) > .5; l.addColorStop(0, c ? '#dcecff' : '#cfe0ff'); l.addColorStop(1, c ? '#7f9fe0' : '#6f8ad4'); ink(g, l, 1.5, '#26305e');
  g.strokeStyle = `rgba(255, 255, 255, ${(.55 + .45 * lit).toFixed(2)})`; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-W / 2 + 2.5, H / 2 - 3); g.lineTo(-W / 2 + 2.5, -H / 2 + 2.2); g.lineTo(W / 2 - 3, -H / 2 + 2.2); g.stroke();
  if (lit > .02) { g.globalAlpha *= lit; g.fillStyle = '#ffd2f2'; g.fillRect(-W / 2 + 1, -H / 2 + 1, W - 2, H - 2); g.globalAlpha /= lit; }
}

/** Угловатый кусок скола: многоугольник вокруг нуля. @param {number} s @param {number} r @param {number} [n] @returns {P[]} */
export const chunk = (s, r, n = 6) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + (hash(s + i) - .5) * .7, z = r * mix(.65, 1.15, hash(s + i * 3 + 7)); return /** @type {P} */ ([Math.cos(a) * z, Math.sin(a) * z]); });
export { at, DARK, hash, ink, poly, TAU, line, limb, part, clamp, mix };

/** Печать отпора: поднятая ладонь в круге. @param {G} g @param {number} r */
export function palm(g, r) {
  g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, z = r * (i % 2 ? 1 : 1.12); g.lineTo(Math.cos(a) * z, Math.sin(a) * z); } g.closePath(); const l = g.createLinearGradient(0, -r, 0, r); l.addColorStop(0, '#d6f3ff'); l.addColorStop(1, '#4f8fe0'); ink(g, l, 1.8, '#0f2348');
  g.beginPath(); g.arc(0, 0, r * .86, 0, TAU); g.strokeStyle = 'rgba(255, 255, 255, .85)'; g.lineWidth = r * .06; g.stroke();
  g.lineCap = 'round'; for (const [w, c] of /** @type {[number, string][]} */ ([[.24, '#12305f'], [.16, '#ffffff']])) { g.strokeStyle = g.fillStyle = c; g.lineWidth = r * w; for (const [x, y, X, Y] of [[-.26, 0, -.34, -.42], [-.09, -.06, -.11, -.62], [.09, -.06, .12, -.6], [.26, 0, .34, -.42], [-.24, .28, -.56, .02]]) { g.beginPath(); g.moveTo(x * r, y * r); g.lineTo(X * r, Y * r); g.stroke(); } g.beginPath(); g.ellipse(0, r * .22, r * (.27 + w * .4), r * (.29 + w * .4), 0, 0, TAU); g.fill(); }
}
/** Крыша башни с флажком: низ в нуле. @param {G} g @param {number} W @param {number} H @param {number} t @param {number} lit */
export function turret(g, W, H, t, lit) {
  const f = H * .5, wave = (/** @type {number} */ u) => Math.sin(t / 90 + u * 4) * f * .14 * u;
  g.strokeStyle = '#26305e'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -H); g.lineTo(0, -H - f * 1.3); g.stroke();
  g.beginPath(); g.moveTo(0, -H - f * 1.3); g.quadraticCurveTo(f * .6, -H - f * 1.3 + wave(.6), f * 1.25, -H - f * .9 + wave(1)); g.quadraticCurveTo(f * .6, -H - f * .65 + wave(.6), 0, -H - f * .5); g.closePath(); ink(g, '#ff8fd6', 1.1, '#5a1c4c');
  const l = g.createLinearGradient(-W / 2, 0, W / 2, 0); l.addColorStop(0, lit > .3 ? '#ffd2f2' : '#9a8cf4'); l.addColorStop(1, '#4b3fae'); g.beginPath(); g.moveTo(-W / 2, 0); g.quadraticCurveTo(-W * .14, -H * .45, 0, -H); g.quadraticCurveTo(W * .14, -H * .45, W / 2, 0); g.quadraticCurveTo(0, H * .14, -W / 2, 0); g.closePath(); ink(g, l, 1.5, '#1c1c4a');
}

/** Кошка спит клубком: лежит на нуле, ширина 2r. breath 0…1, ear — дёрнула ухом, eye — приоткрыла глаз. @param {G} g @param {number} r @param {number} breath @param {number} ear @param {number} eye */
export function catBall(g, r, breath, ear, eye) {
  const c = '#6d64a8', d = '#4c4582', l = '#a59be0', b = 1 + .05 * breath, e = '#1b1836';
  g.beginPath(); g.ellipse(0, -r * .52 * b, r, r * .56 * b, 0, 0, TAU); const f = g.createLinearGradient(0, -r * 1.1, 0, 0); f.addColorStop(0, l); f.addColorStop(.5, c); f.addColorStop(1, d); ink(g, f, 1.6, e);
  g.strokeStyle = 'rgba(60, 52, 110, .7)'; g.lineWidth = r * .07; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-r * (.05 + i * .2), -r * (1.02 - i * .07) * b); g.quadraticCurveTo(-r * (.1 + i * .22), -r * .82 * b, -r * (.02 + i * .2), -r * .68 * b); g.stroke(); }
  // хвост обнял лапы, голова на нём
  line(g, [[-r * .92, -r * .42], [-r * .74, -r * .06], [-r * .2, r * .05], [r * .34, 0], [r * .62, -r * .12]], [[r * .32, e], [r * .24, c]]); g.beginPath(); g.arc(r * .66, -r * .14, r * .11, 0, TAU); g.fillStyle = l; g.fill();
  at(g, r * .5, -r * .42, .24, 1, 1, () => {
    for (const s of [-1, 1]) at(g, s * r * .24, -r * .22, s * .22 + (s > 0 ? ear * .5 : 0), 1, 1, () => { poly(g, [[-r * .15, r * .06], [r * .02, -r * .28], [r * .15, r * .06]], true); ink(g, c, 1.4, e); poly(g, [[-r * .06, r * .03], [r * .02, -r * .16], [r * .08, r * .03]], true); g.fillStyle = '#e6a8c4'; g.fill(); });
    g.beginPath(); g.ellipse(0, 0, r * .4, r * .32, 0, 0, TAU); ink(g, l, 1.5, e); g.strokeStyle = e; g.lineWidth = r * .045; for (const s of [-1, 1]) { g.beginPath(); if (eye > .1 && s < 0) { g.ellipse(s * r * .17, 0, r * .07, r * .075 * eye, 0, 0, TAU); g.fillStyle = '#e9ff9a'; g.fill(); } else g.arc(s * r * .17, -r * .05, r * .09, .3, Math.PI - .3); g.stroke(); }
    poly(g, [[-r * .04, r * .06], [r * .04, r * .06], [0, r * .11]], true); g.fillStyle = '#e6a8c4'; g.fill();
  });
}

/** Чужое письмо: у каждого народа свой знак. kind: 0 руны, 1 завитки, 2 точки и черты, 3 наша буква. @param {G} g @param {number} kind @param {number} i @param {number} s @param {string[]} c край, свет */
export function sign(g, kind, i, s, c) {
  g.lineCap = g.lineJoin = 'round';
  if (kind === 3) { g.font = `700 ${(s * 2).toFixed(1)}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = s * .42; g.strokeStyle = c[0]; const ch = 'ПРИВЕТДРУГ'[i % 10]; g.strokeText(ch, 0, 0); g.fillStyle = c[1]; g.fillText(ch, 0, 0); return; }
  const p = () => { g.beginPath(); const q = hash(i + kind * 9), v = Math.floor(q * 4);
    if (kind === 0) { g.moveTo(-.3, -.9); g.lineTo(-.3, .9); if (v < 2) { g.moveTo(-.3, -.5); g.lineTo(.5, -.1); g.lineTo(-.3, .3); } if (v > 0) { g.moveTo(.5, -.9); g.lineTo(.5, .9); } if (v > 1) { g.moveTo(-.3, 0); g.lineTo(.5, -.6); } }
    else if (kind === 1) { g.arc(0, -.2, .42, q * 3, q * 3 + 4.6); g.moveTo(.3, .1); g.quadraticCurveTo(.2, .95, -.55, .7); if (v % 2) { g.moveTo(-.2, -.95); g.lineTo(.25, -.85); } }
    else { for (let j = 0; j <= v % 3; j++) { g.moveTo(-.7, -.5 + j * .5); g.lineTo(.7, -.5 + j * .5); } g.moveTo(-.4 + q * .6, .75); g.lineTo(-.39 + q * .6, .75); g.moveTo(.3, -.9); g.lineTo(.31, -.9); } };
  g.save(); g.scale(s, s); for (const [w, col] of /** @type {[number, string][]} */ ([[.52, c[0]], [.24, c[1]]])) { p(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); } g.restore();
}

/** Муха: летит или сидит. @param {G} g @param {number} s @param {number} t @param {boolean} sit */
export function housefly(g, s, t, sit) {
  g.fillStyle = 'rgba(220, 232, 255, .75)'; for (const e of [-1, 1]) at(g, -s * .1, -s * .2, e * (sit ? .5 : .9 + .5 * Math.sin(t / 7)) - .2, 1, 1, () => { g.beginPath(); g.ellipse(-s * .5, 0, s * .6, s * .24, 0, 0, TAU); g.fill(); });
  g.beginPath(); g.ellipse(0, 0, s * .6, s * .38, 0, 0, TAU); ink(g, '#3d5a4c', 1); g.beginPath(); g.arc(s * .58, 0, s * .28, 0, TAU); ink(g, '#b8432f', .9);
  if (sit) { g.strokeStyle = DARK; g.lineWidth = .9; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * s * .3, s * .3); g.lineTo(i * s * .42 + Math.sin(t / 30 + i) * s * .08, s * .62); g.stroke(); } }
}
