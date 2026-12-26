// МАТЕРИАЛЫ ПОД СТЕКЛОМ ПО ЧАСТЯМ (как устроено: index.js рядом). Новая часть: import * as имя from './имя-mats.js' и строка в списке.

import * as common from './common-mats.js';
import * as cantrips from './cantrips-mats.js';
import * as circle1 from './circle1-mats.js';
import * as bard from './bard-mats.js';
import * as rogue from './rogue-mats.js';
import * as warlock from './warlock-mats.js';
import * as ranger from './ranger-mats.js';
import * as druid from './druid-mats.js';
import * as sorcerer from './sorcerer-mats.js';

/** @typedef {{MATS: Record<string, import('../glass-mats.js').Mat>}} MatPart */
/** @type {MatPart[]} */
export const PARTS = [
  common,
  cantrips,
  circle1,
  bard,
  rogue,
  warlock,
  ranger,
  druid,
  sorcerer,
];
/** @type {Record<string, import('../glass-mats.js').Mat>} */
export const PART_MATS = Object.assign({}, ...PARTS.map((p) => p.MATS));
