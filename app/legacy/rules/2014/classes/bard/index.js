// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/bard/index.js
import { bard } from './class.js';
import { collegesPhb } from './colleges-phb.js';
import { collegesOther } from './colleges-other.js';
export { bard };
export const bardColleges = [...collegesPhb, ...collegesOther];
