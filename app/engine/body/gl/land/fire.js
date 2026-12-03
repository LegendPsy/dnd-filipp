// @ts-check
// След удара кубика огня (переделка по слову Алексея 2026-12-03: угольки
// сыплются с самого кубика, а не из следа; след должен быть настоящим, а не
// значком-треугольником).
//
// Кубик раскалён, как уголь, и весь в тлеющих угольках. От удара они
// стряхиваются с его граней: рождаются там, где сейчас нарисован кубик (на
// его боках и верху, на его высоте), отрываются, падают на панель,
// подскакивают, раскатываются и тлеют, гаснут по одному. Часть угольков
// держится чуть дольше и осыпается, пока кубик ещё катится.
//
// След на панели — как от раскалённого предмета: в точке касания панель
// накалилась пятном неровной формы, вытянутым по ходу кубика (белое ядро,
// жёлто-оранжевая кромка), от него тонкие волоски жара; пятно остывает и
// гаснет (только светлое, без подпалины). Над ним — светлый дымок, поднимается
// и тает. Перекат — маленькое горячее пятнышко и пара угольков.

import { clamp01, ease, mix, noise1, TAU } from '../kit.js';
import { fly, fade, dieNow, shed } from './kit.js';
import { TILT } from '../../dice/draw.js';

/** @typedef {import('../layer.js').Pen} Pen */
/** @typedef {import('../../overlay.js').Item} Item */
/** @typedef {import('../../overlay.js').Env} Env */
/** @typedef {[number, number, number]} RGB */

/** @type {RGB} */
const WHITE = [255, 255, 255];
/** @type {RGB} */
const SMOKE = [236, 226, 214];

export const LAND_FIRE = {
  landFire: {
    /** @param {Item} it @param {Env} env */
    init(it, env) {
      const { x, y, s, r, first, dir } = it.o;
      const rnd = it.rand;
      const n = Math.round((first ? 18 : 3) * Math.min(1.2, s + 0.2) * (env.low ? 0.6 : 1));
      const bits = [];
      for (let i = 0; i < n; i++) {
        // где на кубике сидел уголёк: по его силуэту (доля радиуса и угол)
        const a = rnd() * TAU;
        const q = 0.35 + 0.6 * Math.sqrt(rnd());
        // большинство срывается в миг удара, часть — пока кубик катится
        const d = i < n * 0.65 ? rnd() * 50 : 60 + rnd() * 380;
        bits.push({ a, q, d, sp: 20 + 70 * rnd(), dirA: rnd() * TAU, up: 20 + 90 * rnd(), sz: 1.1 + 1.4 * rnd(), lf: 0.4 + 0.6 * rnd(), ph: rnd() * 50, from: /** @type {any} */ (null) });
      }
      // неровное горячее пятно, вытянутое по ходу кубика
      const rim = [];
      for (let j = 0; j < 18; j++) rim.push(0.7 + 0.5 * rnd());
      const hairs = [];
      for (let j = 0; j < (first ? 7 : 0); j++) hairs.push({ a: rnd() * TAU, l: 0.5 + 0.7 * rnd(), b: (rnd() - 0.5) * 0.8 });
      const wisps = [];
      for (let j = 0; j < (first ? 4 : 0); j++) wisps.push({ dx: (rnd() - 0.5) * r * 0.6, R: 6 + 6 * rnd(), up: 18 + 22 * rnd(), d: rnd() * 200, ph: rnd() * 9 });
      it.life = first ? 2600 : 1000;
      const ang = dir ? Math.atan2(dir.y, dir.x) : rnd() * TAU;
      it.data.gl = { at: { x, y }, bits, rim, hairs, wisps, ang, S: r * (first ? 0.34 : 0.15) * Math.min(1.1, 0.6 + 0.4 * s), R: r };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, s, die } = it.o;
      const { at, bits, rim, hairs, wisps, ang, S, R } = it.data.gl;
      const t = env.still ? it.life * 0.3 : it.t;
      const k = t / it.life;
      const A = Math.min(1, s);
      g.add();

      // ── горячее пятно в точке касания: накалилось и остывает ──
      const heat = env.still ? 0.5 : clamp01(1 - t / (it.life * 0.75));
      const fa = fade(k, 0.18) * A;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      /** @type {number[]} */
      const pts = [];
      for (let j = 0; j < rim.length; j++) {
        const a = (j / rim.length) * TAU;
        // вытянуто по ходу (кубик протащило), чуть сплющено поперёк
        const u = Math.cos(a) * S * 1.45 * rim[j];
        const v = Math.sin(a) * S * 0.8 * rim[j];
        pts.push(at.x + u * ca - v * sa, at.y + (u * sa + v * ca) * 0.86);
      }
      const hot = mix(K.glow, K.core, heat);
      g.disc(at.x, at.y, S * 3.2, K.glow, 0.16 * fa, 0, S * 2.4);
      g.fan(at.x, at.y, pts, (u) => [u < 0.45 ? mix(hot, WHITE, heat * 0.8) : u < 0.85 ? hot : K.glow, (u < 0.45 ? 0.75 : u < 0.85 ? 0.45 : 0) * fa], [0.45, 0.85, 1]);
      // волоски жара от пятна
      for (const h of hairs) {
        const l = S * (1.3 + 1.6 * h.l) * (env.still ? 1 : ease(t / 160));
        const x0 = at.x + Math.cos(h.a) * S * 0.8;
        const y0 = at.y + Math.sin(h.a) * S * 0.7;
        const mx = x0 + Math.cos(h.a + h.b * 0.5) * l * 0.5;
        const my = y0 + Math.sin(h.a + h.b * 0.5) * l * 0.45;
        g.line([x0, y0, mx, my, x0 + Math.cos(h.a + h.b) * l, y0 + Math.sin(h.a + h.b) * l * 0.86], [0.9, 0.6, 0.1], hot, [0.7 * fa * heat, 0.4 * fa * heat, 0], 0.3);
      }

      // ── светлый дымок: поднимается над пятном и тает ──
      for (const w of wisps) {
        const tt = t - w.d;
        if (tt < 0 || env.still) continue;
        const u = clamp01(tt / 1100);
        if (u >= 1) continue;
        const wx = at.x + w.dx + Math.sin(u * 3 + w.ph) * 4;
        const wy = at.y - w.up * ease(u) * 1.6;
        g.disc(wx, wy, w.R * (0.7 + 1.1 * u), SMOKE, 0.13 * Math.sin(Math.PI * u) * A, 0, w.R * (0.6 + 0.9 * u));
      }

      // ── угольки: сидят на кубике, от удара стряхиваются и падают ──
      const pos = die && !env.still ? dieNow(die, TILT) : null;
      for (const b of bits) {
        if (t < b.d) continue;
        if (!b.from) {
          // родился: там, где сейчас на кубике его место
          b.from = shed(pos ?? { gx: at.x, gy: at.y, sy: at.y }, R, b);
        }
        const p = fly(b.from, t);
        const kk = (t - b.d) / (it.life * b.lf);
        if (kk >= 1) continue;
        const life = Math.pow(1 - kk, 1.1);
        const fl = 0.7 + 0.3 * noise1(t / 70 + b.ph);
        const ec = mix(K.core, K.glow, ease(kk));
        g.disc(p.sx, p.sy, b.sz * 3.4, K.glow, 0.26 * life * fl * A, 0);
        g.disc(p.sx, p.sy, b.sz, ec, life * fl * A, 0.5);
        if (p.down < 0 && !env.still) {
          const q = fly(b.from, Math.max(b.d, t - 30));
          g.line([q.sx, q.sy, p.sx, p.sy], [0.2, b.sz * 1.1], K.glow, [0, 0.55 * life * A], 0.5);
        }
      }
    },
  },
};
