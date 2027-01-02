// @ts-check
// Подача описаний и разъяснений (Алексей 2026-12-23: «все наши шторки и всплывающие шторки…
// людям не зашли… разработай новую систему подачи описаний и разъяснений»).
//
// ТРИ ВЕСА: чем меньше вопрос, тем меньше ответ на экране.
//  1. СЛОВО (правило, состояние, вид урона, навык, язык) → ПОДСКАЗКА у самого слова: суть в одну-две строки и
//     «Читать целиком» (engine/ui/hint.js). Экран под ней не двигается.
//  2. ВЕЩЬ (заклинание, умение, предмет, окно дела) → КАРТОЧКА. Она выдвигается из-под того, что нажали (плитки,
//     кнопки), и встаёт вплотную к нему: над ним, если там есть место (палец не закрывает текст), иначе под ним.
//     Высота — ровно по содержимому. Нажатая плитка остаётся видна. Кнопки дела стоят на нижнем краю карточки
//     и не уезжают с прокруткой.
//  3. ДЛИННОЕ → та же карточка. Рядом с плиткой показано столько текста, сколько помещается, ниже «Читать
//     целиком»: карточка раскрывается во весь рост и листается. Окна с полями и списками (хиты, отдых, уровень)
//     сразу открываются такой высоты, какая им нужна.
// Стопки нет: следующая страница сменяет содержимое той же карточки, над названием строка «‹ откуда пришли»
// (ровно шаг назад). Прошлые страницы живы, как их оставили (раскрытые строки, набранное, прокрутка).
//
// Сценарий движения (физическая правда, шесть звеньев):
//  причина — палец нажал плитку (сила щелчка); носитель — сам палец; контакт — место касания на плитке;
//  материал — плитка это пластина, под ней лежит сложенная карточка; последствие — плитка отпущена, карточка
//  выдвигается из-под её края туда, где есть место, одним движением, без отскока, и ложится вплотную к плитке;
//  экран под карточкой уходит в её тень; возврат — нажали мимо: карточка смыкается к своей середине (ниже).
// Ничего не всплывает само, не мигает и не вспыхивает: движется только то, что сдвинул палец.
//
// Уход — своё событие, а не выключение (Алексей 2026-12-23: «как будто бы она сверху начинает закрываться и снизу
// начинает закрываться. И в центре себя просто раз и закончилось схлопывание… такое сделай исчезновение этих всех
// карточек, подсказок, вот этого всего»):
//  причина — палец нажал крестик, мимо карточки или дело сделано (сила щелчка); носитель — палец; контакт — место
//  нажатия; материал — та же пластина: уходит САМА карточка, она стоит на месте, а её верхний и нижний край идут
//  навстречу друг другу, как створки, и закрывают содержимое (оно не сплющивается и не тает); последствие — края
//  трогаются с первого кадра, разгоняются и встречаются на средней линии карточки: щель сомкнулась, и на этом всё;
//  тень карточки втягивается первой, тень с экрана и свет с плитки сходят за то же время; возврат — экран такой же,
//  как до нажатия. Вопрос у кнопки и подсказка у слова смыкаются так же, к своей середине.
//  Что уже пробовали и что ему не понравилось: «тень» карточки, которая теряла вид и схлопывалась рывком; карточка,
//  которая целой задвигалась обратно под плитку («мне просто не нравится этот вариант тоже»). Появление он хвалил.
//  После карточки остаётся светлая щель, она стягивается в точку (plop.js).
//  Время и ход: cards.css (--leave, card-shut); drawer.js, LEAVE_MS. Проверка: tests/ui/card-leave.test.js.
//
// Здесь: откуда открыли (последнее нажатие), где встать карточке, «Читать целиком», факты плашками.
// Сама стопка страниц, «Назад» и закрытие — в engine/ui/drawer.js.
import { wide } from './wide-mode.js';

/** Поля карточки от краёв экрана и зазор до нажатой плитки. */
const EDGE = 8;
const GAP = 8;
/** Самая широкая карточка (планшет, компьютер). */
const MAX_W = 480;
/** Меньше этого рядом с плиткой карточку не ставим: она встаёт свободно, поверх плитки. */
const GLANCE_MIN = 236;
/** Уже этого карточка сбоку от плитки не встаёт (уже телефона не бывает). */
const BESIDE_MIN = 344;
/** Сколько текста должно остаться видно вместе с тающими строками (примерно пять строк). */
const CLIP_MIN = 112;
/** Сколько места под текстом занимает «Читать целиком»: она стоит поверх растаявших строк, почти ничего. */
const MORE_H = 4;
/** Значение факта длиннее этого — уже не плашка, а строка во всю ширину (на узком телефоне плашка заняла бы две строки). */
const FACT_LONG = 38;
/** Сколько живёт память о нажатии: дольше — карточку открыло не оно. */
const TAP_AGE = 1200;

/** Что считается нажатым предметом (от места касания вверх по дереву). */
const TAP_SEL = 'button, [role="button"], [data-desc], [data-tip], [data-press], a[href], summary, label';

/** @typedef {{ l: number, t: number, r: number, b: number }} Box */
/** @typedef {{ el: Element|null, home: Element|null, box: Box|null, x: number, y: number, at: number }} Tap */
/** @typedef {{ anchor: Box|null, el: Element|null, radius: string, side: ''|'up'|'down'|'left'|'right'|'free', full: boolean, top: number }} CardState */

/** @type {Tap} */
const tap = { el: null, home: null, box: null, x: 0, y: 0, at: 0 };
/** Якорь, заданный явно (подсказка → «Читать целиком»): сильнее последнего нажатия. @type {{ el: Element, at: number }|null} */
let forced = null;

/** Прямоугольник элемента числами. @param {Element} n @returns {Box} */
const boxOf = (n) => {
  const r = n.getBoundingClientRect();
  return { l: r.left, t: r.top, r: r.right, b: r.bottom };
};

/**
 * Место нажатого без отдачи под пальцем: кнопка в миг нажатия сжата (press.js, scale .95), и рамка-окошко вставала
 * меньше плитки, вплотную к её тексту. Берётся размер в покое вокруг той же середины. @param {Element} n @returns {Box}
 */
const restBox = (n) => {
  const b = boxOf(n);
  if (!(n instanceof HTMLElement)) return b;
  const k = (b.r - b.l) / (n.offsetWidth || 1);
  if (!(k > 0.9 && k < 0.999)) return b;
  const x = (b.l + b.r) / 2, y = (b.t + b.b) / 2, w = n.offsetWidth / 2, h = n.offsetHeight / 2;
  return { l: x - w, t: y - h, r: x + w, b: y + h };
};

/**
 * Запоминать последнее нажатие на странице: что нажали и где оно стояло в этот миг (после нажатия экран может
 * перерисоваться, и плитка станет другим узлом). Повторный вызов ничего не делает.
 * @param {Document} doc
 */
export function watchTaps(doc) {
  const w = /** @type {any} */ (doc.defaultView);
  if (!w || w.__appTaps) return;
  w.__appTaps = true;
  /** @param {Event} e */
  const note = (e) => {
    const t = e.target instanceof Element ? e.target.closest(TAP_SEL) : null;
    if (!t) return;
    tap.el = t;
    tap.home = t.closest('.drawer-layer');
    tap.box = restBox(t);
    const p = /** @type {any} */ (e);
    if (typeof p.clientX === 'number' && (p.clientX || p.clientY)) { tap.x = p.clientX; tap.y = p.clientY; }
    tap.at = Date.now();
  };
  doc.addEventListener('pointerdown', note, true);
  doc.addEventListener('click', note, true);
}

/** Следующую карточку открыть от этого элемента (а не от последнего нажатия). @param {Element} n */
export function anchorNext(n) { forced = { el: n, at: Date.now() }; }

/** Карточку открывает не нажатие: место последнего касания к ней не относится. */
export function forgetTap() { tap.el = null; }

/** Где было последнее нажатие (для подсказки у слова, перенесённого на две строки). */
export const tapPoint = () => ({ x: tap.x, y: tap.y, fresh: Date.now() - tap.at < TAP_AGE });

/**
 * От чего открывается карточка: нажатый только что элемент вне слоя карточек. Нет такого (открыли из кода,
 * давно, изнутри самой карточки) — null, карточка встанет посередине.
 * @param {Element} layer слой карточек
 * @returns {{ el: Element, box: Box }|null}
 */
export function tapAnchor(layer) {
  const f = forced;
  forced = null;
  if (f && Date.now() - f.at < TAP_AGE && f.el.isConnected) {
    // «Читать целиком» в подсказке у слова: слово внутри карточки, значит, это шаг вглубь, а не новая плитка на листе
    return layer.contains(f.el) ? null : { el: f.el, box: restBox(f.el) };
  }
  if (!tap.el || !tap.box || Date.now() - tap.at > TAP_AGE) return null;
  // нажали внутри карточки: кнопку могли уже перерисовать, и в слое её нет, но новой плиткой на листе она не стала (ВП-55)
  if (tap.home === layer || layer.contains(tap.el)) return null;
  // плитку уже перерисовали — берём место, где она стояла в миг нажатия
  const box = tap.el.isConnected ? restBox(tap.el) : tap.box;
  if (box.r - box.l < 1 || box.b - box.t < 1) return null;
  return { el: tap.el, box };
}

/** Новая память карточки. @param {{ el: Element, box: Box }|null} a @returns {CardState} */
export function cardState(a) {
  let radius = '';
  if (a) {
    const cs = getComputedStyle(a.el);
    radius = cs.display === 'inline' ? '5px' : cs.borderRadius || '';
    if (radius === '0px') radius = '6px';
  }
  return { anchor: a ? a.box : null, el: a ? a.el : null, radius, side: '', full: false, top: NaN };
}

/** Безопасные поля телефона числами (вырез сверху, полоска жестов снизу). @param {HTMLElement} layer */
function safeOf(layer) {
  let probe = /** @type {HTMLElement|null} */ (layer.querySelector(':scope > .card-probe'));
  if (!probe) {
    probe = document.createElement('i');
    probe.className = 'card-probe';
    probe.setAttribute('aria-hidden', 'true');
    layer.append(probe);
  }
  const cs = getComputedStyle(probe);
  return { t: parseFloat(cs.paddingTop) || 0, b: parseFloat(cs.paddingBottom) || 0 };
}

/**
 * Только чтение: в тексте нет кнопок и полей (слова-ссылки не в счёт). Такой текст можно показать не целиком,
 * с «Читать целиком»; окно с кнопками и полями резать нельзя — открывается в свой рост.
 * @param {HTMLElement} body
 */
export function readOnly(body) {
  if (body.querySelector('input, select, textarea, canvas, details, video')) return false;
  for (const b of body.querySelectorAll('button, [role="button"]')) {
    if (!(b instanceof HTMLElement)) return false;
    if (b.dataset.desc || b.dataset.tip || b.classList.contains('drawer-more')) continue;
    return false;
  }
  return true;
}

/**
 * Факты (dl.tk-facts) плашками: подпись маленькой строкой над значением, плашки в ряд. Шесть строк таблицы
 * занимали треть шторки; плашки — две короткие строки. Факт, который уже сказан строкой под названием
 * («заговор · действие» и «Время: действие»), второй раз не показывается. Повторный вызов ничего не портит.
 * @param {HTMLElement} sec карточка
 */
export function dressFacts(sec) {
  const said = new Set(String(sec.querySelector('.drawer-sub, .dghost-sub')?.textContent || '').toLowerCase().split('·').map((x) => x.trim()).filter(Boolean));
  for (const dl of sec.querySelectorAll('dl.tk-facts')) {
    if (dl.querySelector(':scope > .fact')) continue;
    dl.classList.add('is-chips');
    /** @type {HTMLElement|null} */
    let cell = null;
    for (const n of [...dl.children]) {
      if (n.tagName === 'DT') {
        cell = document.createElement('div');
        cell.className = 'fact num-t is-sm'; // та же маленькая плитка числа (nums.js), подпись и значение остаются парой dt/dd
        n.before(cell);
        n.classList.add('num-l');
        cell.append(n);
      } else if (cell) {
        cell.append(n);
        const said1 = String(n.textContent || '').trim();
        if (said.has(said1.toLowerCase())) cell.hidden = true;
        // длинное значение в плашку не влезает: строкой во всю ширину, под плашками
        if (said1.length > FACT_LONG) { cell.className = 'fact is-long'; cell.querySelector('dt')?.classList.remove('num-l'); }
      }
    }
  }
}

/**
 * Поставить карточку. Меряет её настоящую высоту и решает: вплотную над нажатым, вплотную под ним или свободно
 * (поверх него), и сколько текста показать до «Читать целиком».
 * @param {HTMLElement} layer слой карточек
 * @param {HTMLElement} sec карточка
 * @param {HTMLElement} body её текст
 * @param {HTMLElement} more кнопка «Читать целиком»
 * @param {CardState} st память карточки (сторона, раскрыта ли, где стояла)
 */
export function placeCard(layer, sec, body, more, st) {
  const L = layer.getBoundingClientRect();
  const vw = L.width, vh = L.height;
  if (!vw || !vh) return;
  const safe = safeOf(layer);
  const topLim = safe.t + EDGE, botLim = vh - safe.b - EDGE;
  const room = Math.max(120, botLim - topLim);
  let w = Math.min(vw - EDGE * 2, MAX_W);
  // якорь в координатах слоя
  // нажатое может стоять наполовину за краем (низ списка, край шторки): карточка всё равно не выходит за экран
  const a = st.anchor ? {
    l: st.anchor.l - L.left, r: st.anchor.r - L.left,
    t: Math.min(st.anchor.t - L.top, botLim + GAP), b: Math.max(st.anchor.b - L.top, topLim - GAP),
  } : null;
  // на телефоне карточка во всю ширину; на широком экране стоит над своей плиткой (или под ней), а не посередине
  let x = a ? Math.max(EDGE, Math.min((a.l + a.r) / 2 - w / 2, vw - w - EDGE)) : (vw - w) / 2;

  // настоящая высота: без пределов и без обрезки (без пределов прокручивать нечего — место прокрутки вернём в конце)
  const y = body.scrollTop;
  const was = sec.getBoundingClientRect();
  sec.style.setProperty('--cx', `${x}px`);
  sec.style.setProperty('--cw', `${w}px`);
  sec.style.maxHeight = 'none';
  body.style.maxHeight = '';
  body.classList.remove('is-clip');
  more.hidden = true;
  let hN = sec.offsetHeight;
  let hBody = body.offsetHeight;

  const up = a ? a.t - GAP - topLim : 0;
  const down = a ? botLim - (a.b + GAP) : 0;
  const canClip = !st.full && readOnly(body);
  /** Встаёт ли карточка с этой стороны: целиком или с «Читать целиком». @param {number} space */
  const fits = (space) => hN <= space || (canClip && space >= GLANCE_MIN && hBody - (hN - space) - MORE_H >= CLIP_MIN);

  /** Сбоку от плитки (компьютер): с той стороны, где места больше. @returns {'' | 'left' | 'right'} */
  const beside = () => {
    if (!a) return '';
    const l = a.l - GAP - EDGE, r = vw - a.r - GAP - EDGE;
    return Math.max(l, r) < BESIDE_MIN ? '' : r >= l ? 'right' : 'left';
  };

  let side = st.side;
  // на широком экране у карточки своя страница: лежать сбоку от плитки ей не нужно
  // на компьютере середина живёт как телефон: карточка встаёт у своей плитки, а от плитки боковой шторки — свободно
  const apart = wide() === 'desk' ? !a || a.r < 0 || a.l > vw : !!wide();
  if (st.full || !a || apart) side = 'free';
  else if (!side) {
    // над плиткой лучше: палец и ладонь не закрывают текст. Под плиткой — когда наверху тесно.
    if (hN <= up) side = 'up';
    else if (hN <= down) side = 'down';
    else if (wide() === 'desk' && beside()) side = beside();
    else if (fits(up) && up >= down) side = 'up';
    else if (fits(down)) side = 'down';
    else if (fits(up)) side = 'up';
    else side = 'free';
  } else if (side === 'left' || side === 'right') { if (!beside()) side = 'free'; }
  else if (side !== 'free' && !fits(side === 'up' ? up : down)) side = 'free'; // содержимое выросло: рядом больше не встаёт

  if (a && (side === 'left' || side === 'right')) {
    // карточка сбоку: во всю высоту середины, плитка видна, текст целиком
    w = Math.min(MAX_W, (side === 'right' ? vw - a.r : a.l) - GAP - EDGE);
    x = side === 'right' ? a.r + GAP : a.l - GAP - w;
    sec.style.setProperty('--cx', `${x}px`);
    sec.style.setProperty('--cw', `${w}px`);
    hN = sec.offsetHeight;
    hBody = body.offsetHeight;
  }

  let top = 0;
  if (side === 'up' || side === 'down') {
    const space = side === 'up' ? up : down;
    if (hN > space) {
      body.classList.add('is-clip');
      body.style.maxHeight = `${Math.floor(hBody - (hN - space) - MORE_H)}px`;
      more.hidden = false;
    }
    sec.style.maxHeight = `${Math.floor(space)}px`;
    if (side === 'up' && a) {
      sec.style.top = 'auto';
      sec.style.bottom = `${Math.round(vh - (a.t - GAP))}px`;
    } else if (a) {
      top = a.b + GAP;
      sec.style.bottom = 'auto';
      sec.style.top = `${Math.round(top)}px`;
    }
  } else {
    const h = Math.min(hN, room);
    // свободно: от того края, которым стояла у плитки (раскрылась «Читать целиком»); впервые — по середине плитки
    let want = a ? (a.t + a.b) / 2 - h / 2 : topLim + (room - h) * 0.42;
    if (st.side === 'up') want = was.bottom - L.top - h;
    else if (st.side === 'down' || (st.side === 'free' && Number.isFinite(st.top))) want = st.top;
    top = Math.max(topLim, Math.min(want, botLim - h));
    sec.style.maxHeight = `${Math.floor(room)}px`;
    sec.style.bottom = 'auto';
    sec.style.top = `${Math.round(top)}px`;
  }
  if (y && body.scrollTop !== y) body.scrollTop = y;
  st.side = /** @type {any} */ (side);
  st.top = top;
  sec.dataset.side = side;
  // откуда выдвигается (для движения): середина нажатого по ширине карточки
  if (a) sec.style.setProperty('--ax', `${Math.max(24, Math.min(w - 24, (a.l + a.r) / 2 - x))}px`);
}

/**
 * «Читать целиком»: карточка дорастает от прежнего размера до нового одним движением (край у плитки стоит, второй
 * край уходит туда, где есть место). Кнопки дела едут вместе с нижним краем. @param {HTMLElement} sec @param {DOMRect} from где стояла
 */
export function growFrom(sec, from) {
  const to = sec.getBoundingClientRect();
  if (typeof sec.animate !== 'function' || Math.abs(to.height - from.height) + Math.abs(to.top - from.top) < 2) return;
  if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  sec.animate(
    [{ maxHeight: `${from.height}px`, transform: `translateY(${from.top - to.top}px)` }, { maxHeight: `${to.height}px`, transform: 'none' }],
    { duration: 240, easing: 'cubic-bezier(.2, .8, .25, 1)' },
  );
}

/**
 * ЗНАКИ ПЛИТКИ В ОПИСАНИИ (Алексей 2026-12-23: «если на плитке есть значок… в описании должно быть тоже упоминание
 * этого значка с разъяснением… как с той же концентрацией»): строки под шапкой карточки, по одной на знак. В каждой
 * тот же знак, что на плитке, и рядом слова, что он значит; нажатие отвечает подсказкой у слова (hint.js). Что
 * значит знак, решает одно место — tileMarks (engine/ui/tile.js).
 * @param {HTMLElement} box строка знаков в шапке карточки
 * @param {import('./tile.js').TileMark[]} [list]
 */
export function dressMarks(box, list = []) {
  box.replaceChildren();
  let n = 0;
  for (const m of list) {
    const mark = m.mark();
    if (!mark) continue;
    n += 1;
    const b = document.createElement('span');
    b.className = 'card-mk';
    b.setAttribute('role', 'button');
    b.tabIndex = 0;
    b.dataset.k = m.k;
    b.dataset.hintT = m.title;
    b.dataset.hintX = m.text;
    if (m.more) b.dataset.hintMore = m.more;
    const sign = document.createElement('span');
    sign.className = 'card-mk-i';
    sign.setAttribute('aria-hidden', 'true');
    sign.append(mark);
    // знак не отрывается от своего первого слова при переносе строки
    const [first, ...rest] = m.say.split(' ');
    const head = document.createElement('span');
    head.className = 'card-mk-h';
    const w1 = document.createElement('span');
    w1.className = 'card-mk-w';
    w1.textContent = first;
    head.append(sign, w1);
    b.append(head);
    if (rest.length) {
      const w2 = document.createElement('span');
      w2.className = 'card-mk-w';
      w2.textContent = ' ' + rest.join(' ');
      b.append(w2);
    }
    box.append(b);
  }
  box.hidden = !n;
}

/**
 * Край прокрутки: если текст карточки уходит под название или под кнопки дела, край тает (cards.css), а не режет
 * строку по живому. Зовётся при прокрутке и после раскладки. @param {HTMLElement} body
 */
export function edgeFade(body) {
  const top = body.scrollTop > 1;
  const end = body.scrollHeight - body.clientHeight - body.scrollTop > 1;
  if (body.classList.contains('is-cut-top') !== top) body.classList.toggle('is-cut-top', top);
  if (body.classList.contains('is-cut-end') !== end) body.classList.toggle('is-cut-end', end);
}

/** Отступы вопроса от краёв экрана. */
const ASK_EDGE = 10;

/**
 * ВОПРОС У КНОПКИ. Окошко с вопросом по делу («Чем наложить?», «Сменить концентрацию?») встаёт не у
 * верхнего края экрана, а там, где палец: нижним краем на только что нажатую кнопку, и раскрывается от неё вверх —
 * ответы оказываются под пальцем. Нажатия не было (вопрос задан из кода) — у нижнего края экрана. Следующий шаг
 * вопроса зовёт это же: место прежнее, пока новый шаг помещается.
 * @param {HTMLElement} layer слой окошка (.app-notice) @param {HTMLElement} box само окошко
 */
export function placeAsk(layer, box) {
  const L = layer.getBoundingClientRect();
  if (!L.height) return;
  const safe = safeOf(layer);
  let nb = parseFloat(layer.style.getPropertyValue('--nb'));
  if (!Number.isFinite(nb)) {
    nb = 0;
    if (tap.box && Date.now() - tap.at < TAP_AGE) nb = L.bottom - (tap.el?.isConnected ? boxOf(tap.el) : tap.box).b - 8;
  }
  layer.dataset.at = 'tap';
  const low = safe.b + ASK_EDGE;
  const room = L.height - safe.t - ASK_EDGE;
  const h = Math.min(box.scrollHeight + 2, room - low);
  layer.style.setProperty('--nb', `${Math.round(Math.max(low, Math.min(nb, room - h)))}px`);
}

/**
 * Нажатая плитка остаётся на свету, пока её карточка открыта: тень карточки ложится на весь экран, кроме неё
 * (рамка-окошко на месте плитки отбрасывает тень наружу). Якоря нет или карточка встала поверх плитки
 * (рядом не поместилась, раскрыта целиком) — обычная ровная тень слоя: из-под карточки торчал бы обрывок рамки.
 * @param {HTMLElement} layer @param {CardState} st
 */
export function spotAnchor(layer, st) {
  let spot = /** @type {HTMLElement|null} */ (layer.querySelector(':scope > .card-spot'));
  if (!st.anchor || st.side === 'free' || !stands(layer, st)) { clearSpot(layer); return; }
  if (!spot) {
    spot = document.createElement('i');
    spot.className = 'card-spot';
    spot.setAttribute('aria-hidden', 'true');
    layer.append(spot);
  }
  const L = layer.getBoundingClientRect();
  const a = st.anchor;
  spot.style.left = `${Math.round(a.l - L.left)}px`;
  spot.style.top = `${Math.round(a.t - L.top)}px`;
  spot.style.width = `${Math.round(a.r - a.l)}px`;
  spot.style.height = `${Math.round(a.b - a.t)}px`;
  if (st.radius) spot.style.borderRadius = st.radius;
  layer.classList.add('has-spot');
}

/**
 * Стоит ли нажатое там же, где его запомнили. Экран под карточкой перерисовывается: плитка могла стать новым узлом на
 * том же месте (тогда свет остаётся на ней) или уйти совсем — тогда свет на старом месте резал бы чужие плитки рамкой.
 * @param {HTMLElement} layer @param {CardState} st
 */
function stands(layer, st) {
  const el = st.el, a = st.anchor;
  if (!el || !a) return true;
  /** @param {Element} n */
  const same = (n) => {
    const b = restBox(n);
    return Math.abs(b.l - a.l) < 4 && Math.abs(b.t - a.t) < 4 && Math.abs(b.r - a.r) < 4 && Math.abs(b.b - a.b) < 4;
  };
  if (el.isConnected) return same(el);
  const kind = el.tagName + (el.classList[0] ? `.${el.classList[0]}` : '');
  const twin = [...layer.ownerDocument.querySelectorAll(kind)].find((n) => !layer.contains(n) && same(n));
  if (twin) st.el = twin;
  return !!twin;
}

/**
 * Экран стал другим (повернули телефон, сузили окно), а карточка помнит старое место плитки: находим плитку заново и
 * выбираем сторону с нуля. Плитку перерисовали — ищем такую же. Не видна — карточка встанет свободно, посередине.
 * @param {HTMLElement} layer @param {CardState} st
 */
export function moveAnchor(layer, st) {
  st.side = '';
  st.top = NaN;
  let el = st.el;
  if (!el) return;
  if (!el.isConnected) {
    const was = el;
    const like = was.classList[0] ? [...layer.ownerDocument.getElementsByClassName(was.classList[0])] : [];
    el = like.find((n) => !layer.contains(n) && n.tagName === was.tagName && n.textContent === was.textContent && n.getClientRects().length) || null;
    if (el) st.el = el;
  }
  const b = el && restBox(el), L = layer.getBoundingClientRect();
  st.anchor = b && b.r - b.l >= 1 && b.b > L.top && b.t < L.bottom ? b : null;
}

/** Убрать свет с плитки (карточка закрыта). @param {HTMLElement} layer */
export function clearSpot(layer) {
  layer.querySelector(':scope > .card-spot')?.remove();
  layer.classList.remove('has-spot');
}
