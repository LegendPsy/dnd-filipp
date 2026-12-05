// Воин целиком: класс и воинские архетипы из официальных книг редакции 2014 на dnd.su.
// «Книга игрока» (Чемпион, Мастер боевых искусств, Мистический рыцарь); остальные книги — следующей частью.
// Боевые стили и приёмы — варианты групп (rules/2014/options/).

import { fighter } from './class.js';
import { champion, battleMaster, eldritchKnight } from './archetypes-phb.js';

export { fighter };

/** Архетипы по порядку книг. @type {any[]} */
export const fighterArchetypes = [champion, battleMaster, eldritchKnight];
