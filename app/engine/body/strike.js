// @ts-check
// Удар с видом урона на странице (B3): движение (damage.js) + покрытия и
// частицы (overlay.js, paint.js) + ответ кубиков (dice/tray.js). Всё по
// таблице react.js. Это ОБЩИЙ ответ мира: им приложение живёт до этапа G;
// авторский эффект заклинания потом зовёт те же воздействия и рисует своё.
//
//   const strikes = createStrikes(scene, { dice });
//   strikes.strike({ kind: 'fire', x, y, power: 3 });            // удар огнём в точку
//   strikes.strike({ kind: 'slash', x, y, dir: {x: 1, y: 0.4} }); // разрез по взмаху
//
// Покрытие ложится, когда волна дошла до тела (событие reach), поэтому иней
// на дальней карточке появляется позже, чем на ближней.

import { DAMAGE } from './react.js';
import { strikeMotion, strikeById, lockTimes } from './damage.js';
import { createOverlay } from './overlay.js';
import { LAND } from './gl/land/index.js';
import { createMotes } from './motes.js';

/** @typedef {import('./world.js').Body} Body */
/** @typedef {import('./world.js').ReachInfo} ReachInfo */
/** @typedef {import('./damage.js').StrikeOptions} StrikeOptions */
/** @typedef {import('./damage.js').StrikeInfo} StrikeInfo */
/** @typedef {import('./dice/tray.js').Dice} Dice */
/** @typedef {import('./dice/tray.js').Die} Die */

/** Ниже этой доли силы кубик только вздрагивает, без покрытия. */
const DIE_COAT_MIN = 0.3;

/** Вибрация по виду урона (если игрок включил): короткий рисунок рывков. */
const BUZZ = /** @type {Record<string, number[]>} */ ({
  blunt: [34],
  pierce: [9],
  slash: [6, 20, 14],
  fire: [12, 30, 8],
  cold: [10, 380, 22],
  elec: [5, 25, 5, 25, 5, 25, 5],
  snd: [24, 40, 14, 40, 8],
  acid: [16, 60, 8],
  poi: [8, 300, 8, 300, 8],
  necro: [20, 80, 10],
  rad: [16],
  psy: [6, 120, 6],
  force: [28],
});

/**
 * @param {import('./scene.js').Scene} scene
 * @param {{dice?: Dice|null, gl?: boolean}} [opts]  gl: false — рисовать только 2D (сравнение)
 */
export function createStrikes(scene, opts = {}) {
  const world = scene.world;
  const over = createOverlay(scene, { gl: opts.gl });
  const dice = opts.dice ?? null;
  let seq = 1;
  // B4: частицы и снаряды мира (садятся на края тел, скатываются, отскакивают)
  const motes = createMotes(world, over);

  world.on('reach', (/** @type {Body} */ b, /** @type {ReachInfo} */ info) => {
    if (!info.kind || info.src === 'dice') return;
    if (info.type !== 'hit' && info.type !== 'cut') return;
    const s = strikeById(world, info.strike);
    if (!s) return;
    coatBody(b, info, s);
  });

  if (dice) {
    dice.react = (d, info) => dieReact(d, info);
    dice.onCrack = (d) => over.sprite('shards', { K: DAMAGE.cold, P: 3, die: d, seed: seq++ });
    // кубик урона ударил о стол: его вид урона бьёт панель в точке удара
    dice.onStrike = (d, o) => strike(fromDie(d, o));
    // и оставляет свой след удара (осыпание с кубика по виду, светлая отметина)
    dice.onLand = (d, o) => land(d, o);
    // бросок закрыт: всё, что лежит на краях тел, уходит там, где лежит
    dice.onClear = () => motes.dissolve();
  }

  /**
   * Покрытие на теле, до которого дошла волна.
   * @param {Body} b @param {ReachInfo} info @param {StrikeInfo} s
   */
  function coatBody(b, info, s) {
    const K = s.K;
    const L = K.look;
    if (!L.coat) return;
    // родитель тела под ударом покрытия не получает: удар ушёл в карточку,
    // а не в панель под ней (разрез — линия, он виден и в щелях панели)
    if (s.target && isAncestor(b, s.target) && L.coat !== 'scratch') return;
    const f = info.direct ? 1 : info.fall;
    if (f < L.min - 1e-6) return;
    const P = s.power;
    const lock = K.move.lock && f >= K.move.lock.min ? lockTimes(K, P) : null;
    const o = {
      K,
      P,
      f,
      at: s.at,
      dir: s.dir,
      line: s.line,
      ctrl: s.line ? ctrlOf(s.line) : null,
      grow: L.grow,
      lock,
      // общее зерно рисунка на весь удар: раскол дробящего продолжается через щели между телами
      crackSeed: (s.id * 7.13) % 40,
      // удар целиком (раскол некротики: одни полосы на все тела, общий отсчёт времени)
      strike: s.id,
      t0: s.t0,
      target: s.target,
      // удар кубика урона (рубящий: царапина тянется за ребром, а не появляется вся)
      src: s.src ?? null,
      seed: seq++,
    };
    const it = over.coat(b, L.coat, o, { life: L.life });
    // психическая энергия: цифры на теле двоятся вместе с двойниками
    if (L.coat === 'ghost') psyText(b, it);
    // лёд лопается: осколки от первой трещины (не из точки удара — там лёд только начал расти)
    if (lock && !world.still) {
      world.after(lock.crack, () => {
        const M = over.mat(b);
        const first = /** @type {import('./ice.js').IceCrack[]|undefined} */ (it.data.cracks)?.find((c) => c.o)?.o;
        const q = first ?? nearestIn(b, s.at);
        over.sprite('shards', { K, P, x: M[0] * q.x + M[2] * q.y + M[4], y: M[1] * q.x + M[3] * q.y + M[5], seed: seq++ });
      });
    }
  }

  /**
   * Ответ кубика: толчок по строке «кубик», покрытие граней, рисунок вокруг.
   * @param {Die} d @param {ReachInfo} info
   */
  function dieReact(d, info) {
    const K = DAMAGE[/** @type {string} */ (info.kind)];
    if (!K || !dice) return;
    const s = strikeById(world, info.strike);
    // насколько близко к кубику пришёлся удар: кубик под точкой получает всё
    const near = s ? Math.hypot(d.x + d.offX - s.at.x, d.y + d.offY - s.at.y) : Infinity;
    const R = 60 + 14 * info.power;
    const f = Math.max(info.direct ? 0.55 : 0, 1 / (1 + (near / R) * (near / R)));
    dice.kickKind(d, { ...info, fall: Math.max(info.fall * 0.6, f) }, K.die.move);
    if (f < DIE_COAT_MIN) return;
    dice.coat(d, K.die.coat, f);
    for (const name of K.die.around) over.sprite(name, { K, P: info.power * Math.min(1, f + 0.2), die: d, seed: seq++ });
  }

  /**
   * Тени текста на телах: исходная тень и все удары, которые сейчас двоят цифры.
   * Удары по одному телу могут идти внахлёст (жмут много раз подряд): исходную тень
   * запоминаем один раз и возвращаем, только когда закончился последний.
   * @type {Map<HTMLElement, { orig: string, live: import('./overlay.js').Item[] }>}
   */
  const shadows = new Map();

  /**
   * Тень текста: цифры тела двоятся в такт двойникам (и снимается в конце).
   * @param {Body} b @param {import('./overlay.js').Item} it
   */
  function psyText(b, it) {
    const el = /** @type {HTMLElement|null} */ (b.el);
    if (!el) return;
    let sh = shadows.get(el);
    if (!sh) shadows.set(el, (sh = { orig: el.style.textShadow, live: [] }));
    const rec = sh;
    rec.live.push(it);
    const K = DAMAGE.psy;
    it.after = (x) => {
      // двоит самый свежий удар, остальные молчат
      if (rec.live[rec.live.length - 1] !== x) return;
      const d = /** @type {number} */ (x.data.d ?? 0);
      const k = x.t / x.life;
      const a = (0.75 * (1 - k * k)).toFixed(3);
      el.style.textShadow =
        Math.abs(d) < 0.05
          ? rec.orig
          : `${d.toFixed(2)}px ${(-d * 0.25).toFixed(2)}px 0 rgba(${K.glow.join(',')},${a}), ${(-d).toFixed(2)}px ${(d * 0.25).toFixed(2)}px 0 rgba(${K.core.join(',')},${a})`;
    };
    it.end = (x) => {
      const i = rec.live.indexOf(x);
      if (i >= 0) rec.live.splice(i, 1);
      if (rec.live.length) return;
      el.style.textShadow = rec.orig;
      shadows.delete(el);
    };
  }

  /** Конец царапины рубящего кубика (fromDie → land: искры и стружка по той же линии). @type {WeakMap<Die, {x: number, y: number}>} */
  const cutEnd = new WeakMap();

  /**
   * Удар кубика урона: колющий и рубящий бьёт сам кубик (прокол углом,
   * царапина ребром по ходу движения), без иглы и росчерка со стороны.
   * @param {Die} d
   * @param {{kind: string, x: number, y: number, power: number, dir: {x: number, y: number}|null}} o
   * @returns {StrikeOptions}
   */
  function fromDie(d, o) {
    if (o.kind === 'slash') {
      // царапина начинается в точке удара и идёт туда, куда ехал кубик
      const r = world.rand;
      const a = o.dir ? Math.atan2(o.dir.y, o.dir.x) : r() * Math.PI * 2;
      const dir = { x: Math.cos(a), y: Math.sin(a) };
      const len = 50 + 12 * o.power + d.r * 0.8;
      cutEnd.set(d, { x: o.x + dir.x * len, y: o.y + dir.y * len });
      return { ...o, x: o.x + (dir.x * len) / 2, y: o.y + (dir.y * len) / 2, dir, len, src: 'dice' };
    }
    return { ...o, src: 'dice' };
  }

  /**
   * След удара кубика урона: свой рисунок у каждого вида (gl/land/). Едет
   * вместе с телом, на которое пришёлся удар.
   * @param {Die} d
   * @param {{kind: string, x: number, y: number, s: number, dir: {x: number, y: number}|null, first: boolean}} o
   */
  function land(d, o) {
    const name = LAND[o.kind];
    if (!name) return;
    const K = DAMAGE[o.kind];
    const body = world.bodyAt(o.x, o.y);
    const end = o.first ? cutEnd.get(d) : undefined;
    cutEnd.delete(d);
    over.sprite(name, { K, x: o.x, y: o.y, s: o.s, dir: o.dir, r: d.r, first: o.first, end, die: d, seed: seq++ }, body ? { body } : {});
  }

  /**
   * Удар с видом урона.
   * @param {StrikeOptions} o
   * @returns {StrikeInfo}
   */
  function strike(o) {
    const s = strikeMotion(world, o);
    const K = s.K;
    if (scene.vibrate && !world.still) {
      try {
        navigator.vibrate?.(BUZZ[K.id] ?? [12]);
      } catch {
        /* телефон не умеет — молча */
      }
    }
    for (const name of K.look.burst) {
      // удар кубика: игла и росчерк не прилетают со стороны — бьёт сам кубик
      if (o.src === 'dice' && (name === 'needle' || name === 'streak')) continue;
      const attach = name === 'rays' || name === 'pane';
      if (attach && !s.target) continue;
      over.sprite(
        name,
        { K, P: s.power, f: 1, x: o.x, y: o.y, src: o.src ?? null, dir: s.dir, line: s.line, ctrl: s.line ? ctrlOf(s.line) : null, target: s.target, world, strike: s.id, t0: s.t0, seed: seq++ },
        attach ? { body: s.target } : {},
      );
    }
    return s;
  }

  return {
    strike,
    overlay: over,
    /** Частицы и снаряды мира (motes.js): эффект запускает их и рисует своё. */
    motes,
    /** Все виды по порядку (для стенда и справки). */
    kinds: DAMAGE,
    /** Идёт ли ответ (рисунок или движение). */
    get busy() {
      return over.busy || world.awake;
    },
    clear() {
      over.clear();
    },
    destroy() {
      over.destroy();
      if (dice) {
        dice.react = null;
        dice.onCrack = null;
        dice.onStrike = null;
        dice.onLand = null;
      }
    },
  };
}

/**
 * Изгиб росчерка: взмах клинка идёт чуть дугой (одна и та же дуга у росчерка и следа).
 * @param {{a: {x: number, y: number}, b: {x: number, y: number}}} line
 */
function ctrlOf(line) {
  const mx = (line.a.x + line.b.x) / 2;
  const my = (line.a.y + line.b.y) / 2;
  const dx = line.b.x - line.a.x;
  const dy = line.b.y - line.a.y;
  return { x: mx + dy * 0.08, y: my - dx * 0.08 };
}

/** @param {Body} a @param {Body} b  a — предок b? */
function isAncestor(a, b) {
  for (let q = b.parent; q; q = q.parent) if (q === a) return true;
  return false;
}

/**
 * Точка внутри тела, ближайшая к точке удара (в координатах тела в покое).
 * @param {Body} b @param {{x: number, y: number}} p
 */
function nearestIn(b, p) {
  const r = b.rect;
  return { x: Math.min(r.x + r.w - 3, Math.max(r.x + 3, p.x)), y: Math.min(r.y + r.h - 3, Math.max(r.y + 3, p.y)) };
}
