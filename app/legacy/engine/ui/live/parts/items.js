// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/items.js
import { awake, book, flight, fold, gem, intercept, mail, plateGuard, refill } from './items-b.js';
import { bellows, chord, lunge, scroll, sight, staff, summon, unseen } from './items-c.js';
import { blade, chance, cloth, curse, drink, handle, machine, pour, shellUp, toss } from './items-a.js';
export const KINS = {
    'механизм щёлкнул и пошёл': { tile: [machine, 2840] },
    'бросили или рассыпали': { tile: [toss, 2920] },
    'клинок отозвался': { tile: [blade, 2940] },
    'порошок или склянка': { tile: [pour, 3030] },
    'выпили, съели, намазали': { tile: [drink, 2880] },
    'предмет сработал в руке': { tile: [handle, 2650] },
    'ткань и кожа взмахнули': { tile: [cloth, 2720] },
    'случайность: карта, зуб, находка': { tile: [chance, 3420] },
    'наложила беду на врага': { tile: [curse, 2900] },
    'включилась и держит защиту': { tile: [shellUp, 2800] },
    'вещь защитила': { tile: [intercept, 2260], guard: plateGuard },
    'камень или украшение зажглось': { tile: [gem, 3090] },
    'вернула запас': { tile: [refill, 2700] },
    'лечит или снимает беду': {},
    'книга или карта раскрылась': { tile: [book, 2990] },
    'полёт': { tile: [flight, 2850] },
    'перенос в другое место': { tile: [fold, 3350] },
    'фигурка или кость ожила': { tile: [awake, 2920] },
    'доспех отозвался': { tile: [mail, 2950] },
    'усилила заклинание': { tile: [bellows, 2870] },
    'призвали помощника': { tile: [summon, 3200] },
    'инструмент зазвучал волной': { tile: [chord, 2690] },
    'особое зрение': { tile: [sight, 3280] },
    'посох или жезл ударил светом': { tile: [staff, 2900] },
    'невидимость': { tile: [unseen, 3020] },
    'особый удар оружием': { tile: [lunge, 2900] },
    'прочитали свиток, он рассыпался': { tile: [scroll, 3140] },
    'вмешалась в бросок': {},
};
