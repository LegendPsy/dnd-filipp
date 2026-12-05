// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: texts/ru/features/index.js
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
export const featTexts = {
    ...classTexts, ...originsPhbTexts, ...originsXgeTexts, ...originsTceTexts, ...originsDsotdqTexts,
    ...backgroundsPhbTexts, ...racesPhbTexts,
};
export { metamagicTexts, surgeTexts, conditionTexts };
