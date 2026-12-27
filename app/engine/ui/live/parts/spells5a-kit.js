// ПОМОЩНИКИ ЧАСТИ «ЗАКЛИНАНИЯ 5 КРУГА, ПЕРВАЯ ПОЛОВИНА»: соседи, движение плитки, её снимок, пыль, такты. Сценарии: в шапках spells5a*.js.
import { part, mix, press, rnd, clamp } from '../kit.js';
import { shot } from '../shot.js';
import { pourNow } from '../glass.js';
import { foe } from '../holds/first.js';
import { card } from '../ways.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {{x?: number, y?: number, r?: number, sx?: number, sy?: number}} Pose сдвиг, поворот в градусах, сжатие */
/** @typedef {[number, number]} P */

/** Крошка листьев и мысли: цвета от рождения до конца. @type {import('../kit.js').Ramp} */
export const LEAF = [[.3, '#d2f59a'], [.7, '#7fbf52'], [1, '#3f7a34']];
/** @type {import('../kit.js').Ramp} */
export const PSY = [[.3, '#fff2ff'], [.7, '#e08af0'], [1, '#6a2f9a']];

/** Соседи: только плитки дел. Портрет, хиты и заголовки на листе заклинание не трогает. @param {World} w */
export const cards = (w) => w.list.filter((p) => p.el !== w.me.el && card(p));
/** @param {Pose} p */
const css = ({ x = 0, y = 0, r = 0, sx = 1, sy = 1 }) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
/** Плитка движется по формуле f от T0 до T1 и в конце дома. @param {World} w @param {Tile} p @param {number} T0 @param {number} T1 @param {(t: number) => Pose} f @param {number} [n] */
export const go = (w, p, T0, T1, f, n = 36) => w.S.move(p.el, [...Array.from({ length: n }, (_, i) => ({ transform: css(f(mix(T0, T1, i / n))) })), { transform: 'none' }], { delay: T0, duration: T1 - T0, easing: 'linear' });
/** Рисовать на плитке, которая движется: нуль в её середине. @param {G} g @param {Tile} p @param {Pose} q @param {() => void} f */
export const on = (g, p, { x = 0, y = 0, r = 0, sx = 1, sy = 1 }, f) => { g.save(); g.translate(p.x + x, p.y + y); g.rotate(r * Math.PI / 180); g.scale(sx, sy); f(); g.restore(); };
/** Всплеск 0→1→0. @param {number} t @param {number} a @param {number} b */
export const hump = (t, a, b) => Math.sin(part(t, a, b) * Math.PI);
/** Плитка, над которой хватает места. @param {World} w @param {number} need @param {number} far */
export const roomy = (w, need, far) => { const d = (/** @type {Tile} */ p) => Math.abs(Math.hypot(p.x - w.me.x, p.y - w.me.y) - far); return cards(w).filter((p) => p.t - w.view.t > need).sort((a, b) => d(a) - d(b))[0] || foe(w, far); };
/** Самая близкая к p, лишь бы не me и не она. @param {World} w @param {Tile} p */
export const next = (w, p) => cards(w).filter((n) => n.el !== p.el).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] || w.me;
/** Пыль из-под низа. @param {World} w @param {number} x @param {number} y @param {number} b полуширина @param {number} n */
export const dust = (w, x, y, b, n) => { for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; w.F.puff('dust', x + s * b * rnd(.2, 1), y, s * rnd(40, 200), rnd(-50, 0), 5 * w.k, rnd(11, 20) * w.k, rnd(.25, .5), { a: .8 }); } };
/** Из-за левого верхнего края поля: откуда прилетает брошенное. @param {World} w @param {number} x @param {number} y куда @param {number} [m] запас @returns {P} */
export const above = ({ view: v }, x, y, m = 60) => { const d = Math.min(y - v.t, (x - v.l) * 1.6 + 60) + m; return [x - d * .55, y - d]; };
/** Точка на краю плитки, ровно по длине края: доля обхода от верхнего левого угла по часовой, и куда от неё наружу. @param {Tile} p @param {number} q @param {number} [d] @returns {[number, number, number, number]} */
export const around = (p, q, d = 0) => { const { w, h } = p; let s = (((q % 1) + 1) % 1) * 2 * (w + h); if (s < w) return [p.l + s, p.t - d, 0, -1]; s -= w; if (s < h) return [p.l + w + d, p.t + s, 1, 0]; s -= h; if (s < w) return [p.l + w - s, p.t + h + d, 0, 1]; s -= w; return [p.l - d, p.t + h - s, -1, 0]; };
/** Один раз за сцену: f(i) для каждого часа из списка. @param {number[]} at @param {(i: number) => void} f */
export const beats = (at, f) => { let n = 0; return (/** @type {number} */ t) => { while (n < at.length && t >= at[n]) f(n++); }; };
/** Середина рисунка высотой up и полушириной half, чтобы он весь влез в поле. @param {World} w @param {number} x @param {number} y низ @param {number} half @param {number} up @returns {P} */
export const fit = ({ view: v }, x, y, half, up) => [clamp(x, v.l + Math.min(half, v.w / 2) + 4, v.l + v.w - Math.min(half, v.w / 2) - 4), clamp(y, v.t + up + 6, v.t + v.h - 6)];

/**
 * Плитка снимком: лист под ней пуст, а она рисуется где угодно и какой угодно. take в begin, put возвращает настоящую.
 * @param {World} w @param {Tile} p
 */
export function twin(w, p) {
  /** @type {HTMLCanvasElement | undefined} */ let pic; let show = () => {}, away = false;
  return {
    get pic() { return pic; },
    get away() { return away; },
    take() { pourNow(p.el); pic = shot(p.el)?.canvas; if (pic) { show = w.S.hide(p.el); away = true; } return pic; },
    /** @param {number} [k] сила посадки */
    put(k = .5) { if (!away) return; away = false; show(); if (k) press(w.S, p.el, k); },
    /** @param {G} g @param {Pose} q @param {number} [a] */
    draw(g, q, a = 1) { if (pic && a > 0) on(g, p, q, () => { g.globalAlpha *= a; g.drawImage(/** @type {HTMLCanvasElement} */ (pic), -p.w / 2, -p.h / 2, p.w, p.h); }); },
    /** Полосками по высоте: f(доля сверху) → [сдвиг, ширина]. Мнётся и гнётся вся плитка вместе с надписью. @param {G} g @param {Pose} q @param {(u: number) => [number, number]} f @param {number} [N] */
    bend(g, q, f, N = 22) { const c = pic; if (c) on(g, p, q, () => { for (let i = 0; i < N; i++) { const [x, s] = f((i + .5) / N), H = c.height / N, h = p.h / N; g.drawImage(c, 0, i * H, c.width, H, x - p.w / 2 * s, -p.h / 2 + i * h, p.w * s, h + .7); } }); },
  };
}
