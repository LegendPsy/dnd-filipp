// Тексты вариантов групп (боевые стили, приёмы, выстрелы, руны, воззвания, дары договора, дисциплины, вливания).
// Метамагия лежит отдельно в ../metamagic.js. Ключ — id варианта, у всех групп id разные.
import { fightingStyleTexts } from './fighting-styles.js';
import { maneuverTexts } from './maneuvers.js';
import { arcaneShotTexts } from './arcane-shots.js';
import { runeTexts } from './runes.js';
import { invocationTexts } from './invocations.js';
import { pactBoonTexts } from './pact-boons.js';
import { disciplineTexts } from './elemental-disciplines.js';
import { infusionTexts } from './infusions.js';

/** Тексты по группам: ключ — имя файла группы в rules/2014/options/. @type {Record<string, Record<string, import('../../../types.js').FeatText>>} */
export const groupTexts = {
  'fighting-styles': fightingStyleTexts, maneuvers: maneuverTexts, 'arcane-shots': arcaneShotTexts, runes: runeTexts,
  invocations: invocationTexts, 'pact-boons': pactBoonTexts, 'elemental-disciplines': disciplineTexts, infusions: infusionTexts,
};
