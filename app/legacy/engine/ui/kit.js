// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/kit.js
import { el, btn, soft } from './tabs/parts.js';
import { icon } from './icons.js';
import { signed, num } from './words.js';
import { modeSwitch } from './modes.js';
import { CONDITIONS } from '../format/dict.js';
import { infoEl } from './buttons.js';
import { numTile } from './nums.js';
import { pane } from './live/glass.js';
export { deedBtn, goldBtn, softBtn, foldBtn, riskBtn, addBtn, closeBtn, moreBtn, editBtn, linkBtn, infoEl } from './buttons.js';
export function stripBar(name, state, open, o) {
    const b = btn('ps-bar' + (o.cls ? ' ' + o.cls : '') + (o.mat ? ' is-lv' : ''), open);
    if (o.mat) {
        b.dataset.mat = o.mat;
        pane(b, o.mat);
    }
    if (o.act)
        b.dataset.act = o.act;
    b.setAttribute('aria-label', o.say);
    if (o.pic)
        b.append(o.pic);
    b.append(el('span', 'ps-bar-n', name), ...state, el('span', 'ps-bar-g', '›'));
    return b;
}
export function stepBtn(d, onTap, o = {}) {
    const b = btn('k-step', onTap);
    b.textContent = (d < 0 ? '−' : '+') + (Math.abs(d) > 1 || o.num ? Math.abs(d) : '');
    b.disabled = !!o.off;
    if (o.say)
        b.setAttribute('aria-label', o.say);
    return b;
}
export function startBtn(onTap) {
    const b = btn('ft-start', onTap);
    b.append(icon('tab-fight', 'ft-swords'), el('span', 'ft-start-t', 'Начать бой'));
    b.setAttribute('aria-label', 'Начать бой: лист начнёт считать ход');
    return b;
}
export function rollTile(kind, label, v, onTap, o = {}) {
    const b = (numTile({
        n: el('span', 'num-lt side-r-t', soft(label)), v: el('b', 'num-n side-r-v', signed(v)),
        unit: o.sub, note: o.note, ab: kind === 'check', prof: o.prof, save: kind === 'save',
    }, () => onTap(b), `side-r is-${kind}`));
    return b;
}
export function fitRolls(box) {
    const all = (box.querySelectorAll('.side-r-t'));
    const cut = (t) => t.scrollWidth > t.clientWidth + 0.5 || t.scrollHeight > t.clientHeight + 2;
    const shrink = (t, min) => {
        let px = parseFloat(getComputedStyle(t).fontSize) || 12.5;
        while (cut(t) && px - 0.5 >= min) {
            px -= 0.5;
            t.style.fontSize = `${px}px`;
        }
        return !cut(t);
    };
    for (const t of all) {
        t.style.fontSize = '';
        t.classList.add('is-line');
    }
    const long = [...all].filter(cut);
    const tight = [];
    for (const t of long)
        if (!shrink(t, 11)) {
            t.style.fontSize = '';
            t.classList.remove('is-line');
            tight.push(t);
        }
    for (const t of tight)
        shrink(t, 11);
}
export function condTile(id, onTap, o = {}) {
    const n = o.n || CONDITIONS[(id)] || id;
    const t = btn('cond-tile', onTap);
    t.dataset.cond = id;
    t.setAttribute('aria-pressed', String(!!o.on));
    for (const k of (['on', 'held', 'changed', 'no']))
        t.classList.toggle('is-' + k, !!o[k]);
    t.append(el('b', 'cond-tile-n', n));
    const i = infoEl({ must: o.warn, cls: 'cond-tile-i' + (o.no ? ' is-no' : '') });
    if (o.warn)
        i.setAttribute('aria-label', o.no ? `Не включится: ${n}` : `Что учесть: ${n}`);
    else {
        i.dataset.tip = id;
        i.setAttribute('aria-label', `Правило: ${n}`);
    }
    i.dataset.small = 'знак на плитке, своя зона нажатия 44 точки';
    t.append(i);
    return t;
}
const PURSE = [['gp', 'Золото'], ['pp', 'Платина'], ['ep', 'Электрум'], ['sp', 'Серебро'], ['cp', 'Медь']];
export function pursePlate(money, label, onTap, cls) {
    const b = btn('purse' + (cls ? ' ' + cls : ''), onTap);
    b.setAttribute('aria-label', label);
    for (const [k, n] of PURSE)
        if (k === 'gp' || money[k])
            b.append(coinEl(k, n, money[k] || 0));
    return b;
}
export function coinEl(k, name, n) {
    const c = el('span', 'bg-cn bg-cn-' + k);
    const t = el('span', 'bg-cn-t');
    t.append(el('small', '', name), el('b', '', num(n)));
    c.append(el('i', 'bg-cn-ic'), t);
    return c;
}
export function advSwitch(st, onPick) {
    var _a;
    const by = ((_a = st.by) === null || _a === void 0 ? void 0 : _a.length) ? st.by[0] + (st.by.length > 1 ? ` +${st.by.length - 1}` : '') : undefined;
    return modeSwitch([
        { v: -1, n: 'Помеха', cls: 'is-dis', by: st.on === -1 ? by : undefined },
        { v: 1, n: 'Преимущество', cls: 'is-adv', by: st.on === 1 ? by : undefined },
    ], st.on || undefined, (v) => onPick(v || 0), { label: 'Режим броска', hide: true, off: true, key: 'adv' });
}
