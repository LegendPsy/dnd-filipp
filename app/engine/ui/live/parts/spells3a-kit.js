// Общие приёмы сцен «Заклинания 3 круга, первая половина» (spells3a.js, spells3a-foe.js, spells3a-land.js): как двигать плитки и рисовать на них.
import { mix, part, rnd } from '../kit.js';
import { foe } from '../holds/first.js';
import { card } from '../ways.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {{x?: number, y?: number, r?: number, sx?: number, sy?: number}} Pose сдвиг, поворот в градусах, сжатие */

/** Соседи: только плитки дел. Портрет, хиты и заголовки на листе заклинание не трогает. @param {World} w */
export const cards = (w) => w.list.filter((p) => p.el !== w.me.el && card(p));
/** Остальные плитки, чтобы толкнуть. @param {World} w @param {Tile[]} skip */
export const rest = (w, ...skip) => cards(w).filter((p) => !skip.some((s) => s.el === p.el)).map((p) => p.el);
/** Ближние плитки, от ближней к дальней. @param {World} w @param {{x: number, y: number, el?: HTMLElement}} c @param {number} n */
export const near = (w, c, n) => cards(w).filter((p) => p.el !== c.el).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y)).slice(0, n);
/** @param {Pose} p */
export const css = ({ x = 0, y = 0, r = 0, sx = 1, sy = 1 }) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
/** Плитка движется по формуле f от T0 до T1 и в конце дома. @param {World} w @param {Tile} p @param {number} T0 @param {number} T1 @param {(t: number) => Pose} f @param {number} [n] */
export const go = (w, p, T0, T1, f, n = 36) => w.S.move(p.el, [...Array.from({ length: n }, (_, i) => ({ transform: css(f(mix(T0, T1, i / n))) })), { transform: 'none' }], { delay: T0, duration: T1 - T0, easing: 'linear' });
/** Плитка меняет цвет: вошла, держится, вернулась. @param {World} w @param {Tile} p @param {number} T0 @param {number} T1 @param {string} f @param {number} [a] когда вошла, доля @param {number} [b] когда отпускает, доля */
export const tone = (w, p, T0, T1, f, a = .15, b = .8) => w.S.move(p.el, [{ filter: 'none' }, { filter: f, offset: a }, { filter: f, offset: b }, { filter: 'none' }], { delay: T0, duration: T1 - T0, easing: 'linear' });
/** Рисовать на плитке, которая движется: нуль в её середине. @param {CanvasRenderingContext2D} g @param {{x: number, y: number}} p @param {Pose} q @param {() => void} f */
export const on = (g, p, { x = 0, y = 0, r = 0, sx = 1, sy = 1 }, f) => { g.save(); g.translate(p.x + x, p.y + y); g.rotate(r * Math.PI / 180); g.scale(sx, sy); f(); g.restore(); };
/** Всплеск 0→1→0. @param {number} t @param {number} a @param {number} b */
export const hump = (t, a, b) => Math.sin(part(t, a, b) * Math.PI);
/** Соседняя плитка, над которой хватает места. @param {World} w @param {number} need @param {number} far */
export const roomy = (w, need, far) => { const d = (/** @type {Tile} */ p) => Math.abs(Math.hypot(p.x - w.me.x, p.y - w.me.y) - far); return cards(w).filter((p) => p.t - w.view.t > need).sort((a, b) => d(a) - d(b))[0] || foe(w, far); };
/** Пыль из-под низа плитки. @param {World} w @param {number} x @param {number} y @param {number} b @param {number} n */
export const dust = (w, x, y, b, n) => { for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; w.F.puff('dust', x + s * b * rnd(.2, 1), y, s * rnd(40, 200), rnd(-50, 0), 5 * w.k, rnd(11, 20) * w.k, rnd(.25, .5), { a: .8 }); } };
/** Маленький холст сцены: облако и всё размытое считается на нём крупно и кладётся одним куском. @param {number} W @param {number} H @param {number} s масштаб */
export const pad = (W, H, s) => { const c = document.createElement('canvas'); c.width = Math.ceil(W * s); c.height = Math.ceil(H * s); const g = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d')); return { c, g, s }; };
