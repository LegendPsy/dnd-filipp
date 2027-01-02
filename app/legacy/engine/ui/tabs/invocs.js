// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/tabs/invocs.js
import { svg, head, win, row, rows, optSheet, optText } from './own-kit.js';
import { byScreen } from '../wide-mode.js';
const taken = (ctx, ch) => (ctx.sheet.feats || []).filter((f) => f.kind === 'option' && f.ch === ch).map((f) => ctx.rules.options.get(f.id)).filter(Boolean);
export const isLock = (ctx) => !!(taken(ctx, 'invocations').length || taken(ctx, 'pact-boon').length);
export const eyePic = () => svg('ow-ic', '0 0 24 24', '<path d="M2 12c3-5 6.5-7 10-7s7 2 10 7c-3 5-6.5 7-10 7S5 17 2 12z"/><path d="M12 7c1.8 3 1.8 7 0 10-1.8-3-1.8-7 0-10z"/>');
export function invocSheet(ctx) {
    const list = taken(ctx, 'invocations'), [boon] = taken(ctx, 'pact-boon');
    win(ctx, 'Воззвания', `взято ${list.length}`, (box) => {
        if (boon)
            box.append(head('Дар договора'), rows([row(boon.n, 'навсегда', optText(ctx, boon.id).s || '', () => optSheet(ctx, boon, 'дар договора'), 'is-on')]));
        if (!list.length)
            return;
        box.append(head('Ваши воззвания', { count: list.length }), rows(list.map((o) => {
            var _a, _b;
            const mine = !!(((_a = o.acts) === null || _a === void 0 ? void 0 : _a.length) || ((_b = o.spells) === null || _b === void 0 ? void 0 : _b.length));
            return row(o.n, mine ? 'применяете вы' : 'работает само', optText(ctx, o.id).s || '', () => optSheet(ctx, o, mine ? 'применяете вы: плитка на «Бое» и ' + byScreen('в правой шторке', 'на «Умениях»', 'в правой шторке') : 'работает само, лист уже считает'));
        })));
    });
}
