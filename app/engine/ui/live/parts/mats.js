// МАТЕРИАЛЫ ПОД СТЕКЛОМ ПО ЧАСТЯМ (как устроено: index.js рядом). Новая часть: import * as имя from './имя-mats.js' и строка в списке.

import * as common from './common-mats.js';

/** @typedef {{MATS: Record<string, import('../glass-mats.js').Mat>}} MatPart */
/** @type {MatPart[]} */
export const PARTS = [
  common,
];
/** @type {Record<string, import('../glass-mats.js').Mat>} */
export const PART_MATS = Object.assign({}, ...PARTS.map((p) => p.MATS));
