// @ts-check
// Электричество в WebGL (этап W2, планка Path of Exile 2). Ощущение то же,
// что в B3: мелкая дрожь, дуги перескакивают между телами и бегут по рамке.
//
// Слои:
//   заряд на теле (charge) — рамка тела под током: мягкое свечение, тонкая
//     жила мерцает неровно по длине; по рамке ползут разряды с отростками,
//     иногда разряд прыгает внутрь тела; узлы на концах разрядов горят;
//   дуги (arcs) — молнии с ветками от тела под ударом к соседям,
//     перерисовываются каждые 40 мс (дрожат), в первый миг ярче; в точках
//     касания вспышки, в точке удара звезда искр;
//   у кубика (cage) — клетка разрядов по кругу, слабое свечение шара
//     вокруг, искорки отскакивают.
// Всё — сложение света.

import { TAU, clamp01, noise1 } from './kit.js';
import { seeded } from '../rand.js';
import { rrPts, perim, bolt, boltTree, zap, nearestR, dieAt, ringLine } from './shape.js';

/** @typedef {import('./layer.js').Pen} Pen */
/** @typedef {import('../overlay.js').Item} Item */
/** @typedef {import('../overlay.js').Env} Env */
/** @typedef {[number, number, number]} RGB */

/** @type {RGB} */
const WHITE = [255, 255, 255];

/** @param {any} M @param {{x: number, y: number}} p */
const apply = (M, p) => ({ x: M[0] * p.x + M[2] * p.y + M[4], y: M[1] * p.x + M[3] * p.y + M[5] });

export const ELEC = {
  charge: {
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, f } = it.o;
      const b = /** @type {import('../world.js').Body} */ (it.body);
      const r = b.rect;
      const rad = env.radius(b);
      const t = it.t;
      const k = t / it.life;
      const a = Math.pow(1 - k, 2) * Math.min(1, f);
      const seed = it.o.seed ?? 1;
      const C = rrPts(r, rad, 1, env.low ? 3 : 6);
      const n = C.pts.length >> 1;
      /** @type {number[]} */
      const al = [];
      for (let i = 0; i < n; i++) al.push(env.still ? 1 : 0.45 + 0.55 * noise1(C.s[i] * 0.06 + t / 30 + seed));
      g.add();
      if (!env.low) g.line(C.pts, 7, K.glow, al.map((v) => 0.26 * a * (0.6 + 0.4 * v)), 1, false);
      g.line(C.pts, 1.6, K.core, al.map((v) => 0.85 * a * v), 0.3, false);
      if (env.still || k > 0.75) return;
      const fade = 1 - k / 0.75;
      const per = perim(r, 2);
      const rnd = seeded(seed * 31 + Math.floor(t / 40));
      for (let c = 0; c < 3; c++) {
        const s = rnd() * per.total;
        const len = 16 + 24 * rnd();
        /** @type {number[]} */
        const pts = [];
        for (let u = 0; u <= len; u += 3) {
          const p = per.at(s + u);
          const j = (rnd() - 0.5) * 5;
          pts.push(p.x + p.nx * (2 + j), p.y + p.ny * (2 + j));
        }
        zap(g, pts, 0.85, K.glow, WHITE, 0.95 * a * fade, env.low);
        const e0 = per.at(s);
        const e1 = per.at(s + len);
        g.disc(e0.x + e0.nx * 2, e0.y + e0.ny * 2, 3.2, K.glow, 0.4 * a * fade, 0);
        g.disc(e1.x + e1.nx * 2, e1.y + e1.ny * 2, 3.2, K.glow, 0.4 * a * fade, 0);
        // иногда разряд прыгает внутрь тела
        if (c === 0 && rnd() < 0.45) {
          const p = per.at(s + len * 0.5);
          const L = 8 + 14 * rnd();
          const ang = Math.atan2(p.ny, p.nx) + (rnd() - 0.5) * 0.9;
          zap(g, bolt({ x: p.x, y: p.y }, { x: p.x + Math.cos(ang) * L, y: p.y + Math.sin(ang) * L }, rnd, 3, 3), 0.7, K.glow, WHITE, 0.8 * a * fade, env.low);
        }
      }
    },
  },

  arcs: {
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, target, x, y, seed } = it.o;
      const t = it.t;
      const k = t / it.life;
      const a = env.still ? 0.8 * (1 - k) : Math.pow(1 - k, 1.2) * (0.75 + 0.25 * noise1(t / 25));
      const first = env.still ? 0 : Math.pow(clamp01(1 - t / 90), 2);
      const rnd = seeded((seed ?? 1) * 977 + (env.still ? 0 : Math.floor(t / 40)));
      g.add();
      // первая вспышка
      if (first > 0.02) g.disc(x, y, 30, K.glow, 0.32 * first, 0);
      /** @type {{x: number, y: number}[]} */
      const ends = [];
      if (target) {
        const Mt = env.mat(target);
        for (const nb of it.data.near) {
          const Mn = env.mat(nb);
          const c1 = nearestR(target.rect, { x: nb.rect.x + nb.rect.w / 2, y: nb.rect.y + nb.rect.h / 2 });
          const c2 = nearestR(nb.rect, { x: target.rect.x + target.rect.w / 2, y: target.rect.y + target.rect.h / 2 });
          const p1 = apply(Mt, c1);
          const p2 = apply(Mn, c2);
          const T = boltTree(p1, p2, rnd, Math.hypot(p2.x - p1.x, p2.y - p1.y) * 0.22 + 4, env.low ? 1 : 2);
          zap(g, T.main, 1 + 0.6 * first, K.glow, WHITE, a, env.low);
          for (const tw of T.twigs) zap(g, tw, 0.6, K.glow, K.core, 0.75 * a, true);
          ends.push(p1, p2);
        }
      }
      // разряд в самой точке удара
      for (let i = 0; i < 3; i++) {
        const ang = rnd() * TAU;
        const L = 14 + 14 * rnd();
        zap(g, bolt({ x, y }, { x: x + Math.cos(ang) * L, y: y + Math.sin(ang) * L }, rnd, 4, 3), 0.8, K.glow, WHITE, a, env.low);
      }
      g.disc(x, y, 9, K.glow, 0.35 * a, 0);
      g.disc(x, y, 2.4, WHITE, 0.9 * a, 0.5);
      // касания горят
      for (const e of ends) {
        g.disc(e.x, e.y, 7, K.glow, 0.3 * a, 0);
        g.disc(e.x, e.y, 2.2, WHITE, 0.9 * a, 0.5);
      }
      // звезда искр в первые доли секунды
      if (!env.still && t < 220) {
        const u = t / 220;
        const sr = seeded((seed ?? 1) * 51);
        for (let i = 0; i < 7; i++) {
          const ang = sr() * TAU;
          const v = 20 + 22 * sr();
          const d = v * (1 - Math.pow(1 - u, 2));
          const hx = x + Math.cos(ang) * d;
          const hy = y + Math.sin(ang) * d + 6 * u * u;
          g.line([hx - Math.cos(ang) * 5, hy - Math.sin(ang) * 5, hx, hy], [0.2, 1], WHITE, [0, 0.9 * (1 - u)], 0.3);
        }
      }
    },
  },

  cage: {
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, die, seed } = it.o;
      const t = it.t;
      const k = t / it.life;
      const a = env.still ? 0.8 * (1 - k) : Math.pow(1 - k, 1.3) * (0.75 + 0.25 * noise1(t / 25));
      const c = dieAt(die);
      const R = die.r * 1.3;
      const rnd = seeded((seed ?? 1) * 613 + (env.still ? 0 : Math.floor(t / 40)));
      g.add();
      ringLine(g, c.x, c.y, R, 6, K.glow, 0.14 * a, 1);
      for (let i = 0; i < 5; i++) {
        const a1 = rnd() * TAU;
        const a2 = a1 + 0.8 + rnd() * 1.1;
        const p1 = { x: c.x + Math.cos(a1) * R, y: c.y + Math.sin(a1) * R };
        const p2 = { x: c.x + Math.cos(a2) * R, y: c.y + Math.sin(a2) * R };
        zap(g, bolt(p1, p2, rnd, R * 0.3), 0.85, K.glow, WHITE, a, env.low);
        g.disc(p1.x, p1.y, 2.6, K.glow, 0.45 * a, 0);
      }
      if (env.still) return;
      // искорки отскакивают от клетки
      for (let i = 0; i < 3; i++) {
        const ang = rnd() * TAU;
        const d = R + 3 + 6 * rnd();
        const hx = c.x + Math.cos(ang) * d;
        const hy = c.y + Math.sin(ang) * d;
        g.line([hx - Math.cos(ang) * 4, hy - Math.sin(ang) * 4, hx, hy], [0.2, 0.9], WHITE, [0, 0.8 * a], 0.3);
      }
    },
  },
};
