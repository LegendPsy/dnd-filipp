// ПОМОЩНИКИ ТРЕТЬЕЙ ЧАСТИ РАС: вещество на плитке, которая движется, готовые листья и цветы, студень плазмоида, куда уехать не выходя за край.
import { clamp, rnd } from '../kit.js';
import { put } from '../lens.js';
import { at, fine } from './feats-kit.js';
import { on } from './spells3a-kit.js';
import { BLOOM, LEAF } from './races3-lens.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('./spells3a-kit.js').Pose} Pose */

/** Вещество на плитке p в позе q: рисунок знает её рамку (BX) и может выйти за край на pad. @param {G} g @param {Tile} p @param {Pose} q @param {string} src @param {number} pad @param {any} o @param {number} [fineness] */
export const coat = (g, p, q, src, pad, o, fineness = 1.25) => on(g, p, q, () => put(g, src, -p.w / 2 - pad, -p.h / 2 - pad, p.w + pad * 2, p.h + pad * 2, fineness, { BX: [pad, pad, p.w, p.h], ...o }));
/** Вещество вокруг точки x, y. @param {G} g @param {string} src @param {number} x @param {number} y @param {number} w полуширина @param {number} h полувысота @param {any} o @param {number} [q] */
export const pool = (g, src, x, y, w, h, o, q = 1) => put(g, src, x - w, y - h, w * 2, h * 2, q, { C: [w, h], ...o });
/** Насколько плитка может уехать вдоль (ux, uy), не выйдя серединой за край поля. @param {World} w @param {Tile} p @param {number} ux @param {number} uy @param {number} want */
export const roomFor = ({ view: v }, p, ux, uy, want) => { const x = Math.abs(ux) < .02 ? 1e9 : ((ux > 0 ? v.l + v.w - p.x : p.x - v.l) - p.w * .47) / Math.abs(ux), y = Math.abs(uy) < .02 ? 1e9 : ((uy > 0 ? v.t + v.h - p.y : p.y - v.t) - p.h * .6) / Math.abs(uy); return clamp(Math.min(x, y), 14, want); };

/** Нарисовать вещество один раз, дальше двигать готовое. @param {string} src @param {number} w @param {number} h @param {any} o @returns {HTMLCanvasElement} */
export function once1(src, w, h, o) { const c = document.createElement('canvas'), q = fine(); c.width = Math.max(2, Math.round(w * q)); c.height = Math.max(2, Math.round(h * q)); const g = /** @type {G} */ (c.getContext('2d')); g.scale(q, q); put(g, src, 0, 0, w, h, q, o); return c; }
/** Готовое в точке x, y: повёрнуто на a, перевёрнуто в воздухе на flip. @param {G} g @param {HTMLCanvasElement} c @param {number} x @param {number} y @param {number} a @param {number} flip радианы @param {number} [s] @param {number} [al] */
export const lay = (g, c, x, y, a, flip, s = 1, al = 1) => { if (al <= .01 || s <= .02) return; const q = fine(), z = Math.cos(flip), w = c.width / q, h = c.height / q; at(g, x, y, a, s, s * (Math.abs(z) < .08 ? .08 : z), () => { g.globalAlpha *= al; g.drawImage(c, -w / 2, -h / 2, w, h); }); };

/** Краски осенних листьев. */
const FALL = [[[.80, .22, .05], [.98, .66, .16]], [[.52, .10, .05], [.88, .36, .10]], [[.86, .52, .08], [1, .84, .32]], [[.42, .26, .10], [.78, .52, .22]]];
/** Лепестки весны. */
const SPRING = [[[1, .52, .64], [1, .93, .95]], [[.96, .74, .32], [1, .97, .86]], [[.62, .52, .96], [.92, .90, 1]]];
/** Разные листья, готовые лететь. @param {number} n @param {number} k */
export const leaves = (n, k) => Array.from({ length: n }, (_, i) => { const L = rnd(34, 48) * k; return once1(LEAF, L, L * rnd(.5, .62), { CA: FALL[i % 4][0], CB: FALL[i % 4][1], CU: rnd(.2, .9), S: i * 1.7 + 1 }); });
/** Цветок от бутона до раскрытого, кадрами. @param {number} i какой @param {number} d поперечник @param {number} [n] кадров @returns {HTMLCanvasElement[]} */
export const blossom = (i, d, n = 7) => Array.from({ length: n }, (_, j) => once1(BLOOM, d, d, { OP: j / (n - 1), CA: SPRING[i % 3][0], CB: SPRING[i % 3][1], S: i * .9 }));

/** Студень плазмоида. */
export const SLIME = { DK: [.02, .16, .20], MD: [.10, .56, .58], LT: [.66, 1, .92] };
