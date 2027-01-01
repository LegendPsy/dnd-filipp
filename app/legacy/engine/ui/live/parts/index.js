// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/index.js
import * as first from '../holds/first.js';
import * as cantrips from './cantrips.js';
import * as circle1 from './circle1.js';
import * as rogue from './rogue.js';
import * as warlock from './warlock.js';
import * as ranger from './ranger.js';
import * as druid from './druid.js';
import * as surgeA from './surge-a.js';
import * as bard from './bard.js';
import * as surgeB from './surge-b.js';
import * as spells2b from './spells2b.js';
import * as spells2a from './spells2a.js';
import * as spells3a from './spells3a.js';
import * as spells1b from './spells1b.js';
import * as spells3b from './spells3b.js';
import * as spells5b from './spells5b.js';
import * as spells4b from './spells4b.js';
import * as spells2c from './spells2c.js';
import * as spells5a from './spells5a.js';
import * as sorcerer from './sorcerer.js';
import * as meta from './meta.js';
import * as spells4a from './spells4a.js';
import * as cleric from './cleric.js';
import * as barbarian from './barbarian.js';
import * as paladin from './paladin.js';
import * as fighter from './fighter.js';
import * as cleric2 from './cleric2.js';
import * as maneuvers from './maneuvers.js';
import * as monk2 from './monk2.js';
import * as artificer from './artificer.js';
import * as wizard from './wizard.js';
import * as monk from './monk.js';
import * as feats from './feats.js';
import * as spells6a from './spells6a.js';
import * as spells78 from './spells78.js';
import * as spells89 from './spells89.js';
import * as races from './races.js';
import * as races2 from './races2.js';
import * as races3 from './races3.js';
import * as items2 from './items2.js';
import * as spells67 from './spells67.js';
export const PARTS = [
    first,
    cantrips,
    circle1,
    warlock,
    ranger,
    druid,
    surgeA,
    bard,
    rogue,
    surgeB,
    spells2b,
    spells2a,
    spells3a,
    spells1b,
    spells3b,
    spells5b,
    spells4b,
    spells2c,
    spells5a,
    sorcerer,
    meta,
    spells4a,
    cleric,
    barbarian,
    paladin,
    fighter,
    cleric2,
    maneuvers,
    monk2,
    artificer,
    wizard,
    monk,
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
export const HOLDS = Object.assign({}, ...PARTS.map((p) => p.HOLDS));
export const PART_WAYS = Object.assign({}, ...PARTS.map((p) => p.WAYS));
export const PART_ROWS = Object.assign({}, ...PARTS.map((p) => p.ROWS));
export const PART_GUARDS = Object.assign({}, ...PARTS.map((p) => p.GUARDS));
export const PART_AFTER = new Set(PARTS.flatMap((p) => p.AFTER || []));
