// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/modes.js
import { el, btn } from './tabs/parts.js';
export function modeSwitch(parts, now, set, o) {
    const wrap = el('div', 'mode-sw');
    wrap.dataset.stay = '';
    if (o.key)
        wrap.dataset.modes = o.key;
    if (!o.hide)
        wrap.append(el('span', 'mode-sw-t', o.label));
    const row = el('div', 'mode-sw-r');
    row.setAttribute('role', o.off ? 'group' : 'radiogroup');
    row.setAttribute('aria-label', o.label);
    row.style.setProperty('--n', String(parts.length));
    const plate = el('i', 'mode-sw-k');
    row.append(plate);
    let cur = now;
    const bs = parts.map((p) => {
        const b = btn('mode-sw-b', () => {
            const next = cur === p.v ? (o.off ? undefined : cur) : p.v;
            if (next === cur)
                return;
            cur = next;
            show();
            set(cur);
        });
        b.dataset.mode = String(p.v);
        if (!o.off)
            b.setAttribute('role', 'radio');
        b.append(el('span', 'mode-sw-n', p.n));
        if (p.by)
            b.append(el('small', 'mode-sw-by', p.by));
        return b;
    });
    row.append(...bs);
    function show() {
        var _a;
        const i = parts.findIndex((p) => p.v === cur);
        bs.forEach((b, j) => {
            b.classList.toggle('is-on', i === j);
            b.setAttribute(o.off ? 'aria-pressed' : 'aria-checked', String(i === j));
        });
        plate.className = ['mode-sw-k', i < 0 ? 'is-none' : '', ((_a = parts[i]) === null || _a === void 0 ? void 0 : _a.cls) || ''].filter(Boolean).join(' ');
        if (i >= 0)
            row.style.setProperty('--i', String(i));
    }
    show();
    wrap.append(row);
    SHOW.set(wrap, (v) => { if (v !== cur) {
        cur = v;
        show();
    } });
    return wrap;
}
const SHOW = new WeakMap();
export const modeShow = (sw, v) => { var _a; return (_a = SHOW.get(sw)) === null || _a === void 0 ? void 0 : _a(v); };
