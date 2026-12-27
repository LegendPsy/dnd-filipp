// ПОМОЩНИКИ ЧАСТИ «ЗАКЛИНАНИЯ 7 И 8 КРУГА»: плитка как предмет (крошится, разрезана, раскрывается створками), тени плиток, края поля. Рисунки: spells78-lens.js, сценарии: в шапке spells78.js.
import { both, clamp, part, rnd } from '../kit.js';
import { put } from '../lens.js';
import { cards, on } from './spells3a-kit.js';
import { hash } from './spells6a-kit.js';
import { times } from './circle1-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('./spells3a-kit.js').Pose} Pose */
/** @typedef {[number, number]} P */

/** Плитки для теней: до десяти прямоугольников в точках поля. @param {World} w @param {Tile[]} [skip] @param {{x: number, y: number}} [c] ближние к чему */
export function rects(w, skip = [], c = w.me) {
  const out = new Float32Array(40), v = w.view;
  [w.me, ...cards(w)].filter((p) => !skip.some((s) => s.el === p.el)).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y)).slice(0, 10).forEach((p, i) => out.set([p.l - v.l, p.t - v.t, p.w, p.h], i * 4));
  return out;
}
/** Рисунок на всё поле. @param {World} w @param {G} g @param {string} src @param {number} q @param {Record<string, any>} args */
export const field = ({ view: v }, g, src, q, args) => put(g, src, v.l, v.t, v.w, v.h, q, args);
/** Дальний угол поля от точки: сколько до него. @param {World} w @param {{x: number, y: number}} c */
export const reach = ({ view: v }, c) => Math.max(...[[v.l, v.t], [v.l + v.w, v.t], [v.l, v.t + v.h], [v.l + v.w, v.t + v.h]].map(([x, y]) => Math.hypot(x - c.x, y - c.y)));
/** Точка за краем поля в сторону a от c. @param {World} w @param {{x: number, y: number}} c @param {number} a @param {number} [m] @returns {P} */
export const beyond = ({ view: v }, c, a, m = 40) => { const X = Math.cos(a), Y = Math.sin(a), d = Math.min(Math.abs(X) < .01 ? 1e4 : ((X > 0 ? v.l + v.w : v.l) - c.x) / X, Math.abs(Y) < .01 ? 1e4 : ((Y > 0 ? v.t + v.h : v.t) - c.y) / Y) + m; return [c.x + X * d, c.y + Y * d]; };
/** Куда смотрят остальные плитки: угол от me к их середине и на сколько они разошлись. @param {World} w @returns {[number, number]} */
export const crowdAt = (w) => {
  const l = cards(w), v = w.view, { x, y } = w.me; if (!l.length) return [Math.atan2(v.y - y, v.x - x || .1), .7];
  const cx = l.reduce((s, p) => s + p.x, 0) / l.length, cy = l.reduce((s, p) => s + p.y, 0) / l.length, a = Math.atan2(cy - y, cx - x || .1);
  return [a, clamp(Math.max(...l.map((p) => Math.abs(turnTo(a, Math.atan2(p.y - y, p.x - x))))) * 1.02, .5, .92)];
};
/** Насколько b правее a, в радианах от −π до π. @param {number} a @param {number} b */
export const turnTo = (a, b) => { const d = b - a; return Math.atan2(Math.sin(d), Math.cos(d)); };

/**
 * Плитка, рассыпанная на крупинки: каждая помнит свой кусочек снимка. f(крупинка) → [x, y, поворот, рост, видно] от середины плитки.
 * @typedef {{i: number, x: number, y: number, a: number, b: number, c: number, sx: number, sy: number}} Bit a, b, c — три свои случайные доли
 * @param {HTMLCanvasElement | undefined} pic @param {{w: number, h: number}} p @param {number} [cap] сколько самое большее
 */
export function crumbs(pic, p, cap = 230) {
  const s = Math.max(6, Math.sqrt(p.w * p.h / cap)), nx = Math.max(1, Math.round(p.w / s)), ny = Math.max(1, Math.round(p.h / s)), cw = p.w / nx, ch = p.h / ny;
  /** @type {Bit[]} */ const all = [];
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const i = y * nx + x; all.push({ i, x: (x + .5) * cw - p.w / 2, y: (y + .5) * ch - p.h / 2, a: hash(i + 1), b: hash(i + 211), c: hash(i + 503), sx: x, sy: y }); }
  return {
    all,
    /** @param {G} g @param {{x: number, y: number}} c где середина @param {(b: Bit) => [number, number, number, number, number] | null} f */
    draw(g, c, f) {
      if (!pic) return; const kx = pic.width / nx, ky = pic.height / ny, was = g.globalAlpha; g.save(); g.translate(c.x, c.y); const m = g.getTransform();
      for (const b of all) { const q = f(b); if (!q || q[3] <= .02 || q[4] <= .02) continue; const C = Math.cos(q[2]) * q[3], S = Math.sin(q[2]) * q[3]; g.setTransform(m); g.transform(C, S, -S, C, q[0], q[1]); g.globalAlpha = was * Math.min(1, q[4]); g.drawImage(pic, b.sx * kx, b.sy * ky, kx, ky, -cw / 2 - .3, -ch / 2 - .3, cw + .6, ch + .6); }
      g.restore();
    },
  };
}
/** Половина плитки по одну сторону от косого разреза. @param {G} g @param {HTMLCanvasElement | undefined} pic @param {Tile} p @param {Pose} q @param {number} a угол разреза @param {number} side */
export const halfOf = (g, pic, p, q, a, side) => { if (pic) on(g, p, q, () => { const L = p.w + p.h; g.beginPath(); g.save(); g.rotate(a); g.rect(-L, side > 0 ? 0 : -L, L * 2, L); g.restore(); g.clip(); g.drawImage(pic, -p.w / 2, -p.h / 2, p.w, p.h); }); };
/**
 * Створки из половин плитки: распахиваются на нас, свободный край становится выше. @param {G} g @param {HTMLCanvasElement | undefined} pic @param {number} x середина проёма @param {number} y @param {number} W @param {number} H @param {number} a угол от 0 (закрыто) до ~1.35
 */
export function doors(g, pic, x, y, W, H, a) {
  if (!pic) return; const N = 14, half = W / 2, cos = Math.cos(a), sin = Math.sin(a), at = (/** @type {number} */ u) => { const z = 1 / (1 - u * sin * .42); return [u * half * cos * (1 + (z - 1) * .35), z]; };
  for (const s of [-1, 1]) for (let i = 0; i < N; i++) {
    const u0 = i / N, [x0, z0] = at(u0), [x1] = at((i + 1) / N), sw = pic.width / 2 / N, src = s < 0 ? i * sw : pic.width - (i + 1) * sw, X = s < 0 ? x - half + x0 : x + half - x1, h = H * z0; if (x1 - x0 < .2) continue;
    g.drawImage(pic, src, 0, sw, pic.height, X, y - h / 2, x1 - x0 + .6, h); g.fillStyle = `rgba(16, 10, 30, ${(sin * (s < 0 ? .32 : .58)).toFixed(3)})`; g.fillRect(X, y - h / 2, x1 - x0 + .6, h);
  }
}
/** Крошки с места (x, y, полуразмеры) собираются в знак «Держу». @param {World} w @param {number} o @param {number} x @param {number} y @param {number} hw @param {number} hh @param {string} c @param {number} [n] */
export const drain = (w, o, x, y, hw, hh, c, n = 2) => { if (o <= 0 || o > 280) return; for (let i = times(n); i--;) { const X = rnd(-1, 1) * hw, Y = rnd(-1, 1) * hh; w.F.dot('s', x + X, y + Y, X * rnd(.2, 1), Y * rnd(.6, 2), { ramp: [[.4, '#ffffff'], [1, c]], r: rnd(1, 2.2) * w.k, life: .5, fall: 0, drag: 4, to: { x: w.c.x, y: w.c.y, k: 70 } }); } };
/** Дрожь: сдвиг по часам t с силой a. @param {number} t @param {number} a @param {number} [i] @returns {P} */
export const shiver = (t, a, i = 0) => [Math.sin(t / 13 + i * 2.1) * a, Math.cos(t / 10.5 + i * 1.3) * a * .7];
/** Прилетело по дуге: из A в B, подъём up. @param {P} A @param {P} B @param {number} q @param {number} up @returns {P} */
export const arcTo = (A, B, q, up) => [A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q - Math.sin(q * Math.PI) * up];
/** Плавно туда, постоял, плавно обратно. @param {number} t @param {number} a @param {number} b @param {number} c @param {number} d */
export const stay = (t, a, b, c, d) => both(part(t, a, b)) * (1 - both(part(t, c, d)));
