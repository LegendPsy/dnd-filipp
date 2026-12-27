// ОБЩИЕ ПРИЁМЫ СЦЕН ВОИНА (fighter.js, fighter-gifts.js): снять плитку с листа, искры веером, толчок.
import { part, press, rnd, shove } from '../kit.js';
import { pourNow } from '../glass.js';
import { rest } from './spells3a-kit.js';
import { lay, twin } from './fighter-draw.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('./fighter-draw.js').Pose} Pose */

/** Доля пути внутри отрезка времени. @param {number} t @param {number[]} span */
export const over = (t, [a, b]) => part(t, a, b);
/** Всплеск 0→1→0 на отрезке времени. @param {number} t @param {number[]} span */
export const hop01 = (t, [a, b]) => Math.sin(part(t, a, b) * Math.PI);
/** Плитка снята с места и летает снимком: он рисуется на верхнем холсте, поэтому край листа её не режет. @param {World} w @param {Tile} p */
export function lift(w, p) {
  /** @type {ReturnType<typeof twin>} */ let s = null; let show = () => {}, off = true;
  return { p, up() { if (!off) return; pourNow(p.el); s = twin(p.el); if (s) { show = w.S.hide(p.el); off = false; } }, get img() { return s; }, /** @param {Pose} q @param {number} [a] */ draw(q, a = 1, g = w.hi) { if (s && !off) lay(g, s.own, p, q, a); }, down(k = .4) { if (off) return; off = true; show(); if (k) press(w.S, p.el, k); }, get off() { return off; } };
}
/** Искры веером от точки вдоль a. @param {World} w @param {number} x @param {number} y @param {number} a @param {number} wide @param {number} n @param {number} v @param {string} [c] */
export const fan = (w, x, y, a, wide, n, v, c = 'steel') => { for (let i = n; i--;) { const b = a + rnd(-wide, wide), s = rnd(.2, 1) * v; w.F.spark(x, y, Math.cos(b) * s, Math.sin(b) * s, i % 4 ? c : 'gold', { life: rnd(.18, .5) }); } };
/** Удар и толчок листа вокруг. @param {World} w @param {Tile} p @param {number} push @param {Tile[]} skip */
export const thump = (w, p, push, ...skip) => shove(w.S, p, { push, far: 120, list: rest(w, p, ...skip) });
