// Тексты черт (тред «Описания всему», 2026-12-13): Книга игрока, расовые черты, остальные книги.
// Ключ — id черты из rules/2014/feats/. В texts/ru/features/ лежат умения классов, их не путать с чертами.
import { featsPhbTexts } from './phb.js';
import { featsRaceTexts } from './races.js';
import { featsMoreTexts } from './more.js';

/** @type {Record<string, import('../../types.js').FeatText>} */
export const charFeatTexts = { ...featsPhbTexts, ...featsRaceTexts, ...featsMoreTexts };
