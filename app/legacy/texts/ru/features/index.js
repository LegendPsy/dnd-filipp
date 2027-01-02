// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: texts/ru/features/index.js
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
import { classFeatTexts, CLASH_IDS } from './classes/index.js';
import { groupTexts } from './options/index.js';
export const featTexts = Object.assign({ ...classTexts, ...originsPhbTexts, ...originsXgeTexts, ...originsTceTexts, ...originsDsotdqTexts }, ...Object.values(classFeatTexts));
export const optionTexts = Object.assign({ ...metamagicTexts }, ...Object.values(groupTexts));
export const featText = (id, from) => (from && featTexts[`${from}:${id}`]) || featTexts[id] || (from && CLASH_IDS.includes(id) ? ofClass(id, from) : undefined);
function ofClass(id, cls) {
    const t = classFeatTexts[cls] || {}, k = Object.keys(t).find((x) => x.endsWith(`:${id}`));
    return k ? t[k] : undefined;
}
export { metamagicTexts, surgeTexts, surgeResults, surgeSkip, conditionTexts, talkHints };
