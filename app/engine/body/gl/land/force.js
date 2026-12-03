// @ts-check
// След удара кубика в силовом поле (переделка по слову Алексея 2026-12-03).
// Кубик ударяет не саму панель, а силовое поле, которое её защищает. Поле
// из мелких шестигранников и в покое невидимо; там, куда кубик «опёрся»,
// оно проявляется — ярче всего в точке удара и тает к краям — и пружинит,
// как батут: сетка прогибается к точке удара, отскакивает и пару раз
// покачивается, по полю убегает светлое кольцо. Потом поле снова исчезает.
// Перекат — маленькое проявление поля, слабее.
//
// Рисует материал landForceField (свой шейдер): шестигранная сетка в
// координатах сцены, сдвинутая прогибом, видна только у точки удара.

import { clamp01, ease } from '../kit.js';
import { fade } from './kit.js';

/** @typedef {import('../layer.js').Pen} Pen */
/** @typedef {import('../../overlay.js').Item} Item */
/** @typedef {import('../../overlay.js').Env} Env */

export const LAND_FORCE_MATS = {
  landForceField: `
// uA = (прозрачность, радиус проявления px, прогиб px, размер ячейки px)
// uB = (x, y точки удара, радиус кольца px, яркость кольца)
vec4 shade(){
  vec2 d = vUV - uB.xy;
  d.y /= 0.86;
  float r = length(d);
  float R = max(uA.y, 1.0);
  if (r > R * 2.2) return vec4(0.0);
  float vis = exp(-pow(r / R, 2.0));
  // прогиб батута: точки сетки тянет к точке удара (сильнее у середины)
  vec2 n = d / max(r, 0.001);
  vec2 q = vUV + n * uA.z * exp(-pow(r / (R * 0.75), 2.0));
  // шестигранная сетка
  vec2 p = q / uA.w;
  vec2 s = vec2(1.0, 1.7320508);
  vec2 h = s * 0.5;
  vec2 a = mod(p, s) - h;
  vec2 b = mod(p - h, s) - h;
  vec2 g = dot(a, a) < dot(b, b) ? a : b;
  vec2 ag = abs(g);
  float hd = max(dot(ag, normalize(vec2(1.0, 1.7320508))), ag.x);
  float edge = 0.5 - hd;
  float w = fwidth(edge) * 1.3;
  float line = 1.0 - smoothstep(w * 0.4, w * 1.6 + 0.02, edge);
  // склон прогиба светится сильнее (поле натянулось)
  float slope = abs(uA.z) * (r / R) * exp(-pow(r / (R * 0.75), 2.0)) / max(R * 0.4, 1.0);
  float ring = exp(-pow((r - uB.z) / 3.0, 2.0)) * uB.w;
  float A = vis * (line * (0.55 + 0.6 * clamp(slope, 0.0, 1.0)) + 0.05) + ring * (0.25 + 0.6 * line) * exp(-pow(r / (R * 1.6), 2.0));
  float hot = clamp(line * vis + ring, 0.0, 1.0);
  return vec4(mix(uK1, uK2, hot), A * uA.x);
}`,
};

export const LAND_FORCE = {
  landForce: {
    /** @param {Item} it */
    init(it) {
      const { s, r, first } = it.o;
      it.life = first ? 1150 : 600;
      it.data.gl = { R: r * (first ? 1.15 : 0.6) * Math.min(1.15, 0.55 + 0.45 * s), D: (first ? 6 : 2.5) * Math.min(1.2, s + 0.2), cell: 4.2 };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, x, y, s, r } = it.o;
      const { R, D, cell } = it.data.gl;
      const t = env.still ? it.life * 0.3 : it.t;
      const k = t / it.life;
      const A = Math.min(1, s);
      // проявляется быстро, где кубик опёрся, потом тает
      const show = env.still ? 1 : ease(clamp01(t / 90));
      const fa = fade(k, 0.2) * A;
      // батут: прогиб к точке удара, отскок и пара затухающих покачиваний
      const dent = env.still ? 0 : D * Math.exp(-t / 300) * Math.cos((2 * Math.PI * t) / 320);
      const ringR = R * 2 * ease(clamp01(t / 520));
      const ringA = env.still ? 0 : 0.8 * Math.pow(1 - clamp01(t / 520), 1.3);
      const m = R * 2.3;
      g.add();
      g.mat('landForceField', x - m, y - m, m * 2, m * 2, {
        a: [fa, R * (0.55 + 0.45 * show), dent, cell],
        b: [x, y, ringR, ringA],
        k1: K.glow,
        k2: K.core,
      });
      // в точке опоры поле светлее всего
      if (!env.still && t < 220) g.disc(x, y, r * 0.5, K.core, 0.35 * (1 - t / 220) * A, 0);
    },
  },
};
