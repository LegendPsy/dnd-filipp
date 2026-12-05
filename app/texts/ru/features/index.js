// Тексты умений, вариантов, метамагии и таблицы волн чародея: по файлу на книгу, как правила в rules/2014/classes/sorcerer/.
import { classTexts } from './class.js';
import { metamagicTexts } from './metamagic.js';
import { originsPhbTexts } from './origins-phb.js';
import { originsXgeTexts } from './origins-xge.js';
import { originsTceTexts } from './origins-tce.js';
import { originsDsotdqTexts } from './origins-dsotdq.js';
import { surgeTexts } from './surge.js';
import { backgroundsPhbTexts } from './backgrounds-phb.js';
import { racesPhbTexts } from './races-phb.js';
import { conditionTexts } from './conditions.js';

/** Умения класса и происхождений, сами происхождения и их варианты выбора («умение/вариант»). */
/** @type {Record<string, import('../../types.js').FeatText>} */
export const featTexts = {
  ...classTexts, ...originsPhbTexts, ...originsXgeTexts, ...originsTceTexts, ...originsDsotdqTexts,
  ...backgroundsPhbTexts, ...racesPhbTexts,
};

export { metamagicTexts, surgeTexts, conditionTexts };
