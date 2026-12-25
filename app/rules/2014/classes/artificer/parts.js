// Общие кирпичики изобретателя: id класса, заклинания специальности, предел вещей с вливанием.

export const ARTIFICER = 'artificer';

/** Уровень изобретателя (вариантам выбора — вливаниям — clvl может быть не виден). */
export const ALVL = 'lvl.artificer';

/**
 * Заклинания специальности: по два на 3, 5, 9, 13, 17 уровнях изобретателя. Всегда подготовлены, в лимит не входят;
 * не из списка изобретателя — всё равно заклинания изобретателя (cls).
 * @param {string[][]} tiers пять пар id
 */
export function specialistSpells(tiers) {
  const at = [3, 5, 9, 13, 17];
  return tiers.flatMap((pair, i) => pair.map((id) => ({ id, how: 'prepared', cls: ARTIFICER, at: at[i] })));
}

/** Сколько вещей с вливанием одновременно: колонка «Вещи с вливанием» (формулой: вливанию колонки класса не видны) + 2 у Бронника с 9 уровня (INFUSED_SUIT: только части мистического доспеха). */
export const INFUSED_SUIT = 'x.armor_infusions';
export const INFUSED_MAX = 'step(lvl.artificer, 1:0, 2:2, 6:3, 10:4, 14:5, 18:6) + x.armor_infusions';
