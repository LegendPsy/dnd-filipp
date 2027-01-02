// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/drawer.js
import { upLine } from './up-line.js';
import { plop, plopOff } from './plop.js';
import { markHead, markLive } from './marks.js';
import { resPipsEl } from './res.js';
import { tipSheet } from './tips.js';
import { descSheet } from './desc.js';
import { watchTaps, tapAnchor, cardState, placeCard, moveAnchor, dressFacts, dressMarks, spotAnchor, clearSpot, growFrom, edgeFade } from './cards.js';
import { wordHint, closeHint } from './hint.js';
import { closeBtn, moreBtn } from './buttons.js';
import { wide, litTile } from './wide-mode.js';
const LEAVE_MS = 220;
const STEP_MS = 1200;
export function actsOf(box) {
    const sec = box.closest('.drawer, .dghost');
    const bar = sec && (sec.querySelector(':scope > .drawer-acts, :scope > .dghost-acts'));
    return bar || box;
}
export const STAY = '.pk, .more-b, .bg-drop, .bg-pin, .bg-curse-tell, .bg-curse, .bg-price, .bg-sell, .bg-off, .bg-own-add, .gr-acts, .step-r, .ft-pick-wrap, .ft-grid, .ft-bact, [data-stay]';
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
    const own = body.querySelector(':scope > [data-acts]');
    if (own) {
        bar.append(own);
        return;
    }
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
    let openedAt = 0;
    let hideTimer = 0;
    let owner = null;
    watchTaps(document);
    let card = cardState(null);
    let swap = '';
    const top = () => pages[pages.length - 1];
    let tapped = { page: undefined, hero: null, at: 0 };
    layer.addEventListener('click', () => { tapped = { page: top(), hero: owner === null || owner === void 0 ? void 0 : owner.hero, at: Date.now() }; }, true);
    const isStep = () => !!tapped.page && tapped.page === top() && tapped.hero === (owner === null || owner === void 0 ? void 0 : owner.hero) && Date.now() - tapped.at < STEP_MS;
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => layout()) : null;
    let wideWas = innerWidth, highWas = innerHeight;
    const again = () => {
        if (!open)
            return;
        moveAnchor(layer, card);
        for (const p of pages)
            if (p.place)
                p.place = { full: p.place.full, side: '', top: NaN };
        layout();
    };
    addEventListener('resize', () => {
        var _a;
        const same = wideWas === innerWidth;
        if (same && highWas === innerHeight)
            return;
        wideWas = innerWidth;
        highWas = innerHeight;
        if (!open || !layer.isConnected)
            return;
        if (same && layer.contains(document.activeElement) && ((_a = document.activeElement) === null || _a === void 0 ? void 0 : _a.matches('input, textarea'))) {
            layout();
            return;
        }
        again();
        for (const ms of [60, 320])
            setTimeout(again, ms);
    });
    layer.addEventListener('place', () => layout());
    let pageId = 0;
    const mkPage = () => {
        const sec = document.createElement('section');
        sec.className = 'drawer';
        sec.setAttribute('role', 'dialog');
        sec.setAttribute('aria-modal', 'true');
        const head = document.createElement('header');
        head.className = 'drawer-head';
        const title = document.createElement('h2');
        title.className = 'drawer-title';
        const sub = document.createElement('div');
        sub.className = 'drawer-sub';
        const close = closeBtn(() => { }, 'drawer-close');
        const titles = document.createElement('div');
        titles.append(title, sub);
        head.append(titles, close);
        const marks = document.createElement('div');
        marks.className = 'drawer-marks';
        marks.hidden = true;
        titles.append(marks);
        const { b: up, say: upSay } = upLine('drawer-up', () => api.back());
        up.hidden = true;
        titles.prepend(up);
        const more = moreBtn(() => { const from = sec.getBoundingClientRect(); card.full = true; layout(); growFrom(sec, from); }, { cls: 'drawer-more' });
        more.hidden = true;
        const acts = document.createElement('div');
        acts.className = 'drawer-acts';
        const body = document.createElement('div');
        body.className = 'drawer-body';
        const pin = document.createElement('div');
        pin.className = 'drawer-pin';
        pin.hidden = true;
        sec.append(head, pin, acts, body, more);
        body.addEventListener('scroll', () => edgeFade(body), { passive: true });
        const page = { id: ++pageId, sec, title, sub, body, pin, acts, close, parts: [sec, head, title, sub, close, pin, acts, body, up, more, marks], spec: null, markBody: markLive(body), saved: null, top: 0, lock: '', up, upSay, more, marks, hero: null, place: null };
        close.addEventListener('click', hide);
        body.addEventListener('input', (e) => {
            const t = e.target;
            if (!(t instanceof HTMLInputElement) || !t.matches('.ft-onme-t .ft-find'))
                return;
            if (!sec.style.height)
                sec.style.height = `${Math.round(sec.getBoundingClientRect().height)}px`;
        }, true);
        sec.addEventListener('click', (e) => {
            const t = e.target instanceof Element ? (e.target.closest('[data-tip], [data-desc], [data-hint-t]')) : null;
            if (!t)
                return;
            if (wordHint(owner || { drawer: api }, host, t))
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
        for (const n of p.parts) {
            const [a, b] = on ? ['drawer', 'dghost'] : ['dghost', 'drawer'];
            for (const c of [...n.classList])
                if (c === a || c.startsWith(`${a}-`))
                    n.classList.replace(c, b + c.slice(a.length));
        }
    };
    const sink = (p) => {
        if (p.saved || p.sec.classList.contains('dghost'))
            return;
        p.top = p.body.scrollTop;
        rename(p, true);
        setTimeout(() => {
            if (p.saved || !p.sec.classList.contains('dghost') || !pages.includes(p))
                return;
            p.saved = [...p.body.childNodes];
            p.lock = p.sec.style.height;
            p.sec.style.height = '';
            p.body.replaceChildren();
        }, 340);
    };
    const lift = (p) => {
        if (!p.saved && !p.sec.classList.contains('dghost'))
            return;
        const saved = p.saved;
        p.saved = null;
        if (saved) {
            p.sec.style.height = p.lock;
            p.lock = '';
            p.body.replaceChildren(...saved);
        }
        rename(p, false);
        p.body.scrollTop = p.top;
    };
    const drop = (p) => {
        ro === null || ro === void 0 ? void 0 : ro.unobserve(p.sec);
        const sec = p.sec;
        const seen = !sec.classList.contains('is-behind') && sec.classList.contains('is-in') && !open && getComputedStyle(sec).visibility !== 'hidden';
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
    };
    let extra = null;
    const render = (p, spec) => {
        var _a, _b, _c;
        if ((_a = p.spec) === null || _a === void 0 ? void 0 : _a.cls)
            p.sec.classList.remove(p.spec.cls);
        if (spec.cls)
            p.sec.classList.add(spec.cls);
        p.spec = spec;
        p.hero = owner === null || owner === void 0 ? void 0 : owner.hero;
        p.title.textContent = spec.title;
        if (spec.sign)
            p.title.append(spec.sign);
        p.sub.textContent = spec.sub || '';
        p.sub.hidden = !spec.sub && !spec.pips;
        p.marks.hidden = true;
        delete p.sub.dataset.mk;
        p.sec.style.height = '';
        p.lock = '';
        p.body.replaceChildren();
        p.body.className = 'drawer-body';
        p.acts.replaceChildren();
        p.pin.replaceChildren();
        p.body.scrollTop = 0;
        spec.body(p.body);
        p.pin.append(...p.body.querySelectorAll(':scope > [data-pin]'));
        p.pin.hidden = !p.pin.firstChild;
        hoistActs(p.body, p.acts);
        if (extra) {
            p.extra = { title: spec.title, add: extra };
            extra = null;
        }
        if (((_b = p.extra) === null || _b === void 0 ? void 0 : _b.title) === spec.title)
            p.extra.add(p.acts);
        dressFacts(p.sec);
        markHead(p.sub);
        const said = !!((_c = spec.marks) === null || _c === void 0 ? void 0 : _c.some((m) => m.k === 'left'));
        dressMarks(p.marks, spec.marks);
        if (spec.pips && !said)
            p.sub.append(resPipsEl(spec.pips.id, spec.pips.r));
        p.markBody();
        p.body.scrollTop = 0;
    };
    const layout = () => {
        var _a;
        const t = top();
        if (!t)
            return;
        lift(t);
        t.sec.removeAttribute('aria-hidden');
        t.sec.classList.remove('is-behind');
        t.sec.style.zIndex = String(10 + pages.length);
        for (let i = pages.length - 2; i >= 0; i--) {
            const p = pages[i];
            sink(p);
            p.sec.classList.add('is-behind');
            p.sec.setAttribute('aria-hidden', 'true');
        }
        const prev = pages[pages.length - 2];
        t.up.hidden = !prev;
        if (prev)
            t.upSay(((_a = prev.spec) === null || _a === void 0 ? void 0 : _a.title) || 'Назад');
        placeCard(layer, t.sec, t.body, t.more, card);
        edgeFade(t.body);
        spotAnchor(layer, card);
        litTile(card.el);
    };
    const rise = (p) => {
        var _a;
        if (swap)
            p.sec.dataset.swap = swap;
        else
            delete p.sec.dataset.swap;
        swap = '';
        layout();
        if ((_a = p.spec) === null || _a === void 0 ? void 0 : _a.now) {
            p.sec.style.transition = 'none';
            p.sec.classList.add('is-in');
            layout();
            requestAnimationFrame(() => { p.sec.style.transition = ''; });
            return;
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
        openedAt = Date.now();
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
        litTile(null);
        open = false;
        layer.classList.remove('is-open');
        const gone = pages.map((p) => { var _a; return (_a = p.spec) === null || _a === void 0 ? void 0 : _a.gone; }).filter(Boolean);
        for (const p of pages)
            drop(p);
        pages.length = 0;
        clearTimeout(hideTimer);
        hideTimer = window.setTimeout(() => { if (!open) {
            layer.hidden = true;
            clearSpot(layer);
        } }, LEAVE_MS + 80);
        for (const f of gone)
            f === null || f === void 0 ? void 0 : f();
    }
    dim.addEventListener('click', (e) => { if (e.detail < 2 || Date.now() - openedAt > 600)
        hide(); });
    const freshen = (p) => {
        if (!p.spec || p.spec.self || p.hero === (owner === null || owner === void 0 ? void 0 : owner.hero))
            return;
        if ([...p.body.querySelectorAll('input, textarea')].some((n) => (n).value !== (n).defaultValue))
            return;
        const y = p.top;
        render(p, p.spec);
        p.body.scrollTop = y;
    };
    function goTo(i, again) {
        closeHint();
        while (pages.length > i + 1)
            drop((pages.pop()));
        const t = top();
        if (t.place)
            Object.assign(card, t.place);
        t.place = null;
        if (!again) {
            lift(t);
            freshen(t);
        }
        t.sec.dataset.swap = 'back';
        t.sec.classList.remove('is-in');
        layout();
        void t.sec.offsetWidth;
        t.sec.classList.add('is-in');
    }
    let watcher = null;
    const samePage = (p, spec) => { var _a, _b; return ((_a = p.spec) === null || _a === void 0 ? void 0 : _a.title) === spec.title && !!((_b = p.spec) === null || _b === void 0 ? void 0 : _b.read) === !!spec.read; };
    const api = {
        show(spec) {
            const next = wide() && open ? tapAnchor(layer) : null;
            if (!next && open && isStep() && !samePage(top(), spec) && !pages.some((p) => samePage(p, spec))) {
                api.push(spec);
                return;
            }
            closeHint();
            watcher === null || watcher === void 0 ? void 0 : watcher('show');
            if (next) {
                while (pages.length > 1)
                    drop((pages.pop()));
                const t = top();
                if (t) {
                    lift(t);
                    t.id = ++pageId;
                }
                card = cardState(next);
            }
            if (!open) {
                plopOff();
                for (const p of pages)
                    p.sec.remove();
                pages.length = 0;
                for (const s of layer.querySelectorAll(':scope > .drawer, :scope > .dghost'))
                    s.remove();
                card = cardState(tapAnchor(layer));
            }
            const at = pages.slice(0, -1).findIndex((p) => samePage(p, spec));
            if (at >= 0)
                goTo(at, true);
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
            if (wide() && open && tapAnchor(layer)) {
                api.show(spec);
                return;
            }
            const t = top();
            if (!open || !t || samePage(t, spec) || (!spec.read && pages.some((p) => samePage(p, spec)))) {
                api.show(spec);
                return;
            }
            closeHint();
            watcher === null || watcher === void 0 ? void 0 : watcher('push');
            sink(t);
            t.place = { side: card.side, full: card.full, top: card.top };
            const p = mkPage();
            pages.push(p);
            render(p, spec);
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
        relight() { if (open && card.el && !card.el.isConnected)
            spotAnchor(layer, card); },
        goTo(i) { if (i >= 0 && i < pages.length - 1)
            goTo(i); },
        bind(ctx) { owner = ctx; },
        extra(add) { extra = add; },
        marks(list) {
            const p = open ? top() : null;
            if (!(p === null || p === void 0 ? void 0 : p.spec))
                return;
            p.spec.marks = list;
            dressMarks(p.marks, list);
        },
        get owner() { return owner; },
        get pages() { return open ? [...pages] : []; },
        get sec() { var _a; return open ? (_a = top()) === null || _a === void 0 ? void 0 : _a.sec : undefined; },
        get spec() { var _a; return open ? (_a = top()) === null || _a === void 0 ? void 0 : _a.spec : null; },
        get title() { var _a; return open && ((_a = top()) === null || _a === void 0 ? void 0 : _a.spec) ? (top().spec).title : ''; },
        get depth() { return Math.max(0, pages.length - 1); },
        get page() { var _a; return open ? ((_a = top()) === null || _a === void 0 ? void 0 : _a.id) || 0 : 0; },
        holds(id) { return open && pages.some((p) => p.id === id); },
        hide,
        get open() { return open; },
    };
    return api;
}
