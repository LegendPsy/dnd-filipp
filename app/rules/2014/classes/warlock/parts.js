// Общие кирпичики покровителей колдуна: расширенный список заклинаний.

export const WARLOCK = 'warlock';

/**
 * Расширенный список покровителя: по два заклинания на круги 1–5. Не известны сами — добавляются в список колдуна
 * «для вас» (Grant how 'list'), их можно выбрать, когда учишь заклинание колдуна.
 * @param {string[][]} tiers пять пар id (у Гения на круге больше одного — по виду гения)
 */
export function expandedList(tiers) {
  return tiers.flat().map((id) => ({ id, how: 'list', cls: WARLOCK }));
}

/** Виды урона по порядку (для выбора сопротивления Исчадия). */
export const DAMAGE_TYPES = ['acid', 'blunt', 'cold', 'fire', 'force', 'elec', 'necro', 'pierce', 'poi', 'psy', 'rad', 'slash', 'snd'];
