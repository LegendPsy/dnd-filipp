// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/ranger/parts.js
export const RANGER = 'ranger';
export function archetypeSpells(ids) {
    const at = [3, 5, 9, 13, 17];
    return ids.map((id, i) => ({ id, how: 'known', cls: RANGER, at: at[i] }));
}
