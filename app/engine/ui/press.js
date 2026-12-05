// Отдача под пальцем для всего нажимаемого (одно правило на всё приложение).
// Кнопка сжимается в момент касания, а не при отпускании, и пружинит обратно.
// Новые кнопки получают отдачу сами: достаточно, чтобы это был <button> или элемент с data-press.

const SEL = 'button, [data-press]';

/** Включить отдачу на странице. Повторный вызов ничего не делает. @param {Document} doc */
export function enablePress(doc) {
  const w = /** @type {any} */ (doc.defaultView);
  if (!w || w.__appPress) return;
  w.__appPress = true;
  /** @type {Element | null} */
  let down = null;
  const release = () => {
    if (down) down.classList.remove('is-down');
    down = null;
  };
  doc.addEventListener('pointerdown', (e) => {
    const t = /** @type {Element | null} */ (e.target instanceof Element ? e.target.closest(SEL) : null);
    if (!t || /** @type {any} */ (t).disabled) return;
    release();
    down = t;
    t.classList.add('is-down');
  }, { passive: true });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave', 'dragstart']) {
    doc.addEventListener(ev, release, { passive: true });
  }
  w.addEventListener('blur', release);
}
