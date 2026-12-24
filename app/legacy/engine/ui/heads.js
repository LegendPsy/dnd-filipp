// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/heads.js
import { el } from './tabs/parts.js';
import { num } from './words.js';
export function partHead(title, o = {}) {
    const h = el(o.tag || 'h3', 'part-h' + (o.s ? ' is-s' : '') + (o.cls ? ' ' + o.cls : ''));
    if (o.sign)
        h.append(o.sign);
    const n = el('span', 'part-h-n');
    n.append(title);
    h.append(n);
    if (o.note)
        h.append(el('small', 'part-h-t', o.note));
    if (o.count)
        h.append(el('span', 'part-h-c', num(o.count)));
    if (o.side)
        h.append(o.side);
    return h;
}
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
