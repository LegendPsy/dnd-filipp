// Тексты рас, подрас и их особенностей (этап E5): по файлу на книгу, как правила в rules/2014/races/.
// Ключ: id расы; `раса/подраса`; id особенности. Если одна особенность у двух рас значит разное (flight, poison-immunity),
// ключ `раса/особенность` главнее общего (см. raceFeatText).
import { racesPhbATexts } from './phb-a.js';
import { racesPhbBTexts } from './phb-b.js';
import { racesVgmTexts } from './vgm.js';
import { racesGgrTexts } from './ggr.js';
import { racesOtherTexts } from './other.js';
import { racesMpmmTexts } from './mpmm.js';
import { racesAagTexts } from './aag.js';

/** @type {Record<string, import('../../types.js').FeatText>} */
export const raceTexts = { ...racesPhbATexts, ...racesPhbBTexts, ...racesVgmTexts, ...racesGgrTexts, ...racesOtherTexts, ...racesAagTexts, ...racesMpmmTexts };

/**
 * Текст особенности расы: сначала `раса/особенность`, потом общий.
 * @param {string} raceId id расы верхнего уровня
 * @param {string} featId
 */
export const raceFeatText = (raceId, featId) => raceTexts[`${raceId}/${featId}`] || raceTexts[featId];
