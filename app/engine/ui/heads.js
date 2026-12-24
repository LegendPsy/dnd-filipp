// ЗАГОЛОВКИ — одни на всё приложение (каталог 2026-12-24, ЗГ-3 и ЗГ-4).
//
//  • partHead — название раздела: золотое слово, от него тает черта. Справа, если нужно: сколько в разделе, короткая
//    пометка или кнопка раздела («изменить»). Два размера: обычный и малый (s) для листов, где всё должно войти на экран.
//  • stepHead — заголовок шага: крупный вопрос и под ним, какой это шаг. Один у нового уровня и у создания героя.
//
// Экран говорит слова, вида не касается. Вид — kit.css, раздел «ЗАГОЛОВКИ».
import { el } from './tabs/parts.js';
import { num } from './words.js';

/**
 * @param {string | Node} title
 * @param {{count?: number, note?: string, side?: Element | null, sign?: Element | null, s?: boolean, tag?: string, cls?: string}} [o]
 *   count — сколько в разделе; note — пометка словами; side — своё справа; sign — знак перед словом; s — малый размер
 */
export function partHead(title, o = {}) {
  const h = el(o.tag || 'h3', 'part-h' + (o.s ? ' is-s' : '') + (o.cls ? ' ' + o.cls : ''));
  if (o.sign) h.append(o.sign);
  const n = el('span', 'part-h-n');
  n.append(title);
  h.append(n);
  if (o.note) h.append(el('small', 'part-h-t', o.note));
  if (o.count) h.append(el('span', 'part-h-c', num(o.count)));
  if (o.side) h.append(o.side);
  return h;
}

/** Заголовок шага. @param {string} title @param {string | Node} [sub] под ним мелко: какой это шаг @param {string} [cls] */
export function stepHead(title, sub, cls) {
  const h = el('div', 'step-h' + (cls ? ' ' + cls : ''));
  h.append(el('h2', 'step-h-n', title));
  if (sub) {
    const p = el('p', 'step-h-s');
    p.append(sub);
    h.append(p);
  }
  return h;
}
