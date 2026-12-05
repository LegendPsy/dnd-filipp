// @ts-check
// Частицы и снаряды мира (тред B4, план 4.3: `fly`, частицы касаний).
//
// Это инструменты, а не эффекты: физика одна на всех, рисунок свой у каждого
// (рисунок приносит тот, кто запускает: эффект этапа G или общий ответ мира).
//
// Мир здесь — стена (Библия: «панель это стена, об неё ударяются и
// отлетают»). Тяжесть тянет вниз по экрану. Карточки, фишки, полки — выступы
// на стене: частица падает на верхний край тела, садится, скатывается, если
// тело наклонилось, и срывается с угла. Тело вздрогнуло от удара — то, что
// на нём лежало, подбрасывает. Рама — стенки и пол.
//
// Частица живёт в одном из состояний:
//   fly   летит: тяжесть, сопротивление воздуха, отскоки от тел и рамы;
//   sit   лежит на верхнем крае тела (в его координатах, едет с ним),
//         катится под уклон, у края срывается;
//   cling жидкость на лицевой стороне тела: держится, медленно ползёт вниз
//         (крупная быстрее), у нижнего края копится и срывается каплей;
//   hang  капля висит на нижнем крае тела, пока не наберёт вес.
// Уход частицы (растаяла, остыла, впиталась) решает её рисунок: здесь только
// когда (fadeAt) и сколько (fadeMs). Частица уходит там, где лежит.
//
// Снаряд — та же частица с прицелом и своим ответом на столкновение
// (onHit: «stop» — вонзился, расплющился; «bounce» — рикошет; «pass» —
// пролетел). Два вида полёта: вдоль стены (камешек, отскакивает от тел и
// рамы) и в стену (сгусток летит к точке на теле и ударяет в неё, когда
// долетел: глубина z идёт от 1 к 0).
//
// Счёт идёт мелкими шагами внутри кадра, по времени мира: один и тот же ход
// кадров даёт одно и то же движение (проверки с виртуальными часами и зерном).
// Перерисовка того же кадра (pixels({still: true})) физику не двигает.
// Мусора за кадр нет: тела-выступы и их положения пересчитываются в одни и те
// же массивы.

import { placeOf } from './place.js';

/** @typedef {import('./world.js').Body} Body */
/** @typedef {import('./place.js').Mat} Mat */
/** @typedef {import('./overlay.js').Item} Item */
/** @typedef {import('./overlay.js').Env} Env */
/** @typedef {import('./gl/layer.js').Pen} Pen */

/** Тяжесть, точек экрана в секунду². */
export const G = 1500;
/** Шаг счёта внутри кадра, мс (не больше). */
const STEP = 1000 / 120;
/** Медленнее этого (точек в секунду поперёк края) частица не отскакивает, а садится. */
const SIT_V = 70;
/** Тело уходит вниз быстрее тяжести во столько раз — лежащее на нём подбрасывает. */
const TOSS = 1.15;
/**
 * Жидкость на лицевой стороне отрывается только от очень резкого рывка
 * (во столько раз сильнее тяжести, умножить на 0,5 + липкость). Вздрагивание
 * карточки от удара её не стряхивает: капли на стекле от стука не слетают.
 */
const TEAR = 30;

export const FLY = /** @type {number} */ (0);
export const SIT = /** @type {number} */ (1);
export const CLING = /** @type {number} */ (2);
export const HANG = /** @type {number} */ (3);
export const DEAD = /** @type {number} */ (4);

/**
 * @typedef {object} Mote
 * @property {number} x  @property {number} y   где на экране (координаты сцены)
 * @property {number} vx @property {number} vy  скорость, точек/с
 * @property {number} r     радиус (для столкновений; рисунок может быть больше)
 * @property {number} mode  FLY, SIT, CLING, HANG, DEAD
 * @property {Body|null} body  на каком теле лежит или висит
 * @property {number} lx @property {number} ly  место на теле (в его координатах)
 * @property {number} lv   скорость по телу (вдоль края или вниз по лицу), точек/с
 * @property {number} age  мс с рождения (меньше нуля — ещё не родилась)
 * @property {number} still мс без движения (лежит и не катится)
 * @property {number} fadeAt мс от рождения, когда начать уходить (Infinity — пока не решено)
 * @property {number} fadeMs сколько уходит
 * @property {number} fadeAfter через сколько мс покоя начать уходить сама
 * @property {number} life  дольше этого не живёт (с рождения), уходит, где застало
 * @property {number} e     упругость отскока 0…1
 * @property {number} mu    трение удара о край (Кулон): 0 скользит, 1 сразу встаёт
 * @property {number} roll  сопротивление качению на краю: круглая крупинка 0,01–0,03 (скатывается с карточки, наклонённой на 2–3°), капля 0,15 и больше (держится)
 * @property {number} air   сопротивление воздуха (доля скорости в секунду)
 * @property {number} g     доля тяжести (пар 0 или меньше нуля — поднимается)
 * @property {number} stick липкость жидкости 0…1 (0 — сухая крошка, CLING ей не бывает)
 * @property {number} creep скорость сползания по лицу, точек/с (крупной капле больше)
 * @property {number} hangMs сколько капля висит на нижнем крае до отрыва
 * @property {number} hangT  сколько уже висит
 * @property {number} hits  сколько раз ударилась
 * @property {number} landed мс от рождения первого касания (-1 — ещё летит)
 * @property {number} seed  своё случайное число 0…1 (для рисунка)
 * @property {any} k     что угодно для рисунка (цвет, вид)
 * @property {Shot|null} shot  у снаряда: прицел и ответ на удар
 */

/**
 * @typedef {object} Hit
 * @property {Body|null} body   по чему ударил (null — рама)
 * @property {{x: number, y: number}} at  точка касания
 * @property {{x: number, y: number}} n   нормаль поверхности (от неё наружу)
 * @property {{x: number, y: number}} dir куда летел (единичный)
 * @property {number} speed     скорость в миг удара, точек/с
 * @property {number} into      скорость поперёк поверхности, точек/с
 * @property {boolean} face     удар в лицевую сторону (полёт «в стену»)
 */

/**
 * @typedef {object} Shot
 * @property {((m: Mote, h: Hit) => 'stop'|'bounce'|'pass'|void)|null} onHit
 * @property {((m: Mote) => void)|null} onRest  лёг и перестал двигаться
 * @property {{body: Body|null, lx: number, ly: number, x: number, y: number}|null} aim  куда летит «в стену»
 * @property {number} T    за сколько мс долетает до цели (полёт в стену)
 * @property {number} z    глубина: 1 у руки, 0 на стене (полёт в стену); 0 у полёта вдоль стены
 * @property {Float32Array} trail  последние места: x, y по кругу
 * @property {number} tn   сколько мест записано
 * @property {number} tAt  когда записано последнее
 * @property {number} sx @property {number} sy  откуда вылетел
 * @property {boolean} rested
 */

/** Сколько мест помнит хвост снаряда. */
export const TRAIL = 16;
/** Шаг записи хвоста, мс. */
const TRAIL_MS = 12;

/**
 * Выступ стены: тело, на котором частица может лежать. Положение пересчитывается
 * раз в кадр (между кадрами тела не движутся).
 * @typedef {object} Ledge
 * @property {Body} b
 * @property {Mat} M  @property {Mat} P  сейчас и в прошлом кадре
 * @property {Mat} I  обратная M
 * @property {number} x0 @property {number} y0 @property {number} x1 @property {number} y1  границы на экране
 * @property {number} ax @property {number} ay  ускорение верхней кромки (середины), точек/с² — для подбрасывания
 * @property {number} pvx @property {number} pvy  прошлая скорость середины верхней кромки
 */

/**
 * @param {import('./world.js').World} world
 * @param {{sprite: (paint: string, o: Record<string, any>, more?: Partial<Item>) => Item}} over  холст «над»
 */
export function createMotes(world, over) {
  /** @type {Set<Group>} */
  const groups = new Set();
  /** @type {Ledge[]} */
  let ledges = [];
  /** @type {Map<Body, Ledge>} */
  const byBody = new Map();
  /** Время мира, на котором выступы посчитаны (один раз на кадр, сколько бы групп ни было). */
  let ledgeAt = -1;
  /** Число тел в мире, когда выступы собирались (изменилось — собрать заново). */
  let seenBodies = -1;

  /**
   * Тела-выступы: листья (у них нет детей) и не рама. Панель — сама стена,
   * она не выступ; карточки на ней, фишки, вкладки, счётчик хитов — выступы.
   */
  function collect() {
    if (seenBodies === world.bodies.length && ledges.length) return;
    seenBodies = world.bodies.length;
    const parents = new Set();
    for (const b of world.bodies) if (b.parent) parents.add(b.parent);
    ledges = [];
    byBody.clear();
    for (const b of world.bodies) {
      if (b.k.fixed || parents.has(b) || b.rect.w < 2 || b.rect.h < 2) continue;
      /** @type {Ledge} */
      const L = { b, M: [1, 0, 0, 1, 0, 0], P: [1, 0, 0, 1, 0, 0], I: [1, 0, 0, 1, 0, 0], x0: 0, y0: 0, x1: 0, y1: 0, ax: 0, ay: 0, pvx: 0, pvy: 0 };
      ledges.push(L);
      byBody.set(b, L);
      place(L, 0);
      L.P = L.M;
    }
  }

  /** @param {Ledge} L @param {number} ms */
  function place(L, ms) {
    const r = L.b.rect;
    L.P = L.M;
    const M = placeOf(L.b);
    L.M = M;
    const det = M[0] * M[3] - M[1] * M[2] || 1e-9;
    L.I = [M[3] / det, -M[1] / det, -M[2] / det, M[0] / det, (M[2] * M[5] - M[3] * M[4]) / det, (M[1] * M[4] - M[0] * M[5]) / det];
    // границы на экране по четырём углам
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (let i = 0; i < 4; i++) {
      const lx = r.x + (i & 1 ? r.w : 0);
      const ly = r.y + (i & 2 ? r.h : 0);
      const X = M[0] * lx + M[2] * ly + M[4];
      const Y = M[1] * lx + M[3] * ly + M[5];
      if (X < x0) x0 = X;
      if (X > x1) x1 = X;
      if (Y < y0) y0 = Y;
      if (Y > y1) y1 = Y;
    }
    L.x0 = x0;
    L.y0 = y0;
    L.x1 = x1;
    L.y1 = y1;
    // скорость и ускорение середины верхней кромки (для подбрасывания лежащего)
    if (ms > 0) {
      const lx = r.x + r.w / 2;
      const ly = r.y;
      const s = 1000 / ms;
      const vx = (M[0] * lx + M[2] * ly + M[4] - (L.P[0] * lx + L.P[2] * ly + L.P[4])) * s;
      const vy = (M[1] * lx + M[3] * ly + M[5] - (L.P[1] * lx + L.P[3] * ly + L.P[5])) * s;
      L.ax = (vx - L.pvx) * s;
      L.ay = (vy - L.pvy) * s;
      L.pvx = vx;
      L.pvy = vy;
    } else {
      L.ax = 0;
      L.ay = 0;
    }
  }

  /**
   * Скорость точки тела (координаты сцены) за прошлый кадр, точек/с.
   * @param {Ledge} L @param {number} x @param {number} y @param {number} ms
   */
  function pointVel(L, x, y, ms, out = V) {
    if (ms <= 0) {
      out.x = 0;
      out.y = 0;
      return out;
    }
    const I = L.I;
    const lx = I[0] * x + I[2] * y + I[4];
    const ly = I[1] * x + I[3] * y + I[5];
    const P = L.P;
    const s = 1000 / ms;
    out.x = (x - (P[0] * lx + P[2] * ly + P[4])) * s;
    out.y = (y - (P[1] * lx + P[3] * ly + P[5])) * s;
    return out;
  }
  const V = { x: 0, y: 0 };

  /** Кадр: выступы на новые места (один раз на кадр, сколько бы групп ни было). @param {number} ms */
  function frame(ms) {
    if (ledgeAt === world.time) return;
    collect();
    for (const L of ledges) place(L, ms);
    ledgeAt = world.time;
  }

  /**
   * Группа частиц (или снарядов) с одним рисунком: один рисунок на холсте «над».
   * @typedef {object} Group
   * @property {Mote[]} motes
   * @property {Item} item
   * @property {boolean} done
   */

  /**
   * @typedef {object} Look  рисунок группы: что и как рисовать (у каждого эффекта свой)
   * @property {(g: Pen, motes: Mote[], it: Item, env: Env) => void} gl  WebGL
   * @property {(ctx: CanvasRenderingContext2D, motes: Mote[], it: Item, env: Env) => void} [draw2d]  запасной 2D (по умолчанию светлые точки по m.k.c)
   * @property {(m: Mote) => void} [land]  частица впервые коснулась тела или рамы
   */

  /**
   * Новая частица с разумными числами; всё можно переопределить.
   * @param {Partial<Mote>} o
   * @returns {Mote}
   */
  function mote(o) {
    return {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      r: 1.5,
      mode: FLY,
      body: null,
      lx: 0,
      ly: 0,
      lv: 0,
      age: 0,
      still: 0,
      fadeAt: Infinity,
      fadeMs: 400,
      fadeAfter: 600,
      life: 6000,
      e: 0.35,
      mu: 0.4,
      roll: 0.025,
      air: 0.6,
      g: 1,
      stick: 0,
      creep: 0,
      hangMs: 0,
      hangT: 0,
      hits: 0,
      landed: -1,
      seed: 0,
      k: null,
      shot: null,
      ...o,
    };
  }

  /**
   * Запустить частицы. Каждая — объект из mote(); на теле (CLING, SIT) — с body и lx, ly.
   * @param {Partial<Mote>[]} list
   * @param {Look} look
   * @param {{seed?: number, delay?: number}} [o]
   * @returns {Group}
   */
  function spawn(list, look, o = {}) {
    const motes = list.map((p) => {
      const m = mote(p);
      if ((m.mode === CLING || m.mode === SIT || m.mode === HANG) && m.body) {
        // место на теле дано: где это на экране сейчас
        const M = placeOf(m.body);
        m.x = M[0] * m.lx + M[2] * m.ly + M[4];
        m.y = M[1] * m.lx + M[3] * m.ly + M[5];
      }
      return m;
    });
    /** @type {Group} */
    const grp = { motes, item: /** @type {any} */ (null), done: false };
    grp.item = over.sprite(
      'own',
      {
        seed: o.seed ?? 0,
        delay: o.delay ?? 0,
        tick: (/** @type {Item} */ it, /** @type {Env} */ env, /** @type {number} */ ms) => tick(grp, look, it, env, ms),
        gl: (/** @type {Pen} */ g, /** @type {Item} */ it, /** @type {Env} */ env) => look.gl(g, alive(grp), it, env),
        draw2d: (/** @type {CanvasRenderingContext2D} */ ctx, /** @type {Item} */ it, /** @type {Env} */ env) => (look.draw2d ?? dots)(ctx, alive(grp), it, env),
      },
      { life: 1e9, end: () => groups.delete(grp) },
    );
    groups.add(grp);
    return grp;
  }

  /** Живые частицы группы (без нового массива: мёртвые просто пропускаются рисунком). @param {Group} grp */
  function alive(grp) {
    return grp.motes;
  }

  /**
   * Снаряд вдоль стены: летит из from со скоростью v, отскакивает от тел и рамы.
   * @param {{from: {x: number, y: number}, v: {x: number, y: number}, r?: number, g?: number, e?: number, mu?: number, air?: number, k?: any,
   *   onHit?: (m: Mote, h: Hit) => 'stop'|'bounce'|'pass'|void, onRest?: (m: Mote) => void, life?: number}} o
   * @param {Look} look
   * @returns {{group: Group, mote: Mote}}
   */
  function shoot(o, look) {
    const m = mote({ x: o.from.x, y: o.from.y, vx: o.v.x, vy: o.v.y, r: o.r ?? 4, g: o.g ?? 1, e: o.e ?? 0.5, mu: o.mu ?? 0.25, air: o.air ?? 0.15, k: o.k ?? null, life: o.life ?? 8000, fadeAfter: Infinity });
    m.shot = { onHit: o.onHit ?? null, onRest: o.onRest ?? null, aim: null, T: 0, z: 0, trail: new Float32Array(TRAIL * 2), tn: 0, tAt: 0, sx: m.x, sy: m.y, rested: false };
    const group = spawn([], look);
    group.motes.push(m);
    return { group, mote: m };
  }

  /**
   * Снаряд «в стену»: дугой от from к точке на теле (или на экране) за T мс,
   * глубина z от 1 к 0; удар, когда долетел. Тело в пути сдвинулось —
   * снаряд доворачивает к нему (цель — место на теле, а не на экране).
   * @param {{from: {x: number, y: number}, to: {x: number, y: number}, body?: Body|null, T: number, arc?: number, r?: number, k?: any,
   *   onHit?: (m: Mote, h: Hit) => 'stop'|'bounce'|'pass'|void}} o  arc — высота дуги над прямой, точек
   * @param {Look} look
   * @returns {{group: Group, mote: Mote}}
   */
  function throwAt(o, look) {
    const T = Math.max(60, o.T);
    const body = o.body ?? null;
    let lx = o.to.x;
    let ly = o.to.y;
    if (body) {
      const M = placeOf(body);
      const det = M[0] * M[3] - M[1] * M[2] || 1e-9;
      const dx = o.to.x - M[4];
      const dy = o.to.y - M[5];
      lx = (M[3] * dx - M[2] * dy) / det;
      ly = (-M[1] * dx + M[0] * dy) / det;
    }
    // дуга: та же тяжесть, что у частиц, доля подобрана так, чтобы вершина была на arc над прямой
    const arc = o.arc ?? 0;
    const t = T / 1000;
    const g = arc > 0 ? (8 * arc) / (t * t) / G : 0;
    const vx = (o.to.x - o.from.x) / t;
    const vy = (o.to.y - o.from.y) / t - 0.5 * g * G * t;
    const m = mote({ x: o.from.x, y: o.from.y, vx, vy, r: o.r ?? 6, g, air: 0, k: o.k ?? null, life: T + 4000, fadeAfter: Infinity });
    m.shot = { onHit: o.onHit ?? null, onRest: null, aim: { body, lx, ly, x: o.to.x, y: o.to.y }, T, z: 1, trail: new Float32Array(TRAIL * 2), tn: 0, tAt: 0, sx: m.x, sy: m.y, rested: false };
    const group = spawn([], look);
    group.motes.push(m);
    return { group, mote: m };
  }

  /**
   * Всё лежащее и летящее уходит там, где застало (закрыли бросок, сменили экран):
   * каждая частица уходит своим рисунком за ms.
   * @param {number} [ms]
   */
  function dissolve(ms = 320) {
    for (const grp of groups) {
      for (const m of grp.motes) {
        if (m.mode === DEAD) continue;
        const at = Math.max(0, m.age);
        if (m.fadeAt > at) {
          m.fadeAt = at;
          m.fadeMs = Math.min(m.fadeMs, ms);
        } else m.fadeMs = Math.min(m.fadeMs, Math.max(1, at - m.fadeAt + ms));
      }
    }
  }

  /**
   * Жизнь группы за кадр.
   * @param {Group} grp @param {Look} look @param {Item} it @param {Env} env @param {number} ms
   */
  function tick(grp, look, it, env, ms) {
    if (env.still) {
      // без движения: частицы стоят, где родились, и уходят по жизни
      let any = false;
      for (const m of grp.motes) {
        if (m.mode === DEAD) continue;
        m.age += ms;
        if (m.age >= m.life && m.fadeAt === Infinity) m.fadeAt = m.age;
        if (m.age >= m.fadeAt + m.fadeMs) m.mode = DEAD;
        else any = true;
      }
      if (!any) finish(grp, it);
      return;
    }
    frame(ms);
    let any = false;
    for (const m of grp.motes) {
      if (m.mode === DEAD) continue;
      if (m.age < 0) {
        m.age += ms;
        any = true;
        if (m.age < 0) continue;
      } else m.age += ms;
      live(m, ms, look);
      if (m.mode !== DEAD) any = true;
    }
    if (!any) finish(grp, it);
  }

  /** @param {Group} grp @param {Item} it */
  function finish(grp, it) {
    if (grp.done) return;
    grp.done = true;
    it.life = it.t;
    groups.delete(grp);
  }

  /**
   * Одна частица за кадр: мелкие шаги.
   * @param {Mote} m @param {number} ms @param {Look} look
   */
  function live(m, ms, look) {
    // уход: решено — досчитываем и умираем там, где лежим (движение продолжается)
    if (m.fadeAt === Infinity) {
      if (m.age >= m.life) m.fadeAt = m.age;
      else if (m.still >= m.fadeAfter) m.fadeAt = m.age;
    }
    if (m.age >= m.fadeAt + m.fadeMs) {
      m.mode = DEAD;
      return;
    }
    const sh = m.shot;
    if (sh && sh.aim) {
      aimed(m, ms);
      trail(m);
      return;
    }
    let left = ms;
    const n = Math.max(1, Math.ceil(ms / STEP));
    const h = ms / n;
    for (let i = 0; i < n && left > 0; i++, left -= h) {
      if (m.mode === FLY) flyStep(m, h, ms, look);
      else if (m.mode === SIT) sitStep(m, h, ms);
      else if (m.mode === CLING) clingStep(m, h, ms);
      else if (m.mode === HANG) hangStep(m, h, ms);
      if (m.mode === DEAD) return;
    }
    if (sh) {
      trail(m);
      if (!sh.rested && m.mode === SIT && m.still > 120) {
        sh.rested = true;
        sh.onRest?.(m);
      }
    }
  }

  /** @param {Mote} m */
  function trail(m) {
    const sh = /** @type {Shot} */ (m.shot);
    if (sh.tn && m.age - sh.tAt < TRAIL_MS) {
      // последнее место — всегда там, где снаряд сейчас
      const j = ((sh.tn - 1) % TRAIL) * 2;
      sh.trail[j] = m.x;
      sh.trail[j + 1] = m.y;
      return;
    }
    const j = (sh.tn % TRAIL) * 2;
    sh.trail[j] = m.x;
    sh.trail[j + 1] = m.y;
    sh.tn++;
    sh.tAt = m.age;
  }

  /**
   * Полёт «в стену»: дуга по времени, доворот к цели, удар в миг прилёта.
   * @param {Mote} m @param {number} ms
   */
  function aimed(m, ms) {
    const sh = /** @type {Shot} */ (m.shot);
    const aim = /** @type {NonNullable<Shot['aim']>} */ (sh.aim);
    if (sh.z <= 0) return;
    const t = Math.min(m.age, sh.T);
    const dt = (Math.min(ms, m.age) || ms) / 1000;
    // где цель сейчас (тело могло сдвинуться)
    let tx = aim.x;
    let ty = aim.y;
    if (aim.body) {
      const L = byBody.get(aim.body);
      const M = L ? L.M : placeOf(aim.body);
      tx = M[0] * aim.lx + M[2] * aim.ly + M[4];
      ty = M[1] * aim.lx + M[3] * aim.ly + M[5];
    }
    // баллистика от старта; сдвиг цели доводится плавно к концу полёта
    const s = t / 1000;
    const bx = sh.sx + m.vx * s;
    const by = sh.sy + m.vy * s + 0.5 * m.g * G * s * s;
    const u = t / sh.T;
    const w = u * u * (3 - 2 * u);
    const px = m.x;
    const py = m.y;
    m.x = bx + (tx - aim.x) * w;
    m.y = by + (ty - aim.y) * w;
    m.lv = dt > 0 ? Math.hypot(m.x - px, m.y - py) / dt : 0;
    sh.z = 1 - u;
    if (t >= sh.T) {
      sh.z = 0;
      const vx = m.vx;
      const vy = m.vy + m.g * G * s;
      const sp = Math.hypot(vx, vy) || 1;
      /** @type {Hit} */
      const hit = { body: aim.body, at: { x: tx, y: ty }, n: { x: 0, y: 0 }, dir: { x: vx / sp, y: vy / sp }, speed: sp, into: sp, face: true };
      m.x = tx;
      m.y = ty;
      m.hits++;
      m.landed = m.age;
      sh.onHit?.(m, hit);
      // снаряд в стену свою жизнь кончает ударом; что дальше — решает эффект (брызги, пятно)
      m.fadeAt = m.age;
      m.fadeMs = Math.min(m.fadeMs, 1);
    }
  }

  /**
   * @param {Mote} m @param {number} h мс шага @param {number} frameMs @param {Look} look
   */
  function flyStep(m, h, frameMs, look) {
    const s = h / 1000;
    m.vy += m.g * G * s;
    const k = Math.max(0, 1 - m.air * s);
    m.vx *= k;
    m.vy *= k;
    const ox = m.x;
    const oy = m.y;
    m.x += m.vx * s;
    m.y += m.vy * s;
    // подвижность для «лежит ли»
    if (Math.abs(m.vx) + Math.abs(m.vy) < 6) m.still += h;
    else m.still = 0;
    // столкновения с выступами
    for (const L of ledges) {
      const r = m.r;
      if (m.x < L.x0 - r || m.x > L.x1 + r || m.y < L.y0 - r || m.y > L.y1 + r) continue;
      if (collide(m, L, ox, oy, frameMs, look)) break;
    }
    if (m.mode !== FLY) return;
    walls(m, look);
  }

  /**
   * Частица вошла в тело: вытолкнуть по ближней стороне, отскочить или сесть.
   * @param {Mote} m @param {Ledge} L @param {number} ox @param {number} oy  где была шаг назад
   * @param {number} frameMs @param {Look} look
   * @returns {boolean} было касание
   */
  function collide(m, L, ox, oy, frameMs, look) {
    const I = L.I;
    const M = L.M;
    const rc = L.b.rect;
    const r = m.r;
    const lx = I[0] * m.x + I[2] * m.y + I[4];
    const ly = I[1] * m.x + I[3] * m.y + I[5];
    if (lx < rc.x - r || lx > rc.x + rc.w + r || ly < rc.y - r || ly > rc.y + rc.h + r) return false;
    // с какой стороны вошла: по прошлому месту (быстрая частица не проскочит угол)
    const plx = I[0] * ox + I[2] * oy + I[4];
    const ply = I[1] * ox + I[3] * oy + I[5];
    // уже была над лицом тела (родилась на нём, сорвалась с него): она перед
    // телом, а не в нём — край тела ей не преграда, пока не вылетит наружу
    if (plx > rc.x - r && plx < rc.x + rc.w + r && ply > rc.y - r && ply < rc.y + rc.h + r) return false;
    const dTop = ly - (rc.y - r);
    const dBot = rc.y + rc.h + r - ly;
    const dL = lx - (rc.x - r);
    const dR = rc.x + rc.w + r - lx;
    let side = 0; // 0 верх, 1 низ, 2 лево, 3 право
    if (ply <= rc.y - r + 0.01) side = 0;
    else if (ply >= rc.y + rc.h + r - 0.01) side = 1;
    else if (plx <= rc.x - r + 0.01) side = 2;
    else if (plx >= rc.x + rc.w + r - 0.01) side = 3;
    else {
      const min = Math.min(dTop, dBot, dL, dR);
      side = min === dTop ? 0 : min === dBot ? 1 : min === dL ? 2 : 3;
    }
    // нормаль в координатах тела и на экране
    const nlx = side === 2 ? -1 : side === 3 ? 1 : 0;
    const nly = side === 0 ? -1 : side === 1 ? 1 : 0;
    let nx = M[0] * nlx + M[2] * nly;
    let ny = M[1] * nlx + M[3] * nly;
    const nl = Math.hypot(nx, ny) || 1;
    nx /= nl;
    ny /= nl;
    // вытолкнуть на поверхность (в координатах тела, потом на экран)
    let qx = lx;
    let qy = ly;
    if (side === 0) qy = rc.y - r;
    else if (side === 1) qy = rc.y + rc.h + r;
    else if (side === 2) qx = rc.x - r;
    else qx = rc.x + rc.w + r;
    m.x = M[0] * qx + M[2] * qy + M[4];
    m.y = M[1] * qx + M[3] * qy + M[5];
    // скорость относительно тела
    const bv = pointVel(L, m.x, m.y, frameMs);
    let rx = m.vx - bv.x;
    let ry = m.vy - bv.y;
    const vn = rx * nx + ry * ny;
    if (vn >= 0) return false; // уже уходит
    const into = -vn;
    const sp = Math.hypot(m.vx, m.vy);
    m.hits++;
    const first = m.landed < 0;
    if (first) m.landed = m.age;
    // снаряд решает сам
    let verdict = /** @type {'stop'|'bounce'|'pass'|void} */ (undefined);
    if (m.shot?.onHit) {
      /** @type {Hit} */
      const hit = { body: L.b, at: { x: m.x - nx * r, y: m.y - ny * r }, n: { x: nx, y: ny }, dir: { x: m.vx / (sp || 1), y: m.vy / (sp || 1) }, speed: sp, into, face: false };
      verdict = m.shot.onHit(m, hit);
      if (verdict === 'pass') return false;
      if (verdict === 'stop') {
        m.vx = bv.x;
        m.vy = bv.y;
        m.fadeAt = Math.min(m.fadeAt, m.age);
        return true;
      }
    } else if (first) look.land?.(m);
    // отскок: поперёк теряет упругость, вдоль — трение удара
    const tx = rx - vn * nx;
    const ty = ry - vn * ny;
    const keep = slip(tx, ty, into, m);
    rx = tx * keep - vn * m.e * nx;
    ry = ty * keep - vn * m.e * ny;
    m.vx = rx + bv.x;
    m.vy = ry + bv.y;
    // медленно на верхний край, к тому же край не слишком крутой — садится
    if (side === 0 && ny < -0.6 && into * m.e < SIT_V) {
      m.mode = SIT;
      m.body = L.b;
      m.lx = qx;
      m.ly = qy;
      // вдоль края: проекция скорости на ось x тела (в его координатах)
      const ax = M[0] / nl;
      const ay = M[1] / nl;
      m.lv = rx * ax + ry * ay;
    } else if (m.stick > 0 && side === 1) {
      // жидкость снизу о тело: прилипает к нижней кромке и висит
      m.mode = HANG;
      m.body = L.b;
      m.lx = qx;
      m.ly = rc.y + rc.h;
      m.hangT = 0;
    }
    return true;
  }

  /** Рама: стенки, потолок, пол. @param {Mote} m @param {Look} look */
  function walls(m, look) {
    const F = world.frame;
    if (!F || !F.w || !F.h) return;
    const r = m.r;
    /** @type {null | {nx: number, ny: number}} */
    let n = null;
    if (m.x < F.x + r && m.vx < 0) {
      m.x = F.x + r;
      n = { nx: 1, ny: 0 };
    } else if (m.x > F.x + F.w - r && m.vx > 0) {
      m.x = F.x + F.w - r;
      n = { nx: -1, ny: 0 };
    }
    if (m.y > F.y + F.h - r && m.vy > 0) {
      m.y = F.y + F.h - r;
      n = { nx: 0, ny: -1 };
    } else if (m.y < F.y + r && m.vy < 0 && m.g >= 0) {
      m.y = F.y + r;
      n = { nx: 0, ny: 1 };
    }
    if (!n) return;
    const sp = Math.hypot(m.vx, m.vy);
    const vn = m.vx * n.nx + m.vy * n.ny;
    m.hits++;
    if (m.landed < 0) m.landed = m.age;
    if (m.shot?.onHit) {
      /** @type {Hit} */
      const hit = { body: null, at: { x: m.x - n.nx * r, y: m.y - n.ny * r }, n: { x: n.nx, y: n.ny }, dir: { x: m.vx / (sp || 1), y: m.vy / (sp || 1) }, speed: sp, into: -vn, face: false };
      const v = m.shot.onHit(m, hit);
      if (v === 'stop') {
        m.vx = 0;
        m.vy = 0;
        m.fadeAt = Math.min(m.fadeAt, m.age);
        return;
      }
    } else if (m.hits === 1) look.land?.(m);
    const tx = m.vx - vn * n.nx;
    const ty = m.vy - vn * n.ny;
    const keep = slip(tx, ty, -vn, m);
    m.vx = tx * keep - vn * m.e * n.nx;
    m.vy = ty * keep - vn * m.e * n.ny;
    // пол: медленная частица ложится и катится до остановки
    if (n.ny < 0 && -vn * m.e < SIT_V) {
      m.vy = 0;
      m.vx *= Math.max(0, 1 - m.mu * 0.5);
    }
  }

  /**
   * Лежит на верхнем крае тела: едет с телом, катится под уклон, у края срывается.
   * @param {Mote} m @param {number} h @param {number} frameMs
   */
  function sitStep(m, h, frameMs) {
    const L = m.body ? byBody.get(m.body) : null;
    if (!L) return release(m, 0, 0);
    const M = L.M;
    const rc = L.b.rect;
    const s = h / 1000;
    // ось края на экране и уклон: тяжесть вдоль края
    const al = Math.hypot(M[0], M[1]) || 1;
    const ax = M[0] / al;
    const ay = M[1] / al;
    const along = G * ay; // тяжесть вдоль края (ay > 0 — край наклонён вниз по x)
    const press = G * Math.abs(ax); // прижимает к краю
    let v = m.lv + along * s;
    const fr = m.roll * press * s;
    if (Math.abs(v) <= fr && Math.abs(along) < m.roll * press) v = 0;
    else v -= Math.sign(v) * fr;
    m.lv = v;
    m.lx += (v * s) / al;
    m.ly = rc.y - m.r;
    m.x = M[0] * m.lx + M[2] * m.ly + M[4];
    m.y = M[1] * m.lx + M[3] * m.ly + M[5];
    if (Math.abs(v) < 4) m.still += h;
    else m.still = 0;
    // край тела ушёл вниз быстрее тяжести — подбросило (или опора ушла из-под неё)
    if (L.ay > TOSS * G && m.stick < 0.5) {
      // частица сохраняет прежнюю скорость края, край ушёл из-под неё
      const bv = pointVel(L, m.x, m.y, frameMs);
      const d = frameMs / 1000;
      return release(m, bv.x - L.ax * d + ax * v, bv.y - L.ay * d + ay * v);
    }
    // съехала с угла или край слишком крутой — падает
    if (m.lx < rc.x - m.r * 0.3 || m.lx > rc.x + rc.w + m.r * 0.3 || ax < 0.5) {
      const bv = pointVel(L, m.x, m.y, frameMs);
      release(m, bv.x + ax * v, bv.y + ay * v);
    }
  }

  /**
   * Жидкость на лицевой стороне тела: держится, ползёт вниз, у нижнего края висит.
   * @param {Mote} m @param {number} h @param {number} frameMs
   */
  function clingStep(m, h, frameMs) {
    const L = m.body ? byBody.get(m.body) : null;
    if (!L) return release(m, 0, 0);
    const M = L.M;
    const rc = L.b.rect;
    const s = h / 1000;
    // вниз на экране в координатах тела: (I[2], I[3]) — образ единичного шага вниз
    const I = L.I;
    const dl = Math.hypot(I[2], I[3]) || 1;
    const dx = I[2] / dl;
    const dy = I[3] / dl;
    // разгоняется до своей скорости сползания вязко, без рывка
    m.lv += (m.creep - m.lv) * Math.min(1, s * 6);
    m.lx += dx * m.lv * s;
    m.ly += dy * m.lv * s;
    m.x = M[0] * m.lx + M[2] * m.ly + M[4];
    m.y = M[1] * m.lx + M[3] * m.ly + M[5];
    if (m.lv < 2) m.still += h;
    else m.still = 0;
    // очень резкий рывок тела отрывает жидкость
    if (Math.hypot(L.ax, L.ay) > TEAR * G * (0.5 + m.stick)) {
      const bv = pointVel(L, m.x, m.y, frameMs);
      return release(m, bv.x, bv.y);
    }
    if (m.ly >= rc.y + rc.h - m.r * 0.2) {
      m.ly = rc.y + rc.h;
      m.mode = HANG;
      m.hangT = 0;
    } else if (m.lx < rc.x || m.lx > rc.x + rc.w) {
      const bv = pointVel(L, m.x, m.y, frameMs);
      release(m, bv.x, bv.y);
    }
  }

  /**
   * Капля висит на нижнем крае и набирает вес; потом отрывается и падает.
   * @param {Mote} m @param {number} h @param {number} frameMs
   */
  function hangStep(m, h, frameMs) {
    const L = m.body ? byBody.get(m.body) : null;
    if (!L) return release(m, 0, 0);
    const M = L.M;
    m.x = M[0] * m.lx + M[2] * m.ly + M[4];
    m.y = M[1] * m.lx + M[3] * m.ly + M[5];
    m.hangT += h;
    m.still += h;
    if (m.hangT >= m.hangMs || Math.hypot(L.ax, L.ay) > TEAR * G * 0.5) {
      const bv = pointVel(L, m.x, m.y, frameMs);
      // отрывается чуть ниже кромки: иначе тут же снова «вошла» в своё тело
      m.y += m.r + 0.5;
      release(m, bv.x, bv.y);
      m.hits = 0;
    }
  }

  /** @param {Mote} m @param {number} vx @param {number} vy */
  function release(m, vx, vy) {
    m.mode = FLY;
    m.body = null;
    m.vx = vx;
    m.vy = vy;
    m.still = 0;
    m.lv = 0;
  }

  return {
    spawn,
    shoot,
    throwAt,
    dissolve,
    mote,
    /** Сколько частиц сейчас живо (для проверок). */
    get count() {
      let n = 0;
      for (const g of groups) for (const m of g.motes) if (m.mode !== DEAD) n++;
      return n;
    },
    /** Группы на экране (для проверок). */
    groups,
    /** Тела-выступы (для проверок). */
    get ledges() {
      collect();
      return ledges.map((L) => L.b);
    },
    /** Доля ухода частицы сейчас: 0 — живёт, 1 — ушла. @param {Mote} m */
    gone(m) {
      return m.age <= m.fadeAt ? 0 : Math.min(1, (m.age - m.fadeAt) / Math.max(1, m.fadeMs));
    },
  };
}

/**
 * Трение удара (по Кулону): скорость вдоль поверхности теряет не больше, чем
 * трение × толчок поперёк. Лёгкий скользящий удар почти не тормозит,
 * прямой — тормозит сильно. Возвращает, какая доля скорости вдоль остаётся.
 * @param {number} tx @param {number} ty  скорость вдоль поверхности
 * @param {number} into  скорость поперёк (в поверхность), больше нуля
 * @param {{mu: number, e: number}} m
 */
function slip(tx, ty, into, m) {
  const vt = Math.hypot(tx, ty);
  if (vt < 1e-6) return 1;
  return Math.max(0, 1 - (m.mu * (1 + m.e) * into) / vt);
}

/**
 * Запасной 2D-рисунок: светлые точки цветом m.k.c (только светлое).
 * @param {CanvasRenderingContext2D} ctx @param {Mote[]} motes
 */
function dots(ctx, motes) {
  ctx.globalCompositeOperation = 'lighter';
  for (const m of motes) {
    if (m.mode === DEAD || m.age < 0) continue;
    const c = m.k?.c ?? [255, 250, 235];
    const a = m.age <= m.fadeAt ? 1 : Math.max(0, 1 - (m.age - m.fadeAt) / Math.max(1, m.fadeMs));
    ctx.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${(0.8 * a).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(m.x, m.y, Math.max(0.6, m.r), 0, Math.PI * 2);
    ctx.fill();
  }
}

/** @typedef {ReturnType<typeof createMotes>} Motes */
