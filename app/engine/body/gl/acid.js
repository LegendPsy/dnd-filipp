// @ts-check
// Кислота в WebGL (этап W1, планка Path of Exile 2). Перерисована заново,
// ощущение то же, что одобрил Алексей («кислотный вообще бомба»): от точки
// удара расползается пятно разъедания с яркой шипящей кромкой.
//
// Слои по времени:
//   удар      — короткая вспышка и тонкая волна от точки;
//   брызги    — капли летят от точки по дуге и падают, на месте падения —
//               всплеск и новое маленькое пятно (те же места, что в 2D);
//   пятно     — материал acidPool: рваный живой край (шум), пятна сливаются,
//               как жидкость; внутри кипит пена (ячейки), пузыри растут и
//               лопаются; кромка мерцает, у неё мелкие пузырьки шипения;
//               за кромкой тонкий ореол разъедания;
//   пар       — материал acidVapor: клубы с завитками поднимаются и тают;
//   угасание  — пятно растворяется кусками по шуму, по фронту горит кромка.
// Свет складывается (как 'lighter'), всё светлое.

import { TAU, MAX_SPOTS, clamp01, ease, smooth } from './kit.js';
import { TUNE } from './layer.js';

/** @typedef {import('./layer.js').Pen} Pen */
/** @typedef {import('../overlay.js').Item} Item */
/** @typedef {import('../overlay.js').Env} Env */
/** @typedef {[number, number, number]} RGB */

export const ACID_MATS = {
  acidPool: `
// uS[i] = (x, y, радиус сейчас, зерно); uA = (прозрачность, растворение, время с, слабый);
// uB.x = 1: ранние выходы включены (TUNE.early, для сверки и замера «с ними | без них»)
vec4 shade(){
  vec2 p = vUV;
  float t = uA.z;
  bool low = uA.w > 0.5;
  bool early = uB.x > 0.5;
  // Ранний выход (ступень 1, итог тот же точка в точку). Шум края e лежит в
  // [0,66; 1,34] (fbm3 от 0 до 1), поэтому вес пятна w = exp(-7L/(z·e)) зажат между
  // lo = exp(-7L/(z·0,65)) и hi = exp(-7L/(z·1,35)), а сумма весов не больше U = Σhi.
  // U < 1e-6: ниже сработал бы выход sum < 1e-6. Иначе F = -ln(sum)/7 не меньше
  // Fm = -ln(U)/7, и dpx > 14 (выход ниже) верно, если Σ w·(z·(F-1) - 14) > 0:
  // берём каждое слагаемое с худшим весом (lo у плюсовых, hi у минусовых) и с Fm,
  // 14,05 вместо 14 это запас на округление. Оба выхода отдают ноль, поэтому шум
  // в этой точке можно не считать вовсе.
  if (early) {
    float U = 0.0;
    for (int i = 0; i < ${MAX_SPOTS}; i++) {
      if (i >= uSN) break;
      vec4 s = uS[i];
      U += exp(-7.0 * length(p - s.xy) / (s.z * 1.35));
    }
    if (U < 0.99e-6) return vec4(0.0);
    float Fm = -log(U) / 7.0;
    if (Fm > 1.0) {
      float q = 0.0;
      for (int i = 0; i < ${MAX_SPOTS}; i++) {
        if (i >= uSN) break;
        vec4 s = uS[i];
        float c = s.z * (Fm - 1.0) - 14.05;
        q += c * exp(-7.0 * length(p - s.xy) / (s.z * (c > 0.0 ? 0.65 : 1.35)));
      }
      if (q > 0.0) return vec4(0.0);
    }
  }
  float sum = 0.0; float rw = 0.0; float sw = 0.0;
  for (int i = 0; i < ${MAX_SPOTS}; i++) {
    if (i >= uSN) break;
    vec4 s = uS[i];
    vec2 d = p - s.xy;
    float L = length(d);
    // Пятно далеко: его вес w ≤ hi меньше четверти шага округления у каждой из трёх
    // сумм (1,4e-8 < 2^-26), и прибавка его к ним ничего не изменила бы ни в одном
    // знаке. Пропускаем его до двух шумов. Суммы только растут, поэтому сравнивать
    // с тем, что набрано к этому месту, честно.
    float hi = exp(-7.0 * L / (s.z * 1.35));
    if (early && hi < sum * 1.4e-8 && s.z * hi < rw * 1.4e-8 && s.w * hi < sw * 1.4e-8) continue;
    vec2 dir = L > 1e-3 ? d / L : vec2(1.0, 0.0);
    float e = 1.0 + 0.44 * (fbm3(dir * 1.9 + s.w) - 0.5) + 0.24 * (fbm3(p * 0.15 + s.w * 1.7) - 0.5);
    float w = exp(-7.0 * L / (s.z * e));
    sum += w; rw += s.z * w; sw += s.w * w;
  }
  if (sum < 1e-6) return vec4(0.0);
  float F = -log(sum) / 7.0;
  float R = rw / sum;
  float seed = sw / sum;
  float dpx = (F - 1.0) * R;
  if (dpx > 14.0) return vec4(0.0);
  float a = uA.x;
  float dis = uA.y;
  float inside = clamp(0.5 - dpx / uFrame.w, 0.0, 1.0);
  float depth = clamp(-dpx / max(R, 1.0), 0.0, 1.0);
  // растворение съедает пятно от краёв к середине, кусками по шуму; по фронту горит
  float n = fbm3(p * 0.09 + seed);
  float dz = n * 0.75 + depth * 0.4 + 0.04 - dis * 1.25;
  float alive = smoothstep(0.0, 0.035, dz);
  float front = dis > 0.001 ? exp(-pow(dz / 0.028, 2.0)) * (inside + exp(-max(dpx, 0.0) / 1.5) * 0.4) : 0.0;
  vec3 c1 = cells(p / 4.6 + seed, t * 2.4);
  float wall = 1.0 - smoothstep(0.0, 0.2, c1.y - c1.x);
  // Снаружи пятна inside и depth ровно 0: тело bodyA умножается на inside, а liquid
  // в hot на depth, поэтому вторые ячейки и разводы там ничего не меняют.
  bool body = inside > 0.0 || !early;
  float wall2 = 0.0;
  if (!low && body) { vec3 c2 = cells(p / 2.2 + seed * 1.3 + 7.0, t * 3.3); wall2 = 1.0 - smoothstep(0.0, 0.14, c2.y - c2.x); }
  float ph = fract(t * (0.55 + 0.6 * c1.z) + c1.z * 7.0);
  float bub = c1.z > 0.5 ? exp(-pow((c1.x - ph * 0.45) / 0.045, 2.0)) * (1.0 - ph) * smoothstep(0.0, 0.1, ph) : 0.0;
  // жидкость: яркость плывёт медленными разводами, у кромки мениск светлее
  float liquid = body ? fbm3(p * 0.07 + vec2(t * 0.25, -t * 0.18) + seed) : 0.0;
  float men = dpx < 0.0 ? exp(dpx / 3.5) * 0.3 : 0.0;
  float bodyA = 0.17 + 0.2 * liquid * liquid + 0.12 * wall * (0.3 + 0.7 * depth) + 0.05 * wall2 + 0.65 * bub + men;
  float fl = vnoise(p * 0.55 + vec2(t * 7.0, -t * 5.0));
  float rim = exp(-pow(dpx / 1.05, 2.0)) * (0.55 + 0.6 * fl);
  float fizz = 0.0;
  if (!low && abs(dpx) < 5.0) {
    vec3 c3 = cells(p / 1.3 + seed * 2.1 + 3.0, t * 5.0);
    float ph3 = fract(t * 1.7 + c3.z * 13.0);
    fizz = c3.z > 0.62 ? exp(-pow((c3.x - ph3 * 0.4) / 0.06, 2.0)) * (1.0 - ph3) * exp(-abs(dpx) / 2.0) : 0.0;
  }
  float halo = dpx > 0.0 ? exp(-dpx / 3.4) * 0.34 : 0.0;
  float A = (bodyA * inside + rim + halo + fizz * 0.9) * alive + front * 0.85;
  float hot = clamp(rim * 0.7 + bub * 0.9 + fizz + front * 1.2 + 0.25 * wall * depth + 0.35 * liquid * liquid * depth, 0.0, 1.0);
  return vec4(mix(uK1, uK2, hot), A * a);
}`,
  acidVapor: `
// uS[i] = (x, y, радиус, прозрачность), uS2[i].x = зерно; uA.x = время с
vec4 shade(){
  vec2 p = vUV;
  float t = uA.x;
  float A = 0.0;
  for (int i = 0; i < ${MAX_SPOTS}; i++) {
    if (i >= uSN) break;
    vec4 s = uS[i];
    if (s.w < 0.003) continue;
    vec2 d = (p - s.xy) / s.z;
    float L = length(d);
    if (L > 1.7) continue;
    float z = uS2[i].x;
    float n = fbm3(p * 0.11 + vec2(z, z * 0.7 - t * 0.9));
    float m = smoothstep(1.15, 0.0, L + (n - 0.5) * 0.95);
    float w = fbm3(p * 0.24 + vec2(-t * 0.6, z));
    A += m * s.w * (0.55 + 0.9 * w * w);
  }
  return vec4(uK1, min(A, 0.55));
}`,
};

/** Цвет пара: светлый, чуть в зелень. @type {RGB} */
const VAPOR = [236, 246, 226];
/** Белая сердцевина вспышки. @type {RGB} */
const HOT = [252, 255, 236];

/** Радиус пятна сейчас: быстро разъедает, потом медленно ползёт (как в 2D). @param {any} sp @param {Item} it @param {Env} env */
function radOf(sp, it, env) {
  const tt = it.t - sp.d;
  if (tt <= 0) return 0;
  if (env.still) return sp.R;
  const grow = Math.max(1, it.o.grow);
  return sp.R * (ease(tt / grow) * 0.85 + 0.15 * clamp01((tt - grow) / 1600));
}

export const ACID = {
  acid: {
    /** @param {Item} it @param {Env} env */
    init(it, env) {
      const rnd = it.rand;
      const { spots } = it.data;
      const S0 = spots[0];
      for (const sp of spots) sp.seed = rnd() * 40;
      // капли летят к каждому новому пятну и падают к его началу
      const drops = [];
      for (let i = 1; i < spots.length; i++) {
        const sp = spots[i];
        drops.push({ i, arc: (rnd() < 0.5 ? -1 : 1) * (3 + 6 * rnd()), size: 1.1 + 0.7 * rnd(), bits: [0, 1, 2].map(() => ({ a: rnd() * TAU, v: 3 + 6 * rnd() })) });
        // слишком ранние пятна ждут, пока долетит капля
        sp.d = Math.max(sp.d, 70);
      }
      it.data.gl = { drops, direct: Math.min(1, it.o.f) > 0.999, q: { x: S0.x, y: S0.y } };
      void env;
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, f } = it.o;
      const { spots } = it.data;
      const G = it.data.gl;
      const t = it.t;
      const k = t / it.life;
      const ff = Math.min(1, f);
      const fade = 1 - smooth((k - 0.82) / 0.18);
      const dis = env.still ? 0 : clamp01((k - 0.46) / 0.5);
      /** @type {number[][]} */
      const s = [];
      let x0 = Infinity;
      let y0 = Infinity;
      let x1 = -Infinity;
      let y1 = -Infinity;
      for (const sp of spots) {
        const R = radOf(sp, it, env);
        if (R < 0.4 || s.length >= MAX_SPOTS) continue;
        s.push([sp.x, sp.y, R, sp.seed]);
        const m = R * 1.6 + 10;
        x0 = Math.min(x0, sp.x - m);
        y0 = Math.min(y0, sp.y - m);
        x1 = Math.max(x1, sp.x + m);
        y1 = Math.max(y1, sp.y + m);
      }
      g.add();
      if (s.length) {
        g.mat('acidPool', x0, y0, x1 - x0, y1 - y0, {
          a: [Math.min(1, ff * 1.05) * fade, dis, env.still ? 0.8 : t / 1000, env.low ? 1 : 0],
          b: [TUNE.early ? 1 : 0, 0, 0, 0],
          k1: K.glow,
          k2: K.core,
          s,
        });
      }
      if (env.still) return;
      const q = G.q;
      // удар: вспышка и тонкая волна
      if (G.direct && t < 300) {
        const e = t / 240;
        if (e < 1) {
          g.disc(q.x, q.y, 6 + 18 * ease(e), K.glow, 0.55 * Math.pow(1 - e, 2), 0);
          g.disc(q.x, q.y, 2.4 + 3 * e, HOT, 0.95 * Math.pow(1 - e, 1.5), 0.55);
        }
        const u = t / 300;
        g.ring(q.x, q.y, 4 + 30 * ease(u), 0.5 + 1.3 * (1 - u), K.glow, 0.6 * Math.pow(1 - u, 1.5), 0.35);
      }
      // брызги: капля по дуге, у падения всплеск
      for (const d of G.drops) {
        const sp = spots[d.i];
        const T = sp.d;
        if (t < T) {
          const at = (/** @type {number} */ u) => {
            const e = ease(u * 0.85 + 0.15 * u * u);
            const dx = sp.x - q.x;
            const dy = sp.y - q.y;
            const l = Math.hypot(dx, dy) || 1;
            const h = Math.sin(Math.PI * u);
            return [q.x + dx * e - (dy / l) * d.arc * h, q.y + dy * e + (dx / l) * d.arc * h - 5 * h];
          };
          const u = t / T;
          const sz = d.size * (1 + 0.7 * Math.sin(Math.PI * u));
          const p0 = at(u);
          const p1 = at(Math.max(0, u - 0.09));
          const p2 = at(Math.max(0, u - 0.2));
          g.line([p2[0], p2[1], p1[0], p1[1], p0[0], p0[1]], [0.3, sz * 0.9, sz * 1.9], K.glow, [0, 0.45 * ff, 0.9 * ff], 0.35);
          g.disc(p0[0], p0[1], sz * 2.6, K.glow, 0.28 * ff, 0);
          g.disc(p0[0], p0[1], sz * 0.75, HOT, 0.95 * ff, 0.5);
        } else if (t < T + 150) {
          const v = (t - T) / 150;
          g.ring(sp.x, sp.y, 1.5 + 5 * ease(v), 0.7, K.glow, 0.55 * ff * Math.pow(1 - v, 1.5), 0.3);
          for (const b of d.bits) {
            const r = 2 + b.v * ease(v);
            g.disc(sp.x + Math.cos(b.a) * r, sp.y + Math.sin(b.a) * r - 3 * Math.sin(Math.PI * v), 0.9, K.core, 0.9 * ff * (1 - v), 0.5);
          }
        }
      }
    },
  },

  steam: {
    /** @param {Item} it @param {Env} env */
    init(it, env) {
      for (const p of it.data.ps) p.seed = it.rand() * 40;
      void env;
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      if (env.still) return;
      /** @type {number[][]} */
      const s = [];
      /** @type {number[][]} */
      const s2 = [];
      let x0 = Infinity;
      let y0 = Infinity;
      let x1 = -Infinity;
      let y1 = -Infinity;
      for (const p of it.data.ps) {
        const age = it.t - p.born;
        if (age < 0 || age > p.life || s.length >= MAX_SPOTS) continue;
        const u = age / p.life;
        const px = p.x + p.vx * age + Math.sin(age / 260 + p.ph) * 3;
        const py = p.y + p.vy * age;
        const a = 0.3 * (u < 0.2 ? u / 0.2 : (1 - u) / 0.8);
        const r = p.r0 * (1.3 + 2.6 * u);
        s.push([px, py, r, a]);
        s2.push([p.seed, 0, 0, 0]);
        const m = r * 1.8;
        x0 = Math.min(x0, px - m);
        y0 = Math.min(y0, py - m);
        x1 = Math.max(x1, px + m);
        y1 = Math.max(y1, py + m);
      }
      if (!s.length) return;
      g.over();
      g.mat('acidVapor', x0, y0, x1 - x0, y1 - y0, { a: [it.t / 1000, 0, 0, 0], k1: VAPOR, s, s2 });
    },
  },
};
