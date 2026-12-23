// Подготовка заклинаний после продолжительного отдыха (волна 1). Друид, жрец, паладин, изобретатель, волшебник
// выбирают, что готово на день; всегда подготовленные (домен, клятва, круг) видны отдельно и в счёт не идут.
// Экран ничего не считает: из чего и сколько — engine/create/prep.js, отдых и запись — ядро (rest.long {prep}).

import { prepPlan } from '../create/prep.js';
import { el, btn, say } from './tabs/parts.js';
import { optionPicker } from './picks.js';

/**
 * Долгий отдых с подготовкой: если готовящих классов нет — сразу отдых.
 * @param {import('./sheet.js').SheetCtx} ctx @param {(res: any) => void} done после отдыха
 */
export function restLongFlow(ctx, done) {
  const plan = prepPlan(ctx.hero, ctx.rules);
  if (!plan.length) return done(ctx.play({ t: 'rest.long' }));
  /** @type {Record<string, string[]>} */
  const pick = Object.fromEntries(plan.map((p) => [p.cls, [...p.have]]));
  // счёт стоит под названием окна: оно не уезжает с прокруткой, и видно, сколько ещё можно взять
  const score = () => plan.map((p) => `${p.n}: ${pick[p.cls].length} из ${p.max}`).join(' · ');
  ctx.drawer.show({
    title: 'Подготовка заклинаний', sub: score(),
    body: (box) => {
      const tell = (/** @type {string} */ more) => {
        const sub = box.closest('.drawer')?.querySelector('.drawer-sub');
        if (sub) sub.textContent = more || score();
      };
      say(box, 'Выберите, какие заклинания готовы на день.');
      for (const p of plan) {
        const part = el('section', 'pr-cls');
        part.dataset.cls = p.cls;
        if (plan.length > 1) part.append(el('h3', 'gr-h', p.n));
        if (p.always.length) part.append(el('p', 'pr-always', `Всегда готовы, в счёт не идут: ${p.always.map((s) => s.n).join(', ')}.`));
        if (!p.options.length) {
          part.append(el('p', 'pr-always', p.book ? 'В книге пока нет заклинаний, которые можно подготовить: перепишите новые в «Книге заклинаний».' : 'Готовить пока нечего.'));
        } else {
          part.append(optionPicker(ctx, `prep.${p.cls}`, p.options.map((o) => ({ ...o, ok: true })), pick[p.cls], (id) => {
            const list = pick[p.cls];
            const full = !list.includes(id) && list.length >= p.max;
            if (list.includes(id)) pick[p.cls] = list.filter((x) => x !== id);
            else if (!full) pick[p.cls] = [...list, id];
            tell(full ? `${p.n}: уже ${list.length} из ${p.max}. Сначала снимите одно` : '');
            return pick[p.cls];
          }, { top: 'Готовы сейчас' }));
        }
        box.append(part);
      }
      const go = btn('go', () => done(ctx.play({ t: 'rest.long', prep: pick })));
      go.textContent = 'Отдохнуть с этими заклинаниями';
      box.append(go);
    },
  });
}
