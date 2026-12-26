// ДВЕРЬ — большая плитка со знаком, за которой лежит целый раздел (каталог, ПЛ-35). Стоит в «Обучении» и в «Настройках».
// Знак, имя, под ним что за дверью; ниже окно может положить своё (в «Обучении» полоска пройденного).
// Вид — learn/learn.css, раздел «двери».
import { el, btn } from './tabs/parts.js';

/** @param {{id: string, ic: Element, n: string, s?: string | Node}} d @param {() => void} open */
export function doorBtn(d, open) {
  const b = btn('lr-door', open), s = el('span', 'lr-door-s');
  s.append(d.s || '');
  d.ic.classList.add('lr-door-ic');
  b.append(d.ic, el('b', '', d.n), s);
  b.dataset.door = d.id;
  return b;
}

/** Двери по две в ряд; is-own — одна во всю ширину, is-small — мелкие по три. @param {Node[]} list @param {string} [cls] */
export const doorGrid = (list, cls = '') => { const g = el('div', 'lr-doors' + cls); g.dataset.stay = ''; g.append(...list); return g; };
