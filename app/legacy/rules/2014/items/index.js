// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/items/index.js
import { weapons } from './weapons.js';
import { armor } from './armor.js';
import { gear } from './gear.js';
import { tools } from './tools.js';
import { packs } from './packs.js';
import { magicItems } from './magic.js';
import { treasure } from './treasure.js';
import { gearMore } from './gear-more.js';
export const basicItems = [...weapons, ...armor, ...gear, ...tools, ...packs];
export const items = [...weapons, ...armor, ...gear, ...tools, ...packs, ...gearMore, ...treasure, ...magicItems];
