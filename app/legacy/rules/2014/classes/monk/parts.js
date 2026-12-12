// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/monk/parts.js
export const MONK = 'monk';
export const UNARMORED = 'armor:none & !shield';
export const KI_DC = '8 + pb + mod.wis + x.ki_dc';
export const MA_DIE = 'step(clvl, 1:4, 5:6, 11:8, 17:10)';
export const ki = (n) => [{ res: 'ki', n }];
export const kiN = (min, max) => [{ res: 'ki', n: 'n', min, max }];
export const kiCap = (base) => `max(${base}, step(lvl.monk, 1:0, 5:3, 9:4, 13:5, 17:6))`;
import { weapons } from '../../../2014/items/weapons.js';
export const LIGHT_ENOUGH = weapons
    .filter((w) => w.book === 'phb' && w.weapon && !(w.weapon.props || []).some((p) => p === 'heavy' || p === 'special'))
    .map((w) => ({ id: w.id, n: w.n, range: w.weapon.range }));
