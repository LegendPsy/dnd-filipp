// @ts-check
// ENTER ПОСЛЕ МЫШИ И ПОСЛЕ TAB (ШЭ-3, ШЭ-13). Нажатая мышью кнопка держит фокус, и браузер по Enter нажал бы её ещё раз, хотя
// человек ждёт главную кнопку экрана («Бросить», «Дальше»). До кнопки дошли клавишей Tab — тогда Enter её. Различить
// одно от другого по `:focus-visible` нельзя: после любой клавиши он загорается и у нажатой мышью.

/** @type {Element | null} */
let tabbed = null;
if (typeof document !== 'undefined') {
  addEventListener('keyup', (e) => { if (e.key === 'Tab') tabbed = document.activeElement; });
  addEventListener('pointerdown', () => { tabbed = null; }, true);
}

/** Enter принадлежит кнопке, выбранной клавишей Tab. Следующий Enter уже для окна, которое она открыла. */
export function enterIsTabbed() {
  const at = document.activeElement, own = !!at && at === tabbed && at !== document.body && !at.matches('input, textarea');
  tabbed = null;
  return own;
}
