// @ts-check
// Измеритель на стенде (engine/body/PERF.md): что стоит кадр на этом самом
// устройстве. Обычной работе стенда не мешает: файл грузится, только если в
// адресе есть ?perf или ?bench.
//
//   ?perf=1   строка счётчиков над сценой (длина кадра, чёткость, сколько
//             точек закрашено, вызовы, вершины) и кнопка «Замер»;
//   ?bench=1  замер по слоям: время двигает сам замер (нужны ?clock=virtual и
//             ?seed), на каждый вид урона — сколько стоит кадр на этой
//             видеокарте, что в нём самое дорогое и как цена зависит от чёткости;
//             начало удара трижды: первый удар на свежей странице (start), тот
//             же удар повторно (again) и после того, как снимки тел забыты (fresh),
//             у каждого кадра ещё и доля страницы (startJs, againJs, freshJs);
//             и тот же тяжёлый кадр восемь раз подряд и восемь раз после паузы (wake);
//   ?bench=2  замер плавности в настоящем времени без ускорений движка
//             (?off=…): «Все» 13 видов подряд, доля долгих кадров, первые
//             кадры каждого удара, как их видит страница (head), где случились
//             долгие кадры и кто их задержал: страница, вёрстка или ожидание
//             экрана и видеокарты (late, cost), какими промежутками шли кадры
//             (hist) и сколько раз карточку пришлось снимать в миг удара (snaps);
//   ?bench=3  то же с ускорениями; в конце общий отчёт с кнопкой «Скопировать».
//             В отчёте ещё loads: сколько длилась подготовка эффектов при каждой
//             загрузке страницы (прогрев материалов и снимки карточек).
//
// Кнопка «Замер» сама проходит все три шага (страница трижды перезагрузится).
// Тот же замер по слоям зовёт tools/perf.js (npm run perf) в браузере проверок.

/** @typedef {{world: any, clock: any, strikes: any, strikeAt: Function, setMode: Function, DAMAGE: Record<string, any>, DAMAGE_ORDER: string[], loaded?: {warm: number, ready: number, draw: boolean}}} Stand */

/** Кадры, на которых кадр меряется целиком и по слоям (чаще в начале: там самое тяжёлое). */
export const SAMPLES = [2, 5, 9, 15, 24, 36, 54, 80, 120, 180, 260];
const FRAME = 1000 / 60;
/** Сколько первых кадров удара меряется целиком (начало удара). */
const START = 8;
/** Сколько первых кадров каждого удара запоминает замер плавности (настоящее время). */
const HEAD = 10;
/** Сколько самых долгих настоящих кадров прогона идёт в отчёт. */
const LATE = 24;
const STORE = 'app-stand-bench';
/** Здесь копятся загрузки страницы за один «Замер» (loads в отчёте). */
const LOADS = 'app-stand-loads';
/** Сколько раз подряд перерисовывается тяжёлый кадр в опыте «после паузы» (wake). */
const WAKE = 8;
/** Пауза в этом опыте, мс: за это время видеокарта телефона успевает сбавить обороты. */
const WAKE_PAUSE = 300;
/**
 * Версия отчёта: 4 — с late, hist, snaps и loads; 5 — у долгого кадра записано, кто его
 * задержал (late, cost), начало удара мерится без остановок замера и с долей страницы
 * (startJs, againJs, freshJs), и есть опыт «после паузы» (wake).
 */
const VERSION = 5;
/**
 * Ускорения движка по ступеням (engine/body/gl/layer.js, TUNE): тот же кадр
 * меряется без них, с каждой следующей ступенью, со всеми включёнными по
 * умолчанию (all) и ещё с тем, что пока выключено и ждёт замера на телефонах (split).
 * @type {[string, string[]][]}
 */
const TUNES = [
  ['off', []],
  ['scissor', ['scissor']],
  ['kids', ['scissor', 'kids']],
  ['cache', ['scissor', 'kids', 'cache']],
  ['all', ['scissor', 'kids', 'cache', 'early']],
  ['split', ['scissor', 'kids', 'cache', 'early', 'split']],
];
/** Все выключатели ускорений движка, для адреса ?off=…. */
const SWITCHES = ['scissor', 'kids', 'split', 'cache', 'early'];
const ALL_OFF = SWITCHES.join(',');
/** Какими видами замер бьёт ещё и по самой панели (покрытие во всю панель, дорогой и дешёвый материал). */
export const PANEL_KINDS = ['acid', 'blunt', 'cold'];

/** @param {number} v @param {number} [d] */
const r = (v, d = 2) => Number(v.toFixed(d));

/**
 * Куда бьёт замер: карточка «Ловкость», как в проверках; panel — сама панель,
 * щель между первой и второй карточкой (покрытие ложится на панель, а под
 * карточками его не видно: здесь работает трафарет детей).
 * @param {Stand} S @param {boolean} [panel]
 */
function target(S, panel = false) {
  const find = (/** @type {string} */ name) => S.world.bodies.find((/** @type {any} */ x) => x.name === name);
  const b = find('dex') ?? S.world.bodies.find((/** @type {any} */ x) => x.kind === 'card');
  const P = find('panel');
  const first = find('str');
  if (panel && P && first) return { x: (first.rect.x + first.rect.w + b.rect.x) / 2, y: P.rect.y + (first.rect.y - P.rect.y) / 2 + first.rect.h * 0.5 };
  return { x: b.rect.x + b.rect.w * 0.55, y: b.rect.y + b.rect.h * 0.4 };
}

/** Убрать всё и дать миру уснуть (время двигаем сами). @param {Stand} S */
function calm(S) {
  S.strikes.clear();
  for (let i = 0; i < 900 && (S.world.awake || S.strikes.busy); i++) S.clock.advance(FRAME);
}

/**
 * Замер одного вида урона по шагам (нужны виртуальные часы): удар силы 3 по
 * карточке, кадр за кадром до покоя. Счётчики — каждый кадр; на кадрах SAMPLES —
 * время кадра вместе с видеокартой. Потом тот же удар ещё раз до самого
 * тяжёлого кадра: он меряется по слоям и в меньшей чёткости.
 * @param {Stand} S @param {string} kind
 * @param {{ms?: number, scale?: boolean, tune?: boolean, runs?: boolean, starts?: boolean, wake?: boolean, power?: number, panel?: boolean, budget?: number, rest?: () => Promise<unknown>}} [o]
 *   ms — сколько мерить каждое число; scale — ещё и тот же кадр в меньшей чёткости;
 *   tune — ещё и тот же кадр без ускорений движка и с ними; panel — бить по панели, а не по карточке;
 *   starts — начало удара отдельным проходом без остановок, ещё раз повторно и после смены карточки (start, again, fresh);
 *   wake — ещё и опыт «после паузы»: тяжёлый кадр подряд и после простоя;
 *   budget — не больше стольких мс на все слои кадра (телефон: страница не должна замирать надолго);
 *   rest — передышка между замерами (телефон: дать браузеру показать ход и не счесть страницу зависшей)
 */
export async function profileKind(S, kind, o = {}) {
  if (!S.clock.virtual) throw new Error('Замер по слоям идёт по шагам: открой стенд с ?clock=virtual&seed=3');
  const M = S.strikes.overlay.meter;
  M.on = true;
  S.setMode('dmg');
  /** Первые кадры удара вместе с видеокартой, мс. @type {number[]} */
  let start = [];
  /** В тех же кадрах: сколько заняла страница (шаг мира, запись в вёрстку, сбор и отправка рисунков), мс. @type {number[]} */
  let page = [];
  /** Сколько раз в первых кадрах удара материал рисовал в новом для себя сочетании (видеокарта его достраивала). */
  let firsts = 0;
  /**
   * Удар и кадры до покоя; на кадрах из at зовём each (вернёт true — дальше не идём).
   * @param {number[]} at @param {(f: number) => boolean|void|Promise<boolean|void>} each
   */
  const play = async (at, each) => {
    start = [];
    page = [];
    firsts = 0;
    calm(S);
    const p = target(S, o.panel);
    S.strikeAt({ kind, x: p.x, y: p.y, power: o.power ?? 3 });
    /** @type {{tick: number, js: number, calls: number, verts: number, px: number}[]} */
    const frames = [];
    M.sync();
    for (let f = 1; f <= 900; f++) {
      const t0 = performance.now();
      S.clock.advance(FRAME);
      const L = M.last;
      // собственный счёт измерителя (площади треугольников) в цену кадра не входит
      const self = L.items ? L.self : 0;
      // начало удара: первые кадры меряем вместе с видеокартой (снимок карточки, заливка
      // картинок, первое рисование материалом) — это миг контакта, рывок тут виден сильнее всего
      if (f <= START) {
        page.push(Math.max(0, performance.now() - t0 - self));
        M.sync();
        start.push(Math.max(0, performance.now() - t0 - self));
        firsts += L.firsts;
      }
      const tick = Math.max(0, performance.now() - t0 - self);
      if (L.items) frames.push({ tick, js: L.js, calls: L.calls, verts: L.verts, px: L.px });
      if (at.includes(f) && S.strikes.overlay.busy) {
        const stop = await each(f);
        if (o.rest) await o.rest();
        if (stop) break;
      }
      if (!S.world.awake && !S.strikes.busy) break;
    }
    return frames;
  };

  // проход 0: начало первого удара этого вида на свежей странице, без единой остановки.
  // Раньше оно бралось из прохода 1, а он на кадрах 2 и 5 останавливается на замер слоёв
  // и передышку: на Android (Adreno 618) через кадр-два после каждой остановки стоял
  // кадр в 40–85 мс, и было не отличить цену первого рисования от цены самой остановки
  /** @type {number[]|null} */
  let begin = null;
  /** @type {number[]} */
  let beginJs = [];
  let beginFirsts = 0;
  if (o.starts !== false) {
    await play([START], () => true);
    begin = start;
    beginJs = page;
    beginFirsts = firsts;
  }

  // проход 1: счётчики каждого кадра и цена кадра целиком на кадрах SAMPLES
  /** @type {{f: number, ms: number, blank: number, unit: number, js: number, px: number}[]} */
  const samples = [];
  const frames = await play(SAMPLES, (f) => {
    const px = M.last.px;
    const p = M.profile({ ms: o.ms ?? 10, runs: false });
    if (p) samples.push({ f, ms: p.frame, blank: p.blank, unit: p.unit, js: p.js, px });
  });
  if (!begin) {
    begin = start;
    beginJs = page;
    beginFirsts = firsts;
  }
  const heavy = samples.reduce((a, b) => (!a || b.ms > a.ms ? b : a), /** @type {typeof samples[0]|null} */ (null));

  // проход 2: тот же удар до самого тяжёлого кадра; он по слоям и в меньшей чёткости
  // (растёт ли цена вместе с числом точек)
  /** @type {any[]} */
  let runs = [];
  /** @type {[number, number][]} */
  const scale = [];
  /** @type {[string, number, number, number, number, number][]} */
  const tune = [];
  /** Тяжёлый кадр подряд и после паузы, мс: [[подряд…], [после паузы…]]. @type {number[][]} */
  let wake = [];
  if (heavy) {
    await play([heavy.f], async () => {
      if (o.runs !== false) {
        const p = M.profile({ ms: o.ms ?? 10, budget: o.budget });
        if (p) runs = p.runs;
      }
      // тот же кадр без ускорений движка и с ними: что они дают на этом устройстве
      if (o.tune !== false) {
        /** @type {Record<string, boolean|null>} */
        const T = M.tune;
        const keep = { ...T };
        // ступени меряем дважды, туда и обратно: цена кадра за время замера плывёт (телефон
        // греется, видеокарта меняет обороты), и на одном проходе это выглядит как цена
        // выключателя. Среднее двух проходов ровный уплыв гасит, а их разница его показывает
        /** @type {Record<string, number[][]>} */
        const got = {};
        for (const [name, on] of [...TUNES, ...[...TUNES].reverse()]) {
          for (const k of SWITCHES) T[k] = on.includes(k);
          const q = M.profile({ ms: o.ms ?? 10, runs: false });
          if (q) (got[name] ??= []).push([q.frame, q.js, M.last.px / 1e6, M.last.calls]);
        }
        for (const [name] of TUNES) {
          const g = got[name];
          if (!g) continue;
          const mean = (/** @type {number} */ i) => g.reduce((s, x) => s + x[i], 0) / g.length;
          tune.push([name, r(mean(0)), r(mean(1)), r(g[0][2]), g[0][3], r(Math.abs(g[0][0] - g[g.length - 1][0]))]);
        }
        Object.assign(T, keep);
        M.profile({ ms: 1, runs: false });
      }
      if (o.scale !== false) {
        const full = M.cap;
        const native = Math.min(full, globalThis.devicePixelRatio || 1);
        for (const d of [native, 2, 1.5, 1].filter((d, i) => i === 0 || d < native)) {
          M.cap = d;
          const q = M.profile({ ms: o.ms ?? 10, runs: false });
          if (q) scale.push([d, r(q.frame)]);
        }
        M.cap = full;
        M.profile({ ms: 1, runs: false });
      }
      // после паузы: тот же кадр WAKE раз подряд, пауза, и ещё WAKE раз. Видеокарта телефона
      // в простое сбавляет обороты; если первые кадры после паузы заметно дороже тех же
      // кадров подряд, то начало каждого удара после покоя платит эту цену
      if (o.wake !== false && typeof M.once === 'function') {
        const row = () => Array.from({ length: WAKE }, () => r(M.once(), 1));
        // первый вызов после замера по слоям стоит больше остальных (в браузере проверок вдвое):
        // его не считаем, иначе ряд «подряд» начинается с числа, похожего на пробуждение
        M.once();
        const busy = row();
        await new Promise((resolve) => setTimeout(resolve, WAKE_PAUSE));
        wake = [busy, row()];
      }
      return true;
    });
  }

  // начало удара по частям. start (проход 1) — первый удар этого вида на свежей
  // странице: в нём и первое рисование каждым материалом, и снимок карточки, и сам
  // удар. again — тот же удар повторно: всё готово, осталась цена самого удара
  // (она платится каждый раз). fresh — тот же удар, когда снимки тел забыты: как
  // первый удар по другой карточке (материалы готовы, снимок и его заливка заново).
  /** @type {number[]} */
  let again = [];
  /** @type {number[]} */
  let fresh = [];
  /** @type {number[]} */
  let againJs = [];
  /** @type {number[]} */
  let freshJs = [];
  if (o.starts !== false) {
    await play([START], () => true);
    again = start;
    againJs = page;
    M.forget();
    // страница с прогревом снимает тела заранее, в свободное время: другую карточку
    // она уже сняла до удара (без прогрева снимок берётся в миг удара, как раньше)
    if (M.presnapping) M.presnap();
    await play([START], () => true);
    fresh = start;
    freshJs = page;
  }
  calm(S);

  // слои самого тяжёлого кадра: одинаковые (рисунок, материал) вместе, дорогие первыми
  /** @type {Record<string, {ms: number, px: number, n: number}>} */
  const by = {};
  for (const x of runs) {
    const k = `${x.tag}/${x.prog}${x.add ? '+' : ''}`;
    by[k] ??= { ms: 0, px: 0, n: 0 };
    by[k].ms += x.ms;
    by[k].px += x.px;
    by[k].n++;
  }
  const n = Math.max(1, frames.length);
  const avg = (/** @type {'tick'|'js'|'calls'|'verts'|'px'} */ k) => frames.reduce((s, x) => s + x[k], 0) / n;
  const max = (/** @type {'tick'|'js'|'calls'|'verts'|'px'} */ k) => frames.reduce((s, x) => Math.max(s, x[k]), 0);
  return {
    frames: frames.length,
    /** начало удара: первые кадры целиком, вместе с видеокартой, мс (первый удар этого вида на странице) */
    start: begin.map((v) => r(v, 1)),
    /** в тех же кадрах: сколько из этого заняла страница, мс (остальное — ожидание видеокарты) */
    startJs: beginJs.map((v) => r(v, 1)),
    /** в первых кадрах первого удара: сколько раз материал рисовал в новом сочетании (0 — всё прогрето) */
    firsts: beginFirsts,
    /** то же при повторном ударе: всё готово, это цена самого удара */
    again: again.map((v) => r(v, 1)),
    againJs: againJs.map((v) => r(v, 1)),
    /** то же, когда снимки тел забыты: как первый удар по другой карточке */
    fresh: fresh.map((v) => r(v, 1)),
    freshJs: freshJs.map((v) => r(v, 1)),
    /** мс страницы на рисование кадра: среднее и самое большое */
    js: [r(avg('js')), r(max('js'))],
    /** мс страницы на весь шаг мира (движение тел, запись в вёрстку, рисование) */
    tick: [r(avg('tick')), r(max('tick'))],
    calls: [Math.round(avg('calls')), max('calls')],
    verts: [Math.round(avg('verts')), max('verts')],
    /** закрашено миллионов точек за кадр */
    mpx: [r(avg('px') / 1e6), r(max('px') / 1e6)],
    /** кадр целиком с видеокартой, мс: [номер кадра, мс] */
    curve: samples.map((s) => [s.f, r(s.ms)]),
    heavy: heavy
      ? {
          f: heavy.f,
          ms: r(heavy.ms),
          blank: r(heavy.blank),
          /** цена одной простой заливки всего холста на этом устройстве, мс */
          unit: r(heavy.unit, 3),
          /** самый тяжёлый кадр в таких заливках («как N заливок экрана») */
          fills: r(Math.max(0, heavy.ms - heavy.blank) / Math.max(heavy.unit, 1e-3), 1),
          js: r(heavy.js),
          mpx: r(heavy.px / 1e6),
          /** [слой, мс, млн точек, проходов] */
          top: Object.entries(by)
            .sort((a, b) => b[1].ms - a[1].ms)
            .slice(0, 8)
            .map(([k, v]) => [k, r(v.ms), r(v.px / 1e6, 3), v.n]),
        }
      : null,
    /** самый тяжёлый кадр в разной чёткости: [чёткость, мс] */
    scale,
    /**
     * самый тяжёлый кадр без ускорений движка и с ними: [что включено, мс кадра, мс страницы,
     * млн точек, вызовов, расхождение]. Каждая ступень мерится дважды (туда и обратно), мс это
     * среднее; расхождение — на сколько мс разошлись два замера: разнице между ступенями
     * меньше расхождения верить нельзя
     */
    tune,
    /**
     * самый тяжёлый кадр WAKE раз подряд и столько же раз после паузы WAKE_PAUSE мс,
     * мс вместе с видеокартой: [[подряд…], [после паузы…]]. Первые числа второго ряда
     * заметно больше первого ряда — видеокарта просыпается медленно
     */
    wake,
  };
}

/** Что за устройство (для отчёта). @param {Stand} S */
export function deviceInfo(S) {
  const M = S.strikes.overlay.meter;
  return {
    ua: navigator.userAgent,
    screen: [innerWidth, innerHeight, r(devicePixelRatio || 1)],
    gpu: M.gpu,
    cores: navigator.hardwareConcurrency || 0,
  };
}

/** Середина, 95-й из ста и самое большое, мс. @param {number[]} a @returns {[number, number, number]} */
function spread(a) {
  if (!a.length) return [0, 0, 0];
  const s = [...a].sort((x, y) => x - y);
  const at = (/** @type {number} */ q) => s[Math.min(s.length - 1, Math.floor(s.length * q))];
  return [r(at(0.5), 1), r(at(0.95), 1), r(s[s.length - 1], 1)];
}

/**
 * Замер плавности в настоящем времени: «Все» 13 видов подряд, как жмёт человек.
 * Долгий кадр — как его считает мир (world.slowLimit: дольше 20 мс и полутора шагов экрана).
 * @param {Stand} S
 * @returns {Promise<Record<string, any>>}
 */
export function realRun(S) {
  if (S.clock.virtual) throw new Error('Замер плавности идёт в настоящем времени: открой стенд без ?clock=virtual');
  const { world, strikes } = S;
  S.setMode('dmg');
  /** @type {number[]} */
  const gaps = [];
  /** @type {Record<string, number>} */
  const where = {};
  /**
   * Первые кадры каждого удара, мс: начало удара, как его видит страница
   * (без ожидания видеокарты). Работа кадра удара видна в промежутке до
   * следующего кадра, поэтому рывок — это второе или третье число. Здесь
   * настоящие промежутки: мир обрезает долгий кадр до 64 мс, а рывок бывает длиннее.
   * @type {Record<string, number[]>}
   */
  const head = {};
  /** Самый долгий настоящий промежуток между кадрами, мс. */
  let peak = 0;
  /**
   * Долгие настоящие кадры: [вид урона, мс от начала его удара, длина мс, работа,
   * вёрстка, очередь]. Так видно, где кадр опоздал: в миг контакта (первые десятки
   * мс) или посреди удара, и кто его задержал. Работа — сколько мс занял прошлый
   * кадр страницы (шаг мира, рисунки, запись в вёрстку); вёрстка — сколько после
   * него браузер пересчитывал и перерисовывал страницу (−1: не успели узнать);
   * очередь — на сколько этот кадр начался позже, чем его позвал экран. Если все
   * три малы, а кадр долгий, страница ни при чём: ждали экран или видеокарту.
   * @type {[string, number, number, number, number, number][]}
   */
  const late = [];
  /** Работа, вёрстка и очередь каждого кадра прогона, мс. */
  const cost = { work: /** @type {number[]} */ ([]), render: /** @type {number[]} */ ([]), lag: /** @type {number[]} */ ([]) };
  /** @typedef {{work: number, render: number, end: number}} Tick */
  /** Прошлый кадр страницы. @type {Tick|null} */
  let prev = null;
  /** Кадр, чью вёрстку ещё ждём. @type {Tick|null} */
  let pending = null;
  /** На сколько текущий кадр начался позже, чем его позвал экран, мс. */
  let lag = 0;
  // задача, поставленная в кадре, выполняется после того, как браузер закончил этот
  // кадр (пересчёт вёрстки, перерисовка, передача на экран): так узнаём цену вёрстки
  const chan = new MessageChannel();
  chan.port1.onmessage = () => {
    if (!pending) return;
    pending.render = performance.now() - pending.end;
    cost.render.push(pending.render);
    pending = null;
  };
  // кадр мира целиком: world._tick зовётся по имени при каждой просьбе о кадре, поэтому
  // подмена на время прогона видит и начало, и конец работы страницы в кадре
  const tick = world._tick;
  world._tick = (/** @type {number} */ t) => {
    const a = performance.now();
    lag = Math.max(0, a - t);
    tick(t);
    const b = performance.now();
    prev = { work: b - a, render: -1, end: b };
    cost.work.push(prev.work);
    cost.lag.push(lag);
    pending = prev;
    chan.port2.postMessage(0);
  };
  /**
   * Сколько раз встретился каждый настоящий промежуток между кадрами (целые мс).
   * По нему видно, как рисует экран: 16–17 мс это 60 кадров в секунду, 33 — режим
   * экономии батареи, 8 — экран 120 Гц; и как часто кадр приходит раньше срока.
   * @type {Record<number, number>}
   */
  const hist = {};
  const snaps0 = strikes.overlay.meter.snaps;
  let first = true;
  let lastAt = 0;
  // удары «Все» идут по времени мира (world.after): по нему и узнаём, чей сейчас кадр
  const t0 = world.time;
  const offWake = world.on('wake', () => (first = true));
  const offFrame = world.on('frame', (/** @type {number} */ dt) => {
    const now = performance.now();
    if (!first) {
      gaps.push(dt);
      const real = now - lastAt;
      if (real > peak) peak = real;
      const i = Math.min(S.DAMAGE_ORDER.length - 1, Math.floor((world.time - t0) / 1250));
      const kind = S.DAMAGE_ORDER[i];
      const h = (head[kind] ??= []);
      const ms = Math.round(real);
      if (h.length < HEAD) h.push(ms);
      hist[ms] = (hist[ms] ?? 0) + 1;
      if (real > world.slowLimit) {
        const p = prev;
        late.push([kind, Math.round(world.time - t0 - i * 1250), ms, p ? Math.round(p.work) : -1, p ? Math.round(p.render) : -1, Math.round(lag)]);
      }
      if (dt > world.slowLimit) where[kind] = (where[kind] ?? 0) + 1;
    }
    lastAt = now;
    first = false;
  });
  return new Promise((resolve) => {
    /** @type {HTMLButtonElement} */ (document.getElementById('all')).click();
    const done = () => {
      if (world.awake || strikes.busy) return void setTimeout(done, 300);
      offWake();
      offFrame();
      world._tick = tick;
      chan.port1.close();
      chan.port2.close();
      const sorted = [...gaps].sort((a, b) => a - b);
      const at = (/** @type {number} */ q) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))] ?? 0;
      const slow = gaps.filter((g) => g > world.slowLimit).length;
      const snaps = strikes.overlay.meter.snaps;
      resolve({
        frames: gaps.length,
        step: r(Number.isFinite(world.frameStep) ? world.frameStep : 0),
        limit: r(world.slowLimit),
        slow,
        share: r((slow / Math.max(1, gaps.length)) * 100, 1),
        p50: r(at(0.5), 1),
        p95: r(at(0.95), 1),
        p99: r(at(0.99), 1),
        max: r(at(1), 1),
        /** самый долгий настоящий промежуток (max выше мир обрезает до 64 мс) */
        peak: r(peak, 0),
        weak: strikes.overlay.slow,
        dpr: strikes.overlay.dpr,
        where,
        head,
        /** долгие настоящие кадры, самые долгие первыми: [вид, мс от начала его удара, длина мс, работа, вёрстка, очередь] */
        late: late.sort((a, b) => b[2] - a[2]).slice(0, LATE),
        /** работа страницы, вёрстка и очередь по всем кадрам прогона, мс: [середина, 95-й из ста, самое большое] */
        cost: { work: spread(cost.work), render: spread(cost.render), lag: spread(cost.lag) },
        /** какими промежутками шли кадры: [мс, сколько раз] */
        hist: Object.entries(hist)
          .map(([ms, n]) => [Number(ms), n])
          .sort((a, b) => a[0] - b[0]),
        /** снимков тел за прогон: [в миг удара, заранее в покое] */
        snaps: [snaps.hot - snaps0.hot, snaps.calm - snaps0.calm],
      });
    };
    setTimeout(done, S.DAMAGE_ORDER.length * 1250 + 1500);
  });
}

// ───────────── на экране ─────────────

/** @param {string} tag @param {Partial<CSSStyleDeclaration>} style @param {string} [text] */
function el(tag, style, text = '') {
  const e = document.createElement(tag);
  Object.assign(e.style, style);
  if (text) e.textContent = text;
  return e;
}

const BOX = /** @type {Partial<CSSStyleDeclaration>} */ ({
  position: 'fixed',
  left: '0',
  right: '0',
  top: '0',
  zIndex: '60',
  padding: 'calc(env(safe-area-inset-top, 0px) + 4px) 8px 4px',
  font: '11px/1.35 ui-monospace, Menlo, Consolas, monospace',
  color: '#f4ecd8',
  background: 'rgba(21, 19, 27, 0.9)',
  pointerEvents: 'none',
  whiteSpace: 'pre-wrap',
});
const BTN = /** @type {Partial<CSSStyleDeclaration>} */ ({
  pointerEvents: 'auto',
  font: '600 13px/1 system-ui, sans-serif',
  color: '#15131b',
  background: '#f6deac',
  border: '0',
  borderRadius: '8px',
  padding: '8px 12px',
  margin: '4px 6px 0 0',
});

/** Строка счётчиков над сценой: обновляется, только пока мир не спит (идут кадры). @param {Stand} S */
function hud(S) {
  const { world, strikes } = S;
  const M = strikes.overlay.meter;
  M.on = true;
  const box = el('div', BOX);
  const text = el('div', {});
  const go = el('button', BTN, 'Замер');
  box.append(text, go);
  document.body.append(box);
  go.addEventListener('click', () => {
    const q = new URLSearchParams(location.search);
    q.delete('perf');
    q.set('clock', 'virtual');
    q.set('seed', '3');
    q.set('bench', '1');
    location.search = q.toString();
  });
  let frames = 0;
  let slow = 0;
  let ema = 0;
  let peak = { gap: 0, px: 0, calls: 0, verts: 0, js: 0 };
  let shownAt = 0;
  const show = () => {
    const L = M.last;
    const screen = Math.max(1, L.w * L.h);
    text.textContent =
      `кадр ${ema.toFixed(1)} мс (шаг экрана ${Number.isFinite(world.frameStep) ? world.frameStep.toFixed(1) : '?'}) · долгих ${slow} из ${frames}` +
      ` · чёткость ${r(L.dpr)}${strikes.overlay.slow ? ' (телефон признан слабым)' : ''}\n` +
      `рисунков ${L.items} · вызовов ${L.calls} · вершин ${L.verts} · закрашено ${(L.px / 1e6).toFixed(2)} млн точек (${(L.px / screen).toFixed(1)} экрана) · страница ${L.js.toFixed(1)} мс\n` +
      `пик: кадр ${peak.gap.toFixed(0)} мс · ${(peak.px / 1e6).toFixed(2)} млн точек · ${peak.calls} вызовов · ${peak.verts} вершин · страница ${peak.js.toFixed(1)} мс`;
  };
  world.on('wake', () => {
    frames = 0;
    slow = 0;
    peak = { gap: 0, px: 0, calls: 0, verts: 0, js: 0 };
  });
  world.on('frame', (/** @type {number} */ dt) => {
    frames++;
    if (frames > 1) {
      ema = ema ? ema * 0.9 + dt * 0.1 : dt;
      if (dt > world.slowLimit) slow++;
      peak.gap = Math.max(peak.gap, dt);
    }
    const L = M.last;
    peak.px = Math.max(peak.px, L.px);
    peak.calls = Math.max(peak.calls, L.calls);
    peak.verts = Math.max(peak.verts, L.verts);
    peak.js = Math.max(peak.js, L.js);
    const now = performance.now();
    if (now - shownAt > 250) {
      shownAt = now;
      show();
    }
  });
  world.on('sleep', show);
  show();
}

/** Экран замера: строка хода и итог. */
function panel() {
  const box = el('div', { ...BOX, bottom: '0', overflow: 'auto', pointerEvents: 'auto', fontSize: '12px' });
  const head = el('div', { font: '600 15px/1.3 system-ui, sans-serif', marginBottom: '6px' }, 'Замер скорости');
  const text = el('div', {});
  box.append(head, text);
  document.body.append(box);
  return { box, head, text };
}

/**
 * Запомнить, сколько длилась подготовка эффектов при этой загрузке страницы
 * (сборка материалов, прогрев рисованием, снимки карточек: stand.js):
 * [шаг, мс подготовки, мс от начала загрузки до готовности]. Шаг «perf» это
 * страница, с которой нажимают «Замер» (с неё список начинается заново),
 * дальше шаги 1, 2 и 3. Первая строка ближе всего к тому, что видит игрок,
 * когда открывает страницу; остальные три — перезагрузки подряд.
 * @param {Stand} S @param {string} tag
 */
function noteLoad(S, tag) {
  const L = S.loaded;
  if (!L) return;
  try {
    const list = tag === 'perf' ? [] : JSON.parse(sessionStorage.getItem(LOADS) ?? '[]');
    list.push([tag, Math.round(L.warm), Math.round(L.ready)]);
    sessionStorage.setItem(LOADS, JSON.stringify(list.slice(-8)));
  } catch {
    /* хранилище закрыто — в отчёте не будет времени загрузки */
  }
}

/** Загрузки страницы за этот «Замер». @returns {any[][]} */
function loads() {
  try {
    const list = JSON.parse(sessionStorage.getItem(LOADS) ?? '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

/** Подождать кадр браузера (чтобы строка хода успела показаться). */
const breath = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));

/** Шаг 1: по слоям, потом перейти к шагу 2. @param {Stand} S */
async function benchLayers(S) {
  const ui = panel();
  /** @type {Record<string, any>} */
  const kinds = {};
  let i = 0;
  for (const kind of S.DAMAGE_ORDER) {
    ui.text.textContent = `Шаг 1 из 3: меряю слои, ${++i} из ${S.DAMAGE_ORDER.length} (${S.DAMAGE[kind].name}).\nЭкран мигает, это нормально. Не сворачивай страницу.`;
    await breath();
    // на телефоне: с передышками и с пределом времени на слои, чтобы страница не замирала надолго
    kinds[kind] = await profileKind(S, kind, { ms: 8, budget: 700, rest: breath });
  }
  // удар по самой панели: покрытие под 13 карточками. Здесь видно, что на этой видеокарте
  // дают трафарет детей (kids) и рисование двумя вызовами (split)
  /** @type {Record<string, any>} */
  const onPanel = {};
  for (const kind of PANEL_KINDS) {
    ui.text.textContent = `Шаг 1 из 3: удар по панели (${S.DAMAGE[kind].name}).\nЭкран мигает, это нормально. Не сворачивай страницу.`;
    await breath();
    const k = await profileKind(S, kind, { ms: 8, runs: false, scale: false, starts: false, wake: false, panel: true, power: 5, rest: breath });
    onPanel[kind] = { heavy: k.heavy && { f: k.heavy.f, ms: k.heavy.ms, mpx: k.heavy.mpx }, mpx: k.mpx, calls: k.calls, tune: k.tune };
  }
  const L = S.strikes.overlay.meter.last;
  try {
    sessionStorage.setItem(STORE, JSON.stringify({ v: VERSION, when: new Date().toISOString(), ...deviceInfo(S), canvas: [L.w, L.h], kinds, panel: onPanel }));
  } catch {
    /* хранилище закрыто — второй шаг покажет только плавность */
  }
  const q = new URLSearchParams(location.search);
  q.delete('clock');
  q.set('bench', '2');
  q.set('off', ALL_OFF);
  location.search = q.toString();
}

/** Короткая сводка отчёта простыми словами. @param {Record<string, any>} rep @param {Stand} S */
export function summary(rep, S) {
  const lines = [];
  const real = rep.real;
  if (real) {
    lines.push(`Плавность: ${real.frames} кадров, долгих ${real.slow} (${real.share}%). Обычный кадр ${real.p50} мс, худший ${real.peak ?? real.max} мс.`);
    lines.push(`Чёткость в конце: ${real.dpr}. ${real.weak ? 'Телефон признан слабым.' : 'Слабым телефон не признан.'}`);
  }
  if (real?.head) {
    const jerk = Object.entries(real.head)
      .map(([kind, h]) => /** @type {[string, number]} */ ([kind, Math.max(0, .../** @type {number[]} */ (h))]))
      .sort((a, b) => b[1] - a[1])[0];
    if (jerk) lines.push(`Самый долгий кадр в начале удара (настоящее время): ${S.DAMAGE[jerk[0]]?.name ?? jerk[0]}, ${jerk[1]} мс.`);
  }
  if (real?.late?.length) {
    const [kind, at, ms, work, render] = real.late[0];
    lines.push(`Самый долгий кадр за прогон: ${S.DAMAGE[kind]?.name ?? kind}, через ${at} мс после начала удара, ${ms} мс.`);
    if (work >= 0) {
      const rest = Math.max(0, ms - work - Math.max(0, render));
      lines.push(`Из них страница ${work} мс, вёрстка ${render < 0 ? 'нет замера' : render + ' мс'}, ожидание экрана и видеокарты ${rest} мс.`);
    }
  }
  if (real?.snaps) lines.push(`Карточку пришлось снимать в миг удара: ${real.snaps[0]} раз.`);
  const was = rep.realOff;
  if (was) lines.push(`Без ускорений движка было: долгих ${was.slow} из ${was.frames} (${was.share}%), худший кадр ${was.peak ?? was.max} мс.`);
  if (rep.loads?.length) {
    const [, warm, ready] = rep.loads[0];
    const rest = rep.loads.slice(1).map((/** @type {any[]} */ l) => l[1]);
    lines.push(`Подготовка эффектов при открытии страницы: ${warm} мс (страница готова через ${ready} мс)` + (rest.length ? `; при перезагрузках ${rest.join(', ')} мс.` : '.'));
  }
  if (rep.kinds) {
    // самые тяжёлые кадры всех видов вместе: без ускорений и с ними
    let off = 0;
    let on = 0;
    for (const k of Object.values(rep.kinds)) {
      const a = k.tune?.find((/** @type {any[]} */ t) => t[0] === 'off');
      const b = k.tune?.find((/** @type {any[]} */ t) => t[0] === 'all');
      if (a && b) {
        off += a[1];
        on += b[1];
      }
    }
    if (off > 0) lines.push(`Самые тяжёлые кадры всех видов вместе: ${r(off, 0)} мс без ускорений, ${r(on, 0)} мс с ними.`);
  }
  if (rep.panel) {
    for (const [kind, k] of Object.entries(rep.panel)) {
      const t = /** @type {Record<string, any[]>} */ (Object.fromEntries((k.tune ?? []).map((/** @type {any[]} */ x) => [x[0], x])));
      if (t.off && t.all) lines.push(`Удар по панели, ${S.DAMAGE[kind]?.name ?? kind}: ${t.off[1]} мс без ускорений, ${t.all[1]} мс с ними` + (t.split ? `, ${t.split[1]} мс двумя вызовами.` : '.'));
    }
  }
  if (rep.kinds) {
    const worst = Object.entries(rep.kinds)
      .map(([kind, k]) => /** @type {[string, number]} */ ([kind, Math.max(0, ...(k.start ?? []))]))
      .sort((a, b) => b[1] - a[1])[0];
    if (worst) {
      const k = rep.kinds[worst[0]];
      const top = (/** @type {number[]|undefined} */ a) => (a?.length ? `${Math.max(...a)} мс` : 'нет замера');
      lines.push(`Самое тяжёлое начало удара: ${S.DAMAGE[worst[0]]?.name ?? worst[0]}, ${worst[1]} мс на кадр (первый удар после открытия страницы).`);
      lines.push(`Тот же удар повторно: ${top(k.again)}. По новой карточке: ${top(k.fresh)}.`);
    }
    // после паузы: первый кадр против середины тех же кадров подряд, у вида с самой большой разницей
    const woke = Object.entries(rep.kinds)
      .filter(([, k]) => k.wake?.length === 2 && k.wake[0].length && k.wake[1].length)
      .map(([kind, k]) => {
        const busy = [...k.wake[0]].sort((a, b) => a - b);
        return /** @type {[string, number, number]} */ ([kind, k.wake[1][0], busy[busy.length >> 1]]);
      })
      .sort((a, b) => b[1] - b[2] - (a[1] - a[2]))[0];
    if (woke) lines.push(`Тяжёлый кадр после паузы: ${woke[1]} мс, подряд ${woke[2]} мс (${S.DAMAGE[woke[0]]?.name ?? woke[0]}).`);
    lines.push('', 'Самый тяжёлый кадр каждого вида (мс вместе с видеокартой) и что в нём дороже всего:');
    const rows = Object.entries(rep.kinds)
      .filter(([, k]) => k.heavy)
      .sort((a, b) => b[1].heavy.ms - a[1].heavy.ms);
    for (const [kind, k] of rows) {
      const top = k.heavy.top[0];
      lines.push(`${S.DAMAGE[kind]?.name ?? kind}: ${k.heavy.ms} мс, ${k.mpx[1]} млн точек` + (top ? `\n    дороже всего ${top[0]}: ${top[1]} мс` : ''));
    }
  }
  return lines.join('\n');
}

/**
 * Шаги 2 и 3: плавность в настоящем времени — сначала без ускорений движка
 * (страница открыта с ?off=…), потом с ними; в конце общий отчёт.
 * @param {Stand} S @param {boolean} last  это шаг 3 (с ускорениями)
 */
async function benchReal(S, last) {
  const ui = panel();
  ui.box.style.bottom = 'auto';
  ui.text.textContent = `Шаг ${last ? 3 : 2} из 3: все 13 видов подряд в настоящем времени${last ? '' : ', пока без ускорений'}. Около 20 секунд, экран не трогай.`;
  /** @type {Record<string, any>} */
  let rep = {};
  try {
    rep = JSON.parse(sessionStorage.getItem(STORE) ?? '{}');
  } catch {
    rep = {};
  }
  if (!rep.ua) rep = { v: VERSION, when: new Date().toISOString(), ...deviceInfo(S) };
  await breath();
  if (!last) {
    rep.realOff = await realRun(S);
    try {
      sessionStorage.setItem(STORE, JSON.stringify(rep));
    } catch {
      /* хранилище закрыто — в отчёте не будет замера без ускорений */
    }
    const q = new URLSearchParams(location.search);
    q.delete('off');
    q.set('bench', '3');
    location.search = q.toString();
    return;
  }
  rep.real = await realRun(S);
  rep.loads = loads();
  ui.box.style.bottom = '0';
  ui.head.textContent = 'Замер готов';
  const json = JSON.stringify(rep);
  const copy = el('button', BTN, 'Скопировать отчёт');
  const again = el('button', BTN, 'Ещё раз');
  const note = el('div', { margin: '6px 0' }, 'Нажми «Скопировать отчёт» и вставь его в чат.');
  const area = /** @type {HTMLTextAreaElement} */ (el('textarea', { width: '100%', height: '90px', font: 'inherit', marginTop: '8px', boxSizing: 'border-box' }));
  area.value = json;
  area.readOnly = true;
  ui.text.textContent = summary(rep, S);
  ui.box.append(note, copy, again, area);
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(json);
      copy.textContent = 'Скопировано';
    } catch {
      area.focus();
      area.select();
      note.textContent = 'Не получилось скопировать само. Текст ниже выделен: скопируй его и вставь в чат.';
    }
  });
  again.addEventListener('click', () => {
    const q = new URLSearchParams(location.search);
    q.delete('bench');
    q.set('perf', '1');
    location.search = q.toString();
  });
  /** @type {any} */ (window).__bench = rep;
}

/**
 * Включить измеритель на стенде по адресу страницы.
 * @param {Stand} S @param {URLSearchParams} q
 */
export function start(S, q) {
  const bench = q.get('bench');
  noteLoad(S, bench ?? 'perf');
  if (bench === '1') void benchLayers(S);
  else if (bench === '2') void benchReal(S, false);
  else if (bench === '3') void benchReal(S, true);
  else hud(S);
}
