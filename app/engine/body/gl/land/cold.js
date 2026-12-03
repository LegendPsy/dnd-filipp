// @ts-check
// След удара кубика холода. Ледяная корка лопается (осколки уже рисует
// shards от onCrack), а здесь — то, что остаётся на панели: от точки удара
// бежит морозный узор звёздочкой (ветки с отростками), поднимается и оседает
// снежная пыль, пара ледяных крошек блестит. Иней тает от краёв к середине.
// Перекат — маленькое облачко снежной пыли.

import { clamp01, ease, noise1, TAU } from '../kit.js';
import { bit, fly, fade } from './kit.js';

/** @typedef {import('../layer.js').Pen} Pen */
/** @typedef {import('../../overlay.js').Item} Item */
/** @typedef {import('../../overlay.js').Env} Env */
/** @typedef {[number, number, number]} RGB */

/** @type {RGB} */
const WHITE = [255, 255, 255];

export const LAND_COLD = {
  landCold: {
    /** @param {Item} it @param {Env} env */
    init(it, env) {
      const { x, y, s, r, first } = it.o;
      const rnd = it.rand;
      const at = { x, y };
      const L = (first ? 1.5 : 0.55) * r * Math.min(1.15, 0.55 + 0.45 * s);
      const arms = [];
      const na = first ? 6 : 4;
      for (let i = 0; i < na; i++) {
        const a = (i * TAU) / na + (rnd() - 0.5) * 0.5;
        const l = L * (0.65 + 0.35 * rnd());
        const twigs = [];
        for (let j = 1; j <= 3; j++) twigs.push({ u: j / 4 + (rnd() - 0.5) * 0.08, l: l * (0.28 - j * 0.05) * (0.7 + 0.5 * rnd()), sp: 0.7 + 0.25 * rnd() });
        arms.push({ a, l, twigs });
      }
      const dust = [];
      const nd = Math.round((first ? 26 : 9) * (env.low ? 0.5 : 1));
      for (let i = 0; i < nd; i++) dust.push({ ...bit(rnd, at, rnd() * TAU, (20 + 60 * rnd()) * (first ? 1 : 0.6), 40 + 70 * rnd(), { drag: 5, bounce: 0 }), sz: 0.5 + 0.6 * rnd(), lf: 0.5 + 0.5 * rnd() });
      const crumbs = [];
      for (let i = 0; i < (first ? 5 : 0); i++) crumbs.push({ ...bit(rnd, at, rnd() * TAU, 70 + 90 * rnd(), 90 + 80 * rnd(), { bounce: 0.3 }), rot: rnd() * TAU, sz: 1.4 + 1.4 * rnd(), ph: rnd() * 40 });
      it.life = first ? 2200 : 900;
      it.data.gl = { at, arms, dust, crumbs, R: r };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, s } = it.o;
      const { at, arms, dust, crumbs, R } = it.data.gl;
      const t = env.still ? it.life * 0.3 : it.t;
      const k = t / it.life;
      const A = Math.min(1, s);
      const grow = env.still ? 1 : ease(t / 280);
      // иней тает от краёв: видимая доля ветки уменьшается к концу жизни
      const melt = 1 - clamp01((k - 0.35) / 0.6);
      const fa = fade(k, 0.3) * A;
      g.add();
      g.disc(at.x, at.y, R * 0.8, K.glow, 0.2 * fa, 0);
      for (const arm of arms) {
        const l = arm.l * grow * (0.25 + 0.75 * melt);
        const ex = at.x + Math.cos(arm.a) * l;
        const ey = at.y + Math.sin(arm.a) * l * 0.86;
        g.line([at.x, at.y, ex, ey], [1.6, 0.3], K.glow, [0.35 * fa, 0], 1);
        g.line([at.x, at.y, ex, ey], [0.9, 0.2], K.core, [0.9 * fa, 0.2 * fa], 0.2);
        for (const tw of arm.twigs) {
          if (tw.u * arm.l > l) continue;
          const bx = at.x + Math.cos(arm.a) * arm.l * tw.u;
          const by = at.y + Math.sin(arm.a) * arm.l * tw.u * 0.86;
          const tl = tw.l * clamp01((l - tw.u * arm.l) / (tw.l + 1));
          for (const sg of [-1, 1]) {
            const b = arm.a + sg * tw.sp;
            g.line([bx, by, bx + Math.cos(b) * tl, by + Math.sin(b) * tl * 0.86], [0.6, 0.15], K.core, [0.75 * fa, 0], 0.2);
          }
        }
      }
      // снежная пыль: взлетает и оседает, тает
      for (const d of dust) {
        const p = fly(d, t);
        const kk = k / d.lf;
        if (kk >= 1) continue;
        g.disc(p.sx, p.sy, d.sz, K.core, 0.7 * Math.pow(1 - kk, 1.3) * A, 0.4);
      }
      // ледяные крошки: блестят гранью
      for (const c of crumbs) {
        const p = fly(c, t);
        const ca = fade(k, 0.35) * A;
        const tw = Math.pow(noise1(t / 60 + c.ph), 4);
        const sz = c.sz;
        g.line([p.sx - sz * Math.cos(c.rot), p.sy - sz * Math.sin(c.rot), p.sx, p.sy, p.sx + sz * Math.cos(c.rot), p.sy + sz * Math.sin(c.rot)], [0.4, 1.4, 0.4], K.core, [0.6 * ca, 0.9 * ca, 0.6 * ca], 0.2);
        if (tw > 0.2) g.disc(p.sx, p.sy, 2.4, WHITE, 0.6 * tw * ca, 0);
      }
    },
  },
};
