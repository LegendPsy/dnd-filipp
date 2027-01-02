// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/buttons.js
import { keepFit } from './fit-words.js';
export function setWords(b, label) {
    const two = Array.isArray(label);
    b.classList.toggle('go-two', two);
    if (!two) {
        b.textContent = label;
        return;
    }
    const [n, sub] = [document.createElement('b'), document.createElement('small')];
    n.textContent = label[0];
    sub.textContent = label[1];
    b.replaceChildren(n, sub);
}
function word(cls, label, onTap) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    setWords(b, label);
    b.addEventListener('click', onTap);
    return b;
}
const and = (cls) => (cls ? ' ' + cls : '');
export const deedBtn = (label, onTap, cls) => word('go' + and(cls), label, onTap);
export const goldBtn = (label, onTap, cls) => word('go go-gold' + and(cls), label, onTap);
export function goldLink(label, href, cls) {
    const a = document.createElement('a');
    a.className = 'go go-gold' + and(cls);
    a.textContent = label;
    a.href = href;
    return a;
}
export const softBtn = (label, onTap, cls) => word('go go-soft' + and(cls), label, onTap);
export const foldBtn = (label, onTap, cls) => word('go go-soft go-fold' + and(cls), label, onTap);
export const riskBtn = (label, onTap, cls) => word('go go-soft bg-drop' + and(cls), label, onTap);
export const addBtn = (label, onTap, cls) => word('go go-soft go-add' + and(cls), label, onTap);
export function closeBtn(onTap, cls, say = 'Закрыть') {
    const b = word('x-b' + and(cls), '', onTap);
    b.setAttribute('aria-label', say);
    return b;
}
export const moreBtn = (onTap, o = {}) => word('more-b' + (o.away ? ' is-away' : '') + and(o.cls), 'Читать целиком', onTap);
export const editBtn = (onTap, cls) => word('edit-b' + and(cls), 'изменить', onTap);
export const linkBtn = (label, onTap, cls) => word('lnk' + and(cls), label, onTap);
export function infoEl(o = {}) {
    const i = document.createElement('span');
    i.className = 'i-b' + (o.must ? ' is-must' : '') + and(o.cls);
    i.textContent = 'i';
    if (!o.in)
        i.setAttribute('role', 'button');
    return i;
}
export function footBtn(cls, icon, name, tap, on = '') {
    const b = word(`foot-b ${cls}`, '', tap);
    const span = (c, s) => {
        const e = document.createElement('span');
        e.className = c;
        e.textContent = s;
        return e;
    };
    icon.classList.add('foot-ic');
    const t = span('foot-t', '');
    t.append(span('foot-n', name));
    if (on) {
        b.classList.add('has-on');
        const [, w, more] = (on.match(/^(.*?)((?: \d+)?(?:\u2009\+\d+)?)$/)), o = span('foot-on', '');
        o.append(span('', w), more);
        t.append(o);
    }
    b.append(icon, t, span('foot-more', '›'));
    return keepFit(b);
}
