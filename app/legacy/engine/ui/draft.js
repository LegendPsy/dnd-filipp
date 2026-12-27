// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/draft.js
import { el } from './tabs/parts.js';
import { linkBtn } from './kit.js';
export function keepDraft(ctx, key, form, was, read, write) {
    var _a;
    const all = ((_a = ctx.ui).drafts || (_a.drafts = {}));
    const same = (a, b) => Object.keys(b).every((k) => (a[k] || '').trim() === (b[k] || '').trim());
    const drop = () => { delete all[key]; };
    const keep = () => { const d = read(); if (same(d, was))
        drop();
    else
        all[key] = d; };
    write(all[key] || was);
    if (all[key]) {
        const line = el('p', 'rl-draft');
        const anew = linkBtn('Начать заново', () => { drop(); write(was); line.remove(); }, 'rl-anew');
        line.append(el('span', '', 'Здесь то, что вы не сохранили в прошлый раз.'), anew);
        form.prepend(line);
    }
    form.addEventListener('input', keep);
    return { drop, keep };
}
