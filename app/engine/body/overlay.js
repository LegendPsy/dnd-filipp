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
//
// Рисуем в WebGL (этап W, решение Алексея 2026-12-02): рисунок, у которого
// есть gl (paint.js), рисуется на холсте WebGL (gl/layer.js) в полной
// чёткости; остальные и все рисунки на телефоне без WebGL2 — на 2D-холсте
// (запасной, упрощённый). С W2 все 13 видов рисуются в WebGL, 2D-холст
// спрятан; холст без рисунков спрятан.
//
// Настоящие куски интерфейса (осколки карточки со своими цветами): рисунок
// берёт снимок тела env.snap(b) (gl/snap.js, кэш здесь) и режет его
// (gl/shatter.js). Проверка «только светлое» (pixels) их не видит: это сама
// карточка, а не рисунок эффекта; pixels({real: true}) — со всеми.

import { seeded } from "./rand.js";
import { PAINT, GL_MATS, GL_REAL, roundRect } from "./paint.js";
import { createGLLayer, TUNE } from "./gl/layer.js";
import { snapBody } from "./gl/snap.js";
import { placeOf } from "./place.js";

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
 * @property {boolean} gl          рисуется на холсте WebGL
 * @property {boolean} low         простой рисунок (телефон признан слабым к рождению рисунка); до конца жизни тот же
 * @property {boolean} stay        неподвижная картинка, которая лежит, пока её не отпустят (B5: знаки
 *                                 состояний, нить концентрации). Кадров не просит: перерисовывается,
 *                                 когда мир и так не спит (тела движутся) или рисунок сам занят (busy)
 */

/**
 * @typedef {object} Env
 * @property {number} dt        мс с прошлого кадра (время мира)
 * @property {boolean} still    без движения (prefers-reduced-motion): только неподвижные картинки
 * @property {boolean} low      кадры долгие: меньше частиц
 * @property {import('./world.js').World} world
 * @property {(b: Body) => Mat} mat       положение тела сейчас
 * @property {(b: Body) => number} radius скругление углов тела, px
 * @property {boolean} gl       рисует WebGL (на 2D-холсте рисунки проще)
 * @property {(b: Body) => import('./gl/snap.js').Snap|null} snap  снимок тела в картинку (кэш; без других тел внутри)
 */

/**
 * @param {import('./scene.js').Scene} scene
 * @param {{maxDpr?: number, gl?: boolean}} [opts]  gl: false — только 2D (сравнение, проверки)
 */
export function createOverlay(scene, opts = {}) {
  const world = scene.world;
  const root = scene.root;
  const cv = document.createElement("canvas");
  cv.className = "fx-over";
  cv.setAttribute("aria-hidden", "true");
  Object.assign(cv.style, {
    position: "absolute",
    left: `${-root.clientLeft}px`,
    top: `${-root.clientTop}px`,
    pointerEvents: "none",
    zIndex: "4",
    visibility: "hidden",
  });
  root.append(cv);
  const ctx = /** @type {CanvasRenderingContext2D} */ (cv.getContext("2d"));
  /** Холст WebGL; нет WebGL2 (или выключен) — null, всё рисует 2D. */
  const glx = opts.gl === false ? null : createGLLayer(root);
  if (glx) {
    for (const [name, body] of Object.entries(GL_MATS))
      glx.define(name, body, GL_REAL.has(name));
    // шейдеры начинают собираться сразу и параллельно, первый удар не ждёт
    glx.warm("ink");
    glx.warm("tex");
    glx.warm("piece");
    for (const name of Object.keys(GL_MATS)) glx.warm(name);
  }
  let shownGL = false;
  /** Предел чёткости холста, точек на точку экрана (измеритель может его менять: meter.cap). */
  let capDpr = opts.maxDpr ?? 3;
  /** Измеритель включён (стенд ?perf=1, tools/perf.js): считаем время рисования кадра. */
  let meterOn = false;
  /** Сколько мс страница рисовала прошлый кадр WebGL: сбор фигур и отправка видеокарте (без её работы). */
  let drawMs = 0;
  /** Сколько мс прошлого кадра ушло на собственный счёт измерителя (в drawMs не входит). */
  let drawSelf = 0;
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
   * После каждого нового рисунка столько кадров не считаем: в начале удара
   * кадры всегда тяжёлые (снимок карточки, картинка в WebGL), и по ним даже
   * айфон признавался слабым после первого же удара — второй и дальше
   * рисовались грубее (Алексей 2026-12-03, дробящий и некротика).
   */
  const GRACE = 6;
  let grace = 0;
  /**
   * Прощение начала — не чаще раза в GRACE_GAP мс времени мира: один удар
   * добавляет много рисунков (покрытия, частицы по ходу), и если прощать
   * каждый, долгие кадры не считались бы вовсе, слабый телефон не узнавался.
   */
  const GRACE_GAP = 400;
  let graceAt = -Infinity;
  /**
   * Ступени чёткости на слабом телефоне (точек на точку экрана). Одна: три
   * четверти. Промежуточная ступень 1,5 стоила лишних долгих кадров, пока её
   * распознаешь, а этот холст — запасной для телефонов без WebGL.
   */
  const LADDER = [0.75];
  /**
   * Сколько раз телефон признан слабым. Первые FORGIVE раз прощаем: когда холст
   * опустел, следующий удар снова в полной чёткости и полным рисунком.
   * Перегрузить можно и хороший телефон (жали много раз подряд, следы
   * легли стопкой) — раньше после этого некротика до конца страницы
   * оставалась тусклой и мутной (Алексей 2026-12-03). Признан в третий раз —
   * телефон и правда слабый, решение навсегда.
   */
  let verdicts = 0;
  const FORGIVE = 2;

  /** Холст опустел: если телефон признан слабым не больше FORGIVE раз, вернуть полную чёткость. */
  function forgive() {
    recent.length = 0;
    if (!slowPhone || verdicts > FORGIVE) return;
    rung = 0;
    slowPhone = false;
    size();
  }

  /**
   * Шаг экрана вырос (экономию батареи включили посреди игры: кадр был 16,7 мс,
   * стал 33; мир узнал это пустыми кадрами в покое, С12). Все приговоры
   * «телефон слабый» выносились по прежнему, слишком строгому пределу: кадры по
   * 33 мс считались долгими, хотя страница успевала за экраном. Отменяем их все,
   * и навсегдашний тоже. Слабый телефон узнается заново, уже по верному пределу.
   */
  world.on("stepup", () => {
    recent.length = 0;
    since = 0;
    verdicts = 0;
    if (!rung && !slowPhone) return;
    rung = 0;
    slowPhone = false;
    size();
  });

  function size() {
    const w = root.offsetWidth;
    const h = root.offsetHeight;
    const full = Math.min(capDpr, globalThis.devicePixelRatio || 1);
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
    const got = mats.get(b);
    if (got) return got;
    const M = matNow(b);
    mats.set(b, M);
    return M;
  }

  /** Положения тел за этот кадр (тело движется между кадрами, внутри кадра — нет). */
  /** @type {Map<Body, Mat>} */
  const mats = new Map();

  /** @param {Body} b @returns {Mat} */
  function matNow(b) {
    return placeOf(b);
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
      rr = v.endsWith("%")
        ? (parseFloat(v) / 100) * Math.min(r.w, r.h)
        : parseFloat(v) || 0;
    }
    rr = Math.min(rr, r.w / 2, r.h / 2);
    radii.set(b, { w: r.w, h: r.h, r: rr });
    return rr;
  }

  /** Снимки тел: новый, только если тело поменяло размер или надписи. */
  /** @type {WeakMap<Body, {key: string, snap: import('./gl/snap.js').Snap|null}>} */
  let snaps = new WeakMap();
  /**
   * Самое большее точек в снимке: большая панель снимается грубее (в щелях
   * между карточками только её фон и рамка), карточка — в полной чёткости.
   */
  const SNAP_PX = 250000;

  /**
   * Ключ снимка: размер, чёткость, надписи. Тот же ключ — та же картинка.
   * @param {Body} b @returns {{key: string, scale: number}|null}
   */
  function snapKey(b) {
    const el = /** @type {HTMLElement|null} */ (b.el);
    if (!el || b.rect.w < 2 || b.rect.h < 2) return null;
    const full = Math.min(capDpr, globalThis.devicePixelRatio || 1);
    const scale = Math.max(
      1,
      Math.min(full, Math.sqrt(SNAP_PX / (b.rect.w * b.rect.h))),
    );
    return {
      key: `${b.rect.w}x${b.rect.h}@${scale.toFixed(2)}|${el.className}|${el.textContent}`,
      scale,
    };
  }

  /**
   * Сколько снимков тел снято с загрузки страницы: hot — в миг удара (рисунок
   * попросил, а готового не было), calm — заранее, в покое. Для измерителя:
   * снимок в миг удара это работа страницы в кадре контакта.
   */
  const snapCount = { hot: 0, calm: 0 };
  let presnapNow = false;

  /** @param {Body} b */
  function snap(b) {
    const k = snapKey(b);
    if (!k) return null;
    const got = snaps.get(b);
    if (got && got.key === k.key) return got.snap;
    if (presnapNow) snapCount.calm++;
    else snapCount.hot++;
    const els = new Set(world.bodies.map((q) => q.el));
    const s = snapBody(b, k.scale, (e) => els.has(e));
    snaps.set(b, { key: k.key, snap: s });
    return s;
  }

  /**
   * Снимки заранее (PERF.md, «Начало удара»): тело снимается в покое, а не в
   * миг удара, и картинка сразу заливается в видеокарту. Снимок тот же, что
   * снял бы удар (тот же ключ и та же snapBody), только раньше. Снимаем, лишь
   * когда всё стоит: мир спит, рисунков нет, у тела не идёт ни одна
   * CSS-анимация (иначе в снимок попал бы её промежуточный цвет).
   * Одно тело за раз. Возвращает true, если все тела уже сняты.
   */
  function presnapOne() {
    if (items.length || world.awake) return false;
    for (const b of world.bodies) {
      const k = snapKey(b);
      if (!k) continue;
      const got = snaps.get(b);
      if (got && got.key === k.key) continue;
      const el = /** @type {HTMLElement} */ (b.el);
      if (el.getAnimations && el.getAnimations({ subtree: true }).length)
        return false;
      presnapNow = true;
      let s = null;
      try {
        s = snap(b);
      } finally {
        presnapNow = false;
      }
      if (s && glx && glx.preload) glx.preload(s.canvas);
      return false;
    }
    return true;
  }

  /** Снимки догоняют перемены (надписи, размер) сами, в свободное время страницы. */
  let presnapLoop = false;
  let destroyed = false;
  function presnapIdle() {
    if (presnapLoop) return;
    presnapLoop = true;
    const later = (/** @type {() => void} */ fn) =>
      "requestIdleCallback" in globalThis
        ? requestIdleCallback(fn, { timeout: 1000 })
        : setTimeout(fn, 200);
    const tick = () => {
      if (destroyed) return;
      const done = presnapOne();
      if (done) setTimeout(() => later(tick), 400);
      else later(tick);
    };
    later(tick);
  }

  /** @type {Env} */
  const env = {
    dt: 0,
    still: world.still,
    low: false,
    world,
    mat,
    radius,
    gl: false,
    snap,
  };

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
      gl: !!(glx && !glx.lost && P.gl),
      // простой ли рисунок, решается при рождении и до конца жизни не меняется:
      // одобренный вид не тускнеет посреди удара от пары долгих кадров
      low: slowPhone,
      stay: !!it.stay,
    };
    if (item.stay) item.life = Infinity;
    env.still = world.still;
    env.low = item.low;
    env.gl = item.gl;
    if (world.time - graceAt > GRACE_GAP) {
      graceAt = world.time;
      grace = GRACE;
    }
    if (P.init) P.init(item, env);
    if (item.gl && P.glInit) P.glInit(item, env);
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

  /** Холст уже прожил этот кадр сам (знакам в обработчике кадра второй раз не жить). */
  let steppedNow = false;

  /** @param {number} ms */
  function step(ms) {
    steppedNow = true;
    if (grace > 0) grace--;
    else if (rung < LADDER.length && shown && ++since > WARM) {
      recent.push(ms > world.slowLimit ? 1 : 0);
      if (recent.length > WINDOW) recent.shift();
      if (recent.reduce((a, b) => a + b, 0) >= SLOW_OF) {
        rung++;
        slowPhone = true;
        verdicts++;
        recent.length = 0;
        since = 0;
        size();
      }
    }
    env.dt = ms + skipped;
    env.still = world.still;
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.t += ms;
      // рисунок с физикой (частицы и снаряды, motes.js): живёт каждый кадр, даже
      // когда слабый телефон рисует раз в три кадра; перерисовка того же кадра
      // (pixels({still: true})) сюда не заходит и время не двигает
      if (it.t >= 0) PAINT[it.paint].tick?.(it, env, ms);
      if (it.t >= it.life) {
        items.splice(i, 1);
        it.end?.(it);
      }
    }
    // слабый телефон: холст обновляется раз в три кадра (тела движутся каждый
    // кадр); прорисовка светящихся покрытий — самое дорогое в кадре
    if (rung === LADDER.length && items.length && shown && ++skipN < SKIP)
      skipped += ms;
    else {
      skipped = 0;
      skipN = 0;
      draw();
    }
    // остались только неподвижные знаки (B5): кадров больше не просим,
    // картинка лежит на холсте, пока мир спит
    if (!items.some(live)) {
      active = false;
      return false;
    }
    return true;
  }

  /** Рисунку нужны кадры: обычный — всегда, неподвижный знак — пока сам занят. @param {Item} it */
  function live(it) {
    return !it.stay || !!PAINT[it.paint].busy?.(it);
  }

  /**
   * Мир не спит по своим причинам (удар, палец), а холст отдыхает: лежат только
   * неподвижные знаки. Тела под ними двигаются — знаки едут с ними, поэтому
   * в каждом таком кадре они живут и перерисовываются. Знак занят (нить
   * качнулась) — холст снова просит кадры сам.
   */
  world.on("frame", (/** @type {number} */ dt) => {
    const ran = steppedNow;
    steppedNow = false;
    if (ran || active || destroyed || !items.length) return;
    const ms = dt * world.timeScale;
    env.dt = ms;
    env.still = world.still;
    for (const it of items) {
      it.t += ms;
      if (it.t >= 0) PAINT[it.paint].tick?.(it, env, ms);
    }
    draw();
    if (items.some(live)) {
      active = true;
      world.addActor(actor);
      // мир в этом кадре уже решил, спать ли: дело на следующий кадр не даст ему уснуть
      world.after(0, () => {});
    }
  });

  /**
   * Знак занят (нить натянулась, рвётся) или отпущен: холсту снова нужны кадры.
   * Отпустить знак: it.stay = false и it.life = it.t + сколько ещё жить.
   */
  function stir() {
    if (destroyed) return;
    if (!active) {
      active = true;
      world.addActor(actor);
    } else world.wake();
  }

  function draw() {
    mats.clear();
    clips.clear();
    if (!items.length) {
      if (shown) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, cv.width, cv.height);
        cv.style.visibility = "hidden";
        shown = false;
        since = 0;
      }
      forgive();
      hideGL();
      return;
    }
    size();
    // потерян контекст WebGL: всё, что было там, дальше рисует 2D
    if (glx && glx.lost) for (const it of items) it.gl = false;
    if (meterOn) {
      // кадр без рисунков WebGL до счёта не доходит: прошлое число не должно остаться
      if (glx) glx.meter.self = 0;
      const t0 = performance.now();
      drawGL();
      // без собственного счёта измерителя (площади треугольников): это не работа кадра
      drawSelf = glx ? glx.meter.self : 0;
      drawMs = Math.max(0, performance.now() - t0 - drawSelf);
    } else drawGL();
    const any2d = items.some((it) => !it.gl);
    if (!any2d) {
      if (cv.style.visibility !== "hidden") {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, cv.width, cv.height);
        cv.style.visibility = "hidden";
      }
      shown = true;
      return;
    }
    if (!shown || cv.style.visibility === "hidden") {
      cv.style.visibility = "";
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
        if (it.t < 0 || it.clip !== pass || it.gl) continue;
        const P = PAINT[it.paint];
        env.gl = false;
        env.low = it.low;
        ctx.save();
        if (it.body) {
          if (it.clip) clipBody(it.body);
          const M = mat(it.body);
          ctx.setTransform(
            M[0] * dpr,
            M[1] * dpr,
            M[2] * dpr,
            M[3] * dpr,
            M[4] * dpr,
            M[5] * dpr,
          );
        } else ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        P.draw(ctx, it, env);
        ctx.restore();
        it.after?.(it);
      }
    }
    ctx.restore();
  }

  function hideGL() {
    if (glx && shownGL) {
      glx.clear();
      glx.canvas.style.visibility = "hidden";
      shownGL = false;
    }
  }

  /** Рисунки WebGL: покрытия по телам, потом свободные. */
  function drawGL() {
    if (!glx || !items.some((it) => it.gl)) {
      hideGL();
      return;
    }
    if (!shownGL) {
      glx.canvas.style.visibility = "";
      shownGL = true;
    }
    glx.begin(W, H, dpr, frameR);
    env.gl = true;
    for (const pass of [true, false]) {
      for (const it of items) {
        if (it.t < 0 || it.clip !== pass || !it.gl) continue;
        const P = PAINT[it.paint];
        env.low = it.low;
        if (it.body) {
          const M = mat(it.body);
          glx.item(M, it.clip ? clipOf(it.body) : null, it.paint);
        } else glx.item(FREE, null, it.paint);
        /** @type {NonNullable<typeof P.gl>} */ (P.gl)(glx.pen, it, env);
        it.after?.(it);
      }
    }
    glx.end();
  }

  /**
   * Обрезка покрытия WebGL: тело в своих координатах и его дети (положение и
   * обратное положение). Одна на тело за кадр: у всех покрытий тела она общая,
   * поэтому движок отмечает детей в трафарете один раз, а не на каждое покрытие.
   * @param {Body} b
   * @returns {import('./gl/layer.js').Clip}
   */
  function clipOf(b) {
    const got = clips.get(b);
    if (got) return got;
    const kids = [];
    for (const c of world.bodies) {
      if (c.parent !== b) continue;
      const m = mat(c);
      kids.push({ inv: inv(m), m, rect: c.rect, r: radius(c) });
    }
    const clip = { rect: b.rect, r: radius(b), kids };
    clips.set(b, clip);
    return clip;
  }

  /** Обрезки тел за этот кадр (как положения: внутри кадра тело не движется). */
  /** @type {Map<Body, import('./gl/layer.js').Clip>} */
  const clips = new Map();

  /**
   * Что сейчас на холстах «над» (для проверок): точки RGBA без премультипликации,
   * WebGL поверх 2D. Перерисовывает кадр, чтобы прочитать WebGL в той же задаче.
   * Без настоящих кусков интерфейса (они — сама карточка), real: true — со всеми.
   * still: true — время рисунков при перерисовке стоит (частицы не улетают):
   * тот же кадр можно прочитать несколько раз и сравнить.
   * @param {{real?: boolean, still?: boolean}} [o]
   */
  function pixels(o = {}) {
    if (!items.length)
      return {
        w: cv.width,
        h: cv.height,
        data: new Uint8ClampedArray(cv.width * cv.height * 4),
      };
    const hide = !!glx && !o.real;
    if (glx) glx.hideReal = hide;
    /** @type {ReturnType<NonNullable<typeof glx>['read']>|null} */
    let g = null;
    const dt = env.dt;
    if (o.still) env.dt = 0;
    try {
      draw();
      g = glx && shownGL ? glx.read() : null;
      // на экране — снова со всеми кусками
      if (hide) {
        glx.hideReal = false;
        draw();
      }
    } finally {
      if (glx) glx.hideReal = false;
      env.dt = dt;
    }
    const w = cv.width;
    const h = cv.height;
    const two =
      cv.style.visibility === "hidden"
        ? null
        : ctx.getImageData(0, 0, w, h).data;
    const out = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < out.length; i += 4) {
      const ag = g && g.w === w && g.h === h ? g.data[i + 3] / 255 : 0;
      const a2 = two ? two[i + 3] / 255 : 0;
      const a = ag + a2 * (1 - ag);
      if (a <= 0) continue;
      for (let k = 0; k < 3; k++) {
        const cg = ag ? /** @type {any} */ (g).data[i + k] : 0;
        const c2 = a2 ? /** @type {Uint8ClampedArray} */ (two)[i + k] : 0;
        out[i + k] = (cg * ag + c2 * a2 * (1 - ag)) / a;
      }
      out[i + 3] = a * 255;
    }
    return { w, h, data: out };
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
    ctx.clip(path, "evenodd");
  }

  /** Убрать всё сразу (смена экрана). */
  function clear() {
    for (const it of items.splice(0)) it.end?.(it);
    draw();
  }

  function destroy() {
    destroyed = true;
    clear();
    cv.remove();
    glx?.canvas.remove();
  }

  /**
   * Дождаться, пока соберутся все материалы WebGL (для экрана загрузки: первый удар
   * не должен ждать сборки). Нет WebGL — сразу. Дольше limit мс — не ждём дальше.
   * draw — ещё и прогреть каждый материал настоящим рисованием и снять тела
   * заранее (gl/layer.js prime, presnapOne): первый удар без рывка. Дальше
   * снимки сами догоняют перемены надписей в свободное время страницы.
   * @param {(done: number, total: number) => void} [onProgress]
   * @param {number} [limit]
   * @param {{draw?: boolean}} [o]
   * @returns {Promise<void>}
   */
  function warmup(onProgress, limit = 20000, o = {}) {
    if (!glx) return Promise.resolve();
    const g = glx;
    const names = ["ink", "tex", "piece", ...Object.keys(GL_MATS)];
    const draw = !!o.draw;
    // с прогревом: сборка, потом рисование каждым материалом, потом снимки тел
    const total = draw ? names.length * 2 + world.bodies.length : names.length;
    const t0 = performance.now();
    let primed = 0;
    let snapped = 0;
    return new Promise((resolve) => {
      const tick = () => {
        let done = 0;
        let forced = false;
        for (const n of names) {
          // где сборка не параллельная, собираем по одному материалу за шаг: полоса успевает двигаться
          if (g.settled(n)) done++;
          else if (!forced) {
            forced = true;
            if (g.settled(n, true)) done++;
          }
        }
        const late = performance.now() - t0 > limit;
        if (draw && done >= names.length && !late) {
          if (primed < names.length) {
            // холст сразу в настоящем размере: первый удар не ждёт и его выделения
            if (!primed) {
              size();
              g.begin(W, H, dpr, frameR);
            }
            g.prime(names[primed++]);
            // дождаться, пока видеокарта и правда достроит материал (иначе она доделает
            // это позже, и первый удар всё равно подождёт); экран загрузки это и ждёт
            g.sync();
          } else if (snapped < world.bodies.length) {
            snapped = presnapOne() ? world.bodies.length : snapped + 1;
            g.sync();
          }
        }
        onProgress?.(Math.min(total, done + primed + snapped), total);
        const all =
          done >= names.length &&
          (!draw || (primed >= names.length && snapped >= world.bodies.length));
        if (all || late) {
          if (draw) presnapIdle();
          resolve();
        } else setTimeout(tick, draw && done >= names.length ? 0 : 16);
      };
      tick();
    });
  }

  /**
   * Измеритель (PERF.md): что стоит кадр на этом устройстве. Выключен, пока
   * не попросят (стенд ?perf=1, tools/perf.js); картинку не меняет.
   */
  const meter = {
    get on() {
      return meterOn;
    },
    set on(v) {
      meterOn = !!v;
      if (glx) glx.meter.on = meterOn;
    },
    /** Предел чёткости холста (для замера «тот же кадр в чёткости 3, 2, 1»). */
    get cap() {
      return capDpr;
    },
    set cap(v) {
      capDpr = v;
    },
    /** Что за видеокарта, как её называет браузер. */
    get gpu() {
      return glx ? glx.gpu : "";
    },
    /**
     * Выключатели ускорений движка (gl/layer.js, TUNE): scissor, kids, split,
     * cache, force, soft. Картинка от них не зависит; переключить — чтобы это
     * проверить и измерить, что каждое даёт на этом устройстве.
     */
    tune: TUNE,
    /** Видеокарта программная (её работу делает процессор): трафарет детей сам не включается. */
    get soft() {
      return glx ? glx.soft : false;
    },
    /**
     * Дождаться видеокарты: после этого время кадра включает и её работу.
     * И когда холст спрятан: иначе работа прошлых кадров (замер их нарисовал
     * десятки подряд, успокаивая сцену) доставалась первому кадру следующего
     * удара, и замер видел рывок, которого на деле нет.
     */
    sync() {
      if (glx) glx.sync();
    },
    /**
     * Забыть снимки тел: следующий удар снимет карточку заново, как первый
     * удар по ней. Так «Замер» узнаёт цену снимка в миг удара отдельно от
     * первого рисования материалом. Картинку не меняет.
     */
    forget() {
      snaps = new WeakMap();
    },
    /**
     * Снять все тела заранее, как это делает свободное время страницы (для
     * «Замера»: «первый удар по другой карточке», которую страница уже сняла).
     */
    /** Страница снимает тела заранее (прогрев был с рисованием): после forget() снимки вернутся сами. */
    get presnapping() {
      return presnapLoop;
    },
    /** Сколько снимков тел снято с загрузки страницы: hot — в миг удара, calm — заранее, в покое. */
    get snaps() {
      return { ...snapCount };
    },
    presnap() {
      let done = false;
      for (let i = 0; i <= world.bodies.length && !done; i++)
        done = presnapOne();
      // как в свободное время: видеокарта успела залить снимки до удара
      glx?.sync();
      return done;
    },
    /**
     * Счётчики прошлого нарисованного кадра: js — мс страницы на рисование
     * (без собственного счёта измерителя: он в self);
     * calls — вызовов рисования; verts — вершин; px — закрашено точек холста
     * (всего, по материалам mats и по рисункам tags); masks — сколько раз за
     * кадр отмечали в трафарете детей тела.
     */
    get last() {
      const m = glx ? glx.meter : null;
      return {
        items: items.length,
        dpr,
        w: glx ? glx.canvas.width : cv.width,
        h: glx ? glx.canvas.height : cv.height,
        js: drawMs,
        self: drawSelf,
        calls: m ? m.calls : 0,
        verts: m ? m.verts : 0,
        px: m ? m.px : 0,
        masks: m ? m.masks : 0,
        firsts: m ? m.firsts : 0,
        mats: m ? { ...m.mats } : {},
        tags: m ? { ...m.tags } : {},
      };
    },
    /**
     * Перерисовать текущий кадр и измерить: js — мс страницы на один кадр
     * (сбор фигур и отправка), frame — мс всего кадра вместе с работой
     * видеокарты, blank — цена пустого кадра, runs — каждый проход отдельно.
     * Время рисунков при этом стоит (частицы не улетают).
     * @param {{ms?: number, runs?: boolean, js?: number, budget?: number}} [o]
     */
    profile(o = {}) {
      if (!glx || !shownGL || !items.length) return null;
      const dt = env.dt;
      env.dt = 0;
      try {
        const n = o.js ?? 4;
        const t0 = performance.now();
        let self = 0;
        for (let i = 0; i < n; i++) {
          draw();
          self += drawSelf;
        }
        // время страницы без собственного счёта измерителя
        const js = Math.max(0, performance.now() - t0 - self) / n;
        return { js, ...glx.profile(o) };
      } finally {
        env.dt = dt;
      }
    },
    /**
     * Перерисовать текущий кадр один раз и дождаться видеокарты, мс. Для «Замера»:
     * первые кадры после паузы против тех же кадров подряд. Картинку не меняет.
     */
    once() {
      if (!glx || !shownGL || !items.length) return 0;
      return glx.once();
    },
  };

  return {
    canvas: cv,
    warmup,
    meter,
    /** Холст WebGL (или null, если рисует только 2D). */
    glCanvas: glx ? glx.canvas : null,
    /** Рисует ли WebGL сейчас. */
    get webgl() {
      return !!(glx && !glx.lost);
    },
    pixels,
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
    mat: matNow,
    /**
     * Свой материал эффекта (этап G): шейдер с телом vec4 shade(), как в GL_MATS.
     * Собирается сразу, параллельно; рисовать pen.mat(name, …). Нет WebGL — ничего.
     * @param {string} name @param {string} body @param {boolean} [real]
     */
    define(name, body, real = false) {
      if (!glx) return;
      glx.define(name, body, real);
      glx.warm(name);
    },
    radius,
    clear,
    destroy,
    stir,
    /** Снимок тела в картинку (кэш; без других тел внутри): настоящие куски интерфейса. */
    snapOf: snap,
    /** Перерисовать сейчас (знак поменялся, а мир спит). */
    redraw() {
      draw();
    },
    /** Что-то рисуется. */
    get busy() {
      return active;
    },
  };
}

/** Положение свободного рисунка: координаты сцены как есть. @type {Mat} */
const FREE = [1, 0, 0, 1, 0, 0];

/** Обратное положение. @param {Mat} M @returns {Mat} */
function inv(M) {
  const [a, b, c, d, e, f] = M;
  const det = a * d - b * c || 1e-9;
  return [
    d / det,
    -b / det,
    -c / det,
    a / det,
    (c * f - d * e) / det,
    (b * e - a * f) / det,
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
