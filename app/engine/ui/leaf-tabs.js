// ВКЛАДКИ ЛИСТА — одна деталь на всё приложение (каталог 2026-12-24, ВК-1): значок сверху, слово снизу, открытая
// золотая и сделана из того же материала, что лист, без черты между ними. Нижняя панель (tabbar2.js) выглядит так же,
// но умеет больше (монетки, перестановка), поэтому её разметка своя, а цвета и слово общие: переменные --tb-*.
//
// Здесь — вкладки внутри шторки (низ «Умений и магии») и сбоку листа (полки «Предметов»). Нажатие докатывает лист до
// раздела; какая открыта, решает лист под глазами, поэтому подсвечивает её экран (markTab).
//
// Вид — kit.css, раздел «ВКЛАДКИ ЛИСТА». Проверка: tests/ui/magic2.test.js, tests/ui/bag2.test.js.
import { el, btn } from './tabs/parts.js';

/** Полоса вкладок. @param {string} label что переключают, для чтения с экрана @param {boolean} [side] столбиком сбоку листа */
export function leafTabs(label, side) {
  const nav = el('nav', 'leaf-tabs' + (side ? ' is-side' : ''));
  nav.setAttribute('aria-label', label);
  return nav;
}

/**
 * Одна вкладка. Раздел, где сейчас нечего показать, остаётся на месте в тени и не нажимается (onTap = null).
 * @param {Element} ic значок @param {string} n слово @param {(() => void) | null} onTap @param {string} [full] полное название для чтения с экрана
 */
export function leafTab(ic, n, onTap, full) {
  const b = btn('leaf-t' + (onTap ? '' : ' is-out'), () => onTap?.());
  if (full) b.setAttribute('aria-label', full);
  const place = el('span', 'leaf-t-ic');
  place.append(ic);
  b.append(place, el('span', 'leaf-t-n', n));
  /** @type {HTMLButtonElement} */ (b).disabled = !onTap;
  return b;
}

/** Какая открыта. @param {HTMLElement | null | undefined} b @param {boolean} on */
export function markTab(b, on) {
  b?.classList.toggle('is-on', on);
  b?.setAttribute('aria-current', String(on));
}

/** Слова у всех, пока входят в ряд; не входят — слово у открытой. Зовётся, когда вкладки уже на экране. @param {HTMLElement} nav */
export function fitTabs(nav) {
  nav.classList.remove('is-tight');
  if (nav.scrollWidth > nav.clientWidth + 1) nav.classList.add('is-tight');
}
