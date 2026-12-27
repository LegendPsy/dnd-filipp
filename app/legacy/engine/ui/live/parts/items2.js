// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/items2.js
import * as blades from './items2-blades.js';
import * as feats from './items2-feats.js';
import * as field from './items2-field.js';
import * as things from './items2-things.js';
export const WAYS = { ...field.WAYS, ...things.WAYS, ...blades.WAYS, ...feats.WAYS };
