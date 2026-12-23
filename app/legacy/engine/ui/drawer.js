// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/drawer.js
import { plop, plopOff } from './plop.js';
import { markHead, markLive } from './marks.js';
import { resPipsEl } from './res.js';
import { tipSheet } from './tips.js';
import { descSheet } from './desc.js';
import { isV2, onUiVer } from './ver.js';
import { watchTaps, tapAnchor, cardState, placeCard, clearCard, dressFacts, dressMarks, spotAnchor, clearSpot, growFrom, edgeFade } from './cards.js';
import { wordHint, closeHint } from './hint.js';
const PEEK = 46;
const NARROW = 0.045;
const SHADE = 0.42;
const SHADE_STEP = 0.12;
const SHOW_BEHIND = 3;
const KEEP_SECTION = 64;
const LEAVE_MS = 220;
export function actsOf(box) {
    const sec = box.closest('.drawer, .dghost');
    const bar = sec && (sec.querySelector(':scope > .drawer-acts, :scope > .dghost-acts'));
    return bar || box;
}
export const STAY = '.drawer-back, .dghost-back, .bg-drop, .bg-pin, .bg-more, .bg-curse-tell, .bg-curse, .bg-price, .bg-sell, .bg-off, .bg-own-add, .gr-acts, .cond-exh-pm, .ft-pick-wrap, .ft-grid, .ft-bact, .fx-row, [data-stay]';
const ACT_BTN = 'button, [role="button"]:not([data-desc]):not([data-tip])';
const ACT_TEXT = 48;
const DESC_TEXT = 80;
const plainText = (n) => {
    let t = 0;
    const walk = (x) => {
        for (const c of x.childNodes) {
            if (c.nodeType === 3)
                t += (c.textContent || '').trim().length;
            else if (c instanceof Element && !c.matches(ACT_BTN))
                walk(c);
        }
    };
    walk(n);
    return t;
};
export function hoistActs(body, bar) {
    if (body.querySelector('textarea, input:not([type="search"]):not([type="hidden"]), select'))
        return;
    const take = [];
    let buttons = 0;
    for (let n = body.lastElementChild; n; n = n.previousElementSibling) {
        if (n.matches(STAY))
            continue;
        if (n.matches(ACT_BTN)) {
            take.unshift(n);
            buttons += 1;
            continue;
        }
        const inside = n.querySelectorAll(ACT_BTN).length;
        const words = plainText(n);
        if (!inside && !words && !n.querySelector('img, svg, canvas')) {
            take.unshift(n);
            continue;
        }
        if (inside && inside <= 6 && words <= ACT_TEXT && !n.querySelector(STAY)) {
            take.unshift(n);
            buttons += inside;
            continue;
        }
        break;
    }
    if (!buttons)
        return;
    const rest = [...body.children].filter((x) => !take.includes(x));
    if (rest.reduce((t, x) => t + plainText(x), 0) < DESC_TEXT)
        return;
    bar.append(...take);
}
const scrollersOf = (t, sec) => {
    const out = [];
    for (let n = (t); n && n !== sec; n = n.parentNode) {
        if (n instanceof HTMLElement && n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY))
            out.push(n);
    }
    return out;
};
const atTop = (list) => list.every((n) => n.scrollTop <= 0.5);
const PULL = { SLOP: 8, FLICK: 0.5, FLICK_MIN: 28, SHARE: 1 / 3, WINDOW: 90 };
const mkPull = (sec, isTop, close) => {
    let on = false, dir = '', x0 = 0, y0 = 0, last = 0, gy = 0;
    let list = [];
    let trail = [];
    const set = (v) => { gy = v; sec.style.transition = 'none'; sec.style.setProperty('--gy', `${v}px`); };
    return {
        start(e) {
            on = false;
            if (e.touches.length !== 1 || !isTop() || !(e.target instanceof Element))
                return;
            if (e.target.closest('canvas, input[type="range"], [data-nopull]'))
                return;
            const p = e.touches[0];
            on = true;
            dir = '';
            x0 = p.clientX;
            y0 = last = p.clientY;
            gy = 0;
            trail = [];
            list = scrollersOf(e.target, sec);
        },
        move(e) {
            if (!on || e.touches.length !== 1)
                return;
            const p = e.touches[0];
            if (!dir) {
                const dx = p.clientX - x0, dy = p.clientY - y0;
                if (Math.max(Math.abs(dx), Math.abs(dy)) < PULL.SLOP)
                    return;
                dir = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
                if (dir === 'x') {
                    on = false;
                    return;
                }
            }
            const step = p.clientY - last;
            last = p.clientY;
            if (e.defaultPrevented)
                return;
            if (gy > 0 || (step > 0 && atTop(list))) {
                if (e.cancelable)
                    e.preventDefault();
                set(Math.max(0, gy + step));
                const now = e.timeStamp;
                trail.push({ t: now, y: p.clientY });
                while (trail.length > 2 && now - trail[0].t > PULL.WINDOW)
                    trail.shift();
            }
        },
        end() {
            if (!on)
                return;
            on = false;
            if (gy <= 0)
                return;
            const a = trail[0], b = trail[trail.length - 1];
            const v = a && b && b.t > a.t ? (b.y - a.y) / (b.t - a.t) : 0;
            sec.style.transition = '';
            if (gy > sec.offsetHeight * PULL.SHARE || (v >= PULL.FLICK && gy >= PULL.FLICK_MIN))
                close();
            else
                sec.style.setProperty('--gy', '0px');
            gy = 0;
        },
    };
};
export function createDrawer(host) {
    const layer = document.createElement('div');
    layer.className = 'drawer-layer';
    layer.hidden = true;
    const dim = document.createElement('div');
    dim.className = 'drawer-dim';
    layer.append(dim);
    host.append(layer);
    const pages = [];
    let open = false;
    let hideTimer = 0;
    let owner = null;
    watchTaps(document);
    let card = cardState(null);
    let swap = '';
    const top = () => pages[pages.length - 1];
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => layout()) : null;
    const mkPage = () => {
        const sec = document.createElement('section');
        sec.className = 'drawer';
        sec.setAttribute('role', 'dialog');
        sec.setAttribute('aria-modal', 'true');
        const grip = document.createElement('div');
        grip.className = 'drawer-grip';
        const head = document.createElement('header');
        head.className = 'drawer-head';
        const title = document.createElement('h2');
        title.className = 'drawer-title';
        const sub = document.createElement('div');
        sub.className = 'drawer-sub';
        const close = document.createElement('button');
        close.type = 'button';
        close.className = 'drawer-close';
        close.textContent = 'Закрыть';
        const titles = document.createElement('div');
        titles.append(title, sub);
        head.append(titles, close);
        let up;
        let more;
        let marks;
        if (isV2()) {
            marks = document.createElement('div');
            marks.className = 'drawer-marks';
            marks.hidden = true;
            titles.append(marks);
            up = document.createElement('button');
            up.type = 'button';
            up.className = 'drawer-up';
            up.hidden = true;
            up.addEventListener('click', () => api.back());
            titles.prepend(up);
            more = document.createElement('button');
            more.type = 'button';
            more.className = 'drawer-more';
            more.textContent = 'Читать целиком';
            more.hidden = true;
            more.addEventListener('click', () => { const from = sec.getBoundingClientRect(); card.full = true; layout(); growFrom(sec, from); });
            close.setAttribute('aria-label', 'Закрыть');
        }
        const acts = document.createElement('div');
        acts.className = 'drawer-acts';
        const body = document.createElement('div');
        body.className = 'drawer-body';
        const shade = document.createElement('div');
        shade.className = 'drawer-shade';
        sec.append(grip, head, acts, body, shade);
        if (more)
            body.after(more);
        body.addEventListener('scroll', () => { if (isV2())
            edgeFade(body); }, { passive: true });
        const page = { sec, title, sub, body, acts, close, parts: [sec, grip, head, title, sub, close, acts, body, ...(up && more && marks ? [up, more, marks] : [])], spec: null, markBody: markLive(body), saved: null, top: 0, lock: '', up, more, marks };
        close.addEventListener('click', hide);
        body.addEventListener('input', (e) => {
            const t = e.target;
            if (!(t instanceof HTMLInputElement) || !t.matches('.ft-onme-t .ft-find'))
                return;
            if (!sec.style.height)
                sec.style.height = `${Math.round(sec.getBoundingClientRect().height)}px`;
        }, true);
        shade.addEventListener('click', () => { const i = pages.indexOf(page); if (i >= 0 && i < pages.length - 1)
            goTo(i); });
        const pull = mkPull(sec, () => page === top() && !isV2(), () => api.back());
        sec.addEventListener('touchstart', pull.start, { passive: true });
        sec.addEventListener('touchmove', pull.move, { passive: false });
        sec.addEventListener('touchend', pull.end);
        sec.addEventListener('touchcancel', pull.end);
        let y0 = 0, dy = 0, drag = false;
        sec.addEventListener('pointerdown', (e) => {
            if (e.pointerType !== 'mouse' || page !== top() || isV2())
                return;
            if (e.target instanceof Node && !atTop(scrollersOf(e.target, sec)))
                return;
            drag = true;
            y0 = e.clientY;
            dy = 0;
        });
        sec.addEventListener('pointermove', (e) => {
            if (!drag)
                return;
            dy = Math.max(0, e.clientY - y0);
            if (dy > 6) {
                sec.style.transition = 'none';
                sec.style.setProperty('--gy', `${dy}px`);
            }
        });
        const end = () => {
            if (!drag)
                return;
            drag = false;
            sec.style.transition = '';
            if (dy > sec.offsetHeight / 3)
                api.back();
            else
                sec.style.setProperty('--gy', '0px');
        };
        sec.addEventListener('pointerup', end);
        sec.addEventListener('pointercancel', end);
        sec.addEventListener('click', (e) => {
            const t = e.target instanceof Element ? (e.target.closest('[data-tip], [data-desc], [data-hint-t]')) : null;
            if (!t)
                return;
            if (isV2() && wordHint(owner || { drawer: api }, host, t))
                return;
            if (t.dataset.tip)
                tipSheet({ drawer: api }, t.dataset.tip);
            else if (t.dataset.desc)
                descSheet(owner || { drawer: api }, t.dataset.desc);
        });
        dim.after(sec);
        ro === null || ro === void 0 ? void 0 : ro.observe(sec);
        return page;
    };
    const rename = (p, on) => {
        for (const n of [...p.parts, ...p.body.querySelectorAll(':scope > .drawer-back, :scope > .dghost-back')]) {
            const [a, b] = on ? ['drawer', 'dghost'] : ['dghost', 'drawer'];
            for (const c of [...n.classList])
                if (c === a || c.startsWith(`${a}-`))
                    n.classList.replace(c, b + c.slice(a.length));
        }
    };
    const keepTop = (p, fn) => {
        const was = p.sec.getBoundingClientRect().top;
        fn();
        if (!p.sec.classList.contains('is-in'))
            return;
        p.sec.style.transition = 'none';
        const gy = parseFloat(p.sec.style.getPropertyValue('--gy')) || 0;
        p.sec.style.setProperty('--gy', `${gy + was - p.sec.getBoundingClientRect().top}px`);
        void p.sec.offsetHeight;
        p.sec.style.transition = '';
    };
    const sink = (p) => {
        if (p.saved || p.sec.classList.contains('dghost'))
            return;
        keepTop(p, () => rename(p, true));
        setTimeout(() => {
            if (p.saved || !p.sec.classList.contains('dghost') || !pages.includes(p))
                return;
            keepTop(p, () => {
                p.top = p.body.scrollTop;
                p.saved = [...p.body.childNodes];
                p.lock = p.sec.style.height;
                p.sec.style.height = '';
                p.body.replaceChildren();
            });
        }, 340);
    };
    const lift = (p) => {
        if (!p.saved && !p.sec.classList.contains('dghost'))
            return;
        const saved = p.saved;
        p.saved = null;
        keepTop(p, () => {
            if (saved) {
                p.sec.style.height = p.lock;
                p.lock = '';
                p.body.replaceChildren(...saved);
            }
            rename(p, false);
            if (saved)
                p.body.scrollTop = p.top;
        });
    };
    const drop = (p) => {
        ro === null || ro === void 0 ? void 0 : ro.unobserve(p.sec);
        const sec = p.sec;
        if (isV2()) {
            const seen = !sec.classList.contains('is-behind') && sec.classList.contains('is-in') && !open;
            if (!seen) {
                sec.remove();
                return;
            }
            sec.setAttribute('aria-hidden', 'true');
            sec.inert = true;
            delete sec.dataset.swap;
            sec.classList.remove('is-in');
            sec.classList.add('is-out');
            let gone = false;
            const done = () => { if (!gone) {
                gone = true;
                sec.remove();
            } };
            if (getComputedStyle(sec).animationName === 'none') {
                done();
                return;
            }
            plop(layer, sec);
            sec.addEventListener('animationend', (e) => { if (e.target === sec)
                done(); });
            setTimeout(done, LEAVE_MS + 60);
            return;
        }
        const from = getComputedStyle(sec).transform;
        if (!p.sec.classList.contains('dghost'))
            rename(p, true);
        layer.append(sec);
        sec.classList.remove('is-in', 'is-behind');
        sec.classList.add('is-out');
        sec.setAttribute('aria-hidden', 'true');
        const to = getComputedStyle(sec).transform;
        if (typeof sec.animate === 'function' && from && from !== 'none') {
            sec.animate([{ transform: from }, { transform: to }], { duration: 260, easing: 'cubic-bezier(.45, 0, .85, .45)' });
        }
        setTimeout(() => sec.remove(), 280);
    };
    const backBtn = (p) => {
        if (pages.length < 2 || isV2())
            return;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'go go-2 drawer-back';
        b.textContent = 'Назад';
        b.addEventListener('click', () => api.back());
        p.body.append(b);
    };
    const render = (p, spec) => {
        var _a, _b;
        if ((_a = p.spec) === null || _a === void 0 ? void 0 : _a.cls)
            p.sec.classList.remove(p.spec.cls);
        if (spec.cls)
            p.sec.classList.add(spec.cls);
        p.spec = spec;
        p.title.textContent = spec.title;
        p.sub.textContent = spec.sub || '';
        p.sub.hidden = !spec.sub && !spec.pips;
        if (p.marks)
            p.marks.hidden = true;
        delete p.sub.dataset.mk;
        p.sec.style.height = '';
        p.lock = '';
        p.body.replaceChildren();
        p.body.className = 'drawer-body';
        p.acts.replaceChildren();
        p.body.scrollTop = 0;
        spec.body(p.body);
        hoistActs(p.body, p.acts);
        if (isV2())
            dressFacts(p.sec);
        backBtn(p);
        markHead(p.sub);
        const said = !!p.marks && !!((_b = spec.marks) === null || _b === void 0 ? void 0 : _b.some((m) => m.k === 'left'));
        if (p.marks)
            dressMarks(p.marks, spec.marks);
        if (spec.pips && !said)
            p.sub.append(resPipsEl(spec.pips.id, spec.pips.r));
        p.markBody();
        p.body.scrollTop = 0;
    };
    const layout = () => {
        if (!pages.length)
            return;
        if (isV2()) {
            layoutCard();
            return;
        }
        const t = top();
        if (t.sec.dataset.side) {
            for (const p of pages)
                clearCard(p.sec, p.body);
            clearSpot(layer);
        }
        const behind = Math.min(SHOW_BEHIND, pages.length - 1);
        layer.classList.toggle('has-stack', behind > 0);
        t.sec.style.maxHeight = behind
            ? `calc(min(78%, 100% - var(--safe-t, 0px) - ${KEEP_SECTION + behind * PEEK}px))`
            : '';
        lift(t);
        t.close.textContent = pages.length > 1 ? 'Закрыть все' : 'Закрыть';
        t.sec.removeAttribute('aria-hidden');
        t.sec.classList.remove('is-behind');
        t.sec.style.setProperty('--shade', '0');
        t.sec.style.zIndex = String(10 + pages.length);
        if (!t.sec.classList.contains('is-out') && t.sec.classList.contains('is-in')) {
            t.sec.style.setProperty('--gy', '0px');
            t.sec.style.setProperty('--gs', '1');
        }
        const hTop = t.sec.offsetHeight;
        for (let i = pages.length - 2; i >= 0; i--) {
            const p = pages[i];
            const k = Math.min(pages.length - 1 - i, SHOW_BEHIND);
            sink(p);
            p.sec.classList.add('is-behind');
            p.sec.setAttribute('aria-hidden', 'true');
            p.sec.style.zIndex = String(10 + i + 1);
            const h = p.sec.offsetHeight;
            p.sec.style.setProperty('--gy', `${h - hTop - PEEK * k}px`);
            p.sec.style.setProperty('--gs', String(1 - NARROW * k));
            p.sec.style.setProperty('--shade', String(Math.min(0.8, SHADE + SHADE_STEP * (k - 1))));
        }
    };
    const layoutCard = () => {
        var _a, _b;
        const t = top();
        layer.classList.remove('has-stack');
        lift(t);
        t.close.textContent = '';
        t.sec.removeAttribute('aria-hidden');
        t.sec.classList.remove('is-behind');
        t.sec.style.zIndex = String(10 + pages.length);
        for (let i = pages.length - 2; i >= 0; i--) {
            const p = pages[i];
            sink(p);
            p.sec.classList.add('is-behind');
            p.sec.setAttribute('aria-hidden', 'true');
        }
        if (t.up) {
            const prev = pages[pages.length - 2];
            t.up.hidden = !prev;
            t.up.textContent = ((_a = prev === null || prev === void 0 ? void 0 : prev.spec) === null || _a === void 0 ? void 0 : _a.title) || 'Назад';
            t.up.setAttribute('aria-label', `Назад: ${((_b = prev === null || prev === void 0 ? void 0 : prev.spec) === null || _b === void 0 ? void 0 : _b.title) || ''}`);
        }
        if (t.more)
            placeCard(layer, t.sec, t.body, t.more, card);
        edgeFade(t.body);
        spotAnchor(layer, card);
    };
    const rise = (p) => {
        if (isV2()) {
            if (swap)
                p.sec.dataset.swap = swap;
            else
                delete p.sec.dataset.swap;
            swap = '';
            layout();
        }
        requestAnimationFrame(() => requestAnimationFrame(() => {
            if (!open || !pages.includes(p))
                return;
            p.sec.classList.add('is-in');
            layout();
        }));
    };
    const openLayer = () => {
        clearTimeout(hideTimer);
        layer.hidden = false;
        open = true;
        requestAnimationFrame(() => requestAnimationFrame(() => { if (open)
            layer.classList.add('is-open'); }));
    };
    function hide() {
        closeHint();
        if (!open) {
            pages.length = 0;
            return;
        }
        watcher === null || watcher === void 0 ? void 0 : watcher('hide');
        open = false;
        layer.classList.remove('is-open', 'has-stack');
        for (const p of pages)
            drop(p);
        pages.length = 0;
        clearTimeout(hideTimer);
        hideTimer = window.setTimeout(() => { if (!open) {
            layer.hidden = true;
            clearSpot(layer);
        } }, isV2() ? LEAVE_MS + 80 : 300);
    }
    dim.addEventListener('click', hide);
    function goTo(i) {
        closeHint();
        while (pages.length > i + 1)
            drop((pages.pop()));
        if (isV2()) {
            const t = top();
            t.sec.dataset.swap = 'back';
            t.sec.classList.remove('is-in');
            layout();
            void t.sec.offsetWidth;
            t.sec.classList.add('is-in');
            return;
        }
        layout();
    }
    onUiVer(() => {
        closeHint();
        clearSpot(layer);
        open = false;
        layer.classList.remove('is-open', 'has-stack');
        plopOff();
        for (const p of pages) {
            ro === null || ro === void 0 ? void 0 : ro.unobserve(p.sec);
            p.sec.remove();
        }
        pages.length = 0;
        for (const s of layer.querySelectorAll(':scope > .drawer, :scope > .dghost'))
            s.remove();
        clearTimeout(hideTimer);
        layer.hidden = true;
    });
    let watcher = null;
    const api = {
        show(spec) {
            closeHint();
            watcher === null || watcher === void 0 ? void 0 : watcher('show');
            if (!open) {
                plopOff();
                for (const p of pages)
                    p.sec.remove();
                pages.length = 0;
                for (const s of layer.querySelectorAll(':scope > .drawer, :scope > .dghost'))
                    s.remove();
                if (isV2()) {
                    card = cardState(tapAnchor(layer));
                }
            }
            const at = pages.slice(0, -1).findIndex((p) => { var _a; return ((_a = p.spec) === null || _a === void 0 ? void 0 : _a.title) === spec.title; });
            if (at >= 0)
                goTo(at);
            let p = top();
            const fresh = !p;
            if (!p) {
                p = mkPage();
                pages.push(p);
            }
            render(p, spec);
            if (fresh) {
                openLayer();
                rise(p);
            }
            else
                layout();
        },
        push(spec) {
            var _a;
            const t = top();
            if (!open || !t || ((_a = t.spec) === null || _a === void 0 ? void 0 : _a.title) === spec.title || pages.some((p) => { var _a; return ((_a = p.spec) === null || _a === void 0 ? void 0 : _a.title) === spec.title; })) {
                api.show(spec);
                return;
            }
            closeHint();
            watcher === null || watcher === void 0 ? void 0 : watcher('push');
            sink(t);
            const p = mkPage();
            pages.push(p);
            render(p, spec);
            if (isV2())
                swap = 'next';
            rise(p);
        },
        back() {
            if (pages.length < 2) {
                hide();
                return;
            }
            watcher === null || watcher === void 0 ? void 0 : watcher('back');
            goTo(pages.length - 2);
        },
        watch(fn) { watcher = fn; },
        goTo(i) { if (i >= 0 && i < pages.length - 1)
            goTo(i); },
        bind(ctx) { owner = ctx; },
        get owner() { return owner; },
        get title() { var _a; return open && ((_a = top()) === null || _a === void 0 ? void 0 : _a.spec) ? (top().spec).title : ''; },
        get depth() { return Math.max(0, pages.length - 1); },
        hide,
        get open() { return open; },
    };
    return api;
}
