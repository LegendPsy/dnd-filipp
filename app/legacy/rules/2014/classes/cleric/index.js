// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/cleric/index.js
import { cleric } from './class.js';
import { domainsPhb } from './domains-phb.js';
import { domainsOther } from './domains-other.js';
export { cleric };
export const clericDomains = [...domainsPhb, ...domainsOther];
