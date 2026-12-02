// @ts-check
// Как выглядит общий ответ на 13 видов урона (B3): покрытия на телах и кубиках,
// частицы, дуги, кольца, лучи. Только светлое (завет 5): каждый цвет проходит
// через col(), тёмный цвет здесь — ошибка, а не рисунок. Остывание — угасание.
//
// Это общий рисунок мира («иней ложится так», «угли гаснут так»). Авторские
// эффекты заклинаний этапа G рисуются отдельно, в engine/fx/.
//
// Рисунок-покрытие получает координаты сцены «в покое»: холст уже повёрнут
// и сдвинут вместе с телом (overlay.js). Свободный рисунок — просто координаты сцены.

import { CH } from './kinds.js';
import { seeded } from './rand.js';
import { TILT } from './dice/draw.js';
import { ACID, ACID_MATS } from './gl/acid.js';
import { RADIANCE, RAD_MATS } from './gl/radiance.js';
import { NECRO, NECRO_MATS } from './gl/necro.js';
import { BLUNT, BLUNT_MATS, flight } from './gl/blunt.js';
import { PIERCE } from './gl/pierce.js';
import { SLASH } from './gl/slash.js';
import { FIRE, FIRE_MATS } from './gl/fire.js';
import { COLD, COLD_MATS } from './gl/cold.js';
import { ELEC } from './gl/elec.js';
import { SOUND } from './gl/sound.js';
import { POISON, POISON_MATS } from './gl/poison.js';
import { PSY } from './gl/psy.js';
import { FORCE, FORCE_MATS } from './gl/force.js';

/** @typedef {[number, number, number]} RGB */
/** @typedef {import('./overlay.js').Item} Item */
/** @typedef {import('./overlay.js').Env} Env */
/** @typedef {import('./world.js').Rect} Rect */
/** @typedef {{x: number, y: number}} Vec */

import { LIGHT_MIN } from './gl/kit.js';
export { LIGHT_MIN };

/**
 * Цвет для холста. Тёмный цвет — ошибка (завет 5).
 * @param {RGB} c @param {number} a
 */
export function col(c, a) {
  if (Math.max(c[0], c[1], c[2]) < LIGHT_MIN) throw new Error(`Тёмный цвет в эффекте: ${c.join(',')}`);
  return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${clamp01(a).toFixed(3)})`;
}

/** @param {RGB} a @param {RGB} b @param {number} t @returns {RGB} */
export function mix(a, b, t) {
  t = clamp01(t);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

/** @param {number} v */
function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
/** @param {number} t */
const ease = (t) => 1 - Math.pow(1 - clamp01(t), 3);
const TAU = Math.PI * 2;

/**
 * Обход края прямоугольника (с отступом внутрь): точка по длине пути и нормаль внутрь.
 * @param {Rect} r @param {number} inset
 */
function perim(r, inset) {
  const x = r.x + inset;
  const y = r.y + inset;
  const w = Math.max(1, r.w - 2 * inset);
  const h = Math.max(1, r.h - 2 * inset);
  const total = 2 * (w + h);
  return {
    total,
    /** @param {number} s */
    at(s) {
      s = ((s % total) + total) % total;
      if (s < w) return { x: x + s, y, nx: 0, ny: 1 };
      s -= w;
      if (s < h) return { x: x + w, y: y + s, nx: -1, ny: 0 };
      s -= h;
      if (s < w) return { x: x + w - s, y: y + h, nx: 0, ny: -1 };
      s -= w;
      return { x, y: y + h - s, nx: 1, ny: 0 };
    },
    /** Длина пути до ближайшей к точке точки края. @param {Vec} p */
    near(p) {
      const cx = Math.min(x + w, Math.max(x, p.x));
      const cy = Math.min(y + h, Math.max(y, p.y));
      const c = [
        { d: Math.abs(p.y - y) + Math.abs(p.x - cx) * 0.001, s: cx - x }, // верх
        { d: Math.abs(p.x - (x + w)) + Math.abs(p.y - cy) * 0.001, s: w + (cy - y) }, // право
        { d: Math.abs(p.y - (y + h)) + Math.abs(p.x - cx) * 0.001, s: w + h + (x + w - cx) }, // низ
        { d: Math.abs(p.x - x) + Math.abs(p.y - cy) * 0.001, s: 2 * w + h + (y + h - cy) }, // лево
      ];
      c.sort((a, b) => a.d - b.d);
      return c[0].s;
    },
  };
}

/** @param {Rect} r @param {Vec} p */
const insideR = (r, p) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
/** @param {Rect} r @param {Vec} p */
const nearestR = (r, p) => ({ x: Math.min(r.x + r.w, Math.max(r.x, p.x)), y: Math.min(r.y + r.h, Math.max(r.y, p.y)) });

/**
 * Контур тела (скруглённый) в текущий путь.
 * @param {CanvasRenderingContext2D} ctx @param {Rect} r @param {number} rad @param {number} inset
 */
function bodyPath(ctx, r, rad, inset) {
  ctx.beginPath();
  roundRect(ctx, r.x + inset, r.y + inset, r.w - 2 * inset, r.h - 2 * inset, Math.max(0, rad - inset));
}

/**
 * Круглое мягкое пятно света (радиальный переход в прозрачное).
 * @param {CanvasRenderingContext2D} ctx @param {Vec} c @param {number} R
 * @param {[number, RGB, number][]} stops  [доля радиуса, цвет, прозрачность]
 */
function glowDisc(ctx, c, R, stops) {
  if (R <= 0.5) return;
  const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, R);
  for (const [p, cc, a] of stops) g.addColorStop(p, col(cc, a));
  ctx.fillStyle = g;
  ctx.fillRect(c.x - R, c.y - R, 2 * R, 2 * R);
}

/**
 * Ломаная молнии между двумя точками (середина смещается вбок, уровни мельче).
 * @param {Vec} a @param {Vec} b @param {() => number} rnd @param {number} amp
 * @returns {Vec[]}
 */
function bolt(a, b, rnd, amp) {
  /** @type {Vec[]} */
  let pts = [a, b];
  let A = amp;
  for (let lvl = 0; lvl < 4; lvl++) {
    /** @type {Vec[]} */
    const next = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1];
      const q = pts[i];
      const dx = q.x - p.x;
      const dy = q.y - p.y;
      const l = Math.hypot(dx, dy) || 1;
      const o = (rnd() - 0.5) * 2 * A;
      next.push({ x: (p.x + q.x) / 2 - (dy / l) * o, y: (p.y + q.y) / 2 + (dx / l) * o }, q);
    }
    pts = next;
    A *= 0.55;
  }
  return pts;
}

/**
 * @param {CanvasRenderingContext2D} ctx @param {Vec[]} pts
 */
function poly(ctx, pts) {
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
}

/**
 * Где кубик сейчас на холсте «над» (координаты сцены, середина картинки кубика).
 * @param {any} d
 */
function dieAt(d) {
  return { x: d.x + d.offX, y: d.y + d.offY - Math.max(0, d.z - d.zRest) * TILT };
}

/** Тело в покое: прямоугольник и скругление. @param {Item} it @param {Env} env */
function bodyRect(it, env) {
  const b = /** @type {import('./world.js').Body} */ (it.body);
  return { r: b.rect, rad: env.radius(b) };
}

/**
 * @typedef {object} Painter
 * @property {boolean} [clip]   покрытие (по телу) или свободный рисунок
 * @property {number} [life]    жизнь по умолчанию, мс
 * @property {(it: Item, env: Env) => void} [init]
 * @property {(ctx: CanvasRenderingContext2D, it: Item, env: Env) => void} draw  2D (запасной без WebGL)
 * @property {(it: Item, env: Env) => void} [glInit]  своё начало для WebGL (после init)
 * @property {(g: import('./gl/layer.js').Pen, it: Item, env: Env) => void} [gl]  рисунок WebGL (этап W)
 */

/** @type {Record<string, Painter>} */
export const PAINT = {
  // ═══════════════ ПОКРЫТИЯ НА ТЕЛАХ ═══════════════

  // Дробящий: светлая пыль оседает у места удара и по нижнему краю.
  dust: {
    clip: true,
    init(it, env) {
      const { P, f, at } = it.o;
      const r = /** @type {Rect} */ (it.body?.rect);
      const q = insideR(r, at) ? at : nearestR(r, at);
      const rnd = it.rand;
      const n = Math.round((9 + 5 * P) * Math.min(1, f) * (env.low ? 0.5 : 1));
      const specks = [];
      for (let i = 0; i < n; i++) {
        const near = i < n * 0.6;
        const a = rnd() * TAU;
        const rr = (6 + 20 * rnd()) * (0.7 + 0.12 * P);
        specks.push({
          x: near ? q.x + Math.cos(a) * rr : r.x + 4 + rnd() * (r.w - 8),
          y: near ? q.y + Math.sin(a) * rr * 0.7 : r.y + r.h - 3 - rnd() * 5,
          dy: 2 + 3 * rnd(),
          s: 0.7 + 1.3 * rnd(),
          d: rnd() * 140,
          w: 0.5 + 0.5 * rnd(),
        });
      }
      it.data = { q, specks, R: 22 + 7 * P };
    },
    draw(ctx, it, env) {
      const { K, f } = it.o;
      const { q, specks, R } = it.data;
      const k = it.t / it.life;
      const a = Math.pow(1 - k, 1.4) * Math.min(1, f);
      glowDisc(ctx, q, R, [
        [0, K.glow, 0.24 * a],
        [1, K.glow, 0],
      ]);
      ctx.fillStyle = col(K.core, 1);
      for (const s of specks) {
        const tt = it.t - s.d;
        if (tt < 0) continue;
        const p = env.still ? 1 : ease(tt / 380);
        ctx.globalAlpha = clamp01(a * 0.85 * s.w);
        ctx.beginPath();
        ctx.arc(s.x, s.y + s.dy * p, s.s, 0, TAU);
        ctx.fill();
      }
    },
  },

  // Колющий: светлая звёздочка-прокол и тонкие волоски трещин от неё.
  puncture: {
    clip: true,
    init(it) {
      const { P, at, dir } = it.o;
      const r = /** @type {Rect} */ (it.body?.rect);
      const rnd = it.rand;
      const q = insideR(r, at) ? at : nearestR(r, at);
      const a0 = dir ? Math.atan2(dir.y, dir.x) : -Math.PI / 4 + (rnd() - 0.5) * 0.5;
      const hairs = [];
      const n = 4 + Math.round(rnd() * 2);
      for (let i = 0; i < n; i++) hairs.push({ a: rnd() * TAU, len: 4 + 8 * rnd() });
      it.data = { q, a0, L: 9 + 3 * P, hairs };
    },
    draw(ctx, it, env) {
      const { K } = it.o;
      const { q, a0, L, hairs } = it.data;
      const k = it.t / it.life;
      const a = Math.pow(1 - k, 1.8);
      const g = env.still ? 1 : ease(it.t / 70);
      ctx.globalCompositeOperation = 'lighter';
      glowDisc(ctx, q, 11, [
        [0, K.glow, 0.55 * a],
        [1, K.glow, 0],
      ]);
      ctx.lineCap = 'round';
      ctx.strokeStyle = col(K.core, 0.95 * a);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let j = 0; j < 4; j++) {
        const ang = a0 + (j * Math.PI) / 2;
        const len = L * (j % 2 ? 0.5 : 1) * g;
        ctx.moveTo(q.x, q.y);
        ctx.lineTo(q.x + Math.cos(ang) * len, q.y + Math.sin(ang) * len);
      }
      ctx.stroke();
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = col(K.core, 0.6 * a);
      ctx.beginPath();
      for (const h of hairs) {
        ctx.moveTo(q.x + Math.cos(h.a) * 2.5, q.y + Math.sin(h.a) * 2.5);
        ctx.lineTo(q.x + Math.cos(h.a) * (2.5 + h.len * g), q.y + Math.sin(h.a) * (2.5 + h.len * g));
      }
      ctx.stroke();
      ctx.fillStyle = col(K.core, a);
      ctx.beginPath();
      ctx.arc(q.x, q.y, 1.7, 0, TAU);
      ctx.fill();
    },
  },

  // Рубящий: светлый росчерк по телу. Он прикреплён к телу — когда края
  // расходятся, видно, как линия разреза рвётся на стыках.
  scratch: {
    clip: true,
    draw(ctx, it) {
      const { K, line, ctrl } = it.o;
      const k = it.t / it.life;
      const a = Math.pow(1 - k, 1.6);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(line.a.x, line.a.y);
      ctx.quadraticCurveTo(ctrl.x, ctrl.y, line.b.x, line.b.y);
      for (const [lw, c, al] of /** @type {[number, RGB, number][]} */ ([
        [6, K.glow, 0.22],
        [2.4, K.glow, 0.6],
        [1, K.core, 0.95],
      ])) {
        ctx.lineWidth = lw;
        ctx.strokeStyle = col(c, al * a);
        ctx.stroke();
      }
    },
  },

  // Огонь: край, ближний к удару, раскаляется и тлеет; угольки гаснут по одному.
  ember: {
    clip: true,
    init(it, env) {
      const { P, f, at } = it.o;
      const r = /** @type {Rect} */ (it.body?.rect);
      const rnd = it.rand;
      const per = perim(r, 1.5);
      const s0 = per.near(at);
      const q = per.at(s0);
      const ff = Math.min(1, f);
      const n = Math.round((5 + 3 * P) * ff * (env.low ? 0.5 : 1));
      const span = per.total * 0.2 * (0.55 + 0.45 * ff);
      const embers = [];
      for (let i = 0; i < n; i++) {
        const p = per.at(s0 + (rnd() * 2 - 1) * span);
        const inw = rnd() * 3;
        embers.push({ x: p.x + p.nx * inw, y: p.y + p.ny * inw, lf: 0.35 + 0.65 * rnd(), sz: 0.8 + 1.2 * rnd() });
      }
      it.data = { q, R: Math.max(r.w, r.h) * (0.5 + 0.45 * ff) + 12, embers, wash: insideR(r, at) };
    },
    draw(ctx, it, env) {
      const { K, f, at, P } = it.o;
      const { q, R, embers, wash } = it.data;
      const { r, rad } = bodyRect(it, env);
      const k = it.t / it.life;
      const ff = Math.min(1, f);
      const heat = Math.pow(1 - k, 1.25) * ff;
      const g = env.still ? 1 : ease(it.t / Math.max(1, it.o.grow));
      const c = mix(K.core, K.glow, k * 1.5);
      ctx.globalCompositeOperation = 'lighter';
      const grad = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, Math.max(2, R * g));
      grad.addColorStop(0, col(c, 0.95 * heat));
      grad.addColorStop(0.45, col(K.glow, 0.45 * heat));
      grad.addColorStop(1, col(K.glow, 0));
      ctx.strokeStyle = grad;
      bodyPath(ctx, r, rad, 1.5);
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 12;
      ctx.stroke();
      ctx.globalAlpha = 1;
      if (wash) {
        glowDisc(ctx, at, (34 + 7 * P) * g, [
          [0, K.glow, 0.26 * heat],
          [1, K.glow, 0],
        ]);
      }
      for (const e of embers) {
        const kk = k / e.lf;
        if (kk >= 1) continue;
        const ea = Math.pow(1 - kk, 1.2) * ff * (env.still ? 1 : clamp01(it.t / 120));
        const cc = mix(K.core, K.glow, kk);
        ctx.fillStyle = col(cc, 0.22 * ea);
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.sz * 2.4, 0, TAU);
        ctx.fill();
        ctx.fillStyle = col(cc, ea);
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.sz, 0, TAU);
        ctx.fill();
      }
    },
  },

  // Холод: иней ползёт от точки вдоль края и внутрь веточками; пока тело
  // сковано — стоит; хруст — по инею бегут трещины; потом тает (угасает).
  frost: {
    clip: true,
    init(it, env) {
      const { P, f, at, lock } = it.o;
      const r = /** @type {Rect} */ (it.body?.rect);
      const rnd = it.rand;
      const ff = Math.min(1, f);
      const per = perim(r, 2);
      const s0 = per.near(at);
      const q0 = per.at(s0);
      const inside = insideR(r, at);
      /** @type {{x1: number, y1: number, x2: number, y2: number, b: number}[]} */
      const segs = [];
      const Lb = per.total * (0.16 + 0.22 * ff) * (0.8 + 0.08 * P);
      const step = env.low ? 9 : 6;
      for (const sg of [-1, 1]) {
        let prev = { x: q0.x + q0.nx * 2, y: q0.y + q0.ny * 2 };
        let i = 0;
        for (let d = step; d <= Lb; d += step, i++) {
          const p = per.at(s0 + sg * d);
          const off = 1.5 + rnd() * 2.5;
          const p2 = { x: p.x + p.nx * off, y: p.y + p.ny * off };
          const b = d / Lb;
          segs.push({ x1: prev.x, y1: prev.y, x2: p2.x, y2: p2.y, b });
          prev = p2;
          if (i % 2 === 0 && rnd() < 0.85) {
            const ang = Math.atan2(p.ny, p.nx) + (rnd() - 0.5) * 1.3;
            const len = (4 + 9 * rnd()) * (1 - b * 0.6);
            const e = { x: p2.x + Math.cos(ang) * len, y: p2.y + Math.sin(ang) * len };
            segs.push({ x1: p2.x, y1: p2.y, x2: e.x, y2: e.y, b: Math.min(1, b + 0.06) });
            const m = { x: p2.x + (e.x - p2.x) * 0.55, y: p2.y + (e.y - p2.y) * 0.55 };
            const a2 = ang + (rnd() < 0.5 ? -0.75 : 0.75);
            segs.push({ x1: m.x, y1: m.y, x2: m.x + Math.cos(a2) * len * 0.45, y2: m.y + Math.sin(a2) * len * 0.45, b: Math.min(1, b + 0.12) });
          }
        }
      }
      if (inside) {
        const n = 5 + Math.round(rnd() * 2);
        for (let j = 0; j < n; j++) {
          const ang = (j / n) * TAU + (rnd() - 0.5) * 0.6;
          const len = (12 + 14 * rnd()) * (0.8 + 0.1 * P) * (0.6 + 0.4 * ff);
          const e = { x: at.x + Math.cos(ang) * len, y: at.y + Math.sin(ang) * len };
          segs.push({ x1: at.x, y1: at.y, x2: e.x, y2: e.y, b: 0.15 + 0.4 * (len / 40) });
          for (const u of [0.4, 0.7]) {
            const m = { x: at.x + (e.x - at.x) * u, y: at.y + (e.y - at.y) * u };
            for (const sgn of [-1, 1]) {
              const a2 = ang + sgn * 1.05;
              const l2 = len * 0.32 * (1.1 - u);
              segs.push({ x1: m.x, y1: m.y, x2: m.x + Math.cos(a2) * l2, y2: m.y + Math.sin(a2) * l2, b: Math.min(1, 0.3 + 0.5 * u) });
            }
          }
        }
      }
      // трещины хруста: зигзаги от точки
      const o = inside ? at : { x: q0.x + q0.nx * 3, y: q0.y + q0.ny * 3 };
      /** @type {Vec[][]} */
      const cracks = [];
      const nc = 3 + Math.round(rnd() * 2);
      for (let j = 0; j < nc; j++) {
        let ang = rnd() * TAU;
        /** @type {Vec[]} */
        const pts = [o];
        let p = o;
        const steps = 3 + Math.round(rnd() * 2);
        for (let s = 0; s < steps; s++) {
          ang += (rnd() - 0.5) * 1.1;
          const l = 6 + 7 * rnd();
          p = { x: p.x + Math.cos(ang) * l, y: p.y + Math.sin(ang) * l };
          pts.push(p);
        }
        cracks.push(pts);
      }
      const grow = it.o.grow ?? 400;
      it.data = { segs, q: inside ? at : q0, R: Math.max(r.w, r.h) * (0.5 + 0.5 * ff), cracks, crackT: lock ? lock.crack : grow + 180, locked: !!lock };
    },
    draw(ctx, it, env) {
      const { K, f } = it.o;
      const { segs, q, R, cracks, crackT } = it.data;
      const t = it.t;
      const g = env.still ? 1 : clamp01(t / Math.max(1, it.o.grow));
      const hold = crackT + 160;
      let a = t < hold ? 1 : Math.pow(clamp01(1 - (t - hold) / Math.max(1, it.life - hold)), 1.3);
      a *= Math.min(1, f * 1.2);
      // плёнка инея (светлая)
      glowDisc(ctx, q, R * ease(g), [
        [0, [226, 242, 255], 0.28 * a],
        [0.6, K.glow, 0.13 * a],
        [1, K.glow, 0],
      ]);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (const s of segs) {
        if (s.b > g) continue;
        const u = clamp01((g - s.b) / 0.08);
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x1 + (s.x2 - s.x1) * u, s.y1 + (s.y2 - s.y1) * u);
      }
      ctx.lineWidth = 3;
      ctx.strokeStyle = col(K.glow, 0.28 * a);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.strokeStyle = col(K.core, 0.92 * a);
      ctx.stroke();
      if (t >= crackT) {
        ctx.beginPath();
        for (const c of cracks) poly(ctx, c);
        ctx.lineWidth = 3.4;
        ctx.strokeStyle = col(K.glow, 0.3 * a);
        ctx.stroke();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = col([255, 255, 255], 0.95 * a);
        ctx.stroke();
      }
    },
  },

  // Электричество: рамка заряжена и светится, по ней бегут короткие искры.
  charge: {
    clip: true,
    draw(ctx, it, env) {
      const { K, f } = it.o;
      const { r, rad } = bodyRect(it, env);
      const k = it.t / it.life;
      const a = Math.pow(1 - k, 2) * Math.min(1, f);
      ctx.globalCompositeOperation = 'lighter';
      bodyPath(ctx, r, rad, 1);
      ctx.lineWidth = 7;
      ctx.strokeStyle = col(K.glow, 0.32 * a);
      ctx.stroke();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = col(K.core, 0.85 * a);
      ctx.stroke();
      if (env.still || k > 0.7) return;
      const per = perim(r, 2);
      const rnd = seeded((it.o.seed ?? 1) * 31 + Math.floor(it.t / 45));
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = col(K.core, 0.95 * a * (1 - k / 0.7));
      ctx.beginPath();
      for (let c = 0; c < 3; c++) {
        const s = rnd() * per.total;
        const len = 16 + 22 * rnd();
        for (let u = 0; u <= len; u += 4) {
          const p = per.at(s + u);
          const j = (rnd() - 0.5) * 5;
          const x = p.x + p.nx * (2 + j);
          const y = p.y + p.ny * (2 + j);
          if (u === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    },
  },

  // Звук: край тела звенит — блестит в такт своим колебаниям и стихает вместе с ними.
  chime: {
    clip: true,
    draw(ctx, it, env) {
      const { K, f } = it.o;
      const b = /** @type {import('./world.js').Body} */ (it.body);
      const { r, rad } = bodyRect(it, env);
      const k = it.t / it.life;
      const p = b.p;
      const v = clamp01(
        (Math.hypot(p[CH.X], p[CH.Y]) / (b.k.move || 1)) * 1.2 +
          Math.abs(p[CH.R]) / (b.k.rot || 1) +
          ((Math.abs(p[CH.TX]) + Math.abs(p[CH.TY])) / (b.k.tilt || 1)) * 0.8,
      );
      const a = (env.still ? 0.5 : 0.2 + 0.8 * v) * Math.pow(1 - k, 0.8) * Math.min(1, f * 1.3);
      ctx.globalCompositeOperation = 'lighter';
      // звон идёт по телу волнами внутрь: три вложенных контура бегут от края
      // к середине (не сплошная рамка, как у молнии)
      const deep = Math.min(22, Math.min(r.w, r.h) * 0.22);
      for (let i = 0; i < 3; i++) {
        const ph = env.still ? i / 3 : (it.t * 0.05 + (i * deep) / 3) % deep;
        const u = ph / deep;
        bodyPath(ctx, r, rad, 1 + ph);
        ctx.lineWidth = 1.6 - 0.6 * u;
        ctx.strokeStyle = col(K.core, 0.8 * a * (1 - u));
        ctx.stroke();
      }
      bodyPath(ctx, r, rad, 1);
      ctx.lineWidth = 4;
      ctx.strokeStyle = col(K.glow, 0.22 * a);
      ctx.stroke();
    },
  },

  // Кислота: от точки расползается разъедание — пятно с неровной светлой
  // кромкой, по кромке шипят и лопаются пузырьки, вокруг брызги-оспинки.
  acid: {
    clip: true,
    init(it, env) {
      const { P, f, at } = it.o;
      const r = /** @type {Rect} */ (it.body?.rect);
      const rnd = it.rand;
      const ff = Math.min(1, f);
      const q = insideR(r, at) ? at : nearestR(r, at);
      /** неровный край: три волны с разными фазами */
      const edge = () => {
        const ph = [rnd() * TAU, rnd() * TAU, rnd() * TAU];
        const am = [0.1 + 0.08 * rnd(), 0.07 + 0.05 * rnd(), 0.04 + 0.03 * rnd()];
        return (/** @type {number} */ a) => 1 + am[0] * Math.sin(3 * a + ph[0]) + am[1] * Math.sin(5 * a + ph[1]) + am[2] * Math.sin(9 * a + ph[2]);
      };
      const spots = [{ x: q.x, y: q.y, R: (10 + 3.2 * P) * (0.55 + 0.45 * ff), d: 0, e: edge() }];
      const ns = Math.round((2 + 0.7 * P) * ff * (env.low ? 0.6 : 1));
      for (let i = 0; i < ns; i++) {
        const a = rnd() * TAU;
        const dist = spots[0].R * (1.5 + 1.3 * rnd());
        spots.push({ x: q.x + Math.cos(a) * dist, y: q.y + Math.sin(a) * dist, R: 2.2 + 2.8 * rnd(), d: 60 + 220 * rnd(), e: edge() });
      }
      const fizz = [];
      const nf = Math.round((7 + 2 * P) * ff * (env.low ? 0.5 : 1));
      for (let i = 0; i < nf; i++) {
        fizz.push({ s: rnd() < 0.75 ? 0 : 1 + Math.floor(rnd() * (spots.length - 1)), a: rnd() * TAU, st: 120 + rnd() * it.life * 0.5, dur: 240 + 220 * rnd(), rad: 0.8 + 1.2 * rnd() });
      }
      const pits = [];
      const m = 5 + Math.round(3 * rnd());
      for (let i = 0; i < m; i++) {
        const a = rnd() * TAU;
        pits.push({ a, u: Math.sqrt(rnd()) * 0.75, rx: 0.9 + 1.4 * rnd(), ry: 0.7 + 0.9 * rnd(), rot: rnd() * Math.PI });
      }
      it.data = { spots, fizz, pits };
    },
    draw(ctx, it, env) {
      const { K, f } = it.o;
      const { spots, fizz, pits } = it.data;
      const k = it.t / it.life;
      let a = k < 0.5 ? 1 : Math.pow(1 - (k - 0.5) / 0.5, 1.2);
      a *= Math.min(1, f);
      const grow = Math.max(1, it.o.grow);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineJoin = 'round';
      /** радиус пятна сейчас: быстро разъедает, потом медленно ползёт */
      const radOf = (/** @type {any} */ sp) => {
        const tt = it.t - sp.d;
        if (tt <= 0) return 0;
        if (env.still) return sp.R;
        return sp.R * (ease(tt / grow) * 0.85 + 0.15 * clamp01((tt - grow) / 1600));
      };
      for (const sp of spots) {
        const R = radOf(sp);
        if (R < 0.5) continue;
        ctx.beginPath();
        for (let i = 0; i <= 36; i++) {
          const an = (i / 36) * TAU;
          const rr = R * sp.e(an);
          const x = sp.x + Math.cos(an) * rr;
          const y = sp.y + Math.sin(an) * rr;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        // травлёная середина светлее к кромке, кромка яркая и мягкая: края разъедания
        // на слабом телефоне ровная заливка и без широкой мягкой кромки
        if (env.low) ctx.fillStyle = col(K.glow, 0.2 * a);
        else {
          const gf = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, R * 1.25);
          gf.addColorStop(0, col(K.core, 0.1 * a));
          gf.addColorStop(0.8, col(K.glow, 0.24 * a));
          gf.addColorStop(1, col(K.glow, 0.3 * a));
          ctx.fillStyle = gf;
        }
        ctx.fill();
        if (!env.low) {
          ctx.lineWidth = 6;
          ctx.strokeStyle = col(K.glow, 0.1 * a);
          ctx.stroke();
        }
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = col(mix(K.glow, K.core, 0.5), 0.6 * a);
        ctx.stroke();
      }
      // оспинки внутри главного пятна
      const S0 = spots[0];
      const R0 = radOf(S0);
      ctx.fillStyle = col(K.core, 0.45 * a);
      for (const p of pits) {
        const rr = R0 * p.u;
        if (rr < 1) continue;
        ctx.beginPath();
        ctx.ellipse(S0.x + Math.cos(p.a) * rr, S0.y + Math.sin(p.a) * rr, p.rx, p.ry, p.rot, 0, TAU);
        ctx.fill();
      }
      if (env.still) return;
      // шипение: пузырьки на кромке растут и лопаются
      ctx.lineWidth = 0.9;
      for (const b of fizz) {
        const tt = it.t - b.st;
        if (tt < 0 || tt > b.dur + 120) continue;
        const sp = spots[b.s];
        const R = radOf(sp);
        if (R < 1) continue;
        const rr = R * sp.e(b.a);
        const x = sp.x + Math.cos(b.a) * rr;
        const y = sp.y + Math.sin(b.a) * rr - 2 * clamp01(tt / b.dur);
        if (tt <= b.dur) {
          ctx.strokeStyle = col(K.core, 0.85 * a);
          ctx.beginPath();
          ctx.arc(x, y, b.rad * (0.5 + 0.5 * ease(tt / b.dur)), 0, TAU);
          ctx.stroke();
        } else {
          const pp = (tt - b.dur) / 120;
          ctx.strokeStyle = col(K.core, 0.7 * a * (1 - pp));
          ctx.beginPath();
          ctx.arc(x, y, b.rad * (1 + pp), 0, TAU);
          ctx.stroke();
        }
      }
    },
  },

  // Яд: зелёная плёнка ползёт по краю, у нижнего края поднимаются пузырьки и лопаются.
  film: {
    clip: true,
    init(it, env) {
      const { P, f, at } = it.o;
      const r = /** @type {Rect} */ (it.body?.rect);
      const rnd = it.rand;
      const per = perim(r, 1.5);
      const q = per.at(per.near(at));
      const ff = Math.min(1, f);
      const n = Math.round((4 + 1.5 * P) * ff * (env.low ? 0.5 : 1));
      const bubbles = [];
      for (let i = 0; i < n; i++) {
        bubbles.push({
          x: r.x + 6 + rnd() * (r.w - 12),
          y: r.y + r.h - 4 - rnd() * 8,
          rise: 10 + 14 * rnd(),
          st: 120 + rnd() * it.life * 0.5,
          dur: 500 + 400 * rnd(),
          rad: 1.3 + 1.8 * rnd(),
          ph: rnd() * TAU,
        });
      }
      it.data = { q, R: Math.max(r.w, r.h) * (0.6 + 0.5 * ff), bubbles };
    },
    draw(ctx, it, env) {
      const { K, f } = it.o;
      const { q, R, bubbles } = it.data;
      const { r, rad } = bodyRect(it, env);
      const k = it.t / it.life;
      const g = env.still ? 1 : ease(it.t / Math.max(1, it.o.grow));
      let a = k < 0.5 ? 1 : Math.pow(1 - (k - 0.5) / 0.5, 1.3);
      a *= Math.min(1, f);
      const gr = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, Math.max(2, R * g));
      gr.addColorStop(0, col(K.glow, 0.36 * a));
      gr.addColorStop(0.65, col(K.glow, 0.2 * a));
      gr.addColorStop(1, col(K.glow, 0));
      ctx.strokeStyle = gr;
      bodyPath(ctx, r, rad, 1.5);
      ctx.lineWidth = 18;
      ctx.stroke();
      ctx.globalCompositeOperation = 'lighter';
      const gr2 = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, Math.max(2, R * g));
      gr2.addColorStop(0, col(K.core, 0.7 * a));
      gr2.addColorStop(1, col(K.core, 0));
      ctx.strokeStyle = gr2;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      if (env.still) return;
      ctx.lineWidth = 1;
      for (const bb of bubbles) {
        const tt = it.t - bb.st;
        if (tt < 0 || tt > bb.dur + 140) continue;
        const u = clamp01(tt / bb.dur);
        const y = bb.y - bb.rise * ease(u);
        const x = bb.x + Math.sin(tt / 90 + bb.ph) * 1.2;
        if (tt <= bb.dur) {
          ctx.strokeStyle = col(K.core, 0.8 * a);
          ctx.beginPath();
          ctx.arc(x, y, bb.rad, 0, TAU);
          ctx.stroke();
          ctx.fillStyle = col(K.core, a);
          ctx.beginPath();
          ctx.arc(x - bb.rad * 0.35, y - bb.rad * 0.35, 0.55, 0, TAU);
          ctx.fill();
        } else {
          const pp = (tt - bb.dur) / 140;
          ctx.strokeStyle = col(K.core, 0.7 * a * (1 - pp));
          ctx.beginPath();
          ctx.arc(x, y, bb.rad * (1 + 0.9 * pp), 0, TAU);
          ctx.stroke();
        }
      }
    },
  },

  // Некротическая энергия: жизнь уходит из тела. В точке удара прорываются
  // короткие трещины, и оттуда призрачные мятные струи стекают вниз,
  // ветвятся, как жилы, у нижнего края растекаются. Светятся только сами
  // струи: ни ореола, ни вспышки, ни искр (Алексей: «трещина светится сама
  // по себе, а не создаёт целое освещение»). Тело под ними бледнеет
  // (светло-серая пелена, без темноты), потом всё гаснет.
  wither: {
    clip: true,
    init(it, env) {
      const { P, f, at } = it.o;
      const r = /** @type {Rect} */ (it.body?.rect);
      const rnd = it.rand;
      const ff = Math.min(1, f);
      const c0 = insideR(r, at) ? at : nearestR(r, at);
      const c = { x: Math.min(r.x + r.w - 4, Math.max(r.x + 4, c0.x)), y: Math.min(r.y + r.h - 6, Math.max(r.y + 4, c0.y)) };
      /** @type {{x1: number, y1: number, x2: number, y2: number, s: number, w: number}[]} */
      const segs = [];
      /** @type {{s: number, end: number, pts: number[]}[]} головки струй: путь, по которому бежит капля */
      const heads = [];
      const bottom = r.y + r.h - 1.5;
      const step = env.low ? 5 : 3.5;
      /**
       * Струя: течёт вниз (тяга к низу), петляет, ветвится, у нижнего края
       * растекается в обе стороны.
       * @param {number} x @param {number} y @param {number} h @param {number} s0 @param {number} L @param {number} w0 @param {number} depth
       */
      const stream = (x, y, h, s0, L, w0, depth) => {
        const ph = rnd() * TAU;
        const pts = [x, y];
        let d = 0;
        for (; d < L; d += step) {
          h += (Math.PI / 2 - h) * 0.07 + (rnd() - 0.5) * 0.6;
          const nx = Math.min(r.x + r.w - 1, Math.max(r.x + 1, x + Math.cos(h) * step));
          const ny = y + Math.sin(h) * step;
          // жидкость: толщина гуляет, к концу струя худеет
          const w = w0 * (0.72 + 0.34 * Math.sin(d * 0.16 + ph)) * (1 - 0.45 * (d / L));
          segs.push({ x1: x, y1: y, x2: nx, y2: Math.min(ny, bottom), s: s0 + d, w });
          x = nx;
          y = ny;
          pts.push(x, Math.min(y, bottom));
          if (y >= bottom) {
            // дошла до низа: лужица растекается по краю в обе стороны
            for (const sg of [-1, 1]) {
              let px = x;
              const len = 6 + 14 * rnd() * ff;
              for (let e = 0; e < len; e += step) {
                const qx = Math.min(r.x + r.w - 2, Math.max(r.x + 2, px + sg * step));
                segs.push({ x1: px, y1: bottom, x2: qx, y2: bottom, s: s0 + d + e, w: w * (1 - e / len) * 0.9 });
                px = qx;
              }
            }
            break;
          }
          if (depth < 2 && rnd() < 0.07) {
            const sg = rnd() < 0.5 ? -1 : 1;
            stream(x, y, h + sg * (0.5 + 0.5 * rnd()), s0 + d, (L - d) * (0.35 + 0.4 * rnd()), w0 * 0.55, depth + 1);
          }
        }
        heads.push({ s: s0, end: s0 + d, pts });
      };
      // прорыв: короткие светлые трещины во все стороны от точки
      const nb = 5 + Math.round(rnd() * 2);
      for (let i = 0; i < nb; i++) {
        let h = (i / nb) * TAU + (rnd() - 0.5) * 0.7;
        let x = c.x;
        let y = c.y;
        const L = (8 + 10 * rnd()) * (0.5 + 0.5 * ff);
        for (let d = 0; d < L; d += 3) {
          h += (rnd() - 0.5) * 0.9;
          const nx = x + Math.cos(h) * 3;
          const ny = y + Math.sin(h) * 3;
          segs.push({ x1: x, y1: y, x2: nx, y2: ny, s: d * 0.5, w: 1.7 * (1 - d / L) + 0.4 });
          x = nx;
          y = ny;
        }
      }
      // под прямым ударом струи стекают до низа и растекаются; у соседей
      // свет только просачивается от ближнего края короткими жилами
      const room = bottom - c.y;
      const direct = ff > 0.999;
      const n = direct ? 4 + Math.round(rnd()) : 1 + Math.round(rnd() * ff);
      for (let i = 0; i < n; i++) {
        const h = Math.PI / 2 + ((i + 0.5) / n - 0.5) * (direct ? 2 : 2.8) + (rnd() - 0.5) * 0.5;
        const L = direct ? Math.max(20, room * (1.1 + 0.5 * rnd()) + 30) : (18 + 26 * rnd()) * ff;
        stream(c.x, c.y, h, 4, L, (1.5 + 0.35 * P) * (0.7 + 0.3 * ff) * (0.75 + 0.5 * rnd()), 0);
      }
      it.data = { c, R: Math.hypot(r.w, r.h) * 1.05, segs, heads, step };
    },
    draw(ctx, it, env) {
      const { K, f } = it.o;
      const { c, R, segs, heads, step } = it.data;
      const { r } = bodyRect(it, env);
      const t = it.t;
      const k = t / it.life;
      let a = k < 0.5 ? 1 : Math.pow(1 - (k - 0.5) / 0.5, 1.1);
      a *= Math.min(1, f * 1.1);
      const g = env.still ? 1 : ease(t / Math.max(1, it.o.grow));
      // пелена: цвет уходит пятном от точки, светло-серая
      const gr = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, Math.max(2, R * g));
      gr.addColorStop(0, col([234, 238, 236], 0.32 * a));
      gr.addColorStop(0.7, col([214, 224, 220], 0.2 * a));
      gr.addColorStop(1, col([214, 224, 220], 0));
      ctx.fillStyle = gr;
      ctx.fillRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
      // сколько пути прошёл свет: рывок прорыва, потом стекает с разгоном
      const ts = t / 1000;
      const D = env.still ? 1e9 : 150 * ts + 140 * ts * ts;
      // струи рисуются обычным наложением, без сложения света: светятся
      // сами, вокруг не светлеет
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // три толщины, у каждой свои проходы: тело струи и светлая сердцевина
      const BW = [0.8, 1.6, 2.6];
      const paths = BW.map(() => new Path2D());
      for (const sg of segs) {
        if (sg.s > D) continue;
        const u = clamp01((D - sg.s) / 3.5);
        const bi = sg.w < 1.15 ? 0 : sg.w < 2.05 ? 1 : 2;
        paths[bi].moveTo(sg.x1, sg.y1);
        paths[bi].lineTo(sg.x1 + (sg.x2 - sg.x1) * u, sg.y1 + (sg.y2 - sg.y1) * u);
      }
      for (let bi = 0; bi < 3; bi++) {
        const bw = BW[bi];
        ctx.lineWidth = bw;
        ctx.strokeStyle = col(K.glow, 0.85 * a);
        ctx.stroke(paths[bi]);
        if (bi > 0) {
          ctx.lineWidth = bw * 0.38;
          ctx.strokeStyle = col(K.core, 0.95 * a);
          ctx.stroke(paths[bi]);
        }
      }
      if (env.still) return;
      // капля света на конце бегущей струи
      for (const h of heads) {
        const run = D - h.s;
        const len = h.end - h.s;
        if (run <= 0 || run >= len) continue;
        const j = Math.min(h.pts.length / 2 - 1, Math.floor(run / step));
        const x = h.pts[j * 2];
        const y = h.pts[j * 2 + 1];
        ctx.fillStyle = col(K.core, 0.9 * a);
        ctx.beginPath();
        ctx.arc(x, y, 1.1, 0, TAU);
        ctx.fill();
      }
    },
  },

  // Некротическая энергия, вариант «руки» (пробный, стенд ?necro=hands):
  // из-под нижнего края тела в беспорядке вылезают призрачные руки из тех же
  // светящихся мятных линий, тянутся вверх, скрючивают пальцы, хватают и
  // уходят обратно. Тело бледнеет (светло-серая пелена). Без ореола и
  // сложения света: светятся сами линии.
  hands: {
    clip: true,
    init(it, env) {
      const { P, f } = it.o;
      const r = /** @type {Rect} */ (it.body?.rect);
      const rnd = it.rand;
      const ff = Math.min(1, f);
      const direct = ff > 0.999;
      const n = direct ? 3 + (P >= 4 ? 1 : 0) : rnd() < ff * 0.9 ? 1 : 0;
      const hs = [];
      for (let i = 0; i < n; i++) {
        // места по ширине вразброс, но не друг на друге
        const slot = (i + 0.5) / n;
        const x = r.x + r.w * (0.12 + 0.76 * (slot + (rnd() - 0.5) * (0.6 / n)));
        const S = (20 + 4 * P) * (direct ? 0.85 + 0.3 * rnd() : 0.7 + 0.2 * rnd()) * Math.min(1, r.w / 100 + 0.2);
        hs.push({
          x,
          S,
          H: r.h * (direct ? 0.24 + 0.3 * rnd() : 0.18 + 0.12 * rnd()),
          // первая рука сразу, остальные вразнобой
          tb: (direct ? 0 : 140) + (i === 0 ? rnd() * 60 : 120 + rnd() * 600),
          life: 1150 + 450 * rnd(),
          tilt: (rnd() - 0.5) * 1.2,
          side: rnd() < 0.5 ? -1 : 1,
          spread: 0.8 + 0.5 * rnd(),
          ph: rnd() * TAU,
          jit: [0, 1, 2, 3, 4].map(() => (rnd() - 0.5) * 0.6),
          len: [0, 1, 2, 3].map(() => 0.85 + 0.3 * rnd()),
          vein: rnd() * TAU,
        });
      }
      const c = insideR(r, it.o.at) ? it.o.at : nearestR(r, it.o.at);
      it.data = { hs, c, R: Math.hypot(r.w, r.h) * 1.05 };
    },
    draw(ctx, it, env) {
      const { K, f } = it.o;
      const { hs, c, R } = it.data;
      const { r } = bodyRect(it, env);
      const t = it.t;
      const k = t / it.life;
      let a = k < 0.6 ? 1 : Math.pow(1 - (k - 0.6) / 0.4, 1.1);
      a *= Math.min(1, f * 1.1);
      const g = env.still ? 1 : ease(t / Math.max(1, it.o.grow));
      const gr = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, Math.max(2, R * g));
      gr.addColorStop(0, col([234, 238, 236], 0.32 * a));
      gr.addColorStop(0.7, col([214, 224, 220], 0.2 * a));
      gr.addColorStop(1, col([214, 224, 220], 0));
      ctx.fillStyle = gr;
      ctx.fillRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const bottom = r.y + r.h;
      for (const h of hs) {
        const ht = env.still ? 420 : t - h.tb;
        if (ht <= 0 || ht >= h.life) continue;
        // вылезает с небольшим перелётом, держится, уходит обратно вниз
        const up = ht < 380 ? 1 - Math.pow(1 - ht / 380, 3) * Math.cos((ht / 380) * 2.2) : 1;
        const down = ht > h.life - 420 ? ease((ht - (h.life - 420)) / 420) : 0;
        const e = Math.max(0, up - down);
        if (e <= 0.01) continue;
        // пальцы: раскрыты, пока лезет, потом скрючиваются и хватают
        const curl = env.still ? 0.8 : 0.15 + 0.8 * ease((ht - 240) / 240) + 0.1 * Math.sin(ht / 60 + h.ph) * (ht > 480 ? 1 : 0);
        const ang = h.tilt + (env.still ? 0 : 0.07 * Math.sin(ht / 95 + h.ph) * (1 - down));
        const S = h.S;
        const wx = h.x + Math.sin(ang) * h.H * e * 0.3;
        const wy = bottom + S * 0.55 - (h.H + S * 0.55) * e;
        const cs = Math.cos(ang);
        const sn = Math.sin(ang);
        /** из своих координат руки (вверх — минус y) в координаты тела @param {number} lx @param {number} ly */
        const P2 = (lx, ly) => ({ x: wx + (lx * h.side) * cs - ly * sn, y: wy + (lx * h.side) * sn + ly * cs });
        const ww = 0.26 * S;
        const FA = h.H + S * 1.2;
        // предплечье и ладонь: еле видимая призрачная плоть и светящийся контур
        const body = [P2(-0.17 * S, FA), P2(-ww / 2, 0), P2(-0.25 * S, -0.2 * S), P2(-0.22 * S, -0.42 * S), P2(0.22 * S, -0.42 * S), P2(0.25 * S, -0.2 * S), P2(ww / 2, 0), P2(0.17 * S, FA)];
        ctx.beginPath();
        poly(ctx, body);
        ctx.closePath();
        ctx.fillStyle = col(K.glow, 0.1 * a);
        ctx.fill();
        // жилы по предплечью — тот же материал, что у струй
        const veins = new Path2D();
        for (const vx of [-0.05, 0.06]) {
          for (let y = FA; y > -0.3 * S; y -= 3) {
            const p = P2(vx * S + Math.sin(y * 0.18 + h.vein + vx * 30) * 0.035 * S, y);
            if (y === FA) veins.moveTo(p.x, p.y);
            else veins.lineTo(p.x, p.y);
          }
        }
        const fingers = new Path2D();
        const fl = [0.88, 1, 0.96, 0.74];
        for (let i = 0; i < 4; i++) {
          let p = P2((-0.18 + 0.12 * i) * S, -0.42 * S);
          let lp = { x: (-0.18 + 0.12 * i) * S, y: -0.42 * S };
          // направление в своих координатах: вверх с веером, сгибы к середине ладони
          let an = -Math.PI / 2 + (i - 1.5) * 0.24 * h.spread + h.jit[i];
          const toMid = i < 2 ? 1 : -1;
          fingers.moveTo(p.x, p.y);
          const segL = [0.3, 0.23, 0.18];
          for (let j = 0; j < 3; j++) {
            // костлявые пальцы: сгиб укорачивает дальние фаланги (палец загибается к нам)
            const L = segL[j] * S * fl[i] * h.len[i] * (j === 0 ? 1 : 1 - 0.45 * curl);
            lp = { x: lp.x + Math.cos(an) * L, y: lp.y + Math.sin(an) * L };
            p = P2(lp.x, lp.y);
            fingers.lineTo(p.x, p.y);
            an += toMid * curl * (0.5 + 0.3 * j) * (i === 1 || i === 2 ? 0.7 : 1);
          }
        }
        // большой палец сбоку
        {
          let lp = { x: 0.22 * S, y: -0.12 * S };
          let an = -Math.PI / 2 + 0.95 - curl * 0.55 + h.jit[4];
          let p = P2(lp.x, lp.y);
          fingers.moveTo(p.x, p.y);
          for (const L of [0.2 * S, 0.16 * S * (1 - 0.25 * curl)]) {
            lp = { x: lp.x + Math.cos(an) * L, y: lp.y + Math.sin(an) * L };
            p = P2(lp.x, lp.y);
            fingers.lineTo(p.x, p.y);
            an -= curl * 0.4;
          }
        }
        const outline = new Path2D();
        outline.moveTo(body[0].x, body[0].y);
        for (let i = 1; i < 4; i++) outline.lineTo(body[i].x, body[i].y);
        outline.moveTo(body[4].x, body[4].y);
        for (let i = 5; i < body.length; i++) outline.lineTo(body[i].x, body[i].y);
        const fw = Math.max(1.6, S * 0.075);
        ctx.lineWidth = fw;
        ctx.strokeStyle = col(K.glow, 0.85 * a);
        ctx.stroke(fingers);
        ctx.lineWidth = 1.3;
        ctx.stroke(outline);
        ctx.lineWidth = 0.9;
        ctx.strokeStyle = col(K.glow, 0.6 * a);
        ctx.stroke(veins);
        ctx.lineWidth = fw * 0.36;
        ctx.strokeStyle = col(K.core, 0.95 * a);
        ctx.stroke(fingers);
        ctx.lineWidth = 0.5;
        ctx.stroke(outline);
      }
    },
  },

  // Излучение: свет вспыхивает изнутри тела и угасает.
  radiance: {
    clip: true,
    draw(ctx, it, env) {
      const { K, f } = it.o;
      const { r, rad } = bodyRect(it, env);
      const k = it.t / it.life;
      const rise = env.still ? 1 : clamp01(it.t / Math.max(1, it.o.grow));
      const a = rise * Math.pow(1 - k, 1.5) * Math.min(1, f);
      const c = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
      ctx.globalCompositeOperation = 'lighter';
      glowDisc(ctx, c, Math.max(r.w, r.h) * 0.8, [
        [0, K.core, 0.62 * a],
        [0.5, K.glow, 0.26 * a],
        [1, K.glow, 0],
      ]);
      bodyPath(ctx, r, rad, 1);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = col(K.core, 0.75 * a);
      ctx.stroke();
    },
  },

  // Психическая энергия: два светлых двойника тела расходятся в стороны и сходятся.
  ghost: {
    clip: false,
    init(it) {
      const { P, f } = it.o;
      it.data = { A: (4 + 2 * P) * Math.min(1, f), side: it.rand() < 0.5 ? -1 : 1, d: 0 };
    },
    draw(ctx, it, env) {
      const { K, f } = it.o;
      const { A, side } = it.data;
      const { r, rad } = bodyRect(it, env);
      const k = it.t / it.life;
      const u = clamp01(it.t / (it.life * 0.85));
      const d = env.still ? 0 : A * Math.sin(Math.PI * u);
      it.data.d = d * side;
      const a = Math.min(1, f) * (1 - k * k * k);
      ctx.globalCompositeOperation = 'lighter';
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      for (const [c, sg] of /** @type {[RGB, number][]} */ ([
        [K.glow, 1],
        [K.core, -1],
      ])) {
        ctx.save();
        ctx.translate(cx + sg * side * d, cy - sg * d * 0.25);
        ctx.rotate((sg * side * d * 0.012) / Math.max(1, A) * 3);
        ctx.translate(-cx, -cy);
        bodyPath(ctx, r, rad, 0.5);
        ctx.fillStyle = col(c, 0.07 * a);
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = col(c, 0.55 * a);
        ctx.stroke();
        ctx.restore();
      }
    },
  },

  // ═══════════════ СВОБОДНЫЕ РИСУНКИ ═══════════════

  // Дробящий: широкое светлое кольцо пыли по столу от точки удара.
  quakeRing: {
    life: 560,
    draw(ctx, it, env) {
      if (env.still) return;
      const { K, P, x, y } = it.o;
      for (const st of [0, 90]) {
        const tt = it.t - st;
        if (tt < 0) continue;
        const u = clamp01(tt / (it.life - st));
        const R = 8 + (100 + 30 * P) * ease(u);
        ctx.lineWidth = 9 * (1 - u) + 1.2;
        ctx.strokeStyle = col(K.glow, (st ? 0.18 : 0.34) * Math.pow(1 - u, 1.6));
        ctx.beginPath();
        ctx.arc(x, y, R, 0, TAU);
        ctx.stroke();
      }
    },
  },

  // Дробящий: из точки удара вылетают светлые осколки и крошка, падают на стол.
  rubble: {
    life: 1500,
    init(it, env) {
      const { P, x, y } = it.o;
      const rnd = it.rand;
      const piece = (/** @type {boolean} */ big) => {
        const a = rnd() * TAU;
        const sp = (big ? 0.07 + 0.15 * rnd() : 0.09 + 0.22 * rnd()) * (0.85 + 0.08 * P);
        /** @type {number[]} */
        const shape = [];
        const m = 4 + Math.floor(rnd() * 3);
        for (let i = 0; i < m; i++) {
          const an = ((i + 0.25 + 0.5 * rnd()) / m) * TAU;
          const rr = 0.55 + 0.45 * rnd();
          shape.push(Math.cos(an) * rr, Math.sin(an) * rr);
        }
        return {
          x: x + Math.cos(a) * 5 * rnd(),
          y: y + Math.sin(a) * 3 * rnd(),
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp * 0.7,
          vz: (big ? 0.28 + 0.24 * rnd() : 0.2 + 0.35 * rnd()) * (0.85 + 0.08 * P),
          w: (rnd() - 0.5) * 0.03,
          wf: (rnd() < 0.5 ? -1 : 1) * (0.012 + 0.02 * rnd()),
          rot: rnd() * TAU,
          flip: rnd() * TAU,
          bounce: 0.3 + 0.15 * rnd(),
          life: 1100 + 350 * rnd(),
          d: rnd() * 40,
          size: big ? (4 + 5 * rnd()) * (0.85 + 0.07 * P) : 0.7 + 0.8 * rnd(),
          shape,
          ph: rnd() * 40,
        };
      };
      const n = Math.round((9 + 2 * P) * (env.low ? 0.5 : 1));
      const ps = [];
      for (let i = 0; i < n; i++) ps.push(piece(true));
      const cs = [];
      for (let i = 0; i < (env.low ? 6 : 14); i++) cs.push(piece(false));
      it.data = { ps, cs };
    },
    draw(ctx, it, env) {
      if (env.still) return;
      const { K } = it.o;
      for (const p of it.data.ps) {
        const s = flight(p, it.t);
        if (s.a <= 0.003) continue;
        const sx = 0.18 + 0.82 * Math.abs(Math.cos(s.flip));
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.scale(sx, 1);
        ctx.beginPath();
        for (let i = 0; i < p.shape.length; i += 2) ctx.lineTo(p.shape[i] * p.size, p.shape[i + 1] * p.size);
        ctx.closePath();
        ctx.restore();
        ctx.fillStyle = col(K.core, 0.7 * s.a);
        ctx.fill();
      }
      ctx.fillStyle = col(K.core, 1);
      for (const p of it.data.cs) {
        const s = flight(p, it.t);
        if (s.a <= 0.003) continue;
        ctx.globalAlpha = 0.8 * s.a;
        ctx.beginPath();
        ctx.arc(s.x, s.y, p.size, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
  },

  // Светлая пыль разлетается низко над столом.
  dustPuff: {
    life: 1000,
    init(it, env) {
      const { P, x, y, die } = it.o;
      const rnd = it.rand;
      const at = die ? { x: die.x + die.offX, y: die.y + die.offY + die.r * 0.55 } : { x, y };
      const n = Math.round((7 + 3 * P) * (env.low ? 0.5 : 1));
      const ps = [];
      for (let i = 0; i < n; i++) {
        const a = rnd() * TAU;
        const sp = 0.05 + 0.14 * rnd();
        ps.push({ x: at.x, y: at.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.55, r0: 1.2 + 1.6 * rnd(), life: 600 + 380 * rnd() });
      }
      it.data = { ps };
    },
    draw(ctx, it, env) {
      if (env.still) return;
      const { K } = it.o;
      const dt = env.dt;
      for (const p of it.data.ps) {
        const u = it.t / p.life;
        if (u >= 1) continue;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const dr = Math.exp(-dt / 240);
        p.vx *= dr;
        p.vy *= dr;
        ctx.fillStyle = col(K.glow, 0.55 * Math.pow(1 - u, 1.3));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r0 * (1 + 0.8 * u), 0, TAU);
        ctx.fill();
      }
    },
  },

  // Колющий: тонкая светлая игла влетает в точку, на месте укола — вспышка-кольцо.
  needle: {
    life: 320,
    init(it) {
      const { P, x, y, dir } = it.o;
      const rnd = it.rand;
      let ux = dir ? dir.x : 0.55 + 0.25 * (rnd() - 0.5);
      let uy = dir ? dir.y : 0.85;
      const l = Math.hypot(ux, uy) || 1;
      ux /= l;
      uy /= l;
      const L = 70 + 15 * P;
      it.data = { ux, uy, L, tail: { x: x - ux * L, y: y - uy * L } };
    },
    draw(ctx, it, env) {
      const { K, x, y } = it.o;
      const { ux, uy, L, tail } = it.data;
      const T = 60;
      const head = env.still ? 1 : clamp01(it.t / T);
      const tl = Math.max(0, head - 0.6);
      const fade = it.t < T ? 1 : Math.pow(clamp01(1 - (it.t - T) / (it.life - T)), 1.5);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tail.x + ux * L * tl, tail.y + uy * L * tl);
      ctx.lineTo(tail.x + ux * L * head, tail.y + uy * L * head);
      ctx.lineWidth = 4;
      ctx.strokeStyle = col(K.glow, 0.3 * fade);
      ctx.stroke();
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = col(K.core, 0.95 * fade);
      ctx.stroke();
      if (it.t >= T && !env.still) {
        const u = clamp01((it.t - T) / (it.life - T));
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = col(K.core, 0.6 * (1 - u));
        ctx.beginPath();
        ctx.arc(x, y, 4 + 10 * u, 0, TAU);
        ctx.stroke();
      }
    },
  },

  // Рубящий: росчерк клинка, голова бежит по дуге, хвост гаснет.
  streak: {
    life: 420,
    draw(ctx, it, env) {
      const { K, line, ctrl } = it.o;
      const T = 110;
      const u = env.still ? 1 : clamp01(it.t / T);
      const tail = Math.max(0, u - 0.6);
      const fade = it.t < T ? 1 : Math.pow(clamp01(1 - (it.t - T) / (it.life - T)), 1.4);
      /** @param {number} s */
      const at = (s) => ({
        x: (1 - s) * (1 - s) * line.a.x + 2 * (1 - s) * s * ctrl.x + s * s * line.b.x,
        y: (1 - s) * (1 - s) * line.a.y + 2 * (1 - s) * s * ctrl.y + s * s * line.b.y,
      });
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i <= 18; i++) {
        const p = at(tail + ((u - tail) * i) / 18);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      for (const [lw, c, al] of /** @type {[number, RGB, number][]} */ ([
        [11, K.glow, 0.16],
        [4.5, K.glow, 0.5],
        [1.6, K.core, 0.95],
      ])) {
        ctx.lineWidth = lw;
        ctx.strokeStyle = col(c, al * fade);
        ctx.stroke();
      }
    },
  },

  // Огонь: искры летят вверх и остывают (светлое → тёплое → гаснет).
  sparks: {
    life: 1000,
    init(it, env) {
      const { P, x, y, die } = it.o;
      const rnd = it.rand;
      const at = die ? dieAt(die) : { x, y };
      const n = Math.round((die ? 6 + 2 * P : 8 + 4 * P) * (env.low ? 0.5 : 1));
      const ps = [];
      for (let i = 0; i < n; i++) {
        ps.push({
          x: at.x + (rnd() - 0.5) * (die ? die.r : 10),
          y: at.y - (die ? die.r * 0.4 : 0),
          vx: (rnd() - 0.5) * 0.26,
          vy: -(0.1 + 0.3 * rnd()),
          life: 450 + 500 * rnd(),
          born: rnd() * 80,
        });
      }
      it.data = { ps };
    },
    draw(ctx, it, env) {
      if (env.still) return;
      const { K } = it.o;
      const dt = env.dt;
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.lineWidth = 1.3;
      for (const p of it.data.ps) {
        const age = it.t - p.born;
        if (age < 0 || age > p.life) continue;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy -= 0.00008 * dt;
        p.vx *= Math.exp(-dt / 600);
        const u = age / p.life;
        ctx.strokeStyle = col(mix(K.core, K.glow, u * 1.3), Math.pow(1 - u, 1.1));
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 16, p.y - p.vy * 16);
        ctx.stroke();
      }
    },
  },

  // Электричество: дуги перескакивают с тела под ударом на соседей.
  arcs: {
    life: 420,
    init(it) {
      const { target, P } = it.o;
      const world = it.o.world;
      /** @type {import('./world.js').Body[]} */
      const near = [];
      if (target && world) {
        const sibs = world.bodies.filter((/** @type {any} */ b) => b !== target && !b.k.fixed && b.parent === target.parent);
        sibs.sort((/** @type {any} */ a, /** @type {any} */ b) => gapOf(a.rect, target.rect) - gapOf(b.rect, target.rect));
        near.push(...sibs.slice(0, 2 + (P >= 4 ? 1 : 0)));
      }
      it.data = { near };
      it.life = 380 + 60 * P;
    },
    draw(ctx, it, env) {
      const { K, target, x, y, seed } = it.o;
      const k = it.t / it.life;
      const a = env.still ? 0.8 * (1 - k) : Math.pow(1 - k, 1.2);
      const rnd = seeded((seed ?? 1) * 977 + (env.still ? 0 : Math.floor(it.t / 40)));
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      /** @type {Vec[]} */
      const ends = [];
      if (target) {
        const Mt = env.mat(target);
        for (const nb of it.data.near) {
          const Mn = env.mat(nb);
          const c1 = nearestR(target.rect, { x: nb.rect.x + nb.rect.w / 2, y: nb.rect.y + nb.rect.h / 2 });
          const c2 = nearestR(nb.rect, { x: target.rect.x + target.rect.w / 2, y: target.rect.y + target.rect.h / 2 });
          const p1 = apply(Mt, c1);
          const p2 = apply(Mn, c2);
          poly(ctx, bolt(p1, p2, rnd, Math.hypot(p2.x - p1.x, p2.y - p1.y) * 0.22 + 4));
          ends.push(p1, p2);
        }
      }
      // искра в самой точке удара
      for (let i = 0; i < 2; i++) {
        const ang = rnd() * TAU;
        const L = 14 + 12 * rnd();
        poly(ctx, bolt({ x, y }, { x: x + Math.cos(ang) * L, y: y + Math.sin(ang) * L }, rnd, 4));
      }
      ctx.lineWidth = 5;
      ctx.strokeStyle = col(K.glow, 0.32 * a);
      ctx.stroke();
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = col(K.core, 0.95 * a);
      ctx.stroke();
      ctx.fillStyle = col(K.core, 0.8 * a);
      for (const e of ends) {
        ctx.beginPath();
        ctx.arc(e.x, e.y, 2.2, 0, TAU);
        ctx.fill();
      }
    },
  },

  // Звук: три тонких кольца бегут от точки.
  rings: {
    life: 900,
    init(it) {
      const { P } = it.o;
      const R = Math.min(560, (110 + 30 * P) * 2.1);
      it.data = { R };
      it.life = Math.min(1000, R / 0.95 + 160);
    },
    draw(ctx, it, env) {
      if (env.still) return;
      const { K, x, y } = it.o;
      const { R } = it.data;
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineWidth = 2;
      for (const st of [0, 70, 140]) {
        const tt = it.t - st;
        if (tt < 0) continue;
        const rr = 6 + 0.95 * tt;
        if (rr > R) continue;
        ctx.strokeStyle = col(K.core, 0.45 * Math.pow(1 - rr / R, 1.3));
        ctx.beginPath();
        ctx.arc(x, y, rr, 0, TAU);
        ctx.stroke();
      }
    },
  },

  // Кислота: светлый пар поднимается клубами.
  steam: {
    life: 1700,
    init(it, env) {
      const { P, x, y, die } = it.o;
      const rnd = it.rand;
      const at = die ? dieAt(die) : { x, y };
      const n = Math.round((4 + P) * (env.low ? 0.6 : 1));
      const ps = [];
      for (let i = 0; i < n; i++) {
        ps.push({
          x: at.x + (rnd() - 0.5) * 14,
          y: at.y - (die ? die.r * 0.3 : 0),
          vx: (rnd() - 0.5) * 0.03,
          vy: -(0.025 + 0.035 * rnd()),
          r0: 3 + 2 * rnd(),
          born: rnd() * 300,
          life: 900 + 500 * rnd(),
          ph: rnd() * TAU,
        });
      }
      it.data = { ps };
    },
    draw(ctx, it, env) {
      if (env.still) return;
      for (const p of it.data.ps) {
        const age = it.t - p.born;
        if (age < 0 || age > p.life) continue;
        const u = age / p.life;
        const px = p.x + p.vx * age + Math.sin(age / 260 + p.ph) * 3;
        const py = p.y + p.vy * age;
        const a = 0.24 * (u < 0.2 ? u / 0.2 : (1 - u) / 0.8);
        glowDisc(ctx, { x: px, y: py }, p.r0 * (1 + 2.2 * u), [
          [0, [238, 246, 234], a],
          [1, [238, 246, 234], 0],
        ]);
      }
    },
  },

  // Излучение: мягкие лучи света из тела (или кубика) наружу — тонкие
  // светлые полосы с ореолом, чуть поворачиваются, по ним летят искорки;
  // в середине короткий крестовой блик.
  rays: {
    life: 900,
    init(it, env) {
      const { P } = it.o;
      const rnd = it.rand;
      const n = 7 + Math.round(P / 2);
      const rs = [];
      for (let i = 0; i < n; i++) {
        rs.push({ a: (i / n) * TAU + (rnd() - 0.5) * 0.5, w: 1 + 1.4 * rnd(), l: 0.65 + 0.6 * rnd(), d: rnd() * 70 });
      }
      const motes = [];
      const m = Math.round((6 + P) * (env.low ? 0.5 : 1));
      for (let i = 0; i < m; i++) motes.push({ a: rnd() * TAU, v: 0.6 + 0.5 * rnd(), st: rnd() * 160, s: 0.7 + 0.9 * rnd() });
      it.data = { rs, motes, twist: (rnd() < 0.5 ? -1 : 1) * 0.12 };
    },
    draw(ctx, it, env) {
      const { K, f, P, die } = it.o;
      const k = it.t / it.life;
      const rise = env.still ? 1 : clamp01(it.t / 90);
      const a = rise * Math.pow(1 - k, 1.5) * Math.min(1, f ?? 1);
      /** @type {Vec} */
      let c;
      let r0;
      let L;
      if (die) {
        c = dieAt(die);
        r0 = die.r * 0.55;
        L = die.r * 2.8;
      } else {
        const r = /** @type {Rect} */ (it.body?.rect);
        c = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
        r0 = Math.min(r.w, r.h) * 0.18;
        L = Math.max(r.w, r.h) * 0.8 + 14 + 6 * P;
      }
      const spin = env.still ? 0 : it.data.twist * ease(k);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (const ray of it.data.rs) {
        const tt = it.t - ray.d;
        if (tt < 0 && !env.still) continue;
        const an = ray.a + spin;
        const cs = Math.cos(an);
        const sn = Math.sin(an);
        const len = L * ray.l * (env.still ? 1 : 0.35 + 0.65 * ease(tt / 220));
        const bx = c.x + cs * r0;
        const by = c.y + sn * r0;
        const tx = c.x + cs * len;
        const ty = c.y + sn * len;
        const g = ctx.createLinearGradient(bx, by, tx, ty);
        g.addColorStop(0, col(K.core, 0));
        g.addColorStop(0.18, col(K.core, 0.8 * a));
        g.addColorStop(0.55, col(K.glow, 0.35 * a));
        g.addColorStop(1, col(K.glow, 0));
        ctx.strokeStyle = g;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(tx, ty);
        // мягкий ореол луча; на слабом телефоне только сам луч, чуть толще
        if (!env.low) {
          ctx.globalAlpha = 0.28;
          ctx.lineWidth = ray.w * 5;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
        ctx.lineWidth = env.low ? ray.w * 1.4 : ray.w;
        ctx.stroke();
      }
      // крестовой блик: длинная тонкая горизонталь и короткая вертикаль
      const fl = (die ? die.r * 2.2 : L * 0.75) * (env.still ? 1 : 0.5 + 0.5 * ease(it.t / 160));
      /** @type {[number, number, number][]} */
      const flare = env.low ? [[1, 0, 1]] : [[1, 0, 1], [0, 1, 0.45]];
      for (const [dx, dy, s] of flare) {
        const g = ctx.createLinearGradient(c.x - dx * fl * s, c.y - dy * fl * s, c.x + dx * fl * s, c.y + dy * fl * s);
        g.addColorStop(0, col(K.core, 0));
        g.addColorStop(0.5, col(K.core, 0.85 * a));
        g.addColorStop(1, col(K.core, 0));
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(c.x - dx * fl * s, c.y - dy * fl * s);
        ctx.lineTo(c.x + dx * fl * s, c.y + dy * fl * s);
        ctx.stroke();
      }
      glowDisc(ctx, c, r0 + 8, [
        [0, K.core, 0.5 * a],
        [1, K.glow, 0],
      ]);
      if (env.still) return;
      // искорки летят по лучам наружу
      for (const m of it.data.motes) {
        const tt = it.t - m.st;
        if (tt < 0) continue;
        const u = clamp01(tt / (it.life - m.st));
        const rr = r0 + L * m.v * ease(u);
        const ma = a * (1 - u);
        ctx.fillStyle = col(K.core, 0.9 * ma);
        ctx.beginPath();
        ctx.arc(c.x + Math.cos(m.a + spin) * rr, c.y + Math.sin(m.a + spin) * rr, m.s, 0, TAU);
        ctx.fill();
      }
    },
  },

  // Силовое поле: мгновенный блик невидимой стены по телу, следа не остаётся.
  pane: {
    life: 340,
    draw(ctx, it, env) {
      const { K, P, dir } = it.o;
      if (!it.body) return;
      const { r, rad } = bodyRect(it, env);
      const k = it.t / it.life;
      const a = Math.pow(1 - k, 2);
      ctx.globalCompositeOperation = 'lighter';
      const e = 3 + P;
      ctx.beginPath();
      roundRect(ctx, r.x - e, r.y - e, r.w + 2 * e, r.h + 2 * e, rad + e);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = col(K.core, 0.55 * a);
      ctx.stroke();
      // светлая полоса плоскости проходит поперёк тела
      const u = env.still ? 0.5 : clamp01(it.t / 220);
      ctx.save();
      ctx.beginPath();
      roundRect(ctx, r.x, r.y, r.w, r.h, rad);
      ctx.clip();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = col(K.core, 0.5 * a * (1 - u));
      ctx.beginPath();
      if (dir && Math.abs(dir.y) > Math.abs(dir.x)) {
        const yy = r.y + r.h * (dir.y > 0 ? u : 1 - u);
        ctx.moveTo(r.x, yy);
        ctx.lineTo(r.x + r.w, yy);
      } else {
        const xx = r.x + r.w * (dir && dir.x < 0 ? 1 - u : u);
        ctx.moveTo(xx, r.y);
        ctx.lineTo(xx, r.y + r.h);
      }
      ctx.stroke();
      ctx.restore();
    },
  },

  // Холод: лёд лопается — светлые осколки разлетаются и падают.
  shards: {
    life: 760,
    init(it, env) {
      const { P, x, y, die } = it.o;
      const rnd = it.rand;
      const at = die ? dieAt(die) : { x, y };
      const n = Math.round((5 + P) * (die ? 1.2 : 1) * (env.low ? 0.6 : 1));
      const ps = [];
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (rnd() - 0.5) * 2.6;
        const sp = 0.08 + 0.16 * rnd();
        ps.push({
          x: at.x + (die ? (rnd() - 0.5) * die.r : 0),
          y: at.y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          s: 1.8 + 2.4 * rnd(),
          rot: rnd() * TAU,
          vr: (rnd() - 0.5) * 0.03,
          life: 520 + 240 * rnd(),
        });
      }
      it.data = { ps };
    },
    draw(ctx, it, env) {
      if (env.still) return;
      const { K } = it.o;
      const dt = env.dt;
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineWidth = 0.7;
      for (const p of it.data.ps) {
        if (it.t > p.life) continue;
        p.vy += 0.0009 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        const a = Math.pow(1 - it.t / p.life, 1.2);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.moveTo(0, -p.s);
        ctx.lineTo(p.s * 0.6, p.s * 0.7);
        ctx.lineTo(-p.s * 0.5, p.s * 0.4);
        ctx.closePath();
        ctx.fillStyle = col(K.core, 0.9 * a);
        ctx.fill();
        ctx.strokeStyle = col(K.glow, 0.5 * a);
        ctx.stroke();
        ctx.restore();
      }
    },
  },

  // ═══════════════ ВОКРУГ КУБИКА ═══════════════

  // Огонь: на столе у кубика тлеют светлые угольки и тёплый отсвет; гаснут.
  embers: {
    life: 2300,
    init(it) {
      const { P, die } = it.o;
      const rnd = it.rand;
      const c = { x: die.x + die.offX, y: die.y + die.offY };
      const es = [];
      const n = 4 + Math.round(P);
      for (let i = 0; i < n; i++) {
        const a = rnd() * TAU;
        const d = (0.85 + 0.6 * rnd()) * die.r;
        es.push({ x: c.x + Math.cos(a) * d, y: c.y + Math.sin(a) * d * 0.8 + die.r * 0.2, sz: 0.9 + 1.2 * rnd(), lf: 0.45 + 0.55 * rnd() });
      }
      it.data = { c, es, r: die.r };
    },
    draw(ctx, it) {
      const { K } = it.o;
      const { c, es, r } = it.data;
      const k = it.t / it.life;
      ctx.globalCompositeOperation = 'lighter';
      glowDisc(ctx, c, r * 1.7, [
        [0, K.glow, 0.2 * Math.pow(1 - k, 1.5)],
        [1, K.glow, 0],
      ]);
      for (const e of es) {
        const kk = k / e.lf;
        if (kk >= 1) continue;
        const ea = Math.pow(1 - kk, 1.2);
        const cc = mix(K.core, K.glow, kk);
        ctx.fillStyle = col(cc, 0.25 * ea);
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.sz * 2.4, 0, TAU);
        ctx.fill();
        ctx.fillStyle = col(cc, ea);
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.sz, 0, TAU);
        ctx.fill();
      }
    },
  },

  // Электричество: кубик дрожит в клетке разрядов.
  cage: {
    life: 700,
    draw(ctx, it, env) {
      const { K, die, seed } = it.o;
      const k = it.t / it.life;
      const a = env.still ? 0.8 * (1 - k) : Math.pow(1 - k, 1.3);
      const c = dieAt(die);
      const R = die.r * 1.3;
      const rnd = seeded((seed ?? 1) * 613 + (env.still ? 0 : Math.floor(it.t / 40)));
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a1 = rnd() * TAU;
        const a2 = a1 + 0.8 + rnd() * 1.1;
        const p1 = { x: c.x + Math.cos(a1) * R, y: c.y + Math.sin(a1) * R };
        const p2 = { x: c.x + Math.cos(a2) * R, y: c.y + Math.sin(a2) * R };
        poly(ctx, bolt(p1, p2, rnd, R * 0.3));
      }
      ctx.lineWidth = 4;
      ctx.strokeStyle = col(K.glow, 0.3 * a);
      ctx.stroke();
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = col(K.core, 0.95 * a);
      ctx.stroke();
    },
  },

  // Холод: кубик схватило льдом — короткие светлые лучики инея по столу вокруг.
  frostBurst: {
    life: 1300,
    init(it) {
      const { die } = it.o;
      const rnd = it.rand;
      const c = { x: die.x + die.offX, y: die.y + die.offY };
      const rays = [];
      for (let i = 0; i < 8; i++) rays.push({ a: (i / 8) * TAU + (rnd() - 0.5) * 0.4, l: 0.45 + 0.4 * rnd() });
      it.data = { c, rays, r: die.r };
    },
    draw(ctx, it, env) {
      const { K } = it.o;
      const { c, rays, r } = it.data;
      const g = env.still ? 1 : ease(it.t / 220);
      const a = it.t < 300 ? 1 : Math.pow(clamp01(1 - (it.t - 300) / (it.life - 300)), 1.2);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (const ray of rays) {
        const r1 = r * 0.95;
        const r2 = r * (0.95 + ray.l * g);
        ctx.moveTo(c.x + Math.cos(ray.a) * r1, c.y + Math.sin(ray.a) * r1);
        ctx.lineTo(c.x + Math.cos(ray.a) * r2, c.y + Math.sin(ray.a) * r2);
      }
      ctx.lineWidth = 3;
      ctx.strokeStyle = col(K.glow, 0.25 * a);
      ctx.stroke();
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = col(K.core, 0.85 * a);
      ctx.stroke();
    },
  },

  // Психическая энергия: у кубика два светлых двойника расходятся и сходятся.
  dieGhost: {
    life: 1200,
    draw(ctx, it, env) {
      const { P, die } = it.o;
      if (!die.el || env.still) return;
      const k = it.t / it.life;
      const A = 4 + 2 * P;
      const off = A * Math.sin(Math.PI * clamp01(it.t / (it.life * 0.85)));
      const c = dieAt(die);
      const x = c.x - die.box / 2;
      const y = c.y - die.box / 2;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.38 * (1 - k * k * k);
      ctx.drawImage(die.el, x + off, y - off * 0.25, die.box, die.box);
      ctx.drawImage(die.el, x - off, y + off * 0.25, die.box, die.box);
      ctx.globalAlpha = 1;
    },
  },

  // Кислота и яд у кубика: пузырьки поднимаются от основания и лопаются.
  bubbles: {
    life: 1500,
    init(it) {
      const { P, die } = it.o;
      const rnd = it.rand;
      const bs = [];
      const n = 4 + Math.round(P);
      for (let i = 0; i < n; i++) {
        bs.push({ dx: (rnd() - 0.5) * 2 * die.r * 0.9, rise: 12 + 14 * rnd(), st: rnd() * 800, dur: 450 + 350 * rnd(), rad: 1.2 + 1.6 * rnd(), ph: rnd() * TAU });
      }
      it.data = { bs };
    },
    draw(ctx, it, env) {
      if (env.still) return;
      const { K, die } = it.o;
      const c = { x: die.x + die.offX, y: die.y + die.offY + die.r * 0.45 };
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineWidth = 1;
      for (const bb of it.data.bs) {
        const tt = it.t - bb.st;
        if (tt < 0 || tt > bb.dur + 140) continue;
        const u = clamp01(tt / bb.dur);
        const x = c.x + bb.dx + Math.sin(tt / 90 + bb.ph) * 1.2;
        const y = c.y - bb.rise * ease(u);
        if (tt <= bb.dur) {
          ctx.strokeStyle = col(K.core, 0.8);
          ctx.beginPath();
          ctx.arc(x, y, bb.rad, 0, TAU);
          ctx.stroke();
        } else {
          const pp = (tt - bb.dur) / 140;
          ctx.strokeStyle = col(K.core, 0.7 * (1 - pp));
          ctx.beginPath();
          ctx.arc(x, y, bb.rad * (1 + 0.9 * pp), 0, TAU);
          ctx.stroke();
        }
      }
    },
  },
};

/**
 * @param {import('./overlay.js').Mat} M @param {Vec} p
 */
function apply(M, p) {
  return { x: M[0] * p.x + M[2] * p.y + M[4], y: M[1] * p.x + M[3] * p.y + M[5] };
}

/** @param {Rect} a @param {Rect} b */
function gapOf(a, b) {
  const gx = Math.max(0, a.x - (b.x + b.w), b.x - (a.x + a.w));
  const gy = Math.max(0, a.y - (b.y + b.h), b.y - (a.y + a.h));
  return Math.hypot(gx, gy);
}

/**
 * Скруглённый прямоугольник в путь (без roundRect: он есть не во всех телефонах).
 * @param {CanvasRenderingContext2D|Path2D} g
 * @param {number} x @param {number} y @param {number} w @param {number} h @param {number} r
 */
export function roundRect(g, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  g.moveTo(x + r, y);
  g.lineTo(x + w - r, y);
  g.arcTo(x + w, y, x + w, y + r, r);
  g.lineTo(x + w, y + h - r);
  g.arcTo(x + w, y + h, x + w - r, y + h, r);
  g.lineTo(x + r, y + h);
  g.arcTo(x, y + h, x, y + h - r, r);
  g.lineTo(x, y + r);
  g.arcTo(x, y, x + r, y, r);
  g.closePath();
}

// ═══════════════ WEBGL (этап W) ═══════════════
// Рисунки, перерисованные для WebGL (gl/*.js), и их материалы-шейдеры.
// С W2 у каждого рисунка, кроме пробы «руки», есть gl; 2D-рисунки выше —
// запасные (нет WebGL2, потерян контекст, ?gl=0 на стенде).

/** @type {Record<string, string>} */
export const GL_MATS = { ...ACID_MATS, ...RAD_MATS, ...NECRO_MATS, ...BLUNT_MATS, ...FIRE_MATS, ...COLD_MATS, ...POISON_MATS, ...FORCE_MATS };

/** Все рисунки WebGL по имени. */
const GL_PAINT = { ...ACID, ...RADIANCE, ...NECRO, ...BLUNT, ...PIERCE, ...SLASH, ...FIRE, ...COLD, ...ELEC, ...SOUND, ...POISON, ...PSY, ...FORCE };

for (const [name, P] of Object.entries(GL_PAINT)) {
  const at = PAINT[name];
  if (!at) throw new Error(`Нет рисунка ${name} для WebGL`);
  at.gl = P.draw;
  at.glInit = P.init;
}
