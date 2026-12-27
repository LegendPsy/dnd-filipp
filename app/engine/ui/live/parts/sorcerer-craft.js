// ПРИЁМЫ СЦЕН ЧАРОДЕЯ: чем пользуются все сцены sorcerer.js и sorcerer-far.js. Рисунков здесь нет, они в sorcerer-draw.js.
import { both, clamp, inn, mix, part, press, rnd } from '../kit.js';
import { round } from '../holds/first.js';
import { card, other } from '../ways.js';
import { at, dirOf, hash, TAU } from './sorcerer-draw.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
/** Доля пути внутри отрезка времени. @param {number} t @param {number[]} span */
export const over = (t, [a, b]) => part(t, a, b);
/** Поднялось и опустилось: 0 → 1 на a…b, 1 → 0 на c…d. @param {number} t @param {number} a @param {number} b @param {number} c @param {number} d */
export const swell = (t, a, b, c, d) => both(part(t, a, b)) * (1 - both(part(t, c, d)));
/** Остальные плитки. @param {World} w @param {Tile[]} skip */
export const rest = (w, ...skip) => w.list.filter((p) => p.el !== w.me.el && !skip.some((s) => s.el === p.el)).map((p) => p.el);
/** Элемент едет по формуле f от T0 до T1; в конце он дома. @param {World} w @param {Element} el @param {number} T0 @param {number} T1 @param {(t: number) => Keyframe} f @param {number} [n] */
export const ride = (w, el, T0, T1, f, n = 24) => w.S.move(el, [...Array.from({ length: n }, (_, i) => f(mix(T0, T1, i / n))), { transform: 'none', filter: 'none' }], { delay: T0, duration: T1 - T0, easing: 'linear' });
/** Сдвиг, поворот и размер одной строкой. @param {number} x @param {number} y @param {number} [r] @param {number} [sx] @param {number} [sy] */
export const pose = (x, y, r = 0, sx = 1, sy = sx) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
/** Сколько места над плиткой, но не больше need. @param {World} w @param {number} need */
export const above = (w, need) => clamp(w.me.t - w.view.t - 4, need * .55, need);
/** Соседи по удалению от плитки. @param {World} w @param {number} far @param {Tile[]} skip */
export const near = (w, far, ...skip) => w.list.filter((p) => p.el !== w.me.el && card(p) && !skip.some((s) => s.el === p.el)).map((p) => ({ p, d: Math.hypot(p.x - w.me.x, p.y - w.me.y) })).filter((x) => x.d < far).sort((a, b) => a.d - b.d);
/** Кого ударить: плитка, которую можно нажать; строки «работает само» остаются на местах. @param {World} w @param {number} far */
export const rival = (w, far) => { const list = w.list.filter((p) => p.el === w.me.el || p.el.dataset.tile !== 'feat'); return other(list.length > 1 ? { ...w, list } : w, far); };
/** Рисовать так, будто это стоит за плитками ps: сами они вырезаны. @param {World} w @param {G} g @param {Tile[]} ps @param {() => void} f */
export const behind = (w, g, ps, f) => { const v = w.view; g.save(); g.beginPath(); g.rect(v.l - 60, v.t - 60, v.w + 120, v.h + 120); for (const p of ps) g.roundRect(p.l, p.t, p.w, p.h, 9); g.clip('evenodd'); f(); g.restore(); };
/** Пыль из-под того, что встало на лист. @param {World} w @param {number} x @param {number} y @param {number} W @param {number} n */
export const dust = (w, x, y, W, n) => { for (let i = n; i--;) { const s = i % 2 ? 1 : -1; w.F.puff('dust', x + s * W * rnd(.2, .5), y, s * rnd(30, 150), rnd(-40, 0), 4 * w.k, rnd(9, 17) * w.k, rnd(.25, .45), { a: .75 }); } };
/** Крошки во все стороны. @param {World} w @param {number} x @param {number} y @param {number} n @param {string} ramp @param {number} v @param {any} [p] */
export const burst = (w, x, y, n, ramp, v, p) => { for (let i = n; i--;) { const a = rnd(0, TAU), s = rnd(.2, 1) * v; w.F.spark(x, y, Math.cos(a) * s, Math.sin(a) * s, ramp, { life: rnd(.2, .5), ...p }); } };
/** Один раз за сцену. */
export const once = () => { const done = new Set(); return (/** @type {string} */ id, /** @type {() => void} */ f) => { if (!done.has(id)) { done.add(id); f(); } }; };
/** Плавная дорога через точки. @param {P[]} Q @returns {(q: number) => P} */
export const glide = (Q) => { const n = Q.length - 1; return (q) => { const u = clamp(q) * n, i = Math.min(n - 1, Math.floor(u)), f = u - i, A = Q[Math.max(0, i - 1)], B = Q[i], C = Q[i + 1], D = Q[Math.min(n, i + 2)]; return /** @type {P} */ ([0, 1].map((j) => .5 * (2 * B[j] + (C[j] - A[j]) * f + (2 * A[j] - 5 * B[j] + 4 * C[j] - D[j]) * f * f + (3 * B[j] - A[j] - 3 * C[j] + D[j]) * f ** 3))); }; };
/** Дорога от плитки к плитке по щелям между рядами, живая, без углов; s — номер нити. @param {Tile} a @param {Tile} b @param {number} s */
export const crawl = (a, b, s) => {
  const j = hash(s * 7.3) - .5, m = s % 2 ? 1 : -1, down = b.y > a.y ? 1 : -1, side = b.x - a.x, flat = Math.abs(b.y - a.y) < a.h * .6;
  const y0 = flat ? a.y + j * a.h * .5 : down > 0 ? a.t + a.h : a.t, x0 = flat ? a.x + Math.sign(side) * a.w * .5 : a.x + clamp(side, -1, 1) * a.w * .3 + j * 12, lane = Math.abs(side) > b.w * .5 ? (side > 0 ? b.l - 8 : b.l + b.w + 8) : (m > 0 ? b.l + b.w + 8 : b.l - 8);
  return glide(/** @type {P[]} */ (flat ? [[x0, y0], [mix(x0, lane, .35), y0 + m * 8], [mix(x0, lane, .75), b.y - m * 7], [b.x - Math.sign(side) * b.w * .5, b.y + j * 9]] : [[x0, y0], [x0 + (lane - x0) * .2, y0 + down * 9], [lane + j * 8, mix(y0, b.y, .4)], [lane - m * 5, mix(y0, b.y, .72)], [lane < b.x ? b.l : b.l + b.w, b.y + j * b.h * .5]]));
};
/** Прилетело из-за края листа: откуда, чтобы начала не было видно; на компьютере сверху слева. @param {World} w @param {number} pad @returns {P} */
export const beyond = ({ view: v, me }, pad) => (me.t - v.t < v.w * .5 ? [mix(v.l, me.x, .25) - pad * .3, v.t - pad] : [v.l - pad, me.y - v.w * .45]);
/** Вкладка «Призванные», если она на виду. @param {World} w */
export const tabOf = (w) => { const n = /** @type {HTMLElement | null} */ (w.S.app.querySelector('.tab[data-tab="summon"]')); return n && n.getClientRects().length ? { n, p: w.S.at(n) } : null; };
/** Точка на краю плитки и куда от неё наружу, длиной в единицу. @param {Tile} p @param {number} q доля оборота @param {number} d @returns {[number, number, number, number]} */
export const rim = (p, q, d) => { const [x, y, a, b] = round(p, q, d), L = Math.hypot(a, b) || 1; return [x, y, a / L, b / L]; };
/** Во вкладку прыгнули: она просела. @param {World} w @param {ReturnType<typeof tabOf>} goal @param {string} ramp */
export const entered = (w, goal, ramp) => { if (!goal) return; press(w.S, goal.n, 1.4); burst(w, goal.p.x, goal.p.t + 12, 18, ramp, 210); };
/** Трещина-ломаная поперёк плитки: точки в её осях. @param {Tile} p @param {number} s */
export const rift = (p, s) => { let y = hash(s); const up = y > .5 ? -1 : 1; return Array.from({ length: 9 }, (_, i) => { y = clamp(y + up * (.02 + .16 * hash(i * 3 + s)) + (hash(i * 7 + s) - .5) * .16, .02, .98); return /** @type {P} */ ([p.l + p.w * (mix(.02, .3, hash(s + 2)) + .72 * (i + (hash(i + s) - .5) * .6) / 8), p.t + p.h * y]); }); };
/** Где дальняя плитка для похода туда и обратно: у другого края поля. @param {World} w @param {number} far */
export const faraway = (w, far) => w.list.filter((p) => p.el !== w.me.el && card(p)).sort((a, b) => { const f = (/** @type {Tile} */ p) => Math.abs(Math.hypot(p.x - w.me.x, p.y - w.me.y) - far); return f(a) - f(b); })[0] || w.me;
export { at, dirOf, hash, inn, TAU };
