// Вещи и существа варвара (заход 3, порция 5.4): их рисуют сцены (barbarian.js, barbarian-wild.js), броски (barbarian-rolls.js) и удар по
// хитам (barbarian-hurt.js). У каждого пути своё вещество: у берсерка железо цепей и голое тело, у тотема крашеное резное дерево
// на колышках, у бушующего шипы, у хранителя светлые предки, у бури песок, прилив и иней, у зверя мех и кость, у великана камень.
import { clamp, mix, part } from '../kit.js';
import { limb } from '../../roll-fx/draw.js';
import { at, DARK, hash, ink, poly, pop, shag, TAU } from './druid-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
export { at, DARK, hash, ink, poly, pop, shag, TAU };

/** Точки кривой. @param {number} n @param {(q: number) => P} f @param {number} [a] @param {number} [b] @returns {P[]} */
export const run = (n, f, a = 0, b = 1) => Array.from({ length: n + 1 }, (_, i) => f(mix(a, b, i / n)));
/** Одна линия в несколько слоёв. @param {G} g @param {P[]} pts @param {[number, string][]} coat */
export const line = (g, pts, coat) => { g.lineCap = g.lineJoin = 'round'; for (const [w, c] of coat) { poly(g, pts); g.lineWidth = w; g.strokeStyle = c; g.stroke(); } };

/** Мех по контуру: стороны делятся на части длиной step, поэтому пучки мелкие и разные. @param {G} g @param {number[][]} pts @param {number} s во сколько раз крупнее @param {number} L длина пучка @param {number} step @param {number} t */
export function fur(g, pts, s, L, step, t) {
  const l = /** @type {P[]} */ ([]);
  pts.forEach(([x, y], i) => { const [u, v] = pts[(i + 1) % pts.length], n = Math.max(1, Math.round(Math.hypot(u - x, v - y) / step)); for (let j = 0; j < n; j++) l.push([mix(x, u, j / n) * s, mix(y, v, j / n) * s]); });
  shag(g, l, L * s, t);
}

// ── ЖЕЛЕЗО ──

const IRON = ['#e8edf4', '#8d97a8', '#454d5c'];
/** Цепь по точкам: звенья лежат то плашмя, то ребром. r — полудлина звена. @param {G} g @param {P[]} pts @param {number} r @param {string[]} [c] */
export function chain(g, pts, r, c = IRON) {
  let left = 0, k = 0; g.lineCap = 'round';
  for (let i = 1; i < pts.length; i++) {
    const [x, y] = pts[i - 1], [u, v] = pts[i], L = Math.hypot(u - x, v - y), a = Math.atan2(v - y, u - x);
    while (left <= L) {
      const q = left / (L || 1); g.save(); g.translate(mix(x, u, q), mix(y, v, q)); g.rotate(a);
      if (k % 2) for (const [w, col] of /** @type {[number, string][]} */ ([[r * .78, DARK], [r * .46, c[1]], [r * .14, c[0]]])) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(-r * .72, 0); g.lineTo(r * .72, 0); g.stroke(); }
      else for (const [w, col] of /** @type {[number, string][]} */ ([[r * .66, DARK], [r * .36, c[1]], [r * .1, c[0]]])) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.ellipse(0, 0, r * .92, r * .52, 0, 0, TAU); g.stroke(); }
      g.restore(); left += r * 1.42; k++;
    }
    left -= L;
  }
}
/** Двуручная секира вдоль x: конец рукояти в нуле, лезвия у L. hot — какой стихией налита, 0…1. @param {G} g @param {number} L @param {number} s размах лезвий @param {string[]} [c] свет, сталь, тень */
export function greataxe(g, L, s, c = ['#f4f8fc', '#9aa6b8', '#535d6e']) {
  limb(g, [[0, 0], [L * .5, 0], [L * 1.06, 0]], s * .24, ['#6b4526', '#b98a54', DARK]);
  g.strokeStyle = 'rgba(30, 16, 8, .7)'; g.lineWidth = s * .05; for (let i = 0; i < 6; i++) { const x = L * (.06 + i * .045); g.beginPath(); g.moveTo(x, -s * .1); g.lineTo(x + s * .08, s * .1); g.stroke(); }
  for (const m of [-1, 1]) {
    g.beginPath(); g.moveTo(L * 1 - s * .2, m * s * .08); g.quadraticCurveTo(L - s * .16, m * s * .5, L - s * .62, m * s * .84); g.quadraticCurveTo(L + s * .02, m * s * 1.18, L + s * .66, m * s * .8); g.quadraticCurveTo(L + s * .24, m * s * .5, L + s * .24, m * s * .08); g.closePath();
    const l = g.createLinearGradient(0, m * s, 0, 0); l.addColorStop(0, c[0]); l.addColorStop(.28, c[1]); l.addColorStop(1, c[2]); ink(g, l, 1.8);
    g.beginPath(); g.moveTo(L - s * .5, m * s * .8); g.quadraticCurveTo(L + s * .02, m * s * 1.04, L + s * .54, m * s * .77); g.strokeStyle = c[0]; g.lineWidth = s * .05; g.stroke();
  }
  g.beginPath(); g.roundRect(L - s * .26, -s * .17, s * .54, s * .34, 3); ink(g, '#3f4756', 1.5); g.beginPath(); g.arc(L, 0, s * .07, 0, TAU); ink(g, '#dba544', 1);
}
/** Шип: основание в нуле, растёт вдоль x. @param {G} g @param {number} L @param {number} b @param {string[]} [c] */
export function thorn(g, L, b, c = IRON) {
  if (L < 1) return; g.beginPath(); g.moveTo(0, -b); g.quadraticCurveTo(L * .4, -b * .5, L, 0); g.quadraticCurveTo(L * .4, b * .5, 0, b); g.closePath(); ink(g, c[1], 1.4);
  g.beginPath(); g.moveTo(0, -b * .8); g.quadraticCurveTo(L * .4, -b * .4, L * .94, 0); g.lineTo(0, -b * .05); g.closePath(); g.fillStyle = c[0]; g.fill();
}
/** Круглый щит в щепках, лицом к нам. @param {G} g @param {number} r @param {string[]} [c] доска, щель, обод, умбон */
export function targe(g, r, c = ['#a4713c', '#5a3818', '#7d8899', '#d7dfe9']) {
  g.beginPath(); g.arc(0, 0, r, 0, TAU); ink(g, c[0], 2); g.save(); g.beginPath(); g.arc(0, 0, r * .97, 0, TAU); g.clip(); g.strokeStyle = c[1]; g.lineWidth = r * .05; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * r * .4, -r); g.lineTo(i * r * .4 + r * .04, r); g.stroke(); } g.restore();
  for (const [w, col] of /** @type {[number, string][]} */ ([[r * .2, DARK], [r * .14, c[2]]])) { g.beginPath(); g.arc(0, 0, r * .92, 0, TAU); g.lineWidth = w; g.strokeStyle = col; g.stroke(); }
  g.beginPath(); g.arc(0, 0, r * .28, 0, TAU); ink(g, c[2], 1.6); g.beginPath(); g.arc(-r * .07, -r * .08, r * .13, 0, TAU); g.fillStyle = c[3]; g.fill();
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2; g.beginPath(); g.arc(Math.cos(a) * r * .92, Math.sin(a) * r * .92, r * .045, 0, TAU); g.fillStyle = c[3]; g.fill(); }
}
/** Шипастый оплечник, смотрит вдоль x: q — сколько шипов вышло. @param {G} g @param {number} s @param {number} [q] */
export function pauldron(g, s, q = 1) {
  for (let i = -2; i <= 2; i++) { const a = i * .5; at(g, Math.cos(a) * s * .8, Math.sin(a) * s * .95, a, 1, 1, () => thorn(g, s * (.78 - Math.abs(i) * .1) * q, s * .17)); }
  for (let i = 0; i < 3; i++) { const z = 1 - i * .2, X = -i * s * .42; g.beginPath(); g.moveTo(X - s * .5, -s * 1.08 * z); g.quadraticCurveTo(X + s * 1.02, -s * 1.05 * z, X + s * .98 * z, 0); g.quadraticCurveTo(X + s * 1.02, s * 1.05 * z, X - s * .5, s * 1.08 * z); g.quadraticCurveTo(X - s * .16, 0, X - s * .5, -s * 1.08 * z); g.closePath(); const l = g.createLinearGradient(0, -s, 0, s); l.addColorStop(0, '#dfe6ef'); l.addColorStop(.35, ['#8a94a6', '#768093', '#646d7e'][i]); l.addColorStop(1, '#3b4250'); ink(g, l, 1.8); for (const m of [-1, 1]) { g.beginPath(); g.arc(X - s * .1, m * s * .8 * z, s * .06, 0, TAU); ink(g, '#dba544', .9); } }
}

// ── ЛЮДИ ──

/**
 * Берсерк по пояс, снизу его держит край плитки (y = 0). s — рост; roar — крик 0…1; lean — наклон; look — куда смотрит −1…1.
 * @param {G} g @param {number} s @param {number} roar @param {number} lean @param {number} look @param {number} t
 */
export function berserker(g, s, roar, lean, look, t) {
  const skin = g.createLinearGradient(0, -s, 0, 0); skin.addColorStop(0, '#e6a878'); skin.addColorStop(1, '#9a5a3c'); const heave = Math.sin(t / 90) * .012 * s;
  // плечи и грудь: тело в шрамах, на плечах шкура
  g.beginPath(); g.moveTo(-s * .62, 0); g.bezierCurveTo(-s * .7, -s * .1, -s * .98, -s * .12, -s * .9, -s * .42); g.quadraticCurveTo(-s * .82, -s * .6 - heave, -s * .5, -s * .6 - heave); g.quadraticCurveTo(-s * .22, -s * .76 - heave, 0, -s * .72); g.quadraticCurveTo(s * .22, -s * .76 - heave, s * .5, -s * .6 - heave); g.quadraticCurveTo(s * .82, -s * .6 - heave, s * .9, -s * .42); g.bezierCurveTo(s * .98, -s * .12, s * .7, -s * .1, s * .62, 0); g.closePath(); ink(g, skin, 2);
  for (const m of [-1, 1]) { g.beginPath(); g.moveTo(m * s * .56, -s * .44); g.quadraticCurveTo(m * s * .5, -s * .2, m * s * .6, -s * .02); g.strokeStyle = 'rgba(92, 40, 26, .7)'; g.lineWidth = s * .022; g.stroke(); }
  g.strokeStyle = 'rgba(92, 40, 26, .75)'; g.lineWidth = s * .022; g.lineCap = 'round'; g.beginPath(); g.moveTo(-s * .44, -s * .2); g.quadraticCurveTo(-s * .2, -s * .06, 0, -s * .22); g.quadraticCurveTo(s * .2, -s * .06, s * .44, -s * .2); g.moveTo(0, -s * .46); g.lineTo(0, -s * .02); g.stroke();
  g.strokeStyle = '#ffd9c0'; g.lineWidth = s * .018; for (const [x, y, u, v] of [[-.3, -.42, -.12, -.28], [.2, -.38, .4, -.24], [.28, -.44, .46, -.32]]) { g.beginPath(); g.moveTo(x * s, y * s); g.lineTo(u * s, v * s); g.stroke(); }
  for (const m of [-1, 1]) { fur(g, [[m * .16, -.62], [m * .36, -.76], [m * .62, -.74], [m * .88, -.58], [m * .97, -.34], [m * .8, -.36], [m * .6, -.46], [m * .38, -.5]], s, m > 0 ? -.075 : .075, .085, t); ink(g, '#6a4a34', 1.8); fur(g, [[m * .34, -.66], [m * .6, -.66], [m * .8, -.52], [m * .6, -.56]], s, m > 0 ? -.04 : .04, .09, t); g.fillStyle = '#8f6a4c'; g.fill(); }
  at(g, look * s * .1, -s * .74 - heave + roar * s * .02, lean * .5, 1, 1, () => {
    // грива, лицо, борода
    fur(g, [[-.3, .16], [-.36, -.1], [-.33, -.34], [-.16, -.48], [.08, -.5], [.29, -.4], [.36, -.14], [.31, .16], [.1, .2], [-.12, .2]], s, -.1, .09, t); ink(g, '#8a2f18', 2);
    g.beginPath(); g.moveTo(-s * .24, -s * .22); g.quadraticCurveTo(0, -s * .44, s * .24, -s * .22); g.quadraticCurveTo(s * .27, s * .04, s * .14, s * .16); g.lineTo(-s * .14, s * .16); g.quadraticCurveTo(-s * .27, s * .04, -s * .24, -s * .22); g.closePath(); ink(g, '#e0a075', 1.6);
    const x0 = look * s * .06, jaw = roar * s * .15;
    // полоса боевой краски через глаза
    g.beginPath(); g.moveTo(-s * .25, -s * .18); g.quadraticCurveTo(0, -s * .24, s * .25, -s * .18); g.lineTo(s * .25, -s * .05); g.quadraticCurveTo(0, -s * .1, -s * .25, -s * .05); g.closePath(); g.fillStyle = '#2a3a5c'; g.fill();
    for (const m of [-1, 1]) { g.beginPath(); g.ellipse(x0 + m * s * .105, -s * .115, s * .05, s * (.026 + .02 * roar), 0, 0, TAU); g.fillStyle = '#fffbe8'; g.fill(); g.beginPath(); g.arc(x0 * 1.6 + m * s * .105, -s * .112, s * .017, 0, TAU); g.fillStyle = '#b3240e'; g.fill(); g.beginPath(); g.moveTo(x0 + m * s * .19, -s * .22); g.lineTo(x0 + m * s * .035, -s * (.15 - .015 * roar)); g.lineWidth = s * .05; g.strokeStyle = '#5a1c0c'; g.stroke(); }
    g.beginPath(); g.moveTo(x0 - s * .035, -s * .09); g.lineTo(x0 - s * .055, s * .015); g.quadraticCurveTo(x0, s * .045, x0 + s * .055, s * .015); g.lineTo(x0 + s * .035, -s * .09); g.closePath(); g.fillStyle = '#c4805a'; g.fill();
    fur(g, [[-.25, -.02], [-.12, .05], [0, .06], [.12, .05], [.25, -.02], [.23, .2 + jaw / s], [.1, .4 + jaw / s], [0, .48 + jaw / s], [-.1, .4 + jaw / s], [-.23, .2 + jaw / s]], s, -.035, .07, t); ink(g, '#a33d1c', 1.7); for (const m of [-1, 1]) { g.beginPath(); g.moveTo(m * s * .22, -s * .2); g.quadraticCurveTo(m * s * .3, -s * .1, m * s * .24, s * .06); g.lineWidth = s * .05; g.strokeStyle = '#a33d1c'; g.stroke(); }
    g.beginPath(); g.ellipse(x0, s * .1 + jaw * .5, s * .095, s * .02 + jaw * .62, 0, 0, TAU); ink(g, '#4a0c0c', 1.4); if (roar > .15) { g.fillStyle = '#fff6e2'; for (const y of [-1, 1]) for (let i = -2; i <= 2; i++) g.fillRect(x0 + i * s * .032 - s * .013, s * .1 + jaw * .5 + (y < 0 ? -(s * .02 + jaw * .56) * (1 - Math.abs(i) * .1) : (jaw * .4) * (1 - Math.abs(i) * .1) - s * .012), s * .026, s * .03); }
    for (const m of [-1, 1]) line(g, run(5, (q) => [m * s * (.1 + .05 * q), s * (.3 + .26 * q) + jaw]), [[s * .06, DARK], [s * .042, '#c25a2a']]);
  });
}
/** Кулак берсерка на краю: костяшки к нам, край в нуле. @param {G} g @param {number} s @param {number} m */
export function fist(g, s, m) {
  g.beginPath(); g.moveTo(-m * s * .2, -s * .3); g.lineTo(m * s * .7, -s * 1.3); g.lineTo(m * s * 1.4, -s * .9); g.lineTo(m * s * .7, s * .1); g.closePath(); ink(g, '#c98760', 1.6);
  for (let i = 3; i >= 0; i--) { const x = (i - 1.5) * s * .36; g.beginPath(); g.roundRect(x - s * .21, -s * .34, s * .42, s * (.86 - Math.abs(i - 1.5) * .08), s * .19); ink(g, i % 2 ? '#dd9d74' : '#e6aa80', 1.4); g.fillStyle = '#ffe0c8'; g.beginPath(); g.ellipse(x - s * .03, -s * .16, s * .1, s * .07, 0, 0, TAU); g.fill(); }
}
export const KIN = { hi: '#fff8dc', mid: '#f0d28c', low: '#b98a3c', edge: '#4a3210' };
/**
 * Предок во весь рост, стоит на нуле, светится изнутри, подол рвётся в свет. h — рост, f — куда смотрит, thrust — копьё вперёд 0…1,
 * guard — щит поднят 0…1. @param {G} g @param {number} h @param {number} t @param {number} al @param {{f?: number, thrust?: number, guard?: number, i?: number}} [o]
 */
export function forebear(g, h, t, al, { f = 1, thrust = 0, guard = 0, i = 0 } = {}) {
  if (al <= .01) return; g.save(); g.scale(f, 1); g.globalAlpha *= al; const l = g.createLinearGradient(0, -h, 0, 0); l.addColorStop(0, KIN.hi); l.addColorStop(.45, KIN.mid); l.addColorStop(.8, 'rgba(185, 138, 60, .75)'); l.addColorStop(1, 'rgba(185, 138, 60, 0)');
  const hem = run(8, (q) => [mix(-.24, .22, q) * h, (q * 8 % 2 < 1 ? -.02 : -.12) * h + Math.sin(t / 110 + q * 9 + i) * h * .02]);
  // плащ и тело
  g.beginPath(); g.moveTo(-h * .16, -h * .74); g.quadraticCurveTo(-h * .3, -h * .4, hem[0][0], hem[0][1]); for (const [x, y] of hem) g.lineTo(x, y); g.quadraticCurveTo(h * .2, -h * .44, h * .15, -h * .74); g.closePath(); g.fillStyle = l; g.fill(); g.strokeStyle = 'rgba(74, 50, 16, .55)'; g.lineWidth = 1.5; g.stroke();
  g.strokeStyle = 'rgba(74, 50, 16, .35)'; g.lineWidth = h * .014; for (const x of [-.09, 0, .08]) { g.beginPath(); g.moveTo(x * h, -h * .62); g.lineTo(x * h * 1.5, -h * .2); g.stroke(); }
  shag(g, [[-.2, -.66], [-.16, -.8], [0, -.84], [.16, -.8], [.19, -.66], [.08, -.6], [-.1, -.6]].map(([x, y]) => /** @type {P} */ ([x * h, y * h])), -h * .05, t); ink(g, KIN.mid, 1.4, KIN.edge);
  // голова: борода, шлем трёх видов
  g.beginPath(); g.moveTo(-h * .07, -h * .88); g.lineTo(h * .08, -h * .88); g.lineTo(h * .09, -h * .78); g.quadraticCurveTo(h * .06, -h * .62, h * .02, -h * .58); g.quadraticCurveTo(-h * .06, -h * .66, -h * .07, -h * .8); g.closePath(); ink(g, KIN.hi, 1.2, KIN.edge);
  g.beginPath(); g.moveTo(-h * .1, -h * .86); g.quadraticCurveTo(-h * .09, -h * 1, h * .01, -h * 1.02); g.quadraticCurveTo(h * .11, -h * .99, h * .11, -h * .86); g.closePath(); ink(g, KIN.low, 1.4, KIN.edge);
  if (i % 3 === 0) for (const m of [-1, 1]) { g.beginPath(); g.moveTo(m * h * .09, -h * .92); g.quadraticCurveTo(m * h * .22, -h * .94, m * h * .2, -h * 1.1); g.quadraticCurveTo(m * h * .15, -h * 1, m * h * .07, -h * .98); g.closePath(); ink(g, KIN.hi, 1.2, KIN.edge); }
  else if (i % 3 === 1) { g.beginPath(); g.moveTo(-h * .12, -h * .94); g.quadraticCurveTo(0, -h * 1.22, h * .1, -h * .98); g.quadraticCurveTo(0, -h * 1.06, -h * .12, -h * .94); g.closePath(); ink(g, '#d98a4a', 1.2, KIN.edge); }
  else { g.beginPath(); g.moveTo(0, -h * 1.02); g.lineTo(h * .02, -h * 1.12); g.lineTo(h * .04, -h * 1.01); g.closePath(); ink(g, KIN.hi, 1.2, KIN.edge); }
  g.fillStyle = KIN.edge; g.beginPath(); g.ellipse(h * .055, -h * .845, h * .016, h * .012, 0, 0, TAU); g.fill();
  // копьё и щит
  const X = h * (.06 + .32 * thrust), Y = -h * mix(.62, .5, thrust), a = mix(-1.35, -.02, thrust); at(g, X, Y, a, 1, 1, () => { line(g, [[-h * .5, 0], [h * .42, 0]], [[h * .04, KIN.edge], [h * .024, KIN.mid]]); g.beginPath(); g.moveTo(h * .4, -h * .035); g.lineTo(h * .58, 0); g.lineTo(h * .4, h * .035); g.closePath(); ink(g, KIN.hi, 1.2, KIN.edge); });
  line(g, [[h * .1, -h * .68], [X * .7, Y + h * .08], [X, Y]], [[h * .075, KIN.edge], [h * .055, KIN.mid]]);
  at(g, h * mix(-.1, .2, guard), -h * mix(.4, .44, guard), 0, mix(.6, .8, guard), 1, () => targe(g, h * .19, [KIN.mid, KIN.low, KIN.low, KIN.hi]));
  g.restore();
}

// ── РЕЗНЫЕ ЗВЕРИ ТОТЕМА: доски на колышках, краска охрой, сажей и бирюзой ──

export const WOOD = { board: '#c98a4e', dark: '#6b3b1e', red: '#b8432a', teal: '#2f8f86', bone: '#f3e4c4', soot: '#221a1e' };
const peg = (/** @type {G} */ g, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); ink(g, WOOD.bone, 1.2, WOOD.soot); g.beginPath(); g.arc(x, y, r * .35, 0, TAU); g.fillStyle = WOOD.soot; g.fill(); };
/** Доска по точкам: дерево, тёмный край, светлая верхняя грань. @param {G} g @param {number[][]} p @param {number} s @param {string} [c] */
const board = (g, p, s, c = WOOD.board) => { poly(g, p.map(([x, y]) => [x * s, y * s]), true); ink(g, c, 1.9, WOOD.soot); };
/** Глазок, которым расписан тотем. @param {G} g @param {number} x @param {number} y @param {number} a @param {number} b @param {string} c @param {number} [r] */
const eye = (g, x, y, a, b, c, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); ink(g, WOOD.soot, 0); g.beginPath(); g.ellipse(x, y, a * .74, b * .7, r, 0, TAU); g.fillStyle = c; g.fill(); g.beginPath(); g.ellipse(x, y, a * .3, b * .34, r, 0, TAU); g.fillStyle = WOOD.soot; g.fill(); };
/** Нога из двух дощечек. @param {G} g @param {number} x @param {number} y @param {number} s длина @param {number} a бедро @param {number} b голень @param {string} c @param {number} w @param {boolean} hoof */
function plank(g, x, y, s, a, b, c, w, hoof) {
  at(g, x, y, a, 1, 1, () => { at(g, 0, s * .5, b, 1, 1, () => { board(g, [[-w * .62, -.04], [w * .62, -.04], [w * .5, .48], [-w * .5, .48]], s, c); if (hoof) board(g, [[-w * .6, .42], [w * .7, .42], [w * .9, .56], [-w * .6, .56]], s, WOOD.soot); else board(g, [[-w * .7, .42], [w * 1.3, .44], [w * 1.7, .56], [-w * .7, .56]], s, WOOD.bone); }); board(g, [[-w, -.1], [w, -.1], [w * .72, .52], [-w * .72, .52]], s, c); peg(g, 0, s * .5, s * w * .42); });
}
/** Резной волк: лапы на нуле, s — высота в холке. run — шаг, gait — размах, jaw — пасть, head — поднял голову, wag. @param {G} g @param {number} s @param {{run?: number, gait?: number, jaw?: number, head?: number, lean?: number}} [o] */
export function carvedWolf(g, s, { run: r = 0, gait = 0, jaw = 0, head = 0, lean = 0 } = {}) {
  const by = -s * .72, leg = (/** @type {number} */ x, /** @type {number} */ ph, /** @type {string} */ c) => { const q = Math.sin(r + ph) * gait; plank(g, x * s, by + s * .1, s * .62, -q * .9 - .05, q * .5 + Math.max(0, Math.cos(r + ph)) * gait * .9, c, .13, false); };
  leg(.4, .5, WOOD.dark); leg(-.5, 2.8, WOOD.dark);
  at(g, 0, by, lean - Math.sin(r) * .07 * gait, 1, 1, () => {
    at(g, -s * .62, -s * .06, .5 + Math.sin(r * 1.1) * .2, 1, 1, () => { board(g, [[.08, -.1], [-.28, -.13], [-.62, -.02], [-.3, .1], [.06, .09]], s); board(g, [[-.4, -.1], [-.62, -.02], [-.4, .06]], s, WOOD.bone); });
    board(g, [[-.72, -.14], [-.5, -.27], [.1, -.25], [.5, -.36], [.66, -.12], [.5, .2], [.12, .16], [-.36, .1], [-.66, .16]], s);
    eye(g, -s * .5, -s * .06, s * .13, s * .1, WOOD.teal, -.2); eye(g, s * .42, -s * .07, s * .14, s * .11, WOOD.red, .3); g.lineWidth = s * .035; g.strokeStyle = WOOD.soot; g.beginPath(); for (const x of [-.24, -.08, .08]) { g.moveTo(x * s, -s * .2); g.quadraticCurveTo(x * s + s * .07, -s * .04, x * s, s * .1); } g.stroke();
    at(g, s * .52, -s * .22, -.35 - head * .8, 1, 1, () => {
      board(g, [[-.14, .2], [-.12, -.22], [.12, -.28], [.2, .08]], s, WOOD.dark);
      at(g, s * .2, -s * .06, jaw * .75, 1, 1, () => { board(g, [[-.06, 0], [.46, .05], [.44, .13], [0, .15]], s, WOOD.board); g.fillStyle = WOOD.bone; for (let i = 0; i < 4; i++) { poly(g, [[s * (.12 + i * .085), s * .03], [s * (.155 + i * .085), -s * .05], [s * (.19 + i * .085), s * .035]], true); g.fill(); } });
      for (const e of [-.1, .02]) board(g, [[e - .02, -.28], [e, -.58], [e + .15, -.3]], s, e < 0 ? WOOD.dark : WOOD.red);
      board(g, [[-.06, -.26], [.16, -.34], [.34, -.24], [.72, -.14], [.72, -.03], [.3, -.01], [.02, -.02]], s);
      g.fillStyle = WOOD.bone; for (let i = 0; i < 4; i++) { poly(g, [[s * (.36 + i * .085), -s * .03], [s * (.395 + i * .085), s * .055], [s * (.43 + i * .085), -s * .035]], true); g.fill(); }
      eye(g, s * .24, -s * .19, s * .085, s * .06, '#ffd35c', .15); g.beginPath(); g.ellipse(s * .71, -s * .11, s * .045, s * .045, 0, 0, TAU); g.fillStyle = WOOD.soot; g.fill(); g.strokeStyle = WOOD.red; g.lineWidth = s * .03; g.beginPath(); g.moveTo(s * .38, -s * .1); g.lineTo(s * .62, -s * .075); g.stroke();
      peg(g, 0, -s * .02, s * .05);
    });
  });
  leg(.46, 0, WOOD.board); leg(-.44, 2.3, WOOD.board);
}
/** Резной лось: копыта на нуле, s — высота в холке; dip — рога к земле 0…1. @param {G} g @param {number} s @param {{run?: number, gait?: number, dip?: number}} [o] */
export function carvedElk(g, s, { run: r = 0, gait = 0, dip = 0 } = {}) {
  const by = -s * .92, leg = (/** @type {number} */ x, /** @type {number} */ ph, /** @type {string} */ c) => { const q = Math.sin(r + ph) * gait; plank(g, x * s, by + s * .16, s * .76, -q * .85, q * .45 + Math.max(0, Math.cos(r + ph)) * gait * 1.1, c, .095, true); };
  leg(.36, .5, WOOD.dark); leg(-.46, 2.8, WOOD.dark);
  at(g, 0, by, Math.sin(r) * .06 * gait, 1, 1, () => {
    board(g, [[-.62, -.04], [-.74, .1], [-.6, .12]], s, WOOD.bone);
    board(g, [[-.66, -.12], [-.4, -.24], [.12, -.22], [.36, -.42], [.6, -.2], [.52, .2], [.1, .24], [-.34, .16], [-.6, .2]], s);
    eye(g, -s * .44, -s * .02, s * .14, s * .11, WOOD.red, -.2); eye(g, s * .4, -s * .1, s * .15, s * .12, WOOD.teal, .4); g.lineWidth = s * .032; g.strokeStyle = WOOD.soot; g.beginPath(); for (const x of [-.18, -.02, .14]) { g.moveTo(x * s, -s * .2); g.quadraticCurveTo(x * s + s * .08, 0, x * s, s * .18); } g.stroke();
    at(g, s * .5, -s * .22, mix(-.15, 1.02, dip), 1, 1, () => {
      board(g, [[-.18, .16], [-.1, -.34], [.14, -.42], [.18, .1]], s, WOOD.dark);
      at(g, s * .04, -s * .4, mix(.05, -.5, dip), 1, 1, () => {
        // рога: лопата с отростками
        for (const [m, c] of /** @type {[number, string][]} */ ([[.86, WOOD.dark], [1, WOOD.bone]])) at(g, s * (m < 1 ? .07 : 0), -s * .06, m < 1 ? .1 : 0, m, m, () => { board(g, [[-.03, .02], [-.12, -.2], [-.44, -.34], [-.62, -.2], [-.62, -.42], [-.82, -.52], [-.6, -.6], [-.66, -.82], [-.42, -.7], [-.34, -.96], [-.2, -.7], [-.02, -.84], [-.04, -.56], [.2, -.62], [.08, -.36], [.24, -.22], [.06, -.2], [.05, .02]], s * .92, c); if (m === 1) { eye(g, -s * .3, -s * .5, s * .11, s * .08, WOOD.teal, .5); } });
        board(g, [[-.08, -.12], [.14, -.14], [.4, .06], [.52, .2], [.44, .32], [.2, .26], [-.06, .12]], s); eye(g, s * .1, -s * .02, s * .075, s * .055, '#ffd35c', .5); g.beginPath(); g.ellipse(s * .46, s * .22, s * .03, s * .024, 0, 0, TAU); g.fillStyle = WOOD.soot; g.fill(); board(g, [[.12, .26], [.2, .5], [.28, .28]], s, WOOD.dark); board(g, [[-.06, -.1], [-.26, -.1], [-.08, .02]], s, WOOD.red);
      });
      peg(g, 0, 0, s * .05);
    });
  });
  leg(.44, 0, WOOD.board); leg(-.4, 2.3, WOOD.board);
}
/** Резное крыло орла от плеча (нуль) вправо: доски-перья раскрываются веером, open 0…1, flap −1…1. @param {G} g @param {number} s @param {number} open @param {number} flap */
export function carvedWing(g, s, open, flap) {
  const n = 6;
  for (let i = n - 1; i >= 0; i--) {
    const q = i / (n - 1), a = mix(1.5, mix(-.32, 1.02, q), open) - flap * .5 * (1 - q * .5), L = s * mix(1.02, .62, q), b = s * .088;
    at(g, s * .06 * i * open, s * .03 * i * open, a, 1, 1, () => {
      poly(g, [[0, -b * .7], [L * .8, -b], [L, -b * .1], [L * .86, b], [0, b * .8]], true); ink(g, WOOD.board, 1.6, WOOD.soot);
      for (const [x0, x1, c] of /** @type {[number, number, string][]} */ ([[.38, .5, i % 2 ? WOOD.red : WOOD.teal], [.56, .62, WOOD.bone], [.78, 1, WOOD.soot]])) { poly(g, x1 === 1 ? [[L * .8, -b], [L, -b * .1], [L * .86, b]] : [[L * x0, -b * .95], [L * x1, -b * .97], [L * x1, b * .92], [L * x0, b * .9]], true); g.fillStyle = c; g.fill(); }
      poly(g, [[0, -b * .7], [L * .8, -b], [L, -b * .1], [L * .86, b], [0, b * .8]], true); g.strokeStyle = WOOD.soot; g.lineWidth = 1.6; g.stroke();
    });
  }
  board(g, [[-.06, -.1], [.3, -.16 - .05 * flap], [.44, -.02], [.26, .14], [-.04, .14]], s, WOOD.red); eye(g, s * .18, 0, s * .1, s * .07, WOOD.bone, 0); peg(g, 0, 0, s * .045);
}

// ── ЗВЕРЬ ──

export const PELT = { hi: '#d9b48a', mid: '#8a5b38', low: '#4a2c1c', edge: '#1e120c', bone: '#fff3dc', gum: '#a52a2a' };
/** Зубы рядом вдоль отрезка a→b, острия по нормали d. @param {G} g @param {P} a @param {P} b @param {number} n @param {number} d длина @param {number} [seed] */
export function teeth(g, a, b, n, d, seed = 0) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
  for (let i = 0; i < n; i++) { const q = (i + .5) / n, big = Math.abs(Math.abs(q - .5) - .33) < .5 / n ? 1.7 : mix(.7, 1, hash(i + seed)), W = L / n * .54, h = d * big, x = mix(a[0], b[0], q), y = mix(a[1], b[1], q); g.beginPath(); g.moveTo(x - ux * W, y - uy * W); g.quadraticCurveTo(x - ux * W * .5 - uy * h * .6, y - uy * W * .5 + ux * h * .6, x - uy * h, y + ux * h); g.quadraticCurveTo(x + ux * W * .7 - uy * h * .5, y + uy * W * .7 + ux * h * .5, x + ux * W, y + uy * W); g.closePath(); ink(g, PELT.bone, 1.2, PELT.edge); }
}
/** Когтистая лапа: запястье в нуле, пальцы вдоль x; spread — растопырена 0…1, L — предплечье за запястьем. @param {G} g @param {number} s @param {number} spread @param {number} L @param {number} t */
export function talonPaw(g, s, spread, L, t) {
  const l = g.createLinearGradient(-L, 0, s, 0); l.addColorStop(0, PELT.low); l.addColorStop(1, PELT.mid);
  shag(g, [...run(5, (q) => /** @type {P} */ ([mix(-L, -s * .1, q), -s * mix(.36, .46, q)])), ...run(5, (q) => /** @type {P} */ ([mix(-s * .1, -L, q), s * mix(.46, .36, q)]))], -s * .16, t); ink(g, l, 1.7, PELT.edge);
  for (let i = 3; i >= 0; i--) {
    const u = i / 3 * 2 - 1, a = u * mix(.16, .52, spread), x = s * .24, y = u * s * .36; at(g, x, y, a, 1, 1, () => {
      g.beginPath(); g.moveTo(s * .62, -s * .13); g.quadraticCurveTo(s * 1.12, -s * .16, s * 1.36, s * .1); g.quadraticCurveTo(s * 1, s * .06, s * .62, s * .13); g.closePath(); ink(g, PELT.bone, 1.4, PELT.edge);
      g.beginPath(); g.roundRect(-s * .1, -s * .19, s * .84, s * .38, s * .18); ink(g, PELT.mid, 1.4, PELT.edge); g.beginPath(); g.ellipse(s * .5, -s * .05, s * .14, s * .07, 0, 0, TAU); g.fillStyle = PELT.hi; g.fill();
    });
  }
  shag(g, run(11, (q) => /** @type {P} */ ([Math.cos(q * TAU) * s * .5, Math.sin(q * TAU) * s * .54]), 0, 11 / 12), s * .1, t); ink(g, PELT.mid, 1.4, PELT.edge); g.beginPath(); g.ellipse(-s * .04, -s * .16, s * .26, s * .14, -.2, 0, TAU); g.fillStyle = PELT.hi; g.globalAlpha *= .6; g.fill(); g.globalAlpha /= .6;
}
/** Хвост по точкам: позвонки сужаются, по хребту шипы, на конце костяной кинжал. @param {G} g @param {P[]} pts @param {number} w @param {number} [side] с какой стороны хребет */
export function spineTail(g, pts, w, side = 1) {
  const n = pts.length - 1, W = (/** @type {number} */ i) => w * (1 - .66 * i / n);
  const dir = (/** @type {number} */ i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  for (let i = 1; i < n; i += 2) { const a = dir(i) + side * -1.2, [x, y] = pts[i]; at(g, x, y, a, 1, 1, () => { g.beginPath(); g.moveTo(W(i) * .2, -W(i) * .34); g.lineTo(W(i) * 1.5, W(i) * .12 * side); g.lineTo(W(i) * .2, W(i) * .34); g.closePath(); ink(g, PELT.bone, 1.2, PELT.edge); }); }
  // на конце веер костяных шипов: два вбок и один прямо
  const e = pts[n], a = dir(n); for (const [q, L, z] of /** @type {[number, number, number][]} */ ([[-.95, 1, .2], [.95, 1, .2], [-.42, 1.2, .22], [.42, 1.2, .22], [0, 1.35, .24]])) at(g, e[0], e[1], a + q, 1, 1, () => { g.beginPath(); g.moveTo(-w * .1, -w * z); g.quadraticCurveTo(w * L * .55, -w * z * .8, w * L, 0); g.quadraticCurveTo(w * L * .55, w * z * .8, -w * .1, w * z); g.closePath(); ink(g, PELT.bone, 1.4, PELT.edge); });
  for (const [k, c] of /** @type {[number, string][]} */ ([[1.16, PELT.edge], [1, PELT.low], [.7, PELT.mid], [.24, PELT.hi]])) { g.strokeStyle = c; g.lineCap = 'round'; for (let i = 1; i <= n; i++) { g.lineWidth = Math.max(.6, W(i) * k); g.beginPath(); g.moveTo(...pts[i - 1]); g.lineTo(...pts[i]); g.stroke(); } }
  g.strokeStyle = 'rgba(30, 18, 12, .55)'; for (let i = 1; i < n; i++) { const b = dir(i) + Math.PI / 2, r = W(i) * .46, [x, y] = pts[i]; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x - Math.cos(b) * r, y - Math.sin(b) * r); g.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); g.stroke(); }
}

// ── ВЕЛИКАН ──

export const ROCK = { hi: '#d6cbb8', mid: '#8f8474', low: '#574e44', edge: '#231d18', glow: '#ffb45c' };
/** Рука великана: ладонь в нуле, пальцы вдоль x вниз хватом; grip 0 раскрыта, 1 сжала; L — предплечье. @param {G} g @param {number} s @param {number} grip @param {number} L @param {boolean} front пальцы перед добычей или вся рука за ней */
export function giantHand(g, s, grip, L, front) {
  const l = g.createLinearGradient(-L, 0, s, 0); l.addColorStop(0, ROCK.low); l.addColorStop(1, ROCK.mid);
  if (!front) {
    poly(g, [[-L, -s * .42], [-s * .5, -s * .5], [0, -s * .72], [s * .3, -s * .7], [s * .42, 0], [s * .3, s * .7], [0, s * .72], [-s * .5, s * .5], [-L, s * .42]], true); ink(g, l, 2, ROCK.edge);
    g.strokeStyle = ROCK.edge; g.lineWidth = 1.4; for (const [a, b, c, d] of [[-.9, -.44, -.7, .1], [-.7, .1, -1.1, .4], [-1.7, -.3, -1.4, .1]]) { g.beginPath(); g.moveTo(a * s, b * s); g.lineTo(c * s, d * s); g.stroke(); }
    for (let i = 0; i < 3; i++) { const x = -s * (.78 + i * .2); g.beginPath(); g.rect(x, -s * .56, s * .13, s * 1.12); ink(g, i === 1 ? '#c98f3e' : '#7a4a24', 1.3, ROCK.edge); }
    return;
  }
  for (let i = 0; i < 4; i++) { const y = (i - 1.5) * s * .36, a = mix(-.05, 1.05, grip), x0 = s * .26, x1 = x0 + Math.cos(a * .3) * s * .56, x2 = x1 + Math.cos(a * 1.9) * s * .5, y2 = y + Math.sin(a * .8) * s * .08; for (const [X, Y, U, V, w] of [[x1, y, x2, y2, .3], [x0, y, x1, y, .34]]) line(g, [[X, Y], [U, V]], [[s * w + 3, ROCK.edge], [s * w, ROCK.mid], [s * w * .4, ROCK.hi]]); }
  line(g, [[-s * .05, -s * .62], [s * .3, -s * mix(1.05, .8, grip)], [s * mix(.7, .62, grip), -s * mix(1.12, .62, grip)]], [[s * .36 + 3, ROCK.edge], [s * .36, ROCK.mid], [s * .13, ROCK.hi]]);
}

// ── БУРЯ ──

/** Перекати-поле: клубок сухих веток. burn 0…1 — занялся. @param {G} g @param {number} r @param {number} a @param {number} burn @param {number} gone сколько прогорело */
export function tumbleweed(g, r, a, burn, gone) {
  g.save(); g.rotate(a); g.lineCap = 'round';
  for (const [w, c] of /** @type {[number, string][]} */ ([[r * .16, '#2a1a0e'], [r * .09, burn > .5 ? '#5a3018' : '#b08a4c']])) { g.strokeStyle = c; g.lineWidth = w; for (let i = 0; i < 13; i++) { if (hash(i * 3.3) < gone) continue; const b = i / 13 * TAU, R = r * mix(.45, .98, hash(i)); g.beginPath(); g.ellipse(Math.cos(b) * r * .12, Math.sin(b) * r * .12, R, R * mix(.4, .9, hash(i + 5)), b * 1.7, 0, TAU * mix(.55, .9, hash(i + 9))); g.stroke(); } }
  if (burn > .02) { g.strokeStyle = `rgba(255, ${Math.round(mix(120, 200, burn))}, 80, ${Math.min(1, burn * 1.4)})`; g.lineWidth = r * .05; for (let i = 0; i < 13; i++) { if (hash(i * 3.3) < gone) continue; const b = i / 13 * TAU, R = r * mix(.45, .98, hash(i)); g.beginPath(); g.ellipse(Math.cos(b) * r * .12, Math.sin(b) * r * .12, R, R * mix(.4, .9, hash(i + 5)), b * 1.7, 0, TAU * mix(.55, .9, hash(i + 9)) * burn); g.stroke(); } }
  g.restore();
}
/** Бурун: гребень валится вправо. H — высота, curl 0…1 — насколько завернулся. Подошва на нуле, тянется влево на W. @param {G} g @param {number} W @param {number} H @param {number} curl @param {number} t */
export function breaker(g, W, H, curl, t) {
  const tip = /** @type {P} */ ([H * mix(.15, .82, curl), -H * mix(1, .52, curl ** 2)]), wob = (/** @type {number} */ q) => Math.sin(t / 70 + q * 11) * H * .025;
  g.beginPath(); g.moveTo(-W, 0); g.bezierCurveTo(-W * .6, -H * .12, -W * .34, -H * .92, 0, -H * 1.02 + wob(0)); g.quadraticCurveTo(H * .56 * curl + H * .1, -H * 1.12, tip[0], tip[1]); g.quadraticCurveTo(H * .4 * curl, -H * .78, H * .06, -H * .56); g.quadraticCurveTo(-H * .2, -H * .14, H * .42, 0); g.closePath();
  const l = g.createLinearGradient(0, -H, 0, 0); l.addColorStop(0, '#dff7ff'); l.addColorStop(.22, '#6fc3e2'); l.addColorStop(.7, '#1f6f9a'); l.addColorStop(1, 'rgba(18, 62, 98, .85)'); ink(g, l, 1.8, '#0e2f4a');
  g.strokeStyle = 'rgba(214, 244, 255, .7)'; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const q = .2 + i * .2; g.lineWidth = H * .024; g.beginPath(); g.moveTo(-W * (1 - q * .9), -H * .06); g.quadraticCurveTo(-W * .36 * (1 - q), -H * (.4 + .4 * q), -H * .04 * (3 - i) + H * .06, -H * (.86 - (3 - i) * .06)); g.stroke(); }
  // пена по губе волны: комья разной величины
  for (let i = 0; i < 9; i++) { const q = i / 8, x = mix(-H * .16, tip[0], q), y = mix(-H * 1.01, tip[1], q ** 1.7) - H * .05 * Math.sin(q * Math.PI) + wob(q + i), r = H * mix(.05, .1, hash(i)) * (1 + .15 * Math.sin(t / 60 + i * 2)); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = i % 3 ? '#f6fdff' : '#c9ecf8'; g.fill(); g.strokeStyle = 'rgba(14, 47, 74, .35)'; g.lineWidth = 1; g.stroke(); }
}
/** Перо инея: растёт от нуля вдоль x, боковые иглы под 60°. @param {G} g @param {number} L @param {number} q @param {number} seed */
export function fern(g, L, q, seed) {
  if (q <= .02) return; g.lineCap = 'round'; const n = 15, D = L * q;
  for (const [w, c] of /** @type {[number, string][]} */ ([[3, 'rgba(70, 130, 180, .45)'], [1.3, '#f4fcff']])) { g.strokeStyle = c; g.beginPath(); g.moveTo(0, 0); g.lineTo(D, 0); for (let i = 1; i < n; i++) { const u = i / n, x = L * u; if (x > D) break; const l = Math.min((D - x) * .9, L * .36 * Math.sin((u * .86 + .12) * Math.PI) ** .7 * (1 - u * .4)) * mix(.7, 1.15, hash(i + seed)); for (const m of [-1, 1]) { const X = x + (m > 0 ? L * .03 : 0); g.moveTo(X, 0); g.lineTo(X + l * .62, m * l * .78); if (l > L * .1) { g.moveTo(X + l * .28, m * l * .35); g.lineTo(X + l * .68, m * l * .36); } } } g.lineWidth = w; g.stroke(); }
}
export { clamp, part };
