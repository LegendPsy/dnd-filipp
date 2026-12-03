// @ts-check
// Рубящий в WebGL (этап W2, планка Path of Exile 2). Ощущение то же, что в B3:
// светлый росчерк через карточки, края расходятся и сходятся.
//
// Слои:
//   росчерк (streak) — голова клинка бежит по дуге, за ней серп: у головы
//     толсто и ярко, к хвосту тонко; два отстающих отпечатка того же взмаха
//     (смаз движения); от головы слетают искры по касательной;
//   след на теле (scratch) — разрез сужается к концам, белая жила остывает
//     быстрее свечения, потом остаются два тонких края раны, которые чуть
//     расходятся; по разрезу мерцают блёстки. След прикреплён к телу: когда
//     края карточек расходятся, видно, как линия рвётся на стыках.
// Всё — сложение света.

import { clamp01, ease, noise1 } from './kit.js';
import { curveAt, offsetPts } from './shape.js';

/** @typedef {import('./layer.js').Pen} Pen */
/** @typedef {import('../overlay.js').Item} Item */
/** @typedef {import('../overlay.js').Env} Env */
/** @typedef {[number, number, number]} RGB */

/** @type {RGB} */
const WHITE = [255, 255, 255];

/**
 * Точки дуги от s0 до s1.
 * @param {any} line @param {{x: number, y: number}} ctrl @param {number} s0 @param {number} s1 @param {number} n
 */
function arc(line, ctrl, s0, s1, n) {
  /** @type {number[]} */
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const p = curveAt(line, ctrl, s0 + ((s1 - s0) * i) / n);
    pts.push(p.x, p.y);
  }
  return pts;
}

export const SLASH = {
  scratch: {
    /** @param {Item} it */
    init(it) {
      const rnd = it.rand;
      const glints = [];
      for (let i = 0; i < 6; i++) glints.push({ s: 0.08 + 0.84 * rnd(), ph: rnd() * 40, l: 2 + 2.5 * rnd() });
      it.data.gl = { glints };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, line, ctrl } = it.o;
      const t = it.t;
      const k = t / it.life;
      const a = Math.pow(1 - k, 1.6);
      const hot = env.still ? 0.4 : Math.pow(clamp01(1 - t / 500), 1.5);
      const N = 28;
      // царапина от кубика урона тянется за ребром: кубик едет по панели
      const rv = it.o.src === 'dice' && !env.still ? ease(clamp01(t / 220)) : 1;
      if (rv < 0.02) return;
      const pts = arc(line, ctrl, 0, rv, N);
      /** @type {number[]} */
      const prof = [];
      for (let i = 0; i <= N; i++) prof.push(Math.pow(Math.sin((Math.PI * i) / N), 0.6));
      g.add();
      if (!env.low) g.line(pts, prof.map((p) => 11 * p), K.glow, prof.map((p) => 0.22 * a * p), 1);
      g.line(pts, prof.map((p) => 3.4 * p), K.glow, prof.map((p) => 0.6 * a * p), 0.5);
      g.line(pts, prof.map((p) => 1.3 * p), hot > 0.3 ? WHITE : K.core, prof.map((p) => (0.5 + 0.45 * hot) * a * p), 0.15);
      // края раны чуть расходятся, тонкие
      const open = (0.9 + 1.4 * ease(k * 1.6)) * (env.still ? 1 : clamp01(t / 160));
      for (const sg of env.low ? [] : [-1, 1]) {
        const side = offsetPts(pts, (i) => sg * open * prof[i]);
        g.line(side, prof.map((p) => 0.6 * p), K.core, prof.map((p) => 0.42 * a * p), 0.3);
      }
      // блёстки по разрезу
      if (env.still || k > 0.7) return;
      for (const gl of it.data.gl.glints) {
        if (gl.s > rv) continue;
        const p = curveAt(line, ctrl, gl.s);
        const tw = Math.pow(noise1(t / 55 + gl.ph), 3);
        const ga = a * tw * (1 - k / 0.7);
        if (ga < 0.02) continue;
        const l = gl.l * (0.7 + 0.6 * tw);
        g.line([p.x - l, p.y, p.x, p.y, p.x + l, p.y], [0.1, 0.9, 0.1], WHITE, [0, ga, 0], 0.3);
        g.line([p.x, p.y - l * 0.7, p.x, p.y, p.x, p.y + l * 0.7], [0.1, 0.8, 0.1], WHITE, [0, ga, 0], 0.3);
      }
    },
  },

  streak: {
    /** @param {Item} it */
    init(it) {
      const rnd = it.rand;
      const sparks = [];
      for (let i = 0; i < 7; i++) sparks.push({ s: 0.15 + 0.8 * rnd(), side: rnd() < 0.5 ? -1 : 1, v: 0.12 + 0.18 * rnd(), off: 0.4 + 0.8 * rnd(), life: 160 + 160 * rnd() });
      it.data.gl = { sparks };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, line, ctrl } = it.o;
      const T = 110;
      const t = it.t;
      const u = env.still ? 1 : clamp01(t / T);
      const fade = t < T ? 1 : Math.pow(clamp01(1 - (t - T) / (it.life - T)), 1.4);
      g.add();
      // серп и два отстающих отпечатка (смаз движения)
      const N = 22;
      for (const [lag, al] of env.still || env.low ? [[0, 1]] : [[0.24, 0.18], [0.12, 0.35], [0, 1]]) {
        const uh = Math.max(0, u - lag);
        const tail = Math.max(0, uh - 0.62);
        if (uh - tail < 0.02) continue;
        const pts = arc(line, ctrl, tail, uh, N);
        /** @type {number[]} */
        const w = [];
        for (let i = 0; i <= N; i++) w.push(Math.pow(i / N, 1.5));
        const ff = fade * al;
        if (!env.low) g.line(pts, w.map((v) => 13 * v + 0.5), K.glow, w.map((v) => 0.15 * ff * v), 1);
        g.line(pts, w.map((v) => 5 * v + 0.3), K.glow, w.map((v) => 0.5 * ff * v), 0.5);
        g.line(pts, w.map((v) => 1.8 * v + 0.2), lag ? K.core : WHITE, w.map((v) => 0.95 * ff * v), 0.15);
      }
      if (env.still) return;
      // голова клинка — яркая точка, пока бежит
      if (t < T + 40) {
        const p = curveAt(line, ctrl, u);
        const ha = t < T ? 1 : 1 - (t - T) / 40;
        g.disc(p.x, p.y, 7, K.glow, 0.35 * ha, 0);
        g.disc(p.x, p.y, 2.2, WHITE, 0.9 * ha, 0.4);
      }
      // искры слетают с головы по касательной
      for (const s of it.data.gl.sparks) {
        const born = s.s * T;
        const tt = t - born;
        if (tt < 0 || tt > s.life) continue;
        const e = tt / s.life;
        const p = curveAt(line, ctrl, s.s);
        const p2 = curveAt(line, ctrl, Math.min(1, s.s + 0.02));
        let dx = p2.x - p.x;
        let dy = p2.y - p.y;
        const l = Math.hypot(dx, dy) || 1;
        dx /= l;
        dy /= l;
        const vx = dx + -dy * s.side * s.off;
        const vy = dy + dx * s.side * s.off;
        const d = s.v * tt * (1 - 0.5 * e);
        const hx = p.x + vx * d;
        const hy = p.y + vy * d + 0.00012 * tt * tt;
        const tl = 3 + 5 * (1 - e);
        g.line([hx - vx * tl, hy - vy * tl, hx, hy], [0.2, 1.1], K.core, [0, 0.95 * (1 - e)], 0.3);
      }
    },
  },
};
