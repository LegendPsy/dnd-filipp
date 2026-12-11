// Обычное снаряжение редакции 2014 как данные (тред E4): оружие, доспехи, снаряжение, инструменты, наборы.
// Этап И1: волшебные вещи всех книг 2014 (magic.js), сокровища (treasure.js), обычные вещи других книг (gear-more.js).

import { weapons } from './weapons.js';
import { armor } from './armor.js';
import { gear } from './gear.js';
import { tools } from './tools.js';
import { packs } from './packs.js';
import { magicItems } from './magic.js';
import { treasure } from './treasure.js';
import { gearMore } from './gear-more.js';
import { USE } from './use.js';

/**
 * Расходники (этап И8): действия «выпить», «прочесть», «применить» из use.js ложатся на записи вещей. Зелье, свиток или боеприпас,
 * которому особого действия не писали, получает общую кнопку «Использовать»: штука уходит, а что вещь делает, мастер решает по описанию.
 * @param {any[]} list @returns {any[]}
 */
const withUse = (list) => list.map((it) => {
  const u = USE[it.id];
  if (u) return { ...it, ...u };
  if (it.cat === 'potion' || it.cat === 'scroll' || it.cat === 'ammo') {
    return { ...it, when: 'carried', acts: [{ id: `${it.id}-use`, n: 'Использовать', cost: 'action', pay: [{ item: 1 }], note: 'что вещь делает, сказано в её описании; мастер решает остальное' }] };
  }
  return it;
});

/** Обычное снаряжение книги игрока (E4) без вещей этапа И. @type {any[]} */
export const basicItems = withUse([...weapons, ...armor, ...gear, ...tools, ...packs]);

/** @type {any[]} */
export const items = withUse([...weapons, ...armor, ...gear, ...tools, ...packs, ...gearMore, ...treasure, ...magicItems]);
