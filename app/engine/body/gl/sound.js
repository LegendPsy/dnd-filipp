// @ts-check
// Звук в WebGL (этап W2, планка Path of Exile 2). Ощущение то же, что в B3:
// волна расталкивает всё от точки, тела звенят, углы хлопают.
//
// Слои:
//   звон на теле (chime) — тело звенит, как пластина: вдоль края стоячая
//     волна (светлые пучности, в узлах свет гаснет, узлы медленно плывут), волны
//     звона бегут от края внутрь; всё в такт колебаниям тела и стихает
//     вместе с ними; углы вспыхивают, пока тело ходит сильно;
//   кольца (rings) — три тонких кольца давления бегут от точки, за каждым
//     широкая мягкая полоса сжатого воздуха; яркость по кругу неровная.
// Всё — сложение света.

import { TAU, clamp01, noise1 } from './kit.js';
import { CH } from '../kinds.js';
import { rrPts, circlePts } from './shape.js';

/** @typedef {import('./layer.js').Pen} Pen */
/** @typedef {import('../overlay.js').Item} Item */
/** @typedef {import('../overlay.js').Env} Env */

export const SOUND = {
  chime: {
    /** @param {Item} it */
    init(it) {
      it.data.gl = { m: 3 + Math.floor(it.rand() * 3), ph: it.rand() * TAU };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, f } = it.o;
      const b = /** @type {import('../world.js').Body} */ (it.body);
      const r = b.rect;
      const rad = env.radius(b);
      const t = it.t;
      const k = t / it.life;
      const p = b.p;
      const v = clamp01(
        (Math.hypot(p[CH.X], p[CH.Y]) / (b.k.move || 1)) * 1.2 + Math.abs(p[CH.R]) / (b.k.rot || 1) + ((Math.abs(p[CH.TX]) + Math.abs(p[CH.TY])) / (b.k.tilt || 1)) * 0.8,
      );
      const a = (env.still ? 0.5 : 0.2 + 0.8 * v) * Math.pow(1 - k, 0.8) * Math.min(1, f * 1.3);
      const { m, ph } = it.data.gl;
      const drift = env.still ? 0 : t / 900;
      /** Стоячая волна вдоль края: пучности ярче, узлы гаснут. @param {number} s @param {number} total */
      const node = (s, total) => Math.pow(Math.abs(Math.cos((Math.PI * 2 * m * s) / total + ph + drift)), 1.5);
      g.add();
      const C = rrPts(r, rad, 1, env.low ? 3 : 6);
      const nC = C.pts.length >> 1;
      /** @type {number[]} */
      const st = [];
      for (let i = 0; i < nC; i++) st.push(node(C.s[i], C.total));
      if (!env.low) g.line(C.pts, 5, K.glow, st.map((s) => 0.2 * a * (0.4 + 0.6 * s)), 1, false);
      g.line(C.pts, 1.3, K.core, st.map((s) => 0.85 * a * (0.15 + 0.85 * s)), 0.3, false);
      // волны звона бегут от края внутрь
      const deep = Math.min(22, Math.min(r.w, r.h) * 0.22);
      for (let i = 0; i < (env.low ? 1 : 3); i++) {
        const d = env.still ? (deep * (i + 1)) / 4 : (t * 0.05 + (i * deep) / 3) % deep;
        const u = d / deep;
        const W = rrPts(r, rad, 1 + d, env.low ? 3 : 5);
        const nW = W.pts.length >> 1;
        /** @type {number[]} */
        const al = [];
        for (let j = 0; j < nW; j++) al.push(0.65 * a * (1 - u) * (0.3 + 0.7 * node(W.s[j], W.total)));
        g.line(W.pts, 1.3 - 0.6 * u, K.core, al, 0.5, false);
      }
      // углы хлопают, пока тело ходит сильно
      if (!env.still && v > 0.35) {
        const ca = (v - 0.35) / 0.65;
        const ins = Math.min(rad, 8) * 0.35 + 2;
        for (const [cx, cy] of [
          [r.x + ins, r.y + ins],
          [r.x + r.w - ins, r.y + ins],
          [r.x + r.w - ins, r.y + r.h - ins],
          [r.x + ins, r.y + r.h - ins],
        ]) {
          g.disc(cx, cy, 6, K.glow, 0.3 * a * ca, 0);
          g.disc(cx, cy, 1.4, K.core, 0.8 * a * ca, 0.5);
        }
      }
    },
  },

  rings: {
    /** @param {Item} it */
    init(it) {
      it.data.gl = { seed: it.rand() * 40 };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      if (env.still) return;
      const { K, x, y } = it.o;
      const { R } = it.data;
      const z = it.data.gl.seed;
      g.add();
      for (const [i, st] of [[0, 0], [1, 70], [2, 140]]) {
        const tt = it.t - st;
        if (tt < 0) continue;
        const rr = 6 + 0.95 * tt;
        if (rr > R) continue;
        const fall = Math.pow(1 - rr / R, 1.3);
        const n = Math.max(48, Math.min(env.low ? 72 : 140, Math.round(rr * 0.5)));
        const pts = circlePts(x, y, rr, n, (ang) => (noise1(ang * 2 + z + i * 5 + tt / 200) - 0.5) * 0.015);
        /** @type {number[]} */
        const al = [];
        for (let j = 0; j <= n; j++) al.push(0.55 + 0.45 * noise1((j / n) * TAU * 1.7 + z * 1.3 + i * 3));
        const w = 1 - i * 0.2;
        if (!env.low) g.line(pts, 12 * w, K.glow, al.map((v) => 0.09 * fall * v), 1, false);
        if (!env.low) g.line(pts, 3 * w, K.glow, al.map((v) => 0.25 * fall * v), 0.8, false);
        g.line(pts, 1.1 * w, K.core, al.map((v) => 0.55 * fall * v), 0.3, false);
      }
    },
  },
};
