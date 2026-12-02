// @ts-check
// Силовое поле в WebGL (этап W2, планка Path of Exile 2). Ощущение то же,
// что в B3: чистый толчок без следа, тело вдавливает невидимой стеной,
// ровно, без поворота.
//
// Рисунок (pane) — материал forcePane: плоскость силы проходит сквозь тело
// по ходу удара: резкий светлый фронт, за ним короткий след, в котором на
// миг проступает сетка поля (ячейки); вокруг тела от его края наружу
// уходит тонкая рамка-волна (стена толкнула воздух). Следа на теле не
// остаётся. Сложение света.

import { clamp01, ease } from './kit.js';

/** @typedef {import('./layer.js').Pen} Pen */
/** @typedef {import('../overlay.js').Item} Item */
/** @typedef {import('../overlay.js').Env} Env */

export const FORCE_MATS = {
  forcePane: `
// uA = (прозрачность, фронт 0..1, зерно, рамка-волна px); uB = тело (x, y, w, h);
// uC = (скругление, dx, dy, яркость волны)
vec4 shade(){
  vec2 p = vUV;
  float sd = rrect(p, uB, uC.x);
  vec2 dir = uC.yz;
  vec2 c = uB.xy + uB.zw * 0.5;
  float ext = abs(dir.x) * uB.z * 0.5 + abs(dir.y) * uB.w * 0.5;
  float s = dot(p - c, dir);
  float fr = mix(-ext - 3.0, ext + 3.0, uA.y);
  float dd = s - fr;
  float front = exp(-pow(dd / 1.2, 2.0)) + exp(-pow(dd / 4.0, 2.0)) * 0.3;
  float trail = dd < 0.0 ? exp(dd / 16.0) : 0.0;
  vec3 h = cells(p / 7.0 + uA.z, 0.0);
  float lattice = 1.0 - smoothstep(0.0, 0.06, h.y - h.x);
  float inside = clamp(0.5 - sd / uFrame.w, 0.0, 1.0);
  float A = inside * (front * 0.7 + trail * (0.06 + 0.26 * lattice));
  float wave = uA.w > 0.0 ? (exp(-pow((sd - uA.w) / 0.9, 2.0)) * 0.6 + exp(-pow((sd - uA.w) / 4.0, 2.0)) * 0.14) * uC.w : 0.0;
  A += wave;
  float hot = clamp(front * inside + wave * 0.8 + lattice * trail * inside * 0.5, 0.0, 1.0);
  return vec4(mix(uK1, uK2, hot), A * uA.x);
}`,
};

export const FORCE = {
  pane: {
    /** @param {Item} it */
    init(it) {
      it.data.gl = { seed: it.rand() * 40 };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, P, dir } = it.o;
      if (!it.body) return;
      const b = it.body;
      const r = b.rect;
      const rad = env.radius(b);
      const t = it.t;
      const k = t / it.life;
      const a = Math.pow(1 - k, 1.6);
      const u = env.still ? 0.5 : clamp01(t / 220);
      let dx = dir ? dir.x : 1;
      let dy = dir ? dir.y : 0;
      const l = Math.hypot(dx, dy) || 1;
      dx /= l;
      dy /= l;
      const e = 3 + P;
      const wave = env.still ? e : 1 + (e + 8) * ease(t / it.life);
      const m = wave + 6;
      g.add();
      g.mat('forcePane', r.x - m, r.y - m, r.w + 2 * m, r.h + 2 * m, {
        a: [a, u, it.data.gl.seed, wave],
        b: [r.x, r.y, r.w, r.h],
        c: [rad, dx, dy, 0.9 * Math.pow(1 - k, 0.8)],
        k1: K.glow,
        k2: K.core,
      });
    },
  },
};
