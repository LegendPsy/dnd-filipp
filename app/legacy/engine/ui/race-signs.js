// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/race-signs.js
import { markSvg } from './sign-art.js';
const BY = ([
    ['tiefling', 'bull-horns'],
    ['half-elf', 'woman-elf-face'],
    ['elf', 'elf-ear'],
    ['astral-elf', 'elf-ear'],
    ['eladrin', 'elf-ear'],
    ['sea-elf', 'elf-ear'],
    ['shadar-kai', 'elf-ear'],
    ['dwarf', 'dwarf-face'],
    ['duergar', 'dwarf-face'],
    ['halfling', 'hood'],
    ['gnome', 'bad-gnome'],
    ['deep-gnome', 'bad-gnome'],
    ['autognome', 'bad-gnome'],
    ['dragonborn', 'dragon-head'],
    ['half-orc', 'orc-head'],
    ['orc', 'orc-head'],
    ['aasimar', 'angel-wings'],
    ['firbolg', 'tree-face'],
    ['goliath', 'mountain-climbing'],
    ['triton', 'trident'],
    ['bugbear', 'goblin-head'],
    ['hobgoblin', 'goblin-head'],
    ['goblin', 'goblin-head'],
    ['yuan-ti', 'cobra'],
    ['genasi', 'fire'],
    ['vedalken', 'brain'],
    ['gith', 'brain'],
    ['leonin', 'lion'],
    ['tabaxi', 'cat'],
    ['shifter', 'wolf-head'],
    ['fairy', 'fairy-wings'],
    ['harengon', 'rabbit'],
    ['dhampir', 'vampire-dracula'],
    ['hexblood', 'witch-face'],
    ['reborn', 'ghost'],
    ['kender', 'hood'],
    ['human', 'person'],
]);
export function raceGlyph(race) {
    const hit = BY.find(([k]) => race === k || (race === null || race === void 0 ? void 0 : race.startsWith(k + '-')));
    return markSvg(`race-${hit ? hit[1] : 'person'}`);
}
