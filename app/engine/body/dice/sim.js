// @ts-check
// Полёт кубиков: твёрдые тела с весом, удар о стол, отскок от стен,
// трение, кубики сталкиваются друг с другом. Без DOM: считается в node.
//
// Как кубик остаётся честным (завет 14). Значение выдаёт ядро ДО броска.
// Здесь только подбирается путь, на котором кубик ложится этим значением:
//  • новый кубик (до броска его не было видно): полёт считается один раз,
//    а подписи граней с самого первого кадра повёрнуты симметрией кубика
//    так, что нужная грань оказывается сверху. Тело то же самое, кадр за
//    кадром; меняется только то, какая цифра на какой грани (её никто
//    ещё не видел). Подмены в конце нет.
//  • видимый кубик (переброс, бросок из пальцев): подписи трогать нельзя,
//    поэтому перебираются начальные вращения, пока кубик сам не ляжет
//    нужной гранью. Перебор ограничен по времени; если не нашлось
//    (редко), подписи меняются в воздухе в миг самого быстрого вращения.
//
// Единицы: пиксели сцены, секунды. Оси: x вправо, y вниз (как на экране),
// z вверх от стола к глазу.

import { rot } from './shapes.js';

/** @typedef {import('./shapes.js').Shape} Shape */
/** @typedef {import('./shapes.js').V3} V3 */

/** Шаг расчёта, с. */
export const DT = 1 / 240;
/** Кадр записи: каждый второй шаг (120 в секунду), между ними плавно. */
export const REC = 2;
/** Тяжесть, px/с². Настоящая для кубика 16 мм была бы ≈ 36 000: на экране слишком быстро. */
export const GRAVITY = 5200;
/** Дольше этого кубик не катится: досчитываем «лечь гранью». */
const MAX_T = 5;

// Материал стола, стен и кубиков (один материал, план 4.2).
const E_TABLE = 0.34; // отскок от стола
const E_WALL = 0.5; // отскок от стенки
const E_DIE = 0.45; // кубик о кубик
const MU_TABLE = 0.42; // трение о стол
const MU_WALL = 0.2;
const MU_DIE = 0.15;
const V_REST = 70; // медленнее этого удар не отскакивает, px/с
const ROLL_DAMP = 3.2; // сопротивление качению на столе, 1/с
const SLIDE_DAMP = 1.2; // вязкость скольжения на столе, 1/с
const AIR_DAMP = 0.15; // воздух, 1/с
const MARGIN = 0.3; // касание раньше, чем вершина ушла под стол, px
const ITER = 8; // проходы по касаниям за шаг
/** Слабее этого удар не передаётся панели, px/с. */
export const IMPACT_MIN = 110;

/**
 * @typedef {object} DieInit
 * @property {Shape} shape
 * @property {number} r     радиус описанной сферы, px
 * @property {V3} x         центр, px (z — высота над столом)
 * @property {V3} v         скорость, px/с
 * @property {[number, number, number, number]} q   поворот (w, x, y, z)
 * @property {V3} w         угловая скорость в мире, рад/с
 */

/**
 * @typedef {object} Arena
 * @property {number} x0
 * @property {number} y0
 * @property {number} x1
 * @property {number} y1
 */

/**
 * Неподвижная помеха: лежащий кубик, который в этом броске не участвует.
 * @typedef {{x: number, y: number, z: number, r: number, id: number}} Obstacle
 */

/**
 * Удар, который почувствует панель.
 * @typedef {object} Impact
 * @property {number} t       время от начала, с
 * @property {number} die     какой кубик
 * @property {'table'|'wall'|'die'|'rest'} kind   rest — удар о лежащий кубик-помеху
 * @property {number} x
 * @property {number} y
 * @property {number} j       сила удара: изменение скорости, px/с
 * @property {number} nx      направление удара для стенки (куда летел кубик)
 * @property {number} ny
 * @property {number} other   второй кубик (для die и rest) или −1
 */

/**
 * @typedef {object} SimResult
 * @property {number} frames      сколько кадров записано
 * @property {Float32Array[]} rec  по кубику: [x, y, z, qw, qx, qy, qz] на кадр
 * @property {number[]} down       какой гранью лёг каждый кубик
 * @property {number[]} doneAt     кадр, с которого кубик лежит
 * @property {number[]} wPeak      кадр самого быстрого вращения в воздухе
 * @property {Impact[]} impacts
 * @property {number} steps
 */

/**
 * @typedef {object} Body
 * @property {Shape} s
 * @property {number} r
 * @property {number} I
 * @property {Float64Array} x
 * @property {Float64Array} v
 * @property {Float64Array} q
 * @property {Float64Array} w
 * @property {Float64Array} R
 * @property {Float64Array} vr     вершины в мире относительно центра
 * @property {Float64Array} vb     вершины в теле × радиус
 * @property {boolean} touch
 * @property {number} calm
 * @property {boolean} done
 * @property {number} snap         сколько шагов осталось «ложиться ровно»
 * @property {number[]} last       время последнего удара: стол, стенка, кубик
 * @property {number} wMax
 * @property {number} wPeakStep
 * @property {number} imp0  сумма ударов за шаг: стол
 * @property {number} imp1  стенка
 * @property {number} ipx
 * @property {number} ipy
 * @property {number} iwx  точка удара о стенку
 * @property {number} iwy
 * @property {number} iwnx
 * @property {number} iwny
 */

/**
 * @typedef {object} Contact
 * @property {number} a
 * @property {number} b      второй кубик или −1 (стол, стенка, помеха)
 * @property {number} kind   0 стол, 1 стенка, 2 кубик, 3 помеха
 * @property {number} rax
 * @property {number} ray
 * @property {number} raz
 * @property {number} rbx
 * @property {number} rby
 * @property {number} rbz
 * @property {number} nx
 * @property {number} ny
 * @property {number} nz
 * @property {number} bias
 * @property {number} kn
 * @property {number} mu
 * @property {number} pn
 * @property {number} ptx
 * @property {number} pty
 * @property {number} ptz
 * @property {number} px
 * @property {number} py
 * @property {number} other
 */

/**
 * Матрица поворота из кватерниона.
 * @param {ArrayLike<number>} q
 * @param {Float64Array} [m]
 */
export function quatToMat(q, m = new Float64Array(9)) {
  const w = q[0];
  const x = q[1];
  const y = q[2];
  const z = q[3];
  m[0] = 1 - 2 * (y * y + z * z);
  m[1] = 2 * (x * y - w * z);
  m[2] = 2 * (x * z + w * y);
  m[3] = 2 * (x * y + w * z);
  m[4] = 1 - 2 * (x * x + z * z);
  m[5] = 2 * (y * z - w * x);
  m[6] = 2 * (x * z - w * y);
  m[7] = 2 * (y * z + w * x);
  m[8] = 1 - 2 * (x * x + y * y);
  return m;
}

/**
 * Кватернион из матрицы поворота.
 * @param {ArrayLike<number>} m
 * @returns {[number, number, number, number]}
 */
export function matToQuat(m) {
  const tr = m[0] + m[4] + m[8];
  let w;
  let x;
  let y;
  let z;
  if (tr > 0) {
    const s = Math.sqrt(tr + 1) * 2;
    w = s / 4;
    x = (m[7] - m[5]) / s;
    y = (m[2] - m[6]) / s;
    z = (m[3] - m[1]) / s;
  } else if (m[0] > m[4] && m[0] > m[8]) {
    const s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2;
    w = (m[7] - m[5]) / s;
    x = s / 4;
    y = (m[1] + m[3]) / s;
    z = (m[2] + m[6]) / s;
  } else if (m[4] > m[8]) {
    const s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2;
    w = (m[2] - m[6]) / s;
    x = (m[1] + m[3]) / s;
    y = s / 4;
    z = (m[5] + m[7]) / s;
  } else {
    const s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2;
    w = (m[3] - m[1]) / s;
    x = (m[2] + m[6]) / s;
    y = (m[5] + m[7]) / s;
    z = s / 4;
  }
  const l = Math.hypot(w, x, y, z) || 1;
  return [w / l, x / l, y / l, z / l];
}

/**
 * Произведение матриц 3×3: a·b.
 * @param {ArrayLike<number>} a
 * @param {ArrayLike<number>} b
 * @param {Float64Array} [o]
 */
export function matMul(a, b, o = new Float64Array(9)) {
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c];
  return o;
}

/**
 * Поворот вокруг оси (единичной) на угол.
 * @param {number} ax @param {number} ay @param {number} az @param {number} a
 * @param {Float64Array} [m]
 */
export function axisAngle(ax, ay, az, a, m = new Float64Array(9)) {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const t = 1 - c;
  m[0] = t * ax * ax + c;
  m[1] = t * ax * ay - s * az;
  m[2] = t * ax * az + s * ay;
  m[3] = t * ax * ay + s * az;
  m[4] = t * ay * ay + c;
  m[5] = t * ay * az - s * ax;
  m[6] = t * ax * az - s * ay;
  m[7] = t * ay * az + s * ax;
  m[8] = t * az * az + c;
  return m;
}

/**
 * Поворот, который кладёт вектор a (единичный) на вектор b (единичный) кратчайшим путём.
 * @param {V3} a @param {V3} b
 */
export function alignMat(a, b) {
  const cx = a[1] * b[2] - a[2] * b[1];
  const cy = a[2] * b[0] - a[0] * b[2];
  const cz = a[0] * b[1] - a[1] * b[0];
  const s = Math.hypot(cx, cy, cz);
  const c = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  if (s < 1e-9) {
    if (c > 0) return axisAngle(1, 0, 0, 0);
    // противоположны: поворот на 180° вокруг любой перпендикулярной оси
    const p = Math.abs(a[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
    const ox = a[1] * p[2] - a[2] * p[1];
    const oy = a[2] * p[0] - a[0] * p[2];
    const oz = a[0] * p[1] - a[1] * p[0];
    const l = Math.hypot(ox, oy, oz);
    return axisAngle(ox / l, oy / l, oz / l, Math.PI);
  }
  return axisAngle(cx / s, cy / s, cz / s, Math.atan2(s, c));
}

/**
 * Какой гранью кубик смотрит вниз при повороте m.
 * @param {Shape} s
 * @param {ArrayLike<number>} m
 * @returns {{face: number, cos: number}}  cos — насколько ровно (−1 — идеально вниз)
 */
export function downFace(s, m) {
  let best = 0;
  let bz = Infinity;
  for (let i = 0; i < s.faces.length; i++) {
    const z = rot(m, s.faces[i].n)[2];
    if (z < bz) {
      bz = z;
      best = i;
    }
  }
  return { face: best, cos: bz };
}

/** @param {DieInit} d @returns {Body} */
function makeBody(d) {
  const s = d.shape;
  const vb = new Float64Array(s.v.length * 3);
  s.v.forEach((p, i) => {
    vb[i * 3] = p[0] * d.r;
    vb[i * 3 + 1] = p[1] * d.r;
    vb[i * 3 + 2] = p[2] * d.r;
  });
  const q = Float64Array.from(d.q);
  const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  for (let i = 0; i < 4; i++) q[i] /= l;
  return {
    s,
    r: d.r,
    I: s.kI * d.r * d.r,
    x: Float64Array.from(d.x),
    v: Float64Array.from(d.v),
    q,
    w: Float64Array.from(d.w),
    R: quatToMat(q),
    vr: new Float64Array(vb.length),
    vb,
    touch: false,
    calm: 0,
    done: false,
    snap: 0,
    last: [-1, -1, -1],
    wMax: 0,
    wPeakStep: 0,
    imp0: 0,
    imp1: 0,
    ipx: 0,
    ipy: 0,
    iwx: 0,
    iwy: 0,
    iwnx: 0,
    iwny: 0,
  };
}

/** @param {Body} b */
function updVerts(b) {
  const R = b.R;
  const vb = b.vb;
  const vr = b.vr;
  for (let i = 0; i < vb.length; i += 3) {
    const x = vb[i];
    const y = vb[i + 1];
    const z = vb[i + 2];
    vr[i] = R[0] * x + R[1] * y + R[2] * z;
    vr[i + 1] = R[3] * x + R[4] * y + R[5] * z;
    vr[i + 2] = R[6] * x + R[7] * y + R[8] * z;
  }
}

/** Пул касаний: без мусора в памяти на тысячах шагов. */
class Pool {
  constructor() {
    /** @type {Contact[]} */
    this.items = [];
    this.n = 0;
  }
  /** @returns {Contact} */
  next() {
    if (this.n === this.items.length) {
      this.items.push({ a: 0, b: -1, kind: 0, rax: 0, ray: 0, raz: 0, rbx: 0, rby: 0, rbz: 0, nx: 0, ny: 0, nz: 0, bias: 0, kn: 0, mu: 0, pn: 0, ptx: 0, pty: 0, ptz: 0, px: 0, py: 0, other: -1 });
    }
    return this.items[this.n++];
  }
}

/**
 * Бросок, который считается кусками: run(до какого времени) возвращает true,
 * когда все кубики легли. Так долгий расчёт (8 кубиков на слабом телефоне)
 * делится на несколько кадров и не дёргает экран.
 */
export class Flight {
  /**
   * @param {Arena} arena
   * @param {DieInit[]} dice
   * @param {Obstacle[]} [obstacles]
   * @param {{gravity?: number}} [opts]
   */
  constructor(arena, dice, obstacles = [], opts = {}) {
    this.arena = arena;
    this.obstacles = obstacles;
    this.g = opts.gravity ?? GRAVITY;
    this.bodies = dice.map(makeBody);
    this.pool = new Pool();
    /** @type {number[][]} */
    this.recs = this.bodies.map(() => []);
    /** @type {Impact[]} */
    this.impacts = [];
    this.step = 0;
    /** @type {number[]} */
    this.doneAt = new Array(this.bodies.length).fill(-1);
    this.finished = false;
    for (const b of this.bodies) updVerts(b);
    this.record();
  }

  record() {
    for (let i = 0; i < this.bodies.length; i++) {
      const b = this.bodies[i];
      this.recs[i].push(b.x[0], b.x[1], b.x[2], b.q[0], b.q[1], b.q[2], b.q[3]);
    }
  }

  /**
   * Считать до момента deadline (performance.now()). true — бросок досчитан.
   * @param {number} deadline
   */
  run(deadline) {
    const maxSteps = Math.ceil(MAX_T / DT);
    while (!this.finished) {
      if (this.step >= maxSteps) {
        this.forceRest();
        this.finished = true;
        break;
      }
      this.tick();
      if (this.bodies.every((b) => b.done)) {
        if (this.step % REC !== 0) this.record();
        this.finished = true;
        break;
      }
      if ((this.step & 31) === 0 && now() > deadline) return false;
    }
    return true;
  }

  /** Один шаг расчёта. */
  tick() {
    const { bodies, pool, arena, obstacles, impacts, doneAt } = this;
    const n = bodies.length;
    const h = DT;
    const g = this.g;
    const step = ++this.step;
    const t = step * h;
    pool.n = 0;

    // 1. тяжесть
    for (const b of bodies) {
      if (b.done) continue;
      if (!b.snap) b.v[2] -= g * h;
      b.imp0 = 0;
      b.imp1 = 0;
    }

    // 2. касания: стол, стенки, кубики
    for (let i = 0; i < n; i++) {
      const b = bodies[i];
      if (b.done || b.snap) continue;
      const vr = b.vr;
      for (let k = 0; k < vr.length; k += 3) {
        const px = b.x[0] + vr[k];
        const py = b.x[1] + vr[k + 1];
        const pz = b.x[2] + vr[k + 2];
        if (pz < MARGIN) addContact(pool, b, i, -1, 0, vr[k], vr[k + 1], vr[k + 2], 0, 0, 1, E_TABLE, MU_TABLE, px, py);
        if (px < arena.x0) addContact(pool, b, i, -1, 1, vr[k], vr[k + 1], vr[k + 2], 1, 0, 0, E_WALL, MU_WALL, px, py);
        else if (px > arena.x1) addContact(pool, b, i, -1, 1, vr[k], vr[k + 1], vr[k + 2], -1, 0, 0, E_WALL, MU_WALL, px, py);
        if (py < arena.y0) addContact(pool, b, i, -1, 1, vr[k], vr[k + 1], vr[k + 2], 0, 1, 0, E_WALL, MU_WALL, px, py);
        else if (py > arena.y1) addContact(pool, b, i, -1, 1, vr[k], vr[k + 1], vr[k + 2], 0, -1, 0, E_WALL, MU_WALL, px, py);
      }
    }
    for (let i = 0; i < n; i++) {
      const a = bodies[i];
      for (let j = i + 1; j < n; j++) {
        if (a.done && bodies[j].done) continue;
        dieContact(pool, bodies, i, j);
      }
      for (const o of obstacles) obstacleContact(pool, a, i, o);
    }

    // 3. скорости: удары и трение (последовательные импульсы)
    for (let it = 0; it < ITER; it++) {
      for (let c = 0; c < pool.n; c++) solve(pool.items[c], bodies);
    }

    // учёт ударов для панели
    for (let c = 0; c < pool.n; c++) {
      const ct = pool.items[c];
      const b = bodies[ct.a];
      if (ct.kind === 0) {
        b.imp0 += ct.pn;
        b.ipx = ct.px;
        b.ipy = ct.py;
      } else if (ct.kind === 1) {
        if (ct.pn > b.imp1) {
          b.imp1 = ct.pn;
          b.iwx = ct.px;
          b.iwy = ct.py;
          b.iwnx = -ct.nx;
          b.iwny = -ct.ny;
        }
      } else if (ct.pn > IMPACT_MIN && t - b.last[2] > 0.06) {
        b.last[2] = t;
        impacts.push({ t, die: ct.a, kind: ct.kind === 2 ? 'die' : 'rest', x: ct.px, y: ct.py, j: ct.pn, nx: -ct.nx, ny: -ct.ny, other: ct.other });
      }
    }
    for (let i = 0; i < n; i++) {
      const b = bodies[i];
      if (b.done) continue;
      if (b.imp0 > IMPACT_MIN && t - b.last[0] > 0.05) {
        b.last[0] = t;
        impacts.push({ t, die: i, kind: 'table', x: b.ipx, y: b.ipy, j: b.imp0, nx: b.v[0], ny: b.v[1], other: -1 });
      }
      if (b.imp1 > IMPACT_MIN && t - b.last[1] > 0.05) {
        b.last[1] = t;
        impacts.push({ t, die: i, kind: 'wall', x: b.iwx, y: b.iwy, j: b.imp1, nx: b.iwnx, ny: b.iwny, other: -1 });
      }
    }

    // 4. движение
    for (let i = 0; i < n; i++) {
      const b = bodies[i];
      if (b.done) continue;
      b.touch = false;
      for (let c = 0; c < pool.n; c++) {
        const ct = pool.items[c];
        if (ct.a === i && ct.kind === 0) {
          b.touch = true;
          break;
        }
      }
      if (b.touch && !b.snap) {
        const kr = Math.exp(-ROLL_DAMP * h);
        b.w[0] *= kr;
        b.w[1] *= kr;
        b.w[2] *= Math.exp(-ROLL_DAMP * 1.5 * h);
        const ks = Math.exp(-SLIDE_DAMP * h);
        b.v[0] *= ks;
        b.v[1] *= ks;
      } else {
        const ka = Math.exp(-AIR_DAMP * h);
        b.w[0] *= ka;
        b.w[1] *= ka;
        b.w[2] *= ka;
      }
      const ws = Math.hypot(b.w[0], b.w[1], b.w[2]);
      if (!b.touch && b.x[2] > b.r * 0.9 && ws > b.wMax) {
        b.wMax = ws;
        b.wPeakStep = step;
      }
      b.x[0] += b.v[0] * h;
      b.x[1] += b.v[1] * h;
      b.x[2] += b.v[2] * h;
      integrateQ(b.q, b.w, h);
      quatToMat(b.q, b.R);
      updVerts(b);
      project(b, arena);
    }
    separate(bodies, obstacles);

    // 5. кто лёг
    for (let i = 0; i < n; i++) {
      const b = bodies[i];
      if (b.done) continue;
      if (b.snap) {
        b.snap--;
        if (!b.snap) settle(b);
        continue;
      }
      const sp = Math.hypot(b.v[0], b.v[1], b.v[2]);
      const ws = Math.hypot(b.w[0], b.w[1], b.w[2]);
      const quiet = b.touch && sp < 0.25 * b.r && ws < 0.6;
      b.calm = quiet ? b.calm + h : 0;
      const late = t > MAX_T - 0.6;
      if (b.calm > 0.06 || late) {
        const d = downFace(b.s, b.R);
        const tip = Math.acos(Math.min(1, -d.cos));
        if (tip < 0.42 || late) {
          // почти лёг: доворачиваемся ровно на грань за 0,1 с (глазом это последнее покачивание)
          startSnap(b, d.face, late ? 0.15 : 0.1);
        } else if (b.calm > 0.06) {
          // стоит на ребре: дать завалиться на ближнюю грань
          nudge(b, d.face);
          b.calm = 0;
        }
      }
    }
    for (let i = 0; i < n; i++) {
      if (bodies[i].done) {
        if (doneAt[i] < 0) doneAt[i] = Math.ceil(step / REC);
      } else doneAt[i] = -1;
    }
    if (step % REC === 0) this.record();
  }

  /** Кто так и не лёг за отведённое время (не должно случаться): положить ровно. */
  forceRest() {
    for (let i = 0; i < this.bodies.length; i++) {
      const b = this.bodies[i];
      if (b.done) continue;
      settle(b);
      this.doneAt[i] = Math.ceil(this.step / REC) + 1;
    }
    this.record();
  }

  /** @returns {SimResult} */
  result() {
    const bodies = this.bodies;
    return {
      frames: this.recs[0] ? this.recs[0].length / 7 : 0,
      rec: this.recs.map((r) => Float32Array.from(r)),
      down: bodies.map((b) => downFace(b.s, b.R).face),
      doneAt: this.doneAt.map((d) => Math.max(0, d)),
      wPeak: bodies.map((b) => Math.round(b.wPeakStep / REC)),
      impacts: this.impacts,
      steps: this.step,
    };
  }
}

/**
 * Прожить бросок целиком сразу (для проверок).
 * @param {Arena} arena
 * @param {DieInit[]} dice
 * @param {Obstacle[]} [obstacles]
 * @param {{gravity?: number}} [opts]
 * @returns {SimResult}
 */
export function simulate(arena, dice, obstacles = [], opts = {}) {
  const f = new Flight(arena, dice, obstacles, opts);
  f.run(Infinity);
  return f.result();
}

/**
 * Лечь ровно на нижнюю грань: без скорости, нижние вершины на столе.
 * @param {Body} b
 */
function settle(b) {
  b.done = true;
  b.snap = 0;
  b.v.fill(0);
  b.w.fill(0);
  const d = downFace(b.s, b.R);
  const fix = alignMat(rot(b.R, b.s.faces[d.face].n), [0, 0, -1]);
  b.q.set(matToQuat(matMul(fix, b.R)));
  quatToMat(b.q, b.R);
  updVerts(b);
  let minz = Infinity;
  for (let k = 2; k < b.vr.length; k += 3) minz = Math.min(minz, b.vr[k]);
  b.x[2] = -minz;
}

/**
 * @param {Pool} pool
 * @param {Body} b
 * @param {number} a
 * @param {number} other
 * @param {number} kind
 * @param {number} rx @param {number} ry @param {number} rz
 * @param {number} nx @param {number} ny @param {number} nz
 * @param {number} e @param {number} mu
 * @param {number} px @param {number} py
 */
function addContact(pool, b, a, other, kind, rx, ry, rz, nx, ny, nz, e, mu, px, py) {
  const c = pool.next();
  c.a = a;
  c.b = -1;
  c.kind = kind;
  c.rax = rx;
  c.ray = ry;
  c.raz = rz;
  c.rbx = 0;
  c.rby = 0;
  c.rbz = 0;
  c.nx = nx;
  c.ny = ny;
  c.nz = nz;
  c.mu = mu;
  c.pn = 0;
  c.ptx = 0;
  c.pty = 0;
  c.ptz = 0;
  c.px = px;
  c.py = py;
  c.other = other;
  // r × n
  const cx = ry * nz - rz * ny;
  const cy = rz * nx - rx * nz;
  const cz = rx * ny - ry * nx;
  c.kn = 1 / (1 + (cx * cx + cy * cy + cz * cz) / b.I);
  // скорость точки касания вдоль нормали до удара
  const vx = b.v[0] + b.w[1] * rz - b.w[2] * ry;
  const vy = b.v[1] + b.w[2] * rx - b.w[0] * rz;
  const vz = b.v[2] + b.w[0] * ry - b.w[1] * rx;
  const vn = vx * nx + vy * ny + vz * nz;
  c.bias = vn < -V_REST ? -e * vn : 0;
}

/**
 * Кубик о кубик: как шары радиуса rCol (кубики почти круглые).
 * @param {Pool} pool @param {Body[]} bodies @param {number} i @param {number} j
 */
function dieContact(pool, bodies, i, j) {
  const a = bodies[i];
  const b = bodies[j];
  const dx = a.x[0] - b.x[0];
  const dy = a.x[1] - b.x[1];
  const dz = a.x[2] - b.x[2];
  const ra = a.r * a.s.rCol;
  const rb = b.r * b.s.rCol;
  const d = Math.hypot(dx, dy, dz);
  if (d >= ra + rb + MARGIN || d < 1e-6) return;
  const nx = dx / d;
  const ny = dy / d;
  const nz = dz / d;
  const c = pool.next();
  c.a = i;
  c.b = j;
  c.kind = 2;
  c.rax = -nx * ra;
  c.ray = -ny * ra;
  c.raz = -nz * ra;
  c.rbx = nx * rb;
  c.rby = ny * rb;
  c.rbz = nz * rb;
  c.nx = nx;
  c.ny = ny;
  c.nz = nz;
  c.mu = MU_DIE;
  c.pn = 0;
  c.ptx = 0;
  c.pty = 0;
  c.ptz = 0;
  c.px = a.x[0] - nx * ra;
  c.py = a.x[1] - ny * ra;
  c.other = j;
  c.kn = 1 / 2; // нормаль через центры: вращение от неё не меняется
  const vn = (a.v[0] - b.v[0]) * nx + (a.v[1] - b.v[1]) * ny + (a.v[2] - b.v[2]) * nz;
  c.bias = vn < -V_REST ? -E_DIE * vn : 0;
  // лежащий кубик, в который врезались, снова оживает
  for (const x of [a, b]) {
    if (x.done) {
      x.done = false;
      x.calm = 0;
      x.snap = 0;
    }
  }
}

/**
 * Кубик о неподвижную помеху (лежащий кубик вне этого броска).
 * @param {Pool} pool @param {Body} a @param {number} i @param {Obstacle} o
 */
function obstacleContact(pool, a, i, o) {
  if (a.done) return;
  const dx = a.x[0] - o.x;
  const dy = a.x[1] - o.y;
  const dz = a.x[2] - o.z;
  const ra = a.r * a.s.rCol;
  const d = Math.hypot(dx, dy, dz);
  if (d >= ra + o.r + MARGIN || d < 1e-6) return;
  const nx = dx / d;
  const ny = dy / d;
  const nz = dz / d;
  const c = pool.next();
  c.a = i;
  c.b = -1;
  c.kind = 3;
  c.rax = -nx * ra;
  c.ray = -ny * ra;
  c.raz = -nz * ra;
  c.rbx = 0;
  c.rby = 0;
  c.rbz = 0;
  c.nx = nx;
  c.ny = ny;
  c.nz = nz;
  c.mu = MU_DIE;
  c.pn = 0;
  c.ptx = 0;
  c.pty = 0;
  c.ptz = 0;
  c.px = a.x[0] - nx * ra;
  c.py = a.x[1] - ny * ra;
  c.other = o.id;
  c.kn = 1;
  const vn = a.v[0] * nx + a.v[1] * ny + a.v[2] * nz;
  c.bias = vn < -V_REST ? -E_DIE * vn : 0;
}

/**
 * Один проход по касанию: нормальный удар и трение.
 * @param {Contact} c @param {Body[]} bodies
 */
function solve(c, bodies) {
  const A = bodies[c.a];
  const B = c.b >= 0 ? bodies[c.b] : null;
  // скорость точки касания: A относительно B
  let vx = A.v[0] + A.w[1] * c.raz - A.w[2] * c.ray;
  let vy = A.v[1] + A.w[2] * c.rax - A.w[0] * c.raz;
  let vz = A.v[2] + A.w[0] * c.ray - A.w[1] * c.rax;
  if (B) {
    vx -= B.v[0] + B.w[1] * c.rbz - B.w[2] * c.rby;
    vy -= B.v[1] + B.w[2] * c.rbx - B.w[0] * c.rbz;
    vz -= B.v[2] + B.w[0] * c.rby - B.w[1] * c.rbx;
  }
  const vn = vx * c.nx + vy * c.ny + vz * c.nz;
  let dp = (c.bias - vn) * c.kn;
  const pn = Math.max(0, c.pn + dp);
  dp = pn - c.pn;
  c.pn = pn;
  if (dp) applyImp(A, B, c, c.nx * dp, c.ny * dp, c.nz * dp);

  // трение: гасит скольжение точки касания, не сильнее μ·N
  vx = A.v[0] + A.w[1] * c.raz - A.w[2] * c.ray;
  vy = A.v[1] + A.w[2] * c.rax - A.w[0] * c.raz;
  vz = A.v[2] + A.w[0] * c.ray - A.w[1] * c.rax;
  if (B) {
    vx -= B.v[0] + B.w[1] * c.rbz - B.w[2] * c.rby;
    vy -= B.v[1] + B.w[2] * c.rbx - B.w[0] * c.rbz;
    vz -= B.v[2] + B.w[0] * c.rby - B.w[1] * c.rbx;
  }
  const vn2 = vx * c.nx + vy * c.ny + vz * c.nz;
  const tx = vx - c.nx * vn2;
  const ty = vy - c.ny * vn2;
  const tz = vz - c.nz * vn2;
  const vt = Math.hypot(tx, ty, tz);
  if (vt < 1e-6) return;
  const ux = tx / vt;
  const uy = ty / vt;
  const uz = tz / vt;
  // эффективная масса вдоль скольжения
  const cx = c.ray * uz - c.raz * uy;
  const cy = c.raz * ux - c.rax * uz;
  const cz = c.rax * uy - c.ray * ux;
  let k = 1 + (cx * cx + cy * cy + cz * cz) / A.I;
  if (B) {
    const bx = c.rby * uz - c.rbz * uy;
    const by = c.rbz * ux - c.rbx * uz;
    const bz = c.rbx * uy - c.rby * ux;
    k += 1 + (bx * bx + by * by + bz * bz) / B.I;
  }
  const d = vt / k;
  let nx = c.ptx - ux * d;
  let ny = c.pty - uy * d;
  let nz = c.ptz - uz * d;
  const lim = c.mu * c.pn;
  const l = Math.hypot(nx, ny, nz);
  if (l > lim) {
    const s = lim / (l || 1);
    nx *= s;
    ny *= s;
    nz *= s;
  }
  const jx = nx - c.ptx;
  const jy = ny - c.pty;
  const jz = nz - c.ptz;
  c.ptx = nx;
  c.pty = ny;
  c.ptz = nz;
  applyImp(A, B, c, jx, jy, jz);
}

/**
 * Импульс p в точку касания: A получает +p, B получает −p.
 * @param {Body} A @param {Body|null} B @param {Contact} c
 * @param {number} px @param {number} py @param {number} pz
 */
function applyImp(A, B, c, px, py, pz) {
  A.v[0] += px;
  A.v[1] += py;
  A.v[2] += pz;
  A.w[0] += (c.ray * pz - c.raz * py) / A.I;
  A.w[1] += (c.raz * px - c.rax * pz) / A.I;
  A.w[2] += (c.rax * py - c.ray * px) / A.I;
  if (B) {
    B.v[0] -= px;
    B.v[1] -= py;
    B.v[2] -= pz;
    B.w[0] -= (c.rby * pz - c.rbz * py) / B.I;
    B.w[1] -= (c.rbz * px - c.rbx * pz) / B.I;
    B.w[2] -= (c.rbx * py - c.rby * px) / B.I;
  }
}

/**
 * Кватернион шагает за угловой скоростью (в мире).
 * @param {Float64Array} q @param {ArrayLike<number>} w @param {number} h
 */
function integrateQ(q, w, h) {
  const qw = q[0];
  const qx = q[1];
  const qy = q[2];
  const qz = q[3];
  const k = 0.5 * h;
  q[0] = qw + k * (-w[0] * qx - w[1] * qy - w[2] * qz);
  q[1] = qx + k * (w[0] * qw + w[1] * qz - w[2] * qy);
  q[2] = qy + k * (w[1] * qw + w[2] * qx - w[0] * qz);
  q[3] = qz + k * (w[2] * qw + w[0] * qy - w[1] * qx);
  const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  q[0] /= l;
  q[1] /= l;
  q[2] /= l;
  q[3] /= l;
}

/**
 * Вершины не уходят под стол и за стенки: тело выталкивается обратно.
 * @param {Body} b @param {Arena} A
 */
function project(b, A) {
  const vr = b.vr;
  let minx = Infinity;
  let maxx = -Infinity;
  let miny = Infinity;
  let maxy = -Infinity;
  let minz = Infinity;
  for (let k = 0; k < vr.length; k += 3) {
    if (vr[k] < minx) minx = vr[k];
    if (vr[k] > maxx) maxx = vr[k];
    if (vr[k + 1] < miny) miny = vr[k + 1];
    if (vr[k + 1] > maxy) maxy = vr[k + 1];
    if (vr[k + 2] < minz) minz = vr[k + 2];
  }
  if (b.x[2] + minz < 0) b.x[2] = -minz;
  if (b.x[0] + minx < A.x0) b.x[0] = A.x0 - minx;
  else if (b.x[0] + maxx > A.x1) b.x[0] = A.x1 - maxx;
  if (b.x[1] + miny < A.y0) b.x[1] = A.y0 - miny;
  else if (b.x[1] + maxy > A.y1) b.x[1] = A.y1 - maxy;
}

/**
 * Кубики не входят друг в друга.
 * @param {Body[]} bodies @param {Obstacle[]} obstacles
 */
function separate(bodies, obstacles) {
  for (let i = 0; i < bodies.length; i++) {
    const a = bodies[i];
    const ra = a.r * a.s.rCol;
    for (let j = i + 1; j < bodies.length; j++) {
      const b = bodies[j];
      const rb = b.r * b.s.rCol;
      const dx = a.x[0] - b.x[0];
      const dy = a.x[1] - b.x[1];
      const dz = a.x[2] - b.x[2];
      const d = Math.hypot(dx, dy, dz);
      const over = ra + rb - d;
      if (over <= 0 || d < 1e-6) continue;
      const k = (over / d) * 0.5;
      // по высоте не выталкиваем ниже стола: делим только по плоскости, если оба на столе
      if (!a.done) {
        a.x[0] += dx * k;
        a.x[1] += dy * k;
        a.x[2] = Math.max(a.x[2] + dz * k, a.x[2]);
      }
      if (!b.done) {
        b.x[0] -= dx * k;
        b.x[1] -= dy * k;
        b.x[2] = Math.max(b.x[2] - dz * k, b.x[2]);
      }
    }
    for (const o of obstacles) {
      if (a.done) continue;
      const dx = a.x[0] - o.x;
      const dy = a.x[1] - o.y;
      const dz = a.x[2] - o.z;
      const d = Math.hypot(dx, dy, dz);
      const over = ra + o.r - d;
      if (over <= 0 || d < 1e-6) continue;
      a.x[0] += (dx / d) * over;
      a.x[1] += (dy / d) * over;
      a.x[2] = Math.max(a.x[2] + (dz / d) * over, a.x[2]);
    }
  }
}

/**
 * Доворот на грань: равномерно за time секунд, без скорости.
 * @param {Body} b @param {number} face @param {number} time
 */
function startSnap(b, face, time) {
  const n = rot(b.R, b.s.faces[face].n);
  const cx = n[1] * -1 - n[2] * 0;
  const cy = n[2] * 0 - n[0] * -1;
  const s = Math.hypot(cx, cy);
  const ang = Math.atan2(s, -n[2]);
  const steps = Math.max(1, Math.round(time / DT));
  b.v.fill(0);
  if (s < 1e-9 || ang < 1e-4) {
    b.w.fill(0);
  } else {
    const k = ang / (steps * DT) / s;
    b.w[0] = cx * k;
    b.w[1] = cy * k;
    b.w[2] = 0;
  }
  b.snap = steps;
}

/**
 * Кубик застыл на ребре: подтолкнуть к ближней грани.
 * @param {Body} b @param {number} face
 */
function nudge(b, face) {
  const n = rot(b.R, b.s.faces[face].n);
  // ось: n × (вниз)
  const cx = n[1] * -1;
  const cy = -n[0] * -1;
  const s = Math.hypot(cx, cy) || 1;
  b.w[0] += (cx / s) * 3;
  b.w[1] += (cy / s) * 3;
}

// ───────────── план броска ─────────────

/**
 * @typedef {object} PlanDie
 * @property {DieInit} init
 * @property {number} want      какой гранью должен лечь (из shape.downFor[значение])
 * @property {boolean} visible  кубик был виден до броска (подписи менять нельзя)
 */

/**
 * @typedef {object} Plan
 * @property {SimResult} sim
 * @property {Float64Array[]} S       по кубику: поворот подписей (симметрия), единичный, если не нужен
 * @property {number[]} switchAt      с какого кадра действует S (0 — с самого начала)
 * @property {number[]} yaw           доворот вокруг вертикали к концу, чтобы цифра читалась прямо
 * @property {number} trials
 * @property {number} ms
 * @property {DieInit[]} inits        начальные состояния, с которыми посчитан полёт
 * @property {Arena} arena
 */

const ID = axisAngle(1, 0, 0, 0);

/**
 * Подбор броска, в котором каждый кубик ложится нужной гранью. Считается
 * кусками: work(мс) возвращает true, когда план готов (см. Flight).
 */
export class Planner {
  /**
   * @param {object} o
   * @param {Arena} o.arena
   * @param {PlanDie[]} o.dice
   * @param {Obstacle[]} [o.obstacles]
   * @param {(i: number, trial: number) => DieInit} [o.vary]  новое начало для видимого кубика
   * @param {number} [o.budget]     мс на перебор для видимых кубиков (всего, за все кадры)
   * @param {number} [o.maxTrials]  не больше стольких попыток
   * @param {boolean} [o.upright]   довернуть, чтобы верхняя цифра стояла прямо (по умолчанию да)
   */
  constructor(o) {
    this.o = o;
    this.inits = o.dice.map((d) => d.init);
    this.trials = 1;
    this.spent = 0;
    /** @type {Plan|null} */
    this.plan = null;
    this.flight = new Flight(o.arena, this.inits, o.obstacles);
  }

  /**
   * Поработать не дольше ms миллисекунд. true — план готов (this.plan).
   * @param {number} ms
   */
  work(ms) {
    if (this.plan) return true;
    const o = this.o;
    const t0 = now();
    const deadline = t0 + ms;
    const budget = o.budget ?? 40;
    const maxTrials = o.maxTrials ?? 600;
    for (;;) {
      if (!this.flight.run(deadline)) break;
      const sim = this.flight.result();
      let ok = true;
      for (let i = 0; i < o.dice.length; i++) {
        const d = o.dice[i];
        if (d.visible && sim.down[i] !== d.want) ok = false;
      }
      const spent = this.spent + now() - t0;
      if (ok || !o.vary || spent > budget || this.trials >= maxTrials) {
        this.plan = this.finish(sim);
        break;
      }
      // не та грань у видимого кубика: другое начальное вращение
      for (let i = 0; i < o.dice.length; i++) {
        const d = o.dice[i];
        if (d.visible && sim.down[i] !== d.want) this.inits[i] = o.vary(i, this.trials);
      }
      this.trials++;
      this.flight = new Flight(o.arena, this.inits, o.obstacles);
      if (now() > deadline) break;
    }
    this.spent += now() - t0;
    if (this.plan) this.plan.ms = this.spent;
    return !!this.plan;
  }

  /**
   * @param {SimResult} sim
   * @returns {Plan}
   */
  finish(sim) {
    const o = this.o;
    /** @type {Float64Array[]} */
    const S = [];
    /** @type {number[]} */
    const switchAt = [];
    /** @type {number[]} */
    const yaw = [];
    for (let i = 0; i < o.dice.length; i++) {
      const d = o.dice[i];
      const s = d.init.shape;
      const land = sim.down[i];
      if (land === d.want) {
        S.push(ID);
        switchAt.push(0);
      } else {
        // подписи повернуть симметрией: нужная грань туда, где кубик лёг
        let g = s.symFace.findIndex((m) => m[d.want] === land);
        if (g < 0) g = 0;
        S.push(s.sym[g]);
        switchAt.push(d.visible ? sim.wPeak[i] : 0);
      }
      yaw.push(o.upright === false ? 0 : uprightYaw(s, finalMat(sim, i), S[i], d.want));
    }
    return { sim, S, switchAt, yaw, trials: this.trials, ms: 0, inits: this.inits.slice(), arena: o.arena };
  }
}

/**
 * Посчитать план сразу целиком (для проверок и для одного кубика).
 * @param {ConstructorParameters<typeof Planner>[0]} o
 * @returns {Plan}
 */
export function plan(o) {
  const p = new Planner(o);
  p.work(Infinity);
  return /** @type {Plan} */ (p.plan);
}

/**
 * Поворот кубика в последнем кадре.
 * @param {SimResult} sim @param {number} i
 */
export function finalMat(sim, i) {
  const r = sim.rec[i];
  const k = (sim.frames - 1) * 7;
  return quatToMat([r[k + 3], r[k + 4], r[k + 5], r[k + 6]]);
}

/**
 * На какой угол повернуть кубик вокруг вертикали, чтобы цифра результата
 * стояла прямо (верх цифры к верху экрана). Для к4 — одна из трёх цифр у вершины.
 * @param {Shape} s
 * @param {ArrayLike<number>} R   поворот в последнем кадре
 * @param {ArrayLike<number>} S   поворот подписей
 * @param {number} down           грань снизу (в подписях)
 */
export function uprightYaw(s, R, S, down) {
  const M = matMul(R, S);
  /** @type {import('./shapes.js').Label|undefined} */
  let lab;
  if (s.id === 'd4') {
    // три подписи с цифрой результата смотрят на верхнюю вершину; берём ту, что ближе к прямой
    const value = s.valueOfDown[down];
    let best = Infinity;
    for (const l of s.labels) {
      if (l.text !== String(value)) continue;
      const u = rot(M, l.up);
      const a = Math.abs(wrap(Math.atan2(-1, 0) - Math.atan2(u[1], u[0])));
      if (a < best) {
        best = a;
        lab = l;
      }
    }
  } else {
    const top = s.faces[down].opp;
    lab = s.labels.find((l) => l.face === top);
  }
  if (!lab) return 0;
  const u = rot(M, lab.up);
  if (Math.hypot(u[0], u[1]) < 1e-6) return 0;
  return wrap(Math.atan2(-1, 0) - Math.atan2(u[1], u[0]));
}

/** @param {number} a */
function wrap(a) {
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a < -Math.PI) a += 2 * Math.PI;
  return a;
}

/**
 * Поворот кубика для показа в кадре f (плавно между записанными кадрами).
 * Сюда входят подписи (S с кадра switchAt) и доворот цифры (yaw растёт к концу).
 * Доворот меняет, куда смотрят углы кубика, поэтому кубик у самой стенки
 * чуть сдвигается от неё: ни один угол не уходит за раму.
 * @param {Plan} p
 * @param {number} i
 * @param {number} f       дробный кадр
 * @param {Float64Array} [out]
 */
export function poseAt(p, i, f, out = new Float64Array(12)) {
  const sim = p.sim;
  const r = sim.rec[i];
  const last = sim.frames - 1;
  const ff = Math.min(Math.max(f, 0), last);
  const a = Math.floor(ff);
  const b = Math.min(last, a + 1);
  const t = ff - a;
  const ka = a * 7;
  const kb = b * 7;
  out[0] = r[ka] + (r[kb] - r[ka]) * t;
  out[1] = r[ka + 1] + (r[kb + 1] - r[ka + 1]) * t;
  out[2] = r[ka + 2] + (r[kb + 2] - r[ka + 2]) * t;
  // кватернион: короткий путь и нормировка (между кадрами 1/120 с — хватает)
  let bw = r[kb + 3];
  let bx = r[kb + 4];
  let by = r[kb + 5];
  let bz = r[kb + 6];
  if (r[ka + 3] * bw + r[ka + 4] * bx + r[ka + 5] * by + r[ka + 6] * bz < 0) {
    bw = -bw;
    bx = -bx;
    by = -by;
    bz = -bz;
  }
  const q = [r[ka + 3] + (bw - r[ka + 3]) * t, r[ka + 4] + (bx - r[ka + 4]) * t, r[ka + 5] + (by - r[ka + 5]) * t, r[ka + 6] + (bz - r[ka + 6]) * t];
  const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  for (let k = 0; k < 4; k++) q[k] /= l;
  const R = quatToMat(q);
  const end = Math.max(1, sim.doneAt[i]);
  const ramp = smooth(Math.min(1, ff / end));
  const Y = axisAngle(0, 0, 1, p.yaw[i] * ramp);
  const M = ff >= p.switchAt[i] ? matMul(matMul(Y, R), p.S[i]) : matMul(Y, R);
  for (let k = 0; k < 9; k++) out[3 + k] = M[k];
  // углы кубика не за рамой (и при ударе о стенку тоже)
  const A = p.arena;
  const init = p.inits[i];
  if (A && init) {
    const s = init.shape;
    const rr = init.r;
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    for (const v of s.v) {
      const x = (M[0] * v[0] + M[1] * v[1] + M[2] * v[2]) * rr;
      const y = (M[3] * v[0] + M[4] * v[1] + M[5] * v[2]) * rr;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    out[0] += Math.max(0, A.x0 - (out[0] + x0)) - Math.max(0, out[0] + x1 - A.x1);
    out[1] += Math.max(0, A.y0 - (out[1] + y0)) - Math.max(0, out[1] + y1 - A.y1);
  }
  return out;
}

/** @param {number} x */
function smooth(x) {
  return x * x * (3 - 2 * x);
}

/** @returns {number} */
function now() {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}
