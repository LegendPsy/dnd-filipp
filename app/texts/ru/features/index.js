// Тексты умений: чародей (class.js, origins-*.js, метамагия, волны) и остальные двенадцать классов (classes/), варианты групп (options/).
import { classTexts } from './class.js';
import { metamagicTexts } from './metamagic.js';
import { originsPhbTexts } from './origins-phb.js';
import { originsXgeTexts } from './origins-xge.js';
import { originsTceTexts } from './origins-tce.js';
import { originsDsotdqTexts } from './origins-dsotdq.js';
import { surgeTexts } from './surge.js';
import { surgeResults, surgeSkip } from './surge-results.js';
import { talkHints } from './talk.js';
import { conditionTexts } from './conditions.js';
import { classFeatTexts } from './classes/index.js';
import { groupTexts } from './options/index.js';

/** Умения классов и подклассов, сами подклассы и их варианты выбора («умение/вариант»). */
/** @type {Record<string, import('../../types.js').FeatText>} */
export const featTexts = Object.assign(
  { ...classTexts, ...originsPhbTexts, ...originsXgeTexts, ...originsTceTexts, ...originsDsotdqTexts },
  ...Object.values(classFeatTexts),
);

/** Варианты групп: метамагия, боевые стили, приёмы, выстрелы, руны, воззвания, дары, дисциплины, вливания. Ключ — id варианта. */
/** @type {Record<string, import('../../types.js').FeatText>} */
export const optionTexts = Object.assign({ ...metamagicTexts }, ...Object.values(groupTexts));

/**
 * Текст умения с учётом владельца: у id, которые у разных классов значат разное, ключ «владелец:id».
 * @param {string} id @param {string} [from] id класса или подкласса
 */
export const featText = (id, from) => (from && featTexts[`${from}:${id}`]) || featTexts[id];

export { metamagicTexts, surgeTexts, surgeResults, surgeSkip, conditionTexts, talkHints };
