// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells6a.js
import { conjureFey, createUndead, heroesFeast, summonFiend } from './spells6a-call.js';
import { arcaneGate, bones, findPath, guards, moveEarth, scatter, sunbeam, thorns, viaPlants } from './spells6a-land.js';
import { dance, eyebite, massSuggestion, prison, programmed, soulAsk, soulCage, soulEyes, soulSkill, toStone } from './spells6a-mind.js';
import { cloudForm, flame, globe, guise, heal, ice, platinum, stone, trueSeeing, wind, windWalk } from './spells6a-self.js';
export const HOLDS = {
    'conjure-fey': conjureFey, eyebite, 'investiture-of-flame': flame, 'investiture-of-ice': ice, 'investiture-of-stone': stone, 'investiture-of-wind': wind, 'arcane-gate': arcaneGate, 'mental-prison': prison,
    'move-earth': moveEarth, sunbeam, 'tashas-otherworldly-guise': guise, 'find-the-path': findPath, 'fizbans-platinum-shield': platinum, 'flesh-to-stone': toStone,
    'globe-of-invulnerability': globe, 'ottos-irresistible-dance': dance, 'summon-fiend': summonFiend, 'wall-of-thorns': thorns,
};
export const WAYS = {
    'mass-suggestion': [massSuggestion, 3500], 'true-seeing': [trueSeeing, 2820], scatter: [scatter, 3140], 'create-undead': [createUndead, 3300], 'guards-and-wards': [guards, 3300], 'programmed-illusion': [programmed, 3840],
    'soul-cage': [soulCage, 3500], 'soul-cage-ask': [soulAsk, 3000], 'soul-cage-skill': [soulSkill, 2900], 'soul-cage-eyes': [soulEyes, 3300], heal: [heal, 3080], 'heroes-feast': [heroesFeast, 3900],
    'transport-via-plants': [viaPlants, 3860], 'wind-walk': [windWalk, 3340], 'wind-walk-cloud': [cloudForm, 2700], 'bones-of-the-earth': [bones, 3340],
};
