// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells5b-kit.js
import { clamp, part } from '../kit.js';
import { cards } from './spells3b-kit.js';
export const span = (t, [a, b]) => part(t, a, b);
export function suck(w, g, x, y, o, f) {
    const [X, Y, q] = w.pull(x, y, o);
    if (q >= 1)
        return;
    g.save();
    g.translate(X, Y);
    if (q)
        g.scale(1 - .86 * q, 1 - .86 * q);
    f(q);
    g.restore();
}
export function seat(w, want, side) {
    const { me, view: v } = w, h = Math.min(want, v.h * .5, v.w / (side * 2 + .1)), y = Math.min(v.t + v.h - 6, Math.max(me.t + Math.min(14, me.h * .2), v.t + h + 10));
    return { h, y, x: clamp(me.x, v.l + h * side + 4, v.l + v.w - h * side - 4) };
}
function trace(g, p, { x = 0, y = 0, r = 0, sx = 1, sy = 1 }) {
    g.save();
    g.translate(p.x + x, p.y + y);
    g.rotate(r * Math.PI / 180);
    g.scale(sx, sy);
    g.beginPath();
    g.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 10);
    g.restore();
    g.fill();
}
export function flood(w, pose, f) {
    const { lo, view: v, list } = w;
    lo.save();
    lo.beginPath();
    lo.rect(v.l, v.t, v.w, v.h);
    lo.clip();
    f(lo);
    lo.globalCompositeOperation = 'destination-out';
    lo.globalAlpha = 1;
    lo.fillStyle = '#000';
    for (const p of list) {
        trace(lo, p, pose(p));
        if (p.t < v.t + 40 && p.w > 90) {
            lo.beginPath();
            lo.roundRect(p.l, v.t - 12, p.w, p.t - v.t + 30, 10);
            lo.fill();
        }
    }
    lo.restore();
}
export const gloom = (w, a, rgb = '8, 9, 24') => { if (a <= .003)
    return; w.lo.fillStyle = `rgba(${rgb}, ${a})`; w.lo.fillRect(w.view.l, w.view.t, w.view.w, w.view.h); };
export const close = (w, c, n) => cards(w).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y)).slice(0, n);
export const reach = ({ view: v }, c) => Math.hypot(Math.max(c.x - v.l, v.l + v.w - c.x), Math.max(c.y - v.t, v.t + v.h - c.y));
