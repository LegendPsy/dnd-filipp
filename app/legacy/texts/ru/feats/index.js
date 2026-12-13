// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: texts/ru/feats/index.js
import { featsPhbTexts } from './phb.js';
import { featsRaceTexts } from './races.js';
import { featsMoreTexts } from './more.js';
export const charFeatTexts = { ...featsPhbTexts, ...featsRaceTexts, ...featsMoreTexts };
