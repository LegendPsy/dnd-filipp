// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/modes.js
import { el, btn } from './tabs/parts.js';
import { fitWord } from './fit-words.js';
export function modeSwitch(parts, now, set, o) {
    const { wrap, row, bs, place } = groove(parts, o, (p) => {
        const next = cur === p.v ? (o.off ? undefined : cur) : p.v;
        if (next === cur && !o.again)
            return;
        cur = next;
        show();
        set(cur);
    });
    row.setAttribute('role', o.off ? 'group' : 'radiogroup');
    const plate = el('i', 'mode-sw-k');
    row.prepend(plate);
    let cur = now;
    function show() {
        var _a;
        const i = parts.findIndex((p) => p.v === cur);
        bs.forEach((b, j) => {
            b.classList.toggle('is-on', i === j);
            if (!o.off)
                b.setAttribute('role', 'radio');
            b.setAttribute(o.off ? 'aria-pressed' : 'aria-checked', String(i === j));
        });
        plate.className = ['mode-sw-k', i < 0 ? 'is-none' : '', ((_a = parts[i]) === null || _a === void 0 ? void 0 : _a.cls) || ''].filter(Boolean).join(' ');
        place(i);
    }
    show();
    SHOW.set(wrap, (v) => { if (v !== cur) {
        cur = v;
        show();
    } });
    return wrap;
}
export function manySwitch(parts, set, o) {
    const have = new Set(parts.filter((p) => p.on || p.fix).map((p) => p.v));
    const { wrap, row, bs } = groove(parts, o, (p) => {
        if (p.fix)
            return;
        if (!have.delete(p.v))
            have.add(p.v);
        show();
        set(p.v, have.has(p.v));
    });
    row.classList.add('is-many');
    row.setAttribute('role', 'group');
    function show() {
        bs.forEach((b, j) => { const on = have.has(parts[j].v); b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
    }
    parts.forEach((p, j) => { if (p.fix)
        (bs[j]).disabled = true; });
    show();
    SHOW.set(wrap, (vs) => { have.clear(); for (const v of vs)
        have.add(v); show(); });
    return wrap;
}
function groove(parts, o, tap) {
    const wrap = el('div', 'mode-sw');
    wrap.dataset.stay = '';
    if (o.key)
        wrap.dataset.modes = o.key;
    if (!o.hide)
        wrap.append(el('span', 'mode-sw-t', o.label));
    const row = el('div', 'mode-sw-r');
    row.setAttribute('aria-label', o.label);
    const bs = parts.map((p) => {
        const b = btn('mode-sw-b', () => tap(p));
        b.dataset.mode = String(p.v);
        Object.assign(b.dataset, p.data || {});
        const n = typeof p.n === 'string' ? el('span', 'mode-sw-n', p.n) : p.n;
        if (p.ic)
            n.prepend(p.ic);
        b.append(n);
        if (p.by)
            b.append(el('small', 'mode-sw-by', p.by));
        return b;
    });
    row.append(...bs);
    wrap.append(row);
    const want = Math.min(parts.length, o.cols || (parts.length > 5 ? 3 : parts.length));
    let at = 0, per = want;
    const place = (i) => {
        if (i >= 0)
            at = i;
        row.style.setProperty('--i', String(at % per));
        row.style.setProperty('--r', String(Math.floor(at / per)));
    };
    const cols = (n) => {
        per = n;
        row.style.setProperty('--n', String(n));
        row.style.setProperty('--rows', String(Math.ceil(parts.length / n)));
        row.classList.toggle('is-rows', parts.length > n);
        place(-1);
    };
    cols(want);
    if (parts.length > 1)
        fitOn(row, bs, want, cols);
    return { wrap, row, bs, place };
}
function wordIn(b, cut) {
    const n = (b.querySelector('.mode-sw-n'));
    if (n && !n.firstElementChild)
        fitWord(n, cut);
}
function fitOn(row, bs, want, cols) {
    const wide = (b) => b.scrollWidth > b.clientWidth + 1, over = () => bs.some(wide);
    let was = '';
    const size = new ResizeObserver(() => {
        const w = row.clientWidth && `${row.clientWidth} ${getComputedStyle(row).getPropertyValue('--safe-x-half')}`;
        if (!w || w === was)
            return;
        was = w;
        for (let n = want; n >= 1; n--) {
            if (n > 2 && n < want && bs.length === n + 1)
                continue;
            cols(n);
            row.classList.remove('is-tight');
            for (const b of bs) {
                b.classList.remove('is-long');
                wordIn(b, () => false);
            }
            if (!over())
                return;
            row.classList.add('is-tight');
            for (const b of bs)
                b.classList.toggle('is-long', wide(b));
            if (!over())
                return;
            for (const b of bs)
                wordIn(b, () => wide(b));
            if (!over())
                return;
        }
    });
    size.observe(row);
    size.observe(bs[0]);
}
const SHOW = new WeakMap();
export const modeShow = (sw, v) => { var _a; return (_a = SHOW.get(sw)) === null || _a === void 0 ? void 0 : _a(v); };
