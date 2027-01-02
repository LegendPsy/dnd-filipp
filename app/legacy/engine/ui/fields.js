// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/fields.js
import { el } from './tabs/parts.js';
import { lineIcon } from './icons.js';
import { workRow } from './rows.js';
function dress(f, o) {
    if (o.hint)
        f.placeholder = o.hint;
    if (o.label)
        f.setAttribute('aria-label', o.label);
    if (o.value !== undefined)
        f.value = o.value;
    if (o.max)
        f.maxLength = o.max;
    if (o.name)
        f.name = o.name;
    return f;
}
export function textField(o = {}) {
    var _a;
    const f = dress((el('input', 'fld' + (o.num ? ' fld-num' : '') + (o.cls ? ' ' + o.cls : ''))), o);
    f.type = o.num ? 'number' : 'text';
    f.autocomplete = 'off';
    if (o.num) {
        f.inputMode = o.num.step ? 'decimal' : 'numeric';
        f.enterKeyHint = 'done';
        f.min = String((_a = o.num.min) !== null && _a !== void 0 ? _a : 0);
        if (o.num.max !== undefined)
            f.max = String(o.num.max);
        if (o.num.step)
            f.step = String(o.num.step);
    }
    return f;
}
export function numField(label) {
    const lab = el('label', 'ft-num');
    lab.append(el('span', 'tk-field-n', label));
    const inp = textField({ num: { max: 999 } });
    lab.append(inp);
    return { lab, inp };
}
export function textArea(o = {}) {
    const f = dress((el('textarea', 'fld fld-area' + (o.cls ? ' ' + o.cls : ''))), o);
    f.rows = o.rows || 5;
    return f;
}
export function findBox(hint, onInput, o = {}) {
    const box = el('label', 'fld fld-find' + (o.boxCls ? ' ' + o.boxCls : ''));
    const inp = dress((el('input', 'fld-q' + (o.cls ? ' ' + o.cls : ''))), { label: hint, ...o, hint });
    inp.type = 'search';
    inp.autocomplete = 'off';
    inp.addEventListener('input', () => onInput(inp.value));
    box.append(lineIcon('act-search', 'fld-ic'), inp);
    return { el: box, inp };
}
export function stepRow(steps, v, o = {}) {
    const row = el('div', 'step-r' + (o.cls ? ' ' + o.cls : ''));
    const half = steps.length / 2;
    const side = (list) => { const b = el('span', 'step-r-b'); b.append(...list); return b; };
    const mid = el('span', 'step-m');
    if (typeof v === 'string')
        mid.append(el('b', 'step-v', v));
    else if (v)
        mid.append(v);
    if (o.w) {
        const w = el('small', 'step-w');
        w.append(o.w);
        mid.append(w);
    }
    row.append(side(steps.slice(0, half)), mid, side(steps.slice(half)));
    return row;
}
export function stepLine(n, steps, v, cls) {
    return workRow(n, '', [steps[0], el('b', 'step-v', v), steps[1]], 'is-step' + (cls ? ' ' + cls : ''));
}
