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

/** Обычное снаряжение книги игрока (E4) без вещей этапа И. @type {any[]} */
export const basicItems = [...weapons, ...armor, ...gear, ...tools, ...packs];

/** @type {any[]} */
export const items = [...weapons, ...armor, ...gear, ...tools, ...packs, ...gearMore, ...treasure, ...magicItems];
