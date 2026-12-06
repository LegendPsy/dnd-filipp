// Жрец целиком: класс и божественные домены из официальных книг редакции 2014.
// «Книга игрока» (семь доменов), Смерть (DMG), Магия (SCAG), Кузня и Упокоение (XGE), Порядок, Мир и Сумерки (TCE).

import { cleric } from './class.js';
import { domainsPhb } from './domains-phb.js';
import { domainsOther } from './domains-other.js';

export { cleric };

/** Домены по порядку книг. @type {any[]} */
export const clericDomains = [...domainsPhb, ...domainsOther];
