// Знаки рас на кнопках («бесплатный раз от расы»): какая раса какой знак носит. Рисунки стоят на общей картинке (sign-art.js,
// markSvg), одной на все скины. Исходные рисунки: game-icons.net, CC BY 3.0, авторы в app/icons/CREDITS.md.
import { markSvg } from './sign-art.js';

/** Раса (id, начало id подрасы/варианта) → знак. Порядок важен: «half-elf» раньше «elf». */
const BY = /** @type {Array<[string, string]>} */ ([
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

/** SVG-знак расы героя (запасной — человек). @param {string | undefined} race */
export function raceGlyph(race) {
  const hit = BY.find(([k]) => race === k || race?.startsWith(k + '-'));
  return markSvg(`race-${hit ? hit[1] : 'person'}`);
}
