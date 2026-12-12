// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/swipe.js
export function mountSwipe(app, o) {
    let x0 = 0, y0 = 0, t0 = 0, track = false;
    const free = (t) => {
        if (!(t instanceof Element))
            return true;
        if (t.closest('input, textarea, select, .drawer-layer:not([hidden]) .drawer'))
            return false;
        for (let e = (t); e && e !== app; e = e.parentElement) {
            if (e.scrollWidth > e.clientWidth + 2) {
                const ox = getComputedStyle(e).overflowX;
                if (ox === 'auto' || ox === 'scroll')
                    return false;
            }
        }
        return true;
    };
    app.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1) {
            track = false;
            return;
        }
        const p = e.touches[0];
        track = free(e.target);
        x0 = p.clientX;
        y0 = p.clientY;
        t0 = Date.now();
    }, { passive: true });
    app.addEventListener('touchend', (e) => {
        if (!track)
            return;
        track = false;
        const p = e.changedTouches[0];
        const dx = p.clientX - x0, dy = p.clientY - y0;
        if (Math.abs(dx) < 60 || Math.abs(dx) < 2 * Math.abs(dy) || Date.now() - t0 > 700)
            return;
        const { left, right } = o;
        if (dx > 0) {
            if (right === null || right === void 0 ? void 0 : right.isOpen)
                right.close();
            else if (left && !left.isOpen && !o.drawer.open)
                left.open();
        }
        else if (left === null || left === void 0 ? void 0 : left.isOpen)
            left.close();
        else if (right && !right.isOpen && !o.drawer.open)
            right.open();
    }, { passive: true });
}
