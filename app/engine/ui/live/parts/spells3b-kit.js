// Общие ходы сцен части «Заклинания 3 круга, половина вторая»: кто сосед, как плитка едет, гнётся и темнеет.
import { mix, part, rnd } from '../kit.js';
import { foe } from '../holds/first.js';
import { card } from '../ways.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {{x?: number, y?: number, r?: number, sx?: number, sy?: number}} Pose сдвиг, поворот в градусах, сжатие */
/** @typedef {[number, number]} P */

/** Соседи: только плитки дел. Портрет, хиты и заголовки на листе заклинание не трогает. @param {World} w */
export const cards = (w) => w.list.filter((p) => p.el !== w.me.el && card(p));
/** Остальные плитки. @param {World} w @param {Tile[]} skip */
export const rest = (w, ...skip) => cards(w).filter((p) => !skip.some((s) => s.el === p.el)).map((p) => p.el);
/** Соседи от ближних к дальним. @param {World} w @param {{x: number, y: number}} c */
export const near = (w, c) => cards(w).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y));
/** @param {Pose} p */
export const css = ({ x = 0, y = 0, r = 0, sx = 1, sy = 1 }) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
/** Плитка движется по формуле f от T0 до T1 и в конце дома. @param {World} w @param {Tile} p @param {number} T0 @param {number} T1 @param {(t: number) => Pose} f @param {number} [n] */
export const go = (w, p, T0, T1, f, n = 36) => w.S.move(p.el, [...Array.from({ length: n }, (_, i) => ({ transform: css(f(mix(T0, T1, i / n))) })), { transform: 'none' }], { delay: T0, duration: T1 - T0, easing: 'linear' });
/** Плитка перекрашена с T0 до T1: a и b — доли времени, когда цвет набран и когда начал сходить. @param {World} w @param {Tile} p @param {string} f @param {number} T0 @param {number} T1 @param {number} [a] @param {number} [b] */
export const dye = (w, p, f, T0, T1, a = .15, b = .85) => w.S.move(p.el, [{ filter: 'none' }, { filter: f, offset: a }, { filter: f, offset: b }, { filter: 'none' }], { delay: T0, duration: T1 - T0, easing: 'linear' });
/** Рисовать на плитке, которая движется: нуль в её середине. @param {G} g @param {Tile} p @param {Pose} q @param {() => void} f */
export const on = (g, p, { x = 0, y = 0, r = 0, sx = 1, sy = 1 }, f) => { g.save(); g.translate(p.x + x, p.y + y); g.rotate(r * Math.PI / 180); g.scale(sx, sy); f(); g.restore(); };
/** Контур плитки в её осях, d — запас. @param {G} g @param {Tile} p @param {number} [d] */
export const slab = (g, p, d = 0) => { g.beginPath(); g.roundRect(-p.w / 2 - d, -p.h / 2 - d, p.w + d * 2, p.h + d * 2, 10 + d); };
/** Рисовать везде, кроме этой плитки: то, что прошло за ней. @param {World} w @param {G} g @param {Tile} p @param {Pose} q @param {() => void} f */
export const behind = (w, g, p, q, f) => { const v = w.view; g.save(); g.beginPath(); g.rect(v.l - 60, v.t - 60, v.w + 120, v.h + 120); const { x = 0, y = 0, r = 0, sx = 1, sy = 1 } = q, a = r * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), X = p.w / 2 * sx, Y = p.h / 2 * sy; for (const [i, [u, z]] of [[-X, -Y], [X, -Y], [X, Y], [-X, Y]].entries()) { const px = p.x + x + u * c - z * s, py = p.y + y + u * s + z * c; if (i) g.lineTo(px, py); else g.moveTo(px, py); } g.closePath(); g.clip('evenodd'); f(); g.restore(); };
/** Всплеск 0→1→0. @param {number} t @param {number} a @param {number} b */
export const hump = (t, a, b) => Math.sin(part(t, a, b) * Math.PI);
/** Плитка, над которой хватает места. @param {World} w @param {number} need @param {number} far */
export const roomy = (w, need, far) => { const d = (/** @type {Tile} */ p) => Math.abs(Math.hypot(p.x - w.me.x, p.y - w.me.y) - far); return cards(w).filter((p) => p.t - w.view.t > need).sort((a, b) => d(a) - d(b))[0] || foe(w, far); };
/** Пыль из-под низа плитки. @param {World} w @param {number} x @param {number} y @param {number} b @param {number} n @param {string} [m] */
export const dust = (w, x, y, b, n, m = 'dust') => { for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; w.F.puff(m, x + s * b * rnd(.2, 1), y, s * rnd(40, 200), rnd(-50, 0), 5 * w.k, rnd(11, 20) * w.k, rnd(.25, .5), { a: .8 }); } };
/** Сделать один раз, когда время пришло. @returns {(ok: boolean, f: () => void) => void} */
export const once = () => { let was = false; return (ok, f) => { if (ok && !was) { was = true; f(); } }; };
/** Свой маленький холст: мягкое или пёстрое рисуют один раз. @param {number} W @param {number} H @param {(g: G) => void} f */
export function pic(W, H, f) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(W)); c.height = Math.max(1, Math.ceil(H)); f(/** @type {G} */ (c.getContext('2d'))); return c; }
