// Колдун целиком: класс и потусторонние покровители из официальных книг редакции 2014.
// «Книга игрока» (Архифея, Исчадие, Великий Древний), Бессмертный (SCAG), Небожитель и Ведьмовской клинок (XGE),
// Глубинный и Гений (TCE), Нежить (VRGR). Всего девять.

import { warlock } from './class.js';
import { patronsPhb } from './patrons-phb.js';
import { patronsOther } from './patrons-other.js';

export { warlock };

/** Покровители по порядку книг. @type {any[]} */
export const warlockPatrons = [...patronsPhb, ...patronsOther];
