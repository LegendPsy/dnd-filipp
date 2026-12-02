// @ts-check
// Воздействия мира: удар, толчок, встряска, втягивание, притяжение пальцем.
// Описаны один раз и общие для всего приложения (план 4.3). Авторские
// эффекты этапа G не рисуют движение руками, а зовут эти воздействия.
//
// Удар считается от точки: сила падает с расстоянием, соседей толкает
// волной с задержкой по расстоянию, лёгкие тела летят дальше тяжёлых,
// всё возвращается пружиной с перелётом (это и есть отдача).

import { CH, NCH } from './kinds.js';
import { center, distTo, nearest, clamp } from './world.js';

/** Скорость волны от точки удара, px/мс (300 px за ~0,16 с — волну видно глазом). */
export const WAVE_SPEED = 1.9;
/** Скорость фронта толчка, px/мс. */
const PUSH_SPEED = 2.6;
/** Импульс удара на единицу силы (px/мс × масса). */
const HIT_J = 0.3;
/** Доля удара, которая достаётся соседям (тело под ударом получает больше). */
const NEIGH = 0.7;
/** Импульс толчка на единицу силы. */
const PUSH_J = 0.2;
/** Импульс одного рывка встряски на единицу силы. */
const QUAKE_J = 0.16;
/** Промежуток между рывками встряски, мс. */
const QUAKE_GAP = 46;

/** @typedef {import('./world.js').World} World */
/** @typedef {import('./world.js').Body} Body */
/** @typedef {import('./world.js').Vec} Vec */
/** @typedef {import('./world.js').ReachInfo} ReachInfo */

/**
 * Во сколько раз пик качания пружины меньше «скорость / частота»
 * (для затухания z). Нужен, чтобы задавать наклон и проминание в градусах,
 * а не в скоростях.
 * @param {number} z
 */
function peakFactor(z) {
  const s = Math.sqrt(1 - z * z);
  return Math.exp((-z / s) * Math.atan2(s, z));
}

/**
 * Скорость, после которой канал тела качнётся примерно до target.
 * @param {Body} b
 * @param {number} target
 */
function kickFor(b, target) {
  return (target * b.w) / peakFactor(b.k.z);
}

/** @param {number} p */
function pw(p) {
  return clamp(Number.isFinite(p) ? p : 3, 0.5, 5);
}

/**
 * @param {Vec|null|undefined} d
 * @returns {Vec|null}
 */
function unit(d) {
  if (!d) return null;
  const l = Math.hypot(d.x, d.y);
  return l > 1e-6 ? { x: d.x / l, y: d.y / l } : null;
}

/** @returns {number[]} */
const zero = () => new Array(NCH).fill(0);

/**
 * Характер удара (B3): чем один удар отличается от другого при той же силе.
 * Все множители по умолчанию 1 — это удар B1. Числа для 13 видов урона
 * лежат в таблице react.js, здесь только их смысл.
 * @typedef {object} Feel
 * @property {number} [imp]    сила толчка тела под точкой
 * @property {number} [reach]  как далеко расходится волна
 * @property {number} [neigh]  сколько достаётся соседям
 * @property {number} [wave]   скорость волны (свет и молния быстрые, кислота медленная)
 * @property {number} [spin]   поворот
 * @property {number} [tilt]   наклон «в глубину»
 * @property {number} [press]  проминание (меньше нуля — тело распирает к глазу)
 * @property {number} [sink]   насколько удар «в экран» садит тело вниз
 * @property {number} [jit]    разброс от удара к удару (0 — всегда одинаково)
 * @property {boolean} [corner] край приподнимается углом (хлопок)
 */

/**
 * @param {Feel|undefined} f
 * @returns {Required<Feel>}
 */
function feelOf(f) {
  return {
    imp: f?.imp ?? 1,
    reach: f?.reach ?? 1,
    neigh: f?.neigh ?? 1,
    wave: f?.wave ?? 1,
    spin: f?.spin ?? 1,
    tilt: f?.tilt ?? 1,
    press: f?.press ?? 1,
    sink: f?.sink ?? 1,
    jit: f?.jit ?? 1,
    corner: f?.corner ?? false,
  };
}

/**
 * Удар в точку. Тело под точкой проминается и наклоняется к месту удара,
 * панель проседает, соседей расталкивает волна от точки.
 * @param {World} world
 * @param {object} o
 * @param {number} o.x           точка в координатах сцены
 * @param {number} o.y
 * @param {number} [o.power]     сила 1…5
 * @param {Vec|null} [o.dir]     откуда летит удар (снаряд); нет — удар «в экран»
 * @param {string|null} [o.kind] вид урона (ответ на вид урона — strike.js, B3)
 * @param {string|null} [o.src]  кто ударил: 'dice' — кубик (лежащие кубики на это не подпрыгивают)
 * @param {Feel} [o.feel]        характер удара (B3); нет — обычный удар
 * @param {number} [o.strike]    номер удара для reach (B3)
 */
export function hit(world, o) {
  world.prepare();
  const P = pw(o.power ?? 3);
  const f = feelOf(o.feel);
  const J = HIT_J * P * f.imp;
  const R = (110 + 30 * P) * f.reach;
  const dir = unit(o.dir);
  const rnd = world.rand;
  const frac = P / 5;

  for (const b of world.bodies) {
    if (b.k.fixed) continue;
    const r = b.rect;
    const k = b.k;
    const c = center(r);
    const d = distTo(r, o.x, o.y);
    const jit = 1 + f.jit * 0.3 * (rnd() - 0.5);
    const dv = zero();
    /** @type {ReachInfo} */
    const info = { type: 'hit', at: { x: o.x, y: o.y }, power: P, kind: o.kind ?? null, dir, direct: d === 0, fall: 1, src: o.src ?? null, strike: o.strike };

    if (d === 0) {
      // тело под самой точкой удара
      const u = clamp((o.x - c.x) / (r.w / 2 || 1), -1, 1);
      const v = clamp((o.y - c.y) / (r.h / 2 || 1), -1, 1);
      const imp = (J * jit) / k.m;
      if (dir) {
        dv[CH.X] = dir.x * imp;
        dv[CH.Y] = dir.y * imp;
        // удар не в центр разворачивает тело
        const torque = u * dir.y - v * dir.x;
        dv[CH.R] = kickFor(b, k.rot * 0.9 * torque * frac * f.spin);
      } else {
        // удар «в экран»: тело проседает вниз
        dv[CH.Y] = imp * f.sink;
        dv[CH.R] = kickFor(b, k.rot * 0.25 * (rnd() - 0.5) * frac * f.spin * f.jit);
      }
      // проминается и наклоняется: край под ударом уходит вглубь
      dv[CH.S] = -kickFor(b, k.press * frac * jit * f.press);
      dv[CH.TY] = kickFor(b, k.tilt * u * frac * jit * f.tilt);
      dv[CH.TX] = -kickFor(b, k.tilt * v * frac * jit * f.tilt);
      if (f.corner) {
        // хлопок: угол, ближний к точке, подбрасывает
        dv[CH.TY] += kickFor(b, k.tilt * 0.6 * Math.sign(u || 1) * frac);
        dv[CH.TX] -= kickFor(b, k.tilt * 0.6 * Math.sign(v || 1) * frac);
      }
      world.schedule(b, 0, dv, info);
      continue;
    }

    // сосед: волна от точки удара
    const fall = 1 / (1 + (d / R) * (d / R));
    info.fall = fall;
    let nx = c.x - o.x;
    let ny = c.y - o.y;
    if (dir) {
      // у снаряда волна вытянута по ходу полёта
      const l = Math.hypot(nx, ny) || 1;
      nx = nx / l + dir.x * 0.6;
      ny = ny / l + dir.y * 0.6;
    }
    const n = unit({ x: nx, y: ny }) ?? { x: 0, y: 1 };
    const imp = (J * NEIGH * f.neigh * fall * jit) / k.m;
    dv[CH.X] = n.x * imp;
    dv[CH.Y] = n.y * imp;
    // сила приходит в ближний к удару край: тело чуть проворачивается
    const q = nearest(r, o.x, o.y);
    const torque = ((q.x - c.x) * n.y - (q.y - c.y) * n.x) / b.lever;
    dv[CH.R] = kickFor(b, k.rot * 0.8 * torque * fall * frac * f.spin);
    // ближний к удару край приседает
    dv[CH.TY] = kickFor(b, -k.tilt * 0.45 * n.x * fall * frac * f.tilt);
    dv[CH.TX] = kickFor(b, k.tilt * 0.45 * n.y * fall * frac * f.tilt);
    dv[CH.S] = -kickFor(b, k.press * 0.25 * fall * frac * f.press);
    world.schedule(b, d / (WAVE_SPEED * f.wave), dv, info);
  }
}

/** Скорость, с которой разрез проходит по экрану, px/мс. */
const CUT_SPEED = 3.2;

/**
 * Разрез (B3, рубящий урон): линия проходит через точку по направлению dir.
 * Тела, через которые прошла линия, и соседи по обе стороны расходятся
 * от линии в разные стороны и сходятся обратно пружиной. Разрез идёт
 * от начала линии к концу: дальние тела вздрагивают позже.
 * @param {World} world
 * @param {object} o
 * @param {number} o.x
 * @param {number} o.y
 * @param {Vec} o.dir            куда идёт разрез
 * @param {number} [o.len]       длина линии, px
 * @param {number} [o.power]
 * @param {string|null} [o.kind]
 * @param {string|null} [o.src]
 * @param {number} [o.strike]
 * @returns {{a: Vec, b: Vec}} начало и конец линии (для рисунка)
 */
export function cut(world, o) {
  world.prepare();
  const n = unit(o.dir) ?? { x: 0.8, y: 0.6 };
  const P = pw(o.power ?? 3);
  const frac = P / 5;
  const len = o.len ?? 240 + 40 * P;
  const m = { x: -n.y, y: n.x }; // поперёк линии
  const a = { x: o.x - (n.x * len) / 2, y: o.y - (n.y * len) / 2 };
  const e = { x: o.x + (n.x * len) / 2, y: o.y + (n.y * len) / 2 };
  const W = 60 + 14 * P; // насколько далеко от линии ещё чувствуется
  const rnd = world.rand;
  for (const b of world.bodies) {
    if (b.k.fixed) continue;
    const k = b.k;
    const r = b.rect;
    const c = center(r);
    const crossed = segHitsRect(a, e, r);
    const s = (c.x - o.x) * m.x + (c.y - o.y) * m.y; // сторона и расстояние от линии
    const along = clamp((c.x - a.x) * n.x + (c.y - a.y) * n.y, 0, len);
    const gap = crossed ? 0 : Math.max(0, distToLine(r, a, e));
    const fall = crossed ? 1 : 1 / (1 + (gap / W) * (gap / W));
    if (fall < 0.05) continue;
    const side = s >= 0 ? 1 : -1;
    const jit = 0.9 + 0.2 * rnd();
    // разошлись поперёк линии, немного вдоль (лезвие тащит)
    const imp = (HIT_J * P * 0.85 * fall * jit) / k.m;
    const dv = zero();
    dv[CH.X] = (m.x * side * 1 + n.x * 0.35) * imp;
    dv[CH.Y] = (m.y * side * 1 + n.y * 0.35) * imp;
    // кромка у линии уходит вглубь: тело наклоняется к разрезу
    dv[CH.TY] = kickFor(b, -k.tilt * 0.7 * m.x * side * fall * frac);
    dv[CH.TX] = kickFor(b, k.tilt * 0.7 * m.y * side * fall * frac);
    // и разворачивается от линии
    dv[CH.R] = kickFor(b, k.rot * 0.7 * side * fall * frac);
    /** @type {ReachInfo} */
    const info = { type: 'cut', at: { x: o.x, y: o.y }, power: P, kind: o.kind ?? null, dir: n, direct: crossed, fall, src: o.src ?? null, strike: o.strike };
    world.schedule(b, along / CUT_SPEED, dv, info);
  }
  return { a, b: e };
}

/**
 * Пересекает ли отрезок прямоугольник (или лежит внутри).
 * @param {Vec} a @param {Vec} b @param {import('./world.js').Rect} r
 */
export function segHitsRect(a, b, r) {
  let t0 = 0;
  let t1 = 1;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  /** @type {[number, number][]} */
  const tests = [
    [-dx, a.x - r.x],
    [dx, r.x + r.w - a.x],
    [-dy, a.y - r.y],
    [dy, r.y + r.h - a.y],
  ];
  for (const [p, q] of tests) {
    if (p === 0) {
      if (q < 0) return false;
      continue;
    }
    const t = q / p;
    if (p < 0) {
      if (t > t1) return false;
      if (t > t0) t0 = t;
    } else {
      if (t < t0) return false;
      if (t < t1) t1 = t;
    }
  }
  return t0 <= t1;
}

/**
 * Расстояние от прямоугольника до отрезка (по углам и середине — для спада силы).
 * @param {import('./world.js').Rect} r @param {Vec} a @param {Vec} b
 */
function distToLine(r, a, b) {
  const pts = [
    { x: r.x, y: r.y },
    { x: r.x + r.w, y: r.y },
    { x: r.x, y: r.y + r.h },
    { x: r.x + r.w, y: r.y + r.h },
    center(r),
  ];
  let best = Infinity;
  for (const p of pts) best = Math.min(best, distSeg(p, a, b));
  return best;
}

/** @param {Vec} p @param {Vec} a @param {Vec} b */
function distSeg(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy || 1;
  const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / l2, 0, 1);
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

/**
 * Толчок одному телу (B3): готовая прибавка скорости по каналам, в долях
 * его хода. Для дрожи (электричество), покачивания (яд), дрейфа (психическая).
 * Значения — доли от предела тела: x, y — от хода, r — от поворота,
 * tx, ty — от наклона, s — от проминания.
 * @param {World} world
 * @param {Body} b
 * @param {{x?: number, y?: number, r?: number, tx?: number, ty?: number, s?: number}} d
 * @param {number} [delay]
 * @param {ReachInfo} [info]
 */
export function nudge(world, b, d, delay = 0, info) {
  if (b.k.fixed) return;
  const k = b.k;
  const dv = zero();
  // скорость, при которой тело качнётся примерно на эту долю хода
  dv[CH.X] = kickFor(b, k.move * (d.x ?? 0));
  dv[CH.Y] = kickFor(b, k.move * (d.y ?? 0));
  dv[CH.R] = kickFor(b, k.rot * (d.r ?? 0));
  dv[CH.TX] = kickFor(b, k.tilt * (d.tx ?? 0));
  dv[CH.TY] = kickFor(b, k.tilt * (d.ty ?? 0));
  dv[CH.S] = kickFor(b, k.press * (d.s ?? 0));
  world.schedule(b, delay, dv, info ?? { type: 'nudge', at: center(b.rect), power: 1, kind: null, dir: null, direct: false, fall: 0, src: null });
}

/**
 * Толчок: порыв в одну сторону от точки (свайп, ветер, отбрасывание).
 * Тела впереди по ходу толкает сильнее и позже, сбоку и позади — слабее.
 * @param {World} world
 * @param {object} o
 * @param {Vec} o.dir            куда толкает
 * @param {number} [o.x]         откуда идёт фронт (нет — от края экрана)
 * @param {number} [o.y]
 * @param {number} [o.power]
 * @param {string|null} [o.kind]
 * @param {string|null} [o.src]
 */
export function push(world, o) {
  world.prepare();
  const n = unit(o.dir);
  if (!n) return;
  const P = pw(o.power ?? 3);
  const frac = P / 5;
  const rnd = world.rand;
  const F = world.frame;
  // точка, откуда идёт фронт
  const ox = o.x ?? F.x + F.w / 2 - (n.x * F.w) / 2;
  const oy = o.y ?? F.y + F.h / 2 - (n.y * F.h) / 2;
  const W = 140 + 35 * P;

  for (const b of world.bodies) {
    if (b.k.fixed) continue;
    const k = b.k;
    const c = center(b.rect);
    const along = (c.x - ox) * n.x + (c.y - oy) * n.y;
    const perp = Math.abs((c.x - ox) * n.y - (c.y - oy) * n.x);
    let fall = 1 / (1 + (perp / W) * (perp / W));
    if (along < -20) fall *= Math.exp((along + 20) / 120);
    if (fall < 0.02) continue;
    const jit = 0.85 + 0.3 * rnd();
    const imp = (PUSH_J * P * fall * jit) / k.m;
    const dv = zero();
    dv[CH.X] = n.x * imp;
    dv[CH.Y] = n.y * imp;
    // сторона, в которую ударил порыв, приседает; лёгкий разворот
    dv[CH.TY] = kickFor(b, -k.tilt * 0.4 * n.x * fall * frac);
    dv[CH.TX] = kickFor(b, k.tilt * 0.4 * n.y * fall * frac);
    dv[CH.R] = kickFor(b, k.rot * 0.5 * (rnd() - 0.5) * fall * frac);
    /** @type {ReachInfo} */
    const info = { type: 'push', at: { x: ox, y: oy }, power: P, kind: o.kind ?? null, dir: n, direct: false, fall, src: o.src ?? null };
    world.schedule(b, Math.max(0, along) / PUSH_SPEED, dv, info);
  }
}

/**
 * Встряска: несколько рывков туда-обратно с затуханием (землетрясение, тяжёлое падение).
 * Верхние тела трясёт целиком, вложенные запаздывают и дрожат по-своему.
 * @param {World} world
 * @param {object} [o]
 * @param {number} [o.power]
 * @param {string|null} [o.kind]
 * @param {string|null} [o.src]
 */
export function quake(world, o = {}) {
  world.prepare();
  const P = pw(o.power ?? 3);
  const rnd = world.rand;
  const n = 3 + Math.round(P);
  let a = rnd() * Math.PI * 2;
  const F = world.frame;
  for (let i = 0; i < n; i++) {
    a += Math.PI + (rnd() - 0.5) * 1.2; // туда-обратно, каждый раз чуть иначе
    const fade = 1 - i / (n + 1);
    for (const b of world.bodies) {
      if (b.k.fixed) continue;
      const top = !b.parent;
      const k = b.k;
      const aa = top ? a : a + (rnd() - 0.5) * 1.0;
      const amp = (QUAKE_J * P * fade * (top ? 1 : 0.55) * (0.8 + 0.4 * rnd())) / k.m;
      const dv = zero();
      dv[CH.X] = Math.cos(aa) * amp;
      dv[CH.Y] = Math.sin(aa) * amp;
      dv[CH.R] = kickFor(b, k.rot * 0.5 * (rnd() - 0.5) * fade * (P / 5));
      /** @type {ReachInfo} */
      const info = { type: 'quake', at: { x: F.x + F.w / 2, y: F.y + F.h / 2 }, power: P, kind: o.kind ?? null, dir: null, direct: top, fall: fade, src: o.src ?? null };
      world.schedule(b, i * QUAKE_GAP + (top ? 0 : 6 + 10 * rnd()), dv, info);
    }
  }
}

/**
 * Втягивание: рывок всего к точке (воронка, вдох, притягивающее заклинание).
 * @param {World} world
 * @param {object} o
 * @param {number} o.x
 * @param {number} o.y
 * @param {number} [o.power]
 * @param {string|null} [o.kind]
 * @param {string|null} [o.src]
 */
export function pull(world, o) {
  world.prepare();
  const P = pw(o.power ?? 3);
  const frac = P / 5;
  const J = HIT_J * P * 0.8;
  const R = 100 + 25 * P;
  const rnd = world.rand;
  for (const b of world.bodies) {
    if (b.k.fixed) continue;
    const k = b.k;
    const c = center(b.rect);
    const d = distTo(b.rect, o.x, o.y);
    const fall = d === 0 ? 1 : 1 / (1 + (d / R) * (d / R));
    const n = unit({ x: o.x - c.x, y: o.y - c.y }) ?? { x: 0, y: 0 };
    const near = Math.min(1, Math.hypot(o.x - c.x, o.y - c.y) / 30);
    const jit = 0.85 + 0.3 * rnd();
    const dv = zero();
    const imp = (J * fall * near * jit) / k.m;
    dv[CH.X] = n.x * imp;
    dv[CH.Y] = n.y * imp;
    // тянет вверх, к пальцу: тело чуть приподнимается, дальний край приседает
    dv[CH.S] = kickFor(b, k.press * 0.4 * fall * frac);
    dv[CH.TY] = kickFor(b, -k.tilt * 0.4 * n.x * fall * frac);
    dv[CH.TX] = kickFor(b, k.tilt * 0.4 * n.y * fall * frac);
    /** @type {ReachInfo} */
    const info = { type: 'pull', at: { x: o.x, y: o.y }, power: P, kind: o.kind ?? null, dir: null, direct: d === 0, fall, src: o.src ?? null };
    world.schedule(b, d / (WAVE_SPEED * 1.4), dv, info);
  }
}

/**
 * Притяжение, пока держат (палец на стенде, позже — хватка и заклинания с удержанием).
 * Тела тянутся к точке и стоят под натяжением; отпустили — пружинят назад с перелётом.
 * @param {World} world
 * @param {object} o
 * @param {number} o.x
 * @param {number} o.y
 * @param {number} [o.power]
 * @returns {{ move: (x: number, y: number) => void, end: () => void }}
 */
export function hold(world, o) {
  world.prepare();
  const f = { x: o.x, y: o.y, power: pw(o.power ?? 3) };
  world.addField(f);
  return {
    move(x, y) {
      f.x = x;
      f.y = y;
      world.wake();
    },
    end() {
      world.removeField(f);
    },
  };
}
