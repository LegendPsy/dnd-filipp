// @ts-check
// Некротическая энергия в WebGL (этап W1, планка Path of Exile 2).
// Перерисована заново по тому, что Алексей выбрал (референсы: призрачный
// мятный цвет, светящиеся струи стекают и ветвятся): в точке удара
// прорываются трещины, по ним вниз стекают мятные струи, ветвятся, у низа
// растекаются. Светятся только сами струи (вокруг не светлеет, без ореола,
// без огоньков и искр — правки Алексея), одна отдача.
//
// Что нового в WebGL:
//   — струя живая: толщина колышется, как жидкость; по ней вниз бегут
//     светлые сгустки (энергия течёт);
//   — на конце бегущей струи капля-головка тянется по ходу;
//   — тело бледнеет пеленой с рваным, дымным краем (шум), а не ровным кругом;
//   — угасание: энергия уходит вниз по струям (сверху гаснет первым).
// Наложение обычное, не сложение света.

import { MAX_SPOTS, clamp01, ease, smooth } from './kit.js';

/** @typedef {import('./layer.js').Pen} Pen */
/** @typedef {import('../overlay.js').Item} Item */
/** @typedef {import('../overlay.js').Env} Env */
/** @typedef {[number, number, number]} RGB */

void MAX_SPOTS;

export const NECRO_MATS = {
  necroVeil: `
// uA = (прозрачность, радиус сейчас, время с, зерно); uB = (cx, cy, слабый, 0)
vec4 shade(){
  vec2 p = vUV;
  vec2 d = p - uB.xy;
  float R = max(uA.y, 1.0);
  float L = length(d) / R;
  if (uB.z > 0.5) return vec4(mix(uK2, uK1, clamp(1.0 - L, 0.0, 1.0)), smoothstep(1.0, 0.25, L) * 0.28 * uA.x);
  // внутри ровная бледность (как раньше), шум только на краю: край дымный, рваный
  float n = fbm3(p * 0.05 + vec2(uA.w, uA.w * 0.6 - uA.z * 0.25));
  float m = smoothstep(1.0, 0.3, L + (n - 0.5) * 0.55 * smoothstep(0.2, 0.9, L));
  float A = m * 0.3 * uA.x;
  return vec4(mix(uK2, uK1, clamp(1.0 - L, 0.0, 1.0)), A);
}`,
};

/** Пелена: светло-серая. @type {RGB} */
const VEIL_IN = [236, 240, 238];
/** @type {RGB} */
const VEIL_OUT = [214, 224, 220];

/**
 * Отрезки струй (из 2D-начала) — в ломаные с толщиной и путём по точкам.
 * @param {{x1: number, y1: number, x2: number, y2: number, s: number, w: number}[]} segs
 */
function chain(segs) {
  /** @type {{x: number[], y: number[], s: number[], w: number[]}[]} */
  const lines = [];
  /** @type {Map<string, number>} */
  const open = new Map();
  const key = (/** @type {number} */ x, /** @type {number} */ y) => `${x.toFixed(2)},${y.toFixed(2)}`;
  for (const sg of segs) {
    const len = Math.hypot(sg.x2 - sg.x1, sg.y2 - sg.y1);
    const k0 = key(sg.x1, sg.y1);
    const at = open.get(k0);
    if (at !== undefined) {
      const L = lines[at];
      L.x.push(sg.x2);
      L.y.push(sg.y2);
      L.s.push(sg.s + len);
      L.w.push(sg.w);
      L.w[L.w.length - 2] = (L.w[L.w.length - 2] + sg.w) / 2;
      open.delete(k0);
      open.set(key(sg.x2, sg.y2), at);
    } else {
      lines.push({ x: [sg.x1, sg.x2], y: [sg.y1, sg.y2], s: [sg.s, sg.s + len], w: [sg.w, sg.w] });
      open.set(key(sg.x2, sg.y2), lines.length - 1);
    }
  }
  return lines;
}

export const NECRO = {
  wither: {
    /** @param {Item} it */
    init(it) {
      const { segs, c } = it.data;
      // трещины прорыва идут первыми, струи начинаются в точке удара с пути 4
      let first = segs.findIndex((/** @type {any} */ s) => s.s === 4 && s.x1 === c.x && s.y1 === c.y);
      if (first < 0) first = segs.length;
      const cracks = chain(segs.slice(0, first));
      const streams = chain(segs.slice(first));
      let maxS = 1;
      for (const L of streams) maxS = Math.max(maxS, L.s[L.s.length - 1]);
      it.data.gl = { cracks, streams, maxS, seed: it.rand() * 40, ph: it.rand() * 10 };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, f } = it.o;
      const { c, R } = it.data;
      const G = it.data.gl;
      const t = it.t;
      const k = t / it.life;
      let a = k < 0.5 ? 1 : Math.pow(1 - (k - 0.5) / 0.5, 1.1);
      a *= Math.min(1, f * 1.1);
      const grow = env.still ? 1 : ease(t / Math.max(1, it.o.grow));
      // пелена с дымным краем
      const vr = Math.max(2, R * grow);
      const b = /** @type {import('../world.js').Body} */ (it.body);
      const r = b.rect;
      g.over();
      g.mat('necroVeil', r.x - 2, r.y - 2, r.w + 4, r.h + 4, { a: [a, vr, env.still ? 0 : t / 1000, G.seed], b: [c.x, c.y, env.low ? 1 : 0, 0], k1: VEIL_IN, k2: VEIL_OUT });
      // сколько пути прошёл свет: рывок прорыва, потом стекает с разгоном
      const ts = t / 1000;
      const D = env.still ? 1e9 : 150 * ts + 140 * ts * ts;
      // угасание: энергия уходит вниз, сверху гаснет первой
      const drain = env.still ? -1 : G.maxS * 1.1 * smooth((k - 0.45) / 0.55) - 20;
      const tt = env.still ? 0 : t;
      /** @type {number[]} */ const pts = [];
      /** @type {number[]} */ const ws = [];
      /** @type {number[]} */ const sv = [];
      /** @type {number[]} */ const al = [];
      /** @type {number[]} */ const w1 = [];
      /** @type {number[]} */ const w2 = [];
      /** @type {number[]} */ const cr = [];
      for (const [lines, isCrack] of /** @type {const} */ ([[G.cracks, true], [G.streams, false]])) {
        for (const L of lines) {
          // видимая часть: до точки, докуда дошёл свет (последняя — часть отрезка)
          const N = L.x.length;
          let n = 0;
          pts.length = 0;
          ws.length = 0;
          sv.length = 0;
          for (let i = 0; i < N; i++) {
            const s = L.s[i];
            if (s > D) {
              if (i > 0) {
                const s0 = L.s[i - 1];
                const u = clamp01((D - s0) / Math.max(1e-3, s - s0));
                pts.push(L.x[i - 1] + (L.x[i] - L.x[i - 1]) * u, L.y[i - 1] + (L.y[i] - L.y[i - 1]) * u);
                ws.push(L.w[i]);
                sv.push(D);
                n++;
              }
              break;
            }
            pts.push(L.x[i], L.y[i]);
            // жидкость: толщина колышется
            ws.push(L.w[i] * (isCrack ? 1 : 1 + 0.14 * Math.sin(s * 0.33 - tt * 0.011 + G.ph)));
            sv.push(s);
            n++;
          }
          if (n < 2) continue;
          al.length = n;
          w1.length = n;
          w2.length = n;
          cr.length = n;
          for (let i = 0; i < n; i++) {
            const s = sv[i];
            const dr = drain < 0 ? 1 : smooth((s - drain) / 26);
            al[i] = a * dr;
            w1[i] = ws[i] * 1.9 + 1.4;
            w2[i] = Math.max(0.5, ws[i] * 0.4);
            // по сердцевине вниз бегут светлые сгустки
            const pulse = isCrack ? 1 : 0.55 + 0.45 * smooth((Math.sin((s - tt * 0.095) * 0.16 + G.ph) - 0.2) / 0.8);
            cr[i] = 0.95 * a * pulse * dr * (ws[i] > 1.1 ? 1 : 0.6);
          }
          // мягкий край в полторы точки: светится сама струя, не вокруг
          if (!env.low) g.line(pts, w1, K.glow, al.map((v) => v * 0.16), 1);
          g.line(pts, ws, K.glow, al.map((v) => v * 0.85), 0);
          g.line(pts, w2, K.core, cr, 0);
          // головка: капля на конце бегущей струи тянется по ходу
          if (!isCrack && !env.still && sv[n - 1] < L.s[N - 1] - 1) {
            const x = pts[n * 2 - 2];
            const y = pts[n * 2 - 1];
            const px = pts[n * 2 - 4];
            const py = pts[n * 2 - 3];
            const dl = Math.hypot(x - px, y - py) || 1;
            const hw = ws[n - 1];
            const dx = (x - px) / dl;
            const dy = (y - py) / dl;
            g.line([x - dx * 6, y - dy * 6, x, y], [hw * 0.5, hw * 1.15 + 0.3], K.core, [0.15 * a, 0.9 * a], 0.25);
            g.disc(x, y, hw * 0.5 + 0.45, [240, 255, 248], 0.9 * a, 0.5);
          }
        }
      }
      // прорыв: короткая вспышка в самой точке (маленькая, без ореола)
      if (!env.still && t < 220 && Math.min(1, f) > 0.999) {
        const e = t / 220;
        g.disc(c.x, c.y, 2.5 + 5 * ease(e), K.core, 0.85 * Math.pow(1 - e, 2), 0.5);
      }
    },
  },
};
