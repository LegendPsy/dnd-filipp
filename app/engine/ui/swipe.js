// Жест шторок листа (Алексей 2026-12-12, 2026-12-13): горизонтальное движение пальца в любом месте экрана.
//   вправо — левая шторка «Все броски» (или правая назад, если открыта она);
//   влево  — правая шторка «Умения и магия» (или левая назад, если открыта она).
//
// Шторка послушна пальцу (Алексей 2026-12-13): пока палец ведёт, шторка едет вместе с ним — закрытая
// выглядывает из-за края, открытая отъезжает. Отпустил без настоящего свайпа — шторка возвращается, как была.
// Открывается и закрывается только настоящим свайпом: быстрым броском пальца или протянув дальше середины.
//
// Физика (скилл physical-truth-effects):
//   причина — палец; контакт — место касания, шторка держится за него и не «уплывает» (1:1);
//   материал — тяжёлая плотная панель: за пределом хода (открытую тянут ещё дальше) она упирается,
//     с каждым миллиметром всё сильнее (резина), и не отрывается от края экрана;
//   последствие — затемнение за шторкой ровно по тому, насколько она выехала;
//   возврат — шторка уходит с той скоростью, с какой её отпустил палец, и тормозит у места, чуть
//     перекатившись (пружина), без рывка и без второго толчка.
// Не мешает прокрутке вверх-вниз, нажатиям, полям ввода, полосам с прокруткой вбок и шторке снизу.

/**
 * @typedef {{open: () => void, close: () => void, readonly isOpen: boolean,
 *   panel?: HTMLElement, dim?: HTMLElement, prep?: () => void, unprep?: () => void}} Shade
 * panel/dim — сама шторка и затемнение за ней; prep — подготовить закрытую (содержимое, слой виден, но за краем),
 * unprep — убрать подготовленную, если так и не открыли.
 */

const SLOP = 8; // столько точек палец проходит, прежде чем понятно, куда он ведёт
const FLICK_V = 0.5; // точек за миллисекунду: быстрее — это бросок (свайп)
const FLICK_D = 28; // и пройти при этом хоть немного
const HALF = 0.45; // протянул дальше этой доли хода — тоже свайп
const RUBBER = 34; // упор за пределом хода: дальше этих точек шторка не уходит

/**
 * @param {HTMLElement} app корень листа (.sheet)
 * @param {{left?: Shade, right?: Shade, drawer: {readonly open: boolean}}} o
 */
export function mountSwipe(app, o) {
  let x0 = 0, y0 = 0, t0 = 0, track = false, moved = false;
  /** Шторка, которую сейчас ведёт палец. */
  /** @type {null | {s: Shade, side: 'left'|'right', wasOpen: boolean, travel: number, dir: 1|-1, pos: number}} */
  let drag = null;
  /** @type {Array<{x: number, t: number}>} последние точки пальца — для скорости броска */
  let trail = [];

  /** Можно ли начинать жест с этого места. @param {EventTarget|null} t */
  const free = (t) => {
    if (!(t instanceof Element)) return true;
    if (t.closest('input, textarea, select, .drawer-layer:not([hidden]) .drawer')) return false;
    // элемент с горизонтальной прокруткой оставляем пальцу
    for (let e = /** @type {Element|null} */ (t); e && e !== app; e = e.parentElement) {
      if (e.scrollWidth > e.clientWidth + 2) {
        const ox = getComputedStyle(e).overflowX;
        if (ox === 'auto' || ox === 'scroll') return false;
      }
    }
    return true;
  };

  /** Какую шторку и куда ведёт движение пальца вправо (+1) или влево (-1). @param {1|-1} sign */
  const pick = (sign) => {
    const { left, right } = o;
    if (sign > 0) {
      if (right?.isOpen) return { s: right, side: /** @type {const} */ ('right'), wasOpen: true };
      if (left?.isOpen) return { s: left, side: /** @type {const} */ ('left'), wasOpen: true }; // тянут дальше — упор
      if (left && !o.drawer.open) return { s: left, side: /** @type {const} */ ('left'), wasOpen: false };
    } else {
      if (left?.isOpen) return { s: left, side: /** @type {const} */ ('left'), wasOpen: true };
      if (right?.isOpen) return { s: right, side: /** @type {const} */ ('right'), wasOpen: true };
      if (right && !o.drawer.open) return { s: right, side: /** @type {const} */ ('right'), wasOpen: false };
    }
    return null;
  };

  /** Сдвиг закрытой шторки (за краем), в точках. @param {'left'|'right'} side @param {number} w */
  const shut = (side, w) => (side === 'left' ? -1 : 1) * w * 1.04;

  /** Поставить шторку туда, куда её довёл палец. @param {number} dx */
  const place = (dx) => {
    if (!drag || !drag.s.panel) return;
    const { travel, side, wasOpen } = drag;
    // ход «к открытию» в точках: 0 — закрыта, travel — открыта
    const into = side === 'left' ? dx : -dx;
    let h = (wasOpen ? travel : 0) + into;
    if (h > travel) { const over = h - travel; h = travel + RUBBER * (1 - 1 / (1 + over / (RUBBER * 2.2))); }
    if (h < 0) h = 0;
    drag.pos = h;
    const x = shut(side, travel / 1.04) * (1 - h / travel);
    drag.s.panel.style.transform = `translateX(${x.toFixed(1)}px)`;
    if (drag.s.dim) drag.s.dim.style.opacity = String(Math.min(1, h / travel));
  };

  const begin = (/** @type {1|-1} */ sign) => {
    const p = pick(sign);
    if (!p || !p.s.panel) return false;
    if (!p.wasOpen) p.s.prep?.();
    const w = p.s.panel.getBoundingClientRect().width || 1;
    drag = { ...p, travel: w * 1.04, dir: sign, pos: p.wasOpen ? w * 1.04 : 0 };
    p.s.panel.style.transition = 'none';
    if (p.s.dim) p.s.dim.style.transition = 'none';
    return true;
  };

  /**
   * Отпустили: шторка уходит к цели с той скоростью, с какой её вёл палец (кривая начинается с этой скорости)
   * и мягко тормозит, чуть перекатившись. @param {number} v скорость пальца, точек/мс (+ вправо)
   */
  const release = (v) => {
    if (!drag || !drag.s.panel) { drag = null; return; }
    const { s, side, wasOpen, travel, pos } = drag;
    const panel = /** @type {HTMLElement} */ (s.panel);
    const dim = s.dim;
    drag = null;
    const vin = side === 'left' ? v : -v; // скорость «к открытию»
    const fling = Math.abs(v) >= FLICK_V;
    let goOpen = wasOpen;
    if (!wasOpen && ((fling && vin > 0 && pos >= FLICK_D) || pos >= travel * HALF)) goOpen = true;
    if (wasOpen && ((fling && vin < 0 && travel - pos >= FLICK_D) || pos <= travel * (1 - HALF))) goOpen = false;
    const target = goOpen ? travel : 0;
    const dist = Math.abs(target - pos);
    // скорость в сторону цели
    const vt = target >= pos ? vin : -vin;
    const settle = goOpen !== wasOpen; // меняется состояние — время ограничено таймером шторки (260 мс)
    let ms = Math.round(settle ? Math.min(250, Math.max(170, 140 + dist * 0.35)) : Math.min(380, Math.max(220, 200 + dist * 0.8)));
    // кривая с начальной скоростью пальца; брошенная быстро — короче
    if (vt > 0 && dist > 1) ms = Math.max(settle ? 150 : 200, Math.min(ms, Math.round((dist / vt) * 2.2)));
    const slope = dist > 1 ? Math.max(0, Math.min(4, (vt * ms) / dist)) : 0;
    const x1 = 0.22;
    const y1 = Math.min(1.25, x1 * slope);
    // у места чуть перекатывается (пружина), сильнее — если отпустили быстро
    const y2 = 1 + Math.min(0.08, 0.025 + Math.max(0, vt) * 0.03);
    const curve = `cubic-bezier(${x1}, ${y1.toFixed(3)}, 0.3, ${y2.toFixed(3)})`;
    panel.style.transition = `transform ${ms}ms ${curve}`;
    if (dim) dim.style.transition = `opacity ${ms}ms ease-out`;
    // в одном кадре: состояние шторки + снять сдвиг пальца — переход идёт от того места, где её отпустили
    if (goOpen && !wasOpen) s.open();
    else if (!goOpen && wasOpen) s.close();
    panel.style.transform = '';
    if (dim) dim.style.opacity = '';
    const done = () => {
      panel.style.transition = '';
      if (dim) dim.style.transition = '';
      if (!goOpen && !wasOpen) s.unprep?.();
    };
    setTimeout(done, ms + 30);
  };

  app.addEventListener('touchstart', (e) => {
    if (drag) release(0);
    if (e.touches.length !== 1) { track = false; return; }
    const p = e.touches[0];
    track = free(e.target);
    moved = false;
    x0 = p.clientX; y0 = p.clientY; t0 = Date.now();
    trail = [{ x: x0, t: performance.now() }];
  }, { passive: true });

  app.addEventListener('touchmove', (e) => {
    if (!track) return;
    // вкладки в правке порядка: палец тащит вкладку, шторки не трогаем (tab-order.js)
    if (app.dataset.tabEdit && !drag) { track = false; return; }
    const p = e.touches[0];
    if (!p) return;
    const dx = p.clientX - x0, dy = p.clientY - y0;
    moved = true;
    if (!drag) {
      if (Math.abs(dx) < SLOP && Math.abs(dy) < SLOP) return;
      // вверх-вниз — прокрутка, жест не наш
      if (Math.abs(dx) < 1.2 * Math.abs(dy) || !begin(dx > 0 ? 1 : -1)) { track = false; return; }
    }
    if (e.cancelable) e.preventDefault(); // палец ведёт шторку — страница под ним не прокручивается
    const now = performance.now();
    trail.push({ x: p.clientX, t: now });
    while (trail.length > 2 && now - trail[0].t > 90) trail.shift();
    place(dx);
  }, { passive: false });

  const end = (/** @type {TouchEvent} */ e) => {
    if (!track) { if (drag) release(0); return; }
    track = false;
    const p = e.changedTouches[0];
    if (drag) {
      const now = performance.now();
      if (p) trail.push({ x: p.clientX, t: now });
      while (trail.length > 2 && now - trail[0].t > 90) trail.shift();
      const a = trail[0], b = trail[trail.length - 1];
      // палец остановился перед тем, как отпустить, — броска нет
      const v = b.t - a.t > 4 ? (b.x - a.x) / (b.t - a.t) : 0;
      release(e.type === 'touchcancel' ? 0 : v);
      return;
    }
    // касание без движения по пути (так шлют проверки): старое правило быстрого жеста
    if (moved || !p || e.type === 'touchcancel') return;
    const dx = p.clientX - x0, dy = p.clientY - y0;
    if (Math.abs(dx) < 60 || Math.abs(dx) < 2 * Math.abs(dy) || Date.now() - t0 > 700) return;
    const { left, right } = o;
    if (dx > 0) {
      if (right?.isOpen) right.close();
      else if (left && !left.isOpen && !o.drawer.open) left.open();
    } else if (left?.isOpen) left.close();
    else if (right && !right.isOpen && !o.drawer.open) right.open();
  };
  app.addEventListener('touchend', end, { passive: true });
  app.addEventListener('touchcancel', end, { passive: true });
}
