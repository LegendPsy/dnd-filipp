// Паладин целиком: класс и священные клятвы из официальных книг редакции 2014.
// «Книга игрока» (Преданность, Древние, Мщение), Клятвопреступник (DMG), Корона (SCAG), Покорение и Искупление (XGE),
// Слава и Смотрители (TCE). Всего девять.

import { paladin } from './class.js';
import { oathsPhb } from './oaths-phb.js';
import { oathsOther } from './oaths-other.js';

export { paladin };

/** Клятвы по порядку книг. @type {any[]} */
export const paladinOaths = [...oathsPhb, ...oathsOther];
