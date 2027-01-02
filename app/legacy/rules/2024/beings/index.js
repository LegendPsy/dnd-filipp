// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2024/beings/index.js
import { being } from './make.js';
import { beasts } from './beasts.js';
import { celestials } from './celestials.js';
import { elementals } from './elementals.js';
import { fey } from './fey.js';
import { fiends } from './fiends.js';
import { folk } from './folk.js';
import { made } from './made.js';
import { undead } from './undead.js';
const SHORT = [...beasts, ...undead, ...fey, ...elementals, ...fiends, ...celestials, ...made, ...folk];
export function secondBeings(first) {
    const was = new Map(first.map((x) => [x.id, x]));
    return SHORT.map((x) => being(x, was.get(x.alt)));
}
