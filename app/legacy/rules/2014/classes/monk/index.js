// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/monk/index.js
import { monk } from './class.js';
import { traditionsPhb } from './traditions-phb.js';
import { traditionsOther } from './traditions-other.js';
export { monk };
export const monkTraditions = [...traditionsPhb, ...traditionsOther];
