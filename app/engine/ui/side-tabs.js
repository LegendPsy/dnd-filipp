// БОКОВЫЕ ЗАКЛАДКИ «РАЗДЕЛИТЕЛИ ПАПКИ» — одна деталь на всё приложение (ВК-12, вид и движение одобрены Алексеем
// 2026-12-24: «нижние для боковых не подходят… не ощущается, что они естественное продолжение окна»).
//
// ВИД. Лист справа уже, и из-под него торчат края других листов: у каждого раздела свой разделитель. Закрытые лежат
// глубже, на них тень верхнего листа. Открытый — одно целое с листом: тот же материал, шва нет, край выступает дальше.
// Поэтому контур листа рисует эта деталь: лист под ней (.sheet-pane) своего фона не имеет, фон, закладки и линия края —
// слои .sd-* внутри листа (с ним и переворачиваются «монеткой»).
//
// ДВИЖЕНИЕ. Причина: палец нажал закладку или долистал до другого раздела. Носитель: сам разделитель, целый картонный
// лист. Нажатие вдвигает его край на 2 точки. Отпустили: край выезжает на 5 точек вместе со своим словом и ложится вровень
// с листом: тень с него сходит, шов закрывается. Прежний тем же ходом уходит назад. Ни одна линия не проезжает по слову,
// соседи стоят. Ход считается от нынешнего места: нажали другую на полпути — рывка нет. При «меньше движения» сразу.
//
// Место экран берёт сам (bag2.css): полоса 44 точки у края листа. Стили — kit.css, раздел «БОКОВЫЕ ЗАКЛАДКИ».
// Проверка: tests/ui/bag2.test.js.
import { el, btn } from './tabs/parts.js';
import { markTab } from './leaf-tabs.js';

const NS = 'http://www.w3.org/2000/svg';
/** насколько открытый край выступает дальше закрытых и насколько закрытый вдавливается пальцем */
const OUT = 5, PRESS = 2;
/** плечи открытого разделителя у края листа, просвет между соседями */
const ARM = 6, GAP = 1.5;
/** за сколько миллисекунд ход проходит две трети пути */
const PACE = 55;

/** @param {string} n @param {Record<string, string | number>} a @param {Element} [box] */
function svg(n, a, box) {
  const e = document.createElementNS(NS, n);
  for (const k in a) e.setAttribute(k, String(a[k]));
  box?.append(e);
  return e;
}
const r1 = (/** @type {number} */ v) => Math.round(v * 10) / 10;

/** Край разделителя от листа и обратно; q — плечи. @param {number} E @param {number} X @param {number} t @param {number} b @param {number} q */
function flap(E, X, t, b, q) {
  const [e, x, a, w, c] = [r1(E), r1(X), r1(E + q * 0.9), r1(E + q * 2), r1(X - 9)];
  return `${e} ${r1(t - q)} C${a} ${r1(t - q)} ${a} ${r1(t)} ${w} ${r1(t)} L${c} ${r1(t)} Q${x} ${r1(t)} ${x} ${r1(t + 9)}`
    + ` L${x} ${r1(b - 9)} Q${x} ${r1(b)} ${c} ${r1(b)} L${w} ${r1(b)} C${a} ${r1(b)} ${a} ${r1(b + q)} ${e} ${r1(b + q)}`;
}

/**
 * @typedef {{el: HTMLElement, on: number, down: number}} One  закладка: on 0…1 открыта, down 0…1 вдавлена
 * @typedef {{E: number, x0: number, x1: number, y0: number, y1: number, step: number, rl: number, rr: number, rt: number, back: number, rod: number, gap: number[] | null, at: {t: number, b: number}[]}} Geo
 */

/**
 * Столбик закладок справа от листаемого списка.
 * @param {string} label что переключают, для чтения с экрана
 * @param {HTMLElement} pane лист, чей край они продолжают
 */
export function sideTabs(label, pane) {
  const nav = el('nav', 'side-tabs');
  nav.setAttribute('aria-label', label);
  /** @type {One[]} */
  let all = [];
  /** @type {Geo | null} */
  let geo = null;
  let raf = 0, last = 0;

  // слои листа: низ (лист), закладки из того же материала, тени и линии
  const box = el('div', 'sd-box');
  box.setAttribute('aria-hidden', 'true');
  const page = el('div', 'sd-page'), cards = el('div', 'sd-page');
  const pic = svg('svg', { class: 'sd-lines' });
  const defs = svg('defs', {}, pic), id = 'sd-shade';
  const shade = svg('linearGradient', { id, gradientUnits: 'userSpaceOnUse', y1: 0, y2: 0 }, defs);
  svg('stop', { offset: 0, style: 'stop-color: rgb(var(--g-fold))', 'stop-opacity': 0.62 }, shade);
  svg('stop', { offset: 1, style: 'stop-color: rgb(var(--g-fold))', 'stop-opacity': 0 }, shade);
  const ink = svg('g', {}, pic);
  box.append(page, cards, pic);

  /** Снять мерку: где лист, где закладки. Во время хода не зовётся: места не меняются. */
  function measure() {
    geo = null;
    if (!nav.isConnected || !nav.offsetWidth || !all.length) { box.remove(); return; }
    if (box.parentNode !== pane) pane.prepend(box);
    const cs = getComputedStyle(pane), W = pane.offsetWidth, H = pane.offsetHeight;
    // места без учёта поворота: лист могут мерить посреди переворота «монеткой», когда на экране он ребром
    const from = (/** @type {HTMLElement} */ e) => {
      let x = 0, y = 0;
      for (let p = /** @type {HTMLElement | null} */ (e); p && p !== pane; p = /** @type {HTMLElement | null} */ (p.offsetParent)) { x += p.offsetLeft; y += p.offsetTop; }
      return { x, y };
    };
    const at = all.map((o) => { const { y } = from(o.el); return { t: y + GAP, b: y + o.el.offsetHeight - GAP }; });
    const rr = parseFloat(cs.borderBottomRightRadius) || 0;
    // край листа толстым прутом (так его рисует скин): низ прерывается под открытой вкладкой, дальше ведёт её рисунок
    const rod = parseFloat(cs.getPropertyValue('--rod-w')) || 0;
    const app = /** @type {HTMLElement | null} */ (pane.closest('.sheet'));
    const mouth = app && !('tabEdit' in app.dataset) ? app.dataset.tabAt : '';
    const gap = rod && mouth ? mouth.split(' ').map((v, i) => parseFloat(v) / 100 * W + (i ? 14 : -14)) : null;
    // открытая вкладка внизу стоит у правого края: ей нужен лист над собой, поэтому ниже закладок он снова во всю ширину
    const back = pane.closest('[data-tab-edge*="r"]') ? Math.min(at[at.length - 1].b + 14, H - 6) : 0;
    geo = { E: from(nav).x - 1.5, x0: 0.5, x1: W - 0.5, y0: 0.5, y1: H - (rod ? 1.4 : 0.5), step: from(nav.parentElement || nav).y - 1, rl: parseFloat(cs.borderBottomLeftRadius) || 0, rr, rt: parseFloat(cs.borderTopRightRadius) || 0, back, rod, gap, at };
  }

  function paint() {
    if (!geo) return;
    const { E, x0, x1, y0, y1, step, rl, rr, rt, back, rod, gap, at } = geo;
    const shut = x1 + 1, c = Math.min(13, rt);
    const top = `M${x0 + rt} ${y0} L${x1 - rt} ${y0} Q${x1} ${y0} ${x1} ${y0 + rt} L${x1} ${r1(step - c)} Q${x1} ${r1(step)} ${x1 - c} ${r1(step)} L${E + 7} ${r1(step)} Q${E} ${r1(step)} ${E} ${r1(step + 7)}`;
    const side = back
      ? ` L${E} ${r1(back - 7)} Q${E} ${r1(back)} ${E + 7} ${r1(back)} L${x1 - 6} ${r1(back)} Q${x1} ${r1(back)} ${x1} ${r1(back + 6)} L${x1} ${y1 - rr} Q${x1} ${y1} ${x1 - rr} ${y1}`
      : ` L${E} ${y1 - 16} Q${E} ${y1} ${E - 16} ${y1}`;
    const tail = `${side} L${x0 + rl} ${y1} Q${x0} ${y1} ${x0} ${y1 - rl} L${x0} ${y0 + rt} Q${x0} ${y0} ${x0 + rt} ${y0}`;
    // фон доходит до самого низа и под прутом: под открытой вкладкой материал не прерывается
    page.style.clipPath = `path("${top}${rod ? tail.replaceAll(` ${y1}`, ` ${y1 + 1.4}`) : tail} Z")`;
    shade.setAttribute('x1', String(E));
    shade.setAttribute('x2', String(E + 13));
    const list = all.map((o, i) => {
      const x = shut + OUT * o.on - PRESS * o.down * (1 - o.on), q = ARM * o.on;
      o.el.style.setProperty('--dx', `${r1(x - shut)}px`);
      o.el.style.setProperty('--on', `${Math.round(o.on * 100)}%`);
      return { on: o.on, t: at[i].t - q, b: at[i].b + q, d: flap(E, x, at[i].t, at[i].b, q) };
    });
    // картон начинается на точку раньше края листа, чтобы у открытой закладки не осталось шва
    cards.style.clipPath = `path("${list.map((f) => `M${E - 1} ${r1(f.t)} L${f.d} L${E - 1} ${r1(f.b)} Z`).join(' ')}")`;
    ink.replaceChildren();
    for (const f of [...list].sort((a, b) => a.on - b.on)) {
      if (f.on < 1) {
        svg('path', { class: 'sd-deep', d: `M${f.d} Z`, opacity: 1 - f.on }, ink);
        svg('path', { fill: `url(#${id})`, d: `M${f.d} Z`, opacity: 1 - f.on }, ink);
        svg('path', { class: 'sd-line', d: `M${E} ${r1(f.t)} V${r1(f.b)}`, opacity: 1 - f.on }, ink);
      }
      svg('path', { class: 'sd-line', d: 'M' + f.d }, ink);
    }
    // край самого листа там, где разделителей нет
    const holes = list.map((f) => ` L${E} ${r1(f.t)} M${E} ${r1(f.b)}`).join('');
    if (!rod) { svg('path', { class: 'sd-line', d: top + holes + tail }, ink); return; }
    const right = back ? x1 - rr : E - 16, left = x0 + rl;
    const foot = !gap ? '' : (gap[1] < right ? ` L${r1(gap[1])} ${y1}` : '') + (gap[0] > left ? ` M${r1(gap[0])} ${y1}` : ` M${x0} ${y1}`);
    const d = top + holes + side + foot + (!gap || gap[0] > left ? ` L${left} ${y1} Q${x0} ${y1} ${x0} ${y1 - rl}` : '') + ` L${x0} ${y0 + rt} Q${x0} ${y0} ${x0 + rt} ${y0}`;
    const open = list.filter((f) => f.on > 0);
    for (const c of ['sd-rod', 'sd-rod is-mid', 'sd-rod is-hi']) {
      svg('path', { class: c, d }, ink);
      for (const f of open) svg('path', { class: c, d: 'M' + f.d, opacity: f.on }, ink);
    }
  }

  /** @param {number} now */
  function step(now) {
    raf = 0;
    if (!nav.isConnected) return;
    const part = 1 - Math.exp(-Math.min(50, Math.max(0, now - last)) / PACE);
    last = now;
    let busy = false;
    const go = (/** @type {number} */ v, /** @type {number} */ to, /** @type {number} */ k) => { if (Math.abs(to - v) < 0.006) return to; busy = true; return v + (to - v) * k; };
    for (const o of all) {
      o.on = go(o.on, o.el.classList.contains('is-on') ? 1 : 0, part);
      o.down = go(o.down, o.el.classList.contains('is-down') ? 1 : 0, Math.min(1, part * 2));
    }
    paint();
    if (busy) raf = requestAnimationFrame(step);
  }
  const move = () => {
    if (raf) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { settle(); return; }
    last = performance.now();
    raf = requestAnimationFrame(step);
  };
  /** Сразу на место, без хода. */
  function settle() {
    for (const o of all) { o.on = o.el.classList.contains('is-on') ? 1 : 0; o.down = 0; }
    paint();
  }

  const remake = () => { if (nav.isConnected || box.isConnected) { measure(); paint(); } };
  const size = new ResizeObserver(() => { if (nav.isConnected) remake(); else { size.disconnect(); edge.disconnect(); } });
  const edge = new MutationObserver(remake);
  nav.addEventListener('pointerdown', (e) => {
    const b = /** @type {Element} */ (e.target).closest('.side-t:not(:disabled)');
    if (!b) return;
    b.classList.add('is-down');
    move();
  });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) {
    nav.addEventListener(ev, () => { for (const o of all) o.el.classList.remove('is-down'); move(); });
  }

  return {
    el: nav,
    /** Новый набор закладок: встаёт сразу. @param {HTMLElement[]} tabs */
    set(tabs) {
      nav.replaceChildren(...tabs);
      all = tabs.map((t) => ({ el: t, on: 0, down: 0 }));
      size.disconnect();
      size.observe(pane);
      size.observe(nav);
      const app = pane.closest('.sheet');
      if (app) edge.observe(app, { attributes: true, attributeFilter: ['data-tab-edge', 'data-tab-at', 'data-tab-edit'] });
    },
    /** Какая открыта. @param {HTMLElement | null | undefined} tab @param {boolean} [now] сразу, без хода */
    open(tab, now = false) {
      for (const o of all) markTab(o.el, o.el === tab);
      if (now) { measure(); settle(); } else move();
    },
  };
}

/**
 * Одна закладка. Раздел, где сейчас нечего показать, остаётся на месте в тени и не нажимается (onTap = null).
 * @param {Element} ic значок @param {string} n слово @param {(() => void) | null} onTap @param {string} [full] полное название для чтения с экрана
 */
export function sideTab(ic, n, onTap, full) {
  const b = btn('side-t' + (onTap ? '' : ' is-out'), () => onTap?.());
  if (full) b.setAttribute('aria-label', full);
  const place = el('span', 'leaf-t-ic');
  place.append(ic);
  b.append(place, el('span', 'leaf-t-n', n));
  b.disabled = !onTap;
  return b;
}
