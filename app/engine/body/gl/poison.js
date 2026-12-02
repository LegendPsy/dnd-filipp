// @ts-check
// Яд в WebGL (этап W2, планка Path of Exile 2). Ощущение то же, что в B3:
// зелёная плёнка по краю, пузырьки, тело мутит и покачивает.
//
// Слои:
//   плёнка на теле (film) — материал poisonFilm: вязкая маслянистая плёнка
//     наползает от точки вдоль края тела; толщина неровная и медленно
//     течёт, внутри плывут разводы, по внутренней кромке светлый мениск;
//     пузырьки поднимаются от низа, у каждого блик и тонкая стенка, на
//     верху лопаются брызгами; над плёнкой еле видная ядовитая дымка;
//   у кубика (bubbles) — пузырьки от основания с бликом, лопаются
//     брызгами, у основания светлая зеленоватая муть.
// Плёнка — обычное наложение, блики и мениск — сложение света.

import { TAU, clamp01, ease } from './kit.js';

/** @typedef {import('./layer.js').Pen} Pen */
/** @typedef {import('../overlay.js').Item} Item */
/** @typedef {import('../overlay.js').Env} Env */
/** @typedef {[number, number, number]} RGB */

/** @type {RGB} */
const WHITE = [255, 255, 255];

export const POISON_MATS = {
  poisonFilm: `
// uA = (прозрачность, радиус роста, время с, зерно); uB = (qx, qy, слабый, толщина)
vec4 shade(){
  vec2 p = vUV;
  float sd = rrect(p, uBody, uBodyR);
  float d = max(-sd, 0.0);
  float R = max(uA.y, 1.0);
  float z = uA.w;
  float t = uA.z;
  bool low = uB.z > 0.5;
  // глубже самой толстой плёнки — пусто, не считать шум
  if (d > uB.w * 1.5 + 3.0) return vec4(0.0);
  float L = length(p - uB.xy);
  float reach = smoothstep(R, R * 0.55, L + (fbm3(p * 0.05 + z) - 0.5) * R * 0.4);
  if (reach <= 0.0) return vec4(0.0);
  float n = low ? 0.5 : fbm3(p * 0.08 + vec2(t * 0.25, -t * 0.18) + z);
  float th = uB.w * (0.45 + 1.0 * n);
  float inside = smoothstep(th + 1.2, th - 1.2, d);
  float men = exp(-pow((d - th) / 1.1, 2.0));
  float rim = exp(-pow((d - 0.8) / 0.9, 2.0));
  float swirl = low ? 0.5 : fbm3(p * 0.18 + vec2(-t * 0.45, t * 0.35) + z * 1.7);
  float A = reach * (inside * (0.14 + 0.3 * swirl * swirl) + men * 0.5 + rim * 0.35);
  float hot = clamp(men * 0.8 + rim * 0.5 + swirl * inside * 0.35, 0.0, 1.0);
  return vec4(mix(uK1, uK2, hot), A * uA.x);
}`,
};

/**
 * Пузырёк: стенка, блик, лёгкая заливка; в конце лопается брызгами.
 * @param {Pen} g @param {number} x @param {number} y @param {number} rad @param {number} tt @param {number} dur
 * @param {number} ph @param {RGB} glow @param {RGB} core @param {number} a
 */
function bubble(g, x, y, rad, tt, dur, ph, glow, core, a) {
  if (tt <= dur) {
    const sw = 1 + 0.08 * Math.sin(tt / 60 + ph);
    g.disc(x, y, rad * sw, glow, 0.12 * a, 0.7);
    g.ring(x, y, rad * sw, 0.8, core, 0.75 * a, 0.3);
    g.disc(x - rad * 0.38, y - rad * 0.38, Math.max(0.45, rad * 0.28), WHITE, 0.9 * a, 0.5);
    return;
  }
  const pp = (tt - dur) / 160;
  g.ring(x, y, rad * (1 + 1.1 * ease(pp)), 0.7, core, 0.7 * a * (1 - pp), 0.4);
  for (let i = 0; i < 4; i++) {
    const ang = ph + (i / 4) * TAU - Math.PI / 2;
    const d = rad + 4 * ease(pp);
    g.disc(x + Math.cos(ang) * d, y + Math.sin(ang) * d + 3 * pp * pp, 0.55, core, 0.9 * a * (1 - pp), 0.5);
  }
}

export const POISON = {
  film: {
    /** @param {Item} it */
    init(it) {
      const rnd = it.rand;
      const mist = [];
      for (let i = 0; i < 4; i++) mist.push({ u: rnd(), st: rnd() * 600, v: 0.012 + 0.01 * rnd(), s: 4 + 4 * rnd(), ph: rnd() * TAU });
      it.data.gl = { seed: rnd() * 40, mist };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, f } = it.o;
      const { q, R, bubbles } = it.data;
      const b = /** @type {import('../world.js').Body} */ (it.body);
      const r = b.rect;
      const t = it.t;
      const k = t / it.life;
      const gr = env.still ? 1 : ease(t / Math.max(1, it.o.grow));
      let a = k < 0.5 ? 1 : Math.pow(1 - (k - 0.5) / 0.5, 1.3);
      a *= Math.min(1, f);
      const RR = Math.max(3, R * gr);
      const x0 = Math.max(r.x - 1, q.x - RR * 1.25);
      const y0 = Math.max(r.y - 1, q.y - RR * 1.25);
      const x1 = Math.min(r.x + r.w + 1, q.x + RR * 1.25);
      const y1 = Math.min(r.y + r.h + 1, q.y + RR * 1.25);
      g.over();
      g.mat('poisonFilm', x0, y0, x1 - x0, y1 - y0, {
        a: [a, RR, env.still ? 0 : t / 1000, it.data.gl.seed],
        b: [q.x, q.y, env.low ? 1 : 0, 8.5],
        k1: K.glow,
        k2: K.core,
      });
      if (env.still) return;
      g.add();
      // ядовитая дымка поднимается от низа
      if (!env.low) {
        for (const m of it.data.gl.mist) {
          const tt = t - m.st;
          if (tt < 0) continue;
          const u = clamp01(tt / 1400);
          if (u >= 1) continue;
          const mx = r.x + 8 + (r.w - 16) * m.u + Math.sin(tt / 300 + m.ph) * 3;
          const my = r.y + r.h - 6 - m.v * tt;
          g.disc(mx, my, m.s * (1 + u), K.glow, 0.08 * a * Math.sin(Math.PI * u), 0);
        }
      }
      for (const bb of bubbles) {
        const tt = t - bb.st;
        if (tt < 0 || tt > bb.dur + 160) continue;
        const u = clamp01(tt / bb.dur);
        const y = bb.y - bb.rise * ease(u);
        const x = bb.x + Math.sin(tt / 90 + bb.ph) * 1.2;
        bubble(g, x, y, bb.rad, tt, bb.dur, bb.ph, K.glow, K.core, a);
      }
    },
  },

  bubbles: {
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      if (env.still) return;
      const { K, die } = it.o;
      const c = { x: die.x + die.offX, y: die.y + die.offY + die.r * 0.45 };
      const k = it.t / it.life;
      g.over();
      g.disc(c.x, c.y, die.r * 1.1, K.glow, 0.1 * Math.sin(Math.PI * clamp01(k * 1.3)), 0, die.r * 0.45);
      g.add();
      for (const bb of it.data.bs) {
        const tt = it.t - bb.st;
        if (tt < 0 || tt > bb.dur + 160) continue;
        const u = clamp01(tt / bb.dur);
        const x = c.x + bb.dx + Math.sin(tt / 90 + bb.ph) * 1.2;
        const y = c.y - bb.rise * ease(u);
        bubble(g, x, y, bb.rad, tt, bb.dur, bb.ph, K.glow, K.core, 1);
      }
    },
  },
};
