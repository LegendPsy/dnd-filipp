// Дары от других героев, которые не заклинания, но меняют броски (идея 4, «На меня наложили»).
// Запись в state.act: { src: 'other', gift, die, n }. Ядро читает их как эффект заклинания (eff), поэтому
// прибавка, «один раз» и угасание после броска работают теми же путями, что у Указания и Благословения.

import { GIFTS } from '../format/dict.js';

export { GIFTS };

/**
 * Запись эффекта для дара, как у заклинания: { id, n, lvl, eff }.
 * @param {any} a запись state.act с полем gift
 */
export function giftRec(a) {
  const g = GIFTS[a?.gift];
  if (!g) return undefined;
  const v = `1d${a.die}`;
  return { id: a.gift, n: g.n, lvl: 0, gift: true, eff: { dur: g.dur, once: true, mods: g.keys.map((k) => ({ k, v })) } };
}
