// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/prep.js
import { prepPlan } from '../create/prep.js';
import { el, btn, say } from './tabs/parts.js';
import { optionList } from './grow.js';
export function restLongFlow(ctx, done) {
    const plan = prepPlan(ctx.hero, ctx.rules);
    if (!plan.length)
        return done(ctx.play({ t: 'rest.long' }));
    const pick = Object.fromEntries(plan.map((p) => [p.cls, [...p.have]]));
    ctx.drawer.show({
        title: 'Подготовка заклинаний', sub: 'после долгого отдыха',
        body: (box) => {
            say(box, 'Утром можно заново выбрать, какие заклинания готовы на день. Отмеченные сейчас — те, что были вчера.');
            for (const p of plan) {
                const part = el('section', 'pr-cls');
                part.dataset.cls = p.cls;
                const head = el('h3', 'gr-h');
                const count = () => `${p.n}: подготовлено ${pick[p.cls].length} из ${p.max}`;
                head.textContent = count();
                part.append(head);
                if (p.always.length)
                    part.append(el('p', 'pr-always', `Всегда готовы, в счёт не идут: ${p.always.map((s) => s.n).join(', ')}.`));
                if (!p.options.length) {
                    part.append(el('p', 'pr-always', p.book ? 'В книге пока нет заклинаний, которые можно подготовить: перепишите новые в «Книге заклинаний».' : 'Готовить пока нечего.'));
                }
                else {
                    part.append(optionList(p.options.map((o) => ({ ...o, ok: true })), pick[p.cls], (id) => {
                        const list = pick[p.cls];
                        if (list.includes(id))
                            pick[p.cls] = list.filter((x) => x !== id);
                        else if (list.length < p.max)
                            pick[p.cls] = [...list, id];
                        head.textContent = count();
                        return pick[p.cls];
                    }));
                }
                box.append(part);
            }
            const go = btn('go', () => done(ctx.play({ t: 'rest.long', prep: pick })));
            go.textContent = 'Отдохнуть с этими заклинаниями';
            box.append(go);
        },
    });
}
