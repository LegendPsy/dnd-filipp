// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/foot.js
import { CONDITIONS } from '../format/dict.js';
import { lineIcon } from './icons.js';
import { tabIcon } from './magic-tabs.js';
import { el, btn } from './tabs/parts.js';
import { condSheet } from './tabs/character.js';
import { othersSheet } from './tabs/fight.js';
export function footBtn(cls, icon, name, tap, on = '') {
    const b = btn(`foot-b ${cls}`, tap);
    icon.classList.add('foot-ic');
    const t = el('span', 'foot-t');
    t.append(el('span', 'foot-n', name));
    if (on) {
        b.classList.add('has-on');
        t.append(el('span', 'foot-on', on));
    }
    b.append(icon, t, el('span', 'foot-more', '›'));
    return b;
}
const soft = (s) => s.replace(/^(Бессозна|Парализо|Ошелом|Недееспо|Окаме|Ослеп|Очаро|Отрав|Схва|Неви|Опу|Испу)(?=[а-яё]{4})/, '$1\u00AD');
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
    return footBtn('foot-onme', lineIcon('act-on-me'), 'На меня наложили…', () => othersSheet(ctx, done));
}
export function allBtn(ctx) {
    return ctx.openMagic ? footBtn('foot-all', tabIcon('book'), 'Все умения', () => ctx.openMagic()) : null;
}
export function footRow(...list) {
    const row = el('div', 'foot-row');
    row.append(...(list.filter(Boolean)));
    return row;
}
