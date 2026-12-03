// @ts-check
// След удара кубика, облитого кислотой (переделка по слову Алексея
// 2026-12-03: брызги слетают с самого кубика во время удара, а не из следа).
//
// Кубик весь мокрый от кислоты. От удара капли срываются с его рёбер и
// граней — там, где кубик нарисован в этот миг, на его высоте, — летят в
// стороны и падают на панель каплями; каждая шипит мелкими пузырьками,
// потом выкипает и тает. Часть капель срывается позже, пока кубик катится.
// В точке касания — мокрое пятно неровной формы, размазанное по ходу
// кубика, тоже шипит. Перекат стряхивает ещё две-три капли.

import { clamp01, ease, TAU } from '../kit.js';
import { fly, fade, dieNow, shed } from './kit.js';
import { TILT } from '../../dice/draw.js';

/** @typedef {import('../layer.js').Pen} Pen */
/** @typedef {import('../../overlay.js').Item} Item */
/** @typedef {import('../../overlay.js').Env} Env */
/** @typedef {[number, number, number]} RGB */

/** @type {RGB} */
const WHITE = [255, 255, 255];

/**
 * Пузырьки шипения у точки (x, y) на миг tt (мс с того, как капля легла).
 * @param {Pen} g @param {RGB} c @param {{st: number, dur: number, dx: number, rad: number}[]} fizz
 * @param {number} x @param {number} y @param {number} sz @param {number} tt @param {number} a
 */
function hiss(g, c, fizz, x, y, sz, tt, a) {
  for (const f of fizz) {
    const q = tt - f.st;
    if (q < 0 || q > f.dur + 120) continue;
    const bx = x + f.dx * sz;
    const by = y - sz * 0.4;
    if (q <= f.dur) g.ring(bx, by, f.rad * (0.6 + 0.4 * (q / f.dur)), 0.5, c, 0.8 * a, 0.2);
    else {
      const u = (q - f.dur) / 120;
      g.ring(bx, by, f.rad * (1 + 1.2 * u), 0.4, c, 0.6 * (1 - u) * a, 0.3);
    }
  }
}

export const LAND_ACID = {
  landAcid: {
    /** @param {Item} it @param {Env} env */
    init(it, env) {
      const { x, y, s, r, first, dir } = it.o;
      const rnd = it.rand;
      const n = Math.round((first ? 18 : 3) * Math.min(1.2, s + 0.2) * (env.low ? 0.6 : 1));
      /** @param {number} k */
      const fizzOf = (k) => {
        const f = [];
        for (let j = 0; j < k; j++) f.push({ st: 40 + rnd() * 800, dur: 160 + 200 * rnd(), dx: (rnd() - 0.5) * 2, rad: 0.6 + 0.8 * rnd() });
        return f;
      };
      const drops = [];
      for (let i = 0; i < n; i++) {
        const d = i < n * 0.7 ? rnd() * 40 : 60 + rnd() * 300;
        // капли срываются с рёбер в стороны и немного вверх (кубик встряхнуло ударом)
        drops.push({ a: rnd() * TAU, q: 0.45 + 0.55 * Math.sqrt(rnd()), d, sp: (50 + 110 * rnd()) * (first ? 1 : 0.6), dirA: rnd() * TAU, up: 50 + 110 * rnd(), sz: 1.8 + 1.9 * rnd(), lf: 0.55 + 0.45 * rnd(), fizz: fizzOf(3), from: /** @type {any} */ (null) });
      }
      // мокрое пятно в точке касания: неровное, размазано по ходу
      const rim = [];
      for (let j = 0; j < 16; j++) rim.push(0.65 + 0.55 * rnd());
      it.life = first ? 2200 : 1100;
      it.data.gl = { at: { x, y }, drops, rim, fizz: fizzOf(first ? 6 : 0), ang: dir ? Math.atan2(dir.y, dir.x) : rnd() * TAU, S: r * (first ? 0.3 : 0) * Math.min(1.1, 0.6 + 0.4 * s), R: r };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, s, die } = it.o;
      const { at, drops, rim, fizz, ang, S, R } = it.data.gl;
      const t = env.still ? it.life * 0.3 : it.t;
      const k = t / it.life;
      const A = Math.min(1, s);
      g.add();

      // ── мокрое пятно, где кубик коснулся ──
      if (S > 0) {
        const fa = fade(k, 0.25) * A;
        const sp = env.still ? 1 : ease(clamp01(t / 180));
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        /** @type {number[]} */
        const pts = [];
        for (let j = 0; j < rim.length; j++) {
          const a = (j / rim.length) * TAU;
          const u = Math.cos(a) * S * 1.6 * rim[j] * sp;
          const v = Math.sin(a) * S * 0.75 * rim[j] * sp;
          pts.push(at.x + u * ca - v * sa, at.y + (u * sa + v * ca) * 0.86);
        }
        g.fan(at.x, at.y, pts, (u) => [u < 0.75 ? K.core : K.glow, (u < 0.75 ? 0.28 : 0.1) * fa], [0.75, 1]);
        g.disc(at.x - S * 0.4, at.y - S * 0.25, S * 0.35, WHITE, 0.35 * fa, 0.4, S * 0.18);
        if (!env.still) hiss(g, K.core, fizz, at.x, at.y, S * 1.4, t, fa);
      }

      // ── капли: сидят на кубике, от удара срываются с него ──
      const pos = die && !env.still ? dieNow(die, TILT) : null;
      for (const d of drops) {
        if (t < d.d) continue;
        if (!d.from) d.from = shed(pos ?? { gx: at.x, gy: at.y, sy: at.y }, R, d, { drag: 3.2, bounce: 0 });
        const p = fly(d.from, t);
        const kk = (t - d.d) / (it.life * d.lf);
        if (kk >= 1) continue;
        const life = Math.pow(1 - kk, 1.2) * A;
        if (p.down < 0) {
          // летит: капля с хвостиком
          const q = fly(d.from, Math.max(d.d, t - 26));
          g.line([q.sx, q.sy, p.sx, p.sy], [0.3, d.sz * 0.9], K.glow, [0, 0.7 * life], 0.4);
          g.disc(p.sx, p.sy, d.sz * 0.8, K.core, 0.95 * life, 0.5);
          continue;
        }
        // легла: расплылась каплей, выкипает (меньше к концу)
        const spr = ease(clamp01(p.down / 120));
        const sz = d.sz * (0.8 + 0.5 * spr) * (0.4 + 0.6 * (1 - kk));
        g.disc(p.sx, p.sy, sz * 2.6, K.glow, 0.3 * life, 0, sz * 2.0);
        g.disc(p.sx, p.sy, sz, K.core, 0.8 * life, 0.6, sz * 0.75);
        g.disc(p.sx - sz * 0.35, p.sy - sz * 0.3, sz * 0.3, WHITE, 0.6 * life, 0.5);
        if (!env.still) hiss(g, K.core, d.fizz, p.sx, p.sy, sz, p.down, life);
      }
    },
  },
};
