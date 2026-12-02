// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: texts/ru/spells/index.js
import { textCantrips } from './cantrips.js';
import { textLevel1 } from './level1.js';
import { textLevel2 } from './level2.js';
import { textLevel3 } from './level3.js';
import { textLevel4 } from './level4.js';
import { textLevel5 } from './level5.js';
import { textLevel6 } from './level6.js';
import { textLevel7 } from './level7.js';
import { textLevel8 } from './level8.js';
import { textLevel9 } from './level9.js';
export const spellTexts = {
    ...textCantrips, ...textLevel1, ...textLevel2,
    ...textLevel3, ...textLevel4, ...textLevel5, ...textLevel6, ...textLevel7, ...textLevel8, ...textLevel9,
};
