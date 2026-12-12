// Жест шторок листа (Алексей 2026-12-12): горизонтальный свайп в любом месте экрана.
//   вправо — открыть левую шторку «Все броски» (или закрыть правую, если открыта она);
//   влево  — открыть правую шторку «Партия» (или закрыть левую, если открыта она).
// Не мешает прокрутке вверх-вниз, полям ввода, полосам с прокруткой вбок и шторке снизу.

/** @typedef {{open: () => void, close: () => void, readonly isOpen: boolean}} Shade */

/**
 * @param {HTMLElement} app корень листа (.sheet)
 * @param {{left?: Shade, right?: Shade, drawer: {readonly open: boolean}}} o
 */
export function mountSwipe(app, o) {
  let x0 = 0, y0 = 0, t0 = 0, track = false;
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
  app.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) { track = false; return; }
    const p = e.touches[0];
    track = free(e.target);
    x0 = p.clientX; y0 = p.clientY; t0 = Date.now();
  }, { passive: true });
  app.addEventListener('touchend', (e) => {
    if (!track) return;
    track = false;
    const p = e.changedTouches[0];
    const dx = p.clientX - x0, dy = p.clientY - y0;
    // быстрый уверенный жест вбок: не меньше 60 точек и вдвое больше, чем вверх-вниз
    if (Math.abs(dx) < 60 || Math.abs(dx) < 2 * Math.abs(dy) || Date.now() - t0 > 700) return;
    const { left, right } = o;
    if (dx > 0) {
      if (right?.isOpen) right.close();
      else if (left && !left.isOpen && !o.drawer.open) left.open();
    } else if (left?.isOpen) left.close();
    else if (right && !right.isOpen && !o.drawer.open) right.open();
  }, { passive: true });
}
