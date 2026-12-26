// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/door.js
import { el, btn } from './tabs/parts.js';
export function doorBtn(d, open) {
    const b = btn('lr-door', open), s = el('span', 'lr-door-s');
    s.append(d.s || '');
    d.ic.classList.add('lr-door-ic');
    b.append(d.ic, el('b', '', d.n), s);
    b.dataset.door = d.id;
    return b;
}
export const doorGrid = (list, cls = '') => { const g = el('div', 'lr-doors' + cls); g.dataset.stay = ''; g.append(...list); return g; };
