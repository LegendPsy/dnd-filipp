// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/rows.js
import { el, btn } from './tabs/parts.js';
function words(n, s) {
    const t = el('span', 'pk-row-t');
    const b = el('b', '');
    b.append(...([]).concat(n));
    t.append(b);
    for (const x of ([]).concat(s || []))
        t.append(typeof x === 'string' ? el('span', '', x) : x);
    return t;
}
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
    b.append(words(n, s));
    if (o.side)
        b.append(el('span', 'pk-row-s', o.side));
    return b;
}
export function workRow(n, s, acts, cls) {
    const row = el('div', 'pk-row is-work' + (cls ? ' ' + cls : ''));
    row.append(words(n, s), ...acts);
    return row;
}
export function rowList(rows = []) {
    const box = el('div', 'pk-rows');
    box.append(...rows);
    return box;
}
export function facePic(src, name, sign) {
    const p = el('span', 'face' + (!src && sign ? ' is-sign' : ''));
    if (src) {
        const img = (el('img'));
        img.src = src;
        img.alt = '';
        p.append(img);
    }
    else if (sign)
        p.innerHTML = sign;
    else
        p.textContent = (name || '?').trim().charAt(0).toUpperCase();
    return p;
}
