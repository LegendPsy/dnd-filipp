// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/paladin/parts.js
export const PALADIN = 'paladin';
export const CHANNEL = [{ res: 'channel-divinity' }];
export function oathSpells(tiers) {
    const at = [3, 5, 9, 13, 17];
    return tiers.flatMap((pair, i) => pair.map((id) => ({ id, how: 'prepared', cls: PALADIN, at: at[i] })));
}
