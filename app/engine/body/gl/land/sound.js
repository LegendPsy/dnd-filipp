// @ts-check
// След удара гудящего кубика (звук). От удара по панели расходится одна
// светлая волна, а пыль на панели вздрагивает и собирается в кольца вокруг
// точки удара, как песок на звучащей пластине; потом кольца осыпаются и
// тают. Перекат — слабая маленькая волна.

import { clamp01, ease, TAU } from '../kit.js';

/** @typedef {import('../layer.js').Pen} Pen */
/** @typedef {import('../../overlay.js').Item} Item */
/** @typedef {import('../../overlay.js').Env} Env */

export const LAND_SOUND = {
  landSnd: {
    /** @param {Item} it @param {Env} env */
    init(it, env) {
      const { x, y, s, r, first } = it.o;
      const rnd = it.rand;
      const sc = Math.min(1.15, 0.55 + 0.45 * s);
      const rings = first ? [0.62, 1.15, 1.7].map((v) => v * r * sc) : [];
      const grains = [];
      const n = Math.round((first ? 90 : 0) * (env.low ? 0.5 : 1));
      for (let i = 0; i < n; i++) {
        const ring = rings[i % rings.length];
        const a = rnd() * TAU;
        // откуда пылинка начинает (лежала на панели) и к какому кольцу едет
        const r0 = ring * (0.55 + 0.9 * rnd());
        grains.push({ a, r0, r1: ring + (rnd() - 0.5) * 2.2, sz: 0.45 + 0.5 * rnd(), d: rnd() * 120, lf: 0.6 + 0.4 * rnd() });
      }
      it.life = first ? 1900 : 700;
      it.data.gl = { at: { x, y }, grains, R: r * sc * (first ? 2.3 : 0.9) };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, s } = it.o;
      const { at, grains, R } = it.data.gl;
      const t = env.still ? it.life * 0.35 : it.t;
      const k = t / it.life;
      const A = Math.min(1, s);
      g.add();
      // одна волна по панели
      if (!env.still && t < 520) {
        const u = t / 520;
        const rr = R * ease(u);
        g.ring(at.x, at.y, rr, 1.2 + 4 * (1 - u), K.glow, 0.3 * (1 - u) * A, 1);
        g.ring(at.x, at.y, rr, 0.8, K.core, 0.6 * Math.pow(1 - u, 1.4) * A, 0.3);
      }
      // пыль собирается в кольца и осыпается
      for (const p of grains) {
        const kk = k / p.lf;
        if (kk >= 1) continue;
        const u = env.still ? 1 : ease(clamp01((t - p.d) / 520));
        // дрожь пылинки, пока едет
        const jit = env.still ? 0 : (1 - u) * Math.sin(t / 9 + p.a * 30) * 0.8;
        const rr = p.r0 + (p.r1 - p.r0) * u + jit;
        const a = 0.75 * Math.pow(1 - kk, 1.3) * A * clamp01((t - p.d + 60) / 60);
        g.disc(at.x + Math.cos(p.a) * rr, at.y + Math.sin(p.a) * rr * 0.86, p.sz, K.core, a, 0.5);
      }
    },
  },
};
