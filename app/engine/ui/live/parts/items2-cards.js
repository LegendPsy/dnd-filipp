// КОЛОДА МНОГИХ ВЕЩЕЙ: двадцать две карты со своими знаками. Знак чертят пером и заливают: квадрат от −1 до 1. Лиц и зверей на картах нет:
// Череп стал косой, Рыцарь щитом с мечом, Шут колпаком с бубенцами, Эвриала треснувшим камнем.
import { at, DARK, ink, METAL, poly, rnd, TAU } from './items2-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */

/** Линия пера. @param {G} g @param {P[][]} l @param {string} c @param {number} w */
const pen = (g, l, c, w) => { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const p of l) p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
/** @param {G} g @param {P[]} p @param {string} c */
const cut = (g, p, c) => { poly(g, p, true); ink(g, c, .09); };
/** @param {G} g @param {number} x @param {number} y @param {number} r @param {string} c */
const ball = (g, x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, TAU); ink(g, c, .09); };
const star = (/** @type {number} */ R, /** @type {number} */ r, /** @type {number} */ n) => Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + i / n * Math.PI, z = i % 2 ? r : R; return /** @type {P} */ ([Math.cos(a) * z, Math.sin(a) * z]); });
const Y = '#e8b64a', L = '#fff0bd', B = '#4d7fb0', R = '#b5443c', S = '#b9c4d2', W = '#9a6a3e', K = '#2a2230', N = '#6d7683';
/** Пламя: лепесток с языком. @param {G} g @param {number} x @param {number} y @param {number} s @param {string} c */
const flame = (g, x, y, s, c) => { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - s * .7, y - s * .15, x - s * .5, y - s * .8, x - s * .05, y - s * 1.5); g.bezierCurveTo(x + s * .02, y - s * 1.05, x + s * .34, y - s * 1.1, x + s * .3, y - s * 1.32); g.bezierCurveTo(x + s * .75, y - s * .7, x + s * .6, y - s * .1, x, y); g.closePath(); ink(g, c, .08); };
/** Знаки по номеру карты. @type {((g: G) => void)[]} */
const SIGN = [
  (g) => { cut(g, [[-.85, -.5], [0, -.32], [.85, -.5], [.85, .52], [0, .7], [-.85, .52]], '#f3e6c4'); pen(g, [[[0, -.32], [0, .7]]], DARK, .08); for (let i = 0; i < 3; i++) pen(g, [[[-.68, -.22 + i * .24], [-.18, -.1 + i * .24]], [[.18, -.1 + i * .24], [.68, -.22 + i * .24]]], W, .06); flame(g, 0, -.42, .3, Y); },
  (g) => { for (let i = 0; i < 12; i++) at(g, 0, 0, i / 12 * TAU, 1, 1, () => cut(g, [[.5, -.1], [i % 2 ? .78 : 1, 0], [.5, .1]], Y)); ball(g, 0, 0, .48, L); },
  (g) => { g.beginPath(); g.arc(0, 0, .82, .7, TAU - .7); g.arc(.42, 0, .62, TAU - 1.02, 1.02, true); g.closePath(); ink(g, '#dfe7f4', .09); for (const [x, y] of [[.62, -.42], [.72, .28], [.4, .02]]) cut(g, star(.13, .05, 4).map(([a, b]) => /** @type {P} */ ([a + x, b + y])), L); },
  (g) => { cut(g, star(.95, .4, 5), Y); cut(g, star(.44, .19, 5), L); },
  (g) => { for (const [a, l] of [[-.18, 1.5], [0, 1.75], [.18, 1.45]]) at(g, .42, .42, -Math.PI * .75 + a, 1, 1, () => cut(g, [[0, -.14], [l, 0], [0, .14]], a ? R : Y)); ball(g, .42, .42, .32, L); },
  (g) => { cut(g, [[-.6, -.8], [.6, -.8], [.08, 0], [.6, .8], [-.6, .8], [-.08, 0]], '#d8ecf2'); cut(g, [[-.4, -.5], [.4, -.5], [.04, -.06], [-.04, -.06]], Y); cut(g, [[-.5, .74], [0, .28], [.5, .74]], Y); pen(g, [[[0, 0], [0, .4]]], Y, .07); for (const y of [-.88, .88]) pen(g, [[[-.72, y], [.72, y]]], W, .16); },
  (g) => { cut(g, [[-.5, .1], [-.5, -.7], [-.28, -.95], [0, -.74], [.28, -.95], [.5, -.7], [.5, .1]], R); cut(g, [[-.66, .1], [.66, .1], [.66, .42], [-.66, .42]], Y); for (const x of [-.52, .52]) pen(g, [[[x, .42], [x, .9]], [[x, .1], [x, -.16]]], W, .16); cut(g, star(.2, .09, 5).map(([a, b]) => /** @type {P} */ ([a, b - .36])), L); },
  (g) => { g.beginPath(); g.arc(0, -.52, .36, 0, TAU); g.arc(0, -.52, .17, 0, TAU, true); ink(g, Y, .09); cut(g, [[-.1, -.18], [.1, -.18], [.1, .92], [-.1, .92]], Y); cut(g, [[.1, .5], [.46, .5], [.46, .66], [.1, .66]], Y); cut(g, [[.1, .74], [.36, .74], [.36, .9], [.1, .9]], Y); },
  (g) => { g.beginPath(); g.moveTo(-.62, -.62); g.lineTo(.62, -.62); g.bezierCurveTo(.66, .2, .36, .7, 0, .94); g.bezierCurveTo(-.36, .7, -.66, .2, -.62, -.62); g.closePath(); ink(g, B, .1); cut(g, [[-.08, -.98], [.08, -.98], [.08, .42], [0, .62], [-.08, .42]], S); pen(g, [[[-.3, -.5], [.3, -.5]]], Y, .13); },
  (g) => { cut(g, [[-.85, -.2], [-.45, -.7], [.45, -.7], [.85, -.2], [0, .85]], '#5fc0d8'); cut(g, [[-.32, -.2], [.32, -.2], [0, .85]], '#c9f4fb'); pen(g, [[[-.85, -.2], [.85, -.2]], [[-.45, -.7], [-.32, -.2], [0, -.7], [.32, -.2], [.45, -.7]]], DARK, .05); },
  (g) => { for (const x of [-.5, 0, .5]) cut(g, [[x + .22, -.92], [x + .08, -.1], [x - .26, .94], [x - .1, 0]], R); },
  (g) => { ball(g, 0, 0, .86, B); ball(g, .06, 0, .7, K); ball(g, .1, .02, .5, '#0c0910'); pen(g, [[[-.7, -.44], [-.8, 0], [-.68, .46]]], L, .07); },
  (g) => { flame(g, 0, .9, 1.2, R); flame(g, .02, .84, .82, Y); flame(g, .03, .8, .42, L); },
  (g) => { pen(g, [[[.34, .95], [.02, -.72]]], W, .16); g.beginPath(); g.moveTo(.1, -.82); g.bezierCurveTo(-.5, -1, -1, -.62, -.98, .02); g.bezierCurveTo(-.74, -.42, -.4, -.52, .06, -.52); g.closePath(); ink(g, S, .09); pen(g, [[[.06, .18], [.4, .1]]], W, .13); },
  (g) => { cut(g, [[-.26, -.1], [.26, -.1], [.26, .74], [-.26, .74]], '#efe2c6'); g.beginPath(); g.ellipse(0, .78, .62, .16, 0, 0, TAU); ink(g, N, .09); pen(g, [[[0, -.1], [.02, -.3]]], DARK, .07); pen(g, [[[.02, -.36], [-.14, -.54], [.12, -.7], [-.06, -.94]]], N, .1); },
  (g) => { g.beginPath(); g.moveTo(-.7, .9); g.lineTo(-.7, -.2); g.arc(0, -.2, .7, Math.PI, 0); g.lineTo(.7, .9); g.closePath(); ink(g, K, .12); for (const x of [-.42, -.14, .14, .42]) pen(g, [[[x, -.72 + Math.abs(x) * .4], [x, .9]]], S, .11); pen(g, [[[-.7, .1], [.7, .1]], [[-.7, .55], [.7, .55]]], S, .11); },
  (g) => { cut(g, [[-.62, .66], [.62, .66], [.62, .92], [-.62, .92]], N); cut(g, [[-.36, .66], [-.36, -.24], [-.12, -.02], [.06, -.36], [.22, -.06], [.36, -.2], [.36, .66]], S); pen(g, [[[-.14, .6], [-.14, .12]], [[.12, .6], [.12, .06]]], N, .07); at(g, .52, -.62, .5, 1, 1, () => cut(g, [[-.4, -.16], [.36, -.16], [.3, .14], [-.3, .18]], S)); },
  (g) => { cut(g, [[-.6, .86], [-.74, -.1], [-.3, -.86], [.4, -.8], [.76, -.06], [.56, .86]], N); cut(g, [[-.3, -.86], [-.74, -.1], [-.1, -.2], [.02, -.82]], S); pen(g, [[[.02, -.82], [.14, -.36], [-.12, -.02], [.16, .3], [-.02, .84]]], K, .13); pen(g, [[[.14, -.36], [.44, -.22]], [[-.12, -.02], [-.42, .22]]], K, .08); },
  (g) => { at(g, 0, 0, .62, 1, 1, () => { cut(g, [[-.13, .2], [.13, .2], [.1, -.66], [0, -.98], [-.1, -.66]], S); cut(g, [[-.4, .2], [.4, .2], [.34, .36], [-.34, .36]], Y); cut(g, [[-.1, .36], [.1, .36], [.1, .8], [-.1, .8]], R); ball(g, 0, .88, .13, Y); }); },
  (g) => { pen(g, [[[0, -.86], [0, .8]], [[-.42, .84], [.42, .84]]], W, .14); pen(g, [[[-.78, -.56], [.78, -.56]]], Y, .11); for (const s of [-1, 1]) { pen(g, [[[s * .74, -.56], [s * .74 - .26, .06]], [[s * .74, -.56], [s * .74 + .26, .06]]], DARK, .045); g.beginPath(); g.arc(s * .74, .06, .3, 0, Math.PI); g.closePath(); ink(g, Y, .08); } ball(g, 0, -.88, .12, L); },
  (g) => { g.beginPath(); g.moveTo(-.3, -.52); g.bezierCurveTo(-1, -.05, -.82, .56, 0, .56); g.bezierCurveTo(.82, .56, 1, -.05, .3, -.52); g.closePath(); ink(g, W, .1); pen(g, [[[-.36, -.5], [.36, -.5]]], R, .14); cut(g, [[-.4, -.9], [-.2, -.56], [.2, -.56], [.4, -.9], [0, -.74]], W); pen(g, [[[-.1, .34], [.18, .5]]], K, .16); for (const [x, y] of [[.12, .74], [.34, .92], [-.12, .94]]) ball(g, x, y, .13, Y); },
  (g) => { for (const [s, c] of /** @type {[number, string][]} */ ([[-1, R], [1, B]])) { g.beginPath(); g.moveTo(0, -.3); g.bezierCurveTo(s * .3, -.95, s * .95, -.85, s * .86, -.02); g.bezierCurveTo(s * .7, -.34, s * .56, -.1, s * .5, .5); g.lineTo(0, .5); g.closePath(); ink(g, c, .09); ball(g, s * .86, .1, .15, Y); } cut(g, [[-.24, .5], [0, -.92], [.24, .5]], Y); ball(g, 0, -.92, .13, L); cut(g, [[-.6, .5], [.6, .5], [.56, .78], [-.56, .78]], L); },
];
/** Имена карт по номеру. */
export const CARDS = ['Визирь', 'Солнце', 'Луна', 'Звезда', 'Комета', 'Судьба', 'Трон', 'Ключ', 'Рыцарь', 'Драгоценность', 'Когти', 'Пустота', 'Огонь', 'Череп', 'Идиот', 'Тюрьма', 'Руины', 'Эвриала', 'Плут', 'Равновесие', 'Дурак', 'Шут'];
/** Карты, которых боятся: лист от них проседает. */
export const WOE = new Set([11, 12, 13, 14, 15, 16, 17, 18, 19, 21]);
/** Знак карты в квадрате со стороной 2s. @param {G} g @param {number} n от 1 до 22 @param {number} s */
export function sign(g, n, s) { const f = SIGN[Math.min(22, Math.max(1, n)) - 1]; g.save(); g.scale(s, s); f(g); g.restore(); }
/** Карта, середина в нуле: h — высота, n — номер, face — лицом ли, half — ширина в повороте. @param {G} g @param {number} h @param {number} n @param {boolean} face @param {number} [half] */
export function card(g, h, n, face, half = 1) {
  const W = h * .31, H = h / 2; g.save(); g.scale(Math.max(.02, half), 1); g.beginPath(); g.roundRect(-W, -H, W * 2, h, h * .05);
  if (face) {
    ink(g, '#f2e6c9', 1.8); g.beginPath(); g.roundRect(-W * .86, -H * .91, W * 1.72, h * .91, h * .03); g.strokeStyle = METAL.gold[2]; g.lineWidth = h * .014; g.stroke(); g.save(); g.translate(0, -h * .07); sign(g, n, W * .66); g.restore();
    g.fillStyle = '#4a2c1c'; g.font = `700 ${(h * (CARDS[n - 1].length > 9 ? .066 : .088)).toFixed(1)}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(CARDS[n - 1], 0, h * .37);
  } else {
    ink(g, '#2b2350', 1.8); g.beginPath(); g.roundRect(-W * .84, -H * .9, W * 1.68, h * .9, h * .03); g.strokeStyle = METAL.gold[1]; g.lineWidth = h * .016; g.stroke();
    for (const s of [-1, 1]) { poly(g, [[-W * .7, 0], [0, s * H * .78], [W * .7, 0]], true); g.strokeStyle = 'rgba(219, 169, 79, .75)'; g.lineWidth = h * .011; g.stroke(); } poly(g, star(W * .42, W * .17, 8), true); ink(g, METAL.gold[1], 1); for (const [x, y] of [[-.6, -.76], [.6, -.76], [-.6, .76], [.6, .76]]) { g.beginPath(); g.arc(x * W, y * H, h * .014, 0, TAU); g.fillStyle = METAL.gold[0]; g.fill(); }
  }
  g.restore();
}
/** Золотая пыль со знака. */
export const speck = () => /** @type {P} */ ([rnd(-1, 1), rnd(-1, 1)]);
