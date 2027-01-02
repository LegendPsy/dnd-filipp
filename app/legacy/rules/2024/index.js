// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2024/index.js
import { feats } from './feats/index.js';
import { options24 } from './options.js';
import { items } from './items.js';
export { creatures } from './creatures.js';
export { needs24 } from './forms.js';
import { rule } from './rule.js';
import { spells } from './spells/index.js';
import { wildMagic24 } from './wild-magic.js';
export const R24 = { feat: feats, opt: options24, sub: { 'wild-magic': wildMagic24 }, item: items, spell: spells, rule };
export { SAME24 } from './same.js';
export const TIED = [['feat:lightly-armored', 'feat:moderately-armored'], ['feat:weapon-master', 'rule:mastery']];
