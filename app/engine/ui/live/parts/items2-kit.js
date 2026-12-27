// ОБЩИЕ ПРИЁМЫ СЦЕН «ОСОБЕННЫЕ ВЕЩИ И ПЕРВЫЕ ЧЕРТЫ» (items2*.js, заход 4, порция 6.3): соседи по сторонам, удар, след, свет.
import { both, inn, out, rnd } from '../kit.js';
import { part } from './items2-draw.js';
import { cards, near } from './spells3a-kit.js';
import { fan, thump } from './fighter-kit.js';
import { jolt } from './fighter-draw.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {[number, number]} P */

/** Вошёл, постоял, ушёл: 0…1…1…0. @param {number} t @param {number} a @param {number} b @param {number} c @param {number} d */
export const stay = (t, a, b, c, d) => both(part(t, a, b)) * (1 - both(part(t, c, d)));
/** Сосед сбоку, а нет его, ближний: толкать удобнее вдоль строки. @param {World} w @returns {Tile} */
export const beside = (w) => { const { me } = w, s = (/** @type {Tile} */ p) => Math.abs(p.y - me.y) * 4 + Math.abs(p.x - me.x) + Math.abs(p.w - me.w) * .5; return cards(w).sort((a, b) => s(a) - s(b))[0] || me; };
/** Сосед не дальше far, над которым и под которым есть лист. @param {World} w @param {number} n */
export const around = (w, n) => near(w, w.me, n);
/** Откуда прилететь: дальний боковой край листа, чтобы путь было видно. −1 слева, 1 справа; своя сторона, если назвать. @param {World} w @param {number} [side] */
export const edgeX = (w, side = w.me.x > w.view.x ? -1 : 1) => ({ side, x: side < 0 ? w.view.l - 60 * w.k : w.view.l + w.view.w + 60 * w.k });
/** Удар: толчок листа, искры. @param {World} w @param {number} x @param {number} y @param {number} push @param {number} [n] @param {string} [c] @param {Tile[]} skip */
export const blow = (w, x, y, push, n = 12, c = 'steel', ...skip) => { thump(w, /** @type {any} */ ({ ...w.me, x, y }), push, ...skip); if (n) fan(w, x, y, -Math.PI / 2, 2.6, n, 260, c); };
/** Пыль от точки вдоль a. @param {World} w @param {number} x @param {number} y @param {number} a @param {number} wide @param {number} n @param {number} [v] @param {number} [r] */
export const puffs = (w, x, y, a, wide, n, v = 130, r = 15, m = 'dust') => { for (let i = n; i--;) { const b = a + rnd(-wide, wide), z = rnd(.3, 1) * v; w.F.puff(m, x, y, Math.cos(b) * z, Math.sin(b) * z * .8, 4 * w.k, rnd(.6, 1.15) * r * w.k, rnd(.35, .75), { a: .7 }); } };
/** Дрожит, пока держат: частота hz, сила 1. @param {number} t @param {number} [hz] */
export const shiver = (t, hz = 9) => Math.sin(t * hz / 160) * .6 + Math.sin(t * hz / 97 + 1) * .4;
/** Тень вещи над листом: мягкая, та же форма. @param {CanvasRenderingContext2D} g @param {number} x @param {number} y @param {number} W @param {number} H @param {number} h высота 0…1 */
export function shade(g, x, y, W, H, h) { if (h <= .01) return; for (let i = 0; i < 5; i++) { const d = (i - 2) * 3 * h; g.fillStyle = `rgba(6, 4, 10, ${.1 * Math.min(1, h * 3)})`; g.beginPath(); g.roundRect(x - W + 14 * h + d, y - H + 24 * h + d, (W - d) * 2, Math.max(2, (H - d) * 2), 12); g.fill(); } }
/** Тело качнулось от удара и вернулось. @param {number} t @param {number[]} at @param {number} [tau] @param {number} [q] */
export const shocks = (t, at, tau = 100, q = 30) => at.reduce((s, T) => s + jolt(t, T, tau, q), 0);
/** Ломаная вдоль контура прямоугольника: u от 0 до 1 по часовой от левого верхнего угла. @param {{l: number, t: number, w: number, h: number}} b @param {number} u @param {number} [m] отступ @returns {P} */
export function rim(b, u, m = 0) {
  const W = b.w + m * 2, H = b.h + m * 2, L = (W + H) * 2; let s = ((u % 1) + 1) % 1 * L; const l = b.l - m, t = b.t - m;
  if (s < W) return [l + s, t]; s -= W; if (s < H) return [l + W, t + s]; s -= H; if (s < W) return [l + W - s, t + H]; return [l, t + H - (s - W)];
}
export { both, inn, out, part, rnd };
