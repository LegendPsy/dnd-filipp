// @ts-check
// ЧТО ЗАКОНЧИТСЯ: одно место, где сравнивают лист до и после времени или отдыха. Раньше «Отдых» знал только эффекты и
// состояния и молчал, что спадёт облик, уйдут призванные и временные хиты (ОЩ-50), а «Прошло время» называло одно число
// (ОЩ-51). Новое, что умеет кончаться само, дописывать сюда: его увидят оба окна.

import { CONDITIONS } from '../format/dict.js';
import { actName } from './tabs/fight.js';

/**
 * Что было в первой записи и чего нет во второй, словами: «Щит веры», облик «Бурый медведь», призванный…
 * @param {any} ctx @param {any} was state до @param {any} now state после @returns {string[]}
 */
export function endsOf(ctx, was, now) {
  /** @type {string[]} */
  const out = [];
  const gone = (/** @type {string} */ k) => (was?.[k] || []).filter((/** @type {any} */ x) => !(now?.[k] || []).some((/** @type {any} */ y) => (k === 'sum' ? y.uid === x.uid : y.id === x.id)));
  for (const a of gone('act')) out.push(`«${actName(ctx, a)}»`);
  for (const c of gone('cond')) out.push(`«${CONDITIONS[/** @type {keyof typeof CONDITIONS} */ (c.id)] || c.id}»`);
  if (was?.form && !now?.form) out.push(`облик «${ctx.rules.creatures.get(was.form.id)?.n || 'зверя'}»`);
  // призванный уходит вместе с заклинанием, но имя у него своё: назвать надо и его
  for (const s of gone('sum')) out.push(`«${s.name || ctx.rules.creatures.get(s.id)?.n || 'призванный'}»`);
  const temp = was?.hp?.temp || 0;
  if (temp && !(now?.hp?.temp > 0)) out.push(`временные хиты ${temp}`);
  return [...new Set(out)];
}
