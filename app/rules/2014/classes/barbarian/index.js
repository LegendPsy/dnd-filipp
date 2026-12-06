// Варвар целиком: класс и пути дикости из официальных книг редакции 2014.
// «Книга игрока» (Берсерк, Тотемный воин).

import { barbarian } from './class.js';
import { berserker, totemWarrior } from './paths-phb.js';

export { barbarian };

/** Пути по порядку книг. @type {any[]} */
export const barbarianPaths = [berserker, totemWarrior];
