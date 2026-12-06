// Тексты умений двенадцати классов (кроме чародея: он в ../class.js и ../origins-*.js), по файлу на класс.
// Ключи: id умения; id подкласса; «умение/вариант» для выбора внутри умения.
// Если один id означает разное у разных владельцев (CLASH_IDS), ключ «владелец:id», где владелец — id класса или подкласса
// (у самого подкласса с таким id владелец — его класс: «wizard:war-magic»).
import { artificerTexts } from './artificer.js';
import { barbarianTexts } from './barbarian.js';
import { bardTexts } from './bard.js';
import { clericTexts } from './cleric.js';
import { druidTexts } from './druid.js';
import { fighterTexts } from './fighter.js';
import { monkTexts } from './monk.js';
import { paladinTexts } from './paladin.js';
import { rangerTexts } from './ranger.js';
import { rogueTexts } from './rogue.js';
import { warlockTexts } from './warlock.js';
import { wizardTexts } from './wizard.js';

/** Тексты по классам: ключ — id класса. @type {Record<string, Record<string, import('../../../types.js').FeatText>>} */
export const classFeatTexts = {
  artificer: artificerTexts, barbarian: barbarianTexts, bard: bardTexts, cleric: clericTexts, druid: druidTexts, fighter: fighterTexts,
  monk: monkTexts, paladin: paladinTexts, ranger: rangerTexts, rogue: rogueTexts, warlock: warlockTexts, wizard: wizardTexts,
};

/** id умений, которые у разных классов значат разное: их тексты лежат под ключом «владелец:id». */
export const CLASH_IDS = ['timeless-body', 'lands-stride', 'death-strike', 'psychic-blades', 'war-magic'];
