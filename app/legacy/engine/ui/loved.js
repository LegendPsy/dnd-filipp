// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/loved.js
import { btn } from './tabs/parts.js';
import { lineIcon } from './icons.js';
import { kinId } from '../format/kin.js';
export const LOVED = 'Любимые';
export const lovedOf = (ctx) => { var _a; const l = new Set((((_a = ctx.hero.prefs) === null || _a === void 0 ? void 0 : _a.loved) || []).map(kinId)); return { has: (id) => l.has(kinId(id)) }; };
export function love(ctx, id) {
    const on = !lovedOf(ctx).has(id);
    return ctx.play({ t: 'loved.set', id, on }).no ? !on : on;
}
export function lovePic(on) {
    const s = lineIcon('love', 'love-i');
    s.classList.toggle('is-on', on);
    return s;
}
export function withStar(ctx, tile, c, then) {
    const cell = document.createElement('span');
    cell.className = 'love-w';
    cell.dataset.being = c.id;
    const b = btn('love-b', () => { show(love(ctx, c.id)); then === null || then === void 0 ? void 0 : then(cell); });
    const show = (on) => { b.replaceChildren(lovePic(on)); b.setAttribute('aria-pressed', String(on)); };
    b.setAttribute('aria-label', `${c.n}: любимый облик`);
    show(lovedOf(ctx).has(c.id));
    cell.append(tile, b);
    return cell;
}
