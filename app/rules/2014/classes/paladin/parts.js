// Общие кирпичики паладина: цена Божественного канала и клятвенные заклинания.

export const PALADIN = 'paladin';

/** Цена «Божественного канала»: одно использование (запас общий с жрецом, если он тоже есть). */
export const CHANNEL = [{ res: 'channel-divinity' }];

/**
 * Клятвенные заклинания: по два на 3, 5, 9, 13, 17 уровнях паладина. Всегда подготовлены, в лимит не входят;
 * не из списка паладина — всё равно заклинания паладина (cls).
 * @param {string[][]} tiers пять пар id
 */
export function oathSpells(tiers) {
  const at = [3, 5, 9, 13, 17];
  return tiers.flatMap((pair, i) => pair.map((id) => ({ id, how: 'prepared', cls: PALADIN, at: at[i] })));
}
