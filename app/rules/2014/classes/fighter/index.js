// Воин целиком: класс и десять воинских архетипов из официальных книг редакции 2014 на dnd.su.
// «Книга игрока» (Чемпион, Мастер боевых искусств, Мистический рыцарь), «Руководство приключенца по Побережью Мечей»
// (Рыцарь пурпурного дракона), «Руководство Занатара» (Мистический лучник, Кавалерист, Самурай),
// «Руководство исследователя Уайлдмаунта» (Рыцарь эха), «Котёл Таши» (Пси-воин, Рыцарь рун).
// Боевые стили, приёмы, магические выстрелы и руны — варианты групп (rules/2014/options/).

import { fighter } from './class.js';
import { champion, battleMaster, eldritchKnight } from './archetypes-phb.js';
import { purpleDragonKnight, echoKnight } from './archetypes-scag-egw.js';
import { arcaneArcher, cavalier, samurai } from './archetypes-xge.js';
import { psiWarrior, runeKnight } from './archetypes-tce.js';

export { fighter };

/** Архетипы по порядку книг. @type {any[]} */
export const fighterArchetypes = [champion, battleMaster, eldritchKnight, purpleDragonKnight, arcaneArcher, cavalier, samurai, echoKnight, psiWarrior, runeKnight];
