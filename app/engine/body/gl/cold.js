// @ts-check
// Холод в WebGL (этап W2, планка Path of Exile 2). Ощущение то же, что в B3:
// иней ползёт от точки, лёд сковывает тело, потом хруст.
//
// Слои:
//   иней на теле (frost) — материал frostFilm: ледяная корка из
//     кристаллов (ячейки-грани ловят свет), перистый узор, у краёв тела
//     иней гуще, по фронту роста — светлая кромка; поверх — веточки инея
//     пером (те же места, что в 2D) и мерцающие блёстки; хруст — вспышка и
//     трещины бегут от точки; таяние — корка растворяется кусками;
//   осколки (shards) — светлые треугольники льда с бликом на грани,
//     который вспыхивает, когда осколок поворачивается к свету;
//   у кубика (frostBurst) — ледяные иглы-ромбы вырастают по столу, на
//     концах блёстки, у основания светлая изморозь.
// Корка — обычное наложение (лёд), блики и жилки — сложение света.

import { clamp01, ease, noise1 } from './kit.js';

/** @typedef {import('./layer.js').Pen} Pen */
/** @typedef {import('../overlay.js').Item} Item */
/** @typedef {import('../overlay.js').Env} Env */
/** @typedef {[number, number, number]} RGB */

/** @type {RGB} */
const WHITE = [255, 255, 255];
/** Светлая изморозь. @type {RGB} */
const RIME = [226, 242, 255];

export const COLD_MATS = {
  frostFilm: `
// uA = (прозрачность, радиус роста, время с, зерно); uB = (qx, qy, слабый, таяние)
vec4 shade(){
  vec2 p = vUV;
  float R = max(uA.y, 1.0);
  float L = length(p - uB.xy);
  float z = uA.w;
  bool low = uB.z > 0.5;
  if (L > R * 1.2) return vec4(0.0);
  float n = fbm3(p * 0.06 + z);
  float edge = R * (0.72 + 0.45 * n);
  float m = smoothstep(edge, edge * 0.5, L);
  float sd = rrect(p, uBody, uBodyR);
  float border = exp(sd / 7.0);
  float front = exp(-pow((L - edge * 0.86) / 1.3, 2.0)) * smoothstep(0.0, 4.0, R) * (1.0 - uB.w) * (0.25 + 0.75 * border);
  float facet = 0.0;
  float feather = 0.5;
  float glint = 0.0;
  if (!low) {
    vec3 c = cells(p / 5.5 + z, 0.0);
    facet = 1.0 - smoothstep(0.0, 0.1, c.y - c.x);
    // грань кристалла ловит свет — светлее и темнее по своему числу (но всё светлое)
    glint = pow(c.z, 6.0) * smoothstep(0.35, 0.0, c.x) * 0.5;
    feather = fbm3(vec2(p.x * 0.3 + p.y * 0.12, p.y * 0.3 - p.x * 0.12) + z * 2.0);
  }
  // корка гуще у краёв тела, в середине только тонкая сетка кристаллов
  float A = m * (0.03 + border * (0.2 + 0.25 * feather * feather) + facet * (0.045 + 0.2 * border) + glint) + front * 0.3;
  // таяние: корка уходит кусками по шуму, от тонких мест к толстым
  float dz = n * 0.8 + border * 0.25 + 0.05 - uB.w * 1.15;
  A *= smoothstep(0.0, 0.07, dz);
  float hot = clamp(facet * 0.6 + border * 0.25 + front + glint * 2.0, 0.0, 1.0);
  return vec4(mix(uK1, uK2, hot), A * uA.x);
}`,
};

export const COLD = {
  frost: {
    /** @param {Item} it */
    init(it) {
      const rnd = it.rand;
      const { segs } = it.data;
      // блёстки — на концах веточек
      const glints = [];
      for (let i = 0; i < segs.length && glints.length < 9; i++) {
        if (rnd() < 0.2) glints.push({ x: segs[i].x2, y: segs[i].y2, b: segs[i].b, ph: rnd() * 40, l: 2 + 2.5 * rnd() });
      }
      it.data.gl = { seed: rnd() * 40, glints };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, f } = it.o;
      const { segs, q, R, cracks, crackT } = it.data;
      const b = /** @type {import('../world.js').Body} */ (it.body);
      const r = b.rect;
      const t = it.t;
      const gr = env.still ? 1 : clamp01(t / Math.max(1, it.o.grow));
      const hold = crackT + 160;
      const melt = t < hold ? 0 : clamp01((t - hold) / Math.max(1, it.life - hold));
      const a = Math.min(1, f * 1.2) * (1 - Math.pow(melt, 3));
      // корка
      const RR = R * ease(gr) + 2;
      const x0 = Math.max(r.x - 1, q.x - RR * 1.2);
      const y0 = Math.max(r.y - 1, q.y - RR * 1.2);
      const x1 = Math.min(r.x + r.w + 1, q.x + RR * 1.2);
      const y1 = Math.min(r.y + r.h + 1, q.y + RR * 1.2);
      g.over();
      g.mat('frostFilm', x0, y0, x1 - x0, y1 - y0, {
        a: [a, RR, env.still ? 0 : t / 1000, it.data.gl.seed],
        b: [q.x, q.y, env.low ? 1 : 0, melt],
        k1: K.glow,
        k2: RIME,
      });
      g.add();
      // веточки инея: светлая жилка и свечение
      const la = a * (1 - melt * 0.6);
      for (const s of segs) {
        if (s.b > gr) continue;
        const u = clamp01((gr - s.b) / 0.08);
        const ex = s.x1 + (s.x2 - s.x1) * u;
        const ey = s.y1 + (s.y2 - s.y1) * u;
        const w = 0.95 * (1 - s.b * 0.5);
        if (!env.low) g.line([s.x1, s.y1, ex, ey], 3.4 * w, K.glow, 0.2 * la, 1);
        g.line([s.x1, s.y1, ex, ey], [w, w * 0.45], K.core, [0.92 * la, 0.6 * la], 0.2);
      }
      // блёстки мерцают
      if (!env.still) {
        for (const gl of it.data.gl.glints) {
          if (gl.b > gr) continue;
          const tw = Math.pow(noise1(t / 70 + gl.ph), 4);
          const ga = la * tw;
          if (ga < 0.03) continue;
          const l = gl.l * (0.6 + 0.8 * tw);
          g.line([gl.x - l, gl.y, gl.x, gl.y, gl.x + l, gl.y], [0.1, 0.8, 0.1], WHITE, [0, ga, 0], 0.3);
          g.line([gl.x, gl.y - l, gl.x, gl.y, gl.x, gl.y + l], [0.1, 0.8, 0.1], WHITE, [0, ga, 0], 0.3);
        }
      }
      // хруст: вспышка и трещины бегут от точки
      if (t >= crackT) {
        const e = env.still ? 1 : clamp01((t - crackT) / 70);
        const o = cracks[0][0];
        if (!env.still && t < crackT + 160) {
          const v = (t - crackT) / 160;
          g.disc(o.x, o.y, 6 + 10 * v, WHITE, 0.55 * Math.pow(1 - v, 2), 0);
        }
        for (const c of cracks) {
          const n = c.length - 1;
          const upto = n * e;
          /** @type {number[]} */
          const pts = [];
          for (let i = 0; i <= Math.ceil(upto); i++) {
            const j = Math.min(i, n);
            if (i > upto) {
              const fr = upto - Math.floor(upto);
              const p0 = c[j - 1];
              const p1 = c[j];
              pts.push(p0.x + (p1.x - p0.x) * fr, p0.y + (p1.y - p0.y) * fr);
            } else pts.push(c[j].x, c[j].y);
          }
          if (pts.length < 4) continue;
          g.line(pts, 3.6, K.glow, 0.3 * a, 1);
          g.line(pts, 1.2, WHITE, 0.95 * a, 0.2);
        }
      }
    },
  },

  shards: {
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      if (env.still) return;
      const { K } = it.o;
      const dt = env.dt;
      g.add();
      for (const p of it.data.ps) {
        if (it.t > p.life) continue;
        p.vy += 0.0009 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        const a = Math.pow(1 - it.t / p.life, 1.2);
        const cs = Math.cos(p.rot);
        const sn = Math.sin(p.rot);
        const V = [
          [0, -p.s],
          [p.s * 0.6, p.s * 0.7],
          [-p.s * 0.5, p.s * 0.4],
        ].map(([x, y]) => [p.x + x * cs - y * sn, p.y + x * sn + y * cs]);
        const cx = (V[0][0] + V[1][0] + V[2][0]) / 3;
        const cy = (V[0][1] + V[1][1] + V[2][1]) / 3;
        g.fan(cx, cy, [V[0][0], V[0][1], V[1][0], V[1][1], V[2][0], V[2][1]], (u) => [u ? K.glow : K.core, (u ? 0.45 : 0.9) * a]);
        g.line([V[0][0], V[0][1], V[1][0], V[1][1], V[2][0], V[2][1], V[0][0], V[0][1]], 0.6, K.core, 0.6 * a, 0.4, false);
        // блик на грани, когда осколок повернулся к свету
        const flash = Math.pow(Math.max(0, Math.cos(p.rot * 2)), 6);
        if (flash > 0.05) g.line([V[0][0], V[0][1], V[1][0], V[1][1]], 1, WHITE, flash * a, 0.3);
        g.disc(cx, cy, p.s * 1.8, K.glow, 0.12 * a, 0);
      }
    },
  },

  frostBurst: {
    /** @param {Item} it */
    init(it) {
      const rnd = it.rand;
      for (const ray of it.data.rays) {
        ray.w = 1.6 + 1.4 * rnd();
        ray.ph = rnd() * 40;
        ray.tw = (rnd() < 0.5 ? -1 : 1) * (0.6 + 0.4 * rnd());
      }
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K } = it.o;
      const { c, rays, r } = it.data;
      const t = it.t;
      const gr = env.still ? 1 : ease(t / 220);
      const a = t < 300 ? 1 : Math.pow(clamp01(1 - (t - 300) / (it.life - 300)), 1.2);
      // изморозь у основания
      g.over();
      g.radial(c.x, c.y, r * (1 + 0.9 * gr), [
        [0.5, RIME, 0],
        [0.62, RIME, 0.16 * a],
        [1, RIME, 0],
      ]);
      g.add();
      for (const ray of rays) {
        const r1 = r * 0.9;
        const len = r * ray.l * gr;
        if (len < 1) continue;
        const ca = Math.cos(ray.a);
        const sa = Math.sin(ray.a);
        const bx = c.x + ca * r1;
        const by = c.y + sa * r1;
        const tx = c.x + ca * (r1 + len);
        const ty = c.y + sa * (r1 + len);
        const mx = c.x + ca * (r1 + len * 0.35);
        const my = c.y + sa * (r1 + len * 0.35);
        const w = ray.w * (0.6 + 0.4 * gr);
        // игла-ромб: светлая середина, грани прозрачнее
        g.fan(mx, my, [bx, by, mx - sa * w, my + ca * w, tx, ty, mx + sa * w, my - ca * w], (u) => [u ? K.glow : K.core, (u ? 0.35 : 0.85) * a]);
        g.line([bx, by, tx, ty], [0.9, 0.3], K.core, [0.9 * a, 0.5 * a], 0.3);
        // веточки на игле
        if (len > 6) {
          for (const sg of [-1, 1]) {
            const u = 0.55;
            const px = c.x + ca * (r1 + len * u);
            const py = c.y + sa * (r1 + len * u);
            const ang = ray.a + sg * 0.8;
            const l2 = len * 0.28;
            g.line([px, py, px + Math.cos(ang) * l2, py + Math.sin(ang) * l2], [0.7, 0.2], K.core, [0.7 * a, 0], 0.3);
          }
        }
        // блёстка на конце
        if (!env.still && gr > 0.9) {
          const tw = Math.pow(noise1(t / 70 + ray.ph), 4);
          const l = 3.5 * tw;
          if (l > 0.5) {
            g.line([tx - l, ty, tx, ty, tx + l, ty], [0.1, 0.8, 0.1], WHITE, [0, a * tw, 0], 0.3);
            g.line([tx, ty - l, tx, ty, tx, ty + l], [0.1, 0.8, 0.1], WHITE, [0, a * tw, 0], 0.3);
          }
        }
      }
    },
  },
};
