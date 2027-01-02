// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2024/index.js
import { feats } from './feats.js';
import { rule } from './rule.js';
import { wildMagic24 } from './wild-magic.js';
export const R24 = { feat: feats, sub: { 'wild-magic': wildMagic24 }, rule };
export const TIED = [['feat:lightly-armored', 'feat:moderately-armored']];
