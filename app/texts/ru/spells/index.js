// Тексты заклинаний: по файлу на круг, как правила в rules/2014/spells/.
import { textCantrips } from './cantrips.js';
import { textLevel1 } from './level1.js';
import { textLevel2 } from './level2.js';

/** @type {Record<string, import('../../types.js').SpellText>} */
export const spellTexts = { ...textCantrips, ...textLevel1, ...textLevel2 };
