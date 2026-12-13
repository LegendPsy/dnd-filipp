// @ts-check
// Наклон телефона катает кубик по лотку (просьба Алексея 2026-12-13): пока кубик ждёт броска, игрок
// держит телефон с лотком и наклоняет его — кубик перекатывается или съезжает по дну.
//
// Сценарий (шесть звеньев, скилл physical-truth-effects):
//  • Причина: телефон наклонили. Сила тяжести тянет кубик вдоль дна лотка (чем круче наклон, тем сильнее).
//  • Носитель: сам кубик, тяжёлый, лежит гранью на коже.
//  • Контакт: нижняя грань и одно её ребро — то, через которое кубик заваливается.
//  • Материал: кожа держит кубик трением. Кубик не двигается, пока наклон слабый; когда отвес из середины
//    кубика уходит за край нижней грани, кубик заваливается через ребро на соседнюю грань (к20 — уже при
//    ~21°: он почти шар); плоский низкий кубик (к4, к6, к8) раньше съезжает по коже, чем перевернётся.
//  • Последствие: перекатившийся кубик падает на соседнюю грань и с разгона может кувыркнуться дальше;
//    съехавший тормозит трением; у борта он упирается в борт и останавливается.
//  • Возврат: телефон выровняли — кубик остаётся там, где лёг, той гранью, на которую лёг. Взял палец или
//    нажал для броска — наклон больше ни на что не влияет (это решает box3d.js).
//
// Это не расчёт броска: число кубика решает ядро, полёт броска подбирает sim.js с того места и той грани,
// где кубик лежит в миг броска.

import { axisAngle, matMul, alignMat, downFace } from './sim.js';

/** Трение покоя кожи: сдвинуть кубик труднее… */
const MU_S = 0.55;
/** …чем тащить уже едущий. */
const MU_K = 0.42;
/** Медленнее этого (px/с) съезжающий кубик останавливается. */
const V_STOP = 6;
/** Воздух и кожа гасят перекат (1/с). */
const TIP_DAMP = 0.6;
/** После падения на грань с такой угловой скоростью и меньше кубик не кувыркается дальше, а ложится (рад/с). */
const W_ROLL = 1.2;

/** @typedef {import('./shapes.js').Shape} Shape */
/** @typedef {[number, number, number]} V3 */

/**
 * @typedef {object} LeanDie
 * @property {Shape} shape
 * @property {number} r
 * @property {number} x @property {number} y @property {number} z
 * @property {Float64Array} M  поворот (3×3 по строкам)
 * @property {'fall'|'rest'|'slide'|'tip'} mode
 * @property {number} face   грань снизу
 * @property {number} vx @property {number} vy
 * @property {any} tip       перекат через ребро
 * @property {any} fall      рука опускает кубик на дно
 * @property {number} wall   лежит у борта (сколько раз упёрся)
 */

/** @param {Float64Array|number[]} M @param {ArrayLike<number>} v @returns {V3} */
const mul = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

/**
 * Поворот, который кладёт кубик ровно на нижнюю грань (самую близкую к низу), и высота его середины.
 * @param {Shape} s @param {Float64Array} M @param {number} r
 */
export function restPose(s, M, r) {
  const f = downFace(s, M).face;
  const fix = alignMat(mul(M, s.faces[f].n), [0, 0, -1]);
  const R = matMul(fix, M);
  let mz = Infinity;
  for (const v of s.v) mz = Math.min(mz, (R[6] * v[0] + R[7] * v[1] + R[8] * v[2]) * r);
  return { M: R, z: -mz, face: f, fix };
}

/**
 * Живое дно для кубиков в руке, пока наклон телефона включён.
 * @param {{x0: number, y0: number, x1: number, y1: number}} arena стенки (как в sim.js)
 */
export function createLean(arena) {
  /** @type {LeanDie[]} */
  const dice = [];

  /**
   * Положить кубик на дно. drop — он в пальцах выше дна: рука опускает его, и он ложится на ближнюю грань.
   * @param {{shape: Shape, r: number, x: number, y: number, z: number, M: Float64Array}} d
   * @param {boolean} drop
   */
  function add(d, drop) {
    const p = restPose(d.shape, d.M, d.r);
    /** @type {LeanDie} */
    const b = { shape: d.shape, r: d.r, x: d.x, y: d.y, z: p.z, M: p.M, mode: 'rest', face: p.face, vx: 0, vy: 0, tip: null, fall: null, wall: 0 };
    if (drop && d.z > p.z + 1) {
      // ложится за время падения: поворот до грани растёт вместе с падением, без рывка
      const fx = axisOf(alignMat(mul(d.M, d.shape.faces[p.face].n), [0, 0, -1]));
      b.mode = 'fall';
      b.fall = { z0: d.z, z: d.z, vz: 0, M0: Float64Array.from(d.M), ax: fx.ax, ang: fx.ang, zr: p.z };
      b.z = d.z;
      b.M = Float64Array.from(d.M);
    }
    dice.push(b);
    return b;
  }

  /**
   * Шаг мира. g — тяжесть в осях лотка (x вправо, y вниз, z вверх), px/с²: [вдоль x, вдоль y, вниз (< 0)].
   * Возвращает true, пока что-то движется.
   * @param {number} dt @param {V3} g
   */
  function step(dt, g) {
    let moving = false;
    for (let left = dt; left > 1e-6; left -= 1 / 240) {
      const h = Math.min(left, 1 / 240);
      for (const b of dice) if (stepDie(b, h, g)) moving = true;
      push();
    }
    return moving;
  }

  /** @param {LeanDie} b @param {number} h @param {V3} g */
  function stepDie(b, h, g) {
    const gz = Math.max(1, -g[2]);
    if (b.mode === 'fall') {
      const f = b.fall;
      f.vz -= gz * h;
      f.z += f.vz * h;
      const k = Math.min(1, (f.z0 - f.z) / Math.max(1, f.z0 - f.zr));
      b.M = matMul(axisAngle(f.ax[0], f.ax[1], f.ax[2], f.ang * k), f.M0);
      b.z = f.z;
      if (f.z <= f.zr) {
        const p = restPose(b.shape, b.M, b.r);
        b.M = p.M;
        b.z = p.z;
        b.face = p.face;
        b.mode = 'rest';
        b.fall = null;
      }
      return true;
    }
    if (b.mode === 'tip') return stepTip(b, h, g);
    const ax = g[0];
    const ay = g[1];
    const along = Math.hypot(ax, ay);
    // отвес из середины кубика ушёл за край нижней грани — кубик заваливается через этот край
    const edge = along > 1 ? overEdge(b, ax / gz, ay / gz) : null;
    if (edge) {
      startTip(b, edge, 0);
      return true;
    }
    if (b.mode === 'rest') {
      if (along <= MU_S * gz) return false;
      b.mode = 'slide';
    }
    // съезжает: тяжесть вдоль дна против трения скольжения
    const sp = Math.hypot(b.vx, b.vy);
    const fr = MU_K * gz;
    if (sp > 1e-3) {
      b.vx += (ax - (fr * b.vx) / sp) * h;
      b.vy += (ay - (fr * b.vy) / sp) * h;
    } else if (along > fr) {
      b.vx += (ax - (fr * ax) / along) * h;
      b.vy += (ay - (fr * ay) / along) * h;
    }
    const ns = Math.hypot(b.vx, b.vy);
    if (ns < V_STOP && along <= MU_S * gz) {
      b.vx = 0;
      b.vy = 0;
      b.mode = 'rest';
      return false;
    }
    b.x += b.vx * h;
    b.y += b.vy * h;
    wallsSlide(b);
    return true;
  }

  /** Съехавший кубик упирается в борт и останавливается вдоль него (кожа на борту мягкая). @param {LeanDie} b */
  function wallsSlide(b) {
    const e = b.r * (b.shape.rCol || 1) * 0.92;
    if (b.x < arena.x0 + e) { b.x = arena.x0 + e; if (b.vx < 0) b.vx *= -0.15; }
    if (b.x > arena.x1 - e) { b.x = arena.x1 - e; if (b.vx > 0) b.vx *= -0.15; }
    if (b.y < arena.y0 + e) { b.y = arena.y0 + e; if (b.vy < 0) b.vy *= -0.15; }
    if (b.y > arena.y1 - e) { b.y = arena.y1 - e; if (b.vy > 0) b.vy *= -0.15; }
  }

  /**
   * Ребро нижней грани, за которое ушёл отвес (точка, где отвес из середины встречает дно), или null.
   * tx, ty — наклон отвеса: на сколько он уходит вбок на единицу высоты.
   * @param {LeanDie} b @param {number} tx @param {number} ty
   */
  function overEdge(b, tx, ty) {
    const poly = bottom(b);
    const px = b.x + tx * b.z;
    const py = b.y + ty * b.z;
    let best = null;
    let most = 0;
    for (const e of poly.edges) {
      // насколько отвес вышел за ребро (доля расстояния от середины до ребра)
      const out = ((px - b.x) * e.nx + (py - b.y) * e.ny) / Math.max(1e-6, e.d);
      if (out > 1 && out > most) {
        most = out;
        best = e;
      }
    }
    // у борта перевалиться некуда: кубик опирается на борт
    if (best && !roomFor(b, best.nx, best.ny)) return null;
    return best;
  }

  /** Хватит ли места перевалиться в эту сторону (не упрётся ли в борт). @param {LeanDie} b @param {number} nx @param {number} ny */
  function roomFor(b, nx, ny) {
    const need = b.r * (b.shape.rCol || 1) * 1.6;
    if (nx > 0.3 && b.x + need > arena.x1) return false;
    if (nx < -0.3 && b.x - need < arena.x0) return false;
    if (ny > 0.3 && b.y + need > arena.y1) return false;
    if (ny < -0.3 && b.y - need < arena.y0) return false;
    return true;
  }

  /**
   * Нижняя грань на дне: рёбра (концы — номера вершин), наружная нормаль ребра на дне и расстояние до него от середины.
   * @param {LeanDie} b
   */
  function bottom(b) {
    const vi = b.shape.faces[b.face].vi;
    const pts = vi.map((i) => {
      const w = mul(b.M, b.shape.v[i]);
      return [b.x + w[0] * b.r, b.y + w[1] * b.r];
    });
    const edges = [];
    for (let k = 0; k < vi.length; k++) {
      const a = pts[k];
      const c = pts[(k + 1) % vi.length];
      let nx = c[1] - a[1];
      let ny = -(c[0] - a[0]);
      const l = Math.hypot(nx, ny) || 1;
      nx /= l;
      ny /= l;
      let d = (a[0] - b.x) * nx + (a[1] - b.y) * ny;
      if (d < 0) {
        nx = -nx;
        ny = -ny;
        d = -d;
      }
      edges.push({ i: vi[k], j: vi[(k + 1) % vi.length], a, c, nx, ny, d });
    }
    return { edges };
  }

  /**
   * Начать перекат через ребро. w0 — угловая скорость с прошлого переката (кубик кувыркается с разгона).
   * @param {LeanDie} b @param {any} e @param {number} w0
   */
  function startTip(b, e, w0) {
    // соседняя грань через это ребро: на неё кубик и ляжет
    const next = b.shape.faces.findIndex((f, n) => n !== b.face && f.vi.includes(e.i) && f.vi.includes(e.j));
    if (next < 0) return;
    const n2 = mul(b.M, b.shape.faces[next].n);
    const beta = Math.acos(Math.max(-1, Math.min(1, -n2[2])));
    // ось вдоль ребра: поворот на +φ уводит верх кубика наружу через ребро
    const k = [-e.ny, e.nx, 0];
    const P = [(e.a[0] + e.c[0]) / 2, (e.a[1] + e.c[1]) / 2, 0];
    const c0 = [b.x - P[0], b.y - P[1], b.z];
    // расстояние от середины до оси
    const kc = k[0] * c0[0] + k[1] * c0[1];
    const d2 = c0[0] ** 2 + c0[1] ** 2 + c0[2] ** 2 - kc * kc;
    const Ic = (b.shape.kI || 0.4) * b.r * b.r;
    b.mode = 'tip';
    b.vx = 0;
    b.vy = 0;
    b.tip = { k, P, c0, M0: Float64Array.from(b.M), phi: 0, w: w0, beta, next, Ie: Ic + d2, Ic, d2, nx: e.nx, ny: e.ny };
  }

  /** @param {LeanDie} b @param {number} h @param {V3} g */
  function stepTip(b, h, g) {
    const t = b.tip;
    const R = axisAngle(t.k[0], t.k[1], t.k[2], t.phi);
    const c = mul(R, t.c0);
    // момент тяжести вокруг ребра (на единицу массы): k · (c × g)
    const cx = c[1] * g[2] - c[2] * g[1];
    const cy = c[2] * g[0] - c[0] * g[2];
    const cz = c[0] * g[1] - c[1] * g[0];
    const tau = t.k[0] * cx + t.k[1] * cy + t.k[2] * cz;
    t.w += (tau / t.Ie) * h;
    t.w *= Math.exp(-TIP_DAMP * h);
    t.phi += t.w * h;
    if (t.phi <= 0) {
      // не перевалил: качнулся обратно и сел на ту же грань
      t.phi = 0;
      pose(b, 0);
      b.mode = 'rest';
      b.tip = null;
      return true;
    }
    if (t.phi >= t.beta) {
      // упал на соседнюю грань (один миг, одно ребро): часть разгона гаснет в ударе
      pose(b, t.beta);
      const p = restPose(b.shape, b.M, b.r);
      b.M = p.M;
      b.z = p.z;
      b.face = p.face;
      const w1 = (t.w * (t.Ic + t.d2 * Math.cos(t.beta))) / (t.Ic + t.d2);
      const dir = [t.nx, t.ny];
      b.tip = null;
      b.mode = 'rest';
      if (w1 > W_ROLL) {
        // с разгона кувыркается дальше в ту же сторону — через ребро, которое смотрит туда
        const poly = bottom(b);
        let e = null;
        let best = -1;
        for (const x of poly.edges) {
          const s = x.nx * dir[0] + x.ny * dir[1];
          if (s > best) {
            best = s;
            e = x;
          }
        }
        if (e && best > 0.5 && roomFor(b, e.nx, e.ny)) startTip(b, e, w1);
      }
      return true;
    }
    pose(b, t.phi);
    return true;
  }

  /** Положение кубика при перекате на угол phi. @param {LeanDie} b @param {number} phi */
  function pose(b, phi) {
    const t = b.tip;
    const R = axisAngle(t.k[0], t.k[1], t.k[2], phi);
    const c = mul(R, t.c0);
    b.x = t.P[0] + c[0];
    b.y = t.P[1] + c[1];
    b.z = t.P[2] + c[2];
    b.M = matMul(R, t.M0);
  }

  /** Кубики не входят друг в друга: лежащий отодвигается, катящийся о соседа останавливается. */
  function push() {
    for (let i = 0; i < dice.length; i++) {
      for (let j = i + 1; j < dice.length; j++) {
        const a = dice[i];
        const c = dice[j];
        const need = a.r * (a.shape.rCol || 1) + c.r * (c.shape.rCol || 1);
        let dx = c.x - a.x;
        let dy = c.y - a.y;
        let L = Math.hypot(dx, dy);
        if (L >= need) continue;
        if (L < 1e-3) {
          dx = 1;
          dy = 0;
          L = 1;
        }
        const nx = dx / L;
        const ny = dy / L;
        const over = need - L;
        // катящийся не двигается рывком: его опора на ребре; сдвигается сосед
        const fa = a.mode === 'tip' ? 0 : c.mode === 'tip' ? 1 : 0.5;
        if (a.mode !== 'tip') {
          a.x -= nx * over * fa;
          a.y -= ny * over * fa;
          const va = a.vx * nx + a.vy * ny;
          if (va > 0) { a.vx -= va * nx; a.vy -= va * ny; }
        }
        if (c.mode !== 'tip') {
          c.x += nx * over * (1 - fa);
          c.y += ny * over * (1 - fa);
          const vc = c.vx * nx + c.vy * ny;
          if (vc < 0) { c.vx -= vc * nx; c.vy -= vc * ny; }
        }
        if (a.mode === 'tip' && c.mode === 'tip') {
          a.tip.w *= -0.3;
          c.tip.w *= -0.3;
        }
        wallsSlide(a);
        wallsSlide(c);
      }
    }
  }

  return { add, step, dice };
}

/** Ось и угол поворота из матрицы (3×3 по строкам). @param {Float64Array} R */
function axisOf(R) {
  const tr = R[0] + R[4] + R[8];
  const ang = Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2)));
  if (ang < 1e-6) return { ax: [1, 0, 0], ang: 0 };
  const s = 2 * Math.sin(ang);
  const ax = [(R[7] - R[5]) / s, (R[2] - R[6]) / s, (R[3] - R[1]) / s];
  const l = Math.hypot(ax[0], ax[1], ax[2]) || 1;
  return { ax: [ax[0] / l, ax[1] / l, ax[2] / l], ang };
}
