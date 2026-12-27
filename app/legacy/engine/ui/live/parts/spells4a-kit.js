// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells4a-kit.js
import { foe } from '../holds/first.js';
import { card } from '../ways.js';
import { at, ink } from './druid-draw.js';
export function prey(w, far, up, low = 0) {
    const { view: v } = w, ok = w.list.filter((p) => p.el !== w.me.el && card(p) && p.t - v.t > up && v.t + v.h - p.t - p.h > low);
    return ok.length ? foe({ ...w, list: ok }, far) : foe(w, far);
}
export const on = (g, p, b, f) => { var _a, _b, _c; return at(g, p.x + b.x, p.y + b.y, (b.r || 0) * Math.PI / 180, (_a = b.sx) !== null && _a !== void 0 ? _a : 1, (_c = (_b = b.sy) !== null && _b !== void 0 ? _b : b.sx) !== null && _c !== void 0 ? _c : 1, f); };
export const BANE = {
    fire: { c: ['#ffd98a', '#e2662a', '#8c2414', '#3a0f0a'], spark: 'fire', puff: 'fire' }, cold: { c: ['#ffffff', '#a9dcf6', '#4c8ec4', '#16334e'], spark: 'ice', puff: 'cold' }, elec: { c: ['#fffbd0', '#8fb4ff', '#4650c8', '#171a4e'], spark: 'elec', puff: 'elec' },
    acid: { c: ['#f2ff9c', '#9ccb3a', '#4c7a1c', '#1c300a'], spark: 'acid', puff: 'acid' }, snd: { c: ['#ffffff', '#cdb6f2', '#7a62b4', '#2a1f48'], spark: 'snd', puff: 'snd' },
};
export function flake(g, r, c) { g.beginPath(); g.moveTo(-r * .8, -r * .75); g.quadraticCurveTo(0, -r * 1.1, r * .8, -r * .75); g.bezierCurveTo(r * .95, r * .2, r * .4, r * .8, 0, r * 1.15); g.bezierCurveTo(-r * .4, r * .8, -r * .95, r * .2, -r * .8, -r * .75); g.closePath(); const l = g.createLinearGradient(-r * .5, -r, r * .5, r); l.addColorStop(0, c[0]); l.addColorStop(.45, c[1]); l.addColorStop(1, c[2]); ink(g, l, 1.3, c[3]); g.beginPath(); g.moveTo(0, -r * .8); g.lineTo(0, r * .8); g.strokeStyle = c[2]; g.lineWidth = 1; g.stroke(); }
export const tabOf = (w) => { const n = (w.S.app.querySelector('.tab[data-tab="summon"]')); return n && n.getClientRects().length ? { n, p: w.S.at(n) } : null; };
export const exit = (w) => { var _a; const p = (_a = tabOf(w)) === null || _a === void 0 ? void 0 : _a.p; return p ? [p.x, p.t + p.h * .5] : [w.c.x, w.c.y]; };
