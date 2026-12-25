// ИЗ ЧЕГО СДЕЛАНА ДЕТАЛЬ ЛИСТА: её снимок колется на осколки или осыпается песком. Летит сам снимок, а не нарисованные обломки.

import { part, rnd } from './kit.js';

/** @typedef {{l: number, t: number, w: number, h: number}} Box */
/** @typedef {{x: number, y: number}} Dot */

/**
 * Расколоть снимок на осколки и бросить их. Шаг зовут каждый кадр, пока он не вернёт false.
 * @param {CanvasRenderingContext2D} g @param {HTMLCanvasElement} cv @param {Box} p место снимка
 * @param {{at: number, from?: Dot, nx?: number, ny?: number, v?: number, up?: number, life?: number, edge?: string, spin?: number, speed?: number}} o
 *   at — когда удар, from — куда пришёлся (от него разлетаются), speed — точек в мс, с какой трещина идёт по снимку
 */
export function shards(g, cv, p, { at, from = { x: p.l + p.w / 2, y: p.t + p.h / 2 }, nx = 4, ny = 4, v = 130, up = 120, life = 720, edge = 'rgba(255, 250, 240, .6)', spin = 6, speed = 1 }) {
  const P = Array.from({ length: ny + 1 }, (_, y) => Array.from({ length: nx + 1 }, (_, x) => [p.w * (x + (x && x < nx ? rnd(-.28, .28) : 0)) / nx, p.h * (y + (y && y < ny ? rnd(-.28, .28) : 0)) / ny]));
  /** @type {{pts: number[][], x: number, y: number, vx: number, vy: number, w: number, go: number}[]} */
  const list = [];
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const q = [P[y][x], P[y][x + 1], P[y + 1][x + 1], P[y + 1][x]];
    for (const pts of (x + y) % 2 ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [[q[0], q[1], q[3]], [q[1], q[2], q[3]]]) {
      const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3, dx = p.l + cx - from.x, dy = p.t + cy - from.y, d = Math.hypot(dx, dy) || 1, k = v * rnd(.6, 1.4);
      list.push({ pts, x: cx, y: cy, vx: dx / d * k, vy: dy / d * k - up * rnd(.5, 1.3), w: rnd(-spin, spin), go: at + d / speed });
    }
  }
  return (/** @type {number} */ t) => {
    let any = false;
    for (const s of list) {
      const f = Math.max(0, t - s.go) / 1000, a = 1 - part(f * 1000, life * .6, life);
      if (a <= 0) continue;
      any = true;
      g.save(); g.globalAlpha = a; g.translate(p.l + s.x + s.vx * f, p.t + s.y + s.vy * f + 700 * f * f); g.rotate(s.w * f);
      g.beginPath(); s.pts.forEach(([x, y], i) => (i ? g.lineTo(x - s.x, y - s.y) : g.moveTo(x - s.x, y - s.y))); g.closePath();
      g.save(); g.clip(); g.drawImage(cv, -s.x, -s.y, p.w, p.h); g.restore();
      if (f) { g.strokeStyle = edge; g.lineWidth = .9; g.stroke(); }
      g.restore();
    }
    return any;
  };
}

/**
 * Снимок осыпается песком: ветер снимает его по крупинке, слева направо или снизу вверх.
 * @param {CanvasRenderingContext2D} g @param {HTMLCanvasElement} cv @param {Box} p
 * @param {{at: number, ms?: number, cell?: number, wind?: Dot, fall?: number, life?: number, up?: boolean}} o ms — за сколько дойдёт до дальнего края
 */
export function sand(g, cv, p, { at, ms = 420, cell = 4, wind = { x: 150, y: -40 }, fall = 60, life = 620, up = false }) {
  const kx = cv.width / p.w, ky = cv.height / p.h;
  /** @type {{x: number, y: number, go: number, vx: number, vy: number, s: number}[]} */
  const list = [];
  for (let y = 0; y < p.h; y += cell) for (let x = 0; x < p.w; x += cell) list.push({ x, y, go: at + ms * (up ? 1 - y / p.h : x / p.w) + rnd(0, 110), vx: wind.x * rnd(.4, 1.5), vy: wind.y * rnd(.2, 1.9), s: rnd(0, 6.28) });
  return (/** @type {number} */ t) => {
    let any = false;
    for (const d of list) {
      const s = t - d.go, f = Math.max(0, s) / 1000, a = 1 - part(s, life * .35, life);
      if (a <= 0) continue;
      any = true;
      const k = cell * (1 - part(s, 0, life) * .55);
      g.globalAlpha = a;
      g.drawImage(cv, d.x * kx, d.y * ky, cell * kx, cell * ky, p.l + d.x + d.vx * f + Math.sin(f * 9 + d.s) * 9 * f, p.t + d.y + d.vy * f + fall * f * f, s > 0 ? k : cell + .3, s > 0 ? k : cell + .3);
    }
    g.globalAlpha = 1;
    return any;
  };
}
