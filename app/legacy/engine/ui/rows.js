// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/rows.js
import { el, btn } from './tabs/parts.js';
export function pickRow(n, s, onTap, o = {}) {
    const cls = 'pk-row' + (o.go || o.href ? ' is-go' : '') + (o.one ? ' is-one' : '') + (o.cls ? ' ' + o.cls : '');
    let b;
    if (o.href) {
        b = el('a', cls);
        (b).href = o.href;
        b.dataset.press = '';
    }
    else
        b = btn(cls, onTap || (() => { }));
    if (o.pic) {
        o.pic.classList.add('pk-row-p');
        b.append(o.pic);
    }
    const t = el('span', 'pk-row-t');
    t.append(el('b', '', n));
    if (s)
        t.append(el('span', '', s));
    b.append(t);
    if (o.side)
        b.append(el('span', 'pk-row-s', o.side));
    return b;
}
export function rowList(rows = []) {
    const box = el('div', 'pk-rows');
    box.append(...rows);
    return box;
}
