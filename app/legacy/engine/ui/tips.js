// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tips.js
import { CONDITIONS } from '../format/dict.js';
import { ruleTips } from '../../texts/ru/rules.js';
import { conditionTexts } from '../../texts/ru/features/conditions.js';
import { el, btn, sayMarked } from './tabs/parts.js';
export function tipOf(key) {
    var _a, _b, _c;
    if (ruleTips[key])
        return ruleTips[key];
    const c = conditionTexts[key];
    const n = (CONDITIONS)[key];
    return c && n ? { n, s: (_a = c.s) !== null && _a !== void 0 ? _a : '', f: (_c = (_b = c.f) !== null && _b !== void 0 ? _b : c.s) !== null && _c !== void 0 ? _c : '' } : undefined;
}
export function tipSheet(ctx, key, back) {
    const t = tipOf(key);
    if (!t)
        return;
    ctx.drawer.show({
        title: t.n, sub: 'правило',
        body: (box) => {
            sayMarked(box, t.f);
            if (back) {
                const b = btn('go go-2', back);
                b.textContent = 'Назад';
                box.append(b);
            }
        },
    });
}
export function tipLink(ctx, key, label, back) {
    var _a;
    const t = tipOf(key);
    const b = btn('tip-link', () => tipSheet(ctx, key, back));
    b.textContent = (_a = label !== null && label !== void 0 ? label : t === null || t === void 0 ? void 0 : t.n) !== null && _a !== void 0 ? _a : key;
    return b;
}
export function tipRow(ctx, box, keys, back) {
    const known = keys.filter((k) => tipOf(k));
    if (!known.length)
        return;
    const row = el('p', 'tip-row');
    row.append(el('span', 'tip-row-l', known.length > 1 ? 'Правила:' : 'Правило:'));
    for (const k of known)
        row.append(' ', tipLink(ctx, k, undefined, back));
    box.append(row);
}
