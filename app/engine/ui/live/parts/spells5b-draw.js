// Рисунки части «Заклинания 5 круга, половина вторая»: существа и вещи. Сами ничего не двигают. Сцены: spells5b-*.js.
import { mix } from '../kit.js';
import { limb } from '../../roll-fx/draw.js';
import { at, DARK, flame, hash, ink, poly, TAU } from './druid-draw.js';
import { line } from './spells2a-draw.js';
import { ember, stroke } from './spells3b-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */

/** Переход цвета. @param {G} g @param {number} x0 @param {number} y0 @param {number} x1 @param {number} y1 @param {string[]} c */
export const wash = (g, x0, y0, x1, y1, c) => { const l = g.createLinearGradient(x0, y0, x1, y1); c.forEach((v, i) => l.addColorStop(i / (c.length - 1), v)); return l; };
/** Плавная кривая через точки. @param {G} g @param {number[][]} p @param {boolean} [shut] */
export function curve(g, p, shut = false) {
  const n = p.length, m = (/** @type {number[]} */ a, /** @type {number[]} */ b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; g.beginPath();
  if (shut) { const s = m(p[n - 1], p[0]); g.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const e = m(p[i], p[(i + 1) % n]); g.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); } g.closePath(); return; }
  g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < n - 1; i++) { const e = m(p[i], p[i + 1]); g.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); } g.lineTo(p[n - 1][0], p[n - 1][1]);
}

// ── КОГО ПОЗВАЛИ ──

/** Стихии: свет, тело, глубина, край, свет на листе, вещество клуба. @type {Record<string, {c: string[], rgb: string, puff: string}>} */
export const ELEMENT = {
  fire: { c: ['#fff3b4', '#ff9a34', '#c93a16', '#5c1408'], rgb: '255, 150, 60', puff: 'fire' },
  water: { c: ['#eafcff', '#64b8dc', '#22648f', '#0d2c49'], rgb: '110, 200, 240', puff: 'water' },
  earth: { c: ['#d9c39c', '#927757', '#594431', '#271c14'], rgb: '220, 180, 110', puff: 'dust' },
  air: { c: ['#ffffff', '#c3d6ea', '#8199ba', '#3c4d6b'], rgb: '210, 230, 255', puff: 'fog' },
};
/** Мягкая рука от плеча до кисти: круглая, без углов. @param {G} g @param {P[]} l плечо, локоть, кисть @param {number} w @param {string[]} c тело, свет, край */
export function arm(g, l, w, [body, light, edge]) {
  const [a, e, p] = l, path = (/** @type {number} */ d) => { g.beginPath(); g.moveTo(a[0] + d, a[1] - d); g.quadraticCurveTo(e[0] * 1.24 - (a[0] + p[0]) * .12 + d, e[1] * 1.24 - (a[1] + p[1]) * .12 - d, p[0] + d, p[1] - d); };
  g.lineCap = g.lineJoin = 'round'; for (const [q, c, d] of /** @type {[number, string, number][]} */ ([[w + 3.2, edge, 0], [w, body, 0], [w * .34, light, w * .16]])) { path(d); g.lineWidth = q; g.strokeStyle = c; g.stroke(); }
}

/**
 * Элементаль по пояс вырастает из нуля: h — рост, up — сколько встал, arms — руки (0 вниз, 1 подняты), bow — кивок вперёд.
 * @param {G} g @param {string} kind @param {number} h @param {number} t @param {number} up @param {number} arms @param {number} bow
 */
export function elemental(g, kind, h, t, up, arms, bow) {
  if (up <= .02) return; const { c } = ELEMENT[kind], H = h * up, w = h * .3 * (.55 + .45 * up), sway = Math.sin(t / 170) * h * .015, hx = sway + bow * h * .1, hy = -H * ((kind === 'earth' ? .76 : .86) - bow * .1);
  g.lineJoin = g.lineCap = 'round';
  const hand = (/** @type {number} */ s) => { const e = [s * w * mix(1.35, 1.5, arms), -H * mix(.42, .7, arms) + Math.sin(t / 140 + s) * h * .012], p = [s * w * mix(1.25, 1.35, arms) + bow * h * .12, -H * mix(.12, 1.06, arms) + Math.sin(t / 110 + s) * h * .02]; return /** @type {P[]} */ ([[s * w * .72, -H * .66], e, p]); };
  if (kind === 'earth') { // глыбы: каждая сама по себе и чуть ходит
    const rock = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r, /** @type {number} */ i) => { const a = hash(i) * 6 + Math.sin(t / 200 + i) * .04, p = Array.from({ length: 7 }, (_, j) => { const b = j / 7 * TAU + a, q = r * (.8 + .32 * hash(i * 7 + j)); return [x + Math.cos(b) * q, y + Math.sin(b) * q * .9]; }); poly(g, p, true); ink(g, wash(g, x - r * .4, y - r, x + r * .4, y + r, [c[0], c[1], c[2]]), 1.7, c[3]); poly(g, [p[4], p[5], [x, y - r * .1]], false); g.strokeStyle = 'rgba(255, 240, 206, .45)'; g.lineWidth = 1.3; g.stroke(); };
    for (const s of [-1, 1]) { const [a, b, p] = hand(s); rock(mix(a[0], b[0], .6), mix(a[1], b[1], .6), w * .32, 11 + s); rock(b[0], b[1], w * .3, 15 + s); rock(p[0], p[1], w * .42, 21 + s); }
    rock(-w * .45, -H * .12, w * .55, 1); rock(w * .5, -H * .1, w * .52, 2); rock(0, -H * .3, w * .7, 3); rock(-w * .4, -H * .52, w * .52, 4); rock(w * .42, -H * .54, w * .54, 5); rock(hx, hy, w * .46, 6);
    for (const s of [-1, 1]) ember(g, hx + s * w * .16, hy, w * .085, '255, 196, 90'); return;
  }
  if (kind === 'fire') {
    for (const s of [-1, 1]) { const l = hand(s); limb(g, l, h * .16, [c[2], c[1], c[3]]); limb(g, l, h * .08, [c[1], c[0], '']); at(g, l[2][0], l[2][1] + h * .05, 0, 1, 1, () => flame(g, h * .06, h * .2, t + s * 90, [c[2], c[1], '#ffd76a', c[0]])); }
    at(g, 0, 0, 0, 1, 1, () => { flame(g, w * 1.05, H * .8, t, [c[3], c[2], c[1], '#ffd76a'], bow * .2); }); at(g, hx, hy + h * .16, 0, 1, 1, () => flame(g, w * .5, h * .36, t + 60, [c[2], c[1], '#ffd76a', c[0]], bow * .2));
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(hx + s * w * .07, hy + h * .05); g.lineTo(hx + s * w * .3, hy - h * .005); g.lineTo(hx + s * w * .24, hy + h * .075); g.closePath(); g.fillStyle = '#5a0f06'; g.fill(); } return;
  }
  if (kind === 'water') {
    for (const s of [-1, 1]) arm(g, hand(s), h * .1, [c[1], c[0], c[3]]);
    const rim = Math.sin(t / 90) * h * .012; curve(g, [[-w * 1.25, 0], [-w * .8, -H * .2], [-w * .62, -H * .42], [-w * .95, -H * .66 + rim], [-w * .36, -H * .74], [hx - w * .38, hy - h * .02], [hx, hy - h * .13], [hx + w * .38, hy - h * .02], [w * .36, -H * .74], [w * .95, -H * .66 - rim], [w * .62, -H * .42], [w * .8, -H * .2], [w * 1.25, 0]], true); ink(g, wash(g, 0, -H, 0, 0, [c[0], c[1], c[2]]), 1.8, c[3]);
    g.strokeStyle = 'rgba(234, 252, 255, .7)'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { const y = -H * (((i / 4 + t / 1500) % 1) * .62 + .06), W = w * (.5 + .3 * Math.abs(y / H - -.3)); g.globalAlpha = .75; g.beginPath(); g.moveTo(-W, y); g.quadraticCurveTo(0, y + h * .05, W * .7, y - h * .02); g.stroke(); } g.globalAlpha = 1;
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(hx + s * w * .16, hy, w * .08, w * .1, 0, 0, TAU); g.fillStyle = c[3]; g.fill(); } return;
  }
  // воздух: витки вихря, руки струями
  for (let i = 9; i--;) { const q = i / 8, y = -H * .74 * q, W = w * mix(.22, 1.1, q ** .7), x = Math.sin(t / 120 - q * 3) * h * .03 * (1 - q); g.beginPath(); g.ellipse(x, y, W, W * .3, 0, 0, TAU); g.globalAlpha = .82; ink(g, wash(g, -W, y, W, y, [c[2], c[0], c[1]]), 1.2, c[3]); g.globalAlpha = 1; const a = t / 90 + i; g.beginPath(); g.ellipse(x, y, W * .84, W * .22, 0, a, a + 2.2); g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.stroke(); }
  for (const s of [-1, 1]) arm(g, hand(s), h * .075, [c[1], c[0], c[3]]);
  g.beginPath(); g.ellipse(hx, hy, w * .36, w * .4, 0, 0, TAU); ink(g, wash(g, 0, hy - w * .4, 0, hy + w * .4, [c[0], c[1]]), 1.6, c[3]); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(hx + s * w * .14, hy, w * .07, w * .1, 0, 0, TAU); g.fillStyle = c[3]; g.fill(); }
}

/** Дьявол по пояс, лицом к нам, низ в нуле: up — вылез, wing — крылья раскрыты, jaw — рёв, pull — рвётся вбок (−1…1). @param {G} g @param {number} h @param {number} t @param {number} up @param {number} wing @param {number} jaw @param {number} pull */
export function devil(g, h, t, up, wing, jaw, pull) {
  if (up <= .02) return; const C = ['#ff9a6a', '#c02f2c', '#6e1220', '#26060e'], H = h * up, w = h * .24; g.save(); g.transform(1, 0, -pull * .22, 1, 0, 0); g.lineJoin = g.lineCap = 'round';
  for (const s of [-1, 1]) { const f = Math.sin(t / 130) * .05, T = [s * h * mix(.3, .86, wing), -H * (mix(.7, 1.12, wing) + f)], E = [s * h * mix(.22, .42, wing), -H * mix(.9, 1.14, wing)]; g.beginPath(); g.moveTo(s * w * .5, -H * .62); g.lineTo(E[0], E[1]); g.lineTo(T[0], T[1]); const low = [[mix(T[0], s * w * .4, .1), -H * .52], [mix(T[0], s * w * .4, .45), -H * .36], [s * w * .5, -H * .3]]; let [px, py] = T; for (const [x, y] of low) { g.quadraticCurveTo(mix(px, x, .65), mix(py, y, .35) - h * .05, x, y); [px, py] = [x, y]; } g.closePath(); ink(g, wash(g, 0, -H * 1.1, 0, -H * .3, [C[2], '#8e1b26', C[2]]), 1.7, C[3]); g.strokeStyle = C[3]; g.lineWidth = 1.5; for (const p of low.slice(0, 2)) { g.beginPath(); g.moveTo(E[0], E[1]); g.lineTo(p[0], p[1]); g.stroke(); } }
  for (const s of [-1, 1]) { const e = /** @type {P} */ ([s * w * 1.6, -H * .4]), p = /** @type {P} */ ([s * w * 1.25, -H * .1 - h * .02]); arm(g, [[s * w * .8, -H * .6], e, p], h * .1, [C[1], C[0], C[3]]); for (let i = -1; i < 2; i++) stroke(g, [p, [p[0] + i * h * .035, p[1] + h * .07]], h * .022, '#f2dfc0'); }
  curve(g, [[-w * .7, 0], [-w * .72, -H * .3], [-w * 1.2, -H * .62], [-w * .4, -H * .72], [w * .4, -H * .72], [w * 1.2, -H * .62], [w * .72, -H * .3], [w * .7, 0]], true); ink(g, wash(g, -w, -H * .7, w, 0, [C[0], C[1], C[2]]), 1.8, C[3]);
  g.strokeStyle = 'rgba(60, 8, 16, .65)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-w * .7, -H * .52); g.quadraticCurveTo(-w * .3, -H * .42, 0, -H * .5); g.quadraticCurveTo(w * .3, -H * .42, w * .7, -H * .52); g.moveTo(0, -H * .5); g.lineTo(0, -H * .22); g.stroke();
  const y = -H * .82; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * w * .16, y - h * .08); g.bezierCurveTo(s * w * .7, y - h * .1, s * w * .98, y - h * .2, s * w * .7, y - h * .36); g.bezierCurveTo(s * w * .74, y - h * .22, s * w * .5, y - h * .14, s * w * .42, y - h * .02); g.closePath(); ink(g, wash(g, 0, y, 0, y - h * .36, ['#4a3030', '#f0dcb4']), 1.5, C[3]); }
  g.beginPath(); g.moveTo(-w * .46, y - h * .06); g.quadraticCurveTo(0, y - h * .16, w * .46, y - h * .06); g.lineTo(w * .4, y + h * .06); g.lineTo(0, y + h * (.14 + .07 * jaw)); g.lineTo(-w * .4, y + h * .06); g.closePath(); ink(g, wash(g, 0, y - h * .12, 0, y + h * .16, [C[0], C[1]]), 1.7, C[3]);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * w * .08, y + h * .015); g.lineTo(s * w * .34, y - h * .035); g.lineTo(s * w * .28, y + h * .025); g.closePath(); g.fillStyle = '#ffe46a'; g.fill(); }
  g.beginPath(); g.moveTo(-w * .2, y + h * .06); g.lineTo(w * .2, y + h * .06); g.lineTo(0, y + h * (.075 + .085 * jaw)); g.closePath(); g.fillStyle = '#2a0410'; g.fill(); g.fillStyle = '#fff1d6'; for (const s of [-1, 1]) { poly(g, [[s * w * .15, y + h * .058], [s * w * .07, y + h * .058], [s * w * .11, y + h * .098]], true); g.fill(); }
  g.beginPath(); g.ellipse(0, -H * .69, w * .4, h * .035, 0, 0, TAU); g.strokeStyle = '#10131c'; g.lineWidth = h * .046; g.stroke(); g.strokeStyle = '#8b97ad'; g.lineWidth = h * .024; g.stroke(); g.restore();
}

/** Скрипка: дека в нуле, гриф вправо-вверх; bow −1…1 — где смычок. @param {G} g @param {number} s @param {number} bow */
export function fiddle(g, s, bow) {
  at(g, 0, 0, -.5, 1, 1, () => { curve(g, [[-s * .52, 0], [-s * .44, -s * .24], [-s * .18, -s * .2], [0, -s * .12], [s * .16, -s * .18], [s * .32, -s * .1], [s * .34, 0], [s * .32, s * .1], [s * .16, s * .18], [0, s * .12], [-s * .18, s * .2], [-s * .44, s * .24]], true); ink(g, wash(g, 0, -s * .24, 0, s * .24, ['#e79a4e', '#a5521f', '#6b2d10']), 1.5); poly(g, [[s * .1, -s * .03], [s * .92, -s * .02], [s * .92, s * .02], [s * .1, s * .03]], true); ink(g, '#2a1b16', 1.1); g.strokeStyle = '#f2e6cc'; g.lineWidth = .8; for (const y of [-.012, .012]) { g.beginPath(); g.moveTo(-s * .3, s * y); g.lineTo(s * .9, s * y); g.stroke(); } });
  at(g, bow * s * .4, -bow * s * .1, .75, 1, 1, () => { line(g, [[-s * .75, 0], [s * .75, 0]], [[3.6, DARK], [1.8, '#c98d4e']]); line(g, [[-s * .72, s * .05], [s * .72, s * .05]], [[1.2, '#fff6e0']]); });
}

/** Сила: свет, тело, глубина, край. */
export const FORCE = ['#ffffff', '#c9bcff', '#8a72ee', '#33256e'];
/**
 * Огромная рука из силы, ладонью к нам, запястье в нуле, пальцы вверх. curl(i) — насколько согнут палец (0 прямой, 1 в кулаке), i 0 — большой.
 * grow — докуда проступила. @param {G} g @param {number} s ширина ладони @param {(i: number) => number} curl @param {number} grow @param {number} [m] левая или правая
 */
export function bigHand(g, s, curl, grow, m = 1) {
  const [A, B, C, D] = FORCE, H = s * 2.35; g.save(); g.scale(m, 1); g.lineJoin = g.lineCap = 'round'; if (grow < 1) { g.beginPath(); g.rect(-s * 2, -H * grow, s * 4, H * 1.4); g.clip(); }
  const body = wash(g, -s * .6, -H, s * .6, 0, [A, B, C]);
  // пальцы за ладонью, согнутые ложатся на неё спереди
  const finger = (/** @type {number} */ i) => { const u = (i - 2.5) / 1.5, x = u * s * .39, q = curl(i), L = s * [0, .92, 1.08, 1, .78][i], W = s * .235, y0 = -s * 1.02 + Math.abs(u) * s * .05, a = u * .13 * (1 - q); at(g, x, y0, a, 1, 1, () => { const h = L * (1 - q) + W * .5; if (q < .5) { g.beginPath(); g.roundRect(-W / 2, -h, W, h + W * .6, W * .5); ink(g, body, 2, D); g.strokeStyle = 'rgba(51, 37, 110, .55)'; g.lineWidth = 1.5; for (const z of [.36, .68]) { g.beginPath(); g.moveTo(-W * .34, -h * z); g.quadraticCurveTo(0, -h * z + W * .14, W * .34, -h * z); g.stroke(); } } else { const k = (q - .5) * 2; g.beginPath(); g.roundRect(-W * .53, -W * .5, W * 1.06, W * .6 + L * .42 * k, W * .46); ink(g, wash(g, 0, -W, 0, L * .5, [A, B]), 2, D); } }); };
  for (let i = 1; i < 5; i++) if (curl(i) < .5) finger(i);
  g.beginPath(); g.moveTo(-s * .3, s * .12); g.bezierCurveTo(-s * .34, -s * .2, -s * .6, -s * .42, -s * .58, -s * .9); g.quadraticCurveTo(-s * .54, -s * 1.12, 0, -s * 1.14); g.quadraticCurveTo(s * .54, -s * 1.12, s * .58, -s * .9); g.bezierCurveTo(s * .6, -s * .42, s * .34, -s * .2, s * .3, s * .12); g.closePath(); ink(g, body, 2, D);
  g.strokeStyle = 'rgba(51, 37, 110, .5)'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(-s * .44, -s * .78); g.quadraticCurveTo(0, -s * .58, s * .46, -s * .84); g.moveTo(-s * .4, -s * .54); g.quadraticCurveTo(0, -s * .5, s * .22, -s * .2); g.stroke();
  for (let i = 1; i < 5; i++) if (curl(i) >= .5) finger(i);
  const q = curl(0); at(g, -s * .46, -s * .42, mix(-.85, .95, q), 1, 1, () => { const L = s * mix(.86, .74, q), W = s * .28; g.beginPath(); g.roundRect(-W / 2, -L, W, L + W * .5, W * .5); ink(g, wash(g, 0, -L, 0, 0, [A, B]), 2, D); });
  g.restore();
}

/** Небожитель в рост, ступни в нуле: wing — крылья раскрыты, act — натянул лук или занёс булаву. kind: avenger, defender. @param {G} g @param {number} h @param {string} kind @param {number} t @param {number} wing @param {number} act @param {number} [cover] щит вперёд */
export function angel(g, h, kind, t, wing, act, cover = 0) {
  const C = ['#fffdf2', '#ffe5a0', '#d79c3e', '#6a4410']; g.lineJoin = g.lineCap = 'round';
  for (const s of [-1, 1]) for (const row of [0, 1]) for (let i = 7; i--;) { const q = i / 6, a = mix(mix(1.35, 1.75, q), mix(.75, -1.05, q), wing) + Math.sin(t / 170) * .05 * q, L = h * (row ? .3 : .58) * mix(.62, 1, q) * mix(.72, 1, wing); at(g, s * h * (.05 + .1 * q * wing), -h * (.66 + .05 * q * wing), 0, s, 1, () => { g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * .5, -L * .15, L, 0); g.quadraticCurveTo(L * .6, L * .14, 0, L * .07); g.closePath(); ink(g, wash(g, 0, 0, L, 0, [C[2], C[1], '#ffffff']), 1.1, C[3]); }); }
  g.beginPath(); g.moveTo(-h * .09, -h * .7); g.bezierCurveTo(-h * .06, -h * .5, -h * .16, -h * .2, -h * .2, 0); for (let i = 1; i < 6; i++) g.quadraticCurveTo(mix(-h * .2, h * .2, (i - .5) / 5), i % 2 ? -h * .035 : h * .02, mix(-h * .2, h * .2, i / 5), 0); g.bezierCurveTo(h * .16, -h * .2, h * .06, -h * .5, h * .09, -h * .7); g.closePath(); ink(g, wash(g, -h * .1, -h * .7, h * .1, 0, [C[0], C[1], C[2]]), 1.6, C[3]);
  g.strokeStyle = 'rgba(150, 100, 30, .55)'; g.lineWidth = 1.4; for (const x of [-.07, 0, .07]) { g.beginPath(); g.moveTo(h * x * .5, -h * .42); g.lineTo(h * x * 1.5, -h * .04); g.stroke(); } g.beginPath(); g.moveTo(-h * .075, -h * .46); g.quadraticCurveTo(0, -h * .42, h * .075, -h * .46); g.strokeStyle = C[2]; g.lineWidth = h * .024; g.stroke();
  if (kind === 'avenger') { // лук в вытянутой руке, другая тянет тетиву к щеке
    const x = h * .34, y = -h * .64, pull = x - h * .36 * act; g.beginPath(); g.moveTo(x - h * .09, y - h * .34); g.quadraticCurveTo(x + h * .13, y - h * .12, x + h * .02, y); g.quadraticCurveTo(x + h * .13, y + h * .12, x - h * .09, y + h * .34); for (const [lw, c] of /** @type {[number, string][]} */ ([[h * .05, C[3]], [h * .032, C[1]], [h * .012, '#ffffff']])) { g.strokeStyle = c; g.lineWidth = lw; g.stroke(); }
    line(g, [[x - h * .09, y - h * .34], [pull - h * .09, y], [x - h * .09, y + h * .34]], [[1.5, '#fff6d0']]); if (act > .05) line(g, [[pull - h * .09, y], [x + h * .14, y]], [[5, 'rgba(255, 214, 110, .55)'], [2.4, '#ffffff']]);
    limb(g, [[h * .07, -h * .66], [h * .2, -h * .63], [x, y]], h * .075, [C[1], C[0], C[3]]); limb(g, [[-h * .07, -h * .66], [-h * .17, -h * .6], [mix(-h * .1, pull - h * .1, 1), y]], h * .075, [C[1], C[0], C[3]]);
  } else {
    const a = mix(.5, -2.1, act), hx = h * .17 + Math.cos(a) * h * .12, hy = -h * .6 + Math.sin(a) * h * .14; at(g, hx, hy, a - .1, 1, 1, () => { line(g, [[-h * .05, 0], [h * .3, 0]], [[h * .045, C[3]], [h * .026, C[2]]]); for (let i = 0; i < 5; i++) { poly(g, [[h * .28, 0], [h * .3 + Math.cos(i * 1.25) * h * .1, Math.sin(i * 1.25) * h * .1], [h * .34, 0]], true); ink(g, C[1], 1.1, C[3]); } g.beginPath(); g.arc(h * .31, 0, h * .058, 0, TAU); ink(g, '#ffffff', 1.4, C[3]); }); limb(g, [[h * .07, -h * .66], [h * .17, -h * .56], [hx, hy]], h * .08, [C[1], C[0], C[3]]);
    at(g, -h * mix(.19, .24, cover), -h * mix(.44, .5, cover), 0, mix(.75, 1.25, cover), mix(1, 1.25, cover), () => { g.beginPath(); g.moveTo(-h * .13, -h * .17); g.quadraticCurveTo(0, -h * .22, h * .13, -h * .17); g.bezierCurveTo(h * .14, h * .04, h * .06, h * .14, 0, h * .2); g.bezierCurveTo(-h * .06, h * .14, -h * .14, h * .04, -h * .13, -h * .17); g.closePath(); ink(g, wash(g, -h * .12, -h * .2, h * .12, h * .2, ['#ffffff', C[1], C[2]]), 2, C[3]); line(g, [[0, -h * .15], [0, h * .13]], [[h * .02, C[2]]]); line(g, [[-h * .09, -h * .06], [h * .09, -h * .06]], [[h * .02, C[2]]]); });
  }
  g.beginPath(); g.ellipse(0, -h * .8, h * .062, h * .076, 0, 0, TAU); ink(g, C[0], 1.5, C[3]); g.beginPath(); g.moveTo(-h * .07, -h * .78); g.quadraticCurveTo(-h * .09, -h * .9, 0, -h * .9); g.quadraticCurveTo(h * .09, -h * .9, h * .07, -h * .78); g.quadraticCurveTo(h * .04, -h * .85, 0, -h * .85); g.quadraticCurveTo(-h * .04, -h * .85, -h * .07, -h * .78); ink(g, C[2], 1.2, C[3]);
  g.beginPath(); g.ellipse(0, -h * .95, h * .1, h * .028, 0, 0, TAU); g.strokeStyle = 'rgba(255, 214, 110, .5)'; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#fff8dc'; g.lineWidth = 2.4; g.stroke();
}
/** Золотой реликварий: низ в нуле, крышка открыта на open. @param {G} g @param {number} s @param {number} open */
export function reliquary(g, s, open) {
  const gold = wash(g, 0, -s * .6, 0, 0, ['#fff0b0', '#e3ab43', '#99641c']); at(g, -s * .52, -s * .5, -open * 1.9, 1, 1, () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(s * .16, -s * .34); g.lineTo(s * .88, -s * .34); g.lineTo(s * 1.04, 0); g.closePath(); ink(g, gold, 1.7, '#4c2c0a'); line(g, [[s * .52, -s * .34], [s * .52, -s * .56]], [[4.4, '#4c2c0a'], [2.4, '#ffe28a']]); line(g, [[s * .43, -s * .48], [s * .61, -s * .48]], [[4.4, '#4c2c0a'], [2.4, '#ffe28a']]); });
  g.beginPath(); g.roundRect(-s * .52, -s * .5, s * 1.04, s * .5, 3); ink(g, gold, 1.8, '#4c2c0a'); for (const x of [-.3, 0, .3]) { g.beginPath(); g.moveTo(s * (x - .1), -s * .08); g.lineTo(s * (x - .1), -s * .28); g.quadraticCurveTo(s * x, -s * .42, s * (x + .1), -s * .28); g.lineTo(s * (x + .1), -s * .08); g.closePath(); ink(g, x ? '#7a3b1a' : '#b3263a', 1.1, '#4c2c0a'); }
}

// ── ВЕЩИ ──

/** Полоска слоновой кости вдоль x, на ней резьба. @param {G} g @param {number} L @param {number} b @param {number} lit */
export function ivory(g, L, b, lit) {
  g.beginPath(); g.roundRect(-L / 2, -b, L, b * 2, b * .7); ink(g, wash(g, 0, -b, 0, b, ['#fffaf0', '#efe0bf', '#c3a878']), 1.6, '#5a4526'); const n = Math.max(3, Math.round(L / (b * 3.2)));
  g.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = mix(-L / 2 + b * 1.6, L / 2 - b * 1.6, i / (n - 1)); g.beginPath(); if (i % 3 === 0) g.arc(x, 0, b * .42, 0, TAU); else if (i % 3 === 1) { g.moveTo(x - b * .4, b * .45); g.lineTo(x, -b * .5); g.lineTo(x + b * .4, b * .45); } else { g.moveTo(x, -b * .5); g.lineTo(x, b * .5); g.moveTo(x - b * .4, 0); g.lineTo(x + b * .4, 0); } g.strokeStyle = lit > 0 ? `rgba(${Math.round(mix(122, 255, lit))}, ${Math.round(mix(88, 196, lit))}, ${Math.round(mix(48, 90, lit))}, 1)` : '#7a5830'; g.lineWidth = b * .24; g.stroke(); }
}

/** Легенда силуэтом, низ в нуле: 0 дракон, 1 крепость, 2 герой с поднятым мечом. @param {G} g @param {number} i @param {number} s @param {string | CanvasGradient} c */
export function legend(g, i, s, c) {
  g.fillStyle = c; g.strokeStyle = c; g.lineJoin = g.lineCap = 'round';
  if (i === 0) { g.beginPath(); g.moveTo(-s * .95, -s * .06); g.bezierCurveTo(-s * .5, s * .06, -s * .4, -s * .2, -s * .1, -s * .16); g.lineTo(-s * .16, 0); g.lineTo(s * .02, 0); g.lineTo(s * .06, -s * .14); g.quadraticCurveTo(s * .26, -s * .16, s * .3, 0); g.lineTo(s * .44, 0); g.quadraticCurveTo(s * .4, -s * .3, s * .3, -s * .38); g.bezierCurveTo(s * .34, -s * .6, s * .46, -s * .7, s * .56, -s * .72); g.lineTo(s * .9, -s * .6); g.lineTo(s * .74, -s * .72); g.lineTo(s * .92, -s * .74); g.quadraticCurveTo(s * .74, -s * .92, s * .54, -s * .88); g.lineTo(s * .4, -s * 1.02); g.lineTo(s * .42, -s * .84); g.bezierCurveTo(s * .2, -s * .74, s * .16, -s * .52, 0, -s * .44); g.lineTo(-s * .12, -s * .98); g.lineTo(-s * .72, -s * 1.08); g.quadraticCurveTo(-s * .52, -s * .84, -s * .66, -s * .64); g.quadraticCurveTo(-s * .44, -s * .66, -s * .4, -s * .44); g.bezierCurveTo(-s * .6, -s * .24, -s * .7, -s * .16, -s * .95, -s * .06); g.closePath(); g.fill(); return; }
  if (i === 1) { poly(g, [[-s * .9, 0], [-s * .6, -s * .24], [-s * .42, -s * .2], [-s * .42, -s * .62], [-s * .48, -s * .62], [-s * .48, -s * .74], [-s * .34, -s * .74], [-s * .34, -s * .68], [-s * .28, -s * .68], [-s * .28, -s * .74], [-s * .14, -s * .74], [-s * .14, -s * .44], [-s * .06, -s * .44], [-s * .06, -s * .94], [s * .08, -s * 1.22], [s * .22, -s * .94], [s * .22, -s * .5], [s * .34, -s * .5], [s * .34, -s * .82], [s * .44, -s * 1], [s * .54, -s * .82], [s * .54, -s * .2], [s * .9, 0]], true); g.fill(); line(g, [[s * .08, -s * 1.2], [s * .08, -s * 1.4], [s * .26, -s * 1.33]], [[2, /** @type {string} */ (c)]]); return; }
  g.beginPath(); g.moveTo(-s * .5, 0); g.quadraticCurveTo(-s * .2, -s * .18, s * .5, 0); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-s * .16, -s * .06); g.lineTo(-s * .1, -s * .44); g.bezierCurveTo(-s * .4, -s * .36, -s * .54, -s * .3, -s * .66, -s * .4); g.bezierCurveTo(-s * .5, -s * .6, -s * .36, -s * .82, -s * .1, -s * .84); g.lineTo(s * .06, -s * .84); g.lineTo(s * .2, -s * 1.02); g.lineTo(s * .28, -s * .96); g.lineTo(s * .14, -s * .7); g.lineTo(s * .1, -s * .44); g.lineTo(s * .2, -s * .06); g.lineTo(s * .08, -s * .06); g.lineTo(0, -s * .34); g.lineTo(-s * .06, -s * .06); g.closePath(); g.fill(); g.beginPath(); g.arc(-s * .02, -s * .94, s * .1, 0, TAU); g.fill(); poly(g, [[s * .2, -s * .98], [s * .4, -s * 1.52], [s * .46, -s * 1.6], [s * .46, -s * 1.5], [s * .28, -s * .96]], true); g.fill(); line(g, [[s * .15, -s * 1.08], [s * .36, -s * 1.02]], [[s * .05, /** @type {string} */ (c)]]);
}

/** Картинка памяти в рамке, середина в нуле: 0 костёр, 1 мечи, 2 дом под луной, 3 ссора, 4 дружба. s — высота. @param {G} g @param {number} i @param {number} s */
export function memory(g, i, s) {
  const w = s * .62, h = s * .5, sky = [['#2b2146', '#6a3a4e'], ['#7a2a26', '#c96a3c'], ['#14213f', '#3b5a86'], ['#4a1420', '#a32c30'], ['#2f6a5a', '#f0c978']][i]; g.save(); g.beginPath(); g.rect(-w, -h, w * 2, h * 2); g.fillStyle = wash(g, 0, -h, 0, h, sky); g.fill(); g.clip();
  const man = (/** @type {number} */ x, /** @type {string} */ c, /** @type {number} */ up) => { g.fillStyle = c; g.beginPath(); g.arc(x, h * .02, s * .1, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x - s * .13, h); g.quadraticCurveTo(x - s * .12, h * .26, x, h * .24); g.quadraticCurveTo(x + s * .12, h * .26, x + s * .13, h); g.fill(); line(g, [[x, h * .42], [x + up * s * .2, h * (.42 - Math.abs(up) * .3)]], [[s * .07, c]]); };
  if (i === 0) { at(g, 0, h * .74, 0, 1, 1, () => flame(g, s * .16, s * .5, 40, ['#c2401a', '#f58a2c', '#ffd15c', '#fff6cf'])); line(g, [[-s * .22, h * .8], [s * .22, h * .68]], [[4, '#2a160c']]); line(g, [[-s * .22, h * .68], [s * .22, h * .8]], [[4, '#3a2012']]); }
  if (i === 1) for (const m of [-1, 1]) { line(g, [[-m * s * .34, h * .72], [m * s * .32, -h * .7]], [[6, '#1a1016'], [3, '#e6ecf8']]); line(g, [[-m * s * .34, h * .28], [-m * s * .1, h * .62]], [[4.4, '#e6b04a']]); }
  if (i === 2) { g.beginPath(); g.arc(s * .3, -h * .42, s * .12, 0, TAU); g.fillStyle = '#fff4c8'; g.fill(); poly(g, [[-s * .34, h], [-s * .34, h * .1], [-s * .1, -h * .4], [s * .14, h * .1], [s * .14, h]], true); g.fillStyle = '#1a1626'; g.fill(); g.fillStyle = '#ffcf5e'; g.fillRect(-s * .18, h * .3, s * .14, s * .16); }
  if (i === 3) { man(-s * .3, '#1c0a10', 1); man(s * .3, '#1c0a10', -1); line(g, [[-s * .06, -h * .6], [s * .04, -h * .3], [-s * .05, -h * .2], [s * .06, h * .1]], [[3, '#ffd15c']]); }
  if (i === 4) { g.beginPath(); g.arc(0, h * .1, s * .28, Math.PI, 0); g.fillStyle = '#fff0b0'; g.fill(); man(-s * .16, '#153a34', .8); man(s * .16, '#153a34', -.8); }
  g.restore(); g.strokeStyle = '#fff2da'; g.lineWidth = 2; g.strokeRect(-w, -h, w * 2, h * 2);
}
/** Ножницы: ось в нуле, лезвия вверх; open — раскрыты. @param {G} g @param {number} s @param {number} open */
export function scissors(g, s, open) {
  for (const m of [-1, 1]) at(g, 0, 0, m * open * .45, 1, 1, () => { poly(g, [[-s * .06, s * .1], [-m * s * .01, -s * .8], [m * s * .1, -s * .1], [m * s * .06, s * .1]], true); ink(g, m > 0 ? '#eef3fb' : '#a9b6cc', 1.4); g.beginPath(); g.ellipse(-m * s * .2, s * .46, s * .15, s * .2, m * .5, 0, TAU); g.strokeStyle = DARK; g.lineWidth = s * .13; g.stroke(); g.strokeStyle = '#d8a13e'; g.lineWidth = s * .075; g.stroke(); line(g, [[0, s * .04], [-m * s * .13, s * .3]], [[s * .11, DARK], [s * .06, '#d8a13e']]); });
  g.beginPath(); g.arc(0, 0, s * .045, 0, TAU); ink(g, '#fff0b8', 1.2);
}

/** Стрела стоймя: оперение в нуле наверху, древко вниз на L. @param {G} g @param {number} L @param {number} b @param {string} c перо */
export function nock(g, L, b, c) {
  line(g, [[0, L], [0, 0]], [[b * 1.1, DARK], [b * .6, '#d9b27a']]); for (const m of [-1, 1]) { g.beginPath(); g.moveTo(0, b * .6); g.quadraticCurveTo(m * b * 2.3, b * .8, m * b * 2, b * 5); g.lineTo(0, b * 6.4); g.closePath(); ink(g, m > 0 ? c : '#f4ead2', 1.1); }
}
/** Колчан: горловина в нуле, вниз на h; n стрел, up(i) — насколько каждая вылезла. Рисуется в два приёма: сперва стрелы, потом кожа. @param {G} g @param {number} h @param {(i: number) => number} up */
export function quiver(g, h, up) {
  const w = h * .3; g.beginPath(); g.ellipse(0, 0, w, w * .3, 0, 0, TAU); ink(g, '#2a160c', 1.6);
  for (let i = 0; i < 5; i++) { const q = up(i); if (q <= 0) continue; const x = (i - 2) * w * .36; g.save(); g.beginPath(); g.rect(-w * 3, -h * 2, w * 6, h * 2 + w * .1); g.clip(); at(g, x, -h * .48 * q + w * .1, (i - 2) * .05, 1, 1, () => nock(g, h * .9, h * .045, i % 2 ? '#3f9a5c' : '#c8473a')); g.restore(); }
  g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(0, w * .5, w, 0); g.lineTo(w * .72, h * .92); g.quadraticCurveTo(0, h * 1.08, -w * .72, h * .92); g.closePath(); ink(g, wash(g, -w, 0, w, 0, ['#c78d52', '#8c5527', '#4c2a12']), 1.8); for (const y of [.12, .78]) { g.beginPath(); g.moveTo(-w * (1 - y * .26), h * y); g.quadraticCurveTo(0, h * y + w * .46, w * (1 - y * .26), h * y); g.strokeStyle = '#4a2a10'; g.lineWidth = h * .1; g.stroke(); g.strokeStyle = '#e9bd62'; g.lineWidth = h * .055; g.stroke(); }
  g.beginPath(); g.moveTo(-w * .3, h * .52); g.quadraticCurveTo(0, h * .3, w * .3, h * .52); g.quadraticCurveTo(0, h * .72, -w * .3, h * .52); g.strokeStyle = 'rgba(255, 226, 160, .7)'; g.lineWidth = 1.4; g.stroke();
}

/** Чьё тело растёт: 0 эльф, 1 дварф, 2 драконорождённый, 3 полурослик, 4 полуорк. Силуэт, ступни в нуле, s — рост человека. @param {G} g @param {number} i @param {number} s */
export function folk(g, i, s) {
  const [H, W, R] = [[1.02, .13, .085], [.68, .24, .12], [1.02, .21, .1], [.56, .14, .1], [1.05, .25, .1]][i], h = s * H, w = s * W, r = s * R, y = -h + r; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-w * .8, 0); g.lineTo(-w * .62, -h * .45); g.lineTo(-w, -h * .74); g.quadraticCurveTo(0, -h * .86, w, -h * .74); g.lineTo(w * .62, -h * .45); g.lineTo(w * .8, 0); g.lineTo(w * .2, 0); g.lineTo(0, -h * .34); g.lineTo(-w * .2, 0); g.closePath(); g.fill(); g.lineWidth = w * .42; for (const m of [-1, 1]) { g.beginPath(); g.moveTo(m * w * .9, -h * .7); g.lineTo(m * w * 1.24, -h * .36); g.stroke(); }
  g.beginPath(); g.ellipse(0, y, r, r * 1.12, 0, 0, TAU); g.fill();
  if (i === 0) for (const m of [-1, 1]) { poly(g, [[m * r * .7, y + r * .3], [m * r * 2.1, y - r * .9], [m * r * .8, y - r * .4]], true); g.fill(); }
  if (i === 1) { poly(g, [[-r, y], [r, y], [r * .5, y + r * 2.5], [0, y + r * 2.9], [-r * .5, y + r * 2.5]], true); g.fill(); }
  if (i === 2) { poly(g, [[r * .2, y - r * .7], [r * 2, y + r * .1], [r * 1.9, y + r * .6], [r * .3, y + r]], true); g.fill(); for (const a of [0, .5]) { poly(g, [[-r * .5, y - r * (.8 - a)], [-r * 1.9, y - r * (1.2 - a * 1.6)], [-r * .8, y - r * (.2 - a)]], true); g.fill(); } g.lineWidth = w * .5; g.beginPath(); g.moveTo(-w * .4, -h * .36); g.quadraticCurveTo(-w * 1.9, -h * .1, -w * 2.4, -h * .22); g.stroke(); }
  if (i === 3) for (let j = 0; j < 6; j++) { const a = Math.PI + j / 5 * Math.PI; g.beginPath(); g.arc(Math.cos(a) * r * .9, y + Math.sin(a) * r * .9, r * .42, 0, TAU); g.fill(); }
  if (i === 4) { poly(g, [[-r * .9, y + r * .3], [r * .9, y + r * .3], [r * 1.1, y + r * 1.2], [-r * 1.1, y + r * 1.2]], true); g.fill(); for (const m of [-1, 1]) { poly(g, [[m * r * .4, y + r * .5], [m * r * .85, y - r * .2], [m * r * .9, y + r * .6]], true); g.fill(); poly(g, [[m * r * .8, y], [m * r * 1.5, y - r * .5], [m * r * .8, y - r * .5]], true); g.fill(); } }
}
/** Бутон в рост: низ в нуле, h — высота, open — лепестки разошлись. front — передние лепестки или задние. @param {G} g @param {number} h @param {number} open @param {boolean} front */
export function bud(g, h, open, front) {
  const set = front ? [-1, 1, 0] : [-.6, .6, 0]; for (const u of set) { const a = u * mix(.12, 1.25, open) * (front ? 1 : .75), L = h * mix(1, front && !u ? .62 : .95, open), w = h * (front ? .34 : .3) * mix(1, .8, open); at(g, u * h * .06, 0, a, 1, !u && front ? mix(1, .5, open) : 1, () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w * 1.25, -L * .22, -w, -L * .78, 0, -L); g.bezierCurveTo(w, -L * .78, w * 1.25, -L * .22, 0, 0); g.closePath(); const al = front ? mix(.62, .95, open) : 1; g.save(); g.globalAlpha *= al; g.fillStyle = wash(g, 0, -L, 0, 0, front ? ['#ffd9ea', '#f08fb4', '#7fb35a'] : ['#e27ba4', '#a84a78', '#4f7d3c']); g.fill(); g.restore(); g.strokeStyle = '#4a1c36'; g.lineWidth = 1.7; g.stroke(); g.strokeStyle = 'rgba(255, 240, 248, .55)'; g.lineWidth = 1.2; for (const z of [-.45, 0, .45]) { g.beginPath(); g.moveTo(0, -L * .1); g.quadraticCurveTo(z * w * 1.3, -L * .5, z * w * .3, -L * .88); g.stroke(); } }); }
}

/** Проход в камне: проём w×h низом в нуле, d — сколько каменных рам уже ушло вглубь, far — свет в конце. @param {G} g @param {number} w @param {number} h @param {number} d @param {number} far */
export function tunnel(g, w, h, d, far) {
  const N = 6, arch = (/** @type {number} */ z) => { const k = 1 / (1 + z * .52), y = -h * .3 * (1 - k); g.beginPath(); g.moveTo(-w / 2 * k, y); g.lineTo(-w / 2 * k, y - h * .62 * k); g.quadraticCurveTo(-w / 2 * k, y - h * k, 0, y - h * k); g.quadraticCurveTo(w / 2 * k, y - h * k, w / 2 * k, y - h * .62 * k); g.lineTo(w / 2 * k, y); g.closePath(); };
  g.save(); arch(0); g.clip(); for (let i = 0; i < N; i++) { const z = i * Math.min(1, d); arch(z); const s = 1 - i / N * .72, v = (/** @type {number} */ q) => Math.round(q * s); ink(g, `rgb(${v(168)}, ${v(146)}, ${v(120)})`, 1.6, '#1b140f'); g.strokeStyle = 'rgba(24, 16, 10, .45)'; g.lineWidth = 1.1; const k = 1 / (1 + z * .52); for (const y of [.2, .45]) { g.beginPath(); g.moveTo(-w * .5 * k, -h * .3 * (1 - k) - h * y * k); g.lineTo(-w * .42 * k, -h * .3 * (1 - k) - h * y * k); g.moveTo(w * .5 * k, -h * .3 * (1 - k) - h * (y + .1) * k); g.lineTo(w * .42 * k, -h * .3 * (1 - k) - h * (y + .1) * k); g.stroke(); } }
  arch(N * Math.min(1, d)); g.fillStyle = far > 0 ? wash(g, 0, -h * .6, 0, -h * .2, ['#fffbe0', '#ffd98a']) : '#120c0a'; g.globalAlpha = far > 0 ? far : 1; g.fill(); g.restore(); arch(0); g.strokeStyle = '#1b140f'; g.lineWidth = 2.6; g.stroke();
}
/** Старый сапог, подошва в нуле, носок вправо. @param {G} g @param {number} s */
export function boot(g, s) { g.beginPath(); g.moveTo(-s * .32, -s); g.lineTo(s * .16, -s); g.quadraticCurveTo(s * .1, -s * .5, s * .22, -s * .42); g.quadraticCurveTo(s * .66, -s * .4, s * .68, -s * .08); g.lineTo(-s * .34, -s * .08); g.quadraticCurveTo(-s * .24, -s * .5, -s * .32, -s); g.closePath(); ink(g, wash(g, 0, -s, 0, 0, ['#b07a48', '#7a4a26']), 1.6); g.beginPath(); g.rect(-s * .36, -s * .1, s * 1.06, s * .1); ink(g, '#2c1a10', 1.2); g.beginPath(); g.rect(-s * .36, -s * 1.04, s * .56, s * .15); ink(g, '#d9a76a', 1.2); g.strokeStyle = '#f0d6a4'; g.lineWidth = 1.3; for (const y of [-.7, -.55]) { g.beginPath(); g.moveTo(-s * .08, s * y); g.lineTo(s * .1, s * (y + .04)); g.stroke(); } }

/** Кресло становится штурвалом: низ в нуле, s — высота. grow 0 простой стул, 1 трон с крыльями-парусами и звёздным колесом; a — поворот колеса. @param {G} g @param {number} s @param {number} grow @param {number} a */
export function helm(g, s, grow, a) {
  const wood = ['#d49a5c', '#8a5528', '#4c2a12'], gold = ['#fff0b0', '#e3ab43', '#8f5a18'], q = grow; g.lineJoin = g.lineCap = 'round';
  if (q > 0) { at(g, 0, -s * .92, a, q, q, () => { g.beginPath(); g.arc(0, 0, s * .34, 0, TAU); for (const [lw, c] of /** @type {[number, string][]} */ ([[s * .09, gold[2]], [s * .055, gold[1]], [s * .016, gold[0]]])) { g.strokeStyle = c; g.lineWidth = lw; g.stroke(); } for (let i = 0; i < 8; i++) { const b = i / 8 * TAU, L = s * (i % 2 ? .42 : .52); poly(g, [[Math.cos(b) * L, Math.sin(b) * L], [Math.cos(b + .22) * s * .3, Math.sin(b + .22) * s * .3], [Math.cos(b - .22) * s * .3, Math.sin(b - .22) * s * .3]], true); ink(g, i % 2 ? gold[1] : '#bfe6ff', 1.2, '#3a2410'); } });
    for (const m of [-1, 1]) { g.beginPath(); g.moveTo(m * s * .24, -s * .5); g.quadraticCurveTo(m * s * (.4 + .3 * q), -s * (.6 + .6 * q), m * s * (.3 + .62 * q), -s * (.62 + .56 * q)); g.quadraticCurveTo(m * s * (.36 + .4 * q), -s * (.5 + .3 * q), m * s * (.3 + .56 * q), -s * (.46 + .2 * q)); g.quadraticCurveTo(m * s * (.3 + .2 * q), -s * .42, m * s * .24, -s * .3); g.closePath(); ink(g, wash(g, 0, -s, 0, -s * .3, ['#eaf6ff', '#7ea6dd', '#3b4f94']), 1.6, '#1a2350'); } }
  g.beginPath(); g.moveTo(-s * .24, -s * .42); g.lineTo(-s * .26, -s * (.92 + .1 * q)); g.quadraticCurveTo(0, -s * (1 + .22 * q), s * .26, -s * (.92 + .1 * q)); g.lineTo(s * .24, -s * .42); g.closePath(); ink(g, wash(g, 0, -s, 0, -s * .4, q > .5 ? ['#5a3f9a', '#3a2a72', '#241a4c'] : wood), 1.8); if (q > .3) for (let i = 0; i < 7; i++) { const x = (hash(i) - .5) * s * .36, y = -s * mix(.52, .9, hash(i + 5)); g.fillStyle = `rgba(255, 246, 214, ${q})`; g.beginPath(); g.arc(x, y, s * .012 + s * .01 * hash(i + 9), 0, TAU); g.fill(); } else for (const x of [-.1, .1]) line(g, [[s * x, -s * .46], [s * x, -s * .9]], [[1.6, wood[2]]]);
  for (const m of [-1, 1]) { line(g, [[m * s * .24, -s * .36], [m * s * .28, 0]], [[s * .09, DARK], [s * .055, q > .5 ? gold[1] : wood[1]]]); if (q > 0) line(g, [[m * s * .24, -s * .58], [m * s * .38 * q + m * s * .24 * (1 - q), -s * .56], [m * s * .36, -s * .38]], [[s * .08 * q + .1, DARK], [s * .05 * q + .1, gold[1]]]); }
  g.beginPath(); g.roundRect(-s * .32, -s * .46, s * .64, s * .13, s * .04); ink(g, q > .5 ? wash(g, 0, -s * .46, 0, -s * .33, gold) : wash(g, 0, -s * .46, 0, -s * .33, wood), 1.7);
}

/** Кадило на цепях: ушко в нуле, чаша внизу. heat — угли. @param {G} g @param {number} L @param {number} s @param {number} heat */
export function censer(g, L, s, heat) {
  for (const x of [-1, 0, 1]) line(g, [[0, 0], [x * s * .5, L]], [[2.6, DARK], [1.3, '#e8c46a']]); g.beginPath(); g.moveTo(-s * .62, L); g.quadraticCurveTo(-s * .6, L - s * .7, 0, L - s * .8); g.quadraticCurveTo(s * .6, L - s * .7, s * .62, L); g.closePath(); ink(g, wash(g, -s * .5, L - s * .8, s * .5, L, ['#fff0b0', '#dba23c', '#8a5718']), 1.6, '#3c220a'); for (const x of [-.3, 0, .3]) { g.beginPath(); g.ellipse(s * x, L - s * .3, s * .07, s * .14, 0, 0, TAU); g.fillStyle = `rgba(255, ${Math.round(mix(70, 190, heat))}, 60, 1)`; g.fill(); }
  g.beginPath(); g.moveTo(-s * .66, L); g.quadraticCurveTo(-s * .5, L + s * .72, 0, L + s * .76); g.quadraticCurveTo(s * .5, L + s * .72, s * .66, L); g.closePath(); ink(g, wash(g, -s * .5, L, s * .5, L + s * .7, ['#ffe79a', '#c98a2c', '#6e4212']), 1.6, '#3c220a'); g.beginPath(); g.moveTo(-s * .66, L); g.lineTo(s * .66, L); g.strokeStyle = '#fff3c4'; g.lineWidth = 1.6; g.stroke(); g.beginPath(); g.arc(0, L + s * .84, s * .1, 0, TAU); ink(g, '#ffe79a', 1.1, '#3c220a');
}

/** Меч-святыня вдоль x: гарда в нуле, остриё в L. husk — сколько тёмной окалины ещё на клинке, wings — гарда раскрылась крыльями. @param {G} g @param {number} L @param {number} b @param {number} husk @param {number} wings @param {number} t */
export function relicBlade(g, L, b, husk, wings, t) {
  const C = ['#fffef4', '#ffe7a0', '#d79c3e', '#6a4410']; for (const s of [-1, 1]) for (let i = 5; i--;) { const q = i / 4, a = s * mix(1.45, mix(1.5, .62, q), wings), l = b * mix(2.4, mix(3, 6, q), wings); at(g, 0, 0, a, 1, 1, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -s * l * .16, l, 0); g.quadraticCurveTo(l * .6, s * l * .14, 0, s * b * .3); g.closePath(); ink(g, wash(g, 0, 0, l, 0, [C[2], C[1], '#ffffff']), 1.1, C[3]); }); }
  line(g, [[-b * 3.6, 0], [0, 0]], [[b * 1.25, C[3]], [b * .8, '#8c3a2a']]); g.beginPath(); g.arc(-b * 3.9, 0, b * .7, 0, TAU); ink(g, C[1], 1.4, C[3]);
  poly(g, [[0, -b], [L * .82, -b * .82], [L, 0], [L * .82, b * .82], [0, b]], true); ink(g, wash(g, 0, -b, 0, b, [C[1], '#ffffff', C[1]]), 1.7, C[3]); line(g, [[b, 0], [L * .84, 0]], [[b * .34, 'rgba(255, 214, 120, .9)'], [b * .12, '#ffffff']]);
  if (husk > 0) { const n = 9; for (let i = 0; i < n; i++) { const x0 = L * i / n, x1 = L * (i + 1) / n; if (hash(i * 3 + 2) > husk) continue; const e = i === n - 1 ? .1 : 1; poly(g, [[x0, -b * 1.12], [x1, -b * 1.12 * e], [x1 + b * .3 * (hash(i) - .5), 0], [x1, b * 1.12 * e], [x0, b * 1.12], [x0 + b * .3 * (hash(i + 4) - .5), 0]], true); ink(g, i % 2 ? '#4e4a52' : '#5e5860', 1.3, '#1c1a22'); g.strokeStyle = 'rgba(255, 214, 120, .7)'; g.lineWidth = .9; g.beginPath(); g.moveTo(x0, -b); g.lineTo(x0 + b * .4, 0); g.lineTo(x0, b); g.stroke(); } }
  if (wings > .6) ember(g, 0, 0, b * .7, '255, 226, 140', .6 + .3 * Math.sin(t / 90));
}

/** Рваный разрез в пустоту вдоль x: L — длина, w — полуширина, за ним чернота со звёздами. @param {G} g @param {number} L @param {number} w @param {number} t @param {string} [rgb] кромка */
export function slit(g, L, w, t, rgb = '196, 180, 255') {
  if (w <= .2 || L <= 1) return; const n = 16, e = (/** @type {number} */ s) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [mix(-L / 2, L / 2, u), s * w * Math.sin(u * Math.PI) ** .7 * (1 + .3 * Math.sin(i * 2.7 + s) + .1 * Math.sin(t / 50 + i * 2))]; }), p = [...e(-1), ...e(1).reverse()];
  g.save(); poly(g, p, true); g.fillStyle = '#07040f'; g.fill(); g.save(); g.clip(); for (let i = 0; i < 26; i++) { const x = (hash(i) - .5) * L, y = (hash(i + 31) - .5) * w * 2.4; g.fillStyle = `rgba(${i % 3 ? '220, 226, 255' : '255, 214, 170'}, ${.45 + .5 * hash(i + 7)})`; g.beginPath(); g.arc(x + (t / 60 * (.4 + hash(i + 3))) % 14 - 7, y, .6 + 1.1 * hash(i + 11), 0, TAU); g.fill(); } g.restore(); g.lineJoin = 'round'; poly(g, p, true); g.strokeStyle = `rgba(${rgb}, .4)`; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.stroke(); g.restore();
}

/** Волдырь болезни: r, ripe 0…1 — налился. @param {G} g @param {number} x @param {number} y @param {number} r @param {number} ripe */
export function blister(g, x, y, r, ripe) { if (r <= .4) return; g.beginPath(); g.ellipse(x, y, r * 1.5, r * 1.2, 0, 0, TAU); g.fillStyle = `rgba(150, 40, 70, ${.42 * ripe})`; g.fill(); g.beginPath(); g.arc(x, y, r, 0, TAU); const l = g.createRadialGradient(x - r * .35, y - r * .4, 0, x, y, r); l.addColorStop(0, '#fbffd0'); l.addColorStop(.5, '#c3cf5a'); l.addColorStop(1, '#6d7a2a'); ink(g, l, 1.3, '#39401a'); }

/** Стрелки часов: r — радиус, a — минутная, b — часовая. @param {G} g @param {number} r @param {number} a @param {number} b @param {string} c */
export function clock(g, r, a, b, c) { g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const z = i / 12 * TAU, q = i % 3 ? .9 : .8; line(g, [[Math.cos(z) * r * q, Math.sin(z) * r * q], [Math.cos(z) * r, Math.sin(z) * r]], [[i % 3 ? 2 : 3.2, c]]); } for (const [z, L, w] of [[a, .74, 2.6], [b, .46, 4]]) line(g, [[0, 0], [Math.cos(z) * r * L, Math.sin(z) * r * L]], [[w + 2, DARK], [w, '#ffffff']]); g.beginPath(); g.arc(0, 0, r * .07, 0, TAU); ink(g, '#ffffff', 1.2); }
