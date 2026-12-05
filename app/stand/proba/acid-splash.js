// @ts-check
// ПРОБА B4 (в приложение не входит): авторский эффект «Брызги кислоты»,
// собранный только из инструментов мира — снаряд «в стену», частицы на
// краях тел, удар по панели. Его задача — показать, что эффект этапа G
// пишется одним файлом, без правок движка и экранов. Стиль эффектов
// Алексей утверждает позже (★4), здесь проверка устройства.
//
// Физический сценарий (скилл «Физическая правда эффектов»):
//  1. Причина. Игрок бросает заговор: с ладони (снизу, из-за края экрана)
//     срывается пузырь кислоты. Сила маленькая — заговор, к6.
//  2. Носитель. Пузырь жидкой кислоты: светлая плёнка с бликом, в полёте
//     сплющивается поперёк хода и колышется; с него отрываются и отстают
//     капли — видно, что он жидкий. Летит дугой к карточке и растёт, как
//     всё, что летит к стене от глаз (глубина 1 → 0).
//  3. Контакт. Одна точка на лице карточки, один миг: пузырь шлёпается и
//     лопается. Карточку толкает по ходу пузыря, соседей — волной.
//  4. Материал. Карточка — плитка интерфейса, кислота её не проедает (слово
//     Алексея 2026-12-03: «капли просто отлетают и растворяются»). Жидкость
//     ведёт себя как жидкость на стене: крупные капли прилипают к лицу
//     карточки и медленно ползут вниз, оставляя мокрую дорожку; у нижнего
//     края копятся, висят и срываются; мелкие брызги отскакивают от стены
//     веером, по ходу пузыря дальше, падают на верхние края карточек и фишек
//     ниже, садятся и скатываются, если опора наклонилась.
//  5. Последствие. Где капля лежит, она шипит мелкими пузырьками. Мокрое
//     пятно в точке удара блестит. Карточка под ударом вздрагивает.
//  6. Возврат. Каждая капля выкипает там, где лежит: съёживается и уходит
//     лёгким светлым паром вверх; мокрое пятно и дорожки высыхают от краёв.
//     Последний кадр равен кадру до броска.
// Только светлое: все цвета — светлые цвета кислоты из таблицы видов урона.

import { FLY, SIT, CLING, HANG, DEAD } from '../../engine/body/motes.js';
import { DAMAGE } from '../../engine/body/react.js';
import { placeOf } from '../../engine/body/place.js';

/** @typedef {import('../../engine/body/motes.js').Mote} Mote */
/** @typedef {import('../../engine/body/motes.js').Motes} Motes */
/** @typedef {import('../../engine/body/world.js').Body} Body */
/** @typedef {import('../../engine/body/gl/layer.js').Pen} Pen */
/** @typedef {import('../../engine/body/overlay.js').Env} Env */
/** @typedef {[number, number, number]} RGB */

const K = DAMAGE.acid;
/** @type {RGB} */
const WHITE = [255, 255, 255];
/** @type {RGB} */
const VAPOR = [238, 250, 226];
const TAU = Math.PI * 2;

/**
 * Бросить «Брызги кислоты» в точку на теле.
 * @param {{scene: import('../../engine/body/scene.js').Scene, motes: Motes, rnd: () => number}} w
 * @param {{from: {x: number, y: number}, to: {x: number, y: number}, body: Body|null, power?: number}} o
 */
export function acidSplash(w, o) {
  const { scene, motes, rnd } = w;
  const world = scene.world;
  const dx = o.to.x - o.from.x;
  const dy = o.to.y - o.from.y;
  const dist = Math.hypot(dx, dy);
  // бросок рукой: чем дальше, тем дольше летит и выше дуга
  const T = 300 + dist * 0.55;
  const shot = motes.throwAt(
    {
      from: o.from,
      to: o.to,
      body: o.body,
      T,
      arc: Math.min(90, dist * 0.22),
      r: 6.5,
      k: { role: 'bubble', ph: rnd() * TAU },
      onHit: (m, h) => burst(w, h, o.power ?? 2.4),
    },
    LOOK,
  );
  // в полёте с пузыря отрываются капли и отстают (видно, что он жидкий)
  const drips = 3;
  for (let i = 0; i < drips; i++) {
    world.after(T * (0.25 + 0.22 * i + 0.08 * rnd()), () => {
      const m = shot.mote;
      if (m.mode === DEAD || !m.shot || m.shot.z <= 0) return;
      const a = rnd() * TAU;
      const R = m.r * (1 + 0.35 * m.shot.z);
      // скорость пузыря по хвосту (два шага записи назад, 12 мс каждый)
      const j = ((m.shot.tn + 13) % 16) * 2;
      const vx = m.shot.tn > 3 ? (m.x - m.shot.trail[j]) / 0.036 : 0;
      motes.spawn(
        [
          {
            x: m.x + Math.cos(a) * R * 0.8,
            y: m.y + Math.sin(a) * R * 0.8,
            vx: clampV(vx) * 0.25 + (rnd() - 0.5) * 40,
            vy: 20 + 40 * rnd(),
            r: 1.2 + 0.8 * rnd(),
            e: 0.15,
            mu: 0.7,
            air: 1.2,
            fadeAfter: 420 + 300 * rnd(),
            fadeMs: 520,
            life: 2600,
            seed: rnd(),
            k: { role: 'spray', sz: 1.3 + 0.8 * rnd(), fizz: fizzOf(rnd, 2) },
          },
        ],
        LOOK,
      );
    });
  }
  return shot;
}

/** @param {number} v */
function clampV(v) {
  return Math.max(-400, Math.min(400, v));
}

/**
 * Пузырь долетел: лопнул на лице карточки.
 * @param {{scene: import('../../engine/body/scene.js').Scene, motes: Motes, rnd: () => number}} w
 * @param {import('../../engine/body/motes.js').Hit} h
 * @param {number} power
 */
function burst(w, h, power) {
  const { scene, motes, rnd } = w;
  const body = h.body;
  const at = h.at;
  // удар пузыря: толкает карточку по ходу полёта (в плоскости — доля его хода)
  scene.hit({ x: at.x, y: at.y, power, dir: { x: h.dir.x, y: h.dir.y } });
  // ход пузыря вдоль стены: брызги летят дальше по нему
  const fx = h.dir.x;
  const fy = h.dir.y;
  /** @type {Partial<Mote>[]} */
  const list = [];
  // место на теле в его координатах (капли держатся за лицо карточки)
  let lx = at.x;
  let ly = at.y;
  let rect = null;
  if (body) {
    const M = placeOf(body);
    const det = M[0] * M[3] - M[1] * M[2] || 1e-9;
    const ex = at.x - M[4];
    const ey = at.y - M[5];
    lx = (M[3] * ex - M[2] * ey) / det;
    ly = (-M[1] * ex + M[0] * ey) / det;
    rect = body.rect;
  }
  // мокрое пятно: сама лужица в точке удара (не ползёт, сохнет от краёв)
  if (body) {
    const rim = [];
    for (let j = 0; j < 18; j++) rim.push(0.62 + 0.55 * rnd());
    // языки всплеска: жидкость пузыря в миг удара растекается лучами, по ходу длиннее
    const tongues = [];
    for (let j = 0; j < 7; j++) {
      const a = (j / 7) * TAU + (rnd() - 0.5) * 0.7;
      const along = Math.max(0, Math.cos(a) * fx + Math.sin(a) * fy);
      tongues.push({ a, len: (6 + 7 * rnd()) * (1 + 0.8 * along), w: 3 + 2.2 * rnd() });
    }
    list.push({ mode: CLING, body, lx, ly, r: 9, creep: 0, stick: 1, fadeAfter: 900, fadeMs: 1300, life: 4200, seed: rnd(), k: { role: 'puddle', rim, tongues, ang: Math.atan2(fy, fx), sz: 11 * (0.85 + 0.1 * power) } });
  }
  // крупные капли прилипли к лицу карточки и ползут вниз
  const big = body ? 7 : 0;
  for (let i = 0; i < big; i++) {
    const a = rnd() * TAU;
    const q = 4 + 13 * Math.sqrt(rnd());
    // по ходу пузыря жидкость отбрасывает дальше
    let px = lx + Math.cos(a) * q + fx * q * 0.6;
    let py = ly + Math.sin(a) * q * 0.75 + fy * q * 0.6;
    if (rect) {
      px = Math.max(rect.x + 3, Math.min(rect.x + rect.w - 3, px));
      py = Math.max(rect.y + 3, Math.min(rect.y + rect.h - 6, py));
    }
    const sz = 1.6 + 1.8 * rnd();
    list.push({
      mode: CLING,
      body,
      lx: px,
      ly: py,
      r: sz,
      // крупная капля тяжелее — ползёт быстрее, мелкая почти стоит
      creep: 6 + sz * sz * 4.2 * (0.7 + 0.6 * rnd()),
      hangMs: 180 + 380 * rnd(),
      stick: 0.8,
      e: 0.1,
      mu: 0.75,
      air: 0.9,
      fadeAfter: 700 + 500 * rnd(),
      fadeMs: 650,
      life: 4200,
      seed: rnd(),
      k: { role: 'drop', sz, sx: px, sy: py, fizz: fizzOf(rnd, 3) },
    });
  }
  // мелкие брызги отскакивают от стены веером и падают
  const n = 16;
  for (let i = 0; i < n; i++) {
    const a = rnd() * TAU;
    const sp = 90 + 260 * Math.pow(rnd(), 0.7);
    // от стены брызги летят во все стороны, по ходу пузыря сильнее и чуть вверх (отскок)
    const vx = Math.cos(a) * sp + fx * sp * 0.7;
    const vy = Math.sin(a) * sp * 0.8 + fy * sp * 0.5 - 70 - 90 * rnd();
    const sz = 0.9 + 1.1 * rnd();
    list.push({
      x: at.x + Math.cos(a) * 3,
      y: at.y + Math.sin(a) * 3,
      vx,
      vy,
      r: sz,
      e: 0.18,
      mu: 0.6,
      air: 1.4,
      stick: 0.3,
      fadeAfter: 380 + 420 * rnd(),
      fadeMs: 560,
      life: 3200,
      seed: rnd(),
      k: { role: 'spray', sz, fizz: fizzOf(rnd, 2) },
    });
  }
  motes.spawn(list, LOOK, { seed: Math.floor(rnd() * 1e6) });
}


/**
 * Пузырьки шипения: где капля лежит, первые полсекунды.
 * @param {() => number} rnd @param {number} n
 */
function fizzOf(rnd, n) {
  const f = [];
  for (let j = 0; j < n; j++) f.push({ st: 30 + rnd() * 380, dur: 140 + 180 * rnd(), dx: (rnd() - 0.5) * 2, rad: 0.5 + 0.6 * rnd() });
  return f;
}

/**
 * Доля ухода частицы: 0 — живёт, 1 — ушла.
 * @param {Mote} m
 */
function goneOf(m) {
  return m.age <= m.fadeAt ? 0 : Math.min(1, (m.age - m.fadeAt) / Math.max(1, m.fadeMs));
}

/** Рисунок кислоты: пузырь, лужица, капли, брызги. */
const LOOK = {
  /** @param {Pen} g @param {Mote[]} ms @param {any} it @param {Env} env */
  gl(g, ms, it, env) {
    g.add();
    for (const m of ms) {
      if (m.mode === DEAD || m.age < 0) continue;
      const role = m.k.role;
      if (role === 'bubble') bubble(g, m);
      else if (role === 'puddle') puddle(g, m, env);
      else drop(g, m, env);
    }
  },
};

/** Пузырь в полёте: плёнка с бликом, сплющен поперёк хода, колышется. @param {Pen} g @param {Mote} m */
function bubble(g, m) {
  const sh = m.shot;
  if (!sh || sh.z <= 0) return;
  const z = sh.z;
  const R = m.r * (1 + 0.4 * z);
  // направление хода по хвосту
  const j0 = ((sh.tn - 1 + 16) % 16) * 2;
  const j1 = ((sh.tn - 3 + 16) % 16) * 2;
  const hx = sh.tn > 2 ? sh.trail[j0] - sh.trail[j1] : 0;
  const hy = sh.tn > 2 ? sh.trail[j0 + 1] - sh.trail[j1 + 1] : -1;
  const ang = Math.atan2(hy, hx);
  const sp = Math.min(1, Math.hypot(hx, hy) / 14);
  const wob = Math.sin(m.age / 46 + m.k.ph) * 0.08;
  const rx = R * (1 + 0.16 * sp + wob);
  const ry = R * (1 - 0.12 * sp - wob);
  // хвост: мокрый след воздуха за пузырём, тонкий
  if (sh.tn > 3) {
    /** @type {number[]} */
    const pts = [];
    const k = Math.min(sh.tn, 7);
    for (let i = k - 1; i >= 0; i--) {
      const q = ((sh.tn - 1 - i + 16 * 4) % 16) * 2;
      pts.push(sh.trail[q], sh.trail[q + 1]);
    }
    g.line(pts, [0.2, R * 0.9], K.glow, [0, 0.22], 0.9);
  }
  g.disc(m.x, m.y, R * 2.1, K.glow, 0.16, 0);
  g.disc(m.x, m.y, rx, K.glow, 0.42, 0.55, ry, ang);
  g.disc(m.x, m.y, rx * 0.72, K.core, 0.5, 0.4, ry * 0.7, ang);
  g.ring(m.x, m.y, R * 0.98, 1.1, K.core, 0.55, 0.4);
  g.disc(m.x - R * 0.38, m.y - R * 0.42, R * 0.26, WHITE, 0.85, 0.5, R * 0.18, -0.6);
}

/** Мокрое пятно в точке удара: растекается за миг, сохнет от краёв. @param {Pen} g @param {Mote} m @param {Env} env */
function puddle(g, m, env) {
  const gone = goneOf(m);
  const grow = env.still ? 1 : 1 - Math.pow(1 - Math.min(1, m.age / 90), 3);
  const S = m.k.sz * grow * (1 - 0.55 * gone);
  const a = (1 - gone) * (1 - gone);
  if (a <= 0.01) return;
  const ca = Math.cos(m.k.ang);
  const sa = Math.sin(m.k.ang);
  /** @type {number[]} */
  const pts = m.k.pts ?? (m.k.pts = new Array(m.k.rim.length * 2).fill(0));
  for (let j = 0; j < m.k.rim.length; j++) {
    const t = (j / m.k.rim.length) * TAU;
    // вытянуто по ходу пузыря
    const u = Math.cos(t) * S * 1.3 * m.k.rim[j];
    const v = Math.sin(t) * S * 0.85 * m.k.rim[j];
    pts[j * 2] = m.x + u * ca - v * sa;
    pts[j * 2 + 1] = m.y + u * sa + v * ca;
  }
  g.fan(m.x, m.y, pts, (u) => [u < 0.7 ? K.core : K.glow, (u < 0.7 ? 0.34 : 0.16) * a], [0.7, 1]);
  // миг удара: пузырь расплющился, жидкость выплеснулась языками и тут же опала в пятно
  const sp = env.still ? 1 : m.age / 220;
  if (sp < 1) {
    const out = 1 - Math.pow(1 - sp, 2.2);
    const fa = 1 - sp * sp;
    for (const tg of m.k.tongues) {
      // короткий толстый язык жидкости с каплей на конце (не луч)
      const L = tg.len * out;
      const ex = m.x + Math.cos(tg.a) * L;
      const ey = m.y + Math.sin(tg.a) * L * 0.85;
      g.line([m.x, m.y, ex, ey], [tg.w * 1.3, tg.w * 0.75], K.glow, [0.5 * fa, 0.45 * fa], 0.5);
      g.disc(ex, ey, tg.w * 0.55, K.core, 0.6 * fa, 0.55);
    }
    g.disc(m.x, m.y, m.k.sz * (0.7 + 0.5 * out), K.core, 0.7 * fa, 0.45);
  }
  // мокрый блеск
  g.disc(m.x - S * 0.35, m.y - S * 0.3, S * 0.3, WHITE, 0.4 * a, 0.4, S * 0.16, -0.5);
}

/** Капля или брызга: в полёте, на краю, на лице карточки, висит; выкипает паром. @param {Pen} g @param {Mote} m @param {Env} env */
function drop(g, m, env) {
  const gone = goneOf(m);
  const sz = m.k.sz * (1 - 0.7 * gone);
  const a = 1 - gone;
  // мокрая дорожка за ползущей каплей: от места, где прилипла, до неё; сохнет вместе с ней
  if (m.k.sx !== undefined && m.body && (m.mode === CLING || m.mode === HANG)) {
    const M = env.mat(m.body);
    const x0 = M[0] * m.k.sx + M[2] * m.k.sy + M[4];
    const y0 = M[1] * m.k.sx + M[3] * m.k.sy + M[5];
    if (Math.hypot(m.x - x0, m.y - y0) > 1.5) g.line([x0, y0, m.x, m.y], [sz * 0.4, sz * 1.1], K.glow, [0.05 * a, 0.3 * a], 0.6);
  }
  if (m.mode === FLY) {
    // летит: капля с коротким хвостиком по скорости
    const tx = m.x - m.vx * 0.018;
    const ty = m.y - m.vy * 0.018;
    g.line([tx, ty, m.x, m.y], [0.25, sz * 0.9], K.glow, [0, 0.6 * a], 0.4);
    g.disc(m.x, m.y, sz * 0.85, K.core, 0.9 * a, 0.5);
    return;
  }
  // висит на нижнем крае: тянется вниз, набирая вес
  let ry = sz * 0.8;
  let oy = 0;
  if (m.mode === HANG) {
    const k = Math.min(1, m.hangT / Math.max(1, m.hangMs));
    ry = sz * (0.8 + 0.9 * k);
    oy = ry * 0.6;
  }
  g.disc(m.x, m.y + oy, sz * 2.4, K.glow, 0.24 * a, 0, ry * 2.2);
  g.disc(m.x, m.y + oy, sz, K.core, 0.82 * a, 0.6, ry);
  g.disc(m.x - sz * 0.35, m.y + oy - ry * 0.35, sz * 0.32, WHITE, 0.65 * a, 0.5);
  if (env.still) return;
  // шипит, пока лежит
  if (m.mode === SIT || m.mode === CLING) {
    const tt = m.still;
    for (const f of m.k.fizz) {
      const q = tt - f.st;
      if (q < 0 || q > f.dur + 120) continue;
      const bx = m.x + f.dx * sz;
      const by = m.y - sz * 0.5 - (q / f.dur) * 2.5;
      if (q <= f.dur) g.ring(bx, by, f.rad * (0.6 + 0.4 * (q / f.dur)), 0.5, K.core, 0.75 * a, 0.2);
      else g.ring(bx, by, f.rad * (1 + 1.2 * ((q - f.dur) / 120)), 0.4, K.core, 0.55 * (1 - (q - f.dur) / 120) * a, 0.3);
    }
  }
  // выкипает: светлый пар поднимается и редеет
  if (gone > 0) {
    for (let i = 0; i < 2; i++) {
      const u = Math.min(1, gone * 1.2 - i * 0.2);
      if (u <= 0) continue;
      const vy = m.y - 3 - u * (9 + 5 * i);
      const vx = m.x + Math.sin(m.seed * 9 + u * 3 + i) * 2.5;
      g.disc(vx, vy, 2.2 + u * 4 + i, VAPOR, 0.2 * Math.sin(Math.PI * u), 0);
    }
  }
}
