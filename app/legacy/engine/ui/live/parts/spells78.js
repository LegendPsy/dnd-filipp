// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells78.js
import { animalShapes, celestial, illusoryDragon, magenDemos, magenGalvan, magenHypnos } from './spells78-call.js';
import { demiplane, divineWord, earthquake, forceSword, incendiary, madDark, mansion, maze, prismaticSpray, symbol, temple, tsunami, weather } from './spells78-land.js';
import { dominate, magnet, stunWord, tether } from './spells78-mind.js';
import { antimagic, clone, glibness, imageSenses, magenVat, mindBlank, projectImage, resurrection, sequester, simulacrum } from './spells78-self.js';
export const HOLDS = {
    'mordenkainens-sword': forceSword, 'project-image': projectImage, 'conjure-celestial': celestial, 'tether-essence': tether, 'dominate-monster': dominate, earthquake, 'incendiary-cloud': incendiary, 'control-weather': weather,
    'maddening-darkness': madDark, tsunami, 'animal-shapes': animalShapes, 'antimagic-field': antimagic, 'illusory-dragon': illusoryDragon, maze,
};
export const WAYS = {
    'prismatic-spray': [prismaticSpray, 3420], 'mordenkainens-magnificent-mansion': [mansion, 3500], 'project-image-senses': [imageSenses, 3500], symbol: [symbol, 3700], resurrection: [resurrection, 4000], 'create-magen': [magenVat, 3700],
    'create-magen-demos': [magenDemos, 4200], 'create-magen-galvan': [magenGalvan, 4200], 'create-magen-hypnos': [magenHypnos, 4200], sequester: [sequester, 3700], simulacrum: [simulacrum, 4100], 'divine-word': [divineWord, 3300], 'temple-of-the-gods': [temple, 4100],
    'power-word-stun': [stunWord, 3500], glibness: [glibness, 3400], demiplane: [demiplane, 3700], 'antipathy-sympathy': [magnet, 3900], 'mind-blank': [mindBlank, 3800], clone: [clone, 4300],
};
