// @ts-check
// История бросков за сессию (идея 3 из сравнения с Foundry, 2026-12-12): «а сколько выпало?».
// Список последних бросков героя (журнал ядра hero.log, до 30), новые сверху: что бросали, итог, кубики, успех против сложности.
// Сессия — броски без перерыва дольше трёх часов (время нажатия пишет ядро, если экран его передал): старые идут под чертой «Раньше».
// Ничего не считает и не перебрасывает: переброс — в шторках бросков и вдохновения.

import { SKILLS, ABILITY_NAMES } from '../format/dict.js';
import { el, btn, say } from './tabs/parts.js';
import { rollName } from './insp.js';
import { explainRoll } from './roll-explain.js';

/** Перерыв, после которого начинается новая сессия, в мс. */
const GAP = 3 * 60 * 60 * 1000;

/** Родительный падеж характеристик для спасброска. @type {Record<string, string>} */
const AB_OF = { str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы' };

/** Что бросали словами. @param {any} ctx @param {any} e */
export function historyName(ctx, e) {
  if (e.skill && SKILLS[/** @type {keyof typeof SKILLS} */ (e.skill)]) return `Проверка: ${SKILLS[/** @type {keyof typeof SKILLS} */ (e.skill)].n}`;
  if (e.kind === 'save' && e.ab && !e.of) return `Спасбросок ${AB_OF[e.ab] || ''}`.trim();
  if (e.kind === 'check' && e.ab && !e.of) return `Проверка: ${/** @type {any} */ (ABILITY_NAMES)[e.ab] || ''}`;
  return rollName(ctx, e);
}

/** «к20: 14 (3 не в счёт) + 5». @param {any} e */
export function historyDice(e) {
  if (e.fail && !e.dice.length) return 'провален сам';
  const on = e.dice.filter((/** @type {any} */ d) => !d.off).map((/** @type {any} */ d) => `${d.v}${d.was !== undefined ? ` (было ${d.was})` : ''}`);
  const off = e.dice.filter((/** @type {any} */ d) => d.off).map((/** @type {any} */ d) => d.v);
  const sides = [...new Set(e.dice.map((/** @type {any} */ d) => d.d))].map((d) => 'к' + d).join(', ');
  const mod = e.mod ? (e.mod > 0 ? ` + ${e.mod}` : ` − ${-e.mod}`) : '';
  return `${sides}: ${on.join(' + ')}${off.length ? ` (${off.join(', ')} не в счёт)` : ''}${mod}`;
}

/** «21:40». @param {number} at */
const clock = (at) => {
  const d = new Date(at);
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
};

/**
 * Шторка «История бросков».
 * @param {any} ctx
 */
export function historySheet(ctx) {
  /** @type {any[]} */
  const log = [...(ctx.hero.log || [])].reverse();
  ctx.drawer.show({
    title: 'История бросков', sub: log.length ? `последние ${log.length}` : '',
    body: (/** @type {HTMLElement} */ box) => {
      if (!log.length) {
        say(box, 'Бросков ещё не было. Каждый бросок листа появится здесь: что бросали, что выпало и итог.');
        return;
      }
      const list = el('div', 'hist');
      let prev = /** @type {number|undefined} */ (undefined);
      let older = false;
      for (const e of log) {
        // новая сессия — перерыв больше трёх часов между бросками
        if (!older && prev !== undefined && e.at !== undefined && prev - e.at > GAP) {
          older = true;
          list.append(el('p', 'hist-sep', 'Раньше'));
        }
        if (e.at !== undefined) prev = e.at;
        const row = el('div', 'hist-r');
        if (e.crit || e.nat === 20) row.classList.add('is-crit');
        if (e.fumble || e.nat === 1) row.classList.add('is-fumble');
        const t = el('div', 'hist-t');
        t.append(el('b', 'hist-n', historyName(ctx, e)));
        // откуда число, как в лотке: кубики, каждая прибавка с источником, сложение (Алексей 2026-12-19)
        const why = explainRoll(e);
        if (why.length) for (const line of why) t.append(el('span', line.startsWith('Итого') ? 'hist-d is-total' : 'hist-d', line));
        else t.append(el('span', 'hist-d', historyDice(e)));
        const v = el('div', 'hist-v');
        v.append(el('b', 'hist-total', String(e.total)));
        const bits = [];
        if (e.dc !== undefined) bits.push(e.ok ? `успех, Сл ${e.dc}` : `провал, Сл ${e.dc}`);
        if (e.adv > 0) bits.push('преимущество');
        if (e.adv < 0) bits.push('помеха');
        if (e.re) bits.push('переброшен');
        if (e.at !== undefined) bits.push(clock(e.at));
        if (bits.length) v.append(el('span', 'hist-m', bits.join(' · ')));
        row.append(t, v);
        list.append(row);
      }
      box.append(list);
    },
  });
}

/** Кнопка «История бросков». @param {any} ctx @param {string} [cls] */
export function historyBtn(ctx, cls = 'hist-btn') {
  const b = btn(cls, () => historySheet(ctx));
  b.textContent = 'История бросков';
  return b;
}
