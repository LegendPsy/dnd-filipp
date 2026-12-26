// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tab-order.js
const KEY = 'tab-order';
const HOLD = 480;
const SLOP = 8;
export function orderOf(ids, saved) {
    const out = Array.isArray(saved) ? saved.filter((id, i, a) => ids.includes(id) && a.indexOf(id) === i) : [];
    ids.forEach((id, i) => {
        if (out.includes(id))
            return;
        const prev = ids.slice(0, i).reverse().find((p) => out.includes(p));
        out.splice(prev ? out.indexOf(prev) + 1 : 0, 0, id);
    });
    return out;
}
export function placeVisible(full, visible) {
    const set = new Set(visible);
    let k = 0;
    return full.map((id) => (set.has(id) ? visible[k++] : id));
}
export function mountTabOrder(app, bar, o) {
    let kv = o.kv || null;
    if (!kv) {
        try {
            kv = globalThis.localStorage;
        }
        catch (_a) {
            kv = null;
        }
    }
    const read = () => { try {
        return JSON.parse((kv === null || kv === void 0 ? void 0 : kv.getItem(KEY)) || 'null');
    }
    catch (_a) {
        return null;
    } };
    let full = orderOf(o.ids, read());
    const btn = (id) => (bar.querySelector(`.tab[data-tab="${id}"]`));
    const tabs = () => ([...bar.querySelectorAll('.tab')]);
    const visible = () => tabs().filter((b) => !b.hidden);
    const apply = () => { for (const id of full) {
        const b = btn(id);
        if (b)
            bar.append(b);
    } };
    apply();
    let edit = false;
    let eatClick = false;
    let press = null;
    let drag = null;
    const setEdit = (on) => {
        if (edit === on)
            return;
        edit = on;
        if (on) {
            tabs().forEach((b, i) => {
                b.style.setProperty('--wg-d', `${(-Math.random() * 0.3).toFixed(3)}s`);
                b.style.setProperty('--wg-t', `${(0.24 + (i % 3) * 0.025 + Math.random() * 0.02).toFixed(3)}s`);
            });
            bar.classList.add('is-edit');
            app.dataset.tabEdit = '1';
            bar.setAttribute('aria-label', 'Вкладки листа: правка порядка. Удержите вкладку, чтобы закрепить');
            return;
        }
        for (const b of tabs()) {
            const r = getComputedStyle(b).rotate;
            b.style.rotate = r && r !== 'none' ? r : '0deg';
        }
        bar.classList.remove('is-edit');
        delete app.dataset.tabEdit;
        bar.setAttribute('aria-label', 'Вкладки листа');
        void bar.offsetWidth;
        for (const b of tabs()) {
            b.style.transition = 'rotate .2s cubic-bezier(.3, 1.4, .5, 1)';
            b.style.rotate = '0deg';
        }
        setTimeout(() => { for (const b of tabs()) {
            b.style.transition = '';
            b.style.rotate = '';
        } }, 240);
    };
    const lift = (t, on) => {
        t.classList.remove('is-down');
        t.classList.toggle('is-lift', on);
    };
    const startDrag = (t, x, y) => {
        const vis = visible();
        const i0 = vis.indexOf(t);
        if (i0 < 0)
            return;
        const c = vis.map((b) => { const r = b.getBoundingClientRect(); return r.left + r.width / 2; });
        drag = { tab: t, vis, c, i0, k: i0, x0: x, y0: y };
        lift(t, true);
        t.classList.add('is-drag');
        for (const b of vis)
            if (b !== t)
                b.classList.add('is-shift');
    };
    const moveDrag = (x, y) => {
        if (!drag)
            return;
        const { tab, vis, c, i0 } = drag;
        const lo = c[0] - c[i0], hi = c[c.length - 1] - c[i0];
        let dx = x - drag.x0;
        if (dx < lo)
            dx = lo - 18 * (1 - 1 / (1 + (lo - dx) / 40));
        if (dx > hi)
            dx = hi + 18 * (1 - 1 / (1 + (dx - hi) / 40));
        const dyRaw = y - drag.y0;
        const dy = Math.sign(dyRaw) * 10 * (1 - 1 / (1 + Math.abs(dyRaw) / 30));
        tab.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
        const cx = c[i0] + dx;
        let k = 0;
        for (let i = 1; i < c.length; i++)
            if (Math.abs(c[i] - cx) < Math.abs(c[k] - cx))
                k = i;
        if (k === drag.k)
            return;
        drag.k = k;
        vis.forEach((b, j) => {
            if (b === tab)
                return;
            let to = j;
            if (i0 < k && j > i0 && j <= k)
                to = j - 1;
            else if (k < i0 && j >= k && j < i0)
                to = j + 1;
            b.style.translate = to === j ? '' : `${(c[to] - c[j]).toFixed(1)}px 0`;
        });
    };
    const dropDrag = () => {
        if (!drag)
            return;
        const { tab, vis, c, i0, k } = drag;
        drag = null;
        tab.classList.remove('is-drag');
        tab.classList.add('is-settle');
        tab.style.translate = `${(c[k] - c[i0]).toFixed(1)}px 0`;
        lift(tab, false);
        const order = vis.slice();
        order.splice(i0, 1);
        order.splice(k, 0, tab);
        setTimeout(() => {
            var _a;
            for (const b of vis) {
                b.style.transition = 'none';
                b.style.translate = '';
                b.classList.remove('is-shift', 'is-settle');
            }
            full = placeVisible(full, order.map((b) => (b.dataset.tab)));
            apply();
            (_a = o.moved) === null || _a === void 0 ? void 0 : _a.call(o);
            try {
                kv === null || kv === void 0 ? void 0 : kv.setItem(KEY, JSON.stringify(full));
            }
            catch (_b) { }
            void bar.offsetWidth;
            for (const b of vis)
                b.style.transition = '';
        }, 230);
    };
    const clearPress = () => { if (press)
        clearTimeout(press.timer); press = null; };
    bar.addEventListener('pointerdown', (e) => {
        var _a;
        if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0))
            return;
        const t = (e.target instanceof Element ? e.target.closest('.tab') : null);
        if (!t || t.hidden || drag || ((_a = o.still) === null || _a === void 0 ? void 0 : _a.call(o)))
            return;
        clearPress();
        const p = { id: e.pointerId, x0: e.clientX, y0: e.clientY, tab: t, long: false, timer: (0) };
        p.timer = setTimeout(() => {
            if (press !== p)
                return;
            p.long = true;
            eatClick = true;
            if (!edit) {
                setEdit(true);
                lift(t, true);
            }
            else
                setEdit(false);
        }, HOLD);
        press = p;
        try {
            t.setPointerCapture(e.pointerId);
        }
        catch (_b) { }
    });
    bar.addEventListener('pointermove', (e) => {
        if (drag) {
            e.preventDefault();
            moveDrag(e.clientX, e.clientY);
            return;
        }
        if (!press || e.pointerId !== press.id)
            return;
        const far = Math.hypot(e.clientX - press.x0, e.clientY - press.y0) > SLOP;
        if (!far)
            return;
        if (edit) {
            const t = press.tab;
            clearTimeout(press.timer);
            eatClick = true;
            const { x0, y0 } = press;
            press = null;
            startDrag(t, x0, y0);
            moveDrag(e.clientX, e.clientY);
        }
        else
            clearPress();
    });
    const up = (e) => {
        if (drag) {
            dropDrag();
            return;
        }
        if (!press || e.pointerId !== press.id)
            return;
        const t = press.tab;
        clearPress();
        if (t.classList.contains('is-lift'))
            lift(t, false);
    };
    bar.addEventListener('pointerup', up);
    bar.addEventListener('pointercancel', up);
    bar.addEventListener('lostpointercapture', (e) => { if (drag || (press === null || press === void 0 ? void 0 : press.id) === e.pointerId)
        up(e); });
    bar.addEventListener('click', (e) => {
        if (!eatClick && !edit)
            return;
        eatClick = false;
        e.stopPropagation();
        e.preventDefault();
    }, true);
    bar.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('pointerdown', (e) => {
        if (edit && !(e.target instanceof Node && bar.contains(e.target)))
            setEdit(false);
    }, true);
    return {
        get editing() { return edit; },
        get order() { return full.slice(); },
        stop: () => setEdit(false),
    };
}
