// Друид целиком: класс и круги из официальных книг редакции 2014 на dnd.su.
// Первая часть (этап F): класс и круги «Книги игрока» (Земли, Луны). Круги «Руководства Занатара» и «Котла Таши» —
// следующая часть; заклинания списка друида — отдельный тред.

import { druid } from './class.js';
import { circleOfTheLand, circleOfTheMoon, landTerrains } from './circles-phb.js';

export { druid, landTerrains };

/** Круги по порядку книг. @type {any[]} */
export const druidCircles = [circleOfTheLand, circleOfTheMoon];
