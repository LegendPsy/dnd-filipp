// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/home-sheet.js
import { closeBtn } from './buttons.js';
export function homeSheet(title, o = {}) {
    const div = (cls) => Object.assign(document.createElement('div'), { className: cls });
    const wrap = div('home-shelf' + (o.over ? ' is-over' : '')), dim = div('home-shelf-dim'), box = div('home-shelf-box');
    wrap.hidden = true;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', title);
    const head = div('home-shelf-head'), body = div('home-shelf-body');
    const grab = document.createElement('span');
    grab.className = 'home-shelf-grab';
    grab.setAttribute('aria-hidden', 'true');
    const t = document.createElement('h2');
    t.className = 'home-shelf-t';
    t.textContent = title;
    const x = closeBtn(() => close(), 'home-shelf-x');
    x.dataset.press = '';
    head.append(grab, t, x);
    box.append(head, body);
    wrap.append(dim, box);
    function close() {
        removeEventListener('keydown', esc);
        wrap.classList.remove('is-open');
        let gone = false;
        const done = () => {
            var _a;
            if (gone || wrap.classList.contains('is-open'))
                return;
            gone = true;
            wrap.hidden = true;
            (_a = o.onClosed) === null || _a === void 0 ? void 0 : _a.call(o);
        };
        box.addEventListener('transitionend', done, { once: true });
        setTimeout(done, 400);
    }
    dim.addEventListener('click', close);
    const esc = (e) => {
        if (e.key !== 'Escape' || e.defaultPrevented)
            return;
        if (!wrap.isConnected) {
            removeEventListener('keydown', esc);
            return;
        }
        const all = [...document.querySelectorAll('.home-shelf.is-open')];
        if ((all.find((n) => n.classList.contains('is-over')) || all[all.length - 1]) !== wrap)
            return;
        e.preventDefault();
        close();
    };
    let y0 = -1;
    head.addEventListener('touchstart', (e) => {
        y0 = e.touches[0].clientY;
    }, { passive: true });
    head.addEventListener('touchmove', (e) => {
        if (y0 < 0)
            return;
        const dy = Math.max(0, e.touches[0].clientY - y0);
        box.style.transition = 'none';
        box.style.transform = `translateY(${dy}px)`;
    }, { passive: true });
    head.addEventListener('touchend', (e) => {
        if (y0 < 0)
            return;
        const dy = e.changedTouches[0].clientY - y0;
        y0 = -1;
        box.style.transition = '';
        box.style.transform = '';
        if (dy > 70)
            close();
    });
    return {
        el: wrap,
        body,
        close,
        open(slide) {
            wrap.hidden = false;
            addEventListener('keydown', esc);
            if (!slide) {
                wrap.classList.add('is-open', 'no-slide');
                requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.remove('no-slide')));
                return;
            }
            void box.offsetHeight;
            wrap.classList.add('is-open');
        },
    };
}
