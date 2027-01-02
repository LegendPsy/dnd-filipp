// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tips.js
import { CONDITIONS } from '../format/dict.js';
import { textsOf } from './texts.js';
import { el, btn, sayMarked } from './tabs/parts.js';
import { tableFoot } from './table.js';
export function tipOf(ctx, key) {
    var _a, _b, _c;
    const W = textsOf(ctx === null || ctx === void 0 ? void 0 : ctx.rules), r = W.rule(key);
    if (r)
        return r;
    const c = W.cond(key);
    const n = (CONDITIONS)[key];
    return c && n ? { n, s: (_a = c.s) !== null && _a !== void 0 ? _a : '', f: (_c = (_b = c.f) !== null && _b !== void 0 ? _b : c.s) !== null && _c !== void 0 ? _c : '' } : undefined;
}
export function tipSheet(ctx, key) {
    const t = tipOf(ctx, key);
    if (!t)
        return;
    ctx.drawer.push({
        title: t.n, sub: 'правило', read: true,
        body: (box) => {
            const text = el('div'), say = () => { var _a; text.replaceChildren(); sayMarked(text, ((_a = tipOf(ctx, key)) === null || _a === void 0 ? void 0 : _a.f) || ''); };
            const foot = tableFoot(ctx, `rule:${key}`, false, say) || tableFoot(ctx, `cond:${key}`, false, say);
            if (!foot) {
                sayMarked(box, t.f);
                return;
            }
            say();
            box.append(text, foot);
        },
    });
}
export function tipLink(ctx, key, label) {
    var _a;
    const t = tipOf(ctx, key);
    const b = btn('tip-link', () => tipSheet(ctx, key));
    b.textContent = (_a = label !== null && label !== void 0 ? label : t === null || t === void 0 ? void 0 : t.n) !== null && _a !== void 0 ? _a : key;
    return b;
}
export function tipRow(ctx, box, keys) {
    const known = keys.filter((k) => tipOf(ctx, k));
    if (!known.length)
        return;
    const row = el('p', 'tip-row');
    row.append(el('span', 'tip-row-l', known.length > 1 ? 'Правила:' : 'Правило:'));
    for (const k of known)
        row.append(' ', tipLink(ctx, k));
    box.append(row);
}
