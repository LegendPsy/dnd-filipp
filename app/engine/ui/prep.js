// Подготовка заклинаний после продолжительного отдыха (волна 1). Друид, жрец, паладин, изобретатель, волшебник
// выбирают, что готово на день; всегда подготовленные (домен, клятва, круг) видны отдельно и в счёт не идут.
// Сам отдых этого окна не открывает (Алексей 2026-12-23: «я мог и не хотеть подготавливать заклинания»): заклинания
// остаются прежние, а окно открывает кнопка «Сменить» в «Отдыхе» (rest.js) — до отдыха или после, пока день не начался.
// Экран ничего не считает: из чего и сколько — engine/create/prep.js, запись — ядро (rest.long {prep} или prep.set).

import { prepPlan } from '../create/prep.js';
import { el, say } from './tabs/parts.js';
import { deedBtn } from './kit.js';
import { optionPicker } from './picks.js';
import { modeShow, modeSwitch } from './modes.js';

/**
 * Окно подготовки: rest — выбор уйдёт вместе с долгим отдыхом, иначе это смена после отдыха.
 * Готовят два класса — у каждого свой список и свой счёт (PHB 2014, гл. 6: «you determine what spells you … can prepare for each
 * class individually»). Список на экране один, класс выбирают половинками сверху: счёт стоит на них и не уезжает. Раньше
 * второй класс начинался под семью десятками заклинаний первого. Не открытый ещё класс с пустыми местами кнопка внизу
 * называет сама («Дальше: Волшебник»), иначе его легко забыть.
 * @param {import('./sheet.js').SheetCtx} ctx @param {{rest?: boolean, cls?: string, done: (res: any) => void, gone?: () => void}} o cls — какой класс
 *   открыть; done — после записи; gone — окно закрыли, выбрав или нет
 */
export function prepSheet(ctx, { rest = false, cls, done, gone }) {
  const plan = prepPlan(ctx.hero, ctx.rules), many = plan.length > 1;
  /** @type {Record<string, string[]>} */
  const pick = Object.fromEntries(plan.map((p) => [p.cls, [...p.have]]));
  const count = (/** @type {any} */ p) => `${pick[p.cls].length} из ${p.max}`;
  // у одного класса счёт стоит под названием окна: оно не уезжает с прокруткой, и видно, сколько ещё можно взять
  const under = () => (many ? 'Что готово на день. Отмечены прежние.' : plan.map((p) => `${p.n}: ${count(p)}`).join(''));
  ctx.drawer.show({
    title: 'Подготовка заклинаний', sub: under(), gone,
    body: (box) => {
      /** @type {Node[] | undefined} прежняя строка под названием: слова в ней нажимаются */
      let was;
      const tell = (/** @type {string} */ more) => {
        const sub = box.closest('.drawer')?.querySelector('.drawer-sub');
        if (!sub || (many && !more && !was)) return;
        if (many) was ||= [...sub.childNodes];
        if (many && !more && was) sub.replaceChildren(...was); else sub.textContent = more || under();
      };
      if (!many) say(box, `Выберите, какие заклинания готовы на день. ${plan[0]?.have.length ? 'Отмечены прежние.' : 'Сменить их можно после долгого отдыха.'}`);
      let now = plan.find((p) => p.cls === cls) || plan[0];
      /** @type {Map<string, HTMLElement>} страницы классов: собирается та, которую открыли */
      const pages = new Map();
      /** Ещё не открывали, а места есть. */
      const next = () => plan.find((p) => !pages.has(p.cls) && pick[p.cls].length < Math.min(p.max, p.options.length));
      const go = deedBtn('', () => {
        const p = next();
        if (p) open(p); else done(ctx.play({ t: rest ? 'rest.long' : 'prep.set', prep: pick }));
      });
      const who = many ? modeSwitch(plan.map((p) => ({ v: p.cls, n: p.n, by: count(p) })), now.cls, (v) => open(plan.find((p) => p.cls === v) || now), { label: 'Чьи заклинания', hide: true, key: 'prep' }) : null;
      const sum = () => {
        for (const p of plan) { const by = who?.querySelector(`[data-mode="${p.cls}"] .mode-sw-by`); if (by) by.textContent = count(p); }
        go.textContent = next() ? `Дальше: ${next()?.n}` : rest ? 'Отдохнуть с этими заклинаниями' : 'Готово';
      };
      /** @param {any} p */
      const page = (p) => {
        const part = el('section', 'pr-cls');
        part.dataset.cls = p.cls;
        if (p.always.length) part.append(el('p', 'pr-always', `Всегда готовы, в счёт не идут: ${p.always.map((/** @type {any} */ s) => s.n).join(', ')}.`));
        if (!p.options.length) {
          part.append(el('p', 'pr-always', p.book ? 'В книге пока нет заклинаний, которые можно подготовить: перепишите новые в «Книге заклинаний».' : 'Готовить пока нечего.'));
          return part;
        }
        part.append(optionPicker(ctx, `prep.${p.cls}`, [...p.options, ...p.outside.map((/** @type {any} */ o) => ({ ...o, out: true }))].map((/** @type {any} */ o) => ({ ...o, ok: true })), pick[p.cls], (id) => {
          const list = pick[p.cls];
          const full = !list.includes(id) && list.length >= p.max;
          if (list.includes(id)) pick[p.cls] = list.filter((x) => x !== id);
          else if (!full) pick[p.cls] = [...list, id];
          tell(full ? `${p.n}: уже ${list.length} из ${p.max}. Сначала снимите одно` : '');
          sum();
          return pick[p.cls];
        }, { top: 'Готовы сейчас' }));
        return part;
      };
      /** @param {any} p */
      function open(p) {
        now = p;
        if (who) modeShow(who, p.cls);
        if (!pages.has(p.cls)) { const el1 = page(p); pages.set(p.cls, el1); box.insertBefore(el1, go.parentNode === box ? go : null); }
        for (const [k, x] of pages) x.hidden = k !== p.cls;
        tell('');
        sum();
        if (who) box.scrollTop = 0;
      }
      if (who) { who.dataset.pin = ''; box.append(who); }
      open(now);
      box.append(go);
    },
  });
}
