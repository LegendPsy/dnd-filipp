// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells3b.js
import { callLightning, bestowCurse, blindingSmite, elementalWeapon, lightningArrow, slow, spiritGuardians, vampiricTouch, wallOfSand } from './spells3b-foes.js';
import { animateDead, lesserDemons, shadowspawn, speakWithDead, spiritShroud, summonUndead } from './spells3b-dead.js';
import { auraOfVitality, beaconOfHope, crusadersMantle, fastFriends, lifeTransference, motivationalSpeech, removeCurse, revivify, speechAnger } from './spells3b-kin.js';
import { createFood, galdersTower, glyphOfWarding, linkedGlyphs, magicCircle, meldIntoStone, phantomSteed, tinyHut, tinyServant } from './spells3b-home.js';
import { calm } from './calm.js';
import { calmHold } from './guests2.js';
export const HOLDS = {
    slow, 'vampiric-touch': vampiricTouch, 'bestow-curse': bestowCurse, 'call-lightning': callLightning, 'lightning-arrow': lightningArrow, 'blinding-smite': blindingSmite, 'wall-of-sand': wallOfSand,
    'elemental-weapon': elementalWeapon, 'spirit-guardians': calmHold(spiritGuardians, 1340, 1.6), 'spirit-shroud': spiritShroud, 'summon-lesser-demons': calmHold(lesserDemons, 1480, 1.5), 'summon-shadowspawn': shadowspawn, 'summon-undead': summonUndead,
    'fast-friends': fastFriends, 'aura-of-vitality': auraOfVitality, 'beacon-of-hope': beaconOfHope, 'crusaders-mantle': crusadersMantle,
};
export const WAYS = {
    'speak-with-dead': [speakWithDead, 2240], 'animate-dead': [animateDead, 2220], 'remove-curse': [removeCurse, 1900], 'motivational-speech': [motivationalSpeech, 2100], 'motivational-speech-anger': [speechAnger, 1580],
    revivify: [revivify, 2000], 'life-transference': [lifeTransference, 1880], 'glyph-of-warding': [glyphOfWarding, 1960], 'leomunds-tiny-hut': [tinyHut, 2220], 'magic-circle': calm(magicCircle, 2320, 1.3),
    'meld-into-stone': [meldIntoStone, 2240], 'linked-glyphs': [linkedGlyphs, 2080], 'phantom-steed': calm(phantomSteed, 2060, 1.35), 'galders-tower': [galdersTower, 2160], 'tiny-servant': [tinyServant, 2380], 'create-food-and-water': [createFood, 2240],
};
