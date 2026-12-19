// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/spells/index.js
import { cantrips } from './cantrips.js';
import { level1 } from './level1.js';
import { level2 } from './level2.js';
import { level3 } from './level3.js';
import { level4 } from './level4.js';
import { level5 } from './level5.js';
import { level6 } from './level6.js';
import { level7 } from './level7.js';
import { level8 } from './level8.js';
import { level9 } from './level9.js';
import { onMe } from './on-me.js';
import { twin } from './twin.js';
export const spells = [...cantrips, ...level1, ...level2, ...level3, ...level4, ...level5, ...level6, ...level7, ...level8, ...level9]
    .map((s) => (onMe[s.id] ? { ...s, on: onMe[s.id] } : s))
    .map((s) => (twin[s.id] !== undefined ? { ...s, twin: twin[s.id] } : s));
