// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/drawer.js
import { markHead, markLive } from './marks.js';
import { tipSheet } from './tips.js';
import { descSheet } from './desc.js';
export function createDrawer(host) {
    const layer = document.createElement('div');
    layer.className = 'drawer-layer';
    layer.hidden = true;
    const dim = document.createElement('div');
    dim.className = 'drawer-dim';
    const sheet = document.createElement('section');
    sheet.className = 'drawer';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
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
    const body = document.createElement('div');
    body.className = 'drawer-body';
    sheet.append(grip, head, body);
    layer.append(dim, sheet);
    host.append(layer);
    let open = false;
    const stack = [];
    let cur = null;
    const hide = () => {
        stack.length = 0;
        if (!open)
            return;
        open = false;
        layer.classList.remove('is-open');
        sheet.style.transform = '';
        setTimeout(() => { if (!open) {
            layer.hidden = true;
            body.replaceChildren();
        } }, 260);
    };
    dim.addEventListener('click', hide);
    close.addEventListener('click', hide);
    let y0 = 0, dy = 0, drag = false;
    sheet.addEventListener('pointerdown', (e) => {
        if (e.target instanceof Node && body.contains(e.target)) {
            for (let n = (e.target); n && n !== sheet; n = n.parentNode)
                if (n instanceof HTMLElement && n.scrollTop > 0)
                    return;
        }
        drag = true;
        y0 = e.clientY;
        dy = 0;
    });
    sheet.addEventListener('pointermove', (e) => {
        if (!drag)
            return;
        dy = Math.max(0, e.clientY - y0);
        if (dy > 6) {
            sheet.style.transition = 'none';
            sheet.style.transform = `translateY(${dy}px)`;
        }
    });
    const end = () => {
        if (!drag)
            return;
        drag = false;
        sheet.style.transition = '';
        if (dy > sheet.offsetHeight / 3)
            hide();
        else
            sheet.style.transform = '';
    };
    sheet.addEventListener('pointerup', end);
    sheet.addEventListener('pointercancel', end);
    let owner = null;
    body.addEventListener('click', (e) => {
        const t = e.target instanceof Element ? (e.target.closest('[data-tip], [data-desc]')) : null;
        if (!t)
            return;
        if (t.dataset.tip)
            tipSheet({ drawer: api }, t.dataset.tip);
        else if (t.dataset.desc)
            descSheet(owner || { drawer: api }, t.dataset.desc);
    });
    const markBody = markLive(body);
    const save = () => {
        if (!open || !cur)
            return;
        stack.push({
            spec: cur, title: title.textContent || '', sub: [...sub.childNodes], subHidden: sub.hidden, subMk: sub.dataset.mk,
            top: body.scrollTop, nodes: [...body.childNodes],
        });
        body.replaceChildren();
    };
    const backBtn = () => {
        if (!stack.length)
            return;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'go go-2 drawer-back';
        b.textContent = 'Назад';
        b.addEventListener('click', () => api.back());
        body.append(b);
    };
    const render = (spec) => {
        cur = spec;
        title.textContent = spec.title;
        sub.textContent = spec.sub || '';
        sub.hidden = !spec.sub;
        delete sub.dataset.mk;
        body.replaceChildren();
        body.scrollTop = 0;
        spec.body(body);
        backBtn();
        markHead(sub);
        markBody();
        body.scrollTop = 0;
        layer.hidden = false;
        open = true;
        requestAnimationFrame(() => requestAnimationFrame(() => { if (open)
            layer.classList.add('is-open'); }));
    };
    const api = {
        show(spec) {
            if (!open)
                stack.length = 0;
            const at = stack.findIndex((p) => p.title === spec.title);
            if (at >= 0)
                stack.length = at;
            render(spec);
        },
        push(spec) {
            if (!open || (cur === null || cur === void 0 ? void 0 : cur.title) === spec.title || stack.some((p) => p.title === spec.title)) {
                api.show(spec);
                return;
            }
            save();
            render(spec);
        },
        back() {
            const p = stack.pop();
            if (!p) {
                hide();
                return;
            }
            cur = p.spec;
            title.textContent = p.title;
            sub.replaceChildren(...p.sub);
            sub.hidden = p.subHidden;
            if (p.subMk === undefined)
                delete sub.dataset.mk;
            else
                sub.dataset.mk = p.subMk;
            body.replaceChildren(...p.nodes);
            body.scrollTop = p.top;
        },
        bind(ctx) { owner = ctx; },
        get title() { return open && cur ? cur.title : ''; },
        get depth() { return stack.length; },
        hide,
        get open() { return open; },
    };
    return api;
}
