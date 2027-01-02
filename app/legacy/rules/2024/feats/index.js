// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2024/feats/index.js
import { au } from './au.js';
import { efa } from './efa.js';
import { frhof } from './frhof.js';
import { phb } from './phb.js';
import { phbNew } from './phb-new.js';
import { rhw } from './rhw.js';
export const feats = { ...phb, ...phbNew, ...efa, ...frhof, ...au, ...rhw };
