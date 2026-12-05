// Волшебник целиком: класс и магические традиции из официальных книг редакции 2014.
// «Книга игрока» (восемь школ); «Руководство Занатара» (Военная магия); «Котёл Таши» (Песнь клинка, Орден писцов);
// «Руководство исследователя Уайлдмаунта» (Хронургия, Гравитургия).

import { wizard } from './class.js';
import { schoolsPhb } from './schools-phb.js';
import { traditionsOther } from './traditions-xge-tce-egw.js';

export { wizard };

/** Традиции по порядку книг. @type {any[]} */
export const wizardTraditions = [...schoolsPhb, ...traditionsOther];
