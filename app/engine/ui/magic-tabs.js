// Значки закладок правой шторки «Умения и магия» (Алексей 2026-12-14): закладки снизу, вместо подписи — знак листа.
// Цена хода — монетой, как монеты хода на «Бое» (ромб действие, треугольник бонусное, молния реакция, кольцо свободно);
// заклинания — ячейками-квадратиками; остальное — простыми линейными знаками. Подпись листа остаётся в aria-label.
import { el } from './tabs/parts.js';

/** @type {Record<string, string>} линейные знаки (viewBox 0 0 24 24, рисуются currentColor) */
const LINES = {
  // вне боя: месяц
  long: '<path fill="currentColor" d="M15.5 3.2a8.6 8.6 0 1 0 5.4 14.4 7 7 0 0 1-5.4-14.4z"/>',
  // предметы: склянка
  items: '<path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" d="M9.5 3h5M10.3 3v5.2L5.6 16.6A2.6 2.6 0 0 0 7.9 20.5h8.2a2.6 2.6 0 0 0 2.3-3.9L13.7 8.2V3"/><path fill="currentColor" opacity=".55" d="M7.4 15h9.2l1.1 2a1.6 1.6 0 0 1-1.4 2.4H7.7a1.6 1.6 0 0 1-1.4-2.4z"/>',
  // книга: раскрытая
  book: '<path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" d="M12 6.5C10 5 7 4.6 3.5 5v13c3.5-.4 6.5 0 8.5 1.5 2-1.5 5-1.9 8.5-1.5V5C17 4.6 14 5 12 6.5zM12 6.5v13"/>',
  // умения: меч
  acts: '<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M18.5 3.5 9 13M19.5 3 20.5 4l-.9 3.3M6.5 12.5l5 5M8.6 15.4l-4.1 4.1"/>',
  // особенности, работают сами: кольцо пунктиром с точкой
  feats: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 2.4"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/>',
  none: '<circle cx="12" cy="12" r="3" fill="currentColor"/>',
};

/** Знак листа по ключу раздела: action|bonus|reaction|free|long|items|book|acts|spells|feats. @param {string} key */
export function tabIcon(key) {
  if (['action', 'bonus', 'reaction', 'free'].includes(key)) {
    const c = el('span', 'mg-coin');
    c.dataset.c = key;
    c.append(el('i', 'mg-coin-s'));
    return c;
  }
  if (key === 'spells') {
    const s = el('span', 'mg-slots');
    for (let i = 0; i < 4; i++) s.append(el('i', 'pip rs rs-slot'));
    return s;
  }
  const w = el('span', 'mg-ic');
  w.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${LINES[key] || LINES.none}</svg>`;
  return w;
}

/** Вид закладок: a — ленты, b — ярлычки картотеки, c — прошитые язычки с медальоном (проба ?mgtabs=). */
export function tabsLook() {
  let v = '';
  try { v = new URLSearchParams(globalThis.location?.search || '').get('mgtabs') || ''; } catch { /* нет адреса */ }
  return ['a', 'b', 'c'].includes(v) ? v : 'a';
}
