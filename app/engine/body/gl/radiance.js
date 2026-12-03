// @ts-check
// Излучение в WebGL (этап W1, планка Path of Exile 2). Перерисовано заново,
// ощущение то же, что одобрил Алексей: свет бьёт изнутри тела, мягкие лучи
// и крестовой блик наружу, по лучам летят искорки.
//
// Слои:
//   покрытие (radCoat) — тело светится изнутри: мягкое сияние от середины,
//     края тела горят тонкой линией, внутри плывут светлые блики, как свет
//     сквозь воду;
//   лучи (radRays) — плотное белое сердце, мягкие лучи из таблицы (те же
//     углы и задержки, что в 2D), между ними десятки тонких нитей света,
//     длинный тонкий горизонтальный блик и короткий вертикальный, волна
//     света от сердца в первые доли секунды;
//   искры (перо) — четырёхлучевые блёстки летят по лучам и мерцают, мелкая
//     светлая пыль расходится медленнее.
// Свет складывается, всё светлое.

import { TILT } from '../dice/draw.js';
import { TAU, MAX_SPOTS, clamp01, ease, noise1 } from './kit.js';

/** @typedef {import('./layer.js').Pen} Pen */
/** @typedef {import('../overlay.js').Item} Item */
/** @typedef {import('../overlay.js').Env} Env */

export const RAD_MATS = {
  radCoat: `
// uA = (прозрачность, время с, зерно, слабый); тело — uBody, uBodyR (обрезка)
vec4 shade(){
  vec2 p = vUV;
  float a = uA.x;
  float t = uA.y;
  vec2 c = uBody.xy + uBody.zw * 0.5;
  float sd = rrect(p, uBody, uBodyR);
  float Rr = max(uBody.z, uBody.w) * 0.8;
  float r = length(p - c) / Rr;
  float glow = exp(-r * r * 2.4);
  float edge = exp(-pow((sd + 1.0) / 0.9, 2.0)) * 0.85 + (sd < 0.0 ? exp(sd / 6.0) * 0.2 : 0.0);
  // свет дышит изнутри: мягкие разводы плывут от середины наружу
  float sh = uA.w > 0.5 ? 0.0 : (fbm3((p - c) * 0.045 - normalize(p - c + 1e-3) * t * 1.6 + uA.z) - 0.5) * 0.3 * glow;
  float A = 0.6 * glow + edge + sh;
  float hot = clamp(glow + edge * 0.6, 0.0, 1.0);
  return vec4(mix(uK1, uK2, hot), A * a);
}`,
  radRays: `
// uA = (прозрачность, время с, поворот, r0); uB = (cx, cy, L, длина блика)
// uC = (зерно, слабый, рост, радиус волны); uD.x = яркость волны
// uS[i] = (угол, толщина, доля длины, рост 0..1)
vec4 shade(){
  vec2 p = vUV - uB.xy;
  float a = uA.x;
  float spin = uA.z;
  float r0 = uA.w;
  float L = uB.z;
  float r = length(p);
  float th = atan(p.y, p.x);
  float A = 0.0;
  float hot = 0.0;
  for (int i = 0; i < ${MAX_SPOTS}; i++) {
    if (i >= uSN) break;
    vec4 s = uS[i];
    if (s.w <= 0.0) continue;
    float da = abs(mod(th - s.x - spin + 3.14159265, TAU) - 3.14159265);
    float len = L * s.z * (0.35 + 0.65 * s.w);
    float along = (r - r0) / max(len - r0, 1.0);
    if (along > 1.0 || da > 1.4) continue;
    float dist = da * r;
    float core = exp(-pow(dist / (s.y * 0.55 + 0.3), 2.0));
    float soft = exp(-pow(dist / (s.y * 2.6 + 1.5), 2.0)) * 0.32;
    float fall = smoothstep(-0.25, 0.12, along) * pow(1.0 - clamp(along, 0.0, 1.0), 1.4);
    A += (core * 0.9 + soft) * fall;
    hot += core * fall * (1.0 - clamp(along, 0.0, 1.0));
  }
  if (uC.y < 0.5) {
    vec2 dir = vec2(cos(th - spin * 1.6), sin(th - spin * 1.6));
    float f1 = pow(vnoise(dir * 15.0 + uC.x), 7.0);
    float f2 = pow(vnoise(dir * 6.0 + uC.x * 1.7 + 4.0), 4.0);
    float reach = L * (0.55 + 0.45 * uC.z);
    float rf = smoothstep(r0 * 0.4, r0 * 1.6, r) * exp(-r / (reach * 0.42));
    A += (f1 * 1.2 + f2 * 0.45) * rf;
    hot += f1 * rf * 0.5;
  }
  float bloom = exp(-pow(r / (r0 * 0.6 + 3.0), 2.0)) * 0.85 + exp(-r / (r0 * 1.3 + 6.0)) * 0.2;
  float fl = uB.w;
  float fh = exp(-abs(p.y) / 0.75) * pow(clamp(1.0 - abs(p.x) / fl, 0.0, 1.0), 2.2);
  float fv = exp(-abs(p.x) / 0.75) * pow(clamp(1.0 - abs(p.y) / (fl * 0.45), 0.0, 1.0), 2.2);
  float glowH = exp(-abs(p.y) / 4.0) * pow(clamp(1.0 - abs(p.x) / (fl * 0.8), 0.0, 1.0), 3.0) * 0.18;
  float ring = uC.w > 0.0 ? (exp(-pow((r - uC.w) / 2.2, 2.0)) * 0.5 + exp(-pow((r - uC.w) / 7.0, 2.0)) * 0.2) * uD.x : 0.0;
  A += bloom + fh * 0.95 + fv * 0.6 + glowH + ring;
  hot += bloom + fh + fv * 0.7 + ring;
  return vec4(mix(uK1, uK2, clamp(hot, 0.0, 1.0)), A * a);
}`,
};

/** Где кубик на холсте (середина картинки кубика), как dieAt в paint.js. @param {any} d */
const dieAt = (d) => ({ x: d.x + d.offX, y: d.y + d.offY - Math.max(0, d.z - d.zRest) * TILT });

export const RADIANCE = {
  radiance: {
    /** @param {Item} it */
    init(it) {
      it.data.seed = it.rand() * 40;
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, f } = it.o;
      const b = /** @type {import('../world.js').Body} */ (it.body);
      const r = b.rect;
      const k = it.t / it.life;
      const rise = env.still ? 1 : clamp01(it.t / Math.max(1, it.o.grow));
      const a = rise * Math.pow(1 - k, 1.5) * Math.min(1, f);
      g.add();
      g.mat('radCoat', r.x - 2, r.y - 2, r.w + 4, r.h + 4, { a: [a, env.still ? 0 : it.t / 1000, it.data.seed, env.low ? 1 : 0], k1: K.glow, k2: K.core });
    },
  },

  rays: {
    /** @param {Item} it @param {Env} env */
    init(it, env) {
      const rnd = it.rand;
      const dust = [];
      const n = env.low ? 6 : 14;
      for (let i = 0; i < n; i++) dust.push({ a: rnd() * TAU, v: 0.25 + 0.45 * rnd(), st: rnd() * 220, s: 0.5 + 0.6 * rnd(), ph: rnd() * 50 });
      it.data.gl = { dust, seed: rnd() * 40 };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, f, P, die } = it.o;
      const k = it.t / it.life;
      const rise = env.still ? 1 : clamp01(it.t / 90);
      const a = rise * Math.pow(1 - k, 1.5) * Math.min(1, f ?? 1);
      let c;
      let r0;
      let L;
      if (die) {
        c = dieAt(die);
        r0 = die.r * 0.55;
        L = die.r * 2.8;
      } else if (it.o.src === 'dice' && it.o.x != null) {
        // удар кубика: вспышка ровно в точке касания (слово Алексея 2026-12-03),
        // размером с кубик, а не с середины карточки
        c = { x: it.o.x, y: it.o.y };
        r0 = 9;
        L = 52 + 6 * P;
      } else {
        const r = /** @type {import('../world.js').Rect} */ (it.body?.rect);
        c = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
        r0 = Math.min(r.w, r.h) * 0.18;
        L = Math.max(r.w, r.h) * 0.8 + 14 + 6 * P;
      }
      const spin = env.still ? 0 : it.data.twist * ease(k);
      const fl = (die ? die.r * 2.2 : L * 0.75) * (env.still ? 1 : 0.5 + 0.5 * ease(it.t / 160));
      const s = it.data.rs.slice(0, MAX_SPOTS).map((/** @type {any} */ ray) => {
        const tt = it.t - ray.d;
        const grow = env.still ? 1 : tt < 0 ? 0 : ease(tt / 220);
        return [ray.a, ray.w, ray.l, grow];
      });
      const u = it.t / 300;
      const ringR = env.still || u >= 1 ? 0 : r0 + L * 0.75 * ease(u);
      const ext = Math.max(L * 1.1, fl) + 12;
      g.add();
      g.mat('radRays', c.x - ext, c.y - ext, ext * 2, ext * 2, {
        a: [a, it.t / 1000, spin, r0],
        b: [c.x, c.y, L, fl],
        c: [it.data.gl.seed, env.low ? 1 : 0, env.still ? 1 : ease(it.t / 260), ringR],
        d: [0.6 * Math.pow(1 - clamp01(u), 2) / Math.max(0.05, a), 0, 0, 0],
        k1: K.glow,
        k2: K.core,
        s,
      });
      if (env.still) return;
      // блёстки по лучам: четыре луча, мерцают
      let i = 0;
      for (const m of it.data.motes) {
        i++;
        const tt = it.t - m.st;
        if (tt < 0) continue;
        const uu = clamp01(tt / (it.life - m.st));
        const rr = r0 + L * m.v * ease(uu);
        const x = c.x + Math.cos(m.a + spin) * rr;
        const y = c.y + Math.sin(m.a + spin) * rr;
        const tw = 0.55 + 0.45 * noise1(it.t / 45 + i * 3.7);
        const ma = a * (1 - uu) * tw;
        const l = (2.2 + 2.6 * m.s) * (0.8 + 0.4 * tw);
        g.disc(x, y, l * 0.9, K.glow, 0.35 * ma, 0);
        g.line([x - l, y, x, y], 0.7, K.core, [0, 0.95 * ma], 0.4, false);
        g.line([x, y, x + l, y], 0.7, K.core, [0.95 * ma, 0], 0.4, false);
        g.line([x, y - l * 0.7, x, y], 0.6, K.core, [0, 0.8 * ma], 0.4, false);
        g.line([x, y, x, y + l * 0.7], 0.6, K.core, [0.8 * ma, 0], 0.4, false);
        g.disc(x, y, 0.9, K.core, ma, 0.5);
      }
      // светлая пыль расходится медленнее
      for (const d of it.data.gl.dust) {
        const tt = it.t - d.st;
        if (tt < 0) continue;
        const uu = clamp01(tt / (it.life - d.st));
        const rr = r0 * 0.8 + L * d.v * ease(uu);
        const tw = 0.5 + 0.5 * noise1(it.t / 70 + d.ph);
        g.disc(c.x + Math.cos(d.a + spin * 0.5) * rr, c.y + Math.sin(d.a + spin * 0.5) * rr - 4 * uu, d.s, K.core, a * (1 - uu) * tw * 0.8, 0.3);
      }
    },
  },
};
