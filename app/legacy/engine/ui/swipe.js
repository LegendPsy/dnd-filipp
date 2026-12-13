// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/swipe.js
const SLOP = 8;
const FLICK_V = 0.5;
const FLICK_D = 28;
const HALF = 0.45;
const RUBBER = 34;
export function mountSwipe(app, o) {
    let x0 = 0, y0 = 0, t0 = 0, track = false, moved = false;
    let drag = null;
    let trail = [];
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
    const pick = (sign) => {
        const { left, right } = o;
        if (sign > 0) {
            if (right === null || right === void 0 ? void 0 : right.isOpen)
                return { s: right, side: ('right'), wasOpen: true };
            if (left === null || left === void 0 ? void 0 : left.isOpen)
                return { s: left, side: ('left'), wasOpen: true };
            if (left && !o.drawer.open)
                return { s: left, side: ('left'), wasOpen: false };
        }
        else {
            if (left === null || left === void 0 ? void 0 : left.isOpen)
                return { s: left, side: ('left'), wasOpen: true };
            if (right === null || right === void 0 ? void 0 : right.isOpen)
                return { s: right, side: ('right'), wasOpen: true };
            if (right && !o.drawer.open)
                return { s: right, side: ('right'), wasOpen: false };
        }
        return null;
    };
    const shut = (side, w) => (side === 'left' ? -1 : 1) * w * 1.04;
    const place = (dx) => {
        if (!drag || !drag.s.panel)
            return;
        const { travel, side, wasOpen } = drag;
        const into = side === 'left' ? dx : -dx;
        let h = (wasOpen ? travel : 0) + into;
        if (h > travel) {
            const over = h - travel;
            h = travel + RUBBER * (1 - 1 / (1 + over / (RUBBER * 2.2)));
        }
        if (h < 0)
            h = 0;
        drag.pos = h;
        const x = shut(side, travel / 1.04) * (1 - h / travel);
        drag.s.panel.style.transform = `translateX(${x.toFixed(1)}px)`;
        if (drag.s.dim)
            drag.s.dim.style.opacity = String(Math.min(1, h / travel));
    };
    const begin = (sign) => {
        var _a, _b;
        const p = pick(sign);
        if (!p || !p.s.panel)
            return false;
        if (!p.wasOpen)
            (_b = (_a = p.s).prep) === null || _b === void 0 ? void 0 : _b.call(_a);
        const w = p.s.panel.getBoundingClientRect().width || 1;
        drag = { ...p, travel: w * 1.04, dir: sign, pos: p.wasOpen ? w * 1.04 : 0 };
        p.s.panel.style.transition = 'none';
        if (p.s.dim)
            p.s.dim.style.transition = 'none';
        return true;
    };
    const release = (v) => {
        if (!drag || !drag.s.panel) {
            drag = null;
            return;
        }
        const { s, side, wasOpen, travel, pos } = drag;
        const panel = (s.panel);
        const dim = s.dim;
        drag = null;
        const vin = side === 'left' ? v : -v;
        const fling = Math.abs(v) >= FLICK_V;
        let goOpen = wasOpen;
        if (!wasOpen && ((fling && vin > 0 && pos >= FLICK_D) || pos >= travel * HALF))
            goOpen = true;
        if (wasOpen && ((fling && vin < 0 && travel - pos >= FLICK_D) || pos <= travel * (1 - HALF)))
            goOpen = false;
        const target = goOpen ? travel : 0;
        const dist = Math.abs(target - pos);
        const vt = target >= pos ? vin : -vin;
        const settle = goOpen !== wasOpen;
        let ms = Math.round(settle ? Math.min(250, Math.max(170, 140 + dist * 0.35)) : Math.min(380, Math.max(220, 200 + dist * 0.8)));
        if (vt > 0 && dist > 1)
            ms = Math.max(settle ? 150 : 200, Math.min(ms, Math.round((dist / vt) * 2.2)));
        const slope = dist > 1 ? Math.max(0, Math.min(4, (vt * ms) / dist)) : 0;
        const x1 = 0.22;
        const y1 = Math.min(1.25, x1 * slope);
        const y2 = 1 + Math.min(0.08, 0.025 + Math.max(0, vt) * 0.03);
        const curve = `cubic-bezier(${x1}, ${y1.toFixed(3)}, 0.3, ${y2.toFixed(3)})`;
        panel.style.transition = `transform ${ms}ms ${curve}`;
        if (dim)
            dim.style.transition = `opacity ${ms}ms ease-out`;
        if (goOpen && !wasOpen)
            s.open();
        else if (!goOpen && wasOpen)
            s.close();
        panel.style.transform = '';
        if (dim)
            dim.style.opacity = '';
        const done = () => {
            var _a;
            panel.style.transition = '';
            if (dim)
                dim.style.transition = '';
            if (!goOpen && !wasOpen)
                (_a = s.unprep) === null || _a === void 0 ? void 0 : _a.call(s);
        };
        setTimeout(done, ms + 30);
    };
    app.addEventListener('touchstart', (e) => {
        if (drag)
            release(0);
        if (e.touches.length !== 1) {
            track = false;
            return;
        }
        const p = e.touches[0];
        track = free(e.target);
        moved = false;
        x0 = p.clientX;
        y0 = p.clientY;
        t0 = Date.now();
        trail = [{ x: x0, t: performance.now() }];
    }, { passive: true });
    app.addEventListener('touchmove', (e) => {
        if (!track)
            return;
        if (app.dataset.tabEdit && !drag) {
            track = false;
            return;
        }
        const p = e.touches[0];
        if (!p)
            return;
        const dx = p.clientX - x0, dy = p.clientY - y0;
        moved = true;
        if (!drag) {
            if (Math.abs(dx) < SLOP && Math.abs(dy) < SLOP)
                return;
            if (Math.abs(dx) < 1.2 * Math.abs(dy) || !begin(dx > 0 ? 1 : -1)) {
                track = false;
                return;
            }
        }
        if (e.cancelable)
            e.preventDefault();
        const now = performance.now();
        trail.push({ x: p.clientX, t: now });
        while (trail.length > 2 && now - trail[0].t > 90)
            trail.shift();
        place(dx);
    }, { passive: false });
    const end = (e) => {
        if (!track) {
            if (drag)
                release(0);
            return;
        }
        track = false;
        const p = e.changedTouches[0];
        if (drag) {
            const now = performance.now();
            if (p)
                trail.push({ x: p.clientX, t: now });
            while (trail.length > 2 && now - trail[0].t > 90)
                trail.shift();
            const a = trail[0], b = trail[trail.length - 1];
            const v = b.t - a.t > 4 ? (b.x - a.x) / (b.t - a.t) : 0;
            release(e.type === 'touchcancel' ? 0 : v);
            return;
        }
        if (moved || !p || e.type === 'touchcancel')
            return;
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
    };
    app.addEventListener('touchend', end, { passive: true });
    app.addEventListener('touchcancel', end, { passive: true });
}
