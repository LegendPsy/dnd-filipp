// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/kit.js
import { el, btn, soft } from './tabs/parts.js';
import { lineIcon, icon } from './icons.js';
import { signed, num } from './words.js';
import { costSign } from './tile.js';
import { condMark } from './marks.js';
import { modeSwitch } from './modes.js';
import { CONDITIONS } from '../format/dict.js';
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
const fresh = new Set();
function twoLines(name) {
    if (!fresh.size) {
        requestAnimationFrame(() => {
            const list = [...fresh].filter((e) => e.isConnected);
            fresh.clear();
            const tall = (e, px) => e.offsetHeight > px * 1.15 * 2 + 2;
            let px = 12.5;
            for (let long = list.filter((e) => tall(e, px)); long.length && px > 11; long = long.filter((e) => tall(e, px))) {
                px -= 0.5;
                for (const e of long)
                    e.style.fontSize = `${px}px`;
            }
        });
    }
    fresh.add(name);
}
export function signTile(ic, n, onTap, o = {}) {
    const card = el('div', 'ft-bact k-act');
    const head = btn('ft-bact-h', onTap);
    const t = el('span', 'ft-bact-t');
    const name = el('b', 'ft-bact-n', soft(n));
    t.append(name);
    twoLines(name);
    if (o.sub)
        t.append(el('span', '', o.sub));
    head.append(lineIcon(ic, 'ft-bact-ic'), t);
    card.append(head);
    return card;
}
export function actTile(a, onTap, o = {}) {
    var _a;
    const cost = o.cost || 'action';
    const card = signTile(`act-${a.id}`, a.n, onTap);
    card.dataset.basic = a.id;
    card.dataset.cost = cost;
    if (o.spent)
        card.classList.add('is-spent');
    const sign = costSign(cost === 'attack' ? 'action' : cost);
    if (sign)
        (_a = card.firstElementChild) === null || _a === void 0 ? void 0 : _a.prepend(sign);
    return card;
}
export function rollTile(kind, label, v, onTap, o = {}) {
    const b = btn(`side-r is-${kind}`, () => onTap(b));
    const nm = el('span', 'side-r-n');
    if (o.prof !== undefined)
        nm.append(el('i', 'prof prof-' + String(o.prof).replace('.', '_')));
    nm.append(el('span', 'side-r-t', soft(label)));
    if (o.sub)
        b.append(typeof o.sub === 'string' ? el('span', 'side-r-h', o.sub) : o.sub);
    b.append(el('b', 'side-r-v', signed(v)), nm);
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
    const n = CONDITIONS[(id)] || id;
    const t = btn('cond-tile', onTap);
    t.dataset.cond = id;
    t.setAttribute('aria-pressed', String(!!o.on));
    for (const k of (['on', 'held', 'changed', 'no']))
        t.classList.toggle('is-' + k, !!o[k]);
    t.append(el('b', 'cond-tile-n', n));
    if (o.warn) {
        const w = el('span', `cond-tile-w${o.no ? ' is-no' : ''}`, '!');
        w.setAttribute('role', 'button');
        w.setAttribute('aria-label', o.no ? `Не включится: ${n}` : `Что учесть: ${n}`);
        w.dataset.small = 'знак на плитке, своя зона нажатия 44 точки';
        t.append(w);
        return t;
    }
    const i = condMark(el('span', 'mk-desc cond-tile-i', 'i'));
    i.dataset.tip = id;
    i.setAttribute('role', 'button');
    i.setAttribute('aria-label', `Правило: ${n}`);
    i.dataset.small = 'значок правила на плитке, своя зона нажатия 44 точки';
    t.append(i);
    return t;
}
export function deedBtn(label, onTap, cls = '') {
    const b = btn('go' + (cls ? ' ' + cls : ''), onTap);
    b.textContent = label;
    return b;
}
export function softBtn(label, onTap, cls = '') {
    const b = btn('go go-soft' + (cls ? ' ' + cls : ''), onTap);
    b.textContent = label;
    return b;
}
export function riskBtn(label, onTap, cls = '') {
    const b = btn('go go-soft bg-drop' + (cls ? ' ' + cls : ''), onTap);
    b.textContent = label;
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
