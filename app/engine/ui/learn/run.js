// ХОД УРОКА: настоящий лист с пробным героем, поверх него одна полоса со словами и рамка у того, что нажать.
//
// Алексей 2026-12-26 об образце: «пускай всегда игрок сам это делает, не надо ему показывать… ты его ведёшь по каждому шагу
// и не даёшь нажать ничего, кроме того, что надо, это хорошо. Иногда там нужно просто прочитать и нажать „Дальше“…
// пускай эта кнопка немножечко подсказывает, что именно её нужно будет нажать следующим».
//
// ЗАКОН РАМКИ: ярче всего на экране то, о чём речь (Алексей 2026-12-26: «кнопка „Дальше“ светится ярче, чем то, что ты
// пытаешься подсветить… добавить указатель»). К этому месту от полосы вылетает золотая стрелка и касается его; само место
// в золотой рамке. Надо нажать — рамка дышит, стрелка стоит. Надо прочитать — стрелка тихо подталкивает, а «Дальше» тихая,
// тонкая рамка на ней проступает позже, когда уже прочитали. Живое на экране одно, экран не темнеет.
// Нажатие мимо ничего не делает, только рамка вздрагивает: сбиться с пути нельзя.
//
// СВОЙ ПУТЬ (steps.js): вписал или выбрал своё — урок не спорит, а показывает, что нужное уже сделано, и идёт дальше с ним.
//
// Для проверок (tests/ui/learn.test.js) на слое урока лежит текущий шаг: data-lesson, data-step, data-act, data-dir, data-text, data-long,
// data-own (вписано своё, и это подкрепили), data-ahead (номер шага, который оказался уже сделан).

import { el } from '../tabs/parts.js';
import { goldBtn, softBtn, closeBtn } from '../buttons.js';
import { apply } from '../../core/apply.js';
import { derive } from '../../core/derive.js';
import { fightPlaces } from '../../core/places.js';
import { mountSheet } from '../sheet.js';
import { wide } from '../wide-mode.js';
import { trialHero } from './heroes.js';
import { covered, shown, under, wordsOf } from './find.js';
import { markDone } from './seen.js';
import { lendSettings } from './own.js';
import { trialParty, trialSave } from './friends.js';

/** @typedef {import('./steps.js').Step} Step @typedef {import('./steps.js').Lesson} Lesson */

/** Сколько ждать, пока шторка доиграет эффект и откроет место шага: 140 проверок, около 10 секунд. */
const COVER = 140;
const wait = (/** @type {number} */ ms) => new Promise((r) => { setTimeout(r, ms); });
/** Действия, которые продолжаются движением пальца: их события не режем и вне нужного места. */
const MOVES = new Set(['swipe', 'drag', 'hold']);

/**
 * @param {HTMLElement} root корень приложения
 * @param {{ rules: any, lesson: Lesson, next?: Lesson | null, door?: string, onEnd: (next?: Lesson) => void }} o  onEnd — урок закрыт; next — открыть этот; door — за какой дверью урок
 * @returns {{stop: () => void, readonly target: Element | null, readonly sign: DOMRect | null, readonly others: Element[]}} для проверок: место шага и что годится вместо него
 */
export function runLesson(root, o) {
  const lesson = { ...o.lesson, ...o.lesson.byTable?.(o.rules) };
  // на планшете и компьютере шторок нет: шаг со шторкой заменён своим
  const big = (/** @type {import('./steps.js').Step} */ s) => (wide() === 'desk' && s.desk !== undefined ? s.desk : s.wide);
  /** Шаги для нынешнего вида листа; from — номер шага в самом уроке. */
  const plan = () => lesson.steps.flatMap((s, from) => { const w = wide() ? big(s) : undefined; return w === null ? [] : [{ s: w || s, from }]; });
  let list = plan(), seenAs = wide();
  let steps = list.map((x) => x.s);
  const hero = trialHero(lesson.hero);
  lesson.set?.(hero);
  let start = hero;
  // бой уже идёт, метка уже стоит: это делает ядро до показа, без эффектов
  for (const cmd of lesson.before || []) { const r = apply(start, cmd, o.rules); if (!r.no) start = r.hero; }
  if (lesson.first) putFirst(start, lesson.first, o.rules);
  // без onStep и save: из урока ничего не пишется ни на телефон, ни на сервер; без learn: в «Настройках» урока нет «Обучения»
  const giveBack = lendSettings();
  mountSheet(root, { hero: start, rules: o.rules, tab: lesson.tab || 'fight', right: 'magic', dice: lesson.dice, ...(lesson.party ? { party: trialParty(lesson.party) } : {}), ...(lesson.save ? { save: trialSave() } : {}), onHome: () => {} });

  let i = 0, dead = false, run = 0;
  /** @type {Step} */ let step = steps[0];
  /** @type {Element | null} */ let target = null;
  let live = false; // шаг виден и ждёт игрока
  let tapped = false;
  /** Что игрок сделал по-своему: об этом говорят следующие шаги. @type {import('./steps.js').Did} */
  const did = { typed: '', pick: '' };
  let note = ''; // подкрепление первой строкой следующего шага
  /** Последнее вписанное игроком: лист сам тоже кладёт в поля слова, их за ответ не считаем. */
  const pen = { v: '', at: 0 };
  let praised = false; // вписано своё и годится: шаг стал шагом на чтение
  const word = (/** @type {import('./steps.js').Say | undefined} */ s) => (typeof s === 'function' ? s(did) : s || '');

  const layer = el('div', 'learn');
  layer.dataset.lesson = lesson.id;
  // всё, что сейчас не нужно глазу, гаснет: свет остаётся на месте шага (просьба Алексея 2026-12-26)
  const veil = el('i', 'learn-veil');
  const look = el('i', 'learn-look');
  const ring = el('i', 'learn-ring');
  const point = el('i', 'learn-point');
  point.append(arrow());
  // жест: большая стрелка сама едет туда, куда вести палец (Алексей 2026-12-26: «очень долго соображаешь, где право, где лево»)
  const glide = el('i', 'learn-glide');
  glide.innerHTML = '<svg viewBox="0 0 124 64" aria-hidden="true"><path d="M6 22h62V6l50 26-50 26V42H6z"/></svg>';
  const bar = el('section', 'learn-bar');
  bar.setAttribute('role', 'dialog');
  bar.setAttribute('aria-label', 'Урок');
  const line = el('i', 'learn-line');
  const num = el('span', 'learn-num');
  const words = el('div', 'learn-words');
  words.setAttribute('aria-live', 'polite');
  const acts = el('div', 'learn-acts');
  bar.append(line, closeBtn(() => finish(), 'learn-x', 'Выйти из урока'), num, words, acts);
  layer.append(veil, look, glide, bar, ring, point);
  // внутри листа: там живут краски облика; касания полосы до жеста шторок не доходят
  for (const n of ['touchstart', 'touchmove', 'touchend']) layer.addEventListener(n, (e) => e.stopPropagation());
  (root.closest('.skin-on') || root.querySelector('.skin-on') || root).append(layer);

  const seek = (/** @type {import('./steps.js').Where | undefined} */ w) => {
    if (!w) return null;
    const e = typeof w === 'string' ? [...document.querySelectorAll(w)].find(shown) : w(did);
    return e && shown(e) ? e : null;
  };
  const find = (/** @type {Step} */ s) => seek(s.at);
  /** О чём именно слова шага: к этому встаёт стрелка, обведено всё место. */
  const signOf = () => {
    const e = !step.sign ? null : typeof step.sign === 'string' ? target?.querySelector(step.sign) : step.sign(did);
    return e && shown(e) ? e : null;
  };

  // ── рамка, тонкая линия и полоса держатся за свои места ──
  /** @param {HTMLElement} f @param {Element | null} e @param {number} p отступ */
  const hug = (f, e, p) => {
    const r = e?.isConnected ? e.getBoundingClientRect() : null;
    f.classList.toggle('is-on', live && !!r && r.width > 0);
    if (!r || !e) return r;
    f.style.transform = `translate(${r.left - p}px, ${r.top - p}px)`;
    f.style.width = `${r.width + p * 2}px`;
    f.style.height = `${r.height + p * 2}px`;
    f.style.borderRadius = `${(parseFloat(getComputedStyle(e).borderTopLeftRadius) || 8) + p}px`;
    return r;
  };
  /** Открытая карточка, на которую полоса ложится по ширине. */
  const card = () => {
    const d = document.querySelector('.drawer.is-in:not(.is-behind)'), r = d?.getBoundingClientRect(), b = bar.getBoundingClientRect();
    return d && r && !document.querySelector('.r2-layer.is-open') && r.right > b.left + 4 && r.left < b.right - 4 ? d : null;
  };
  /**
   * Где стоять полосе: где она не ляжет на открытую карточку, а если всё равно, то где свободнее
   * (Алексей 2026-12-26: «Объяснение куда-то ушло за экран»: полоса накрыла верх карточки, хотя снизу было пусто).
   * @param {number} up свободно над местом @param {number} down под ним @param {number} top @param {number} h видимая часть экрана
   */
  const sideFor = (up, down, top, h) => {
    const free = up > down ? 'top' : 'bottom', need = bar.offsetHeight + 14, d = card()?.getBoundingClientRect();
    if (up < need || down < need || !d) return free;
    const over = Math.max(0, need - (d.top - top)), under = Math.max(0, need - (top + h - d.bottom));
    return Math.abs(over - under) < 2 ? free : over < under ? 'top' : 'bottom';
  };
  /**
   * Карточка во весь экран: подвинуть её, чтобы полоса легла рядом, а не поверх. Карточка сама считает своё место
   * (cards.js), урок только говорит, сколько у края занято.
   * @param {'top' | 'bottom' | ''} side @returns {boolean} место поменялось
   */
  const yieldRoom = (side) => {
    const css = document.documentElement.style, own = document.querySelector('.drawer-layer'), L = own?.getBoundingClientRect();
    const n = !side || !L ? 0 : Math.max(0, Math.ceil(bar.offsetHeight + 10 - (side === 'top' ? L.top : innerHeight - L.bottom)));
    const want = `${side === 'top' ? n : 0}|${side === 'bottom' ? n : 0}`;
    if (want === held) return false;
    held = want;
    const [t, b] = want.split('|');
    if (t === '0') css.removeProperty('--learn-t'); else css.setProperty('--learn-t', `${t}px`);
    if (b === '0') css.removeProperty('--learn-b'); else css.setProperty('--learn-b', `${b}px`);
    own?.dispatchEvent(new Event('place'));
    return true;
  };
  let held = '0|0';
  /** Повернули планшет или сузили окно: у листа другой вид, а у шагов другие слова и места. Урок стоит на том же шаге. */
  const turned = () => {
    seenAs = wide();
    if (i >= list.length) return;
    const from = list[i].from, was = steps[i];
    list = plan();
    steps = list.map((x) => x.s);
    const at = list.findIndex((x) => x.from >= from);
    i = at < 0 ? steps.length : at;
    if (i >= steps.length) over(); else if (steps[i] !== was) begin();
  };
  const place = () => {
    if (dead) return;
    if (!root.isConnected || !layer.isConnected) { stop(); return; }
    requestAnimationFrame(place);
    if (seenAs !== wide()) turned();
    if (target && !target.isConnected) target = find(step) || target;
    const vv = window.visualViewport;
    const top = vv ? vv.offsetTop : 0, h = vv ? vv.height : innerHeight;
    layer.style.setProperty('--kb', `${Math.max(0, innerHeight - top - h)}px`);
    const r = target?.isConnected ? target.getBoundingClientRect() : null, sign = r && live ? signOf() : null, s = sign ? wordBox(sign) : null;
    const need = r ? sideFor(Math.min(r.top, s?.top ?? r.top) - top, top + h - Math.max(r.bottom, s?.bottom ?? 0), top, h) : step.side || 'bottom';
    if (live && layer.dataset.side !== need) layer.dataset.side = need;
    const go = acts.querySelector('.learn-next');
    const does = !!step.act && !praised;
    hug(look, step.act === 'drag' ? seek(step.to) : does ? null : target, 4);
    hug(ring, does ? target : go, 4);
    layer.classList.toggle('is-telling', !does && !!r);
    layer.classList.toggle('is-swiping', live && step.act === 'swipe');
    aim(live && step.act !== 'swipe' ? s || r : null);
    light(r, s);
  };
  /** @type {Element | null} */ let lit = null; // чьё место освещено
  let litAt = 0;
  /**
   * Свет на месте шага, вокруг темно. Выбирать можно из нескольких — светлы все; тащить — светел и путь; провести — темно всё, кроме
   * стрелки. Пока летят кубики и открываются окна, темноты нет.
   * @param {DOMRect | null} r @param {DOMRect | null} s знак, к которому стрелка
   */
  const light = (r, s) => {
    const swipe = step.act === 'swipe', on = live && !praised && (swipe || (!!r && r.width > 0 && !target?.matches('.r2-res'))); // итог броска и так на тёмном: кубик не гасим
    veil.classList.toggle('is-on', on);
    if (!on) return;
    const more = swipe ? [] : [step.act === 'drag' ? seek(step.to) : null, ...(step.or?.() || []), target?.matches('.vit-hp') ? document.querySelector('.hero-top .hp-seal') : null].filter((e) => e && shown(e)).map((e) => /** @type {Element} */ (e).getBoundingClientRect());
    const all = r && !swipe ? [r, ...(s ? [s] : []), ...more] : [], p = 8;
    const x = all.length ? Math.min(...all.map((q) => q.left)) - p : innerWidth / 2, y = all.length ? Math.min(...all.map((q) => q.top)) - p : innerHeight / 2;
    const w = all.length ? Math.max(...all.map((q) => q.right)) + p - x : 0, h = all.length ? Math.max(...all.map((q) => q.bottom)) + p - y : 0;
    const now = performance.now();
    if (lit !== target) { lit = target; litAt = now; }
    veil.classList.toggle('is-moving', now - litAt < 340);
    veil.style.transform = `translate(${x}px, ${y}px)`;
    veil.style.width = `${w}px`;
    veil.style.height = `${h}px`;
    veil.style.borderRadius = `${all.length === 1 && target ? (parseFloat(getComputedStyle(target).borderTopLeftRadius) || 8) + p : 16}px`;
  };
  /** Стрелка стоит у места со стороны полосы, а тесно там — с другой свободной. @param {DOMRect | null} r */
  const aim = (r) => {
    const on = !!r && r.width > 0;
    const b = bar.getBoundingClientRect();
    if (!on || !r) { point.classList.remove('is-on'); return; }
    const mx = Math.min(Math.max(r.left + r.width / 2, 18), innerWidth - 18), my = r.top + r.height / 2;
    const up = layer.dataset.side === 'top';
    const at = {
      up: { x: mx, y: r.bottom + GAP, free: (up ? innerHeight : b.top) - r.bottom },
      down: { x: mx, y: r.top - GAP, free: r.top - (up ? b.bottom : 0) },
      left: { x: r.right + GAP, y: my, free: innerWidth - r.right },
      right: { x: r.left - GAP, y: my, free: r.left },
    };
    const order = /** @type {(keyof typeof at)[]} */ ([...(r.width < 40 && !target?.closest('.ft-card, .num-t') ? ['left', 'right'] : []), ...(up ? ['down', 'up'] : ['up', 'down']), 'left', 'right']); // у монеты сбоку: снизу и сверху имена плиток
    const way = order.find((k) => at[k].free >= ARROW + GAP + 2) || order[0];
    point.dataset.way = way;
    if (!point.classList.contains('is-on')) { // вылетает из полосы: оттуда, где о месте сказано
      point.style.transition = 'none';
      point.style.transform = `translate(${b.left + b.width / 2}px, ${up ? b.bottom - 20 : b.top + 20}px)`;
      void point.offsetWidth;
      point.style.transition = '';
      point.classList.add('is-on');
    }
    point.style.transform = `translate(${at[way].x}px, ${at[way].y}px)`;
  };
  requestAnimationFrame(place);

  const sit = (/** @type {string} */ cls) => {
    ring.classList.remove('is-in', 'is-no');
    void ring.offsetWidth;
    ring.classList.add(cls);
  };

  const paint = () => {
    layer.dataset.step = `${i + 1}`;
    layer.dataset.act = step.act || 'read';
    layer.dataset.dir = step.dir || '';
    layer.dataset.text = step.text || '';
    layer.dataset.long = step.long ? '1' : '';
    num.textContent = `шаг ${i + 1} из ${steps.length}`;
    line.style.transform = `scaleX(${(i + 1) / steps.length})`;
    tell(word(step.say), word(step.more), note);
    note = '';
    acts.replaceChildren(...(step.act ? [] : [further(() => next())]));
  };
  /** Слова полосы. @param {string} say @param {string} more @param {string} [own] что игрок только что сделал по-своему */
  const tell = (say, more, own) => {
    words.replaceChildren(...(own ? [el('span', 'learn-own', own)] : []), el('b', 'learn-say', say), ...(more ? [el('span', 'learn-more', more)] : []));
  };
  const further = (/** @type {() => void} */ f) => softBtn('Дальше', f, 'learn-next');

  /** Вписано своё: годится — подкрепить, не годится — подсказать. true — предложенное слово в слово, можно идти дальше. */
  let saidOf = '';
  const written = () => {
    const f = /** @type {HTMLInputElement | null} */ (target), v = f?.value.trim() || '';
    const mine = !!v && v === pen.v;
    if (mine && Date.now() - pen.at < (same(v, step.text) ? 400 : 900)) return false; // ещё пишет
    if (mine && same(v, step.text)) { did.typed = v; return true; }
    const no = mine ? step.ok?.(v) ?? '' : '';
    const key = mine ? `${v}|${no}` : '';
    if (key === saidOf) return false;
    saidOf = key;
    praised = mine && !no;
    layer.dataset.act = praised ? 'read' : 'type';
    layer.dataset.own = praised ? '1' : '';
    if (praised) {
      did.typed = v;
      tell(`Получилось: вы вписали «${v.length > 28 ? `${v.slice(0, 27).trim()}…` : v}»`, word(step.won) || 'Предлагали другое, но важно само действие, и вы его уже сделали. Дальше пойдём с вашим.');
      acts.replaceChildren(further(() => { did.typed = f?.value.trim() || v; next(); }));
      sit('is-in');
    } else {
      tell(word(step.say), no || word(step.more));
      acts.replaceChildren();
    }
    return false;
  };

  /** Начать шаг: дождаться, пока его место появится и перестанет двигаться. */
  async function begin() {
    const mine = ++run;
    tapped = false;
    live = false;
    praised = false;
    saidOf = '';
    layer.dataset.act = 'wait';
    layer.dataset.own = '';
    bar.classList.remove('is-on');
    step = steps[i];
    /** @type {DOMRect | null} */ let was = null;
    let still = 0, rolled = 0, hid = 0;
    for (let k = 0; ; k++) {
      if (dead || mine !== run) return;
      if (k > 5 && steps[i].skip?.(did)) { next(); return; }
      if (k > 5 && already()) return;
      if (k === LOST) lost();
      if (!step.at) break;
      target = find(step);
      if (target) {
        const r = target.getBoundingClientRect();
        still = was && Math.abs(was.top - r.top) < 1 && Math.abs(was.left - r.left) < 1 && Math.abs(was.height - r.height) < 1 ? still + 1 : 0;
        was = r;
        if (still >= 2) {
          if (step.skip?.(did)) { next(); return; }
          const box = scrollBox(target);
          if (box && r.height < box.clientHeight && (!inside(r, box.getBoundingClientRect()) || under(target)) && rolled < 2) { target.scrollIntoView({ block: 'center' }); rolled++; still = 0; was = null; } else if (!covered(target) || hid++ > COVER) break;
        }
      }
      await wait(70);
    }
    if (!step.at) { target = null; await wait(260); }
    if (dead || mine !== run || already()) return;
    paint();
    await settle(mine);
    if (dead || mine !== run) return;
    live = true;
    sit('is-in');
    bar.classList.add('is-on');
    // просили нажать, а места больше нет (карточка улеглась, и «Читать целиком» уже ни к чему): шаг начинается заново,
    // сам решает, нужен ли он ещё, и не держит игрока перед пустотой
    for (let gone = 0; !dead && mine === run;) {
      if (step.act && (step.act === 'type' ? written() : step.done ? step.done() : tapped)) { next(); return; }
      gone = step.act === 'tap' && !step.done && step.at && !(target?.isConnected && target.getBoundingClientRect().height) ? gone + 1 : 0;
      if (gone > 5) { begin(); return; }
      await wait(80);
    }
  }
  /** Слова готовы, и видно, сколько места им нужно: выбрать край и отодвинуть карточку. @param {number} mine */
  async function settle(mine) {
    const r = target?.isConnected ? target.getBoundingClientRect() : null;
    if (!r || !card()) { yieldRoom(''); return; }
    const e = signOf()?.getBoundingClientRect();
    const side = sideFor(Math.min(r.top, e?.top ?? r.top), innerHeight - Math.max(r.bottom, e?.bottom ?? 0), 0, innerHeight);
    // место шага выше того, что останется: карточку не жмём, оно и так видно не всё
    const fits = r.height + bar.offsetHeight + 90 < innerHeight;
    layer.dataset.side = side;
    if (!yieldRoom(fits ? side : '')) return;
    /** @type {DOMRect | null} */ let was = null;
    for (let k = 0, still = 0, rolled = false; k < 14 && still < 2; k++) {
      await wait(50);
      if (dead || mine !== run || !target?.isConnected) return;
      const n = target.getBoundingClientRect(), box = scrollBox(target);
      // маленький телефон: сжатой карточке не осталось места на само описание, пусть лучше полоса ляжет на её низ
      if (held !== '0|0' && box && box.clientHeight < n.height + 16) { yieldRoom(''); rolled = false; was = null; still = 0; continue; }
      if (!rolled && box && n.height < box.clientHeight && (!inside(n, box.getBoundingClientRect()) || under(target))) { target.scrollIntoView({ block: 'center' }); rolled = true; was = null; still = 0; continue; }
      still = was && Math.abs(was.top - n.top) < 1 && Math.abs(was.height - n.height) < 1 ? still + 1 : 0;
      was = n;
    }
  }
  /** Нужное уже сделано до того, как урок о нём попросил: сказать об этом и идти дальше. */
  const already = () => {
    if (!step.act || !step.done?.()) return false;
    note = 'Это вы уже сделали сами.';
    layer.dataset.ahead = `${i + 1}`;
    next();
    return true;
  };
  /** Места шага нет слишком долго: лист ушёл не туда. Не держать игрока перед пустым экраном. */
  const lost = () => {
    layer.dataset.side = 'bottom';
    tell('Лист ушёл в сторону от урока', 'Такое бывает. Начните урок сначала: ваш собственный герой при этом не меняется.');
    acts.replaceChildren(softBtn('К списку', () => finish()), goldBtn('Начать сначала', () => finish(lesson), 'learn-next'));
    bar.classList.add('is-on');
  };

  function next() {
    if (dead) return;
    // дописал: клавиатура уходит и больше не закрывает лист
    if (step.act === 'type') /** @type {HTMLElement | null} */ (target)?.blur();
    i += 1;
    if (i >= steps.length) { over(); return; }
    begin();
  }

  // ── нажатия: в уроке отвечает только то, о чём речь ──
  const guard = (/** @type {Event} */ e) => {
    if (!e.isTrusted) return;
    const t = e.target instanceof Element ? e.target : null;
    if (t && layer.contains(t)) return;
    // кубик в руке («Бросаю сам») бросают и между шагами
    if (!live && t?.closest('.r2-layer')) return;
    const main = !!t && !!target?.contains(t);
    const own = live && !main && t ? step.or?.().find((x) => x.contains(t)) : undefined;
    const on = live && !!step.act && (main || !!own);
    if (e.type === 'click') {
      if (on) {
        tapped = true;
        did.pick = own ? step.name?.(own) || nameOf(own) : step.or ? '' : did.pick;
        if (own) note = `Вы выбрали своё: «${did.pick}». Так тоже верно.`;
        return;
      }
      if (live && step.act && MOVES.has(step.act)) { e.preventDefault(); e.stopImmediatePropagation(); return; }
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    if (on) return;
    if (live && step.act === 'swipe') return;
    if (live && step.act && MOVES.has(step.act) && !/down|start/.test(e.type)) return;
    e.stopImmediatePropagation();
    if (e.type === 'pointerdown' && live) sit('is-no');
  };
  const EV = ['pointerdown', 'pointerup', 'mousedown', 'touchstart', 'touchmove', 'touchend', 'contextmenu', 'click'];
  for (const n of EV) window.addEventListener(n, guard, { capture: true, passive: false });
  // урок закрывают и клавишей: без неё на компьютере полоса ловила бы внимание зря
  const key = (/** @type {KeyboardEvent} */ e) => {
    if (e.key === 'Escape') { e.stopImmediatePropagation(); finish(); return; }
    // «Готово» на клавиатуре: дописал. Дело делает кнопка листа, о ней следующий шаг
    if (e.key === 'Enter' && e.target instanceof HTMLInputElement) { e.preventDefault(); e.stopImmediatePropagation(); pen.at = 0; return; }
    if (!(e.target instanceof Element && (e.target.matches('input, textarea') || layer.contains(e.target)))) { e.stopImmediatePropagation(); }
  };
  window.addEventListener('keydown', key, true);
  const wrote = (/** @type {Event} */ e) => {
    if (!e.isTrusted || !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) return;
    pen.v = e.target.value.trim();
    pen.at = Date.now();
  };
  window.addEventListener('input', wrote, true);

  // ── конец урока ──
  function over() {
    run++;
    yieldRoom('');
    live = true;
    target = null;
    step = { say: '' };
    layer.dataset.act = 'over';
    markDone(lesson.id, o.door);
    line.style.transform = 'scaleX(1)';
    num.textContent = 'урок пройден';
    words.replaceChildren(el('b', 'learn-say', 'Теперь вы это умеете'), el('span', 'learn-more', lesson.can));
    acts.replaceChildren(softBtn('К списку', () => finish()));
    const nx = o.next;
    if (nx) acts.append(goldBtn('Следующий урок', () => finish(nx), 'learn-next'));
    bar.classList.add('is-on', 'is-over');
    sit('is-in');
  }

  function stop() {
    dead = true;
    run++;
    yieldRoom('');
    for (const n of EV) window.removeEventListener(n, guard, { capture: true });
    window.removeEventListener('keydown', key, true);
    window.removeEventListener('input', wrote, true);
    layer.remove();
    giveBack();
  }
  /** @param {Lesson} [n] */
  function finish(n) {
    stop();
    o.onEnd(n);
  }

  begin();
  return { stop, get target() { return target; }, get sign() { const e = live ? signOf() : null; return e ? wordBox(e) : null; }, get others() { return live ? (step.or?.() || []).filter((e) => e !== target && !target?.contains(e)) : []; } };
}

/** Стрелка-указатель: величина, зазор до места; сколько раз по 70 мс ждать место, прежде чем сказать, что лист ушёл в сторону. */
const ARROW = 38, GAP = 5, LOST = 100;
/** Острие в точке (0, 0), смотрит вверх; поворачивает learn.css. */
function arrow() {
  const s = el('span', 'learn-arrow');
  s.innerHTML = '<svg viewBox="-16 0 32 38" aria-hidden="true"><path d="M0 1.5 L13.5 17 H6 V36 H-6 V17 H-13.5 Z"/></svg>';
  return s;
}
const same = (/** @type {string} */ a, /** @type {string | undefined} */ b) => a.toLowerCase() === (b || '').toLowerCase();
/** Как назвать выбранное: имя плитки или её слова. @param {Element} e */
const nameOf = (e) => wordsOf(e.querySelector('.ft-card-nm, .num-lt') || e).slice(0, 40);

/** Поставить плитки первыми на своих местах «Боя». @param {any} hero @param {string[]} keys @param {any} rules */
function putFirst(hero, keys, rules) {
  const f = fightPlaces(hero, derive(hero, rules), rules);
  for (const k of /** @type {const} */ (['action', 'bonus', 'reaction', 'cls'])) {
    const mine = keys.filter((x) => f[k].all.some((p) => p.key === x));
    if (mine.length) ((hero.prefs ||= {}).fight ||= {})[k] = [...new Set([...mine, ...f[k].items.map((p) => p.key)])];
  }
}

/** Где у строки сами слова: строка во всю ширину, а стрелка должна касаться написанного. @param {Element} e */
function wordBox(e) {
  const r = e.getBoundingClientRect(), g = document.createRange();
  if (e.matches('button, .ft-card, .num-t')) return r;
  g.selectNodeContents(e);
  const w = g.getBoundingClientRect();
  return w.width > 0 && w.height > 0 && w.width < r.width - 8 ? w : r;
}
/** Прокручиваемое место, в котором лежит элемент. @param {Element} e @returns {HTMLElement | null} */
function scrollBox(e) {
  for (let p = e.parentElement; p; p = p.parentElement) if (p.scrollHeight > p.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(p).overflowY)) return p;
  return null;
}
/** @param {DOMRect} a @param {DOMRect} b */
const inside = (a, b) => a.top >= b.top - 2 && a.bottom <= b.bottom + 2;
