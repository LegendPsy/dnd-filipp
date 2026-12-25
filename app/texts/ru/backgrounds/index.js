// Тексты предысторий и их умений (этап E5): ключ — id предыстории или id умения (в том числе необязательного).
import { bgPhbAiTexts } from './phb-ai.js';
import { bgScagGgrTexts } from './scag-ggr.js';
import { bgBgdiaMiscTexts } from './bgdia-misc.js';
import { bgBooksMiscTexts } from './books-misc.js';
import { bgEgwCustomTexts } from './egw-custom.js';

/** @type {Record<string, import('../../types.js').FeatText>} */
export const backgroundTexts = { ...bgPhbAiTexts, ...bgScagGgrTexts, ...bgBgdiaMiscTexts, ...bgBooksMiscTexts, ...bgEgwCustomTexts };
