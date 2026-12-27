// ОБЩИЕ ПРИЁМЫ СЦЕН ИЗОБРЕТАТЕЛЯ (artificer.js, artificer-gifts.js): вещь встаёт из плитки, щелчок механизма, пар.
import { inn, mix, out, part, rnd } from '../kit.js';
import { fan, thump } from './fighter-kit.js';
import { go as goReal, tone as toneReal } from './spells3a-kit.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */

/** Где стоит вещь ростом H: на верхнем крае плитки; под самым верхом листа места нет, тогда ниже, поверх неё. @param {World} w @param {number} H @param {Tile} [p] */
export const stand = (w, H, p = w.me) => Math.max(p.t + 5, w.view.t + H + 8);
/** Вещь выезжает из плитки и уезжает обратно: ниже линии y её не видно. up — насколько вышла, 0–1. @param {CanvasRenderingContext2D} g @param {World} w @param {number} x @param {number} y @param {number} H @param {number} up @param {() => void} f */
export function rise(g, w, x, y, H, up, f) { if (up <= 0) return; g.save(); g.beginPath(); g.rect(0, 0, w.S.w, y + 1); g.clip(); g.translate(x, y + (1 - up) * H); f(); g.restore(); }
/** Вышла и ушла. @param {number} t @param {number} a @param {number} b @param {number} c @param {number} d */
export const inout = (t, a, b, c, d) => out(part(t, a, b), 2.4) * (1 - inn(part(t, c, d), 1.8));
/** Ход храповика: n щелчков от a до b, каждый рывком. @param {number} t @param {number} a @param {number} b @param {number} n */
export const ratchet = (t, a, b, n) => { const q = part(t, a, b) * n, i = Math.floor(q); return Math.min(1, (i + out(Math.min(1, (q - i) * 2.2), 3)) / n); };
/** Один раз, когда пришло время. */
export const once = () => { const done = new Set(); return (/** @type {string|number} */ id, /** @type {boolean} */ now, /** @type {() => void} */ f) => { if (now && !done.has(id)) { done.add(id); f(); } }; };
/** Щелчок металла: горсть искр и лёгкий толчок. @param {World} w @param {number} x @param {number} y @param {number} [n] @param {number} [push] @param {Tile[]} skip */
export const click = (w, x, y, n = 8, push = 3, ...skip) => { fan(w, x, y, -Math.PI / 2, 2.4, n, 230, 'steel'); if (push) thump(w, w.me, push, ...skip); };
/** Струя пара вдоль a. @param {World} w @param {number} x @param {number} y @param {number} a @param {number} n @param {number} [v] @param {number} [r] */
export const steam = (w, x, y, a, n, v = 120, r = 16) => { for (let i = n; i--;) { const b = a + rnd(-.32, .32), z = rnd(.4, 1) * v; w.F.puff('fog', x, y, Math.cos(b) * z, Math.sin(b) * z, 4 * w.k, rnd(.6, 1) * r * w.k, rnd(.3, .62), { a: .6 }); } };
/** Дрожь: частая, гаснет. @param {number} t @param {number} T @param {number} tau */
export const buzz = (t, T, tau) => (t < T ? 0 : Math.sin(t * 1.9) * Math.exp(-(t - T) / tau));
/** Все, на кого подействовало, устояли. @param {World} w */
export const stood = (w) => { const l = w.opts?.saves; return Array.isArray(l) && l.length > 0 && l.every((/** @type {any} */ x) => x.ok); };

// НЕ СПЕШИТЬ (Алексей 2026-12-27: «слишком быстро», «истерично», «не успеваю понять»). Сцена написана в своём времени, а идёт медленнее часов
// и на главном почти замирает: глаз успевает увидеть, что случилось. Искры и пар при этом летят как в жизни.
/** Время сцены у её мира, по нему же идут плитки: из сцены в часы и обратно. @type {WeakMap<World, {real: (t: number) => number, own: (r: number) => number}>} */
const CLOCK = new WeakMap();
/** Сколько мгновений сцены занимает остановка. */
const LULL = 60;
/** @typedef {(w: World) => import('../holds/world.js').Play} Way */
/** Сцена со своей длиной для таблицы WAYS. @param {Way} make @param {number} ms сколько длится в своём времени @param {number} z во сколько раз медленнее @param {number} [at] где замереть @param {number} [stop] на сколько @returns {[Way, number]} */
export function calm(make, ms, z, at = 0, stop = 0) {
  const a = at * z, b = a + LULL * z + stop;
  const real = (/** @type {number} */ t) => (!stop || t <= at ? t * z : t < at + LULL ? mix(a, b, (t - at) / LULL) : t * z + stop), own = (/** @type {number} */ r) => (!stop || r <= a ? r / z : r < b ? at + LULL * (r - a) / (b - a) : (r - stop) / z);
  return [(w) => { CLOCK.set(w, { real, own }); const p = make(w); return { ...p, ms: real(p.ms), ...(p.step && { step: (/** @type {number} */ t, /** @type {any} */ o) => p.step?.(own(t), o) }) }; }, Math.round(real(ms))];
}
/** Когда по часам. @param {World} w @param {number} t */
export const clock = (w, t) => CLOCK.get(w)?.real(t) ?? t;
/** Плитка движется по формуле f, время сцены. Как go в spells3a-kit.js. @param {World} w @param {Tile} p @param {number} T0 @param {number} T1 @param {(t: number) => any} f @param {number} [n] */
export const go = (w, p, T0, T1, f, n = 36) => { const c = CLOCK.get(w); goReal(w, p, clock(w, T0), clock(w, T1), (r) => f(c ? c.own(r) : r), Math.round(n * 1.4)); };
/** Плитка меняет цвет. Как tone в spells3a-kit.js. @param {World} w @param {Tile} p @param {number} T0 @param {number} T1 @param {string} f @param {number} [a] @param {number} [b] */
export const tone = (w, p, T0, T1, f, a, b) => toneReal(w, p, clock(w, T0), clock(w, T1), f, a, b);
export { mix };
