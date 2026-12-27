// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/items2-kit.js
import { both, inn, out, rnd } from '../kit.js';
import { part } from './items2-draw.js';
import { cards, near } from './spells3a-kit.js';
import { fan, thump } from './fighter-kit.js';
import { jolt } from './fighter-draw.js';
export const stay = (t, a, b, c, d) => both(part(t, a, b)) * (1 - both(part(t, c, d)));
export const beside = (w) => { const { me } = w, s = (p) => Math.abs(p.y - me.y) * 4 + Math.abs(p.x - me.x) + Math.abs(p.w - me.w) * .5; return cards(w).sort((a, b) => s(a) - s(b))[0] || me; };
export const around = (w, n) => near(w, w.me, n);
export const edgeX = (w, side = w.me.x > w.view.x ? -1 : 1) => ({ side, x: side < 0 ? w.view.l - 60 * w.k : w.view.l + w.view.w + 60 * w.k });
export const blow = (w, x, y, push, n = 12, c = 'steel', ...skip) => { thump(w, ({ ...w.me, x, y }), push, ...skip); if (n)
    fan(w, x, y, -Math.PI / 2, 2.6, n, 260, c); };
export const puffs = (w, x, y, a, wide, n, v = 130, r = 15, m = 'dust') => { for (let i = n; i--;) {
    const b = a + rnd(-wide, wide), z = rnd(.3, 1) * v;
    w.F.puff(m, x, y, Math.cos(b) * z, Math.sin(b) * z * .8, 4 * w.k, rnd(.6, 1.15) * r * w.k, rnd(.35, .75), { a: .7 });
} };
export const shiver = (t, hz = 9) => Math.sin(t * hz / 160) * .6 + Math.sin(t * hz / 97 + 1) * .4;
export function shade(g, x, y, W, H, h) { if (h <= .01)
    return; for (let i = 0; i < 5; i++) {
    const d = (i - 2) * 3 * h;
    g.fillStyle = `rgba(6, 4, 10, ${.1 * Math.min(1, h * 3)})`;
    g.beginPath();
    g.roundRect(x - W + 14 * h + d, y - H + 24 * h + d, (W - d) * 2, Math.max(2, (H - d) * 2), 12);
    g.fill();
} }
export const shocks = (t, at, tau = 100, q = 30) => at.reduce((s, T) => s + jolt(t, T, tau, q), 0);
export function rim(b, u, m = 0) {
    const W = b.w + m * 2, H = b.h + m * 2, L = (W + H) * 2;
    let s = ((u % 1) + 1) % 1 * L;
    const l = b.l - m, t = b.t - m;
    if (s < W)
        return [l + s, t];
    s -= W;
    if (s < H)
        return [l + W, t + s];
    s -= H;
    if (s < W)
        return [l + W - s, t + H];
    return [l, t + H - (s - W)];
}
export { both, inn, out, part, rnd };
