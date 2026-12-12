// Общие кирпичики монаха: id класса, цена в ци, Сл ци, кость Боевых искусств, условие «без доспеха и щита».

export const MONK = 'monk';

/** Без доспеха и без щита (Защита без доспехов, Движение без доспехов, Боевые искусства). */
export const UNARMORED = 'armor:none & !shield';

/** Сл спасброска от умений ци: 8 + бонус мастерства + Мудрость (+ пояс из драконьей кожи: x.ki_dc). */
export const KI_DC = '8 + pb + mod.wis + x.ki_dc';

/** Кость Боевых искусств по уровню монаха (колонка «Боевые искусства»): подклассу колонки класса не видны. */
export const MA_DIE = 'step(clvl, 1:4, 5:6, 11:8, 17:10)';

/** Цена в очках ци. @param {number|string} n */
export const ki = (n) => [{ res: 'ki', n }];

/**
 * Цена в ци «сколько решит игрок» от min до max (дисциплины стихий, Касание долгой смерти).
 * @param {number} min @param {string|number} max
 */
export const kiN = (min, max) => [{ res: 'ki', n: 'n', min, max }];

/**
 * Предел ци на одно заклинание стихий («Заклинания стихий», PHB): 3 с 5 уровня, 4 с 9, 5 с 13, 6 с 17; до 5 — только базовая цена.
 * @param {number} base базовая цена дисциплины
 */
export const kiCap = (base) => `max(${base}, step(lvl.monk, 1:0, 5:3, 9:4, 13:5, 17:6))`;

import { weapons } from '../../../2014/items/weapons.js';

/**
 * Оружие «Книги игрока» без свойств «тяжёлое» и «особое» (Выбранное оружие «Котла Таши», оружие кэнсэя).
 * @type {Array<{id:string, n:string, range:string}>}
 */
export const LIGHT_ENOUGH = weapons
  .filter((w) => w.book === 'phb' && w.weapon && !(w.weapon.props || []).some((p) => p === 'heavy' || p === 'special'))
  .map((w) => ({ id: w.id, n: w.n, range: w.weapon.range }));
