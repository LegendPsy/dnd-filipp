// Варвар целиком: класс и пути дикости из официальных книг редакции 2014.
// «Книга игрока» (Берсерк, Тотемный воин), «Руководство приключенца по Побережью Мечей» (Буйный боец),
// «Руководство Занатара» (Предок-хранитель, Глашатай бури, Фанатик), «Котёл Таши» (Зверь, Дикая магия), «Бигби: Слава великанов» (Великан).

import { barbarian } from './class.js';
import { berserker, totemWarrior } from './paths-phb.js';
import { pathsOther } from './paths-other.js';

export { barbarian };

/** Пути по порядку книг. @type {any[]} */
export const barbarianPaths = [berserker, totemWarrior, ...pathsOther];
