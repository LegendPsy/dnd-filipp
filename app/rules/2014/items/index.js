// Обычное снаряжение редакции 2014 как данные (тред E4): оружие, доспехи, снаряжение, инструменты, наборы.
// Волшебные вещи сюда не входят (отдельный этап); исключение — зелье лечения, его строка есть в таблице снаряжения книги.

import { weapons } from './weapons.js';
import { armor } from './armor.js';
import { gear } from './gear.js';
import { tools } from './tools.js';
import { packs } from './packs.js';

/** @type {any[]} */
export const items = [...weapons, ...armor, ...gear, ...tools, ...packs];
