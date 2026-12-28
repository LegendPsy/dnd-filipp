// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells6a-kit.js
import { both, clamp, part, rnd } from '../kit.js';
import { put } from '../lens.js';
import { cards } from './spells3a-kit.js';
export const TAU = Math.PI * 2;
export const hold = (t, a, b, c, d) => both(part(t, a, b)) * (1 - both(part(t, c, d)));
export const ring = (u, tau = 130, per = 46) => (u < 0 ? 0 : Math.exp(-u / tau) * Math.cos(u / per));
export const once = () => { const was = new Set(); return (k, ok, f) => { if (ok && !was.has(k)) {
    was.add(k);
    f();
} }; };
export const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const PICS = new Map();
export function bake(key, src, w, h, args) {
    const q = Math.min(2, devicePixelRatio || 1), k = `${key}|${Math.round(w)}|${Math.round(h)}|${q}|${Object.values(args).join()}`, had = PICS.get(k);
    if (had)
        return had;
    const c = document.createElement('canvas');
    c.width = Math.ceil(w * q);
    c.height = Math.ceil(h * q);
    const g = (c.getContext('2d'));
    g.scale(q, q);
    if (!put(g, src, 0, 0, w, h, q, { K: 0, S: 1, TILT: 0, ...args }))
        return null;
    if (PICS.size > 60)
        PICS.clear();
    PICS.set(k, c);
    return c;
}
export const lay = (g, c, w, h, a = 1) => { if (!c || a <= .01)
    return; const was = g.globalAlpha; g.globalAlpha = was * a; g.drawImage(c, -w / 2, -h / 2, w, h); g.globalAlpha = was; };
export const at = (g, x, y, a, sx, sy, f) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(sx, sy); f(); g.restore(); };
export const plot = ({ view: v }, p, l, u, r, d) => { const x = Math.max(v.l, p.l - l), y = Math.max(v.t, p.t - u); return [x, y, Math.min(v.l + v.w, p.l + p.w + r) - x, Math.min(v.t + v.h, p.t + p.h + d) - y]; };
export const boxIn = (p, x, y, q = {}) => { var _a, _b; return [p.x + (q.x || 0) - x, p.y + (q.y || 0) - y, p.w / 2 * ((_a = q.sx) !== null && _a !== void 0 ? _a : 1), p.h / 2 * ((_b = q.sy) !== null && _b !== void 0 ? _b : 1)]; };
export const crowd = (w, n, far = 1e4) => cards(w).map((p) => ({ p, d: Math.hypot(p.x - w.me.x, p.y - w.me.y) })).filter((x) => x.d < far * w.k).sort((a, b) => a.d - b.d).slice(0, n).map((x) => x.p);
export const spray = (F, x, y, a, wide, n, v, c, o) => { for (let i = Math.round(n); i--;) {
    const b = a + rnd(-wide, wide), k = rnd(.2, 1) * v;
    F.spark(x, y, Math.cos(b) * k, Math.sin(b) * k, c, { life: rnd(.25, .6), ...o });
} };
export const smoke = (F, m, x, y, a, wide, n, v, r, o) => { for (let i = Math.round(n); i--;) {
    const b = a + rnd(-wide, wide), k = rnd(.25, 1) * v;
    F.puff(m, x, y, Math.cos(b) * k, Math.sin(b) * k, r * .35, r * rnd(.7, 1.2), rnd(.4, .8), { a: .8, ...o });
} };
export const chips = (F, x, y, n, v, c, r, o) => { for (let i = n; i--;) {
    const a = rnd(0, TAU), z = rnd(.25, 1) * v;
    F.shard(x, y, Math.cos(a) * z, Math.sin(a) * z * .7, rnd(.4, 1) * r, c, { vz: rnd(90, 300), life: rnd(.5, .9), ...o });
} };
export const inside = ({ view: v }, x, y, W, H) => [W > v.w - 8 ? v.x : clamp(x, v.l + W / 2 + 4, v.l + v.w - W / 2 - 4), H > v.h - 8 ? v.y : clamp(y, v.t + H / 2 + 4, v.t + v.h - H / 2 - 4)];
