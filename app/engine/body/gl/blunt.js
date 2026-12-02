// @ts-check
// Дробящий в WebGL (этап W2, планка Path of Exile 2). Ощущение то же, что в B3:
// тяжёлый тупой удар, панель проседает, волна идёт широко, светлая пыль.
//
// Слои:
//   пыль на теле (dust) — в точке удара короткая вспышка сжатия и тонкое
//     кольцо вмятины; облако пыли с клубящимся краем (шум) расползается и
//     оседает вниз; крупинки падают и чуть подпрыгивают; по нижнему краю
//     тела ложится светлая полоска осевшей пыли;
//   волна по столу (quakeRing) — два неровных кольца пыли (толщина и яркость
//     меняются по кругу), на фронте взлетают крупинки, внутри лёгкая
//     светлая муть;
//   клубы (dustPuff) — пыль низко над столом клубами с рваным краем.
// Пыль — обычное наложение (не свет), вспышка и крупинки — сложение.

import { TAU, MAX_SPOTS, clamp01, ease, noise1 } from './kit.js';
import { circlePts } from './shape.js';

/** @typedef {import('./layer.js').Pen} Pen */
/** @typedef {import('../overlay.js').Item} Item */
/** @typedef {import('../overlay.js').Env} Env */
/** @typedef {[number, number, number]} RGB */

export const BLUNT_MATS = {
  dustCloud: `
// uA = (прозрачность, время с, зерно, слабый); uB = (cx, cy, R, оседание px)
vec4 shade(){
  vec2 d = vUV - uB.xy;
  d.y -= uB.w;
  float R = max(uB.z, 1.0);
  float L = length(d * vec2(1.0, 1.3)) / R;
  if (L > 1.5) return vec4(0.0);
  bool low = uA.w > 0.5;
  float n = low ? 0.5 : fbm3(vUV * 0.085 + vec2(uA.z, uA.z * 0.6 - uA.y * 0.4));
  float m = smoothstep(1.05, 0.1, L + (n - 0.5) * 0.8);
  // клубы: второй слой шума крупнее, медленно поворачивает (пыль клубится)
  float n2 = low ? 0.5 : fbm3(d * 0.06 + vec2(uA.z * 1.3 + uA.y * 0.25, -uA.y * 0.3));
  float A = m * (0.1 + 0.3 * n * n2 + 0.12 * exp(-L * L * 3.0));
  return vec4(mix(uK1, uK2, clamp(n * m * 1.2, 0.0, 1.0)), A * uA.x);
}`,
  dustPuffs: `
// uS[i] = (x, y, радиус, прозрачность), uS2[i].x = зерно; uA.x = время с
vec4 shade(){
  vec2 p = vUV;
  float t = uA.x;
  float A = 0.0;
  float hot = 0.0;
  for (int i = 0; i < ${MAX_SPOTS}; i++) {
    if (i >= uSN) break;
    vec4 s = uS[i];
    if (s.w < 0.003) continue;
    vec2 d = (p - s.xy) / s.z;
    float L = length(d * vec2(1.0, 1.4));
    if (L > 1.7) continue;
    float z = uS2[i].x;
    float n = fbm3(p * 0.17 + vec2(z, z * 0.7 + t * 0.7));
    float m = smoothstep(1.1, 0.0, L + (n - 0.5) * 1.0);
    A += m * s.w * (0.55 + 0.9 * n * n);
    hot += m * n * s.w;
  }
  return vec4(mix(uK1, uK2, clamp(hot, 0.0, 1.0)), min(A, 0.7));
}`,
};

export const BLUNT = {
  dust: {
    /** @param {Item} it */
    init(it) {
      const rnd = it.rand;
      for (const s of it.data.specks) {
        s.bounce = 1 + 2 * rnd();
        s.tw = rnd() * 40;
      }
      it.data.gl = { seed: rnd() * 40 };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, f, P } = it.o;
      const { q, specks, R } = it.data;
      const b = /** @type {import('../world.js').Body} */ (it.body);
      const r = b.rect;
      const t = it.t;
      const k = t / it.life;
      const ff = Math.min(1, f);
      const a = Math.pow(1 - k, 1.4) * ff;
      const g0 = env.still ? 1 : ease(t / 260);
      // облако пыли: растёт, оседает вниз
      const RR = R * (0.55 + 0.6 * g0);
      g.over();
      g.mat('dustCloud', q.x - RR * 1.5, q.y - RR * 1.3, RR * 3, RR * 3, {
        a: [a * 1.1, env.still ? 0.5 : t / 1000, it.data.gl.seed, env.low ? 1 : 0],
        b: [q.x, q.y, RR, env.still ? 3 : 7 * ease(t / 900)],
        k1: K.glow,
        k2: K.core,
      });
      // осевшая пыль по нижнему краю: светлая неровная полоска
      const settle = env.still ? 1 : clamp01((t - 250) / 600);
      if (settle > 0) {
        /** @type {number[]} */
        const pts = [];
        /** @type {number[]} */
        const al = [];
        /** @type {number[]} */
        const wd = [];
        const n = 18;
        for (let i = 0; i <= n; i++) {
          const u = i / n;
          const x = r.x + 4 + (r.w - 8) * u;
          const near = Math.exp(-Math.pow((x - q.x) / (r.w * 0.45), 2));
          const nz = noise1(u * 7 + it.data.gl.seed);
          pts.push(x, r.y + r.h - 2.2 - nz * 1.2);
          wd.push(1.2 + 2.2 * nz * near);
          al.push(0.32 * settle * a * (0.35 + 0.65 * near) * Math.sin(Math.PI * u));
        }
        g.line(pts, wd, K.glow, al, 1, false);
      }
      g.add();
      // светлый отсвет пыли в точке удара (как в 2D)
      g.disc(q.x, q.y, R, K.glow, 0.2 * a, 0);
      if (!env.still && ff > 0.99 && t < 260) {
        // сжатие в точке: вспышка и кольцо вмятины
        const e = t / 260;
        g.disc(q.x, q.y, 5 + 9 * ease(e), K.core, 0.42 * Math.pow(1 - e, 2), 0);
        g.ring(q.x, q.y, 3 + (10 + 2 * P) * ease(e), 0.6 + 1.6 * (1 - e), K.core, 0.55 * Math.pow(1 - e, 1.6), 0.4);
      }
      // крупинки падают и подпрыгивают
      for (const s of specks) {
        const tt = t - s.d;
        if (tt < 0) continue;
        const u = env.still ? 1 : clamp01(tt / 380);
        const hop = env.still ? 0 : Math.abs(Math.sin(Math.PI * clamp01((tt - 380) / 220))) * s.bounce * (tt > 380 && tt < 600 ? 1 : 0);
        const y = s.y + s.dy * ease(u) - hop;
        const tw = 0.75 + 0.25 * noise1(t / 60 + s.tw);
        const sa = clamp01(a * 0.9 * s.w) * tw;
        g.disc(s.x, y, s.s * 2.4, K.glow, 0.18 * sa, 0);
        g.disc(s.x, y, s.s * 0.75, K.core, sa, 0.6);
      }
    },
  },

  quakeRing: {
    /** @param {Item} it */
    init(it) {
      const rnd = it.rand;
      const bits = [];
      for (let i = 0; i < 22; i++) bits.push({ a: rnd() * TAU, o: 0.86 + 0.14 * rnd(), s: 0.6 + 1.1 * rnd(), up: 3 + 7 * rnd(), ring: rnd() < 0.7 ? 0 : 1 });
      it.data.gl = { seed: rnd() * 40, bits };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      if (env.still) return;
      const { K, P, x, y } = it.o;
      const G = it.data.gl;
      const n = env.low ? 40 : 72;
      for (const [ri, st] of [[0, 0], [1, 90]]) {
        const tt = it.t - st;
        if (tt < 0) continue;
        const u = clamp01(tt / (it.life - st));
        const R = 8 + (100 + 30 * P) * ease(u);
        const fade = Math.pow(1 - u, 1.6) * (ri ? 0.55 : 1);
        const z = G.seed + ri * 9;
        const pts = circlePts(x, y, R, n, (a) => (noise1(a * 2.2 + z) - 0.5) * 0.06);
        /** @type {number[]} */
        const wd = [];
        /** @type {number[]} */
        const al = [];
        for (let i = 0; i <= n; i++) {
          const a = (i / n) * TAU;
          const nz = noise1(a * 3.1 + z * 1.7);
          wd.push((9 * (1 - u) + 1.4) * (0.5 + 0.9 * nz));
          al.push(fade * (0.3 + 0.7 * nz));
        }
        g.over();
        if (!env.low) g.line(pts, wd.map((w) => w * 1.8), K.glow, al.map((v) => 0.16 * v), 1, false);
        g.add();
        g.line(pts, wd.map((w) => w * 0.45), K.core, al.map((v) => 0.3 * v), 0.6, false);
        // крупинки взлетают на фронте
        if (env.low) continue;
        for (const b of G.bits) {
          if (b.ring !== ri) continue;
          const rr = R * b.o;
          const hop = Math.sin(Math.PI * clamp01(u * 1.6)) * b.up;
          g.disc(x + Math.cos(b.a) * rr, y + Math.sin(b.a) * rr * 0.98 - hop, b.s, K.core, 0.75 * fade, 0.5);
        }
      }
      // лёгкая муть внутри первой волны
      const u0 = clamp01(it.t / it.life);
      const R0 = 8 + (100 + 30 * P) * ease(u0);
      g.over();
      g.radial(x, y, R0, [
        [0, K.glow, 0],
        [0.7, K.glow, 0.05 * Math.pow(1 - u0, 1.5)],
        [1, K.glow, 0],
      ]);
    },
  },

  dustPuff: {
    /** @param {Item} it */
    init(it) {
      for (const p of it.data.ps) p.seed = it.rand() * 40;
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      if (env.still) return;
      const { K } = it.o;
      const dt = env.dt;
      /** @type {number[][]} */
      const s = [];
      /** @type {number[][]} */
      const s2 = [];
      let x0 = Infinity;
      let y0 = Infinity;
      let x1 = -Infinity;
      let y1 = -Infinity;
      for (const p of it.data.ps) {
        const u = it.t / p.life;
        if (u >= 1) continue;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const dr = Math.exp(-dt / 240);
        p.vx *= dr;
        p.vy *= dr;
        const rr = p.r0 * (1.6 + 2.2 * ease(u));
        const al = 0.42 * Math.pow(1 - u, 1.3) * clamp01(it.t / 60);
        if (env.low || s.length >= MAX_SPOTS) {
          g.over();
          g.disc(p.x, p.y, rr, K.glow, al * 0.8, 0);
          continue;
        }
        s.push([p.x, p.y, rr, al]);
        s2.push([p.seed, 0, 0, 0]);
        x0 = Math.min(x0, p.x - rr * 1.8);
        y0 = Math.min(y0, p.y - rr * 1.8);
        x1 = Math.max(x1, p.x + rr * 1.8);
        y1 = Math.max(y1, p.y + rr * 1.8);
      }
      if (!s.length) return;
      g.over();
      g.mat('dustPuffs', x0, y0, x1 - x0, y1 - y0, { a: [it.t / 1000, 0, 0, 0], k1: K.glow, k2: K.core, s, s2 });
    },
  },
};
