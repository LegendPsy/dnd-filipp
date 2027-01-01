// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells67.js
import { druidGrove, fingerOfDeath, homunculus, homunculusShare, magicJar, planarAlly, regrow, wordPain, zombieRise } from './spells67-life.js';
import { blueVeil, contingency, etherealness, instantSummon, mirage, planeShift, recall, teleport } from './spells67-road.js';
import { bladeBarrier, crownOfStars, delayedBlast, draconic, forbiddance, iceBall, tensers, wallOfIce } from './spells67-war.js';
import { WARDS, forcecage, gravityFissure, primordialWard, reverseGravity, whirlwind } from './spells67-weight.js';
export const HOLDS = { 'primordial-ward': primordialWard, 'tensers-transformation': tensers, 'wall-of-ice': wallOfIce, 'blade-barrier': bladeBarrier, 'draconic-transformation': draconic, 'reverse-gravity': reverseGravity, whirlwind, 'delayed-blast-fireball': delayedBlast };
export const WAYS = {
    ...WARDS, 'gravity-fissure': [gravityFissure, 2850], forcecage: [forcecage, 2900], 'otilukes-freezing-sphere': [iceBall, 2960], forbiddance: [forbiddance, 2900], 'crown-of-stars': [crownOfStars, 2960],
    'finger-of-death': [fingerOfDeath, 3250], 'finger-of-death-zombie': [zombieRise, 3200], 'power-word-pain': [wordPain, 2950], regenerate: [regrow, 2850], 'magic-jar': [magicJar, 3500], 'create-homunculus': [homunculus, 3300], 'create-homunculus-share': [homunculusShare, 2550],
    'planar-ally': [planarAlly, 3400], 'druid-grove': [druidGrove, 3500], teleport: [teleport, 3050], 'word-of-recall': [recall, 3300], 'plane-shift': [planeShift, 3600], etherealness: [etherealness, 3600], 'dream-of-the-blue-veil': [blueVeil, 3700],
    'mirage-arcane': [mirage, 3900], 'drawmijs-instant-summons': [instantSummon, 3000], contingency: [contingency, 3100],
};
export const AFTER = ['regenerate'];
