import { blade, chance, cloth, curse, drink, handle, machine, pour, shellUp, toss } from './items-a.js';
/** @type {Record<string, {tile?: [import('../ways.js').Way, number], guard?: (thing: any) => import('./index.js').Guard}>} */
export const KINS = {
  'механизм щёлкнул и пошёл': { tile: [machine, 1400] },
  'бросили или рассыпали': { tile: [toss, 1500] },
  'клинок отозвался': { tile: [blade, 1320] },
  'порошок или склянка': { tile: [pour, 1520] },
  'выпили, съели, намазали': { tile: [drink, 1430] },
  'предмет сработал в руке': { tile: [handle, 1260] },
  'ткань и кожа взмахнули': { tile: [cloth, 1360] },
  'случайность: карта, зуб, находка': { tile: [chance, 1570] },
  'наложила беду на врага': { tile: [curse, 1490] },
  'включилась и держит защиту': { tile: [shellUp, 1410] },
};
