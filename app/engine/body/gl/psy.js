// @ts-check
// Психическая энергия в WebGL (этап W2, планка Path of Exile 2). Ощущение то
// же, что в B3: тело двоится и плывёт, цифры на миг расходятся и сходятся.
//
// Слои:
//   двойники тела (ghost) — два светлых двойника (сиреневый и бирюзовый)
//     расходятся и сходятся; край двойника дрожит волной, за каждым тянутся
//     два бледных отпечатка (след движения); в начале от середины тела
//     расходится тонкая рябь двух цветов;
//   двойники кубика (dieGhost) — сама картинка кубика двоится, подкрашена
//     в те же два цвета, с отпечатками.
// Всё — сложение света. Цифры двоятся тенью текста (strike.js по data.d).

import { clamp01, ease } from './kit.js';
import { rrPts, dieAt, ringLine } from './shape.js';

/** @typedef {import('./layer.js').Pen} Pen */
/** @typedef {import('../overlay.js').Item} Item */
/** @typedef {import('../overlay.js').Env} Env */
/** @typedef {[number, number, number]} RGB */

export const PSY = {
  ghost: {
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, f } = it.o;
      const { A, side } = it.data;
      const b = /** @type {import('../world.js').Body} */ (it.body);
      const r = b.rect;
      const rad = env.radius(b);
      const t = it.t;
      const k = t / it.life;
      const u = clamp01(t / (it.life * 0.85));
      const d = env.still ? 0 : A * Math.sin(Math.PI * u);
      it.data.d = d * side;
      const a = Math.min(1, f) * (1 - k * k * k);
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      const C = rrPts(r, rad, 0.5, env.low ? 3 : 4);
      const n = C.pts.length >> 1;
      g.add();
      // рябь от середины в начале
      if (!env.still && t < 600) {
        const e = t / 600;
        const R = Math.max(r.w, r.h) * 0.75 * ease(e);
        ringLine(g, cx, cy, R, 1.2, K.glow, 0.35 * a * (1 - e), 0.5);
        ringLine(g, cx, cy, R * 0.82, 0.9, K.core, 0.3 * a * (1 - e), 0.5);
      }
      for (const [c, sg] of /** @type {[RGB, number][]} */ ([
        [K.glow, 1],
        [K.core, -1],
      ])) {
        // отпечатки (на трети и двух третях пути, бледнее) — только у тела под ударом
        const echo = !env.still && !env.low && f > 0.95;
        for (const [part, al] of echo ? [[0.35, 0.16], [0.68, 0.32], [1, 1]] : [[1, 1]]) {
          const dd = d * part;
          const ox = sg * side * dd;
          const oy = -sg * dd * 0.25;
          const rot = ((sg * side * dd * 0.012) / Math.max(1, A)) * 3;
          const cs = Math.cos(rot);
          const sn = Math.sin(rot);
          const wob = env.still ? 0 : (Math.abs(d) / Math.max(1, A)) * 1.1;
          /** @type {number[]} */
          const pts = [];
          for (let i = 0; i < n; i++) {
            let x = C.pts[i * 2] - cx;
            let y = C.pts[i * 2 + 1] - cy;
            // край дрожит волной, бегущей по контуру
            const w = wob * Math.sin(C.s[i] * 0.09 - t * 0.012 * sg);
            const l = Math.hypot(x, y) || 1;
            x += (x / l) * w;
            y += (y / l) * w;
            pts.push(cx + ox + x * cs - y * sn, cy + oy + x * sn + y * cs);
          }
          if (part === 1) g.fan(cx + ox, cy + oy, pts.slice(0, -2), () => [c, 0.06 * a]);
          if (part === 1 && !env.low) g.line(pts, 4.5, c, 0.16 * a, 1, false);
          g.line(pts, 1.3, c, 0.6 * a * al, 0.3, false);
        }
      }
    },
  },

  dieGhost: {
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, P, die } = it.o;
      if (!die.el || env.still) return;
      const k = it.t / it.life;
      const A = 4 + 2 * P;
      const off = A * Math.sin(Math.PI * clamp01(it.t / (it.life * 0.85)));
      const c = dieAt(die);
      const x = c.x - die.box / 2;
      const y = c.y - die.box / 2;
      const a = 0.42 * (1 - k * k * k);
      g.add();
      for (const [part, al] of [[0.5, 0.35], [1, 1]]) {
        const o = off * part;
        g.image(die.el, x + o, y - o * 0.25, die.box, die.box, a * al, K.glow, 0.65);
        g.image(die.el, x - o, y + o * 0.25, die.box, die.box, a * al, K.core, 0.65);
      }
    },
  },
};
