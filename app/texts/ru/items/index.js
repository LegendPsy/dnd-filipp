// Свои тексты вещей (этап И5): по файлу на вид вещи. Ключ — id вещи из rules/2014/items/.
// Писались по смыслу английского оригинала и данных вещи, не копии dnd.su. Правила письма: texts/README.md, раздел «Вещи».

import { ringsAItemTexts } from './rings-a.js';
import { ringsBItemTexts } from './rings-b.js';
import { rodsWandsItemTexts } from './rods-wands.js';
import { staffsItemTexts } from './staffs.js';
import { potionsAItemTexts } from './potions-a.js';
import { potionsBItemTexts } from './potions-b.js';
import { scrollsItemTexts } from './scrolls.js';
import { wondrous1ItemTexts } from './wondrous-1.js';
import { wondrous2ItemTexts } from './wondrous-2.js';
import { wondrous3ItemTexts } from './wondrous-3.js';
import { wondrous4ItemTexts } from './wondrous-4.js';
import { wondrous5ItemTexts } from './wondrous-5.js';
import { wondrous6ItemTexts } from './wondrous-6.js';
import { wondrous7ItemTexts } from './wondrous-7.js';
import { wondrous8ItemTexts } from './wondrous-8.js';
import { wondrous9ItemTexts } from './wondrous-9.js';
import { wondrous10ItemTexts } from './wondrous-10.js';
import { wondrous11ItemTexts } from './wondrous-11.js';
import { wondrous12ItemTexts } from './wondrous-12.js';
import { wondrous13ItemTexts } from './wondrous-13.js';
import { wondrous14ItemTexts } from './wondrous-14.js';
import { wondrous15ItemTexts } from './wondrous-15.js';
import { wondrous16ItemTexts } from './wondrous-16.js';
import { wondrous17ItemTexts } from './wondrous-17.js';
import { wondrous18ItemTexts } from './wondrous-18.js';

/** @type {Record<string, import('../../types.js').ItemText>} */
export const itemTexts = {
  ...ringsAItemTexts,
  ...ringsBItemTexts,
  ...rodsWandsItemTexts,
  ...staffsItemTexts,
  ...potionsAItemTexts,
  ...potionsBItemTexts,
  ...scrollsItemTexts,
  ...wondrous1ItemTexts,
  ...wondrous2ItemTexts,
  ...wondrous3ItemTexts,
  ...wondrous4ItemTexts,
  ...wondrous5ItemTexts,
  ...wondrous6ItemTexts,
  ...wondrous7ItemTexts,
  ...wondrous8ItemTexts,
  ...wondrous9ItemTexts,
  ...wondrous10ItemTexts,
  ...wondrous11ItemTexts,
  ...wondrous12ItemTexts,
  ...wondrous13ItemTexts,
  ...wondrous14ItemTexts,
  ...wondrous15ItemTexts,
  ...wondrous16ItemTexts,
  ...wondrous17ItemTexts,
  ...wondrous18ItemTexts,
};

/** Текст вещи по id (или undefined, если ещё не написан). @param {string} id */
export const itemText = (id) => itemTexts[id];
