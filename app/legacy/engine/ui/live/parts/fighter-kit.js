// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/fighter-kit.js
import { part, press, rnd, shove } from '../kit.js';
import { pourNow } from '../glass.js';
import { rest } from './spells3a-kit.js';
import { lay, twin } from './fighter-draw.js';
export const over = (t, [a, b]) => part(t, a, b);
export const hop01 = (t, [a, b]) => Math.sin(part(t, a, b) * Math.PI);
export function lift(w, p) {
    let s = null;
    let show = () => { }, off = true;
    return { p, up() { if (!off)
            return; pourNow(p.el); s = twin(p.el); if (s) {
            show = w.S.hide(p.el);
            off = false;
        } }, get img() { return s; }, draw(q, a = 1, g = w.hi) { if (s && !off)
            lay(g, s.own, p, q, a); }, down(k = .4) { if (off)
            return; off = true; show(); if (k)
            press(w.S, p.el, k); }, get off() { return off; } };
}
export const fan = (w, x, y, a, wide, n, v, c = 'steel') => { for (let i = n; i--;) {
    const b = a + rnd(-wide, wide), s = rnd(.2, 1) * v;
    w.F.spark(x, y, Math.cos(b) * s, Math.sin(b) * s, i % 4 ? c : 'gold', { life: rnd(.18, .5) });
} };
export const thump = (w, p, push, ...skip) => shove(w.S, p, { push, far: 120, list: rest(w, p, ...skip) });
