// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/ask-box.js
import { deedBtn, softBtn } from './buttons.js';
import { placeAsk } from './cards.js';
function el(tag, cls, text) {
    const e = document.createElement(tag);
    e.className = cls;
    if (text !== undefined)
        e.textContent = text;
    return e;
}
export function askActs(o) {
    const row = el('div', 'ask-acts');
    if (o.no)
        row.append(softBtn(o.no, () => { var _a; return (_a = o.onNo) === null || _a === void 0 ? void 0 : _a.call(o); }, 'ask-no'));
    if (typeof o.yes === 'string')
        row.append(deedBtn(o.yes, () => { var _a; return (_a = o.onYes) === null || _a === void 0 ? void 0 : _a.call(o); }, 'ask-yes'));
    else if (o.yes) {
        o.yes.classList.add('ask-yes');
        row.append(o.yes);
    }
    return row;
}
export function sureAsk(from, o) {
    const body = el('div', 'ask-t');
    for (const t of (o.text || '').split('\n').filter(Boolean))
        body.append(el('p', 'drawer-text', t));
    body.hidden = !body.childNodes.length;
    return notice(from, { title: o.title, sub: o.sub, body, yes: o.yes, no: o.no || 'Оставить', onYes: o.run, onNo: o.stop });
}
export function notice(from, o) {
    var _a, _b, _c;
    const host = (((_a = from.closest('.app-notice')) === null || _a === void 0 ? void 0 : _a.parentElement)
        || ((_b = from.closest('.drawer-layer, .side-layer, .r2-layer, .lv-layer')) === null || _b === void 0 ? void 0 : _b.parentElement)
        || ((_c = document.querySelector('.drawer-layer')) === null || _c === void 0 ? void 0 : _c.parentElement) || document.body);
    const open = (host.querySelector(':scope > .app-notice:not(.is-off) > .app-notice-card'));
    if (open === null || open === void 0 ? void 0 : open.step) {
        open.step(o);
        return open;
    }
    const layer = el('div', 'app-notice' + (host === document.body ? ' is-page' : ''));
    const card = (el('div', 'app-notice-card'));
    card.setAttribute('role', 'alertdialog');
    let gone = false;
    card.close = (then = () => { }) => {
        if (!gone) {
            gone = true;
            layer.classList.remove('is-on');
            layer.classList.add('is-off');
            setTimeout(() => layer.remove(), 280);
        }
        then();
    };
    let stepped = 0;
    card.run = (fn) => {
        const was = stepped;
        fn();
        if (stepped === was)
            card.close();
    };
    card.step = (s) => {
        var _a, _b, _c;
        const h0 = stepped ? card.offsetHeight : 0;
        stepped++;
        const inner = el('div', 'app-notice-in');
        inner.append(el('b', 'app-notice-q', s.title));
        if (s.sub)
            inner.append(el('small', 'app-notice-s', s.sub));
        inner.append(s.body, askActs({ no: (_a = s.no) !== null && _a !== void 0 ? _a : 'Отмена', onNo: () => card.close(s.onNo), yes: s.yes, onYes: () => card.run(s.onYes || (() => { })) }));
        card.replaceChildren(inner);
        if (h0) {
            const h1 = card.offsetHeight;
            (_b = card.animate) === null || _b === void 0 ? void 0 : _b.call(card, [{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 220, easing: 'cubic-bezier(.3, 1.2, .5, 1)' });
            (_c = inner.animate) === null || _c === void 0 ? void 0 : _c.call(inner, [{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'ease-out' });
            placeAsk(layer, card);
        }
    };
    card.step(o);
    layer.append(card);
    layer.addEventListener('pointerdown', (e) => {
        if (e.target !== layer)
            return;
        card.classList.remove('is-nudge');
        void card.offsetWidth;
        card.classList.add('is-nudge');
    });
    layer.addEventListener('click', (e) => {
        if (e.target instanceof Element && e.target.closest('[data-desc], [data-tip]'))
            card.close();
    });
    host.append(layer);
    placeAsk(layer, card);
    const turned = () => { if (layer.isConnected)
        placeAsk(layer, card);
    else
        removeEventListener('resize', turned); };
    addEventListener('resize', turned);
    requestAnimationFrame(() => layer.classList.add('is-on'));
    return card;
}
