// @ts-check
// «ЛИСТ — ЭТО СТОЛ, КАРТОЧКА — В РУКЕ»: подача бросков, придуманная заново (Алексей 2026-12-25: «представить, что
// есть всё, даже сам код бросков, а внешне подачи просто не существует… чтобы было максимально логично, чувствовалось
// естественным продолжением»). Кости бросает ядро, числа, правила и шаги прежние; здесь только то, что видит игрок.
//
// Отдельного окна броска нет. Есть лист (стол), карточка, которую открыли (она в руке), и кубик.
//  1. Бросок начинается с той самой карточки, которую читают: внизу её то, что решают ДО броска, и одна кнопка,
//     которая говорит, что полетит: «Бросить 1к20 + 6».
//  2. Нажали: рука опускает карточку к нижнему краю (видна только её шапка: что применяют и на каком шаге),
//     кубик вылетает из-под пальца и падает на сам лист, крупный, посередине.
//  3. Лёг: под ним итог одним большим числом. Карточка поднимается обратно, на ней уже другое: что сказал мастер
//     и что ещё можно сделать с этим броском. Число встаёт в дорожку шагов и остаётся там до конца.
//  4. «Попал»: из-под этой же кнопки летят кубики урона. Высота карточки ровно по содержимому.
//
// Шесть звеньев (скилл physical-truth-effects)
//  причина     палец нажал «Бросить» (или толкнул кнопку вверх: чем резче, тем выше подлёт);
//  носитель    кубик, который был под пальцем; карточку в тот же миг опускает та же рука;
//  контакт     точка, где кубик ударил о лист;
//  материал    лист жёсткий и лежит на столе, плитки на нём лежат свободно: от удара ближние подскакивают на
//              несколько точек, дальние меньше и позже (толчок идёт по листу от места удара);
//  последствие кубик отскочил, докатился и лёг; число вышло из-под него; двадцатка золотая, единица красная;
//  возврат     плитки легли, карточка снова в руке, «Готово» сгребает кубики и открывает лист.
// До «Бросить» кубика на экране нет; пока он летит, итога нет нигде; ничего не мигает и не блестит.

import { createTray3d } from '../body/dice/box3d.js';
import { shapeFor, splitD100, SHAPES } from '../body/dice/shapes.js';
import { rollMeaning, whomRow, ROLL_NAMES } from './roll-meaning.js';
import { drawBoost, drawBoostDone, drawAfter, pairAfter, read, readLink, zoneUp } from './tray-boost.js';
import { explainRoll, explainShort, luckyLine } from './roll-explain.js';
import { DAMAGE } from '../format/dict.js';
import { rollWay } from './roll-way.js';
import { diceWay } from './dice-way.js';
import { deedBtn, softBtn, closeBtn, linkBtn } from './buttons.js';
import { advSwitch } from './kit.js';
import { plural } from './words.js';
import { stepNode, stepSeg, stepIc, stepMark } from './steps.js';
import { formula, dressThrow, flick } from './throw-card.js';
import { mountRollFx } from './roll-fx/index.js';

/** Значок шага применения. @param {string} n */
const stepIcon = (n) => {
  if (n === 'Попадание') return stepIc('', '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.6"/><path d="M12 2.6v4M12 17.4v4M2.6 12h4M17.4 12h4"/>');
  if (n === 'Урон') return stepIc('', '<path d="M12 3l1.9 5.2 5-2.4-2.4 5l4.700 1.200-4.700 1.200 2.400 5-5-2.400L12 21l-1.900-5.400-5 2.400 2.400-5L2.800 11.800l4.700-1.200-2.400-5 5 2.400z"/>');
  return stepIc('chaos');
};

/** В окне броска атака названа шагом: «Попадание», потом «Урон». */
const KIND = { ...ROLL_NAMES, attack: 'Попадание' };
/** Название окна, когда кубиков этого вида несколько: у каждого своя строка «Кость хитов», а окно про все. */
const KINDS = /** @type {Record<string, string>} */ ({ hd: 'Кости хитов', charges: 'Заряды вещей' });
/** Броски к20 с выбором кубика: у них двадцатка и единица на кубике значат своё. */
const D20 = new Set(['attack', 'save', 'check', 'skill', 'init', 'conc', 'death']);
/**
 * Лучи одного заклинания по порядку (tabs/rays.js): узел шагов → что окну нужно знать о лучах.
 * @typedef {object} RayTrack
 * @property {number} n сколько лучей @property {number} cur какой сейчас бросают (с нуля)
 * @property {number | null} sel какого луча касаются, когда их бросили вместе
 * @property {number} word слово мастера у прошлого луча: преимущество или помеха остаются следующему
 * @property {boolean} dead применение закрывают: лучу, что ещё не брошен, спрашивать нечего
 * @property {boolean} [twin] это не лучи, а две цели «Удвоенного заклинания»: слова про цель
 * @property {(i: number) => string} one что бросают, для кнопки: «луч 2», «по цели 2» @property {(k: number) => string} name @property {(k: number) => any[]} items что можно сделать с лежащим лучом
 * @property {() => boolean} any @property {(k: number) => boolean} closed мастер уже ответил
 * @property {(i: number) => {done: boolean, now: boolean, miss?: boolean, t: string}} mark отметка на дорожке
 * @property {(k: number) => any} roll бросок луча @property {() => number} at про какой луч сейчас карточка (по счёту заклинания)
 * @property {(k: number) => string} say что решено про луч: «попал», «мимо», «крит» или пусто
 * @property {(k: number) => void} tap коснулись кубика луча: карточка про него
 */
/** @type {WeakMap<HTMLElement, RayTrack>} */
export const RAYS = new WeakMap();

/** в строке урона кубики занимают не больше этой доли ширины: справа число */
const WIDE = 0.56;
/** высота итога: число, смысл и строка «из чего» под одним броском; «Всего» под строками урона */
const RES_H = 108;
const ROWS_H = 58;
const LEAVE_MS = 260;
/** За сколько последний кубик укатывается за край экрана («Разбегаются»). */
const RUN_MS = 1100;
/** Знаки уходящего окна. */
const LEAVING = ['is-leaving', 'is-run', 'is-fade', 'is-bare'];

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
 * @property {(slot?: number) => (HTMLElement | null)} [tile] та же плитка, что на листе; slot — круг ячейки, которой наложили
 * @property {number} [slot]
 * @property {string[]} [steps] названия шагов («Попадание», «Урон»)
 * @property {() => void} [undo] ответ «Отменить всё»: лист как до применения (кубики запомнены)
 * @property {() => void} [done] применение закончено или оборвано: закрыть карточку под окном
 */

/**
 * «Применение не закончено»: один и тот же вопрос, когда его закрывают крестиком и когда приложение закрылось само
 * (sheet.js askLeft). @param {string} text что случилось @param {string | [string, string]} stay как назвать «Продолжить»
 * @param {{stay: () => void, undo?: () => void, drop: () => void}} on
 */
export function quitCard(text, stay, on) {
  const card = el('div', 'r2-quit-card');
  card.setAttribute('role', 'alertdialog');
  card.setAttribute('aria-label', 'Применение не закончено');
  const tap = (/** @type {() => void} */ f) => (/** @type {Event} */ e) => { e.stopPropagation(); f(); };
  card.append(el('b', 'r2-quit-t', 'Применение не закончено'), el('p', 'r2-quit-p', text), deedBtn(stay, tap(on.stay), 'r2-quit-b r2-quit-stay'));
  if (on.undo) card.append(softBtn(['Отменить всё', 'Как будто не нажимали: потраченное вернётся, кубики лягут теми же числами'], tap(on.undo), 'r2-quit-b r2-quit-undo'));
  card.append(softBtn(['Оборвать здесь', 'Потраченное не вернётся, остальное брошено не будет'], tap(on.drop), 'r2-quit-b r2-quit-drop'));
  return card;
}

/**
 * Сцена кубиков, созданная на этой странице последней, и её холст. Лист собирают заново, когда герой пришёл новее
 * с сервера: у нового листа своё окно бросков и своя сцена, а прежняя, чей холст убран со страницы, закрывается.
 * @type {{t3: ReturnType<typeof createTray3d>, cv: HTMLCanvasElement} | null}
 */
let lastScene = null;

/**
 * @param {HTMLElement} app корень листа (.sheet)
 * after — что напомнить под числом одного броска (ui/remind.js: «выпала 20 на спасброске»)
 * @param {{after?: (box: HTMLElement, e: any) => void, history?: () => void, active?: () => string[], back?: () => void, done?: () => void, quiet?: (on: boolean, use: boolean) => void, rules?: any, name?: (e: any) => string,
 *   boost?: {model: (spec: any) => any, apply: (spec: any, change: any, kept?: any[]) => any, play?: (cmd: any) => any}}} [opts]
 *   quiet — кубик ещё не лёг (true) или уже лёг (false): лист под окном до этого молчит об итоге
 *   (второе слово — идёт применение: карточка под окном отдала свои шаги сюда); name — как назвать бросок в заголовке; apply с третьим словом kept — применить
 *   к броску, чьи кубики уже лежат (они остаются теми же числами)
 * @returns {{show: (events: any[], spec?: any, cancel?: () => void, same?: boolean, useSpec?: UseSpec) => void, close: () => void, ask: (list: {n: string, main?: boolean, go: () => void}[] | null) => void,
 *   total: (o: {total: number, apart?: string[], plus?: string}) => void, flat: (v: number, text: string, e?: any) => boolean, mean: (text: string) => void,
 *   names: (map: Record<string, string>) => void, more: (roll: string, list: () => any[], stay?: boolean) => boolean, again: (events: any[], cmd?: any) => boolean, warm: () => boolean, readonly isOpen: boolean,
 *   alone: (play: () => void, then: (e: any) => void) => void, arm: (was: {node: HTMLElement, rect: DOMRect} | null) => void, fire: (list: any[], k: number) => void, together: () => void, cause: (w: string) => void,
 *   readonly useFlow: HTMLElement | null, useDock: () => HTMLElement | null, endUse: () => void}}
 *   warm — приготовить сцену кубиков заранее, по шагу за вызов (true: осталось что готовить)
 */
export function mountRoll2(app, opts = {}) {
  const layer = el('div', 'r2-layer r3');
  layer.hidden = true;
  layer.setAttribute('role', 'dialog');
  layer.setAttribute('aria-label', 'Бросок');
  const veil = el('div', 'r2-veil');
  const pool = el('div', 'r2-pool');
  // полоса скина над столом стоит вне `ui`: лист вздрагивает от кубика, она нет
  const top = el('i', 'r2-top');
  const ui = el('div', 'r2-ui');
  const stage = el('div', 'r2-stage');
  const head = el('header', 'r2-head');
  const title = el('b', 'r2-title');
  // единственный вход в историю бросков: в шапке карточки, когда простой бросок лёг
  const histB = /** @type {HTMLButtonElement} */ (linkBtn('История', (ev) => { ev.stopPropagation(); close(); opts.history?.(); }, 'r2-hist'));
  histB.setAttribute('aria-label', 'История бросков');
  histB.hidden = true;
  // окно применения: вместо названия — та же плитка, что везде (tile.js), рядом строка шагов, справа крестик
  const tileBox = el('div', 'r2-tile ft-new');
  tileBox.hidden = true;
  const xB = closeBtn((ev) => { ev.stopPropagation(); xTap(); }, 'r2-x', 'Закрыть');
  xB.hidden = true;
  const track = el('div', 'r2-track');
  track.setAttribute('role', 'img');
  track.hidden = true;
  head.append(title, tileBox, track, histB, xB);
  const field = el('div', 'r2-field');
  const res = el('div', 'r2-res');
  res.setAttribute('aria-live', 'polite');
  const hint = el('p', 'r2-hint');
  stage.append(field, res, hint);
  const panel = el('div', 'r2-panel r3-card');
  const plate = el('i', 'r3-plate');
  // зона «что применить к броску» — плитки и слова рисует tray-boost.js
  const zone = el('section', 'tray-zone r2-zone ft-new');
  zone.setAttribute('aria-label', 'Что можно применить к броску');
  // место шагов применения (окно применения): сюда переезжает узел шагов из карточки и живёт до конца применения
  const dock = el('section', 'r2-dock');
  dock.setAttribute('aria-label', 'Шаг применения');
  dock.hidden = true;
  const foot = el('div', 'r2-foot');
  panel.append(plate, head, zone, dock, foot);
  ui.append(stage, panel);
  let cv = /** @type {HTMLCanvasElement} */ (el('canvas', 'r2-cv'));
  // вопрос «Применение не закончено» — поверх всего окна, и кубиков тоже
  const quit = el('div', 'r2-quit');
  quit.hidden = true;
  layer.append(veil, pool, top, ui, cv, quit);
  // пока бросок на стекле, его число в листе под ним спрятано; окно закрыли — оно на месте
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
  /** которое по счёту закрытие: прежнее, ещё не доигравшее, не прячет новое окно */
  let shut = 0;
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
  let picking = /** @type {null | {it: any, chosen: Set<string>, go: HTMLButtonElement}} */ (null);
  /** выбранные кубики сейчас полетят заново: `бросок:кость` — даже если выпадет то же число */
  let again3 = /** @type {Set<string> | null} */ (null);
  /** кубики, что лежат на листе */
  let lying = /** @type {any[]} */ ([]);
  /** чей это бросок среди нескольких (урон луча 1 и луча 3): номер броска → имя, его даёт шаг (names) */
  let nameOf = /** @type {Record<string, string>} */ ({});
  /** итог урона по ядру: что из брошенного в сумму не идёт (total) @type {{total: number, apart?: string[], plus?: string, late?: string} | null} */
  let sumOf = null;
  /** кости умений «к итогу» (свой бросок рядом с изменённым): номер броска → кости */
  let extra = /** @type {Map<string, {sides: number, value: number}[]>} */ (new Map());
  /** бросок уже изменён «после броска» (Везунчик, переброс): применить то, что до броска, больше нельзя */
  let moved = false;
  let moreFn = /** @type {null | (() => any[])} */ (null);
  let moreThrow = false;
  let moreUsed = /** @type {Set<string>} */ (new Set());
  /** что ответил мастер про лежащий кубик: он остаётся на столе, пока ждёт следующий шаг */
  let said = '';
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
  /** потолок размера кубиков этого броска (roomFor) */
  let capNow = Infinity;
  const mo = typeof MutationObserver === 'function' ? new MutationObserver(changed) : null;
  /** Раскрыто описание умения: карточка не закрывает число, длинный текст листается внутри неё. */
  const descFit = () => {
    const l = zone.classList.contains('is-desc') && !layer.classList.contains('is-idle') ? res.querySelector('.r2-line') : null;
    const free = l ? layer.getBoundingClientRect().bottom - l.getBoundingClientRect().bottom - 6 : 0;
    panel.style.maxHeight = l ? `${Math.max(280, free)}px` : '';
    layer.classList.toggle('is-tight', !!l && panel.getBoundingClientRect().top < res.getBoundingClientRect().bottom - 4);
  };
  // «Попал» и «Мимо» рисует сам шаг применения (fight.js, rays.js): окно только запоминает, что нажато
  panel.addEventListener('click', (e) => {
    const t = /** @type {Element|null} */ (e.target)?.closest?.('button')?.textContent?.trim();
    if ((t !== 'Попал' && t !== 'Мимо') || curRolls.length !== 1) return;
    said = t === 'Попал' ? 'попали' : 'мимо';
    const t0 = turn;
    const fn0 = moreFn;
    // мастер ответил, новых бросков нет: лежащий кубик уже решён, усиливать его поздно. Остаётся то, что шаг дал
    // именно «после промаха» (more … stay)
    setTimeout(() => {
      if (!open || turn !== t0 || !said || curRolls[0]?.kind !== 'attack') return;
      const m0 = res.querySelector('.r2-mean');
      if (m0) m0.textContent = `Мастер сказал: ${said}`;
      if (moreFn && moreFn !== fn0) { drawLanded(); return; }
      zone.replaceChildren();
      tools = [];
      drawTaps();
    }, 0);
  }, true);
  if (typeof MutationObserver === 'function') new MutationObserver(descFit).observe(zone, { attributes: true, attributeFilter: ['class'] });

  /** Лучи, если применяют заклинание с лучами по одному. */
  const rays = () => (use && RAYS.get(use.flow)) || null;
  /** На стекле бросок попадания лучом (урон и волна в том же применении лучами не считаются). */
  const rayHit = () => !!rays() && !!cur?.cmd?.ray;
  /** Бросок ждёт кнопки «Бросить»: кубика на экране ещё нет. Функция бросает. */
  let idle = /** @type {null | (() => void)} */ (null);
  /** Не брошено: ждёт кнопки или уже в руке («бросаю сам»). */
  const inHand = () => !!idle || !!t3?.holding;

  /** Что полетит, говорит сама кнопка (throw-card.js, formula): поменяли усиление, поменялась и она. */
  const idleSay = () => footSet('cancel');

  /** Слова с пустого поля убрать. */
  const clearIdle = () => {
    field.querySelector('.r2-idle')?.remove();
    layer.classList.remove('is-idle');
  };

  /** «Бросить»: рука опускает карточку, кубик летит. @param {number} [k] сила: кнопку толкнули вверх */
  const throwNow = (k = 0) => {
    const go = idle;
    if (!go || !open || landed) return;
    idle = null;
    power = k;
    clearIdle();
    go();
  };
  /** сила броска (0 — просто нажали) */
  let power = 0;
  /** бросок начат с карточки: чем она была и где стояла (throw-card.js) */
  /** Кубик бросает не игрок: что сделать, когда рука его уберёт. @type {null | ((e: any) => void)} */
  let solo = null;
  let armed = /** @type {null | {node: HTMLElement, rect: DOMRect}} */ (null);
  /** игрок открыл «Забыли преимущество?» у лежащего броска */
  let forgot = false;
  /** в этом окне уже что-то брошено: просто так его не закрыть */
  let thrown = false;
  /** итоги шагов: встают в кружки дорожки @type {(string | undefined)[]} */
  let stepVals = [];

  // ───────────── карточка в руке ─────────────
  const calm = () => !!matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  /** Сколько карточки видно, когда рука её опустила: её шапка. */
  const peek = () => head.offsetHeight + 20 + (parseFloat(getComputedStyle(foot).paddingBottom) || 0) * 0;
  /** Снимок карточки: что игрок видит в руке прямо сейчас. @returns {{node: HTMLElement, rect: DOMRect} | null} */
  const snap = () => {
    if (armed) { const a = armed; armed = null; return a; }
    if (!open || layer.classList.contains('is-fold') || !layer.classList.contains('is-open')) return null;
    const node = /** @type {HTMLElement} */ (panel.cloneNode(true));
    node.getAnimations?.().forEach((a) => a.cancel());
    return { node, rect: panel.getBoundingClientRect() };
  };
  /** карточку раскладывают за краем экрана: кубик ещё летит */
  let laying = false;
  /** @type {HTMLElement | null} */
  let ghost = null;
  /**
   * Рука опускает карточку к нижнему краю: видна одна шапка. Карточка едет целиком, как твёрдая пластина; то, что на ней
   * было, уезжает за край вместе с ней (ghost), новое появится, когда рука её поднимет.
   * @param {{node: HTMLElement, rect: DOMRect} | null} was
   */
  function fold(was) {
    const L = layer.getBoundingClientRect();
    const h = panel.offsetHeight;
    const y1 = Math.max(0, h - peek());
    layer.classList.add('is-fold');
    panel.style.transform = `translateY(${y1}px)`;
    ghost?.remove();
    ghost = null;
    if (!was || calm()) return;
    const top = was.rect.top - L.top;
    const go = { duration: 230, easing: 'cubic-bezier(.45, .05, .25, 1)' };
    panel.animate([{ transform: `translateY(${top - (L.height - h)}px)` }, { transform: `translateY(${y1}px)` }], go);
    panel.animate([{ opacity: 0 }, { opacity: 0, offset: .3 }, { opacity: 1 }], { duration: 170 });
    const g = was.node;
    g.classList.add('r3-ghost');
    g.setAttribute('aria-hidden', 'true');
    g.inert = true;
    Object.assign(g.style, { left: `${was.rect.left - L.left}px`, top: `${top}px`, width: `${was.rect.width}px`, height: `${was.rect.height}px`, transform: 'none' });
    ui.insertBefore(g, panel);
    ghost = g;
    g.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${L.height - peek() - top}px)` }], { ...go, fill: 'forwards' }).finished.then(() => g.remove(), () => g.remove());
  }
  /** Рука поднимает карточку: кубик лёг, на ней то, что можно теперь. */
  function lift() {
    if (!layer.classList.contains('is-fold')) return;
    const y = Math.max(0, panel.offsetHeight - peek());
    layer.classList.remove('is-fold');
    panel.style.transform = '';
    ghost?.remove();
    ghost = null;
    if (!calm()) panel.animate([{ transform: `translateY(${y}px)` }, { transform: 'translateY(0)' }], { duration: 240, easing: 'cubic-bezier(.2, .75, .25, 1)' });
  }
  /** На карточке в руке сменилось содержимое (следующий шаг ждёт броска): край переезжает, а не прыгает. @param {DOMRect | null} was прежнее место; нет — карточку только взяли */
  function hold3(was) {
    panel.style.transform = '';
    const down = layer.classList.contains('is-fold');
    layer.classList.remove('is-fold');
    if (calm()) return;
    const L = layer.getBoundingClientRect();
    const h = panel.offsetHeight;
    const y = was && !down ? was.top - L.top - (L.height - h) : down ? h - peek() : h;
    if (Math.abs(y) > 1) panel.animate([{ transform: `translateY(${y}px)` }, { transform: 'translateY(0)' }], { duration: 230, easing: 'cubic-bezier(.2, .75, .25, 1)' });
    if (was) for (const n of [zone, dock, foot]) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
  }
  /** Стол: всё, что выше карточки, какой она станет, когда кубик ляжет. */
  const setTable = () => {
    const H = ui.clientHeight;
    // сколько занимают кубики с итогом: выше этого карточка не поднимается, всё остальное отдано ей
    const own = topPad() + tableNeed(curRolls) + 10;
    panel.style.setProperty('--r3-max', `${Math.floor(H - Math.min(H * 0.5, own))}px`);
    fitEach();
    stage.style.height = `${H - panel.offsetHeight}px`;
    // дальше карточка может подрасти (описание, новые плитки), но до числа не дотянется
    const low = topPad() + (H - panel.offsetHeight - topPad() + tableNeed(curRolls)) / 2 + 8;
    panel.style.setProperty('--r3-max', `${Math.floor(Math.max(panel.offsetHeight, H - low))}px`);
  };
  const topPad = () => parseFloat(getComputedStyle(stage).paddingTop) || 10;
  /** Высота кубиков с итогом под ними. @param {any[]} rolls */
  const tableNeed = (rolls) => { const f = fitOf(rolls); return f.need(f.R) + (f.rows ? rowsH(rolls) : RES_H); };
  /** @param {any[]} rolls */
  const rowsH = (rolls) => (rayHit() && rolls.every((e) => e.kind === 'attack') ? 14 : ROWS_H);
  /** Карточка луча не поместилась целиком: «Попали все» и «Все мимо» уступают место тому, что есть у самого луча. */
  const fitEach = () => {
    panel.classList.remove('no-rest');
    if (panel.classList.contains('is-each') && zone.scrollHeight > zone.clientHeight + 2) panel.classList.add('no-rest');
  };
  /**
   * Карточка разложена так, какой станет, когда кубик ляжет: по ней летит кубик (её верхний край для него стенка), и поле
   * больше не двигается. Она за нижним краем, итога на ней не видно никому.
   */
  function layLanded() {
    laying = true;
    landed = true;
    try {
      footSet('close');
      drawLanded();
    } finally {
      landed = false;
      laying = false;
    }
    foot.dataset.st = 'wait';
    for (const b of /** @type {HTMLButtonElement[]} */ ([...foot.children])) b.disabled = true;
    useTrack();
    setTable();
  }

  /**
   * Лист вздрогнул в точке удара: плитки, что лежат рядом, подскакивают и ложатся. Чем дальше, тем меньше и позже.
   * @param {number} x @param {number} y точка удара (css px холста) @param {number} k сила 0–1
   */
  function hop(x, y, k) {
    if (calm() || k < 0.05) return;
    const c = cv.getBoundingClientRect();
    if (!hopSet) hopSet = [...app.querySelectorAll('.ft-card, .side2 button, .hd-btn, .res-tile, .tk-card, .ch-tile, .slots i, .ft-now, .foot-b')].filter((n) => !layer.contains(n)).map((n) => ({ n, r: n.getBoundingClientRect() }))
      .filter((o) => o.r.width > 24 && o.r.height > 14 && o.r.width < c.width * 0.98 && o.r.bottom > c.top && o.r.top < c.bottom);
    for (const { n, r } of hopSet) {
      const dx = Math.max(r.left - c.left - x, 0, x - (r.right - c.left));
      const dy = Math.max(r.top - c.top - y, 0, y - (r.bottom - c.top));
      const d = Math.hypot(dx, dy);
      const a = 7 * k * Math.exp(-d / 95);
      if (a < 0.6) continue;
      // толчок идёт от места удара, плитку ещё и чуть разворачивает от него
      const side = Math.sign((r.left + r.right) / 2 - c.left - x) || 1;
      const turn = side * a * 0.16;
      n.animate([
        { transform: 'translateY(0) rotate(0deg)' },
        { transform: `translateY(${-a}px) rotate(${turn}deg)`, offset: 0.3, easing: 'cubic-bezier(.5, 0, .9, .5)' },
        { transform: 'translateY(0) rotate(0deg)', offset: 0.62 },
        { transform: `translateY(${-a * 0.22}px) rotate(${-turn * 0.2}deg)`, offset: 0.78 },
        { transform: 'translateY(0) rotate(0deg)' },
      ], { duration: 250, delay: d / 1.5, easing: 'cubic-bezier(.15, .6, .4, 1)', composite: 'add' });
    }
  }
  /** @type {{n: Element, r: DOMRect}[] | null} */
  let hopSet = null;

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
    opts.quiet?.(on, !!use);
  };

  /**
   * Кнопка низа окна: дело и «Готово» — главная, как в любом окне; остальное (отменить) — тихая.
   * @param {boolean} main @param {string} cls @param {string | [string, string]} text @param {() => void} go
   */
  const button = (main, cls, text, go) => (main ? deedBtn : softBtn)(text, (ev) => { ev.stopPropagation(); go(); }, cls);

  /** Кнопка броска: что полетит. @param {string} [pre] чей бросок («луч 2») */
  const throwBtn = (pre = '') => {
    const f = formula(curRolls);
    const b = button(true, 'r2-btn r2-throw', '', () => throwNow());
    if (pre) dressThrow(b, `Бросить ${pre}`, f.t);
    else dressThrow(b, `${f.do} ${f.dmg ? 'урон ' : ''}${f.t}`, f.sub);
    flick(b, throwNow);
    return b;
  };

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
    xB.hidden = st !== 'cancel';
    if (st === 'cancel') { foot.append(throwBtn()); return; }
    if (opts.back) {
      const b = button(false, 'r2-btn r2-back', 'Отменить', () => {
        if (!open || !landed) return;
        close();
        opts.back?.();
      });
      b.setAttribute('aria-label', 'Назад: вернуться до броска, выпавшие кубики останутся теми же');
      foot.append(b);
    }
    if (!answers?.length) foot.append(button(true, 'r2-btn r2-done', 'Готово', leave));
    for (const a of answers || []) {
      foot.append(button(!!a.main, 'r2-btn r2-ans', a.n, () => {
        const t0 = turn;
        answers = null;
        keep = false;
        a.go();
        // ответ начал новый бросок — кубики летят на это же стекло; нет — стекло уходит, число едет в лист.
        // «Мимо» с умениями «после промаха» (more … stay) оставляет бросок: их плитки на панели, внизу «Готово»
        if (turn === t0 && open && keep) { keep = false; footSet('close'); } else if (turn === t0 && open) { close(); opts.done?.(); }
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
    fx.clear();
    // применение ушло вместе с окном; его шаги видны, пока стекло уходит, и убираются со стеклом (useClear)
    use = null;
    mo?.disconnect();
    quit.hidden = true;
    // как уходит (dice-way.js). Рисовать нечем или движение на телефоне выключено: просто тает
    const run = diceWay() === 'run' && !calm() && !!t3 && !t3.lost;
    const my = ++shut;
    // пока стекло уходит, лист под ним уже слушает палец
    layer.classList.add('is-leaving', run ? 'is-run' : 'is-fade');
    if (run) {
      // карточку рука уносит вниз, стекло и число тают, кубики раскатываются за край экрана
      layer.classList.remove('is-open');
      panel.animate([{ transform: panel.style.transform || 'translateY(0)' }, { transform: `translateY(${panel.offsetHeight + 20}px)` }], { duration: 200, easing: 'cubic-bezier(.5, 0, .9, .6)', fill: 'forwards' });
      t3?.scatter();
    }
    setTimeout(() => { if (!open) app.classList.remove('has-roll3'); }, LEAVE_MS + 120);
    const end = () => {
      if (open || my !== shut) return;
      layer.hidden = true;
      layer.classList.remove(...LEAVING);
      t3?.clear();
    };
    setTimeout(() => {
      if (open || my !== shut) return;
      // is-bare: карточки и числа на экране уже нет, докатываются одни кубики
      layer.classList.remove('is-open', 'is-fold', 'is-hold');
      layer.classList.add('is-bare');
      panel.getAnimations().forEach((a) => a.cancel());
      panel.style.transform = '';
      ghost?.remove();
      useClear();
      if (!run) end();
    }, LEAVE_MS);
    if (run) setTimeout(end, RUN_MS);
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
    const t = spec.tile?.(spec.slot) || null;
    tileBox.hidden = !t;
    title.hidden = !!t;
    if (t) tileBox.replaceChildren(t);
    answers = null;
    stepVals = [];
    trackKey = '';
    track.replaceChildren();
    mo?.observe(dock, { subtree: true, childList: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'disabled', 'hidden', 'data-pend', 'data-step'] });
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
    xB.hidden = !pend && st === 'close';
    foot.classList.remove('is-many');
    // луч ждёт: бросить его одного или все оставшиеся вместе; выйти — крестиком
    const R = rays();
    if (st === 'cancel' && idle && R && rayHit()) {
      const left = R.n - R.cur;
      xB.hidden = false;
      foot.append(throwBtn(R.one(R.cur)));
      if (left > 1) foot.append(button(false, 'r2-btn r2-step', left === R.n ? (left === 2 ? 'Оба вместе' : 'Все вместе') : left === 2 ? 'Оба вместе' : 'Все вместе', () => {
        if (!idle || landed) return;
        const r = opts.boost?.apply(cur, { cmd: { count: left } });
        if (!r?.no) throwNow();
      }));
      return;
    }
    if (st === 'cancel') { foot.append(throwBtn()); return; }
    const wait = st === 'wait';
    const gos = /** @type {HTMLButtonElement[]} */ ([...dock.querySelectorAll('button.go')]).filter((g) => !g.closest('[hidden], .fix, .ft-offer, .r3-rest'));
    for (const g of gos) {
      const main = pend && !g.classList.contains('go-soft') && g === gos.find((x) => !x.classList.contains('go-soft'));
      const b = button(main, 'r2-btn r2-step', (g.querySelector('.use-btn-t') || g).textContent || '', () => {
        if (foot.dataset.st === 'wait' || !g.isConnected) return;
        g.click();
      });
      b.disabled = wait || g.disabled;
      // кнопка броска: что полетит и какой кубик в счёт, двумя строками
      if (g.classList.contains('r3-go')) { b.classList.add('r3-go'); const w = g.querySelector('.use-btn-t'); if (w) b.replaceChildren(w.cloneNode(true)); }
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
      const b = button(true, 'r2-btn r2-done', 'Готово', () => { if (landed || foot.dataset.st !== 'wait') useEnd('done'); });
      b.disabled = wait;
      foot.append(b);
    }
    foot.classList.toggle('is-many', foot.children.length > 2);
  }

  let trackKey = '';
  /** Дорожка лучей: у каждого свой кружок с номером, под ним «атака», «урон», число или «мимо». @param {RayTrack} R */
  function rayTrack(R) {
    track.classList.toggle('is-four', R.n === 4);
    track.classList.toggle('is-lots', R.n > 4);
    if (R.n > 4) {
      trackKey = 'lots';
      track.hidden = false;
      const say = `${Math.min(R.n, R.at() + 1)} из ${R.n}`;
      track.replaceChildren(el('b', 'ray-of', say), el('small', 'ray-of-t', R.twin ? 'цель' : 'луч'));
      track.setAttribute('aria-label', `${R.twin ? 'Цель' : 'Луч'} ${say}`);
      return;
    }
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
    track.setAttribute('aria-label', `${R.twin ? 'Цели' : 'Лучи'} по порядку. ${say.join(', ')}`);
  }

  /** Дорожка шагов рядом с плиткой: где мы в применении. Та же деталь, что в повышении уровня (steps.js), только не нажимается. */
  function useTrack() {
    const R = rays();
    track.classList.toggle('is-rays', !!R);
    if (!R) track.classList.remove('is-four', 'is-lots');
    if (R) { rayTrack(R); return; }
    const steps = use?.steps || [];
    if (landed && !laying && curRolls.length) {
      const k = curRolls[0].kind;
      const at0 = k === 'attack' ? steps.indexOf('Попадание') : k === 'dmg' ? steps.indexOf('Урон') : -1;
      if (at0 >= 0) stepVals[at0] = String(k === 'dmg' ? (sumOf?.total ?? curRolls.reduce((a, e) => a + e.total, 0)) : curRolls[0].total);
    }
    track.hidden = steps.length < 2;
    if (track.hidden) return;
    const at = Math.min(steps.length - 1, Number(/** @type {HTMLElement|null} */ (dock.querySelector('[data-step]'))?.dataset.step || 0));
    const done = !usePend() && foot.dataset.st === 'close';
    // шаги те же — меняются только отметки: золото доливается в желобок, а не рисуется заново
    const key = steps.join();
    if (key !== trackKey) {
      trackKey = key;
      const old = track.querySelectorAll('.st-node, .st-seg');
      // добавился шаг: прежние кружки остаются на месте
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
      // шаг дал число: оно встаёт в кружок вместо значка и остаётся до конца применения
      const v = stepVals[i];
      const n = b.querySelector('.ray-num');
      if (v !== undefined) {
        if (n) n.textContent = v; else { const ic = b.querySelector('.st-ic'); const num = el('b', 'ray-num', v); if (ic) ic.replaceWith(num); else b.prepend(num); }
      } else if (n) n.replaceWith(stepIcon(steps[i]));
      b.classList.toggle('is-num', v !== undefined);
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
    const held = inHand() && undo;
    const R = rays();
    if (R) R.dead = true;
    close();
    if (held && how !== 'done') held();
    if (how === 'undo') { u.undo?.(); return; }
    opts.done?.();
    u.done?.();
  }

  /** Крестик: ещё ничего не брошено, значит, ничего и не случилось; брошено — сначала вопрос. */
  function xTap() {
    if (!open || (layer.classList.contains('is-fold') && !layer.classList.contains('is-hold'))) return;
    if (inHand() && !thrown) {
      if (use) { useEnd('undo'); return; }
      const u = undo;
      undo = null;
      idle = null;
      close();
      u?.();
      return;
    }
    if (use) quitAsk(); else leave();
  }

  /** Крестик, пока применение не закончено: окно не закрывается молча — сначала вопрос, что сделать. */
  function quitAsk() {
    if (!use || !open) return;
    quit.replaceChildren(quitCard(`Вы закрываете «${use.name}», не дойдя до конца. Что сделать?`, 'Продолжить применение',
      { stay: () => { quit.hidden = true; }, undo: use.undo && (() => useEnd('undo')), drop: () => useEnd('drop') }));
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

  /** «Готово»: окно и кубики уходят, число уже стоит на своём месте в листе. */
  function leave() {
    if (!open || !landed) return;
    close();
    opts.done?.();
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
    layer.classList.remove('is-hold');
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
    return { sx: f.left + f.width / 2 - c.left, sy: f.top + f.height / 2 - c.top, rx: Math.max(24, Math.min(Math.min(f.width, 440) / 2 - 62, one ? 22 : Infinity)), ry: Math.max(10, f.height / 2 - 32) };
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
      because = change.die ? 'insp-die' : String(change.add?.key || '').replace(/^(act|add|meta|with|spend):/, '');
      const r = opts.boost?.apply(cur, change, curRolls);
      because = '';
      return r?.no ? r.no.n : undefined;
    }
    if (!inHand()) return 'Кубик уже летит';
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

  /** Все кости бросков на столе: ref = «бросок:кость». */
  const tableDice = () => curRolls.flatMap((e, ri) => e.dice.map((/** @type {any} */ d, /** @type {number} */ di) => ({ ref: `${ri}:${di}`, ri, di, v: d.v, sides: d.d, die: curGroups[ri]?.[di] })));
  /** Какие кости можно выбрать для этого умения. @param {any} it @returns {Set<string>} */
  const canOf = (it) => new Set(it.pick.refs ? [...it.pick.refs.keys()] : ownDice(it.pick.of).map((o) => `${o.ri}:${o.di}`));

  /** Чем можно ответить на касание кубика: умение и кости, которые оно берёт. */
  let tools = /** @type {{it: any, can: Set<string>}[]} */ ([]);
  /** кубик, которого коснулись, пока умение ещё не выбрано */
  let touched = '';

  /**
   * Переброс вдохновением у к20 приходит отдельным пунктом на каждый кубик. На карточке это одна плитка, та же, что у
   * урона, а какой кубик перебросить, показывают пальцем. @param {any[]} list @param {number} ri номер броска
   */
  function gather20(list, ri) {
    const insp = list.filter((x) => /^insp:\d+(@\d+)?$/.test(x.key));
    tools = [];
    /** @type {any[]} */
    let out = list;
    if (insp.length) {
      const one = { ...insp[0], key: 'insp-d20', what: 'перебросить один кубик', text: insp[0].text.replace(/^На к20 выпало \d+\. /, ''), pick: { max: 1, refs: new Map(insp.map((x) => [`${ri}:${parseInt(x.key.slice(5), 10)}`, x])) } };
      out = list.filter((x) => !insp.includes(x) || x === insp[0]).map((x) => (x === insp[0] ? one : x));
      tools.push({ it: one, can: canOf(one) });
    }
    // «Взять к20: 7» (Везунчик) тоже про один кубик
    for (const x of list) { const m = /^take:(\d+):/.exec(x.key); if (m) tools.push({ it: x, can: new Set([`${ri}:${m[1]}`]) }); }
    return out;
  }

  const pickApi = {
    on: (/** @type {any} */ it, /** @type {HTMLButtonElement} */ go) => pickOn(it, go),
    apply: () => applyPick(),
    again: () => { picking = null; touched = ''; drawLanded(); paint(curRolls, curGroups); drawTaps(); },
  };

  /** Невидимые кнопки ровно над кубиками на столе: пока есть чем ответить на касание. */
  function drawTaps() {
    field.querySelector('.r2-taps')?.remove();
    if (!landed || laying || !t3) return;
    const can = picking ? canOf(picking.it) : new Set(tools.flatMap((t) => [...t.can]));
    if (!can.size) return;
    const c = cv.getBoundingClientRect();
    const f = field.getBoundingClientRect();
    const at = tableDice().filter((o) => can.has(o.ref)).map((o) => ({ ...o, p: o.die ? t3?.look(o.die) : null }));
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
      b.dataset.ref = o.ref;
      b.setAttribute('aria-pressed', String(!!picking?.chosen.has(o.ref)));
      b.setAttribute('aria-label', `Кубик к${o.sides}, выпало ${o.v}: перебросить`);
      Object.assign(b.style, { left: `${p.x + c.left - f.left - w / 2}px`, top: `${p.y + c.top - f.top - w / 2}px`, width: `${w}px`, height: `${w}px` });
      b.addEventListener('click', (ev) => { ev.stopPropagation(); pickDie(o.ref); });
      box.append(b);
    });
    field.append(box);
  }

  /** Открылся шаг выбора. Кубик, которого уже коснулись, выбран сразу; единственный на столе тоже. @param {any} it @param {HTMLButtonElement} go */
  function pickOn(it, go) {
    const can = canOf(it);
    picking = { it, chosen: new Set(can.has(touched) ? [touched] : can.size === 1 ? can : []), go };
    touched = '';
    // у другого умения и кубики могут быть другие
    drawTaps();
    pickSay();
  }

  /** Коснулись кубика: выбрать или отпустить. Шаг выбора ещё не открыт, значит открывается сам. @param {string} ref */
  function pickDie(ref) {
    if (!landed || foot.dataset.st === 'wait') return;
    if (picking) {
      const { chosen, it } = picking;
      if (chosen.has(ref)) chosen.delete(ref);
      else {
        // выбрано уже сколько можно: новый кубик встаёт вместо выбранного первым
        if (chosen.size >= it.pick.max) chosen.delete([...chosen][0]);
        chosen.add(ref);
      }
      pickSay();
      return;
    }
    // в карточке открыто чтение: сначала назад к броску
    if (zone.classList.contains('is-desc')) drawLanded();
    const fit = tools.filter((t) => t.can.has(ref));
    if (!fit.length) return;
    const was = panel.getBoundingClientRect();
    touched = ref;
    // перебросить может что-то одно: сразу его шаг. Умений несколько: сначала спросить, чем
    if (fit.length === 1) {
      /** @type {HTMLElement | null} */ (zone.querySelector(`.tb-item[data-key="${CSS.escape(fit[0].it.key)}"]`))?.click();
      touched = '';
    } else {
      const o = tableDice().find((x) => x.ref === ref);
      zone.replaceChildren();
      zone.classList.remove('has-why');
      zone.classList.add('is-desc');
      zone.append(zoneUp(pickApi.again), el('p', 'tb-pick', `Что сделать с кубиком «${o?.v}»?`));
      drawAfter(zone, fit.map((t) => ({ ...t.it, cost: t.it.cost || [] })), (x) => playMore(x), pickApi);
      paint(curRolls, curGroups);
      if (o?.die) t3?.tone(o.die, 'gold');
    }
    if (Math.abs(panel.getBoundingClientRect().top - was.top) > 1) hold3(was);
  }

  /** Цвет кубиков и слова кнопки по выбору. */
  function pickSay() {
    if (!picking) return;
    const { it, chosen, go } = picking;
    paint(curRolls, curGroups);
    for (const o of tableDice()) if (o.die && chosen.has(o.ref)) t3?.tone(o.die, 'gold');
    for (const b of /** @type {HTMLElement[]} */ ([...field.querySelectorAll('.r2-die')])) b.setAttribute('aria-pressed', String(chosen.has(b.dataset.ref || '')));
    const k = chosen.size;
    go.textContent = k ? `Перебросить ${k} ${plural(k, 'кубик', 'кубика', 'кубиков')}` : it.pick.max === 1 ? 'Выберите кубик' : 'Выберите кубики';
    go.disabled = !k;
  }

  /** «Перебросить»: выбранные кубики рука бросает заново, остальные лежат, как лежали. */
  function applyPick() {
    if (!picking || !picking.chosen.size) return 'Нажмите на кубик, который перебросить';
    const { it, chosen } = picking;
    if (it.pick.refs) { const one = it.pick.refs.get([...chosen][0]); picking = null; return playMore(one); }
    const own = ownDice(it.pick.of);
    const redice = own.map((o, n) => (chosen.has(`${o.ri}:${o.di}`) ? n : -1)).filter((n) => n >= 0);
    again3 = new Set(chosen);
    const no = applyNow(it.key === 'insp-die' ? { die: own[redice[0]] } : { add: { ...it, patch: { ...it.patch, redice } } });
    again3 = null;
    return no;
  }

  /** слово мастера поменяли у лежащего луча: прежний кубик не перебрасывают, даже если числа совпали */
  let advTurn = false;

  /** Луч лёг: только то, что книга разрешает ПОСЛЕ броска. Лучей несколько: сначала касаются нужного. */
  function rayZone() {
    const R = rays();
    if (!R) return;
    const many = curRolls.length > 1;
    picking = null;
    tools = [];
    zone.replaceChildren();
    zone.classList.remove('is-desc', 'has-why');
    zone.classList.add('is-landed');
    panel.classList.toggle('is-each', many);
    if (many) rayMarks(R);
    if (many && R.sel === null) {
      zone.append(el('p', 'ray-back', `Ошиблись с ответом? Коснитесь кубика ${R.twin ? 'этой цели' : 'этого луча'}`));
      paint(curRolls, curGroups);
      drawTaps();
      return;
    }
    const i = many ? /** @type {number} */ (R.sel) : 0;
    const e = R.roll(i);
    if (many) zone.append(el('p', 'ray-say', e?.crit ? `${R.name(i)}: крит, кости урона вдвое` : e?.fumble ? `${R.name(i)}: единица, это промах` : `${R.name(i)}: назовите мастеру ${e?.total ?? ''}`));
    const list = gather20(R.items(i).filter((it) => !moreUsed.has(it.key)), i);
    if (e && !e.crit && !e.luck && !e.fate && !R.closed(i) && !said) zone.append(advRow(e.word ?? cur?.adv ?? cur?.cmd?.adv ?? 0, (v) => rayAdv(e.id, v)));
    drawAfter(zone, list, playMore, pickApi);
    paint(curRolls, curGroups);
    if (!laying) fitEach();
    drawTaps();
  }

  /** Под кубиком каждого луча: его имя и что про него решено; луч на карточке обведён. @param {any} R */
  function rayMarks(R) {
    field.querySelectorAll('.r2-row.is-ray').forEach((x, k) => {
      const w = R.say(k);
      x.classList.toggle('is-sel', R.sel === k);
      x.classList.toggle('is-lost', w === 'мимо');
      const n = x.querySelector('.r2-row-n');
      if (n) n.replaceChildren(R.name(k), ...(w ? [el('b', 'ray-word', w)] : []));
    });
    useTrack();
  }

  /** Мастер вспомнил про преимущество или помеху этого луча: второй кубик докидывают или убирают. @param {string} roll @param {number} adv */
  function rayAdv(roll, adv) {
    if (!open || !landed) return;
    moreThrow = true;
    advTurn = true;
    const r = opts.boost?.play?.({ t: 'roll.adv', roll, adv });
    moreThrow = false;
    advTurn = false;
    if (r?.no) hint.textContent = r.no.n;
  }

  /** Панель, когда кубики легли: к тому, что меняет сам бросок, добавляется то, что можно только после него. */
  function drawLanded() {
    if (!opts.boost) return;
    panel.classList.remove('is-each');
    if (rayHit() && curRolls[0]?.kind === 'attack') { rayZone(); return; }
    picking = null;
    tools = [];
    let list = /** @type {any[]} */ ([]);
    try {
      list = (moreFn?.() || []).filter((it) => !moreUsed.has(it.key));
    } catch {
      list = [];
    }
    const d20 = curRolls.length > 0 && curRolls.every((e) => D20.has(e.kind));
    if (moved) drawBoostDone(zone, model);
    else { const raw = list.slice(); list = drawZone(list); if (d20) list = raw; }
    zone.classList.add('is-landed');
    if (d20) {
      // решали до броска: режим, умения «заранее», вопросы. Кубик лежит, и карточка про это молчит; остаётся то, что
      // разрешено после (его дорисует drawAfter), и кость, которую по книге добавляют, уже видя число
      const m = /** @type {any} */ (model);
      const late = !moved && m && !said ? m.items.filter((/** @type {any} */ x) => x.spend) : [];
      const done = m?.on?.filter((/** @type {any} */ x) => !x.hide) || [];
      if (!moved && m) { m.items = late; m.asks = []; m.on = []; }
      // преимущество от умения подписано на самом переключателе; прочее применённое названо строкой
      const lit = m && !moved ? advOf(m).by : [];
      const used = done.map((/** @type {any} */ x) => x.n).filter((/** @type {string} */ n) => !lit.includes(n));
      const say = used.length ? `В этом броске: ${used.join(', ')}` : '';
      zone.replaceChildren();
      zone.classList.remove('is-desc', 'has-why');
      // двадцатка решает сама только в атаке и спасброске от смерти: проверке с двадцаткой прибавка ещё пригодится
      const crit = curRolls.some((e) => e.crit && (e.kind === 'attack' || e.kind === 'death'));
      if (say) zone.append(el('p', 'r3-used', say));
      if (crit) list = [];
      if (curRolls.length === 1) list = gather20(list, 0);
      // одна и та же кость (Указание) приходит и добавкой до броска, и предложением к лежащему: плитка ей одна (ПМ-13)
      // (слова берутся у добавки: она говорит, кто наложил и что это)
      const twin = new Set(list.map((/** @type {any} */ x) => x.key));
      for (const x of late) { const y = list.find((/** @type {any} */ z) => z.key === x.key); if (y && x.text) y.text = x.text; }
      drawAfter(zone, [...late.filter((/** @type {any} */ x) => !twin.has(x.key) && !moreUsed.has(x.key)).map((/** @type {any} */ x) => ({ ...x, cost: x.cost || [], late: true })), ...list], (it) => (/** @type {any} */ (it).late ? applyNow({ add: it }) : playMore(it)), pickApi);
      const e0 = curRolls.length === 1 ? curRolls[0] : null;
      if (!moved && m && !crit && !said) zone.prepend(forgotRow(m, done));
      else if (moved && e0?.id && e0.dice?.length && !crit && !said && !e0.luck && !e0.fate) zone.prepend(advRow(e0.word ?? cur?.adv ?? cur?.cmd?.adv ?? 0, (v) => rayAdv(e0.id, v)));
      drawTaps();
      return;
    }
    drawAfter(zone, list, playMore);
    if (!moved) tools = (model?.items || []).filter((/** @type {any} */ x) => x.pick).map((/** @type {any} */ it) => ({ it, can: canOf(it) }));
    drawTaps();
  }

  /**
   * «Забыли преимущество или помеху?»: мастер вспомнил, когда кубик уже лежит. Это не переброс: он остаётся тем же
   * числом, падает только второй. Горит то, с чем кубик летел; режим дало умение — его имя под словом, и другой режим
   * это умение снимает (как на карточке до броска, tray-boost.js). @param {any} m @param {any[]} used применённое к броску
   */
  const forgotRow = (m, used) => {
    const { eff, by } = advOf(m);
    return advRow(eff, (v) => {
      const clash = (/** @type {number|undefined} */ d) => !!d && d !== v;
      applyNow({ adv: v, drop: used.filter((x) => clash(x.dir)).map((x) => x.key), end: (m.armed || []).filter((/** @type {any} */ a) => clash(a.dir)).map((/** @type {any} */ a) => a.id) });
    }, by);
  };
  /** С чем летел кубик и какое умение это дало. @param {any} m @returns {{eff: number, by: string[]}} */
  const advOf = (m) => { const eff = m.eff ?? m.adv; return { eff, by: eff && m.adv !== eff ? m.by || [] : [] }; };
  /** @param {number} on @param {(v: number) => void} set @param {string[]} [by] */
  function advRow(on, set, by = []) {
    const box = el('div', 'r3-forgot');
    box.append(advSwitch({ on, by }, set));
    return box;
  }

  /** Применить к лежащему броску то, что бывает только после него. @param {any} it */
  function playMore(it) {
    if (!open || !landed) return 'Бросок уже закрыт';
    moreThrow = !!it.throw;
    // к этому броску — один раз (до шага: панель перерисуется ещё внутри него)
    moreUsed.add(it.key);
    because = String(it.cmd?.act || it.cmd?.via || it.key || 'more').replace(/^(act|add|meta|with|spend):/, '');
    const r = opts.boost?.play?.(it.cmd);
    because = '';
    moreThrow = false;
    if (!r || r.no) moreUsed.delete(it.key);
    if (!r) return 'Сейчас нельзя';
    if (r.no) return r.no.n;
    // ещё одна атака (Странствующая стрела): она часть того же применения и начинается в этом же окне; обычный бросок закрывается
    if (it.then) { if (use) stepVals = []; else close(); it.then(); return undefined; }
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
    if (t3 || broken) { dressDice(); return t3; }
    if (lastScene && !lastScene.cv.isConnected) lastScene.t3.dispose();
    const still = calm();
    try {
      t3 = createTray3d(cv, {
        lock: true, tilt: 0, size: 0.0925, sizeMax: 38, many: [0.92, 0.84, 0.76, 0.7], shade: 0.55, speed: 1.28,
        hit: (x, y, k, die) => { hop(x, y, k); fx.hit(x, y, k, die); },
        drawn: (now) => fx.beat(now),
        // верхняя стенка — низ полосы скина: темнота под ней длиннее самой полосы на 62 (roll2.css); полосы нет — край экрана
        top: () => Math.max(0, top.offsetHeight - 62),
        // нижняя стенка — верхняя кромка панели
        bottom: () => ui.clientHeight - stage.offsetHeight,
        home: 0.7,
        // лист вздрогнул от удара кубика: всё, что лежит на стекле, вздрагивает с ним
        jolt: (x, y, z) => { if (!still) ui.style.transform = x || y || z ? `translate3d(${(x * 0.5).toFixed(2)}px, ${(y * 0.5 - z * 0.28).toFixed(2)}px, 0)` : ''; },
      });
    } catch {
      broken = true;
      layer.hidden = true;
      return null;
    }
    lastScene = { t3, cv };
    dieLook = '';
    dressDice();
    // для проверок и записи видео: где кубики и что на них
    /** @type {any} */ (globalThis).APP_TRAY = t3;
    return t3;
  };

  /** Какой камень на кубиках сейчас: чтобы не одевать их заново перед каждым броском. */
  let dieLook = '';
  /** Одеть кубики по скину (--die-*). Буквы граней сначала грузятся: до этого кубик в прежних. */
  function dressDice() {
    const cs = getComputedStyle(layer), v = (/** @type {string} */ n) => cs.getPropertyValue(n).trim();
    const now = ['--die-mat', '--die-lit', '--die-ink', '--die-rim', '--die-font'].map(v), key = now.join('|');
    if (!t3 || key === dieLook) return;
    dieLook = key;
    if (!+now[0]) { t3.dress(); return; }
    const rgb = (/** @type {string} */ s) => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number), font = now[4];
    const put = () => { if (dieLook === key) t3?.dress({ lit: rgb(now[1]), ink: rgb(now[2]), rim: rgb(now[3]), mat: +now[0], font }); };
    document.fonts.load(font, '0123456789').then(put, put);
  }

  /** Чем только что изменили лежащий бросок (id умения, «insp-die»): от этого зависит, кто и как ударит кубик. */
  let because = '', shown = '';
  // эффекты броска: лучи, взрывы, звезда вдохновения (roll-fx/)
  const fx = mountRollFx({ layer, cube: () => cv, tray: () => t3, get rules() { return opts.rules; }, hop, calm, name: (e) => opts.name?.(e) || '', active: opts.active });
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
    const why = shown || because;
    because = shown = '';
    // перебрасывают лежащий кубик: его не уносят и не приносят новый, он сам срывается с места от удара (roll-fx/change.js)
    const same = fresh.flatMap(pieces);
    const struck = why && !calm() && rollWay() !== 'self' && left.length && left.length === same.length && left.every((d, i) => d.shape.id === same[i].id) ? left.slice() : null;
    if (!struck) s.drop(left);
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
      afterLand(turn, rolls, groupsOf([]), why);
      return;
    }
    const my = ++turn;
    const was = snap();
    landed = false;
    quietSet(true);
    clearRes();
    curRolls = rolls;
    layLanded();
    roomFor(rolls);
    // поле стало выше или ниже — нижняя стенка кубиков переезжает вместе с кромкой панели
    s.fit();
    fold(was);
    hopSet = null;
    pool.style.top = `${aim().sy}px`;
    const go = { dice: fresh, from: fromPoint(), to: aim() };
    /** @param {any[]} got */
    const done = (got) => {
      if (my !== turn || !got.length) return;
      afterLand(my, rolls, groupsOf(got), why);
    };
    const bare = () => afterLand(my, rolls, groupsOf([]), why);
    const made = (/** @type {any[]} */ got) => fx.more(got);
    if (rollWay() === 'self') {
      // прежние кубики лежат и видны: новый ждёт в руке
      take(fresh.length, fresh.length > 1 ? 'новые кубики' : 'новый кубик');
      await3(my, () => s.hold({ ...go, stay: true, made }), done, bare);
    } else {
      hint.textContent = '';
      if (struck) {
        const star = why.startsWith('insp') ? [...app.querySelectorAll('.insp-star')].find((n) => n.getClientRects().length)?.getBoundingClientRect() : null;
        const kick = (/** @type {{a: number, k: number} | undefined} */ w) => {
          if (my !== turn || !open) return;
          const f = go.to, c = cv.getBoundingClientRect(), d = w ? 96 * w.k : 0;
          // куда ударили, туда и летит, но в поле броска: рука потом поставит на место
          const to = { ...f, sx: Math.max(50, Math.min(c.width - 50, s.look(struck[0]).x + Math.cos(w?.a ?? 0) * d)), sy: Math.max(50, Math.min(c.height * 0.6, s.look(struck[0]).y + Math.sin(w?.a ?? 0) * d)) };
          await3(my, () => s.toss({ ...go, to, at: struck, keep: true, power: 0.12, made }), done, bare);
        };
        if (fx.redo({ why, old: struck, from: go.from, star, m: (rolls[0].tags || [])[0] }, kick)) return;
        kick(undefined);
        return;
      }
      // новый кубик рождается из лежащего (Разрушительные заклинания): вылетает с его места, а не из руки
      const birth = (/** @type {{x: number, y: number} | undefined} */ d) => { if (my === turn && open) await3(my, () => s.toss({ ...go, ...(d ? { from: { sx: d.x, sy: d.y } } : {}), keep: true, power: d ? .15 : 0, made }), done, bare); };
      if (why && lying.length && !calm() && fx.grow(why, lying, birth)) return;
      birth(undefined);
    }
  }

  /**
   * «Бросаю сам» («Настройки» → «Бросок кубика»): карточка опущена, кубик лёг в руку и ждёт пальца. Передумали —
   * крестик в шапке карточки. @param {number} n сколько кубиков @param {string} [what] какие
   */
  const take = (n, what) => {
    layer.classList.add('is-hold');
    xB.hidden = false;
    hint.textContent = `Смахните ${what || (n > 1 ? 'кубики' : 'кубик')} пальцем или просто нажмите`;
  };

  /**
   * Место кубикам до броска, чтобы панель под ними не прыгала, когда они лягут: поле ровно под эти броски. Один кубик —
   * низкое поле (Алексей 2026-12-23: «поле для броска можно сузить в пользу нижнего поля»), горсть — выше.
   * @param {any[]} rolls
   */
  const roomFor = (rolls) => {
    const s = /** @type {any} */ (t3);
    stage.classList.toggle('is-rows', rolls.length > 1);
    const { rows, need, R: R0 } = fitOf(rolls);
    let R = R0;
    // сколько места над карточкой, когда рука её поднимет: стол минус итог под кубиками
    const free = stage.clientHeight - topPad() - 6 - (rows ? rowsH(curRolls) : RES_H);
    while (R > 20 && need(R) > free) R *= 0.94;
    s.cap((capNow = R));
    field.style.height = '';
    field.style.minHeight = `${Math.ceil(need(R))}px`;
  };

  /** Размер кубиков броска и сколько они займут. @param {any[]} rolls */
  const fitOf = (rolls) => {
    const s = /** @type {any} */ (t3);
    const sets = unitsOf(rolls).map((us) => us.flatMap((u) => (u.sides === 100 ? ['d10t', 'd10u'] : [shapeFor(u.sides).id])));
    const n = sets.flat().length;
    const fw = Math.min(field.clientWidth, 440);
    const rows = rolls.length > 1;
    const two = pairs(rolls);
    /** @param {number} R */
    const need = (R) => {
      let h = 0;
      let half = 0;
      let lines = 0;
      for (const set of sets) {
        const step = Math.max(8, ...set.map((id) => { const f = SHAPES[id]; return R * f.size * (f.rCol || 1); })) * 2.05 + 6;
        const k = Math.ceil(set.length / Math.max(1, Math.floor((rows ? fw * WIDE : fw) / step))) || 1;
        const row = Math.max(rows ? 44 : 0, k * step);
        if (two && set.length <= halfOf(rolls)) {
          half = 1 - half;
          if (!half) continue;
        } else half = 0;
        h += row;
        lines++;
      }
      return rows ? h + 12 + 6 * (lines - 1) : h + 8;
    };
    s.cap(Infinity);
    let R = s.sizeFor(n);
    s.cap(capNow);
    // в строке хотя бы два кубика рядом (а если их много, три): столбик в один кубик не читается
    if (rows) for (const set of sets) {
      const per = set.length > 4 ? 3 : Math.min(2, set.length);
      const f = Math.max(...set.map((id) => SHAPES[id].size * (SHAPES[id].rCol || 1)));
      R = Math.min(R, ((fw * WIDE) / per - 6.5) / 2.05 / f);
    }
    return { rows, need, R };
  };

  /**
   * Лучи одного заклинания (три и больше бросков атаки разом) стоят по два в строке: иначе они занимали две трети
   * экрана, а нижнему полю с ответами «попал / мимо» места не хватало. Луч с двумя кубиками занимает строку целиком.
   * Так же урон одного заклинания больше чем пятью бросками (семь стрел волны дикой магии): иначе строки уходят под панель.
   * @param {any[]} rolls
   */
  const pairs = (rolls) => {
    if (rolls.length > (rayHit() ? 1 : 2) && rolls.every((e) => e.kind === 'attack')) return true;
    const dmg = rolls.filter((e) => e.kind !== 'surge-table'); // к100 волны лежит на том же столе, отдельной строкой
    return dmg.length > 5 && dmg.every((e) => e.kind === 'dmg' && e.of === dmg[0].of);
  };

  /** Сколько костей у броска, чтобы он занял полстроки, когда броски стоят по два в ряд. @param {any[]} rolls */
  const halfOf = (rolls) => (rolls[0]?.kind === 'dmg' ? 2 : 1);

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
    // что в руке сейчас: с этого места карточка поедет
    if (!open && !solo) { layer.classList.remove('is-solo'); }
    const inHandNow = open ? panel.getBoundingClientRect() : null;
    if (!open) { thrown = false; stepVals = []; landed = false; curRolls = []; forgot = false; }
    if (useSpec) useStart(useSpec);
    else if (!use && !open) useClear();
    evs = events;
    hideNums(rolls);
    // к ещё не брошенному кубику применили умение: карточка та же, кнопка говорит, что полетит теперь
    if (spec?.redo && open && idle && !landed) {
      const my = ++turn;
      cur = spec;
      curRolls = rolls;
      idle = thrower(my, rolls, same);
      const old = panel.getBoundingClientRect();
      drawZone();
      idleSay();
      if (!armed && Math.abs(panel.getBoundingClientRect().top - old.top) > 1) hold3(old);
      return;
    }
    // к лежащему броску применили то, что «до броска» (преимущество от мастера, умение, ответ «Да»): кубики остаются
    if (spec?.redo && open && landed && lying.length) {
      cur = spec;
      settle(rolls, again3);
      return;
    }
    const curRolls0 = curRolls;
    // новый бросок
    const was0 = armed ? null : snap();
    const my = ++turn;
    idle = null;
    landed = false;
    quietSet(true);
    moved = false;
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
    const stay = open && !!use && !armed && lying.length > 0 && !hurry(rolls);
    layer.classList.toggle('has-lying', stay);
    if (!stay) clearRes();
    else { field.querySelector('.r2-taps')?.remove(); const m0 = res.querySelector('.r2-mean'); if (m0 && said && curRolls0?.[0]?.kind === 'attack') m0.textContent = `Мастер сказал: ${said}`; }
    said = '';
    // окно применения без плитки (атака призванного): сверху что применяют, а не название отдельного броска
    title.textContent = (use && !tileBox.firstChild ? use.name : '') || (rolls.length > 1 && KINDS[rolls[0].kind]) || opts.name?.(rolls[0]) || KIND[rolls[0].kind] || 'Бросок';
    zone.replaceChildren();
    zone.classList.remove('is-desc', 'has-why', 'is-landed');
    if (!open) { panel.getAnimations().forEach((a) => a.cancel()); layer.classList.remove('is-fold'); panel.style.transform = ''; }
    layer.classList.remove(...LEAVING);
    if (!open) layer.classList.remove('is-open');
    if (!open) {
      open = true;
      app.classList.add('has-roll3');
      requestAnimationFrame(() => requestAnimationFrame(() => { if (open) layer.classList.add('is-open'); }));
    }
    // размер холста и стенки берутся сразу (слой только что показан)
    s.fit();
    // прежние кубики этого окна (к20 атаки перед уроном) рука сгребает
    if (!stay) { s.gather(); lying = []; }
    const go = thrower(my, rolls, same);
    // урон сразу после «Попал»: летит, когда шаг дорисует своё (снимок карточки нужен до того, как она сменится)
    if (!armed && hurry(rolls)) {
      armed = was0;
      queueMicrotask(() => { if (my === turn && open && !landed) go(); });
      return;
    }
    idle = go;
    layer.classList.add('is-idle');
    footSet('cancel');
    drawZone();
    hint.textContent = '';
    if (!armed) hold3(inHandNow);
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
    fx.clear();
    const was = snap();
    layer.classList.remove('is-idle', 'has-lying');
    if (lying.length) { s.gather(); lying = []; }
    clearRes();
    curRolls = rolls;
    layLanded();
    roomFor(rolls);
    s.fit();
    fold(was);
    hopSet = null;
    const to = aim(dice.length === 1);
    pool.style.top = `${to.sy}px`;
    const k = power;
    power = 0;
    const from = fromPoint();
    const parts = unitsOf(rolls).map((us) => us.reduce((n, u) => n + (u.sides === 100 ? 2 : 1), 0));
    /** @param {any[]} got кубики броска: эффект летит вместе с ними */
    const made = (got) => { let n = 0; fx.fly(rolls, parts.map((c) => got.slice(n, (n += c))), from, cur, evs); };
    if (rollWay() === 'self' && !solo) {
      take(dice.length);
      if (same) hint.textContent = `Кубики те же, что до «Отменить»: лягут так же. Смахните или нажмите`;
      await3(my, () => s.hold({ dice, from, to, stay: true, made }), done, bare);
      return;
    }
    thrown = true;
    hint.textContent = same ? 'Кубики те же, что до «Отменить»' : '';
    await3(my, () => s.toss({ dice, from, to, keep: true, power: k, ...fx.fan(rolls, parts, cur), made }), done, bare);
  };

  /**
   * Кубики легли: итог, панель, цвет кубиков.
   * @param {number} my @param {any[]} rolls @param {any[][]} groups кубики по броскам @param {string} [why] чем изменили лежащий бросок
   */
  function afterLand(my, rolls, groups, why = '') {
    if (my !== turn || !t3) return;
    landed = true;
    thrown = true;
    layer.classList.remove('is-hold');
    quietSet(false);
    const R = rays();
    if (R && rayHit()) R.word = cur.adv ?? cur.cmd.adv ?? 0;
    // сколько раз кубики легли: проверка ждёт именно новый итог, а не прежний
    /** @type {any} */ (globalThis).APP_ROLL2_LANDS = (/** @type {any} */ (globalThis).APP_ROLL2_LANDS || 0) + 1;
    undo = null;
    curRolls = rolls;
    curGroups = groups;
    lying = groups.flat();
    hint.textContent = '';
    const spots = drawSum(rolls, groups);
    footSet('close');
    drawLanded();
    if (!solo) lift();
    // кнопки над кубиками встают, когда рука разложила их по местам
    if (spots.length) t3.place(spots).then(() => { if (my === turn && open && landed) drawTaps(); });
    else drawTaps();
    paint(rolls, groups);
    fate(rolls);
    fx.land(rolls, groups, why);
    if (solo) soloOut(my, rolls[0]);
  }

  /**
   * Двадцатка и единица. Причина: кубик лёг этой гранью. 20: число тяжёлое, оно падает на лист сверху и бьёт по нему,
   * плитки подскакивают ещё раз, сильнее, чем от кубика. 1: число не держится, съезжает вниз и ложится криво.
   * Одно движение, один удар, дальше всё лежит. @param {any[]} rolls
   */
  function fate(rolls) {
    if (calm()) return;
    const n = /** @type {HTMLElement | null} */ (res.querySelector('.r2-total'));
    if (!n || rolls.length > 1) return;
    if (rolls[0].crit || (rolls[0].kind === 'surge' && rolls[0].total === (rolls[0].wave ?? 1))) {
      n.animate([{ transform: 'translateY(-10px) scale(2.1)', opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'translateY(0) scale(1)', opacity: 1 }], { duration: 190, easing: 'cubic-bezier(.6, 0, .95, .5)' });
      const my = turn;
      setTimeout(() => {
        if (my !== turn || !open) return;
        const c = cv.getBoundingClientRect();
        const r = n.getBoundingClientRect();
        hop(r.left + r.width / 2 - c.left, r.top + r.height / 2 - c.top, 1.5);
        ui.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(5px)', offset: .2 }, { transform: 'translateY(-1.5px)', offset: .5 }, { transform: 'translateY(0)' }], { duration: 220, easing: 'ease-out' });
      }, 190);
    } else if (rolls[0].fumble) {
      n.animate([{ transform: 'translateY(-24px) rotate(0)', opacity: 0 }, { transform: 'translateY(-9px) rotate(0)', opacity: 1, offset: .4, easing: 'cubic-bezier(.5, 0, .9, .6)' }, { transform: 'translateY(3px) rotate(-9deg)', offset: .8 }, { transform: 'translateY(2px) rotate(-7deg)', opacity: 1 }], { duration: 420, fill: 'forwards' });
    }
  }

  /** Двадцатка золотеет, единица краснеет, кубик «не в счёт» темнеет; пятно света под кубиком — в тон. */
  function paint(/** @type {any[]} */ rolls, /** @type {any[][]} */ groups) {
    if (!t3) return;
    let gold = false;
    let red = false;
    // луч, который мастер назвал промахом, гаснет вместе со своим числом
    const R = rolls.length > 1 && rayHit() && rolls[0]?.kind === 'attack' ? rays() : null;
    const lost = (/** @type {number} */ i) => R?.say(i) === 'мимо';
    rolls.forEach((e, i) => {
      const twenty = D20.has(e.kind) && e.dice.every((/** @type {any} */ d) => d.d === 20);
      e.dice.forEach((/** @type {any} */ d, /** @type {number} */ n) => {
        const die = groups[i]?.[n];
        if (!die || d.d === 100) return;
        const v = Math.abs(d.v);
        t3?.tone(die, d.off || lost(i) ? 'dim' : twenty && v === 20 ? 'gold' : twenty && v === 1 ? 'red' : '');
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
    const on = e.dice.filter((/** @type {any} */ d) => !d.off).map((/** @type {any} */ d) => (d.by ? `${d.v} (${d.by}: была ${d.was})` : e.kind === 'dmg' && d.was !== undefined ? `${d.v} (было ${d.was})` : d.v));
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
    if (rolls.length > 1) field.style.height = '';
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
      opts.after?.(res, e);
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
        const row = el('div', 'r2-row' + (two && g.length > halfOf(rolls) ? ' is-wide' : '') + (two && e.kind === 'dmg' ? ' is-mini' : ''));
        if (e.id) row.dataset.ids = e.id;
        const step = stepOf(g);
        // ряды поровну: 4 кубика — 2 и 2, а не 3 и 1; кубики занимают не больше половины ширины
        const most = Math.max(1, Math.floor((Math.min(field.clientWidth, 440) * WIDE) / step));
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
          if (R.sel === i) return;
          const was = panel.getBoundingClientRect();
          R.tap(i);
          rayZone();
          if (Math.abs(panel.getBoundingClientRect().top - was.top) > 1) hold3(was);
        };
        if (R) {
          row.classList.add('is-ray');
          slot.addEventListener('click', (ev) => { ev.stopPropagation(); pickRay(); });
          t.setAttribute('aria-label', `${R.name(i)}: ${e.total}. Что с ним можно сделать`);
        }
        t.addEventListener('click', (ev) => { ev.stopPropagation(); if (R && R.sel !== i) pickRay(); else why(e); });
        const h = el('span', 'r2-row-h');
        const name = R ? R.name(i) : two && nameOf[String(e.id)] ? nameOf[String(e.id)] : rowName(e, many);
        if (name && (!two || R || nameOf[String(e.id)])) h.append(el('span', 'r2-row-n', name));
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
      const even = two ? rows.filter((r) => r.g.length <= halfOf(rolls)) : rows;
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
      } else if (two && rolls.every((e) => e.kind === 'attack') && rayHit()) {
        // лучи: что делать с числом, говорит карточка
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
    // ночью разом бросают заряды нескольких вещей и Знамение: у каждого числа своё имя, иначе не понять, чьё оно (ОЩ-52)
    if (!own && curRolls.length > 1 && e.of && (e.kind === 'charges' || e.kind === 'die')) {
      const t = opts.name?.(e) || '', at = t.indexOf(': '), n = at > 0 ? t.slice(at + 2) : '';
      const kin = curRolls.filter((x) => x.kind === e.kind && x.of === e.of);
      if (n) return kin.length > 1 ? `${n}, ${kin.findIndex((x) => x.id === e.id) + 1}` : n;
    }
    // просто кость (Знамение: три к20 подряд): какая по счёту, слово «кость» ничего не добавляет
    if (!KIND[e.kind]) return own || (curRolls.some((x) => x.kind === 'surge-table') ? 'Для исхода' : curRolls.length > 1 ? `Кубик ${curRolls.findIndex((x) => x.id === e.id) + 1}` : what);
    // два броска одного вида урона (меч и приём, две кары): чей второй, говорит имя умения
    if (!own && many && curRolls.some((x) => x !== e && x.tags?.[0] === e.tags?.[0])) own = opts.rules?.acts?.get?.(e.of)?.a?.n || '';
    return (own ? `${own}, ${what.charAt(0).toLowerCase()}${what.slice(1)}` : what) + away;
  }

  /**
   * Итог урона по ядру (зовут сразу после ctx.play, как ask): отдельный урон (Град шипов, Широкий удар) в сумму удара не
   * идёт, у Стрелы-молнии при промахе идёт половина, Проклятие прибавляет без кубика. Мастеру называют именно этот итог.
   * @param {{total: number, apart?: string[], plus?: string, late?: string}} o late — слова об уроне, который решает спасбросок цели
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
    if (landed) useTrack();
    const all = res.querySelector('.r2-total');
    if (!all) return;
    // прежний итог (кость перебросили, и строка о нём уже неверна) уходит первым
    for (const x of res.querySelectorAll('.r2-all')) x.remove();
    if (curRolls.length > 1) all.textContent = String(o.total);
    else if (o.late && (o.apart || []).includes(String(curRolls[0].id))) {
      // брошен только яд, а сам удар без кубика (духовая трубка: 1): крупно встаёт то, что проходит точно
      all.textContent = String(o.total);
    } else if (o.total !== curRolls[0].total && !(o.apart || []).includes(String(curRolls[0].id))) {
      res.append(el('span', 'r2-all', `Всего ${o.total}${o.plus ? `: ${o.plus}` : ''}`));
    }
    // урон, который решает спасбросок цели: сразу под итогом, чтобы его не назвали вместе с ударом
    if (o.late) res.append(el('span', 'r2-all r2-late', o.late));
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
    // число без кубиков встаёт и на дорожку шагов
    const at = use.steps?.indexOf('Урон') ?? -1;
    if (at >= 0) stepVals[at] = String(v);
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
    const lucky = luckyLine(e);
    if (lucky) b.append(el('span', 'r2-sum-d', lucky));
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
   * @param {any[]} events @param {any} [cmd] чем: у умения, чей кубик вылетает из лежащего или срывается с места (parts/rolls.js, GROW и REDO), он падает и по кнопке «Сделать»
   */
  function again(events, cmd) {
    if (!open || !landed || !t3) return false;
    const born = cmd?.t === 'use' && (fx.grows(cmd.act) || fx.redoes(cmd.act)) && !calm();
    const ids = new Set(curRolls.map((e) => e.id));
    const re = events.filter((e) => e.t === 'roll' && e.re && ids.has(e.id));
    // прибавка своим числом, без кости и мимо самого броска («Всплеск мощи» под итогом урона): кубики лежат, рисунок играет на них
    if (!re.length) { if (cmd?.t === 'use' && events.some((e) => e.t === 'roll') && !events.some((e) => e.dice?.length)) fx.gift(cmd.act, curGroups.at(-1) || []); return false; }
    const was = new Map(curRolls.map((e) => [e.id, e]));
    const rolls = curRolls.map((e) => re.find((x) => x.id === e.id) || e);
    moved = true;
    evs = events;
    hideNums(rolls);
    if (born) because = cmd.act;
    if (!moreThrow && !born) {
      curRolls = rolls;
      drawLanded();
      const spots = drawSum(rolls, curGroups);
      if (spots.length) t3.place(spots);
      paint(rolls, curGroups);
      fx.gift(because || (cmd?.t === 'use' ? cmd.act : ''), curGroups[rolls.findIndex((e) => re.includes(e))] || [], cmd?.opts);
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
      if (!advTurn && (same >= 0 || sig(e) === sig(old))) {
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

  /** Бросок начинается с карточки (throw-card.js): что было в руке. @param {{node: HTMLElement, rect: DOMRect} | null} was */
  function arm(was) { armed = was || { node: document.createElement('div'), rect: new DOMRect(8, layer.clientHeight, 10, 10) }; }
  /** Карточка сказала «Бросить»: применить выбранное на ней и бросить. @param {any[]} list @param {number} k */
  function fire(list, k) {
    if (!open || !idle) { armed = null; return; }
    for (const it of list) { if (!open || !idle) break; opts.boost?.apply(cur, { add: it }); }
    throwNow(k);
  }

  /** Лучи, что остались, одним броском (кнопка на карточке). */
  function together() {
    const R = rays();
    if (open && idle && R && rayHit()) opts.boost?.apply(cur, { cmd: { count: R.n - R.cur } });
  }

  /**
   * Кубик, который бросает не игрок (к20 волны после заклинания): карточки нет, он пролетел по листу, лёг, под ним число
   * и что оно значит, и рука его убирает. Коснулись экрана — убрали раньше. @param {() => void} play бросок @param {(e: any) => void} then
   */
  function alone(play, then) {
    if (open) return;
    solo = then;
    layer.classList.add('is-solo');
    arm(null);
    play();
    if (!open || !idle) { solo = null; armed = null; layer.classList.remove('is-solo'); return; }
    fire([], 0);
  }
  /** Кубик лёг сам: дать прочесть и убрать. @param {number} my @param {any} e */
  function soloOut(my, e) {
    const go = () => {
      clearTimeout(t);
      layer.removeEventListener('click', go, true);
      if (my !== turn || !open || !solo) return;
      const f = solo;
      solo = null;
      close();
      opts.done?.();
      setTimeout(() => { layer.classList.remove('is-solo'); f(e); }, 240);
    };
    const t = setTimeout(go, e.total === 1 ? 1700 : 1400);
    layer.addEventListener('click', go, true);
  }

  const api = {
    /** для проверок и показа: чем изменят лежащий бросок @param {string} w */
    cause(w) { shown = w; },
    arm, fire, together, alone,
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
