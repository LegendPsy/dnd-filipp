// ЭФФЕКТЫ В ПОЛЕ БРОСКА: общие рисованные детали. Разряд, трещина, порез, прокол, луч, плеть, двойник кубика.
import { clamp, part, rnd } from '../live/kit.js';
import { BEAM_H, BEAM_W, beam } from './tex.js';

/** @typedef {import('./stage.js').Fx} Fx */
/** @typedef {[number, number]} P */

/** Ломаная между точками: середина отрезка сбита вбок, и так до мелких изломов. @param {number} x0 @param {number} y0 @param {number} x1 @param {number} y1 @param {number} amp @param {number} [n] @returns {P[]} */
export function jag(x0, y0, x1, y1, amp, n = 5) {
  /** @type {P[]} */
  let pts = [[x0, y0], [x1, y1]];
  for (let i = 0; i < n; i++) {
    /** @type {P[]} */
    const out = [pts[0]];
    for (let j = 1; j < pts.length; j++) {
      const [ax, ay] = pts[j - 1], [bx, by] = pts[j], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, s = (Math.random() - .5) * amp;
      out.push([(ax + bx) / 2 - (dy / l) * s, (ay + by) / 2 + (dx / l) * s], pts[j]);
    }
    pts = out;
    amp *= .54;
  }
  return pts;
}
/** @param {CanvasRenderingContext2D} g @param {P[]} pts */
export const trace = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };

/** Цвета разряда: ореол, тело, жила. @type {Record<string, string[]>} */
const VOLT = { elec: ['70, 130, 255', '150, 205, 255', '255, 255, 255'], force: ['110, 84, 255', '180, 166, 255', '255, 255, 255'], necro: ['110, 80, 150', '176, 150, 204', '244, 236, 250'], psy: ['214, 50, 170', '255, 134, 214', '255, 240, 252'], rad: ['230, 160, 50', '255, 220, 130', '255, 255, 250'], fire: ['220, 70, 20', '255, 170, 70', '255, 246, 214'], acid: ['110, 160, 20', '190, 236, 70', '250, 255, 210'], chaos: ['190, 60, 220', '120, 220, 255', '255, 255, 255'] };
/** Разряд. @param {CanvasRenderingContext2D} g @param {P[]} pts @param {number} w @param {number} a @param {string} [m] */
export function volt(g, pts, w, a, m = 'elec') {
  if (a <= 0) return;
  const c = VOLT[m] || VOLT.elec;
  g.globalCompositeOperation = 'lighter';
  g.lineCap = g.lineJoin = 'round';
  trace(g, pts);
  g.strokeStyle = `rgba(${c[0]}, ${a * .3})`; g.lineWidth = w * 6; g.stroke();
  g.strokeStyle = `rgba(${c[1]}, ${a * .75})`; g.lineWidth = w * 2.2; g.stroke();
  g.strokeStyle = `rgba(${c[2]}, ${a})`; g.lineWidth = w * .9; g.stroke();
  g.globalCompositeOperation = 'source-over';
}
/**
 * Разряд, что живёт ms: каждые 45 мс ложится новым путём, с ветками.
 * @param {Fx} S @param {() => [number, number, number, number]} ends @param {{ms?: number, w?: number, amp?: number, m?: string, fork?: number, hi?: boolean}} [o]
 */
export function arc(S, ends, { ms = 180, w = 1.4, amp = .34, m = 'elec', fork = 2, hi = true } = {}) {
  let next = 0;
  /** @type {{pts: P[], w: number}[]} */
  let set = [];
  S.run((t) => {
    if (t >= ms) return false;
    if (t >= next) {
      next = t + rnd(32, 58);
      const [x0, y0, x1, y1] = ends(), L = Math.hypot(x1 - x0, y1 - y0);
      const main = jag(x0, y0, x1, y1, L * amp, L > 120 ? 6 : 4);
      set = [{ pts: main, w }];
      for (let i = 0; i < fork; i++) {
        const [px, py] = main[(main.length * rnd(.2, .85)) | 0], a = Math.atan2(y1 - y0, x1 - x0) + rnd(-1.1, 1.1), l = L * rnd(.14, .34);
        set.push({ pts: jag(px, py, px + Math.cos(a) * l, py + Math.sin(a) * l, l * .4, 3), w: w * .5 });
      }
    }
    const a = (t < ms * .55 ? 1 : 1 - part(t, ms * .55, ms)) * (.75 + .25 * Math.sin(t * .4));
    for (const s of set) volt(hi ? S.hi : S.lo, s.pts, s.w, a, m);
    return undefined;
  });
}

/**
 * Трещины в стекле листа от точки: бегут мгновенно, затягиваются с концов.
 * @param {Fx} S @param {number} x @param {number} y @param {{n?: number, len?: number, ms?: number, dir?: number, spread?: number, rgb?: string, hot?: string, w?: number}} [o]
 */
export function crack(S, x, y, { n = 6, len = 46, ms = 620, dir = 0, spread = 6.283, rgb = '244, 236, 222', hot = '', w = 1.5 } = {}) {
  /** @type {{pts: P[], w: number}[]} */
  const set = [];
  for (let i = 0; i < n; i++) {
    const a = dir + ((i + rnd(.15, .85)) / n - .5) * spread, l = len * rnd(.55, 1.15);
    const pts = jag(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, l * .3, 3);
    set.push({ pts, w });
    if (l > 26) { const [px, py] = pts[(pts.length * rnd(.35, .6)) | 0], b = a + rnd(.4, .9) * (Math.random() < .5 ? -1 : 1), m = l * rnd(.25, .45); set.push({ pts: jag(px, py, px + Math.cos(b) * m, py + Math.sin(b) * m, m * .3, 2), w: w * .7 }); }
  }
  S.run((t) => {
    if (t >= ms) return false;
    const q = Math.min(clamp(t / 45), 1 - part(t, ms * .42, ms) ** 1.4), g = S.lo;
    g.lineCap = g.lineJoin = 'round';
    for (const s of set) {
      const m = Math.max(2, Math.ceil(s.pts.length * q)), pts = s.pts.slice(0, m);
      g.save(); g.translate(.9, 1); trace(g, pts); g.strokeStyle = 'rgba(6, 4, 10, .55)'; g.lineWidth = s.w * 1.3; g.stroke(); g.restore();
      // у удара трещина шире, к концу сходит в волосок
      for (const [u, k] of /** @type {const} */ ([[1, .5], [.6, .9], [.28, 1.25]])) { const l = pts.slice(0, Math.max(2, Math.ceil(pts.length * u))); trace(g, l); g.strokeStyle = `rgba(${rgb}, .85)`; g.lineWidth = s.w * k; g.stroke(); }
      trace(g, pts);
      if (hot) { const h = 1 - part(t, 60, ms * .7); if (h > 0) { g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(${hot}, ${h * .8})`; g.lineWidth = s.w * 3; g.stroke(); g.globalCompositeOperation = 'source-over'; } }
    }
    return undefined;
  });
}

/** Лезвие: след из тонкого в толстое и снова в тонкое. @param {CanvasRenderingContext2D} g @param {(q: number) => P} at точка пути @param {number} q0 @param {number} q1 @param {number} w @param {string} fill */
export function blade(g, at, q0, q1, w, fill) {
  if (q1 - q0 < .005) return;
  const n = 18;
  /** @type {P[]} */
  const a = [], b = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, q = q0 + (q1 - q0) * u, [x, y] = at(q), [x2, y2] = at(q + .01), dx = x2 - x, dy = y2 - y, l = Math.hypot(dx, dy) || 1;
    const h = w * Math.sin(Math.PI * u ** 1.7) ** .8;
    a.push([x - (dy / l) * h * .25, y + (dx / l) * h * .25]);
    b.push([x + (dy / l) * h, y - (dx / l) * h]);
  }
  g.beginPath();
  a.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  b.reverse().forEach(([x, y]) => g.lineTo(x, y));
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}

/**
 * Луч от точки к точке: струи бегут вдоль, середина раскалена. q0…q1 — какая часть луча видна.
 * @param {CanvasRenderingContext2D} g @param {string} m @param {number} x0 @param {number} y0 @param {number} x1 @param {number} y1 @param {number} w @param {number} t мс @param {{q0?: number, q1?: number, a?: number, core?: string, run?: number}} [o]
 */
export function ray(g, m, x0, y0, x1, y1, w, t, { q0 = 0, q1 = 1, a = 1, core = '255, 250, 230', run = 1.5 } = {}) {
  const L = Math.hypot(x1 - x0, y1 - y0);
  if (L < 2 || q1 <= q0 || a <= 0 || w < .02) return;
  // шаг струй не мельче 14 точек: у гаснущего луча (ширина к нулю) кусков выходило без конца, и «Массовое исцеление» могло подвесить лист
  const tex = beam(m), step = Math.max(w, 1) * 14;
  g.save();
  g.translate(x0, y0);
  g.rotate(Math.atan2(y1 - y0, x1 - x0));
  g.globalCompositeOperation = 'lighter';
  for (const [k, sp, al] of [[2.1, .8, .55], [1.15, 1.3, 1], [.7, 2.1, .9]]) {
    const ww = w * k, st = step * k, off = ((t * sp * run) % st + st) % st;
    g.globalAlpha = a * al;
    for (let x = off - st; x < L * q1; x += st) for (let s = 0; s < 6; s++) {
      const x0s = x + (st * s) / 6, from = Math.max(x0s, L * q0), to = Math.min(x0s + st / 6, L * q1);
      if (to <= from) continue;
      // к хвосту луч сходит на нет
      const thin = q0 > 0 ? clamp((to - L * q0) / (w * 9), .12, 1) : 1;
      // голова луча круглая: последний кусок режется тонкими ломтями
      const end = L * q1, cap = Math.min(ww * .9, end), n = to > end - cap ? 7 : 1;
      for (let i = 0; i < n; i++) {
        const u0 = from + ((to - from) * i) / n, u1 = from + ((to - from) * (i + 1)) / n, u = (Math.max(u0, end - cap) - (end - cap)) / cap, hh = ww * thin * (u1 > end - cap ? Math.sqrt(Math.max(.02, 1 - u * u)) : 1);
        g.drawImage(tex, ((u0 - x) / st) * BEAM_W, 0, Math.max(1, ((u1 - u0) / st) * BEAM_W), BEAM_H, u0, -hh, u1 - u0 + .6, hh * 2);
      }
    }
  }
  g.globalAlpha = a;
  g.strokeStyle = `rgba(${core}, .95)`;
  g.lineCap = 'round';
  g.lineWidth = w * .2;
  g.beginPath(); g.moveTo(L * q0 + w, 0); g.lineTo(L * q1, 0); g.stroke();
  g.restore();
  g.globalAlpha = 1;
}

/**
 * Живая плеть: лоза, щупальце, нить. Растёт от корня, сужается к концу.
 * @param {CanvasRenderingContext2D} g @param {P[]} pts @param {number} w у корня @param {string[]} c тело, свет, кромка
 */
export function limb(g, pts, w, c) {
  if (pts.length < 2) return;
  /** @type {P[]} */
  const a = [], b = [];
  pts.forEach(([x, y], i) => {
    const p = pts[Math.max(0, i - 1)], n = pts[Math.min(pts.length - 1, i + 1)], dx = n[0] - p[0], dy = n[1] - p[1], l = Math.hypot(dx, dy) || 1, h = (w / 2) * (1 - i / (pts.length - 1)) ** .7 + .4;
    a.push([x - (dy / l) * h, y + (dx / l) * h]);
    b.push([x + (dy / l) * h, y - (dx / l) * h]);
  });
  g.beginPath();
  a.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  [...b].reverse().forEach(([x, y]) => g.lineTo(x, y));
  g.closePath();
  g.fillStyle = c[0];
  g.fill();
  if (c[2]) { g.strokeStyle = c[2]; g.lineWidth = .9; g.stroke(); }
  g.beginPath();
  b.forEach(([x, y], i) => { const [u, v] = pts[i], qx = x + (u - x) * .45, qy = y + (v - y) * .45; if (i) g.lineTo(qx, qy); else g.moveTo(qx, qy); });
  g.strokeStyle = c[1];
  g.lineWidth = Math.max(.8, w * .16);
  g.lineCap = 'round';
  g.stroke();
}

/** Снимок кубика с холста: им рисуются двойники. @param {Fx} S @param {{x: number, y: number, r: number}} d @param {string} rgb оттенок @param {number} [mixIn] сколько оттенка */
export function shot(S, d, rgb, mixIn = .45) {
  const src = S.cube(), k = src.width / Math.max(1, S.w), R = d.r * 1.75, n = Math.ceil(R * 2);
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const g = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d'));
  try { g.drawImage(src, (d.x - R) * k, (d.y - R) * k, R * 2 * k, R * 2 * k, 0, 0, n, n); } catch { return null; }
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = `rgba(${rgb}, ${mixIn})`;
  g.fillRect(0, 0, n, n);
  g.globalCompositeOperation = 'destination-in';
  g.beginPath(); g.arc(n / 2, n / 2, d.r * 1.5, 0, 6.3); g.fill();
  return { c, R };
}

/**
 * Раскат: фронт сжатого воздуха. Край не гладкий круг, а дрожащая струна: она звенит, пока идёт, и затихает к краю; за
 * первым фронтом догоняют отзвуки. @param {Fx} S @param {number} x @param {number} y
 * @param {{R?: number, k?: number, ms?: number, n?: number, a?: number, spread?: number, rgb?: string, gap?: number}} [o]
 */
export function peal(S, x, y, { R = 120, k = 1, ms = 400, n = 3, a = 0, spread = Math.PI * 2, rgb = '218, 232, 252', gap = 72 } = {}) {
  const full = spread > 6.2, step = full ? 120 : Math.max(60, Math.round(spread * 70));
  for (let w = 0; w < n; w++) {
    const f = Math.round(17 + w * 5 + Math.random() * 4), ph = Math.random() * 6, dim = 1 - w * .28, holes = Math.random() * 6;
    S.run((t0) => {
      const t = t0 - w * gap, q = t / ms;
      if (q >= 1) return false;
      if (q <= 0) return undefined;
      const g = S.lo, r = R * (1 - (1 - q) ** 2) * (1 - w * .12) + 8, A = (4 + R * .06) * k * dim * (1 - q) ** .7, al = (1 - q) ** 1.1 * dim * Math.min(1, k);
      /** @type {[number, number][]} */
      const pts = [];
      for (let i = 0; i <= step; i++) { const b = a - spread / 2 + (i / step) * spread, end = full ? 1 : Math.sin(Math.PI * i / step) ** .5, d = r + Math.sin(b * f + ph + t * .085) * A * (.55 + .45 * Math.sin(b * 3 + holes)) * end; pts.push([x + Math.cos(b) * d, y + Math.sin(b) * d * .94]); }
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
      // уплотнённый воздух тянется за фронтом
      const v = g.createRadialGradient(x, y, Math.max(0, r - R * .34), x, y, r + 2); v.addColorStop(0, `rgba(${rgb}, 0)`); v.addColorStop(1, `rgba(${rgb}, ${(full ? .2 : .11) * al})`);
      g.fillStyle = v; g.beginPath(); if (full) g.arc(x, y, r, 0, 6.3); else { g.moveTo(x, y); g.arc(x, y, r, a - spread / 2, a + spread / 2); } g.fill();
      // звонкие куски края ярче, между ними он почти не виден
      for (let i = 1; i < pts.length; i++) { const b = (i / step) * spread, e = Math.max(.12, .5 + .5 * Math.sin(b * 2.3 + holes * 3) * Math.cos(b * 5 + ph)) * (full ? 1 : Math.sin(Math.PI * i / pts.length) ** .6); for (const [lw, o] of /** @type {const} */ ([[6, .16], [1.7, .95]])) { g.strokeStyle = `rgba(${rgb}, ${o * e * al})`; g.lineWidth = lw * k ** .5; g.beginPath(); g.moveTo(...pts[i - 1]); g.lineTo(...pts[i]); g.stroke(); } }
      g.globalCompositeOperation = 'source-over';
      return undefined;
    });
  }
}
