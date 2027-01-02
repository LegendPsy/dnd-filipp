// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/foot.js
import { CONDITIONS } from '../format/dict.js';
import { lineIcon } from './icons.js';
import { footBtn, infoEl } from './buttons.js';
import { btn, el } from './tabs/parts.js';
import { condSheet } from './tabs/character.js';
import { inspStar } from './insp.js';
import { moonSign } from './moon-sign.js';
import { nowSheet } from './now.js';
import { restSheet } from './rest.js';
import { pickState } from './repick.js';
import { stocksSheet } from './tabs/character2.js';
import { othersSheet } from './tabs/fight.js';
export const soft = (s) => s.replace(/^(Бессозна|Парализо|Ошелом|Недееспо|Окаме|Ослеп|Очаро|Отрав|Схва|Неви|Опу|Испу)(?=[а-яё]{4})/, '$1\u00AD');
export function statesBtn(on, tap) {
    const b = footBtn('foot-cond', lineIcon('cond'), 'Состояния', tap, on.length ? soft(on[0]) + (on.length > 1 ? `\u2009+${on.length - 1}` : '') : '');
    if (on.length)
        b.setAttribute('aria-label', `Состояния: ${on.join(', ')}`);
    return b;
}
export function condBtn(ctx) {
    var _a;
    const on = [...(((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.cond) || []).map((c) => CONDITIONS[c.id]), ctx.sheet.exh ? `Истощение ${ctx.sheet.exh}` : ''].filter(Boolean);
    return statesBtn(on, () => condSheet(ctx));
}
export function onMeBtn(ctx, done = () => { }) {
    return footBtn('foot-onme', lineIcon('act-on-me'), 'Де/бафф', () => othersSheet(ctx, done));
}
export function stocksBtn(ctx) {
    var _a;
    const b = footBtn('foot-stocks', lineIcon('stocks'), 'Запасы', () => stocksSheet(ctx));
    if ((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.surge) {
        b.append(infoEl({ must: true, in: true }));
        b.setAttribute('aria-label', 'Запасы: волна дикой магии ждёт броска');
    }
    return b;
}
export function restMoon(ctx) {
    const picks = pickState(ctx), open = picks === 'none' ? 'есть несделанный выбор' : picks === 'open' ? 'есть что сделать после отдыха' : '';
    const b = btn('rest-moon', () => { var _a; restSheet(ctx); if (picks === 'open') {
        (_a = b.querySelector('.i-b')) === null || _a === void 0 ? void 0 : _a.remove();
        b.setAttribute('aria-label', 'Отдых');
    } });
    b.setAttribute('aria-label', 'Отдых' + (open ? `: ${open}` : ''));
    b.append(moonSign());
    if (open)
        b.append(infoEl({ must: true, in: true }));
    return b;
}
export { footBtn };
export function footRow(...list) {
    const row = el('div', 'foot-row');
    row.append(...(list.filter(Boolean)));
    return row;
}
export function heroRow(ctx) {
    const row = footRow(inspStar(ctx), onMeBtn(ctx, () => nowSheet(ctx)), condBtn(ctx), stocksBtn(ctx), restMoon(ctx));
    row.classList.add('is-hero');
    return row;
}
