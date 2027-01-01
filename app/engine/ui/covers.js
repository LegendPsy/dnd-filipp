// @ts-check
// ЧТО ЛЕЖИТ ПОВЕРХ ЛИСТА: один ответ на всё приложение (2026-12-27).
//
// Эффекты и чужие новости ждут, пока их ничто не закрывает. Список «что может закрыть» раньше держал каждый сам, и «Партия»
// забыла, что на планшете и компьютере шторки закреплены (.is-docked): они открыты всегда, ничего не закрывают, а она ждала их
// вечно, и хиты друзей застывали. Новый слой поверх листа дописывать сюда, свой список не заводить (следит tests/ui/wide.test.js).

/** Шторка, окно или вопрос поверх листа. Закреплённая шторка — часть самого листа. */
const COVERS = ':is(.drawer-layer, .side-layer:not(.is-docked), .mg-layer:not(.is-docked), .party-layer):not([hidden]), .app-notice:not(.is-off)';

/** Лист чем-то закрыт: своим окном или экраном загрузки, который ещё тает поверх всей страницы (shell/loader.js). @param {HTMLElement} app */
export const covered = (app) => !!app.querySelector(COVERS) || !!document.querySelector('.boot');

/**
 * Закрыто ли именно это место: на планшете окно ложится на соседнюю страницу, и лист рядом с ним виден целиком.
 * Кубики и новый уровень тоже закрывают, хотя для листа они свои. @param {HTMLElement} app @param {Element} n
 */
export function hidden(app, n) {
  const a = n.getBoundingClientRect();
  return [...app.querySelectorAll(`${COVERS}, :is(.r2-layer, .lv-layer):not([hidden])`)].some((x) => {
    const b = x.getBoundingClientRect();
    return Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
  });
}
