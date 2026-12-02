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
 * Удар в точку. Тело под точкой проминается и наклоняется к месту удара,
 * панель проседает, соседей расталкивает волна от точки.
 * @param {World} world
 * @param {object} o
 * @param {number} o.x           точка в координатах сцены
 * @param {number} o.y
 * @param {number} [o.power]     сила 1…5
 * @param {Vec|null} [o.dir]     откуда летит удар (снаряд); нет — удар «в экран»
 * @param {string|null} [o.kind] вид урона (для следующих тредов)
 * @param {string|null} [o.src]  кто ударил: 'dice' — кубик (лежащие кубики на это не подпрыгивают)
 */
export function hit(world, o) {
  world.prepare();
  const P = pw(o.power ?? 3);
  const J = HIT_J * P;
  const R = 110 + 30 * P;
  const dir = unit(o.dir);
  const rnd = world.rand;
  const frac = P / 5;

  for (const b of world.bodies) {
    if (b.k.fixed) continue;
    const r = b.rect;
    const k = b.k;
    const c = center(r);
    const d = distTo(r, o.x, o.y);
    const jit = 0.85 + 0.3 * rnd();
    const dv = zero();
    /** @type {ReachInfo} */
    const info = { type: 'hit', at: { x: o.x, y: o.y }, power: P, kind: o.kind ?? null, dir, direct: d === 0, fall: 1, src: o.src ?? null };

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
        dv[CH.R] = kickFor(b, k.rot * 0.9 * torque * frac);
      } else {
        // удар «в экран»: тело проседает вниз
        dv[CH.Y] = imp;
        dv[CH.R] = kickFor(b, k.rot * 0.25 * (rnd() - 0.5) * frac);
      }
      // проминается и наклоняется: край под ударом уходит вглубь
      dv[CH.S] = -kickFor(b, k.press * frac * jit);
      dv[CH.TY] = kickFor(b, k.tilt * u * frac * jit);
      dv[CH.TX] = -kickFor(b, k.tilt * v * frac * jit);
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
    const imp = (J * NEIGH * fall * jit) / k.m;
    dv[CH.X] = n.x * imp;
    dv[CH.Y] = n.y * imp;
    // сила приходит в ближний к удару край: тело чуть проворачивается
    const q = nearest(r, o.x, o.y);
    const torque = ((q.x - c.x) * n.y - (q.y - c.y) * n.x) / b.lever;
    dv[CH.R] = kickFor(b, k.rot * 0.8 * torque * fall * frac);
    // ближний к удару край приседает
    dv[CH.TY] = kickFor(b, -k.tilt * 0.45 * n.x * fall * frac);
    dv[CH.TX] = kickFor(b, k.tilt * 0.45 * n.y * fall * frac);
    dv[CH.S] = -kickFor(b, k.press * 0.25 * fall * frac);
    world.schedule(b, d / WAVE_SPEED, dv, info);
  }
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
