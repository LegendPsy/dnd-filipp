// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/artificer/parts.js
export const ARTIFICER = 'artificer';
export const ALVL = 'lvl.artificer';
export function specialistSpells(tiers) {
    const at = [3, 5, 9, 13, 17];
    return tiers.flatMap((pair, i) => pair.map((id) => ({ id, how: 'prepared', cls: ARTIFICER, at: at[i] })));
}
export const INFUSED_SUIT = 'x.armor_infusions';
export const INFUSED_MAX = 'step(lvl.artificer, 1:0, 2:2, 6:3, 10:4, 14:5, 18:6) + x.armor_infusions';
