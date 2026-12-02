// Чародей целиком: класс и все восемь происхождений из официальных книг редакции 2014 на dnd.su
// («Книга игрока», «Руководство Занатара», «Котёл Таши», «Драконье копьё: Тень Королевы драконов»).
// Варианты метамагии — в rules/2014/options/metamagic.js. Заклинания — тред D2.

import { sorcerer } from './class.js';
import { draconicBloodline, wildMagic } from './origins-phb.js';
import { divineSoul, shadowMagic, stormSorcery } from './origins-xge.js';
import { aberrantMind, clockworkSoul } from './origins-tce.js';
import { lunarSorcery } from './origins-dsotdq.js';

export { sorcerer };

/** Восемь происхождений по порядку книг. @type {any[]} */
export const sorcererOrigins = [draconicBloodline, wildMagic, divineSoul, shadowMagic, stormSorcery, aberrantMind, clockworkSoul, lunarSorcery];
