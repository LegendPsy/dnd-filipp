// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/barbarian/index.js
import { barbarian } from './class.js';
import { berserker, totemWarrior } from './paths-phb.js';
import { pathsOther } from './paths-other.js';
export { barbarian };
export const barbarianPaths = [berserker, totemWarrior, ...pathsOther];
