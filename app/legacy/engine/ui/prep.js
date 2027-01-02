// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/prep.js
import { prepPlan } from '../create/prep.js';
import { el, say } from './tabs/parts.js';
import { deedBtn } from './kit.js';
import { optionPicker } from './picks.js';
import { modeShow, modeSwitch } from './modes.js';
export function prepSheet(ctx, { rest = false, cls, done, gone }) {
    const plan = prepPlan(ctx.hero, ctx.rules), many = plan.length > 1;
    const pick = Object.fromEntries(plan.map((p) => [p.cls, [...p.have]]));
    const count = (p) => `${pick[p.cls].length} из ${p.max}`;
    const under = () => (many ? 'Что готово на день. Отмечены прежние.' : plan.map((p) => `${p.n}: ${count(p)}`).join(''));
    ctx.drawer.show({
        title: 'Подготовка заклинаний', sub: under(), gone,
        body: (box) => {
            var _a;
            let was;
            const tell = (more) => {
                var _a;
                const sub = (_a = box.closest('.drawer')) === null || _a === void 0 ? void 0 : _a.querySelector('.drawer-sub');
                if (!sub || (many && !more && !was))
                    return;
                if (many)
                    was || (was = [...sub.childNodes]);
                if (many && !more && was)
                    sub.replaceChildren(...was);
                else
                    sub.textContent = more || under();
            };
            if (!many)
                say(box, `Выберите, какие заклинания готовы на день. ${((_a = plan[0]) === null || _a === void 0 ? void 0 : _a.have.length) ? 'Отмечены прежние.' : 'Сменить их можно после долгого отдыха.'}`);
            let now = plan.find((p) => p.cls === cls) || plan[0];
            const pages = new Map();
            const next = () => plan.find((p) => !pages.has(p.cls) && pick[p.cls].length < Math.min(p.max, p.options.length));
            const go = deedBtn('', () => {
                const p = next();
                if (p)
                    open(p);
                else
                    done(ctx.play({ t: rest ? 'rest.long' : 'prep.set', prep: pick }));
            });
            const who = many ? modeSwitch(plan.map((p) => ({ v: p.cls, n: p.n, by: count(p) })), now.cls, (v) => open(plan.find((p) => p.cls === v) || now), { label: 'Чьи заклинания', hide: true, key: 'prep' }) : null;
            const sum = () => {
                var _a;
                for (const p of plan) {
                    const by = who === null || who === void 0 ? void 0 : who.querySelector(`[data-mode="${p.cls}"] .mode-sw-by`);
                    if (by)
                        by.textContent = count(p);
                }
                go.textContent = next() ? `Дальше: ${(_a = next()) === null || _a === void 0 ? void 0 : _a.n}` : rest ? 'Отдохнуть с этими заклинаниями' : 'Готово';
            };
            const page = (p) => {
                const part = el('section', 'pr-cls');
                part.dataset.cls = p.cls;
                if (p.always.length)
                    part.append(el('p', 'pr-always', `Всегда готовы, в счёт не идут: ${p.always.map((s) => s.n).join(', ')}.`));
                if (!p.options.length) {
                    part.append(el('p', 'pr-always', p.book ? 'В книге пока нет заклинаний, которые можно подготовить: перепишите новые в «Книге заклинаний».' : 'Готовить пока нечего.'));
                    return part;
                }
                part.append(optionPicker(ctx, `prep.${p.cls}`, [...p.options, ...p.outside.map((o) => ({ ...o, out: true }))].map((o) => ({ ...o, ok: true })), pick[p.cls], (id) => {
                    const list = pick[p.cls];
                    const full = !list.includes(id) && list.length >= p.max;
                    if (list.includes(id))
                        pick[p.cls] = list.filter((x) => x !== id);
                    else if (!full)
                        pick[p.cls] = [...list, id];
                    tell(full ? `${p.n}: уже ${list.length} из ${p.max}. Сначала снимите одно` : '');
                    sum();
                    return pick[p.cls];
                }, { top: 'Готовы сейчас' }));
                return part;
            };
            function open(p) {
                now = p;
                if (who)
                    modeShow(who, p.cls);
                if (!pages.has(p.cls)) {
                    const el1 = page(p);
                    pages.set(p.cls, el1);
                    box.insertBefore(el1, go.parentNode === box ? go : null);
                }
                for (const [k, x] of pages)
                    x.hidden = k !== p.cls;
                tell('');
                sum();
                if (who)
                    box.scrollTop = 0;
            }
            if (who) {
                who.dataset.pin = '';
                box.append(who);
            }
            open(now);
            box.append(go);
        },
    });
}
