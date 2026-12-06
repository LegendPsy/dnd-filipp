// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/paladin/index.js
import { paladin } from './class.js';
import { oathsPhb } from './oaths-phb.js';
import { oathsOther } from './oaths-other.js';
export { paladin };
export const paladinOaths = [...oathsPhb, ...oathsOther];
