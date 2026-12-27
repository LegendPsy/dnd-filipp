// РИСУНКИ ПОРЦИИ «ОСТАЛЬНЫЕ ЗАКЛИНАНИЯ 1 КРУГА» (сцены: spells1b.js, броски: spells1b-rolls.js). Каждая вещь рисуется вокруг нуля, без времени.

import { mix, clamp } from '../kit.js';
import { at, hash, ink, poly } from './druid-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
export const TAU = Math.PI * 2, DARK = '#17141f';

/** Плавная замкнутая фигура через точки. @param {G} g @param {number[][]} p */
export function soft(g, p) {
  const n = p.length; g.beginPath();
  for (let i = 0; i <= n; i++) { const a = p[i % n], b = p[(i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (i) g.quadraticCurveTo(a[0], a[1], mx, my); else g.moveTo(mx, my); }
  g.closePath();
}
/** Ломаная, сглаженная. @param {G} g @param {number[][]} p */
export function bend(g, p) {
  g.beginPath(); g.moveTo(p[0][0], p[0][1]);
  for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
  const z = p[p.length - 1]; g.lineTo(z[0], z[1]);
}

// ── ЕДА ──
/** Коврига, низ в нуле. s — ширина. @param {G} g @param {number} s */
export function loaf(g, s) {
  const h = s * .52, l = g.createLinearGradient(0, -h, 0, 0); l.addColorStop(0, '#e9b466'); l.addColorStop(.55, '#c07e38'); l.addColorStop(1, '#7d4a20');
  g.beginPath(); g.moveTo(-s * .46, 0); g.bezierCurveTo(-s * .62, -h * .5, -s * .42, -h, -s * .12, -h * .98); g.bezierCurveTo(s * .2, -h * 1.08, s * .56, -h * .8, s * .49, -h * .2); g.quadraticCurveTo(s * .46, 0, s * .38, 0); g.closePath(); ink(g, l, 1.6);
  g.lineCap = 'round'; for (const x of [-.24, -.02, .2]) { g.beginPath(); g.moveTo(s * x, -h * .86); g.quadraticCurveTo(s * (x + .07), -h * .66, s * (x + .05), -h * .42); g.strokeStyle = '#8a5526'; g.lineWidth = s * .055; g.stroke(); g.strokeStyle = '#ffe0a4'; g.lineWidth = s * .026; g.stroke(); }
}
/** Стакан воды, низ в нуле: murk 1 — мутная зелёная жижа, 0 — чистая; tilt — куда плеснуло. @param {G} g @param {number} h @param {number} murk @param {number} tilt */
export function glass(g, h, murk, tilt) {
  const a = h * .34, b = h * .25, y = -h * .74, c = (/** @type {number} */ u, /** @type {number} */ v) => Math.round(mix(u, v, murk)), w = mix(b, a, .74);
  g.beginPath(); g.moveTo(-w + 1.5, y - tilt * h); g.quadraticCurveTo(0, y + h * .03, w - 1.5, y + tilt * h); g.lineTo(b - 2, -h * .07); g.lineTo(-b + 2, -h * .07); g.closePath();
  const l = g.createLinearGradient(0, y, 0, 0); l.addColorStop(0, `rgb(${c(186, 150)}, ${c(236, 158)}, ${c(255, 74)})`); l.addColorStop(1, `rgb(${c(74, 74)}, ${c(170, 84)}, ${c(222, 34)})`); g.fillStyle = l; g.fill();
  g.beginPath(); g.moveTo(-a, -h); g.lineTo(-b, 0); g.lineTo(b, 0); g.lineTo(a, -h); g.fillStyle = 'rgba(220, 240, 255, .16)'; g.fill(); g.lineJoin = 'round';
  g.strokeStyle = DARK; g.lineWidth = 3.4; g.stroke(); g.strokeStyle = '#e6f3fb'; g.lineWidth = 1.5; g.stroke();
  g.beginPath(); g.ellipse(0, -h, a, h * .07, 0, 0, TAU); g.strokeStyle = '#e6f3fb'; g.lineWidth = 1.4; g.stroke(); g.beginPath(); g.moveTo(-a * .66, -h * .86); g.lineTo(-b * .72, -h * .2); g.strokeStyle = 'rgba(255, 255, 255, .8)'; g.lineWidth = 2; g.stroke();
}

// ── СТРЕЛА, ВЕТЕР, СИЛА ──
/** Терновая стрела вдоль x, остриё в L: grow 0…1 — докуда дополз терн, out(i) — насколько вылез шип i. @param {G} g @param {number} L @param {number} grow @param {(i: number) => number} up */
export function briar(g, L, grow, up) {
  g.lineCap = 'round'; for (const [w, c] of /** @type {[number, string][]} */ ([[L * .042, DARK], [L * .026, '#b08a5c']])) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.lineTo(L * .9, 0); g.stroke(); }
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(L * .02, 0); g.lineTo(-L * .05, s * L * .06); g.lineTo(L * .1, s * L * .06); g.lineTo(L * .16, 0); g.closePath(); ink(g, s < 0 ? '#d8e6a0' : '#a9c063', 1.2); }
  g.beginPath(); g.moveTo(L, 0); g.lineTo(L * .885, -L * .04); g.lineTo(L * .91, 0); g.lineTo(L * .885, L * .04); g.closePath(); ink(g, '#dfe6ef', 1.3);
  if (grow <= 0) return;
  const amp = L * .036, x = (/** @type {number} */ q) => L * (.14 + .72 * q), y = (/** @type {number} */ q, /** @type {number} */ s) => Math.sin(q * 15) * amp * s;
  for (let i = 0; i < 24; i++) { const q = (i + .5) / 24, z = q < grow ? up(i) : 0; if (z <= 0) continue; const s = i % 2 ? 1 : -1, H = L * (.075 + .035 * hash(i)) * z, X = x(q), Y = y(q, s); g.beginPath(); g.moveTo(X - L * .012, Y); g.quadraticCurveTo(X + L * .004, Y + s * H * .5, X + L * .026, Y + s * H); g.quadraticCurveTo(X + L * .02, Y + s * H * .4, X + L * .014, Y); g.closePath(); ink(g, '#f0dca0', 1); }
  for (const s of [-1, 1]) for (const [w, c] of /** @type {[number, string][]} */ ([[L * .034, '#1f2d14'], [L * .02, s < 0 ? '#7fa544' : '#5d8534']])) { g.beginPath(); for (let i = 0; i <= 40 * grow; i++) g.lineTo(x(i / 40), y(i / 40, s)); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
}
/** Серп воздуха: выпуклой стороной вдоль x. @param {G} g @param {number} r @param {number} a */
export function gale(g, r, a) {
  g.save(); g.globalAlpha *= a; g.beginPath(); g.arc(-r * .5, 0, r, -1.05, 1.05); g.arc(-r * .82, 0, r * 1.06, .92, -.92, true); g.closePath(); const l = g.createLinearGradient(-r * .1, 0, r * .52, 0); l.addColorStop(0, 'rgba(150, 226, 214, .15)'); l.addColorStop(1, 'rgba(240, 255, 250, .95)'); g.fillStyle = l; g.fill();
  g.beginPath(); g.arc(-r * .5, 0, r, -.95, .95); g.strokeStyle = '#ffffff'; g.lineWidth = 1.8; g.stroke(); g.restore();
}
/** Парашютик одуванчика, семечко внизу. @param {G} g @param {number} s */
export function fluff(g, s) {
  g.strokeStyle = 'rgba(255, 255, 255, .95)'; g.lineWidth = 1; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, s * .8); g.lineTo(0, 0); for (let i = -4; i <= 4; i++) { g.moveTo(0, 0); g.lineTo(Math.sin(i * .33) * s * .8, -Math.cos(i * .33) * s * .75); } g.stroke();
  g.beginPath(); g.ellipse(0, s * .9, s * .1, s * .24, 0, 0, TAU); g.fillStyle = '#b98d52'; g.fill();
}
/** Диск из силы, вид чуть сверху: r — радиус, load — как прогнулся. @param {G} g @param {number} r @param {number} load @param {number} t */
export function disk(g, r, load, t) {
  const h = r * .24, l = g.createRadialGradient(0, h * .3, 2, 0, 0, r); l.addColorStop(0, 'rgba(120, 104, 240, .55)'); l.addColorStop(.7, 'rgba(150, 146, 255, .5)'); l.addColorStop(1, 'rgba(232, 236, 255, .85)');
  g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, h * (1.5 + load), r, 0); g.quadraticCurveTo(0, h * (2.5 + load), -r, 0); g.closePath(); g.fillStyle = 'rgba(74, 62, 184, .75)'; g.fill(); g.strokeStyle = DARK; g.lineWidth = 1.5; g.stroke();
  g.beginPath(); g.ellipse(0, 0, r, h, 0, 0, TAU); g.fillStyle = l; g.fill(); g.strokeStyle = '#eef0ff'; g.lineWidth = 2.2; g.stroke();
  g.lineWidth = 1.3; g.strokeStyle = 'rgba(236, 238, 255, .7)'; for (const z of [.72, .42]) { g.beginPath(); g.ellipse(0, h * .1 * load, r * z, h * z, 0, t / 420 * (z > .5 ? 1 : -1), t / 420 * (z > .5 ? 1 : -1) + 4.9); g.stroke(); }
}
/** Дротик силы вдоль x: остриё в нуле. @param {G} g @param {number} s @param {number} t */
export function dart(g, s, t) {
  const f = 1 + .12 * Math.sin(t / 22); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-s * .3, -s * .24, -s * .62, -s * .15); g.lineTo(-s * 1.7 * f, 0); g.lineTo(-s * .62, s * .15); g.quadraticCurveTo(-s * .3, s * .24, 0, 0); g.closePath();
  const l = g.createLinearGradient(0, 0, -s * 1.7, 0); l.addColorStop(0, '#ffffff'); l.addColorStop(.35, '#c3b8ff'); l.addColorStop(1, 'rgba(110, 84, 240, .2)'); g.fillStyle = l; g.fill(); g.strokeStyle = 'rgba(48, 30, 110, .8)'; g.lineWidth = 1.2; g.stroke();
}

// ── СЛОВО, ЦЕНА, ПИСЬМО ──
/** Бронзовая буква: торец, лицо, фаска. @param {G} g @param {string} ch @param {number} s */
export function bronze(g, ch, s) {
  g.font = `900 ${s.toFixed(1)}px Georgia, 'Times New Roman', serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.strokeStyle = DARK; g.lineWidth = s * .17; for (let i = 0; i <= 3; i++) g.strokeText(ch, s * .025 * i, s * .035 * i);
  g.fillStyle = '#6d3f18'; for (let i = 3; i > 0; i--) g.fillText(ch, s * .025 * i, s * .035 * i);
  const l = g.createLinearGradient(0, -s * .45, 0, s * .45); l.addColorStop(0, '#ffedb4'); l.addColorStop(.45, '#e2a645'); l.addColorStop(1, '#a8641f'); g.fillStyle = l; g.fillText(ch, 0, 0);
}
/** Ценник на верёвочке: ушко в нуле, висит вниз. gold 1 — золочёный, −1 — грязный. @param {G} g @param {number} s @param {string} n @param {number} gold @param {number} flip */
export function tag(g, s, n, gold, flip) {
  g.save(); g.scale(Math.max(.05, Math.abs(Math.cos(flip * Math.PI))), 1);
  poly(g, [[0, -s * .12], [s * .36, s * .16], [s * .36, s * 1.02], [-s * .36, s * 1.02], [-s * .36, s * .16]], true); ink(g, gold > .5 ? '#ffd35e' : gold < -.5 ? '#9c8c72' : '#f2e3c0', 1.8);
  g.beginPath(); g.arc(0, s * .12, s * .07, 0, TAU); g.fillStyle = DARK; g.fill();
  g.fillStyle = gold > .5 ? '#5c2f08' : '#33241c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${(s * .5).toFixed(1)}px Georgia, serif`; g.fillText(n, 0, s * .5); g.font = `700 ${(s * .23).toFixed(1)}px Georgia, serif`; g.fillText('зм', 0, s * .84); g.restore();
}
/** Гусиное перо для письма: кончик в нуле, само уходит вверх-вправо. @param {G} g @param {number} L */
export function quill(g, L) {
  g.save(); g.rotate(-.95); g.beginPath(); g.moveTo(L * .22, 0); g.bezierCurveTo(L * .4, -L * .2, L * .82, -L * .2, L * 1.02, -L * .05); g.bezierCurveTo(L * .86, L * .07, L * .5, L * .13, L * .22, 0); g.closePath(); ink(g, '#eef1f8', 1.4);
  g.strokeStyle = '#97a3ba'; g.lineWidth = 1; for (let i = 0; i < 6; i++) { const x = L * (.36 + i * .1); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + L * .09, -L * .1); g.stroke(); }
  g.strokeStyle = '#5b4a35'; g.lineWidth = L * .045; g.lineCap = 'round'; g.beginPath(); g.moveTo(L * .03, 0); g.quadraticCurveTo(L * .5, -L * .03, L * .98, -L * .04); g.stroke(); g.restore();
}
/** Полоса пергамента: от −W/2 до W/2, развёрнута на q из левого края. @param {G} g @param {number} W @param {number} H @param {number} q */
export function scroll(g, W, H, q) {
  const x0 = -W / 2, x1 = x0 + W * q, r = H * .16; if (q > .01) { g.beginPath(); g.rect(x0, -H / 2, x1 - x0, H); const l = g.createLinearGradient(0, -H / 2, 0, H / 2); l.addColorStop(0, '#f7ebcb'); l.addColorStop(1, '#d9c292'); ink(g, l, 1.6, '#4a3620'); }
  for (const [x, R] of [[x0, r], [x1, r * (1.7 - .7 * q)]]) { g.beginPath(); g.roundRect(x - R, -H * .58, R * 2, H * 1.16, R); const l = g.createLinearGradient(x - R, 0, x + R, 0); l.addColorStop(0, '#fbf1d6'); l.addColorStop(.5, '#e3cd9c'); l.addColorStop(1, '#a98a57'); ink(g, l, 1.6, '#4a3620'); }
}

// ── КТО ЕСТЬ КТО: тени, которые выдают природу. Ноги в нуле, растут вверх ──
/** @type {((g: G, s: number, t: number) => void)[]} */
export const NATURE = [
  // небожитель: крылья и венец
  (g, s, t) => { const f = .08 * Math.sin(t / 160); g.beginPath(); for (const m of [-1, 1]) { g.moveTo(m * s * .06, -s * .3); g.bezierCurveTo(m * s * .3, -s * (.75 + f), m * s * .55, -s * (1.02 + f), m * s * .74, -s * (.92 + f)); for (let i = 1; i < 6; i++) { const q = i / 6; g.quadraticCurveTo(m * s * mix(.8, .2, q), -s * mix(.8, .26, q), m * s * mix(.66, .08, q), -s * mix(.74 + f, .2, q)); } } g.fill(); g.beginPath(); g.moveTo(-s * .16, 0); g.quadraticCurveTo(-s * .1, -s * .4, 0, -s * .56); g.quadraticCurveTo(s * .1, -s * .4, s * .16, 0); g.closePath(); g.fill(); g.beginPath(); g.arc(0, -s * .64, s * .1, 0, TAU); g.fill(); g.beginPath(); g.ellipse(0, -s * .86, s * .15, s * .045, 0, 0, TAU); g.lineWidth = s * .04; g.stroke(); },
  // исчадие: рога, уши крыльев, хвост со стрелкой
  (g, s, t) => { const w = Math.sin(t / 130) * .08; g.beginPath(); g.moveTo(-s * .26, 0); g.quadraticCurveTo(-s * .2, -s * .5, -s * .13, -s * .56); g.lineTo(s * .13, -s * .56); g.quadraticCurveTo(s * .2, -s * .5, s * .26, 0); g.closePath(); g.fill(); g.beginPath(); g.ellipse(0, -s * .64, s * .15, s * .17, 0, 0, TAU); g.fill(); for (const m of [-1, 1]) { g.beginPath(); g.moveTo(m * s * .05, -s * .74); g.quadraticCurveTo(m * s * .34, -s * .78, m * s * .3, -s * 1.08); g.quadraticCurveTo(m * s * .2, -s * .9, m * s * .13, -s * .64); g.closePath(); g.fill(); g.beginPath(); g.moveTo(m * s * .14, -s * .5); g.lineTo(m * s * .62, -s * (.84 + w)); g.quadraticCurveTo(m * s * .5, -s * .6, m * s * .56, -s * .44); g.quadraticCurveTo(m * s * .4, -s * .48, m * s * .36, -s * .3); g.quadraticCurveTo(m * s * .26, -s * .34, m * s * .16, -s * .26); g.closePath(); g.fill(); } g.beginPath(); g.moveTo(s * .16, -s * .06); g.bezierCurveTo(s * .5, s * .04, s * .5, -s * .24, s * (.72 + w), -s * .2); g.lineWidth = s * .05; g.stroke(); poly(g, [[s * (.68 + w), -s * .3], [s * (.88 + w), -s * .22], [s * (.7 + w), -s * .1]], true); g.fill(); },
  // фея: крылья стрекозы, усики, колпачок цветка
  (g, s, t) => { const f = .75 + .25 * Math.sin(t / 60); for (const m of [-1, 1]) for (const [a, L, b] of [[-.6, .72, .17], [-.06, .54, .13]]) at(g, 0, -s * .46, 0, m * f, 1, () => { g.rotate(a); g.beginPath(); g.ellipse(s * L * .55, 0, s * L * .5, s * b, 0, 0, TAU); g.fill(); }); g.beginPath(); g.moveTo(0, -s * .56); g.quadraticCurveTo(-s * .28, -s * .2, -s * .22, 0); g.lineTo(-s * .1, -s * .07); g.lineTo(0, s * .02); g.lineTo(s * .1, -s * .07); g.lineTo(s * .22, 0); g.quadraticCurveTo(s * .28, -s * .2, 0, -s * .56); g.fill(); g.beginPath(); g.arc(0, -s * .64, s * .12, 0, TAU); g.fill(); g.lineWidth = s * .03; for (const m of [-1, 1]) { g.beginPath(); g.moveTo(m * s * .04, -s * .74); g.quadraticCurveTo(m * s * .08, -s * .94, m * s * .22, -s * .94); g.stroke(); g.beginPath(); g.arc(m * s * .22, -s * .94, s * .04, 0, TAU); g.fill(); } },
  // нежить: череп, рёбра, костлявые руки вверх
  (g, s, t) => { g.lineCap = 'round'; g.lineWidth = s * .06; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s * .52); for (let i = 0; i < 4; i++) { const y = -s * (.16 + i * .1), w = s * (.13 + i * .035); g.moveTo(-w, y + s * .04); g.quadraticCurveTo(0, y - s * .06, w, y + s * .04); } for (const m of [-1, 1]) { const u = Math.sin(t / 150 + m) * .05; g.moveTo(m * s * .2, -s * .5); g.lineTo(m * s * .42, -s * (.4 + u)); g.lineTo(m * s * .48, -s * (.76 + u)); for (const d of [-.09, 0, .09]) { g.moveTo(m * s * .48, -s * (.76 + u)); g.lineTo(m * s * (.48 + d), -s * (.92 + u)); } } g.stroke(); g.beginPath(); g.arc(0, -s * .74, s * .17, Math.PI * .84, Math.PI * .16); g.lineTo(s * .09, -s * .55); g.lineTo(-s * .09, -s * .55); g.closePath(); g.fill(); g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; for (const m of [-1, 1]) { g.beginPath(); g.arc(m * s * .07, -s * .74, s * .045, 0, TAU); g.fill(); } g.restore(); },
  // аберрация: глаз на щупальцах
  (g, s, t) => { g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = -2.7 + i * .45, u = Math.sin(t / 140 + i * 1.3) * .22; g.lineWidth = s * .075; g.beginPath(); g.moveTo(Math.cos(a) * s * .2, -s * .5 + Math.sin(a) * s * .2); g.quadraticCurveTo(Math.cos(a) * s * .5, -s * .5 + Math.sin(a) * s * .44, Math.cos(a + u) * s * .72, -s * .5 + Math.sin(a + u) * s * .6); g.stroke(); g.beginPath(); g.arc(Math.cos(a + u) * s * .72, -s * .5 + Math.sin(a + u) * s * .6, s * .07, 0, TAU); g.fill(); } g.beginPath(); g.arc(0, -s * .42, s * .3, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-s * .2, -s * .2); g.lineTo(-s * .1, 0); g.lineTo(0, -s * .14); g.lineTo(s * .12, s * .02); g.lineTo(s * .22, -s * .22); g.fill(); g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; g.beginPath(); g.ellipse(0, -s * .44, s * .17, s * .12, 0, 0, TAU); g.fill(); g.restore(); g.beginPath(); g.arc(Math.sin(t / 200) * s * .06, -s * .44, s * .06, 0, TAU); g.fill(); },
];
/** Каким светом выдаёт себя каждый. */
export const NATURE_INK = ['#ffe79a', '#ff6a4a', '#7ff0b4', '#b9cdf5', '#c98bff'];

// ── ЛИК, ГРОМ, КОЛОКОЛЬЧИКИ ──
/** Лик гнева: s — полуширина, подбородок у нуля. jaw 0…1, hot — жар глаз. @param {G} g @param {number} s @param {number} jaw @param {number} hot */
export function fury(g, s, jaw, hot) {
  const J = s * .5 * jaw; g.lineJoin = 'round';
  const face = g.createLinearGradient(0, -s * 2, 0, J); face.addColorStop(0, '#e8566a'); face.addColorStop(.55, '#a9204a'); face.addColorStop(1, '#5a0f38');
  // нижняя челюсть
  g.beginPath(); g.moveTo(-s * .62, -s * .5 + J * .5); g.quadraticCurveTo(-s * .5, J + s * .06, 0, J + s * .1); g.quadraticCurveTo(s * .5, J + s * .06, s * .62, -s * .5 + J * .5); g.closePath(); ink(g, '#7a1540', 2);
  if (jaw > .05) { g.beginPath(); g.moveTo(-s * .5, -s * .5); g.lineTo(s * .5, -s * .5); g.quadraticCurveTo(s * .42, J - s * .06, 0, J - s * .02); g.quadraticCurveTo(-s * .42, J - s * .06, -s * .5, -s * .5); g.closePath(); g.fillStyle = '#ff9a4a'; g.fill(); g.beginPath(); g.ellipse(0, J * .5 - s * .24, s * .3, J * .5, 0, 0, TAU); g.fillStyle = '#fff0b0'; g.fill(); }
  for (const m of [-1, 1]) { g.beginPath(); g.moveTo(m * s * .42, J - s * .1); g.lineTo(m * s * .34, -s * .42 + J * .4); g.lineTo(m * s * .22, J - s * .02); g.closePath(); ink(g, '#fff4da', 1.2); }
  // верх: лоб, скулы, рога
  for (const m of [-1, 1]) { g.beginPath(); g.moveTo(m * s * .5, -s * 1.62); g.quadraticCurveTo(m * s * 1.3, -s * 1.7, m * s * 1.16, -s * 2.5); g.quadraticCurveTo(m * s * .92, -s * 2.05, m * s * .24, -s * 1.94); g.closePath(); ink(g, '#ffd9a0', 1.8); }
  g.beginPath(); g.moveTo(0, -s * 1.96); g.bezierCurveTo(s * .7, -s * 2.02, s * 1.02, -s * 1.5, s * .9, -s * 1.02); g.quadraticCurveTo(s * .84, -s * .62, s * .56, -s * .46); g.quadraticCurveTo(s * .3, -s * .66, 0, -s * .62); g.quadraticCurveTo(-s * .3, -s * .66, -s * .56, -s * .46); g.quadraticCurveTo(-s * .84, -s * .62, -s * .9, -s * 1.02); g.bezierCurveTo(-s * 1.02, -s * 1.5, -s * .7, -s * 2.02, 0, -s * 1.96); g.closePath(); ink(g, face, 2);
  for (const m of [-1, 1]) {
    g.beginPath(); g.moveTo(m * s * .16, -s * 1.16); g.quadraticCurveTo(m * s * .42, -s * 1.46, m * s * .78, -s * 1.44); g.quadraticCurveTo(m * s * .62, -s * 1.02, m * s * .16, -s * 1.16); g.closePath(); ink(g, hot > .5 ? '#fff2a8' : '#ffb04a', 1.6);
    g.beginPath(); g.arc(m * s * .44, -s * 1.24, s * .08, 0, TAU); g.fillStyle = '#7a0a18'; g.fill();
    g.beginPath(); g.moveTo(m * s * .06, -s * 1.2); g.quadraticCurveTo(m * s * .4, -s * 1.52, m * s * .94, -s * 1.62); g.quadraticCurveTo(m * s * .6, -s * 1.78, m * s * .1, -s * 1.42); g.closePath(); ink(g, '#4a0c2c', 1.4);
    g.beginPath(); g.moveTo(m * s * .44, -s * .54); g.lineTo(m * s * .36, -s * .22); g.lineTo(m * s * .24, -s * .62); g.closePath(); ink(g, '#fff4da', 1.2);
    g.strokeStyle = '#5a0f38'; g.lineWidth = s * .06; g.beginPath(); g.moveTo(m * s * .3, -s * .94); g.quadraticCurveTo(m * s * .56, -s * .9, m * s * .62, -s * .66); g.stroke();
  }
  g.beginPath(); g.moveTo(-s * .12, -s * 1.12); g.lineTo(-s * .2, -s * .86); g.quadraticCurveTo(0, -s * .74, s * .2, -s * .86); g.lineTo(s * .12, -s * 1.12); g.closePath(); ink(g, '#c9304e', 1.4);
}
/** Колокольчик на ушке: нуль — ушко; a — куда качнуло язычок. @param {G} g @param {number} s @param {number} a */
export function bell(g, s, a) {
  g.beginPath(); g.moveTo(0, s * .7); g.lineTo(Math.sin(a) * s * .5, s * 1.06); g.strokeStyle = DARK; g.lineWidth = 2; g.stroke(); g.beginPath(); g.arc(Math.sin(a) * s * .5, s * 1.1, s * .13, 0, TAU); ink(g, '#8f9bb0', 1);
  g.beginPath(); g.moveTo(-s * .14, s * .1); g.quadraticCurveTo(-s * .4, s * .3, -s * .42, s * .72); g.lineTo(-s * .58, s * .94); g.lineTo(s * .58, s * .94); g.lineTo(s * .42, s * .72); g.quadraticCurveTo(s * .4, s * .3, s * .14, s * .1); g.closePath();
  const l = g.createLinearGradient(-s * .5, 0, s * .5, 0); l.addColorStop(0, '#aeb9cf'); l.addColorStop(.35, '#ffffff'); l.addColorStop(1, '#7e8aa3'); ink(g, l, 1.4); g.beginPath(); g.arc(0, 0, s * .13, 0, TAU); g.strokeStyle = '#cfd8e8'; g.lineWidth = 2; g.stroke();
}
/** Серебряная ложка вдоль y: черпало у нуля внизу, черенок вверх. bad 0…1 — почернела от яда. @param {G} g @param {number} L @param {number} bad */
export function spoon(g, L, bad) {
  const l = g.createLinearGradient(0, 0, 0, -L), c = (/** @type {number[]} */ a, /** @type {number[]} */ b, /** @type {number} */ q) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], clamp(q)))).join()})`;
  for (const [z, col, dk] of /** @type {[number, number[], number[]][]} */ ([[0, [236, 242, 250], [64, 92, 30]], [.45, [206, 214, 228], [46, 60, 34]], [1, [236, 242, 250], [70, 72, 80]]])) l.addColorStop(z, c(col, dk, bad * 1.9 - z));
  g.beginPath(); g.moveTo(-L * .022, -L * .3); g.lineTo(-L * .034, -L * .92); g.quadraticCurveTo(0, -L * 1.02, L * .034, -L * .92); g.lineTo(L * .022, -L * .3); g.closePath(); ink(g, l, 1.4);
  g.beginPath(); g.ellipse(0, -L * .15, L * .105, L * .165, 0, 0, TAU); ink(g, l, 1.5); g.beginPath(); g.ellipse(L * .012, -L * .15, L * .066, L * .12, 0, 0, TAU); g.fillStyle = bad > .5 ? 'rgba(20, 30, 10, .6)' : 'rgba(120, 134, 160, .55)'; g.fill();
  g.beginPath(); g.ellipse(-L * .04, -L * .2, L * .018, L * .05, .2, 0, TAU); g.fillStyle = `rgba(255, 255, 255, ${.95 - .7 * bad})`; g.fill();
}
/** Верёвка по точкам: оплётка наискось. @param {G} g @param {number[][]} p @param {number} w @param {number} [a] */
export function rope(g, p, w, a = 1) {
  if (p.length < 2) return; g.save(); g.globalAlpha *= a; g.lineCap = g.lineJoin = 'round'; bend(g, p); g.strokeStyle = '#3a2816'; g.lineWidth = w + 2.4; g.stroke(); g.strokeStyle = '#c69a5c'; g.lineWidth = w; g.stroke(); g.setLineDash([w * .5, w * .9]); g.strokeStyle = '#8c6332'; g.lineWidth = w * .8; g.stroke(); g.setLineDash([]); g.restore();
}

// ── ЖАРОВНЯ И ОБРЯД ──
/** Жаровня на трёх ножках, низ в нуле: fire 0…1. @param {G} g @param {number} s @param {number} fire @param {number} t */
export function brazier(g, s, fire, t) {
  g.strokeStyle = DARK; g.lineCap = 'round'; for (const [w, c] of /** @type {[number, string][]} */ ([[s * .13, DARK], [s * .07, '#8b7355']])) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const x of [-.4, 0, .4]) { g.moveTo(s * x * .5, -s * .34); g.lineTo(s * x, 0); } g.stroke(); }
  g.beginPath(); g.ellipse(0, -s * .62, s * .56, s * .13, 0, 0, TAU); ink(g, '#2a1710', 1.4);
  for (let i = 0; i < 7; i++) { const x = (i - 3) * s * .15, b = fire * (.6 + .4 * Math.sin(t / 90 + i * 2.1)); g.beginPath(); g.ellipse(x, -s * (.64 + .05 * (i % 2)), s * .1, s * .075, 0, 0, TAU); ink(g, `rgb(${Math.round(mix(52, 255, b))}, ${Math.round(mix(40, 130, b * b))}, ${Math.round(mix(42, 46, b))})`, 1); }
  g.beginPath(); g.moveTo(-s * .58, -s * .62); g.quadraticCurveTo(-s * .46, -s * .24, 0, -s * .22); g.quadraticCurveTo(s * .46, -s * .24, s * .58, -s * .62); g.quadraticCurveTo(0, -s * .46, -s * .58, -s * .62); g.closePath(); const l = g.createLinearGradient(-s * .5, 0, s * .5, 0); l.addColorStop(0, '#6f5436'); l.addColorStop(.35, '#d5a864'); l.addColorStop(1, '#5a4128'); ink(g, l, 1.6);
}
/** Склянка воды, низ в нуле: holy 0…1 — вода светится. @param {G} g @param {number} h @param {number} holy */
export function flask(g, h, holy) {
  const body = () => { g.beginPath(); g.moveTo(-h * .1, -h * .94); g.lineTo(-h * .1, -h * .62); g.bezierCurveTo(-h * .5, -h * .46, -h * .4, 0, -h * .2, 0); g.lineTo(h * .2, 0); g.bezierCurveTo(h * .4, 0, h * .5, -h * .46, h * .1, -h * .62); g.lineTo(h * .1, -h * .94); g.closePath(); };
  body(); g.save(); g.clip(); g.fillStyle = 'rgba(220, 240, 255, .18)'; g.fill(); const l = g.createLinearGradient(0, -h * .5, 0, 0), c = (/** @type {number[]} */ a, /** @type {number[]} */ b) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], holy))).join()})`; l.addColorStop(0, c([150, 214, 236], [255, 250, 214])); l.addColorStop(1, c([52, 126, 172], [255, 196, 84])); g.fillStyle = l; g.fillRect(-h, -h * .46, h * 2, h); g.restore();
  body(); g.strokeStyle = DARK; g.lineWidth = 3.4; g.stroke(); g.strokeStyle = '#eaf6ff'; g.lineWidth = 1.5; g.stroke(); g.beginPath(); g.moveTo(-h * .2, -h * .4); g.quadraticCurveTo(-h * .28, -h * .24, -h * .2, -h * .12); g.strokeStyle = 'rgba(255, 255, 255, .85)'; g.lineWidth = 2.2; g.stroke();
}
/** Белая лилия: чашечка в нуле, раскрыта вверх. @param {G} g @param {number} s @param {number} open */
export function lily(g, s, open) {
  g.strokeStyle = '#3f6a35'; g.lineWidth = s * .09; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-s * .1, s * .4, 0, s * .8); g.stroke();
  for (const a of [-1, 1, -.5, .5, 0]) at(g, 0, 0, a * open * .95, 1, 1, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-s * .24, -s * .46, 0, -s * .86); g.quadraticCurveTo(s * .24, -s * .46, 0, 0); ink(g, a ? '#f1f3fa' : '#ffffff', 1.2, '#5e6680'); });
  g.strokeStyle = '#e6a83c'; g.lineWidth = 1.4; for (const a of [-.3, 0, .3]) { g.beginPath(); g.moveTo(0, -s * .1); g.lineTo(Math.sin(a * open) * s * .5, -s * .5); g.stroke(); }
}
/** Кольцо золотое, вид наискось. @param {G} g @param {number} r @param {number} a */
export function ring(g, r, a) { g.save(); g.rotate(a); g.beginPath(); g.ellipse(0, 0, r, r * .8, 0, 0, TAU); g.strokeStyle = '#4a2c10'; g.lineWidth = r * .46; g.stroke(); g.strokeStyle = '#f0b944'; g.lineWidth = r * .3; g.stroke(); g.beginPath(); g.ellipse(0, 0, r, r * .8, 0, 3.4, 4.7); g.strokeStyle = '#fff6cf'; g.lineWidth = r * .13; g.stroke(); g.restore(); }
/** Камень: гранёный. crack 0…1 — треснул. @param {G} g @param {number} r @param {number} a @param {number} [crack] */
export function stone(g, r, a, crack = 0) {
  g.save(); g.rotate(a); const p = [1, .84, 1.04, .8, .98, .86, 1.06, .9].map((z, i) => [Math.cos(i / 8 * TAU) * r * z, Math.sin(i / 8 * TAU) * r * z * .86]); poly(g, p, true); ink(g, '#77706b', 1.8);
  poly(g, [p[4], p[5], p[6], p[7], [r * .2, -r * .1], [-r * .3, r * .08]], true); g.fillStyle = '#b3aba2'; g.fill(); poly(g, [p[5], p[6], [r * .02, -r * .36]], true); g.fillStyle = '#d6cfc4'; g.fill();
  if (crack > 0) { g.strokeStyle = '#fff6d8'; g.lineWidth = 2; g.lineCap = 'round'; for (const l of [[-.1, -.8, .08, -.3, -.12, .1, .1, .7], [.08, -.3, .5, -.1, .84, -.2], [-.12, .1, -.5, .2, -.8, .1]]) { g.beginPath(); const n = Math.max(1, Math.ceil((l.length / 2 - 1) * crack)); for (let i = 0; i <= n; i++) g.lineTo(l[i * 2] * r, l[i * 2 + 1] * r); g.stroke(); } }
  g.restore();
}
