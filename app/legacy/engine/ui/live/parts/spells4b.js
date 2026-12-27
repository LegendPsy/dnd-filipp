// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells4b.js
import { giantBugs } from './beast-calls.js';
import { crestSteed } from './crest.js';
import { arcaneEye, blackTentacles, faithfulHound, greaterDemon, guardianOfFaith, minorElementals, speedyCourier, summonConstruct } from './spells4b-call.js';
import { auraOfLife, auraOfPurity, controlWater, fireShield, phantasmalKiller, privateSanctum, resilientSphere, shadowOfMoil, staggeringSmite } from './spells4b-field.js';
import { deathWard, divination, fabricate, secretChest, stoneShape } from './spells4b-craft.js';
import { calm } from './calm.js';
export const HOLDS = {
    'control-water': controlWater, 'conjure-minor-elementals': minorElementals, 'summon-greater-demon': greaterDemon, 'shadow-of-moil': shadowOfMoil,
    'giant-insect': giantBugs, 'evards-black-tentacles': blackTentacles, 'summon-construct': summonConstruct, 'arcane-eye': arcaneEye,
    'otilukes-resilient-sphere': resilientSphere, 'phantasmal-killer': phantasmalKiller, 'aura-of-life': auraOfLife, 'aura-of-purity': auraOfPurity,
    'staggering-smite': staggeringSmite,
};
export const WAYS = {
    'stone-shape': [stoneShape, 2320], 'galders-speedy-courier': [speedyCourier, 2260], 'death-ward': [deathWard, 2340], 'fire-shield': [fireShield, 2320],
    divination: [divination, 2360], fabricate: [fabricate, 2420], 'leomunds-secret-chest': [secretChest, 2440], 'mordenkainens-faithful-hound': [faithfulHound, 2360],
    'mordenkainens-private-sanctum': [privateSanctum, 2320], 'guardian-of-faith': calm(guardianOfFaith, 2320, 1.35), 'find-greater-steed': [crestSteed, 0],
};
