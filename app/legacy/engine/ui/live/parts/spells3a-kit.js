// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells3a-kit.js
import { mix, part, rnd } from '../kit.js';
import { foe } from '../holds/first.js';
import { card } from '../ways.js';
export const cards = (w) => w.list.filter((p) => p.el !== w.me.el && card(p));
export const rest = (w, ...skip) => cards(w).filter((p) => !skip.some((s) => s.el === p.el)).map((p) => p.el);
export const near = (w, c, n) => cards(w).filter((p) => p.el !== c.el).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y)).slice(0, n);
export const css = ({ x = 0, y = 0, r = 0, sx = 1, sy = 1 }) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
export const go = (w, p, T0, T1, f, n = 36) => w.S.move(p.el, [...Array.from({ length: n }, (_, i) => ({ transform: css(f(mix(T0, T1, i / n))) })), { transform: 'none' }], { delay: T0, duration: T1 - T0, easing: 'linear' });
export const tone = (w, p, T0, T1, f, a = .15, b = .8) => w.S.move(p.el, [{ filter: 'none' }, { filter: f, offset: a }, { filter: f, offset: b }, { filter: 'none' }], { delay: T0, duration: T1 - T0, easing: 'linear' });
export const on = (g, p, { x = 0, y = 0, r = 0, sx = 1, sy = 1 }, f) => { g.save(); g.translate(p.x + x, p.y + y); g.rotate(r * Math.PI / 180); g.scale(sx, sy); f(); g.restore(); };
export const hump = (t, a, b) => Math.sin(part(t, a, b) * Math.PI);
export const roomy = (w, need, far) => { const d = (p) => Math.abs(Math.hypot(p.x - w.me.x, p.y - w.me.y) - far); return cards(w).filter((p) => p.t - w.view.t > need).sort((a, b) => d(a) - d(b))[0] || foe(w, far); };
export const dust = (w, x, y, b, n) => { for (let i = 0; i < n; i++) {
    const s = i % 2 ? 1 : -1;
    w.F.puff('dust', x + s * b * rnd(.2, 1), y, s * rnd(40, 200), rnd(-50, 0), 5 * w.k, rnd(11, 20) * w.k, rnd(.25, .5), { a: .8 });
} };
export const pad = (W, H, s) => { const c = document.createElement('canvas'); c.width = Math.ceil(W * s); c.height = Math.ceil(H * s); const g = (c.getContext('2d')); return { c, g, s }; };
