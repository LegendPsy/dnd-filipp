// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/index.js
import * as first from '../holds/first.js';
export const PARTS = [
    first,
];
export const HOLDS = Object.assign({}, ...PARTS.map((p) => p.HOLDS));
export const PART_WAYS = Object.assign({}, ...PARTS.map((p) => p.WAYS));
