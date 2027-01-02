// @ts-check
// ВТОРЫЕ ВЕРСИИ СУЩЕСТВ («Бестиарий» 2024). Кого из двух зовут, решает заклинание или умение (rules/table.js, engine/format/kin.js).
// Духи призыва, которых зовёт ровно одно заклинание, живут проще: правкой в ../creatures.js.
import { being } from './make.js';
import { beasts } from './beasts.js';
import { celestials } from './celestials.js';
import { elementals } from './elementals.js';
import { fey } from './fey.js';
import { fiends } from './fiends.js';
import { folk } from './folk.js';
import { made } from './made.js';
import { undead } from './undead.js';

const SHORT = [...beasts, ...undead, ...fey, ...elementals, ...fiends, ...celestials, ...made, ...folk];

/** Полные записи вторых версий. @param {any[]} first существа первой версии */
export function secondBeings(first) {
  const was = new Map(first.map((x) => [x.id, x]));
  return SHORT.map((x) => being(x, was.get(x.alt)));
}
