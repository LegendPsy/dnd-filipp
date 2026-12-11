// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: texts/ru/items/index.js
import { ringsAItemTexts } from './rings-a.js';
import { ringsBItemTexts } from './rings-b.js';
import { rodsWandsItemTexts } from './rods-wands.js';
import { staffsItemTexts } from './staffs.js';
import { potionsAItemTexts } from './potions-a.js';
import { potionsBItemTexts } from './potions-b.js';
import { scrollsItemTexts } from './scrolls.js';
export const itemTexts = {
    ...ringsAItemTexts,
    ...ringsBItemTexts,
    ...rodsWandsItemTexts,
    ...staffsItemTexts,
    ...potionsAItemTexts,
    ...potionsBItemTexts,
    ...scrollsItemTexts,
};
export const itemText = (id) => itemTexts[id];
