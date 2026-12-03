// @ts-check
// Движение живой панели от удара с видом урона (B3). Без DOM: проверяется в node.
//
// Числа берутся из таблицы react.js. Здесь только «как исполнить строку
// таблицы» воздействиями мира: удар или разрез, потом для каждого тела,
// до которого дошла волна, — его особое продолжение (сковать льдом,
// звенеть, дрожать, покачиваться, плыть, оседать, распирать).
//
// Рисунок (покрытия, искры, дуги) — strike.js и paint.js, они слушают
// то же событие reach и не меняют движение.

import { DAMAGE } from './react.js';
import { hit, cut, nudge } from './forces.js';

/** @typedef {import('./world.js').World} World */
/** @typedef {import('./world.js').Body} Body */
/** @typedef {import('./world.js').Vec} Vec */
/** @typedef {import('./world.js').ReachInfo} ReachInfo */
/** @typedef {import('./react.js').DamageKind} DamageKind */

/**
 * @typedef {object} StrikeOptions
 * @property {string} kind        вид урона: blunt, pierce, slash, fire, cold, elec, snd, acid, poi, necro, rad, psy, force
 * @property {number} x           точка в координатах сцены
 * @property {number} y
 * @property {number} [power]     сила 1…5 (круг заклинания, крупность удара)
 * @property {Vec|null} [dir]     откуда летит удар (снаряд, взмах); нет — удар «в экран»
 * @property {number} [len]       длина разреза (рубящий), px
 * @property {string|null} [src]  откуда удар: 'dice' — сам кубик урона ударил о стол
 */

/**
 * @typedef {object} StrikeInfo
 * @property {number} id          номер удара (тот же в reach у всех тел)
 * @property {DamageKind} K       строка таблицы
 * @property {number} power
 * @property {Body|null} target   тело под самой точкой (самое глубокое)
 * @property {{a: Vec, b: Vec}|null} line  линия разреза (рубящий)
 * @property {Vec} at
 * @property {Vec|null} dir
 * @property {number} t0         время мира в миг удара, мс (общий отсчёт для рисунков на разных телах)
 * @property {string|null} src    'dice' — удар кубика урона о стол
 */

/** @type {WeakMap<World, Map<number, StrikeInfo>>} */
const live = new WeakMap();
let seq = 0;

/**
 * Сколько тело стоит скованным льдом и когда хрустит (одна формула для
 * движения и для рисунка инея).
 * @param {DamageKind} K
 * @param {number} power
 * @returns {{start: number, ms: number, crack: number}|null}  мс от прихода волны
 */
export function lockTimes(K, power) {
  const L = K.move.lock;
  if (!L) return null;
  const ms = L.ms * (0.7 + 0.12 * power);
  return { start: L.delay, ms, crack: L.delay + ms };
}

/**
 * Удар с видом урона: движение всех тел по строке таблицы.
 * @param {World} world
 * @param {StrikeOptions} o
 * @returns {StrikeInfo}
 */
export function strikeMotion(world, o) {
  const K = DAMAGE[o.kind];
  if (!K) throw new Error(`Нет такого вида урона: ${o.kind}`);
  install(world);
  world.prepare();
  const power = clamp(Number.isFinite(o.power) ? /** @type {number} */ (o.power) : 3, 0.5, 5);
  const id = ++seq;
  const target = world.bodyAt(o.x, o.y);
  /** @type {StrikeInfo} */
  const s = { id, K, power, target, line: null, at: { x: o.x, y: o.y }, dir: o.dir ?? null, t0: world.time, src: o.src ?? null };
  strikesOf(world).set(id, s);

  if (K.move.act === 'cut') {
    // разрез: по взмаху пальца, а без него — наискосок сверху слева, как рубят мечом
    const r = world.rand;
    const dir = o.dir ?? { x: 0.82 + 0.2 * (r() - 0.5), y: 0.56 + 0.3 * (r() - 0.5) };
    s.dir = dir;
    s.line = cut(world, { x: o.x, y: o.y, dir, power, kind: K.id, strike: id, len: o.len });
  } else {
    hit(world, { x: o.x, y: o.y, power, dir: o.dir ?? null, kind: K.id, feel: K.move.feel, strike: id });
  }
  return s;
}

/**
 * Запись удара по номеру (для рисунка: строка таблицы, цель, линия разреза).
 * @param {World} world
 * @param {number|undefined} id
 */
export function strikeById(world, id) {
  return id === undefined ? undefined : strikesOf(world).get(id);
}

/** @param {World} world */
function strikesOf(world) {
  let m = live.get(world);
  if (!m) live.set(world, (m = new Map()));
  return m;
}

/** @type {WeakSet<World>} */
const installed = new WeakSet();

/**
 * Один раз на мир: продолжения удара для каждого тела, до которого дошла волна.
 * @param {World} world
 */
function install(world) {
  if (installed.has(world)) return;
  installed.add(world);
  // записи ударов живут, пока мир не спит: уснул — все волны и продолжения прошли
  world.on('sleep', () => strikesOf(world).clear());
  world.on('reach', (/** @type {Body} */ b, /** @type {ReachInfo} */ info) => {
    if (!info.kind || info.src === 'dice') return;
    if (info.type !== 'hit' && info.type !== 'cut') return;
    const K = DAMAGE[info.kind];
    if (!K) return;
    follow(world, b, info, K);
  });
}

/**
 * Особое продолжение удара для одного тела (строка «тело» таблицы).
 * @param {World} world
 * @param {Body} b
 * @param {ReachInfo} info
 * @param {DamageKind} K
 */
function follow(world, b, info, K) {
  const M = K.move;
  const f = info.fall;
  const P = info.power;
  const pk = 0.55 + 0.15 * P; // сила 3 → 1
  const r = world.rand;

  if (M.tune && f >= M.tune.min) {
    world.tune(b, { f: M.tune.f, z: M.tune.z, ms: M.tune.ms * (0.8 + 0.07 * P) });
  }

  if (M.lock && f >= M.lock.min) {
    const T = /** @type {{start: number, ms: number, crack: number}} */ (lockTimes(K, P));
    const crack = M.lock.crack * Math.min(1, f) * pk;
    world.after(T.start, () => world.lock(b, T.ms));
    // хруст: лёд лопается, тело дёргается и пружиной идёт на место
    world.after(T.crack, () => {
      const a = r() * Math.PI * 2;
      nudge(world, b, { x: Math.cos(a) * crack, y: Math.sin(a) * crack, r: (r() - 0.5) * crack * 2, s: -crack * 0.6 });
    });
  }

  if (M.shake && f >= M.shake.min) {
    const S = M.shake;
    const n = Math.round(S.n * (0.75 + 0.1 * P));
    for (let i = 0; i < n; i++) {
      const fade = 1 - i / (n + 1);
      const amp = S.amp * f * fade * pk;
      const a = r() * Math.PI * 2;
      nudge(world, b, { x: Math.cos(a) * amp, y: Math.sin(a) * amp, r: (r() - 0.5) * amp * 3, tx: (r() - 0.5) * amp * 2, ty: (r() - 0.5) * amp * 2 }, 25 + i * S.gap * (0.85 + 0.3 * r()));
    }
  }

  if (M.sway && f >= M.sway.min) {
    const S = M.sway;
    const side = r() < 0.5 ? -1 : 1;
    for (let i = 0; i < S.n; i++) {
      const fade = 1 - i / (S.n + 0.5);
      const sg = (i % 2 ? -1 : 1) * side;
      const amp = S.amp * f * fade * pk;
      nudge(world, b, { r: sg * amp, x: sg * amp * 0.18, ty: sg * amp * 0.35 }, 90 + i * S.gap);
    }
  }

  if (M.drift && f >= M.drift.min) {
    const D = M.drift;
    const c = { x: b.rect.x + b.rect.w / 2, y: b.rect.y + b.rect.h / 2 };
    // плывёт поперёк направления от точки удара, с разворотом
    let nx = c.y - info.at.y;
    let ny = -(c.x - info.at.x);
    const l = Math.hypot(nx, ny);
    if (l < 1) {
      nx = r() < 0.5 ? 1 : -1;
      ny = 0;
    } else {
      nx /= l;
      ny /= l;
    }
    const amp = D.amp * f * pk;
    nudge(world, b, { x: nx * amp, y: ny * amp * 0.5, r: (r() < 0.5 ? -1 : 1) * amp * 0.9 }, 40);
  }

  if (M.settle && f >= M.settle.min) {
    const S = M.settle;
    // в таблице s — проминание (больше нуля — вдавливает, меньше — распирает к глазу)
    world.after(S.delay, () => nudge(world, b, { s: -S.s * f * pk, y: (S.y ?? 0) * f * pk, tx: (S.tx ?? 0) * f * pk }));
  }
}

/** @param {number} v @param {number} lo @param {number} hi */
function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}
