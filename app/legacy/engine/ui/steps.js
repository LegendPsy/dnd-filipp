// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/steps.js
import { el, btn } from './tabs/parts.js';
import { lineIcon } from './icons.js';
export function stepSeg() {
    const s = el('i', 'st-seg');
    s.append(el('i'));
    return s;
}
export function stepIc(id, d) {
    const x = lineIcon(id, 'st-ic');
    if (d)
        x.innerHTML = d;
    return x;
}
export function stepNode({ icon, onTap, n }) {
    const b = onTap ? btn('st-node', onTap) : el('span', 'st-node');
    b.append(icon);
    if (n)
        b.append(el('span', 'st-n', n));
    return b;
}
export function stepMark(node, { now, done }) {
    node.classList.toggle('is-done', done);
    node.classList.toggle('is-now', now);
    node.setAttribute('aria-current', now ? 'step' : 'false');
}
