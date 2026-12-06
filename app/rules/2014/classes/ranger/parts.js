// Общие кирпичики следопыта: id класса и заклинания архетипа.

export const RANGER = 'ranger';

/**
 * Заклинания архетипа: по одному на 3, 5, 9, 13, 17 уровнях следопыта. Известны, в число известных не входят;
 * считаются заклинаниями следопыта, даже если их нет в его списке.
 * @param {string[]} ids пять id
 */
export function archetypeSpells(ids) {
  const at = [3, 5, 9, 13, 17];
  return ids.map((id, i) => ({ id, how: 'known', cls: RANGER, at: at[i] }));
}
