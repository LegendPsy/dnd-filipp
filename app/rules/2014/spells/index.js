// Заклинания редакции 2014 (тред D2). По файлу на круг: заговоры, 1 круг, 2 круг …
// Каждая запись: основа (книга, круг, школа, время, дальность, компоненты, длительность, списки классов) и механика.

import { cantrips } from './cantrips.js';
import { level1 } from './level1.js';
import { level2 } from './level2.js';

/** @type {any[]} */
export const spells = [...cantrips, ...level1, ...level2];
