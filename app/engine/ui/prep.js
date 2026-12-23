// Подготовка заклинаний после продолжительного отдыха (волна 1). Друид, жрец, паладин, изобретатель, волшебник
// выбирают, что готово на день; всегда подготовленные (домен, клятва, круг) видны отдельно и в счёт не идут.
// Сам отдых этого окна не открывает (Алексей 2026-12-23: «я мог и не хотеть подготавливать заклинания»): заклинания
// остаются прежние, а окно открывает кнопка «Сменить» в «Отдыхе» (rest.js) — до отдыха или после, пока день не начался.
// Экран ничего не считает: из чего и сколько — engine/create/prep.js, запись — ядро (rest.long {prep} или prep.set).

import { prepPlan } from '../create/prep.js';
import { el, btn, say } from './tabs/parts.js';
import { optionList } from './grow.js';

/**
 * Окно подготовки: rest — выбор уйдёт вместе с долгим отдыхом, иначе это смена после отдыха.
 * @param {import('./sheet.js').SheetCtx} ctx @param {{rest?: boolean, done: (res: any) => void}} o done — после записи
 */
export function prepSheet(ctx, { rest = false, done }) {
  const plan = prepPlan(ctx.hero, ctx.rules);
  /** @type {Record<string, string[]>} */
  const pick = Object.fromEntries(plan.map((p) => [p.cls, [...p.have]]));
  ctx.drawer.show({
    title: 'Подготовка заклинаний', sub: 'после долгого отдыха',
    body: (box) => {
      say(box, 'Выберите, какие заклинания готовы на день. Отмечены прежние.');
      for (const p of plan) {
        const part = el('section', 'pr-cls');
        part.dataset.cls = p.cls;
        const head = el('h3', 'gr-h');
        const count = () => `${p.n}: подготовлено ${pick[p.cls].length} из ${p.max}`;
        head.textContent = count();
        part.append(head);
        if (p.always.length) part.append(el('p', 'pr-always', `Всегда готовы, в счёт не идут: ${p.always.map((s) => s.n).join(', ')}.`));
        if (!p.options.length) {
          part.append(el('p', 'pr-always', p.book ? 'В книге пока нет заклинаний, которые можно подготовить: перепишите новые в «Книге заклинаний».' : 'Готовить пока нечего.'));
        } else {
          part.append(optionList(p.options.map((o) => ({ ...o, ok: true })), pick[p.cls], (id) => {
            const list = pick[p.cls];
            if (list.includes(id)) pick[p.cls] = list.filter((x) => x !== id);
            else if (list.length < p.max) pick[p.cls] = [...list, id];
            head.textContent = count();
            return pick[p.cls];
          }));
        }
        box.append(part);
      }
      const go = btn('go', () => done(ctx.play({ t: rest ? 'rest.long' : 'prep.set', prep: pick })));
      go.textContent = rest ? 'Отдохнуть с этими заклинаниями' : 'Готово';
      box.append(go);
    },
  });
}
