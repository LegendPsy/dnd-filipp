// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/rolls.js
import * as common from './common-rolls.js';
import * as cantrips from './cantrips-rolls.js';
import * as circle1 from './circle1-rolls.js';
import * as warlock from './warlock-rolls.js';
import * as ranger from './ranger-rolls.js';
import * as druid from './druid-rolls.js';
import * as surgeA from './surge-a-rolls.js';
import * as bard from './bard-rolls.js';
import * as spells2b from './spells2b-rolls.js';
import * as spells2a from './spells2a-rolls.js';
import * as spells3a from './spells3a-rolls.js';
import * as spells1b from './spells1b-rolls.js';
import * as spells3b from './spells3b-rolls.js';
import * as spells5b from './spells5b-rolls.js';
import * as spells4b from './spells4b-rolls.js';
import * as spells2c from './spells2c-rolls.js';
import * as spells5a from './spells5a-rolls.js';
import * as sorcerer from './sorcerer-rolls.js';
import * as rogue from './rogue-rolls.js';
import * as meta from './meta-rolls.js';
import * as spells4a from './spells4a-rolls.js';
import * as barbarian from './barbarian-rolls.js';
import * as paladin from './paladin-rolls.js';
import * as fighter from './fighter-rolls.js';
import * as cleric2 from './cleric2-rolls.js';
import * as cleric from './cleric-rolls.js';
import * as maneuvers from './maneuvers-rolls.js';
import * as monk2 from './monk2-rolls.js';
import * as artificer from './artificer-rolls.js';
import * as wizard from './wizard-rolls.js';
import * as monk from './monk-rolls.js';
import * as items from './items-rolls.js';
import * as feats from './feats-rolls.js';
import * as spells6a from './spells6a-rolls.js';
import * as spells78 from './spells78-rolls.js';
import * as spells89 from './spells89-rolls.js';
import * as races from './races-rolls.js';
import * as races2 from './races2-rolls.js';
import * as races3 from './races3-rolls.js';
import * as items2 from './items2-rolls.js';
import * as spells67 from './spells67-rolls.js';
export const PARTS = [
    common,
    cantrips,
    circle1,
    warlock,
    ranger,
    druid,
    surgeA,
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
    sorcerer,
    rogue,
    meta,
    spells4a,
    barbarian,
    paladin,
    fighter,
    cleric2,
    cleric,
    maneuvers,
    monk2,
    artificer,
    wizard,
    monk,
    items,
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
export const PART_BOOK = Object.assign({}, ...PARTS.map((p) => p.BOOK));
export const PART_FORMS = Object.assign({}, ...PARTS.map((p) => p.FORMS));
export const PART_GROW = Object.assign({}, ...PARTS.map((p) => p.GROW));
export const PART_REDO = Object.assign({}, ...PARTS.map((p) => p.REDO));
export const PART_LESS = PARTS.flatMap((p) => p.LESS || []);
export const PART_GIFTS = Object.assign({}, ...PARTS.map((p) => p.GIFTS));
export const PART_META = Object.assign({}, ...PARTS.map((p) => p.META));
export const PART_DEED = PARTS.flatMap((p) => p.DEED || []);
export const partDeed = (S, o) => { var _a; for (const p of PARTS) {
    const hit = (_a = p.deed) === null || _a === void 0 ? void 0 : _a.call(p, S, o);
    if (hit)
        return hit;
} return undefined; };
