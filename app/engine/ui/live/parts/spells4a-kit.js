// ОБЩЕЕ ДЛЯ СЦЕН 4 КРУГА: кого выбрать соседом, как рисовать в осях сдвинутой плитки, чешуя пяти стихий.

import { foe } from '../holds/first.js';
import { card } from '../ways.js';
import { at, ink } from './druid-draw.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */

/** Соседняя плитка, у которой есть место сверху и снизу. @param {World} w @param {number} far @param {number} up @param {number} [low] */
export function prey(w, far, up, low = 0) {
  const { view: v } = w, ok = w.list.filter((p) => p.el !== w.me.el && card(p) && p.t - v.t > up && v.t + v.h - p.t - p.h > low);
  return ok.length ? foe({ ...w, list: ok }, far) : foe(w, far);
}
/** То же, но в осях сдвинутой плитки. @param {CanvasRenderingContext2D} g @param {Tile} p @param {{x: number, y: number, r?: number, sx?: number, sy?: number}} b @param {() => void} f */
export const on = (g, p, b, f) => at(g, p.x + b.x, p.y + b.y, (b.r || 0) * Math.PI / 180, b.sx ?? 1, b.sy ?? b.sx ?? 1, f);

/** Пять стихий проклятия: чешуя (свет, тело, тень, край), искры, клубы. @type {Record<string, {c: string[], spark: string, puff: string}>} */
export const BANE = {
  fire: { c: ['#ffd98a', '#e2662a', '#8c2414', '#3a0f0a'], spark: 'fire', puff: 'fire' }, cold: { c: ['#ffffff', '#a9dcf6', '#4c8ec4', '#16334e'], spark: 'ice', puff: 'cold' }, elec: { c: ['#fffbd0', '#8fb4ff', '#4650c8', '#171a4e'], spark: 'elec', puff: 'elec' },
  acid: { c: ['#f2ff9c', '#9ccb3a', '#4c7a1c', '#1c300a'], spark: 'acid', puff: 'acid' }, snd: { c: ['#ffffff', '#cdb6f2', '#7a62b4', '#2a1f48'], spark: 'snd', puff: 'snd' },
};
/** Пластинка чешуи, остриём вниз. @param {CanvasRenderingContext2D} g @param {number} r @param {string[]} c */
export function flake(g, r, c) { g.beginPath(); g.moveTo(-r * .8, -r * .75); g.quadraticCurveTo(0, -r * 1.1, r * .8, -r * .75); g.bezierCurveTo(r * .95, r * .2, r * .4, r * .8, 0, r * 1.15); g.bezierCurveTo(-r * .4, r * .8, -r * .95, r * .2, -r * .8, -r * .75); g.closePath(); const l = g.createLinearGradient(-r * .5, -r, r * .5, r); l.addColorStop(0, c[0]); l.addColorStop(.45, c[1]); l.addColorStop(1, c[2]); ink(g, l, 1.3, c[3]); g.beginPath(); g.moveTo(0, -r * .8); g.lineTo(0, r * .8); g.strokeStyle = c[2]; g.lineWidth = 1; g.stroke(); }

/** Вкладка «Призванные», если она на экране. @param {World} w */
export const tabOf = (w) => { const n = /** @type {HTMLElement | null} */ (w.S.app.querySelector('.tab[data-tab="summon"]')); return n && n.getClientRects().length ? { n, p: w.S.at(n) } : null; };
/** Куда уходит призванный. @param {World} w @returns {[number, number]} */
export const exit = (w) => { const p = tabOf(w)?.p; return p ? [p.x, p.t + p.h * .5] : [w.c.x, w.c.y]; };
