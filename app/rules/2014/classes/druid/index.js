// Друид целиком: класс и круги из официальных книг редакции 2014 на dnd.su.
// Семь кругов: «Книга игрока» (Земли, Луны), «Руководство Занатара» (Снов, Пастыря), «Котёл Таши» (Спор, Звёзд, Дикого Огня).
// Заклинания списка друида — отдельный тред.

import { druid } from './class.js';
import { circleOfTheLand, circleOfTheMoon, landTerrains } from './circles-phb.js';
import { circleOfDreams, circleOfTheShepherd } from './circles-xge.js';
import { circleOfSpores, circleOfStars, circleOfWildfire } from './circles-tce.js';

export { druid, landTerrains };

/** Круги по порядку книг. @type {any[]} */
export const druidCircles = [circleOfTheLand, circleOfTheMoon, circleOfDreams, circleOfTheShepherd, circleOfSpores, circleOfStars, circleOfWildfire];
