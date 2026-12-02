// @ts-check
// Огонь в WebGL (этап W2, планка Path of Exile 2). Ощущение то же, что в B3:
// жар, край тлеет и светится, искры летят вверх, тело распирает.
//
// Слои:
//   жар на теле (ember) — материал emberEdge: край, ближний к удару,
//     раскалён; от края внутрь лижут короткие языки (шум тянется вверх и
//     бежит), кромка мерцает; первые доли секунды жар белый, потом
//     жёлтый и оранжевый, остывание — угасание (не темнеет); угольки на
//     краю дышат, от некоторых отрывается тлеющая искорка;
//   искры (sparks) — тонкие штрихи по ходу полёта, голова горячая, хвост
//     тает, искры виляют в потоке горячего воздуха и мерцают;
//   у кубика (embers) — тёплый отсвет по столу дышит, угольки, над ними
//     дрожат тонкие струйки горячего воздуха.
// Всё — сложение света.

import { TAU, clamp01, ease, noise1, mix } from './kit.js';

/** @typedef {import('./layer.js').Pen} Pen */
/** @typedef {import('../overlay.js').Item} Item */
/** @typedef {import('../overlay.js').Env} Env */
/** @typedef {[number, number, number]} RGB */

/** Белый жар первых мгновений. @type {RGB} */
const WHITE_HOT = [255, 250, 232];

export const FIRE_MATS = {
  emberEdge: `
// uA = (жар, время с, зерно, слабый); uB = (qx, qy, R, белизна); uC = (точка x, y, радиус отсвета, 0)
vec4 shade(){
  vec2 p = vUV;
  float sd = rrect(p, uBody, uBodyR);
  float d = max(-sd, 0.0);
  float dq = length(p - uB.xy) / max(uB.z, 1.0);
  float near = exp(-dq * dq * 1.6);
  if (near < 0.01 && uC.z <= 0.0) return vec4(0.0);
  // глубоко внутри тела, вдали от отсвета, жара нет — не считать шум
  if (d > 22.0 && (uC.z <= 0.0 || length(p - uC.xy) > uC.z * 1.6)) return vec4(0.0);
  float t = uA.y;
  bool low = uA.w > 0.5;
  // языки: шум тянется вверх и бежит вверх; flick — быстрое мерцание кромки
  float n = low ? 0.55 : fbm3(vec2(p.x * 0.13 + uA.z, p.y * 0.08 + t * 1.6));
  float flick = low ? 0.6 : vnoise(vec2(p.x * 0.22 + uA.z * 2.0, p.y * 0.22 + t * 7.0));
  float reach = 2.0 + 7.0 * n * n * near;
  float band = exp(-d / reach);
  float lip = exp(-pow((d - 1.2) / 1.3, 2.0));
  float A = near * (lip * (0.75 + 0.5 * flick) + band * (0.3 + 0.55 * n));
  float hot = clamp(near * (lip * 0.85 + band * n * 0.45), 0.0, 1.0);
  if (uC.z > 0.0) {
    float w = exp(-pow(length(p - uC.xy) / uC.z, 2.0) * 2.2);
    A += w * (0.2 + 0.14 * n);
    hot += w * 0.25;
  }
  vec3 c = mix(uK1, uK2, clamp(hot, 0.0, 1.0));
  c = mix(c, uK3, clamp(uB.w * lip * near, 0.0, 1.0));
  return vec4(c, A * uA.x);
}`,
};

export const FIRE = {
  ember: {
    /** @param {Item} it */
    init(it) {
      const rnd = it.rand;
      for (const e of it.data.embers) {
        e.ph = rnd() * 40;
        e.lift = rnd() < 0.5 ? { at: 0.15 + 0.5 * rnd(), v: 0.02 + 0.025 * rnd(), dx: (rnd() - 0.5) * 0.02 } : null;
      }
      it.data.gl = { seed: rnd() * 40 };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, f, at, P } = it.o;
      const { q, R, embers, wash } = it.data;
      const b = /** @type {import('../world.js').Body} */ (it.body);
      const r = b.rect;
      const t = it.t;
      const k = t / it.life;
      const ff = Math.min(1, f);
      const heat = Math.pow(1 - k, 1.25) * ff;
      const gr = env.still ? 1 : ease(t / Math.max(1, it.o.grow));
      const white = env.still ? 0 : Math.pow(clamp01(1 - t / 420), 2) * ff;
      const RR = Math.max(4, R * gr);
      const washR = wash ? (34 + 7 * P) * gr : 0;
      // прямоугольник материала: тело, урезанное до зоны жара
      const m = RR * 1.6;
      let x0 = Math.max(r.x - 2, q.x - m);
      let y0 = Math.max(r.y - 2, q.y - m);
      let x1 = Math.min(r.x + r.w + 2, q.x + m);
      let y1 = Math.min(r.y + r.h + 2, q.y + m);
      if (wash) {
        x0 = Math.min(x0, Math.max(r.x - 2, at.x - washR * 1.4));
        y0 = Math.min(y0, Math.max(r.y - 2, at.y - washR * 1.4));
        x1 = Math.max(x1, Math.min(r.x + r.w + 2, at.x + washR * 1.4));
        y1 = Math.max(y1, Math.min(r.y + r.h + 2, at.y + washR * 1.4));
      }
      g.add();
      g.mat('emberEdge', x0, y0, x1 - x0, y1 - y0, {
        a: [heat, env.still ? 0.4 : t / 1000, it.data.gl.seed, env.low ? 1 : 0],
        b: [q.x, q.y, RR, white],
        c: [at.x, at.y, washR, 0],
        k1: K.glow,
        k2: K.core,
        k3: WHITE_HOT,
      });
      // угольки на краю дышат; от некоторых отрывается тлеющая искорка
      for (const e of embers) {
        const kk = k / e.lf;
        if (kk >= 1) continue;
        const br = 0.65 + 0.35 * noise1(t / 90 + e.ph);
        const ea = Math.pow(1 - kk, 1.2) * ff * (env.still ? 1 : clamp01(t / 120)) * br;
        const cc = mix(K.core, K.glow, kk);
        g.disc(e.x, e.y, e.sz * 3, cc, 0.22 * ea, 0);
        g.disc(e.x, e.y, e.sz, cc, ea, 0.5);
        if (env.still || !e.lift || kk < e.lift.at) continue;
        const tt = (kk - e.lift.at) * e.lf * it.life;
        const u = clamp01(tt / 600);
        if (u >= 1) continue;
        const lx = e.x + e.lift.dx * tt + Math.sin(tt / 70 + e.ph) * 1.5;
        const ly = e.y - e.lift.v * tt;
        g.disc(lx, ly, 0.8, cc, 0.9 * (1 - u) * ff, 0.5);
      }
    },
  },

  sparks: {
    /** @param {Item} it */
    init(it) {
      for (const p of it.data.ps) p.ph = it.rand() * 40;
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      if (env.still) return;
      const { K } = it.o;
      const dt = env.dt;
      g.add();
      for (const p of it.data.ps) {
        const age = it.t - p.born;
        if (age < 0 || age > p.life) continue;
        // горячий воздух: искра виляет
        p.vx += Math.sin(age / 85 + p.ph) * 0.00035 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy -= 0.00008 * dt;
        p.vx *= Math.exp(-dt / 600);
        const u = age / p.life;
        const tw = 0.7 + 0.3 * noise1(age / 40 + p.ph);
        const c = mix(WHITE_HOT, mix(K.core, K.glow, u * 1.4), clamp01(u * 3));
        const a = Math.pow(1 - u, 1.1) * tw;
        const L = 14 + 6 * (1 - u);
        const mx = p.x - p.vx * L * 0.5;
        const my = p.y - p.vy * L * 0.5;
        const tx = p.x - p.vx * L;
        const ty = p.y - p.vy * L;
        g.line([tx, ty, mx, my, p.x, p.y], [0.2, 0.9, 1.5], c, [0, 0.55 * a, a], 0.3);
        g.disc(p.x, p.y, 3.2, K.glow, 0.22 * a, 0);
      }
    },
  },

  embers: {
    /** @param {Item} it */
    init(it) {
      const rnd = it.rand;
      for (const e of it.data.es) e.ph = rnd() * 40;
      const wisps = [];
      for (let i = 0; i < 3; i++) wisps.push({ dx: (rnd() - 0.5) * 1.4, ph: rnd() * TAU, h: 0.9 + 0.6 * rnd() });
      it.data.gl = { wisps };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K } = it.o;
      const { c, es, r } = it.data;
      const t = it.t;
      const k = t / it.life;
      const br = env.still ? 1 : 0.8 + 0.2 * noise1(t / 120);
      g.add();
      g.disc(c.x, c.y + r * 0.2, r * 1.8, K.glow, 0.2 * Math.pow(1 - k, 1.5) * br, 0, r * 1.25);
      for (const e of es) {
        const kk = k / e.lf;
        if (kk >= 1) continue;
        const tw = env.still ? 1 : 0.65 + 0.35 * noise1(t / 80 + e.ph);
        const ea = Math.pow(1 - kk, 1.2) * tw;
        const cc = mix(K.core, K.glow, kk);
        g.disc(e.x, e.y, e.sz * 3, cc, 0.25 * ea, 0);
        g.disc(e.x, e.y, e.sz, cc, ea, 0.5);
      }
      if (env.still || env.low) return;
      // струйки горячего воздуха дрожат над кубиком
      const wa = 0.16 * Math.pow(1 - k, 1.6) * clamp01(t / 200);
      for (const w of it.data.gl.wisps) {
        /** @type {number[]} */
        const pts = [];
        /** @type {number[]} */
        const al = [];
        const n = 8;
        for (let i = 0; i <= n; i++) {
          const u = i / n;
          const y = c.y - r * 0.6 - u * r * 1.6 * w.h;
          const x = c.x + w.dx * r + Math.sin(u * 5 + t / 140 + w.ph) * (1.5 + 3 * u);
          pts.push(x, y);
          al.push(wa * Math.sin(Math.PI * u));
        }
        g.line(pts, 1.2, K.core, al, 0.8, false);
      }
    },
  },
};
