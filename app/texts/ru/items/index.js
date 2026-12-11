// Свои тексты вещей (этап И5): по файлу на вид вещи. Ключ — id вещи из rules/2014/items/.
// Писались по смыслу английского оригинала и данных вещи, не копии dnd.su. Правила письма: texts/README.md, раздел «Вещи».

import { ringsAItemTexts } from './rings-a.js';
import { ringsBItemTexts } from './rings-b.js';
import { rodsWandsItemTexts } from './rods-wands.js';
import { staffsItemTexts } from './staffs.js';
import { potionsAItemTexts } from './potions-a.js';
import { potionsBItemTexts } from './potions-b.js';
import { scrollsItemTexts } from './scrolls.js';

/** @type {Record<string, import('../../types.js').ItemText>} */
export const itemTexts = {
  ...ringsAItemTexts,
  ...ringsBItemTexts,
  ...rodsWandsItemTexts,
  ...staffsItemTexts,
  ...potionsAItemTexts,
  ...potionsBItemTexts,
  ...scrollsItemTexts,
};

/** Текст вещи по id (или undefined, если ещё не написан). @param {string} id */
export const itemText = (id) => itemTexts[id];
