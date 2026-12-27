// ВЕЩИ ЖРЕЦА, ЧАСТЬ ПЕРВАЯ (заход 3, порция 5.6): петля, картотека, кадило, стяг, коса, тучи, зеркальце, печать, лопух.
// Сцены: cleric.js и cleric-domains.js, броски: cleric-rolls.js. Закон части: у каждого домена своё вещество, свет только кромкой.
import { clamp, inn, mix, out, part } from '../kit.js';
import { at, ink, poly, TAU } from './bard-draw.js';
import { hash, lay } from './meta-draw.js';
import { creature } from './druid-draw.js';
import { dirOf, ribbon } from './sorcerer-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
export { at, hash, ink, lay, poly, ribbon, TAU };
export const DARK = '#17141f';
/** Переход цвета вдоль отрезка. @param {G} g @param {number} x0 @param {number} y0 @param {number} x1 @param {number} y1 @param {string[]} c */
export const wash = (g, x0, y0, x1, y1, c) => { const l = g.createLinearGradient(x0, y0, x1, y1); c.forEach((v, i) => l.addColorStop(i / (c.length - 1), v)); return l; };

// ── СИЛА И НИТЬ ──

// Дикая сила: световой жеребец. Голова на скаку, вместо тела длинная грива по пройденному пути. pts от хвоста к голове.
/** @type {ReturnType<typeof creature> | null} */ let steed = null;
/** @param {G} g @param {P[]} pts @param {number} r @param {number} t @param {number} [toss] вскинул голову */
export function colt(g, pts, r, t, toss = 0) {
  if (pts.length < 3) return; const [x, y] = pts[pts.length - 1], [bx, by] = pts[Math.max(0, pts.length - 4)], a = Math.atan2(y - by, x - bx), f = Math.cos(a) < 0 ? -1 : 1;
  for (let m = 0; m < 5; m++) { const s = (m - 2) * .36, W = (/** @type {number} */ q) => r * (.12 + .3 * q) * Math.sin(Math.min(1, q * 1.15) * Math.PI) ** .6, L = /** @type {P[]} */ (pts.map(([X, Y], i) => { const q = i / (pts.length - 1), b = dirOf(pts, i), z = r * (s * (1.5 - q) + .3 * Math.sin(q * 9 - t / 70 + m * 1.9) * (1 - q * .7)); return [X - Math.sin(b) * z, Y + Math.cos(b) * z]; })); for (const [k, c] of /** @type {[number, string][]} */ ([[1.5, 'rgba(112, 58, 10, .5)'], [1, m % 2 ? '#ffe2a0' : '#f3ad43']])) { ribbon(g, L, (q) => W(q) * k); g.fillStyle = c; g.fill(); } }
  (steed ||= creature('riding-horse'))(g, x, y, r * 3.3, ['#fffbe6', '#ffdc8c', '#e59a35'], f * toss * -.5 + (f > 0 ? a : a - Math.PI) * .55, f, 1, 'rgba(112, 58, 10, .9)');
}
/** Гранёный камень ячейки: вид спереди. @param {G} g @param {number} r @param {number} lit */
export function gem(g, r, lit) {
  const p = [[0, -1.2], [.86, -.5], [.86, .5], [0, 1.2], [-.86, .5], [-.86, -.5]].map(([x, y]) => [x * r, y * r]); poly(g, p, true); ink(g, wash(g, -r, -r, r, r, ['#fff6d6', mix(0, 1, lit) > .5 ? '#ffc653' : '#c58a2e', '#8a5312']), 1.8, '#4a2606');
  g.strokeStyle = `rgba(255, 252, 236, ${.5 + .5 * lit})`; g.lineWidth = 1.2; g.beginPath(); for (const i of [1, 4]) { g.moveTo(p[i][0], p[i][1]); g.lineTo(0, 0); } g.moveTo(0, -1.2 * r); g.lineTo(0, 1.2 * r); g.stroke();
}
/** Витой шнур по точкам, цвет свой. @param {G} g @param {P[]} p @param {number} w @param {string[]} c край, тело, свет */
export function cord(g, p, w, c = ['#5a3a12', '#e2b45c', '#fff2c4']) {
  if (p.length < 2) return; g.save(); g.lineCap = g.lineJoin = 'round'; const go = () => { g.beginPath(); for (const [x, y] of p) g.lineTo(x, y); };
  go(); g.strokeStyle = c[0]; g.lineWidth = w + 2.2; g.stroke(); go(); g.strokeStyle = c[1]; g.lineWidth = w; g.stroke(); g.lineCap = 'butt'; g.setLineDash([w * .7, w * .8]); go(); g.strokeStyle = c[2]; g.lineWidth = w * .5; g.stroke(); g.restore();
}
/** Кисть на конце шнура, верёвка сверху в нуле. @param {G} g @param {number} s @param {number} sway */
export function tassel(g, s, sway) {
  g.save(); g.rotate(sway); g.beginPath(); g.arc(0, s * .18, s * .2, 0, TAU); ink(g, '#ffe7a4', 1.4, '#5a3a12'); g.beginPath(); g.moveTo(-s * .16, s * .34); g.quadraticCurveTo(-s * .42, s * .8, -s * .36, s * 1.1); for (let i = 1; i < 6; i++) g.lineTo(mix(-.36, .36, i / 6) * s, s * (i % 2 ? 1.2 : 1.06)); g.lineTo(s * .36, s * 1.1); g.quadraticCurveTo(s * .42, s * .8, s * .16, s * .34); g.closePath(); ink(g, wash(g, 0, s * .3, 0, s * 1.1, ['#fff2c4', '#d99a3a']), 1.4, '#5a3a12'); g.restore();
}

// ── ЗНАНИЕ ──

/** Карточка: на чём писали в этот век. 0 глина, 1 папирус, 2 пергамент, 3 бумага. Низ в нуле. @param {G} g @param {number} W полуширина @param {number} H @param {number} era @param {number} seed @param {number} [glow] */
export function leaf(g, W, H, era, seed, glow = 0) {
  const c = [['#d9a873', '#a06a3c'], ['#e8d59a', '#b9954e'], ['#f3e6c4', '#d0b37c'], ['#ffffff', '#d9e2ee']][era], e = era === 0 ? .1 : 0;
  g.beginPath(); if (era === 1) { g.moveTo(-W, 0); for (let i = 0; i <= 8; i++) g.lineTo(-W * (1 + .04 * (i % 2)), -H * i / 8); for (let i = 8; i >= 0; i--) g.lineTo(W * (1 + .04 * (i % 2)), -H * i / 8); g.closePath(); } else g.roundRect(-W, -H, W * 2, H, Math.max(2, W * (.05 + e)));
  ink(g, wash(g, -W, -H, W, 0, c), 1.4, '#3f2a17');
  g.strokeStyle = g.fillStyle = era === 3 ? '#3f5578' : '#6b3f1e'; g.lineWidth = 1.2; g.lineCap = 'round';
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) {
    const x = -W * .74 + W * 1.48 * i / 5.4, y = -H * (.8 - r * .22), s = H * .055, k = hash(seed * 7 + r * 11 + i);
    if (era === 0) { poly(g, [[x, y - s], [x + s * 1.4, y - s * 1.3], [x + s * .7, y + s * (.4 + k)]], true); g.fill(); } // клинья
    else if (era === 1) { g.beginPath(); if (k < .33) g.arc(x, y, s, 0, TAU); else if (k < .66) { g.moveTo(x - s, y); g.lineTo(x, y - s); g.lineTo(x + s, y); } else { g.moveTo(x - s, y - s * .4); g.quadraticCurveTo(x, y + s, x + s, y - s * .4); } g.stroke(); } // знаки
    else if (i < 5) { g.beginPath(); g.moveTo(x, y); if (era === 2) { g.lineTo(x + s * .6, y - s); g.lineTo(x + s, y + s * .6); g.lineTo(x + s * 1.7, y - s * .7 * k); } else g.lineTo(x + s * (1.6 + k), y); g.stroke(); } // буквы и строки
  }
  if (glow > 0) { g.strokeStyle = `rgba(150, 226, 255, ${glow})`; g.lineWidth = 2.4; g.beginPath(); g.roundRect(-W, -H, W * 2, H, 3); g.stroke(); }
}
/** Ящик картотеки: передняя стенка с латунной ручкой и рамкой для ярлыка. Верх в нуле. @param {G} g @param {number} W полуширина @param {number} H */
export function drawer(g, W, H) {
  g.beginPath(); g.roundRect(-W, 0, W * 2, H, 4); ink(g, wash(g, 0, 0, 0, H, ['#a8713f', '#6a4122', '#4a2b15']), 1.8, '#25140a');
  g.strokeStyle = 'rgba(255, 220, 170, .55)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-W + 5, 3); g.lineTo(W - 5, 3); g.stroke();
  g.beginPath(); g.roundRect(-W * .3, H * .16, W * .6, H * .26, 2); ink(g, '#f6ead0', 2, '#c89a45'); g.beginPath(); g.ellipse(0, H * .7, W * .16, H * .16, 0, 0, Math.PI); ink(g, '#f2c566', 1.6, '#5a3a12');
}

// ── СВЕТ ──

/** Большая рука из света: тело тает кверху, светится кромка. Кончик указательного в нуле, рука уходит вверх. s — толщина пальца. @param {G} g @param {number} s @param {number} a @param {number} t */
export function lightHand(g, s, a, t) {
  if (a <= .01) return; g.save(); g.scale(s, s); g.globalAlpha *= a; g.lineCap = g.lineJoin = 'round';
  // рукав из складок света, за ним кисть, потом пальцы: ближний последним
  const cuff = -13.5, sway = Math.sin(t / 420) * .25, body = g.createLinearGradient(0, 0, 0, -30); body.addColorStop(0, '#ffe3a6'); body.addColorStop(.34, '#dd9d4c'); body.addColorStop(.5, 'rgba(214, 146, 66, .9)'); body.addColorStop(.94, 'rgba(255, 206, 120, 0)'); const rimC = g.createLinearGradient(0, 0, 0, -30); rimC.addColorStop(0, '#fffdf2'); rimC.addColorStop(.6, '#ffe9b4'); rimC.addColorStop(.94, 'rgba(255, 233, 180, 0)');
  const seam = g.createLinearGradient(0, 0, 0, -30); seam.addColorStop(0, 'rgba(122, 66, 18, .6)'); seam.addColorStop(.45, 'rgba(122, 66, 18, .5)'); seam.addColorStop(.9, 'rgba(122, 66, 18, 0)');
  const shape = (/** @type {() => void} */ f, /** @type {number} */ w = .3) => { f(); g.fillStyle = body; g.fill(); g.strokeStyle = seam; g.lineWidth = w + .22; g.stroke(); g.fill(); g.strokeStyle = rimC; g.lineWidth = w; g.stroke(); };
  shape(() => { g.beginPath(); g.moveTo(-1.3, cuff); g.bezierCurveTo(-2.6 + sway, -19, -3.2, -24, -3.4, -32); g.lineTo(8.4, -32); g.bezierCurveTo(7.6, -24, 6.6 + sway, -19, 5, cuff); g.quadraticCurveTo(1.8, cuff + 1.5, -1.3, cuff); g.closePath(); }, .34);
  g.strokeStyle = 'rgba(255, 240, 200, .5)'; g.lineWidth = .16; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-.4 + i * 1.5, cuff + .6); g.quadraticCurveTo(-.8 + i * 1.8 + sway, -20, -1.6 + i * 2.6, -29); g.stroke(); }
  const finger = (/** @type {number[][]} */ p, /** @type {number} */ w) => { const go = () => { g.beginPath(); g.moveTo(p[0][0], p[0][1]); g.quadraticCurveTo(p[1][0], p[1][1], p[2][0], p[2][1]); if (p[3]) g.quadraticCurveTo(p[3][0], p[3][1], p[4][0], p[4][1]); }; for (const [k, c] of /** @type {[number, any][]} */ ([[w + .56, 'rgba(122, 66, 18, .6)'], [w + .3, rimC], [w - .26, body]])) { go(); g.lineWidth = k; g.strokeStyle = c; g.stroke(); } };
  finger([[4.3, -8.2], [5.1, -6.2], [4.3, -5.2], [3.6, -4.6], [3.2, -5.4]], 1.06); finger([[3.3, -8], [4.1, -5.2], [3.2, -4.1], [2.4, -3.5], [2.1, -4.5]], 1.16);
  shape(() => { g.beginPath(); g.moveTo(-.5, -7.4); g.bezierCurveTo(-1.5, -9, -.7, -11, -.5, cuff + .6); g.quadraticCurveTo(1.8, cuff + 1.6, 4.2, cuff + .6); g.bezierCurveTo(4.6, -11, 5.4, -9.6, 4.9, -7.6); g.quadraticCurveTo(2.4, -6, -.5, -7.4); g.closePath(); });
  finger([[2.1, -7.9], [2.9, -4.6], [1.9, -3.4], [1.1, -2.9], [1, -4]], 1.2); finger([[.8, -8], [1.2, -4.8], [.1, -2.6], [0, -1.6], [0, -.55]], 1.24);
  finger([[-.3, -10], [-2.4, -8.6], [-1.9, -6.4], [-1.6, -5.4], [-.7, -5]], 1.24);
  g.strokeStyle = 'rgba(140, 78, 24, .6)'; g.lineWidth = .14; for (const [x, y, r] of [[.85, -4.6, .4], [2.4, -5.2, .4], [3.55, -5.8, .36]]) { g.beginPath(); g.arc(x, y, r, 3.6, 5.8); g.stroke(); } g.restore();
}
/** Ручное зеркальце, стекло в нуле: glint — как поймало солнце. @param {G} g @param {number} r @param {number} glint */
export function mirror(g, r, glint) {
  g.beginPath(); g.roundRect(-r * .15, r * .9, r * .3, r * 1.35, r * .12); ink(g, wash(g, -r * .2, 0, r * .2, 0, ['#ffe9b0', '#b87a2a']), 1.6, '#4a2c10');
  g.beginPath(); g.arc(0, 0, r * 1.14, 0, TAU); ink(g, wash(g, -r, -r, r, r, ['#fff0c0', '#d79a3a', '#8a571a']), 1.8, '#4a2c10');
  g.beginPath(); g.arc(0, 0, r * .9, 0, TAU); g.save(); g.clip(); g.fillStyle = wash(g, -r, -r, r, r, ['#dff1ff', '#7fa7c9', '#3e5f86']); g.fillRect(-r, -r, r * 2, r * 2); const x = mix(-r * 1.6, r * 1.4, glint); g.fillStyle = 'rgba(255, 255, 255, .92)'; poly(g, [[x, -r], [x + r * .5, -r], [x - r * .1, r], [x - r * .6, r]], true); g.fill(); g.restore();
}
/** Вспышка: короткие и длинные лучи-иглы из точки, середина пустая. @param {G} g @param {number} r @param {number} q 0…1 @param {number} n @param {number} [a0] */
export function glare(g, r, q, n, a0 = 0) {
  if (q <= 0 || q >= 1) return; const far = out(q, 3), thin = (1 - q) ** 1.2;
  for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU + .12 * (hash(i) - .5), L = r * (i % 2 ? .55 : 1) * (.8 + .4 * hash(i + 9)), r0 = L * mix(.1, .62, far), r1 = L * mix(.3, 1, far), w = (i % 2 ? .035 : .06) * thin; for (const [k, col] of /** @type {[number, string][]} */ ([[2.2, `rgba(255, 190, 80, ${.5 * thin})`], [1, `rgba(255, 253, 240, ${thin})`]])) { g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a - w * k) * mix(r0, r1, .35), Math.sin(a - w * k) * mix(r0, r1, .35)); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.lineTo(Math.cos(a + w * k) * mix(r0, r1, .35), Math.sin(a + w * k) * mix(r0, r1, .35)); g.closePath(); g.fillStyle = col; g.fill(); } }
}
/** Кадило: кольцо цепей в нуле, чаша висит на L. hot — как дышат угли. @param {G} g @param {number} L @param {number} s @param {number} hot */
export function censer(g, L, s, hot) {
  g.lineCap = 'round'; for (const u of [-1, 0, 1]) { g.setLineDash([]); for (const [w, c] of /** @type {[number, string][]} */ ([[3, '#3a2408'], [1.4, '#f3cd74']])) { g.strokeStyle = c; g.lineWidth = w; if (w < 2) g.setLineDash([3.6, 3]); g.beginPath(); g.moveTo(0, 0); g.lineTo(u * s * .8, L - s * .3); g.stroke(); } } g.setLineDash([]);
  g.save(); g.translate(0, L);
  g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(-s * .9, s * .95, 0, s); g.quadraticCurveTo(s * .9, s * .95, s, 0); g.closePath(); ink(g, wash(g, -s, 0, s, s, ['#fff0bd', '#dc9f3c', '#7d4a14']), 1.9, '#3a2408');
  g.beginPath(); g.moveTo(-s * 1.06, 0); g.quadraticCurveTo(-s * .5, -s * .95, 0, -s * 1.15); g.quadraticCurveTo(s * .5, -s * .95, s * 1.06, 0); g.closePath(); ink(g, wash(g, -s, -s, s, 0, ['#fff6d2', '#e0a645', '#8d5518']), 1.9, '#3a2408');
  // прорези крестом: видно угли
  for (const u of [-.55, 0, .55]) { g.beginPath(); g.ellipse(u * s, -s * .42 + Math.abs(u) * s * .22, s * .12, s * .24, u * .5, 0, TAU); g.fillStyle = `rgb(255, ${Math.round(120 + 110 * hot)}, ${Math.round(40 + 110 * hot)})`; g.fill(); }
  g.strokeStyle = '#3a2408'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-s * 1.08, 0); g.lineTo(s * 1.08, 0); g.stroke(); g.restore();
}

// ── ВОЙНА, СМЕРТЬ, БУРЯ ──

/** Копьё со стягом: остриё в нуле, древко вверх на L; полотнище бьётся по ветру вправо. q — развернулось, ash — сгорело с края. @param {G} g @param {number} L @param {number} t @param {number} q @param {number} ash */
export function standard(g, L, t, q, ash) {
  const W = L * .62 * q, H = L * .4, n = 14, y0 = -L * .93, wave = (/** @type {number} */ u) => Math.sin(u * 7 - t / 62) * L * .045 * u;
  if (q > .02 && ash < 1) {
    const end = 1 - ash; g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n * end; g.lineTo(u * W, y0 + wave(u) + u * L * .05); } if (ash <= 0) g.lineTo(W * .8, y0 + H * .5 + wave(.8)); else g.lineTo(end * W * .96, y0 + H * .5); for (let i = n; i >= 0; i--) { const u = i / n * end; g.lineTo(u * W, y0 + H + wave(u + .12) + u * L * .05); } g.closePath(); ink(g, wash(g, 0, y0, W, y0 + H, ['#f2574a', '#b3202c', '#6e0f22']), 1.8, '#33060f');
    g.save(); g.clip(); g.strokeStyle = 'rgba(255, 190, 150, .5)'; g.lineWidth = L * .02; for (let k = 0; k < 4; k++) { const u = (k + .5) / 4 - .05 * Math.sin(t / 90); g.beginPath(); g.moveTo(u * W, y0 - 8); g.quadraticCurveTo(u * W + L * .04, y0 + H * .5, u * W, y0 + H + 14); g.stroke(); }
    g.translate(W * .4, y0 + H * .52 + wave(.4)); g.strokeStyle = '#ffdf8e'; g.lineWidth = L * .026; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-s * L * .1, L * .1); g.lineTo(s * L * .1, -L * .1); g.moveTo(-s * L * .09, L * .035); g.lineTo(-s * L * .035, L * .09); g.stroke(); } g.restore();
    if (ash > 0) { g.strokeStyle = '#ffd27a'; g.lineWidth = 2.6; g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo(end * W + Math.sin(i * 2.3 + t / 40) * 3, y0 + H * i / 6 + wave(end)); g.stroke(); }
  }
  g.beginPath(); g.rect(-L * .02, -L, L * .04, L * .82); ink(g, wash(g, -L * .02, 0, L * .02, 0, ['#c98d52', '#6c4020']), 1.6, '#25140a');
  poly(g, [[0, 0], [-L * .05, -L * .13], [-L * .022, -L * .2], [L * .022, -L * .2], [L * .05, -L * .13]], true); ink(g, wash(g, -L * .05, 0, L * .05, 0, ['#ffffff', '#a9b4c6', '#5b6577']), 1.7);
}
/** Коса: пятка лезвия в нуле, лезвие уходит вдоль −x дугой на L, косовище вниз-вправо. @param {G} g @param {number} L @param {number} a */
export function scythe(g, L, a) {
  g.save(); g.globalAlpha *= a; g.lineCap = 'round'; for (const [w, c] of /** @type {[number, string][]} */ ([[L * .062 + 2.6, '#1d1626'], [L * .062, '#6d5f7d'], [L * .018, '#b8a9c9']])) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(L * .02, -L * .06); g.quadraticCurveTo(L * .5, L * .5, L * .52, L * 1.5); g.stroke(); }
  g.beginPath(); g.moveTo(L * .07, -L * .1); g.quadraticCurveTo(-L * .5, -L * .34, -L * 1.06, L * .2); g.quadraticCurveTo(-L * .5, -L * .1, L * .05, L * .08); g.closePath(); ink(g, wash(g, 0, -L * .2, -L * .3, L * .1, ['#5c5470', '#a59bb8', '#f2ecfa']), 1.8, '#1d1626');
  g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-L * 1.03, L * .185); g.quadraticCurveTo(-L * .5, -L * .1, L * .03, L * .07); g.stroke(); g.restore();
}
/** Грозовая туча: клубы, тёмное брюхо, светлая макушка. @param {G} g @param {number} r @param {number} seed @param {number} lit разряд внутри 0…1 @param {number} squash сплющена вдоль x */
export function thunderhead(g, r, seed, lit, squash = 0) {
  g.save(); g.scale(1 - .34 * squash, 1 + .2 * squash);
  // низ плоский и тёмный, верх клубится: горка из трёх рядов
  const b = /** @type {[number, number, number][]} */ ([]); for (const [n, w, y, z] of [[5, .92, .12, .3], [4, .62, -.2, .34], [2, .26, -.5, .32]]) for (let i = 0; i < n; i++) { const h = hash(seed + b.length * 3); b.push([r * ((i / (n - 1) * 2 - 1) * w + (h - .5) * .12), r * (y + (h - .5) * .14), r * z * (.84 + .36 * h)]); }
  const shape = (/** @type {number} */ k) => { g.beginPath(); for (const [x, y, z] of b) { g.moveTo(x + z + k, y); g.arc(x, y, z + k, 0, TAU); } g.rect(-r * .92, -r * .06, r * 1.84, r * .4 + k); };
  shape(1.6); g.fillStyle = '#141927'; g.fill(); shape(0); const l0 = g.createLinearGradient(0, -r * .85, 0, r * .42); l0.addColorStop(0, '#94a3c2'); l0.addColorStop(.45, '#56627f'); l0.addColorStop(1, '#252c40'); g.fillStyle = l0; g.fill(); g.clip();
  // свет сверху ложится на каждый клуб мягко, без обводки
  for (const [x, y, z] of b.slice().reverse()) { const c = g.createRadialGradient(x - z * .3, y - z * .5, z * .1, x, y, z); c.addColorStop(0, 'rgba(214, 224, 244, .5)'); c.addColorStop(.6, 'rgba(140, 156, 190, .16)'); c.addColorStop(1, 'rgba(20, 25, 40, .2)'); g.fillStyle = c; g.beginPath(); g.arc(x, y, z, 0, TAU); g.fill(); }
  if (lit > .02) { const l = g.createRadialGradient(0, 0, 0, 0, 0, r); l.addColorStop(0, `rgba(236, 244, 255, ${.9 * lit})`); l.addColorStop(.5, `rgba(170, 200, 255, ${.4 * lit})`); l.addColorStop(1, 'rgba(150, 190, 255, 0)'); g.fillStyle = l; g.fillRect(-r * 1.3, -r * 1.3, r * 2.6, r * 2.6); }
  g.restore();
}
/** Костяная рука: указательный вытянут вдоль x, остриё в нуле. bend — фаланги сжались. @param {G} g @param {number} s толщина кости @param {number} bend */
export function boneFinger(g, s, bend) {
  const bone = (/** @type {number} */ x0, /** @type {number} */ y0, /** @type {number} */ x1, /** @type {number} */ y1, /** @type {number} */ w) => { g.lineCap = 'round'; for (const [k, c] of /** @type {[number, string][]} */ ([[2.6, '#241d2e'], [0, '#cfc4d6']])) { g.strokeStyle = g.fillStyle = c; g.lineWidth = w * .62 + k; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); for (const [x, y] of [[x0, y0], [x1, y1]]) { g.beginPath(); g.arc(x, y, w * .5 + k * .5, 0, TAU); g.fill(); } } g.strokeStyle = 'rgba(255, 252, 255, .8)'; g.lineWidth = w * .18; g.beginPath(); g.moveTo(mix(x0, x1, .15), mix(y0, y1, .15) - w * .14); g.lineTo(mix(x0, x1, .85), mix(y0, y1, .85) - w * .14); g.stroke(); };
  for (let i = 3; i > 0; i--) { const y = s * i * 1.25, k = -s * (7.6 + i * .5); bone(-s * 14, y * .7 + s * .6, k, y, s); bone(k, y, k + s * 2.4, y + s * (1.1 + bend), s * .92); bone(k + s * 2.4, y + s * (1.1 + bend), k + s * .5, y + s * (2.1 + bend), s * .8); }
  bone(-s * 14, 0, -s * 8.4, -s * .1, s * 1.1); bone(-s * 8.4, -s * .1, -s * 4.5, -s * (.9 + bend * .6), s * 1.04); bone(-s * 4.5, -s * (.9 + bend * .6), -s * 1.7, -s * .3, s * .94); poly(g, [[0, 0], [-s * 1.9, -s * .74], [-s * 1.7, s * .22]], true); ink(g, '#efe7f4', 1.5, '#241d2e');
  bone(-s * 12.6, -s * .9, -s * 8.6, -s * 2.6, s); bone(-s * 8.6, -s * 2.6, -s * 6.2, -s * 2.4, s * .86);
}

// ── ПРИРОДА, ОБМАН, МАГИЯ, КУЗНЯ ──

/** Лист лопуха, черешок в нуле, растёт вверх: grow 0…1, bow — прогнулся под ударом. @param {G} g @param {number} r @param {number} grow @param {number} bow @param {string[]} [c] свет, тело, тень, жилка */
export function burdock(g, r, grow, bow, c = ['#a9d86a', '#5f9f3a', '#2f6328', '#d9f2a4']) {
  if (grow <= .02) return; g.save(); g.scale(grow, grow * (1 - .3 * bow)); g.beginPath(); g.moveTo(0, 0); const e = [[-.5, .16], [-1, -.1], [-1.12, -.62], [-.86, -1.06], [-.4, -1.32], [0, -1.62], [.4, -1.32], [.86, -1.06], [1.12, -.62], [1, -.1], [.5, .16], [0, 0]]; let [px, py] = [0, 0]; e.forEach(([x, y], i) => { const X = x * r, Y = y * r, w = i % 2 ? 1.06 : 1.16; g.quadraticCurveTo((px + X) / 2 * w, (py + Y) / 2 * w - r * .02, X, Y); px = X; py = Y; }); g.closePath(); ink(g, wash(g, -r, -r * 1.4, r * .7, r * .1, [c[0], c[1], c[2]]), 1.8, '#173415');
  g.strokeStyle = c[3]; g.lineCap = 'round'; g.lineWidth = Math.max(1.4, r * .045); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r * 1.36); g.stroke(); g.lineWidth = Math.max(1, r * .026); for (const s of [-1, 1]) for (const [y, x1, y1] of [[-.12, .74, -.26], [-.42, .84, -.78], [-.78, .5, -1.12]]) { g.beginPath(); g.moveTo(0, y * r); g.quadraticCurveTo(s * x1 * r * .5, (y + y1) * r * .5 - r * .02, s * x1 * r, y1 * r); g.stroke(); } g.restore();
}
/** Печать отречения: два обода, между ними клинья и глифы, поворачиваются врозь. Плоская, лежит под углом tilt (1 анфас). @param {G} g @param {number} r @param {number} a @param {number} tilt @param {number} al */
export function seal(g, r, a, tilt, al) {
  if (al <= .01) return; g.save(); g.scale(1, tilt); g.globalAlpha *= al; const lay2 = (/** @type {() => void} */ f, /** @type {number} */ w) => { for (const [k, c] of /** @type {[number, string][]} */ ([[w + 3, 'rgba(24, 16, 62, .75)'], [w, '#8f86ff'], [w * .42, '#f4f0ff']])) { g.strokeStyle = c; g.lineWidth = k; f(); g.stroke(); } };
  lay2(() => { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.moveTo(r * .7, 0); g.arc(0, 0, r * .7, 0, TAU); }, 2.2);
  g.rotate(a); lay2(() => { g.beginPath(); for (let i = 0; i < 10; i++) { const b = i / 10 * TAU, C = Math.cos(b), N = Math.sin(b), u = (/** @type {number} */ z, /** @type {number} */ s) => { const R = r * (.85 + z * .1); return /** @type {P} */ ([C * R - N * s * r * .1, N * R + C * s * r * .1]); }; const k = i % 5; const s = [[[-1, -1], [1, 0], [-1, 1]], [[-1, 0], [1, 0], [0, 1]], [[1, -1], [-1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, 1], [-1, 1], [1, -1]], [[1, 0], [0, -1], [-1, 0], [0, 1], [1, 0]]][k]; s.forEach(([z, y], j) => { const [x, Y] = u(z, y); if (j) g.lineTo(x, Y); else g.moveTo(x, Y); }); } }, 1.7);
  g.rotate(-a * 2.2); lay2(() => { g.beginPath(); for (let i = 0; i <= 4; i++) { const b = i * TAU / 4 + .4; if (i) g.lineTo(Math.cos(b) * r * .66, Math.sin(b) * r * .66); else g.moveTo(Math.cos(b) * r * .66, Math.sin(b) * r * .66); } }, 1.9); g.restore();
}
/** Заклёпка: шляпка в нуле. heat — раскалена. @param {G} g @param {number} r @param {number} heat @param {number} [flat] */
export function rivet(g, r, heat, flat = 1) {
  g.save(); g.scale(flat, 1); g.beginPath(); g.arc(0, 0, r, 0, TAU); ink(g, heat > .5 ? wash(g, -r, -r, r, r, ['#fff7d8', '#ffb347', '#d1441a']) : heat > .15 ? wash(g, -r, -r, r, r, ['#ffb06a', '#b8391c', '#4c1712']) : wash(g, -r, -r, r, r, ['#f0f4fa', '#8f9bb0', '#434d5f']), 1.6, '#1c1512'); g.beginPath(); g.arc(-r * .3, -r * .34, r * .26, 0, TAU); g.fillStyle = 'rgba(255, 255, 255, .8)'; g.fill(); g.restore();
}
/** Кузнечный молот: боёк в нуле лицом вниз, рукоять вправо. @param {G} g @param {number} s */
export function hammer(g, s) {
  g.beginPath(); g.roundRect(s * .2, -s * .62, s * 1.9, s * .22, s * .08); ink(g, wash(g, 0, -s * .62, 0, -s * .4, ['#c98d52', '#5f3719']), 1.6, '#25140a');
  poly(g, [[-s * .42, 0], [-s * .46, -s * .2], [-s * .34, -s * .34], [-s * .34, -s * .72], [-s * .42, -s * .9], [-s * .2, -s * 1.04], [s * .2, -s * 1.04], [s * .42, -s * .9], [s * .34, -s * .72], [s * .34, -s * .34], [s * .46, -s * .2], [s * .42, 0]], true); ink(g, wash(g, -s * .4, 0, s * .4, 0, ['#e6ecf5', '#8793a8', '#3c4556']), 1.8);
  g.strokeStyle = 'rgba(255, 255, 255, .8)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-s * .24, -s * .94); g.lineTo(-s * .24, -s * .3); g.stroke();
}
/** Железный подсвечник на три рожка, низ в нуле: то, что отлилось. cool 0 — жидкий жар, 1 — остыл. @param {G} g @param {number} s рост @param {number} cool */
export function candelabra(g, s, cool) {
  const c = cool < .5 ? [[9, '#5a1a08'], [6, '#ff8a2c'], [2.4, '#fff3c4']] : [[8, '#1b1a22'], [5, '#76829a'], [1.8, '#e8eef8']], p = () => { g.beginPath(); g.moveTo(-s * .26, 0); g.quadraticCurveTo(0, -s * .16, 0, -s * .3); g.moveTo(s * .26, 0); g.quadraticCurveTo(0, -s * .16, 0, -s * .3); g.lineTo(0, -s * .86); for (const d of [-1, 1]) { g.moveTo(0, -s * .36); g.bezierCurveTo(d * s * .2, -s * .3, d * s * .44, -s * .36, d * s * .4, -s * .7); } for (const x of [-.4, 0, .4]) { const y = x ? -.7 : -.86; g.moveTo((x - .1) * s, y * s); g.lineTo((x + .1) * s, y * s); } };
  g.lineCap = g.lineJoin = 'round'; for (const [w, col] of /** @type {[number, string][]} */ (c)) { p(); g.lineWidth = w * s / 60; g.strokeStyle = col; g.stroke(); }
}
/** Нити инея, терновника или разряда: ветка с отростками растёт от нуля вдоль x. kind: cold, fire, elec. @param {G} g @param {number} L @param {number} grow @param {string} kind @param {number} seed @param {number} [a] */
export function sprig(g, L, grow, kind, seed, a = 1) {
  if (grow <= .02 || a <= .02) return; const N = 7, K = /** @type {Record<string, [number, string][]>} */ ({ cold: [[5.4, 'rgba(38, 74, 120, .8)'], [2.8, '#a9d6f7'], [1.1, '#ffffff']], fire: [[6, 'rgba(60, 18, 8, .85)'], [3.4, '#c8431b'], [1.3, '#ffd27a']], elec: [[5.6, 'rgba(40, 60, 170, .7)'], [2.6, '#9cc4ff'], [1.2, '#ffffff']] })[kind] || [];
  const at1 = (/** @type {number} */ q) => /** @type {P} */ ([L * q, kind === 'elec' ? (hash(seed + Math.round(q * 9)) - .5) * L * .16 * (q > 0 ? 1 : 0) : Math.sin(q * 3.2 + seed) * L * .1 * q]), main = Array.from({ length: 10 }, (_, i) => at1(i / 9 * grow));
  g.save(); g.globalAlpha *= a; g.lineCap = g.lineJoin = 'round';
  for (const [w, c] of K) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const [x, y] of main) g.lineTo(x, y); g.stroke(); g.lineWidth = w * .72; for (let i = 1; i < N; i++) { const q = i / N; if (q > grow) break; const [x, y] = at1(q), z = clamp((grow - q) * 4) * L * .34 * (1 - q * .7), b = kind === 'cold' ? [1.05, -1.05] : [(i % 2 ? 1 : -1) * (.7 + .5 * hash(seed + i))]; for (const u of b) { g.beginPath(); g.moveTo(x, y); if (kind === 'fire') g.quadraticCurveTo(x + Math.cos(u) * z * .2, y + Math.sin(u) * z * .9, x + Math.cos(u) * z * .8, y + Math.sin(u) * z * .8); else g.lineTo(x + Math.cos(u) * z, y + Math.sin(u) * z); g.stroke(); if (kind === 'cold' && z > 9) for (const e of [.45, .72]) { const X = x + Math.cos(u) * z * e, Y = y + Math.sin(u) * z * e; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + z * .24, Y + u * z * .03); g.stroke(); } } } }
  g.restore();
}
/** Клинок-обманка вдоль x: остриё в нуле, рукоять сзади. c — свет, тело, тень. @param {G} g @param {number} L @param {string[]} c */
export function stiletto(g, L, c) {
  poly(g, [[0, 0], [-L * .68, -L * .055], [-L * .68, L * .055]], true); ink(g, wash(g, 0, -L * .05, 0, L * .05, c), 1.5); g.strokeStyle = 'rgba(255, 255, 255, .75)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-L * .04, 0); g.lineTo(-L * .66, 0); g.stroke();
  g.beginPath(); g.roundRect(-L * .73, -L * .13, L * .055, L * .26, 2); ink(g, '#d8a850', 1.4, '#3a2408'); g.beginPath(); g.roundRect(-L * .97, -L * .042, L * .24, L * .084, 3); ink(g, '#4a2b52', 1.4); g.beginPath(); g.arc(-L, 0, L * .055, 0, TAU); ink(g, '#d8a850', 1.4, '#3a2408');
}
export { clamp, inn, mix, out, part };
