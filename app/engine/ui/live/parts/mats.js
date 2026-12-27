// МАТЕРИАЛЫ ПОД СТЕКЛОМ ПО ЧАСТЯМ (как устроено: index.js рядом). Новая часть: import * as имя from './имя-mats.js' и строка в списке.

import * as common from './common-mats.js';
import * as cantrips from './cantrips-mats.js';
import * as circle1 from './circle1-mats.js';
import * as warlock from './warlock-mats.js';
import * as ranger from './ranger-mats.js';
import * as druid from './druid-mats.js';
import * as sorcerer from './sorcerer-mats.js';
import * as bard from './bard-mats.js';
import * as spells2b from './spells2b-mats.js';
import * as spells2a from './spells2a-mats.js';
import * as spells3a from './spells3a-mats.js';
import * as spells1b from './spells1b-mats.js';
import * as spells3b from './spells3b-mats.js';
import * as spells5b from './spells5b-mats.js';
import * as spells4b from './spells4b-mats.js';
import * as spells2c from './spells2c-mats.js';
import * as spells5a from './spells5a-mats.js';
import * as rogue from './rogue-mats.js';
import * as meta from './meta-mats.js';
import * as spells4a from './spells4a-mats.js';
import * as barbarian from './barbarian-mats.js';
import * as paladin from './paladin-mats.js';
import * as monk from './monk-mats.js';
import * as fighter from './fighter-mats.js';
import * as cleric2 from './cleric2-mats.js';
import * as cleric from './cleric-mats.js';
import * as maneuvers from './maneuvers-mats.js';
import * as monk2 from './monk2-mats.js';
import * as artificer from './artificer-mats.js';
import * as wizard from './wizard-mats.js';
import * as feats from './feats-mats.js';
import * as spells6a from './spells6a-mats.js';
import * as spells78 from './spells78-mats.js';
import * as spells89 from './spells89-mats.js';
import * as races from './races-mats.js';
import * as races2 from './races2-mats.js';
import * as races3 from './races3-mats.js';
import * as items2 from './items2-mats.js';
import * as spells67 from './spells67-mats.js';

/** @typedef {{MATS: Record<string, import('../glass-mats.js').Mat>}} MatPart */
/** @type {MatPart[]} */
export const PARTS = [
  common,
  cantrips,
  circle1,
  warlock,
  ranger,
  druid,
  sorcerer,
  bard,
  spells2b,
  spells2a,
  spells3a,
  spells1b,
  spells3b,
  spells5b,
  spells4b,
  spells2c,
  spells5a,
  rogue,
  meta,
  spells4a,
  barbarian,
  paladin,
  monk,
  fighter,
  cleric2,
  cleric,
  maneuvers,
  monk2,
  artificer,
  wizard,
  feats,
  spells6a,
  spells78,
  spells89,
  races,
  races2,
  races3,
  items2,
  spells67,
];
/** @type {Record<string, import('../glass-mats.js').Mat>} */
export const PART_MATS = Object.assign({}, ...PARTS.map((p) => p.MATS));
