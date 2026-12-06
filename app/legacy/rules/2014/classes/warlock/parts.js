// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/warlock/parts.js
export const WARLOCK = 'warlock';
export function expandedList(tiers) {
    return tiers.flat().map((id) => ({ id, how: 'list', cls: WARLOCK }));
}
export const DAMAGE_TYPES = ['acid', 'blunt', 'cold', 'fire', 'force', 'elec', 'necro', 'pierce', 'poi', 'psy', 'rad', 'slash', 'snd'];
