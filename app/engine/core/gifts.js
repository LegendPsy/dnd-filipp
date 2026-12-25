// Дары от других героев и существ, которые не заклинания (Вдохновение барда, Аура защиты, «Помощь»; данные — format/gifts.js).
// Запись в state.act: { src: 'other', gift, die?, num?, n }. Ядро читает их как эффект заклинания (eff), поэтому
// прибавка, «один раз» и угасание после броска работают теми же путями, что у Указания и Благословения.

import { GIFTS } from '../format/dict.js';

export { GIFTS };

/**
 * Запись эффекта для дара, как у заклинания: { id, n, lvl, eff }.
 * Кость (die) или число (num) — прибавка к броскам из keys; mods — готовые изменения.
 * acts — кнопки, которые дар держит (хвост заклинания: взрыв шара после потерянной концентрации): id действий из правил.
 * @param {any} a запись state.act с полем gift @param {any} [rules]
 */
export function giftRec(a, rules) {
  const g = /** @type {any} */ (GIFTS)[a?.gift];
  if (!g) return undefined;
  const v = g.dice ? `${g.sign === -1 ? '-' : ''}1d${a.die}` : g.nums ? (g.sign === -1 ? -1 : 1) * Number(a.num) : undefined;
  const mods = [...(g.mods || []), ...(v !== undefined ? (g.keys || []).map((/** @type {string} */ k) => ({ k, v })) : [])];
  const once = g.once ?? !!g.dice;
  return { id: a.gift, n: g.n, lvl: 0, gift: true, note: g.note, eff: { dur: g.dur, ...(once ? { once: true } : {}), ...(g.spend ? { spend: true } : {}), ...(g.acts && rules ? { acts: g.acts.map((/** @type {string} */ id) => rules.acts.get(id)?.a).filter(Boolean) } : {}), mods } };
}

/** Подпись дара в «Действует»: название и кость или число. @param {any} g @param {any} cmd */
export function giftName(g, cmd) {
  if (g.dice) return `${g.n} (${g.sign === -1 ? '−' : ''}к${Number(cmd.die)})`;
  if (g.nums) return `${g.n} (${g.sign === -1 ? '−' : '+'}${Number(cmd.num)})`;
  return g.n;
}
