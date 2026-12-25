// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: texts/ru/races/index.js
import { racesPhbATexts } from './phb-a.js';
import { racesPhbBTexts } from './phb-b.js';
import { racesVgmTexts } from './vgm.js';
import { racesGgrTexts } from './ggr.js';
import { racesOtherTexts } from './other.js';
import { racesMpmmTexts } from './mpmm.js';
import { racesAagTexts } from './aag.js';
export const raceTexts = { ...racesPhbATexts, ...racesPhbBTexts, ...racesVgmTexts, ...racesGgrTexts, ...racesOtherTexts, ...racesAagTexts, ...racesMpmmTexts };
export const raceFeatText = (raceId, featId) => raceTexts[`${raceId}/${featId}`] || raceTexts[featId];
