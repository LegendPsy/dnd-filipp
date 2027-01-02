// @ts-check
// ЗАКЛИНАНИЯ 2024 ГОДА, которые отличаются от 2014, по файлу на круг. Одинаковых здесь нет. Чьи они (списки классов) — lists.js,
// как писать запись и слова к ней — README.md рядом.
import { calls } from './calls.js';
import { cantrips } from './cantrips.js';
import { level1 } from './level1.js';
import { level2 } from './level2.js';
import { level3 } from './level3.js';
import { level4 } from './level4.js';
import { level5 } from './level5.js';
import { level6 } from './level6.js';
import { level7 } from './level7.js';
import { level8 } from './level8.js';
import { level9 } from './level9.js';

/** Правка записи 2014 года (функция) или целая запись нового заклинания. @typedef {Record<string, any>} Spells24 */

/** @type {Spells24} */
export const spells = { ...calls, ...cantrips, ...level1, ...level2, ...level3, ...level4, ...level5, ...level6, ...level7, ...level8, ...level9 };
