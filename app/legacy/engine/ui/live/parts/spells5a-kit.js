// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells5a-kit.js
import { part, mix, press, rnd, clamp } from '../kit.js';
import { shot } from '../shot.js';
import { pourNow } from '../glass.js';
import { foe } from '../holds/first.js';
import { card } from '../ways.js';
export const LEAF = [[.3, '#d2f59a'], [.7, '#7fbf52'], [1, '#3f7a34']];
export const PSY = [[.3, '#fff2ff'], [.7, '#e08af0'], [1, '#6a2f9a']];
export const cards = (w) => w.list.filter((p) => p.el !== w.me.el && card(p));
const css = ({ x = 0, y = 0, r = 0, sx = 1, sy = 1 }) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
export const go = (w, p, T0, T1, f, n = 36) => w.S.move(p.el, [...Array.from({ length: n }, (_, i) => ({ transform: css(f(mix(T0, T1, i / n))) })), { transform: 'none' }], { delay: T0, duration: T1 - T0, easing: 'linear' });
export const on = (g, p, { x = 0, y = 0, r = 0, sx = 1, sy = 1 }, f) => { g.save(); g.translate(p.x + x, p.y + y); g.rotate(r * Math.PI / 180); g.scale(sx, sy); f(); g.restore(); };
export const hump = (t, a, b) => Math.sin(part(t, a, b) * Math.PI);
export const roomy = (w, need, far) => { const d = (p) => Math.abs(Math.hypot(p.x - w.me.x, p.y - w.me.y) - far); return cards(w).filter((p) => p.t - w.view.t > need).sort((a, b) => d(a) - d(b))[0] || foe(w, far); };
export const next = (w, p) => cards(w).filter((n) => n.el !== p.el).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] || w.me;
export const dust = (w, x, y, b, n) => { for (let i = 0; i < n; i++) {
    const s = i % 2 ? 1 : -1;
    w.F.puff('dust', x + s * b * rnd(.2, 1), y, s * rnd(40, 200), rnd(-50, 0), 5 * w.k, rnd(11, 20) * w.k, rnd(.25, .5), { a: .8 });
} };
export const above = ({ view: v }, x, y, m = 60) => { const d = Math.min(y - v.t, (x - v.l) * 1.6 + 60) + m; return [x - d * .55, y - d]; };
export const around = (p, q, d = 0) => { const { w, h } = p; let s = (((q % 1) + 1) % 1) * 2 * (w + h); if (s < w)
    return [p.l + s, p.t - d, 0, -1]; s -= w; if (s < h)
    return [p.l + w + d, p.t + s, 1, 0]; s -= h; if (s < w)
    return [p.l + w - s, p.t + h + d, 0, 1]; s -= w; return [p.l - d, p.t + h - s, -1, 0]; };
export const beats = (at, f) => { let n = 0; return (t) => { while (n < at.length && t >= at[n])
    f(n++); }; };
export const fit = ({ view: v }, x, y, half, up) => [clamp(x, v.l + Math.min(half, v.w / 2) + 4, v.l + v.w - Math.min(half, v.w / 2) - 4), clamp(y, v.t + up + 6, v.t + v.h - 6)];
export function twin(w, p) {
    let pic;
    let show = () => { }, away = false;
    return {
        get pic() { return pic; },
        get away() { return away; },
        take() { var _a; pourNow(p.el); pic = (_a = shot(p.el)) === null || _a === void 0 ? void 0 : _a.canvas; if (pic) {
            show = w.S.hide(p.el);
            away = true;
        } return pic; },
        put(k = .5) { if (!away)
            return; away = false; show(); if (k)
            press(w.S, p.el, k); },
        draw(g, q, a = 1) { if (pic && a > 0)
            on(g, p, q, () => { g.globalAlpha *= a; g.drawImage((pic), -p.w / 2, -p.h / 2, p.w, p.h); }); },
        bend(g, q, f, N = 22) { const c = pic; if (c)
            on(g, p, q, () => { for (let i = 0; i < N; i++) {
                const [x, s] = f((i + .5) / N), H = c.height / N, h = p.h / N;
                g.drawImage(c, 0, i * H, c.width, H, x - p.w / 2 * s, -p.h / 2 + i * h, p.w * s, h + .7);
            } }); },
    };
}
