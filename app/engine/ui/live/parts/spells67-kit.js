// ПОМОЩНИКИ ЧАСТИ «ЗАКЛИНАНИЯ 6 И 7 КРУГА»: падение с отскоком, рисунок во весь лист, полёт плитки снимком. Сценарии: в шапках spells67*.js.
import { clamp, part, rnd } from '../kit.js';
import { put } from '../lens.js';
import { clear } from './redo2.js';
import { cards, dust, go, on, twin } from './spells5a-kit.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('../ways.js').Way} Way */
/** @typedef {import('../holds/world.js').Scene} Scene */
/** @typedef {import('./spells5a-kit.js').Pose} Pose */
/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
export const TAU = Math.PI * 2;

/** Поднялось, постояло, сошло: 0…1…0. @param {number} t @param {number} a @param {number} b @param {number} c @param {number} d */
export const hold = (t, a, b, c, d) => { const x = part(t, a, b), y = 1 - part(t, c, d); return x * x * (3 - 2 * x) * y * y * (3 - 2 * y); };
/** Затухающее качание после удара в миг T: s мс прошло. @param {number} t @param {number} T @param {number} [slow] @param {number} [beat] */
export const ring = (t, T, slow = 130, beat = 40) => (t < T ? 0 : Math.exp(-(t - T) / slow) * Math.cos((t - T) / beat));
/**
 * Упало с высоты D (точек) и дважды отскочило. Считается, а не рисуется на глаз. @param {number} D @param {number} g ускорение, точек в секунду за секунду @param {number} [e] упругость
 * @returns {{ms: number, all: number, at: (s: number) => number}} ms — первый удар; all — замерло; at(мс) — сколько осталось до опоры
 */
export function drop1(D, g, e = .34) {
  const T = Math.sqrt(2 * D / g), v1 = g * T * e, T1 = 2 * v1 / g, v2 = v1 * e, T2 = 2 * v2 / g;
  return { ms: T * 1000, all: (T + T1 + T2) * 1000, at(ms) { let s = ms / 1000; if (s <= 0) return D; if (s < T) return D - g * s * s / 2; s -= T; if (s < T1) return v1 * s - g * s * s / 2; s -= T1; return s < T2 ? v2 * s - g * s * s / 2 : 0; } };
}
/**
 * Рисунок во всё поле сцены: чёткость сама падает, если телефон не успевает. @param {World} w @param {string} src @param {number} px не больше стольких точек
 * @returns {(g: G, t: number, args: import('../lens.js').Args) => boolean} точки в args считать от левого верхнего угла поля
 */
export function sheet({ view: v }, src, px) { const q = clear(v.w, v.h, px); return (g, t, args) => put(g, src, v.l, v.t, v.w, v.h, q(t), { t: t / 1000, ...args }); }
/** Соседи от ближних к дальним. @param {World} w @param {{x: number, y: number}} [c] */
export const near = (w, c = w.me) => cards(w).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y));
/** Лист вздрогнул от удара в точке: соседи подпрыгнули, ближние выше и раньше. @param {World} w @param {number} T @param {{x: number, y: number}} c @param {number} pow @param {Tile[]} [skip] @param {number} [far] */
export const quake = (w, T, c, pow, skip = [], far = 190) => { for (const p of cards(w)) { if (skip.some((s) => s.el === p.el)) continue; const d = Math.hypot(p.x - c.x, p.y - c.y), f = pow * Math.exp(-d / (far * w.k)); if (f < .5) continue; const A = T + d * .35, dx = (p.x - c.x) / (d || 1); go(w, p, A, A + 420, (t) => { const s = part(t, A, A + 420); return { y: -f * Math.sin(Math.min(1, s * 1.9) * Math.PI) + f * .3 * ring(t, A + 220, 60, 22), r: dx * f * .32 * Math.sin(s * Math.PI * 2) * (1 - s) }; }, 26); } };
/** Пыль во все стороны из-под плитки, по её настоящему краю. @param {World} w @param {Tile} p @param {number} n @param {number} v0 @param {string} [m] */
export const burstRim = (w, p, n, v0, m = 'dust') => { const P = 2 * (p.w + p.h); for (let i = n; i--;) { let s = rnd(0, P), x = 0, y = 0, nx = 0, ny = 0; if (s < p.w) { x = p.l + s; y = p.t; ny = -1; } else if ((s -= p.w) < p.h) { x = p.l + p.w; y = p.t + s; nx = 1; } else if ((s -= p.h) < p.w) { x = p.l + s; y = p.t + p.h; ny = 1; } else { x = p.l; y = p.t + s - p.w; nx = -1; } const v = v0 * rnd(.4, 1); w.F.puff(m, x, y, nx * v + rnd(-20, 20), ny * v + rnd(-20, 20), 5 * w.k, rnd(13, 26) * w.k, rnd(.35, .7), { a: .7, drag: 3 }); } };
/** Лежит ли плитка в поле целиком. @param {World} w @param {Tile} p */
export const whole = ({ view: v }, p) => p.l >= v.l - 2 && p.t >= v.t - 2 && p.l + p.w <= v.l + v.w + 2 && p.t + p.h <= v.t + v.h + 2;
/** Насколько сдвинуться плитке a, чтобы её край коснулся края b: вектор. @param {Tile} a @param {Tile} b @param {number} [bite] на сколько вошла @returns {P} */
export const reach = (a, b, bite = 5) => { const dx = b.x - a.x, dy = b.y - a.y, s = clamp(Math.max(1 - ((a.w + b.w) / 2 - bite) / Math.max(1, Math.abs(dx)), 1 - ((a.h + b.h) / 2 - bite) / Math.max(1, Math.abs(dy)))); return [dx * s, dy * s]; };
/** Плитку толкнули в сторону (ux, uy): отлетела, качнулась, встала. @param {World} w @param {Tile} p @param {number} T @param {number} ux @param {number} uy @param {number} pow */
export const knock = (w, p, T, ux, uy, pow) => go(w, p, T, T + 520, (t) => { const s = t - T, z = Math.sin(Math.min(1, s / 130) * Math.PI / 2) * Math.exp(-s / 150) * Math.cos(s / 95) * pow; return { x: ux * z, y: uy * z, r: (ux || .4) * z * .32 }; }, 34);
/** Вещество на плитке: рисунок ложится ровно на неё и ходит вместе с ней. @param {G} g @param {Tile} p @param {Pose} q @param {string} src @param {import('../lens.js').Args} args @param {number} [m] запас вокруг */
export const skin = (g, p, q, src, args, m = 0) => { let ok = false; on(g, p, q, () => { ok = put(g, src, -p.w / 2 - m, -p.h / 2 - m, p.w + 2 * m, p.h + 2 * m, 1.8, args); }); return ok; };
export { cards, clamp, dust, go, on, put, twin };
/** Свет течёт из A в B по дуге: сгустки разного веса, у каждого свой ход, а не ровная линия. @param {World} w @param {G} g @param {{x: number, y: number}} A @param {{x: number, y: number}} B @param {number} bow выгиб, точек @param {number} q0 хвост 0–1 @param {number} q1 голова 0–1 @param {number} t @param {string} rgb @param {number} [r] */
export function flow(w, g, A, B, bow, q0, q1, t, rgb, r = 7) {
  if (q1 <= q0) return; const L = Math.hypot(B.x - A.x, B.y - A.y) || 1, nx = -(B.y - A.y) / L, ny = (B.x - A.x) / L, N = Math.round(clamp(L / (5 * w.k), 16, 60));
  for (let i = 0; i < N; i++) { const s = (i * .618) % 1, u = (i / N + t / 900 * (.8 + .4 * s)) % 1; if (u < q0 || u > q1) continue; const z = Math.sin(u * Math.PI), o = bow * z + Math.sin(u * 9 + i * 2.4 + t / 170) * 5 * w.k * z, x = A.x + (B.x - A.x) * u + nx * o, y = A.y + (B.y - A.y) * u + ny * o, a = Math.min(1, (u - q0) * 8, (q1 - u) * 14), R = r * w.k * (.55 + .8 * s); w.F.light(g, x, y, R * 2.3, .42 * a, rgb); w.F.light(g, x, y, R * .8, .95 * a, '255, 255, 255'); }
}
