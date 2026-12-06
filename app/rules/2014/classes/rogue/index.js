// Плут целиком: класс и девять архетипов из официальных книг редакции 2014.
// «Книга игрока» (Вор, Убийца, Мистический ловкач), «Руководство Занатара» (Сыщик, Комбинатор, Разведчик, Дуэлянт;
// Комбинатор и Дуэлянт впервые — в «Руководстве приключенца по Побережью Мечей»), «Котёл Таши» (Фантом, Клинок души).

import { rogue } from './class.js';
import { thief, assassin, arcaneTrickster } from './archetypes-phb.js';
import { archetypesOther } from './archetypes-other.js';

export { rogue };

/** Архетипы по порядку книг. @type {any[]} */
export const rogueArchetypes = [thief, assassin, arcaneTrickster, ...archetypesOther];
