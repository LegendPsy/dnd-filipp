// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/mates-kit.js
import { stage, clamp, mix } from './kit.js';
export const ROWS = '.party-tab .party-m[data-seat]';
export const mateRow = (app, seat) => app.querySelector(`.party-tab .party-m[data-seat="${seat}"]`);
export function pushed(S, f) {
    const list = () => ([...S.app.querySelectorAll(`${ROWS}, .party-tab .party-see, .party-tab .party-sec`)]);
    const key = (n) => n.dataset.seat || n;
    const was = new Map(list().map((n) => [key(n), n.getBoundingClientRect().top]));
    f();
    const moved = [];
    for (const n of list()) {
        const t0 = was.get(key(n));
        if (t0 === undefined || moved.some((m) => m.contains(n)))
            continue;
        const d = t0 - n.getBoundingClientRect().top;
        if (Math.abs(d) < 1)
            continue;
        moved.push(n);
        S.move(n, [{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3, 1.35, .5, 1)' });
    }
}
export function land(S, seat, name) {
    var _a;
    const tag = [...(((_a = mateRow(S.app, seat)) === null || _a === void 0 ? void 0 : _a.querySelectorAll('.party-tag')) || [])].find((x) => { var _a; return (_a = x.textContent) === null || _a === void 0 ? void 0 : _a.startsWith(name); });
    S.move(tag, [{ transform: 'translateY(-26px) scale(1.12)', opacity: 0 }, { transform: 'translateY(-20px) scale(1.12)', opacity: 1, offset: .25, easing: 'cubic-bezier(.5, 0, .9, .5)' },
        { transform: 'none', offset: .62 }, { transform: 'scale(1.06, .86)', offset: .74 }, { transform: 'none' }], { duration: 420 });
}
export const knock = (S, n, k) => S.move(n, [{ transform: 'none' }, { transform: `translate(${-9 * k}px, ${3 * k}px) rotate(${-.7 * k}deg)`, offset: .16 },
    { transform: `translate(${4 * k}px, ${-1.5 * k}px) rotate(${.25 * k}deg)`, offset: .46 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
export function shake(S, seat, c, k) {
    for (const n of (S.app.querySelectorAll(ROWS))) {
        if (n.dataset.seat === seat)
            continue;
        const p = S.at(n), dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy) || 1, f = k * Math.exp(-d / 150);
        S.move(n, [{ transform: 'none' }, { transform: `translate(${dx / d * f}px, ${dy / d * f}px)`, offset: .25 }, { transform: 'none' }], { duration: 280, delay: d / 6 });
    }
}
export function glass(r) {
    const n = r.querySelector('.party-hp-f'), css = n ? getComputedStyle(n) : null;
    const all = [...`${css === null || css === void 0 ? void 0 : css.backgroundImage} ${css === null || css === void 0 ? void 0 : css.backgroundColor}`.matchAll(/rgba?\(([^)]+)\)/g)].map((m) => m[1].split(',').map(Number)).filter((c) => { var _a; return ((_a = c[3]) !== null && _a !== void 0 ? _a : 1) === 1; });
    return all.length ? [all[all.length > 1 ? all.length - 2 : 0], all[all.length - 1]] : [[212, 92, 80], [236, 146, 98]];
}
export function bar(S, seat, a, b) {
    const r = mateRow(S.app, seat), box = r === null || r === void 0 ? void 0 : r.querySelector('.party-hp'), f = (r === null || r === void 0 ? void 0 : r.querySelector('.party-hp-f')), n = r === null || r === void 0 ? void 0 : r.querySelector('.party-hp-v b');
    if (!r || !box || !f || !n)
        return null;
    f.style.transition = 'none';
    const pct = (v) => 100 * clamp(v[0] / Math.max(1, v[1]));
    const put = (q) => {
        f.style.width = `${mix(pct(a), pct(b), q)}%`;
        n.textContent = `${Math.round(mix(a[0], b[0], q))}`;
    };
    return { r, put, p: S.at(box), x0: pct(a) / 100, x1: pct(b) / 100, end: () => { put(1); f.style.transition = ''; } };
}
