// Жрец целиком: класс и божественные домены из официальных книг редакции 2014.
// «Книга игрока» (семь доменов).

import { cleric } from './class.js';
import { domainsPhb } from './domains-phb.js';

export { cleric };

/** Домены по порядку книг. @type {any[]} */
export const clericDomains = [...domainsPhb];
