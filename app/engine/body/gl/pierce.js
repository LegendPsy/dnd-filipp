// @ts-check
// Колющий в WebGL (этап W2, планка Path of Exile 2). Ощущение то же, что в B3:
// укол в точку, одно тело уходит вглубь, соседи почти не чувствуют.
//
// Слои:
//   игла (needle) — тонкий светлый штрих влетает в точку: голова яркая,
//     хвост тает (толщина и яркость по длине), рядом два тонких следа
//     воздуха; в точке — вспышка, крестовой блик по ходу иглы и кольцо;
//   прокол на теле (puncture) — восьмилучевая звёздочка (четыре длинных
//     луча, четыре коротких), волоски трещин чуть изогнуты и сужаются,
//     кольцо вмятины, крошки вылетают из точки, белая сердцевина.
// Всё — сложение света.

import { clamp01, ease } from './kit.js';

/** @typedef {import('./layer.js').Pen} Pen */
/** @typedef {import('../overlay.js').Item} Item */
/** @typedef {import('../overlay.js').Env} Env */
/** @typedef {[number, number, number]} RGB */

/** @type {RGB} */
const WHITE = [255, 255, 255];

export const PIERCE = {
  puncture: {
    /** @param {Item} it */
    init(it) {
      const rnd = it.rand;
      for (const h of it.data.hairs) h.bend = (rnd() - 0.5) * 0.7;
      const chips = [];
      for (let i = 0; i < 5; i++) chips.push({ a: it.data.a0 + Math.PI + (rnd() - 0.5) * 2.2, v: 9 + 10 * rnd(), s: 0.5 + 0.6 * rnd() });
      it.data.gl = { chips };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K } = it.o;
      const { q, a0, L, hairs } = it.data;
      const t = it.t;
      const k = t / it.life;
      const a = Math.pow(1 - k, 1.8);
      const gr = env.still ? 1 : ease(t / 70);
      g.add();
      // мягкий свет вокруг прокола
      g.disc(q.x, q.y, 12, K.glow, 0.4 * a, 0);
      // волоски трещин: изогнуты и сужаются
      for (const h of hairs) {
        const l = 2.5 + h.len * gr;
        const am = h.a + h.bend;
        const mx = q.x + Math.cos(h.a) * (2.5 + l * 0.5) + Math.cos(am) * 0.6;
        const my = q.y + Math.sin(h.a) * (2.5 + l * 0.5) + Math.sin(am) * 0.6;
        const ex = q.x + Math.cos(am) * l;
        const ey = q.y + Math.sin(am) * l;
        g.line([q.x + Math.cos(h.a) * 2, q.y + Math.sin(h.a) * 2, mx, my, ex, ey], [0.9, 0.6, 0.15], K.core, [0.7 * a, 0.5 * a, 0], 0.3);
      }
      // восьмилучевая звёздочка
      for (let j = 0; j < 8; j++) {
        const ang = a0 + (j * Math.PI) / 4;
        const len = L * (j % 2 ? 0.32 : j % 4 === 2 ? 0.55 : 1) * gr;
        const ex = q.x + Math.cos(ang) * len;
        const ey = q.y + Math.sin(ang) * len;
        g.line([q.x, q.y, ex, ey], [3.6, 0.4], K.glow, [0.3 * a, 0], 1);
        g.line([q.x, q.y, ex, ey], [1.5, 0.15], K.core, [0.95 * a, 0], 0.2);
      }
      if (!env.still) {
        // кольцо вмятины
        if (t < 260) {
          const e = t / 260;
          g.ring(q.x, q.y, 2.5 + 7 * ease(e), 0.5 + 0.9 * (1 - e), K.core, 0.6 * Math.pow(1 - e, 1.5), 0.3);
        }
        // крошки вылетают и тормозят
        if (t < 300) {
          const e = t / 300;
          for (const c of it.data.gl.chips) {
            const rr = 2 + c.v * ease(e);
            const x = q.x + Math.cos(c.a) * rr;
            const y = q.y + Math.sin(c.a) * rr + 3 * e * e;
            g.disc(x, y, c.s, K.core, 0.9 * (1 - e), 0.5);
          }
        }
      }
      // белая сердцевина, в первый миг ярче
      const flash = env.still ? 0 : Math.pow(clamp01(1 - t / 120), 2);
      g.disc(q.x, q.y, 3.5 + 4 * flash, WHITE, 0.5 * flash, 0);
      g.disc(q.x, q.y, 1.8, K.core, a, 0.6);
    },
  },

  needle: {
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, x, y } = it.o;
      const { ux, uy, L, tail } = it.data;
      const T = 60;
      const t = it.t;
      const head = env.still ? 1 : clamp01(t / T);
      const tl = Math.max(0, head - 0.6);
      const fade = t < T ? 1 : Math.pow(clamp01(1 - (t - T) / (it.life - T)), 1.5);
      g.add();
      // игла: голова яркая и толстая, хвост тает
      const N = 6;
      /** @type {number[]} */
      const pts = [];
      /** @type {number[]} */
      const w1 = [];
      /** @type {number[]} */
      const w2 = [];
      /** @type {number[]} */
      const a1 = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const s = tl + (head - tl) * u;
        pts.push(tail.x + ux * L * s, tail.y + uy * L * s);
        w1.push(0.6 + 5 * u * u);
        w2.push(0.2 + 1.5 * u);
        a1.push(u * u);
      }
      g.line(pts, w1, K.glow, a1.map((v) => 0.32 * v * fade), 1);
      g.line(pts, w2, K.core, a1.map((v) => 0.95 * v * fade), 0.2);
      // два тонких следа воздуха по бокам
      if (!env.still && t < T + 80) {
        const tf = t < T ? 1 : 1 - (t - T) / 80;
        for (const sg of [-1, 1]) {
          const o = 3.2 * sg;
          const s0 = Math.max(0, tl - 0.1);
          const s1 = head - 0.12;
          if (s1 <= s0) continue;
          const px = -uy * o;
          const py = ux * o;
          g.line(
            [tail.x + ux * L * s0 + px, tail.y + uy * L * s0 + py, tail.x + ux * L * s1 + px, tail.y + uy * L * s1 + py],
            [0.2, 0.7],
            K.glow,
            [0, 0.4 * tf],
            0.5,
          );
        }
      }
      if (t >= T && !env.still) {
        const u = clamp01((t - T) / (it.life - T));
        g.disc(x, y, 4 + 7 * u, WHITE, 0.6 * Math.pow(1 - u, 2.5), 0);
        g.ring(x, y, 4 + 12 * ease(u), 0.4 + 1.2 * (1 - u), K.core, 0.6 * (1 - u), 0.3);
        // крестовой блик по ходу иглы
        const gl = (14 + 6 * (1 - u)) * (1 - u * 0.6);
        const ang = Math.atan2(uy, ux);
        for (const [da, ln] of [[0, 1], [Math.PI / 2, 0.5]]) {
          const cx = Math.cos(ang + da) * gl * ln;
          const cy = Math.sin(ang + da) * gl * ln;
          g.line([x - cx, y - cy, x, y, x + cx, y + cy], [0.2, 1.3, 0.2], K.core, [0, 0.9 * (1 - u), 0], 0.3);
        }
      }
    },
  },
};
