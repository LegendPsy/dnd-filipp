// @ts-check
// ДОРОЖКА ШАГОВ, одна на всё приложение: кружки со значками, между ними желобки, которые наполняются золотом.
// Родилась в окне повышения уровня; Алексей 2026-12-24 про окно броска: «сделаны так же, как сделаны этапы в повышении
// уровня… видно и понятно». Стоит в двух местах: повышение уровня (level.js, кружки нажимаются) и окно броска
// (roll2.js, «Попадание, Урон», кружки только показывают, под каждым слово).
// Вид — kit.css, раздел «ДОРОЖКА ШАГОВ». Кружок .is-now — шаг сейчас, .is-done — пройден.
import { el, btn } from './tabs/parts.js';
import { lineIcon } from './icons.js';

/** Желобок между кружками. */
export function stepSeg() {
  const s = el('i', 'st-seg');
  s.append(el('i'));
  return s;
}

/** Значок в кружке: линия из общего набора (id) или свой рисунок (d — содержимое svg). @param {string} id @param {string} [d] */
export function stepIc(id, d) {
  const x = lineIcon(id, 'st-ic');
  if (d) x.innerHTML = d;
  return x;
}

/**
 * Кружок шага. onTap — он нажимается (переход к шагу); n — слово под ним.
 * @param {{icon: Element, onTap?: () => void, n?: string}} o
 */
export function stepNode({ icon, onTap, n }) {
  const b = onTap ? btn('st-node', onTap) : el('span', 'st-node');
  b.append(icon);
  if (n) b.append(el('span', 'st-n', n));
  return b;
}

/** Отметить шаг. @param {Element} node @param {{now: boolean, done: boolean}} o */
export function stepMark(node, { now, done }) {
  node.classList.toggle('is-done', done);
  node.classList.toggle('is-now', now);
  node.setAttribute('aria-current', now ? 'step' : 'false');
}
