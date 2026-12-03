// @ts-check
// След удара заряженного кубика. Заряд уходит в панель: от точки удара за
// миг разбегается ветвистый светлый узор разряда (как фигура Лихтенберга),
// пара искр отскакивает и катится. Узор гаснет от кончиков к середине.
// Перекат — одна маленькая искра.

import { clamp01, noise1, TAU } from '../kit.js';
import { bit, fly, fade } from './kit.js';

/** @typedef {import('../layer.js').Pen} Pen */
/** @typedef {import('../../overlay.js').Item} Item */
/** @typedef {import('../../overlay.js').Env} Env */
/** @typedef {[number, number, number]} RGB */

/** @type {RGB} */
const WHITE = [255, 255, 255];

/**
 * Ветка разряда: ломаная, от неё отростки (глубина depth — для угасания от кончиков).
 * @param {() => number} rnd @param {number} x @param {number} y @param {number} a @param {number} L @param {number} depth
 * @param {{pts: number[], depth: number, at: number}[]} out @param {number} at  доля пути от середины, где начинается
 */
function branch(rnd, x, y, a, L, depth, out, at) {
  const steps = 5;
  const pts = [x, y];
  for (let i = 1; i <= steps; i++) {
    a += (rnd() - 0.5) * 0.9;
    x += (Math.cos(a) * L) / steps;
    y += (Math.sin(a) * L * 0.86) / steps;
    pts.push(x, y);
    if (depth < 2 && rnd() < 0.4) {
      const b = a + (rnd() < 0.5 ? -1 : 1) * (0.6 + 0.5 * rnd());
      branch(rnd, x, y, b, L * (0.35 + 0.2 * rnd()), depth + 1, out, at + (i / steps) * (1 - at) * 0.6);
    }
  }
  out.push({ pts, depth, at });
}

export const LAND_ELEC = {
  landElec: {
    /** @param {Item} it */
    init(it) {
      const { x, y, s, r, first } = it.o;
      const rnd = it.rand;
      const at = { x, y };
      const L = (first ? 1.45 : 0.5) * r * Math.min(1.15, 0.55 + 0.45 * s);
      /** @type {{pts: number[], depth: number, at: number}[]} */
      const veins = [];
      const n = first ? 6 : 2;
      for (let i = 0; i < n; i++) branch(rnd, x, y, (i * TAU) / n + rnd() * 0.8, L * (0.6 + 0.4 * rnd()), first ? 0 : 2, veins, 0);
      const sparks = [];
      for (let i = 0; i < (first ? 3 : 1); i++) sparks.push({ ...bit(rnd, at, rnd() * TAU, 90 + 120 * rnd(), 70 + 90 * rnd(), { bounce: 0.5, drag: 2 }), lf: 0.25 + 0.3 * rnd() });
      it.life = first ? 1500 : 650;
      it.data.gl = { at, veins, sparks, R: r, ph: rnd() * 30 };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, s } = it.o;
      const { at, veins, sparks, R, ph } = it.data.gl;
      const t = env.still ? it.life * 0.3 : it.t;
      const k = t / it.life;
      const A = Math.min(1, s);
      g.add();
      // вспышка разряда в первый миг
      if (!env.still && t < 110) {
        const u = t / 110;
        g.disc(at.x, at.y, R * (0.8 + 0.9 * u), K.glow, 0.5 * (1 - u) * A, 0);
        g.disc(at.x, at.y, R * 0.35, WHITE, 0.7 * (1 - u) * A, 0.3);
      }
      const grow = env.still ? 1 : clamp01(t / 90);
      const fa = fade(k, 0.12) * A;
      // гаснет от кончиков: чем глубже ветка, тем раньше
      for (const v of veins) {
        if (v.at > grow) continue;
        const life = clamp01(1 - (k - 0.1) / (0.75 - v.depth * 0.2));
        if (life <= 0) continue;
        const flick = env.still ? 1 : 0.8 + 0.2 * noise1(t / 45 + ph + v.depth * 3);
        const a = fa * life * flick * (v.depth ? 0.7 : 1);
        const w = v.depth ? 0.6 : 1;
        g.line(v.pts, 3.2 * w, K.glow, 0.28 * a, 1);
        g.line(v.pts, 0.9 * w, K.core, 0.95 * a, 0.2);
      }
      g.disc(at.x, at.y, R * 0.5, K.glow, 0.3 * fa, 0);
      // искры отскакивают и катятся
      for (const sp of sparks) {
        const kk = k / sp.lf;
        if (kk >= 1) continue;
        const p = fly(sp, t);
        const q = fly(sp, Math.max(0, t - 24));
        const a = Math.pow(1 - kk, 1.2) * A;
        g.line([q.sx, q.sy, p.sx, p.sy], [0.2, 1.1], K.core, [0, 0.9 * a], 0.3);
        g.disc(p.sx, p.sy, 3, K.glow, 0.4 * a, 0);
        g.disc(p.sx, p.sy, 0.9, WHITE, a, 0.6);
      }
    },
  },
};
