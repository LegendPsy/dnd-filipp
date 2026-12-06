// Бард целиком: класс и коллегии из официальных книг редакции 2014.
// «Книга игрока» (Знаний, Доблести), «Руководство Занатара» (Очарования, Мечей, Шёпотов),
// «Котёл Таши» (Созидания, Красноречия), «Руководство Ван Рихтена по Равенлофту» (Духов).

import { bard } from './class.js';
import { collegesPhb } from './colleges-phb.js';
import { collegesOther } from './colleges-other.js';

export { bard };

/** Коллегии по порядку книг. @type {any[]} */
export const bardColleges = [...collegesPhb, ...collegesOther];
