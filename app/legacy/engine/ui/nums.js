// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/nums.js
import { keepFit } from './fit-words.js';
function node(tag, cls, text) {
    const e = document.createElement(tag);
    e.className = cls;
    if (text !== undefined)
        e.append(text);
    return e;
}
function box(cls, onTap) {
    const b = node(onTap ? 'button' : 'div', cls);
    if (onTap) {
        (b).type = 'button';
        b.addEventListener('click', onTap);
    }
    return b;
}
const and = (cls) => (cls ? ' ' + cls : '');
export const profMark = (prof, save) => node('i', `prof prof-${String(prof).replace('.', '_')}${save ? ' is-shield' : ''}`);
export function numTile(o, onTap, cls) {
    const b = box('num-t' + (o.ab ? ' is-ab' : '') + (o.sm ? ' is-sm' : '') + and(cls), onTap);
    const l = node('span', 'num-l');
    if (o.prof !== undefined)
        l.append(profMark(o.prof, o.save));
    l.append(typeof o.n === 'string' ? node('span', 'num-lt', o.n) : o.n);
    const v = node('span', 'num-v');
    v.append(typeof o.v === 'string' ? node('b', 'num-n', o.v) : o.v);
    if (o.unit)
        v.append(typeof o.unit === 'string' ? node('small', 'num-u', o.unit) : o.unit);
    if (o.mod)
        v.append(node('i', 'num-m', o.mod));
    b.append(l, v);
    if (o.note)
        b.append(typeof o.note === 'string' ? node('small', 'num-s', o.note) : o.note);
    return /side-r/.test(cls || '') ? b : keepFit(b);
}
export function addFact(dl, k, v) {
    if (!v)
        return;
    const dd = node('dd', '');
    dd.append(v);
    dl.append(node('dt', '', k), dd);
}
export function factBox(list = []) {
    const dl = node('dl', 'tk-facts');
    for (const [k, v] of list)
        addFact(dl, k, v);
    return dl;
}
export function numTop(o, from) {
    const b = node('div', 'num-top');
    b.append(numTile(o, null), node('p', 'num-from', from));
    return b;
}
export function stepNum(from, to, up = true) {
    const v = node('span', 'num-step' + (from.length + to.length > 8 ? ' is-long' : ''));
    if (from)
        v.append(node('span', 'num-was', from), node('i', 'num-arr', '→'));
    v.append(node('b', `num-n ${up ? 'is-up' : 'is-low'}`, to));
    return v;
}
export function barPlate(o, onTap, cls) {
    const b = box('bar-p' + (o.hp ? ' is-hp' : '') + (o.over ? ' is-over' : '') + and(cls), onTap);
    const t = node('span', 'bar-t');
    t.append(node('small', 'bar-l', o.n), node('b', 'bar-n', o.v), node('small', 'bar-of', `из ${o.of}`));
    b.append(t, barLine(o.part));
    return b;
}
export function fromTo(o) {
    const m = node('div', `ft-row${o.kind ? ` is-${o.kind}` : ''}`), i = node('i', 'ft-row-i', o.sign), n = node('span', 'ft-row-n', o.n), v = node('span', 'ft-row-v');
    const bar = node('span', 'ft-row-b'), was = node('u', ''), more = node('s', '');
    bar.append(was, more);
    m.append(i, n, v, o.under || bar);
    return {
        el: m,
        set: (name, from, to, max) => {
            n.textContent = name;
            bar.hidden = from === null;
            v.replaceChildren(...(from === null ? [node('b', '', `+${to}`)] : from === to ? [node('b', '', String(to))] : [node('small', '', String(from)), ' → ', node('b', '', String(to))]));
            if (from === null || !max)
                return;
            was.style.width = `${(100 * Math.min(from, to)) / max}%`;
            more.style.width = `${(100 * Math.abs(to - from)) / max}%`;
        },
    };
}
export function barLine(part, cls) {
    const bar = node('span', 'bar-b' + and(cls)), fill = node('i', '');
    fill.style.width = `${Math.max(0, Math.min(100, part * 100))}%`;
    bar.append(fill);
    return bar;
}
export function tagPlate(cap, onTap, o = {}) {
    const b = box('tag-p' + (o.empty ? ' is-empty' : '') + and(o.cls), (e) => { if (!(e.target instanceof Element && e.target.closest('.tag.is-tap')))
        onTap(); });
    const l = node('span', 'tag-l', cap);
    l.addEventListener('click', () => { });
    b.append(l);
    const tags = node('span', 'tag-row');
    if (o.empty)
        b.append(node('span', 'tag-add', o.empty));
    else if (o.text)
        b.append(node('span', 'tag-tx', o.text));
    else
        b.append(tags);
    return { b, tags };
}
export function tagEl(label, ref, cls) {
    const t = node('span', 'tag' + and(cls), label);
    if (!ref)
        return t;
    t.classList.add('is-tap');
    t.setAttribute('role', 'button');
    t.tabIndex = 0;
    t.dataset.small = 'метка: пилюля в плашке, мимо неё откроется вся плашка';
    if (ref.startsWith('cond:'))
        t.dataset.tip = ref.slice(5);
    else
        t.dataset.desc = ref;
    return t;
}
export function fitTags(row) {
    var _a;
    row.classList.add('tag-line');
    const plates = [...row.querySelectorAll('.tag-row')].map((r) => {
        const more = node('span', 'tag-more');
        const tags = ([...r.children]);
        r.append(more);
        return { r: (r), tags, more };
    });
    const fitOne = ({ r, tags, more }) => {
        for (const t of tags)
            t.hidden = false;
        more.hidden = true;
        const over = () => r.scrollWidth > r.clientWidth + 1;
        const count = (word = 'ещё ') => {
            const out = tags.filter((t) => t.hidden);
            more.hidden = !out.length;
            more.textContent = `${word}${out.length}`;
            more.classList.toggle('is-now', out.some((t) => t.classList.contains('is-now')));
        };
        const wide = new Map(tags.map((t) => [t, t.offsetWidth]));
        for (let n = tags.length; n > 0 && over();) {
            tags[--n].hidden = true;
            count();
        }
        if (tags.some((t) => !t.hidden) || !tags.length)
            return true;
        (tags).reduce((a, b) => (Number(wide.get(b)) < Number(wide.get(a)) ? b : a)).hidden = false;
        count();
        if (over())
            count('+');
        return !over();
    };
    const fit = () => {
        if (!row.clientWidth)
            return;
        row.classList.remove('is-tall');
        if (plates.map(fitOne).includes(false)) {
            row.classList.add('is-tall');
            plates.forEach(fitOne);
        }
    };
    requestAnimationFrame(fit);
    (_a = document.fonts) === null || _a === void 0 ? void 0 : _a.ready.then(() => requestAnimationFrame(fit));
}
export function rollNum(v, onTap, cls) {
    const b = box('num-b' + and(cls), onTap);
    b.textContent = v;
    return (b);
}
export function rollRow(n, v, onTap, o = {}) {
    const b = (box('roll', onTap));
    const l = node('span', 'roll-n');
    if (o.prof !== undefined)
        l.append(profMark(o.prof));
    l.append(n);
    const out = node('span', 'roll-out');
    b.append(l, out, node('b', 'num-b', v));
    return { b, out };
}
export function totalLine(v, o = {}) {
    const b = node('div', 'tot' + and(o.cls));
    const n = node('b', 'tot-v', String(v));
    const t = node('span', 'tot-t');
    if (o.mean)
        t.append(node('b', 'tot-m', o.mean));
    if (o.how)
        t.append(typeof o.how === 'string' ? node('small', 'tot-s', o.how) : o.how);
    b.append(n, t);
    return { b, v: n };
}
