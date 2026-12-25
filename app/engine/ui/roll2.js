// @ts-check
// «Бросок на листе» — подача бросков (Алексей 2026-12-23: «разработай абсолютно новую версию системы
// бросков кубика, саму подачу: как это выглядит, интерфейс… по отзывам то, как реализовано в листах Арадии и Филиппа,
// людям нравится больше… И сделай это в двух вариантах: с возможностью бросить кубик самому и без возможности»).
//
// Что взято из старых листов: одно нажатие, кубик летит оттуда, где палец; лист остаётся на месте и только темнеет;
// итог одним крупным числом; под ним одной строкой, из чего он сложен. Лотка, бортов и отдельного окна нет.
// Что осталось от приложения: ядро бросает первым (честность), кубик настоящий 3D с весом (box3d.js, сцена без лотка),
// всё, что можно применить к броску, собирает ядро (tray-boost.js) и оно лежит на панели под итогом.
//
// ДО БРОСКА КУБИКА НА ЭКРАНЕ НЕТ (Алексей 2026-12-24: «когда открываешь окно бросков, у тебя тут же появляется
// кубик, и это сбивает с толку: ты его ещё не бросил, а он у тебя уже есть… лучше всего везде это убрать»). Окно
// открылось: словами, что бросят, под ними всё, чем бросок усилить, внизу «Бросить». Кубик появляется от этой кнопки.
// Не ждут кнопки только броски, до которых решать нечего: урон сразу после «Попал», к которому нечего добавить (hurry).
//
// Два режима («Настройки» → «Бросок кубика», roll-way.js), оба после «Бросить»:
//  • «Сразу результат»: кубик вылетел из-под пальца, упал, итог на экране. Преимущество от мастера, умения, вопросы
//    «Да / Нет» можно применить и к лежащему кубику. Он остаётся тем же числом, падают только недостающие кубики
//    (второй к20, к4 Благословения): это не переброс.
//  • «Бросаю сам»: рука несёт кубик от пальца к месту броска и держит; игрок смахивает его или нажимает.
//
// Сценарий по шести звеньям (скилл physical-truth-effects), движение кубика целиком в шапке box3d.js:
//  • Причина: палец нажал «Бросить» и ушёл с кнопки.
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
import { shapeFor, splitD100, SHAPES } from '../body/dice/shapes.js';
import { rollMeaning, whomRow, ROLL_NAMES } from './roll-meaning.js';
import { drawBoost, drawBoostDone, drawAfter, pairAfter, read, readLink, zoneUp } from './tray-boost.js';
import { explainRoll, explainShort } from './roll-explain.js';
import { DAMAGE } from '../format/dict.js';
import { rollWay } from './roll-way.js';
import { deedBtn, softBtn, closeBtn, linkBtn } from './buttons.js';
import { plural } from './words.js';
import { stepNode, stepSeg, stepIc, stepMark } from './steps.js';

/** Значок шага применения. @param {string} n */
const stepIcon = (n) => {
  if (n === 'Попадание') return stepIc('', '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.6"/><path d="M12 2.6v4M12 17.4v4M2.6 12h4M17.4 12h4"/>');
  if (n === 'Урон') return stepIc('', '<path d="M12 3l1.9 5.2 5-2.4-2.4 5l4.700 1.200-4.700 1.200 2.400 5-5-2.400L12 21l-1.900-5.400-5 2.400 2.400-5L2.800 11.800l4.700-1.200-2.400-5 5 2.400z"/>');
  return stepIc('chaos');
};

/** В окне броска атака названа шагом: «Попадание», потом «Урон». */
const KIND = { ...ROLL_NAMES, attack: 'Попадание' };
/** Броски к20 с выбором кубика: у них двадцатка и единица на кубике значат своё. */
const D20 = new Set(['attack', 'save', 'check', 'skill', 'init', 'conc', 'death']);
/**
 * Лучи одного заклинания по порядку (tabs/rays.js): узел шагов → что окну нужно знать о лучах.
 * @typedef {object} RayTrack
 * @property {number} n сколько лучей @property {number} cur какой сейчас бросают (с нуля)
 * @property {number | null} sel какого луча касаются, когда их бросили вместе
 * @property {number} word слово мастера у прошлого луча: преимущество или помеха остаются следующему
 * @property {boolean} dead применение закрывают: лучу, что ещё не брошен, спрашивать нечего
 * @property {(k: number) => string} name @property {(k: number) => any[]} items что можно сделать с лежащим лучом
 * @property {() => boolean} any @property {(k: number) => boolean} closed мастер уже ответил
 * @property {(i: number) => {done: boolean, now: boolean, miss?: boolean, t: string}} mark отметка на дорожке
 */
/** @type {WeakMap<HTMLElement, RayTrack>} */
export const RAYS = new WeakMap();
/** полёт числа на его место в листе; уход стекла (мс) */
const FLY_MS = 420;
const LEAVE_MS = 260;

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
 * ОКНО ПРИМЕНЕНИЯ (Алексей 2026-12-23: «когда я начинаю использовать что-то, например заклинание Палящий луч, то всё
 * должно постоянно на одном экране сохранять всё, что связано с этим заклинанием, не должно выходить с экрана на экран
 * туда-сюда… не должно быть так, что ты можешь закрыть случайно окно процесса применения… нужно предупредить, что
 * сейчас всё оборвётся, вы уверены?… не должно быть так, что две кнопки на экране делают одно и то же»).
 * Бросок, сделанный из карточки умения, заклинания или атаки, превращает это окно в окно применения: узел шагов
 * (flow) переезжает из карточки в панель под кубиками и живёт здесь до конца — попадание, ответ мастера, урон,
 * всё, что можно применить по пути. Окно не закрывается между шагами. Внизу только кнопки нынешнего шага (их даёт
 * сам шаг: каждая его кнопка .go встаёт вниз, в панели её двойника нет); «Готово» появляется, когда шаг больше
 * ничего не ждёт. Пока применение не закончено, сверху крестик: он сначала спрашивает.
 * @typedef {object} UseSpec
 * @property {HTMLElement} flow узел шагов: в нём кнопки шага (класс go); пока шаг ждёт ответа, на узле метка pend, номер шага в метке step
 * @property {string} name что применяют
 * @property {() => (HTMLElement | null)} [tile] та же плитка, что на листе
 * @property {string[]} [steps] названия шагов («Попадание», «Урон»)
 * @property {() => void} [undo] ответ «Отменить всё»: лист как до применения (кубики запомнены)
 * @property {() => void} [done] применение закончено или оборвано: закрыть карточку под окном
 */

/**
 * Сцена кубиков, созданная на этой странице последней, и её холст. Лист собирают заново, когда герой пришёл новее
 * с сервера: у нового листа своё окно бросков и своя сцена, а прежняя, чей холст убран со страницы, закрывается.
 * @type {{t3: ReturnType<typeof createTray3d>, cv: HTMLCanvasElement} | null}
 */
let lastScene = null;

/**
 * @param {HTMLElement} app корень листа (.sheet)
 * @param {{history?: () => void, back?: () => void, done?: () => void, quiet?: (on: boolean, use: boolean) => void, rules?: any, name?: (e: any) => string,
 *   boost?: {model: (spec: any) => any, apply: (spec: any, change: any, kept?: any[]) => any, play?: (cmd: any) => any}}} [opts]
 *   quiet — кубик ещё не лёг (true) или уже лёг (false): лист под окном до этого молчит об итоге
 *   (второе слово — идёт применение: карточка под окном отдала свои шаги сюда); name — как назвать бросок в заголовке; apply с третьим словом kept — применить
 *   к броску, чьи кубики уже лежат (они остаются теми же числами)
 * @returns {{show: (events: any[], spec?: any, cancel?: () => void, same?: boolean, useSpec?: UseSpec) => void, close: () => void, ask: (list: {n: string, main?: boolean, go: () => void}[] | null) => void,
 *   total: (o: {total: number, apart?: string[], plus?: string}) => void, flat: (v: number, text: string, e?: any) => boolean, mean: (text: string) => void,
 *   names: (map: Record<string, string>) => void, more: (roll: string, list: () => any[], stay?: boolean) => boolean, again: (events: any[]) => boolean, warm: () => boolean, readonly isOpen: boolean,
 *   readonly useFlow: HTMLElement | null, useDock: () => HTMLElement | null, endUse: () => void}}
 *   warm — приготовить сцену кубиков заранее, по шагу за вызов (true: осталось что готовить)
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
  const histB = /** @type {HTMLButtonElement} */ (linkBtn('История', (ev) => { ev.stopPropagation(); close(); opts.history?.(); }, 'r2-hist'));
  histB.setAttribute('aria-label', 'История бросков');
  histB.hidden = true;
  // окно применения: вместо названия — та же плитка, что везде (tile.js), рядом строка шагов, справа крестик
  const tileBox = el('div', 'r2-tile ft-new');
  tileBox.hidden = true;
  const xB = closeBtn((ev) => { ev.stopPropagation(); quitAsk(); }, 'r2-x', 'Закрыть: применение не закончено, сначала спросим');
  xB.hidden = true;
  const track = el('div', 'r2-track');
  track.setAttribute('role', 'img');
  track.hidden = true;
  head.append(title, tileBox, track, histB, xB);
  const field = el('div', 'r2-field');
  const res = el('div', 'r2-res');
  res.setAttribute('aria-live', 'polite');
  const hint = el('p', 'r2-hint');
  stage.append(head, field, res, hint);
  const panel = el('div', 'r2-panel');
  // зона «что применить к броску» — плитки и слова рисует tray-boost.js
  const zone = el('section', 'tray-zone r2-zone ft-new');
  zone.setAttribute('aria-label', 'Что можно применить к броску');
  // место шагов применения (окно применения): сюда переезжает узел шагов из карточки и живёт до конца применения
  const dock = el('section', 'r2-dock');
  dock.setAttribute('aria-label', 'Шаг применения');
  dock.hidden = true;
  const foot = el('div', 'r2-foot');
  panel.append(zone, dock, foot);
  ui.append(stage, panel);
  let cv = /** @type {HTMLCanvasElement} */ (el('canvas', 'r2-cv'));
  // вопрос «Применение не закончено» — поверх всего окна, и кубиков тоже
  const quit = el('div', 'r2-quit');
  quit.hidden = true;
  layer.append(veil, pool, ui, cv, quit);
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
  /** игрок выбирает кубики для пункта it (Усиленное заклинание): chosen — их номера, go — кнопка дела в панели */
  let picking = /** @type {null | {it: any, chosen: Set<number>, go: HTMLButtonElement}} */ (null);
  /** выбранные кубики сейчас полетят заново: `бросок:кость` — даже если выпадет то же число */
  let again3 = /** @type {Set<string> | null} */ (null);
  /** кубики, что лежат на листе */
  let lying = /** @type {any[]} */ ([]);
  /** чей это бросок среди нескольких (урон луча 1 и луча 3): номер броска → имя, его даёт шаг (names) */
  let nameOf = /** @type {Record<string, string>} */ ({});
  /** итог урона по ядру: что из брошенного в сумму не идёт (total) @type {{total: number, apart?: string[], plus?: string} | null} */
  let sumOf = null;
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
  /** идёт применение: окно не закрывается между шагами (UseSpec) */
  let use = /** @type {UseSpec | null} */ (null);
  /** шаг поменялся (нарисовал другие кнопки, ждёт или перестал ждать) — низ окна собирается заново */
  let footQ = false;
  const footSoon = () => {
    if (footQ) return;
    footQ = true;
    queueMicrotask(() => { footQ = false; if (use && open) { useFoot(); useTrack(); } });
  };
  /**
   * Касание кнопки в панели само меняет её класс (press.js: is-down, «сжалась под пальцем»). Шаг от этого другим не
   * становится, и низ окна собирать заново нельзя: айфон, увидев, что от касания на экране появились новые кнопки,
   * считает касание наведением и НАЖАТИЕ НЕ ПРИСЫЛАЕТ (WebKit, ContentChangeObserver). Так молчали «Попал / Мимо» у лучей
   * и «Мастер попросил к20» (Алексей 2026-12-24). Проверка: tests/ui/tap-ios.test.js.
   * @param {MutationRecord[]} list
   */
  const changed = (list) => {
    const bare = (/** @type {string|null} */ c) => (c || '').split(/\s+/).filter((x) => x && x !== 'is-down').sort().join(' ');
    if (list.some((m) => m.attributeName !== 'class' || bare(m.oldValue) !== bare(/** @type {Element} */ (m.target).getAttribute('class')))) footSoon();
  };
  const mo = typeof MutationObserver === 'function' ? new MutationObserver(changed) : null;

  /** Лучи, если применяют заклинание с лучами по одному. */
  const rays = () => (use && RAYS.get(use.flow)) || null;
  /** На стекле бросок попадания лучом (урон и волна в том же применении лучами не считаются). */
  const rayHit = () => !!rays() && !!cur?.cmd?.ray;
  /** Бросок ждёт кнопки «Бросить»: кубика на экране ещё нет. Функция бросает. */
  let idle = /** @type {null | (() => void)} */ (null);
  /** Не брошено: ждёт кнопки или уже в руке («бросаю сам»). */
  const inHand = () => !!idle || !!t3?.holding;

  /** Словами на пустом поле: что сейчас бросят. По числам ядра, но без единого слова о том, что выпало. */
  const idleSay = () => {
    field.querySelector('.r2-idle')?.remove();
    const mod = (/** @type {number} */ m) => (m ? ` ${m < 0 ? '−' : '+'} ${Math.abs(m)}` : '');
    const plus = (/** @type {any} */ e) => (e.plus || []).filter((/** @type {any} */ p) => p.d).map((/** @type {any} */ p) => ` ${p.v < 0 ? '−' : '+'} 1к${p.d}`).join('');
    /** @type {string[]} */
    const lines = [];
    let sub = '';
    const twenty = curRolls.filter((e) => D20.has(e.kind));
    for (const e of twenty) {
      const n = e.dice.length;
      // знамение: кубика не было, на его месте выбранное число
      const fate = e.fate === true, l = `${fate ? e.dice[0].v : `${n}к20`}${mod(e.mod)}${plus(e)}`;
      if (!lines.includes(l)) lines.push(l);
      if (fate) sub = 'число знамения вместо к20';
      if (n > 1) sub = e.adv < 0 ? 'берём меньший' : 'берём больший';
    }
    if (twenty.length > 1) sub = [`${twenty.length} ${plural(twenty.length, 'бросок', 'броска', 'бросков')}`, sub].filter(Boolean).join(', ');
    /** @type {Map<number, number>} */
    const by = new Map();
    let m = 0;
    for (const e of curRolls.filter((x) => !D20.has(x.kind))) {
      for (const d of [...e.dice, ...(e.plus || []).filter((/** @type {any} */ p) => p.d)]) by.set(d.d, (by.get(d.d) || 0) + 1);
      m += e.mod || 0;
    }
    if (by.size) lines.push([...by].map(([d, n]) => `${n}к${d}`).join(' + ') + mod(m));
    const box = el('div', 'r2-idle');
    if (rayHit()) box.append(el('span', 'r2-idle-n', rays()?.name(0)));
    for (const l of lines) box.append(el('b', '', l.replace(/ ([+−]) /g, '\u00a0$1\u00a0')));
    if (sub) box.append(el('span', '', sub));
    field.append(box);
  };

  /** Слова с пустого поля убрать. */
  const clearIdle = () => {
    field.querySelector('.r2-idle')?.remove();
    layer.classList.remove('is-idle');
  };

  /** «Бросить»: кубик появляется и летит («сразу результат») или ложится в руку («бросаю сам»). */
  const throwNow = () => {
    const go = idle;
    if (!go || !open || landed) return;
    idle = null;
    clearIdle();
    go();
  };

  /**
   * До броска решать нечего, и он идёт следом за нажатой в этом же окне кнопкой шага («Попал», «Бросить к20»):
   * второе «Бросить» было бы лишним нажатием. К к20 решать всегда есть что: слово мастера. У к20 таблицы волны (не бросок
   * героя) спросить нечего. @param {any[]} rolls
   */
  const hurry = (rolls) => {
    if (!use || rolls.some((e) => D20.has(e.kind))) return false;
    let m = null;
    try {
      m = cur && opts.boost ? opts.boost.model(cur) : null;
    } catch {
      m = null;
    }
    return !m || !(m.items || []).some((/** @type {any} */ x) => !x.pick);
  };

  /**
   * КУБИК ЕЩЁ НЕ ЛЁГ — ИТОГА НЕ ВИДНО НИГДЕ (Алексей 2026-12-23, «бросаю сам»: «там уже отображается результат броска
   * и показывает, что это мимо, хотя я ещё даже не бросил… это ужасно плохо»). Ядро бросает первым, и шаг применения
   * со словами итога уже нарисован. Поэтому, пока кубик в руке или летит, шаг в панели и его кнопки спрятаны (is-wait),
   * а лист под стеклом молчит (opts.quiet: карточка под окном спрятана, вкладка не перерисована). Лёг — всё встаёт сразу.
   * То же, пока бросок ждёт кнопки «Бросить».
   * @param {boolean} on
   */
  const quietSet = (on) => {
    if (layer.classList.contains('is-wait') === on) return;
    layer.classList.toggle('is-wait', on);
    if (!on) layer.classList.remove('is-idle');
    // «бросаю сам»: кубик в руке сколько угодно, пустого места под шаг в панели нет
    layer.classList.toggle('is-self', on && rollWay() === 'self');
    opts.quiet?.(on, !!use);
  };

  /**
   * Кнопка низа окна: дело — главная, остальное (выйти, отменить) — тихая.
   * @param {boolean} main @param {string} cls @param {string | [string, string]} text @param {() => void} go
   */
  const button = (main, cls, text, go) => (main ? deedBtn : softBtn)(text, (ev) => { ev.stopPropagation(); go(); }, cls);

  /** @param {string} [text] */
  const throwBtn = (text = 'Бросить') => button(true, 'r2-btn r2-throw', text, throwNow);

  /**
   * Кнопки внизу: до броска «Бросить» и «Отменить бросок» (кубик уже в руке — только отменить); кубик лёг — «Назад» и «Готово» или ответы на вопрос
   * («Попал / Мимо»). Пока кубик летит, те же кнопки уже стоят на местах, но ждут (не нажимаются): панель не прыгает.
   * @param {'cancel'|'wait'|'close'} st
   */
  const footSet = (st) => {
    foot.dataset.st = st;
    if (use) { useFoot(); useTrack(); return; }
    foot.replaceChildren();
    histB.hidden = st !== 'close' || !opts.history;
    if (st === 'cancel') {
      const b = button(false, 'r2-btn r2-cancel', 'Отменить бросок', () => {
        if (!inHand() || landed) return;
        const u = undo;
        undo = null;
        close();
        u?.();
      });
      b.disabled = !undo;
      if (undo || !idle) foot.append(b);
      if (idle) foot.append(throwBtn());
      return;
    }
    if (opts.back) {
      const b = button(false, 'r2-btn r2-back', 'Назад', () => {
        if (!open || !landed) return;
        close();
        opts.back?.();
      });
      b.setAttribute('aria-label', 'Назад: вернуться до броска, выпавшие кубики останутся теми же');
      foot.append(b);
    }
    if (!answers?.length) foot.append(button(false, 'r2-btn r2-done', 'Готово', leave));
    for (const a of answers || []) {
      foot.append(button(!!a.main, 'r2-btn r2-ans', a.n, () => {
        const t0 = turn;
        answers = null;
        keep = false;
        a.go();
        // ответ начал новый бросок — кубики летят на это же стекло; нет — стекло уходит, число едет в лист.
        // «Мимо» с умениями «после промаха» (more … stay) оставляет бросок: их плитки на панели, внизу «Готово»
        if (turn === t0 && open && keep) { keep = false; footSet('close'); } else if (turn === t0 && open) { flyRows(); close(); opts.done?.(); }
      }));
    }
    // пока кубик летит, кнопки ждут и выглядят ждущими: яркая кнопка, которая не отвечает, читается как зависание
    if (st === 'wait') for (const b of /** @type {HTMLButtonElement[]} */ ([...foot.children])) b.disabled = true;
  };

  const close = () => {
    if (!open) return;
    open = false;
    turn++;
    idle = null;
    quietSet(false);
    hideSt.textContent = '';
    answers = null;
    // применение ушло вместе с окном; его шаги видны, пока стекло уходит, и убираются со стеклом (useClear)
    use = null;
    mo?.disconnect();
    quit.hidden = true;
    layer.classList.remove('is-open');
    // пока стекло уходит, лист под ним уже слушает палец
    layer.classList.add('is-leaving');
    // Рука сгребает кубики за нижний край экрана, пока уходит стекло: окна нет — кубиков нет. Что бы ни было
    // с видеокартой, холст гаснет вслед за стеклом сам (is-gone в sheet.css): застывшего кадра поверх листа не останется
    t3?.gather(0.22);
    layer.classList.add('is-gone');
    setTimeout(() => {
      if (open) return;
      layer.hidden = true;
      layer.classList.remove('is-leaving', 'is-gone');
      useClear();
      t3?.clear();
    }, LEAVE_MS);
  };

  // ───────────── окно применения ─────────────
  /** Убрать следы прошлого применения из окна (окно закрыто или открывается обычным броском). */
  function useClear() {
    if (use) return;
    layer.classList.remove('is-use');
    dock.replaceChildren();
    dock.hidden = true;
    tileBox.replaceChildren();
    tileBox.hidden = true;
    title.hidden = false;
    xB.hidden = true;
    track.hidden = true;
    quit.hidden = true;
  }

  /** Бросок начал применение (или продолжает его): узел шагов переезжает в панель. @param {UseSpec} spec */
  function useStart(spec) {
    if (use?.flow === spec.flow) return;
    use = null;
    useClear();
    use = spec;
    layer.classList.add('is-use');
    dock.hidden = false;
    dock.replaceChildren(spec.flow);
    const t = spec.tile?.() || null;
    tileBox.hidden = !t;
    title.hidden = !!t;
    if (t) tileBox.replaceChildren(t);
    answers = null;
    mo?.observe(dock, { subtree: true, childList: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'disabled', 'hidden', 'data-pend', 'data-step', 'data-step-more'] });
    useTrack();
  }

  /** Шаг ещё ждёт ответа или броска: закрыть окно сейчас значило бы оборвать применение. */
  const usePend = () => !!dock.querySelector('[data-pend="1"]');

  /**
   * Низ окна применения. Кнопки нынешнего шага — те самые, что шаг нарисовал у себя (.go): в панели они спрятаны,
   * внизу стоят их двойники, нажатие передаётся настоящей кнопке. Так у каждого дела на экране ровно одна кнопка.
   * Шаг ничего не ждёт — «Готово». Кубик в руке («бросаю сам») — «Отменить бросок»: отменяет только этот бросок.
   */
  function useFoot() {
    if (!use) return;
    const st = foot.dataset.st;
    foot.replaceChildren();
    histB.hidden = true;
    const pend = usePend();
    // крестик нужен, пока применение не закончено. Кубик в руке — выход один, «Отменить бросок» (второй такой же не нужен)
    xB.hidden = st === 'cancel' || (!pend && st === 'close');
    foot.classList.remove('is-many');
    // луч ждёт: бросить его одного или все оставшиеся вместе; выйти — крестиком
    const R = rays();
    if (st === 'cancel' && idle && R && rayHit()) {
      const left = R.n - R.cur;
      xB.hidden = false;
      foot.append(throwBtn(`Бросить луч ${R.cur + 1}`));
      if (left > 1) foot.append(button(false, 'r2-btn r2-step', left === R.n ? (left === 2 ? 'Бросить оба вместе' : `Бросить все ${left} вместе`) : left === 2 ? 'Оба оставшихся вместе' : `Остальные ${left} вместе`, () => {
        if (!idle || landed) return;
        const r = opts.boost?.apply(cur, { cmd: { count: left } });
        if (!r?.no) throwNow();
      }));
      return;
    }
    if (st === 'cancel') {
      const b = button(false, 'r2-btn r2-cancel', 'Отменить бросок', () => {
        if (!inHand() || landed || !undo) return;
        const u = undo;
        undo = null;
        idle = null;
        clearIdle();
        // посреди применения окно остаётся: рука уносит кубики, шаг снова ждёт в панели
        turn++;
        t3?.gather();
        lying = [];
        curRolls = [];
        cur = null;
        clearRes();
        hint.textContent = 'Бросок отменён';
        zone.replaceChildren();
        zone.classList.remove('is-desc', 'has-why', 'is-landed');
        foot.dataset.st = 'close';
        quietSet(false);
        u();
        if (use && open) useFoot();
      });
      b.disabled = !undo;
      if (undo || !idle) foot.append(b);
      if (idle) foot.append(throwBtn());
      return;
    }
    const wait = st === 'wait';
    const gos = /** @type {HTMLButtonElement[]} */ ([...dock.querySelectorAll('button.go')]).filter((g) => !g.closest('[hidden], .fix, .ft-offer'));
    for (const g of gos) {
      const main = pend && !g.classList.contains('go-soft') && g === gos.find((x) => !x.classList.contains('go-soft'));
      const b = button(main, 'r2-btn r2-step', (g.querySelector('.use-btn-t') || g).textContent || '', () => {
        if (foot.dataset.st === 'wait' || !g.isConnected) return;
        g.click();
      });
      b.disabled = wait || g.disabled;
      foot.append(b);
    }
    if (!pend) {
      // применение дошло до конца. Нажали не то (не то зелье, не та ячейка) — «Отменить всё» рядом с «Готово»:
      // лист как до применения, кубики запомнены (то же, что «Назад» у простого броска)
      if (use.undo) {
        const u = button(false, 'r2-btn r2-undo', 'Отменить всё', () => { if (foot.dataset.st !== 'wait') useEnd('undo'); });
        u.setAttribute('aria-label', 'Отменить всё: как будто не нажимали, потраченное вернётся, кубики лягут теми же числами');
        u.disabled = wait;
        foot.append(u);
      }
      const b = button(false, 'r2-btn r2-done', 'Готово', () => { if (landed || foot.dataset.st !== 'wait') useEnd('done'); });
      b.disabled = wait;
      foot.append(b);
    }
    foot.classList.toggle('is-many', foot.children.length > 2);
  }

  let trackKey = '';
  /** Дорожка лучей: у каждого свой кружок с номером, под ним «атака», «урон», число или «мимо». @param {RayTrack} R */
  function rayTrack(R) {
    const key = 'rays' + R.n;
    if (key !== trackKey) {
      trackKey = key;
      track.replaceChildren();
      for (let i = 0; i < R.n; i++) {
        if (i) track.append(stepSeg());
        track.append(stepNode({ icon: el('b', 'ray-num', String(i + 1)), n: ' ' }));
      }
      track.classList.add('is-many');
    }
    track.hidden = false;
    const segs = track.querySelectorAll('.st-seg');
    /** @type {string[]} */
    const say = [];
    track.querySelectorAll('.st-node').forEach((b, i) => {
      const x = R.mark(i);
      stepMark(b, { now: x.now, done: x.done });
      b.classList.toggle('is-miss', !!x.miss);
      const w = b.querySelector('.st-n');
      if (w) w.textContent = x.t;
      segs[i]?.classList.toggle('is-on', x.done);
      if (x.t) say.push(`${i + 1}: ${x.t}`);
    });
    track.setAttribute('aria-label', `Лучи по порядку. ${say.join(', ')}`);
  }

  /** Дорожка шагов рядом с плиткой: где мы в применении. Та же деталь, что в повышении уровня (steps.js), только не нажимается. */
  function useTrack() {
    const R = rays();
    track.classList.toggle('is-rays', !!R);
    if (R) { rayTrack(R); return; }
    // шаг, которого не было в начале (волна дикой магии после заклинания): его называет сам узел шагов
    const more = /** @type {HTMLElement|null} */ (dock.querySelector('[data-step-more]'))?.dataset.stepMore;
    const steps = [...(use?.steps || []), ...(more ? [more] : [])];
    track.hidden = steps.length < 2;
    if (track.hidden) return;
    const at = Math.min(steps.length - 1, Number(/** @type {HTMLElement|null} */ (dock.querySelector('[data-step]'))?.dataset.step || 0));
    const done = !usePend() && foot.dataset.st === 'close';
    // шаги те же — меняются только отметки: золото доливается в желобок, а не рисуется заново
    const key = steps.join();
    if (key !== trackKey) {
      trackKey = key;
      const old = track.querySelectorAll('.st-node, .st-seg');
      // добавился шаг (волна дикой магии): прежние кружки остаются на месте
      const keep = old.length && steps.length * 2 - 1 > old.length && steps.slice(0, (old.length + 1) / 2).every((n, i) => old[i * 2].textContent === n);
      if (!keep) track.replaceChildren();
      for (let i = keep ? (old.length + 1) / 2 : 0; i < steps.length; i++) {
        if (i) track.append(stepSeg());
        track.append(stepNode({ icon: stepIcon(steps[i]), n: steps[i] }));
      }
      track.classList.toggle('is-many', steps.length > 2);
    }
    const nodes = track.querySelectorAll('.st-node');
    const segs = track.querySelectorAll('.st-seg');
    nodes.forEach((b, i) => {
      const ok = i < at || (done && i === at);
      stepMark(b, { now: i === at && !done, done: ok });
      segs[i]?.classList.toggle('is-on', i < at);
    });
    track.setAttribute('aria-label', `Шаг ${Math.min(at + 1, steps.length)} из ${steps.length}: ${steps[Math.min(at, steps.length - 1)]}`);
  }

  /**
   * Применение кончилось. done — дошли до конца («Готово»); drop — оборвали здесь (потраченное не вернётся);
   * undo — отменили всё (лист как до применения).
   * @param {'done'|'drop'|'undo'} how
   */
  function useEnd(how) {
    const u = use;
    if (!u || !open) return;
    // бросок, который так и не сделали, не тратится; спрашивать про него уже некого
    const held = idle && undo;
    const R = rays();
    if (R) R.dead = true;
    close();
    if (held && how !== 'done') held();
    if (how === 'undo') { u.undo?.(); return; }
    opts.done?.();
    u.done?.();
  }

  /** Крестик, пока применение не закончено: окно не закрывается молча — сначала вопрос, что сделать. */
  function quitAsk() {
    if (!use || !open) return;
    const card = el('div', 'r2-quit-card');
    card.setAttribute('role', 'alertdialog');
    card.setAttribute('aria-label', 'Применение не закончено');
    card.append(el('b', 'r2-quit-t', 'Применение не закончено'), el('p', 'r2-quit-p', `Вы закрываете «${use.name}», не дойдя до конца. Что сделать?`));
    card.append(button(true, 'r2-quit-b r2-quit-stay', 'Продолжить применение', () => { quit.hidden = true; }));
    if (use.undo) card.append(button(false, 'r2-quit-b r2-quit-undo', ['Отменить всё', 'Как будто не нажимали: потраченное вернётся, кубики лягут теми же числами'], () => useEnd('undo')));
    card.append(button(false, 'r2-quit-b r2-quit-drop', ['Оборвать здесь', 'Потраченное не вернётся, остальное брошено не будет'], () => useEnd('drop')));
    quit.replaceChildren(card);
    quit.hidden = false;
  }
  // название в шаге или на плитке нажали: описание открывается здесь же, в панели, а не карточкой под окном
  for (const box of [dock, tileBox]) {
    box.addEventListener('click', (e) => {
      const t = e.target instanceof Element ? /** @type {HTMLElement|null} */ (e.target.closest('[data-tip], [data-desc]')) : null;
      if (!t || !use) return;
      e.stopPropagation();
      e.preventDefault();
      readLink(zone, t, opts.rules);
    }, true);
  }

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
  /** Куда падает кубик: середина поля под названием броска (css px холста). Один кубик — прямо над своим числом. */
  const aim = (one = false) => {
    const c = cv.getBoundingClientRect();
    const f = field.getBoundingClientRect();
    return { sx: f.left + f.width / 2 - c.left, sy: f.top + f.height / 2 - c.top, rx: Math.max(24, Math.min(Math.min(f.width, 440) / 2 - 62, one ? 56 : Infinity)), ry: Math.max(14, f.height / 2 - 54) };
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
    if (!inHand()) return 'Кубик уже летит';
    if (part) return 'Сначала бросьте кубик, который в руке';
    const r = opts.boost?.apply(cur, change);
    return r?.no ? r.no.n : undefined;
  };
  /** Панель «что применить к этому броску» (режим от мастера, вопросы, умения): и до броска, и когда кубики легли. */
  const drawZone = (/** @type {any[]} */ after = []) => {
    if (!opts.boost) return after;
    try {
      model = cur ? opts.boost.model(cur) : null;
    } catch {
      model = null;
    }
    // слово мастера перешло от прошлого луча: об этом говорим, этот луч может лететь в другую цель
    const R = rays();
    if (model && R && rayHit()) model.kept = !landed && R.cur > 0 && !!R.word && model.adv === R.word;
    const rest = pairAfter(model, after);
    picking = null;
    // кубики выбирают по выпавшему: пока они в руке, пункт только назван («После броска можно»)
    if (!landed && model?.items?.some((/** @type {any} */ x) => x.pick)) {
      const late = model.items.filter((/** @type {any} */ x) => x.pick);
      model.items = model.items.filter((/** @type {any} */ x) => !x.pick);
      model.afterInfo = [...late.map((/** @type {any} */ x) => ({ n: x.n, cost: (x.cost || []).join(', '), text: x.text, src: x.osrc })), ...(model.afterInfo || [])];
      model.after = model.afterInfo.map((/** @type {any} */ x) => x.n);
    }
    drawBoost(zone, model, {
      apply: (it) => (it.pick ? applyPick() : applyNow({ add: it })),
      pick: pickOn,
      drop: (key) => applyNow({ drop: key }),
      mode: (v, o) => applyNow({ adv: v, drop: o?.drop, end: o?.end }),
      again: () => { if (landed) { drawLanded(); paint(curRolls, curGroups); drawTaps(); } else drawZone(); },
    });
    return rest;
  };

  // ───────────── выбрать кубики пальцем (Усиленное заклинание) ─────────────
  // Как в старом листе Филиппа (Алексей 2026-12-24: «там работает более интуитивно»): игрок видит, что выпало, нажимает
  // сами кубики, выбранные золотятся, кнопка говорит, сколько полетит заново. Числа остальных не меняются.

  /** Кубики, которые можно выбрать: кости урона самого заклинания по порядку, как их считает ядро (empower); of нет — любая кость урона (вдохновение). @param {string} [of] */
  const ownDice = (of) => curRolls.flatMap((e, ri) => (e.kind === 'dmg' && (of === undefined || e.of === of) ? e.dice.map((/** @type {any} */ d, /** @type {number} */ di) => ({ ri, di, v: d.v, sides: d.d, die: curGroups[ri]?.[di] })) : []));

  /** Невидимые кнопки ровно над кубиками на стекле: пока есть чем перебросить. */
  function drawTaps() {
    field.querySelector('.r2-taps')?.remove();
    const it = landed && !moved ? picking?.it || model?.items?.find((/** @type {any} */ x) => x.pick) : null;
    if (!it || !t3) return;
    const c = cv.getBoundingClientRect();
    const f = field.getBoundingClientRect();
    const at = ownDice(it.pick.of).map((o) => ({ ...o, p: o.die ? t3?.look(o.die) : null }));
    const box = el('div', 'r2-taps');
    at.forEach((o, n) => {
      if (!o.p) return;
      const p = o.p;
      // соседние кубики не делят одно место: кнопка не шире расстояния до ближайшего
      const near = Math.min(...at.filter((x, k) => k !== n && x.p).map((x) => Math.max(Math.abs(/** @type {any} */ (x.p).x - p.x), Math.abs(/** @type {any} */ (x.p).y - p.y))));
      const w = Math.max(24, Math.min(Math.max(44, p.r * 2), near));
      const b = /** @type {HTMLButtonElement} */ (el('button', 'r2-die'));
      b.type = 'button';
      if (w < 44) b.dataset.small = 'кубики лежат тесно';
      b.dataset.n = String(n);
      b.setAttribute('aria-pressed', String(!!picking?.chosen.has(n)));
      b.setAttribute('aria-label', `Кубик к${o.sides}, выпало ${o.v}: перебросить`);
      Object.assign(b.style, { left: `${p.x + c.left - f.left - w / 2}px`, top: `${p.y + c.top - f.top - w / 2}px`, width: `${w}px`, height: `${w}px` });
      b.addEventListener('click', (ev) => { ev.stopPropagation(); pickDie(n); });
      box.append(b);
    });
    field.append(box);
  }

  /** Открылся шаг выбора. @param {any} it @param {HTMLButtonElement} go */
  function pickOn(it, go) {
    picking = { it, chosen: new Set(), go };
    // у другого умения и кубики могут быть другие
    drawTaps();
    pickSay();
  }

  /** Нажали кубик на стекле: выбрать или отпустить. Шаг выбора ещё не открыт — открывается сам. @param {number} n */
  function pickDie(n) {
    if (!landed || foot.dataset.st === 'wait') return;
    const step = () => {
      const it = model?.items?.find((/** @type {any} */ x) => x.pick);
      /** @type {HTMLElement | null} */ (it && zone.querySelector(`.tb-item[data-key="${CSS.escape(it.key)}"]`))?.click();
    };
    if (!picking) step();
    // в панели открыто чтение: сначала назад к броску
    if (!picking) { drawLanded(); step(); }
    if (!picking) return;
    const { chosen, it } = picking;
    if (chosen.has(n)) chosen.delete(n);
    else {
      // выбрано уже сколько можно: новый кубик встаёт вместо выбранного первым
      if (chosen.size >= it.pick.max) chosen.delete([...chosen][0]);
      chosen.add(n);
    }
    pickSay();
  }

  /** Цвет кубиков и слова кнопки по выбору. */
  function pickSay() {
    if (!picking) return;
    const { it, chosen, go } = picking;
    paint(curRolls, curGroups);
    ownDice(it.pick.of).forEach((o, n) => { if (o.die && chosen.has(n)) t3?.tone(o.die, 'gold'); });
    for (const b of /** @type {HTMLElement[]} */ ([...field.querySelectorAll('.r2-die')])) b.setAttribute('aria-pressed', String(chosen.has(Number(b.dataset.n))));
    const k = chosen.size;
    go.textContent = k ? `Перебросить ${k} ${plural(k, 'кубик', 'кубика', 'кубиков')}` : 'Выберите кубики';
    go.disabled = !k;
  }

  /** «Перебросить»: выбранные кубики рука бросает заново, остальные лежат, как лежали. */
  function applyPick() {
    if (!picking || !picking.chosen.size) return 'Нажмите на кубики, которые перебросить';
    const { it, chosen } = picking;
    const redice = [...chosen].sort((a, b) => a - b);
    const own = ownDice(it.pick.of);
    again3 = new Set(redice.map((n) => `${own[n].ri}:${own[n].di}`));
    const no = applyNow(it.key === 'insp-die' ? { die: own[redice[0]] } : { add: { ...it, patch: { ...it.patch, redice } } });
    again3 = null;
    return no;
  }

  /** Луч лёг: только то, что книга разрешает ПОСЛЕ броска. Лучей несколько: сначала касаются нужного. */
  function rayZone() {
    const R = rays();
    if (!R) return;
    const many = curRolls.length > 1;
    zone.replaceChildren();
    zone.classList.remove('is-desc', 'has-why');
    zone.classList.add('is-landed');
    [...field.querySelectorAll('.r2-row')].forEach((x, i) => x.classList.toggle('is-sel', many && R.sel === i));
    if (many && R.sel === null) {
      zone.append(el('p', 'tb-calm', R.any() ? 'Коснитесь кубика: увидите, что ещё можно сделать с этим лучом' : 'Изменить эти броски уже нечем'));
      return;
    }
    const i = many ? /** @type {number} */ (R.sel) : 0;
    if (many) {
      zone.append(zoneUp(() => { R.sel = null; rayZone(); }, 'Ко всем лучам'));
      zone.append(el('p', 'ray-say', `${R.name(i)}: выпало ${curRolls[i]?.total}`));
    }
    const list = R.items(i).filter((it) => !moreUsed.has(it.key));
    if (!list.length) zone.append(el('p', 'tb-calm', R.closed(i) ? 'Мастер уже ответил про этот луч: менять бросок поздно' : 'Изменить этот бросок больше нечем'));
    else zone.append(el('p', 'tb-mode-l', 'Можно, пока мастер не ответил'));
    drawAfter(zone, list, playMore);
  }

  /** Панель, когда кубики легли: к тому, что меняет сам бросок, добавляется то, что можно только после него. */
  function drawLanded() {
    if (!opts.boost) return;
    if (rayHit() && curRolls[0]?.kind === 'attack') { rayZone(); return; }
    let list = /** @type {any[]} */ ([]);
    try {
      list = (moreFn?.() || []).filter((it) => !moreUsed.has(it.key));
    } catch {
      list = [];
    }
    if (moved) drawBoostDone(zone, model);
    else list = drawZone(list);
    zone.classList.add('is-landed');
    drawAfter(zone, list, playMore);
  }

  /** Применить к лежащему броску то, что бывает только после него. @param {any} it */
  function playMore(it) {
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
  }

  /** Новую сцену из-за пропавших цифр уже заводили. */
  let reborn = false;
  /**
   * Сцена кубиков создаётся заранее (warm), самое позднее при первом броске, и живёт дальше. Телефон может отнять
   * у холста рисование (приложение долго было свёрнуто) и не вернуть: тогда к новому броску сцена заводится заново
   * на новом холсте, иначе кубиков не было бы видно до перезагрузки страницы.
   */
  const scene = () => {
    unpark();
    // цифры на гранях проверяются перед каждым броском. Не вернулись и после починки — новая сцена (один раз на страницу)
    const bare = !!t3 && !t3.heal() && !reborn;
    if (t3 && !open && (t3.lost || bare)) {
      if (bare) reborn = true;
      t3.clear();
      t3.dispose();
      t3 = null;
      const fresh = /** @type {HTMLCanvasElement} */ (el('canvas', 'r2-cv'));
      cv.replaceWith(fresh);
      cv = fresh;
      warmed = false;
    }
    if (t3 || broken) return t3;
    if (lastScene && !lastScene.cv.isConnected) lastScene.t3.dispose();
    const calm = !!matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    try {
      t3 = createTray3d(cv, {
        lock: true, tilt: 0,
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
    lastScene = { t3, cv };
    // для проверок и записи видео: где кубики и что на них
    /** @type {any} */ (globalThis).APP_TRAY = t3;
    return t3;
  };

  let warmed = false;
  /** Стекло стоит за краем экрана, пока идёт подготовка (warm). */
  let parked = false;
  /** Вернуть стекло на место: подготовка кончилась или игрок уже бросает. */
  const unpark = () => {
    if (!parked) return;
    parked = false;
    layer.style.transform = '';
  };
  /**
   * Подготовка заранее: лист зовёт сюда в свободную минуту после своего показа (sheet.js), по шагу за вызов.
   * Шаг 1: сцена кубиков (программы видеокарты, картинка цифр, карта теней). Шаг 2: её первый кадр вхолостую
   * (память холста во весь экран, сетки всех кубиков), стекло в это время за краем экрана. Раньше всё это делалось
   * в миг первого нажатия на бросок, и первый бросок запинался. На экране подготовка ничего не меняет.
   * @returns {boolean} осталось что готовить
   */
  function warm() {
    if (open || broken || warmed || /** @type {any} */ (globalThis).APP_TRAY_OFF) return false;
    if (!t3) return !!scene();
    warmed = true;
    // Стекло на два кадра получает размер и слой у браузера, оставаясь за левым краем экрана: так холст узнаёт свой
    // размер, а браузер один раз заводит под него всё, что нужно для показа. На экране в эти два кадра ничего
    // не меняется, пальцы стекло не ловит.
    layer.classList.add('is-leaving');
    layer.style.transform = 'translateX(-101%)';
    parked = true;
    layer.hidden = false;
    const r = cv.getBoundingClientRect();
    t3.warm(r.width, r.height);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!parked) return;
      unpark();
      layer.hidden = true;
      layer.classList.remove('is-leaving');
    }));
    return false;
  }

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
   * Дождаться кубиков от сцены. Сцена не смогла их показать (сбой отрисовки, исключение, пустой ответ без нового
   * броска) — итог всё равно показывается: числа посчитаны ядром, и окно не остаётся открытым навсегда с ждущими кнопками.
   * @param {number} my @param {() => {done: Promise<any[]>}} start бросить или взять в руку
   * @param {(got: any[]) => void} done кубики легли @param {() => void} bare показать итог без новых кубиков
   */
  function await3(my, start, done, bare) {
    const fail = () => { if (my === turn && open && !landed) bare(); };
    try {
      start().done.then((got) => { if (my !== turn) return; if (got.length) done(got); else fail(); }, fail);
    } catch {
      fail();
    }
  }

  /**
   * На листе должны лежать кубики этих бросков. Те, что уже лежат с нужным числом, остаются; лишние рука убирает;
   * недостающие падают (режим «сразу результат») или ждут в руке (режим «бросаю сам»).
   * @param {any[]} rolls @param {Set<string> | null} [force] эти кости (`бросок:кость`) бросить заново, даже если число то же
   */
  function settle(rolls, force = null) {
    const s = /** @type {NonNullable<typeof t3>} */ (t3);
    const left = lying.slice();
    const units = unitsOf(rolls);
    // сначала каждый кубик ищет себя на своём прежнем месте: двойка первого луча остаётся у первого луча
    /** @type {Map<string, any[]>} */
    const own = new Map();
    units.forEach((us, ri) => {
      let k = 0;
      us.forEach((u, di) => {
        const ps = pieces(u);
        const was = (curGroups[ri] || []).slice(k, (k += ps.length));
        if (force?.has(`${ri}:${di}`) || !ps.every((p, n) => was[n] && left.includes(was[n]) && was[n].shape.id === p.id && was[n].value === p.value)) return;
        for (const d of was) left.splice(left.indexOf(d), 1);
        own.set(`${ri}:${di}`, was);
      });
    });
    const plan = units.map((us, ri) => us.map((u, di) => {
      if (force?.has(`${ri}:${di}`)) return { u, dice: /** @type {any[] | null} */ (null) };
      const mine = own.get(`${ri}:${di}`);
      if (mine) return { u, dice: mine };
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
    quietSet(true);
    clearRes();
    roomFor(rolls);
    // поле стало выше или ниже — нижняя стенка кубиков переезжает вместе с кромкой панели
    s.fit();
    pool.style.top = `${aim().sy}px`;
    const self = rollWay() === 'self';
    const go = { dice: fresh, from: fromPoint(), to: aim() };
    /** @param {any[]} got */
    const done = (got) => {
      if (my !== turn || !got.length) return;
      afterLand(my, rolls, groupsOf(got));
    };
    const bare = () => afterLand(my, rolls, groupsOf([]));
    if (self) {
      // прежние кубики лежат и видны: новый ждёт в руке, отменить и применить ещё что-то до его броска нельзя
      part = true;
      footSet('wait');
      hint.textContent = fresh.length > 1 ? 'Смахните новые кубики пальцем или просто нажмите' : 'Смахните новый кубик пальцем или просто нажмите';
      zone.replaceChildren(el('p', 'tb-calm', fresh.length > 1 ? 'Бросьте новые кубики' : `Бросьте новый к${fresh[0].sides}`));
      zone.classList.remove('is-desc', 'has-why', 'is-landed');
      await3(my, () => s.hold({ ...go, stay: true }), done, bare);
    } else {
      footSet('wait');
      hint.textContent = '';
      await3(my, () => s.toss({ ...go, keep: true }), done, bare);
    }
  }

  /**
   * Место кубикам до броска, чтобы панель под ними не прыгала, когда они лягут: поле ровно под эти броски. Один кубик —
   * низкое поле (Алексей 2026-12-23: «поле для броска можно сузить в пользу нижнего поля»), горсть — выше.
   * @param {any[]} rolls
   */
  const roomFor = (rolls) => {
    const s = /** @type {NonNullable<typeof t3>} */ (t3);
    const sets = unitsOf(rolls).map((us) => us.flatMap((u) => (u.sides === 100 ? ['d10t', 'd10u'] : [shapeFor(u.sides).id])));
    const R = s.sizeFor(sets.flat().length);
    const fw = Math.min(field.clientWidth, 440);
    const rows = rolls.length > 1;
    const two = pairs(rolls);
    let h = 0;
    let half = 0;
    let lines = 0;
    for (const set of sets) {
      const step = Math.max(8, ...set.map((id) => { const f = SHAPES[id]; return R * f.size * (f.rCol || 1); })) * 2.05 + 6;
      const k = Math.ceil(set.length / Math.max(1, Math.floor((rows ? fw * 0.5 : fw) / step))) || 1;
      const row = Math.max(rows ? 50 : 0, k * step);
      if (two && set.length === 1) {
        // пара бросков в одной строке: место занимает только первый из двух
        half = 1 - half;
        if (!half) continue;
      } else half = 0;
      h += row;
      lines++;
    }
    stage.classList.toggle('is-rows', rows);
    field.style.minHeight = rows ? `${Math.ceil(h + 12 + 6 * (lines - 1))}px` : h + 8 > field.clientHeight ? `${Math.ceil(h + 8)}px` : '';
  };

  /**
   * Лучи одного заклинания (три и больше бросков атаки разом) стоят по два в строке: иначе они занимали две трети
   * экрана, а нижнему полю с ответами «попал / мимо» места не хватало. Луч с двумя кубиками занимает строку целиком.
   * Так же урон одного заклинания больше чем пятью бросками (семь стрел волны дикой магии): иначе строки уходят под панель.
   * @param {any[]} rolls
   */
  const pairs = (rolls) => {
    if (rolls.length > 2 && rolls.every((e) => e.kind === 'attack')) return true;
    const dmg = rolls.filter((e) => e.kind !== 'surge-table'); // к100 волны лежит на том же столе, отдельной строкой
    return dmg.length > 5 && dmg.every((e) => e.kind === 'dmg' && e.of === dmg[0].of);
  };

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
   * @param {UseSpec} [useSpec] бросок идёт из карточки с шагами применения: окно становится окном применения
   */
  function show(events, spec, cancel, same = false, useSpec) {
    // кости, переброшенные той же командой (Усиленное заклинание), ядро присылает вторым событием того же броска: бросок
    // один, и берётся его последний вид. Раньше он вставал на лист дважды, и «Всего» считало лишнее
    /** @type {Map<string, any>} */
    const last = new Map();
    for (const e of events) if (e.t === 'roll' && e.dice?.length) last.set(String(e.id), e);
    const rolls = [...last.values()];
    // проверки экранов жмут броски подряд: там показ бросков выключен (tests/helpers/browser.js)
    if (!rolls.length || broken || /** @type {any} */ (globalThis).APP_TRAY_OFF) return;
    layer.hidden = false;
    const s = scene();
    if (!s) return;
    if (useSpec) useStart(useSpec);
    else if (!use && !open) useClear();
    evs = events;
    hideNums(rolls);
    // к ещё не брошенному кубику применили умение: та же горсть в руке, новые числа, лишние и новые кубики рукой
    if (spec?.redo && open && (s.holding || idle) && !landed) {
      const my = ++turn;
      cur = spec;
      curRolls = rolls;
      if (idle) {
        idle = thrower(my, rolls, same);
        roomFor(rolls);
        drawZone();
        idleSay();
        return;
      }
      drawZone();
      const dice = unitsOf(rolls).flat();
      await3(my, () => s.hold({ dice, keep: true }), (got) => {
        let k = 0;
        afterLand(my, rolls, unitsOf(rolls).map((us) => us.flatMap((u) => got.slice(k, (k += u.sides === 100 ? 2 : 1)))));
      }, () => afterLand(my, rolls, rolls.map(() => [])));
      return;
    }
    // к лежащему броску применили то, что «до броска» (преимущество от мастера, умение, ответ «Да»): кубики остаются
    if (spec?.redo && open && landed && lying.length) {
      cur = spec;
      settle(rolls, again3);
      return;
    }
    // новый бросок
    const my = ++turn;
    idle = null;
    landed = false;
    quietSet(true);
    moved = false;
    part = false;
    answers = null;
    moreFn = null;
    moreUsed = new Set();
    extra = new Map();
    nameOf = {};
    sumOf = null;
    curRolls = rolls;
    curGroups = [];
    undo = cancel || null;
    cur = spec || null;
    clearRes();
    // окно применения без плитки (атака призванного): сверху что применяют, а не название отдельного броска
    title.textContent = (use && !tileBox.firstChild ? use.name : '') || opts.name?.(rolls[0]) || KIND[rolls[0].kind] || 'Бросок';
    zone.replaceChildren();
    zone.classList.remove('is-desc', 'has-why', 'is-landed');
    layer.classList.remove('is-leaving', 'is-gone');
    if (!open) {
      open = true;
      requestAnimationFrame(() => requestAnimationFrame(() => { if (open) layer.classList.add('is-open'); }));
    }
    roomFor(rolls);
    // размер холста и стенки берутся сразу (слой только что показан)
    s.fit();
    pool.style.top = `${aim(true).sy}px`;
    // прежние кубики этого окна (к20 атаки перед уроном) рука сгребает
    s.gather();
    lying = [];
    const go = thrower(my, rolls, same);
    if (hurry(rolls)) { go(); return; }
    idle = go;
    layer.classList.add('is-idle');
    footSet('cancel');
    drawZone();
    hint.textContent = '';
    idleSay();
  }

  /**
   * Сам бросок: кубики вылетают из-под пальца («сразу результат») или рука держит их у места броска («бросаю сам»).
   * @param {number} my @param {any[]} rolls @param {boolean} same @returns {() => void}
   */
  const thrower = (my, rolls, same) => () => {
    const s = t3;
    if (!s || my !== turn) return;
    const dice = unitsOf(rolls).flat();
    /** @param {any[]} got */
    const done = (got) => {
      if (my !== turn || !got.length) return;
      let k = 0;
      afterLand(my, rolls, unitsOf(rolls).map((us) => us.flatMap((u) => got.slice(k, (k += u.sides === 100 ? 2 : 1)))));
    };
    const bare = () => afterLand(my, rolls, rolls.map(() => []));
    const self = rollWay() === 'self';
    // панель и кнопки стоят на местах сразу; нажимаются, когда кубик ляжет. Размеры — до броска: по ним летит кубик
    footSet(self ? 'cancel' : 'wait');
    drawZone();
    if (!self) zone.classList.add('is-landed');
    s.fit();
    const to = aim(dice.length === 1);
    pool.style.top = `${to.sy}px`;
    if (self) {
      hint.textContent = same ? 'Кубики те же, что до «Назад»: лягут так же. Смахните или нажмите' : dice.length > 1 ? 'Смахните кубики пальцем или просто нажмите' : 'Смахните кубик пальцем или просто нажмите';
      await3(my, () => s.hold({ dice, from: fromPoint(), to, stay: true }), done, bare);
    } else {
      hint.textContent = same ? 'Кубики те же, что до «Назад»' : '';
      await3(my, () => s.toss({ dice, from: fromPoint(), to, keep: true }), done, bare);
    }
  };

  /**
   * Кубики легли: итог, панель, цвет кубиков.
   * @param {number} my @param {any[]} rolls @param {any[][]} groups кубики по броскам
   */
  function afterLand(my, rolls, groups) {
    if (my !== turn || !t3) return;
    landed = true;
    quietSet(false);
    part = false;
    const R = rays();
    if (R && rayHit()) R.word = cur.adv ?? cur.cmd.adv ?? 0;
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
    // кнопки над кубиками встают, когда рука разложила их по местам
    if (spots.length) t3.place(spots).then(() => { if (my === turn && open && landed) drawTaps(); });
    else drawTaps();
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
    // переброшенная кость урона помнит, сколько на ней было
    const on = e.dice.filter((/** @type {any} */ d) => !d.off).map((/** @type {any} */ d) => (e.kind === 'dmg' && d.was !== undefined ? `${d.v} (было ${d.was})` : d.v));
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
      const line = el('div', 'r2-line');
      line.append(total);
      const m = rollMeaning(e, evs);
      if (m) line.append(el('span', 'r2-mean', m));
      res.append(line, sumLine(e));
    } else {
      // несколько бросков урона (оружие и кара, Скрытая атака): под ними общий итог — его и называть мастеру;
      // так же кости хитов на отдыхе и лечение несколькими костями
      const many = sums(rolls);
      field.classList.add('is-rows');
      field.style.height = 'auto';
      const two = pairs(rolls);
      const list = el('div', 'r2-rows' + (two ? ' is-two' : ''));
      const rows = rolls.map((e, i) => {
        const g = groups[i] || [];
        const row = el('div', 'r2-row' + (two && g.length > 1 ? ' is-wide' : ''));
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
        const R = rayHit() && e.kind === 'attack' ? rays() : null;
        // лучи вместе: касание кубика или числа открывает, что ещё можно сделать с этим лучом
        const pickRay = () => {
          if (!R || !landed) return;
          R.sel = R.sel === i ? null : i;
          rayZone();
        };
        if (R) {
          row.classList.add('is-ray');
          slot.addEventListener('click', (ev) => { ev.stopPropagation(); pickRay(); });
          t.setAttribute('aria-label', `${R.name(i)}: ${e.total}. Что с ним можно сделать`);
        }
        t.addEventListener('click', (ev) => { ev.stopPropagation(); if (R) pickRay(); else why(e); });
        const h = el('span', 'r2-row-h');
        const name = R ? R.name(i) : rowName(e, many);
        if (name && (!two || R)) h.append(el('span', 'r2-row-n', name));
        h.append(el('b', 'r2-v', String(e.total)));
        t.append(h);
        const m = rollMeaning(e, evs);
        if (m && !many && !two && !rolls.slice(i + 1).some((x) => rollMeaning(x, evs) === m)) t.append(el('span', 'r2-row-m', m));
        t.append(el('small', 'r2-row-d', diceLine(e)));
        row.append(slot, t);
        list.append(row);
        return { g, slot, step, per };
      });
      // места кубиков у всех строк одной ширины: числа стоят ровным столбцом
      const even = two ? rows.filter((r) => r.g.length < 2) : rows;
      const wide = Math.max(...even.map((r) => r.per * r.step));
      for (const r of even) r.slot.style.width = `${wide}px`;
      field.append(list);
      for (const r of rows) grid(r.g, r.slot.getBoundingClientRect(), r.step, r.per);
      if (many) {
        const line = el('div', 'r2-line');
        line.append(el('span', 'r2-total-l', 'Всего'), el('b', 'r2-total', String(rolls.reduce((a, e) => a + e.total, 0))));
        res.append(line);
        const m = rollMeaning(rolls[rolls.length - 1], evs);
        if (m) line.append(el('span', 'r2-mean', m));
      } else if (two) {
        // что значат числа, у всех лучей одно и то же: одной строкой под ними
        const m = rollMeaning(rolls[rolls.length - 1], evs);
        if (m) res.append(el('span', 'r2-mean is-all', m));
      }
    }
    drawTotal();
    res.classList.add('is-shown');
    // место не уместилось над панелью (бросков очень много): кубик остаётся, где лёг
    s.fit();
    const inn = s.inner();
    return spots.filter((p) => p.sy < inn.y1 - 8);
  }

  /** Броски, у которых важна сумма, а не каждый сам по себе: урон, лечение, кости хитов. @param {any[]} rolls */
  const sums = (rolls) => ['dmg', 'heal', 'hd'].some((k) => rolls.every((e) => e.kind === k));

  /** Имя строки, когда бросков несколько: вид урона или броска, у лучей — ещё и какой это луч. @param {any} e @param {boolean} many все броски — урон */
  function rowName(e, many) {
    if (many && whomRow(e)) return whomRow(e);
    const what = (many && e.tags?.[0] ? String(/** @type {any} */ (DAMAGE)[e.tags[0]] || '') : '') || KIND[e.kind] || 'Кость';
    const away = many && (sumOf?.apart || []).includes(String(e.id)) ? ', отдельно' : '';
    let own = nameOf[String(e.id)];
    // просто кость (Знамение: три к20 подряд): какая по счёту, слово «кость» ничего не добавляет
    if (!KIND[e.kind]) return own || (curRolls.length > 1 ? `Кубик ${curRolls.findIndex((x) => x.id === e.id) + 1}` : what);
    // два броска одного вида урона (меч и приём, две кары): чей второй, говорит имя умения
    if (!own && many && curRolls.some((x) => x !== e && x.tags?.[0] === e.tags?.[0])) own = opts.rules?.acts?.get?.(e.of)?.a?.n || '';
    return (own ? `${own}, ${what.charAt(0).toLowerCase()}${what.slice(1)}` : what) + away;
  }

  /**
   * Итог урона по ядру (зовут сразу после ctx.play, как ask): отдельный урон (Град шипов, Широкий удар) в сумму удара не
   * идёт, у Стрелы-молнии при промахе идёт половина, Проклятие прибавляет без кубика. Мастеру называют именно этот итог.
   * @param {{total: number, apart?: string[], plus?: string}} o
   */
  function total(o) {
    if (!open) return;
    sumOf = o;
    if (landed) drawTotal();
  }

  /** Поправить итог на стекле по ядру: «Всего», строки отдельного урона. */
  function drawTotal() {
    const o = sumOf;
    if (!o || !curRolls.length || !sums(curRolls)) return;
    for (const row of /** @type {HTMLElement[]} */ ([...field.querySelectorAll('.r2-row')])) {
      const e = curRolls.find((x) => String(x.id) === row.dataset.ids);
      const n = row.querySelector('.r2-row-n');
      if (e && n) n.textContent = rowName(e, true);
    }
    const all = res.querySelector('.r2-total');
    if (!all) return;
    if (curRolls.length > 1) all.textContent = String(o.total);
    else if (o.total !== curRolls[0].total && !(o.apart || []).includes(String(curRolls[0].id))) {
      res.querySelector('.r2-all')?.remove();
      res.append(el('span', 'r2-all', `Всего ${o.total}${o.plus ? `: ${o.plus}` : ''}`));
    }
  }

  /**
   * Урон без единого кубика (кулак: 1 + Сила): прежние кубики рука убирает, число встаёт крупно на их место — иначе
   * на стекле остаётся бросок попадания с вопросом «попали или нет», и сколько урона, не видно нигде.
   * @param {number} v @param {string} text что значит число @param {any} [e] запись броска из журнала (из чего сложено)
   * @returns {boolean} встало ли (окно применения открыто)
   */
  function flat(v, text, e) {
    if (!open || !use || !t3 || broken) return false;
    turn++;
    idle = null;
    landed = true;
    part = false;
    undo = null;
    moreFn = null;
    cur = null;
    quietSet(false);
    t3.drop(lying);
    lying = [];
    curRolls = [];
    curGroups = [];
    sumOf = null;
    clearRes();
    field.style.minHeight = '';
    stage.classList.remove('is-rows');
    hint.textContent = '';
    const line = el('div', 'r2-line');
    line.append(el('b', 'r2-total r2-v', String(v)), el('span', 'r2-mean', text));
    res.append(line);
    if (e) {
      const from = sumLine(e);
      // «0 + 1 = 1»: нуля от кубиков в сумме нет, кубиков не было
      const l = from.querySelector('.r2-sum-l');
      if (l) l.textContent = (l.textContent || '').replace(/^0\s*\+\s*/, '');
      res.append(from);
    }
    res.classList.add('is-shown');
    zone.replaceChildren(el('p', 'tb-calm', 'Кубиков у этого урона нет: число всегда одно'));
    zone.classList.remove('is-desc', 'has-why');
    zone.classList.add('is-landed');
    footSet('close');
    t3.fit();
    return true;
  }

  /** Мастер ответил: вопрос «попали или нет» под числом сменяется ответом. @param {string} text */
  function mean(text) {
    if (!open || !landed) return;
    const m = res.querySelector('.r2-mean');
    if (m) m.textContent = text;
  }

  /** Чей это бросок среди нескольких (зовут сразу после ctx.play, как ask). @param {Record<string, string>} map номер броска → «Луч 2» */
  function names(map) {
    if (!open) return;
    nameOf = map;
    if (!landed) return;
    const many = sums(curRolls);
    for (const row of /** @type {HTMLElement[]} */ ([...field.querySelectorAll('.r2-row')])) {
      const e = curRolls.find((x) => String(x.id) === row.dataset.ids);
      const n = row.querySelector('.r2-row-n');
      if (e && n) n.textContent = rowName(e, many);
    }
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
    // «13» под числом 13 ничего не объясняет (разные кости без прибавок): тогда по кубикам, «к8, к6: 5 + 5 + 3»
    // ноль без кубиков (кулак слабого героя: 1 + Сила −1) раскладывать не на что: строки нет, «Откуда число» — нажатием
    const line = sum && sum !== String(e.total) ? sum : e.dice.length ? diceLine(e) : '';
    b.append(el('span', 'r2-sum-l', line || 'откуда число'));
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
    /** @type {Set<string> | null} */
    let force = null;
    for (const e of re) {
      const old = was.get(e.id);
      const sig = (/** @type {any} */ x) => JSON.stringify([(x?.dice || []).map((/** @type {any} */ d) => [d.d, d.v, d.was]), (x?.plus || []).map((/** @type {any} */ p) => [p.d, p.v])]);
      if (own.length || (e.re || 0) <= (old?.re || 0)) continue;
      // первый переброс тем же числом: кость та же, число то же, но у неё появилось «было» — её бросили заново
      const same = e.dice.findIndex((/** @type {any} */ x, /** @type {number} */ i) => {
        const o = old?.dice?.[i];
        return !!o && x.was !== undefined && o.d === x.d && o.v === x.v && o.was !== x.was;
      });
      if (same >= 0 || sig(e) === sig(old)) {
        const n = same >= 0 ? same : e.dice.findIndex((/** @type {any} */ x) => x.was !== undefined);
        force = new Set([`${rolls.indexOf(e)}:${Math.max(0, n)}`]);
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
    // окно применения: кнопки ответа уже стоят внизу — их дал сам шаг (useFoot), вторые такие же не нужны
    if (use) return;
    answers = list?.length ? list : null;
    if (landed) footSet('close');
    else if (foot.dataset.st === 'wait') footSet('wait');
  }

  const api = {
    show, close, ask, names, total, flat, mean, more, again, warm,
    get isOpen() { return open; },
    /** узел шагов применения, которое сейчас идёт в окне */
    get useFlow() { return open && use ? use.flow : null; },
    /** место шагов в панели, если идёт применение (умение дорисовывает итог сюда) */
    useDock: () => (open && use ? dock : null),
    /** применение ушло на другую карточку или карточку закрыли: окно уходит без вопросов */
    endUse: () => { if (use) close(); },
  };
  // для проверок и записи видео: показать бросок без листа
  /** @type {any} */ (globalThis).APP_TRAY_WIN = api;
  return api;
}
