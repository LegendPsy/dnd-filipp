// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/artificer-kit.js
import { inn, mix, out, part, rnd } from '../kit.js';
import { fan, thump } from './fighter-kit.js';
import { calm } from './calm.js';
export const stand = (w, H, p = w.me) => Math.max(p.t + 5, w.view.t + H + 8);
export function rise(g, w, x, y, H, up, f) { if (up <= 0)
    return; g.save(); g.beginPath(); g.rect(0, 0, w.S.w, y + 1); g.clip(); g.translate(x, y + (1 - up) * H); f(); g.restore(); }
export const inout = (t, a, b, c, d) => out(part(t, a, b), 2.4) * (1 - inn(part(t, c, d), 1.8));
export const ratchet = (t, a, b, n) => { const q = part(t, a, b) * n, i = Math.floor(q); return Math.min(1, (i + out(Math.min(1, (q - i) * 2.2), 3)) / n); };
export const once = () => { const done = new Set(); return (id, now, f) => { if (now && !done.has(id)) {
    done.add(id);
    f();
} }; };
export const click = (w, x, y, n = 8, push = 3, ...skip) => { fan(w, x, y, -Math.PI / 2, 2.4, n, 230, 'steel'); if (push)
    thump(w, w.me, push, ...skip); };
export const steam = (w, x, y, a, n, v = 120, r = 16) => { for (let i = n; i--;) {
    const b = a + rnd(-.32, .32), z = rnd(.4, 1) * v;
    w.F.puff('fog', x, y, Math.cos(b) * z, Math.sin(b) * z, 4 * w.k, rnd(.6, 1) * r * w.k, rnd(.3, .62), { a: .6 });
} };
export const buzz = (t, T, tau) => (t < T ? 0 : Math.sin(t * 1.9) * Math.exp(-(t - T) / tau));
export const stood = (w) => { var _a; const l = (_a = w.opts) === null || _a === void 0 ? void 0 : _a.saves; return Array.isArray(l) && l.length > 0 && l.every((x) => x.ok); };
export const slow = (make, ms, k, at = 0, stop = 0) => calm(make, ms, k, stop ? [[at, at + 60, k + stop / 60]] : []);
export { mix };
