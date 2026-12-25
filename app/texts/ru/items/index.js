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
import { gearMagic1ItemTexts } from './gear-magic-1.js';
import { gearMagic2ItemTexts } from './gear-magic-2.js';
import { gearMagic3ItemTexts } from './gear-magic-3.js';
import { gearMagic4ItemTexts } from './gear-magic-4.js';
import { gearMagic5ItemTexts } from './gear-magic-5.js';
import { gearMagic6ItemTexts } from './gear-magic-6.js';
import { gearMagic7ItemTexts } from './gear-magic-7.js';
import { gearMagic8ItemTexts } from './gear-magic-8.js';
import { gearMagic9ItemTexts } from './gear-magic-9.js';
import { gearMagic10ItemTexts } from './gear-magic-10.js';
import { gearMagic11ItemTexts } from './gear-magic-11.js';
import { gearD1ItemTexts } from './gearD-1.js';
import { gearD2ItemTexts } from './gearD-2.js';
import { gearD3ItemTexts } from './gearD-3.js';
import { gearD4ItemTexts } from './gearD-4.js';
import { gearD5ItemTexts } from './gearD-5.js';
import { gearD6ItemTexts } from './gearD-6.js';
import { gearD7ItemTexts } from './gearD-7.js';
import { gearD8ItemTexts } from './gearD-8.js';
import { gearD9ItemTexts } from './gearD-9.js';
import { treasureE1ItemTexts } from './treasureE-1.js';
import { treasureE2ItemTexts } from './treasureE-2.js';
import { treasureE3ItemTexts } from './treasureE-3.js';
import { treasureE4ItemTexts } from './treasureE-4.js';
import { treasureE5ItemTexts } from './treasureE-5.js';
import { treasureE6ItemTexts } from './treasureE-6.js';
import { advF1ItemTexts } from './advF-1.js';
import { advF2ItemTexts } from './advF-2.js';
import { advF3ItemTexts } from './advF-3.js';
import { advF4ItemTexts } from './advF-4.js';
import { advF5ItemTexts } from './advF-5.js';
import { advF6ItemTexts } from './advF-6.js';
import { lateItemTexts } from './late.js';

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
  ...gearMagic1ItemTexts,
  ...gearMagic2ItemTexts,
  ...gearMagic3ItemTexts,
  ...gearMagic4ItemTexts,
  ...gearMagic5ItemTexts,
  ...gearMagic6ItemTexts,
  ...gearMagic7ItemTexts,
  ...gearMagic8ItemTexts,
  ...gearMagic9ItemTexts,
  ...gearMagic10ItemTexts,
  ...gearMagic11ItemTexts,
  ...gearD1ItemTexts,
  ...gearD2ItemTexts,
  ...gearD3ItemTexts,
  ...gearD4ItemTexts,
  ...gearD5ItemTexts,
  ...gearD6ItemTexts,
  ...gearD7ItemTexts,
  ...gearD8ItemTexts,
  ...gearD9ItemTexts,
  ...treasureE1ItemTexts,
  ...treasureE2ItemTexts,
  ...treasureE3ItemTexts,
  ...treasureE4ItemTexts,
  ...treasureE5ItemTexts,
  ...treasureE6ItemTexts,
  ...advF1ItemTexts,
  ...advF2ItemTexts,
  ...advF3ItemTexts,
  ...advF4ItemTexts,
  ...advF5ItemTexts,
  ...advF6ItemTexts,
  ...lateItemTexts,
};

/** Текст вещи по id (или undefined, если ещё не написан). @param {string} id */
export const itemText = (id) => itemTexts[id];
