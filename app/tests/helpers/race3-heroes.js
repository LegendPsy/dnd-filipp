// Герой с умением расы: для проверок эффектов рас (третья часть, порция 6.7) и для общей страницы показа.
import { raceHero } from './race-heroes.js';

/** @param {string} race @param {any} [o] */
const of = (race, o) => () => raceHero(race, o);
const auto = of('autognome'), had = of('hadozee'), plas = of('plasmoid'), hob = of('hobgoblin-2022'), gith = of('githyanki-2022'), astral = of('astral-elf');
const elf = of('eladrin-2022');

/** Имя дела → герой, у которого оно есть. @type {Record<string, () => any>} */
export const WHO = {
  'forceful-presence': of('dragonborn-draconblood'), 'starlight-step': astral, 'astral-trance-skill': astral, 'astral-trance-tool': astral,
  'built-for-success': auto, 'healing-machine': auto, 'astral-spark': of('giff'), 'dexterous-feet': had, glide: had, 'hadozee-dodge': had,
  'shape-self': plas, 'shape-self-pseudopod': plas, 'chameleon-carapace': of('thri-kreen'), 'svirfneblin-camouflage': of('deep-gnome-2022'),
  'eladrin-season-2022': elf, 'eladrin-22-trance': elf, 'fey-step-2022': elf, 'sea-elf-22-trance': of('sea-elf-2022'), 'shadar-kai-22-trance': of('shadar-kai-2022'),
  'astral-knowledge-skill': gith, 'astral-knowledge-tool': gith, 'fey-gift': hob, 'fey-gift-hospitality': hob, 'fey-gift-passage': hob, 'fey-gift-spite': hob, 'fortune-from-the-many': hob,
  'kenku-recall': of('kenku-2022'), 'draconic-cry': of('kobold-2022'), 'adrenaline-rush': of('orc-2022'),
};
