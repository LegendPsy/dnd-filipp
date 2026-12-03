// @ts-check
// След удара кубика колющего урона: кубик сам — наконечник. Он бьёт о панель
// углом: в миг удара белая искра и крестовой блик на кончике угла, из
// прокола вылетают крошки, вокруг — тонкое кольцо вмятины. Сам прокол
// (звёздочка с волосками трещин) рисует покрытие puncture в точке удара.
// Перекат — ещё один слабый укол: маленькая звёздочка.

import { clamp01, ease, TAU } from '../kit.js';
import { bit, fly, fade } from './kit.js';

/** @typedef {import('../layer.js').Pen} Pen */
/** @typedef {import('../../overlay.js').Item} Item */
/** @typedef {import('../../overlay.js').Env} Env */
/** @typedef {[number, number, number]} RGB */

/** @type {RGB} */
const WHITE = [255, 255, 255];

export const LAND_PIERCE = {
  landPierce: {
    /** @param {Item} it */
    init(it) {
      const { x, y, first } = it.o;
      const rnd = it.rand;
      const at = { x, y };
      const chips = [];
      for (let i = 0; i < (first ? 7 : 2); i++) chips.push({ ...bit(rnd, at, rnd() * TAU, (60 + 100 * rnd()) * (first ? 1 : 0.5), 90 + 110 * rnd(), { bounce: 0.3, drag: 3 }), sz: 0.5 + 0.6 * rnd(), lf: 0.35 + 0.4 * rnd() });
      const rays = [];
      for (let i = 0; i < 6; i++) rays.push({ a: rnd() * TAU, l: 2 + 3 * rnd() });
      it.life = first ? 1100 : 900;
      it.data.gl = { at, chips, a0: rnd() * TAU, rays };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, s, r, first } = it.o;
      const { at, chips, a0, rays } = it.data.gl;
      const t = env.still ? it.life * 0.3 : it.t;
      const k = t / it.life;
      const A = Math.min(1, s);
      g.add();
      if (first) {
        // угол вонзился: белая искра и крестовой блик
        if (!env.still && t < 200) {
          const u = t / 200;
          const L = r * (0.9 + 0.4 * u) * (1 - u * 0.5);
          for (const [da, ln] of [[0, 1], [Math.PI / 2, 0.55]]) {
            const cx = Math.cos(a0 + da) * L * ln;
            const cy = Math.sin(a0 + da) * L * ln;
            g.line([at.x - cx, at.y - cy, at.x, at.y, at.x + cx, at.y + cy], [0.2, 1.4, 0.2], WHITE, [0, 0.95 * (1 - u) * A, 0], 0.3);
          }
          g.disc(at.x, at.y, 3 + 6 * u, WHITE, 0.7 * Math.pow(1 - u, 2) * A, 0);
        }
        // кольцо вмятины
        if (!env.still && t < 320) {
          const u = t / 320;
          g.ring(at.x, at.y, 3 + r * 0.55 * ease(u), 0.6 + 0.8 * (1 - u), K.core, 0.55 * Math.pow(1 - u, 1.4) * A, 0.3);
        }
      } else {
        // перекат: слабый укол — маленькая звёздочка
        const fa = fade(k, 0.2) * A;
        const gr = env.still ? 1 : ease(clamp01(t / 70));
        for (const ry of rays) {
          const l = ry.l * gr * (1 + s);
          g.line([at.x, at.y, at.x + Math.cos(ry.a) * l, at.y + Math.sin(ry.a) * l * 0.86], [0.8, 0.1], K.core, [0.9 * fa, 0], 0.2);
        }
        g.disc(at.x, at.y, 4, K.glow, 0.35 * fa, 0);
        g.disc(at.x, at.y, 0.9, WHITE, fa, 0.6);
      }
      // крошки вылетают из прокола
      for (const c of chips) {
        const kk = k / c.lf;
        if (kk >= 1) continue;
        const p = fly(c, t);
        g.disc(p.sx, p.sy, c.sz, K.core, 0.9 * Math.pow(1 - kk, 1.3) * A, 0.5);
      }
    },
  },
};
