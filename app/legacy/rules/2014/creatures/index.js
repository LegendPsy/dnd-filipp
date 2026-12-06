// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/creatures/index.js
import { beasts } from './beasts.js';
import { srdOther } from './srd-other.js';
import { summoned } from './summoned.js';
import { companions } from './companions.js';
export const creatures = [...beasts, ...srdOther, ...summoned, ...companions];
