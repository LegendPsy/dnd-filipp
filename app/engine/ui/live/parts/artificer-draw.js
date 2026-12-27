// ВЕЩИ ИЗОБРЕТАТЕЛЯ (заход 3, порция 5.11): латунь, железо, медь, шестерни, поршни, защёлки. Всё это механизмы: у каждого видно, чем он движется.
// Каждая вещь рисуется вокруг своего нуля и смотрит вдоль оси x, если не сказано иначе.
import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { at, ink, poly, TAU } from './bard-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
/** Металл от блика к тени и цвет кромки. @type {string[]} */
export const BRASS = ['#fff0c2', '#d9a650', '#8f5d26', '#3d2712'], IRON = ['#e8eef4', '#98a5b4', '#505c6b', '#1d232c'], COPPER = ['#ffd9b8', '#cf7a48', '#7e3f22', '#351a10'];
/** Искры и окалина латуни. */
export const FILINGS = /** @type {import('../kit.js').Ramp} */ ([[.3, '#fff0c8'], [.7, '#d9a856'], [1, '#7d5a2c']]);
/** Ток изобретателя. */
export const CURRENT = '120, 214, 255';
export { at, both, clamp, ink, inn, mix, out, part, poly, rnd, TAU };

/** Заливка поперёк трубы: край, блик, тень. @param {G} g @param {number} y0 @param {number} y1 @param {string[]} c */
export const round = (g, y0, y1, c) => { const l = g.createLinearGradient(0, y0, 0, y1); l.addColorStop(0, c[1]); l.addColorStop(.24, c[0]); l.addColorStop(.5, c[1]); l.addColorStop(1, c[2]); return l; };
/** Косая заливка листа металла. @param {G} g @param {number} s @param {string[]} c */
export const sheen = (g, s, c) => { const l = g.createLinearGradient(-s, -s, s, s); l.addColorStop(0, c[0]); l.addColorStop(.42, c[1]); l.addColorStop(1, c[2]); return l; };
/** Труба или цилиндр вдоль x. @param {G} g @param {number} x @param {number} w @param {number} h @param {string[]} [c] @param {number} [r] */
export function tube(g, x, w, h, c = BRASS, r = 2) { g.beginPath(); g.roundRect(x, -h / 2, w, h, Math.min(r, h / 2, w / 2)); ink(g, round(g, -h / 2, h / 2, c), Math.max(.9, h * .07), c[3]); }
/** Заклёпка. @param {G} g @param {number} x @param {number} y @param {number} r @param {string[]} [c] */
export function rivet(g, x, y, r, c = BRASS) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c[3]; g.fill(); g.beginPath(); g.arc(x - r * .12, y - r * .16, r * .72, 0, TAU); g.fillStyle = c[0]; g.fill(); }
/** Шестерня со спицами. @param {G} g @param {number} r @param {number} n зубьев @param {number} a @param {string[]} [c] @param {number} [arms] */
export function gear(g, r, n, a, c = BRASS, arms = 5) {
  if (r < 1) return;
  g.save(); g.rotate(a); g.beginPath();
  const s = TAU / n; for (let i = 0; i < n; i++) for (const [q, k] of [[-.32, .84], [-.19, 1], [.19, 1], [.32, .84]]) g.lineTo(Math.cos((i + q) * s) * r * k, Math.sin((i + q) * s) * r * k);
  g.closePath();
  for (let i = 0; i < arms; i++) { const b = TAU / arms, a0 = i * b + .2, a1 = (i + 1) * b - .2; g.moveTo(Math.cos(a0) * r * .34, Math.sin(a0) * r * .34); g.arc(0, 0, r * .66, a0, a1); g.arc(0, 0, r * .34, a1, a0, true); g.closePath(); }
  g.fillStyle = sheen(g, r, c); g.fill('evenodd'); g.strokeStyle = c[3]; g.lineWidth = Math.max(.8, r * .06); g.lineJoin = 'round'; g.stroke();
  g.restore(); rivet(g, 0, 0, r * .17, c);
}
/** Поршень: гильза и шток, что из неё выходит. @param {G} g @param {number} L длина гильзы @param {number} ext @param {number} b @param {string[]} [c] */
export function piston(g, L, ext, b, c = IRON) { tube(g, L * .4, L * .6 + ext, b * .52, IRON, 1); tube(g, 0, L, b, c); for (const x of [L * .08, L * .86]) tube(g, x, L * .1, b * 1.26, BRASS, 1.5); }
/** Телескопическая опора из точки в точку. @param {G} g @param {P} a @param {P} b @param {number} w @param {number} [L] */
export function strut(g, a, b, w, L) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), l = Math.min(L || d * .6, d); at(g, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), 1, 1, () => { piston(g, l, Math.max(0, d - l), w); }); }
/** Трос или шланг. @param {G} g @param {P[]} pts @param {number} w @param {string[]} c */
export function cable(g, pts, w, c = COPPER) {
  g.lineCap = g.lineJoin = 'round'; for (const [k, col] of /** @type {[number, string][]} */ ([[1.5, c[3]], [1.05, c[2]], [.7, c[1]], [.22, c[0]]])) { poly(g, pts); g.strokeStyle = col; g.lineWidth = w * k; g.stroke(); }
}
/** Кривая через четыре точки. @param {P} a @param {P} b @param {P} c @param {P} d @param {number} n @returns {P[]} */
export const curve = (a, b, c, d, n) => Array.from({ length: n + 1 }, (_, i) => { const q = i / n, p = 1 - q; return /** @type {P} */ ([p * p * p * a[0] + 3 * p * p * q * b[0] + 3 * p * q * q * c[0] + q * q * q * d[0], p * p * p * a[1] + 3 * p * p * q * b[1] + 3 * p * q * q * c[1] + q * q * q * d[1]]); });

/**
 * Кулак в механической перчатке, костяшки вперёд. s — половина высоты кулака, open — пальцы выпрямлены, lit — светится мембрана на тыле.
 * @param {G} g @param {number} s @param {{c?: string[], open?: number, lit?: number, rgb?: string, arm?: number}} [o]
 */
export function fist(g, s, { c = IRON, open = 0, lit = 0, rgb = CURRENT, arm = 1.6 } = {}) {
  const lw = Math.max(1, s * .07);
  if (arm > 0) { tube(g, -s * (1.3 + arm), s * (arm + .4), s * 1.36, c, s * .2); for (let i = 0; i < arm * 1.6; i++) tube(g, -s * (1.62 + i * .6), s * .2, s * 1.56, BRASS, 2); }
  // раструб и тыл ладони
  poly(g, [[-s * 1.5, -s * .74], [-s * .95, -s * 1.02], [s * .2, -s * 1.02], [s * .34, 0], [s * .2, s * 1.02], [-s * .95, s * .96], [-s * 1.5, s * .74]], true); ink(g, sheen(g, s, c), lw, c[3]);
  poly(g, [[-s * 1.02, -s * .84], [s * .08, -s * .84], [s * .1, -s * .62], [-s * 1.04, -s * .62]], true); g.fillStyle = 'rgba(255, 255, 255, .28)'; g.fill();
  // четыре пальца: фаланга и сгиб
  for (let i = 0; i < 4; i++) { const y = -s * .98 + i * s * .49, l = s * (.86 - Math.abs(i - 1.3) * .07 + open * .8); g.beginPath(); g.roundRect(s * .06, y, l, s * .47, s * .2); ink(g, round(g, y, y + s * .47, c), lw * .9, c[3]); g.beginPath(); g.roundRect(s * .14, y + s * .05, s * .34, s * .37, s * .1); ink(g, round(g, y, y + s * .47, BRASS), lw * .6, BRASS[3]); }
  // большой палец прижат поверх
  at(g, -s * .5, s * .62, -.5 - open * .8, 1, 1, () => { g.beginPath(); g.roundRect(-s * .12, -s * .24, s * 1.22, s * .46, s * .22); ink(g, round(g, -s * .24, s * .22, c), lw, c[3]); rivet(g, s * .16, 0, s * .1); });
  // мембрана на тыле
  g.beginPath(); g.arc(-s * .56, -s * .16, s * .4, 0, TAU); ink(g, sheen(g, s * .4, BRASS), lw * .8, BRASS[3]); g.beginPath(); g.arc(-s * .56, -s * .16, s * .27, 0, TAU); g.fillStyle = lit > .02 ? `rgba(${rgb}, ${.35 + .65 * lit})` : '#26303c'; g.fill(); if (lit > .5) { g.beginPath(); g.arc(-s * .56, -s * .16, s * .15, 0, TAU); g.fillStyle = '#ffffff'; g.fill(); }
}

/** Излучатель на предплечье: катушка и три зубца. on — сколько витков горит, spread — зубцы раздвинуты. @param {G} g @param {number} s @param {number} on @param {number} spread */
export function emitter(g, s, on, spread) {
  tube(g, -s * 4.6, s * 2.5, s * 1.7, IRON, s * .3); tube(g, -s * 4.3, s * .3, s * 1.95); tube(g, -s * 2.5, s * .34, s * 1.95); tube(g, -s * 2.16, s * 2.1, s * 1.02, COPPER, 2);
  for (let i = 0; i < 6; i++) { const q = clamp(on * 6 - i), x = -s * (2 - i * .33); g.beginPath(); g.ellipse(x, 0, s * .15, s * .72, 0, 0, TAU); g.strokeStyle = COPPER[3]; g.lineWidth = s * .24; g.stroke(); g.strokeStyle = q > 0 ? `rgba(${Math.round(mix(207, 226, q))}, ${Math.round(mix(122, 246, q))}, ${Math.round(mix(72, 255, q))}, 1)` : COPPER[1]; g.lineWidth = s * .15; g.stroke(); }
  for (const k of [-1, 0, 1]) at(g, 0, k * s * .5, k * spread * .5, 1, 1, () => { poly(g, [[-s * .2, -s * .17], [s * .8, -s * .15], [s * 1.55, -k * s * .3], [s * .8, s * .15], [-s * .2, s * .17]], true); ink(g, round(g, -s * .2, s * .2, IRON), Math.max(1, s * .08), IRON[3]); });
  tube(g, -s * .2, s * .34, s * 1.6);
}

/**
 * Мистическая пушка, тот же силуэт, что на её листе: ствол, обручи, колесо. kind: fire, bolt, ward. pull — тетива баллисты, open — лепестки защитника, heat — раскалилась.
 * @param {G} g @param {number} s половина длины @param {'fire'|'bolt'|'ward'} kind @param {{roll?: number, back?: number, heat?: number, pull?: number, open?: number, tilt?: number, only?: string}} [o] only — нарисовать одну часть (для взрыва)
 */
export function cannon(g, s, kind, { roll = 0, back = 0, heat = 0, pull = 0, open = 0, tilt = 0, only = '' } = {}) {
  const lw = Math.max(1, s * .035), is = (/** @type {string} */ k) => !only || only === k;
  if (is('trail')) { poly(g, [[-s * .3, s * .2], [-s * .98, s * .62], [-s * .9, s * .72], [-s * .1, s * .36]], true); ink(g, sheen(g, s * .5, ['#b98a5a', '#7c5230', '#4d2f1a']), lw, '#2a180d'); }
  at(g, 0, 0, tilt, 1, 1, () => { g.save(); g.translate(-back * s * .3, 0);
    if (is('barrel')) {
      if (kind === 'bolt') { // плечи баллисты и тетива
        for (const k of [-1, 1]) { g.beginPath(); g.moveTo(s * .52, k * s * .12); g.quadraticCurveTo(s * (.5 - pull * .1), k * s * .6, s * (.34 - pull * .24), k * s * .78); g.lineCap = 'round'; g.strokeStyle = IRON[3]; g.lineWidth = s * .13; g.stroke(); g.strokeStyle = IRON[1]; g.lineWidth = s * .08; g.stroke(); }
        poly(g, [[s * (.34 - pull * .24), -s * .78], [s * (.34 - pull * .74), 0], [s * (.34 - pull * .24), s * .78]]); g.strokeStyle = '#efe6d2'; g.lineWidth = s * .03; g.stroke();
      }
      poly(g, [[-s * .74, -s * .2], [s * .46, -s * .16], [s * .72, kind === 'fire' ? -s * .3 : -s * .2], [s * .78, kind === 'fire' ? -s * .3 : -s * .2], [s * .78, kind === 'fire' ? s * .3 : s * .2], [s * .72, kind === 'fire' ? s * .3 : s * .2], [s * .46, s * .16], [-s * .74, s * .2], [-s * .9, s * .1], [-s * .9, -s * .1]], true); ink(g, round(g, -s * .26, s * .26, BRASS), lw, BRASS[3]);
      if (heat > .02) { const l = g.createLinearGradient(-s * .2, 0, s * .78, 0); l.addColorStop(0, 'rgba(255, 120, 40, 0)'); l.addColorStop(1, `rgba(255, 150, 70, ${.75 * heat})`); g.fillStyle = l; g.fillRect(-s * .2, -s * .24, s * .98, s * .48); }
      for (const x of [-.6, -.1, .36]) tube(g, s * x, s * .09, s * .5, IRON, 1.5);
      rivet(g, -s * .92, 0, s * .1, IRON);
      if (kind === 'fire') { at(g, -s * .28, -s * .34, 0, 1, 1, () => tube(g, -s * .26, s * .5, s * .26, COPPER, s * .12)); cable(g, [[-s * .02, -s * .34], [s * .2, -s * .36], [s * .3, -s * .18]], s * .05); }
      if (kind === 'ward') for (const k of [-1, 1]) for (const [m, z] of [[.62, 1], [.3, .8]]) at(g, s * .7, k * s * .1, k * open * m * 1.5, 1, 1, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * .2, k * s * .24 * z, s * .56 * z, k * s * .08); g.quadraticCurveTo(s * .3, -k * s * .04, 0, 0); ink(g, sheen(g, s * .3, IRON), lw * .8, IRON[3]); });
    }
    g.restore(); });
  if (is('wheel')) at(g, -s * .16, s * .44, roll, 1, 1, () => { const r = s * .34; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.arc(0, 0, r * .74, 0, TAU, true); ink(g, sheen(g, r, ['#c79a68', '#8a5d38', '#50321d']), lw, '#2a180d'); for (let i = 0; i < 6; i++) at(g, 0, 0, i * TAU / 6, 1, 1, () => tube(g, r * .1, r * .7, r * .13, ['#c79a68', '#8a5d38', '#50321d', '#2a180d'], 1)); rivet(g, 0, 0, r * .22); });
}

/** Склянка эликсира, та же, что на полке: горлышко вверх, ноль в середине. fill — сколько налито; жидкость стоит по горизонту. @param {G} g @param {number} s высота @param {number} fill @param {string} col @param {number} a её наклон сейчас @param {number} t @param {boolean} [cork] */
export function bottle(g, s, fill, col, a, t, cork = false) {
  const k = s / 40, body = () => { g.beginPath(); g.moveTo(-3.5 * k, -15 * k); g.lineTo(3.5 * k, -15 * k); g.lineTo(3.5 * k, -7.5 * k); g.lineTo(11.200 * k, 8.900 * k); g.quadraticCurveTo(13.500 * k, 15.500 * k, 7 * k, 15.500 * k); g.lineTo(-7 * k, 15.500 * k); g.quadraticCurveTo(-13.500 * k, 15.500 * k, -11.200 * k, 8.900 * k); g.lineTo(-3.5 * k, -7.5 * k); g.closePath(); };
  body(); g.fillStyle = 'rgba(222, 238, 246, .16)'; g.fill();
  if (fill > .01) { g.save(); body(); g.clip(); g.rotate(-a); const h = mix(17, 13, Math.abs(Math.sin(a))) * k, y = h - fill * h * 1.7 + 4 * k * Math.cos(a), n = 10; g.beginPath(); g.moveTo(-s, s); for (let i = 0; i <= n; i++) g.lineTo(-s + 2 * s * i / n, y + Math.sin(i * 1.4 + t / 90) * k * .7); g.lineTo(s, s); g.closePath(); g.fillStyle = col; g.fill(); g.fillStyle = 'rgba(255, 255, 255, .35)'; g.fillRect(-s, y - k * .2, s * 2, k * 1.1); g.restore(); }
  body(); g.strokeStyle = 'rgba(18, 16, 28, .75)'; g.lineWidth = 3.2 * k; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = '#e4eef4'; g.lineWidth = 1.6 * k; g.stroke();
  g.beginPath(); g.moveTo(-4.500 * k, -2 * k); g.lineTo(-8.500 * k, 7.500 * k); g.strokeStyle = 'rgba(255, 255, 255, .75)'; g.lineCap = 'round'; g.lineWidth = 1.5 * k; g.stroke();
  g.beginPath(); g.roundRect(-5 * k, -17 * k, 10 * k, 3.4 * k, 1.2 * k); ink(g, '#dfeaf0', k, '#2b3644'); if (cork) plug(g, k, 0, -19.5 * k);
}
/** Пробка. @param {G} g @param {number} k @param {number} x @param {number} y */
export function plug(g, k, x, y) { g.beginPath(); g.roundRect(x - 3.6 * k, y - 3 * k, 7.2 * k, 6 * k, 1.4 * k); ink(g, '#b58656', 1.2 * k, '#4a3018'); }

/**
 * Стальной защитник: пёс из листов и шарниров, смотрит вправо, лапы на нуле. s — половина длины туловища. part(name) сдвигает кусок: {x, y, a} или null, если его ещё нет.
 * @param {G} g @param {number} s @param {{legs?: number[], head?: number, jaw?: number, eye?: number, tail?: number, drop?: number, rust?: number, piece?: (name: string, i: number) => {x: number, y: number, a: number} | null}} [o]
 */
export function hound(g, s, { legs = [0, 0, 0, 0], head = 0, jaw = 0, eye = 1, tail = 0, drop = 0, rust = 0, piece } = {}) {
  const lw = Math.max(1, s * .05), M = rust > .5 ? ['#b98f6e', '#7d5843', '#4d342b', '#231713'] : IRON, Y = -s * (1.02 - drop * .5); let i = 0;
  const put = (/** @type {string} */ name, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ a, /** @type {() => void} */ f) => { const d = piece ? piece(name, i++) : { x: 0, y: 0, a: 0 }; if (d) at(g, x + d.x, y + d.y, a + d.a, 1, 1, f); };
  const leg = (/** @type {number} */ k, /** @type {number} */ x, /** @type {boolean} */ far) => put('leg' + k, x, Y + s * .14, legs[k] * .8, () => {
    const c = far ? [M[1], M[2], M[3], M[3]] : M, bend = drop * 1.1, kn = s * .44, hind = k % 2 ? 1 : -1;
    at(g, 0, 0, Math.PI / 2 + hind * (.32 + bend), 1, 1, () => { g.beginPath(); g.moveTo(-s * .14, -s * .2); g.quadraticCurveTo(s * .3, -s * .24, kn, -s * .08); g.lineTo(kn, s * .08); g.quadraticCurveTo(s * .2, s * .22, -s * .14, s * .16); g.closePath(); ink(g, round(g, -s * .2, s * .2, c), lw, M[3]);
      at(g, kn, 0, -hind * (.62 + bend * 1.8), 1, 1, () => { tube(g, 0, s * .5, s * .13, c, 2); at(g, s * .5, 0, -Math.PI / 2 + hind * (.3 + bend * .8), 1, 1, () => { g.beginPath(); g.roundRect(-s * .1, -s * .1, s * .3, s * .17, s * .05); ink(g, c[1], lw * .8, M[3]); }); });
      at(g, kn, 0, 0, 1, 1, () => gear(g, s * .13, 8, 0, far ? [BRASS[1], BRASS[2], BRASS[3], BRASS[3]] : BRASS, 0)); });
  });
  leg(0, -s * .66, true); leg(1, s * .62, true);
  put('tail', -s * .95, Y - s * .1, -2.5 + tail, () => { for (let j = 0; j < 4; j++) { g.translate(s * .17, 0); g.rotate(-.16); tube(g, -s * .13, s * .18, s * (.15 - j * .025), j % 2 ? BRASS : M, 2); } });
  put('body', 0, Y, 0, () => {
    g.beginPath(); g.moveTo(-s, -s * .16); g.quadraticCurveTo(-s * .6, -s * .4, 0, -s * .32); g.quadraticCurveTo(s * .6, -s * .44, s * .98, -s * .2); g.lineTo(s * .9, s * .3); g.quadraticCurveTo(s * .4, s * .42, 0, s * .22); g.quadraticCurveTo(-s * .5, s * .14, -s * .96, s * .2); g.closePath(); ink(g, round(g, -s * .4, s * .4, M), lw, M[3]);
    for (const x of [-.5, -.18, .14]) { g.beginPath(); g.moveTo(s * x, -s * .33); g.quadraticCurveTo(s * (x + .1), 0, s * x, s * .21); g.strokeStyle = M[3]; g.lineWidth = lw * .8; g.stroke(); rivet(g, s * (x + .05), -s * .24, s * .035); }
    g.beginPath(); g.moveTo(-s * .8, -s * .29); g.quadraticCurveTo(0, -s * .5, s * .8, -s * .36); g.strokeStyle = BRASS[3]; g.lineWidth = s * .13; g.lineCap = 'round'; g.stroke(); g.strokeStyle = BRASS[1]; g.lineWidth = s * .08; g.stroke();
    at(g, s * .52, -s * .02, 0, 1, 1, () => { gear(g, s * .22, 10, eye * 1.2, BRASS, 0); g.beginPath(); for (let j = 0; j < 6; j++) g.lineTo(Math.cos(j * TAU / 6) * s * .12, Math.sin(j * TAU / 6) * s * .12); g.closePath(); ink(g, eye > .3 ? '#a6efff' : '#33424f', lw * .5, '#16222c'); });
  });
  leg(2, -s * .72, false); leg(3, s * .56, false);
  put('head', s * .92, Y - s * .26, -.55 + head, () => {
    tube(g, -s * .12, s * .44, s * .32, M, s * .1); tube(g, s * .12, s * .1, s * .37);
    at(g, s * .4, -s * .04, .55, 1, 1, () => {
      at(g, s * .04, s * .12, jaw * .55, 1, 1, () => { poly(g, [[-s * .08, -s * .02], [s * .5, -s * .02], [s * .46, s * .1], [0, s * .13]], true); ink(g, M[2], lw * .8, M[3]); });
      for (const k of [0, 1]) { poly(g, [[-s * (.14 - k * .14), -s * .2], [-s * (.24 - k * .14), -s * .52], [s * (.06 + k * .1), -s * .24]], true); ink(g, k ? M[0] : M[2], lw * .8, M[3]); }
      poly(g, [[-s * .26, -s * .14], [-s * .08, -s * .28], [s * .22, -s * .24], [s * .62, -s * .06], [s * .64, s * .1], [s * .1, s * .15], [-s * .2, s * .17]], true); ink(g, sheen(g, s * .4, M), lw, M[3]);
      poly(g, [[s * .04, -s * .13], [s * .28, -s * .08], [s * .24, -s * .01], [s * .04, -s * .05]], true); g.fillStyle = eye > .05 ? `rgba(150, 240, 255, ${.3 + .7 * eye})` : '#141a21'; g.fill(); rivet(g, -s * .12, s * .03, s * .05); g.fillStyle = M[3]; g.beginPath(); g.arc(s * .59, -s * .01, s * .05, 0, TAU); g.fill();
    });
  });
}

/** Гаечный ключ. @param {G} g @param {number} L @param {number} b */
export function wrench(g, L, b) { tube(g, 0, L * .8, b * .5, IRON, 2); tube(g, L * .16, L * .3, b * .62, COPPER, 2); g.beginPath(); g.arc(L * .88, 0, b, .55, TAU - .55); g.lineTo(L * .92, -b * .3); g.lineTo(L * .92, b * .3); g.closePath(); ink(g, sheen(g, b * 3, IRON), 1.4, IRON[3]); g.beginPath(); g.arc(0, 0, b * .55, 0, TAU); g.arc(0, 0, b * .24, 0, TAU, true); ink(g, IRON[1], 1.2, IRON[3]); }
/** Молоток. @param {G} g @param {number} L @param {number} b */
export function maul(g, L, b) { tube(g, 0, L, b * .42, ['#d8ab78', '#a2703f', '#6d4524', '#2e1a0c'], 2); g.beginPath(); g.roundRect(L * .78, -b, L * .26, b * 2, 3); ink(g, sheen(g, b * 2, IRON), 1.4, IRON[3]); poly(g, [[L * .8, -b], [L * 1.02, -b], [L * .91, -b * 1.7]], true); ink(g, IRON[0], 1.2, IRON[3]); }
/** Отвёртка. @param {G} g @param {number} L @param {number} b */
export function driver(g, L, b) { tube(g, L * .4, L * .56, b * .24, IRON, 1); poly(g, [[L * .92, -b * .24], [L * 1.04, -b * .1], [L * 1.04, b * .1], [L * .92, b * .24]], true); ink(g, IRON[0], 1, IRON[3]); g.beginPath(); g.roundRect(0, -b * .55, L * .42, b * 1.1, b * .4); ink(g, round(g, -b * .55, b * .55, ['#ffb7a0', '#c9483a', '#7a211d', '#30100e']), 1.3, '#30100e'); tube(g, L * .38, L * .07, b * .8); }
/** Клещи: a — раскрыты. @param {G} g @param {number} L @param {number} b @param {number} a */
export function tongs(g, L, b, a) { for (const k of [-1, 1]) at(g, L * .6, 0, k * a, 1, k, () => { g.beginPath(); g.moveTo(-L * .6, b * .75); g.quadraticCurveTo(-L * .3, b * .9, 0, b * .2); g.lineTo(0, -b * .2); g.quadraticCurveTo(L * .2, -b * .75, L * .42, -b * .12); g.lineTo(L * .42, b * .05); g.quadraticCurveTo(L * .16, -b * .1, L * .06, b * .3); g.quadraticCurveTo(-L * .3, b * 1.5, -L * .6, b * 1.2); g.closePath(); ink(g, sheen(g, b * 2, k > 0 ? IRON : COPPER), 1.3, IRON[3]); }); rivet(g, L * .6, 0, b * .3); }
/** Подпружиненная клемма, пасть вперёд. @param {G} g @param {number} s @param {number} open @param {number} lit */
export function clip(g, s, open, lit) { for (const k of [-1, 1]) at(g, 0, 0, k * open * .5, 1, k, () => { g.beginPath(); g.moveTo(-s * 1.3, s * .5); g.lineTo(-s * .2, s * .34); g.lineTo(s * 1.2, s * .3); for (let i = 0; i < 6; i++) g.lineTo(s * (1.2 - i * .2), i % 2 ? s * .22 : s * .02); g.lineTo(0, 0); g.lineTo(-s * 1.3, s * .16); g.closePath(); ink(g, round(g, 0, s * .5, COPPER), Math.max(1, s * .08), COPPER[3]); }); gear(g, s * .3, 8, 0, BRASS, 0); if (lit > 0) { g.beginPath(); g.arc(0, 0, s * .14, 0, TAU); g.fillStyle = `rgba(230, 248, 255, ${lit})`; g.fill(); } }
/** Точильный круг: крутится, бок в метинах. @param {G} g @param {number} r @param {number} a */
export function grindstone(g, r, a) { g.beginPath(); g.arc(0, 0, r, 0, TAU); ink(g, sheen(g, r, ['#e6e0d6', '#a59c90', '#5d564f']), Math.max(1.4, r * .05), '#26221f'); g.save(); g.rotate(a); for (let i = 0; i < 15; i++) { const b = i * 2.4, z = r * (.38 + (i * 37 % 10) / 10 * .5); g.beginPath(); g.arc(0, 0, z, b, b + .26); g.strokeStyle = i % 2 ? 'rgba(255, 255, 255, .4)' : 'rgba(50, 42, 38, .45)'; g.lineWidth = r * .05; g.lineCap = 'round'; g.stroke(); } gear(g, r * .32, 8, 0, BRASS, 4); g.restore(); }
/** Рупор: лепестки q раскрыты, раструб смотрит вдоль x. blow — его распирает звуком. @param {G} g @param {number} s @param {number} q @param {number} blow */
export function trumpet(g, s, q, blow) {
  const R = s * mix(.22, 1, q) * (1 + blow * .13), N = 7; g.beginPath(); g.moveTo(-s * 1.3, -s * .1); g.quadraticCurveTo(-s * .3, -s * .16, 0, -R * .94); g.lineTo(0, R * .94); g.quadraticCurveTo(-s * .3, s * .16, -s * 1.3, s * .1); g.closePath(); ink(g, round(g, -R, R, BRASS), Math.max(1.2, s * .05), BRASS[3]);
  for (let i = 1; i < 4; i++) for (const k of [-1, 1]) { g.beginPath(); g.moveTo(-s * 1.2, 0); g.quadraticCurveTo(-s * .3, k * s * .05 * i, 0, k * R * .3 * i); g.strokeStyle = 'rgba(80, 48, 16, .5)'; g.lineWidth = 1; g.stroke(); }
  // лепестки по краю раструба: сложены вдоль, раскрываются наружу
  for (let i = 0; i < N; i++) { const a = (i / (N - 1) - .5) * 2, y = a * R * .94, w = R * .36; g.beginPath(); g.moveTo(-s * .02, y - w * .5); g.quadraticCurveTo(s * .3, y - w * .7 + a * s * .2 * q, s * (.34 - Math.abs(a) * .1 * q), y + a * s * .22 * q); g.quadraticCurveTo(s * .3, y + w * .7 + a * s * .2 * q, -s * .02, y + w * .5); g.closePath(); ink(g, i % 2 ? BRASS[0] : BRASS[1], Math.max(1, s * .04), BRASS[3]); }
  g.beginPath(); g.ellipse(0, 0, R * .16, R * .72, 0, 0, TAU); g.fillStyle = 'rgba(46, 26, 10, .75)'; g.fill();
}
