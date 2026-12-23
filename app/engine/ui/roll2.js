// @ts-check
// «Бросок на листе» — подача бросков версии 2.0 (Алексей 2026-12-23: «разработай абсолютно новую версию системы
// бросков кубика, саму подачу: как это выглядит, интерфейс… по отзывам то, как реализовано в листах Арадии и Филиппа,
// людям нравится больше… И сделай это в двух вариантах: с возможностью бросить кубик самому и без возможности»).
// Нынешний лоток (tray.js) остаётся версией 1 и отсюда не меняется; что из двух открыть, решает sheet.js в момент броска.
//
// Что взято из старых листов: одно нажатие, кубик летит оттуда, где палец; лист остаётся на месте и только темнеет;
// итог одним крупным числом; под ним одной строкой, из чего он сложен. Лотка, бортов и отдельного окна нет.
// Что осталось от приложения: ядро бросает первым (честность), кубик настоящий 3D с весом (box3d.js, сцена без лотка),
// всё, что можно применить к броску, собирает ядро (tray-boost.js) и оно лежит на панели под итогом.
//
// Два режима («Настройки» → «Бросок кубика», roll-way.js):
//  • «Сразу результат»: нажал бросок, кубик вылетел из-под пальца, упал, итог на экране. До броска ничего не спрашивают:
//    преимущество от мастера, умения, вопросы «Да / Нет» применяются уже к лежащему кубику. Он остаётся тем же
//    числом, падают только недостающие кубики (второй к20, к4 Благословения): это не переброс.
//  • «Бросаю сам»: рука несёт кубик от пальца к месту броска и держит; игрок смахивает его или нажимает. Пока кубик
//    в руке, к броску можно применить что угодно (как в лотке версии 1), после броска так же, как в первом режиме.
//
// Сценарий по шести звеньям (скилл physical-truth-effects), движение кубика целиком в шапке box3d.js:
//  • Причина: палец нажал бросок и ушёл с кнопки.
//  • Носитель: кубик, который был под пальцем; он летит по дуге и кувыркается, тень от лампы отстаёт от него.
//  • Контакт: кубик падает на сам лист, в пятно света под названием броска; стенки те, что видно: края экрана
//    и верхняя кромка панели.
//  • Материал: лист накрыт тёмным стеклом (лист под ним виден, но не спорит с числом); кубик тяжёлый.
//  • Последствие: кубик лёг, всё на стекле вздрогнуло вместе с ним, итог встал под кубиком. Двадцатка золотеет,
//    единица краснеет, кубик «не в счёт» темнеет; цвет ровный.
//  • Возврат: «Готово» — число переезжает на своё место в листе (если оно там есть), рука сгребает кубики за нижний
//    край экрана, стекло уходит. Лист как был, плюс число.
// Звука, вибрации, всплывающих уведомлений и мигания нет.

import { createTray3d } from '../body/dice/box3d.js';
import { shapeFor, splitD100 } from '../body/dice/shapes.js';
import { drawBoost, drawBoostDone, drawAfter, read } from './tray-boost.js';
import { rollMeaning } from './roll-meaning.js';
import { explainRoll, explainShort } from './roll-explain.js';
import { DAMAGE } from '../format/dict.js';
import { rollWay } from './roll-way.js';

const KIND = /** @type {Record<string, string>} */ ({
  attack: 'Попадание', dmg: 'Урон', save: 'Спасбросок', check: 'Проверка', skill: 'Проверка', heal: 'Лечение',
  init: 'Инициатива', death: 'Спасбросок от смерти', hd: 'Кость хитов', thp: 'Временные хиты', conc: 'Концентрация',
});
/** Броски к20 с выбором кубика: у них двадцатка и единица на кубике значат своё. */
const D20 = new Set(['attack', 'save', 'check', 'skill', 'init', 'conc', 'death']);
/** полёт числа на его место в листе; уход стекла (мс) */
const FLY_MS = 420;
const LEAVE_MS = 460;

/** Где палец нажал в последний раз (точка, из-под которой вылетает кубик). */
let lastPt = /** @type {{x: number, y: number, t: number} | null} */ (null);
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', (e) => { lastPt = { x: e.clientX, y: e.clientY, t: performance.now() }; }, true);
}

/** @param {string} tag @param {string} cls @param {string} [text] */
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};

/**
 * @param {HTMLElement} app корень листа (.sheet)
 * @param {{history?: () => void, back?: () => void, done?: () => void, rules?: any, name?: (e: any) => string,
 *   boost?: {model: (spec: any) => any, apply: (spec: any, change: any, kept?: any[]) => any, play?: (cmd: any) => any}}} [opts]
 *   как у лотка версии 1 (tray.js); name — как назвать бросок в заголовке; apply с третьим словом kept — применить
 *   к броску, чьи кубики уже лежат (они остаются теми же числами)
 * @returns {{show: (events: any[], spec?: any, cancel?: () => void, same?: boolean) => void, close: () => void, ask: (list: {n: string, main?: boolean, go: () => void}[] | null) => void,
 *   more: (roll: string, list: () => any[], stay?: boolean) => boolean, again: (events: any[]) => boolean, readonly isOpen: boolean}}
 */
export function mountRoll2(app, opts = {}) {
  const layer = el('div', 'r2-layer');
  layer.hidden = true;
  layer.setAttribute('role', 'dialog');
  layer.setAttribute('aria-label', 'Бросок');
  const veil = el('div', 'r2-veil');
  const pool = el('div', 'r2-pool');
  const ui = el('div', 'r2-ui');
  const stage = el('div', 'r2-stage');
  const head = el('header', 'r2-head');
  const title = el('b', 'r2-title');
  const histB = /** @type {HTMLButtonElement} */ (el('button', 'r2-hist', 'История'));
  histB.type = 'button';
  histB.setAttribute('aria-label', 'История бросков');
  histB.hidden = true;
  head.append(title, histB);
  const field = el('div', 'r2-field');
  const res = el('div', 'r2-res');
  res.setAttribute('aria-live', 'polite');
  const hint = el('p', 'r2-hint');
  stage.append(head, field, res, hint);
  const panel = el('div', 'r2-panel');
  // зона «что применить к броску» — та же, что под лотком версии 1 (её плитки и слова рисует tray-boost.js)
  const zone = el('section', 'tray-zone r2-zone');
  zone.setAttribute('aria-label', 'Что можно применить к броску');
  const foot = el('div', 'r2-foot');
  panel.append(zone, foot);
  ui.append(stage, panel);
  const cv = /** @type {HTMLCanvasElement} */ (el('canvas', 'r2-cv'));
  layer.append(veil, pool, ui, cv);
  // пока бросок на стекле, его число в листе под ним спрятано; уходя, число переезжает туда (flyRows)
  const hideSt = document.createElement('style');
  /** @param {any[]} rolls */
  const hideNums = (rolls) => {
    const ids = rolls.map((e) => e.id).filter((id) => /^[\w-]+$/.test(String(id)));
    hideSt.textContent = ids.length ? `${ids.map((id) => `[data-roll-at~="${id}"]`).join(', ')} { visibility: hidden; }` : '';
  };
  app.append(layer, hideSt);
  // жесты не уходят в лист под стеклом (шторки, прокрутка)
  for (const t of ['touchstart', 'touchmove', 'touchend']) layer.addEventListener(t, (e) => e.stopPropagation());

  /** @type {ReturnType<typeof createTray3d>|null} */
  let t3 = null;
  let broken = false;
  let open = false;
  let landed = false;
  let turn = 0;
  /** бросок на стекле: команда и что к нему применено (sheet.js) */
  let cur = /** @type {any} */ (null);
  /** @type {any} */
  let model = null;
  let undo = /** @type {null | (() => void)} */ (null);
  let evs = /** @type {any[]} */ ([]);
  /** броски, чей итог сейчас на стекле, и их кубики по броскам */
  let curRolls = /** @type {any[]} */ ([]);
  let curGroups = /** @type {any[][]} */ ([]);
  /** кубики, что лежат на листе */
  let lying = /** @type {any[]} */ ([]);
  /** кости умений «к итогу» (свой бросок рядом с изменённым): номер броска → кости */
  let extra = /** @type {Map<string, {sides: number, value: number}[]>} */ (new Map());
  /** бросок уже изменён «после броска» (Везунчик, переброс): применить то, что до броска, больше нельзя */
  let moved = false;
  /** к лежащим кубикам добавился новый и ждёт в руке («бросаю сам»): пока он не брошен, к броску ничего не применить */
  let part = false;
  let moreFn = /** @type {null | (() => any[])} */ (null);
  let moreThrow = false;
  let moreUsed = /** @type {Set<string>} */ (new Set());
  let answers = /** @type {null | {n: string, main?: boolean, go: () => void}[]} */ (null);
  let keep = false;

  /** @param {string} cls @param {string} text @param {() => void} go */
  const button = (cls, text, go) => {
    const b = /** @type {HTMLButtonElement} */ (el('button', cls, text));
    b.type = 'button';
    b.addEventListener('click', (ev) => { ev.stopPropagation(); go(); });
    return b;
  };

  /**
   * Кнопки внизу: до броска (кубик в руке) «Отменить бросок»; кубик лёг — «Назад» и «Готово» или ответы на вопрос
   * («Попал / Мимо»). Пока кубик летит, те же кнопки уже стоят на местах, но ждут (не нажимаются): панель не прыгает.
   * @param {'cancel'|'wait'|'close'} st
   */
  const footSet = (st) => {
    foot.dataset.st = st;
    foot.replaceChildren();
    histB.hidden = st !== 'close' || !opts.history;
    if (st === 'cancel') {
      const b = button('r2-btn r2-cancel', 'Отменить бросок', () => {
        if (!t3?.holding || landed) return;
        const u = undo;
        undo = null;
        close();
        u?.();
      });
      b.disabled = !undo;
      foot.append(b);
      return;
    }
    if (opts.back) {
      const b = button('r2-btn r2-back', 'Назад', () => {
        if (!open || !landed) return;
        close();
        opts.back?.();
      });
      b.setAttribute('aria-label', 'Назад: вернуться до броска, выпавшие кубики останутся теми же');
      foot.append(b);
    }
    if (!answers?.length) {
      foot.append(button('r2-btn r2-done is-main', 'Готово', leave));
      return;
    }
    for (const a of answers) {
      foot.append(button('r2-btn r2-ans' + (a.main ? ' is-main' : ''), a.n, () => {
        const t0 = turn;
        answers = null;
        keep = false;
        a.go();
        // ответ начал новый бросок — кубики летят на это же стекло; нет — стекло уходит, число едет в лист.
        // «Мимо» с умениями «после промаха» (more … stay) оставляет бросок: их плитки на панели, внизу «Готово»
        if (turn === t0 && open && keep) { keep = false; footSet('close'); } else if (turn === t0 && open) { flyRows(); close(); opts.done?.(); }
      }));
    }
    if (st === 'wait') for (const b of /** @type {HTMLButtonElement[]} */ ([...foot.children])) b.disabled = true;
  };
  histB.addEventListener('click', (ev) => { ev.stopPropagation(); close(); opts.history?.(); });

  const close = () => {
    if (!open) return;
    open = false;
    turn++;
    hideSt.textContent = '';
    answers = null;
    layer.classList.remove('is-open');
    // пока стекло уходит, лист под ним уже слушает палец
    layer.classList.add('is-leaving');
    // рука сгребает кубики за нижний край экрана
    t3?.gather();
    setTimeout(() => {
      if (open) return;
      layer.hidden = true;
      layer.classList.remove('is-leaving');
      t3?.clear();
    }, LEAVE_MS);
  };

  /** «Готово»: число переезжает на своё место в листе, кубики и стекло уходят. */
  function leave() {
    if (!open || !landed) return;
    flyRows();
    close();
    opts.done?.();
  }

  /** Числа итога переезжают на свои места в листе (если они там есть и видны). */
  function flyRows() {
    if (matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const ar = app.getBoundingClientRect();
    for (const row of /** @type {HTMLElement[]} */ ([...stage.querySelectorAll('[data-ids]')])) {
      const ids = (row.dataset.ids || '').split(' ').filter(Boolean);
      const v = /** @type {HTMLElement|null} */ (row.matches('.r2-v') ? row : row.querySelector('.r2-v'));
      if (!v || !ids.length) continue;
      const to = /** @type {HTMLElement|null} */ (ids.map((id) => app.querySelector(`[data-roll-at~="${id}"]`)).find(Boolean) || null);
      if (!to || to.closest('[hidden], [inert]')) continue;
      const a = v.getBoundingClientRect();
      const b = to.getBoundingClientRect();
      if (!b.height || b.bottom < ar.top || b.top > ar.bottom) continue;
      const fly = /** @type {HTMLElement} */ (v.cloneNode(true));
      fly.className = 'tray-fly';
      fly.textContent = to.textContent;
      const cs = getComputedStyle(to);
      Object.assign(fly.style, {
        left: `${b.left - ar.left}px`, top: `${b.top - ar.top}px`, width: `${b.width}px`, height: `${b.height}px`,
        font: cs.font, color: cs.color, lineHeight: cs.lineHeight, textAlign: cs.textAlign,
      });
      app.append(fly);
      // для проверок: сколько раз число переехало в лист
      /** @type {any} */ (globalThis).APP_TRAY_FLOWN = (/** @type {any} */ (globalThis).APP_TRAY_FLOWN || 0) + 1;
      const k = a.height / b.height || 1;
      const dx = a.left + a.width / 2 - (b.left + b.width / 2);
      const dy = a.top + a.height / 2 - (b.top + b.height / 2);
      to.style.visibility = 'hidden';
      v.style.visibility = 'hidden';
      // поднять со стекла (чуть крупнее), перенести, опустить на место без отскока: скорость у места — ноль
      const an = fly.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(${k})`, opacity: 1 },
        { transform: `translate(${dx * 0.85}px, ${dy * 0.85 - 6}px) scale(${k * 1.04})`, opacity: 1, offset: 0.18 },
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      ], { duration: FLY_MS, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'forwards' });
      const land = () => {
        to.style.visibility = '';
        fly.remove();
      };
      an.finished.then(land, land);
    }
  }

  // ───────────── палец: в режиме «бросаю сам» кубик в руке ведёт поле над панелью ─────────────
  /** @param {PointerEvent} e @returns {[number, number]} */
  const local = (e) => {
    const r = cv.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  stage.addEventListener('pointerdown', (e) => {
    if (!open || landed || !t3?.holding) return;
    if (e.target instanceof Element && e.target.closest('button')) return;
    const [sx, sy] = local(e);
    if (!t3.finger.down(sx, sy, e.pointerId)) return;
    e.preventDefault();
    stage.setPointerCapture?.(e.pointerId);
    // палец взял кубик — бросок пошёл, отменить уже нельзя
    footSet('wait');
    hint.textContent = '';
  });
  stage.addEventListener('pointermove', (e) => {
    if (!t3) return;
    const [sx, sy] = local(e);
    t3.finger.move(sx, sy, e.pointerId);
  });
  /** @param {PointerEvent} e */
  const up = (e) => t3?.finger.up(e.pointerId);
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);

  /** Откуда вылетает кубик: точка последнего нажатия (css px холста); её нет — от нижнего края, где рука. */
  const fromPoint = () => {
    const c = cv.getBoundingClientRect();
    if (lastPt && performance.now() - lastPt.t < 4000) return { sx: lastPt.x - c.left, sy: lastPt.y - c.top };
    return { sx: c.width / 2, sy: c.height - 24 };
  };
  /** Куда падает кубик: середина поля под названием броска (css px холста). */
  const aim = () => {
    const c = cv.getBoundingClientRect();
    const f = field.getBoundingClientRect();
    return { sx: f.left + f.width / 2 - c.left, sy: f.top + f.height / 2 - c.top, rx: Math.max(24, Math.min(f.width, 440) / 2 - 62), ry: Math.max(14, f.height / 2 - 54) };
  };

  /**
   * Применить к броску. Кубик в руке — бросок идёт заново целиком (числа никто не видел). Кубики уже лежат —
   * они остаются теми же, падают только недостающие (sheet.js redoRoll с kept).
   * @param {any} change {add: пункт} | {drop: ключ} | {adv: −1/0/1}
   */
  const applyNow = (change) => {
    if (!open) return 'Бросок уже закрыт';
    if (landed) {
      if (moved) return 'Бросок уже изменён после броска: это к нему больше не применить';
      const r = opts.boost?.apply(cur, change, curRolls);
      return r?.no ? r.no.n : undefined;
    }
    if (!t3?.holding) return 'Кубик уже летит';
    if (part) return 'Сначала бросьте кубик, который в руке';
    const r = opts.boost?.apply(cur, change);
    return r?.no ? r.no.n : undefined;
  };
  /** Панель «что применить к этому броску» (режим от мастера, вопросы, умения): и до броска, и когда кубики легли. */
  const drawZone = () => {
    if (!opts.boost) return;
    try {
      model = cur ? opts.boost.model(cur) : null;
    } catch {
      model = null;
    }
    drawBoost(zone, model, {
      apply: (it) => applyNow({ add: it }),
      drop: (key) => applyNow({ drop: key }),
      mode: (v, o) => applyNow({ adv: v, drop: o?.drop, end: o?.end }),
    });
  };

  /** Панель, когда кубики легли: «Можно ещё к этому броску» сверху, под ним то, что применяется к самому броску. */
  function drawLanded() {
    if (!opts.boost) return;
    if (moved) drawBoostDone(zone, model);
    else drawZone();
    zone.classList.add('is-landed');
    if (!moreFn) return;
    let list = /** @type {any[]} */ ([]);
    try {
      list = moreFn().filter((it) => !moreUsed.has(it.key));
    } catch {
      list = [];
    }
    drawAfter(zone, list, (it) => {
      if (!open || !landed) return 'Бросок уже закрыт';
      moreThrow = !!it.throw;
      // к этому броску — один раз (до шага: панель перерисуется ещё внутри него)
      moreUsed.add(it.key);
      const r = opts.boost?.play?.(it.cmd);
      moreThrow = false;
      if (!r || r.no) moreUsed.delete(it.key);
      if (!r) return 'Сейчас нельзя';
      if (r.no) return r.no.n;
      // ещё одна атака (Странствующая стрела): этот бросок закрывается, лист открывает новый
      if (it.then) { close(); it.then(); return undefined; }
      if (landed) drawLanded();
      return undefined;
    });
  }

  /** Сцена кубиков создаётся при первом броске и живёт дальше. */
  const scene = () => {
    if (t3 || broken) return t3;
    const calm = !!matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    try {
      t3 = createTray3d(cv, {
        open: true, lock: true, tilt: 0,
        // нижняя стенка — верхняя кромка панели
        bottom: () => panel.offsetHeight,
        home: 0.7,
        // лист вздрогнул от удара кубика: всё, что лежит на стекле, вздрагивает с ним
        jolt: (x, y, z) => { if (!calm) ui.style.transform = x || y || z ? `translate3d(${(x * 0.5).toFixed(2)}px, ${(y * 0.5 - z * 0.28).toFixed(2)}px, 0)` : ''; },
      });
    } catch {
      broken = true;
      layer.hidden = true;
      return null;
    }
    // для проверок и записи видео: где кубики и что на них
    /** @type {any} */ (globalThis).APP_TRAY = t3;
    return t3;
  };

  /** Кости бросков по порядку: кости броска, кости-прибавки к нему, кости умений «к итогу». @param {any[]} rolls */
  const unitsOf = (rolls) => rolls.map((e) => [
    ...e.dice.map((/** @type {any} */ d) => ({ sides: d.d, value: Math.abs(d.v) })),
    ...(e.plus || []).filter((/** @type {any} */ p) => p.d).map((/** @type {any} */ p) => ({ sides: p.d, value: Math.abs(p.v) })),
    ...(extra.get(String(e.id)) || []),
  ]);
  /** Из каких кубиков сцены сложена кость (к100 — десятки и единицы). @param {{sides: number, value: number}} u */
  const pieces = (u) => {
    if (u.sides !== 100) return [{ id: shapeFor(u.sides).id, value: u.value }];
    const [t, n] = splitD100(u.value);
    return [{ id: 'd10t', value: t }, { id: 'd10u', value: n }];
  };

  /**
   * На листе должны лежать кубики этих бросков. Те, что уже лежат с нужным числом, остаются; лишние рука убирает;
   * недостающие падают (режим «сразу результат») или ждут в руке (режим «бросаю сам»).
   * @param {any[]} rolls @param {{roll: number, die: number} | null} [force] эту кость бросить заново, даже если число то же
   */
  function settle(rolls, force = null) {
    const s = /** @type {NonNullable<typeof t3>} */ (t3);
    const left = lying.slice();
    const plan = unitsOf(rolls).map((us, ri) => us.map((u, di) => {
      if (force && force.roll === ri && force.die === di) return { u, dice: /** @type {any[] | null} */ (null) };
      const ps = pieces(u);
      /** @type {any[]} */
      const got = [];
      for (const p of ps) {
        const i = left.findIndex((d) => d.shape.id === p.id && d.value === p.value);
        if (i < 0) break;
        got.push(left.splice(i, 1)[0]);
      }
      if (got.length === ps.length) return { u, dice: got };
      left.push(...got);
      return { u, dice: null };
    }));
    const fresh = plan.flat().filter((x) => !x.dice).map((x) => x.u);
    s.drop(left);
    lying = lying.filter((d) => !left.includes(d));
    for (const d of lying) s.tone(d, '');
    /** @param {any[]} got новые кубики по порядку */
    const groupsOf = (got) => {
      let k = 0;
      return plan.map((us) => us.flatMap((x) => x.dice || got.slice(k, (k += x.u.sides === 100 ? 2 : 1))));
    };
    // кубиков на листе станет больше или меньше: лежащие становятся того же размера, что новые (камера отъезжает или подходит)
    s.scale(lying.length + fresh.reduce((a, u) => a + (u.sides === 100 ? 2 : 1), 0));
    if (!fresh.length) {
      afterLand(turn, rolls, groupsOf([]));
      return;
    }
    const my = ++turn;
    landed = false;
    clearRes();
    const self = rollWay() === 'self';
    const go = { dice: fresh, from: fromPoint(), to: aim() };
    /** @param {any[]} got */
    const done = (got) => {
      if (my !== turn || !got.length) return;
      afterLand(my, rolls, groupsOf(got));
    };
    if (self) {
      // прежние кубики лежат и видны: новый ждёт в руке, отменить и применить ещё что-то до его броска нельзя
      part = true;
      footSet('wait');
      hint.textContent = fresh.length > 1 ? 'Смахните новые кубики пальцем или просто нажмите' : 'Смахните новый кубик пальцем или просто нажмите';
      zone.replaceChildren(el('p', 'tb-calm', fresh.length > 1 ? 'Бросьте новые кубики' : `Бросьте новый к${fresh[0].sides}`));
      zone.classList.remove('is-desc', 'has-why', 'is-landed');
      s.hold({ ...go, stay: true }).done.then(done);
    } else {
      footSet('wait');
      hint.textContent = '';
      s.toss({ ...go, keep: true }).done.then(done);
    }
  }

  const clearRes = () => {
    res.replaceChildren();
    res.classList.remove('is-shown');
    field.replaceChildren();
    field.style.height = '';
    field.classList.remove('is-rows');
    pool.classList.remove('is-gold', 'is-red');
  };

  /**
   * @param {any[]} events @param {any} [spec] бросок для панели (sheet.js), повтор — spec.redo
   * @param {() => void} [cancel] отменить бросок (пока кубик в руке)
   * @param {boolean} [same] бросок после «Назад»: кубики лягут теми же числами, что легли до него
   */
  function show(events, spec, cancel, same = false) {
    const rolls = events.filter((e) => e.t === 'roll' && e.dice?.length);
    // проверки экранов жмут броски подряд: там показ бросков выключен (tests/helpers/browser.js)
    if (!rolls.length || broken || /** @type {any} */ (globalThis).APP_TRAY_OFF) return;
    layer.hidden = false;
    const s = scene();
    if (!s) return;
    evs = events;
    hideNums(rolls);
    // к ещё не брошенному кубику применили умение: та же горсть в руке, новые числа, лишние и новые кубики рукой
    if (spec?.redo && open && s.holding && !landed) {
      const my = ++turn;
      cur = spec;
      curRolls = rolls;
      drawZone();
      const dice = unitsOf(rolls).flat();
      s.hold({ dice, keep: true }).done.then((got) => {
        if (my !== turn || !got.length) return;
        let k = 0;
        afterLand(my, rolls, unitsOf(rolls).map((us) => us.flatMap((u) => got.slice(k, (k += u.sides === 100 ? 2 : 1)))));
      });
      return;
    }
    // к лежащему броску применили то, что «до броска» (преимущество от мастера, умение, ответ «Да»): кубики остаются
    if (spec?.redo && open && landed && lying.length) {
      cur = spec;
      settle(rolls);
      return;
    }
    // новый бросок
    const my = ++turn;
    landed = false;
    moved = false;
    part = false;
    answers = null;
    moreFn = null;
    moreUsed = new Set();
    extra = new Map();
    curRolls = rolls;
    curGroups = [];
    undo = cancel || null;
    cur = spec || null;
    clearRes();
    title.textContent = opts.name?.(rolls[0]) || KIND[rolls[0].kind] || 'Бросок';
    zone.replaceChildren();
    zone.classList.remove('is-desc', 'has-why', 'is-landed');
    layer.classList.remove('is-leaving');
    if (!open) {
      open = true;
      requestAnimationFrame(() => requestAnimationFrame(() => { if (open) layer.classList.add('is-open'); }));
    }
    // размер холста и стенки берутся сразу (слой только что показан)
    s.fit();
    const to = aim();
    pool.style.top = `${to.sy}px`;
    // прежние кубики этого окна (к20 атаки перед уроном) рука сгребает
    s.gather();
    lying = [];
    const dice = unitsOf(rolls).flat();
    const self = rollWay() === 'self';
    /** @param {any[]} got */
    const done = (got) => {
      if (my !== turn || !got.length) return;
      let k = 0;
      afterLand(my, rolls, unitsOf(rolls).map((us) => us.flatMap((u) => got.slice(k, (k += u.sides === 100 ? 2 : 1)))));
    };
    if (self) {
      footSet('cancel');
      drawZone();
      hint.textContent = same ? 'Кубики те же, что до «Назад»: лягут так же. Смахните или нажмите' : dice.length > 1 ? 'Смахните кубики пальцем или просто нажмите' : 'Смахните кубик пальцем или просто нажмите';
      s.hold({ dice, from: fromPoint(), to, stay: true }).done.then(done);
    } else {
      // панель и кнопки стоят на местах сразу; нажимаются, когда кубик ляжет
      footSet('wait');
      drawZone();
      zone.classList.add('is-landed');
      hint.textContent = same ? 'Кубики те же, что до «Назад»' : '';
      s.toss({ dice, from: fromPoint(), to, keep: true }).done.then(done);
    }
  }

  /**
   * Кубики легли: итог, панель, цвет кубиков.
   * @param {number} my @param {any[]} rolls @param {any[][]} groups кубики по броскам
   */
  function afterLand(my, rolls, groups) {
    if (my !== turn || !t3) return;
    landed = true;
    part = false;
    // сколько раз кубики легли: проверка ждёт именно новый итог, а не прежний (как APP_TRAY_FLOWN у перелётов)
    /** @type {any} */ (globalThis).APP_ROLL2_LANDS = (/** @type {any} */ (globalThis).APP_ROLL2_LANDS || 0) + 1;
    undo = null;
    curRolls = rolls;
    curGroups = groups;
    lying = groups.flat();
    hint.textContent = '';
    footSet('close');
    drawLanded();
    const spots = drawSum(rolls, groups);
    if (spots.length) t3.place(spots);
    paint(rolls, groups);
  }

  /** Двадцатка золотеет, единица краснеет, кубик «не в счёт» темнеет; пятно света под кубиком — в тон. */
  function paint(/** @type {any[]} */ rolls, /** @type {any[][]} */ groups) {
    if (!t3) return;
    let gold = false;
    let red = false;
    rolls.forEach((e, i) => {
      const twenty = D20.has(e.kind) && e.dice.every((/** @type {any} */ d) => d.d === 20);
      e.dice.forEach((/** @type {any} */ d, /** @type {number} */ n) => {
        const die = groups[i]?.[n];
        if (!die || d.d === 100) return;
        const v = Math.abs(d.v);
        t3?.tone(die, d.off ? 'dim' : twenty && v === 20 ? 'gold' : twenty && v === 1 ? 'red' : '');
      });
      if (e.crit) gold = true;
      if (e.fumble) red = true;
    });
    pool.classList.toggle('is-gold', gold);
    pool.classList.toggle('is-red', red && !gold);
  }

  /** «12 и 7 (7 не в счёт) + 3» @param {any} e */
  const diceLine = (e) => {
    const on = e.dice.filter((/** @type {any} */ d) => !d.off).map((/** @type {any} */ d) => d.v);
    const off = e.dice.filter((/** @type {any} */ d) => d.off).map((/** @type {any} */ d) => d.v);
    const sides = [...new Set(e.dice.map((/** @type {any} */ d) => d.d))].map((d) => 'к' + d).join(', ');
    const mod = e.mod ? (e.mod > 0 ? ` + ${e.mod}` : ` − ${-e.mod}`) : '';
    const nb = (/** @type {string} */ t) => t.replace(/ ([+−]) /g, ' $1\u00a0').replace(/: /, ':\u00a0');
    return nb(`${sides}: ${on.join(' + ')}${off.length ? ` (${off.join(', ')} не в счёт)` : ''}${mod}`);
  };

  /** «Откуда число» целиком — на панели, «Назад» возвращает её как была. @param {any} e */
  const why = (e) => {
    const lines = explainRoll(e);
    if (!lines.length) return;
    read(zone, { title: `Откуда ${e.total}`, sub: KIND[e.kind] || '', text: lines.join('\n') }, opts.rules);
  };

  /**
   * Итог на стекле и место каждого кубика (css px холста).
   * Один бросок: кубики в поле под названием, под ними число крупно, что оно значит и из чего сложено (нажатие —
   * «Откуда число» целиком). Несколько бросков (урон по видам): строками, у каждой слева её кубики; под ними «Всего».
   * Кубик, который и так лёг в поле, остаётся, где лёг: руке незачем его трогать.
   * @param {any[]} rolls @param {any[][]} groups
   * @returns {{die: any, sx: number, sy: number}[]}
   */
  function drawSum(rolls, groups) {
    const s = /** @type {NonNullable<typeof t3>} */ (t3);
    res.replaceChildren();
    field.replaceChildren();
    field.style.height = '';
    const c = cv.getBoundingClientRect();
    /** @type {{die: any, sx: number, sy: number}[]} */
    const spots = [];
    /** Шаг сетки под кубики группы: чуть больше кубика, чтобы лёгшие не касались. @param {any[]} g */
    const stepOf = (g) => Math.max(8, ...g.map((d) => s.restR(d) * (d.shape.rCol || 1))) * 2.05 + 6;
    /** Места кубиков группы в сетке внутри коробки. @param {any[]} g @param {DOMRect} box @param {number} step @param {number} per */
    const grid = (g, box, step, per) => {
      const lines = Math.ceil(g.length / per) || 1;
      const y0 = box.top - c.top + (box.height - lines * step) / 2;
      g.forEach((d, n) => {
        const row = Math.floor(n / per);
        const inRow = Math.min(per, g.length - row * per);
        const x0 = box.left - c.left + (box.width - inRow * step) / 2;
        spots.push({ die: d, sx: x0 + (n % per) * step + step / 2, sy: y0 + row * step + step / 2 });
      });
    };

    if (rolls.length === 1) {
      const e = rolls[0];
      const g = groups[0] || [];
      field.classList.remove('is-rows');
      const step = stepOf(g);
      const fw = Math.min(field.clientWidth, 440);
      const per = Math.max(1, Math.min(g.length, Math.floor(fw / step)));
      const lines = Math.ceil(g.length / per) || 1;
      if (lines * step + 8 > field.clientHeight) field.style.height = `${Math.ceil(lines * step + 8)}px`;
      const f = field.getBoundingClientRect();
      // все кубики и так лежат в поле — остаются, где легли; иначе рука раскладывает их сеткой по середине поля
      const inside = g.every((d) => {
        const p = s.look(d);
        return Math.abs(p.x - (f.left + f.width / 2 - c.left)) <= Math.min(f.width, 440) / 2 - p.r - 4 && Math.abs(p.y - (f.top + f.height / 2 - c.top)) <= f.height / 2 - p.r * 0.92;
      });
      if (!inside) grid(g, f, step, per);
      const total = el('b', 'r2-total r2-v' + (e.crit ? ' is-crit' : e.fumble ? ' is-fumble' : ''), String(e.total));
      if (e.id) total.dataset.ids = e.id;
      res.append(total);
      const m = rollMeaning(e, evs);
      if (m) res.append(el('span', 'r2-mean', m));
      res.append(sumLine(e));
    } else {
      // несколько бросков урона (оружие и кара, Скрытая атака): под ними общий итог — его и называть мастеру
      const many = rolls.every((e) => e.kind === 'dmg');
      field.classList.add('is-rows');
      field.style.height = 'auto';
      const list = el('div', 'r2-rows');
      const rows = rolls.map((e, i) => {
        const g = groups[i] || [];
        const row = el('div', 'r2-row');
        if (e.id) row.dataset.ids = e.id;
        const step = stepOf(g);
        // ряды поровну: 4 кубика — 2 и 2, а не 3 и 1; кубики занимают не больше половины ширины
        const most = Math.max(1, Math.floor((Math.min(field.clientWidth, 440) * 0.5) / step));
        const lines = Math.ceil(g.length / most) || 1;
        const per = Math.max(1, Math.ceil(g.length / lines));
        const slot = el('div', 'r2-slot');
        slot.style.width = `${per * step}px`;
        slot.style.height = `${lines * step}px`;
        const t = el('button', 'r2-row-t');
        /** @type {HTMLButtonElement} */ (t).type = 'button';
        t.setAttribute('aria-label', `Откуда ${e.total}`);
        t.addEventListener('click', (ev) => { ev.stopPropagation(); why(e); });
        const h = el('span', 'r2-row-h');
        const kindW = many && e.tags?.[0] ? String(/** @type {any} */ (DAMAGE)[e.tags[0]] || '') : '';
        const name = kindW || KIND[e.kind] || '';
        if (name) h.append(el('span', 'r2-row-n', name));
        h.append(el('b', 'r2-v', String(e.total)));
        t.append(h);
        const m = rollMeaning(e, evs);
        if (m && !many && !rolls.slice(i + 1).some((x) => rollMeaning(x, evs) === m)) t.append(el('span', 'r2-row-m', m));
        t.append(el('small', 'r2-row-d', diceLine(e)));
        row.append(slot, t);
        list.append(row);
        return { g, slot, step, per };
      });
      // места кубиков у всех строк одной ширины: числа стоят ровным столбцом
      const wide = Math.max(...rows.map((r) => r.per * r.step));
      for (const r of rows) r.slot.style.width = `${wide}px`;
      field.append(list);
      for (const r of rows) grid(r.g, r.slot.getBoundingClientRect(), r.step, r.per);
      if (many) {
        res.append(el('span', 'r2-total-l', 'Всего'), el('b', 'r2-total', String(rolls.reduce((a, e) => a + e.total, 0))));
        const m = rollMeaning(rolls[rolls.length - 1], evs);
        if (m) res.append(el('span', 'r2-mean', m));
      }
    }
    res.classList.add('is-shown');
    // место не уместилось над панелью (бросков очень много): кубик остаётся, где лёг
    const inn = s.inner();
    return spots.filter((p) => p.sy < inn.y1 - 8);
  }

  /** Из чего сложен итог, одной-двумя строками; нажатие — «Откуда число» целиком на панели. @param {any} e */
  function sumLine(e) {
    const b = /** @type {HTMLButtonElement} */ (el('button', 'r2-sum'));
    b.type = 'button';
    b.setAttribute('aria-label', `Откуда ${e.total}`);
    const sum = (explainShort(e)[1] || '').replace(/^Итого:\s*/, '');
    // у к20 с выбором кубика — отдельной строкой, какой в счёт и почему (подробно — по нажатию)
    const off = e.dice.filter((/** @type {any} */ d) => d.off);
    if (off.length && D20.has(e.kind)) {
      const on = e.dice.find((/** @type {any} */ d) => !d.off);
      const by = e.luck ? 'Везунчик' : e.adv > 0 ? 'преимущество' : e.adv < 0 ? 'помеха' : '';
      b.append(el('span', 'r2-sum-d', `к20: ${e.dice.map((/** @type {any} */ d) => d.v).join(' и ')}${by ? ` · ${by}` : ''}, в счёт ${on?.v ?? e.nat ?? ''}`));
    }
    b.append(el('span', 'r2-sum-l', sum || diceLine(e)));
    b.addEventListener('click', (ev) => { ev.stopPropagation(); why(e); });
    return b;
  }

  /**
   * Что можно сделать с броском, когда кубики легли (зовут сразу после ctx.play, как ask). Бросок не на стекле — false.
   * @param {string} roll номер броска в журнале @param {() => any[]} list
   * @param {boolean} [stay] ответ «Мимо» не закрывает бросок: после промаха ждут умения «после промаха»
   */
  function more(roll, list, stay = false) {
    if (!open || !opts.boost || !curRolls.some((e) => e.id === roll)) return false;
    moreFn = list;
    if (stay) keep = true;
    if (landed) drawLanded();
    return true;
  }

  /**
   * Ядро поменяло бросок, что лежит на стекле (Везунчик, переброс, кость к итогу, Знамение): итог пересчитывается
   * здесь же. Новый кубик падает к лежащим (или ждёт в руке), переброшенный рука забирает. Число просто встало
   * (Знамение, «считать 20», +5) — кубики лежат, меняется только итог. Не этот бросок — false.
   * @param {any[]} events
   */
  function again(events) {
    if (!open || !landed || !t3) return false;
    const ids = new Set(curRolls.map((e) => e.id));
    const re = events.filter((e) => e.t === 'roll' && e.re && ids.has(e.id));
    if (!re.length) return false;
    const was = new Map(curRolls.map((e) => [e.id, e]));
    const rolls = curRolls.map((e) => re.find((x) => x.id === e.id) || e);
    moved = true;
    evs = events;
    hideNums(rolls);
    if (!moreThrow) {
      curRolls = rolls;
      drawLanded();
      const spots = drawSum(rolls, curGroups);
      if (spots.length) t3.place(spots);
      paint(rolls, curGroups);
      return true;
    }
    // кость умения к итогу (Любимчик богов) — свой бросок: ложится у изменённого броска
    const own = events.filter((e) => e.t === 'roll' && !e.re && e.dice?.length).flatMap((e) => e.dice.map((/** @type {any} */ d) => ({ sides: d.d, value: Math.abs(d.v) })));
    if (own.length) extra.set(String(re[0].id), [...(extra.get(String(re[0].id)) || []), ...own]);
    // переброс выпал тем же числом (8 → 8): кубик всё равно бросили заново — он падает ещё раз
    /** @type {{roll: number, die: number} | null} */
    let force = null;
    for (const e of re) {
      const old = was.get(e.id);
      const sig = (/** @type {any} */ x) => JSON.stringify([(x?.dice || []).map((/** @type {any} */ d) => [d.d, d.v, d.was]), (x?.plus || []).map((/** @type {any} */ p) => [p.d, p.v])]);
      if (!own.length && sig(e) === sig(old) && (e.re || 0) > (old?.re || 0)) {
        const n = e.dice.findIndex((/** @type {any} */ x) => x.was !== undefined);
        force = { roll: rolls.indexOf(e), die: Math.max(0, n) };
        break;
      }
    }
    settle(rolls, force);
    return true;
  }

  /**
   * Что спросить после этого броска (зовут сразу после ctx.play): кнопки вместо «Готово»; пусто — обычное «Готово».
   * @param {{n: string, main?: boolean, go: () => void}[] | null} list
   */
  function ask(list) {
    if (!open) return;
    answers = list?.length ? list : null;
    if (landed) footSet('close');
    else if (foot.dataset.st === 'wait') footSet('wait');
  }

  const api = { show, close, ask, more, again, get isOpen() { return open; } };
  // для проверок и записи видео: показать бросок без листа
  /** @type {any} */ (globalThis).APP_TRAY_WIN = api;
  return api;
}
