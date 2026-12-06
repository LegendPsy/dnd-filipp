// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/warlock/index.js
import { warlock } from './class.js';
import { patronsPhb } from './patrons-phb.js';
import { patronsOther } from './patrons-other.js';
export { warlock };
export const warlockPatrons = [...patronsPhb, ...patronsOther];
