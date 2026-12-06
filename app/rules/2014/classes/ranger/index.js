// Следопыт целиком: класс и архетипы из официальных книг редакции 2014.
// «Книга игрока» (Охотник, Повелитель зверей), «Руководство Занатара» (Сумрачный охотник, Странник горизонта, Убийца чудовищ),
// «Котёл Таши» (Странник фей, Хранитель роя), «Сокровищница драконов Физбана» (Наездник на дрейке). Всего восемь.

import { ranger } from './class.js';
import { archetypesPhb } from './archetypes-phb.js';
import { archetypesOther } from './archetypes-other.js';

export { ranger };

/** Архетипы по порядку книг. @type {any[]} */
export const rangerArchetypes = [...archetypesPhb, ...archetypesOther];
