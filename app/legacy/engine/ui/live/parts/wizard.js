// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/wizard.js
import * as schools from './wizard-schools.js';
import * as orders from './wizard-orders.js';
import * as dunamis from './wizard-dunamis.js';
export const HOLDS = { 'minor-alchemy': schools.minorAlchemy, 'adjust-density': dunamis.density, 'event-horizon': dunamis.horizon };
export const WAYS = {
    'illusory-self': [schools.illusorySelf, 2810], 'illusory-reality': [schools.illusoryReality, 3280],
    'grim-harvest': [schools.grimHarvest, 2530], 'command-undead': [schools.commandUndead, 3360],
    'transmuters-stone': [schools.transmutersStone, 2590], 'mm-transmuters-stone': [schools.transmutersStone, 2590], 'master-transmuter': [schools.greatChange, 3040], 'master-transmuter-panacea': [schools.panacea, 2910], 'master-transmuter-life': [schools.lifeBack, 3110], 'master-transmuter-youth': [schools.youthBack, 3260],
    'arcane-deflection': [orders.deflection, 2190], bladesong: [orders.bladesong, 2960],
    'wizardly-quill': [orders.wizardlyQuill, 3060], 'awakened-ritual': [orders.awakenedRitual, 2770], 'manifest-mind': [orders.manifestMind, 3360], 'manifest-mind-cast': [orders.mindCast, 2160], 'mm-manifest-mind-cast': [orders.mindCast, 2160], 'master-scrivener': [orders.masterScrivener, 3210],
    'chronal-shift': [dunamis.otherRoll, 2960], 'momentary-stasis': [dunamis.stasis, 3030], 'arcane-abeyance': [dunamis.abeyance, 2990], 'convergent-future': [dunamis.convergent, 3260],
};
export const GUARDS = { 'song-of-defense': orders.songGuard };
