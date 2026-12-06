// Паладин целиком: класс и священные клятвы из официальных книг редакции 2014.
// «Книга игрока» (Преданность, Древние, Мщение).

import { paladin } from './class.js';
import { oathsPhb } from './oaths-phb.js';

export { paladin };

/** Клятвы по порядку книг. @type {any[]} */
export const paladinOaths = [...oathsPhb];
