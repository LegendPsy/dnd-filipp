// Колдун целиком: класс и потусторонние покровители из официальных книг редакции 2014.
// «Книга игрока» (Архифея, Исчадие, Великий Древний).

import { warlock } from './class.js';
import { patronsPhb } from './patrons-phb.js';

export { warlock };

/** Покровители по порядку книг. @type {any[]} */
export const warlockPatrons = [...patronsPhb];
