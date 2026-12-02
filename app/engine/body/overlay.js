// @ts-check
// Холст «над» живой панели (план 4.4, закон 8: один холст над и один под).
// На нём рисуются покрытия тел (иней, жар, кислота…), частицы, дуги, лучи.
//
//  — Покрытие прикреплено к телу: рисуется в его координатах и едет вместе
//    с ним (сдвиг, поворот, проминание; наклон в глубину меньше пикселя —
//    его не повторяем). Покрытие родителя не ложится на детей: карточки
//    закрывают панель, как в жизни.
//  — Холст живёт, пока есть что рисовать. Последнее угасло — холст очищен
//    и спрятан, мир спит (завет 3). В покое на экране ровно то, что было.
//  — Только светлое (завет 5): все цвета проходят проверку в paint.js.
//
// Холст лежит под кубиками (кубики на столе поверх инея и углей).

import { CH } from './kinds.js';
import { seeded } from './rand.js';
import { PAINT, roundRect } from './paint.js';

/** @typedef {import('./world.js').Body} Body */
/** @typedef {import('./world.js').Rect} Rect */
/** @typedef {[number, number, number, number, number, number]} Mat */

/**
 * @typedef {object} Item
 * @property {number} id
 * @property {string} paint        имя рисунка в PAINT
 * @property {number} t            сколько живёт, мс (меньше нуля — ещё не начался)
 * @property {number} life         полная жизнь, мс
 * @property {Body|null} body      к какому телу прикреплён
 * @property {boolean} clip        рисовать только по телу (покрытие) или свободно (частицы, лучи)
 * @property {Record<string, any>} o  что передали при создании (сила, точка, строка таблицы…)
 * @property {Record<string, any>} data  своё состояние рисунка
 * @property {() => number} rand   случайность этого рисунка (с зерном)
 * @property {(it: Item) => void} [after]  после рисования кадра (strike.js: тень текста)
 * @property {(it: Item) => void} [end]    когда угас
 */

/**
 * @typedef {object} Env
 * @property {number} dt        мс с прошлого кадра (время мира)
 * @property {boolean} still    без движения (prefers-reduced-motion): только неподвижные картинки
 * @property {boolean} low      кадры долгие: меньше частиц
 * @property {import('./world.js').World} world
 * @property {(b: Body) => Mat} mat       положение тела сейчас
 * @property {(b: Body) => number} radius скругление углов тела, px
 */

/**
 * @param {import('./scene.js').Scene} scene
 * @param {{maxDpr?: number}} [opts]
 */
export function createOverlay(scene, opts = {}) {
  const world = scene.world;
  const root = scene.root;
  const cv = document.createElement('canvas');
  cv.className = 'fx-over';
  cv.setAttribute('aria-hidden', 'true');
  Object.assign(cv.style, {
    position: 'absolute',
    left: `${-root.clientLeft}px`,
    top: `${-root.clientTop}px`,
    pointerEvents: 'none',
    zIndex: '4',
    visibility: 'hidden',
  });
  root.append(cv);
  const ctx = /** @type {CanvasRenderingContext2D} */ (cv.getContext('2d'));
  let W = 0;
  let H = 0;
  let dpr = 1;
  let shown = false;
  let active = false;
  let nextId = 1;
  /** @type {Item[]} */
  const items = [];
  /** @type {WeakMap<Body, {w: number, h: number, r: number}>} */
  const radii = new WeakMap();
  /** Скругление рамы: рисунок не вылезает за углы экрана. */
  let frameR = 0;

  const actor = { step: (/** @type {number} */ ms) => step(ms) };

  /**
   * Телефон не успевает: до конца жизни страницы рисунки проще и чёткость
   * ниже, по ступеням LADDER (вниз, назад не прыгает). На последней ступени
   * холст ещё и обновляется раз в SKIP кадров. Решается не по одному долгому
   * кадру (первый удар, создание холста, экономия батареи 30 кадров в
   * секунду), а когда долгих кадров много подряд, пока на холсте что-то есть.
   */
  let rung = 0;
  let slowPhone = false;
  /** Последние кадры, пока холст рисует: был ли кадр долгим (1) или нет (0). */
  const recent = /** @type {number[]} */ ([]);
  /** Сколько кадров холст рисует с последнего показа (первые не считаем: прогрев). */
  let since = 0;
  const WARM = 1;
  const WINDOW = 10;
  const SLOW_OF = 3;
  /**
   * Ступени чёткости на слабом телефоне (точек на точку экрана). Одна: три
   * четверти. Промежуточная ступень 1,5 стоила лишних долгих кадров, пока её
   * распознаешь, а этот холст — запасной для телефонов без WebGL.
   */
  const LADDER = [0.75];

  function size() {
    const w = root.offsetWidth;
    const h = root.offsetHeight;
    const full = Math.min(opts.maxDpr ?? 3, globalThis.devicePixelRatio || 1);
    const d = rung ? Math.min(full, LADDER[rung - 1]) : full;
    if (w !== W || h !== H || d !== dpr) {
      W = w;
      H = h;
      dpr = d;
      cv.width = Math.max(1, Math.round(w * d));
      cv.height = Math.max(1, Math.round(h * d));
      cv.style.width = `${w}px`;
      cv.style.height = `${h}px`;
      frameR = parseFloat(getComputedStyle(root).borderTopLeftRadius) || 0;
    }
  }

  /**
   * Где тело сейчас: сдвиг, поворот, проминание — свои и всех родителей.
   * @param {Body} b
   * @returns {Mat}
   */
  function mat(b) {
    /** @type {Body[]} */
    const chain = [];
    for (let q = /** @type {Body|null} */ (b); q; q = q.parent) chain.unshift(q);
    /** @type {Mat} */
    let M = [1, 0, 0, 1, 0, 0];
    for (const q of chain) {
      const cx = q.rect.x + q.rect.w / 2;
      const cy = q.rect.y + q.rect.h / 2;
      const a = (q.p[CH.R] * Math.PI) / 180;
      const s = 1 + q.p[CH.S];
      const c = Math.cos(a) * s;
      const n = Math.sin(a) * s;
      // T(c + p) · R · S · T(−c)
      /** @type {Mat} */
      const L = [c, n, -n, c, cx + q.p[CH.X] - (c * cx - n * cy), cy + q.p[CH.Y] - (n * cx + c * cy)];
      M = mul(M, L);
    }
    return M;
  }

  /** @param {Body} b */
  function radius(b) {
    const r = b.rect;
    const got = radii.get(b);
    if (got && got.w === r.w && got.h === r.h) return got.r;
    const el = /** @type {HTMLElement|null} */ (b.el);
    let rr = 0;
    if (el) {
      const v = getComputedStyle(el).borderTopLeftRadius;
      rr = v.endsWith('%') ? (parseFloat(v) / 100) * Math.min(r.w, r.h) : parseFloat(v) || 0;
    }
    rr = Math.min(rr, r.w / 2, r.h / 2);
    radii.set(b, { w: r.w, h: r.h, r: rr });
    return rr;
  }

  /** @type {Env} */
  const env = { dt: 0, still: world.still, low: false, world, mat, radius };

  /**
   * @param {Partial<Item> & {paint: string, o?: Record<string, any>}} it
   * @returns {Item}
   */
  function add(it) {
    const P = PAINT[it.paint];
    if (!P) throw new Error(`Нет такого рисунка: ${it.paint}`);
    /** @type {Item} */
    const item = {
      id: nextId++,
      paint: it.paint,
      t: -(it.o?.delay ?? 0),
      life: it.life ?? P.life ?? 1000,
      body: it.body ?? null,
      clip: it.clip ?? !!P.clip,
      o: it.o ?? {},
      data: {},
      rand: seeded((it.o?.seed ?? 0) * 7919 + nextId * 104729 + 17),
      after: it.after,
      end: it.end,
    };
    env.still = world.still;
    env.low = slowPhone || world.quality === 'low';
    if (P.init) P.init(item, env);
    items.push(item);
    if (!active) {
      active = true;
      world.addActor(actor);
    } else world.wake();
    return item;
  }

  /** Сколько мс холст не перерисовывали (слабый телефон: рисунок раз в SKIP кадров). */
  let skipped = 0;
  let skipN = 0;
  const SKIP = 3;

  /** @param {number} ms */
  function step(ms) {
    if (rung < LADDER.length && shown && ++since > WARM) {
      recent.push(ms > world.slowLimit ? 1 : 0);
      if (recent.length > WINDOW) recent.shift();
      if (recent.reduce((a, b) => a + b, 0) >= SLOW_OF) {
        rung++;
        slowPhone = true;
        recent.length = 0;
        since = 0;
        size();
      }
    }
    env.dt = ms + skipped;
    env.still = world.still;
    env.low = slowPhone || world.quality === 'low';
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.t += ms;
      if (it.t >= it.life) {
        items.splice(i, 1);
        it.end?.(it);
      }
    }
    // слабый телефон: холст обновляется раз в три кадра (тела движутся каждый
    // кадр); прорисовка светящихся покрытий — самое дорогое в кадре
    if (rung === LADDER.length && items.length && shown && ++skipN < SKIP) skipped += ms;
    else {
      skipped = 0;
      skipN = 0;
      draw();
    }
    if (!items.length) {
      active = false;
      return false;
    }
    return true;
  }

  function draw() {
    if (!items.length) {
      if (shown) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, cv.width, cv.height);
        cv.style.visibility = 'hidden';
        shown = false;
        since = 0;
      }
      return;
    }
    size();
    if (!shown) {
      cv.style.visibility = '';
      shown = true;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    // рама экрана: ничего не вылезает за её скруглённые углы
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.beginPath();
    roundRect(ctx, 0, 0, W, H, frameR);
    ctx.clip();
    // сначала покрытия, потом свободные рисунки (искры над инеем)
    for (const pass of [true, false]) {
      for (const it of items) {
        if (it.t < 0 || it.clip !== pass) continue;
        const P = PAINT[it.paint];
        ctx.save();
        if (it.body) {
          if (it.clip) clipBody(it.body);
          const M = mat(it.body);
          ctx.setTransform(M[0] * dpr, M[1] * dpr, M[2] * dpr, M[3] * dpr, M[4] * dpr, M[5] * dpr);
        } else ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        P.draw(ctx, it, env);
        ctx.restore();
        it.after?.(it);
      }
    }
    ctx.restore();
  }

  /**
   * Обрезать рисунок по телу, кроме мест, которые закрывают его дети.
   * @param {Body} b
   */
  function clipBody(b) {
    const path = new Path2D();
    path.addPath(rrPath(b.rect, radius(b)), dom(mat(b)));
    for (const c of world.bodies) {
      if (c.parent === b) path.addPath(rrPath(c.rect, radius(c)), dom(mat(c)));
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clip(path, 'evenodd');
  }

  /** Убрать всё сразу (смена экрана). */
  function clear() {
    for (const it of items.splice(0)) it.end?.(it);
    draw();
  }

  function destroy() {
    clear();
    cv.remove();
  }

  return {
    canvas: cv,
    items,
    /** Чёткость холста сейчас (точек на точку экрана) и признан ли телефон слабым — для проверок. */
    get dpr() {
      return dpr;
    },
    get slow() {
      return slowPhone;
    },
    /**
     * Покрытие на теле: рисуется по телу и едет с ним.
     * @param {Body} body @param {string} paint @param {Record<string, any>} o @param {Partial<Item>} [more]
     */
    coat(body, paint, o, more = {}) {
      return add({ ...more, paint, body, clip: true, o });
    },
    /**
     * Свободный рисунок: частицы, дуги, кольца. С body — едет вместе с телом, но не обрезается.
     * @param {string} paint @param {Record<string, any>} o @param {Partial<Item>} [more]
     */
    sprite(paint, o, more = {}) {
      return add({ ...more, paint, clip: false, o });
    },
    mat,
    radius,
    clear,
    destroy,
    /** Что-то рисуется. */
    get busy() {
      return active;
    },
  };
}

/** @param {Mat} A @param {Mat} B @returns {Mat} */
function mul(A, B) {
  return [
    A[0] * B[0] + A[2] * B[1],
    A[1] * B[0] + A[3] * B[1],
    A[0] * B[2] + A[2] * B[3],
    A[1] * B[2] + A[3] * B[3],
    A[0] * B[4] + A[2] * B[5] + A[4],
    A[1] * B[4] + A[3] * B[5] + A[5],
  ];
}

/** @param {Mat} M */
function dom(M) {
  return new DOMMatrix([M[0], M[1], M[2], M[3], M[4], M[5]]);
}

/** @param {Rect} r @param {number} rad */
function rrPath(r, rad) {
  const p = new Path2D();
  roundRect(p, r.x, r.y, r.w, r.h, rad);
  return p;
}
