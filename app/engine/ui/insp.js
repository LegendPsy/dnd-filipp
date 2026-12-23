// Вдохновение (волна 1): дал мастер, убрать, использовать. По правилу мастера (insp_any) — переброс одного любого
// кубика из недавних бросков (журнал героя); по книге — преимущество на следующий бросок к20 (атака, проверка, спасбросок).
// Экран ничего не считает: переброс и трата — ядро (reroll {via: 'insp'}, insp.set, флаг insp у броска).

import { SKILLS, ABILITY_NAMES } from '../format/dict.js';
import { pickRow, setPicked } from './picks.js';
import { el, btn, say } from './tabs/parts.js';
import { inspReroll } from '../core/derive.js';
import { ROLL_NAMES } from './roll-meaning.js';

/** Чего спасбросок или проверка: «Силы», «Ловкости». */
const AB_OF = { str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' };

/** Чей бросок словами: навык, характеристика, заклинание, умение, вещь. @param {any} ctx @param {any} e */
export function rollName(ctx, e) {
  const of = e.of;
  // вещь, которая тратится целиком (зелье, свиток): «Лечение: Зелье лечения», а не «Лечение: Выпить»
  const act = of ? ctx.rules.acts?.get?.(of) : null;
  const used = act?.owner?.kind === 'item' && (act.a?.pay || []).some((/** @type {any} */ p) => p.item) ? ctx.rules.items.get(act.owner.id)?.n : '';
  const name = used || (of && (SKILLS[/** @type {keyof typeof SKILLS} */ (of)]?.n || ABILITY_NAMES[of] || ctx.rules.spells.get(of)?.n || ctx.rules.acts?.get?.(of)?.a?.n
    || (ctx.hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === of)?.name
    || ctx.rules.items.get((ctx.hero.bag?.items || []).find((/** @type {any} */ x) => x.uid === of)?.id)?.n
    || ctx.rules.creatures?.get?.(of)?.n)) || '';
  // спасбросок или проверка существа: чего именно (Силы, Ловкости), а не только чей
  const ab = (e.kind === 'save' || e.kind === 'check') && e.ab && of !== e.ab ? AB_OF[e.ab] || '' : '';
  return [[ROLL_NAMES[e.kind] || 'Бросок', ab].filter(Boolean).join(' '), name].filter(Boolean).join(': ');
}

/** «к20: 7 (15 не в счёт) = 12». @param {any} e */
function diceLine(e) {
  const on = e.dice.filter((/** @type {any} */ d) => !d.off).map((/** @type {any} */ d) => `${d.v}${d.was !== undefined ? ` (было ${d.was})` : ''}`);
  const off = e.dice.filter((/** @type {any} */ d) => d.off).map((/** @type {any} */ d) => d.v);
  return `${on.join(' + ')}${off.length ? `, не в счёт ${off.join(', ')}` : ''} → ${e.total}`;
}

/**
 * Шторка вдохновения.
 * @param {import('./sheet.js').SheetCtx} ctx @param {string} [note]
 */
export function inspSheet(ctx, note) {
  const n = ctx.hero.state?.insp || 0;
  const any = inspReroll(ctx.hero, ctx.rules);
  ctx.drawer.show({
    title: 'Вдохновение', sub: n ? 'есть' : 'нет',
    body: (box) => {
      if (note) box.append(el('p', 'gr-note', note));
      say(box, any
        ? `Даёт мастер за хорошую игру. ${ctx.hero.house?.rules?.insp_any ? 'По правилу вашего мастера: после' : 'После'} любого броска можно перебросить один его кубик. Новое выпавшее берётся, даже если хуже.`
        : 'Даёт мастер за хорошую игру. Можно бросить с преимуществом одну атаку, проверку или спасбросок: включите «С вдохновением» здесь, потом бросайте.');
      const out = el('p', 'gr-todo');
      if (!n) {
        const give = btn('go', () => {
          const r = ctx.play({ t: 'insp.set', n: 1 });
          if (r.no) { out.textContent = r.no.n; return; }
          ctx.redraw();
          inspSheet(ctx, 'Вдохновение есть.');
        });
        give.textContent = 'Мастер дал вдохновение';
        box.append(give, out);
        return;
      }
      if (any) {
        box.append(el('h3', 'gr-h', 'Перебросить кубик'));
        const log = [...(ctx.hero.log || [])].reverse().filter((e) => e.dice?.length && e.kind !== 'hd' && e.kind !== 'lvhp').slice(0, 6);
        if (!log.length) box.append(el('p', 'pr-always', 'Бросков пока не было: бросьте, потом возвращайся сюда.'));
        const list = el('div', 'pk-rows');
        for (const e of log) {
          const b = pickRow(rollName(ctx, e), diceLine(e), () => pickDie(ctx, e), { cls: 'gr-opt' });
          b.dataset.roll = e.id;
          list.append(b);
        }
        if (log.length) box.append(list);
      } else {
        const on = !!ctx.ui.insp;
        const t = pickRow('С вдохновением', 'следующая атака, проверка или спасбросок — с преимуществом', () => {
          ctx.ui.insp = !on;
          inspSheet(ctx);
        }, { cls: 'gr-rule', side: on ? 'включено' : 'выключено' });
        setPicked(t, on);
        const rows = el('div', 'pk-rows');
        rows.append(t);
        box.append(rows);
      }
      const take = btn('go go-2', () => {
        const r = ctx.play({ t: 'insp.set', n: 0 });
        if (r.no) { out.textContent = r.no.n; return; }
        ctx.ui.insp = false;
        ctx.redraw();
        inspSheet(ctx);
      });
      take.textContent = 'Убрать вдохновение';
      box.append(take, out);
    },
  });
}

/** Какой кубик броска перебросить (один кубик — сразу). @param {any} ctx @param {any} e */
function pickDie(ctx, e) {
  const live = e.dice.map((/** @type {any} */ d, /** @type {number} */ i) => ({ d, i })).filter((/** @type {any} */ x) => !x.d.off);
  if (e.nat !== undefined || live.length === 1) return doReroll(ctx, e, e.nat !== undefined ? undefined : live[0].i);
  ctx.drawer.show({
    title: 'Какой кубик', sub: rollName(ctx, e),
    body: (box) => {
      const list = el('div', 'gr-two');
      for (const { d, i } of live) {
        const b = btn('cond-b gr-opt', () => doReroll(ctx, e, i));
        b.append(el('b', '', `к${d.d}: ${d.v}`), el('span', '', 'перебросить этот'));
        list.append(b);
      }
      box.append(list);
    },
  });
}

/** @param {any} ctx @param {any} e @param {number|undefined} die */
function doReroll(ctx, e, die) {
  const r = ctx.play({ t: 'reroll', roll: e.id, via: 'insp', ...(die !== undefined ? { die } : {}) });
  if (r.no) return inspSheet(ctx, r.no.n);
  ctx.redraw();
  const ne = (ctx.hero.log || []).find((/** @type {any} */ x) => x.id === e.id);
  inspSheet(ctx, ne ? `${rollName(ctx, ne)}: теперь ${ne.total} (${diceLine(ne)}).` : 'Переброшено.');
}
