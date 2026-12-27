// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/home/wheel.js
const KEEP = 5, STIFF = 14;
const mod = (k, n) => ((k % n) + n) % n;
export function wheel(strip, o) {
    let n = 0, v = 0, near = 0, goal = 0, speed = 0, raf = 0, last = 0, held = false, rest = 0;
    let pool = [];
    const step = () => { var _a; return (((_a = pool[0]) === null || _a === void 0 ? void 0 : _a.el.offsetWidth) || 1) + 10; };
    const lay = () => {
        if (!n)
            return;
        const c = Math.round(v), w = step(), half = (pool.length - 1) / 2;
        for (let k = c - half; k <= c + half; k++) {
            const s = pool[mod(k, pool.length)];
            if (s.k !== k) {
                s.k = k;
                s.el.replaceChildren(o.card(mod(k, n)));
            }
            const far = k !== c;
            s.el.classList.toggle('is-far', far);
            s.el.setAttribute('aria-hidden', String(far));
            (s.el.firstElementChild).tabIndex = far ? -1 : 0;
            s.el.style.transform = `translate3d(${((k - v) * w).toFixed(2)}px,0,0)`;
        }
        if (c !== near) {
            near = c;
            o.onTurn(mod(c, n));
        }
    };
    const put = (x) => { v = x; lay(); o.onMove(v); };
    const run = (now) => {
        raf = 0;
        if (held || !n)
            return;
        const dt = Math.min(.032, last ? (now - last) / 1000 : .016);
        last = now;
        for (let i = 0; i < 2; i++) {
            speed += (STIFF * STIFF * (goal - v) - 2 * STIFF * speed) * dt / 2;
            v += speed * dt / 2;
        }
        if (Math.abs(goal - v) < .0008 && Math.abs(speed) < .01) {
            speed = 0;
            put(goal);
            return;
        }
        put(v);
        raf = requestAnimationFrame(run);
    };
    const to = (k) => { if (n < 2)
        return; goal = k; last = 0; if (o.reduce) {
        speed = 0;
        put(k);
    }
    else if (!raf)
        raf = requestAnimationFrame(run); };
    const drop = () => { held = false; speed = Math.max(-14, Math.min(14, speed)); to(Math.round(v + Math.max(-4, Math.min(4, speed * .16)))); };
    const grab = (el, wide, ok) => {
        if (el !== strip)
            el.addEventListener('wheel', notch, { passive: false });
        let id = -1, x0 = 0, v0 = 0, px = 0, pt = 0, moved = false;
        el.addEventListener('pointerdown', (e) => { if (n < 2 || id >= 0 || e.button || (ok && !ok(e)))
            return; id = e.pointerId; x0 = px = e.clientX; pt = e.timeStamp; moved = false; });
        addEventListener('pointermove', move, { passive: true });
        addEventListener('pointerup', up);
        addEventListener('pointercancel', up);
        offs.push(() => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); });
        function move(e) {
            if (e.pointerId !== id)
                return;
            if (!moved) {
                if (Math.abs(e.clientX - x0) < 8)
                    return;
                moved = held = true;
                cancelAnimationFrame(raf);
                raf = 0;
                speed = 0;
                x0 = px = e.clientX;
                v0 = v;
                pt = e.timeStamp;
                return;
            }
            const dt = Math.max(1, e.timeStamp - pt) / 1000, s = -(e.clientX - px) / wide() / dt, m = Math.min(1, dt * 30);
            speed += (s - speed) * m;
            px = e.clientX;
            pt = e.timeStamp;
            put(v0 - (e.clientX - x0) / wide());
        }
        function up(e) {
            if (e.pointerId !== id)
                return;
            id = -1;
            if (!moved)
                return;
            if (e.timeStamp - pt > 90)
                speed = 0;
            hush = performance.now();
            drop();
        }
    };
    let hush = -1e4;
    const offs = [];
    grab(strip, step);
    strip.addEventListener('click', (e) => {
        if (performance.now() - hush < 350) {
            e.preventDefault();
            e.stopPropagation();
            return;
        }
        const s = pool.find((p) => p.el.contains((e.target)));
        if (s && s.k !== near)
            to(s.k);
    }, true);
    let sum = 0, turnAt = 0;
    const notch = (e) => {
        if (n < 2 || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY))
            return;
        e.preventDefault();
        if (e.timeStamp - turnAt > 400)
            sum = 0;
        sum += e.deltaMode ? e.deltaY * 40 : e.deltaY;
        if (Math.abs(sum) < 40 || e.timeStamp - turnAt < 160)
            return;
        turnAt = e.timeStamp;
        to(Math.round(goal) + Math.sign(sum));
        sum = 0;
    };
    strip.addEventListener('wheel', notch, { passive: false });
    strip.addEventListener('wheel', (e) => {
        const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
        if (!d || n < 2)
            return;
        e.preventDefault();
        held = true;
        cancelAnimationFrame(raf);
        raf = 0;
        speed = 0;
        put(v + d / step());
        clearTimeout(rest);
        rest = window.setTimeout(drop, 110);
    }, { passive: false });
    strip.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d || n < 2)
            return;
        e.preventDefault();
        const k = Math.round(goal) + d;
        to(k);
        const s = pool[mod(k, pool.length)];
        if (s.k === k)
            (s.el.firstElementChild).focus({ preventScroll: true });
    });
    const wide = new ResizeObserver(() => lay());
    wide.observe(strip);
    return {
        grab,
        go(i) { const k = Math.round(goal); let d = mod(i - k, n); if (d > n / 2)
            d -= n; if (d)
            to(k + d); },
        fill(count, i) {
            cancelAnimationFrame(raf);
            raf = 0;
            held = false;
            speed = 0;
            n = count;
            v = goal = near = i;
            pool = Array.from({ length: n > 1 ? KEEP : n }, () => { const el = document.createElement('div'); el.className = 'hm-slot'; return { el, k: NaN }; });
            strip.replaceChildren(...pool.map((s) => s.el));
            lay();
        },
        end() { cancelAnimationFrame(raf); clearTimeout(rest); wide.disconnect(); offs.forEach((f) => f()); },
    };
}
