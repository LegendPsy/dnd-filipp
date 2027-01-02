// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/scene.js
const INK = 'button, a, input, textarea, img, svg, canvas, hr, .ft-field, .ft-cls, .tile, .card, .fld, .ps-bar';
const FOOT = '.foot-row, .p2-now, .rl-nav';
const FROM = 100, FROM_WHOLE = 150, FADE = 24;
const LOOK = 56;
const GAP = 6;
const span = (l) => { const x = Math.min(...l.map((r) => r.left)), y = l[0].top; return new DOMRect(x, y, Math.max(...l.map((r) => r.right)) - x, Math.min(...l.map((r) => r.bottom)) - y); };
export function freeSpace(pane) {
    var _a;
    const box = pane.getBoundingClientRect(), feet = [...pane.querySelectorAll(FOOT)].filter((n) => n.getClientRects().length);
    const floor = Math.min(box.bottom, ...feet.map((n) => n.getBoundingClientRect().top));
    let top = box.top;
    for (const n of pane.querySelectorAll('*')) {
        if (n.closest('.sd-box') || feet.some((f) => f.contains(n)) || ((_a = n.parentElement) === null || _a === void 0 ? void 0 : _a.closest('svg')))
            continue;
        if (!n.matches(INK) && ![...n.childNodes].some((c) => { var _a; return c.nodeType === 3 && ((_a = c.textContent) === null || _a === void 0 ? void 0 : _a.trim()); }))
            continue;
        const r = n.getBoundingClientRect();
        if (r.width && r.height)
            top = Math.max(top, r.bottom);
    }
    return { top: Math.min(top, floor), floor };
}
export function mountScene(app) {
    const layers = [];
    const seen = new WeakSet();
    let timer = 0;
    function paint() {
        var _a;
        timer = 0;
        if (!app.isConnected)
            return;
        const look = getComputedStyle(app), has = look.getPropertyValue('--scene').trim(), on = !!has && has !== 'none', whole = look.getPropertyValue('--scene-fit').trim() === 'whole';
        app.classList.toggle('has-scene', on);
        const panes = on ? ([...app.querySelectorAll(':scope > .sheet-pane')]).filter((p) => p.getClientRects().length) : [];
        for (const p of panes)
            if (!seen.has(p)) {
                seen.add(p);
                size === null || size === void 0 ? void 0 : size.observe(p);
            }
        const spots = panes.map((p) => ({ box: p.getBoundingClientRect(), ...freeSpace(p) })), one = spots.length > 1 && spots.every((q) => Math.abs(q.box.top - spots[0].box.top) < 4);
        const list = one ? [{ box: span(spots.map((q) => q.box)), top: Math.max(...spots.map((q) => q.top)), floor: Math.min(...spots.map((q) => q.floor)) }] : spots;
        while (layers.length > list.length)
            (_a = layers.pop()) === null || _a === void 0 ? void 0 : _a.remove();
        const num = (n, or) => parseFloat(look.getPropertyValue(n)) || or;
        const home = app.getBoundingClientRect(), from = whole ? FROM_WHOLE : FROM;
        list.forEach(({ box, top, floor }, i) => {
            let l = layers[i];
            if (!l) {
                l = layers[i] = document.createElement('div');
                l.className = 'scene';
                l.setAttribute('aria-hidden', 'true');
                app.prepend(l);
            }
            const room = Math.max(0, floor - top - GAP), power = Math.max(0, Math.min(1, (room - from) / FADE));
            l.style.opacity = power.toFixed(2);
            if (!power)
                return;
            const full = box.width > home.width - 40, px = (v) => `${Math.round(v)}px`;
            l.classList.toggle('is-col', !full);
            l.classList.toggle('is-whole', whole);
            l.style.left = px(full ? 0 : box.left - home.left);
            l.style.width = px(full ? home.width : box.width);
            l.style.top = px(top + GAP - home.top);
            l.style.bottom = px(full ? 0 : home.bottom - box.bottom);
            if (!whole) {
                const w = full ? home.width : box.width, h = (full ? home.bottom : box.bottom) - top - GAP, tall = w * num('--scene-tall', 1.18);
                l.style.setProperty('--at', px(Math.max(h - tall, LOOK - num('--scene-top', .3) * tall)));
            }
            l.style.setProperty('--room', px(room));
            l.style.setProperty('--under', px((full ? home.bottom : box.bottom) - floor));
        });
    }
    const soon = () => { if (!timer)
        timer = window.setTimeout(paint, 90); };
    const size = typeof ResizeObserver === 'function' ? new ResizeObserver(soon) : null;
    size === null || size === void 0 ? void 0 : size.observe(app);
    new MutationObserver((l) => { if (l.some((m) => { var _a, _b; return (_b = (_a = (m.target)).closest) === null || _b === void 0 ? void 0 : _b.call(_a, '.sheet-pane'); }))
        soon(); }).observe(app, { childList: true, subtree: true });
    new MutationObserver(soon).observe(app, { attributes: true, attributeFilter: ['class', 'data-wide', 'data-two'] });
    return { paint: soon };
}
