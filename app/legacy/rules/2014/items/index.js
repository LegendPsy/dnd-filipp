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
import { USE } from './use.js';
const withUse = (list) => list.map((it) => {
    const u = USE[it.id];
    if (u)
        return { ...it, ...u };
    if (it.cat === 'potion' || it.cat === 'scroll' || it.cat === 'ammo') {
        return { ...it, when: 'carried', acts: [{ id: `${it.id}-use`, n: 'Использовать', cost: 'action', pay: [{ item: 1 }], note: 'что вещь делает, сказано в её описании; мастер решает остальное' }] };
    }
    return it;
});
export const basicItems = withUse([...weapons, ...armor, ...gear, ...tools, ...packs]);
export const items = withUse([...weapons, ...armor, ...gear, ...tools, ...packs, ...gearMore, ...treasure, ...magicItems]);
