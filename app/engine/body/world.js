// @ts-check
// Мир живой панели: тела, пружины, столкновения, сон.
//
// Законы (план 4.4):
//  1. Всё возвращается ровно на место. Вёрстка — истина, физика — только
//     отклонение от неё. Когда тело успокоилось, его сдвиг обнуляется
//     и transform снимается совсем.
//  2. Мир спит. Кадры идут, только пока что-то движется.
//  3. Эффект не меняет результат игры: мир ничего не знает о правилах.
//
// Мир не знает про DOM. Он считает числа, а «переходник» (adapter)
// пишет их в элементы. Поэтому мир проверяется в node без браузера.

import { KINDS, CH, NCH } from "./kinds.js";
import { seeded } from "./rand.js";

/** Шаг расчёта, мс. Мелкий шаг = устойчивые пружины на любом кадре. */
export const SUBSTEP = 1000 / 240;
/** Самый длинный кадр, который мир проживает (после сворачивания вкладки). */
const MAX_FRAME = 64;
/** Медленный кадр: дольше этого — заметный рывок (план 4.8). */
export const SLOW_FRAME = 20;
/** Насколько промежутки между кадрами могут расходиться (доля от большего), чтобы считаться ровным шагом экрана. */
const STEP_EVEN = 0.15;
/** Сколько последних промежутков смотрим, чтобы узнать шаг экрана. */
export const STEP_N = 8;
/** Сколько из STEP_N промежутков могут выпасть (опоздавший кадр и догоняющий за ним). */
const STEP_ODD = 2;

/**
 * Шаг экрана по последним промежуткам между кадрами: середина (медиана)
 * последних STEP_N промежутков, если они ровные: все, кроме двух, лежат не
 * дальше STEP_EVEN от середины. Иначе 0: шаг не узнан.
 *
 * Почему середина восьми, а не «повторился два кадра подряд» (так было до
 * С12): в Safari после опоздавшего кадра следующий приходит раньше срока
 * (опоздал на 28 мс, следующий через 5 мс: вместе два шага по 16,7), а
 * иногда идут два-три ровных коротких кадра подряд (21, 14, 14, 14, 16 во
 * втором замере с айфона Алексея). Правило двух кадров принимало 14 за шаг
 * экрана 16,7; восемь промежутков с таким разбросом ровными не считаются.
 *
 * @param {Float64Array} ring  кольцо промежутков (длина STEP_N)
 * @param {number} count       сколько промежутков в кольце записано подряд
 * @param {Float64Array} tmp   черновик той же длины (без мусора каждый кадр)
 * @param {number} [need]      сколько промежутков нужно (по умолчанию STEP_N)
 */
export function evenStep(ring, count, tmp, need = STEP_N) {
  const n = Math.min(count, STEP_N);
  if (n < need) return 0;
  // кольцо пишется по кругу: последние n промежутков — это n ячеек перед (count % STEP_N)
  // и сразу по возрастанию (вставками: их не больше восьми)
  for (let i = 0; i < n; i++) {
    const v = ring[(count - 1 - i) % STEP_N];
    let j = i;
    for (; j > 0 && tmp[j - 1] > v; j--) tmp[j] = tmp[j - 1];
    tmp[j] = v;
  }
  const mid = n % 2 ? tmp[(n - 1) / 2] : (tmp[n / 2 - 1] + tmp[n / 2]) / 2;
  if (!(mid > 4)) return 0;
  // ровные: все, кроме STEP_ODD, лежат возле середины. Опоздавший кадр и
  // догоняющий за ним — как раз два выпавших; больше — экран идёт неровно
  let off = 0;
  for (let i = 0; i < n; i++)
    if (Math.abs(tmp[i] - mid) > STEP_EVEN * mid) off++;
  return off <= (n >= STEP_N ? STEP_ODD : 0) ? mid : 0;
}

// Порог покоя по каналам: x, y (px), поворот, наклоны (градусы), проминание (доля).
const EPS_P = [0.05, 0.05, 0.02, 0.03, 0.03, 0.0004];
/** Место покоя по умолчанию: ноль по всем каналам. */
const ZERO = new Float64Array(6);
const EPS_V = [0.003, 0.003, 0.002, 0.003, 0.003, 0.00003];
/** Отскок от упора хода и от соседа (0 — вязко, 1 — как мячик). */
const BOUNCE = 0.35;
/** Отскок от рамы экрана: рама жёсткая, отдаёт больше. */
const WALL_BOUNCE = 0.5;

/** @typedef {{x: number, y: number, w: number, h: number}} Rect */
/** @typedef {{x: number, y: number}} Vec */

/**
 * @typedef {object} Body
 * @property {number} id
 * @property {string} kind
 * @property {string} name
 * @property {import('./kinds.js').Kind} k
 * @property {any} el            что угодно для переходника (в браузере — элемент)
 * @property {Body|null} parent  ближайшее тело-предок
 * @property {number} depth
 * @property {Rect} rect         место из вёрстки в координатах сцены (истина)
 * @property {Float64Array} p    сдвиг по каналам CH
 * @property {Float64Array} v    скорость по каналам, в единицах за мс
 * @property {boolean} moving
 * @property {boolean} collide
 * @property {boolean} wall
 * @property {number} w          угловая частота пружины, рад/мс
 * @property {number} c          2·затухание·w
 * @property {number} lever      половина диагонали, px (плечо для поворота)
 * @property {boolean} [_dirtyWrite]  только что встало на место: снять transform
 * @property {number} [persp]    глубина перспективы для наклона, px (ставит переходник)
 * @property {string} [_t]       последний записанный transform (переходник)
 * @property {{until: number, w: number, c: number}|null} [tn]  временная настройка пружины (tune)
 * @property {number} [lockUntil] до этого времени мира тело сковано (lock): стоит, где застало
 * @property {{w: number, c: number}|null} [bound] пружина, пока тело связано (bind, B5: «Опутан»)
 * @property {Float64Array|null} [rest] своё место покоя по каналам CH (pose, B5: «Сбит с ног»); нет — ноль
 */

/**
 * Толчок, который придёт к телу в момент at (волна идёт от точки удара).
 * @typedef {object} Impulse
 * @property {number} at
 * @property {Body} body
 * @property {number[]} dv       прибавка скорости по каналам
 * @property {ReachInfo} info
 */

/**
 * Что сообщается, когда волна дошла до тела (для следующих тредов:
 * покрытия, следы, общий ответ на вид урона).
 * @typedef {object} ReachInfo
 * @property {string} type       hit | push | quake | pull
 * @property {Vec} at            точка воздействия
 * @property {number} power      1…5
 * @property {string|null} kind  вид урона или null
 * @property {Vec|null} dir      направление, если есть
 * @property {boolean} direct    тело под самой точкой удара
 * @property {number} fall       доля силы, дошедшая до тела (0…1)
 * @property {string|null} [src] кто ударил ('dice' — кубик), null — палец или эффект
 * @property {number} [strike]   номер удара (один удар — один номер у всех тел, B3)
 */

/**
 * Поле: сила, которая действует, пока её держат (палец притягивает).
 * @typedef {object} Field
 * @property {number} x
 * @property {number} y
 * @property {number} power
 */

/**
 * Участник цикла мира (кубик, частицы в следующих тредах).
 * step(dt) возвращает true, пока ему нужны кадры.
 * @typedef {{step: (dt: number) => boolean}} Actor
 */

/**
 * @typedef {object} Adapter
 * @property {(b: Body) => void} write     записать сдвиг тела (или снять, если покой)
 * @property {() => void} [measure]        обновить rect у всех тел и раму
 */

/**
 * @typedef {object} FrameStats
 * @property {number} frames
 * @property {number} slow       кадров дольше SLOW_FRAME
 * @property {number} maxGap     самый долгий промежуток между кадрами, мс
 * @property {number} maxWork    самая долгая работа мира за кадр, мс
 * @property {number} ms         сколько мир не спал, мс
 */

export class World {
  /**
   * @param {object} opts
   * @param {import('./clock.js').Clock} opts.clock
   * @param {Adapter} [opts.adapter]
   * @param {number} [opts.seed]
   * @param {boolean} [opts.still]   без движения (prefers-reduced-motion)
   * @param {boolean} [opts.stepProbe]  мерить шаг экрана пустыми кадрами (по умолчанию: на настоящих часах)
   */
  constructor(opts) {
    this.clock = opts.clock;
    /** @type {Adapter} */
    this.adapter = opts.adapter ?? { write() {} };
    this.rand = seeded(opts.seed ?? 1);
    /** Без движения: волны считаются и сообщаются, но тела стоят. */
    this.still = !!opts.still;
    /** Замедление для разглядывания: 0.25 = вчетверо медленнее. */
    this.timeScale = 1;
    /** Время мира, мс (идёт только пока мир не спит). */
    this.time = 0;
    /** @type {Body[]} */
    this.bodies = [];
    /** @type {Rect} рама: край экрана в координатах сцены */
    this.frame = { x: 0, y: 0, w: 0, h: 0 };
    /** @type {Impulse[]} */
    this.pending = [];
    /** @type {Set<Field>} */
    this.fields = new Set();
    /** @type {Set<Actor>} */
    this.actors = new Set();
    /** Отложенные дела во времени мира (after): идут по виртуальным часам и замедлению. @type {{at: number, fn: () => void}[]} */
    this.jobs = [];
    this.awake = false;
    /** Нужно заново измерить вёрстку (размер экрана поменялся). */
    this.dirty = true;
    /** Качество: 'low', если кадры долгие (следующие треды упрощают частицы). */
    this.quality = "high";
    /**
     * Шаг экрана: промежуток между кадрами, когда страница успевает (60 Гц —
     * 16,7 мс; iPhone в режиме энергосбережения — 33 мс). Долгим считается
     * кадр заметно длиннее этого шага, а не просто длиннее 20 мс: иначе
     * телефон, который сам рисует 30 кадров в секунду, сочтён слабым.
     *
     * Шаг — середина последних восьми ровных промежутков (evenStep). Узнаётся
     * двумя путями:
     *  - пустыми кадрами в покое (проба: при запуске и после удара, в котором
     *    были долгие кадры). В покое и слабый телефон успевает за экраном,
     *    поэтому проба ставит шаг в любую сторону: так узнаётся, что посреди
     *    игры включили экономию батареи и экран стал вдвое медленнее (С12);
     *  - кадрами с работой — только вниз: по ним нельзя отличить «экран стал
     *    медленнее» от «телефон не успевает», ровные 33 мс бывают у обоих.
     *
     * Раньше (до 2026-12-05) шаг только уменьшался, и экономия батареи,
     * включённая посреди игры, делала хороший телефон «слабым»: предел
     * оставался 24 мс, каждый кадр по 33 мс был долгим, эффекты грубели.
     */
    this.frameStep = Infinity;
    /** Шаг экрана подтверждён пустыми кадрами в покое. */
    this.stepSure = false;
    /** Мерить шаг пустыми кадрами (на виртуальных часах проверок — только если попросили). */
    this.stepProbe = opts.stepProbe ?? !this.clock.virtual;
    /** Кольцо последних промежутков между кадрами мира (для шага экрана) и сколько записано подряд (0 — после сна). */
    this._gaps = new Float64Array(STEP_N);
    this._gapN = 0;
    this._gapTmp = new Float64Array(STEP_N);
    /** Сколько долгих кадров было с тех пор, как мир проснулся: есть ли смысл в пробе после сна. */
    this._longs = 0;
    /**
     * Кадры с работой шли ровно, но заметно реже шага экрана (Safari в
     * энергосбережении: шаг записан 33 мс, а экран перешёл на 42, запас до
     * предела всего 6 мс; замер Алексея 2026-12-05). Долгих кадров ещё нет, но
     * экран, похоже, стал медленнее: после сна стоит его перемерить.
     */
    this._drift = false;
    /** Идёт проба шага экрана: мир ещё не спит, но ничего не делает. */
    this._probing = false;
    /** @type {FrameStats} */
    this.stats = newStats();
    /** @type {Map<string, Set<Function>>} */
    this._on = new Map();
    /** @type {[Body, Body][]} */
    this._pairs = [];
    this._pairsDirty = true;
    this._nextId = 1;
    this._raf = 0;
    this._last = 0;
    this._wokeAt = 0;
    this._prevTick = -1;
    this._ema = 16;
    this._tick = this._tick.bind(this);
    if (this.stepProbe) this._probe(12, true);
  }

  /**
   * Узнать шаг экрана при запуске: несколько пустых кадров (ничего не
   * рисуется и не двигается). Без этого телефон, слабый с первого удара,
   * принял бы свои долгие кадры за шаг экрана. Страница в это время ещё
   * грузится, кадры идут неровно: шагом становится середина первых восьми
   * ровных промежутков подряд, какие найдутся. Мир не будится.
   * @param {number} n  сколько кадров смотреть
   * @param {boolean} [boot]
   */
  _probe(n, boot) {
    const ring = new Float64Array(STEP_N);
    const tmp = new Float64Array(STEP_N);
    let count = 0;
    let last = -1;
    const tick = (/** @type {number} */ t) => {
      if (last >= 0) {
        ring[count % STEP_N] = t - last;
        count++;
        const m = evenStep(ring, count, tmp);
        // мир проснулся посреди пробы — кадры уже не пустые, пробу бросаем
        if (m && !(boot && this.awake)) {
          this._setStep(m, true);
          return;
        }
      }
      last = t;
      if (--n > 0) this.clock.frame(tick);
    };
    this.clock.frame(tick);
  }

  /**
   * Проба шага экрана после удара (С12): мир уже всё сделал, но перед сном
   * ещё STEP_N + 1 пустых кадров. Мир в это время считается не спящим
   * (`awake`), чтобы проверки покоя и снимки заранее ждали конца пробы, а
   * любое новое дело (wake) бросает пробу без следа. Длится 150 мс при 60 Гц
   * и 300 мс при 30 Гц, и только после удара с долгими кадрами, или где кадры
   * шли ровно, но реже шага (_drift), или пока шаг не подтверждён в покое:
   * закон «в покое ничего не тикает» не нарушен.
   */
  _idleProbe() {
    this._probing = true;
    const ring = this._gaps;
    let count = 0;
    let last = -1;
    const tick = (/** @type {number} */ t) => {
      if (!this._probing) return;
      if (last >= 0) {
        ring[count % STEP_N] = t - last;
        count++;
      }
      last = t;
      if (count < STEP_N) {
        this._raf = this.clock.frame(tick);
        return;
      }
      const m = evenStep(ring, count, this._gapTmp);
      if (m) this._setStep(m, true);
      this._sleep();
    };
    this._raf = this.clock.frame(tick);
  }

  /**
   * Новый шаг экрана. Если от этого предел долгого кадра вырос (экран стал
   * медленнее: экономия батареи), всё, что раньше насчитали «долгим» при
   * прежнем шаге, было ошибкой: событие 'stepup' (оверлей отменяет приговоры
   * «телефон слабый»).
   * @param {number} m
   * @param {boolean} sure  узнан пустыми кадрами в покое
   */
  _setStep(m, sure) {
    const was = this.slowLimit;
    this.frameStep = m;
    if (sure) this.stepSure = true;
    if (this.slowLimit > was + 0.5) this.emit("stepup", this.frameStep);
  }

  // ───────────── тела ─────────────

  /**
   * Добавить тело.
   * @param {string} kind  вид из KINDS
   * @param {object} [o]
   * @param {Rect} [o.rect]
   * @param {any} [o.el]
   * @param {Body|null} [o.parent]
   * @param {string} [o.name]
   * @param {boolean} [o.collide]
   * @param {boolean} [o.wall]
   * @returns {Body}
   */
  add(kind, o = {}) {
    const k = KINDS[kind];
    if (!k) throw new Error(`Нет такого вида тела: ${kind}`);
    const w = (2 * Math.PI * k.f) / 1000;
    /** @type {Body} */
    const b = {
      id: this._nextId++,
      kind,
      name: o.name ?? `${kind}${this._nextId - 1}`,
      k,
      el: o.el ?? null,
      parent: o.parent ?? null,
      depth: o.parent ? o.parent.depth + 1 : 0,
      rect: o.rect ?? { x: 0, y: 0, w: 0, h: 0 },
      p: new Float64Array(NCH),
      v: new Float64Array(NCH),
      moving: false,
      collide: o.collide ?? k.collide,
      wall: o.wall ?? k.wall,
      w,
      c: 2 * k.z * w,
      lever: 1,
    };
    b.lever = Math.max(1, Math.hypot(b.rect.w, b.rect.h) / 2);
    this.bodies.push(b);
    this._pairsDirty = true;
    return b;
  }

  /** @param {Body} b */
  remove(b) {
    const i = this.bodies.indexOf(b);
    if (i < 0) return;
    this.bodies.splice(i, 1);
    this.pending = this.pending.filter((q) => q.body !== b);
    this._pairsDirty = true;
  }

  /**
   * Новое место тела из вёрстки.
   * @param {Body} b
   * @param {Rect} r
   */
  setRect(b, r) {
    b.rect = r;
    b.lever = Math.max(1, Math.hypot(r.w, r.h) / 2);
    this._pairsDirty = true;
  }

  /** Перед расчётом удара: место тел должно быть свежим. */
  prepare() {
    if (this.dirty && this.adapter.measure) {
      this.adapter.measure();
      this._pairsDirty = true;
    }
    this.dirty = false;
  }

  /**
   * Самое глубокое тело под точкой (или null).
   * @param {number} x
   * @param {number} y
   */
  bodyAt(x, y) {
    /** @type {Body|null} */
    let best = null;
    for (const b of this.bodies) {
      if (b.k.fixed || !inside(b.rect, x, y)) continue;
      if (!best || b.depth > best.depth) best = b;
    }
    return best;
  }

  /**
   * Полный сдвиг тела на экране: свой плюс всех предков.
   * @param {Body} b
   * @returns {Vec}
   */
  offset(b) {
    let x = 0;
    let y = 0;
    /** @type {Body|null} */
    let q = b;
    while (q) {
      x += q.p[CH.X];
      y += q.p[CH.Y];
      q = q.parent;
    }
    return { x, y };
  }

  // ───────────── воздействия ─────────────

  /**
   * Запланировать толчок телу.
   * @param {Body} body
   * @param {number} delay   через сколько мс (время мира) он придёт
   * @param {number[]} dv    прибавка скорости по каналам CH
   * @param {ReachInfo} info
   */
  schedule(body, delay, dv, info) {
    if (body.k.fixed) return;
    const q = {
      at: this.time + Math.max(0, delay),
      body,
      dv: this.still ? [0, 0, 0, 0, 0, 0] : dv,
      info,
    };
    // держим очередь по времени прихода
    let i = this.pending.length;
    while (i > 0 && this.pending[i - 1].at > q.at) i--;
    this.pending.splice(i, 0, q);
    this.wake();
  }

  /** @param {Field} f */
  addField(f) {
    this.fields.add(f);
    this.wake();
  }

  /** @param {Field} f */
  removeField(f) {
    this.fields.delete(f);
    for (const b of this.bodies) if (!b.k.fixed) b.moving = true;
    this.wake();
  }

  /** @param {Actor} a */
  addActor(a) {
    this.actors.add(a);
    this.wake();
  }

  /** @param {Actor} a */
  removeActor(a) {
    this.actors.delete(a);
  }

  /**
   * Сделать что-то через delay мс времени мира (замедление и виртуальные
   * часы учитываются). Пока дело ждёт, мир не спит.
   * @param {number} delay
   * @param {() => void} fn
   */
  after(delay, fn) {
    const job = { at: this.time + Math.max(0, delay), fn };
    let i = this.jobs.length;
    while (i > 0 && this.jobs[i - 1].at > job.at) i--;
    this.jobs.splice(i, 0, job);
    this.wake();
  }

  /**
   * Временно перенастроить пружину тела: f — во сколько раз частота,
   * z — во сколько раз затухание. Звук: z < 1 (тело звенит), кислота: f < 1
   * (тело вязкое). Через ms мс пружина прежняя.
   * @param {Body} b
   * @param {{f?: number, z?: number, ms: number}} o
   */
  tune(b, o) {
    if (b.k.fixed || this.still) return;
    const w = b.w * (o.f ?? 1);
    const z = Math.min(1.2, b.k.z * (o.z ?? 1));
    b.tn = { until: this.time + o.ms, w, c: 2 * z * w };
    b.moving = true;
    this.wake();
  }

  /**
   * Сковать тело: стоит, где застало, ms мс (холод). Потом пружина
   * возвращает его на место.
   * @param {Body} b
   * @param {number} ms
   */
  lock(b, ms) {
    if (b.k.fixed || this.still) return;
    b.lockUntil = Math.max(b.lockUntil ?? 0, this.time + ms);
    b.moving = true;
    this.wake();
  }

  /**
   * Связать тело (B5, «Опутан»): пока связано, пружина жёстче и вязче —
   * удар едва сдвигает его, и оно сразу встаёт на место. null — отпустить.
   * f — во сколько раз частота, z — во сколько раз затухание.
   * @param {Body} b
   * @param {{f: number, z: number}|null} o
   */
  bind(b, o) {
    if (b.k.fixed) return;
    if (!o) b.bound = null;
    else {
      const w = b.w * o.f;
      const z = Math.min(1.6, b.k.z * o.z);
      b.bound = { w, c: 2 * z * w };
    }
  }

  /**
   * Своё место покоя тела (B5, знаки состояний: «Сбит с ног» — панель лежит
   * под наклоном). Пружина ведёт тело к нему и держит там; в покое тело
   * стоит в нём неподвижно (transform остаётся, кадров нет). null — снова
   * вёрстка. Каналы: x, y (px), r (градусы), tx, ty (градусы), s (доля).
   * Без движения (still) тело встаёт туда сразу.
   * @param {Body} b
   * @param {{x?: number, y?: number, r?: number, tx?: number, ty?: number, s?: number}|null} pose
   */
  pose(b, pose) {
    if (b.k.fixed) return;
    if (!pose) b.rest = null;
    else {
      const r = new Float64Array(NCH);
      r[CH.X] = pose.x ?? 0;
      r[CH.Y] = pose.y ?? 0;
      r[CH.R] = pose.r ?? 0;
      r[CH.TX] = pose.tx ?? 0;
      r[CH.TY] = pose.ty ?? 0;
      r[CH.S] = pose.s ?? 0;
      b.rest = r;
    }
    if (this.still) {
      b.p.set(b.rest ?? ZERO);
      b.v.fill(0);
      b._dirtyWrite = true;
      b.moving = false;
      this.adapter.write(b);
      return;
    }
    b.moving = true;
    this.wake();
  }

  // ───────────── события ─────────────

  /**
   * Подписка: 'wake', 'sleep' (stats), 'reach' (body, info), 'frame' (dt).
   * @param {string} name
   * @param {Function} fn
   * @returns {() => void} отписка
   */
  on(name, fn) {
    let s = this._on.get(name);
    if (!s) this._on.set(name, (s = new Set()));
    s.add(fn);
    return () => s?.delete(fn);
  }

  /**
   * @param {string} name
   * @param {...any} args
   */
  emit(name, ...args) {
    const s = this._on.get(name);
    if (s) for (const fn of s) fn(...args);
  }

  // ───────────── цикл ─────────────

  /** Какой промежуток между кадрами уже долгий (мс): больше 20 и в полтора шага экрана. */
  get slowLimit() {
    return Math.max(
      SLOW_FRAME,
      Number.isFinite(this.frameStep) ? this.frameStep * 1.45 : 0,
    );
  }

  /** Разбудить мир: попросить кадр. */
  wake() {
    // новое дело посреди пробы шага экрана: проба брошена, удар — с чистого листа
    if (this._probing) this._sleep();
    if (this.awake) return;
    this.awake = true;
    this._last = this.clock.now();
    this._wokeAt = this._last;
    this._prevTick = -1;
    this._gapN = 0;
    this._longs = 0;
    this._drift = false;
    this.stats = newStats();
    this._raf = this.clock.frame(this._tick);
    this.emit("wake");
  }

  /** @param {number} t */
  _tick(t) {
    const t0 = this.clock.virtual ? 0 : performance.now();
    const raw = t - this._last;
    const dt = Math.min(MAX_FRAME, Math.max(0, raw));
    this._last = t;

    this.step(dt * this.timeScale);
    let actorsBusy = false;
    for (const a of this.actors) {
      if (a.step(dt * this.timeScale)) actorsBusy = true;
      else this.actors.delete(a);
    }
    this.emit("frame", dt);
    this._write();

    // учёт кадров: промежуток между кадрами и своя работа
    const s = this.stats;
    s.frames++;
    if (this._prevTick >= 0) {
      const gap = t - this._prevTick;
      if (gap > SLOW_FRAME) s.slow++;
      if (gap > s.maxGap) s.maxGap = gap;
      if (gap > this.slowLimit) this._longs++;
      this._gaps[this._gapN % STEP_N] = gap;
      this._gapN++;
      // кадры с работой опускают шаг, но не поднимают (поднимает только проба
      // в покое). Пока шаг не узнан вовсе, хватает двух ровных промежутков.
      const m = evenStep(
        this._gaps,
        this._gapN,
        this._gapTmp,
        Number.isFinite(this.frameStep) ? STEP_N : 2,
      );
      if (m && m < this.frameStep) this._setStep(m, false);
      else if (m > this.frameStep * (1 + STEP_EVEN)) this._drift = true;
      this._ema = this._ema * 0.85 + gap * 0.15;
      this.quality = this._ema > this.slowLimit ? "low" : "high";
    }
    this._prevTick = t;
    if (!this.clock.virtual)
      s.maxWork = Math.max(s.maxWork, performance.now() - t0);

    const busy =
      actorsBusy ||
      this.pending.length > 0 ||
      this.jobs.length > 0 ||
      this.fields.size > 0 ||
      this.bodies.some((b) => b.moving);
    if (busy) {
      this._raf = this.clock.frame(this._tick);
    } else {
      s.ms = t - this._wokeAt;
      this._raf = 0;
      if (this.stepProbe && (this._longs > 0 || this._drift || !this.stepSure))
        this._idleProbe();
      else this._sleep();
    }
  }

  /** Уснуть: кадров больше не просим. */
  _sleep() {
    if (this._probing) {
      this._probing = false;
      if (this._raf) this.clock.cancel(this._raf);
    }
    this._raf = 0;
    this.awake = false;
    this.emit("sleep", this.stats);
  }

  /** Записать сдвиги в элементы (только тех, кто двигался). */
  _write() {
    for (const b of this.bodies) {
      if (b.moving || b._dirtyWrite) {
        this.adapter.write(b);
        b._dirtyWrite = false;
      }
    }
  }

  /**
   * Прожить dt мс времени мира (без рисования).
   * @param {number} dt
   */
  step(dt) {
    const end = this.time + dt;
    while (this.time < end - 1e-9) {
      const h = Math.min(SUBSTEP, end - this.time);
      this._runJobs(this.time + h);
      this._applyDue(this.time + h);
      this._integrate(h);
      this._contacts();
      this._walls();
      this._limits();
      this.time += h;
    }
    this._settle();
  }

  /** @param {number} until */
  _runJobs(until) {
    while (this.jobs.length && this.jobs[0].at <= until) {
      const job = /** @type {{at: number, fn: () => void}} */ (
        this.jobs.shift()
      );
      job.fn();
    }
  }

  /** @param {number} until */
  _applyDue(until) {
    let n = 0;
    while (n < this.pending.length && this.pending[n].at <= until) n++;
    if (!n) return;
    const due = this.pending.splice(0, n);
    for (const q of due) {
      const b = q.body;
      for (let i = 0; i < NCH; i++) b.v[i] += q.dv[i];
      b.moving = true;
      this.emit("reach", b, q.info);
    }
  }

  /** @param {number} h */
  _integrate(h) {
    const fields = this.fields.size ? [...this.fields] : null;
    for (const b of this.bodies) {
      if (!b.moving && !fields) continue;
      if (b.k.fixed) continue;
      const { p, v, w, c } = b;
      const w2 = w * w;
      let ax = 0;
      let ay = 0;
      let atx = 0;
      let aty = 0;
      if (fields && !this.still) {
        for (const f of fields) {
          const a = fieldPull(b, f);
          ax += a.x;
          ay += a.y;
          atx += a.tx;
          aty += a.ty;
        }
        if (ax || ay || atx || aty) b.moving = true;
      }
      if (!b.moving) continue;
      if (b.lockUntil !== undefined && b.lockUntil > this.time) {
        // сковано: стоит, где застало
        v.fill(0);
        continue;
      }
      let ww2 = w2;
      let cc = c;
      if (b.bound) {
        ww2 = b.bound.w * b.bound.w;
        cc = b.bound.c;
      }
      if (b.tn) {
        if (b.tn.until > this.time) {
          ww2 = b.tn.w * b.tn.w;
          cc = b.tn.c;
        } else b.tn = null;
      }
      // пружина с затуханием, полунеявный Эйлер (устойчив на мелком шаге)
      const rest = b.rest;
      for (let i = 0; i < NCH; i++) {
        let a = -ww2 * (rest ? p[i] - rest[i] : p[i]) - cc * v[i];
        if (i === CH.X) a += ax;
        else if (i === CH.Y) a += ay;
        else if (i === CH.TX) a += atx;
        else if (i === CH.TY) a += aty;
        v[i] += a * h;
        p[i] += v[i] * h;
      }
    }
  }

  /** Соседи по родителю не проходят друг сквозь друга: удар передаётся. */
  _contacts() {
    if (this._pairsDirty) this._buildPairs();
    for (const [a, b] of this._pairs) {
      if (!a.moving && !b.moving) continue;
      const ax = a.rect.x + a.p[CH.X];
      const ay = a.rect.y + a.p[CH.Y];
      const bx = b.rect.x + b.p[CH.X];
      const by = b.rect.y + b.p[CH.Y];
      const ox = Math.min(ax + a.rect.w, bx + b.rect.w) - Math.max(ax, bx);
      const oy = Math.min(ay + a.rect.h, by + b.rect.h) - Math.max(ay, by);
      if (ox <= 0 || oy <= 0) continue;
      const ia = 1 / a.k.m;
      const ib = 1 / b.k.m;
      const sum = ia + ib;
      // выталкиваем по оси, где перекрытие меньше
      let nx = 0;
      let ny = 0;
      let depth;
      if (ox < oy) {
        nx = ax + a.rect.w / 2 < bx + b.rect.w / 2 ? 1 : -1;
        depth = ox;
      } else {
        ny = ay + a.rect.h / 2 < by + b.rect.h / 2 ? 1 : -1;
        depth = oy;
      }
      a.p[CH.X] -= nx * depth * (ia / sum);
      a.p[CH.Y] -= ny * depth * (ia / sum);
      b.p[CH.X] += nx * depth * (ib / sum);
      b.p[CH.Y] += ny * depth * (ib / sum);
      const rel = (b.v[CH.X] - a.v[CH.X]) * nx + (b.v[CH.Y] - a.v[CH.Y]) * ny;
      if (rel < 0) {
        const j = (-(1 + BOUNCE) * rel) / sum;
        a.v[CH.X] -= j * ia * nx;
        a.v[CH.Y] -= j * ia * ny;
        b.v[CH.X] += j * ib * nx;
        b.v[CH.Y] += j * ib * ny;
        // удар сбоку чуть разворачивает тело
        const spin = j * 0.6 * (nx ? 1 : -1);
        a.v[CH.R] -= spin * ia * 0.08;
        b.v[CH.R] += spin * ib * 0.08;
      }
      a.moving = true;
      b.moving = true;
    }
  }

  _buildPairs() {
    this._pairs = [];
    const bs = this.bodies.filter((b) => b.collide && !b.k.fixed);
    for (let i = 0; i < bs.length; i++) {
      for (let j = i + 1; j < bs.length; j++) {
        const a = bs[i];
        const b = bs[j];
        if (a.parent !== b.parent) continue;
        const gap = rectGap(a.rect, b.rect);
        // в покое не должны перекрываться; и не слишком далеко друг от друга
        if (gap < 0.5 || gap > a.k.move + b.k.move) continue;
        this._pairs.push([a, b]);
      }
    }
    this._pairsDirty = false;
  }

  /** Рама — стена: тело не выходит за край экрана, а отскакивает. */
  _walls() {
    const F = this.frame;
    if (!F.w || !F.h) return;
    for (const b of this.bodies) {
      if (!b.moving || !b.wall) continue;
      const o = this.offset(b);
      const r = b.rect;
      // стенки, внутри которых тело стоит в покое
      if (r.x >= F.x && r.x + o.x < F.x)
        bounceWall(b, CH.X, F.x - (r.x + o.x), 1);
      const right = F.x + F.w;
      if (r.x + r.w <= right && r.x + r.w + o.x > right)
        bounceWall(b, CH.X, right - (r.x + r.w + o.x), -1);
      if (r.y >= F.y && r.y + o.y < F.y)
        bounceWall(b, CH.Y, F.y - (r.y + o.y), 1);
      const bottom = F.y + F.h;
      if (r.y + r.h <= bottom && r.y + r.h + o.y > bottom)
        bounceWall(b, CH.Y, bottom - (r.y + r.h + o.y), -1);
    }
  }

  /** Упоры хода: дальше тело не идёт, бьётся и отскакивает. */
  _limits() {
    for (const b of this.bodies) {
      if (!b.moving) continue;
      const { p, v, k } = b;
      // упоры считаются от места покоя: у лежащей панели («Сбит с ног») свой ход вокруг него
      const rs = b.rest ?? ZERO;
      const ox = p[CH.X] - rs[CH.X];
      const oy = p[CH.Y] - rs[CH.Y];
      const r = Math.hypot(ox, oy);
      if (r > k.move) {
        const nx = ox / r;
        const ny = oy / r;
        p[CH.X] = rs[CH.X] + nx * k.move;
        p[CH.Y] = rs[CH.Y] + ny * k.move;
        const vn = v[CH.X] * nx + v[CH.Y] * ny;
        if (vn > 0) {
          v[CH.X] -= (1 + BOUNCE) * vn * nx;
          v[CH.Y] -= (1 + BOUNCE) * vn * ny;
        }
      }
      clampCh(p, v, CH.R, k.rot - rs[CH.R], k.rot + rs[CH.R]);
      clampCh(p, v, CH.TX, k.tilt - rs[CH.TX], k.tilt + rs[CH.TX]);
      clampCh(p, v, CH.TY, k.tilt - rs[CH.TY], k.tilt + rs[CH.TY]);
      clampCh(p, v, CH.S, k.press - rs[CH.S], k.press * 0.5 + rs[CH.S]);
    }
  }

  /** Кто успокоился — встаёт ровно на место (сдвиг ноль, transform снят). */
  _settle() {
    if (this.fields.size) return;
    for (const b of this.bodies) {
      if (!b.moving) continue;
      if (b.lockUntil !== undefined && b.lockUntil > this.time) continue;
      let calm = true;
      const rs = b.rest ?? ZERO;
      for (let i = 0; i < NCH && calm; i++) {
        if (Math.abs(b.p[i] - rs[i]) > EPS_P[i] || Math.abs(b.v[i]) > EPS_V[i])
          calm = false;
      }
      // без движения толчки в очереди пустые: ждать их незачем (иначе тело
      // числится движущимся и получает пустой transform)
      if (calm && (this.still || !this.pending.some((q) => q.body === b))) {
        b.p.set(rs);
        b.v.fill(0);
        b.moving = false;
        b._dirtyWrite = true;
        b.tn = null;
      }
    }
  }

  // ───────────── для проверок ─────────────

  /** Снимок сдвигов всех тел (для проверок и стенда). */
  snapshot() {
    return this.bodies
      .filter((b) => !b.k.fixed)
      .map((b) => ({
        name: b.name,
        kind: b.kind,
        moving: b.moving,
        x: b.p[CH.X],
        y: b.p[CH.Y],
        r: b.p[CH.R],
        tx: b.p[CH.TX],
        ty: b.p[CH.TY],
        s: b.p[CH.S],
        shift: Math.hypot(b.p[CH.X], b.p[CH.Y]),
      }));
  }
}

// ───────────── помощники ─────────────

/** @returns {FrameStats} */
function newStats() {
  return { frames: 0, slow: 0, maxGap: 0, maxWork: 0, ms: 0 };
}

/**
 * @param {Body} b
 * @param {number} ch
 * @param {number} push  на сколько вернуть внутрь
 * @param {number} sign  направление «внутрь»
 */
function bounceWall(b, ch, push, sign) {
  b.p[ch] += push;
  if (b.v[ch] * sign < 0) b.v[ch] = -b.v[ch] * WALL_BOUNCE;
  // от удара о раму тело чуть проворачивается и проминается
  b.v[CH.R] += (ch === CH.X ? 1 : -1) * sign * Math.abs(push) * 0.02;
}

/**
 * @param {Float64Array} p
 * @param {Float64Array} v
 * @param {number} i
 * @param {number} lo   предел в минус (модуль)
 * @param {number} hi   предел в плюс
 */
function clampCh(p, v, i, lo, hi) {
  if (p[i] > hi) {
    p[i] = hi;
    if (v[i] > 0) v[i] = -v[i] * BOUNCE;
  } else if (p[i] < -lo) {
    p[i] = -lo;
    if (v[i] < 0) v[i] = -v[i] * BOUNCE;
  }
}

/**
 * @param {Rect} r
 * @param {number} x
 * @param {number} y
 */
export function inside(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

/**
 * Ближайшая к точке точка прямоугольника.
 * @param {Rect} r
 * @param {number} x
 * @param {number} y
 * @returns {Vec}
 */
export function nearest(r, x, y) {
  return {
    x: Math.min(r.x + r.w, Math.max(r.x, x)),
    y: Math.min(r.y + r.h, Math.max(r.y, y)),
  };
}

/**
 * Расстояние от точки до прямоугольника (0, если внутри).
 * @param {Rect} r
 * @param {number} x
 * @param {number} y
 */
export function distTo(r, x, y) {
  const q = nearest(r, x, y);
  return Math.hypot(x - q.x, y - q.y);
}

/**
 * Зазор между прямоугольниками (меньше нуля — перекрываются).
 * @param {Rect} a
 * @param {Rect} b
 */
export function rectGap(a, b) {
  const gx = Math.max(a.x - (b.x + b.w), b.x - (a.x + a.w));
  const gy = Math.max(a.y - (b.y + b.h), b.y - (a.y + a.h));
  if (gx < 0 && gy < 0) return Math.max(gx, gy);
  return Math.hypot(Math.max(0, gx), Math.max(0, gy));
}

/** @param {Rect} r */
export function center(r) {
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

/** Сила поля «палец тянет»: ускорение по x, y и наклон к пальцу. */
const FIELD_A = 0.0018;
const FIELD_TILT = 0.006;

/**
 * @param {Body} b
 * @param {Field} f
 */
function fieldPull(b, f) {
  const r = b.rect;
  const d = distTo(r, f.x, f.y);
  const R = 70 + 22 * f.power;
  const fall = 1 / (1 + (d / R) * (d / R));
  const c = center(r);
  // тело тянется туда, где палец, но центр не «перепрыгивает» точку
  const dx = f.x - c.x - b.p[CH.X];
  const dy = f.y - c.y - b.p[CH.Y];
  const len = Math.hypot(dx, dy) || 1;
  const near = Math.min(1, len / 40);
  const a = (FIELD_A * f.power * fall * near) / (b.k.m / 2);
  let tx = 0;
  let ty = 0;
  if (d === 0) {
    // палец на самом теле: этот край уходит вниз, тело наклоняется к пальцу
    const u = clamp((f.x - c.x) / (r.w / 2), -1, 1);
    const v = clamp((f.y - c.y) / (r.h / 2), -1, 1);
    ty = (FIELD_TILT * f.power * u) / (b.k.m / 2);
    tx = (-FIELD_TILT * f.power * v) / (b.k.m / 2);
  }
  return { x: (a * dx) / len, y: (a * dy) / len, tx, ty };
}

/**
 * @param {number} v
 * @param {number} lo
 * @param {number} hi
 */
export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}
