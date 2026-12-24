// Сердце магической защиты и маленькое сердце хитов рядом с ним: один рисунок, наполнен на долю f.
import { el } from './tabs/parts.js';

const PATH = 'M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4 7.1 4c2 0 3.6 1.1 4.9 2.9C13.3 5.1 14.9 4 16.9 4c3.5 0 5.7 3.6 4.4 7.1-1.8 4.8-9.3 9.4-9.3 9.4z';
let uid = 0;

/** @param {'ward'|'hp'} kind @param {number} [f] доля от 0 до 1 */
export function heartPic(kind, f = 1) {
  const s = el('span', `ward-pic is-${kind}`), id = `ward-pic-${uid += 1}`;
  s.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><clipPath id="${id}"><path d="${PATH}"/></clipPath><path class="b" d="${PATH}"/>`
    + `<rect class="f" y="${20.5 - 16.5 * f}" width="24" height="24" clip-path="url(#${id})"/><path class="l" d="${PATH}"/></svg>`;
  return s;
}
