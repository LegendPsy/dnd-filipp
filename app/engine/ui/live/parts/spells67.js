// ЧАСТЬ «ЗАКЛИНАНИЯ 6 И 7 КРУГА» (порция 6.9): что где играет. Сценарии словами: в шапках spells67-war.js (лёд, огонь, сталь), spells67-weight.js (тяжесть и сила),
// spells67-life.js (жизнь, смерть, чары), spells67-road.js (дороги и места). Броски: spells67-rolls.js, материалы включённых плиток: spells67-mats.js.
import { druidGrove, fingerOfDeath, homunculus, homunculusShare, magicJar, planarAlly, regrow, wordPain, zombieRise } from './spells67-life.js';
import { blueVeil, contingency, etherealness, instantSummon, mirage, planeShift, recall, teleport } from './spells67-road.js';
import { bladeBarrier, crownOfStars, delayedBlast, draconic, forbiddance, iceBall, tensers, wallOfIce } from './spells67-war.js';
import { WARDS, forcecage, gravityFissure, primordialWard, reverseGravity, whirlwind } from './spells67-weight.js';
/** @type {Record<string, import('../holds/world.js').Scene>} */
export const HOLDS = { 'primordial-ward': primordialWard, 'tensers-transformation': tensers, 'wall-of-ice': wallOfIce, 'blade-barrier': bladeBarrier, 'draconic-transformation': draconic, 'reverse-gravity': reverseGravity, whirlwind, 'delayed-blast-fireball': delayedBlast };
/** @type {Record<string, [import('../ways.js').Way, number]>} */
export const WAYS = {
  ...WARDS, 'gravity-fissure': [gravityFissure, 2850], forcecage: [forcecage, 2900], 'otilukes-freezing-sphere': [iceBall, 2960], forbiddance: [forbiddance, 2900], 'crown-of-stars': [crownOfStars, 2960],
  'finger-of-death': [fingerOfDeath, 3250], 'finger-of-death-zombie': [zombieRise, 3200], 'power-word-pain': [wordPain, 2950], regenerate: [regrow, 2850], 'magic-jar': [magicJar, 3500], 'create-homunculus': [homunculus, 3300], 'create-homunculus-share': [homunculusShare, 2550],
  'planar-ally': [planarAlly, 3400], 'druid-grove': [druidGrove, 3500], teleport: [teleport, 3050], 'word-of-recall': [recall, 3300], 'plane-shift': [planeShift, 3600], etherealness: [etherealness, 3600], 'dream-of-the-blue-veil': [blueVeil, 3700],
  'mirage-arcane': [mirage, 3900], 'drawmijs-instant-summons': [instantSummon, 3000], contingency: [contingency, 3100],
};
/** Сперва кубики лечения в окне, потом на плитке отрастает недостающее. */
export const AFTER = ['regenerate'];
